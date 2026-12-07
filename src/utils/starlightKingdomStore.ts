import { broadcastSyncSignal } from './appSync';
import { getLocalDateKey } from './dateKey';
import {
  computeStarlightGrade,
  CURRENCIES_BY_ID,
  DIFFICULTIES_BY_ID,
  DIVISIONS_BY_ID,
  getPlayerRankByExp,
  getShopLevelByExp,
  REWARD_BOXES_BY_ID,
  SHOP_ITEMS_BY_ID,
  STARLIGHT_456_MINIGAMES,
  STARLIGHT_65_ACHIEVEMENTS,
  STARLIGHT_8_EVENTS,
  STARLIGHT_8_TOP_REWARDS,
  STARLIGHT_COMBOS,
  STARLIGHT_DIFFICULTIES,
  STARLIGHT_EXCHANGE_OFFERS,
  STARLIGHT_GAMES_BY_ID,
  STARLIGHT_SHOP_COLLECTIONS,
  STARLIGHT_SHOP_ITEMS,
  type AchievementMetricKey,
  type StarlightComboId,
  type StarlightCurrencyId,
  type StarlightDifficulty,
  type StarlightDivisionId,
  type StarlightGrade,
  type StarlightMinigameDef,
  type StarlightRarity,
  type StarlightSpecialtyId,
} from '../data/starlightKingdomData';

export const STARLIGHT_STORAGE_KEY = 'tbgm_starlight_kitchen_v1';
export const STARLIGHT_UPDATE_EVENT = 'tbgm-starlight-kitchen-updated';

export type QuestCategory =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'cooking'
  | 'baking'
  | 'drink'
  | 'restaurant'
  | 'special'
  | 'infinite'
  | 'shop';

export type QuestStatus =
  | 'LOCKED'
  | 'AVAILABLE'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CLAIMABLE'
  | 'CLAIMED'
  | 'EXPIRED';

export type QuestObjectiveType =
  | 'play_any'
  | 'play_cooking'
  | 'play_baking'
  | 'play_drink'
  | 'play_restaurant'
  | 'play_competition'
  | 'play_creative'
  | 'score_sss'
  | 'buy_shop'
  | 'open_box'
  | 'exchange_currency'
  | 'earn_gold'
  | 'login_daily';

export interface StarlightQuest {
  id: string;
  code: string;
  category: QuestCategory;
  difficulty: StarlightDifficulty;
  title: string;
  description: string;
  objective: QuestObjectiveType;
  target: number;
  progress: number;
  status: QuestStatus;
  rewards: {
    gold: number;
    diamonds?: number;
    specialtyCurrency?: { id: StarlightCurrencyId; amount: number };
    exp: number;
    boxId?: string;
  };
  createdAt: number;
  completedAt?: number;
  claimedAt?: number;
}

export interface MinigameRecord {
  plays: number;
  bestScore: number;
  bestGrade: StarlightGrade;
  sssCount: number;
  firstClearedAt: number;
  lastPlayedAt: number;
  clearedDifficulties: StarlightDifficulty[];
}

export interface RewardHistoryEntry {
  claimId: string;
  source: string;
  summary: string;
  timestamp: number;
  currencies: Partial<Record<StarlightCurrencyId, number>>;
  items?: Array<{ itemId: string; name: string; rarity: StarlightRarity; qty: number }>;
}

export interface QuestHistoryEntry {
  id: string;
  questCode: string;
  title: string;
  category: QuestCategory;
  difficulty: StarlightDifficulty;
  claimedAt: number;
  rewardSummary: string;
}

export interface ShopTransactionEntry {
  txId: string;
  timestamp: number;
  items: Array<{ itemId: string; name: string; qty: number; unitPrice: number; currency: StarlightCurrencyId }>;
  totalsByCurrency: Partial<Record<StarlightCurrencyId, number>>;
  shopExpGained: number;
  refunded?: boolean;
}

export interface ExchangeHistoryEntry {
  id: string;
  timestamp: number;
  label: string;
  detail: string;
}

export interface ShopNotificationEntry {
  id: string;
  timestamp: number;
  message: string;
  read: boolean;
}

export interface RankingHistoryEntry {
  id: string;
  seasonId: string;
  seasonName: string;
  rankPosition: number;
  tierLabel: string;
  claimedAt: number;
  rewardSummary: string;
}

export interface AchievementHistoryEntry {
  id: string;
  achievementId: string;
  nameVi: string;
  claimedAt: number;
  rewardSummary: string;
}

export interface UnlockHistoryEntry {
  id: string;
  gameId: string;
  codeStr: string;
  nameVi: string;
  method: 'milestone' | 'currency';
  costSummary?: string;
  timestamp: number;
}

export interface StarlightKingdomState {
  version: number;
  currencies: Record<StarlightCurrencyId, number>;
  specialtyExp: Record<StarlightSpecialtyId, number>;
  totalExp: number;
  totalGoldEarned: number;
  shopExp: number;
  currentStreak: number;
  maxComboStreak: number;
  lastActiveDateKey: string;
  dailyResetKey: string;
  weeklyResetKey: string;
  monthlyResetKey: string;
  gameRecords: Record<string, MinigameRecord>;
  unlockedGameIds: string[];
  logbookPinnedGameIds: string[];
  logbookNotes: Record<string, string>;
  unlockHistory: UnlockHistoryEntry[];
  inventory: Record<string, number>;
  boxes: Record<string, number>;
  quests: StarlightQuest[];
  trackedQuestIds: string[];
  infiniteQuestCounter: number;
  questsCompletedCount: number;
  infiniteQuestsCompletedCount: number;
  boxesOpenedCount: number;
  shopPurchasesCount: number;
  exchangesMadeCount: number;
  eventsJoinedCount: number;
  favoriteItemIds: string[];
  recentlyViewedItemIds: string[];
  recentlyPurchasedItemIds: string[];
  shopStockUsed: Record<string, number>;
  claimedCollectionIds: string[];
  claimedAchievementIds: string[];
  unlockedTitles: string[];
  equippedTitle: string;
  activeSeasonId: string;
  selectedGuildId: string;
  claimedSeasonRewardIds: string[];
  eventPlayCounts: Record<string, number>;
  rewardHistory: RewardHistoryEntry[];
  questHistory: QuestHistoryEntry[];
  purchaseHistory: ShopTransactionEntry[];
  exchangeHistory: ExchangeHistoryEntry[];
  shopNotifications: ShopNotificationEntry[];
  rankingHistory: RankingHistoryEntry[];
  achievementHistory: AchievementHistoryEntry[];
}

export interface MinigameCriteriaScores {
  quality: number;
  accuracy: number;
  creativity: number;
  speed: number;
  presentation: number;
}

export interface MinigameCompletionSummary {
  gameId: string;
  difficulty: StarlightDifficulty;
  criteria: MinigameCriteriaScores;
  totalScore: number;
  grade: StarlightGrade;
  combosTriggered: StarlightComboId[];
  isFirstClear: boolean;
  currenciesEarned: Partial<Record<StarlightCurrencyId, number>>;
  expEarned: number;
  droppedBoxId?: string;
  claimId: string;
}

function getWeekKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const start = new Date(dt.getFullYear(), 0, 1);
  const diffDays = Math.floor((dt.getTime() - start.getTime()) / 86400000);
  const weekNum = Math.ceil((diffDays + start.getDay() + 1) / 7);
  return `${dt.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

function getMonthKey(dateKey: string): string {
  return dateKey.slice(0, 7);
}

function makeUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function buildDailyQuests(dateKey: string): StarlightQuest[] {
  const now = Date.now();
  return [
    { id: `dq-login-${dateKey}`, code: 'DAILY-01', category: 'daily', difficulty: 'easy', title: 'Điểm Danh Starlight', description: 'Ghé thăm Vương Quốc Ẩm Thực hôm nay.', objective: 'login_daily', target: 1, progress: 1, status: 'CLAIMABLE', rewards: { gold: 300, diamonds: 4, specialtyCurrency: { id: 'eventTickets', amount: 1 }, exp: 120, boxId: 'box-daily' }, createdAt: now },
    { id: `dq-cook-${dateKey}`, code: 'DAILY-02', category: 'daily', difficulty: 'easy', title: 'Nhiệm Vụ Nấu Ăn Hàng Ngày', description: 'Hoàn thành 1 minigame thuộc Thử Thách Nấu Ăn.', objective: 'play_cooking', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 350, specialtyCurrency: { id: 'chefTokens', amount: 20 }, exp: 150 }, createdAt: now },
    { id: `dq-bake-${dateKey}`, code: 'DAILY-03', category: 'daily', difficulty: 'easy', title: 'Nhiệm Vụ Làm Bánh Hàng Ngày', description: 'Hoàn thành 1 minigame thuộc Thử Thách Làm Bánh.', objective: 'play_baking', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 350, specialtyCurrency: { id: 'bakingStars', amount: 20 }, exp: 150 }, createdAt: now },
    { id: `dq-drink-${dateKey}`, code: 'DAILY-04', category: 'daily', difficulty: 'easy', title: 'Nhiệm Vụ Pha Chế Hàng Ngày', description: 'Hoàn thành 1 minigame thuộc Pha Chế & Đồ Uống.', objective: 'play_drink', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 350, specialtyCurrency: { id: 'mixologyPoints', amount: 20 }, exp: 150 }, createdAt: now },
    { id: `dq-service-${dateKey}`, code: 'DAILY-05', category: 'daily', difficulty: 'normal', title: 'Phục Vụ Nhà Hàng 5 Sao', description: 'Hoàn thành 1 màn Quản Lý Nhà Hàng.', objective: 'play_restaurant', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 420, specialtyCurrency: { id: 'reputationPoints', amount: 22 }, exp: 180 }, createdAt: now },
    { id: `dq-perfect-${dateKey}`, code: 'DAILY-06', category: 'daily', difficulty: 'hard', title: 'Chạm Đỉnh Hoàn Hảo SSS', description: 'Đạt hạng SSS trong bất kỳ minigame nào.', objective: 'score_sss', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 650, diamonds: 10, exp: 260, boxId: 'box-rare' }, createdAt: now },
    { id: `dq-collect-${dateKey}`, code: 'DAILY-07', category: 'daily', difficulty: 'easy', title: 'Mua Sắm Hoặc Mở Rương', description: 'Mở 1 rương phần thưởng bất kỳ.', objective: 'open_box', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 320, diamonds: 5, exp: 140 }, createdAt: now },
    { id: `dq-challenge-${dateKey}`, code: 'DAILY-08', category: 'daily', difficulty: 'normal', title: 'Thử Thách Liên Hoàn Ngày', description: 'Hoàn thành tổng cộng 3 minigame bất kỳ hôm nay.', objective: 'play_any', target: 3, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 550, diamonds: 8, exp: 240, boxId: 'box-daily' }, createdAt: now },
  ];
}

function buildWeeklyQuests(weekKey: string): StarlightQuest[] {
  const now = Date.now();
  return [
    { id: `wq-cook-${weekKey}`, code: 'WEEK-01', category: 'weekly', difficulty: 'normal', title: 'Tuần Lễ Bếp Trưởng', description: 'Hoàn thành 5 màn Thử Thách Nấu Ăn.', objective: 'play_cooking', target: 5, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1200, specialtyCurrency: { id: 'chefTokens', amount: 55 }, exp: 520, boxId: 'box-chef-champion' }, createdAt: now },
    { id: `wq-bake-${weekKey}`, code: 'WEEK-02', category: 'weekly', difficulty: 'normal', title: 'Tuần Lễ Lò Nướng', description: 'Hoàn thành 5 màn Thử Thách Làm Bánh.', objective: 'play_baking', target: 5, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1200, specialtyCurrency: { id: 'bakingStars', amount: 55 }, exp: 520, boxId: 'box-baking-master' }, createdAt: now },
    { id: `wq-drink-${weekKey}`, code: 'WEEK-03', category: 'weekly', difficulty: 'normal', title: 'Tuần Lễ Barista', description: 'Hoàn thành 5 màn Pha Chế & Đồ Uống.', objective: 'play_drink', target: 5, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1200, specialtyCurrency: { id: 'mixologyPoints', amount: 55 }, exp: 520, boxId: 'box-barista-master' }, createdAt: now },
    { id: `wq-rest-${weekKey}`, code: 'WEEK-04', category: 'weekly', difficulty: 'hard', title: 'Quản Lý Nhà Hàng Xuất Sắc', description: 'Hoàn thành 4 màn Quản Lý Nhà Hàng.', objective: 'play_restaurant', target: 4, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1400, specialtyCurrency: { id: 'reputationPoints', amount: 65 }, exp: 600, boxId: 'box-restaurant-tycoon' }, createdAt: now },
    { id: `wq-comp-${weekKey}`, code: 'WEEK-05', category: 'weekly', difficulty: 'hard', title: 'Đấu Trường Tuần', description: 'Tham gia 3 trận Đấu Trường Ẩm Thực.', objective: 'play_competition', target: 3, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1500, diamonds: 22, exp: 650, boxId: 'box-weekly' }, createdAt: now },
    { id: `wq-creative-${weekKey}`, code: 'WEEK-06', category: 'weekly', difficulty: 'normal', title: 'Nghệ Thuật Sáng Tạo Tuần', description: 'Hoàn thành 3 màn Sáng Tạo Ẩm Thực.', objective: 'play_creative', target: 3, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1350, specialtyCurrency: { id: 'culinaryCrystals', amount: 4 }, exp: 580 }, createdAt: now },
    { id: `wq-sss-${weekKey}`, code: 'WEEK-07', category: 'weekly', difficulty: 'expert', title: 'Chuỗi Hoàn Mỹ SSS Tuần', description: 'Đạt 3 lần điểm SSS trong tuần.', objective: 'score_sss', target: 3, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1800, diamonds: 30, exp: 800, boxId: 'box-epic' }, createdAt: now },
    { id: `wq-shop-${weekKey}`, code: 'WEEK-08', category: 'weekly', difficulty: 'normal', title: 'Giao Thương Starlight', description: 'Mua sắm 3 lần tại Siêu Cửa Hàng.', objective: 'buy_shop', target: 3, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1100, diamonds: 15, exp: 450, boxId: 'box-weekly' }, createdAt: now },
  ];
}

function buildMonthlyQuests(monthKey: string): StarlightQuest[] {
  const now = Date.now();
  return [
    { id: `mq-1-${monthKey}`, code: 'MONTH-01', category: 'monthly', difficulty: 'hard', title: 'Bếp Trưởng Tháng', description: 'Hoàn thành 15 minigame Nấu Ăn.', objective: 'play_cooking', target: 15, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 3200, diamonds: 45, specialtyCurrency: { id: 'chefTokens', amount: 120 }, exp: 1600, boxId: 'box-monthly' }, createdAt: now },
    { id: `mq-2-${monthKey}`, code: 'MONTH-02', category: 'monthly', difficulty: 'hard', title: 'Nghệ Nhân Bánh Tháng', description: 'Hoàn thành 15 minigame Làm Bánh.', objective: 'play_baking', target: 15, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 3200, diamonds: 45, specialtyCurrency: { id: 'bakingStars', amount: 120 }, exp: 1600, boxId: 'box-monthly' }, createdAt: now },
    { id: `mq-3-${monthKey}`, code: 'MONTH-03', category: 'monthly', difficulty: 'hard', title: 'Barista Xuất Sắc Tháng', description: 'Hoàn thành 15 minigame Pha Chế.', objective: 'play_drink', target: 15, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 3200, diamonds: 45, specialtyCurrency: { id: 'mixologyPoints', amount: 120 }, exp: 1600, boxId: 'box-monthly' }, createdAt: now },
    { id: `mq-4-${monthKey}`, code: 'MONTH-04', category: 'monthly', difficulty: 'expert', title: 'Ông Trùm Nhà Hàng Tháng', description: 'Hoàn thành 12 màn Quản Lý Nhà Hàng.', objective: 'play_restaurant', target: 12, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 3800, diamonds: 55, specialtyCurrency: { id: 'reputationPoints', amount: 140 }, exp: 1900, boxId: 'box-legendary' }, createdAt: now },
    { id: `mq-5-${monthKey}`, code: 'MONTH-05', category: 'monthly', difficulty: 'expert', title: 'Nhà Vô Địch Đấu Trường', description: 'Hoàn thành 10 trận Đấu Trường Ẩm Thực.', objective: 'play_competition', target: 10, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 4000, diamonds: 65, exp: 2100, boxId: 'box-legendary' }, createdAt: now },
    { id: `mq-6-${monthKey}`, code: 'MONTH-06', category: 'monthly', difficulty: 'master', title: 'Kiệt Tác Sáng Tạo Tháng', description: 'Hoàn thành 10 màn Sáng Tạo Ẩm Thực.', objective: 'play_creative', target: 10, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 4200, specialtyCurrency: { id: 'culinaryCrystals', amount: 14 }, exp: 2200, boxId: 'box-mythical' }, createdAt: now },
    { id: `mq-7-${monthKey}`, code: 'MONTH-07', category: 'monthly', difficulty: 'master', title: 'Huyền Thoại SSS Tháng', description: 'Đạt 10 lần điểm SSS.', objective: 'score_sss', target: 10, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 5000, diamonds: 90, exp: 2600, boxId: 'box-mythical' }, createdAt: now },
    { id: `mq-8-${monthKey}`, code: 'MONTH-08', category: 'monthly', difficulty: 'hard', title: 'Kho Báu Rương Tháng', description: 'Mở 12 rương phần thưởng bất kỳ.', objective: 'open_box', target: 12, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 3500, diamonds: 50, exp: 1800, boxId: 'box-grand-culinary' }, createdAt: now },
  ];
}

function buildPermanentQuests(): StarlightQuest[] {
  const now = Date.now();
  return [
    // Specialty Quests
    { id: 'sp-cook-1', code: 'COOK-Q1', category: 'cooking', difficulty: 'normal', title: 'Hành Trình Nấu Ăn Chuyên Sâu', description: 'Hoàn thành 6 minigame Nấu Ăn.', objective: 'play_cooking', target: 6, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 900, specialtyCurrency: { id: 'chefTokens', amount: 45 }, exp: 420, boxId: 'box-chef-champion' }, createdAt: now },
    { id: 'sp-bake-1', code: 'BAKE-Q1', category: 'baking', difficulty: 'normal', title: 'Hành Trình Lò Nướng Ngọt Ngào', description: 'Hoàn thành 6 minigame Làm Bánh.', objective: 'play_baking', target: 6, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 900, specialtyCurrency: { id: 'bakingStars', amount: 45 }, exp: 420, boxId: 'box-baking-master' }, createdAt: now },
    { id: 'sp-drink-1', code: 'DRINK-Q1', category: 'drink', difficulty: 'normal', title: 'Hành Trình Nghệ Nhân Pha Chế', description: 'Hoàn thành 6 minigame Pha Chế.', objective: 'play_drink', target: 6, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 900, specialtyCurrency: { id: 'mixologyPoints', amount: 45 }, exp: 420, boxId: 'box-barista-master' }, createdAt: now },
    { id: 'sp-rest-1', code: 'REST-Q1', category: 'restaurant', difficulty: 'normal', title: 'Hành Trình Đế Chế Nhà Hàng', description: 'Hoàn thành 6 minigame Nhà Hàng.', objective: 'play_restaurant', target: 6, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1000, specialtyCurrency: { id: 'reputationPoints', amount: 55 }, exp: 460, boxId: 'box-restaurant-tycoon' }, createdAt: now },
    // Shop Quests
    { id: 'sh-q1', code: 'SHOP-Q1', category: 'shop', difficulty: 'easy', title: 'Mua Sắm Khởi Đầu', description: 'Thực hiện 2 đơn mua tại Siêu Cửa Hàng.', objective: 'buy_shop', target: 2, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 600, diamonds: 10, exp: 250 }, createdAt: now },
    { id: 'sh-q2', code: 'SHOP-Q2', category: 'shop', difficulty: 'normal', title: 'Quy Đổi Tiền Tệ Thông Minh', description: 'Thực hiện 2 lượt Quy Đổi Tiền/Vật Phẩm.', objective: 'exchange_currency', target: 2, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 800, diamonds: 14, exp: 320, boxId: 'box-rare' }, createdAt: now },
    { id: 'sh-q3', code: 'SHOP-Q3', category: 'shop', difficulty: 'hard', title: 'Khách Hàng Thượng Lưu', description: 'Hoàn thành 8 đơn mua sắm tại Siêu Cửa Hàng.', objective: 'buy_shop', target: 8, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 2200, diamonds: 35, exp: 900, boxId: 'box-epic' }, createdAt: now },
    // 15 Special Quests
    { id: 'spec-01', code: 'SPEC-01', category: 'special', difficulty: 'easy', title: 'First Cooking Quest', description: 'Hoàn thành ván Nấu Ăn đầu tiên.', objective: 'play_cooking', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 350, specialtyCurrency: { id: 'chefTokens', amount: 25 }, exp: 180, boxId: 'box-common' }, createdAt: now },
    { id: 'spec-02', code: 'SPEC-02', category: 'special', difficulty: 'easy', title: 'First Baking Quest', description: 'Hoàn thành ván Làm Bánh đầu tiên.', objective: 'play_baking', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 350, specialtyCurrency: { id: 'bakingStars', amount: 25 }, exp: 180, boxId: 'box-common' }, createdAt: now },
    { id: 'spec-03', code: 'SPEC-03', category: 'special', difficulty: 'easy', title: 'First Drink Quest', description: 'Hoàn thành ván Pha Chế đầu tiên.', objective: 'play_drink', target: 1, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 350, specialtyCurrency: { id: 'mixologyPoints', amount: 25 }, exp: 180, boxId: 'box-common' }, createdAt: now },
    { id: 'spec-04', code: 'SPEC-04', category: 'special', difficulty: 'hard', title: 'Perfect Chef Quest', description: 'Đạt 2 lần điểm SSS ở bất kỳ thử thách nào.', objective: 'score_sss', target: 2, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1200, diamonds: 20, exp: 500, boxId: 'box-chef-champion' }, createdAt: now },
    { id: 'spec-05', code: 'SPEC-05', category: 'special', difficulty: 'hard', title: 'Perfect Baker Quest', description: 'Hoàn thành 10 màn Làm Bánh.', objective: 'play_baking', target: 10, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1400, specialtyCurrency: { id: 'bakingStars', amount: 65 }, exp: 600, boxId: 'box-baking-master' }, createdAt: now },
    { id: 'spec-06', code: 'SPEC-06', category: 'special', difficulty: 'hard', title: 'Perfect Barista Quest', description: 'Hoàn thành 10 màn Pha Chế.', objective: 'play_drink', target: 10, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1400, specialtyCurrency: { id: 'mixologyPoints', amount: 65 }, exp: 600, boxId: 'box-barista-master' }, createdAt: now },
    { id: 'spec-07', code: 'SPEC-07', category: 'special', difficulty: 'expert', title: 'Master of All Quest', description: 'Hoàn thành tổng cộng 20 minigame đa chuyên ngành.', objective: 'play_any', target: 20, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 2500, diamonds: 40, exp: 1200, boxId: 'box-epic' }, createdAt: now },
    { id: 'spec-08', code: 'SPEC-08', category: 'special', difficulty: 'expert', title: 'Grand Collector Quest', description: 'Mở tổng cộng 10 rương kho báu.', objective: 'open_box', target: 10, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 2200, diamonds: 38, exp: 1000, boxId: 'box-legendary' }, createdAt: now },
    { id: 'spec-09', code: 'SPEC-09', category: 'special', difficulty: 'expert', title: 'Restaurant Legend Quest', description: 'Hoàn thành 10 màn Quản Lý Nhà Hàng.', objective: 'play_restaurant', target: 10, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 2400, specialtyCurrency: { id: 'reputationPoints', amount: 110 }, exp: 1100, boxId: 'box-restaurant-tycoon' }, createdAt: now },
    { id: 'spec-10', code: 'SPEC-10', category: 'special', difficulty: 'master', title: 'Culinary Champion Quest', description: 'Hoàn thành 8 trận Đấu Trường Ẩm Thực.', objective: 'play_competition', target: 8, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 3200, diamonds: 55, exp: 1500, boxId: 'box-legendary' }, createdAt: now },
    { id: 'spec-11', code: 'SPEC-11', category: 'special', difficulty: 'normal', title: 'Hidden Recipe Quest', description: 'Mua 5 vật phẩm hoặc công thức trong Siêu Cửa Hàng.', objective: 'buy_shop', target: 5, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1300, diamonds: 20, exp: 550, boxId: 'box-rare' }, createdAt: now },
    { id: 'spec-12', code: 'SPEC-12', category: 'special', difficulty: 'normal', title: 'Secret Ingredient Quest', description: 'Tích lũy 5.000 Tiền Vàng từ các hoạt động.', objective: 'earn_gold', target: 5000, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1500, diamonds: 25, exp: 650 }, createdAt: now },
    { id: 'spec-13', code: 'SPEC-13', category: 'special', difficulty: 'hard', title: 'Mystery Challenge Quest', description: 'Hoàn thành 5 màn Sáng Tạo Ẩm Thực.', objective: 'play_creative', target: 5, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 1800, specialtyCurrency: { id: 'culinaryCrystals', amount: 8 }, exp: 800, boxId: 'box-epic' }, createdAt: now },
    { id: 'spec-14', code: 'SPEC-14', category: 'special', difficulty: 'legendary', title: 'Legendary Creation Quest', description: 'Đạt 8 lần xếp hạng SSS tuyệt đối.', objective: 'score_sss', target: 8, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 4500, diamonds: 80, specialtyCurrency: { id: 'culinaryCrystals', amount: 15 }, exp: 2400, boxId: 'box-legendary' }, createdAt: now },
    { id: 'spec-15', code: 'SPEC-15', category: 'special', difficulty: 'mythical', title: 'Mythical Creation Quest', description: 'Hoàn thành 50 minigame trên toàn vương quốc Starlight.', objective: 'play_any', target: 50, progress: 0, status: 'IN_PROGRESS', rewards: { gold: 8500, diamonds: 150, specialtyCurrency: { id: 'culinaryCrystals', amount: 30 }, exp: 4800, boxId: 'box-grand-culinary' }, createdAt: now },
  ];
}

export function createInfiniteQuest(
  seqNumber: number,
  difficulty: StarlightDifficulty
): StarlightQuest {
  const diffMeta = DIFFICULTIES_BY_ID.get(difficulty) || STARLIGHT_DIFFICULTIES[1];
  const pool: Array<{
    objective: QuestObjectiveType;
    title: string;
    desc: (t: number) => string;
    currency: StarlightCurrencyId;
    baseTarget: number;
  }> = [
    { objective: 'play_cooking', title: 'Lò Lửa Vô Hạn', desc: (t) => `Hoàn thành ${t} thử thách Nấu Ăn.`, currency: 'chefTokens', baseTarget: 1 },
    { objective: 'play_baking', title: 'Mẻ Bánh Ánh Sao', desc: (t) => `Hoàn thành ${t} thử thách Làm Bánh.`, currency: 'bakingStars', baseTarget: 1 },
    { objective: 'play_drink', title: 'Quầy Bar Không Ngủ', desc: (t) => `Hoàn thành ${t} thử thách Pha Chế.`, currency: 'mixologyPoints', baseTarget: 1 },
    { objective: 'play_restaurant', title: 'Cao Điểm Nhà Hàng', desc: (t) => `Hoàn thành ${t} màn Quản Lý Nhà Hàng.`, currency: 'reputationPoints', baseTarget: 1 },
    { objective: 'play_competition', title: 'Đấu Trường Bất Tận', desc: (t) => `Hoàn thành ${t} trận Đấu Trường Ẩm Thực.`, currency: 'diamonds', baseTarget: 1 },
    { objective: 'play_creative', title: 'Xưởng Sáng Tạo Vô Cực', desc: (t) => `Hoàn thành ${t} màn Sáng Tạo Ẩm Thực.`, currency: 'culinaryCrystals', baseTarget: 1 },
    { objective: 'score_sss', title: 'Truy Tìm Điểm Hoàn Hảo', desc: (t) => `Đạt ${t} lần xếp hạng SSS.`, currency: 'diamonds', baseTarget: 1 },
    { objective: 'play_any', title: 'Hành Trình Bếp Trưởng Vô Hạn', desc: (t) => `Hoàn thành ${t} minigame bất kỳ.`, currency: 'gold', baseTarget: 2 },
    { objective: 'open_box', title: 'Khai Mở Kho Báu Vô Hạn', desc: (t) => `Mở ${t} rương phần thưởng.`, currency: 'eventTickets', baseTarget: 1 },
  ];

  const picked = pool[(seqNumber - 1) % pool.length];
  const diffIndex = STARLIGHT_DIFFICULTIES.findIndex((d) => d.id === difficulty);
  const target = Math.max(1, picked.baseTarget + Math.floor(diffIndex / 2));
  const mult = diffMeta.multiplier;
  const code = `QUEST #${String(seqNumber).padStart(3, '0')}`;

  const boxByDiff: Partial<Record<StarlightDifficulty, string>> = {
    hard: 'box-rare',
    expert: 'box-epic',
    master: 'box-epic',
    legendary: 'box-legendary',
    mythical: 'box-mythical',
  };

  return {
    id: `inf-quest-${seqNumber}-${Date.now()}`,
    code,
    category: 'infinite',
    difficulty,
    title: `${code} · ${picked.title} (${diffMeta.nameVi})`,
    description: picked.desc(target),
    objective: picked.objective,
    target,
    progress: 0,
    status: 'IN_PROGRESS',
    rewards: {
      gold: Math.round(320 * mult * target),
      diamonds: diffIndex >= 2 ? Math.round(6 * mult) : 3,
      specialtyCurrency:
        picked.currency !== 'gold' && picked.currency !== 'diamonds'
          ? { id: picked.currency, amount: Math.max(2, Math.round((picked.currency === 'culinaryCrystals' ? 2 : 16) * mult)) }
          : undefined,
      exp: Math.round(160 * mult * target),
      boxId: boxByDiff[difficulty],
    },
    createdAt: Date.now(),
  };
}

