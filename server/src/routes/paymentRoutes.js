import express from "express";
import {
  sendMoney,
  getTransactionHistory,
} from "../controllers/paymentController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/send", sendMoney);
router.get("/history", getTransactionHistory);

export default router;