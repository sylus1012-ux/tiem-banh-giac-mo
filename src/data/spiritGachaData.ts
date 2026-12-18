import type { SpiritPet } from '../types';
import {
  SPIRIT_SPECIES_CATALOG,
  normalizeSpiritSpeciesKey,
  type SpiritCategory,
  type SpiritRarity,
} from './spiritCatalog';
import { KAWAII_GACHA_POOL, type KawaiiGachaPoolItem } from './kawaiiGachaData';

export type SpiritGachaRarityEn = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export type SpiritGachaBannerId =
  | 'banner-spirit-all'
  | 'banner-spirit-forest'
  | 'banner-spirit-sky-sea'
  | 'banner-spirit-mystic';

export type SpiritOpeningStyle = 'egg' | 'giftbox';

export interface SpiritRarityMeta {
  rarityVi: SpiritRarity;
  rarityEn: SpiritGachaRarityEn;
  ratePercent: number;
  starsSymbol: string;
  labelFull: string;
  duplicateCoinBonus: number;
  cardGradient: string;
  borderClass: string;
  badgeClass: string;
  glowHex: string;
  eggShellGradient: string;
  textAccentClass: string;
}

export interface SpiritGachaEntry {
  id: string;
  code: string;
  emoji: string;
  species: string;
  defaultName: string;
  category: SpiritCategory | 'Linh Thú Cổ Tích Độc Quyền';
  element: string;
  rarity: SpiritRarity;
  rarityEn: SpiritGachaRarityEn;
  color: string;
  personality: string;
  habitat: string;
  favoriteFood: string;
  bio: string;
  skills: string[];
  evolutionNames: [string, string, string];
  isExclusive?: boolean;
}

export interface SpiritGachaBannerMeta {
  id: SpiritGachaBannerId;
  name: string;
  subtitle: string;
  emoji: string;
  badge: string;
  singleCostCoins: number;
  tenPullCostCoins: number;
  accentHex: string;
  gradientClass: string;
  borderClass: string;
  featuredSpecies: string[];
}

export interface SpiritCapsuleShell {
  index: number;
  name: string;
  subtitle: string;
  eggEmoji: string;
  boxEmoji: string;
  topColor: string;
  bodyColor: string;
  spotColor: string;
  ribbonColor: string;
  glowHex: string;
}

export interface SpiritHandbookRecord {
  speciesKey: string;
  entryId: string;
  species: string;
  pullCount: number;
  bondStars: number; // 1 to 5
  firstObtainedAt: string;
  lastObtainedAt: string;
  favorite: boolean;
}

export interface SpiritGachaPullLog {
  id: string;
  entryId: string;
  species: string;
  defaultName: string;
  emoji: string;
  rarity: SpiritRarity;
  rarityEn: SpiritGachaRarityEn;
  bannerId: SpiritGachaBannerId;
  bannerName: string;
  openingStyle: SpiritOpeningStyle;
  isNew: boolean;
  bondStarsAfter: number;
  triggeredPity: boolean;
  pulledAt: string;
}

export interface PersistedSpiritGachaState {
  pityCounter: number;
  totalPulls: number;
  unlockedBySpecies: Record<string, SpiritHandbookRecord>;
  history: SpiritGachaPullLog[];
  dailyFreeCoinsDate?: string;
}

export const PITY_THRESHOLD_LEGENDARY = 20;
export const SPIRIT_GACHA_STORAGE_KEY = 'tbgm_spirit_gacha_handbook_v1';

