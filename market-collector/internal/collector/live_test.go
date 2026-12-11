package collector_test

import (
	"context"
	"io"
	"log/slog"
	"sync"
	"testing"
	"time"

	"marketcollector/internal/collector"
	"marketcollector/internal/model"
)

// fakeStream feeds a fixed channel of events.
type fakeStream struct {
	events chan model.Event
}

func (f *fakeStream) Run(ctx context.Context) error {
	<-ctx.Done()
	return nil
}

func (f *fakeStream) Events() <-chan model.Event { return f.events }

func (f *fakeStream) Health() model.Health { return model.Health{Provider: "bybit"} }

// recorder counts the records it receives.
type recorder struct {
	mu      sync.Mutex
	batches []model.Batch
}

func (r *recorder) Write(_ context.Context, batch model.Batch) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.batches = append(r.batches, batch)
	return nil
}

func (r *recorder) Close() error { return nil }

func (r *recorder) count(kind model.EventKind) int {
	r.mu.Lock()
	defer r.mu.Unlock()
	total := 0
	for _, batch := range r.batches {
		switch kind {
		case model.EventTrade:
			total += len(batch.Trades)
		case model.EventOrderBook:
			total += len(batch.Books)
		case model.EventTicker:
			total += len(batch.Tickers)
		}
	}
	return total
}

// waitFor polls a condition until it holds or the timeout expires.
func waitFor(t *testing.T, what string, timeout time.Duration, condition func() bool) {
	t.Helper()
	deadline := time.Now().Add(timeout)
	for time.Now().Before(deadline) {
		if condition() {
			return
		}
		time.Sleep(5 * time.Millisecond)
	}
	t.Fatalf("timed out waiting for %s", what)
}

// TestLivePublishesTradesAndSamplesBooks checks that the live pipeline sends
// every trade to both sinks while books are persisted as samples only.
func TestLivePublishesTradesAndSamplesBooks(t *testing.T) {
	persist := &recorder{}
	hub := &recorder{}
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	live := collector.NewLive(persist, hub, collector.LiveOptions{
		Queue:        4,
		Flush:        10 * time.Millisecond,
		PersistFlush: 20 * time.Millisecond,
		MaxBatch:     100,
		BookSample:   time.Hour,
	}, logger)

	feed := &fakeStream{events: make(chan model.Event, 16)}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- live.Run(ctx, feed) }()

	feed.events <- model.Event{Kind: model.EventTrade, Provider: "bybit", Trade: &model.Trade{
		ID: "t1", Symbol: "BTCUSDT", Price: "95000", Quantity: "0.01", Side: model.SideBuy, Time: time.Now(),
	}}
	feed.events <- model.Event{Kind: model.EventTicker, Provider: "bybit", Ticker: &model.Ticker{
		Symbol: "BTCUSDT", Last: "95000", Time: time.Now(),
	}}
	feed.events <- model.Event{Kind: model.EventOrderBook, Provider: "bybit", Book: &model.OrderBook{
		Symbol: "BTCUSDT", Time: time.Now(), Bids: []model.Level{{Price: "94999", Quantity: "1"}},
	}}
	waitFor(t, "the first book", 2*time.Second, func() bool { return hub.count(model.EventOrderBook) == 1 })

	feed.events <- model.Event{Kind: model.EventOrderBook, Provider: "bybit", Book: &model.OrderBook{
		Symbol: "BTCUSDT", Time: time.Now(), Bids: []model.Level{{Price: "95000", Quantity: "2"}},
	}}
	waitFor(t, "the second book", 2*time.Second, func() bool { return hub.count(model.EventOrderBook) == 2 })

	feed.events <- model.Event{Kind: model.EventTrade, Provider: "bybit", Trade: &model.Trade{
		ID: "t2", Symbol: "BTCUSDT", Price: "95001", Quantity: "0.02", Side: model.SideSell, Time: time.Now(),
	}}
	waitFor(t, "the second trade", 2*time.Second, func() bool { return hub.count(model.EventTrade) == 2 })

	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("Run: %v", err)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("Run did not stop")
	}

	if got := hub.count(model.EventTrade); got != 2 {
		t.Fatalf("hub trades = %d, want 2", got)
	}
	if got := hub.count(model.EventOrderBook); got != 2 {
		t.Fatalf("hub books = %d, want 2", got)
	}
	// Both books went to the clients, but only the first one is persisted
	// inside the one hour sampling window.
	if got := persist.count(model.EventOrderBook); got != 1 {
		t.Fatalf("persisted books = %d, want 1", got)
	}
	if got := persist.count(model.EventTrade); got != 2 {
		t.Fatalf("persisted trades = %d, want 2", got)
	}
	if dropped, failed := live.Stats(); dropped != 0 || failed != 0 {
		t.Fatalf("stats = dropped %d, failed %d", dropped, failed)
	}
}

// TestLiveStopsWhenTheStreamEnds checks a clean shutdown of the pipeline.
func TestLiveStopsWhenTheStreamEnds(t *testing.T) {
	persist := &recorder{}
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	live := collector.NewLive(persist, nil, collector.LiveOptions{Flush: 5 * time.Millisecond, PersistFlush: 5 * time.Millisecond}, logger)
	feed := &fakeStream{events: make(chan model.Event, 1)}
	feed.events <- model.Event{Kind: model.EventTrade, Provider: "bybit", Trade: &model.Trade{
		ID: "t1", Symbol: "BTCUSDT", Price: "1", Quantity: "1", Side: model.SideBuy,
	}}
	close(feed.events)
	if err := live.Run(context.Background(), feed); err != nil {
		t.Fatalf("Run: %v", err)
	}
	if got := persist.count(model.EventTrade); got != 1 {
		t.Fatalf("persisted trades = %d, want 1", got)
	}
}
