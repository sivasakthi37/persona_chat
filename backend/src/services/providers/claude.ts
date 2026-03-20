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
