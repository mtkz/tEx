# market-collector


راهنمای قدم‌به‌قدم استفاده و آدرس‌ها: [`USAGE.md`](USAGE.md)
داده بازار را از Bybit (سوکت زنده) یا OKX و Binance (REST) می‌گیرد، به یک شکل
یکسان (normalized) در PostgreSQL ذخیره می‌کند و همان داده را از طریق WebSocket
به کلاینت می‌دهد.

پیش‌فرض صرافی **Bybit** است. سوییچ با `MC_PROVIDER` یا فلگ `-provider` انجام می‌شود.

## اجرا با Docker

```bash
cp .env.example .env
docker compose up -d --build
docker compose logs -f collector
```

سرویس‌ها:

| سرویس | آدرس |
|---|---|
| PostgreSQL | `127.0.0.1:55432` (کاربر/رمز/دیتابیس: `market`) |
| WebSocket | `ws://127.0.0.1:8090/ws` |
| Health | `http://127.0.0.1:8090/healthz` |

پورت ۵۴۳۲ برای دیتابیس انتخاب شد تا با PostgreSQL محلی که ممکن است روی ۵۴۳۲
باشد تضاد نداشته باشد. برای تغییر: `POSTGRES_PORT=...` در `.env`.

اگر می‌خواهی فقط دیتابیس بالا باشد و برنامه را locally اجرا کنی:

```bash
docker compose up -d postgres
```

## لیست pair ها

فایل `config/pairs.txt` تنها منبع pair هاست. collector فقط همین pair ها را
از صرافی می‌خواهد و بقیه را نادیده می‌گیرد.

```text
# هر خط یک pair
btc/usdt
```

- `btc/usdt`، `btc-usdt` و `BTCUSDT` همه یکی هستند و به شکل `BTCUSDT` ذخیره می‌شوند.
- فایل **هر دور** دوباره خوانده می‌شود؛ pair جدید را اضافه کن، بدون ری‌استارت،
  دور بعدی آن را هم جمع می‌کند.
- اگر فایل خالی یا خراب باشد، لیست قبلی استفاده می‌شود و هشدار در لاگ می‌آید.
- `MC_SYMBOLS` فقط وقتی استفاده می‌شود که `MC_PAIRS_FILE` خالی باشد.

## timeframe ها

```env
MC_CANDLE_INTERVALS=1m,5m,15m,1h
```

collector در هر دور برای همه این timeframe ها کندل می‌گیرد. همه در جدول
`candles` با ستون `interval` ذخیره می‌شوند و `ON CONFLICT` کندل باز را
به‌روزرسانی می‌کند.

## خروجی‌ها (sinks)

```env
MC_SINKS=postgres          # یا jsonl، یا هر دو: jsonl,postgres
```

- `jsonl`: هر رکورد یک خط JSON روی stdout.
- `postgres`: درج در جدول‌های زیر.

## WebSocket

کلاینت به `ws://HOST:8090/ws` وصل می‌شود. دو نوع پیام می‌آید:

```json
{"type":"hello","provider":"bybit","pairs":["BTCUSDT"]}
{"type":"batch","provider":"bybit","fetchedAt":"2026-12-10T18:50:47Z",
 "tickers":[...],"orderBooks":[...],"trades":[...],"candles":[...]}
```

- هر batch یک پیام است. با سوکت زنده، batch ها حدوداً هر ۱۰۰ms می‌آیند و
  trades/orderBooks/tickers زنده‌اند؛ candles از REST هر `MC_POLL` می‌آیند.
- فیلتر pair: `ws://HOST:8090/ws?pairs=BTCUSDT,ETHUSDT`
- اگر کلاینت کند باشد و صف پیام‌هایش پر شود، قطع می‌شود؛ کلاینت باید reconnect کند.
- سرور ping می‌فرستد؛ pong ندهد کلاینت قطع می‌شود.

## سوکت زنده Bybit

Bybit adapter یک اتصال WebSocket پایدار به `wss://stream.bybit.com/v5/public/spot`
باز می‌کند و برای هر نماد این topic ها را subscribe می‌کند:

- `publicTrade.<SYMBOL>` — معامله‌های زنده
- `orderbook.<DEPTH>.<SYMBOL>` — snapshot و delta
- `tickers.<SYMBOL>` — last، bid، ask، حجم و turnover ۲۴ ساعته

مسیر داده:

