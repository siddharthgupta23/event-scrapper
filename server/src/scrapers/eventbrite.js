import axios from "axios";
import * as cheerio from "cheerio";
import { normalizeCity } from "./helpers.js";

const FALLBACK = [
  {
    sourceId: "eventbrite-fallback-1",
    sourceName: "Eventbrite",
    title: "Harbour Lights Music Night",
    dateTime: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
    venueName: "Sydney Opera House",
    address: "Bennelong Point, Sydney NSW",
    city: "Sydney",
    description: "Live music overlooking the harbour.",
    category: "Music",
    imageUrl: "",
    originalUrl: "https://www.eventbrite.com.au/",
    tags: ["music", "live"],
  },
];

export const scrapeEventbriteSydney = async () => {
  const url = "https://www.eventbrite.com/d/australia--sydney/events/";
  try {
    const { data } = await axios.get(url, {
      headers: { "User-Agent": "Mozilla/5.0 (event-scraper-demo)" },
      timeout: 15000,
    });
    const $ = cheerio.load(data);
    const events = [];

    $("a.eds-event-card-content__action-link").each((_, el) => {
      const anchor = $(el);
      const title = anchor.find("div.eds-event-card__formatted-name--is-clamped").text().trim();
      const dateText = anchor.find("div.eds-text-bs--fixed").first().text().trim();
      const venueText = anchor.find("div.card-text--truncated__one").text().trim();
      const imageUrl = anchor.find("img").attr("src") || "";
      const href = anchor.attr("href");

      if (!title || !href) return;
      events.push({
        sourceId: href,
        sourceName: "Eventbrite",
        title,
        dateTime: dateText || null,
        venueName: venueText || "",
        address: "",
        city: normalizeCity("Sydney"),
        description: "",
        category: "",
        imageUrl,
        originalUrl: href.startsWith("http") ? href : `https://www.eventbrite.com${href}`,
        tags: [],
      });
    });

    if (events.length === 0) return FALLBACK;
    return events;
  } catch (err) {
    console.warn("Eventbrite scrape failed, using fallback", err.message);
    return FALLBACK;
  }
};
