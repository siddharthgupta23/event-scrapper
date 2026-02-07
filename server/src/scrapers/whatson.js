import axios from "axios";
import * as cheerio from "cheerio";
import { normalizeCity } from "./helpers.js";

const FALLBACK = [
  {
    sourceId: "whatson-fallback-1",
    sourceName: "WhatsOnSydney",
    title: "Art Walk at The Rocks",
    dateTime: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    venueName: "The Rocks",
    address: "The Rocks, Sydney NSW",
    city: "Sydney",
    description: "Local artists and pop-up galleries.",
    category: "Art",
    imageUrl: "",
    originalUrl: "https://whatson.cityofsydney.nsw.gov.au/",
    tags: ["art", "walk"],
  },
];

export const scrapeWhatsOnSydney = async () => {
  const url = "https://whatson.cityofsydney.nsw.gov.au/";
  try {
    const { data } = await axios.get(url, {
      headers: { "User-Agent": "Mozilla/5.0 (event-scraper-demo)" },
      timeout: 15000,
    });
    const $ = cheerio.load(data);
    const events = [];

    $("article a[href*='/events/']").each((_, el) => {
      const anchor = $(el);
      const title = anchor.find("h3").text().trim();
      const href = anchor.attr("href");
      const date = anchor.find("p").text().trim();

      if (!title || !href) return;
      events.push({
        sourceId: href,
        sourceName: "WhatsOnSydney",
        title,
        dateTime: date || null,
        venueName: "",
        address: "",
        city: normalizeCity("Sydney"),
        description: "",
        category: "",
        imageUrl: "",
        originalUrl: href.startsWith("http") ? href : `https://whatson.cityofsydney.nsw.gov.au${href}`,
        tags: [],
      });
    });

    if (events.length === 0) return FALLBACK;
    return events;
  } catch (err) {
    console.warn("WhatsOn scrape failed, using fallback", err.message);
    return FALLBACK;
  }
};
