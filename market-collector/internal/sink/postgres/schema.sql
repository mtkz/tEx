-- Normalized market data. Every adapter writes these tables in the same
-- canonical form: uppercase symbol, lowercase interval, decimal strings stored
-- as NUMERIC and UTC timestamps.

CREATE TABLE IF NOT EXISTS tickers (
    provider         text        NOT NULL,
    symbol           text        NOT NULL,
    ts               timestamptz NOT NULL,
    fetched_at       timestamptz NOT NULL,
    last_price       numeric(38, 18),
    bid_price        numeric(38, 18),
    ask_price        numeric(38, 18),
    volume_24h       numeric(38, 18),
    quote_volume_24h numeric(38, 18),
    PRIMARY KEY (provider, symbol, ts)
);

CREATE INDEX IF NOT EXISTS tickers_symbol_ts_idx ON tickers (symbol, ts DESC);

CREATE TABLE IF NOT EXISTS candles (
    provider   text        NOT NULL,
    symbol     text        NOT NULL,
    interval   text        NOT NULL,
    open_time  timestamptz NOT NULL,
    fetched_at timestamptz NOT NULL,
    open       numeric(38, 18),
    high       numeric(38, 18),
    low        numeric(38, 18),
    close      numeric(38, 18),
    volume     numeric(38, 18),
    closed     boolean     NOT NULL DEFAULT false,
    PRIMARY KEY (provider, symbol, interval, open_time)
);

CREATE INDEX IF NOT EXISTS candles_symbol_interval_open_idx
    ON candles (symbol, interval, open_time DESC);

CREATE TABLE IF NOT EXISTS trades (
    provider   text        NOT NULL,
    symbol     text        NOT NULL,
    trade_id   text        NOT NULL,
    ts         timestamptz NOT NULL,
    fetched_at timestamptz NOT NULL,
    price      numeric(38, 18),
    quantity   numeric(38, 18),
    side       text        NOT NULL CHECK (side IN ('buy', 'sell')),
    PRIMARY KEY (provider, symbol, trade_id)
);

CREATE INDEX IF NOT EXISTS trades_symbol_ts_idx ON trades (symbol, ts DESC);

CREATE TABLE IF NOT EXISTS order_books (
    provider   text        NOT NULL,
    symbol     text        NOT NULL,
    ts         timestamptz NOT NULL,
    fetched_at timestamptz NOT NULL,
    bids       jsonb       NOT NULL DEFAULT '[]',
    asks       jsonb       NOT NULL DEFAULT '[]',
    PRIMARY KEY (provider, symbol, ts)
);

CREATE INDEX IF NOT EXISTS order_books_symbol_ts_idx ON order_books (symbol, ts DESC);
