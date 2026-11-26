import React from 'react';
import { useCurrencyVisuals } from '../context/CurrencyVisualContext';
import type { CandyTier, EntertainmentState, KonpeitoTier, StarTier } from '../types';

export const DREAM_TIERS: KonpeitoTier[] = [
  'F',
  'F+',
  'E',
  'E+',
  'D',
  'D+',
  'C',
  'C+',
  'B',
  'B+',
  'A',
  'A+',
  'S',
  'S+',
  'SS',
  'SS+',
  'SSS',
  'UR',
];

export const KONPEITO_TIER_IMAGES: Record<KonpeitoTier, string> = {
  F: '/assets/aistudio/file_00000000ce008207a2921adfb3bb312c_daa8e73e.png',
  'F+': '/assets/aistudio/file_000000004dc48207864ace4d57a3b865_9b57566c.png',
  E: '/assets/aistudio/file_000000009f6c8207863b016090c38790_9023fc83.png',
  'E+': '/assets/aistudio/file_0000000008808207a3d6f51ad9082bbf_154b6718.png',
  D: '/assets/aistudio/file_00000000e424820794027f9ec37a414b_b3377f99.png',
  'D+': '/assets/aistudio/file_0000000026008207b7394496bef0e98d_2b7c1445.png',
  C: '/assets/aistudio/file_000000008ae48207a49ac27105190f01_30c89796.png',
  'C+': '/assets/aistudio/file_000000002ab48207b88601d252b42fc8_c95a7e16.png',
  B: '/assets/aistudio/file_0000000073e48207a553b39d49378b3e_a7eb0f40.png',
  'B+': '/assets/aistudio/file_00000000c32482079e1f339754645fb1_6fb20381.png',
  A: '/assets/aistudio/file_000000002e3482079570c113083b5d03_bf7c68d0.png',
  'A+': '/assets/aistudio/file_000000003420820784fb3f622249fea7_dc0370ed.png',
  S: '/assets/aistudio/file_00000000272882078c1a9e32d59b8c2c_2b4de09d.png',
  'S+': '/assets/aistudio/file_00000000d1e0820784c15bd21614f9b5_d3581afe.png',
  SS: '/assets/aistudio/file_0000000076788207b8dd63c0ad312796_525494eb.png',
  'SS+': '/assets/aistudio/file_0000000037d88207a00ef9f80062d589_b618365d.png',
  SSS: '/assets/aistudio/file_0000000063a482079e19274d92ea0a0c_1ef746a0.png',
  UR: '/assets/aistudio/file_0000000078008207990a20b1fe38dccc_20ae92a2.png',
};

export interface KonpeitoTierMeta {
  tier: KonpeitoTier;
  shortLabel: string;
  colorName: string;
  title: string;
  subtitle: string;
  defaultHex: string;
  baseHue: number;
  badgeClass: string;
  cardBorderClass: string;
  textClass: string;
  swatch: string;
}

