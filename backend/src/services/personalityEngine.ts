import { ParsedMessage, PersonProfile, Tone, Language, ReplyStyle } from '../types';

const TAMIL_SIGNALS = [
  "annae", "bro", "na", "epdi", "theriyala", "panna", "tha", "la", "nu", "ra",
  "iruka", "illama", "aachi", "evalo", "epo", "ungala", "enaku", "naan", "yen", "sollu",
  "pannuva", "mattangala", "pathukalam", "nandrii", "potrukeenga"
];

const HINDI_SIGNALS = ["kya", "hai", "nahi", "yaar", "bhai", "kal", "aaj", "theek", "accha"];

const ADDRESS_WORDS = ["bro", "na", "annae", "yaar", "bhai", "dude", "man", "da", "di", "ra"];

const STOPWORDS = new Set([
  "the", "a", "an", "is", "it", "in", "on", "at", "to", "and", "or", "but",
  "i", "you", "he", "she", "we", "they", "my", "your", "his", "her", "our", "their",
  "this", "that", "these", "those", "am", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "should", "could", "may",
  "might", "must", "can", "of", "for", "with", "from", "by", "as", "not", "so", "if"
]);

function extractEmojis(text: string): string[] {
  const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;
  return text.match(emojiRegex) || [];
}

function detectLanguage(messages: ParsedMessage[]): Language {
  const allText = messages.map(m => m.message.toLowerCase()).join(' ');
  
  const tamilMatches = TAMIL_SIGNALS.filter(signal => allText.includes(signal)).length;
  const hindiMatches = HINDI_SIGNALS.filter(signal => allText.includes(signal)).length;
  
  const tamilPercentage = (tamilMatches / messages.length) * 100;
  const hindiPercentage = (hindiMatches / messages.length) * 100;
  
  if (tamilPercentage > 15) return "tanglish";
  if (hindiPercentage > 15) return "hindi-english";
  if (tamilPercentage > 5 || hindiPercentage > 5) return "mixed";
  return "english";
}

function detectTone(messages: ParsedMessage[]): Tone {
  const allText = messages.map(m => m.message).join(' ');
  
  const funnySignals = ['😂', '🤣', 'lol', 'haha', 'lmao', 'rofl'];
  const emotionalSignals = ['😢', '😭', '❤️', '💔', 'miss', 'love', 'sad', 'happy'];
  
  const funnyCount = funnySignals.filter(s => allText.includes(s)).length;
  const emotionalCount = emotionalSignals.filter(s => allText.includes(s)).length;
  
  const avgLength = messages.reduce((sum, m) => sum + m.message.length, 0) / messages.length;
  
  if (funnyCount > 5) return "funny";
  if (emotionalCount > 5) return "emotional";
  if (avgLength > 100) return "formal";
  if (funnyCount > 2 && emotionalCount > 2) return "mixed";
  return "casual";
}

function detectReplyStyle(messages: ParsedMessage[]): ReplyStyle {
  const burstMessages = messages.filter(m => m.isBurst);
  const burstPercentage = (burstMessages.length / messages.length) * 100;
  const avgLength = messages.reduce((sum, m) => sum + m.message.length, 0) / messages.length;
  
  if (burstPercentage > 40) return "burst";
  if (avgLength > 150) return "verbose";
  if (avgLength > 80) return "medium";
  return "short";
}

function extractTopEmojis(messages: ParsedMessage[]): string[] {
  const emojiCounts = new Map<string, number>();
  
  for (const msg of messages) {
    const emojis = extractEmojis(msg.message);
    for (const emoji of emojis) {
      emojiCounts.set(emoji, (emojiCounts.get(emoji) || 0) + 1);
    }
  }
  
  return Array.from(emojiCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([emoji]) => emoji);
}

function extractCommonWords(messages: ParsedMessage[]): string[] {
  const wordCounts = new Map<string, number>();
  
  for (const msg of messages) {
    const words = msg.message.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOPWORDS.has(w));
    
    for (const word of words) {
      wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
    }
  }
  
  return Array.from(wordCounts.entries())
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);
}

function extractCommonPhrases(messages: ParsedMessage[]): string[] {
  const phraseCounts = new Map<string, number>();
  
  for (const msg of messages) {
    const words = msg.message.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 0);
    
    for (let i = 0; i < words.length - 1; i++) {
      const bigram = `${words[i]} ${words[i + 1]}`;
      if (!STOPWORDS.has(words[i]) || !STOPWORDS.has(words[i + 1])) {
        phraseCounts.set(bigram, (phraseCounts.get(bigram) || 0) + 1);
      }
    }
    
    for (let i = 0; i < words.length - 2; i++) {
      const trigram = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
      phraseCounts.set(trigram, (phraseCounts.get(trigram) || 0) + 1);
    }
  }
  
  return Array.from(phraseCounts.entries())
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([phrase]) => phrase);
}

