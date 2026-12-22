import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Crown,
  Dices,
  Frame,
  Image as ImageIcon,
  ImagePlus,
  LogIn,
  LogOut,
  Music,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  UserCircle2,
  UserPlus,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { AVATAR_FRAMES, AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';
import { DEFAULT_WEB_FONT_ID, getWebFontById, WEB_FONTS, type WebFontId } from '../data/fonts';
import { getTitleBannerFrameById } from '../data/titleBannerFrames';
import { hexToHsl, hslToHex, normalizeHex, randomHexColor } from '../utils/colorTheme';
import { bakeryAudio } from '../utils/helpers';
import { rollSealAutoColors, useSealAutoColors } from '../utils/sealAutoColor';
import { EquippedAvatarWithFrame } from './EquippedAvatarWithFrame';
import {
  KUROMI_DEFAULT_AVATAR_PATH,
  resolveKuromiSafeAvatar,
  THEME_ROOM_BG_PATH,
} from './KuromiFaceLogo';
import {
  AoiHeartCrestAvatar,
  MYSTICAL_HEART_FRAMES,
} from './AoiHeartCrestAvatar';
import {
  AUTO_COLOR_CHANGED_EVENT,
  AUTO_COLOR_SPEED_CHANGED_EVENT,
  type AutoColorEntryMode,
  clampAutoColorSpeedSec,
  type ConcreteEntryAnimationMode,
  DEFAULT_ENTRY_SPIRIT_NAME,
  findWelcomeGateBackground,
  getLocalAutoColorPref,
  getLocalAutoColorSpeedPref,
  isValidEntryAnimationMode,
  isValidSpiritMotion,
  LOCAL_ENTRY_ANIMATION_STORAGE_KEY,
  LOCAL_ENTRY_AUTO_BG_STORAGE_KEY,
  LOCAL_ENTRY_AUTO_WISH_STORAGE_KEY,
  LOCAL_ENTRY_BG_SCOPE_KEY,
  LOCAL_ENTRY_BG_STORAGE_KEY,
  LOCAL_ENTRY_SHOW_WISH_STORAGE_KEY,
  LOCAL_ENTRY_SPIRIT_MOTION_KEY,
  LOCAL_ENTRY_SPIRIT_NAME_KEY,
  pickRandomGateBackground,
  resolveConcreteEntryMode,
  sanitizeSpiritName,
  setLocalAutoColorPref,
  setLocalAutoColorSpeedPref,
  SPIRIT_MOTION_OPTIONS,
  type SpiritMotionStyle,
  WELCOME_ENTRY_MODES,
  WELCOME_GATE_2D_CATEGORIES,
  WELCOME_GATE_2D_SWEET_BACKGROUNDS,
  type WelcomeGate2dCategory,
  WELCOME_GATE_GOTHIC_2D_CATEGORIES,
  WELCOME_GATE_GOTHIC_2D_BACKGROUNDS,
  type WelcomeGateGothic2dCategory,
  WELCOME_GATE_BACKGROUNDS,
  type WelcomeGateBgScope,
  type WelcomeEntryAnimationMode,
} from '../data/welcomeEntryAnimationsData';
import {
  WelcomeEntryAnimationStage,
  type WelcomeEntryAnimationStageHandle,
  type WelcomeEntryEffectLogPayload,
} from './WelcomeEntryAnimationStage';
import { WelcomeGateLiveBackground } from './WelcomeGateLiveBackground';

const AUTO_COLOR_FIELD_MAP: Record<
  AutoColorEntryMode,
  | 'entryAutoColorEnvelope'
  | 'entryAutoColorHourglass'
  | 'entryAutoColorWindchime'
  | 'entryAutoColorMusicbox'
> = {
  envelope: 'entryAutoColorEnvelope',
  hourglass: 'entryAutoColorHourglass',
  windchime: 'entryAutoColorWindchime',
  musicbox: 'entryAutoColorMusicbox',
};

const AUTO_COLOR_MODE_OPTIONS: ReadonlyArray<{
  id: AutoColorEntryMode;
  label: string;
  emoji: string;
}> = [
  { id: 'envelope', label: 'Phong thư', emoji: '💌' },
  { id: 'hourglass', label: 'Đồng hồ cát', emoji: '⏳' },
  { id: 'windchime', label: 'Chuông gió', emoji: '🎐' },
  { id: 'musicbox', label: 'Hộp nhạc', emoji: '🎠' },
];

const DEFAULT_SEAL_RING_SWATCHES = [
  '#818cf8',
  '#f472b6',
  '#c084fc',
  '#38bdf8',
  '#34d399',
  '#fbbf24',
  '#fb7185',
  '#1e293b',
];

const DEFAULT_TITLE_TEXT_SWATCHES = [
  '#432371',
  '#ffffff',
  '#1f1235',
  '#fff5fb',
  '#db2777',
  '#be123c',
  '#facc15',
  '#0f766e',
];

const DEFAULT_SEAL_CAPTION = 'GHÉ TIỆM MUA BÁNH';
const OWNED_FRAME_PAGE_SIZE = 24;
const SWEET_2D_BG_PAGE_SIZE = 24;

function isValidBgScope(raw: unknown): raw is WelcomeGateBgScope {
  return raw === 'sweet2d' || raw === 'gothic2d' || raw === 'animated' || raw === 'all';
}

const SealPaletteDot: React.FC<{ autoEnabled: boolean; fallbackHex: string }> = React.memo(
  ({ autoEnabled, fallbackHex }) => {
    const autoColors = useSealAutoColors(autoEnabled);
    const activeHex = (autoEnabled && autoColors ? autoColors.ringHex : fallbackHex) || '#818cf8';
    return (
      <span
        className="w-3.5 h-3.5 rounded-full border border-purple-300 shadow-xs shrink-0 transition-colors duration-700"
        style={{ backgroundColor: activeHex }}
        aria-hidden="true"
      />
    );
  }
);

const SealGateMottoButton: React.FC<{
  caption: string;
  fontCssFamily: string;
  autoEnabled: boolean;
  fallbackTextHex: string;
  onClick: () => void;
}> = React.memo(({ caption, fontCssFamily, autoEnabled, fallbackTextHex, onClick }) => {
  const autoColors = useSealAutoColors(autoEnabled);
  const activeColor =
    (autoEnabled && autoColors ? autoColors.captionHex : fallbackTextHex) || fallbackTextHex;

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        fontFamily: fontCssFamily,
        color: activeColor,
      }}
      className="relative z-20 mt-3.5 sm:mt-4 px-5 py-2.5 rounded-full bg-white/88 border border-purple-200/90 text-xs sm:text-base font-bold tracking-[0.2em] uppercase transition-colors duration-700 cursor-pointer shadow-[0_6px_22px_rgba(124,90,178,0.22)] backdrop-blur-md hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
    >
      {caption}
    </button>
  );
});

function normalizeSealMotto(raw?: string): string {
  const clean = (raw || '').trim();
  if (
    !clean ||
    clean === 'KIRIYA AOI · AIKATSU' ||
    clean === 'CHẠM CON DẤU · GÕ CỬA NHÀ NHỎ'
  ) {
    return DEFAULT_SEAL_CAPTION;
  }
  return clean;
}

