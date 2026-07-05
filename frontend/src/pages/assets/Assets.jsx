import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Monitor,
  Printer,
  Server,
  Wifi,
  HelpCircle,
} from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import api from "../../services/api";

const typeConfig = {
  computer: { label: "Computer", icon: Monitor, color: "#3b82f6" },
  monitor: { label: "Monitor", icon: Monitor, color: "#06b6d4" },
  printer: { label: "Printer", icon: Printer, color: "#8b5cf6" },
  server: { label: "Server", icon: Server, color: "#f97316" },
  router: { label: "Router", icon: Wifi, color: "#10b981" },
  other: { label: "Other", icon: HelpCircle, color: "#94a3b8" },
};

const statusConfig = {
  operational: {
    label: "Operational",
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    border: "rgba(34,197,94,0.2)",
  },
  maintenance: {
    label: "Maintenance",
    color: "#eab308",
    bg: "rgba(234,179,8,0.1)",
    border: "rgba(234,179,8,0.2)",
  },
  retired: {
    label: "Retired",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
    border: "rgba(239,68,68,0.2)",
  },
};

function StatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig.operational;
  return (
    <span
      style={{
        padding: "3px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "500",
        color: cfg.color,
        backgroundColor: cfg.bg,
        border: `1px solid ${cfg.border}`,
      }}
    >
      {cfg.label}
    </span>
  );
}

function AssetCard({ asset }) {
  const type = typeConfig[asset.type] || typeConfig.other;
  const Icon = type.icon;
  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "12px",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        transition: "border-color 0.15s",
        cursor: "default",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.borderColor = "rgba(249,115,22,0.3)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.borderColor = "var(--color-border)")
      }
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              backgroundColor: `${type.color}15`,
              border: `1px solid ${type.color}30`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon size={18} color={type.color} strokeWidth={1.8} />
          </div>
          <div>
            <p
              style={{
                fontSize: "14px",
                fontWeight: "600",
                color: "var(--color-text-primary)",
              }}
            >
              {asset.name}
            </p>
            <p
              style={{
                fontSize: "12px",
                color: "var(--color-text-secondary)",
                marginTop: "1px",
              }}
            >
              {type.label}
            </p>
          </div>
        </div>
        <StatusBadge status={asset.status} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span
            style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}
          >
            Serial Number
          </span>
          <span
            style={{
              fontSize: "12px",
              color: "var(--color-text-primary)",
              fontFamily: "monospace",
            }}
          >
            {asset.serialNumber || "—"}
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span
            style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}
          >
            Customer
          </span>
          <span
            style={{ fontSize: "12px", color: "var(--color-text-primary)" }}
          >
            {asset.customer?.name || "—"}
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span
            style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}
          >
            Assigned To
          </span>
          <span
            style={{ fontSize: "12px", color: "var(--color-text-primary)" }}
          >
            {asset.assignedTo || "—"}
          </span>
        </div>
        {asset.specs && Object.keys(asset.specs).length > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span
              style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}
            >
              RAM
            </span>
            <span
              style={{ fontSize: "12px", color: "var(--color-text-primary)" }}
            >
              {asset.specs.ram || "—"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Assets() {
  const [assets, setAssets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [assetsRes, customersRes] = await Promise.all([
          api.get("/assets"),
          api.get("/customers"),
        ]);
        if (!cancelled) {
          setAssets(assetsRes.data);
          setCustomers(customersRes.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchAssets = async () => {
    try {
      const { data } = await api.get("/assets");
      setAssets(data);
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = assets.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.customer?.name?.toLowerCase().includes(search.toLowerCase());
    const matchType = !filterType || a.type === filterType;
    const matchStatus = !filterStatus || a.status === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <Topbar
        title="Assets"
        subtitle="Track and manage all IT assets across your organization."
      />

      <main
        style={{
          flex: 1,
          padding: "28px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        {/* Barra de ações */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <div style={{ position: "relative" }}>
              <Search
                size={14}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--color-text-secondary)",
                  pointerEvents: "none",
                }}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search assets..."
                style={{
                  padding: "9px 12px 9px 36px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                  color: "var(--color-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  width: "240px",
                }}
                onFocus={(e) =>
                  (e.target.style.borderColor = "var(--color-orange-primary)")
                }
                onBlur={(e) =>
                  (e.target.style.borderColor = "var(--color-border)")
                }
              />
            </div>

            {[
              {
                value: filterType,
                onChange: setFilterType,
                placeholder: "All Types",
                options: Object.entries(typeConfig).map(([v, c]) => ({
                  value: v,
                  label: c.label,
                })),
              },
              {
                value: filterStatus,
                onChange: setFilterStatus,
                placeholder: "All Statuses",
                options: Object.entries(statusConfig).map(([v, c]) => ({
                  value: v,
                  label: c.label,
                })),
              },
            ].map((s, i) => (
              <select
                key={i}
                value={s.value}
                onChange={(e) => s.onChange(e.target.value)}
                style={{
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                  color: "var(--color-text-secondary)",
                  fontSize: "13px",
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                <option value="">{s.placeholder}</option>
                {s.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ))}
          </div>

          <button
            onClick={() => setShowModal(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "9px 18px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "var(--color-orange-primary)",
              color: "#fff",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background-color 0.15s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor =
                "var(--color-orange-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor =
                "var(--color-orange-primary)")
            }
          >
            <Plus size={16} />
            New Asset
          </button>
        </div>

        {/* Grid de cards */}
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px",
              color: "var(--color-text-secondary)",
              fontSize: "14px",
            }}
          >
            Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px",
              color: "var(--color-text-secondary)",
              fontSize: "14px",
            }}
          >
            No assets found.
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "16px",
            }}
          >
            {filtered.map((asset) => (
              <AssetCard key={asset._id} asset={asset} />
            ))}
          </div>
        )}

        {filtered.length > 0 && (
          <p
            style={{
              fontSize: "13px",
              color: "var(--color-text-secondary)",
              textAlign: "center",
            }}
          >
            Showing {filtered.length} of {assets.length} assets
          </p>
        )}
      </main>

      {showModal && (
        <NewAssetModal
          customers={customers}
          onClose={() => setShowModal(false)}
          onCreated={() => {
            setShowModal(false);
            fetchAssets();
          }}
        />
      )}
    </div>
  );
}

