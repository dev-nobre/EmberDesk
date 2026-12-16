export default function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-2 p-10 text-center">
      <p className="text-sm font-medium text-fg">{title}</p>
      {description && <p className="text-[13px] text-muted">{description}</p>}
      {action}
    </div>
  );
}
