package engine

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
)

// Snapshot is the durable state of the engine. The MVP keeps it in one JSON
// file; a real deployment would use a write-ahead log.
type Snapshot struct {
	Sequence      uint64    `json:"sequence"`
	TradeSequence uint64    `json:"tradeSequence"`
	Orders        []*order  `json:"orders"`
	Results       []*Result `json:"results"`
}

type Store struct {
	path string
}

func NewStore(dir string) (*Store, error) {
	if dir == "" {
		dir = "data"
	}
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, fmt.Errorf("create data dir: %w", err)
	}
	return &Store{path: filepath.Join(dir, "engine.json")}, nil
}

// Load returns an empty snapshot when the file does not exist yet.
func (s *Store) Load() (Snapshot, error) {
	var snapshot Snapshot
	raw, err := os.ReadFile(s.path)
	if errors.Is(err, os.ErrNotExist) {
		return snapshot, nil
	}
	if err != nil {
		return snapshot, err
	}
	if err := json.Unmarshal(raw, &snapshot); err != nil {
		return snapshot, fmt.Errorf("decode snapshot: %w", err)
	}
	return snapshot, nil
}

// Save writes atomically: a crash never leaves a half-written file.
func (s *Store) Save(snapshot Snapshot) error {
	raw, err := json.Marshal(snapshot)
	if err != nil {
		return err
	}
	temp := s.path + ".tmp"
	if err := os.WriteFile(temp, raw, 0o644); err != nil {
		return err
	}
	return os.Rename(temp, s.path)
}
