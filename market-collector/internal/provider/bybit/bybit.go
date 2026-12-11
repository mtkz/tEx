// Package bybit adapts the Bybit v5 public market API to the provider contract.
// It is the default adapter.
package bybit

import (
	"context"
	"encoding/json"
	"fmt"
	"net/url"
	"strconv"
	"strings"
	"time"

	"marketcollector/internal/httpx"
	"marketcollector/internal/model"
)

// DefaultBaseURL is the public Bybit REST host.
const DefaultBaseURL = "https://api.bybit.com"

// Provider talks to Bybit spot markets.
type Provider struct {
	client  *httpx.Client
	baseURL string
}

// New builds a Bybit adapter. baseURL lets tests point at a fake server.
func New(client *httpx.Client, baseURL string) *Provider {
	if baseURL == "" {
		baseURL = DefaultBaseURL
	}
	return &Provider{client: client, baseURL: baseURL}
}

// Name returns the adapter name used in config and sinks.
func (p *Provider) Name() string { return "bybit" }

// envelope is the common Bybit v5 response shape.
type envelope struct {
	RetCode int             `json:"retCode"`
	RetMsg  string          `json:"retMsg"`
	Result  json.RawMessage `json:"result"`
	Time    int64           `json:"time"`
}

// call performs one request, checks retCode and decodes result into out.
func (p *Provider) call(ctx context.Context, path string, query url.Values, out any) error {
	target := strings.TrimRight(p.baseURL, "/") + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	var env envelope
	if err := p.client.Get(ctx, target, &env); err != nil {
		return err
	}
	if env.RetCode != 0 {
		return fmt.Errorf("bybit %s: retCode %d: %s", path, env.RetCode, env.RetMsg)
	}
	if len(env.Result) == 0 || string(env.Result) == "null" {
		return fmt.Errorf("bybit %s: empty result", path)
	}
	if err := json.Unmarshal(env.Result, out); err != nil {
		return fmt.Errorf("bybit %s: %w", path, err)
	}
	return nil
}

// Instruments lists spot instruments that are open for trading.
func (p *Provider) Instruments(ctx context.Context) ([]model.Instrument, error) {
	var result struct {
		List []struct {
			Symbol    string `json:"symbol"`
			BaseCoin  string `json:"baseCoin"`
			QuoteCoin string `json:"quoteCoin"`
			Status    string `json:"status"`
		} `json:"list"`
	}
	if err := p.call(ctx, "/v5/market/instruments-info", url.Values{"category": {"spot"}}, &result); err != nil {
		return nil, err
	}
	instruments := make([]model.Instrument, 0, len(result.List))
	for _, item := range result.List {
		if !strings.EqualFold(item.Status, "Trading") {
			continue
		}
		instruments = append(instruments, model.Instrument{
			Symbol: item.Symbol, Base: item.BaseCoin, Quote: item.QuoteCoin, Kind: "spot",
		})
	}
	return instruments, nil
}

// Tickers returns 24 hour summaries, filtered to symbols when the list is not empty.
func (p *Provider) Tickers(ctx context.Context, symbols []string) ([]model.Ticker, error) {
	var result struct {
		List []struct {
			Symbol      string `json:"symbol"`
			LastPrice   string `json:"lastPrice"`
			Bid1Price   string `json:"bid1Price"`
			Ask1Price   string `json:"ask1Price"`
			Volume24h   string `json:"volume24h"`
			Turnover24h string `json:"turnover24h"`
		} `json:"list"`
	}
	if err := p.call(ctx, "/v5/market/tickers", url.Values{"category": {"spot"}}, &result); err != nil {
		return nil, err
	}
	wanted := wantedSet(symbols)
	now := time.Now().UTC()
	tickers := make([]model.Ticker, 0, len(result.List))
	for _, item := range result.List {
		if wanted != nil && !wanted[item.Symbol] {
			continue
		}
		tickers = append(tickers, model.Ticker{
			Symbol: item.Symbol, Last: item.LastPrice, Bid: item.Bid1Price, Ask: item.Ask1Price,
			Volume24h: item.Volume24h, QuoteVolume24h: item.Turnover24h, Time: now,
		})
	}
	return tickers, nil
}

// OrderBook returns the book with the best price first on each side.
func (p *Provider) OrderBook(ctx context.Context, symbol string, depth int) (model.OrderBook, error) {
	var result struct {
		B  [][2]string `json:"b"`
		A  [][2]string `json:"a"`
		Ts int64       `json:"ts"`
	}
	query := url.Values{"category": {"spot"}, "symbol": {symbol}, "limit": {strconv.Itoa(bookLimit(depth))}}
	if err := p.call(ctx, "/v5/market/orderbook", query, &result); err != nil {
		return model.OrderBook{}, err
	}
	book := model.OrderBook{
		Symbol: symbol,
		Time:   millis(result.Ts),
		Bids:   levels2(result.B),
		Asks:   levels2(result.A),
	}
	if len(book.Bids) == 0 && len(book.Asks) == 0 {
		return model.OrderBook{}, fmt.Errorf("bybit order book %s: no levels", symbol)
	}
	return book, nil
}

