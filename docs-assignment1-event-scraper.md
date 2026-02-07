## Assignment 1 – Event Scraper (MERN) – Brief Report

### Objective
Build an end‑to‑end MERN application that:
- Automatically scrapes public event sites for **Sydney, Australia**.
- Stores events in a database with rich metadata and status tags.
- Exposes a **public event listing site** with a “GET TICKETS” flow and email opt‑in.
- Provides a **Google OAuth–protected dashboard** to review, filter, and import events.

### Tech Stack
- **Backend**: Node.js, Express, MongoDB (Mongoose), node‑cron, Axios, Cheerio, Passport (Google OAuth).
- **Frontend**: React (Vite), TypeScript, React Router, Tailwind CSS.
- **Auth & Sessions**: express-session + Passport with Google OAuth 2.0.

### Data Model & Status Tags
Main collections:
- **Event**
  - Fields: `title`, `dateTime`, `venueName`, `address`, `city`, `description`, `category`, `tags`, `imageUrl`, `sourceName`, `originalUrl`, `lastScraped`, `status`, `imported`, `importedAt`, `importedBy`, `importNotes`, `lastSeenHash`.
  - Status tags:
    - **new** – first time event is discovered.
    - **updated** – core fields changed since last scrape (detected via hash diff).
    - **inactive** – not seen in the latest scrape / expired and not imported.
    - **imported** – explicitly imported via dashboard action.
- **OptIn**
  - Stores `email`, `consent`, `event` reference, `eventTitle`, `sourceUrl`.
- **User**
  - Stores `googleId`, `email`, `name`, `avatar` for authenticated admins.

### Scraping & Auto‑Update Logic
- Scrapers implemented for:
  - **Eventbrite Sydney** – `https://www.eventbrite.com/d/australia--sydney/events/`
  - **What’s On Sydney** – `https://whatson.cityofsydney.nsw.gov.au/`
  - **Meetup (Sydney)** – replaced by a curated fallback dataset branded “Meetup” because the public API now requires auth and returns 404.
- Implementation details:
  - Axios fetches HTML/JSON, Cheerio parses HTML pages.
  - Each scraper normalizes events into a common shape with `sourceId`, `sourceName`, `title`, `dateTime`, `venueName`, `city`, etc.
  - A `lastSeenHash` (SHA‑256 over key fields) is stored per event to detect changes.
- Scheduler:
  - `node-cron` runs the combined scrape job **hourly** and once at server startup.
  - For each scraped event:
    - If not in DB → **create** with status `new`.
    - If in DB with different hash → **update** fields, set status `updated`.
    - If unchanged → refresh `lastScraped` and keep status (or set `updated` if not imported).
  - After processing all sources, any event not seen in this run and not imported is marked **inactive**.

### Public Event Listing Website
- Route: `GET /api/events` with filters (city, keyword via Mongo text search, date range, status, limit).
- UI:
  - Modern dark theme with Tailwind CSS.
  - **Event cards** show:
    - Name, date/time, venue/location, short description, source, status tag, “Get Tickets” CTA.
  - Clicking **“Get Tickets”**:
    - Opens an **Opt‑in modal** asking for email and consent checkbox.
    - On submit, calls `/api/optins` to save `email`, `consent`, and `eventId`.
    - Then redirects user to the event’s `originalUrl` (source site).

### Google OAuth + Admin Dashboard
- Auth:
  - Google OAuth 2.0 via Passport.
  - Session‑based login; only authenticated users can access the dashboard UI and `/api/events/:id/import`.
- Dashboard features:
  - **Filters**:
    - City (default **Sydney**, free‑text for multi‑city readiness).
    - Keyword search (title/venue/description).
    - Date range (start/end).
  - **Views**:
    - Left: Table of events with key fields and status chips.
    - Right: Preview panel that shows full event details + source link.
  - **Actions**:
    - “Import to platform” button for the selected event:
      - Calls `/api/events/:id/import` with optional `importNotes`.
      - Sets `imported=true`, `importedAt`, `importedBy` (current user), `importNotes`, and status `imported`.

### End‑to‑End Pipeline Demonstrated
1. **Scrape**: Eventbrite / What’s On / Meetup fallback scrapers run on schedule and at startup.
2. **Store**: Events persisted to MongoDB with full metadata and status tags.
3. **Display**: Public frontend lists events with clean, responsive UI.
4. **Review**: Dashboard allows filtering, table browsing, and detail preview.
5. **Import**: Admin can import events with notes, changing status to `imported`.
6. **Tag Updates**: Subsequent scrapes update statuses to reflect new/updated/inactive vs imported.

