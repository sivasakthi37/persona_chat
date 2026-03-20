import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { uploadRouter } from './routes/upload';
import { personaRouter } from './routes/persona';
import { chatRouter } from './routes/chat';
import { sessionStore } from './routes/persona';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const SESSION_TTL_HOURS = parseInt(process.env.SESSION_TTL_HOURS || '4');

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
}));

app.use(express.json());

app.use('/api/upload', uploadRouter);
app.use('/api/persona', personaRouter);
app.use('/api/chat', chatRouter);

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    providers: {
      claude: !!process.env.ANTHROPIC_API_KEY,
      openai: !!process.env.OPENAI_API_KEY,
      grok: !!process.env.GROK_API_KEY,
      groq: !!process.env.GROQ_API_KEY,
    },
  });
});

setInterval(() => {
  const now = Date.now();
  const ttlMs = SESSION_TTL_HOURS * 60 * 60 * 1000;
  
  for (const [sessionId, session] of sessionStore.entries()) {
    if (now - session.lastActive.getTime() > ttlMs) {
      sessionStore.delete(sessionId);
      console.log(`Cleaned up session: ${sessionId}`);
    }
  }
}, 60 * 60 * 1000);

app.listen(PORT, () => {
  console.log(`🚀 GhostChat backend running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
});
