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
  const [speechLang, setSpeechLang] = useState('en-IN');
  const recognitionRef = useRef(null);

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

  const toggleListening = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setListening(false);
      return;
    }

    try {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRec();
      rec.lang = speechLang;
      rec.interimResults = false;
      rec.continuous = false;

      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = (event) => {
        setListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          onError?.('Microphone permission denied. Please allow microphone access in your browser.');
        } else if (event.error !== 'aborted') {
          onError?.(`Voice input error: ${event.error}`);
        }
      };
      rec.onresult = (event) => {
        const transcript = Array.from(event.results || [])
          .map((r) => r[0]?.transcript || '')
          .join(' ')
          .trim();
        if (transcript) {
          onTranscript?.(transcript);
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err) {
      setListening(false);
      onError?.(err?.message || 'Unable to start voice recognition.');
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      <select
        value={speechLang}
        onChange={(e) => setSpeechLang(e.target.value)}
        aria-label="Voice input language"
        className="pf-input px-2 py-1 text-[11px]"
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
