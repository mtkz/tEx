# tEx — Spot Exchange MVP

tEx is a cryptocurrency spot exchange monorepo. The Go market collector keeps
its original job: it collects external market data (Bybit by default) and
streams it over its own WebSocket. Everything a user trades on inside tEx is
matched by a separate internal Go matching engine and settled by the wallet and
ledger services. The external Bybit book is reference data only.

```
tEx/
  framework/Tex.Framework/     .NET shared framework: JWT auth, Swagger, money helpers, API result helpers
  market-collector/            Go: external market data (preserved, extended)
  matching-engine/             Go: internal price-time matching engine
  services/
    Identity/                  .NET: Domain, Application, Infrastructure, Api + Identity.slnx
    User/                      .NET: Domain, Application, Infrastructure, Api + User.slnx
    Wallet/                    .NET: Domain, Application, Infrastructure, Api + Wallet.slnx
    Trading/                   .NET: Domain, Application, Infrastructure, Api + Trading.slnx
  infrastructure/postgres/init/  creates the separate `market` database
  web/                         React + TypeScript + Vite exchange UI (tEx only)
  tests/Wallet.Tests/          xUnit wallet/ledger invariant tests
  scripts/e2e.sh               end-to-end API test of the running stack
  docker-compose.yml
```

Each backend section is an independent project. The .NET services have their
own solution file (`services/<Name>/<Name>.slnx`) and reference the shared
framework project `framework/Tex.Framework`. The Go services are standalone Go
modules in their own folders. Every backend service serves Swagger UI at
`/swagger` and its OpenAPI document at `/swagger/v1/swagger.json` (Go services:
`/openapi.json`).

## 1. Services

| Service | Stack | Port (host) | Swagger | Database ownership |
| --- | --- | --- | --- | --- |
| identity | .NET 10, EF Core | 8081 | `/swagger` | schema `identity` |
| user | .NET 10, EF Core | 8082 | `/swagger` | schema `usr` |
| wallet | .NET 10, EF Core | 8083 | `/swagger` | schema `wallet` |
| trading | .NET 10, EF Core | 8084 (+ `/ws/account`) | `/swagger` | schema `trading` |
| matching-engine | Go | 8091 | `/swagger` | JSON snapshot on a volume |
| market-collector | Go | 8090 (`/ws`, `/api/*`) | `/swagger` | database `market` |
| postgres | postgres:16 | 55432 | — | all of the above |

Each .NET service owns its schema. No service writes to another service's
tables; they call each other over internal HTTP with `INTERNAL_TOKEN`.

Every .NET service uses the same four projects plus the shared framework:

| Project | Holds | May reference |
| --- | --- | --- |
| `*.Domain` | entities, value rules, ledger entry factory | nothing |
| `*.Application` | use cases, DTOs, repository interfaces, domain exceptions | Domain, Tex.Framework |
| `*.Infrastructure` | EF Core context, mappings, migrations, HTTP clients, workers | Application, Domain, Tex.Framework |
| `*.Api` | minimal endpoints, CORS, auth wiring, Swagger, error mapping | Application, Infrastructure, Tex.Framework |

Dependency direction is one way only: Api -> Application -> Domain. Infrastructure
implements the interfaces that Application declares, and nothing in Application
knows EF Core details, HTTP clients or the API layer.

## 2. API endpoints

### Identity (`/api/v1/auth`)

```
POST /register    email, password, confirmPassword -> user
POST /login       email, password -> accessToken + user, sets refresh cookie
POST /refresh     refresh cookie -> new access token, rotated cookie
POST /logout      revokes the session and clears the cookie
GET  /me          current user (Bearer access token)
```

Access tokens are short-lived JWTs held in memory by the frontend. Refresh
tokens are random 256-bit values, stored hashed, rotated on every use, and
delivered in an HttpOnly `tex_refresh` cookie scoped to `/api/v1/auth`. Reuse of
an already rotated token is rejected and revokes the session.

### User (`/api/v1/users`)

