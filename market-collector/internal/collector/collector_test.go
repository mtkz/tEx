package collector_test

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"testing"
	"time"

	"marketcollector/internal/collector"
	"marketcollector/internal/model"
)

// fakeProvider implements provider.Provider without any network access.
type fakeProvider struct {
	candlesErr error
}

func (f *fakeProvider) Name() string { return "fake" }

func (f *fakeProvider) Instruments(context.Context) ([]model.Instrument, error) {
	return []model.Instrument{{Symbol: "BTCUSDT", Base: "BTC", Quote: "USDT", Kind: "spot"}}, nil
}

func (f *fakeProvider) Tickers(context.Context, []string) ([]model.Ticker, error) {
	return []model.Ticker{{Symbol: "BTCUSDT", Last: "100"}}, nil
}

func (f *fakeProvider) OrderBook(_ context.Context, symbol string, _ int) (model.OrderBook, error) {
	return model.OrderBook{Symbol: symbol, Bids: []model.Level{{Price: "99", Quantity: "1"}}}, nil
}

func (f *fakeProvider) Trades(_ context.Context, symbol string, _ int) ([]model.Trade, error) {
	return []model.Trade{{ID: "1", Symbol: symbol, Price: "100", Quantity: "0.1", Side: model.SideBuy}}, nil
}

func (f *fakeProvider) Candles(_ context.Context, symbol, interval string, _ int) ([]model.Candle, error) {
	if f.candlesErr != nil {
		return nil, f.candlesErr
	}
	return []model.Candle{{Symbol: symbol, Interval: interval, Close: "100", Closed: true}}, nil
}

// memorySink records the batches it receives.
type memorySink struct {
	batches []model.Batch
	err     error
}

func (m *memorySink) Write(_ context.Context, batch model.Batch) error {
	if m.err != nil {
		return m.err
	}
	m.batches = append(m.batches, batch)
	return nil
}

func (m *memorySink) Close() error { return nil }

func quietLogger() *slog.Logger {
	return slog.New(slog.NewTextHandler(io.Discard, nil))
}

// TestRunOnceCollectsAllKinds checks one cycle fills every record kind and
// every candle timeframe.
func TestRunOnceCollectsAllKinds(t *testing.T) {
	sink := &memorySink{}
	c := collector.New(&fakeProvider{}, sink, collector.Options{
		Symbols: []string{"BTCUSDT"}, CandleIntervals: []string{"1m", "5m"},
		Depth: 10, Trades: 10, Candles: 10, Workers: 2,
	}, quietLogger())
	if err := c.RunOnce(context.Background()); err != nil {
		t.Fatalf("RunOnce: %v", err)
	}
	if len(sink.batches) != 1 {
		t.Fatalf("batches = %d, want 1", len(sink.batches))
	}
	batch := sink.batches[0]
	if batch.Provider != "fake" || len(batch.Tickers) != 1 || len(batch.Books) != 1 || len(batch.Trades) != 1 {
		t.Fatalf("unexpected batch: %+v", batch)
	}
	if len(batch.Candles) != 2 {
		t.Fatalf("candles = %d, want 2 (one per interval)", len(batch.Candles))
	}
	if batch.FetchedAt.IsZero() {
		t.Fatal("FetchedAt must be set")
	}
}

// TestRunOnceKeepsPartialData checks that one failed call does not drop the rest.
func TestRunOnceKeepsPartialData(t *testing.T) {
	sink := &memorySink{}
	c := collector.New(&fakeProvider{candlesErr: errors.New("boom")}, sink, collector.Options{
		Symbols: []string{"BTCUSDT"}, CandleIntervals: []string{"1m"},
		Depth: 10, Trades: 10, Candles: 10, Workers: 1, Poll: time.Second,
	}, quietLogger())
	err := c.RunOnce(context.Background())
	if err == nil {
		t.Fatal("a failed request must be reported")
	}
	if len(sink.batches) != 1 || len(sink.batches[0].Candles) != 0 {
		t.Fatalf("partial batch is wrong: %+v", sink.batches)
	}
	if len(sink.batches[0].Trades) != 1 {
		t.Fatal("trades must survive a candle failure")
	}
}

// TestSinkFailureIsReported checks that a failing sink is an error, not silence.
func TestSinkFailureIsReported(t *testing.T) {
	sink := &memorySink{err: errors.New("disk full")}
	c := collector.New(&fakeProvider{}, sink, collector.Options{
		Symbols: []string{"BTCUSDT"}, CandleIntervals: []string{"1m"},
		Depth: 10, Trades: 10, Candles: 10, Workers: 1,
	}, quietLogger())
	if err := c.RunOnce(context.Background()); err == nil {
		t.Fatal("sink error must be reported")
	}
}

// TestPairsReload checks that a new pair list is used on the next cycle
// without a restart.
func TestPairsReload(t *testing.T) {
	sink := &memorySink{}
	lists := [][]string{{"BTCUSDT"}, {"BTCUSDT", "ETHUSDT"}}
	index := 0
	c := collector.New(&fakeProvider{}, sink, collector.Options{
		Symbols:         []string{"BTCUSDT"},
		CandleIntervals: []string{"1m"},
		SymbolsFunc: func() ([]string, error) {
			list := lists[index]
			if index < len(lists)-1 {
				index++
			}
			return list, nil
		},
		Depth: 10, Trades: 10, Candles: 10, Workers: 1,
	}, quietLogger())
	for i := 0; i < 2; i++ {
		if err := c.RunOnce(context.Background()); err != nil {
			t.Fatalf("RunOnce %d: %v", i, err)
		}
	}
	if got := len(sink.batches[0].Books); got != 1 {
		t.Fatalf("first cycle books = %d, want 1", got)
	}
	if got := len(sink.batches[1].Books); got != 2 {
		t.Fatalf("second cycle books = %d, want 2 after reload", got)
	}
}
