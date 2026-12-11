package engine

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/shopspring/decimal"
)

var ErrNotFound = errors.New("order not found")

const maxStoredResults = 2000

// Engine keeps one order book per symbol and matches with price-time priority.
// It is the only place where tEx orders match; external market data is never used.
type Engine struct {
	mu            sync.Mutex
	books         map[string]*book
	orders        map[string]*order
	results       map[string]*Result
	resultQueue   []string
	sequence      uint64
	tradeSequence uint64
	clock         func() time.Time
	store         *Store
}

func New(store *Store) *Engine {
	return &Engine{
		books:   make(map[string]*book),
		orders:  make(map[string]*order),
		results: make(map[string]*Result),
		clock:   func() time.Time { return time.Now().UTC() },
		store:   store,
	}
}

func (e *Engine) SetClock(clock func() time.Time) { e.clock = clock }

func (e *Engine) bookFor(symbol string) *book {
	if b, ok := e.books[symbol]; ok {
		return b
	}
	b := newBook(symbol)
	e.books[symbol] = b
	return b
}

func (e *Engine) Submit(cmd Command) (*Result, error) {
	e.mu.Lock()
	defer e.mu.Unlock()

	if existing, ok := e.results[cmd.OrderID]; ok && cmd.OrderID != "" {
		copied := *existing
		return &copied, nil
	}

	normalized, price, quantity, err := validate(cmd)
	if err != nil {
		return nil, err
	}

	e.sequence++
	o := &order{
		ID:        normalized.OrderID,
		UserID:    normalized.UserID,
		Symbol:    normalized.Symbol,
		Side:      normalized.Side,
		Type:      normalized.Type,
		Price:     price,
		Quantity:  quantity,
		Remaining: quantity,
		Status:    Open,
		Sequence:  e.sequence,
		CreatedAt: e.clock(),
	}
	e.orders[o.ID] = o
	b := e.bookFor(o.Symbol)

	executions := make([]Fill, 0, 4)
	touched := make([]*order, 0, 4)
	touched = append(touched, o)

	for o.Remaining.IsPositive() {
		var maker *order
		if o.Side == Buy {
			maker = b.bestAsk()
		} else {
			maker = b.bestBid()
		}
		if maker == nil {
			break
		}
		if o.Type == Limit {
			if o.Side == Buy && maker.Price.GreaterThan(o.Price) {
				break
			}
			if o.Side == Sell && maker.Price.LessThan(o.Price) {
				break
			}
		}

		// The resting order sets the execution price (maker price).
		fillQuantity := decimal.Min(o.Remaining, maker.Remaining)
		fillPrice := maker.Price
		o.Filled = o.Filled.Add(fillQuantity)
		o.Remaining = o.Remaining.Sub(fillQuantity)
		maker.Filled = maker.Filled.Add(fillQuantity)
		maker.Remaining = maker.Remaining.Sub(fillQuantity)
		if maker.Remaining.IsZero() {
			b.remove(maker.ID)
			maker.Status = Filled
		} else {
			maker.Status = PartiallyFilled
		}
		touched = append(touched, maker)

		e.tradeSequence++
		executions = append(executions, Fill{
			ID:           newID(),
			Symbol:       o.Symbol,
			Price:        fillPrice.String(),
			Quantity:     fillQuantity.String(),
			BuyOrderID:   pick(o.Side == Buy, o.ID, maker.ID),
			SellOrderID:  pick(o.Side == Sell, o.ID, maker.ID),
			BuyerUserID:  pick(o.Side == Buy, o.UserID, maker.UserID),
			SellerUserID: pick(o.Side == Sell, o.UserID, maker.UserID),
			Sequence:     e.tradeSequence,
			ExecutedAt:   e.clock().Format(time.RFC3339Nano),
		})
	}

	switch {
	case o.Remaining.IsZero():
		o.Status = Filled
	case o.Type == Market:
		// A market order never rests: the unfilled remainder is cancelled.
		o.Status = Cancelled
	case o.Filled.IsPositive():
		o.Status = PartiallyFilled
		b.add(o)
	default:
		o.Status = Open
		b.add(o)
	}

	result := buildResult(o, executions, touched)
	e.remember(result)
	e.persist()
	return result, nil
}

