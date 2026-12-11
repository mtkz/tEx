package model

import (
	"context"
	"log/slog"
	"time"
)

// EventKind names one kind of live market event.
type EventKind string

const (
	// EventTrade is one public execution.
	EventTrade EventKind = "trade"
	// EventTicker is one ticker update.
	EventTicker EventKind = "ticker"
	// EventOrderBook is one complete order book view.
	EventOrderBook EventKind = "orderbook"
)

// Event is one normalized live market event. Exactly one payload field is set.
type Event struct {
	Kind     EventKind
	Provider string
	Time     time.Time
	// Recovered marks a trade that REST filled in after a reconnect.
	Recovered bool
	Trade     *Trade
	Ticker    *Ticker
	Book      *OrderBook
}

// Health describes the state of one live feed. It is safe to serialize.
type Health struct {
	Provider          string    `json:"provider"`
	Connected         bool      `json:"connected"`
	LastMessageAt     time.Time `json:"last_message_at"`
	SubscribedSymbols []string  `json:"subscribed_symbols"`
	Stale             bool      `json:"stale"`
	Reconnects        int       `json:"reconnects"`
	Messages          int64     `json:"messages"`
	Trades            int64     `json:"trades"`
	Gaps              int64     `json:"gaps"`
	LastError         string    `json:"last_error,omitempty"`
}

// StreamOptions configures one live feed. Zero values take safe defaults.
type StreamOptions struct {
	// URL is the WebSocket endpoint of the venue.
	URL string
	// Depth is the order book depth to subscribe to.
	Depth int
	// PingInterval is the application ping period.
	PingInterval time.Duration
	// ReconnectMin and ReconnectMax bound the reconnect backoff.
	ReconnectMin time.Duration
	ReconnectMax time.Duration
	// StaleAfter marks the feed stale when no message arrived for this long.
	StaleAfter time.Duration
	// BookPublish is the minimum time between two published books of a symbol.
	BookPublish time.Duration
	// Recovery is the number of REST trades fetched per symbol after a reconnect.
	Recovery int
	Logger   *slog.Logger
}

// Stream is one running live feed of normalized events.
type Stream interface {
	// Run connects, reconnects and publishes events until ctx is cancelled.
	Run(ctx context.Context) error
	// Events returns the normalized events; the channel closes when Run returns.
	Events() <-chan Event
	// Health reports the current state of the connection.
	Health() Health
}

// Streamer is implemented by adapters that provide a live feed.
type Streamer interface {
	Name() string
	Stream(symbols []string, opts StreamOptions) Stream
}
