import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { uploadMiddleware } from '../middleware/upload';
import { parseWhatsAppChat, extractSenders } from '../services/chatParser';
import { ParsedMessage, UploadResponse } from '../types';

const router = Router();

interface UploadData {
  messages: ParsedMessage[];
  userName: string;
}

const uploadStore = new Map<string, UploadData>();

router.post('/', uploadMiddleware.single('chat'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const userName = req.body.userName;
    if (!userName || typeof userName !== 'string' || userName.trim() === '') {
      return res.status(400).json({ error: 'userName is required' });
    }

    const rawText = req.file.buffer.toString('utf-8');
    const messages = parseWhatsAppChat(rawText);

    if (messages.length === 0) {
      return res.status(400).json({ error: 'No valid messages found in the file' });
    }

    const senders = extractSenders(messages, userName.trim());

    if (senders.length === 0) {
      return res.status(400).json({ error: 'No other senders found after excluding your name' });
    }

    const uploadId = uuidv4();
    uploadStore.set(uploadId, { messages, userName: userName.trim() });

    const response: UploadResponse = {
      uploadId,
      senders,
    };

    res.json(response);
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message || 'Failed to process upload' });
  }
});

export { router as uploadRouter, uploadStore };
