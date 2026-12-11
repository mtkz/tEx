// Package model defines the venue-neutral market data types shared by every
// exchange adapter. Prices and quantities stay decimal strings, so no precision
// is lost between the venue and the sink.
package model

import (
	"fmt"
	"sort"
	"strings"
	"time"
)

// Side is the aggressor side of a trade.
type Side string

const (
	// SideBuy means the taker bought.
	SideBuy Side = "buy"
	// SideSell means the taker sold.
	SideSell Side = "sell"
)

// Level is one price level of an order book.
type Level struct {
	Price    string `json:"price"`
	Quantity string `json:"quantity"`
}

// Instrument is one tradable symbol on a venue.
type Instrument struct {
	Symbol string `json:"symbol"`
	Base   string `json:"base"`
	Quote  string `json:"quote"`
	Kind   string `json:"kind"`
}

// Ticker is the 24 hour rolling summary of a symbol.
type Ticker struct {
	Symbol         string    `json:"symbol"`
	Last           string    `json:"last"`
	Bid            string    `json:"bid"`
	Ask            string    `json:"ask"`
	Volume24h      string    `json:"volume24h"`
	QuoteVolume24h string    `json:"quoteVolume24h"`
	Time           time.Time `json:"time"`
}

// Trade is one public execution.
type Trade struct {
	ID       string    `json:"id"`
	Symbol   string    `json:"symbol"`
	Price    string    `json:"price"`
	Quantity string    `json:"quantity"`
	Side     Side      `json:"side"`
	Time     time.Time `json:"time"`
}

// Candle is one OHLCV bar of a symbol.
type Candle struct {
	Symbol   string    `json:"symbol"`
	Interval string    `json:"interval"`
	OpenTime time.Time `json:"openTime"`
	Open     string    `json:"open"`
	High     string    `json:"high"`
	Low      string    `json:"low"`
	Close    string    `json:"close"`
	Volume   string    `json:"volume"`
	Closed   bool      `json:"closed"`
}

// OrderBook is a point in time view of the book, best price first on each side.
type OrderBook struct {
	Symbol string    `json:"symbol"`
	Time   time.Time `json:"time"`
	Bids   []Level   `json:"bids"`
	Asks   []Level   `json:"asks"`
}

// Batch is everything one collection cycle produced, ready for a sink.
type Batch struct {
	Provider  string
	FetchedAt time.Time
	Tickers   []Ticker
	Books     []OrderBook
	Trades    []Trade
	Candles   []Candle
}

// Count returns the number of records in the batch.
func (b Batch) Count() int {
	return len(b.Tickers) + len(b.Books) + len(b.Trades) + len(b.Candles)
}

// quotes lists the quote currencies used to split a canonical symbol.
// Longer names come first, so FDUSD matches before USD.
var quotes = []string{"USDT", "USDC", "FDUSD", "BUSD", "TUSD", "USDP", "DAI", "USD", "BTC", "ETH", "EUR", "TRY"}

// intervals lists the canonical candle intervals. Seconds bars are only
// supported by some venues: OKX serves 1s, 5s, 15s and 30s, Binance serves
// 1s, and Bybit serves no seconds bar. An adapter returns an error for an
// interval its venue cannot serve.
var intervals = map[string]bool{
	"1s": true, "5s": true, "15s": true, "30s": true,
	"1m": true, "3m": true, "5m": true, "15m": true, "30m": true,
	"1h": true, "2h": true, "4h": true, "6h": true, "12h": true,
	"1d": true, "1w": true,
}

// SupportedIntervals lists every canonical candle interval, shortest first.
func SupportedIntervals() []string {
	out := make([]string, 0, len(intervals))
	for interval := range intervals {
		out = append(out, interval)
	}
	sort.SliceStable(out, func(i, j int) bool {
		return IntervalDuration(out[i]) < IntervalDuration(out[j])
	})
	return out
}

// CanonicalSymbol turns BTC/USDT, btc-usdt or BTCUSDT into BTCUSDT.
// The canonical form is used in config, logs and sinks.
func CanonicalSymbol(raw string) (string, error) {
	s := strings.ToUpper(strings.TrimSpace(raw))
	s = strings.NewReplacer("/", "", "-", "", "_", "", " ", "").Replace(s)
	if s == "" {
		return "", fmt.Errorf("empty symbol")
	}
	return s, nil
}

// SplitSymbol splits a canonical symbol into base and quote currency.
func SplitSymbol(symbol string) (base, quote string, err error) {
	for _, q := range quotes {
		if strings.HasSuffix(symbol, q) && len(symbol) > len(q) {
			return strings.TrimSuffix(symbol, q), q, nil
		}
	}
	return "", "", fmt.Errorf("symbol %q has no known quote currency", symbol)
}

// NormalizeInterval lowercases an interval and reports whether it is supported.
func NormalizeInterval(raw string) (string, error) {
	s := strings.ToLower(strings.TrimSpace(raw))
	if !intervals[s] {
		return "", fmt.Errorf("unsupported candle interval %q", raw)
	}
	return s, nil
}

// IntervalDuration returns the length of a supported interval.
func IntervalDuration(interval string) time.Duration {
	switch interval {
	case "1s":
		return time.Second
	case "5s":
		return 5 * time.Second
	case "15s":
		return 15 * time.Second
	case "30s":
		return 30 * time.Second
	case "1m":
		return time.Minute
	case "3m":
		return 3 * time.Minute
	case "5m":
		return 5 * time.Minute
	case "15m":
		return 15 * time.Minute
	case "30m":
		return 30 * time.Minute
	case "1h":
		return time.Hour
	case "2h":
		return 2 * time.Hour
	case "4h":
		return 4 * time.Hour
	case "6h":
		return 6 * time.Hour
	case "12h":
		return 12 * time.Hour
	case "1d":
		return 24 * time.Hour
	case "1w":
		return 7 * 24 * time.Hour
	}
	return 0
}
