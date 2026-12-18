import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Download,
  Edit3,
  ExternalLink,
  Film,
  GripHorizontal,
  Heart,
  Maximize2,
  Minimize2,
  Moon,
  Music,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RefreshCw,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Sun,
  Ticket,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { pushMoviesToCloud } from '../services/cloudCatalogSync';
import type { MusicGenre, MusicTrack } from '../types';
import { bakeryAudio, extractSafeYoutubeId, formatDateVi } from '../utils/helpers';
import { useSealAutoColors } from '../utils/sealAutoColor';
import {
  AUTO_COLOR_CHANGED_EVENT,
  AUTO_COLOR_SPEED_CHANGED_EVENT,
  type AutoColorEntryMode,
  clampAutoColorSpeedSec,
  type ConcreteEntryAnimationMode,
  createUnlimitedPaletteFromHue,
  DEFAULT_AUTO_COLOR_SPEED_SEC,
  DEFAULT_ENTRY_SPIRIT_NAME,
  FIVE_NEW_MODES,
  getLocalAutoColorPref,
  getLocalAutoColorSpeedPref,
  getSpiritMotionAnimClass,
  isValidEntryAnimationMode,
  isValidSpiritMotion,
  LOCAL_ENTRY_ANIMATION_STORAGE_KEY,
  LOCAL_ENTRY_SPIRIT_MOTION_KEY,
  LOCAL_ENTRY_SPIRIT_NAME_KEY,
  paletteFromHex,
  resolveConcreteEntryMode,
  sanitizeSpiritName,
  type SpiritMotionStyle,
  WELCOME_ENTRY_ASSETS,
  type WelcomeEntryAnimationMode,
} from '../data/welcomeEntryAnimationsData';
import { resolveKuromiSafeAvatar } from './KuromiFaceLogo';
import { SweetMiniMusicBar } from './SweetMiniMusicBar';
import {
  SWEET_MINI_STARTED_EVENT,
  sweetMiniPlayer,
  useSweetMiniPlayer,
} from '../services/sweetMiniPlayer';
import {
  findAdoptedSpiritBySpecies,
  getSpiritProfile,
  hasAdoptedSpiritSpecies,
  MAX_SPIRITS,
  SPIRIT_SPECIES_CATALOG,
  type SpiritCatalogEntry,
  type SpiritCategory,
  type SpiritRarity,
} from '../data/spiritCatalog';
import {
  getSpiritEmotionInfo,
  readSpiritJournal,
  recordSpiritJournalEvent,
  type PersistedSpiritJournal,
  type SpiritJournalActionType,
} from '../data/spiritJournalData';

const SpiritGachaView = lazy(() =>
  import('../pages/entertainment/SpiritGachaView').then((m) => ({
    default: m.SpiritGachaView,
  }))
);

const RARITY_STYLES: Record<SpiritRarity, string> = {
  Thường:
    'border-sky-200 bg-sky-50/90 tbgm-permanent-black dark:border-sky-800 dark:bg-sky-950/60',
  Hiếm:
    'border-indigo-200 bg-indigo-50/90 tbgm-permanent-black dark:border-indigo-800 dark:bg-indigo-950/60',
  'Sử Thi':
    'border-violet-300 bg-violet-50/90 tbgm-permanent-black dark:border-violet-700 dark:bg-violet-950/60',
  'Huyền Thoại':
    'border-amber-300 bg-amber-50/95 tbgm-permanent-black dark:border-amber-600 dark:bg-amber-950/60',
};

const CATALOG_CATEGORIES: Array<'Tất cả' | SpiritCategory> = [
  'Tất cả',
  'Thú Rừng & Thảo Nguyên',
  'Đại Dương & Sông Suối',
  'Bầu Trời & Cánh Chim',
  'Côn Trùng & Kỳ Bí',
];

const CINEMA_SWEET_PARTICLES = [
  { id: 'cp-1', emoji: '🍿', left: '4%', delay: '0s', duration: '4.6s' },
  { id: 'cp-2', emoji: '✨', left: '14%', delay: '1.1s', duration: '5.2s' },
  { id: 'cp-3', emoji: '💜', left: '84%', delay: '0.6s', duration: '4.9s' },
  { id: 'cp-4', emoji: '⭐', left: '92%', delay: '2.0s', duration: '5.4s' },
  { id: 'cp-5', emoji: '🍬', left: '8%', delay: '2.7s', duration: '5.0s' },
  { id: 'cp-6', emoji: '🎀', left: '88%', delay: '3.2s', duration: '4.7s' },
];

const CINEMA_MARQUEE_BULBS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const MUSIC_GENRE_OPTIONS: Array<{ value: MusicGenre; emoji: string }> = [
  { value: 'Nhạc Việt', emoji: '🇻🇳' },
  { value: 'Nhạc Trung', emoji: '🏮' },
  { value: 'Nhạc Hàn', emoji: '🇰🇷' },
  { value: 'Nhạc Nhật', emoji: '🌸' },
  { value: 'Nhạc Âu Mỹ', emoji: '🎸' },
  { value: 'Other Music', emoji: '✨' },
];

type MusicGenreTab = 'Tất cả' | 'Yêu thích' | MusicGenre;

const MUSIC_GENRE_TABS: Array<{ id: MusicGenreTab; label: string; emoji: string }> = [
  { id: 'Tất cả', label: 'Tất cả', emoji: '🎵' },
  { id: 'Yêu thích', label: 'Yêu thích', emoji: '❤️' },
  { id: 'Nhạc Việt', label: 'Nhạc Việt', emoji: '🇻🇳' },
  { id: 'Nhạc Trung', label: 'Nhạc Trung', emoji: '🏮' },
  { id: 'Nhạc Hàn', label: 'Nhạc Hàn', emoji: '🇰🇷' },
  { id: 'Nhạc Nhật', label: 'Nhạc Nhật', emoji: '🌸' },
  { id: 'Nhạc Âu Mỹ', label: 'Nhạc Âu Mỹ', emoji: '🎸' },
  { id: 'Other Music', label: 'Other Music', emoji: '✨' },
];

interface FloatingSealOrbProps {
  animationsEnabled: boolean;
  ringColorHex?: string;
  autoRandomColor?: boolean;
  entryAnimation?: WelcomeEntryAnimationMode;
  entryAutoColorEnvelope?: boolean;
  entryAutoColorHourglass?: boolean;
  entryAutoColorWindchime?: boolean;
  entryAutoColorMusicbox?: boolean;
  entryAutoColorSpeedEnvelope?: number;
  entryAutoColorSpeedHourglass?: number;
  entryAutoColorSpeedWindchime?: number;
  entrySpiritName?: string;
  entrySpiritMotion?: SpiritMotionStyle;
  activeUserAccount?: { displayName: string; avatarUrl?: string } | null;
  onOpen: () => void;
}

const ENTRY_ORB_META: Record<
  Exclude<ConcreteEntryAnimationMode, 'seal'>,
  { src: string; label: string; animClass: string; imgScaleClass: string }
> = {
  envelope: {
    src: WELCOME_ENTRY_ASSETS.envelope,
    label: 'Phong Thư Phép Thuật',
    animClass: 'tbgm-float-gentle',
    imgScaleClass: 'w-14 h-14 sm:w-16 sm:h-16',
  },
  spirit: {
    src: WELCOME_ENTRY_ASSETS.spirit,
    label: 'Linh Thú Ban Điều Ước',
    animClass: 'tbgm-float-gentle',
    imgScaleClass: 'w-15 h-15 sm:w-[68px] sm:h-[68px]',
  },
  hourglass: {
    src: WELCOME_ENTRY_ASSETS.hourglass,
    label: 'Đồng Hồ Cát Ngân Hà',
    animClass: 'tbgm-float-gentle',
    imgScaleClass: 'w-15 h-15 sm:w-[68px] sm:h-[68px]',
  },
  windchime: {
    src: WELCOME_ENTRY_ASSETS.windchime,
    label: 'Chuông Gió Đổi Màu',
    animClass: 'tbgm-windchime-sway',
    imgScaleClass: 'w-15 h-15 sm:w-[68px] sm:h-[68px]',
  },
  musicbox: {
    src: WELCOME_ENTRY_ASSETS.musicbox,
    label: 'Hộp Nhạc Đu Quay',
    animClass: 'tbgm-carousel-waltz',
    imgScaleClass: 'w-15 h-15 sm:w-[68px] sm:h-[68px]',
  },
};

const FloatingSealOrb: React.FC<FloatingSealOrbProps> = React.memo(
  ({
    animationsEnabled,
    ringColorHex,
    autoRandomColor,
    entryAnimation,
    entryAutoColorEnvelope,
    entryAutoColorHourglass,
    entryAutoColorWindchime,
    entryAutoColorMusicbox,
    entryAutoColorSpeedEnvelope,
    entryAutoColorSpeedHourglass,
    entryAutoColorSpeedWindchime,
    entrySpiritName,
    entrySpiritMotion,
    activeUserAccount,
    onOpen,
  }) => {
    const [localPref, setLocalPref] = useState<WelcomeEntryAnimationMode>(() => {
      if (isValidEntryAnimationMode(entryAnimation)) return entryAnimation;
      try {
        const saved = window.localStorage.getItem(LOCAL_ENTRY_ANIMATION_STORAGE_KEY);
        if (isValidEntryAnimationMode(saved)) return saved;
      } catch {
        // Ignore storage errors
      }
      return 'envelope';
    });

    useEffect(() => {
      if (isValidEntryAnimationMode(entryAnimation)) {
        setLocalPref(entryAnimation);
      }
    }, [entryAnimation]);

    useEffect(() => {
      const syncFromEvent = () => {
        try {
          const saved = window.localStorage.getItem(LOCAL_ENTRY_ANIMATION_STORAGE_KEY);
          if (isValidEntryAnimationMode(saved)) setLocalPref(saved);
        } catch {
          // Ignore
        }
      };
      window.addEventListener('tbgm-entry-animation-changed', syncFromEvent);
      return () => window.removeEventListener('tbgm-entry-animation-changed', syncFromEvent);
    }, []);

    const effectiveSelection: WelcomeEntryAnimationMode = isValidEntryAnimationMode(entryAnimation)
      ? entryAnimation
      : localPref;

    const [concreteMode, setConcreteMode] = useState<ConcreteEntryAnimationMode>(() =>
      resolveConcreteEntryMode(effectiveSelection)
    );

    useEffect(() => {
      setConcreteMode(resolveConcreteEntryMode(effectiveSelection));
    }, [effectiveSelection]);

    const autoEnabled = autoRandomColor !== false;
    const autoColors = useSealAutoColors(autoEnabled && concreteMode === 'seal');
    const activeHex = (autoEnabled ? autoColors?.ringHex : ringColorHex) || '';

    // When user selects 'random' mode, periodically rotate the bottom-right emblem across all 5 transparent artworks
    useEffect(() => {
      if (effectiveSelection !== 'random') return;
      const id = window.setInterval(() => {
        if (
          typeof document !== 'undefined' &&
          (document.visibilityState === 'hidden' ||
            document.documentElement.classList.contains('tbgm-is-scrolling'))
        ) {
          return;
        }
        setConcreteMode((prev) => {
          const pool = FIVE_NEW_MODES.filter((m) => m !== prev);
          return pool[Math.floor(Math.random() * pool.length)] || 'envelope';
        });
      }, 7000);
      return () => window.clearInterval(id);
    }, [effectiveSelection]);

    const [localAutoColorModes, setLocalAutoColorModes] = useState<
      Record<AutoColorEntryMode, boolean>
    >(() => ({
      envelope:
        typeof entryAutoColorEnvelope === 'boolean'
          ? entryAutoColorEnvelope
          : getLocalAutoColorPref('envelope'),
      hourglass:
        typeof entryAutoColorHourglass === 'boolean'
          ? entryAutoColorHourglass
          : getLocalAutoColorPref('hourglass'),
      windchime:
        typeof entryAutoColorWindchime === 'boolean'
          ? entryAutoColorWindchime
          : getLocalAutoColorPref('windchime'),
      musicbox:
        typeof entryAutoColorMusicbox === 'boolean'
          ? entryAutoColorMusicbox
          : getLocalAutoColorPref('musicbox'),
    }));

    useEffect(() => {
      const syncAutoColor = () => {
        setLocalAutoColorModes({
          envelope: getLocalAutoColorPref('envelope'),
          hourglass: getLocalAutoColorPref('hourglass'),
          windchime: getLocalAutoColorPref('windchime'),
          musicbox: getLocalAutoColorPref('musicbox'),
        });
      };
      window.addEventListener(AUTO_COLOR_CHANGED_EVENT, syncAutoColor);
      window.addEventListener('tbgm-musicbox-auto-color-changed', syncAutoColor);
      window.addEventListener('storage', syncAutoColor);
      return () => {
        window.removeEventListener(AUTO_COLOR_CHANGED_EVENT, syncAutoColor);
        window.removeEventListener('tbgm-musicbox-auto-color-changed', syncAutoColor);
        window.removeEventListener('storage', syncAutoColor);
      };
    }, []);

    const activeCornerAutoColor: Record<AutoColorEntryMode, boolean> = {
      envelope:
        typeof entryAutoColorEnvelope === 'boolean'
          ? entryAutoColorEnvelope
          : localAutoColorModes.envelope,
      hourglass:
        typeof entryAutoColorHourglass === 'boolean'
          ? entryAutoColorHourglass
          : localAutoColorModes.hourglass,
      windchime:
        typeof entryAutoColorWindchime === 'boolean'
          ? entryAutoColorWindchime
          : localAutoColorModes.windchime,
      musicbox:
        typeof entryAutoColorMusicbox === 'boolean'
          ? entryAutoColorMusicbox
          : localAutoColorModes.musicbox,
    };

    const isCornerAutoColorMode =
      concreteMode === 'envelope' ||
      concreteMode === 'hourglass' ||
      concreteMode === 'windchime' ||
      concreteMode === 'musicbox';
    const cornerAutoHueActive =
      isCornerAutoColorMode && activeCornerAutoColor[concreteMode];

    const [localCornerAutoColorSpeeds, setLocalCornerAutoColorSpeeds] = useState<
      Record<AutoColorEntryMode, number>
    >(() => ({
      envelope:
        typeof entryAutoColorSpeedEnvelope === 'number'
          ? clampAutoColorSpeedSec(entryAutoColorSpeedEnvelope)
          : getLocalAutoColorSpeedPref('envelope'),
      hourglass:
        typeof entryAutoColorSpeedHourglass === 'number'
          ? clampAutoColorSpeedSec(entryAutoColorSpeedHourglass)
          : getLocalAutoColorSpeedPref('hourglass'),
      windchime:
        typeof entryAutoColorSpeedWindchime === 'number'
          ? clampAutoColorSpeedSec(entryAutoColorSpeedWindchime)
          : getLocalAutoColorSpeedPref('windchime'),
      musicbox: getLocalAutoColorSpeedPref('musicbox'),
    }));

    useEffect(() => {
      const syncSpeeds = () => {
        setLocalCornerAutoColorSpeeds({
          envelope: getLocalAutoColorSpeedPref('envelope'),
          hourglass: getLocalAutoColorSpeedPref('hourglass'),
          windchime: getLocalAutoColorSpeedPref('windchime'),
          musicbox: getLocalAutoColorSpeedPref('musicbox'),
        });
      };
      window.addEventListener(AUTO_COLOR_SPEED_CHANGED_EVENT, syncSpeeds);
      window.addEventListener('storage', syncSpeeds);
      return () => {
        window.removeEventListener(AUTO_COLOR_SPEED_CHANGED_EVENT, syncSpeeds);
        window.removeEventListener('storage', syncSpeeds);
      };
    }, []);

    const activeCornerSpeedSec = isCornerAutoColorMode
      ? clampAutoColorSpeedSec(
          concreteMode === 'envelope' && typeof entryAutoColorSpeedEnvelope === 'number'
            ? entryAutoColorSpeedEnvelope
            : concreteMode === 'hourglass' && typeof entryAutoColorSpeedHourglass === 'number'
              ? entryAutoColorSpeedHourglass
              : concreteMode === 'windchime' && typeof entryAutoColorSpeedWindchime === 'number'
                ? entryAutoColorSpeedWindchime
                : localCornerAutoColorSpeeds[concreteMode]
        )
      : DEFAULT_AUTO_COLOR_SPEED_SEC;
    const cornerIntervalMs = Math.round(activeCornerSpeedSec * 1000);
    const cornerTransitionMs = Math.min(1000, Math.max(240, Math.round(cornerIntervalMs * 0.45)));

    const [cornerHueSeed, setCornerHueSeed] = useState<{
      hue: number;
      sat: number;
      light: number;
    }>(() => ({
      hue: Math.floor(Math.random() * 360),
      sat: 76,
      light: 56,
    }));

    useEffect(() => {
      if (!cornerAutoHueActive) return;
      const id = window.setInterval(() => {
        if (
          typeof document !== 'undefined' &&
          (document.visibilityState === 'hidden' ||
            document.documentElement.classList.contains('tbgm-is-scrolling'))
        ) {
          return;
        }
        setCornerHueSeed((prev) => ({
          hue: (prev.hue + 48 + Math.floor(Math.random() * 264)) % 360,
          sat: 70 + Math.floor(Math.random() * 24),
          light: 52 + Math.floor(Math.random() * 12),
        }));
      }, cornerIntervalMs);
      return () => window.clearInterval(id);
    }, [cornerAutoHueActive, concreteMode, cornerIntervalMs]);

    const [localSpiritName, setLocalSpiritName] = useState<string>(() => {
      if (typeof entrySpiritName === 'string' && entrySpiritName.trim()) {
        return sanitizeSpiritName(entrySpiritName);
      }
      try {
        const saved = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_NAME_KEY);
        if (saved && saved.trim()) return sanitizeSpiritName(saved);
      } catch {
        // Ignore
      }
      return DEFAULT_ENTRY_SPIRIT_NAME;
    });

    const [localSpiritMotion, setLocalSpiritMotion] = useState<SpiritMotionStyle>(() => {
      if (isValidSpiritMotion(entrySpiritMotion)) return entrySpiritMotion;
      try {
        const saved = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_MOTION_KEY);
        if (isValidSpiritMotion(saved)) return saved;
      } catch {
        // Ignore
      }
      return 'float';
    });

    useEffect(() => {
      if (typeof entrySpiritName === 'string' && entrySpiritName.trim()) {
        setLocalSpiritName(sanitizeSpiritName(entrySpiritName));
      }
    }, [entrySpiritName]);

    useEffect(() => {
      if (isValidSpiritMotion(entrySpiritMotion)) {
        setLocalSpiritMotion(entrySpiritMotion);
      }
    }, [entrySpiritMotion]);

    useEffect(() => {
      const syncSpirit = () => {
        try {
          const savedName = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_NAME_KEY);
          if (savedName && savedName.trim()) setLocalSpiritName(sanitizeSpiritName(savedName));
          const savedMotion = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_MOTION_KEY);
          if (isValidSpiritMotion(savedMotion)) setLocalSpiritMotion(savedMotion);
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

    const activeSpiritName = sanitizeSpiritName(entrySpiritName || localSpiritName);
    const activeSpiritMotion: SpiritMotionStyle = isValidSpiritMotion(entrySpiritMotion)
      ? entrySpiritMotion
      : localSpiritMotion;

    const orbPalette = useMemo(() => {
      if (cornerAutoHueActive) {
        return createUnlimitedPaletteFromHue(
          cornerHueSeed.hue,
          concreteMode,
          cornerHueSeed.sat,
          cornerHueSeed.light
        );
      }
      return paletteFromHex(activeHex || undefined, concreteMode);
    }, [activeHex, concreteMode, cornerAutoHueActive, cornerHueSeed]);

    // Render transparent unlimited-color artwork emblem for the 5 new entry animations
    if (concreteMode !== 'seal') {
      const meta = ENTRY_ORB_META[concreteMode];
      const displayLabel =
        concreteMode === 'spirit' ? `Linh Thú ${activeSpiritName}` : meta.label;
      const animClass =
        concreteMode === 'spirit'
          ? getSpiritMotionAnimClass(activeSpiritMotion)
          : meta.animClass;
      return (
        <div className="fixed bottom-3 right-3 z-40 flex items-center tbgm-seal-touch-lock">
          <button
            type="button"
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
            onClick={onOpen}
            className="group relative tbgm-seal-touch-lock inline-flex items-center justify-center w-16 h-16 sm:w-[74px] sm:h-[74px] bg-transparent border-0 cursor-pointer overflow-visible transition-transform duration-300 hover:scale-110 active:scale-95 focus:outline-none"
            aria-label={
              activeUserAccount
                ? `${displayLabel} · ${activeUserAccount.displayName} — chạm để ghé tiệm mua bánh`
                : `${displayLabel} — chạm để ghé tiệm mua bánh`
            }
            title={
              activeUserAccount
                ? `${activeUserAccount.displayName} · ${displayLabel}`
                : `${displayLabel} · Ghé tiệm mua bánh`
            }
          >
            {/* Lightweight GPU Radial Ambient Halo (zero blur filter cost) */}
            <span
              className="pointer-events-none absolute -inset-1 rounded-full opacity-60 transition-colors duration-700"
              style={{
                background: `radial-gradient(circle, ${orbPalette.primaryHex}88 0%, ${orbPalette.secondaryHex}30 48%, transparent 72%)`,
              }}
              aria-hidden="true"
            />
            {/* Tiny Orbiting Twinkle Stars */}
            <span
              className={`pointer-events-none absolute -top-0.5 right-0.5 text-[11px] leading-none transition-colors duration-700 ${
                animationsEnabled ? 'tbgm-sweet-twinkle' : ''
              }`}
              style={{ color: orbPalette.primaryHex }}
              aria-hidden="true"
            >
              ✦
            </span>
            <span
              className={`pointer-events-none absolute bottom-0.5 left-0 text-[10px] leading-none transition-colors duration-700 ${
                animationsEnabled ? 'tbgm-sweet-twinkle' : ''
              }`}
              style={{ color: orbPalette.secondaryHex, animationDelay: '0.7s' }}
              aria-hidden="true"
            >
              ✧
            </span>
            {/* Transparent Cutout Emblem Synchronized to Selected Animation & Unlimited Color */}
            <img
              src={meta.src}
              alt={displayLabel}
              draggable={false}
              decoding="async"
              className={`relative z-10 object-contain select-none transition-[filter] ease-in-out ${
                meta.imgScaleClass
              } ${animationsEnabled ? animClass : ''}`}
              style={{
                filter: `hue-rotate(${orbPalette.hueShiftDeg}deg) saturate(1.18) drop-shadow(0 5px 12px ${orbPalette.primaryHex}77)`,
                transitionDuration: `${cornerTransitionMs}ms`,
              }}
            />
          </button>
        </div>
      );
    }

    // Classic Kuromi Seal Orb when 'seal' mode is selected
    return (
      <div className="fixed bottom-3 right-3 z-40 flex items-center tbgm-seal-touch-lock">
        <button
          type="button"
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          onClick={onOpen}
          style={
            activeHex
              ? {
                  borderColor: activeHex,
                  boxShadow: `0 8px 24px ${activeHex}66`,
                }
              : undefined
          }
          className={`group relative tbgm-seal-touch-lock inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-pink-200/85 bg-transparent shadow-[0_8px_24px_rgba(244,114,182,0.34)] hover:border-white transition-colors duration-700 cursor-pointer overflow-visible ${
            animationsEnabled ? 'animate-tbgm-seal-orb-bob' : ''
          }`}
          aria-label={
            activeUserAccount
              ? `Tài khoản ${activeUserAccount.displayName} — chạm để mở Con Dấu`
              : 'Con dấu Ghé tiệm mua bánh — chạm để mở'
          }
          title={
            activeUserAccount
              ? `${activeUserAccount.displayName} · Ghé tiệm mua bánh`
              : 'Ghé tiệm mua bánh'
          }
        >
          {/* Slowly Rotating Dashed Magic Orbit Ring */}
          <span
            className={`pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-purple-300/80 transition-colors duration-700 ${
              animationsEnabled ? 'animate-tbgm-seal-idle-orbit' : ''
            }`}
            style={activeHex ? { borderColor: activeHex } : undefined}
            aria-hidden="true"
          >
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-[9px] leading-none text-amber-300 drop-shadow-xs">
              ✦
            </span>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] leading-none text-sky-300 drop-shadow-xs">
              ✦
            </span>
          </span>

          {/* Translucent Clipped Background Layer Inside Outer Circle */}
          <span
            className="pointer-events-none absolute inset-0 rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <span
              className="absolute inset-0 bg-cover bg-no-repeat opacity-80"
              style={{
                backgroundImage: `url('/assets/aistudio/33afe79fa8eddff43ec9d94aaf9b9f75_7ba860a2.jpg')`,
                backgroundPosition: 'center 34%',
              }}
            />
            <span className="absolute inset-0 bg-white/15 ring-1 ring-inset ring-white/55" />
          </span>

          <span className="pointer-events-none relative z-10 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-white/95 shadow-[0_3px_12px_rgba(124,90,178,0.4)] overflow-hidden bg-purple-100">
            <img
              src={resolveKuromiSafeAvatar(activeUserAccount?.avatarUrl)}
              alt={activeUserAccount?.displayName || 'Kuromi Con Dấu'}
              draggable={false}
              decoding="async"
              className="w-full h-full object-cover object-[50%_58%] scale-[1.45] brightness-105 select-none"
            />
          </span>
        </button>
      </div>
    );
  }
);

