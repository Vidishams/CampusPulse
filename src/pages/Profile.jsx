import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name, department: user.department || "", semester: user.semester || "",
    interests: (user.interests || []).join(", "),
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const updated = await api.put("/api/users/me", {
      ...form,
      semester: form.semester ? Number(form.semester) : null,
      interests: form.interests.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setUser(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ maxWidth: 420 }}>
      <h2>Your profile</h2>
      <form onSubmit={handleSubmit} className="card form-stack">
        <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input disabled value={user.email} /></label>
        <label>Role<input disabled value={user.role} /></label>
        <label>Department<input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></label>
        {user.role === "student" && (
          <>
            <label>Semester<input type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} /></label>
            <label>Interests<input value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} /></label>
          </>
        )}
        <button className="btn btn-primary">Save changes</button>
        {saved && <p style={{ color: "var(--cyan)" }}>Saved.</p>}
      </form>
    </div>
  );
}