export const SPIRIT_RARITY_META: Record<SpiritRarity, SpiritRarityMeta> = {
  Thường: {
    rarityVi: 'Thường',
    rarityEn: 'Common',
    ratePercent: 44,
    starsSymbol: '★',
    labelFull: 'Common · Thường',
    duplicateCoinBonus: 45,
    cardGradient: 'from-rose-50/95 via-white to-pink-50/90',
    borderClass: 'border-rose-200',
    badgeClass: 'bg-rose-500 text-white',
    glowHex: '#f472b6',
    eggShellGradient: 'from-rose-100 via-pink-50 to-white',
    textAccentClass: 'text-rose-700',
  },
  Hiếm: {
    rarityVi: 'Hiếm',
    rarityEn: 'Rare',
    ratePercent: 32,
    starsSymbol: '★★',
    labelFull: 'Rare · Hiếm',
    duplicateCoinBonus: 90,
    cardGradient: 'from-sky-50/95 via-indigo-50/90 to-cyan-50/90',
    borderClass: 'border-sky-300',
    badgeClass: 'bg-sky-600 text-white',
    glowHex: '#38bdf8',
    eggShellGradient: 'from-sky-100 via-cyan-50 to-indigo-100',
    textAccentClass: 'text-sky-700',
  },
  'Sử Thi': {
    rarityVi: 'Sử Thi',
    rarityEn: 'Epic',
    ratePercent: 18,
    starsSymbol: '★★★',
    labelFull: 'Epic · Sử Thi',
    duplicateCoinBonus: 180,
    cardGradient: 'from-fuchsia-50/95 via-purple-50/90 to-pink-100/95',
    borderClass: 'border-fuchsia-400',
    badgeClass: 'bg-fuchsia-600 text-white',
    glowHex: '#d946ef',
    eggShellGradient: 'from-fuchsia-200 via-purple-100 to-pink-100',
    textAccentClass: 'text-fuchsia-700',
  },
  'Huyền Thoại': {
    rarityVi: 'Huyền Thoại',
    rarityEn: 'Legendary',
    ratePercent: 6,
    starsSymbol: '✦✦✦✦',
    labelFull: 'Legendary · Huyền Thoại',
    duplicateCoinBonus: 380,
    cardGradient: 'from-amber-100/95 via-pink-100/90 to-violet-100/95',
    borderClass: 'border-amber-400 ring-2 ring-pink-300/80',
    badgeClass: 'bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 text-white',
    glowHex: '#f59e0b',
    eggShellGradient: 'from-amber-200 via-pink-100 to-violet-200',
    textAccentClass: 'text-amber-700',
  },
};

export const SPIRIT_RARITY_ORDER: SpiritRarity[] = [
  'Huyền Thoại',
  'Sử Thi',
  'Hiếm',
  'Thường',
];

function mapRarityToEn(rarity: SpiritRarity): SpiritGachaRarityEn {
  return SPIRIT_RARITY_META[rarity].rarityEn;
}

function buildSpiritGachaPool(): SpiritGachaEntry[] {
  const seenSpeciesKeys = new Set<string>();
  const list: SpiritGachaEntry[] = [];

  // 1. Add exclusive Gacha spirits first so they keep their special lore & codes
  const exclusiveSpirits: KawaiiGachaPoolItem[] = KAWAII_GACHA_POOL.filter(
    (item) => item.category === 'spirit' && Boolean(item.spiritSpec)
  );

  for (const item of exclusiveSpirits) {
    const spec = item.spiritSpec!;
    const key = normalizeSpiritSpeciesKey(spec.species);
    if (!key || seenSpeciesKeys.has(key)) continue;
    seenSpeciesKeys.add(key);
    list.push({
      id: item.id,
      code: item.code,
      emoji: item.emoji,
      species: spec.species,
      defaultName: item.name,
      category: 'Linh Thú Cổ Tích Độc Quyền',
      element: spec.element,
      rarity: item.rarity,
      rarityEn: mapRarityToEn(item.rarity),
      color: spec.color,
      personality: spec.personality,
      habitat: spec.habitat,
      favoriteFood: spec.favoriteFood,
      bio: spec.bio || item.description,
      skills: spec.skills.length > 0 ? spec.skills : ['Chúc Phúc Tiệm Bánh'],
      evolutionNames: spec.evolutionNames,
      isExclusive: true,
    });
  }

  // 2. Append all catalog species not yet present
  let catalogCounter = 1;
  for (const cat of SPIRIT_SPECIES_CATALOG) {
    const key = normalizeSpiritSpeciesKey(cat.species);
    if (!key || seenSpeciesKeys.has(key)) continue;
    seenSpeciesKeys.add(key);
    list.push({
      id: cat.id,
      code: `LT-${String(catalogCounter).padStart(2, '0')}`,
      emoji: cat.emoji,
      species: cat.species,
      defaultName: cat.defaultName,
      category: cat.category,
      element: cat.element,
      rarity: cat.rarity,
      rarityEn: mapRarityToEn(cat.rarity),
      color: cat.color,
      personality: cat.personality,
      habitat: cat.habitat,
      favoriteFood: cat.favoriteFood,
      bio: cat.bio,
      skills: cat.skills,
      evolutionNames: cat.evolutionNames,
      isExclusive: false,
    });
    catalogCounter += 1;
  }

  return list;
}

