import { useEffect, useState } from "react";
import { api } from "../services/api";
import PulseLine from "../components/PulseLine";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => { api.get("/api/analytics/admin").then(setStats); }, []);

  if (!stats) return <PulseLine animate />;

  const cards = [
    ["Students", stats.totalStudents],
    ["Faculty", stats.totalFaculty],
    ["Notices posted", stats.totalNotices],
    ["Events live", stats.totalEvents],
  ];

  return (
    <div>
      <div className="dashboard-hero">
        <div>
          <div className="dashboard-pill">Campus overview</div>
          <h2 style={{ marginTop: 10 }}>Campus overview</h2>
          <p className="text-muted" style={{ marginTop: 8, maxWidth: 560 }}>
            A sharper snapshot of activity across the campus, designed to feel more alive and easier to scan.
          </p>
        </div>
        <div className="dashboard-card gentle-float" style={{ minWidth: 220, padding: "14px 18px" }}>
          <div className="text-muted">Live pulse</div>
          <div style={{ fontSize: 24, fontFamily: "var(--font-display)", color: "var(--cyan)" }}>{stats.totalNotices} notices</div>
        </div>
      </div>
      <PulseLine />

      <div className="grid-cards">
        {cards.map(([label, value]) => (
          <div className="dashboard-card" key={label}>
            <div className="text-muted">{label}</div>
            <div style={{ fontSize: 32, fontFamily: "var(--font-display)", color: "var(--amber)" }}>{value}</div>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 32 }}>Most viewed notices</h3>
      <div className="dashboard-card">
        {stats.mostViewedNotices.length === 0 ? (
          <p className="text-muted">No views recorded yet.</p>
        ) : stats.mostViewedNotices.map((n, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--ink-700)" }}>
            <span>{n.title}</span>
            <span className="badge badge-amber">{n.views} views</span>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 32 }}>Students by department</h3>
      <div className="dashboard-card">
        {stats.departmentActivity.map((d) => (
          <div key={d._id || "unassigned"} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--ink-700)" }}>
            <span>{d._id || "Unassigned"}</span>
            <span>{d.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
