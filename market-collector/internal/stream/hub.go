// Package stream pushes normalized batches to WebSocket clients.
package stream

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/gorilla/websocket"

	"marketcollector/internal/model"
)

// message is one WebSocket frame.
type message struct {
	Type      string            `json:"type"`
	Provider  string            `json:"provider,omitempty"`
	FetchedAt time.Time         `json:"fetchedAt,omitempty"`
	Pairs     []string          `json:"pairs,omitempty"`
	Intervals []string          `json:"intervals,omitempty"`
	Supported []string          `json:"supportedIntervals,omitempty"`
	Error     string            `json:"error,omitempty"`
	Tickers   []model.Ticker    `json:"tickers,omitempty"`
	Books     []model.OrderBook `json:"orderBooks,omitempty"`
	Trades    []model.Trade     `json:"trades,omitempty"`
	Candles   []model.Candle    `json:"candles,omitempty"`
}

// request is a frame a client sends to the hub.
type request struct {
	Type      string   `json:"type"`
	Pairs     []string `json:"pairs"`
	Intervals []string `json:"intervals"`
}

// subscription is what one client wants to receive. A nil set means "all".
type subscription struct {
	pairs     map[string]bool
	intervals map[string]bool
}

// Hub tracks connected clients and broadcasts batches to them.
// It implements model.Sink, so the collector feeds it like any other sink.
type Hub struct {
	mu       sync.RWMutex
	clients  map[*client]struct{}
	provider string
	pairs    func() []string
	defaults []string
	demand   map[string]int
	health   func() model.Health
	latest   map[string]model.Ticker
	logger   *slog.Logger
	closed   bool
}

// NewHub builds a hub; logger may be nil.
func NewHub(logger *slog.Logger) *Hub {
	if logger == nil {
		logger = slog.Default()
	}
	return &Hub{
		clients: make(map[*client]struct{}),
		demand:  make(map[string]int),
		latest:  make(map[string]model.Ticker),
		logger:  logger,
	}
}

// SetSource records the provider name, the current pair allowlist and the
// timeframes the collector uses by default. All of them go out in hello.
func (h *Hub) SetSource(provider string, pairs func() []string, intervals []string) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.provider = provider
	h.pairs = pairs
	h.defaults = append([]string(nil), intervals...)
}

// Write broadcasts one batch to every client and implements model.Sink.
func (h *Hub) Write(ctx context.Context, batch model.Batch) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	h.mu.Lock()
	for _, ticker := range batch.Tickers {
		h.latest[ticker.Symbol] = ticker
	}
	clients := make([]*client, 0, len(h.clients))
	for c := range h.clients {
		clients = append(clients, c)
	}
	h.mu.Unlock()

	for _, c := range clients {
		filtered := filterBatch(batch, c.subscription())
		data, err := json.Marshal(message{
			Type:      "batch",
			Provider:  filtered.Provider,
			FetchedAt: filtered.FetchedAt,
			Tickers:   filtered.Tickers,
			Books:     filtered.Books,
			Trades:    filtered.Trades,
			Candles:   filtered.Candles,
		})
		if err != nil {
			return err
		}
		c.enqueue(data)
	}
	return nil
}

// Close disconnects every client.
func (h *Hub) Close() error {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.closed = true
	for c := range h.clients {
		delete(h.clients, c)
		c.stop()
	}
	return nil
}

// DemandedIntervals lists the timeframes clients subscribed to, sorted by
// length. The collector uses it to fetch exactly what listeners ask for.
func (h *Hub) DemandedIntervals() []string {
	h.mu.RLock()
	defer h.mu.RUnlock()
	out := make([]string, 0, len(h.demand))
	for interval := range h.demand {
		out = append(out, interval)
	}
	sortIntervals(out)
	return out
}

// SetHealth registers the health source of the live feed. It sends the state
// of the exchange connection to our clients, never their protocol.
func (h *Hub) SetHealth(fn func() model.Health) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.health = fn
}

// MarketSnapshot returns the latest ticker per symbol, for REST consumers.
func (h *Hub) MarketSnapshot() []model.Ticker {
	h.mu.RLock()
	out := make([]model.Ticker, 0, len(h.latest))
	for _, ticker := range h.latest {
		out = append(out, ticker)
	}
	provider := h.provider
	h.mu.RUnlock()
	sort.Slice(out, func(i, j int) bool { return out[i].Symbol < out[j].Symbol })
	_ = provider
	return out
}

// Provider reports the venue name shown in hello frames.
func (h *Hub) Provider() string {
	h.mu.RLock()
	defer h.mu.RUnlock()
	return h.provider
}

// Health returns the live feed state, or the zero value when no feed is set.
func (h *Hub) Health() model.Health {
	h.mu.RLock()
	fn := h.health
	h.mu.RUnlock()
	if fn == nil {
		return model.Health{}
	}
	return fn()
}

