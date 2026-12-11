// Package config reads collector settings from the environment. Other
// packages never touch environment variables directly.
package config

import (
	"fmt"
	"net"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"

	"marketcollector/internal/httpx"
	"marketcollector/internal/model"
)

// Settings is the full collector configuration.
type Settings struct {
	// Provider is the active exchange adapter: bybit, okx or binance.
	Provider string
	// Symbols are canonical spot symbols such as BTCUSDT.
	Symbols []string
	// PairsFile is the pair allowlist file. When it is set it wins over
	// MC_SYMBOLS and the collector reloads it before every cycle, so pairs
	// can be added without a restart.
	PairsFile string
	// Sinks are the output implementations: jsonl and postgres.
	Sinks []string
	// DatabaseURL is the PostgreSQL DSN used by the postgres sink.
	DatabaseURL string
	// WSAddr is the listen address of the WebSocket server; empty disables it.
	WSAddr string
	// CandleIntervals are the candle timeframes collected every cycle.
	CandleIntervals []string
	Poll            time.Duration
	Timeout         time.Duration
	Proxy           string
	Depth           int
	Trades          int
	Candles         int
	Workers         int
	// BaseURLs overrides the REST host of each adapter, keyed by provider name.
	BaseURLs map[string]string
	// Live enables the provider WebSocket feed. When it is true, REST only
	// refreshes candles and market metadata.
	Live bool
	// BybitWSURL is the Bybit public spot WebSocket endpoint.
	BybitWSURL string
	// ReconnectMin and ReconnectMax bound the live reconnect backoff.
	ReconnectMin time.Duration
	ReconnectMax time.Duration
	// PingInterval is the application ping period of the live feed.
	PingInterval time.Duration
	// StaleAfter marks the live feed stale after this much silence.
	StaleAfter time.Duration
	// BookDepth is the live order book depth: 1, 50 or 200 for Bybit spot.
	BookDepth int
	// BookSnapshot is the minimum time between two persisted books per symbol.
	BookSnapshot time.Duration
}

// Load reads the environment and validates the result.
func Load() (Settings, error) {
	s := Settings{
		Provider:    strings.ToLower(text("MC_PROVIDER", "bybit")),
		Sinks:       ParseList(text("MC_SINKS", text("MC_SINK", "jsonl"))),
		DatabaseURL: text("MC_DATABASE_URL", ""),
		WSAddr:      text("MC_WS_ADDR", "127.0.0.1:8090"),
		PairsFile:   text("MC_PAIRS_FILE", ""),
		Proxy:       text("MC_PROXY", proxyFallback()),
		BaseURLs:    defaultBaseURLs(),
		BybitWSURL:  text("MC_BYBIT_WS_URL", "wss://stream.bybit.com/v5/public/spot"),
	}
	if strings.EqualFold(s.WSAddr, "off") {
		s.WSAddr = ""
	}
	var err error
	if s.CandleIntervals, err = ParseIntervals(text("MC_CANDLE_INTERVALS", text("MC_CANDLE_INTERVAL", "1m"))); err != nil {
		return s, err
	}
	if s.PairsFile != "" {
		if s.Symbols, err = LoadPairsFile(s.PairsFile); err != nil {
			return s, err
		}
	} else if s.Symbols, err = ParseSymbols(text("MC_SYMBOLS", "BTCUSDT,ETHUSDT")); err != nil {
		return s, err
	}

	if s.Poll, err = duration("MC_POLL", 5*time.Second); err != nil {
		return s, err
	}
	if s.Timeout, err = duration("MC_HTTP_TIMEOUT", 20*time.Second); err != nil {
		return s, err
	}
	for _, item := range []struct {
		key      string
		dst      *int
		fallback int
	}{
		{"MC_DEPTH", &s.Depth, 50},
		{"MC_BYBIT_ORDERBOOK_DEPTH", &s.BookDepth, 50},
		{"MC_TRADES", &s.Trades, 100},
		{"MC_CANDLES", &s.Candles, 300},
		{"MC_WORKERS", &s.Workers, 4},
	} {
		value, err := strconv.Atoi(text(item.key, strconv.Itoa(item.fallback)))
		if err != nil {
			return s, fmt.Errorf("%s must be an integer", item.key)
		}
		*item.dst = value
	}
	if s.ReconnectMin, err = duration("MC_BYBIT_RECONNECT_MIN", time.Second); err != nil {
		return s, err
	}
	if s.ReconnectMax, err = duration("MC_BYBIT_RECONNECT_MAX", 30*time.Second); err != nil {
		return s, err
	}
	if s.PingInterval, err = duration("MC_BYBIT_PING_INTERVAL", 20*time.Second); err != nil {
		return s, err
	}
	if s.StaleAfter, err = duration("MC_BYBIT_STALE_AFTER", 30*time.Second); err != nil {
		return s, err
	}
	if s.BookSnapshot, err = duration("MC_BOOK_SNAPSHOT", 10*time.Second); err != nil {
		return s, err
	}
	enabled, err := flag("MC_BYBIT_WS_ENABLED", true)
	if err != nil {
		return s, err
	}
	// Only Bybit has a live feed today; other adapters stay on REST polling.
	s.Live = enabled && s.Provider == "bybit"
	return s, s.Validate()
}

