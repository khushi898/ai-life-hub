import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect=async(req ,res ,next)=>{
    try{
        const authHeader=req.headers.authorization;

        if(!authHeader||!authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                status:false,
                message:"No token, Please login",
            });
        }

        const token=authHeader.split(" ")[1];
        const decoded=jwt.verify(token,process.env.JWT_SECRET);

        const user=await User.findById(decoded.id).select("-passowrd");
        if(!user){
            return res.status(401).json({
                status:false,
                message:"User not found",
            });
        }

        req.user=user;
        next();
    }catch(error){
        res.status(401).json({
            status:false,
            message:"Invalid or expired token",
        });
    }
};

export default protect;