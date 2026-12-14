import Groq from "groq-sdk";
import Chat from "../models/Chat.js";

// Instructions for the AI: its "personality"
const SYSTEM_PROMPT =
  "You are the friendly assistant inside AI Life Hub. " +
  "You help the user plan their day, stay productive and organise tasks. " +
  "Keep answers short, clear and kind.";

// SEND a message, get the AI reply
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

    // 4. Ask Groq
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...recentMessages],
      max_completion_tokens: 800, // stay under the free-tier limit
      reasoning_format: "hidden", // only give the final answer, hide the "thinking"
    });

    const reply = completion.choices[0].message.content;

    // 5. Save the AI's reply too
    chat.messages.push({ role: "assistant", content: reply });
    await chat.save();

    res.status(200).json({ status: true, reply });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET my chat history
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

// CLEAR my chat
export const clearChat = async (req, res) => {
  try {
    await Chat.findOneAndDelete({ user: req.user._id });
    res.status(200).json({ status: true, message: "Chat cleared" });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};