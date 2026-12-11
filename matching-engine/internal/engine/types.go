// Package engine is the internal price-time priority matching engine of tEx.
// It never reads external market data: only tEx user orders match here.
package engine

import (
	"time"

	"github.com/shopspring/decimal"
)

type Side string

const (
	Buy  Side = "BUY"
	Sell Side = "SELL"
)

type OrderType string

const (
	Limit  OrderType = "LIMIT"
	Market OrderType = "MARKET"
)

type Status string

const (
	Open            Status = "OPEN"
	PartiallyFilled Status = "PARTIALLY_FILLED"
	Filled          Status = "FILLED"
	Cancelled       Status = "CANCELLED"
)

// Command is one order submission from the trading service.
type Command struct {
	CommandID string `json:"commandId"`
	OrderID   string `json:"orderId"`
	UserID    string `json:"userId"`
	Symbol    string `json:"symbol"`
	Side      Side   `json:"side"`
	Type      OrderType `json:"type"`
	Price     string `json:"price"`
	Quantity  string `json:"quantity"`
}

// Fill is one execution between two orders.
type Fill struct {
	ID           string `json:"id"`
	Symbol       string `json:"symbol"`
	Price        string `json:"price"`
	Quantity     string `json:"quantity"`
	BuyOrderID   string `json:"buyOrderId"`
	SellOrderID  string `json:"sellOrderId"`
	BuyerUserID  string `json:"buyerUserId"`
	SellerUserID string `json:"sellerUserId"`
	Sequence     uint64 `json:"sequence"`
	ExecutedAt   string `json:"executedAt"`
}

// OrderState is the engine view of one order after a command.
type OrderState struct {
	OrderID           string `json:"orderId"`
	Status            Status `json:"status"`
	FilledQuantity    string `json:"filledQuantity"`
	RemainingQuantity string `json:"remainingQuantity"`
}

// Result is the deterministic answer to one command.
type Result struct {
	OrderID           string       `json:"orderId"`
	Status            Status       `json:"status"`
	FilledQuantity    string       `json:"filledQuantity"`
	RemainingQuantity string       `json:"remainingQuantity"`
	Sequence          uint64       `json:"sequence"`
	Executions        []Fill       `json:"executions"`
	Orders            []OrderState `json:"orders"`
}

type CancelResult struct {
	OrderID           string `json:"orderId"`
	Status            Status `json:"status"`
	Cancelled         bool   `json:"cancelled"`
	FilledQuantity    string `json:"filledQuantity"`
	RemainingQuantity string `json:"remainingQuantity"`
	Sequence          uint64 `json:"sequence"`
}

type Level struct {
	Price    string `json:"price"`
	Quantity string `json:"quantity"`
}

type BookSnapshot struct {
	Symbol   string  `json:"symbol"`
	Sequence uint64  `json:"sequence"`
	Bids     []Level `json:"bids"`
	Asks     []Level `json:"asks"`
}

type Health struct {
	Status   string   `json:"status"`
	Service  string   `json:"service"`
	Symbols  []string `json:"symbols"`
	Sequence uint64   `json:"sequence"`
	Orders   int      `json:"orders"`
}

// ValidationError means the command was rejected without touching the book.
type ValidationError struct{ Message string }

func (e *ValidationError) Error() string { return e.Message }

func newValidationError(message string) error { return &ValidationError{Message: message} }

// order is the mutable engine record of one order.
type order struct {
	ID        string          `json:"id"`
	UserID    string          `json:"userId"`
	Symbol    string          `json:"symbol"`
	Side      Side            `json:"side"`
	Type      OrderType       `json:"type"`
	Price     decimal.Decimal `json:"price"`
	Quantity  decimal.Decimal `json:"quantity"`
	Filled    decimal.Decimal `json:"filled"`
	Remaining decimal.Decimal `json:"remaining"`
	Status    Status          `json:"status"`
	Sequence  uint64          `json:"sequence"`
	CreatedAt time.Time       `json:"createdAt"`
}
