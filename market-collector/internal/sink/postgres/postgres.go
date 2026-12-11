// Package postgres stores normalized market data in PostgreSQL.
// Every adapter writes the same tables, so one query works for every exchange.
package postgres

import (
	"context"
	"database/sql"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"

	"marketcollector/internal/model"
)

//go:embed schema.sql
var schema string

// Sink writes batches to PostgreSQL.
type Sink struct {
	db *sql.DB
}

// Open connects to PostgreSQL, waits for it and applies the schema.
func Open(ctx context.Context, dsn string) (*Sink, error) {
	if strings.TrimSpace(dsn) == "" {
		return nil, errors.New("postgres: database URL is empty")
	}
	db, err := sql.Open("pgx", dsn)
	if err != nil {
		return nil, fmt.Errorf("postgres: open: %w", err)
	}
	db.SetMaxOpenConns(4)
	db.SetMaxIdleConns(4)
	if err := waitForDB(ctx, db, 30*time.Second); err != nil {
		db.Close()
		return nil, err
	}
	if _, err := db.ExecContext(ctx, schema); err != nil {
		db.Close()
		return nil, fmt.Errorf("postgres: apply schema: %w", err)
	}
	return &Sink{db: db}, nil
}

// waitForDB retries the ping until the database answers or the timeout ends.
func waitForDB(ctx context.Context, db *sql.DB, timeout time.Duration) error {
	deadline := time.Now().Add(timeout)
	for {
		err := db.PingContext(ctx)
		if err == nil {
			return nil
		}
		if time.Now().After(deadline) {
			return fmt.Errorf("postgres: ping: %w", err)
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(time.Second):
		}
	}
}

// Write stores one batch in a single transaction. Repeated trades and order
// books are ignored; candles are updated because the last candle may close.
func (s *Sink) Write(ctx context.Context, batch model.Batch) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("postgres: begin: %w", err)
	}
	defer tx.Rollback()

	for _, ticker := range batch.Tickers {
		ts := ticker.Time
		if ts.IsZero() {
			ts = batch.FetchedAt
		}
		if _, err := tx.ExecContext(ctx, `
INSERT INTO tickers (provider, symbol, ts, fetched_at, last_price, bid_price, ask_price, volume_24h, quote_volume_24h)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
ON CONFLICT (provider, symbol, ts) DO NOTHING`,
			batch.Provider, ticker.Symbol, ts, batch.FetchedAt,
			decimal(ticker.Last), decimal(ticker.Bid), decimal(ticker.Ask),
			decimal(ticker.Volume24h), decimal(ticker.QuoteVolume24h),
		); err != nil {
			return fmt.Errorf("postgres: ticker %s: %w", ticker.Symbol, err)
		}
	}

	for _, book := range batch.Books {
		ts := book.Time
		if ts.IsZero() {
			ts = batch.FetchedAt
		}
		bids, err := levelsJSON(book.Bids)
		if err != nil {
			return fmt.Errorf("postgres: book %s bids: %w", book.Symbol, err)
		}
		asks, err := levelsJSON(book.Asks)
		if err != nil {
			return fmt.Errorf("postgres: book %s asks: %w", book.Symbol, err)
		}
		if _, err := tx.ExecContext(ctx, `
INSERT INTO order_books (provider, symbol, ts, fetched_at, bids, asks)
VALUES ($1, $2, $3, $4, $5, $6)
ON CONFLICT (provider, symbol, ts) DO NOTHING`,
			batch.Provider, book.Symbol, ts, batch.FetchedAt, bids, asks,
		); err != nil {
			return fmt.Errorf("postgres: book %s: %w", book.Symbol, err)
		}
	}

	if err := insertTrades(ctx, tx, batch); err != nil {
		return err
	}

	for _, candle := range batch.Candles {
		if _, err := tx.ExecContext(ctx, `
INSERT INTO candles (provider, symbol, interval, open_time, fetched_at, open, high, low, close, volume, closed)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
ON CONFLICT (provider, symbol, interval, open_time) DO UPDATE SET
	open = EXCLUDED.open,
	high = EXCLUDED.high,
	low = EXCLUDED.low,
	close = EXCLUDED.close,
	volume = EXCLUDED.volume,
	closed = EXCLUDED.closed,
	fetched_at = EXCLUDED.fetched_at`,
			batch.Provider, candle.Symbol, candle.Interval, candle.OpenTime, batch.FetchedAt,
			decimal(candle.Open), decimal(candle.High), decimal(candle.Low),
			decimal(candle.Close), decimal(candle.Volume), candle.Closed,
		); err != nil {
			return fmt.Errorf("postgres: candle %s %s: %w", candle.Symbol, candle.Interval, err)
		}
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("postgres: commit: %w", err)
	}
	return nil
}

// tradesPerInsert bounds the rows of one multi-row trade insert.
const tradesPerInsert = 200

// insertTrades writes the trades of one batch with a few multi-row inserts.
// The primary key makes the insert idempotent, so a recovered or repeated
// trade never creates a second row.
func insertTrades(ctx context.Context, tx *sql.Tx, batch model.Batch) error {
	for start := 0; start < len(batch.Trades); start += tradesPerInsert {
		end := start + tradesPerInsert
		if end > len(batch.Trades) {
			end = len(batch.Trades)
		}
		part := batch.Trades[start:end]
		var query strings.Builder
		query.WriteString(`INSERT INTO trades (provider, symbol, trade_id, ts, fetched_at, price, quantity, side) VALUES `)
		args := make([]any, 0, len(part)*8)
		for i, trade := range part {
			if i > 0 {
				query.WriteString(",")
			}
			base := i * 8
			fmt.Fprintf(&query, "($%d,$%d,$%d,$%d,$%d,$%d,$%d,$%d)",
				base+1, base+2, base+3, base+4, base+5, base+6, base+7, base+8)
			ts := trade.Time
			if ts.IsZero() {
				ts = batch.FetchedAt
			}
			args = append(args,
				batch.Provider, trade.Symbol, trade.ID, ts, batch.FetchedAt,
				decimal(trade.Price), decimal(trade.Quantity), string(trade.Side),
			)
		}
		query.WriteString(" ON CONFLICT (provider, symbol, trade_id) DO NOTHING")
		if _, err := tx.ExecContext(ctx, query.String(), args...); err != nil {
			return fmt.Errorf("postgres: trades: %w", err)
		}
	}
	return nil
}

// Close releases the connection pool.
func (s *Sink) Close() error { return s.db.Close() }

// decimal keeps prices and quantities exact by storing them as NUMERIC.
func decimal(value string) any {
	value = strings.TrimSpace(value)
	if value == "" {
		return nil
	}
	return value
}

// levelsJSON encodes one book side for the jsonb column.
func levelsJSON(levels []model.Level) ([]byte, error) {
	if levels == nil {
		levels = []model.Level{}
	}
	return json.Marshal(levels)
}
