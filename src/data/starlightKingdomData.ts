// STARLIGHT KINGDOM — COOKING & BAKING WORLD
// Complete Catalog: 456 Playable Minigames (6 Divisions × 76), 8 Currencies, 6 Rarities,
// 15 Reward Boxes, 7 Rank Grades, 7 Combos, 12 Player Ranks, 23 Shop Categories,
// 10 Shop Levels, 10 Leaderboards, 7 Seasons, 65 Achievements & 8 Seasonal Events.

import { ALL_DIVISION_EXPANSIONS, type ExpansionSeed } from './starlightExpansionData';

export type StarlightCurrencyId =
  | 'gold'
  | 'diamonds'
  | 'chefTokens'
  | 'bakingStars'
  | 'mixologyPoints'
  | 'reputationPoints'
  | 'eventTickets'
  | 'culinaryCrystals';

export type StarlightSpecialtyId =
  | 'cooking'
  | 'baking'
  | 'mixing'
  | 'restaurant'
  | 'creativity';

export type StarlightRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythical';

export type StarlightGrade = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export type StarlightDifficulty =
  | 'easy'
  | 'normal'
  | 'hard'
  | 'expert'
  | 'master'
  | 'legendary'
  | 'mythical';

export type StarlightDivisionId =
  | 'cooking'
  | 'baking'
  | 'drinks'
  | 'restaurant'
  | 'competition'
  | 'creative';

export type StarlightMechanicKind =
  | 'cooking-heat'
  | 'baking-craft'
  | 'mixology-pour'
  | 'restaurant-rush'
  | 'competition-duel'
  | 'creative-studio';

export type StarlightComboId =
  | 'perfect'
  | 'speed'
  | 'quality'
  | 'creative'
  | 'service'
  | 'daily'
  | 'master';

export interface CurrencyMeta {
  id: StarlightCurrencyId;
  nameEn: string;
  nameVi: string;
  emoji: string;
  shortLabel: string;
  colorClass: string;
  description: string;
  uses: string[];
}

export const STARLIGHT_CURRENCIES: CurrencyMeta[] = [
  {
    id: 'gold',
    nameEn: 'Gold Coins',
    nameVi: 'Tiền vàng',
    emoji: '🪙',
    shortLabel: 'Vàng',
    colorClass: 'text-amber-600 dark:text-amber-300',
    description: 'Đơn vị tiền tệ cơ bản và phổ biến nhất trong Cooking & Baking World.',
    uses: ['Mua nguyên liệu nấu ăn, làm bánh, pha chế', 'Mua dụng cụ & thiết bị', 'Mua công thức cơ bản', 'Mở rộng nhà hàng'],
  },
  {
    id: 'diamonds',
    nameEn: 'Diamonds',
    nameVi: 'Kim cương',
    emoji: '💎',
    shortLabel: 'Kim Cương',
    colorClass: 'text-sky-600 dark:text-sky-300',
    description: 'Đơn vị tiền tệ cao cấp dùng cho vật phẩm Epic, Legendary và rương cao cấp.',
    uses: ['Mua vật phẩm Epic & Legendary', 'Mở rương cao cấp', 'Trang phục đầu bếp độc quyền', 'Vật phẩm giới hạn'],
  },
  {
    id: 'chefTokens',
    nameEn: 'Chef Tokens',
    nameVi: 'Huy hiệu đầu bếp',
    emoji: '👨‍🍳',
    shortLabel: 'Chef Token',
    colorClass: 'text-orange-600 dark:text-orange-300',
    description: 'Tiền tệ chuyên ngành Cooking từ minigame nấu ăn và cuộc thi đầu bếp.',
    uses: ['Công thức nấu ăn đặc biệt', 'Nguyên liệu quốc tế cao cấp', 'Thiết bị bếp trưởng', 'Thưởng Cooking Master'],
  },
  {
    id: 'bakingStars',
    nameEn: 'Baking Stars',
    nameVi: 'Sao làm bánh',
    emoji: '⭐',
    shortLabel: 'Baking Star',
    colorClass: 'text-pink-600 dark:text-pink-300',
    description: 'Tiền tệ chuyên ngành Baking từ minigame nướng bánh và trang trí bánh.',
    uses: ['Công thức bánh cao cấp', 'Khuôn bánh đặc biệt', 'Máy nướng bánh chuyên nghiệp', 'Thưởng Baking Master'],
  },
  {
    id: 'mixologyPoints',
    nameEn: 'Mixology Points',
    nameVi: 'Điểm pha chế',
    emoji: '🍹',
    shortLabel: 'Mixology',
    colorClass: 'text-teal-600 dark:text-teal-300',
    description: 'Tiền tệ chuyên ngành Drink từ thử thách Barista và Mixology.',
    uses: ['Công thức đồ uống hiếm', 'Dụng cụ Bartender & máy pha chế', 'Ly cốc nghệ thuật', 'Phụ kiện quầy bar'],
  },
  {
    id: 'reputationPoints',
    nameEn: 'Reputation Points',
    nameVi: 'Điểm danh tiếng',
    emoji: '🏅',
    shortLabel: 'Danh Tiếng',
    colorClass: 'text-indigo-600 dark:text-indigo-300',
    description: 'Thể hiện uy tín và quy mô phát triển nhà hàng của bạn.',
    uses: ['Mở khóa khu vực kinh doanh', 'Khách hàng VIP', 'Danh hiệu quản lý', 'Sự kiện nhà hàng'],
  },
  {
    id: 'eventTickets',
    nameEn: 'Event Tickets',
    nameVi: 'Vé sự kiện',
    emoji: '🎟️',
    shortLabel: 'Vé Sự Kiện',
    colorClass: 'text-rose-600 dark:text-rose-300',
    description: 'Dùng để tham gia Lễ hội Ẩm thực và mở rương sự kiện theo mùa.',
    uses: ['Cooking / Baking / Drink Festival', 'Seasonal Events', 'Nhiệm vụ sự kiện', 'Đổi vật phẩm giới hạn'],
  },
  {
    id: 'culinaryCrystals',
    nameEn: 'Culinary Crystals',
    nameVi: 'Tinh thể ẩm thực',
    emoji: '🔮',
    shortLabel: 'Tinh Thể',
    colorClass: 'text-purple-600 dark:text-purple-300',
    description: 'Tiền tệ cực hiếm dành cho vật phẩm Mythical và công thức độc nhất.',
    uses: ['Đổi vật phẩm Mythical', 'Mở Mythical Reward Box', 'Công thức độc nhất', 'Trang phục & nội thất Mythical'],
  },
];

export const CURRENCIES_BY_ID = new Map<StarlightCurrencyId, CurrencyMeta>(
  STARLIGHT_CURRENCIES.map((c) => [c.id, c])
);

export interface SpecialtyMeta {
  id: StarlightSpecialtyId;
  nameEn: string;
  nameVi: string;
  emoji: string;
}

export const STARLIGHT_SPECIALTIES: SpecialtyMeta[] = [
  { id: 'cooking', nameEn: 'Cooking EXP', nameVi: 'Kinh Nghiệm Nấu Ăn', emoji: '🍳' },
  { id: 'baking', nameEn: 'Baking EXP', nameVi: 'Kinh Nghiệm Làm Bánh', emoji: '🎂' },
  { id: 'mixing', nameEn: 'Mixing EXP', nameVi: 'Kinh Nghiệm Pha Chế', emoji: '🧋' },
  { id: 'restaurant', nameEn: 'Restaurant EXP', nameVi: 'Kinh Nghiệm Nhà Hàng', emoji: '🏪' },
  { id: 'creativity', nameEn: 'Creativity EXP', nameVi: 'Kinh Nghiệm Sáng Tạo', emoji: '🌈' },
];

export interface RarityMeta {
  id: StarlightRarity;
  nameEn: string;
  nameVi: string;
  badgeClass: string;
  borderClass: string;
  textClass: string;
  valueMultiplier: number;
}

export const STARLIGHT_RARITIES: RarityMeta[] = [
  {
    id: 'common',
    nameEn: 'Common',
    nameVi: 'Phổ thông',
    badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    borderClass: 'border-slate-300 dark:border-slate-700',
    textClass: 'text-slate-600 dark:text-slate-300',
    valueMultiplier: 1,
  },
  {
    id: 'uncommon',
    nameEn: 'Uncommon',
    nameVi: 'Không phổ biến',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    borderClass: 'border-emerald-300 dark:border-emerald-700',
    textClass: 'text-emerald-600 dark:text-emerald-300',
    valueMultiplier: 1.5,
  },
  {
    id: 'rare',
    nameEn: 'Rare',
    nameVi: 'Quý hiếm',
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    borderClass: 'border-sky-300 dark:border-sky-700',
    textClass: 'text-sky-600 dark:text-sky-300',
    valueMultiplier: 2.4,
  },
  {
    id: 'epic',
    nameEn: 'Epic',
    nameVi: 'Cao cấp',
    badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300',
    borderClass: 'border-violet-300 dark:border-violet-700',
    textClass: 'text-violet-600 dark:text-violet-300',
    valueMultiplier: 4,
  },
  {
    id: 'legendary',
    nameEn: 'Legendary',
    nameVi: 'Huyền thoại',
    badgeClass: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
    borderClass: 'border-amber-400 dark:border-amber-600',
    textClass: 'text-amber-600 dark:text-amber-300',
    valueMultiplier: 7,
  },
  {
    id: 'mythical',
    nameEn: 'Mythical',
    nameVi: 'Thần thoại',
    badgeClass: 'bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950/60 dark:text-fuchsia-300',
    borderClass: 'border-fuchsia-400 dark:border-fuchsia-600',
    textClass: 'text-fuchsia-600 dark:text-fuchsia-300',
    valueMultiplier: 12,
  },
];

export const RARITIES_BY_ID = new Map<StarlightRarity, RarityMeta>(
  STARLIGHT_RARITIES.map((r) => [r.id, r])
);

export interface GradeMeta {
  grade: StarlightGrade;
  minScore: number;
  maxScore: number;
  labelVi: string;
  rewardMultiplier: number;
  colorClass: string;
}

export const STARLIGHT_GRADES: GradeMeta[] = [
  { grade: 'D', minScore: 0, maxScore: 199, labelVi: 'Khởi Đầu', rewardMultiplier: 0.65, colorClass: 'text-slate-500' },
  { grade: 'C', minScore: 200, maxScore: 349, labelVi: 'Đạt Chuẩn', rewardMultiplier: 0.85, colorClass: 'text-emerald-600' },
  { grade: 'B', minScore: 350, maxScore: 499, labelVi: 'Khá Tốt', rewardMultiplier: 1.0, colorClass: 'text-sky-600' },
  { grade: 'A', minScore: 500, maxScore: 649, labelVi: 'Xuất Sắc', rewardMultiplier: 1.25, colorClass: 'text-indigo-600' },
  { grade: 'S', minScore: 650, maxScore: 799, labelVi: 'Thượng Hạng', rewardMultiplier: 1.55, colorClass: 'text-violet-600' },
  { grade: 'SS', minScore: 800, maxScore: 899, labelVi: 'Siêu Phẩm', rewardMultiplier: 1.95, colorClass: 'text-amber-600' },
  { grade: 'SSS', minScore: 900, maxScore: 1000, labelVi: 'Hoàn Mỹ Tuyệt Đối', rewardMultiplier: 2.6, colorClass: 'text-fuchsia-600' },
];

export function computeStarlightGrade(totalScore: number): GradeMeta {
  const clamped = Math.max(0, Math.min(1000, Math.round(totalScore)));
  for (let i = STARLIGHT_GRADES.length - 1; i >= 0; i -= 1) {
    if (clamped >= STARLIGHT_GRADES[i].minScore) return STARLIGHT_GRADES[i];
  }
  return STARLIGHT_GRADES[0];
}

export interface DifficultyMeta {
  id: StarlightDifficulty;
  nameEn: string;
  nameVi: string;
  multiplier: number;
  timeLimitSec: number;
  targetSteps: number;
  colorClass: string;
}

export const STARLIGHT_DIFFICULTIES: DifficultyMeta[] = [
  { id: 'easy', nameEn: 'Easy', nameVi: 'Dễ', multiplier: 1.0, timeLimitSec: 45, targetSteps: 4, colorClass: 'text-emerald-600 dark:text-emerald-300' },
  { id: 'normal', nameEn: 'Normal', nameVi: 'Thường', multiplier: 1.35, timeLimitSec: 40, targetSteps: 5, colorClass: 'text-sky-600 dark:text-sky-300' },
  { id: 'hard', nameEn: 'Hard', nameVi: 'Khó', multiplier: 1.8, timeLimitSec: 36, targetSteps: 6, colorClass: 'text-indigo-600 dark:text-indigo-300' },
  { id: 'expert', nameEn: 'Expert', nameVi: 'Chuyên Gia', multiplier: 2.35, timeLimitSec: 32, targetSteps: 6, colorClass: 'text-violet-600 dark:text-violet-300' },
  { id: 'master', nameEn: 'Master', nameVi: 'Bậc Thầy', multiplier: 3.1, timeLimitSec: 28, targetSteps: 7, colorClass: 'text-amber-600 dark:text-amber-300' },
  { id: 'legendary', nameEn: 'Legendary', nameVi: 'Huyền Thoại', multiplier: 4.2, timeLimitSec: 25, targetSteps: 8, colorClass: 'text-orange-600 dark:text-orange-300' },
  { id: 'mythical', nameEn: 'Mythical', nameVi: 'Thần Thoại', multiplier: 5.8, timeLimitSec: 22, targetSteps: 8, colorClass: 'text-fuchsia-600 dark:text-fuchsia-300' },
];

export const DIFFICULTIES_BY_ID = new Map<StarlightDifficulty, DifficultyMeta>(
  STARLIGHT_DIFFICULTIES.map((d) => [d.id, d])
);

export interface ComboMeta {
  id: StarlightComboId;
  nameEn: string;
  nameVi: string;
  bonusPct: number;
  description: string;
}

export const STARLIGHT_COMBOS: ComboMeta[] = [
  { id: 'perfect', nameEn: 'Perfect Combo', nameVi: 'Chuỗi Hoàn Hảo', bonusPct: 35, description: 'Đạt hạng SSS hoặc điểm Chính xác >= 180.' },
  { id: 'speed', nameEn: 'Speed Combo', nameVi: 'Chuỗi Siêu Tốc', bonusPct: 25, description: 'Hoàn thành siêu nhanh với điểm Tốc độ >= 175.' },
  { id: 'quality', nameEn: 'Quality Combo', nameVi: 'Chuỗi Thượng Hạng', bonusPct: 25, description: 'Chất lượng món ăn đạt >= 175/200.' },
  { id: 'creative', nameEn: 'Creative Combo', nameVi: 'Chuỗi Sáng Tạo', bonusPct: 30, description: 'Điểm Sáng tạo & Trình bày >= 170.' },
  { id: 'service', nameEn: 'Perfect Service Combo', nameVi: 'Chuỗi Phục Vụ 5 Sao', bonusPct: 30, description: 'Hoàn tất mọi đơn hàng mà không bỏ sót.' },
  { id: 'daily', nameEn: 'Daily Combo', nameVi: 'Chuỗi Hàng Ngày', bonusPct: 20, description: 'Duy trì chuỗi chơi liên tiếp từ 3 ván trở lên.' },
  { id: 'master', nameEn: 'Master Combo', nameVi: 'Chuỗi Bậc Thầy', bonusPct: 50, description: 'Kích hoạt đồng thời từ 3 combo trở lên trong 1 ván.' },
];

export interface PlayerRankMeta {
  index: number;
  id: string;
  nameEn: string;
  nameVi: string;
  minTotalExp: number;
  emoji: string;
  perks: string;
}

export const STARLIGHT_PLAYER_RANKS: PlayerRankMeta[] = [
  { index: 1, id: 'novice-cook', nameEn: 'Novice Cook', nameVi: 'Đầu Bếp Tập Sự', minTotalExp: 0, emoji: '🥄', perks: 'Khởi đầu hành trình Starlight Kingdom' },
  { index: 2, id: 'apprentice-cook', nameEn: 'Apprentice Cook', nameVi: 'Đầu Bếp Học Việc', minTotalExp: 800, emoji: '🍳', perks: '+5% Gold Coins từ minigame' },
  { index: 3, id: 'junior-chef', nameEn: 'Junior Chef', nameVi: 'Phụ Bếp Tài Năng', minTotalExp: 2200, emoji: '🥗', perks: '+8% Specialty EXP' },
  { index: 4, id: 'skilled-chef', nameEn: 'Skilled Chef', nameVi: 'Đầu Bếp Lành Nghề', minTotalExp: 4800, emoji: '🥘', perks: 'Mở ưu đãi Shop Cấp 3' },
  { index: 5, id: 'professional-chef', nameEn: 'Professional Chef', nameVi: 'Đầu Bếp Chuyên Nghiệp', minTotalExp: 9000, emoji: '👨‍🍳', perks: '+12% Gold & Tokens' },
  { index: 6, id: 'expert-chef', nameEn: 'Expert Chef', nameVi: 'Chuyên Gia Ẩm Thực', minTotalExp: 16000, emoji: '🎂', perks: 'Tăng tỉ lệ rương Rare' },
  { index: 7, id: 'master-chef', nameEn: 'Master Chef', nameVi: 'Bậc Thầy Bếp Trưởng', minTotalExp: 26000, emoji: '⭐', perks: 'Mở quyền VIP Shop' },
  { index: 8, id: 'elite-chef', nameEn: 'Elite Chef', nameVi: 'Tinh Anh Ẩm Thực', minTotalExp: 40000, emoji: '🏅', perks: '+20% Điểm Xếp Hạng' },
  { index: 9, id: 'grand-chef', nameEn: 'Grand Chef', nameVi: 'Đại Bếp Trưởng', minTotalExp: 60000, emoji: '👑', perks: 'Tăng tỉ lệ rương Epic' },
  { index: 10, id: 'legendary-chef', nameEn: 'Legendary Chef', nameVi: 'Đầu Bếp Huyền Thoại', minTotalExp: 90000, emoji: '🔥', perks: '+30% thưởng Combo' },
  { index: 11, id: 'mythical-chef', nameEn: 'Mythical Chef', nameVi: 'Đầu Bếp Thần Thoại', minTotalExp: 135000, emoji: '🔮', perks: 'Tỉ lệ rơi Culinary Crystals' },
  { index: 12, id: 'ultimate-food-creator', nameEn: 'Ultimate Food Creator', nameVi: 'Đấng Sáng Tạo Ẩm Thực', minTotalExp: 200000, emoji: '🌟', perks: 'Tối thượng toàn vương quốc Starlight' },
];

