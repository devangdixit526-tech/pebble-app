import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      unique: true,
      default: () => `#PB-${Math.floor(1000 + Math.random() * 9000)}`,
    },
    type: {
      type: String,
      enum: ["PEER_TRANSFER", "SPLIT_SETTLEMENT", "WALLET_TOPUP", "WITHDRAWAL"],
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    amount: { type: Number, required: true },
    note: { type: String, trim: true },
    paymentSource: {
      type: String,
      enum: ["PEBBLE_WALLET", "UPI_BANK"],
      default: "PEBBLE_WALLET",
    },
    status: {
      type: String,
      enum: ["COMPLETED", "ESCROW_SETTLED", "PENDING"],
      default: "COMPLETED",
    },
    splitRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Split",
    },
  },
  { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;