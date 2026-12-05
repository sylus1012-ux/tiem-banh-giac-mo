import { useCallback, useEffect, useState } from 'react';
import { getLocalDateKey } from '../data/entertainmentData';
import { SWEET_CORNER_DISTRICT, SWEET_CORNER_LOCATIONS } from '../data/sweetCornerData';
import { notifyLocalModuleMutated } from './appSync';

const STORAGE_KEY = 'tbgm_daily_activity_reset_v1';
export const DAILY_RESET_SYNC_EVENT = 'tbgm-daily-reset-updated';
const SYNC_EVENT = DAILY_RESET_SYNC_EVENT;

export interface DailyActivityLedger {
  dateKey: string;
  counts: Record<string, number>;
}

const DAILY_LIMIT_OVERRIDES: Record<string, number> = {
  'tiem-do-gom-starlight': 10,
  'tiem-keo-ngot': 10,
  'tiem-banh-hanh-phuc': 10,
  'tiem-tra-sua-anh-trang': 10,
  'tiem-kem-tho-ngoc': 10,
  'tiem-cafe-thu-cung-ho-diep': 10,
  'ho-uoc-nguyen': 12,
  'rap-xiec-quy-am': 10,
};

const SWEET_CORNER_IDS = new Set(
  SWEET_CORNER_LOCATIONS.filter((loc) => loc.district === SWEET_CORNER_DISTRICT).map((loc) => loc.id)
);

export function isDailyResetLocation(locationId: string): boolean {
  return (
    Object.prototype.hasOwnProperty.call(DAILY_LIMIT_OVERRIDES, locationId) ||
    SWEET_CORNER_IDS.has(locationId)
  );
}

export function getDailyLocationLimit(locationId: string): number {
  if (Object.prototype.hasOwnProperty.call(DAILY_LIMIT_OVERRIDES, locationId)) {
    return DAILY_LIMIT_OVERRIDES[locationId];
  }
  if (SWEET_CORNER_IDS.has(locationId)) {
    return 10;
  }
  return 10;
}

export function getMsUntilNextMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    250
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}

export function formatMidnightCountdown(nowMs: number = Date.now()): string {
  const now = new Date(nowMs);
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((nextMidnight.getTime() - nowMs) / 1000));
  const hh = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const ss = String(diffSec % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function readLedger(now: Date = new Date()): DailyActivityLedger {
  const todayKey = getLocalDateKey(now);
  try {
    if (typeof window === 'undefined') {
      return { dateKey: todayKey, counts: {} };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { dateKey: todayKey, counts: {} };
    const parsed = JSON.parse(raw) as Partial<DailyActivityLedger>;
    if (parsed.dateKey !== todayKey || !parsed.counts || typeof parsed.counts !== 'object') {
      return { dateKey: todayKey, counts: {} };
    }
    const cleanCounts: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed.counts)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        cleanCounts[k] = Math.floor(v);
      }
    }
    return { dateKey: todayKey, counts: cleanCounts };
  } catch {
    return { dateKey: todayKey, counts: {} };
  }
}

function writeLedger(ledger: DailyActivityLedger, notifySync = true): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    if (notifySync) {
      notifyLocalModuleMutated(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function resetDailyActivityLedgerIfNewDay(now: Date = new Date()): boolean {
  const todayKey = getLocalDateKey(now);
  try {
    if (typeof window === 'undefined') return false;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      writeLedger({ dateKey: todayKey, counts: {} }, false);
      return false;
    }
    const parsed = JSON.parse(raw) as Partial<DailyActivityLedger>;
    if (parsed.dateKey !== todayKey) {
      writeLedger({ dateKey: todayKey, counts: {} }, true);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function getDailyResetCountsSnapshot(now: Date = new Date()): Record<string, number> {
  return readLedger(now).counts;
}

export function getDailyLocationUsedCount(locationId: string, now: Date = new Date()): number {
  const ledger = readLedger(now);
  const raw = ledger.counts[locationId] || 0;
  const limit = getDailyLocationLimit(locationId);
  return limit > 0 ? raw % limit : 0;
}

export function incrementDailyLocationUsedCount(locationId: string, now: Date = new Date()): number {
  const ledger = readLedger(now);
  const limit = getDailyLocationLimit(locationId);
  const rawNext = (ledger.counts[locationId] || 0) + 1;
  const nextCount = limit > 0 && rawNext >= limit ? 0 : rawNext;
  writeLedger({
    dateKey: ledger.dateKey,
    counts: {
      ...ledger.counts,
      [locationId]: nextCount,
    },
  });
  return nextCount;
}

export function resetSingleDailyLocationCount(locationId: string, now: Date = new Date()): void {
  const ledger = readLedger(now);
  if (!ledger.counts[locationId]) return;
  const nextCounts = { ...ledger.counts };
  delete nextCounts[locationId];
  writeLedger({
    dateKey: ledger.dateKey,
    counts: nextCounts,
  });
}

export function useDailyLocationReset(locationId: string) {
  const hasDailyReset = isDailyResetLocation(locationId);
  const dailyLimit = getDailyLocationLimit(locationId);
  const [usedToday, setUsedToday] = useState<number>(() =>
    hasDailyReset ? getDailyLocationUsedCount(locationId) : 0
  );

  const syncFromStorage = useCallback(() => {
    if (!hasDailyReset) {
      setUsedToday(0);
      return;
    }
    resetDailyActivityLedgerIfNewDay();
    setUsedToday(getDailyLocationUsedCount(locationId));
  }, [hasDailyReset, locationId]);

  useEffect(() => {
    syncFromStorage();
    if (!hasDailyReset) return;

    let midnightTimer = 0;
    const scheduleMidnight = () => {
      midnightTimer = window.setTimeout(() => {
        resetDailyActivityLedgerIfNewDay(new Date());
        syncFromStorage();
        scheduleMidnight();
      }, getMsUntilNextMidnight(new Date()));
    };
    scheduleMidnight();

    const fallbackInterval = window.setInterval(syncFromStorage, 15_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncFromStorage();
    };
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY) syncFromStorage();
    };
    window.addEventListener(SYNC_EVENT, syncFromStorage);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearTimeout(midnightTimer);
      window.clearInterval(fallbackInterval);
      window.removeEventListener(SYNC_EVENT, syncFromStorage);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [hasDailyReset, syncFromStorage]);

  const recordTurnUsed = useCallback(() => {
    if (!hasDailyReset) return 0;
    const next = incrementDailyLocationUsedCount(locationId);
    setUsedToday(next);
    return next;
  }, [hasDailyReset, locationId]);

  const resetNow = useCallback(() => {
    if (!hasDailyReset) return;
    resetSingleDailyLocationCount(locationId);
    setUsedToday(0);
  }, [hasDailyReset, locationId]);

  return {
    hasDailyReset,
    usedToday,
    dailyLimit,
    remainingToday: hasDailyReset ? Math.max(1, dailyLimit - (usedToday % dailyLimit)) : Infinity,
    recordTurnUsed,
    resetNow,
  };
}
