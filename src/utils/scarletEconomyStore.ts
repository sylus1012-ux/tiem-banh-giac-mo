import { getLocalDateKey } from '../data/entertainmentData';
import {
  SCARLET_CHEST_DEFS,
  SCARLET_COLLECTION_SETS,
  SCARLET_DAILY_LOGIN_30,
  SCARLET_ECONOMY_ACHIEVEMENTS,
  SCARLET_EXCHANGE_RECIPES,
  SCARLET_ITEM_DATABASE,
  SCARLET_ITEMS_BY_ID,
  SCARLET_SEASONAL_EVENTS,
  type ScarletCurrencyKind,
  type ScarletEquipSlot,
  type ScarletInventoryCategory,
  type ScarletItemDef,
  type ScarletRarity,
} from '../data/scarletEconomyData';
import {
  type ScarletDifficulty,
  type ScarletEndingKind,
  type ScarletZoneId,
} from '../data/scarletKingdomZonesData';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from './appSync';
import {
  applyExpAndLevel,
  getCurrentWeekKey,
  MAX_SCARLET_ENERGY,
  readScarletKingdomState,
  writeScarletKingdomState,
  type ScarletKingdomState,
} from './scarletKingdomStore';

export const SCARLET_ECONOMY_STORAGE_KEY = 'tbgm_scarlet_economy_v1';
export const SCARLET_ECONOMY_EVENT = 'tbgm-scarlet-economy-updated';

export type ScarletRewardType =
  | 'FIRST_CLEAR'
  | 'REPLAY'
  | 'PERFECT_CLEAR'
  | 'SECRET'
  | 'DAILY_LOGIN'
  | 'DAILY_QUEST'
  | 'WEEKLY_QUEST'
  | 'ACHIEVEMENT'
  | 'LEVEL_UP'
  | 'EVENT'
  | 'CHEST'
  | 'COLLECTION';

export type ScarletNotificationType =
  | 'NEW_ITEM_ACQUIRED'
  | 'REWARD_CLAIMED'
  | 'PURCHASE_SUCCESSFUL'
  | 'ITEM_SOLD'
  | 'ACHIEVEMENT_UNLOCKED'
  | 'COLLECTION_COMPLETED'
  | 'EXPIRATION_WARNING'
  | 'ITEM_EXCHANGED'
  | 'ITEM_GIFTED';

export interface ScarletInventoryRecord {
  itemId: string;
  quantity: number;
  locked: boolean;
  favorite: boolean;
  isPermanent: boolean;
  expiresAt?: number;
  firstAcquiredAt: number;
  lastAcquiredAt: number;
  sources: string[];
}

export interface ScarletRewardHistoryEntry {
  id: string;
  type: ScarletRewardType;
  title: string;
  source: string;
  gameId?: string;
  rarity: ScarletRarity;
  coins?: number;
  gems?: number;
  eventTokens?: number;
  exp?: number;
  items?: Array<{ itemId: string; qty: number }>;
  transferredToInventory: boolean;
  timestamp: number;
}

export interface ScarletTransactionEntry {
  id: string;
  kind: 'BUY' | 'BULK_BUY' | 'SELL' | 'BULK_SELL' | 'EXCHANGE' | 'GIFT';
  title: string;
  currency: ScarletCurrencyKind;
  amount: number; // positive = spent on buy, or earned on sell (distinguished by kind)
  items: Array<{ itemId: string; qty: number }>;
  recipient?: string;
  note?: string;
  status: 'SUCCESS' | 'REFUNDED';
  timestamp: number;
}

export interface ScarletItemAuditEntry {
  id: string;
  itemId: string;
  action: 'ACQUIRED' | 'BOUGHT' | 'USED' | 'EQUIPPED' | 'UNEQUIPPED' | 'SOLD' | 'LOCKED' | 'UNLOCKED' | 'EXCHANGED' | 'GIFTED';
  qtyDelta: number;
  detail: string;
  timestamp: number;
}

export interface ScarletLevelUpRecord {
  id: string;
  fromLevel: number;
  toLevel: number;
  rewardCoins: number;
  rewardGems: number;
  rewardItemId?: string;
  timestamp: number;
}

export interface ScarletNotificationEntry {
  id: string;
  type: ScarletNotificationType;
  title: string;
  message: string;
  read: boolean;
  timestamp: number;
}

export interface ScarletEcoQuestState {
  id: string;
  title: string;
  metric:
    | 'minigames'
    | 'itemsCollected'
    | 'chestsOpened'
    | 'supportUsed'
    | 'zonesExplored'
    | 'dailyQuestsDone'
    | 'perfectClears';
  target: number;
  progress: number;
  rewardCoins: number;
  rewardGems: number;
  rewardItemId?: string;
  claimed: boolean;
}

export interface ScarletLoadoutPreset {
  id: string;
  name: string;
  slots: Partial<Record<ScarletEquipSlot, string>>;
  createdAt: number;
}

export interface ScarletInventoryFilterPreset {
  id: string;
  name: string;
  category: 'all' | ScarletInventoryCategory;
  rarity: 'ALL' | ScarletRarity | 'LIMITED';
  status: 'all' | 'equipped' | 'unequipped' | 'favorite' | 'locked' | 'usable';
  sortBy: ScarletInventorySortMode;
}

export type ScarletInventorySortMode =
  | 'newest'
  | 'oldest'
  | 'rarity_desc'
  | 'rarity_asc'
  | 'name_asc'
  | 'name_desc'
  | 'qty_desc'
  | 'qty_asc'
  | 'value_desc'
  | 'category';

export interface ScarletActiveBoosters {
  expPct: number;
  coinPct: number;
  scorePct: number;
  freeHints: number;
  extraSanityBoost: number;
  secretScannerActive: boolean;
  clueDetectorCharges: number;
}

export interface ScarletEconomyState {
  eventTokens: number;
  /** Infinite Inventory Map — NEVER slot-limited, NEVER auto-deleted */
  inventory: Record<string, ScarletInventoryRecord>;
  equippedSlots: Partial<Record<ScarletEquipSlot, string>>;
  loadoutPresets: ScarletLoadoutPreset[];
  filterPresets: ScarletInventoryFilterPreset[];
  showcasedItemIds: string[];
  activeBoosters: ScarletActiveBoosters;
  firstClearedGameIds: string[];
  perfectClearedGameIds: string[];
  secretRewardKeys: string[];
  exploredZoneIdsToday: string[];
  replayDateKey: string;
  replayRewardsTodayByGameId: Record<string, number>;
  dailyLogin: {
    cycleLength: 7 | 14 | 30;
    claimedDays: number[];
    lastClaimDateKey: string | null;
    streakCount: number;
  };
  ecoDailyDateKey: string;
  ecoDailyQuests: ScarletEcoQuestState[];
  dailyCompletionChestClaimed: boolean;
  ecoWeeklyKey: string;
  ecoWeeklyQuests: ScarletEcoQuestState[];
  claimedEcoAchievementIds: string[];
  claimedEventIds: string[];
  claimedCollectionIds: string[];
  stats: {
    totalItemsAcquired: number;
    chestsOpened: number;
    perfectClearsTotal: number;
    secretsFoundTotal: number;
    supportItemsUsed: number;
  };
  rewardHistory: ScarletRewardHistoryEntry[];
  transactionHistory: ScarletTransactionEntry[];
  itemAuditLog: ScarletItemAuditEntry[];
  levelUpHistory: ScarletLevelUpRecord[];
  notifications: ScarletNotificationEntry[];
  updatedAt: number;
}

function createEcoDailyQuests(): ScarletEcoQuestState[] {
  return [
    {
      id: 'eco-dq-minigames-2',
      title: 'Hoàn thành 2 minigame bất kỳ',
      metric: 'minigames',
      target: 2,
      progress: 0,
      rewardCoins: 140,
      rewardGems: 2,
      rewardItemId: 'item-hint-ticket',
      claimed: false,
    },
    {
      id: 'eco-dq-collect-5',
      title: 'Thu thập 5 vật phẩm vào Kho Vô Hạn',
      metric: 'itemsCollected',
      target: 5,
      progress: 0,
      rewardCoins: 160,
      rewardGems: 2,
      rewardItemId: 'item-memory-note',
      claimed: false,
    },
    {
      id: 'eco-dq-chest-1',
      title: 'Mở 1 Rương Phần Thưởng bất kỳ',
      metric: 'chestsOpened',
      target: 1,
      progress: 0,
      rewardCoins: 150,
      rewardGems: 2,
      rewardItemId: 'chest-wooden',
      claimed: false,
    },
    {
      id: 'eco-dq-support-1',
      title: 'Sử dụng 1 vật phẩm hỗ trợ hoặc tiêu hao',
      metric: 'supportUsed',
      target: 1,
      progress: 0,
      rewardCoins: 130,
      rewardGems: 2,
      rewardItemId: 'item-extra-attempt',
      claimed: false,
    },
    {
      id: 'eco-dq-zone-1',
      title: 'Khám phá 1 khu vực Scarlet Kingdom hôm nay',
      metric: 'zonesExplored',
      target: 1,
      progress: 0,
      rewardCoins: 120,
      rewardGems: 1,
      rewardItemId: 'item-clue-detector',
      claimed: false,
    },
    {
      id: 'eco-dq-any-3',
      title: 'Nhận thưởng 3 nhiệm vụ ngày bất kỳ',
      metric: 'dailyQuestsDone',
      target: 3,
      progress: 0,
      rewardCoins: 220,
      rewardGems: 3,
      rewardItemId: 'chest-silver',
      claimed: false,
    },
  ];
}

function createEcoWeeklyQuests(): ScarletEcoQuestState[] {
  return [
    {
      id: 'eco-wq-minigames-15',
      title: 'Hoàn thành 15 minigame trong tuần',
      metric: 'minigames',
      target: 15,
      progress: 0,
      rewardCoins: 650,
      rewardGems: 10,
      rewardItemId: 'chest-golden',
      claimed: false,
    },
    {
      id: 'eco-wq-perfect-10',
      title: 'Đạt 10 lần Perfect Clear',
      metric: 'perfectClears',
      target: 10,
      progress: 0,
      rewardCoins: 900,
      rewardGems: 15,
      rewardItemId: 'chest-scarlet',
      claimed: false,
    },
    {
      id: 'eco-wq-items-30',
      title: 'Thu thập 30 vật phẩm trong tuần',
      metric: 'itemsCollected',
      target: 30,
      progress: 0,
      rewardCoins: 550,
      rewardGems: 8,
      rewardItemId: 'chest-royal',
      claimed: false,
    },
    {
      id: 'eco-wq-chests-5',
      title: 'Mở 5 Rương Kho Báu bất kỳ',
      metric: 'chestsOpened',
      target: 5,
      progress: 0,
      rewardCoins: 750,
      rewardGems: 12,
      rewardItemId: 'chest-legendary',
      claimed: false,
    },
  ];
}

export function createInitialScarletEconomyState(now = Date.now()): ScarletEconomyState {
  const todayKey = getLocalDateKey(new Date(now));
  const weekKey = getCurrentWeekKey(new Date(now));
  return {
    eventTokens: 20,
    inventory: {
      'chest-wooden': {
        itemId: 'chest-wooden',
        quantity: 2,
        locked: false,
        favorite: false,
        isPermanent: true,
        firstAcquiredAt: now,
        lastAcquiredAt: now,
        sources: ['Quà Khởi Đầu Scarlet Kingdom'],
      },
      'item-hint-ticket': {
        itemId: 'item-hint-ticket',
        quantity: 3,
        locked: false,
        favorite: false,
        isPermanent: true,
        firstAcquiredAt: now,
        lastAcquiredAt: now,
        sources: ['Quà Khởi Đầu Scarlet Kingdom'],
      },
      'item-extra-attempt': {
        itemId: 'item-extra-attempt',
        quantity: 2,
        locked: false,
        favorite: false,
        isPermanent: true,
        firstAcquiredAt: now,
        lastAcquiredAt: now,
        sources: ['Quà Khởi Đầu Scarlet Kingdom'],
      },
      'bt-sovereign-sigil': {
        itemId: 'bt-sovereign-sigil',
        quantity: 1,
        locked: true,
        favorite: true,
        isPermanent: true,
        firstAcquiredAt: now,
        lastAcquiredAt: now,
        sources: ['Thành Viên Vương Quốc Đỏ'],
      },
    },
    equippedSlots: {
      title: 'bt-sovereign-sigil',
    },
    loadoutPresets: [],
    filterPresets: [],
    showcasedItemIds: ['bt-sovereign-sigil'],
    activeBoosters: {
      expPct: 0,
      coinPct: 0,
      scorePct: 0,
      freeHints: 0,
      extraSanityBoost: 0,
      secretScannerActive: false,
      clueDetectorCharges: 0,
    },
    firstClearedGameIds: [],
    perfectClearedGameIds: [],
    secretRewardKeys: [],
    exploredZoneIdsToday: [],
    replayDateKey: todayKey,
    replayRewardsTodayByGameId: {},
    dailyLogin: {
      cycleLength: 30,
      claimedDays: [],
      lastClaimDateKey: null,
      streakCount: 0,
    },
    ecoDailyDateKey: todayKey,
    ecoDailyQuests: createEcoDailyQuests(),
    dailyCompletionChestClaimed: false,
    ecoWeeklyKey: weekKey,
    ecoWeeklyQuests: createEcoWeeklyQuests(),
    claimedEcoAchievementIds: [],
    claimedEventIds: [],
    claimedCollectionIds: [],
    stats: {
      totalItemsAcquired: 8,
      chestsOpened: 0,
      perfectClearsTotal: 0,
      secretsFoundTotal: 0,
      supportItemsUsed: 0,
    },
    rewardHistory: [],
    transactionHistory: [],
    itemAuditLog: [],
    levelUpHistory: [],
    notifications: [],
    updatedAt: 0,
  };
}