export function getPlayerRankByExp(totalExp: number): PlayerRankMeta {
  for (let i = STARLIGHT_PLAYER_RANKS.length - 1; i >= 0; i -= 1) {
    if (totalExp >= STARLIGHT_PLAYER_RANKS[i].minTotalExp) {
      return STARLIGHT_PLAYER_RANKS[i];
    }
  }
  return STARLIGHT_PLAYER_RANKS[0];
}

export interface DivisionMeta {
  id: StarlightDivisionId;
  partLabel: string;
  nameEn: string;
  nameVi: string;
  emoji: string;
  specialty: StarlightSpecialtyId;
  primaryCurrency: StarlightCurrencyId;
  mechanic: StarlightMechanicKind;
  description: string;
}

export const STARLIGHT_DIVISIONS: DivisionMeta[] = [
  {
    id: 'cooking',
    partLabel: 'Khu I · 76 Game',
    nameEn: 'Cooking Challenges',
    nameVi: 'Thử Thách Nấu Ăn',
    emoji: '🍳',
    specialty: 'cooking',
    primaryCurrency: 'chefTokens',
    mechanic: 'cooking-heat',
    description: '76 thử thách nấu ăn đỉnh cao (#001–#020 & #121–#176): kiểm soát nhiệt độ, thứ tự nguyên liệu và thời gian hoàn mỹ.',
  },
  {
    id: 'baking',
    partLabel: 'Khu II · 76 Game',
    nameEn: 'Baking Challenges',
    nameVi: 'Thử Thách Làm Bánh',
    emoji: '🎂',
    specialty: 'baking',
    primaryCurrency: 'bakingStars',
    mechanic: 'baking-craft',
    description: '76 thử thách lò nướng & trang trí bánh ngọt (#021–#040 & #177–#232): từ Macaron, Tiramisu đến Bánh Cưới Hoàng Gia.',
  },
  {
    id: 'drinks',
    partLabel: 'Khu III · 76 Game',
    nameEn: 'Drinks & Mixology',
    nameVi: 'Pha Chế & Đồ Uống',
    emoji: '🧋',
    specialty: 'mixing',
    primaryCurrency: 'mixologyPoints',
    mechanic: 'mixology-pour',
    description: '76 màn Barista & Mixology (#041–#060 & #233–#288): cân chỉnh tỉ lệ tầng hương vị, nghệ thuật Latte và Trà Đạo.',
  },
  {
    id: 'restaurant',
    partLabel: 'Khu IV · 76 Game',
    nameEn: 'Restaurant Management',
    nameVi: 'Quản Lý Nhà Hàng',
    emoji: '🏪',
    specialty: 'restaurant',
    primaryCurrency: 'reputationPoints',
    mechanic: 'restaurant-rush',
    description: '76 màn vận hành nhà hàng (#061–#080 & #289–#344): từ Food Truck, Chợ Đêm đến Khách Sạn 5 Sao giờ cao điểm.',
  },
  {
    id: 'competition',
    partLabel: 'Khu V · 76 Game',
    nameEn: 'Food Competition',
    nameVi: 'Đấu Trường Ẩm Thực',
    emoji: '🏆',
    specialty: 'cooking',
    primaryCurrency: 'diamonds',
    mechanic: 'competition-duel',
    description: '76 giải đấu trí tuệ (#081–#100 & #345–#400): nếm vị bịt mắt, đấu giá nguyên liệu và chung kết MasterChef.',
  },
  {
    id: 'creative',
    partLabel: 'Khu VI · 76 Game',
    nameEn: 'Creative Food Games',
    nameVi: 'Sáng Tạo Nghệ Thuật Ẩm Thực',
    emoji: '🌈',
    specialty: 'creativity',
    primaryCurrency: 'culinaryCrystals',
    mechanic: 'creative-studio',
    description: '76 studio sáng tạo (#101–#120 & #401–#456): Ẩm thực Cầu Vồng, Điêu khắc, Bếp Vũ Trụ và Đảo Tráng Miệng.',
  },
];

export const DIVISIONS_BY_ID = new Map<StarlightDivisionId, DivisionMeta>(
  STARLIGHT_DIVISIONS.map((d) => [d.id, d])
);

export interface StarlightMinigameDef {
  id: string;
  code: number;
  codeStr: string;
  division: StarlightDivisionId;
  divisionIndex: number;
  specialty: StarlightSpecialtyId;
  mechanic: StarlightMechanicKind;
  nameEn: string;
  nameVi: string;
  emoji: string;
  tagline: string;
  ingredients: string[];
  baseGold: number;
  baseSpecialtyCurrency: number;
  baseExp: number;
  defaultUnlocked: boolean;
  requiredDivisionPlays: number;
  unlockCost: {
    currency: StarlightCurrencyId;
    amount: number;
  };
}

type RawGameTuple = [number, string, string, string, string, string[]];

const RAW_COOKING_GAMES: RawGameTuple[] = [
  [1, 'MasterChef Kitchen', 'Đầu Bếp Tài Ba', '👨‍🍳', 'Chế biến thực đơn 3 món chuẩn sao Michelin trước ban giám khảo.', ['Thịt thăn bò', 'Nấm Truffle', 'Bơ lạt', 'Rượu vang đỏ', 'Lá Rosemary', 'Muối hồng']],
  [2, 'Mystery Basket', 'Giỏ Nguyên Liệu Bí Ẩn', '🧺', 'Mở chiếc giỏ bí ẩn và kết hợp các nguyên liệu bất ngờ thành tuyệt phẩm.', ['Tôm sú', 'Xoài chín', 'Sốt chanh dây', 'Bột nghệ', 'Húng quế', 'Mật ong rừng']],
  [3, 'Speed Cooking', 'Siêu Tốc Nhà Bếp', '⚡', 'Xào nấu tốc độ cao khi đồng hồ đếm ngược từng giây.', ['Mì trứng', 'Thịt gà áp chảo', 'Cải thìa', 'Tỏi băm', 'Nước tương', 'Dầu mè']],
  [4, 'Perfect Steak', 'Bít Tết Hoàn Hảo', '🥩', 'Canh chuẩn độ chín Medium Rare với lớp vỏ xém bơ tỏi thơm lừng.', ['Bò Ribeye', 'Bơ thảo mộc', 'Tỏi nguyên tép', 'Tiêu đen', 'Cỏ xạ hương', 'Sốt tiêu xanh']],
  [5, 'Sushi Master', 'Nghệ Nhân Sushi', '🍣', 'Nắm cơm giấm chuẩn xác và cắt lát cá hồi tươi mịn như lụa.', ['Cá hồi Na Uy', 'Cơm giấm Nhật', 'Rong biển Nori', 'Wasabi tươi', 'Trứng cá hồi', 'Bơ sáp']],
  [6, 'Pizza Empire', 'Đế Chế Pizza', '🍕', 'Nhào đế mỏng giòn, phủ phô mai kéo sợi và nướng lò củi rực lửa.', ['Đế bột ủ lạnh', 'Sốt cà chua Ý', 'Phô mai Mozzarella', 'Xúc xích Pepperoni', 'Lá Basil', 'Dầu Olive']],
  [7, 'Asian Street Food', 'Ẩm Thực Đường Phố', '🍜', 'Chảo lửa rực hồng với hương vị đường phố châu Á đậm đà.', ['Bánh phở tươi', 'Bò tái', 'Hành phi', 'Gừng nướng', 'Quế hồi', 'Rau thơm']],
  [8, 'Soup Laboratory', 'Phòng Thí Nghiệm Súp', '🍲', 'Ninh nước dùng trong veo và cân bằng tầng hương vị hoàn hảo.', ['Bí đỏ Nhật', 'Kem tươi', 'Nước dùng gà', 'Hạt nhục đậu khấu', 'Bánh mì giòn', 'Hạt bí rang']],
  [9, 'BBQ Festival', 'Lễ Hội Nướng', '🍖', 'Quạt than hồng, quét sốt mật ong và nướng sườn vàng óng.', ['Sườn heo non', 'Sốt BBQ khói', 'Mật ong', 'Ớt chuông', 'Bắp Mỹ', 'Hành tây tím']],
  [10, 'Pasta Perfection', 'Mì Ý Hoàn Hảo', '🍝', 'Luộc mì Al Dente và hòa quyện sốt kem nấm phô mai béo ngậy.', ['Mì Fettuccine', 'Phô mai Parmesan', 'Kem béo', 'Thịt xông khói', 'Lòng đỏ trứng', 'Nấm mỡ']],
  [11, 'Royal Banquet', 'Yến Tiệc Hoàng Gia', '👑', 'Chuẩn bị bàn tiệc thượng hạng cho hoàng tộc Starlight Kingdom.', ['Tôm hùm bơ tỏi', 'Gan ngỗng áp chảo', 'Sốt rượu Champagne', 'Măng tây xanh', 'Vàng lá 24K', 'Khoai nghiền']],
  [12, 'One Ingredient Challenge', 'Một Nguyên Liệu', '🥔', 'Biến hóa duy nhất 1 nguyên liệu chủ đạo thành món ăn 5 sao.', ['Khoai tây Đà Lạt', 'Bơ chảy', 'Muối biển', 'Tiêu trắng', 'Hành lá', 'Phô mai bào']],
  [13, 'Cooking Without Recipe', 'Nấu Ăn Không Công Thức', '🎲', 'Dựa vào trực giác bếp trưởng để phối vị không cần sách vở.', ['Ức vịt', 'Cam vàng', 'Mật mía', 'Gừng tươi', 'Rượu Brandy', 'Khoai lang']],
  [14, "Grandma's Kitchen", 'Căn Bếp Bà Ngoại', '🏡', 'Tái hiện hương vị ấm áp đầy ký ức của bữa cơm gia đình.', ['Thịt ba chỉ', 'Trứng cút', 'Nước dừa tươi', 'Nước mắm nhĩ', 'Hành tím', 'Tiêu sọ']],
  [15, 'Seafood Master', 'Vua Hải Sản', '🦞', 'Xử lý hải sản tươi sống giữ trọn độ ngọt thanh của đại dương.', ['Cua hoàng đế', 'Sò điệp Nhật', 'Bơ chanh', 'Tỏi nướng', 'Ngò tây', 'Rượu trắng']],
  [16, 'Vegetarian Paradise', 'Thiên Đường Rau Củ', '🥗', 'Sáng tạo món chay thanh đạm, rực rỡ sắc màu và đầy dinh dưỡng.', ['Đậu hũ non', 'Nấm hương', 'Bông cải xanh', 'Hạt điều rang', 'Sốt mè rang', 'Cà rốt baby']],
  [17, 'Bento Box Designer', 'Hộp Cơm Nghệ Thuật', '🍱', 'Sắp xếp hộp cơm Bento cân đối dinh dưỡng và đáng yêu hết nấc.', ['Cơm trắng dẻo', 'Trứng cuộn Tamago', 'Gà Teriyaki', 'Cà chua bi', 'Rong biển cắt hình', 'Đậu Edamame']],
  [18, 'Food Rescue', 'Giải Cứu Nhà Bếp', '🚒', 'Xử lý nhanh món ăn sắp hỏng và biến nó thành siêu phẩm cứu nguy.', ['Nước cốt chanh', 'Bơ lạnh', 'Nước dùng đậm', 'Thảo mộc tươi', 'Kem chua', 'Bánh mì vụn']],
  [19, 'International Cuisine', 'Ẩm Thực Quốc Tế', '🌍', 'Chu du vòng quanh thế giới qua các tuyệt phẩm Á – Âu đặc sắc.', ['Cơm Paella', 'Nghệ tây Saffron', 'Mực tươi', 'Vẹm xanh', 'Ớt Paprika', 'Chanh vàng']],
  [20, 'Secret Chef', 'Đầu Bếp Bí Ẩn', '🎭', 'Chinh phục thực khách bí mật bằng món signature giấu tên.', ['Cá tuyết đen', 'Sốt Miso trắng', 'Củ sen giòn', 'Dầu Truffle', 'Rau mầm', 'Bọt chanh Yuzu']],
];

const RAW_BAKING_GAMES: RawGameTuple[] = [
  [21, 'Cake Master', 'Bậc Thầy Làm Bánh', '🎂', 'Đánh bông cốt bánh mềm mịn, chà láng kem phẳng như gương.', ['Bột mì số 8', 'Trứng gà tươi', 'Kem tươi Whipping', 'Vani Madagascar', 'Dâu tây tươi', 'Đường mịn']],
  [22, 'Wedding Cake Designer', 'Bánh Cưới Hoàng Gia', '💒', 'Xây tháp bánh cưới 5 tầng phủ hoa đường và ngọc trai ăn được.', ['Cốt bông lan vani', 'Kem bơ Ý', 'Đường Fondant', 'Hoa hồng đường', 'Ngọc trai bạc', 'Nhân mứt phúc bồn tử']],
  [23, 'Cupcake Factory', 'Nhà Máy Cupcake', '🧁', 'Nướng hàng loạt Cupcake nở tròn đều và bắt kem xoáy sắc màu.', ['Bột Cupcake', 'Bơ nhạt', 'Kem phô mai', 'Cốm cầu vồng', 'Sốt dâu', 'Cherry đỏ']],
  [24, 'Macaron Paradise', 'Thiên Đường Macaron', '🍬', 'Kỹ thuật Macaronage chuẩn xác tạo chân bánh ren mịn hoàn hảo.', ['Bột hạnh nhân mịn', 'Lòng trắng trứng', 'Đường bột', 'Màu pastel', 'Nhân Ganache', 'Mứt việt quất']],
  [25, 'Cookie Kingdom', 'Vương Quốc Bánh Quy', '🍪', 'Nướng bánh quy bơ thơm giòn rụm và vẽ Royal Icing sắc nét.', ['Bơ Đan Mạch', 'Bột mì đa dụng', 'Chip Socola', 'Đường nâu', 'Hạnh nhân lát', 'Royal Icing']],
  [26, 'Chocolate Art', 'Nghệ Thuật Chocolate', '🍫', 'Tempering Socola chuẩn nhiệt độ để tạo độ bóng gương tinh xảo.', ['Socola đen 70%', 'Bơ ca cao', 'Kem tươi', 'Hạt phỉ rang', 'Bột ca cao', 'Vàng lá']],
  [27, 'Donut Factory', 'Xưởng Bánh Donut', '🍩', 'Chiên bánh vòng phồng xốp, nhúng men dâu và rắc kẹo ngôi sao.', ['Bột bánh mì', 'Men nở', 'Men đường dâu', 'Socola trắng', 'Hạt dẻ cười', 'Kẹo cốm']],
  [28, 'Bread Bakery', 'Tiệm Bánh Mì', '🥖', 'Ủ bột Sourdough đúng giờ và nướng vỏ bánh giòn rụm thơm phức.', ['Bột mì nguyên cám', 'Men tự nhiên', 'Nước ấm', 'Muối biển', 'Bơ tỏi', 'Hạt mè']],
  [29, 'Dessert Tower', 'Tháp Tráng Miệng', '🗼', 'Xếp tháp bánh su kem Croquembouche cao vút phủ sợi đường caramel.', ['Vỏ bánh su giòn', 'Kem Custard', 'Đường Caramel', 'Hạnh nhân giòn', 'Socola chảy', 'Hoa ăn được']],
  [30, 'Mille Crepe Challenge', 'Bánh Ngàn Lớp', '🥞', 'Tráng từng lớp vỏ Crepe mỏng tang xen kẽ kem Matcha mịn màng.', ['Bột Crepe', 'Sữa tươi', 'Bột Matcha Uji', 'Kem tươi đánh bông', 'Đậu đỏ ngọt', 'Bơ chảy']],
  [31, 'Pudding Laboratory', 'Phòng Thí Nghiệm Pudding', '🍮', 'Đổ khuôn Pudding núng nính tan chảy cùng sốt Caramel hổ phách.', ['Sữa tươi nguyên kem', 'Lòng đỏ trứng', 'Caramel đắng nhẹ', 'Gelatin lá', 'Vani tươi', 'Xoài xay']],
  [32, 'Ice Cream Cake', 'Bánh Kem Lạnh', '🍨', 'Kết hợp cốt bánh lạnh sâu cùng 3 tầng kem Gelato không bị chảy.', ['Kem Vani Gelato', 'Kem Dâu rừng', 'Cốt bánh Brownie', 'Sốt Socola lạnh', 'Vụn Oreo', 'Quả mọng']],
  [33, 'Tiramisu Master', 'Nghệ Nhân Tiramisu', '☕', 'Nhúng bánh Ladyfinger vào Espresso đậm và phủ kem Mascarpone.', ['Bánh Ladyfinger', 'Phô mai Mascarpone', 'Cà phê Espresso', 'Rượu Rum nhẹ', 'Bột ca cao Ý', 'Lòng đỏ đánh']],
  [34, 'Pie & Tart Studio', 'Xưởng Bánh Tart', '🥧', 'Cán vỏ Tart giòn tan, nướng nhân trứng sữa hoặc trái cây tươi.', ['Vỏ bột ngàn lớp', 'Kem trứng', 'Việt quất tươi', 'Táo đỏ quế', 'Mứt mơ bóng', 'Đường bột']],
  [35, 'Halloween Cake', 'Bánh Ma Quái', '🎃', 'Tạo hình bánh bí ngô, mạng nhện kẹo kéo cực ma mị mà ngon tuyệt.', ['Bí ngô nghiền', 'Cốt Red Velvet', 'Kem than tre', 'Sốt dâu đỏ', 'Kẹo mắt ma', 'Socola đen']],
  [36, 'Christmas Bakery', 'Tiệm Bánh Giáng Sinh', '🎄', 'Nướng bánh khúc cây Bûche de Noël và nhà bánh gừng lung linh.', ['Bột gừng quế', 'Mật mía', 'Kem bơ Socola', 'Dâu tây tuyết', 'Đường bột tuyết', 'Kẹo gậy bạc hà']],
  [37, 'Dessert Plating', 'Nghệ Thuật Trình Bày', '🍽️', 'Trang trí đĩa tráng miệng như tác phẩm hội họa nhà hàng 3 sao.', ['Bánh Mousse xoài', 'Sốt quả mọng', 'Vụn bánh giòn', 'Lá bạc hà', 'Hoa pansy', 'Bọt sữa dừa']],
  [38, 'Blind Baking', 'Làm Bánh Bí Ẩn', '🙈', 'Cảm nhận độ bông bột và mùi thơm lò nướng mà không nhìn chỉ số.', ['Bột bí ẩn', 'Men tươi', 'Bơ lạt', 'Hương chanh', 'Sữa đặc', 'Đường tinh luyện']],
  [39, 'Giant Cake Challenge', 'Siêu Bánh Khổng Lồ', '🏰', 'Thi công chiếc bánh lâu đài Starlight khổng lồ nặng hàng trăm ký.', ['Cốt bánh đa tầng', 'Thùng kem tươi', 'Tấm Socola lớn', 'Trái cây nhiệt đới', 'Nơ đường Fondant', 'Pháo bông kem']],
  [40, 'Fantasy Dessert', 'Tráng Miệng Kỳ Ảo', '✨', 'Chế tác bánh ngân hà phát sáng với lớp gương Mirror Glaze.', ['Lớp gương Galaxy', 'Mousse việt quất', 'Thạch pha lê', 'Bụi nhũ ăn được', 'Ngôi sao đường', 'Kẹo bông gòn']],
];

