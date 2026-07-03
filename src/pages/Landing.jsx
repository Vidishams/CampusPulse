import { Link } from "react-router-dom";
import PulseLine from "../components/PulseLine";

export default function Landing() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", position: "relative" }}>
      <div className="dashboard-hero" style={{ maxWidth: 1040, width: "100%", padding: "36px 32px", display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 24, alignItems: "center", textAlign: "left" }}>
        <div>
          <span className="badge badge-amber">For students, faculty & admins</span>
          <h1 style={{ fontSize: 44, maxWidth: 680, margin: "16px 0 10px" }}>
            Stay updated without the noise.
          </h1>
          <p className="text-muted" style={{ maxWidth: 620, fontSize: 16, margin: 0 }}>
            CampusPulse turns college notices into clear, relevant updates so students can focus on what matters most and stay ahead.
          </p>
          <div style={{ width: 300, marginTop: 12 }}><PulseLine animate /></div>
          <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
            <Link to="/register" className="btn btn-primary">Create an account</Link>
            <Link to="/login" className="btn btn-ghost">Log in</Link>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ width: "100%", maxWidth: 320, borderRadius: 24, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.16)", boxShadow: "0 16px 36px rgba(0,0,0,0.16)", padding: 18 }}>
            <div style={{ borderRadius: 16, background: "linear-gradient(135deg, rgba(59,130,246,0.88), rgba(244,185,66,0.82))", padding: 14 }}>
              <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 12, padding: 14, color: "#14213d" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#2563eb", textTransform: "uppercase", letterSpacing: 1.4 }}>Smart campus view</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>Fast alerts for every update</div>
                <div style={{ fontSize: 12, marginTop: 6, color: "#4e5d7a" }}>Clean, relevant, and always current</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
              <div style={{ fontSize: 30 }}>💻</div>
              <div style={{ fontSize: 28 }}>📘</div>
              <div style={{ fontSize: 28 }}>📝</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-cards" style={{ marginTop: 44, maxWidth: 900, width: "100%" }}>
        <div className="dashboard-card">
          <h3>AI-summarized notices</h3>
          <p className="text-muted">Important dates and actions are turned into concise updates instantly.</p>
        </div>
        <div className="dashboard-card">
          <h3>Feeds tuned to you</h3>
          <p className="text-muted">Department, semester and interests decide what reaches your dashboard.</p>
        </div>
        <div className="dashboard-card">
          <h3>Instant updates</h3>
          <p className="text-muted">Faculty uploads a notice and eligible students see it right away.</p>
        </div>
      </div>
    </div>
  );
}
