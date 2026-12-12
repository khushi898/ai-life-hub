import { useState } from "react";
import {useNavigate, Link} from "react-router-dom";
import API from "../api";

function Signup(){
    const [name,setName]=useState("");
    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [error,setError]=useState("");
    const navigate=useNavigate();

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setError("");

        try{
            await API.post("/auth/signup",{name,email,password});
            navigate("/login");
        }catch(err){
            console.log(err);
            setError(err.response?.data?.message || "Something went wrong!");
        }
    };

    return(
        <div>
            <h2>Sign up</h2>

            <form onSubmit={handleSubmit}>
                <input 
                   type="text"
                   placeholder="Name"
                   value={name}
                   onChange={(e)=>setName(e.target.value)}
                />

                 <input 
                   type="email"
                   placeholder="Email"
                   value={email}
                   onChange={(e)=>setEmail(e.target.value)}
                />

                 <input 
                   type="password"
                   placeholder="Password (min 6)"
                   value={password}
                   onChange={(e)=>setPassword(e.target.value)}
                />
                <button type="submit">Sign up</button>
            </form>

            {error && <p style={{color:"red"}}>{error}</p>}

            <p>
                Already have an Account?
                <Link to="/login">Login</Link>
            </p>
        </div>
    )
}

export default Signup;