function applyEconomyTimeRefresh(state: ScarletEconomyState, now = Date.now()): ScarletEconomyState {
  const todayKey = getLocalDateKey(new Date(now));
  const weekKey = getCurrentWeekKey(new Date(now));
  const isNewDay = state.ecoDailyDateKey !== todayKey;
  const isNewWeek = state.ecoWeeklyKey !== weekKey;

  return {
    ...state,
    replayDateKey: todayKey,
    replayRewardsTodayByGameId: state.replayDateKey === todayKey ? state.replayRewardsTodayByGameId : {},
    exploredZoneIdsToday: isNewDay ? [] : state.exploredZoneIdsToday,
    ecoDailyDateKey: todayKey,
    ecoDailyQuests:
      !isNewDay && Array.isArray(state.ecoDailyQuests) && state.ecoDailyQuests.length > 0
        ? state.ecoDailyQuests
        : createEcoDailyQuests(),
    dailyCompletionChestClaimed: isNewDay ? false : state.dailyCompletionChestClaimed,
    ecoWeeklyKey: weekKey,
    ecoWeeklyQuests:
      !isNewWeek && Array.isArray(state.ecoWeeklyQuests) && state.ecoWeeklyQuests.length > 0
        ? state.ecoWeeklyQuests
        : createEcoWeeklyQuests(),
  };
}

export function sanitizeScarletEconomyState(raw: unknown): ScarletEconomyState {
  const now = Date.now();
  const def = createInitialScarletEconomyState(now);
  if (!raw || typeof raw !== 'object') return def;
  const r = raw as Partial<ScarletEconomyState>;

  const cleanInv: Record<string, ScarletInventoryRecord> = {};
  if (r.inventory && typeof r.inventory === 'object') {
    for (const [id, rec] of Object.entries(r.inventory)) {
      if (!rec || typeof rec !== 'object') continue;
      const qty = Math.max(0, Math.floor(Number(rec.quantity) || 0));
      if (qty <= 0) continue;
      const meta = SCARLET_ITEMS_BY_ID.get(id);
      cleanInv[id] = {
        itemId: id,
        quantity: qty,
        locked: meta?.category === 'key_item' ? true : Boolean(rec.locked),
        favorite: Boolean(rec.favorite),
        isPermanent: rec.isPermanent !== false,
        expiresAt: typeof rec.expiresAt === 'number' ? rec.expiresAt : undefined,
        firstAcquiredAt: Number(rec.firstAcquiredAt) || now,
        lastAcquiredAt: Number(rec.lastAcquiredAt) || now,
        sources: Array.isArray(rec.sources) ? rec.sources.slice(0, 6) : [],
      };
    }
  } else {
    Object.assign(cleanInv, def.inventory);
  }

  const dlRaw = r.dailyLogin;
  const cycleLen = dlRaw?.cycleLength === 7 || dlRaw?.cycleLength === 14 ? dlRaw.cycleLength : 30;

  const merged: ScarletEconomyState = {
    ...def,
    ...r,
    eventTokens: Math.max(0, Math.floor(Number(r.eventTokens) ?? def.eventTokens)),
    inventory: cleanInv,
    equippedSlots: r.equippedSlots && typeof r.equippedSlots === 'object' ? { ...r.equippedSlots } : def.equippedSlots,
    loadoutPresets: Array.isArray(r.loadoutPresets) ? r.loadoutPresets.slice(0, 12) : [],
    filterPresets: Array.isArray(r.filterPresets) ? r.filterPresets.slice(0, 12) : [],
    showcasedItemIds: Array.isArray(r.showcasedItemIds) ? Array.from(new Set(r.showcasedItemIds)).slice(0, 24) : [],
    activeBoosters: {
      ...def.activeBoosters,
      ...(r.activeBoosters && typeof r.activeBoosters === 'object' ? r.activeBoosters : {}),
    },
    firstClearedGameIds: Array.isArray(r.firstClearedGameIds) ? Array.from(new Set(r.firstClearedGameIds)) : [],
    perfectClearedGameIds: Array.isArray(r.perfectClearedGameIds) ? Array.from(new Set(r.perfectClearedGameIds)) : [],
    secretRewardKeys: Array.isArray(r.secretRewardKeys) ? Array.from(new Set(r.secretRewardKeys)) : [],
    exploredZoneIdsToday: Array.isArray(r.exploredZoneIdsToday) ? Array.from(new Set(r.exploredZoneIdsToday)) : [],
    replayRewardsTodayByGameId:
      r.replayRewardsTodayByGameId && typeof r.replayRewardsTodayByGameId === 'object'
        ? { ...r.replayRewardsTodayByGameId }
        : {},
    dailyLogin: {
      cycleLength: cycleLen,
      claimedDays: Array.isArray(dlRaw?.claimedDays) ? Array.from(new Set(dlRaw.claimedDays.map(Number))) : [],
      lastClaimDateKey: typeof dlRaw?.lastClaimDateKey === 'string' ? dlRaw.lastClaimDateKey : null,
      streakCount: Math.max(0, Number(dlRaw?.streakCount) || 0),
    },
    claimedEcoAchievementIds: Array.isArray(r.claimedEcoAchievementIds)
      ? Array.from(new Set(r.claimedEcoAchievementIds))
      : [],
    claimedEventIds: Array.isArray(r.claimedEventIds) ? Array.from(new Set(r.claimedEventIds)) : [],
    claimedCollectionIds: Array.isArray(r.claimedCollectionIds) ? Array.from(new Set(r.claimedCollectionIds)) : [],
    stats: {
      totalItemsAcquired: Math.max(0, Number(r.stats?.totalItemsAcquired) || 0),
      chestsOpened: Math.max(0, Number(r.stats?.chestsOpened) || 0),
      perfectClearsTotal: Math.max(0, Number(r.stats?.perfectClearsTotal) || 0),
      secretsFoundTotal: Math.max(0, Number(r.stats?.secretsFoundTotal) || 0),
      supportItemsUsed: Math.max(0, Number(r.stats?.supportItemsUsed) || 0),
    },
    rewardHistory: Array.isArray(r.rewardHistory) ? r.rewardHistory.slice(0, 120) : [],
    transactionHistory: Array.isArray(r.transactionHistory) ? r.transactionHistory.slice(0, 120) : [],
    itemAuditLog: Array.isArray(r.itemAuditLog) ? r.itemAuditLog.slice(0, 120) : [],
    levelUpHistory: Array.isArray(r.levelUpHistory) ? r.levelUpHistory.slice(0, 80) : [],
    notifications: Array.isArray(r.notifications) ? r.notifications.slice(0, 60) : [],
    updatedAt: typeof r.updatedAt === 'number' && Number.isFinite(r.updatedAt) ? r.updatedAt : 0,
  };

  return applyEconomyTimeRefresh(merged, now);
}

export function readScarletEconomyState(): ScarletEconomyState {
  try {
    const raw = window.localStorage.getItem(SCARLET_ECONOMY_STORAGE_KEY);
    if (!raw) return createInitialScarletEconomyState();
    return sanitizeScarletEconomyState(JSON.parse(raw));
  } catch {
    return createInitialScarletEconomyState();
  }
}

export function writeScarletEconomyState(
  updater: ScarletEconomyState | ((prev: ScarletEconomyState) => ScarletEconomyState),
  notifySync = true
): ScarletEconomyState {
  const prev = readScarletEconomyState();
  const rawNext = typeof updater === 'function' ? updater(prev) : updater;
  const clean = sanitizeScarletEconomyState({
    ...rawNext,
    updatedAt: Date.now(),
  });
  try {
    window.localStorage.setItem(SCARLET_ECONOMY_STORAGE_KEY, JSON.stringify(clean));
    window.dispatchEvent(new CustomEvent(SCARLET_ECONOMY_EVENT, { detail: clean }));
    if (notifySync) {
      notifyLocalModuleMutated(SCARLET_ECONOMY_STORAGE_KEY);
    }
  } catch {
    // ignore localStorage errors
  }
  return clean;
}

export function isScarletEconomySyncEvent(ev: Event): boolean {
  if (ev.type === SCARLET_ECONOMY_EVENT) return true;
  if (ev.type === LOCAL_MODULES_SYNCED_EVENT) {
    const key = (ev as CustomEvent<{ key?: string }>).detail?.key;
    return !key || key === SCARLET_ECONOMY_STORAGE_KEY;
  }
  return false;
}

/* ================= Idempotency Guard ================= */
const recentOpLocks = new Map<string, number>();

function acquireOpLock(opKey: string, ttlMs = 700): boolean {
  const now = Date.now();
  const prev = recentOpLocks.get(opKey);
  if (prev && now - prev < ttlMs) {
    return false;
  }
  recentOpLocks.set(opKey, now);
  if (recentOpLocks.size > 60) {
    for (const [k, ts] of recentOpLocks.entries()) {
      if (now - ts > 4000) recentOpLocks.delete(k);
    }
  }
  return true;
}

/* ================= Helpers for Inventory & Notifications ================= */

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function addItemsToInventoryMap(
  inv: Record<string, ScarletInventoryRecord>,
  items: Array<{ itemId: string; qty: number }>,
  source: string,
  now: number
): {
  nextInv: Record<string, ScarletInventoryRecord>;
  totalQtyAdded: number;
  newlyDiscoveredIds: string[];
  auditEntries: ScarletItemAuditEntry[];
} {
  const nextInv = { ...inv };
  let totalQtyAdded = 0;
  const newlyDiscoveredIds: string[] = [];
  const auditEntries: ScarletItemAuditEntry[] = [];

  for (const { itemId, qty } of items) {
    const cleanQty = Math.max(0, Math.floor(qty));
    if (cleanQty <= 0) continue;
    const def = SCARLET_ITEMS_BY_ID.get(itemId);
    const existing = nextInv[itemId];
    totalQtyAdded += cleanQty;

    if (!existing) {
      newlyDiscoveredIds.push(itemId);
      nextInv[itemId] = {
        itemId,
        quantity: cleanQty,
        locked: def?.category === 'key_item',
        favorite: false,
        isPermanent: !def?.durationHours,
        expiresAt: def?.durationHours ? now + def.durationHours * 3600 * 1000 : undefined,
        firstAcquiredAt: now,
        lastAcquiredAt: now,
        sources: [source],
      };
    } else {
      const nextSources = existing.sources.includes(source)
        ? existing.sources
        : [source, ...existing.sources].slice(0, 6);
      nextInv[itemId] = {
        ...existing,
        quantity: existing.quantity + cleanQty,
        lastAcquiredAt: now,
        sources: nextSources,
      };
    }

    auditEntries.push({
      id: makeId('aud'),
      itemId,
      action: source.toLowerCase().includes('mua') ? 'BOUGHT' : 'ACQUIRED',
      qtyDelta: cleanQty,
      detail: `${source} (+${cleanQty})`,
      timestamp: now,
    });
  }

  return { nextInv, totalQtyAdded, newlyDiscoveredIds, auditEntries };
}

function pushNotification(
  list: ScarletNotificationEntry[],
  type: ScarletNotificationType,
  title: string,
  message: string,
  now: number
): ScarletNotificationEntry[] {
  return [
    {
      id: makeId('ntf'),
      type,
      title,
      message,
      read: false,
      timestamp: now,
    },
    ...list,
  ].slice(0, 60);
}