```
GET /me
PUT /me                display name, country, time zone
GET /me/settings
PUT /me/settings       language, theme, notifications
```

### Wallet (`/api/v1/wallet`)

```
GET /balances
GET /balances/{asset}
GET /ledger?page=1&pageSize=25
```

Internal (guarded by `INTERNAL_TOKEN`):

```
POST /internal/orders/{orderId}/reserve   {userId, asset, amount}
POST /internal/orders/{orderId}/release   releases the unused remainder
POST /internal/executions                 buyer/seller debit and credit, idempotent
```

### Trading (`/api/v1`)

```
GET    /markets                     instrument catalog + external ticker snapshot
GET    /orderbook/{symbol}          internal book from the matching engine
POST   /orders                      place a LIMIT or MARKET order
GET    /orders/open                 paginated, filter by symbol
GET    /orders/history              paginated, filter by symbol/status
GET    /orders/{id}
DELETE /orders/{id}                 cancel an open order and release funds
GET    /trades/my                   the caller's executions only
```

`/ws/account` is an authenticated WebSocket. The first frame is
`{"type":"auth","token":"<access token>"}`; the server then sends `ready` and
`order.*`, `trade.executed`, `wallet.balance.updated` events for that user only.

### Matching engine (internal only)

```
POST /internal/orders
POST /internal/orders/{id}/cancel
GET  /internal/orders/{id}
GET  /internal/orderbook/{symbol}?depth=20
GET  /healthz
```

### Market collector (existing contract preserved)

`/ws` keeps its original message types. It now also exposes
`GET /api/markets` with the cached ticker snapshot used by the Markets page.

## 3. Database schema

* `identity.users`, `identity.refresh_tokens` — credentials and hashed refresh tokens.
* `usr.profiles`, `usr.settings` — profile data, created lazily on first read.
* `wallet.balances` — `available`, `locked`, numeric(38,18), check constraints prevent negatives.
* `wallet.ledger_entries` — append-only; every row stores the deltas, the
  resulting available balance, the kind (`demo_credit`, `reserve`, `release`,
  `trade`) and a reference id.
* `wallet.reservations` — one row per order with `remaining`, consumed by executions.
* `wallet.operations` — unique idempotency keys (demo, reserve, release, execution).
* `trading.instruments` — explicit catalog: BTCUSDT, ETHUSDT, ETHBTC with
  precision, min/max quantity, min notional and a trading flag.
* `trading.orders` — statuses `PENDING`, `OPEN`, `PARTIALLY_FILLED`, `FILLED`,
  `CANCELLED`, `REJECTED`; decimal columns and a version counter.
* `trading.executions` — one row per fill, unique per engine execution id.
* `trading.outbox_events` — transactional outbox for submit/cancel commands.
* `market.*` — the collector's own tables (untouched).

Migrations run on startup with a bounded retry while PostgreSQL comes up.

## 4. Authentication flow

1. `POST /auth/register` hashes the password (PBKDF2 via ASP.NET Core Identity's
   `PasswordHasher`), creates the user, and returns the user record.
2. `POST /auth/login` creates a session row, returns a 15-minute access JWT and
   sets the refresh cookie.
3. The frontend keeps the access token in memory only. On reload it calls
   `POST /auth/refresh` (cookie) to get a new access token, so nothing sensitive
   is persisted in `localStorage`.
4. `POST /auth/refresh` rotates the refresh token inside a transaction; a reused
   token is treated as a compromise and the whole session is revoked.
5. `POST /auth/logout` revokes the session and deletes the cookie.
6. Cookie-authenticated endpoints check the `Origin` header against
   `CORS_ORIGINS`; the cookie is `SameSite=Lax`, `HttpOnly`, and `Secure` when
   `COOKIE_SECURE=true`. No CSRF token is needed because the refresh endpoint is
   the only cookie-authenticated state change and it is origin-checked.

## 5. Order submission workflow

