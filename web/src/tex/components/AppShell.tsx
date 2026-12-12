'use client';
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";
import { useI18n } from "../shared/i18n";
import { useTheme } from "../shared/theme";
import { useAccountSocket } from "../features/auth/useAccountSocket";

const GlobeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);
const SunIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);
const MoonIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

export function AppShell() {
  const { status, user, logout } = useAuth();
  const { t, lang, setLang } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const connected = useAccountSocket(status === "authenticated");
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate("/markets");
  };

  const navItems = [
    { to: "/", label: t("nav.home"), end: true },
    { to: "/markets", label: t("nav.markets") },
    { to: "/trade/BTCUSDT", label: t("nav.trade") },
    { to: "/wallet", label: t("nav.wallet") },
    { to: "/orders", label: t("nav.orders") },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text">
      <header className="sticky top-0 z-40 border-b border-line bg-bg-soft/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1560px] items-center gap-6 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white text-sm font-black">t</span>
            <span className="text-text">Ex</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-medium transition ${
                    isActive ? "text-accent" : "text-muted hover:text-text"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {status === "authenticated" && user ? (
              <span
                className={`hidden items-center gap-1.5 text-xs sm:inline-flex ${connected ? "text-up" : "text-muted"}`}
                title={t("nav.accountFeed")}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-up" : "bg-muted"}`} />
                {connected ? t("nav.live") : t("nav.connecting")}
              </span>
            ) : null}

            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "fa" : "en")}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel text-muted transition hover:text-text"
              title={lang === "en" ? t("lang.fa") : t("lang.en")}
            >
              <GlobeIcon />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel text-muted transition hover:text-text"
              title={theme === "dark" ? t("theme.light") : t("theme.dark")}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>

            {status === "authenticated" && user ? (
              <>
                <span className="hidden max-w-[160px] truncate text-xs text-muted sm:inline">{user.email}</span>
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-lg border border-line bg-panel px-4 py-2 text-sm font-medium text-muted transition hover:text-text"
                >
                  {t("nav.signOut")}
                </button>
              </>
            ) : status === "loading" ? (
              <span className="text-xs text-muted">{t("nav.restoring")}</span>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-line bg-panel px-4 py-2 text-sm font-medium text-muted transition hover:text-text"
                >
                  {t("nav.login")}
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {t("nav.register")}
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile nav */}
        <nav className="flex items-center gap-1 overflow-x-auto border-t border-line px-4 py-2 md:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  isActive ? "text-accent" : "text-muted hover:text-text"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1560px] flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-line px-6 py-4 text-xs text-muted">
        <div className="mx-auto flex max-w-[1560px] flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <span>{t("footer.tagline")}</span>
          <span>{t("footer.note")}</span>
        </div>
      </footer>
    </div>
  );
}
