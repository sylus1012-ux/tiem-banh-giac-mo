import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../utils/appSync';

export const CHRISTMAS_EVENT_STORAGE_KEY = 'tbgm_christmas_event_v1';
export const CHRISTMAS_EVENT_UPDATED_EVENT = 'tbgm-christmas-event-updated';

export interface ChristmasEventProgressState {
  eventPoints: number;
  snowflakes: number;
  checkedInDays: string[];
  claimedStageIds: string[];
  claimedQuestIds: string[];
  claimedShopIds: string[];
  snowballBestScore: number;
  snowballGamesPlayed: number;
  snowballTotalHits: number;
  gingerbreadBestScore: number;
  gingerbreadOrdersServed: number;
  giftSorterBestScore: number;
  giftSorterSorted: number;
  memoryBestMoves: number; // 0 = not won yet
  memoryGamesWon: number;
  updatedAt: number;
}

export function createDefaultChristmasEventState(): ChristmasEventProgressState {
  return {
    eventPoints: 0,
    snowflakes: 0,
    checkedInDays: [],
    claimedStageIds: [],
    claimedQuestIds: [],
    claimedShopIds: [],
    snowballBestScore: 0,
    snowballGamesPlayed: 0,
    snowballTotalHits: 0,
    gingerbreadBestScore: 0,
    gingerbreadOrdersServed: 0,
    giftSorterBestScore: 0,
    giftSorterSorted: 0,
    memoryBestMoves: 0,
    memoryGamesWon: 0,
    updatedAt: 0,
  };
}

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  const out = new Set<string>();
  for (const item of val) {
    if (typeof item === 'string' && item.trim()) out.add(item.trim().slice(0, 80));
  }
  return Array.from(out);
}

function clampInt(val: unknown, max = 999_999_999): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(max, Math.floor(num));
}

export function normalizeChristmasEventState(raw: unknown): ChristmasEventProgressState {
  const base = createDefaultChristmasEventState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const src = raw as Partial<ChristmasEventProgressState>;
  return {
    eventPoints: clampInt(src.eventPoints),
    snowflakes: clampInt(src.snowflakes),
    checkedInDays: sanitizeStringArray(src.checkedInDays),
    claimedStageIds: sanitizeStringArray(src.claimedStageIds),
    claimedQuestIds: sanitizeStringArray(src.claimedQuestIds),
    claimedShopIds: sanitizeStringArray(src.claimedShopIds),
    snowballBestScore: clampInt(src.snowballBestScore),
    snowballGamesPlayed: clampInt(src.snowballGamesPlayed),
    snowballTotalHits: clampInt(src.snowballTotalHits),
    gingerbreadBestScore: clampInt(src.gingerbreadBestScore),
    gingerbreadOrdersServed: clampInt(src.gingerbreadOrdersServed),
    giftSorterBestScore: clampInt(src.giftSorterBestScore),
    giftSorterSorted: clampInt(src.giftSorterSorted),
    memoryBestMoves: clampInt(src.memoryBestMoves, 9999),
    memoryGamesWon: clampInt(src.memoryGamesWon),
    updatedAt: clampInt(src.updatedAt, Number.MAX_SAFE_INTEGER),
  };
}

export function loadChristmasEventState(): ChristmasEventProgressState {
  try {
    const raw = window.localStorage.getItem(CHRISTMAS_EVENT_STORAGE_KEY);
    if (!raw) return createDefaultChristmasEventState();
    return normalizeChristmasEventState(JSON.parse(raw));
  } catch {
    return createDefaultChristmasEventState();
  }
}

export function saveChristmasEventState(
  nextOrUpdater:
    | ChristmasEventProgressState
    | ((prev: ChristmasEventProgressState) => ChristmasEventProgressState)
): ChristmasEventProgressState {
  const current = loadChristmasEventState();
  const next = normalizeChristmasEventState(
    typeof nextOrUpdater === 'function' ? nextOrUpdater(current) : nextOrUpdater
  );
  next.updatedAt = Date.now();
  try {
    window.localStorage.setItem(CHRISTMAS_EVENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota restrictions
  }
  notifyLocalModuleMutated(CHRISTMAS_EVENT_STORAGE_KEY);
  try {
    window.dispatchEvent(new CustomEvent(CHRISTMAS_EVENT_UPDATED_EVENT, { detail: next }));
  } catch {
    // Ignore event dispatch issues
  }
  return next;
}

export function subscribeChristmasEventState(
  cb: (state: ChristmasEventProgressState) => void
): () => void {
  const refresh = () => cb(loadChristmasEventState());
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === CHRISTMAS_EVENT_STORAGE_KEY) {
      refresh();
    }
  };
  window.addEventListener(CHRISTMAS_EVENT_UPDATED_EVENT, refresh);
  window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, refresh);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHRISTMAS_EVENT_UPDATED_EVENT, refresh);
    window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, refresh);
    window.removeEventListener('storage', onStorage);
  };
}

