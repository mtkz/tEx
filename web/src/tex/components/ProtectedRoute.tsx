'use client';
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";
import { useI18n } from "../shared/i18n";

type Props = { children: React.ReactNode };

export function ProtectedRoute({ children }: Props) {
  const { status } = useAuth();
  const { t } = useI18n();
  const location = useLocation();
  if (status === "loading") return <div className="empty large">{t("common.loading")}</div>;
  if (status !== "authenticated") {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }
  return <>{children}</>;
}