// Trades returns the most recent public trades, newest first.
func (p *Provider) Trades(ctx context.Context, symbol string, limit int) ([]model.Trade, error) {
	if limit < 1 || limit > 60 {
		limit = 60 // Bybit spot caps recent-trade at 60 rows.
	}
	var result struct {
		List []struct {
			ExecID string `json:"execId"`
			Price  string `json:"price"`
			Size   string `json:"size"`
			Side   string `json:"side"`
			Time   string `json:"time"`
		} `json:"list"`
	}
	query := url.Values{"category": {"spot"}, "symbol": {symbol}, "limit": {strconv.Itoa(limit)}}
	if err := p.call(ctx, "/v5/market/recent-trade", query, &result); err != nil {
		return nil, err
	}
	trades := make([]model.Trade, 0, len(result.List))
	for _, item := range result.List {
		side := model.SideSell
		if strings.EqualFold(item.Side, "Buy") {
			side = model.SideBuy
		}
		ts, err := strconv.ParseInt(item.Time, 10, 64)
		if err != nil {
			return nil, fmt.Errorf("bybit trade %s: bad time %q", item.ExecID, item.Time)
		}
		trades = append(trades, model.Trade{
			ID: item.ExecID, Symbol: symbol, Price: item.Price, Quantity: item.Size,
			Side: side, Time: millis(ts),
		})
	}
	return trades, nil
}

// Candles returns OHLCV bars, oldest first. The last bar is the open one.
func (p *Provider) Candles(ctx context.Context, symbol, interval string, limit int) ([]model.Candle, error) {
	code, err := intervalCode(interval)
	if err != nil {
		return nil, err
	}
	if limit < 1 || limit > 1000 {
		limit = 200
	}
	var result struct {
		List [][]string `json:"list"`
	}
	query := url.Values{
		"category": {"spot"}, "symbol": {symbol},
		"interval": {code}, "limit": {strconv.Itoa(limit)},
	}
	if err := p.call(ctx, "/v5/market/kline", query, &result); err != nil {
		return nil, err
	}
	candles := make([]model.Candle, 0, len(result.List))
	for _, row := range result.List {
		if len(row) < 6 {
			return nil, fmt.Errorf("bybit kline %s: row has %d fields", symbol, len(row))
		}
		start, err := strconv.ParseInt(row[0], 10, 64)
		if err != nil {
			return nil, fmt.Errorf("bybit kline %s: bad start time %q", symbol, row[0])
		}
		candles = append(candles, model.Candle{
			Symbol: symbol, Interval: interval, OpenTime: millis(start),
			Open: row[1], High: row[2], Low: row[3], Close: row[4], Volume: row[5],
			Closed: false,
		})
	}
	// Bybit returns newest first; sinks and charts expect oldest first.
	reverse(candles)
	if len(candles) > 0 {
		candles[len(candles)-1].Closed = false
		for i := 0; i < len(candles)-1; i++ {
			candles[i].Closed = true
		}
	}
	return candles, nil
}

// bookLimit maps a requested depth to a limit Bybit accepts for spot.
func bookLimit(depth int) int {
	switch {
	case depth <= 1:
		return 1
	case depth <= 50:
		return 50
	case depth <= 200:
		return 200
	default:
		return 500
	}
}

// intervalCode maps a canonical interval to the Bybit kline code.
func intervalCode(interval string) (string, error) {
	if _, err := model.NormalizeInterval(interval); err != nil {
		return "", err
	}
	table := map[string]string{
		"1m": "1", "3m": "3", "5m": "5", "15m": "15", "30m": "30",
		"1h": "60", "2h": "120", "4h": "240", "6h": "360", "12h": "720",
		"1d": "D", "1w": "W",
	}
	code, ok := table[interval]
	if !ok {
		return "", fmt.Errorf("bybit: interval %q is not supported", interval)
	}
	return code, nil
}

// levels2 converts [price, size] pairs into book levels.
func levels2(rows [][2]string) []model.Level {
	levels := make([]model.Level, 0, len(rows))
	for _, row := range rows {
		levels = append(levels, model.Level{Price: row[0], Quantity: row[1]})
	}
	return levels
}

// reverse turns a newest-first slice into oldest-first.
func reverse[T any](items []T) {
	for i, j := 0, len(items)-1; i < j; i, j = i+1, j-1 {
		items[i], items[j] = items[j], items[i]
	}
}

// millis converts epoch milliseconds to UTC time.
func millis(ms int64) time.Time {
	if ms <= 0 {
		return time.Time{}
	}
	return time.UnixMilli(ms).UTC()
}

// wantedSet builds a filter set; nil means "no filter".
func wantedSet(symbols []string) map[string]bool {
	if len(symbols) == 0 {
		return nil
	}
	set := make(map[string]bool, len(symbols))
	for _, symbol := range symbols {
		set[symbol] = true
	}
	return set
}
