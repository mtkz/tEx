package bybit

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"math/rand"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/gorilla/websocket"

	"marketcollector/internal/model"
)

// DefaultWSURL is the Bybit public spot WebSocket endpoint.
const DefaultWSURL = "wss://stream.bybit.com/v5/public/spot"

// Defaults of the live feed.
const (
	DefaultDepth        = 50
	defaultPing         = 20 * time.Second
	defaultReconnectMin = time.Second
	defaultReconnectMax = 30 * time.Second
	defaultStaleAfter   = 30 * time.Second
	defaultBookPublish  = 100 * time.Millisecond
	defaultRecovery     = 60
	// maxRecoveredTrades is the Bybit recent-trade REST limit.
	maxRecoveredTrades = 60
	// seenLimit is the number of trade ids kept per symbol for deduplication.
	seenLimit = 4096
	// eventBuffer is the number of normalized events buffered for the pipeline.
	eventBuffer = 4096
)

// wsFrame is the envelope of every Bybit public WebSocket message.
type wsFrame struct {
	Topic   string          `json:"topic"`
	Type    string          `json:"type"`
	Ts      int64           `json:"ts"`
	Data    json.RawMessage `json:"data"`
	Op      string          `json:"op"`
	Success *bool           `json:"success"`
	RetMsg  string          `json:"ret_msg"`
	ReqID   string          `json:"req_id"`
	ConnID  string          `json:"conn_id"`
}

// tradeMsg is one entry of a publicTrade data array.
type tradeMsg struct {
	ID     string `json:"i"`
	Symbol string `json:"s"`
	Side   string `json:"S"`
	Price  string `json:"p"`
	Size   string `json:"v"`
	Time   int64  `json:"T"`
}

// tickerMsg is the data object of a tickers topic.
type tickerMsg struct {
	Symbol      string `json:"symbol"`
	LastPrice   string `json:"lastPrice"`
	Bid1Price   string `json:"bid1Price"`
	Ask1Price   string `json:"ask1Price"`
	Volume24h   string `json:"volume24h"`
	Turnover24h string `json:"turnover24h"`
}

// bookMsg is the data object of an orderbook topic.
type bookMsg struct {
	Symbol   string      `json:"s"`
	Type     string      `json:"type"`
	Bids     [][2]string `json:"b"`
	Asks     [][2]string `json:"a"`
	UpdateID int64       `json:"u"`
	Seq      int64       `json:"seq"`
}

// Stream is the live Bybit spot feed: one managed connection for every
// configured symbol, with automatic reconnect and order book state.
type Stream struct {
	rest    *Provider
	symbols []string
	opts    model.StreamOptions
	logger  *slog.Logger
	events  chan model.Event
	writes  chan []byte

	mu        sync.RWMutex
	health    model.Health
	books     map[string]*book
	lastBook  map[string]time.Time
	lastTrade map[string]time.Time
	seen      map[string]map[string]bool
	order     map[string][]string
}

// Stream builds a live feed for the symbols. It does nothing until Run.
func (p *Provider) Stream(symbols []string, opts model.StreamOptions) model.Stream {
	return newStream(p, symbols, opts)
}

// newStream normalizes the options and builds the feed.
func newStream(rest *Provider, symbols []string, opts model.StreamOptions) *Stream {
	if opts.URL == "" {
		opts.URL = DefaultWSURL
	}
	if opts.Depth <= 0 {
		opts.Depth = DefaultDepth
	}
	if opts.PingInterval <= 0 {
		opts.PingInterval = defaultPing
	}
	if opts.ReconnectMin <= 0 {
		opts.ReconnectMin = defaultReconnectMin
	}
	if opts.ReconnectMax < opts.ReconnectMin {
		opts.ReconnectMax = defaultReconnectMax
	}
	if opts.StaleAfter <= 0 {
		opts.StaleAfter = defaultStaleAfter
	}
	if opts.BookPublish < 0 {
		opts.BookPublish = defaultBookPublish
	}
	if opts.Recovery <= 0 {
		opts.Recovery = defaultRecovery
	}
	if opts.Logger == nil {
		opts.Logger = slog.Default()
	}
	return &Stream{
		rest:      rest,
		symbols:   append([]string(nil), symbols...),
		opts:      opts,
		logger:    opts.Logger,
		events:    make(chan model.Event, eventBuffer),
		writes:    make(chan []byte, 64),
		health:    model.Health{Provider: "bybit", SubscribedSymbols: append([]string(nil), symbols...)},
		books:     make(map[string]*book),
		lastBook:  make(map[string]time.Time),
		lastTrade: make(map[string]time.Time),
		seen:      make(map[string]map[string]bool),
		order:     make(map[string][]string),
	}
}

