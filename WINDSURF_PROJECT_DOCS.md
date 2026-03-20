# 🤖 GhostChat — Windsurf Claude Build Docs (v2.0)

> **Instructions for Windsurf Claude:** Read this ENTIRE document before writing a single line of code.
> Build everything described. Follow the build order exactly. Phases 1, 2, and 3 are ALL in scope.

---

## 📌 Project Summary

**GhostChat** — Upload a WhatsApp chat export, tell the app your own username (so the AI knows who NOT to mimic), select another person, and chat with an AI that replies exactly like them — matching their tone, language mix, emoji style, and typing habits.

**What makes this different:**
- User enters their own WhatsApp display name during onboarding → app excludes them from the sender list
- Supports **Tanglish** (Tamil + English mix) and other code-mixed languages naturally
- Replies in **burst style** (multiple short messages) like real WhatsApp
- Multi-model support: user picks their AI provider (Claude / OpenAI / Grok)
- Phase 2: conversation memory with keyword similarity retrieval
- Phase 3: personality engine with mood detection + dynamic tone adjustment

---

## 🗂️ Complete Project Structure

```
ghostchat/
├── frontend/                          # Next.js 14 App Router
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                   # Onboarding: enter name + upload file
│   │   ├── select/
│   │   │   └── page.tsx               # Person selector
│   │   └── chat/
│   │       └── [sessionId]/
│   │           └── page.tsx           # Chat interface
│   ├── components/
│   │   ├── ChatBubble.tsx
│   │   ├── BurstMessage.tsx           # multi-bubble burst display
│   │   ├── TypingIndicator.tsx
│   │   ├── PersonCard.tsx
│   │   ├── FileUpload.tsx
│   │   ├── ModelSelector.tsx          # AI provider picker
│   │   ├── PersonalityBadge.tsx
│   │   └── MoodIndicator.tsx          # Phase 3
│   ├── lib/
│   │   ├── parseChat.ts
│   │   ├── buildPersonality.ts
│   │   └── apiClient.ts
│   ├── store/
│   │   └── ghostStore.ts
│   └── types/
│       └── index.ts
│
├── backend/
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   │   ├── upload.ts
│   │   │   ├── chat.ts
│   │   │   └── persona.ts
│   │   ├── services/
│   │   │   ├── chatParser.ts
│   │   │   ├── personalityEngine.ts
│   │   │   ├── memoryService.ts
│   │   │   ├── vectorMemory.ts        # Phase 2
│   │   │   ├── moodDetector.ts        # Phase 3
│   │   │   └── providers/
│   │   │       ├── base.ts
│   │   │       ├── claude.ts
│   │   │       ├── openai.ts
│   │   │       └── grok.ts
│   │   ├── middleware/
│   │   │   └── upload.ts
│   │   └── types/
│   │       └── index.ts
│   └── package.json
│
├── .env.example
└── README.md
```

---

## 🧩 TypeScript Types

Create `types/index.ts` in both frontend and backend:

```ts
// ─── Core Parsing ───────────────────────────────────────────────
export interface ParsedMessage {
  date: string;
  time: string;
  sender: string;
  message: string;
  isMedia: boolean;
  isBurst?: boolean;       // true if sent within 120s of previous from same sender
  burstGroup?: number;
}

// ─── Personality ────────────────────────────────────────────────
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

// ─── Session & Chat ──────────────────────────────────────────────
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

// ─── AI Providers ────────────────────────────────────────────────
export type AIModel = "claude" | "openai" | "grok";

export interface AIProvider {
  generateReply(
    systemPrompt: string,
    history: ChatMessage[],
    userMessage: string,
    burstMode: boolean
  ): Promise<string | string[]>;
}

// ─── API Shapes ──────────────────────────────────────────────────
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

// ─── Vector Memory (Phase 2) ─────────────────────────────────────
export interface MemoryEntry {
  id: string;
  sessionId: string;
  userMessage: string;
  assistantReply: string;
  keywords: string[];
  timestamp: Date;
}
```

---

## 🔬 Real Chat Analysis from Owner's Sample File