export const SPIRIT_GACHA_POOL: SpiritGachaEntry[] = buildSpiritGachaPool();

export const SPIRIT_GACHA_BANNERS: SpiritGachaBannerMeta[] = [
  {
    id: 'banner-spirit-all',
    name: 'Vườn Trứng Cổ Tích Tổng Hợp',
    subtitle: 'Triệu hồi toàn bộ Linh Thú Common, Rare, Epic & Legendary về Sổ Tay',
    emoji: '🥚',
    badge: 'ĐẦY ĐỦ · HOT',
    singleCostCoins: 140,
    tenPullCostCoins: 1260,
    accentHex: '#ec4899',
    gradientClass: 'from-[#fff3f8] via-[#f8f0ff] to-[#eef8ff]',
    borderClass: 'border-pink-300',
    featuredSpecies: [
      'Cáo Cửu Vĩ Kẹo Bông Hồng',
      'Kỳ Lân Mây Cầu Vồng',
      'Rồng Nhỏ Macaron Dâu',
      'Thỏ Thiên Thần Pha Lê Trăng',
    ],
  },
  {
    id: 'banner-spirit-forest',
    name: 'Khu Rừng Thú Bông Pastel',
    subtitle: 'Tập trung Linh Thú Rừng Xanh & Cổ Tích Độc Quyền dễ thương',
    emoji: '🌸',
    badge: 'THÚ RỪNG & ĐỘC QUYỀN',
    singleCostCoins: 130,
    tenPullCostCoins: 1170,
    accentHex: '#db2777',
    gradientClass: 'from-[#fff1f2] via-[#fdf2f8] to-[#f0fdf4]',
    borderClass: 'border-rose-300',
    featuredSpecies: [
      'Cáo Đỏ Hoa Đào',
      'Gấu Trúc Mochi',
      'Sói Bạc Ánh Trăng',
      'Mèo Kem Bơ Tai Cụp',
    ],
  },
  {
    id: 'banner-spirit-sky-sea',
    name: 'Bầu Trời & Đại Dương Pha Lê',
    subtitle: 'Linh Thú Biển Sâu, Cánh Chim Bầu Trời & Thiên Hà lấp lánh',
    emoji: '🐬',
    badge: 'ĐẠI DƯƠNG & BẦU TRỜI',
    singleCostCoins: 130,
    tenPullCostCoins: 1170,
    accentHex: '#0284c7',
    gradientClass: 'from-[#f0f9ff] via-[#eef2ff] to-[#fdf4ff]',
    borderClass: 'border-sky-300',
    featuredSpecies: [
      'Sứa Pha Lê Đại Dương',
      'Cá Heo Sóng Bạc',
      'Kỳ Lân Mây Cầu Vồng',
      'Cú Đêm Pha Lê',
    ],
  },
  {
    id: 'banner-spirit-mystic',
    name: 'Tinh Vân Huyền Bí & Kỳ Lân',
    subtitle: 'Tăng tỷ lệ gặp Linh Thú Kỳ Bí, Sâu Bướm Phát Sáng & Rồng Ngọt',
    emoji: '🦋',
    badge: 'KỲ BÍ · SỬ THI+',
    singleCostCoins: 160,
    tenPullCostCoins: 1440,
    accentHex: '#7c3aed',
    gradientClass: 'from-[#f5f3ff] via-[#fdf2f8] to-[#fffbeb]',
    borderClass: 'border-violet-300',
    featuredSpecies: [
      'Rồng Nhỏ Macaron Dâu',
      'Cáo Cửu Vĩ Kẹo Bông Hồng',
      'Bướm Đêm Ánh Trăng',
      'Thỏ Thiên Thần Pha Lê Trăng',
    ],
  },
];

