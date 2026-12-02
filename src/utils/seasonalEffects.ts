import confetti from 'canvas-confetti';
import { safeConfettiFire } from './confetti';

function buildShapes(emojis: string[]): confetti.Shape[] {
  try {
    const shapeFromText = (
      confetti as unknown as {
        shapeFromText?: (opts: { text: string; scalar?: number }) => confetti.Shape;
      }
    ).shapeFromText;
    if (typeof shapeFromText !== 'function') return [];
    return emojis.slice(0, 4).map((text) => shapeFromText({ text, scalar: 1.7 }));
  } catch {
    return [];
  }
}

export function fireChocolate142Effect(): void {
  if (typeof window === 'undefined') return;
  try {
    const shapes = buildShapes(['🍫', '💝', '🌹', '✨']);
    safeConfettiFire({
      particleCount: 44,
      spread: 85,
      startVelocity: 34,
      gravity: 0.65,
      origin: { x: 0.5, y: 0.55 },
      colors: ['#7c2d12', '#f43f5e', '#fb7185', '#fbbf24', '#fbcfe8'],
      shapes: shapes.length > 0 ? ['circle', ...shapes] : ['circle'],
      scalar: 1.25,
      disableForReducedMotion: true,
      zIndex: 9999,
    });
  } catch {
    // Ignore canvas unavailability
  }
}

export function fireFestivalFireworkEffect(origin = { x: 0.5, y: 0.42 }): void {
  if (typeof window === 'undefined') return;
  try {
    const shapes = buildShapes(['🏮', '🎆', '✨', '🌸']);
    safeConfettiFire({
      particleCount: 46,
      spread: 360,
      startVelocity: 30,
      gravity: 0.7,
      ticks: 180,
      origin,
      colors: ['#f97316', '#facc15', '#ec4899', '#38bdf8', '#a855f7'],
      shapes: shapes.length > 0 ? ['circle', ...shapes] : ['circle'],
      scalar: 1.25,
      disableForReducedMotion: true,
      zIndex: 9999,
    });
  } catch {
    // Ignore canvas unavailability
  }
}

export function fireNoelSnowEffect(): void {
  if (typeof window === 'undefined') return;
  try {
    const shapes = buildShapes(['❄️', '🎄', '🔔', '⭐']);
    [0.25, 0.5, 0.75].forEach((x, idx) => {
      window.setTimeout(() => {
        safeConfettiFire({
          particleCount: 18,
          angle: 270,
          spread: 110,
          startVelocity: 14,
          gravity: 0.35,
          ticks: 220,
          drift: idx % 2 === 0 ? 0.5 : -0.5,
          origin: { x, y: 0.06 },
          colors: ['#ffffff', '#bae6fd', '#fde047', '#ef4444', '#22c55e'],
          shapes: shapes.length > 0 ? ['circle', ...shapes] : ['circle'],
          scalar: 1.25,
          disableForReducedMotion: true,
          zIndex: 9999,
        });
      }, idx * 90);
    });
  } catch {
    // Ignore canvas unavailability
  }
}

export function fireValentineHeartEffect(): void {
  if (typeof window === 'undefined') return;
  try {
    const shapes = buildShapes(['💖', '💘', '🌹', '🍫']);
    safeConfettiFire({
      particleCount: 38,
      angle: 60,
      spread: 58,
      startVelocity: 42,
      origin: { x: 0.15, y: 0.7 },
      colors: ['#f43f5e', '#ec4899', '#fb7185', '#fbcfe8', '#fde047'],
      shapes: shapes.length > 0 ? ['circle', ...shapes] : ['circle'],
      scalar: 1.3,
      disableForReducedMotion: true,
      zIndex: 9999,
    });
    safeConfettiFire({
      particleCount: 38,
      angle: 120,
      spread: 58,
      startVelocity: 42,
      origin: { x: 0.85, y: 0.7 },
      colors: ['#f43f5e', '#ec4899', '#fb7185', '#fbcfe8', '#fde047'],
      shapes: shapes.length > 0 ? ['circle', ...shapes] : ['circle'],
      scalar: 1.3,
      disableForReducedMotion: true,
      zIndex: 9999,
    });
  } catch {
    // Ignore canvas unavailability
  }
}

export function fireHalloweenSpookyEffect(): void {
  if (typeof window === 'undefined') return;
  try {
    const shapes = buildShapes(['🎃', '🦇', '👻', '🕷️']);
    safeConfettiFire({
      particleCount: 46,
      spread: 130,
      startVelocity: 32,
      gravity: 0.58,
      ticks: 190,
      origin: { x: 0.5, y: 0.48 },
      colors: ['#f97316', '#9333ea', '#dc2626', '#18181b', '#a3e635'],
      shapes: shapes.length > 0 ? ['circle', ...shapes] : ['circle'],
      scalar: 1.35,
      disableForReducedMotion: true,
      zIndex: 9999,
    });
  } catch {
    // Ignore canvas unavailability
  }
}

export function playSpookyHalloweenTone(variant: 'knock' | 'potion' | 'pumpkin' = 'knock'): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      variant === 'potion'
        ? [311.13, 369.99, 466.16, 293.66] // eerie tritone-minor bubble
        : variant === 'pumpkin'
          ? [220, 261.63, 311.13] // A minor diminished
          : [146.83, 138.59, 130.81]; // low ominous knocks

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = variant === 'knock' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.075, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.36);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore audio context restrictions
  }
}