// Events returns the normalized events of the feed.
func (s *Stream) Events() <-chan model.Event { return s.events }

// Health reports the connection state; stale data is marked, never hidden.
func (s *Stream) Health() model.Health {
	s.mu.RLock()
	health := s.health
	s.mu.RUnlock()
	health.Provider = "bybit"
	health.SubscribedSymbols = append([]string(nil), s.symbols...)
	if health.Connected && !health.LastMessageAt.IsZero() && time.Since(health.LastMessageAt) > s.opts.StaleAfter {
		health.Stale = true
	}
	return health
}

// Run keeps one connection open until ctx is cancelled. A lost connection is
// retried with exponential backoff and random jitter.
func (s *Stream) Run(ctx context.Context) error {
	defer close(s.events)
	defer s.closeHealth()
	backoff := s.opts.ReconnectMin
	for {
		if ctx.Err() != nil {
			return nil
		}
		started := time.Now()
		err := s.connect(ctx)
		if ctx.Err() != nil {
			return nil
		}
		s.setConnected(false, err)
		delay := backoffDelay(backoff, s.opts.ReconnectMax, rand.Float64())
		s.logger.Warn("bybit websocket connection lost",
			"error", err,
			"retry_in", delay.Round(time.Millisecond).String(),
		)
		if time.Since(started) > time.Minute {
			backoff = s.opts.ReconnectMin
		}
		select {
		case <-ctx.Done():
			return nil
		case <-time.After(delay):
		}
		backoff *= 2
		if backoff > s.opts.ReconnectMax {
			backoff = s.opts.ReconnectMax
		}
	}
}

// connect runs one connection: subscribe, recover, then read until it fails.
func (s *Stream) connect(ctx context.Context) error {
	dialer := websocket.Dialer{HandshakeTimeout: 10 * time.Second}
	conn, resp, err := dialer.DialContext(ctx, s.opts.URL, nil)
	if err != nil {
		if resp != nil && resp.Body != nil {
			resp.Body.Close()
		}
		return fmt.Errorf("dial %s: %w", s.opts.URL, err)
	}
	defer conn.Close()
	conn.SetReadLimit(8 << 20)

	// Closing the socket on cancellation ends the blocking read.
	done := make(chan struct{})
	defer close(done)
	go func() {
		select {
		case <-ctx.Done():
			conn.Close()
		case <-done:
		}
	}()

	s.setConnected(true, nil)
	s.logger.Info("bybit websocket connected", "url", s.opts.URL, "symbols", s.symbols)

	topics := s.topics()
	// Bybit rejects a subscribe frame whose args list is longer than 10,
	// so split the topic list into chunks and subscribe to each chunk.
	const maxArgsPerFrame = 10
	for start := 0; start < len(topics); start += maxArgsPerFrame {
		end := start + maxArgsPerFrame
		if end > len(topics) {
			end = len(topics)
		}
		if err := writeJSON(conn, map[string]any{"op": "subscribe", "args": topics[start:end]}); err != nil {
			return err
		}
	}
	s.logger.Info("bybit subscriptions sent", "topics", len(topics), "frames", (len(topics)+maxArgsPerFrame-1)/maxArgsPerFrame)

	// A new connection invalidates every book: the next message must be a
	// snapshot, and REST fills the trade gap while the book is fresh again.
	s.resetBooks()
	s.recover(ctx)

	writeCtx, stopWrites := context.WithCancel(ctx)
	defer stopWrites()
	go s.writeLoop(writeCtx, conn)

	// Any message proves the connection is alive. Silence for three ping
	// periods means the socket is stale and must be replaced.
	readDeadline := 3 * s.opts.PingInterval
	for {
		conn.SetReadDeadline(time.Now().Add(readDeadline))
		_, data, err := conn.ReadMessage()
		if err != nil {
			return fmt.Errorf("read: %w", err)
		}
		s.handle(ctx, data)
	}
}

