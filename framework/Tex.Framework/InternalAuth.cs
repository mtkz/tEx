using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;

namespace Tex.Framework;

/// <summary>Service-to-service calls carry a shared secret header.</summary>
public sealed class InternalOptions
{
    public const string DevelopmentToken = "tex-development-only-internal-token";
    public string Token { get; init; } = DevelopmentToken;

    public static InternalOptions Load(IConfiguration config)
    {
        var token = config["INTERNAL_TOKEN"];
        if (string.IsNullOrWhiteSpace(token)) token = DevelopmentToken;
        if (token.Length < 16) throw new InvalidOperationException("INTERNAL_TOKEN must contain at least 16 characters");
        return new InternalOptions { Token = token };
    }
}

public static class InternalAuth
{
    public const string HeaderName = "X-Internal-Token";

    public static bool IsInternal(HttpRequest request, InternalOptions options)
    {
        var supplied = request.Headers[HeaderName].ToString();
        if (string.IsNullOrEmpty(supplied)) return false;
        var a = Encoding.UTF8.GetBytes(supplied);
        var b = Encoding.UTF8.GetBytes(options.Token);
        return a.Length == b.Length && CryptographicOperations.FixedTimeEquals(a, b);
    }

    public static IResult? Guard(HttpRequest request, InternalOptions options) =>
        IsInternal(request, options) ? null : ApiResults.Forbidden("This endpoint is for internal service calls");
}