const RAW_DRINKS_GAMES: RawGameTuple[] = [
  [41, 'Bubble Tea Master', 'Vua Trà Sữa', '🧋', 'Ủ trà đậm vị, nấu trân châu đường đen dẻo mềm chuẩn tỉ lệ vàng.', ['Trà đen Assam', 'Sữa tươi béo', 'Trân châu đường đen', 'Kem Cheese', 'Đá viên tinh khiết', 'Đường nâu']],
  [42, 'Coffee Barista', 'Nghệ Nhân Cà Phê', '☕', 'Chiết xuất Espresso lớp Crema dày mịn đúng 9 bar áp suất.', ['Hạt Arabica rang vừa', 'Nước lọc 92°C', 'Sữa đánh bọt', 'Siro Caramel', 'Bột quế', 'Đá bi']],
  [43, 'Latte Art Challenge', 'Nghệ Thuật Latte', '🎨', 'Rót sữa tạo hình Rosetta, Thiên Nga và Trái Tim sắc nét.', ['Shot Espresso đôi', 'Sữa tươi Microfoam', 'Bột ca cao vẽ', 'Sốt Socola vẽ', 'Ca đánh sữa', 'Ly gốm ấm']],
  [44, 'Smoothie Paradise', 'Thiên Đường Sinh Tố', '🍓', 'Xay nhuyễn trái cây tươi mát tạo lớp cầu vồng nhiều tầng.', ['Dâu tây Đà Lạt', 'Xoài cát Hòa Lộc', 'Chuối chín', 'Sữa chua Hy Lạp', 'Hạt Chia', 'Mật ong']],
  [45, 'Fresh Juice Bar', 'Quầy Nước Ép', '🍊', 'Ép lạnh giữ trọn vitamin từ trái cây và rau củ hữu cơ.', ['Cam vàng', 'Cà rốt tươi', 'Táo xanh', 'Gừng lát', 'Chanh dây', 'Lá bạc hà']],
  [46, 'Mocktail Master', 'Bậc Thầy Mocktail', '🍸', 'Lắc Shaker điêu luyện kết hợp thảo mộc, nước ép và Soda sủi bọt.', ['Nước ép lựu', 'Siro hoa đậu biếc', 'Chanh tươi', 'Soda lạnh', 'Hương thảo', 'Đá cầu']],
  [47, 'Lemonade Stand', 'Quầy Nước Chanh', '🍋', 'Pha chế ly nước chanh mát lạnh giải nhiệt mùa hè rực nắng.', ['Chanh vàng Mỹ', 'Đường phèn', 'Mật ong hoa nhãn', 'Sả đập dập', 'Đá bào', 'Vỏ chanh bào']],
  [48, 'Bubble Tea Laboratory', 'Phòng Thí Nghiệm Trà Sữa', '🧪', 'Thử nghiệm topping mới lạ: thạch pha lê, pudding trứng, khoai môn.', ['Trà Ô Long rang', 'Khoai môn nghiền', 'Thạch dừa', 'Pudding trứng', 'Trân châu trắng', 'Sữa yến mạch']],
  [49, 'Iced Coffee Challenge', 'Cà Phê Đá', '🧊', 'Pha Cold Brew ủ lạnh, Cà phê muối và Bạc xỉu 3 tầng mát rượi.', ['Cà phê phin đậm', 'Sữa đặc', 'Kem muối biển', 'Sữa tươi', 'Đá già', 'Siro hạt phỉ']],
  [50, 'Tea Ceremony', 'Nghệ Thuật Trà Đạo', '🍵', 'Đánh bọt Matcha bằng chổi Chasen chuẩn phong thái thanh tịnh.', ['Bột Matcha thượng hạng', 'Nước nóng 80°C', 'Chổi tre Chasen', 'Trà sen cổ thụ', 'Mứt gừng nhỏ', 'Ấm tử sa']],
  [51, 'Milkshake Factory', 'Nhà Máy Milkshake', '🥤', 'Xay kem sữa siêu sánh mịn cùng bánh quy, sốt kẹo và bông kem.', ['Kem Vani', 'Sữa nguyên kem', 'Bánh Oreo', 'Sốt Socola', 'Kem xịt Topping', 'Ống hút bánh quế']],
  [52, 'Soda Laboratory', 'Phòng Thí Nghiệm Soda', '🫧', 'Pha chế Italian Soda sủi bọt lấp lánh đủ tầng màu ngọc bích.', ['Soda có ga', 'Siro Blue Curacao', 'Siro dâu rừng', 'Chanh lát', 'Thạch nha đam', 'Đá viên']],
  [53, 'Boba Tower', 'Tháp Trà Sữa', '🗼', 'Hoàn thiện ly trà sữa khổng lồ full 6 tầng topping không tràn ly.', ['Trà sữa Matcha', 'Trân châu hoàng kim', 'Sương sáo', 'Đậu đỏ', 'Kem trứng cháy', 'Bánh flan']],
  [54, 'Tropical Drinks', 'Đồ Uống Nhiệt Đới', '🥥', 'Mang gió biển vào ly nước dừa dứa mát lịm trang trí ô nhỏ.', ['Nước dừa xiêm', 'Dứa chín ngọt', 'Xoài tươi', 'Sữa dừa', 'Chanh xanh', 'Hoa dâm bụt']],
  [55, 'Secret Recipe Drinks', 'Công Thức Bí Mật', '📜', 'Giải mã công thức pha chế cổ truyền chỉ lưu truyền trong hoàng cung.', ['Trà hoa hồng', 'Mật hoa oải hương', 'Nước ép vải', 'Siro vani đen', 'Đá khô tạo khói', 'Nhũ ngọc trai']],
  [56, 'Juice Art', 'Nghệ Thuật Trang Trí Đồ Uống', '🌺', 'Tỉa trái cây và xếp tầng màu sắc cho ly đồ uống chuẩn nhiếp ảnh.', ['Dưa hấu đỏ', 'Kiwi xanh', 'Thanh long ruột đỏ', 'Cam cắt lát', 'Lá húng lủi', 'Đường viền ly']],
  [57, 'Frozen Drinks', 'Đồ Uống Đá Xay', '❄️', 'Xay tuyết mịn sánh không tách nước với lớp kem tươi bồng bềnh.', ['Đá xay mịn', 'Bột Frappe', 'Sốt Caramel', 'Socola chip', 'Sữa tươi', 'Kem tươi']],
  [58, 'Seasonal Beverage', 'Đồ Uống Theo Mùa', '🍂', 'Pha Pumpkin Spice mùa thu, Ca cao nóng mùa đông và Trà đào mùa hè.', ['Trà đào cam sả', 'Sốt bí ngô quế', 'Ca cao Bỉ', 'Marshmallow nướng', 'Hoa anh đào muối', 'Sữa nóng']],
  [59, 'World Tea Collection', 'Bộ Sưu Tập Trà', '🫖', 'Pha chuẩn nhiệt độ cho Trà Earl Grey, Chai Ấn Độ và Trà Shan Tuyết.', ['Trà Earl Grey', 'Trà Masala Chai', 'Trà Hoa Cúc', 'Sữa ấm', 'Thảo quả & quế', 'Mật ong']],
  [60, 'Ultimate Barista', 'Siêu Đầu Bếp Pha Chế', '👑', 'Vòng thi đỉnh cao: pha liên tiếp 3 thức uống chữ ký hoàn hảo.', ['Cold Brew Nitro', 'Matcha Latte 3 tầng', 'Mocktail Starlight', 'Bọt khí cam', 'Đá pha lê', 'Vàng lá']],
];

const RAW_RESTAURANT_GAMES: RawGameTuple[] = [
  [61, 'Tiny Restaurant', 'Nhà Hàng Nhỏ', '🏠', 'Khởi nghiệp với quán ăn ấm cúng 4 bàn và chinh phục từng thực khách.', ['Đơn cơm nóng', 'Canh chua', 'Trà đá', 'Khăn lạnh', 'Món tráng miệng', 'Hóa đơn']],
  [62, 'Five-Star Restaurant', 'Nhà Hàng 5 Sao', '🌟', 'Phục vụ thực khách thượng lưu với chuẩn mực Fine Dining không tì vết.', ['Khai vị Caviar', 'Món chính Steak', 'Rượu nho ủ', 'Tráng miệng Mousse', 'Khăn trải bàn lụa', 'Đánh giá 5 sao']],
  [63, 'Food Truck Adventure', 'Xe Bán Đồ Ăn', '🚚', 'Lái xe ẩm thực xuyên thành phố, phục vụ Burger & Taco cực nhanh.', ['Burger bò phô mai', 'Taco giòn', 'Khoai tây chiên', 'Sốt cay', 'Nước chanh', 'Túi mang đi']],
  [64, 'Café Simulator', 'Quản Lý Quán Cà Phê', '☕', 'Điều phối quầy Barista, bánh ngọt tủ kính và bàn ngồi thư giãn.', ['Latte nóng', 'Croissant bơ', 'Bánh Tiramisu', 'Trà trái cây', 'Nhạc Jazz', 'Wifi khách']],
  [65, 'Bakery Tycoon', 'Đế Chế Tiệm Bánh', '🥐', 'Mở rộng dây chuyền lò nướng phục vụ hàng trăm khách mỗi sáng.', ['Bánh mì Baguette', 'Bánh kem sinh nhật', 'Hộp Macaron', 'Donut socola', 'Túi giấy', 'Đơn đặt trước']],
  [66, 'Night Market', 'Chợ Đêm Ẩm Thực', '🏮', 'Quản lý gian hàng chợ đêm rực rỡ ánh đèn và dòng khách tấp nập.', ['Xiên nướng', 'Bánh tráng nướng', 'Trà sữa trân châu', 'Bạch tuộc nướng', 'Chè thái', 'Tiền lẻ']],
  [67, 'Restaurant Rush', 'Giờ Cao Điểm', '⏰', 'Bình tĩnh xử lý cơn bão đơn hàng vào khung giờ trưa đông nghẹt.', ['Combo trưa', 'Mì xào nhanh', 'Súp nóng', 'Nước ép', 'Bàn đặt VIP', 'Dọn bàn nhanh']],
  [68, 'Food Court Manager', 'Quản Lý Khu Ẩm Thực', '🏬', 'Điều hành đồng thời 4 quầy Á, Âu, Bánh ngọt và Trà sữa.', ['Quầy Sushi', 'Quầy Pizza', 'Quầy Phở', 'Quầy Trà sữa', 'Khay thức ăn', 'Thẻ chờ']],
  [69, 'Hotel Kitchen', 'Nhà Bếp Khách Sạn', '🏨', 'Phục vụ Buffet sáng và Room Service 24/7 cho khách sạn hạng sang.', ['Buffet trứng ốp la', 'Khay trái cây', 'Room Service Steak', 'Bánh ngọt chiều', 'Cà phê ấm', 'Xe đẩy bạc']],
  [70, 'School Canteen', 'Căn Tin Trường Học', '🏫', 'Chuẩn bị suất cơm dinh dưỡng, ngon miệng và siêu nhanh giờ ra chơi.', ['Suất cơm gà', 'Canh rau củ', 'Sữa tươi', 'Bánh mì kẹp', 'Trái cây', 'Khay chia ngăn']],
  [71, 'Food Delivery', 'Giao Đồ Ăn', '🛵', 'Đóng gói chống tràn và điều phối shipper giao nóng hổi đúng hẹn.', ['Hộp giữ nhiệt', 'Đơn Pizza nóng', 'Ly trà sữa bọc kín', 'Bản đồ tuyến ngắn', 'Giấy ăn & sốt', 'Xác nhận giao']],
  [72, 'Luxury Dessert Café', 'Tiệm Tráng Miệng Sang Trọng', '🍰', 'Phục vụ set Trà Chiều 3 tầng quý tộc trong không gian pha lê.', ['Tháp trà chiều', 'Scone mứt dâu', 'Macaron vàng', 'Trà hoa hồng', 'Ấm sứ xương', 'Bánh Mousse']],
  [73, 'Beach Restaurant', 'Nhà Hàng Ven Biển', '🏖️', 'Đón gió biển với thực đơn hải sản nướng và đồ uống nhiệt đới.', ['Hải sản nướng bơ', 'Dừa tươi lạnh', 'Salad rong nho', 'Sò điệp phô mai', 'Mocktail biển xanh', 'Bàn view hoàng hôn']],
  [74, 'Food Festival Manager', 'Quản Lý Lễ Hội Ẩm Thực', '🎪', 'Tổ chức khu lễ hội hàng nghìn khách với gian hàng từ 6 châu lục.', ['Gian hàng BBQ', 'Gian hàng Bánh ngọt', 'Sân khấu đầu bếp', 'Vé thử món', 'Quầy giải khát', 'Cúp lễ hội']],
  [75, 'Restaurant Renovation', 'Cải Tạo Nhà Hàng', '🛠️', 'Nâng cấp nội thất, ánh sáng và bếp mở để tăng điểm Danh Tiếng.', ['Đèn chùm pha lê', 'Bếp công nghiệp', 'Bàn gỗ sồi', 'Tủ bánh kính cong', 'Cây xanh trang trí', 'Biển hiệu mới']],
  [76, 'Chef Hiring', 'Tuyển Dụng Đầu Bếp', '📋', 'Phân công đúng Bếp trưởng, Thợ bánh và Barista vào vị trí tối ưu.', ['Bếp trưởng Á', 'Nghệ nhân Bánh', 'Barista tốc độ', 'Quản lý sảnh', 'Phụ bếp chăm chỉ', 'Lịch ca làm']],
  [77, 'Menu Designer', 'Nhà Thiết Kế Thực Đơn', '📖', 'Phối hợp món bán chạy, món theo mùa và giá bán tối ưu lợi nhuận.', ['Món Signature', 'Combo gia đình', 'Thực đơn chay', 'Tráng miệng mùa lễ', 'Đồ uống đi kèm', 'Bảng giá vàng']],
  [78, 'Food Budget Challenge', 'Thử Thách Ngân Sách', '💰', 'Quản lý chi phí nguyên liệu thông minh để đạt lợi nhuận kỷ lục.', ['Nhập sỉ rau củ', 'Tối ưu tồn kho', 'Giảm hao hụt', 'Combo tiết kiệm', 'Sổ kế toán', 'Lợi nhuận ròng']],
  [79, 'Restaurant Competition', 'Đại Chiến Nhà Hàng', '⚔️', 'Đua điểm hài lòng khách hàng trực tiếp với nhà hàng đối thủ.', ['Thực đơn đối kháng', 'Tốc độ ra món', 'Chất lượng 5 sao', 'Khách VIP ghé thăm', 'Món tráng miệng tặng', 'Điểm bình chọn']],
  [80, 'Grand Opening', 'Khai Trương Nhà Hàng', '🎉', 'Đêm khai trương rực rỡ pháo hoa đón báo chí và thực khách danh dự.', ['Cắt băng khánh thành', 'Tiệc Cocktail', 'Thực đơn khai trương', 'Quà lưu niệm bánh', 'Chụp ảnh báo chí', 'Sổ vàng chúc mừng']],
];

