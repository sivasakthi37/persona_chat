import { create } from 'zustand';
import { SenderInfo, PersonProfile, ChatMessage, AIModel } from '../types';

interface GhostStore {
  userName: string;
  uploadId: string | null;
  senders: SenderInfo[];
  selectedModel: AIModel;
  sessionId: string | null;
  currentPersona: PersonProfile | null;
  messages: ChatMessage[];
  isTyping: boolean;
  currentMood: string;

  setUserName: (name: string) => void;
  setModel: (model: AIModel) => void;
  setUploadResult: (uploadId: string, senders: SenderInfo[]) => void;
  setSession: (sessionId: string, persona: PersonProfile) => void;
  addMessage: (msg: ChatMessage) => void;
  setTyping: (val: boolean) => void;
  setMood: (mood: string) => void;
  reset: () => void;
}

export const useGhostStore = create<GhostStore>((set) => ({
  userName: 'sivachandrasekaran37',
  uploadId: null,
  senders: [],
  selectedModel: 'groq',
  sessionId: null,
  currentPersona: null,
  messages: [],
  isTyping: false,
  currentMood: 'neutral',

  setUserName: (name) => set({ userName: name }),
  setModel: (model) => set({ selectedModel: model }),
  setUploadResult: (uploadId, senders) => set({ uploadId, senders }),
  setSession: (sessionId, persona) => set({ sessionId, currentPersona: persona }),
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  setTyping: (val) => set({ isTyping: val }),
  setMood: (mood) => set({ currentMood: mood }),
  reset: () => set({
    userName: '',
    uploadId: null,
    senders: [],
    selectedModel: 'claude',
    sessionId: null,
    currentPersona: null,
    messages: [],
    isTyping: false,
    currentMood: 'neutral',
  }),
}));
