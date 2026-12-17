import { TICKET_STATUS } from "../../constants/tickets";
import { useTranslation } from "../../hooks/useTranslation";

const tabs = [
  { value: "", label: "tickets.all", countKey: "all" },
  ...Object.keys(TICKET_STATUS).map((value) => ({
    value,
    label: `ticketStatus.${value}`,
    countKey: value,
  })),
];

export default function StatusTabs({ value, counts, onChange }) {
  const { t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t("tickets.filterStatus")}
      className="flex gap-1 border-b border-line"
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.countKey}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(tab.value)}
            className={`-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-3 py-2 text-[13px] font-medium transition-colors ${
              active
                ? "border-brand text-fg"
                : "border-transparent text-muted hover:text-fg"
            }`}
          >
            {t(tab.label)}
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-muted">
              {counts?.[tab.countKey] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}
