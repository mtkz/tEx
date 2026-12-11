// Package binance adapts the Binance spot public API to the provider contract.
package binance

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

// DefaultBaseURL is the public Binance spot REST host.
const DefaultBaseURL = "https://api.binance.com"

// Provider talks to Binance spot markets.
type Provider struct {
	client  *httpx.Client
	baseURL string
}

// New builds a Binance adapter. baseURL lets tests point at a fake server.
func New(client *httpx.Client, baseURL string) *Provider {
	if baseURL == "" {
		baseURL = DefaultBaseURL
	}
	return &Provider{client: client, baseURL: baseURL}
}

// Name returns the adapter name used in config and sinks.
func (p *Provider) Name() string { return "binance" }

// get performs one request and decodes JSON. Error bodies such as
// {"code":-1121,"msg":"Invalid symbol."} become Go errors.
func (p *Provider) get(ctx context.Context, path string, query url.Values, out any) error {
	target := strings.TrimRight(p.baseURL, "/") + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	body, err := p.client.GetBytes(ctx, target)
	if err != nil {
		return err
	}
	var probe struct {
		Code int    `json:"code"`
		Msg  string `json:"msg"`
	}
	if json.Unmarshal(body, &probe) == nil && probe.Code != 0 && probe.Msg != "" {
		return fmt.Errorf("binance %s: code %d: %s", path, probe.Code, probe.Msg)
	}
	if err := json.Unmarshal(body, out); err != nil {
		return fmt.Errorf("binance %s: %w", path, err)
	}
	return nil
}

// Instruments lists spot instruments that are open for trading.
func (p *Provider) Instruments(ctx context.Context) ([]model.Instrument, error) {
	var result struct {
		Symbols []struct {
			Symbol     string `json:"symbol"`
			BaseAsset  string `json:"baseAsset"`
			QuoteAsset string `json:"quoteAsset"`
			Status     string `json:"status"`
		} `json:"symbols"`
	}
	if err := p.get(ctx, "/api/v3/exchangeInfo", nil, &result); err != nil {
		return nil, err
	}
	instruments := make([]model.Instrument, 0, len(result.Symbols))
	for _, item := range result.Symbols {
		if item.Status != "TRADING" {
			continue
		}
		instruments = append(instruments, model.Instrument{
			Symbol: item.Symbol, Base: item.BaseAsset, Quote: item.QuoteAsset, Kind: "spot",
		})
	}
	return instruments, nil
}

// Tickers returns 24 hour summaries, filtered to symbols when the list is not empty.
func (p *Provider) Tickers(ctx context.Context, symbols []string) ([]model.Ticker, error) {
	rows := make([]struct {
		Symbol      string `json:"symbol"`
		LastPrice   string `json:"lastPrice"`
		BidPrice    string `json:"bidPrice"`
		AskPrice    string `json:"askPrice"`
		Volume      string `json:"volume"`
		QuoteVolume string `json:"quoteVolume"`
		CloseTime   int64  `json:"closeTime"`
	}, 0)
	if err := p.get(ctx, "/api/v3/ticker/24hr", nil, &rows); err != nil {
		return nil, err
	}
	tickers := make([]model.Ticker, 0, len(rows))
	for _, row := range rows {
		if !matches(symbols, row.Symbol) {
			continue
		}
		tickers = append(tickers, model.Ticker{
			Symbol: row.Symbol, Last: row.LastPrice, Bid: row.BidPrice, Ask: row.AskPrice,
			Volume24h: row.Volume, QuoteVolume24h: row.QuoteVolume,
			Time: millis(row.CloseTime),
		})
	}
	return tickers, nil
}

// OrderBook returns the book, best price first on each side.
func (p *Provider) OrderBook(ctx context.Context, symbol string, depth int) (model.OrderBook, error) {
	var result struct {
		LastUpdateID int64       `json:"lastUpdateId"`
		E            int64       `json:"E"`
		Bids         [][2]string `json:"bids"`
		Asks         [][2]string `json:"asks"`
	}
	query := url.Values{"symbol": {symbol}, "limit": {strconv.Itoa(bookLimit(depth))}}
	if err := p.get(ctx, "/api/v3/depth", query, &result); err != nil {
		return model.OrderBook{}, err
	}
	book := model.OrderBook{Symbol: symbol, Time: millis(result.E)}
	for _, row := range result.Bids {
		book.Bids = append(book.Bids, model.Level{Price: row[0], Quantity: row[1]})
	}
	for _, row := range result.Asks {
		book.Asks = append(book.Asks, model.Level{Price: row[0], Quantity: row[1]})
	}
	if len(book.Bids) == 0 && len(book.Asks) == 0 {
		return model.OrderBook{}, fmt.Errorf("binance order book %s: no levels", symbol)
	}
	return book, nil
}

