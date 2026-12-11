package bybit

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gorilla/websocket"

	"marketcollector/internal/model"
)

// nextEvent waits for one published event.
func nextEvent(t *testing.T, events <-chan model.Event) model.Event {
	t.Helper()
	select {
	case event := <-events:
		return event
	case <-time.After(2 * time.Second):
		t.Fatal("no event was published")
		return model.Event{}
	}
}

// expectNoEvent checks that nothing else is published.
func expectNoEvent(t *testing.T, events <-chan model.Event) {
	t.Helper()
	select {
	case event := <-events:
		t.Fatalf("unexpected event: %+v", event)
	case <-time.After(50 * time.Millisecond):
	}
}

// TestStreamTradeFrame checks parsing of several trades in one message.
func TestStreamTradeFrame(t *testing.T) {
	feed := newStream(nil, []string{"BTCUSDT"}, model.StreamOptions{})
	frame := `{"topic":"publicTrade.BTCUSDT","type":"snapshot","ts":1700000001000,"data":[
		{"T":1700000000000,"s":"BTCUSDT","S":"Buy","v":"0.001","p":"95000.50","i":"trade-1"},
		{"T":1700000000001,"s":"BTCUSDT","S":"Sell","v":"0.002","p":"95001.00","i":"trade-2"}]}`
	feed.handle(context.Background(), []byte(frame))

	first := nextEvent(t, feed.Events())
	if first.Kind != model.EventTrade || first.Provider != "bybit" || first.Trade == nil {
		t.Fatalf("unexpected event: %+v", first)
	}
	if first.Trade.ID != "trade-1" || first.Trade.Symbol != "BTCUSDT" ||
		first.Trade.Price != "95000.50" || first.Trade.Quantity != "0.001" || first.Trade.Side != model.SideBuy {
		t.Fatalf("unexpected trade: %+v", first.Trade)
	}
	if got := first.Trade.Time.UnixMilli(); got != 1700000000000 {
		t.Fatalf("trade time = %d", got)
	}
	second := nextEvent(t, feed.Events())
	if second.Trade == nil || second.Trade.ID != "trade-2" || second.Trade.Side != model.SideSell {
		t.Fatalf("unexpected second trade: %+v", second.Trade)
	}
}

// TestStreamDuplicateTradeIsDropped checks the exchange id deduplication.
func TestStreamDuplicateTradeIsDropped(t *testing.T) {
	feed := newStream(nil, []string{"BTCUSDT"}, model.StreamOptions{})
	frame := `{"topic":"publicTrade.BTCUSDT","type":"snapshot","ts":1,"data":[
		{"T":1700000000000,"s":"BTCUSDT","S":"Buy","v":"1","p":"100","i":"same"}]}`
	feed.handle(context.Background(), []byte(frame))
	feed.handle(context.Background(), []byte(frame))
	nextEvent(t, feed.Events())
	expectNoEvent(t, feed.Events())
	if health := feed.Health(); health.Trades != 1 {
		t.Fatalf("trades = %d, want 1", health.Trades)
	}
}

// TestStreamTickerFrame checks ticker normalization.
func TestStreamTickerFrame(t *testing.T) {
	feed := newStream(nil, []string{"BTCUSDT"}, model.StreamOptions{})
	frame := `{"topic":"tickers.BTCUSDT","type":"snapshot","ts":1700000000000,"data":
		{"symbol":"BTCUSDT","lastPrice":"95000.5","bid1Price":"95000","ask1Price":"95001",
		 "volume24h":"12.5","turnover24h":"1187500"}}`
	feed.handle(context.Background(), []byte(frame))
	event := nextEvent(t, feed.Events())
	if event.Kind != model.EventTicker || event.Ticker == nil {
		t.Fatalf("unexpected event: %+v", event)
	}
	ticker := event.Ticker
	if ticker.Last != "95000.5" || ticker.Bid != "95000" || ticker.Ask != "95001" ||
		ticker.Volume24h != "12.5" || ticker.QuoteVolume24h != "1187500" {
		t.Fatalf("unexpected ticker: %+v", ticker)
	}
}

// TestStreamBookSnapshotAndDelta checks that only complete books are published.
func TestStreamBookSnapshotAndDelta(t *testing.T) {
	feed := newStream(nil, []string{"BTCUSDT"}, model.StreamOptions{BookPublish: 0})
	feed.handle(context.Background(), []byte(mustJSON(t, map[string]any{
		"topic": "orderbook.50.BTCUSDT", "type": "snapshot", "ts": 1700000000000,
		"data": map[string]any{
			"s": "BTCUSDT", "u": 1,
			"b": [][2]string{{"100", "1"}, {"99", "2"}},
			"a": [][2]string{{"101", "1"}},
		},
	})))
	first := nextEvent(t, feed.Events())
	if first.Kind != model.EventOrderBook || first.Book == nil {
		t.Fatalf("unexpected event: %+v", first)
	}
	if len(first.Book.Bids) != 2 || first.Book.Bids[0].Price != "100" || len(first.Book.Asks) != 1 {
		t.Fatalf("unexpected book: %+v", first.Book)
	}

	feed.handle(context.Background(), []byte(mustJSON(t, map[string]any{
		"topic": "orderbook.50.BTCUSDT", "type": "delta", "ts": 1700000001000,
		"data": map[string]any{
			"s": "BTCUSDT", "u": 2,
			"b": [][2]string{{"100", "0"}, {"100.5", "3"}},
			"a": [][2]string{},
		},
	})))
	second := nextEvent(t, feed.Events())
	if len(second.Book.Bids) != 2 || second.Book.Bids[0].Price != "100.5" || second.Book.Bids[1].Price != "99" {
		t.Fatalf("unexpected delta result: %+v", second.Book.Bids)
	}
}

