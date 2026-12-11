package stream

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"

	"marketcollector/internal/model"
)

// TestHubBroadcastsBatchWithPairFilter checks the real WebSocket handshake,
// the hello frame and per-client pair filtering.
func TestHubBroadcastsBatchWithPairFilter(t *testing.T) {
	hub := NewHub(slog.New(slog.NewTextHandler(io.Discard, nil)))
	defer hub.Close()
	hub.SetSource("bybit", func() []string { return []string{"BTCUSDT", "ETHUSDT"} }, []string{"5s"})

	server := httptest.NewServer(http.HandlerFunc(hub.ServeWS))
	defer server.Close()

	url := "ws" + strings.TrimPrefix(server.URL, "http") + "?pairs=BTCUSDT"
	conn, _, err := websocket.DefaultDialer.Dial(url, nil)
	if err != nil {
		t.Fatalf("dial: %v", err)
	}
	defer conn.Close()
	_ = conn.SetReadDeadline(time.Now().Add(5 * time.Second))

	var hello message
	if err := conn.ReadJSON(&hello); err != nil {
		t.Fatalf("read hello: %v", err)
	}
	if hello.Type != "hello" || hello.Provider != "bybit" {
		t.Fatalf("unexpected hello: %+v", hello)
	}

	// The server confirms the initial ?pairs= filter before any batch.
	var initial message
	if err := conn.ReadJSON(&initial); err != nil {
		t.Fatalf("read initial subscribed frame: %v", err)
	}
	if initial.Type != "subscribed" || len(initial.Pairs) != 1 || initial.Pairs[0] != "BTCUSDT" {
		t.Fatalf("unexpected initial subscription: %+v", initial)
	}

	batch := model.Batch{
		Provider:  "bybit",
		FetchedAt: time.Now().UTC(),
		Tickers:   []model.Ticker{{Symbol: "BTCUSDT", Last: "100"}, {Symbol: "ETHUSDT", Last: "10"}},
		Candles: []model.Candle{
			{Symbol: "BTCUSDT", Interval: "1m", Close: "100"},
			{Symbol: "ETHUSDT", Interval: "1m", Close: "10"},
		},
	}
	if err := hub.Write(context.Background(), batch); err != nil {
		t.Fatalf("Write: %v", err)
	}

	var got message
	if err := conn.ReadJSON(&got); err != nil {
		t.Fatalf("read batch: %v", err)
	}
	if got.Type != "batch" {
		t.Fatalf("unexpected frame: %+v", got)
	}
	if len(got.Tickers) != 1 || got.Tickers[0].Symbol != "BTCUSDT" {
		t.Fatalf("ticker filter failed: %+v", got.Tickers)
	}
	if len(got.Candles) != 1 || got.Candles[0].Symbol != "BTCUSDT" {
		t.Fatalf("candle filter failed: %+v", got.Candles)
	}
}

// TestHubSubscribeChangesInterval checks that a subscribe frame switches the
// timeframe filter and that the hub reports the demanded interval.
func TestHubSubscribeChangesInterval(t *testing.T) {
	hub := NewHub(slog.New(slog.NewTextHandler(io.Discard, nil)))
	defer hub.Close()
	hub.SetSource("okx", func() []string { return []string{"BTCUSDT"} }, []string{"5s"})

	server := httptest.NewServer(http.HandlerFunc(hub.ServeWS))
	defer server.Close()

	conn, _, err := websocket.DefaultDialer.Dial("ws"+strings.TrimPrefix(server.URL, "http"), nil)
	if err != nil {
		t.Fatalf("dial: %v", err)
	}
	defer conn.Close()
	_ = conn.SetReadDeadline(time.Now().Add(5 * time.Second))

	var hello message
	if err := conn.ReadJSON(&hello); err != nil {
		t.Fatalf("read hello: %v", err)
	}
	if hello.Type != "hello" || hello.Intervals[0] != "5s" || len(hello.Supported) == 0 {
		t.Fatalf("unexpected hello: %+v", hello)
	}
	var initial message
	if err := conn.ReadJSON(&initial); err != nil {
		t.Fatalf("read initial subscribed frame: %v", err)
	}

	if err := conn.WriteJSON(request{Type: "subscribe", Intervals: []string{"1m"}}); err != nil {
		t.Fatalf("write subscribe: %v", err)
	}
	var ack message
	if err := conn.ReadJSON(&ack); err != nil {
		t.Fatalf("read subscribed: %v", err)
	}
	if ack.Type != "subscribed" || len(ack.Intervals) != 1 || ack.Intervals[0] != "1m" {
		t.Fatalf("unexpected subscribed frame: %+v", ack)
	}
	if got := hub.DemandedIntervals(); len(got) != 1 || got[0] != "1m" {
		t.Fatalf("demanded intervals = %v, want [1m]", got)
	}

	// An unsupported timeframe is rejected and keeps the previous filter.
	if err := conn.WriteJSON(request{Type: "subscribe", Intervals: []string{"7m"}}); err != nil {
		t.Fatalf("write bad subscribe: %v", err)
	}
	var bad message
	if err := conn.ReadJSON(&bad); err != nil {
		t.Fatalf("read error frame: %v", err)
	}
	if bad.Type != "error" || bad.Error == "" {
		t.Fatalf("unexpected error frame: %+v", bad)
	}

	batch := model.Batch{
		Provider:  "okx",
		FetchedAt: time.Now().UTC(),
		Candles: []model.Candle{
			{Symbol: "BTCUSDT", Interval: "5s", Close: "100"},
			{Symbol: "BTCUSDT", Interval: "1m", Close: "101"},
		},
	}
	if err := hub.Write(context.Background(), batch); err != nil {
		t.Fatalf("Write: %v", err)
	}
	var got message
	if err := conn.ReadJSON(&got); err != nil {
		t.Fatalf("read batch: %v", err)
	}
	if len(got.Candles) != 1 || got.Candles[0].Interval != "1m" {
		t.Fatalf("interval filter failed: %+v", got.Candles)
	}
}
