import { useAuth } from "../../hooks/useAuth";
import Avatar from "../ui/Avatar";
import { useTranslation } from "../../hooks/useTranslation";

export default function Topbar({ title, subtitle }) {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-canvas px-7">
      <div>
        <h1 className="text-xl font-bold text-fg">{title}</h1>
        {subtitle && <p className="mt-px text-[13px] text-muted">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2.5">
        <Avatar name={user?.name} tone="brand" size="md" />
        <div>
          <p className="text-[13px] leading-none font-semibold text-fg">
            {user?.name}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {user?.role && t(`roles.${user.role}`)}
          </p>
        </div>
      </div>
    </header>
  );
}
