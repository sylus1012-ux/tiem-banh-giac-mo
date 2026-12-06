import { getLocalDateKey } from '../data/entertainmentData';
import {
  SCARLET_120_MINIGAMES,
  SCARLET_12_ZONES,
  SCARLET_ACHIEVEMENTS,
  SCARLET_DIFFICULTIES,
  SCARLET_GAMES_BY_ID,
  SCARLET_RANK_TIERS,
  SCARLET_SHOP_ITEMS,
  type ScarletDifficulty,
  type ScarletEndingKind,
  type ScarletRankTier,
  type ScarletZoneId,
} from '../data/scarletKingdomZonesData';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from './appSync';
import { recordHorrorBadgeProgress } from './horrorBadgesVault';
import {
  consumeActiveMinigameBoosters,
  grantMinigameEconomyRewards,
  type MinigameEconomyRewardSummary,
} from './scarletEconomyStore';

export const SCARLET_KINGDOM_STORAGE_KEY = 'tbgm_scarlet_kingdom_v1';
export const SCARLET_KINGDOM_EVENT = 'tbgm-scarlet-kingdom-updated';

export const MAX_SCARLET_ENERGY = 30;
export const ENERGY_REGEN_INTERVAL_MS = 2 * 60 * 1000; // +1 Energy every 2 minutes

export interface ScarletDailyQuestItem {
  id: string;
  title: string;
  metric: 'playsToday' | 'puzzlesToday' | 'trueEndingsToday' | 'chatTurnsToday' | 'hardPlusToday';
  target: number;
  progress: number;
  rewardCoins: number;
  rewardExp: number;
  rewardShards: number;
  claimed: boolean;
}

export interface ScarletWeeklyChallengeState {
  weekKey: string;
  focusZoneId: ScarletZoneId;
  title: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardExp: number;
  rewardShards: number;
  claimed: boolean;
}

export interface ScarletSavedRun {
  gameId: string;
  difficulty: ScarletDifficulty;
  stage: number;
  sanity: number;
  hintsLeft: number;
  collectedClueIds: string[];
  notes: string[];
  chatLog: Array<{ sender: 'player' | 'entity'; text: string }>;
  payload: Record<string, unknown>;
  savedAt: number;
}

export interface ScarletHistoryEntry {
  id: string;
  gameId: string;
  titleVi: string;
  emoji: string;
  difficulty: ScarletDifficulty;
  ending: ScarletEndingKind;
  coinsEarned: number;
  expEarned: number;
  playedAt: number;
}

export interface ScarletKingdomState {
  horrorCoins: number;
  soulShards: number;
  exp: number;
  level: number;
  rankScore: number;
  energy: number;
  lastEnergyRegenAt: number;
  equippedFrameId: string | null;
  equippedTitleId: string | null;
  equippedThemeId: string;
  equippedEffectId: string | null;
  pinnedBadgeIds: string[];
  ownedShopItemIds: string[];
  completedGameIds: string[];
  endingsByGameId: Record<string, ScarletEndingKind[]>;
  bestDifficultyByGameId: Record<string, ScarletDifficulty>;
  unlockedBadgeIds: string[];
  claimedAchievementIds: string[];
  savedRunsByGameId: Record<string, ScarletSavedRun>;
  recentHistory: ScarletHistoryEntry[];
  dailyDateKey: string;
  dailyQuests: ScarletDailyQuestItem[];
  weeklyChallenge: ScarletWeeklyChallengeState;
  stats: {
    totalPlays: number;
    nightmareWins: number;
    chatTurnsCount: number;
  };
  updatedAt: number;
}

export function getScarletExpForNextLevel(level: number): number {
  return Math.round(180 + level * 75 + Math.pow(level, 1.35) * 18);
}

