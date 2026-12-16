import Field from "./Field";
import { controlClass } from "./fieldStyles";

export default function Input({
  label,
  hint,
  error,
  className = "",
  ...props
}) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(fieldProps) => (
        <input
          className={`${controlClass} ${className}`}
          {...fieldProps}
          {...props}
        />
      )}
    </Field>
  );
}
