import Field from "./Field";
import { controlClass } from "./fieldStyles";

const compactClass =
  "min-w-[140px] cursor-pointer rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-fg outline-none focus:border-brand";

// With "label" it renders a labelled form field; without it, a compact filter that needs an "aria-label".
export default function Select({
  label,
  hint,
  error,
  options,
  placeholder,
  ...props
}) {
  const optionList = (
    <>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </>
  );

  if (!label) {
    return (
      <select className={compactClass} {...props}>
        {optionList}
      </select>
    );
  }

  return (
    <Field label={label} hint={hint} error={error}>
      {(fieldProps) => (
        <select
          className={`${controlClass} cursor-pointer`}
          {...fieldProps}
          {...props}
        >
          {optionList}
        </select>
      )}
    </Field>
  );
}
