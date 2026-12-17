import Topbar from "../../components/layout/Topbar";
import PasswordForm from "../../components/settings/PasswordForm";
import CompanyForm from "../../components/settings/CompanyForm";
import { useAuth } from "../../hooks/useAuth";
import { useTranslation } from "../../hooks/useTranslation";
import LanguageSelect from "../../components/LanguageSelect";

export default function Settings() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <div className="flex h-screen flex-col">
      <Topbar title={t("settings.title")} subtitle={t("settings.subtitle")} />

      <main className="flex flex-1 flex-col gap-6 overflow-y-auto p-7">
        <section
          aria-labelledby="account-title"
          className="flex flex-col gap-1 rounded-xl border border-line bg-surface p-6"
        >
          <h2 id="account-title" className="text-[15px] font-semibold text-fg">
            {t("settings.account")}
          </h2>
          <p className="text-sm text-fg">{user.name}</p>
          <p className="text-[13px] text-muted">
            {user.email} · {t(`roles.${user.role}`)}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <LanguageSelect />
            <span className="text-xs text-muted">
              {t("settings.languageHint")}
            </span>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-2">
          <PasswordForm />
          <CompanyForm />
        </div>
      </main>
    </div>
  );
}
