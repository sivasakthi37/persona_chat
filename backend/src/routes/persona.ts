import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { uploadStore } from './upload';
import { buildPersonalityProfile } from '../services/personalityEngine';
import { ChatSession, PersonaCreateResponse, AIModel } from '../types';

const router = Router();

export const sessionStore = new Map<string, ChatSession>();

router.post('/create', (req: Request, res: Response) => {
  try {
    const { uploadId, personName, model } = req.body;

    if (!uploadId || !personName || !model) {
      return res.status(400).json({ error: 'uploadId, personName, and model are required' });
    }

    const uploadData = uploadStore.get(uploadId);
    if (!uploadData) {
      return res.status(404).json({ error: 'Upload not found' });
    }

    const personMessages = uploadData.messages.filter(
      m => m.sender === personName
    );

    if (personMessages.length === 0) {
      return res.status(404).json({ error: 'No messages found for this person' });
    }

    const profile = buildPersonalityProfile(personName, personMessages);

    const sessionId = uuidv4();
    const session: ChatSession = {
      sessionId,
      person: profile,
      userDisplayName: uploadData.userName,
      history: [],
      model: model as AIModel,
      createdAt: new Date(),
      lastActive: new Date(),
    };

    sessionStore.set(sessionId, session);

    const response: PersonaCreateResponse = {
      sessionId,
      profile,
    };

    res.json(response);
  } catch (error: any) {
    console.error('Persona creation error:', error);
    res.status(500).json({ error: error.message || 'Failed to create persona' });
  }
});

export { router as personaRouter };
