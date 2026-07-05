import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Ticket, CheckCircle, Clock, AlertCircle } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import api from "../../services/api";

const statusConfig = {
  open: {
    label: "Open",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
    border: "rgba(239,68,68,0.2)",
  },
  in_progress: {
    label: "In Progress",
    color: "#eab308",
    bg: "rgba(234,179,8,0.1)",
    border: "rgba(234,179,8,0.2)",
  },
  resolved: {
    label: "Resolved",
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    border: "rgba(34,197,94,0.2)",
  },
};

const priorityConfig = {
  low: {
    label: "Low",
    color: "#94a3b8",
    bg: "rgba(148,163,184,0.1)",
    border: "rgba(148,163,184,0.2)",
  },
  medium: {
    label: "Medium",
    color: "#eab308",
    bg: "rgba(234,179,8,0.1)",
    border: "rgba(234,179,8,0.2)",
  },
  high: {
    label: "High",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
    border: "rgba(239,68,68,0.2)",
  },
  critical: {
    label: "Critical",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.15)",
    border: "rgba(239,68,68,0.3)",
  },
};

function Badge({ config }) {
  return (
    <span
      style={{
        padding: "3px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "500",
        color: config.color,
        backgroundColor: config.bg,
        border: `1px solid ${config.border}`,
        whiteSpace: "nowrap",
      }}
    >
      {config.label}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "12px",
        padding: "20px 24px",
        display: "flex",
        alignItems: "flex-start",
        gap: "16px",
        flex: 1,
      }}
    >
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "10px",
          backgroundColor: `${color}18`,
          border: `1px solid ${color}30`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={18} color={color} strokeWidth={1.8} />
      </div>
      <div>
        <p
          style={{
            fontSize: "13px",
            color: "var(--color-text-secondary)",
            marginBottom: "4px",
          }}
        >
          {label}
        </p>
        <p
          style={{
            fontSize: "28px",
            fontWeight: "700",
            color: color,
            lineHeight: 1,
          }}
        >
          {value}
        </p>
        {sub && (
          <p
            style={{
              fontSize: "12px",
              color: "var(--color-text-secondary)",
              marginTop: "4px",
            }}
          >
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get("/tickets?limit=8");
        setTickets(data.tickets);
        const all = data.tickets;
        setStats({
          total: data.total,
          open: all.filter((t) => t.status === "open").length,
          in_progress: all.filter((t) => t.status === "in_progress").length,
          resolved: all.filter((t) => t.status === "resolved").length,
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (dateStr) => {
    const diff = Math.floor(
      (new Date().getTime() - new Date(dateStr).getTime()) / 60000,
    );
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return `${Math.floor(diff / 1440)}d ago`;
  };

  const getInitials = (name) =>
    name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <Topbar
        title="Dashboard"
        subtitle="Overview of your helpdesk performance and ticket activity."
      />
      <main
        style={{
          flex: 1,
          padding: "28px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "24px",
        }}
      >
        {/* Stat cards */}
        <div style={{ display: "flex", gap: "16px" }}>
          <StatCard
            icon={Ticket}
            label="Total Tickets"
            value={stats.total}
            color="#94a3b8"
            sub="All time"
          />
          <StatCard
            icon={AlertCircle}
            label="Open"
            value={stats.open}
            color="#ef4444"
            sub="Needs attention"
          />
          <StatCard
            icon={Clock}
            label="In Progress"
            value={stats.in_progress}
            color="#eab308"
            sub="Being handled"
          />
          <StatCard
            icon={CheckCircle}
            label="Resolved"
            value={stats.resolved}
            color="#22c55e"
            sub="Completed"
          />
        </div>

        {/* Recent tickets */}
        <div
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "18px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid var(--color-border)",
            }}
          >
            <h2
              style={{
                fontSize: "15px",
                fontWeight: "600",
                color: "var(--color-text-primary)",
              }}
            >
              Recent Tickets
            </h2>
            <button
              onClick={() => navigate("/tickets")}
              style={{
                fontSize: "13px",
                color: "var(--color-orange-primary)",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
            >
              View all tickets →
            </button>
          </div>

          {loading ? (
            <div
              style={{
                padding: "40px",
                textAlign: "center",
                color: "var(--color-text-secondary)",
                fontSize: "14px",
              }}
            >
              Loading...
            </div>
          ) : tickets.length === 0 ? (
            <div
              style={{
                padding: "40px",
                textAlign: "center",
                color: "var(--color-text-secondary)",
                fontSize: "14px",
              }}
            >
              No tickets yet. Create your first one!
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-border)" }}>
                  {[
                    "ID",
                    "Title",
                    "Status",
                    "Priority",
                    "Assignee",
                    "Updated",
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "11px 24px",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "var(--color-text-secondary)",
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket, i) => (
                  <tr
                    key={ticket._id}
                    onClick={() => navigate(`/tickets/${ticket._id}`)}
                    style={{
                      borderBottom:
                        i < tickets.length - 1
                          ? "1px solid var(--color-border)"
                          : "none",
                      cursor: "pointer",
                      transition: "background-color 0.15s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        "rgba(255,255,255,0.03)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "transparent")
                    }
                  >
                    <td
                      style={{
                        padding: "14px 24px",
                        fontSize: "13px",
                        color: "var(--color-text-secondary)",
                        fontFamily: "monospace",
                      }}
                    >
                      #{ticket._id.slice(-4).toUpperCase()}
                    </td>
                    <td
                      style={{
                        padding: "14px 24px",
                        fontSize: "14px",
                        color: "var(--color-text-primary)",
                        fontWeight: "500",
                        maxWidth: "280px",
                      }}
                    >
                      <div
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {ticket.title}
                      </div>
                    </td>
                    <td style={{ padding: "14px 24px" }}>
                      <Badge config={statusConfig[ticket.status]} />
                    </td>
                    <td style={{ padding: "14px 24px" }}>
                      <Badge config={priorityConfig[ticket.priority]} />
                    </td>
                    <td style={{ padding: "14px 24px" }}>
                      {ticket.assignedTo ? (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <div
                            style={{
                              width: "26px",
                              height: "26px",
                              borderRadius: "50%",
                              backgroundColor: "var(--color-orange-primary)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "10px",
                              fontWeight: "700",
                              color: "#fff",
                              flexShrink: 0,
                            }}
                          >
                            {getInitials(ticket.assignedTo.name)}
                          </div>
                          <span
                            style={{
                              fontSize: "13px",
                              color: "var(--color-text-primary)",
                            }}
                          >
                            {ticket.assignedTo.name}
                          </span>
                        </div>
                      ) : (
                        <span
                          style={{
                            fontSize: "13px",
                            color: "var(--color-text-secondary)",
                          }}
                        >
                          Unassigned
                        </span>
                      )}
                    </td>
                    <td
                      style={{
                        padding: "14px 24px",
                        fontSize: "13px",
                        color: "var(--color-text-secondary)",
                      }}
                    >
                      {formatDate(ticket.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
