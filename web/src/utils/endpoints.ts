import { OAuthProviderT } from "@/queries/oAuth/useOAuthQuery";

const baseUrl = process.env.NEXT_PUBLIC_API_ENDPOINT_URL;

type EmailEndpointT = "create" | "send-code" | "verify";
type PhoneEndpointT = "create" | "send-code" | "verify";
type ChangePasswordEndpointT = "check" | "send-code" | "verify";
type OAuthEndpointT = "check" | "send-code" | "verify";
type WithdrawEndpointT = "check" | "send-code" | "verify";

// wsUrl: `ws://api.anytrade.io/market/ws`,

export const endpoints = {
  wsUrl: `wss://api.anytrade.io/market/ws`,
  tvHistory: `${baseUrl}/market/v1/charts/klines`,
  userInfo: `${baseUrl}/auth/v1/users/info`,
  profile: `${baseUrl}/auth/v1/users/profile`,
  avatar: `${baseUrl}/auth/v1/avatar`,
  usernameCheck: `${baseUrl}/auth/v1/users/username/check`,
  trades: (market: string) => `${baseUrl}/market/v1/trades/${market.toUpperCase()}`,
  deleteOrder: (orderId?: string) =>
    `${baseUrl}/order/v1/users/orders${orderId ? `/${orderId}` : ""}`,
  market: (market: string) => `${baseUrl}/market/v1/markets/${market.toUpperCase()}`,
  orders: `${baseUrl}/order/v1/users/orders`,
  register: (type?: string) =>
    `${baseUrl}/auth/v1/register${type ? `/${type}` : ""}`,
  login: (type?: string) => `${baseUrl}/auth/v1/login${type ? `/${type}` : ""}`,
  resetPass: (type?: string) =>
    `${baseUrl}/auth/v1/reset-pass${type ? `/${type}` : ""}`,
  twoFa: (type?: string) =>
    `${baseUrl}/auth/v1/users/2f${type ? `/${type}` : ""}`,
  unbindTwoFa: (type?: string) =>
    `${baseUrl}/auth/v1/users/2f/unbind${type ? `/${type}` : ""}`,
  email: (type: EmailEndpointT) => `${baseUrl}/auth/v1/users/email/${type}`,
  phone: (type: PhoneEndpointT) => `${baseUrl}/auth/v1/users/phone/${type}`,
  changePassword: (type: ChangePasswordEndpointT) =>
    `${baseUrl}/auth/v1/users/change-password/${type}`,
  balances: `${baseUrl}/asset/v1/users/accounts/spot/balances`,
  order: (orderHistoryType: string) =>
    `${baseUrl}/order/v1/users/${orderHistoryType}`,
  network: (cryptoSymbol: string | undefined) =>
    `${baseUrl}/asset/v1/currencies/${cryptoSymbol?.toUpperCase()}/networks`,
  currencyInfo: (cryptoSymbol: string | undefined) =>
    `${baseUrl}/asset/v1/currencies/${cryptoSymbol?.toUpperCase()}/info`,
  transactions: `${baseUrl}/asset/v1/users/transactions`,
  markets: `${baseUrl}/market/v1/markets`,
  oAuth: (type: OAuthEndpointT | OAuthProviderT) =>
    `${baseUrl}/auth/v1/oauth/${type}`,
  oAuthCallback: (provider: OAuthProviderT) =>
    `${baseUrl}/auth/v1/oauth/${provider}/callback`,
  convertHistory: `${baseUrl}/order/v1/users/converts`,
  publicCurrenciesList: `${baseUrl}/asset/v1/currencies`,
  publicNetworkList: (currencySymbol: string) => `${baseUrl}/asset/v1/currencies/${currencySymbol.toUpperCase()}/networks`,
  depositAddress: `${baseUrl}/asset/v1/users/deposits/addresses`,
  withdrawals: (type?: WithdrawEndpointT) => `${baseUrl}/asset/v1/users/withdrawals${type ? `/${type}` : ''}`,
  deposits: `${baseUrl}/asset/v1/users/deposits`,
  currencies: `${baseUrl}/asset/v1/currencies`,
  withdrawal: (id: string) => `${baseUrl}/asset/v1/users/withdrawals/${id}`,
  convert: (symbol?: string) => `${baseUrl}/order/v1/users/orders/converts${symbol ? `/${symbol.toUpperCase()}` : ''}`,
  convertRate: `${baseUrl}/order/v1/orders/converts/rate`,
  spotTags: `${baseUrl}/asset/v1/tags`,
  marketTickers: `${baseUrl}/market/v1/ticker_24`,
  userInfo2: `${baseUrl}/auth/v2/users/info`,
  userKyc: (type?: 'cards') => `${baseUrl}/auth/v1/users/kyc${type ? `/${type}` : ''}`,
  deleteBankCard: (id: string) => `${baseUrl}/auth/v1/users/kyc/cards/${id}`,
  companyBanks: `${baseUrl}/auth/v1/users/kyc/company/banks`,
  footerData: `${baseUrl}/errors/settings`,
  sessions: `${baseUrl}/auth/v1/users/sessions`,
  allSessions: `${baseUrl}/auth/v1/users/sessions/all`,
  refreshToken: `${baseUrl}/auth/v1/users/sessions`,
  svg24: (markets:string) => `${baseUrl}/market/v1/charts/klines/svg/24h?markets=${markets.toUpperCase()}&strokeWidth=${1}&width=${100}&height=${30}`,
  tickerPerMarket: (market: string) => `${baseUrl}/market/v1/tickers/${market.toUpperCase()}`,
  coinPriceContent: ({symbol, lang = 'fa'}:{symbol:string, lang:string}) => `${baseUrl}/content/v1/wp/${lang.toUpperCase()}/blogs/${symbol.toLowerCase()}`,
  logout: `${baseUrl}/auth/v1/users/sessions/logout`,
  marketQuotes: `${baseUrl}/market/v1/quotes`,
  withdrawAddressValidation: `${baseUrl}/asset/v1/users/withdrawals/address/validation`,
  errors: `${baseUrl}/errors`,
}