export function recordSnowballRun(params: {
  score: number;
  hits: number;
  bestCombo: number;
}): {
  state: ChristmasEventProgressState;
  pointsEarned: number;
  snowflakesEarned: number;
} {
  const score = Math.max(0, Math.floor(params.score));
  const hits = Math.max(0, Math.floor(params.hits));
  const bestCombo = Math.max(0, Math.floor(params.bestCombo));
  const pointsEarned = Math.max(25, Math.min(450, Math.round(score / 8) + hits * 4 + bestCombo * 5));
  const snowflakesEarned = Math.max(12, Math.min(140, Math.round(score / 22) + bestCombo * 2));

  const next = saveChristmasEventState((prev) => ({
    ...prev,
    eventPoints: prev.eventPoints + pointsEarned,
    snowflakes: prev.snowflakes + snowflakesEarned,
    snowballBestScore: Math.max(prev.snowballBestScore, score),
    snowballGamesPlayed: prev.snowballGamesPlayed + 1,
    snowballTotalHits: prev.snowballTotalHits + hits,
  }));

  return { state: next, pointsEarned, snowflakesEarned };
}

export function recordGingerbreadRun(params: {
  score: number;
  ordersServed: number;
}): {
  state: ChristmasEventProgressState;
  pointsEarned: number;
  snowflakesEarned: number;
} {
  const score = Math.max(0, Math.floor(params.score));
  const ordersServed = Math.max(0, Math.floor(params.ordersServed));
  const pointsEarned = Math.max(20, Math.min(360, Math.round(score / 6) + ordersServed * 14));
  const snowflakesEarned = Math.max(10, Math.min(110, Math.round(score / 18) + ordersServed * 5));

  const next = saveChristmasEventState((prev) => ({
    ...prev,
    eventPoints: prev.eventPoints + pointsEarned,
    snowflakes: prev.snowflakes + snowflakesEarned,
    gingerbreadBestScore: Math.max(prev.gingerbreadBestScore, score),
    gingerbreadOrdersServed: prev.gingerbreadOrdersServed + ordersServed,
  }));

  return { state: next, pointsEarned, snowflakesEarned };
}

export function recordGiftSorterRun(params: {
  score: number;
  giftsSorted: number;
}): {
  state: ChristmasEventProgressState;
  pointsEarned: number;
  snowflakesEarned: number;
} {
  const score = Math.max(0, Math.floor(params.score));
  const giftsSorted = Math.max(0, Math.floor(params.giftsSorted));
  const pointsEarned = Math.max(20, Math.min(360, Math.round(score / 7) + giftsSorted * 6));
  const snowflakesEarned = Math.max(10, Math.min(110, Math.round(score / 18) + giftsSorted * 3));

  const next = saveChristmasEventState((prev) => ({
    ...prev,
    eventPoints: prev.eventPoints + pointsEarned,
    snowflakes: prev.snowflakes + snowflakesEarned,
    giftSorterBestScore: Math.max(prev.giftSorterBestScore, score),
    giftSorterSorted: prev.giftSorterSorted + giftsSorted,
  }));

  return { state: next, pointsEarned, snowflakesEarned };
}

export function recordMemoryWinRun(params: {
  moves: number;
  score: number;
}): {
  state: ChristmasEventProgressState;
  pointsEarned: number;
  snowflakesEarned: number;
} {
  const moves = Math.max(8, Math.floor(params.moves));
  const score = Math.max(0, Math.floor(params.score));
  const pointsEarned = Math.max(45, Math.min(320, Math.round(score / 6) + Math.max(0, 28 - moves) * 8));
  const snowflakesEarned = Math.max(18, Math.min(100, Math.round(score / 15) + Math.max(0, 24 - moves) * 3));

  const next = saveChristmasEventState((prev) => ({
    ...prev,
    eventPoints: prev.eventPoints + pointsEarned,
    snowflakes: prev.snowflakes + snowflakesEarned,
    memoryBestMoves: prev.memoryBestMoves > 0 ? Math.min(prev.memoryBestMoves, moves) : moves,
    memoryGamesWon: prev.memoryGamesWon + 1,
  }));

  return { state: next, pointsEarned, snowflakesEarned };
}

export interface ChristmasLeaderboardVisitor {
  visitorId: string;
  role: 'owner' | 'guest';
  name: string;
  avatarEmoji: string;
  avatarUrl: string;
  frameId: string;
  eventPoints: number;
  snowflakes: number;
  snowballBestScore: number;
  gingerbreadBestScore: number;
  giftSorterBestScore: number;
  memoryBestMoves: number;
  minigamesCleared: number;
  updatedAt: number;
}

