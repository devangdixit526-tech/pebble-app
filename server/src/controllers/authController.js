import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// @desc    Register a new user
// @route   POST /api/auth/register
export const registerUser = async (req, res) => {
  try {
    const { name, handle, email, password, bio } = req.body;

    if (!name || !handle || !email || !password) {
      return res.status(400).json({ success: false, message: "Please fill all required fields" });
    }

    const cleanHandle = handle.startsWith("@") ? handle.toLowerCase() : `@${handle.toLowerCase()}`;

    const userExists = await User.findOne({ $or: [{ email }, { handle: cleanHandle }] });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User with this email or handle already exists" });
    }

    const user = await User.create({
      name,
      handle: cleanHandle,
      email,
      password,
      bio,
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        handle: user.handle,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        walletBalance: user.walletBalance,
        settings: user.settings,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        handle: user.handle,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        walletBalance: user.walletBalance,
        paymentMethods: user.paymentMethods,
        settings: user.settings,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current logged-in user profile
// @route   GET /api/auth/me
export const getMe = async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

// @desc    Update profile & settings (Matches Profile & Settings screen)
// @route   PUT /api/auth/profile
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.name = req.body.name || user.name;
    user.bio = req.body.bio ?? user.bio;
    user.avatar = req.body.avatar || user.avatar;

    if (req.body.handle) {
      user.handle = req.body.handle.startsWith("@")
        ? req.body.handle.toLowerCase()
        : `@${req.body.handle.toLowerCase()}`;
    }

    if (req.body.settings) {
      user.settings = { ...user.settings.toObject(), ...req.body.settings };
    }

    const updatedUser = await user.save();
    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};