// Validate checks every bound the collector relies on.
func (s *Settings) Validate() error {
	if s.Provider == "" || len(s.Sinks) == 0 {
		return fmt.Errorf("provider and at least one sink must be set")
	}
	if len(s.Symbols) == 0 {
		return fmt.Errorf("at least one symbol is required")
	}
	if len(s.CandleIntervals) == 0 {
		return fmt.Errorf("at least one candle interval is required")
	}
	seenSink := make(map[string]bool)
	for _, name := range s.Sinks {
		if seenSink[name] {
			continue
		}
		seenSink[name] = true
		switch name {
		case "jsonl", "stdout", "postgres":
		default:
			return fmt.Errorf("unknown sink %q (supported: jsonl, postgres)", name)
		}
		if name == "postgres" && strings.TrimSpace(s.DatabaseURL) == "" {
			return fmt.Errorf("MC_DATABASE_URL is required when the postgres sink is enabled")
		}
	}
	if s.WSAddr != "" {
		_, port, err := net.SplitHostPort(s.WSAddr)
		if err != nil {
			return fmt.Errorf("MC_WS_ADDR must be host:port, for example :8090: %w", err)
		}
		if value, err := strconv.Atoi(port); err != nil || value < 1 || value > 65535 {
			return fmt.Errorf("MC_WS_ADDR has an invalid port %q", port)
		}
	}
	if s.Poll < time.Second {
		return fmt.Errorf("MC_POLL must be at least 1s")
	}
	if s.Timeout <= 0 {
		return fmt.Errorf("MC_HTTP_TIMEOUT must be positive")
	}
	if s.Live {
		if !strings.HasPrefix(s.BybitWSURL, "ws://") && !strings.HasPrefix(s.BybitWSURL, "wss://") {
			return fmt.Errorf("MC_BYBIT_WS_URL must start with ws:// or wss://")
		}
		switch s.BookDepth {
		case 1, 50, 200:
		default:
			return fmt.Errorf("MC_BYBIT_ORDERBOOK_DEPTH must be 1, 50 or 200 for Bybit spot")
		}
		if s.ReconnectMin < 100*time.Millisecond {
			return fmt.Errorf("MC_BYBIT_RECONNECT_MIN must be at least 100ms")
		}
		if s.ReconnectMax < s.ReconnectMin || s.ReconnectMax > 5*time.Minute {
			return fmt.Errorf("MC_BYBIT_RECONNECT_MAX must be between MC_BYBIT_RECONNECT_MIN and 5m")
		}
		if s.PingInterval < 5*time.Second || s.PingInterval > 5*time.Minute {
			return fmt.Errorf("MC_BYBIT_PING_INTERVAL must be between 5s and 5m")
		}
		if s.StaleAfter < s.PingInterval {
			return fmt.Errorf("MC_BYBIT_STALE_AFTER must be at least MC_BYBIT_PING_INTERVAL")
		}
	}
	if s.Depth < 1 || s.Depth > 1000 {
		return fmt.Errorf("MC_DEPTH must be between 1 and 1000")
	}
	if s.Trades < 1 || s.Trades > 1000 {
		return fmt.Errorf("MC_TRADES must be between 1 and 1000")
	}
	if s.Candles < 1 || s.Candles > 1000 {
		return fmt.Errorf("MC_CANDLES must be between 1 and 1000")
	}
	if s.Workers < 1 || s.Workers > 32 {
		return fmt.Errorf("MC_WORKERS must be between 1 and 32")
	}
	for _, interval := range s.CandleIntervals {
		if _, err := model.NormalizeInterval(interval); err != nil {
			return err
		}
	}
	for i, symbol := range s.Symbols {
		canonical, err := model.CanonicalSymbol(symbol)
		if err != nil {
			return err
		}
		if _, _, err := model.SplitSymbol(canonical); err != nil {
			return err
		}
		s.Symbols[i] = canonical
	}
	if s.Proxy != "" && s.Proxy != httpx.ProxyOff {
		u, err := url.Parse(s.Proxy)
		if err != nil || u.Host == "" {
			return fmt.Errorf("MC_PROXY must be an http, https or socks5 URL, or %s", httpx.ProxyOff)
		}
		switch u.Scheme {
		case "http", "https", "socks5":
		default:
			return fmt.Errorf("MC_PROXY must use http, https or socks5")
		}
	}
	for name, raw := range s.BaseURLs {
		u, err := url.Parse(raw)
		if err != nil || u.Host == "" || (u.Scheme != "http" && u.Scheme != "https") {
			return fmt.Errorf("%s REST URL %q is invalid", name, raw)
		}
	}
	return nil
}

