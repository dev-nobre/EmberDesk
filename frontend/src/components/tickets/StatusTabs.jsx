import { TICKET_STATUS } from "../../constants/tickets";

const tabs = [
  { value: "", label: "All", countKey: "all" },
  ...Object.entries(TICKET_STATUS).map(([value, { label }]) => ({
    value,
    label,
    countKey: value,
  })),
];

export default function StatusTabs({ value, counts, onChange }) {
  return (
    <div
      role="group"
      aria-label="Filter by status"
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
            {tab.label}
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-muted">
              {counts?.[tab.countKey] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}
