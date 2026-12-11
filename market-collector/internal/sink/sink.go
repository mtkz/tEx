// Package sink builds the configured output from its name.
package sink

import (
	"context"
	"errors"
	"fmt"
	"io"
	"strings"

	"marketcollector/internal/model"
	"marketcollector/internal/sink/jsonl"
)

// Multi writes one batch to every sink and reports all errors.
type Multi []model.Sink

// Write sends the batch to every sink, even when an earlier sink failed.
func (m Multi) Write(ctx context.Context, batch model.Batch) error {
	var errs []error
	for _, sink := range m {
		if err := sink.Write(ctx, batch); err != nil {
			errs = append(errs, err)
		}
	}
	return errors.Join(errs...)
}

// Close releases every sink and reports all errors.
func (m Multi) Close() error {
	var errs []error
	for _, sink := range m {
		if err := sink.Close(); err != nil {
			errs = append(errs, err)
		}
	}
	return errors.Join(errs...)
}

// Open returns the sink named by name. It is kept for single-sink use.
func Open(name string, w io.Writer) (model.Sink, error) {
	switch strings.ToLower(strings.TrimSpace(name)) {
	case "jsonl", "stdout":
		return jsonl.New(w), nil
	case "postgres":
		return nil, fmt.Errorf("sink %q needs a database URL; build it with postgres.Open", name)
	default:
		return nil, fmt.Errorf("unknown sink %q (supported: jsonl, postgres)", name)
	}
}
