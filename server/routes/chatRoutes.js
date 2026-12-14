import express from "express";
import protect from "../middleware/authMiddleware.js";
import { sendMessage,getChat,clearChat } from "../controllers/chatController.js";

const router=express.Router();

router.use(protect);

router.post("/",sendMessage);
router.get("/",getChat);
router.delete("/",clearChat);

export default router;