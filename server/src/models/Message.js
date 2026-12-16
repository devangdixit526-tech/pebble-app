import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: { type: String, required: true, trim: true },
    aiDetectedExpense: {
      detected: { type: Boolean, default: false },
      amount: { type: Number, default: 0 },
      note: { type: String },
      suggestedSplitCount: { type: Number, default: 0 },
      participantHandles: [{ type: String }],
    },
  },
  { timestamps: true }
);

const Message = mongoose.model("Message", messageSchema);
export default Message;