import { BrowserRouter,Routes,Route,Navigate } from "react-router-dom";
import Signup from "./pages/Signup.jsx";
import Login from "./pages/Login.jsx";
import Tasks from "./pages/Tasks.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Chat from "./pages/Chat.jsx";

function App(){
  return(
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<Navigate to="/login"/>}/>
      <Route path="/signup" element={<Signup/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/tasks" element={
        <ProtectedRoute>
          <Tasks/>
        </ProtectedRoute>
        }/>
        <Route 
           path="/chat"
           element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
           }
           />
    </Routes>
    </BrowserRouter>
  );
}

export default App;