import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const paymentMethodSchema = new mongoose.Schema({
  type: { type: String, enum: ["UPI_BANK", "CARD"], required: true },
  label: { type: String, required: true }, // e.g., "HDFC Bank – 4821 · UPI Linked"
  sublabel: { type: String }, // e.g., "Instant UPI & IMPS transfer · Zero fee"
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    handle: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    avatar: {
      type: String,
      default: "https://api.dicebear.com/9.x/avataaars/svg?seed=Aarav",
    },
    bio: {
      type: String,
      default: "Exploring trips, splits, and good coffee.",
      maxlength: 160,
    },
    isVerified: { type: Boolean, default: true },

    // Wallet & Payment Settings
    walletBalance: { type: Number, default: 12450 }, // Default demo balance in INR
    paymentMethods: {
      type: [paymentMethodSchema],
      default: [
        {
          type: "UPI_BANK",
          label: "HDFC Bank – 4821 · UPI Linked",
          sublabel: "Instant UPI & IMPS transfer · Zero fee",
          isDefault: true,
        },
      ],
    },
    settings: {
      requireConfirmationPinOver: { type: Number, default: 2000 },
      enablePinConfirmation: { type: Boolean, default: true },
      autoAcceptSplitUnder: { type: Number, default: 500 },
      enableAutoAcceptSplit: { type: Boolean, default: false },
      aiAutoDetectSplits: { type: Boolean, default: true },
      aiScamShield: { type: Boolean, default: true },
      smartReply: { type: Boolean, default: true },
      fullResPhotos: { type: Boolean, default: true },
      desktopAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

// Hash password before saving
// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;