export const KAWAII_SPIRIT_CAPSULES: SpiritCapsuleShell[] = [
  {
    index: 0,
    name: 'Trứng Kem Dâu Bông',
    subtitle: 'Vỏ hồng phấn chấm sao · Ấm áp hương dâu tây',
    eggEmoji: '🍓',
    boxEmoji: '🎀',
    topColor: '#fbcfe8',
    bodyColor: '#fff1f2',
    spotColor: '#f472b6',
    ribbonColor: '#f43f5e',
    glowHex: 'rgba(244, 63, 94, 0.34)',
  },
  {
    index: 1,
    name: 'Trứng Trăng Tím Lavender',
    subtitle: 'Vỏ tím pastel · Rắc bụi sao ngân hà',
    eggEmoji: '🌙',
    boxEmoji: '✨',
    topColor: '#e9d5ff',
    bodyColor: '#faf5ff',
    spotColor: '#c084fc',
    ribbonColor: '#9333ea',
    glowHex: 'rgba(147, 51, 234, 0.34)',
  },
  {
    index: 2,
    name: 'Trứng Mây Soda Bạc Hà',
    subtitle: 'Vỏ xanh da trời · Thanh mát như gió biển',
    eggEmoji: '🫧',
    boxEmoji: '💎',
    topColor: '#bae6fd',
    bodyColor: '#f0f9ff',
    spotColor: '#38bdf8',
    ribbonColor: '#0284c7',
    glowHex: 'rgba(2, 132, 199, 0.34)',
  },
  {
    index: 3,
    name: 'Trứng Mật Ong Hoàng Kim',
    subtitle: 'Vỏ vàng kem bơ · Tỏa hào quang nắng mai',
    eggEmoji: '🍯',
    boxEmoji: '👑',
    topColor: '#fde68a',
    bodyColor: '#fffbeb',
    spotColor: '#fbbf24',
    ribbonColor: '#d97706',
    glowHex: 'rgba(217, 119, 6, 0.34)',
  },
];

export function getSpiritBannerPool(bannerId: SpiritGachaBannerId): SpiritGachaEntry[] {
  if (bannerId === 'banner-spirit-all') {
    return SPIRIT_GACHA_POOL;
  }
  if (bannerId === 'banner-spirit-forest') {
    return SPIRIT_GACHA_POOL.filter(
      (s) => s.category === 'Thú Rừng & Thảo Nguyên' || s.category === 'Linh Thú Cổ Tích Độc Quyền'
    );
  }
  if (bannerId === 'banner-spirit-sky-sea') {
    return SPIRIT_GACHA_POOL.filter(
      (s) =>
        s.category === 'Đại Dương & Sông Suối' ||
        s.category === 'Bầu Trời & Cánh Chim' ||
        s.isExclusive
    );
  }
  return SPIRIT_GACHA_POOL.filter(
    (s) =>
      s.category === 'Côn Trùng & Kỳ Bí' ||
      s.category === 'Linh Thú Cổ Tích Độc Quyền' ||
      s.rarity === 'Sử Thi' ||
      s.rarity === 'Huyền Thoại'
  );
}

