import { useEffect, useState } from "react";
import { api } from "../services/api";
import NoticeCard from "../components/NoticeCard";
import PulseLine from "../components/PulseLine";

export default function StudentDashboard() {
  const [notices, setNotices] = useState([]);
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [feed, bookmarks] = await Promise.all([
      api.get("/api/notices/feed"),
      api.get("/api/bookmarks"),
    ]);
    setNotices(feed);
    setBookmarkedIds(new Set(bookmarks.map((b) => b.id)));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return load();
    setLoading(true);
    setNotices(await api.get(`/api/search?q=${encodeURIComponent(query)}`));
    setLoading(false);
  };

  const toggleBookmark = async (noticeId) => {
    if (bookmarkedIds.has(noticeId)) {
      await api.del(`/api/bookmarks/${noticeId}`);
      setBookmarkedIds((prev) => { const next = new Set(prev); next.delete(noticeId); return next; });
    } else {
      await api.post("/api/bookmarks", { noticeId });
      setBookmarkedIds((prev) => new Set(prev).add(noticeId));
    }
  };

  const upcomingDeadlines = notices
    .filter((n) => n.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  return (
    <div>
      <div className="dashboard-hero">
        <div>
          <div className="dashboard-pill">Personalized feed</div>
          <h2 style={{ marginTop: 10 }}>Your feed</h2>
          <p className="text-muted" style={{ marginTop: 8, maxWidth: 580 }}>
            Notices matched to your department, semester and interests — now with a brighter, smoother experience.
          </p>
        </div>
        <div className="dashboard-card gentle-float" style={{ minWidth: 220, padding: "14px 18px" }}>
          <div className="text-muted">Today’s focus</div>
          <div style={{ fontSize: 24, fontFamily: "var(--font-display)", color: "var(--cyan)" }}>{notices.length} notices</div>
        </div>
      </div>
      <PulseLine />

      <form onSubmit={handleSearch} className="dashboard-search">
        <input
          placeholder='Try "AI workshops" or "placement drives this month"'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn btn-secondary">Search</button>
      </form>

      {upcomingDeadlines.length > 0 && (
        <div className="dashboard-card" style={{ marginBottom: 20 }}>
          <h3>Nearest deadlines</h3>
          {upcomingDeadlines.map((n) => (
            <div key={n.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--ink-700)" }}>
              <span>{n.title}</span>
              <span className="badge badge-amber">{new Date(n.deadline).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <PulseLine animate />
      ) : notices.length === 0 ? (
        <p className="text-muted">No notices match yet — check back once faculty post updates for your department.</p>
      ) : (
        <div className="grid-cards">
          {notices.map((n) => (
            <NoticeCard key={n.id} notice={n} onBookmark={toggleBookmark} bookmarked={bookmarkedIds.has(n.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
