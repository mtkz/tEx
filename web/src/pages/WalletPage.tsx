import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client";
import type { Balance, LedgerEntry, Market, Paged } from "../api/types";
import { fmtDateTime, fmtPrice, fmtSigned, prettySymbol } from "../format";

export function WalletPage() {
  const [page, setPage] = useState(1);
  const balances = useQuery({
    queryKey: ["balances"],
    queryFn: () => apiFetch<Balance[]>("/api/v1/wallet/balances"),
  });
  const ledger = useQuery({
    queryKey: ["ledger", page],
    queryFn: () => apiFetch<Paged<LedgerEntry>>(`/api/v1/wallet/ledger?page=${page}&pageSize=20`),
  });
  const markets = useQuery({
    queryKey: ["markets"],
    queryFn: () => apiFetch<Market[]>("/api/v1/markets"),
    refetchInterval: 5000,
  });

  const prices = useMemo(() => {
    const map: Record<string, number> = { USDT: 1 };
    for (const market of markets.data ?? []) {
      if (market.quoteAsset === "USDT" && market.lastPrice) map[market.baseAsset] = Number(market.lastPrice);
    }
    return map;
  }, [markets.data]);

  const estimate = useMemo(
    () => (balances.data ?? []).reduce((sum, item) => sum + Number(item.total) * (prices[item.asset] ?? 0), 0),
    [balances.data, prices],
  );

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>Wallet</h1>
          <p className="muted">Simulated balances backed by an immutable ledger.</p>
        </div>
        <div className="estimate">
          <span className="muted small">Estimated total</span>
          <strong className="mono">{fmtPrice(String(estimate))} USDT</strong>
        </div>
      </header>

      <div className="alert info">
        Development test funds. Deposits and withdrawals are not part of this MVP. The USDT estimate uses the latest external
        reference prices and is not a financial statement.
      </div>

      {balances.isError ? <div className="alert error">Balances are not available. Try again.</div> : null}

      <section className="panel">
        <div className="panel-head">
          <h2>Balances</h2>
        </div>
        {balances.isLoading ? (
          <div className="empty">Loading balances…</div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th className="right">Available</th>
                  <th className="right">Locked</th>
                  <th className="right">Total</th>
                  <th className="right">Estimate (USDT)</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {(balances.data ?? []).map((balance) => (
                  <tr key={balance.asset}>
                    <td>
                      <strong>{balance.asset}</strong>
                      <span className="muted small block">{markets.data?.find((m) => m.baseAsset === balance.asset)?.symbol ?? "settlement asset"}</span>
                    </td>
                    <td className="right mono">{fmtPrice(balance.available)}</td>
                    <td className="right mono">{fmtPrice(balance.locked)}</td>
                    <td className="right mono">{fmtPrice(balance.total)}</td>
                    <td className="right mono muted">{fmtPrice(String(Number(balance.total) * (prices[balance.asset] ?? 0)))}</td>
                    <td className="right">
                      <Link className="btn ghost small" to={`/trade/${balance.asset}USDT`}>
                        {balance.asset === "USDT" ? "Trade" : `Trade ${balance.asset}`}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Recent ledger activity</h2>
          <span className="muted small">{ledger.data ? `${ledger.data.total} entries` : ""}</span>
        </div>
        {ledger.isLoading ? (
          <div className="empty">Loading ledger…</div>
        ) : (ledger.data?.items.length ?? 0) === 0 ? (
          <div className="empty">No ledger entries yet.</div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Asset</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th className="right">Available change</th>
                  <th className="right">Locked change</th>
                  <th className="right">Available after</th>
                </tr>
              </thead>
              <tbody>
                {(ledger.data?.items ?? []).map((entry) => (
                  <tr key={entry.id}>
                    <td className="muted small">{fmtDateTime(entry.createdAt)}</td>
                    <td>{entry.asset}</td>
                    <td className="muted">{entry.kind}</td>
                    <td className="small">{entry.description ?? prettySymbol(entry.refId ?? "")}</td>
                    <td className={`right mono ${Number(entry.deltaAvailable) > 0 ? "up" : Number(entry.deltaAvailable) < 0 ? "down" : "muted"}`}>
                      {fmtSigned(entry.deltaAvailable)}
                    </td>
                    <td className="right mono muted">{fmtSigned(entry.deltaLocked)}</td>
                    <td className="right mono">{fmtPrice(entry.availableAfter)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="pager">
          <button
            type="button"
            className="btn ghost small"
            disabled={page <= 1}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
          >
            Previous
          </button>
          <span className="muted small">
            Page {ledger.data?.page ?? page} of {Math.max(1, ledger.data?.totalPages ?? 1)}
          </span>
          <button
            type="button"
            className="btn ghost small"
            disabled={(ledger.data?.totalPages ?? 1) <= page}
            onClick={() => setPage((value) => value + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
