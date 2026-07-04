import Topbar from "../../components/layout/Topbar";

export default function Dashboard() {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Topbar
        title="Dashboard"
        subtitle="Overview of your helpdesk performance and ticket activity."
      />
      <main style={{ flex: 1, padding: "28px", overflowY: "auto" }}>
        <p style={{ color: "var(--color-text-secondary)" }}>Em construção...</p>
      </main>
    </div>
  );
}
