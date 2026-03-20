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
