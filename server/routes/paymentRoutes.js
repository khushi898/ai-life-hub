import express from "express";
import protect from "../middleware/authMiddleware.js";
import { createCheckout,verifyPayment } from "../controllers/paymentController.js";
const router=express.Router();

router.use(protect);

router.post("/checkout",createCheckout);
router.get("/verify/:sessionId",verifyPayment);

export default router;