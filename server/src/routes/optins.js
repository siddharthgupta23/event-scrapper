import { Router } from "express";
import { OptIn } from "../models/OptIn.js";
import { Event } from "../models/Event.js";

const router = Router();

router.post("/", async (req, res) => {
  const { email, consent, eventId } = req.body || {};
  if (!email || !eventId) return res.status(400).json({ message: "email and eventId required" });

  const event = await Event.findById(eventId);
  if (!event) return res.status(404).json({ message: "Event not found" });

  const optIn = await OptIn.create({
    email,
    consent: Boolean(consent),
    event: event._id,
    eventTitle: event.title,
    sourceUrl: event.originalUrl,
  });

  res.json(optIn);
});

export default router;
