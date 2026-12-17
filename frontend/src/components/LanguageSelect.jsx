import { Languages } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation";
import { LANGUAGES } from "../i18n/translate";

export default function LanguageSelect() {
  const { language, setLanguage, t } = useTranslation();

  return (
    <label className="flex items-center gap-2 text-[13px] text-muted">
      <Languages size={15} aria-hidden="true" />
      <span className="sr-only">{t("common.language")}</span>
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        className="cursor-pointer rounded-md border border-line bg-surface px-2 py-1 text-[13px] text-fg outline-none focus:border-brand"
      >
        {Object.entries(LANGUAGES).map(([code, { label }]) => (
          <option key={code} value={code}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
