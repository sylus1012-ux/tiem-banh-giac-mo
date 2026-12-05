import { HORROR_BADGES_CATALOG, type HorrorBadgeDef } from '../data/horrorBadgesData';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from './appSync';

export const HORROR_BADGE_VAULT_KEY = 'tbgm_horror_badge_vault_v1';
export const HORROR_BADGE_VAULT_EVENT = 'tbgm-horror-badge-vault-updated';

export interface HorrorBadgeStats {
  totalSolvedCases: number;
  aiCasesGenerated: number;
  effectsDiscoveredCount: number;
  minigamesWon: number;
  artifactsCount: number;
  ideasExploredCount: number;
  notesWrittenCount: number;
  ritualsCompletedCount: number;
}

export interface HorrorBadgeVaultState {
  unlockedAtById: Record<string, number>;
  pinnedBadgeIds: string[];
  stats: HorrorBadgeStats;
  updatedAt: number;
}

const DEFAULT_STATS: HorrorBadgeStats = {
  totalSolvedCases: 0,
  aiCasesGenerated: 0,
  effectsDiscoveredCount: 1,
  minigamesWon: 0,
  artifactsCount: 0,
  ideasExploredCount: 0,
  notesWrittenCount: 0,
  ritualsCompletedCount: 0,
};

function sanitizeStats(raw: unknown): HorrorBadgeStats {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    totalSolvedCases: Math.max(0, Number(rec.totalSolvedCases) || 0),
    aiCasesGenerated: Math.max(0, Number(rec.aiCasesGenerated) || 0),
    effectsDiscoveredCount: Math.max(1, Number(rec.effectsDiscoveredCount) || 1),
    minigamesWon: Math.max(0, Number(rec.minigamesWon) || 0),
    artifactsCount: Math.max(0, Number(rec.artifactsCount) || 0),
    ideasExploredCount: Math.max(0, Number(rec.ideasExploredCount) || 0),
    notesWrittenCount: Math.max(0, Number(rec.notesWrittenCount) || 0),
    ritualsCompletedCount: Math.max(0, Number(rec.ritualsCompletedCount) || 0),
  };
}

export function evaluateHorrorBadges(
  state: HorrorBadgeVaultState,
  now = Date.now()
): { nextState: HorrorBadgeVaultState; newlyUnlocked: HorrorBadgeDef[] } {
  const nextUnlocked: Record<string, number> = { ...state.unlockedAtById };
  const newlyUnlocked: HorrorBadgeDef[] = [];

  for (const badge of HORROR_BADGES_CATALOG) {
    if (nextUnlocked[badge.id]) continue;
    const current = state.stats[badge.metricKey] || 0;
    if (current >= badge.target) {
      nextUnlocked[badge.id] = now;
      newlyUnlocked.push(badge);
    }
  }

  return {
    nextState: {
      unlockedAtById: nextUnlocked,
      pinnedBadgeIds: state.pinnedBadgeIds.slice(0, 3),
      stats: state.stats,
      updatedAt: newlyUnlocked.length > 0 ? now : state.updatedAt,
    },
    newlyUnlocked,
  };
}

export function readHorrorBadgeVault(): HorrorBadgeVaultState {
  try {
    const raw = window.localStorage.getItem(HORROR_BADGE_VAULT_KEY);
    if (!raw) {
      return {
        unlockedAtById: {},
        pinnedBadgeIds: [],
        stats: { ...DEFAULT_STATS },
        updatedAt: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<HorrorBadgeVaultState>;
    const cleanUnlocked: Record<string, number> = {};
    if (parsed.unlockedAtById && typeof parsed.unlockedAtById === 'object') {
      for (const [k, v] of Object.entries(parsed.unlockedAtById)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          cleanUnlocked[k] = Math.floor(v);
        }
      }
    }
    const base: HorrorBadgeVaultState = {
      unlockedAtById: cleanUnlocked,
      pinnedBadgeIds: Array.isArray(parsed.pinnedBadgeIds)
        ? parsed.pinnedBadgeIds.filter((id): id is string => typeof id === 'string').slice(0, 3)
        : [],
      stats: sanitizeStats(parsed.stats),
      updatedAt:
        typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)
          ? Math.floor(parsed.updatedAt)
          : 0,
    };
    return evaluateHorrorBadges(base).nextState;
  } catch {
    return {
      unlockedAtById: {},
      pinnedBadgeIds: [],
      stats: { ...DEFAULT_STATS },
      updatedAt: 0,
    };
  }
}

