import Split from "../models/Split.js";
import Trip from "../models/Trip.js";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

// @desc    Create a new Bill Split inside a Trip
// @route   POST /api/splits
export const createSplit = async (req, res) => {
  try {
    const { tripId, totalAmount, note, participantHandles, aiDetected } = req.body;

    if (!tripId || !totalAmount || !note || !participantHandles?.length) {
      return res.status(400).json({
        success: false,
        message: "tripId, totalAmount, note, and participantHandles are required",
      });
    }

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const formattedHandles = participantHandles.map((h) =>
      h.startsWith("@") ? h.toLowerCase() : `@${h.toLowerCase()}`
    );
    const users = await User.find({ handle: { $in: formattedHandles } });

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: "No valid participants found" });
    }

    const perPersonShare = Math.round((totalAmount / users.length) * 100) / 100;

    const participants = users.map((u) => ({
      user: u._id,
      amount: perPersonShare,
      // Agar creator khud participant list mein hai toh uska share already paid maana jayega
      status: u._id.equals(req.user._id) ? "PAID" : "PENDING",
      paidAt: u._id.equals(req.user._id) ? new Date() : undefined,
    }));

    const split = await Split.create({
      trip: tripId,
      createdBy: req.user._id,
      totalAmount,
      note,
      aiDetected: aiDetected || false,
      participants,
    });

    trip.lastActivityText = `${req.user.name.split(" ")[0]}: Pending split · ₹${perPersonShare}`;
    await trip.save();

    const populatedSplit = await Split.findById(split._id)
      .populate("createdBy", "name handle avatar")
      .populate("participants.user", "name handle avatar");

    res.status(201).json({ success: true, split: populatedSplit });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Trip Ledger (You owe, You are owed, and all splits)
// @route   GET /api/splits/trip/:tripId
export const getTripLedger = async (req, res) => {
  try {
    const { tripId } = req.params;
    const splits = await Split.find({ trip: tripId })
      .populate("createdBy", "name handle avatar")
      .populate("participants.user", "name handle avatar")
      .sort({ createdAt: -1 });

    let youOwe = 0;
    let youAreOwed = 0;

    splits.forEach((split) => {
      const isCreator = split.createdBy._id.equals(req.user._id);

      split.participants.forEach((p) => {
        if (p.status === "PENDING") {
          if (isCreator && !p.user._id.equals(req.user._id)) {
            youAreOwed += p.amount;
          } else if (!isCreator && p.user._id.equals(req.user._id)) {
            youOwe += p.amount;
          }
        }
      });
    });

    res.status(200).json({
      success: true,
      ledger: { youOwe, youAreOwed },
      splits,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Settle logged-in user's pending share in a split
// @route   POST /api/splits/:splitId/settle
export const settleSplitShare = async (req, res) => {
  try {
    const { splitId } = req.params;
    const { paymentSource = "PEBBLE_WALLET" } = req.body;

    const split = await Split.findById(splitId);
    if (!split) {
      return res.status(404).json({ success: false, message: "Split not found" });
    }

    const participantEntry = split.participants.find((p) =>
      p.user.equals(req.user._id)
    );

    if (!participantEntry) {
      return res.status(400).json({ success: false, message: "You are not part of this split" });
    }
    if (participantEntry.status === "PAID") {
      return res.status(400).json({ success: false, message: "Your share is already paid" });
    }

    const payer = await User.findById(req.user._id);
    const receiver = await User.findById(split.createdBy);

    if (paymentSource === "PEBBLE_WALLET" && payer.walletBalance < participantEntry.amount) {
      return res.status(400).json({ success: false, message: "Insufficient Pebble Wallet balance" });
    }

    // Update balances
    if (paymentSource === "PEBBLE_WALLET") {
      payer.walletBalance -= participantEntry.amount;
      await payer.save();
    }
    receiver.walletBalance += participantEntry.amount;
    await receiver.save();

    // Mark participant share as PAID
    participantEntry.status = "PAID";
    participantEntry.paidAt = new Date();
    await split.save();

    // Log Transaction
    const transaction = await Transaction.create({
      type: "SPLIT_SETTLEMENT",
      sender: payer._id,
      receiver: receiver._id,
      amount: participantEntry.amount,
      note: `Split settled: ${split.note}`,
      paymentSource,
      status: "COMPLETED",
      splitRef: split._id,
    });

    res.status(200).json({
      success: true,
      message: `Paid ₹${participantEntry.amount} successfully`,
      updatedWalletBalance: payer.walletBalance,
      transaction,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};