import React from 'react';
import { CheckCircle2, Info, Sparkles, X, XCircle } from 'lucide-react';
import { useToastActions, useToastList } from '../context/ToastContext';
import { KonpeitoText } from './KonpeitoIcon';

export const ToastContainer: React.FC = React.memo(() => {
  const toasts = useToastList();
  const { dismissToast } = useToastActions();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-semibold backdrop-blur-md transition-all ${
            toast.type === 'error'
              ? 'bg-red-50/95 dark:bg-red-950/90 border-red-200 dark:border-red-800 tbgm-permanent-black'
              : toast.type === 'sparkle'
                ? 'bg-rose-50/95 dark:bg-rose-950/95 border-rose-300 dark:border-rose-700 tbgm-permanent-black'
                : 'bakery-card tbgm-permanent-black'
          }`}
        >
          {toast.type === 'error' ? (
            <XCircle className="w-4 h-4 text-red-500 shrink-0" />
          ) : toast.type === 'sparkle' ? (
            <Sparkles className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-4 h-4 text-rose-500 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          )}
          <span className="leading-snug">
            <KonpeitoText text={toast.text} size="sm" />
          </span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="ml-1 p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
});
