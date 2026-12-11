namespace Tex.Wallet.Application;

/// <summary>A wallet rule was broken. The API maps Status and Code to a response.</summary>
public sealed class WalletException(int status, string code, string message) : Exception(message)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
}

public sealed record BalanceView(string Asset, string Available, string Locked, string Total);

public sealed record ReservationView(Guid OrderId, string Asset, string Amount, string Remaining, string Status);

public sealed record ExecutionView(Guid ExecutionId, string Symbol, string Price, string Quantity, string QuoteAmount);
