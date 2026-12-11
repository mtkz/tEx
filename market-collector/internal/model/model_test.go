package model

import (
	"testing"
	"time"
)

// TestCanonicalSymbol checks that common input forms map to one canonical symbol.
func TestCanonicalSymbol(t *testing.T) {
	cases := map[string]string{
		"btc/usdt":   "BTCUSDT",
		"btc-usdt":   "BTCUSDT",
		" btc_usdt ": "BTCUSDT",
		"BTCUSDT":    "BTCUSDT",
	}
	for input, want := range cases {
		got, err := CanonicalSymbol(input)
		if err != nil || got != want {
			t.Fatalf("CanonicalSymbol(%q) = %q, %v; want %q", input, got, err, want)
		}
	}
	if _, err := CanonicalSymbol("  "); err == nil {
		t.Fatal("empty symbol must fail")
	}
}

// TestSplitSymbol checks base and quote detection, including FDUSD before USD.
func TestSplitSymbol(t *testing.T) {
	cases := map[string][2]string{
		"BTCUSDT":  {"BTC", "USDT"},
		"ETHBTC":   {"ETH", "BTC"},
		"BTCFDUSD": {"BTC", "FDUSD"},
		"SOLUSDC":  {"SOL", "USDC"},
	}
	for symbol, want := range cases {
		base, quote, err := SplitSymbol(symbol)
		if err != nil || base != want[0] || quote != want[1] {
			t.Fatalf("SplitSymbol(%q) = %q,%q,%v; want %v", symbol, base, quote, err, want)
		}
	}
	if _, _, err := SplitSymbol("BTCXYZ"); err == nil {
		t.Fatal("unknown quote must fail")
	}
}

// TestIntervals checks interval normalization and durations.
func TestIntervals(t *testing.T) {
	if got, err := NormalizeInterval(" 4H "); err != nil || got != "4h" {
		t.Fatalf("NormalizeInterval = %q, %v", got, err)
	}
	if _, err := NormalizeInterval("7m"); err == nil {
		t.Fatal("unsupported interval must fail")
	}
	if IntervalDuration("1h").Minutes() != 60 {
		t.Fatal("1h must be 60 minutes")
	}
	if got, err := NormalizeInterval("5s"); err != nil || got != "5s" {
		t.Fatalf("NormalizeInterval(5s) = %q, %v", got, err)
	}
	if IntervalDuration("5s") != 5*time.Second {
		t.Fatal("5s must be five seconds")
	}
}
