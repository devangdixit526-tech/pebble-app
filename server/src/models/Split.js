import mongoose from "mongoose";

const participantShareSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ["PENDING", "PAID"],
    default: "PENDING",
  },
  paidAt: { type: Date },
});

const splitSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    totalAmount: { type: Number, required: true },
    note: { type: String, required: true, trim: true }, // e.g., "Thukpa & momos at Cafe 1947"
    aiDetected: { type: Boolean, default: false },
    participants: [participantShareSchema],
  },
  { timestamps: true }
);

const Split = mongoose.model("Split", splitSchema);
export default Split;