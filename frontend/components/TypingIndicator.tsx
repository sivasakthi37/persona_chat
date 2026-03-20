'use client';

export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-4 py-3 bg-wa-bubble_in rounded-lg max-w-fit">
      <div className="flex gap-1">
        <div className="w-2 h-2 bg-wa-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-wa-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-wa-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  );
}
