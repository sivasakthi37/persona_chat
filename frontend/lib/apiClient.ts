import axios from 'axios';
import { UploadResponse, PersonaCreateResponse, ChatResponse, AIModel } from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
});

export async function uploadChat(file: File, userName: string): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('chat', file);
  formData.append('userName', userName);

  const response = await api.post<UploadResponse>('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

export async function createPersona(
  uploadId: string,
  personName: string,
  model: AIModel
): Promise<PersonaCreateResponse> {
  const response = await api.post<PersonaCreateResponse>('/api/persona/create', {
    uploadId,
    personName,
    model,
  });

  return response.data;
}

export async function sendMessage(sessionId: string, message: string): Promise<ChatResponse> {
  const response = await api.post<ChatResponse>('/api/chat', {
    sessionId,
    message,
  });

  return response.data;
}

export async function checkHealth() {
  const response = await api.get('/health');
  return response.data;
}
