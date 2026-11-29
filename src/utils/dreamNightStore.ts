import { useEffect, useState } from 'react';

export interface PlacedSticker {
  uid: string;
  stickerId: string;
  xPct: number;
  yPct: number;
  rotateDeg: number;
}

export interface DayNightPlot {
  id: number;
  mode: 'day' | 'night';
  plantId: string | null;
  plantedAt: number | null;
  readyAt: number | null;
}

export interface DarkPersonaOverride {
  title?: string;
  quote?: string;
  lore?: string;
}

export interface DreamNightState {
  midnightMode: boolean;
  gentleHorrorMode: boolean;
  // Cozy Pastel (1-7)
  musicBoxSpins: number;
  completedOrders: number;
  unlockedStickers: string[];
  placedStickers: PlacedSticker[];
  cloudHydration: number;
  cloudMusic: number;
  cloudRainbow: number;
  cloudHarvests: number;
  spiritOutfits: Record<string, { hat?: string; neck?: string; back?: string; face?: string }>;
  // Spooky Mystery (8-14)
  mirrorPropheciesSeen: number;
  solvedHauntedCases: string[];
  basementKeys: number;
  unlockedDolls: string[];
  foundFrequencies: string[];
  collectedDiaryPages: number[];
  doorKnocks: number;
  // Creepy-Cute (15-21)
  teaPartyServed: number;
  caughtHauntedPlushies: string[];
  crackedMidnightCookies: number;
  activeDarkMission: { id: string; text: string; target: string; done: boolean } | null;
  gardenPlots: DayNightPlot[];
  gardenBasket: Record<string, number>;
  darkPersonas: Record<string, DarkPersonaOverride>;
  watchedShadowPlays: string[];
}

const STORAGE_KEY = 'tbgm_dream_night_suite_v1';

export function createInitialGardenPlots(): DayNightPlot[] {
  return Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    mode: i < 3 ? 'day' : 'night',
    plantId: null,
    plantedAt: null,
    readyAt: null,
  }));
}

export const DEFAULT_DREAM_NIGHT_STATE: DreamNightState = {
  midnightMode: false,
  gentleHorrorMode: false,
  musicBoxSpins: 0,
  completedOrders: 0,
  unlockedStickers: ['stk-cupcake', 'stk-strawberry', 'stk-moon', 'stk-ribbon'],
  placedStickers: [
    { uid: 'init-1', stickerId: 'stk-cupcake', xPct: 24, yPct: 38, rotateDeg: -8 },
    { uid: 'init-2', stickerId: 'stk-strawberry', xPct: 72, yPct: 58, rotateDeg: 10 },
  ],
  cloudHydration: 45,
  cloudMusic: 35,
  cloudRainbow: 25,
  cloudHarvests: 0,
  spiritOutfits: {},
  mirrorPropheciesSeen: 0,
  solvedHauntedCases: [],
  basementKeys: 2,
  unlockedDolls: ['doll-button'],
  foundFrequencies: [],
  collectedDiaryPages: [1],
  doorKnocks: 0,
  teaPartyServed: 0,
  caughtHauntedPlushies: [],
  crackedMidnightCookies: 0,
  activeDarkMission: null,
  gardenPlots: createInitialGardenPlots(),
  gardenBasket: {},
  darkPersonas: {},
  watchedShadowPlays: [],
};

const listeners = new Set<(state: DreamNightState) => void>();
let memoryState: DreamNightState | null = null;

function sanitizeLoadedState(raw: unknown): DreamNightState {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_DREAM_NIGHT_STATE };
  const obj = raw as Partial<DreamNightState>;
  return {
    ...DEFAULT_DREAM_NIGHT_STATE,
    ...obj,
    unlockedStickers: Array.isArray(obj.unlockedStickers)
      ? Array.from(new Set([...DEFAULT_DREAM_NIGHT_STATE.unlockedStickers, ...obj.unlockedStickers]))
      : [...DEFAULT_DREAM_NIGHT_STATE.unlockedStickers],
    placedStickers: Array.isArray(obj.placedStickers)
      ? obj.placedStickers
      : [...DEFAULT_DREAM_NIGHT_STATE.placedStickers],
    spiritOutfits: obj.spiritOutfits && typeof obj.spiritOutfits === 'object' ? obj.spiritOutfits : {},
    solvedHauntedCases: Array.isArray(obj.solvedHauntedCases) ? obj.solvedHauntedCases : [],
    unlockedDolls: Array.isArray(obj.unlockedDolls)
      ? Array.from(new Set(['doll-button', ...obj.unlockedDolls]))
      : ['doll-button'],
    foundFrequencies: Array.isArray(obj.foundFrequencies) ? obj.foundFrequencies : [],
    collectedDiaryPages: Array.isArray(obj.collectedDiaryPages)
      ? Array.from(new Set([1, ...obj.collectedDiaryPages])).sort((a, b) => a - b)
      : [1],
    caughtHauntedPlushies: Array.isArray(obj.caughtHauntedPlushies) ? obj.caughtHauntedPlushies : [],
    gardenPlots:
      Array.isArray(obj.gardenPlots) && obj.gardenPlots.length === 6
        ? obj.gardenPlots
        : createInitialGardenPlots(),
    gardenBasket: obj.gardenBasket && typeof obj.gardenBasket === 'object' ? obj.gardenBasket : {},
    darkPersonas: obj.darkPersonas && typeof obj.darkPersonas === 'object' ? obj.darkPersonas : {},
    watchedShadowPlays: Array.isArray(obj.watchedShadowPlays) ? obj.watchedShadowPlays : [],
  };
}