const RAW_COMPETITION_GAMES: RawGameTuple[] = [
  [81, 'MasterChef Tournament', 'Giải Đấu MasterChef', '🏆', 'Vượt qua 5 vòng loại trực tiếp để nâng chiếc cúp MasterChef Starlight.', ['Đề bài vòng loại', 'Kỹ thuật dao', 'Cân bằng vị', 'Trình bày nghệ thuật', 'Thuyết trình món']],
  [82, 'Mystery Ingredient', 'Nguyên Liệu Bí Ẩn', '❓', 'Nhận diện và tỏa sáng với nguyên liệu quý hiếm được công bố phút chót.', ['Nấm Matsutake', 'Trứng cá tầm', 'Hoa nghệ tây', 'Chanh ngón tay', 'Phô mai Burrata']],
  [83, 'Blind Taste Test', 'Thử Thách Nếm Vị', '👅', 'Đoán chính xác nguyên liệu và gia vị ẩn giấu trong món ăn thượng hạng.', ['Vị Umami', 'Hương hồi quế', 'Chua thanh Yuzu', 'Béo bơ cháy', 'Cay nồng tiêu Tứ Xuyên']],
  [84, 'Food Memory', 'Trí Nhớ Ẩm Thực', '🧠', 'Ghi nhớ chính xác thứ tự công thức dài và tái hiện không sai 1 bước.', ['Công thức cổ điển', 'Tỉ lệ gia vị', 'Nhiệt độ lò', 'Thời gian ủ', 'Lớp trang trí']],
  [85, 'Recipe Puzzle', 'Giải Đố Công Thức', '🧩', 'Ghép các mảnh nguyên liệu và phương pháp nấu thành công thức chuẩn.', ['Kỹ thuật Sous-vide', 'Nhũ hóa sốt', 'Đánh bông Meringue', 'Caramel hóa', 'Ủ men lạnh']],
  [86, 'Cooking Relay', 'Tiếp Sức Nhà Bếp', '🏃', 'Chuyển giao nhịp nhàng từng công đoạn sơ chế, nấu chính và ra đĩa.', ['Sơ chế tốc độ', 'Áp chảo chính xác', 'Pha sốt mịn', 'Trình bày đĩa nóng', 'Kiểm duyệt bếp trưởng']],
  [87, 'Chef Duel', 'Đấu Tay Đôi Đầu Bếp', '⚔️', 'So tài 1v1 trực diện với đối thủ xứng tầm trên sân khấu ánh sáng.', ['Đòn mở màn', 'Kỹ thuật nâng cao', 'Hương vị bứt phá', 'Nước rút phút cuối', 'Điểm giám khảo']],
  [88, 'Dessert Battle', 'Đại Chiến Tráng Miệng', '🍰', 'Tranh tài tạo nên món tráng miệng ngọt thanh, kết cấu nhiều tầng.', ['Tầng giòn Crumble', 'Tầng mềm Mousse', 'Nhân chảy Lava', 'Lớp tráng gương', 'Trang trí đường kéo']],
  [89, 'Drink Battle', 'Đại Chiến Pha Chế', '🍹', 'Đấu trường Mixology cân não về hương thơm, tầng màu và hậu vị.', ['Hương đầu tươi mát', 'Vị giữa hài hòa', 'Hậu vị lắng đọng', 'Khói hương thảo', 'Kỹ thuật lắc Flair']],
  [90, 'Speed Cake Decorating', 'Trang Trí Bánh Tốc Độ', '🎀', 'Bắt hoa kem và phủ trang trí hoàn mỹ trong thời gian siêu ngắn.', ['Chà láng phẳng', 'Viền sò cổ điển', 'Hoa hồng kem bơ', 'Chữ socola nét mảnh', 'Rắc nhũ sao']],
  [91, 'Perfect Plating', 'Trình Bày Hoàn Hảo', '🍽️', 'Áp dụng tỉ lệ vàng, điểm nhấn màu sắc và khoảng trống nghệ thuật.', ['Đĩa gốm tối màu', 'Vệt sốt mượt', 'Xếp tầng cao độ', 'Rau mầm điểm xuyết', 'Cân đối thị giác']],
  [92, 'Food Photography', 'Nhiếp Ảnh Ẩm Thực', '📸', 'Chọn góc máy, ánh sáng và đạo cụ để món ăn trông hấp dẫn nhất.', ['Ánh sáng tự nhiên', 'Góc chụp 45 độ', 'Khói nóng bốc lên', 'Đạo cụ khăn lanh', 'Bố cục 1/3']],
  [93, 'Secret Customer', 'Khách Hàng Bí Mật', '🕵️', 'Làm hài lòng nhà phê bình ẩm thực ẩn danh cực kỳ khó tính.', ['Phục vụ tinh tế', 'Nhiệt độ món chuẩn', 'Vị nguyên bản', 'Lời giới thiệu món', 'Điểm bí mật 10/10']],
  [94, 'International Chef Battle', 'Đại Chiến Đầu Bếp Quốc Tế', '🌐', 'Giao lưu kỹ nghệ ẩm thực Pháp, Nhật, Ý, Việt và Mexico.', ['Tinh hoa Pháp', 'Chuẩn mực Nhật', 'Đam mê Ý', 'Cân bằng Việt', 'Sắc vị Mexico']],
  [95, 'Three-Course Challenge', 'Thử Thách Ba Món', '🍽️', 'Hoàn thiện trọn bộ Khai vị – Món chính – Tráng miệng liền mạch.', ['Khai vị thanh nhẹ', 'Món chính đậm đà', 'Tráng miệng bay bổng', 'Đồ uống kết nối', 'Nhịp ra món chuẩn']],
  [96, 'Ingredient Auction', 'Đấu Giá Nguyên Liệu', '🔨', 'Cân đo ngân sách thông minh để giành lấy nguyên liệu thượng hạng.', ['Tôm hùm Alaska', 'Bò Wagyu A5', 'Nấm Truffle trắng', 'Vani Tahiti', 'Trà Gyokuro']],
  [97, "Chef's Creativity", 'Sáng Tạo Đầu Bếp', '💡', 'Phá vỡ khuôn mẫu với kỹ thuật Ẩm thực phân tử đầy kinh ngạc.', ['Trứng cá vị xoài', 'Bọt khí húng quế', 'Khói Nitơ lỏng', 'Gel trong suốt', 'Kết cấu tương phản']],
  [98, 'Food Quiz Show', 'Đố Vui Ẩm Thực', '🎤', 'Trả lời siêu tốc các câu hỏi kiến thức bếp núc, làm bánh và pha chế.', ['Nhiệt độ đường', 'Nguồn gốc món ăn', 'Kỹ thuật nướng', 'Cặp gia vị vàng', 'Văn hóa trà']],
  [99, 'Impossible Recipe', 'Công Thức Khó Nhằn', '🔥', 'Chinh phục những món nổi tiếng khó nhất thế giới như Soufflé & Croissant.', ['Soufflé nở cao', 'Croissant 27 lớp', 'Beef Wellington', 'Opera 7 tầng', 'Canelé vỏ giòn']],
  [100, 'Grand Culinary Championship', 'Giải Vô Địch Ẩm Thực', '👑', 'Chung kết tối thượng toàn Starlight Kingdom tìm ra Huyền Thoại Ẩm Thực.', ['Vòng Nấu Ăn', 'Vòng Làm Bánh', 'Vòng Pha Chế', 'Vòng Sáng Tạo', 'Ngôi Vương Starlight']],
];

const RAW_CREATIVE_GAMES: RawGameTuple[] = [
  [101, 'Rainbow Food', 'Ẩm Thực Cầu Vồng', '🌈', 'Phối 7 sắc cầu vồng tự nhiên từ rau củ và trái cây vào món ăn rực rỡ.', ['Đỏ dâu tây', 'Cam xoài', 'Vàng chanh', 'Xanh Matcha', 'Lam đậu biếc', 'Tím khoai môn']],
  [102, 'Food Sculptor', 'Điêu Khắc Thực Phẩm', '🗿', 'Chạm khắc dưa hấu, băng đá và Socola thành tác phẩm sống động.', ['Dưa hấu điêu khắc', 'Khối Socola nghệ thuật', 'Cà rốt hoa hồng', 'Đường thổi thủy tinh', 'Dao tỉa tinh xảo', 'Bệ trưng bày']],
  [103, 'Miniature Kitchen', 'Nhà Bếp Tí Hon', '🔍', 'Nấu những chiếc bánh Pancake và nồi lẩu siêu nhỏ xinh vừa đầu ngón tay.', ['Chảo mini', 'Trứng cút tí hon', 'Bánh kem 2cm', 'Chén sứ mini', 'Bếp nến nhỏ', 'Nhíp gắp tinh tế']],
  [104, 'Giant Food', 'Ẩm Thực Khổng Lồ', '🦖', 'Tạo nên chiếc Pizza, Hamburger và ly Trà Sữa ngoại cỡ siêu ấn tượng.', ['Đế bánh siêu đại', 'Phô mai thác đổ', 'Gấp 10 lần topping', 'Lò nướng khổng lồ', 'Khay phục vụ đại', 'Cờ kỷ lục']],
  [105, 'Food Decoration Studio', 'Studio Trang Trí Món Ăn', '🎀', 'Thiết kế phụ kiện, ruy băng đường và lá vàng cho từng kiệt tác.', ['Hoa đường thủ công', 'Nhũ ánh sao', 'Vẽ cọ thực phẩm', 'Ruy băng Fondant', 'Kẹo thủy tinh', 'Khung đĩa vàng']],
  [106, 'Fantasy Restaurant', 'Nhà Hàng Cổ Tích', '🧚', 'Sáng tạo thực đơn tiên nữ, bánh nấm phát sáng và trà sương mai.', ['Bánh nấm cổ tích', 'Trà sương tinh linh', 'Bụi tiên ngọt ngào', 'Kẹo cánh bướm', 'Táo mật phù thủy', 'Đĩa lá sen vàng']],
  [107, 'Underwater Café', 'Quán Cà Phê Đại Dương', '🧜‍♀️', 'Pha chế đồ uống ngọc trai và bánh san hô giữa lòng biển xanh lung linh.', ['Thạch đại dương', 'Bánh vỏ sò ngọc trai', 'Latte sóng biển', 'Kẹo sao biển', 'Soda san hô', 'Bọt biển muối']],
  [108, 'Space Kitchen', 'Nhà Bếp Vũ Trụ', '🚀', 'Sáng tạo bánh hành tinh, kẹo thiên thạch và trà sữa dải ngân hà.', ['Bánh hành tinh Sao Thổ', 'Trà sữa Ngân Hà', 'Kẹo thiên thạch giòn', 'Kem không trọng lực', 'Sốt ánh trăng', 'Ngôi sao lấp lánh']],
  [109, 'Flower Dessert', 'Tráng Miệng Hoa', '🌸', 'Kết hợp hoa anh đào, hoa hồng và hoa cúc vào bánh thạch 3D tinh khiết.', ['Thạch hoa 3D', 'Bánh Mousse Anh Đào', 'Trà Hoa Nhài', 'Cánh hoa kết tinh', 'Mật hoa oải hương', 'Khuôn cánh sen']],
  [110, 'Animal Cake', 'Bánh Động Vật', '🐻', 'Tạo hình bánh gấu bông, mèo ngủ, thỏ trắng và cún con siêu cưng.', ['Bánh gấu Socola', 'Mousse mèo trắng', 'Cupcake tai thỏ', 'Macaron gà con', 'Kem lông xù', 'Mắt hạt socola']],
  [111, 'Food Coloring', 'Thử Thách Phối Màu', '🎨', 'Pha bảng màu tự nhiên đạt độ hài hòa pastel & tương phản đỉnh cao.', ['Sắc hồng dâu', 'Sắc xanh bạc hà', 'Sắc vàng nghệ', 'Sắc tím việt quất', 'Sắc kem vani', 'Bảng phối màu']],
  [112, 'Picnic Basket', 'Giỏ Đồ Picnic', '🧺', 'Chuẩn bị giỏ dã ngoại hoàn hảo với bánh Sandwich, Tart trái cây và nước chanh.', ['Sandwich tam giác', 'Tart dâu tươi', 'Bình nước chanh hồng', 'Bánh quy bơ', 'Khăn caro', 'Trái cây cắt sẵn']],
  [113, 'Romantic Dinner', 'Bữa Tối Lãng Mạn', '🕯️', 'Thiết kế bữa tối ánh nến ngọt ngào với món Âu và bánh trái tim.', ['Bít tết ánh nến', 'Mì Ý sốt kem', 'Mocktail hoa hồng', 'Bánh Mousse trái tim', 'Dâu phủ Socola', 'Nến thơm']],
  [114, 'Food Gift Box', 'Hộp Quà Ẩm Thực', '🎁', 'Đóng gói hộp bánh kẹo thủ công sang trọng để trao tặng yêu thương.', ['Hộp lụa Starlight', '12 vị Macaron', 'Socola Nama', 'Bánh quy bơ hoa', 'Thiệp chúc mừng', 'Nơ ruy băng']],
  [115, 'Seasonal Cake Designer', 'Bánh Theo Mùa', '🍂', 'Thiết kế 4 bộ sưu tập bánh Xuân Hoa, Hạ Biển, Thu Lá và Đông Tuyết.', ['Bánh Hoa Xuân', 'Bánh Sóng Hạ', 'Bánh Lá Thu', 'Bánh Tuyết Đông', 'Nhân mứt theo mùa', 'Đế bánh nghệ thuật']],
  [116, 'Edible Art Gallery', 'Phòng Trưng Bày Nghệ Thuật', '🖼️', 'Biến những bức tranh danh họa thành kiệt tác bánh kem ăn được.', ['Bánh Đêm Đầy Sao', 'Tranh kẹo hoa hướng dương', 'Tượng Socola cổ điển', 'Khung tranh bánh quy', 'Sốt màu nước', 'Ánh đèn triển lãm']],
  [117, 'Food Truck Racing', 'Đua Xe Ẩm Thực', '🏎️', 'Vừa tăng tốc qua các trạm dừng vừa hoàn thiện món ăn nóng hổi.', ['Nhiên liệu hương vị', 'Bánh kẹp tốc độ', 'Soda tăng lực', 'Trạm tiếp nguyên liệu', 'Combo về đích', 'Cúp đường đua']],
  [118, 'Cooking Treasure Hunt', 'Truy Tìm Kho Báu Ẩm Thực', '🗺️', 'Giải bản đồ cổ tìm gia vị huyền thoại ẩn giấu khắp Starlight Kingdom.', ['Bản đồ gia vị cổ', 'Hạt tiêu vàng', 'Mật ong ánh sao', 'Vani hoàng gia', 'Muối pha lê', 'Rương công thức cổ']],
  [119, 'Dream Dessert Island', 'Đảo Tráng Miệng', '🏝️', 'Xây dựng hòn đảo kỳ diệu với thác Socola, đồi kem tươi và rừng kẹo bông.', ['Thác Socola ấm', 'Đồi kem Vani', 'Cây kẹo bông', 'Bờ cát đường nâu', 'Cầu bánh quế', 'Lâu đài kem']],
  [120, 'Ultimate Food Creator', 'Nhà Sáng Tạo Ẩm Thực', '🌟', 'Hợp nhất toàn bộ tinh hoa Nấu Ăn, Làm Bánh & Pha Chế thành kiệt tác tối thượng.', ['Tinh hoa Bếp Trưởng', 'Phép màu Lò Nướng', 'Hương vị Mixology', 'Nghệ thuật Trình Bày', 'Ánh sáng Starlight', 'Vương miện Sáng Tạo']],
];

function computeUnlockMeta(
  division: StarlightDivisionId,
  idxInDivision: number,
  primaryCurrency: StarlightCurrencyId
): {
  defaultUnlocked: boolean;
  requiredDivisionPlays: number;
  unlockCost: { currency: StarlightCurrencyId; amount: number };
} {
  if (idxInDivision < 10) {
    return {
      defaultUnlocked: true,
      requiredDivisionPlays: 0,
      unlockCost: { currency: 'gold', amount: 0 },
    };
  }
  const tierOffset = idxInDivision - 10; // 0..65 (66 locked games per division)
  const requiredDivisionPlays = Math.max(1, Math.min(48, Math.ceil((tierOffset + 1) * 0.72)));

  let unlockCost: { currency: StarlightCurrencyId; amount: number };
  if (tierOffset % 3 === 0 || (division === 'creative' && tierOffset < 26)) {
    unlockCost = {
      currency: 'gold',
      amount: 220 + tierOffset * 32,
    };
  } else if (division === 'competition' || division === 'creative') {
    if (tierOffset >= 48) {
      unlockCost = {
        currency: 'culinaryCrystals',
        amount: 2 + Math.floor((tierOffset - 48) * 0.5),
      };
    } else {
      unlockCost = {
        currency: 'diamonds',
        amount: 6 + Math.floor(tierOffset * 0.45),
      };
    }
  } else {
    unlockCost = {
      currency: primaryCurrency,
      amount: 14 + Math.floor(tierOffset * 1.6),
    };
  }

  return {
    defaultUnlocked: false,
    requiredDivisionPlays,
    unlockCost,
  };
}

function buildCoreGamesForDivision(
  division: StarlightDivisionId,
  tuples: RawGameTuple[]
): StarlightMinigameDef[] {
  const div = DIVISIONS_BY_ID.get(division)!;
  return tuples.map(([code, nameEn, nameVi, emoji, tagline, ingredients], idx) => {
    const unlock = computeUnlockMeta(division, idx, div.primaryCurrency);
    return {
      id: `sl-game-${String(code).padStart(3, '0')}`,
      code,
      codeStr: String(code).padStart(3, '0'),
      division,
      divisionIndex: idx + 1,
      specialty: div.specialty,
      mechanic: div.mechanic,
      nameEn,
      nameVi,
      emoji,
      tagline,
      ingredients,
      baseGold: 160 + (idx % 10) * 28 + (division === 'competition' || division === 'creative' ? 80 : 0),
      baseSpecialtyCurrency: 18 + (idx % 7) * 5,
      baseExp: 95 + (idx % 8) * 18,
      ...unlock,
    };
  });
}

function buildExpansionGames(): StarlightMinigameDef[] {
  const divisionOrder: StarlightDivisionId[] = [
    'cooking',
    'baking',
    'drinks',
    'restaurant',
    'competition',
    'creative',
  ];
  const result: StarlightMinigameDef[] = [];
  let nextCode = 121;

  for (const division of divisionOrder) {
    const div = DIVISIONS_BY_ID.get(division)!;
    const seeds: ExpansionSeed[] = ALL_DIVISION_EXPANSIONS[division] || [];
    seeds.forEach(([nameEn, nameVi, emoji, tagline, ingredients], i) => {
      const code = nextCode++;
      const idxInDivision = 20 + i; // 20..75
      const unlock = computeUnlockMeta(division, idxInDivision, div.primaryCurrency);
      result.push({
        id: `sl-game-${String(code).padStart(3, '0')}`,
        code,
        codeStr: String(code).padStart(3, '0'),
        division,
        divisionIndex: idxInDivision + 1,
        specialty: div.specialty,
        mechanic: div.mechanic,
        nameEn,
        nameVi,
        emoji,
        tagline,
        ingredients,
        baseGold:
          185 +
          (idxInDivision % 12) * 26 +
          (division === 'competition' || division === 'creative' ? 90 : 0),
        baseSpecialtyCurrency: 20 + (idxInDivision % 8) * 5,
        baseExp: 110 + (idxInDivision % 10) * 18,
        ...unlock,
      });
    });
  }

  return result;
}

