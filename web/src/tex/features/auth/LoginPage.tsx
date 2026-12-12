'use client';
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { errorMessage } from "../../shared/api/client";
import { useAuth } from "./useAuth";
import { useI18n } from "../../shared/i18n";

export function LoginPage() {
  const { login, status } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const next = new URLSearchParams(location.search).get("next") ?? "/markets";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address");
      return;
    }
    if (password.length === 0) {
      setError("Password is required");
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (status === "authenticated") return <Navigate to={next} replace />;

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>{t("auth.login.title")}</h1>
        <p className="muted">{t("home.subtitle")}</p>
        {error ? <div className="alert error">{error}</div> : null}
        <label className="field">
          <span>{t("auth.login.email")}</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="user@example.com"
            required
          />
        </label>
        <label className="field">
          <span>{t("auth.login.password")}</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
            required
          />
        </label>
        <button type="submit" className="btn primary wide" disabled={busy}>
          {busy ? t("common.loading") : t("auth.login.submit")}
        </button>
        <p className="muted small">
          {t("auth.login.noAccount")} <Link to="/register">{t("auth.login.register")}</Link>
        </p>
      </form>
    </div>
  );
}
