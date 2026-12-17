import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

const pageButton =
  "flex cursor-pointer items-center rounded-md border border-line px-2.5 py-1.5 text-[13px] text-fg disabled:cursor-not-allowed disabled:text-muted";

export default function Pagination({ page, pages, total, limit, onChange }) {
  const { t } = useTranslation();
  if (pages <= 1) return null;

  const first = (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const visible = Array.from(
    { length: Math.min(pages, 5) },
    (_, i) => start + i,
  );

  return (
    <nav
      aria-label={t("pagination.label")}
      className="flex items-center justify-between border-t border-line px-5 py-3.5"
    >
      <span className="text-[13px] text-muted">
        {t("pagination.summary", { first, last, total })}
      </span>
      <div className="flex gap-1.5">
        <button
          type="button"
          className={pageButton}
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          aria-label={t("pagination.previous")}
        >
          <ChevronLeft size={14} />
        </button>
        {visible.map((number) => (
          <button
            key={number}
            type="button"
            onClick={() => onChange(number)}
            aria-current={number === page ? "page" : undefined}
            className={`${pageButton} ${number === page ? "border-brand bg-brand font-semibold text-on-brand" : ""}`}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          className={pageButton}
          onClick={() => onChange(page + 1)}
          disabled={page === pages}
          aria-label={t("pagination.next")}
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </nav>
  );
}
