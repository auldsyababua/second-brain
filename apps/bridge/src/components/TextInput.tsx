'use client';

import { useState, KeyboardEvent } from 'react';

interface TextInputProps {
  onSubmit: (content: string) => void;
}

export function TextInput({ onSubmit }: TextInputProps) {
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (text.trim()) {
      onSubmit(text.trim());
      setText('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="space-y-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="What do you need to do? Just type it out..."
        className="w-full h-32 p-4 rounded-lg border border-gray-300 dark:border-gray-600
                   bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   resize-none"
      />
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-500">
          Press ⌘/Ctrl + Enter to submit
        </span>
        <button
          onClick={handleSubmit}
          disabled={!text.trim()}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium
                     hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
                     transition"
        >
          Send to Brain 🧠
        </button>
      </div>
    </div>
  );
}