const XMAS_VISITOR_ID_KEY = 'tbgm_hall_visitor_id_v1';
const DEFAULT_XMAS_AVATAR = '/assets/kuromi-avatar-default.png';

function isImageUrlValid(src?: string | null): boolean {
  if (!src || typeof src !== 'string') return false;
  const trimmed = src.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/assets/')
  );
}

export function getChristmasVisitorId(isAdmin: boolean): string {
  if (isAdmin) return 'owner-bakery';
  if (typeof window !== 'undefined') {
    try {
      const existing = window.localStorage.getItem(XMAS_VISITOR_ID_KEY)?.trim() || '';
      if (/^guest-[a-zA-Z0-9_\-]{4,56}$/.test(existing)) {
        return existing;
      }
      const generated = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`.slice(0, 60);
      window.localStorage.setItem(XMAS_VISITOR_ID_KEY, generated);
      return generated;
    } catch {
      // Ignore storage access restrictions
    }
  }
  return `guest-${Date.now().toString(36)}`;
}

export function resolveLiveUserAvatarUrl(params: {
  isAdmin: boolean;
  settings: { profile?: { avatar?: string } };
  activeUserAccount?: { avatarUrl?: string } | null;
}): string {
  const profileAvatar = params.settings.profile?.avatar;
  const accountAvatar = params.activeUserAccount?.avatarUrl;
  if (params.isAdmin) {
    if (isImageUrlValid(profileAvatar)) return profileAvatar!.trim();
    if (isImageUrlValid(accountAvatar)) return accountAvatar!.trim();
  } else {
    if (isImageUrlValid(accountAvatar)) return accountAvatar!.trim();
    if (isImageUrlValid(profileAvatar)) return profileAvatar!.trim();
  }
  return DEFAULT_XMAS_AVATAR;
}

export function resolveLeaderboardAvatarSrc(
  entryAvatarUrl?: string | null,
  opts?: { isCurrentUser?: boolean; liveAvatarUrl?: string }
): string {
  if (opts?.isCurrentUser && isImageUrlValid(opts.liveAvatarUrl)) {
    return opts.liveAvatarUrl!.trim();
  }
  if (isImageUrlValid(entryAvatarUrl)) {
    return entryAvatarUrl!.trim();
  }
  return DEFAULT_XMAS_AVATAR;
}

export async function fetchChristmasLeaderboard(): Promise<ChristmasLeaderboardVisitor[]> {
  try {
    const res = await fetch('/api/christmas-event/leaderboard', { cache: 'no-store' });
    if (!res.ok) return [];
    const json = (await res.json()) as { entries?: ChristmasLeaderboardVisitor[] };
    return Array.isArray(json.entries) ? json.entries : [];
  } catch {
    return [];
  }
}

export async function syncChristmasLeaderboardRecord(params: {
  isAdmin: boolean;
  entertainment: { equippedAvatarFrameId?: string | null };
  settings: { profile?: { displayName?: string; avatar?: string } };
  activeUserAccount?: { displayName?: string; avatarUrl?: string; frameId?: string } | null;
}): Promise<void> {
  try {
    const xmas = loadChristmasEventState();
    const visitorId = getChristmasVisitorId(params.isAdmin);
    const name =
      (params.isAdmin
        ? params.settings.profile?.displayName || params.activeUserAccount?.displayName || 'Chủ Tiệm Bánh'
        : params.activeUserAccount?.displayName || params.settings.profile?.displayName || 'Khách Giáng Sinh'
      )
        .trim()
        .slice(0, 40) || 'Khách Giáng Sinh';

    const avatarUrl = resolveLiveUserAvatarUrl({
      isAdmin: params.isAdmin,
      settings: params.settings,
      activeUserAccount: params.activeUserAccount,
    });
    const frameId =
      params.entertainment.equippedAvatarFrameId || params.activeUserAccount?.frameId || '';
    const minigamesCleared =
      (xmas.snowballGamesPlayed > 0 ? 1 : 0) +
      (xmas.gingerbreadOrdersServed > 0 ? 1 : 0) +
      (xmas.giftSorterSorted > 0 ? 1 : 0) +
      (xmas.memoryGamesWon > 0 ? 1 : 0);

    await fetch('/api/christmas-event/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId,
        role: params.isAdmin ? 'owner' : 'guest',
        name,
        avatarEmoji: params.isAdmin ? '👑' : '🎅',
        avatarUrl,
        frameId,
        eventPoints: xmas.eventPoints,
        snowflakes: xmas.snowflakes,
        snowballBestScore: xmas.snowballBestScore,
        gingerbreadBestScore: xmas.gingerbreadBestScore,
        giftSorterBestScore: xmas.giftSorterBestScore,
        memoryBestMoves: xmas.memoryBestMoves,
        minigamesCleared,
      }),
    });
  } catch {
    // Ignore transient network errors
  }
}