export function createDefaultStarlightState(): StarlightKingdomState {
  const dateKey = getLocalDateKey();
  const weekKey = getWeekKey(dateKey);
  const monthKey = getMonthKey(dateKey);
  const initialQuests: StarlightQuest[] = [
    ...buildDailyQuests(dateKey),
    ...buildWeeklyQuests(weekKey),
    ...buildMonthlyQuests(monthKey),
    ...buildPermanentQuests(),
    createInfiniteQuest(1, 'easy'),
    createInfiniteQuest(2, 'normal'),
    createInfiniteQuest(3, 'hard'),
  ];

  return {
    version: 1,
    currencies: {
      gold: 1800,
      diamonds: 45,
      chefTokens: 60,
      bakingStars: 60,
      mixologyPoints: 60,
      reputationPoints: 50,
      eventTickets: 5,
      culinaryCrystals: 8,
    },
    specialtyExp: {
      cooking: 0,
      baking: 0,
      mixing: 0,
      restaurant: 0,
      creativity: 0,
    },
    totalExp: 0,
    totalGoldEarned: 1800,
    shopExp: 0,
    currentStreak: 0,
    maxComboStreak: 0,
    lastActiveDateKey: dateKey,
    dailyResetKey: dateKey,
    weeklyResetKey: weekKey,
    monthlyResetKey: monthKey,
    gameRecords: {},
    unlockedGameIds: STARLIGHT_456_MINIGAMES.filter((g) => g.defaultUnlocked).map((g) => g.id),
    logbookPinnedGameIds: [],
    logbookNotes: {},
    unlockHistory: [],
    inventory: {
      'item-himalayan-salt': 2,
      'item-danish-butter': 2,
      'item-crystal-boba': 1,
    },
    boxes: {
      'box-common': 2,
      'box-daily': 1,
      'box-rare': 1,
    },
    quests: initialQuests,
    trackedQuestIds: [initialQuests[1].id, initialQuests[2].id],
    infiniteQuestCounter: 3,
    questsCompletedCount: 0,
    infiniteQuestsCompletedCount: 0,
    boxesOpenedCount: 0,
    shopPurchasesCount: 0,
    exchangesMadeCount: 0,
    eventsJoinedCount: 0,
    favoriteItemIds: [],
    recentlyViewedItemIds: [],
    recentlyPurchasedItemIds: [],
    shopStockUsed: {},
    claimedCollectionIds: [],
    claimedAchievementIds: [],
    unlockedTitles: ['Đầu Bếp Tập Sự Starlight'],
    equippedTitle: 'Đầu Bếp Tập Sự Starlight',
    activeSeasonId: 'season-spring',
    selectedGuildId: 'guild-starlight',
    claimedSeasonRewardIds: [],
    eventPlayCounts: {},
    rewardHistory: [],
    questHistory: [],
    purchaseHistory: [],
    exchangeHistory: [],
    shopNotifications: [
      {
        id: 'notif-welcome',
        timestamp: Date.now(),
        message: 'Chào mừng tới Starlight Kingdom 456 Minigame! Đã tặng sẵn 4 rương khởi đầu & mở 60 minigame đầu tiên.',
        read: false,
      },
    ],
    rankingHistory: [],
    achievementHistory: [],
  };
}

const DEFAULT_UNLOCKED_ID_SET = new Set(
  STARLIGHT_456_MINIGAMES.filter((g) => g.defaultUnlocked).map((g) => g.id)
);

