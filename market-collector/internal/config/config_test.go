package config

import (
	"os"
	"path/filepath"
	"testing"
	"time"

	"marketcollector/internal/httpx"
)

// TestLoadDefaults checks the default provider is Bybit and defaults validate.
func TestLoadDefaults(t *testing.T) {
	t.Setenv("MC_PROVIDER", "")
	t.Setenv("MC_SYMBOLS", "")
	t.Setenv("MC_PAIRS_FILE", "")
	t.Setenv("MC_SINKS", "")
	t.Setenv("MC_SINK", "")
	t.Setenv("MC_WS_ADDR", "")
	t.Setenv("MC_PROXY", httpx.ProxyOff)
	settings, err := Load()
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if settings.Provider != "bybit" {
		t.Fatalf("default provider = %q, want bybit", settings.Provider)
	}
	if len(settings.Symbols) != 2 || settings.Symbols[0] != "BTCUSDT" {
		t.Fatalf("unexpected symbols: %v", settings.Symbols)
	}
	if len(settings.Sinks) != 1 || settings.Sinks[0] != "jsonl" {
		t.Fatalf("unexpected sinks: %v", settings.Sinks)
	}
	if len(settings.CandleIntervals) != 1 || settings.CandleIntervals[0] != "1m" {
		t.Fatalf("unexpected intervals: %v", settings.CandleIntervals)
	}
	if settings.Poll != 5*time.Second || settings.WSAddr != "127.0.0.1:8090" {
		t.Fatalf("unexpected defaults: %+v", settings)
	}
}

// TestLoadOverrides checks env overrides and symbol normalization.
func TestLoadOverrides(t *testing.T) {
	t.Setenv("MC_PROVIDER", "OKX")
	t.Setenv("MC_SYMBOLS", "btc/usdt, eth-usdt, BTCUSDT")
	t.Setenv("MC_PAIRS_FILE", "")
	t.Setenv("MC_CANDLE_INTERVALS", "4H,1h,4h")
	t.Setenv("MC_SINKS", "jsonl,postgres")
	t.Setenv("MC_DATABASE_URL", "postgres://x")
	t.Setenv("MC_PROXY", httpx.ProxyOff)
	settings, err := Load()
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if settings.Provider != "okx" {
		t.Fatalf("unexpected provider: %+v", settings)
	}
	if len(settings.CandleIntervals) != 2 || settings.CandleIntervals[0] != "4h" || settings.CandleIntervals[1] != "1h" {
		t.Fatalf("intervals are not normalized: %v", settings.CandleIntervals)
	}
	if len(settings.Sinks) != 2 || settings.Sinks[1] != "postgres" {
		t.Fatalf("unexpected sinks: %v", settings.Sinks)
	}
	if len(settings.Symbols) != 2 || settings.Symbols[0] != "BTCUSDT" || settings.Symbols[1] != "ETHUSDT" {
		t.Fatalf("symbols are not canonical or not deduplicated: %v", settings.Symbols)
	}
}

// TestLoadPairsFile checks comments, slashes and blank lines in the allowlist.
func TestLoadPairsFile(t *testing.T) {
	path := filepath.Join(t.TempDir(), "pairs.txt")
	content := "# only these pairs\nbtc/usdt\n\neth-usdt  # second\n"
	if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
		t.Fatal(err)
	}
	pairs, err := LoadPairsFile(path)
	if err != nil {
		t.Fatalf("LoadPairsFile: %v", err)
	}
	if len(pairs) != 2 || pairs[0] != "BTCUSDT" || pairs[1] != "ETHUSDT" {
		t.Fatalf("unexpected pairs: %v", pairs)
	}
}

// TestInvalidSettings checks that bad values are rejected, not defaulted.
func TestInvalidSettings(t *testing.T) {
	cases := map[string]map[string]string{
		"bad interval":       {"MC_CANDLE_INTERVALS": "7m", "MC_PROXY": httpx.ProxyOff},
		"bad symbol":         {"MC_SYMBOLS": "BTCXYZ", "MC_PROXY": httpx.ProxyOff},
		"bad proxy":          {"MC_PROXY": "ftp://127.0.0.1:1"},
		"bad depth":          {"MC_DEPTH": "0", "MC_PROXY": httpx.ProxyOff},
		"bad sink":           {"MC_SINKS": "kafka", "MC_PROXY": httpx.ProxyOff},
		"postgres no DSN":    {"MC_SINKS": "postgres", "MC_DATABASE_URL": "", "MC_PROXY": httpx.ProxyOff},
		"bad websocket addr": {"MC_WS_ADDR": "8090", "MC_PROXY": httpx.ProxyOff},
	}
	for name, env := range cases {
		t.Run(name, func(t *testing.T) {
			t.Setenv("MC_PROXY", httpx.ProxyOff)
			t.Setenv("MC_PAIRS_FILE", "")
			for key, value := range env {
				t.Setenv(key, value)
			}
			if _, err := Load(); err == nil {
				t.Fatalf("%s must fail", name)
			}
		})
	}
}

