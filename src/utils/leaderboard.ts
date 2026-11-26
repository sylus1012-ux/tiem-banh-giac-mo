import type { EntertainmentState } from '../types';

export type LeaderboardCategory = 'farming' | 'quests' | 'interactions' | 'dream';

export interface LeaderboardEntry {
  visitorId: string;
  rank: number;
  name: string;
  score: number;
  emoji: string;
  badge: string;
  updatedAt: number;
  isUser?: boolean;
}

export interface LeaderboardScores {
  farming: number;
  quests: number;
  interactions: number;
  dream: number;
}

const BASELINE_STORAGE_KEY = 'tbgm_lb_wipe_v2_baseline';
const PEAK_STORAGE_KEY = 'tbgm_lb_wipe_v2_peak';
const VISITOR_ID_KEY = 'tbgm_lb_visitor_id';
const VISITOR_NAME_KEY = 'tbgm_lb_visitor_name';

export function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing && existing.trim()) return existing;
    const generated = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(VISITOR_ID_KEY, generated);
    return generated;
  } catch {
    return 'guest-local';
  }
}

export function getSavedVisitorName(isAdmin: boolean): string {
  try {
    const saved = localStorage.getItem(VISITOR_NAME_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // Ignore storage errors
  }
  return isAdmin ? 'Chủ Tiệm Bánh' : 'Khách Ghé Tiệm';
}

export function saveVisitorName(name: string): string {
  const clean = name.trim().slice(0, 40) || 'Khách Ghé Tiệm';
  try {
    localStorage.setItem(VISITOR_NAME_KEY, clean);
  } catch {
    // Ignore storage errors
  }
  return clean;
}

export function computeRawLeaderboardScores(ent: EntertainmentState): LeaderboardScores {
  const db = ent.dreamBalances || {};
  const extraDreamCount = Object.entries(db).reduce((sum, [tier, val]) => {
    if (tier === 'A' || tier === 'S' || tier === 'S+') return sum;
    return sum + (typeof val === 'number' && Number.isFinite(val) ? val : 0);
  }, 0);

  const farming =
    (ent.coins || 0) * 2 +
    (ent.konpeitoS ?? 20) * 20 +
    (ent.konpeitoSPlus ?? 5) * 200 +
    extraDreamCount * 2 +
    (ent.exp || 0) * 2 +
    (ent.farmPlots || []).filter((p) => p.cropId).length * 300 +
    (ent.activityStats?.['trang-trai'] || 0) * 180 +
    (ent.activityStats?.['khu-am-thuc'] || 0) * 120 +
    (ent.activityStats?.['quay-banh'] || 0) * 120 +
    (ent.activityStats?.['tiem-kem'] || 0) * 120;

  const quests =
    (ent.dailyQuests || []).filter((q) => q.claimed).length * 400 +
    (ent.badges || []).length * 300 +
    (ent.checkedDays || []).length * 250 +
    (ent.solvedCases || []).length * 350 +
    (ent.quizSolvedIds || []).length * 200;

  const interactions =
    Object.values(ent.caughtFish || {}).reduce((a, b) => a + b, 0) * 80 +
    (ent.collectedTarot || []).length * 100 +
    Object.keys(ent.exploredForestSpots || {}).length * 140 +
    (ent.watchedMovieIds || []).length * 150 +
    (ent.cleanedSpots || []).length * 90 +
    Object.values(ent.activityStats || {}).reduce((a, b) => a + b, 0) * 50;

  const dream =
    (ent.coins || 0) +
    (ent.konpeitoS ?? 20) * 10 +
    (ent.konpeitoSPlus ?? 5) * 1000 +
    extraDreamCount;

  return { farming, quests, interactions, dream };
}

export function ensureLeaderboardBaseline(ent: EntertainmentState): LeaderboardScores {
  const raw = computeRawLeaderboardScores(ent);
  try {
    const existing = localStorage.getItem(BASELINE_STORAGE_KEY);
    if (existing) {
      const parsed = JSON.parse(existing) as Partial<LeaderboardScores>;
      const needsDreamBackfill = typeof parsed.dream !== 'number';
      if (
        typeof parsed.farming === 'number' &&
        typeof parsed.quests === 'number' &&
        typeof parsed.interactions === 'number'
      ) {
        const resolved: LeaderboardScores = {
          farming: parsed.farming,
          quests: parsed.quests,
          interactions: parsed.interactions,
          dream: typeof parsed.dream === 'number' ? parsed.dream : raw.dream,
        };
        if (needsDreamBackfill) {
          localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(resolved));
        }
        return resolved;
      }
    }
    localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(raw));
  } catch {
    // Ignore storage errors
  }
  return raw;
}

export function getNewlyEarnedLeaderboardScores(ent: EntertainmentState): LeaderboardScores {
  const raw = computeRawLeaderboardScores(ent);
  const baseline = ensureLeaderboardBaseline(ent);

  let prevPeak: LeaderboardScores = { farming: 0, quests: 0, interactions: 0, dream: 0 };
  try {
    const savedPeak = localStorage.getItem(PEAK_STORAGE_KEY);
    if (savedPeak) {
      const parsed = JSON.parse(savedPeak) as Partial<LeaderboardScores>;
      prevPeak = {
        farming: typeof parsed.farming === 'number' ? parsed.farming : 0,
        quests: typeof parsed.quests === 'number' ? parsed.quests : 0,
        interactions: typeof parsed.interactions === 'number' ? parsed.interactions : 0,
        dream: typeof parsed.dream === 'number' ? parsed.dream : 0,
      };
    }
  } catch {
    // Ignore storage errors
  }

  const currentEarned: LeaderboardScores = {
    farming: Math.max(prevPeak.farming, Math.max(0, raw.farming - baseline.farming)),
    quests: Math.max(prevPeak.quests, Math.max(0, raw.quests - baseline.quests)),
    interactions: Math.max(prevPeak.interactions, Math.max(0, raw.interactions - baseline.interactions)),
    dream: Math.max(prevPeak.dream, Math.max(0, raw.dream - baseline.dream)),
  };

  try {
    localStorage.setItem(PEAK_STORAGE_KEY, JSON.stringify(currentEarned));
  } catch {
    // Ignore storage errors
  }

  return currentEarned;
}

export function resetLeaderboardLocalBaseline(ent: EntertainmentState): void {
  const raw = computeRawLeaderboardScores(ent);
  try {
    localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(raw));
    localStorage.setItem(
      PEAK_STORAGE_KEY,
      JSON.stringify({ farming: 0, quests: 0, interactions: 0, dream: 0 })
    );
  } catch {
    // Ignore storage errors
  }
}