function normalizeAndRefreshResets(raw: Partial<StarlightKingdomState> | null): StarlightKingdomState {
  const base = createDefaultStarlightState();
  if (!raw || typeof raw !== 'object') return base;

  const gameRecords = raw.gameRecords || {};
  const unlockedSet = new Set<string>([
    ...DEFAULT_UNLOCKED_ID_SET,
    ...(Array.isArray(raw.unlockedGameIds) ? raw.unlockedGameIds : []),
    ...Object.keys(gameRecords),
  ]);

  const rawNotes: Record<string, string> = {};
  if (raw.logbookNotes && typeof raw.logbookNotes === 'object') {
    Object.entries(raw.logbookNotes).forEach(([k, v]) => {
      if (typeof v === 'string' && v.trim()) {
        rawNotes[k] = v;
      }
    });
  }

  const state: StarlightKingdomState = {
    ...base,
    ...raw,
    currencies: { ...base.currencies, ...(raw.currencies || {}) },
    specialtyExp: { ...base.specialtyExp, ...(raw.specialtyExp || {}) },
    gameRecords,
    unlockedGameIds: Array.from(unlockedSet),
    logbookPinnedGameIds: Array.isArray(raw.logbookPinnedGameIds) ? raw.logbookPinnedGameIds : [],
    logbookNotes: rawNotes,
    unlockHistory: Array.isArray(raw.unlockHistory) ? raw.unlockHistory : [],
    inventory: raw.inventory || base.inventory,
    boxes: raw.boxes || base.boxes,
    quests: Array.isArray(raw.quests) && raw.quests.length > 0 ? raw.quests : base.quests,
    trackedQuestIds: Array.isArray(raw.trackedQuestIds) ? raw.trackedQuestIds : base.trackedQuestIds,
    favoriteItemIds: Array.isArray(raw.favoriteItemIds) ? raw.favoriteItemIds : [],
    recentlyViewedItemIds: Array.isArray(raw.recentlyViewedItemIds) ? raw.recentlyViewedItemIds : [],
    recentlyPurchasedItemIds: Array.isArray(raw.recentlyPurchasedItemIds) ? raw.recentlyPurchasedItemIds : [],
    shopStockUsed: raw.shopStockUsed || {},
    claimedCollectionIds: Array.isArray(raw.claimedCollectionIds) ? raw.claimedCollectionIds : [],
    claimedAchievementIds: Array.isArray(raw.claimedAchievementIds) ? raw.claimedAchievementIds : [],
    unlockedTitles: Array.isArray(raw.unlockedTitles) && raw.unlockedTitles.length > 0 ? raw.unlockedTitles : base.unlockedTitles,
    claimedSeasonRewardIds: Array.isArray(raw.claimedSeasonRewardIds) ? raw.claimedSeasonRewardIds : [],
    eventPlayCounts: raw.eventPlayCounts || {},
    rewardHistory: Array.isArray(raw.rewardHistory) ? raw.rewardHistory : [],
    questHistory: Array.isArray(raw.questHistory) ? raw.questHistory : [],
    purchaseHistory: Array.isArray(raw.purchaseHistory) ? raw.purchaseHistory : [],
    exchangeHistory: Array.isArray(raw.exchangeHistory) ? raw.exchangeHistory : [],
    shopNotifications: Array.isArray(raw.shopNotifications) ? raw.shopNotifications : base.shopNotifications,
    rankingHistory: Array.isArray(raw.rankingHistory) ? raw.rankingHistory : [],
    achievementHistory: Array.isArray(raw.achievementHistory) ? raw.achievementHistory : [],
  };

  // Clamp all currency balances to >= 0
  (Object.keys(state.currencies) as StarlightCurrencyId[]).forEach((k) => {
    const val = Number(state.currencies[k]);
    state.currencies[k] = Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  });

  const today = getLocalDateKey();
  const weekKey = getWeekKey(today);
  const monthKey = getMonthKey(today);

  if (state.dailyResetKey !== today) {
    state.quests = [
      ...state.quests.filter((q) => q.category !== 'daily'),
      ...buildDailyQuests(today),
    ];
    // Reset daily shop stock
    Object.keys(state.shopStockUsed).forEach((itemId) => {
      const def = SHOP_ITEMS_BY_ID.get(itemId);
      if (def?.stockType === 'daily') delete state.shopStockUsed[itemId];
    });
    state.dailyResetKey = today;
  }

  if (state.weeklyResetKey !== weekKey) {
    state.quests = [
      ...state.quests.filter((q) => q.category !== 'weekly'),
      ...buildWeeklyQuests(weekKey),
    ];
    Object.keys(state.shopStockUsed).forEach((itemId) => {
      const def = SHOP_ITEMS_BY_ID.get(itemId);
      if (def?.stockType === 'weekly') delete state.shopStockUsed[itemId];
    });
    state.weeklyResetKey = weekKey;
  }

  if (state.monthlyResetKey !== monthKey) {
    state.quests = [
      ...state.quests.filter((q) => q.category !== 'monthly'),
      ...buildMonthlyQuests(monthKey),
    ];
    Object.keys(state.shopStockUsed).forEach((itemId) => {
      const def = SHOP_ITEMS_BY_ID.get(itemId);
      if (def?.stockType === 'monthly') delete state.shopStockUsed[itemId];
    });
    state.monthlyResetKey = monthKey;
  }

  return state;
}

export function readStarlightState(): StarlightKingdomState {
  if (typeof window === 'undefined') return createDefaultStarlightState();
  try {
    const raw = window.localStorage.getItem(STARLIGHT_STORAGE_KEY);
    if (!raw) return createDefaultStarlightState();
    return normalizeAndRefreshResets(JSON.parse(raw) as Partial<StarlightKingdomState>);
  } catch {
    return createDefaultStarlightState();
  }
}

export function saveStarlightState(next: StarlightKingdomState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STARLIGHT_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(STARLIGHT_UPDATE_EVENT));
    broadcastSyncSignal('local-module', STARLIGHT_STORAGE_KEY);
  } catch {
    // ignore storage quota
  }
}

function advanceQuestsByObjective(
  quests: StarlightQuest[],
  objective: QuestObjectiveType,
  amount: number
): StarlightQuest[] {
  if (amount <= 0) return quests;
  const now = Date.now();
  return quests.map((q) => {
    if (q.status === 'CLAIMED' || q.status === 'EXPIRED' || q.status === 'LOCKED') return q;
    if (q.objective !== objective) return q;
    const nextProgress = Math.min(q.target, q.progress + amount);
    const done = nextProgress >= q.target;
    return {
      ...q,
      progress: nextProgress,
      status: done ? 'CLAIMABLE' : 'IN_PROGRESS',
      completedAt: done ? q.completedAt || now : q.completedAt,
    };
  });
}

export function getAchievementProgressValue(
  state: StarlightKingdomState,
  metric: AchievementMetricKey
): number {
  const entries = Object.entries(state.gameRecords);
  const sumPlaysForDivision = (div: string) =>
    entries.reduce((acc, [id, rec]) => {
      const g = STARLIGHT_GAMES_BY_ID.get(id);
      return g && g.division === div ? acc + rec.plays : acc;
    }, 0);

  switch (metric) {
    case 'cookingPlays':
      return sumPlaysForDivision('cooking');
    case 'bakingPlays':
      return sumPlaysForDivision('baking');
    case 'drinkPlays':
      return sumPlaysForDivision('drinks');
    case 'restaurantPlays':
      return sumPlaysForDivision('restaurant');
    case 'competitionPlays':
      return sumPlaysForDivision('competition');
    case 'creativePlays':
      return sumPlaysForDivision('creative');
    case 'totalPlays':
      return entries.reduce((acc, [, rec]) => acc + rec.plays, 0);
    case 'uniqueGamesPlayed':
      return entries.filter(([, rec]) => rec.plays > 0).length;
    case 'sssCount':
      return entries.reduce((acc, [, rec]) => acc + rec.sssCount, 0);
    case 'maxComboStreak':
      return state.maxComboStreak;
    case 'questsCompleted':
      return state.questsCompletedCount;
    case 'infiniteQuestsCompleted':
      return state.infiniteQuestsCompletedCount;
    case 'shopPurchases':
      return state.shopPurchasesCount;
    case 'uniqueItemsOwned':
      return Object.values(state.inventory).filter((qty) => qty > 0).length;
    case 'boxesOpened':
      return state.boxesOpenedCount;
    case 'exchangesMade':
      return state.exchangesMadeCount;
    case 'collectionsCompleted':
      return state.claimedCollectionIds.length;
    case 'shopLevel':
      return getShopLevelByExp(state.shopExp).level;
    case 'eventsJoined':
      return state.eventsJoinedCount;
    case 'totalGoldEarned':
      return state.totalGoldEarned;
    default:
      return 0;
  }
}

export function getInventoryBonusStats(state: StarlightKingdomState): {
  quality: number;
  speed: number;
  creativity: number;
} {
  let quality = 0;
  let speed = 0;
  let creativity = 0;
  Object.entries(state.inventory).forEach(([itemId, qty]) => {
    if (qty <= 0) return;
    const def = SHOP_ITEMS_BY_ID.get(itemId);
    if (!def) return;
    quality += def.qualityBonus;
    speed += def.speedBonus;
    creativity += def.creativityBonus;
  });
  return {
    quality: Math.min(45, Math.round(quality * 0.12)),
    speed: Math.min(45, Math.round(speed * 0.12)),
    creativity: Math.min(45, Math.round(creativity * 0.12)),
  };
}