// ParseSymbols splits a comma separated list and returns canonical symbols
// without duplicates.
func ParseSymbols(raw string) ([]string, error) {
	seen := make(map[string]bool)
	var symbols []string
	for _, item := range strings.Split(raw, ",") {
		if strings.TrimSpace(item) == "" {
			continue
		}
		symbol, err := model.CanonicalSymbol(item)
		if err != nil {
			return nil, err
		}
		if _, _, err := model.SplitSymbol(symbol); err != nil {
			return nil, err
		}
		if seen[symbol] {
			continue
		}
		seen[symbol] = true
		symbols = append(symbols, symbol)
	}
	if len(symbols) == 0 {
		return nil, fmt.Errorf("no symbols given")
	}
	return symbols, nil
}

// LoadPairsFile reads the pair allowlist from a text file. Every line holds
// one pair; commas also separate pairs and '#' starts a comment.
func LoadPairsFile(path string) ([]string, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read pair list %s: %w", path, err)
	}
	var items []string
	for _, line := range strings.Split(string(data), "\n") {
		if index := strings.IndexByte(line, '#'); index >= 0 {
			line = line[:index]
		}
		for _, field := range strings.FieldsFunc(line, func(r rune) bool {
			return r == ',' || r == ' ' || r == '\t' || r == '\r'
		}) {
			items = append(items, field)
		}
	}
	if len(items) == 0 {
		return nil, fmt.Errorf("pair list %s is empty", path)
	}
	return ParseSymbols(strings.Join(items, ","))
}

// ParseList lowercases a comma separated list and drops duplicates.
func ParseList(raw string) []string {
	var out []string
	seen := make(map[string]bool)
	for _, item := range strings.Split(raw, ",") {
		item = strings.ToLower(strings.TrimSpace(item))
		if item == "" || seen[item] {
			continue
		}
		seen[item] = true
		out = append(out, item)
	}
	return out
}

// ParseIntervals normalizes a comma separated list of candle intervals.
func ParseIntervals(raw string) ([]string, error) {
	var out []string
	seen := make(map[string]bool)
	for _, item := range strings.Split(raw, ",") {
		if strings.TrimSpace(item) == "" {
			continue
		}
		interval, err := model.NormalizeInterval(item)
		if err != nil {
			return nil, err
		}
		if seen[interval] {
			continue
		}
		seen[interval] = true
		out = append(out, interval)
	}
	if len(out) == 0 {
		return nil, fmt.Errorf("no candle intervals given")
	}
	return out, nil
}

// defaultBaseURLs exposes the public REST hosts of each adapter.
func defaultBaseURLs() map[string]string {
	return map[string]string{
		"bybit":   text("BYBIT_REST_URL", "https://api.bybit.com"),
		"okx":     text("OKX_REST_URL", "https://www.okx.com"),
		"binance": text("BINANCE_REST_URL", "https://api.binance.com"),
	}
}

// proxyFallback prefers an explicit proxy setting in the shell, then direct.
func proxyFallback() string {
	for _, key := range []string{"HTTPS_PROXY", "https_proxy"} {
		if value := strings.TrimSpace(os.Getenv(key)); value != "" {
			return value
		}
	}
	return httpx.ProxyOff
}

// text returns the environment value or a fallback.
func text(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return fallback
}

// flag parses a boolean from the environment.
func flag(key string, fallback bool) (bool, error) {
	switch strings.ToLower(text(key, "")) {
	case "":
		return fallback, nil
	case "1", "true", "yes", "on":
		return true, nil
	case "0", "false", "no", "off":
		return false, nil
	default:
		return false, fmt.Errorf("%s must be true or false", key)
	}
}

// duration parses a positive duration from the environment.
func duration(key string, fallback time.Duration) (time.Duration, error) {
	value, err := time.ParseDuration(text(key, fallback.String()))
	if err != nil || value <= 0 {
		return 0, fmt.Errorf("%s must be a positive duration", key)
	}
	return value, nil
}
