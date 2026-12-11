package engine

import "github.com/shopspring/decimal"

// book keeps resting orders in price-time order. Buy: highest price first.
// Sell: lowest price first. Equal prices keep insertion order.
type book struct {
	symbol string
	bids   []*order
	asks   []*order
}

func newBook(symbol string) *book { return &book{symbol: symbol} }

func (b *book) add(o *order) {
	if o.Side == Buy {
		b.bids = insertSorted(b.bids, o, func(a, x *order) bool {
			if a.Price.Equal(x.Price) {
				return a.Sequence < x.Sequence
			}
			return a.Price.GreaterThan(x.Price)
		})
		return
	}
	b.asks = insertSorted(b.asks, o, func(a, x *order) bool {
		if a.Price.Equal(x.Price) {
			return a.Sequence < x.Sequence
		}
		return a.Price.LessThan(x.Price)
	})
}

func insertSorted(list []*order, o *order, before func(a, x *order) bool) []*order {
	index := len(list)
	for i, existing := range list {
		if before(o, existing) {
			index = i
			break
		}
	}
	list = append(list, nil)
	copy(list[index+1:], list[index:])
	list[index] = o
	return list
}

func (b *book) remove(id string) *order {
	for i, o := range b.bids {
		if o.ID == id {
			b.bids = append(b.bids[:i], b.bids[i+1:]...)
			return o
		}
	}
	for i, o := range b.asks {
		if o.ID == id {
			b.asks = append(b.asks[:i], b.asks[i+1:]...)
			return o
		}
	}
	return nil
}

func (b *book) bestBid() *order {
	if len(b.bids) == 0 {
		return nil
	}
	return b.bids[0]
}

func (b *book) bestAsk() *order {
	if len(b.asks) == 0 {
		return nil
	}
	return b.asks[0]
}

func (b *book) snapshot(depth int) ([]Level, []Level) {
	return aggregate(b.bids, depth, true), aggregate(b.asks, depth, false)
}

func aggregate(orders []*order, depth int, descending bool) []Level {
	levels := make([]Level, 0, depth)
	for _, o := range orders {
		if o.Remaining.IsZero() {
			continue
		}
		if n := len(levels); n > 0 && levels[n-1].Price == o.Price.String() {
			previous, _ := decimal.NewFromString(levels[n-1].Quantity)
			levels[n-1].Quantity = previous.Add(o.Remaining).String()
			continue
		}
		if len(levels) == depth {
			break
		}
		levels = append(levels, Level{Price: o.Price.String(), Quantity: o.Remaining.String()})
	}
	return levels
}