// writeLoop sends queued frames and the application level ping.
func (s *Stream) writeLoop(ctx context.Context, conn *websocket.Conn) {
	ticker := time.NewTicker(s.opts.PingInterval)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case frame := <-s.writes:
			conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if err := conn.WriteMessage(websocket.TextMessage, frame); err != nil {
				conn.Close()
				return
			}
		case <-ticker.C:
			conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if err := conn.WriteMessage(websocket.TextMessage, []byte(`{"op":"ping"}`)); err != nil {
				conn.Close()
				return
			}
		}
	}
}

// handle decodes one frame and routes it by topic.
func (s *Stream) handle(ctx context.Context, data []byte) {
	s.touch()
	var frame wsFrame
	if err := json.Unmarshal(data, &frame); err != nil {
		s.logger.Warn("bybit frame is not valid JSON", "error", err)
		s.addGap()
		return
	}
	switch {
	case frame.Op == "":
	case frame.Op == "pong":
		return
	case frame.Op == "ping":
		s.send([]byte(`{"op":"pong"}`))
		return
	default:
		if frame.Success != nil && !*frame.Success {
			s.logger.Error("bybit subscription failed", "op", frame.Op, "reason", frame.RetMsg)
		}
		return
	}
	switch {
	case strings.HasPrefix(frame.Topic, "publicTrade."):
		s.handleTrades(ctx, frame)
	case strings.HasPrefix(frame.Topic, "orderbook."):
		s.handleBook(ctx, frame)
	case strings.HasPrefix(frame.Topic, "tickers."):
		s.handleTicker(ctx, frame)
	}
}

// handleTrades normalizes every trade of one frame.
func (s *Stream) handleTrades(ctx context.Context, frame wsFrame) {
	var list []tradeMsg
	if err := json.Unmarshal(frame.Data, &list); err != nil {
		s.logger.Warn("bybit trade frame is invalid", "topic", frame.Topic, "error", err)
		s.addGap()
		return
	}
	now := time.Now().UTC()
	for _, item := range list {
		symbol, err := model.CanonicalSymbol(item.Symbol)
		if err != nil || strings.TrimSpace(item.ID) == "" || item.Price == "" || item.Size == "" {
			s.logger.Warn("bybit trade is incomplete", "topic", frame.Topic)
			s.addGap()
			continue
		}
		side := model.SideSell
		if strings.EqualFold(item.Side, "Buy") {
			side = model.SideBuy
		}
		trade := model.Trade{
			ID:       item.ID,
			Symbol:   symbol,
			Price:    item.Price,
			Quantity: item.Size,
			Side:     side,
			Time:     fromMillis(item.Time),
		}
		if s.duplicate(trade) {
			continue
		}
		s.noteTrade(trade)
		s.countTrade()
		if !s.emit(ctx, model.Event{Kind: model.EventTrade, Provider: "bybit", Time: now, Trade: &trade}) {
			return
		}
	}
}

// handleTicker normalizes one ticker frame.
func (s *Stream) handleTicker(ctx context.Context, frame wsFrame) {
	var data tickerMsg
	if err := json.Unmarshal(frame.Data, &data); err != nil || data.Symbol == "" {
		s.logger.Warn("bybit ticker frame is invalid", "topic", frame.Topic)
		return
	}
	ticker := model.Ticker{
		Symbol:         data.Symbol,
		Last:           data.LastPrice,
		Bid:            data.Bid1Price,
		Ask:            data.Ask1Price,
		Volume24h:      data.Volume24h,
		QuoteVolume24h: data.Turnover24h,
		Time:           fromMillis(frame.Ts),
	}
	if ticker.Time.IsZero() {
		ticker.Time = time.Now().UTC()
	}
	s.emit(ctx, model.Event{Kind: model.EventTicker, Provider: "bybit", Time: ticker.Time, Ticker: &ticker})
}

