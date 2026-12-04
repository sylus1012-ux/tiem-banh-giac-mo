import type { AikatsuAuraType, AikatsuOutfitCard } from './aikatsuWorldData';
import { AIKATSU_BRANDS } from './aikatsuWorldData';
import { notifyLocalModuleMutated } from '../utils/appSync';
import { getLocalDateKey } from './entertainmentData';

export const LOVE_DREAM_STUDIO_STORAGE_KEY = 'tbgm_lovedream_studio_v1';

export type GachaRarityTier = 'N' | 'R' | 'SR' | 'PR' | 'Secret Hologram';

export interface LoveDreamLookbookEntry {
  id: string;
  name: string;
  note: string;
  characterId: string | null;
  characterName: string | null;
  topId: string | null;
  bottomId: string | null;
  shoesId: string | null;
  totalAppeal: number;
  createdAt: number;
}

export interface LoveDreamMagazineCover {
  id: string;
  headline: string;
  subtitle: string;
  issueNumber: string;
  signature: string;
  themeId: string;
  stickers: string[];
  topId: string | null;
  bottomId: string | null;
  shoesId: string | null;
  totalAppeal: number;
  createdAt: number;
}

export interface LoveDreamUnitPreset {
  id: string;
  unitName: string;
  mode: 'duo' | 'trio';
  members: Array<{
    label: string;
    brandName: string;
    auraType: AikatsuAuraType;
    cardIds: string[];
    appeal: number;
  }>;
  synergyLabel: string;
  synergyMultiplier: number;
  totalScore: number;
  createdAt: number;
}

export type RunwaySeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export interface LoveDreamStudioState {
  /** Card Star Evolution level (1..5), default base is 1 (evolved stars add +150 AP each) */
  cardStars: Record<string, number>;
  /** Favorited card IDs for quick filtering */
  favoriteCardIds: string[];
  /** Owned card IDs unlocked through Gacha / Shop / Synthesis */
  ownedCardIds: string[];
  /** Starlight Essence shards earned from Gacha duplicates & pulls for Dream Atelier synthesis */
  starlightEssence: number;
  /** Total Gacha pulls count */
  totalGachaPulls: number;
  /** Saved My Lookbook entries */
  lookbook: LoveDreamLookbookEntry[];
  /** Audition best rank per daily theme & unlocked titles */
  auditionBestRanks: Record<string, 'A' | 'S' | 'SS' | 'SSS'>;
  unlockedTitles: string[];
  /** 4-Season Runway Cup progress (0..3 rounds won per season) & unlocked medals/frames */
  runwaySeasonStage: Record<RunwaySeasonId, number>;
  unlockedRunwayMedals: RunwaySeasonId[];
  activeStageFrame: RunwaySeasonId | 'default';
  /** Saved Magazine Covers */
  magazineCovers: LoveDreamMagazineCover[];
  /** Saved Unit Duo/Trio presets */
  unitPresets: LoveDreamUnitPreset[];
  /** Daily Horoscope last drawn date key (YYYY-MM-DD) */
  horoscopeDrawnDate: string | null;
  /** Brand Fan Affinity XP per brand name */
  brandAffinityXp: Record<string, number>;
  /** Currently equipped Stage Aura brand name */
  activeBrandAura: string | null;
  /** Completed Designer Order IDs for today (dateKey -> orderIds[]) */
  completedOrderIdsByDate: Record<string, string[]>;
  /** Total orders completed all-time */
  totalOrdersCompleted: number;
}

export const DEFAULT_LOVE_DREAM_STUDIO_STATE: LoveDreamStudioState = {
  cardStars: {},
  favoriteCardIds: [],
  ownedCardIds: [],
  starlightEssence: 60,
  totalGachaPulls: 0,
  lookbook: [],
  auditionBestRanks: {},
  unlockedTitles: [],
  runwaySeasonStage: {
    spring: 0,
    summer: 0,
    autumn: 0,
    winter: 0,
  },
  unlockedRunwayMedals: [],
  activeStageFrame: 'default',
  magazineCovers: [],
  unitPresets: [],
  horoscopeDrawnDate: null,
  brandAffinityXp: {},
  activeBrandAura: null,
  completedOrderIdsByDate: {},
  totalOrdersCompleted: 0,
};