export const STARLIGHT_456_MINIGAMES: StarlightMinigameDef[] = [
  ...buildCoreGamesForDivision('cooking', RAW_COOKING_GAMES),
  ...buildCoreGamesForDivision('baking', RAW_BAKING_GAMES),
  ...buildCoreGamesForDivision('drinks', RAW_DRINKS_GAMES),
  ...buildCoreGamesForDivision('restaurant', RAW_RESTAURANT_GAMES),
  ...buildCoreGamesForDivision('competition', RAW_COMPETITION_GAMES),
  ...buildCoreGamesForDivision('creative', RAW_CREATIVE_GAMES),
  ...buildExpansionGames(),
];

// Backward-compatible alias pointing to the full 456 catalog
export const STARLIGHT_120_MINIGAMES = STARLIGHT_456_MINIGAMES;

export const STARLIGHT_GAMES_BY_ID = new Map<string, StarlightMinigameDef>(
  STARLIGHT_456_MINIGAMES.map((g) => [g.id, g])
);

// =========================
// 15 REWARD BOXES
// =========================
export interface RewardBoxDef {
  id: string;
  nameEn: string;
  nameVi: string;
  emoji: string;
  rarity: StarlightRarity;
  description: string;
  goldRange: [number, number];
  bonusCurrency?: { id: StarlightCurrencyId; range: [number, number] };
  dropRarityWeights: Partial<Record<StarlightRarity, number>>;
  buyPrice?: { currency: StarlightCurrencyId; amount: number };
}

export const STARLIGHT_15_REWARD_BOXES: RewardBoxDef[] = [
  { id: 'box-common', nameEn: 'Common Box', nameVi: 'Rương Phổ Thông', emoji: '📦', rarity: 'common', description: 'Chứa nguyên liệu cơ bản, dụng cụ phổ thông và Tiền vàng.', goldRange: [120, 260], dropRarityWeights: { common: 75, uncommon: 22, rare: 3 }, buyPrice: { currency: 'gold', amount: 350 } },
  { id: 'box-uncommon', nameEn: 'Uncommon Box', nameVi: 'Rương Không Phổ Biến', emoji: '🎁', rarity: 'uncommon', description: 'Nguyên liệu chất lượng tốt và topping đặc biệt.', goldRange: [250, 480], dropRarityWeights: { common: 25, uncommon: 60, rare: 13, epic: 2 }, buyPrice: { currency: 'gold', amount: 750 } },
  { id: 'box-rare', nameEn: 'Rare Box', nameVi: 'Rương Quý Hiếm', emoji: '💠', rarity: 'rare', description: 'Công thức hiếm và thiết bị nhà bếp chuyên nghiệp.', goldRange: [450, 900], bonusCurrency: { id: 'diamonds', range: [5, 14] }, dropRarityWeights: { uncommon: 20, rare: 62, epic: 15, legendary: 3 }, buyPrice: { currency: 'diamonds', amount: 25 } },
  { id: 'box-epic', nameEn: 'Epic Box', nameVi: 'Rương Cao Cấp', emoji: '🔮', rarity: 'epic', description: 'Vật phẩm Epic độc quyền, trang phục và nội thất sang trọng.', goldRange: [900, 1800], bonusCurrency: { id: 'diamonds', range: [12, 28] }, dropRarityWeights: { rare: 22, epic: 62, legendary: 14, mythical: 2 }, buyPrice: { currency: 'diamonds', amount: 65 } },
  { id: 'box-legendary', nameEn: 'Legendary Box', nameVi: 'Rương Huyền Thoại', emoji: '👑', rarity: 'legendary', description: 'Công thức bí truyền và thiết bị huyền thoại.', goldRange: [2000, 3800], bonusCurrency: { id: 'diamonds', range: [25, 55] }, dropRarityWeights: { epic: 25, legendary: 65, mythical: 10 }, buyPrice: { currency: 'diamonds', amount: 150 } },
  { id: 'box-mythical', nameEn: 'Mythical Box', nameVi: 'Rương Thần Thoại', emoji: '🌌', rarity: 'mythical', description: 'Kho báu tối thượng với vật phẩm Mythical độc nhất.', goldRange: [4500, 8000], bonusCurrency: { id: 'culinaryCrystals', range: [8, 22] }, dropRarityWeights: { legendary: 35, mythical: 65 }, buyPrice: { currency: 'culinaryCrystals', amount: 30 } },
  { id: 'box-daily', nameEn: 'Daily Reward Box', nameVi: 'Rương Thưởng Hàng Ngày', emoji: '☀️', rarity: 'uncommon', description: 'Phần quà mỗi ngày từ nhiệm vụ & điểm danh.', goldRange: [300, 600], bonusCurrency: { id: 'eventTickets', range: [1, 3] }, dropRarityWeights: { common: 30, uncommon: 45, rare: 20, epic: 5 } },
  { id: 'box-weekly', nameEn: 'Weekly Reward Box', nameVi: 'Rương Thưởng Hàng Tuần', emoji: '📅', rarity: 'rare', description: 'Phần thưởng lớn khi hoàn tất chuỗi nhiệm vụ tuần.', goldRange: [800, 1500], bonusCurrency: { id: 'diamonds', range: [12, 25] }, dropRarityWeights: { uncommon: 15, rare: 50, epic: 28, legendary: 7 } },
  { id: 'box-monthly', nameEn: 'Monthly Reward Box', nameVi: 'Rương Thưởng Hàng Tháng', emoji: '🌙', rarity: 'epic', description: 'Kho báu tích lũy tháng với cơ hội mở vật phẩm Legendary.', goldRange: [2000, 3500], bonusCurrency: { id: 'diamonds', range: [30, 60] }, dropRarityWeights: { rare: 15, epic: 48, legendary: 30, mythical: 7 } },
  { id: 'box-chef-champion', nameEn: 'Chef Champion Box', nameVi: 'Rương Vô Địch Nấu Ăn', emoji: '👨‍🍳', rarity: 'epic', description: 'Dành riêng cho chuyên ngành Cooking & Chef Tokens.', goldRange: [700, 1400], bonusCurrency: { id: 'chefTokens', range: [40, 90] }, dropRarityWeights: { rare: 30, epic: 50, legendary: 18, mythical: 2 }, buyPrice: { currency: 'chefTokens', amount: 80 } },
  { id: 'box-baking-master', nameEn: 'Baking Master Box', nameVi: 'Rương Bậc Thầy Làm Bánh', emoji: '🎂', rarity: 'epic', description: 'Dành riêng cho chuyên ngành Baking & Baking Stars.', goldRange: [700, 1400], bonusCurrency: { id: 'bakingStars', range: [40, 90] }, dropRarityWeights: { rare: 30, epic: 50, legendary: 18, mythical: 2 }, buyPrice: { currency: 'bakingStars', amount: 80 } },
  { id: 'box-barista-master', nameEn: 'Barista Master Box', nameVi: 'Rương Nghệ Nhân Pha Chế', emoji: '🧋', rarity: 'epic', description: 'Dành riêng cho chuyên ngành Mixology & Đồ uống.', goldRange: [700, 1400], bonusCurrency: { id: 'mixologyPoints', range: [40, 90] }, dropRarityWeights: { rare: 30, epic: 50, legendary: 18, mythical: 2 }, buyPrice: { currency: 'mixologyPoints', amount: 80 } },
  { id: 'box-restaurant-tycoon', nameEn: 'Restaurant Tycoon Box', nameVi: 'Rương Đế Chế Nhà Hàng', emoji: '🏪', rarity: 'epic', description: 'Nội thất sang trọng và Điểm Danh Tiếng nhà hàng.', goldRange: [900, 1700], bonusCurrency: { id: 'reputationPoints', range: [50, 110] }, dropRarityWeights: { rare: 28, epic: 50, legendary: 20, mythical: 2 }, buyPrice: { currency: 'reputationPoints', amount: 90 } },
  { id: 'box-seasonal-event', nameEn: 'Seasonal Event Box', nameVi: 'Rương Sự Kiện Theo Mùa', emoji: '🎪', rarity: 'legendary', description: 'Vật phẩm lễ hội giới hạn theo mùa giải.', goldRange: [1200, 2400], bonusCurrency: { id: 'eventTickets', range: [4, 10] }, dropRarityWeights: { rare: 15, epic: 42, legendary: 35, mythical: 8 }, buyPrice: { currency: 'eventTickets', amount: 12 } },
  { id: 'box-grand-culinary', nameEn: 'Grand Culinary Box', nameVi: 'Rương Đại Tiệc Hoàng Gia', emoji: '🌟', rarity: 'mythical', description: 'Rương danh giá nhất hội tụ 8 loại tiền và bảo vật Mythical.', goldRange: [3500, 6500], bonusCurrency: { id: 'culinaryCrystals', range: [12, 30] }, dropRarityWeights: { epic: 10, legendary: 45, mythical: 45 }, buyPrice: { currency: 'culinaryCrystals', amount: 45 } },
];

export const REWARD_BOXES_BY_ID = new Map<string, RewardBoxDef>(
  STARLIGHT_15_REWARD_BOXES.map((b) => [b.id, b])
);

// =========================
// 23 SHOP CATEGORIES & 10 SHOP LEVELS
// =========================
export type ShopCategoryId =
  | 'cooking-ingredients'
  | 'baking-ingredients'
  | 'drink-ingredients'
  | 'kitchen-tools'
  | 'baking-equipment'
  | 'barista-equipment'
  | 'cooking-recipes'
  | 'baking-recipes'
  | 'drink-recipes'
  | 'restaurant-furniture'
  | 'decorations'
  | 'chef-outfits'
  | 'accessories'
  | 'collectibles'
  | 'reward-boxes'
  | 'event-items'
  | 'limited-items'
  | 'vip-items'
  | 'mystery-shop'
  | 'daily-shop'
  | 'weekly-shop'
  | 'monthly-shop'
  | 'grand-culinary';

export type ShopStockType =
  | 'unlimited'
  | 'limited'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'event'
  | 'special';

export interface ShopCategoryMeta {
  id: ShopCategoryId;
  nameEn: string;
  nameVi: string;
  emoji: string;
}

export const STARLIGHT_23_SHOP_CATEGORIES: ShopCategoryMeta[] = [
  { id: 'cooking-ingredients', nameEn: 'Cooking Ingredients', nameVi: 'Nguyên liệu nấu ăn', emoji: '🥩' },
  { id: 'baking-ingredients', nameEn: 'Baking Ingredients', nameVi: 'Nguyên liệu làm bánh', emoji: '🧁' },
  { id: 'drink-ingredients', nameEn: 'Drink Ingredients', nameVi: 'Nguyên liệu pha chế', emoji: '🍓' },
  { id: 'kitchen-tools', nameEn: 'Kitchen Tools', nameVi: 'Dụng cụ nhà bếp', emoji: '🔪' },
  { id: 'baking-equipment', nameEn: 'Baking Equipment', nameVi: 'Thiết bị làm bánh', emoji: '🔥' },
  { id: 'barista-equipment', nameEn: 'Barista Equipment', nameVi: 'Thiết bị pha chế', emoji: '☕' },
  { id: 'cooking-recipes', nameEn: 'Cooking Recipes', nameVi: 'Công thức nấu ăn', emoji: '📖' },
  { id: 'baking-recipes', nameEn: 'Baking Recipes', nameVi: 'Công thức làm bánh', emoji: '🎂' },
  { id: 'drink-recipes', nameEn: 'Drink Recipes', nameVi: 'Công thức đồ uống', emoji: '🧋' },
  { id: 'restaurant-furniture', nameEn: 'Restaurant Furniture', nameVi: 'Nội thất nhà hàng', emoji: '🪑' },
  { id: 'decorations', nameEn: 'Decorations', nameVi: 'Vật phẩm trang trí', emoji: '💐' },
  { id: 'chef-outfits', nameEn: 'Chef Outfits', nameVi: 'Trang phục đầu bếp', emoji: '👨‍🍳' },
  { id: 'accessories', nameEn: 'Accessories', nameVi: 'Phụ kiện nhân vật', emoji: '👑' },
  { id: 'collectibles', nameEn: 'Collectibles', nameVi: 'Vật phẩm sưu tầm', emoji: '🏆' },
  { id: 'reward-boxes', nameEn: 'Reward Boxes', nameVi: 'Rương phần thưởng', emoji: '🎁' },
  { id: 'event-items', nameEn: 'Event Items', nameVi: 'Vật phẩm sự kiện', emoji: '🎪' },
  { id: 'limited-items', nameEn: 'Limited Items', nameVi: 'Vật phẩm giới hạn', emoji: '⏳' },
  { id: 'vip-items', nameEn: 'VIP Items', nameVi: 'Cửa hàng VIP', emoji: '💎' },
  { id: 'mystery-shop', nameEn: 'Mystery Shop', nameVi: 'Gian hàng Bí Ẩn', emoji: '❓' },
  { id: 'daily-shop', nameEn: 'Daily Shop', nameVi: 'Ưu đãi Hàng Ngày', emoji: '☀️' },
  { id: 'weekly-shop', nameEn: 'Weekly Shop', nameVi: 'Ưu đãi Hàng Tuần', emoji: '📅' },
  { id: 'monthly-shop', nameEn: 'Monthly Shop', nameVi: 'Ưu đãi Hàng Tháng', emoji: '🌙' },
  { id: 'grand-culinary', nameEn: 'Grand Culinary Shop', nameVi: 'Đại Sảnh Hoàng Gia', emoji: '🌟' },
];

export interface ShopLevelMeta {
  level: number;
  nameEn: string;
  nameVi: string;
  minShopExp: number;
  discountPct: number;
  unlockNote: string;
}

export const STARLIGHT_10_SHOP_LEVELS: ShopLevelMeta[] = [
  { level: 1, nameEn: 'Basic Shop', nameVi: 'Cửa Hàng Khởi Đầu', minShopExp: 0, discountPct: 0, unlockNote: 'Mở vật phẩm Common & Uncommon' },
  { level: 2, nameEn: 'Apprentice Shop', nameVi: 'Cửa Hàng Học Việc', minShopExp: 300, discountPct: 2, unlockNote: 'Mở ưu đãi Hàng Ngày' },
  { level: 3, nameEn: 'Culinary Shop', nameVi: 'Cửa Hàng Ẩm Thực', minShopExp: 800, discountPct: 4, unlockNote: 'Mở thiết bị chuyên dụng Rare' },
  { level: 4, nameEn: 'Gourmet Shop', nameVi: 'Cửa Hàng Thượng Hạng', minShopExp: 1600, discountPct: 6, unlockNote: 'Mở ưu đãi Hàng Tuần & Trao đổi' },
  { level: 5, nameEn: 'Artisan Shop', nameVi: 'Cửa Hàng Nghệ Nhân', minShopExp: 2800, discountPct: 8, unlockNote: 'Mở công thức & nội thất Epic' },
  { level: 6, nameEn: 'Royal Shop', nameVi: 'Cửa Hàng Hoàng Gia', minShopExp: 4500, discountPct: 10, unlockNote: 'Mở Cửa hàng VIP & Bí Ẩn' },
  { level: 7, nameEn: 'Master Shop', nameVi: 'Cửa Hàng Bậc Thầy', minShopExp: 7000, discountPct: 12, unlockNote: 'Mở ưu đãi Hàng Tháng' },
  { level: 8, nameEn: 'Grand Shop', nameVi: 'Đại Cửa Hàng', minShopExp: 10500, discountPct: 15, unlockNote: 'Mở bộ sưu tập Legendary' },
  { level: 9, nameEn: 'Legendary Shop', nameVi: 'Cửa Hàng Huyền Thoại', minShopExp: 15000, discountPct: 18, unlockNote: 'Giảm 18% toàn bộ vật phẩm' },
  { level: 10, nameEn: 'Mythical Shop', nameVi: 'Cửa Hàng Thần Thoại', minShopExp: 22000, discountPct: 22, unlockNote: 'Mở toàn bộ bảo vật Mythical & Grand Culinary' },
];

export function getShopLevelByExp(shopExp: number): ShopLevelMeta {
  for (let i = STARLIGHT_10_SHOP_LEVELS.length - 1; i >= 0; i -= 1) {
    if (shopExp >= STARLIGHT_10_SHOP_LEVELS[i].minShopExp) return STARLIGHT_10_SHOP_LEVELS[i];
  }
  return STARLIGHT_10_SHOP_LEVELS[0];
}

export interface ShopItemDef {
  id: string;
  name: string;
  emoji: string;
  category: ShopCategoryId;
  rarity: StarlightRarity;
  currency: StarlightCurrencyId;
  price: number;
  discountPct?: number;
  stockType: ShopStockType;
  maxStock?: number;
  minShopLevel: number;
  vipOnly?: boolean;
  collectionId?: 'col-cooking' | 'col-baking' | 'col-drink' | 'col-restaurant' | 'col-rarity';
  qualityBonus: number;
  speedBonus: number;
  creativityBonus: number;
  grantsBoxId?: string;
  description: string;
}

type RawShopItem = [
  string,
  string,
  string,
  ShopCategoryId,
  StarlightRarity,
  StarlightCurrencyId,
  number,
  ShopStockType,
  number,
  number,
  number,
  number,
  string,
  ('col-cooking' | 'col-baking' | 'col-drink' | 'col-restaurant' | 'col-rarity')?,
  number?,
  boolean?,
  string?
];

