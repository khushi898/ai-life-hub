import { useEffect, useState } from "react";
import api from "../api";
import Navbar from "../components/Navbar";

function Notes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null); // null = adding a new note
  const [error, setError] = useState("");

  // Load my notes when the page opens
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const res = await api.get("/notes");
        setNotes(res.data);
      } catch (err) {
        setError("Could not load notes");
      }
    };
    loadNotes();
  }, []);

  // Add a new note OR save an edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return setError("Title is required");
    setError("");

    try {
      if (editingId) {
        const res = await api.put(`/notes/${editingId}`, { title, content });
        setNotes(notes.map((n) => (n._id === editingId ? res.data : n)));
      } else {
        const res = await api.post("/notes", { title, content });
        setNotes([res.data, ...notes]); // new note goes on top
      }
      clearForm();
    } catch (err) {
      setError("Could not save note");
    }
  };

  const startEdit = (note) => {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content);
  };

  const clearForm = () => {
    setEditingId(null);
    setTitle("");
    setContent("");
  };

  const deleteNote = async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      setNotes(notes.filter((n) => n._id !== id));
      if (editingId === id) clearForm();
    } catch (err) {
      setError("Could not delete note");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-800">My Notes</h1>
      <p className="text-gray-500 mb-6">{notes.length} notes</p>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-4 mb-6 space-y-3">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <textarea
          placeholder="Write your note..."
          rows="4"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex gap-2 justify-end">
          {editingId && (
            <button type="button" onClick={clearForm} className="px-4 py-2 rounded-lg border">
              Cancel
            </button>
          )}
          <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700">
            {editingId ? "Save" : "Add Note"}
          </button>
        </div>
      </form>

      {/* Notes list */}
      {notes.length === 0 ? (
        <p className="text-center text-gray-400">No notes yet. Add your first one!</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {notes.map((note) => (
            <div key={note._id} className="bg-white rounded-xl shadow p-4 flex flex-col">
              <h2 className="font-semibold text-lg text-gray-800">{note.title}</h2>
              <p className="text-gray-600 whitespace-pre-wrap flex-1 mt-1">{note.content}</p>
              <div className="flex justify-between items-center mt-3 text-sm">
                <span className="text-gray-400">
                  {new Date(note.updatedAt).toLocaleDateString("en-GB")}
                </span>
                <div className="flex gap-3">
                  <button onClick={() => startEdit(note)} className="text-indigo-600 hover:underline">
                    Edit
                  </button>
                  <button onClick={() => deleteNote(note._id)} className="text-red-500 hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

export default Notes; 