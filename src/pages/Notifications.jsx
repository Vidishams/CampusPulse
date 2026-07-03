import { useEffect, useState } from "react";
import { api } from "../services/api";
import PulseLine from "../components/PulseLine";

export default function Notifications() {
  const [items, setItems] = useState(null);

  const load = () => api.get("/api/notifications").then(setItems);
  useEffect(load, []);

  const markAllRead = async () => {
    await api.patch("/api/notifications/read-all");
    load();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Notifications</h2>
        <button className="btn btn-ghost" onClick={markAllRead}>Mark all read</button>
      </div>
      <PulseLine />
      {!items ? <PulseLine animate /> : items.length === 0 ? (
        <p className="text-muted">You're all caught up.</p>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          {items.map((n) => (
            <div key={n.id} style={{
              padding: "14px 20px", borderBottom: "1px solid var(--ink-700)",
              background: n.isRead ? "transparent" : "var(--ink-800)",
            }}>
              <div>{n.message}</div>
              <div className="text-muted" style={{ fontSize: 12 }}>{new Date(n.createdAt).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
