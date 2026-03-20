import { AIModel, AIProvider } from '../../types';
import { ClaudeProvider } from './claude';
import { OpenAIProvider } from './openai';
import { GrokProvider } from './grok';
import { GroqProvider } from './groq';

export function getProvider(model: AIModel): AIProvider {
  switch (model) {
    case "claude": return new ClaudeProvider();
    case "openai": return new OpenAIProvider();
    case "grok": return new GrokProvider();
    case "groq": return new GroqProvider();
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
