import React, { useEffect, useState } from 'react';
import { Flame, Moon, Sun } from 'lucide-react';
import { setMidnightCursedMode, useMidnightCursedMode } from '../utils/dreamNightStore';

const MIDNIGHT_WHISPERS = [
  '00:00 · Chiếc chuông gió ngoài cửa tiệm vừa khẽ rung lên...',
  '00:00 · Lò Nướng Phép Thuật đã chuyển sang ngọn lửa xanh-tím bóng đêm...',
  '00:00 · Có tiếng bước chân nhỏ xíu vang lên quanh tủ bánh tầng hầm...',
  '00:00 · Ánh nến tím đang canh giữ những bí mật ngọt ngào nhất của tiệm...',
];

export const MidnightCursedOverlay: React.FC = React.memo(() => {
  const midnightMode = useMidnightCursedMode();
  const [whisperIdx, setWhisperIdx] = useState(0);

  useEffect(() => {
    if (!midnightMode) return;
    const id = window.setInterval(() => {
      setWhisperIdx((prev) => (prev + 1) % MIDNIGHT_WHISPERS.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [midnightMode]);

  if (!midnightMode) return null;

  return (
    <>
      {/* Candlelight Crimson-Violet Vignette & Subtle Drifting Mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[55] tbgm-midnight-vignette"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-32 z-[56] bg-gradient-to-t from-[#16081f]/65 via-[#2e0c2c]/25 to-transparent"
      />

      {/* Discreet Midnight Mode Whisper & Instant Exit Bar */}
      <div className="fixed bottom-3 left-3 z-[88] max-w-[calc(100vw-24px)] sm:max-w-md rounded-2xl bg-[#160a22]/92 border border-purple-500/45 text-purple-100 shadow-[0_12px_32px_rgba(88,28,135,0.45)] backdrop-blur-md px-3.5 py-2 flex items-center gap-2.5 text-xs">
        <Flame className="w-4 h-4 text-fuchsia-400 shrink-0 tbgm-midnight-candle" />
        <span className="truncate font-medium text-purple-100/95">
          {MIDNIGHT_WHISPERS[whisperIdx]}
        </span>
        <button
          type="button"
          onClick={() => setMidnightCursedMode(false)}
          className="shrink-0 px-2.5 py-1 rounded-xl bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/40 text-amber-200 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
          title="Tắt Chế Độ Nửa Đêm 00:00"
        >
          <Sun className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sáng lại</span>
        </button>
      </div>

      {/* Tiny moon corner indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-20 right-4 z-[56] text-purple-300/60"
      >
        <Moon className="w-5 h-5" />
      </div>
    </>
  );
});
