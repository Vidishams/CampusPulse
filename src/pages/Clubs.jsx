import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import PulseLine from "../components/PulseLine";

export default function Clubs() {
  const { user } = useAuth();
  const [clubs, setClubs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  const load = () => api.get("/api/clubs").then(setClubs);
  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post("/api/clubs", form);
    setShowForm(false);
    setForm({ name: "", description: "" });
    load();
  };

  const join = async (clubId) => {
    await api.post(`/api/clubs/${clubId}/join`);
    load();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Clubs</h2>
        {(user.role === "faculty" || user.role === "admin") && (
          <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
            {showForm ? "Cancel" : "+ New club"}
          </button>
        )}
      </div>
      <PulseLine />

      {showForm && (
        <form onSubmit={handleCreate} className="card form-stack" style={{ marginBottom: 24 }}>
          <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <button className="btn btn-primary">Create club</button>
        </form>
      )}

      <div className="grid-cards">
        {clubs.map((c) => (
          <div className="card" key={c.id}>
            <h3>{c.name}</h3>
            <p className="text-muted">{c.description}</p>
            <div className="text-muted" style={{ fontSize: 12, marginBottom: 10 }}>{c.members.length} members</div>
            {user.role === "student" && !c.members.includes(user.id) && (
              <button className="btn btn-secondary" onClick={() => join(c.id)}>Join club</button>
            )}
            {user.role === "student" && c.members.includes(user.id) && (
              <span className="badge badge-amber">Member</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
