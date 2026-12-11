package engine

import (
	"errors"
	"testing"
	"time"

	"github.com/shopspring/decimal"
)

func newTestEngine(t *testing.T) *Engine {
	t.Helper()
	e := New(nil)
	now := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	e.SetClock(func() time.Time { return now })
	return e
}

func mustSubmit(t *testing.T, e *Engine, cmd Command) *Result {
	t.Helper()
	result, err := e.Submit(cmd)
	if err != nil {
		t.Fatalf("submit %s: %v", cmd.OrderID, err)
	}
	return result
}

func limit(id, user string, side Side, price, qty string) Command {
	return Command{CommandID: "cmd-" + id, OrderID: id, UserID: user, Symbol: "BTCUSDT", Side: side, Type: Limit, Price: price, Quantity: qty}
}

func market(id, user string, side, qty string) Command {
	return Command{CommandID: "cmd-" + id, OrderID: id, UserID: user, Symbol: "BTCUSDT", Side: Side(side), Type: Market, Quantity: qty}
}

func TestPriceTimePriorityForAsks(t *testing.T) {
	e := newTestEngine(t)
	mustSubmit(t, e, limit("s1", "alice", Sell, "100", "1"))
	mustSubmit(t, e, limit("s2", "bob", Sell, "100", "1"))

	result := mustSubmit(t, e, limit("b1", "carol", Buy, "100", "2"))
	if result.Status != Filled {
		t.Fatalf("expected FILLED, got %s", result.Status)
	}
	if len(result.Executions) != 2 {
		t.Fatalf("expected 2 executions, got %d", len(result.Executions))
	}
	if result.Executions[0].SellOrderID != "s1" || result.Executions[1].SellOrderID != "s2" {
		t.Fatalf("time priority is wrong: %s then %s", result.Executions[0].SellOrderID, result.Executions[1].SellOrderID)
	}
	if result.Executions[0].Price != "100" || result.Executions[1].Price != "100" {
		t.Fatalf("execution price must follow the resting order: %v", result.Executions)
	}
}

func TestPricePriorityBeforeTime(t *testing.T) {
	e := newTestEngine(t)
	mustSubmit(t, e, limit("s1", "alice", Sell, "100", "1"))
	mustSubmit(t, e, limit("s2", "bob", Sell, "99", "1"))

	result := mustSubmit(t, e, limit("b1", "carol", Buy, "100", "1"))
	if result.Executions[0].SellOrderID != "s2" {
		t.Fatalf("best price must match first, got %s", result.Executions[0].SellOrderID)
	}
	if result.Executions[0].Price != "99" {
		t.Fatalf("expected maker price 99, got %s", result.Executions[0].Price)
	}
}

func TestPartialFillThenRest(t *testing.T) {
	e := newTestEngine(t)
	mustSubmit(t, e, limit("s1", "alice", Sell, "100", "1"))

	first := mustSubmit(t, e, limit("b1", "bob", Buy, "100", "0.4"))
	if first.Status != Filled {
		t.Fatalf("buy should be filled, got %s", first.Status)
	}
	states := map[string]OrderState{}
	for _, state := range first.Orders {
		states[state.OrderID] = state
	}
	if states["s1"].Status != PartiallyFilled || states["s1"].RemainingQuantity != "0.6" {
		t.Fatalf("maker should be partially filled with 0.6 left: %+v", states["s1"])
	}

	second := mustSubmit(t, e, limit("b2", "carol", Buy, "100", "0.6"))
	if second.Status != Filled {
		t.Fatalf("second buy should fill the rest, got %s", second.Status)
	}
	if state, _ := e.GetOrder("s1"); state.Status != Filled || state.RemainingQuantity != "0" {
		t.Fatalf("sell order should be filled: %+v", state)
	}
}

func TestOrdersRestWhenTheyDoNotCross(t *testing.T) {
	e := newTestEngine(t)
	mustSubmit(t, e, limit("b1", "alice", Buy, "99", "1"))
	mustSubmit(t, e, limit("s1", "bob", Sell, "100", "1"))
	book := e.Book("BTCUSDT", 10)
	if len(book.Bids) != 1 || book.Bids[0].Price != "99" {
		t.Fatalf("unexpected bids: %+v", book.Bids)
	}
	if len(book.Asks) != 1 || book.Asks[0].Price != "100" {
		t.Fatalf("unexpected asks: %+v", book.Asks)
	}
}

func TestCancelRemovesLiquidityAndIsIdempotent(t *testing.T) {
	e := newTestEngine(t)
	mustSubmit(t, e, limit("s1", "alice", Sell, "100", "1"))

	cancel, err := e.Cancel("s1")
	if err != nil || !cancel.Cancelled || cancel.Status != Cancelled {
		t.Fatalf("cancel failed: %+v %v", cancel, err)
	}
	again, err := e.Cancel("s1")
	if err != nil || again.Cancelled {
		t.Fatalf("second cancel must be a no-op: %+v %v", again, err)
	}
	result := mustSubmit(t, e, limit("b1", "bob", Buy, "100", "1"))
	if len(result.Executions) != 0 || result.Status != Open {
		t.Fatalf("cancelled order must not fill: %+v", result)
	}
	if _, err := e.Cancel("missing"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("expected not found, got %v", err)
	}
}

func TestMarketOrderWithoutLiquidityIsCancelled(t *testing.T) {
	e := newTestEngine(t)
	result := mustSubmit(t, e, market("b1", "alice", "BUY", "1"))
	if result.Status != Cancelled || len(result.Executions) != 0 {
		t.Fatalf("market order without liquidity must be cancelled: %+v", result)
	}
}

