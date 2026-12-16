import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

// @desc    Send instant peer payment (with AI Scam Shield check)
// @route   POST /api/payments/send
export const sendMoney = async (req, res) => {
  try {
    const {
      recipientHandle,
      amount,
      note,
      paymentSource = "PEBBLE_WALLET",
      confirmHighValue = false,
    } = req.body;

    if (!recipientHandle || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid recipientHandle and positive amount are required",
      });
    }

    const cleanHandle = recipientHandle.startsWith("@")
      ? recipientHandle.toLowerCase()
      : `@${recipientHandle.toLowerCase()}`;

    const sender = await User.findById(req.user._id);
    const receiver = await User.findOne({ handle: cleanHandle });

    if (!receiver) {
      return res.status(404).json({ success: false, message: "Recipient not found" });
    }
    if (sender._id.equals(receiver._id)) {
      return res.status(400).json({ success: false, message: "Cannot send money to yourself" });
    }

    // AI Scam & Safety Shield check for high-value transfers (> ₹10,000)
    if (sender.settings.aiScamShield && amount > 10000 && !confirmHighValue) {
      return res.status(200).json({
        success: false,
        requiresShieldConfirmation: true,
        warning: `High-value transfer (₹${amount}) detected. Please confirm handover/recipient details before releasing funds.`,
      });
    }

    if (paymentSource === "PEBBLE_WALLET" && sender.walletBalance < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient Pebble Wallet balance. Switch payment source to UPI Bank.",
      });
    }

    if (paymentSource === "PEBBLE_WALLET") {
      sender.walletBalance -= amount;
      await sender.save();
    }

    receiver.walletBalance += amount;
    await receiver.save();

    const transaction = await Transaction.create({
      type: "PEER_TRANSFER",
      sender: sender._id,
      receiver: receiver._id,
      amount,
      note: note || "Peer transfer",
      paymentSource,
      status: amount > 10000 ? "ESCROW_SETTLED" : "COMPLETED",
    });

    const populatedTx = await Transaction.findById(transaction._id)
      .populate("sender", "name handle avatar")
      .populate("receiver", "name handle avatar");

    res.status(201).json({
      success: true,
      updatedWalletBalance: sender.walletBalance,
      transaction: populatedTx,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's Transaction History (All, Sent, Received)
// @route   GET /api/payments/history
export const getTransactionHistory = async (req, res) => {
  try {
    const { filter = "ALL" } = req.query; // ALL, SENT, RECEIVED

    let query = {
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    };

    if (filter.toUpperCase() === "SENT") {
      query = { sender: req.user._id };
    } else if (filter.toUpperCase() === "RECEIVED") {
      query = { receiver: req.user._id };
    }

    const transactions = await Transaction.find(query)
      .populate("sender", "name handle avatar")
      .populate("receiver", "name handle avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      walletBalance: req.user.walletBalance,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};