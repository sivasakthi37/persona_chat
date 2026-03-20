import OpenAI from "openai";
import { AIProvider, ChatMessage } from '../../types';
import { parseBurstResponse } from './base';

export class GroqProvider implements AIProvider {
  private client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1",
  });

  async generateReply(systemPrompt: string, history: ChatMessage[], userMessage: string, burstMode: boolean) {
    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...history.slice(-10).map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user" as const, content: userMessage }
    ];
    const response = await this.client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: burstMode ? 400 : 250,
      messages,
    });
    const rawReply = response.choices[0]?.message?.content || "...";
    return parseBurstResponse(rawReply, burstMode);
  }
}
