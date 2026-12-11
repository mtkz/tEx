# راهنمای استفاده از market-collector

این فایل قدم‌به‌قدم می‌گوید پروژه را چطور اجرا کنی، آدرس سرویس‌ها چیست و
چطور pair و timeframe را عوض کنی. توضیح معماری در `README.md` است.

---

## ۱) اجرای سریع

در پوشه پروژه:

```bash
cp .env.example .env      # فقط بار اول
docker compose up -d --build
docker compose ps
docker compose logs -f collector
```

خروجی سالم در لاگ چیزی شبیه این است:

```text
msg="postgres sink ready"
msg="websocket server listening" addr=[::]:8090 path=/ws
msg="market-collector started" provider=bybit symbols=[BTCUSDT] intervals="[1m 5m 15m 1h]"
msg="collected batch" provider=bybit symbols=1 tickers=1 books=1 trades=60 candles=1200
```

یعنی هر دور ۵ ثانیه‌ای، داده یک pair را می‌گیرد و ذخیره می‌کند.

---

## ۲) آدرس سرویس‌ها

| سرویس | آدرس | توضیح |
|---|---|---|
| PostgreSQL | `127.0.0.1:55432` | از روی سیستم خودت |
| PostgreSQL داخل Docker | `postgres:5432` | فقط بین container ها |
| دیتابیس | `market` | نام دیتابیس |
| کاربر / رمز | `market` / `market` | مقدار پیش‌فرض |
| WebSocket | `ws://127.0.0.1:8090/ws` | داده زنده |
| Health check | `http://127.0.0.1:8090/healthz` | باید `{"status":"ok"}` بدهد |

پورت ۵۴۳۲ برای پستگرس انتخاب نشد چون ممکن است روی سیستم تو اشغال باشد.
پورت میزبان `55432` است.

اتصال از سیستم خودت با psql:

```bash
psql "postgres://market:market@127.0.0.1:55432/market?sslmode=disable"
```

یا از داخل Docker:

```bash
docker compose exec postgres psql -U market -d market
```

---

## ۳) pair ها را چطور عوض کنم؟

فایل `config/pairs.txt` را باز کن. هر خط یک pair:

```text
btc/usdt
```

برای اضافه کردن:

```text
btc/usdt
eth/usdt
sol/usdt
```

- `btc/usdt` و `btc-usdt` و `BTCUSDT` هر سه یکی هستند؛ در DB به شکل `BTCUSDT` ذخیره می‌شوند.
- نیازی به ری‌استارت نیست. فایل هر دور خوانده می‌شود. در لاگ می‌بینی:

```text
msg="pair list changed" symbols="[BTCUSDT ETHUSDT]"
```

- اگر فایل را خالی یا خراب کنی، لیست قبلی استفاده می‌شود و هشدار در لاگ می‌آید.
- در Docker این پوشه به شکل read-only مانت شده (`./config:/app/config:ro`).

اگر بدون فایل بخواهی pair بدهی، در `.env`:

```env
MC_PAIRS_FILE=
MC_SYMBOLS=BTCUSDT,ETHUSDT
```

---

## ۴) timeframe ها را چطور عوض کنم؟

در `.env`:

```env
MC_CANDLE_INTERVALS=1m,5m,15m,1h,4h,1d
```

مقادیر مجاز: `1s,5s,15s,30s` و `1m,3m,5m,15m,30m,1h,2h,4h,6h,12h,1d,1w`.

هر صرافی همه timeframe ها را نمی‌دهد:

| صرافی | timeframe ثانیه‌ای |
|---|---|
| OKX | `1s,5s,15s,30s` |
| Binance | فقط `1s` |
| Bybit | هیچ‌کدام |

پس برای `5s` باید صرافی را `okx` بگذاری:

```env
MC_PROVIDER=okx
MC_CANDLE_INTERVALS=5s
MC_POLL=2s
```

`MC_POLL` باید کمتر از طول کندل باشد، وگرنه بعضی کندل‌ها از دست می‌روند.

بعد از تغییر `.env` container را دوباره بساز:

```bash
docker compose up -d
```

هر timeframe جداگانه در جدول `candles` با ستون `interval` ذخیره می‌شود.

---

## ۵) صرافی را چطور عوض کنم؟

در `.env`:

```env
MC_PROVIDER=bybit     # یا okx یا binance
```

بعد:

```bash
docker compose up -d
```

- پیش‌فرض `bybit` است.
- داده صرافی قبلی پاک نمی‌شود. ستون `provider` آن‌ها را جدا نگه می‌دارد.
- فقط pair هایی گرفته می‌شود که در `config/pairs.txt` هستند.

---

## ۶) اتصال به WebSocket

### با wscat (Node.js)

```bash
npx wscat -c "ws://127.0.0.1:8090/ws"
```

فقط یک pair:

