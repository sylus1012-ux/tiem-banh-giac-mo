import React from 'react';
import { Flame, Sun } from 'lucide-react';
import { setMidnightCursedMode, useMidnightCursedMode } from '../utils/dreamNightStore';

export const MidnightCursedOverlay: React.FC = React.memo(() => {
  const midnightMode = useMidnightCursedMode();

  if (!midnightMode) return null;

  return (
    <>
      {/* Candlelight Crimson-Violet Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[35] tbgm-midnight-vignette"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-20 z-[36] bg-gradient-to-t from-[#16081f]/50 via-[#2e0c2c]/15 to-transparent"
      />

      {/* Ultra-compact Midnight 00:00 Badge — short & non-overlapping */}
      <div className="fixed top-15.5 right-3 z-[38] rounded-full bg-[#160a22]/90 border border-purple-400/50 text-purple-100 shadow-md px-2.5 py-1 inline-flex items-center gap-1.5 text-[11px]">
        <Flame className="w-3.5 h-3.5 text-fuchsia-400 shrink-0 tbgm-midnight-candle" />
        <span className="font-mono-num font-bold text-purple-100 whitespace-nowrap">
          00:00 · Đêm
        </span>
        <button
          type="button"
          onClick={() => setMidnightCursedMode(false)}
          className="ml-0.5 px-1.5 py-0.5 rounded-full bg-purple-500/30 hover:bg-purple-500/50 border border-purple-300/40 text-amber-200 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
          title="Tắt Chế Độ Ngọn Lửa 00:00"
          aria-label="Tắt Chế Độ Ngọn Lửa 00:00"
        >
          <Sun className="w-3 h-3" />
          <span>Tắt</span>
        </button>
      </div>
    </>
  );
});
