import { useEffect, useState } from 'react';
import { hslToHex } from './colorTheme';

export interface SealAutoColorPair {
  ringHex: string;
  captionHex: string;
}

const AUTO_INTERVAL_MS = 5000;

function generateVibrantRingHex(): string {
  const h = Math.floor(Math.random() * 360);
  const s = 68 + Math.floor(Math.random() * 26); // 68..93%
  const l = 50 + Math.floor(Math.random() * 16); // 50..65%
  return hslToHex(h, s, l);
}

function generateVibrantCaptionHex(): string {
  const h = Math.floor(Math.random() * 360);
  const s = 72 + Math.floor(Math.random() * 24); // 72..95%
  const l = 34 + Math.floor(Math.random() * 14); // 34..47% — crisp & readable on white pill
  return hslToHex(h, s, l);
}

function nextPair(): SealAutoColorPair {
  return {
    ringHex: generateVibrantRingHex(),
    captionHex: generateVibrantCaptionHex(),
  };
}

let currentPair: SealAutoColorPair = {
  ringHex: '#818cf8',
  captionHex: '#432371',
};

const listeners = new Set<(pair: SealAutoColorPair) => void>();
let timerId: number | null = null;
let visibilityBound = false;

function notifyAll() {
  for (const cb of listeners) {
    cb(currentPair);
  }
}

export function rollSealAutoColors(): SealAutoColorPair {
  currentPair = nextPair();
  notifyAll();
  return currentPair;
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function startTimerIfNeeded() {
  if (typeof window === 'undefined' || listeners.size === 0) return;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
  if (timerId !== null) return;
  timerId = window.setInterval(() => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    rollSealAutoColors();
  }, AUTO_INTERVAL_MS);
}

function handleVisibilityChange() {
  if (typeof document === 'undefined') return;
  if (document.visibilityState === 'hidden') {
    stopTimer();
  } else {
    startTimerIfNeeded();
  }
}

export function subscribeSealAutoColors(cb: (pair: SealAutoColorPair) => void): () => void {
  listeners.add(cb);
  if (typeof document !== 'undefined' && !visibilityBound) {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    visibilityBound = true;
  }
  startTimerIfNeeded();
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) {
      stopTimer();
      if (typeof document !== 'undefined' && visibilityBound) {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        visibilityBound = false;
      }
    }
  };
}

export function useSealAutoColors(enabled: boolean): SealAutoColorPair | null {
  const [pair, setPair] = useState<SealAutoColorPair | null>(() =>
    enabled ? currentPair : null
  );

  useEffect(() => {
    if (!enabled) {
      setPair(null);
      return;
    }
    setPair(currentPair);
    return subscribeSealAutoColors((next) => {
      setPair(next);
    });
  }, [enabled]);

  return pair;
}
