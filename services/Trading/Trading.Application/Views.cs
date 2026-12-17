using Tex.Framework;
using Tex.Trading.Domain;

namespace Tex.Trading.Application;

public static class Views
{
    public static object Order(Order order) => new
    {
        id = order.Id,
        userId = order.UserId,
        symbol = order.Symbol,
        side = order.Side,
        type = order.Type,
        price = order.Price is null ? null : Money.Format(order.Price.Value),
        quantity = Money.Format(order.Quantity),
        filledQuantity = Money.Format(order.FilledQuantity),
        remainingQuantity = Money.Format(order.RemainingQuantity),
        status = order.Status,
        reservedAsset = order.ReservedAsset,
        reservedAmount = Money.Format(order.ReservedAmount),
        rejectReason = order.RejectReason,
        createdAt = order.CreatedAt,
        updatedAt = order.UpdatedAt,
        cancelledAt = order.CancelledAt,
    };

    public static object Trade(Execution execution, Guid userId)
    {
        var side = execution.BuyerUserId == userId ? "BUY" : "SELL";
        return new
        {
            id = execution.Id,
            symbol = execution.Symbol,
            side,
            price = Money.Format(execution.Price),
            quantity = Money.Format(execution.Quantity),
            quoteQuantity = Money.Format(execution.QuoteQuantity),
            fee = "0",
            orderId = side == "BUY" ? execution.BuyOrderId : execution.SellOrderId,
            executedAt = execution.ExecutedAt,
        };
    }
}
