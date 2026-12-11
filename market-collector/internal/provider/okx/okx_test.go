package okx

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"marketcollector/internal/httpx"
)

// newTestProvider starts a fake OKX server and returns an adapter on it.
func newTestProvider(t *testing.T, mux *http.ServeMux) *Provider {
	t.Helper()
	server := httptest.NewServer(mux)
	t.Cleanup(server.Close)
	client, err := httpx.New(5*time.Second, httpx.ProxyOff)
	if err != nil {
		t.Fatalf("httpx.New: %v", err)
	}
	return New(client, server.URL)
}

// TestTickers checks instrument ID to canonical symbol mapping.
func TestTickers(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v5/market/tickers", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("instType") != "SPOT" {
			t.Errorf("instType = %q", r.URL.Query().Get("instType"))
		}
		w.Write([]byte(`{"code":"0","msg":"","data":[
			{"instId":"BTC-USDT","last":"100.5","bidPx":"100.4","askPx":"100.6","vol24h":"12.5","volCcy24h":"1250","ts":"1700000000000"},
			{"instId":"ETH-USDT","last":"2","bidPx":"1.9","askPx":"2.1","vol24h":"3","volCcy24h":"6","ts":"1700000000000"}]}`))
	})
	tickers, err := newTestProvider(t, mux).Tickers(context.Background(), []string{"BTCUSDT"})
	if err != nil {
		t.Fatalf("Tickers: %v", err)
	}
	if len(tickers) != 1 || tickers[0].Symbol != "BTCUSDT" || tickers[0].Ask != "100.6" {
		t.Fatalf("unexpected tickers: %+v", tickers)
	}
}

// TestOrderBook checks instId conversion and price sorting on both sides.
func TestOrderBook(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v5/market/books", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("instId") != "BTC-USDT" {
			t.Errorf("instId = %q", r.URL.Query().Get("instId"))
		}
		w.Write([]byte(`{"code":"0","data":[{"ts":"1700000000000",
			"bids":[["100","1","0","1"],["99.5","2","0","1"],["100.1","0.5","0","1"]],
			"asks":[["101","1","0","1"],["100.9","2","0","1"]]}]}`))
	})
	book, err := newTestProvider(t, mux).OrderBook(context.Background(), "BTCUSDT", 10)
	if err != nil {
		t.Fatalf("OrderBook: %v", err)
	}
	if len(book.Bids) != 3 || book.Bids[0].Price != "100.1" || book.Bids[2].Price != "99.5" {
		t.Fatalf("bids are not descending: %+v", book.Bids)
	}
	if len(book.Asks) != 2 || book.Asks[0].Price != "100.9" {
		t.Fatalf("asks are not ascending: %+v", book.Asks)
	}
}

// TestTrades checks side mapping and timestamps.
func TestTrades(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v5/market/trades", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"code":"0","data":[
			{"tradeId":"1","px":"100","sz":"0.01","side":"buy","ts":"1700000000123"},
			{"tradeId":"2","px":"99","sz":"0.02","side":"sell","ts":"1700000000456"}]}`))
	})
	trades, err := newTestProvider(t, mux).Trades(context.Background(), "BTCUSDT", 10)
	if err != nil {
		t.Fatalf("Trades: %v", err)
	}
	if len(trades) != 2 || trades[0].Side != "buy" || trades[1].Side != "sell" {
		t.Fatalf("unexpected sides: %+v", trades)
	}
	if trades[1].Time.UnixMilli() != 1700000000456 {
		t.Fatalf("unexpected time: %v", trades[1].Time)
	}
}

// TestCandles checks bar code mapping, reversal and the confirm flag.
func TestCandles(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v5/market/candles", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("bar") != "1H" {
			t.Errorf("bar = %q", r.URL.Query().Get("bar"))
		}
		w.Write([]byte(`{"code":"0","data":[
			["1700000060000","2","3","1","2.5","10","10","25","0"],
			["1700000000000","1","2","0.5","1.5","5","5","7.5","1"]]}`))
	})
	candles, err := newTestProvider(t, mux).Candles(context.Background(), "BTCUSDT", "1h", 2)
	if err != nil {
		t.Fatalf("Candles: %v", err)
	}
	if len(candles) != 2 || candles[0].OpenTime.UnixMilli() != 1700000000000 {
		t.Fatalf("candles are not oldest first: %+v", candles)
	}
	if !candles[0].Closed || candles[1].Closed {
		t.Fatal("confirm flag is not mapped")
	}
}

// TestErrorCode checks that a non zero code becomes an error.
func TestErrorCode(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v5/market/books", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"code":"51000","msg":"Parameter instId error"}`))
	})
	if _, err := newTestProvider(t, mux).OrderBook(context.Background(), "BTCUSDT", 10); err == nil {
		t.Fatal("code 51000 must fail")
	}
}
