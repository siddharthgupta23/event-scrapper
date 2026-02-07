import type { EventItem } from "../types";

type Props = {
  event: EventItem;
  onCta: () => void;
};

const statusColor: Record<string, string> = {
  new: "bg-emerald-500/20 text-emerald-300",
  updated: "bg-amber-500/20 text-amber-300",
  inactive: "bg-slate-500/20 text-slate-300",
  imported: "bg-sky-500/20 text-sky-200",
};

const EventCard = ({ event, onCta }: Props) => {
  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-lg shadow-slate-900/40">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-slate-400">{event.sourceName}</p>
          <h2 className="text-xl font-semibold text-white mt-1">{event.title}</h2>
        </div>
        {event.status && (
          <span className={`text-xs px-2 py-1 rounded-full ${statusColor[event.status] || "bg-slate-700 text-slate-200"}`}>
            {event.status}
          </span>
        )}
      </div>
      <div className="mt-3 space-y-1 text-sm text-slate-300">
        {event.dateTime && <p>{new Date(event.dateTime).toLocaleString()}</p>}
        {(event.venueName || event.address) && (
          <p className="text-slate-400">{[event.venueName, event.address].filter(Boolean).join(" · ")}</p>
        )}
      </div>
      {event.description && <p className="mt-3 text-sm text-slate-300 line-clamp-3">{event.description}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition"
          onClick={onCta}
        >
          Get Tickets
        </button>
        <a className="text-sm text-slate-400 hover:text-slate-200" href={event.originalUrl} target="_blank" rel="noreferrer">
          View source →
        </a>
      </div>
    </article>
  );
};

export default EventCard;
