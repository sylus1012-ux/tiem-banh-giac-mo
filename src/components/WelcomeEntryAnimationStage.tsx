import React, { useEffect, useMemo, useState } from 'react';
import { Check, Dices, Music, RefreshCw, RotateCcw, Sparkles, Wind } from 'lucide-react';
import {
  AUTO_COLOR_CHANGED_EVENT,
  AUTO_COLOR_SPEED_CHANGED_EVENT,
  type AutoColorEntryMode,
  clampAutoColorSpeedSec,
  type ConcreteEntryAnimationMode,
  createUnlimitedPaletteFromHue,
  DEFAULT_AUTO_COLOR_SPEED_SEC,
  DEFAULT_ENTRY_SPIRIT_NAME,
  ENVELOPE_SWEET_MESSAGES,
  getLocalAutoColorPref,
  getLocalAutoColorSpeedPref,
  getSpiritMotionAnimClass,
  HOURGLASS_CLIP_PATHS,
  HOURGLASS_TIME_WHISPERS,
  isValidSpiritMotion,
  LOCAL_ENTRY_SPIRIT_MOTION_KEY,
  LOCAL_ENTRY_SPIRIT_NAME_KEY,
  MUSICBOX_MELODY_WHISPERS,
  paletteFromHex,
  pickRandomItem,
  rollUnlimitedPalette,
  sanitizeSpiritName,
  setLocalAutoColorPref,
  SPIRIT_BLESSING_WISHES,
  SPIRIT_MOTION_OPTIONS,
  type SpiritMotionStyle,
  type UnlimitedEntryPalette,
  WELCOME_ENTRY_ASSETS,
  WINDCHIME_SWEET_EFFECTS,
} from '../data/welcomeEntryAnimationsData';
import { bakeryAudio } from '../utils/helpers';
import { rollSealAutoColors, useSealAutoColors } from '../utils/sealAutoColor';
import { AoiHeartCrestAvatar } from './AoiHeartCrestAvatar';

interface WelcomeEntryAnimationStageProps {
  mode: ConcreteEntryAnimationMode;
  autoRandomColor: boolean;
  autoRandomWish: boolean;
  onToggleAutoRandomWish?: () => void;
  autoColorModes?: Partial<Record<AutoColorEntryMode, boolean>>;
  onToggleAutoColorMode?: (mode: AutoColorEntryMode) => void;
  autoColorSpeeds?: Partial<Record<AutoColorEntryMode, number>>;
  spiritName?: string;
  onChangeSpiritName?: (nextName: string) => void;
  spiritMotion?: SpiritMotionStyle;
  onChangeSpiritMotion?: (nextMotion: SpiritMotionStyle) => void;
  customColorHex?: string;
  fontCssFamily: string;
  // Props forwarded when classic 'seal' mode is chosen
  avatarUrl: string;
  frameId: string;
  displayName: string;
  gateCaption: string;
  knocking: boolean;
  onEnterShop: () => void;
}

interface FloatingParticle {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  delaySec: number;
  durationSec: number;
  driftX: number;
  symbolIdx: number;
}

const SWEET_PARTICLES: readonly FloatingParticle[] = [
  { id: 0, leftPct: 12, topPct: 20, sizePx: 18, delaySec: 0.0, durationSec: 3.4, driftX: -18, symbolIdx: 0 },
  { id: 1, leftPct: 84, topPct: 18, sizePx: 16, delaySec: 0.4, durationSec: 3.8, driftX: 20, symbolIdx: 1 },
  { id: 2, leftPct: 22, topPct: 72, sizePx: 15, delaySec: 0.9, durationSec: 3.2, driftX: -14, symbolIdx: 2 },
  { id: 3, leftPct: 78, topPct: 68, sizePx: 19, delaySec: 0.2, durationSec: 3.9, driftX: 16, symbolIdx: 0 },
  { id: 4, leftPct: 8, topPct: 48, sizePx: 14, delaySec: 1.3, durationSec: 3.5, driftX: -22, symbolIdx: 1 },
  { id: 5, leftPct: 90, topPct: 44, sizePx: 15, delaySec: 1.7, durationSec: 3.1, driftX: 22, symbolIdx: 2 },
  { id: 6, leftPct: 35, topPct: 12, sizePx: 14, delaySec: 0.6, durationSec: 3.7, driftX: -10, symbolIdx: 2 },
  { id: 7, leftPct: 64, topPct: 14, sizePx: 17, delaySec: 1.1, durationSec: 3.3, driftX: 12, symbolIdx: 0 },
];

// Ultra-fine luminous stardust grains drifting strictly INSIDE the glass waist & upper funnel
const INTERNAL_NECK_GRAINS = [
  { id: 0, cx: 167, r: 1.5, delaySec: 0.0, durationSec: 1.35 },
  { id: 1, cx: 165.4, r: 1.15, delaySec: 0.24, durationSec: 1.48 },
  { id: 2, cx: 168.5, r: 1.35, delaySec: 0.52, durationSec: 1.28 },
  { id: 3, cx: 166.6, r: 1.65, delaySec: 0.78, durationSec: 1.52 },
  { id: 4, cx: 167.8, r: 1.1, delaySec: 1.06, durationSec: 1.38 },
  { id: 5, cx: 166.1, r: 1.3, delaySec: 1.28, durationSec: 1.44 },
] as const;

const INTERNAL_UPPER_SPARKLES = [
  { id: 0, cx: 148, cy: 158, r: 1.5, delaySec: 0.0, durationSec: 2.5 },
  { id: 1, cx: 184, cy: 152, r: 1.3, delaySec: 0.65, durationSec: 2.8 },
  { id: 2, cx: 166, cy: 170, r: 1.6, delaySec: 1.25, durationSec: 2.3 },
  { id: 3, cx: 158, cy: 184, r: 1.2, delaySec: 1.85, durationSec: 2.6 },
  { id: 4, cx: 176, cy: 178, r: 1.4, delaySec: 2.2, durationSec: 2.4 },
] as const;

const REAL_PAINTED_DROPS = [
  { id: 0, delaySec: 0.0 },
  { id: 1, delaySec: 0.98 },
] as const;

