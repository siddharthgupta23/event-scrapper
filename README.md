## Event Scraper (MERN)

Minimal MERN app that auto-scrapes Sydney events, stores them in MongoDB, and serves a public listing plus a Google OAuth–protected dashboard.

### Prerequisites
- Node 18+
- MongoDB (local or remote). For local dev, default URI is `mongodb://127.0.0.1:27017/event_scraper`.
- Google OAuth credentials (for dashboard login).

### Setup
1) Install server deps
```bash
cd server
npm install
cp .env.example .env
# fill GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET if available
npm run dev
```

2) Install client deps
```bash
cd ../client
npm install
cp .env.example .env
npm run dev
```

3) Browse
- Public site: http://localhost:5173
- Dashboard (requires Google login): http://localhost:5173/dashboard → triggers Google OAuth at server.

### Notes
- Scrapers: Eventbrite, Meetup, and WhatsOnSydney (with safe fallbacks). Runs hourly via node-cron and once on boot.
- Status tags: new, updated, inactive, imported. Import action stored with importedAt/importedBy/importNotes.
- GET TICKETS flow asks for email + consent, saves to DB, then redirects to source URL.
