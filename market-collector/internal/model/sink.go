package model

import "context"

// Sink receives one batch per collection cycle.
// The storage phase (PostgreSQL) implements this interface; collectors never
// write to a database directly.
type Sink interface {
	// Write stores or prints the batch. It must not block on a slow consumer
	// for longer than the caller's context allows.
	Write(ctx context.Context, batch Batch) error
	// Close flushes buffered records and releases resources.
	Close() error
}