// TestStreamBookGapResubscribes checks that a gap invalidates the book.
func TestStreamBookGapResubscribes(t *testing.T) {
	feed := newStream(nil, []string{"BTCUSDT"}, model.StreamOptions{BookPublish: 0})
	feed.handle(context.Background(), []byte(mustJSON(t, map[string]any{
		"topic": "orderbook.50.BTCUSDT", "type": "snapshot", "ts": 1,
		"data": map[string]any{"s": "BTCUSDT", "u": 1, "b": [][2]string{{"100", "1"}}},
	})))
	nextEvent(t, feed.Events())

	feed.handle(context.Background(), []byte(mustJSON(t, map[string]any{
		"topic": "orderbook.50.BTCUSDT", "type": "delta", "ts": 2,
		"data": map[string]any{"s": "BTCUSDT", "u": 5, "b": [][2]string{{"100", "2"}}},
	})))
	expectNoEvent(t, feed.Events())
	if health := feed.Health(); health.Gaps == 0 {
		t.Fatal("the gap was not recorded")
	}
	select {
	case frame := <-feed.writes:
		if !strings.Contains(string(frame), "orderbook.50.BTCUSDT") {
			t.Fatalf("resubscribe frame = %s", frame)
		}
	case <-time.After(time.Second):
		t.Fatal("no resubscribe frame was queued")
	}
}

// TestStreamInvalidFrames checks that bad input never panics or publishes.
func TestStreamInvalidFrames(t *testing.T) {
	feed := newStream(nil, []string{"BTCUSDT"}, model.StreamOptions{})
	for _, frame := range []string{
		`not json`,
		`{"topic":"publicTrade.BTCUSDT","data":"wrong"}`,
		`{"topic":"orderbook.50.BTCUSDT","type":"delta","data":"wrong"}`,
		`{"topic":"orderbook.50.BTCUSDT","type":"delta","data":{"s":"BTCUSDT","u":3}}`,
		`{"op":"subscribe","success":false,"ret_msg":"error:trade-1"}`,
		`{"op":"pong"}`,
	} {
		feed.handle(context.Background(), []byte(frame))
	}
	expectNoEvent(t, feed.Events())
}

// TestTopics checks the subscription argument generation.
func TestTopics(t *testing.T) {
	feed := newStream(nil, []string{"BTCUSDT", "ETHUSDT"}, model.StreamOptions{Depth: 200})
	want := []string{
		"publicTrade.BTCUSDT", "orderbook.200.BTCUSDT", "tickers.BTCUSDT",
		"publicTrade.ETHUSDT", "orderbook.200.ETHUSDT", "tickers.ETHUSDT",
	}
	got := feed.topics()
	if len(got) != len(want) {
		t.Fatalf("topics = %v", got)
	}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("topics = %v", got)
		}
	}
}

// TestBackoffDelay checks the exponential backoff bounds and jitter.
func TestBackoffDelay(t *testing.T) {
	if got := backoffDelay(time.Second, 30*time.Second, 0); got != time.Second {
		t.Fatalf("delay = %v", got)
	}
	if got := backoffDelay(time.Second, 30*time.Second, 1); got != 1250*time.Millisecond {
		t.Fatalf("delay with jitter = %v", got)
	}
	if got := backoffDelay(time.Minute, 30*time.Second, 1); got != 30*time.Second {
		t.Fatalf("delay is not capped = %v", got)
	}
}