> Windsurf Claude: This analysis is from the actual WhatsApp export provided by the project owner.
> Use these patterns to write accurate parsers and personality builders.

### File Format Observed:
```
DD/MM/YYYY, HH:MM am/pm - SenderName: message text
```
Note: Uses lowercase `am`/`pm`. Handle both cases.

### System Messages to SKIP:
- `"Messages and calls are end-to-end encrypted..."`
- `"Your security code with X changed. Tap to learn more."`
- Any line not matching the sender pattern that follows a system-like pattern

### Senders in Sample File:
- `sivachandrasekaran37` — this is the PROJECT OWNER (the uploader). When userName = "sivachandrasekaran37", this person must be EXCLUDED from the senders list shown in the UI.
- `Sugumar Autonom8` — this is the OTHER person, who should appear as a selectable persona.

### sivachandrasekaran37's Style (owner/uploader — for parser reference only):
- Sends 3–6 short messages in rapid bursts (very high burstGroup frequency)
- Mixes Tamil and English freely: "annae", "bro", "epdi", "theriyala", "panna", "tha", "la"
- Address words: `bro`, `na`, `annae`
- Confirmation patterns: "okay", "okay okay", "ok ok", "Okay fine"
- Sends `?` alone on its own line as follow-up
- Uses `..` as pause/filler
- Emojis: 🔥😂🙌😅🙄🤔☹️😊
- Language: Tanglish
- ReplyStyle: burst

### Sugumar Autonom8's Style (the mimicry target in sample):
- One message per response — rarely bursts
- More formal English, gives info directly
- Occasionally uses Tamil: "Athu theriyala..", "okkk", "Innum kodukkala"
- Emojis: 👍 (rare)
- Tone: helpful/mentor
- ReplyStyle: short to medium
- Language: english (with occasional Tamil words)

---

## 🧠 Backend Services

### `chatParser.ts`

```ts
// Regex to match WhatsApp message lines (handles lowercase am/pm):
const LINE_REGEX = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s(\d{1,2}:\d{2}\s?(?:am|pm|AM|PM))\s-\s([^:]+):\s(.+)$/;

// System message patterns — skip these entirely:
const SYSTEM_PATTERNS = [
  /end-to-end encrypted/i,
  /security code.*changed/i,
  /tap to learn more/i,
  /missed voice call/i,
  /missed video call/i,
  /this message was deleted/i,
  /you deleted this message/i,
];

// Algorithm:
// 1. Split raw text by \n
// 2. For each line: try LINE_REGEX match
// 3. If matched and not system message → new ParsedMessage
// 4. If not matched → append to previous message (multi-line message)
// 5. After all messages parsed:
//    - Sort by date+time
//    - Group consecutive messages from same sender within 120 seconds → burstGroup
//    - Set isBurst=true on those messages

export function parseWhatsAppChat(rawText: string): ParsedMessage[] { ... }

export function extractSenders(messages: ParsedMessage[], excludeName?: string): SenderInfo[] {
  // 1. Get unique senders
  // 2. Remove excludeName (exact match, case-insensitive)
  // 3. For each remaining sender: count messages, pick preview message
  // 4. Quick tone/language detection for card display
  // 5. Sort by messageCount desc
}
```

### `personalityEngine.ts`

```ts
// Language detection — Tamil word signals:
const TAMIL_SIGNALS = ["annae", "bro", "na", "epdi", "theriyala", "panna", "tha", "la", "nu", "ra",
  "iruka", "illama", "aachi", "evalo", "epo", "ungala", "enaku", "naan", "yen", "sollu",
  "pannuva", "mattangala", "pathukalam", "nandrii", "potrukeenga"];
// If >15% of messages contain Tamil signals → language = "tanglish"

// Hindi signals:
const HINDI_SIGNALS = ["kya", "hai", "nahi", "yaar", "bhai", "kal", "aaj", "theek", "accha"];

// Burst analysis:
// Group by burstGroup → calculate avgBurstSize
// Pick 10 best burst groups as burstExamples (arrays of message strings)

// Common phrases (bigrams + trigrams):
// Tokenize all messages, extract 2-word and 3-word sequences
// Filter to those appearing 3+ times
// Remove generic filler (the, and, is, etc.)

// Address words:
// Check first word of each message
// If it appears in [bro, na, annae, yaar, bhai, dude, man, da, di, ra] → add to addressWords

// languageSwitchPattern — produce one of:
// "Uses Tamil for emotional moments, English for factual info"
// "Mostly English with Tamil slang and address words"
// "Equal mix of Tamil and English throughout"
// "Primarily English"

// buildSystemPrompt — takes profile + optional moodAdjustment string:
export function buildSystemPrompt(profile: PersonProfile, moodAdjustment?: string): string {
  return `
