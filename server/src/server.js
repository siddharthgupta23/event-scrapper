import express from "express";
import cors from "cors";
import session from "express-session";
import cookieParser from "cookie-parser";
import passport from "passport";

import { CLIENT_URL, PORT, SESSION_SECRET } from "./config.js";
import { connectDB } from "./db.js";
import { configurePassport } from "./auth.js";
import eventsRoute from "./routes/events.js";
import optinsRoute from "./routes/optins.js";
import authRoute from "./routes/auth.js";
import { scheduleScrapes } from "./scrapers/scrapeAll.js";

const app = express();

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }, // set secure true behind https
  })
);
app.use(passport.initialize());
app.use(passport.session());

configurePassport();

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api/events", eventsRoute);
app.use("/api/optins", optinsRoute);
app.use("/api/auth", authRoute);

const start = async () => {
  await connectDB();
  scheduleScrapes();
  app.listen(PORT, () => {
    console.log(`API ready on http://localhost:${PORT}`);
  });
};

start().catch((err) => {
  console.error("failed to start server", err);
  process.exit(1);
});
