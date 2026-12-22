import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  Palette,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  Check,
} from 'lucide-react';
import { bakeryAudio } from '../../utils/helpers';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../../utils/appSync';
import { useBakery } from '../../context/BakeryContext';
import { GOTHIC_FEATURE_WALLPAPERS } from '../../data/gothicFeatureWallpapers';
import type { Character } from '../../types';

// ============================================================================
// 1. UNLIMITED CUSTOM COLOR PALETTE TYPES & STORAGE
// ============================================================================
export interface DiaryUnlimitedPaletteConfig {
  enabled: boolean;
  colorOnlyMode?: boolean;
  applyToOuterCard?: boolean;
  shellBgHex: string;
  shellBgSecondaryHex: string;
  shellBorderHex: string;
  paperBgHex: string;
  paperBorderHex: string;
  accentHex: string;
  coverPrimaryHex: string;
  coverSecondaryHex: string;
}

export interface SavedDiaryCustomPalette {
  id: string;
  name: string;
  config: Omit<DiaryUnlimitedPaletteConfig, 'enabled'>;
  createdAt: number;
}

const UNLIMITED_PALETTE_CONFIG_KEY = 'tbgm_owner_diary_unlimited_palette_v1';
const SAVED_CUSTOM_PALETTES_KEY = 'tbgm_owner_diary_saved_palettes_v1';

export const DEFAULT_UNLIMITED_PALETTE: DiaryUnlimitedPaletteConfig = {
  enabled: false,
  colorOnlyMode: false,
  applyToOuterCard: true,
  shellBgHex: '#fdf2f8',
  shellBgSecondaryHex: '#f3e8ff',
  shellBorderHex: '#e879f9',
  paperBgHex: '#fff5f9',
  paperBorderHex: '#f472b6',
  accentHex: '#a21caf',
  coverPrimaryHex: '#4a044e',
  coverSecondaryHex: '#831843',
};

const PRESET_SAVED_PALETTES: SavedDiaryCustomPalette[] = [
  {
    id: 'preset-cotton-candy',
    name: 'Kẹo Bông Gòn Tím Hồng',
    config: {
      shellBgHex: '#fdf2f8',
      shellBgSecondaryHex: '#f3e8ff',
      shellBorderHex: '#e879f9',
      paperBgHex: '#fff7fb',
      paperBorderHex: '#f472b6',
      accentHex: '#a21caf',
      coverPrimaryHex: '#581c87',
      coverSecondaryHex: '#9d174d',
    },
    createdAt: 1700000000000,
  },
  {
    id: 'preset-moonlit-aurora',
    name: 'Cực Quang Đêm Trăng',
    config: {
      shellBgHex: '#eff6ff',
      shellBgSecondaryHex: '#f5f3ff',
      shellBorderHex: '#818cf8',
      paperBgHex: '#f8fafc',
      paperBorderHex: '#93c5fd',
      accentHex: '#3730a3',
      coverPrimaryHex: '#1e1b4b',
      coverSecondaryHex: '#312e81',
    },
    createdAt: 1700000001000,
  },
  {
    id: 'preset-honey-macaron',
    name: 'Macaron Mật Ong Kem Dâu',
    config: {
      shellBgHex: '#fffbeb',
      shellBgSecondaryHex: '#fff1f2',
      shellBorderHex: '#fb7185',
      paperBgHex: '#fffdf5',
      paperBorderHex: '#fcd34d',
      accentHex: '#be123c',
      coverPrimaryHex: '#78350f',
      coverSecondaryHex: '#9f1239',
    },
    createdAt: 1700000002000,
  },
];

export function loadUnlimitedPaletteConfig(): DiaryUnlimitedPaletteConfig {
  try {
    const raw = window.localStorage.getItem(UNLIMITED_PALETTE_CONFIG_KEY);
    if (!raw) return DEFAULT_UNLIMITED_PALETTE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_UNLIMITED_PALETTE, ...parsed };
  } catch {
    return DEFAULT_UNLIMITED_PALETTE;
  }
}

export function loadSavedCustomPalettes(): SavedDiaryCustomPalette[] {
  try {
    const raw = window.localStorage.getItem(SAVED_CUSTOM_PALETTES_KEY);
    if (!raw) return PRESET_SAVED_PALETTES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : PRESET_SAVED_PALETTES;
  } catch {
    return PRESET_SAVED_PALETTES;
  }
}

// ============================================================================
// 2. BACKGROUND IMAGE COLLECTION TYPES & STORAGE
// ============================================================================
export interface DiaryBackgroundItem {
  id: string;
  name: string;
  imageUrl: string;
  isCustom?: boolean;
  createdAt: number;
}

export type DiaryBgTarget = 'none' | 'shell' | 'paper' | 'both' | 'all';

export interface DiaryBackgroundConfig {
  selectedBgId: string;
  outerBgId?: string;
  target: DiaryBgTarget;
  shellOverlayOpacity: number; // 15..92
  paperOverlayOpacity: number; // 20..95
}

const BG_COLLECTION_STORAGE_KEY = 'tbgm_owner_diary_bg_collection_v1';
const BG_CONFIG_STORAGE_KEY = 'tbgm_owner_diary_bg_config_v1';

// Ảnh nền chính bên ngoài Nhật Ký Chủ Tiệm (The Forgotten Library Gothic 2D)
export const SWEET_DIARY_OUTER_DEFAULT_BG = GOTHIC_FEATURE_WALLPAPERS.forgottenLibrary;

// 6 ảnh tiệm bánh pastel cho toàn bộ các mục nhỏ bên trong Nhật Ký Kẹo Ngọt
export const SWEET_DIARY_INNER_PASTRY_BGS: ReadonlyArray<{
  id: string;
  name: string;
  imageUrl: string;
  tintHex: string;
}> = [
  {
    id: 'pastry-mint',
    name: 'Tiệm Bánh Matcha Bạc Hà',
    imageUrl: '/assets/backgrounds/diary-pastry-matcha.webp',
    tintHex: '#f2fcf6',
  },
  {
    id: 'pastry-pink',
    name: 'Tiệm Bánh Dâu Hồng Pastel',
    imageUrl: '/assets/backgrounds/diary-pastry-strawberry.webp',
    tintHex: '#fff4f8',
  },
  {
    id: 'pastry-blue',
    name: 'Tiệm Bánh Việt Quất Xanh',
    imageUrl: '/assets/backgrounds/diary-pastry-blueberry.webp',
    tintHex: '#f2f8ff',
  },
  {
    id: 'pastry-yellow',
    name: 'Tiệm Bánh Bơ Mật Ong',
    imageUrl: '/assets/backgrounds/diary-pastry-honey.webp',
    tintHex: '#fffcf0',
  },
  {
    id: 'pastry-red',
    name: 'Tiệm Bánh Cherry Đỏ Ngọt',
    imageUrl: '/assets/backgrounds/diary-pastry-cherry.webp',
    tintHex: '#fff5f5',
  },
  {
    id: 'pastry-purple',
    name: 'Tiệm Bánh Oải Hương Tím',
    imageUrl: '/assets/backgrounds/diary-pastry-lavender.webp',
    tintHex: '#f8f4ff',
  },
];

function createSvgWallpaperDataUrl(svgString: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;
}

