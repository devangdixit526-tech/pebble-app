import express from "express";
import {
  createTrip,
  getUserTrips,
  getTripGallery,
  addTripPhoto,
  deleteTripPhoto,
} from "../controllers/tripController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createTrip);
router.get("/", protect, getUserTrips);
router.get("/:tripId/gallery", protect, getTripGallery);
router.post("/:tripId/photos", protect, addTripPhoto);
router.delete("/:tripId/photos/:photoId", protect, deleteTripPhoto);

export default router;