export const KONPEITO_TIER_META: Record<KonpeitoTier, KonpeitoTierMeta> = {
  F: {
    tier: 'F',
    shortLabel: 'Rank F',
    colorName: 'Bạc Bạch Kim',
    title: 'Dream Rank F · Thư Niêm Phong Bạc Bạch Kim',
    subtitle: 'Tiền tệ Dream khởi đầu nhận từ các hoạt động, nhiệm vụ & nâng cấp dần lên các bậc cao.',
    defaultHex: '#94a3b8',
    baseHue: 215,
    badgeClass:
      'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-900/70 dark:text-slate-200 dark:border-slate-700',
    cardBorderClass: 'border-slate-300 dark:border-slate-700',
    textClass: 'text-slate-600 dark:text-slate-300',
    swatch: '#94a3b8',
  },
  'F+': {
    tier: 'F+',
    shortLabel: 'Rank F+',
    colorName: 'Đồng Ánh Kim',
    title: 'Dream Rank F+ · Thư Niêm Phong Đồng Ánh Kim',
    subtitle: 'Dream bậc F+ (10 Rank F = 1 Rank F+), ánh đồng sô-cô-la cổ điển ấm áp.',
    defaultHex: '#a65a2e',
    baseHue: 22,
    badgeClass:
      'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700',
    cardBorderClass: 'border-amber-300 dark:border-amber-700',
    textClass: 'text-amber-700 dark:text-amber-300',
    swatch: '#a65a2e',
  },
  E: {
    tier: 'E',
    shortLabel: 'Rank E',
    colorName: 'Xanh Bạc Hà Pha Lê',
    title: 'Dream Rank E · Thư Niêm Phong Xanh Bạc Hà Pha Lê',
    subtitle: 'Dream bậc E (10 Rank F+ = 1 Rank E), tỏa sáng sắc ngọc bạc hà trong trẻo.',
    defaultHex: '#14d8c4',
    baseHue: 174,
    badgeClass:
      'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-700',
    cardBorderClass: 'border-teal-300 dark:border-teal-700',
    textClass: 'text-teal-600 dark:text-teal-300',
    swatch: '#14d8c4',
  },
  'E+': {
    tier: 'E+',
    shortLabel: 'Rank E+',
    colorName: 'Hồng Ngọc Phấn',
    title: 'Dream Rank E+ · Thư Niêm Phong Hồng Ngọc Phấn',
    subtitle: 'Dream bậc E+ (10 Rank E = 1 Rank E+), dịu dàng với sắc hồng phấn ngọc ngà.',
    defaultHex: '#ec4899',
    baseHue: 330,
    badgeClass:
      'bg-pink-100 text-pink-800 border-pink-300 dark:bg-pink-950/60 dark:text-pink-200 dark:border-pink-700',
    cardBorderClass: 'border-pink-300 dark:border-pink-700',
    textClass: 'text-pink-600 dark:text-pink-300',
    swatch: '#ec4899',
  },
  D: {
    tier: 'D',
    shortLabel: 'Rank D',
    colorName: 'Hồng Dâu Ruby',
    title: 'Dream Rank D · Thư Niêm Phong Hồng Dâu Ruby',
    subtitle: 'Dream bậc D (10 Rank E+ = 1 Rank D), rực rỡ sắc dâu đỏ ngọt ngào.',
    defaultHex: '#f01e68',
    baseHue: 339,
    badgeClass:
      'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700',
    cardBorderClass: 'border-rose-300 dark:border-rose-700',
    textClass: 'text-rose-600 dark:text-rose-300',
    swatch: '#f01e68',
  },
  'D+': {
    tier: 'D+',
    shortLabel: 'Rank D+',
    colorName: 'Đỏ Ruby Pha Lê',
    title: 'Dream Rank D+ · Thư Niêm Phong Đỏ Ruby Pha Lê',
    subtitle: 'Dream bậc D+ (10 Rank D = 1 Rank D+), niêm phong đỏ ruby lấp lánh quý phái.',
    defaultHex: '#c8102e',
    baseHue: 350,
    badgeClass:
      'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/60 dark:text-red-200 dark:border-red-700',
    cardBorderClass: 'border-red-300 dark:border-red-700',
    textClass: 'text-red-600 dark:text-red-300',
    swatch: '#c8102e',
  },
  C: {
    tier: 'C',
    shortLabel: 'Rank C',
    colorName: 'Lam Thiên Thanh',
    title: 'Dream Rank C · Thư Niêm Phong Lam Thiên Thanh',
    subtitle: 'Dream bậc C (10 Rank D+ = 1 Rank C), thanh khiết sắc lam trời pha lê.',
    defaultHex: '#3b82f6',
    baseHue: 217,
    badgeClass:
      'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-700',
    cardBorderClass: 'border-blue-300 dark:border-blue-700',
    textClass: 'text-blue-600 dark:text-blue-300',
    swatch: '#3b82f6',
  },
  'C+': {
    tier: 'C+',
    shortLabel: 'Rank C+',
    colorName: 'Cam Vàng Ánh Dương',
    title: 'Dream Rank C+ · Thư Niêm Phong Cam Vàng Ánh Dương',
    subtitle: 'Dream bậc C+ (10 Rank C = 1 Rank C+), rạng rỡ sắc cam vàng hổ phách.',
    defaultHex: '#fb923c',
    baseHue: 27,
    badgeClass:
      'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-700',
    cardBorderClass: 'border-orange-300 dark:border-orange-700',
    textClass: 'text-orange-600 dark:text-orange-300',
    swatch: '#fb923c',
  },
  B: {
    tier: 'B',
    shortLabel: 'Rank B',
    colorName: 'Vàng Hoàng Kim',
    title: 'Dream Rank B · Thư Niêm Phong Vàng Hoàng Kim',
    subtitle: 'Dream bậc B (10 Rank C+ = 1 Rank B), dát vàng hoàng kim chói lọi.',
    defaultHex: '#f5a600',
    baseHue: 41,
    badgeClass:
      'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-950/60 dark:text-yellow-200 dark:border-yellow-700',
    cardBorderClass: 'border-yellow-300 dark:border-yellow-700',
    textClass: 'text-yellow-600 dark:text-yellow-300',
    swatch: '#f5a600',
  },
  'B+': {
    tier: 'B+',
    shortLabel: 'Rank B+',
    colorName: 'Lam Tím Ngân Hà',
    title: 'Dream Rank B+ · Thư Niêm Phong Lam Tím Ngân Hà',
    subtitle: 'Dream bậc B+ (10 Rank B = 1 Rank B+), dải ngân hà xanh tím huyền ảo.',
    defaultHex: '#6d5dfc',
    baseHue: 246,
    badgeClass:
      'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-700',
    cardBorderClass: 'border-indigo-300 dark:border-indigo-700',
    textClass: 'text-indigo-600 dark:text-indigo-300',
    swatch: '#6d5dfc',
  },
  A: {
    tier: 'A',
    shortLabel: 'Rank A',
    colorName: 'Hắc Lục Bảo Vương Miện',
    title: 'Dream Rank A · Thư Hắc Lục Bảo Vương Miện',
    subtitle: 'Dream Hoàng Gia bậc A (10 Rank B+ = 1 Rank A), chuẩn thanh toán gốc tại Candy Store.',
    defaultHex: '#10d968',
    baseHue: 146,
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700',
    cardBorderClass: 'border-emerald-300 dark:border-emerald-700',
    textClass: 'text-emerald-600 dark:text-emerald-300',
    swatch: '#10d968',
  },
  'A+': {
    tier: 'A+',
    shortLabel: 'Rank A+',
    colorName: 'Hắc Lam Sapphire',
    title: 'Dream Rank A+ · Thư Hắc Lam Sapphire Vương Miện',
    subtitle: 'Dream Hoàng Gia bậc A+ (10 Rank A = 1 Rank A+), ấn vương miện lam sapphire huyền bí.',
    defaultHex: '#1d6bff',
    baseHue: 219,
    badgeClass:
      'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-700',
    cardBorderClass: 'border-blue-300 dark:border-blue-700',
    textClass: 'text-blue-600 dark:text-blue-300',
    swatch: '#1d6bff',
  },
  S: {
    tier: 'S',
    shortLabel: 'Rank S',
    colorName: 'Hắc Hồng Vương Miện',
    title: 'Dream Rank S · Thư Hắc Hồng Vương Miện',
    subtitle: 'Dream cao cấp bậc S (10 Rank A+ = 1 Rank S), ấn vương miện hắc hồng neon nổi bật.',
    defaultHex: '#ff1e8a',
    baseHue: 331,
    badgeClass:
      'bg-pink-100 text-pink-800 border-pink-300 dark:bg-pink-950/60 dark:text-pink-200 dark:border-pink-700',
    cardBorderClass: 'border-pink-300 dark:border-pink-700',
    textClass: 'text-pink-600 dark:text-pink-300',
    swatch: '#ff1e8a',
  },
  'S+': {
    tier: 'S+',
    shortLabel: 'Rank S+',
    colorName: 'Hắc Huyết Vương Miện',
    title: 'Dream Rank S+ · Thư Hắc Huyết Vương Miện',
    subtitle: 'Dream thượng hạng bậc S+ (10 Rank S = 1 Rank S+), sắc đỏ huyết hoàng gia quyền lực.',
    defaultHex: '#e11d38',
    baseHue: 352,
    badgeClass:
      'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/60 dark:text-red-200 dark:border-red-700',
    cardBorderClass: 'border-red-300 dark:border-red-700',
    textClass: 'text-red-600 dark:text-red-300',
    swatch: '#e11d38',
  },
  SS: {
    tier: 'SS',
    shortLabel: 'Rank SS',
    colorName: 'Hắc Hồng Ánh Kim',
    title: 'Dream Rank SS · Thư Hắc Hồng Ánh Kim Vương Miện',
    subtitle: 'Dream siêu hiếm bậc SS (10 Rank S+ = 1 Rank SS), viền vàng hồng ngọc xa hoa.',
    defaultHex: '#f43f8e',
    baseHue: 334,
    badgeClass:
      'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300 dark:bg-fuchsia-950/60 dark:text-fuchsia-200 dark:border-fuchsia-700',
    cardBorderClass: 'border-fuchsia-300 dark:border-fuchsia-700',
    textClass: 'text-fuchsia-600 dark:text-fuchsia-300',
    swatch: '#f43f8e',
  },
  'SS+': {
    tier: 'SS+',
    shortLabel: 'Rank SS+',
    colorName: 'Hắc Đỏ Rượu Vang',
    title: 'Dream Rank SS+ · Thư Hắc Đỏ Rượu Vang Hoàng Gia',
    subtitle: 'Dream cực phẩm bậc SS+ (10 Rank SS = 1 Rank SS+), nhung đỏ rượu vang viền vàng hồng.',
    defaultHex: '#9f1239',
    baseHue: 343,
    badgeClass:
      'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700',
    cardBorderClass: 'border-rose-300 dark:border-rose-700',
    textClass: 'text-rose-700 dark:text-rose-300',
    swatch: '#9f1239',
  },
  SSS: {
    tier: 'SSS',
    shortLabel: 'Rank SSS',
    colorName: 'Hắc Hoàng Kim Vương Miện',
    title: 'Dream Rank SSS · Thư Hắc Hoàng Kim Vương Miện Tối Thượng',
    subtitle: 'Đỉnh cao bậc SSS (10 Rank SS+ = 1 Rank SSS), thư hắc kim vương miện huyền thoại.',
    defaultHex: '#f59e0b',
    baseHue: 38,
    badgeClass:
      'bg-amber-100 text-amber-900 border-amber-400 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-600',
    cardBorderClass: 'border-amber-400 dark:border-amber-600',
    textClass: 'text-amber-600 dark:text-amber-300',
    swatch: '#f59e0b',
  },
  UR: {
    tier: 'UR',
    shortLabel: 'Rank UR',
    colorName: 'Hắc Tử Huyết Vương Miện',
    title: 'Dream Rank UR · Thư Hắc Tử Huyết Vương Miện Cực Phẩm',
    subtitle: 'Đỉnh cao tối thượng bậc UR (10 Rank SSS = 1 Rank UR), thư hắc tím đỏ vương miện huyền thoại.',
    defaultHex: '#c026d3',
    baseHue: 292,
    badgeClass:
      'bg-fuchsia-100 text-fuchsia-950 border-fuchsia-400 dark:bg-fuchsia-950/70 dark:text-fuchsia-200 dark:border-fuchsia-600',
    cardBorderClass: 'border-fuchsia-400 dark:border-fuchsia-600',
    textClass: 'text-fuchsia-600 dark:text-fuchsia-300',
    swatch: '#c026d3',
  },
};

