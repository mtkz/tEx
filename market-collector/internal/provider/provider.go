// Package provider defines the exchange adapter contract and the registry that
// builds an adapter from configuration.
package provider

import (
	"context"
	"fmt"
	"strings"

	"marketcollector/internal/httpx"
	"marketcollector/internal/model"
	"marketcollector/internal/provider/binance"
	"marketcollector/internal/provider/bybit"
	"marketcollector/internal/provider/okx"
)

// Provider is the contract every exchange adapter implements.
// Every method returns venue data in the shared model, so the collector and
// the sinks never depend on a specific exchange.
type Provider interface {
	// Name returns the adapter name, for example "bybit".
	Name() string
	// Instruments lists the spot instruments open for trading.
	Instruments(ctx context.Context) ([]model.Instrument, error)
	// Tickers returns 24 hour summaries; an empty symbol list means all.
	Tickers(ctx context.Context, symbols []string) ([]model.Ticker, error)
	// OrderBook returns up to depth levels per side, best price first.
	OrderBook(ctx context.Context, symbol string, depth int) (model.OrderBook, error)
	// Trades returns up to limit recent trades, newest first.
	Trades(ctx context.Context, symbol string, limit int) ([]model.Trade, error)
	// Candles returns up to limit bars, oldest first.
	Candles(ctx context.Context, symbol, interval string, limit int) ([]model.Candle, error)
}

// Compile time checks that every adapter satisfies the contract.
var (
	_ model.Streamer = (*bybit.Provider)(nil)
	_ Provider       = (*bybit.Provider)(nil)
	_ Provider       = (*okx.Provider)(nil)
	_ Provider       = (*binance.Provider)(nil)
)

// Names lists the supported adapter names.
func Names() []string { return []string{"bybit", "okx", "binance"} }

// New builds one adapter by name. baseURLs overrides REST hosts per adapter.
func New(name string, client *httpx.Client, baseURLs map[string]string) (Provider, error) {
	switch key := strings.ToLower(strings.TrimSpace(name)); key {
	case "bybit":
		return bybit.New(client, baseURL(baseURLs, "bybit", bybit.DefaultBaseURL)), nil
	case "okx":
		return okx.New(client, baseURL(baseURLs, "okx", okx.DefaultBaseURL)), nil
	case "binance":
		return binance.New(client, baseURL(baseURLs, "binance", binance.DefaultBaseURL)), nil
	default:
		return nil, fmt.Errorf("unknown provider %q (supported: %s)", name, strings.Join(Names(), ", "))
	}
}

// baseURL returns the configured host of a provider or its default.
func baseURL(baseURLs map[string]string, name, fallback string) string {
	if value, ok := baseURLs[name]; ok && value != "" {
		return value
	}
	return fallback
}
