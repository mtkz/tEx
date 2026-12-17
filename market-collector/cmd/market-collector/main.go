// market-collector reads public market data from one exchange adapter and
// writes it to the configured sinks.
package main

import (
	"context"
	"flag"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"marketcollector/internal/collector"
	"marketcollector/internal/config"
	"marketcollector/internal/httpx"
	"marketcollector/internal/model"
	"marketcollector/internal/provider"
	"marketcollector/internal/sink"
	"marketcollector/internal/sink/jsonl"
	"marketcollector/internal/sink/postgres"
	"marketcollector/internal/stream"
)

func main() {
	if err := run(); err != nil {
		slog.Error("market-collector failed", "error", err)
		os.Exit(1)
	}
}

// run loads config, applies flags, and collects until it is stopped.
func run() error {
	settings, err := config.Load()
	if err != nil {
		return fmt.Errorf("invalid config: %w", err)
	}

	var (
		providerName = flag.String("provider", settings.Provider, "exchange adapter: bybit, okx or binance")
		symbolsFlag  = flag.String("symbols", strings.Join(settings.Symbols, ","), "comma separated symbols, for example BTCUSDT,ETHUSDT")
		pairsFile    = flag.String("pairs-file", settings.PairsFile, "pair allowlist file; reloaded every cycle")
		sinksFlag    = flag.String("sinks", strings.Join(settings.Sinks, ","), "comma separated sinks: jsonl, postgres")
		intervals    = flag.String("intervals", strings.Join(settings.CandleIntervals, ","), "comma separated candle intervals, for example 1m,5m,1h")
		wsAddr       = flag.String("ws-addr", settings.WSAddr, "WebSocket listen address; \"off\" disables it")
		poll         = flag.Duration("poll", settings.Poll, "delay between cycles, at least 1s")
		depth        = flag.Int("depth", settings.Depth, "order book levels per side")
		trades       = flag.Int("trades", settings.Trades, "recent trades per symbol")
		candles      = flag.Int("candles", settings.Candles, "candles per symbol and interval")
		once         = flag.Bool("once", false, "collect one snapshot, write it and exit")
	)
	flag.Parse()

	set := make(map[string]bool)
	flag.Visit(func(f *flag.Flag) { set[f.Name] = true })

	settings.Provider = *providerName
	settings.Poll = *poll
	settings.Depth = *depth
	settings.Trades = *trades
	settings.Candles = *candles
	settings.WSAddr = *wsAddr
	if strings.EqualFold(settings.WSAddr, "off") {
		settings.WSAddr = ""
	}
	if set["sinks"] {
		settings.Sinks = config.ParseList(*sinksFlag)
	}
	if set["intervals"] {
		if settings.CandleIntervals, err = config.ParseIntervals(*intervals); err != nil {
			return err
		}
	}
	if set["pairs-file"] {
		settings.PairsFile = *pairsFile
		if settings.Symbols, err = config.LoadPairsFile(settings.PairsFile); err != nil {
			return err
		}
	} else if set["symbols"] {
		settings.PairsFile = ""
		if settings.Symbols, err = config.ParseSymbols(*symbolsFlag); err != nil {
			return err
		}
	}
	if err := settings.Validate(); err != nil {
		return err
	}

	logger := slog.New(slog.NewTextHandler(os.Stderr, &slog.HandlerOptions{Level: slog.LevelInfo}))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	client, err := httpx.New(settings.Timeout, settings.Proxy)
	if err != nil {
		return err
	}
	adapter, err := provider.New(settings.Provider, client, settings.BaseURLs)
	if err != nil {
		return err
	}

	// pairsFn is the single source of the pair allowlist. The collector calls
	// it every cycle, so editing the file adds or removes pairs live.
	pairsFn := func() ([]string, error) {
		if settings.PairsFile != "" {
			return config.LoadPairsFile(settings.PairsFile)
		}
		return settings.Symbols, nil
	}

	sinks := sink.Multi{}
	for _, name := range settings.Sinks {
		switch name {
		case "jsonl", "stdout":
			sinks = append(sinks, jsonl.New(os.Stdout))
		case "postgres":
			pg, err := postgres.Open(ctx, settings.DatabaseURL)
			if err != nil {
				return err
			}
			sinks = append(sinks, pg)
			logger.Info("postgres sink ready")
		}
	}
	// hub is the WebSocket sink. Clients can ask for extra timeframes at
	// runtime, so a new subscription starts collecting on the next cycle.
	var hub *stream.Hub
	if settings.WSAddr != "" {
		hub = stream.NewHub(logger)
		hub.SetSource(adapter.Name(), func() []string {
			pairs, err := pairsFn()
			if err != nil {
				return settings.Symbols
			}
			return pairs
		}, settings.CandleIntervals)
		server, err := stream.NewServer(settings.WSAddr, hub, logger)
		if err != nil {
			return err
		}
		go func() {
			if err := server.Serve(ctx); err != nil && ctx.Err() == nil {
				logger.Error("websocket server stopped", "error", err)
			}
		}()
		sinks = append(sinks, hub)
		logger.Info("websocket server listening", "addr", server.Addr(), "path", "/ws")
	}
	defer sinks.Close()

	// all is the sink list of the REST path: the persistence sinks plus the hub.
	// The live path writes trade, book and ticker batches to the same sinks,
	// except that books go to the hub at full speed and to the database as
	// samples only.
	all := append(sink.Multi{}, sinks...)
	var liveHub model.Sink
	if hub != nil {
		all = append(all, hub)
		liveHub = hub
	}

	// intervalsFn adds the timeframes a WebSocket client subscribed to.
	intervalsFn := func() ([]string, error) {
		if hub == nil {
			return settings.CandleIntervals, nil
		}
		return mergeIntervals(settings.CandleIntervals, hub.DemandedIntervals()), nil
	}

	worker := collector.New(adapter, all, collector.Options{
		Symbols:         settings.Symbols,
		SymbolsFunc:     pairsFn,
		CandleIntervals: settings.CandleIntervals,
		IntervalsFunc:   intervalsFn,
		Depth:           settings.Depth,
		Trades:          settings.Trades,
		Candles:         settings.Candles,
		Workers:         settings.Workers,
		Poll:            settings.Poll,
	}, logger)

	// The live feed replaces REST for trades, order books and tickers. REST
	// stays responsible for candles, instruments and snapshots.
	var feed model.Stream
	if settings.Live {
		if streamer, ok := adapter.(model.Streamer); ok {
			feed = streamer.Stream(settings.Symbols, model.StreamOptions{
				URL:          settings.BybitWSURL,
				Depth:        settings.BookDepth,
				PingInterval: settings.PingInterval,
				ReconnectMin: settings.ReconnectMin,
				ReconnectMax: settings.ReconnectMax,
				StaleAfter:   settings.StaleAfter,
				BookPublish:  100 * time.Millisecond,
				Recovery:     settings.Trades,
				Logger:       logger,
			})
			if hub != nil {
				hub.SetHealth(feed.Health)
			}
			logger.Info("live feed enabled",
				"provider", adapter.Name(),
				"url", settings.BybitWSURL,
				"depth", settings.BookDepth,
			)
		} else {
			logger.Warn("provider has no live feed; keeping REST polling", "provider", adapter.Name())
		}
	}

	logger.Info("market-collector started",
		"provider", adapter.Name(),
		"symbols", settings.Symbols,
		"intervals", settings.CandleIntervals,
		"sinks", settings.Sinks,
		"poll", settings.Poll.String(),
		"proxy", settings.Proxy,
		"once", *once,
		"live", feed != nil,
	)
	if *once || feed == nil {
		if *once {
			return worker.RunOnce(ctx)
		}
		return worker.Run(ctx)
	}

	live := collector.NewLive(sinks, liveHub, collector.LiveOptions{
		Queue:        64,
		Flush:        100 * time.Millisecond,
		PersistFlush: time.Second,
		MaxBatch:     1000,
		BookSample:   settings.BookSnapshot,
	}, logger)

	// REST keeps candles current while the socket supplies live data.
	go func() {
		if err := worker.RunCandles(ctx); err != nil && ctx.Err() == nil {
			logger.Error("candle polling stopped", "error", err)
		}
	}()
	go func() {
		if err := feed.Run(ctx); err != nil && ctx.Err() == nil {
			logger.Error("live feed stopped", "error", err)
		}
	}()
	return live.Run(ctx, feed)
}

// mergeIntervals returns base followed by the extra items that are not in base.
func mergeIntervals(base, extra []string) []string {
	out := make([]string, 0, len(base)+len(extra))
	seen := make(map[string]bool, len(base)+len(extra))
	for _, list := range [][]string{base, extra} {
		for _, interval := range list {
			if interval == "" || seen[interval] {
				continue
			}
			seen[interval] = true
			out = append(out, interval)
		}
	}
	return out
}
