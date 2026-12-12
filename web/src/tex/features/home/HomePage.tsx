'use client';
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../shared/api/client";
import type { Market } from "../../shared/api/types";
import { MARKET_WS_URL } from "../../shared/config";
import { fmtVolume } from "../../shared/format";
import { useMarket } from "../../features/markets/useMarket";
import { useAuth } from "../../features/auth/useAuth";
import { useI18n } from "../../shared/i18n";
import { TopMarketsCard } from "./widgets/TopMarketsCard";
import { BottomTicker } from "./widgets/BottomTicker";

const FEATURE_KEYS = [
  { titleKey: "home.feature.internal.title", bodyKey: "home.feature.internal.body", accent: "var(--up)" },
  { titleKey: "home.feature.ledger.title", bodyKey: "home.feature.ledger.body", accent: "var(--accent)" },
  { titleKey: "home.feature.feed.title", bodyKey: "home.feature.feed.body", accent: "var(--warn)" },
  { titleKey: "home.feature.settlement.title", bodyKey: "home.feature.settlement.body", accent: "var(--down)" },
];

export function HomePage() {
  const { status } = useAuth();
  const { t } = useI18n();
  const query = useQuery<Market[]>({ queryKey: ["markets"], queryFn: () => apiFetch<Market[]>("/api/v1/markets"), refetchInterval: 5000 });
  const live = useMarket(MARKET_WS_URL, null);

  const markets = query.data ?? [];
  const totalVolume = useMemo(() => {
    const vol = (m: Market) => Number(live.tickers[m.symbol]?.quoteVolume24h ?? m.quoteVolume24h ?? 0);
    return markets.reduce((sum, m) => sum + vol(m), 0);
  }, [markets, live.tickers]);

  const interval = live.interval || (live.collected[0] ?? "");
  const sparklines = useMemo(() => {
    const result: Record<string, number[]> = {};
    for (const market of markets) {
      const candles = live.candles[`${market.symbol}|${interval}`] ?? [];
      result[market.symbol] = candles.slice(-24).map((candle) => Number(candle.close));
    }
    return result;
  }, [markets, live.candles, interval]);

  return (
    <div className="home pb-12">
      <section className="home-hero">
        <div className="home-hero-glow" aria-hidden="true" />
        <div className="home-hero-content">
          <span className="home-pill">{t("home.pill")}</span>
          <h1 className="home-title">{t("home.title")} <span className="home-title-accent">tEx</span></h1>
          <p className="home-subtitle">{t("home.subtitle")}</p>
          <div className="home-cta">
            {status === "authenticated" ? (
              <>
                <Link className="btn primary home-btn" to="/trade/BTCUSDT">{t("home.startTrading")}</Link>
                <Link className="btn ghost home-btn" to="/markets">{t("home.browseMarkets")}</Link>
              </>
            ) : (
              <>
                <Link className="btn primary home-btn" to="/register">{t("home.createAccount")}</Link>
                <Link className="btn ghost home-btn" to="/login">{t("home.signIn")}</Link>
              </>
            )}
          </div>
          <div className="home-stats">
            <div className="home-stat"><strong>{markets.length || "—"}</strong><span>{t("home.stats.pairs")}</span></div>
            <div className="home-stat"><strong>{totalVolume ? fmtVolume(String(totalVolume)) : "—"}</strong><span>{t("home.stats.volume")}</span></div>
            <div className="home-stat"><strong>{live.status === "open" ? t("common.live") : t("common.connecting")}</strong><span>{t("home.stats.feed")}</span></div>
            <div className="home-stat"><strong>0%</strong><span>{t("home.stats.fees")}</span></div>
          </div>
        </div>
        <TopMarketsCard markets={markets} tickers={live.tickers} sparklines={sparklines} status={live.status} />
      </section>

      <section className="home-features">
        <header className="home-section-head">
          <h2>{t("home.builtLike")}</h2>
          <p className="muted">{t("home.backend")}</p>
        </header>
        <div className="home-feature-grid">
          {FEATURE_KEYS.map((feature) => (
            <div key={feature.titleKey} className="home-feature-card">
              <span className="home-feature-dot" style={{ background: feature.accent }} />
              <h3>{t(feature.titleKey)}</h3>
              <p className="muted">{t(feature.bodyKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-bottom">
        <div className="home-bottom-card">
          <h2>{t("home.ready")}</h2>
          <p className="muted">{t("home.readyBody")}</p>
          <div className="home-cta">
            <Link className="btn primary home-btn" to={status === "authenticated" ? "/trade/BTCUSDT" : "/register"}>
              {status === "authenticated" ? t("home.openTrade") : t("home.getStarted")}
            </Link>
            <Link className="btn ghost home-btn" to="/markets">{t("home.explorePairs")}</Link>
          </div>
        </div>
      </section>
      <BottomTicker markets={markets} tickers={live.tickers} />
    </div>
  );
}