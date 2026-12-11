package collector

import (
	"context"
	"errors"
	"log/slog"
	"sync"
	"sync/atomic"
	"time"

	"marketcollector/internal/model"
)

// LiveOptions controls the live pipeline.
type LiveOptions struct {
	// Queue is the number of batches buffered between the socket reader and the
	// persistence writer.
	Queue int
	// Flush groups events for the WebSocket clients and bounds the latency.
	Flush time.Duration
	// PersistFlush groups events for the persistence sinks.
	PersistFlush time.Duration
	// MaxBatch forces a flush at this record count.
	MaxBatch int
	// BookSample is the minimum time between two persisted books per symbol.
	BookSample time.Duration
}

// Live forwards normalized stream events to the sinks. It never blocks the
// market socket on a slow sink: the persistence queue is bounded and a batch
// that cannot enter it is logged and counted as lost.
type Live struct {
	persist model.Sink
	hub     model.Sink
	opts    LiveOptions
	logger  *slog.Logger

	dropped  atomic.Int64
	errors   atomic.Int64
	lastBook map[string]time.Time
}

// NewLive builds the live pipeline. persist may be nil; hub may be nil.
func NewLive(persist, hub model.Sink, opts LiveOptions, logger *slog.Logger) *Live {
	if logger == nil {
		logger = slog.Default()
	}
	if opts.Queue < 1 {
		opts.Queue = 64
	}
	if opts.Flush <= 0 {
		opts.Flush = 100 * time.Millisecond
	}
	if opts.PersistFlush <= 0 {
		opts.PersistFlush = time.Second
	}
	if opts.MaxBatch < 1 {
		opts.MaxBatch = 1000
	}
	if opts.BookSample < 0 {
		opts.BookSample = 0
	}
	return &Live{
		persist:  persist,
		hub:      hub,
		opts:     opts,
		logger:   logger,
		lastBook: make(map[string]time.Time),
	}
}

// Stats returns the number of lost batches and persistence errors.
func (l *Live) Stats() (dropped, errors int64) {
	return l.dropped.Load(), l.errors.Load()
}

// Run reads the stream until it ends or ctx is cancelled.
func (l *Live) Run(ctx context.Context, feed model.Stream) error {
	batches := make(chan model.Batch, l.opts.Queue)
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		l.writeLoop(ctx, batches)
	}()

	provider := feed.Health().Provider
	if provider == "" {
		provider = "unknown"
	}
	flush := time.NewTicker(l.opts.Flush)
	defer flush.Stop()
	pending := model.Batch{Provider: provider}
	events := feed.Events()

	for {
		select {
		case <-ctx.Done():
			l.flushFinal(ctx, &pending, batches)
			close(batches)
			wg.Wait()
			return nil
		case <-flush.C:
			l.flush(ctx, &pending, batches, true)
		case event, ok := <-events:
			if !ok {
				l.flushFinal(ctx, &pending, batches)
				close(batches)
				wg.Wait()
				return nil
			}
			pending.FetchedAt = time.Now().UTC()
			l.add(&pending, event)
			if pending.Count() >= l.opts.MaxBatch {
				l.flush(ctx, &pending, batches, true)
			}
		}
	}
}

// add puts one event into the pending batch. Books and tickers replace the
// previous update of the same symbol, so one batch holds one view per symbol.
func (l *Live) add(batch *model.Batch, event model.Event) {
	switch event.Kind {
	case model.EventTrade:
		if event.Trade != nil {
			batch.Trades = append(batch.Trades, *event.Trade)
		}
	case model.EventTicker:
		if event.Ticker != nil {
			batch.Tickers = upsertTicker(batch.Tickers, *event.Ticker)
		}
	case model.EventOrderBook:
		if event.Book != nil {
			batch.Books = upsertBook(batch.Books, *event.Book)
		}
	}
}

// flushFinal writes the last pending batch even while the process shuts down.
func (l *Live) flushFinal(ctx context.Context, pending *model.Batch, batches chan<- model.Batch) {
	writeCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
	defer cancel()
	l.flush(writeCtx, pending, batches, true)
}

// flush publishes the pending batch and queues it for persistence.
func (l *Live) flush(ctx context.Context, pending *model.Batch, batches chan<- model.Batch, persist bool) {
	if pending.Count() == 0 {
		return
	}
	pending.FetchedAt = time.Now().UTC()
	if l.hub != nil {
		if err := l.hub.Write(ctx, *pending); err != nil {
			l.logger.Warn("live hub write failed", "error", err)
		}
	}
	if persist && l.persist != nil {
		batch := l.persistBatch(*pending)
		if batch.Count() > 0 {
			select {
			case batches <- batch:
			case <-ctx.Done():
			case <-time.After(5 * time.Second):
				l.dropped.Add(1)
				l.logger.Error("live persistence queue is full; a batch was lost",
					"records", batch.Count(),
					"dropped_batches", l.dropped.Load(),
				)
			}
		}
	}
	*pending = model.Batch{Provider: pending.Provider}
}

