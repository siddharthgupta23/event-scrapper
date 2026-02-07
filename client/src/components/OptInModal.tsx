import { useState } from "react";
import type { EventItem, OptInPayload } from "../types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: OptInPayload) => Promise<void>;
  event: EventItem | null;
};

const OptInModal = ({ open, onClose, onSubmit, event }: Props) => {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!open || !event) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ email, consent });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-xl bg-slate-900 border border-slate-800 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide">Get tickets</p>
            <h3 className="text-lg font-semibold text-white">{event.title}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>
        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <label className="block text-sm text-slate-300">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-sky-500 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="accent-sky-500" />
            I agree to receive updates about this event.
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-sky-500 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Continue to tickets"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OptInModal;
