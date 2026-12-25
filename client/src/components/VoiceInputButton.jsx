import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const SPEECH_LANGS = [
  { code: 'en-IN', label: 'EN (IN)' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ' },
  { code: 'hi-IN', label: 'हिन्दी' }
];

export default function VoiceInputButton({ onTranscript, onError }) {
  const { t } = useTranslation();
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [speechLang, setSpeechLang] = useState('en-IN');
  const recognitionRef = useRef(null);
  const latestInterimRef = useRef('');
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    onErrorRef.current = onError;
  }, [onTranscript, onError]);

  useEffect(() => {
    try {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        setSupported(true);
      }
    } catch {
      setSupported(false);
    }
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
    };
  }, []);

  if (!supported) return null;

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
  };

  const toggleListening = () => {
    if (listening) {
      stopListening();
      return;
    }

    onErrorRef.current?.('');
    latestInterimRef.current = '';
    setInterimText('');

    try {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRec();
      rec.lang = speechLang;
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => setListening(true);

      rec.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript || '';
          if (result.isFinal) {
            finalChunk += text + ' ';
          } else {
            interimChunk += text;
          }
        }

        const cleanFinal = finalChunk.trim();
        if (cleanFinal) {
          onTranscriptRef.current?.(cleanFinal);
          latestInterimRef.current = '';
          setInterimText('');
        } else {
          latestInterimRef.current = interimChunk.trim();
          setInterimText(latestInterimRef.current);
        }
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          onErrorRef.current?.('Microphone permission denied. Please allow microphone access in your browser.');
        } else if (event.error === 'audio-capture') {
          onErrorRef.current?.('No microphone was found on this device.');
        } else if (event.error === 'no-speech') {
          onErrorRef.current?.('No speech was detected. Please speak clearly and try again.');
        } else if (event.error === 'network') {
          onErrorRef.current?.(
            'Voice recognition could not reach the browser speech service (blocked in privacy browsers like Brave). Please use Google Chrome/Edge or type your complaint.'
          );
        } else if (event.error === 'language-not-supported') {
          onErrorRef.current?.('This voice language is not supported by your browser. Please switch to EN (IN).');
        } else if (event.error !== 'aborted') {
          onErrorRef.current?.(`Voice input unavailable (${event.error}). Please type your description.`);
        }
        setListening(false);
      };

      rec.onend = () => {
        // Flush any remaining interim text so nothing spoken is lost
        if (latestInterimRef.current) {
          onTranscriptRef.current?.(latestInterimRef.current);
          latestInterimRef.current = '';
          setInterimText('');
        }
        setListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err) {
      setListening(false);
      onErrorRef.current?.(err?.message || 'Unable to start voice recognition.');
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      {listening && interimText && (
        <span className="text-[11px] text-amber-300 italic max-w-[200px] truncate">
          “{interimText}”
        </span>
      )}
      <select
        value={speechLang}
        onChange={(e) => setSpeechLang(e.target.value)}
        disabled={listening}
        aria-label="Voice input language"
        className="pf-input px-2 py-1 text-[11px] disabled:opacity-50"
      >
        {SPEECH_LANGS.map((l) => (
          <option key={l.code} value={l.code} className="bg-[var(--surface-card)] text-[var(--text-primary)]">
            {l.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={toggleListening}
        aria-label={listening ? 'Stop voice input' : 'Start voice input'}
        className={`pf-btn-ghost inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium ${
          listening ? 'border-rose-400/60 text-rose-300 bg-rose-500/15 animate-pulse' : ''
        }`}
      >
        {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
        <span>{listening ? t('form.voiceListening') : t('form.voiceStart')}</span>
      </button>
    </div>
  );
}
