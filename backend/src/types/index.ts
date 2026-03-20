export interface ParsedMessage {
  date: string;
  time: string;
  sender: string;
  message: string;
  isMedia: boolean;
  isBurst?: boolean;
  burstGroup?: number;
}

export type Tone = "casual" | "formal" | "funny" | "emotional" | "mixed";
export type ReplyStyle = "burst" | "short" | "medium" | "verbose";
export type Language = "english" | "tanglish" | "hindi-english" | "mixed";

export interface PersonProfile {
  name: string;
  displayName: string;
  messageCount: number;
  avgMessageLength: number;
  avgBurstSize: number;
  topEmojis: string[];
  commonWords: string[];
  commonPhrases: string[];
  addressWords: string[];
  tone: Tone;
  language: Language;
  replyStyle: ReplyStyle;
  sampleMessages: string[];
  burstExamples: string[][];
  languageSwitchPattern: string;
}

export interface ChatSession {
  sessionId: string;
  person: PersonProfile;
  userDisplayName: string;
  history: ChatMessage[];
  model: AIModel;
  createdAt: Date;
  lastActive: Date;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  burst?: string[];
  mood?: string;
  timestamp: Date;
}

export type AIModel = "claude" | "openai" | "grok" | "groq";

export interface AIProvider {
  generateReply(
    systemPrompt: string,
    history: ChatMessage[],
    userMessage: string,
    burstMode: boolean
  ): Promise<string | string[]>;
}

export interface UploadResponse {
  uploadId: string;
  senders: SenderInfo[];
}

export interface SenderInfo {
  name: string;
  displayName: string;
  messageCount: number;
  previewMessage: string;
  language: Language;
  tone: Tone;
}

export interface PersonaCreateResponse {
  sessionId: string;
  profile: PersonProfile;
}

export interface ChatResponse {
  reply: string;
  burst: string[];
  mood: string;
  sessionId: string;
}

export interface MemoryEntry {
  id: string;
  sessionId: string;
  userMessage: string;
  assistantReply: string;
  keywords: string[];
  timestamp: Date;
}