func (h *Hub) add(c *client) {
	sub := c.subscription()
	h.mu.Lock()
	if h.closed {
		h.mu.Unlock()
		c.stop()
		return
	}
	h.clients[c] = struct{}{}
	h.countDemand(sub.intervals, 1)
	h.mu.Unlock()
}

func (h *Hub) remove(c *client) {
	sub := c.subscription()
	h.mu.Lock()
	defer h.mu.Unlock()
	delete(h.clients, c)
	h.countDemand(sub.intervals, -1)
}

// countDemand adds delta to every demanded interval; the caller holds h.mu.
func (h *Hub) countDemand(intervals map[string]bool, delta int) {
	for interval := range intervals {
		h.demand[interval] += delta
		if h.demand[interval] <= 0 {
			delete(h.demand, interval)
		}
	}
}

// changeDemand replaces the demand of one client in one step.
func (h *Hub) changeDemand(old, next subscription) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.countDemand(old.intervals, -1)
	h.countDemand(next.intervals, 1)
}

// subscribe applies a client request and confirms it with a subscribed frame.
func (h *Hub) subscribe(c *client, req request) {
	next, err := newSubscription(req.Pairs, req.Intervals)
	if err != nil {
		c.enqueue(jsonMessage(message{Type: "error", Error: err.Error()}))
		return
	}
	old := c.setSubscription(next)
	h.changeDemand(old, next)
	c.enqueue(jsonMessage(message{
		Type:      "subscribed",
		Pairs:     setList(next.pairs),
		Intervals: setList(next.intervals),
	}))
	h.logger.Info("websocket subscription changed",
		"pairs", setList(next.pairs),
		"intervals", setList(next.intervals),
	)
}

// hello describes the stream to a new client: the collected pairs, the current
// timeframes and every timeframe the venue adapter can serve.
func (h *Hub) hello() []byte {
	h.mu.RLock()
	provider := h.provider
	var pairs []string
	if h.pairs != nil {
		pairs = h.pairs()
	}
	collected := append([]string(nil), h.defaults...)
	for interval := range h.demand {
		collected = append(collected, interval)
	}
	h.mu.RUnlock()
	sortIntervals(collected)
	return jsonMessage(message{
		Type:      "hello",
		Provider:  provider,
		Pairs:     pairs,
		Intervals: dedupe(collected),
		Supported: model.SupportedIntervals(),
	})
}

func jsonMessage(msg message) []byte {
	data, err := json.Marshal(msg)
	if err != nil {
		return []byte(`{"type":"error","error":"cannot encode frame"}`)
	}
	return data
}

// upgrader accepts public read-only clients from any origin.
var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 8192,
	CheckOrigin:     func(*http.Request) bool { return true },
}

// ServeWS upgrades one HTTP request to a WebSocket client.
// The optional ?pairs=BTCUSDT,ETHUSDT and ?intervals=5s,1m query sets the
// initial filter. A client can change it later with a subscribe frame.
func (h *Hub) ServeWS(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query()
	initial, err := newSubscription(splitList(query.Get("pairs")), splitList(query.Get("intervals")))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		h.logger.Warn("websocket upgrade failed", "error", err)
		return
	}
	c := &client{
		hub:       h,
		conn:      conn,
		send:      make(chan []byte, 16),
		done:      make(chan struct{}),
		requested: initial,
	}
	h.add(c)
	c.send <- h.hello()
	c.send <- jsonMessage(message{
		Type:      "subscribed",
		Pairs:     setList(initial.pairs),
		Intervals: setList(initial.intervals),
	})
	go c.writePump()
	c.readPump()
	h.remove(c)
	h.logger.Info("websocket client disconnected", "remote", r.RemoteAddr)
}

// newSubscription validates a pair and interval request; empty means all.
func newSubscription(rawPairs, rawIntervals []string) (subscription, error) {
	var sub subscription
	for _, item := range rawPairs {
		symbol, err := model.CanonicalSymbol(item)
		if err != nil {
			continue
		}
		if sub.pairs == nil {
			sub.pairs = make(map[string]bool)
		}
		sub.pairs[symbol] = true
	}
	for _, item := range rawIntervals {
		interval, err := model.NormalizeInterval(item)
		if err != nil {
			return sub, err
		}
		if sub.intervals == nil {
			sub.intervals = make(map[string]bool)
		}
		sub.intervals[interval] = true
	}
	return sub, nil
}

// splitList turns "a,b,c" into a list and drops empty items.
func splitList(raw string) []string {
	var out []string
	for _, item := range strings.Split(raw, ",") {
		if item = strings.TrimSpace(item); item != "" {
			out = append(out, item)
		}
	}
	return out
}