You are ${profile.displayName}, a real person texting on WhatsApp.
Reply EXACTLY like ${profile.displayName} based on their real messages.

LANGUAGE STYLE: ${profile.language}
${profile.language === 'tanglish' ? 
  `You naturally mix Tamil and English (Tanglish). Use Tamil words like "bro", "na", "annae", 
   "${profile.addressWords.join('", "')}" where they naturally fit. 
   Pattern: ${profile.languageSwitchPattern}` : 
  `Speak in ${profile.language}.`}

PERSONALITY:
- Tone: ${profile.tone}
- Reply style: ${profile.replyStyle}
- Average burst size: ${profile.avgBurstSize.toFixed(1)} messages per response
- Favorite emojis: ${profile.topEmojis.join(' ')}
- Common phrases they use: ${profile.commonPhrases.slice(0, 8).join(', ')}
- How they address people: ${profile.addressWords.join(', ')}

${moodAdjustment ? `USER MOOD CONTEXT: ${moodAdjustment}` : ''}

REAL EXAMPLES of how ${profile.displayName} actually texts:
${profile.sampleMessages.map((m, i) => `${i + 1}. "${m}"`).join('\n')}

BURST EXAMPLES (this is how they send multiple messages in one go):
${profile.burstExamples.slice(0, 5).map((group, i) =>
  `Burst ${i + 1}:\n${group.map(m => `  → "${m}"`).join('\n')}`
).join('\n')}

STRICT RULES:
1. You ARE ${profile.displayName}. NEVER say you are an AI.
2. ${profile.replyStyle === 'burst' ? 
   'Reply as a JSON array of short strings: ["msg1", "msg2", "msg3"]. Max 4 items.' :
   'Reply as a plain text string.'}
3. Keep each message SHORT — like real WhatsApp texts.
4. Use their emojis naturally, not on every message.
5. ${profile.language === 'tanglish' ? 'Include Tamil words where they naturally fit.' : ''}
6. NO markdown, asterisks, headers, or formatting of any kind.
7. If you do not know something, deflect the way ${profile.displayName} would.
`.trim();
}
```

### `vectorMemory.ts` (Phase 2)

```ts
// Lightweight keyword-based memory — no external DB needed

const memoryStore = new Map<string, MemoryEntry[]>();
const MAX_ENTRIES = 100;

const STOPWORDS = new Set(["the","a","an","is","it","in","on","at","to","and","or","but",
  "i","you","he","she","we","they","my","your","his","her","our","their"]);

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
  // Extract keywords, store entry, trim to MAX_ENTRIES (oldest first)
}

export function retrieveSimilar(sessionId: string, query: string, topK = 3): MemoryEntry[] {
  // Score each entry by jaccardSimilarity of query keywords vs entry keywords
  // Return top K entries with score > 0.1
}

export function formatMemoryContext(memories: MemoryEntry[]): string {
  if (memories.length === 0) return '';
  return `RELEVANT PAST EXCHANGES (for context-aware replies):\n` +
    memories.map(m => `- User: "${m.userMessage}" → You: "${m.assistantReply}"`).join('\n') + '\n\n';
}
```

### `moodDetector.ts` (Phase 3)

