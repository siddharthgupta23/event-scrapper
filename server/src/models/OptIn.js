import mongoose from "mongoose";

const OptInSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, index: true },
    consent: { type: Boolean, default: false },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    eventTitle: { type: String },
    sourceUrl: { type: String },
  },
  { timestamps: true }
);

export const OptIn = mongoose.model("OptIn", OptInSchema);
