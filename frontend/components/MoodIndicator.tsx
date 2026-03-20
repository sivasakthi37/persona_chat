'use client';

interface MoodIndicatorProps {
  mood: string;
}

export default function MoodIndicator({ mood }: MoodIndicatorProps) {
  if (mood === 'neutral') return null;

  const moodConfig: Record<string, { emoji: string; color: string; label: string }> = {
    happy: { emoji: '😊', color: 'bg-green-500/20 text-green-400', label: 'Happy' },
    sad: { emoji: '😢', color: 'bg-blue-500/20 text-blue-400', label: 'Sad' },
    frustrated: { emoji: '😤', color: 'bg-orange-500/20 text-orange-400', label: 'Frustrated' },
    excited: { emoji: '🔥', color: 'bg-red-500/20 text-red-400', label: 'Excited' },
    anxious: { emoji: '😰', color: 'bg-yellow-500/20 text-yellow-400', label: 'Anxious' },
  };

  const config = moodConfig[mood];
  if (!config) return null;

  return (
    <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${config.color} animate-fade-in`}>
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </div>
  );
}
