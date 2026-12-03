import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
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
//login   

export const login=async(req ,res)=>{
    try{
        const {email,password}=req.body;
        if(!email || !password){
            return 
            res.status(400).json({
                status:false,
                message:"Please enter email and password",
            });
        }
        const user=await User.findOne({email});
        if(!user){
            return 
            res.status(400).json({
                status:false,
                message:"Invalid email or password",
            });
        }
        const isMatch=await bcrypt.compare(password,user.password);
        if(!isMatch){
            return 
            res.status(400)/json({
                status:false,
                message:"Invalid email or password",
            });
        }

        const token=jwt.sign(
            {id:user._id},
            process.env.JWT_SECRET,
            {expiresIn:"7d"}
        );

        res.status(200).json({
            status:true,
            message:"Login Successful",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
            },
        });
    }catch(error){
        res.status(500).json({
            status:false,
            message:error.message,
        });
    }
};

export const getMe=async(req ,res)=>{
    res.status(200).json({
        status:true,
        user:req.user,
    });
};