const RAW_SHOP_ITEMS: RawShopItem[] = [
  // 1. Cooking Ingredients
  ['item-wagyu-a5', 'Thịt Bò Wagyu A5 Vân Cẩm Thạch', '🥩', 'cooking-ingredients', 'epic', 'chefTokens', 45, 'unlimited', 3, 28, 8, 12, 'Nguyên liệu nấu ăn thượng hạng tăng mạnh điểm Chất lượng.', 'col-cooking'],
  ['item-white-truffle', 'Nấm Truffle Trắng Ý', '🍄', 'cooking-ingredients', 'legendary', 'chefTokens', 120, 'limited', 6, 45, 10, 25, 'Hương thơm quý giá bậc nhất cho các món yến tiệc.', 'col-cooking', 15],
  ['item-saffron-gold', 'Nhụy Hoa Nghệ Tây Hoàng Gia', '🌺', 'cooking-ingredients', 'rare', 'gold', 680, 'unlimited', 2, 18, 6, 15, 'Tạo sắc vàng óng và hương thơm quyến rũ.', 'col-cooking'],
  ['item-himalayan-salt', 'Muối Hồng Himalaya Tinh Khiết', '🧂', 'cooking-ingredients', 'common', 'gold', 150, 'unlimited', 1, 8, 4, 4, 'Gia vị nền tảng nâng tầm mọi món ăn.'],
  // 2. Baking Ingredients
  ['item-tahiti-vanilla', 'Quả Vani Tahiti Tự Nhiên', '🌿', 'baking-ingredients', 'rare', 'bakingStars', 32, 'unlimited', 2, 22, 5, 16, 'Hương vani ngọt dịu tan chảy trong từng thớ bánh.', 'col-baking'],
  ['item-belgian-cocoa', 'Socola Đen Bỉ 75% Cao Cấp', '🍫', 'baking-ingredients', 'epic', 'bakingStars', 65, 'unlimited', 4, 34, 8, 22, 'Tạo lớp tráng gương bóng mịn và vị đắng ngọt thanh.', 'col-baking'],
  ['item-edible-gold', 'Lá Vàng 24K Ăn Được', '✨', 'baking-ingredients', 'legendary', 'diamonds', 85, 'limited', 7, 40, 12, 48, 'Điểm nhấn xa hoa cho bánh cưới và tráng miệng 5 sao.', 'col-baking', 10],
  ['item-danish-butter', 'Bơ Lạt Đan Mạch Ủ Lạnh', '🧈', 'baking-ingredients', 'common', 'gold', 180, 'unlimited', 1, 10, 4, 6, 'Làm cốt bánh mềm ẩm và dậy mùi thơm bơ.'],
  // 3. Drink Ingredients
  ['item-uji-matcha', 'Bột Matcha Uji Thượng Hạng', '🍵', 'drink-ingredients', 'rare', 'mixologyPoints', 35, 'unlimited', 2, 24, 6, 18, 'Màu xanh ngọc bích cùng hậu vị ngọt thanh.', 'col-drink'],
  ['item-starlight-syrup', 'Siro Ánh Sao Hoa Đậu Biếc', '🫐', 'drink-ingredients', 'epic', 'mixologyPoints', 68, 'unlimited', 4, 26, 10, 32, 'Đổi màu kỳ ảo từ xanh lam sang tím ngân hà.', 'col-drink'],
  ['item-crystal-boba', 'Trân Châu Pha Lê Mật Ong', '🧋', 'drink-ingredients', 'uncommon', 'gold', 290, 'unlimited', 1, 12, 8, 10, 'Dai giòn ngọt nhẹ, topping yêu thích nhất quán.'],
  ['item-geisha-coffee', 'Hạt Cà Phê Geisha Panama', '☕', 'drink-ingredients', 'legendary', 'mixologyPoints', 140, 'limited', 6, 48, 16, 30, 'Hương hoa nhài và cam bergamot đẳng cấp thế giới.', 'col-drink'],
  // 4. Kitchen Tools
  ['item-damascus-knife', 'Dao Bếp Thép Damascus 67 Lớp', '🔪', 'kitchen-tools', 'epic', 'chefTokens', 80, 'unlimited', 4, 30, 32, 10, 'Cắt thái chuẩn xác từng milimet giúp tăng tốc sơ chế.', 'col-cooking'],
  ['item-cast-iron-pan', 'Chảo Gang Nướng Nhiệt Đều', '🍳', 'kitchen-tools', 'uncommon', 'gold', 420, 'unlimited', 1, 14, 10, 5, 'Giữ nhiệt ổn định cho Bít Tết và món áp chảo.'],
  ['item-sous-vide-pro', 'Máy Nấu Chậm Sous-Vide Pro', '🌡️', 'kitchen-tools', 'rare', 'gold', 1100, 'unlimited', 3, 25, 18, 12, 'Chuẩn nhiệt độ chính xác tới 0.1°C.'],
  // 5. Baking Equipment
  ['item-starlight-oven', 'Lò Nướng Đối Lưu Ánh Sao', '🔥', 'baking-equipment', 'epic', 'bakingStars', 95, 'unlimited', 4, 36, 28, 16, 'Nướng chín vàng đều hoàn hảo, không bao giờ cháy cạnh.', 'col-baking'],
  ['item-planet-mixer', 'Máy Đánh Trứng Hành Tinh', '🥣', 'baking-equipment', 'rare', 'gold', 980, 'unlimited', 3, 20, 26, 10, 'Đánh bông kem và nhào bột siêu mịn trong chớp mắt.'],
  ['item-crown-mold', 'Khuôn Bánh Vương Miện Hoàng Gia', '👑', 'baking-equipment', 'uncommon', 'bakingStars', 24, 'unlimited', 1, 12, 6, 18, 'Tạo dáng bánh lộng lẫy như lâu đài.'],
  // 6. Barista Equipment
  ['item-espresso-9bar', 'Máy Pha Espresso 9-Bar Ý', '☕', 'barista-equipment', 'epic', 'mixologyPoints', 95, 'unlimited', 4, 34, 30, 18, 'Chiết xuất lớp Crema vàng nâu sánh mịn chuẩn Ý.', 'col-drink'],
  ['item-galaxy-shaker', 'Bình Lắc Shaker Pha Lê Ngân Hà', '🍸', 'barista-equipment', 'rare', 'mixologyPoints', 48, 'unlimited', 3, 20, 22, 24, 'Giữ lạnh tức thì và tạo bọt mịn cho Mocktail.'],
  ['item-chasen-bamboo', 'Bộ Chổi Đánh Trà Chasen Nghệ Nhân', '🎋', 'barista-equipment', 'uncommon', 'gold', 380, 'unlimited', 1, 14, 12, 12, 'Đánh bọt Matcha mịn như nhung.'],
  // 7. Cooking Recipes
  ['item-recipe-wellington', 'Bí Kíp Beef Wellington Hoàng Gia', '📜', 'cooking-recipes', 'legendary', 'chefTokens', 135, 'unlimited', 6, 46, 15, 32, 'Mở khóa kỹ thuật nướng thịt bọc nấm & vỏ ngàn lớp.', 'col-cooking'],
  ['item-recipe-ramen', 'Công Thức Ramen Ninh 24 Giờ', '🍜', 'cooking-recipes', 'rare', 'gold', 850, 'unlimited', 2, 22, 10, 14, 'Nước dùng đậm đà béo ngậy chuẩn vị Nhật Bản.'],
  // 8. Baking Recipes
  ['item-recipe-opera', 'Công Thức Bánh Opera 7 Tầng', '🍰', 'baking-recipes', 'epic', 'bakingStars', 82, 'unlimited', 5, 35, 12, 30, 'Sự hòa quyện tuyệt đối giữa cà phê, hạnh nhân và Socola.', 'col-baking'],
  ['item-recipe-souffle', 'Công Thức Soufflé Mây Trời', '☁️', 'baking-recipes', 'legendary', 'bakingStars', 145, 'unlimited', 7, 48, 18, 42, 'Nở cao bồng bềnh và tan ngay trên đầu lưỡi.'],
  // 9. Drink Recipes
  ['item-recipe-starlight-tea', 'Công Thức Trà Ánh Trăng Starlight', '🌙', 'drink-recipes', 'epic', 'mixologyPoints', 85, 'unlimited', 5, 32, 14, 36, 'Thức uống biểu tượng của Vương Quốc Starlight.', 'col-drink'],
  ['item-recipe-velvet-latte', 'Công Thức Latte Nhung Đỏ', '❤️', 'drink-recipes', 'rare', 'gold', 720, 'unlimited', 2, 18, 12, 22, 'Ngọt ngào ấm áp với lớp bọt hồng mịn.'],
  // 10. Restaurant Furniture
  ['item-chandelier-crystal', 'Đèn Chùm Pha Lê Hoàng Cung', '💡', 'restaurant-furniture', 'epic', 'reputationPoints', 95, 'unlimited', 4, 24, 14, 36, 'Nâng tầm không gian nhà hàng lên chuẩn 5 sao.', 'col-restaurant'],
  ['item-marble-counter', 'Quầy Bar Đá Cẩm Thạch Trắng', '🏛️', 'restaurant-furniture', 'rare', 'reputationPoints', 52, 'unlimited', 3, 18, 22, 20, 'Tăng tốc phục vụ và độ hài lòng khách VIP.', 'col-restaurant'],
  ['item-cozy-booth', 'Bộ Bàn Ghế Gỗ Sồi Ấm Cúng', '🪑', 'restaurant-furniture', 'common', 'gold', 320, 'unlimited', 1, 10, 8, 8, 'Mang lại cảm giác thân thiện cho mọi thực khách.'],
  // 11. Decorations
  ['item-cherry-bonsai', 'Cây Hoa Anh Đào Pha Lê', '🌸', 'decorations', 'rare', 'reputationPoints', 45, 'unlimited', 2, 14, 8, 28, 'Tỏa hương dịu nhẹ và thu hút khách chụp ảnh check-in.', 'col-restaurant'],
  ['item-fountain-choco', 'Đài Phun Nước Socola 5 Tầng', '⛲', 'decorations', 'legendary', 'reputationPoints', 165, 'limited', 7, 40, 18, 48, 'Tâm điểm lộng lẫy cho mọi đại tiệc tráng miệng.', 'col-restaurant'],
  // 12. Chef Outfits
  ['item-outfit-master', 'Áo Bếp Trưởng Starlight Ánh Vàng', '🥋', 'chef-outfits', 'epic', 'diamonds', 55, 'unlimited', 4, 32, 24, 28, 'Trang phục danh giá dành cho bậc thầy ẩm thực.', 'col-rarity'],
  ['item-outfit-patissier', 'Bộ Lễ Phục Nghệ Nhân Bánh Ngọt', '🎀', 'chef-outfits', 'rare', 'bakingStars', 58, 'unlimited', 3, 24, 18, 24, 'Thanh lịch với tạp dề ren và huy hiệu sao vàng.'],
  ['item-outfit-mythical', 'Hoàng Bào Sáng Tạo Thần Thoại', '🌌', 'chef-outfits', 'mythical', 'culinaryCrystals', 65, 'limited', 9, 70, 55, 75, 'Ánh sáng tinh vân bao phủ khi bước vào bếp.', 'col-rarity'],
  // 13. Accessories
  ['item-hat-golden-toque', 'Mũ Bếp Trưởng Hoàng Kim', '🎩', 'accessories', 'legendary', 'diamonds', 95, 'unlimited', 6, 42, 28, 35, 'Biểu tượng quyền uy tối cao trong gian bếp.', 'col-rarity'],
  ['item-pin-michelin', 'Huy Hiệu Ba Ngôi Sao Pha Lê', '⭐', 'accessories', 'rare', 'reputationPoints', 60, 'unlimited', 3, 22, 16, 20, 'Chứng nhận chất lượng tuyệt hảo.'],
  // 14. Collectibles
  ['item-trophy-starlight', 'Cúp Pha Lê Vương Quốc Starlight', '🏆', 'collectibles', 'legendary', 'reputationPoints', 180, 'limited', 7, 45, 25, 45, 'Bảo vật sưu tầm chứng minh đẳng cấp quán quân.', 'col-rarity'],
  ['item-spoon-mythical', 'Chiếc Muỗng Bạc Ánh Trăng Cổ Đại', '🥄', 'collectibles', 'mythical', 'culinaryCrystals', 55, 'limited', 9, 65, 50, 65, 'Truyền thuyết kể rằng món ăn chạm muỗng này luôn đạt SSS.', 'col-rarity'],
  // 15. Reward Boxes (Buyable directly in Shop!)
  ['shop-box-common', 'Rương Phổ Thông (Mở Ngay)', '📦', 'reward-boxes', 'common', 'gold', 350, 'unlimited', 1, 0, 0, 0, 'Nhận ngay 1 Rương Phổ Thông vào kho rương.', undefined, undefined, false, 'box-common'],
  ['shop-box-rare', 'Rương Quý Hiếm (Mở Ngay)', '💠', 'reward-boxes', 'rare', 'diamonds', 25, 'unlimited', 2, 0, 0, 0, 'Nhận ngay 1 Rương Quý Hiếm chứa vật phẩm Rare/Epic.', undefined, undefined, false, 'box-rare'],
  ['shop-box-epic', 'Rương Cao Cấp (Mở Ngay)', '🔮', 'reward-boxes', 'epic', 'diamonds', 65, 'unlimited', 4, 0, 0, 0, 'Nhận ngay 1 Rương Cao Cấp với tỉ lệ Legendary.', undefined, undefined, false, 'box-epic'],
  ['shop-box-legendary', 'Rương Huyền Thoại (Mở Ngay)', '👑', 'reward-boxes', 'legendary', 'diamonds', 150, 'limited', 6, 0, 0, 0, 'Nhận ngay 1 Rương Huyền Thoại cực giá trị.', undefined, undefined, false, 'box-legendary'],
  ['shop-box-mythical', 'Rương Thần Thoại (Mở Ngay)', '🌌', 'reward-boxes', 'mythical', 'culinaryCrystals', 30, 'limited', 8, 0, 0, 0, 'Nhận ngay 1 Rương Thần Thoại cơ hội 65% Mythical.', undefined, undefined, false, 'box-mythical'],
  // 16. Event Items
  ['item-event-lantern', 'Đèn Lồng Lễ Hội Ẩm Thực', '🏮', 'event-items', 'epic', 'eventTickets', 8, 'event', 1, 26, 20, 34, 'Tăng 15% hào quang khi tham gia lễ hội ẩm thực.'],
  ['item-event-box', 'Rương Sự Kiện Theo Mùa', '🎪', 'event-items', 'legendary', 'eventTickets', 12, 'event', 1, 0, 0, 0, 'Nhận ngay 1 Rương Sự Kiện chứa vật phẩm mùa giải.', undefined, undefined, false, 'box-seasonal-event'],
  // 17. Limited Items
  ['item-limited-crown-cake', 'Mô Hình Bánh Vương Miện Giới Hạn', '🎂', 'limited-items', 'legendary', 'diamonds', 110, 'limited', 5, 44, 22, 50, 'Phiên bản đánh số giới hạn chỉ bán tại Starlight Shop.', 'col-baking', 15],
  ['item-limited-aurora-cup', 'Bộ Ly Cực Quang Phiên Bản Giới Hạn', '🥂', 'limited-items', 'epic', 'mixologyPoints', 115, 'limited', 5, 34, 24, 42, 'Lấp lánh sắc cực quang khi rót đồ uống lạnh.', 'col-drink', 10],
  // 18. VIP Items
  ['item-vip-golden-oven', 'Lò Nướng Hoàng Kim Độc Quyền VIP', '✨', 'vip-items', 'legendary', 'diamonds', 135, 'special', 6, 52, 42, 46, 'Đặc quyền Master Chef / Shop Lv.6: tốc độ & chất lượng đỉnh cao.', undefined, 10, true],
  ['item-vip-butler-bell', 'Chuông Bạc Phục Vụ VIP 5 Sao', '🔔', 'vip-items', 'epic', 'reputationPoints', 130, 'special', 6, 36, 44, 32, 'Khách VIP luôn hài lòng tuyệt đối khi bước vào nhà hàng.', 'col-restaurant', undefined, true],
  // 19. Mystery Shop
  ['item-mystery-spice', 'Hộp Gia Vị Bí Ẩn Không Tên', '❓', 'mystery-shop', 'epic', 'gold', 1450, 'daily', 3, 30, 26, 38, 'Mỗi ngày mang tới hương vị bất ngờ khó đoán định.', undefined, 25],
  ['item-mystery-box-deal', 'Rương Bí Ẩn Giảm Sốc 30%', '🎲', 'mystery-shop', 'rare', 'diamonds', 18, 'daily', 2, 0, 0, 0, 'Ưu đãi bí ẩn: nhận 1 Rương Quý Hiếm giá siêu hời.', undefined, 30, false, 'box-rare'],
  // 20. Daily Shop
  ['item-daily-bundle', 'Gói Nguyên Liệu Tươi Hàng Ngày', '☀️', 'daily-shop', 'uncommon', 'gold', 240, 'daily', 1, 14, 14, 14, 'Giảm 20% mỗi ngày giúp bếp luôn đầy ắp nguyên liệu.', undefined, 20],
  ['item-daily-ticket', 'Vé Tham Gia Lễ Hội (Ưu Đãi Ngày)', '🎟️', 'daily-shop', 'rare', 'gold', 520, 'daily', 2, 10, 10, 10, 'Mua nhanh vật phẩm hỗ trợ sự kiện hàng ngày.', undefined, 15],
  // 21. Weekly Shop
  ['item-weekly-chef-kit', 'Bộ Dụng Cụ Bếp Trưởng Tuần', '📅', 'weekly-shop', 'epic', 'chefTokens', 55, 'weekly', 3, 34, 28, 22, 'Ưu đãi giới hạn mỗi tuần cho đầu bếp chăm chỉ.', undefined, 20],
  ['item-weekly-box', 'Rương Bậc Thầy Làm Bánh (Tuần)', '🎂', 'weekly-shop', 'epic', 'bakingStars', 64, 'weekly', 3, 0, 0, 0, 'Ưu đãi tuần giảm 20% nhận ngay Baking Master Box.', undefined, 20, false, 'box-baking-master'],
  // 22. Monthly Shop
  ['item-monthly-crystal-set', 'Bộ Bàn Tiệc Pha Lê Tháng', '🌙', 'monthly-shop', 'legendary', 'diamonds', 120, 'monthly', 5, 48, 34, 52, 'Phiên bản nội thất độc bản cập nhật mỗi tháng.', 'col-restaurant', 15],
  ['item-monthly-grand-box', 'Rương Thưởng Hàng Tháng (Shop)', '🎁', 'monthly-shop', 'epic', 'diamonds', 58, 'monthly', 4, 0, 0, 0, 'Nhận ngay 1 Rương Thưởng Hàng Tháng.', undefined, 15, false, 'box-monthly'],
  // 23. Grand Culinary Shop
  ['item-grand-starlight-crown', 'Vương Miện Sáng Tạo Ẩm Thực Tối Thượng', '🌟', 'grand-culinary', 'mythical', 'culinaryCrystals', 80, 'special', 8, 85, 70, 90, 'Đỉnh cao vĩnh cửu của Starlight Kingdom — Cooking & Baking World.', 'col-rarity'],
  ['item-grand-box', 'Rương Đại Tiệc Hoàng Gia (Grand Box)', '👑', 'grand-culinary', 'mythical', 'culinaryCrystals', 45, 'special', 7, 0, 0, 0, 'Mở ngay kho báu tối thượng với 45% tỉ lệ Mythical.', undefined, undefined, false, 'box-grand-culinary'],
];

