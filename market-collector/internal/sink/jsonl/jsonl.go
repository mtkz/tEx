// Package jsonl writes every record of a batch as one JSON line.
// It is the default sink; it keeps stdout machine readable for piping.
package jsonl

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"sync"
	"time"

	"marketcollector/internal/model"
)

// Sink writes newline delimited JSON records.
type Sink struct {
	mu sync.Mutex
	w  io.Writer
}

// New builds a JSON Lines sink around w.
func New(w io.Writer) *Sink { return &Sink{w: w} }

// record is the envelope of one output line.
type record struct {
	Kind      string    `json:"kind"`
	Provider  string    `json:"provider"`
	FetchedAt time.Time `json:"fetchedAt"`
	Data      any       `json:"data"`
}

// Write prints all records of the batch, one line each.
func (s *Sink) Write(ctx context.Context, batch model.Batch) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	enc := json.NewEncoder(s.w)
	for _, ticker := range batch.Tickers {
		if err := enc.Encode(record{Kind: "ticker", Provider: batch.Provider, FetchedAt: batch.FetchedAt, Data: ticker}); err != nil {
			return fmt.Errorf("write ticker %s: %w", ticker.Symbol, err)
		}
	}
	for _, book := range batch.Books {
		if err := enc.Encode(record{Kind: "orderbook", Provider: batch.Provider, FetchedAt: batch.FetchedAt, Data: book}); err != nil {
			return fmt.Errorf("write order book %s: %w", book.Symbol, err)
		}
	}
	for _, trade := range batch.Trades {
		if err := enc.Encode(record{Kind: "trade", Provider: batch.Provider, FetchedAt: batch.FetchedAt, Data: trade}); err != nil {
			return fmt.Errorf("write trade %s: %w", trade.Symbol, err)
		}
	}
	for _, candle := range batch.Candles {
		if err := enc.Encode(record{Kind: "candle", Provider: batch.Provider, FetchedAt: batch.FetchedAt, Data: candle}); err != nil {
			return fmt.Errorf("write candle %s: %w", candle.Symbol, err)
		}
	}
	return nil
}

// Close is a no-op: every record is flushed on Write.
func (s *Sink) Close() error { return nil }