// persistBatch drops books that were already persisted recently, so the
// database keeps samples instead of every delta.
func (l *Live) persistBatch(batch model.Batch) model.Batch {
	out := model.Batch{
		Provider:  batch.Provider,
		FetchedAt: batch.FetchedAt,
		Tickers:   batch.Tickers,
		Trades:    batch.Trades,
		Candles:   batch.Candles,
	}
	now := time.Now()
	for _, book := range batch.Books {
		if last, ok := l.lastBook[book.Symbol]; ok && now.Sub(last) < l.opts.BookSample {
			continue
		}
		l.lastBook[book.Symbol] = now
		out.Books = append(out.Books, book)
	}
	return out
}

// writeLoop groups queued batches and writes them to the persistence sinks.
func (l *Live) writeLoop(ctx context.Context, batches <-chan model.Batch) {
	flush := time.NewTicker(l.opts.PersistFlush)
	defer flush.Stop()
	var pending model.Batch
	write := func(writeCtx context.Context) {
		if pending.Count() == 0 {
			return
		}
		batch := pending
		pending = model.Batch{Provider: batch.Provider}
		if err := l.persist.Write(writeCtx, batch); err != nil {
			l.errors.Add(1)
			l.logger.Error("live persistence failed",
				"records", batch.Count(),
				"errors", l.errors.Load(),
				"error", err,
			)
		}
	}
	for {
		select {
		case <-ctx.Done():
			// The last batch must still reach the database.
			writeCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
			write(writeCtx)
			cancel()
			return
		case <-flush.C:
			write(ctx)
		case batch, ok := <-batches:
			if !ok {
				write(ctx)
				return
			}
			pending = mergeBatch(pending, batch)
			if pending.Count() >= l.opts.MaxBatch {
				write(ctx)
			}
		}
	}
}

// RunCandles polls REST candles until ctx is cancelled. It is used while the
// live feed supplies trades, order books and tickers.
func (c *Collector) RunCandles(ctx context.Context) error {
	if err := c.writeCandles(ctx); err != nil && ctx.Err() == nil {
		c.logger.Warn("candle cycle failed", "provider", c.provider.Name(), "error", err)
	}
	ticker := time.NewTicker(c.opts.Poll)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return nil
		case <-ticker.C:
			if err := c.writeCandles(ctx); err != nil && ctx.Err() == nil {
				c.logger.Warn("candle cycle failed", "provider", c.provider.Name(), "error", err)
			}
		}
	}
}

// writeCandles fetches the candles of every symbol and interval once.
func (c *Collector) writeCandles(ctx context.Context) error {
	start := time.Now()
	symbols := c.symbols()
	intervals := c.intervals()
	batch := model.Batch{Provider: c.provider.Name(), FetchedAt: start.UTC()}
	errs := make(chan error, len(symbols))
	sem := make(chan struct{}, c.opts.Workers)
	var mu sync.Mutex
	var wg sync.WaitGroup
	for _, symbol := range symbols {
		wg.Add(1)
		go func(symbol string) {
			defer wg.Done()
			select {
			case sem <- struct{}{}:
			case <-ctx.Done():
				return
			}
			defer func() { <-sem }()
			for _, interval := range intervals {
				candles, err := c.provider.Candles(ctx, symbol, interval, c.opts.Candles)
				if err != nil {
					errs <- err
					continue
				}
				mu.Lock()
				batch.Candles = append(batch.Candles, candles...)
				mu.Unlock()
			}
		}(symbol)
	}
	wg.Wait()
	close(errs)
	var list []error
	for err := range errs {
		list = append(list, err)
	}
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if batch.Count() > 0 {
		if err := c.sink.Write(ctx, batch); err != nil {
			list = append(list, err)
		}
	}
	c.logger.Info("candles refreshed",
		"provider", batch.Provider,
		"symbols", len(symbols),
		"intervals", len(intervals),
		"candles", len(batch.Candles),
		"duration", time.Since(start).Round(time.Millisecond),
	)
	return errors.Join(list...)
}

// mergeBatch appends one batch to another.
func mergeBatch(into, batch model.Batch) model.Batch {
	if into.Provider == "" {
		into.Provider = batch.Provider
	}
	into.FetchedAt = batch.FetchedAt
	into.Tickers = append(into.Tickers, batch.Tickers...)
	into.Books = append(into.Books, batch.Books...)
	into.Trades = append(into.Trades, batch.Trades...)
	into.Candles = append(into.Candles, batch.Candles...)
	return into
}

// upsertTicker replaces the ticker of the same symbol.
func upsertTicker(list []model.Ticker, ticker model.Ticker) []model.Ticker {
	for i := range list {
		if list[i].Symbol == ticker.Symbol {
			list[i] = ticker
			return list
		}
	}
	return append(list, ticker)
}

// upsertBook replaces the book of the same symbol.
func upsertBook(list []model.OrderBook, book model.OrderBook) []model.OrderBook {
	for i := range list {
		if list[i].Symbol == book.Symbol {
			list[i] = book
			return list
		}
	}
	return append(list, book)
}