export const STARLIGHT_SHOP_ITEMS: ShopItemDef[] = RAW_SHOP_ITEMS.map(
  ([
    id,
    name,
    emoji,
    category,
    rarity,
    currency,
    price,
    stockType,
    minShopLevel,
    qualityBonus,
    speedBonus,
    creativityBonus,
    description,
    collectionId,
    discountPct,
    vipOnly,
    grantsBoxId,
  ]) => ({
    id,
    name,
    emoji,
    category,
    rarity,
    currency,
    price,
    discountPct,
    stockType,
    maxStock:
      stockType === 'unlimited'
        ? undefined
        : stockType === 'daily'
        ? 3
        : stockType === 'weekly'
        ? 2
        : stockType === 'monthly'
        ? 2
        : stockType === 'event'
        ? 5
        : 3,
    minShopLevel,
    vipOnly,
    collectionId,
    qualityBonus,
    speedBonus,
    creativityBonus,
    grantsBoxId,
    description,
  })
);

export const SHOP_ITEMS_BY_ID = new Map<string, ShopItemDef>(
  STARLIGHT_SHOP_ITEMS.map((i) => [i.id, i])
);

export interface CurrencyExchangeOffer {
  id: string;
  title: string;
  fromCurrency: StarlightCurrencyId;
  fromAmount: number;
  toCurrency: StarlightCurrencyId;
  toAmount: number;
}

export const STARLIGHT_EXCHANGE_OFFERS: CurrencyExchangeOffer[] = [
  { id: 'ex-gold-diamond', title: 'Đổi Tiền Vàng → Kim Cương', fromCurrency: 'gold', fromAmount: 1000, toCurrency: 'diamonds', toAmount: 12 },
  { id: 'ex-gold-chef', title: 'Đổi Tiền Vàng → Huy Hiệu Đầu Bếp', fromCurrency: 'gold', fromAmount: 500, toCurrency: 'chefTokens', toAmount: 25 },
  { id: 'ex-gold-baking', title: 'Đổi Tiền Vàng → Sao Làm Bánh', fromCurrency: 'gold', fromAmount: 500, toCurrency: 'bakingStars', toAmount: 25 },
  { id: 'ex-gold-mix', title: 'Đổi Tiền Vàng → Điểm Pha Chế', fromCurrency: 'gold', fromAmount: 500, toCurrency: 'mixologyPoints', toAmount: 25 },
  { id: 'ex-diamond-ticket', title: 'Đổi Kim Cương → Vé Sự Kiện', fromCurrency: 'diamonds', fromAmount: 15, toCurrency: 'eventTickets', toAmount: 4 },
  { id: 'ex-diamond-crystal', title: 'Đổi Kim Cương → Tinh Thể Ẩm Thực', fromCurrency: 'diamonds', fromAmount: 80, toCurrency: 'culinaryCrystals', toAmount: 10 },
  { id: 'ex-rep-diamond', title: 'Đổi Điểm Danh Tiếng → Kim Cương', fromCurrency: 'reputationPoints', fromAmount: 80, toCurrency: 'diamonds', toAmount: 16 },
];

export interface ShopCollectionDef {
  id: 'col-cooking' | 'col-baking' | 'col-drink' | 'col-restaurant' | 'col-rarity';
  nameEn: string;
  nameVi: string;
  emoji: string;
  itemIds: string[];
  bonusGold: number;
  bonusDiamonds: number;
  bonusCrystals: number;
  bonusBoxId: string;
}

export const STARLIGHT_SHOP_COLLECTIONS: ShopCollectionDef[] = [
  {
    id: 'col-cooking',
    nameEn: 'Cooking Collection',
    nameVi: 'Bộ Sưu Tập Bếp Trưởng',
    emoji: '🍳',
    itemIds: ['item-wagyu-a5', 'item-white-truffle', 'item-saffron-gold', 'item-damascus-knife', 'item-recipe-wellington'],
    bonusGold: 3000,
    bonusDiamonds: 45,
    bonusCrystals: 6,
    bonusBoxId: 'box-chef-champion',
  },
  {
    id: 'col-baking',
    nameEn: 'Baking Collection',
    nameVi: 'Bộ Sưu Tập Nghệ Nhân Bánh',
    emoji: '🎂',
    itemIds: ['item-tahiti-vanilla', 'item-belgian-cocoa', 'item-edible-gold', 'item-starlight-oven', 'item-recipe-opera', 'item-limited-crown-cake'],
    bonusGold: 3200,
    bonusDiamonds: 50,
    bonusCrystals: 8,
    bonusBoxId: 'box-baking-master',
  },
  {
    id: 'col-drink',
    nameEn: 'Drink Collection',
    nameVi: 'Bộ Sưu Tập Barista Hoàng Gia',
    emoji: '🧋',
    itemIds: ['item-uji-matcha', 'item-starlight-syrup', 'item-geisha-coffee', 'item-espresso-9bar', 'item-recipe-starlight-tea', 'item-limited-aurora-cup'],
    bonusGold: 3200,
    bonusDiamonds: 50,
    bonusCrystals: 8,
    bonusBoxId: 'box-barista-master',
  },
  {
    id: 'col-restaurant',
    nameEn: 'Restaurant Collection',
    nameVi: 'Bộ Sưu Tập Nhà Hàng 5 Sao',
    emoji: '🏪',
    itemIds: ['item-chandelier-crystal', 'item-marble-counter', 'item-cherry-bonsai', 'item-fountain-choco', 'item-vip-butler-bell', 'item-monthly-crystal-set'],
    bonusGold: 4000,
    bonusDiamonds: 65,
    bonusCrystals: 10,
    bonusBoxId: 'box-restaurant-tycoon',
  },
  {
    id: 'col-rarity',
    nameEn: 'Mythical & Legendary Collection',
    nameVi: 'Bộ Sưu Tập Bảo Vật Cực Hiếm',
    emoji: '🌟',
    itemIds: ['item-outfit-master', 'item-outfit-mythical', 'item-hat-golden-toque', 'item-trophy-starlight', 'item-spoon-mythical', 'item-grand-starlight-crown'],
    bonusGold: 8000,
    bonusDiamonds: 120,
    bonusCrystals: 25,
    bonusBoxId: 'box-grand-culinary',
  },
];

// =========================
// LEADERBOARDS, SEASONS & EVENTS
// =========================
export type LeaderboardTypeId =
  | 'global'
  | 'weekly'
  | 'monthly'
  | 'all-time'
  | 'friend'
  | 'event'
  | 'guild'
  | 'achievement'
  | 'reputation'
  | 'champion';

export type RankingCategoryId =
  | 'cooking'
  | 'baking'
  | 'drink'
  | 'restaurant'
  | 'minigame'
  | 'perfect'
  | 'quest'
  | 'collection'
  | 'reputation'
  | 'total-exp';

export const STARLIGHT_10_LEADERBOARD_TYPES: Array<{ id: LeaderboardTypeId; nameEn: string; nameVi: string; emoji: string }> = [
  { id: 'global', nameEn: 'Global Leaderboard', nameVi: 'Toàn Cầu', emoji: '🌍' },
  { id: 'weekly', nameEn: 'Weekly Leaderboard', nameVi: 'Hàng Tuần', emoji: '📅' },
  { id: 'monthly', nameEn: 'Monthly Leaderboard', nameVi: 'Hàng Tháng', emoji: '🌙' },
  { id: 'all-time', nameEn: 'All Time Leaderboard', nameVi: 'Mọi Thời Đại', emoji: '🏛️' },
  { id: 'friend', nameEn: 'Friend Leaderboard', nameVi: 'Bạn Bè', emoji: '🤝' },
  { id: 'event', nameEn: 'Event Leaderboard', nameVi: 'Sự Kiện', emoji: '🎪' },
  { id: 'guild', nameEn: 'Guild Leaderboard', nameVi: 'Hội Ẩm Thực', emoji: '🏰' },
  { id: 'achievement', nameEn: 'Achievement Leaderboard', nameVi: 'Thành Tựu', emoji: '🏅' },
  { id: 'reputation', nameEn: 'Reputation Leaderboard', nameVi: 'Danh Tiếng', emoji: '⭐' },
  { id: 'champion', nameEn: 'Culinary Champion', nameVi: 'Vô Địch Ẩm Thực', emoji: '👑' },
];

export const STARLIGHT_10_RANKING_CATEGORIES: Array<{ id: RankingCategoryId; nameEn: string; nameVi: string; emoji: string }> = [
  { id: 'total-exp', nameEn: 'Total EXP', nameVi: 'Tổng EXP', emoji: '✨' },
  { id: 'cooking', nameEn: 'Cooking Ranking', nameVi: 'Nấu Ăn', emoji: '🍳' },
  { id: 'baking', nameEn: 'Baking Ranking', nameVi: 'Làm Bánh', emoji: '🎂' },
  { id: 'drink', nameEn: 'Drink Ranking', nameVi: 'Pha Chế', emoji: '🧋' },
  { id: 'restaurant', nameEn: 'Restaurant Ranking', nameVi: 'Nhà Hàng', emoji: '🏪' },
  { id: 'minigame', nameEn: 'Minigame Ranking', nameVi: 'Số Ván Chơi', emoji: '🎮' },
  { id: 'perfect', nameEn: 'Perfect Score (SSS)', nameVi: 'Điểm Tuyệt Đối SSS', emoji: '💯' },
  { id: 'quest', nameEn: 'Quest Ranking', nameVi: 'Nhiệm Vụ', emoji: '📜' },
  { id: 'collection', nameEn: 'Collection Ranking', nameVi: 'Bộ Sưu Tập', emoji: '🎒' },
  { id: 'reputation', nameEn: 'Reputation Ranking', nameVi: 'Danh Tiếng', emoji: '🏅' },
];

export interface TopRewardTier {
  id: string;
  rangeLabel: string;
  minRank: number;
  maxRank: number;
  gold: number;
  diamonds: number;
  crystals: number;
  boxId: string;
  titleReward?: string;
}

export const STARLIGHT_8_TOP_REWARDS: TopRewardTier[] = [
  { id: 'top-1', rangeLabel: 'Top 1', minRank: 1, maxRank: 1, gold: 15000, diamonds: 250, crystals: 35, boxId: 'box-grand-culinary', titleReward: 'Hoàng Đế Ẩm Thực Mùa Giải' },
  { id: 'top-2', rangeLabel: 'Top 2', minRank: 2, maxRank: 2, gold: 10000, diamonds: 180, crystals: 22, boxId: 'box-mythical', titleReward: 'Á Quân Hoàng Gia' },
  { id: 'top-3', rangeLabel: 'Top 3', minRank: 3, maxRank: 3, gold: 7500, diamonds: 130, crystals: 15, boxId: 'box-legendary', titleReward: 'Quý Quân Starlight' },
  { id: 'top-4-10', rangeLabel: 'Top 4 – 10', minRank: 4, maxRank: 10, gold: 4500, diamonds: 80, crystals: 8, boxId: 'box-legendary' },
  { id: 'top-11-50', rangeLabel: 'Top 11 – 50', minRank: 11, maxRank: 50, gold: 2500, diamonds: 45, crystals: 4, boxId: 'box-epic' },
  { id: 'top-51-100', rangeLabel: 'Top 51 – 100', minRank: 51, maxRank: 100, gold: 1500, diamonds: 25, crystals: 2, boxId: 'box-rare' },
  { id: 'top-101-500', rangeLabel: 'Top 101 – 500', minRank: 101, maxRank: 500, gold: 900, diamonds: 12, crystals: 1, boxId: 'box-uncommon' },
  { id: 'top-501-1000', rangeLabel: 'Top 501 – 1000', minRank: 501, maxRank: 1000, gold: 500, diamonds: 6, crystals: 0, boxId: 'box-common' },
];

export interface SeasonThemeDef {
  id: string;
  nameEn: string;
  nameVi: string;
  emoji: string;
  bonusSpecialty: StarlightSpecialtyId;
  bonusNote: string;
}

export const STARLIGHT_7_SEASONS: SeasonThemeDef[] = [
  { id: 'season-spring', nameEn: 'Spring Culinary Season', nameVi: 'Mùa Xuân Ẩm Thực Hoa Nở', emoji: '🌸', bonusSpecialty: 'baking', bonusNote: '+20% Baking Stars & EXP Hoa Anh Đào' },
  { id: 'season-summer', nameEn: 'Summer Food Festival', nameVi: 'Lễ Hội Ẩm Thực Mùa Hè', emoji: '☀️', bonusSpecialty: 'mixing', bonusNote: '+20% Mixology Points & Đồ Uống Mát Lạnh' },
  { id: 'season-autumn', nameEn: 'Autumn Baking Season', nameVi: 'Mùa Thu Lò Nướng Vàng', emoji: '🍂', bonusSpecialty: 'baking', bonusNote: '+20% Rương Bánh Ngọt & Tart Táo Quế' },
  { id: 'season-winter', nameEn: 'Winter Cooking Championship', nameVi: 'Giải Đấu Bếp Ấm Mùa Đông', emoji: '❄️', bonusSpecialty: 'cooking', bonusNote: '+20% Chef Tokens & Món Hầm Súp Nóng' },
  { id: 'season-grand', nameEn: 'Grand Chef Season', nameVi: 'Mùa Giải Đại Bếp Trưởng', emoji: '👑', bonusSpecialty: 'restaurant', bonusNote: '+20% Reputation Points & Khách VIP' },
  { id: 'season-legendary', nameEn: 'Legendary Food Season', nameVi: 'Mùa Giải Ẩm Thực Huyền Thoại', emoji: '🔥', bonusSpecialty: 'creativity', bonusNote: '+20% Diamonds & Điểm Sáng Tạo' },
  { id: 'season-mythical', nameEn: 'Mythical Culinary Season', nameVi: 'Mùa Giải Thần Thoại Starlight', emoji: '🌌', bonusSpecialty: 'creativity', bonusNote: 'Nhân đôi cơ hội rơi Tinh Thể Ẩm Thực' },
];

export interface SeasonalEventDef {
  id: string;
  nameEn: string;
  nameVi: string;
  emoji: string;
  cadence: string;
  ticketCost: number;
  rewardGold: number;
  rewardDiamonds: number;
  rewardBoxId: string;
  description: string;
}

export const STARLIGHT_8_EVENTS: SeasonalEventDef[] = [
  { id: 'evt-daily-cook', nameEn: 'Daily Cooking Challenge', nameVi: 'Thử Thách Nấu Ăn Hàng Ngày', emoji: '🍳', cadence: 'Hàng ngày', ticketCost: 1, rewardGold: 450, rewardDiamonds: 8, rewardBoxId: 'box-daily', description: 'Hoàn thành thử thách nhanh trong bếp để nhận Rương Hàng Ngày.' },
  { id: 'evt-weekly-bake', nameEn: 'Weekly Baking Contest', nameVi: 'Cuộc Thi Làm Bánh Hàng Tuần', emoji: '🎂', cadence: 'Hàng tuần', ticketCost: 2, rewardGold: 950, rewardDiamonds: 18, rewardBoxId: 'box-baking-master', description: 'Tranh tài tạo hình bánh ngọt cùng nghệ nhân toàn vương quốc.' },
  { id: 'evt-monthly-barista', nameEn: 'Monthly Barista Championship', nameVi: 'Giải Vô Địch Barista Tháng', emoji: '🧋', cadence: 'Hàng tháng', ticketCost: 3, rewardGold: 1600, rewardDiamonds: 32, rewardBoxId: 'box-barista-master', description: 'Thi đấu Latte Art và Mixology đỉnh cao.' },
  { id: 'evt-intl-fest', nameEn: 'International Food Festival', nameVi: 'Lễ Hội Ẩm Thực Quốc Tế', emoji: '🌍', cadence: 'Sự kiện đặc biệt', ticketCost: 2, rewardGold: 1200, rewardDiamonds: 24, rewardBoxId: 'box-chef-champion', description: 'Hội tụ tinh hoa ẩm thực 5 châu lục.' },
  { id: 'evt-halloween', nameEn: 'Halloween Baking Event', nameVi: 'Lễ Hội Bánh Ma Quái Halloween', emoji: '🎃', cadence: 'Theo mùa', ticketCost: 2, rewardGold: 1300, rewardDiamonds: 26, rewardBoxId: 'box-seasonal-event', description: 'Nướng bánh bí ngô và kẹo mạng nhện nhận quà giới hạn.' },
  { id: 'evt-christmas', nameEn: 'Christmas Bakery Festival', nameVi: 'Lễ Hội Tiệm Bánh Giáng Sinh', emoji: '🎄', cadence: 'Theo mùa', ticketCost: 2, rewardGold: 1400, rewardDiamonds: 28, rewardBoxId: 'box-seasonal-event', description: 'Xây nhà bánh gừng và bánh khúc cây mùa tuyết.' },
  { id: 'evt-summer-drink', nameEn: 'Summer Drink Festival', nameVi: 'Lễ Hội Đồ Uống Mùa Hè', emoji: '🍹', cadence: 'Theo mùa', ticketCost: 2, rewardGold: 1250, rewardDiamonds: 22, rewardBoxId: 'box-seasonal-event', description: 'Bùng nổ hương vị trái cây nhiệt đới mát lạnh.' },
  { id: 'evt-grand-champ', nameEn: 'Grand Culinary Championship', nameVi: 'Đại Hội Vô Địch Ẩm Thực', emoji: '👑', cadence: 'Đỉnh cao mùa giải', ticketCost: 5, rewardGold: 3500, rewardDiamonds: 65, rewardBoxId: 'box-grand-culinary', description: 'Giải đấu lớn nhất Starlight Kingdom với rương Grand Culinary.' },
];

