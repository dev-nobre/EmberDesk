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
import Badge from "../../components/ui/Badge";
import NewAssetModal from "../../components/assets/NewAssetModal";
import { ASSET_STATUS } from "../../constants/assets";

const typeConfig = {
  computer: { label: "Computer", icon: Monitor, color: "#3b82f6" },
  monitor: { label: "Monitor", icon: Monitor, color: "#06b6d4" },
  printer: { label: "Printer", icon: Printer, color: "#8b5cf6" },
  server: { label: "Server", icon: Server, color: "#f97316" },
  router: { label: "Router", icon: Wifi, color: "#10b981" },
  other: { label: "Other", icon: HelpCircle, color: "#94a3b8" },
};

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
        <Badge tone={ASSET_STATUS[asset.status].tone}>
          {ASSET_STATUS[asset.status].label}
        </Badge>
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
                options: Object.entries(ASSET_STATUS).map(([v, c]) => ({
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
