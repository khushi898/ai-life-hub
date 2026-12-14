import express from "express";
import cors  from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
dotenv.config(); //load value from env  

const app=express();
const PORT=process.env.PORT || 5000;

//Middleware  
app.use(cors({
    origin:process.env.CLIENT_URL
}));
app.use(express.json());  

// Test route  
app.get("/api/health",(req ,res)=>{
    res.json({
        status:true,
        message:"AI Life Hub server is running"
    });
});
app.use("/api/auth",authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/chat",chatRoutes);
app.use("/api/notes",noteRoutes);
app.use("/api/payments",paymentRoutes);
//Route not found  
app.use((req ,res)=>{
    res.status(404).json({
        status:false,
        message:"Route not found"
    });
});
//Error handler  
app.use((err,req ,res ,next)=>{
    console.error(err);
    res.status(500).json({
        status:false,
        message:"Internal Server Issue"
    });
});
connectDB();

app.listen(PORT,()=>{
    console.log(`Server is working on port ${PORT}`);
})