const VALID_GENRE_SET = new Set<string>(MUSIC_GENRE_OPTIONS.map((g) => g.value));

function resolveTrackGenre(track: MusicTrack): MusicGenre {
  if (track.genre && VALID_GENRE_SET.has(track.genre)) {
    return track.genre;
  }
  const combined = `${track.title} ${track.artist} ${track.playlist}`.toLowerCase();

  // Preset ambient musicbox tracks default to Other Music
  if (track.isPreset || ['track-1', 'track-2', 'track-3', 'track-4'].includes(track.id)) {
    return 'Other Music';
  }
  if (/[\uAC00-\uD7AF\u1100-\u11FF]/.test(combined) || /\b(kpop|k-pop|nhạc hàn|korean|ost hàn|bts|blackpink|aespa|newjeans|twice|exo|iu|seventeen|ive|le sserafim)\b/i.test(combined)) {
    return 'Nhạc Hàn';
  }
  if (/[\u3040-\u30FF]/.test(combined) || /\b(jpop|j-pop|nhạc nhật|anime|ghibli|japanese|yoasobi|kenshi|radwimps|lisa)\b/i.test(combined)) {
    return 'Nhạc Nhật';
  }
  if (/[\u4E00-\u9FFF]/.test(combined) || /(cpop|c-pop|nhạc trung|nhạc hoa|douyin|cổ phong|ost trung|chinese|hoa ngữ|luân tang|thôi tử cách|quẻ bói|gặp người đúng lúc)/i.test(combined)) {
    return 'Nhạc Trung';
  }
  if (/\b(us-uk|usuk|âu mỹ|english|billboard|taylor swift|ariana|billie eilish|ed sheeran|bruno mars|lana del rey|the weeknd)\b/i.test(combined)) {
    return 'Nhạc Âu Mỹ';
  }
  if (/(vpop|v-pop|nhạc việt|việt nam)/i.test(combined)) {
    return 'Nhạc Việt';
  }
  return 'Other Music';
}

