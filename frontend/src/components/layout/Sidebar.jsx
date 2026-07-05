import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  LayoutDashboard,
  Ticket,
  BarChart2,
  BookOpen,
  Users,
  Monitor,
  Bell,
  Settings,
  Zap,
  LogOut,
  ChevronLeft,
} from "lucide-react";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/tickets", icon: Ticket, label: "Tickets" },
  { to: "/reports", icon: BarChart2, label: "Reports" },
  { to: "/knowledge-base", icon: BookOpen, label: "Knowledge Base" },
  { to: "/customers", icon: Users, label: "Customers" },
  { to: "/assets", icon: Monitor, label: "Assets" },
  { to: "/notifications", icon: Bell, label: "Notifications" },
];

const adminItems = [{ to: "/settings", icon: Settings, label: "Settings" }];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkStyle = (isActive) => ({
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "9px 12px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: isActive ? "600" : "400",
    textDecoration: "none",
    backgroundColor: isActive ? "var(--color-orange-primary)" : "transparent",
    color: isActive ? "#fff" : "var(--color-text-secondary)",
    transition: "all 0.15s",
  });

  return (
    <aside
      style={{
        width: "240px",
        minHeight: "100vh",
        backgroundColor: "var(--color-surface)",
        borderRight: "1px solid var(--color-border)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      <div style={{ padding: "24px 20px 16px" }}>
        <span style={{ fontSize: "20px", fontWeight: "700" }}>
          <span style={{ color: "var(--color-orange-primary)" }}>Ember</span>
          <span style={{ color: "var(--color-text-primary)" }}>Desk</span>
        </span>
      </div>

      <nav
        style={{
          flex: 1,
          padding: "8px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "2px",
        }}
      >
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => linkStyle(isActive)}
          >
            <Icon size={17} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}

        <div
          style={{
            height: "1px",
            backgroundColor: "var(--color-border)",
            margin: "8px 0",
          }}
        />

        {(user?.role === "super_admin" || user?.role === "admin") &&
          adminItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => linkStyle(isActive)}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
      </nav>

      <div
        style={{
          padding: "16px 12px",
          borderTop: "1px solid var(--color-border)",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <div
          style={{
            padding: "12px",
            borderRadius: "8px",
            backgroundColor: "rgba(249,115,22,0.08)",
            border: "1px solid rgba(249,115,22,0.15)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "4px",
            }}
          >
            <Zap size={14} color="var(--color-orange-primary)" />
            <span
              style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "var(--color-text-primary)",
              }}
            >
              Need help?
            </span>
          </div>
          <p
            style={{
              fontSize: "12px",
              color: "var(--color-text-secondary)",
              lineHeight: "1.4",
            }}
          >
            Access guides and get support from our team.
          </p>
          <button
            style={{
              marginTop: "8px",
              fontSize: "12px",
              color: "var(--color-orange-primary)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            Visit Help Center{" "}
            <ChevronLeft size={12} style={{ transform: "rotate(180deg)" }} />
          </button>
        </div>

        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "9px 12px",
            borderRadius: "8px",
            fontSize: "14px",
            color: "var(--color-text-secondary)",
            background: "none",
            border: "none",
            cursor: "pointer",
            width: "100%",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)";
            e.currentTarget.style.color = "var(--color-text-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.color = "var(--color-text-secondary)";
          }}
        >
          <LogOut size={17} strokeWidth={1.8} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
