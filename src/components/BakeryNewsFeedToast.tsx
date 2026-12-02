import React, { useEffect, useState } from 'react';
import { Sparkles, UtensilsCrossed, X } from 'lucide-react';

export interface BakeryNewsFeedItem {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  category?: 'snack' | 'skewer' | 'drink' | 'combo';
  timestamp: number;
}

export const BAKERY_NEWS_EVENT = 'tbgm:bakery-news';
export const CAFE_FILTER_EVENT = 'tbgm:filter-cafe-menu';

export function triggerBakeryNewsFeed(item: Omit<BakeryNewsFeedItem, 'id' | 'timestamp'>) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(BAKERY_NEWS_EVENT, {
      detail: {
        ...item,
        id: Math.random().toString(36).slice(2, 9),
        timestamp: Date.now(),
      },
    })
  );
}

export function dispatchCafeFilter(category: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(CAFE_FILTER_EVENT, {
      detail: { category },
    })
  );
  // Also navigate to tiêm cafe vũ trụ board game if not already there
  window.dispatchEvent(
    new CustomEvent('tbgm:open-entertainment-location', {
      detail: { locationId: 'tiem-cafe-vu-tru-board-game' },
    })
  );
}

export const BakeryNewsFeedToast: React.FC = () => {
  const [activeNews, setActiveNews] = useState<BakeryNewsFeedItem | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleNewsEvent = (e: Event) => {
      const customEvent = e as CustomEvent<BakeryNewsFeedItem>;
      if (customEvent.detail) {
        setActiveNews(customEvent.detail);
      }
    };

    window.addEventListener(BAKERY_NEWS_EVENT, handleNewsEvent as EventListener);
    return () => {
      window.removeEventListener(BAKERY_NEWS_EVENT, handleNewsEvent as EventListener);
    };
  }, []);

  useEffect(() => {
    if (!activeNews) return;

    const timer = window.setTimeout(() => {
      setActiveNews(null);
    }, 4500);

    return () => window.clearTimeout(timer);
  }, [activeNews]);

  if (!activeNews) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] max-w-sm w-full px-4 pointer-events-none animate-tbgm-news-bounce">
      <div className="pointer-events-auto bakery-card rounded-2xl p-4 border-2 border-rose-400/90 dark:border-rose-600/80 bg-white/95 dark:bg-slate-900/95 shadow-xl backdrop-blur-md flex flex-col gap-3 relative overflow-hidden">
        {/* Soft magical glow background */}
        <div className="absolute -top-12 -right-12 w-28 h-28 rounded-full bg-rose-400/25 blur-xl pointer-events-none" />

        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 via-pink-500 to-amber-500 text-white flex items-center justify-center text-2xl shrink-0 shadow-md">
            {activeNews.emoji}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200 text-[10px] font-extrabold">
                <UtensilsCrossed className="w-3 h-3" />
                <span>BẢNG TIN TIỆM BÁNH</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveNews(null)}
                className="text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] cursor-pointer p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <h4 className="font-display font-bold text-sm truncate text-[var(--tbgm-text)]">
              Món mới: {activeNews.name} ✨
            </h4>

            <p className="text-xs text-[var(--tbgm-muted)] line-clamp-2 leading-relaxed">
              {activeNews.tagline}
            </p>
          </div>
        </div>

        {/* Quick Category Filter Icons / Buttons */}
        <div className="pt-2 border-t border-[var(--tbgm-border)] flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold text-[var(--tbgm-muted)]">Lọc nhanh theo loại:</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => dispatchCafeFilter('snack')}
              className="px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/70 border border-amber-300 text-[10px] font-extrabold text-amber-900 dark:text-amber-200 hover:scale-105 transition-transform cursor-pointer inline-flex items-center gap-1"
              title="Lọc nhanh các món Snack"
            >
              <span>🍿</span> Snack
            </button>
            <button
              type="button"
              onClick={() => dispatchCafeFilter('skewer')}
              className="px-2.5 py-1 rounded-xl bg-orange-100 dark:bg-orange-950/70 border border-orange-300 text-[10px] font-extrabold text-orange-900 dark:text-orange-200 hover:scale-105 transition-transform cursor-pointer inline-flex items-center gap-1"
              title="Lọc nhanh các món Xiên chiên"
            >
              <span>🍢</span> Xiên
            </button>
            <button
              type="button"
              onClick={() => dispatchCafeFilter('drink')}
              className="px-2.5 py-1 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-300 text-[10px] font-extrabold text-indigo-900 dark:text-indigo-200 hover:scale-105 transition-transform cursor-pointer inline-flex items-center gap-1"
              title="Lọc nhanh các món Soda & Đồ uống"
            >
              <span>🥤</span> Soda
            </button>
          </div>
        </div>

        {/* Countdown progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-200 dark:bg-rose-950 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-rose-500 to-amber-500 animate-tbgm-news-progress" />
        </div>
      </div>
    </div>
  );
};
