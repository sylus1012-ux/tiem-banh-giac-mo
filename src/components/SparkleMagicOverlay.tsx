import React, { useEffect, useId, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { SPARKLE_MAGIC_EVENT, type SparkleMagicBurstDetail } from '../utils/confetti';
import {
  ALL_CUTE_TAP_SHAPES,
  SPARKLE_EFFECTS_BY_ID,
  SWEET_PASTEL_PALETTE,
  type SparkleMotionKind,
  type SparkleShapeKind,
} from '../utils/sparkleEffects';

interface AmbientSparkleNode {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  color: string;
  shape: SparkleShapeKind;
}

interface ActiveMagicParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  shape: SparkleShapeKind;
  motion: SparkleMotionKind;
  delayMs: number;
  rotateDeg: number;
}

interface ActiveClickRing {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

import {
  CLICK_SPARKLE_EVENT,
  type ClickSparkleEventDetail,
} from '../utils/sparkleMagicBus';
export { CLICK_SPARKLE_EVENT, triggerClickSparkleAt, type ClickSparkleEventDetail } from '../utils/sparkleMagicBus';

const INTERACTIVE_CLICK_SELECTOR =
  'button, a[href], [role="button"], [role="tab"], [role="menuitem"], [role="switch"], label, select, summary, input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"], [data-sparkle-click], .cursor-pointer';

const CLICK_SPARKLE_SHAPES: SparkleShapeKind[] = [
  'star',
  'heart',
  'konpeito',
  'sakura',
  'star',
  'crescent',
];

const CLICK_VARIANT_COLORS: Record<'default' | 'gold' | 'boost', string[]> = {
  default: ['#fde047', '#f472b6', '#c084fc', '#38bdf8', '#fb7185', '#fef08a'],
  gold: ['#fde047', '#fbbf24', '#f59e0b', '#fef08a', '#fb7185'],
  boost: ['#38bdf8', '#c084fc', '#f472b6', '#fde047', '#34d399'],
};

const AMBIENT_SPARKLES: AmbientSparkleNode[] = [
  { id: 1, leftPct: 8, topPct: 16, sizePx: 13, durationSec: 4.0, delaySec: 0.1, color: '#fde047', shape: 'star' },
  { id: 2, leftPct: 26, topPct: 28, sizePx: 12, durationSec: 4.6, delaySec: 1.1, color: '#f9a8d4', shape: 'sakura' },
  { id: 3, leftPct: 62, topPct: 14, sizePx: 14, durationSec: 4.1, delaySec: 0.5, color: '#fde047', shape: 'star' },
  { id: 4, leftPct: 88, topPct: 32, sizePx: 13, durationSec: 4.4, delaySec: 1.5, color: '#c4b5fd', shape: 'crescent' },
  { id: 5, leftPct: 16, topPct: 74, sizePx: 12, durationSec: 4.3, delaySec: 0.8, color: '#fda4af', shape: 'heart' },
  { id: 6, leftPct: 84, topPct: 76, sizePx: 13, durationSec: 4.5, delaySec: 1.9, color: '#38bdf8', shape: 'konpeito' },
];

const MOTION_CLASS_BY_KIND: Record<SparkleMotionKind, string> = {
  radial: 'animate-tbgm-magic-tap-spark',
  rise: 'animate-tbgm-magic-rise',
  fall: 'animate-tbgm-magic-fall',
  flutter: 'animate-tbgm-magic-flutter',
  meteor: 'animate-tbgm-magic-meteor',
  bubble: 'animate-tbgm-magic-bubble',
};

const MOTION_DURATION_MS: Record<SparkleMotionKind, number> = {
  radial: 820,
  rise: 1620,
  fall: 1920,
  flutter: 1820,
  meteor: 1120,
  bubble: 1720,
};

const SparkleMotifSvg: React.FC<{
  shape: SparkleShapeKind;
  size: number;
  color: string;
}> = React.memo(({ shape, size, color }) => {
  const uid = useId();
  const glow: React.CSSProperties | undefined = undefined;

  switch (shape) {
    case 'heart':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <path
            d="M12 20.6C12 20.6 3.5 14.9 3.5 8.9C3.5 5.8 5.9 3.6 8.6 3.6C10.3 3.6 11.4 4.5 12 5.6C12.6 4.5 13.7 3.6 15.4 3.6C18.1 3.6 20.5 5.8 20.5 8.9C20.5 14.9 12 20.6 12 20.6Z"
            fill={color}
          />
          <circle cx="8.2" cy="7.6" r="1.4" fill="#ffffff" fillOpacity="0.72" />
        </svg>
      );

    case 'sakura':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <g fill={color}>
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M12 11.5C10.1 8.5 9.6 4.7 11.3 2.5C11.7 3.5 12 3.8 12 3.8C12 3.8 12.3 3.5 12.7 2.5C14.4 4.7 13.9 8.5 12 11.5Z"
                transform={`rotate(${deg} 12 12)`}
              />
            ))}
          </g>
          <circle cx="12" cy="12" r="2.1" fill="#fef08a" />
        </svg>
      );

    case 'konpeito':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <path
            d="M12 2.2L14.6 6.4L19.5 5.6L17.9 10.3L21.8 13.3L17.4 15.7L18.1 20.6L13.3 18.8L9.9 22.3L8.2 17.6L3.3 17.7L5.7 13.4L2.4 9.7L7.2 8.2L7.7 3.3L12 2.2Z"
            fill={color}
          />
          <circle cx="10.2" cy="9.5" r="1.6" fill="#ffffff" fillOpacity="0.7" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <path
            d="M11.6 11.5C9.2 7.2 4.1 4.4 2.7 7.1C1.4 9.6 4.7 13.1 8.8 13.2C5.2 14.3 3.3 17.8 5.2 19.6C7.1 21.3 10.6 18.2 11.6 14.1Z"
            fill={color}
          />
          <path
            d="M12.4 11.5C14.8 7.2 19.9 4.4 21.3 7.1C22.6 9.6 19.3 13.1 15.2 13.2C18.8 14.3 20.7 17.8 18.8 19.6C16.9 21.3 13.4 18.2 12.4 14.1Z"
            fill={color}
            fillOpacity="0.88"
          />
          <rect x="11.2" y="7.5" width="1.6" height="9.2" rx="0.8" fill="#4c1d95" fillOpacity="0.78" />
          <circle cx="7.2" cy="9.2" r="1.1" fill="#ffffff" fillOpacity="0.75" />
          <circle cx="16.8" cy="9.2" r="1.1" fill="#ffffff" fillOpacity="0.75" />
        </svg>
      );

    case 'shooting-star': {
      const gradId = `tbgm-meteor-${uid}`;
      return (
        <svg width={size * 1.45} height={size} viewBox="0 0 36 24" fill="none" aria-hidden="true" style={glow}>
          <defs>
            <linearGradient id={gradId} x1="2" y1="6" x2="26" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={color} stopOpacity="0" />
              <stop offset="100%" stopColor={color} stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <path d="M2 5L25 14L22.5 17.5L2 5Z" fill={`url(#${gradId})`} />
          <path
            d="M27.5 8.5L29.1 12.8L33.5 14.4L29.1 16L27.5 20.4L25.9 16L21.5 14.4L25.9 12.8L27.5 8.5Z"
            fill={color}
          />
          <circle cx="27.5" cy="14.4" r="1.4" fill="#ffffff" />
        </svg>
      );
    }

    case 'rainbow':
      return (
        <svg width={size * 1.2} height={size} viewBox="0 0 28 24" fill="none" aria-hidden="true" style={glow}>
          <path d="M4 17C4 11.4 8.5 7 14 7C19.5 7 24 11.4 24 17" stroke="#fda4af" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M6.7 17C6.7 12.9 10 9.7 14 9.7C18 9.7 21.3 12.9 21.3 17" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9.4 17C9.4 14.4 11.5 12.4 14 12.4C16.5 12.4 18.6 14.4 18.6 17" stroke="#93c5fd" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="4.8" cy="17.5" r="2.7" fill="#ffffff" />
          <circle cx="7.4" cy="17.8" r="2.2" fill="#ffffff" />
          <circle cx="23.2" cy="17.5" r="2.7" fill="#ffffff" />
          <circle cx="20.6" cy="17.8" r="2.2" fill="#ffffff" />
        </svg>
      );

    case 'strawberry':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <path
            d="M12 20.8C9.2 20.8 5.4 16.4 5.4 11.5C5.4 8.1 8.1 6.4 12 6.4C15.9 6.4 18.6 8.1 18.6 11.5C18.6 16.4 14.8 20.8 12 20.8Z"
            fill={color}
          />
          <path
            d="M8.2 7.2C9.5 4.9 10.9 4.2 12 4.2C13.1 4.2 14.5 4.9 15.8 7.2L13.5 8.1L12 6.6L10.5 8.1L8.2 7.2Z"
            fill="#4ade80"
          />
          <circle cx="9.6" cy="11.5" r="0.85" fill="#fef3c7" />
          <circle cx="14.3" cy="11.7" r="0.85" fill="#fef3c7" />
          <circle cx="12" cy="14.2" r="0.85" fill="#fef3c7" />
          <circle cx="10.2" cy="16.4" r="0.8" fill="#fef3c7" />
          <circle cx="13.8" cy="16.4" r="0.8" fill="#fef3c7" />
        </svg>
      );

    case 'paw':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <ellipse cx="6.2" cy="9.2" rx="1.9" ry="2.5" transform="rotate(-14 6.2 9.2)" fill={color} />
          <ellipse cx="10" cy="6.6" rx="1.8" ry="2.5" transform="rotate(-5 10 6.6)" fill={color} />
          <ellipse cx="14" cy="6.6" rx="1.8" ry="2.5" transform="rotate(5 14 6.6)" fill={color} />
          <ellipse cx="17.8" cy="9.2" rx="1.9" ry="2.5" transform="rotate(14 17.8 9.2)" fill={color} />
          <path
            d="M12 11.2C9.1 11.2 6.7 13.7 6.7 16.3C6.7 18.2 8.2 19.3 10.1 19.3C11 19.3 11.5 18.9 12 18.9C12.5 18.9 13 19.3 13.9 19.3C15.8 19.3 17.3 18.2 17.3 16.3C17.3 13.7 14.9 11.2 12 11.2Z"
            fill={color}
          />
          <ellipse cx="12" cy="15.2" rx="2" ry="1.3" fill="#ffffff" fillOpacity="0.45" />
        </svg>
      );

    case 'crescent':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <path
            d="M15.4 3.4C10.5 3.9 6.7 8 6.7 13C6.7 18.3 11 22.6 16.3 22.6C18.3 22.6 20.1 22 21.6 21C16.8 20.8 13.1 16.9 13.1 12.1C13.1 8.4 15.3 5.3 18.5 3.9C17.5 3.6 16.5 3.3 15.4 3.4Z"
            fill={color}
          />
          <path d="M18 6.5L18.7 8.4L20.6 9.1L18.7 9.8L18 11.7L17.3 9.8L15.4 9.1L17.3 8.4L18 6.5Z" fill="#fef08a" />
        </svg>
      );

    case 'ribbon':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <path
            d="M11.4 11.2C8.5 6.8 3.6 5.5 3.2 8.8C2.9 11.5 7.4 13.4 11.2 12.4Z"
            fill={color}
          />
          <path
            d="M12.6 11.2C15.5 6.8 20.4 5.5 20.8 8.8C21.1 11.5 16.6 13.4 12.8 12.4Z"
            fill={color}
          />
          <path d="M11.2 12.8L6.5 19.8L9.6 18.7L11.8 13.5Z" fill={color} fillOpacity="0.9" />
          <path d="M12.8 12.8L17.5 19.8L14.4 18.7L12.2 13.5Z" fill={color} fillOpacity="0.9" />
          <circle cx="12" cy="11.8" r="2.2" fill="#ffffff" fillOpacity="0.88" stroke={color} strokeWidth="1.2" />
        </svg>
      );

    case 'note':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <path
            d="M10.2 16.6V5.5L19.4 3.6V14.7"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx="7.9" cy="17.2" rx="3.1" ry="2.3" transform="rotate(-16 7.9 17.2)" fill={color} />
          <ellipse cx="17.1" cy="15.3" rx="3.1" ry="2.3" transform="rotate(-16 17.1 15.3)" fill={color} />
          <circle cx="7.1" cy="16.7" r="0.8" fill="#ffffff" fillOpacity="0.7" />
        </svg>
      );

    case 'snowflake':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <g stroke={color} strokeWidth="1.8" strokeLinecap="round">
            <line x1="12" y1="2.5" x2="12" y2="21.5" />
            <line x1="3.8" y1="7.2" x2="20.2" y2="16.8" />
            <line x1="20.2" y1="7.2" x2="3.8" y2="16.8" />
            <path d="M9.7 5.2L12 7.3L14.3 5.2" />
            <path d="M9.7 18.8L12 16.7L14.3 18.8" />
            <path d="M5.5 10.4L7.8 9.5L7.1 7" />
            <path d="M18.5 13.6L16.2 14.5L16.9 17" />
          </g>
          <circle cx="12" cy="12" r="1.7" fill="#ffffff" />
        </svg>
      );

    case 'clover':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <circle cx="9.2" cy="8.2" r="3.4" fill={color} />
          <circle cx="14.8" cy="8.2" r="3.4" fill={color} />
          <circle cx="9.2" cy="13.8" r="3.4" fill={color} />
          <circle cx="14.8" cy="13.8" r="3.4" fill={color} />
          <path d="M12 13.8C12 16.8 13.2 19.6 15.2 21.4" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="12" cy="11" r="1.4" fill="#fef08a" />
        </svg>
      );

    case 'bubble':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <circle cx="12" cy="12" r="8.6" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" />
          <path d="M7.6 9.3C8.5 7.4 10.3 6.3 12.2 6.2" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="15.8" cy="15.8" r="1.2" fill="#ffffff" fillOpacity="0.8" />
        </svg>
      );

    case 'star':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={glow}>
          <path
            d="M12 1.5L14.55 9.45L22.5 12L14.55 14.55L12 22.5L9.45 14.55L1.5 12L9.45 9.45L12 1.5Z"
            fill={color}
          />
        </svg>
      );
  }
});

