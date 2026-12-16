import express from "express";
import { sendMessage, getTripMessages } from "../controllers/chatController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/:tripId/messages").post(sendMessage).get(getTripMessages);

export default router;