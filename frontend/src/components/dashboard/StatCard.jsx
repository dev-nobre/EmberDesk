import { Link } from "react-router-dom";

const tones = {
  neutral: "text-fg bg-muted/10 border-muted/20",
  danger: "text-danger-text bg-danger/10 border-danger/20",
  warning: "text-warning bg-warning/10 border-warning/20",
  success: "text-success bg-success/10 border-success/20",
  brand: "text-brand bg-brand/10 border-brand/20",
};

export default function StatCard({ icon: Icon, label, value, sub, tone, to }) {
  const content = (
    <>
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] border ${tones[tone]}`}
      >
        <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-[13px] text-muted">{label}</span>
        <span className="text-[28px] leading-none font-bold text-fg">
          {value ?? "—"}
        </span>
        {sub && <span className="text-xs text-muted">{sub}</span>}
      </span>
    </>
  );

  const className =
    "flex items-start gap-4 rounded-xl border border-line bg-surface px-6 py-5";

  if (!to) return <div className={className}>{content}</div>;

  return (
    <Link
      to={to}
      className={`${className} transition-colors hover:border-muted`}
    >
      {content}
    </Link>
  );
}
