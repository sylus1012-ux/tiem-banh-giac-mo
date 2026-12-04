import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useBakery } from '../context/BakeryContext';
import { AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';
import { hexToHsl, hslToHex, normalizeHex } from '../utils/colorTheme';
import {
  SEAL_MAGIC_EVENT,
  SWEET_CELEBRATION_EVENT,
  type SealMagicBurstDetail,
  type SweetMissionCelebrationDetail,
} from '../utils/confetti';
import type { MysticalHeartFrameVariant } from '../types';
import { useSealAutoColors } from '../utils/sealAutoColor';
import {
  isLegacyOrDefaultAvatar,
  KUROMI_DEFAULT_AVATAR_PATH,
  resolveKuromiSafeAvatar,
} from './KuromiFaceLogo';

export const KIRIYA_AOI_AVATAR_PATH = KUROMI_DEFAULT_AVATAR_PATH;

export interface MysticalHeartFramePreset {
  id: MysticalHeartFrameVariant;
  name: string;
  subtitle: string;
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  innerGlow: string;
  starColor: string;
  sealRimLight: string;
  sealRimMid: string;
  sealRimDark: string;
  sealWellTop: string;
  sealWellBottom: string;
  sealAccent: string;
}

export const MYSTICAL_HEART_FRAMES: MysticalHeartFramePreset[] = [
  {
    id: 'heart-aoi-mystic',
    name: 'Hào Quang Lam Tím Huyền Ảo',
    subtitle: 'Kuromi · Pastel Dream',
    gradStart: '#38bdf8',
    gradMid: '#6366f1',
    gradEnd: '#c084fc',
    innerGlow: '#e9d5ff',
    starColor: '#fde68a',
    sealRimLight: '#e0f2fe',
    sealRimMid: '#818cf8',
    sealRimDark: '#1e1b4b',
    sealWellTop: '#1e2554',
    sealWellBottom: '#2e1065',
    sealAccent: '#c4b5fd',
  },
  {
    id: 'heart-sapphire-star',
    name: 'Hào Quang Lam Ngọc Ánh Sao',
    subtitle: 'Sapphire Starlight',
    gradStart: '#22d3ee',
    gradMid: '#2563eb',
    gradEnd: '#818cf8',
    innerGlow: '#bae6fd',
    starColor: '#fef08a',
    sealRimLight: '#cffafe',
    sealRimMid: '#60a5fa',
    sealRimDark: '#172554',
    sealWellTop: '#172554',
    sealWellBottom: '#1e1b4b',
    sealAccent: '#7dd3fc',
  },
  {
    id: 'heart-violet-dream',
    name: 'Hào Quang Tím Mộng Mơ',
    subtitle: 'Mystical Lavender Aura',
    gradStart: '#60a5fa',
    gradMid: '#8b5cf6',
    gradEnd: '#e879f9',
    innerGlow: '#f5d0fe',
    starColor: '#fde047',
    sealRimLight: '#f3e8ff',
    sealRimMid: '#a78bfa',
    sealRimDark: '#2e1065',
    sealWellTop: '#2e1065',
    sealWellBottom: '#3b0764',
    sealAccent: '#e9d5ff',
  },
  {
    id: 'heart-prism-crystal',
    name: 'Pha Lê Huyền Quang',
    subtitle: 'Kuromi · Prism Crystal',
    gradStart: '#38bdf8',
    gradMid: '#7c3aed',
    gradEnd: '#d8b4fe',
    innerGlow: '#cffafe',
    starColor: '#fcd34d',
    sealRimLight: '#e0e7ff',
    sealRimMid: '#93c5fd',
    sealRimDark: '#1e1b4b',
    sealWellTop: '#162447',
    sealWellBottom: '#311b63',
    sealAccent: '#a5f3fc',
  },
];

export const MYSTICAL_HEART_FRAME_MAP = new Map<string, MysticalHeartFramePreset>(
  MYSTICAL_HEART_FRAMES.map((f) => [f.id, f])
);

interface AoiHeartCrestAvatarProps {
  avatarUrl?: string;
  frameId?: string | null;
  displayName?: string;
  sealMotto?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'gate';
  showSeal?: boolean;
  sealInteractive?: boolean;
  sealKnocking?: boolean;
  onSealClick?: () => void;
  forcedSealMagic?: SealMagicBurstDetail | null;
  customRingColor?: string | null;
  className?: string;
}

interface SealBurstParticle {
  id: string;
  emoji: string;
  dx: number;
  dy: number;
  rot: number;
  sizePx: number;
  delayMs: number;
}

function createSealBurstParticles(
  burst: SealMagicBurstDetail,
  sealSize: number
): SealBurstParticle[] {
  const count = sealSize >= 80 ? 12 : sealSize >= 40 ? 9 : 6;
  const minR = Math.max(24, sealSize * 0.62);
  const maxR = Math.max(40, sealSize * 1.18);
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const radius = minR + Math.random() * (maxR - minR);
    return {
      id: `${burst.burstId}-sp-${i}`,
      emoji: burst.effect.emojis[i % burst.effect.emojis.length],
      dx: Math.round(Math.cos(angle) * radius),
      dy: Math.round(Math.sin(angle) * radius),
      rot: Math.round((Math.random() - 0.5) * 60),
      sizePx: sealSize >= 80 ? 16 + Math.round(Math.random() * 8) : 12 + Math.round(Math.random() * 5),
      delayMs: Math.round(Math.random() * 140),
    };
  });
}

