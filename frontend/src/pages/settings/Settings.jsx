import Topbar from "../../components/layout/Topbar";
import PasswordForm from "../../components/settings/PasswordForm";
import CompanyForm from "../../components/settings/CompanyForm";
import { useAuth } from "../../hooks/useAuth";
import { ROLE_LABELS } from "../../constants/roles";

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="flex h-screen flex-col">
      <Topbar title="Settings" subtitle="Your account and company settings." />

      <main className="flex flex-1 flex-col gap-6 overflow-y-auto p-7">
        <section
          aria-labelledby="account-title"
          className="flex flex-col gap-1 rounded-xl border border-line bg-surface p-6"
        >
          <h2 id="account-title" className="text-[15px] font-semibold text-fg">
            Account
          </h2>
          <p className="text-sm text-fg">{user.name}</p>
          <p className="text-[13px] text-muted">
            {user.email} · {ROLE_LABELS[user.role]}
          </p>
        </section>

        <div className="grid gap-6 xl:grid-cols-2">
          <PasswordForm />
          <CompanyForm />
        </div>
      </main>
    </div>
  );
}
