export const SPOT_OPEN_ORDER_TABLE_COLUMNS = [
  { name: "market", uid: "market" },
  { name: "createdAt", uid: "createdAt" },
  {
    name: "type",
    uid: "type",
    dropdown: true,
    itemsList: ["LIMIT", "MARKET", "STOP-LIMIT", "STOP-MARKET", "OCO", "ALL"],
    defaultValue: "ALL",
  },
  {
    name: "side",
    uid: "side",
    dropdown: true,
    itemsList: ["BUY", "SELL", "ALL"],
    defaultValue: "ALL",
  },
  { name: "price", uid: "price" },
  { name: "quantity", uid: "quantity" },
  { name: "total", uid: "total" },
  { name: "hasTpsl", uid: "hasTpsl" },
  { name: "filledPercentage", uid: "filledPercentage" },
  { name: "stop", uid: "stop" },
  { name: "action", uid: "action" },
];

export const SPOT_ORDER_HISTORY_TABLE_COLUMNS = [
  { name: "market", uid: "market" },
  { name: "createdAt", uid: "createdAt" },
  {
    name: "type",
    uid: "type",
    dropdown: true,
    itemsList: ["LIMIT", "MARKET", "STOP-LIMIT", "STOP-MARKET", "OCO", "ALL"],
    defaultValue: "ALL",
  },
  {
    name: "side",
    uid: "side",
    dropdown: true,
    itemsList: ["BUY", "SELL", "ALL"],
    defaultValue: "ALL",
  },
  { name: "price", uid: "price" },
  { name: "quantity", uid: "quantity" },
  { name: "total", uid: "total" },
  { name: "hasTpsl", uid: "hasTpsl" },
  { name: "filledPercentage", uid: "filledPercentage" },
  { name: "stop", uid: "stop" },
  {
    name: "status",
    uid: "status",
    dropdown: true,
    itemsList: ["OPEN", "FILLED", "PARTIALLY_CANCELED", "ALL"],
    defaultValue: "ALL",
  },
];

export const SPOT_TRADE_HISTORY_TABLE_COLUMNS = [
  { name: "market", uid: "market" },
  { name: "createdAt", uid: "createdAt" },
  {
    name: "side",
    uid: "side",
    dropdown: true,
    itemsList: ["BUY", "SELL", "ALL"],
    defaultValue: "ALL",
  },
  { name: "price", uid: "price" },
  { name: "quantity", uid: "quantity" },
  { name: "total", uid: "total" },
  {
    name: "role",
    uid: "role",
    dropdown: true,
    itemsList: ["TAKER", "MAKER", "ALL"],
    defaultValue: "ALL",
  },
  { name: "fee", uid: "fee" },
];

export const SPOT_NETWORK_TABLE_COLUMNS = [
  { name: "networktype", uid: "symbol" },
  { name: "depositStatus", uid: "depositable" },
  { name: "withdrawalStatus", uid: "withdrawable" },
];

export const CONVERT_HISTORY_TABLE_COLUMNS = [
  { name: "time", uid: "createdAt" },
  { name: "consumeAmount", uid: "consumeAmount" },
  { name: "receivedAmount", uid: "receivedAmount" },
  { name: "rate", uid: "rate" },
  { name: "orderId", uid: "id" },
  { name: "status", uid: "status" },
];

export const DEPOSIT_TABLE_COLUMNS = [
  { name: "currency", uid: "symbol" },
  { name: "time", uid: "createdAt" },
  { name: "amount", uid: "amount" },
  { name: "network", uid: "network" },
  { name: "address", uid: "address" },
  { name: "hash", uid: "hash" },
  { name: "status", uid: "status" },
];

export const FIAT_DEPOSIT_TABLE_COLUMNS = [
  { name: "currency", uid: "symbol" },
  { name: "time", uid: "createdAt" },
  { name: "amount", uid: "amount" },
  { name: "iban", uid: "address" },
  { name: "status", uid: "status" },
];

export const WITHDRAW_TABLE_COLUMNS = [
  { name: "currency", uid: "symbol" },
  { name: "time", uid: "createdAt" },
  { name: "amount", uid: "amount" },
  { name: "network", uid: "network" },
  { name: "address", uid: "address" },
  { name: "status", uid: "status" },
  { name: "details", uid: "details" },
];

export const FIAT_WITHDRAW_TABLE_COLUMNS = [
  { name: "currency", uid: "symbol" },
  { name: "time", uid: "createdAt" },
  { name: "amount", uid: "amount" },
  { name: "iban", uid: "address" },
  { name: "status", uid: "status" },
  { name: "details", uid: "details" },
];
