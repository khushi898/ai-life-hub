import Task from "../models/Task.js";

//create a task  
export const createTask = async (req ,res)=>{
    try{
        const {title,description ,status ,priority ,dueDate}=req.body;

        if(!title){
            return res.status(400).json({
                status:false,
                message:"Title is required!"
            });
        }
        const task= await Task.create({
            user:req.user._id,
            title,
            description,
            status,
            priority,
            dueDate,
        });
        res.status(201).json({
            status:true,
            message:"Task Created",
            task
        });

    }catch(error){
       res.status(500).json({
        status:false,
        message:error.message
       });
    }
};

//get all Tasks  
export const getTasks=async(req ,res)=>{
    try{ 
    const tasks=await Task.find({
        user:req.user._id
    }).sort({createdAt:-1});  //newest 1  

    res.status(200).json({
        status:true,
        count:tasks.length,tasks
    });

    }catch(error){
     res.status(500).json({
        status:false,
        message:error.message
     });
    }
};

//Get one task   

export const getTask=async(req ,res)=>{
    try{
      //find by id and user  
      const task= await Task.findOne({
        _id:req.params.id,
        user:req.user._id
      });

      if(!task){
        return res.status(404).json({
            status:false,
            message:"Task not found"
        });
      }
      res.status(200).json({
        status:true,
        task
      });
    }catch(error){
       res.status(500).json({
        status:false,
        message:error.message
       });
    }
};

//update a task  
export const updateTask=async(req ,res)=>{
    try{
        const task=await Task.findOneAndUpdate(
            {
                _id:req.params.id,
                user:req.user._id
            },
            req.body,
            {returnDocument:"after", runValidators:true}
        );
        if(!task){
            return res.status(404).json({
                status:false,
                message:"Task not found"
            });
        }
        res.status(200).json({
            status:true,
            message:"Task Updated",task
        });
    }catch(error){
        res.status(500).json({
            status:false,
            message:error.message
        });
    }
};

//Delete  TASK 

export const deleteTask=async(req ,res)=>{
    try{
        const task=await Task.findOneAndDelete({
            _id:req.params.id,
            user:req.user._id
        });
        if(!task){
            return res.status(404).json({
                status:false,
                message:"Task not found"
            });
        }
        res.status(200).json({
            status:true,
            message:"Task deleted"
        });
    }catch(error){
        res.status(500).json({
            status:false,
            message:error.message
        });
    }
};