function incrementEcoQuests(
  quests: ScarletEcoQuestState[],
  increments: Partial<Record<ScarletEcoQuestState['metric'], number>>
): ScarletEcoQuestState[] {
  return quests.map((q) => {
    const inc = increments[q.metric] || 0;
    if (inc <= 0) return q;
    return {
      ...q,
      progress: Math.min(q.target, q.progress + inc),
    };
  });
}

function applyKingdomWalletDelta(opts: {
  deltaCoins?: number;
  deltaGems?: number;
  deltaExp?: number;
  deltaEnergy?: number;
  deltaRank?: number;
}): { prevLevel: number; nextLevel: number; state: ScarletKingdomState } {
  const prev = readScarletKingdomState();
  const prevLevel = prev.level;
  const next = writeScarletKingdomState((cur) => {
    const expRes =
      opts.deltaExp && opts.deltaExp > 0
        ? applyExpAndLevel(cur.level, cur.exp, opts.deltaExp)
        : { level: cur.level, exp: cur.exp };
    return {
      ...cur,
      horrorCoins: Math.max(0, cur.horrorCoins + (opts.deltaCoins || 0)),
      soulShards: Math.max(0, cur.soulShards + (opts.deltaGems || 0)),
      level: expRes.level,
      exp: expRes.exp,
      energy:
        opts.deltaEnergy && opts.deltaEnergy !== 0
          ? Math.max(0, Math.min(MAX_SCARLET_ENERGY, cur.energy + opts.deltaEnergy))
          : cur.energy,
      rankScore: Math.max(0, cur.rankScore + (opts.deltaRank || 0)),
    };
  });
  return { prevLevel, nextLevel: next.level, state: next };
}

function grantLevelUpRewardsIfLeveled(
  state: ScarletEconomyState,
  fromLevel: number,
  toLevel: number,
  now: number
): { next: ScarletEconomyState; extraCoins: number; extraGems: number } {
  if (toLevel <= fromLevel) {
    return { next: state, extraCoins: 0, extraGems: 0 };
  }
  let cur = state;
  let extraCoins = 0;
  let extraGems = 0;

  for (let lvl = fromLevel + 1; lvl <= toLevel; lvl++) {
    const coins = 100 + lvl * 25;
    const gems = lvl % 5 === 0 ? 5 : 2;
    const rewardItemId = lvl % 10 === 0 ? 'chest-legendary' : lvl % 5 === 0 ? 'chest-royal' : 'chest-silver';
    extraCoins += coins;
    extraGems += gems;

    const invRes = addItemsToInventoryMap(
      cur.inventory,
      [{ itemId: rewardItemId, qty: 1 }],
      `Thưởng Lên Cấp Lv.${lvl}`,
      now
    );

    const lvlRec: ScarletLevelUpRecord = {
      id: makeId('lvl'),
      fromLevel: lvl - 1,
      toLevel: lvl,
      rewardCoins: coins,
      rewardGems: gems,
      rewardItemId,
      timestamp: now,
    };

    const histEntry: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'LEVEL_UP',
      title: `Lên Cấp Lv.${lvl}`,
      source: 'Level Up Reward',
      rarity: lvl % 10 === 0 ? 'LEGENDARY' : lvl % 5 === 0 ? 'EPIC' : 'UNCOMMON',
      coins,
      gems,
      items: [{ itemId: rewardItemId, qty: 1 }],
      transferredToInventory: true,
      timestamp: now,
    };

    cur = {
      ...cur,
      inventory: invRes.nextInv,
      stats: {
        ...cur.stats,
        totalItemsAcquired: cur.stats.totalItemsAcquired + invRes.totalQtyAdded,
      },
      levelUpHistory: [lvlRec, ...cur.levelUpHistory].slice(0, 80),
      rewardHistory: [histEntry, ...cur.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...cur.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        cur.notifications,
        'REWARD_CLAIMED',
        `Lên Cấp Lv.${lvl}!`,
        `Nhận +${coins} Scarlet Coins, +${gems} Royal Gems & ${SCARLET_ITEMS_BY_ID.get(rewardItemId)?.name || 'Rương'}.`,
        now
      ),
    };
  }

  return { next: cur, extraCoins, extraGems };
}

/* ================= Rotating & Secret Shop Helpers ================= */

export function getRotatingShopItemIds(now = Date.now()): string[] {
  const daySeed = Math.floor(now / (24 * 60 * 60 * 1000));
  const rotatingPool = SCARLET_ITEM_DATABASE.filter(
    (it) => it.price && (it.shopZones.includes('rotating-shop') || it.rarity === 'RARE' || it.rarity === 'EPIC')
  );
  if (rotatingPool.length <= 8) return rotatingPool.map((it) => it.id);
  const picked: string[] = [];
  const startIdx = (daySeed * 3) % rotatingPool.length;
  for (let i = 0; i < 8; i++) {
    picked.push(rotatingPool[(startIdx + i * 2) % rotatingPool.length].id);
  }
  return Array.from(new Set(picked));
}

export function getRotatingShopCountdownMs(now = Date.now()): number {
  const nextDay = new Date(now);
  nextDay.setHours(24, 0, 0, 0);
  return Math.max(0, nextDay.getTime() - now);
}

export function isSecretShopUnlocked(
  kingdom: ScarletKingdomState,
  economy: ScarletEconomyState
): { unlocked: boolean; reason: string } {
  const hasSecretEnding = Object.values(kingdom.endingsByGameId).some(
    (arr) => arr.includes('secret') || arr.includes('true')
  );
  const hasSecretKey =
    Boolean(economy.inventory['key-ancient-golden']?.quantity) ||
    Boolean(economy.inventory['key-hidden-room-pass']?.quantity) ||
    Boolean(economy.inventory['key-royal-seal']?.quantity);

  if (kingdom.completedGameIds.length >= 3 || hasSecretEnding || hasSecretKey) {
    return {
      unlocked: true,
      reason: 'Đã mở khóa Cửa Hàng Bí Mật (Secret Shop)',
    };
  }
  return {
    unlocked: false,
    reason: `Hoàn thành 3 minigame (${kingdom.completedGameIds.length}/3) hoặc mở 1 Secret/True Ending để mở khóa Secret Shop.`,
  };
}

export function getEconomyAchievementProgress(
  metric: (typeof SCARLET_ECONOMY_ACHIEVEMENTS)[number]['metric'],
  kingdom: ScarletKingdomState,
  economy: ScarletEconomyState
): number {
  switch (metric) {
    case 'minigamesCleared':
      return kingdom.completedGameIds.length;
    case 'totalItemsCollected':
      return economy.stats.totalItemsAcquired;
    case 'chestsOpened':
      return economy.stats.chestsOpened;
    case 'secretsFound':
      return Math.max(
        economy.stats.secretsFoundTotal,
        Object.values(kingdom.endingsByGameId).filter((a) => a.includes('secret') || a.includes('true')).length
      );
    case 'legendaryOwned': {
      let count = 0;
      for (const rec of Object.values(economy.inventory)) {
        const def = SCARLET_ITEMS_BY_ID.get(rec.itemId);
        if (def && (def.rarity === 'LEGENDARY' || def.rarity === 'MYTHIC')) {
          count += rec.quantity;
        }
      }
      return count;
    }
    case 'perfectClears':
      return economy.stats.perfectClearsTotal;
    default:
      return 0;
  }
}

export function getTotalInventoryStats(economy: ScarletEconomyState): {
  totalCopies: number;
  uniqueItems: number;
  equippedCount: number;
  favoriteCount: number;
  lockedCount: number;
} {
  const recs = Object.values(economy.inventory);
  return {
    totalCopies: recs.reduce((s, r) => s + r.quantity, 0),
    uniqueItems: recs.length,
    equippedCount: Object.values(economy.equippedSlots).filter(Boolean).length,
    favoriteCount: recs.filter((r) => r.favorite).length,
    lockedCount: recs.filter((r) => r.locked).length,
  };
}

/* ================= Minigame Unified Reward Hook ================= */

export interface MinigameEconomyRewardSummary {
  isFirstClear: boolean;
  isPerfectClear: boolean;
  isSecretReward: boolean;
  bonusCoins: number;
  bonusGems: number;
  bonusEventTokens: number;
  droppedItems: Array<{ itemId: string; qty: number; tag: string }>;
  leveledUpTo?: number;
  appliedBoosters: { expPct: number; coinPct: number; scorePct: number };
}

const ZONE_KEY_REWARD_MAP: Record<ScarletZoneId, string> = {
  'haunted-house': 'key-old-mansion',
  'ghost-hunting': 'key-spirit-seal',
  'abandoned-places': 'key-basement',
  'psychological-horror': 'key-forgotten-letter',
  'dark-puzzle': 'key-ancient-symbol',
  'survival-horror': 'key-basement',
  'urban-legends': 'key-hidden-room-pass',
  'cursed-objects': 'key-ancient-golden',
  'dark-forest': 'key-library-card',
  'horror-quiz': 'key-royal-seal',
  'haunted-chatbot': 'key-mystery-photo',
  'halloween-events': 'key-hidden-room-pass',
};

const REPLAY_LOOT_POOL = [
  'item-hint-ticket',
  'item-memory-note',
  'col-silver-bell',
  'col-broken-mirror',
  'item-clue-detector',
  'col-ancient-music-box',
  'item-extra-attempt',
  'col-scarlet-rose',
];

export function consumeActiveMinigameBoosters(): {
  expPct: number;
  coinPct: number;
  scorePct: number;
} {
  const eco = readScarletEconomyState();
  const res = {
    expPct: eco.activeBoosters.expPct,
    coinPct: eco.activeBoosters.coinPct,
    scorePct: eco.activeBoosters.scorePct,
  };
  if (res.expPct > 0 || res.coinPct > 0 || res.scorePct > 0) {
    writeScarletEconomyState((prev) => ({
      ...prev,
      activeBoosters: {
        ...prev.activeBoosters,
        expPct: 0,
        coinPct: 0,
        scorePct: 0,
      },
    }));
  }
  return res;
}