export function recordMinigameCompletion(
  gameId: string,
  difficulty: StarlightDifficulty,
  rawCriteria: MinigameCriteriaScores,
  perfectService: boolean
): { nextState: StarlightKingdomState; summary: MinigameCompletionSummary } {
  const prev = readStarlightState();
  const game = STARLIGHT_GAMES_BY_ID.get(gameId);
  if (!game) {
    throw new Error('Minigame không tồn tại');
  }
  const div = DIVISIONS_BY_ID.get(game.division)!;
  const diffMeta = DIFFICULTIES_BY_ID.get(difficulty) || STARLIGHT_DIFFICULTIES[1];
  const bonus = getInventoryBonusStats(prev);

  const criteria: MinigameCriteriaScores = {
    quality: Math.min(200, Math.max(0, Math.round(rawCriteria.quality + bonus.quality * 0.4))),
    accuracy: Math.min(200, Math.max(0, Math.round(rawCriteria.accuracy))),
    creativity: Math.min(200, Math.max(0, Math.round(rawCriteria.creativity + bonus.creativity * 0.4))),
    speed: Math.min(200, Math.max(0, Math.round(rawCriteria.speed + bonus.speed * 0.4))),
    presentation: Math.min(200, Math.max(0, Math.round(rawCriteria.presentation))),
  };

  const totalScore =
    criteria.quality +
    criteria.accuracy +
    criteria.creativity +
    criteria.speed +
    criteria.presentation;

  const gradeMeta = computeStarlightGrade(totalScore);
  const existingRec = prev.gameRecords[gameId];
  const isFirstClear = !existingRec;
  const nextStreak = totalScore >= 350 ? prev.currentStreak + 1 : 0;

  // Evaluate 7 Combos
  const combos: StarlightComboId[] = [];
  if (gradeMeta.grade === 'SSS' || criteria.accuracy >= 180) combos.push('perfect');
  if (criteria.speed >= 175) combos.push('speed');
  if (criteria.quality >= 175) combos.push('quality');
  if (criteria.creativity >= 170 || criteria.presentation >= 175) combos.push('creative');
  if (perfectService) combos.push('service');
  if (nextStreak >= 3) combos.push('daily');
  if (combos.length >= 3) combos.push('master');

  const comboBonusMult =
    1 +
    combos.reduce((acc, cId) => {
      const m = STARLIGHT_COMBOS.find((x) => x.id === cId);
      return acc + (m ? m.bonusPct / 100 : 0);
    }, 0);

  const firstClearMult = isFirstClear ? 1.5 : 1.0;
  const totalMult = gradeMeta.rewardMultiplier * diffMeta.multiplier * comboBonusMult * firstClearMult;

  const goldEarned = Math.max(60, Math.round(game.baseGold * totalMult));
  const specCurrencyEarned = Math.max(6, Math.round(game.baseSpecialtyCurrency * totalMult * (div.primaryCurrency === 'culinaryCrystals' ? 0.25 : 1)));
  const diamondsEarned =
    gradeMeta.grade === 'SSS'
      ? Math.round(8 * diffMeta.multiplier)
      : gradeMeta.grade === 'SS'
      ? Math.round(5 * diffMeta.multiplier)
      : gradeMeta.grade === 'S'
      ? 3
      : isFirstClear
      ? 3
      : 0;
  const crystalsEarned =
    gradeMeta.grade === 'SSS' && (difficulty === 'master' || difficulty === 'legendary' || difficulty === 'mythical')
      ? Math.max(2, Math.round(diffMeta.multiplier))
      : gradeMeta.grade === 'SSS'
      ? 1
      : 0;

  const currenciesEarned: Partial<Record<StarlightCurrencyId, number>> = {
    gold: goldEarned,
  };
  currenciesEarned[div.primaryCurrency] = (currenciesEarned[div.primaryCurrency] || 0) + specCurrencyEarned;
  if (diamondsEarned > 0) currenciesEarned.diamonds = (currenciesEarned.diamonds || 0) + diamondsEarned;
  if (crystalsEarned > 0) currenciesEarned.culinaryCrystals = (currenciesEarned.culinaryCrystals || 0) + crystalsEarned;
  if (isFirstClear) currenciesEarned.eventTickets = (currenciesEarned.eventTickets || 0) + 1;

  const expEarned = Math.max(50, Math.round(game.baseExp * totalMult));

  // Reward Box Drop
  let droppedBoxId: string | undefined;
  if (gradeMeta.grade === 'SSS' && (difficulty === 'legendary' || difficulty === 'mythical')) {
    droppedBoxId = 'box-mythical';
  } else if (gradeMeta.grade === 'SSS') {
    droppedBoxId = 'box-epic';
  } else if (gradeMeta.grade === 'SS') {
    droppedBoxId = 'box-rare';
  } else if (gradeMeta.grade === 'S' || isFirstClear) {
    droppedBoxId = 'box-uncommon';
  } else if (totalScore >= 350) {
    droppedBoxId = 'box-common';
  }

  const nextCurrencies = { ...prev.currencies };
  (Object.entries(currenciesEarned) as Array<[StarlightCurrencyId, number]>).forEach(([k, v]) => {
    nextCurrencies[k] = (nextCurrencies[k] || 0) + v;
  });

  const nextSpecialtyExp = {
    ...prev.specialtyExp,
    [game.specialty]: (prev.specialtyExp[game.specialty] || 0) + expEarned,
  };

  const nextBoxes = { ...prev.boxes };
  if (droppedBoxId) {
    nextBoxes[droppedBoxId] = (nextBoxes[droppedBoxId] || 0) + 1;
  }

  const clearedDiffs = new Set<StarlightDifficulty>(existingRec?.clearedDifficulties || []);
  clearedDiffs.add(difficulty);
  const now = Date.now();
  const nextRec: MinigameRecord = {
    plays: (existingRec?.plays || 0) + 1,
    bestScore: Math.max(existingRec?.bestScore || 0, totalScore),
    bestGrade:
      !existingRec || totalScore >= existingRec.bestScore
        ? gradeMeta.grade
        : existingRec.bestGrade,
    sssCount: (existingRec?.sssCount || 0) + (gradeMeta.grade === 'SSS' ? 1 : 0),
    firstClearedAt: existingRec?.firstClearedAt || now,
    lastPlayedAt: now,
    clearedDifficulties: Array.from(clearedDiffs),
  };

  // Advance Quests
  let nextQuests = advanceQuestsByObjective(prev.quests, 'play_any', 1);
  const divToObj: Record<string, QuestObjectiveType> = {
    cooking: 'play_cooking',
    baking: 'play_baking',
    drinks: 'play_drink',
    restaurant: 'play_restaurant',
    competition: 'play_competition',
    creative: 'play_creative',
  };
  nextQuests = advanceQuestsByObjective(nextQuests, divToObj[game.division], 1);
  if (gradeMeta.grade === 'SSS') {
    nextQuests = advanceQuestsByObjective(nextQuests, 'score_sss', 1);
  }
  nextQuests = advanceQuestsByObjective(nextQuests, 'earn_gold', goldEarned);

  const claimId = makeUid('RWD');
  const rewardEntry: RewardHistoryEntry = {
    claimId,
    source: `Minigame #${game.codeStr} · ${game.nameVi} (${gradeMeta.grade})`,
    summary: `+${goldEarned} Vàng, +${expEarned} EXP${droppedBoxId ? ` & 1 ${REWARD_BOXES_BY_ID.get(droppedBoxId)?.nameVi || 'Rương'}` : ''}`,
    timestamp: now,
    currencies: currenciesEarned,
  };

  const nextRecords = { ...prev.gameRecords, [gameId]: nextRec };
  const divPlayCounts: Record<StarlightDivisionId, number> = {
    cooking: 0,
    baking: 0,
    drinks: 0,
    restaurant: 0,
    competition: 0,
    creative: 0,
  };
  Object.entries(nextRecords).forEach(([id, r]) => {
    const def = STARLIGHT_GAMES_BY_ID.get(id);
    if (def && r.plays > 0) {
      divPlayCounts[def.division] += r.plays;
    }
  });

  const unlockedSet = new Set(prev.unlockedGameIds);
  unlockedSet.add(gameId);
  const newUnlockEntries: UnlockHistoryEntry[] = [];
  const divPlaysForThisGame = divPlayCounts[game.division];
  STARLIGHT_456_MINIGAMES.forEach((g) => {
    if (
      g.division === game.division &&
      !unlockedSet.has(g.id) &&
      divPlaysForThisGame >= g.requiredDivisionPlays
    ) {
      unlockedSet.add(g.id);
      newUnlockEntries.push({
        id: makeUid('ULK'),
        gameId: g.id,
        codeStr: g.codeStr,
        nameVi: g.nameVi,
        method: 'milestone',
        timestamp: now,
      });
    }
  });

  const unlockNotif: ShopNotificationEntry[] =
    newUnlockEntries.length > 0
      ? [
          {
            id: makeUid('NTF'),
            timestamp: now,
            message: `Mở khóa ${newUnlockEntries.length} minigame mới khu ${div.nameVi}: ${newUnlockEntries
              .slice(0, 3)
              .map((u) => `#${u.codeStr}`)
              .join(', ')}${newUnlockEntries.length > 3 ? '...' : ''}!`,
            read: false,
          },
        ]
      : [];

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: nextCurrencies,
    specialtyExp: nextSpecialtyExp,
    totalExp: prev.totalExp + expEarned,
    totalGoldEarned: prev.totalGoldEarned + goldEarned,
    currentStreak: nextStreak,
    maxComboStreak: Math.max(prev.maxComboStreak, nextStreak),
    lastActiveDateKey: getLocalDateKey(),
    gameRecords: nextRecords,
    unlockedGameIds: Array.from(unlockedSet),
    unlockHistory: [...newUnlockEntries, ...prev.unlockHistory].slice(0, 150),
    shopNotifications: [...unlockNotif, ...prev.shopNotifications].slice(0, 60),
    boxes: nextBoxes,
    quests: nextQuests,
    rewardHistory: [rewardEntry, ...prev.rewardHistory].slice(0, 120),
  };

  saveStarlightState(nextState);

  return {
    nextState,
    summary: {
      gameId,
      difficulty,
      criteria,
      totalScore,
      grade: gradeMeta.grade,
      combosTriggered: combos,
      isFirstClear,
      currenciesEarned,
      expEarned,
      droppedBoxId,
      claimId,
    },
  };
}

export function generateNewInfiniteQuest(
  difficulty: StarlightDifficulty
): StarlightKingdomState {
  const prev = readStarlightState();
  const nextCounter = prev.infiniteQuestCounter + 1;
  const newQuest = createInfiniteQuest(nextCounter, difficulty);
  const next: StarlightKingdomState = {
    ...prev,
    infiniteQuestCounter: nextCounter,
    quests: [newQuest, ...prev.quests],
    trackedQuestIds: [newQuest.id, ...prev.trackedQuestIds].slice(0, 5),
  };
  saveStarlightState(next);
  return next;
}

export function toggleTrackQuest(questId: string): StarlightKingdomState {
  const prev = readStarlightState();
  const exists = prev.trackedQuestIds.includes(questId);
  const nextTracked = exists
    ? prev.trackedQuestIds.filter((id) => id !== questId)
    : [questId, ...prev.trackedQuestIds].slice(0, 6);
  const next: StarlightKingdomState = { ...prev, trackedQuestIds: nextTracked };
  saveStarlightState(next);
  return next;
}

export function claimStarlightQuest(
  questId: string
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const target = prev.quests.find((q) => q.id === questId);
  if (!target || target.status !== 'CLAIMABLE') {
    return { ok: false, message: 'Nhiệm vụ chưa đủ điều kiện nhận thưởng.', nextState: prev };
  }

  const now = Date.now();
  const nextCurrencies = { ...prev.currencies };
  const gained: Partial<Record<StarlightCurrencyId, number>> = { gold: target.rewards.gold };
  nextCurrencies.gold += target.rewards.gold;
  if (target.rewards.diamonds) {
    nextCurrencies.diamonds += target.rewards.diamonds;
    gained.diamonds = target.rewards.diamonds;
  }
  if (target.rewards.specialtyCurrency) {
    const sc = target.rewards.specialtyCurrency;
    nextCurrencies[sc.id] = (nextCurrencies[sc.id] || 0) + sc.amount;
    gained[sc.id] = (gained[sc.id] || 0) + sc.amount;
  }

  const nextBoxes = { ...prev.boxes };
  if (target.rewards.boxId) {
    nextBoxes[target.rewards.boxId] = (nextBoxes[target.rewards.boxId] || 0) + 1;
  }

  let nextQuests: StarlightQuest[] = prev.quests.map((q) =>
    q.id === questId ? { ...q, status: 'CLAIMED', claimedAt: now } : q
  );
  let nextInfCounter = prev.infiniteQuestCounter;
  if (target.category === 'infinite') {
    // Auto-generate next infinite quest immediately!
    nextInfCounter += 1;
    const replacement = createInfiniteQuest(nextInfCounter, target.difficulty);
    nextQuests = [replacement, ...nextQuests.filter((q) => q.id !== questId)];
  }

  const rewardSummary = `+${target.rewards.gold} Vàng${target.rewards.diamonds ? `, +${target.rewards.diamonds} Kim Cương` : ''}, +${target.rewards.exp} EXP${target.rewards.boxId ? ` & 1 Rương` : ''}`;

  const qHistory: QuestHistoryEntry = {
    id: makeUid('QH'),
    questCode: target.code,
    title: target.title,
    category: target.category,
    difficulty: target.difficulty,
    claimedAt: now,
    rewardSummary,
  };

  const rHistory: RewardHistoryEntry = {
    claimId: makeUid('RWD'),
    source: `Nhiệm vụ ${target.code} · ${target.title}`,
    summary: rewardSummary,
    timestamp: now,
    currencies: gained,
  };

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: nextCurrencies,
    totalExp: prev.totalExp + target.rewards.exp,
    totalGoldEarned: prev.totalGoldEarned + target.rewards.gold,
    boxes: nextBoxes,
    quests: nextQuests,
    trackedQuestIds: prev.trackedQuestIds.filter((id) => id !== questId),
    infiniteQuestCounter: nextInfCounter,
    questsCompletedCount: prev.questsCompletedCount + 1,
    infiniteQuestsCompletedCount:
      prev.infiniteQuestsCompletedCount + (target.category === 'infinite' ? 1 : 0),
    questHistory: [qHistory, ...prev.questHistory].slice(0, 150),
    rewardHistory: [rHistory, ...prev.rewardHistory].slice(0, 120),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Đã nhận thưởng ${target.code}: ${rewardSummary}`, nextState };
}