// TestStreamReconnectsAndRestoresSubscriptions runs a fake Bybit server that
// drops the first connection. The feed must reconnect, subscribe again and
// keep publishing.
func TestStreamReconnectsAndRestoresSubscriptions(t *testing.T) {
	var mu sync.Mutex
	var subscriptions [][]string
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		conn, err := upgrader.Upgrade(w, r, nil)
		if err != nil {
			return
		}
		defer conn.Close()
		_, data, err := conn.ReadMessage()
		if err != nil {
			return
		}
		var request struct {
			Op   string   `json:"op"`
			Args []string `json:"args"`
		}
		if err := json.Unmarshal(data, &request); err != nil {
			return
		}
		mu.Lock()
		subscriptions = append(subscriptions, request.Args)
		index := len(subscriptions) - 1
		mu.Unlock()
		if request.Op != "subscribe" {
			return
		}
		conn.WriteMessage(websocket.TextMessage, []byte(`{"success":true,"op":"subscribe","ret_msg":"subscribe"}`))
		trade := fmt.Sprintf(`{"topic":"publicTrade.BTCUSDT","type":"snapshot","ts":1700000000000,"data":[{"T":1700000000000,"s":"BTCUSDT","S":"Buy","v":"1","p":"100","i":%q}]}`, fmt.Sprintf("trade-%d", index))
		conn.WriteMessage(websocket.TextMessage, []byte(trade))
		time.Sleep(30 * time.Millisecond)
		if index == 0 {
			return // drop the connection
		}
		<-r.Context().Done()
	}))
	defer server.Close()

	feed := newStream(nil, []string{"BTCUSDT"}, model.StreamOptions{
		URL:          "ws" + strings.TrimPrefix(server.URL, "http"),
		ReconnectMin: 10 * time.Millisecond,
		ReconnectMax: 20 * time.Millisecond,
		PingInterval: 5 * time.Second,
		StaleAfter:   time.Minute,
	})
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- feed.Run(ctx) }()

	ids := make(map[string]bool)
	deadline := time.After(5 * time.Second)
	for len(ids) < 2 {
		select {
		case event := <-feed.Events():
			if event.Trade != nil {
				ids[event.Trade.ID] = true
			}
		case <-deadline:
			t.Fatalf("only received %v", ids)
		}
	}
	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("Run: %v", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("Run did not stop after cancellation")
	}
	mu.Lock()
	defer mu.Unlock()
	if len(subscriptions) < 2 {
		t.Fatalf("subscriptions = %v", subscriptions)
	}
	if len(subscriptions[1]) != 3 || subscriptions[1][0] != "publicTrade.BTCUSDT" {
		t.Fatalf("second subscription = %v", subscriptions[1])
	}
	if health := feed.Health(); health.Connected || health.Reconnects < 1 {
		t.Fatalf("health after shutdown = %+v", health)
	}
}

// mustJSON encodes a test frame.
func mustJSON(t *testing.T, value any) string {
	t.Helper()
	data, err := json.Marshal(value)
	if err != nil {
		t.Fatalf("marshal: %v", err)
	}
	return string(data)
}

// upgrader accepts the test client connection.
var upgrader = websocket.Upgrader{}

// TestRecoverFillsTradeGap checks that REST recovery publishes the trades that
// arrived while the socket was down, oldest first.
func TestRecoverFillsTradeGap(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/v5/market/recent-trade", func(w http.ResponseWriter, r *http.Request) {
		if got := r.URL.Query().Get("symbol"); got != "BTCUSDT" {
			t.Errorf("symbol = %q", got)
		}
		w.Write([]byte(`{"retCode":0,"retMsg":"OK","result":{"list":[
			{"execId":"r2","price":"101","size":"2","side":"Sell","time":"1700000003000"},
			{"execId":"r1","price":"100","size":"1","side":"Buy","time":"1700000002000"}]}}`))
	})
	feed := newStream(newTestProvider(t, mux), []string{"BTCUSDT"}, model.StreamOptions{Recovery: 10})
	feed.noteTrade(model.Trade{ID: "live", Symbol: "BTCUSDT", Time: fromMillis(1700000001000)})

	feed.recover(context.Background())

	first := nextEvent(t, feed.Events())
	if !first.Recovered || first.Trade == nil || first.Trade.ID != "r1" || first.Trade.Side != model.SideBuy {
		t.Fatalf("unexpected first recovered trade: %+v", first)
	}
	second := nextEvent(t, feed.Events())
	if second.Trade == nil || second.Trade.ID != "r2" {
		t.Fatalf("unexpected second recovered trade: %+v", second)
	}
	expectNoEvent(t, feed.Events())
}

// TestRecoverReportsGapBeyondTheWindow checks that a longer outage is marked.
func TestRecoverReportsGapBeyondTheWindow(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("/v5/market/recent-trade", func(w http.ResponseWriter, _ *http.Request) {
		w.Write([]byte(`{"retCode":0,"retMsg":"OK","result":{"list":[
			{"execId":"r2","price":"101","size":"2","side":"Sell","time":"1700000003000"},
			{"execId":"r1","price":"100","size":"1","side":"Buy","time":"1700000002000"}]}}`))
	})
	feed := newStream(newTestProvider(t, mux), []string{"BTCUSDT"}, model.StreamOptions{Recovery: 2})
	feed.noteTrade(model.Trade{ID: "live", Symbol: "BTCUSDT", Time: fromMillis(1700000001000)})

	feed.recover(context.Background())

	nextEvent(t, feed.Events())
	nextEvent(t, feed.Events())
	if health := feed.Health(); health.Gaps == 0 {
		t.Fatal("the outage beyond the REST window was not recorded as a gap")
	}
}
