import Groq from "groq-sdk";
import Chat from "../models/Chat.js";
import { tools, runTool } from "../ai/tools.js"; // the AI's tools
import { findRelevantNotes, buildNotesContext } from "../ai/rag.js"; // 🆕 RAG

// Instructions are a function, so it knows today's date
// 🆕 CHANGED: it now also takes the user's notes (notesContext)
const getSystemPrompt = (notesContext = "") => {
  const today = new Date().toISOString().slice(0, 10); // e.g. 2026-12-14
  return (
    "You are the friendly assistant inside AI Life Hub. " +
    "You help the user plan their day, stay productive and organise tasks. " +
    `Today's date is ${today}. ` +
    "When the user asks to add, show or complete tasks, use the tools. " +
    "After using a tool, briefly confirm what you did. " +
    "Keep answers short, clear and kind." +
    (notesContext ? `\n\n${notesContext}` : "") // 🆕 add notes only if we found some
  );
};

// SEND a message, get the AI reply (the AI can use tools + read your notes)
export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ status: false, message: "Message is required" });
    }

    // 1. Find this user's chat, or start a new one
    let chat = await Chat.findOne({ user: req.user._id });
    if (!chat) {
      chat = new Chat({ user: req.user._id, messages: [] });
    }

    // 2. Add the user's message
    chat.messages.push({ role: "user", content: message });

    // 3. Take only the last 10 messages (keeps the request small)
    const recentMessages = chat.messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // 🆕 RAG: RETRIEVE notes that match the question...
    const notes = await findRelevantNotes(req.user._id, message);
    // ...and turn them into text the AI can read
    const notesContext = buildNotesContext(notes);

    // The conversation we send: instructions (+ notes) + recent messages
    const messages = [
      { role: "system", content: getSystemPrompt(notesContext) }, // 🆕 CHANGED
      ...recentMessages,
    ];

    // 4. Ask Groq
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    let reply = "";

    // THE AGENT LOOP: ask AI → run tools if asked → repeat (max 5 rounds)
    for (let round = 0; round < 5; round++) {
      const completion = await groq.chat.completions.create({
        model: process.env.GROQ_MODEL,
        messages,
        tools,               // show the AI the menu of tools
        tool_choice: "auto", // the AI decides if it needs a tool
        max_completion_tokens: 800, // stay under the free-tier limit
        reasoning_format: "hidden", // only give the final answer, hide the "thinking"
      });

      const aiMessage = completion.choices[0].message;

      // No tool needed? Then this is the final answer, so stop the loop
      if (!aiMessage.tool_calls || aiMessage.tool_calls.length === 0) {
        reply = aiMessage.content;
        break;
      }

      // The AI asked for tools: remember what it asked for
      messages.push({
        role: "assistant",
        content: aiMessage.content || "",
        tool_calls: aiMessage.tool_calls,
      });

      // Run each tool and give the AI the result
      for (const toolCall of aiMessage.tool_calls) {
        const args = JSON.parse(toolCall.function.arguments || "{}");
        const result = await runTool(toolCall.function.name, args, req.user._id);

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id, // which request this result answers
          content: JSON.stringify(result),
        });
      }
      // ...then loop again so the AI can read the results and reply
    }

    if (!reply) reply = "Sorry, I couldn't finish that. Please try again.";

    // 5. Save the AI's reply too (🆕 with the note titles it used)
    chat.messages.push({
      role: "assistant",
      content: reply,
      sources: notes.map((n) => n.title),
    });
    await chat.save();

    // 🆕 also send back which notes were used (handy for showing "sources" later)
    res.status(200).json({
      status: true,
      reply,
      sources: notes.map((n) => n.title),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET my chat history (no change)
export const getChat = async (req, res) => {
  try {
    const chat = await Chat.findOne({ user: req.user._id });

    res.status(200).json({
      status: true,
      messages: chat ? chat.messages : [], // no chat yet = empty list
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// CLEAR my chat (no change)
export const clearChat = async (req, res) => {
  try {
    await Chat.findOneAndDelete({ user: req.user._id });
    res.status(200).json({ status: true, message: "Chat cleared" });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};