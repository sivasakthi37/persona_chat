'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useGhostStore } from '../../../store/ghostStore';
import ChatBubble from '../../../components/ChatBubble';
import BurstMessage from '../../../components/BurstMessage';
import TypingIndicator from '../../../components/TypingIndicator';
import MoodIndicator from '../../../components/MoodIndicator';
import PersonalityBadge from '../../../components/PersonalityBadge';
import { sendMessage } from '../../../lib/apiClient';

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.sessionId as string;
  
  const {
    currentPersona,
    messages,
    isTyping,
    currentMood,
    selectedModel,
    addMessage,
    setTyping,
    setMood,
  } = useGhostStore();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentPersona) {
      router.push('/');
    }
  }, [currentPersona, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (!currentPersona) return null;

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content: input,
      timestamp: new Date(),
    };

    addMessage(userMessage);
    setInput('');
    setTyping(true);

    try {
      const response = await sendMessage(sessionId, input);
      
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant' as const,
        content: response.reply,
        burst: response.burst,
        mood: response.mood,
        timestamp: new Date(),
      };

      setMood(response.mood);
      addMessage(assistantMessage);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const initials = currentPersona.displayName
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  const modelNames = {
    claude: 'Claude',
    openai: 'GPT-4o',
    grok: 'Grok',
    groq: 'Groq',
  };

  return (
    <div className="h-screen flex flex-col bg-wa-bg">
      <header className="bg-wa-header border-b border-wa-input px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/select')}
            className="text-wa-muted hover:text-wa-text"
          >
            ←
          </button>
          <div className="w-10 h-10 rounded-full bg-wa-teal flex items-center justify-center text-white font-bold">
            {initials}
          </div>
          <div>
            <h2 className="font-semibold text-wa-text">{currentPersona.displayName}</h2>
            <p className="text-xs text-wa-muted">
              AI Persona • {currentPersona.language} • {currentPersona.messageCount} msgs • {modelNames[selectedModel]}
            </p>
          </div>
        </div>
        <MoodIndicator mood={currentMood} />
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="text-center py-8">
            <div className="inline-flex flex-wrap gap-2 justify-center mb-4">
              <PersonalityBadge label="Tone" value={currentPersona.tone} />
              <PersonalityBadge label="Style" value={currentPersona.replyStyle} />
              <PersonalityBadge label="Language" value={currentPersona.language} />
            </div>
            <p className="text-sm text-wa-muted max-w-md mx-auto">
              This AI mimics {currentPersona.displayName}'s texting style based on {currentPersona.messageCount} real messages
            </p>
          </div>

          {messages.map((msg) => (
            <div key={msg.id}>
              {msg.burst && msg.burst.length > 1 ? (
                <BurstMessage
                  messages={msg.burst}
                  role={msg.role}
                  baseTimestamp={msg.timestamp}
                />
              ) : (
                <ChatBubble
                  message={msg.content}
                  role={msg.role}
                  timestamp={msg.timestamp}
                />
              )}
            </div>
          ))}

          {isTyping && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="bg-wa-header border-t border-wa-input px-4 py-3">
        <div className="max-w-4xl mx-auto flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            disabled={isTyping}
            className="flex-1 px-4 py-3 bg-wa-input border border-wa-muted rounded-lg focus:outline-none focus:border-wa-teal text-wa-text disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="px-6 py-3 bg-wa-green hover:bg-wa-teal disabled:bg-wa-muted disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
          >
            ✈️
          </button>
        </div>
      </div>
    </div>
  );
}
