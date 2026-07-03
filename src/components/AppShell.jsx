import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useRealtimeNotifications } from "../hooks/useRealtimeNotifications";

const LINKS_BY_ROLE = {
  student: [
    ["/dashboard", "Dashboard"],
    ["/events", "Events"],
    ["/placements", "Placements"],
    ["/bookmarks", "Bookmarks"],
    ["/assistant", "AI Assistant"],
    ["/clubs", "Clubs"],
    ["/profile", "Profile"],
  ],
  faculty: [
    ["/dashboard", "Dashboard"],
    ["/upload", "Upload Notice"],
    ["/events", "Events"],
    ["/clubs", "Clubs"],
    ["/profile", "Profile"],
  ],
  admin: [
    ["/dashboard", "Dashboard"],
    ["/analytics", "Analytics"],
    ["/upload", "Upload Notice"],
    ["/events", "Events"],
    ["/clubs", "Clubs"],
    ["/profile", "Profile"],
  ],
};

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const liveNotifications = useRealtimeNotifications();
  const links = LINKS_BY_ROLE[user?.role] || [];
  const [theme, setTheme] = useState(() => localStorage.getItem("campuspulse-theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("campuspulse-theme", theme);
  }, [theme]);

  return (
    <div className="app-shell">
      <div className="floating-elements" aria-hidden="true">
        <div className="floating-item" style={{ top: "10%", left: "18%" }}>📘</div>
        <div className="floating-item" style={{ top: "22%", right: "8%" }}>✏️</div>
        <div className="floating-item" style={{ bottom: "18%", left: "12%" }}>💻</div>
        <div className="floating-item" style={{ bottom: "12%", right: "16%" }}>📚</div>
      </div>
      <aside className="sidebar">
        <div className="dashboard-pill" style={{ alignSelf: "flex-start", marginBottom: 8 }}>Live campus pulse</div>
        <div style={{ padding: "8px 12px 20px" }}>
          <strong style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>CampusPulse</strong>
          <div className="text-muted" style={{ textTransform: "capitalize", marginTop: 4 }}>{user?.role} view</div>
        </div>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}>
            {label}
          </NavLink>
        ))}
        <div style={{ marginTop: "auto", paddingTop: 20 }}>
          <button className="btn btn-ghost" style={{ width: "100%" }} onClick={() => { logout(); navigate("/login"); }}>
            Log out
          </button>
        </div>
      </aside>

      <div>
        <div className="topbar">
          <div className="text-muted">Keep your day moving with fresh updates.</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button className="theme-toggle" onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}>
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </button>
            <NavLink to="/notifications" className="sidebar-link" style={{ position: "relative" }}>
              🔔 Notifications
              {liveNotifications.length > 0 && (
                <span className="badge badge-amber" style={{ marginLeft: 8 }}>{liveNotifications.length} new</span>
              )}
            </NavLink>
          </div>
        </div>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