export const WelcomeEntryAnimationStage: React.FC<WelcomeEntryAnimationStageProps> = ({
  mode,
  autoRandomColor,
  autoRandomWish,
  onToggleAutoRandomWish,
  autoColorModes: propAutoColorModes,
  onToggleAutoColorMode,
  autoColorSpeeds: propAutoColorSpeeds,
  spiritName: propSpiritName,
  onChangeSpiritName,
  spiritMotion: propSpiritMotion,
  onChangeSpiritMotion,
  customColorHex,
  fontCssFamily,
  avatarUrl,
  frameId,
  displayName,
  gateCaption,
  knocking,
  onEnterShop,
}) => {
  const autoColors = useSealAutoColors(autoRandomColor);

  // Synced Spirit Pet custom name & motion style ('float' | 'bounce' | 'idle')
  const [localSpiritName, setLocalSpiritName] = useState<string>(() => {
    if (typeof propSpiritName === 'string' && propSpiritName.trim()) {
      return sanitizeSpiritName(propSpiritName);
    }
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_NAME_KEY);
      if (saved && saved.trim()) return sanitizeSpiritName(saved);
    } catch {
      // Ignore storage access errors
    }
    return DEFAULT_ENTRY_SPIRIT_NAME;
  });

  const [localSpiritMotion, setLocalSpiritMotion] = useState<SpiritMotionStyle>(() => {
    if (isValidSpiritMotion(propSpiritMotion)) return propSpiritMotion;
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_MOTION_KEY);
      if (isValidSpiritMotion(saved)) return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'float';
  });

  useEffect(() => {
    if (typeof propSpiritName === 'string' && propSpiritName.trim()) {
      setLocalSpiritName(sanitizeSpiritName(propSpiritName));
    }
  }, [propSpiritName]);

  useEffect(() => {
    if (isValidSpiritMotion(propSpiritMotion)) {
      setLocalSpiritMotion(propSpiritMotion);
    }
  }, [propSpiritMotion]);

  useEffect(() => {
    const syncSpirit = () => {
      try {
        const savedName = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_NAME_KEY);
        if (savedName && savedName.trim()) {
          setLocalSpiritName(sanitizeSpiritName(savedName));
        }
        const savedMotion = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_MOTION_KEY);
        if (isValidSpiritMotion(savedMotion)) {
          setLocalSpiritMotion(savedMotion);
        }
      } catch {
        // Ignore
      }
    };
    window.addEventListener('tbgm-spirit-config-changed', syncSpirit);
    window.addEventListener('storage', syncSpirit);
    return () => {
      window.removeEventListener('tbgm-spirit-config-changed', syncSpirit);
      window.removeEventListener('storage', syncSpirit);
    };
  }, []);

  const activeSpiritName = sanitizeSpiritName(propSpiritName || localSpiritName);
  const activeSpiritMotion: SpiritMotionStyle = isValidSpiritMotion(propSpiritMotion)
    ? propSpiritMotion
    : localSpiritMotion;
  const [spiritNameDraft, setSpiritNameDraft] = useState<string>(activeSpiritName);
  const [spiritNameJustSaved, setSpiritNameJustSaved] = useState(false);

  useEffect(() => {
    setSpiritNameDraft(activeSpiritName);
  }, [activeSpiritName]);

  const commitSpiritName = (rawName: string) => {
    const cleaned = sanitizeSpiritName(rawName);
    setLocalSpiritName(cleaned);
    setSpiritNameDraft(cleaned);
    try {
      window.localStorage.setItem(LOCAL_ENTRY_SPIRIT_NAME_KEY, cleaned);
      window.dispatchEvent(new CustomEvent('tbgm-spirit-config-changed'));
    } catch {
      // Ignore storage errors
    }
    onChangeSpiritName?.(cleaned);
    bakeryAudio.playBakeryBell('gate');
    setSpiritNameJustSaved(true);
    window.setTimeout(() => setSpiritNameJustSaved(false), 1400);
  };

  const selectSpiritMotion = (nextMotion: SpiritMotionStyle) => {
    setLocalSpiritMotion(nextMotion);
    try {
      window.localStorage.setItem(LOCAL_ENTRY_SPIRIT_MOTION_KEY, nextMotion);
      window.dispatchEvent(new CustomEvent('tbgm-spirit-config-changed'));
    } catch {
      // Ignore storage errors
    }
    onChangeSpiritMotion?.(nextMotion);
    bakeryAudio.playBakeryBell('gate');
  };

  // Persistent synced toggles for unlimited 360° auto-color randomization per mode (default ON)
  const [localAutoColorModes, setLocalAutoColorModes] = useState<
    Record<AutoColorEntryMode, boolean>
  >(() => ({
    envelope:
      typeof propAutoColorModes?.envelope === 'boolean'
        ? propAutoColorModes.envelope
        : getLocalAutoColorPref('envelope'),
    hourglass:
      typeof propAutoColorModes?.hourglass === 'boolean'
        ? propAutoColorModes.hourglass
        : getLocalAutoColorPref('hourglass'),
    windchime:
      typeof propAutoColorModes?.windchime === 'boolean'
        ? propAutoColorModes.windchime
        : getLocalAutoColorPref('windchime'),
    musicbox:
      typeof propAutoColorModes?.musicbox === 'boolean'
        ? propAutoColorModes.musicbox
        : getLocalAutoColorPref('musicbox'),
  }));

  useEffect(() => {
    setLocalAutoColorModes((prev) => {
      const next: Record<AutoColorEntryMode, boolean> = {
        envelope:
          typeof propAutoColorModes?.envelope === 'boolean'
            ? propAutoColorModes.envelope
            : prev.envelope,
        hourglass:
          typeof propAutoColorModes?.hourglass === 'boolean'
            ? propAutoColorModes.hourglass
            : prev.hourglass,
        windchime:
          typeof propAutoColorModes?.windchime === 'boolean'
            ? propAutoColorModes.windchime
            : prev.windchime,
        musicbox:
          typeof propAutoColorModes?.musicbox === 'boolean'
            ? propAutoColorModes.musicbox
            : prev.musicbox,
      };
      if (
        next.envelope === prev.envelope &&
        next.hourglass === prev.hourglass &&
        next.windchime === prev.windchime &&
        next.musicbox === prev.musicbox
      ) {
        return prev;
      }
      return next;
    });
  }, [
    propAutoColorModes?.envelope,
    propAutoColorModes?.hourglass,
    propAutoColorModes?.windchime,
    propAutoColorModes?.musicbox,
  ]);

  useEffect(() => {
    const sync = () => {
      setLocalAutoColorModes({
        envelope: getLocalAutoColorPref('envelope'),
        hourglass: getLocalAutoColorPref('hourglass'),
        windchime: getLocalAutoColorPref('windchime'),
        musicbox: getLocalAutoColorPref('musicbox'),
      });
    };
    window.addEventListener(AUTO_COLOR_CHANGED_EVENT, sync);
    window.addEventListener('tbgm-musicbox-auto-color-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AUTO_COLOR_CHANGED_EVENT, sync);
      window.removeEventListener('tbgm-musicbox-auto-color-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const activeAutoColorModes: Record<AutoColorEntryMode, boolean> = {
    envelope:
      typeof propAutoColorModes?.envelope === 'boolean'
        ? propAutoColorModes.envelope
        : localAutoColorModes.envelope,
    hourglass:
      typeof propAutoColorModes?.hourglass === 'boolean'
        ? propAutoColorModes.hourglass
        : localAutoColorModes.hourglass,
    windchime:
      typeof propAutoColorModes?.windchime === 'boolean'
        ? propAutoColorModes.windchime
        : localAutoColorModes.windchime,
    musicbox:
      typeof propAutoColorModes?.musicbox === 'boolean'
        ? propAutoColorModes.musicbox
        : localAutoColorModes.musicbox,
  };

  // Persistent synced auto-color change speeds (seconds per shift, default 2.3s)
  const [localAutoColorSpeeds, setLocalAutoColorSpeeds] = useState<
    Record<AutoColorEntryMode, number>
  >(() => ({
    envelope: clampAutoColorSpeedSec(
      typeof propAutoColorSpeeds?.envelope === 'number'
        ? propAutoColorSpeeds.envelope
        : getLocalAutoColorSpeedPref('envelope')
    ),
    hourglass: clampAutoColorSpeedSec(
      typeof propAutoColorSpeeds?.hourglass === 'number'
        ? propAutoColorSpeeds.hourglass
        : getLocalAutoColorSpeedPref('hourglass')
    ),
    windchime: clampAutoColorSpeedSec(
      typeof propAutoColorSpeeds?.windchime === 'number'
        ? propAutoColorSpeeds.windchime
        : getLocalAutoColorSpeedPref('windchime')
    ),
    musicbox: clampAutoColorSpeedSec(
      typeof propAutoColorSpeeds?.musicbox === 'number'
        ? propAutoColorSpeeds.musicbox
        : getLocalAutoColorSpeedPref('musicbox')
    ),
  }));

  useEffect(() => {
    setLocalAutoColorSpeeds((prev) => {
      const next: Record<AutoColorEntryMode, number> = {
        envelope:
          typeof propAutoColorSpeeds?.envelope === 'number'
            ? clampAutoColorSpeedSec(propAutoColorSpeeds.envelope)
            : prev.envelope,
        hourglass:
          typeof propAutoColorSpeeds?.hourglass === 'number'
            ? clampAutoColorSpeedSec(propAutoColorSpeeds.hourglass)
            : prev.hourglass,
        windchime:
          typeof propAutoColorSpeeds?.windchime === 'number'
            ? clampAutoColorSpeedSec(propAutoColorSpeeds.windchime)
            : prev.windchime,
        musicbox:
          typeof propAutoColorSpeeds?.musicbox === 'number'
            ? clampAutoColorSpeedSec(propAutoColorSpeeds.musicbox)
            : prev.musicbox,
      };
      if (
        next.envelope === prev.envelope &&
        next.hourglass === prev.hourglass &&
        next.windchime === prev.windchime &&
        next.musicbox === prev.musicbox
      ) {
        return prev;
      }
      return next;
    });
  }, [
    propAutoColorSpeeds?.envelope,
    propAutoColorSpeeds?.hourglass,
    propAutoColorSpeeds?.windchime,
    propAutoColorSpeeds?.musicbox,
  ]);

  useEffect(() => {
    const syncSpeed = () => {
      setLocalAutoColorSpeeds({
        envelope: getLocalAutoColorSpeedPref('envelope'),
        hourglass: getLocalAutoColorSpeedPref('hourglass'),
        windchime: getLocalAutoColorSpeedPref('windchime'),
        musicbox: getLocalAutoColorSpeedPref('musicbox'),
      });
    };
    window.addEventListener(AUTO_COLOR_SPEED_CHANGED_EVENT, syncSpeed);
    window.addEventListener('storage', syncSpeed);
    return () => {
      window.removeEventListener(AUTO_COLOR_SPEED_CHANGED_EVENT, syncSpeed);
      window.removeEventListener('storage', syncSpeed);
    };
  }, []);

  const activeAutoColorSpeeds: Record<AutoColorEntryMode, number> = {
    envelope: clampAutoColorSpeedSec(
      typeof propAutoColorSpeeds?.envelope === 'number'
        ? propAutoColorSpeeds.envelope
        : localAutoColorSpeeds.envelope
    ),
    hourglass: clampAutoColorSpeedSec(
      typeof propAutoColorSpeeds?.hourglass === 'number'
        ? propAutoColorSpeeds.hourglass
        : localAutoColorSpeeds.hourglass
    ),
    windchime: clampAutoColorSpeedSec(
      typeof propAutoColorSpeeds?.windchime === 'number'
        ? propAutoColorSpeeds.windchime
        : localAutoColorSpeeds.windchime
    ),
    musicbox: clampAutoColorSpeedSec(
      typeof propAutoColorSpeeds?.musicbox === 'number'
        ? propAutoColorSpeeds.musicbox
        : localAutoColorSpeeds.musicbox
    ),
  };

  // Manual color override tick (only used when auto-random is turned OFF or non-auto modes)
  const [manualPalette, setManualPalette] = useState<UnlimitedEntryPalette | null>(null);

  // Reset manual stage override when mode changes or user picks a new custom hex
  useEffect(() => {
    setManualPalette(null);
  }, [mode, customColorHex]);

  const isAutoColorStageMode =
    mode === 'envelope' ||
    mode === 'hourglass' ||
    mode === 'windchime' ||
    mode === 'musicbox';
  const effectiveAutoHueMode = isAutoColorStageMode ? activeAutoColorModes[mode] : false;
  const activeSpeedSec = isAutoColorStageMode
    ? activeAutoColorSpeeds[mode]
    : DEFAULT_AUTO_COLOR_SPEED_SEC;
  const activeIntervalMs = Math.round(activeSpeedSec * 1000);
  const filterTransitionMs = Math.min(1000, Math.max(240, Math.round(activeIntervalMs * 0.45)));

  useEffect(() => {
    if (effectiveAutoHueMode) {
      setManualPalette(null);
    }
  }, [effectiveAutoHueMode]);

  // Continuous unlimited random hue generator (picks vividly distinct unlimited hues across 360°!)
  const [liveHueSeed, setLiveHueSeed] = useState<{ hue: number; sat: number; light: number }>(() => ({
    hue: Math.floor(Math.random() * 360),
    sat: 72 + Math.floor(Math.random() * 22),
    light: 52 + Math.floor(Math.random() * 12),
  }));

  useEffect(() => {
    if (!effectiveAutoHueMode) return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      setLiveHueSeed((prev) => ({
        hue: (prev.hue + 48 + Math.floor(Math.random() * 264)) % 360,
        sat: 68 + Math.floor(Math.random() * 26),
        light: 50 + Math.floor(Math.random() * 14),
      }));
    }, activeIntervalMs);
    return () => window.clearInterval(id);
  }, [effectiveAutoHueMode, mode, activeIntervalMs]);

  // Resolve active unlimited palette
  const palette: UnlimitedEntryPalette = useMemo(() => {
    if (effectiveAutoHueMode) {
      return createUnlimitedPaletteFromHue(
        liveHueSeed.hue,
        mode,
        liveHueSeed.sat,
        liveHueSeed.light
      );
    }
    if (manualPalette) return manualPalette;
    if (autoRandomColor) {
      if (autoColors?.ringHex) {
        return paletteFromHex(autoColors.ringHex, mode);
      }
      return rollUnlimitedPalette(mode);
    }
    return paletteFromHex(customColorHex, mode);
  }, [
    effectiveAutoHueMode,
    manualPalette,
    autoRandomColor,
    autoColors?.ringHex,
    customColorHex,
    mode,
    liveHueSeed,
  ]);

  // 1. Envelope 3-phase real 3D opening state + 165+ random sweet messages
  // 'closed' -> 'opening' (wax sparkle + flap hinges open 175deg) -> 'open' (flap behind + letter slides UP out of pocket!)
  const [envelopePhase, setEnvelopePhase] = useState<'closed' | 'opening' | 'open'>('closed');
  const [flapBehind, setFlapBehind] = useState(false);
  const [envelopeMsgState, setEnvelopeMsgState] = useState(() =>
    pickRandomItem(ENVELOPE_SWEET_MESSAGES)
  );
  const [envelopeAnimKey, setEnvelopeAnimKey] = useState(0);

  useEffect(() => {
    if (mode !== 'envelope') return;
    setEnvelopePhase('closed');
    setFlapBehind(false);
    const tOpen = window.setTimeout(() => {
      setEnvelopePhase('opening');
    }, 460);
    const tSwapZ = window.setTimeout(() => {
      setFlapBehind(true);
    }, 780);
    const tRise = window.setTimeout(() => {
      setEnvelopePhase('open');
    }, 900);
    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tSwapZ);
      window.clearTimeout(tRise);
    };
  }, [mode, envelopeAnimKey]);

  // 2. Spirit pet random wish / blessing state
  const [spiritWishState, setSpiritWishState] = useState(() =>
    pickRandomItem(SPIRIT_BLESSING_WISHES)
  );
  const [spiritPulseKey, setSpiritPulseKey] = useState(0);

  // 3. Hourglass flip + whisper state
  const [hourglassWhisperState, setHourglassWhisperState] = useState(() =>
    pickRandomItem(HOURGLASS_TIME_WHISPERS)
  );
  const [hourglassFlipping, setHourglassFlipping] = useState(false);

  // 4. Wind chime random sweet effect state
  const [chimeEffectState, setChimeEffectState] = useState(() =>
    pickRandomItem(WINDCHIME_SWEET_EFFECTS)
  );
  const [chimeBurstKey, setChimeBurstKey] = useState(0);

  // 5. Carousel music box melody & wind-up state
  const [musicBoxState, setMusicBoxState] = useState(() =>
    pickRandomItem(MUSICBOX_MELODY_WHISPERS)
  );
  const [musicBoxBurstKey, setMusicBoxBurstKey] = useState(0);
  const [musicBoxWinding, setMusicBoxWinding] = useState(false);

  // Automatic random wish / sweet message rotation across all 5 animations
  useEffect(() => {
    if (!autoRandomWish || mode === 'seal') return;
    const intervalMs = mode === 'envelope' ? 7000 : 6200;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (mode === 'envelope') {
        setEnvelopeMsgState((prev) => pickRandomItem(ENVELOPE_SWEET_MESSAGES, prev.index));
      } else if (mode === 'spirit') {
        setSpiritWishState((prev) => pickRandomItem(SPIRIT_BLESSING_WISHES, prev.index));
        setSpiritPulseKey((k) => k + 1);
      } else if (mode === 'hourglass') {
        setHourglassWhisperState((prev) => pickRandomItem(HOURGLASS_TIME_WHISPERS, prev.index));
      } else if (mode === 'windchime') {
        setChimeEffectState((prev) => pickRandomItem(WINDCHIME_SWEET_EFFECTS, prev.index));
        setChimeBurstKey((k) => k + 1);
      } else if (mode === 'musicbox') {
        setMusicBoxState((prev) => pickRandomItem(MUSICBOX_MELODY_WHISPERS, prev.index));
        setMusicBoxBurstKey((k) => k + 1);
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [autoRandomWish, mode]);

  const handleRollColor = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (effectiveAutoHueMode) {
      setLiveHueSeed((prev) => ({
        hue: (prev.hue + 48 + Math.floor(Math.random() * 264)) % 360,
        sat: 68 + Math.floor(Math.random() * 26),
        light: 50 + Math.floor(Math.random() * 14),
      }));
      return;
    }
    const next = rollUnlimitedPalette(mode);
    setManualPalette(next);
    if (autoRandomColor) {
      rollSealAutoColors();
    }
  };

  const handleToggleAutoColorForMode = (
    targetMode: AutoColorEntryMode,
    e?: React.MouseEvent
  ) => {
    e?.stopPropagation();
    const next = !activeAutoColorModes[targetMode];
    setLocalAutoColorModes((prev) => ({ ...prev, [targetMode]: next }));
    setLocalAutoColorPref(targetMode, next);
    onToggleAutoColorMode?.(targetMode);
    if (next) {
      setManualPalette(null);
      setLiveHueSeed((prev) => ({
        hue: (prev.hue + 48 + Math.floor(Math.random() * 264)) % 360,
        sat: 70 + Math.floor(Math.random() * 24),
        light: 52 + Math.floor(Math.random() * 12),
      }));
    } else {
      setManualPalette(palette);
    }
  };

  const handleOpenNewLetter = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setEnvelopeMsgState((prev) => pickRandomItem(ENVELOPE_SWEET_MESSAGES, prev.index));
    if (effectiveAutoHueMode) {
      setLiveHueSeed((prev) => ({
        hue: (prev.hue + 48 + Math.floor(Math.random() * 264)) % 360,
        sat: 70 + Math.floor(Math.random() * 24),
        light: 52 + Math.floor(Math.random() * 12),
      }));
    } else {
      setManualPalette(rollUnlimitedPalette('envelope'));
    }
    setEnvelopeAnimKey((k) => k + 1);
  };

  const handleNewSpiritWish = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setSpiritWishState((prev) => pickRandomItem(SPIRIT_BLESSING_WISHES, prev.index));
    setManualPalette(rollUnlimitedPalette('spirit'));
    setSpiritPulseKey((k) => k + 1);
  };

  const handleFlipHourglass = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setHourglassFlipping(true);
    setHourglassWhisperState((prev) => pickRandomItem(HOURGLASS_TIME_WHISPERS, prev.index));
    if (effectiveAutoHueMode) {
      setLiveHueSeed((prev) => ({
        hue: (prev.hue + 48 + Math.floor(Math.random() * 264)) % 360,
        sat: 70 + Math.floor(Math.random() * 24),
        light: 52 + Math.floor(Math.random() * 12),
      }));
    } else {
      setManualPalette(rollUnlimitedPalette('hourglass'));
    }
    window.setTimeout(() => setHourglassFlipping(false), 680);
  };

  const handleRingWindChime = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setChimeEffectState((prev) => pickRandomItem(WINDCHIME_SWEET_EFFECTS, prev.index));
    if (effectiveAutoHueMode) {
      setLiveHueSeed((prev) => ({
        hue: (prev.hue + 48 + Math.floor(Math.random() * 264)) % 360,
        sat: 70 + Math.floor(Math.random() * 24),
        light: 52 + Math.floor(Math.random() * 12),
      }));
    } else {
      setManualPalette(rollUnlimitedPalette('windchime'));
    }
    setChimeBurstKey((k) => k + 1);
  };

  const handleWindMusicBox = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setMusicBoxWinding(true);
    setMusicBoxState((prev) => pickRandomItem(MUSICBOX_MELODY_WHISPERS, prev.index));
    if (activeAutoColorModes.musicbox) {
      setLiveHueSeed((prev) => ({
        hue: (prev.hue + 48 + Math.floor(Math.random() * 264)) % 360,
        sat: 70 + Math.floor(Math.random() * 24),
        light: 52 + Math.floor(Math.random() * 12),
      }));
    } else {
      setManualPalette(rollUnlimitedPalette('musicbox'));
    }
    setMusicBoxBurstKey((k) => k + 1);
    window.setTimeout(() => setMusicBoxWinding(false), 620);
  };

  // Classic Kuromi Seal Mode
  if (mode === 'seal') {
    return (
      <AoiHeartCrestAvatar
        avatarUrl={avatarUrl}
        frameId={frameId}
        displayName={displayName || 'Kuromi'}
        sealMotto={gateCaption}
        size="gate"
        showSeal
        sealInteractive
        sealKnocking={knocking}
        onSealClick={onEnterShop}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 1: PHONG THƯ ĐỂ THẲNG TỰ ĐỘNG MỞ NẮP 3D + GIẤY THƯ TRỒI LÊN TỪ BÊN TRONG
  // ---------------------------------------------------------------------------
  if (mode === 'envelope') {
    const isFlapLifted = envelopePhase === 'opening' || envelopePhase === 'open';
    const isLetterOut = envelopePhase === 'open';
    const tintFilter = `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.12)`;

    return (
      <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
        {/* 3D Straight Envelope Stage with Generous Top Headroom for Open Flap + Rising Letter */}
        <div className="relative w-full flex flex-col items-center pt-[124px] sm:pt-[142px] pb-2">
          {/* Lightweight GPU Radial Aura Glow Behind Envelope (zero blur filter cost) */}
          <div
            className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-60 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${palette.primaryHex}66 0%, ${palette.secondaryHex}28 42%, transparent 70%)`,
            }}
            aria-hidden="true"
          />

          {/* Interactive 3D Straight Envelope Assembly (aspect 560:368 = dead level rectangle!) */}
          <div
            key={`env-stage-${envelopeAnimKey}`}
            onClick={onEnterShop}
            role="button"
            tabIndex={0}
            aria-label="Mở phong thư ghé tiệm mua bánh"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onEnterShop();
              }
            }}
            className={`relative w-[290px] sm:w-[330px] aspect-[560/368] cursor-pointer focus:outline-none transition-transform duration-500 ${
              knocking ? 'scale-95' : 'hover:scale-[1.02]'
            }`}
            style={{
              perspective: '1050px',
              filter: `drop-shadow(0 16px 26px ${palette.primaryHex}4d)`,
            }}
          >
            {/* Ambient Twinkles Around Envelope */}
            <span
              className="pointer-events-none absolute -top-24 -left-3 text-lg tbgm-sweet-twinkle"
              style={{ color: palette.primaryHex }}
              aria-hidden="true"
            >
              ✦
            </span>
            <span
              className="pointer-events-none absolute -top-16 -right-3 text-base tbgm-sweet-twinkle"
              style={{ color: palette.secondaryHex, animationDelay: '0.55s' }}
              aria-hidden="true"
            >
              ✿
            </span>
            <span
              className="pointer-events-none absolute -bottom-2 -right-4 text-sm tbgm-sweet-twinkle"
              style={{ color: palette.tertiaryHex, animationDelay: '1.05s' }}
              aria-hidden="true"
            >
              ✦
            </span>

            {/* LAYER 1 (z-10): Inner Dark Envelope Back Cavity (visible once top flap lifts!) */}
            <div
              className="absolute left-[2.3%] right-[2.3%] top-[3.4%] bottom-[3.4%] rounded-[10px] border-2 border-[#1f1338] overflow-hidden transition-[filter] ease-in-out"
              style={{
                zIndex: 10,
                background:
                  'linear-gradient(180deg, #2b1d4c 0%, #3d2a69 52%, #4a357d 100%)',
                filter: tintFilter,
                transitionDuration: `${filterTransitionMs}ms`,
                boxShadow: 'inset 0 12px 24px rgba(15, 7, 36, 0.55)',
              }}
              aria-hidden="true"
            />

            {/* LAYER 2 (z-30 while closed -> z-12 once flipped past 90deg): REAL 3D Hinged Top Flap with Cat Crest & Wax Seal */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                zIndex: flapBehind ? 12 : 30,
                transformOrigin: '50% 3.5%',
                transformStyle: 'preserve-3d',
                transform: isFlapLifted ? 'rotateX(174deg)' : 'rotateX(0deg)',
                transition: 'transform 760ms cubic-bezier(0.32, 0.92, 0.28, 1)',
              }}
              aria-hidden="true"
            >
              {/* Front side of the cat-face + paws + wax seal flap */}
              <img
                src={WELCOME_ENTRY_ASSETS.envelopeFlap}
                alt=""
                draggable={false}
                className="w-full h-full object-contain select-none transition-[filter] ease-in-out"
                style={{
                  filter: tintFilter,
                  transitionDuration: `${filterTransitionMs}ms`,
                  backfaceVisibility: 'hidden',
                }}
              />
              {/* Inner underside of the opened flap (visible when hinged up behind the letter) */}
              <div
                className="absolute left-[2.3%] right-[2.3%] top-[3.5%] h-[68%] rounded-b-[20px] border-2 border-[#231642] transition-[filter] ease-in-out"
                style={{
                  background:
                    'linear-gradient(180deg, #4b3582 0%, #684ea8 65%, #7c61bd 100%)',
                  filter: tintFilter,
                  transitionDuration: `${filterTransitionMs}ms`,
                  transform: 'rotateX(180deg)',
                  backfaceVisibility: 'hidden',
                  boxShadow: 'inset 0 -8px 18px rgba(24, 12, 54, 0.35)',
                }}
              />
            </div>

            {/* LAYER 3 (z-20): Stationary Letter Sheet Tucked INSIDE Pocket -> Physically Slides STRAIGHT UP Out! */}
            <div
              className="absolute left-[5.5%] right-[5.5%] bottom-[4%] overflow-hidden pointer-events-none"
              style={{
                zIndex: 20,
                // Clip strictly at the bottom of the envelope pocket while extending generous height above the top opening
                top: '-148px',
              }}
            >
              <div
                className="absolute left-0 right-0 bottom-0 px-1 pt-2 pb-14 transition-transform duration-[860ms] ease-[cubic-bezier(0.2,1.06,0.34,1)]"
                style={{
                  transform: isLetterOut ? 'translate3d(0, -14%, 0)' : 'translate3d(0, 92%, 0)',
                }}
              >
                {/* Cute Cream Lined Stationary Paper Sheet */}
                <div
                  className="relative w-full rounded-2xl border-2 px-3.5 sm:px-4 pt-3 pb-5 text-center shadow-[0_10px_28px_rgba(46,24,84,0.22)]"
                  style={{
                    backgroundColor: '#fffdf9',
                    backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.96) 0%, ${palette.softBgHex}f2 100%), repeating-linear-gradient(transparent, transparent 22px, ${palette.primaryHex}18 23px)`,
                    borderColor: `${palette.primaryHex}66`,
                  }}
                >
                  {/* Tiny Decorative Stationery Top Ribbon & Number Stamp */}
                  <div className="flex items-center justify-center gap-1.5 mb-1.5">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase text-white shadow-xs transition-colors duration-500"
                      style={{
                        background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
                      }}
                    >
                      <Sparkles className="w-3 h-3" />
                      Thư Ngọt #{String(envelopeMsgState.index + 1).padStart(3, '0')} /{' '}
                      {ENVELOPE_SWEET_MESSAGES.length}
                    </span>
                  </div>

                  {/* Sweet Random Letter Content */}
                  <p
                    style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
                    className="text-[12.5px] sm:text-[13.5px] font-bold leading-relaxed"
                  >
                    “{envelopeMsgState.item}”
                  </p>

                  {/* Tiny Signature Flourish at Bottom of Letter */}
                  <div
                    className="mt-1.5 text-[10px] font-bold tracking-widest uppercase opacity-75"
                    style={{ color: palette.primaryHex }}
                  >
                    ✦ Tiệm Bánh Giấc Mơ ✦
                  </div>
                </div>
              </div>
            </div>

            {/* LAYER 4 (z-25): Front Lower Envelope Pocket (sits IN FRONT of letter bottom so letter genuinely emerges from inside!) */}
            <img
              src={WELCOME_ENTRY_ASSETS.envelopePocket}
              alt=""
              draggable={false}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none transition-[filter] ease-in-out"
              style={{
                zIndex: 25,
                filter: tintFilter,
                transitionDuration: `${filterTransitionMs}ms`,
              }}
            />

            {/* Subtle Front Side Envelope Borders to Frame the Open Mouth Cleanly */}
            <div
              className="absolute left-[2.3%] right-[2.3%] top-[44%] bottom-[3.4%] rounded-b-[10px] pointer-events-none transition-[filter] ease-in-out"
              style={{
                zIndex: 24,
                borderLeft: '2.5px solid #1f1338',
                borderRight: '2.5px solid #1f1338',
                borderBottom: '2.5px solid #1f1338',
                background:
                  'linear-gradient(180deg, rgba(94,70,152,0) 0%, rgba(94,70,152,0.22) 60%, rgba(72,50,124,0.75) 100%)',
                filter: tintFilter,
                transitionDuration: `${filterTransitionMs}ms`,
              }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Mini Action Row: Replay Open Animation + Unlimited Auto Color + Auto Random Wish + Manual Roll */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
          <button
            type="button"
            onClick={handleOpenNewLetter}
            className="min-h-[34px] px-3 rounded-full bg-white/88 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm backdrop-blur-md cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" style={{ color: palette.primaryHex }} />
            <span>Mở thư khác</span>
          </button>
          <button
            type="button"
            onClick={(e) => handleToggleAutoColorForMode('envelope', e)}
            className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm backdrop-blur-md cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
              activeAutoColorModes.envelope
                ? 'text-white border-transparent'
                : 'bg-white/88 hover:bg-white border-purple-200/90 text-[#3b1d68]'
            }`}
            style={
              activeAutoColorModes.envelope
                ? {
                    background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
                  }
                : undefined
            }
          >
            <Sparkles className="w-3 h-3" />
            <span>Tự đổi màu: {activeAutoColorModes.envelope ? 'Bật' : 'Tắt'}</span>
          </button>
          {onToggleAutoRandomWish && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoRandomWish();
              }}
              className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm backdrop-blur-md cursor-pointer transition-all active:scale-95 whitespace-nowrap ${
                autoRandomWish
                  ? 'bg-[#6d28d9] border-purple-500 text-white'
                  : 'bg-white/88 hover:bg-white border-purple-200/90 text-[#3b1d68]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Tự đổi lời chúc: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRollColor}
            className="min-h-[34px] px-3 rounded-full bg-white/88 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm backdrop-blur-md cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
            <span>Đổi màu</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 2: LINH THÚ MELODY BAN ĐIỀU ƯỚC / ĐẶT TÊN & CHỌN CHUYỂN ĐỘNG
  // ---------------------------------------------------------------------------
  if (mode === 'spirit') {
    const wish = spiritWishState.item;
    const spiritMotionAnimClass = getSpiritMotionAnimClass(activeSpiritMotion);
    const hasUnsavedNameDraft =
      sanitizeSpiritName(spiritNameDraft) !== activeSpiritName &&
      spiritNameDraft.trim().length > 0;
    const isCustomName = activeSpiritName !== DEFAULT_ENTRY_SPIRIT_NAME;

    return (
      <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
        {/* Transparent Celestial Spirit Pet Hovering in Unlimited Aura */}
        <div className="relative flex items-center justify-center pt-1 pb-1">
          {/* Radiant Lightweight Halo (zero blur filter cost) */}
          <div
            className="pointer-events-none absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full opacity-65 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${palette.primaryHex}77 0%, ${palette.secondaryHex}30 42%, transparent 70%)`,
            }}
            aria-hidden="true"
          />

          {/* Floating Wish Sparkle Motes */}
          {SWEET_PARTICLES.slice(0, 7).map((p) => (
            <span
              key={`spirit-mote-${spiritPulseKey}-${p.id}`}
              className="pointer-events-none absolute tbgm-sweet-drift font-bold"
              style={{
                left: `${p.leftPct}%`,
                top: `${p.topPct}%`,
                fontSize: `${p.sizePx - 2}px`,
                color: p.id % 2 === 0 ? palette.primaryHex : palette.secondaryHex,
                animationDelay: `${p.delaySec}s`,
                animationDuration: `${p.durationSec}s`,
                textShadow: `0 0 10px ${palette.primaryHex}99`,
              }}
              aria-hidden="true"
            >
              {p.id % 3 === 0 ? '✦' : p.id % 3 === 1 ? '☾' : '✧'}
            </span>
          ))}

          <button
            type="button"
            onClick={onEnterShop}
            aria-label={`Nhận chúc phúc từ linh thú ${activeSpiritName} và ghé tiệm mua bánh`}
            className={`relative z-10 cursor-pointer focus:outline-none transition-transform duration-500 ${
              knocking ? 'scale-95' : 'hover:scale-105'
            }`}
          >
            <img
              key={`spirit-img-${spiritPulseKey}-${activeSpiritMotion}`}
              src={WELCOME_ENTRY_ASSETS.spirit}
              alt={`Linh thú ${activeSpiritName} ban điều ước ngọt ngào`}
              draggable={false}
              className={`w-[188px] sm:w-[220px] h-auto object-contain select-none ${spiritMotionAnimClass} transition-[filter] duration-700`}
              style={{
                filter: `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.1) drop-shadow(0 12px 24px ${palette.primaryHex}66)`,
              }}
            />
          </button>
        </div>

        {/* Spirit Blessing Card */}
        <div
          key={`wish-${spiritPulseKey}`}
          onClick={onEnterShop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEnterShop();
            }
          }}
          className="relative z-20 -mt-1 w-full max-w-[366px] rounded-2xl border px-4 py-3 text-center backdrop-blur-md cursor-pointer transition-all duration-500 tbgm-letter-rise"
          style={{
            background: `linear-gradient(155deg, rgba(255,255,255,0.95) 0%, ${palette.softBgHex}f0 100%)`,
            borderColor: `${palette.primaryHex}66`,
            boxShadow: `0 12px 32px ${palette.primaryHex}2e`,
          }}
        >
          <div className="flex items-center justify-center gap-1.5 mb-1 flex-wrap text-xs">
            <span
              className="font-extrabold tracking-wide"
              style={{ color: palette.primaryHex }}
            >
              ☾ {activeSpiritName}
            </span>
            <span aria-hidden="true" className="opacity-45" style={{ color: palette.deepTextHex }}>
              ·
            </span>
            <span
              className="font-bold opacity-80"
              style={{ color: palette.deepTextHex }}
            >
              {wish.auraTag}
            </span>
            <span aria-hidden="true" className="opacity-45" style={{ color: palette.deepTextHex }}>
              ·
            </span>
            <span
              className="font-extrabold"
              style={{ color: palette.deepTextHex, fontFamily: fontCssFamily }}
            >
              {wish.title}
            </span>
          </div>
          <p
            style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
            className="text-[12.5px] sm:text-[13.5px] font-semibold leading-relaxed"
          >
            {wish.blessing}
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1.5">
          <button
            type="button"
            onClick={handleNewSpiritWish}
            className="min-h-[36px] px-3 rounded-xl bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm backdrop-blur-md cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: palette.primaryHex }} />
            <span>Lời chúc khác</span>
          </button>
          {onToggleAutoRandomWish && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoRandomWish();
              }}
              className={`min-h-[36px] px-3 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm backdrop-blur-md cursor-pointer transition-all active:scale-95 whitespace-nowrap ${
                autoRandomWish
                  ? 'bg-[#6d28d9] border-purple-500 text-white'
                  : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Tự đổi: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRollColor}
            className="min-h-[36px] px-3 rounded-xl bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm backdrop-blur-md cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
            <span>Đổi màu</span>
          </button>
        </div>

        {/* Interactive Spirit Customizer: Custom Name + Motion Style (Float / Bounce / Idle) */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative z-20 w-full max-w-[366px] rounded-2xl border border-purple-200/90 bg-white/88 backdrop-blur-md p-2.5 shadow-[0_8px_24px_rgba(109,40,217,0.14)] space-y-2 text-left"
        >
          {/* 1. Custom Name Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitSpiritName(spiritNameDraft);
            }}
            className="flex items-center gap-1.5"
          >
            <label htmlFor="tbgm-spirit-name-input" className="sr-only">
              Đặt tên cho linh thú
            </label>
            <input
              id="tbgm-spirit-name-input"
              type="text"
              value={spiritNameDraft}
              maxLength={24}
              onChange={(e) => setSpiritNameDraft(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder="Đặt tên linh thú (vd: Melody)..."
              className="flex-1 min-w-0 h-9 px-2.5 rounded-xl bg-purple-50/75 border border-purple-200/90 text-xs font-bold text-[#2e1e4b] placeholder:text-[#7c619c] focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <button
              type="submit"
              className={`h-9 px-3 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors shrink-0 whitespace-nowrap ${
                spiritNameJustSaved
                  ? 'bg-emerald-500 text-white'
                  : hasUnsavedNameDraft
                  ? 'bg-[#6d28d9] hover:bg-[#5b21b6] text-white'
                  : 'bg-purple-100 hover:bg-purple-200 text-[#4c1d95]'
              }`}
              title="Lưu tên linh thú"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{spiritNameJustSaved ? 'Đã lưu' : 'Đặt tên'}</span>
            </button>
            {isCustomName && (
              <button
                type="button"
                onClick={() => commitSpiritName(DEFAULT_ENTRY_SPIRIT_NAME)}
                title="Đặt lại tên mặc định Melody"
                aria-label="Đặt lại tên mặc định Melody"
                className="w-9 h-9 rounded-xl border border-purple-200/90 bg-white hover:bg-purple-50 text-[#5b21b6] inline-flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* 2. Motion Style Segmented Selector: Float / Bounce / Idle */}
          <div className="space-y-1">
            <div className="flex items-center justify-between px-0.5 text-[10.5px] font-bold text-[#5b21b6]">
              <span>Kiểu chuyển động linh thú</span>
              <span className="opacity-80">
                {SPIRIT_MOTION_OPTIONS.find((o) => o.id === activeSpiritMotion)?.vnLabel ||
                  'Lơ lửng'}
              </span>
            </div>
            <div
              className="grid grid-cols-3 gap-1.5"
              role="radiogroup"
              aria-label="Chọn kiểu chuyển động cho linh thú"
            >
              {SPIRIT_MOTION_OPTIONS.map((opt) => {
                const selected = activeSpiritMotion === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => selectSpiritMotion(opt.id)}
                    className={`min-h-[38px] px-2 py-1 rounded-xl border text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 whitespace-nowrap ${
                      selected
                        ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 border-purple-500 text-white shadow-sm'
                        : 'bg-purple-50/75 hover:bg-purple-100/80 border-purple-200/80 text-[#3b1d68]'
                    }`}
                  >
                    <span aria-hidden="true">{opt.emoji}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 3: ĐỒNG HỒ CÁT NGÂN HÀ — CÁT THẬT CHẢY BÊN TRONG KÍNH & ĐỔI MÀU VÔ HẠN
  // ---------------------------------------------------------------------------
  if (mode === 'hourglass') {
    return (
      <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
        <div className="relative flex items-center justify-center pt-1 pb-1">
          {/* Lightweight Soft Cosmic Aura Behind Hourglass */}
          <div
            className="pointer-events-none absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full opacity-60 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${palette.primaryHex}60 0%, ${palette.secondaryHex}28 44%, transparent 70%)`,
            }}
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onEnterShop}
            aria-label="Chạm đồng hồ cát ngân hà đang chảy để ghé tiệm mua bánh"
            className={`relative z-10 cursor-pointer focus:outline-none transition-transform duration-700 ${
              hourglassFlipping ? 'rotate-180 scale-95' : knocking ? 'scale-95' : 'hover:scale-105'
            }`}
          >
            {/* Layered True-Interior Cosmic Hourglass: Galaxy drains inside upper bulb, real painted drop & fine stardust fall inside neck, lower galaxy rises inside lower bulb — ALL behind the crisp glass shell & moon reflection! */}
            <div className="tbgm-float-gentle">
              <div
                className="tbgm-hg-auto-flip transition-[filter] ease-in-out"
                style={{
                  filter: `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.16) drop-shadow(0 12px 22px ${palette.primaryHex}6e)`,
                  transitionDuration: `${filterTransitionMs}ms`,
                }}
              >
                <svg
                  viewBox={`0 0 ${HOURGLASS_CLIP_PATHS.width} ${HOURGLASS_CLIP_PATHS.height}`}
                  className="w-[196px] sm:w-[228px] h-auto select-none block overflow-visible"
                  role="img"
                  aria-label="Đồng hồ cát ngân hà cát chảy bên trong kính đổi màu không giới hạn"
                >
                  <defs>
                    <clipPath id="tbgm-hg-upper-bulb-clip">
                      <path d={HOURGLASS_CLIP_PATHS.upperBulb} />
                    </clipPath>
                    <clipPath id="tbgm-hg-lower-bulb-clip">
                      <path d={HOURGLASS_CLIP_PATHS.lowerBulb} />
                    </clipPath>
                    <linearGradient id="tbgm-hg-silk-stream" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d8b4fe" stopOpacity="0.82" />
                      <stop offset="55%" stopColor="#818cf8" stopOpacity="0.52" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* LAYER 0: Translucent Luminous Empty Glass Backing */}
                  <image
                    href={WELCOME_ENTRY_ASSETS.hourglassGlassBack}
                    x="0"
                    y="0"
                    width="334"
                    height="479"
                  />

                  {/* LAYER 1: Real Painted Upper Galaxy Sand Draining Smoothly Downward Inside Upper Bulb */}
                  <g clipPath="url(#tbgm-hg-upper-bulb-clip)">
                    <image
                      href={WELCOME_ENTRY_ASSETS.hourglassUpperSand}
                      x="0"
                      y="0"
                      width="334"
                      height="479"
                      className="tbgm-hg-upper-drain"
                    />
                    {INTERNAL_UPPER_SPARKLES.map((sp) => (
                      <circle
                        key={`hg-up-sp-${sp.id}`}
                        cx={sp.cx}
                        cy={sp.cy}
                        r={sp.r}
                        fill="#f5f3ff"
                        className="tbgm-hg-upper-grain"
                        style={{
                          animationDelay: `${sp.delaySec}s`,
                          animationDuration: `${sp.durationSec}s`,
                        }}
                      />
                    ))}
                  </g>

                  {/* LAYER 2: Real Falling Painted Galaxy Droplet + Delicate Internal Stardust Stream + Rising Lower Galaxy Inside Lower Bulb */}
                  <g clipPath="url(#tbgm-hg-lower-bulb-clip)">
                    {/* Whisper-thin translucent stardust trickle inside the neck */}
                    <rect
                      x="166.1"
                      y="244"
                      width="1.8"
                      height="136"
                      rx="0.9"
                      fill="url(#tbgm-hg-silk-stream)"
                    />

                    {/* Fine sparkling sand-stardust grains trickling down inside glass */}
                    {INTERNAL_NECK_GRAINS.map((g) => (
                      <circle
                        key={`hg-grain-${g.id}`}
                        cx={g.cx}
                        cy={246}
                        r={g.r}
                        fill="#f5f3ff"
                        className="tbgm-hg-micro-grain"
                        style={{
                          animationDelay: `${g.delaySec}s`,
                          animationDuration: `${g.durationSec}s`,
                        }}
                      />
                    ))}

                    {/* Real Original Hand-Painted Galaxy Teardrop Detaching & Dripping Smoothly Inside Glass */}
                    {REAL_PAINTED_DROPS.map((d) => (
                      <image
                        key={`hg-drop-${d.id}`}
                        href={WELCOME_ENTRY_ASSETS.hourglassDrop}
                        x="152"
                        y="246"
                        width="30"
                        height="34"
                        className="tbgm-hg-real-drop"
                        style={{ animationDelay: `${d.delaySec}s` }}
                      />
                    ))}

                    {/* Real Painted Lower Galaxy Rising Smoothly Upward as Upper Bulb Drains */}
                    <image
                      href={WELCOME_ENTRY_ASSETS.hourglassLowerSand}
                      x="0"
                      y="0"
                      width="334"
                      height="479"
                      className="tbgm-hg-lower-fill"
                    />
                  </g>

                  {/* LAYER 3 (TOP): Crisp Glass Shell, Double Wall Outline, White Crescent Moon Reflection, Pillars & Spilling Galaxy Goo */}
                  <image
                    href={WELCOME_ENTRY_ASSETS.hourglassFrame}
                    x="0"
                    y="0"
                    width="334"
                    height="479"
                  />
                </svg>
              </div>
            </div>
          </button>
        </div>

        {/* Clean Whisper Card (no clunky color dots) */}
        <div
          onClick={onEnterShop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEnterShop();
            }
          }}
          className="relative z-20 w-full max-w-[350px] rounded-2xl border px-4 py-2.5 text-center cursor-pointer transition-colors duration-500"
          style={{
            background: 'rgba(255,255,255,0.92)',
            borderColor: `${palette.primaryHex}66`,
            boxShadow: `0 10px 24px ${palette.primaryHex}26`,
          }}
        >
          <div className="flex items-center justify-center mb-1">
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white"
              style={{
                background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
              }}
            >
              ⏳ Đồng Hồ Cát Ngân Hà
            </span>
          </div>
          <p
            style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
            className="text-[12.5px] sm:text-[13px] font-semibold leading-snug"
          >
            {hourglassWhisperState.item}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
          <button
            type="button"
            onClick={handleFlipHourglass}
            className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" style={{ color: palette.sandColors[0] }} />
            <span>Lật đồng hồ · Đổi màu</span>
          </button>
          <button
            type="button"
            onClick={(e) => handleToggleAutoColorForMode('hourglass', e)}
            className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
              activeAutoColorModes.hourglass
                ? 'text-white border-transparent'
                : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
            }`}
            style={
              activeAutoColorModes.hourglass
                ? {
                    background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
                  }
                : undefined
            }
          >
            <Sparkles className="w-3 h-3" />
            <span>Tự đổi màu: {activeAutoColorModes.hourglass ? 'Bật' : 'Tắt'}</span>
          </button>
          {onToggleAutoRandomWish && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoRandomWish();
              }}
              className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
                autoRandomWish
                  ? 'bg-[#6d28d9] border-purple-500 text-white'
                  : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Tự đổi lời: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRollColor}
            className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
            <span>Đổi màu</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 4: HỘP NHẠC ĐU QUAY SAO BĂNG — ĐỔI MÀU VÔ HẠN & NỐT NHẠC BAY LUNG LINH
  // ---------------------------------------------------------------------------
  if (mode === 'musicbox') {
    const melody = musicBoxState.item;
    return (
      <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
        <div className="relative flex items-center justify-center pt-1 pb-1 w-full">
          {/* Lightweight Chromatic Starlight Halo Behind Carousel */}
          <div
            className="pointer-events-none absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full opacity-65 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${palette.primaryHex}6b 0%, ${palette.secondaryHex}30 42%, transparent 70%)`,
            }}
            aria-hidden="true"
          />

          {/* Floating Unlimited-Color Musical Notes & Sparkling Stars */}
          <div
            key={`mb-notes-${musicBoxBurstKey}`}
            className="pointer-events-none absolute inset-0 overflow-visible"
            aria-hidden="true"
          >
            {SWEET_PARTICLES.map((p) => {
              const sym = melody.notes[p.symbolIdx % melody.notes.length];
              const tint = palette.sandColors[p.id % palette.sandColors.length];
              return (
                <span
                  key={`mb-p-${p.id}`}
                  className="absolute tbgm-sweet-drift select-none font-bold"
                  style={{
                    left: `${p.leftPct}%`,
                    top: `${p.topPct}%`,
                    fontSize: `${p.sizePx}px`,
                    color: tint,
                    animationDelay: `${p.delaySec}s`,
                    animationDuration: `${p.durationSec}s`,
                  }}
                >
                  {sym}
                </span>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onEnterShop}
            aria-label="Chạm hộp nhạc đu quay để ghé tiệm mua bánh"
            className={`relative z-10 cursor-pointer focus:outline-none transition-transform duration-500 ${
              musicBoxWinding
                ? 'scale-105'
                : knocking
                  ? 'scale-95'
                  : 'hover:scale-105'
            }`}
          >
            {(() => {
              const spinDur = musicBoxWinding ? 2.1 : 5.4;
              const canopyDur = musicBoxWinding ? 1.3 : 3.4;
              const poleDur = musicBoxWinding ? 0.55 : 1.3;
              const crankDur = musicBoxWinding ? 0.55 : 1.7;
              const pendants = [
                { id: 0, src: WELCOME_ENTRY_ASSETS.musicboxPendantA, phase: 0 / 6, bobDelay: 0 },
                { id: 1, src: WELCOME_ENTRY_ASSETS.musicboxPendantC, phase: 1 / 6, bobDelay: -1.1 },
                { id: 2, src: WELCOME_ENTRY_ASSETS.musicboxPendantB, phase: 2 / 6, bobDelay: -0.35 },
                { id: 3, src: WELCOME_ENTRY_ASSETS.musicboxPendantA, phase: 3 / 6, bobDelay: -1.45 },
                { id: 4, src: WELCOME_ENTRY_ASSETS.musicboxPendantC, phase: 4 / 6, bobDelay: -0.7 },
                { id: 5, src: WELCOME_ENTRY_ASSETS.musicboxPendantB, phase: 5 / 6, bobDelay: -1.8 },
              ];
              const rimOrbs = [0, 1, 2, 3, 4, 5];

              return (
                <div
                  className="relative w-[216px] sm:w-[248px] aspect-[643/648] select-none transition-[filter] duration-1000 ease-in-out"
                  style={
                    {
                      filter: `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.18) drop-shadow(0 12px 22px ${palette.primaryHex}77)`,
                      '--mb-spin-dur': `${spinDur}s`,
                      '--mb-canopy-dur': `${canopyDur}s`,
                      '--mb-pole-dur': `${poleDur}s`,
                      '--mb-crank-dur': `${crankDur}s`,
                      '--mb-rx': '225%',
                      '--mb-ry': '12px',
                      '--mb-base-rx': '235%',
                    } as React.CSSProperties
                  }
                >
                  {/* 1. SIX REAL HAND-PAINTED HANGING STAR PENDANTS ORBITING 360° (FRONT z-22 <-> BACK z-6) */}
                  {pendants.map((p) => (
                    <div
                      key={`mb-pend-${p.id}`}
                      className="pointer-events-none absolute top-[34.5%] left-[42.5%] w-[15%] tbgm-mb-orbit"
                      style={{
                        animationDelay: `${-(p.phase * spinDur)}s`,
                      }}
                    >
                      <div
                        className="w-full tbgm-mb-horse-bob"
                        style={{ animationDelay: `${p.bobDelay}s` }}
                      >
                        <img
                          src={p.src}
                          alt=""
                          draggable={false}
                          decoding="async"
                          className="w-full h-auto object-contain select-none"
                        />
                      </div>
                    </div>
                  ))}

                  {/* 2. TWISTING GOLDEN SPIRAL CENTER CAROUSEL POLE */}
                  <div
                    className="pointer-events-none absolute left-[46.6%] top-[46.2%] w-[6.8%] h-[15.2%] z-[12] rounded-full overflow-hidden opacity-75 mix-blend-screen"
                    aria-hidden="true"
                  >
                    <div
                      className="w-full h-[200%] tbgm-mb-pole-twist"
                      style={{
                        background:
                          'repeating-linear-gradient(-38deg, rgba(255,235,165,0) 0px, rgba(255,235,165,0) 5px, rgba(255,244,196,0.92) 8px, rgba(255,214,120,0.65) 11px, rgba(255,235,165,0) 14px)',
                      }}
                    />
                  </div>

                  {/* 3. HAMSTER + STARRY BOAT CAROUSEL BASE + REVOLVING HULL SHEEN */}
                  <div className="pointer-events-none absolute inset-0 z-[14] tbgm-mb-base-bob">
                    <img
                      src={WELCOME_ENTRY_ASSETS.musicboxBase}
                      alt="Hộp nhạc đu quay đổi màu không giới hạn"
                      draggable={false}
                      decoding="async"
                      className="w-full h-full object-contain select-none"
                    />
                    {/* Revolving golden sheen masked strictly to the lower purple boat */}
                    <div
                      className="absolute inset-0 overflow-hidden mix-blend-screen opacity-45"
                      style={{
                        WebkitMaskImage: `url(${WELCOME_ENTRY_ASSETS.musicboxBase})`,
                        maskImage: `url(${WELCOME_ENTRY_ASSETS.musicboxBase})`,
                        WebkitMaskSize: 'contain',
                        maskSize: 'contain',
                        WebkitMaskRepeat: 'no-repeat',
                        maskRepeat: 'no-repeat',
                        WebkitMaskPosition: 'center',
                        maskPosition: 'center',
                        clipPath: 'inset(68% 8% 2% 8%)',
                      }}
                      aria-hidden="true"
                    >
                      <div
                        className="w-[200%] h-full tbgm-mb-canopy-spin"
                        style={{
                          background:
                            'repeating-linear-gradient(100deg, transparent 0%, transparent 11%, rgba(255,246,204,0.75) 15%, rgba(255,255,255,0.9) 17%, transparent 21%, transparent 25%)',
                        }}
                      />
                    </div>
                  </div>

                  {/* 4. SIX ORBITING GOLDEN TURNTABLE RIM GEMS AROUND THE BOAT */}
                  {rimOrbs.map((idx) => (
                    <div
                      key={`mb-orb-${idx}`}
                      className="pointer-events-none absolute top-[73.5%] left-[43.5%] w-[13%] flex items-center justify-center tbgm-mb-rim-orbit"
                      style={{
                        animationDelay: `${-((idx / 6) * spinDur)}s`,
                      }}
                      aria-hidden="true"
                    >
                      <span
                        className="block w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full"
                        style={{
                          background:
                            idx % 2 === 0
                              ? 'radial-gradient(circle, #fffef4 0%, #fde68a 45%, rgba(253,224,71,0) 75%)'
                              : 'radial-gradient(circle, #ffffff 0%, #c4b5fd 48%, rgba(167,139,250,0) 75%)',
                        }}
                      />
                    </div>
                  ))}

                  {/* 5. REAL TURNING PURPLE & GOLD WIND-UP CRANK HANDLE */}
                  <div className="pointer-events-none absolute inset-0 z-[18] tbgm-mb-base-bob">
                    <img
                      src={WELCOME_ENTRY_ASSETS.musicboxCrank}
                      alt=""
                      draggable={false}
                      decoding="async"
                      className="absolute left-[80.2%] top-[76.5%] w-[17.4%] h-auto object-contain select-none tbgm-mb-crank-turn"
                      style={{
                        transformOrigin: '14% 48%',
                      }}
                    />
                  </div>

                  {/* 6. REVOLVING STRIPED CAROUSEL CANOPY ROOF & MARQUEE RIM (TOPMOST z-26) */}
                  <div className="pointer-events-none absolute inset-0 z-[26] tbgm-mb-canopy-rock">
                    <img
                      src={WELCOME_ENTRY_ASSETS.musicboxCanopy}
                      alt=""
                      draggable={false}
                      decoding="async"
                      className="w-full h-full object-contain select-none"
                    />
                    {/* Revolving tent-roof rib stripes masked strictly to canopy cone */}
                    <div
                      className="absolute inset-0 overflow-hidden mix-blend-screen opacity-55"
                      style={{
                        WebkitMaskImage: `url(${WELCOME_ENTRY_ASSETS.musicboxCanopy})`,
                        maskImage: `url(${WELCOME_ENTRY_ASSETS.musicboxCanopy})`,
                        WebkitMaskSize: 'contain',
                        maskSize: 'contain',
                        WebkitMaskRepeat: 'no-repeat',
                        maskRepeat: 'no-repeat',
                        WebkitMaskPosition: 'center',
                        maskPosition: 'center',
                        clipPath: 'polygon(10% 10%, 90% 10%, 90% 42%, 66% 42%, 65% 24%, 35% 24%, 34% 42%, 10% 42%)',
                      }}
                      aria-hidden="true"
                    >
                      <div
                        className="w-[200%] h-full tbgm-mb-canopy-spin"
                        style={{
                          background:
                            'repeating-linear-gradient(104deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 5.5%, rgba(244,238,255,0.85) 8%, rgba(255,255,255,0.95) 9.2%, rgba(255,255,255,0) 11.8%, rgba(255,255,255,0) 16.66%)',
                        }}
                      />
                    </div>
                    {/* Revolving golden fairground marquee bulbs along the music-note brim */}
                    <div
                      className="absolute inset-0 overflow-hidden mix-blend-screen opacity-80"
                      style={{
                        WebkitMaskImage: `url(${WELCOME_ENTRY_ASSETS.musicboxCanopy})`,
                        maskImage: `url(${WELCOME_ENTRY_ASSETS.musicboxCanopy})`,
                        WebkitMaskSize: 'contain',
                        maskSize: 'contain',
                        WebkitMaskRepeat: 'no-repeat',
                        maskRepeat: 'no-repeat',
                        WebkitMaskPosition: 'center',
                        maskPosition: 'center',
                        clipPath: 'inset(33% 10% 56% 10%)',
                      }}
                      aria-hidden="true"
                    >
                      <div
                        className="w-[200%] h-full tbgm-mb-canopy-spin"
                        style={{
                          background:
                            'repeating-linear-gradient(90deg, transparent 0%, transparent 4.8%, rgba(255,244,184,0.95) 6.2%, rgba(255,255,255,1) 6.8%, rgba(255,244,184,0.95) 7.4%, transparent 8.8%, transparent 12.5%)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })()}
          </button>
        </div>

        {/* Carousel Melody Whisper Card */}
        <div
          key={`mb-card-${musicBoxBurstKey}`}
          onClick={onEnterShop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEnterShop();
            }
          }}
          className="relative z-20 w-full max-w-[350px] rounded-2xl border px-4 py-2.5 text-center cursor-pointer transition-colors duration-500"
          style={{
            background: `linear-gradient(155deg, rgba(255,255,255,0.95) 0%, ${palette.softBgHex}f0 100%)`,
            borderColor: `${palette.primaryHex}66`,
            boxShadow: `0 10px 24px ${palette.primaryHex}2b`,
          }}
        >
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white transition-colors duration-700"
              style={{
                background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
              }}
            >
              🎠 {melody.title}
            </span>
          </div>
          <p
            style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
            className="text-[12.5px] sm:text-[13px] font-semibold leading-snug"
          >
            {melody.whisper}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
          <button
            type="button"
            onClick={handleWindMusicBox}
            className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95"
          >
            <Music className="w-3.5 h-3.5" style={{ color: palette.primaryHex }} />
            <span>Lên dây cót · Đổi màu</span>
          </button>
          <button
            type="button"
            onClick={(e) => handleToggleAutoColorForMode('musicbox', e)}
            className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
              activeAutoColorModes.musicbox
                ? 'text-white border-transparent'
                : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
            }`}
            style={
              activeAutoColorModes.musicbox
                ? {
                    background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
                  }
                : undefined
            }
          >
            <Sparkles className="w-3 h-3" />
            <span>Tự đổi màu: {activeAutoColorModes.musicbox ? 'Bật' : 'Tắt'}</span>
          </button>
          {onToggleAutoRandomWish && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoRandomWish();
              }}
              className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 ${
                autoRandomWish
                  ? 'bg-[#6d28d9] border-purple-500 text-white'
                  : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Tự đổi lời: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRollColor}
            className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95"
          >
            <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
            <span>Đổi màu</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 5: CHUÔNG GIÓ ĐỔI MÀU KHÔNG GIỚI HẠN + HIỆU ỨNG NGỌT NGÀO RANDOM
  // ---------------------------------------------------------------------------
  const chimeEffect = chimeEffectState.item;
  return (
    <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
      <div className="relative flex items-center justify-center pt-1 pb-1 w-full">
        {/* Lightweight Shifting Chromatic Halo Behind Wind Chime */}
        <div
          className="pointer-events-none absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full opacity-65 transition-colors duration-700"
          style={{
            background: `radial-gradient(circle, ${palette.primaryHex}6b 0%, ${palette.secondaryHex}2c 42%, transparent 70%)`,
          }}
          aria-hidden="true"
        />

        {/* Random Sweet Particle Effects Swirling Around the Wind Chime */}
        <div
          key={`chime-particles-${chimeBurstKey}`}
          className="pointer-events-none absolute inset-0 overflow-visible"
          aria-hidden="true"
        >
          {SWEET_PARTICLES.map((p) => {
            const sym = chimeEffect.symbols[p.symbolIdx % chimeEffect.symbols.length];
            const tint = palette.sandColors[p.id % palette.sandColors.length];
            return (
              <span
                key={p.id}
                className="absolute tbgm-sweet-drift select-none"
                style={{
                  left: `${p.leftPct}%`,
                  top: `${p.topPct}%`,
                  fontSize: `${p.sizePx}px`,
                  color: tint,
                  animationDelay: `${p.delaySec}s`,
                  animationDuration: `${p.durationSec}s`,
                }}
              >
                {sym}
              </span>
            );
          })}
        </div>

        {/* Swaying Transparent Wind Chime */}
        <button
          type="button"
          onClick={onEnterShop}
          aria-label="Chạm chuông gió đổi màu để ghé tiệm mua bánh"
          className={`relative z-10 cursor-pointer focus:outline-none transition-transform duration-500 ${
            knocking ? 'scale-95' : 'hover:scale-105'
          }`}
        >
          <img
            src={WELCOME_ENTRY_ASSETS.windchime}
            alt="Chuông gió đổi màu không giới hạn"
            draggable={false}
            decoding="async"
            className="w-[192px] sm:w-[224px] h-auto object-contain select-none tbgm-windchime-sway transition-[filter] ease-in-out"
            style={{
              filter: `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.18) drop-shadow(0 12px 22px ${palette.primaryHex}66)`,
              transitionDuration: `${filterTransitionMs}ms`,
            }}
          />
        </button>
      </div>

      {/* Active Random Sweet Effect Badge + Whisper */}
      <div
        key={`chime-card-${chimeBurstKey}`}
        onClick={onEnterShop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEnterShop();
          }
        }}
        className="relative z-20 w-full max-w-[350px] rounded-2xl border px-4 py-2.5 text-center cursor-pointer transition-colors duration-500"
        style={{
          background: `linear-gradient(155deg, rgba(255,255,255,0.95) 0%, ${palette.softBgHex}ee 100%)`,
          borderColor: `${palette.primaryHex}66`,
          boxShadow: `0 10px 24px ${palette.primaryHex}2b`,
        }}
      >
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white transition-colors duration-700"
            style={{
              background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
            }}
          >
            {chimeEffect.symbols[0]} {chimeEffect.name}
          </span>
        </div>
        <p
          style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
          className="text-[12.5px] sm:text-[13px] font-semibold leading-snug"
        >
          {chimeEffect.whisper}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
        <button
          type="button"
          onClick={handleRingWindChime}
          className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
        >
          <Wind className="w-3.5 h-3.5" style={{ color: palette.primaryHex }} />
          <span>Thổi gió · Hiệu ứng mới</span>
        </button>
        <button
          type="button"
          onClick={(e) => handleToggleAutoColorForMode('windchime', e)}
          className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
            activeAutoColorModes.windchime
              ? 'text-white border-transparent'
              : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
          }`}
          style={
            activeAutoColorModes.windchime
              ? {
                  background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
                }
              : undefined
          }
        >
          <Sparkles className="w-3 h-3" />
          <span>Tự đổi màu: {activeAutoColorModes.windchime ? 'Bật' : 'Tắt'}</span>
        </button>
        {onToggleAutoRandomWish && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleAutoRandomWish();
            }}
            className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
              autoRandomWish
                ? 'bg-[#6d28d9] border-purple-500 text-white'
                : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Tự đổi lời: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleRollColor}
          className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
        >
          <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
          <span>Đổi màu</span>
        </button>
      </div>
    </div>
  );
};
