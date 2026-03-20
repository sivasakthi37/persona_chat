import { ParsedMessage, SenderInfo, Language, Tone } from '../types';

const LINE_REGEX = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s(\d{1,2}:\d{2}\s?(?:am|pm|AM|PM))\s-\s([^:]+):\s(.+)$/;

const SYSTEM_PATTERNS = [
  /end-to-end encrypted/i,
  /security code.*changed/i,
  /tap to learn more/i,
  /missed voice call/i,
  /missed video call/i,
  /this message was deleted/i,
  /you deleted this message/i,
];

function isSystemMessage(text: string): boolean {
  return SYSTEM_PATTERNS.some(pattern => pattern.test(text));
}

function parseDateTime(date: string, time: string): Date {
  const [day, month, year] = date.split('/').map(Number);
  const fullYear = year < 100 ? 2000 + year : year;
  
  const timeMatch = time.match(/(\d{1,2}):(\d{2})\s?(am|pm|AM|PM)/i);
  if (!timeMatch) return new Date();
  
  let hours = parseInt(timeMatch[1]);
  const minutes = parseInt(timeMatch[2]);
  const period = timeMatch[3].toLowerCase();
  
  if (period === 'pm' && hours !== 12) hours += 12;
  if (period === 'am' && hours === 12) hours = 0;
  
  return new Date(fullYear, month - 1, day, hours, minutes);
}

export function parseWhatsAppChat(rawText: string): ParsedMessage[] {
  const lines = rawText.split('\n');
  const messages: ParsedMessage[] = [];
  let currentMessage: ParsedMessage | null = null;

  for (const line of lines) {
    const match = line.match(LINE_REGEX);
    
    if (match) {
      const [, date, time, sender, message] = match;
      
      if (isSystemMessage(message)) {
        continue;
      }
      
      if (currentMessage) {
        messages.push(currentMessage);
      }
      
      currentMessage = {
        date,
        time,
        sender: sender.trim(),
        message: message.trim(),
        isMedia: message.includes('<Media omitted>') || message.includes('image omitted') || message.includes('video omitted'),
      };
    } else if (currentMessage && line.trim()) {
      currentMessage.message += '\n' + line.trim();
    }
  }
  
  if (currentMessage) {
    messages.push(currentMessage);
  }

  messages.sort((a, b) => {
    const dateA = parseDateTime(a.date, a.time);
    const dateB = parseDateTime(b.date, b.time);
    return dateA.getTime() - dateB.getTime();
  });

  let burstGroupCounter = 0;
  for (let i = 0; i < messages.length; i++) {
    if (i === 0) {
      messages[i].burstGroup = burstGroupCounter++;
      continue;
    }
    
    const prev = messages[i - 1];
    const curr = messages[i];
    
    if (prev.sender === curr.sender) {
      const prevTime = parseDateTime(prev.date, prev.time);
      const currTime = parseDateTime(curr.date, curr.time);
      const diffSeconds = (currTime.getTime() - prevTime.getTime()) / 1000;
      
      if (diffSeconds <= 120) {
        curr.isBurst = true;
        curr.burstGroup = prev.burstGroup;
      } else {
        curr.burstGroup = burstGroupCounter++;
      }
    } else {
      curr.burstGroup = burstGroupCounter++;
    }
  }

  return messages;
}

function detectQuickLanguage(messages: ParsedMessage[]): Language {
  const TAMIL_SIGNALS = ["annae", "bro", "na", "epdi", "theriyala", "panna", "tha", "la"];
  const sampleText = messages.slice(0, 20).map(m => m.message.toLowerCase()).join(' ');
  const tamilCount = TAMIL_SIGNALS.filter(signal => sampleText.includes(signal)).length;
  
  if (tamilCount >= 3) return "tanglish";
  return "english";
}

function detectQuickTone(messages: ParsedMessage[]): Tone {
  const sampleText = messages.slice(0, 20).map(m => m.message.toLowerCase()).join(' ');
  
  if (sampleText.includes('😂') || sampleText.includes('lol') || sampleText.includes('haha')) {
    return "funny";
  }
  
  const avgLength = messages.slice(0, 20).reduce((sum, m) => sum + m.message.length, 0) / Math.min(20, messages.length);
  
  if (avgLength > 100) return "formal";
  return "casual";
}

export function extractSenders(messages: ParsedMessage[], excludeName?: string): SenderInfo[] {
  const senderMap = new Map<string, ParsedMessage[]>();
  
  for (const msg of messages) {
    if (!senderMap.has(msg.sender)) {
      senderMap.set(msg.sender, []);
    }
    senderMap.get(msg.sender)!.push(msg);
  }

  const senders: SenderInfo[] = [];
  
  for (const [name, msgs] of senderMap.entries()) {
    if (excludeName && name.toLowerCase() === excludeName.toLowerCase()) {
      continue;
    }
    
    const nonMediaMessages = msgs.filter(m => !m.isMedia);
    if (nonMediaMessages.length === 0) continue;
    
    senders.push({
      name,
      displayName: name,
      messageCount: msgs.length,
      previewMessage: nonMediaMessages[0].message.substring(0, 80),
      language: detectQuickLanguage(msgs),
      tone: detectQuickTone(msgs),
    });
  }

  senders.sort((a, b) => b.messageCount - a.messageCount);
  
  return senders;
}
