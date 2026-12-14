import axios from "axios";

//all reqs go to server   

const API=axios.create({
    baseURL:import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

//before every requests, add the token  
API.interceptors.request.use((config)=>{
    const token=localStorage.getItem("token");
    if(token){
        config.headers.Authorization=`Bearer ${token}`;
    }
    return config;
});
export default API;