export function rollSingleSpiritEntry(options: {
  bannerId: SpiritGachaBannerId;
  currentPity: number;
  forceMinRarity?: 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
}): {
  entry: SpiritGachaEntry;
  nextPity: number;
  triggeredPity: boolean;
} {
  const pool = getSpiritBannerPool(options.bannerId);
  const effectivePool = pool.length > 0 ? pool : SPIRIT_GACHA_POOL;

  const isPityTriggered = options.currentPity + 1 >= PITY_THRESHOLD_LEGENDARY;
  let targetRarity: SpiritRarity;

  if (isPityTriggered || options.forceMinRarity === 'Huyền Thoại') {
    targetRarity = 'Huyền Thoại';
  } else {
    const roll = Math.random() * 100;
    if (roll < 6) {
      targetRarity = 'Huyền Thoại';
    } else if (roll < 24) {
      targetRarity = 'Sử Thi';
    } else if (roll < 56) {
      targetRarity = 'Hiếm';
    } else {
      targetRarity = 'Thường';
    }

    if (options.forceMinRarity === 'Sử Thi' && (targetRarity === 'Thường' || targetRarity === 'Hiếm')) {
      targetRarity = Math.random() < 0.25 ? 'Huyền Thoại' : 'Sử Thi';
    } else if (options.forceMinRarity === 'Hiếm' && targetRarity === 'Thường') {
      targetRarity = 'Hiếm';
    }
  }

  let candidates = effectivePool.filter((e) => e.rarity === targetRarity);
  if (candidates.length === 0) {
    candidates = SPIRIT_GACHA_POOL.filter((e) => e.rarity === targetRarity);
  }
  if (candidates.length === 0) {
    candidates = effectivePool;
  }

  const picked = candidates[Math.floor(Math.random() * candidates.length)] || SPIRIT_GACHA_POOL[0];
  const nextPity = picked.rarity === 'Huyền Thoại' ? 0 : options.currentPity + 1;

  return {
    entry: picked,
    nextPity,
    triggeredPity: isPityTriggered,
  };
}

export function createSpiritPetFromGachaEntry(
  entry: SpiritGachaEntry
): Omit<SpiritPet, 'id' | 'adoptedAt'> {
  return {
    name: entry.defaultName,
    species: entry.species,
    emoji: entry.emoji,
    level: 1,
    exp: 0,
    hunger: 94,
    affection: 82,
    mood: 96,
    evolutionStage: 1,
    element: entry.element,
    color: entry.color,
    accessories: [],
    skills: entry.skills,
    favorite: entry.rarity === 'Huyền Thoại',
    category: entry.category,
    rarity: entry.rarity,
    personality: entry.personality,
    habitat: entry.habitat,
    favoriteFood: entry.favoriteFood,
    bio: entry.bio,
    evolutionNames: entry.evolutionNames,
  };
}

export function readPersistedSpiritGachaState(): PersistedSpiritGachaState {
  try {
    const raw = window.localStorage.getItem(SPIRIT_GACHA_STORAGE_KEY);
    if (!raw) {
      return {
        pityCounter: 0,
        totalPulls: 0,
        unlockedBySpecies: {},
        history: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedSpiritGachaState>;
    return {
      pityCounter:
        typeof parsed.pityCounter === 'number' ? Math.max(0, parsed.pityCounter) : 0,
      totalPulls:
        typeof parsed.totalPulls === 'number' ? Math.max(0, parsed.totalPulls) : 0,
      unlockedBySpecies:
        parsed.unlockedBySpecies && typeof parsed.unlockedBySpecies === 'object'
          ? parsed.unlockedBySpecies
          : {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 80) : [],
      dailyFreeCoinsDate:
        typeof parsed.dailyFreeCoinsDate === 'string'
          ? parsed.dailyFreeCoinsDate
          : undefined,
    };
  } catch {
    return {
      pityCounter: 0,
      totalPulls: 0,
      unlockedBySpecies: {},
      history: [],
    };
  }
}

export function writePersistedSpiritGachaState(state: PersistedSpiritGachaState): void {
  try {
    window.localStorage.setItem(
      SPIRIT_GACHA_STORAGE_KEY,
      JSON.stringify({
        ...state,
        history: state.history.slice(0, 80),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}
