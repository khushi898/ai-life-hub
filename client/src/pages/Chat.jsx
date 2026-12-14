import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import API from "../api";
import Navbar from "../components/Navbar";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null); // an invisible spot at the bottom of the chat

  // LOAD chat history when the page opens
  useEffect(() => {
    const fetchChat = async () => {
      try {
        const res = await API.get("/chat");
        setMessages(res.data.messages);
      } catch (err) {
        console.log(err);
        setError("Could not load chat");
      }
    };
    fetchChat();
  }, []);

  // AUTO-SCROLL to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // SEND a message
  const sendMessage = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return; // nothing typed, or still waiting

    setError("");
    // 1. Show my message straight away
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      // 2. Ask the server (which asks Groq)
      const res = await API.post("/chat", { message: text });
      // 3. Show the AI's reply
      // 🆕 also keep the note titles the AI used (sources)
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.reply, sources: res.data.sources },
      ]);
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "AI could not reply");
    } finally {
      setLoading(false); // runs whether it worked or failed
    }
  };

  // CLEAR the chat
  const clearChat = async () => {
    if (!window.confirm("Clear the whole chat?")) return;
    try {
      await API.delete("/chat");
      setMessages([]);
    } catch (err) {
      console.log(err);
      setError("Could not clear chat");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">AI Assistant 🤖</h2>
          {messages.length > 0 && (
            <button onClick={clearChat} className="text-sm text-red-500 hover:text-red-700">
              Clear chat
            </button>
          )}
        </div>

        {/* Chat box */}
        <div className="bg-white rounded-2xl shadow-sm p-4 h-[60vh] overflow-y-auto space-y-3">
          {messages.length === 0 && !loading && (
            <p className="text-center text-gray-400 mt-10">
              Ask me to plan your day, organise tasks or anything else ✨
            </p>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "user" ? (
                // MY message: right side, purple
                <div className="max-w-[80%] bg-indigo-600 text-white px-4 py-2 rounded-2xl rounded-br-sm whitespace-pre-wrap">
                  {msg.content}
                </div>
              ) : (
                // AI message: left side, grey, with Markdown
                <div className="max-w-[80%] bg-gray-100 text-gray-800 px-4 py-2 rounded-2xl rounded-bl-sm prose prose-sm">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>

                  {/* 🆕 Show which notes the AI used (only if there are any) */}
                  {msg.sources?.length > 0 && (
                    <p className="not-prose mt-2 pt-2 border-t border-gray-300 text-xs text-gray-500">
                      📝 From your notes: {msg.sources.join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-500 px-4 py-2 rounded-2xl animate-pulse">
                Thinking...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        {/* Input */}
        <form onSubmit={sendMessage} className="flex gap-2 mt-4">
          <input
            type="text"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </main>
    </div>
  );
}

export default Chat;