export const DEFAULT_DREAM_BALANCES: Record<KonpeitoTier, number> = {
  F: 120000000,
  'F+': 95000000,
  E: 85000000,
  'E+': 75000000,
  D: 65000000,
  'D+': 55000000,
  C: 50000000,
  'C+': 45000000,
  B: 40000000,
  'B+': 35000000,
  A: 350000000,
  'A+': 60000000,
  S: 55000000,
  'S+': 45000000,
  SS: 30000000,
  'SS+': 23500000,
  SSS: 16500000,
  UR: 13500000,
};

export function getDreamTierBalance(
  tier: KonpeitoTier,
  entertainment: Pick<EntertainmentState, 'dreamBalances' | 'coins' | 'konpeitoS' | 'konpeitoSPlus'>
): number {
  const custom = entertainment.dreamBalances?.[tier];
  if (typeof custom === 'number' && Number.isFinite(custom)) {
    return custom;
  }
  if (tier === 'A' && typeof entertainment.coins === 'number' && Number.isFinite(entertainment.coins)) {
    return entertainment.coins;
  }
  if (
    tier === 'S' &&
    typeof entertainment.konpeitoS === 'number' &&
    Number.isFinite(entertainment.konpeitoS)
  ) {
    return entertainment.konpeitoS;
  }
  if (
    tier === 'S+' &&
    typeof entertainment.konpeitoSPlus === 'number' &&
    Number.isFinite(entertainment.konpeitoSPlus)
  ) {
    return entertainment.konpeitoSPlus;
  }
  return DEFAULT_DREAM_BALANCES[tier];
}

export function getTotalDreamCount(
  entertainment: Pick<EntertainmentState, 'dreamBalances' | 'coins' | 'konpeitoS' | 'konpeitoSPlus'>
): number {
  return DREAM_TIERS.reduce((sum, t) => sum + getDreamTierBalance(t, entertainment), 0);
}

