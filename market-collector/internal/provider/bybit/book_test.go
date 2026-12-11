package bybit

import (
	"errors"
	"testing"
	"time"
)

// newTestBook returns a book with one snapshot applied.
func newTestBook(t *testing.T) *book {
	t.Helper()
	b := newBook("BTCUSDT")
	err := b.apply(bookMsg{
		Type:     "snapshot",
		UpdateID: 10,
		Bids:     [][2]string{{"100", "1"}, {"99.5", "2"}, {"99", "3"}},
		Asks:     [][2]string{{"101", "1"}, {"100.5", "2"}},
	})
	if err != nil {
		t.Fatalf("snapshot: %v", err)
	}
	return b
}

// TestBookDeltaAppliesBidAskAndDeletesLevel checks the delta rules.
func TestBookDeltaAppliesBidAskAndDeletesLevel(t *testing.T) {
	b := newTestBook(t)
	err := b.apply(bookMsg{
		Type:     "delta",
		UpdateID: 11,
		Bids:     [][2]string{{"100.5", "0.5"}, {"100", "4"}, {"99.5", "0"}},
		Asks:     [][2]string{{"101", "0"}, {"100.7", "0.2"}},
	})
	if err != nil {
		t.Fatalf("delta: %v", err)
	}
	view := b.view(10, time.Now())
	if len(view.Bids) != 3 {
		t.Fatalf("bids = %+v", view.Bids)
	}
	if view.Bids[0].Price != "100.5" || view.Bids[1].Price != "100" || view.Bids[1].Quantity != "4" {
		t.Fatalf("bids are not updated or not sorted: %+v", view.Bids)
	}
	if view.Bids[2].Price != "99" {
		t.Fatalf("deleted level is still present: %+v", view.Bids)
	}
	if len(view.Asks) != 2 || view.Asks[0].Price != "100.5" || view.Asks[1].Price != "100.7" {
		t.Fatalf("asks are not updated or not sorted: %+v", view.Asks)
	}
}

// TestBookSortsDecimalPrices checks that prices sort numerically, not as text.
func TestBookSortsDecimalPrices(t *testing.T) {
	b := newBook("BTCUSDT")
	err := b.apply(bookMsg{
		Type:     "snapshot",
		UpdateID: 1,
		Bids:     [][2]string{{"99", "1"}, {"1000", "1"}, {"100.5", "1"}},
		Asks:     [][2]string{{"1010", "1"}, {"100.05", "1"}, {"101", "1"}},
	})
	if err != nil {
		t.Fatalf("snapshot: %v", err)
	}
	view := b.view(2, time.Now())
	if len(view.Bids) != 2 || view.Bids[0].Price != "1000" || view.Bids[1].Price != "100.5" {
		t.Fatalf("bids = %+v", view.Bids)
	}
	if len(view.Asks) != 2 || view.Asks[0].Price != "100.05" || view.Asks[1].Price != "101" {
		t.Fatalf("asks = %+v", view.Asks)
	}
}

// TestBookSequenceGap checks that a missed update invalidates the book.
func TestBookSequenceGap(t *testing.T) {
	b := newTestBook(t)
	err := b.apply(bookMsg{Type: "delta", UpdateID: 13, Bids: [][2]string{{"100", "1"}}})
	if !errors.Is(err, errBookGap) {
		t.Fatalf("err = %v, want a gap", err)
	}
	if b.ready {
		t.Fatal("book is still ready after a gap")
	}
	// Deltas are ignored until a new snapshot arrives.
	if err := b.apply(bookMsg{Type: "delta", UpdateID: 14}); !errors.Is(err, errBookGap) {
		t.Fatalf("delta after gap err = %v", err)
	}
	if err := b.apply(bookMsg{Type: "snapshot", UpdateID: 20, Bids: [][2]string{{"100", "1"}}}); err != nil {
		t.Fatalf("second snapshot: %v", err)
	}
	if err := b.apply(bookMsg{Type: "delta", UpdateID: 21, Bids: [][2]string{{"100", "2"}}}); err != nil {
		t.Fatalf("delta after snapshot: %v", err)
	}
}

// TestBookDuplicateDelta checks that a repeated update is ignored.
func TestBookDuplicateDelta(t *testing.T) {
	b := newTestBook(t)
	err := b.apply(bookMsg{Type: "delta", UpdateID: 10, Bids: [][2]string{{"100", "9"}}})
	if !errors.Is(err, errBookDuplicate) {
		t.Fatalf("err = %v, want a duplicate", err)
	}
	if len(b.bids) != 3 {
		t.Fatalf("duplicate changed the book: %+v", b.bids)
	}
}

// TestCompareDecimal checks the decimal comparison used for sorting.
func TestCompareDecimal(t *testing.T) {
	cases := []struct {
		a, b string
		want int
	}{
		{"100", "99.5", 1},
		{"99.5", "100", -1},
		{"100.50", "100.5", 0},
		{"0.1", "0.10", 0},
		{"1000", "999.99", 1},
		{"0100", "100", 0},
	}
	for _, item := range cases {
		got := compareDecimal(item.a, item.b)
		if got != item.want {
			t.Errorf("compareDecimal(%q, %q) = %d, want %d", item.a, item.b, got, item.want)
		}
	}
}
