import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
  {
    sourceId: { type: String, index: true },
    sourceName: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    category: { type: String },
    tags: [{ type: String }],
    dateTime: { type: Date },
    venueName: { type: String },
    address: { type: String },
    city: { type: String, default: "Sydney" },
    imageUrl: { type: String },
    originalUrl: { type: String, required: true },
    status: {
      type: String,
      enum: ["new", "updated", "inactive", "imported"],
      default: "new",
      index: true,
    },
    imported: { type: Boolean, default: false },
    importedAt: { type: Date },
    importedBy: { type: String },
    importNotes: { type: String },
    lastScraped: { type: Date, default: Date.now },
    lastSeenHash: { type: String },
  },
  { timestamps: true }
);

EventSchema.index({ city: 1, dateTime: 1 });
EventSchema.index({ title: "text", description: "text", venueName: "text" });

export const Event = mongoose.model("Event", EventSchema);