export const SparkleMagicOverlay: React.FC = React.memo(() => {
  const { entertainment, settings } = useBakery();
  const isAmbientEnabled =
    entertainment.sparkleMagicEnabled !== false && settings.animationsEnabled;

  const [particles, setParticles] = useState<ActiveMagicParticle[]>([]);
  const [clickRings, setClickRings] = useState<ActiveClickRing[]>([]);
  const [burstBanner, setBurstBanner] = useState<{
    id: number;
    label: string;
  } | null>(null);
  const particleIdRef = useRef(0);
  const lastTapAtRef = useRef(0);
  const lastClickSparkAtRef = useRef(0);
  const lastBurstEffectRef = useRef<{
    shapes: SparkleShapeKind[];
    colors: string[];
    expiresAt: number;
  } | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
      timersRef.current = [];
    };
  }, []);

  const scheduleCleanup = (delayMs: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
  };

  const spawnLocalizedClickSparkle = (
    x: number,
    y: number,
    variant: 'default' | 'gold' | 'boost' = 'default'
  ) => {
    if (
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('tbgm-is-scrolling')
    ) {
      return;
    }

    const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    const now = Date.now();
    const minInterval = isCompactViewport ? 180 : 110;
    if (variant === 'default' && now - lastClickSparkAtRef.current < minInterval) return;
    lastClickSparkAtRef.current = now;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const recentEffect =
      variant === 'default' &&
      lastBurstEffectRef.current &&
      lastBurstEffectRef.current.expiresAt > now
        ? lastBurstEffectRef.current
        : null;

    const palette = recentEffect ? recentEffect.colors : CLICK_VARIANT_COLORS[variant];
    const shapePool = recentEffect ? recentEffect.shapes : CLICK_SPARKLE_SHAPES;
    const count = variant === 'default' ? (isCompactViewport ? 2 : 4) : isCompactViewport ? 4 : 6;
    const maxDist = variant === 'default' ? 38 : 54;
    const minDist = variant === 'default' ? 14 : 22;

    const spawned: ActiveMagicParticle[] = [];
    for (let i = 0; i < count; i += 1) {
      particleIdRef.current += 1;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = minDist + Math.random() * (maxDist - minDist);

      spawned.push({
        id: particleIdRef.current,
        x,
        y,
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist - 8),
        size: (variant === 'default' ? 10 : 12) + Math.floor(Math.random() * 5),
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: shapePool[Math.floor(Math.random() * shapePool.length)],
        motion: 'radial',
        delayMs: 0,
        rotateDeg: Math.round((Math.random() - 0.5) * 32),
      });
    }

    particleIdRef.current += 1;
    const ring: ActiveClickRing = {
      id: particleIdRef.current,
      x,
      y,
      color: variant === 'gold' ? '#fbbf24' : variant === 'boost' ? '#38bdf8' : '#f472b6',
      size: variant === 'default' ? 28 : 40,
    };

    const maxRetained = isCompactViewport ? 4 : 7;
    setParticles((prev) => [...prev.slice(-maxRetained), ...spawned]);
    setClickRings((prev) => [...prev.slice(-2), ring]);

    const ids = new Set(spawned.map((p) => p.id));
    scheduleCleanup(660, () => {
      setParticles((prev) => (prev.length === 0 ? prev : prev.filter((p) => !ids.has(p.id))));
      setClickRings((prev) => (prev.length === 0 ? prev : prev.filter((r) => r.id !== ring.id)));
    });
  };

  // Global localized click sparkle whenever any button or interactive element is clicked
  useEffect(() => {
    if (!settings.animationsEnabled) return;

    const handleInteractiveClick = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest(INTERACTIVE_CLICK_SELECTOR);
      if (!interactive) return;
      if (
        interactive instanceof HTMLButtonElement &&
        interactive.disabled
      ) {
        return;
      }

      let x = e.clientX;
      let y = e.clientY;
      // Fallback for keyboard-triggered clicks (Enter/Space on focused buttons)
      if (x === 0 && y === 0) {
        const rect = interactive.getBoundingClientRect();
        x = Math.round(rect.left + rect.width / 2);
        y = Math.round(rect.top + rect.height / 2);
      }
      spawnLocalizedClickSparkle(x, y, 'default');
    };

    const handleProgrammaticSparkle = (e: Event) => {
      const detail = (e as CustomEvent<ClickSparkleEventDetail>).detail;
      if (!detail || !Number.isFinite(detail.x) || !Number.isFinite(detail.y)) return;
      spawnLocalizedClickSparkle(detail.x, detail.y, detail.variant || 'default');
    };

    document.addEventListener('click', handleInteractiveClick, { capture: true, passive: true });
    window.addEventListener(CLICK_SPARKLE_EVENT, handleProgrammaticSparkle);
    return () => {
      document.removeEventListener('click', handleInteractiveClick, { capture: true });
      window.removeEventListener(CLICK_SPARKLE_EVENT, handleProgrammaticSparkle);
    };
  }, [settings.animationsEnabled]);

  // Ambient tap/click cute sparkle motes on non-interactive surfaces when Phép thuật lấp lánh is active
  useEffect(() => {
    if (!isAmbientEnabled) return;

    const handlePointerDown = (e: PointerEvent) => {
      // Skip interactive elements since the global click sparkle handler already bursts richly on them
      if (e.pointerType === 'touch') {
        return;
      }
      if (e.target instanceof Element && e.target.closest(INTERACTIVE_CLICK_SELECTOR)) {
        return;
      }
      const now = Date.now();
      if (now - lastTapAtRef.current < 220) return;
      lastTapAtRef.current = now;

      const recentEffect =
        lastBurstEffectRef.current && lastBurstEffectRef.current.expiresAt > now
          ? lastBurstEffectRef.current
          : null;

      const count = 3;
      const spawned: ActiveMagicParticle[] = [];
      for (let i = 0; i < count; i += 1) {
        particleIdRef.current += 1;
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.85;
        const dist = 20 + Math.random() * 34;
        const shapePool = recentEffect ? recentEffect.shapes : ALL_CUTE_TAP_SHAPES;
        const colorPool = recentEffect ? recentEffect.colors : SWEET_PASTEL_PALETTE;

        spawned.push({
          id: particleIdRef.current,
          x: e.clientX,
          y: e.clientY,
          dx: Math.round(Math.cos(angle) * dist),
          dy: Math.round(Math.sin(angle) * dist - 16),
          size: 12 + Math.floor(Math.random() * 6),
          color: colorPool[Math.floor(Math.random() * colorPool.length)],
          shape: shapePool[Math.floor(Math.random() * shapePool.length)],
          motion: 'radial',
          delayMs: 0,
          rotateDeg: Math.round((Math.random() - 0.5) * 28),
        });
      }

      setParticles((prev) => [...prev.slice(-9), ...spawned]);
      const ids = new Set(spawned.map((p) => p.id));
      scheduleCleanup(780, () => {
        setParticles((prev) => (prev.length === 0 ? prev : prev.filter((p) => !ids.has(p.id))));
      });
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isAmbientEnabled]);

  // Listen for randomized Phép Thuật Lấp Lánh burst events across 14 sweet effects
  useEffect(() => {
    const handleBurst = (e: Event) => {
      const detail = (e as CustomEvent<SparkleMagicBurstDetail>).detail;
      if (!detail) return;

      const preset = SPARKLE_EFFECTS_BY_ID[detail.effectId] || SPARKLE_EFFECTS_BY_ID['konpeito-candy'];
      lastBurstEffectRef.current = {
        shapes: preset.shapes,
        colors: preset.colors,
        expiresAt: Date.now() + 9000,
      };

      const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
      const isCompact = vw < 768;
      const cx = Math.round(detail.origin.x * vw);
      const cy = Math.round(detail.origin.y * vh);
      const count = isCompact
        ? detail.intensity === 'grand'
          ? 10
          : 7
        : detail.intensity === 'grand'
          ? 14
          : 10;
      const spawned: ActiveMagicParticle[] = [];

      for (let i = 0; i < count; i += 1) {
        particleIdRef.current += 1;
        const shape = preset.shapes[i % preset.shapes.length];
        const color = preset.colors[i % preset.colors.length];

        let x = cx;
        let y = cy;
        let dx = 0;
        let dy = 0;
        let size = 14 + Math.floor(Math.random() * 11);
        let delayMs = Math.floor(Math.random() * 260);
        let rotateDeg = Math.round((Math.random() - 0.5) * 32);

        if (preset.motion === 'fall') {
          x = Math.round(vw * (0.06 + Math.random() * 0.88));
          y = Math.round(vh * (-0.04 + Math.random() * 0.22));
          dx = Math.round((Math.random() - 0.5) * 140);
          dy = Math.round(vh * (0.42 + Math.random() * 0.34));
          delayMs = Math.floor(Math.random() * 480);
          size = 15 + Math.floor(Math.random() * 11);
        } else if (preset.motion === 'meteor') {
          x = Math.round(vw * (0.02 + Math.random() * 0.56));
          y = Math.round(vh * (0.04 + Math.random() * 0.36));
          dx = Math.round(240 + Math.random() * 220);
          dy = Math.round(145 + Math.random() * 135);
          delayMs = Math.floor(Math.random() * 420);
          rotateDeg = 0;
          size = 16 + Math.floor(Math.random() * 9);
        } else if (preset.motion === 'flutter') {
          x = Math.round(cx + (Math.random() - 0.5) * vw * 0.58);
          y = Math.round(Math.min(vh * 0.86, cy + (Math.random() - 0.3) * vh * 0.28));
          dx = Math.round((Math.random() - 0.5) * 150);
          dy = Math.round(-(150 + Math.random() * 170));
          delayMs = Math.floor(Math.random() * 360);
          size = 16 + Math.floor(Math.random() * 11);
        } else if (preset.motion === 'rise' || preset.motion === 'bubble') {
          const fromOrigin = i < Math.ceil(count * 0.55);
          x = fromOrigin
            ? Math.round(cx + (Math.random() - 0.5) * 90)
            : Math.round(vw * (0.08 + Math.random() * 0.84));
          y = fromOrigin
            ? Math.round(cy + (Math.random() - 0.5) * 50)
            : Math.round(vh * (0.62 + Math.random() * 0.28));
          dx = Math.round((Math.random() - 0.5) * 110);
          dy = Math.round(-(130 + Math.random() * 150));
          delayMs = Math.floor(Math.random() * 340);
          size = 15 + Math.floor(Math.random() * 11);
        } else {
          // radial burst
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
          const dist = 46 + Math.random() * (detail.intensity === 'grand' ? 120 : 84);
          dx = Math.round(Math.cos(angle) * dist);
          dy = Math.round(Math.sin(angle) * dist - 22);
          delayMs = Math.floor(Math.random() * 120);
          size = 14 + Math.floor(Math.random() * 11);
        }

        spawned.push({
          id: particleIdRef.current,
          x,
          y,
          dx,
          dy,
          size,
          color,
          shape,
          motion: preset.motion,
          delayMs,
          rotateDeg,
        });
      }

      setParticles((prev) => [...prev.slice(-16), ...spawned]);
      const clearAfterMs = MOTION_DURATION_MS[preset.motion] + 550;
      scheduleCleanup(clearAfterMs, () => {
        const ids = new Set(spawned.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      });

      const bannerId = detail.burstId;
      const bannerText = detail.label || `${preset.emoji} ${preset.name}`;
      setBurstBanner({ id: bannerId, label: bannerText });
      scheduleCleanup(2200, () => {
        setBurstBanner((cur) => (cur?.id === bannerId ? null : cur));
      });
    };

    window.addEventListener(SPARKLE_MAGIC_EVENT, handleBurst);
    return () => window.removeEventListener(SPARKLE_MAGIC_EVENT, handleBurst);
  }, []);

  if (!isAmbientEnabled && particles.length === 0 && clickRings.length === 0 && !burstBanner) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[110] pointer-events-none overflow-hidden select-none"
      style={{ contain: 'strict' }}
    >
      {/* Ambient twinkling starlight & sweet motif motes (reduced on mobile for zero GPU drain) */}
      {isAmbientEnabled &&
        AMBIENT_SPARKLES.slice(0, 4).map((node) => (
          <div
            key={node.id}
            className="absolute animate-tbgm-magic-twinkle"
            style={{
              left: `${node.leftPct}%`,
              top: `${node.topPct}%`,
              animationDuration: `${node.durationSec}s`,
              animationDelay: `${node.delaySec}s`,
            }}
          >
            <SparkleMotifSvg shape={node.shape} size={node.sizePx} color={node.color} />
          </div>
        ))}

      {/* Localized interactive click stardust ripple rings */}
      {clickRings.map((ring) => (
        <div
          key={ring.id}
          className="fixed rounded-full animate-tbgm-click-ring"
          style={{
            left: ring.x,
            top: ring.y,
            width: ring.size,
            height: ring.size,
            border: `2px solid ${ring.color}`,
          }}
        />
      ))}

      {/* Tap, interactive click & randomized sweet burst particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className={`fixed ${MOTION_CLASS_BY_KIND[p.motion]}`}
          style={
            {
              left: p.x,
              top: p.y,
              animationDelay: p.delayMs > 0 ? `${p.delayMs}ms` : undefined,
              opacity: p.delayMs > 0 ? 0 : undefined,
              '--spark-dx': `${p.dx}px`,
              '--spark-dy': `${p.dy}px`,
            } as React.CSSProperties
          }
        >
          <div style={p.rotateDeg ? { transform: `rotate(${p.rotateDeg}deg)` } : undefined}>
            <SparkleMotifSvg shape={p.shape} size={p.size} color={p.color} />
          </div>
        </div>
      ))}

      {/* Brief floating Phép Thuật Lấp Lánh celebration ribbon */}
      {burstBanner && (
        <div
          key={burstBanner.id}
          className="fixed top-18 left-1/2 -translate-x-1/2 animate-tbgm-magic-burst-banner px-4 py-2 rounded-xl bg-white/94 border border-purple-200 shadow-[0_8px_28px_rgba(168,85,247,0.26)] flex items-center gap-2 text-xs sm:text-sm font-bold text-[#4c1d95] whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>{burstBanner.label}</span>
        </div>
      )}
    </div>
  );
});
