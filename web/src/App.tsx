import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { useAccountSocket } from "./hooks/useAccountSocket";
import { LoginPage } from "./pages/LoginPage";
import { MarketsPage } from "./pages/MarketsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { OrdersPage } from "./pages/OrdersPage";
import { RegisterPage } from "./pages/RegisterPage";
import { TradePage } from "./pages/TradePage";
import { WalletPage } from "./pages/WalletPage";

function Shell() {
  const { status, user, logout } = useAuth();
  const connected = useAccountSocket(status === "authenticated");
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate("/markets");
  };

  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/markets" className="logo">
          t<span>Ex</span>
        </Link>
        <nav className="nav">
          <NavLink to="/markets" className={({ isActive }) => (isActive ? "active" : "")}>
            Markets
          </NavLink>
          <NavLink to="/trade/BTCUSDT" className={({ isActive }) => (isActive ? "active" : "")}>
            Trade
          </NavLink>
          <NavLink to="/wallet" className={({ isActive }) => (isActive ? "active" : "")}>
            Wallet
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => (isActive ? "active" : "")}>
            Orders
          </NavLink>
        </nav>
        <div className="topbar-right">
          {status === "authenticated" && user ? (
            <>
              <span className={`status ${connected ? "open" : "connecting"}`} title="Private account feed">
                <span className="dot" />
                {connected ? "live" : "connecting"}
              </span>
              <span className="user-email">{user.email}</span>
              <button type="button" className="btn ghost small" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : status === "loading" ? (
            <span className="muted small">restoring session…</span>
          ) : (
            <>
              <Link className="btn ghost small" to="/login">
                Log in
              </Link>
              <Link className="btn primary small" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
      <footer className="footer">
        <span>tEx · spot exchange MVP</span>
        <span>Simulated balances. No real deposits or withdrawals.</span>
      </footer>
    </div>
  );
}

function Protected({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading") return <div className="empty large">Checking your session…</div>;
  if (status !== "authenticated") {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Navigate to="/markets" replace />} />
        <Route path="markets" element={<MarketsPage />} />
        <Route path="trade/:symbol" element={<TradePage />} />
        <Route
          path="wallet"
          element={
            <Protected>
              <WalletPage />
            </Protected>
          }
        />
        <Route
          path="orders"
          element={
            <Protected>
              <OrdersPage />
            </Protected>
          }
        />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
