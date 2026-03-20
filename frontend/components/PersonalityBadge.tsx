'use client';

interface PersonalityBadgeProps {
  label: string;
  value: string;
}

export default function PersonalityBadge({ label, value }: PersonalityBadgeProps) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 bg-wa-input rounded-full">
      <span className="text-xs text-wa-muted">{label}:</span>
      <span className="text-xs text-wa-text font-medium">{value}</span>
    </div>
  );
}
