import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookHeart,
  Calendar,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  Heart,
  Lock,
  Loader2,
  Palette,
  Pin,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  Unlock,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { SweetFairyDust } from '../../components/SweetFairyDust';
import { bakeryAudio, getCharacterModeBadgeLabel } from '../../utils/helpers';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../../utils/appSync';
import type { SweetViewProps } from './sweetCornerStore';
import {
  OwnerDiaryStudioPanels,
  SWEET_DIARY_INNER_PASTRY_BGS,
  loadUnlimitedPaletteConfig,
  loadDiaryBackgroundCollection,
  loadDiaryBackgroundConfig,
  type DiaryUnlimitedPaletteConfig,
  type DiaryBackgroundItem,
  type DiaryBackgroundConfig,
} from './OwnerDiaryStudioPanels';
import { PrivateSweetMinigamesSection } from './PrivateSweetMinigamesSection';
import { OwnerPrivate50HubPanel } from '../../components/OwnerPrivate50HubPanel';

export type DiaryMoodId =
  | 'sweet-memory'
  | 'chat-quote'
  | 'plot-idea'
  | 'owner-note'
  | 'late-night'
  | 'heart-flutter';

export type DiaryPaperId =
  | 'rose'
  | 'lavender'
  | 'sky'
  | 'butter'
  | 'mint'
  | 'parchment'
  | 'sakura';

export type DiaryThemeId =
  | 'kuromi-starlight'
  | 'strawberry-lace'
  | 'royal-parchment'
  | 'sakura-moonlight'
  | 'celestial-crystal'
  | 'matcha-botanical';

export type DiaryPaperTextureId =
  | 'lined-magic'
  | 'dotted-star'
  | 'grid-pastel'
  | 'floral-watermark'
  | 'parchment-glow'
  | 'constellation-grid';

export interface OwnerDiaryEntry {
  id: string;
  title: string;
  content: string;
  chatQuote?: string;
  characterId: string; // '' for general owner note
  characterName: string;
  characterAvatar?: string;
  characterEmoji?: string;
  characterModeBadge?: string;
  moodId: DiaryMoodId;
  paperId: DiaryPaperId;
  paperTextureId?: DiaryPaperTextureId;
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
}

const OWNER_DIARY_STORAGE_KEY = 'tbgm_owner_private_diary_v1';
const OWNER_DIARY_PRIVACY_SHIELD_KEY = 'tbgm_owner_diary_shield_v1';
const OWNER_DIARY_THEME_KEY = 'tbgm_owner_diary_theme_v1';
const OWNER_DIARY_TEXTURE_KEY = 'tbgm_owner_diary_texture_v1';

export const DIARY_THEMES: Array<{
  id: DiaryThemeId;
  name: string;
  emoji: string;
  tagline: string;
  coverGradient: string;
  coverBorderHex: string;
  shellBgGradient: string;
  shellBorderHex: string;
  accentHex: string;
  badgeBgHex: string;
  cornerSymbol: string;
  defaultPaperId: DiaryPaperId;
  defaultTextureId: DiaryPaperTextureId;
}> = [
  {
    id: 'kuromi-starlight',
    name: 'Tím Kuromi Ánh Sao',
    emoji: '🔮',
    tagline: 'Bìa phép thuật tím huyền bí, viền vàng ánh sao & giấy tím mộng mơ',
    coverGradient: 'linear-gradient(145deg, #3b0764 0%, #581c87 48%, #701a75 100%)',
    coverBorderHex: '#fcd34d',
    shellBgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #fdf2f8 50%, #eff6ff 100%)',
    shellBorderHex: '#c084fc',
    accentHex: '#7e22ce',
    badgeBgHex: '#f3e8ff',
    cornerSymbol: '✦',
    defaultPaperId: 'lavender',
    defaultTextureId: 'dotted-star',
  },
  {
    id: 'strawberry-lace',
    name: 'Dâu Kem Ren Hồng',
    emoji: '🍓',
    tagline: 'Tông hồng kem dâu ngọt lịm, nơ ruy-băng & giấy kẻ dòng cổ điển',
    coverGradient: 'linear-gradient(145deg, #881337 0%, #be123c 48%, #e11d48 100%)',
    coverBorderHex: '#fda4af',
    shellBgGradient: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 55%, #fef2f2 100%)',
    shellBorderHex: '#fb7185',
    accentHex: '#be123c',
    badgeBgHex: '#ffe4e6',
    cornerSymbol: '🎀',
    defaultPaperId: 'rose',
    defaultTextureId: 'lined-magic',
  },
  {
    id: 'royal-parchment',
    name: 'Cổ Điển Sáp Hoàng Gia',
    emoji: '📜',
    tagline: 'Sổ da hoàng gia ấm áp, dấu sáp vàng & nền giấy da cổ điển',
    coverGradient: 'linear-gradient(145deg, #451a03 0%, #78350f 48%, #92400e 100%)',
    coverBorderHex: '#fbbf24',
    shellBgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 55%, #ffedd5 100%)',
    shellBorderHex: '#f59e0b',
    accentHex: '#b45309',
    badgeBgHex: '#fef3c7',
    cornerSymbol: '⚜️',
    defaultPaperId: 'parchment',
    defaultTextureId: 'parchment-glow',
  },
  {
    id: 'sakura-moonlight',
    name: 'Anh Đào Trăng Khuyết',
    emoji: '🌸',
    tagline: 'Sắc hoa anh đào dưới ánh trăng, hoa văn chìm lãng mạn',
    coverGradient: 'linear-gradient(145deg, #4a044e 0%, #831843 50%, #9d174d 100%)',
    coverBorderHex: '#f9a8d4',
    shellBgGradient: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 50%, #fae8ff 100%)',
    shellBorderHex: '#f472b6',
    accentHex: '#9d174d',
    badgeBgHex: '#fce7f3',
    cornerSymbol: '🌸',
    defaultPaperId: 'sakura',
    defaultTextureId: 'floral-watermark',
  },
  {
    id: 'celestial-crystal',
    name: 'Pha Lê Ngân Hà',
    emoji: '🌌',
    tagline: 'Bầu trời đêm sapphire lấp lánh, bản đồ sao & giấy xanh mây',
    coverGradient: 'linear-gradient(145deg, #172554 0%, #1e3a8a 48%, #312e81 100%)',
    coverBorderHex: '#93c5fd',
    shellBgGradient: 'linear-gradient(135deg, #eff6ff 0%, #e0f2fe 50%, #e0e7ff 100%)',
    shellBorderHex: '#60a5fa',
    accentHex: '#1d4ed8',
    badgeBgHex: '#dbeafe',
    cornerSymbol: '🌙',
    defaultPaperId: 'sky',
    defaultTextureId: 'constellation-grid',
  },
  {
    id: 'matcha-botanical',
    name: 'Trà Xanh Lá Phép',
    emoji: '🍵',
    tagline: 'Khu vườn thảo mộc thanh mát, giấy caro bạc hà dịu mắt',
    coverGradient: 'linear-gradient(145deg, #064e3b 0%, #065f46 48%, #115e59 100%)',
    coverBorderHex: '#6ee7b7',
    shellBgGradient: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #f0fdf4 100%)',
    shellBorderHex: '#34d399',
    accentHex: '#047857',
    badgeBgHex: '#d1fae5',
    cornerSymbol: '🍀',
    defaultPaperId: 'mint',
    defaultTextureId: 'grid-pastel',
  },
];

export const DIARY_PAPER_TEXTURES: Array<{
  id: DiaryPaperTextureId;
  name: string;
  emoji: string;
  description: string;
}> = [
  {
    id: 'lined-magic',
    name: 'Dòng Kẻ Sổ Tay',
    emoji: '📏',
    description: 'Giấy kẻ ngang cổ điển kèm lề dọc',
  },
  {
    id: 'dotted-star',
    name: 'Chấm Bi Ánh Sao',
    emoji: '✦',
    description: 'Chấm bi Bullet Journal tinh tế',
  },
  {
    id: 'grid-pastel',
    name: 'Ô Vuông Caro Ngọt',
    emoji: '⊞',
    description: 'Lưới ô vuông caro pastel gọn gàng',
  },
  {
    id: 'floral-watermark',
    name: 'Hoa Văn Cánh Hoa',
    emoji: '🌸',
    description: 'Họa tiết hoa chìm & ánh sáng dịu',
  },
  {
    id: 'parchment-glow',
    name: 'Giấy Da Hoàng Gia',
    emoji: '📜',
    description: 'Vân giấy cổ điển viền ấm sang trọng',
  },
  {
    id: 'constellation-grid',
    name: 'Bản Đồ Ngân Hà',
    emoji: '🌌',
    description: 'Lưới sao đêm & tia sáng chéo',
  },
];