// liveEnv prepares a minimal bybit environment for the live feed tests.
func liveEnv(t *testing.T) {
	t.Setenv("MC_PROVIDER", "bybit")
	t.Setenv("MC_SYMBOLS", "BTCUSDT")
	t.Setenv("MC_PAIRS_FILE", "")
	t.Setenv("MC_SINKS", "jsonl")
	t.Setenv("MC_PROXY", httpx.ProxyOff)
}

// TestLoadLiveDefaults checks the live feed settings and their defaults.
func TestLoadLiveDefaults(t *testing.T) {
	liveEnv(t)
	for _, key := range []string{
		"MC_BYBIT_WS_ENABLED", "MC_BYBIT_WS_URL", "MC_BYBIT_ORDERBOOK_DEPTH",
		"MC_BYBIT_RECONNECT_MIN", "MC_BYBIT_RECONNECT_MAX", "MC_BYBIT_PING_INTERVAL",
		"MC_BYBIT_STALE_AFTER", "MC_BOOK_SNAPSHOT",
	} {
		t.Setenv(key, "")
	}
	settings, err := Load()
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if !settings.Live {
		t.Fatal("the bybit live feed must be enabled by default")
	}
	if settings.BybitWSURL != "wss://stream.bybit.com/v5/public/spot" {
		t.Fatalf("url = %q", settings.BybitWSURL)
	}
	if settings.BookDepth != 50 || settings.ReconnectMin != time.Second || settings.ReconnectMax != 30*time.Second {
		t.Fatalf("unexpected live defaults: %+v", settings)
	}
	if settings.PingInterval != 20*time.Second || settings.StaleAfter != 30*time.Second || settings.BookSnapshot != 10*time.Second {
		t.Fatalf("unexpected live durations: %+v", settings)
	}
}

// TestLoadLiveStaysRESTForOtherProviders checks that only Bybit is streamed.
func TestLoadLiveStaysRESTForOtherProviders(t *testing.T) {
	liveEnv(t)
	t.Setenv("MC_PROVIDER", "okx")
	settings, err := Load()
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if settings.Live {
		t.Fatal("okx must stay on REST polling")
	}
}

// TestLoadLiveRejectsBadSettings checks every bound of the live feed.
func TestLoadLiveRejectsBadSettings(t *testing.T) {
	cases := []struct {
		name  string
		key   string
		value string
	}{
		{"disabled value", "MC_BYBIT_WS_ENABLED", "maybe"},
		{"bad url", "MC_BYBIT_WS_URL", "https://stream.bybit.com"},
		{"bad depth", "MC_BYBIT_ORDERBOOK_DEPTH", "10"},
		{"fast reconnect", "MC_BYBIT_RECONNECT_MIN", "10ms"},
		{"inverted backoff", "MC_BYBIT_RECONNECT_MAX", "1ms"},
		{"short ping", "MC_BYBIT_PING_INTERVAL", "1s"},
		{"short stale window", "MC_BYBIT_PING_INTERVAL", "60s"},
	}
	for _, item := range cases {
		t.Run(item.name, func(t *testing.T) {
			liveEnv(t)
			t.Setenv("MC_BYBIT_WS_ENABLED", "true")
			t.Setenv("MC_BYBIT_WS_URL", "")
			t.Setenv("MC_BYBIT_ORDERBOOK_DEPTH", "")
			t.Setenv("MC_BYBIT_RECONNECT_MIN", "")
			t.Setenv("MC_BYBIT_RECONNECT_MAX", "")
			t.Setenv("MC_BYBIT_PING_INTERVAL", "")
			t.Setenv("MC_BYBIT_STALE_AFTER", "")
			t.Setenv(item.key, item.value)
			if _, err := Load(); err == nil {
				t.Fatalf("%s=%s was accepted", item.key, item.value)
			}
		})
	}
}

// TestLoadLiveCanBeDisabled checks the REST-only fallback.
func TestLoadLiveCanBeDisabled(t *testing.T) {
	liveEnv(t)
	t.Setenv("MC_BYBIT_WS_ENABLED", "false")
	settings, err := Load()
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if settings.Live {
		t.Fatal("the live feed must be off")
	}
}
