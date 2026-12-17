package stream

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"time"
)

// Server is the HTTP server that exposes /ws and /healthz.
type Server struct {
	http   *http.Server
	listen net.Listener
	logger *slog.Logger
}

// NewServer binds addr at once, so a busy port fails before collection starts.
func NewServer(addr string, hub *Hub, logger *slog.Logger) (*Server, error) {
	if logger == nil {
		logger = slog.Default()
	}
	mux := http.NewServeMux()
	registerSwagger(mux)
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(healthBody(hub))
	})
	mux.HandleFunc("/ws", hub.ServeWS)
	// A small read API for services that need the last external price.
	mux.HandleFunc("/api/markets", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"provider":  hub.Provider(),
			"tickers":   hub.MarketSnapshot(),
			"updatedAt": time.Now().UTC(),
		})
	})
	listen, err := net.Listen("tcp", addr)
	if err != nil {
		return nil, fmt.Errorf("listen %s: %w", addr, err)
	}
	return &Server{
		http: &http.Server{
			Handler:           mux,
			ReadHeaderTimeout: 10 * time.Second,
		},
		listen: listen,
		logger: logger,
	}, nil
}

// healthBody reports the server and the live feed state.
func healthBody(hub *Hub) map[string]any {
	body := map[string]any{"status": "ok"}
	if hub == nil {
		return body
	}
	health := hub.Health()
	if health.Provider == "" {
		return body
	}
	body["provider"] = health.Provider
	body["connected"] = health.Connected
	body["last_message_at"] = health.LastMessageAt
	body["subscribed_symbols"] = health.SubscribedSymbols
	body["stale"] = health.Stale
	body["reconnects"] = health.Reconnects
	body["messages"] = health.Messages
	body["trades"] = health.Trades
	body["gaps"] = health.Gaps
	if health.LastError != "" {
		body["last_error"] = health.LastError
	}
	if !health.Connected || health.Stale {
		body["status"] = "degraded"
	}
	return body
}

// Addr returns the bound address, for logs and tests.
func (s *Server) Addr() string { return s.listen.Addr().String() }

// Serve serves until ctx is cancelled, then shuts down gracefully.
func (s *Server) Serve(ctx context.Context) error {
	go func() {
		<-ctx.Done()
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = s.http.Shutdown(shutdownCtx)
	}()
	err := s.http.Serve(s.listen)
	if errors.Is(err, http.ErrServerClosed) {
		return nil
	}
	return err
}
