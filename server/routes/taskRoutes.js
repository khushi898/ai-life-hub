import express from "express";
import protect from "../middleware/authMiddleware.js";

import{
    createTask,getTasks,getTask,updateTask,deleteTask
} from "../controllers/taskController.js";

const router=express.Router();

router.use(protect);   // helps to protect all routes   

router.post("/",createTask);
router.get("/",getTasks);
router.get("/:id",getTask);
router.put("/:id",updateTask);
router.delete("/:id",deleteTask);

export default router;