import mongoose from "mongoose";

//one msg who said it + what they said   
const messageSchema=new mongoose.Schema(
    {
        role:{
            type:String,
            enum:["user","assistant"],
            required:true,
        },
        content:{
            type:String,
            required:true,
        },
        sources:{
            type:[String],
            default:[]
        },
    },
    {timestamps:true}
);

//one chat per user, holding list of msgs  
const chatSchema=new mongoose.Schema(
    {
        user:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
            unique:true,
        },
        messages:[messageSchema],
    },
    {timestamps:true}
);
const Chat=mongoose.model("Chat", chatSchema);
export default Chat;