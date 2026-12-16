import mongoose from "mongoose";

const memoryPhotoSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageUrl: { type: String, required: true },
    title: { type: String, required: true, trim: true }, // e.g., "Thukpa & Momos · Cafe 1947"
    daySection: {
      type: String,
      default: "Day 1 · Arrival",
    }, // e.g., "Day 2 · Old Manali & Solang Valley (Dec 9)"
    hasSplit: { type: Boolean, default: false },
    receiptAmount: { type: Number, default: 0 }, // e.g., 1800
    tags: [{ type: String }], // e.g., ["food", "cafe", "receipt"]
  },
  { timestamps: true }
);

const MemoryPhoto = mongoose.model("MemoryPhoto", memoryPhotoSchema);
export default MemoryPhoto;