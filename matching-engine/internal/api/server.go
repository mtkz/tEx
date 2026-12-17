// Package api exposes the matching engine over HTTP for the trading service.
package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"tex/matching-engine/internal/engine"
)

type Server struct {
	http   *http.Server
	listen net.Listener
	logger *slog.Logger
}

func NewServer(addr string, eng *engine.Engine, token string, logger *slog.Logger) (*Server, error) {
	if logger == nil {
		logger = slog.Default()
	}
	mux := http.NewServeMux()
	registerSwagger(mux)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, eng.Health())
	})
	mux.HandleFunc("POST /internal/orders", guarded(token, logger, func(w http.ResponseWriter, r *http.Request) {
		var cmd engine.Command
		if err := decode(r, &cmd); err != nil {
			writeError(w, http.StatusBadRequest, "invalid_json", "Request body is not valid JSON")
			return
		}
		result, err := eng.Submit(cmd)
		if err != nil {
			writeEngineError(w, err)
			return
		}
		writeJSON(w, http.StatusOK, result)
	}))
	mux.HandleFunc("POST /internal/orders/{id}/cancel", guarded(token, logger, func(w http.ResponseWriter, r *http.Request) {
		result, err := eng.Cancel(r.PathValue("id"))
		if err != nil {
			writeEngineError(w, err)
			return
		}
		writeJSON(w, http.StatusOK, result)
	}))
	mux.HandleFunc("GET /internal/orders/{id}", guarded(token, logger, func(w http.ResponseWriter, r *http.Request) {
		result, err := eng.GetOrder(r.PathValue("id"))
		if err != nil {
			writeEngineError(w, err)
			return
		}
		writeJSON(w, http.StatusOK, result)
	}))
	mux.HandleFunc("GET /internal/orderbook/{symbol}", guarded(token, logger, func(w http.ResponseWriter, r *http.Request) {
		depth := 20
		if raw := r.URL.Query().Get("depth"); raw != "" {
			if parsed, err := strconv.Atoi(raw); err == nil {
				depth = parsed
			}
		}
		if depth < 1 || depth > 200 {
			depth = 20
		}
		writeJSON(w, http.StatusOK, eng.Book(r.PathValue("symbol"), depth))
	}))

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

func (s *Server) Addr() string { return s.listen.Addr().String() }

func (s *Server) Serve(ctx context.Context) error {
	go func() {
		<-ctx.Done()
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = s.http.Shutdown(shutdownCtx)
	}()
	s.logger.Info("matching engine listening", "addr", s.Addr())
	err := s.http.Serve(s.listen)
	if errors.Is(err, http.ErrServerClosed) {
		return nil
	}
	return err
}

func guarded(token string, logger *slog.Logger, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-Internal-Token") != token {
			writeError(w, http.StatusForbidden, "forbidden", "This endpoint is for internal service calls")
			return
		}
		defer func() {
			if recovered := recover(); recovered != nil {
				logger.Error("panic in handler", "error", recovered)
				writeError(w, http.StatusInternalServerError, "internal_error", "The engine failed to handle the command")
			}
		}()
		next(w, r)
	}
}

func decode(r *http.Request, target any) error {
	decoder := json.NewDecoder(http.MaxBytesReader(nil, r.Body, 1<<20))
	decoder.DisallowUnknownFields()
	return decoder.Decode(target)
}

func writeEngineError(w http.ResponseWriter, err error) {
	var validation *engine.ValidationError
	switch {
	case errors.As(err, &validation):
		writeError(w, http.StatusUnprocessableEntity, "invalid_order", validation.Message)
	case errors.Is(err, engine.ErrNotFound):
		writeError(w, http.StatusNotFound, "not_found", "Order not found")
	default:
		writeError(w, http.StatusInternalServerError, "internal_error", "The engine failed to handle the command")
	}
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, map[string]string{"code": code, "message": strings.TrimSpace(message)})
}