function rollWeightedRarity(weights: Partial<Record<StarlightRarity, number>>): StarlightRarity {
  const entries = Object.entries(weights) as Array<[StarlightRarity, number]>;
  const total = entries.reduce((acc, [, w]) => acc + w, 0);
  let r = Math.random() * total;
  for (const [rarity, w] of entries) {
    r -= w;
    if (r <= 0) return rarity;
  }
  return entries[0]?.[0] || 'common';
}

export interface OpenedBoxResult {
  boxId: string;
  boxName: string;
  count: number;
  currencies: Partial<Record<StarlightCurrencyId, number>>;
  items: Array<{ itemId: string; name: string; emoji: string; rarity: StarlightRarity; qty: number }>;
  claimId: string;
}

export function openRewardBox(
  boxId: string,
  count = 1
): { ok: boolean; message: string; result?: OpenedBoxResult; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const boxDef = REWARD_BOXES_BY_ID.get(boxId);
  const owned = prev.boxes[boxId] || 0;
  const openCount = Math.max(1, Math.min(count, owned));
  if (!boxDef || owned < 1) {
    return { ok: false, message: 'Bạn không còn rương loại này trong kho.', nextState: prev };
  }

  const nextCurrencies = { ...prev.currencies };
  const gainedCurrencies: Partial<Record<StarlightCurrencyId, number>> = {};
  const nextInventory = { ...prev.inventory };
  const rolledItemsMap = new Map<string, { itemId: string; name: string; emoji: string; rarity: StarlightRarity; qty: number }>();

  const nonBoxItems = STARLIGHT_SHOP_ITEMS.filter((i) => !i.grantsBoxId);

  for (let i = 0; i < openCount; i += 1) {
    const [gMin, gMax] = boxDef.goldRange;
    const goldGain = Math.floor(gMin + Math.random() * (gMax - gMin + 1));
    nextCurrencies.gold += goldGain;
    gainedCurrencies.gold = (gainedCurrencies.gold || 0) + goldGain;

    if (boxDef.bonusCurrency) {
      const [bMin, bMax] = boxDef.bonusCurrency.range;
      const bGain = Math.floor(bMin + Math.random() * (bMax - bMin + 1));
      const cId = boxDef.bonusCurrency.id;
      nextCurrencies[cId] = (nextCurrencies[cId] || 0) + bGain;
      gainedCurrencies[cId] = (gainedCurrencies[cId] || 0) + bGain;
    }

    const rolledRarity = rollWeightedRarity(boxDef.dropRarityWeights);
    const candidates = nonBoxItems.filter((item) => item.rarity === rolledRarity);
    const pool = candidates.length > 0 ? candidates : nonBoxItems;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      nextInventory[picked.id] = (nextInventory[picked.id] || 0) + 1;
      const prevEntry = rolledItemsMap.get(picked.id);
      if (prevEntry) {
        prevEntry.qty += 1;
      } else {
        rolledItemsMap.set(picked.id, {
          itemId: picked.id,
          name: picked.name,
          emoji: picked.emoji,
          rarity: picked.rarity,
          qty: 1,
        });
      }
    }
  }

  const rolledItems = Array.from(rolledItemsMap.values());
  const nextBoxes = { ...prev.boxes, [boxId]: Math.max(0, owned - openCount) };
  let nextQuests = advanceQuestsByObjective(prev.quests, 'open_box', openCount);
  nextQuests = advanceQuestsByObjective(nextQuests, 'earn_gold', gainedCurrencies.gold || 0);

  const claimId = makeUid('BOX');
  const now = Date.now();
  const rewardEntry: RewardHistoryEntry = {
    claimId,
    source: `Mở x${openCount} ${boxDef.nameVi}`,
    summary: `+${gainedCurrencies.gold || 0} Vàng & ${rolledItems.length} vật phẩm quý`,
    timestamp: now,
    currencies: gainedCurrencies,
    items: rolledItems.map(({ itemId, name, rarity, qty }) => ({ itemId, name, rarity, qty })),
  };

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: nextCurrencies,
    totalGoldEarned: prev.totalGoldEarned + (gainedCurrencies.gold || 0),
    inventory: nextInventory,
    boxes: nextBoxes,
    boxesOpenedCount: prev.boxesOpenedCount + openCount,
    quests: nextQuests,
    rewardHistory: [rewardEntry, ...prev.rewardHistory].slice(0, 120),
  };

  saveStarlightState(nextState);

  return {
    ok: true,
    message: `Đã mở x${openCount} ${boxDef.nameVi}!`,
    result: {
      boxId,
      boxName: boxDef.nameVi,
      count: openCount,
      currencies: gainedCurrencies,
      items: rolledItems,
      claimId,
    },
    nextState,
  };
}

export function getEffectiveShopPrice(
  itemId: string,
  shopExp: number
): number {
  const item = SHOP_ITEMS_BY_ID.get(itemId);
  if (!item) return 0;
  const shopLevel = getShopLevelByExp(shopExp);
  const itemDisc = item.discountPct || 0;
  const totalDiscPct = Math.min(45, itemDisc + shopLevel.discountPct);
  return Math.max(1, Math.round(item.price * (1 - totalDiscPct / 100)));
}

export function checkoutShopCart(
  cart: Array<{ itemId: string; qty: number }>
): { ok: boolean; message: string; tx?: ShopTransactionEntry; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  if (!cart.length) {
    return { ok: false, message: 'Giỏ hàng đang trống.', nextState: prev };
  }

  const shopLevel = getShopLevelByExp(prev.shopExp);
  const playerRank = getPlayerRankByExp(prev.totalExp);
  const isVipUnlocked = shopLevel.level >= 6 || playerRank.index >= 7;

  const totalsByCurrency: Partial<Record<StarlightCurrencyId, number>> = {};
  const txItems: ShopTransactionEntry['items'] = [];

  for (const row of cart) {
    const qty = Math.max(1, Math.floor(row.qty));
    const item = SHOP_ITEMS_BY_ID.get(row.itemId);
    if (!item) return { ok: false, message: 'Vật phẩm không tồn tại.', nextState: prev };
    if (shopLevel.level < item.minShopLevel) {
      return { ok: false, message: `${item.name} yêu cầu Cửa Hàng Cấp ${item.minShopLevel}.`, nextState: prev };
    }
    if (item.vipOnly && !isVipUnlocked) {
      return { ok: false, message: `${item.name} dành cho VIP (Cửa Hàng Lv.6 hoặc Master Chef).`, nextState: prev };
    }
    if (item.maxStock !== undefined) {
      const used = prev.shopStockUsed[item.id] || 0;
      if (used + qty > item.maxStock) {
        return { ok: false, message: `${item.name} chỉ còn ${Math.max(0, item.maxStock - used)} suất mua.`, nextState: prev };
      }
    }
    const unitPrice = getEffectiveShopPrice(item.id, prev.shopExp);
    totalsByCurrency[item.currency] = (totalsByCurrency[item.currency] || 0) + unitPrice * qty;
    txItems.push({ itemId: item.id, name: item.name, qty, unitPrice, currency: item.currency });
  }

  // Strict non-negative balance check across all currencies
  for (const [cId, needed] of Object.entries(totalsByCurrency) as Array<[StarlightCurrencyId, number]>) {
    if ((prev.currencies[cId] || 0) < needed) {
      return { ok: false, message: `Không đủ số dư để thanh toán đơn hàng.`, nextState: prev };
    }
  }

  const nextCurrencies = { ...prev.currencies };
  for (const [cId, needed] of Object.entries(totalsByCurrency) as Array<[StarlightCurrencyId, number]>) {
    nextCurrencies[cId] = Math.max(0, nextCurrencies[cId] - needed);
  }

  const nextInventory = { ...prev.inventory };
  const nextBoxes = { ...prev.boxes };
  const nextStockUsed = { ...prev.shopStockUsed };
  let totalQty = 0;

  for (const entry of txItems) {
    const def = SHOP_ITEMS_BY_ID.get(entry.itemId)!;
    totalQty += entry.qty;
    if (def.grantsBoxId) {
      nextBoxes[def.grantsBoxId] = (nextBoxes[def.grantsBoxId] || 0) + entry.qty;
    } else {
      nextInventory[def.id] = (nextInventory[def.id] || 0) + entry.qty;
    }
    if (def.maxStock !== undefined) {
      nextStockUsed[def.id] = (nextStockUsed[def.id] || 0) + entry.qty;
    }
  }

  const shopExpGained = Math.max(60, totalQty * 95);
  const now = Date.now();
  const tx: ShopTransactionEntry = {
    txId: makeUid('TXN'),
    timestamp: now,
    items: txItems,
    totalsByCurrency,
    shopExpGained,
  };

  const recentPurchased = [
    ...txItems.map((i) => i.itemId),
    ...prev.recentlyPurchasedItemIds.filter((id) => !txItems.some((t) => t.itemId === id)),
  ].slice(0, 12);

  const nextQuests = advanceQuestsByObjective(prev.quests, 'buy_shop', 1);
  const nextShopLevel = getShopLevelByExp(prev.shopExp + shopExpGained);
  const notifs = [...prev.shopNotifications];
  if (nextShopLevel.level > shopLevel.level) {
    notifs.unshift({
      id: makeUid('NTF'),
      timestamp: now,
      message: `Chúc mừng! Cửa hàng đã thăng lên Cấp ${nextShopLevel.level} (${nextShopLevel.nameVi}) — Giảm ${nextShopLevel.discountPct}% toàn shop!`,
      read: false,
    });
  } else {
    notifs.unshift({
      id: makeUid('NTF'),
      timestamp: now,
      message: `Đơn hàng ${tx.txId} (${totalQty} món) thành công! +${shopExpGained} Shop EXP.`,
      read: false,
    });
  }

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: nextCurrencies,
    inventory: nextInventory,
    boxes: nextBoxes,
    shopExp: prev.shopExp + shopExpGained,
    shopPurchasesCount: prev.shopPurchasesCount + 1,
    shopStockUsed: nextStockUsed,
    recentlyPurchasedItemIds: recentPurchased,
    quests: nextQuests,
    purchaseHistory: [tx, ...prev.purchaseHistory].slice(0, 100),
    shopNotifications: notifs.slice(0, 40),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Thanh toán thành công mã ${tx.txId}!`, tx, nextState };
}

export function refundShopTransaction(
  txId: string
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const tx = prev.purchaseHistory.find((t) => t.txId === txId);
  if (!tx || tx.refunded) {
    return { ok: false, message: 'Giao dịch không hợp lệ hoặc đã được hoàn tiền.', nextState: prev };
  }

  // Verify user still owns the items/boxes before refunding
  const nextInventory = { ...prev.inventory };
  const nextBoxes = { ...prev.boxes };
  for (const item of tx.items) {
    const def = SHOP_ITEMS_BY_ID.get(item.itemId);
    if (def?.grantsBoxId) {
      if ((nextBoxes[def.grantsBoxId] || 0) < item.qty) {
        return { ok: false, message: 'Rương từ giao dịch này đã được mở, không thể hoàn tiền.', nextState: prev };
      }
      nextBoxes[def.grantsBoxId] -= item.qty;
    } else {
      if ((nextInventory[item.itemId] || 0) < item.qty) {
        return { ok: false, message: 'Vật phẩm đã sử dụng hết, không thể hoàn tiền.', nextState: prev };
      }
      nextInventory[item.itemId] -= item.qty;
    }
  }

  const nextCurrencies = { ...prev.currencies };
  for (const [cId, amt] of Object.entries(tx.totalsByCurrency) as Array<[StarlightCurrencyId, number]>) {
    nextCurrencies[cId] = (nextCurrencies[cId] || 0) + amt;
  }

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: nextCurrencies,
    inventory: nextInventory,
    boxes: nextBoxes,
    purchaseHistory: prev.purchaseHistory.map((t) =>
      t.txId === txId ? { ...t, refunded: true } : t
    ),
    shopNotifications: [
      { id: makeUid('NTF'), timestamp: Date.now(), message: `Đã hoàn tiền đầy đủ cho đơn ${txId}.`, read: false },
      ...prev.shopNotifications,
    ].slice(0, 40),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Đã hoàn tiền giao dịch ${txId}.`, nextState };
}

