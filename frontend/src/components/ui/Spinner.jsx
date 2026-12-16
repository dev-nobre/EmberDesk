export default function Spinner({ label = "Loading..." }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 p-10 text-sm text-muted"
    >
      <span className="size-4 animate-spin rounded-full border-2 border-line border-t-brand" />
      {label}
    </div>
  );
}