export function mergeDreamDrops(
  prevBalances: Partial<Record<KonpeitoTier, number>> | undefined,
  prevCoins: number | undefined,
  prevS: number | undefined,
  prevSPlus: number | undefined,
  drops: Partial<Record<KonpeitoTier, number>>
): Record<KonpeitoTier, number> {
  const next = { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>;
  for (const tier of DREAM_TIERS) {
    const base = getDreamTierBalance(tier, {
      dreamBalances: prevBalances,
      coins: typeof prevCoins === 'number' ? prevCoins : DEFAULT_DREAM_BALANCES.A,
      konpeitoS: prevS,
      konpeitoSPlus: prevSPlus,
    });
    next[tier] = Math.max(0, base + (drops[tier] || 0));
  }
  return next;
}

export function normalizeHexColor(input?: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return null;
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const norm = normalizeHexColor(hex) || '#9333ea';
  const r = parseInt(norm.slice(1, 3), 16) / 255;
  const g = parseInt(norm.slice(3, 5), 16) / 255;
  const b = parseInt(norm.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function getColorNameFromHex(hex: string, tier?: KonpeitoTier): string {
  const norm = normalizeHexColor(hex) || '#9333ea';
  if (tier && norm === KONPEITO_TIER_META[tier].defaultHex.toLowerCase()) {
    return KONPEITO_TIER_META[tier].colorName;
  }

  const { h, s, l } = hexToHsl(norm);

  if (l >= 93) return 'Trắng Tuyết Sương';
  if (l <= 14) return 'Đen Huyền Tinh Tú';
  if (s < 14) {
    if (l >= 72) return 'Bạc Ánh Trăng';
    if (l >= 42) return 'Xám Khói Ngọc';
    return 'Xám Than Hoàng Hôn';
  }

  let baseName = 'Cầu Vồng';
  if (h < 12 || h >= 348) {
    baseName = l >= 68 ? 'Đỏ San Hô Phấn' : l <= 36 ? 'Đỏ Rượu Vang' : 'Đỏ Ruby';
  } else if (h < 28) {
    baseName = l >= 68 ? 'Cam Đào Sữa' : 'Cam Hoàng Hôn';
  } else if (h < 44) {
    baseName = l >= 68 ? 'Vàng Mơ Kem' : 'Vàng Hổ Phách';
  } else if (h < 62) {
    baseName = l >= 68 ? 'Vàng Chanh Nhạt' : 'Vàng Ánh Kim';
  } else if (h < 90) {
    baseName = l >= 68 ? 'Xanh Cốm Non' : 'Xanh Chanh Tươi';
  } else if (h < 145) {
    baseName = l >= 68 ? 'Xanh Lá Mùa Xuân' : l <= 34 ? 'Xanh Rừng Sâu' : 'Xanh Ngọc Lục Bảo';
  } else if (h < 176) {
    baseName = l >= 68 ? 'Xanh Bạc Hà Phấn' : 'Xanh Ngọc Bích';
  } else if (h < 200) {
    baseName = l >= 68 ? 'Xanh Băng Pha Lê' : 'Xanh Lam Ngọc';
  } else if (h < 226) {
    baseName = l >= 68 ? 'Xanh Thiên Thanh' : 'Xanh Đại Dương';
  } else if (h < 252) {
    baseName = l >= 68 ? 'Xanh Bầu Trời Đêm' : 'Xanh Chàm Thiên Hà';
  } else if (h < 278) {
    baseName = l >= 68 ? 'Tím Lavender Phấn' : 'Tím Hoàng Gia';
  } else if (h < 306) {
    baseName = l >= 68 ? 'Tím Tử Đinh Hương' : 'Tím Hoa Lan';
  } else if (h < 326) {
    baseName = l >= 68 ? 'Hồng Tím Phấn' : 'Tím Hồng Cực Quang';
  } else {
    baseName = l >= 70 ? 'Hồng Anh Đào' : l <= 36 ? 'Hồng Mận Chín' : 'Hồng Ngọc Phấn';
  }

  return baseName;
}

export function getDreamTierCustomHex(
  tier: KonpeitoTier,
  tierColors?: Partial<Record<KonpeitoTier, string>>
): string {
  const raw = tierColors?.[tier];
  const hex = normalizeHexColor(raw);
  if (hex) return hex;
  return KONPEITO_TIER_META[tier].defaultHex;
}

export function getDreamTierDisplayInfo(
  tier: KonpeitoTier,
  entertainment: Pick<EntertainmentState, 'konpeitoTierColors' | 'customDreamNames'>
): {
  hex: string;
  colorName: string;
  displayName: string;
  fullTitle: string;
  isCustomNamed: boolean;
} {
  const meta = KONPEITO_TIER_META[tier];
  const hex = getDreamTierCustomHex(tier, entertainment.konpeitoTierColors);
  const colorName = getColorNameFromHex(hex, tier);
  const manualName = entertainment.customDreamNames?.[tier]?.trim();
  const displayName = manualName || `Dream ${colorName}`;
  const fullTitle = manualName
    ? `${manualName} · ${meta.shortLabel} (${colorName})`
    : `Dream ${meta.shortLabel} · Thư Niêm Phong ${colorName}`;

  return {
    hex,
    colorName,
    displayName,
    fullTitle,
    isCustomNamed: Boolean(manualName),
  };
}

export function computeDreamColorFilter(tier: KonpeitoTier, customHex: string): string {
  const meta = KONPEITO_TIER_META[tier];
  const norm = normalizeHexColor(customHex);
  if (!norm || norm === meta.defaultHex.toLowerCase()) {
    return 'none';
  }
  const { h, s, l } = hexToHsl(norm);
  const hueDelta = ((h - meta.baseHue) % 360 + 360) % 360;
  const satScale = s < 15 ? 0.15 : Math.max(0.65, Math.min(1.65, s / 72));
  const brightScale = Math.max(0.72, Math.min(1.28, 0.72 + (l / 100) * 0.56));
  return `hue-rotate(${hueDelta}deg) saturate(${satScale.toFixed(2)}) brightness(${brightScale.toFixed(2)})`;
}

interface KonpeitoIconProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  tier?: KonpeitoTier;
  customHex?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<KonpeitoIconProps['size']>, string> = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-6 h-6',
  lg: 'w-9 h-9',
  xl: 'w-12 h-12',
  '2xl': 'w-20 h-20',
};

export const KonpeitoIcon: React.FC<KonpeitoIconProps> = React.memo(({
  size = 'sm',
  tier,
  customHex,
  className = '',
}) => {
  const visuals = useCurrencyVisuals();
  const resolvedTier: KonpeitoTier = tier || visuals.activeKonpeitoTier || 'A';
  const meta = KONPEITO_TIER_META[resolvedTier] || KONPEITO_TIER_META.A;
  const src = KONPEITO_TIER_IMAGES[resolvedTier] || KONPEITO_TIER_IMAGES.A;
  const info = getDreamTierDisplayInfo(resolvedTier, visuals);
  const activeHex = normalizeHexColor(customHex) || info.hex;
  const filter = computeDreamColorFilter(resolvedTier, activeHex);

  return (
    <img
      src={src}
      alt={info.displayName}
      title={`${info.displayName} (${meta.shortLabel} · ${activeHex.toUpperCase()})`}
      className={`inline-block align-middle shrink-0 object-contain select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        filter: filter === 'none' ? undefined : filter,
      }}
      loading="lazy"
      decoding="async"
    />
  );
});

export const KonpeitoText: React.FC<{
  text: string;
  size?: 'xs' | 'sm';
  tier?: KonpeitoTier;
}> = React.memo(({ text, size = 'xs', tier }) => {
  if (!text.includes('🍬')) {
    return <>{text}</>;
  }
  const parts = text.split('🍬');
  return (
    <>
      {parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <KonpeitoIcon size={size} tier={tier} className="mx-0.5 -mt-0.5" />
          )}
        </React.Fragment>
      ))}
    </>
  );
});

export const SECONDARY_HEART_IMAGE =
  '/assets/aistudio/candy_heart_transparent.png';

export const CANDY_TIERS: CandyTier[] = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'S+'];

export interface CandyTierMeta {
  tier: CandyTier;
  shortLabel: string;
  colorName: string;
  defaultHex: string;
  subtitle: string;
}

export const CANDY_TIER_META: Record<CandyTier, CandyTierMeta> = {
  F: {
    tier: 'F',
    shortLabel: 'Rank F',
    colorName: 'Xanh Băng Pastel',
    defaultHex: '#bae6fd',
    subtitle: 'Candy khởi đầu nhận thưởng hàng ngày, dễ dàng nâng cấp lên các bậc cao hơn.',
  },
  E: {
    tier: 'E',
    shortLabel: 'Rank E',
    colorName: 'Bạc Hà Pastel',
    defaultHex: '#86efac',
    subtitle: 'Candy bậc E (10 Rank F = 1 Rank E), mang sắc xanh bạc hà dịu mát.',
  },
  D: {
    tier: 'D',
    shortLabel: 'Rank D',
    colorName: 'Vàng Kem Bơ Pastel',
    defaultHex: '#fde68a',
    subtitle: 'Candy bậc D (10 Rank E = 1 Rank D), ngọt ngào sắc vàng kem bơ pastel.',
  },
  C: {
    tier: 'C',
    shortLabel: 'Rank C',
    colorName: 'Đào Sữa Pastel',
    defaultHex: '#fda4af',
    subtitle: 'Candy bậc C (10 Rank D = 1 Rank C), tone hồng đào sữa dịu dàng.',
  },
  B: {
    tier: 'B',
    shortLabel: 'Rank B',
    colorName: 'Thiên Thanh Pastel',
    defaultHex: '#93c5fd',
    subtitle: 'Candy bậc B (10 Rank C = 1 Rank B), ánh xanh thiên thanh trong trẻo.',
  },
  A: {
    tier: 'A',
    shortLabel: 'Rank A',
    colorName: 'Lavender Pastel',
    defaultHex: '#c4b5fd',
    subtitle: 'Candy bậc A (10 Rank B = 1 Rank A), mộng mơ với sắc tím oải hương.',
  },
  S: {
    tier: 'S',
    shortLabel: 'Rank S',
    colorName: 'Hồng Cánh Sen Pastel',
    defaultHex: '#f0abfc',
    subtitle: 'Candy hiếm bậc S (10 Rank A = 1 Rank S), tỏa sáng sắc tím hồng cực quang.',
  },
  'S+': {
    tier: 'S+',
    shortLabel: 'Rank S+',
    colorName: 'Hồng Anh Đào Pastel',
    defaultHex: '#f9a8d4',
    subtitle: 'Candy thượng hạng bậc S+ cao quý nhất (10 Rank S = 1 Rank S+).',
  },
};

export interface SecondaryPastelPreset {
  hex: string;
  name: string;
}

export const SECONDARY_PASTEL_PRESETS: SecondaryPastelPreset[] = [
  { hex: '#bae6fd', name: 'Xanh Băng Pastel' },
  { hex: '#86efac', name: 'Bạc Hà Pastel' },
  { hex: '#fde68a', name: 'Vàng Kem Bơ Pastel' },
  { hex: '#fda4af', name: 'Đào Sữa Pastel' },
  { hex: '#93c5fd', name: 'Thiên Thanh Pastel' },
  { hex: '#c4b5fd', name: 'Lavender Pastel' },
  { hex: '#f0abfc', name: 'Hồng Cánh Sen Pastel' },
  { hex: '#f9a8d4', name: 'Hồng Anh Đào Pastel' },
];

export const DEFAULT_CANDY_BALANCES: Record<CandyTier, number> = {
  F: 10000000,
  E: 2500000,
  D: 1500000,
  C: 1000000,
  B: 500000,
  A: 200000,
  S: 100000,
  'S+': 50000,
};

export function getCandyTierBalance(
  tier: CandyTier,
  entertainment: Pick<EntertainmentState, 'candyBalances' | 'secondaryHeartCoins'>
): number {
  const custom = entertainment.candyBalances?.[tier];
  if (typeof custom === 'number' && Number.isFinite(custom)) {
    return custom;
  }
  if (tier === 'F' && typeof entertainment.secondaryHeartCoins === 'number') {
    return entertainment.secondaryHeartCoins;
  }
  return DEFAULT_CANDY_BALANCES[tier];
}

export function getTotalCandyCount(
  entertainment: Pick<EntertainmentState, 'candyBalances' | 'secondaryHeartCoins'>
): number {
  return CANDY_TIERS.reduce((sum, t) => sum + getCandyTierBalance(t, entertainment), 0);
}

const CANDY_DROP_WEIGHTS: Array<{ tier: CandyTier; weight: number }> = [
  { tier: 'F', weight: 20 },
  { tier: 'E', weight: 18 },
  { tier: 'D', weight: 16 },
  { tier: 'C', weight: 14 },
  { tier: 'B', weight: 11 },
  { tier: 'A', weight: 9 },
  { tier: 'S', weight: 7 },
  { tier: 'S+', weight: 5 },
];

export interface CandyDropRollResult {
  drops: Partial<Record<CandyTier, number>>;
  totalCount: number;
  label: string;
}

export function rollRandomCandyRewards(rolls = 2, minTierIndex = 0): CandyDropRollResult {
  const safeRolls = Math.max(1, Math.floor(rolls));
  const pool = CANDY_DROP_WEIGHTS.slice(Math.max(0, Math.min(CANDY_DROP_WEIGHTS.length - 1, minTierIndex)));
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);

  const drops: Partial<Record<CandyTier, number>> = {};
  if (safeRolls <= 80) {
    for (let i = 0; i < safeRolls; i += 1) {
      let cursor = Math.random() * totalWeight;
      let picked: CandyTier = pool[0].tier;
      for (const entry of pool) {
        cursor -= entry.weight;
        if (cursor <= 0) {
          picked = entry.tier;
          break;
        }
      }
      drops[picked] = (drops[picked] || 0) + 1;
    }
  } else {
    const jittered = pool.map((entry) => ({
      tier: entry.tier,
      w: entry.weight * (0.82 + Math.random() * 0.36),
    }));
    const jTotal = jittered.reduce((s, e) => s + e.w, 0) || 1;
    let assigned = 0;
    for (const entry of jittered) {
      const share = Math.floor((safeRolls * entry.w) / jTotal);
      if (share > 0) {
        drops[entry.tier] = share;
        assigned += share;
      }
    }
    let rem = safeRolls - assigned;
    while (rem > 0) {
      let cursor = Math.random() * totalWeight;
      let picked: CandyTier = pool[0].tier;
      for (const entry of pool) {
        cursor -= entry.weight;
        if (cursor <= 0) {
          picked = entry.tier;
          break;
        }
      }
      drops[picked] = (drops[picked] || 0) + 1;
      rem -= 1;
    }
  }

  const orderedEntries = CANDY_TIERS.filter((t) => (drops[t] || 0) > 0).map(
    (t) => `+${drops[t]} Candy ${t}`
  );

  return {
    drops,
    totalCount: safeRolls,
    label: orderedEntries.join(' · '),
  };
}

export function mergeCandyDrops(
  prevBalances: Partial<Record<CandyTier, number>> | undefined,
  prevLegacyF: number | undefined,
  drops: Partial<Record<CandyTier, number>>
): Record<CandyTier, number> {
  const next = { ...DEFAULT_CANDY_BALANCES } as Record<CandyTier, number>;
  for (const tier of CANDY_TIERS) {
    const base =
      typeof prevBalances?.[tier] === 'number' && Number.isFinite(prevBalances[tier])
        ? (prevBalances[tier] as number)
        : tier === 'F' && typeof prevLegacyF === 'number'
          ? prevLegacyF
          : DEFAULT_CANDY_BALANCES[tier];
    next[tier] = base + (drops[tier] || 0);
  }
  return next;
}

export function getCandyColorNameFromHex(rawHex: string, tier?: CandyTier): string {
  const norm = normalizeHexColor(rawHex) || (tier ? CANDY_TIER_META[tier].defaultHex : '#f9a8d4');
  if (tier && norm === CANDY_TIER_META[tier].defaultHex.toLowerCase()) {
    return CANDY_TIER_META[tier].colorName;
  }
  const preset = SECONDARY_PASTEL_PRESETS.find((p) => p.hex.toLowerCase() === norm);
  if (preset) return preset.name;
  return getColorNameFromHex(norm);
}

export function getCandyTierCustomHex(
  tier: CandyTier,
  tierColors?: Partial<Record<CandyTier, string>>
): string {
  const raw = tierColors?.[tier];
  const hex = normalizeHexColor(raw);
  if (hex) return hex;
  return CANDY_TIER_META[tier].defaultHex;
}

export function getCandyTierDisplayInfo(
  tier: CandyTier,
  entertainment: Pick<EntertainmentState, 'candyTierColors' | 'customCandyNames'>
): {
  hex: string;
  colorName: string;
  displayName: string;
  fullTitle: string;
  isCustomNamed: boolean;
} {
  const meta = CANDY_TIER_META[tier];
  const hex = getCandyTierCustomHex(tier, entertainment.candyTierColors);
  const colorName = getCandyColorNameFromHex(hex, tier);
  const manualName = entertainment.customCandyNames?.[tier]?.trim();
  const displayName = manualName || `Candy ${colorName}`;
  const fullTitle = manualName
    ? `${manualName} · ${meta.shortLabel} (${colorName})`
    : `Candy ${meta.shortLabel} · Trái Tim Ren ${colorName}`;

  return {
    hex,
    colorName,
    displayName,
    fullTitle,
    isCustomNamed: Boolean(manualName),
  };
}

export function getSecondaryHeartColorInfo(rawHex?: string): SecondaryPastelPreset {
  const norm = normalizeHexColor(rawHex) || SECONDARY_PASTEL_PRESETS[7].hex;
  const preset = SECONDARY_PASTEL_PRESETS.find((p) => p.hex.toLowerCase() === norm);
  if (preset) return preset;
  return {
    hex: norm,
    name: `${getColorNameFromHex(norm)} Pastel`,
  };
}

export function computeSecondaryHeartFilter(rawHex?: string): string {
  const norm = normalizeHexColor(rawHex) || SECONDARY_PASTEL_PRESETS[7].hex;
  if (norm === SECONDARY_PASTEL_PRESETS[7].hex.toLowerCase()) {
    return 'saturate(0.92) brightness(1.06)';
  }
  const { h, s } = hexToHsl(norm);
  // Original heart brooch is crimson-pink around hue 350deg
  const baseHue = 350;
  const hueDelta = ((h - baseHue) % 360 + 360) % 360;
  const satScale = s < 18 ? 0.35 : 0.92;
  return `hue-rotate(${hueDelta}deg) saturate(${satScale}) brightness(1.08)`;
}

export const CandyIcon: React.FC<{
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  tier?: CandyTier;
  customHex?: string;
  className?: string;
}> = React.memo(({ size = 'sm', tier, customHex, className = '' }) => {
  const visuals = useCurrencyVisuals();
  const resolvedTier: CandyTier = tier || visuals.activeCandyTier || 'F';
  const meta = CANDY_TIER_META[resolvedTier];
  const info = getCandyTierDisplayInfo(resolvedTier, visuals);
  const activeHex = normalizeHexColor(customHex) || info.hex;
  const filter = computeSecondaryHeartFilter(activeHex);

  return (
    <img
      src={SECONDARY_HEART_IMAGE}
      alt={info.displayName}
      title={`${info.displayName} (${meta.shortLabel} · ${activeHex.toUpperCase()})`}
      className={`inline-block align-middle shrink-0 object-contain select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{ filter }}
      loading="lazy"
      decoding="async"
    />
  );
});

export const SecondaryHeartIcon = CandyIcon;

export const STAR_IMAGE = '/assets/aistudio/star_currency_transparent.png';

export const STAR_TIERS: StarTier[] = ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'S+'];

export interface StarTierMeta {
  tier: StarTier;
  shortLabel: string;
  colorName: string;
  defaultHex: string;
  subtitle: string;
}

export const STAR_TIER_META: Record<StarTier, StarTierMeta> = {
  F: {
    tier: 'F',
    shortLabel: 'Rank F',
    colorName: 'Hồng Kẹo Bông',
    defaultHex: '#f472b6',
    subtitle: 'Star khởi đầu nhận thưởng khắp tiệm, dễ dàng nâng cấp lên các bậc cao hơn.',
  },
  E: {
    tier: 'E',
    shortLabel: 'Rank E',
    colorName: 'Xanh Gấu Dẻo',
    defaultHex: '#34d399',
    subtitle: 'Star bậc E (10 Rank F = 1 Rank E), mang sắc xanh bạc hà gấu dẻo tươi mát.',
  },
  D: {
    tier: 'D',
    shortLabel: 'Rank D',
    colorName: 'Vàng Mật Ong',
    defaultHex: '#fbbf24',
    subtitle: 'Star bậc D (10 Rank E = 1 Rank D), ngọt ngào ánh vàng cam kẹo mật ong.',
  },
  C: {
    tier: 'C',
    shortLabel: 'Rank C',
    colorName: 'Đào Kẹo Mút',
    defaultHex: '#fb7185',
    subtitle: 'Star bậc C (10 Rank D = 1 Rank C), sắc hồng đào kẹo mút trái tim.',
  },
  B: {
    tier: 'B',
    shortLabel: 'Rank B',
    colorName: 'Xanh Bầu Trời',
    defaultHex: '#38bdf8',
    subtitle: 'Star bậc B (10 Rank C = 1 Rank B), trong veo như gấu kẹo xanh trời.',
  },
  A: {
    tier: 'A',
    shortLabel: 'Rank A',
    colorName: 'Tím Kẹo Nho',
    defaultHex: '#a78bfa',
    subtitle: 'Star bậc A (10 Rank B = 1 Rank A), lung linh sắc tím kẹo nho mộng mơ.',
  },
  S: {
    tier: 'S',
    shortLabel: 'Rank S',
    colorName: 'Tím Hồng Cầu Vồng',
    defaultHex: '#e879f9',
    subtitle: 'Star hiếm bậc S (10 Rank A = 1 Rank S), tỏa ánh tím hồng cầu vồng rực rỡ.',
  },
  'S+': {
    tier: 'S+',
    shortLabel: 'Rank S+',
    colorName: 'Đỏ Kẹo Trái Tim',
    defaultHex: '#f43f5e',
    subtitle: 'Star thượng hạng bậc S+ cao quý nhất (10 Rank S = 1 Rank S+).',
  },
};

export const STAR_COLOR_PRESETS: SecondaryPastelPreset[] = [
  { hex: '#f472b6', name: 'Hồng Kẹo Bông' },
  { hex: '#34d399', name: 'Xanh Gấu Dẻo' },
  { hex: '#fbbf24', name: 'Vàng Mật Ong' },
  { hex: '#fb7185', name: 'Đào Kẹo Mút' },
  { hex: '#38bdf8', name: 'Xanh Bầu Trời' },
  { hex: '#a78bfa', name: 'Tím Kẹo Nho' },
  { hex: '#e879f9', name: 'Tím Hồng Cầu Vồng' },
  { hex: '#f43f5e', name: 'Đỏ Kẹo Trái Tim' },
];

export const DEFAULT_STAR_BALANCES: Record<StarTier, number> = {
  F: 30,
  E: 15,
  D: 10,
  C: 5,
  B: 3,
  A: 2,
  S: 1,
  'S+': 0,
};

export function getStarTierBalance(
  tier: StarTier,
  entertainment: Pick<EntertainmentState, 'starBalances'>
): number {
  const custom = entertainment.starBalances?.[tier];
  if (typeof custom === 'number' && Number.isFinite(custom)) {
    return custom;
  }
  return DEFAULT_STAR_BALANCES[tier];
}

export function getTotalStarCount(
  entertainment: Pick<EntertainmentState, 'starBalances'>
): number {
  return STAR_TIERS.reduce((sum, t) => sum + getStarTierBalance(t, entertainment), 0);
}

const STAR_DROP_WEIGHTS: Array<{ tier: StarTier; weight: number }> = [
  { tier: 'F', weight: 20 },
  { tier: 'E', weight: 18 },
  { tier: 'D', weight: 16 },
  { tier: 'C', weight: 14 },
  { tier: 'B', weight: 11 },
  { tier: 'A', weight: 9 },
  { tier: 'S', weight: 7 },
  { tier: 'S+', weight: 5 },
];

export interface StarDropRollResult {
  drops: Partial<Record<StarTier, number>>;
  totalCount: number;
  label: string;
}

export function rollRandomStarRewards(rolls = 175, minTierIndex = 0): StarDropRollResult {
  const safeRolls = Math.max(1, Math.floor(rolls));
  const pool = STAR_DROP_WEIGHTS.slice(
    Math.max(0, Math.min(STAR_DROP_WEIGHTS.length - 1, minTierIndex))
  );
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);

  const drops: Partial<Record<StarTier, number>> = {};
  if (safeRolls <= 80) {
    for (let i = 0; i < safeRolls; i += 1) {
      let cursor = Math.random() * totalWeight;
      let picked: StarTier = pool[0].tier;
      for (const entry of pool) {
        cursor -= entry.weight;
        if (cursor <= 0) {
          picked = entry.tier;
          break;
        }
      }
      drops[picked] = (drops[picked] || 0) + 1;
    }
  } else {
    const jittered = pool.map((entry) => ({
      tier: entry.tier,
      w: entry.weight * (0.82 + Math.random() * 0.36),
    }));
    const jTotal = jittered.reduce((s, e) => s + e.w, 0) || 1;
    let assigned = 0;
    for (const entry of jittered) {
      const share = Math.floor((safeRolls * entry.w) / jTotal);
      if (share > 0) {
        drops[entry.tier] = share;
        assigned += share;
      }
    }
    let rem = safeRolls - assigned;
    while (rem > 0) {
      let cursor = Math.random() * totalWeight;
      let picked: StarTier = pool[0].tier;
      for (const entry of pool) {
        cursor -= entry.weight;
        if (cursor <= 0) {
          picked = entry.tier;
          break;
        }
      }
      drops[picked] = (drops[picked] || 0) + 1;
      rem -= 1;
    }
  }

  const orderedEntries = STAR_TIERS.filter((t) => (drops[t] || 0) > 0).map(
    (t) => `+${drops[t]} Star ${t}`
  );

  return {
    drops,
    totalCount: safeRolls,
    label: orderedEntries.join(' · '),
  };
}

