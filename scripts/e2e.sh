#!/usr/bin/env bash
# End-to-end check of the tEx MVP against running services.
# Usage: scripts/e2e.sh   (services on 8081..8084 and 8091)
set -euo pipefail

IDENTITY=${IDENTITY:-http://127.0.0.1:8081}
USER=${USER_API:-http://127.0.0.1:8082}
WALLET=${WALLET:-http://127.0.0.1:8083}
TRADING=${TRADING:-http://127.0.0.1:8084}
STAMP=$(date +%s)
PASSWORD='StrongPassword123!'
FAILED=0

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
ok() { printf '  \033[32mok\033[0m %s\n' "$*"; }
fail() { printf '  \033[31mFAIL\033[0m %s\n' "$*"; FAILED=1; }
check() { if [ "$2" = "$3" ]; then ok "$1 = $3"; else fail "$1: expected $2, got $3"; fi; }

post() { curl -sS -X POST "$1" -H 'Content-Type: application/json' ${3:+-H "Authorization: Bearer $3"} -d "$2"; }
get() { curl -sS "$1" ${2:+-H "Authorization: Bearer $2"}; }
code() { curl -sS -o /tmp/tex-e2e-body -w '%{http_code}' "$@"; }

say "Health"
for url in "$IDENTITY/healthz" "$USER/healthz" "$WALLET/healthz" "$TRADING/healthz" "http://127.0.0.1:8091/healthz"; do
  check "$url" "ok" "$(get "$url" | jq -r .status)"
done

say "Registration and login"
EMAIL_A="alice-$STAMP@example.com"
EMAIL_B="bob-$STAMP@example.com"
SESSION_A=$(post "$IDENTITY/api/v1/auth/register" "{\"email\":\"$EMAIL_A\",\"password\":\"$PASSWORD\",\"confirmPassword\":\"$PASSWORD\"}")
TOKEN_A=$(echo "$SESSION_A" | jq -r .accessToken)
check "register A" "$EMAIL_A" "$(echo "$SESSION_A" | jq -r .user.email)"
[ ${#TOKEN_A} -gt 20 ] && ok "access token issued" || fail "no access token"

SESSION_B=$(post "$IDENTITY/api/v1/auth/register" "{\"email\":\"$EMAIL_B\",\"password\":\"$PASSWORD\",\"confirmPassword\":\"$PASSWORD\"}")
TOKEN_B=$(echo "$SESSION_B" | jq -r .accessToken)
check "register B" "$EMAIL_B" "$(echo "$SESSION_B" | jq -r .user.email)"

STATUS=$(code -X POST "$IDENTITY/api/v1/auth/register" -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL_A\",\"password\":\"$PASSWORD\",\"confirmPassword\":\"$PASSWORD\"}")
check "duplicate email is refused" "400" "$STATUS"
STATUS=$(code -X POST "$IDENTITY/api/v1/auth/register" -H 'Content-Type: application/json' -d "{\"email\":\"weak-$STAMP@example.com\",\"password\":\"short\",\"confirmPassword\":\"short\"}")
check "weak password is refused" "400" "$STATUS"
STATUS=$(code -X POST "$IDENTITY/api/v1/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL_A\",\"password\":\"not-the-password\"}")
check "wrong password is refused" "401" "$STATUS"
STATUS=$(code "$IDENTITY/api/v1/auth/me")
check "protected endpoint needs a token" "401" "$STATUS"
check "me returns the user" "$EMAIL_A" "$(get "$IDENTITY/api/v1/auth/me" "$TOKEN_A" | jq -r .email)"
LOGIN=$(post "$IDENTITY/api/v1/auth/login" "{\"email\":\"$EMAIL_A\",\"password\":\"$PASSWORD\"}")
check "login works" "$EMAIL_A" "$(echo "$LOGIN" | jq -r .user.email)"

say "User profile"
PROFILE=$(get "$USER/api/v1/users/me" "$TOKEN_A")
check "profile email" "$EMAIL_A" "$(echo "$PROFILE" | jq -r .email)"
UPDATED=$(curl -sS -X PUT "$USER/api/v1/users/me" -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN_A" -d '{"displayName":"Alice Trader","country":"DE"}')
check "profile update" "Alice Trader|DE" "$(echo "$UPDATED" | jq -r '.displayName + "|" + .country')"

say "Demo balances"
BAL_A=$(get "$WALLET/api/v1/wallet/balances" "$TOKEN_A")
check "A USDT" "10000" "$(echo "$BAL_A" | jq -r '.[] | select(.asset=="USDT") | .available')"
check "A BTC" "0.5" "$(echo "$BAL_A" | jq -r '.[] | select(.asset=="BTC") | .available')"
check "A ETH" "5" "$(echo "$BAL_A" | jq -r '.[] | select(.asset=="ETH") | .available')"
BAL_B=$(get "$WALLET/api/v1/wallet/balances" "$TOKEN_B")
check "B BTC" "0.5" "$(echo "$BAL_B" | jq -r '.[] | select(.asset=="BTC") | .available')"

say "Order validation"
STATUS=$(code -X POST "$TRADING/api/v1/orders" -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN_A" -d '{"symbol":"NOPEUSDT","side":"BUY","type":"LIMIT","price":"1","quantity":"1"}')
check "unknown symbol" "422" "$STATUS"
STATUS=$(code -X POST "$TRADING/api/v1/orders" -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN_A" -d '{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","price":"100000.123","quantity":"0.001"}')
check "price precision" "422" "$STATUS"
STATUS=$(code -X POST "$TRADING/api/v1/orders" -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN_A" -d '{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","price":"100000","quantity":"0.0000001"}')
check "quantity below minimum" "422" "$STATUS"
STATUS=$(code -X POST "$TRADING/api/v1/orders" -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN_A" -d '{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","price":"100000","quantity":"1"}')
check "insufficient balance" "422" "$STATUS"

say "Limit buy rests in the internal book"
BUY_A=$(post "$TRADING/api/v1/orders" '{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","price":"100000","quantity":"0.001"}' "$TOKEN_A")
BUY_A_ID=$(echo "$BUY_A" | jq -r .id)
check "buy status" "OPEN" "$(echo "$BUY_A" | jq -r .status)"
LOCKED=$(get "$WALLET/api/v1/wallet/balances/USDT" "$TOKEN_A" | jq -r .locked)
check "buy reserves quote" "100" "$LOCKED"
BOOK=$(get "$TRADING/api/v1/orderbook/BTCUSDT")
check "internal bid is visible" "100000" "$(echo "$BOOK" | jq -r '.bids[0].price')"
check "internal book is labelled" "tEx internal" "$(echo "$BOOK" | jq -r .source)"

say "Matching"
SELL_B=$(post "$TRADING/api/v1/orders" '{"symbol":"BTCUSDT","side":"SELL","type":"LIMIT","price":"99000","quantity":"0.001"}' "$TOKEN_B")
check "seller fills" "FILLED" "$(echo "$SELL_B" | jq -r .status)"
CHECK_A=$(get "$TRADING/api/v1/orders/$BUY_A_ID" "$TOKEN_A")
check "resting buy fills" "FILLED" "$(echo "$CHECK_A" | jq -r .status)"
check "execution uses maker price" "100000" "$(get "$TRADING/api/v1/trades/my" "$TOKEN_A" | jq -r '.items[0].price')"

sleep 2
BAL_A=$(get "$WALLET/api/v1/wallet/balances" "$TOKEN_A")
check "buyer BTC grows" "0.501" "$(echo "$BAL_A" | jq -r '.[] | select(.asset=="BTC") | .available')"
check "buyer USDT drops" "9900" "$(echo "$BAL_A" | jq -r '.[] | select(.asset=="USDT") | .available')"
check "buyer lock released" "0" "$(echo "$BAL_A" | jq -r '.[] | select(.asset=="USDT") | .locked')"
BAL_B=$(get "$WALLET/api/v1/wallet/balances" "$TOKEN_B")
check "seller BTC drops" "0.499" "$(echo "$BAL_B" | jq -r '.[] | select(.asset=="BTC") | .available')"
check "seller USDT grows" "10100" "$(echo "$BAL_B" | jq -r '.[] | select(.asset=="USDT") | .available')"

say "Partial fill"
SELL2_B=$(post "$TRADING/api/v1/orders" '{"symbol":"BTCUSDT","side":"SELL","type":"LIMIT","price":"105000","quantity":"0.002"}' "$TOKEN_B")
SELL2_ID=$(echo "$SELL2_B" | jq -r .id)
check "large sell rests" "OPEN" "$(echo "$SELL2_B" | jq -r .status)"
BUY2_A=$(post "$TRADING/api/v1/orders" '{"symbol":"BTCUSDT","side":"BUY","type":"LIMIT","price":"105000","quantity":"0.001"}' "$TOKEN_A")
check "small buy fills" "FILLED" "$(echo "$BUY2_A" | jq -r .status)"
CHECK_SELL=$(get "$TRADING/api/v1/orders/$SELL2_ID" "$TOKEN_B")
check "seller partially filled" "PARTIALLY_FILLED|0.001|0.001" "$(echo "$CHECK_SELL" | jq -r '.status + "|" + .filledQuantity + "|" + .remainingQuantity')"

say "Cancel releases funds"
CANCEL_ID=$(echo "$CHECK_SELL" | jq -r .id)
CANCELLED=$(curl -sS -X DELETE "$TRADING/api/v1/orders/$CANCEL_ID" -H "Authorization: Bearer $TOKEN_B")
check "cancel status" "CANCELLED" "$(echo "$CANCELLED" | jq -r .status)"
sleep 1
check "seller BTC lock released" "0" "$(get "$WALLET/api/v1/wallet/balances/BTC" "$TOKEN_B" | jq -r .locked)"
STATUS=$(code -X DELETE "$TRADING/api/v1/orders/$CANCEL_ID" -H "Authorization: Bearer $TOKEN_B")
check "cancel twice is refused" "409" "$STATUS"

say "Market order uses internal liquidity"
post "$TRADING/api/v1/orders" '{"symbol":"BTCUSDT","side":"SELL","type":"LIMIT","price":"80000","quantity":"0.001"}' "$TOKEN_B" >/dev/null
MARKET_BUY=$(post "$TRADING/api/v1/orders" '{"symbol":"BTCUSDT","side":"BUY","type":"MARKET","quantity":"0.001"}' "$TOKEN_A")
check "market buy fills" "FILLED" "$(echo "$MARKET_BUY" | jq -r .status)"
check "market execution price" "80000" "$(get "$TRADING/api/v1/trades/my" "$TOKEN_A" | jq -r '.items[0].price')"

say "Ledger and history"
LEDGER=$(get "$WALLET/api/v1/wallet/ledger?pageSize=50" "$TOKEN_A")
[ "$(echo "$LEDGER" | jq '.total')" -ge 6 ] && ok "ledger has $(echo "$LEDGER" | jq .total) entries" || fail "ledger too small"
check "history contains fills" "FILLED" "$(get "$TRADING/api/v1/orders/history" "$TOKEN_A" | jq -r '[.items[] | select(.status=="FILLED")][0].status')"
MARKETS=$(get "$TRADING/api/v1/markets")
check "markets include BTCUSDT" "BTCUSDT" "$(echo "$MARKETS" | jq -r '[.[] | select(.symbol=="BTCUSDT")][0].symbol')"

say "Refresh token rotation"
EMAIL_C="carol-$STAMP@example.com"
JAR=$(mktemp)
curl -sS -c "$JAR" -X POST "$IDENTITY/api/v1/auth/register" -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL_C\",\"password\":\"$PASSWORD\",\"confirmPassword\":\"$PASSWORD\"}" >/dev/null
OLD_COOKIE=$(awk '$6=="tex_refresh"{print $7}' "$JAR")
FIRST=$(curl -sS -b "$JAR" -c "$JAR" -X POST "$IDENTITY/api/v1/auth/refresh")
[ ${#FIRST} -gt 20 ] && ok "refresh issues a new access token" || fail "refresh failed"
NEW_COOKIE=$(awk '$6=="tex_refresh"{print $7}' "$JAR")
[ "$OLD_COOKIE" != "$NEW_COOKIE" ] && ok "refresh cookie rotated" || fail "refresh cookie did not rotate"
STATUS=$(code -X POST "$IDENTITY/api/v1/auth/refresh" -H "Cookie: tex_refresh=$OLD_COOKIE")
check "reused refresh token is refused" "401" "$STATUS"
rm -f "$JAR"

say "Logout revokes the session"
logout_ok=$(code -X POST "$IDENTITY/api/v1/auth/logout")
check "logout" "204" "$logout_ok"

echo
if [ "$FAILED" -eq 0 ]; then
  printf '\033[32mAll end-to-end checks passed.\033[0m\n'
else
  printf '\033[31mSome end-to-end checks failed.\033[0m\n'
  exit 1
fi
