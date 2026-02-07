import crypto from "crypto";

export const hashEvent = (evt) => {
  const raw = [
    evt.title,
    evt.dateTime ? new Date(evt.dateTime).toISOString() : "",
    evt.venueName || "",
    evt.address || "",
    evt.description || "",
    evt.originalUrl || "",
  ].join("|");
  return crypto.createHash("sha256").update(raw).digest("hex");
};

export const normalizeCity = (city) => (city || "Sydney").trim();