export function getDreamNightState(): DreamNightState {
  if (memoryState) return memoryState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    memoryState = raw ? sanitizeLoadedState(JSON.parse(raw)) : { ...DEFAULT_DREAM_NIGHT_STATE };
  } catch {
    memoryState = { ...DEFAULT_DREAM_NIGHT_STATE };
  }
  syncMidnightDocumentClass(memoryState.midnightMode);
  return memoryState;
}

function syncMidnightDocumentClass(enabled: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('tbgm-midnight-cursed', enabled);
}

export function updateDreamNightState(
  updater: (prev: DreamNightState) => DreamNightState
): DreamNightState {
  const prev = getDreamNightState();
  const next = updater(prev);
  memoryState = next;
  syncMidnightDocumentClass(next.midnightMode);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage limits
  }
  listeners.forEach((fn) => fn(next));
  return next;
}

export function subscribeDreamNightState(listener: (state: DreamNightState) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useDreamNightState(): [
  DreamNightState,
  (updater: (prev: DreamNightState) => DreamNightState) => DreamNightState,
] {
  const [state, setState] = useState<DreamNightState>(() => getDreamNightState());
  useEffect(() => {
    setState(getDreamNightState());
    return subscribeDreamNightState(setState);
  }, []);
  return [state, updateDreamNightState];
}

export function setMidnightCursedMode(enabled: boolean): void {
  updateDreamNightState((prev) => ({ ...prev, midnightMode: enabled }));
}

export function useMidnightCursedMode(): boolean {
  const [enabled, setEnabled] = useState<boolean>(() => getDreamNightState().midnightMode);
  useEffect(() => {
    setEnabled(getDreamNightState().midnightMode);
    return subscribeDreamNightState((next) => setEnabled(next.midnightMode));
  }, []);
  return enabled;
}

/* ============================================================================
   Procedural Web Audio Helpers (Zero broken URLs, works offline everywhere)
   ============================================================================ */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playMusicBoxNote(freqHz: number, durationSec = 0.65): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqHz, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freqHz * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    overGain.gain.setValueAtTime(0.001, now);
    overGain.gain.exponentialRampToValueAtTime(0.035, now + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0005, now + durationSec * 0.6);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(ctx.destination);
    overGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.05);
    overtone.stop(now + durationSec + 0.05);
  } catch {
    // ignore audio restrictions
  }
}

export function playDoorKnockSound(knocks = 2): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    for (let i = 0; i < knocks; i += 1) {
      const start = ctx.currentTime + i * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, start);
      osc.frequency.exponentialRampToValueAtTime(52, start + 0.09);
      gain.gain.setValueAtTime(0.24, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.13);
    }
  } catch {
    // ignore
  }
}

export function playRadioStaticBlip(signalStrength: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const duration = 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - signalStrength * 0.65);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100 + signalStrength * 900;

    const gain = ctx.createGain();
    gain.gain.value = 0.045;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    if (signalStrength > 0.72) {
      playMusicBoxNote(523.25 + signalStrength * 220, 0.35);
    }
  } catch {
    // ignore
  }
}

export interface BedtimeAmbienceHandle {
  stop: () => void;
  setVolume: (v: number) => void;
}

export function startBedtimeAmbience(
  mode: 'rain' | 'fireplace' | 'wind',
  volume = 0.25
): BedtimeAmbienceHandle | null {
  const ctx = getAudioContext();
  if (!ctx) return null;
  try {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      // Smooth brown/pink noise texture
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = mode === 'rain' ? white * 0.22 + lastOut * 1.8 : lastOut * 2.4;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    if (mode === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1400;
      filter.Q.value = 0.5;
    } else if (mode === 'fireplace') {
      filter.type = 'lowpass';
      filter.frequency.value = 420;
    } else {
      filter.type = 'bandpass';
      filter.frequency.value = 620;
      filter.Q.value = 1.2;
    }

    const gain = ctx.createGain();
    gain.gain.value = Math.max(0, Math.min(0.6, volume * 0.35));

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    return {
      stop: () => {
        try {
          source.stop();
          source.disconnect();
          gain.disconnect();
        } catch {
          // ignore
        }
      },
      setVolume: (v: number) => {
        try {
          gain.gain.setTargetAtTime(Math.max(0, Math.min(0.6, v * 0.35)), ctx.currentTime, 0.05);
        } catch {
          // ignore
        }
      },
    };
  } catch {
    return null;
  }
}
