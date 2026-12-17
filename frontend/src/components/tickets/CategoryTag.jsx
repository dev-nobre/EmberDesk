import { categoryLabel } from "../../utils/categories";

export default function CategoryTag({ category }) {
  if (!category) return <span className="text-[13px] text-muted">—</span>;

  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-fg">
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: category.color }}
      />
      {categoryLabel(category)}
    </span>
  );
}
