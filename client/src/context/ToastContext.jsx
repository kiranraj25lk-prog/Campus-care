import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => {
          let borderTone = 'border-white/15';
          let icon = <Info className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />;

          if (toast.type === 'success') {
            borderTone = 'border-[var(--status-success-border)]';
            icon = <CheckCircle2 className="w-4 h-4 text-[var(--status-success-text)] shrink-0" />;
          } else if (toast.type === 'error') {
            borderTone = 'border-[var(--status-error-border)]';
            icon = <AlertCircle className="w-4 h-4 text-[var(--status-error-text)] shrink-0" />;
          }

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-full bg-[var(--surface-card)] backdrop-blur-xl border ${borderTone} text-white shadow-[0_12px_32px_rgba(0,0,0,0.28)] transition-all`}
            >
              {icon}
              <div className="flex-1 text-xs font-medium leading-snug text-white">
                {toast.message}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-[var(--text-muted)] hover:text-white transition-colors p-1 rounded-full"
                aria-label="Dismiss toast"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