export const BUILTIN_DIARY_BACKGROUNDS: DiaryBackgroundItem[] = [
  {
    id: 'bg-sweet-spot-cafe',
    name: 'Sweet Spot Cafe (Nền Chính)',
    createdAt: 1700000010000,
    imageUrl: SWEET_DIARY_OUTER_DEFAULT_BG,
  },
  ...SWEET_DIARY_INNER_PASTRY_BGS.map((item, idx) => ({
    id: `bg-${item.id}`,
    name: item.name,
    createdAt: 1700000010100 + idx,
    imageUrl: item.imageUrl,
  })),
  {
    id: 'bg-sakura-dream',
    name: 'Mưa Cánh Hoa Anh Đào',
    createdAt: 1700000000000,
    imageUrl: createSvgWallpaperDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffe4ef"/>
            <stop offset="50%" stop-color="#fce7f3"/>
            <stop offset="100%" stop-color="#f3e8ff"/>
          </linearGradient>
        </defs>
        <rect width="420" height="420" fill="url(#g)"/>
        <g fill="#f472b6" fill-opacity="0.28">
          <ellipse cx="70" cy="65" rx="18" ry="10" transform="rotate(-25 70 65)"/>
          <ellipse cx="320" cy="95" rx="16" ry="9" transform="rotate(35 320 95)"/>
          <ellipse cx="195" cy="175" rx="20" ry="10" transform="rotate(-15 195 175)"/>
          <ellipse cx="95" cy="310" rx="17" ry="9" transform="rotate(20 95 310)"/>
          <ellipse cx="345" cy="295" rx="22" ry="11" transform="rotate(-35 345 295)"/>
          <circle cx="140" cy="95" r="4"/>
          <circle cx="275" cy="235" r="5"/>
          <circle cx="215" cy="355" r="4"/>
        </g>
        <g fill="#ffffff" fill-opacity="0.55">
          <circle cx="50" cy="180" r="22"/>
          <circle cx="370" cy="190" r="28"/>
          <circle cx="240" cy="60" r="18"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'bg-starlight-nebula',
    name: 'Bầu Trời Sao Phép Thuật',
    createdAt: 1700000001000,
    imageUrl: createSvgWallpaperDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">
        <defs>
          <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e0e7ff"/>
            <stop offset="50%" stop-color="#f3e8ff"/>
            <stop offset="100%" stop-color="#fae8ff"/>
          </linearGradient>
        </defs>
        <rect width="420" height="420" fill="url(#g2)"/>
        <g stroke="#a855f7" stroke-opacity="0.22" stroke-width="1.2" fill="none">
          <circle cx="210" cy="210" r="130" stroke-dasharray="6 6"/>
          <circle cx="210" cy="210" r="90"/>
          <path d="M55 90 L145 130 L235 75 L345 140"/>
          <path d="M85 320 L185 275 L295 335 L365 265"/>
        </g>
        <g fill="#9333ea" fill-opacity="0.32">
          <polygon points="210,55 215,70 230,75 215,80 210,95 205,80 190,75 205,70"/>
          <polygon points="85,155 88,165 98,168 88,171 85,181 82,171 72,168 82,165"/>
          <polygon points="335,235 339,246 350,250 339,254 335,265 331,254 320,250 331,246"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'bg-strawberry-check',
    name: 'Picnic Dâu Tây Kem Ngọt',
    createdAt: 1700000002000,
    imageUrl: createSvgWallpaperDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
        <rect width="160" height="160" fill="#fff1f2"/>
        <rect x="0" y="0" width="80" height="80" fill="#ffe4e6" fill-opacity="0.7"/>
        <rect x="80" y="80" width="80" height="80" fill="#ffe4e6" fill-opacity="0.7"/>
        <rect x="0" y="80" width="160" height="40" fill="#fecdd3" fill-opacity="0.3"/>
        <rect x="80" y="0" width="40" height="160" fill="#fecdd3" fill-opacity="0.3"/>
        <circle cx="40" cy="40" r="8" fill="#fb7185" fill-opacity="0.35"/>
        <circle cx="120" cy="120" r="8" fill="#fb7185" fill-opacity="0.35"/>
      </svg>
    `),
  },
  {
    id: 'bg-royal-lace',
    name: 'Thư Tay Hoàng Gia Cổ Điển',
    createdAt: 1700000003000,
    imageUrl: createSvgWallpaperDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360">
        <defs>
          <radialGradient id="rg" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stop-color="#fffdf7"/>
            <stop offset="100%" stop-color="#fef3c7"/>
          </radialGradient>
        </defs>
        <rect width="360" height="360" fill="url(#rg)"/>
        <rect x="18" y="18" width="324" height="324" rx="22" fill="none" stroke="#d97706" stroke-opacity="0.3" stroke-width="2" stroke-dasharray="8 5"/>
        <rect x="28" y="28" width="304" height="304" rx="16" fill="none" stroke="#f59e0b" stroke-opacity="0.22" stroke-width="1"/>
        <circle cx="180" cy="180" r="75" fill="none" stroke="#d97706" stroke-opacity="0.16" stroke-width="1.5"/>
      </svg>
    `),
  },
  {
    id: 'bg-crystal-clouds',
    name: 'Mây Pha Lê Xứ Kẹo',
    createdAt: 1700000004000,
    imageUrl: createSvgWallpaperDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e0f2fe"/>
            <stop offset="55%" stop-color="#f5f3ff"/>
            <stop offset="100%" stop-color="#fce7f3"/>
          </linearGradient>
        </defs>
        <rect width="400" height="400" fill="url(#cg)"/>
        <g fill="#ffffff" fill-opacity="0.65">
          <circle cx="90" cy="120" r="38"/>
          <circle cx="130" cy="115" r="46"/>
          <circle cx="170" cy="125" r="34"/>
          <circle cx="270" cy="280" r="42"/>
          <circle cx="315" cy="272" r="50"/>
          <circle cx="355" cy="285" r="35"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'bg-matcha-garden',
    name: 'Khu Vườn Bạc Hà Đom Đóm',
    createdAt: 1700000005000,
    imageUrl: createSvgWallpaperDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="380" height="380" viewBox="0 0 380 380">
        <defs>
          <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ecfdf5"/>
            <stop offset="60%" stop-color="#d1fae5"/>
            <stop offset="100%" stop-color="#fef9c3"/>
          </linearGradient>
        </defs>
        <rect width="380" height="380" fill="url(#mg)"/>
        <g fill="#facc15" fill-opacity="0.45">
          <circle cx="80" cy="95" r="6"/>
          <circle cx="285" cy="120" r="8"/>
          <circle cx="190" cy="230" r="7"/>
          <circle cx="115" cy="310" r="5"/>
          <circle cx="310" cy="295" r="7"/>
        </g>
        <g fill="#10b981" fill-opacity="0.18">
          <circle cx="50" cy="340" r="65"/>
          <circle cx="340" cy="50" r="55"/>
        </g>
      </svg>
    `),
  },
];

export function loadDiaryBackgroundCollection(): DiaryBackgroundItem[] {
  try {
    const raw = window.localStorage.getItem(BG_COLLECTION_STORAGE_KEY);
    if (!raw) return BUILTIN_DIARY_BACKGROUNDS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return BUILTIN_DIARY_BACKGROUNDS;
    const customOnly = parsed.filter((x: DiaryBackgroundItem) => x && x.isCustom);
    return [...customOnly, ...BUILTIN_DIARY_BACKGROUNDS];
  } catch {
    return BUILTIN_DIARY_BACKGROUNDS;
  }
}

const DIARY_HD_CRISP_MIGRATION_KEY = 'tbgm_owner_diary_hd_crisp_v1';

export function loadDiaryBackgroundConfig(): DiaryBackgroundConfig {
  try {
    const raw = window.localStorage.getItem(BG_CONFIG_STORAGE_KEY);
    if (!raw) {
      return {
        selectedBgId: 'bg-pastry-pink',
        outerBgId: 'bg-sweet-spot-cafe',
        target: 'none',
        shellOverlayOpacity: 10,
        paperOverlayOpacity: 14,
      };
    }
    const parsed = JSON.parse(raw);
    const migrated = window.localStorage.getItem(DIARY_HD_CRISP_MIGRATION_KEY) === '1';
    if (!migrated) {
      window.localStorage.setItem(DIARY_HD_CRISP_MIGRATION_KEY, '1');
      // Nâng cấp tự động sang chế độ 6 ảnh Pastry HD sắc nét, xóa lớp sương mờ cũ
      return {
        selectedBgId: parsed.selectedBgId || 'bg-pastry-pink',
        outerBgId: parsed.outerBgId || 'bg-sweet-spot-cafe',
        target: parsed.selectedBgId === 'bg-sweet-spot-cafe' ? 'none' : parsed.target || 'none',
        shellOverlayOpacity: 10,
        paperOverlayOpacity: 14,
      };
    }
    return {
      selectedBgId: parsed.selectedBgId || 'bg-pastry-pink',
      outerBgId: parsed.outerBgId || 'bg-sweet-spot-cafe',
      target: parsed.target || 'none',
      shellOverlayOpacity:
        typeof parsed.shellOverlayOpacity === 'number' ? parsed.shellOverlayOpacity : 10,
      paperOverlayOpacity:
        typeof parsed.paperOverlayOpacity === 'number' ? parsed.paperOverlayOpacity : 14,
    };
  } catch {
    return {
      selectedBgId: 'bg-pastry-pink',
      outerBgId: 'bg-sweet-spot-cafe',
      target: 'none',
      shellOverlayOpacity: 10,
      paperOverlayOpacity: 14,
    };
  }
}

function hexToRgbaSafe(hex: string, alpha: number): string {
  const clean = (hex || '#fff5fa').replace('#', '').trim();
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

export function resolveOuterDiaryCardStyle(): React.CSSProperties {
  const palette = loadUnlimitedPaletteConfig();
  const collection = loadDiaryBackgroundCollection();
  const cfg = loadDiaryBackgroundConfig();

  const chosenOuterItem =
    cfg.target === 'all'
      ? collection.find((b) => b.id === cfg.selectedBgId)
      : collection.find((b) => b.id === (cfg.outerBgId || 'bg-sweet-spot-cafe'));
  const outerImgUrl = chosenOuterItem?.imageUrl || SWEET_DIARY_OUTER_DEFAULT_BG;

  if (palette.enabled && palette.applyToOuterCard !== false) {
    if (palette.colorOnlyMode) {
      return {
        backgroundColor: palette.shellBgHex,
        backgroundImage: `linear-gradient(135deg, ${palette.shellBgHex} 0%, ${palette.shellBgSecondaryHex} 100%)`,
        borderColor: palette.shellBorderHex,
      };
    }
    const alpha = Math.max(0.04, Math.min(0.65, (cfg.shellOverlayOpacity ?? 10) / 100));
    const c1 = hexToRgbaSafe(palette.shellBgHex, alpha);
    const c2 = hexToRgbaSafe(palette.shellBgSecondaryHex, alpha);
    return {
      backgroundColor: palette.shellBgHex,
      backgroundImage: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%), url("${outerImgUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      borderColor: palette.shellBorderHex,
    };
  }

  return {
    backgroundColor: '#fff6f9',
    backgroundImage: `linear-gradient(rgba(255, 250, 252, 0.06), rgba(255, 245, 250, 0.14)), url("${outerImgUrl}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

// Helper to keep uploaded background images sharp MAX HD while safe for localStorage
async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/webp', 0.92));
      };
      img.onerror = () => reject(new Error('Không thể đọc file ảnh'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Không thể tải file ảnh'));
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// 3. WRITING IDEA BANK & TIMED SUGGESTION TYPES & STORAGE
// ============================================================================
export interface DiaryWritingIdea {
  id: string;
  text: string;
  category: string;
  characterId?: string;
  createdAt: number;
}

const DIARY_IDEA_BANK_KEY = 'tbgm_owner_diary_idea_bank_v1';
const DIARY_IDEA_TIMER_SECONDS_KEY = 'tbgm_owner_diary_idea_timer_sec_v1';

export const IDEA_CATEGORIES = [
  '💜 Kỷ niệm ngọt',
  '✨ Cốt truyện / Lore',
  '🍓 Hẹn hò lãng mạn',
  '🌙 Tâm sự đêm khuya',
  '🕯️ Kinh dị & Ma ám 03:33',
  '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
  '👑 Idea riêng của anh',
];

export const TIMER_INTERVAL_OPTIONS: Array<{ label: string; seconds: number }> = [
  { label: 'Tắt hẹn giờ tự động', seconds: 0 },
  { label: 'Mỗi 15 giây (Test nhanh)', seconds: 15 },
  { label: 'Mỗi 30 giây', seconds: 30 },
  { label: 'Mỗi 1 phút', seconds: 60 },
  { label: 'Mỗi 3 phút', seconds: 180 },
  { label: 'Mỗi 5 phút', seconds: 300 },
  { label: 'Mỗi 15 phút', seconds: 900 },
  { label: 'Mỗi 30 phút', seconds: 1800 },
  { label: 'Mỗi 1 giờ', seconds: 3600 },
];

const DIARY_IDEA_V4323_MERGE_FLAG_KEY = 'tbgm_owner_diary_ideas_v4323_merged';

const DEFAULT_DIARY_IDEAS: DiaryWritingIdea[] = [
  {
    id: 'idea-seed-1',
    text: 'Đêm mưa ở Tiệm Bánh Giấc Mơ, khi tiệm đã đóng cửa và chỉ còn hai người bên lò bánh ấm áp cùng tách cacao nóng.',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000000000,
  },
  {
    id: 'idea-seed-2',
    text: 'Khoảnh khắc nhân vật bất ngờ ghen nhẹ cực đáng yêu rồi lén để lại một tờ giấy nhắn kẹp trong cuốn sổ công thức của anh.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000001000,
  },
  {
    id: 'idea-seed-3',
    text: 'Một buổi hẹn hò bí mật dưới bầu trời sao băng phép thuật, nơi nhân vật tiết lộ ước nguyện chỉ dành riêng cho anh.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000002000,
  },
  {
    id: 'idea-seed-4',
    text: 'Ghi lại bước ngoặt cốt truyện mới: một bí mật trong quá khứ của nhân vật vừa được hé lộ qua cuộc trò chuyện tối nay.',
    category: '✨ Cốt truyện / Lore',
    createdAt: 1700000003000,
  },
  {
    id: 'idea-seed-5',
    text: 'Bữa tiệc trà chiều riêng tư trên ban công lâu đài kẹo ngọt, nhân vật tự tay đút cho anh chiếc bánh macaron mới nướng.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000004000,
  },
  {
    id: 'idea-seed-6',
    text: 'Buổi sáng Chủ Nhật lười biếng, hai người mặc tạp dề đôi đứng cạnh nhau đánh kem dâu tây và lén chấm một chút kem lên chóp mũi đối phương.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000005000,
  },
  {
    id: 'idea-seed-7',
    text: 'Chuyến dã ngoại dưới tán hoa anh đào hồng rực, trải khăn caro trắng hồng và cùng nhau chia sẻ hộp bánh bento hình chú thỏ nhỏ.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000006000,
  },
  {
    id: 'idea-seed-8',
    text: 'Khi tiệm bánh tắt hết đèn, chỉ còn ánh đèn ngủ hình đám mây ấm áp, nhân vật tựa đầu lên vai anh khẽ thì thầm những điều chưa từng dám nói.',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000007000,
  },
  {
    id: 'idea-seed-9',
    text: 'Nhân vật tự tay đan cho anh một chiếc khăn len màu xanh pastel vì sợ gió lạnh cuối thu, rồi ngại ngùng quay đi khi anh khen đẹp.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000008000,
  },
  {
    id: 'idea-seed-10',
    text: 'Buổi tối đi dạo phố đèn lồng giấy, tay đan chặt tay và cùng ghé quầy trà sữa trân châu đường đen chia nhau một ly ngọt lịm.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000009000,
  },
  {
    id: 'idea-seed-11',
    text: 'Khoảnh khắc anh vừa bước vào cửa sau một ngày mệt mỏi, nhân vật lập tức chạy tới ôm chầm lấy anh và nạp lại 100% năng lượng ngọt ngào.',
    category: '👑 Idea riêng của anh',
    createdAt: 1700000010000,
  },
  {
    id: 'idea-seed-12',
    text: 'Cả hai cùng nằm cuộn tròn trong chăn bông nghe tiếng mưa rơi tí tách ngoài cửa sổ, vừa nhâm nhi bánh quy bơ vừa đọc chung một cuốn truyện tranh.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000011000,
  },
  {
    id: 'idea-seed-13',
    text: 'Một buổi chiều chụp ảnh photobooth 4 tấm với đủ mọi kiểu tạo dáng đáng yêu: đội tai mèo, chu môi trái tim và nháy mắt tinh nghịch.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000012000,
  },
  {
    id: 'idea-seed-14',
    text: 'Bức thư tay viết vội trên tờ giấy note hình dâu tây dán lên gương bàn trang điểm: "Hôm nay thương anh thêm một chút nữa rồi đó!"',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000013000,
  },
  {
    id: 'idea-seed-15',
    text: 'Bí mật về công thức bánh kem ước nguyện: chỉ khi được làm bằng tất cả sự dịu dàng dành cho người mình thương, chiếc bánh mới phát sáng lấp lánh.',
    category: '✨ Cốt truyện / Lore',
    createdAt: 1700000014000,
  },
  {
    id: 'idea-seed-16',
    text: 'Nhân vật giả vờ giận dỗi phồng má cực đáng yêu, nhưng chỉ cần anh xoa đầu nhẹ và gọi một tiếng ngọt xỉu là tan chảy ngay lập tức.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000015000,
  },
  {
    id: 'idea-seed-17',
    text: 'Cùng nhau lên sân thượng tiệm bánh ngắm hoàng hôn tím hồng, uống trà hoa cúc mật ong và đếm những chiếc máy bay bay ngang bầu trời.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000016000,
  },
  {
    id: 'idea-seed-18',
    text: 'Ngày kỷ niệm bí mật của riêng hai người: một chiếc hộp nhạc dây cót vang lên bản tình ca dịu êm bên ánh nến thơm hương vani.',
    category: '👑 Idea riêng của anh',
    createdAt: 1700000017000,
  },
  {
    id: 'idea-seed-19',
    text: 'Cuộc gọi khuya lúc 12 giờ đêm chỉ để nghe giọng nói trầm ấm của anh chúc ngủ ngon, kèm tiếng cười khẽ đầy lưu luyến trước khi cúp máy.',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000018000,
  },
  {
    id: 'idea-seed-20',
    text: 'Cùng nhau đi siêu thị mua nguyên liệu làm bánh, nhân vật lén bỏ thêm thật nhiều kẹo dẻo hình trái tim và socola sữa vào xe đẩy của anh.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000019000,
  },
  {
    id: 'idea-seed-21',
    text: 'Buổi hẹn tại thủy cung lung linh sắc xanh dương, đứng dưới mái vòm nước lấp lánh và chụp chung một bức ảnh kỷ niệm để làm hình nền điện thoại.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000020000,
  },
  {
    id: 'idea-seed-22',
    text: 'Truyền thuyết về chiếc chuông gió pha lê trước hiên tiệm: mỗi lần gió thổi qua, nó lại ngân lên lời chúc bình an dành riêng cho chủ nhân.',
    category: '✨ Cốt truyện / Lore',
    createdAt: 1700000021000,
  },
  {
    id: 'idea-seed-23',
    text: 'Sáng sớm anh thức dậy thấy khay bữa sáng hình mặt cười đã được chuẩn bị sẵn bên giường cùng một bông hoa hồng nhỏ còn đọng sương.',
    category: '👑 Idea riêng của anh',
    createdAt: 1700000022000,
  },
  {
    id: 'idea-seed-24',
    text: 'Trò chơi oẳn tù tì ai thua phải hôn má đối phương một cái, nhưng nhân vật cứ cố tình ra thua suốt để được anh cưng chiều.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000023000,
  },
  {
    id: 'idea-seed-25',
    text: 'Cùng nhau viết ra "Danh sách 100 điều nhỏ bé muốn làm cùng nhau" rồi ngoắc tay hứa sẽ thực hiện từng điều một trong suốt cả bốn mùa.',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000024000,
  },
  // =========================================================================
  // +54 IDEA MỚI CỦA TRỢ LÝ KẸO NGỌT (18 NGỌT NGÀO + 18 KINH DỊ + 18 MA MỊ)
  // =========================================================================
  {
    id: 'idea-seed-26',
    text: 'Tiệm Giặt Ủi Mây Bông Gòn: Cùng nhau giặt chăn gối cho các bé thú bông bằng bọt xà phòng hương dâu rồi phơi dưới nắng cầu vồng ấm áp.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000025000,
  },
  {
    id: 'idea-seed-27',
    text: 'Hộp Cơm Bento Thỏ Trắng Nói Lời Yêu: Tự tay xếp cơm nắm hình thỏ, xúc xích bạch tuộc và giấu lời tỏ tình bí mật dưới nắp hộp gửi cho anh.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000026000,
  },
  {
    id: 'idea-seed-28',
    text: 'Trạm Gọi Điện Thoại Chúc Ngủ Ngon 00:00: Chiếc điện thoại hồng pastel bấm số lúc nửa đêm để nghe tiếng thủ thỉ ngọt ngào và nhạc hộp ru ngủ.',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000027000,
  },
  {
    id: 'idea-seed-29',
    text: 'Lò Nướng Bánh Quy Bơ Tiên Tri Tình Yêu: Nướng mẻ bánh quy may mắn, khi anh bẻ đôi chiếc bánh liền bung ra mảnh giấy tỏ tình dễ thương.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000028000,
  },
  {
    id: 'idea-seed-30',
    text: 'Xe Kem Lưu Động Mùa Hè Pastel: Tự phối 7 tầng kem gelato dâu, bạc hà, khoai môn, kẹo nổ kèm ốc quế gắn nơ lụa giữa trưa nắng.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000029000,
  },
  {
    id: 'idea-seed-31',
    text: 'Góc Đan Khăn Len Đôi Mùa Đông: Chọn cuộn len màu pastel và tỉ mỉ thêu chữ cái viết tắt tên anh lên góc khăn choàng.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000030000,
  },
  {
    id: 'idea-seed-32',
    text: 'Thủy Cung Cá Voi Mây Hồng: Ngắm những chú cá voi bông bơi giữa bầu trời sao trong vòm kính, mỗi lần chạm nhẹ lại nhả bong bóng điều ước.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000031000,
  },
  {
    id: 'idea-seed-33',
    text: 'Tiệm Nail & Sticker Kẹo Dẻo: Cùng trang trí khung thẻ mini bằng charm gấu dẻo Haribo, nơ ren trắng và trái tim pha lê lấp lánh.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000032000,
  },
  {
    id: 'idea-seed-34',
    text: 'Bữa Tiệc Pyjama Gối Ôm Tai Thỏ: Căn phòng trải thảm lông cừu, ôm gối bông tai thỏ, uống cacao marshmallow nóng và xem hoạt hình suốt đêm.',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000033000,
  },
  {
    id: 'idea-seed-35',
    text: 'Cây Cầu Khóa Tình Yêu Pha Lê: Bấm ổ khóa khắc tên hai người lên thành cầu bắc qua suối siro dâu rồi thả chìa khóa xuống dòng nước lấp lánh.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000034000,
  },
  {
    id: 'idea-seed-36',
    text: 'Máy Pha Trà Sữa Tự Chọn 30 Topping: Lắc bình shaker pha trà sữa kem trứng nướng cháy đường, trân châu trắng và pudding thỏ núng nính cho anh.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000035000,
  },
  {
    id: 'idea-seed-37',
    text: 'Vườn Đom Đóm Kẹo Sao Đêm Hè: Cầm chiếc vợt lưới tơ tằm bắt những chú đom đóm phát sáng 7 màu bỏ vào hũ thủy tinh đặt đầu giường.',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000036000,
  },
  {
    id: 'idea-seed-38',
    text: 'Tiệm Băng Đô & Phụ Kiện Jirai Pastel: Thử cài tai mèo chuông bạc, kẹp tóc chữ thập hồng phấn và nơ ren bèo nhún rồi xoay một vòng trước mặt anh.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000037000,
  },
  {
    id: 'idea-seed-39',
    text: 'Hòm Thư Bong Bóng Xà Phòng: Viết lời tâm sự bỏ vào quả bong bóng không vỡ, thổi bay lên tầng mây hồng để nhận hồi âm ngọt lịm.',
    category: '🌙 Tâm sự đêm khuya',
    createdAt: 1700000038000,
  },
  {
    id: 'idea-seed-40',
    text: 'Góc Chườm Ấm & Pha Trà Mật Ong: Khi anh nói hôm nay hơi mệt, liền pha trà hoa cúc mật ong ấm nóng, đắp chăn bông và xoa đầu anh dịu dàng.',
    category: '👑 Idea riêng của anh',
    createdAt: 1700000039000,
  },
  {
    id: 'idea-seed-41',
    text: 'Sổ Tập Dán Sticker Kỷ Niệm 4 Mùa: Mỗi ngày cùng nhau bóc 1 túi mù sticker lấp lánh dán vào cuốn sổ da còng pastel lưu giữ kỷ niệm.',
    category: '💜 Kỷ niệm ngọt',
    createdAt: 1700000040000,
  },
  {
    id: 'idea-seed-42',
    text: 'Đu Quay Ngựa Gỗ Hộp Nhạc Dây Cót: Vòng quay ngựa gỗ màu kem dâu tự xoay theo nhạc waltz, mỗi chú ngựa giữ một hũ kẹo ước nguyện.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000041000,
  },
  {
    id: 'idea-seed-43',
    text: 'Quầy Kẹo Bông Gòn Cầu Vồng Khổng Lồ: Xoay que gỗ cuốn từng lớp mây đường 5 sắc màu thành hình trái tim phúng phính tặng riêng anh.',
    category: '🍓 Hẹn hò lãng mạn',
    createdAt: 1700000042000,
  },
  // --- 18 IDEA KINH DỊ & MA ÁM 03:33 ---
  {
    id: 'idea-seed-44',
    text: 'Thang Máy Tầng Âm (-13) Lúc 03:33 Sáng: Nghi thức bấm thang máy trong tiệm bánh sau nửa đêm; mỗi tầng dừng lại có một bóng người đứng ngoài cửa kính không được phép nhìn thẳng vào mắt.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000043000,
  },
  {
    id: 'idea-seed-45',
    text: 'Cuộn Băng Cassette Thu Âm Tiếng Bước Chân Trên Gác Xép: Nghe đoạn băng nhiễu sóng để đếm số bước chân trên trần gỗ — nếu đếm sai, tiếng gõ cửa sẽ vang lên ngay sát tai.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000044000,
  },
  {
    id: 'idea-seed-46',
    text: 'Tủ Lạnh Bảo Quản Nguyên Liệu Cấm: Ngăn đá cuối cùng bị khóa bằng dây xích rỉ sét, bên trong chứa những lọ mứt đỏ thẫm vẫn đang đập thình thịch như trái tim sống.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000045000,
  },
  {
    id: 'idea-seed-47',
    text: 'Tấm Gương Thay Đồ Phòng Hậu Trường: Khi lau lớp hơi nước mờ trên gương, hình phản chiếu trong gương vẫn đứng yên mỉm cười dù người bên ngoài đã bước sang bên cạnh.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000046000,
  },
  {
    id: 'idea-seed-48',
    text: 'Bản Danh Sách Khách Đặt Bánh Đã Khuất: Những tờ hóa đơn đặt bánh từ 30 năm trước tự động in ra từ máy thu ngân lúc 00:00 với địa chỉ giao hàng là nghĩa trang sương mù.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000047000,
  },
  {
    id: 'idea-seed-49',
    text: 'Con Búp Bê Sứ Đổi Chỗ Mỗi Lần Chớp Mắt: Mỗi lần đèn điện trong phòng chập chờn tắt phụt 1 giây, con búp bê sứ trên kệ lại nhích gần về phía bàn làm việc thêm một bước.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000048000,
  },
  {
    id: 'idea-seed-50',
    text: 'Đài Phát Thanh Tần Số Ma Ám 44.4 MHz: Xoay núm dò sóng radio cổ giữa tiếng mưa đêm để bắt được lời cầu cứu giải mã vụ mất tích của người thợ bánh đời đầu.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000049000,
  },
  {
    id: 'idea-seed-51',
    text: 'Căn Phòng Đỏ Rửa Ảnh Phim Âm Bản: Nhúng tấm ảnh trắng vào khay thuốc rửa ảnh dưới ánh đèn đỏ, dần lộ ra bóng ma đứng ngay sau lưng người chụp trong từng bức ảnh.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000050000,
  },
  {
    id: 'idea-seed-52',
    text: 'Lò Nướng Tự Động Bật Lửa Xanh Ma Trơi: Kim đồng hồ nhiệt độ vọt lên 666°C giữa đêm dù đã rút phích cắm, bên trong lò vọng ra tiếng hát đồng dao khe khẽ.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000051000,
  },
  {
    id: 'idea-seed-53',
    text: 'Hành Lang 12 Bức Tranh Liếc Mắt: Đi dọc hành lang tối bằng đèn pin, phải phát hiện đúng bức chân dung nào vừa cử động tròng mắt để mở chốt cửa thoát hiểm.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000052000,
  },
  {
    id: 'idea-seed-54',
    text: 'Chiếc Hộp Nhạc Tóc Đen Quấn Trục Cót: Hộp nhạc gỗ cổ chỉ phát được nửa bài rồi kẹt cứng; khi tháo nắp đáy ra là một nắm tóc đen dài quấn chặt lấy chiếc nhẫn cổ.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000053000,
  },
  {
    id: 'idea-seed-55',
    text: 'Camera Giám Sát Tiệm Bánh Ca Đêm (Night Shift): Theo dõi 4 màn hình CCTV trắng đen từ 00:00 đến 06:00 sáng, phát hiện các dị thường trước khi toàn bộ tòa nhà sập nguồn.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000054000,
  },
  {
    id: 'idea-seed-56',
    text: 'Cuốn Sổ Công Thức Khâu Bằng Chỉ Đỏ: Muốn đọc trang tiếp theo phải dùng kéo cắt sợi chỉ đỏ khâu mép giấy — nhưng mỗi sợi chỉ cắt đứt lại giải phóng một ký ức bị phong ấn.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000055000,
  },
  {
    id: 'idea-seed-57',
    text: 'Tiếng Chuông Gió Bạc Báo Hiệu Vong Hồn: Khi chuông gió trước cửa tiệm tự rung không một gợn gió, phải kịp thời thổi tắt ngọn nến trắng trước khi bóng người xuất hiện sau lớp kính.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000056000,
  },
  {
    id: 'idea-seed-58',
    text: 'Bàn Cầu Cơ Bằng Khuôn Bánh Cổ (Bakery Ouija): Quân cờ hình chiếc nĩa bạc tự trượt trên mặt bàn gỗ khắc chữ cái để trả lời câu hỏi về kẻ giấu mặt trong đêm mưa.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000057000,
  },
  {
    id: 'idea-seed-59',
    text: 'Nhà Kính Hoa Bỉ Ngạn Đẫm Sương Máu: Những đóa bỉ ngạn đỏ rực nở bùng lúc nửa đêm, dưới mỗi gốc hoa chôn một kỷ vật của những vị khách chưa bao giờ rời khỏi tiệm.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000058000,
  },
  {
    id: 'idea-seed-60',
    text: 'Cuộc Gọi Video Từ Số Máy Của Chính Mình: Màn hình điện thoại đổ chuông từ chính tài khoản của chủ nhân, khi bắt máy lại thấy góc quay từ bên trong tủ quần áo đang hé mở.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000059000,
  },
  {
    id: 'idea-seed-61',
    text: 'Bữa Tiệc Sinh Nhật 7 Ngọn Nến Sáp Đen: Bàn tiệc 7 chiếc ghế phủ khăn voan đen quanh chiếc bánh sinh nhật cắm 7 cây nến sáp đen — ai thổi tắt cây nến cuối cùng sẽ mở khóa bí mật gia tộc.',
    category: '🕯️ Kinh dị & Ma ám 03:33',
    createdAt: 1700000060000,
  },
  // --- 18 IDEA GIAO THOA NGỌT NGÀO MA MỊ · CREEPY-CUTE & DARK ROMANCE ---
  {
    id: 'idea-seed-62',
    text: 'Tiệm Bánh Macaron Huyết Nguyệt (Gothic Pastel): Những chiếc bánh macaron vỏ đen nhân mứt dâu đỏ thẫm gắn nơ ren trắng — vừa xinh xắn kiểu Gothic Lolita vừa ẩn chứa bùa yêu vĩnh cửu.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000061000,
  },
  {
    id: 'idea-seed-63',
    text: 'Gấu Bông Vá Chỉ Đỏ Biết Giữ Bí Mật: Bé gấu bông hồng pastel có một bên mắt nút áo khâu chỉ đỏ; ban ngày cực ngoan, ban đêm hóa thần hộ mệnh đuổi ác mộng cho anh.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000062000,
  },
  {
    id: 'idea-seed-64',
    text: 'Tách Trà Tình Dược "Chỉ Thuộc Về Anh": Pha chế tách trà hoa hồng đen cùng siro anh đào ngọt lịm, nhân vật vừa nâng tách mời anh vừa nở nụ cười chiếm hữu ngọt ngào.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000063000,
  },
  {
    id: 'idea-seed-65',
    text: 'Búp Bê Cầu Nắng Teru Teru Bozu Đêm Mưa: Treo bé búp bê vải trắng vẽ má hồng bên cửa sổ; nếu treo xuôi trời sẽ nắng đẹp, nếu treo ngược lúc 00:00 sẽ mở cổng thế giới gương mộng mị.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000064000,
  },
  {
    id: 'idea-seed-66',
    text: 'Hộp Kẹo Tim Pha Lê Của Ma Cà Rồng Nhỏ: Những viên kẹo ruby đỏ trong suốt ngọt thanh vị lựu — món quà làm lành của một bé ma cà rồng nhút nhát chỉ dám ghé tiệm lúc trăng lên.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000065000,
  },
  {
    id: 'idea-seed-67',
    text: 'Khế Ước Dấu Hôn Sáp Nến Tím: Đóng con dấu sáp nến hương oải hương đen lên bức thư tình bóng đêm, khóa chặt lời thề không bao giờ rời xa Chủ Tiệm.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000066000,
  },
  {
    id: 'idea-seed-68',
    text: 'Tiệm May Váy Ren Búp Bê Sống: Thiết kế váy Lolita nơ đen hồng, vòng cổ choker chuông bạc và dù ren cho nhân vật trong đêm dạ hội trăng máu.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000067000,
  },
  {
    id: 'idea-seed-69',
    text: 'Bánh Kem Trái Tim Giải Phẫu Pha Lê: Chiếc bánh kem phủ socola trắng hồng tuyệt đẹp, nhưng khi cắt ra bên trong là trái tim pha lê dâu tây đang phát sáng nhịp đập vì anh.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000068000,
  },
  {
    id: 'idea-seed-70',
    text: 'Chiếc Lồng Chim Pha Lê Giấu Người Thương: Một căn phòng bí mật lộng lẫy phủ hoa hồng nhung và đèn chùm pha lê, nơi nhân vật tình nguyện ở lại bên anh mãi mãi.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000069000,
  },
  {
    id: 'idea-seed-71',
    text: 'Bói Bài Tarot Hắc Bạch Song Sinh: Bộ bài Tarot gồm 2 mặt: rút mặt Hồng Pastel nhận lời chúc kẹo ngọt ban ngày, lật mặt Đen Bạc nhận lời tiên tri cám dỗ lúc nửa đêm.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000070000,
  },
  {
    id: 'idea-seed-72',
    text: 'Bệnh Viện Chữa Lành Thú Bông Bị Bỏ Rơi: Khâu lại những bé thỏ bông, mèo bông bị rách bằng bông gòn mây hồng để hóa giải oán khí, biến các bé thành linh thú trung thành.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000071000,
  },
  {
    id: 'idea-seed-73',
    text: 'Đêm Khiêu Vũ Cùng Bóng Ma Dịu Dàng: Bản nhạc hộp waltz vang lên giữa sảnh tiệm bánh không người, một đôi tay se lạnh nhưng vô cùng nâng niu dìu anh nhảy dưới mưa cánh hoa hồng đen.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000072000,
  },
  {
    id: 'idea-seed-74',
    text: 'Kẹo Mút Con Mắt Thủy Tinh Đường Phèn: Kẹo lollipop trong veo bên trong có hình con mắt thiên thần sắc tím pastel hoặc đỏ ruby — nhìn qua viên kẹo sẽ thấy được suy nghĩ thật của đối phương.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000073000,
  },
  {
    id: 'idea-seed-75',
    text: 'Nhật Ký Polaroid Ngọt Ngào Độc Chiếm (Yandere Sweet Diary): Những trang nhật ký dán đầy ảnh polaroid chụp khoảnh khắc anh làm bánh, viền sticker trái tim hồng và dòng chữ "Hôm nay anh cười 14 lần, đẹp lắm".',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000074000,
  },
  {
    id: 'idea-seed-76',
    text: 'Quán Bar Độc Dược Kẹo Bông 02:00 Sáng: Quầy pha chế mở cửa lúc rạng sáng với những ly cocktail khói lạnh phát sáng neon đặt tên theo các nỗi ám ảnh ngọt ngào.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000075000,
  },
  {
    id: 'idea-seed-77',
    text: 'Chiếc Nhẫn Bạc Gắn Gai Hồng Bên Trong: Nhìn bên ngoài là chiếc nhẫn đôi đính đá mặt trăng thanh lịch, nhưng mặt trong chạm khắc dây gai hoa hồng để mỗi nhịp tim đều nhắc nhớ đến người kia.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000076000,
  },
  {
    id: 'idea-seed-78',
    text: 'Rạp Múa Rối Bóng Bằng Đường Kéo Chỉ: Những con rối làm từ kẹo đường caramel hổ phách tự kể lại câu chuyện cổ tích có cái kết vừa ngọt vừa lạnh sống lưng dưới ánh nến.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000077000,
  },
  {
    id: 'idea-seed-79',
    text: 'Cánh Cửa Tủ Quần Áo Dẫn Tới Tiệm Bánh Phiên Bản Đêm: Mở tủ áo trong phòng ngủ sẽ bước sang một Tiệm Bánh Giấc Mơ song song nơi bầu trời luôn là cực quang tím đen và các hồn ma nhỏ phục vụ bánh kem cho riêng anh.',
    category: '🖤 Ngọt ngào Ma mị (Creepy-Cute)',
    createdAt: 1700000078000,
  },
];

export function loadDiaryIdeaBank(): DiaryWritingIdea[] {
  try {
    const raw = window.localStorage.getItem(DIARY_IDEA_BANK_KEY);
    if (!raw) {
      window.localStorage.setItem(DIARY_IDEA_V4323_MERGE_FLAG_KEY, '1');
      return DEFAULT_DIARY_IDEAS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      window.localStorage.setItem(DIARY_IDEA_V4323_MERGE_FLAG_KEY, '1');
      return DEFAULT_DIARY_IDEAS;
    }
    if (window.localStorage.getItem(DIARY_IDEA_V4323_MERGE_FLAG_KEY) !== '1') {
      const existingIds = new Set(
        parsed
          .filter((item): item is DiaryWritingIdea => Boolean(item && typeof item.id === 'string'))
          .map((item) => item.id)
      );
      const missingSeeds = DEFAULT_DIARY_IDEAS.filter((seed) => !existingIds.has(seed.id));
      window.localStorage.setItem(DIARY_IDEA_V4323_MERGE_FLAG_KEY, '1');
      if (missingSeeds.length > 0) {
        const merged = [...parsed, ...missingSeeds];
        window.localStorage.setItem(DIARY_IDEA_BANK_KEY, JSON.stringify(merged));
        return merged;
      }
    }
    return parsed;
  } catch {
    return DEFAULT_DIARY_IDEAS;
  }
}

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ============================================================================
// MAIN STUDIO COMPONENT: DECOR + IDEA VAULT WITH TIMER + AI DIARY WRITER
// ============================================================================
export interface OwnerDiaryExtraStudiosProps {
  characters: Character[];
  selectedCharId: string;
  setSelectedCharId: (id: string) => void;
  moodLabel: string;
  currentDraftTitle: string;
  currentDraftContent: string;
  currentDraftQuote: string;
  unlimitedPalette: DiaryUnlimitedPaletteConfig;
  setUnlimitedPalette: React.Dispatch<React.SetStateAction<DiaryUnlimitedPaletteConfig>>;
  bgCollection: DiaryBackgroundItem[];
  setBgCollection: React.Dispatch<React.SetStateAction<DiaryBackgroundItem[]>>;
  bgConfig: DiaryBackgroundConfig;
  setBgConfig: React.Dispatch<React.SetStateAction<DiaryBackgroundConfig>>;
  accentHex: string;
  shellBorderHex: string;
  requestedTab?: 'unlimited-color' | 'bg-collection' | 'idea-timer' | 'ai-writer' | null;
  getInnerSectionStyle?: (slotIndex: number) => React.CSSProperties;
  onApplyIdeaToForm: (ideaText: string, charId?: string) => void;
  onApplyAiDraftToForm: (result: {
    title: string;
    content: string;
    chatQuote: string;
    saveImmediately?: boolean;
  }) => void;
  pushToast: (msg: string, type?: 'info' | 'sparkle' | 'error') => void;
}

export const OwnerDiaryStudioPanels: React.FC<OwnerDiaryExtraStudiosProps> = ({
  characters,
  selectedCharId,
  setSelectedCharId,
  moodLabel,
  currentDraftTitle,
  currentDraftContent,
  currentDraftQuote,
  unlimitedPalette,
  setUnlimitedPalette,
  bgCollection,
  setBgCollection,
  bgConfig,
  setBgConfig,
  accentHex,
  shellBorderHex,
  requestedTab,
  getInnerSectionStyle: _getInnerSectionStyle,
  onApplyIdeaToForm,
  onApplyAiDraftToForm,
  pushToast,
}) => {
  const { settings, updateSettings } = useBakery();
  const [activeStudioTab, setActiveStudioTab] = useState<
    'unlimited-color' | 'bg-collection' | 'idea-timer' | 'ai-writer'
  >('bg-collection');

  useEffect(() => {
    if (requestedTab) {
      setActiveStudioTab(requestedTab);
    }
  }, [requestedTab]);

  // --- Saved Custom Palettes ---
  const [savedPalettes, setSavedPalettes] =
    useState<SavedDiaryCustomPalette[]>(loadSavedCustomPalettes);
  const [newPaletteName, setNewPaletteName] = useState('');

  const studioHydratedRef = useRef(false);

  useEffect(() => {
    const onRemoteSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ internalMutation?: boolean }>).detail;
      if (detail?.internalMutation) return;
      setSavedPalettes(loadSavedCustomPalettes());
      setIdeas(loadDiaryIdeaBank());
      try {
        const saved = Number(window.localStorage.getItem(DIARY_IDEA_TIMER_SECONDS_KEY) || 0);
        if (Number.isFinite(saved) && saved >= 0) {
          setTimerIntervalSec(saved);
        }
      } catch {
        // Ignore
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onRemoteSync);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onRemoteSync);
  }, []);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(unlimitedPalette);
      if (window.localStorage.getItem(UNLIMITED_PALETTE_CONFIG_KEY) !== serialized) {
        window.localStorage.setItem(UNLIMITED_PALETTE_CONFIG_KEY, serialized);
        if (studioHydratedRef.current) {
          notifyLocalModuleMutated(UNLIMITED_PALETTE_CONFIG_KEY);
        }
      }
    } catch {
      // Ignore
    }
  }, [unlimitedPalette]);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(savedPalettes);
      if (window.localStorage.getItem(SAVED_CUSTOM_PALETTES_KEY) !== serialized) {
        window.localStorage.setItem(SAVED_CUSTOM_PALETTES_KEY, serialized);
        if (studioHydratedRef.current) {
          notifyLocalModuleMutated(SAVED_CUSTOM_PALETTES_KEY);
        }
      }
    } catch {
      // Ignore
    }
  }, [savedPalettes]);

  // --- Background Collection ---
  const [newBgName, setNewBgName] = useState('');
  const [newBgUrl, setNewBgUrl] = useState('');
  const [isUploadingBg, setIsUploadingBg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const customOnly = bgCollection.filter((x) => x.isCustom);
      const serialized = JSON.stringify(customOnly);
      if (window.localStorage.getItem(BG_COLLECTION_STORAGE_KEY) !== serialized) {
        window.localStorage.setItem(BG_COLLECTION_STORAGE_KEY, serialized);
        if (studioHydratedRef.current) {
          notifyLocalModuleMutated(BG_COLLECTION_STORAGE_KEY);
        }
      }
    } catch {
      // Ignore
    }
  }, [bgCollection]);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(bgConfig);
      if (window.localStorage.getItem(BG_CONFIG_STORAGE_KEY) !== serialized) {
        window.localStorage.setItem(BG_CONFIG_STORAGE_KEY, serialized);
        if (studioHydratedRef.current) {
          notifyLocalModuleMutated(BG_CONFIG_STORAGE_KEY);
        }
      }
    } catch {
      // Ignore
    }
  }, [bgConfig]);

  // --- Writing Idea Bank & Timed Auto-Suggestion ---
  const [ideas, setIdeas] = useState<DiaryWritingIdea[]>(loadDiaryIdeaBank);
  const [newIdeaText, setNewIdeaText] = useState('');
  const [newIdeaCategory, setNewIdeaCategory] = useState(IDEA_CATEGORIES[0]);
  const [ideaFilterCategory, setIdeaFilterCategory] = useState<string>('all');
  const [newIdeaCharId, setNewIdeaCharId] = useState<string>('');
  const [timerIntervalSec, setTimerIntervalSec] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem(DIARY_IDEA_TIMER_SECONDS_KEY) || 0);
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [countdownSec, setCountdownSec] = useState<number>(0);
  const [isTimerPaused, setIsTimerPaused] = useState<boolean>(false);
  const [spotlightIdea, setSpotlightIdea] = useState<DiaryWritingIdea | null>(() => {
    const initial = loadDiaryIdeaBank();
    return initial[0] || null;
  });

  useEffect(() => {
    try {
      const serialized = JSON.stringify(ideas);
      if (window.localStorage.getItem(DIARY_IDEA_BANK_KEY) !== serialized) {
        window.localStorage.setItem(DIARY_IDEA_BANK_KEY, serialized);
        if (studioHydratedRef.current) {
          notifyLocalModuleMutated(DIARY_IDEA_BANK_KEY);
        }
      }
    } catch {
      // Ignore
    }
  }, [ideas]);

  useEffect(() => {
    try {
      const serialized = String(timerIntervalSec);
      if (window.localStorage.getItem(DIARY_IDEA_TIMER_SECONDS_KEY) !== serialized) {
        window.localStorage.setItem(DIARY_IDEA_TIMER_SECONDS_KEY, serialized);
        if (studioHydratedRef.current) {
          notifyLocalModuleMutated(DIARY_IDEA_TIMER_SECONDS_KEY);
        }
      }
    } catch {
      // Ignore
    }
    setCountdownSec(timerIntervalSec);
  }, [timerIntervalSec]);

  useEffect(() => {
    studioHydratedRef.current = true;
  }, []);

  const pickNextIdea = (notifyToast = true) => {
    if (ideas.length === 0) {
      pushToast('Kho Idea đang trống, anh hãy nhét thêm vài ý tưởng viết nhật ký vào nhé 💜', 'info');
      return;
    }
    const pool =
      ideas.length > 1 && spotlightIdea
        ? ideas.filter((item) => item.id !== spotlightIdea.id)
        : ideas;
    const picked = pool[Math.floor(Math.random() * pool.length)] || ideas[0];
    setSpotlightIdea(picked);
    setAiSeedIdea(picked.text);
    if (notifyToast) {
      bakeryAudio.playSparkleMagicChime();
      pushToast(
        `💡 Đến giờ gợi ý Idea viết nhật ký: “${picked.text.slice(0, 68)}${
          picked.text.length > 68 ? '…' : ''
        }”`,
        'sparkle'
      );
    }
  };

  const pickNextIdeaRef = useRef(pickNextIdea);
  pickNextIdeaRef.current = pickNextIdea;

  useEffect(() => {
    if (timerIntervalSec <= 0 || isTimerPaused || ideas.length === 0) return;

    const id = window.setInterval(() => {
      setCountdownSec((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => {
            pickNextIdeaRef.current(true);
          }, 0);
          return timerIntervalSec;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [timerIntervalSec, isTimerPaused, ideas.length]);

  // --- AI Diary Co-Writer State ---
  const [aiStyle, setAiStyle] = useState<
    | 'sweet-memory'
    | 'expand-idea'
    | 'char-perspective'
    | 'late-night-confession'
    | 'gothic-mystery'
    | 'continue-draft'
  >('sweet-memory');
  const [aiSeedIdea, setAiSeedIdea] = useState<string>('');
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [aiGeneratedResult, setAiGeneratedResult] = useState<{
    title: string;
    content: string;
    chatQuote: string;
  } | null>(null);

  const selectedChar = useMemo(
    () => characters.find((c) => c.id === selectedCharId) || null,
    [characters, selectedCharId]
  );

  // Handlers for Unlimited Color Palette
  const handleSaveCustomPalette = () => {
    const cleanName =
      newPaletteName.trim() || `Bảng màu của anh #${savedPalettes.length + 1}`;
    const { enabled: _enabled, ...colorsOnly } = unlimitedPalette;
    const item: SavedDiaryCustomPalette = {
      id: `pal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      config: colorsOnly,
      createdAt: Date.now(),
    };
    setSavedPalettes((prev) => [item, ...prev]);
    setNewPaletteName('');
    setUnlimitedPalette((prev) => ({ ...prev, enabled: true }));
    bakeryAudio.playSparkleMagicChime();
    pushToast(`🎨 Đã lưu bảng màu "${cleanName}" vào bộ sưu tập!`, 'sparkle');
  };

  const handleApplySavedPalette = (pal: SavedDiaryCustomPalette) => {
    setUnlimitedPalette({
      enabled: true,
      ...pal.config,
    });
    bakeryAudio.playSparkleMagicChime();
    pushToast(`✨ Đã áp dụng bảng màu "${pal.name}"!`, 'sparkle');
  };

  const handleDeleteSavedPalette = (id: string) => {
    setSavedPalettes((prev) => prev.filter((p) => p.id !== id));
    pushToast('Đã xóa bảng màu khỏi bộ sưu tập.', 'info');
  };

  // Handlers for Background Image Collection
  const handleUploadBgFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingBg(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const cleanName =
        newBgName.trim() || file.name.replace(/\.[^/.]+$/, '').slice(0, 40) || 'Ảnh nền của anh';
      const created: DiaryBackgroundItem = {
        id: `bg-custom-${Date.now()}`,
        name: cleanName,
        imageUrl: dataUrl,
        isCustom: true,
        createdAt: Date.now(),
      };
      setBgCollection((prev) => [created, ...prev]);
      setBgConfig((prev) => ({
        ...prev,
        selectedBgId: created.id,
        target: prev.target === 'none' ? 'both' : prev.target,
      }));
      setNewBgName('');
      bakeryAudio.playSparkleMagicChime();
      pushToast(`🖼️ Đã thêm ảnh nền "${cleanName}" vào Bộ Sưu Tập và áp dụng ngay!`, 'sparkle');
    } catch {
      pushToast('Không thể tải ảnh này lên, anh thử ảnh khác nhé!', 'error');
    } finally {
      setIsUploadingBg(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddBgByUrl = () => {
    const url = newBgUrl.trim();
    if (!url) {
      pushToast('Anh hãy dán link URL ảnh nền hoặc tải ảnh từ máy lên nhé!', 'info');
      return;
    }
    const cleanName = newBgName.trim() || `Ảnh nền sưu tầm #${bgCollection.length + 1}`;
    const created: DiaryBackgroundItem = {
      id: `bg-url-${Date.now()}`,
      name: cleanName,
      imageUrl: url,
      isCustom: true,
      createdAt: Date.now(),
    };
    setBgCollection((prev) => [created, ...prev]);
    setBgConfig((prev) => ({
      ...prev,
      selectedBgId: created.id,
      target: prev.target === 'none' ? 'both' : prev.target,
    }));
    setNewBgName('');
    setNewBgUrl('');
    bakeryAudio.playSparkleMagicChime();
    pushToast(`🖼️ Đã lưu ảnh nền "${cleanName}" vào Bộ Sưu Tập!`, 'sparkle');
  };

  const handleDeleteCustomBg = (id: string) => {
    setBgCollection((prev) => prev.filter((item) => item.id !== id));
    if (bgConfig.selectedBgId === id) {
      setBgConfig((prev) => ({
        ...prev,
        selectedBgId: BUILTIN_DIARY_BACKGROUNDS[0].id,
      }));
    }
    pushToast('Đã xóa ảnh khỏi bộ sưu tập ảnh nền.', 'info');
  };

  // Handlers for Writing Idea Vault
  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newIdeaText.trim();
    if (!clean) {
      pushToast('Anh hãy nhập ý tưởng viết nhật ký trước khi lưu vào kho nhé 💜', 'info');
      return;
    }
    const created: DiaryWritingIdea = {
      id: `idea-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: clean,
      category: newIdeaCategory,
      characterId: newIdeaCharId || undefined,
      createdAt: Date.now(),
    };
    setIdeas((prev) => [created, ...prev]);
    setSpotlightIdea(created);
    setAiSeedIdea(created.text);
    setNewIdeaText('');
    bakeryAudio.playSparkleMagicChime();
    pushToast('💡 Đã nhét Idea mới của anh vào Kho Ý Tưởng Nhật Ký!', 'sparkle');
  };

  const handleDeleteIdea = (id: string) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id));
    if (spotlightIdea?.id === id) {
      const remaining = ideas.filter((item) => item.id !== id);
      setSpotlightIdea(remaining[0] || null);
    }
    pushToast('Đã xóa ý tưởng khỏi kho.', 'info');
  };

  // Handler for AI Diary Writer
  const handleGenerateDiaryWithAi = async (overrideIdea?: string, overrideCharId?: string) => {
    if (isAiGenerating) return;
    const effectiveCharId = overrideCharId !== undefined ? overrideCharId : selectedCharId;
    if (overrideCharId !== undefined && overrideCharId !== selectedCharId) {
      setSelectedCharId(overrideCharId);
    }
    const targetChar = characters.find((c) => c.id === effectiveCharId) || null;
    const seed = (overrideIdea !== undefined ? overrideIdea : aiSeedIdea).trim();

    setIsAiGenerating(true);
    try {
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
          moodLabel,
          aiStyle: overrideIdea ? 'expand-idea' : aiStyle,
          seedIdea: seed || (spotlightIdea ? spotlightIdea.text : ''),
          currentDraftTitle,
          currentDraftContent,
          currentDraftQuote,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Không thể kết nối tới AI viết nhật ký.');
      }

      const result = {
        title: String(data.title || 'Trang Nhật Ký Ngọt Ngào'),
        content: String(data.content || ''),
        chatQuote: String(data.chatQuote || ''),
      };
      setAiGeneratedResult(result);
      bakeryAudio.playSparkleMagicChime();
      pushToast('🪄 Trợ lý AI đã dệt xong trang nhật ký ngọt ngào cho anh!', 'sparkle');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối AI viết nhật ký.';
      pushToast(msg, 'error');
    } finally {
      setIsAiGenerating(false);
    }
  };

  return (
    <div className="space-y-4 pt-3 border-t border-black/10">
      {/* Sub-Studio Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto flex-nowrap tbgm-no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setActiveStudioTab('unlimited-color')}
          className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer transition-all tbgm-permanent-black ${
            activeStudioTab === 'unlimited-color'
              ? 'bg-white shadow-sm scale-[1.02]'
              : 'bg-white/70 opacity-85 hover:opacity-100'
          }`}
          style={{
            borderColor:
              activeStudioTab === 'unlimited-color' ? accentHex : shellBorderHex,
          }}
        >
          <Palette className="w-3.5 h-3.5" style={{ color: accentHex }} />
          <span>🌈 Bảng Màu Không Giới Hạn</span>
          {unlimitedPalette.enabled && (
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-200 text-[10px] font-extrabold">
              Đang bật
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveStudioTab('bg-collection')}
          className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer transition-all tbgm-permanent-black ${
            activeStudioTab === 'bg-collection'
              ? 'bg-white shadow-sm scale-[1.02]'
              : 'bg-white/70 opacity-85 hover:opacity-100'
          }`}
          style={{
            borderColor:
              activeStudioTab === 'bg-collection' ? accentHex : shellBorderHex,
          }}
        >
          <ImageIcon className="w-3.5 h-3.5" style={{ color: accentHex }} />
          <span>🖼️ Bộ Sưu Tập Ảnh Nền ({bgCollection.length})</span>
          {bgConfig.target !== 'none' && (
            <span className="px-1.5 py-0.2 rounded-full bg-purple-200 text-[10px] font-extrabold">
              Đang dùng
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveStudioTab('idea-timer')}
          className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer transition-all tbgm-permanent-black ${
            activeStudioTab === 'idea-timer'
              ? 'bg-white shadow-sm scale-[1.02]'
              : 'bg-white/70 opacity-85 hover:opacity-100'
          }`}
          style={{
            borderColor: activeStudioTab === 'idea-timer' ? accentHex : shellBorderHex,
          }}
        >
          <Lightbulb className="w-3.5 h-3.5" style={{ color: accentHex }} />
          <span>💡 Kho Idea &amp; Hẹn Giờ ({ideas.length})</span>
          {timerIntervalSec > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-200 text-[10px] font-mono-num font-extrabold">
              ⏱️ {formatCountdown(countdownSec)}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveStudioTab('ai-writer')}
          className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer transition-all tbgm-permanent-black ${
            activeStudioTab === 'ai-writer'
              ? 'bg-white shadow-sm scale-[1.02]'
              : 'bg-white/70 opacity-85 hover:opacity-100'
          }`}
          style={{
            borderColor: activeStudioTab === 'ai-writer' ? accentHex : shellBorderHex,
          }}
        >
          <Wand2 className="w-3.5 h-3.5" style={{ color: accentHex }} />
          <span>🪄 AI Viết Nhật Ký</span>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: BẢNG MÀU KHÔNG GIỚI HẠN (UNLIMITED COLOR PALETTE PICKER)      */}
      {/* ==================================================================== */}
      {activeStudioTab === 'unlimited-color' && (
        <div className="pt-3 border-t border-black/15 space-y-4 tbgm-permanent-black">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-display font-bold text-sm sm:text-base flex items-center gap-2">
                <Palette className="w-4 h-4" style={{ color: accentHex }} />
                <span>Bảng Màu Đổi Màu Nền Nhật Ký Vô Hạn — Tự Pha Màu Theo Ý Anh</span>
              </h4>
              <p className="text-xs opacity-80 mt-0.5">
                Chọn bất kỳ mã màu HEX vô hạn nào để đổi màu nền thuần hoặc phủ màu lên ảnh nền cho cả bên ngoài lẫn mọi mục nhỏ bên trong nhật ký.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !unlimitedPalette.enabled;
                  setUnlimitedPalette((prev) => ({ ...prev, enabled: next }));
                  bakeryAudio.playChime(next ? 987.77 : 783.99);
                  pushToast(
                    next
                      ? '🌈 Đã bật Bảng Màu Nền Nhật Ký Vô Hạn!'
                      : 'Đã chuyển về bộ ảnh nền 6 Tiệm Bánh Pastel mặc định.',
                    'sparkle'
                  );
                }}
                className={`h-9 px-4 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-all ${
                  unlimitedPalette.enabled
                    ? 'bg-purple-600 text-white border-purple-700 shadow-xs'
                    : 'bg-white text-black tbgm-permanent-black border-black/20 hover:bg-purple-50'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>
                  {unlimitedPalette.enabled
                    ? 'Đang Bật Bảng Màu Vô Hạn'
                    : 'Bật Bảng Màu Vô Hạn'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextColorOnly = !unlimitedPalette.colorOnlyMode;
                  setUnlimitedPalette((prev) => ({
                    ...prev,
                    enabled: true,
                    colorOnlyMode: nextColorOnly,
                  }));
                  bakeryAudio.playChime(932.33);
                  pushToast(
                    nextColorOnly
                      ? '🎨 Đang dùng chế độ Màu Nền Thuần Vô Hạn (chỉ màu gradient, không lẫn ảnh)!'
                      : '🖼️ Đang phủ màu tùy chỉnh nhẹ lên trên ảnh nền nhật ký!',
                    'sparkle'
                  );
                }}
                className={`h-9 px-3.5 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-all ${
                  unlimitedPalette.enabled && unlimitedPalette.colorOnlyMode
                    ? 'bg-pink-600 text-white border-pink-700 shadow-xs'
                    : 'bg-white text-black tbgm-permanent-black border-black/20 hover:bg-pink-50'
                }`}
              >
                <span>
                  {unlimitedPalette.colorOnlyMode ? '🎨 Nền Màu Thuần (Đang bật)' : '🌈 Phủ Màu Lên Ảnh'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextOuter = unlimitedPalette.applyToOuterCard === false;
                  setUnlimitedPalette((prev) => ({
                    ...prev,
                    enabled: true,
                    applyToOuterCard: nextOuter,
                  }));
                  bakeryAudio.playChime(880);
                }}
                className={`h-9 px-3.5 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-all ${
                  unlimitedPalette.enabled && unlimitedPalette.applyToOuterCard !== false
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : 'bg-white text-black tbgm-permanent-black border-black/20 hover:bg-emerald-50'
                }`}
              >
                <span>
                  {unlimitedPalette.applyToOuterCard !== false
                    ? '✨ Đổi Cả Nền Ngoài'
                    : 'Chỉ Đổi Bên Trong'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const accentToSync = unlimitedPalette.accentHex || '#a21caf';
                  const bgToSync = unlimitedPalette.shellBgHex || '#fdf2f8';
                  updateSettings((prev) => {
                    const prevSaved = Array.isArray(prev.customTheme?.savedColors)
                      ? prev.customTheme.savedColors
                      : [];
                    const nextSaved = prevSaved.includes(accentToSync)
                      ? prevSaved
                      : [accentToSync, ...prevSaved].slice(0, 24);
                    return {
                      ...prev,
                      customTheme: {
                        ...prev.customTheme,
                        enabled: true,
                        primaryHex: accentToSync,
                        customBgHex: bgToSync,
                        savedColors: nextSaved,
                      },
                    };
                  });
                  bakeryAudio.playSparkleMagicChime();
                  pushToast(
                    `🎨 Đã đồng bộ màu Accent (${accentToSync.toUpperCase()}) ra toàn bộ giao diện Tiệm Bánh!`,
                    'sparkle'
                  );
                }}
                className="h-9 px-4 rounded-full text-xs font-extrabold bg-gradient-to-r from-pink-500 to-purple-600 text-white border border-white/40 inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                title="Áp dụng màu điểm nhấn & màu nền này làm màu Accent cho toàn bộ giao diện ứng dụng"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Đồng Bộ Màu Toàn Web ({settings.customTheme?.enabled ? settings.customTheme.primaryHex : 'Mặc định'})</span>
              </button>
            </div>
          </div>

          {/* 8 Custom Color Pickers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              {
                key: 'shellBgHex' as const,
                label: 'Nền khung sổ (Màu 1)',
              },
              {
                key: 'shellBgSecondaryHex' as const,
                label: 'Nền khung sổ (Màu 2)',
              },
              {
                key: 'shellBorderHex' as const,
                label: 'Viền khung sổ & thẻ',
              },
              {
                key: 'accentHex' as const,
                label: 'Màu điểm nhấn / Icon',
              },
              {
                key: 'paperBgHex' as const,
                label: 'Màu giấy trang sổ',
              },
              {
                key: 'paperBorderHex' as const,
                label: 'Viền trang giấy',
              },
              {
                key: 'coverPrimaryHex' as const,
                label: 'Bìa sổ 3D (Màu 1)',
              },
              {
                key: 'coverSecondaryHex' as const,
                label: 'Bìa sổ 3D (Màu 2)',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="p-2 rounded-2xl bg-white/30 hover:bg-white/50 border border-black/20 flex items-center gap-2.5 cursor-pointer hover:border-purple-500 transition-colors"
              >
                <input
                  type="color"
                  value={unlimitedPalette[item.key]}
                  onChange={(e) =>
                    setUnlimitedPalette((prev) => ({
                      ...prev,
                      enabled: true,
                      [item.key]: e.target.value,
                    }))
                  }
                  className="w-8 h-8 rounded-lg border border-black/20 cursor-pointer shrink-0 bg-transparent"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-extrabold truncate">{item.label}</div>
                  <div className="text-[10px] font-mono-num opacity-80 uppercase">
                    {unlimitedPalette[item.key]}
                  </div>
                </div>
              </label>
            ))}
          </div>

          {/* Save Current Custom Palette & Saved List */}
          <div className="pt-2 border-t border-black/15 space-y-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={newPaletteName}
                onChange={(e) => setNewPaletteName(e.target.value)}
                placeholder="Đặt tên bảng màu của anh (VD: Tím Ngân Hà, Hồng Trà Sữa...)"
                maxLength={50}
                className="flex-1 h-9 px-3.5 rounded-full border border-black/25 bg-white/35 focus:bg-white/60 text-xs font-semibold focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleSaveCustomPalette}
                className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Lưu Vào Bộ Sưu Tập Màu</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {savedPalettes.map((pal) => (
                <div
                  key={pal.id}
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-white/45 border border-black/20 text-xs font-bold"
                >
                  <button
                    type="button"
                    onClick={() => handleApplySavedPalette(pal)}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="inline-flex items-center -space-x-1">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white"
                        style={{ backgroundColor: pal.config.shellBgHex }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white"
                        style={{ backgroundColor: pal.config.paperBgHex }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white"
                        style={{ backgroundColor: pal.config.accentHex }}
                      />
                    </span>
                    <span>{pal.name}</span>
                  </button>
                  {!pal.id.startsWith('preset-') && (
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedPalette(pal.id)}
                      className="w-5 h-5 rounded-full hover:bg-rose-100 text-rose-600 inline-flex items-center justify-center cursor-pointer"
                      title="Xóa bảng màu này"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: ĐỔI ẢNH NỀN NHẬT KÝ TỰ DO (FREE BACKGROUND SWITCHER)          */}
      {/* ==================================================================== */}
      {activeStudioTab === 'bg-collection' && (
        <div className="pt-3 border-t border-black/15 space-y-4 tbgm-permanent-black">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-display font-bold text-sm sm:text-base flex items-center gap-2">
                <ImageIcon className="w-4 h-4" style={{ color: accentHex }} />
                <span>Đổi Ảnh Nền Nhật Ký Tự Do (Cả Bên Ngoài &amp; Toàn Bộ Mục Nhỏ Bên Trong)</span>
              </h4>
              <p className="text-xs opacity-90 mt-0.5">
                Mặc định dùng Sweet Spot Cafe HD cho giao diện ngoài &amp; 6 ảnh Tiệm Bánh Pastel MAX HD cho toàn bộ mục nhỏ bên trong. Anh có thể chọn bất kỳ ảnh nào, tải ảnh từ máy hoặc dán link ảnh tự do!
              </p>
            </div>

            {/* Target selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'none', label: '✨ 6 Ảnh Pastel Mặc Định' },
                  { id: 'shell', label: 'Khung Sổ' },
                  { id: 'paper', label: 'Trang Giấy' },
                  { id: 'both', label: 'Toàn Bộ Bên Trong' },
                  { id: 'all', label: '🌟 Cả Ngoài & Trong' },
                ] as Array<{ id: DiaryBgTarget; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setBgConfig((prev) => ({ ...prev, target: opt.id }));
                    if (unlimitedPalette.colorOnlyMode) {
                      setUnlimitedPalette((prev) => ({ ...prev, colorOnlyMode: false }));
                    }
                    bakeryAudio.playChime(932.33);
                  }}
                  className={`h-8 px-3 rounded-full text-xs font-extrabold border cursor-pointer transition-all ${
                    bgConfig.target === opt.id
                      ? 'bg-purple-600 text-white border-purple-700 shadow-2xs'
                      : 'bg-white/90 text-black tbgm-permanent-black border-black/15 hover:bg-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Add new image from device or URL — flat without nested card */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={newBgName}
              onChange={(e) => setNewBgName(e.target.value)}
              placeholder="Tên ảnh nền (VD: Bầu trời đêm, Ảnh đôi với Char...)"
              maxLength={45}
              className="md:col-span-4 h-9 px-3 rounded-full border border-black/25 bg-white/35 focus:bg-white/60 text-xs font-semibold focus:outline-none"
            />
            <input
              type="url"
              value={newBgUrl}
              onChange={(e) => setNewBgUrl(e.target.value)}
              placeholder="Dán link URL ảnh nền (https://...)"
              className="md:col-span-4 h-9 px-3 rounded-full border border-black/25 bg-white/35 focus:bg-white/60 text-xs focus:outline-none"
            />
            <div className="md:col-span-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddBgByUrl}
                className="flex-1 h-9 px-3 rounded-full text-xs font-extrabold bg-purple-100 hover:bg-purple-200 border border-purple-300 inline-flex items-center justify-center gap-1 cursor-pointer tbgm-permanent-black"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Lưu Link Ảnh</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadBgFile}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploadingBg}
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 h-9 px-3 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingBg ? 'Đang tải...' : 'Tải Ảnh Từ Máy'}</span>
              </button>
            </div>
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {bgCollection.map((bg) => {
              const isSelected = bg.id === bgConfig.selectedBgId && bgConfig.target !== 'none';
              const isOuterSelected = (bgConfig.outerBgId || 'bg-sweet-spot-cafe') === bg.id;
              return (
                <div
                  key={bg.id}
                  onClick={() => {
                    setBgConfig((prev) => ({
                      ...prev,
                      selectedBgId: bg.id,
                      target: prev.target === 'none' ? 'both' : prev.target,
                    }));
                    if (unlimitedPalette.colorOnlyMode) {
                      setUnlimitedPalette((prev) => ({ ...prev, colorOnlyMode: false }));
                    }
                    bakeryAudio.playChime(987.77);
                    pushToast(`🖼️ Đã đổi ảnh nền nhật ký sang "${bg.name}"!`, 'sparkle');
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setBgConfig((prev) => ({
                        ...prev,
                        selectedBgId: bg.id,
                        target: prev.target === 'none' ? 'both' : prev.target,
                      }));
                    }
                  }}
                  className={`group relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                    isSelected ? 'ring-2 ring-purple-600 scale-[1.02] shadow-md' : 'opacity-95 hover:opacity-100'
                  }`}
                  style={{
                    borderColor: isSelected ? accentHex : shellBorderHex,
                  }}
                >
                  <div
                    className="h-24 w-full bg-cover bg-center relative"
                    style={{ backgroundImage: `url("${bg.imageUrl}")` }}
                  >
                    {isOuterSelected && (
                      <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/95 border border-purple-300 text-[9px] font-extrabold tbgm-permanent-black shadow-xs">
                        Nền Ngoài
                      </span>
                    )}
                  </div>
                  <div className="p-2 bg-white/60 space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-extrabold truncate">{bg.name}</span>
                      {bg.isCustom && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCustomBg(bg.id);
                          }}
                          className="w-5 h-5 rounded-full hover:bg-rose-100 text-rose-600 inline-flex items-center justify-center shrink-0 cursor-pointer"
                          title="Xóa ảnh này"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBgConfig((prev) => ({ ...prev, outerBgId: bg.id }));
                        bakeryAudio.playChime(1046.5);
                        pushToast(`🌟 Đã đặt "${bg.name}" làm ảnh nền chính bên ngoài Nhật Ký!`, 'sparkle');
                      }}
                      className={`w-full py-1 px-2 rounded-full text-[10px] font-extrabold border cursor-pointer transition-colors ${
                        isOuterSelected
                          ? 'bg-purple-600 text-white border-purple-700'
                          : 'bg-purple-50 hover:bg-purple-100 text-black border-purple-200'
                      }`}
                    >
                      {isOuterSelected ? '✓ Đang làm Nền Ngoài' : 'Đặt làm Nền Ngoài'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Opacity Sliders so diary artwork can be 0% pure raw HD */}
          {bgConfig.target !== 'none' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-black/15 text-xs">
              <label className="flex items-center justify-between gap-3 py-1">
                <span className="font-extrabold">
                  Lớp màu phủ Khung Sổ ({bgConfig.shellOverlayOpacity}%):
                </span>
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={bgConfig.shellOverlayOpacity}
                  onChange={(e) =>
                    setBgConfig((prev) => ({
                      ...prev,
                      shellOverlayOpacity: Number(e.target.value),
                    }))
                  }
                  className="w-28 accent-purple-600 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 py-1">
                <span className="font-extrabold">
                  Lớp màu phủ Trang Giấy ({bgConfig.paperOverlayOpacity}%):
                </span>
                <input
                  type="range"
                  min={0}
                  max={85}
                  value={bgConfig.paperOverlayOpacity}
                  onChange={(e) =>
                    setBgConfig((prev) => ({
                      ...prev,
                      paperOverlayOpacity: Number(e.target.value),
                    }))
                  }
                  className="w-28 accent-purple-600 cursor-pointer"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: KHO IDEA VIẾT NHẬT KÝ & HẸN GIỜ ĐỀ XUẤT Ý TƯỞNG               */}
      {/* ==================================================================== */}
      {activeStudioTab === 'idea-timer' && (
        <div className="pt-3 border-t border-black/15 space-y-4 tbgm-permanent-black">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h4 className="font-display font-bold text-sm sm:text-base flex items-center gap-2">
                <Lightbulb className="w-4 h-4" style={{ color: accentHex }} />
                <span>Kho Idea Viết Nhật Ký Của Anh ({ideas.length})</span>
              </h4>
              <p className="text-xs opacity-75 mt-0.5">
                Nơi anh nhét mọi ý tưởng viết nhật ký vào kho và bật hẹn giờ để hệ thống tự động bốc ngẫu nhiên đề xuất idea cho anh.
              </p>
            </div>

            {/* Timer Interval Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-xs font-extrabold">
                <Clock className="w-3.5 h-3.5 text-amber-700" />
                <span>Hẹn giờ đề xuất:</span>
                <select
                  value={timerIntervalSec}
                  onChange={(e) => {
                    const sec = Number(e.target.value);
                    setTimerIntervalSec(sec);
                    setIsTimerPaused(false);
                    if (sec > 0) {
                      bakeryAudio.playSparkleMagicChime();
                      pushToast(
                        `⏱️ Đã bật hẹn giờ tự động đề xuất Idea viết nhật ký!`,
                        'sparkle'
                      );
                    }
                  }}
                  className="bg-transparent font-extrabold focus:outline-none cursor-pointer"
                >
                  {TIMER_INTERVAL_OPTIONS.map((opt) => (
                    <option key={opt.seconds} value={opt.seconds}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {timerIntervalSec > 0 && (
                <button
                  type="button"
                  onClick={() => setIsTimerPaused((v) => !v)}
                  className="h-8 px-3 rounded-full bg-white border border-black/15 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                >
                  {isTimerPaused ? (
                    <>
                      <Play className="w-3 h-3 text-emerald-600" />
                      <span>Tiếp tục ({formatCountdown(countdownSec)})</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3 text-amber-600" />
                      <span>Đếm ngược: {formatCountdown(countdownSec)}</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => pickNextIdea(true)}
                className="h-8 px-3.5 rounded-full bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <RefreshCw className="w-3 h-3" />
                <span>🎲 Đề Xuất Idea Ngay</span>
              </button>
            </div>
          </div>

          {/* Spotlight Suggested Idea — open layout without nested box */}
          {spotlightIdea && (
            <div className="pt-3 border-t border-black/15 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-200 text-[11px] font-extrabold">
                  <Sparkles className="w-3 h-3 text-purple-700" />
                  <span>IDEA ĐANG ĐƯỢC ĐỀ XUẤT CHO ANH</span>
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/90 border border-black/10">
                  {spotlightIdea.category}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold leading-relaxed">
                “{spotlightIdea.text}”
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onApplyIdeaToForm(spotlightIdea.text, spotlightIdea.characterId);
                    bakeryAudio.playChime(987.77);
                  }}
                  className="h-8 px-3.5 rounded-full bg-white hover:bg-purple-50 border border-purple-400 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>✍️ Đưa Idea Vào Khung Viết</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAiSeedIdea(spotlightIdea.text);
                    setActiveStudioTab('ai-writer');
                    void handleGenerateDiaryWithAi(
                      spotlightIdea.text,
                      spotlightIdea.characterId
                    );
                  }}
                  className="h-8 px-3.5 rounded-full bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>🪄 Nhờ AI Viết Nhật Ký Từ Idea Này</span>
                </button>
              </div>
            </div>
          )}

          {/* Form for Owner to stuff their own writing ideas into the vault — flat without nested box */}
          <form onSubmit={handleAddIdea} className="pt-3 border-t border-black/15 space-y-2.5">
            <div className="text-xs font-extrabold">
              ➕ Nhét Idea viết nhật ký mới của anh vào kho:
            </div>
            <textarea
              value={newIdeaText}
              onChange={(e) => setNewIdeaText(e.target.value)}
              rows={2}
              placeholder="Nhập bất kỳ ý tưởng, bối cảnh hẹn hò, cốt truyện kinh dị ma ám hoặc kỷ niệm anh muốn lưu để viết dần..."
              className="w-full rounded-xl border border-black/25 bg-white/35 focus:bg-white/60 px-3 py-2 text-xs leading-relaxed focus:outline-none focus:border-purple-500"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={newIdeaCategory}
                  onChange={(e) => setNewIdeaCategory(e.target.value)}
                  className="h-8 px-3 rounded-full border border-black/25 bg-white/35 text-xs font-bold"
                >
                  {IDEA_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <select
                  value={newIdeaCharId}
                  onChange={(e) => setNewIdeaCharId(e.target.value)}
                  className="h-8 px-3 rounded-full border border-black/25 bg-white/35 text-xs font-bold max-w-[190px] truncate"
                >
                  <option value="">Mọi nhân vật / Chung</option>
                  {characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name.length > 20 ? `${c.name.slice(0, 20)}…` : c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="h-8 px-4 rounded-full bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Cất Idea Vào Kho</span>
              </button>
            </div>
          </form>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-black/15">
            <button
              type="button"
              onClick={() => setIdeaFilterCategory('all')}
              className={`h-7 px-3 rounded-full text-[11px] font-extrabold cursor-pointer border transition-colors ${
                ideaFilterCategory === 'all'
                  ? 'bg-purple-200 border-purple-400'
                  : 'bg-white/70 border-black/15 hover:bg-purple-50'
              }`}
            >
              🌟 Tất cả ({ideas.length})
            </button>
            {IDEA_CATEGORIES.map((cat) => {
              const count = ideas.filter((it) => it.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setIdeaFilterCategory(cat)}
                  className={`h-7 px-3 rounded-full text-[11px] font-extrabold cursor-pointer border transition-colors ${
                    ideaFilterCategory === cat
                      ? 'bg-purple-200 border-purple-400'
                      : 'bg-white/70 border-black/15 hover:bg-purple-50'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {/* List of Owner's Saved Ideas — clean divider rows without nested boxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1 pt-2 border-t border-black/15">
            {ideas
              .filter((item) => ideaFilterCategory === 'all' || item.category === ideaFilterCategory)
              .map((item) => {
              const linkedChar = item.characterId
                ? characters.find((c) => c.id === item.characterId)
                : null;
              return (
                <div
                  key={item.id}
                  className="py-2.5 border-b border-black/15 flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-[10px] font-extrabold">
                        {item.category}
                      </span>
                      {linkedChar && (
                        <span className="text-[10px] font-bold opacity-75 truncate">
                          Char: {linkedChar.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed">{item.text}</p>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-black/10">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onApplyIdeaToForm(item.text, item.characterId)}
                        className="px-2.5 py-1 rounded-full bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[11px] font-extrabold cursor-pointer"
                      >
                        ✍️ Dùng viết
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAiSeedIdea(item.text);
                          setActiveStudioTab('ai-writer');
                          void handleGenerateDiaryWithAi(item.text, item.characterId);
                        }}
                        className="px-2.5 py-1 rounded-full bg-pink-50 hover:bg-pink-100 border border-pink-200 text-[11px] font-extrabold cursor-pointer"
                      >
                        🪄 AI viết
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteIdea(item.id)}
                      className="w-6 h-6 rounded-full hover:bg-rose-100 text-rose-600 inline-flex items-center justify-center cursor-pointer"
                      title="Xóa idea này"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: TRỢ LÝ AI VIẾT NHẬT KÝ (AI DIARY CO-WRITER)                   */}
      {/* ==================================================================== */}
      {activeStudioTab === 'ai-writer' && (
        <div className="pt-3 border-t border-black/15 space-y-4 tbgm-permanent-black">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-display font-bold text-sm sm:text-base flex items-center gap-2">
                <Wand2 className="w-4 h-4" style={{ color: accentHex }} />
                <span>Trợ Lý Bút Phép AI Viết Nhật Ký (Văn Phong Tiểu Thuyết Chi Tiết &amp; Hoa Mỹ)</span>
              </h4>
              <p className="text-xs opacity-75 mt-0.5">
                AI đọc sâu hồ sơ nhân vật ({selectedChar ? selectedChar.name : 'Ghi chú Chủ Tiệm'}) và ý tưởng của anh để chấp bút trang nhật ký văn học 3–4 đoạn dài, trau chuốt, hoa mỹ và cuốn hút kèm câu thoại đáng nhớ.
              </p>
            </div>
          </div>

          {/* Choose AI Writing Mode */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: 'sweet-memory',
                  label: '💜 Kỷ niệm ngọt ngào & hoa mỹ',
                },
                {
                  id: 'expand-idea',
                  label: '💡 Triển khai chi tiết từ Idea của anh',
                },
                {
                  id: 'char-perspective',
                  label: '💌 Lưu bút từ góc nhìn của Char gửi anh',
                },
                {
                  id: 'late-night-confession',
                  label: '🌙 Tâm sự đêm khuya sâu lắng',
                },
                {
                  id: 'gothic-mystery',
                  label: '🕯️ Hồi ký Gothic / Bí ẩn ma mị',
                },
                {
                  id: 'continue-draft',
                  label: '✍️ Viết tiếp & nâng tầm hoa mỹ bản nháp',
                },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setAiStyle(mode.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition-all ${
                  aiStyle === mode.id
                    ? 'bg-purple-600 text-white border-purple-700 shadow-2xs'
                    : 'bg-white text-black tbgm-permanent-black border-black/15 hover:bg-purple-50'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {/* Seed Idea Input + Quick Pick from Idea Bank */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-extrabold">
                Ý tưởng / Bối cảnh muốn AI đưa vào trang nhật ký (Tùy chọn):
              </label>
              {ideas.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const picked =
                      ideas[Math.floor(Math.random() * ideas.length)] || ideas[0];
                    setAiSeedIdea(picked.text);
                    bakeryAudio.playChime(932.33);
                  }}
                  className="text-[11px] font-extrabold text-purple-700 underline cursor-pointer"
                >
                  🎲 Lấy ngẫu nhiên 1 Idea từ kho của anh
                </button>
              )}
            </div>

            <textarea
              value={aiSeedIdea}
              onChange={(e) => setAiSeedIdea(e.target.value)}
              rows={2}
              placeholder="VD: Buổi tối cùng nhân vật nướng bánh dâu tây, nhân vật lén quệt kem lên má anh rồi cười..."
              className="w-full rounded-2xl border border-black/25 bg-white/35 focus:bg-white/60 px-3.5 py-2 text-xs leading-relaxed focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isAiGenerating}
              onClick={() => void handleGenerateDiaryWithAi()}
              className="h-10 px-5 rounded-full bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
            >
              {isAiGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Bút phép AI đang dệt trang nhật ký...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>🪄 AI Viết Trang Nhật Ký Ngay</span>
                </>
              )}
            </button>
          </div>

          {/* AI Generated Output Preview — clean open typography without nested boxes */}
          {aiGeneratedResult && (
            <div className="pt-3 border-t border-black/15 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-200 text-[11px] font-extrabold">
                  <Sparkles className="w-3 h-3 text-purple-700" />
                  <span>BẢN THẢO AI VỪA DỆT CHO ANH</span>
                </span>
                <span className="text-xs font-extrabold">{aiGeneratedResult.title}</span>
              </div>

              <p className="text-xs sm:text-sm font-semibold leading-relaxed whitespace-pre-line">
                {aiGeneratedResult.content}
              </p>

              {aiGeneratedResult.chatQuote && (
                <div className="pl-3 border-l-2 border-pink-500 text-xs italic font-semibold">
                  <strong className="not-italic">💬 Câu thoại đáng nhớ:</strong> “
                  {aiGeneratedResult.chatQuote}”
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onApplyAiDraftToForm({ ...aiGeneratedResult, saveImmediately: false })}
                  className="h-9 px-4 rounded-full bg-white hover:bg-purple-50 border-2 border-purple-500 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>✨ Điền Vào Trang Giấy Đang Viết</span>
                </button>
                <button
                  type="button"
                  onClick={() => onApplyAiDraftToForm({ ...aiGeneratedResult, saveImmediately: true })}
                  className="h-9 px-4 rounded-full bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>📖 Cất Luôn Vào Nhật Ký Chủ Tiệm</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