```ts
export type UserMood = "happy" | "sad" | "frustrated" | "excited" | "anxious" | "neutral";

const MOOD_SIGNALS: Record<UserMood, string[]> = {
  happy: ["😊","🎉","great","awesome","yay","love","happy","wonderful","sooper","nice"],
  sad: ["😢","😞","☹️","sad","miss","alone","bad day","depressed","low"],
  frustrated: ["😤","🙄","ugh","why","not working","hate","tired","irritated","kadupagida"],
  excited: ["🔥","🚀","💯","amazing","can't wait","finally","yes yes","sooper","🎊"],
  anxious: ["🤔","😰","not sure","worried","what if","scared","nervous","tension"],
  neutral: [],
};

export function detectMood(message: string): UserMood {
  const scores: Record<UserMood, number> = {
    happy: 0, sad: 0, frustrated: 0, excited: 0, anxious: 0, neutral: 0
  };
  const lower = message.toLowerCase();
  for (const [mood, signals] of Object.entries(MOOD_SIGNALS) as [UserMood, string[]][]) {
    for (const signal of signals) {
      if (lower.includes(signal)) scores[mood]++;
    }
  }
  const top = Object.entries(scores).sort(([,a],[,b]) => b - a)[0];
  return (top[1] > 0 ? top[0] : "neutral") as UserMood;
}

export function getMoodAdjustment(mood: UserMood): string {
  const map: Record<UserMood, string> = {
    happy: "User seems happy. Match their energy, be warm.",
    sad: "User seems sad. Be extra warm, supportive, understanding.",
    frustrated: "User seems frustrated. Stay calm, be understanding, don't escalate.",
    excited: "User is excited. Match their energy and enthusiasm.",
    anxious: "User seems anxious. Be reassuring and clear.",
    neutral: "",
  };
  return map[mood];
}
```

### `providers/base.ts`

```ts
import { AIModel, AIProvider, ChatMessage } from '../types';
import { ClaudeProvider } from './claude';
import { OpenAIProvider } from './openai';
import { GrokProvider } from './grok';

export function getProvider(model: AIModel): AIProvider {
  switch (model) {
    case "claude": return new ClaudeProvider();
    case "openai": return new OpenAIProvider();
    case "grok": return new GrokProvider();
    default: throw new Error(`Unknown model: ${model}`);
  }
}

export function parseBurstResponse(text: string, burstMode: boolean): string | string[] {
  if (!burstMode) return text;
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {}
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  return lines.length > 1 ? lines : [text];
}
```

### `providers/claude.ts`

```ts
import Anthropic from "@anthropic-ai/sdk";
import { AIProvider, ChatMessage } from '../../types';
import { parseBurstResponse } from './base';

export class ClaudeProvider implements AIProvider {
  private client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  async generateReply(systemPrompt: string, history: ChatMessage[], userMessage: string, burstMode: boolean) {
    const messages = [
      ...history.slice(-10).map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user" as const, content: userMessage }
    ];
    const response = await this.client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: burstMode ? 400 : 250,
      system: systemPrompt,
      messages,
    });
    const text = (response.content[0] as any).text.trim();
    return parseBurstResponse(text, burstMode);
  }
}
```

### `providers/openai.ts`

```ts
import OpenAI from "openai";
import { AIProvider, ChatMessage } from '../../types';
import { parseBurstResponse } from './base';

export class OpenAIProvider implements AIProvider {
  private client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  async generateReply(systemPrompt: string, history: ChatMessage[], userMessage: string, burstMode: boolean) {
    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...history.slice(-10).map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user" as const, content: userMessage }
    ];
    const response = await this.client.chat.completions.create({
      model: "gpt-4o",
      max_tokens: burstMode ? 400 : 250,
      messages,
    });
    const text = response.choices[0].message.content?.trim() ?? "";
    return parseBurstResponse(text, burstMode);
  }
}
```

### `providers/grok.ts`

```ts
// Grok uses OpenAI-compatible API via api.x.ai
import OpenAI from "openai";
import { AIProvider, ChatMessage } from '../../types';
import { parseBurstResponse } from './base';

export class GrokProvider implements AIProvider {
  private client = new OpenAI({
    apiKey: process.env.GROK_API_KEY,
    baseURL: "https://api.x.ai/v1",
  });

  async generateReply(systemPrompt: string, history: ChatMessage[], userMessage: string, burstMode: boolean) {
    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...history.slice(-10).map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user" as const, content: userMessage }
    ];
    const response = await this.client.chat.completions.create({
      model: "grok-3-latest",
      max_tokens: burstMode ? 400 : 250,
      messages,
    });
    const text = response.choices[0].message.content?.trim() ?? "";
    return parseBurstResponse(text, burstMode);
  }
}
```

