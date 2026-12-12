using Microsoft.EntityFrameworkCore;
using Tex.Trading.Application;
using Tex.Trading.Domain;

namespace Tex.Trading.Infrastructure;

/// <summary>Sends queued order commands to the matching engine, one at a time.</summary>
public sealed class OutboxWorker(IServiceScopeFactory scopes, ILogger<OutboxWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await Task.Delay(TimeSpan.FromSeconds(2), stoppingToken);
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<TradingDbContext>();
                var processor = scope.ServiceProvider.GetRequiredService<OrderProcessor>();
                var now = DateTimeOffset.UtcNow;
                var batch = await db.Outbox
                    .Where(m => m.ProcessedAt == null && m.NextAttemptAt <= now)
                    .OrderBy(m => m.CreatedAt)
                    .Take(10)
                    .ToListAsync(stoppingToken);
                foreach (var message in batch)
                {
                    await processor.ProcessOutboxAsync(message, stoppingToken);
                }
            }
            catch (OperationCanceledException)
            {
                return;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "outbox worker iteration failed");
            }
            await Task.Delay(200, stoppingToken);
        }
    }
}

/// <summary>Settles executions in the wallet and releases unused reservations.</summary>
public sealed class SettlementWorker(IServiceScopeFactory scopes, ILogger<SettlementWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await Task.Delay(TimeSpan.FromSeconds(2), stoppingToken);
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<TradingDbContext>();
                var processor = scope.ServiceProvider.GetRequiredService<OrderProcessor>();
                var now = DateTimeOffset.UtcNow;

                var pending = await db.Executions
                    .Where(e => e.WalletAppliedAt == null && (e.WalletNextAttemptAt == null || e.WalletNextAttemptAt <= now))
                    .OrderBy(e => e.ExecutedAt)
                    .Take(20)
                    .Select(e => e.Id)
                    .ToListAsync(stoppingToken);
                foreach (var id in pending)
                {
                    await processor.ApplyExecutionAsync(id, stoppingToken);
                }

                var closed = await db.Orders
                    .Where(o => o.ReservationReleasedAt == null &&
                                (o.Status == OrderStatus.Filled || o.Status == OrderStatus.Cancelled || o.Status == OrderStatus.Rejected))
                    .OrderBy(o => o.UpdatedAt)
                    .Take(20)
                    .Select(o => o.Id)
                    .ToListAsync(stoppingToken);
                foreach (var id in closed)
                {
                    await processor.TryReleaseAsync(id, stoppingToken);
                }
            }
            catch (OperationCanceledException)
            {
                return;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "settlement worker iteration failed");
            }
            await Task.Delay(500, stoppingToken);
        }
    }
}
