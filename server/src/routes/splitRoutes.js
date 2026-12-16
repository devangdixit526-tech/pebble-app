import express from "express";
import {
  createSplit,
  getTripLedger,
  settleSplitShare,
} from "../controllers/splitController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createSplit);
router.get("/trip/:tripId", getTripLedger);
router.post("/:splitId/settle", settleSplitShare);

export default router;