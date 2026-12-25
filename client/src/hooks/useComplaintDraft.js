import { useEffect, useState, useCallback, useRef } from 'react';

const DRAFT_PREFIX = 'campuscare_draft_';

export function clearAllComplaintDrafts() {
  try {
    const keys = Object.keys(localStorage);
    for (const k of keys) {
      if (k.startsWith(DRAFT_PREFIX)) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

export function useComplaintDraft(userId, { title, description, category, severity }, setters) {
  const [draftRestored, setDraftRestored] = useState(false);
  const initializedRef = useRef(false);
  const storageKey = userId ? `${DRAFT_PREFIX}${userId}` : null;

  // Restore draft on mount when userId is ready
  useEffect(() => {
    if (!storageKey || initializedRef.current) return;
    initializedRef.current = true;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.title || parsed.description)) {
        if (parsed.title) setters.setTitle(parsed.title);
        if (parsed.description) setters.setDescription(parsed.description);
        if (parsed.category) setters.setCategory(parsed.category);
        if (parsed.severity) setters.setSeverity(parsed.severity);
        setDraftRestored(true);
      }
    } catch {
      // Ignore malformed draft
    }
  }, [storageKey]);

  // Debounced autosave (500 ms)
  useEffect(() => {
    if (!storageKey || !initializedRef.current) return;
    const timer = setTimeout(() => {
      try {
        if (!title.trim() && !description.trim()) {
          localStorage.removeItem(storageKey);
          return;
        }
        localStorage.setItem(
          storageKey,
          JSON.stringify({ title, description, category, severity, savedAt: Date.now() })
        );
      } catch {
        // Ignore quota/storage errors
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [storageKey, title, description, category, severity]);

  const clearDraft = useCallback(() => {
    if (!storageKey) return;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setDraftRestored(false);
  }, [storageKey]);

  const discardDraft = useCallback(() => {
    clearDraft();
    setters.setTitle('');
    setters.setDescription('');
    setters.setCategory('hostel');
    setters.setSeverity('Medium');
  }, [clearDraft, setters]);

  return { draftRestored, clearDraft, discardDraft };
}
