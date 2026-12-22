import React from 'react';
import { Flame, Sun } from 'lucide-react';
import { setMidnightCursedMode, useMidnightCursedMode } from '../utils/dreamNightStore';

export const MidnightCursedOverlay: React.FC = React.memo(() => {
  const midnightMode = useMidnightCursedMode();

  if (!midnightMode) return null;

  return (
    <>
      {/* Deep Full-Screen Obsidian Night Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[35] tbgm-midnight-vignette"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-16 z-[36] bg-gradient-to-t from-[#120726]/30 via-transparent to-transparent"
      />

      {/* Compact single-button Night Mode pill without 00:00 */}
      <button
        type="button"
        onClick={() => setMidnightCursedMode(false)}
        title="Bấm để tắt Chế Độ Đêm"
        aria-label="Tắt Chế Độ Đêm"
        className="fixed top-14.5 right-2.5 z-[38] rounded-full bg-[#090612]/95 hover:bg-[#161029] border border-purple-400/50 text-purple-100 shadow-lg px-2 py-0.5 inline-flex items-center gap-1 text-[10px] font-bold cursor-pointer transition-colors"
      >
        <Flame className="w-3 h-3 text-fuchsia-400 shrink-0 tbgm-midnight-candle" />
        <span className="whitespace-nowrap">Đêm</span>
        <Sun className="w-2.5 h-2.5 text-amber-200/90 shrink-0" />
      </button>
    </>
  );
});
