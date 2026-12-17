import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Users,
  Monitor,
  UserCog,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { isAdminRole } from "../../constants/roles";
import { useTranslation } from "../../hooks/useTranslation";
import LanguageSelect from "../LanguageSelect";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "nav.dashboard" },
  { to: "/tickets", icon: Ticket, label: "nav.tickets" },
  { to: "/customers", icon: Users, label: "nav.customers" },
  { to: "/assets", icon: Monitor, label: "nav.assets" },
  { to: "/team", icon: UserCog, label: "nav.team", adminOnly: true },
  { to: "/settings", icon: Settings, label: "nav.settings" },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-lg px-3 py-[9px] text-sm transition-colors ${
    isActive
      ? "bg-brand font-semibold text-on-brand"
      : "text-muted hover:bg-white/5 hover:text-fg"
  }`;

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || isAdminRole(user?.role),
  );
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="flex min-h-screen w-60 shrink-0 flex-col border-r border-line bg-surface">
      <div className="px-5 pt-6 pb-4 text-xl font-bold">
        <span className="text-brand">Ember</span>
        <span className="text-fg">Desk</span>
      </div>

      <nav
        aria-label={t("nav.main")}
        className="flex flex-1 flex-col gap-0.5 px-3 py-2"
      >
        {visibleItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={linkClass}>
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{t(label)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-3 border-t border-line px-3 py-4">
        <div className="px-3">
          <LanguageSelect />
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-[9px] text-sm text-muted transition-colors hover:bg-white/5 hover:text-fg"
        >
          <LogOut size={17} strokeWidth={1.8} aria-hidden="true" />
          <span>{t("nav.signOut")}</span>
        </button>
      </div>
    </aside>
  );
}