export function loadLoveDreamStudioState(): LoveDreamStudioState {
  if (typeof window === 'undefined') return { ...DEFAULT_LOVE_DREAM_STUDIO_STATE };
  try {
    const raw = window.localStorage.getItem(LOVE_DREAM_STUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_LOVE_DREAM_STUDIO_STATE };
    const parsed = JSON.parse(raw) as Partial<LoveDreamStudioState>;
    return {
      ...DEFAULT_LOVE_DREAM_STUDIO_STATE,
      ...parsed,
      cardStars: parsed.cardStars && typeof parsed.cardStars === 'object' ? parsed.cardStars : {},
      favoriteCardIds: Array.isArray(parsed.favoriteCardIds) ? parsed.favoriteCardIds : [],
      ownedCardIds: Array.isArray(parsed.ownedCardIds) ? parsed.ownedCardIds : [],
      starlightEssence:
        typeof parsed.starlightEssence === 'number' && Number.isFinite(parsed.starlightEssence)
          ? Math.max(0, Math.floor(parsed.starlightEssence))
          : 60,
      totalGachaPulls:
        typeof parsed.totalGachaPulls === 'number' && Number.isFinite(parsed.totalGachaPulls)
          ? Math.max(0, Math.floor(parsed.totalGachaPulls))
          : 0,
      lookbook: Array.isArray(parsed.lookbook) ? parsed.lookbook : [],
      auditionBestRanks:
        parsed.auditionBestRanks && typeof parsed.auditionBestRanks === 'object'
          ? parsed.auditionBestRanks
          : {},
      unlockedTitles: Array.isArray(parsed.unlockedTitles) ? parsed.unlockedTitles : [],
      runwaySeasonStage: {
        ...DEFAULT_LOVE_DREAM_STUDIO_STATE.runwaySeasonStage,
        ...(parsed.runwaySeasonStage || {}),
      },
      unlockedRunwayMedals: Array.isArray(parsed.unlockedRunwayMedals)
        ? parsed.unlockedRunwayMedals
        : [],
      activeStageFrame: parsed.activeStageFrame || 'default',
      magazineCovers: Array.isArray(parsed.magazineCovers) ? parsed.magazineCovers : [],
      unitPresets: Array.isArray(parsed.unitPresets) ? parsed.unitPresets : [],
      horoscopeDrawnDate:
        typeof parsed.horoscopeDrawnDate === 'string' ? parsed.horoscopeDrawnDate : null,
      brandAffinityXp:
        parsed.brandAffinityXp && typeof parsed.brandAffinityXp === 'object'
          ? parsed.brandAffinityXp
          : {},
      activeBrandAura:
        typeof parsed.activeBrandAura === 'string' ? parsed.activeBrandAura : null,
      completedOrderIdsByDate:
        parsed.completedOrderIdsByDate && typeof parsed.completedOrderIdsByDate === 'object'
          ? parsed.completedOrderIdsByDate
          : {},
      totalOrdersCompleted:
        typeof parsed.totalOrdersCompleted === 'number' && Number.isFinite(parsed.totalOrdersCompleted)
          ? Math.max(0, Math.floor(parsed.totalOrdersCompleted))
          : 0,
    };
  } catch {
    return { ...DEFAULT_LOVE_DREAM_STUDIO_STATE };
  }
}

export function saveLoveDreamStudioState(state: LoveDreamStudioState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOVE_DREAM_STUDIO_STORAGE_KEY, JSON.stringify(state));
    notifyLocalModuleMutated(LOVE_DREAM_STUDIO_STORAGE_KEY);
  } catch {
    // Ignore quota errors
  }
}

export const FULL_COORD_BONUS = 450;

export function getCardEffectiveStars(card: AikatsuOutfitCard, starMap: Record<string, number>): number {
  const saved = starMap[card.id];
  if (typeof saved === 'number' && saved >= 1 && saved <= 5) {
    return saved;
  }
  return 1;
}

