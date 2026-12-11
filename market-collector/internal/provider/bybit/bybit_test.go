package bybit

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"marketcollector/internal/httpx"
)

// newTestProvider starts a fake Bybit server and returns an adapter on it.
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

// TestTickers checks parsing and symbol filtering.
func TestTickers(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/v5/market/tickers", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("category") != "spot" {
			t.Errorf("category = %q", r.URL.Query().Get("category"))
		}
		w.Write([]byte(`{"retCode":0,"retMsg":"OK","time":1700000000000,"result":{"list":[
			{"symbol":"BTCUSDT","lastPrice":"100.5","bid1Price":"100.4","ask1Price":"100.6","volume24h":"12.5","turnover24h":"1250"},
			{"symbol":"ETHUSDT","lastPrice":"2","bid1Price":"1.9","ask1Price":"2.1","volume24h":"3","turnover24h":"6"}]}}`))
	})
	tickers, err := newTestProvider(t, mux).Tickers(context.Background(), []string{"BTCUSDT"})
	if err != nil {
		t.Fatalf("Tickers: %v", err)
	}
	if len(tickers) != 1 || tickers[0].Symbol != "BTCUSDT" || tickers[0].Last != "100.5" || tickers[0].QuoteVolume24h != "1250" {
		t.Fatalf("unexpected tickers: %+v", tickers)
	}
}

// TestOrderBook checks level parsing, order and the accepted depth limit.
func TestOrderBook(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/v5/market/orderbook", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("limit") != "50" {
			t.Errorf("limit = %q", r.URL.Query().Get("limit"))
		}
		w.Write([]byte(`{"retCode":0,"retMsg":"OK","result":{"s":"BTCUSDT","b":[["100","1.5"],["99.9","2"]],"a":[["100.1","0.5"]],"ts":1700000000000}}`))
	})
	book, err := newTestProvider(t, mux).OrderBook(context.Background(), "BTCUSDT", 20)
	if err != nil {
		t.Fatalf("OrderBook: %v", err)
	}
	if len(book.Bids) != 2 || book.Bids[0].Price != "100" || book.Bids[0].Quantity != "1.5" {
		t.Fatalf("unexpected bids: %+v", book.Bids)
	}
	if len(book.Asks) != 1 || book.Time.UnixMilli() != 1700000000000 {
		t.Fatalf("unexpected asks or time: %+v", book)
	}
}

// TestTrades checks side mapping and the millisecond string time.
func TestTrades(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/v5/market/recent-trade", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"retCode":0,"result":{"list":[
			{"execId":"a1","price":"100","size":"0.01","side":"Buy","time":"1700000000123"},
			{"execId":"a2","price":"99","size":"0.02","side":"Sell","time":"1700000000456"}]}}`))
	})
	trades, err := newTestProvider(t, mux).Trades(context.Background(), "BTCUSDT", 10)
	if err != nil {
		t.Fatalf("Trades: %v", err)
	}
	if len(trades) != 2 || trades[0].Side != "buy" || trades[1].Side != "sell" {
		t.Fatalf("unexpected sides: %+v", trades)
	}
	if trades[0].Time.UnixMilli() != 1700000000123 {
		t.Fatalf("unexpected time: %v", trades[0].Time)
	}
}

// TestCandles checks reversal to oldest first and the closed flag.
func TestCandles(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/v5/market/kline", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("interval") != "60" {
			t.Errorf("interval = %q", r.URL.Query().Get("interval"))
		}
		w.Write([]byte(`{"retCode":0,"result":{"list":[
			["1700000060000","2","3","1","2.5","10","25"],
			["1700000000000","1","2","0.5","1.5","5","7.5"]]}}`))
	})
	candles, err := newTestProvider(t, mux).Candles(context.Background(), "BTCUSDT", "1h", 2)
	if err != nil {
		t.Fatalf("Candles: %v", err)
	}
	if len(candles) != 2 || candles[0].OpenTime.UnixMilli() != 1700000000000 {
		t.Fatalf("candles are not oldest first: %+v", candles)
	}
	if !candles[0].Closed || candles[1].Closed {
		t.Fatal("only the last candle may be open")
	}
}

// TestErrorCode checks that a non zero retCode becomes an error.
func TestErrorCode(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/v5/market/orderbook", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte(`{"retCode":10001,"retMsg":"params error"}`))
	})
	if _, err := newTestProvider(t, mux).OrderBook(context.Background(), "BTCUSDT", 50); err == nil {
		t.Fatal("retCode 10001 must fail")
	}
}
