import { useEffect, useState } from "react";
import { fetchEvents, submitOptIn, getCurrentUser } from "./api";
import type { EventItem, OptInPayload } from "./types";
import EventCard from "./components/EventCard";
import OptInModal from "./components/OptInModal";
import Header from "./components/Header";

function App() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [optInOpen, setOptInOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchEvents();
        setEvents(res);
      } finally {
        setLoading(false);
      }
    };
    const loadUser = async () => {
      const u = await getCurrentUser();
      setUser(u);
    };
    load();
    loadUser();
  }, []);

  const openOptIn = (evt: EventItem) => {
    setSelected(evt);
    setOptInOpen(true);
  };

  const handleOptIn = async (payload: OptInPayload) => {
    if (!selected) return;
    await submitOptIn({ ...payload, eventId: selected._id });
    setOptInOpen(false);
    window.location.href = selected.originalUrl;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header user={user} />
      <main className="max-w-6xl mx-auto px-4 pb-16">
        <section className="py-10">
          <div className="flex items-baseline gap-2">
            <h1 className="text-3xl font-semibold">Sydney Events</h1>
            <span className="text-sm text-slate-400">Auto-updated feed</span>
          </div>
          <p className="text-slate-400 mt-2">
            Fresh events scraped from public sources. Click “Get Tickets” to continue to the original listing.
          </p>
        </section>

        {loading ? (
          <div className="text-slate-300">Loading events…</div>
        ) : events.length === 0 ? (
          <div className="text-slate-300">No events found.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {events.map((evt) => (
              <EventCard key={evt._id || evt.originalUrl} event={evt} onCta={() => openOptIn(evt)} />
            ))}
          </div>
        )}
      </main>

      <OptInModal open={optInOpen} onClose={() => setOptInOpen(false)} onSubmit={handleOptIn} event={selected} />
    </div>
  );
}

export default App;