function NewAssetModal({ customers, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    type: "computer",
    serialNumber: "",
    assignedTo: "",
    customer: "",
    status: "operational",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customer) {
      setError("Select a customer");
      return;
    }
    setLoading(true);
    try {
      await api.post("/assets", form);
      onCreated();
    } catch {
      setError("Error creating asset");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        backgroundColor: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "480px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--color-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2
            style={{
              fontSize: "16px",
              fontWeight: "600",
              color: "var(--color-text-primary)",
            }}
          >
            New Asset
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--color-text-secondary)",
              fontSize: "20px",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          {error && (
            <div
              style={{
                padding: "10px 14px",
                borderRadius: "8px",
                backgroundColor: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.2)",
                fontSize: "13px",
                color: "#ef4444",
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: "12px" }}>
            <div style={{ flex: 2 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "var(--color-text-secondary)",
                  marginBottom: "7px",
                }}
              >
                Asset Name <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Dell OptiPlex 7090"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-bg)",
                  color: "var(--color-text-primary)",
                  fontSize: "14px",
                  outline: "none",
                }}
                onFocus={(e) =>
                  (e.target.style.borderColor = "var(--color-orange-primary)")
                }
                onBlur={(e) =>
                  (e.target.style.borderColor = "var(--color-border)")
                }
              />
            </div>
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "var(--color-text-secondary)",
                  marginBottom: "7px",
                }}
              >
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, type: e.target.value }))
                }
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-bg)",
                  color: "var(--color-text-primary)",
                  fontSize: "14px",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                {Object.entries(typeConfig).map(([v, c]) => (
                  <option key={v} value={v}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "var(--color-text-secondary)",
                  marginBottom: "7px",
                }}
              >
                Serial Number
              </label>
              <input
                value={form.serialNumber}
                onChange={(e) =>
                  setForm((f) => ({ ...f, serialNumber: e.target.value }))
                }
                placeholder="8X1M2N33"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-bg)",
                  color: "var(--color-text-primary)",
                  fontSize: "14px",
                  outline: "none",
                  fontFamily: "monospace",
                }}
                onFocus={(e) =>
                  (e.target.style.borderColor = "var(--color-orange-primary)")
                }
                onBlur={(e) =>
                  (e.target.style.borderColor = "var(--color-border)")
                }
              />
            </div>
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "var(--color-text-secondary)",
                  marginBottom: "7px",
                }}
              >
                Assigned To
              </label>
              <input
                value={form.assignedTo}
                onChange={(e) =>
                  setForm((f) => ({ ...f, assignedTo: e.target.value }))
                }
                placeholder="John Doe"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-bg)",
                  color: "var(--color-text-primary)",
                  fontSize: "14px",
                  outline: "none",
                }}
                onFocus={(e) =>
                  (e.target.style.borderColor = "var(--color-orange-primary)")
                }
                onBlur={(e) =>
                  (e.target.style.borderColor = "var(--color-border)")
                }
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "var(--color-text-secondary)",
                  marginBottom: "7px",
                }}
              >
                Customer <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <select
                value={form.customer}
                onChange={(e) =>
                  setForm((f) => ({ ...f, customer: e.target.value }))
                }
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-bg)",
                  color: "var(--color-text-primary)",
                  fontSize: "14px",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "var(--color-text-secondary)",
                  marginBottom: "7px",
                }}
              >
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value }))
                }
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-bg)",
                  color: "var(--color-text-primary)",
                  fontSize: "14px",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                {Object.entries(statusConfig).map(([v, c]) => (
                  <option key={v} value={v}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              justifyContent: "flex-end",
              marginTop: "4px",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "1px solid var(--color-border)",
                backgroundColor: "transparent",
                color: "var(--color-text-secondary)",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "var(--color-orange-primary)",
                color: "#fff",
                fontSize: "14px",
                fontWeight: "600",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.8 : 1,
              }}
              onMouseEnter={(e) => {
                if (!loading)
                  e.currentTarget.style.backgroundColor =
                    "var(--color-orange-hover)";
              }}
              onMouseLeave={(e) => {
                if (!loading)
                  e.currentTarget.style.backgroundColor =
                    "var(--color-orange-primary)";
              }}
            >
              {loading ? "Creating..." : "Create Asset"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
