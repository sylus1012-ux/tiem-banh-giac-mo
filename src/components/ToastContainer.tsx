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
      className="fixed bottom-4 right-4 z-[9998] flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]"
    >
      {toasts.map((toast) => {
        if (toast.type === 'fresh-baked') {
          return (
            <div
              key={toast.id}
              className="flex items-start gap-3 px-4 py-3 rounded-2xl shadow-xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-rose-50 to-pink-50 tbgm-permanent-black transition-all animate-bounce"
              style={{ animationIterationCount: 1, animationDuration: '0.55s' }}
            >
              <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-xl shrink-0">
                🥐
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide">
                  <span>✨ Tiệm bánh vừa ra lò!</span>
                </div>
                <div className="text-xs sm:text-sm font-bold leading-snug">
                  <KonpeitoText text={toast.text} size="sm" />
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="ml-1 p-1 rounded-lg hover:bg-rose-100 opacity-75 hover:opacity-100 cursor-pointer shrink-0"
                aria-label="Đóng thông báo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        }

        return (
          <div
            key={toast.id}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-semibold transition-all ${
              toast.type === 'error'
                ? 'bg-red-50/95 border-red-200 tbgm-permanent-black'
                : toast.type === 'sparkle'
                  ? 'bg-rose-50/95 border-rose-300 tbgm-permanent-black'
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
              <CheckCircle2 className="w-4 h-4 text-rose-500 shrink-0" />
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
        );
      })}
    </div>
  );
});
