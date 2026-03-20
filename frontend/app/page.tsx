'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGhostStore } from '../store/ghostStore';
import FileUpload from '../components/FileUpload';
import ModelSelector from '../components/ModelSelector';
import { uploadChat } from '../lib/apiClient';

export default function HomePage() {
  const router = useRouter();
  const { userName, setUserName, selectedModel, setModel, setUploadResult } = useGhostStore();
  
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContinue = () => {
    if (userName.trim()) {
      setStep(2);
    }
  };

  const handleStartChatting = async () => {
    if (!selectedFile || !userName.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await uploadChat(selectedFile, userName);
      setUploadResult(result.uploadId, result.senders);
      router.push('/select');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to upload file');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-3">
            GhostChat <span className="text-4xl">👻</span>
          </h1>
          <p className="text-wa-muted text-lg">
            Chat with an AI that talks exactly like your contacts
          </p>
        </div>

        <div className="bg-wa-sidebar rounded-xl p-8 shadow-2xl border border-wa-input">
          {step === 1 ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Your WhatsApp display name
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g. sivachandrasekaran37"
                  className="w-full px-4 py-3 bg-wa-input border border-wa-muted rounded-lg focus:outline-none focus:border-wa-teal text-wa-text"
                />
                <p className="text-xs text-wa-muted mt-2">
                  This should match exactly how your name appears in the exported chat file
                </p>
              </div>

              <button
                onClick={handleContinue}
                disabled={!userName.trim()}
                className="w-full py-3 bg-wa-teal hover:bg-wa-green disabled:bg-wa-muted disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
              >
                Continue →
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <button
                onClick={() => setStep(1)}
                className="text-wa-muted hover:text-wa-text text-sm flex items-center gap-1"
              >
                ← Back
              </button>

              <FileUpload
                onFileSelect={setSelectedFile}
                selectedFile={selectedFile}
              />

              <ModelSelector value={selectedModel} onChange={setModel} />

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={handleStartChatting}
                disabled={!selectedFile || isLoading}
                className="w-full py-3 bg-wa-teal hover:bg-wa-green disabled:bg-wa-muted disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
              >
                {isLoading ? 'Processing...' : 'Start Chatting'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
