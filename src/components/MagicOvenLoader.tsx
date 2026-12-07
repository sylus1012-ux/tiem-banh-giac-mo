import React, { useEffect, useId, useState } from 'react';
import { useMidnightCursedMode } from '../utils/dreamNightStore';
import magicBakeryOven2dBg from '../assets/images/magic_bakery_oven_2d_bg_1796644234502.jpg';

/* ============================================================================
   Global Magic Oven Overlay Controller (zero-rerender pub/sub bus)
   ============================================================================ */

interface MagicOvenTask {
  id: number;
  title?: string;
  message: string;
  subtitle?: string;
  shadowMode?: boolean;
  safetyTimer: number;
}

interface MagicOvenSnapshot {
  visible: boolean;
  title?: string;
  message: string;
  subtitle?: string;
  shadowMode?: boolean;
}

type MagicOvenListener = (snapshot: MagicOvenSnapshot) => void;

const activeTasks: MagicOvenTask[] = [];
const listeners = new Set<MagicOvenListener>();
let nextTaskId = 1;

function getSnapshot(): MagicOvenSnapshot {
  const latest = activeTasks[activeTasks.length - 1];
  if (!latest) {
    return {
      visible: false,
      message: 'Đang nướng dữ liệu trong Lò Nướng Phép Thuật...',
    };
  }
  return {
    visible: true,
    title: latest.title,
    message: latest.message,
    subtitle: latest.subtitle,
    shadowMode: latest.shadowMode,
  };
}

function notifyListeners() {
  const snap = getSnapshot();
  listeners.forEach((fn) => fn(snap));
}

export function startMagicOven(
  message = 'Đang nướng dữ liệu trong Lò Nướng Phép Thuật...',
  options?: { title?: string; subtitle?: string; shadowMode?: boolean; safetyTimeoutMs?: number }
): () => void {
  const id = nextTaskId++;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    const idx = activeTasks.findIndex((t) => t.id === id);
    if (idx !== -1) {
      window.clearTimeout(activeTasks[idx].safetyTimer);
      activeTasks.splice(idx, 1);
      notifyListeners();
    }
  };

  const safetyTimer = window.setTimeout(stop, options?.safetyTimeoutMs ?? 30000);
  activeTasks.push({
    id,
    title: options?.title,
    message,
    subtitle: options?.subtitle,
    shadowMode: options?.shadowMode,
    safetyTimer,
  });
  notifyListeners();

  return stop;
}

export async function runWithMagicOven<T>(
  message: string,
  task: () => Promise<T> | T,
  options?: { title?: string; subtitle?: string; shadowMode?: boolean; minDurationMs?: number }
): Promise<T> {
  const minDurationMs = options?.minDurationMs ?? 720;
  const startedAt = Date.now();
  const stop = startMagicOven(message, {
    title: options?.title,
    subtitle: options?.subtitle,
    shadowMode: options?.shadowMode,
  });
  try {
    await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
    const result = await task();
    const elapsed = Date.now() - startedAt;
    if (elapsed < minDurationMs) {
      await new Promise<void>((resolve) =>
        window.setTimeout(resolve, minDurationMs - elapsed)
      );
    }
    return result;
  } finally {
    stop();
  }
}

/* ============================================================================
   Whimsical Rotating Baking Whisper Copy (Sweet & Shadow Midnight Modes)
   ============================================================================ */

const BAKING_WHISPERS = [
  'Canh lửa 180°C cho mẻ bánh thơm mềm...',
  'Rắc thêm chút bột sao lấp lánh phép thuật...',
  'Đánh thức linh hồn nhân vật bên trong lò ấm...',
  'Phết lớp kem ngọt mịn, sắp ra lò rồi nhé...',
];

const SHADOW_BAKING_WHISPERS = [
  'Ngọn lửa xanh-tím lúc 00:00 đang ủ chiếc bánh bóng đêm...',
  'Chú bánh hồn ma bên trong vừa khẽ mỉm cười...',
  'Đàn dơi nhỏ bay ra từ ống khói cổ tích lúc nửa đêm...',
  'Rắc bột trăng khuyết & đường đen, sắp ra lò rồi...',
];