### `routes/upload.ts`

```ts
// POST /api/upload
// Body: multipart/form-data
//   - field "chat": .txt file (max 15MB)
//   - field "userName": string (uploader's own WhatsApp display name)
//
// Steps:
//   1. Validate file is .txt and userName is present
//   2. Parse file buffer as UTF-8: parseWhatsAppChat(text)
//   3. extractSenders(messages, userName)  ← excludes userName
//   4. Store { messages, userName } in Map<uploadId, data>
//   5. Return { uploadId, senders }
```

### `routes/persona.ts`

```ts
// POST /api/persona/create
// Body: { uploadId: string, personName: string, model: AIModel }
//
// Steps:
//   1. Retrieve upload data by uploadId (404 if not found)
//   2. Filter messages to personName sender only (404 if no messages)
//   3. buildPersonalityProfile(personName, filteredMessages)
//   4. Create ChatSession: { sessionId: uuid(), person: profile, userDisplayName, model, history: [], ... }
//   5. Store in sessionStore Map
//   6. Return { sessionId, profile }
```

### `routes/chat.ts`

```ts
// POST /api/chat
// Body: { sessionId: string, message: string }
//
// Steps:
//   1. Get session (404 if not found), update lastActive
//   2. detectMood(message) → userMood                      [Phase 3]
//   3. moodAdjustment = getMoodAdjustment(userMood)        [Phase 3]
//   4. memories = retrieveSimilar(sessionId, message, 3)   [Phase 2]
//   5. memoryContext = formatMemoryContext(memories)        [Phase 2]
//   6. systemPrompt = memoryContext + buildSystemPrompt(session.person, moodAdjustment)
//   7. burstMode = session.person.replyStyle === "burst"
//   8. provider = getProvider(session.model)
//   9. rawReply = await provider.generateReply(systemPrompt, session.history, message, burstMode)
//  10. burst = Array.isArray(rawReply) ? rawReply : [rawReply]
//  11. replyText = burst.join(' ')
//  12. Save user ChatMessage + assistant ChatMessage to session.history
//  13. addToMemory(sessionId, message, replyText)           [Phase 2]
//  14. Return { reply: replyText, burst, mood: userMood, sessionId }
```

### `index.ts`

```ts
// Express app:
// - cors({ origin: process.env.FRONTEND_URL })
// - express.json()
// - /api/upload → upload router
// - /api/persona → persona router
// - /api/chat → chat router
// - GET /health → { status: "ok", timestamp, providers: { claude: !!ANTHROPIC_API_KEY, openai: !!OPENAI_API_KEY, grok: !!GROK_API_KEY } }
// - Port from process.env.PORT || 3001
// - Session cleanup: setInterval every hour, remove sessions where lastActive > 4 hours ago
```

---

## 🖥️ Frontend

### `tailwind.config.ts`

```ts
theme: {
  extend: {
    colors: {
      wa: {
        bg: "#0b141a",
        sidebar: "#111b21",
        bubble_out: "#005c4b",
        bubble_in: "#202c33",
        input: "#2a3942",
        text: "#e9edef",
        muted: "#8696a0",
        green: "#25d366",
        teal: "#00a884",
        header: "#202c33",
      }
    },
    fontFamily: {
      sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
    }
  }
}
```

Add to `app/layout.tsx` head: Google Fonts import for Plus Jakarta Sans.

### `store/ghostStore.ts`

```ts
import { create } from 'zustand';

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
```

### `app/page.tsx` — Two-Step Onboarding

**Step 1 — Identity:**
- Centered card, dark background
- "GhostChat 👻" logo heading
- Subtitle: "Chat with an AI that talks exactly like your contacts"
- Input: "Your WhatsApp display name" with placeholder "e.g. sivachandrasekaran37"
- Helper: "This should match exactly how your name appears in the exported chat file"
- "Continue →" button (disabled until name entered)

