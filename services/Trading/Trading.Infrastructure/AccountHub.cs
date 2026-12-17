using System.Collections.Concurrent;
using System.IdentityModel.Tokens.Jwt;
using System.Net.WebSockets;
using System.Text;
using System.Text.Json;
using System.Threading.Channels;
using Tex.Framework;
using Tex.Trading.Application;

namespace Tex.Trading.Infrastructure;

/// <summary>Authenticated account socket. A user only ever receives their own events.</summary>
public sealed class AccountHub(TokenSettings tokens, IConfiguration config, ILogger<AccountHub> logger) : IAccountNotifier
{
    private readonly ConcurrentDictionary<Guid, ConcurrentDictionary<Guid, Connection>> connections = new();
    private readonly JsonSerializerOptions json = new(JsonSerializerDefaults.Web);
    private readonly string[] allowedOrigins = (config["CORS_ORIGINS"] ?? "")
        .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    public int ConnectionCount => connections.Sum(pair => pair.Value.Count);

    public async Task HandleAsync(HttpContext context)
    {
        if (!context.WebSockets.IsWebSocketRequest)
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            await context.Response.WriteAsJsonAsync(new ApiError("websocket_required", "Connect with a WebSocket"));
            return;
        }
        var origin = context.Request.Headers.Origin.ToString();
        if (origin.Length > 0 && !allowedOrigins.Contains(origin, StringComparer.OrdinalIgnoreCase))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            await context.Response.WriteAsJsonAsync(new ApiError("forbidden_origin", "This origin is not allowed"));
            return;
        }

        using var socket = await context.WebSockets.AcceptWebSocketAsync();
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(context.RequestAborted);
        cts.CancelAfter(TimeSpan.FromSeconds(10));

        Guid userId;
        try
        {
            var first = await ReceiveAsync(socket, cts.Token);
            userId = Authenticate(first);
        }
        catch (Exception ex) when (ex is JsonException or InvalidOperationException or KeyNotFoundException or ArgumentException or WebSocketException)
        {
            await CloseAsync(socket, WebSocketCloseStatus.PolicyViolation, "Authentication failed");
            return;
        }
        catch (OperationCanceledException)
        {
            return;
        }

        cts.CancelAfter(Timeout.Infinite);
        var connection = new Connection(socket);
        var bag = connections.GetOrAdd(userId, _ => new ConcurrentDictionary<Guid, Connection>());
        bag[connection.Id] = connection;
        logger.LogInformation("account socket connected user={UserId}", userId);

        connection.Enqueue(JsonSerializer.Serialize(new { type = "ready", userId }, json));
        var writer = connection.RunWriterAsync(cts.Token);
        try
        {
            while (socket.State == WebSocketState.Open)
            {
                var frame = await ReceiveAsync(socket, cts.Token);
                if (frame is null) break;
                if (frame.Contains("\"ping\"", StringComparison.Ordinal))
                {
                    connection.Enqueue("{\"type\":\"pong\"}");
                }
            }
        }
        catch (Exception ex) when (ex is WebSocketException or OperationCanceledException)
        {
            // The client went away; cleanup below is enough.
        }
        finally
        {
            cts.Cancel();
            if (bag.TryRemove(connection.Id, out _) && bag.IsEmpty)
            {
                connections.TryRemove(userId, out _);
            }
            await connection.StopAsync();
            try { await writer; } catch { /* writer already ended */ }
            logger.LogInformation("account socket closed user={UserId}", userId);
        }
    }

    /// <summary>Sends one private event to every socket of the user.</summary>
    public void Publish(Guid userId, string eventName, object data)
    {
        if (!connections.TryGetValue(userId, out var bag)) return;
        var payload = JsonSerializer.Serialize(new
        {
            type = "event",
            @event = eventName,
            data,
            at = DateTimeOffset.UtcNow,
        }, json);
        foreach (var connection in bag.Values) connection.Enqueue(payload);
    }

    private Guid Authenticate(string? frame)
    {
        if (string.IsNullOrWhiteSpace(frame)) throw new InvalidOperationException("auth frame is missing");
        using var document = JsonDocument.Parse(frame);
        var root = document.RootElement;
        if (!root.TryGetProperty("type", out var type) || !string.Equals(type.GetString(), "auth", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("the first frame must be an auth frame");
        }
        if (!root.TryGetProperty("token", out var tokenElement)) throw new InvalidOperationException("token is missing");
        var token = tokenElement.GetString();
        if (string.IsNullOrWhiteSpace(token)) throw new InvalidOperationException("token is missing");

        var principal = new JwtSecurityTokenHandler().ValidateToken(token, tokens.ValidationParameters, out _);
        return principal.GetUserId() ?? throw new InvalidOperationException("token has no user id");
    }

    private static async Task<string?> ReceiveAsync(WebSocket socket, CancellationToken ct)
    {
        var buffer = new byte[8192];
        var builder = new StringBuilder();
        while (true)
        {
            var result = await socket.ReceiveAsync(buffer, ct);
            if (result.MessageType == WebSocketMessageType.Close) return null;
            builder.Append(Encoding.UTF8.GetString(buffer, 0, result.Count));
            if (result.EndOfMessage) return builder.ToString();
            if (builder.Length > 64 * 1024) throw new WebSocketException("frame is too large");
        }
    }

    private static async Task CloseAsync(WebSocket socket, WebSocketCloseStatus status, string reason)
    {
        try
        {
            if (socket.State == WebSocketState.Open)
            {
                using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(2));
                await socket.CloseAsync(status, reason, cts.Token);
            }
        }
        catch (Exception ex) when (ex is WebSocketException or OperationCanceledException)
        {
            // Already closed.
        }
    }

    private sealed class Connection(WebSocket socket)
    {
        public Guid Id { get; } = Guid.NewGuid();
        private readonly Channel<string> outbound = Channel.CreateBounded<string>(
            new BoundedChannelOptions(256) { FullMode = BoundedChannelFullMode.DropOldest, SingleReader = true });

        public void Enqueue(string payload) => outbound.Writer.TryWrite(payload);

        public async Task RunWriterAsync(CancellationToken ct)
        {
            try
            {
                await foreach (var payload in outbound.Reader.ReadAllAsync(ct))
                {
                    if (socket.State != WebSocketState.Open) return;
                    await socket.SendAsync(Encoding.UTF8.GetBytes(payload), WebSocketMessageType.Text, true, ct);
                }
            }
            catch (Exception ex) when (ex is OperationCanceledException or WebSocketException or ObjectDisposedException)
            {
                // The connection is gone.
            }
        }

        public async Task StopAsync()
        {
            outbound.Writer.TryComplete();
            await Task.Yield();
            if (socket.State == WebSocketState.Open)
            {
                try
                {
                    using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(2));
                    await socket.CloseAsync(WebSocketCloseStatus.NormalClosure, "bye", cts.Token);
                }
                catch (Exception ex) when (ex is WebSocketException or OperationCanceledException or ObjectDisposedException)
                {
                    // Already closed.
                }
            }
        }
    }
}
