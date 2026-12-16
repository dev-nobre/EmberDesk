const tones = {
  neutral: "text-muted bg-muted/10 border-muted/20",
  success: "text-success bg-success/10 border-success/20",
  warning: "text-warning bg-warning/10 border-warning/20",
  danger: "text-danger-text bg-danger/10 border-danger/20",
  critical: "text-danger-text bg-danger/15 border-danger/30",
};

export default function Badge({ tone = "neutral", children }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full border px-2.5 py-[3px] text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
