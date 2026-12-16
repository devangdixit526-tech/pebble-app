import mongoose from "mongoose";

const tripSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true }, // e.g., "Manali Winter Trek"
    subtitle: { type: String, trim: true }, // e.g., "Dec 8-9 · 4 travelers"
    coverAvatar: {
      type: String,
      default: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=200",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    aiRecap: {
      summary: {
        type: String,
        default: "2 days exploring local cafes and scenic trails.",
      },
      spotsCount: { type: Number, default: 4 },
    },
    lastActivityText: { type: String, default: "Trip created" },
  },
  { timestamps: true }
);

const Trip = mongoose.model("Trip", tripSchema);
export default Trip;