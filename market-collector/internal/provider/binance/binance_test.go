package binance

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"marketcollector/internal/httpx"
)

// newTestProvider starts a fake Binance server and returns an adapter on it.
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

// TestTickers checks the 24 hour summary parsing and filtering.
func TestTickers(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v3/ticker/24hr", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`[{"symbol":"BTCUSDT","lastPrice":"100.5","bidPrice":"100.4","askPrice":"100.6","volume":"12.5","quoteVolume":"1250","closeTime":1700000000000},
			{"symbol":"ETHUSDT","lastPrice":"2","bidPrice":"1.9","askPrice":"2.1","volume":"3","quoteVolume":"6","closeTime":1700000000000}]`))
	})
	tickers, err := newTestProvider(t, mux).Tickers(context.Background(), []string{"ETHUSDT"})
	if err != nil {
		t.Fatalf("Tickers: %v", err)
	}
	if len(tickers) != 1 || tickers[0].Symbol != "ETHUSDT" || tickers[0].Last != "2" {
		t.Fatalf("unexpected tickers: %+v", tickers)
	}
}

// TestOrderBook checks level parsing and the depth limit mapping.
func TestOrderBook(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v3/depth", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("limit") != "50" {
			t.Errorf("limit = %q", r.URL.Query().Get("limit"))
		}
		w.Write([]byte(`{"lastUpdateId":10,"E":1700000000000,"bids":[["100","1.5"]],"asks":[["100.1","0.5"]]}`))
	})
	book, err := newTestProvider(t, mux).OrderBook(context.Background(), "BTCUSDT", 30)
	if err != nil {
		t.Fatalf("OrderBook: %v", err)
	}
	if len(book.Bids) != 1 || book.Bids[0].Price != "100" || book.Time.UnixMilli() != 1700000000000 {
		t.Fatalf("unexpected book: %+v", book)
	}
}

// TestTrades checks that a buyer maker maps to a sell aggressor.
func TestTrades(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v3/trades", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`[{"id":1,"price":"100","qty":"0.01","time":1700000000123,"isBuyerMaker":true},
			{"id":2,"price":"99","qty":"0.02","time":1700000000456,"isBuyerMaker":false}]`))
	})
	trades, err := newTestProvider(t, mux).Trades(context.Background(), "BTCUSDT", 10)
	if err != nil {
		t.Fatalf("Trades: %v", err)
	}
	if len(trades) != 2 || trades[0].Side != "sell" || trades[1].Side != "buy" {
		t.Fatalf("unexpected sides: %+v", trades)
	}
	if trades[0].ID != "1" || trades[0].Time.UnixMilli() != 1700000000123 {
		t.Fatalf("unexpected trade: %+v", trades[0])
	}
}

// TestCandles checks kline parsing and the closed flag.
func TestCandles(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v3/klines", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("interval") != "1m" {
			t.Errorf("interval = %q", r.URL.Query().Get("interval"))
		}
		w.Write([]byte(`[[1700000000000,"1","2","0.5","1.5","5",1700000059999,"0",0,"0","0","0"],
			[1700000060000,"2","3","1","2.5","10",1700000119999,"0",0,"0","0","0"]]`))
	})
	candles, err := newTestProvider(t, mux).Candles(context.Background(), "BTCUSDT", "1m", 2)
	if err != nil {
		t.Fatalf("Candles: %v", err)
	}
	if len(candles) != 2 || candles[0].Open != "1" || candles[0].Volume != "5" {
		t.Fatalf("unexpected candles: %+v", candles)
	}
	if !candles[0].Closed || candles[1].Closed {
		t.Fatal("only the last candle may be open")
	}
}

// TestErrorBody checks that the Binance error object becomes a Go error.
func TestErrorBody(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/v3/trades", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"code":-1121,"msg":"Invalid symbol."}`))
	})
	if _, err := newTestProvider(t, mux).Trades(context.Background(), "NOPE", 10); err == nil {
		t.Fatal("invalid symbol must fail")
	}
}