```
POST /orders
  validate instrument, side, type, precision, min quantity, min notional
  read the internal book when a MARKET buy needs an estimate
  reserve funds in the wallet (HTTP, idempotent by order id)
  persist the order as PENDING and an outbox row in one DB transaction
  return 202/201 with the PENDING order

OutboxWorker (single writer, DB lease):
  send the command to the matching engine with an idempotency key
  matching result -> persist executions, status, wallet settlement calls
  SettlementWorker settles each execution with the wallet using its execution id
  release the unused reservation once all executions for the order are settled
  publish the account event to the user's socket
```

The order is never marked filled because it was submitted: only engine results
change execution state. Duplicate engine results and duplicate settlement calls
are ignored by idempotency keys in the wallet.

Execution price is the resting (maker) order's price — deterministic and
documented in `matching-engine/internal/engine`. A market order sweeps the
internal book, executes what is available, and cancels the remainder. A market
buy that cannot be estimated from the internal asks is rejected with 422 and no
funds are reserved.

## 6. Matching engine

* Price-time priority: best price first, FIFO inside a price level.
* Buy at `>=` best ask and sell at `<=` best bid match.
* Partial fills update both orders; the maker price is used.
* Cancelled orders leave the book and cannot be filled afterwards.
* Each command carries an idempotency key; replays return the stored result.
* Every accepted command advances a sequence number included in book snapshots.
* The book is persisted as a JSON snapshot in `ENGINE_DATA_DIR` and restored on start.
* 11 Go tests cover priority, partial and full fills, cancels, market remainder,
  idempotency, snapshot restore, determinism and decimal precision.

There is no fake liquidity. A demo account has test balances only; orders match
only against other users' orders.

## 7. Wallet and ledger rules

* Decimal only: .NET `decimal`, PostgreSQL `numeric(38,18)`; no float or double.
* Every balance change writes a ledger entry with the deltas and the balance
  after the change. Ledger rows are never updated or deleted.
* `available + locked` always equals the sum of the ledger deltas.
* A reservation moves funds from available to locked (`-x` available, `+x` locked).
  It is idempotent per order id.
* A release returns the unused part of the reservation and can run only once.
* Settlement debits the buyer's quote and the seller's base from their locked
  balances, and credits the received assets as available.
* An execution can never spend more than the reservation's `remaining`, and it is
  applied once per engine execution id.
* A PostgreSQL advisory lock per user serializes wallet mutations for one user.
* Demo balances (10000 USDT, 0.5 BTC, 5 ETH) exist only when `DEMO_BALANCES=true`.

## 8. Frontend routes

```
/markets            searchable, sortable pair list with live external prices
/trade/:symbol      chart, external Bybit book, recent external trades,
                    tEx internal book, buy/sell forms, open orders, my trades
/wallet             balances (available/locked/total), USDT estimate, ledger
/orders             open orders and order history with cancel
/login  /register   auth forms; protected routes redirect here
```

The external book is labelled "External market order book" and the internal book
"tEx internal order book". They are never merged. Order forms show the real
available balance from the wallet API and the real instrument limits from
`/api/v1/markets`.

## 9. Run it locally

```bash
cp .env.example .env            # optional; defaults work for local dev
docker compose up -d --build    # postgres + all six backend services
```

Health checks:

```bash
curl http://127.0.0.1:8081/healthz
curl http://127.0.0.1:8082/healthz
curl http://127.0.0.1:8083/healthz
curl http://127.0.0.1:8084/healthz
curl http://127.0.0.1:8090/healthz
curl http://127.0.0.1:8091/healthz
```

The frontend is a standalone Vite app and proxies each API family to its
service, so the browser sees one origin:

```bash
cd web
npm install
npm run dev        # http://127.0.0.1:5173
```

Each team can build its section on its own:

```bash
dotnet build services/Wallet/Wallet.slnx
dotnet build services/Trading/Trading.slnx
dotnet build services/Identity/Identity.slnx
dotnet build services/User/User.slnx
(cd matching-engine && go build ./...)
(cd market-collector && go build ./...)
```

