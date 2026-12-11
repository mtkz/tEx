// Package okx adapts the OKX v5 public market API to the provider contract.
// OKX uses dash separated instrument IDs such as BTC-USDT.
package okx

import (
	"context"
	"encoding/json"
	"fmt"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"

	"marketcollector/internal/httpx"
	"marketcollector/internal/model"
)

// DefaultBaseURL is the public OKX REST host.
const DefaultBaseURL = "https://www.okx.com"

// Provider talks to OKX spot markets.
type Provider struct {
	client  *httpx.Client
	baseURL string
}

// New builds an OKX adapter. baseURL lets tests point at a fake server.
func New(client *httpx.Client, baseURL string) *Provider {
	if baseURL == "" {
		baseURL = DefaultBaseURL
	}
	return &Provider{client: client, baseURL: baseURL}
}

// Name returns the adapter name used in config and sinks.
func (p *Provider) Name() string { return "okx" }

// envelope is the common OKX v5 response shape.
type envelope struct {
	Code string          `json:"code"`
	Msg  string          `json:"msg"`
	Data json.RawMessage `json:"data"`
}

// call performs one request, checks code and decodes data into out.
func (p *Provider) call(ctx context.Context, path string, query url.Values, out any) error {
	target := strings.TrimRight(p.baseURL, "/") + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	var env envelope
	if err := p.client.Get(ctx, target, &env); err != nil {
		return err
	}
	if env.Code != "0" {
		return fmt.Errorf("okx %s: code %s: %s", path, env.Code, env.Msg)
	}
	if len(env.Data) == 0 {
		return fmt.Errorf("okx %s: empty data", path)
	}
	if err := json.Unmarshal(env.Data, out); err != nil {
		return fmt.Errorf("okx %s: %w", path, err)
	}
	return nil
}

// Instruments lists spot instruments that are open for trading.
func (p *Provider) Instruments(ctx context.Context) ([]model.Instrument, error) {
	var rows []struct {
		InstID   string `json:"instId"`
		BaseCcy  string `json:"baseCcy"`
		QuoteCcy string `json:"quoteCcy"`
		State    string `json:"state"`
	}
	if err := p.call(ctx, "/api/v5/public/instruments", url.Values{"instType": {"SPOT"}}, &rows); err != nil {
		return nil, err
	}
	instruments := make([]model.Instrument, 0, len(rows))
	for _, row := range rows {
		if row.State != "live" {
			continue
		}
		symbol, err := canonical(row.InstID)
		if err != nil {
			return nil, err
		}
		instruments = append(instruments, model.Instrument{
			Symbol: symbol, Base: row.BaseCcy, Quote: row.QuoteCcy, Kind: "spot",
		})
	}
	return instruments, nil
}

// Tickers returns 24 hour summaries, filtered to symbols when the list is not empty.
func (p *Provider) Tickers(ctx context.Context, symbols []string) ([]model.Ticker, error) {
	var rows []struct {
		InstID    string `json:"instId"`
		Last      string `json:"last"`
		AskPx     string `json:"askPx"`
		BidPx     string `json:"bidPx"`
		Vol24h    string `json:"vol24h"`
		VolCcy24h string `json:"volCcy24h"`
		Ts        string `json:"ts"`
	}
	if err := p.call(ctx, "/api/v5/market/tickers", url.Values{"instType": {"SPOT"}}, &rows); err != nil {
		return nil, err
	}
	tickers := make([]model.Ticker, 0, len(rows))
	for _, row := range rows {
		symbol, err := canonical(row.InstID)
		if err != nil {
			continue
		}
		if !matches(symbols, symbol) {
			continue
		}
		tickers = append(tickers, model.Ticker{
			Symbol: symbol, Last: row.Last, Bid: row.BidPx, Ask: row.AskPx,
			Volume24h: row.Vol24h, QuoteVolume24h: row.VolCcy24h,
			Time: millis(parseInt64(row.Ts)),
		})
	}
	return tickers, nil
}

// OrderBook returns the book, best price first on each side.
func (p *Provider) OrderBook(ctx context.Context, symbol string, depth int) (model.OrderBook, error) {
	instID, err := instID(symbol)
	if err != nil {
		return model.OrderBook{}, err
	}
	if depth < 1 || depth > 400 {
		depth = 50 // OKX caps book size at 400.
	}
	var rows []struct {
		Bids [][]string `json:"bids"`
		Asks [][]string `json:"asks"`
		Ts   string     `json:"ts"`
	}
	query := url.Values{"instId": {instID}, "sz": {strconv.Itoa(depth)}}
	if err := p.call(ctx, "/api/v5/market/books", query, &rows); err != nil {
		return model.OrderBook{}, err
	}
	if len(rows) == 0 {
		return model.OrderBook{}, fmt.Errorf("okx order book %s: empty data", symbol)
	}
	book := model.OrderBook{
		Symbol: symbol,
		Time:   millis(parseInt64(rows[0].Ts)),
		Bids:   levels(rows[0].Bids),
		Asks:   levels(rows[0].Asks),
	}
	if len(book.Bids) == 0 && len(book.Asks) == 0 {
		return model.OrderBook{}, fmt.Errorf("okx order book %s: no levels", symbol)
	}
	sort.SliceStable(book.Bids, func(i, j int) bool { return compareDecimals(book.Bids[i].Price, book.Bids[j].Price) > 0 })
	sort.SliceStable(book.Asks, func(i, j int) bool { return compareDecimals(book.Asks[i].Price, book.Asks[j].Price) < 0 })
	return book, nil
}