export function getDiaryPaperTextureStyle(
  textureId: DiaryPaperTextureId,
  baseBgHex: string,
  borderHex: string
): React.CSSProperties {
  switch (textureId) {
    case 'lined-magic':
      return {
        backgroundColor: baseBgHex,
        borderColor: borderHex,
        backgroundImage: `linear-gradient(90deg, transparent 34px, rgba(244, 63, 94, 0.22) 34px, rgba(244, 63, 94, 0.22) 35.5px, transparent 35.5px), repeating-linear-gradient(180deg, transparent, transparent 25px, rgba(100, 116, 139, 0.18) 25px, rgba(100, 116, 139, 0.18) 26px)`,
      };
    case 'dotted-star':
      return {
        backgroundColor: baseBgHex,
        borderColor: borderHex,
        backgroundImage: `radial-gradient(rgba(124, 58, 237, 0.24) 1.35px, transparent 1.35px)`,
        backgroundSize: '18px 18px',
      };
    case 'grid-pastel':
      return {
        backgroundColor: baseBgHex,
        borderColor: borderHex,
        backgroundImage: `linear-gradient(to right, rgba(100, 116, 139, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(100, 116, 139, 0.14) 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
      };
    case 'floral-watermark':
      return {
        backgroundColor: baseBgHex,
        borderColor: borderHex,
        backgroundImage: `radial-gradient(circle at 12% 15%, rgba(244, 114, 182, 0.18) 0%, transparent 40%), radial-gradient(circle at 88% 85%, rgba(192, 132, 252, 0.2) 0%, transparent 42%), repeating-linear-gradient(45deg, rgba(244, 114, 182, 0.05) 0px, rgba(244, 114, 182, 0.05) 2px, transparent 2px, transparent 14px)`,
      };
    case 'parchment-glow':
      return {
        backgroundColor: baseBgHex,
        borderColor: borderHex,
        backgroundImage: `radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.65) 0%, rgba(217, 119, 6, 0.14) 100%), repeating-linear-gradient(0deg, rgba(180, 83, 9, 0.04) 0px, rgba(180, 83, 9, 0.04) 1px, transparent 1px, transparent 22px)`,
      };
    case 'constellation-grid':
      return {
        backgroundColor: baseBgHex,
        borderColor: borderHex,
        backgroundImage: `radial-gradient(rgba(59, 130, 246, 0.25) 1.4px, transparent 1.4px), linear-gradient(135deg, rgba(147, 197, 253, 0.18) 0%, transparent 50%, rgba(196, 181, 253, 0.18) 100%)`,
        backgroundSize: '22px 22px, 100% 100%',
      };
    default:
      return {
        backgroundColor: baseBgHex,
        borderColor: borderHex,
      };
  }
}

export const DIARY_MOODS: Array<{
  id: DiaryMoodId;
  label: string;
  emoji: string;
  badgeClass: string;
}> = [
  {
    id: 'sweet-memory',
    label: 'Kỷ Niệm Ngọt Ngào',
    emoji: '💜',
    badgeClass: 'bg-purple-100 border-purple-300',
  },
  {
    id: 'chat-quote',
    label: 'Đoạn Chat Đáng Nhớ',
    emoji: '💬',
    badgeClass: 'bg-pink-100 border-pink-300',
  },
  {
    id: 'heart-flutter',
    label: 'Khoảnh Khắc Rung Động',
    emoji: '💖',
    badgeClass: 'bg-rose-100 border-rose-300',
  },
  {
    id: 'plot-idea',
    label: 'Ý Tưởng Kịch Bản / Lore',
    emoji: '✨',
    badgeClass: 'bg-amber-100 border-amber-300',
  },
  {
    id: 'late-night',
    label: 'Tâm Sự Đêm Khuya',
    emoji: '🌙',
    badgeClass: 'bg-sky-100 border-sky-300',
  },
  {
    id: 'owner-note',
    label: 'Ghi Chú Chủ Tiệm',
    emoji: '🧁',
    badgeClass: 'bg-emerald-100 border-emerald-300',
  },
];

export const DIARY_PAPERS: Array<{
  id: DiaryPaperId;
  name: string;
  bgHex: string;
  borderHex: string;
}> = [
  { id: 'lavender', name: 'Tím Ánh Sao', bgHex: '#f5f3ff', borderHex: '#c4b5fd' },
  { id: 'rose', name: 'Hồng Kem Dâu', bgHex: '#fff1f2', borderHex: '#fda4af' },
  { id: 'sakura', name: 'Phấn Anh Đào', bgHex: '#fdf2f8', borderHex: '#f472b6' },
  { id: 'parchment', name: 'Giấy Cổ Điển', bgHex: '#fffbeb', borderHex: '#fbbf24' },
  { id: 'sky', name: 'Xanh Mây Sớm', bgHex: '#f0f9ff', borderHex: '#7dd3fc' },
  { id: 'butter', name: 'Vàng Bơ Mật', bgHex: '#fefce8', borderHex: '#fde047' },
  { id: 'mint', name: 'Bạc Hà Dịu', bgHex: '#ecfdf5', borderHex: '#6ee7b7' },
];

function loadOwnerDiaryEntries(): OwnerDiaryEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(OWNER_DIARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatDiaryTimestamp(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${hh}:${mm} · ${dd}/${mo}/${yyyy}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) || 255;
    const g = parseInt(clean[1] + clean[1], 16) || 245;
    const b = parseInt(clean[2] + clean[2], 16) || 250;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) || 255;
    const g = parseInt(clean.slice(2, 4), 16) || 245;
    const b = parseInt(clean.slice(4, 6), 16) || 250;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(255, 245, 250, ${alpha})`;
}

