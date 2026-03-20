import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { sessionStore } from './persona';
import { buildSystemPrompt } from '../services/personalityEngine';
import { getProvider } from '../services/providers/base';
import { addToMemory, retrieveSimilar, formatMemoryContext } from '../services/vectorMemory';
import { detectMood, getMoodAdjustment } from '../services/moodDetector';
import { ChatMessage, ChatResponse } from '../types';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: 'sessionId and message are required' });
    }

    const session = sessionStore.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    session.lastActive = new Date();

    const userMood = detectMood(message);
    const moodAdjustment = getMoodAdjustment(userMood);
    const memories = retrieveSimilar(sessionId, message, 2);
    const memoryContext = formatMemoryContext(memories);
    
    const systemPrompt = memoryContext + buildSystemPrompt(session.person, moodAdjustment);
    const burstMode = session.person.replyStyle === "burst";
    const provider = getProvider(session.model);

    const rawReply = await provider.generateReply(
      systemPrompt,
      session.history,
      message,
      burstMode
    );

    const burst = Array.isArray(rawReply) ? rawReply : [rawReply];
    const replyText = burst.join(' ');

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: "user",
      content: message,
      timestamp: new Date(),
    };

    const assistantMsg: ChatMessage = {
      id: uuidv4(),
      role: "assistant",
      content: replyText,
      burst,
      mood: userMood,
      timestamp: new Date(),
    };

    session.history.push(userMsg, assistantMsg);
    
    addToMemory(sessionId, message, replyText);

    const response: ChatResponse = {
      reply: replyText,
      burst,
      mood: userMood,
      sessionId,
    };

    res.json(response);
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate reply' });
  }
});

export { router as chatRouter };
