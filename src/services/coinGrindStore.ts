import { useCallback, useEffect, useState } from 'react';
import {
  COIN_GRIND_MISSIONS,
  type CoinGrindMissionDef,
  type CoinGrindZoneId,
} from '../data/coinGrindData';
import { getLocalDateKey } from '../utils/dateKey';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../utils/appSync';

export const COIN_GRIND_STORAGE_KEY = 'tbgm_coin_grind_hub_v1';
const IN_TAB_SYNC_EVENT = 'tbgm-coin-grind-state-changed';

export interface CoinGrindPlot {
  id: number;
  cropId: string | null;
  plantedAt: number;
  readyAt: number;
  watered: boolean;
}

export interface CoinGrindRewardLogEntry {
  id: string;
  zone: CoinGrindZoneId | 'mission';
  title: string;
  dream: number;
  candy: number;
  star: number;
  exp: number;
  createdAt: number;
}

export interface CoinGrindHubState {
  farmLevel: number; // 1..5
  farmPlots: CoinGrindPlot[];
  totalFarmHarvests: number;
  fishingRodTier: number; // 1..4
  fishCatchCounts: Record<string, number>;
  totalFishCaught: number;
  bestFishStreak: number;
  candyShopLevel: number; // 1..5
  candyOrdersServed: number;
  candyBestStreak: number;
  unlockedCandyIds: string[];
  casinoStats: {
    spins: number;
    wins: number;
    jackpots: number;
    bestPayout: number;
  };
  missionProgressDate: string; // YYYY-MM-DD
  missionCounts: Record<string, number>;
  missionClaimedCounts: Record<string, number>;
  dailyVisitedZones: CoinGrindZoneId[];
  lifetimeEarned: {
    dream: number;
    candy: number;
    star: number;
    exp: number;
  };
  recentRewardLog: CoinGrindRewardLogEntry[];
  updatedAt: number;
}

function createDefaultPlots(): CoinGrindPlot[] {
  return Array.from({ length: 6 }, (_, idx) => ({
    id: idx + 1,
    cropId: null,
    plantedAt: 0,
    readyAt: 0,
    watered: false,
  }));
}

export function createDefaultCoinGrindState(todayKey = getLocalDateKey()): CoinGrindHubState {
  return {
    farmLevel: 1,
    farmPlots: createDefaultPlots(),
    totalFarmHarvests: 0,
    fishingRodTier: 1,
    fishCatchCounts: {},
    totalFishCaught: 0,
    bestFishStreak: 0,
    candyShopLevel: 1,
    candyOrdersServed: 0,
    candyBestStreak: 0,
    unlockedCandyIds: [],
    casinoStats: {
      spins: 0,
      wins: 0,
      jackpots: 0,
      bestPayout: 0,
    },
    missionProgressDate: todayKey,
    missionCounts: {},
    missionClaimedCounts: {},
    dailyVisitedZones: [],
    lifetimeEarned: {
      dream: 0,
      candy: 0,
      star: 0,
      exp: 0,
    },
    recentRewardLog: [],
    updatedAt: Date.now(),
  };
}

function clampInt(raw: unknown, min = 0, max = 999_999_999): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, Math.floor(num)));
}

