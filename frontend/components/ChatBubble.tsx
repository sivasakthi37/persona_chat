'use client';

interface ChatBubbleProps {
  message: string;
  role: 'user' | 'assistant';
  timestamp?: Date;
}

export default function ChatBubble({ message, role, timestamp }: ChatBubbleProps) {
  const isUser = role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-1`}>
      <div
        className={`max-w-[75%] px-3 py-2 rounded-lg ${
          isUser
            ? 'bg-wa-bubble_out text-wa-text'
            : 'bg-wa-bubble_in text-wa-text'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap break-words">{message}</p>
        {timestamp && (
          <p className="text-[10px] text-wa-muted mt-1 text-right">
            {new Date(timestamp).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>
    </div>
  );
}