export function executeCurrencyExchange(
  offerId: string
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const offer = STARLIGHT_EXCHANGE_OFFERS.find((o) => o.id === offerId);
  if (!offer) return { ok: false, message: 'Gói quy đổi không tồn tại.', nextState: prev };
  if ((prev.currencies[offer.fromCurrency] || 0) < offer.fromAmount) {
    return { ok: false, message: 'Số dư hiện tại chưa đủ để quy đổi.', nextState: prev };
  }

  const nextCurrencies = {
    ...prev.currencies,
    [offer.fromCurrency]: prev.currencies[offer.fromCurrency] - offer.fromAmount,
    [offer.toCurrency]: (prev.currencies[offer.toCurrency] || 0) + offer.toAmount,
  };

  const entry: ExchangeHistoryEntry = {
    id: makeUid('EXC'),
    timestamp: Date.now(),
    label: offer.title,
    detail: `-${offer.fromAmount} → +${offer.toAmount}`,
  };

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: nextCurrencies,
    shopExp: prev.shopExp + 45,
    exchangesMadeCount: prev.exchangesMadeCount + 1,
    quests: advanceQuestsByObjective(prev.quests, 'exchange_currency', 1),
    exchangeHistory: [entry, ...prev.exchangeHistory].slice(0, 80),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Quy đổi thành công: ${offer.title}!`, nextState };
}

export function exchangeDuplicateInventoryItem(
  itemId: string
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const qty = prev.inventory[itemId] || 0;
  const def = SHOP_ITEMS_BY_ID.get(itemId);
  if (!def || qty < 2) {
    return { ok: false, message: 'Cần sở hữu ít nhất 2 món giống nhau để quy đổi vật phẩm trùng lặp.', nextState: prev };
  }

  const refundGold = Math.max(120, Math.round(def.price * (def.currency === 'gold' ? 0.65 : 14)));
  const refundDiamonds = def.rarity === 'legendary' || def.rarity === 'mythical' ? 12 : def.rarity === 'epic' ? 5 : 2;

  const entry: ExchangeHistoryEntry = {
    id: makeUid('DUP'),
    timestamp: Date.now(),
    label: `Đổi trùng lặp: ${def.name}`,
    detail: `+${refundGold} Vàng & +${refundDiamonds} Kim Cương`,
  };

  const nextState: StarlightKingdomState = {
    ...prev,
    inventory: { ...prev.inventory, [itemId]: qty - 1 },
    currencies: {
      ...prev.currencies,
      gold: prev.currencies.gold + refundGold,
      diamonds: prev.currencies.diamonds + refundDiamonds,
    },
    totalGoldEarned: prev.totalGoldEarned + refundGold,
    exchangesMadeCount: prev.exchangesMadeCount + 1,
    quests: advanceQuestsByObjective(prev.quests, 'exchange_currency', 1),
    exchangeHistory: [entry, ...prev.exchangeHistory].slice(0, 80),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Đã đổi 1 ${def.name} trùng lặp lấy +${refundGold} Vàng & +${refundDiamonds} Kim Cương!`, nextState };
}

export function toggleFavoriteShopItem(itemId: string): StarlightKingdomState {
  const prev = readStarlightState();
  const exists = prev.favoriteItemIds.includes(itemId);
  const next: StarlightKingdomState = {
    ...prev,
    favoriteItemIds: exists
      ? prev.favoriteItemIds.filter((id) => id !== itemId)
      : [itemId, ...prev.favoriteItemIds],
  };
  saveStarlightState(next);
  return next;
}

export function recordRecentlyViewedShopItem(itemId: string): StarlightKingdomState {
  const prev = readStarlightState();
  const next: StarlightKingdomState = {
    ...prev,
    recentlyViewedItemIds: [
      itemId,
      ...prev.recentlyViewedItemIds.filter((id) => id !== itemId),
    ].slice(0, 12),
  };
  saveStarlightState(next);
  return next;
}

export function markAllShopNotificationsRead(): StarlightKingdomState {
  const prev = readStarlightState();
  const next: StarlightKingdomState = {
    ...prev,
    shopNotifications: prev.shopNotifications.map((n) => ({ ...n, read: true })),
  };
  saveStarlightState(next);
  return next;
}

export function claimShopCollectionBonus(
  collectionId: string
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const col = STARLIGHT_SHOP_COLLECTIONS.find((c) => c.id === collectionId);
  if (!col) return { ok: false, message: 'Bộ sưu tập không tồn tại.', nextState: prev };
  if (prev.claimedCollectionIds.includes(collectionId)) {
    return { ok: false, message: 'Bạn đã nhận thưởng bộ sưu tập này.', nextState: prev };
  }
  const allOwned = col.itemIds.every((id) => (prev.inventory[id] || 0) > 0);
  if (!allOwned) {
    return { ok: false, message: 'Hãy sưu tầm đủ vật phẩm trong bộ để nhận thưởng.', nextState: prev };
  }

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: {
      ...prev.currencies,
      gold: prev.currencies.gold + col.bonusGold,
      diamonds: prev.currencies.diamonds + col.bonusDiamonds,
      culinaryCrystals: prev.currencies.culinaryCrystals + col.bonusCrystals,
    },
    totalGoldEarned: prev.totalGoldEarned + col.bonusGold,
    boxes: {
      ...prev.boxes,
      [col.bonusBoxId]: (prev.boxes[col.bonusBoxId] || 0) + 1,
    },
    claimedCollectionIds: [...prev.claimedCollectionIds, collectionId],
    rewardHistory: [
      {
        claimId: makeUid('COL'),
        source: `Hoàn thành ${col.nameVi}`,
        summary: `+${col.bonusGold} Vàng, +${col.bonusDiamonds} Kim Cương, +${col.bonusCrystals} Tinh Thể & 1 Rương`,
        timestamp: Date.now(),
        currencies: { gold: col.bonusGold, diamonds: col.bonusDiamonds, culinaryCrystals: col.bonusCrystals },
      },
      ...prev.rewardHistory,
    ].slice(0, 120),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Đã nhận thưởng hoàn thành ${col.nameVi}!`, nextState };
}

export function claimStarlightAchievement(
  achId: string
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const def = STARLIGHT_65_ACHIEVEMENTS.find((a) => a.id === achId);
  if (!def) return { ok: false, message: 'Thành tựu không tồn tại.', nextState: prev };
  if (prev.claimedAchievementIds.includes(achId)) {
    return { ok: false, message: 'Thành tựu này đã được nhận.', nextState: prev };
  }
  const currentVal = getAchievementProgressValue(prev, def.metric);
  if (currentVal < def.target) {
    return { ok: false, message: `Chưa đạt mốc (${currentVal}/${def.target}).`, nextState: prev };
  }

  const nextBoxes = { ...prev.boxes };
  if (def.rewardBoxId) {
    nextBoxes[def.rewardBoxId] = (nextBoxes[def.rewardBoxId] || 0) + 1;
  }

  const nextTitles = def.unlockTitle && !prev.unlockedTitles.includes(def.unlockTitle)
    ? [...prev.unlockedTitles, def.unlockTitle]
    : prev.unlockedTitles;

  const summary = `+${def.rewardGold} Vàng, +${def.rewardDiamonds} Kim Cương${def.rewardCrystals ? `, +${def.rewardCrystals} Tinh Thể` : ''}${def.unlockTitle ? ` · Danh hiệu "${def.unlockTitle}"` : ''}`;
  const now = Date.now();

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: {
      ...prev.currencies,
      gold: prev.currencies.gold + def.rewardGold,
      diamonds: prev.currencies.diamonds + def.rewardDiamonds,
      culinaryCrystals: prev.currencies.culinaryCrystals + (def.rewardCrystals || 0),
    },
    totalGoldEarned: prev.totalGoldEarned + def.rewardGold,
    boxes: nextBoxes,
    claimedAchievementIds: [...prev.claimedAchievementIds, achId],
    unlockedTitles: nextTitles,
    achievementHistory: [
      {
        id: makeUid('ACH'),
        achievementId: achId,
        nameVi: def.nameVi,
        claimedAt: now,
        rewardSummary: summary,
      },
      ...prev.achievementHistory,
    ].slice(0, 100),
    rewardHistory: [
      {
        claimId: makeUid('RWD'),
        source: `Thành tựu: ${def.nameVi}`,
        summary,
        timestamp: now,
        currencies: { gold: def.rewardGold, diamonds: def.rewardDiamonds, culinaryCrystals: def.rewardCrystals || 0 },
      },
      ...prev.rewardHistory,
    ].slice(0, 120),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Nhận thành tựu "${def.nameVi}": ${summary}`, nextState };
}

export function equipPlayerTitle(title: string): StarlightKingdomState {
  const prev = readStarlightState();
  const next: StarlightKingdomState = { ...prev, equippedTitle: title };
  saveStarlightState(next);
  return next;
}

export function setActiveSeasonAndGuild(patch: {
  activeSeasonId?: string;
  selectedGuildId?: string;
}): StarlightKingdomState {
  const prev = readStarlightState();
  const next: StarlightKingdomState = { ...prev, ...patch };
  saveStarlightState(next);
  return next;
}

