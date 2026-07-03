import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const DEPARTMENTS = ["Computer Science", "Electronics", "Mechanical", "Civil", "Electrical", "Other"];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", role: "student",
    department: DEPARTMENTS[0], semester: 1, interests: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register({
        ...form,
        semester: Number(form.semester),
        interests: form.interests.split(",").map((s) => s.trim()).filter(Boolean),
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 0" }}>
      <form onSubmit={handleSubmit} className="card form-stack" style={{ width: 420 }}>
        <h2>Create your account</h2>
        <label>Full name
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>Email
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>Password
          <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <label>I am a
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>Department
          <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        {form.role === "student" && (
          <>
            <label>Semester
              <input type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
            </label>
            <label>Interests (comma separated)
              <input placeholder="AI, Robotics, Web Dev" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} />
            </label>
          </>
        )}
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
        <p className="text-muted">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