export function normalizeCoinGrindState(raw: unknown): CoinGrindHubState {
  const todayKey = getLocalDateKey();
  const base = createDefaultCoinGrindState(todayKey);
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<CoinGrindHubState>;

  const rawPlots = Array.isArray(obj.farmPlots) ? obj.farmPlots : [];
  const farmPlots = createDefaultPlots().map((def, idx) => {
    const candidate = rawPlots[idx] as Partial<CoinGrindPlot> | undefined;
    if (!candidate || typeof candidate !== 'object') return def;
    return {
      id: idx + 1,
      cropId: typeof candidate.cropId === 'string' && candidate.cropId ? candidate.cropId : null,
      plantedAt: clampInt(candidate.plantedAt),
      readyAt: clampInt(candidate.readyAt),
      watered: Boolean(candidate.watered),
    };
  });

  const fishCatchCounts: Record<string, number> = {};
  if (obj.fishCatchCounts && typeof obj.fishCatchCounts === 'object') {
    for (const [k, v] of Object.entries(obj.fishCatchCounts)) {
      if (typeof k === 'string' && k) {
        const count = clampInt(v);
        if (count > 0) fishCatchCounts[k] = count;
      }
    }
  }

  const sameDay = obj.missionProgressDate === todayKey;
  const missionCounts: Record<string, number> = {};
  const missionClaimedCounts: Record<string, number> = {};
  if (sameDay) {
    if (obj.missionCounts && typeof obj.missionCounts === 'object') {
      for (const [k, v] of Object.entries(obj.missionCounts)) {
        missionCounts[k] = clampInt(v);
      }
    }
    if (obj.missionClaimedCounts && typeof obj.missionClaimedCounts === 'object') {
      for (const [k, v] of Object.entries(obj.missionClaimedCounts)) {
        missionClaimedCounts[k] = clampInt(v);
      }
    }
  }

  const validZones = new Set<CoinGrindZoneId>(['farm', 'fishing', 'candy', 'casino']);
  const dailyVisitedZones = sameDay && Array.isArray(obj.dailyVisitedZones)
    ? Array.from(new Set(obj.dailyVisitedZones.filter((z): z is CoinGrindZoneId => validZones.has(z))))
    : [];

  const unlockedCandyIds = Array.isArray(obj.unlockedCandyIds)
    ? Array.from(new Set(obj.unlockedCandyIds.filter((id): id is string => typeof id === 'string' && Boolean(id)))).slice(0, 60)
    : [];

  const recentRewardLog: CoinGrindRewardLogEntry[] = Array.isArray(obj.recentRewardLog)
    ? obj.recentRewardLog
        .filter((e): e is CoinGrindRewardLogEntry => Boolean(e && typeof e === 'object' && typeof e.id === 'string'))
        .slice(0, 15)
    : [];

  return {
    farmLevel: clampInt(obj.farmLevel ?? 1, 1, 5),
    farmPlots,
    totalFarmHarvests: clampInt(obj.totalFarmHarvests),
    fishingRodTier: clampInt(obj.fishingRodTier ?? 1, 1, 4),
    fishCatchCounts,
    totalFishCaught: clampInt(obj.totalFishCaught),
    bestFishStreak: clampInt(obj.bestFishStreak),
    candyShopLevel: clampInt(obj.candyShopLevel ?? 1, 1, 5),
    candyOrdersServed: clampInt(obj.candyOrdersServed),
    candyBestStreak: clampInt(obj.candyBestStreak),
    unlockedCandyIds,
    casinoStats: {
      spins: clampInt(obj.casinoStats?.spins),
      wins: clampInt(obj.casinoStats?.wins),
      jackpots: clampInt(obj.casinoStats?.jackpots),
      bestPayout: clampInt(obj.casinoStats?.bestPayout),
    },
    missionProgressDate: todayKey,
    missionCounts,
    missionClaimedCounts,
    dailyVisitedZones,
    lifetimeEarned: {
      dream: clampInt(obj.lifetimeEarned?.dream),
      candy: clampInt(obj.lifetimeEarned?.candy),
      star: clampInt(obj.lifetimeEarned?.star),
      exp: clampInt(obj.lifetimeEarned?.exp),
    },
    recentRewardLog,
    updatedAt: clampInt(obj.updatedAt ?? Date.now()),
  };
}

export function loadCoinGrindState(): CoinGrindHubState {
  if (typeof window === 'undefined') return createDefaultCoinGrindState();
  try {
    const raw = window.localStorage.getItem(COIN_GRIND_STORAGE_KEY);
    if (!raw) return createDefaultCoinGrindState();
    return normalizeCoinGrindState(JSON.parse(raw));
  } catch {
    return createDefaultCoinGrindState();
  }
}

export function saveCoinGrindState(next: CoinGrindHubState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COIN_GRIND_STORAGE_KEY, JSON.stringify(next));
    notifyLocalModuleMutated(COIN_GRIND_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(IN_TAB_SYNC_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors
  }
}