export const OwnerDiaryView: React.FC<SweetViewProps> = ({ onReward }) => {
  const { characters, isAdmin, setAdminModalOpen, openCharacterDetail, pushToast } = useBakery();

  const [entries, setEntries] = useState<OwnerDiaryEntry[]>(loadOwnerDiaryEntries);
  const [privacyShieldLocked, setPrivacyShieldLocked] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(OWNER_DIARY_PRIVACY_SHIELD_KEY) === '1';
    } catch {
      return false;
    }
  });

  // Active decorative theme & inner paper background texture
  const [diaryThemeId, setDiaryThemeId] = useState<DiaryThemeId>(() => {
    try {
      const saved = window.localStorage.getItem(OWNER_DIARY_THEME_KEY) as DiaryThemeId | null;
      if (saved && DIARY_THEMES.some((t) => t.id === saved)) return saved;
    } catch {
      // Ignore
    }
    return 'kuromi-starlight';
  });

  const [paperTextureId, setPaperTextureId] = useState<DiaryPaperTextureId>(() => {
    try {
      const saved = window.localStorage.getItem(OWNER_DIARY_TEXTURE_KEY) as DiaryPaperTextureId | null;
      if (saved && DIARY_PAPER_TEXTURES.some((t) => t.id === saved)) return saved;
    } catch {
      // Ignore
    }
    return 'dotted-star';
  });

  const [showThemeStudio, setShowThemeStudio] = useState<boolean>(true);

  const activeTheme = useMemo(
    () => DIARY_THEMES.find((t) => t.id === diaryThemeId) || DIARY_THEMES[0],
    [diaryThemeId]
  );

  // Magical notebook opening / closing animation state
  const [bookAnimState, setBookAnimState] = useState<'opening' | 'open' | 'closing' | 'closed'>(() => {
    try {
      return window.localStorage.getItem(OWNER_DIARY_PRIVACY_SHIELD_KEY) === '1'
        ? 'closed'
        : 'opening';
    } catch {
      return 'opening';
    }
  });

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [chatQuote, setChatQuote] = useState('');
  const [selectedCharId, setSelectedCharId] = useState<string>('');
  const [moodId, setMoodId] = useState<DiaryMoodId>('sweet-memory');
  const [paperId, setPaperId] = useState<DiaryPaperId>(() => activeTheme.defaultPaperId);
  const [isPinned, setIsPinned] = useState<boolean>(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [charFilter, setCharFilter] = useState<string>('all');
  const [moodFilter, setMoodFilter] = useState<string>('all');
  const [readingEntry, setReadingEntry] = useState<OwnerDiaryEntry | null>(null);
  const [isClosingPageModal, setIsClosingPageModal] = useState<boolean>(false);

  // Unlimited Custom Color Palette & Background Collection states
  const [unlimitedPalette, setUnlimitedPalette] = useState<DiaryUnlimitedPaletteConfig>(
    loadUnlimitedPaletteConfig
  );
  const [bgCollection, setBgCollection] = useState<DiaryBackgroundItem[]>(
    loadDiaryBackgroundCollection
  );
  const [bgConfig, setBgConfig] = useState<DiaryBackgroundConfig>(loadDiaryBackgroundConfig);
  const [requestedStudioTab, setRequestedStudioTab] = useState<
    'unlimited-color' | 'bg-collection' | 'idea-timer' | 'ai-writer' | null
  >(null);
  const [isQuickAiWriting, setIsQuickAiWriting] = useState<boolean>(false);

  useEffect(() => {
    if (bookAnimState === 'opening') {
      const timer = window.setTimeout(() => {
        setBookAnimState('open');
      }, 580);
      return () => window.clearTimeout(timer);
    }
  }, [bookAnimState]);

  const entriesHydratedRef = useRef(false);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(entries);
      const prevRaw = window.localStorage.getItem(OWNER_DIARY_STORAGE_KEY);
      if (prevRaw !== serialized) {
        window.localStorage.setItem(OWNER_DIARY_STORAGE_KEY, serialized);
        if (entriesHydratedRef.current) {
          notifyLocalModuleMutated(OWNER_DIARY_STORAGE_KEY);
        }
      }
      entriesHydratedRef.current = true;
    } catch {
      // Ignore storage quota errors
    }
  }, [entries]);

  useEffect(() => {
    const onRemoteSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ internalMutation?: boolean }>).detail;
      if (detail?.internalMutation) return;
      setEntries(loadOwnerDiaryEntries());
      try {
        const savedTheme = window.localStorage.getItem(OWNER_DIARY_THEME_KEY) as DiaryThemeId | null;
        if (savedTheme && DIARY_THEMES.some((t) => t.id === savedTheme)) {
          setDiaryThemeId(savedTheme);
        }
        const savedTex = window.localStorage.getItem(OWNER_DIARY_TEXTURE_KEY) as DiaryPaperTextureId | null;
        if (savedTex && DIARY_PAPER_TEXTURES.some((t) => t.id === savedTex)) {
          setPaperTextureId(savedTex);
        }
      } catch {
        // Ignore
      }
      setUnlimitedPalette(loadUnlimitedPaletteConfig());
      setBgCollection(loadDiaryBackgroundCollection());
      setBgConfig(loadDiaryBackgroundConfig());
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onRemoteSync);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onRemoteSync);
  }, []);

  const handleSelectDiaryTheme = (themeId: DiaryThemeId) => {
    const found = DIARY_THEMES.find((t) => t.id === themeId);
    if (!found) return;
    setDiaryThemeId(found.id);
    setPaperId(found.defaultPaperId);
    setPaperTextureId(found.defaultTextureId);
    try {
      window.localStorage.setItem(OWNER_DIARY_THEME_KEY, found.id);
      window.localStorage.setItem(OWNER_DIARY_TEXTURE_KEY, found.defaultTextureId);
      notifyLocalModuleMutated(OWNER_DIARY_THEME_KEY);
      notifyLocalModuleMutated(OWNER_DIARY_TEXTURE_KEY);
    } catch {
      // Ignore
    }
    bakeryAudio.playSparkleMagicChime();
    pushToast(`🎨 Đã khoác chủ đề sổ tay "${found.name}" ${found.emoji}!`, 'sparkle');
  };

  const handleSelectPaperTexture = (texId: DiaryPaperTextureId) => {
    setPaperTextureId(texId);
    try {
      window.localStorage.setItem(OWNER_DIARY_TEXTURE_KEY, texId);
      notifyLocalModuleMutated(OWNER_DIARY_TEXTURE_KEY);
    } catch {
      // Ignore
    }
    bakeryAudio.playChime(987.77);
  };

  const handleApplyThemeToAllEntries = () => {
    setEntries((prev) =>
      prev.map((item) => ({
        ...item,
        paperId: activeTheme.defaultPaperId,
        paperTextureId: paperTextureId,
      }))
    );
    bakeryAudio.playSparkleMagicChime();
    pushToast(
      `✨ Đã đồng bộ màu giấy & họa tiết nền cho toàn bộ ${entries.length} trang kỷ niệm!`,
      'sparkle'
    );
  };

  const handleOpenMagicDiary = () => {
    setPrivacyShieldLocked(false);
    setBookAnimState('opening');
    try {
      window.localStorage.setItem(OWNER_DIARY_PRIVACY_SHIELD_KEY, '0');
    } catch {
      // Ignore
    }
    bakeryAudio.playSparkleMagicChime();
    pushToast('📖✨ Sổ tay phép thuật Nhật Ký Chủ Tiệm đã mở ra 💜', 'sparkle');
  };

  const handleCloseMagicDiary = () => {
    if (bookAnimState === 'closing' || privacyShieldLocked) return;
    setBookAnimState('closing');
    bakeryAudio.playChime(659.25);
    window.setTimeout(() => {
      setPrivacyShieldLocked(true);
      setBookAnimState('closed');
      try {
        window.localStorage.setItem(OWNER_DIARY_PRIVACY_SHIELD_KEY, '1');
      } catch {
        // Ignore
      }
      pushToast('🔒 Đã gấp và khóa phong ấn Sổ Nhật Ký Chủ Tiệm!', 'info');
    }, 320);
  };

  const togglePrivacyShield = () => {
    if (privacyShieldLocked) {
      handleOpenMagicDiary();
    } else {
      handleCloseMagicDiary();
    }
  };

  const handleOpenReadingPage = (entry: OwnerDiaryEntry) => {
    setIsClosingPageModal(false);
    setReadingEntry(entry);
    bakeryAudio.playChime(987.77);
  };

  const handleCloseReadingPage = () => {
    if (!readingEntry || isClosingPageModal) return;
    setIsClosingPageModal(true);
    bakeryAudio.playChime(783.99);
    window.setTimeout(() => {
      setReadingEntry(null);
      setIsClosingPageModal(false);
    }, 230);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setChatQuote('');
    setSelectedCharId('');
    setMoodId('sweet-memory');
    setPaperId(activeTheme.defaultPaperId);
    setIsPinned(false);
  };

  const handleStartEdit = (entry: OwnerDiaryEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setChatQuote(entry.chatQuote || '');
    setSelectedCharId(entry.characterId || '');
    setMoodId(entry.moodId);
    setPaperId(entry.paperId);
    if (entry.paperTextureId) {
      setPaperTextureId(entry.paperTextureId);
    }
    setIsPinned(entry.isPinned);
    bakeryAudio.playChime(880);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    const cleanQuote = chatQuote.trim();

    if (!cleanTitle && !cleanContent && !cleanQuote) {
      pushToast('Anh hãy viết tiêu đề hoặc vài dòng kỷ niệm trước khi cất vào sổ nhé 💜', 'info');
      return;
    }

    const linkedChar = characters.find((c) => c.id === selectedCharId) || null;
    const charBadge = linkedChar ? getCharacterModeBadgeLabel(linkedChar) : undefined;
    const now = Date.now();

    if (editingId) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                title: cleanTitle || (linkedChar ? `Kỷ niệm cùng ${linkedChar.name}` : 'Ghi chú Chủ Tiệm'),
                content: cleanContent,
                chatQuote: cleanQuote || undefined,
                characterId: linkedChar ? linkedChar.id : '',
                characterName: linkedChar ? linkedChar.name : 'Ghi chú riêng Chủ Tiệm',
                characterAvatar: linkedChar?.avatar,
                characterEmoji: linkedChar?.emoji || '🧁',
                characterModeBadge: charBadge,
                moodId,
                paperId,
                paperTextureId,
                isPinned,
                updatedAt: now,
              }
            : item
        )
      );
      bakeryAudio.playSparkleMagicChime();
      onReward(420, 385, '💜 Đã cập nhật trang Nhật Ký Chủ Tiệm!');
      resetForm();
      return;
    }

    const created: OwnerDiaryEntry = {
      id: `diary-${now}-${Math.random().toString(36).slice(2, 6)}`,
      title:
        cleanTitle ||
        (linkedChar ? `Kỷ niệm ngọt ngào cùng ${linkedChar.name}` : 'Ghi chú riêng của Chủ Tiệm'),
      content: cleanContent,
      chatQuote: cleanQuote || undefined,
      characterId: linkedChar ? linkedChar.id : '',
      characterName: linkedChar ? linkedChar.name : 'Ghi chú riêng Chủ Tiệm',
      characterAvatar: linkedChar?.avatar,
      characterEmoji: linkedChar?.emoji || '🧁',
      characterModeBadge: charBadge,
      moodId,
      paperId,
      paperTextureId,
      isPinned,
      createdAt: now,
      updatedAt: now,
    };

    setEntries((prev) => [created, ...prev]);
    bakeryAudio.playSparkleMagicChime();
    onReward(420, 28, '📖 Đã cất 1 trang kỷ niệm mới vào Nhật Ký Chủ Tiệm (Đã khóa riêng tư) 💜');
    resetForm();
  };

  const handleTogglePin = (id: string) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isPinned: !item.isPinned } : item))
    );
    bakeryAudio.playChime(987.77);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    if (readingEntry?.id === id) setReadingEntry(null);
    if (editingId === id) resetForm();
    pushToast('Đã xóa trang nhật ký.', 'info');
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...entries]
      .filter((item) => {
        if (charFilter === '__general__' && item.characterId !== '') return false;
        if (charFilter !== 'all' && charFilter !== '__general__' && item.characterId !== charFilter) {
          return false;
        }
        if (moodFilter !== 'all' && item.moodId !== moodFilter) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          (item.chatQuote || '').toLowerCase().includes(q) ||
          item.characterName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.createdAt - a.createdAt;
      });
  }, [entries, charFilter, moodFilter, searchQuery]);

  const activeDraftPaperMeta = useMemo(
    () => DIARY_PAPERS.find((p) => p.id === paperId) || DIARY_PAPERS[0],
    [paperId]
  );
  const activeDraftTextureMeta = useMemo(
    () => DIARY_PAPER_TEXTURES.find((t) => t.id === paperTextureId) || DIARY_PAPER_TEXTURES[0],
    [paperTextureId]
  );

  // Effective Colors & Background Wallpaper resolution
  const activeBgItem = useMemo(
    () => bgCollection.find((b) => b.id === bgConfig.selectedBgId) || bgCollection[0] || null,
    [bgCollection, bgConfig.selectedBgId]
  );

  const effectiveAccentHex = unlimitedPalette.enabled
    ? unlimitedPalette.accentHex
    : activeTheme.accentHex;
  const effectiveShellBorderHex = unlimitedPalette.enabled
    ? unlimitedPalette.shellBorderHex
    : activeTheme.shellBorderHex;
  const effectiveCoverGradient = unlimitedPalette.enabled
    ? `linear-gradient(145deg, ${unlimitedPalette.coverPrimaryHex} 0%, ${unlimitedPalette.coverSecondaryHex} 100%)`
    : activeTheme.coverGradient;
  const effectiveCoverBorderHex = unlimitedPalette.enabled
    ? unlimitedPalette.shellBorderHex
    : activeTheme.coverBorderHex;

  // 6 ảnh tiệm bánh pastel MAX HD sắc nét cho toàn bộ các mục nhỏ bên trong (backgroundSize 100% auto chống phóng to làm mờ ảnh!)
  const getInnerSectionStyle = (slotIndex: number): React.CSSProperties => {
    const pastrySlot =
      SWEET_DIARY_INNER_PASTRY_BGS[
        ((slotIndex % SWEET_DIARY_INNER_PASTRY_BGS.length) + SWEET_DIARY_INNER_PASTRY_BGS.length) %
          SWEET_DIARY_INNER_PASTRY_BGS.length
      ];

    if (unlimitedPalette.enabled && unlimitedPalette.colorOnlyMode) {
      return {
        backgroundColor: unlimitedPalette.shellBgHex,
        backgroundImage: `linear-gradient(135deg, ${unlimitedPalette.shellBgHex} 0%, ${unlimitedPalette.shellBgSecondaryHex} 100%)`,
        borderColor: effectiveShellBorderHex,
      };
    }

    const useCustomInnerBg =
      activeBgItem &&
      (bgConfig.target === 'shell' || bgConfig.target === 'both' || bgConfig.target === 'all');
    const bgUrl = useCustomInnerBg ? activeBgItem.imageUrl : pastrySlot.imageUrl;
    const rawAlpha =
      useCustomInnerBg || unlimitedPalette.enabled
        ? Math.max(0, Math.min(0.85, (bgConfig.shellOverlayOpacity ?? 10) / 100))
        : 0.08;
    const c1 = hexToRgba(
      unlimitedPalette.enabled ? unlimitedPalette.shellBgHex : pastrySlot.tintHex,
      rawAlpha
    );
    const c2 = hexToRgba(
      unlimitedPalette.enabled ? unlimitedPalette.shellBgSecondaryHex : '#ffffff',
      rawAlpha
    );
    return {
      backgroundColor: unlimitedPalette.enabled ? unlimitedPalette.shellBgHex : pastrySlot.tintHex,
      backgroundImage:
        rawAlpha > 0.01
          ? `linear-gradient(135deg, ${c1} 0%, ${c2} 100%), url("${bgUrl}")`
          : `url("${bgUrl}")`,
      backgroundSize: rawAlpha > 0.01 ? '100% 100%, 100% auto' : '100% auto',
      backgroundPosition: 'top center',
      backgroundRepeat: rawAlpha > 0.01 ? 'no-repeat, repeat-y' : 'repeat-y',
      borderColor: effectiveShellBorderHex,
    };
  };

  const getEffectivePaperStyle = (
    texId: DiaryPaperTextureId,
    defaultPaperBgHex: string,
    defaultPaperBorderHex: string,
    pastrySlotIndex = 3
  ): React.CSSProperties => {
    const resolvedPaperBg = unlimitedPalette.enabled
      ? unlimitedPalette.paperBgHex
      : defaultPaperBgHex;
    const resolvedPaperBorder = unlimitedPalette.enabled
      ? unlimitedPalette.paperBorderHex
      : defaultPaperBorderHex;

    const baseStyle = getDiaryPaperTextureStyle(texId, resolvedPaperBg, resolvedPaperBorder);

    if (unlimitedPalette.enabled && unlimitedPalette.colorOnlyMode) {
      return {
        ...baseStyle,
        backgroundColor: resolvedPaperBg,
        borderColor: resolvedPaperBorder,
      };
    }

    const pastrySlot =
      SWEET_DIARY_INNER_PASTRY_BGS[
        ((pastrySlotIndex % SWEET_DIARY_INNER_PASTRY_BGS.length) +
          SWEET_DIARY_INNER_PASTRY_BGS.length) %
          SWEET_DIARY_INNER_PASTRY_BGS.length
      ];
    const useCustomPaperBg =
      activeBgItem &&
      (bgConfig.target === 'paper' || bgConfig.target === 'both' || bgConfig.target === 'all');
    const bgUrl = useCustomPaperBg ? activeBgItem.imageUrl : pastrySlot.imageUrl;
    const alpha =
      useCustomPaperBg || unlimitedPalette.enabled
        ? Math.max(0, Math.min(0.85, (bgConfig.paperOverlayOpacity ?? 14) / 100))
        : 0.12;
    const tintRgba = hexToRgba(resolvedPaperBg, alpha);
    return {
      backgroundColor: resolvedPaperBg,
      borderColor: resolvedPaperBorder,
      backgroundImage:
        alpha > 0.01
          ? `linear-gradient(0deg, ${tintRgba}, ${tintRgba}), url("${bgUrl}")`
          : `url("${bgUrl}")`,
      backgroundSize: alpha > 0.01 ? '100% 100%, 100% auto' : '100% auto',
      backgroundPosition: 'top center',
      backgroundRepeat: alpha > 0.01 ? 'no-repeat, repeat-y' : 'repeat-y',
    };
  };

  const handleApplyIdeaToForm = (ideaText: string, charId?: string) => {
    if (charId) setSelectedCharId(charId);
    setContent((prev) => (prev.trim() ? `${prev.trim()}\n\n💡 Idea: ${ideaText}` : ideaText));
    if (!title.trim()) {
      setTitle(ideaText.slice(0, 68));
    }
    pushToast('✍️ Đã đưa Idea vào khung viết nhật ký của anh!', 'sparkle');
  };

  const handleApplyAiDraftToForm = (result: {
    title: string;
    content: string;
    chatQuote: string;
    saveImmediately?: boolean;
  }) => {
    if (result.saveImmediately) {
      const linkedChar = characters.find((c) => c.id === selectedCharId) || null;
      const charBadge = linkedChar ? getCharacterModeBadgeLabel(linkedChar) : undefined;
      const now = Date.now();
      const created: OwnerDiaryEntry = {
        id: `diary-${now}-${Math.random().toString(36).slice(2, 6)}`,
        title: result.title || 'Trang Kỷ Niệm Ngọt Ngào',
        content: result.content,
        chatQuote: result.chatQuote || undefined,
        characterId: linkedChar ? linkedChar.id : '',
        characterName: linkedChar ? linkedChar.name : 'Ghi chú riêng Chủ Tiệm',
        characterAvatar: linkedChar?.avatar,
        characterEmoji: linkedChar?.emoji || '🧁',
        characterModeBadge: charBadge,
        moodId,
        paperId,
        paperTextureId,
        isPinned,
        createdAt: now,
        updatedAt: now,
      };
      setEntries((prev) => [created, ...prev]);
      bakeryAudio.playSparkleMagicChime();
      onReward(420, 28, '🪄 Đã lưu trang nhật ký AI vừa viết vào Sổ Tay Chủ Tiệm 💜');
      return;
    }

    setTitle(result.title);
    setContent(result.content);
    if (result.chatQuote) setChatQuote(result.chatQuote);
    bakeryAudio.playSparkleMagicChime();
    pushToast('✨ Đã điền bản thảo AI vào trang giấy đang viết!', 'sparkle');
  };

  const handleQuickAiWriteInForm = async () => {
    if (isQuickAiWriting) return;
    setIsQuickAiWriting(true);
    try {
      const targetChar = characters.find((c) => c.id === selectedCharId) || null;
      const moodMeta = DIARY_MOODS.find((m) => m.id === moodId) || DIARY_MOODS[0];
      const charContextParts: string[] = [];
      if (targetChar) {
        if (targetChar.slogan) charContextParts.push(`Slogan: ${targetChar.slogan}`);
        if (targetChar.description) {
          charContextParts.push(`Mô tả: ${targetChar.description.slice(0, 500)}`);
        }
        if (targetChar.genre) charContextParts.push(`Thể loại: ${targetChar.genre}`);
        if (Array.isArray(targetChar.tags) && targetChar.tags.length > 0) {
          charContextParts.push(`Tags: ${targetChar.tags.slice(0, 15).join(', ')}`);
        }
        if (targetChar.personality?.summary) {
          charContextParts.push(`Tính cách: ${targetChar.personality.summary.slice(0, 700)}`);
        }
      }

      const response = await fetch('/api/diary/ai-write', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterName: targetChar ? targetChar.name : '',
          characterContext: charContextParts.join('\n'),
          moodLabel: moodMeta.label,
          aiStyle: content.trim() ? 'continue-draft' : 'sweet-memory',
          seedIdea: title.trim() || content.trim(),
          currentDraftTitle: title,
          currentDraftContent: content,
          currentDraftQuote: chatQuote,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Không thể kết nối tới AI viết nhật ký.');
      }
      setTitle(String(data.title || title || 'Trang Kỷ Niệm Phép Thuật'));
      setContent(String(data.content || content));
      if (data.chatQuote) setChatQuote(String(data.chatQuote));
      bakeryAudio.playSparkleMagicChime();
      onReward(420, 385, '🪄 AI đã dệt xong trang nhật ký ngọt ngào ngay trên trang giấy!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối AI viết nhật ký.';
      pushToast(msg, 'error');
    } finally {
      setIsQuickAiWriting(false);
    }
  };

  // Strict Owner-Only Lock Screen if visitor is not authenticated as Owner
  if (!isAdmin) {
    return (
      <div className="bakery-card rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4 border-2 border-rose-300 dark:border-rose-800">
        <div className="w-16 h-16 rounded-3xl bg-rose-100 dark:bg-rose-950/60 border border-rose-300 flex items-center justify-center mx-auto text-rose-600">
          <Lock className="w-8 h-8" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-extrabold tbgm-permanent-black">
          <Crown className="w-3.5 h-3.5 text-amber-600" />
          <span>KHU VỰC KHÓA RIÊNG TƯ · CHỈ MÌNH CHỦ TIỆM THẤY</span>
        </div>
        <h2 className="font-display font-bold text-2xl">
          Nhật Ký Chủ Tiệm Đang Khóa Bảo Mật 🔒
        </h2>
        <p className="text-sm text-[var(--tbgm-muted)] leading-relaxed">
          Cuốn sổ nhật ký này được khóa vĩnh viễn và chỉ hiển thị riêng cho Chủ Tiệm Bánh Giấc Mơ.
        </p>
        <button
          type="button"
          onClick={() => setAdminModalOpen(true)}
          className="h-11 px-6 rounded-full text-sm font-extrabold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer shadow-md"
        >
          <Unlock className="w-4 h-4" />
          <span>Mở Cổng Xác Thực Chủ Tiệm</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Owner Privacy Banner & Magic Book Open/Close + Theme Studio Toggle */}
      <div
        className="tbgm-sweet-diary-inner-card rounded-3xl p-4 sm:p-5 border-2 flex flex-col lg:flex-row lg:items-center justify-between gap-4 tbgm-permanent-black shadow-xs transition-all"
        style={getInnerSectionStyle(0)}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className="w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-sm text-2xl"
            style={{ background: effectiveCoverGradient }}
          >
            {activeTheme.emoji}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[11px] font-extrabold tbgm-permanent-black">
                <Crown className="w-3 h-3 text-amber-600" />
                <span>CHỈ MÌNH ANH THẤY · ĐÃ KHÓA VỚI KHÁCH</span>
              </span>
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold tbgm-permanent-black"
                style={{
                  backgroundColor: activeTheme.badgeBgHex,
                  borderColor: activeTheme.shellBorderHex,
                }}
              >
                <span>{activeTheme.cornerSymbol}</span>
                <span>Chủ đề: {activeTheme.name}</span>
              </span>
              <span className="text-xs font-mono-num font-bold opacity-80">
                {entries.length} trang kỷ niệm
              </span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl mt-1">
              📖 Nhật Ký Bí Mật Của Chủ Tiệm &amp; Dàn Nhân Vật Chatbot
            </h2>
            <p className="text-xs opacity-80 mt-0.5">
              {activeTheme.tagline}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowThemeStudio(true);
              setRequestedStudioTab('bg-collection');
              bakeryAudio.playChime(987.77);
            }}
            className="h-10 px-3.5 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all border bg-white/90 text-black tbgm-permanent-black hover:bg-white shadow-2xs"
            style={{ borderColor: effectiveShellBorderHex }}
          >
            <span>🖼️ Đổi Ảnh Nền Tự Do</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowThemeStudio(true);
              setRequestedStudioTab('unlimited-color');
              bakeryAudio.playChime(1046.5);
            }}
            className="h-10 px-3.5 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all border bg-white/90 text-black tbgm-permanent-black hover:bg-white shadow-2xs"
            style={{ borderColor: effectiveShellBorderHex }}
          >
            <Palette className="w-3.5 h-3.5" style={{ color: effectiveAccentHex }} />
            <span>🌈 Bảng Màu Vô Hạn</span>
          </button>

          <button
            type="button"
            onClick={() => setShowThemeStudio((v) => !v)}
            className={`h-10 px-4 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
              showThemeStudio
                ? 'bg-white text-black tbgm-permanent-black shadow-xs'
                : 'bg-white/80 text-black tbgm-permanent-black hover:bg-white'
            }`}
            style={{ borderColor: activeTheme.shellBorderHex }}
          >
            <span>{showThemeStudio ? 'Ẩn Bảng Trang Trí' : 'Mở Bảng Trang Trí'}</span>
          </button>

          <button
            type="button"
            onClick={togglePrivacyShield}
            className={`h-10 px-4 rounded-full text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-all border ${
              privacyShieldLocked
                ? 'bg-purple-600 text-white border-transparent shadow-sm'
                : 'bg-white/95 text-black tbgm-permanent-black border-purple-300 hover:border-purple-500'
            }`}
            title="Mở hoặc đóng cuốn sổ tay phép thuật"
          >
            {privacyShieldLocked ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Mở Sổ Tay Phép Thuật ✨</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Đóng &amp; Khóa Sổ Tay 🔒</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* STUDIO CHỌN CHỦ ĐỀ TRANG TRÍ SỔ TAY, BẢNG MÀU KHÔNG GIỚI HẠN, BỘ SƯU TẬP ẢNH NỀN, IDEA HẸN GIỜ & AI VIẾT NHẬT KÝ */}
      {showThemeStudio && (
        <section
          className="tbgm-sweet-diary-inner-card rounded-3xl p-5 sm:p-6 space-y-5 border-2 tbgm-permanent-black shadow-xs"
          style={getInnerSectionStyle(1)}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2">
                <Palette className="w-5 h-5" style={{ color: activeTheme.accentHex }} />
                <span>Chủ Đề Trang Trí Sổ Tay &amp; Hình Nền Giấy Bên Trong</span>
              </h3>
              <p className="text-xs opacity-80 mt-0.5">
                Thay đổi diện mạo bìa sổ 3D, khung viền phép thuật, màu sắc chủ đạo và họa tiết hình nền giấy bên trong cuốn nhật ký của anh.
              </p>
            </div>
            {entries.length > 0 && (
              <button
                type="button"
                onClick={handleApplyThemeToAllEntries}
                className="h-9 px-4 rounded-full text-xs font-extrabold bg-white/90 hover:bg-white border inline-flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0 self-start sm:self-auto tbgm-permanent-black"
                style={{ borderColor: activeTheme.shellBorderHex }}
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: activeTheme.accentHex }} />
                <span>Đồng bộ nền giấy cho cả {entries.length} trang đã lưu</span>
              </button>
            )}
          </div>

          {/* 1. Chọn 1 trong 6 Chủ Đề Trang Trí Sổ Tay */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold flex items-center gap-1.5">
              <span>1. Chọn Chủ Đề Trang Trí Sổ Tay (6 phong cách):</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {DIARY_THEMES.map((theme) => {
                const isSelected = theme.id === diaryThemeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleSelectDiaryTheme(theme.id)}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 tbgm-permanent-black ${
                      isSelected
                        ? 'bg-white/65 shadow-sm scale-[1.01]'
                        : 'bg-white/25 hover:bg-white/45'
                    }`}
                    style={{
                      borderColor: isSelected ? theme.accentHex : theme.shellBorderHex,
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 border border-white/70 shadow-xs text-white"
                      style={{ background: theme.coverGradient }}
                    >
                      {theme.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display font-bold text-xs sm:text-sm truncate">
                          {theme.name}
                        </span>
                        <span className="text-xs shrink-0">{theme.cornerSymbol}</span>
                      </div>
                      <p className="text-[11px] opacity-80 line-clamp-1 mt-0.5">
                        {theme.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Chọn Hình Nền Giấy Bên Trong (Họa tiết trang sổ) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1 border-t border-black/10">
            <div className="lg:col-span-7 space-y-2">
              <div className="text-xs font-extrabold">
                2. Chọn Hình Nền Giấy Bên Trong (Họa tiết trang giấy):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DIARY_PAPER_TEXTURES.map((tex) => {
                  const active = tex.id === paperTextureId;
                  return (
                    <button
                      key={tex.id}
                      type="button"
                      onClick={() => handleSelectPaperTexture(tex.id)}
                      className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer tbgm-permanent-black ${
                        active
                          ? 'bg-white/65 ring-2 ring-offset-1 shadow-xs scale-[1.01]'
                          : 'bg-white/25 hover:bg-white/45'
                      }`}
                      style={{
                        borderColor: active ? activeTheme.accentHex : activeDraftPaperMeta.borderHex,
                      }}
                    >
                      <div className="flex items-center gap-1.5 font-extrabold text-xs">
                        <span>{tex.emoji}</span>
                        <span className="truncate">{tex.name}</span>
                      </div>
                      <div className="text-[10px] opacity-80 truncate mt-0.5">
                        {tex.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Chọn Màu Sắc Giấy Sổ Tay */}
            <div className="lg:col-span-5 space-y-2">
              <div className="text-xs font-extrabold">
                3. Chọn Màu Giấy Trang Sổ ({activeDraftPaperMeta.name} · {activeDraftTextureMeta.name}):
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {DIARY_PAPERS.map((p) => {
                  const active = p.id === paperId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPaperId(p.id);
                        bakeryAudio.playChime(932.33);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-extrabold border-2 transition-all cursor-pointer tbgm-permanent-black ${
                        active ? 'scale-105 shadow-xs' : 'opacity-85 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: p.bgHex,
                        borderColor: active ? activeTheme.accentHex : p.borderHex,
                      }}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>

              {/* Inline Paper Preview Caption — no nested box */}
              <div className="pt-1.5 border-t border-black/15 text-xs space-y-0.5 tbgm-permanent-black">
                <div className="flex items-center justify-between font-extrabold text-[11px]">
                  <span>
                    {activeTheme.cornerSymbol} Nền giấy đang chọn: {activeDraftPaperMeta.name}
                  </span>
                  <span>
                    {activeDraftTextureMeta.emoji} {activeDraftTextureMeta.name}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. BẢNG MÀU KHÔNG GIỚI HẠN + BỘ SƯU TẬP ẢNH NỀN + KHO IDEA HẸN GIỜ + AI VIẾT NHẬT KÝ */}
          <OwnerDiaryStudioPanels
            characters={characters}
            selectedCharId={selectedCharId}
            setSelectedCharId={setSelectedCharId}
            moodLabel={
              (DIARY_MOODS.find((m) => m.id === moodId) || DIARY_MOODS[0]).label
            }
            currentDraftTitle={title}
            currentDraftContent={content}
            currentDraftQuote={chatQuote}
            unlimitedPalette={unlimitedPalette}
            setUnlimitedPalette={setUnlimitedPalette}
            bgCollection={bgCollection}
            setBgCollection={setBgCollection}
            bgConfig={bgConfig}
            setBgConfig={setBgConfig}
            accentHex={effectiveAccentHex}
            shellBorderHex={effectiveShellBorderHex}
            requestedTab={requestedStudioTab}
            getInnerSectionStyle={getInnerSectionStyle}
            onApplyIdeaToForm={handleApplyIdeaToForm}
            onApplyAiDraftToForm={handleApplyAiDraftToForm}
            pushToast={pushToast}
          />
        </section>
      )}

      {/* Closed Magical Grimoire Cover OR Open 3D Animated Notebook */}
      {privacyShieldLocked ? (
        <div className="max-w-lg mx-auto py-2">
          <div
            onClick={handleOpenMagicDiary}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpenMagicDiary();
              }
            }}
            className="tbgm-magic-grimoire-cover tbgm-sweet-dust-card relative overflow-hidden rounded-[32px] p-8 sm:p-10 text-center space-y-5 border-4 shadow-2xl cursor-pointer select-none transition-transform hover:scale-[1.01]"
            style={{
              background: effectiveCoverGradient,
              borderColor: effectiveCoverBorderHex,
            }}
          >
            <SweetFairyDust />
            {/* Spine binding on left edge */}
            <div className="absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-amber-300/35 via-black/45 to-transparent border-r border-amber-300/40 pointer-events-none" />

            {/* Ornate Theme Corner Accents */}
            <span className="absolute top-3 left-6 text-amber-200/95 text-lg pointer-events-none">
              {activeTheme.cornerSymbol}
            </span>
            <span className="absolute top-3 right-4 text-amber-200/95 text-lg pointer-events-none">
              {activeTheme.cornerSymbol}
            </span>
            <span className="absolute bottom-3 left-6 text-amber-200/95 text-lg pointer-events-none">
              {activeTheme.cornerSymbol}
            </span>
            <span className="absolute bottom-3 right-4 text-amber-200/95 text-lg pointer-events-none">
              {activeTheme.cornerSymbol}
            </span>

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-200 border border-amber-400 text-[11px] font-extrabold tbgm-permanent-black shadow-xs">
                <Crown className="w-3.5 h-3.5 text-amber-700" />
                <span>SỔ TAY PHÉP THUẬT · {activeTheme.name.toUpperCase()}</span>
              </div>

              {/* Glowing Crystal Lock Clasp */}
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-200 via-pink-200 to-purple-300 p-1 mx-auto shadow-lg">
                <div className="w-full h-full rounded-full bg-black/65 border-2 border-amber-300 flex items-center justify-center text-3xl">
                  {activeTheme.emoji}
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display font-bold text-2xl text-amber-100 drop-shadow-xs">
                  Nhật Ký Chủ Tiệm
                </h3>
                <p className="text-xs sm:text-sm text-white/90 max-w-sm mx-auto leading-relaxed">
                  Đang cất giữ bí mật <strong className="text-amber-200">{entries.length} trang kỷ niệm</strong> ngọt ngào giữa anh và dàn nhân vật chatbot 💜
                </p>
              </div>

              <div className="pt-2">
                <span className="h-11 px-7 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-amber-200 via-pink-200 to-purple-200 tbgm-permanent-black inline-flex items-center gap-2 shadow-md border border-white">
                  <Sparkles className="w-4 h-4 text-purple-700" />
                  <span>Chạm Để Mở Sổ Tay Phép Thuật</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-start ${
            bookAnimState === 'closing'
              ? 'tbgm-magic-diary-close pointer-events-none'
              : 'tbgm-magic-diary-open'
          }`}
        >

          {/* Animated cover sweep overlay when the magic notebook first swings open */}
          {bookAnimState === 'opening' && (
            <div
              aria-hidden="true"
              className="tbgm-magic-cover-sweep pointer-events-none absolute inset-0 z-30 rounded-[30px] border-4 flex items-center justify-center"
              style={{
                background: effectiveCoverGradient,
                borderColor: effectiveCoverBorderHex,
              }}
            >
              <div className="px-5 py-2.5 rounded-full bg-amber-100/95 border border-amber-300 text-xs font-extrabold tbgm-permanent-black shadow-lg inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Đang lật mở Sổ Tay {activeTheme.name}...</span>
              </div>
            </div>
          )}

          {/* LEFT: TRANG GIẤY VIẾT GHI CHÚ / LƯU KỶ NIỆM VỚI HÌNH NỀN GIẤY TRỰC TIẾP */}
          <form
            onSubmit={handleSaveEntry}
            className="tbgm-sweet-diary-inner-card lg:col-span-5 min-w-0 max-w-full overflow-hidden rounded-3xl p-5 sm:p-6 space-y-4 border-2 shadow-sm tbgm-permanent-black transition-all"
            style={getEffectivePaperStyle(
              paperTextureId,
              activeDraftPaperMeta.bgHex,
              activeDraftPaperMeta.borderHex,
              3
            )}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <BookHeart className="w-5 h-5" style={{ color: effectiveAccentHex }} />
                <span>{editingId ? 'Chỉnh Sửa Trang Kỷ Niệm' : 'Viết Trang Nhật Ký Mới'}</span>
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isQuickAiWriting}
                  onClick={() => void handleQuickAiWriteInForm()}
                  className="h-7 px-2.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer shadow-2xs disabled:opacity-60"
                  title="Nhờ AI tự viết hoặc viết tiếp trang nhật ký này"
                >
                  {isQuickAiWriting ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Wand2 className="w-3 h-3" />
                  )}
                  <span>{isQuickAiWriting ? 'AI đang viết...' : '🪄 AI Viết Nhanh'}</span>
                </button>
                {editingId ? (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-bold opacity-75 hover:opacity-100 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Hủy sửa</span>
                  </button>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/85 border border-black/10 text-[10px] font-extrabold">
                    {activeDraftTextureMeta.emoji} {activeDraftTextureMeta.name}
                  </span>
                )}
              </div>
            </div>

            {/* 1. Link with a Chatbot Character */}
            <div className="space-y-1.5 min-w-0">
              <label className="block text-xs font-extrabold">
                1. Nhân vật Chatbot gắn với kỷ niệm này
              </label>
              <select
                value={selectedCharId}
                onChange={(e) => setSelectedCharId(e.target.value)}
                className="w-full max-w-full min-w-0 truncate h-10 px-3 rounded-2xl border border-black/25 bg-white/30 focus:bg-white/55 text-xs font-extrabold focus:outline-none focus:border-[var(--tbgm-primary)]"
              >
                <option value="">👑 Ghi chú riêng Chủ Tiệm</option>
                {characters.map((c) => {
                  const shortName =
                    c.name.length > 22 ? `${c.name.slice(0, 22)}…` : c.name;
                  return (
                    <option key={c.id} value={c.id}>
                      {shortName} ({getCharacterModeBadgeLabel(c)})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* 2. Choose Mood Tag */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold">
                2. Nhãn cảm xúc / loại ghi chú
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {DIARY_MOODS.map((m) => {
                  const active = m.id === moodId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMoodId(m.id)}
                      className={`px-2.5 py-2 rounded-xl border text-left text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                          : 'border-black/25 bg-white/25 hover:bg-white/45 tbgm-permanent-black'
                      }`}
                    >
                      <span>{m.emoji}</span>
                      <span className="truncate">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Title & Pin option */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold">
                  3. Tiêu đề trang nhật ký
                </label>
                <button
                  type="button"
                  onClick={() => setIsPinned((v) => !v)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    isPinned
                      ? 'bg-amber-200/90 border-amber-500 tbgm-permanent-black'
                      : 'bg-white/30 border-black/25'
                  }`}
                >
                  <Pin className="w-3 h-3" />
                  <span>{isPinned ? 'Đã ghim đầu sổ' : 'Ghim trang này'}</span>
                </button>
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="VD: Buổi hẹn dưới mưa sao băng cùng Solaria..."
                className="w-full h-10 px-3.5 rounded-2xl border border-black/25 bg-white/30 focus:bg-white/55 text-xs font-bold focus:outline-none focus:border-[var(--tbgm-primary)]"
              />
            </div>

            {/* 4. Memory Note Content (crystal-clear over MAX HD artwork) */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold">
                4. Nội dung ghi chú / Kỷ niệm ngọt ngào
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                placeholder="Viết lại cảm xúc của anh, cốt truyện đang đi tới đâu, hoặc ý tưởng mới cho nhân vật..."
                className="w-full rounded-2xl border border-black/25 bg-white/25 focus:bg-white/50 px-3.5 py-2.5 text-xs font-semibold leading-relaxed focus:outline-none focus:border-[var(--tbgm-primary)]"
              />
            </div>

            {/* 5. Optional Memorable Chat Quote from Character */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold">
                5. Trích dẫn câu thoại / đoạn chat đáng nhớ của Char (Tùy chọn)
              </label>
              <textarea
                value={chatQuote}
                onChange={(e) => setChatQuote(e.target.value)}
                rows={2}
                placeholder="Dán câu nói ngọt ngào hoặc đoạn roleplay tâm đắc nhất của nhân vật vào đây..."
                className="w-full rounded-2xl border border-black/25 bg-white/25 focus:bg-white/50 px-3.5 py-2 text-xs font-semibold italic leading-relaxed focus:outline-none focus:border-[var(--tbgm-primary)]"
              />
            </div>

            {/* 6. Choose Paper Color & Inner Texture for this page */}
            <div className="space-y-2">
              <label className="block text-xs font-extrabold">
                6. Màu giấy &amp; Họa tiết nền của trang này
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {DIARY_PAPERS.map((p) => {
                  const active = p.id === paperId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPaperId(p.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer tbgm-permanent-black ${
                        active ? 'ring-2 ring-[var(--tbgm-primary)] scale-105' : 'opacity-90 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: p.bgHex, borderColor: p.borderHex }}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {DIARY_PAPER_TEXTURES.map((tex) => {
                  const active = tex.id === paperTextureId;
                  return (
                    <button
                      key={tex.id}
                      type="button"
                      onClick={() => handleSelectPaperTexture(tex.id)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition-all cursor-pointer inline-flex items-center gap-1 tbgm-permanent-black ${
                        active
                          ? 'bg-white/75 border-purple-500 shadow-2xs scale-105'
                          : 'bg-white/25 border-black/25 hover:bg-white/45'
                      }`}
                    >
                      <span>{tex.emoji}</span>
                      <span>{tex.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-full bakery-btn-primary text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingId ? 'Lưu Cập Nhật Trang Nhật Ký' : 'Cất Vào Nhật Ký Chủ Tiệm 💜'}</span>
            </button>
          </form>

          {/* RIGHT: DANH SÁCH TRANG NHẬT KÝ & KỶ NIỆM VỚI HÌNH NỀN GIẤY */}
          <div className="lg:col-span-7 min-w-0 max-w-full space-y-4">
            <div
              className="tbgm-sweet-diary-inner-card rounded-3xl p-4 sm:p-5 space-y-3 border-2 tbgm-permanent-black overflow-hidden"
              style={getInnerSectionStyle(4)}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
                    <Sparkles className="w-5 h-5" style={{ color: activeTheme.accentHex }} />
                    <span>Tủ Ký Ức Của Anh ({filteredEntries.length})</span>
                  </h3>
                  <p className="text-xs opacity-75 mt-0.5">
                    Chạm vào bất kỳ trang giấy nào để lật mở trang sổ tay phép thuật.
                  </p>
                </div>

                <div className="relative w-full sm:w-52">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tiêu đề, lời thoại, tên char..."
                    className="w-full h-9 pl-8 pr-3 rounded-full border border-black/25 bg-white/30 focus:bg-white/55 text-xs font-semibold focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />
                </div>
              </div>

              {/* Compact Character & Mood Filter Row */}
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <select
                  aria-label="Lọc nhật ký theo nhân vật"
                  value={charFilter}
                  onChange={(e) => setCharFilter(e.target.value)}
                  className="h-8 px-3 rounded-full border border-black/25 bg-white/30 focus:bg-white/55 text-xs font-extrabold w-44 sm:w-48 max-w-full min-w-0 truncate"
                >
                  <option value="all">Tất cả ({entries.length})</option>
                  <option value="__general__">👑 Ghi chú riêng</option>
                  {characters.map((c) => {
                    const shortName =
                      c.name.length > 18 ? `${c.name.slice(0, 18)}…` : c.name;
                    return (
                      <option key={c.id} value={c.id}>
                        {shortName}
                      </option>
                    );
                  })}
                </select>

                <select
                  aria-label="Lọc nhật ký theo cảm xúc"
                  value={moodFilter}
                  onChange={(e) => setMoodFilter(e.target.value)}
                  className="h-8 px-3 rounded-full border border-black/25 bg-white/30 focus:bg-white/55 text-xs font-extrabold w-40 sm:w-44 max-w-full min-w-0 truncate"
                >
                  <option value="all">Mọi nhãn kỷ niệm</option>
                  {DIARY_MOODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.emoji} {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div
                className="tbgm-sweet-diary-inner-card rounded-3xl p-10 text-center space-y-2 border-2 tbgm-permanent-black"
                style={getEffectivePaperStyle(
                  paperTextureId,
                  activeDraftPaperMeta.bgHex,
                  activeDraftPaperMeta.borderHex,
                  5
                )}
              >
                <div className="text-4xl">{activeTheme.emoji}</div>
                <h4 className="font-display font-bold text-base">
                  Chưa có trang nhật ký nào trong mục này
                </h4>
                <p className="text-xs opacity-80 max-w-md mx-auto">
                  Anh hãy chọn một nhân vật ở trang giấy bên trái và viết vài dòng kỷ niệm đầu tiên để cất vào sổ riêng nhé 💜
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredEntries.map((entry, entryIdx) => {
                  const moodMeta =
                    DIARY_MOODS.find((m) => m.id === entry.moodId) || DIARY_MOODS[0];
                  const paperMeta =
                    DIARY_PAPERS.find((p) => p.id === entry.paperId) || DIARY_PAPERS[0];
                  const entryTextureId = entry.paperTextureId || paperTextureId;
                  const entryTextureMeta =
                    DIARY_PAPER_TEXTURES.find((t) => t.id === entryTextureId) ||
                    DIARY_PAPER_TEXTURES[0];
                  const liveChar = entry.characterId
                    ? characters.find((c) => c.id === entry.characterId)
                    : null;
                  const avatarSrc = liveChar?.avatar || entry.characterAvatar;
                  const badgeText = liveChar
                    ? getCharacterModeBadgeLabel(liveChar)
                    : entry.characterModeBadge;

                  return (
                    <article
                      key={entry.id}
                      onClick={() => handleOpenReadingPage(entry)}
                      className="tbgm-sweet-dust-card tbgm-sweet-diary-inner-card rounded-3xl p-5 border-2 transition-all hover:-translate-y-0.5 cursor-pointer space-y-3 tbgm-permanent-black shadow-xs relative overflow-hidden"
                      style={getEffectivePaperStyle(
                        entryTextureId,
                        paperMeta.bgHex,
                        paperMeta.borderHex,
                        entryIdx
                      )}
                    >
                      <SweetFairyDust />
                      {/* Corner ornament */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-2 right-3 text-xs opacity-45"
                      >
                        {activeTheme.cornerSymbol}
                      </span>

                      <div className="relative z-10 flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {avatarSrc ? (
                            <img
                              src={avatarSrc}
                              alt={entry.characterName}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-2xl object-cover border border-white shadow-xs shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-2xl bg-white/90 border border-purple-200 flex items-center justify-center text-2xl shrink-0">
                              {entry.characterEmoji || '👑'}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-extrabold tbgm-permanent-black ${moodMeta.badgeClass}`}
                              >
                                <span>{moodMeta.emoji}</span>
                                <span>{moodMeta.label}</span>
                              </span>

                              {badgeText && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-lg border border-black/15 bg-white/90 text-[10px] font-extrabold tbgm-permanent-black">
                                  {badgeText}
                                </span>
                              )}

                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white/80 border border-black/10 text-[10px] font-bold tbgm-permanent-black">
                                <span>{entryTextureMeta.emoji}</span>
                                <span>{paperMeta.name}</span>
                              </span>

                              {entry.isPinned && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-200/90 text-[10px] font-extrabold tbgm-permanent-black">
                                  <Pin className="w-2.5 h-2.5" /> Ghim
                                </span>
                              )}
                            </div>

                            <h4 className="font-display font-bold text-base sm:text-lg leading-snug mt-1 truncate">
                              {entry.title}
                            </h4>
                            <div className="text-xs font-bold opacity-80 truncate">
                              {entry.characterId ? `Nhân vật: ${liveChar?.name || entry.characterName}` : '👑 Ghi chú riêng Chủ Tiệm'}
                            </div>
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleTogglePin(entry.id)}
                            title={entry.isPinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
                            className={`w-8 h-8 rounded-full inline-flex items-center justify-center border transition-colors cursor-pointer ${
                              entry.isPinned
                                ? 'bg-amber-200 border-amber-400'
                                : 'bg-white/85 border-black/10 hover:bg-white'
                            }`}
                          >
                            <Pin className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(entry)}
                            title="Sửa trang nhật ký"
                            className="w-8 h-8 rounded-full bg-white/85 border border-black/10 hover:bg-white inline-flex items-center justify-center cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            title="Xóa trang nhật ký"
                            className="w-8 h-8 rounded-full bg-white/85 border border-black/10 hover:bg-rose-100 text-rose-600 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {entry.content && (
                        <p className="relative z-10 text-xs sm:text-sm leading-relaxed whitespace-pre-line line-clamp-4">
                          {entry.content}
                        </p>
                      )}

                      {entry.chatQuote && (
                        <div className="relative z-10 pl-3 border-l-2 border-purple-500 text-xs italic font-semibold leading-relaxed">
                          <span className="font-extrabold not-italic block text-[11px] mb-0.5">
                            💬 Lời thoại / Khoảnh khắc roleplay:
                          </span>
                          “{entry.chatQuote}”
                        </div>
                      )}

                      <div className="relative z-10 pt-2 border-t border-black/10 flex items-center justify-between gap-2 text-[11px] font-semibold opacity-75">
                        <span className="inline-flex items-center gap-1 font-mono-num">
                          <Calendar className="w-3 h-3" />
                          {formatDiaryTimestamp(entry.createdAt)}
                        </span>
                        {liveChar && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openCharacterDetail(liveChar.id);
                            }}
                            className="font-extrabold underline hover:opacity-100 cursor-pointer"
                          >
                            Mở hồ sơ nhân vật →
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 50 NEW OWNER PRIVATE CORNER EXPERIENCES */}
      {!privacyShieldLocked && (
        <OwnerPrivate50HubPanel
          characters={characters}
          onReward={onReward}
          onApplyIdeaToDiary={(text) => {
            setContent((prev) => (prev ? `${prev}\n${text}` : text));
            pushToast('📝 Đã dán trích dẫn từ Góc Riêng vào khung soạn thảo!', 'sparkle');
          }}
        />
      )}

      {/* 50 CUTE SWEET MINIGAMES EXCLUSIVE TO OWNER DIARY */}
      {!privacyShieldLocked && (
        <PrivateSweetMinigamesSection
          zoneId="nhat-ky-chu-tiem"
          zoneTitle="Nhật Ký Kẹo Ngọt — Sổ Tay Chủ Tiệm"
          zoneBadgeLabel="ĐỘC QUYỀN SỔ TAY CHỦ TIỆM · ĐÃ KHÓA BẢO MẬT"
          onGrantReward={({ label, dream, exp }) => {
            onReward(dream, exp, `📖 ${label}`);
          }}
        />
      )}

      {/* FULL DIARY PAGE READER MODAL WITH 3D PAGE-TURN OPEN/CLOSE ANIMATION & INNER PAPER TEXTURE */}
      {readingEntry && !privacyShieldLocked && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={handleCloseReadingPage}
        >
          {(() => {
            const moodMeta =
              DIARY_MOODS.find((m) => m.id === readingEntry.moodId) || DIARY_MOODS[0];
            const paperMeta =
              DIARY_PAPERS.find((p) => p.id === readingEntry.paperId) || DIARY_PAPERS[0];
            const modalTextureId = readingEntry.paperTextureId || paperTextureId;
            const liveChar = readingEntry.characterId
              ? characters.find((c) => c.id === readingEntry.characterId)
              : null;
            const avatarSrc = liveChar?.avatar || readingEntry.characterAvatar;

            return (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl p-6 border-2 shadow-2xl space-y-4 relative tbgm-permanent-black ${
                  isClosingPageModal ? 'tbgm-magic-page-close' : 'tbgm-magic-page-open'
                }`}
                style={getEffectivePaperStyle(
                  modalTextureId,
                  paperMeta.bgHex,
                  paperMeta.borderHex
                )}
              >
                <button
                  type="button"
                  onClick={handleCloseReadingPage}
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/90 border border-black/15 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-3 pr-8">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={readingEntry.characterName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-white/90 border border-purple-200 flex items-center justify-center text-3xl shrink-0">
                      {readingEntry.characterEmoji || '👑'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${moodMeta.badgeClass}`}
                      >
                        <span>{moodMeta.emoji}</span>
                        <span>{moodMeta.label}</span>
                      </span>
                      <span className="text-[11px] font-mono-num opacity-75">
                        {formatDiaryTimestamp(readingEntry.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-xl mt-1 leading-snug">
                      {readingEntry.title}
                    </h3>
                    <div className="text-xs font-bold opacity-80">
                      {readingEntry.characterId
                        ? `Kỷ niệm cùng: ${liveChar?.name || readingEntry.characterName}`
                        : '👑 Ghi chú riêng Chủ Tiệm'}
                    </div>
                  </div>
                </div>

                {readingEntry.content && (
                  <div className="pt-2 border-t border-black/15 text-sm font-semibold leading-relaxed whitespace-pre-line">
                    {readingEntry.content}
                  </div>
                )}

                {readingEntry.chatQuote && (
                  <div className="pl-3 border-l-2 border-purple-500 text-xs sm:text-sm italic font-semibold leading-relaxed space-y-1">
                    <div className="font-extrabold not-italic text-xs flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                      <span>Lời thoại / Đoạn chat đáng nhớ:</span>
                    </div>
                    <p>“{readingEntry.chatQuote}”</p>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleStartEdit(readingEntry);
                      handleCloseReadingPage();
                    }}
                    className="h-9 px-4 rounded-full text-xs font-extrabold bg-white/90 border border-black/20 hover:bg-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Chỉnh sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseReadingPage}
                    className="h-9 px-5 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
                  >
                    Gấp trang sổ
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
