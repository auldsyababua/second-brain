'use client';

import { useState, useRef, useEffect } from 'react';

interface VoiceInputProps {
  onSubmit: (content: string) => void;
}

export function VoiceInput({ onSubmit }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check for Web Speech API support
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
            setTranscript((prev) => prev + ' ' + finalTranscript);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          setError(`Voice recognition error: ${event.error}`);
          setIsRecording(false);
        };
      } else {
        setError('Voice recognition not supported in this browser');
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setTranscript('');
      setError(null);
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  const handleSubmit = () => {
    if (transcript.trim()) {
      onSubmit(transcript.trim());
      setTranscript('');
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex flex-col items-center space-y-4">
        <button
          onClick={toggleRecording}
          disabled={!!error}
          className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl
                     transition-all duration-300 ${
                       isRecording
                         ? 'bg-red-500 animate-pulse scale-110'
                         : 'bg-blue-600 hover:bg-blue-700'
                     } text-white disabled:opacity-50`}
        >
          {isRecording ? '⏹️' : '🎤'}
        </button>
        <p className="text-gray-600 dark:text-gray-400">
          {isRecording ? 'Recording... Click to stop' : 'Click to start recording'}
        </p>
      </div>

      {transcript && (
        <div className="bg-gray-100 dark:bg-gray-900 rounded-lg p-4">
          <p className="text-gray-700 dark:text-gray-300 mb-4">{transcript}</p>
          <button
            onClick={handleSubmit}
            className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium
                       hover:bg-blue-700 transition"
          >
            Send to Brain 🧠
          </button>
        </div>
      )}
    </div>
  );
}
