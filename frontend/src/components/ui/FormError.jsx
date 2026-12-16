export default function FormError({ children }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="rounded-lg border border-danger/20 bg-danger/10 px-3.5 py-2.5 text-[13px] text-danger-text"
    >
      {children}
    </div>
  );
}