export function claimSeasonRankReward(
  seasonId: string,
  seasonName: string,
  rankPosition: number
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const key = `${seasonId}-${getMonthKey(getLocalDateKey())}`;
  if (prev.claimedSeasonRewardIds.includes(key)) {
    return { ok: false, message: 'Bạn đã nhận thưởng xếp hạng cho mùa giải này.', nextState: prev };
  }

  const tier =
    STARLIGHT_8_TOP_REWARDS.find((t) => rankPosition >= t.minRank && rankPosition <= t.maxRank) ||
    STARLIGHT_8_TOP_REWARDS[STARLIGHT_8_TOP_REWARDS.length - 1];

  const nextTitles =
    tier.titleReward && !prev.unlockedTitles.includes(tier.titleReward)
      ? [...prev.unlockedTitles, tier.titleReward]
      : prev.unlockedTitles;

  const summary = `+${tier.gold} Vàng, +${tier.diamonds} Kim Cương, +${tier.crystals} Tinh Thể & 1 Rương`;
  const now = Date.now();

  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: {
      ...prev.currencies,
      gold: prev.currencies.gold + tier.gold,
      diamonds: prev.currencies.diamonds + tier.diamonds,
      culinaryCrystals: prev.currencies.culinaryCrystals + tier.crystals,
    },
    totalGoldEarned: prev.totalGoldEarned + tier.gold,
    boxes: {
      ...prev.boxes,
      [tier.boxId]: (prev.boxes[tier.boxId] || 0) + 1,
    },
    unlockedTitles: nextTitles,
    claimedSeasonRewardIds: [...prev.claimedSeasonRewardIds, key],
    rankingHistory: [
      {
        id: makeUid('RNK'),
        seasonId,
        seasonName,
        rankPosition,
        tierLabel: tier.rangeLabel,
        claimedAt: now,
        rewardSummary: summary,
      },
      ...prev.rankingHistory,
    ].slice(0, 60),
    rewardHistory: [
      {
        claimId: makeUid('RWD'),
        source: `Thưởng Xếp Hạng ${seasonName} (${tier.rangeLabel})`,
        summary,
        timestamp: now,
        currencies: { gold: tier.gold, diamonds: tier.diamonds, culinaryCrystals: tier.crystals },
      },
      ...prev.rewardHistory,
    ].slice(0, 120),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Đã nhận thưởng ${tier.rangeLabel} mùa ${seasonName}!`, nextState };
}

export function participateSeasonalEvent(
  eventId: string
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const evt = STARLIGHT_8_EVENTS.find((e) => e.id === eventId);
  if (!evt) return { ok: false, message: 'Sự kiện không tồn tại.', nextState: prev };
  if ((prev.currencies.eventTickets || 0) < evt.ticketCost) {
    return { ok: false, message: `Cần ${evt.ticketCost} Vé Sự Kiện để tham gia.`, nextState: prev };
  }

  const now = Date.now();
  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: {
      ...prev.currencies,
      eventTickets: prev.currencies.eventTickets - evt.ticketCost,
      gold: prev.currencies.gold + evt.rewardGold,
      diamonds: prev.currencies.diamonds + evt.rewardDiamonds,
    },
    totalGoldEarned: prev.totalGoldEarned + evt.rewardGold,
    totalExp: prev.totalExp + 380,
    boxes: {
      ...prev.boxes,
      [evt.rewardBoxId]: (prev.boxes[evt.rewardBoxId] || 0) + 1,
    },
    eventsJoinedCount: prev.eventsJoinedCount + 1,
    eventPlayCounts: {
      ...prev.eventPlayCounts,
      [eventId]: (prev.eventPlayCounts[eventId] || 0) + 1,
    },
    rewardHistory: [
      {
        claimId: makeUid('EVT'),
        source: `Sự kiện: ${evt.nameVi}`,
        summary: `+${evt.rewardGold} Vàng, +${evt.rewardDiamonds} Kim Cương & 1 Rương`,
        timestamp: now,
        currencies: { gold: evt.rewardGold, diamonds: evt.rewardDiamonds },
      },
      ...prev.rewardHistory,
    ].slice(0, 120),
  };

  saveStarlightState(nextState);
  return { ok: true, message: `Hoàn thành ${evt.nameVi}: +${evt.rewardGold} Vàng, +${evt.rewardDiamonds} Kim Cương & 1 Rương!`, nextState };
}

// =========================
// UNLOCK & LOGBOOK SYSTEM
// =========================
export function getDivisionPlayCounts(
  state?: Partial<StarlightKingdomState> | null
): Record<StarlightDivisionId, number> {
  const counts: Record<StarlightDivisionId, number> = {
    cooking: 0,
    baking: 0,
    drinks: 0,
    restaurant: 0,
    competition: 0,
    creative: 0,
  };
  const records = state?.gameRecords || {};
  Object.entries(records).forEach(([id, rec]) => {
    const def = STARLIGHT_GAMES_BY_ID.get(id);
    if (def && rec && rec.plays > 0) {
      counts[def.division] += rec.plays;
    }
  });
  return counts;
}

export function isMinigameUnlocked(
  state: Partial<StarlightKingdomState> | null | undefined,
  game: StarlightMinigameDef,
  divCounts?: Record<StarlightDivisionId, number>
): boolean {
  if (game.defaultUnlocked) return true;
  if (Array.isArray(state?.unlockedGameIds) && state.unlockedGameIds.includes(game.id)) return true;
  if ((state?.gameRecords?.[game.id]?.plays || 0) > 0) return true;
  const counts = divCounts || getDivisionPlayCounts(state);
  return (counts[game.division] || 0) >= game.requiredDivisionPlays;
}

export function unlockMinigameEarly(
  gameId: string
): { ok: boolean; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const game = STARLIGHT_GAMES_BY_ID.get(gameId);
  if (!game) {
    return { ok: false, message: 'Không tìm thấy minigame.', nextState: prev };
  }
  if (isMinigameUnlocked(prev, game)) {
    return { ok: false, message: `#${game.codeStr} ${game.nameVi} đã được mở khóa rồi.`, nextState: prev };
  }

  const currencyId = game.unlockCost.currency;
  const cost = game.unlockCost.amount;
  const currentBal = prev.currencies?.[currencyId] || 0;
  const curMeta = CURRENCIES_BY_ID.get(currencyId);

  if (currentBal < cost) {
    return {
      ok: false,
      message: `Cần ${cost.toLocaleString('vi-VN')} ${curMeta?.nameVi || currencyId} (hiện có ${currentBal.toLocaleString('vi-VN')}) hoặc chơi đủ ${game.requiredDivisionPlays} ván ở khu ${DIVISIONS_BY_ID.get(game.division)?.nameVi}.`,
      nextState: prev,
    };
  }

  const now = Date.now();
  const costLabel = `${curMeta?.emoji || ''} ${cost.toLocaleString('vi-VN')} ${curMeta?.shortLabel || currencyId}`.trim();
  const prevUnlocked = Array.isArray(prev.unlockedGameIds) ? prev.unlockedGameIds : [];
  const prevUnlockHistory = Array.isArray(prev.unlockHistory) ? prev.unlockHistory : [];
  const prevNotifs = Array.isArray(prev.shopNotifications) ? prev.shopNotifications : [];
  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: {
      ...prev.currencies,
      [currencyId]: currentBal - cost,
    },
    unlockedGameIds: [...new Set([...prevUnlocked, game.id])],
    unlockHistory: [
      {
        id: makeUid('ULK'),
        gameId: game.id,
        codeStr: game.codeStr,
        nameVi: game.nameVi,
        method: 'currency' as const,
        costSummary: costLabel,
        timestamp: now,
      },
      ...prevUnlockHistory,
    ].slice(0, 150),
    shopNotifications: [
      {
        id: makeUid('NTF'),
        timestamp: now,
        message: `Đã mở khóa #${game.codeStr} ${game.nameVi} (${costLabel}).`,
        read: false,
      },
      ...prevNotifs,
    ].slice(0, 60),
  };

  saveStarlightState(nextState);
  return {
    ok: true,
    message: `Đã mở khóa #${game.codeStr} ${game.nameVi}!`,
    nextState,
  };
}

export function unlockBatchLockedGames(
  division: StarlightDivisionId | 'all',
  maxCount = 5
): { ok: boolean; count: number; message: string; nextState: StarlightKingdomState } {
  const prev = readStarlightState();
  const divCounts = getDivisionPlayCounts(prev);
  const candidates = STARLIGHT_456_MINIGAMES.filter(
    (g) =>
      (division === 'all' || g.division === division) &&
      !isMinigameUnlocked(prev, g, divCounts)
  );

  if (candidates.length === 0) {
    return { ok: false, count: 0, message: 'Không còn minigame nào bị khóa trong khu vực đã chọn.', nextState: prev };
  }

  const nextCurrencies = { ...prev.currencies };
  const unlockedNow: StarlightMinigameDef[] = [];
  const entries: UnlockHistoryEntry[] = [];
  const now = Date.now();

  for (const game of candidates) {
    if (unlockedNow.length >= maxCount) break;
    const cid = game.unlockCost.currency;
    const cost = game.unlockCost.amount;
    if ((nextCurrencies[cid] || 0) >= cost) {
      nextCurrencies[cid] -= cost;
      unlockedNow.push(game);
      const curMeta = CURRENCIES_BY_ID.get(cid);
      entries.push({
        id: makeUid('ULK'),
        gameId: game.id,
        codeStr: game.codeStr,
        nameVi: game.nameVi,
        method: 'currency',
        costSummary: `${curMeta?.emoji || ''} ${cost.toLocaleString('vi-VN')} ${curMeta?.shortLabel || cid}`.trim(),
        timestamp: now,
      });
    }
  }

  if (unlockedNow.length === 0) {
    return {
      ok: false,
      count: 0,
      message: 'Số dư hiện tại chưa đủ để mở khóa thêm game nào trong danh sách.',
      nextState: prev,
    };
  }

  const prevUnlocked = Array.isArray(prev.unlockedGameIds) ? prev.unlockedGameIds : [];
  const prevUnlockHistory = Array.isArray(prev.unlockHistory) ? prev.unlockHistory : [];
  const prevNotifs = Array.isArray(prev.shopNotifications) ? prev.shopNotifications : [];
  const nextState: StarlightKingdomState = {
    ...prev,
    currencies: nextCurrencies,
    unlockedGameIds: [...new Set([...prevUnlocked, ...unlockedNow.map((g) => g.id)])],
    unlockHistory: [...entries, ...prevUnlockHistory].slice(0, 150),
    shopNotifications: [
      {
        id: makeUid('NTF'),
        timestamp: now,
        message: `Mở khóa nhanh ${unlockedNow.length} minigame: ${unlockedNow.map((g) => `#${g.codeStr}`).join(', ')}.`,
        read: false,
      },
      ...prevNotifs,
    ].slice(0, 60),
  };

  saveStarlightState(nextState);
  return {
    ok: true,
    count: unlockedNow.length,
    message: `Đã mở khóa nhanh ${unlockedNow.length} minigame (${unlockedNow.map((g) => `#${g.codeStr}`).join(', ')})!`,
    nextState,
  };
}

export function toggleLogbookPin(gameId: string): StarlightKingdomState {
  const prev = readStarlightState();
  const prevPinned = Array.isArray(prev.logbookPinnedGameIds) ? prev.logbookPinnedGameIds : [];
  const exists = prevPinned.includes(gameId);
  const nextPinned = exists
    ? prevPinned.filter((id) => id !== gameId)
    : [gameId, ...prevPinned].slice(0, 80);
  const nextState: StarlightKingdomState = {
    ...prev,
    logbookPinnedGameIds: nextPinned,
  };
  saveStarlightState(nextState);
  return nextState;
}

export function saveLogbookNote(gameId: string, note: string): StarlightKingdomState {
  const prev = readStarlightState();
  const nextNotes = { ...(prev.logbookNotes || {}) };
  const trimmed = note.trim();
  if (trimmed) {
    nextNotes[gameId] = trimmed;
  } else {
    delete nextNotes[gameId];
  }
  const nextState: StarlightKingdomState = {
    ...prev,
    logbookNotes: nextNotes,
  };
  saveStarlightState(nextState);
  return nextState;
}

