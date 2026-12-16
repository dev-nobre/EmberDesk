const variants = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  secondary: "border border-line text-fg hover:border-muted",
  ghost: "text-muted hover:bg-white/5 hover:text-fg",
  danger: "border border-danger/40 text-danger-text hover:bg-danger/10",
};

const sizes = {
  sm: "px-3 py-1.5 text-[13px]",
  md: "px-[18px] py-[9px] text-sm",
};

export default function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