const SIZE_CONFIG: Record<
  NonNullable<AoiHeartCrestAvatarProps['size']>,
  {
    sealClass: string;
    particleScale: number;
  }
> = {
  xs: {
    sealClass: 'w-9 h-9',
    particleScale: 24,
  },
  sm: {
    sealClass: 'w-11 h-11',
    particleScale: 34,
  },
  md: {
    sealClass: 'w-16 h-16',
    particleScale: 52,
  },
  lg: {
    sealClass: 'w-24 h-24',
    particleScale: 74,
  },
  xl: {
    sealClass: 'w-32 h-32 sm:w-36 sm:h-36',
    particleScale: 96,
  },
  gate: {
    sealClass: 'w-48 h-48 sm:w-56 sm:h-56',
    particleScale: 140,
  },
};

export const AoiHeartCrestAvatar: React.FC<AoiHeartCrestAvatarProps> = React.memo(
  ({
    avatarUrl,
    frameId = 'heart-aoi-mystic',
    displayName = 'Kuromi',
    sealMotto = 'GHÉ TIỆM MUA BÁNH',
    size = 'lg',
    showSeal = false,
    sealInteractive = false,
    sealKnocking = false,
    onSealClick,
    forcedSealMagic = null,
    customRingColor,
    className = '',
  }) => {
    const { settings } = useBakery();
    const uid = useId().replace(/:/g, '');
    const usingDefaultKuromi = isLegacyOrDefaultAvatar(avatarUrl);
    const resolvedAvatar = resolveKuromiSafeAvatar(avatarUrl);
    const heartPreset =
      (frameId && MYSTICAL_HEART_FRAME_MAP.get(frameId)) ||
      (!frameId || !AVATAR_FRAMES_BY_ID.has(frameId) ? MYSTICAL_HEART_FRAMES[0] : null);
    const catalogFrame =
      !heartPreset && frameId ? AVATAR_FRAMES_BY_ID.get(frameId) : undefined;
    const dims = SIZE_CONFIG[size];
    const baseSealTheme = heartPreset || MYSTICAL_HEART_FRAMES[0];

    const autoRandomEnabled =
      Boolean(showSeal && !customRingColor) &&
      settings.sealAppearance?.autoRandomColor !== false;
    const autoColors = useSealAutoColors(autoRandomEnabled);

    const effectiveRingHex = normalizeHex(
      customRingColor ??
        (autoRandomEnabled ? autoColors?.ringHex : settings.sealAppearance?.ringColorHex) ??
        ''
    );
    const sealTheme = useMemo(() => {
      if (!effectiveRingHex) {
        return {
          ...baseSealTheme,
          sealRimDeep: '#312e81',
          sealRimStroke: '#e0f2fe',
          sealWellHighlight: '#312e81',
        };
      }
      const { h, s, l } = hexToHsl(effectiveRingHex);
      const richSat = s < 10 ? s : Math.min(100, Math.max(s, 36));
      return {
        ...baseSealTheme,
        gradStart: hslToHex((h + 12) % 360, richSat, Math.min(82, Math.max(54, l + 14))),
        gradMid: effectiveRingHex,
        gradEnd: hslToHex((h + 344) % 360, richSat, Math.min(80, Math.max(52, l + 10))),
        sealRimLight: hslToHex(h, Math.min(100, s + 8), Math.min(95, Math.max(78, l + 28))),
        sealRimMid: effectiveRingHex,
        sealRimDeep: hslToHex(h, Math.min(100, s + 10), Math.max(16, l - 22)),
        sealRimDark: hslToHex(h, Math.min(100, s + 12), Math.max(10, l - 32)),
        sealRimStroke: hslToHex(h, Math.min(100, s + 6), Math.min(96, Math.max(82, l + 32))),
        sealWellHighlight: hslToHex(h, Math.min(100, s + 8), Math.max(20, l - 18)),
        sealWellTop: hslToHex(h, Math.min(100, s + 10), Math.max(14, l - 28)),
        sealWellBottom: hslToHex((h + 350) % 360, Math.min(100, s + 12), Math.max(9, l - 36)),
        sealAccent: hslToHex(h, Math.min(100, s + 12), Math.min(92, Math.max(70, l + 24))),
      };
    }, [baseSealTheme, effectiveRingHex]);

    const [eventSealMagic, setEventSealMagic] = useState<SealMagicBurstDetail | null>(null);
    const magicTimerRef = useRef<number | null>(null);

    useEffect(() => {
      if (!showSeal || forcedSealMagic) return;

      const triggerLocalBurst = (burst: SealMagicBurstDetail) => {
        setEventSealMagic(burst);
        if (magicTimerRef.current !== null) {
          window.clearTimeout(magicTimerRef.current);
        }
        magicTimerRef.current = window.setTimeout(() => {
          setEventSealMagic((cur) => (cur?.burstId === burst.burstId ? null : cur));
        }, 2500);
      };

      const onSweetCelebration = (ev: Event) => {
        const detail = (ev as CustomEvent<SweetMissionCelebrationDetail>).detail;
        if (!detail?.sealMagic) return;
        triggerLocalBurst({
          burstId: detail.burstId,
          effect: detail.sealMagic,
          questTitle: detail.questTitle,
        });
      };

      const onSealMagic = (ev: Event) => {
        const detail = (ev as CustomEvent<SealMagicBurstDetail>).detail;
        if (!detail?.effect) return;
        triggerLocalBurst(detail);
      };

      window.addEventListener(SWEET_CELEBRATION_EVENT, onSweetCelebration);
      window.addEventListener(SEAL_MAGIC_EVENT, onSealMagic);
      return () => {
        window.removeEventListener(SWEET_CELEBRATION_EVENT, onSweetCelebration);
        window.removeEventListener(SEAL_MAGIC_EVENT, onSealMagic);
        if (magicTimerRef.current !== null) {
          window.clearTimeout(magicTimerRef.current);
        }
      };
    }, [showSeal, forcedSealMagic]);

    const activeSealMagic = forcedSealMagic || eventSealMagic;
    const sealParticles = useMemo(
      () => (activeSealMagic ? createSealBurstParticles(activeSealMagic, dims.particleScale) : []),
      [activeSealMagic, dims.particleScale]
    );

    const sealSvg = (
      <svg
        viewBox="0 0 120 120"
        className={`${dims.sealClass} overflow-visible drop-shadow-[0_12px_28px_rgba(15,23,42,0.45)]`}
        aria-hidden={sealInteractive ? true : undefined}
        role={sealInteractive ? undefined : 'img'}
        aria-label={sealInteractive ? undefined : `Con dấu ${displayName} · ${sealMotto}`}
      >
        <defs>
          {/* 3D Directional Bevel Metallic/Wax Outer Ring Gradient */}
          <linearGradient id={`seal-bevel-${uid}`} x1="18%" y1="12%" x2="84%" y2="88%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="18%" stopColor={sealTheme.sealRimLight} />
            <stop offset="50%" stopColor={sealTheme.sealRimMid} />
            <stop offset="82%" stopColor={sealTheme.sealRimDeep} />
            <stop offset="100%" stopColor={sealTheme.sealRimDark} />
          </linearGradient>

          {/* Subtle Inner Bevel Step Gradient */}
          <linearGradient id={`seal-lip-${uid}`} x1="82%" y1="86%" x2="18%" y2="14%">
            <stop offset="0%" stopColor={sealTheme.sealRimLight} stopOpacity="0.85" />
            <stop offset="50%" stopColor={sealTheme.gradMid} stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.92" />
          </linearGradient>

          {/* Deep Mystical Sapphire-Violet Inner Well */}
          <radialGradient id={`seal-well-${uid}`} cx="42%" cy="34%" r="68%">
            <stop offset="0%" stopColor={sealTheme.sealWellHighlight} />
            <stop offset="52%" stopColor={sealTheme.sealWellTop} />
            <stop offset="100%" stopColor={sealTheme.sealWellBottom} />
          </radialGradient>

          <clipPath id={`seal-portrait-clip-${uid}`}>
            <circle cx="60" cy="60" r="34.5" />
          </clipPath>
        </defs>

        {/* Outer Soft Orbiting Glow Ring with Sparkle Glints */}
        <g
          className="animate-tbgm-seal-idle-orbit-reverse"
          style={{
            transformBox: 'view-box',
            transformOrigin: '60px 60px',
          }}
        >
          <circle
            cx="60"
            cy="60"
            r="57.5"
            fill="none"
            stroke={sealTheme.gradEnd}
            strokeOpacity="0.62"
            strokeWidth="1.8"
            strokeDasharray="10 6 3 6"
            className="transition-colors duration-700"
          />
          <circle cx="60" cy="2.5" r="2.2" fill="#ffffff" fillOpacity="0.95" />
          <circle cx="60" cy="117.5" r="2" fill={sealTheme.starColor} fillOpacity="0.95" />
        </g>

        {/* Thick 3D Beveled Circular Medallion Rim */}
        <circle
          cx="60"
          cy="60"
          r="54"
          fill={`url(#seal-bevel-${uid})`}
          stroke={sealTheme.sealRimStroke}
          strokeOpacity="0.62"
          strokeWidth="1.2"
          className="transition-colors duration-700"
        />

        {/* Recessed Inner Step Ring */}
        <circle cx="60" cy="60" r="43" fill={`url(#seal-lip-${uid})`} />

        {/* Deep Inner Seal Well */}
        <circle cx="60" cy="60" r="40" fill={`url(#seal-well-${uid})`} />

        {/* Center Kuromi Face or Custom User Portrait Inside the 3D Con Dấu */}
        <image
          href={resolvedAvatar}
          x={usingDefaultKuromi ? '12' : '22'}
          y={usingDefaultKuromi ? '10' : '22'}
          width={usingDefaultKuromi ? '96' : '76'}
          height={usingDefaultKuromi ? '96' : '76'}
          preserveAspectRatio={usingDefaultKuromi ? 'xMidYMid slice' : 'xMidYMin slice'}
          clipPath={`url(#seal-portrait-clip-${uid})`}
        />

        {/* Slowly Rotating Dashed Inner Circle Ring Framing Portrait */}
        <circle
          cx="60"
          cy="60"
          r="35.5"
          fill="none"
          stroke={sealTheme.sealAccent}
          strokeOpacity="0.92"
          strokeWidth="1.4"
          strokeDasharray="3.2 4"
          className="animate-tbgm-seal-idle-orbit"
          style={{
            transformBox: 'view-box',
            transformOrigin: '60px 60px',
          }}
        />

        {/* Top 4-Point Sparkle Star (12 o'clock) */}
        <path
          d="M 60 20.5 L 61.6 24.7 L 65.8 26.3 L 61.6 27.9 L 60 32.1 L 58.4 27.9 L 54.2 26.3 L 58.4 24.7 Z"
          fill="#f8fafc"
          className="animate-tbgm-seal-idle-twinkle"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />

        {/* Bottom 4-Point Sparkle Star (6 o'clock) */}
        <path
          d="M 60 87.9 L 61.6 92.1 L 65.8 93.7 L 61.6 95.3 L 60 99.5 L 58.4 95.3 L 54.2 93.7 L 58.4 92.1 Z"
          fill="#e9d5ff"
          className="animate-tbgm-seal-idle-twinkle"
          style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: '1.2s' }}
        />
      </svg>
    );

    const sealCore = (
      <div className="relative inline-flex items-center justify-center tbgm-seal-touch-lock">
        {/* Soft Halo Behind Con Dấu */}
        <div
          className="animate-tbgm-seal-idle-halo pointer-events-none absolute -inset-3 rounded-full opacity-30 transition-colors duration-700 z-0"
          style={{
            background: `radial-gradient(circle, ${sealTheme.gradStart}66 0%, ${sealTheme.gradEnd}38 55%, transparent 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Enchanted Sweet Magic Aura & Particles Bursting on Mission Completion */}
        {activeSealMagic && (
          <div
            key={`magic-${activeSealMagic.burstId}`}
            className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
            aria-hidden="true"
          >
            <span
              className="animate-tbgm-seal-aura absolute -inset-2 rounded-full border-2"
              style={{
                borderColor: activeSealMagic.effect.ringColor,
                boxShadow: `0 0 22px ${activeSealMagic.effect.glowColor}, 0 0 42px ${activeSealMagic.effect.secondaryGlow}`,
              }}
            />
            <span
              className="animate-tbgm-seal-rune absolute -inset-1.5 rounded-full border border-dashed"
              style={{
                borderColor: activeSealMagic.effect.secondaryGlow,
                background: `radial-gradient(circle, ${activeSealMagic.effect.glowColor} 0%, transparent 72%)`,
              }}
            />
            {sealParticles.map((sp) => (
              <span
                key={sp.id}
                className="animate-tbgm-seal-particle absolute left-1/2 top-1/2 leading-none drop-shadow-sm"
                style={
                  {
                    fontSize: `${sp.sizePx}px`,
                    animationDelay: `${sp.delayMs}ms`,
                    '--seal-dx': `${sp.dx}px`,
                    '--seal-dy': `${sp.dy}px`,
                    '--seal-rot': `${sp.rot}deg`,
                  } as React.CSSProperties
                }
              >
                {sp.emoji}
              </span>
            ))}
          </div>
        )}

        {/* Animated Standalone 3D Con Dấu Medallion (Locked Against Touch-Hold Displacement) */}
        <div
          key={activeSealMagic ? `seal-anim-${activeSealMagic.burstId}` : 'seal-idle'}
          className={`relative z-10 tbgm-seal-touch-lock ${
            activeSealMagic
              ? activeSealMagic.effect.sealAnimationClass
              : 'animate-tbgm-seal-idle-float'
          }`}
        >
          {sealInteractive && onSealClick ? (
            <button
              type="button"
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              onContextMenu={(e) => e.preventDefault()}
              onClick={onSealClick}
              aria-label={sealMotto || 'Ghé tiệm mua bánh'}
              className="group relative rounded-full cursor-pointer tbgm-seal-touch-lock focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <span
                className={`pointer-events-none absolute -inset-2.5 rounded-full border border-sky-300/55 transition-colors duration-200 ${
                  sealKnocking
                    ? 'border-purple-300/90 opacity-85'
                    : 'group-hover:border-purple-300/80 opacity-65'
                }`}
                aria-hidden="true"
              />
              {sealSvg}
            </button>
          ) : (
            sealSvg
          )}
        </div>

        {/* Optional Equipped Shop Avatar Frame Overlay Directly Around Con Dấu */}
        {catalogFrame && (
          <img
            src={catalogFrame.image}
            alt={catalogFrame.name}
            draggable={false}
            decoding="async"
            className="pointer-events-none absolute inset-0 w-full h-full scale-[1.24] object-contain z-20 select-none"
          />
        )}
      </div>
    );

    if (!showSeal && catalogFrame) {
      return (
        <div
          className={`relative ${dims.sealClass} inline-flex items-center justify-center bg-transparent select-none shrink-0 ${className}`}
        >
          <div className="w-[68%] h-[68%] rounded-full overflow-hidden flex items-center justify-center bg-purple-100/80 border border-purple-200/70">
            <img
              src={resolvedAvatar}
              alt={displayName || catalogFrame.name}
              draggable={false}
              decoding="async"
              className={`w-full h-full object-cover select-none ${
                usingDefaultKuromi ? 'object-[50%_58%] scale-[1.32]' : ''
              }`}
              loading="lazy"
            />
          </div>
          <img
            src={catalogFrame.image}
            alt={catalogFrame.name}
            draggable={false}
            decoding="async"
            className="pointer-events-none absolute inset-0 w-full h-full object-contain z-10 select-none"
            loading="lazy"
          />
        </div>
      );
    }

    return (
      <div className={`inline-flex flex-col items-center select-none ${className}`}>
        {sealCore}

        {/* Tiny Floating Sweet Magic Whisper Beneath Medium+ Con Dấu */}
        {showSeal && activeSealMagic && size !== 'xs' && size !== 'sm' && (
          <div
            key={`whisper-${activeSealMagic.burstId}`}
            className="animate-tbgm-seal-whisper pointer-events-none mt-2 px-2.5 py-0.5 rounded-full bg-white/90 text-[10px] font-extrabold text-indigo-950 shadow-md border border-pink-200 whitespace-nowrap"
          >
            {activeSealMagic.effect.sparkleText}
          </div>
        )}
      </div>
    );
  }
);