// handleBook keeps the in-memory book and publishes complete views only.
func (s *Stream) handleBook(ctx context.Context, frame wsFrame) {
	var data bookMsg
	if err := json.Unmarshal(frame.Data, &data); err != nil || data.Symbol == "" {
		s.logger.Warn("bybit order book frame is invalid", "topic", frame.Topic)
		s.addGap()
		return
	}
	data.Type = frame.Type
	if data.Type == "" {
		data.Type = "delta"
	}
	state, ok := s.books[data.Symbol]
	if !ok {
		state = newBook(data.Symbol)
		s.books[data.Symbol] = state
	}
	err := state.apply(data)
	switch {
	case errors.Is(err, errBookDuplicate):
		return
	case errors.Is(err, errBookGap):
		s.logger.Warn("bybit order book sequence gap",
			"symbol", data.Symbol,
			"expected", state.updateID+1,
			"received", data.UpdateID,
		)
		s.addGap()
		state.reset()
		s.resubscribe(frame.Topic)
		return
	case err != nil:
		s.logger.Warn("bybit order book update rejected", "symbol", data.Symbol, "error", err)
		s.addGap()
		state.reset()
		return
	}
	now := time.Now().UTC()
	if last, ok := s.lastBook[data.Symbol]; ok && s.opts.BookPublish > 0 && now.Sub(last) < s.opts.BookPublish {
		return
	}
	s.lastBook[data.Symbol] = now
	ts := fromMillis(frame.Ts)
	if ts.IsZero() {
		ts = now
	}
	view := state.view(s.opts.Depth, ts)
	s.emit(ctx, model.Event{Kind: model.EventOrderBook, Provider: "bybit", Time: now, Book: &view})
}

// recover fills the trade gap of a reconnect through the REST recent-trade
// endpoint. Trades outside its window are reported as a gap, never hidden.
func (s *Stream) recover(ctx context.Context) {
	if s.rest == nil || s.opts.Recovery <= 0 {
		return
	}
	start := time.Now()
	recovered := 0
	for _, symbol := range s.symbols {
		limit := s.opts.Recovery
		if limit > maxRecoveredTrades {
			limit = maxRecoveredTrades
		}
		trades, err := s.rest.Trades(ctx, symbol, limit)
		if err != nil {
			if ctx.Err() == nil {
				s.logger.Warn("bybit trade recovery failed", "symbol", symbol, "error", err)
				s.addGap()
			}
			continue
		}
		sort.SliceStable(trades, func(i, j int) bool { return trades[i].Time.Before(trades[j].Time) })
		last := s.lastTrade[symbol]
		for _, trade := range trades {
			if !last.IsZero() && !trade.Time.After(last) {
				continue
			}
			if s.duplicate(trade) {
				continue
			}
			recovered++
			s.noteTrade(trade)
			if !s.emit(ctx, model.Event{Kind: model.EventTrade, Provider: "bybit", Time: time.Now().UTC(), Trade: &trade, Recovered: true}) {
				return
			}
		}
		if len(trades) >= limit && !last.IsZero() && len(trades) > 0 && trades[0].Time.After(last) {
			s.logger.Warn("bybit trade gap is larger than the REST recovery window",
				"symbol", symbol,
				"last_live_trade", last,
				"oldest_recovered", trades[0].Time,
			)
			s.addGap()
		}
	}
	s.logger.Info("bybit trade recovery finished",
		"symbols", len(s.symbols),
		"trades", recovered,
		"duration", time.Since(start).Round(time.Millisecond),
	)
}

// topics lists the subscription arguments of the configured symbols.
func (s *Stream) topics() []string {
	topics := make([]string, 0, len(s.symbols)*3)
	for _, symbol := range s.symbols {
		topics = append(topics,
			"publicTrade."+symbol,
			fmt.Sprintf("orderbook.%d.%s", s.opts.Depth, symbol),
			"tickers."+symbol,
		)
	}
	return topics
}

