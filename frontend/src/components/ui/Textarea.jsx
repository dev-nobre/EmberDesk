import Field from "./Field";
import { controlClass } from "./fieldStyles";

export default function Textarea({ label, hint, error, rows = 4, ...props }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(fieldProps) => (
        <textarea
          rows={rows}
          className={`${controlClass} resize-y font-[inherit]`}
          {...fieldProps}
          {...props}
        />
      )}
    </Field>
  );
}
