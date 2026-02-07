import dotenv from "dotenv";

dotenv.config();

export const {
  PORT = 5000,
  MONGO_URI = "mongodb://127.0.0.1:27017/event_scraper",
  SESSION_SECRET = "devsecret",
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL = "http://localhost:5000/api/auth/google/callback",
  CLIENT_URL = "http://localhost:5173",
} = process.env;
