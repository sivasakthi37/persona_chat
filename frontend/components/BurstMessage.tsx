'use client';

import { useState, useEffect } from 'react';
import ChatBubble from './ChatBubble';

interface BurstMessageProps {
  messages: string[];
  role: 'user' | 'assistant';
  baseTimestamp: Date;
}

export default function BurstMessage({ messages, role, baseTimestamp }: BurstMessageProps) {
  const [visibleCount, setVisibleCount] = useState(role === 'user' ? messages.length : 0);

  useEffect(() => {
    if (role === 'assistant' && visibleCount < messages.length) {
      const timer = setTimeout(() => {
        setVisibleCount(prev => prev + 1);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [visibleCount, messages.length, role]);

  return (
    <div className="space-y-1">
      {messages.slice(0, visibleCount).map((msg, index) => (
        <div
          key={index}
          className="animate-fade-in"
          style={{
            animationDelay: role === 'assistant' ? `${index * 350}ms` : '0ms',
          }}
        >
          <ChatBubble
            message={msg}
            role={role}
            timestamp={index === messages.length - 1 ? baseTimestamp : undefined}
          />
        </div>
      ))}
    </div>
  );
}
