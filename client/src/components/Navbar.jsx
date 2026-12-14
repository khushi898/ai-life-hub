import { NavLink, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Active link = purple + bold, others = grey
  const linkStyle = ({ isActive }) =>
    isActive
      ? "text-indigo-600 font-semibold"
      : "text-gray-600 hover:text-indigo-600";

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold text-indigo-600">AI Life Hub</h1>

        <div className="flex items-center gap-4">
          <NavLink to="/tasks" className={linkStyle}>Tasks</NavLink>
          <NavLink to="/chat" className={linkStyle}>Chat</NavLink>
          <NavLink to="/notes" className={linkStyle}>Notes</NavLink>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">Hi, {user?.name}</span>

          {/* 🆕 Pro badge if paid, otherwise a "Go Pro" link */}
          {user?.isPro ? (
            <span className="bg-yellow-100 text-yellow-700 text-xs font-semibold px-2 py-1 rounded-full">
              ⭐ Pro
            </span>
          ) : (
            <NavLink to="/upgrade" className="text-sm text-indigo-600 font-semibold hover:underline">
              Go Pro
            </NavLink>
          )}

          <button
            onClick={handleLogout}
            className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;