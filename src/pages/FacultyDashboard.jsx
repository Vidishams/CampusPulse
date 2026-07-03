import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import PulseLine from "../components/PulseLine";

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/notices").then((all) => {
      setNotices(all.filter((n) => n.uploadedBy === user.id));
      setLoading(false);
    });
  }, [user.id]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this notice?")) return;
    await api.del(`/api/notices/${id}`);
    setNotices((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div>
      <div className="dashboard-hero">
        <div>
          <div className="dashboard-pill">Faculty workspace</div>
          <h2 style={{ marginTop: 10 }}>Your notices</h2>
          <p className="text-muted" style={{ marginTop: 8, maxWidth: 560 }}>
            Everything you’ve posted, now presented with a clearer, lighter workflow for daily updates.
          </p>
        </div>
        <Link to="/upload" className="btn btn-primary">+ New notice</Link>
      </div>
      <PulseLine />

      {loading ? <PulseLine animate /> : notices.length === 0 ? (
        <p className="text-muted">You haven't posted anything yet. Upload a PDF, image, or type one in directly.</p>
      ) : (
        <div className="grid-cards">
          {notices.map((n) => (
            <div key={n.id} className="dashboard-card">
              <span className="badge">{n.category}</span>
              <h3 style={{ marginTop: 10 }}>{n.title}</h3>
              <p className="text-muted">{n.summary}</p>
              <div style={{ fontSize: 12, color: "var(--paper-200)", marginBottom: 12 }}>
                Posted {new Date(n.uploadDate).toLocaleDateString()}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link to={`/notices/${n.id}`} className="btn btn-ghost">View</Link>
                <button className="btn btn-danger" onClick={() => handleDelete(n.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
