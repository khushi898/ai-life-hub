# 🤖 AI Life Hub

An AI-powered productivity app: manage tasks and notes, and chat with an AI assistant that can **take actions for you** and **answer from your own notes**.

🔗 **Live demo:** https://ai-life-hub-neon.vercel.app
🛠️ **API:** https://ai-life-hub.onrender.com/api/health

> ⏳ The API runs on Render's free tier, so the first request after a while can take up to 50 seconds while the server wakes up.

---

## ✨ Features

- 🔐 **Authentication**: sign up and log in with JWT; passwords hashed with bcrypt
- ✅ **Tasks**: add, complete and delete tasks with **priority badges** and **due dates**
- 📝 **Notes**: create, edit and delete notes
- 💬 **AI Chat**: chat history saved per user, Markdown replies
- 🧠 **AI Agent (tool calling)**: the AI can **create, list and complete tasks** for you ("Add a task to call mum tomorrow")
- 📚 **RAG (Retrieval-Augmented Generation)**: the AI searches **your notes** and answers from them, showing which notes it used ("📝 From your notes: Shopping list")
- 💳 **Stripe payments**: one-time "Go Pro" upgrade (£4.99) with Stripe Checkout; the payment is verified on the server before the user is upgraded
- ⭐ **Pro badge** in the navbar for paid users

## 📸 Screenshots

| Tasks | Notes |
|---|---|
| ![Tasks](docs/screenshots/tasks.png) | ![Notes](docs/screenshots/notes.png) |

| AI Chat with RAG | Stripe upgrade |
|---|---|
| ![Chat](docs/screenshots/chat.png) | ![Pro](docs/screenshots/pro.png) |

## 🧰 Tech Stack

| Part | Tools |
|---|---|
| Frontend | React (Vite), React Router, Axios, Tailwind CSS v4, react-markdown |
| Backend | Node.js, Express (ES modules) |
| Database | MongoDB Atlas + Mongoose |
| AI | Groq API (LLM), tool calling, MongoDB text search for RAG |
| Payments | Stripe Checkout (test mode) |
| Auth | JWT, bcryptjs |
| Hosting | Vercel (client), Render (server) |

## 🧠 How the AI works

**Agent loop (tool calling)**
1. The user's message is sent to the AI along with a list of tools: `create_task`, `list_tasks`, `complete_task`.
2. If the AI asks to use a tool, the server runs it against MongoDB **for that user only**.
3. The result goes back to the AI, which then replies in plain language (up to 5 rounds).

**RAG (answering from your notes)**
1. Before calling the AI, the server runs a **MongoDB text search** over the user's notes.
2. The top 3 matching notes are added to the AI's instructions.
3. The AI answers using them, and the app shows which notes were used.

## 💳 Payment flow

1. User clicks **Go Pro** and the server creates a Stripe Checkout session.
2. The user pays on Stripe's page and is redirected back with a `session_id`.
3. The server **asks Stripe directly** whether that session was paid by this user, and only then sets `isPro: true`.

Test card: `4242 4242 4242 4242`, any future date, any CVC.

## 📁 Project Structure

```
ai-life-hub/
├── client/            # React app (Vite)
│   └── src/
│       ├── pages/     # Login, Signup, Tasks, Notes, Chat, Upgrade, UpgradeSuccess
│       ├── components/# Navbar, ProtectedRoute
│       └── api.js     # Axios instance (adds the JWT to every request)
└── server/            # Express API
    ├── ai/            # tools.js (agent tools), rag.js (note search)
    ├── controllers/   # auth, tasks, notes, chat, payments
    ├── middleware/    # JWT auth
    ├── models/        # User, Task, Note, Chat
    └── routes/
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Current user 🔒 |
| GET/POST | `/api/tasks` | List / create tasks 🔒 |
| PUT/DELETE | `/api/tasks/:id` | Update / delete a task 🔒 |
| GET/POST | `/api/notes` | List / create notes 🔒 |
| PUT/DELETE | `/api/notes/:id` | Update / delete a note 🔒 |
| GET/POST/DELETE | `/api/chat` | Chat history / send message / clear 🔒 |
| POST | `/api/payments/checkout` | Create Stripe Checkout session 🔒 |
| GET | `/api/payments/verify/:sessionId` | Verify payment, upgrade to Pro 🔒 |

🔒 = needs `Authorization: Bearer <token>`

## 🚀 Run Locally

**1. Clone**
```bash
git clone https://github.com/khushi898/ai-life-hub.git
cd ai-life-hub
```

**2. Server**
```bash
cd server
npm install
```
Create `server/.env`:
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
GROQ_API_KEY=your_groq_key
GROQ_MODEL=your_groq_model
STRIPE_SECRET_KEY=sk_test_...
CLIENT_URL=http://localhost:5173
```
```bash
npm run dev
```

**3. Client** (new terminal)
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173

## 🔮 Future Improvements

- Vector embeddings for smarter RAG
- Note tools for the AI agent (edit notes from chat)
- Stripe webhooks for payment confirmation
- Pro-only features (e.g. higher AI usage limits)

## 👩‍💻 Author

**Khushi Patel**
GitHub: [@khushi898](https://github.com/khushi898) · LinkedIn: [khushi-patel](https://www.linkedin.com/in/khushi-patel-1831121a5) · Portfolio: [khushi898.vercel.app](https://khushi898.vercel.app)