// Trades returns the most recent public trades, newest first.
func (p *Provider) Trades(ctx context.Context, symbol string, limit int) ([]model.Trade, error) {
	instID, err := instID(symbol)
	if err != nil {
		return nil, err
	}
	if limit < 1 || limit > 500 {
		limit = 100 // OKX caps trades at 500.
	}
	var rows []struct {
		TradeID string `json:"tradeId"`
		Px      string `json:"px"`
		Sz      string `json:"sz"`
		Side    string `json:"side"`
		Ts      string `json:"ts"`
	}
	query := url.Values{"instId": {instID}, "limit": {strconv.Itoa(limit)}}
	if err := p.call(ctx, "/api/v5/market/trades", query, &rows); err != nil {
		return nil, err
	}
	trades := make([]model.Trade, 0, len(rows))
	for _, row := range rows {
		side := model.SideSell
		if row.Side == "buy" {
			side = model.SideBuy
		}
		trades = append(trades, model.Trade{
			ID: row.TradeID, Symbol: symbol, Price: row.Px, Quantity: row.Sz,
			Side: side, Time: millis(parseInt64(row.Ts)),
		})
	}
	return trades, nil
}

// Candles returns OHLCV bars, oldest first. The last bar may still be open.
func (p *Provider) Candles(ctx context.Context, symbol, interval string, limit int) ([]model.Candle, error) {
	instID, err := instID(symbol)
	if err != nil {
		return nil, err
	}
	bar, err := barCode(interval)
	if err != nil {
		return nil, err
	}
	if limit < 1 || limit > 300 {
		limit = 200 // OKX caps candles at 300.
	}
	var rows [][]string
	query := url.Values{"instId": {instID}, "bar": {bar}, "limit": {strconv.Itoa(limit)}}
	if err := p.call(ctx, "/api/v5/market/candles", query, &rows); err != nil {
		return nil, err
	}
	candles := make([]model.Candle, 0, len(rows))
	for _, row := range rows {
		if len(row) < 6 {
			return nil, fmt.Errorf("okx candle %s: row has %d fields", symbol, len(row))
		}
		closed := false
		if len(row) >= 9 {
			closed = row[8] == "1"
		}
		candles = append(candles, model.Candle{
			Symbol: symbol, Interval: interval, OpenTime: millis(parseInt64(row[0])),
			Open: row[1], High: row[2], Low: row[3], Close: row[4], Volume: row[5],
			Closed: closed,
		})
	}
	// OKX returns newest first; keep the confirm flag from the venue.
	for i, j := 0, len(candles)-1; i < j; i, j = i+1, j-1 {
		candles[i], candles[j] = candles[j], candles[i]
	}
	return candles, nil
}

// instID converts BTCUSDT to BTC-USDT.
func instID(symbol string) (string, error) {
	base, quote, err := model.SplitSymbol(symbol)
	if err != nil {
		return "", err
	}
	return base + "-" + quote, nil
}

// canonical converts BTC-USDT to BTCUSDT.
func canonical(id string) (string, error) {
	return model.CanonicalSymbol(id)
}

// barCode maps a canonical interval to the OKX bar code.
func barCode(interval string) (string, error) {
	if _, err := model.NormalizeInterval(interval); err != nil {
		return "", err
	}
	table := map[string]string{
		"1s": "1s", "5s": "5s", "15s": "15s", "30s": "30s",
		"1m": "1m", "3m": "3m", "5m": "5m", "15m": "15m", "30m": "30m",
		"1h": "1H", "2h": "2H", "4h": "4H", "6h": "6H", "12h": "12H",
		"1d": "1D", "1w": "1W",
	}
	code, ok := table[interval]
	if !ok {
		return "", fmt.Errorf("okx: interval %q is not supported", interval)
	}
	return code, nil
}

// levels converts OKX [price, size, ...] rows into book levels.
func levels(rows [][]string) []model.Level {
	levels := make([]model.Level, 0, len(rows))
	for _, row := range rows {
		if len(row) < 2 {
			continue
		}
		levels = append(levels, model.Level{Price: row[0], Quantity: row[1]})
	}
	return levels
}

// compareDecimals compares two non negative decimal strings without floats.
func compareDecimals(a, b string) int {
	return strings.Compare(normalizeDecimal(a), normalizeDecimal(b))
}

// normalizeDecimal pads the integer and fraction parts to a fixed width,
// so a plain string compare orders decimals correctly.
func normalizeDecimal(value string) string {
	value = strings.TrimSpace(value)
	intPart, fracPart, _ := strings.Cut(value, ".")
	intPart = strings.TrimLeft(intPart, "0")
	if intPart == "" {
		intPart = "0"
	}
	fracPart = strings.TrimRight(fracPart, "0")
	for len(intPart) < 20 {
		intPart = "0" + intPart
	}
	for len(fracPart) < 18 {
		fracPart += "0"
	}
	return intPart + "." + fracPart
}

// matches reports whether symbol is in the list; an empty list matches all.
func matches(symbols []string, symbol string) bool {
	if len(symbols) == 0 {
		return true
	}
	for _, item := range symbols {
		if item == symbol {
			return true
		}
	}
	return false
}

// parseInt64 parses a decimal integer and ignores errors, returning 0.
func parseInt64(raw string) int64 {
	value, _ := strconv.ParseInt(strings.TrimSpace(raw), 10, 64)
	return value
}

// millis converts epoch milliseconds to UTC time.
func millis(ms int64) time.Time {
	if ms <= 0 {
		return time.Time{}
	}
	return time.UnixMilli(ms).UTC()
}
