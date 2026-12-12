'use client';
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { errorMessage } from "../../shared/api/client";
import { useAuth } from "./useAuth";
import { useI18n } from "../../shared/i18n";

export function RegisterPage() {
  const { register } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address");
      return;
    }
    if (password.length < 10) {
      setError("Password must have at least 10 characters");
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Password must contain a letter and a digit");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      await register(email.trim(), password, confirm);
      navigate("/markets", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>{t("auth.register.title")}</h1>
        <p className="muted">{t("home.readyBody")}</p>
        {error ? <div className="alert error">{error}</div> : null}
        <label className="field">
          <span>{t("auth.register.email")}</span>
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
          <span>{t("auth.register.password")}</span>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 10 characters"
            required
          />
          <small className="muted">At least 10 characters, with a letter and a digit.</small>
        </label>
        <label className="field">
          <span>{t("auth.register.password")}</span>
          <input
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            placeholder="Repeat the password"
            required
          />
        </label>
        <button type="submit" className="btn primary wide" disabled={busy}>
          {busy ? t("common.loading") : t("auth.register.submit")}
        </button>
        <p className="muted small">
          {t("auth.register.hasAccount")} <Link to="/login">{t("auth.register.login")}</Link>
        </p>
      </form>
    </div>
  );
}
