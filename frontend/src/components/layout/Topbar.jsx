import { useAuth } from "../../hooks/useAuth";

export default function Topbar({ title, subtitle }) {
  const { user } = useAuth();

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header
      style={{
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        borderBottom: "1px solid var(--color-border)",
        backgroundColor: "var(--color-bg)",
        flexShrink: 0,
      }}
    >
      <div>
        <h1
          style={{
            fontSize: "20px",
            fontWeight: "700",
            color: "var(--color-text-primary)",
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              fontSize: "13px",
              color: "var(--color-text-secondary)",
              marginTop: "1px",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              backgroundColor: "var(--color-orange-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "13px",
              fontWeight: "700",
              color: "#fff",
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
          <div>
            <p
              style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "var(--color-text-primary)",
                lineHeight: 1,
              }}
            >
              {user?.name}
            </p>
            <p
              style={{
                fontSize: "11px",
                color: "var(--color-text-secondary)",
                marginTop: "2px",
              }}
            >
              {user?.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