export function grantMinigameEconomyRewards(opts: {
  gameId: string;
  gameTitle: string;
  zoneId: ScarletZoneId;
  difficulty: ScarletDifficulty;
  ending: ScarletEndingKind;
  sanity?: number;
  hintsLeft?: number;
  maxHints?: number;
  levelBefore: number;
  levelAfter: number;
  appliedBoosters?: { expPct: number; coinPct: number; scorePct: number };
}): MinigameEconomyRewardSummary {
  const now = Date.now();
  const ecoPrev = readScarletEconomyState();

  const isFirstClear = !ecoPrev.firstClearedGameIds.includes(opts.gameId);
  const isPerfectClear =
    (opts.sanity ?? 100) >= 80 &&
    (opts.maxHints === undefined || opts.hintsLeft === undefined || opts.hintsLeft >= opts.maxHints) &&
    (opts.ending === 'true' || opts.ending === 'secret' || opts.difficulty === 'hard' || opts.difficulty === 'nightmare');
  const secretKey = `${opts.gameId}:${opts.ending}`;
  const isSecretReward =
    (opts.ending === 'secret' || opts.ending === 'true') && !ecoPrev.secretRewardKeys.includes(secretKey);

  let bonusCoins = 0;
  let bonusGems = 0;
  let bonusEventTokens = 2;
  const droppedItems: Array<{ itemId: string; qty: number; tag: string }> = [];
  const newHistoryEntries: ScarletRewardHistoryEntry[] = [];

  // 1. FIRST CLEAR REWARD
  if (isFirstClear) {
    const fcCoins = 80;
    const fcGems = 2;
    const fcTokens = 3;
    const fcChest = opts.difficulty === 'nightmare' ? 'chest-golden' : opts.difficulty === 'hard' ? 'chest-silver' : 'chest-wooden';
    bonusCoins += fcCoins;
    bonusGems += fcGems;
    bonusEventTokens += fcTokens;
    droppedItems.push({ itemId: fcChest, qty: 1, tag: 'First Clear' });

    const zoneKeyId = ZONE_KEY_REWARD_MAP[opts.zoneId];
    if (zoneKeyId && !ecoPrev.inventory[zoneKeyId]?.quantity) {
      droppedItems.push({ itemId: zoneKeyId, qty: 1, tag: 'Key Item' });
    }

    newHistoryEntries.push({
      id: makeId('rwd'),
      type: 'FIRST_CLEAR',
      title: `First Clear: ${opts.gameTitle}`,
      source: opts.gameTitle,
      gameId: opts.gameId,
      rarity: 'RARE',
      coins: fcCoins,
      gems: fcGems,
      eventTokens: fcTokens,
      items: droppedItems.map((d) => ({ itemId: d.itemId, qty: d.qty })),
      transferredToInventory: true,
      timestamp: now,
    });
  } else {
    // 2. REPLAY REWARD (capped at 5 item drops/game/day for economy balance)
    const replayCount = ecoPrev.replayRewardsTodayByGameId[opts.gameId] || 0;
    if (replayCount < 5) {
      const idx = Math.abs(
        opts.gameId.split('').reduce((acc, c) => acc + c.charCodeAt(0), now)
      ) % REPLAY_LOOT_POOL.length;
      const dropId = REPLAY_LOOT_POOL[idx];
      droppedItems.push({ itemId: dropId, qty: 1, tag: 'Replay' });
      newHistoryEntries.push({
        id: makeId('rwd'),
        type: 'REPLAY',
        title: `Replay Reward: ${opts.gameTitle}`,
        source: opts.gameTitle,
        gameId: opts.gameId,
        rarity: SCARLET_ITEMS_BY_ID.get(dropId)?.rarity || 'COMMON',
        eventTokens: 2,
        items: [{ itemId: dropId, qty: 1 }],
        transferredToInventory: true,
        timestamp: now,
      });
    }
  }

  // 3. PERFECT CLEAR REWARD
  if (isPerfectClear) {
    const pcCoins = 140;
    const pcGems = 3;
    const pcChest = opts.difficulty === 'nightmare' ? 'chest-scarlet' : 'chest-golden';
    bonusCoins += pcCoins;
    bonusGems += pcGems;
    bonusEventTokens += 3;
    droppedItems.push({ itemId: pcChest, qty: 1, tag: 'Perfect Clear' });
    newHistoryEntries.push({
      id: makeId('rwd'),
      type: 'PERFECT_CLEAR',
      title: `Perfect Clear: ${opts.gameTitle}`,
      source: opts.gameTitle,
      gameId: opts.gameId,
      rarity: 'EPIC',
      coins: pcCoins,
      gems: pcGems,
      eventTokens: 3,
      items: [{ itemId: pcChest, qty: 1 }],
      transferredToInventory: true,
      timestamp: now,
    });
  }

  // 4. SECRET REWARD
  if (isSecretReward) {
    const secGems = 3;
    bonusGems += secGems;
    bonusEventTokens += 4;
    const secItem = opts.ending === 'true' ? 'chest-mystery' : 'col-mystery-locket';
    droppedItems.push({ itemId: secItem, qty: 1, tag: 'Secret Reward' });
    newHistoryEntries.push({
      id: makeId('rwd'),
      type: 'SECRET',
      title: `Secret Reward (${opts.ending.toUpperCase()}): ${opts.gameTitle}`,
      source: opts.gameTitle,
      gameId: opts.gameId,
      rarity: 'EPIC',
      gems: secGems,
      eventTokens: 4,
      items: [{ itemId: secItem, qty: 1 }],
      transferredToInventory: true,
      timestamp: now,
    });
  }

  let levelUpExtraCoins = 0;
  let levelUpExtraGems = 0;

  writeScarletEconomyState((prev) => {
    const invRes = addItemsToInventoryMap(
      prev.inventory,
      droppedItems.map((d) => ({ itemId: d.itemId, qty: d.qty })),
      `Minigame: ${opts.gameTitle}`,
      now
    );

    const isNewZoneToday = !prev.exploredZoneIdsToday.includes(opts.zoneId);
    const nextExploredZones = isNewZoneToday
      ? [...prev.exploredZoneIdsToday, opts.zoneId]
      : prev.exploredZoneIdsToday;

    const questInc = {
      minigames: 1,
      itemsCollected: invRes.totalQtyAdded,
      zonesExplored: isNewZoneToday ? 1 : 0,
      perfectClears: isPerfectClear ? 1 : 0,
    };

    let nextNotifs = prev.notifications;
    if (droppedItems.length > 0) {
      const names = droppedItems
        .slice(0, 3)
        .map((d) => `${SCARLET_ITEMS_BY_ID.get(d.itemId)?.name || d.itemId} x${d.qty}`)
        .join(', ');
      nextNotifs = pushNotification(
        nextNotifs,
        'NEW_ITEM_ACQUIRED',
        'NEW ITEM ACQUIRED',
        `Đã chuyển vào Infinite Inventory: ${names}`,
        now
      );
    }

    let draft: ScarletEconomyState = {
      ...prev,
      eventTokens: prev.eventTokens + bonusEventTokens,
      inventory: invRes.nextInv,
      firstClearedGameIds: isFirstClear
        ? [...prev.firstClearedGameIds, opts.gameId]
        : prev.firstClearedGameIds,
      perfectClearedGameIds:
        isPerfectClear && !prev.perfectClearedGameIds.includes(opts.gameId)
          ? [...prev.perfectClearedGameIds, opts.gameId]
          : prev.perfectClearedGameIds,
      secretRewardKeys: isSecretReward ? [...prev.secretRewardKeys, secretKey] : prev.secretRewardKeys,
      exploredZoneIdsToday: nextExploredZones,
      replayRewardsTodayByGameId: !isFirstClear
        ? {
            ...prev.replayRewardsTodayByGameId,
            [opts.gameId]: (prev.replayRewardsTodayByGameId[opts.gameId] || 0) + 1,
          }
        : prev.replayRewardsTodayByGameId,
      ecoDailyQuests: incrementEcoQuests(prev.ecoDailyQuests, questInc),
      ecoWeeklyQuests: incrementEcoQuests(prev.ecoWeeklyQuests, questInc),
      stats: {
        ...prev.stats,
        totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded,
        perfectClearsTotal: prev.stats.perfectClearsTotal + (isPerfectClear ? 1 : 0),
        secretsFoundTotal: prev.stats.secretsFoundTotal + (isSecretReward ? 1 : 0),
      },
      rewardHistory: [...newHistoryEntries, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: nextNotifs,
    };

    if (opts.levelAfter > opts.levelBefore) {
      const lvlRes = grantLevelUpRewardsIfLeveled(draft, opts.levelBefore, opts.levelAfter, now);
      draft = lvlRes.next;
      levelUpExtraCoins = lvlRes.extraCoins;
      levelUpExtraGems = lvlRes.extraGems;
    }

    return draft;
  });

  if (bonusCoins + levelUpExtraCoins > 0 || bonusGems + levelUpExtraGems > 0) {
    applyKingdomWalletDelta({
      deltaCoins: bonusCoins + levelUpExtraCoins,
      deltaGems: bonusGems + levelUpExtraGems,
    });
  }

  return {
    isFirstClear,
    isPerfectClear,
    isSecretReward,
    bonusCoins: bonusCoins + levelUpExtraCoins,
    bonusGems: bonusGems + levelUpExtraGems,
    bonusEventTokens,
    droppedItems,
    leveledUpTo: opts.levelAfter > opts.levelBefore ? opts.levelAfter : undefined,
    appliedBoosters: opts.appliedBoosters || { expPct: 0, coinPct: 0, scorePct: 0 },
  };
}

/* ================= Reward Center Claims ================= */

export function setDailyLoginCycleLength(cycleLength: 7 | 14 | 30): ScarletEconomyState {
  return writeScarletEconomyState((prev) => ({
    ...prev,
    dailyLogin: {
      ...prev.dailyLogin,
      cycleLength,
    },
  }));
}

export function claimDailyLoginReward(): { ok: boolean; reason?: string; day?: number } {
  if (!acquireOpLock('claim-daily-login')) return { ok: false, reason: 'Đang xử lý yêu cầu...' };
  const now = Date.now();
  const todayKey = getLocalDateKey(new Date(now));
  const eco = readScarletEconomyState();

  if (eco.dailyLogin.lastClaimDateKey === todayKey) {
    return { ok: false, reason: 'Bạn đã điểm danh nhận thưởng hôm nay rồi!' };
  }

  const maxDays = eco.dailyLogin.cycleLength;
  const claimedInCycle = eco.dailyLogin.claimedDays.filter((d) => d <= maxDays);
  const resetCycle = claimedInCycle.length >= maxDays;
  const nextDay = resetCycle ? 1 : claimedInCycle.length + 1;
  const step = SCARLET_DAILY_LOGIN_30[nextDay - 1] || SCARLET_DAILY_LOGIN_30[0];

  const walletRes = applyKingdomWalletDelta({
    deltaCoins: step.coins,
    deltaGems: step.gems,
    deltaExp: step.exp,
  });

  let lvlExtraCoins = 0;
  let lvlExtraGems = 0;

  writeScarletEconomyState((prev) => {
    const itemsToAdd = step.itemId ? [{ itemId: step.itemId, qty: step.itemQty || 1 }] : [];
    const invRes = addItemsToInventoryMap(
      prev.inventory,
      itemsToAdd,
      `Đăng nhập Ngày ${nextDay}`,
      now
    );

    const hist: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'DAILY_LOGIN',
      title: `Daily Login Ngày ${nextDay} (Chu kỳ ${maxDays} ngày)`,
      source: 'Daily Reward Calendar',
      rarity: nextDay === 30 ? 'LEGENDARY' : nextDay % 7 === 0 ? 'EPIC' : 'UNCOMMON',
      coins: step.coins,
      gems: step.gems,
      eventTokens: step.eventTokens || 0,
      exp: step.exp,
      items: itemsToAdd,
      transferredToInventory: true,
      timestamp: now,
    };

    let draft: ScarletEconomyState = {
      ...prev,
      eventTokens: prev.eventTokens + (step.eventTokens || 0),
      inventory: invRes.nextInv,
      dailyLogin: {
        cycleLength: maxDays,
        claimedDays: resetCycle ? [1] : [...claimedInCycle, nextDay],
        lastClaimDateKey: todayKey,
        streakCount: prev.dailyLogin.streakCount + 1,
      },
      ecoDailyQuests: incrementEcoQuests(prev.ecoDailyQuests, { itemsCollected: invRes.totalQtyAdded }),
      ecoWeeklyQuests: incrementEcoQuests(prev.ecoWeeklyQuests, { itemsCollected: invRes.totalQtyAdded }),
      stats: {
        ...prev.stats,
        totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded,
      },
      rewardHistory: [hist, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'REWARD_CLAIMED',
        `REWARD CLAIMED · Ngày ${nextDay}`,
        `+${step.coins} Coins, +${step.gems} Gems${step.itemId ? ` & ${SCARLET_ITEMS_BY_ID.get(step.itemId)?.name}` : ''}`,
        now
      ),
    };

    if (walletRes.nextLevel > walletRes.prevLevel) {
      const l = grantLevelUpRewardsIfLeveled(draft, walletRes.prevLevel, walletRes.nextLevel, now);
      draft = l.next;
      lvlExtraCoins = l.extraCoins;
      lvlExtraGems = l.extraGems;
    }
    return draft;
  });

  if (lvlExtraCoins > 0 || lvlExtraGems > 0) {
    applyKingdomWalletDelta({ deltaCoins: lvlExtraCoins, deltaGems: lvlExtraGems });
  }

  return { ok: true, day: nextDay };
}

export function claimEcoDailyQuest(questId: string): { ok: boolean; reason?: string } {
  if (!acquireOpLock(`dq-${questId}`)) return { ok: false, reason: 'Đang xử lý...' };
  const eco = readScarletEconomyState();
  const q = eco.ecoDailyQuests.find((item) => item.id === questId);
  if (!q) return { ok: false, reason: 'Không tìm thấy nhiệm vụ.' };
  if (q.claimed) return { ok: false, reason: 'Bạn đã nhận thưởng nhiệm vụ này rồi.' };
  if (q.progress < q.target) return { ok: false, reason: 'Nhiệm vụ chưa hoàn thành.' };

  const now = Date.now();
  applyKingdomWalletDelta({ deltaCoins: q.rewardCoins, deltaGems: q.rewardGems, deltaExp: 80 });

  writeScarletEconomyState((prev) => {
    const itemsToAdd = q.rewardItemId ? [{ itemId: q.rewardItemId, qty: 1 }] : [];
    const invRes = addItemsToInventoryMap(prev.inventory, itemsToAdd, `Nhiệm vụ ngày: ${q.title}`, now);

    const nextQuests = prev.ecoDailyQuests.map((item) => {
      if (item.id === questId) return { ...item, claimed: true };
      if (item.metric === 'dailyQuestsDone' && q.metric !== 'dailyQuestsDone') {
        return { ...item, progress: Math.min(item.target, item.progress + 1) };
      }
      return item;
    });

    const hist: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'DAILY_QUEST',
      title: `Daily Quest: ${q.title}`,
      source: 'Daily Quest Reward',
      rarity: 'UNCOMMON',
      coins: q.rewardCoins,
      gems: q.rewardGems,
      items: itemsToAdd,
      transferredToInventory: true,
      timestamp: now,
    };

    return {
      ...prev,
      inventory: invRes.nextInv,
      ecoDailyQuests: incrementEcoQuests(nextQuests, { itemsCollected: invRes.totalQtyAdded }),
      ecoWeeklyQuests: incrementEcoQuests(prev.ecoWeeklyQuests, { itemsCollected: invRes.totalQtyAdded }),
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      rewardHistory: [hist, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'REWARD_CLAIMED',
        'REWARD CLAIMED · Nhiệm Vụ Ngày',
        `Hoàn thành "${q.title}" (+${q.rewardCoins} Coins, +${q.rewardGems} Gems).`,
        now
      ),
    };
  });

  return { ok: true };
}

