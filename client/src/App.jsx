import { BrowserRouter,Routes,Route,Navigate } from "react-router-dom";
import Signup from "./pages/Signup.jsx";
import Login from "./pages/Login.jsx";
import Tasks from "./pages/Tasks.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Chat from "./pages/Chat.jsx";
import Notes from "./pages/Notes.jsx";
import Upgrade from "./pages/Upgrade.jsx";
import UpgradeSuccess from "./pages/UpgradeSuccess.jsx";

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
           <Route 
             path="/notes"
             element={
              <ProtectedRoute>
                <Notes />
              </ProtectedRoute>
             }
             />
              <Route 
             path="/upgrade"
             element={
              <ProtectedRoute>
                <Upgrade />
              </ProtectedRoute>
             }
             />
              <Route 
             path="/upgrade/success"
             element={
              <ProtectedRoute>
                <UpgradeSuccess />
              </ProtectedRoute>
             }
             />
    </Routes>
    </BrowserRouter>
  );
}

export default App;