// Compress uploaded avatar image in-browser via HTML5 Canvas (zero backend/cloud quota)
async function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = Math.max(0, (img.height - side) / 3);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        try {
          const webp = canvas.toDataURL('image/webp', 0.84);
          if (webp.startsWith('data:image/webp')) {
            resolve(webp);
            return;
          }
        } catch {
          // Fallback to JPEG below
        }
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const UserAccountModal: React.FC = () => {
  const {
    userAccountStore,
    activeUserAccount,
    setUserAccountModalOpen,
    loginOrCreateDeviceAccount,
    updateActiveDeviceAccount,
    switchDeviceAccount,
    logoutDeviceAccount,
    deleteDeviceAccount,
    entertainment,
    updateEntertainment,
    setRoute,
    setActiveEntertainmentLocation,
    pushToast,
    sealBgmEnabled,
    setSealBgmEnabled,
    musicVolume,
    settings,
    updateSettings,
    isAdmin,
    setAdminModalOpen,
  } = useBakery();

  const [stage, setStage] = useState<'gate' | 'account'>('gate');
  const [knocking, setKnocking] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance'>('profile');
  const [creatingNew, setCreatingNew] = useState(!activeUserAccount);
  const [displayName, setDisplayName] = useState(activeUserAccount?.displayName || '');
  const [nickname, setNickname] = useState(activeUserAccount?.nickname || '');
  const [sealMotto, setSealMotto] = useState(
    normalizeSealMotto(activeUserAccount?.sealMotto)
  );
  const [avatarUrl, setAvatarUrl] = useState(
    resolveKuromiSafeAvatar(activeUserAccount?.avatarUrl)
  );
  const [frameId, setFrameId] = useState(activeUserAccount?.frameId || 'heart-aoi-mystic');
  const [uploading, setUploading] = useState(false);
  const [sealAudioUnlocked, setSealAudioUnlocked] = useState(() => bakeryAudio.isUnlocked());
  const [sealStyleOpen, setSealStyleOpen] = useState(false);
  const [effectLogOpen, setEffectLogOpen] = useState(false);
  const [effectLogs, setEffectLogs] = useState<
    Array<{ id: string; icon: string; label: string; detail: string; time: string }>
  >([]);
  const [sealStyleTab, setSealStyleTab] = useState<'animation' | 'background' | 'color' | 'font'>(
    'animation'
  );
  const sealStylePopoverRef = useRef<HTMLDivElement | null>(null);
  const animationStageRef = useRef<WelcomeEntryAnimationStageHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const knockTimerRef = useRef<number | null>(null);

  const handleRecordEffectLog = useCallback((entry: WelcomeEntryEffectLogPayload) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const timeStr = `${hh}:${mm}:${ss}`;
    setEffectLogs((prev) => {
      if (prev[0] && prev[0].label === entry.label && prev[0].detail === entry.detail) {
        return prev;
      }
      return [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          icon: entry.icon,
          label: entry.label,
          detail: entry.detail,
          time: timeStr,
        },
        ...prev,
      ].slice(0, 12);
    });
  }, []);

  const sealAppearance = settings.sealAppearance || {};
  const syncedEntryAnimation = isValidEntryAnimationMode(sealAppearance.entryAnimation)
    ? sealAppearance.entryAnimation
    : null;
  const [localEntryPref, setLocalEntryPref] = useState<WelcomeEntryAnimationMode>(() => {
    if (syncedEntryAnimation) return syncedEntryAnimation;
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_ANIMATION_STORAGE_KEY);
      if (isValidEntryAnimationMode(saved)) return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'envelope';
  });

  // Gate Background state (17 pastel backgrounds + random mode + optional auto-rotate)
  const syncedEntryBgId =
    typeof sealAppearance.entryBgId === 'string' && sealAppearance.entryBgId.trim()
      ? sealAppearance.entryBgId.trim()
      : null;
  const [localEntryBgId, setLocalEntryBgId] = useState<string>(() => {
    if (syncedEntryBgId) return syncedEntryBgId;
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_BG_STORAGE_KEY);
      if (saved && (saved === 'random' || saved === 'classic-room' || findWelcomeGateBackground(saved))) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'random';
  });

  const syncedEntryBgScope: WelcomeGateBgScope | null = isValidBgScope(sealAppearance.entryBgScope)
    ? sealAppearance.entryBgScope
    : null;
  const [localEntryBgScope, setLocalEntryBgScope] = useState<WelcomeGateBgScope>(() => {
    if (syncedEntryBgScope) return syncedEntryBgScope;
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_BG_SCOPE_KEY);
      if (isValidBgScope(saved)) return saved;
    } catch {
      // Ignore
    }
    return 'all';
  });

  const [bgGalleryTab, setBgGalleryTab] = useState<'sweet2d' | 'gothic2d' | 'animated'>(() => {
    const curScope = syncedEntryBgScope || localEntryBgScope;
    const curId = syncedEntryBgId || localEntryBgId || '';
    if (curScope === 'gothic2d' || curId.startsWith('gate-gothic2d-')) return 'gothic2d';
    if (curScope === 'sweet2d' || curId.startsWith('gate-2d-')) return 'sweet2d';
    if (curScope === 'animated') return 'animated';
    return 'gothic2d';
  });
  const [sweet2dCategory, setSweet2dCategory] = useState<'Tất cả' | WelcomeGate2dCategory>('Tất cả');
  const [sweet2dPage, setSweet2dPage] = useState(0);
  const [gothic2dCategory, setGothic2dCategory] = useState<'Tất cả' | WelcomeGateGothic2dCategory>('Tất cả');
  const [gothic2dPage, setGothic2dPage] = useState(0);

  const [localAutoRandomBg, setLocalAutoRandomBg] = useState<boolean>(() => {
    if (typeof sealAppearance.entryAutoRandomBg === 'boolean') {
      return sealAppearance.entryAutoRandomBg;
    }
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_AUTO_BG_STORAGE_KEY);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch {
      // Ignore
    }
    return true;
  });

  const [localAutoRandomWish, setLocalAutoRandomWish] = useState<boolean>(() => {
    if (typeof sealAppearance.entryAutoRandomWish === 'boolean') {
      return sealAppearance.entryAutoRandomWish;
    }
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_AUTO_WISH_STORAGE_KEY);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch {
      // Ignore
    }
    return true;
  });

  const [localShowWish, setLocalShowWish] = useState<boolean>(() => {
    if (typeof sealAppearance.entryShowWish === 'boolean') {
      return sealAppearance.entryShowWish;
    }
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_SHOW_WISH_STORAGE_KEY);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch {
      // Ignore
    }
    return true;
  });

  // Spirit Pet (Melody) custom name & motion style ('float' | 'bounce' | 'idle')
  const syncedSpiritName =
    typeof sealAppearance.entrySpiritName === 'string' && sealAppearance.entrySpiritName.trim()
      ? sanitizeSpiritName(sealAppearance.entrySpiritName)
      : null;
  const [localSpiritName, setLocalSpiritName] = useState<string>(() => {
    if (syncedSpiritName) return syncedSpiritName;
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_NAME_KEY);
      if (saved && saved.trim()) return sanitizeSpiritName(saved);
    } catch {
      // Ignore
    }
    return DEFAULT_ENTRY_SPIRIT_NAME;
  });

  const syncedSpiritMotion = isValidSpiritMotion(sealAppearance.entrySpiritMotion)
    ? sealAppearance.entrySpiritMotion
    : null;
  const [localSpiritMotion, setLocalSpiritMotion] = useState<SpiritMotionStyle>(() => {
    if (syncedSpiritMotion) return syncedSpiritMotion;
    try {
      const saved = window.localStorage.getItem(LOCAL_ENTRY_SPIRIT_MOTION_KEY);
      if (isValidSpiritMotion(saved)) return saved;
    } catch {
      // Ignore
    }
    return 'float';
  });

  // Keep local states synchronized whenever Owner cloud/app sync updates sealAppearance
  useEffect(() => {
    if (syncedEntryAnimation) {
      setLocalEntryPref(syncedEntryAnimation);
      try {
        window.localStorage.setItem(LOCAL_ENTRY_ANIMATION_STORAGE_KEY, syncedEntryAnimation);
      } catch {
        // Ignore storage write errors
      }
    }
  }, [syncedEntryAnimation]);

  useEffect(() => {
    if (syncedEntryBgId) {
      setLocalEntryBgId(syncedEntryBgId);
      try {
        window.localStorage.setItem(LOCAL_ENTRY_BG_STORAGE_KEY, syncedEntryBgId);
      } catch {
        // Ignore
      }
    }
  }, [syncedEntryBgId]);

  useEffect(() => {
    if (syncedEntryBgScope) {
      setLocalEntryBgScope(syncedEntryBgScope);
      try {
        window.localStorage.setItem(LOCAL_ENTRY_BG_SCOPE_KEY, syncedEntryBgScope);
      } catch {
        // Ignore
      }
    }
  }, [syncedEntryBgScope]);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoRandomBg === 'boolean') {
      setLocalAutoRandomBg(sealAppearance.entryAutoRandomBg);
      try {
        window.localStorage.setItem(
          LOCAL_ENTRY_AUTO_BG_STORAGE_KEY,
          String(sealAppearance.entryAutoRandomBg)
        );
      } catch {
        // Ignore
      }
    }
  }, [sealAppearance.entryAutoRandomBg]);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoRandomWish === 'boolean') {
      setLocalAutoRandomWish(sealAppearance.entryAutoRandomWish);
      try {
        window.localStorage.setItem(
          LOCAL_ENTRY_AUTO_WISH_STORAGE_KEY,
          String(sealAppearance.entryAutoRandomWish)
        );
      } catch {
        // Ignore
      }
    }
  }, [sealAppearance.entryAutoRandomWish]);

  useEffect(() => {
    if (typeof sealAppearance.entryShowWish === 'boolean') {
      setLocalShowWish(sealAppearance.entryShowWish);
      try {
        window.localStorage.setItem(
          LOCAL_ENTRY_SHOW_WISH_STORAGE_KEY,
          String(sealAppearance.entryShowWish)
        );
      } catch {
        // Ignore
      }
    }
  }, [sealAppearance.entryShowWish]);

  useEffect(() => {
    if (syncedSpiritName) {
      setLocalSpiritName(syncedSpiritName);
      try {
        window.localStorage.setItem(LOCAL_ENTRY_SPIRIT_NAME_KEY, syncedSpiritName);
        window.dispatchEvent(new CustomEvent('tbgm-spirit-config-changed'));
      } catch {
        // Ignore
      }
    }
  }, [syncedSpiritName]);

  // Synced per-mode unlimited 360° auto-color toggles (Phong thư, Đồng hồ cát, Chuông gió, Hộp nhạc)
  const [localAutoColorModes, setLocalAutoColorModes] = useState<
    Record<AutoColorEntryMode, boolean>
  >(() => ({
    envelope:
      typeof sealAppearance.entryAutoColorEnvelope === 'boolean'
        ? sealAppearance.entryAutoColorEnvelope
        : getLocalAutoColorPref('envelope'),
    hourglass:
      typeof sealAppearance.entryAutoColorHourglass === 'boolean'
        ? sealAppearance.entryAutoColorHourglass
        : getLocalAutoColorPref('hourglass'),
    windchime:
      typeof sealAppearance.entryAutoColorWindchime === 'boolean'
        ? sealAppearance.entryAutoColorWindchime
        : getLocalAutoColorPref('windchime'),
    musicbox:
      typeof sealAppearance.entryAutoColorMusicbox === 'boolean'
        ? sealAppearance.entryAutoColorMusicbox
        : getLocalAutoColorPref('musicbox'),
  }));

  useEffect(() => {
    const syncLocal = () => {
      setLocalAutoColorModes({
        envelope: getLocalAutoColorPref('envelope'),
        hourglass: getLocalAutoColorPref('hourglass'),
        windchime: getLocalAutoColorPref('windchime'),
        musicbox: getLocalAutoColorPref('musicbox'),
      });
    };
    window.addEventListener(AUTO_COLOR_CHANGED_EVENT, syncLocal);
    window.addEventListener('tbgm-musicbox-auto-color-changed', syncLocal);
    window.addEventListener('storage', syncLocal);
    return () => {
      window.removeEventListener(AUTO_COLOR_CHANGED_EVENT, syncLocal);
      window.removeEventListener('tbgm-musicbox-auto-color-changed', syncLocal);
      window.removeEventListener('storage', syncLocal);
    };
  }, []);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoColorEnvelope === 'boolean') {
      setLocalAutoColorModes((prev) => ({
        ...prev,
        envelope: sealAppearance.entryAutoColorEnvelope as boolean,
      }));
      setLocalAutoColorPref('envelope', sealAppearance.entryAutoColorEnvelope);
    }
  }, [sealAppearance.entryAutoColorEnvelope]);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoColorHourglass === 'boolean') {
      setLocalAutoColorModes((prev) => ({
        ...prev,
        hourglass: sealAppearance.entryAutoColorHourglass as boolean,
      }));
      setLocalAutoColorPref('hourglass', sealAppearance.entryAutoColorHourglass);
    }
  }, [sealAppearance.entryAutoColorHourglass]);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoColorWindchime === 'boolean') {
      setLocalAutoColorModes((prev) => ({
        ...prev,
        windchime: sealAppearance.entryAutoColorWindchime as boolean,
      }));
      setLocalAutoColorPref('windchime', sealAppearance.entryAutoColorWindchime);
    }
  }, [sealAppearance.entryAutoColorWindchime]);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoColorMusicbox === 'boolean') {
      setLocalAutoColorModes((prev) => ({
        ...prev,
        musicbox: sealAppearance.entryAutoColorMusicbox as boolean,
      }));
      setLocalAutoColorPref('musicbox', sealAppearance.entryAutoColorMusicbox);
    }
  }, [sealAppearance.entryAutoColorMusicbox]);

  const activeAutoColorModes: Record<AutoColorEntryMode, boolean> = {
    envelope:
      typeof sealAppearance.entryAutoColorEnvelope === 'boolean'
        ? sealAppearance.entryAutoColorEnvelope
        : localAutoColorModes.envelope,
    hourglass:
      typeof sealAppearance.entryAutoColorHourglass === 'boolean'
        ? sealAppearance.entryAutoColorHourglass
        : localAutoColorModes.hourglass,
    windchime:
      typeof sealAppearance.entryAutoColorWindchime === 'boolean'
        ? sealAppearance.entryAutoColorWindchime
        : localAutoColorModes.windchime,
    musicbox:
      typeof sealAppearance.entryAutoColorMusicbox === 'boolean'
        ? sealAppearance.entryAutoColorMusicbox
        : localAutoColorModes.musicbox,
  };

  const [localAutoColorSpeeds, setLocalAutoColorSpeeds] = useState<
    Record<AutoColorEntryMode, number>
  >(() => ({
    envelope:
      typeof sealAppearance.entryAutoColorSpeedEnvelope === 'number'
        ? clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedEnvelope)
        : getLocalAutoColorSpeedPref('envelope'),
    hourglass:
      typeof sealAppearance.entryAutoColorSpeedHourglass === 'number'
        ? clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedHourglass)
        : getLocalAutoColorSpeedPref('hourglass'),
    windchime:
      typeof sealAppearance.entryAutoColorSpeedWindchime === 'number'
        ? clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedWindchime)
        : getLocalAutoColorSpeedPref('windchime'),
    musicbox: getLocalAutoColorSpeedPref('musicbox'),
  }));

  useEffect(() => {
    const syncLocalSpeed = () => {
      setLocalAutoColorSpeeds({
        envelope: getLocalAutoColorSpeedPref('envelope'),
        hourglass: getLocalAutoColorSpeedPref('hourglass'),
        windchime: getLocalAutoColorSpeedPref('windchime'),
        musicbox: getLocalAutoColorSpeedPref('musicbox'),
      });
    };
    window.addEventListener(AUTO_COLOR_SPEED_CHANGED_EVENT, syncLocalSpeed);
    window.addEventListener('storage', syncLocalSpeed);
    return () => {
      window.removeEventListener(AUTO_COLOR_SPEED_CHANGED_EVENT, syncLocalSpeed);
      window.removeEventListener('storage', syncLocalSpeed);
    };
  }, []);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoColorSpeedEnvelope === 'number') {
      const clamped = clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedEnvelope);
      setLocalAutoColorSpeeds((prev) => ({ ...prev, envelope: clamped }));
      setLocalAutoColorSpeedPref('envelope', clamped);
    }
  }, [sealAppearance.entryAutoColorSpeedEnvelope]);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoColorSpeedHourglass === 'number') {
      const clamped = clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedHourglass);
      setLocalAutoColorSpeeds((prev) => ({ ...prev, hourglass: clamped }));
      setLocalAutoColorSpeedPref('hourglass', clamped);
    }
  }, [sealAppearance.entryAutoColorSpeedHourglass]);

  useEffect(() => {
    if (typeof sealAppearance.entryAutoColorSpeedWindchime === 'number') {
      const clamped = clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedWindchime);
      setLocalAutoColorSpeeds((prev) => ({ ...prev, windchime: clamped }));
      setLocalAutoColorSpeedPref('windchime', clamped);
    }
  }, [sealAppearance.entryAutoColorSpeedWindchime]);

  const activeAutoColorSpeeds: Record<AutoColorEntryMode, number> = {
    envelope:
      typeof sealAppearance.entryAutoColorSpeedEnvelope === 'number'
        ? clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedEnvelope)
        : localAutoColorSpeeds.envelope,
    hourglass:
      typeof sealAppearance.entryAutoColorSpeedHourglass === 'number'
        ? clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedHourglass)
        : localAutoColorSpeeds.hourglass,
    windchime:
      typeof sealAppearance.entryAutoColorSpeedWindchime === 'number'
        ? clampAutoColorSpeedSec(sealAppearance.entryAutoColorSpeedWindchime)
        : localAutoColorSpeeds.windchime,
    musicbox: localAutoColorSpeeds.musicbox,
  };

  useEffect(() => {
    if (syncedSpiritMotion) {
      setLocalSpiritMotion(syncedSpiritMotion);
      try {
        window.localStorage.setItem(LOCAL_ENTRY_SPIRIT_MOTION_KEY, syncedSpiritMotion);
        window.dispatchEvent(new CustomEvent('tbgm-spirit-config-changed'));
      } catch {
        // Ignore
      }
    }
  }, [syncedSpiritMotion]);

  const activeEntryBgId = syncedEntryBgId || localEntryBgId;
  const activeEntryBgScope: WelcomeGateBgScope = syncedEntryBgScope || localEntryBgScope;
  const autoRandomBgEnabled =
    typeof sealAppearance.entryAutoRandomBg === 'boolean'
      ? sealAppearance.entryAutoRandomBg
      : localAutoRandomBg;
  const autoRandomWishEnabled =
    typeof sealAppearance.entryAutoRandomWish === 'boolean'
      ? sealAppearance.entryAutoRandomWish
      : localAutoRandomWish;
  const showWishEnabled =
    typeof sealAppearance.entryShowWish === 'boolean'
      ? sealAppearance.entryShowWish
      : localShowWish;

  const [displayedGateBg, setDisplayedGateBg] = useState(() => {
    const fixed = findWelcomeGateBackground(activeEntryBgId);
    return fixed || pickRandomGateBackground(undefined, activeEntryBgScope);
  });

  useEffect(() => {
    if (activeEntryBgId === 'classic-room') return;
    const fixed = findWelcomeGateBackground(activeEntryBgId);
    if (fixed) {
      setDisplayedGateBg(fixed);
    } else {
      setDisplayedGateBg((prev) => {
        if (
          prev &&
          (activeEntryBgScope === 'all' ||
            (activeEntryBgScope === 'sweet2d' && prev.id.startsWith('gate-2d-')) ||
            (activeEntryBgScope === 'gothic2d' && prev.id.startsWith('gate-gothic2d-')) ||
            (activeEntryBgScope === 'animated' && !prev.isStatic2d))
        ) {
          return prev;
        }
        return pickRandomGateBackground(prev?.id, activeEntryBgScope);
      });
    }
  }, [activeEntryBgId, activeEntryBgScope]);

  // Auto-cycle smoothly across selected background pool (2D sweet / 2D gothic / animated / all) when enabled & in random mode
  useEffect(() => {
    if (!autoRandomBgEnabled || activeEntryBgId !== 'random') return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      setDisplayedGateBg((prev) => pickRandomGateBackground(prev?.id, activeEntryBgScope));
    }, 8000);
    return () => window.clearInterval(id);
  }, [autoRandomBgEnabled, activeEntryBgId, activeEntryBgScope]);

  const activeGateBgUrl =
    activeEntryBgId === 'classic-room' ? THEME_ROOM_BG_PATH : displayedGateBg.url;

  const handleSelectGateBg = (nextBgId: string, scopeOverride?: WelcomeGateBgScope) => {
    const fixed = findWelcomeGateBackground(nextBgId);
    const resolvedScope: WelcomeGateBgScope =
      scopeOverride ||
      (fixed
        ? fixed.id.startsWith('gate-gothic2d-')
          ? 'gothic2d'
          : fixed.isStatic2d
            ? 'sweet2d'
            : 'animated'
        : activeEntryBgScope);

    setLocalEntryBgId(nextBgId);
    setLocalEntryBgScope(resolvedScope);
    if (fixed) {
      setDisplayedGateBg(fixed);
    } else if (nextBgId === 'random') {
      setDisplayedGateBg((prev) => pickRandomGateBackground(prev?.id, resolvedScope));
    }
    const nextAutoBg = nextBgId === 'random' ? autoRandomBgEnabled : false;
    setLocalAutoRandomBg(nextAutoBg);
    try {
      window.localStorage.setItem(LOCAL_ENTRY_BG_STORAGE_KEY, nextBgId);
      window.localStorage.setItem(LOCAL_ENTRY_BG_SCOPE_KEY, resolvedScope);
      window.localStorage.setItem(LOCAL_ENTRY_AUTO_BG_STORAGE_KEY, String(nextAutoBg));
    } catch {
      // Ignore
    }
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        entryBgId: nextBgId,
        entryBgScope: resolvedScope,
        entryAutoRandomBg: nextAutoBg,
      },
    }));
    if (fixed) {
      bakeryAudio.playBakeryBell('gate');
      pushToast(`Đã đặt nền ghé tiệm: ${fixed.name} ✨`, 'sparkle');
    } else if (nextBgId === 'random') {
      bakeryAudio.playBakeryBell('gate');
      const countLabel =
        resolvedScope === 'sweet2d'
          ? `${WELCOME_GATE_2D_SWEET_BACKGROUNDS.length} ảnh 2D ngọt ngào`
          : resolvedScope === 'gothic2d'
            ? `${WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.length} ảnh 2D Anime ma ám`
            : resolvedScope === 'animated'
              ? `${WELCOME_GATE_BACKGROUNDS.length} ảnh nền động`
              : `${
                  WELCOME_GATE_BACKGROUNDS.length +
                  WELCOME_GATE_2D_SWEET_BACKGROUNDS.length +
                  WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.length
                } nền lung linh`;
      pushToast(`Đã chuyển sang nền ngẫu nhiên từ ${countLabel}! ✨`, 'sparkle');
    } else {
      pushToast('Đã chuyển về nền phòng sao cổ điển.', 'info');
    }
  };

  const handleToggleAutoRandomBg = (nextEnabled?: boolean, scopeOverride?: WelcomeGateBgScope) => {
    const target = typeof nextEnabled === 'boolean' ? nextEnabled : !autoRandomBgEnabled;
    const resolvedScope: WelcomeGateBgScope = scopeOverride || activeEntryBgScope;
    setLocalAutoRandomBg(target);
    setLocalEntryBgScope(resolvedScope);
    if (target) {
      setLocalEntryBgId('random');
      setDisplayedGateBg((prev) => pickRandomGateBackground(prev?.id, resolvedScope));
    }
    try {
      window.localStorage.setItem(LOCAL_ENTRY_AUTO_BG_STORAGE_KEY, String(target));
      window.localStorage.setItem(LOCAL_ENTRY_BG_SCOPE_KEY, resolvedScope);
      if (target) window.localStorage.setItem(LOCAL_ENTRY_BG_STORAGE_KEY, 'random');
    } catch {
      // Ignore
    }
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        entryAutoRandomBg: target,
        entryBgScope: resolvedScope,
        ...(target ? { entryBgId: 'random' } : {}),
      },
    }));
    const countLabel =
      resolvedScope === 'sweet2d'
        ? `${WELCOME_GATE_2D_SWEET_BACKGROUNDS.length} ảnh 2D ngọt`
        : resolvedScope === 'gothic2d'
          ? `${WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.length} ảnh 2D ma ám`
          : resolvedScope === 'animated'
            ? `${WELCOME_GATE_BACKGROUNDS.length} nền động`
            : `${
                WELCOME_GATE_BACKGROUNDS.length +
                WELCOME_GATE_2D_SWEET_BACKGROUNDS.length +
                WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.length
              } nền`;
    pushToast(
      target
        ? `Đã bật tự động đổi nền ngẫu nhiên mỗi 8 giây (${countLabel})! ✨`
        : 'Đã tắt tự động đổi nền.',
      target ? 'sparkle' : 'info'
    );
  };

  const handleRollGateBgNow = (scopeOverride?: WelcomeGateBgScope) => {
    const resolvedScope: WelcomeGateBgScope = scopeOverride || activeEntryBgScope;
    const picked = pickRandomGateBackground(displayedGateBg?.id, resolvedScope);
    setDisplayedGateBg(picked);
    setLocalEntryBgScope(resolvedScope);
    if (activeEntryBgId !== 'random') {
      setLocalEntryBgId(picked.id);
    }
    try {
      window.localStorage.setItem(LOCAL_ENTRY_BG_SCOPE_KEY, resolvedScope);
      if (activeEntryBgId !== 'random') {
        window.localStorage.setItem(LOCAL_ENTRY_BG_STORAGE_KEY, picked.id);
      }
    } catch {
      // Ignore
    }
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        entryBgScope: resolvedScope,
        ...(activeEntryBgId !== 'random' ? { entryBgId: picked.id } : {}),
      },
    }));
    bakeryAudio.playBakeryBell('gate');
  };

  const handleToggleAutoRandomWish = (nextEnabled?: boolean) => {
    const target = typeof nextEnabled === 'boolean' ? nextEnabled : !autoRandomWishEnabled;
    setLocalAutoRandomWish(target);
    try {
      window.localStorage.setItem(LOCAL_ENTRY_AUTO_WISH_STORAGE_KEY, String(target));
    } catch {
      // Ignore
    }
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        entryAutoRandomWish: target,
      },
    }));
    pushToast(
      target
        ? 'Đã bật tự động random lời chúc ngọt ngào ngẫu nhiên! 💌✨'
        : 'Đã tắt tự động đổi lời chúc.',
      target ? 'sparkle' : 'info'
    );
  };

  const handleToggleShowWish = (nextEnabled?: boolean) => {
    const target = typeof nextEnabled === 'boolean' ? nextEnabled : !showWishEnabled;
    setLocalShowWish(target);
    try {
      window.localStorage.setItem(LOCAL_ENTRY_SHOW_WISH_STORAGE_KEY, String(target));
    } catch {
      // Ignore
    }
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        entryShowWish: target,
      },
    }));
    bakeryAudio.playBakeryBell('gate');
    pushToast(
      target
        ? 'Đã bật hiển thị lời chúc ở màn hình ghé tiệm! 💌✨'
        : 'Đã tắt hiển thị khung lời chúc ở màn hình ghé tiệm.',
      target ? 'sparkle' : 'info'
    );
  };

  const activeSpiritName = syncedSpiritName || localSpiritName;
  const activeSpiritMotion: SpiritMotionStyle = syncedSpiritMotion || localSpiritMotion;
  const [spiritNameDraft, setSpiritNameDraft] = useState<string>(activeSpiritName);
  const [spiritNameJustSaved, setSpiritNameJustSaved] = useState(false);

  useEffect(() => {
    setSpiritNameDraft(activeSpiritName);
  }, [activeSpiritName]);

  const handleChangeSpiritName = (nextName: string) => {
    const cleaned = sanitizeSpiritName(nextName);
    setLocalSpiritName(cleaned);
    setSpiritNameDraft(cleaned);
    try {
      window.localStorage.setItem(LOCAL_ENTRY_SPIRIT_NAME_KEY, cleaned);
      window.dispatchEvent(new CustomEvent('tbgm-spirit-config-changed'));
    } catch {
      // Ignore
    }
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        entrySpiritName: cleaned,
      },
    }));
    bakeryAudio.playBakeryBell('gate');
    setSpiritNameJustSaved(true);
    window.setTimeout(() => setSpiritNameJustSaved(false), 1400);
    pushToast(`Đã đặt tên linh thú thành "${cleaned}" ✨`, 'sparkle');
  };

  const handleChangeSpiritMotion = (nextMotion: SpiritMotionStyle) => {
    setLocalSpiritMotion(nextMotion);
    try {
      window.localStorage.setItem(LOCAL_ENTRY_SPIRIT_MOTION_KEY, nextMotion);
      window.dispatchEvent(new CustomEvent('tbgm-spirit-config-changed'));
    } catch {
      // Ignore
    }
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        entrySpiritMotion: nextMotion,
      },
    }));
    bakeryAudio.playBakeryBell('gate');
  };

  const handleToggleAutoColorMode = (targetMode: AutoColorEntryMode) => {
    const next = !activeAutoColorModes[targetMode];
    setLocalAutoColorModes((prev) => ({ ...prev, [targetMode]: next }));
    setLocalAutoColorPref(targetMode, next);
    const field = AUTO_COLOR_FIELD_MAP[targetMode];
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        [field]: next,
      },
    }));
    const meta = AUTO_COLOR_MODE_OPTIONS.find((item) => item.id === targetMode);
    const name = meta ? `${meta.emoji} ${meta.label}` : targetMode;
    pushToast(
      next
        ? `Đã bật tự đổi màu không giới hạn cho ${name} (đồng bộ Web & App)! ✨`
        : `Đã tắt tự đổi màu cho ${name}.`,
      next ? 'sparkle' : 'info'
    );
  };

  const activeEntrySelection: WelcomeEntryAnimationMode = syncedEntryAnimation || localEntryPref;
  const [resolvedConcreteMode, setResolvedConcreteMode] = useState<ConcreteEntryAnimationMode>(() =>
    resolveConcreteEntryMode(activeEntrySelection)
  );

  useEffect(() => {
    setResolvedConcreteMode(resolveConcreteEntryMode(activeEntrySelection));
  }, [activeEntrySelection]);

  const handleSelectEntryAnimation = (nextMode: WelcomeEntryAnimationMode) => {
    setLocalEntryPref(nextMode);
    setResolvedConcreteMode(resolveConcreteEntryMode(nextMode));
    try {
      window.localStorage.setItem(LOCAL_ENTRY_ANIMATION_STORAGE_KEY, nextMode);
      window.dispatchEvent(new Event('tbgm-entry-animation-changed'));
    } catch {
      // Ignore storage write errors
    }
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        entryAnimation: nextMode,
      },
    }));
    const meta = WELCOME_ENTRY_MODES.find((m) => m.id === nextMode);
    if (meta) {
      bakeryAudio.playBakeryBell('gate');
      pushToast(`Đã đổi hoạt ảnh ghé tiệm sang: ${meta.accentEmoji} ${meta.label}`, 'sparkle');
    }
  };

  const autoRandomColorEnabled = sealAppearance.autoRandomColor !== false;
  const activeSealRingHex = normalizeHex(sealAppearance.ringColorHex || '') || '#818cf8';
  const hasCustomSealRing = Boolean(normalizeHex(sealAppearance.ringColorHex || ''));
  const sealRingHsl = hexToHsl(activeSealRingHex);
  const savedSealRingColors = Array.isArray(sealAppearance.savedRingColors)
    ? sealAppearance.savedRingColors
    : [];
  const activeSealFont = getWebFontById(sealAppearance.fontId || DEFAULT_WEB_FONT_ID);
  const activeTitleFrame = getTitleBannerFrameById();
  const activeTitleTextHex =
    normalizeHex(sealAppearance.titleTextColorHex || '') || activeTitleFrame.defaultTextColor;
  const hasCustomTitleTextHex = Boolean(normalizeHex(sealAppearance.titleTextColorHex || ''));
  const savedTitleTextColors = Array.isArray(sealAppearance.savedTitleTextColors)
    ? sealAppearance.savedTitleTextColors
    : [];
  const [sealHexInput, setSealHexInput] = useState(activeSealRingHex);
  const [titleTextHexInput, setTitleTextHexInput] = useState(activeTitleTextHex);
  const [ownedFrameLimit, setOwnedFrameLimit] = useState(OWNED_FRAME_PAGE_SIZE);

  useEffect(() => {
    setSealHexInput(activeSealRingHex);
  }, [activeSealRingHex]);

  useEffect(() => {
    setTitleTextHexInput(activeTitleTextHex);
  }, [activeTitleTextHex]);

  useEffect(() => {
    if (!sealStyleOpen && !effectLogOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        sealStylePopoverRef.current &&
        !sealStylePopoverRef.current.contains(e.target as Node)
      ) {
        setSealStyleOpen(false);
        setEffectLogOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSealStyleOpen(false);
        setEffectLogOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [sealStyleOpen, effectLogOpen]);

  const toggleAutoRandomColor = (nextEnabled?: boolean) => {
    const target = typeof nextEnabled === 'boolean' ? nextEnabled : !autoRandomColorEnabled;
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        autoRandomColor: target,
      },
    }));
    if (target) {
      rollSealAutoColors();
      pushToast('Đã bật tự đổi màu ngẫu nhiên mỗi 5 giây cho Con Dấu & dòng chữ! ✨', 'sparkle');
    } else {
      pushToast('Đã chuyển sang giữ màu cố định theo lựa chọn của anh.', 'info');
    }
  };

  const applySealRingColor = (hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        autoRandomColor: false,
        ringColorHex: normalized,
      },
    }));
  };

  const resetSealRingColor = () => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        ringColorHex: '',
      },
    }));
    pushToast('Đã khôi phục màu vòng tròn Con Dấu mặc định.', 'info');
  };

  const saveCurrentSealRingColor = () => {
    updateSettings((prev) => {
      const existing = prev.sealAppearance?.savedRingColors || [];
      if (existing.includes(activeSealRingHex)) return prev;
      return {
        ...prev,
        sealAppearance: {
          ...(prev.sealAppearance || {}),
          ringColorHex: activeSealRingHex,
          savedRingColors: [activeSealRingHex, ...existing].slice(0, 14),
        },
      };
    });
    pushToast(`Đã lưu màu vòng tròn ${activeSealRingHex.toUpperCase()} ✨`, 'sparkle');
  };

  const removeSavedSealRingColor = (hex: string) => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        savedRingColors: (prev.sealAppearance?.savedRingColors || []).filter((c) => c !== hex),
      },
    }));
  };


  const applyTitleTextColor = (hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        autoRandomColor: false,
        titleTextColorHex: normalized,
      },
    }));
  };

  const resetTitleTextColor = () => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        titleTextColorHex: '',
      },
    }));
  };

  const saveCurrentTitleTextColor = () => {
    updateSettings((prev) => {
      const existing = prev.sealAppearance?.savedTitleTextColors || [];
      if (existing.includes(activeTitleTextHex)) return prev;
      return {
        ...prev,
        sealAppearance: {
          ...(prev.sealAppearance || {}),
          titleTextColorHex: activeTitleTextHex,
          savedTitleTextColors: [activeTitleTextHex, ...existing].slice(0, 12),
        },
      };
    });
    pushToast(`Đã lưu màu chữ tiêu đề ${activeTitleTextHex.toUpperCase()} ✨`, 'sparkle');
  };

  const removeSavedTitleTextColor = (hex: string) => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        savedTitleTextColors: (prev.sealAppearance?.savedTitleTextColors || []).filter(
          (c) => c !== hex
        ),
      },
    }));
  };


  const applySealFont = (fontId: WebFontId) => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        fontId,
      },
    }));
  };

  useEffect(() => {
    bakeryAudio.playBakeryBell('gate');
    return () => {
      if (knockTimerRef.current) {
        window.clearTimeout(knockTimerRef.current);
      }
      bakeryAudio.stopSealBgm();
    };
  }, []);

  useEffect(() => {
    if (!sealBgmEnabled) {
      bakeryAudio.stopSealBgm();
      return;
    }
    bakeryAudio.setVolume(musicVolume);
    bakeryAudio.startSealBgm();
    let cancelled = false;
    void bakeryAudio.unlock().then((unlocked) => {
      if (!cancelled) {
        setSealAudioUnlocked(unlocked);
      }
    });
    const unsub = bakeryAudio.onUnlockChange((unlocked) => {
      if (!cancelled) {
        setSealAudioUnlocked(unlocked);
      }
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [sealBgmEnabled, musicVolume]);

  useEffect(() => {
    if (!sealBgmEnabled || sealAudioUnlocked) return;
    const handleUnlock = () => {
      void bakeryAudio.unlock().then((unlocked) => {
        if (unlocked) setSealAudioUnlocked(true);
      });
    };
    const opts: AddEventListenerOptions = { capture: true, passive: true };
    window.addEventListener('pointerdown', handleUnlock, opts);
    window.addEventListener('touchstart', handleUnlock, opts);
    window.addEventListener('keydown', handleUnlock, opts);
    return () => {
      window.removeEventListener('pointerdown', handleUnlock, { capture: true });
      window.removeEventListener('touchstart', handleUnlock, { capture: true });
      window.removeEventListener('keydown', handleUnlock, { capture: true });
    };
  }, [sealBgmEnabled, sealAudioUnlocked]);

  useEffect(() => {
    if (activeUserAccount && !creatingNew) {
      setDisplayName(activeUserAccount.displayName);
      setNickname(activeUserAccount.nickname);
      setSealMotto(normalizeSealMotto(activeUserAccount.sealMotto));
      setAvatarUrl(resolveKuromiSafeAvatar(activeUserAccount.avatarUrl));
      setFrameId(activeUserAccount.frameId || 'heart-aoi-mystic');
    } else if (!activeUserAccount) {
      setCreatingNew(true);
    }
  }, [activeUserAccount, creatingNew]);

  const ownedCatalogFrames = useMemo(() => {
    const ownedSet = new Set(entertainment.ownedAvatarFrames || []);
    return AVATAR_FRAMES.filter((f) => ownedSet.has(f.id)).sort((a, b) => a.number - b.number);
  }, [entertainment.ownedAvatarFrames]);

  const visibleOwnedCatalogFrames = useMemo(
    () => ownedCatalogFrames.slice(0, ownedFrameLimit),
    [ownedCatalogFrames, ownedFrameLimit]
  );

  const handleKnockSeal = () => {
    if (knocking) return;
    setKnocking(true);
    void bakeryAudio.unlock();
    bakeryAudio.playBakeryBell('gate');
    if (knockTimerRef.current) window.clearTimeout(knockTimerRef.current);
    knockTimerRef.current = window.setTimeout(() => {
      setKnocking(false);
      setStage('account');
    }, 220);
  };

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP...).', 'error');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await compressAvatarFile(file);
      setAvatarUrl(dataUrl);
      if (activeUserAccount && !creatingNew) {
        updateActiveDeviceAccount({ avatarUrl: dataUrl });
        pushToast('Đã cập nhật ảnh đại diện mới trên thiết bị! ✨', 'sparkle');
      }
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Không thể tải ảnh đại diện.',
        'error'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectFrame = (nextFrameId: string) => {
    const isCatalogFrame = AVATAR_FRAMES_BY_ID.has(nextFrameId);
    if (isCatalogFrame) {
      const isAlreadySelected =
        frameId === nextFrameId || entertainment.equippedAvatarFrameId === nextFrameId;
      const targetFrame = isAlreadySelected ? 'heart-aoi-mystic' : nextFrameId;
      const targetShopFrame = isAlreadySelected ? null : nextFrameId;
      setFrameId(targetFrame);
      if (activeUserAccount && !creatingNew) {
        updateActiveDeviceAccount({ frameId: targetFrame });
      }
      updateEntertainment((prev) => ({
        ...prev,
        equippedAvatarFrameId: targetShopFrame,
      }));
      pushToast(
        isAlreadySelected
          ? 'Đã gỡ khung ảnh đại diện đang đeo.'
          : 'Đã trang bị khung ảnh đại diện đã mua! 💙💜',
        'sparkle'
      );
      return;
    }

    setFrameId(nextFrameId);
    if (activeUserAccount && !creatingNew) {
      updateActiveDeviceAccount({ frameId: nextFrameId });
      pushToast('Đã đổi màu viền Con Dấu 3D! 💙💜', 'sparkle');
    }
  };

  const handleResetKuromiAvatar = () => {
    setAvatarUrl(KUROMI_DEFAULT_AVATAR_PATH);
    if (activeUserAccount && !creatingNew) {
      updateActiveDeviceAccount({ avatarUrl: KUROMI_DEFAULT_AVATAR_PATH });
      pushToast('Đã đặt logo mặt Kuromi vào nút Con Dấu! 🖤💜', 'sparkle');
    }
  };

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (!cleanName) {
      pushToast('Vui lòng nhập tên hiển thị hoặc biệt danh của bạn nhé!', 'error');
      return;
    }

    const cleanMotto = isAdmin
      ? sealMotto.trim() || DEFAULT_SEAL_CAPTION
      : DEFAULT_SEAL_CAPTION;

    if (activeUserAccount && !creatingNew) {
      updateActiveDeviceAccount({
        displayName: cleanName,
        nickname,
        avatarUrl,
        frameId,
        sealMotto: cleanMotto,
      });
      pushToast(`Đã lưu hồ sơ "${cleanName}" tự động trên thiết bị! 💙💜`, 'sparkle');
      setUserAccountModalOpen(false);
      return;
    }

    const created = loginOrCreateDeviceAccount({
      displayName: cleanName,
      nickname,
      avatarUrl,
      frameId,
      sealMotto: cleanMotto,
    });
    if (created) {
      setCreatingNew(false);
      setUserAccountModalOpen(false);
    }
  };

  const handleStartNewAccount = () => {
    setCreatingNew(true);
    setDisplayName('');
    setNickname('');
    setSealMotto(DEFAULT_SEAL_CAPTION);
    setAvatarUrl(KUROMI_DEFAULT_AVATAR_PATH);
    setFrameId('heart-aoi-mystic');
    setActiveTab('profile');
  };

  const gateCaption = (sealMotto || DEFAULT_SEAL_CAPTION).trim().toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#f6edff] text-[#2e1e4b] tbgm-surface-keep-colors"
      role="dialog"
      aria-modal="true"
      aria-label="Cổng Con Dấu & Tài Khoản Thiết Bị"
    >
      {/* Full-Bleed True Live-Wallpaper Welcome Gate Background (actual giant butterfly flapping & flying, rolling cloud seas, floating big painted stars, 3D parallax crystal stars, rotating underwater mandala, directional cyber circuitry waves) */}
      <WelcomeGateLiveBackground
        bgId={activeEntryBgId === 'classic-room' ? 'classic-room' : displayedGateBg.id}
        bgUrl={activeGateBgUrl}
        effect={activeEntryBgId === 'classic-room' ? 'stars' : displayedGateBg.effect}
        enabled={stage === 'gate' && settings.animationsEnabled !== false}
      />
      {/* Airy Light Pastel Highlight Veil */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.05) 0%, rgba(248, 238, 255, 0.14) 64%, rgba(235, 218, 255, 0.24) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Soft Ambient Center Highlight Behind Seal & Caption */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        style={{ contain: 'layout style paint' }}
        aria-hidden="true"
      >
        <div
          className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-40 h-64 rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.52) 0%, rgba(216,180,254,0.22) 48%, transparent 72%)',
          }}
        />
      </div>

      {/* Top-Left Con Dấu Controls Stack: Nhạc Con Dấu + Bảng màu, Vòng phép & Font chữ */}
      <div
        ref={sealStylePopoverRef}
        className="fixed top-4 left-4 z-30 flex flex-col items-start gap-2"
      >
        <button
          type="button"
          onClick={() => {
            const next = !sealBgmEnabled;
            setSealBgmEnabled(next);
            if (next) {
              void bakeryAudio.unlock().then((unlocked) => {
                setSealAudioUnlocked(unlocked);
              });
              bakeryAudio.setVolume(musicVolume);
              bakeryAudio.startSealBgm();
            } else {
              bakeryAudio.stopSealBgm();
            }
          }}
          aria-label={sealBgmEnabled ? 'Tắt nhạc nền Con Dấu' : 'Bật nhạc nền Con Dấu'}
          title={sealBgmEnabled ? 'Nhạc nền Con Dấu đang bật' : 'Nhạc nền Con Dấu đang tắt'}
          className="h-10 px-3.5 rounded-full bg-white/88 hover:bg-white border border-purple-200 text-[#3b1d68] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer backdrop-blur-md shadow-md transition-colors"
        >
          {sealBgmEnabled ? (
            <Volume2
              className={`w-4 h-4 text-[#6d28d9] shrink-0 ${
                sealAudioUnlocked ? 'animate-pulse' : ''
              }`}
            />
          ) : (
            <VolumeX className="w-4 h-4 text-purple-400 shrink-0" />
          )}
          <span>
            {!sealBgmEnabled
              ? 'Tắt nhạc'
              : sealAudioUnlocked
                ? 'Nhạc Con Dấu'
                : 'Chạm bật nhạc'}
          </span>
        </button>

        {/* Unlimited Outer Circle Color Palette, Entry Animation Switcher & Font Button */}
        <button
          type="button"
          onClick={() => {
            setEffectLogOpen(false);
            setSealStyleOpen((v) => !v);
          }}
          aria-expanded={sealStyleOpen}
          aria-label="Mở tuỳ chỉnh hoạt ảnh ghé tiệm, bảng màu không giới hạn và font chữ"
          title="Đổi hoạt ảnh ghé tiệm, bảng màu không giới hạn & font chữ"
          className={`h-10 px-3.5 rounded-full border text-[#3b1d68] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer backdrop-blur-md shadow-md transition-colors ${
            sealStyleOpen
              ? 'bg-white border-purple-400 ring-2 ring-purple-300/60'
              : 'bg-white/88 hover:bg-white border-purple-200'
          }`}
        >
          <SealPaletteDot autoEnabled={autoRandomColorEnabled} fallbackHex={activeSealRingHex} />
          <Sparkles className="w-3.5 h-3.5 text-[#6d28d9] shrink-0" />
          <span>Hoạt ảnh &amp; Màu</span>
        </button>

        {/* Nhật ký hiệu ứng Button (directly beneath Hoạt ảnh & Màu) */}
        <button
          type="button"
          onClick={() => {
            setSealStyleOpen(false);
            setEffectLogOpen((v) => !v);
          }}
          aria-expanded={effectLogOpen}
          aria-label="Mở nhật ký hiệu ứng và điều khiển giao diện ghé tiệm"
          title="Nhật ký hiệu ứng & tất cả nút điều khiển giao diện"
          className={`h-10 px-3.5 rounded-full border text-[#3b1d68] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer backdrop-blur-md shadow-md transition-colors ${
            effectLogOpen
              ? 'bg-white border-purple-400 ring-2 ring-purple-300/60'
              : 'bg-white/88 hover:bg-white border-purple-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-[#6d28d9] shrink-0" />
          <span>Nhật ký hiệu ứng</span>
        </button>

        {sealStyleOpen && (
          <div className="w-[320px] sm:w-[360px] max-w-[calc(100vw-2rem)] max-h-[74dvh] overflow-y-auto rounded-3xl bg-white/95 border border-purple-200/95 p-3.5 shadow-[0_18px_48px_rgba(88,28,135,0.28)] text-[#2e1e4b] tbgm-surface-keep-colors space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-purple-100">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="w-4 h-4 text-[#6d28d9] shrink-0" />
                <span className="text-xs font-extrabold text-[#3b1d68] truncate">
                  Giao Diện Ghé Tiệm · Hoạt Ảnh &amp; Màu
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSealStyleOpen(false)}
                aria-label="Đóng bảng tuỳ chỉnh giao diện ghé tiệm"
                className="w-7 h-7 rounded-full bg-purple-50 hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 4 Mode Tabs: Animation, Background, Color, Font */}
            <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-purple-50/90 border border-purple-100">
              <button
                type="button"
                onClick={() => setSealStyleTab('animation')}
                className={`h-8 px-1.5 rounded-xl text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  sealStyleTab === 'animation'
                    ? 'bg-[#6d28d9] text-white shadow-xs'
                    : 'text-[#4c1d95] hover:bg-white/70'
                }`}
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span className="truncate">Hoạt ảnh</span>
              </button>
              <button
                type="button"
                onClick={() => setSealStyleTab('background')}
                className={`h-8 px-1.5 rounded-xl text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  sealStyleTab === 'background'
                    ? 'bg-[#6d28d9] text-white shadow-xs'
                    : 'text-[#4c1d95] hover:bg-white/70'
                }`}
              >
                <ImageIcon className="w-3 h-3 shrink-0" />
                <span className="truncate">Background</span>
              </button>
              <button
                type="button"
                onClick={() => setSealStyleTab('color')}
                className={`h-8 px-1.5 rounded-xl text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  sealStyleTab === 'color'
                    ? 'bg-[#6d28d9] text-white shadow-xs'
                    : 'text-[#4c1d95] hover:bg-white/70'
                }`}
              >
                <Palette className="w-3 h-3 shrink-0" />
                <span className="truncate">Màu sắc</span>
              </button>
              <button
                type="button"
                onClick={() => setSealStyleTab('font')}
                className={`h-8 px-1.5 rounded-xl text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  sealStyleTab === 'font'
                    ? 'bg-[#6d28d9] text-white shadow-xs'
                    : 'text-[#4c1d95] hover:bg-white/70'
                }`}
              >
                <Type className="w-3 h-3 shrink-0" />
                <span className="truncate">Font chữ</span>
              </button>
            </div>

            {sealStyleTab === 'animation' ? (
              <div className="space-y-2.5">
                {/* Show / Hide Wish Card Toggle */}
                <div className="p-2.5 rounded-2xl bg-gradient-to-r from-pink-50 via-purple-50 to-violet-50 border border-purple-200/90 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-[#3b1d68]">
                      Hiển thị lời chúc ghé tiệm
                    </div>
                    <div className="text-[10px] text-[#6b4d8a]">
                      Bật hoặc tắt khung lời chúc đi kèm hoạt ảnh
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleShowWish()}
                    className={`h-7 px-2.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-colors shrink-0 ${
                      showWishEnabled
                        ? 'bg-[#6d28d9] text-white shadow-xs'
                        : 'bg-white border border-purple-200 text-[#4c1d95]'
                    }`}
                  >
                    {showWishEnabled ? 'Đang bật' : 'Đã tắt'}
                  </button>
                </div>

                {/* Auto Random Sweet Wish / Blessing Toggle */}
                <div className="p-2.5 rounded-2xl bg-gradient-to-r from-violet-50 via-purple-50 to-pink-50 border border-purple-200/90 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-[#3b1d68]">
                      Tự động random lời chúc ngẫu nhiên
                    </div>
                    <div className="text-[10px] text-[#6b4d8a]">
                      Tự đổi thư ngọt &amp; lời chúc phúc liên tục mỗi 6–7s
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAutoRandomWish()}
                    className={`h-7 px-2.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-colors shrink-0 ${
                      autoRandomWishEnabled
                        ? 'bg-[#6d28d9] text-white shadow-xs'
                        : 'bg-white border border-purple-200 text-[#4c1d95]'
                    }`}
                  >
                    {autoRandomWishEnabled ? 'Đang bật' : 'Đã tắt'}
                  </button>
                </div>

                <div className="text-[10.5px] font-semibold text-[#5b21b6] px-1">
                  Tự do chọn hoạt ảnh chào mừng lúc ghé tiệm (đồng bộ App &amp; Web):
                </div>
                <div className="space-y-1.5">
                  {WELCOME_ENTRY_MODES.map((item) => {
                    const selected = activeEntrySelection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectEntryAnimation(item.id)}
                        className={`w-full text-left p-2 rounded-2xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                          selected
                            ? 'bg-purple-100/95 border-purple-400 ring-2 ring-purple-300/40 shadow-xs'
                            : 'bg-purple-50/55 border-purple-100 hover:bg-purple-50'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-white/90 border border-purple-100 flex items-center justify-center shrink-0 overflow-hidden p-1">
                          {item.assetPath ? (
                            <img
                              src={item.assetPath}
                              alt={item.label}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <span className="text-xl leading-none">{item.accentEmoji}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold text-[#2e1e4b] truncate">
                            {item.accentEmoji} {item.label}
                          </div>
                          <div className="text-[10px] text-[#6b4d8a] leading-snug line-clamp-2">
                            {item.subtitle}
                          </div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#6d28d9] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : sealStyleTab === 'background' ? (
              <div className="space-y-2.5">
                {/* Separate Sub-Tabs: 120 Sweet 2D vs 185 Gothic 2D vs 62 Animated Backgrounds */}
                <div
                  className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-pink-50/90 border border-pink-200/80"
                  role="tablist"
                  aria-label="Phân loại kho ảnh nền ghé tiệm"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={bgGalleryTab === 'sweet2d'}
                    onClick={() => {
                      setBgGalleryTab('sweet2d');
                      bakeryAudio.playBakeryBell('gate');
                    }}
                    className={`h-8 px-1.5 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      bgGalleryTab === 'sweet2d'
                        ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs'
                        : 'text-[#7a2856] hover:bg-white/75'
                    }`}
                  >
                    <span aria-hidden="true">🌸</span>
                    <span className="truncate">
                      2D Ngọt ({WELCOME_GATE_2D_SWEET_BACKGROUNDS.length})
                    </span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={bgGalleryTab === 'gothic2d'}
                    onClick={() => {
                      setBgGalleryTab('gothic2d');
                      bakeryAudio.playBakeryBell('gate');
                    }}
                    className={`h-8 px-1.5 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      bgGalleryTab === 'gothic2d'
                        ? 'bg-gradient-to-r from-purple-800 via-fuchsia-800 to-rose-900 text-white shadow-xs'
                        : 'text-[#4c1d95] hover:bg-white/75'
                    }`}
                  >
                    <span aria-hidden="true">🦇</span>
                    <span className="truncate">
                      2D Ma Ám ({WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.length})
                    </span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={bgGalleryTab === 'animated'}
                    onClick={() => {
                      setBgGalleryTab('animated');
                      bakeryAudio.playBakeryBell('gate');
                    }}
                    className={`h-8 px-1.5 rounded-xl text-[10px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      bgGalleryTab === 'animated'
                        ? 'bg-[#6d28d9] text-white shadow-xs'
                        : 'text-[#4c1d95] hover:bg-white/75'
                    }`}
                  >
                    <span aria-hidden="true">✨</span>
                    <span className="truncate">
                      Nền Động ({WELCOME_GATE_BACKGROUNDS.length})
                    </span>
                  </button>
                </div>

                {bgGalleryTab === 'sweet2d' ? (
                  (() => {
                    const filteredSweet2d =
                      sweet2dCategory === 'Tất cả'
                        ? WELCOME_GATE_2D_SWEET_BACKGROUNDS
                        : WELCOME_GATE_2D_SWEET_BACKGROUNDS.filter(
                            (bg) => bg.category === sweet2dCategory
                          );
                    const totalPages = Math.max(
                      1,
                      Math.ceil(filteredSweet2d.length / SWEET_2D_BG_PAGE_SIZE)
                    );
                    const safePage = Math.min(sweet2dPage, totalPages - 1);
                    const pageSlice = filteredSweet2d.slice(
                      safePage * SWEET_2D_BG_PAGE_SIZE,
                      (safePage + 1) * SWEET_2D_BG_PAGE_SIZE
                    );
                    const isRandomSweet2dActive =
                      activeEntryBgId === 'random' && activeEntryBgScope === 'sweet2d';
                    const isAutoRandomSweet2d =
                      autoRandomBgEnabled && isRandomSweet2dActive;

                    return (
                      <div className="space-y-2.5">
                        {/* Sweet 2D Auto-Rotate & Quick Randomizer */}
                        <div className="p-2.5 rounded-2xl bg-gradient-to-r from-rose-50 via-pink-50 to-amber-50 border border-pink-200/90 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[11px] font-extrabold text-[#7a2856]">
                                Kho {WELCOME_GATE_2D_SWEET_BACKGROUNDS.length} Ảnh 2D Ngọt Ngào Đáng Yêu
                              </div>
                              <div className="text-[10px] text-[#9d4474] truncate">
                                Đang hiện:{' '}
                                {activeEntryBgId === 'classic-room'
                                  ? 'Nền phòng sao cổ điển'
                                  : displayedGateBg.name}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleAutoRandomBg(!isAutoRandomSweet2d, 'sweet2d')
                              }
                              className={`h-7 px-2.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-colors shrink-0 whitespace-nowrap ${
                                isAutoRandomSweet2d
                                  ? 'bg-rose-500 text-white shadow-xs'
                                  : 'bg-white border border-pink-200 text-[#7a2856]'
                              }`}
                            >
                              {isAutoRandomSweet2d ? 'Đang bật' : 'Tự đổi 8s'}
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleRollGateBgNow('sweet2d')}
                              className="h-8 px-2 rounded-xl bg-white hover:bg-rose-50 border border-pink-200 text-[10px] font-bold text-[#7a2856] inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                            >
                              <Dices className="w-3 h-3 shrink-0" />
                              <span className="truncate">Đổi ảnh 2D ngay</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectGateBg('random', 'sweet2d')}
                              className={`h-8 px-2 rounded-xl border text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                                isRandomSweet2dActive
                                  ? 'bg-rose-500 border-rose-500 text-white'
                                  : 'bg-white hover:bg-rose-50 border-pink-200 text-[#7a2856]'
                              }`}
                            >
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span className="truncate">
                                Ngẫu nhiên {WELCOME_GATE_2D_SWEET_BACKGROUNDS.length} ảnh 2D
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Category Filter Strip */}
                        <div className="flex items-center gap-1 overflow-x-auto pb-1 tbgm-no-scrollbar">
                          {(['Tất cả', ...WELCOME_GATE_2D_CATEGORIES] as const).map((cat) => {
                            const active = sweet2dCategory === cat;
                            return (
                              <button
                                key={`2d-cat-${cat}`}
                                type="button"
                                onClick={() => {
                                  setSweet2dCategory(cat);
                                  setSweet2dPage(0);
                                }}
                                className={`h-7 px-2.5 rounded-lg text-[10px] font-bold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-rose-500 border-rose-500 text-white shadow-2xs'
                                    : 'bg-white border-pink-200/80 text-[#7a2856] hover:bg-rose-50'
                                }`}
                              >
                                {cat === 'Tất cả'
                                  ? `Tất cả (${WELCOME_GATE_2D_SWEET_BACKGROUNDS.length})`
                                  : cat}
                              </button>
                            );
                          })}
                        </div>

                        {/* 2D Sweet Images Paginated Grid */}
                        <div className="grid grid-cols-3 gap-2">
                          {pageSlice.map((bg, localIdx) => {
                            const globalIdx = safePage * SWEET_2D_BG_PAGE_SIZE + localIdx;
                            const isFixedSelected = activeEntryBgId === bg.id;
                            const isCurrentlyShowing =
                              activeEntryBgId === 'random' && displayedGateBg.id === bg.id;
                            return (
                              <button
                                key={bg.id}
                                type="button"
                                onClick={() => handleSelectGateBg(bg.id, 'sweet2d')}
                                title={`${bg.name} · ${bg.category}`}
                                className={`group relative rounded-2xl overflow-hidden border-2 text-left transition-transform cursor-pointer aspect-[3/4] ${
                                  isFixedSelected
                                    ? 'border-rose-500 ring-2 ring-pink-300/70 scale-[1.02] shadow-md'
                                    : isCurrentlyShowing
                                      ? 'border-pink-400 shadow-sm'
                                      : 'border-pink-100 hover:border-pink-300'
                                }`}
                                style={{
                                  contain: 'layout style paint',
                                  backgroundColor: '#fdf2f8',
                                  backgroundImage:
                                    'linear-gradient(155deg, #fff1f2 0%, #fce7f3 50%, #f3e8ff 100%)',
                                }}
                              >
                                <img
                                  src={bg.thumbUrl}
                                  alt={bg.name}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 px-1.5 py-1 bg-gradient-to-t from-[#3b1230]/85 via-[#3b1230]/45 to-transparent">
                                  <div className="text-[9px] font-bold text-white leading-tight line-clamp-2 drop-shadow-xs">
                                    {globalIdx + 1}. {bg.name}
                                  </div>
                                </div>
                                {isFixedSelected && (
                                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm">
                                    <Check className="w-3 h-3" />
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-pink-100">
                            <button
                              type="button"
                              onClick={() => setSweet2dPage((p) => Math.max(0, p - 1))}
                              disabled={safePage <= 0}
                              className="h-7 px-2.5 rounded-lg border border-pink-200 bg-white hover:bg-rose-50 disabled:opacity-45 disabled:cursor-not-allowed text-[10px] font-bold text-[#7a2856] cursor-pointer whitespace-nowrap"
                            >
                              ‹ Trước
                            </button>
                            <div className="flex items-center gap-1">
                              {Array.from({ length: totalPages }, (_, pageNum) => (
                                <button
                                  key={`2d-pg-${pageNum}`}
                                  type="button"
                                  onClick={() => setSweet2dPage(pageNum)}
                                  className={`w-6 h-7 rounded-lg text-[10px] font-bold tabular-nums cursor-pointer transition-colors ${
                                    pageNum === safePage
                                      ? 'bg-rose-500 text-white'
                                      : 'bg-pink-50 text-[#7a2856] hover:bg-pink-100'
                                  }`}
                                >
                                  {pageNum + 1}
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSweet2dPage((p) => Math.min(totalPages - 1, p + 1))
                              }
                              disabled={safePage >= totalPages - 1}
                              className="h-7 px-2.5 rounded-lg border border-pink-200 bg-white hover:bg-rose-50 disabled:opacity-45 disabled:cursor-not-allowed text-[10px] font-bold text-[#7a2856] cursor-pointer whitespace-nowrap"
                            >
                              Sau ›
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : bgGalleryTab === 'gothic2d' ? (
                  (() => {
                    const filteredGothic2d =
                      gothic2dCategory === 'Tất cả'
                        ? WELCOME_GATE_GOTHIC_2D_BACKGROUNDS
                        : WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.filter(
                            (bg) => bg.category === gothic2dCategory
                          );
                    const totalPages = Math.max(
                      1,
                      Math.ceil(filteredGothic2d.length / SWEET_2D_BG_PAGE_SIZE)
                    );
                    const safePage = Math.min(gothic2dPage, totalPages - 1);
                    const pageSlice = filteredGothic2d.slice(
                      safePage * SWEET_2D_BG_PAGE_SIZE,
                      (safePage + 1) * SWEET_2D_BG_PAGE_SIZE
                    );
                    const isRandomGothic2dActive =
                      activeEntryBgId === 'random' && activeEntryBgScope === 'gothic2d';
                    const isAutoRandomGothic2d =
                      autoRandomBgEnabled && isRandomGothic2dActive;

                    return (
                      <div className="space-y-2.5">
                        {/* Gothic 2D Auto-Rotate & Quick Randomizer */}
                        <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#1a0b2e] via-[#281242] to-[#321238] border border-purple-400/50 text-white space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[11px] font-extrabold text-purple-100">
                                Kho {WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.length} Ảnh 2D Anime Ma Ám &amp; Gothic
                              </div>
                              <div className="text-[10px] text-purple-200/85 truncate">
                                Đang hiện:{' '}
                                {activeEntryBgId === 'classic-room'
                                  ? 'Nền phòng sao cổ điển'
                                  : displayedGateBg.name}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleAutoRandomBg(!isAutoRandomGothic2d, 'gothic2d')
                              }
                              className={`h-7 px-2.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-colors shrink-0 whitespace-nowrap ${
                                isAutoRandomGothic2d
                                  ? 'bg-purple-500 text-white shadow-xs'
                                  : 'bg-[#120722] border border-purple-300/60 text-purple-100 hover:bg-purple-900/60'
                              }`}
                            >
                              {isAutoRandomGothic2d ? 'Đang bật' : 'Tự đổi 8s'}
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleRollGateBgNow('gothic2d')}
                              className="h-8 px-2 rounded-xl bg-[#120722]/90 hover:bg-purple-900/80 border border-purple-300/50 text-[10px] font-bold text-purple-100 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                            >
                              <Dices className="w-3 h-3 shrink-0" />
                              <span className="truncate">Đổi ảnh ma ám ngay</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectGateBg('random', 'gothic2d')}
                              className={`h-8 px-2 rounded-xl border text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                                isRandomGothic2dActive
                                  ? 'bg-purple-600 border-purple-300 text-white'
                                  : 'bg-[#120722]/90 hover:bg-purple-900/80 border-purple-300/50 text-purple-100'
                              }`}
                            >
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span className="truncate">
                                Ngẫu nhiên {WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.length} ảnh ma ám
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Gothic Category Filter Strip */}
                        <div className="flex items-center gap-1 overflow-x-auto pb-1 tbgm-no-scrollbar">
                          {(['Tất cả', ...WELCOME_GATE_GOTHIC_2D_CATEGORIES] as const).map((cat) => {
                            const active = gothic2dCategory === cat;
                            return (
                              <button
                                key={`gothic-2d-cat-${cat}`}
                                type="button"
                                onClick={() => {
                                  setGothic2dCategory(cat);
                                  setGothic2dPage(0);
                                }}
                                className={`h-7 px-2.5 rounded-lg text-[10px] font-bold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-purple-700 border-purple-500 text-white shadow-2xs'
                                    : 'bg-purple-50/90 border-purple-200 text-[#3b1d68] hover:bg-purple-100'
                                }`}
                              >
                                {cat === 'Tất cả'
                                  ? `Tất cả (${WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.length})`
                                  : cat}
                              </button>
                            );
                          })}
                        </div>

                        {/* Gothic 2D Images Paginated Grid */}
                        <div className="grid grid-cols-3 gap-2">
                          {pageSlice.map((bg, localIdx) => {
                            const globalIdx = safePage * SWEET_2D_BG_PAGE_SIZE + localIdx;
                            const isFixedSelected = activeEntryBgId === bg.id;
                            const isCurrentlyShowing =
                              activeEntryBgId === 'random' && displayedGateBg.id === bg.id;
                            return (
                              <button
                                key={bg.id}
                                type="button"
                                onClick={() => handleSelectGateBg(bg.id, 'gothic2d')}
                                title={`${bg.name} · ${bg.category}`}
                                className={`group relative rounded-2xl overflow-hidden border-2 text-left transition-transform cursor-pointer aspect-[3/4] ${
                                  isFixedSelected
                                    ? 'border-purple-600 ring-2 ring-purple-400/75 scale-[1.02] shadow-md'
                                    : isCurrentlyShowing
                                      ? 'border-fuchsia-500 shadow-sm'
                                      : 'border-purple-200/80 hover:border-purple-400'
                                }`}
                                style={{
                                  contain: 'layout style paint',
                                  backgroundColor: '#0e071c',
                                  backgroundImage:
                                    'linear-gradient(155deg, #160a28 0%, #24103a 55%, #0c0618 100%)',
                                }}
                              >
                                <img
                                  src={bg.thumbUrl}
                                  alt={bg.name}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 px-1.5 py-1 bg-gradient-to-t from-[#090412]/90 via-[#090412]/55 to-transparent">
                                  <div className="text-[9px] font-bold text-white leading-tight line-clamp-2 drop-shadow-xs">
                                    {globalIdx + 1}. {bg.name}
                                  </div>
                                </div>
                                {isFixedSelected && (
                                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-sm">
                                    <Check className="w-3 h-3" />
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-purple-200">
                            <button
                              type="button"
                              onClick={() => setGothic2dPage((p) => Math.max(0, p - 1))}
                              disabled={safePage <= 0}
                              className="h-7 px-2.5 rounded-lg border border-purple-200 bg-white hover:bg-purple-50 disabled:opacity-45 disabled:cursor-not-allowed text-[10px] font-bold text-[#3b1d68] cursor-pointer whitespace-nowrap"
                            >
                              ‹ Trước
                            </button>
                            <div className="flex items-center gap-1 flex-wrap justify-center">
                              {Array.from({ length: totalPages }, (_, pageNum) => (
                                <button
                                  key={`gothic-2d-pg-${pageNum}`}
                                  type="button"
                                  onClick={() => setGothic2dPage(pageNum)}
                                  className={`w-6 h-7 rounded-lg text-[10px] font-bold tabular-nums cursor-pointer transition-colors ${
                                    pageNum === safePage
                                      ? 'bg-purple-700 text-white'
                                      : 'bg-purple-50 text-[#3b1d68] hover:bg-purple-100'
                                  }`}
                                >
                                  {pageNum + 1}
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setGothic2dPage((p) => Math.min(totalPages - 1, p + 1))
                              }
                              disabled={safePage >= totalPages - 1}
                              className="h-7 px-2.5 rounded-lg border border-purple-200 bg-white hover:bg-purple-50 disabled:opacity-45 disabled:cursor-not-allowed text-[10px] font-bold text-[#3b1d68] cursor-pointer whitespace-nowrap"
                            >
                              Sau ›
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <div className="space-y-2.5">
                    {/* Auto Random Animated Background Control (62 Curated Animated Backgrounds) */}
                    <div className="p-2.5 rounded-2xl bg-gradient-to-r from-violet-50 via-purple-50 to-pink-50 border border-purple-200/90 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-extrabold text-[#3b1d68]">
                            Tự đổi nền động ngẫu nhiên ({WELCOME_GATE_BACKGROUNDS.length} nền)
                          </div>
                          <div className="text-[10px] text-[#6b4d8a] truncate">
                            Đang hiện:{' '}
                            {activeEntryBgId === 'classic-room'
                              ? 'Nền phòng sao cổ điển'
                              : displayedGateBg.name}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleAutoRandomBg(
                              !(
                                autoRandomBgEnabled &&
                                activeEntryBgId === 'random' &&
                                (activeEntryBgScope === 'animated' || activeEntryBgScope === 'all')
                              ),
                              'animated'
                            )
                          }
                          className={`h-7 px-2.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-colors shrink-0 ${
                            autoRandomBgEnabled &&
                            activeEntryBgId === 'random' &&
                            (activeEntryBgScope === 'animated' || activeEntryBgScope === 'all')
                              ? 'bg-[#6d28d9] text-white shadow-xs'
                              : 'bg-white border border-purple-200 text-[#4c1d95]'
                          }`}
                        >
                          {autoRandomBgEnabled &&
                          activeEntryBgId === 'random' &&
                          (activeEntryBgScope === 'animated' || activeEntryBgScope === 'all')
                            ? 'Đang bật'
                            : 'Đã tắt'}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRollGateBgNow('animated')}
                          className="h-8 px-2 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-[10px] font-bold text-[#4c1d95] inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                        >
                          <Dices className="w-3 h-3 shrink-0" />
                          <span className="truncate">Đổi nền động ngay</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectGateBg('random', 'animated')}
                          className={`h-8 px-2 rounded-xl border text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                            activeEntryBgId === 'random' && activeEntryBgScope === 'animated'
                              ? 'bg-[#6d28d9] border-purple-500 text-white'
                              : 'bg-white hover:bg-purple-50 border-purple-200 text-[#4c1d95]'
                          }`}
                        >
                          <Sparkles className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            Ngẫu nhiên {WELCOME_GATE_BACKGROUNDS.length} nền động
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* 62 Curated Animated Backgrounds Grid */}
                    <div className="text-[10.5px] font-semibold text-[#5b21b6] px-1">
                      Bộ sưu tập {WELCOME_GATE_BACKGROUNDS.length} nền động chuyển động (chạm để chọn cố định):
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {WELCOME_GATE_BACKGROUNDS.map((bg, idx) => {
                        const isFixedSelected = activeEntryBgId === bg.id;
                        const isCurrentlyShowing =
                          activeEntryBgId === 'random' && displayedGateBg.id === bg.id;
                        const hasMotion = Boolean(bg.effect && bg.effect !== 'none');
                        return (
                          <button
                            key={bg.id}
                            type="button"
                            onClick={() => handleSelectGateBg(bg.id, 'animated')}
                            title={bg.name}
                            className={`group relative rounded-2xl overflow-hidden border-2 text-left transition-transform cursor-pointer aspect-[3/4] ${
                              isFixedSelected
                                ? 'border-[#6d28d9] ring-2 ring-purple-300/60 scale-[1.02] shadow-md'
                                : isCurrentlyShowing
                                  ? 'border-pink-400 shadow-sm'
                                  : 'border-purple-100 hover:border-purple-300'
                            }`}
                            style={{ contain: 'layout style paint' }}
                          >
                            <img
                              src={bg.thumbUrl}
                              alt={bg.name}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            {hasMotion && !isFixedSelected && (
                              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-full bg-[#24113d]/75 text-[8px] font-extrabold text-amber-200 leading-none">
                                ✨ Động
                              </span>
                            )}
                            <div className="absolute inset-x-0 bottom-0 px-1.5 py-1 bg-gradient-to-t from-[#24113d]/85 via-[#24113d]/50 to-transparent">
                              <div className="text-[9px] font-bold text-white leading-tight line-clamp-2 drop-shadow-xs">
                                {idx + 1}. {bg.name}
                              </div>
                            </div>
                            {isFixedSelected && (
                              <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#6d28d9] text-white flex items-center justify-center shadow-sm">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : sealStyleTab === 'color' ? (
              <div className="space-y-3">
                {/* 5-second Auto Random Color Control for Con Dấu & "GHÉ TIỆM MUA BÁNH" */}
                <div className="p-2.5 rounded-2xl bg-gradient-to-r from-violet-50 via-purple-50 to-pink-50 border border-purple-200/90 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold text-[#3b1d68]">
                        Tự đổi màu ngẫu nhiên mỗi 5s
                      </div>
                      <div className="text-[10px] text-[#6b4d8a]">
                        Đồng bộ Con Dấu &amp; “{gateCaption}”
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAutoRandomColor()}
                      className={`h-7 px-2.5 rounded-full text-[10px] font-extrabold cursor-pointer transition-colors shrink-0 ${
                        autoRandomColorEnabled
                          ? 'bg-[#6d28d9] text-white shadow-xs'
                          : 'bg-white border border-purple-200 text-[#4c1d95]'
                      }`}
                    >
                      {autoRandomColorEnabled ? 'Đang bật' : 'Đã tắt'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!autoRandomColorEnabled) {
                        toggleAutoRandomColor(true);
                      } else {
                        rollSealAutoColors();
                      }
                    }}
                    className="w-full h-7 px-2.5 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-[10px] font-bold text-[#4c1d95] inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Dices className="w-3 h-3" />
                    <span>Đổi màu ngẫu nhiên ngay</span>
                  </button>
                </div>

                {/* Unlimited 360° Auto-Color Synced Toggles for Entry Animations */}
                <div className="p-2.5 rounded-2xl bg-purple-50/85 border border-purple-200/80 space-y-2">
                  <div>
                    <div className="text-[11px] font-extrabold text-[#3b1d68]">
                      Tự đổi màu vô hạn 360° (Web &amp; App)
                    </div>
                    <div className="text-[10px] text-[#6b4d8a]">
                      Đổi màu liên tục toàn bộ dải màu không giới hạn
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {AUTO_COLOR_MODE_OPTIONS.map((opt) => {
                      const enabled = activeAutoColorModes[opt.id];
                      return (
                        <button
                          key={`auto-color-opt-${opt.id}`}
                          type="button"
                          onClick={() => handleToggleAutoColorMode(opt.id)}
                          className={`min-h-[34px] px-2 py-1 rounded-xl border text-[10.5px] font-extrabold inline-flex items-center justify-between gap-1 cursor-pointer transition-all active:scale-95 whitespace-nowrap ${
                            enabled
                              ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 border-purple-500 text-white shadow-xs'
                              : 'bg-white hover:bg-purple-50 border-purple-200 text-[#4c1d95]'
                          }`}
                        >
                          <span className="truncate">
                            {opt.emoji} {opt.label}
                          </span>
                          <span className="shrink-0 opacity-90">{enabled ? 'Bật' : 'Tắt'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Title Text Color Picker ("GHÉ TIỆM MUA BÁNH") */}
                <div className="p-2.5 rounded-2xl bg-purple-50/80 border border-purple-200/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#3b1d68]">
                    <span>Màu chữ “{gateCaption}”</span>
                    {hasCustomTitleTextHex && (
                      <button
                        type="button"
                        onClick={resetTitleTextColor}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Mặc định</span>
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label
                      className="relative w-9 h-9 rounded-xl border-2 border-purple-200 overflow-hidden shadow-xs cursor-pointer shrink-0"
                      style={{ backgroundColor: activeTitleTextHex }}
                      title="Chọn màu chữ tiêu đề bất kỳ"
                    >
                      <input
                        type="color"
                        value={activeTitleTextHex}
                        onChange={(e) => applyTitleTextColor(e.target.value)}
                        aria-label="Chọn màu chữ khung tiêu đề"
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                    <input
                      type="text"
                      value={titleTextHexInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTitleTextHexInput(val);
                        const norm = normalizeHex(val);
                        if (norm) applyTitleTextColor(norm);
                      }}
                      placeholder="#432371"
                      maxLength={7}
                      aria-label="Nhập mã HEX màu chữ tiêu đề"
                      className="flex-1 min-w-0 h-8 px-2 rounded-xl border border-purple-200 bg-white text-[11px] font-mono font-bold uppercase text-[#2e1e4b] outline-none focus:border-purple-500"
                    />
                    <button
                      type="button"
                      onClick={() => applyTitleTextColor(randomHexColor())}
                      title="Màu chữ ngẫu nhiên"
                      aria-label="Chọn màu chữ tiêu đề ngẫu nhiên"
                      className="w-8 h-8 rounded-xl border border-purple-200 bg-white hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Dices className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={saveCurrentTitleTextColor}
                      title="Lưu màu chữ này"
                      aria-label="Lưu màu chữ hiện tại"
                      className="w-8 h-8 rounded-xl border border-purple-200 bg-white hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DEFAULT_TITLE_TEXT_SWATCHES.map((hex) => {
                      const selected = activeTitleTextHex.toLowerCase() === hex.toLowerCase();
                      const isLight = ['#ffffff', '#fff5fb', '#facc15'].includes(hex.toLowerCase());
                      return (
                        <button
                          key={`title-swatch-${hex}`}
                          type="button"
                          onClick={() => applyTitleTextColor(hex)}
                          title={hex.toUpperCase()}
                          aria-label={`Chọn màu chữ ${hex}`}
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                            selected ? 'border-[#3b1d68] scale-110 shadow-sm' : 'border-purple-200/90 shadow-xs'
                          }`}
                          style={{ backgroundColor: hex }}
                        >
                          {selected && (
                            <Check
                              className={`w-3 h-3 ${isLight ? 'text-[#2e1e4b]' : 'text-white'}`}
                            />
                          )}
                        </button>
                      );
                    })}
                    {savedTitleTextColors.map((hex) => (
                      <div key={`saved-title-${hex}`} className="relative group">
                        <button
                          type="button"
                          onClick={() => applyTitleTextColor(hex)}
                          title={hex.toUpperCase()}
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer ${
                            activeTitleTextHex.toLowerCase() === hex.toLowerCase()
                              ? 'border-[#3b1d68]'
                              : 'border-white shadow-xs'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                        <button
                          type="button"
                          onClick={() => removeSavedTitleTextColor(hex)}
                          aria-label={`Xoá màu chữ ${hex}`}
                          className="hidden group-hover:flex absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white items-center justify-center text-[8px] cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Con Dấu Outer Circle Color Wheel + Direct Hex + Random + Save */}
                <div className="text-[11px] font-extrabold text-[#3b1d68] pt-1 border-t border-purple-100">
                  Màu vòng tròn ngoài Con Dấu
                </div>
                <div className="flex items-center gap-2">
                  <label
                    className="relative w-10 h-10 rounded-2xl border-2 border-purple-200 overflow-hidden shadow-xs cursor-pointer shrink-0"
                    style={{ backgroundColor: activeSealRingHex }}
                    title="Chọn màu bất kỳ không giới hạn"
                  >
                    <input
                      type="color"
                      value={activeSealRingHex}
                      onChange={(e) => applySealRingColor(e.target.value)}
                      aria-label="Chọn màu vòng tròn ngoài Con Dấu"
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={sealHexInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSealHexInput(val);
                      const norm = normalizeHex(val);
                      if (norm) applySealRingColor(norm);
                    }}
                    placeholder="#818cf8"
                    maxLength={7}
                    aria-label="Nhập mã màu HEX"
                    className="flex-1 min-w-0 h-9 px-2.5 rounded-xl border border-purple-200 bg-white text-xs font-mono font-bold uppercase text-[#2e1e4b] outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => applySealRingColor(randomHexColor())}
                    title="Màu ngẫu nhiên"
                    aria-label="Chọn màu vòng tròn ngẫu nhiên"
                    className="w-9 h-9 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Dices className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={saveCurrentSealRingColor}
                    title="Lưu màu này vào bộ sưu tập"
                    aria-label="Lưu màu vòng tròn hiện tại"
                    className="w-9 h-9 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Unlimited HSL Sliders */}
                <div className="space-y-2 rounded-2xl bg-purple-50/75 border border-purple-100 p-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                      <span>Sắc độ (Hue)</span>
                      <span>{sealRingHsl.h}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={sealRingHsl.h}
                      onChange={(e) =>
                        applySealRingColor(
                          hslToHex(Number(e.target.value), Math.max(20, sealRingHsl.s), sealRingHsl.l)
                        )
                      }
                      aria-label="Chỉnh sắc độ màu vòng tròn Con Dấu"
                      className="w-full h-2 rounded-full appearance-none cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                      <span>Độ tươi (Saturation)</span>
                      <span>{sealRingHsl.s}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sealRingHsl.s}
                      onChange={(e) =>
                        applySealRingColor(
                          hslToHex(sealRingHsl.h, Number(e.target.value), sealRingHsl.l)
                        )
                      }
                      aria-label="Chỉnh độ tươi màu vòng tròn Con Dấu"
                      className="w-full h-2 rounded-full appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, ${hslToHex(sealRingHsl.h, 0, sealRingHsl.l)}, ${hslToHex(sealRingHsl.h, 100, sealRingHsl.l)})`,
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                      <span>Độ sáng (Lightness)</span>
                      <span>{sealRingHsl.l}%</span>
                    </div>
                    <input
                      type="range"
                      min={12}
                      max={88}
                      value={sealRingHsl.l}
                      onChange={(e) =>
                        applySealRingColor(
                          hslToHex(sealRingHsl.h, sealRingHsl.s, Number(e.target.value))
                        )
                      }
                      aria-label="Chỉnh độ sáng màu vòng tròn Con Dấu"
                      className="w-full h-2 rounded-full appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, ${hslToHex(sealRingHsl.h, sealRingHsl.s, 14)}, ${hslToHex(sealRingHsl.h, sealRingHsl.s, 52)}, ${hslToHex(sealRingHsl.h, sealRingHsl.s, 88)})`,
                      }}
                    />
                  </div>
                </div>

                {/* Quick Swatches */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                    <span>Màu gợi ý nhanh (đồng bộ vòng phép)</span>
                    {hasCustomSealRing && (
                      <button
                        type="button"
                        onClick={resetSealRingColor}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Mặc định</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DEFAULT_SEAL_RING_SWATCHES.map((hex) => {
                      const selected = hasCustomSealRing && activeSealRingHex === hex;
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => applySealRingColor(hex)}
                          title={hex.toUpperCase()}
                          aria-label={`Chọn màu ${hex}`}
                          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                            selected ? 'border-[#3b1d68] scale-110 shadow-sm' : 'border-white shadow-xs'
                          }`}
                          style={{ backgroundColor: hex }}
                        >
                          {selected && <Check className="w-3.5 h-3.5 text-white drop-shadow-xs" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* User Saved Custom Colors */}
                {savedSealRingColors.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-purple-100">
                    <div className="text-[10px] font-bold text-[#4c1d95]">
                      Màu đã lưu ({savedSealRingColors.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {savedSealRingColors.map((hex) => (
                        <div key={hex} className="relative group">
                          <button
                            type="button"
                            onClick={() => applySealRingColor(hex)}
                            title={hex.toUpperCase()}
                            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                              activeSealRingHex === hex
                                ? 'border-[#3b1d68] scale-110'
                                : 'border-white shadow-xs'
                            }`}
                            style={{ backgroundColor: hex }}
                          >
                            {activeSealRingHex === hex && (
                              <Check className="w-3.5 h-3.5 text-white drop-shadow-xs" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSavedSealRingColor(hex)}
                            aria-label={`Xoá màu ${hex}`}
                            className="hidden group-hover:flex absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white items-center justify-center text-[9px] cursor-pointer shadow-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                  <span>Đang dùng: {activeSealFont.name}</span>
                  {activeSealFont.id !== DEFAULT_WEB_FONT_ID && (
                    <button
                      type="button"
                      onClick={() => applySealFont(DEFAULT_WEB_FONT_ID)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Mặc định</span>
                    </button>
                  )}
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1.5 pr-0.5">
                  {WEB_FONTS.map((font) => {
                    const selected = activeSealFont.id === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => applySealFont(font.id)}
                        className={`w-full text-left px-3 py-2 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          selected
                            ? 'bg-purple-100/90 border-purple-400 text-[#3b1d68]'
                            : 'bg-purple-50/55 border-purple-100 hover:bg-purple-50 text-[#2e1e4b]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div
                            className="text-xs font-bold truncate"
                            style={{ fontFamily: font.cssFamily }}
                          >
                            {gateCaption}
                          </div>
                          <div className="text-[10px] text-[#6b4d8a] truncate">
                            {font.name} · {font.description}
                          </div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#6d28d9] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Nhật ký hiệu ứng Popover: All Gate Interface Controls, Mode Switcher, Spirit Customizer & Recent Log */}
        {effectLogOpen && (
          <div className="w-[320px] sm:w-[360px] max-w-[calc(100vw-2rem)] max-h-[70dvh] overflow-y-auto rounded-3xl bg-white/95 border border-purple-200/95 p-3.5 shadow-[0_18px_48px_rgba(88,28,135,0.28)] text-[#2e1e4b] tbgm-surface-keep-colors space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-purple-100">
              <div className="flex items-center gap-1.5 min-w-0">
                <BookOpen className="w-4 h-4 text-[#6d28d9] shrink-0" />
                <span className="text-xs font-extrabold text-[#3b1d68] truncate">
                  Nhật Ký Hiệu Ứng · Điều Khiển
                </span>
              </div>
              <button
                type="button"
                onClick={() => setEffectLogOpen(false)}
                aria-label="Đóng nhật ký hiệu ứng"
                className="w-7 h-7 rounded-full bg-purple-50 hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 1. Quick Mode Switcher (formerly bottom dock) */}
            <div className="space-y-1.5">
              <div className="text-[10.5px] font-extrabold text-[#5b21b6] px-0.5">
                Chọn hiệu ứng giao diện ghé tiệm
              </div>
              <div
                className="flex flex-wrap gap-1.5"
                role="radiogroup"
                aria-label="Chọn hoạt ảnh ghé tiệm mua bánh"
              >
                {WELCOME_ENTRY_MODES.map((item) => {
                  const selected = activeEntrySelection === item.id;
                  return (
                    <button
                      key={`log-mode-${item.id}`}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectEntryAnimation(item.id)}
                      title={item.subtitle}
                      className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        selected
                          ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 text-white shadow-sm'
                          : 'bg-purple-50/80 hover:bg-purple-100/80 text-[#3b1d68] border border-purple-100'
                      }`}
                    >
                      {item.assetPath ? (
                        <img
                          src={item.assetPath}
                          alt=""
                          aria-hidden="true"
                          className="w-4 h-4 object-contain shrink-0"
                        />
                      ) : (
                        <span className="text-xs leading-none" aria-hidden="true">
                          {item.accentEmoji}
                        </span>
                      )}
                      <span className="whitespace-nowrap">{item.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Active Animation Controls (formerly inline buttons below wish card) */}
            <div className="p-2.5 rounded-2xl bg-purple-50/80 border border-purple-200/80 space-y-2">
              <div className="text-[10.5px] font-extrabold text-[#3b1d68]">
                Thao tác hiệu ứng đang hiển thị
              </div>
              <div className="flex flex-wrap gap-1.5">
                {resolvedConcreteMode !== 'seal' && (
                  <button
                    type="button"
                    onClick={() => animationStageRef.current?.triggerPrimaryAction()}
                    className="min-h-[34px] px-3 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 whitespace-nowrap"
                  >
                    {resolvedConcreteMode === 'windchime' ? (
                      <Wind className="w-3.5 h-3.5 text-[#6d28d9]" />
                    ) : resolvedConcreteMode === 'musicbox' ? (
                      <Music className="w-3.5 h-3.5 text-[#6d28d9]" />
                    ) : resolvedConcreteMode === 'spirit' ? (
                      <Sparkles className="w-3.5 h-3.5 text-[#6d28d9]" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5 text-[#6d28d9]" />
                    )}
                    <span>
                      {resolvedConcreteMode === 'envelope'
                        ? 'Mở thư khác'
                        : resolvedConcreteMode === 'spirit'
                          ? 'Lời chúc khác'
                          : resolvedConcreteMode === 'hourglass'
                            ? 'Lật đồng hồ · Đổi màu'
                            : resolvedConcreteMode === 'windchime'
                              ? 'Thổi gió · Hiệu ứng mới'
                              : resolvedConcreteMode === 'musicbox'
                                ? 'Lên dây cót · Đổi màu'
                                : 'Đổi hiệu ứng'}
                    </span>
                  </button>
                )}

                {(resolvedConcreteMode === 'envelope' ||
                  resolvedConcreteMode === 'hourglass' ||
                  resolvedConcreteMode === 'windchime' ||
                  resolvedConcreteMode === 'musicbox') && (
                  <button
                    type="button"
                    onClick={() => handleToggleAutoColorMode(resolvedConcreteMode)}
                    className={`min-h-[34px] px-3 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
                      activeAutoColorModes[resolvedConcreteMode]
                        ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 border-purple-500 text-white shadow-xs'
                        : 'bg-white hover:bg-purple-50 border-purple-200 text-[#3b1d68]'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>
                      Tự đổi màu: {activeAutoColorModes[resolvedConcreteMode] ? 'Bật' : 'Tắt'}
                    </span>
                  </button>
                )}

                {resolvedConcreteMode !== 'seal' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleToggleShowWish()}
                      aria-pressed={showWishEnabled}
                      className={`min-h-[34px] px-3 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
                        showWishEnabled
                          ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-violet-600 border-purple-500 text-white shadow-xs'
                          : 'bg-white hover:bg-purple-50 border-purple-200 text-[#3b1d68]'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Lời chúc: {showWishEnabled ? 'Đang bật' : 'Đã tắt'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleAutoRandomWish()}
                      className={`min-h-[34px] px-3 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors active:scale-95 whitespace-nowrap ${
                        autoRandomWishEnabled
                          ? 'bg-[#6d28d9] border-purple-500 text-white'
                          : 'bg-white hover:bg-purple-50 border-purple-200 text-[#3b1d68]'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Tự đổi lời chúc: {autoRandomWishEnabled ? 'Bật' : 'Tắt'}</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (resolvedConcreteMode === 'seal') {
                      rollSealAutoColors();
                    } else {
                      animationStageRef.current?.rollColor();
                    }
                  }}
                  className="min-h-[34px] px-3 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 whitespace-nowrap"
                >
                  <Dices className="w-3.5 h-3.5 text-[#6d28d9]" />
                  <span>Đổi màu</span>
                </button>
              </div>
            </div>

            {/* 3. Spirit Pet Customizer (Name + Float / Bounce / Idle) when in Spirit mode */}
            {resolvedConcreteMode === 'spirit' && (
              <div className="p-2.5 rounded-2xl bg-purple-50/80 border border-purple-200/80 space-y-2 text-left">
                <div className="text-[10.5px] font-extrabold text-[#3b1d68]">
                  Tuỳ chỉnh linh thú ({activeSpiritName})
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleChangeSpiritName(spiritNameDraft);
                  }}
                  className="flex items-center gap-1.5"
                >
                  <label htmlFor="tbgm-spirit-name-log-input" className="sr-only">
                    Đặt tên cho linh thú
                  </label>
                  <input
                    id="tbgm-spirit-name-log-input"
                    type="text"
                    value={spiritNameDraft}
                    maxLength={24}
                    onChange={(e) => setSpiritNameDraft(e.target.value)}
                    placeholder="Đặt tên linh thú (vd: Melody)..."
                    className="flex-1 min-w-0 h-9 px-2.5 rounded-xl bg-white border border-purple-200/90 text-xs font-bold text-[#2e1e4b] placeholder:text-[#7c619c] focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                  <button
                    type="submit"
                    className={`h-9 px-3 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors shrink-0 whitespace-nowrap ${
                      spiritNameJustSaved
                        ? 'bg-emerald-500 text-white'
                        : sanitizeSpiritName(spiritNameDraft) !== activeSpiritName &&
                            spiritNameDraft.trim().length > 0
                          ? 'bg-[#6d28d9] hover:bg-[#5b21b6] text-white'
                          : 'bg-purple-100 hover:bg-purple-200 text-[#4c1d95]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{spiritNameJustSaved ? 'Đã lưu' : 'Đặt tên'}</span>
                  </button>
                  {activeSpiritName !== DEFAULT_ENTRY_SPIRIT_NAME && (
                    <button
                      type="button"
                      onClick={() => handleChangeSpiritName(DEFAULT_ENTRY_SPIRIT_NAME)}
                      title="Đặt lại tên mặc định Melody"
                      aria-label="Đặt lại tên mặc định Melody"
                      className="w-9 h-9 rounded-xl border border-purple-200/90 bg-white hover:bg-purple-50 text-[#5b21b6] inline-flex items-center justify-center cursor-pointer transition-colors shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </form>

                <div className="space-y-1">
                  <div className="flex items-center justify-between px-0.5 text-[10px] font-bold text-[#5b21b6]">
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
                          key={`log-motion-${opt.id}`}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => handleChangeSpiritMotion(opt.id)}
                          className={`min-h-[36px] px-2 py-1 rounded-xl border text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 whitespace-nowrap ${
                            selected
                              ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 border-purple-500 text-white shadow-sm'
                              : 'bg-white hover:bg-purple-50 border-purple-200/80 text-[#3b1d68]'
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
            )}

            {/* 4. Compact Recent Effect / Wish History Log */}
            <div className="space-y-1.5 pt-1 border-t border-purple-100">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[10.5px] font-extrabold text-[#5b21b6]">
                  Nhật ký hiệu ứng vừa xuất hiện ({effectLogs.length})
                </span>
                {effectLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setEffectLogs([])}
                    className="text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                  >
                    Xoá nhật ký
                  </button>
                )}
              </div>
              {effectLogs.length === 0 ? (
                <div className="text-[11px] text-[#6b4d8a] bg-purple-50/60 border border-purple-100 rounded-xl px-2.5 py-2 text-center">
                  Chưa có hiệu ứng mới ghi nhận trong phiên này.
                </div>
              ) : (
                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-0.5">
                  {effectLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl bg-purple-50/70 border border-purple-100 px-2.5 py-1.5 text-left"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold text-[#4c1d95]">
                        <span className="truncate">
                          {entry.icon} {entry.label}
                        </span>
                        <span className="shrink-0 opacity-70 font-mono">{entry.time}</span>
                      </div>
                      <p className="text-[11px] text-[#3b1d68] leading-snug line-clamp-2 mt-0.5">
                        {entry.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Top-Right Close Button */}
      <button
        type="button"
        onClick={() => setUserAccountModalOpen(false)}
        aria-label="Đóng cổng tài khoản"
        className="fixed top-4 right-4 z-30 min-w-[40px] min-h-[40px] rounded-full bg-white/88 hover:bg-white border border-purple-200 text-[#3b1d68] inline-flex items-center justify-center cursor-pointer backdrop-blur-md shadow-md transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      {/* STAGE 1: INTERACTIVE WELCOME ENTRY ANIMATION GATE (Clean: Artwork + Wish Box + GHÉ TIỆM MUA BÁNH) */}
      {stage === 'gate' ? (
        <div className="relative z-20 flex flex-col items-center justify-center min-h-[100dvh] w-full px-4 pt-20 pb-8 text-center">
          {/* Centerpiece: Clean Entry Animation + Wish Card */}
          <WelcomeEntryAnimationStage
            ref={animationStageRef}
            mode={resolvedConcreteMode}
            autoRandomColor={autoRandomColorEnabled}
            autoRandomWish={autoRandomWishEnabled}
            showWish={showWishEnabled}
            autoColorModes={activeAutoColorModes}
            autoColorSpeeds={activeAutoColorSpeeds}
            spiritName={activeSpiritName}
            spiritMotion={activeSpiritMotion}
            customColorHex={hasCustomSealRing ? activeSealRingHex : undefined}
            fontCssFamily={activeSealFont.cssFamily}
            onRecordEffect={handleRecordEffectLog}
            avatarUrl={avatarUrl}
            frameId={frameId}
            displayName={displayName || 'Kuromi'}
            gateCaption={gateCaption}
            knocking={knocking}
            onEnterShop={handleKnockSeal}
          />

          {/* Primary Frosted Pill CTA Beneath Active Animation */}
          <SealGateMottoButton
            caption={gateCaption}
            fontCssFamily={activeSealFont.cssFamily}
            autoEnabled={autoRandomColorEnabled}
            fallbackTextHex={activeTitleTextHex}
            onClick={handleKnockSeal}
          />
        </div>
      ) : (
        /* STAGE 2: BRIGHT LUMINOUS FROSTED PASTEL GLASS MODAL */
        <div className="relative z-20 w-full max-w-xl my-6 mx-3 sm:mx-5 max-h-[92dvh] rounded-3xl border border-white/90 text-[#2e1e4b] shadow-[0_20px_60px_rgba(124,90,178,0.24)] flex flex-col overflow-hidden bg-white/60 backdrop-blur-xl">
          {/* Top Navigation Strip */}
          <div className="px-4 sm:px-5 pt-4 pb-3 flex items-center justify-between gap-2 border-b border-purple-200/75 bg-white/35 shrink-0">
            <button
              type="button"
              onClick={() => setStage('gate')}
              className="min-h-[38px] px-3 rounded-xl bg-white/88 hover:bg-white border border-purple-200/90 text-xs font-bold text-[#3b1d68] inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Xem Hoạt Ảnh</span>
            </button>
            {activeUserAccount && !creatingNew && (
              <>
                <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#4c1d95] truncate">
                  Hồ Sơ Thiết Bị
                </div>
                <div className="w-[72px] sm:w-[92px] shrink-0" aria-hidden="true" />
              </>
            )}
          </div>

          {/* Live Circular Halo + 3D Con Dấu Preview Header */}
          <div className="px-5 pt-4 pb-3 flex flex-col items-center text-center shrink-0 bg-gradient-to-b from-white/55 via-purple-50/35 to-transparent">
              <AoiHeartCrestAvatar
                avatarUrl={avatarUrl}
                frameId={frameId}
                displayName={displayName || 'Kuromi'}
                sealMotto={gateCaption}
                size="lg"
                showSeal
              />
              <div className="mt-2 space-y-0.5">
                <div className="text-base sm:text-lg font-display font-bold text-[#2e1e4b]">
                  {displayName.trim() || 'Khách Mơ Mộng'}
                </div>
                <div className="text-xs text-[#5b21b6] font-semibold">
                  {nickname.trim()
                    ? `@${nickname.trim().replace(/^@/, '')}`
                    : 'Không mật khẩu · Tự động lưu trên thiết bị này'}
                </div>
              </div>
          </div>

          {/* Clean 2-Tab Switcher inside Con Dấu */}
          <div className="px-4 sm:px-5 pt-3 pb-3 shrink-0">
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white/70 border border-purple-200/85 shadow-xs"
              role="tablist"
              aria-label="Mục cài đặt tài khoản"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'profile'}
                onClick={() => setActiveTab('profile')}
                className={`min-h-[38px] px-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer inline-flex items-center justify-center gap-1 ${
                  activeTab === 'profile'
                    ? 'bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white shadow-sm'
                    : 'text-[#4c1d95] hover:bg-white/80'
                }`}
              >
                <UserCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Tài Khoản</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'appearance'}
                onClick={() => setActiveTab('appearance')}
                className={`min-h-[38px] px-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer inline-flex items-center justify-center gap-1 ${
                  activeTab === 'appearance'
                    ? 'bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white shadow-sm'
                    : 'text-[#4c1d95] hover:bg-white/80'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Ảnh &amp; Khung</span>
              </button>
            </div>
          </div>

          {/* Scrollable Form / Appearance Body */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 pb-5 space-y-5">
            {activeTab === 'profile' ? (
              <>
                <form onSubmit={handleSubmitProfile} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="device-account-name"
                      className="block text-xs font-bold text-[#3b1d68]"
                    >
                      Tên hiển thị (không cần mật khẩu)
                    </label>
                    <input
                      id="device-account-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Nhập tên hoặc biệt danh bạn muốn dùng..."
                      maxLength={40}
                      className="w-full h-11 px-3.5 rounded-xl border border-purple-200/90 bg-white/88 text-sm text-[#2e1e4b] placeholder:text-purple-400 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300/40"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:items-end">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="device-account-nickname"
                        className="block text-xs font-bold text-[#3b1d68]"
                      >
                        Biệt danh / Danh hiệu (tùy chọn)
                      </label>
                      <input
                        id="device-account-nickname"
                        type="text"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="VD: Ngôi Sao Tím, Kuromi..."
                        maxLength={40}
                        className="w-full h-11 px-3.5 rounded-xl border border-purple-200/90 bg-white/88 text-sm text-[#2e1e4b] placeholder:text-purple-400 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300/40"
                      />
                    </div>
                    {isAdmin ? (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="device-account-motto"
                          className="block text-xs font-bold text-[#3b1d68]"
                        >
                          Dòng chữ dưới Con Dấu
                        </label>
                        <input
                          id="device-account-motto"
                          type="text"
                          value={sealMotto}
                          onChange={(e) => setSealMotto(e.target.value)}
                          placeholder={DEFAULT_SEAL_CAPTION}
                          maxLength={46}
                          className="w-full h-11 px-3.5 rounded-xl border border-purple-200/90 bg-white/88 text-sm text-[#2e1e4b] placeholder:text-purple-400 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300/40"
                        />
                      </div>
                    ) : (
                      <button
                        type="submit"
                        className="w-full min-h-[44px] h-11 px-3.5 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:via-purple-600 hover:to-pink-600 text-white text-xs sm:text-[13px] font-bold shadow-md shadow-purple-400/30 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap"
                      >
                        {activeUserAccount && !creatingNew ? (
                          <>
                            <Check className="w-4 h-4 shrink-0" />
                            <span>Lưu &amp; Ghé Tiệm Mua Bánh</span>
                          </>
                        ) : (
                          <>
                            <LogIn className="w-4 h-4 shrink-0" />
                            <span>Ghé Tiệm Mua Bánh · Lưu Thiết Bị</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {(isAdmin || activeUserAccount) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {isAdmin && (
                        <button
                          type="submit"
                          className="flex-1 min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:via-purple-600 hover:to-pink-600 text-white text-sm font-bold shadow-md shadow-purple-400/30 inline-flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap"
                        >
                          {activeUserAccount && !creatingNew ? (
                            <>
                              <Check className="w-4 h-4 shrink-0" />
                              <span>Lưu &amp; Ghé Tiệm Mua Bánh</span>
                            </>
                          ) : (
                            <>
                              <LogIn className="w-4 h-4 shrink-0" />
                              <span>Ghé Tiệm Mua Bánh · Lưu Thiết Bị</span>
                            </>
                          )}
                        </button>
                      )}

                      {activeUserAccount && !creatingNew && (
                        <button
                          type="button"
                          onClick={logoutDeviceAccount}
                          className={`min-h-[44px] px-4 rounded-xl border border-purple-200 bg-white/88 hover:bg-white text-[#4c1d95] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                            !isAdmin ? 'w-full sm:w-auto' : ''
                          }`}
                        >
                          <LogOut className="w-3.5 h-3.5 shrink-0" />
                          <span>Đăng xuất</span>
                        </button>
                      )}

                      {creatingNew && activeUserAccount && (
                        <button
                          type="button"
                          onClick={() => setCreatingNew(false)}
                          className={`min-h-[44px] px-4 rounded-xl border border-purple-200 bg-white/88 hover:bg-white text-[#4c1d95] text-xs font-bold cursor-pointer whitespace-nowrap ${
                            !isAdmin ? 'w-full sm:w-auto' : ''
                          }`}
                        >
                          Quay lại hồ sơ
                        </button>
                      )}
                    </div>
                  )}
                </form>

                {/* Saved Device Accounts List */}
                {userAccountStore.accounts.length > 0 && (
                  <div className="pt-4 border-t border-purple-200/75 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#3b1d68]">
                        Tài khoản đã tự động lưu trên thiết bị ({userAccountStore.accounts.length})
                      </h3>
                      {!creatingNew && (
                        <button
                          type="button"
                          onClick={handleStartNewAccount}
                          className="text-xs font-bold text-[#7c3aed] hover:text-[#5b21b6] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Tạo thêm</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-2">
                      {userAccountStore.accounts.map((acc) => {
                        const isCurrent = acc.id === activeUserAccount?.id && !creatingNew;
                        return (
                          <div
                            key={acc.id}
                            className={`flex items-center justify-between gap-2.5 p-2.5 rounded-2xl border transition-colors ${
                              isCurrent
                                ? 'border-purple-400 bg-purple-50/90 ring-2 ring-purple-300/40'
                                : 'border-purple-200/80 bg-white/85 hover:bg-white'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setCreatingNew(false);
                                switchDeviceAccount(acc.id);
                                setUserAccountModalOpen(false);
                              }}
                              className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
                            >
                              <AoiHeartCrestAvatar
                                avatarUrl={acc.avatarUrl}
                                frameId={acc.frameId}
                                displayName={acc.displayName}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-bold truncate text-[#2e1e4b]">
                                  {acc.displayName}
                                </div>
                                <div className="text-xs text-[#6d28d9] truncate">
                                  {acc.nickname ? `@${acc.nickname.replace(/^@/, '')} · ` : ''}
                                  {isCurrent ? 'Đang đăng nhập' : 'Chạm để vào ngay'}
                                </div>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteDeviceAccount(acc.id)}
                              aria-label={`Gỡ tài khoản ${acc.displayName}`}
                              title="Gỡ tài khoản khỏi thiết bị"
                              className="min-w-[36px] min-h-[36px] rounded-xl text-rose-500 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer transition-colors shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!isAdmin && userAccountStore.accounts.length === 0 && (
                  <div className="pt-3 border-t border-purple-200/75 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setUserAccountModalOpen(false);
                        setAdminModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200/90 bg-rose-50/85 hover:bg-rose-100 text-xs font-bold text-rose-700 cursor-pointer transition-colors"
                    >
                      <Crown className="w-3.5 h-3.5 shrink-0" />
                      <span>Bạn là Chủ Tiệm mới cài lại app? Mở cổng khôi phục dữ liệu</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-5">
                {/* Avatar Upload Section */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#3b1d68]">
                      Ảnh đại diện trong Con Dấu
                    </h3>
                    <span className="text-[11px] font-medium text-[#6d28d9]">
                      Lưu trực tiếp trên máy · Không tốn dung lượng mạng
                    </span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleUploadAvatar(e)}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-60 whitespace-nowrap"
                    >
                      <ImagePlus className="w-4 h-4 shrink-0" />
                      <span>{uploading ? 'Đang xử lý ảnh...' : 'Tải ảnh đại diện từ máy'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetKuromiAvatar}
                      className="min-h-[44px] px-3.5 rounded-xl border border-purple-200 bg-white/88 hover:bg-white text-[#4c1d95] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>Dùng logo mặt Kuromi</span>
                    </button>
                  </div>
                </div>

                {/* Mystical Blue–Light Purple 3D Con Dấu Color Variants */}
                <div className="space-y-2.5 pt-3 border-t border-purple-200/75">
                  <h3 className="text-xs font-bold text-[#3b1d68]">
                    Màu Viền Con Dấu 3D
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {MYSTICAL_HEART_FRAMES.map((preset) => {
                      const selected = frameId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectFrame(preset.id)}
                          className={`p-3 rounded-2xl border text-left flex flex-col items-center gap-2 transition-all cursor-pointer ${
                            selected
                              ? 'border-purple-500 bg-purple-50/95 ring-2 ring-purple-300/50 shadow-md'
                              : 'border-purple-200/85 bg-white/82 hover:bg-white hover:border-purple-300'
                          }`}
                        >
                          <AoiHeartCrestAvatar
                            avatarUrl={avatarUrl}
                            frameId={preset.id}
                            displayName={displayName || 'Kuromi'}
                            size="md"
                            showSeal
                          />
                          <div className="text-center w-full">
                            <div className="text-xs font-bold text-[#2e1e4b] truncate">
                              {preset.name}
                            </div>
                            <div className="text-[11px] font-medium text-[#6d28d9] truncate">
                              {selected ? 'Đang dùng' : preset.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Owned Bakery Shop Avatar Frames */}
                <div className="space-y-2.5 pt-3 border-t border-purple-200/75">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xs font-bold text-[#3b1d68]">
                      Khung Ảnh Đại Diện Đã Sở Hữu ({ownedCatalogFrames.length})
                    </h3>
                    <div className="flex items-center gap-2">
                      {entertainment.equippedAvatarFrameId && (
                        <button
                          type="button"
                          onClick={() => {
                            if (AVATAR_FRAMES_BY_ID.has(frameId)) {
                              setFrameId('heart-aoi-mystic');
                              if (activeUserAccount && !creatingNew) {
                                updateActiveDeviceAccount({ frameId: 'heart-aoi-mystic' });
                              }
                            }
                            updateEntertainment((prev) => ({
                              ...prev,
                              equippedAvatarFrameId: null,
                            }));
                            pushToast('Đã gỡ khung ảnh đại diện đang đeo.', 'info');
                          }}
                          className="px-2.5 py-1 rounded-lg border border-purple-200 bg-white/90 hover:bg-white text-[11px] font-bold text-[#4c1d95] cursor-pointer"
                        >
                          Gỡ khung
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setUserAccountModalOpen(false);
                          setRoute('entertainment');
                          setActiveEntertainmentLocation('shop-khung-avatar');
                        }}
                        className="text-[11px] font-bold text-[#7c3aed] hover:text-[#5b21b6] hover:underline cursor-pointer"
                      >
                        Mở Shop Khung Avatar →
                      </button>
                    </div>
                  </div>

                  {ownedCatalogFrames.length > 0 ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {visibleOwnedCatalogFrames.map((item) => {
                          const selected =
                            frameId === item.id ||
                            entertainment.equippedAvatarFrameId === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectFrame(item.id)}
                              className={`tbgm-perf-grid-card p-2.5 rounded-2xl border flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                                selected
                                  ? 'border-purple-500 bg-purple-50/95 ring-2 ring-purple-300/50 shadow-sm'
                                  : 'border-purple-200/85 bg-white/82 hover:bg-white hover:border-purple-300'
                              }`}
                            >
                              <EquippedAvatarWithFrame
                                frameId={item.id}
                                avatarSrc={resolveKuromiSafeAvatar(avatarUrl)}
                                sizeClass="w-16 h-16"
                                alt={displayName || item.name}
                              />
                              <div className="flex items-center justify-center gap-1 flex-wrap">
                                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-extrabold bg-amber-100 border border-amber-300 text-[#2e1e4b]">
                                  #{String(item.number).padStart(2, '0')}
                                </span>
                                {selected && (
                                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-600 text-white">
                                    Đang đeo
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-bold text-center line-clamp-2 w-full text-[#2e1e4b] leading-snug">
                                {item.name}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      {ownedFrameLimit < ownedCatalogFrames.length && (
                        <div className="flex items-center justify-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setOwnedFrameLimit((n) => n + OWNED_FRAME_PAGE_SIZE)}
                            className="px-3.5 py-1.5 rounded-xl border border-purple-200 bg-white/90 hover:bg-white text-[11px] font-bold text-[#4c1d95] cursor-pointer"
                          >
                            Xem thêm (+
                            {Math.min(
                              OWNED_FRAME_PAGE_SIZE,
                              ownedCatalogFrames.length - ownedFrameLimit
                            )}
                            )
                          </button>
                          <button
                            type="button"
                            onClick={() => setOwnedFrameLimit(ownedCatalogFrames.length)}
                            className="px-3 py-1.5 rounded-xl border border-purple-200 bg-purple-50/85 hover:bg-white text-[11px] font-bold text-[#6d28d9] cursor-pointer"
                          >
                            Hiện tất cả ({ownedCatalogFrames.length})
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-2xl border border-purple-200/80 bg-white/75 text-center space-y-2">
                      <p className="text-xs text-[#4c1d95] font-medium">
                        Chưa có khung đã mua nào trong bộ sưu tập thiết bị này. Hãy ghé Shop Khung Avatar trong Góc Giải Trí để sưu tầm hoặc kiểm tra lại nhé!
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setUserAccountModalOpen(false);
                          setRoute('entertainment');
                          setActiveEntertainmentLocation('shop-khung-avatar');
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white text-xs font-bold cursor-pointer shadow-xs"
                      >
                        Ghé Shop Khung Avatar
                      </button>
                    </div>
                  )}
                </div>

                {!activeUserAccount && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white text-sm font-bold cursor-pointer shadow-sm"
                    >
                      Tiếp tục nhập tên để ghé tiệm mua bánh
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