export function mergeStarDrops(
  prevBalances: Partial<Record<StarTier, number>> | undefined,
  drops: Partial<Record<StarTier, number>>
): Record<StarTier, number> {
  const next = { ...DEFAULT_STAR_BALANCES } as Record<StarTier, number>;
  for (const tier of STAR_TIERS) {
    const base =
      typeof prevBalances?.[tier] === 'number' && Number.isFinite(prevBalances[tier])
        ? (prevBalances[tier] as number)
        : DEFAULT_STAR_BALANCES[tier];
    next[tier] = base + (drops[tier] || 0);
  }
  return next;
}

export function getStarColorNameFromHex(rawHex: string, tier?: StarTier): string {
  const norm = normalizeHexColor(rawHex) || (tier ? STAR_TIER_META[tier].defaultHex : '#f472b6');
  if (tier && norm === STAR_TIER_META[tier].defaultHex.toLowerCase()) {
    return STAR_TIER_META[tier].colorName;
  }
  const preset = STAR_COLOR_PRESETS.find((p) => p.hex.toLowerCase() === norm);
  if (preset) return preset.name;
  return getColorNameFromHex(norm);
}

export function getStarTierCustomHex(
  tier: StarTier,
  tierColors?: Partial<Record<StarTier, string>>
): string {
  const raw = tierColors?.[tier];
  const hex = normalizeHexColor(raw);
  if (hex) return hex;
  return STAR_TIER_META[tier].defaultHex;
}

