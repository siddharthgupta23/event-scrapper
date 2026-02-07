import { Router } from "express";
import passport from "passport";
import { CLIENT_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from "../config.js";
import { ensureAuthed } from "../auth.js";

const router = Router();

const authEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

router.get("/google", (req, res, next) => {
  if (!authEnabled) return res.status(503).json({ message: "Google OAuth not configured" });
  return passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
});

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${CLIENT_URL}/login?error=oauth`,
    successRedirect: CLIENT_URL,
  })
);

router.get("/me", (req, res) => {
  if (!req.user) return res.status(204).end();
  res.json(req.user);
});

router.post("/logout", ensureAuthed, (req, res) => {
  req.logout?.(() => {});
  req.session?.destroy?.(() => {});
  res.status(200).json({ ok: true });
});

export default router;
