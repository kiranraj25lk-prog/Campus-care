import React, { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Headphones,
  CheckCircle2,
  Search,
  PlusCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { analyzeComplaintText, CHATBOT_FAQS } from '../lib/aiEngine';
import {
  computeDeadline,
  formatCategoryLabel,
  formatStatusLabel,
  formatTokenNumber,
  insertComplaintWithFallback
} from '../lib/complaintHelpers';
import { triggerEmailNotification } from '../lib/notifications';

export default function ChatbotWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('chat'); // 'chat' | 'submit_title' | 'submit_desc' | 'handoff'
  const [draftComplaint, setDraftComplaint] = useState({ title: '', description: '', category: 'other', priority: 'Medium' });
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! I am the CampusCare Assistant. Ask me a question, check your complaint status, file a new complaint, or connect with support staff.'
    }
  ]);

  const listEndRef = useRef(null);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  // Only show the AI chatbot in the Student portal after logging in as a student
  if (!user || user.role === 'admin' || user.role === 'staff') {
    return null;
  }

  const pushMsg = (sender, text) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, sender, text }
    ]);
  };

  const handleCheckStatus = async () => {
    pushMsg('user', 'Check my complaint status');
    if (!user?.id) {
      pushMsg('bot', 'Please sign in first so I can securely look up your personal complaint status.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase
        .from('complaints')
        .select('id, title, status, priority, created_at')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false })
        .limit(4);
      if (error) throw error;
      if (!data || data.length === 0) {
        pushMsg('bot', 'You do not have any submitted complaints yet. Click "Submit via Chat" to file one.');
      } else {
        const summary = data
          .map((c) => `• ${formatTokenNumber(c)} "${c.title}" — ${formatStatusLabel(c.status)} (${c.priority || 'Medium'})`)
          .join('\n');
        pushMsg('bot', `Here are your recent complaints:\n${summary}`);
      }
    } catch (err) {
      pushMsg('bot', `Could not fetch your complaints: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleStartGuidedSubmit = () => {
    pushMsg('user', 'I want to submit a complaint');
    if (!user?.id) {
      pushMsg('bot', 'Please log in to your Student account first so I can submit a complaint under your profile.');
      return;
    }
    setMode('submit_title');
    pushMsg('bot', 'Sure! First, type a short title for your complaint (e.g., "Hostel 2nd floor Wi-Fi down").');
  };

  const handleStartHandoff = () => {
    pushMsg('user', 'Transfer to support staff');
    setMode('handoff');
    pushMsg('bot', 'Please type your query or issue below, and I will forward it directly to our campus support staff.');
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    pushMsg('user', text);

    if (mode === 'submit_title') {
      setDraftComplaint((p) => ({ ...p, title: text }));
      setMode('submit_desc');
      pushMsg('bot', 'Got it. Now please describe the issue in detail (location, impact, and urgency).');
      return;
    }

    if (mode === 'submit_desc') {
      setBusy(true);
      try {
        const analysis = analyzeComplaintText({ title: draftComplaint.title, description: text });
        const deadlineAt = computeDeadline(analysis.recommendedPriority);
        const created = await insertComplaintWithFallback({
          title: draftComplaint.title,
          description: text,
          category: analysis.suggestedCategory,
          priority: analysis.recommendedPriority,
          deadline_at: deadlineAt
        });
        triggerEmailNotification({
          type: 'confirmation',
          to: user?.email,
          studentName: user?.name || 'Student',
          complaintId: created?.id,
          title: draftComplaint.title,
          category: analysis.suggestedCategory,
          priority: analysis.recommendedPriority,
          deadlineAt
        });
        triggerEmailNotification({
          type: 'staff_new',
          complaintId: created?.id,
          title: draftComplaint.title,
          category: analysis.suggestedCategory,
          priority: analysis.recommendedPriority,
          deadlineAt
        });
        pushMsg(
          'bot',
          `Complaint submitted!\nToken Number: ${formatTokenNumber(created)}\nCategory: ${formatCategoryLabel(analysis.suggestedCategory)}\nPriority: ${analysis.recommendedPriority}\nA confirmation email has been queued.`
        );
      } catch (err) {
        pushMsg('bot', `Failed to submit complaint: ${err.message}`);
      } finally {
        setMode('chat');
        setBusy(false);
      }
      return;
    }

    if (mode === 'handoff') {
      setBusy(true);
      try {
        await supabase.from('chatbot_handoffs').insert({
          user_id: user?.id || null,
          user_email: user?.email || 'guest',
          query: text,
          conversation_summary: messages.slice(-4).map((m) => `${m.sender}: ${m.text}`).join('\n')
        });
      } catch {
        // Ignore if handoff table not yet migrated
      }
      triggerEmailNotification({
        type: 'staff_new',
        title: `[Support Handoff] ${text.slice(0, 50)}`,
        category: 'other',
        priority: 'High'
      });
      setMode('chat');
      setBusy(false);
      pushMsg('bot', 'Your query has been transferred to campus support staff. They will follow up shortly.');
      return;
    }

    // Default chat / FAQ / AI category suggestion
    const lower = text.toLowerCase();
    if (lower.includes('status') || lower.includes('track')) {
      await handleCheckStatus();
      return;
    }
    if (lower.includes('submit') || lower.includes('file') || lower.includes('new complaint')) {
      handleStartGuidedSubmit();
      return;
    }
    if (lower.includes('human') || lower.includes('staff') || lower.includes('support') || lower.includes('transfer')) {
      handleStartHandoff();
      return;
    }

    const faqHit = CHATBOT_FAQS.find((f) =>
      f.q.toLowerCase().split(' ').some((w) => w.length > 4 && lower.includes(w))
    );
    if (faqHit) {
      pushMsg('bot', faqHit.a);
      return;
    }

    const analysis = analyzeComplaintText({ title: text, description: text });
    pushMsg(
      'bot',
      `It sounds like a "${formatCategoryLabel(analysis.suggestedCategory)}" issue (${analysis.recommendedPriority} priority). You can click "Submit via Chat" below to file it, or "Talk to Staff" if you need human help.`
    );
  };

  return (
    <div className="fixed bottom-5 left-5 z-50">
      {open ? (
        <div className="pf-card w-[calc(100vw-2.5rem)] sm:w-[380px] h-[490px] flex flex-col overflow-hidden shadow-2xl border border-[var(--border-glow)]">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-white/[0.04] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/[0.1] border border-[var(--border-subtle)] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-white">CampusCare AI Assistant</h3>
                <p className="text-[10px] text-[var(--text-muted)]">
                  {user ? `Signed in as ${user.name || user.email}` : 'Guest mode • Sign in for status'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="p-1.5 rounded-full hover:bg-white/10 text-[var(--text-secondary)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Action Pills */}
          <div className="px-3 py-2 border-b border-[var(--border-subtle)] flex flex-wrap gap-1.5 bg-white/[0.02]">
            <button
              type="button"
              onClick={handleStartGuidedSubmit}
              className="pf-badge px-2.5 py-1 text-[10px] hover:bg-white/10 transition inline-flex items-center gap-1"
            >
              <PlusCircle className="w-3 h-3" /> Submit via Chat
            </button>
            <button
              type="button"
              onClick={handleCheckStatus}
              className="pf-badge px-2.5 py-1 text-[10px] hover:bg-white/10 transition inline-flex items-center gap-1"
            >
              <Search className="w-3 h-3" /> Check Status
            </button>
            <button
              type="button"
              onClick={handleStartHandoff}
              className="pf-badge px-2.5 py-1 text-[10px] hover:bg-white/10 transition inline-flex items-center gap-1"
            >
              <Headphones className="w-3 h-3" /> Talk to Staff
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-wrap leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-white text-black font-medium'
                      : 'bg-white/[0.06] border border-[var(--border-subtle)] text-white'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {busy && (
              <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 animate-pulse" />
                Processing...
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 border-t border-[var(--border-subtle)] flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === 'submit_title'
                  ? 'Enter complaint title...'
                  : mode === 'submit_desc'
                  ? 'Describe the issue...'
                  : mode === 'handoff'
                  ? 'Write message for support staff...'
                  : 'Ask a question or describe an issue...'
              }
              className="pf-input flex-1 px-3.5 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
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
          aria-label="Open CampusCare AI Chatbot"
          className="pf-btn-primary h-12 px-4 rounded-full shadow-xl inline-flex items-center gap-2 text-xs font-medium"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">AI Assistant</span>
        </button>
      )}
    </div>
  );
}