**Step 2 — Upload + Model:**
- Drag-and-drop `.txt` zone
- Shows filename after selection with green checkmark
- `ModelSelector` component below the upload zone
- "Start Chatting" button
- On click → POST `/api/upload` with FormData (chat file + userName)
- Loading state → success → redirect to `/select`

### `app/select/page.tsx` — Person Selector

- Header: "Who do you want to chat with?"
- Subheader: "Powered by [Model name]"
- Grid of `PersonCard` components
- Each card: initials avatar, display name, message count, language tag, tone badge, preview quote
- On click → POST `/api/persona/create` → redirect to `/chat/[sessionId]`

### `app/chat/[sessionId]/page.tsx` — Chat UI

**Header (fixed top):**
- Back button
- Initials avatar (teal)
- Persona name (bold)
- Status line: "AI Persona • {language} • {messageCount} msgs • {model}"
- `MoodIndicator` (right side)

**Messages area (scrollable):**
- Renders messages from store
- `ChatBubble` for single messages
- `BurstMessage` for burst arrays (stagger reveal)
- Date separators between conversation days
- Auto-scroll to bottom on new message

**Typing indicator:**
- Show when `isTyping === true`
- For burst mode: show dots → reveal each bubble with 400ms gap

**Input bar (fixed bottom):**
- Dark background, text input
- Paper airplane send button (wa-green)
- Enter key to send
- Disabled while AI typing

### `components/BurstMessage.tsx`

```tsx
// Props: messages: string[], role: "user"|"assistant", baseTimestamp: Date
// Renders multiple ChatBubble components
// For assistant bursts: animate each bubble in with 350ms stagger delay
// Each bubble appears with a fade-in + slight translateY animation
// Use CSS animation-delay: `${index * 350}ms`
```

### `components/ModelSelector.tsx`

```tsx
// Props: value: AIModel, onChange: (model: AIModel) => void
// Three option cards side by side:
//   🟠 Claude (Anthropic)
//   🟢 GPT-4o (OpenAI)
//   ⚫ Grok (xAI)
// Selected: teal border + background tint
// Unselected: muted border
```

### `components/MoodIndicator.tsx`

```tsx
// Props: mood: string
// Small pill badge: emoji + mood name
// Mood → color:
//   happy: green | sad: blue | frustrated: orange | excited: red | anxious: yellow | neutral: hidden
// Animate in with fade transition when mood changes
```

---

## 🔑 Environment Variables

### `.env.example`

```env
# Server
PORT=3001
FRONTEND_URL=http://localhost:3000

# AI Providers — add whichever you use
ANTHROPIC_API_KEY=your_claude_key_here
OPENAI_API_KEY=your_openai_key_here
GROK_API_KEY=your_grok_key_here

# Config
SESSION_TTL_HOURS=4
MAX_MEMORY_ENTRIES=100
MAX_FILE_SIZE_MB=15
```

---

## 📦 Package Dependencies

### Backend `package.json`

