import Select from "../ui/Select";

const toOption = (category) => ({ value: category._id, label: category.name });

export default function CategoryPicker({ categories, value, onChange }) {
  const selected = categories.find((category) => category._id === value);
  const rootId = selected ? (selected.parent ?? selected._id) : "";
  const subId = selected?.parent ? selected._id : "";
  const roots = categories.filter((category) => !category.parent);
  const children = categories.filter((category) => category.parent === rootId);

  const find = (id) =>
    categories.find((category) => category._id === id) ?? null;

  return (
    <div className="grid grid-cols-2 gap-3">
      <Select
        label="Category"
        value={rootId}
        onChange={(event) => onChange(find(event.target.value))}
        placeholder="No category"
        options={roots.map(toOption)}
      />
      <Select
        label="Subcategory"
        value={subId}
        onChange={(event) => onChange(find(event.target.value || rootId))}
        placeholder={children.length ? "Any" : "—"}
        disabled={children.length === 0}
        options={children.map(toOption)}
      />
    </div>
  );
}
