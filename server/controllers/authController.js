import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const signup=async(req ,res)=>{
  try{
    const {name,email,password}=req.body;

    if(!name || !email  || !password){
        return res.status(400).json({
            status:false,
            message:"Please fill all fields"
        });
    }
    const userExists=await User.findOne({email});
    if(userExists){
        return res.status(400).json({
            status:false,
            message:"Email already registered",
        });
    }
    const hashedPassword=await bcrypt.hash(password, 10);

    const user=await User.create({
        name, 
        email,
        password:hashedPassword,
    });

    res.status(201).json({
        status:true,
        message:"Account created",
        user:{
            id:user._id,
            name:user.name,
            email:user.email,
        },
    });

  }
  catch(error){
    res.status(500).json({
        status:false,
        message:error.message,
    });

  }
};