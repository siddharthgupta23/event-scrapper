import cron from "node-cron";
import { Event } from "../models/Event.js";
import { hashEvent } from "./helpers.js";
import { scrapeEventbriteSydney } from "./eventbrite.js";
import { scrapeMeetupSydney } from "./meetup.js";
import { scrapeWhatsOnSydney } from "./whatson.js";

const SOURCES = [
  { name: "eventbrite", fn: scrapeEventbriteSydney },
  { name: "meetup", fn: scrapeMeetupSydney },
  { name: "whatson", fn: scrapeWhatsOnSydney },
];

export const runScrapeOnce = async () => {
  const runStartedAt = new Date();
  const seen = new Set();

  for (const source of SOURCES) {
    const events = await source.fn();
    for (const evt of events) {
      const key = `${evt.sourceName}:${evt.sourceId || evt.originalUrl}`;
      seen.add(key);
      const hash = hashEvent(evt);
      const existing = await Event.findOne({
        sourceName: evt.sourceName,
        $or: [{ sourceId: evt.sourceId }, { originalUrl: evt.originalUrl }],
      });

      if (!existing) {
        await Event.create({
          ...evt,
          status: "new",
          lastSeenHash: hash,
          lastScraped: runStartedAt,
        });
        continue;
      }

      if (existing.lastSeenHash !== hash) {
        existing.set({
          ...evt,
          status: "updated",
          lastSeenHash: hash,
          lastScraped: runStartedAt,
        });
        await existing.save();
      } else {
        existing.set({ lastScraped: runStartedAt });
        if (existing.status !== "imported") {
          existing.status = "updated";
        }
        await existing.save();
      }
    }
  }

  // mark inactive events not seen this run
  await Event.updateMany(
    {
      lastScraped: { $lt: runStartedAt },
      status: { $ne: "imported" },
    },
    { status: "inactive" }
  );
};

export const scheduleScrapes = () => {
  cron.schedule("0 * * * *", () => {
    runScrapeOnce().catch((err) => console.error("scrape error", err));
  });
  // run immediately on boot
  runScrapeOnce().catch((err) => console.error("scrape error", err));
};