```bash
npx wscat -c "ws://127.0.0.1:8090/ws?pairs=BTCUSDT"
```

### با JavaScript در مرورگر

```js
const ws = new WebSocket("ws://127.0.0.1:8090/ws?pairs=BTCUSDT");

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.type === "hello") {
    console.log("provider:", msg.provider, "pairs:", msg.pairs);
    return;
  }
  console.log(msg.type, msg.tickers, msg.candles?.length);
};
```

### شکل پیام‌ها

اولین پیام بعد از اتصال:

```json
{"type":"hello","provider":"bybit","pairs":["BTCUSDT"]}
```

بعد از هر دور collection:

```json
{
  "type": "batch",
  "provider": "bybit",
  "fetchedAt": "2026-12-10T18:50:47Z",
  "tickers": [{"symbol":"BTCUSDT","last":"47462.7","bid":"47462.6","ask":"47462.7","volume24h":"15658.2","quoteVolume24h":"...","time":"..."}],
  "orderBooks": [{"symbol":"BTCUSDT","time":"...","bids":[{"price":"47462.6","quantity":"0.5"}],"asks":[...]}],
  "trades": [{"id":"...","symbol":"BTCUSDT","price":"47462.7","quantity":"0.001","side":"buy","time":"..."}],
  "candles": [{"symbol":"BTCUSDT","interval":"1m","openTime":"...","open":"...","high":"...","low":"...","close":"...","volume":"...","closed":true}]
}
```

نکته‌ها:

- هر دور یک پیام `batch` می‌آید.
- فیلتر pair اختیاری است: `?pairs=BTCUSDT,ETHUSDT`
- اگر کلاینت کند باشد و صفش پر شود، سرور قطعش می‌کند. کلاینت باید reconnect کند.
- سرور ping می‌فرستد؛ کلاینت باید pong بدهد.

---

## ۷) دیدن داده در دیتابیس

```bash
docker compose exec postgres psql -U market -d market
```

جدول‌ها:

```sql
\dt
```

آخرین قیمت‌ها:

```sql
SELECT symbol, last_price, ts
FROM tickers
ORDER BY ts DESC
LIMIT 10;
```

کندل‌های ۱ ساعته:

```sql
SELECT open_time, open, high, low, close, volume
FROM candles
WHERE symbol = 'BTCUSDT' AND interval = '1h'
ORDER BY open_time DESC
LIMIT 10;
```

معامله‌های اخیر:

```sql
SELECT ts, price, quantity, side
FROM trades
WHERE symbol = 'BTCUSDT'
ORDER BY ts DESC
LIMIT 20;
```

شمارش داده به تفکیک:

```sql
SELECT provider, symbol, interval, count(*)
FROM candles
GROUP BY 1, 2, 3
ORDER BY 1, 2, 3;
```

---

## ۸) stop و start

```bash
docker compose stop          # توقف، داده می‌ماند
docker compose start         # شروع دوباره
docker compose down          # حذف container ها، داده volume می‌ماند
docker compose down -v       # هشدار: داده پستگرس هم پاک می‌شود
```

---

## ۹) تغییر پورت‌ها

در `.env`:

```env
POSTGRES_PORT=55432   # پورت روی سیستم خودت
WS_PORT=8090          # پورت WebSocket روی سیستم خودت
```

بعد:

```bash
docker compose up -d
```

پورت داخلی WebSocket همیشه `8090` است؛ فقط پورت بیرونی عوض می‌شود.

---

## ۱۰) اجرای بدون Docker

فقط پستگرس را با Docker بالا بیاور:

```bash
docker compose up -d postgres
```

بعد برنامه را locally اجرا کن:

```bash
export MC_DATABASE_URL='postgres://market:market@127.0.0.1:55432/market?sslmode=disable'
export MC_PAIRS_FILE='./config/pairs.txt'
go run ./cmd/market-collector -sinks postgres
```

یک اسنپ‌شات و خروج:

```bash
go run ./cmd/market-collector -once -sinks jsonl -ws-addr off
```

تست‌ها:

```bash
go test ./...
go vet ./...
```

---

## ۱۱) مشکلات رایج

| مشکل | علت | راه‌حل |
|---|---|---|
| `bind: address already in use` | پورت ۵۵۴۳۲ یا ۸۰۹۰ اشغال است | مقدار `POSTGRES_PORT` یا `WS_PORT` را در `.env` عوض کن |
| `postgres: ping: ...` | دیتابیس آماده نیست یا DSN غلط است | `docker compose logs postgres` را ببین |
| `pair list ... is empty` | فایل pair خالی است | حداقل یک pair اضافه کن |
| داده نمی‌آید | صرافی یا pair پشتیبانی نمی‌شود | لاگ collector و نام pair را بررسی کن |
| WebSocket وصل نمی‌شود | پورت map نشده | `docker compose ps` و `WS_PORT` را بررسی کن |