export function getCardEffectiveAppeal(card: AikatsuOutfitCard, starMap: Record<string, number>): number {
  const starLvl = getCardEffectiveStars(card, starMap);
  return card.appealPoints + (starLvl - 1) * 150;
}

export function getStarUpgradeCost(currentStar: number): number {
  if (currentStar <= 1) return 600;
  if (currentStar === 2) return 1100;
  if (currentStar === 3) return 1800;
  return 2600;
}

export interface StyleAuditionChallenge {
  id: string;
  title: string;
  targetAura: AikatsuAuraType;
  requireFullCoord: boolean;
  minAppealForS: number;
  minAppealForSS: number;
  minAppealForSSS: number;
  rewardTitle: string;
  description: string;
  rewardCoins: number;
  rewardExp: number;
}

export const STYLE_AUDITION_CHALLENGES: StyleAuditionChallenge[] = [
  {
    id: 'aud-royal-cool',
    title: 'Dạ Hội Hoàng Gia Cool',
    targetAura: 'Cool',
    requireFullCoord: true,
    minAppealForS: 2200,
    minAppealForSS: 2950,
    minAppealForSSS: 3650,
    rewardTitle: 'Nữ Hoàng Pha Lê Cool',
    description: 'Phối trọn bộ 3 món Cool rực rỡ (TOPS · BOTTOMS · SHOES) để chinh phục sàn diễn hoàng gia.',
    rewardCoins: 650,
    rewardExp: 480,
  },
  {
    id: 'aud-sweet-tea-cute',
    title: 'Tiệc Trà Ngọt Ngào Cute',
    targetAura: 'Cute',
    requireFullCoord: true,
    minAppealForS: 2100,
    minAppealForSS: 2850,
    minAppealForSSS: 3550,
    rewardTitle: 'Công Chúa Tiệc Trà Ngọt',
    description: 'Diện phong cách Cute rạng rỡ như những viên kẹo macaron cho buổi tiệc trà chiều.',
    rewardCoins: 620,
    rewardExp: 460,
  },
  {
    id: 'aud-midnight-sexy',
    title: 'Đêm Gala Quyến Rũ Sexy',
    targetAura: 'Sexy',
    requireFullCoord: false,
    minAppealForS: 2000,
    minAppealForSS: 2800,
    minAppealForSSS: 3500,
    rewardTitle: 'Ngôi Sao Đêm Gala',
    description: 'Toả khí chất Sexy đầy mê hoặc dưới ánh đèn sân khấu đêm hội ánh sao.',
    rewardCoins: 680,
    rewardExp: 500,
  },
  {
    id: 'aud-starlight-prism',
    title: 'Lễ Hội Ánh Sao Toàn Năng',
    targetAura: 'Pop',
    requireFullCoord: true,
    minAppealForS: 2300,
    minAppealForSS: 3100,
    minAppealForSSS: 3850,
    rewardTitle: 'Huyền Thoại Love Dream',
    description: 'Thử thách tổng lực: bất kỳ phong cách nào đạt Full Bộ 3 Món + Nâng Sao sẽ bứt phá điểm SSS!',
    rewardCoins: 780,
    rewardExp: 550,
  },
];

export interface RunwaySeasonSpec {
  id: RunwaySeasonId;
  name: string;
  emoji: string;
  targetAura: AikatsuAuraType;
  themeGradient: string;
  frameName: string;
  medalName: string;
  rounds: Array<{
    round: number;
    label: string;
    rivalName: string;
    rivalCoord: string;
    targetScore: number;
  }>;
}