/* ============================================================================
   Storybook Magic Oven Inline SVG Artwork (Daylight Sweet + Shadow Midnight)
   ============================================================================ */

const MagicOvenArtwork: React.FC<{ size?: 'md' | 'sm'; isShadow?: boolean }> = ({
  size = 'md',
  isShadow = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const dims = size === 'sm' ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-44 h-44 sm:w-52 sm:h-52';

  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dims} select-none overflow-visible`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-aura`} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor={isShadow ? '#a855f7' : '#fbbf24'} stopOpacity="0.52" />
          <stop offset="55%" stopColor={isShadow ? '#38bdf8' : '#fb7185'} stopOpacity="0.22" />
          <stop offset="100%" stopColor={isShadow ? '#4c1d95' : '#fb7185'} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`${uid}-body`} x1="40" y1="54" x2="180" y2="194" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isShadow ? '#3b2458' : '#fff7ec'} />
          <stop offset="55%" stopColor={isShadow ? '#26153d' : '#fde6d2'} />
          <stop offset="100%" stopColor={isShadow ? '#170c29' : '#f3c5b2'} />
        </linearGradient>

        <linearGradient id={`${uid}-copper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isShadow ? '#c084fc' : '#f6b992'} />
          <stop offset="50%" stopColor={isShadow ? '#7e22ce' : '#d97b59'} />
          <stop offset="100%" stopColor={isShadow ? '#4c1d95' : '#a84e38'} />
        </linearGradient>

        <radialGradient id={`${uid}-hearth`} cx="50%" cy="68%" r="62%">
          <stop offset="0%" stopColor={isShadow ? '#67e8f9' : '#fef08a'} />
          <stop offset="48%" stopColor={isShadow ? '#8b5cf6' : '#fb923c'} />
          <stop offset="86%" stopColor={isShadow ? '#3b0764' : '#9a3412'} />
          <stop offset="100%" stopColor={isShadow ? '#0f061c' : '#451a14'} />
        </radialGradient>

        <linearGradient id={`${uid}-frosting`} x1="90" y1="114" x2="130" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff1f5" />
          <stop offset="55%" stopColor="#fda4af" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>

        <linearGradient id={`${uid}-cup`} x1="94" y1="138" x2="126" y2="156" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isShadow ? '#a78bfa' : '#fde68a'} />
          <stop offset="100%" stopColor={isShadow ? '#581c87' : '#d97706'} />
        </linearGradient>

        <linearGradient id={`${uid}-glass`} x1="72" y1="98" x2="148" y2="162" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Ambient magic halo behind the oven */}
      <circle cx="110" cy="126" r="88" fill={`url(#${uid}-aura)`} className="tbgm-oven-glow" />

      {/* Ground shadow */}
      <ellipse cx="110" cy="198" rx="68" ry="10" fill={isShadow ? '#090414' : '#7c2d12'} fillOpacity={isShadow ? '0.45' : '0.18'} />

      {/* Chimney steam curls OR tiny flying violet bats in Shadow Mode */}
      {isShadow ? (
        <g>
          <path
            d="M138 35 Q142 30 145 34 Q148 30 152 35 Q148 35 145 37 Q142 35 138 35 Z"
            fill="#d8b4fe"
            className="tbgm-oven-steam-1"
          />
          <path
            d="M148 28 Q151 24 154 27 Q157 24 160 28 Q157 28 154 30 Q151 28 148 28 Z"
            fill="#67e8f9"
            className="tbgm-oven-steam-2"
          />
          <path
            d="M142 22 Q144.5 19 147 21.5 Q149.5 19 152 22 Q149.5 22 147 23.5 Q144.5 22 142 22 Z"
            fill="#f0abfc"
            className="tbgm-oven-steam-3"
          />
        </g>
      ) : (
        <g>
          <path
            d="M143 44 C139 36, 149 30, 144 22"
            stroke="#fde6d2"
            strokeWidth="4.5"
            strokeLinecap="round"
            className="tbgm-oven-steam-1"
          />
          <path
            d="M150 42 C155 34, 146 27, 152 18"
            stroke="#fecdd3"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="tbgm-oven-steam-2"
          />
          <circle cx="146" cy="36" r="3.5" fill="#fff7ed" className="tbgm-oven-steam-3" />
        </g>
      )}

      {/* Chimney */}
      <rect x="136" y="45" width="20" height="24" rx="5" fill={`url(#${uid}-copper)`} stroke={isShadow ? '#0f061c' : '#7c2d12'} strokeWidth="2.4" />
      <rect x="132" y="42" width="28" height="7" rx="3.5" fill={isShadow ? '#a855f7' : '#f6c4a4'} stroke={isShadow ? '#0f061c' : '#7c2d12'} strokeWidth="2.2" />

      {/* Oven Feet */}
      <path d="M58 186 L54 196 C54 198 56 199 58 199 L68 199 C70 199 71 198 71 196 L70 186 Z" fill={`url(#${uid}-copper)`} stroke={isShadow ? '#0f061c' : '#7c2d12'} strokeWidth="2.2" />
      <path d="M150 186 L149 196 C149 198 150 199 152 199 L162 199 C164 199 166 198 166 196 L162 186 Z" fill={`url(#${uid}-copper)`} stroke={isShadow ? '#0f061c' : '#7c2d12'} strokeWidth="2.2" />

      {/* Main Arched Bakery Oven Body */}
      <path
        d="M46 112 C46 72, 74 52, 110 52 C146 52, 174 72, 174 112 L174 176 C174 184, 168 190, 160 190 L60 190 C52 190, 46 184, 46 176 Z"
        fill={`url(#${uid}-body)`}
        stroke={isShadow ? '#c084fc' : '#7c2d12'}
        strokeWidth="3"
      />

      {/* Decorative Trim Band */}
      <path
        d="M49 92 L171 92"
        stroke={`url(#${uid}-copper)`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />

      {/* Top Temperature Magic Dial */}
      <circle cx="110" cy="73" r="13.5" fill={isShadow ? '#1e1033' : '#fffaf2'} stroke={isShadow ? '#a855f7' : '#9a3412'} strokeWidth="2.5" />
      <circle cx="110" cy="73" r="10" fill="none" stroke={isShadow ? '#38bdf8' : '#f59e0b'} strokeWidth="1.2" strokeDasharray="2 2.5" />
      <line
        x1="110"
        y1="73"
        x2="110"
        y2="63.5"
        stroke={isShadow ? '#f472b6' : '#e11d48'}
        strokeWidth="2.2"
        strokeLinecap="round"
        className="tbgm-oven-dial-needle"
      />
      <circle cx="110" cy="73" r="2.4" fill={isShadow ? '#e9d5ff' : '#9a3412'} />

      {/* Twin Stove Knobs */}
      <g>
        <circle cx="72" cy="76" r="6.5" fill={`url(#${uid}-copper)`} stroke={isShadow ? '#0f061c' : '#7c2d12'} strokeWidth="2" />
        <line x1="72" y1="72.5" x2="72" y2="76" stroke="#fff7ed" strokeWidth="1.8" strokeLinecap="round" />

        <circle cx="148" cy="76" r="6.5" fill={`url(#${uid}-copper)`} stroke={isShadow ? '#0f061c' : '#7c2d12'} strokeWidth="2" />
        <line x1="148" y1="72.5" x2="151" y2="75" stroke="#fff7ed" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* Outer Cast-Iron Oven Door Frame */}
      <path
        d="M65 130 C65 103, 84 96, 110 96 C136 96, 155 103, 155 130 L155 170 C155 175, 151 179, 146 179 L74 179 C69 179, 65 175, 65 170 Z"
        fill={isShadow ? '#150826' : '#5c2824'}
        stroke={isShadow ? '#7e22ce' : '#3f1a18'}
        strokeWidth="2.6"
      />

      {/* Glowing Interior Hearth Chamber */}
      <path
        d="M72 130 C72 108, 88 102, 110 102 C132 102, 148 108, 148 130 L148 168 C148 171, 145 173, 142 173 L78 173 C75 173, 72 171, 72 168 Z"
        fill={`url(#${uid}-hearth)`}
      />

      {/* Flickering Hearth Flames (Golden Orange vs Spectral Blue-Violet!) */}
      <g>
        <path
          d="M84 172 C82 163, 88 158, 91 153 C94 159, 98 163, 96 172 Z"
          fill={isShadow ? '#a855f7' : '#fb923c'}
          className="tbgm-oven-flame-1"
        />
        <path
          d="M102 172 C99 160, 107 154, 110 148 C114 155, 121 160, 118 172 Z"
          fill={isShadow ? '#38bdf8' : '#fde047'}
          className="tbgm-oven-flame-2"
        />
        <path
          d="M123 172 C121 163, 127 158, 130 153 C133 159, 137 164, 135 172 Z"
          fill={isShadow ? '#c084fc' : '#fb923c'}
          className="tbgm-oven-flame-3"
        />
        <path
          d="M106 172 C105 166, 108 162, 110 158 C112 162, 115 166, 114 172 Z"
          fill={isShadow ? '#ecfeff' : '#fffbeb'}
          className="tbgm-oven-flame-2"
        />
      </g>

      {/* Baking Rack */}
      <line x1="74" y1="156" x2="146" y2="156" stroke={isShadow ? '#3b0764' : '#7c2d12'} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="78" y1="156" x2="142" y2="156" stroke={isShadow ? '#c4b5fd' : '#fde68a'} strokeWidth="1" strokeOpacity="0.6" />

      {/* Rising Magical Cupcake OR Cute Ghost Cake in Shadow Mode */}
      <g className="tbgm-oven-dough">
        <path
          d="M94 140 L126 140 L122 154 L98 154 Z"
          fill={`url(#${uid}-cup)`}
          stroke={isShadow ? '#1e1033' : '#7c2d12'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {isShadow ? (
          <>
            {/* Adorable Little Ghost Cake Top */}
            <path
              d="M93 141 C93 125, 100 117, 110 117 C120 117, 127 125, 127 141 C124 139, 121 142, 118 140 C115 142, 112 139, 110 141 C107 139, 104 142, 101 140 C98 142, 95 139, 93 141 Z"
              fill="#f5f3ff"
              stroke="#4c1d95"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Cute ghost eyes & rosy cheeks */}
            <circle cx="104.5" cy="129.5" r="2" fill="#2e1065" />
            <circle cx="115.5" cy="129.5" r="2" fill="#2e1065" />
            <circle cx="101" cy="133" r="1.8" fill="#f472b6" fillOpacity="0.7" />
            <circle cx="119" cy="133" r="1.8" fill="#f472b6" fillOpacity="0.7" />
            <path d="M108 133 Q110 135 112 133" stroke="#2e1065" strokeWidth="1.4" strokeLinecap="round" />
            {/* Tiny crescent crown */}
            <path
              d="M112 109 C108 109, 106 112, 107 115 C109 116, 113 115, 114 112 C112 113, 110 112, 112 109 Z"
              fill="#67e8f9"
              stroke="#4c1d95"
              strokeWidth="1"
            />
          </>
        ) : (
          <>
            <line x1="103" y1="141" x2="104" y2="153" stroke="#92400e" strokeWidth="1.3" strokeOpacity="0.55" />
            <line x1="110" y1="141" x2="110" y2="153" stroke="#92400e" strokeWidth="1.3" strokeOpacity="0.55" />
            <line x1="117" y1="141" x2="116" y2="153" stroke="#92400e" strokeWidth="1.3" strokeOpacity="0.55" />
            <path
              d="M91 140 C90 131, 97 126, 103 126 C103 120, 110 116, 115 120 C118 122, 118 125, 118 126 C125 126, 130 132, 129 140 Z"
              fill={`url(#${uid}-frosting)`}
              stroke="#881337"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M98 134 C99 130, 104 128, 108 128"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeOpacity="0.75"
            />
            <path
              d="M110 110 L111.7 114.3 L116.2 114.6 L112.7 117.5 L113.8 122 L110 119.5 L106.2 122 L107.3 117.5 L103.8 114.6 L108.3 114.3 Z"
              fill="#fef08a"
              stroke="#b45309"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </>
        )}
      </g>

      {/* Glass Reflection Sheen over Oven Window */}
      <path
        d="M74 129 C74 109, 89 104, 110 104 C131 104, 146 109, 146 129 L146 167 L74 167 Z"
        fill={`url(#${uid}-glass)`}
      />
      <path
        d="M82 116 C86 111, 93 108, 100 108"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />

      {/* Oven Door Handle */}
      <rect
        x="92"
        y="181"
        width="36"
        height="5"
        rx="2.5"
        fill={isShadow ? '#c4b5fd' : '#fde68a'}
        stroke={isShadow ? '#0f061c' : '#7c2d12'}
        strokeWidth="1.8"
      />

      {/* Orbiting Twinkling Magic Sparkles */}
      <g>
        <path
          d="M34 84 L36.4 90.6 L43 93 L36.4 95.4 L34 102 L31.6 95.4 L25 93 L31.6 90.6 Z"
          fill={isShadow ? '#38bdf8' : '#fbbf24'}
          className="tbgm-oven-sparkle-1"
        />
        <path
          d="M188 74 L190 79.5 L195.5 81.5 L190 83.5 L188 89 L186 83.5 L180.5 81.5 L186 79.5 Z"
          fill={isShadow ? '#e879f9' : '#f472b6'}
          className="tbgm-oven-sparkle-2"
        />
        <path
          d="M184 144 L185.6 148.4 L190 150 L185.6 151.6 L184 156 L182.4 151.6 L178 150 L182.4 148.4 Z"
          fill={isShadow ? '#a78bfa' : '#fde047'}
          className="tbgm-oven-sparkle-3"
        />
        <path
          d="M32 146 L33.5 149.8 L37.3 151.3 L33.5 152.8 L32 156.6 L30.5 152.8 L26.7 151.3 L30.5 149.8 Z"
          fill={isShadow ? '#f472b6' : '#fb7185'}
          className="tbgm-oven-sparkle-4"
        />
        <circle cx="52" cy="54" r="3" fill={isShadow ? '#67e8f9' : '#fde68a'} className="tbgm-oven-sparkle-2" />
        <circle cx="176" cy="54" r="2.6" fill={isShadow ? '#e9d5ff' : '#fbcfe8'} className="tbgm-oven-sparkle-4" />
      </g>
    </svg>
  );
};

