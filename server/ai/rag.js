import Note from "../models/Note.js";

// Find up to 3 of this user's notes that match the question
export async function findRelevantNotes(userId, question) {
  try {
    return await Note.find(
      { user: userId, $text: { $search: question } },
      { score: { $meta: "textScore" } }
    )
      .sort({ score: { $meta: "textScore" } })
      .limit(3);
  } catch (err) {
    console.log("RAG search failed:", err.message);
    return [];
  }
}

// Turn the notes into text the AI can read
export function buildNotesContext(notes) {
  if (notes.length === 0) return "";

  const text = notes
    .map((n, i) => `Note ${i + 1}: "${n.title}"\n${n.content}`)
    .join("\n\n");

  return `Here are the user's notes that may help answer their question.
Use them if relevant and mention which note you used. If they don't help, ignore them.

${text}`;
}