export function writeHorrorBadgeVault(
  next: HorrorBadgeVaultState,
  notifySync = true
): HorrorBadgeVaultState {
  const { nextState } = evaluateHorrorBadges(next);
  try {
    window.localStorage.setItem(HORROR_BADGE_VAULT_KEY, JSON.stringify(nextState));
    window.dispatchEvent(new CustomEvent(HORROR_BADGE_VAULT_EVENT, { detail: nextState }));
    if (notifySync) {
      notifyLocalModuleMutated(HORROR_BADGE_VAULT_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
  return nextState;
}

export function recordHorrorBadgeProgress(
  delta: Partial<HorrorBadgeStats>,
  floorValues?: Partial<HorrorBadgeStats>
): { state: HorrorBadgeVaultState; newlyUnlocked: HorrorBadgeDef[] } {
  const prev = readHorrorBadgeVault();
  const nextStats: HorrorBadgeStats = { ...prev.stats };
  (Object.keys(DEFAULT_STATS) as Array<keyof HorrorBadgeStats>).forEach((k) => {
    const inc = delta[k] || 0;
    const floor = floorValues?.[k] || 0;
    nextStats[k] = Math.max(nextStats[k] + inc, floor);
  });
  const now = Date.now();
  const { nextState, newlyUnlocked } = evaluateHorrorBadges(
    {
      ...prev,
      stats: nextStats,
      updatedAt: now,
    },
    now
  );
  writeHorrorBadgeVault(nextState, true);
  return { state: nextState, newlyUnlocked };
}

export function togglePinHorrorBadge(badgeId: string): HorrorBadgeVaultState {
  const prev = readHorrorBadgeVault();
  if (!prev.unlockedAtById[badgeId]) return prev;
  const exists = prev.pinnedBadgeIds.includes(badgeId);
  const nextPinned = exists
    ? prev.pinnedBadgeIds.filter((id) => id !== badgeId)
    : [badgeId, ...prev.pinnedBadgeIds].slice(0, 3);
  return writeHorrorBadgeVault(
    {
      ...prev,
      pinnedBadgeIds: nextPinned,
      updatedAt: Date.now(),
    },
    true
  );
}

export function unlockHorrorBadgeManually(badgeId: string): {
  state: HorrorBadgeVaultState;
  unlockedNow: boolean;
} {
  const prev = readHorrorBadgeVault();
  if (prev.unlockedAtById[badgeId]) {
    return { state: prev, unlockedNow: false };
  }
  const found = HORROR_BADGES_CATALOG.find((b) => b.id === badgeId);
  if (!found) return { state: prev, unlockedNow: false };
  const now = Date.now();
  const nextStats: HorrorBadgeStats = {
    ...prev.stats,
    [found.metricKey]: Math.max(prev.stats[found.metricKey] || 0, found.target),
  };
  const next = writeHorrorBadgeVault(
    {
      ...prev,
      unlockedAtById: { ...prev.unlockedAtById, [badgeId]: now },
      stats: nextStats,
      updatedAt: now,
    },
    true
  );
  return { state: next, unlockedNow: true };
}

export function isHorrorBadgeVaultSyncEvent(ev: Event): boolean {
  if (ev.type === HORROR_BADGE_VAULT_EVENT) return true;
  if (ev.type === LOCAL_MODULES_SYNCED_EVENT) {
    const detail = (ev as CustomEvent<{ key?: string }>).detail;
    return !detail?.key || detail.key === HORROR_BADGE_VAULT_KEY;
  }
  return false;
}
