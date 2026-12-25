import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Copy,
  Check,
  Trash2,
  Minimize2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { matchScriptedFaq } from '../config/chatbotFaq';
import {
  COMPLAINT_CATEGORIES,
  formatCategoryLabel,
  formatDate,
  formatStatusLabel,
  formatTokenNumber
} from '../lib/complaintHelpers';

const AI_CHAT_ENABLED = import.meta.env.VITE_FEATURE_AI_CHAT !== 'false';
const API_BASE = import.meta.env.VITE_API_URL || '';

function formatTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export default function ChatbotWidget() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [aiUnavailable, setAiUnavailable] = useState(!AI_CHAT_ENABLED);
  const [copiedId, setCopiedId] = useState(null);
  const [flowStep, setFlowStep] = useState('idle'); // 'idle' | 'ask_category' | 'ask_desc' | 'ask_location'
  const [draftPrefill, setDraftPrefill] = useState({ category: 'hostel', description: '', location: '' });
  const [studentComplaints, setStudentComplaints] = useState([]);
  const [messages, setMessages] = useState([]);

  const listEndRef = useRef(null);
  const sessionKey = user?.id ? `campuscare_chat_${user.id}` : null;

  // Load session chat history or initialize welcome message
  useEffect(() => {
    if (!user?.id || user.role === 'admin' || user.role === 'staff') return;
    const firstName = (user.name || 'Student').split(' ')[0];
    try {
      const saved = sessionStorage.getItem(sessionKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed.slice(-10));
          return;
        }
      }
    } catch {
      // Ignore storage error
    }
    setMessages([
      {
        id: 'welcome',
        sender: 'bot',
        text: t('chatbot.welcome', { firstName }),
        ts: Date.now()
      }
    ]);
  }, [user?.id, user?.role, sessionKey, i18n.language]);

  // Persist last 10 messages in sessionStorage
  useEffect(() => {
    if (!sessionKey || !messages.length) return;
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify(messages.slice(-10)));
    } catch {
      // Ignore
    }
  }, [sessionKey, messages]);

  // Load student's own complaints for ticket tracking & context counts
  useEffect(() => {
    if (!user?.id || user.role === 'admin' || user.role === 'staff') return;
    supabase
      .from('complaints')
      .select('id, title, category, status, admin_remarks, updated_at, created_at, token_number')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setStudentComplaints(data);
      });
  }, [user?.id, user?.role, location.pathname]);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, typing]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!user || user.role === 'admin' || user.role === 'staff') {
    return null;
  }

  const openCount = studentComplaints.filter((c) => c.status !== 'resolved').length;
  const inProgressCount = studentComplaints.filter((c) => c.status === 'in_progress').length;

  const pushMsg = (sender, text, card = null) => {
    setMessages((prev) => [
      ...prev.slice(-9),
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, sender, text, card, ts: Date.now() }
    ]);
  };

  const handleClearChat = () => {
    const firstName = (user.name || 'Student').split(' ')[0];
    const initial = [{ id: 'welcome', sender: 'bot', text: t('chatbot.welcome', { firstName }), ts: Date.now() }];
    setMessages(initial);
    setFlowStep('idle');
    try {
      sessionStorage.removeItem(sessionKey);
    } catch {
      // Ignore
    }
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  const startFileFlow = () => {
    setFlowStep('ask_category');
    pushMsg(
      'bot',
      `Sure! Which category fits your issue? (${COMPLAINT_CATEGORIES.map((c) => c.label).join(', ')})`
    );
  };

  const lookupTicket = (rawText) => {
    const match = rawText.match(/(?:CC-\d{4,6}|C\d{3,8}|#?[A-Za-z0-9-]{4,12})/i);
    if (!match) return null;
    const tokenClean = match[0].replace(/^#/, '').toLowerCase();
    const found = studentComplaints.find(
      (c) =>
        formatTokenNumber(c).toLowerCase() === tokenClean ||
        String(c.id).toLowerCase().startsWith(tokenClean) ||
        `c${String(c.id).slice(0, 4).toLowerCase()}` === tokenClean
    );
    return found || 'NOT_FOUND';
  };

  const processUserMessage = async (text) => {
    const trimmed = text.trim().slice(0, 500);
    if (!trimmed || typing) return;

    pushMsg('user', trimmed);

    // Guided File-a-Complaint flow (frontend only)
    if (flowStep === 'ask_category') {
      const lower = trimmed.toLowerCase();
      const matched = COMPLAINT_CATEGORIES.find(
        (c) => lower.includes(c.value) || lower.includes(c.label.toLowerCase())
      );
      const chosen = matched ? matched.value : 'other';
      setDraftPrefill((p) => ({ ...p, category: chosen }));
      setFlowStep('ask_desc');
      pushMsg('bot', `Category set to ${formatCategoryLabel(chosen)}. Now briefly describe the problem.`);
      return;
    }

    if (flowStep === 'ask_desc') {
      setDraftPrefill((p) => ({ ...p, description: trimmed }));
      setFlowStep('ask_location');
      pushMsg('bot', 'Optional: Which building, room, or block is this in? (or type "skip")');
      return;
    }

    if (flowStep === 'ask_location') {
      const loc = trimmed.toLowerCase() === 'skip' ? '' : trimmed;
      const fullDesc = loc ? `${draftPrefill.description}\nLocation: ${loc}` : draftPrefill.description;
      setFlowStep('idle');
      pushMsg('bot', 'Opening the complaint form with your details pre-filled. Please review and click Submit!');
      navigate('/student/new-complaint', {
        state: {
          prefill: {
            title: draftPrefill.description.slice(0, 60),
            category: draftPrefill.category,
            description: fullDesc
          }
        }
      });
      return;
    }

    const lower = trimmed.toLowerCase();

    // Quick guided triggers
    if (lower === 'file a complaint' || lower.includes('file complaint')) {
      startFileFlow();
      return;
    }

    if (lower === 'track my complaint') {
      if (inProgressCount > 0) {
        pushMsg('bot', `You have ${inProgressCount} complaint(s) in progress. Please enter your ticket ID (e.g. CC-123456) to check status.`);
      } else {
        pushMsg('bot', 'Please enter your ticket ID (e.g. CC-123456) to check its latest status.');
      }
      return;
    }

    // Frontend-only ticket lookup (never sends ticket contents to AI)
    if (/(CC-\d{4,6}|C\d{3,8}|#[A-Za-z0-9]{4,8})/i.test(trimmed)) {
      const found = lookupTicket(trimmed);
      if (found === 'NOT_FOUND') {
        pushMsg('bot', "I couldn't find that complaint in your account.");
      } else if (found) {
        pushMsg('bot', `Status for ${formatTokenNumber(found)}:`, {
          token: formatTokenNumber(found),
          status: formatStatusLabel(found.status),
          department: formatCategoryLabel(found.category),
          remarks: found.admin_remarks || 'No remarks yet.',
          updated: formatDate(found.updated_at || found.created_at)
        });
      }
      return;
    }

    // Built-in FAQ match
    const faq = matchScriptedFaq(trimmed, i18n.language);
    if (faq && !AI_CHAT_ENABLED) {
      pushMsg('bot', faq);
      return;
    }

    // Call /api/chat if enabled
    if (AI_CHAT_ENABLED && !aiUnavailable) {
      setTyping(true);
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData?.session?.access_token;
        if (!token) throw new Error('No session');

        const nextHistory = [...messages.slice(-9), { sender: 'user', text: trimmed }];
        const res = await fetch(`${API_BASE}/api/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            messages: nextHistory.map((m) => ({ sender: m.sender, text: m.text })),
            page: location.pathname,
            language: i18n.language || 'en',
            counts: { open: openCount, inProgress: inProgressCount }
          })
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        if (data?.reply) {
          pushMsg('bot', data.reply);
          return;
        }
        throw new Error('Empty reply');
      } catch {
        setAiUnavailable(true);
      } finally {
        setTyping(false);
      }
    }

    // Scripted fallback
    if (faq) {
      pushMsg('bot', faq);
    } else if (inProgressCount > 0) {
      pushMsg('bot', `You have ${inProgressCount} complaint(s) in progress. Click "File a complaint" or type a ticket ID to track one.`);
    } else {
      pushMsg('bot', matchScriptedFaq('help', i18n.language));
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 no-print">
      {open ? (
        <div
          role="dialog"
          aria-label={t('chatbot.title')}
          className="fixed inset-0 sm:static sm:w-[390px] sm:h-[530px] pf-card flex flex-col overflow-hidden shadow-2xl border border-[var(--border-glow)] sm:rounded-[24px] rounded-none"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-white/[0.04] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/[0.1] border border-[var(--border-subtle)] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-white">{t('chatbot.title')}</h3>
                <p className="text-[10px] text-[var(--text-muted)]">
                  {openCount > 0 ? `${openCount} open complaint(s)` : 'Ready to help'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClearChat}
                title={t('chatbot.clearChat')}
                aria-label={t('chatbot.clearChat')}
                className="p-1.5 rounded-full hover:bg-white/10 text-[var(--text-secondary)]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Minimize"
                aria-label="Minimize chatbot"
                className="p-1.5 rounded-full hover:bg-white/10 text-[var(--text-secondary)]"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chatbot"
                className="p-1.5 rounded-full hover:bg-white/10 text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {aiUnavailable && (
            <div className="px-3 py-1.5 bg-[var(--status-warning-bg)] border-b border-[var(--status-warning-border)] text-[10px] text-[var(--status-warning-text)] text-center">
              {t('chatbot.fallbackBanner')}
            </div>
          )}

          {/* Quick Replies */}
          <div className="px-3 py-2 border-b border-[var(--border-subtle)] flex flex-wrap gap-1.5 bg-white/[0.02]">
            {[
              { label: t('chatbot.quickFile'), action: () => startFileFlow() },
              { label: t('chatbot.quickTrack'), action: () => processUserMessage('Track my complaint') },
              { label: t('chatbot.quickStatuses'), action: () => processUserMessage('What do the statuses mean?') },
              { label: t('chatbot.quickPhotos'), action: () => processUserMessage('Photo rules') },
              { label: t('chatbot.quickHelp'), action: () => processUserMessage('Help') }
            ].map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={q.action}
                className="pf-badge px-2.5 py-1 text-[10px] hover:bg-white/10 transition"
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-wrap leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-white text-black font-medium'
                      : 'bg-white/[0.06] border border-[var(--border-subtle)] text-white'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.card && (
                    <div className="mt-2 p-2.5 rounded-xl bg-black/25 border border-[var(--border-subtle)] space-y-1 text-[11px]">
                      <p><strong>Token:</strong> {m.card.token}</p>
                      <p><strong>Status:</strong> {m.card.status}</p>
                      <p><strong>Department:</strong> {m.card.department}</p>
                      <p><strong>Remarks:</strong> {m.card.remarks}</p>
                      <p><strong>Updated:</strong> {m.card.updated}</p>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1 px-1 text-[10px] text-[var(--text-muted)]">
                  <span>{formatTime(m.ts)}</span>
                  {m.sender === 'bot' && (
                    <button
                      type="button"
                      onClick={() => handleCopy(m.id, m.text)}
                      className="inline-flex items-center gap-0.5 hover:text-white"
                    >
                      {copiedId === m.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === m.id ? t('chatbot.copied') : t('chatbot.copy')}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce [animation-delay:120ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce [animation-delay:240ms]" />
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          <div className="px-3 py-1.5 bg-white/[0.02] border-t border-[var(--border-subtle)] text-[10px] text-[var(--text-muted)] text-center">
            {t('chatbot.disclaimer')}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const val = input;
              setInput('');
              processUserMessage(val);
            }}
            className="p-3 border-t border-[var(--border-subtle)] flex items-center gap-2"
          >
            <input
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('chatbot.placeholder')}
              className="pf-input flex-1 px-3.5 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={typing || !input.trim()}
              aria-label="Send chat message"
              className="pf-btn-primary p-2 rounded-full disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open CampusCare Assistant"
          className="pf-btn-primary h-12 px-4 rounded-full shadow-xl inline-flex items-center gap-2 text-xs font-medium"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">{t('chatbot.title')}</span>
        </button>
      )}
    </div>
  );
}
