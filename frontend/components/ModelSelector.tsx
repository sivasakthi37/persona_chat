'use client';

import { AIModel } from '../types';

interface ModelSelectorProps {
  value: AIModel;
  onChange: (model: AIModel) => void;
}

export default function ModelSelector({ value, onChange }: ModelSelectorProps) {
  const models: { id: AIModel; name: string; icon: string; color: string }[] = [
    { id: 'claude', name: 'Claude', icon: '🟠', color: 'border-orange-500' },
    { id: 'openai', name: 'GPT-4o', icon: '🟢', color: 'border-green-500' },
    { id: 'grok', name: 'Grok', icon: '⚫', color: 'border-gray-500' },
    { id: 'groq', name: 'Groq', icon: '⚡', color: 'border-purple-500' },
  ];

  return (
    <div className="space-y-2">
      <label className="text-sm text-wa-muted">Select AI Model</label>
      <div className="grid grid-cols-3 gap-3">
        {models.map((model) => (
          <button
            key={model.id}
            onClick={() => onChange(model.id)}
            className={`p-4 rounded-lg border-2 transition-all ${
              value === model.id
                ? `${model.color} bg-wa-teal/10`
                : 'border-wa-input hover:border-wa-muted'
            }`}
          >
            <div className="text-2xl mb-1">{model.icon}</div>
            <div className="text-sm text-wa-text font-medium">{model.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
