import { Router } from "express";
import { Event } from "../models/Event.js";
import { ensureAuthed } from "../auth.js";

const router = Router();

router.get("/", async (req, res) => {
  const {
    city = "Sydney",
    q,
    startDate,
    endDate,
    status,
    limit = 50,
  } = req.query;

  const filter = { city };
  if (status) filter.status = status;
  if (startDate || endDate) {
    filter.dateTime = {};
    if (startDate) filter.dateTime.$gte = new Date(startDate);
    if (endDate) filter.dateTime.$lte = new Date(endDate);
  }
  if (q) {
    filter.$text = { $search: q };
  }

  const events = await Event.find(filter)
    .sort({ dateTime: 1 })
    .limit(Math.min(Number(limit) || 50, 200));
  res.json(events);
});

router.get("/:id", async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Not found" });
  res.json(event);
});

router.post("/:id/import", ensureAuthed, async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Not found" });
  event.imported = true;
  event.importedAt = new Date();
  event.importedBy = req.user?.email || "admin";
  event.importNotes = req.body?.notes || "";
  event.status = "imported";
  await event.save();
  res.json(event);
});

export default router;