export function claimDailyCompletionChest(): { ok: boolean; reason?: string } {
  if (!acquireOpLock('daily-completion-chest')) return { ok: false, reason: 'Đang xử lý...' };
  const eco = readScarletEconomyState();
  if (eco.dailyCompletionChestClaimed) return { ok: false, reason: 'Đã nhận Daily Completion Chest hôm nay.' };
  const allClaimed = eco.ecoDailyQuests.every((q) => q.claimed);
  if (!allClaimed) return { ok: false, reason: 'Cần hoàn thành & nhận thưởng toàn bộ 6 nhiệm vụ ngày trước!' };

  const now = Date.now();
  applyKingdomWalletDelta({ deltaCoins: 300, deltaGems: 5, deltaExp: 200 });

  writeScarletEconomyState((prev) => {
    const itemsToAdd = [{ itemId: 'chest-scarlet', qty: 1 }];
    const invRes = addItemsToInventoryMap(prev.inventory, itemsToAdd, 'Daily Completion Chest', now);

    const hist: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'DAILY_QUEST',
      title: 'Daily Completion Chest',
      source: 'Hoàn thành 100% Nhiệm Vụ Ngày',
      rarity: 'EPIC',
      coins: 300,
      gems: 5,
      items: itemsToAdd,
      transferredToInventory: true,
      timestamp: now,
    };

    return {
      ...prev,
      dailyCompletionChestClaimed: true,
      inventory: invRes.nextInv,
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      rewardHistory: [hist, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'REWARD_CLAIMED',
        'Daily Completion Chest!',
        'Đã nhận Scarlet Chest + 300 Scarlet Coins + 5 Royal Gems vào kho!',
        now
      ),
    };
  });

  return { ok: true };
}

export function claimEcoWeeklyQuest(questId: string): { ok: boolean; reason?: string } {
  if (!acquireOpLock(`wq-${questId}`)) return { ok: false, reason: 'Đang xử lý...' };
  const eco = readScarletEconomyState();
  const q = eco.ecoWeeklyQuests.find((item) => item.id === questId);
  if (!q) return { ok: false, reason: 'Không tìm thấy nhiệm vụ tuần.' };
  if (q.claimed) return { ok: false, reason: 'Đã nhận thưởng nhiệm vụ này rồi.' };
  if (q.progress < q.target) return { ok: false, reason: 'Nhiệm vụ tuần chưa hoàn thành.' };

  const now = Date.now();
  applyKingdomWalletDelta({ deltaCoins: q.rewardCoins, deltaGems: q.rewardGems, deltaExp: 350 });

  writeScarletEconomyState((prev) => {
    const itemsToAdd = q.rewardItemId ? [{ itemId: q.rewardItemId, qty: 1 }] : [];
    const invRes = addItemsToInventoryMap(prev.inventory, itemsToAdd, `Nhiệm vụ tuần: ${q.title}`, now);

    const hist: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'WEEKLY_QUEST',
      title: `Weekly Quest: ${q.title}`,
      source: 'Weekly Quest Reward',
      rarity: 'EPIC',
      coins: q.rewardCoins,
      gems: q.rewardGems,
      items: itemsToAdd,
      transferredToInventory: true,
      timestamp: now,
    };

    return {
      ...prev,
      inventory: invRes.nextInv,
      ecoWeeklyQuests: prev.ecoWeeklyQuests.map((item) => (item.id === questId ? { ...item, claimed: true } : item)),
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      rewardHistory: [hist, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'REWARD_CLAIMED',
        'REWARD CLAIMED · Nhiệm Vụ Tuần',
        `+${q.rewardCoins} Coins, +${q.rewardGems} Gems & Rương Cao Cấp đã vào kho!`,
        now
      ),
    };
  });

  return { ok: true };
}

export function claimEconomyAchievement(achId: string): { ok: boolean; reason?: string } {
  if (!acquireOpLock(`ach-${achId}`)) return { ok: false, reason: 'Đang xử lý...' };
  const ach = SCARLET_ECONOMY_ACHIEVEMENTS.find((a) => a.id === achId);
  if (!ach) return { ok: false, reason: 'Không tìm thấy thành tựu.' };
  const eco = readScarletEconomyState();
  const kingdom = readScarletKingdomState();
  if (eco.claimedEcoAchievementIds.includes(achId)) {
    return { ok: false, reason: 'Thành tựu này đã được nhận vĩnh viễn.' };
  }
  const progress = getEconomyAchievementProgress(ach.metric, kingdom, eco);
  if (progress < ach.target) {
    return { ok: false, reason: `Tiến độ chưa đủ (${progress}/${ach.target}).` };
  }

  const now = Date.now();
  applyKingdomWalletDelta({ deltaCoins: ach.rewardCoins, deltaGems: ach.rewardGems, deltaExp: 250 });

  writeScarletEconomyState((prev) => {
    const itemsToAdd = ach.rewardItemId ? [{ itemId: ach.rewardItemId, qty: 1 }] : [];
    const invRes = addItemsToInventoryMap(prev.inventory, itemsToAdd, `Thành tựu: ${ach.title}`, now);
    const hist: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'ACHIEVEMENT',
      title: `Achievement: ${ach.title}`,
      source: 'Achievement Reward',
      rarity: 'LEGENDARY',
      coins: ach.rewardCoins,
      gems: ach.rewardGems,
      items: itemsToAdd,
      transferredToInventory: true,
      timestamp: now,
    };

    return {
      ...prev,
      claimedEcoAchievementIds: [...prev.claimedEcoAchievementIds, achId],
      inventory: invRes.nextInv,
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      rewardHistory: [hist, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'ACHIEVEMENT_UNLOCKED',
        `ACHIEVEMENT UNLOCKED · ${ach.title}`,
        `+${ach.rewardCoins} Scarlet Coins, +${ach.rewardGems} Royal Gems & phần thưởng kho!`,
        now
      ),
    };
  });

  return { ok: true };
}

export function claimSeasonalEventReward(eventId: string): { ok: boolean; reason?: string } {
  if (!acquireOpLock(`ev-${eventId}`)) return { ok: false, reason: 'Đang xử lý...' };
  const evDef = SCARLET_SEASONAL_EVENTS.find((e) => e.id === eventId);
  if (!evDef) return { ok: false, reason: 'Không tìm thấy sự kiện.' };
  const eco = readScarletEconomyState();
  const kingdom = readScarletKingdomState();
  if (eco.claimedEventIds.includes(eventId)) return { ok: false, reason: 'Đã nhận phần thưởng sự kiện này.' };
  if (kingdom.completedGameIds.length < evDef.requiredMinigames) {
    return {
      ok: false,
      reason: `Cần hoàn thành ít nhất ${evDef.requiredMinigames} minigame (hiện có ${kingdom.completedGameIds.length}).`,
    };
  }

  const now = Date.now();
  applyKingdomWalletDelta({ deltaCoins: evDef.rewardCoins, deltaGems: evDef.rewardGems, deltaExp: 200 });

  writeScarletEconomyState((prev) => {
    const itemsToAdd = [{ itemId: evDef.rewardItemId, qty: 1 }];
    const invRes = addItemsToInventoryMap(prev.inventory, itemsToAdd, `Sự kiện: ${evDef.title}`, now);

    const hist: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'EVENT',
      title: `Event Reward: ${evDef.title}`,
      source: 'Event Exclusive (Lưu Vĩnh Viễn)',
      rarity: SCARLET_ITEMS_BY_ID.get(evDef.rewardItemId)?.rarity || 'EPIC',
      coins: evDef.rewardCoins,
      gems: evDef.rewardGems,
      eventTokens: evDef.rewardTokens,
      items: itemsToAdd,
      transferredToInventory: true,
      timestamp: now,
    };

    return {
      ...prev,
      eventTokens: prev.eventTokens + evDef.rewardTokens,
      claimedEventIds: [...prev.claimedEventIds, eventId],
      inventory: invRes.nextInv,
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      rewardHistory: [hist, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'NEW_ITEM_ACQUIRED',
        `EVENT REWARD · ${evDef.title}`,
        `Đã lưu vĩnh viễn ${SCARLET_ITEMS_BY_ID.get(evDef.rewardItemId)?.name} & +${evDef.rewardTokens} Vé Sự Kiện!`,
        now
      ),
    };
  });

  return { ok: true };
}

export function claimCollectionCompletionReward(collectionId: string): { ok: boolean; reason?: string } {
  if (!acquireOpLock(`col-${collectionId}`)) return { ok: false, reason: 'Đang xử lý...' };
  const col = SCARLET_COLLECTION_SETS.find((c) => c.id === collectionId);
  if (!col) return { ok: false, reason: 'Không tìm thấy bộ sưu tập.' };
  const eco = readScarletEconomyState();
  if (eco.claimedCollectionIds.includes(collectionId)) {
    return { ok: false, reason: 'Bạn đã nhận thưởng bộ sưu tập này rồi.' };
  }
  const ownedCount = col.itemIds.filter((id) => (eco.inventory[id]?.quantity || 0) > 0).length;
  if (ownedCount < col.itemIds.length) {
    return { ok: false, reason: `Cần thu thập đủ ${col.itemIds.length} món (hiện có ${ownedCount}/${col.itemIds.length}).` };
  }

  const now = Date.now();
  applyKingdomWalletDelta({ deltaCoins: col.rewardCoins, deltaGems: col.rewardGems, deltaExp: 500 });

  writeScarletEconomyState((prev) => {
    const itemsToAdd = [{ itemId: col.rewardChestId, qty: 1 }];
    const invRes = addItemsToInventoryMap(prev.inventory, itemsToAdd, `Hoàn thành ${col.name}`, now);

    const hist: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'COLLECTION',
      title: `Collection Completed: ${col.name}`,
      source: 'Collection Book',
      rarity: 'LEGENDARY',
      coins: col.rewardCoins,
      gems: col.rewardGems,
      items: itemsToAdd,
      transferredToInventory: true,
      timestamp: now,
    };

    return {
      ...prev,
      claimedCollectionIds: [...prev.claimedCollectionIds, collectionId],
      inventory: invRes.nextInv,
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      rewardHistory: [hist, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'COLLECTION_COMPLETED',
        `COLLECTION COMPLETED · ${col.name}`,
        `Nhận ${col.rewardCoins} Coins, ${col.rewardGems} Gems & ${SCARLET_ITEMS_BY_ID.get(col.rewardChestId)?.name}!`,
        now
      ),
    };
  });

  return { ok: true };
}

/* ================= Reward Chest Opening ================= */

export interface ChestOpenResult {
  ok: boolean;
  reason?: string;
  chestId: string;
  openedQty: number;
  coinsWon: number;
  gemsWon: number;
  itemsWon: Array<{ itemId: string; qty: number }>;
}

function rollInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function openScarletChest(chestId: string, openQty = 1): ChestOpenResult {
  const qty = Math.max(1, Math.min(10, Math.floor(openQty)));
  if (!acquireOpLock(`open-${chestId}`, 500)) {
    return { ok: false, reason: 'Đang mở rương...', chestId, openedQty: 0, coinsWon: 0, gemsWon: 0, itemsWon: [] };
  }
  const chestDef = SCARLET_CHEST_DEFS[chestId];
  if (!chestDef) {
    return { ok: false, reason: 'Loại rương không hợp lệ.', chestId, openedQty: 0, coinsWon: 0, gemsWon: 0, itemsWon: [] };
  }

  const eco = readScarletEconomyState();
  const owned = eco.inventory[chestId]?.quantity || 0;
  if (owned < qty) {
    return { ok: false, reason: `Không đủ ${chestDef.name} trong kho (hiện có ${owned}).`, chestId, openedQty: 0, coinsWon: 0, gemsWon: 0, itemsWon: [] };
  }

  let coinsWon = 0;
  let gemsWon = 0;
  const itemCounts = new Map<string, number>();
  const totalWeight = chestDef.dropPool.reduce((s, d) => s + d.weight, 0);

  for (let c = 0; c < qty; c++) {
    coinsWon += rollInt(chestDef.guaranteedCoins[0], chestDef.guaranteedCoins[1]);
    if (chestDef.guaranteedGems) {
      gemsWon += rollInt(chestDef.guaranteedGems[0], chestDef.guaranteedGems[1]);
    }
    for (let r = 0; r < chestDef.rollCount; r++) {
      let pick = Math.random() * totalWeight;
      let chosen = chestDef.dropPool[0];
      for (const entry of chestDef.dropPool) {
        pick -= entry.weight;
        if (pick <= 0) {
          chosen = entry;
          break;
        }
      }
      if (chosen.itemId) {
        const dropQty = rollInt(chosen.minQty, chosen.maxQty);
        itemCounts.set(chosen.itemId, (itemCounts.get(chosen.itemId) || 0) + dropQty);
      }
    }
  }

  const itemsWon = Array.from(itemCounts.entries()).map(([itemId, q]) => ({ itemId, qty: q }));
  const now = Date.now();

  applyKingdomWalletDelta({ deltaCoins: coinsWon, deltaGems: gemsWon, deltaExp: qty * 35 });

  writeScarletEconomyState((prev) => {
    const nextInvBase = { ...prev.inventory };
    const prevRec = nextInvBase[chestId];
    if (!prevRec || prevRec.quantity < qty) return prev;
    if (prevRec.quantity - qty <= 0) {
      delete nextInvBase[chestId];
    } else {
      nextInvBase[chestId] = { ...prevRec, quantity: prevRec.quantity - qty };
    }

    const invRes = addItemsToInventoryMap(
      nextInvBase,
      itemsWon,
      `Mở ${chestDef.name}${qty > 1 ? ` x${qty}` : ''}`,
      now
    );

    const usedAudit: ScarletItemAuditEntry = {
      id: makeId('aud'),
      itemId: chestId,
      action: 'USED',
      qtyDelta: -qty,
      detail: `Mở ${chestDef.name} x${qty}`,
      timestamp: now,
    };

    const hist: ScarletRewardHistoryEntry = {
      id: makeId('rwd'),
      type: 'CHEST',
      title: `Mở ${chestDef.name}${qty > 1 ? ` x${qty}` : ''}`,
      source: 'Reward Chest',
      rarity: chestDef.rarity,
      coins: coinsWon,
      gems: gemsWon,
      items: itemsWon,
      transferredToInventory: true,
      timestamp: now,
    };

    const questInc = {
      chestsOpened: qty,
      itemsCollected: invRes.totalQtyAdded,
    };

    return {
      ...prev,
      inventory: invRes.nextInv,
      ecoDailyQuests: incrementEcoQuests(prev.ecoDailyQuests, questInc),
      ecoWeeklyQuests: incrementEcoQuests(prev.ecoWeeklyQuests, questInc),
      stats: {
        ...prev.stats,
        chestsOpened: prev.stats.chestsOpened + qty,
        totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded,
      },
      rewardHistory: [hist, ...prev.rewardHistory].slice(0, 120),
      itemAuditLog: [usedAudit, ...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'NEW_ITEM_ACQUIRED',
        `Mở ${chestDef.name} x${qty}`,
        `Nhận +${coinsWon} Coins${gemsWon ? `, +${gemsWon} Gems` : ''} & ${itemsWon.reduce((s, i) => s + i.qty, 0)} vật phẩm vào kho!`,
        now
      ),
    };
  });

  return { ok: true, chestId, openedQty: qty, coinsWon, gemsWon, itemsWon };
}

/* ================= Atomic Shop Purchase, Bulk Purchase, Sell, Bulk Sell ================= */

export function buyScarletShopItem(itemId: string, qty = 1): { ok: boolean; reason?: string } {
  const cleanQty = Math.max(1, Math.min(99, Math.floor(qty)));
  if (!acquireOpLock(`buy-${itemId}-${cleanQty}`)) {
    return { ok: false, reason: 'Giao dịch đang xử lý, vui lòng đợi giây lát...' };
  }
  const def = SCARLET_ITEMS_BY_ID.get(itemId);
  if (!def || !def.price) {
    return { ok: false, reason: 'Vật phẩm này không được bán trong cửa hàng.' };
  }

  const kingdom = readScarletKingdomState();
  const eco = readScarletEconomyState();
  const totalCost = def.price.amount * cleanQty;
  const currency = def.price.currency;

  if (currency === 'scarletCoins' && kingdom.horrorCoins < totalCost) {
    return { ok: false, reason: `Không đủ Scarlet Coins (cần ${totalCost.toLocaleString()}, hiện có ${kingdom.horrorCoins.toLocaleString()}).` };
  }
  if (currency === 'royalGems' && kingdom.soulShards < totalCost) {
    return { ok: false, reason: `Không đủ Royal Gems (cần ${totalCost.toLocaleString()}, hiện có ${kingdom.soulShards.toLocaleString()}).` };
  }
  if (currency === 'eventTokens' && eco.eventTokens < totalCost) {
    return { ok: false, reason: `Không đủ Vé Sự Kiện (cần ${totalCost.toLocaleString()}, hiện có ${eco.eventTokens.toLocaleString()}).` };
  }

  const now = Date.now();
  // Atomic balance deduction
  if (currency === 'scarletCoins') {
    applyKingdomWalletDelta({ deltaCoins: -totalCost });
  } else if (currency === 'royalGems') {
    applyKingdomWalletDelta({ deltaGems: -totalCost });
  }

  writeScarletEconomyState((prev) => {
    const invRes = addItemsToInventoryMap(
      prev.inventory,
      [{ itemId, qty: cleanQty }],
      'Mua tại Item Shop',
      now
    );

    const tx: ScarletTransactionEntry = {
      id: makeId('tx'),
      kind: cleanQty > 1 ? 'BULK_BUY' : 'BUY',
      title: `Mua ${def.name}${cleanQty > 1 ? ` x${cleanQty}` : ''}`,
      currency,
      amount: totalCost,
      items: [{ itemId, qty: cleanQty }],
      status: 'SUCCESS',
      timestamp: now,
    };

    const questInc = { itemsCollected: invRes.totalQtyAdded };

    return {
      ...prev,
      eventTokens: currency === 'eventTokens' ? Math.max(0, prev.eventTokens - totalCost) : prev.eventTokens,
      inventory: invRes.nextInv,
      ecoDailyQuests: incrementEcoQuests(prev.ecoDailyQuests, questInc),
      ecoWeeklyQuests: incrementEcoQuests(prev.ecoWeeklyQuests, questInc),
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      transactionHistory: [tx, ...prev.transactionHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'PURCHASE_SUCCESSFUL',
        'PURCHASE SUCCESSFUL',
        `Đã mua ${def.name} x${cleanQty} và lưu vào Infinite Inventory!`,
        now
      ),
    };
  });

  return { ok: true };
}

export function bulkBuyScarletShopItems(
  cart: Array<{ itemId: string; qty: number }>
): { ok: boolean; reason?: string; boughtCount?: number } {
  if (!acquireOpLock('bulk-buy', 900)) return { ok: false, reason: 'Đang xử lý đơn hàng...' };
  const validLines = cart
    .map((line) => ({
      def: SCARLET_ITEMS_BY_ID.get(line.itemId),
      qty: Math.max(0, Math.min(99, Math.floor(line.qty))),
    }))
    .filter((l): l is { def: ScarletItemDef; qty: number } => Boolean(l.def && l.def.price && l.qty > 0));

  if (validLines.length === 0) return { ok: false, reason: 'Giỏ hàng trống.' };

  let needCoins = 0;
  let needGems = 0;
  let needTokens = 0;
  for (const l of validLines) {
    const cost = l.def.price!.amount * l.qty;
    if (l.def.price!.currency === 'scarletCoins') needCoins += cost;
    else if (l.def.price!.currency === 'royalGems') needGems += cost;
    else needTokens += cost;
  }

  const kingdom = readScarletKingdomState();
  const eco = readScarletEconomyState();
  if (kingdom.horrorCoins < needCoins) {
    return { ok: false, reason: `Thiếu Scarlet Coins (cần ${needCoins.toLocaleString()}).` };
  }
  if (kingdom.soulShards < needGems) {
    return { ok: false, reason: `Thiếu Royal Gems (cần ${needGems.toLocaleString()}).` };
  }
  if (eco.eventTokens < needTokens) {
    return { ok: false, reason: `Thiếu Vé Sự Kiện (cần ${needTokens.toLocaleString()}).` };
  }

  const now = Date.now();
  if (needCoins > 0 || needGems > 0) {
    applyKingdomWalletDelta({ deltaCoins: -needCoins, deltaGems: -needGems });
  }

  const itemsPayload = validLines.map((l) => ({ itemId: l.def.id, qty: l.qty }));
  const totalQty = itemsPayload.reduce((s, i) => s + i.qty, 0);

  writeScarletEconomyState((prev) => {
    const invRes = addItemsToInventoryMap(prev.inventory, itemsPayload, 'Mua Hàng Loạt (Bulk Purchase)', now);
    const txCurrency: ScarletCurrencyKind = needCoins > 0 ? 'scarletCoins' : needGems > 0 ? 'royalGems' : 'eventTokens';
    const txAmount = txCurrency === 'scarletCoins' ? needCoins : txCurrency === 'royalGems' ? needGems : needTokens;

    const tx: ScarletTransactionEntry = {
      id: makeId('tx'),
      kind: 'BULK_BUY',
      title: `Mua hàng loạt (${validLines.length} loại · ${totalQty} món)`,
      currency: txCurrency,
      amount: txAmount,
      items: itemsPayload,
      status: 'SUCCESS',
      timestamp: now,
    };

    const questInc = { itemsCollected: invRes.totalQtyAdded };
    return {
      ...prev,
      eventTokens: Math.max(0, prev.eventTokens - needTokens),
      inventory: invRes.nextInv,
      ecoDailyQuests: incrementEcoQuests(prev.ecoDailyQuests, questInc),
      ecoWeeklyQuests: incrementEcoQuests(prev.ecoWeeklyQuests, questInc),
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      transactionHistory: [tx, ...prev.transactionHistory].slice(0, 120),
      itemAuditLog: [...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'PURCHASE_SUCCESSFUL',
        'BULK PURCHASE SUCCESSFUL',
        `Đã thêm ${totalQty} vật phẩm vào Infinite Inventory!`,
        now
      ),
    };
  });

  return { ok: true, boughtCount: totalQty };
}

export function canSellInventoryItem(
  itemId: string,
  eco: ScarletEconomyState
): { allowed: boolean; maxSellable: number; reason?: string } {
  const def = SCARLET_ITEMS_BY_ID.get(itemId);
  const rec = eco.inventory[itemId];
  if (!def || !rec || rec.quantity <= 0) {
    return { allowed: false, maxSellable: 0, reason: 'Không có vật phẩm trong kho.' };
  }
  if (def.category === 'key_item') {
    return { allowed: false, maxSellable: 0, reason: 'Key Item được bảo vệ vĩnh viễn, không thể bán.' };
  }
  if (!def.tradable || def.sellValue <= 0) {
    return { allowed: false, maxSellable: 0, reason: 'Vật phẩm không thể giao dịch / bán lại.' };
  }
  if (rec.locked) {
    return { allowed: false, maxSellable: 0, reason: 'Vật phẩm đang bị khóa (LOCK). Hãy mở khóa trước khi bán.' };
  }
  const isEquipped = Object.values(eco.equippedSlots).includes(itemId);
  const maxSellable = isEquipped ? Math.max(0, rec.quantity - 1) : rec.quantity;
  if (maxSellable <= 0) {
    return { allowed: false, maxSellable: 0, reason: 'Vật phẩm đang trang bị (chỉ còn 1 bản). Hãy gỡ trang bị trước.' };
  }
  return { allowed: true, maxSellable };
}

