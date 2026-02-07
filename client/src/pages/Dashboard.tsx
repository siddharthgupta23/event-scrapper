import { useEffect, useMemo, useState } from "react";
import { fetchEvents, getCurrentUser, importEvent } from "../api";
import type { EventItem } from "../types";
import { useNavigate } from "react-router-dom";

const statusClasses: Record<string, string> = {
  new: "bg-emerald-500/20 text-emerald-200",
  updated: "bg-amber-500/20 text-amber-200",
  inactive: "bg-slate-500/20 text-slate-200",
  imported: "bg-sky-500/20 text-sky-200",
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [filters, setFilters] = useState({ city: "Sydney", q: "", startDate: "", endDate: "" });
  const [loading, setLoading] = useState(true);
  const [importNotes, setImportNotes] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      const u = await getCurrentUser();
      if (!u) {
        navigate("/");
        return;
      }
      setUser(u);
    };
    loadUser();
  }, [navigate]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await fetchEvents({
        city: filters.city,
        q: filters.q || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        limit: 200,
      });
      setEvents(res);
      setSelected(res[0] || null);
      setLoading(false);
    };
    load();
  }, [filters]);

  const importAction = async () => {
    if (!selected) return;
    const updated = await importEvent(selected._id, { notes: importNotes });
    setEvents((prev) => prev.map((e) => (e._id === updated._id ? updated : e)));
    setSelected(updated);
    setImportNotes("");
  };

  const filtered = useMemo(() => events, [events]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-semibold">Dashboard</h1>
            <p className="text-sm text-slate-400">Review, filter, and import events.</p>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="text-sm text-slate-300 hover:text-white">
              Public site
            </a>
            {user && (
              <div className="flex items-center gap-2 text-sm text-slate-200">
                <span className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-xs">
                  {user.name?.[0] || "U"}
                </span>
                {user.email}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 lg:grid-cols-[2fr,1.2fr]">
        <section className="space-y-4">
          <div className="grid gap-3 md:grid-cols-4">
            <input
              value={filters.city}
              onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              placeholder="City"
            />
            <input
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none md:col-span-2"
              placeholder="Search title/venue/description"
            />
            <button
              onClick={() => setFilters({ city: "Sydney", q: "", startDate: "", endDate: "" })}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-200 hover:border-sky-500"
            >
              Reset
            </button>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
            />
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            <div className="grid grid-cols-[1.4fr,1fr,1fr,0.7fr] border-b border-slate-800 px-3 py-2 text-xs uppercase tracking-wide text-slate-400">
              <div>Title</div>
              <div>Date</div>
              <div>Venue</div>
              <div>Status</div>
            </div>
            <div className="max-h-[520px] overflow-y-auto divide-y divide-slate-800">
              {loading ? (
                <div className="p-4 text-sm text-slate-300">Loading…</div>
              ) : filtered.length === 0 ? (
                <div className="p-4 text-sm text-slate-300">No events</div>
              ) : (
                filtered.map((evt) => (
                  <button
                    key={evt._id}
                    className={`grid w-full grid-cols-[1.4fr,1fr,1fr,0.7fr] px-3 py-3 text-left text-sm transition hover:bg-slate-800 ${
                      selected?._id === evt._id ? "bg-slate-800/80" : ""
                    }`}
                    onClick={() => setSelected(evt)}
                  >
                    <div className="pr-3">{evt.title}</div>
                    <div className="text-slate-300">{evt.dateTime ? new Date(evt.dateTime).toLocaleString() : "TBA"}</div>
                    <div className="text-slate-300">
                      {[evt.venueName, evt.address].filter(Boolean).join(" · ") || "—"}
                    </div>
                    <div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${statusClasses[evt.status || ""] || "bg-slate-700 text-slate-100"}`}
                      >
                        {evt.status}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            {selected ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">{selected.sourceName}</p>
                    <h3 className="text-lg font-semibold text-white">{selected.title}</h3>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${statusClasses[selected.status || ""] || "bg-slate-700 text-slate-100"}`}
                  >
                    {selected.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-300">{selected.description || "No description."}</p>
                <div className="mt-3 space-y-1 text-sm text-slate-400">
                  {selected.dateTime && <p>{new Date(selected.dateTime).toLocaleString()}</p>}
                  {(selected.venueName || selected.address) && (
                    <p>{[selected.venueName, selected.address].filter(Boolean).join(" · ")}</p>
                  )}
                  <p>Source: {selected.sourceName}</p>
                  <a className="text-sky-400 hover:text-sky-300" href={selected.originalUrl} target="_blank" rel="noreferrer">
                    Open source page →
                  </a>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-300">Select an event to preview.</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h4 className="text-sm font-semibold text-white">Import to platform</h4>
            <p className="mt-1 text-xs text-slate-400">Marks the event as imported and stores notes.</p>
            <textarea
              value={importNotes}
              onChange={(e) => setImportNotes(e.target.value)}
              placeholder="Import notes (optional)"
              className="mt-3 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
            />
            <button
              onClick={importAction}
              disabled={!selected}
              className="mt-3 w-full rounded-lg bg-sky-500 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
            >
              Import selected event
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default Dashboard;
