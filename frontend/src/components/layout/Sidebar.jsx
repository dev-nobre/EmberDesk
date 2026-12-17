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

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/tickets", icon: Ticket, label: "Tickets" },
  { to: "/customers", icon: Users, label: "Customers" },
  { to: "/assets", icon: Monitor, label: "Assets" },
  { to: "/team", icon: UserCog, label: "Team", adminOnly: true },
  { to: "/settings", icon: Settings, label: "Settings" },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-lg px-3 py-[9px] text-sm transition-colors ${
    isActive
      ? "bg-brand font-semibold text-on-brand"
      : "text-muted hover:bg-white/5 hover:text-fg"
  }`;

export default function Sidebar() {
  const { user, logout } = useAuth();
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

      <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5 px-3 py-2">
        {visibleItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={linkClass}>
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-3 py-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-[9px] text-sm text-muted transition-colors hover:bg-white/5 hover:text-fg"
        >
          <LogOut size={17} strokeWidth={1.8} aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