func (e *Engine) Cancel(orderID string) (*CancelResult, error) {
	e.mu.Lock()
	defer e.mu.Unlock()

	o, ok := e.orders[orderID]
	if !ok {
		return nil, ErrNotFound
	}
	cancelled := false
	if o.Status != Filled && o.Status != Cancelled {
		if b, exists := e.books[o.Symbol]; exists {
			b.remove(orderID)
		}
		o.Status = Cancelled
		cancelled = true
		e.persist()
	}
	return &CancelResult{
		OrderID:           o.ID,
		Status:            o.Status,
		Cancelled:         cancelled,
		FilledQuantity:    o.Filled.String(),
		RemainingQuantity: o.Remaining.String(),
		Sequence:          o.Sequence,
	}, nil
}

func (e *Engine) GetOrder(orderID string) (*OrderState, error) {
	e.mu.Lock()
	defer e.mu.Unlock()
	o, ok := e.orders[orderID]
	if !ok {
		return nil, ErrNotFound
	}
	return &OrderState{
		OrderID:           o.ID,
		Status:            o.Status,
		FilledQuantity:    o.Filled.String(),
		RemainingQuantity: o.Remaining.String(),
	}, nil
}

func (e *Engine) Book(symbol string, depth int) BookSnapshot {
	e.mu.Lock()
	defer e.mu.Unlock()
	if depth <= 0 {
		depth = 20
	}
	b, ok := e.books[strings.ToUpper(symbol)]
	if !ok {
		return BookSnapshot{Symbol: strings.ToUpper(symbol), Bids: []Level{}, Asks: []Level{}, Sequence: e.sequence}
	}
	bids, asks := b.snapshot(depth)
	return BookSnapshot{Symbol: b.symbol, Bids: bids, Asks: asks, Sequence: e.sequence}
}

func (e *Engine) Health() Health {
	e.mu.Lock()
	defer e.mu.Unlock()
	symbols := make([]string, 0, len(e.books))
	for symbol := range e.books {
		symbols = append(symbols, symbol)
	}
	sort.Strings(symbols)
	resting := 0
	for _, b := range e.books {
		resting += len(b.bids) + len(b.asks)
	}
	return Health{Status: "ok", Service: "matching-engine", Symbols: symbols, Sequence: e.sequence, Orders: resting}
}

func buildResult(o *order, executions []Fill, touched []*order) *Result {
	states := make([]OrderState, 0, len(touched))
	seen := make(map[string]bool, len(touched))
	for _, item := range touched {
		if seen[item.ID] {
			continue
		}
		seen[item.ID] = true
		states = append(states, OrderState{
			OrderID:           item.ID,
			Status:            item.Status,
			FilledQuantity:    item.Filled.String(),
			RemainingQuantity: item.Remaining.String(),
		})
	}
	return &Result{
		OrderID:           o.ID,
		Status:            o.Status,
		FilledQuantity:    o.Filled.String(),
		RemainingQuantity: o.Remaining.String(),
		Sequence:          o.Sequence,
		Executions:        executions,
		Orders:            states,
	}
}

func (e *Engine) remember(result *Result) {
	e.results[result.OrderID] = result
	e.resultQueue = append(e.resultQueue, result.OrderID)
	if len(e.resultQueue) > maxStoredResults {
		oldest := e.resultQueue[0]
		e.resultQueue = e.resultQueue[1:]
		delete(e.results, oldest)
	}
}

func (e *Engine) persist() {
	if e.store == nil {
		return
	}
	snapshot := e.snapshotLocked()
	if err := e.store.Save(snapshot); err != nil {
		// A failed snapshot must not fail the match; the next write retries.
		_ = err
	}
}