export const FloatingBubbles: React.FC = React.memo(() => {
  const {
    entertainment,
    settings,
    updateEntertainment,
    rewardActivity,
    pushToast,
    interactWithSpirit,
    adoptSpirit,
    isAdmin,
    currentTrackId,
    isPlayingMusic,
    sealBgmActive,
    autoPlayMusic,
    setAutoPlayMusic,
    musicShuffleEnabled,
    setMusicShuffleEnabled,
    musicAutoScheduleEnabled,
    setMusicAutoScheduleEnabled,
    musicOffTime,
    setMusicOffTime,
    musicSleepUntilTs,
    setMusicSleepUntil6am,
    isMusicQuietWindow,
    musicAwaitingInteraction,
    musicVolume,
    setMusicVolume,
    playTrack,
    togglePlayMusic,
    nextTrack,
    prevTrack,
    toggleFavoriteTrack,
    refreshSharedMusicTracks,
    addAdminMusicTrack,
    deleteAdminMusicTrack,
    deleteAllPresetMusicTracks,
    activeUserAccount,
    setUserAccountModalOpen,
    isCloudOwner,
    cloudSyncBusy,
    lastCloudSyncError,
    connectCloudSync,
    syncOwnerNow,
    isSyncingOwner,
    exportBackupJson,
    importBackupJson,
  } = useBakery();

  const sweetMini = useSweetMiniPlayer();
  const prevIsPlayingMusicRef = useRef(isPlayingMusic);

  // Keep main Máy Nghe Nhạc and Sweet Mini Player mutually exclusive without race conditions
  useEffect(() => {
    const startedMain = !prevIsPlayingMusicRef.current && isPlayingMusic;
    prevIsPlayingMusicRef.current = isPlayingMusic;
    if (startedMain && sweetMiniPlayer.getState().isPlaying) {
      sweetMiniPlayer.pause();
    }
  }, [isPlayingMusic]);

  useEffect(() => {
    const onSweetMiniStarted = () => {
      if (isPlayingMusic) {
        togglePlayMusic();
      }
    };
    window.addEventListener(SWEET_MINI_STARTED_EVENT, onSweetMiniStarted);
    return () => window.removeEventListener(SWEET_MINI_STARTED_EVENT, onSweetMiniStarted);
  }, [isPlayingMusic, togglePlayMusic]);

  const [musicOpen, setMusicOpen] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    if (!musicOpen || !musicSleepUntilTs || musicSleepUntilTs <= Date.now()) return;
    setNowTick(Date.now());
    const id = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [musicOpen, musicSleepUntilTs]);

  const isMusicSleepingUntil6am = musicSleepUntilTs > nowTick;
  const sleepRemainingLabel = useMemo(() => {
    if (!isMusicSleepingUntil6am) return '';
    const diffMins = Math.max(1, Math.ceil((musicSleepUntilTs - nowTick) / 60_000));
    const hrs = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return hrs > 0 ? `còn ${hrs}g ${mins}p` : `còn ${mins} phút`;
  }, [isMusicSleepingUntil6am, musicSleepUntilTs, nowTick]);

  const offTimeStr = `${String(musicOffTime.hour).padStart(2, '0')}:${String(
    musicOffTime.minute
  ).padStart(2, '0')}`;

  // Permanently locked Con Dấu corner widget (fixed at bottom-right corner, never draggable)
  const handleOpenSealModal = () => {
    void bakeryAudio.unlock();
    setUserAccountModalOpen(true);
  };

  const [spiritOpen, setSpiritOpen] = useState(false);
  const [spiritPopupTab, setSpiritPopupTab] = useState<'care' | 'gacha'>('care');
  const [handbookOpen, setHandbookOpen] = useState(false);
  const [handbookTab, setHandbookTab] = useState<'sanctuary' | 'gacha'>('sanctuary');
  const [sanctuarySubTab, setSanctuarySubTab] = useState<'stats' | 'owned' | 'catalog'>('stats');
  const [showPopupProfile, setShowPopupProfile] = useState(false);
  const [showPopupJournal, setShowPopupJournal] = useState(true);
  const [spiritJournal, setSpiritJournal] = useState<PersistedSpiritJournal>(() =>
    readSpiritJournal()
  );
  const [spiritReaction, setSpiritReaction] = useState<{ key: number; emoji: string } | null>(null);
  const spiritReactionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spiritReactionTimerRef.current) {
        window.clearTimeout(spiritReactionTimerRef.current);
      }
    };
  }, []);

  const logSpiritEvent = useCallback(
    (
      spirit: (typeof entertainment.spirits)[number] | undefined,
      actionType: SpiritJournalActionType,
      actionLabel: string
    ) => {
      if (!spirit) return;
      setSpiritJournal((prev) =>
        recordSpiritJournalEvent(prev, {
          spirit,
          actionType,
          actionLabel,
          isInGarden: entertainment.gardenSpiritId === spirit.id,
        })
      );
    },
    [entertainment.gardenSpiritId]
  );

  const triggerSpiritInteraction = useCallback(
    (
      spiritId: string,
      action: 'feed' | 'care' | 'train' | 'play' | 'favorite',
      reactionEmoji: string
    ) => {
      interactWithSpirit(spiritId, action);
      const targetSpirit = entertainment.spirits.find((sp) => sp.id === spiritId);
      const labels: Record<'feed' | 'care' | 'train' | 'play' | 'favorite', string> = {
        feed: 'Cho ăn bánh ngọt 🍰',
        care: 'Chăm sóc âu yếm 💕',
        train: 'Huấn luyện kỹ năng ✨',
        play: 'Vui chơi cùng bé 🎀',
        favorite: 'Thả tim yêu thích 💖',
      };
      if (targetSpirit && action !== 'favorite') {
        logSpiritEvent(targetSpirit, action, labels[action]);
      }
      setSpiritReaction({ key: Date.now(), emoji: reactionEmoji });
      if (spiritReactionTimerRef.current) {
        window.clearTimeout(spiritReactionTimerRef.current);
      }
      spiritReactionTimerRef.current = window.setTimeout(() => {
        setSpiritReaction(null);
      }, 740);
    },
    [interactWithSpirit, entertainment.spirits, logSpiritEvent]
  );
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [cinemaExpanded, setCinemaExpanded] = useState(false);
  const [cinemaWindowMode, setCinemaWindowMode] = useState(false);
  const [cinemaWinCompact, setCinemaWinCompact] = useState(false);
  const [cinemaWinPos, setCinemaWinPos] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingCinemaWin, setIsDraggingCinemaWin] = useState(false);
  const [cinemaSweetFx, setCinemaSweetFx] = useState(true);
  const [cinemaLightsDimmed, setCinemaLightsDimmed] = useState(false);
  const [cinemaPlayingActive, setCinemaPlayingActive] = useState(false);
  const [cinemaCurtainKey, setCinemaCurtainKey] = useState(0);
  const [cinemaTab, setCinemaTab] = useState<'all' | 'favorites'>('all');
  const [activeMovieId, setActiveMovieId] = useState<string | null>(null);
  const [showAddMiniMovie, setShowAddMiniMovie] = useState(false);
  const [editingMiniMovieId, setEditingMiniMovieId] = useState<string | null>(null);
  const [miniMovieTitle, setMiniMovieTitle] = useState('');
  const [miniMovieYt, setMiniMovieYt] = useState('');
  const [miniMovieDesc, setMiniMovieDesc] = useState('');

  const cinemaPipWindowRef = useRef<Window | null>(null);
  const cinemaDragStartRef = useRef<{ dx: number; dy: number } | null>(null);
  const cinemaIframeHoverRef = useRef(false);

  const cinemaMovies = entertainment.movies;
  const favoriteMovieIds = useMemo(
    () => entertainment.favoriteMovieIds ?? [],
    [entertainment.favoriteMovieIds]
  );
  const favoriteMovieSet = useMemo(() => new Set(favoriteMovieIds), [favoriteMovieIds]);
  const favoriteMovies = useMemo(
    () => cinemaMovies.filter((m) => favoriteMovieSet.has(m.id)),
    [cinemaMovies, favoriteMovieSet]
  );
  const displayedCinemaMovies = cinemaTab === 'favorites' ? favoriteMovies : cinemaMovies;

  const activeMovie = useMemo(
    () => cinemaMovies.find((m) => m.id === activeMovieId) ?? cinemaMovies[0] ?? null,
    [cinemaMovies, activeMovieId]
  );
  const activeMovieIndex = activeMovie
    ? cinemaMovies.findIndex((m) => m.id === activeMovie.id)
    : -1;
  const isActiveMovieFavorited = activeMovie ? favoriteMovieSet.has(activeMovie.id) : false;

  const clampCinemaWinPos = useCallback((x: number, y: number, compact: boolean) => {
    if (typeof window === 'undefined') return { x, y };
    const winW = Math.min(compact ? 300 : 410, window.innerWidth - 16);
    const maxX = Math.max(8, window.innerWidth - winW - 8);
    const maxY = Math.max(8, window.innerHeight - 120);
    return {
      x: Math.min(Math.max(8, x), maxX),
      y: Math.min(Math.max(8, y), maxY),
    };
  }, []);

  const openCinemaWindowMode = useCallback(() => {
    setCinemaWinPos((prev) => {
      if (prev) return clampCinemaWinPos(prev.x, prev.y, cinemaWinCompact);
      if (typeof window === 'undefined') return { x: 16, y: 80 };
      const winW = Math.min(cinemaWinCompact ? 300 : 410, window.innerWidth - 16);
      return clampCinemaWinPos(
        window.innerWidth - winW - 16,
        Math.max(76, window.innerHeight - 340),
        cinemaWinCompact
      );
    });
    setCinemaWindowMode(true);
    setCinemaOpen(false);
  }, [cinemaWinCompact, clampCinemaWinPos]);

  useEffect(() => {
    if (!cinemaWindowMode) return;
    const handleResize = () => {
      setCinemaWinPos((prev) =>
        prev ? clampCinemaWinPos(prev.x, prev.y, cinemaWinCompact) : prev
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [cinemaWindowMode, cinemaWinCompact, clampCinemaWinPos]);

  useEffect(() => {
    if (!isDraggingCinemaWin) return;
    const handlePointerMove = (e: PointerEvent) => {
      const offset = cinemaDragStartRef.current;
      if (!offset) return;
      setCinemaWinPos(
        clampCinemaWinPos(e.clientX - offset.dx, e.clientY - offset.dy, cinemaWinCompact)
      );
    };
    const handlePointerUp = () => {
      cinemaDragStartRef.current = null;
      setIsDraggingCinemaWin(false);
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDraggingCinemaWin, cinemaWinCompact, clampCinemaWinPos]);

  useEffect(() => {
    return () => {
      if (cinemaPipWindowRef.current && !cinemaPipWindowRef.current.closed) {
        try {
          cinemaPipWindowRef.current.close();
        } catch {
          // Ignore close errors on unmount
        }
      }
    };
  }, []);

  // Auto-detect when the user clicks play inside the YouTube iframe to light up sweet theater ambiance
  useEffect(() => {
    if (!cinemaOpen && !cinemaWindowMode) {
      setCinemaLightsDimmed(false);
      return;
    }
    const handleWindowBlur = () => {
      if (cinemaIframeHoverRef.current) {
        setCinemaPlayingActive(true);
      }
    };
    window.addEventListener('blur', handleWindowBlur);
    return () => window.removeEventListener('blur', handleWindowBlur);
  }, [cinemaOpen, cinemaWindowMode]);

  const handleCinemaWinDragStart = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!cinemaWindowMode) return;
      if ((e.target as HTMLElement).closest('button')) return;
      e.preventDefault();
      const currentPos = cinemaWinPos ?? { x: 16, y: 80 };
      cinemaDragStartRef.current = {
        dx: e.clientX - currentPos.x,
        dy: e.clientY - currentPos.y,
      };
      setIsDraggingCinemaWin(true);
    },
    [cinemaWindowMode, cinemaWinPos]
  );

  const handleOpenExternalPip = useCallback(async () => {
    if (!activeMovie?.youtubeId) {
      openCinemaWindowMode();
      pushToast(
        'Đã bật Chế độ cửa sổ nổi trên màn hình — bạn có thể vừa lướt tiệm bánh vừa xem nhé! 🎬',
        'info'
      );
      return;
    }

    type DocumentPiPApi = {
      requestWindow: (opts: { width: number; height: number }) => Promise<Window>;
    };
    const docPiP = (window as unknown as { documentPictureInPicture?: DocumentPiPApi })
      .documentPictureInPicture;

    if (!docPiP?.requestWindow) {
      openCinemaWindowMode();
      pushToast(
        'Đã bật Chế độ cửa sổ nổi — kéo đi khắp trang và thoát giao diện rạp vẫn xem được nhé! 🎬',
        'sparkle'
      );
      return;
    }

    try {
      if (cinemaPipWindowRef.current && !cinemaPipWindowRef.current.closed) {
        cinemaPipWindowRef.current.close();
      }
      const pipWin = await docPiP.requestWindow({ width: 430, height: 285 });
      cinemaPipWindowRef.current = pipWin;
      const doc = pipWin.document;
      doc.title = `${activeMovie.title} — Rạp Phim Mini`;

      const bgUrl = `${window.location.origin}/assets/aistudio/d829e3cdba51383a91f733827569f534_e00f8163.jpg`;
      doc.body.style.margin = '0';
      doc.body.style.padding = '8px';
      doc.body.style.boxSizing = 'border-box';
      doc.body.style.height = '100vh';
      doc.body.style.display = 'flex';
      doc.body.style.flexDirection = 'column';
      doc.body.style.gap = '6px';
      doc.body.style.fontFamily = 'system-ui, -apple-system, sans-serif';
      doc.body.style.color = '#ffffff';
      doc.body.style.backgroundImage = `linear-gradient(180deg, rgba(22,6,46,0.34), rgba(14,3,32,0.56)), url('${bgUrl}')`;
      doc.body.style.backgroundSize = 'cover';
      doc.body.style.backgroundPosition = 'center';

      const header = doc.createElement('div');
      header.style.display = 'flex';
      header.style.alignItems = 'center';
      header.style.justifyContent = 'space-between';
      header.style.gap = '8px';
      header.style.padding = '4px 8px';
      header.style.borderRadius = '10px';
      header.style.background = 'rgba(20, 6, 42, 0.65)';
      header.style.border = '1px solid rgba(216, 180, 254, 0.45)';
      header.style.fontSize = '12px';
      header.style.fontWeight = '700';
      header.style.color = '#ffffff';
      header.style.textShadow = '0 1px 3px rgba(14,4,32,0.9)';

      const titleSpan = doc.createElement('span');
      titleSpan.textContent = `${activeMovie.emoji || '🎬'} ${activeMovie.title}`;
      titleSpan.style.overflow = 'hidden';
      titleSpan.style.textOverflow = 'ellipsis';
      titleSpan.style.whiteSpace = 'nowrap';
      header.appendChild(titleSpan);

      const frame = doc.createElement('iframe');
      frame.src = `https://www.youtube.com/embed/${activeMovie.youtubeId}?autoplay=1&playsinline=1&rel=0`;
      frame.title = activeMovie.title;
      frame.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.allowFullscreen = true;
      frame.style.flex = '1';
      frame.style.width = '100%';
      frame.style.border = '1px solid rgba(216, 180, 254, 0.45)';
      frame.style.borderRadius = '12px';
      frame.style.background = '#000';

      doc.body.appendChild(header);
      doc.body.appendChild(frame);

      pipWin.addEventListener('pagehide', () => {
        if (cinemaPipWindowRef.current === pipWin) {
          cinemaPipWindowRef.current = null;
        }
      });

      setCinemaOpen(false);
      setCinemaWindowMode(false);
      pushToast('Đã tách cửa sổ xem phim ngoài tab! Thoát giao diện vẫn xem được 🎬', 'sparkle');
    } catch {
      openCinemaWindowMode();
      pushToast(
        'Đã bật Chế độ cửa sổ nổi — thoát giao diện rạp hoặc chuyển trang vẫn xem được nhé! 🎬',
        'sparkle'
      );
    }
  }, [activeMovie, openCinemaWindowMode, pushToast]);

  const handleToggleFavoriteMovie = useCallback(
    (mov: (typeof entertainment.movies)[number]) => {
      const currentlyFav = favoriteMovieSet.has(mov.id);
      updateEntertainment((prev) => {
        const list = prev.favoriteMovieIds ?? [];
        const nextList = currentlyFav
          ? list.filter((id) => id !== mov.id)
          : [mov.id, ...list.filter((id) => id !== mov.id)];
        return {
          ...prev,
          favoriteMovieIds: nextList,
        };
      });
      pushToast(
        currentlyFav
          ? `Đã bỏ "${mov.title}" khỏi Danh sách yêu thích.`
          : `Đã lưu "${mov.title}" vào Danh sách phim yêu thích ❤️`,
        currentlyFav ? 'info' : 'sparkle'
      );
    },
    [favoriteMovieSet, updateEntertainment, pushToast]
  );

  const handleSelectMiniMovie = useCallback(
    (movieId: string) => {
      setActiveMovieId(movieId);
      setCinemaPlayingActive(true);
      setCinemaCurtainKey((k) => k + 1);
      const selected = cinemaMovies.find((m) => m.id === movieId);
      if (selected?.youtubeId) {
        if (sweetMiniPlayer.getState().isPlaying) {
          sweetMiniPlayer.pause();
        }
        if (isPlayingMusic) {
          togglePlayMusic();
        }
      }
    },
    [cinemaMovies, isPlayingMusic, togglePlayMusic]
  );

  const handlePrevMiniMovie = useCallback(() => {
    if (cinemaMovies.length <= 1) return;
    const nextIdx = activeMovieIndex <= 0 ? cinemaMovies.length - 1 : activeMovieIndex - 1;
    handleSelectMiniMovie(cinemaMovies[nextIdx].id);
  }, [cinemaMovies, activeMovieIndex, handleSelectMiniMovie]);

  const handleNextMiniMovie = useCallback(() => {
    if (cinemaMovies.length <= 1) return;
    const nextIdx = activeMovieIndex < 0 || activeMovieIndex >= cinemaMovies.length - 1 ? 0 : activeMovieIndex + 1;
    handleSelectMiniMovie(cinemaMovies[nextIdx].id);
  }, [cinemaMovies, activeMovieIndex, handleSelectMiniMovie]);

  const handleWatchMiniMovie = useCallback(
    (mov: (typeof entertainment.movies)[number]) => {
      setCinemaPlayingActive(true);
      setCinemaCurtainKey((k) => k + 1);
      updateEntertainment((prev) => ({
        ...prev,
        watchedMovieIds: Array.from(new Set([...prev.watchedMovieIds, mov.id])),
      }));
      rewardActivity({
        locationId: 'rap-chieu-phim',
        coins: 420,
        exp: 30,
        item: {
          id: `ticket-${mov.id}`,
          name: mov.ticketName,
          emoji: '🎟️',
          category: 'ticket',
          rarity: 'Hiếm',
          description: `Vé kỷ niệm bộ phim "${mov.title}".`,
        },
        toastText: `Đã xem "${mov.title}"! Nhận ${mov.ticketName} 🎬`,
      });
    },
    [updateEntertainment, rewardActivity]
  );

  const handleStartEditMiniMovie = useCallback(
    (mov: (typeof entertainment.movies)[number]) => {
      if (!isAdmin) return;
      setEditingMiniMovieId(mov.id);
      setMiniMovieTitle(mov.title || '');
      setMiniMovieYt(
        mov.youtubeUrl || (mov.youtubeId ? `https://youtu.be/${mov.youtubeId}` : '')
      );
      setMiniMovieDesc(mov.description || '');
      setShowAddMiniMovie(true);
    },
    [isAdmin]
  );

  const handleAddMiniMovie = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!miniMovieTitle.trim()) return;
      const ytId = miniMovieYt.trim() ? extractSafeYoutubeId(miniMovieYt) : null;
      if (miniMovieYt.trim() && !ytId) {
        pushToast('Link YouTube chưa hợp lệ.', 'error');
        return;
      }
      const nowTs = Date.now();
      const trimmedTitle = miniMovieTitle.trim();
      const trimmedDesc =
        miniMovieDesc.trim() || 'Suất chiếu đặc biệt từ Chủ Tiệm Bánh Giấc Mơ.';

      if (editingMiniMovieId) {
        updateEntertainment((prev) => ({
          ...prev,
          movies: prev.movies.map((m) =>
            m.id === editingMiniMovieId
              ? {
                  ...m,
                  title: trimmedTitle,
                  duration: ytId ? 'Video YouTube' : 'Suất chiếu đặc biệt',
                  description: trimmedDesc,
                  youtubeUrl: miniMovieYt.trim() || undefined,
                  youtubeId: ytId || undefined,
                  ticketName: `Vé ${trimmedTitle.slice(0, 18)}`,
                  updatedAt: nowTs,
                }
              : m
          ),
        }));
        setActiveMovieId(editingMiniMovieId);
        setEditingMiniMovieId(null);
        setMiniMovieTitle('');
        setMiniMovieYt('');
        setMiniMovieDesc('');
        setShowAddMiniMovie(false);
        pushToast(`Đã cập nhật phim "${trimmedTitle}"! 🎬✨`, 'sparkle');
        return;
      }

      const newId = `mov-${nowTs}`;
      updateEntertainment((prev) => {
        const nextTimestamps = { ...(prev.deletedMovieTimestamps || {}) };
        delete nextTimestamps[newId];
        return {
          ...prev,
          deletedMovieIds: (prev.deletedMovieIds || []).filter((id) => id !== newId),
          deletedMovieTimestamps: nextTimestamps,
          movies: [
            {
              id: newId,
              title: trimmedTitle,
              genre: 'Sự Kiện Chủ Tiệm',
              duration: ytId ? 'Video YouTube' : 'Suất chiếu đặc biệt',
              description: trimmedDesc,
              youtubeUrl: miniMovieYt.trim() || undefined,
              youtubeId: ytId || undefined,
              rewardCoins: 70,
              ticketName: `Vé ${trimmedTitle.slice(0, 18)}`,
              emoji: '🎬',
              updatedAt: nowTs,
            },
            ...prev.movies,
          ],
        };
      });
      setActiveMovieId(newId);
      setMiniMovieTitle('');
      setMiniMovieYt('');
      setMiniMovieDesc('');
      setShowAddMiniMovie(false);
      pushToast(
        isCloudOwner
          ? 'Đã đăng suất chiếu mới & đồng bộ Cloud App ↔ Web! 🎬☁️'
          : 'Đã lưu phim mới trên máy! 🎬✨',
        'sparkle'
      );
    },
    [
      editingMiniMovieId,
      miniMovieTitle,
      miniMovieYt,
      miniMovieDesc,
      isCloudOwner,
      updateEntertainment,
      pushToast,
    ]
  );

  const handleDeleteMiniMovie = useCallback(
    (movieId: string) => {
      if (!isAdmin) return;
      const nowTs = Date.now();
      const nextMovies = entertainment.movies.filter((m) => m.id !== movieId);
      const nextDeletedIds = Array.from(
        new Set([...(entertainment.deletedMovieIds || []), movieId])
      );
      const nextTimestamps = {
        ...(entertainment.deletedMovieTimestamps || {}),
        [movieId]: nowTs,
      };
      updateEntertainment((prev) => ({
        ...prev,
        movies: prev.movies.filter((m) => m.id !== movieId),
        deletedMovieIds: Array.from(new Set([...(prev.deletedMovieIds || []), movieId])),
        deletedMovieTimestamps: {
          ...(prev.deletedMovieTimestamps || {}),
          [movieId]: nowTs,
        },
        favoriteMovieIds: (prev.favoriteMovieIds ?? []).filter((id) => id !== movieId),
      }));
      if (isCloudOwner) {
        void pushMoviesToCloud(nextMovies, nextDeletedIds, {
          explicitDeleteIds: [movieId],
          deletedMovieTimestamps: nextTimestamps,
        });
      }
      if (activeMovieId === movieId) {
        setActiveMovieId(null);
      }
      pushToast('Đã gỡ suất chiếu khỏi Rạp Chiếu Phim.', 'info');
    },
    [
      isAdmin,
      isCloudOwner,
      activeMovieId,
      entertainment.movies,
      entertainment.deletedMovieIds,
      entertainment.deletedMovieTimestamps,
      updateEntertainment,
      pushToast,
    ]
  );

  // Spirit rename state (popup & handbook)
  const [renaming, setRenaming] = useState(false);
  const [renameText, setRenameText] = useState('');
  const [handbookRenameId, setHandbookRenameId] = useState<string | null>(null);
  const [handbookRenameText, setHandbookRenameText] = useState('');

  // Catalog search, filter & custom adopt naming
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<'Tất cả' | SpiritCategory>('Tất cả');
  const [adoptNames, setAdoptNames] = useState<Record<string, string>>({});

  // Máy Nghe Nhạc genre filter, Admin Add form & Permanent Delete Mode
  const [genreFilter, setGenreFilter] = useState<MusicGenreTab>('Tất cả');
  const [showAddTrack, setShowAddTrack] = useState(false);
  const [deleteMusicMode, setDeleteMusicMode] = useState(false);
  const [confirmClearPresets, setConfirmClearPresets] = useState(false);
  const [musicBusy, setMusicBusy] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newYoutubeUrl, setNewYoutubeUrl] = useState('');
  const [newZone, setNewZone] = useState('Toàn Tiệm');
  const [newPlaylist, setNewPlaylist] = useState('Playlist Chủ Tiệm');
  const [newGenre, setNewGenre] = useState<MusicGenre>('Nhạc Việt');
  const [addError, setAddError] = useState('');

  const activeSpirit = useMemo(() => {
    return (
      entertainment.spirits.find((s) => s.id === entertainment.activeSpiritId) ||
      entertainment.spirits[0]
    );
  }, [entertainment.spirits, entertainment.activeSpiritId]);

  const activeProfile = useMemo(
    () => (activeSpirit ? getSpiritProfile(activeSpirit) : null),
    [activeSpirit]
  );

  const ownedAccessories = useMemo(() => {
    return entertainment.inventory.filter((i) => i.category === 'accessory' && i.quantity > 0);
  }, [entertainment.inventory]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return SPIRIT_SPECIES_CATALOG.filter((entry) => {
      if (catalogCategory !== 'Tất cả' && entry.category !== catalogCategory) return false;
      if (!q) return true;
      return (
        entry.species.toLowerCase().includes(q) ||
        entry.defaultName.toLowerCase().includes(q) ||
        entry.emoji.includes(q) ||
        entry.element.toLowerCase().includes(q) ||
        entry.personality.toLowerCase().includes(q) ||
        entry.habitat.toLowerCase().includes(q)
      );
    });
  }, [catalogSearch, catalogCategory]);

  const handleAdoptFromCatalog = (entry: SpiritCatalogEntry) => {
    if (hasAdoptedSpiritSpecies(entertainment.spirits, entry.species)) {
      return;
    }
    const customName = (adoptNames[entry.id] || '').trim() || entry.defaultName;
    const ok = adoptSpirit({
      name: customName.slice(0, 28),
      species: entry.species,
      element: entry.element,
      emoji: entry.emoji,
      color: entry.color,
      skills: [...entry.skills],
      level: 1,
      exp: 0,
      hunger: 100,
      mood: 100,
      affection: 60,
      accessories: [],
      evolutionStage: 1,
      favorite: false,
      personality: entry.personality,
      habitat: entry.habitat,
      favoriteFood: entry.favoriteFood,
      bio: entry.bio,
      rarity: entry.rarity,
      category: entry.category,
      evolutionNames: entry.evolutionNames,
    });
    if (ok) {
      setAdoptNames((prev) => ({ ...prev, [entry.id]: '' }));
    }
  };

  const currentTrack = useMemo(() => {
    if (!currentTrackId) return undefined;
    return (
      entertainment.musicTracks.find((t) => t.id === currentTrackId) ||
      entertainment.musicTracks[0]
    );
  }, [entertainment.musicTracks, currentTrackId]);

  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const ytHandshakeAckRef = useRef<boolean>(false);
  const lastAutoAdvanceAtRef = useRef<number>(0);

  const sendYoutubeCommand = useCallback((func: string, args: unknown[] = []) => {
    try {
      ytIframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        '*'
      );
    } catch {
      // Ignore cross-origin postMessage failures
    }
  }, []);

  const registerYoutubeListener = useCallback(() => {
    try {
      const win = ytIframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
        '*'
      );
      win.postMessage(
        JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
        '*'
      );
    } catch {
      // Ignore cross-origin postMessage failures
    }
  }, []);

  const trackGenreMap = useMemo(() => {
    const map = new Map<string, MusicGenre>();
    entertainment.musicTracks.forEach((t) => {
      map.set(t.id, resolveTrackGenre(t));
    });
    return map;
  }, [entertainment.musicTracks]);

  const genreCounts = useMemo(() => {
    const counts: Record<MusicGenreTab, number> = {
      'Tất cả': entertainment.musicTracks.length,
      'Yêu thích': 0,
      'Nhạc Việt': 0,
      'Nhạc Trung': 0,
      'Nhạc Hàn': 0,
      'Nhạc Nhật': 0,
      'Nhạc Âu Mỹ': 0,
      'Other Music': 0,
    };
    const favSet = new Set(entertainment.favoriteTrackIds);
    entertainment.musicTracks.forEach((t) => {
      if (favSet.has(t.id)) {
        counts['Yêu thích'] += 1;
      }
      const g = trackGenreMap.get(t.id) || 'Other Music';
      counts[g] += 1;
    });
    return counts;
  }, [entertainment.musicTracks, entertainment.favoriteTrackIds, trackGenreMap]);

  const trackCodeMap = useMemo(() => {
    const total = entertainment.musicTracks.length;
    const padLen = total >= 100 ? 3 : 2;
    const map = new Map<string, string>();
    entertainment.musicTracks.forEach((t, idx) => {
      map.set(t.id, `#${String(idx + 1).padStart(padLen, '0')}`);
    });
    return map;
  }, [entertainment.musicTracks]);

  const filteredTracks = useMemo(() => {
    if (genreFilter === 'Tất cả') return entertainment.musicTracks;
    if (genreFilter === 'Yêu thích') {
      const favSet = new Set(entertainment.favoriteTrackIds);
      return entertainment.musicTracks.filter((t) => favSet.has(t.id));
    }
    return entertainment.musicTracks.filter(
      (t) => (trackGenreMap.get(t.id) || 'Other Music') === genreFilter
    );
  }, [entertainment.musicTracks, entertainment.favoriteTrackIds, genreFilter, trackGenreMap]);

  // Permanent auto-advance helper: respects active genre tab & shuffle mode
  const autoAdvanceTrack = useCallback(() => {
    const now = Date.now();
    if (now - lastAutoAdvanceAtRef.current < 1500) return;
    lastAutoAdvanceAtRef.current = now;

    if (
      genreFilter !== 'Tất cả' &&
      filteredTracks.length > 1 &&
      currentTrack &&
      filteredTracks.some((t) => t.id === currentTrack.id)
    ) {
      if (musicShuffleEnabled) {
        const pool = filteredTracks.filter((t) => t.id !== currentTrack.id);
        const randomNext = pool[Math.floor(Math.random() * pool.length)] || filteredTracks[0];
        playTrack(randomNext.id);
        return;
      }
      const idx = filteredTracks.findIndex((t) => t.id === currentTrack.id);
      const nextItem = filteredTracks[(idx + 1) % filteredTracks.length];
      playTrack(nextItem.id);
      return;
    }

    if (entertainment.musicTracks.length > 1) {
      nextTrack();
    } else if (currentTrack?.youtubeId) {
      // Single track in list: replay seamlessly from the start
      sendYoutubeCommand('seekTo', [0, true]);
      sendYoutubeCommand('playVideo');
    }
  }, [
    genreFilter,
    filteredTracks,
    currentTrack,
    musicShuffleEnabled,
    entertainment.musicTracks.length,
    playTrack,
    nextTrack,
    sendYoutubeCommand,
  ]);

  const currentYoutubeKey = currentTrack?.youtubeId
    ? `${currentTrack.id}-${currentTrack.youtubeId}`
    : null;
  const [mountedYoutubeKey, setMountedYoutubeKey] = useState<string | null>(null);

  useEffect(() => {
    if (!currentYoutubeKey) {
      setMountedYoutubeKey(null);
      return;
    }
    if (isPlayingMusic) {
      setMountedYoutubeKey(currentYoutubeKey);
    }
  }, [isPlayingMusic, currentYoutubeKey]);

  const shouldRenderYoutubeFrame =
    Boolean(currentYoutubeKey) && (isPlayingMusic || mountedYoutubeKey === currentYoutubeKey);

  // Sync volume smoothly on the persistent iframe without touching playback position
  useEffect(() => {
    if (!shouldRenderYoutubeFrame || !currentTrack?.youtubeId) return;
    sendYoutubeCommand('setVolume', [Math.round(musicVolume * 100)]);
  }, [shouldRenderYoutubeFrame, currentTrack?.youtubeId, musicVolume, sendYoutubeCommand]);

  // Sync play/pause on the persistent iframe without ever unmounting or resetting playback
  useEffect(() => {
    if (!shouldRenderYoutubeFrame || !currentTrack?.youtubeId) return;
    sendYoutubeCommand(isPlayingMusic && !sealBgmActive ? 'playVideo' : 'pauseVideo');
  }, [shouldRenderYoutubeFrame, isPlayingMusic, sealBgmActive, currentTrack?.youtubeId, sendYoutubeCommand]);

  useEffect(() => {
    if (!isPlayingMusic || sealBgmActive || !currentTrack?.youtubeId) return;
    const onGestureUnlock = () => {
      sendYoutubeCommand('unMute');
      sendYoutubeCommand('setVolume', [Math.round(musicVolume * 100)]);
      sendYoutubeCommand('playVideo');
      registerYoutubeListener();
    };
    window.addEventListener('tbgm-audio-gesture-unlock', onGestureUnlock);
    return () => {
      window.removeEventListener('tbgm-audio-gesture-unlock', onGestureUnlock);
    };
  }, [
    isPlayingMusic,
    sealBgmActive,
    currentTrack?.youtubeId,
    musicVolume,
    sendYoutubeCommand,
    registerYoutubeListener,
  ]);

  // Permanent YouTube postMessage listener: auto-advances immediately when a song ends (playerState === 0)
  useEffect(() => {
    if (!shouldRenderYoutubeFrame || !currentTrack?.youtubeId) return;
    ytHandshakeAckRef.current = false;

    const handleYoutubeMessage = (event: MessageEvent) => {
      const origin = typeof event.origin === 'string' ? event.origin : '';
      const fromActiveFrame =
        ytIframeRef.current?.contentWindow != null &&
        event.source === ytIframeRef.current.contentWindow;
      const fromYoutubeOrigin =
        origin.includes('youtube.com') || origin.includes('youtube-nocookie.com');
      if (!fromActiveFrame && !fromYoutubeOrigin) return;

      let payload: Record<string, unknown> | null = null;
      if (typeof event.data === 'string') {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed && typeof parsed === 'object') {
            payload = parsed as Record<string, unknown>;
          }
        } catch {
          return;
        }
      } else if (event.data && typeof event.data === 'object') {
        payload = event.data as Record<string, unknown>;
      }

      if (!payload) return;
      ytHandshakeAckRef.current = true;

      const evName = payload.event;
      const info = payload.info;
      let playerState: number | null = null;

      if (evName === 'onStateChange' && typeof info === 'number') {
        playerState = info;
      } else if (
        evName === 'infoDelivery' &&
        info &&
        typeof info === 'object' &&
        typeof (info as Record<string, unknown>).playerState === 'number'
      ) {
        playerState = (info as Record<string, unknown>).playerState as number;
      }

      if (playerState === 0) {
        // YT.PlayerState.ENDED -> permanently advance to next song
        autoAdvanceTrack();
      }
    };

    window.addEventListener('message', handleYoutubeMessage);

    // Retry YouTube JS API handshake briefly until acknowledged so ENDED is always captured
    let attempts = 0;
    const handshakeTimer = window.setInterval(() => {
      if (ytHandshakeAckRef.current || attempts >= 12) {
        window.clearInterval(handshakeTimer);
        return;
      }
      attempts += 1;
      registerYoutubeListener();
    }, 600);

    return () => {
      window.removeEventListener('message', handleYoutubeMessage);
      window.clearInterval(handshakeTimer);
    };
  }, [
    shouldRenderYoutubeFrame,
    currentTrack?.id,
    currentTrack?.youtubeId,
    autoAdvanceTrack,
    registerYoutubeListener,
  ]);

  // Immutable URL per track so the persistent iframe never reloads or resets mid-song
  const ytOriginParam =
    typeof window !== 'undefined' && window.location.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : '';
  const youtubeEmbedSrc = currentTrack?.youtubeId
    ? `https://www.youtube.com/embed/${currentTrack.youtubeId}?autoplay=1&playsinline=1&enablejsapi=1&rel=0${ytOriginParam}`
    : '';

  const presetTrackCount = useMemo(() => {
    const presetIds = new Set(['track-1', 'track-2', 'track-3', 'track-4']);
    return entertainment.musicTracks.filter((t) => t.isPreset || presetIds.has(t.id)).length;
  }, [entertainment.musicTracks]);

  const handleAddTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || musicBusy) return;
    setAddError('');
    setMusicBusy(true);
    try {
      const res = await addAdminMusicTrack({
        title: newTitle,
        artist: newArtist,
        youtubeUrl: newYoutubeUrl,
        zone: newZone,
        playlist: newPlaylist,
        genre: newGenre,
      });
      if (!res.ok) {
        setAddError(res.message);
        return;
      }
      setNewTitle('');
      setNewArtist('');
      setNewYoutubeUrl('');
      setShowAddTrack(false);
    } finally {
      setMusicBusy(false);
    }
  };

  const handleDeleteSingleTrack = async (trackId: string) => {
    if (!isAdmin || musicBusy) return;
    setMusicBusy(true);
    try {
      await deleteAdminMusicTrack(trackId);
    } finally {
      setMusicBusy(false);
    }
  };

  const handleClearAllPresets = async () => {
    if (!isAdmin || musicBusy) return;
    setMusicBusy(true);
    try {
      const ok = await deleteAllPresetMusicTracks();
      if (ok) {
        setConfirmClearPresets(false);
      }
    } finally {
      setMusicBusy(false);
    }
  };

  return (
    <>
      {/* Optional Starry Theater Dim-Lights Backdrop Behind Mini Cinema */}
      {(cinemaOpen || cinemaWindowMode) && cinemaLightsDimmed && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[35] pointer-events-none animate-tbgm-cinema-vignette-in"
          style={{
            background:
              'radial-gradient(circle at center, rgba(28, 7, 56, 0.36) 0%, rgba(10, 2, 26, 0.76) 100%)',
          }}
        />
      )}

      {/* Bottom-Right Corner: Dynamic Entry Animation Emblem (syncs with selected animation & unlimited colors) */}
      <FloatingSealOrb
        animationsEnabled={Boolean(settings.animationsEnabled)}
        ringColorHex={settings.sealAppearance?.ringColorHex}
        autoRandomColor={settings.sealAppearance?.autoRandomColor}
        entryAnimation={settings.sealAppearance?.entryAnimation}
        entryAutoColorEnvelope={settings.sealAppearance?.entryAutoColorEnvelope}
        entryAutoColorHourglass={settings.sealAppearance?.entryAutoColorHourglass}
        entryAutoColorWindchime={settings.sealAppearance?.entryAutoColorWindchime}
        entryAutoColorMusicbox={settings.sealAppearance?.entryAutoColorMusicbox}
        entryAutoColorSpeedEnvelope={settings.sealAppearance?.entryAutoColorSpeedEnvelope}
        entryAutoColorSpeedHourglass={settings.sealAppearance?.entryAutoColorSpeedHourglass}
        entryAutoColorSpeedWindchime={settings.sealAppearance?.entryAutoColorSpeedWindchime}
        entrySpiritName={settings.sealAppearance?.entrySpiritName}
        entrySpiritMotion={settings.sealAppearance?.entrySpiritMotion}
        activeUserAccount={activeUserAccount}
        onOpen={handleOpenSealModal}
      />

      {/* Fixed Bottom-Left Stack: 🐉 Linh Thú directly above 🎵 Máy Nghe Nhạc */}
      <div className="fixed bottom-3 left-3 z-40 flex flex-col items-start gap-1.5 sm:gap-2">
        {/* TOP BUBBLE: 🐉 LINH THÚ */}
        <div className="relative">
          {spiritOpen && activeSpirit && activeProfile && (
            <div
              className={`tbgm-spirit-popup-enter mb-2 max-w-[calc(100vw-1.5rem)] max-h-[80vh] overflow-y-auto rounded-3xl bakery-card spirit-corner-bg p-4 shadow-xl border-2 border-sky-300 dark:border-sky-700/80 transition-[width] duration-200 ${
                spiritPopupTab === 'gacha' ? 'w-[min(94vw,680px)]' : 'w-[365px]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-sky-200/80 dark:border-sky-800/70">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-2xl shrink-0" aria-hidden="true">
                    {activeSpirit.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm truncate flex items-center gap-1.5">
                      <span className="truncate">{activeSpirit.name}</span>
                      <span className="text-xs font-mono-num tbgm-permanent-black shrink-0">
                        Lv.{activeSpirit.level}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--tbgm-text)]/80 truncate">
                      {activeSpirit.species} · {entertainment.spirits.length}/{MAX_SPIRITS} bé
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setHandbookTab('sanctuary');
                      setSanctuarySubTab('catalog');
                      setHandbookOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer shadow-xs"
                    title="Nhận nuôi thêm trong 44 loài Linh Thú mới"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Thêm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHandbookTab(spiritPopupTab === 'gacha' ? 'gacha' : 'sanctuary');
                      if (spiritPopupTab !== 'gacha') {
                        setSanctuarySubTab('stats');
                      }
                      setHandbookOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-700 tbgm-permanent-black hover:bg-white cursor-pointer"
                    title="Mở Sổ Tay Thống Kê & Hồ Sơ Linh Thú"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Sổ tay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpiritOpen(false)}
                    className="w-7 h-7 rounded-xl inline-flex items-center justify-center bg-white/70 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                    aria-label="Thu gọn bong bóng Linh Thú"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 2 Standalone Tabs inside Bottom-Left Spirit Corner */}
              <div className="grid grid-cols-2 gap-1.5 py-2.5 border-b border-sky-200/60 dark:border-sky-800/60">
                <button
                  type="button"
                  onClick={() => setSpiritPopupTab('care')}
                  className={`h-9 px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    spiritPopupTab === 'care'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-white/80 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)] hover:border-sky-400'
                  }`}
                >
                  <span>🐾</span>
                  <span>Chăm sóc &amp; Thống kê</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSpiritPopupTab('gacha')}
                  className={`h-9 px-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    spiritPopupTab === 'gacha'
                      ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 text-white shadow-xs'
                      : 'bg-white/80 dark:bg-slate-900/70 border border-pink-200 dark:border-pink-800 text-[var(--tbgm-text)] hover:border-pink-400'
                  }`}
                >
                  <span>🥚</span>
                  <span>Gacha Linh Thú</span>
                </button>
              </div>

              {spiritPopupTab === 'gacha' ? (
                <div className="pt-3">
                  <Suspense
                    fallback={
                      <div className="py-10 text-center text-xs font-semibold text-pink-700">
                        🥚 Đang mở vườn ấp trứng Gacha Linh Thú...
                      </div>
                    }
                  >
                    <SpiritGachaView embedded onBack={() => setSpiritPopupTab('care')} />
                  </Suspense>
                </div>
              ) : (
                <>
              {/* Spirit selector strip (up to 60 spirits) */}
              <div className="flex items-center gap-1.5 py-2 overflow-x-auto">
                {entertainment.spirits.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setRenaming(false);
                      updateEntertainment((prev) => ({ ...prev, activeSpiritId: sp.id }));
                      logSpiritEvent(sp, 'visit', `Ghé thăm bé ${sp.name}`);
                    }}
                    className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      sp.id === activeSpirit.id
                        ? 'bg-sky-600 text-white border-transparent shadow-xs'
                        : 'border-sky-200/90 dark:border-sky-800/80 bg-white/80 dark:bg-slate-900/65 hover:border-sky-400'
                    }`}
                  >
                    {sp.emoji} {sp.name}
                    {entertainment.gardenSpiritId === sp.id ? ' 🌿' : ''}
                  </button>
                ))}
              </div>

              {/* Active Spirit Showcase */}
              <div className="rounded-2xl p-3 mt-1 border border-sky-200/90 dark:border-sky-800/80 bg-white/75 dark:bg-slate-900/55">
                {(() => {
                  const activeEmotion = getSpiritEmotionInfo(
                    activeSpirit,
                    entertainment.gardenSpiritId === activeSpirit.id
                  );
                  return (
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="relative w-12 h-12 rounded-2xl flex items-center justify-center text-3xl shadow-xs shrink-0 border border-white/70"
                      style={{ backgroundColor: `${activeSpirit.color}99` }}
                    >
                      <span className="tbgm-spirit-avatar-float inline-block">
                        {activeSpirit.emoji}
                      </span>
                      {spiritReaction && (
                        <span
                          key={spiritReaction.key}
                          className="tbgm-spirit-reaction-pop pointer-events-none absolute -top-2 right-0 text-lg select-none"
                          aria-hidden="true"
                        >
                          {spiritReaction.emoji}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold">
                          Cấp {activeSpirit.level} · GĐ {activeSpirit.evolutionStage}/3
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${RARITY_STYLES[activeProfile.rarity]}`}
                        >
                          {activeProfile.rarity}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${activeEmotion.badgeClass}`}
                        >
                          {activeEmotion.emoji} {activeEmotion.label}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate mt-0.5">
                        Hệ {activeSpirit.element} · Thân thiết {activeSpirit.affection}%
                      </div>
                      {activeSpirit.accessories.length > 0 && (
                        <div className="text-[11px] tbgm-permanent-black truncate max-w-[175px]">
                          Đang đeo: {activeSpirit.accessories.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerSpiritInteraction(activeSpirit.id, 'favorite', '💖')}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-white/70 dark:hover:bg-slate-800/60 active:scale-90 transition-transform duration-150 cursor-pointer shrink-0"
                    aria-label="Đánh dấu Linh Thú yêu thích"
                  >
                    <Heart
                      className={`w-4 h-4 transition-transform duration-200 ${
                        activeSpirit.favorite ? 'fill-rose-500 text-rose-500 scale-110' : 'text-rose-400'
                      }`}
                    />
                  </button>
                </div>
                  );
                })()}

                {/* Collapsible Detailed Profile inside popup */}
                <div className="mb-2.5">
                  <button
                    type="button"
                    onClick={() => setShowPopupProfile((v) => !v)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-sky-50/85 dark:bg-sky-950/50 border border-sky-200/80 dark:border-sky-800/70 text-[11px] font-bold tbgm-permanent-black cursor-pointer"
                  >
                    <span>📋 Hồ sơ chi tiết của {activeSpirit.name}</span>
                    {showPopupProfile ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {showPopupProfile && (
                    <div className="mt-1.5 p-2.5 rounded-xl bg-white/85 dark:bg-slate-900/75 border border-sky-200/70 dark:border-sky-800/60 text-[11px] space-y-1 leading-relaxed text-[var(--tbgm-text)]/90">
                      <div>
                        <strong>Tiến hóa:</strong>{' '}
                        {activeProfile.evolutionNames[Math.min(2, Math.max(0, activeSpirit.evolutionStage - 1))]}
                      </div>
                      <div>
                        <strong>Tính cách:</strong> {activeProfile.personality}
                      </div>
                      <div>
                        <strong>Nơi sống:</strong> {activeProfile.habitat}
                      </div>
                      <div>
                        <strong>Món yêu thích:</strong> {activeProfile.favoriteFood}
                      </div>
                      <div>
                        <strong>Kỹ năng:</strong> {activeSpirit.skills.join(' · ')}
                      </div>
                      <p className="pt-1 border-t border-sky-200/60 dark:border-sky-800/50 text-[var(--tbgm-muted)]">
                        {activeProfile.bio}
                      </p>
                    </div>
                  )}
                </div>

                {/* Stat bars (GPU scaleX composited) */}
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="w-14 font-semibold">EXP</span>
                    <div className="flex-1 h-2 rounded-full bg-sky-100/90 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="w-full h-full bg-sky-500 origin-left transition-transform duration-300 ease-out will-change-transform"
                        style={{ transform: `scaleX(${Math.min(1, Math.max(0, activeSpirit.exp / 100))})` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono-num">{activeSpirit.exp}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-14 font-semibold">No bụng</span>
                    <div className="flex-1 h-2 rounded-full bg-sky-100/90 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="w-full h-full bg-amber-400 origin-left transition-transform duration-300 ease-out will-change-transform"
                        style={{ transform: `scaleX(${Math.min(1, Math.max(0, activeSpirit.hunger / 100))})` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono-num">{activeSpirit.hunger}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-14 font-semibold">Vui vẻ</span>
                    <div className="flex-1 h-2 rounded-full bg-sky-100/90 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="w-full h-full bg-emerald-400 origin-left transition-transform duration-300 ease-out will-change-transform"
                        style={{ transform: `scaleX(${Math.min(1, Math.max(0, activeSpirit.mood / 100))})` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono-num">{activeSpirit.mood}%</span>
                  </div>
                </div>
              </div>

              {/* Action buttons: Cho ăn, Chăm sóc, Huấn luyện, Chơi cùng */}
              <div className="grid grid-cols-2 gap-1.5 mt-3">
                <button
                  type="button"
                  onClick={() => triggerSpiritInteraction(activeSpirit.id, 'feed', '🍰')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 hover:border-sky-400 active:scale-95 transition-transform duration-150 cursor-pointer"
                >
                  🍰 Cho ăn
                </button>
                <button
                  type="button"
                  onClick={() => triggerSpiritInteraction(activeSpirit.id, 'care', '💕')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 hover:border-sky-400 active:scale-95 transition-transform duration-150 cursor-pointer"
                >
                  💕 Chăm sóc
                </button>
                <button
                  type="button"
                  onClick={() => triggerSpiritInteraction(activeSpirit.id, 'train', '✨')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 hover:border-sky-400 active:scale-95 transition-transform duration-150 cursor-pointer"
                >
                  ✨ Huấn luyện
                </button>
                <button
                  type="button"
                  onClick={() => triggerSpiritInteraction(activeSpirit.id, 'play', '🎀')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 hover:border-sky-400 active:scale-95 transition-transform duration-150 cursor-pointer"
                >
                  🎀 Chơi cùng
                </button>
              </div>

              {/* Rename & Accessory quick bar */}
              <div className="mt-2.5 pt-2.5 border-t border-sky-200/80 dark:border-sky-800/70 flex flex-wrap items-center justify-between gap-2">
                {renaming ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (renameText.trim()) {
                        interactWithSpirit(activeSpirit.id, 'rename', renameText);
                      }
                      setRenaming(false);
                    }}
                    className="flex items-center gap-1.5 w-full"
                  >
                    <input
                      type="text"
                      value={renameText}
                      onChange={(e) => setRenameText(e.target.value)}
                      placeholder="Đặt tên mới cho bé..."
                      maxLength={28}
                      autoFocus
                      className="flex-1 h-8 px-2.5 text-xs rounded-xl border border-sky-300 dark:border-sky-700 bg-white/95 dark:bg-slate-900/85 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-2.5 h-8 rounded-xl text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                    >
                      Lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenaming(false)}
                      className="px-2 h-8 rounded-xl text-xs font-bold border border-sky-200 dark:border-sky-700 bg-white/75 dark:bg-slate-900/60 cursor-pointer"
                    >
                      Hủy
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setRenameText(activeSpirit.name);
                        setRenaming(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 tbgm-permanent-black hover:border-sky-400 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Đặt tên bé</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const isInGarden = entertainment.gardenSpiritId === activeSpirit.id;
                        updateEntertainment((prev) => ({
                          ...prev,
                          gardenSpiritId: isInGarden ? null : activeSpirit.id,
                        }));
                        logSpiritEvent(
                          activeSpirit,
                          'garden',
                          isInGarden ? 'Từ vườn trở về góc Linh Thú 🏡' : 'Ra Vườn Ngọt dạo chơi 🌿'
                        );
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                        entertainment.gardenSpiritId === activeSpirit.id
                          ? 'bg-emerald-600 text-white border-transparent'
                          : 'bg-white/85 dark:bg-slate-900/75 border-emerald-300 dark:border-emerald-700 tbgm-permanent-black hover:border-emerald-500'
                      }`}
                    >
                      <span>
                        {entertainment.gardenSpiritId === activeSpirit.id
                          ? '🌿 Đang dạo vườn (Gọi về)'
                          : '🌿 Cho ra vườn dạo'}
                      </span>
                    </button>
                  </div>
                )}

                {ownedAccessories.length > 0 && (
                  <select
                    aria-label="Trang bị phụ kiện cho Linh Thú"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        interactWithSpirit(activeSpirit.id, 'equip', e.target.value);
                        logSpiritEvent(activeSpirit, 'equip', `Thay phụ kiện ${e.target.value}`);
                        e.target.value = '';
                      }
                    }}
                    className="text-xs px-2 py-1 rounded-xl border border-sky-200 dark:border-sky-800 bg-white/90 dark:bg-slate-900/80"
                  >
                    <option value="">🎀 Đeo / Tháo phụ kiện...</option>
                    {ownedAccessories.map((acc) => (
                      <option key={acc.id} value={`${acc.emoji} ${acc.name}`}>
                        {acc.emoji} {acc.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Compact Sổ Tay Thống Kê & Lịch Sử Ghé Thăm (Right inside Tab 1) */}
              {(() => {
                const activeStats = spiritJournal.statsBySpiritId[activeSpirit.id];
                const activeEmotion = getSpiritEmotionInfo(
                  activeSpirit,
                  entertainment.gardenSpiritId === activeSpirit.id
                );
                const recentLogs = spiritJournal.visitHistory.slice(0, 4);
                return (
                  <div className="mt-3 rounded-2xl border border-sky-200/90 dark:border-sky-800/80 bg-white/78 dark:bg-slate-900/58 p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPopupJournal((v) => !v)}
                        className="flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-text)] cursor-pointer"
                      >
                        <span>📊 Sổ Tay Thống Kê &amp; Ghé Thăm</span>
                        {showPopupJournal ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHandbookTab('sanctuary');
                          setSanctuarySubTab('stats');
                          setHandbookOpen(true);
                        }}
                        className="text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                      >
                        Bảng đầy đủ →
                      </button>
                    </div>

                    {showPopupJournal && (
                      <div className="space-y-2">
                        {/* 3-stat quick table */}
                        <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                          <div className="rounded-xl bg-sky-50/90 dark:bg-sky-950/50 border border-sky-200/70 p-2">
                            <div className="text-[10px] text-[var(--tbgm-muted)]">Tương tác</div>
                            <div className="font-mono-num font-bold text-sm text-[var(--tbgm-text)]">
                              {activeStats?.totalInteractions || 0}
                            </div>
                          </div>
                          <div className="rounded-xl bg-pink-50/90 dark:bg-pink-950/45 border border-pink-200/70 p-2">
                            <div className="text-[10px] text-[var(--tbgm-muted)]">Ghé thăm</div>
                            <div className="font-mono-num font-bold text-sm text-[var(--tbgm-text)]">
                              {(activeStats?.visitCount || 0) + (activeStats?.gardenCount || 0)}
                            </div>
                          </div>
                          <div className="rounded-xl bg-emerald-50/90 dark:bg-emerald-950/45 border border-emerald-200/70 p-2">
                            <div className="text-[10px] text-[var(--tbgm-muted)]">Cảm xúc</div>
                            <div className="font-bold text-[11px] text-emerald-800 dark:text-emerald-200 truncate">
                              {activeEmotion.emoji} {activeSpirit.mood}%
                            </div>
                          </div>
                        </div>

                        <div className="text-[10px] font-mono-num text-[var(--tbgm-muted)] flex items-center justify-between px-1">
                          <span>🍰 {activeStats?.feedCount || 0}</span>
                          <span>💕 {activeStats?.careCount || 0}</span>
                          <span>✨ {activeStats?.trainCount || 0}</span>
                          <span>🎀 {activeStats?.playCount || 0}</span>
                          <span>🌿 {activeStats?.gardenCount || 0}</span>
                        </div>

                        {/* Recent Visit & Activity History */}
                        <div className="space-y-1 max-h-28 overflow-y-auto pr-0.5">
                          {recentLogs.length === 0 ? (
                            <div className="text-[11px] text-[var(--tbgm-muted)] text-center py-1.5">
                              Chưa có lịch sử ghé thăm. Hãy tương tác với bé ở trên nhé!
                            </div>
                          ) : (
                            recentLogs.map((log) => (
                              <div
                                key={log.id}
                                className="flex items-center justify-between gap-2 text-[11px] px-2 py-1 rounded-lg bg-white/80 dark:bg-slate-900/65 border border-sky-100/80 dark:border-sky-900/50"
                              >
                                <span className="truncate text-[var(--tbgm-text)]">
                                  {log.spiritEmoji} <strong>{log.spiritName}</strong>: {log.actionLabel}
                                </span>
                                <span className="shrink-0 font-mono-num text-[10px] text-[var(--tbgm-muted)]">
                                  {new Date(log.timestamp).toLocaleTimeString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const nextOpen = !spiritOpen;
              setSpiritOpen(nextOpen);
              setCinemaOpen(false);
              setMusicOpen(false);
              if (nextOpen && activeSpirit) {
                logSpiritEvent(activeSpirit, 'visit', `Ghé thăm bé ${activeSpirit.name}`);
              }
            }}
            className="flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bakery-card spirit-corner-bg border border-sky-300 dark:border-sky-600 shadow-md hover:scale-105 active:scale-95 transition-transform duration-150 cursor-pointer"
            aria-label="Mở bong bóng Nuôi Linh Thú"
          >
            <span className="tbgm-spirit-avatar-float text-sm sm:text-base inline-block" aria-hidden="true">
              {activeSpirit?.emoji || '🐉'}
            </span>
            <div className="text-left leading-tight">
              <div className="text-[11px] font-bold text-[var(--tbgm-text)] whitespace-nowrap">
                Linh Thú ({entertainment.spirits.length}/{MAX_SPIRITS})
              </div>
              <div className="hidden sm:block text-[10px] text-[var(--tbgm-text)]/75 whitespace-nowrap">
                {activeSpirit ? `${activeSpirit.name} · Lv.${activeSpirit.level}` : 'Sổ tay & Gacha'}
              </div>
            </div>
          </button>
        </div>

        {/* MIDDLE BUBBLE DIRECTLY ABOVE MÁY NGHE NHẠC: 🎬 RẠP CHIẾU PHIM MINI */}
        <div className="relative">
          {(cinemaOpen || cinemaWindowMode) && (
            <div
              key="mini-cinema-shell"
              style={
                cinemaWindowMode && cinemaWinPos
                  ? { left: `${cinemaWinPos.x}px`, top: `${cinemaWinPos.y}px` }
                  : undefined
              }
              className={
                cinemaWindowMode
                  ? `fixed z-[70] overflow-hidden ${
                      cinemaWinCompact ? 'w-[300px]' : 'w-[410px]'
                    } max-w-[calc(100vw-1rem)] rounded-2xl mini-cinema-bg tbgm-permanent-white tbgm-text-color-exempt p-2.5 shadow-2xl border-2 border-purple-300/85 space-y-2 ${
                      cinemaSweetFx && cinemaPlayingActive ? 'tbgm-cinema-screen-glow' : ''
                    }`
                  : `relative overflow-x-hidden mb-2 ${
                      cinemaExpanded ? 'w-[520px]' : 'w-[355px]'
                    } max-w-[calc(100vw-1.5rem)] max-h-[80vh] overflow-y-auto rounded-3xl mini-cinema-bg tbgm-permanent-white tbgm-text-color-exempt p-4 shadow-2xl border-2 border-purple-300/75 space-y-3 ${
                      cinemaSweetFx && cinemaPlayingActive ? 'tbgm-cinema-screen-glow' : ''
                    }`
              }
            >
              {/* Sweet Floating Theater Particles Along Panel Edges When Movie Is Active */}
              {cinemaSweetFx && activeMovie && settings.animationsEnabled && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden z-0"
                >
                  {CINEMA_SWEET_PARTICLES.map((pt) => (
                    <span
                      key={pt.id}
                      className="animate-tbgm-cinema-sweet-float absolute bottom-3 select-none"
                      style={{
                        left: pt.left,
                        fontSize: cinemaWindowMode ? '12px' : '14px',
                        animationDelay: pt.delay,
                        animationDuration: pt.duration,
                      }}
                    >
                      {pt.emoji}
                    </span>
                  ))}
                </div>
              )}

              {/* Header (draggable title bar when in Floating Window Mode) */}
              <div
                onPointerDown={handleCinemaWinDragStart}
                className={`relative z-10 flex items-center justify-between gap-2 border-b border-purple-200/40 ${
                  cinemaWindowMode
                    ? 'pb-2 cursor-grab active:cursor-grabbing select-none touch-none'
                    : 'pb-2.5'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {cinemaWindowMode ? (
                    <GripHorizontal className="w-4 h-4 shrink-0 opacity-90" />
                  ) : (
                    <Film className="w-4 h-4 shrink-0" />
                  )}
                  <span className="font-display font-bold text-xs sm:text-sm truncate">
                    {cinemaWindowMode
                      ? `${activeMovie?.emoji || '🎬'} ${activeMovie?.title || 'Rạp Phim Mini'}`
                      : 'Rạp Chiếu Phim Mini'}
                  </span>
                  {!cinemaWindowMode && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full tbgm-cinema-surface border shrink-0">
                      {entertainment.watchedMovieIds.length}/{cinemaMovies.length}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!cinemaWindowMode && isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        if (showAddMiniMovie && editingMiniMovieId) {
                          setEditingMiniMovieId(null);
                          setMiniMovieTitle('');
                          setMiniMovieYt('');
                          setMiniMovieDesc('');
                          return;
                        }
                        setEditingMiniMovieId(null);
                        setShowAddMiniMovie((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition-opacity hover:opacity-90 ${
                        showAddMiniMovie ? 'tbgm-cinema-surface-active' : 'tbgm-cinema-surface'
                      }`}
                    >
                      <Plus className="w-3 h-3" />
                      <span>Phim</span>
                    </button>
                  )}

                  {cinemaWindowMode ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setCinemaLightsDimmed((v) => !v);
                          setCinemaPlayingActive(true);
                        }}
                        aria-label={cinemaLightsDimmed ? 'Bật đèn rạp' : 'Tắt đèn rạp'}
                        title={cinemaLightsDimmed ? 'Bật đèn rạp' : 'Tắt đèn rạp'}
                        className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer hover:opacity-90 ${
                          cinemaLightsDimmed ? 'tbgm-cinema-surface-active' : 'tbgm-cinema-surface'
                        }`}
                      >
                        {cinemaLightsDimmed ? (
                          <Sun className="w-3.5 h-3.5" />
                        ) : (
                          <Moon className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {activeMovie && (
                        <button
                          type="button"
                          onClick={() => handleToggleFavoriteMovie(activeMovie)}
                          aria-label={
                            isActiveMovieFavorited
                              ? 'Bỏ khỏi danh sách yêu thích'
                              : 'Lưu vào danh sách yêu thích'
                          }
                          title={isActiveMovieFavorited ? 'Đã thích' : 'Lưu xem sau'}
                          className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer hover:opacity-90 ${
                            isActiveMovieFavorited
                              ? 'tbgm-cinema-surface-active'
                              : 'tbgm-cinema-surface'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${isActiveMovieFavorited ? 'fill-current' : ''}`}
                          />
                        </button>
                      )}
                      {cinemaMovies.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={handlePrevMiniMovie}
                            aria-label="Phim trước"
                            title="Phim trước"
                            className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                          >
                            <SkipBack className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handleNextMiniMovie}
                            aria-label="Phim tiếp theo"
                            title="Phim tiếp theo"
                            className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                          >
                            <SkipForward className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleOpenExternalPip()}
                        aria-label="Tách cửa sổ ngoài trình duyệt"
                        title="Tách cửa sổ ngoài tab (PiP)"
                        className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCinemaWindowMode(false);
                          setCinemaOpen(true);
                          setSpiritOpen(false);
                          setMusicOpen(false);
                        }}
                        aria-label="Mở lại giao diện đầy đủ Rạp Phim Mini"
                        title="Mở lại Rạp Mini"
                        className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCinemaWindowMode(false);
                          setCinemaOpen(false);
                          setCinemaLightsDimmed(false);
                        }}
                        aria-label="Đóng cửa sổ xem phim"
                        title="Đóng hẳn"
                        className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={openCinemaWindowMode}
                        aria-label="Bật chế độ cửa sổ nổi"
                        title="Chế độ cửa sổ nổi (thoát giao diện vẫn xem được)"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold tbgm-cinema-surface border cursor-pointer hover:opacity-90"
                      >
                        <PictureInPicture2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Cửa sổ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleOpenExternalPip()}
                        aria-label="Tách cửa sổ ngoài tab"
                        title="Tách cửa sổ ngoài tab (PiP)"
                        className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCinemaExpanded((v) => !v)}
                        aria-label={
                          cinemaExpanded ? 'Thu nhỏ rạp chiếu phim' : 'Phóng to rạp chiếu phim'
                        }
                        title={cinemaExpanded ? 'Thu nhỏ' : 'Phóng to'}
                        className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                      >
                        {cinemaExpanded ? (
                          <Minimize2 className="w-3.5 h-3.5" />
                        ) : (
                          <Maximize2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCinemaOpen(false);
                          setCinemaLightsDimmed(false);
                        }}
                        aria-label="Đóng Rạp Chiếu Phim Mini"
                        className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Cloud Sync App <-> Web Bar for Owner inside Rạp Phim Mini */}
              {!cinemaWindowMode && isAdmin && (
                <div className="relative z-10 space-y-1.5">
                  <div className="tbgm-cinema-surface rounded-xl px-2.5 py-1.5 border flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 text-[10px] font-bold">
                      <Cloud className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {isCloudOwner
                          ? 'Cloud App ↔ Web đang bật'
                          : 'Chưa bật Cloud Sync trên máy này'}
                      </span>
                    </div>
                    {isCloudOwner ? (
                      <button
                        type="button"
                        disabled={isSyncingOwner}
                        onClick={() => void syncOwnerNow()}
                        className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold tbgm-cinema-surface-active border cursor-pointer hover:opacity-95 disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3 h-3 ${isSyncingOwner ? 'animate-spin' : ''}`} />
                        <span>{isSyncingOwner ? 'Đang khớp...' : 'Đồng bộ ngay'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={cloudSyncBusy}
                        onClick={() => void connectCloudSync()}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold tbgm-cinema-surface-active border cursor-pointer hover:opacity-95 disabled:opacity-60"
                      >
                        <Cloud className="w-3 h-3" />
                        <span>{cloudSyncBusy ? 'Đang kết nối...' : 'Kết nối Cloud'}</span>
                      </button>
                    )}
                  </div>
                  {lastCloudSyncError && (
                    <div className="rounded-xl px-2.5 py-1.5 bg-red-950/85 border border-red-400/70 text-[10px] font-bold text-red-100 leading-snug">
                      {lastCloudSyncError}
                    </div>
                  )}
                </div>
              )}

              {/* Admin Add / Edit Movie Form */}
              {!cinemaWindowMode && isAdmin && showAddMiniMovie && (
                <form
                  onSubmit={handleAddMiniMovie}
                  className="relative z-10 tbgm-cinema-surface rounded-2xl p-3 border space-y-2"
                >
                  <div className="text-xs font-bold">
                    {editingMiniMovieId ? 'Chỉnh sửa thông tin phim' : 'Thêm suất chiếu / trailer YouTube'}
                  </div>
                  <input
                    type="text"
                    required
                    value={miniMovieTitle}
                    onChange={(e) => setMiniMovieTitle(e.target.value)}
                    placeholder="Tên phim / Trailer *"
                    className="w-full h-9 px-3 rounded-xl border tbgm-cinema-input text-xs outline-none"
                  />
                  <input
                    type="url"
                    value={miniMovieYt}
                    onChange={(e) => setMiniMovieYt(e.target.value)}
                    placeholder="Link YouTube (không bắt buộc)"
                    className="w-full h-9 px-3 rounded-xl border tbgm-cinema-input text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={miniMovieDesc}
                    onChange={(e) => setMiniMovieDesc(e.target.value)}
                    placeholder="Mô tả ngắn (không bắt buộc)"
                    className="w-full h-9 px-3 rounded-xl border tbgm-cinema-input text-xs outline-none"
                  />
                  <div className="flex items-center justify-end gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddMiniMovie(false);
                        setEditingMiniMovieId(null);
                        setMiniMovieTitle('');
                        setMiniMovieYt('');
                        setMiniMovieDesc('');
                      }}
                      className="h-8 px-3 rounded-xl text-[11px] font-bold tbgm-cinema-surface border cursor-pointer hover:opacity-90"
                    >
                      Huỷ
                    </button>
                    <button
                      type="submit"
                      className="h-8 px-3.5 rounded-xl text-[11px] font-bold tbgm-cinema-surface-active border cursor-pointer hover:opacity-95"
                    >
                      {editingMiniMovieId ? 'Lưu chỉnh sửa 🎬' : 'Đăng suất chiếu 🎬'}
                    </button>
                  </div>
                </form>
              )}

              {/* Active Movie Stage (kept at stable tree position so iframe NEVER reloads when switching Panel <-> Floating Window) */}
              {activeMovie ? (
                <div
                  className={`relative z-10 tbgm-cinema-surface rounded-2xl border ${
                    cinemaWindowMode ? 'p-2 space-y-2' : 'p-3 space-y-2.5'
                  }`}
                >
                  <div
                    className={
                      cinemaWindowMode ? 'hidden' : 'flex items-start justify-between gap-2'
                    }
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl shrink-0" aria-hidden="true">
                        {activeMovie.emoji || '🎬'}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm leading-snug truncate">
                          {activeMovie.title}
                        </div>
                        <div className="text-[11px] opacity-90 truncate">
                          {activeMovie.genre} · {activeMovie.duration}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleFavoriteMovie(activeMovie)}
                        aria-label={
                          isActiveMovieFavorited
                            ? 'Bỏ khỏi phim yêu thích'
                            : 'Lưu phim yêu thích'
                        }
                        title={
                          isActiveMovieFavorited
                            ? 'Đã lưu trong danh sách yêu thích'
                            : 'Lưu để xem sau'
                        }
                        className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer hover:opacity-90 ${
                          isActiveMovieFavorited
                            ? 'tbgm-cinema-surface-active'
                            : 'tbgm-cinema-surface'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${isActiveMovieFavorited ? 'fill-current' : ''}`}
                        />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleStartEditMiniMovie(activeMovie)}
                          aria-label={`Sửa phim ${activeMovie.title}`}
                          title="Sửa phim đang chọn"
                          className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {cinemaMovies.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={handlePrevMiniMovie}
                            aria-label="Phim trước"
                            className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                          >
                            <SkipBack className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handleNextMiniMovie}
                            aria-label="Phim tiếp theo"
                            className="w-7 h-7 rounded-full tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                          >
                            <SkipForward className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Theater Screen Frame with Sweet Marquee Bulbs, Velvet Curtain Reveal & Projector Glow */}
                  <div
                    onMouseEnter={() => {
                      cinemaIframeHoverRef.current = true;
                    }}
                    onMouseLeave={() => {
                      cinemaIframeHoverRef.current = false;
                    }}
                    onPointerDown={() => setCinemaPlayingActive(true)}
                    className={`relative rounded-2xl p-1.5 border border-purple-200/55 transition-shadow ${
                      cinemaSweetFx ? 'tbgm-cinema-screen-glow' : ''
                    }`}
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(44, 11, 82, 0.78) 0%, rgba(16, 4, 34, 0.88) 100%)',
                    }}
                  >
                    {/* Top Fairy-Tale Marquee Bulbs & Live Now Showing Strip */}
                    {cinemaSweetFx && (
                      <div
                        aria-hidden="true"
                        className="flex items-center justify-between gap-1.5 px-1.5 pb-1"
                      >
                        <div className="flex items-center gap-1">
                          {CINEMA_MARQUEE_BULBS.slice(0, 4).map((idx) => (
                            <span
                              key={`top-l-${idx}`}
                              className="animate-tbgm-cinema-bulb inline-block w-1.5 h-1.5 rounded-full"
                              style={{
                                background:
                                  idx % 2 === 0
                                    ? 'radial-gradient(circle, #fef08a 0%, #f472b6 100%)'
                                    : 'radial-gradient(circle, #fbcfe8 0%, #c084fc 100%)',
                                boxShadow: '0 0 6px rgba(251, 191, 36, 0.85)',
                                animationDelay: `${idx * 0.25}s`,
                              }}
                            />
                          ))}
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-[9px] font-extrabold tracking-[0.14em] uppercase opacity-95">
                          <span className="inline-flex items-end gap-[2px] h-2.5">
                            <span
                              className="animate-tbgm-cinema-eq inline-block w-[2px] h-full rounded-full bg-pink-300"
                              style={{ animationDelay: '0s' }}
                            />
                            <span
                              className="animate-tbgm-cinema-eq inline-block w-[2px] h-full rounded-full bg-amber-200"
                              style={{ animationDelay: '0.2s' }}
                            />
                            <span
                              className="animate-tbgm-cinema-eq inline-block w-[2px] h-full rounded-full bg-purple-200"
                              style={{ animationDelay: '0.4s' }}
                            />
                          </span>
                          <span>{cinemaPlayingActive ? 'ĐANG CHIẾU · 🍿' : 'RẠP NGỌT NGÀO ✨'}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          {CINEMA_MARQUEE_BULBS.slice(4, 8).map((idx) => (
                            <span
                              key={`top-r-${idx}`}
                              className="animate-tbgm-cinema-bulb inline-block w-1.5 h-1.5 rounded-full"
                              style={{
                                background:
                                  idx % 2 === 0
                                    ? 'radial-gradient(circle, #fef08a 0%, #f472b6 100%)'
                                    : 'radial-gradient(circle, #fbcfe8 0%, #c084fc 100%)',
                                boxShadow: '0 0 6px rgba(251, 191, 36, 0.85)',
                                animationDelay: `${idx * 0.22}s`,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Screen Viewport + Velvet Side Curtain Reveal */}
                    <div className="relative rounded-xl overflow-hidden">
                      {activeMovie.youtubeId ? (
                        <div
                          className={`aspect-video w-full overflow-hidden border border-purple-200/45 bg-black rounded-xl ${
                            isDraggingCinemaWin ? 'pointer-events-none' : ''
                          }`}
                        >
                          <iframe
                            key={activeMovie.youtubeId}
                            src={`https://www.youtube.com/embed/${activeMovie.youtubeId}?playsinline=1&rel=0`}
                            title={activeMovie.title}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <div className="rounded-xl p-4 border border-purple-200/35 tbgm-cinema-surface text-center space-y-1">
                          <div className="text-3xl" aria-hidden="true">
                            {activeMovie.emoji || '🎬'}
                          </div>
                          <div className="text-xs font-bold">Suất chiếu rạp Tiệm Bánh Giấc Mơ</div>
                          <div className="text-[11px] opacity-90">
                            Bấm nút bên dưới để xem suất chiếu và nhận vé kỷ niệm
                          </div>
                        </div>
                      )}

                      {/* Parting Velvet Cinema Curtains Overlay (never blocks clicks) */}
                      {cinemaSweetFx && settings.animationsEnabled && (
                        <div
                          key={`curtain-${cinemaCurtainKey}`}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden z-10"
                        >
                          <div
                            className="animate-tbgm-cinema-curtain-left absolute inset-y-0 left-0 w-1/2"
                            style={{
                              background:
                                'repeating-linear-gradient(90deg, rgba(107, 33, 168, 0.92) 0px, rgba(168, 85, 247, 0.72) 10px, rgba(76, 29, 149, 0.94) 20px)',
                              boxShadow: 'inset -6px 0 14px rgba(15, 3, 32, 0.75)',
                            }}
                          />
                          <div
                            className="animate-tbgm-cinema-curtain-right absolute inset-y-0 right-0 w-1/2"
                            style={{
                              background:
                                'repeating-linear-gradient(90deg, rgba(76, 29, 149, 0.94) 0px, rgba(168, 85, 247, 0.72) 10px, rgba(107, 33, 168, 0.92) 20px)',
                              boxShadow: 'inset 6px 0 14px rgba(15, 3, 32, 0.75)',
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Bottom Twinkling Marquee Light Bar */}
                    {cinemaSweetFx && (
                      <div
                        aria-hidden="true"
                        className="flex items-center justify-between px-2 pt-1"
                      >
                        {CINEMA_MARQUEE_BULBS.map((idx) => (
                          <span
                            key={`bot-${idx}`}
                            className="animate-tbgm-cinema-bulb inline-block w-1.5 h-1.5 rounded-full"
                            style={{
                              background:
                                idx % 2 === 0
                                  ? 'radial-gradient(circle, #fde68a 0%, #f472b6 100%)'
                                  : 'radial-gradient(circle, #f5d0fe 0%, #a855f7 100%)',
                              boxShadow: '0 0 6px rgba(244, 114, 182, 0.85)',
                              animationDelay: `${idx * 0.18}s`,
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sweet Theater Ambiance Quick Controls (Full Panel) */}
                  {!cinemaWindowMode && (
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const nextFx = !cinemaSweetFx;
                            setCinemaSweetFx(nextFx);
                            if (nextFx) {
                              setCinemaCurtainKey((k) => k + 1);
                              setCinemaPlayingActive(true);
                            }
                          }}
                          className={`h-7 px-2.5 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 cursor-pointer hover:opacity-95 ${
                            cinemaSweetFx ? 'tbgm-cinema-surface-active' : 'tbgm-cinema-surface'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{cinemaSweetFx ? 'Hiệu ứng rạp: Bật' : 'Hiệu ứng rạp: Tắt'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextDim = !cinemaLightsDimmed;
                            setCinemaLightsDimmed(nextDim);
                            if (nextDim) {
                              setCinemaPlayingActive(true);
                              setCinemaCurtainKey((k) => k + 1);
                            }
                          }}
                          className={`h-7 px-2.5 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 cursor-pointer hover:opacity-95 ${
                            cinemaLightsDimmed
                              ? 'tbgm-cinema-surface-active'
                              : 'tbgm-cinema-surface'
                          }`}
                        >
                          {cinemaLightsDimmed ? (
                            <>
                              <Sun className="w-3 h-3" />
                              <span>Bật đèn</span>
                            </>
                          ) : (
                            <>
                              <Moon className="w-3 h-3" />
                              <span>Tắt đèn rạp</span>
                            </>
                          )}
                        </button>
                      </div>
                      <span className="text-[10px] opacity-90">🍿 Bắp ngọt sẵn sàng</span>
                    </div>
                  )}

                  {!cinemaWindowMode && activeMovie.description && (
                    <p className="text-[11px] leading-relaxed opacity-95">
                      {activeMovie.description}
                    </p>
                  )}

                  {cinemaWindowMode ? (
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          const nextCompact = !cinemaWinCompact;
                          setCinemaWinCompact(nextCompact);
                          setCinemaWinPos((prev) =>
                            prev ? clampCinemaWinPos(prev.x, prev.y, nextCompact) : prev
                          );
                        }}
                        className="h-7 px-2.5 rounded-lg text-[10px] font-bold tbgm-cinema-surface border cursor-pointer hover:opacity-90"
                      >
                        {cinemaWinCompact ? 'Cỡ vừa' : 'Thu gọn'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextFx = !cinemaSweetFx;
                          setCinemaSweetFx(nextFx);
                          if (nextFx) {
                            setCinemaCurtainKey((k) => k + 1);
                          }
                        }}
                        className={`h-7 px-2 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 cursor-pointer hover:opacity-90 ${
                          cinemaSweetFx ? 'tbgm-cinema-surface-active' : 'tbgm-cinema-surface'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{cinemaSweetFx ? 'Đèn rạp' : 'Bật FX'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleWatchMiniMovie(activeMovie)}
                        className="shrink-0 h-7 px-2.5 rounded-lg text-[10px] font-bold tbgm-cinema-surface-active border inline-flex items-center gap-1 cursor-pointer hover:opacity-95"
                      >
                        <Ticket className="w-3 h-3" />
                        <span>Nhận vé</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold min-w-0 truncate">
                        <Ticket className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{activeMovie.ticketName}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleWatchMiniMovie(activeMovie)}
                        className="shrink-0 h-8 px-3 rounded-xl text-[11px] font-bold tbgm-cinema-surface-active border inline-flex items-center gap-1 cursor-pointer hover:opacity-95 transition-opacity"
                      >
                        {entertainment.watchedMovieIds.includes(activeMovie.id) ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Xem lại (+Thưởng)</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Xem & Nhận Vé</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative z-10 tbgm-cinema-surface rounded-2xl p-4 border text-center text-xs">
                  Chưa có suất chiếu nào trong Rạp Chiếu Phim.
                </div>
              )}

              {/* Tabs & Movie List (hidden in compact Floating Window Mode) */}
              {!cinemaWindowMode && cinemaMovies.length > 0 && (
                <div className="relative z-10 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCinemaTab('all')}
                      className={`flex-1 h-8 px-2.5 rounded-xl text-[11px] font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer transition-opacity hover:opacity-95 ${
                        cinemaTab === 'all' ? 'tbgm-cinema-surface-active' : 'tbgm-cinema-surface'
                      }`}
                    >
                      <span>🎬 Tất cả ({cinemaMovies.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCinemaTab('favorites')}
                      className={`flex-1 h-8 px-2.5 rounded-xl text-[11px] font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer transition-opacity hover:opacity-95 ${
                        cinemaTab === 'favorites'
                          ? 'tbgm-cinema-surface-active'
                          : 'tbgm-cinema-surface'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          favoriteMovies.length > 0 ? 'fill-current' : ''
                        }`}
                      />
                      <span>Yêu thích ({favoriteMovies.length})</span>
                    </button>
                  </div>

                  {displayedCinemaMovies.length > 0 ? (
                    <div className="max-h-44 overflow-y-auto space-y-1.5 pr-0.5">
                      {displayedCinemaMovies.map((mov) => {
                        const isSelected = activeMovie?.id === mov.id;
                        const isWatched = entertainment.watchedMovieIds.includes(mov.id);
                        const isFav = favoriteMovieSet.has(mov.id);
                        return (
                          <div
                            key={mov.id}
                            className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl border transition-opacity ${
                              isSelected ? 'tbgm-cinema-surface-active' : 'tbgm-cinema-surface'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectMiniMovie(mov.id)}
                              className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <span className="text-base shrink-0" aria-hidden="true">
                                {mov.emoji || '🎬'}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold truncate">{mov.title}</div>
                                <div className="text-[10px] opacity-90 truncate">
                                  {mov.youtubeId ? '▶️ YouTube · ' : ''}
                                  {mov.duration}
                                  {isWatched ? ' · ✓ Đã xem' : ''}
                                </div>
                              </div>
                            </button>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleFavoriteMovie(mov)}
                                aria-label={
                                  isFav
                                    ? `Bỏ ${mov.title} khỏi yêu thích`
                                    : `Lưu ${mov.title} vào yêu thích`
                                }
                                title={isFav ? 'Đã lưu xem sau' : 'Lưu vào yêu thích'}
                                className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer hover:opacity-90 ${
                                  isFav ? 'tbgm-cinema-surface-active' : 'tbgm-cinema-surface'
                                }`}
                              >
                                <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                              </button>
                              {isAdmin && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditMiniMovie(mov)}
                                    aria-label={`Sửa phim ${mov.title}`}
                                    title="Sửa thông tin phim"
                                    className="w-7 h-7 rounded-lg tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMiniMovie(mov.id)}
                                    aria-label={`Xoá phim ${mov.title}`}
                                    title="Xoá suất chiếu"
                                    className="w-7 h-7 rounded-lg tbgm-cinema-surface border flex items-center justify-center cursor-pointer hover:opacity-90"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="tbgm-cinema-surface rounded-2xl p-3.5 border text-center space-y-1">
                      <div className="text-xs font-bold">Chưa có phim yêu thích nào ❤️</div>
                      <div className="text-[11px] opacity-90">
                        Chạm vào biểu tượng trái tim bên cạnh phim để lưu lại xem sau nhé!
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              if (cinemaWindowMode) {
                setCinemaWindowMode(false);
                setCinemaOpen(true);
                setSpiritOpen(false);
                setMusicOpen(false);
                return;
              }
              setCinemaOpen((v) => !v);
              setSpiritOpen(false);
              setMusicOpen(false);
            }}
            className="flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full mini-cinema-bg tbgm-permanent-white tbgm-text-color-exempt border border-purple-300/80 shadow-md hover:scale-105 transition-transform cursor-pointer"
            aria-label="Mở bong bóng Rạp Chiếu Phim Mini"
          >
            <span
              className={`text-sm sm:text-base ${cinemaWindowMode ? 'animate-pulse' : ''}`}
              aria-hidden="true"
            >
              🎬
            </span>
            <div className="text-left leading-tight max-w-[135px]">
              <div className="text-[11px] font-bold truncate">
                {cinemaWindowMode ? 'Đang mở Cửa sổ' : 'Rạp Phim Mini'}
              </div>
              <div className="hidden sm:block text-[10px] opacity-90 truncate">
                {activeMovie
                  ? activeMovie.title
                  : favoriteMovies.length > 0
                    ? `❤️ ${favoriteMovies.length} phim đã lưu`
                    : `${cinemaMovies.length} suất chiếu`}
              </div>
            </div>
          </button>
        </div>

        {/* BOTTOM BUBBLE DIRECTLY BELOW RẠP PHIM MINI: 🎵 MÁY NGHE NHẠC */}
        <div className="relative">
          {/* Persistent YouTube Shell: keeps ONLY the iframe alive off-screen when collapsed so audio NEVER resets while UI stays zero-cost */}
          <div
            aria-hidden={!musicOpen}
            className={
              musicOpen
                ? 'mb-2 w-[355px] max-w-[calc(100vw-1.5rem)] max-h-[78vh] overflow-y-auto rounded-3xl bakery-card music-player-bg p-4 shadow-xl border-2 border-pink-300 dark:border-pink-700/80'
                : 'fixed -left-[9999px] bottom-0 w-[320px] h-[180px] opacity-0 pointer-events-none overflow-hidden'
            }
          >
            {musicOpen && (
              <>
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-pink-200/80 dark:border-pink-800/70">
                <div className="flex items-center gap-2 min-w-0">
                  <Music className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
                  <span className="font-display font-bold text-sm truncate">
                    Máy Nghe Nhạc Tiệm Bánh
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddTrack((v) => !v);
                          setDeleteMusicMode(false);
                          setConfirmClearPresets(false);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                          showAddTrack
                            ? 'bg-[var(--tbgm-primary)] text-white'
                            : 'bg-white/70 dark:bg-rose-950/42 border border-pink-200 dark:border-pink-700 tbgm-permanent-black hover:bg-white'
                        }`}
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteMusicMode((v) => !v);
                          setShowAddTrack(false);
                          setConfirmClearPresets(false);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                          deleteMusicMode
                            ? 'bg-red-600 text-white shadow-xs'
                            : 'bg-white/85 dark:bg-rose-950/75 border border-pink-200 dark:border-pink-700 tbgm-permanent-black hover:bg-white'
                        }`}
                        title="Bật chế độ xóa vĩnh viễn nhạc đã cài sẵn hoặc nhạc đã thêm"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Xóa nhạc</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMusicOpen(false);
                      setDeleteMusicMode(false);
                      setConfirmClearPresets(false);
                    }}
                    className="w-7 h-7 rounded-xl inline-flex items-center justify-center bg-white/75 dark:bg-rose-950/65 hover:bg-white dark:hover:bg-rose-900 cursor-pointer"
                    aria-label="Thu gọn Máy Nghe Nhạc"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Guest listening permission badge (read-only playback unlocked, add/delete prohibited) */}
              {!isAdmin && (
                <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/80 dark:border-pink-800/70 text-[11px] text-[var(--tbgm-text)]/85 flex items-center justify-between gap-2">
                  <span>🎧 Chế độ nghe tự do</span>
                  <span className="text-[10px] font-semibold tbgm-permanent-black">
                    Chỉ Chủ Tiệm được thêm/xóa
                  </span>
                </div>
              )}

              {/* Quick Export / Import JSON for Music & Characters */}
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => exportBackupJson('chars-music')}
                  className="h-7 px-2 rounded-xl text-[11px] font-bold border border-pink-200 dark:border-pink-700 bg-white/80 dark:bg-rose-950/65 hover:bg-white tbgm-permanent-black inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  title="Tải về file .json gồm danh sách char & nhạc nền"
                >
                  <Download className="w-3 h-3 shrink-0" />
                  <span>Xuất file JSON</span>
                </button>
                <label
                  className="h-7 px-2 rounded-xl text-[11px] font-bold border border-pink-200 dark:border-pink-700 bg-white/80 dark:bg-rose-950/65 hover:bg-white tbgm-permanent-black inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  title="Chọn file .json để khôi phục danh sách char & nhạc nền"
                >
                  <Upload className="w-3 h-3 shrink-0" />
                  <span>Nhập file JSON</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      try {
                        const parsed = JSON.parse(await file.text());
                        importBackupJson(parsed, { conflictMode: 'overwrite' });
                      } catch {
                        pushToast('Không thể đọc tệp JSON nhạc sao lưu.', 'error');
                      }
                    }}
                  />
                </label>
              </div>

              {/* Built-in Mini Sweet Melody Player (6 curated sweet melodies for editing & relaxing) */}
              <SweetMiniMusicBar variant="panel" />

              {/* Auto-play on website entry toggle */}
              <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/80 dark:border-pink-800/70 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                    ✨ Tự động phát khi vào web
                  </div>
                  <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                    {autoPlayMusic
                      ? musicAwaitingInteraction && isPlayingMusic
                        ? 'Chạm bất kỳ đâu để mở âm thanh ngay'
                        : musicShuffleEnabled
                          ? 'Đang bật — tự động xào bài ngẫu nhiên'
                          : 'Đang bật tự động chạy nhạc nền'
                      : 'Đang tắt — chỉ phát khi bấm Play'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoPlayMusic}
                  aria-label="Bật hoặc tắt tự động phát nhạc khi vào web"
                  onClick={() => setAutoPlayMusic(!autoPlayMusic)}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    autoPlayMusic
                      ? 'bg-[var(--tbgm-primary)]'
                      : 'bg-pink-200 dark:bg-rose-900/80'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      autoPlayMusic ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* One-tap Sleep Mode: Turn OFF Music Now & Auto-Reopen at Exact 06:00 AM */}
              <div
                className={`mt-1.5 px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                  isMusicSleepingUntil6am
                    ? 'bg-indigo-50/95 dark:bg-indigo-950/65 border-indigo-300 dark:border-indigo-700'
                    : 'bg-white/80 dark:bg-rose-950/65 border-pink-200/80 dark:border-pink-800/70'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                    🌙 Tắt nhạc · Đúng 06:00 mở lại
                  </div>
                  <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                    {isMusicSleepingUntil6am
                      ? `Đang tắt nhạc · Mở đúng 06:00 (${sleepRemainingLabel})`
                      : 'Bật để tự động tắt nhạc ngay, 06:00 sáng mở lại'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isMusicSleepingUntil6am}
                  aria-label="Bật hoặc tắt chế độ tự động tắt nhạc và mở lại đúng 06:00 sáng"
                  onClick={() => setMusicSleepUntil6am(!isMusicSleepingUntil6am)}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    isMusicSleepingUntil6am
                      ? 'bg-indigo-600'
                      : 'bg-pink-200 dark:bg-rose-900/80'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      isMusicSleepingUntil6am ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Recurring Daily Auto-Off / Exact 06:00 AM On Schedule */}
              <div className="mt-1.5 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/80 dark:border-pink-800/70 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                      ⏰ Lịch hằng ngày: Tắt {offTimeStr} · Mở 06:00
                    </div>
                    <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                      {!musicAutoScheduleEnabled
                        ? 'Đang tắt hẹn giờ hằng ngày'
                        : isMusicQuietWindow
                          ? `🌙 Đang nghỉ (${offTimeStr}–06:00) · Tự bật đúng 06:00`
                          : `☀️ Giờ mở nhạc (06:00–${offTimeStr})`}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={musicAutoScheduleEnabled}
                    aria-label="Bật hoặc tắt lịch tự động tắt nhạc hằng ngày và bật lại đúng 06:00"
                    onClick={() => setMusicAutoScheduleEnabled(!musicAutoScheduleEnabled)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      musicAutoScheduleEnabled
                        ? 'bg-indigo-500'
                        : 'bg-pink-200 dark:bg-rose-900/80'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        musicAutoScheduleEnabled ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                {musicAutoScheduleEnabled && (
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-pink-200/60 dark:border-pink-800/50 text-[10px]">
                    <label
                      htmlFor="tbgm-music-off-time"
                      className="font-semibold text-[var(--tbgm-muted)]"
                    >
                      Giờ tự tắt nhạc mỗi ngày:
                    </label>
                    <input
                      id="tbgm-music-off-time"
                      type="time"
                      value={offTimeStr}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d{2}:\d{2}$/.test(val)) {
                          const [h, m] = val.split(':').map(Number);
                          setMusicOffTime(h, m);
                        }
                      }}
                      className="h-6 px-1.5 rounded-lg border border-pink-200 dark:border-pink-700 bg-white/95 dark:bg-rose-950/80 font-mono-num text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* Shuffle / Random Playback Toggle */}
              <div className="mt-1.5 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/80 dark:border-pink-800/70 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                    🔀 Xào phát ngẫu nhiên
                  </div>
                  <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                    {musicShuffleEnabled
                      ? 'Vào web & qua bài tự chọn ngẫu nhiên không lặp'
                      : 'Đang tắt — phát lần lượt từ #01 theo danh sách'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={musicShuffleEnabled}
                  aria-label="Bật hoặc tắt chế độ xào phát nhạc ngẫu nhiên"
                  onClick={() => setMusicShuffleEnabled(!musicShuffleEnabled)}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    musicShuffleEnabled
                      ? 'bg-[var(--tbgm-primary)]'
                      : 'bg-pink-200 dark:bg-rose-900/80'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      musicShuffleEnabled ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Admin-only Permanent Delete Mode Banner (Preset & Custom Tracks) */}
              {isAdmin && deleteMusicMode && (
                <div className="mt-2.5 p-3 rounded-2xl bg-red-50/95 dark:bg-red-950/75 border border-red-300 dark:border-red-700/80 space-y-2 backdrop-blur-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tbgm-permanent-black">
                      🗑️ Chế độ xóa vĩnh viễn nhạc
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteMusicMode(false);
                        setConfirmClearPresets(false);
                      }}
                      className="text-[11px] font-bold tbgm-permanent-black hover:underline cursor-pointer"
                    >
                      Xong
                    </button>
                  </div>
                  <p className="text-[11px] tbgm-permanent-black leading-snug">
                    Bấm biểu tượng thùng rác bên từng bài để xóa vĩnh viễn. Nhạc cài sẵn sau khi xóa sẽ không tự hiện lại nữa.
                  </p>
                  {presetTrackCount > 0 ? (
                    confirmClearPresets ? (
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          disabled={musicBusy}
                          onClick={() => void handleClearAllPresets()}
                          className="flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                        >
                          {musicBusy ? 'Đang xóa...' : `Xác nhận xóa vĩnh viễn ${presetTrackCount} bài cài sẵn`}
                        </button>
                        <button
                          type="button"
                          disabled={musicBusy}
                          onClick={() => setConfirmClearPresets(false)}
                          className="py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-white/90 dark:bg-black/40 border border-red-200 dark:border-red-800 cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={musicBusy}
                        onClick={() => setConfirmClearPresets(true)}
                        className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                      >
                        Xóa vĩnh viễn toàn bộ nhạc cài sẵn ({presetTrackCount} bài)
                      </button>
                    )
                  ) : (
                    <div className="text-[11px] font-semibold tbgm-permanent-black">
                      ✓ Toàn bộ nhạc cài sẵn đã được xóa vĩnh viễn.
                    </div>
                  )}
                </div>
              )}

              {/* Admin-only Add YouTube Track form */}
              {showAddTrack && isAdmin && (
                <form
                  onSubmit={(e) => void handleAddTrack(e)}
                  className="mt-2.5 p-3 rounded-2xl bg-white/68 dark:bg-rose-950/42 border border-pink-200 dark:border-pink-800 space-y-2 backdrop-blur-xs"
                >
                  <div className="text-xs font-bold text-[var(--tbgm-primary)]">
                    Chủ Tiệm thêm nhạc (chia sẻ cho toàn bộ khách nghe)
                  </div>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Tên bài hát *"
                    maxLength={120}
                    className="w-full h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                  />
                  <input
                    type="text"
                    value={newArtist}
                    onChange={(e) => setNewArtist(e.target.value)}
                    placeholder="Ca sĩ / Nguồn"
                    maxLength={80}
                    className="w-full h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                  />
                  <input
                    type="url"
                    value={newYoutubeUrl}
                    onChange={(e) => setNewYoutubeUrl(e.target.value)}
                    placeholder="Link YouTube (https://youtube.com/watch?v=...)"
                    maxLength={300}
                    className="w-full h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                  />
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-[var(--tbgm-muted)]">
                      Thể loại nhạc
                    </label>
                    <select
                      value={newGenre}
                      onChange={(e) => setNewGenre(e.target.value as MusicGenre)}
                      aria-label="Chọn thể loại nhạc"
                      className="w-full h-8 px-2.5 text-xs font-semibold rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35 text-[var(--tbgm-text)]"
                    >
                      {MUSIC_GENRE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.emoji} {opt.value}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={newPlaylist}
                      onChange={(e) => setNewPlaylist(e.target.value)}
                      placeholder="Tên playlist"
                      maxLength={60}
                      className="h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                    />
                    <input
                      type="text"
                      value={newZone}
                      onChange={(e) => setNewZone(e.target.value)}
                      placeholder="Khu vực phát"
                      maxLength={60}
                      className="h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                    />
                  </div>
                  {addError && <p className="text-[11px] text-red-600 dark:text-red-300 font-semibold">{addError}</p>}
                  <button
                    type="submit"
                    disabled={musicBusy}
                    className="w-full py-1.5 rounded-xl text-xs font-bold bakery-btn-primary disabled:opacity-60 cursor-pointer"
                  >
                    {musicBusy ? 'Đang lưu...' : 'Thêm & Chia Sẻ Nhạc'}
                  </button>
                </form>
              )}

              {/* Now Playing card header (only mounted when panel is open) */}
              {currentTrack ? (
                <div className="mt-3 p-3 rounded-t-2xl bg-white/80 dark:bg-rose-950/65 border border-b-0 border-pink-200/90 dark:border-pink-800/80">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {trackCodeMap.get(currentTrack.id) && (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold font-mono tabular-nums bg-pink-100/90 dark:bg-pink-900/70 text-[var(--tbgm-primary)] border border-pink-200/90 dark:border-pink-700/70">
                            {trackCodeMap.get(currentTrack.id)}
                          </span>
                        )}
                        <span className="text-xs font-bold truncate">{currentTrack.title}</span>
                      </div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate mt-0.5">
                        {currentTrack.artist} · {currentTrack.zone}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteTrack(currentTrack.id)}
                      className="p-1 cursor-pointer"
                      aria-label="Yêu thích bài hát"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          entertainment.favoriteTrackIds.includes(currentTrack.id)
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-rose-400'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 p-4 rounded-2xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/90 dark:border-pink-800/80 text-center text-xs text-[var(--tbgm-muted)]">
                  Chưa có bài hát nào trong Máy Nghe Nhạc.
                  {isAdmin && ' Bấm "+ Thêm" để tải nhạc mới chia sẻ cho toàn tiệm!'}
                </div>
              )}
              </>
            )}

                  {/* Single Persistent YouTube Embed — stays in exact same sibling slot & never unmounts when closing/opening panel */}
                  {currentTrack?.youtubeId && shouldRenderYoutubeFrame && (
                    <div
                      className={
                        musicOpen
                          ? 'px-3 pb-2 bg-white/80 dark:bg-rose-950/65 border-x border-pink-200/90 dark:border-pink-800/80'
                          : 'w-full h-full'
                      }
                    >
                      <div className="rounded-xl overflow-hidden border border-pink-200 dark:border-pink-800 aspect-video bg-black">
                        <iframe
                          key={`yt-persistent-${currentTrack.id}-${currentTrack.youtubeId}`}
                          ref={ytIframeRef}
                          src={youtubeEmbedSrc}
                          title={currentTrack.title}
                          className="w-full h-full"
                          allow="autoplay; encrypted-media"
                          allowFullScreen
                          onLoad={() => {
                            registerYoutubeListener();
                            sendYoutubeCommand('setVolume', [Math.round(musicVolume * 100)]);
                            if (isPlayingMusic && !sealBgmActive) {
                              sendYoutubeCommand('unMute');
                              sendYoutubeCommand('playVideo');
                            } else {
                              sendYoutubeCommand('pauseVideo');
                            }
                          }}
                        />
                      </div>
                    </div>
                  )}

            {musicOpen && (
              <>
                  {/* Playback controls — fully unlocked for both guests and Chủ Tiệm */}
                  {currentTrack && (
                  <div className="p-3 pt-1 rounded-b-2xl bg-white/80 dark:bg-rose-950/65 border border-t-0 border-pink-200/90 dark:border-pink-800/80">
                    <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={prevTrack}
                        className="w-7 h-7 rounded-full border border-pink-200 dark:border-pink-700 bg-white/80 dark:bg-black/30 inline-flex items-center justify-center hover:bg-white cursor-pointer"
                        aria-label="Bài trước"
                      >
                        <SkipBack className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={togglePlayMusic}
                        className="w-8 h-8 rounded-full bakery-btn-primary inline-flex items-center justify-center cursor-pointer"
                        aria-label={isPlayingMusic ? 'Tạm dừng nhạc' : 'Phát nhạc'}
                      >
                        {isPlayingMusic ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={nextTrack}
                        className="w-7 h-7 rounded-full border border-pink-200 dark:border-pink-700 bg-white/80 dark:bg-black/30 inline-flex items-center justify-center hover:bg-white cursor-pointer"
                        aria-label={musicShuffleEnabled ? 'Xào bài ngẫu nhiên tiếp theo' : 'Bài tiếp theo'}
                      >
                        <SkipForward className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setMusicShuffleEnabled(!musicShuffleEnabled)}
                        aria-pressed={musicShuffleEnabled}
                        title={
                          musicShuffleEnabled
                            ? 'Đang bật xào nhạc ngẫu nhiên (Bấm để tắt)'
                            : 'Đang phát tuần tự (Bấm để bật xào nhạc ngẫu nhiên)'
                        }
                        aria-label="Xào phát nhạc ngẫu nhiên"
                        className={`w-7 h-7 rounded-full border inline-flex items-center justify-center cursor-pointer transition-colors ${
                          musicShuffleEnabled
                            ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                            : 'border-pink-200 dark:border-pink-700 bg-white/80 dark:bg-black/30 text-[var(--tbgm-muted)] hover:bg-white'
                        }`}
                      >
                        <Shuffle className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 w-28">
                      <Volume2 className="w-3.5 h-3.5 text-[var(--tbgm-muted)] shrink-0" />
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={musicVolume}
                        onChange={(e) => setMusicVolume(Number(e.target.value))}
                        aria-label="Âm lượng nhạc"
                        className="w-full accent-rose-500 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Inner Music List Window with HaruPlayer 2000 Artwork + Clearly Transparent Overlay */}
              <div className="mt-3 relative rounded-2xl overflow-hidden border border-purple-200/90 dark:border-pink-700/80 shadow-sm">
                <div
                  className="absolute inset-0 bg-cover bg-center pointer-events-none"
                  style={{
                    backgroundImage:
                      "url('/assets/aistudio/Screenshot_20261202_093902_Pinterest_6e2176bc.jpg')",
                  }}
                  aria-hidden="true"
                />
                <div className="relative z-10 p-2.5 bg-white/10">
                  {/* Genre Tab Filter Bar (Nhạc Việt · Nhạc Trung · Nhạc Hàn · Nhạc Nhật · Nhạc Âu Mỹ · Other Music) */}
                  {entertainment.musicTracks.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-extrabold tbgm-permanent-black [text-shadow:0_1px_0_rgba(255,255,255,0.95)] px-0.5">
                        Phân loại thể loại nhạc
                      </div>
                      <div
                        className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-1"
                        role="tablist"
                        aria-label="Lọc bài hát theo thể loại nhạc"
                      >
                        {MUSIC_GENRE_TABS.map((tab) => {
                          const active = genreFilter === tab.id;
                          const count = genreCounts[tab.id];
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setGenreFilter(tab.id)}
                              className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-colors tabular-nums ${
                                active
                                  ? 'bg-[var(--tbgm-primary)]/85 text-white border-white/80 shadow-xs'
                                  : 'bg-white/25 hover:bg-white/40 border-white/65 tbgm-permanent-black [text-shadow:0_1px_0_rgba(255,255,255,0.92)]'
                              }`}
                            >
                              {tab.emoji} {tab.label} ({count})
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Transparent Track List */}
                  <div className="mt-2 max-h-56 overflow-y-auto space-y-1.5 pr-0.5">
                    {filteredTracks.map((track) => {
                      const active = track.id === currentTrackId;
                      const trackGenre = trackGenreMap.get(track.id) || 'Other Music';
                      const trackCode = trackCodeMap.get(track.id) || '#00';
                      const isPreset =
                        track.isPreset ||
                        ['track-1', 'track-2', 'track-3', 'track-4'].includes(track.id);
                      return (
                        <div
                          key={track.id}
                          className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl text-xs transition-colors border ${
                            deleteMusicMode && isAdmin
                              ? 'bg-red-100/55 border-red-300/85'
                              : active
                              ? 'bg-white/45 border-pink-400 font-bold shadow-xs'
                              : 'bg-white/22 hover:bg-white/38 border-white/65'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => playTrack(track.id)}
                            className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer"
                          >
                            <span
                              className={`shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold font-mono tabular-nums border ${
                                active
                                  ? 'bg-[var(--tbgm-primary)]/90 text-white border-white/75'
                                  : 'bg-white/45 text-[var(--tbgm-primary)] border-white/75'
                              }`}
                            >
                              {trackCode}
                            </span>
                            <span className="flex-1 min-w-0 flex flex-col">
                              <span className="truncate font-bold tbgm-permanent-black [text-shadow:0_1px_0_rgba(255,255,255,0.92)]">
                                {track.youtubeId ? '▶️ ' : '🎵 '}
                                {track.title}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-900/85 [text-shadow:0_1px_0_rgba(255,255,255,0.9)] truncate">
                                {trackGenre}
                                {track.artist ? ` · ${track.artist}` : ''}
                              </span>
                            </span>
                          </button>

                          {isAdmin && deleteMusicMode && (
                            <span
                              className={`shrink-0 px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                                isPreset
                                  ? 'bg-amber-100/85 tbgm-permanent-black'
                                  : 'bg-pink-100/85 tbgm-permanent-black'
                              }`}
                            >
                              {isPreset ? 'Cài sẵn' : 'Đã thêm'}
                            </span>
                          )}

                          {isAdmin && (
                            <button
                              type="button"
                              disabled={musicBusy}
                              onClick={() => void handleDeleteSingleTrack(track.id)}
                              className={`inline-flex items-center gap-1 rounded-lg transition-colors cursor-pointer disabled:opacity-50 shrink-0 ${
                                deleteMusicMode
                                  ? 'px-2 py-1 text-[10px] font-bold bg-red-600 text-white hover:bg-red-700'
                                  : 'p-1 text-rose-600 hover:text-red-700 bg-white/40 hover:bg-white/65'
                              }`}
                              aria-label={`Xóa vĩnh viễn bài ${track.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              {deleteMusicMode && <span>Xóa</span>}
                            </button>
                          )}
                        </div>
                      );
                    })}
                    {filteredTracks.length === 0 && entertainment.musicTracks.length > 0 && (
                      <div className="py-3 text-center text-[11px] font-bold tbgm-permanent-black [text-shadow:0_1px_0_rgba(255,255,255,0.92)] bg-white/30 border border-white/65 rounded-xl">
                        Chưa có bài hát nào thuộc thể loại “{genreFilter}”.
                      </div>
                    )}
                  </div>
                </div>
              </div>
              </>
            )}
            </div>

          <button
            type="button"
            onClick={() => {
              const nextOpen = !musicOpen;
              setMusicOpen(nextOpen);
              setSpiritOpen(false);
              setCinemaOpen(false);
              if (nextOpen) {
                void refreshSharedMusicTracks();
              } else {
                setDeleteMusicMode(false);
                setConfirmClearPresets(false);
              }
            }}
            className="flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bakery-card music-player-bg border border-pink-300 dark:border-pink-600 shadow-md hover:scale-105 transition-transform cursor-pointer"
            aria-label="Mở bong bóng Máy Nghe Nhạc"
          >
            <span
              className={`text-sm sm:text-base ${
                (isPlayingMusic && !musicAwaitingInteraction) || sweetMini.isPlaying
                  ? 'animate-pulse'
                  : ''
              }`}
              aria-hidden="true"
            >
              {sweetMini.isPlaying
                ? sweetMini.currentTrack.emoji
                : !isPlayingMusic && isMusicSleepingUntil6am
                  ? '🌙'
                  : '🎵'}
            </span>
            <div className="text-left leading-tight max-w-[135px]">
              <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                {sweetMini.isPlaying
                  ? 'Nhạc ngọt ngào'
                  : isPlayingMusic
                    ? musicAwaitingInteraction
                      ? 'Chạm để phát'
                      : 'Đang phát'
                    : isMusicSleepingUntil6am
                      ? 'Chờ 06:00 mở'
                      : 'Máy Nghe Nhạc'}
              </div>
              <div className="hidden sm:block text-[10px] text-[var(--tbgm-text)]/75 truncate">
                {sweetMini.isPlaying
                  ? sweetMini.currentTrack.title
                  : !isPlayingMusic && isMusicSleepingUntil6am
                    ? `Tự bật 06:00 (${sleepRemainingLabel})`
                    : currentTrack?.title || 'Nhạc nền tiệm bánh'}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* FULL SỔ TAY & BÁCH KHOA NHẬN NUÔI LINH THÚ MODAL */}
      {handbookOpen && (
        <div
          className="tbgm-spirit-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50"
          onClick={() => setHandbookOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="tbgm-spirit-modal-enter w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl bakery-card spirit-corner-bg border-2 border-sky-300 dark:border-sky-700 shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-6 pb-3.5 border-b border-sky-200/80 dark:border-sky-800/70 bg-white/75 dark:bg-slate-900/55 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg sm:text-2xl flex items-center gap-2 text-[var(--tbgm-text)]">
                    <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>Góc Linh Thú & Hồ Sơ Chi Tiết ({entertainment.spirits.length}/{MAX_SPIRITS} bé)</span>
                  </h2>
                  <p className="text-xs text-[var(--tbgm-text)]/80 mt-0.5">
                    Xem hồ sơ chi tiết từng bé, tự do đặt tên riêng và nhận nuôi đủ {SPIRIT_SPECIES_CATALOG.length} loài Linh Thú mới.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHandbookOpen(false)}
                  className="w-9 h-9 rounded-xl border border-sky-200 dark:border-sky-700 bg-white/80 dark:bg-slate-900/70 inline-flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Đóng sổ tay"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 2 Standalone Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHandbookTab('sanctuary')}
                  className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    handbookTab === 'sanctuary'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-white/80 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)]'
                  }`}
                >
                  🐾 Sổ Tay, Thống Kê &amp; Hồ Sơ ({entertainment.spirits.length})
                </button>
                <button
                  type="button"
                  onClick={() => setHandbookTab('gacha')}
                  className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    handbookTab === 'gacha'
                      ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 text-white shadow-sm'
                      : 'bg-white/80 dark:bg-slate-900/70 border border-pink-200 dark:border-pink-800 text-[var(--tbgm-text)]'
                  }`}
                >
                  🥚 Gacha Linh Thú &amp; Sổ Tay Ấp Trứng
                </button>
              </div>
            </div>

            {/* Modal Scroll Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {handbookTab === 'gacha' ? (
                <Suspense
                  fallback={
                    <div className="py-10 text-center text-sm font-semibold text-pink-700">
                      🥚 Đang mở vườn ấp trứng Gacha Linh Thú...
                    </div>
                  }
                >
                  <SpiritGachaView embedded onBack={() => setHandbookTab('sanctuary')} />
                </Suspense>
              ) : (
                <div className="space-y-4">
                  {/* Sub-view Switcher inside Tab 1 */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSanctuarySubTab('stats')}
                      className={`h-9 px-3.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                        sanctuarySubTab === 'stats'
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)] hover:border-sky-400'
                      }`}
                    >
                      📊 Bảng Thống Kê &amp; Lịch Sử Ghé Thăm
                    </button>
                    <button
                      type="button"
                      onClick={() => setSanctuarySubTab('owned')}
                      className={`h-9 px-3.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                        sanctuarySubTab === 'owned'
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)] hover:border-sky-400'
                      }`}
                    >
                      🐾 Bé Đang Nuôi ({entertainment.spirits.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSanctuarySubTab('catalog')}
                      className={`h-9 px-3.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                        sanctuarySubTab === 'catalog'
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)] hover:border-sky-400'
                      }`}
                    >
                      ✨ Nhận Nuôi &amp; Hồ Sơ {SPIRIT_SPECIES_CATALOG.length} Loài Mới
                    </button>
                  </div>

                  {sanctuarySubTab === 'stats' ? (
                    (() => {
                      const totalInteractionsAll = entertainment.spirits.reduce(
                        (sum, sp) =>
                          sum + (spiritJournal.statsBySpiritId[sp.id]?.totalInteractions || 0),
                        0
                      );
                      const totalVisitsAll = entertainment.spirits.reduce((sum, sp) => {
                        const st = spiritJournal.statsBySpiritId[sp.id];
                        return sum + (st?.visitCount || 0) + (st?.gardenCount || 0);
                      }, 0);
                      const happyCount = entertainment.spirits.filter((sp) => sp.mood >= 75).length;

                      return (
                        <div className="space-y-3.5">
                          {/* Compact Overview Strip */}
                          <div className="grid grid-cols-3 gap-2 sm:gap-3">
                            <div className="rounded-2xl p-2.5 sm:p-3.5 border border-sky-200 dark:border-sky-800 bg-white/85 dark:bg-slate-900/65">
                              <div className="text-[11px] font-semibold text-[var(--tbgm-muted)] truncate">
                                Tương tác
                              </div>
                              <div className="font-mono-num font-bold text-lg sm:text-2xl text-sky-700 dark:text-sky-300 mt-0.5">
                                {totalInteractionsAll.toLocaleString('vi-VN')}
                              </div>
                            </div>
                            <div className="rounded-2xl p-2.5 sm:p-3.5 border border-pink-200 dark:border-pink-800 bg-white/85 dark:bg-slate-900/65">
                              <div className="text-[11px] font-semibold text-[var(--tbgm-muted)] truncate">
                                Ghé &amp; dạo vườn
                              </div>
                              <div className="font-mono-num font-bold text-lg sm:text-2xl text-pink-700 dark:text-pink-300 mt-0.5">
                                {totalVisitsAll.toLocaleString('vi-VN')}
                              </div>
                            </div>
                            <div className="rounded-2xl p-2.5 sm:p-3.5 border border-emerald-200 dark:border-emerald-800 bg-white/85 dark:bg-slate-900/65">
                              <div className="text-[11px] font-semibold text-[var(--tbgm-muted)] truncate">
                                Đang vui vẻ
                              </div>
                              <div className="font-mono-num font-bold text-lg sm:text-2xl text-emerald-700 dark:text-emerald-300 mt-0.5">
                                {happyCount}/{entertainment.spirits.length}
                              </div>
                            </div>
                          </div>

                          {/* Detailed Spirit Stats List (responsive, zero horizontal clipping) */}
                          <div className="rounded-2xl border border-sky-200/90 dark:border-sky-800/80 bg-white/85 dark:bg-slate-900/65 overflow-hidden">
                            <div className="px-3.5 sm:px-4 py-2.5 border-b border-sky-200/70 dark:border-sky-800/60 flex items-center justify-between gap-2">
                              <h3 className="font-bold text-xs sm:text-sm text-[var(--tbgm-text)] truncate">
                                📊 Thống Kê Tương Tác &amp; Cảm Xúc Linh Thú
                              </h3>
                              <span className="shrink-0 text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                                {entertainment.spirits.length} bé
                              </span>
                            </div>
                            <div className="divide-y divide-sky-100 dark:divide-sky-900/50">
                              {entertainment.spirits.map((sp) => {
                                const st = spiritJournal.statsBySpiritId[sp.id];
                                const emotion = getSpiritEmotionInfo(
                                  sp,
                                  entertainment.gardenSpiritId === sp.id
                                );
                                const visitsCount = (st?.visitCount || 0) + (st?.gardenCount || 0);
                                const lastVisitedLabel = st?.lastVisitedAt
                                  ? new Date(st.lastVisitedAt).toLocaleString('vi-VN', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      day: '2-digit',
                                      month: '2-digit',
                                    })
                                  : 'Chưa ghi nhận';

                                return (
                                  <div
                                    key={sp.id}
                                    className="px-3.5 py-2.5 sm:px-4 sm:py-3 hover:bg-sky-50/55 dark:hover:bg-slate-800/40 transition-colors space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 min-w-0 flex-1">
                                        <span className="text-xl shrink-0">{sp.emoji}</span>
                                        <div className="min-w-0">
                                          <div className="font-bold text-xs sm:text-sm text-[var(--tbgm-text)] truncate">
                                            {sp.name}
                                          </div>
                                          <div className="text-[10px] font-mono-num text-[var(--tbgm-muted)] truncate">
                                            Lv.{sp.level} · {sp.species}
                                          </div>
                                        </div>
                                      </div>

                                      <span
                                        className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] sm:text-[11px] font-bold ${emotion.badgeClass}`}
                                      >
                                        <span>{emotion.emoji}</span>
                                        <span>{emotion.label}</span>
                                      </span>
                                    </div>

                                    <div className="pl-7 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-mono-num">
                                      <span className="text-[var(--tbgm-muted)] whitespace-nowrap">
                                        Vui {sp.mood}% · No {sp.hunger}%
                                      </span>
                                      <span className="font-semibold text-sky-700 dark:text-sky-300 whitespace-nowrap">
                                        {st?.totalInteractions || 0} lần (🍰{st?.feedCount || 0} · 💕
                                        {st?.careCount || 0} · ✨{st?.trainCount || 0} · 🎀
                                        {st?.playCount || 0})
                                      </span>
                                      <span className="text-[var(--tbgm-muted)] whitespace-nowrap">
                                        {visitsCount} lượt · {lastVisitedLabel}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Chronological Visit & Activity History */}
                          <div className="rounded-2xl border border-sky-200/90 dark:border-sky-800/80 bg-white/85 dark:bg-slate-900/65 p-4 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold text-sm text-[var(--tbgm-text)]">
                                📜 Lịch Sử Ghé Thăm &amp; Tương Tác Gần Đây
                              </h3>
                              <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                                {spiritJournal.visitHistory.length} nhật ký
                              </span>
                            </div>
                            {spiritJournal.visitHistory.length === 0 ? (
                              <div className="text-xs text-[var(--tbgm-muted)] py-4 text-center">
                                Chưa có nhật ký ghé thăm nào. Hãy mở góc Linh Thú hoặc chăm sóc các bé nhé!
                              </div>
                            ) : (
                              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                                {spiritJournal.visitHistory.map((log) => (
                                  <div
                                    key={log.id}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-100 dark:border-sky-900/60 bg-white/90 dark:bg-slate-950/50 px-3 py-2 text-xs"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="text-lg shrink-0">{log.spiritEmoji}</span>
                                      <div className="min-w-0">
                                        <span className="font-bold text-[var(--tbgm-text)]">
                                          {log.spiritName}
                                        </span>{' '}
                                        <span className="text-[var(--tbgm-text)]/85">
                                          — {log.actionLabel}
                                        </span>
                                        <span className="ml-2 text-[10px] font-semibold text-pink-700 dark:text-pink-300">
                                          ({log.emotionEmoji} {log.emotionLabel})
                                        </span>
                                      </div>
                                    </div>
                                    <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)] shrink-0">
                                      {new Date(log.timestamp).toLocaleString('vi-VN', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        day: '2-digit',
                                        month: '2-digit',
                                      })}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()
                  ) : sanctuarySubTab === 'owned' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {entertainment.spirits.map((sp) => {
                    const prof = getSpiritProfile(sp);
                    const isActive = sp.id === activeSpirit?.id;
                    const isEditingName = handbookRenameId === sp.id;
                    return (
                      <div
                        key={sp.id}
                        className="tbgm-perf-grid-card rounded-2xl p-4 border border-sky-200/90 dark:border-sky-800/80 bg-white/80 dark:bg-slate-900/60 space-y-3 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 border border-white/80 shadow-xs"
                              style={{ backgroundColor: `${sp.color}aa` }}
                            >
                              {sp.emoji}
                            </div>
                            <div className="min-w-0 flex-1">
                              {isEditingName ? (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    if (handbookRenameText.trim()) {
                                      interactWithSpirit(sp.id, 'rename', handbookRenameText);
                                    }
                                    setHandbookRenameId(null);
                                  }}
                                  className="flex items-center gap-1"
                                >
                                  <input
                                    type="text"
                                    value={handbookRenameText}
                                    onChange={(e) => setHandbookRenameText(e.target.value)}
                                    maxLength={28}
                                    autoFocus
                                    placeholder="Nhập tên bé..."
                                    className="w-full min-w-0 h-8 px-2 text-xs rounded-lg border border-sky-400 bg-white dark:bg-slate-900 focus:outline-none"
                                  />
                                  <button
                                    type="submit"
                                    className="h-8 px-2 rounded-lg bg-sky-600 text-white text-xs font-bold shrink-0 cursor-pointer"
                                    aria-label="Lưu tên"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setHandbookRenameId(null)}
                                    className="h-8 px-2 rounded-lg border border-sky-200 dark:border-sky-700 text-xs shrink-0 cursor-pointer"
                                    aria-label="Hủy"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </form>
                              ) : (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-display font-bold text-base truncate">
                                    {sp.name} {sp.favorite ? '♡' : ''}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setHandbookRenameId(sp.id);
                                      setHandbookRenameText(sp.name);
                                    }}
                                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/60 text-[10px] font-bold tbgm-permanent-black hover:border-sky-400 cursor-pointer"
                                    title="Đổi tên bé"
                                  >
                                    <Edit3 className="w-2.5 h-2.5" />
                                    <span>Đặt tên</span>
                                  </button>
                                </div>
                              )}
                              <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                                {sp.species} · Hệ {sp.element}
                              </div>
                              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                <span
                                  className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${RARITY_STYLES[prof.rarity]}`}
                                >
                                  {prof.rarity}
                                </span>
                                <span className="text-[11px] font-mono-num font-bold tbgm-permanent-black">
                                  Lv.{sp.level} ({sp.exp}/100) · GĐ {sp.evolutionStage}/3
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              updateEntertainment((prev) => ({ ...prev, activeSpiritId: sp.id }))
                            }
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
                              isActive
                                ? 'bg-sky-600 text-white'
                                : 'border border-sky-300 dark:border-sky-700 tbgm-permanent-black hover:bg-sky-50 dark:hover:bg-sky-950/50'
                            }`}
                          >
                            {isActive ? 'Đang đồng hành' : 'Chọn bé'}
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="p-2 rounded-xl bg-sky-50/80 dark:bg-sky-950/45 border border-sky-100 dark:border-sky-900/60">
                            <div className="text-[11px] text-[var(--tbgm-muted)]">No bụng</div>
                            <div className="font-mono-num font-bold">{sp.hunger}%</div>
                          </div>
                          <div className="p-2 rounded-xl bg-sky-50/80 dark:bg-sky-950/45 border border-sky-100 dark:border-sky-900/60">
                            <div className="text-[11px] text-[var(--tbgm-muted)]">Tâm trạng</div>
                            <div className="font-mono-num font-bold">{sp.mood}%</div>
                          </div>
                          <div className="p-2 rounded-xl bg-sky-50/80 dark:bg-sky-950/45 border border-sky-100 dark:border-sky-900/60">
                            <div className="text-[11px] text-[var(--tbgm-muted)]">Thân thiết</div>
                            <div className="font-mono-num font-bold">{sp.affection}%</div>
                          </div>
                        </div>

                        {/* Full Detailed Profile */}
                        <div className="text-xs space-y-1.5 text-[var(--tbgm-text)]/85 bg-sky-50/55 dark:bg-slate-900/60 p-3 rounded-xl border border-sky-100 dark:border-sky-900/50">
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Tính cách:</strong>{' '}
                            {prof.personality}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Môi trường sống:</strong>{' '}
                            {prof.habitat}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Món yêu thích:</strong>{' '}
                            {prof.favoriteFood}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Chuỗi tiến hóa:</strong>{' '}
                            {prof.evolutionNames.join(' → ')}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Kỹ năng:</strong>{' '}
                            {sp.skills.join(' · ')}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Phụ kiện:</strong>{' '}
                            {sp.accessories.length > 0 ? sp.accessories.join(', ') : 'Chưa trang bị'}
                          </div>
                          <p className="pt-1 border-t border-sky-200/60 dark:border-sky-800/50 text-[var(--tbgm-muted)] leading-relaxed">
                            {prof.bio}
                          </p>
                          <div className="text-[11px] text-[var(--tbgm-muted)]">
                            Ngày nhận nuôi: {formatDateVi(sp.adoptedAt)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Search & Category Filters */}
                  <div className="p-3.5 rounded-2xl bg-white/68 dark:bg-slate-900/45 border border-sky-200/90 dark:border-sky-800/80 space-y-2.5">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder="Tìm linh thú theo tên loài, emoji (VD: 🦊, 🐬, 🦋), tính cách, nơi sống..."
                        className="w-full h-10 pl-9 pr-3 rounded-xl border border-sky-200 dark:border-sky-800 bg-white/95 dark:bg-slate-900/85 text-xs sm:text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {CATALOG_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCatalogCategory(cat)}
                          className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                            catalogCategory === cat
                              ? 'bg-sky-600 text-white'
                              : 'bg-sky-50/90 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 44 Species Catalog Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredCatalog.map((entry) => {
                      const adoptedSpirit = findAdoptedSpiritBySpecies(
                        entertainment.spirits,
                        entry.species
                      );
                      const isAdopted = Boolean(adoptedSpirit);
                      return (
                        <div
                          key={entry.id}
                          className="tbgm-perf-grid-card rounded-2xl p-4 border border-sky-200/90 dark:border-sky-800/80 bg-white/82 dark:bg-slate-900/60 flex flex-col justify-between gap-3 shadow-xs"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 border border-white/80 shadow-xs"
                                  style={{ backgroundColor: `${entry.color}cc` }}
                                >
                                  {entry.emoji}
                                </div>
                                <div className="min-w-0">
                                  <h3 className="font-display font-bold text-base leading-tight">
                                    {entry.species}
                                  </h3>
                                  <div className="text-[11px] text-[var(--tbgm-muted)] mt-0.5">
                                    {entry.category} · Hệ {entry.element}
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                    <span
                                      className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${RARITY_STYLES[entry.rarity]}`}
                                    >
                                      {entry.rarity}
                                    </span>
                                    {isAdopted && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 tbgm-permanent-black text-[10px] font-bold">
                                        Đã nhận nuôi (1/1)
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="text-xs space-y-1 text-[var(--tbgm-text)]/85 bg-sky-50/60 dark:bg-slate-900/65 p-3 rounded-xl border border-sky-100 dark:border-sky-900/50">
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Tính cách:</strong>{' '}
                                {entry.personality}
                              </div>
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Nơi sống:</strong>{' '}
                                {entry.habitat}
                              </div>
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Món yêu thích:</strong>{' '}
                                {entry.favoriteFood}
                              </div>
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Kỹ năng:</strong>{' '}
                                {entry.skills.join(' · ')}
                              </div>
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Tiến hóa:</strong>{' '}
                                {entry.evolutionNames.join(' → ')}
                              </div>
                              <p className="pt-1 border-t border-sky-200/60 dark:border-sky-800/50 text-[var(--tbgm-muted)] leading-relaxed">
                                {entry.bio}
                              </p>
                            </div>
                          </div>

                          {/* Custom Name + Adopt Bar (Strictly 1 per species) */}
                          {isAdopted && adoptedSpirit ? (
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-xs font-semibold tbgm-permanent-black inline-flex items-center gap-1.5 min-w-0 truncate">
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">
                                  Đã nhận nuôi: {adoptedSpirit.name}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  updateEntertainment((prev) => ({
                                    ...prev,
                                    activeSpiritId: adoptedSpirit.id,
                                  }));
                                  setHandbookTab('sanctuary');
                                  setSanctuarySubTab('owned');
                                }}
                                className="h-9 px-3 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/90 dark:bg-emerald-950/50 tbgm-permanent-black text-xs font-bold shrink-0 cursor-pointer hover:bg-emerald-100/90 dark:hover:bg-emerald-900/60 transition-colors"
                              >
                                Xem bé
                              </button>
                            </div>
                          ) : (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleAdoptFromCatalog(entry);
                              }}
                              className="flex items-center gap-2 pt-1"
                            >
                              <input
                                type="text"
                                value={adoptNames[entry.id] ?? ''}
                                onChange={(e) =>
                                  setAdoptNames((prev) => ({
                                    ...prev,
                                    [entry.id]: e.target.value,
                                  }))
                                }
                                maxLength={28}
                                placeholder={`Đặt tên (mặc định: ${entry.defaultName})`}
                                className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-sky-200 dark:border-sky-800 bg-white/95 dark:bg-slate-900/85 text-xs focus:outline-none focus:border-sky-500"
                              />
                              <button
                                type="submit"
                                disabled={entertainment.spirits.length >= MAX_SPIRITS}
                                className="h-9 px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Nhận nuôi</span>
                              </button>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});
