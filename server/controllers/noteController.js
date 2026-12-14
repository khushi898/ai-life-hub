import Note from "../models/Note.js";

// GET all my notes (newest first)
export const getNotes = async (req, res) => {
  const notes = await Note.find({ user: req.user._id }).sort({ updatedAt: -1 });
  res.json(notes);
};

// CREATE a note
export const createNote = async (req, res) => {
  const { title, content } = req.body;
  if (!title) return res.status(400).json({ message: "Title is required" });

  const note = await Note.create({ user: req.user._id, title, content });
  res.status(201).json(note);
};

// UPDATE a note (only if it's mine)
export const updateNote = async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { title: req.body.title, content: req.body.content },
    { new: true, runValidators: true }
  );
  if (!note) return res.status(404).json({ message: "Note not found" });
  res.json(note);
};

// DELETE a note (only if it's mine)
export const deleteNote = async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!note) return res.status(404).json({ message: "Note not found" });
  res.json({ message: "Note deleted" });
};