func (e *Engine) snapshotLocked() Snapshot {
	snapshot := Snapshot{Sequence: e.sequence, TradeSequence: e.tradeSequence, Orders: []*order{}, Results: []*Result{}}
	for _, b := range e.books {
		for _, o := range b.bids {
			snapshot.Orders = append(snapshot.Orders, o)
		}
		for _, o := range b.asks {
			snapshot.Orders = append(snapshot.Orders, o)
		}
	}
	for _, id := range e.resultQueue {
		if result, ok := e.results[id]; ok {
			snapshot.Results = append(snapshot.Results, result)
		}
	}
	return snapshot
}

// Restore loads a saved snapshot. Only resting orders and recent results come
// back; the book order is rebuilt from price and sequence.
func (e *Engine) Restore(snapshot Snapshot) {
	e.mu.Lock()
	defer e.mu.Unlock()
	e.sequence = snapshot.Sequence
	e.tradeSequence = snapshot.TradeSequence
	for _, o := range snapshot.Orders {
		e.orders[o.ID] = o
		e.bookFor(o.Symbol).add(o)
	}
	for _, result := range snapshot.Results {
		if _, exists := e.results[result.OrderID]; exists {
			continue
		}
		e.results[result.OrderID] = result
		e.resultQueue = append(e.resultQueue, result.OrderID)
	}
}

func validate(cmd Command) (Command, decimal.Decimal, decimal.Decimal, error) {
	cmd.OrderID = strings.TrimSpace(cmd.OrderID)
	cmd.UserID = strings.TrimSpace(cmd.UserID)
	cmd.Symbol = strings.ToUpper(strings.TrimSpace(cmd.Symbol))
	cmd.Side = Side(strings.ToUpper(strings.TrimSpace(string(cmd.Side))))
	cmd.Type = OrderType(strings.ToUpper(strings.TrimSpace(string(cmd.Type))))
	if cmd.OrderID == "" || cmd.UserID == "" || cmd.Symbol == "" {
		return cmd, decimal.Zero, decimal.Zero, newValidationError("orderId, userId and symbol are required")
	}
	if cmd.Side != Buy && cmd.Side != Sell {
		return cmd, decimal.Zero, decimal.Zero, newValidationError("side must be BUY or SELL")
	}
	if cmd.Type != Limit && cmd.Type != Market {
		return cmd, decimal.Zero, decimal.Zero, newValidationError("type must be LIMIT or MARKET")
	}
	quantity, err := decimal.NewFromString(strings.TrimSpace(cmd.Quantity))
	if err != nil || !quantity.IsPositive() {
		return cmd, decimal.Zero, decimal.Zero, newValidationError("quantity must be positive")
	}
	if !hasAtMostDecimals(quantity, 18) {
		return cmd, decimal.Zero, decimal.Zero, newValidationError("quantity has too many decimals")
	}
	price := decimal.Zero
	if cmd.Type == Limit {
		price, err = decimal.NewFromString(strings.TrimSpace(cmd.Price))
		if err != nil || !price.IsPositive() {
			return cmd, decimal.Zero, decimal.Zero, newValidationError("price must be positive for a limit order")
		}
		if !hasAtMostDecimals(price, 18) {
			return cmd, decimal.Zero, decimal.Zero, newValidationError("price has too many decimals")
		}
	}
	return cmd, price, quantity, nil
}

func hasAtMostDecimals(value decimal.Decimal, places int) bool {
	return value.Exponent() >= -int32(places)
}

func pick(condition bool, whenTrue, whenFalse string) string {
	if condition {
		return whenTrue
	}
	return whenFalse
}

func newID() string {
	var raw [16]byte
	if _, err := rand.Read(raw[:]); err != nil {
		return fmt.Sprintf("fill-%d", time.Now().UnixNano())
	}
	raw[6] = (raw[6] & 0x0f) | 0x40
	raw[8] = (raw[8] & 0x3f) | 0x80
	encoded := hex.EncodeToString(raw[:])
	return fmt.Sprintf("%s-%s-%s-%s-%s", encoded[0:8], encoded[8:12], encoded[12:16], encoded[16:20], encoded[20:32])
}
