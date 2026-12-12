import { Navigate } from "react-router-dom";

//If htere is no tokens, send users to login    
function ProtectedRoute({children}){
    const token=localStorage.getItem("token");

    if(!token){
        return<Navigate to="/login"/>;
    }
    return children;
}
export default ProtectedRoute;
