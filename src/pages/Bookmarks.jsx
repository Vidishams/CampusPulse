import { useEffect, useState } from "react";
import { api } from "../services/api";
import NoticeCard from "../components/NoticeCard";
import PulseLine from "../components/PulseLine";

export default function Bookmarks() {
  const [notices, setNotices] = useState(null);

  const load = () => api.get("/api/bookmarks").then(setNotices);
  useEffect(load, []);

  const removeBookmark = async (id) => {
    await api.del(`/api/bookmarks/${id}`);
    setNotices((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div>
      <h2>Saved notices</h2>
      <PulseLine />
      {!notices ? <PulseLine animate /> : notices.length === 0 ? (
        <p className="text-muted">Nothing saved yet. Tap the star on any notice to keep it here.</p>
      ) : (
        <div className="grid-cards">
          {notices.map((n) => <NoticeCard key={n.id} notice={n} onBookmark={removeBookmark} bookmarked />)}
        </div>
      )}
    </div>
  );
}
