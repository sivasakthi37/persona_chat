'use client';

import { SenderInfo } from '../types';

interface PersonCardProps {
  sender: SenderInfo;
  onClick: () => void;
}

export default function PersonCard({ sender, onClick }: PersonCardProps) {
  const initials = sender.displayName
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  const languageColors: Record<string, string> = {
    tanglish: 'bg-orange-500/20 text-orange-400',
    english: 'bg-blue-500/20 text-blue-400',
    'hindi-english': 'bg-purple-500/20 text-purple-400',
    mixed: 'bg-pink-500/20 text-pink-400',
  };

  const toneColors: Record<string, string> = {
    casual: 'bg-green-500/20 text-green-400',
    formal: 'bg-gray-500/20 text-gray-400',
    funny: 'bg-yellow-500/20 text-yellow-400',
    emotional: 'bg-red-500/20 text-red-400',
    mixed: 'bg-teal-500/20 text-teal-400',
  };

  return (
    <button
      onClick={onClick}
      className="w-full p-4 bg-wa-sidebar border border-wa-input hover:border-wa-teal rounded-lg transition-all hover:scale-[1.02] text-left"
    >
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-full bg-wa-teal flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-wa-text font-semibold text-lg mb-1 truncate">
            {sender.displayName}
          </h3>
          <div className="flex gap-2 mb-2 flex-wrap">
            <span className={`text-xs px-2 py-1 rounded ${languageColors[sender.language] || 'bg-gray-500/20 text-gray-400'}`}>
              {sender.language}
            </span>
            <span className={`text-xs px-2 py-1 rounded ${toneColors[sender.tone] || 'bg-gray-500/20 text-gray-400'}`}>
              {sender.tone}
            </span>
          </div>
          <p className="text-sm text-wa-muted mb-1">
            {sender.messageCount} messages
          </p>
          <p className="text-xs text-wa-muted italic line-clamp-2">
            "{sender.previewMessage}"
          </p>
        </div>
      </div>
    </button>
  );
}
