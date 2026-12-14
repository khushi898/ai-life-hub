import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import Navbar from "../components/Navbar";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Used only if the token has expired
  const logoutExpired = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // GET all tasks when the page opens
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await API.get("/tasks");
        setTasks(res.data.tasks);
      } catch (err) {
        console.log(err);
        if (err.response?.status === 401) {
          logoutExpired();
        } else {
          setError("Could not load tasks");
        }
      }
    };
    fetchTasks();
  }, []);

  // ADD
  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await API.post("/tasks", { title });
      setTasks([res.data.task, ...tasks]);
      setTitle("");
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Could not add task");
    }
  };

  // TOGGLE done / todo
  const toggleDone = async (task) => {
    const newStatus = task.status === "done" ? "todo" : "done";
    try {
      const res = await API.put(`/tasks/${task._id}`, { status: newStatus });
      setTasks(tasks.map((t) => (t._id === task._id ? res.data.task : t)));
    } catch (err) {
      console.log(err);
      setError("Could not update task");
    }
  };

  // DELETE
  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t._id !== id));
    } catch (err) {
      console.log(err);
      setError("Could not delete task");
    }
  };

  // How many tasks are not done yet
  const remaining = tasks.filter((t) => t.status !== "done").length;

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
        <p className="text-gray-500 mb-6">{remaining} left to do</p>

        {/* Add task form */}
        <form onSubmit={addTask} className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="What do you need to do?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700"
          >
            Add
          </button>
        </form>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        {/* Task list */}
        {tasks.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-500">
            No tasks yet. Add your first one above ✨
          </div>
        ) : (
          <ul className="space-y-2">
            {tasks.map((task) => (
              <li
                key={task._id}
                className="bg-white rounded-xl shadow-sm px-4 py-3 flex items-center gap-3"
              >
                <input
                  type="checkbox"
                  checked={task.status === "done"}
                  onChange={() => toggleDone(task)}
                  className="w-5 h-5 accent-indigo-600 cursor-pointer"
                />
                <span
                  className={`flex-1 ${
                    task.status === "done" ? "line-through text-gray-400" : "text-gray-800"
                  }`}
                >
                  {task.title}
                </span>
                <button
                  onClick={() => deleteTask(task._id)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default Tasks;