```text
Bybit WS -> decoder -> normalizer -> model.Event -> collector.Live -> PostgreSQL / jsonl
                                                                   -> WebSocket hub -> frontend
```

REST فقط برای کندل، instruments و مقدار اولیه می‌ماند. کلاینت‌ها هیچ‌وقت به Bybit
وصل نمی‌شوند؛ فقط به hub خودمان.

قواعد:

- قیمت و حجم رشته اعشاری می‌مانند؛ float نداریم.
- هر پیام می‌تواند چند معامله داشته باشد؛ همه پردازش می‌شوند.
- trade id تکراری (زنده یا recovery) یک بار منتشر و یک بار ذخیره می‌شود
  (`ON CONFLICT (provider, symbol, trade_id)`).
- دفتر سفارش: اول snapshot، بعد delta با `u == u_prev + 1`. اگر `u` بپرد،
  دفتر invalid می‌شود، `order book sequence gap` لاگ می‌شود و دوباره subscribe می‌کنیم.
- سطح با حجم صفر حذف می‌شود؛ bids نزولی و asks صعودی مرتب می‌شوند.
- فقط دفتر کامل منتشر می‌شود؛ هیچ delta خامی به عنوان snapshot ذخیره نمی‌شود.

### reconnect و recovery

- قطع اتصال → exponential backoff (`MC_BYBIT_RECONNECT_MIN` تا `MC_BYBIT_RECONNECT_MAX`)
  با jitter تا ۲۵٪. اتصال پایدار بیشتر از یک دقیقه، backoff را ریست می‌کند.
- ping هر `MC_BYBIT_PING_INTERVAL`؛ اگر سه دوره هیچ پیامی نرسد اتصال کهنه شمرده و بسته می‌شود.
- بعد از reconnect: subscribe دوباره، همه دفترها invalid، انتظار snapshot تازه،
  و recovery معامله‌های از دست رفته از REST (`/v5/market/recent-trade`، حداکثر ۶۰).
- اگر فاصله بیشتر از پنجره REST باشد، `trade gap exceeds the REST recovery window`
  لاگ می‌شود و شمارنده `gaps` بالا می‌رود. داده ناقص، کامل جا زده نمی‌شود.

### سلامت (health)

```bash
curl http://127.0.0.1:8090/healthz
```

```json
{"status":"ok","provider":"bybit","connected":true,"stale":false,
 "last_message_at":"2026-12-11T00:00:00Z","subscribed_symbols":["BTCUSDT","ETHUSDT"],
 "reconnects":0,"messages":1200,"trades":340,"gaps":0}
```

`stale` یعنی از آخرین پیام بیشتر از `MC_BYBIT_STALE_AFTER` گذشته است. وضعیت
`degraded` وقتی است که اتصال قطع یا داده کهنه باشد.

### فشار و صف (backpressure)

خواننده سوکت روی دیتابیس منتظر نمی‌ماند. بین خواننده و نویسنده یک صف محدود
(۶۴ batch) است. اگر صف پر شود، batch ثبت‌نشده با لاگ خطا و شمارنده گم می‌شود
(نه بی‌صدا). دفتر سفارش هر ۱۰۰ms به کلاینت‌ها می‌رود، اما فقط هر
`MC_BOOK_SNAPSHOT` یک نمونه در دیتابیس ذخیره می‌شود.

### محدودیت‌ها

- فقط Spot؛ Linear، Inverse و Options پشتیبانی نمی‌شوند.
- کندل فقط از REST می‌آید؛ کندل زنده از معامله‌ها ساخته نمی‌شود.
- Redis نداریم: آخرین دفتر در حافظه یک نمونه است و برای این مقیاس کافی است.
- تغییر `pairs.txt` در حالت زنده با reconnect بعدی اعمال می‌شود، نه فوری.

## Normalization

همه adapter ها به یک شکل می‌نویسند:

- نماد: uppercase و بدون جداکننده (`BTCUSDT`).
- timeframe: lowercase (`1m`, `1h`, `1d`).
- قیمت و حجم: رشته اعشاری → ستون `NUMERIC(38,18)`؛ هیچ float ای استفاده نمی‌شود.
- زمان: UTC (`timestamptz`).
- سمت معامله: `buy` یا `sell` (سمت taker).
- دفتر سفارش: بهترین قیمت اول، ستون `jsonb`.

جدول‌ها:

| جدول | کلید یکتا | نکته |
|---|---|---|
| `tickers` | `provider, symbol, ts` | هر دور یک ردیف |
| `candles` | `provider, symbol, interval, open_time` | کندل باز آپدیت می‌شود |
| `trades` | `provider, symbol, trade_id` | تکرار درج نمی‌شود |
| `order_books` | `provider, symbol, ts` | bids/asks به شکل jsonb |

سوییچ صرافی داده قدیمی را پاک نمی‌کند؛ ستون `provider` آن‌ها را جدا نگه می‌دارد.

نمونه کوئری:

```sql
SELECT interval, open_time, close
FROM candles
WHERE symbol = 'BTCUSDT' AND interval = '1h'
ORDER BY open_time DESC
LIMIT 10;

SELECT * FROM trades
WHERE symbol = 'BTCUSDT'
ORDER BY ts DESC
LIMIT 20;
```

## پیکربندی

| متغیر | پیش‌فرض | توضیح |
|---|---|---|
| `MC_PROVIDER` | `bybit` | `bybit`، `okx` یا `binance` |
| `MC_PAIRS_FILE` | خالی | فایل لیست pair |
| `MC_SYMBOLS` | `BTCUSDT,ETHUSDT` | وقتی فایل pair نیست |
| `MC_CANDLE_INTERVALS` | `1m` | لیست timeframe؛ ثانیه‌ای فقط OKX (`1s,5s,15s,30s`) و Binance (`1s`) |
| `MC_SINKS` | `jsonl` | `jsonl`، `postgres` |
| `MC_DATABASE_URL` | خالی | DSN پستگرس |
| `MC_WS_ADDR` | `127.0.0.1:8090` | آدرس WebSocket؛ `off` خاموش می‌کند |
| `MC_POLL` | `5s` | فاصله دورها |
| `MC_DEPTH` | `50` | سطح دفتر سفارش هر طرف |
| `MC_TRADES` | `100` | معامله اخیر هر نماد |
| `MC_CANDLES` | `300` | کندل هر نماد و timeframe |
| `MC_WORKERS` | `4` | درخواست هم‌زمان |
| `MC_HTTP_TIMEOUT` | `20s` | تایم‌اوت HTTP |
| `MC_BYBIT_WS_ENABLED` | `true` | سوکت زنده Bybit؛ `false` = فقط REST |
| `MC_BYBIT_WS_URL` | `wss://stream.bybit.com/v5/public/spot` | آدرس سوکت |
| `MC_BYBIT_ORDERBOOK_DEPTH` | `50` | یکی از `1`، `50`، `200` |
| `MC_BYBIT_RECONNECT_MIN` | `1s` | حداقل backoff |
| `MC_BYBIT_RECONNECT_MAX` | `30s` | حداکثر backoff |
| `MC_BYBIT_PING_INTERVAL` | `20s` | ping سوکت |
| `MC_BYBIT_STALE_AFTER` | `30s` | آستانه کهنگی داده |
| `MC_BOOK_SNAPSHOT` | `10s` | فاصله ذخیره نمونه دفتر سفارش |
| `MC_PROXY` | `direct` | `direct`، `http(s)://` یا `socks5://` |

فلگ‌های برنامه: `-provider`، `-pairs-file`، `-symbols`، `-intervals`،
`-sinks`، `-ws-addr`، `-poll`، `-depth`، `-trades`، `-candles`، `-once`.

## ساختار پروژه

```text
cmd/market-collector      نقطه ورود و فلگ‌ها
internal/config           خواندن و اعتبارسنجی env و فایل pair
internal/model            نوع‌های مشترک + Sink + Event/Stream
internal/provider         اینترفیس و رجیستری adapter ها
internal/provider/{bybit,okx,binance}   + bybit/stream.go و bybit/book.go
internal/collector        حلقه جمع‌آوری + خط لوله زنده (live.go)
internal/sink             Multi sink
internal/sink/jsonl       خروجی JSON Lines
internal/sink/postgres    ذخیره‌سازی + schema
internal/stream           Hub و سرور WebSocket + health
config/pairs.txt          لیست pair ها
```

## توسعه

```bash
go test ./...
go vet ./...
go run ./cmd/market-collector -once -sinks jsonl -ws-addr off
```

برای اجرای محلی با پستگرس داکری:

```bash
export MC_DATABASE_URL='postgres://market:market@127.0.0.1:55432/market?sslmode=disable'
go run ./cmd/market-collector -sinks postgres -pairs-file config/pairs.txt
```