export const RUNWAY_SEASONS: RunwaySeasonSpec[] = [
  {
    id: 'spring',
    name: 'Mùa Xuân — Hoa Anh Đào',
    emoji: '🌸',
    targetAura: 'Cute',
    themeGradient: 'from-pink-500 via-rose-400 to-amber-300',
    frameName: 'Khung Sân Khấu Cánh Đào',
    medalName: 'Huy Chương Xuân Hồng',
    rounds: [
      { round: 1, label: 'Vòng Sơ Loại', rivalName: 'Idol Momo', rivalCoord: 'Sakura Ribbon Coord', targetScore: 2200 },
      { round: 2, label: 'Vòng Bán Kết', rivalName: 'Idol Hana', rivalCoord: 'Petal Waltz PR Coord', targetScore: 2850 },
      { round: 3, label: 'Trận Chung Kết', rivalName: 'Nữ Hoàng Xuân Yume', rivalCoord: 'Blossom Dream SPR Coord', targetScore: 3450 },
    ],
  },
  {
    id: 'summer',
    name: 'Mùa Hạ — Đại Dương Lấp Lánh',
    emoji: '🌊',
    targetAura: 'Pop',
    themeGradient: 'from-sky-500 via-cyan-400 to-teal-400',
    frameName: 'Khung Sân Khấu Sóng Pha Lê',
    medalName: 'Huy Chương Hạ Xanh',
    rounds: [
      { round: 1, label: 'Vòng Sơ Loại', rivalName: 'Idol Sora', rivalCoord: 'Tropical Splash Coord', targetScore: 2300 },
      { round: 2, label: 'Vòng Bán Kết', rivalName: 'Idol Marina', rivalCoord: 'Coral Prism PR Coord', targetScore: 2950 },
      { round: 3, label: 'Trận Chung Kết', rivalName: 'Nữ Hoàng Hạ Natsuki', rivalCoord: 'Ocean Starlight SPR Coord', targetScore: 3550 },
    ],
  },
  {
    id: 'autumn',
    name: 'Mùa Thu — Vũ Điệu Lá Vàng',
    emoji: '🍁',
    targetAura: 'Sexy',
    themeGradient: 'from-amber-500 via-orange-500 to-rose-600',
    frameName: 'Khung Sân Khấu Hoàng Hôn',
    medalName: 'Huy Chương Thu Vàng',
    rounds: [
      { round: 1, label: 'Vòng Sơ Loại', rivalName: 'Idol Kaede', rivalCoord: 'Amber Velvet Coord', targetScore: 2350 },
      { round: 2, label: 'Vòng Bán Kết', rivalName: 'Idol Reina', rivalCoord: 'Crimson Maple PR Coord', targetScore: 3000 },
      { round: 3, label: 'Trận Chung Kết', rivalName: 'Nữ Hoàng Thu Mizuki', rivalCoord: 'Moonlit Autumn SPR Coord', targetScore: 3650 },
    ],
  },
  {
    id: 'winter',
    name: 'Mùa Đông — Cung Điện Băng Tuyết',
    emoji: '❄️',
    targetAura: 'Cool',
    themeGradient: 'from-indigo-600 via-blue-500 to-purple-600',
    frameName: 'Khung Sân Khấu Tuyết Băng',
    medalName: 'Huy Chương Đông Tuyết',
    rounds: [
      { round: 1, label: 'Vòng Sơ Loại', rivalName: 'Idol Yuki', rivalCoord: 'Snowflake Lace Coord', targetScore: 2450 },
      { round: 2, label: 'Vòng Bán Kết', rivalName: 'Idol Crystal', rivalCoord: 'Aurora Frost PR Coord', targetScore: 3150 },
      { round: 3, label: 'Trận Chung Kết', rivalName: 'Nữ Hoàng Đông Freya', rivalCoord: 'Diamond Blizzard SPR Coord', targetScore: 3800 },
    ],
  },
];

export const MAGAZINE_THEMES = [
  {
    id: 'rose-vogue',
    name: 'Rose Editorial',
    bgClass: 'from-rose-600 via-pink-500 to-amber-400',
    accentText: 'text-amber-200',
    stampText: 'PR EXCLUSIVE',
  },
  {
    id: 'indigo-galaxy',
    name: 'Galaxy Prism',
    bgClass: 'from-indigo-900 via-purple-700 to-pink-500',
    accentText: 'text-cyan-200',
    stampText: 'STARLIGHT EDITION',
  },
  {
    id: 'velvet-noir',
    name: 'Midnight Couture',
    bgClass: 'from-slate-950 via-purple-950 to-rose-900',
    accentText: 'text-amber-300',
    stampText: 'LIMITED COLLECTOR',
  },
  {
    id: 'pastel-dream',
    name: 'Sweet Macaron',
    bgClass: 'from-pink-400 via-fuchsia-400 to-indigo-400',
    accentText: 'text-yellow-100',
    stampText: 'LOVE DREAM ISSUE',
  },
] as const;