// Trades returns the most recent public trades, newest first.
// Binance marks the maker side; a buyer maker means the taker sold.
func (p *Provider) Trades(ctx context.Context, symbol string, limit int) ([]model.Trade, error) {
	if limit < 1 || limit > 1000 {
		limit = 100
	}
	var rows []struct {
		ID           int64  `json:"id"`
		Price        string `json:"price"`
		Qty          string `json:"qty"`
		Time         int64  `json:"time"`
		IsBuyerMaker bool   `json:"isBuyerMaker"`
	}
	query := url.Values{"symbol": {symbol}, "limit": {strconv.Itoa(limit)}}
	if err := p.get(ctx, "/api/v3/trades", query, &rows); err != nil {
		return nil, err
	}
	trades := make([]model.Trade, 0, len(rows))
	for _, row := range rows {
		side := model.SideBuy
		if row.IsBuyerMaker {
			side = model.SideSell
		}
		trades = append(trades, model.Trade{
			ID: strconv.FormatInt(row.ID, 10), Symbol: symbol,
			Price: row.Price, Quantity: row.Qty, Side: side, Time: millis(row.Time),
		})
	}
	return trades, nil
}

// Candles returns OHLCV bars, oldest first. Binance returns oldest first.
func (p *Provider) Candles(ctx context.Context, symbol, interval string, limit int) ([]model.Candle, error) {
	code, err := intervalCode(interval)
	if err != nil {
		return nil, err
	}
	if limit < 1 || limit > 1000 {
		limit = 200
	}
	var rows [][]any
	query := url.Values{"symbol": {symbol}, "interval": {code}, "limit": {strconv.Itoa(limit)}}
	if err := p.get(ctx, "/api/v3/klines", query, &rows); err != nil {
		return nil, err
	}
	candles := make([]model.Candle, 0, len(rows))
	for i, row := range rows {
		if len(row) < 6 {
			return nil, fmt.Errorf("binance kline %s: row has %d fields", symbol, len(row))
		}
		start, ok := row[0].(float64)
		if !ok {
			return nil, fmt.Errorf("binance kline %s: bad start time", symbol)
		}
		candles = append(candles, model.Candle{
			Symbol: symbol, Interval: interval, OpenTime: millis(int64(start)),
			Open: field(row, 1), High: field(row, 2), Low: field(row, 3),
			Close: field(row, 4), Volume: field(row, 5),
			Closed: i < len(rows)-1,
		})
	}
	return candles, nil
}

// intervalCode maps a canonical interval to the Binance kline code.
// Binance serves only 1s among the seconds bars.
func intervalCode(interval string) (string, error) {
	if _, err := model.NormalizeInterval(interval); err != nil {
		return "", err
	}
	switch interval {
	case "1s", "1m", "3m", "5m", "15m", "30m", "1h", "2h", "4h", "6h", "8h", "12h", "1d", "3d", "1w", "1M":
		return interval, nil
	case "5s", "15s", "30s":
		return "", fmt.Errorf("binance: interval %q is not supported, use 1s", interval)
	default:
		return "", fmt.Errorf("binance: interval %q is not supported", interval)
	}
}

// bookLimit maps a requested depth to a limit Binance accepts.
func bookLimit(depth int) int {
	allowed := []int{5, 10, 20, 50, 100, 200, 500, 1000, 5000}
	for _, limit := range allowed {
		if depth <= limit {
			return limit
		}
	}
	return 5000
}

// field reads a JSON string field from an untyped kline row.
func field(row []any, index int) string {
	if index >= len(row) {
		return ""
	}
	value, _ := row[index].(string)
	return value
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

// millis converts epoch milliseconds to UTC time.
func millis(ms int64) time.Time {
	if ms <= 0 {
		return time.Time{}
	}
	return time.UnixMilli(ms).UTC()
}
