import Trip from "../models/Trip.js";
import MemoryPhoto from "../models/MemoryPhoto.js";
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";

// @desc    Create a new Trip / Group Chat
// @route   POST /api/trips
export const createTrip = async (req, res) => {
  try {
    const { title, subtitle, memberHandles, aiRecap, lastActivityText } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: "Trip title is required" });
    }

    let memberIds = [req.user._id];
    if (memberHandles && memberHandles.length > 0) {
      const formatted = memberHandles.map((h) =>
        h.startsWith("@") ? h.toLowerCase() : `@${h.toLowerCase()}`
      );
      const users = await User.find({ handle: { $in: formatted } });
      memberIds = [...new Set([req.user._id, ...users.map((u) => u._id)])];
    }

    const trip = await Trip.create({
      title,
      subtitle: subtitle || "",
      members: memberIds,
      createdBy: req.user._id,
      aiRecap: aiRecap || "",
      lastActivityText: lastActivityText || "Trip created",
    });

    res.status(201).json({ success: true, trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all Trips for the logged-in user
// @route   GET /api/trips
export const getUserTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ members: req.user._id })
      .populate("members", "name handle avatar")
      .sort({ updatedAt: -1 });

    res.status(200).json({ success: true, count: trips.length, trips });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Trip details and all Memory Photos for Gallery screen
// @route   GET /api/trips/:tripId/gallery
export const getTripGallery = async (req, res) => {
  try {
    const { tripId } = req.params;
    const trip = await Trip.findById(tripId).populate("members", "name handle avatar");

    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const photos = await MemoryPhoto.find({ trip: tripId })
      .populate("uploadedBy", "name handle")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, trip, photos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add a Memory Photo (with optional receipt badge) to a Trip
// @route   POST /api/trips/:tripId/photos
export const addTripPhoto = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { title, imageUrl, daySection, hasSplit, receiptAmount, tags } = req.body;

    if (!title || !imageUrl) {
      return res.status(400).json({ success: false, message: "Title and imageUrl are required" });
    }

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }

    const photo = await MemoryPhoto.create({
      trip: tripId,
      uploadedBy: req.user._id,
      title,
      imageUrl,
      daySection: daySection || "Trip Highlights",
      hasSplit: Boolean(hasSplit),
      receiptAmount: hasSplit ? Number(receiptAmount) || 0 : 0,
      tags: Array.isArray(tags) ? tags : [],
    });

    trip.lastActivityText = `${req.user.name.split(" ")[0]} shared a memory · ${title}`;
    await trip.save();

    const populatedPhoto = await MemoryPhoto.findById(photo._id).populate(
      "uploadedBy",
      "name handle"
    );

    res.status(201).json({ success: true, photo: populatedPhoto });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a memory photo from Trip Gallery (and Cloudinary if hosted there)
// @route   DELETE /api/trips/:tripId/photos/:photoId
export const deleteTripPhoto = async (req, res) => {
  try {
    const { tripId, photoId } = req.params;

    const photo = await MemoryPhoto.findOne({ _id: photoId, trip: tripId });
    if (!photo) {
      return res.status(404).json({ success: false, message: "Photo not found" });
    }

    // If image is hosted on Cloudinary (pebble_uploads), delete from Cloudinary too
    if (photo.imageUrl && photo.imageUrl.includes("res.cloudinary.com")) {
      try {
        const parts = photo.imageUrl.split("/");
        const fileWithExt = parts[parts.length - 1];
        const folderName = parts[parts.length - 2];
        const publicId = `${folderName}/${fileWithExt.split(".")[0]}`;
        await cloudinary.uploader.destroy(publicId);
      } catch (cloudErr) {
        console.warn("Cloudinary delete skipped:", cloudErr.message);
      }
    }

    await photo.deleteOne();

    res.status(200).json({ success: true, message: "Memory deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};