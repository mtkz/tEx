// matching-engine is the internal tEx order matching service. It never calls
// external exchanges; only commands from the trading service reach it.
package main

import (
	"context"
	"errors"
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	"tex/matching-engine/internal/api"
	"tex/matching-engine/internal/engine"
)

func main() {
	if err := run(); err != nil {
		slog.Error("matching-engine failed", "error", err)
		os.Exit(1)
	}
}

func run() error {
	logger := slog.New(slog.NewTextHandler(os.Stderr, &slog.HandlerOptions{Level: slog.LevelInfo}))

	var (
		addr  = text("ENGINE_ADDR", ":8091")
		dir   = text("ENGINE_DATA_DIR", "./data")
		token = text("INTERNAL_TOKEN", "tex-development-only-internal-token")
	)

	store, err := engine.NewStore(dir)
	if err != nil {
		return err
	}
	eng := engine.New(store)
	snapshot, err := store.Load()
	if err != nil {
		return err
	}
	eng.Restore(snapshot)
	if len(snapshot.Orders) > 0 {
		logger.Info("order book restored", "orders", len(snapshot.Orders), "sequence", snapshot.Sequence)
	}

	server, err := api.NewServer(addr, eng, token, logger)
	if err != nil {
		return err
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	err = server.Serve(ctx)
	if errors.Is(err, context.Canceled) {
		return nil
	}
	return err
}

func text(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