/* ============================================================================
   Inline / Page / Compact Magic Oven Loader Component
   ============================================================================ */

export interface MagicOvenLoaderProps {
  title?: string;
  message?: string;
  subtitle?: string;
  variant?: 'page' | 'compact' | 'overlay';
  shadowMode?: boolean;
  className?: string;
}

export const MagicOvenLoader: React.FC<MagicOvenLoaderProps> = ({
  title,
  message = 'Đang nướng dữ liệu nhân vật nóng hổi...',
  subtitle,
  variant = 'page',
  shadowMode,
  className = '',
}) => {
  const globalMidnight = useMidnightCursedMode();
  const isShadow = typeof shadowMode === 'boolean' ? shadowMode : globalMidnight;
  const [whisperIdx, setWhisperIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setWhisperIdx((prev) => (prev + 1) % BAKING_WHISPERS.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  const isCompact = variant === 'compact';
  const resolvedTitle =
    title || (isShadow ? 'Lò Nướng Bánh Bóng Đêm · 00:00' : 'Lò Nướng Phép Thuật');
  const whispers = isShadow ? SHADOW_BAKING_WHISPERS : BAKING_WHISPERS;
  const activeSubtitle = subtitle || whispers[whisperIdx % whispers.length];

  const surfaceClasses = isShadow
    ? 'bg-[#140b24] border-purple-400/65 text-[#f5f3ff] shadow-[0_24px_64px_-20px_rgba(126,34,206,0.65)]'
    : 'bg-[#fffaf2] border-amber-300/90 text-[#2b141d] shadow-[0_24px_60px_-20px_rgba(180,83,9,0.32)]';

  const cardClasses = [
    'tbgm-oven-enter relative overflow-hidden rounded-3xl border-2 text-center mx-auto',
    surfaceClasses,
    isCompact
      ? 'w-full max-w-md px-6 py-6'
      : 'w-full max-w-md px-7 py-8 sm:px-9 sm:py-9',
    className,
  ].join(' ');

  const cardBody = (
    <div role="status" aria-live="polite" className={cardClasses}>
      {/* 2D Fairy-Tale Bakery Oven Background Image */}
      <img
        src={magicBakeryOven2dBg}
        alt="Không gian Lò Nướng Phép Thuật 2D"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isShadow
            ? 'bg-gradient-to-b from-[#130824]/75 via-[#170b2c]/78 to-[#110620]/88'
            : 'bg-gradient-to-b from-white/55 via-[#fff8f1]/68 to-[#fff3e6]/82'
        }`}
      />

      <div className="relative z-10 flex flex-col items-center">
        <MagicOvenArtwork size={isCompact ? 'sm' : 'md'} isShadow={isShadow} />

        <div
          className={`${
            isCompact ? 'mt-2 space-y-1.5 px-3.5 py-2.5' : 'mt-3 space-y-2 px-4 py-3'
          } rounded-2xl border backdrop-blur-[2px] ${
            isShadow
              ? 'bg-[#120722]/75 border-purple-400/40'
              : 'bg-white/82 border-amber-200/90 shadow-xs'
          }`}
        >
          <div
            className={`text-[11px] font-extrabold uppercase tracking-[0.2em] ${
              isShadow ? 'text-cyan-300' : 'text-amber-800'
            }`}
          >
            {resolvedTitle}
          </div>

          <h2
            className={`font-display font-bold leading-snug ${
              isShadow ? 'text-[#f5f3ff]' : 'text-[#2b141d]'
            } ${isCompact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'}`}
          >
            {message}
          </h2>

          <p
            className={`text-xs sm:text-[13px] font-semibold min-h-[1.25rem] ${
              isShadow ? 'text-purple-200/95' : 'text-[#5e3442]'
            }`}
          >
            {activeSubtitle}
          </p>
        </div>

        {/* Sleek compositor-only shimmer bar */}
        <div
          aria-hidden="true"
          className={`mt-4 w-48 sm:w-56 h-2.5 rounded-full overflow-hidden border ${
            isShadow
              ? 'bg-purple-950/85 border-purple-400/40'
              : 'bg-white/85 border-amber-300/80'
          }`}
        >
          <div
            className={`h-full w-2/5 rounded-full bg-gradient-to-r tbgm-oven-shimmer-bar ${
              isShadow
                ? 'from-cyan-400 via-purple-400 to-fuchsia-400'
                : 'from-amber-400 via-rose-400 to-amber-300'
            }`}
          />
        </div>
      </div>
    </div>
  );

  if (variant === 'page') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-10 px-4">
        {cardBody}
      </div>
    );
  }

  return cardBody;
};

/* ============================================================================
   Global Processing Overlay (mounted once in AppShell)
   ============================================================================ */

export const MagicOvenOverlay: React.FC = () => {
  const [snap, setSnap] = useState<MagicOvenSnapshot>(() => getSnapshot());

  useEffect(() => {
    const listener: MagicOvenListener = (next) => setSnap(next);
    listeners.add(listener);
    setSnap(getSnapshot());
    return () => {
      listeners.delete(listener);
    };
  }, []);

  if (!snap.visible) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-[#22111b]/50 dark:bg-black/65 backdrop-blur-sm"
      aria-modal="true"
      role="dialog"
      aria-label={snap.title || 'Lò Nướng Phép Thuật'}
    >
      <MagicOvenLoader
        variant="overlay"
        title={snap.title}
        message={snap.message}
        subtitle={snap.subtitle}
        shadowMode={snap.shadowMode}
      />
    </div>
  );
};
