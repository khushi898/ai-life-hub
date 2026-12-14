import mongoose from "mongoose";

const noteSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    title:{
        type:String,
        required:true,
        trim:true
    },
    content:{
        type:String,
        default:""
    }
},
    {timestamps:true}
);
noteSchema.index({
    title:"text",
    content:"text"
});
export default mongoose.model("Note",noteSchema);