import Message from "../models/Message.js";
import Trip from "../models/Trip.js";
import { parseExpenseWithGemini } from "../utils/aiService.js";

// @desc    Send a message in a Trip group chat (with Gemini AI expense detection)
// @route   POST /api/chats/:tripId/messages
export const sendMessage = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ success: false, message: "Message text is required" });
    }

    const trip = await Trip.findById(tripId).populate("members", "name handle");
    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const aiDetectedExpense = await parseExpenseWithGemini(text, trip.members);

    const message = await Message.create({
      trip: tripId,
      sender: req.user._id,
      text,
      aiDetectedExpense,
    });

    trip.lastActivityText = aiDetectedExpense.detected
      ? `AI detected bill · ₹${aiDetectedExpense.amount}`
      : `${req.user.name.split(" ")[0]}: ${text.slice(0, 28)}`;
    await trip.save();

    const populatedMsg = await Message.findById(message._id).populate(
      "sender",
      "name handle avatar"
    );

    res.status(201).json({ success: true, message: populatedMsg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all messages for a Trip
// @route   GET /api/chats/:tripId/messages
export const getTripMessages = async (req, res) => {
  try {
    const { tripId } = req.params;
    const messages = await Message.find({ trip: tripId })
      .populate("sender", "name handle avatar")
      .sort({ createdAt: 1 });

    res.status(200).json({ success: true, count: messages.length, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};