export function getCurrentWeekKey(d = new Date()): string {
  const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function createDailyQuestsForToday(): ScarletDailyQuestItem[] {
  return [
    {
      id: 'dq-play-2',
      title: 'Hoàn thành 2 minigame bất kỳ tại Scarlet Kingdom',
      metric: 'playsToday',
      target: 2,
      progress: 0,
      rewardCoins: 180,
      rewardExp: 140,
      rewardShards: 2,
      claimed: false,
    },
    {
      id: 'dq-puzzle-1',
      title: 'Giải mã 1 thử thách thuộc Khu Giải Đố Hắc Ám hoặc Quiz',
      metric: 'puzzlesToday',
      target: 1,
      progress: 0,
      rewardCoins: 160,
      rewardExp: 120,
      rewardShards: 2,
      claimed: false,
    },
    {
      id: 'dq-chat-3',
      title: 'Thực hiện 3 lượt đối thoại cùng nhân vật / thực thể AI',
      metric: 'chatTurnsToday',
      target: 3,
      progress: 0,
      rewardCoins: 150,
      rewardExp: 110,
      rewardShards: 2,
      claimed: false,
    },
    {
      id: 'dq-true-1',
      title: 'Khám phá 1 Secret Ending hoặc True Ending hôm nay',
      metric: 'trueEndingsToday',
      target: 1,
      progress: 0,
      rewardCoins: 240,
      rewardExp: 180,
      rewardShards: 3,
      claimed: false,
    },
    {
      id: 'dq-hard-1',
      title: 'Chiến thắng 1 màn chơi ở độ khó Hard hoặc Nightmare',
      metric: 'hardPlusToday',
      target: 1,
      progress: 0,
      rewardCoins: 280,
      rewardExp: 210,
      rewardShards: 4,
      claimed: false,
    },
  ];
}

function createWeeklyChallenge(weekKey: string): ScarletWeeklyChallengeState {
  const weekNum = Number(weekKey.split('-W')[1] || 1) || 1;
  const zone = SCARLET_12_ZONES[(weekNum - 1) % SCARLET_12_ZONES.length];
  return {
    weekKey,
    focusZoneId: zone.id,
    title: `Tuần Lễ ${zone.emoji} ${zone.titleVi}: Hoàn thành 5 minigame tại Khu ${zone.roman}`,
    target: 5,
    progress: 0,
    rewardCoins: 750,
    rewardExp: 550,
    rewardShards: 10,
    claimed: false,
  };
}

export function createInitialScarletKingdomState(now = Date.now()): ScarletKingdomState {
  const todayKey = getLocalDateKey(new Date(now));
  const weekKey = getCurrentWeekKey(new Date(now));
  return {
    horrorCoins: 350,
    soulShards: 5,
    exp: 0,
    level: 1,
    rankScore: 0,
    energy: MAX_SCARLET_ENERGY,
    lastEnergyRegenAt: now,
    equippedFrameId: null,
    equippedTitleId: null,
    equippedThemeId: 'sk-theme-obsidian',
    equippedEffectId: null,
    pinnedBadgeIds: [],
    ownedShopItemIds: ['sk-theme-obsidian'],
    completedGameIds: [],
    endingsByGameId: {},
    bestDifficultyByGameId: {},
    unlockedBadgeIds: [],
    claimedAchievementIds: [],
    savedRunsByGameId: {},
    recentHistory: [],
    dailyDateKey: todayKey,
    dailyQuests: createDailyQuestsForToday(),
    weeklyChallenge: createWeeklyChallenge(weekKey),
    stats: {
      totalPlays: 0,
      nightmareWins: 0,
      chatTurnsCount: 0,
    },
    updatedAt: 0,
  };
}

export function applyEnergyAndDailyRefresh(state: ScarletKingdomState, now = Date.now()): ScarletKingdomState {
  let energy = Math.max(0, Math.min(MAX_SCARLET_ENERGY, state.energy));
  let lastEnergyRegenAt = state.lastEnergyRegenAt || now;
  if (energy < MAX_SCARLET_ENERGY && now > lastEnergyRegenAt) {
    const gained = Math.floor((now - lastEnergyRegenAt) / ENERGY_REGEN_INTERVAL_MS);
    if (gained > 0) {
      energy = Math.min(MAX_SCARLET_ENERGY, energy + gained);
      lastEnergyRegenAt =
        energy >= MAX_SCARLET_ENERGY ? now : lastEnergyRegenAt + gained * ENERGY_REGEN_INTERVAL_MS;
    }
  } else if (energy >= MAX_SCARLET_ENERGY) {
    lastEnergyRegenAt = now;
  }

  const todayKey = getLocalDateKey(new Date(now));
  const weekKey = getCurrentWeekKey(new Date(now));
  const dailyQuests =
    state.dailyDateKey === todayKey && Array.isArray(state.dailyQuests) && state.dailyQuests.length > 0
      ? state.dailyQuests
      : createDailyQuestsForToday();

  const weeklyChallenge =
    state.weeklyChallenge && state.weeklyChallenge.weekKey === weekKey
      ? state.weeklyChallenge
      : createWeeklyChallenge(weekKey);

  return {
    ...state,
    energy,
    lastEnergyRegenAt,
    dailyDateKey: todayKey,
    dailyQuests,
    weeklyChallenge,
  };
}

export function sanitizeScarletKingdomState(raw: unknown): ScarletKingdomState {
  const now = Date.now();
  const def = createInitialScarletKingdomState(now);
  if (!raw || typeof raw !== 'object') return def;
  const r = raw as Partial<ScarletKingdomState>;

  const endingsClean: Record<string, ScarletEndingKind[]> = {};
  if (r.endingsByGameId && typeof r.endingsByGameId === 'object') {
    for (const [k, list] of Object.entries(r.endingsByGameId)) {
      if (Array.isArray(list)) {
        endingsClean[k] = Array.from(
          new Set(list.filter((e): e is ScarletEndingKind => e === 'normal' || e === 'secret' || e === 'true'))
        );
      }
    }
  }

  const savedRunsClean: Record<string, ScarletSavedRun> = {};
  if (r.savedRunsByGameId && typeof r.savedRunsByGameId === 'object') {
    for (const [k, run] of Object.entries(r.savedRunsByGameId)) {
      if (run && typeof run === 'object' && typeof run.gameId === 'string') {
        savedRunsClean[k] = run as ScarletSavedRun;
      }
    }
  }

  const merged: ScarletKingdomState = {
    ...def,
    ...r,
    horrorCoins: Math.max(0, Number(r.horrorCoins) ?? def.horrorCoins),
    soulShards: Math.max(0, Number(r.soulShards) ?? def.soulShards),
    exp: Math.max(0, Number(r.exp) || 0),
    level: Math.max(1, Number(r.level) || 1),
    rankScore: Math.max(0, Number(r.rankScore) || 0),
    energy: Math.max(0, Math.min(MAX_SCARLET_ENERGY, Number(r.energy) ?? MAX_SCARLET_ENERGY)),
    lastEnergyRegenAt: Number(r.lastEnergyRegenAt) || now,
    equippedThemeId: typeof r.equippedThemeId === 'string' ? r.equippedThemeId : 'sk-theme-obsidian',
    pinnedBadgeIds: Array.isArray(r.pinnedBadgeIds) ? r.pinnedBadgeIds.slice(0, 3) : [],
    ownedShopItemIds: Array.from(
      new Set(['sk-theme-obsidian', ...(Array.isArray(r.ownedShopItemIds) ? r.ownedShopItemIds : [])])
    ),
    completedGameIds: Array.isArray(r.completedGameIds) ? Array.from(new Set(r.completedGameIds)) : [],
    endingsByGameId: endingsClean,
    bestDifficultyByGameId: (r.bestDifficultyByGameId && typeof r.bestDifficultyByGameId === 'object'
      ? r.bestDifficultyByGameId
      : {}) as Record<string, ScarletDifficulty>,
    unlockedBadgeIds: Array.isArray(r.unlockedBadgeIds) ? Array.from(new Set(r.unlockedBadgeIds)) : [],
    claimedAchievementIds: Array.isArray(r.claimedAchievementIds) ? Array.from(new Set(r.claimedAchievementIds)) : [],
    savedRunsByGameId: savedRunsClean,
    recentHistory: Array.isArray(r.recentHistory) ? r.recentHistory.slice(0, 30) : [],
    stats: {
      totalPlays: Math.max(0, Number(r.stats?.totalPlays) || 0),
      nightmareWins: Math.max(0, Number(r.stats?.nightmareWins) || 0),
      chatTurnsCount: Math.max(0, Number(r.stats?.chatTurnsCount) || 0),
    },
    updatedAt: typeof r.updatedAt === 'number' && Number.isFinite(r.updatedAt) ? r.updatedAt : 0,
  };

  return applyEnergyAndDailyRefresh(merged, now);
}

export function readScarletKingdomState(): ScarletKingdomState {
  try {
    const raw = window.localStorage.getItem(SCARLET_KINGDOM_STORAGE_KEY);
    if (!raw) return createInitialScarletKingdomState();
    return sanitizeScarletKingdomState(JSON.parse(raw));
  } catch {
    return createInitialScarletKingdomState();
  }
}

export function writeScarletKingdomState(
  updater: ScarletKingdomState | ((prev: ScarletKingdomState) => ScarletKingdomState),
  notifySync = true
): ScarletKingdomState {
  const prev = readScarletKingdomState();
  const rawNext = typeof updater === 'function' ? updater(prev) : updater;
  const clean = sanitizeScarletKingdomState({
    ...rawNext,
    updatedAt: Date.now(),
  });
  try {
    window.localStorage.setItem(SCARLET_KINGDOM_STORAGE_KEY, JSON.stringify(clean));
    window.dispatchEvent(new CustomEvent(SCARLET_KINGDOM_EVENT, { detail: clean }));
    if (notifySync) {
      notifyLocalModuleMutated(SCARLET_KINGDOM_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function isScarletKingdomSyncEvent(ev: Event): boolean {
  if (ev.type === SCARLET_KINGDOM_EVENT) return true;
  if (ev.type === LOCAL_MODULES_SYNCED_EVENT) {
    const key = (ev as CustomEvent<{ key?: string }>).detail?.key;
    return !key || key === SCARLET_KINGDOM_STORAGE_KEY;
  }
  return false;
}

export function applyExpAndLevel(level: number, exp: number, gainedExp: number): { level: number; exp: number } {
  let curLvl = Math.max(1, level);
  let curExp = Math.max(0, exp + Math.max(0, gainedExp));
  while (curExp >= getScarletExpForNextLevel(curLvl) && curLvl < 999) {
    curExp -= getScarletExpForNextLevel(curLvl);
    curLvl += 1;
  }
  return { level: curLvl, exp: curExp };
}

export function getScarletRankTier(rankScore: number): ScarletRankTier {
  let best = SCARLET_RANK_TIERS[0];
  for (const tier of SCARLET_RANK_TIERS) {
    if (rankScore >= tier.minScore) best = tier;
  }
  return best;
}

export function getAchievementMetricValue(
  state: ScarletKingdomState,
  metric: (typeof SCARLET_ACHIEVEMENTS)[number]['metric']
): number {
  if (metric === 'completedCount') return state.completedGameIds.length;
  if (metric === 'badgesCount') return state.unlockedBadgeIds.length;
  if (metric === 'nightmareWins') return state.stats.nightmareWins;
  if (metric === 'chatTurnsCount') return state.stats.chatTurnsCount;
  if (metric === 'puzzleSolvedCount') {
    return state.completedGameIds.filter((id) => SCARLET_GAMES_BY_ID.get(id)?.zoneId === 'dark-puzzle').length;
  }
  if (metric === 'ghostSolvedCount') {
    return state.completedGameIds.filter((id) => SCARLET_GAMES_BY_ID.get(id)?.zoneId === 'ghost-hunting').length;
  }
  if (metric === 'trueEndingsCount') {
    return Object.values(state.endingsByGameId).filter((arr) => arr.includes('true')).length;
  }
  if (metric === 'secretEndingsCount') {
    return Object.values(state.endingsByGameId).filter((arr) => arr.includes('secret')).length;
  }
  return 0;
}

const DIFFICULTY_RANK: Record<ScarletDifficulty, number> = {
  easy: 1,
  normal: 2,
  hard: 3,
  nightmare: 4,
};

export function consumeScarletEnergyForGame(gameId: string): { ok: boolean; state: ScarletKingdomState; cost: number } {
  const game = SCARLET_GAMES_BY_ID.get(gameId);
  const zone = game ? SCARLET_12_ZONES.find((z) => z.id === game.zoneId) : undefined;
  const cost = zone?.energyCost ?? 2;
  const current = readScarletKingdomState();
  if (cost <= 0) {
    return { ok: true, state: current, cost: 0 };
  }
  if (current.energy < cost) {
    return { ok: false, state: current, cost };
  }
  const next = writeScarletKingdomState((prev) => ({
    ...prev,
    energy: Math.max(0, prev.energy - cost),
    lastEnergyRegenAt: prev.energy >= MAX_SCARLET_ENERGY ? Date.now() : prev.lastEnergyRegenAt,
  }));
  return { ok: true, state: next, cost };
}

export function saveScarletMidGameProgress(run: ScarletSavedRun): ScarletKingdomState {
  return writeScarletKingdomState((prev) => ({
    ...prev,
    savedRunsByGameId: {
      ...prev.savedRunsByGameId,
      [run.gameId]: { ...run, savedAt: Date.now() },
    },
  }));
}

export function clearScarletSavedProgress(gameId: string): ScarletKingdomState {
  return writeScarletKingdomState((prev) => {
    if (!prev.savedRunsByGameId[gameId]) return prev;
    const copy = { ...prev.savedRunsByGameId };
    delete copy[gameId];
    return { ...prev, savedRunsByGameId: copy };
  });
}

export function recordScarletChatTurn(): ScarletKingdomState {
  return writeScarletKingdomState((prev) => ({
    ...prev,
    stats: {
      ...prev.stats,
      chatTurnsCount: prev.stats.chatTurnsCount + 1,
    },
    dailyQuests: prev.dailyQuests.map((q) =>
      q.metric === 'chatTurnsToday' ? { ...q, progress: Math.min(q.target, q.progress + 1) } : q
    ),
  }));
}

export interface ScarletCompletionResult {
  nextState: ScarletKingdomState;
  coinsEarned: number;
  expEarned: number;
  shardsEarned: number;
  rankScoreEarned: number;
  newlyUnlockedBadges: string[];
  economyRewards?: MinigameEconomyRewardSummary;
}

export function completeScarletMinigame(opts: {
  gameId: string;
  difficulty: ScarletDifficulty;
  ending: ScarletEndingKind;
  bonusMultiplier?: number;
  sanity?: number;
  hintsLeft?: number;
  maxHints?: number;
}): ScarletCompletionResult {
  const game = SCARLET_GAMES_BY_ID.get(opts.gameId);
  if (!game) {
    return {
      nextState: readScarletKingdomState(),
      coinsEarned: 0,
      expEarned: 0,
      shardsEarned: 0,
      rankScoreEarned: 0,
      newlyUnlockedBadges: [],
    };
  }

  const appliedBoosters = consumeActiveMinigameBoosters();
  const diffMeta = SCARLET_DIFFICULTIES[opts.difficulty];
  const endingBonus = opts.ending === 'true' ? 1.45 : opts.ending === 'secret' ? 1.25 : 1.0;
  const totalMult = diffMeta.multiplier * endingBonus * (opts.bonusMultiplier ?? 1);
  const coinsEarned = Math.round(game.rewardCoins * totalMult * (1 + appliedBoosters.coinPct / 100));
  const expEarned = Math.round(game.rewardExp * totalMult * (1 + appliedBoosters.expPct / 100));
  const shardsEarned = game.rewardShards + (opts.ending !== 'normal' ? 2 : 0) + (opts.difficulty === 'nightmare' ? 2 : 0);
  const rankScoreEarned = Math.round(110 * totalMult * (1 + appliedBoosters.scorePct / 100));

  let newlyUnlockedBadges: string[] = [];
  let levelBefore = 1;
  let levelAfter = 1;

  const nextState = writeScarletKingdomState((prev) => {
    levelBefore = prev.level;
    const isFirstClear = !prev.completedGameIds.includes(game.id);
    const nextCompleted = isFirstClear ? [...prev.completedGameIds, game.id] : prev.completedGameIds;

    const prevEndings = prev.endingsByGameId[game.id] || [];
    const nextEndingsForGame = prevEndings.includes(opts.ending)
      ? prevEndings
      : [...prevEndings, opts.ending];
    const nextEndingsMap = { ...prev.endingsByGameId, [game.id]: nextEndingsForGame };

    const prevBestDiff = prev.bestDifficultyByGameId[game.id];
    const nextBestDiff =
      !prevBestDiff || DIFFICULTY_RANK[opts.difficulty] > DIFFICULTY_RANK[prevBestDiff]
        ? opts.difficulty
        : prevBestDiff;

    const badgeSet = new Set(prev.unlockedBadgeIds);
    const added: string[] = [];
    const tryAddBadge = (bId: string) => {
      if (!badgeSet.has(bId)) {
        badgeSet.add(bId);
        added.push(bId);
      }
    };

    // Unique badge for this minigame
    tryAddBadge(game.badgeId);

    // Check zone mastery badge
    const zoneGames = SCARLET_120_MINIGAMES.filter((g) => g.zoneId === game.zoneId);
    const zoneDef = SCARLET_12_ZONES.find((z) => z.id === game.zoneId);
    if (zoneDef && zoneGames.every((zg) => nextCompleted.includes(zg.id))) {
      tryAddBadge(zoneDef.masteryBadgeId);
    }

    // Secret badges
    const trueCount = Object.values(nextEndingsMap).filter((arr) => arr.includes('true')).length;
    if (trueCount >= 3) tryAddBadge('sk-secret-true-ending');
    if (opts.difficulty === 'nightmare') tryAddBadge('sk-secret-nightmare-clear');
    if (game.number === 120 && opts.ending === 'true') tryAddBadge('sk-secret-sovereign-crown');

    newlyUnlockedBadges = added;

    const { level, exp } = applyExpAndLevel(prev.level, prev.exp, expEarned);
    levelAfter = level;

    const savedRunsCopy = { ...prev.savedRunsByGameId };
    delete savedRunsCopy[game.id];

    const isPuzzleOrQuiz = game.zoneId === 'dark-puzzle' || game.zoneId === 'horror-quiz';
    const isHardPlus = opts.difficulty === 'hard' || opts.difficulty === 'nightmare';
    const isSecretOrTrue = opts.ending === 'secret' || opts.ending === 'true';

    const nextDailyQuests = prev.dailyQuests.map((q) => {
      let inc = 0;
      if (q.metric === 'playsToday') inc = 1;
      else if (q.metric === 'puzzlesToday' && isPuzzleOrQuiz) inc = 1;
      else if (q.metric === 'trueEndingsToday' && isSecretOrTrue) inc = 1;
      else if (q.metric === 'hardPlusToday' && isHardPlus) inc = 1;
      return inc > 0 ? { ...q, progress: Math.min(q.target, q.progress + inc) } : q;
    });

    const nextWeekly =
      prev.weeklyChallenge.focusZoneId === game.zoneId
        ? {
            ...prev.weeklyChallenge,
            progress: Math.min(prev.weeklyChallenge.target, prev.weeklyChallenge.progress + 1),
          }
        : prev.weeklyChallenge;

    const historyEntry: ScarletHistoryEntry = {
      id: `sk-hist-${Date.now()}-${game.code}`,
      gameId: game.id,
      titleVi: game.titleVi,
      emoji: game.emoji,
      difficulty: opts.difficulty,
      ending: opts.ending,
      coinsEarned,
      expEarned,
      playedAt: Date.now(),
    };

    return {
      ...prev,
      horrorCoins: prev.horrorCoins + coinsEarned + (isFirstClear ? 40 : 0),
      soulShards: prev.soulShards + shardsEarned,
      level,
      exp,
      rankScore: prev.rankScore + rankScoreEarned,
      completedGameIds: nextCompleted,
      endingsByGameId: nextEndingsMap,
      bestDifficultyByGameId: { ...prev.bestDifficultyByGameId, [game.id]: nextBestDiff },
      unlockedBadgeIds: Array.from(badgeSet),
      savedRunsByGameId: savedRunsCopy,
      recentHistory: [historyEntry, ...prev.recentHistory].slice(0, 30),
      dailyQuests: nextDailyQuests,
      weeklyChallenge: nextWeekly,
      stats: {
        ...prev.stats,
        totalPlays: prev.stats.totalPlays + 1,
        nightmareWins: prev.stats.nightmareWins + (opts.difficulty === 'nightmare' ? 1 : 0),
      },
    };
  });

  // Trigger unified Reward System + Infinite Inventory drops
  const economyRewards = grantMinigameEconomyRewards({
    gameId: game.id,
    gameTitle: game.titleVi,
    zoneId: game.zoneId,
    difficulty: opts.difficulty,
    ending: opts.ending,
    sanity: opts.sanity,
    hintsLeft: opts.hintsLeft,
    maxHints: opts.maxHints,
    levelBefore,
    levelAfter,
    appliedBoosters,
  });

  // Sync milestone progress into Góc Kinh Dị Badge Vault
  recordHorrorBadgeProgress({
    minigamesWon: 1,
    totalSolvedCases: 1,
  });

  return {
    nextState: readScarletKingdomState(),
    coinsEarned: coinsEarned + economyRewards.bonusCoins,
    expEarned,
    shardsEarned: shardsEarned + economyRewards.bonusGems,
    rankScoreEarned,
    newlyUnlockedBadges,
    economyRewards,
  };
}

export function claimScarletDailyQuest(questId: string): { ok: boolean; state: ScarletKingdomState } {
  let claimedNow = false;
  const next = writeScarletKingdomState((prev) => {
    const target = prev.dailyQuests.find((q) => q.id === questId);
    if (!target || target.claimed || target.progress < target.target) return prev;
    claimedNow = true;
    const { level, exp } = applyExpAndLevel(prev.level, prev.exp, target.rewardExp);
    return {
      ...prev,
      horrorCoins: prev.horrorCoins + target.rewardCoins,
      soulShards: prev.soulShards + target.rewardShards,
      rankScore: prev.rankScore + 80,
      level,
      exp,
      dailyQuests: prev.dailyQuests.map((q) => (q.id === questId ? { ...q, claimed: true } : q)),
    };
  });
  return { ok: claimedNow, state: next };
}

export function claimScarletWeeklyChallenge(): { ok: boolean; state: ScarletKingdomState } {
  let claimedNow = false;
  const next = writeScarletKingdomState((prev) => {
    const w = prev.weeklyChallenge;
    if (w.claimed || w.progress < w.target) return prev;
    claimedNow = true;
    const { level, exp } = applyExpAndLevel(prev.level, prev.exp, w.rewardExp);
    return {
      ...prev,
      horrorCoins: prev.horrorCoins + w.rewardCoins,
      soulShards: prev.soulShards + w.rewardShards,
      rankScore: prev.rankScore + 350,
      level,
      exp,
      weeklyChallenge: { ...w, claimed: true },
    };
  });
  return { ok: claimedNow, state: next };
}

export function claimScarletAchievement(achId: string): { ok: boolean; state: ScarletKingdomState } {
  const ach = SCARLET_ACHIEVEMENTS.find((a) => a.id === achId);
  if (!ach) return { ok: false, state: readScarletKingdomState() };
  let claimedNow = false;
  const next = writeScarletKingdomState((prev) => {
    if (prev.claimedAchievementIds.includes(achId)) return prev;
    if (getAchievementMetricValue(prev, ach.metric) < ach.target) return prev;
    claimedNow = true;
    const { level, exp } = applyExpAndLevel(prev.level, prev.exp, ach.rewardExp);
    return {
      ...prev,
      horrorCoins: prev.horrorCoins + ach.rewardCoins,
      soulShards: prev.soulShards + ach.rewardShards,
      rankScore: prev.rankScore + 200,
      level,
      exp,
      claimedAchievementIds: [...prev.claimedAchievementIds, achId],
    };
  });
  return { ok: claimedNow, state: next };
}

export function buyOrEquipScarletShopItem(itemId: string): {
  ok: boolean;
  reason?: string;
  action: 'bought' | 'equipped' | 'unequipped' | 'used-tonic' | 'error';
  state: ScarletKingdomState;
} {
  const item = SCARLET_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) {
    return { ok: false, action: 'error', reason: 'Không tìm thấy vật phẩm.', state: readScarletKingdomState() };
  }

  const current = readScarletKingdomState();
  const isOwned = current.ownedShopItemIds.includes(item.id);

  // Consumable Energy Tonics
  if (item.category === 'tonic') {
    if (current.horrorCoins < item.priceCoins) {
      return {
        ok: false,
        action: 'error',
        reason: `Cần ${item.priceCoins} Horror Coins!`,
        state: current,
      };
    }
    const refill = item.id === 'sk-tonic-full-elixir' ? MAX_SCARLET_ENERGY : current.energy + 10;
    const next = writeScarletKingdomState((prev) => ({
      ...prev,
      horrorCoins: prev.horrorCoins - item.priceCoins,
      energy: Math.min(MAX_SCARLET_ENERGY, refill),
      lastEnergyRegenAt: Date.now(),
    }));
    return { ok: true, action: 'used-tonic', state: next };
  }

  if (isOwned) {
    const next = writeScarletKingdomState((prev) => {
      if (item.category === 'frame') {
        const toggle = prev.equippedFrameId === item.id ? null : item.id;
        return { ...prev, equippedFrameId: toggle };
      }
      if (item.category === 'title') {
        const toggle = prev.equippedTitleId === item.id ? null : item.id;
        return { ...prev, equippedTitleId: toggle };
      }
      if (item.category === 'theme') {
        return { ...prev, equippedThemeId: item.id };
      }
      if (item.category === 'effect') {
        const toggle = prev.equippedEffectId === item.id ? null : item.id;
        return { ...prev, equippedEffectId: toggle };
      }
      return prev;
    });
    const wasEquipped =
      (item.category === 'frame' && current.equippedFrameId === item.id) ||
      (item.category === 'title' && current.equippedTitleId === item.id) ||
      (item.category === 'effect' && current.equippedEffectId === item.id);
    return { ok: true, action: wasEquipped ? 'unequipped' : 'equipped', state: next };
  }

  if (current.horrorCoins < item.priceCoins) {
    return {
      ok: false,
      action: 'error',
      reason: `Chưa đủ Horror Coins (cần ${item.priceCoins})!`,
      state: current,
    };
  }
  if (item.priceShards && current.soulShards < item.priceShards) {
    return {
      ok: false,
      action: 'error',
      reason: `Chưa đủ Mảnh Linh Hồn (cần ${item.priceShards})!`,
      state: current,
    };
  }

  const next = writeScarletKingdomState((prev) => ({
    ...prev,
    horrorCoins: prev.horrorCoins - item.priceCoins,
    soulShards: prev.soulShards - (item.priceShards || 0),
    ownedShopItemIds: [...prev.ownedShopItemIds, item.id],
    equippedFrameId: item.category === 'frame' ? item.id : prev.equippedFrameId,
    equippedTitleId: item.category === 'title' ? item.id : prev.equippedTitleId,
    equippedThemeId: item.category === 'theme' ? item.id : prev.equippedThemeId,
    equippedEffectId: item.category === 'effect' ? item.id : prev.equippedEffectId,
  }));

  return { ok: true, action: 'bought', state: next };
}

export function togglePinScarletBadge(badgeId: string): ScarletKingdomState {
  return writeScarletKingdomState((prev) => {
    if (!prev.unlockedBadgeIds.includes(badgeId)) return prev;
    const exists = prev.pinnedBadgeIds.includes(badgeId);
    const nextPinned = exists
      ? prev.pinnedBadgeIds.filter((id) => id !== badgeId)
      : [badgeId, ...prev.pinnedBadgeIds].slice(0, 3);
    return { ...prev, pinnedBadgeIds: nextPinned };
  });
}