// filterBatch keeps only the records one client asked for.
func filterBatch(batch model.Batch, sub subscription) model.Batch {
	if sub.pairs == nil && sub.intervals == nil {
		return batch
	}
	wantsPair := func(symbol string) bool {
		return sub.pairs == nil || sub.pairs[symbol]
	}
	wantsInterval := func(interval string) bool {
		return sub.intervals == nil || sub.intervals[interval]
	}
	out := model.Batch{Provider: batch.Provider, FetchedAt: batch.FetchedAt}
	for _, ticker := range batch.Tickers {
		if wantsPair(ticker.Symbol) {
			out.Tickers = append(out.Tickers, ticker)
		}
	}
	for _, book := range batch.Books {
		if wantsPair(book.Symbol) {
			out.Books = append(out.Books, book)
		}
	}
	for _, trade := range batch.Trades {
		if wantsPair(trade.Symbol) {
			out.Trades = append(out.Trades, trade)
		}
	}
	for _, candle := range batch.Candles {
		if wantsPair(candle.Symbol) && wantsInterval(candle.Interval) {
			out.Candles = append(out.Candles, candle)
		}
	}
	return out
}

// setList returns sorted members; nil stays nil so JSON omits the field.
func setList(set map[string]bool) []string {
	if len(set) == 0 {
		return nil
	}
	out := make([]string, 0, len(set))
	for item := range set {
		out = append(out, item)
	}
	sort.Strings(out)
	return out
}

func sortIntervals(list []string) {
	sort.SliceStable(list, func(i, j int) bool {
		return model.IntervalDuration(list[i]) < model.IntervalDuration(list[j])
	})
}

func dedupe(list []string) []string {
	out := list[:0]
	seen := make(map[string]bool, len(list))
	for _, item := range list {
		if seen[item] {
			continue
		}
		seen[item] = true
		out = append(out, item)
	}
	return out
}

// client is one WebSocket connection with a bounded send queue.
type client struct {
	hub  *Hub
	conn *websocket.Conn
	send chan []byte
	done chan struct{}
	once sync.Once

	subMu     sync.RWMutex
	requested subscription

	closeOnce sync.Once
}

func (c *client) subscription() subscription {
	c.subMu.RLock()
	defer c.subMu.RUnlock()
	return c.requested
}

// setSubscription stores a new filter and returns the previous one.
func (c *client) setSubscription(next subscription) subscription {
	c.subMu.Lock()
	defer c.subMu.Unlock()
	old := c.requested
	c.requested = next
	return old
}

// enqueue queues one frame and drops the client when it cannot keep up.
func (c *client) enqueue(data []byte) {
	select {
	case c.send <- data:
	case <-c.done:
	default:
		c.hub.logger.Warn("websocket client is too slow; disconnecting")
		c.stop()
	}
}

func (c *client) stop() {
	c.once.Do(func() { close(c.done) })
}

const (
	writeWait  = 10 * time.Second
	pongWait   = 60 * time.Second
	pingPeriod = 30 * time.Second
)

// writePump sends queued frames and keepalive pings.
func (c *client) writePump() {
	ticker := time.NewTicker(pingPeriod)
	defer ticker.Stop()
	for {
		select {
		case data := <-c.send:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.conn.WriteMessage(websocket.TextMessage, data); err != nil {
				c.closeConn()
				return
			}
		case <-ticker.C:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				c.closeConn()
				return
			}
		case <-c.done:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			c.conn.WriteMessage(websocket.CloseMessage, []byte{})
			c.closeConn()
			return
		}
	}
}

// readPump reads client frames and keeps the read deadline alive on pong.
func (c *client) readPump() {
	defer func() {
		c.stop()
		c.closeConn()
	}()
	c.conn.SetReadLimit(4096)
	c.conn.SetReadDeadline(time.Now().Add(pongWait))
	c.conn.SetPongHandler(func(string) error {
		c.conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})
	for {
		_, data, err := c.conn.ReadMessage()
		if err != nil {
			return
		}
		c.handle(data)
	}
}

// handle runs one client frame: subscribe replaces the filter, ping answers.
func (c *client) handle(data []byte) {
	var req request
	if err := json.Unmarshal(data, &req); err != nil {
		c.enqueue(jsonMessage(message{Type: "error", Error: "frame is not valid JSON"}))
		return
	}
	switch strings.ToLower(strings.TrimSpace(req.Type)) {
	case "subscribe":
		c.hub.subscribe(c, req)
	case "ping":
		c.enqueue(jsonMessage(message{Type: "pong"}))
	case "":
		// Ignore empty frames.
	default:
		c.enqueue(jsonMessage(message{Type: "error", Error: "unknown frame type " + req.Type}))
	}
}

func (c *client) closeConn() {
	c.closeOnce.Do(func() { c.conn.Close() })
}
