'use client';

import { useRouter } from 'next/navigation';
import { useGhostStore } from '../../store/ghostStore';
import PersonCard from '../../components/PersonCard';
import { createPersona } from '../../lib/apiClient';
import { useState } from 'react';

export default function SelectPage() {
  const router = useRouter();
  const { uploadId, senders, selectedModel, setSession } = useGhostStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!uploadId || senders.length === 0) {
    router.push('/');
    return null;
  }

  const handleSelectPerson = async (personName: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await createPersona(uploadId, personName, selectedModel);
      setSession(result.sessionId, result.profile);
      router.push(`/chat/${result.sessionId}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create persona');
      setIsLoading(false);
    }
  };

  const modelNames = {
    claude: 'Claude',
    openai: 'GPT-4o',
    grok: 'Grok',
    groq: 'Groq',
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Who do you want to chat with?</h1>
          <p className="text-wa-muted">
            Powered by <span className="text-wa-teal font-medium">{modelNames[selectedModel]}</span>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500 rounded-lg text-red-400">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {senders.map((sender) => (
            <PersonCard
              key={sender.name}
              sender={sender}
              onClick={() => handleSelectPerson(sender.name)}
            />
          ))}
        </div>

        {isLoading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-wa-sidebar p-6 rounded-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-wa-teal mx-auto mb-4"></div>
                <p className="text-wa-text">Building personality profile...</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