export function getStarTierDisplayInfo(
  tier: StarTier,
  entertainment: Pick<EntertainmentState, 'starTierColors' | 'customStarNames'>
): {
  hex: string;
  colorName: string;
  displayName: string;
  fullTitle: string;
  isCustomNamed: boolean;
} {
  const meta = STAR_TIER_META[tier];
  const hex = getStarTierCustomHex(tier, entertainment.starTierColors);
  const colorName = getStarColorNameFromHex(hex, tier);
  const manualName = entertainment.customStarNames?.[tier]?.trim();
  const displayName = manualName || `Star ${colorName}`;
  const fullTitle = manualName
    ? `${manualName} · ${meta.shortLabel} (${colorName})`
    : `Star ${meta.shortLabel} · Túi Gấu Kẹo Ngọt ${colorName}`;

  return {
    hex,
    colorName,
    displayName,
    fullTitle,
    isCustomNamed: Boolean(manualName),
  };
}

export function computeStarFilter(tier: StarTier, rawHex?: string): string {
  const meta = STAR_TIER_META[tier];
  const norm = normalizeHexColor(rawHex);
  if (!norm || norm === meta.defaultHex.toLowerCase()) {
    return 'none';
  }
  const baseHsl = hexToHsl(meta.defaultHex);
  const { h, s } = hexToHsl(norm);
  const hueDelta = ((h - baseHsl.h) % 360 + 360) % 360;
  const satScale = s < 18 ? 0.55 : 1.02;
  return `hue-rotate(${hueDelta}deg) saturate(${satScale})`;
}

export const StarIcon: React.FC<{
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  tier?: StarTier;
  customHex?: string;
  className?: string;
}> = React.memo(({ size = 'sm', tier, customHex, className = '' }) => {
  const visuals = useCurrencyVisuals();
  const resolvedTier: StarTier = tier || visuals.activeStarTier || 'F';
  const meta = STAR_TIER_META[resolvedTier];
  const info = getStarTierDisplayInfo(resolvedTier, visuals);
  const activeHex = normalizeHexColor(customHex) || info.hex;
  const filter = computeStarFilter(resolvedTier, activeHex);

  return (
    <img
      src={STAR_IMAGE}
      alt={info.displayName}
      title={`${info.displayName} (${meta.shortLabel} · ${activeHex.toUpperCase()})`}
      className={`inline-block align-middle shrink-0 object-contain select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        filter: filter === 'none' ? undefined : filter,
      }}
      loading="lazy"
      decoding="async"
    />
  );
});


