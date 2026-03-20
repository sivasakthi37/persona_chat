import { MemoryEntry } from '../types';

const memoryStore = new Map<string, MemoryEntry[]>();
const MAX_ENTRIES = parseInt(process.env.MAX_MEMORY_ENTRIES || '100');

const STOPWORDS = new Set([
  "the", "a", "an", "is", "it", "in", "on", "at", "to", "and", "or", "but",
  "i", "you", "he", "she", "we", "they", "my", "your", "his", "her", "our", "their"
]);

function extractKeywords(text: string): string[] {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOPWORDS.has(w));
}

function jaccardSimilarity(a: string[], b: string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);
  const intersection = [...setA].filter(x => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

export function addToMemory(sessionId: string, userMsg: string, assistantReply: string): void {
  if (!memoryStore.has(sessionId)) {
    memoryStore.set(sessionId, []);
  }
  
  const memories = memoryStore.get(sessionId)!;
  
  const entry: MemoryEntry = {
    id: `${sessionId}-${Date.now()}`,
    sessionId,
    userMessage: userMsg,
    assistantReply,
    keywords: extractKeywords(userMsg),
    timestamp: new Date(),
  };
  
  memories.push(entry);
  
  if (memories.length > MAX_ENTRIES) {
    memories.shift();
  }
}

export function retrieveSimilar(sessionId: string, query: string, topK = 3): MemoryEntry[] {
  const memories = memoryStore.get(sessionId);
  if (!memories || memories.length === 0) return [];
  
  const queryKeywords = extractKeywords(query);
  
  const scored = memories.map(entry => ({
    entry,
    score: jaccardSimilarity(queryKeywords, entry.keywords),
  }));
  
  return scored
    .filter(({ score }) => score > 0.1)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(({ entry }) => entry);
}

export function formatMemoryContext(memories: MemoryEntry[]): string {
  if (memories.length === 0) return '';
  return `RECENT CONTEXT (only if relevant to current question):\n` +
    memories.map(m => `- They asked: "${m.userMessage}" → You said: "${m.assistantReply}"`).join('\n') + 
    '\n\nIMPORTANT: Only use this context if it relates to their CURRENT message. Otherwise, respond fresh to what they just asked.\n\n';
}