export interface NpcLeaderboardEntry {
  id: string;
  name: string;
  emoji: string;
  guild: string;
  title: string;
  isFriend?: boolean;
  baseScore: number;
}

export const STARLIGHT_NPC_CHEFS: NpcLeaderboardEntry[] = [
  { id: 'npc-1', name: 'Đầu Bếp Ánh Trăng', emoji: '🌙', guild: 'Hội Starlight Hoàng Gia', title: 'Đấng Sáng Tạo Ẩm Thực', baseScore: 148000 },
  { id: 'npc-2', name: 'Nghệ Nhân Macaron Hồng', emoji: '🌸', guild: 'Tiệm Bánh Ngân Hà', title: 'Đầu Bếp Thần Thoại', isFriend: true, baseScore: 98500 },
  { id: 'npc-3', name: 'Bậc Thầy Trà Đạo Sora', emoji: '🍵', guild: 'Hội Barista Pha Lê', title: 'Đầu Bếp Huyền Thoại', isFriend: true, baseScore: 72400 },
  { id: 'npc-4', name: 'Vua Lửa BBQ Leo', emoji: '🔥', guild: 'Lò Nướng Rồng Vàng', title: 'Đại Bếp Trưởng', baseScore: 54200 },
  { id: 'npc-5', name: 'Nữ Hoàng Kem Lạnh Yuna', emoji: '🍨', guild: 'Tiệm Bánh Ngân Hà', title: 'Tinh Anh Ẩm Thực', isFriend: true, baseScore: 39600 },
  { id: 'npc-6', name: 'Quản Gia Nhà Hàng 5 Sao', emoji: '🎩', guild: 'Hội Starlight Hoàng Gia', title: 'Bậc Thầy Bếp Trưởng', baseScore: 28400 },
  { id: 'npc-7', name: 'Barista Cực Quang Kaito', emoji: '🧋', guild: 'Hội Barista Pha Lê', title: 'Chuyên Gia Ẩm Thực', isFriend: true, baseScore: 18900 },
  { id: 'npc-8', name: 'Thợ Bánh Mì Sourdough', emoji: '🥖', guild: 'Lò Nướng Rồng Vàng', title: 'Đầu Bếp Chuyên Nghiệp', baseScore: 11200 },
  { id: 'npc-9', name: 'Cô Chủ Quán Trà Hoa', emoji: '🌺', guild: 'Vườn Ngọt Starlight', title: 'Đầu Bếp Lành Nghề', isFriend: true, baseScore: 5800 },
  { id: 'npc-10', name: 'Phụ Bếp Bánh Quy Bơ', emoji: '🍪', guild: 'Vườn Ngọt Starlight', title: 'Phụ Bếp Tài Năng', baseScore: 2100 },
  { id: 'npc-11', name: 'Thực Tập Sinh Lò Nướng', emoji: '🧁', guild: 'Vườn Ngọt Starlight', title: 'Đầu Bếp Học Việc', isFriend: true, baseScore: 750 },
];

export const STARLIGHT_GUILDS = [
  { id: 'guild-starlight', name: 'Hội Starlight Hoàng Gia', emoji: '👑', specialty: 'Đa chuyên ngành' },
  { id: 'guild-galaxy-bakery', name: 'Tiệm Bánh Ngân Hà', emoji: '🎂', specialty: 'Làm bánh & Tráng miệng' },
  { id: 'guild-crystal-barista', name: 'Hội Barista Pha Lê', emoji: '🧋', specialty: 'Pha chế & Trà Đạo' },
  { id: 'guild-golden-dragon', name: 'Lò Nướng Rồng Vàng', emoji: '🔥', specialty: 'Nấu ăn & BBQ' },
  { id: 'guild-sweet-garden', name: 'Vườn Ngọt Starlight', emoji: '🌸', specialty: 'Sáng tạo & Nhà hàng' },
];

// =========================
// 65 ACHIEVEMENTS (10 Cooking, 10 Baking, 10 Drink, 10 Quest, 10 Competition, 15 Shop)
// =========================
export type AchievementGroup = 'cooking' | 'baking' | 'drink' | 'quest' | 'competition' | 'shop';

export type AchievementMetricKey =
  | 'cookingPlays'
  | 'bakingPlays'
  | 'drinkPlays'
  | 'restaurantPlays'
  | 'competitionPlays'
  | 'creativePlays'
  | 'totalPlays'
  | 'uniqueGamesPlayed'
  | 'sssCount'
  | 'maxComboStreak'
  | 'questsCompleted'
  | 'infiniteQuestsCompleted'
  | 'shopPurchases'
  | 'uniqueItemsOwned'
  | 'boxesOpened'
  | 'exchangesMade'
  | 'collectionsCompleted'
  | 'shopLevel'
  | 'eventsJoined'
  | 'totalGoldEarned';

export interface StarlightAchievementDef {
  id: string;
  group: AchievementGroup;
  nameEn: string;
  nameVi: string;
  emoji: string;
  metric: AchievementMetricKey;
  target: number;
  rewardGold: number;
  rewardDiamonds: number;
  rewardCrystals?: number;
  rewardBoxId?: string;
  unlockTitle?: string;
  description: string;
}

const buildTieredAchievements = (
  group: AchievementGroup,
  specs: Array<[string, string, string, string, AchievementMetricKey, number, number, number, string?, string?]>
): StarlightAchievementDef[] =>
  specs.map(([id, nameEn, nameVi, emoji, metric, target, rewardGold, rewardDiamonds, rewardBoxId, unlockTitle]) => ({
    id,
    group,
    nameEn,
    nameVi,
    emoji,
    metric,
    target,
    rewardGold,
    rewardDiamonds,
    rewardCrystals: target >= 50 ? 6 : target >= 20 ? 2 : 0,
    rewardBoxId,
    unlockTitle,
    description: `Đạt mốc ${target} cho mục tiêu ${nameVi}.`,
  }));

export const STARLIGHT_65_ACHIEVEMENTS: StarlightAchievementDef[] = [
  // 10 Cooking
  ...buildTieredAchievements('cooking', [
    ['ach-cook-1', 'First Dish', 'Món Ăn Đầu Tiên', '🍳', 'cookingPlays', 1, 200, 5, 'box-common'],
    ['ach-cook-2', 'Warm Pan', 'Chảo Lửa Ấm Nóng', '🔥', 'cookingPlays', 3, 350, 8],
    ['ach-cook-3', 'Kitchen Regular', 'Khách Quen Nhà Bếp', '🥘', 'cookingPlays', 8, 600, 12],
    ['ach-cook-4', 'Sous Chef', 'Bếp Phó Lành Nghề', '🔪', 'cookingPlays', 15, 900, 18, 'box-rare'],
    ['ach-cook-5', 'Cooking Explorer', 'Nhà Thám Hiểm Ẩm Thực', '🌍', 'uniqueGamesPlayed', 12, 1100, 22],
    ['ach-cook-6', 'Master of Heat', 'Bậc Thầy Kiểm Soát Lửa', '🥩', 'cookingPlays', 25, 1600, 30, 'box-chef-champion', 'Bậc Thầy Lửa Hồng'],
    ['ach-cook-7', 'Sizzling Streak', 'Chuỗi Nấu Ăn Đỉnh Cao', '⚡', 'maxComboStreak', 5, 1400, 25],
    ['ach-cook-8', 'Royal Banquet Host', 'Chủ Tiệc Hoàng Gia', '👑', 'cookingPlays', 45, 2500, 45, 'box-epic'],
    ['ach-cook-9', 'Culinary Encyclopedia', 'Bách Khoa Toàn Thư Bếp', '📚', 'uniqueGamesPlayed', 40, 3200, 60, 'box-legendary'],
    ['ach-cook-10', 'Cooking Legend', 'Huyền Thoại Nấu Ăn', '🌟', 'cookingPlays', 80, 5500, 100, 'box-grand-culinary', 'Huyền Thoại Bếp Trưởng'],
  ]),
  // 10 Baking
  ...buildTieredAchievements('baking', [
    ['ach-bake-1', 'First Oven Glow', 'Mẻ Bánh Đầu Tiên', '🧁', 'bakingPlays', 1, 200, 5, 'box-common'],
    ['ach-bake-2', 'Sweet Aroma', 'Hương Bơ Ngọt Ngào', '🍪', 'bakingPlays', 3, 350, 8],
    ['ach-bake-3', 'Pastry Apprentice', 'Thợ Bánh Tập Sự', '🥐', 'bakingPlays', 8, 600, 12],
    ['ach-bake-4', 'Macaron Artist', 'Nghệ Nhân Macaron', '🍬', 'bakingPlays', 15, 950, 18, 'box-rare'],
    ['ach-bake-5', 'Cake Architect', 'Kiến Trúc Sư Bánh Tầng', '🎂', 'bakingPlays', 25, 1600, 30, 'box-baking-master', 'Nghệ Nhân Lò Nướng'],
    ['ach-bake-6', 'Golden Crust', 'Vỏ Bánh Vàng Giòn', '🥖', 'creativePlays', 5, 1200, 22],
    ['ach-bake-7', 'Mirror Glaze Pro', 'Chuyên Gia Tráng Gương', '✨', 'bakingPlays', 40, 2400, 42, 'box-epic'],
    ['ach-bake-8', 'Sweet Studio Creator', 'Nhà Sáng Tạo Tráng Miệng', '🌈', 'creativePlays', 15, 2600, 48],
    ['ach-bake-9', 'Royal Patissier', 'Nghệ Nhân Bánh Hoàng Gia', '💒', 'bakingPlays', 60, 3800, 75, 'box-legendary'],
    ['ach-bake-10', 'Baking Sovereign', 'Đế Vương Lò Nướng', '👑', 'bakingPlays', 90, 6000, 110, 'box-mythical', 'Đế Vương Bánh Ngọt'],
  ]),
  // 10 Drink
  ...buildTieredAchievements('drink', [
    ['ach-drink-1', 'First Pour', 'Ly Đồ Uống Đầu Tiên', '🧋', 'drinkPlays', 1, 200, 5, 'box-common'],
    ['ach-drink-2', 'Bubble Fan', 'Tín Đồ Trà Sữa', '🥤', 'drinkPlays', 3, 350, 8],
    ['ach-drink-3', 'Espresso Craft', 'Tay Nghề Espresso', '☕', 'drinkPlays', 8, 600, 12],
    ['ach-drink-4', 'Latte Artist', 'Họa Sĩ Latte Art', '🎨', 'drinkPlays', 15, 950, 18, 'box-rare'],
    ['ach-drink-5', 'Tea Ceremony Keeper', 'Người Giữ Trà Đạo', '🍵', 'drinkPlays', 25, 1600, 30, 'box-barista-master', 'Nghệ Nhân Pha Chế'],
    ['ach-drink-6', 'Mocktail Alchemist', 'Giả Kim Thuật Mocktail', '🍸', 'drinkPlays', 35, 2200, 40],
    ['ach-drink-7', 'Cafe Manager', 'Chủ Quán Cà Phê', '🏪', 'restaurantPlays', 10, 1800, 32, 'box-restaurant-tycoon'],
    ['ach-drink-8', 'Five-Star Service', 'Phục Vụ 5 Sao', '🌟', 'restaurantPlays', 25, 2900, 52, 'box-epic'],
    ['ach-drink-9', 'Mixology Virtuoso', 'Bậc Thầy Mixology', '🫧', 'drinkPlays', 55, 3800, 72, 'box-legendary'],
    ['ach-drink-10', 'Ultimate Barista', 'Siêu Barista Starlight', '👑', 'drinkPlays', 85, 5800, 105, 'box-mythical', 'Siêu Barista Hoàng Gia'],
  ]),
  // 10 Quest
  ...buildTieredAchievements('quest', [
    ['ach-quest-1', 'First Quest', 'Nhiệm Vụ Đầu Tiên', '📜', 'questsCompleted', 1, 250, 6, 'box-daily'],
    ['ach-quest-2', 'Helpful Chef', 'Đầu Bếp Tận Tâm', '✅', 'questsCompleted', 5, 500, 12],
    ['ach-quest-3', 'Quest Seeker', 'Người Săn Nhiệm Vụ', '🧭', 'questsCompleted', 12, 900, 20, 'box-weekly'],
    ['ach-quest-4', 'Infinite Starter', 'Khởi Đầu Vô Hạn', '♾️', 'infiniteQuestsCompleted', 1, 450, 10],
    ['ach-quest-5', 'Infinite Runner', 'Chinh Phục Vô Hạn', '⚡', 'infiniteQuestsCompleted', 5, 1100, 22, 'box-rare'],
    ['ach-quest-6', 'Quest Master', 'Bậc Thầy Nhiệm Vụ', '🏅', 'questsCompleted', 25, 1800, 35, 'box-epic'],
    ['ach-quest-7', 'Endless Horizon', 'Chân Trời Vô Tận', '🌌', 'infiniteQuestsCompleted', 15, 2500, 48, 'box-monthly'],
    ['ach-quest-8', 'Dedicated Legend', 'Kiên Trì Huyền Thoại', '🔥', 'questsCompleted', 50, 3500, 68, 'box-legendary', 'Thợ Săn Nhiệm Vụ'],
    ['ach-quest-9', 'Infinite Conqueror', 'Chúa Tể Vô Hạn', '🔮', 'infiniteQuestsCompleted', 30, 4500, 85, 'box-mythical'],
    ['ach-quest-10', 'Eternal Quester', 'Huyền Thoại Nhiệm Vụ', '👑', 'questsCompleted', 100, 7500, 140, 'box-grand-culinary', 'Huyền Thoại Vô Hạn'],
  ]),
  // 10 Competition
  ...buildTieredAchievements('competition', [
    ['ach-comp-1', 'Arena Debut', 'Lần Đầu Ra Đấu Trường', '⚔️', 'competitionPlays', 1, 300, 8, 'box-common'],
    ['ach-comp-2', 'First SSS Rank', 'Hạng SSS Đầu Tiên', '💯', 'sssCount', 1, 500, 15, 'box-rare', 'Chạm Ngưỡng Hoàn Mỹ'],
    ['ach-comp-3', 'Duelist', 'Đấu Sĩ Ẩm Thực', '🏆', 'competitionPlays', 5, 850, 20],
    ['ach-comp-4', 'Perfectionist', 'Người Cầu Toàn', '✨', 'sssCount', 5, 1400, 30, 'box-epic'],
    ['ach-comp-5', 'Festival Goer', 'Ngôi Sao Lễ Hội', '🎪', 'eventsJoined', 3, 1200, 24, 'box-seasonal-event'],
    ['ach-comp-6', 'Tournament Finalist', 'Chung Kết MasterChef', '🥇', 'competitionPlays', 15, 2100, 42],
    ['ach-comp-7', 'SSS Virtuoso', 'Siêu Sao SSS', '💎', 'sssCount', 15, 3000, 60, 'box-legendary', 'Ngôi Sao Hoàn Mỹ'],
    ['ach-comp-8', 'All-Rounder 100', '100 Trận Chinh Chiến', '🎮', 'totalPlays', 100, 4200, 80, 'box-legendary'],
    ['ach-comp-9', 'Festival Emperor', 'Hoàng Đế Lễ Hội', '🎉', 'eventsJoined', 10, 3600, 70, 'box-mythical'],
    ['ach-comp-10', 'Grand Culinary Champion', 'Nhà Vô Địch Tối Thượng', '👑', 'sssCount', 40, 8000, 160, 'box-grand-culinary', 'Vô Địch Starlight Kingdom'],
  ]),
  // 15 Shop Achievements
  ...buildTieredAchievements('shop', [
    ['ach-shop-1', 'First Purchase', 'Giao Dịch Đầu Tiên', '🛍️', 'shopPurchases', 1, 250, 5, 'box-common'],
    ['ach-shop-2', 'Smart Shopper', 'Khách Hàng Thông Thái', '🛒', 'shopPurchases', 5, 500, 10],
    ['ach-shop-3', 'Collector Spark', 'Khởi Đầu Sưu Tầm', '🎒', 'uniqueItemsOwned', 5, 600, 12],
    ['ach-shop-4', 'Box Unboxer', 'Mở Rương May Mắn', '🎁', 'boxesOpened', 3, 650, 14, 'box-uncommon'],
    ['ach-shop-5', 'Currency Broker', 'Chuyên Gia Quy Đổi', '💱', 'exchangesMade', 2, 700, 15],
    ['ach-shop-6', 'Shop Level 3', 'Thăng Hạng Cửa Hàng 3', '⬆️', 'shopLevel', 3, 950, 20, 'box-rare'],
    ['ach-shop-7', 'Treasure Hunter', 'Thợ Săn Kho Báu', '💎', 'boxesOpened', 10, 1300, 25],
    ['ach-shop-8', 'First Collection', 'Hoàn Thành 1 Bộ Sưu Tập', '📚', 'collectionsCompleted', 1, 1800, 35, 'box-epic', 'Nhà Sưu Tầm Starlight'],
    ['ach-shop-9', 'Boutique VIP', 'Khách Hàng VIP', '👑', 'shopLevel', 6, 2200, 45, 'box-epic'],
    ['ach-shop-10', 'Grand Vault', 'Kho Vật Phẩm Đồ Sộ', '🏛️', 'uniqueItemsOwned', 20, 2600, 50],
    ['ach-shop-11', 'Gold Tycoon', 'Tỷ Phú Tiền Vàng', '🪙', 'totalGoldEarned', 25000, 2800, 55, 'box-legendary'],
    ['ach-shop-12', 'Master Trader', 'Bậc Thầy Giao Thương', '⚖️', 'exchangesMade', 10, 2400, 45],
    ['ach-shop-13', 'Box Sovereign', 'Vua Mở Rương', '🌌', 'boxesOpened', 30, 3800, 75, 'box-mythical'],
    ['ach-shop-14', 'Collection Master', 'Hoàn Thành 3 Bộ Sưu Tập', '🌟', 'collectionsCompleted', 3, 5000, 95, 'box-mythical', 'Đại Sưu Tầm Gia'],
    ['ach-shop-15', 'Mythical Patron', 'Đạt Cửa Hàng Cấp 10', '🔮', 'shopLevel', 10, 8500, 160, 'box-grand-culinary', 'Chủ Nhân Đại Sảnh Hoàng Gia'],
  ]),
];