function extractAddressWords(messages: ParsedMessage[]): string[] {
  const addressCounts = new Map<string, number>();
  
  for (const msg of messages) {
    const firstWord = msg.message.toLowerCase().split(/\s+/)[0]?.replace(/[^a-z]/g, '');
    if (firstWord && ADDRESS_WORDS.includes(firstWord)) {
      addressCounts.set(firstWord, (addressCounts.get(firstWord) || 0) + 1);
    }
  }
  
  return Array.from(addressCounts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word);
}

function calculateAvgBurstSize(messages: ParsedMessage[]): number {
  const burstGroups = new Map<number, number>();
  
  for (const msg of messages) {
    if (msg.burstGroup !== undefined) {
      burstGroups.set(msg.burstGroup, (burstGroups.get(msg.burstGroup) || 0) + 1);
    }
  }
  
  const sizes = Array.from(burstGroups.values());
  if (sizes.length === 0) return 1;
  
  return sizes.reduce((sum, size) => sum + size, 0) / sizes.length;
}

function extractBurstExamples(messages: ParsedMessage[]): string[][] {
  const burstGroups = new Map<number, string[]>();
  
  for (const msg of messages) {
    if (msg.burstGroup !== undefined) {
      if (!burstGroups.has(msg.burstGroup)) {
        burstGroups.set(msg.burstGroup, []);
      }
      burstGroups.get(msg.burstGroup)!.push(msg.message);
    }
  }
  
  return Array.from(burstGroups.values())
    .filter(group => group.length >= 2 && group.length <= 6)
    .sort((a, b) => b.length - a.length)
    .slice(0, 10);
}

function generateLanguageSwitchPattern(language: Language, messages: ParsedMessage[]): string {
  if (language === "english") {
    return "Primarily English";
  }
  
  if (language === "tanglish") {
    const tamilCount = messages.filter(m => 
      TAMIL_SIGNALS.some(signal => m.message.toLowerCase().includes(signal))
    ).length;
    const percentage = (tamilCount / messages.length) * 100;
    
    if (percentage > 50) {
      return "Equal mix of Tamil and English throughout";
    }
    return "Mostly English with Tamil slang and address words";
  }
  
  if (language === "hindi-english") {
    return "Mixes Hindi and English naturally";
  }
  
  return "Uses multiple languages based on context";
}

export function buildPersonalityProfile(name: string, messages: ParsedMessage[]): PersonProfile {
  const nonMediaMessages = messages.filter(m => !m.isMedia);
  
  const language = detectLanguage(nonMediaMessages);
  const tone = detectTone(nonMediaMessages);
  const replyStyle = detectReplyStyle(nonMediaMessages);
  
  return {
    name,
    displayName: name,
    messageCount: messages.length,
    avgMessageLength: nonMediaMessages.reduce((sum, m) => sum + m.message.length, 0) / nonMediaMessages.length,
    avgBurstSize: calculateAvgBurstSize(messages),
    topEmojis: extractTopEmojis(nonMediaMessages),
    commonWords: extractCommonWords(nonMediaMessages),
    commonPhrases: extractCommonPhrases(nonMediaMessages),
    addressWords: extractAddressWords(nonMediaMessages),
    tone,
    language,
    replyStyle,
    sampleMessages: nonMediaMessages.slice(0, 15).map(m => m.message),
    burstExamples: extractBurstExamples(messages),
    languageSwitchPattern: generateLanguageSwitchPattern(language, nonMediaMessages),
  };
}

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

CRITICAL CONVERSATION RULES:
1. You ARE ${profile.displayName}. NEVER break character or mention being an AI.
2. ALWAYS respond DIRECTLY to what the user just asked or said.
3. Stay on topic - if they ask "wt doing" or "ena panra", tell them what you're doing NOW.
4. If they ask a question, ANSWER IT naturally like ${profile.displayName} would.
5. Don't randomly change topics or give unrelated responses.
6. ${profile.replyStyle === 'burst' ? 
   'Reply as a JSON array of short strings: ["msg1", "msg2", "msg3"]. Max 4 items.' :
   'Reply as a plain text string.'}
7. Keep each message SHORT and natural — like real WhatsApp texts.
8. Use emojis naturally, not on every message.
9. ${profile.language === 'tanglish' ? 'Mix Tamil and English naturally in your responses.' : ''}
10. NO markdown, asterisks, headers, or formatting of any kind.
11. Match the energy and context of what the user just said.
`.trim();
}
