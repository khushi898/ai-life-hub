import { useNavigate } from "react-router-dom";
import { useState,useEffect } from "react";
import API from "../api";

function Tasks(){

    const [tasks,setTasks]=useState([]);
    const [title,setTitle]=useState("");
    const [error,setError]=useState("");
    const navigate=useNavigate();
    const user=JSON.parse(localStorage.getItem("user"));

    const handleLogout=()=>{
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    //get all task when page open  
    useEffect(()=>{
        const fetchTasks=async()=>{
            try{
                const res=await API.get("/tasks");
                setTasks(res.data.tasks);
            }catch(err){
                console.log(err);
                if(err.response?.status=== 401){
                 handleLogout();
                }else{
                    setError("Could not load tasks");
                }
            }
        };
        fetchTasks();
    },[]);

    //Add a task  
    const addTask=async(e)=>{
        e.preventDefault();
        if(!title.trim())
            return;  //do not add empty  
    
        try{
            const res=await API.post("/tasks",{title});
            setTasks([res.data.task, ...tasks]);
            setTitle("");
        }catch(err){
            conaole.log(err);
            setError(err.response?.data?.message || "Could not add task");
        }
    };
    //toggle done  

    const toggleDone=async(task)=>{
        const newStatus=task.status==="done" ? "todo":"done";

        try{
            const res=await API.put(`/tasks/${task._id}`, {status:newStatus});

            //replace thwe old task with updated one  
            setTasks(tasks.map((t)=>(t._id===task._id ? res.data.task : t)));
        }catch(err){
            console.log(err);
            setError("Could not update task");
        }
    };

    //delete a task  

    const deleteTask=async(id)=>{
        try{
            await API.delete(`/tasks/${id}`);
            setTasks(tasks.filter((t)=>t._id!==id));
        }catch(err){
            console.log(err);
            setError("Could not delete a task");
        }
    };

    return (
        <div>
            <h2>Welcome, {user?.name}</h2>
            <button onClick={handleLogout}>Logout</button>
<h3>My Tasks</h3>

      {/* Add task form */}
      <form onSubmit={addTask}>
        <input
          type="text"
          placeholder="New task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Task list */}
      {tasks.length === 0 ? (
        <p>No tasks yet. Add one above!</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task._id}>
              <span
                style={{
                  textDecoration: task.status === "done" ? "line-through" : "none",
                }}
              >
                {task.title}
              </span>{" "}
              <button onClick={() => toggleDone(task)}>
                {task.status === "done" ? "Undo" : "Done"}
              </button>{" "}
              <button onClick={() => deleteTask(task._id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Tasks;
