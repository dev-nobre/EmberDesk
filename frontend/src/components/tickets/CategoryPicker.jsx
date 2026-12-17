import Select from "../ui/Select";
import { useTranslation } from "../../hooks/useTranslation";

const toOption = (category) => ({ value: category._id, label: category.name });

export default function CategoryPicker({ categories, value, onChange }) {
  const { t } = useTranslation();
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
        label={t("tickets.form.category")}
        value={rootId}
        onChange={(event) => onChange(find(event.target.value))}
        placeholder={t("tickets.form.noCategory")}
        options={roots.map(toOption)}
      />
      <Select
        label={t("tickets.form.subcategory")}
        value={subId}
        onChange={(event) => onChange(find(event.target.value || rootId))}
        placeholder={children.length ? t("tickets.form.anySubcategory") : "—"}
        disabled={children.length === 0}
        options={children.map(toOption)}
      />
    </div>
  );
}
