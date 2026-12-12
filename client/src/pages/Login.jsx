import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import API from "../api";

function Login(){
    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [error,setError]=useState("");
    const navigate=useNavigate();

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setError("");

        try{
            const res=await API.post("/auth/login",{email,password});

            localStorage.setItem("token",res.data.token);
            localStorage.setItem("user",JSON.stringify(res.data.user));

            navigate("/tasks");
        }catch(err){
            setError(err.response?.data?.message || "Something went wrong");     
        }
    };

    return(
        <div>
            <h2>Login</h2>

            <form onSubmit={handleSubmit}>
                <input 
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e)=>setEmail(e.target.value)}
                />

                 <input 
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e)=>setPassword(e.target.value)}
                />

                <button type="submit">Login</button>
            </form>
            {error && <p style={{color:"red"}}>{error}</p>}

            <p>
                No Account? <Link to="/signup">Sign up</Link>
            </p>
        </div>
    );
}

export default Login;