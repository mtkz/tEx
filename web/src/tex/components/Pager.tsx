'use client';
import { useI18n } from "../shared/i18n";

type Props = {
  page: number;
  totalPages: number;
  total?: number;
  onPrev: () => void;
  onNext: () => void;
};

export function Pager({ page, totalPages, total, onPrev, onNext }: Props) {
  const { t } = useI18n();
  return (
    <div className="pager">
      <button type="button" className="btn ghost small" disabled={page <= 1} onClick={onPrev}>
        {t("common.previous")}
      </button>
      <span className="muted small">
        Page {page} of {totalPages} {typeof total === "number" ? `· ${total} total` : ""}
      </span>
      <button type="button" className="btn ghost small" disabled={page >= totalPages} onClick={onNext}>
        {t("common.next")}
      </button>
    </div>
  );
}