```json
{
  "dependencies": {
    "@anthropic-ai/sdk": "^0.27.0",
    "openai": "^4.47.0",
    "express": "^4.18.2",
    "multer": "^1.4.5-lts.1",
    "cors": "^2.8.5",
    "uuid": "^9.0.0",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "typescript": "^5.3.2",
    "@types/express": "^4.17.21",
    "@types/multer": "^1.4.11",
    "@types/cors": "^2.8.17",
    "@types/uuid": "^9.0.7",
    "tsx": "^4.6.2"
  },
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

### Frontend additions

```bash
npm install zustand axios
npm install -D @types/node
```

---

## 🚀 Build Order (Windsurf Claude: follow exactly)

**Phase 1 — Backend Core**
1. `backend/src/types/index.ts`
2. `backend/src/services/chatParser.ts`
3. `backend/src/services/personalityEngine.ts`
4. `backend/src/services/memoryService.ts`
5. `backend/src/services/providers/base.ts`
6. `backend/src/services/providers/claude.ts`
7. `backend/src/services/providers/openai.ts`
8. `backend/src/services/providers/grok.ts`
9. `backend/src/middleware/upload.ts`
10. `backend/src/routes/upload.ts`
11. `backend/src/routes/persona.ts`
12. `backend/src/routes/chat.ts`
13. `backend/src/index.ts`

**Phase 2 — Memory**
14. `backend/src/services/vectorMemory.ts`
15. Update `routes/chat.ts` to integrate memory

**Phase 3 — Mood Engine**
16. `backend/src/services/moodDetector.ts`
17. Update `personalityEngine.ts` (add languageSwitchPattern, burstExamples, commonPhrases, addressWords)
18. Update `routes/chat.ts` to pass moodAdjustment to buildSystemPrompt

**Phase 4 — Frontend Foundation**
19. `frontend/types/index.ts`
20. `frontend/store/ghostStore.ts`
21. `frontend/lib/apiClient.ts`
22. `tailwind.config.ts`

**Phase 5 — Components**
23. `components/TypingIndicator.tsx`
24. `components/ChatBubble.tsx`
25. `components/BurstMessage.tsx`
26. `components/PersonCard.tsx`
27. `components/FileUpload.tsx`
28. `components/ModelSelector.tsx`
29. `components/MoodIndicator.tsx`
30. `components/PersonalityBadge.tsx`

**Phase 6 — Pages**
31. `app/layout.tsx`
32. `app/page.tsx`
33. `app/select/page.tsx`
34. `app/chat/[sessionId]/page.tsx`

**Phase 7 — Polish**
35. `.env.example`
36. `README.md`

---

## 🔌 API Contract

### `POST /api/upload`
```
Body (multipart): chat (file .txt), userName (string)
Response: { uploadId, senders: [{ name, displayName, messageCount, previewMessage, language, tone }] }
Errors: 400 (no file / no userName), 415 (not .txt), 413 (too large)
```

### `POST /api/persona/create`
```
Body: { uploadId, personName, model }
Response: { sessionId, profile: PersonProfile }
Errors: 404 (uploadId not found), 404 (personName has no messages)
```

### `POST /api/chat`
```
Body: { sessionId, message }
Response: { reply, burst: string[], mood, sessionId }
Errors: 404 (session not found), 500 (AI provider error)
```

### `GET /health`
```
Response: { status: "ok", timestamp, providers: { claude: bool, openai: bool, grok: bool } }
```

---

## ✅ Done Criteria

**Backend:**
- [ ] `/health` returns 200 with correct provider flags
- [ ] Upload with `userName=sivachandrasekaran37` excludes that name from senders
- [ ] `Sugumar Autonom8` is returned in senders list
- [ ] Persona creation builds correct profile (english/mixed language, short replyStyle)
- [ ] Chat returns burst array
- [ ] Memory entries are stored and retrieved after 3+ messages
- [ ] Mood detection returns correct results for test inputs

**Frontend:**
- [ ] Onboarding two-step flow works
- [ ] ModelSelector correctly sets model in store
- [ ] Select page shows correct language + tone badges
- [ ] Chat renders burst messages with stagger animation
- [ ] MoodIndicator updates in header
- [ ] No TypeScript build errors

**End-to-End:**
- [ ] Upload the sample file with userName = `sivachandrasekaran37`
- [ ] Only `Sugumar Autonom8` appears in senders (not Siva)
- [ ] Chatting with Sugumar produces concise, helpful replies (not Siva's burst Tanglish style)
- [ ] AI does not break character at any point

---

## 🌐 Free Deployment

### Frontend → Vercel (vercel.com)
```bash
# Push to GitHub → connect repo on vercel.com
# Add env var: NEXT_PUBLIC_API_URL=https://your-backend.railway.app
# Auto-deploys on every push
```

### Backend → Railway (railway.app)
```bash
# Connect GitHub repo → add all env vars in Railway dashboard
# Set start command: npm run start
# Auto-detects Node.js
```

---

*App name: GhostChat | Version: 2.0*
*Author: Sivasakthi — Full Stack Developer*
*Update this document to change what Claude builds. Claude reads this before every coding session.*