export function sellScarletInventoryItem(itemId: string, qty = 1): { ok: boolean; reason?: string; earnedCoins?: number } {
  const cleanQty = Math.max(1, Math.floor(qty));
  if (!acquireOpLock(`sell-${itemId}`, 500)) return { ok: false, reason: 'Đang xử lý giao dịch bán...' };
  const eco = readScarletEconomyState();
  const check = canSellInventoryItem(itemId, eco);
  if (!check.allowed) return { ok: false, reason: check.reason };
  const sellQty = Math.min(cleanQty, check.maxSellable);
  const def = SCARLET_ITEMS_BY_ID.get(itemId)!;
  const earnedCoins = def.sellValue * sellQty;
  const now = Date.now();

  applyKingdomWalletDelta({ deltaCoins: earnedCoins });

  writeScarletEconomyState((prev) => {
    const rec = prev.inventory[itemId];
    if (!rec || rec.quantity < sellQty) return prev;
    const nextInv = { ...prev.inventory };
    if (rec.quantity - sellQty <= 0) {
      delete nextInv[itemId];
    } else {
      nextInv[itemId] = { ...rec, quantity: rec.quantity - sellQty };
    }

    const tx: ScarletTransactionEntry = {
      id: makeId('tx'),
      kind: 'SELL',
      title: `Bán ${def.name} x${sellQty}`,
      currency: 'scarletCoins',
      amount: earnedCoins,
      items: [{ itemId, qty: sellQty }],
      status: 'SUCCESS',
      timestamp: now,
    };

    const aud: ScarletItemAuditEntry = {
      id: makeId('aud'),
      itemId,
      action: 'SOLD',
      qtyDelta: -sellQty,
      detail: `Bán nhận +${earnedCoins.toLocaleString()} Scarlet Coins`,
      timestamp: now,
    };

    return {
      ...prev,
      inventory: nextInv,
      showcasedItemIds: nextInv[itemId]
        ? prev.showcasedItemIds
        : prev.showcasedItemIds.filter((id) => id !== itemId),
      transactionHistory: [tx, ...prev.transactionHistory].slice(0, 120),
      itemAuditLog: [aud, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'ITEM_SOLD',
        'ITEM SOLD',
        `Đã bán ${def.name} x${sellQty} thu về +${earnedCoins.toLocaleString()} Scarlet Coins.`,
        now
      ),
    };
  });

  return { ok: true, earnedCoins };
}

export function bulkSellScarletInventoryItems(
  entries: Array<{ itemId: string; qty: number }>
): { ok: boolean; reason?: string; earnedCoins?: number; soldTotal?: number } {
  if (!acquireOpLock('bulk-sell', 800)) return { ok: false, reason: 'Đang xử lý bán hàng loạt...' };
  const eco = readScarletEconomyState();
  const approved: Array<{ itemId: string; qty: number; coins: number }> = [];

  for (const e of entries) {
    const check = canSellInventoryItem(e.itemId, eco);
    if (!check.allowed) continue;
    const sellQty = Math.min(Math.max(1, Math.floor(e.qty)), check.maxSellable);
    const def = SCARLET_ITEMS_BY_ID.get(e.itemId);
    if (!def) continue;
    approved.push({ itemId: e.itemId, qty: sellQty, coins: def.sellValue * sellQty });
  }

  if (approved.length === 0) {
    return { ok: false, reason: 'Không có vật phẩm hợp lệ để bán (Key Item, vật phẩm Khóa hoặc Đang Trang Bị luôn được bảo vệ).' };
  }

  const earnedCoins = approved.reduce((s, a) => s + a.coins, 0);
  const soldTotal = approved.reduce((s, a) => s + a.qty, 0);
  const now = Date.now();

  applyKingdomWalletDelta({ deltaCoins: earnedCoins });

  writeScarletEconomyState((prev) => {
    const nextInv = { ...prev.inventory };
    const audits: ScarletItemAuditEntry[] = [];
    for (const a of approved) {
      const rec = nextInv[a.itemId];
      if (!rec) continue;
      if (rec.quantity - a.qty <= 0) {
        delete nextInv[a.itemId];
      } else {
        nextInv[a.itemId] = { ...rec, quantity: rec.quantity - a.qty };
      }
      audits.push({
        id: makeId('aud'),
        itemId: a.itemId,
        action: 'SOLD',
        qtyDelta: -a.qty,
        detail: `Bán hàng loạt (+${a.coins.toLocaleString()} Coins)`,
        timestamp: now,
      });
    }

    const tx: ScarletTransactionEntry = {
      id: makeId('tx'),
      kind: 'BULK_SELL',
      title: `Bán hàng loạt ${soldTotal} vật phẩm (${approved.length} loại)`,
      currency: 'scarletCoins',
      amount: earnedCoins,
      items: approved.map((a) => ({ itemId: a.itemId, qty: a.qty })),
      status: 'SUCCESS',
      timestamp: now,
    };

    return {
      ...prev,
      inventory: nextInv,
      showcasedItemIds: prev.showcasedItemIds.filter((id) => Boolean(nextInv[id])),
      transactionHistory: [tx, ...prev.transactionHistory].slice(0, 120),
      itemAuditLog: [...audits, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'ITEM_SOLD',
        'BULK SELL SUCCESSFUL',
        `Đã bán ${soldTotal} vật phẩm, nhận +${earnedCoins.toLocaleString()} Scarlet Coins!`,
        now
      ),
    };
  });

  return { ok: true, earnedCoins, soldTotal };
}

/* ================= Item Exchange & Gift System ================= */

export function getExchangeEligiblePool(
  rarity: ScarletRarity,
  eco: ScarletEconomyState
): Array<{ itemId: string; def: ScarletItemDef; availableQty: number }> {
  const result: Array<{ itemId: string; def: ScarletItemDef; availableQty: number }> = [];
  for (const rec of Object.values(eco.inventory)) {
    const def = SCARLET_ITEMS_BY_ID.get(rec.itemId);
    if (!def) continue;
    if (def.rarity !== rarity) continue;
    if (def.category === 'key_item' || def.category === 'chest' || def.category === 'badge_title') continue;
    if (!def.tradable || rec.locked) continue;
    const isEquipped = Object.values(eco.equippedSlots).includes(rec.itemId);
    const avail = isEquipped ? Math.max(0, rec.quantity - 1) : rec.quantity;
    if (avail > 0) {
      result.push({ itemId: rec.itemId, def, availableQty: avail });
    }
  }
  return result;
}

export function exchangeScarletItems(recipeId: string): { ok: boolean; reason?: string; rewardName?: string } {
  if (!acquireOpLock(`exchange-${recipeId}`, 700)) return { ok: false, reason: 'Đang ghép vật phẩm...' };
  const recipe = SCARLET_EXCHANGE_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { ok: false, reason: 'Không tìm thấy công thức quy đổi.' };

  const eco = readScarletEconomyState();
  const pool = getExchangeEligiblePool(recipe.costRarity, eco);
  const totalAvail = pool.reduce((s, p) => s + p.availableQty, 0);
  if (totalAvail < recipe.costQty) {
    return {
      ok: false,
      reason: `Cần ${recipe.costQty} bản sao cấp ${recipe.costRarity} (chưa khóa, không trang bị). Hiện có ${totalAvail}.`,
    };
  }

  // Greedily take from items with largest duplicate count first (keeps 1 copy if possible)
  const sortedPool = [...pool].sort((a, b) => b.availableQty - a.availableQty);
  let remaining = recipe.costQty;
  const toConsume: Array<{ itemId: string; qty: number }> = [];

  for (const entry of sortedPool) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, entry.availableQty);
    if (take > 0) {
      toConsume.push({ itemId: entry.itemId, qty: take });
      remaining -= take;
    }
  }

  const now = Date.now();
  const rewardDef = SCARLET_ITEMS_BY_ID.get(recipe.rewardItemId);

  writeScarletEconomyState((prev) => {
    const nextInv = { ...prev.inventory };
    const audits: ScarletItemAuditEntry[] = [];
    for (const c of toConsume) {
      const rec = nextInv[c.itemId];
      if (!rec) continue;
      if (rec.quantity - c.qty <= 0) delete nextInv[c.itemId];
      else nextInv[c.itemId] = { ...rec, quantity: rec.quantity - c.qty };
      audits.push({
        id: makeId('aud'),
        itemId: c.itemId,
        action: 'EXCHANGED',
        qtyDelta: -c.qty,
        detail: `Quy đổi: ${recipe.title}`,
        timestamp: now,
      });
    }

    const invRes = addItemsToInventoryMap(
      nextInv,
      [{ itemId: recipe.rewardItemId, qty: recipe.rewardQty }],
      `Item Exchange: ${recipe.title}`,
      now
    );

    const tx: ScarletTransactionEntry = {
      id: makeId('tx'),
      kind: 'EXCHANGE',
      title: `Quy đổi: ${recipe.title}`,
      currency: 'scarletCoins',
      amount: 0,
      items: [{ itemId: recipe.rewardItemId, qty: recipe.rewardQty }],
      status: 'SUCCESS',
      timestamp: now,
    };

    return {
      ...prev,
      inventory: invRes.nextInv,
      stats: { ...prev.stats, totalItemsAcquired: prev.stats.totalItemsAcquired + invRes.totalQtyAdded },
      transactionHistory: [tx, ...prev.transactionHistory].slice(0, 120),
      itemAuditLog: [...audits, ...invRes.auditEntries, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'ITEM_EXCHANGED',
        'ITEM EXCHANGE SUCCESSFUL',
        `Đã ghép thành công ${rewardDef?.name || recipe.rewardItemId} x${recipe.rewardQty}!`,
        now
      ),
    };
  });

  return { ok: true, rewardName: rewardDef?.name || recipe.rewardItemId };
}

export function giftScarletItem(opts: {
  itemId: string;
  qty: number;
  recipientName: string;
  note?: string;
}): { ok: boolean; reason?: string } {
  if (!acquireOpLock(`gift-${opts.itemId}`, 700)) return { ok: false, reason: 'Đang gửi quà...' };
  const recipient = opts.recipientName.trim();
  if (recipient.length < 2) return { ok: false, reason: 'Vui lòng nhập tên người nhận (tối thiểu 2 ký tự).' };

  const eco = readScarletEconomyState();
  const check = canSellInventoryItem(opts.itemId, eco);
  if (!check.allowed) {
    return { ok: false, reason: check.reason || 'Vật phẩm này không thể gửi tặng.' };
  }
  const sendQty = Math.min(Math.max(1, Math.floor(opts.qty)), check.maxSellable);
  const def = SCARLET_ITEMS_BY_ID.get(opts.itemId)!;
  const now = Date.now();

  writeScarletEconomyState((prev) => {
    const nextInv = { ...prev.inventory };
    const rec = nextInv[opts.itemId];
    if (!rec || rec.quantity < sendQty) return prev;
    if (rec.quantity - sendQty <= 0) delete nextInv[opts.itemId];
    else nextInv[opts.itemId] = { ...rec, quantity: rec.quantity - sendQty };

    const tx: ScarletTransactionEntry = {
      id: makeId('tx'),
      kind: 'GIFT',
      title: `Gửi tặng ${def.name} x${sendQty} → ${recipient}`,
      currency: 'scarletCoins',
      amount: 0,
      items: [{ itemId: opts.itemId, qty: sendQty }],
      recipient,
      note: opts.note?.trim() || undefined,
      status: 'SUCCESS',
      timestamp: now,
    };

    const aud: ScarletItemAuditEntry = {
      id: makeId('aud'),
      itemId: opts.itemId,
      action: 'GIFTED',
      qtyDelta: -sendQty,
      detail: `Tặng cho ${recipient}${opts.note ? ` ("${opts.note.trim()}")` : ''}`,
      timestamp: now,
    };

    return {
      ...prev,
      inventory: nextInv,
      transactionHistory: [tx, ...prev.transactionHistory].slice(0, 120),
      itemAuditLog: [aud, ...prev.itemAuditLog].slice(0, 120),
      notifications: pushNotification(
        prev.notifications,
        'ITEM_GIFTED',
        'GỬI TẶNG THÀNH CÔNG',
        `Đã gửi ${def.name} x${sendQty} đến ${recipient}.`,
        now
      ),
    };
  });

  return { ok: true };
}

/* ================= Inventory Use, Equip, Lock, Favorite, Loadouts & Filter Presets ================= */