export const MAGAZINE_STICKERS = ['✨', '🦋', '👑', '💎', '🎀', '🌸', '⭐', '💖', '🪽', '🎵'];

export interface DailyHoroscopeFortune {
  dateKey: string;
  luckyAura: AikatsuAuraType;
  luckyBrand: string;
  luckyBrandEmoji: string;
  luckyColorName: string;
  luckyColorHex: string;
  cardTitle: string;
  fortuneMessage: string;
  bonusPercent: number;
}

function hashStringDeterministic(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getDailyCoordHoroscope(dateKey = getLocalDateKey(new Date())): DailyHoroscopeFortune {
  const seed = hashStringDeterministic(`lovedream-horoscope-${dateKey}`);
  const auras: AikatsuAuraType[] = ['Cute', 'Cool', 'Sexy', 'Pop'];
  const luckyAura = auras[seed % auras.length];
  const brand = AIKATSU_BRANDS[seed % AIKATSU_BRANDS.length] || AIKATSU_BRANDS[0];
  const palette = [
    { name: 'Hồng Anh Đào Pastel', hex: '#f43f5e' },
    { name: 'Xanh Pha Lê Ngân Hà', hex: '#4f46e5' },
    { name: 'Tím Hoa Oải Hương', hex: '#9333ea' },
    { name: 'Vàng Ánh Sao Mật Ong', hex: '#d97706' },
    { name: 'Xanh Ngọc Bích Sương Mai', hex: '#0ea5e9' },
  ];
  const chosenColor = palette[(seed >> 3) % palette.length];
  const titles = [
    'Lá Bài Tinh Tú Dẫn Lối',
    'Lá Bài Hồ Điệp Hoàng Kim',
    'Lá Bài Thiên Thần Sân Khấu',
    'Lá Bài Giấc Mơ Pha Lê',
    'Lá Bài Ruy-Băng May Mắn',
  ];
  const messages = [
    `Hôm nay khí chất ${luckyAura} đang toả sáng rực rỡ nhất! Phối ít nhất 1 thẻ hệ ${luckyAura} hoặc bộ ${brand.name} sẽ nhận ngay +30% thưởng Xu & điểm biểu diễn.`,
    `Ánh sao chiếu mệnh bộ sưu tập ${brand.name} — diện tông ${chosenColor.name} lên Sân Khấu Live hôm nay cực kỳ dễ bứt phá điểm Appeal kỷ lục!`,
    `Ngày vàng cho các nhà thiết kế Love Dream: phối trọn bộ 3 món TOPS · BOTTOMS · SHOES cùng phong cách ${luckyAura} sẽ hút trọn năng lượng lấp lánh của khán phòng!`,
  ];

  return {
    dateKey,
    luckyAura,
    luckyBrand: brand.name,
    luckyBrandEmoji: brand.emoji,
    luckyColorName: chosenColor.name,
    luckyColorHex: chosenColor.hex,
    cardTitle: titles[(seed >> 5) % titles.length],
    fortuneMessage: messages[(seed >> 2) % messages.length],
    bonusPercent: 30,
  };
}

export function getBrandAffinityLevel(xp: number): {
  level: number;
  currentInLevel: number;
  nextLevelXp: number;
  auraUnlocked: boolean;
  auraTitle: string;
} {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  const level = Math.min(10, 1 + Math.floor(safeXp / 150));
  const currentInLevel = level >= 10 ? 150 : safeXp % 150;
  const auraTitle =
    level >= 8
      ? 'Hào Quang Thiên Hà Vĩnh Cửu'
      : level >= 5
        ? 'Hào Quang Pha Lê Hoàng Gia'
        : level >= 3
          ? 'Hào Quang Ánh Sao Rực Rỡ'
          : 'Mở khoá ở Cấp 3';
  return {
    level,
    currentInLevel,
    nextLevelXp: 150,
    auraUnlocked: level >= 3,
    auraTitle,
  };
}

export interface DesignerOrderSpec {
  id: string;
  clientName: string;
  clientEmoji: string;
  title: string;
  requirementText: string;
  requiredCount: number;
  requiredAura?: AikatsuAuraType;
  requiredCategory?: 'Top' | 'Bottom' | 'Shoes';
  minTotalAppeal: number;
  rewardCoins: number;
  rewardExp: number;
  rewardEssence: number;
}

export function getDailyDesignerOrders(dateKey = getLocalDateKey(new Date())): DesignerOrderSpec[] {
  const seed = hashStringDeterministic(`lovedream-orders-${dateKey}`);
  const pool: DesignerOrderSpec[] = [
    {
      id: 'ord-cool-runway',
      clientName: 'Biên Tập Viên Iris',
      clientEmoji: '🦋',
      title: 'Đơn Hàng Đêm Sàn Diễn Cool',
      requirementText: 'Chọn 2 thẻ bất kỳ có ít nhất 1 thẻ hệ Cool và tổng AP ≥ 1.100',
      requiredCount: 2,
      requiredAura: 'Cool',
      minTotalAppeal: 1100,
      rewardCoins: 520,
      rewardExp: 340,
      rewardEssence: 25,
    },
    {
      id: 'ord-cute-tea',
      clientName: 'Tiểu Thư Mochi',
      clientEmoji: '🐰',
      title: 'Đơn Hàng Tiệc Trà Kẹo Ngọt',
      requirementText: 'Chọn 2 thẻ bất kỳ có ít nhất 1 thẻ hệ Cute và tổng AP ≥ 1.050',
      requiredCount: 2,
      requiredAura: 'Cute',
      minTotalAppeal: 1050,
      rewardCoins: 490,
      rewardExp: 320,
      rewardEssence: 25,
    },
    {
      id: 'ord-shoes-sparkle',
      clientName: 'Vũ Công Starlight',
      clientEmoji: '👠',
      title: 'Đơn Hàng Đôi Giày Ánh Sao',
      requirementText: 'Chọn 2 thẻ có ít nhất 1 thẻ SHOES (Giày) và tổng AP ≥ 1.150',
      requiredCount: 2,
      requiredCategory: 'Shoes',
      minTotalAppeal: 1150,
      rewardCoins: 560,
      rewardExp: 360,
      rewardEssence: 30,
    },
    {
      id: 'ord-royal-tops',
      clientName: 'Công Chúa Celeste',
      clientEmoji: '👑',
      title: 'Đơn Hàng Áo Trình Diễn Hoàng Gia',
      requirementText: 'Chọn 2 thẻ có ít nhất 1 thẻ TOPS (Áo) và tổng AP ≥ 1.150',
      requiredCount: 2,
      requiredCategory: 'Top',
      minTotalAppeal: 1150,
      rewardCoins: 620,
      rewardExp: 400,
      rewardEssence: 35,
    },
    {
      id: 'ord-sexy-gala',
      clientName: 'Ca Sĩ Velvet',
      clientEmoji: '💎',
      title: 'Đơn Hàng Đêm Nhạc Quyến Rũ',
      requirementText: 'Chọn 2 thẻ có ít nhất 1 thẻ hệ Sexy và tổng AP ≥ 1.100',
      requiredCount: 2,
      requiredAura: 'Sexy',
      minTotalAppeal: 1100,
      rewardCoins: 580,
      rewardExp: 380,
      rewardEssence: 30,
    },
  ];
  const rotated: DesignerOrderSpec[] = [];
  for (let i = 0; i < 4; i += 1) {
    rotated.push(pool[(seed + i) % pool.length]);
  }
  return rotated;
}