Running only PostgreSQL in Docker and the services with `dotnet run` also works;
set `DB_CONNECTION` to `Host=127.0.0.1;Port=55432;Database=tex;Username=tex;Password=tex`
and the same `JWT_KEY` / `INTERNAL_TOKEN` values for every service. The matching
engine needs `INTERNAL_TOKEN`; the collector needs `MC_DATABASE_URL` pointing at
the `market` database.

## 10. Environment variables

| Variable | Used by | Meaning |
| --- | --- | --- |
| `DB_CONNECTION` | .NET services | Npgsql connection string (`tex` database) |
| `JWT_KEY` | all services | HS256 signing key, at least 32 chars |
| `INTERNAL_TOKEN` | wallet, trading, engine | service-to-service shared secret |
| `CORS_ORIGINS` | .NET services | comma-separated allowed browser origins |
| `COOKIE_SECURE` | identity | set true behind HTTPS |
| `DEMO_BALANCES`, `DEMO_USDT`, `DEMO_BTC`, `DEMO_ETH` | wallet | development test funds |
| `WALLET_URL`, `MATCHING_ENGINE_URL`, `MARKET_DATA_URL` | trading | internal service addresses |
| `ENGINE_ADDR`, `ENGINE_DATA_DIR` | matching-engine | listen address, snapshot directory |
| `MC_PROVIDER`, `MC_SINKS`, `MC_DATABASE_URL`, `MC_PAIRS_FILE`, `MC_CANDLE_INTERVALS`, `MC_WS_ADDR`, `MC_BYBIT_WS_ENABLED` | collector | external data settings |
| `VITE_API_BASE_URL`, `VITE_WS_URL`, `VITE_ACCOUNT_WS_URL` | web | optional endpoint overrides (Vite exposes `VITE_*` variables) |

Never commit real credentials. Replace the development `JWT_KEY` and
`INTERNAL_TOKEN` anywhere outside local development.

## 11. Tests

```bash
dotnet test tests/Wallet.Tests                        # 10 wallet/ledger invariant tests
(cd matching-engine && go test ./...)                  # 11 matching engine tests
(cd market-collector && go test ./...)                 # collector tests
dotnet build tEx.slnx
(cd web && npm run build)
./scripts/e2e.sh                                       # end-to-end against the running stack
```

`scripts/e2e.sh` exercises health, registration, duplicate email, weak password,
login, profile, demo balances, validation errors, a limit order with reservation,
a match at the maker price, balances after the trade, a partial fill, cancel with
fund release, a market buy against internal liquidity, ledger entries, order
history, the markets endpoint, refresh token rotation (including reuse rejection)
and logout. It needs `jq` and a running stack on the ports above.

Tests never call Bybit; the collector and matching engine tests use fakes and
deterministic data.

## 12. Known limitations

* Simulated balances only; no deposits, withdrawals or custody.
* No trading fees are charged (the forms show no fee line for that reason).
* 24h change stays empty: the collector ticker does not include a change value.
* ETH is estimated in USDT only when the collector also streams ETHUSDT; the
  default pair list is configurable in `market-collector/config/pairs.txt`.
* One engine instance, one writer per outbox; no horizontal scaling.
* Instruments are seeded by migration; there is no admin UI.
* The collector still stores external data in its own `market` database.
* Docker Compose builds and runs every backend image, but the frontend is served
  by Vite for development.

## 13. Postponed features

Fees and fee tiers, email verification, password reset, 2FA, API keys, admin
panel, real deposits/withdrawals, KYC/AML, order modification, stop orders,
margin/futures, market making, Redis caching, Kafka, Kubernetes and multi-region
deployment are deliberately out of scope for this MVP.

## 14. Security notes

* Passwords are hashed with ASP.NET Core Identity's hasher; plaintext and tokens
  are never logged.
* Access tokens are memory-only; refresh tokens are hashed at rest.
* Every private endpoint derives the user from the JWT subject, never from a
  request body, and `/trades/my` filters by that subject.
* Balances and totals are computed on the server; the frontend cannot set them.
* The account WebSocket authenticates its first frame and only receives that
  user's events.