export function ensureTodayMissionState(prev: CoinGrindHubState): CoinGrindHubState {
  const todayKey = getLocalDateKey();
  if (prev.missionProgressDate === todayKey) return prev;
  return {
    ...prev,
    missionProgressDate: todayKey,
    missionCounts: {},
    missionClaimedCounts: {},
    dailyVisitedZones: [],
  };
}

export interface CoinGrindMissionSnapshot {
  mission: CoinGrindMissionDef;
  tier: number;
  claimedCount: number;
  currentProgress: number;
  target: number;
  canClaim: boolean;
  dailyMaxed: boolean;
  dreamReward: number;
  candyReward: number;
  starReward: number;
  expReward: number;
}

export function getMissionSnapshot(
  rawState: CoinGrindHubState,
  mission: CoinGrindMissionDef
): CoinGrindMissionSnapshot {
  const state = ensureTodayMissionState(rawState);
  const claimedCount = state.missionClaimedCounts[mission.id] || 0;
  const tier = claimedCount + 1;
  const isOneShotDaily = mission.targetStep <= 0;
  const dailyMaxed = isOneShotDaily && claimedCount >= 1;

  const rawCount =
    mission.id === 'all-zones-tour'
      ? state.dailyVisitedZones.length
      : state.missionCounts[mission.id] || 0;

  // Repeatable missions keep running cumulative threshold or per-tier reset cleanly:
  // Using cumulative step threshold (tier 1: baseTarget, tier 2: baseTarget + targetStep, etc.)
  // OR simpler & clearer to player: missionCounts[id] holds remaining progress toward current tier!
  const target = isOneShotDaily
    ? mission.baseTarget
    : mission.baseTarget + Math.min(4, claimedCount) * mission.targetStep;

  const tierMultiplier = 1 + Math.min(4, claimedCount) * 0.25;
  const dreamReward = Math.round(mission.baseDreamReward * tierMultiplier);
  const candyReward = Math.round(mission.baseCandyReward * tierMultiplier);
  const starReward = Math.round(mission.baseStarReward * tierMultiplier);
  const expReward = Math.round(mission.baseExpReward * tierMultiplier);

  return {
    mission,
    tier,
    claimedCount,
    currentProgress: Math.min(target, rawCount),
    target,
    canClaim: !dailyMaxed && rawCount >= target,
    dailyMaxed,
    dreamReward,
    candyReward,
    starReward,
    expReward,
  };
}

export function countClaimableCoinMissions(state: CoinGrindHubState): number {
  return COIN_GRIND_MISSIONS.filter((m) => getMissionSnapshot(state, m).canClaim).length;
}

export function useCoinGrindStore() {
  const [state, setState] = useState<CoinGrindHubState>(() => loadCoinGrindState());

  useEffect(() => {
    const onLocalModulesSynced = (ev: Event) => {
      const detail = (ev as CustomEvent<{ key?: string; internalMutation?: boolean }>).detail;
      if (detail?.internalMutation) return;
      if (detail?.key && detail.key !== COIN_GRIND_STORAGE_KEY) return;
      setState(loadCoinGrindState());
    };
    const onInTab = (ev: Event) => {
      const next = (ev as CustomEvent<CoinGrindHubState>).detail;
      if (next) {
        setState(next);
      }
    };
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === COIN_GRIND_STORAGE_KEY) {
        setState(loadCoinGrindState());
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onLocalModulesSynced);
    window.addEventListener(IN_TAB_SYNC_EVENT, onInTab);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onLocalModulesSynced);
      window.removeEventListener(IN_TAB_SYNC_EVENT, onInTab);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const updateState = useCallback((updater: (prev: CoinGrindHubState) => CoinGrindHubState) => {
    setState((prev) => {
      const base = ensureTodayMissionState(prev);
      const nextRaw = updater(base);
      const next: CoinGrindHubState = {
        ...nextRaw,
        updatedAt: Date.now(),
      };
      saveCoinGrindState(next);
      return next;
    });
  }, []);

  return { state, updateState };
}
