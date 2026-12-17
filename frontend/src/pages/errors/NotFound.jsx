import { Link } from "react-router-dom";
import { useTranslation } from "../../hooks/useTranslation";

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="text-xl font-bold text-fg">{t("errors.notFoundTitle")}</h1>
      <p className="text-sm text-muted">{t("errors.notFoundText")}</p>
      <Link
        to="/dashboard"
        className="text-sm font-medium text-brand hover:underline"
      >
        {t("errors.backToDashboard")}
      </Link>
    </main>
  );
}