func TestMarketOrderPartialThenCancelled(t *testing.T) {
	e := newTestEngine(t)
	mustSubmit(t, e, limit("s1", "alice", Sell, "100", "0.5"))

	result := mustSubmit(t, e, market("b1", "bob", "BUY", "1"))
	if result.Status != Cancelled {
		t.Fatalf("market remainder must be cancelled, got %s", result.Status)
	}
	if result.FilledQuantity != "0.5" || result.RemainingQuantity != "0.5" {
		t.Fatalf("unexpected market fill: %+v", result)
	}
	if len(result.Executions) != 1 || result.Executions[0].Price != "100" {
		t.Fatalf("unexpected executions: %+v", result.Executions)
	}
}

func TestIdempotentSubmit(t *testing.T) {
	e := newTestEngine(t)
	mustSubmit(t, e, limit("s1", "alice", Sell, "100", "1"))
	first := mustSubmit(t, e, limit("b1", "bob", Buy, "100", "1"))
	second := mustSubmit(t, e, limit("b1", "bob", Buy, "100", "1"))

	if first.Sequence != second.Sequence || len(second.Executions) != 1 {
		t.Fatalf("a repeated command must return the stored result: %+v", second)
	}
	if _, err := e.Submit(limit("b1", "bob", Buy, "100", "1")); err != nil {
		t.Fatalf("repeat must not fail: %v", err)
	}
	book := e.Book("BTCUSDT", 10)
	if len(book.Asks) != 0 || len(book.Bids) != 0 {
		t.Fatalf("repeat must not create new liquidity: %+v", book)
	}
}

func TestInvalidCommandsAreRejected(t *testing.T) {
	e := newTestEngine(t)
	cases := []Command{
		{OrderID: "x1", UserID: "u", Symbol: "BTCUSDT", Side: Buy, Type: Limit, Price: "100", Quantity: "0"},
		{OrderID: "x2", UserID: "u", Symbol: "BTCUSDT", Side: "HOLD", Type: Limit, Price: "100", Quantity: "1"},
		{OrderID: "x3", UserID: "u", Symbol: "BTCUSDT", Side: Buy, Type: Limit, Price: "", Quantity: "1"},
		{OrderID: "x4", UserID: "u", Symbol: "BTCUSDT", Side: Buy, Type: "STOP", Price: "100", Quantity: "1"},
		{OrderID: "", UserID: "u", Symbol: "BTCUSDT", Side: Buy, Type: Limit, Price: "100", Quantity: "1"},
	}
	for _, cmd := range cases {
		var validation *ValidationError
		if _, err := e.Submit(cmd); !errors.As(err, &validation) {
			t.Fatalf("expected validation error for %+v, got %v", cmd, err)
		}
	}
}

func TestSnapshotRestoreKeepsBook(t *testing.T) {
	dir := t.TempDir()
	store, err := NewStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	e := newTestEngine(t)
	e.store = store
	mustSubmit(t, e, limit("b1", "alice", Buy, "99", "1"))
	mustSubmit(t, e, limit("s1", "bob", Sell, "101", "0.5"))

	saved, err := store.Load()
	if err != nil {
		t.Fatal(err)
	}
	if len(saved.Orders) != 2 {
		t.Fatalf("snapshot should hold both resting orders, got %d", len(saved.Orders))
	}

	restored := New(store)
	restored.SetClock(e.clock)
	restored.Restore(saved)
	book := restored.Book("BTCUSDT", 10)
	if len(book.Bids) != 1 || len(book.Asks) != 1 {
		t.Fatalf("restored book is wrong: %+v", book)
	}
	// The restored sell must still match.
	result := mustSubmit(t, restored, limit("b2", "carol", Buy, "101", "0.5"))
	if result.Status != Filled || len(result.Executions) != 1 || result.Executions[0].SellOrderID != "s1" {
		t.Fatalf("restored order did not match: %+v", result)
	}
}

func TestDeterministicResults(t *testing.T) {
	commands := []Command{
		limit("s1", "alice", Sell, "100", "0.3"),
		limit("b1", "bob", Buy, "101", "0.5"),
		limit("s2", "carol", Sell, "100.5", "1"),
		limit("b2", "dave", Buy, "100", "0.7"),
	}
	run := func() []string {
		e := newTestEngine(t)
		out := []string{}
		for _, cmd := range commands {
			result := mustSubmit(t, e, cmd)
			out = append(out, string(result.Status)+":"+result.FilledQuantity+":"+result.RemainingQuantity)
			for _, execution := range result.Executions {
				out = append(out, execution.Price+"/"+execution.Quantity)
			}
		}
		return out
	}
	first, second := run(), run()
	if len(first) != len(second) {
		t.Fatalf("different result lengths")
	}
	for i := range first {
		if first[i] != second[i] {
			t.Fatalf("results differ at %d: %q vs %q", i, first[i], second[i])
		}
	}
}

func TestDecimalQuantitiesDoNotLosePrecision(t *testing.T) {
	e := newTestEngine(t)
	mustSubmit(t, e, limit("s1", "alice", Sell, "95000.12", "0.00001"))
	result := mustSubmit(t, e, limit("b1", "bob", Buy, "95000.12", "0.00001"))
	if result.Executions[0].Price != "95000.12" || result.Executions[0].Quantity != "0.00001" {
		t.Fatalf("precision lost: %+v", result.Executions[0])
	}
	if decimal.RequireFromString(result.Executions[0].Quantity).String() != "0.00001" {
		t.Fatalf("unexpected quantity format")
	}
}
