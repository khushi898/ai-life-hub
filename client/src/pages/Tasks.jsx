import { useNavigate } from "react-router-dom";

function Tasks(){

    const navigate=useNavigate();
    const user=JSON.parse(localStorage.getItem("user"));

    const handleLogout=()=>{
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div>
            <h2>Welcome, {user?.name}</h2>
            <p>Your tasks will show here.</p>
            <button onClick={handleLogout}>Logout</button>
        </div>
    );
}
export default Tasks;