'use client';

import { useState } from 'react';
import { VoiceInput } from '@/components/VoiceInput';
import { TextInput } from '@/components/TextInput';

const ENGINE_URL = process.env.NEXT_PUBLIC_ENGINE_URL || 'http://localhost:8000';

export default function BridgePage() {
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const [status, setStatus] = useState<string>('');
  const [lastResult, setLastResult] = useState<any>(null);

  const handleSubmit = async (content: string, inputType: 'text' | 'voice') => {
    setStatus('Processing...');

    try {
      const response = await fetch(`${ENGINE_URL}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          input_type: inputType,
          timestamp: new Date().toISOString(),
        }),
      });

      const result = await response.json();
      setLastResult(result);
      setStatus(result.success ? `✅ ${result.message}` : `❌ ${result.message}`);
    } catch (error) {
      setStatus(`❌ Error: ${error}`);
    }
  };

  return (
    <main className="container mx-auto p-8 max-w-2xl">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          🚀 JFDI Bridge
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Just F***ing Do It - Capture your thoughts, create tasks
        </p>
      </header>

      {/* Mode Toggle */}
      <div className="flex justify-center gap-4 mb-8">
        <button
          onClick={() => setMode('text')}
          className={`px-6 py-2 rounded-lg font-medium transition ${
            mode === 'text'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          ⌨️ Text
        </button>
        <button
          onClick={() => setMode('voice')}
          className={`px-6 py-2 rounded-lg font-medium transition ${
            mode === 'voice'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          🎤 Voice
        </button>
      </div>

      {/* Input Area */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
        {mode === 'text' ? (
          <TextInput onSubmit={(content) => handleSubmit(content, 'text')} />
        ) : (
          <VoiceInput onSubmit={(content) => handleSubmit(content, 'voice')} />
        )}
      </div>

      {/* Status */}
      {status && (
        <div className="text-center mb-6">
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
            {status}
          </p>
        </div>
      )}

      {/* Last Result */}
      {lastResult && (
        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
          <h3 className="font-medium mb-2 text-gray-900 dark:text-white">
            Last Result:
          </h3>
          {lastResult.raw_interpretation && (
            <p className="text-gray-600 dark:text-gray-400 mb-2">
              {lastResult.raw_interpretation}
            </p>
          )}
          {lastResult.tasks_created?.length > 0 && (
            <p className="text-sm text-gray-500">
              Tasks created: {lastResult.tasks_created.join(', ')}
            </p>
          )}
        </div>
      )}
    </main>
  );
}