export function useScarletInventoryItem(itemId: string): {
  ok: boolean;
  reason?: string;
  effectMessage?: string;
  chestResult?: ChestOpenResult;
} {
  if (!acquireOpLock(`use-${itemId}`, 450)) return { ok: false, reason: 'Đang sử dụng vật phẩm...' };
  const def = SCARLET_ITEMS_BY_ID.get(itemId);
  if (!def) return { ok: false, reason: 'Không tìm thấy vật phẩm.' };

  if (def.category === 'chest') {
    const chestRes = openScarletChest(itemId, 1);
    return {
      ok: chestRes.ok,
      reason: chestRes.reason,
      effectMessage: chestRes.ok ? `Đã mở ${def.name}!` : undefined,
      chestResult: chestRes,
    };
  }

  if (!def.usable) return { ok: false, reason: 'Vật phẩm này không thể kích hoạt trực tiếp (hãy trang bị hoặc trưng bày).' };
  const eco = readScarletEconomyState();
  const rec = eco.inventory[itemId];
  if (!rec || rec.quantity <= 0) return { ok: false, reason: 'Bạn không sở hữu vật phẩm này.' };

  const now = Date.now();
  let effectMessage = `Đã kích hoạt ${def.name}!`;

  // Apply immediate wallet/energy effects for Special items
  if (itemId === 'spec-crimson-prism') {
    applyKingdomWalletDelta({ deltaCoins: 150, deltaExp: 100, deltaEnergy: 15 });
    effectMessage = 'Crimson Memory Prism: +150 Scarlet Coins, +100 EXP & +15 Năng lượng!';
  } else if (itemId === 'spec-sovereign-heart') {
    applyKingdomWalletDelta({ deltaCoins: 300, deltaExp: 200, deltaEnergy: MAX_SCARLET_ENERGY });
    effectMessage = 'Sovereign Crimson Heart: Hồi đầy 30⚡ Năng lượng, +300 Scarlet Coins & +200 EXP!';
  } else if (def.boosterKind === 'exp') {
    effectMessage = `Đã bật EXP Booster (+${def.boosterValue || 50}% EXP ván tới)!`;
  } else if (def.boosterKind === 'coin') {
    effectMessage = `Đã bật Coin Booster (+${def.boosterValue || 50}% Coins ván tới)!`;
  } else if (def.boosterKind === 'score') {
    effectMessage = `Đã bật Score Booster (+${def.boosterValue || 40}% Rank Score ván tới)!`;
  } else if (def.boosterKind === 'hint') {
    effectMessage = `Đã nạp +${def.boosterValue || 1} Gợi Ý Miễn Phí cho ván chơi!`;
  } else if (def.boosterKind === 'attempt' || def.boosterKind === 'time') {
    effectMessage = `Đã nạp +${def.boosterValue || 20}% Hồi Tỉnh Táo cho ván chơi!`;
  } else if (def.boosterKind === 'clue' || def.boosterKind === 'compass' || def.boosterKind === 'map' || def.boosterKind === 'note') {
    effectMessage = `Đã kích hoạt ${def.name} (Cảm biến manh mối / bí mật sẵn sàng)!`;
  }

  writeScarletEconomyState((prev) => {
    const nextInv = { ...prev.inventory };
    const curRec = nextInv[itemId];
    if (!curRec) return prev;
    if (curRec.quantity - 1 <= 0) delete nextInv[itemId];
    else nextInv[itemId] = { ...curRec, quantity: curRec.quantity - 1 };

    const b = { ...prev.activeBoosters };
    if (def.boosterKind === 'exp') b.expPct = Math.min(200, b.expPct + (def.boosterValue || 50));
    if (def.boosterKind === 'coin') b.coinPct = Math.min(200, b.coinPct + (def.boosterValue || 50));
    if (def.boosterKind === 'score') b.scorePct = Math.min(200, b.scorePct + (def.boosterValue || 40));
    if (def.boosterKind === 'hint') b.freeHints += def.boosterValue || 1;
    if (def.boosterKind === 'attempt' || def.boosterKind === 'time') b.extraSanityBoost += def.boosterValue || 20;
    if (def.boosterKind === 'clue' || def.boosterKind === 'compass' || def.boosterKind === 'map' || def.boosterKind === 'note') {
      b.clueDetectorCharges += def.boosterValue || 1;
      if (itemId === 'sup-secret-detector' || def.boosterKind === 'map') {
        b.secretScannerActive = true;
      }
    }

    const aud: ScarletItemAuditEntry = {
      id: makeId('aud'),
      itemId,
      action: 'USED',
      qtyDelta: -1,
      detail: effectMessage,
      timestamp: now,
    };

    const isSupportOrConsumable = def.category === 'support' || def.category === 'consumable';

    return {
      ...prev,
      inventory: nextInv,
      activeBoosters: b,
      ecoDailyQuests: incrementEcoQuests(prev.ecoDailyQuests, {
        supportUsed: isSupportOrConsumable ? 1 : 0,
      }),
      stats: {
        ...prev.stats,
        supportItemsUsed: prev.stats.supportItemsUsed + (isSupportOrConsumable ? 1 : 0),
      },
      itemAuditLog: [aud, ...prev.itemAuditLog].slice(0, 120),
    };
  });

  return { ok: true, effectMessage };
}

export function consumeInGameBoosterCharge(kind: 'hint' | 'sanity' | 'clue'): number {
  let consumed = 0;
  writeScarletEconomyState((prev) => {
    const b = { ...prev.activeBoosters };
    if (kind === 'hint' && b.freeHints > 0) {
      consumed = 1;
      b.freeHints -= 1;
    } else if (kind === 'sanity' && b.extraSanityBoost > 0) {
      consumed = b.extraSanityBoost;
      b.extraSanityBoost = 0;
    } else if (kind === 'clue' && b.clueDetectorCharges > 0) {
      consumed = 1;
      b.clueDetectorCharges -= 1;
    } else {
      return prev;
    }
    return { ...prev, activeBoosters: b };
  });
  return consumed;
}

export function toggleEquipScarletItem(itemId: string): { ok: boolean; equipped?: boolean; reason?: string } {
  const def = SCARLET_ITEMS_BY_ID.get(itemId);
  if (!def || !def.equipSlot) return { ok: false, reason: 'Vật phẩm này không có ô trang bị.' };
  const eco = readScarletEconomyState();
  if (!eco.inventory[itemId]?.quantity) return { ok: false, reason: 'Bạn chưa sở hữu vật phẩm này.' };

  const slot = def.equipSlot;
  const alreadyEquipped = eco.equippedSlots[slot] === itemId;
  const now = Date.now();

  writeScarletEconomyState((prev) => {
    const nextSlots = { ...prev.equippedSlots };
    if (alreadyEquipped) {
      delete nextSlots[slot];
    } else {
      nextSlots[slot] = itemId;
    }
    const aud: ScarletItemAuditEntry = {
      id: makeId('aud'),
      itemId,
      action: alreadyEquipped ? 'UNEQUIPPED' : 'EQUIPPED',
      qtyDelta: 0,
      detail: alreadyEquipped ? `Gỡ trang bị khỏi ô ${slot}` : `Trang bị vào ô ${slot}`,
      timestamp: now,
    };
    return {
      ...prev,
      equippedSlots: nextSlots,
      itemAuditLog: [aud, ...prev.itemAuditLog].slice(0, 120),
    };
  });

  return { ok: true, equipped: !alreadyEquipped };
}

export function toggleLockScarletItem(itemId: string): { ok: boolean; locked?: boolean; reason?: string } {
  const def = SCARLET_ITEMS_BY_ID.get(itemId);
  const eco = readScarletEconomyState();
  const rec = eco.inventory[itemId];
  if (!rec) return { ok: false, reason: 'Không tìm thấy vật phẩm trong kho.' };
  if (def?.category === 'key_item') {
    return { ok: false, reason: 'Key Item luôn được bảo vệ tự động, không thể mở khóa bán.' };
  }
  const nextLocked = !rec.locked;
  const now = Date.now();
  writeScarletEconomyState((prev) => {
    const cur = prev.inventory[itemId];
    if (!cur) return prev;
    return {
      ...prev,
      inventory: {
        ...prev.inventory,
        [itemId]: { ...cur, locked: nextLocked },
      },
      itemAuditLog: [
        {
          id: makeId('aud'),
          itemId,
          action: nextLocked ? ('LOCKED' as const) : ('UNLOCKED' as const),
          qtyDelta: 0,
          detail: nextLocked ? 'Đã khóa bảo vệ khỏi thao tác bán' : 'Đã mở khóa bảo vệ',
          timestamp: now,
        },
        ...prev.itemAuditLog,
      ].slice(0, 120),
    };
  });
  return { ok: true, locked: nextLocked };
}

export function toggleFavoriteScarletItem(itemId: string): boolean {
  let nextFav = false;
  writeScarletEconomyState((prev) => {
    const cur = prev.inventory[itemId];
    if (!cur) return prev;
    nextFav = !cur.favorite;
    return {
      ...prev,
      inventory: {
        ...prev.inventory,
        [itemId]: { ...cur, favorite: nextFav },
      },
    };
  });
  return nextFav;
}

export function toggleShowcaseScarletItem(itemId: string): { ok: boolean; showcased: boolean } {
  let showcased = false;
  writeScarletEconomyState((prev) => {
    if (!prev.inventory[itemId]?.quantity) return prev;
    const exists = prev.showcasedItemIds.includes(itemId);
    showcased = !exists;
    return {
      ...prev,
      showcasedItemIds: exists
        ? prev.showcasedItemIds.filter((id) => id !== itemId)
        : [itemId, ...prev.showcasedItemIds].slice(0, 24),
    };
  });
  return { ok: true, showcased };
}

export function saveEquipmentLoadoutPreset(name: string): { ok: boolean; reason?: string } {
  const trimmed = name.trim();
  if (!trimmed) return { ok: false, reason: 'Vui lòng nhập tên bộ trang bị.' };
  writeScarletEconomyState((prev) => ({
    ...prev,
    loadoutPresets: [
      {
        id: makeId('ldo'),
        name: trimmed.slice(0, 40),
        slots: { ...prev.equippedSlots },
        createdAt: Date.now(),
      },
      ...prev.loadoutPresets,
    ].slice(0, 12),
  }));
  return { ok: true };
}

export function applyEquipmentLoadoutPreset(presetId: string): { ok: boolean; reason?: string } {
  const eco = readScarletEconomyState();
  const preset = eco.loadoutPresets.find((p) => p.id === presetId);
  if (!preset) return { ok: false, reason: 'Không tìm thấy bộ trang bị.' };
  const validSlots: Partial<Record<ScarletEquipSlot, string>> = {};
  for (const [slot, itemId] of Object.entries(preset.slots)) {
    if (itemId && eco.inventory[itemId]?.quantity) {
      validSlots[slot as ScarletEquipSlot] = itemId;
    }
  }
  writeScarletEconomyState((prev) => ({
    ...prev,
    equippedSlots: validSlots,
  }));
  return { ok: true };
}

export function deleteEquipmentLoadoutPreset(presetId: string): void {
  writeScarletEconomyState((prev) => ({
    ...prev,
    loadoutPresets: prev.loadoutPresets.filter((p) => p.id !== presetId),
  }));
}

export function saveInventoryFilterPreset(
  preset: Omit<ScarletInventoryFilterPreset, 'id'>
): { ok: boolean } {
  writeScarletEconomyState((prev) => ({
    ...prev,
    filterPresets: [
      { ...preset, id: makeId('flt'), name: preset.name.trim().slice(0, 32) || 'Bộ lọc đã lưu' },
      ...prev.filterPresets,
    ].slice(0, 12),
  }));
  return { ok: true };
}

export function deleteInventoryFilterPreset(presetId: string): void {
  writeScarletEconomyState((prev) => ({
    ...prev,
    filterPresets: prev.filterPresets.filter((p) => p.id !== presetId),
  }));
}

export function markAllEconomyNotificationsRead(): void {
  writeScarletEconomyState((prev) => ({
    ...prev,
    notifications: prev.notifications.map((n) => ({ ...n, read: true })),
  }));
}

export function checkExpiringItemsNotification(): void {
  const eco = readScarletEconomyState();
  const now = Date.now();
  const soonExpiring = Object.values(eco.inventory).filter(
    (rec) => !rec.isPermanent && rec.expiresAt && rec.expiresAt > now && rec.expiresAt - now < 6 * 3600 * 1000
  );
  if (soonExpiring.length === 0) return;
  const alreadyWarned = eco.notifications.some(
    (n) => n.type === 'EXPIRATION_WARNING' && now - n.timestamp < 12 * 3600 * 1000
  );
  if (alreadyWarned) return;
  writeScarletEconomyState((prev) => ({
    ...prev,
    notifications: pushNotification(
      prev.notifications,
      'EXPIRATION_WARNING',
      'EXPIRATION WARNING',
      `Có ${soonExpiring.length} vật phẩm có thời hạn sắp hết hạn trong 6 giờ tới!`,
      now
    ),
  }));
}
