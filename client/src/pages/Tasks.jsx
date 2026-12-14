import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import Navbar from "../components/Navbar";

// Colours for each priority badge
const priorityStyles = {
  high: "bg-red-100 text-red-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-green-100 text-green-700",
};

// "2026-12-15T00:00:00.000Z" → "15 Dec"
const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

// Is the task late? (has a due date, not done, date is before today)
const isOverdue = (task) => {
  if (!task.dueDate || task.status === "done") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0); // start of today
  return new Date(task.dueDate) < today;
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium"); // 🆕
  const [dueDate, setDueDate] = useState("");          // 🆕
  const [error, setError] = useState("");
  const navigate = useNavigate();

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

  // ADD (now with priority and due date)
  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await API.post("/tasks", {
        title,
        priority,
        dueDate: dueDate || undefined, // no date chosen = don't send one
      });
      setTasks([res.data.task, ...tasks]);
      setTitle("");
      setPriority("medium");
      setDueDate("");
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

  const remaining = tasks.filter((t) => t.status !== "done").length;

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
        <p className="text-gray-500 mb-6">{remaining} left to do</p>

        {/* Add task form */}
        <form onSubmit={addTask} className="bg-white rounded-xl shadow-sm p-4 mb-4 space-y-3">
          <input
            type="text"
            placeholder="What do you need to do?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          <div className="flex flex-wrap gap-2">
            {/* 🆕 Priority dropdown */}
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>

            {/* 🆕 Date picker */}
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            />

            <button
              type="submit"
              className="ml-auto bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700"
            >
              Add
            </button>
          </div>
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

                {/* Title + badges */}
                <div className="flex-1">
                  <p
                    className={
                      task.status === "done" ? "line-through text-gray-400" : "text-gray-800"
                    }
                  >
                    {task.title}
                  </p>

                  <div className="flex gap-2 mt-1">
                    {/* 🆕 Priority badge */}
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${priorityStyles[task.priority]}`}
                    >
                      {task.priority}
                    </span>

                    {/* 🆕 Due date (red if overdue) */}
                    {task.dueDate && (
                      <span
                        className={`text-xs ${
                          isOverdue(task) ? "text-red-600 font-semibold" : "text-gray-500"
                        }`}
                      >
                        📅 {formatDate(task.dueDate)}
                        {isOverdue(task) && " · overdue"}
                      </span>
                    )}
                  </div>
                </div>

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