// resubscribe asks Bybit for a fresh snapshot of one order book topic.
func (s *Stream) resubscribe(topic string) {
	if topic == "" {
		return
	}
	frame, err := json.Marshal(map[string]any{"op": "subscribe", "args": []string{topic}})
	if err != nil {
		return
	}
	s.send(frame)
}

// send queues one outbound frame without blocking the reader.
func (s *Stream) send(frame []byte) {
	select {
	case s.writes <- frame:
	default:
		s.logger.Warn("bybit outbound queue is full; dropping frame")
	}
}

// emit publishes one event. It blocks while the pipeline is saturated, so no
// trade is dropped on the floor.
func (s *Stream) emit(ctx context.Context, event model.Event) bool {
	select {
	case s.events <- event:
		return true
	case <-ctx.Done():
		return false
	}
}

// resetBooks invalidates every book, so no stale level is published.
func (s *Stream) resetBooks() {
	for _, state := range s.books {
		state.reset()
	}
}

// duplicate reports whether the trade id was already seen for the symbol.
func (s *Stream) duplicate(trade model.Trade) bool {
	seen, ok := s.seen[trade.Symbol]
	if !ok {
		seen = make(map[string]bool)
		s.seen[trade.Symbol] = seen
	}
	if seen[trade.ID] {
		return true
	}
	seen[trade.ID] = true
	order := append(s.order[trade.Symbol], trade.ID)
	if len(order) > seenLimit {
		delete(seen, order[0])
		order = order[1:]
	}
	s.order[trade.Symbol] = order
	return false
}

// noteTrade records the newest trade time of a symbol.
func (s *Stream) noteTrade(trade model.Trade) {
	if last, ok := s.lastTrade[trade.Symbol]; !ok || trade.Time.After(last) {
		s.lastTrade[trade.Symbol] = trade.Time
	}
}

// touch counts one received message and marks the feed fresh.
func (s *Stream) touch() {
	s.mu.Lock()
	s.health.Messages++
	s.health.LastMessageAt = time.Now().UTC()
	s.health.Stale = false
	s.mu.Unlock()
}

// setConnected records a new connection state.
func (s *Stream) setConnected(connected bool, err error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if !connected && s.health.Connected {
		s.health.Reconnects++
	}
	s.health.Connected = connected
	if err != nil {
		s.health.LastError = err.Error()
		s.health.Stale = true
	}
}

// closeHealth marks the feed stopped, so health never claims a live socket.
func (s *Stream) closeHealth() {
	s.mu.Lock()
	s.health.Connected = false
	s.health.Stale = true
	s.mu.Unlock()
}

// addGap counts one hole in the data, so health shows incomplete data.
func (s *Stream) addGap() {
	s.mu.Lock()
	s.health.Gaps++
	s.health.Stale = true
	s.mu.Unlock()
}

// countTrade counts one published trade.
func (s *Stream) countTrade() {
	s.mu.Lock()
	s.health.Trades++
	s.mu.Unlock()
}

// writeJSON writes one JSON frame under a short deadline.
func writeJSON(conn *websocket.Conn, value any) error {
	frame, err := json.Marshal(value)
	if err != nil {
		return err
	}
	conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
	return conn.WriteMessage(websocket.TextMessage, frame)
}

// fromMillis converts a Bybit millisecond timestamp to UTC time.
func fromMillis(value int64) time.Time {
	if value <= 0 {
		return time.Time{}
	}
	return time.UnixMilli(value).UTC()
}

// backoffDelay returns the wait before the next attempt: base plus up to 25%
// jitter, capped at max. Jitter spreads reconnects of many clients.
func backoffDelay(base, max time.Duration, jitter float64) time.Duration {
	if base <= 0 {
		base = time.Millisecond
	}
	delay := base + time.Duration(float64(base)*0.25*jitter)
	if max > 0 && delay > max {
		delay = max
	}
	if delay < time.Millisecond {
		delay = time.Millisecond
	}
	return delay
}
