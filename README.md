# 🤖 GhostChat — AI Personality Clone

Chat with an AI that talks **exactly** like your WhatsApp contacts — matching their tone, language mix, emoji style, and typing habits.

## ✨ Features

- **Personality Cloning**: Analyzes WhatsApp chat exports to build accurate personality profiles
- **Multi-Language Support**: Handles Tanglish (Tamil + English), Hindi-English, and other code-mixed languages
- **Burst Messaging**: Mimics real WhatsApp burst-style replies (multiple short messages)
- **Multi-Model Support**: Choose between Claude, GPT-4o, Grok, or Groq
- **Conversation Memory**: Context-aware replies using keyword similarity retrieval
- **Mood Detection**: Adapts responses based on detected user mood
- **Beautiful UI**: WhatsApp-inspired dark theme with modern design

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- At least one AI provider API key (Claude, OpenAI, Grok, or Groq)

### Backend Setup

```bash
cd backend
npm install
cp ../.env.example .env
# Edit .env and add your API keys
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local if needed (default: http://localhost:3001)
npm run dev
```

The app will be available at `http://localhost:3000`

## 📖 How to Use

1. **Enter Your Name**: Input your WhatsApp display name exactly as it appears in your chat exports
2. **Upload Chat**: Drag and drop a WhatsApp chat export (.txt file)
3. **Select AI Model**: Choose between Claude, GPT-4o, Grok, or Groq
4. **Pick a Person**: Select which contact you want to chat with
5. **Start Chatting**: The AI will reply exactly like that person!

## 📁 Exporting WhatsApp Chats

### On iPhone:
1. Open WhatsApp chat
2. Tap contact name → Export Chat
3. Choose "Without Media"
4. Save the .txt file

### On Android:
1. Open WhatsApp chat
2. Tap ⋮ → More → Export chat
3. Choose "Without Media"
4. Save the .txt file

## 🏗️ Architecture

### Backend (Express + TypeScript)
- **Chat Parser**: Extracts messages, detects bursts, identifies senders
- **Personality Engine**: Analyzes tone, language, emoji usage, common phrases
- **Memory Service**: Keyword-based similarity retrieval for context
- **Mood Detector**: Detects user emotions and adjusts AI responses
- **AI Providers**: Abstracted interface for Claude, OpenAI, Grok, and Groq

### Frontend (Next.js 14 + TypeScript)
- **App Router**: Modern Next.js routing with server components
- **Zustand**: Lightweight state management
- **Tailwind CSS**: WhatsApp-inspired dark theme
- **Components**: Reusable UI components for chat, cards, indicators

## 🔑 Environment Variables

### Backend (`.env`)
```env
PORT=3001
FRONTEND_URL=http://localhost:3000
ANTHROPIC_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here
GROK_API_KEY=your_key_here
GROQ_API_KEY=your_key_here
SESSION_TTL_HOURS=4
MAX_MEMORY_ENTRIES=100
MAX_FILE_SIZE_MB=15
```

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 🎯 Key Features Explained

### Personality Analysis
- Detects language mix (Tanglish, Hindi-English, etc.)
- Identifies tone (casual, formal, funny, emotional)
- Analyzes reply style (burst, short, medium, verbose)
- Extracts common phrases, emojis, and address words
- Builds language switch patterns

### Burst Messaging
- Groups consecutive messages within 120 seconds
- Replicates natural multi-message flow
- Animated stagger reveal for AI responses

### Memory System
- Lightweight keyword-based retrieval
- Jaccard similarity scoring
- Stores up to 100 recent exchanges per session
- Provides context for more natural conversations

### Mood Detection
- Analyzes user messages for emotional signals
- Detects: happy, sad, frustrated, excited, anxious
- Adjusts AI tone accordingly

## 🌐 Deployment

### Frontend → Vercel
1. Push to GitHub
2. Connect repo on vercel.com
3. Add environment variable: `NEXT_PUBLIC_API_URL`
4. Auto-deploys on every push

### Backend → Railway
1. Connect GitHub repo
2. Add all environment variables in Railway dashboard
3. Set start command: `npm run start`
4. Auto-detects Node.js

## 📝 API Endpoints

- `POST /api/upload` - Upload chat file and extract senders
- `POST /api/persona/create` - Create personality profile
- `POST /api/chat` - Send message and get AI reply
- `GET /health` - Health check with provider status

## 🛠️ Tech Stack

**Backend:**
- Express.js
- TypeScript
- Anthropic SDK (Claude)
- OpenAI SDK
- Multer (file uploads)

**Frontend:**
- Next.js 14
- React 18
- TypeScript
- Zustand
- Tailwind CSS
- Axios

## 📄 License

MIT License - feel free to use this project however you'd like!

## 👨‍💻 Author

**Sivasakthi** — Full Stack Developer

---

*Built with ❤️ using Windsurf Claude*
