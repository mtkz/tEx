// Package collector runs the collection loop: it asks the active adapter for
// market data and hands every cycle to a sink.
package collector

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"sync"
	"time"

	"marketcollector/internal/model"
	"marketcollector/internal/provider"
)

// Options controls what one cycle collects.
type Options struct {
	// Symbols is the initial pair allowlist.
	Symbols []string
	// SymbolsFunc reloads the allowlist before every cycle. When it is nil,
	// Symbols is used unchanged.
	SymbolsFunc func() ([]string, error)
	// CandleIntervals is the set of candle timeframes collected per cycle.
	CandleIntervals []string
	// IntervalsFunc reloads the timeframe set before every cycle. It lets
	// WebSocket subscribers add a timeframe without a restart. When it is nil,
	// CandleIntervals is used unchanged.
	IntervalsFunc func() ([]string, error)
	Depth         int
	Trades        int
	Candles       int
	Workers       int
	Poll          time.Duration
}

// Collector is the single owner of the collection loop.
type Collector struct {
	provider provider.Provider
	sink     model.Sink
	opts     Options
	logger   *slog.Logger
}

// New builds a collector; opts is copied and normalized.
func New(p provider.Provider, sink model.Sink, opts Options, logger *slog.Logger) *Collector {
	if logger == nil {
		logger = slog.Default()
	}
	if opts.Workers < 1 {
		opts.Workers = 1
	}
	if len(opts.CandleIntervals) == 0 {
		opts.CandleIntervals = []string{"1m"}
	}
	return &Collector{provider: p, sink: sink, opts: opts, logger: logger}
}

// Run collects one snapshot at once, then every Poll until ctx is cancelled.
// Errors of a cycle are logged and the loop continues.
func (c *Collector) Run(ctx context.Context) error {
	if err := c.RunOnce(ctx); err != nil && ctx.Err() == nil {
		c.logger.Warn("collection cycle failed", "provider", c.provider.Name(), "error", err)
	}
	ticker := time.NewTicker(c.opts.Poll)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return nil
		case <-ticker.C:
			if err := c.RunOnce(ctx); err != nil && ctx.Err() == nil {
				c.logger.Warn("collection cycle failed", "provider", c.provider.Name(), "error", err)
			}
		}
	}
}

// RunOnce collects one batch, writes it to the sink and returns every error.
// Partial data is still written: one failing symbol must not drop the others.
func (c *Collector) RunOnce(ctx context.Context) error {
	start := time.Now()
	symbols := c.symbols()
	intervals := c.intervals()
	batch := model.Batch{Provider: c.provider.Name(), FetchedAt: start.UTC()}
	var errs []error

	tickers, err := c.provider.Tickers(ctx, symbols)
	if err != nil {
		errs = append(errs, fmt.Errorf("tickers: %w", err))
	} else {
		batch.Tickers = tickers
	}

	results := make(chan snapshot, len(symbols))
	sem := make(chan struct{}, c.opts.Workers)
	var wg sync.WaitGroup
	for _, symbol := range symbols {
		wg.Add(1)
		go func(symbol string) {
			defer wg.Done()
			select {
			case sem <- struct{}{}:
			case <-ctx.Done():
				results <- snapshot{symbol: symbol, err: ctx.Err()}
				return
			}
			defer func() { <-sem }()
			results <- c.fetchSymbol(ctx, symbol, intervals)
		}(symbol)
	}
	wg.Wait()
	close(results)
	for snap := range results {
		if snap.err != nil {
			errs = append(errs, snap.err)
		}
		if snap.book.Symbol != "" {
			batch.Books = append(batch.Books, snap.book)
		}
		batch.Trades = append(batch.Trades, snap.trades...)
		batch.Candles = append(batch.Candles, snap.candles...)
	}
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if batch.Count() > 0 {
		if err := c.sink.Write(ctx, batch); err != nil {
			errs = append(errs, fmt.Errorf("sink: %w", err))
		}
	}
	c.logger.Info("collected batch",
		"provider", batch.Provider,
		"symbols", len(symbols),
		"tickers", len(batch.Tickers),
		"books", len(batch.Books),
		"trades", len(batch.Trades),
		"candles", len(batch.Candles),
		"duration", time.Since(start).Round(time.Millisecond),
	)
	return errors.Join(errs...)
}

// intervals reloads the timeframe set and keeps the previous one on failure.
func (c *Collector) intervals() []string {
	if c.opts.IntervalsFunc == nil {
		return c.opts.CandleIntervals
	}
	list, err := c.opts.IntervalsFunc()
	if err != nil {
		c.logger.Warn("timeframe list reload failed; keeping previous", "error", err)
		return c.opts.CandleIntervals
	}
	if len(list) == 0 {
		return c.opts.CandleIntervals
	}
	if !sameSymbols(c.opts.CandleIntervals, list) {
		c.logger.Info("timeframes changed", "intervals", list)
	}
	c.opts.CandleIntervals = list
	return list
}

// symbols reloads the pair allowlist and keeps the previous list on failure.
func (c *Collector) symbols() []string {
	if c.opts.SymbolsFunc == nil {
		return c.opts.Symbols
	}
	list, err := c.opts.SymbolsFunc()
	if err != nil {
		c.logger.Warn("pair list reload failed; keeping previous", "error", err)
		return c.opts.Symbols
	}
	if len(list) == 0 {
		c.logger.Warn("pair list is empty; keeping previous")
		return c.opts.Symbols
	}
	if !sameSymbols(c.opts.Symbols, list) {
		c.logger.Info("pair list changed", "symbols", list)
	}
	c.opts.Symbols = list
	return list
}

// sameSymbols reports whether two symbol lists hold the same symbols in order.
func sameSymbols(a, b []string) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

// snapshot is the per-symbol result of one cycle.
type snapshot struct {
	symbol  string
	book    model.OrderBook
	trades  []model.Trade
	candles []model.Candle
	err     error
}

// fetchSymbol collects the book, trades and candles of one symbol.
// A failing request does not stop the other requests of the same symbol.
func (c *Collector) fetchSymbol(ctx context.Context, symbol string, intervals []string) snapshot {
	snap := snapshot{symbol: symbol}
	var errs []error
	if book, err := c.provider.OrderBook(ctx, symbol, c.opts.Depth); err != nil {
		errs = append(errs, fmt.Errorf("%s order book: %w", symbol, err))
	} else {
		snap.book = book
	}
	if trades, err := c.provider.Trades(ctx, symbol, c.opts.Trades); err != nil {
		errs = append(errs, fmt.Errorf("%s trades: %w", symbol, err))
	} else {
		snap.trades = trades
	}
	for _, interval := range intervals {
		candles, err := c.provider.Candles(ctx, symbol, interval, c.opts.Candles)
		if err != nil {
			errs = append(errs, fmt.Errorf("%s candles %s: %w", symbol, interval, err))
			continue
		}
		snap.candles = append(snap.candles, candles...)
	}
	snap.err = errors.Join(errs...)
	return snap
}
