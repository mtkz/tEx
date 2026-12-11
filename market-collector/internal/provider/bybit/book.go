package bybit

import (
	"errors"
	"fmt"
	"sort"
	"strings"
	"time"

	"marketcollector/internal/model"
)

// errBookGap means a delta does not follow the last applied update.
var errBookGap = errors.New("order book sequence gap")

// errBookDuplicate means a delta is older than or equal to the applied state.
var errBookDuplicate = errors.New("order book duplicate update")

// book is the in-memory order book of one symbol. Bybit spot sends a snapshot
// first and then deltas whose update id (u) must follow the previous one.
type book struct {
	symbol   string
	bids     map[string]string
	asks     map[string]string
	updateID int64
	ready    bool
}

// newBook builds an empty book that waits for a snapshot.
func newBook(symbol string) *book {
	return &book{symbol: symbol}
}

// reset drops every level, so the next message must be a snapshot.
func (b *book) reset() {
	b.bids = nil
	b.asks = nil
	b.updateID = 0
	b.ready = false
}

// apply applies one snapshot or delta message of the topic.
func (b *book) apply(msg bookMsg) error {
	switch strings.ToLower(msg.Type) {
	case "snapshot":
		b.bids = make(map[string]string, len(msg.Bids))
		b.asks = make(map[string]string, len(msg.Asks))
		if err := applyLevels(b.bids, msg.Bids); err != nil {
			return err
		}
		if err := applyLevels(b.asks, msg.Asks); err != nil {
			return err
		}
		b.updateID = msg.UpdateID
		b.ready = true
		return nil
	case "delta":
		if !b.ready {
			return errBookGap
		}
		if msg.UpdateID <= b.updateID {
			return errBookDuplicate
		}
		if msg.UpdateID != b.updateID+1 {
			b.reset()
			return errBookGap
		}
		if err := applyLevels(b.bids, msg.Bids); err != nil {
			return err
		}
		if err := applyLevels(b.asks, msg.Asks); err != nil {
			return err
		}
		b.updateID = msg.UpdateID
		return nil
	default:
		return fmt.Errorf("bybit order book %s: unknown message type %q", b.symbol, msg.Type)
	}
}

// applyLevels writes one side of a message. A zero quantity deletes the level.
func applyLevels(side map[string]string, levels [][2]string) error {
	for _, level := range levels {
		price, quantity := strings.TrimSpace(level[0]), strings.TrimSpace(level[1])
		if price == "" || quantity == "" {
			return fmt.Errorf("order book level without price or quantity")
		}
		if zeroDecimal(quantity) {
			delete(side, price)
			continue
		}
		side[price] = quantity
	}
	return nil
}

// view returns the complete book, best price first, cut to limit levels.
func (b *book) view(limit int, ts time.Time) model.OrderBook {
	return model.OrderBook{
		Symbol: b.symbol,
		Time:   ts,
		Bids:   sortedLevels(b.bids, false, limit),
		Asks:   sortedLevels(b.asks, true, limit),
	}
}

// sortedLevels orders one side and cuts it to limit; ascending picks asks.
func sortedLevels(side map[string]string, ascending bool, limit int) []model.Level {
	out := make([]model.Level, 0, len(side))
	for price, quantity := range side {
		out = append(out, model.Level{Price: price, Quantity: quantity})
	}
	sort.SliceStable(out, func(i, j int) bool {
		cmp := compareDecimal(out[i].Price, out[j].Price)
		if ascending {
			return cmp < 0
		}
		return cmp > 0
	})
	if limit > 0 && len(out) > limit {
		out = out[:limit]
	}
	return out
}

// zeroDecimal reports whether a decimal string is zero.
func zeroDecimal(value string) bool {
	trimmed := strings.TrimLeft(value, "+-")
	return strings.Trim(trimmed, "0.") == ""
}

// compareDecimal compares two positive decimal strings without floating point.
func compareDecimal(a, b string) int {
	aInt, aFrac := splitDecimal(a)
	bInt, bFrac := splitDecimal(b)
	if len(aInt) != len(bInt) {
		if len(aInt) < len(bInt) {
			return -1
		}
		return 1
	}
	if aInt != bInt {
		if aInt < bInt {
			return -1
		}
		return 1
	}
	width := len(aFrac)
	if len(bFrac) > width {
		width = len(bFrac)
	}
	aFrac += strings.Repeat("0", width-len(aFrac))
	bFrac += strings.Repeat("0", width-len(bFrac))
	switch {
	case aFrac < bFrac:
		return -1
	case aFrac > bFrac:
		return 1
	default:
		return 0
	}
}

// splitDecimal returns the whole and fractional parts of a positive decimal.
func splitDecimal(value string) (whole, fraction string) {
	value = strings.TrimSpace(value)
	value = strings.TrimLeft(value, "+")
	whole = value
	if dot := strings.IndexByte(value, '.'); dot >= 0 {
		whole, fraction = value[:dot], value[dot+1:]
	}
	whole = strings.TrimLeft(whole, "0")
	if whole == "" {
		whole = "0"
	}
	return whole, fraction
}
