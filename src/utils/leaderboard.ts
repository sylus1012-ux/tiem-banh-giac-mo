import type { AppSettings, EntertainmentState } from '../types';
import {
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
} from '../components/KonpeitoIcon';
import { isImageAvatarSrc } from './avatarUpload';

export const HALL_OF_FAME_CATEGORIES = [
  'visits',
  'quests',
  'dream_bank',
  'avatar_frames',
  'pokemon',
  'spirits',
  'farm',
  'fishing',
] as const;

export type LeaderboardCategory = (typeof HALL_OF_FAME_CATEGORIES)[number];
export type LeaderboardPeriod = 'week' | 'month' | 'all';
export type MoonlightCurrencyFilter = 'all' | 'dream' | 'candy' | 'star';

export interface BankCurrencyTotals {
  dream: number;
  candy: number;
  star: number;
}

export interface LeaderboardEntry {
  visitorId: string;
  rank: number;
  name: string;
  role: 'owner' | 'guest';
  avatarUrl: string;
  avatarEmoji: string;
  frameId: string | null;
  level: number;
  subtitle: string;
  titles: string[];
  score: number;
  weekScore: number;
  monthScore: number;
  bankCurrencies?: BankCurrencyTotals;
  weekKey: string;
  monthKey: string;
  updatedAt: number;
  isUser?: boolean;
}

export interface PeriodScoreTriple {
  week: number;
  month: number;
  all: number;
}

export type HallOfFameScores = Record<LeaderboardCategory, PeriodScoreTriple>;
export type HallOfFameStoreState = Record<LeaderboardCategory, LeaderboardEntry[]>;

export interface HallOfFameCategoryMeta {
  id: LeaderboardCategory;
  label: string;
  icon: string;
  unitUpper: string;
  unitLower: string;
  description: string;
  emptyHint: string;
}

export const HALL_OF_FAME_META: Record<LeaderboardCategory, HallOfFameCategoryMeta> = {
  visits: {
    id: 'visits',
    label: 'Ghé Tiệm',
    icon: '🕯️',
    unitUpper: 'NGÀY',
    unitLower: 'ngày',
    description: 'Số ngày ghé thăm & điểm danh tại Tiệm Bánh Giấc Mơ',
    emptyHint: 'Hãy ghé Tiệm và điểm danh mỗi ngày để ghi danh vào Sảnh Vinh Danh nhé!',
  },
  quests: {
    id: 'quests',
    label: 'Nhiệm Vụ',
    icon: '🌿',
    unitUpper: 'LƯỢT',
    unitLower: 'lượt',
    description: 'Nhiệm vụ ngày, điểm danh, giải đố Quiz, phá án & huy hiệu kỷ niệm',
    emptyHint: 'Hoàn thành nhiệm vụ ngày, điểm danh hoặc giải đố để ghi danh ngay!',
  },
  dream_bank: {
    id: 'dream_bank',
    label: 'Moonlight Bank',
    icon: '🌙',
    unitUpper: 'TỔNG TIỀN',
    unitLower: 'tổng tiền',
    description: 'Tổng tài sản 3 loại tiền Dream, Candy & Star tích lũy tại Moonlight Bank',
    emptyHint: 'Tích lũy Dream, Candy hoặc Star trong Moonlight Bank để vươn lên ngôi đầu bảng!',
  },
  avatar_frames: {
    id: 'avatar_frames',
    label: 'Khung Avatar',
    icon: '🖼️',
    unitUpper: 'KHUNG',
    unitLower: 'khung',
    description: 'Số lượng Khung Avatar vĩnh viễn đã sưu tầm tại Shop Khung Avatar',
    emptyHint: 'Ghé Shop Khung Avatar để sở hữu khung đầu tiên và tỏa sáng tại đây!',
  },
  pokemon: {
    id: 'pokemon',
    label: 'Pokemon',
    icon: '⚡',
    unitUpper: 'CON',
    unitLower: 'con',
    description: 'Số lượng Pokemon đã thu phục trong Bách Khoa Toàn Thư 1.025 Pokemon',
    emptyHint: 'Mở hộp quà hoặc phiêu lưu săn Pokemon để ghi danh vào Sảnh Vinh Danh!',
  },
  spirits: {
    id: 'spirits',
    label: 'Linh Thú',
    icon: '🦊',
    unitUpper: 'LINH THÚ',
    unitLower: 'linh thú',
    description: 'Số lượng Linh Thú đồng hành đang được chăm sóc tại Góc Linh Thú',
    emptyHint: 'Thu thập và chăm sóc Linh Thú để ghi danh vào Sảnh Vinh Danh!',
  },
  farm: {
    id: 'farm',
    label: 'Trang Trại',
    icon: '🌾',
    unitUpper: 'LƯỢT',
    unitLower: 'lượt',
    description: 'Lượt gieo trồng, chăm sóc, thu hoạch & trang trí tại Trang Trại',
    emptyHint: 'Ghé Trang Trại gieo hạt, thu hoạch và trang trí để ghi danh ngay!',
  },
  fishing: {
    id: 'fishing',
    label: 'Hồ Câu',
    icon: '🎣',
    unitUpper: 'CON',
    unitLower: 'con',
    description: 'Tổng số cá quý hiếm đã câu được tại Hồ Câu Ánh Trăng',
    emptyHint: 'Ghé Hồ Câu Ánh Trăng thả cần câu cá để ghi danh vào Sảnh Vinh Danh!',
  },
};

const VISITOR_ID_KEY = 'tbgm_lb_visitor_id';
const VISITOR_NAME_KEY = 'tbgm_lb_visitor_name';
const VISIT_DAYS_KEY = 'tbgm_hof_visit_days_v1';
const LOCAL_CACHE_KEY = 'tbgm_hof_v3_cache';

export function createEmptyHallOfFameStore(): HallOfFameStoreState {
  return {
    visits: [],
    quests: [],
    dream_bank: [],
    avatar_frames: [],
    pokemon: [],
    spirits: [],
    farm: [],
    fishing: [],
  };
}

export function normalizeLeaderboardName(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function isBlockedLegacyTitle(title: string): boolean {
  const norm = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return (
    norm.includes('nguoi ben bi') ||
    norm.includes('nguoi giu nghi thuc') ||
    norm.includes('tin do khung avatar') ||
    norm.includes('nha suu tam pokemon') ||
    norm.includes('can thu anh trang') ||
    norm.includes('trai tim cua tiem')
  );
}

export function sanitizeHallOfFameTitles(
  rawTitles: unknown,
  role: 'owner' | 'guest' = 'guest'
): string[] {
  const out: string[] = [];
  if (Array.isArray(rawTitles)) {
    for (const item of rawTitles) {
      if (typeof item !== 'string') continue;
      const clean = item.trim().slice(0, 48);
      if (!clean || isBlockedLegacyTitle(clean)) continue;
      if (!out.includes(clean)) {
        out.push(clean);
        if (out.length >= 2) break;
      }
    }
  }
  if (role === 'owner') {
    const hasOwnerBadge = out.some((t) =>
      t
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .includes('chu tiem banh')
    );
    if (!hasOwnerBadge) {
      out.unshift('👑 Chủ Tiệm Bánh');
    }
  }
  if (out.length === 0) {
    out.push('🧁 Thành Viên Tiệm Bánh Giấc Mơ');
  }
  return out.slice(0, 2);
}

function mergeDuplicateEntries(a: LeaderboardEntry, b: LeaderboardEntry): LeaderboardEntry {
  const isOwner =
    a.role === 'owner' ||
    b.role === 'owner' ||
    a.visitorId === 'owner-bakery' ||
    b.visitorId === 'owner-bakery';
  const primary =
    isOwner && a.role === 'owner'
      ? a
      : isOwner && b.role === 'owner'
        ? b
        : b.updatedAt >= a.updatedAt
          ? b
          : a;
  const secondary = primary === a ? b : a;
  const freshest = b.updatedAt >= a.updatedAt ? b : a;
  const role: 'owner' | 'guest' = isOwner ? 'owner' : 'guest';

  const mergedBankCurrencies =
    a.bankCurrencies || b.bankCurrencies
      ? {
          dream: Math.max(a.bankCurrencies?.dream || 0, b.bankCurrencies?.dream || 0),
          candy: Math.max(a.bankCurrencies?.candy || 0, b.bankCurrencies?.candy || 0),
          star: Math.max(a.bankCurrencies?.star || 0, b.bankCurrencies?.star || 0),
        }
      : undefined;

  return {
    ...primary,
    visitorId: isOwner ? 'owner-bakery' : primary.visitorId,
    name: primary.name || secondary.name,
    role,
    avatarUrl: freshest.avatarUrl || primary.avatarUrl || secondary.avatarUrl,
    avatarEmoji: freshest.avatarEmoji || primary.avatarEmoji || secondary.avatarEmoji || '🧁',
    frameId: freshest.frameId || primary.frameId || secondary.frameId || null,
    level: Math.max(a.level || 1, b.level || 1),
    subtitle: isOwner
      ? 'Chủ Tiệm Giấc Mơ'
      : freshest.subtitle || primary.subtitle || secondary.subtitle,
    titles: sanitizeHallOfFameTitles(
      [...(freshest.titles || []), ...(primary.titles || []), ...(secondary.titles || [])],
      role
    ),
    score: Math.max(a.score || 0, b.score || 0),
    weekScore: Math.max(a.weekScore || 0, b.weekScore || 0),
    monthScore: Math.max(a.monthScore || 0, b.monthScore || 0),
    ...(mergedBankCurrencies ? { bankCurrencies: mergedBankCurrencies } : {}),
    weekKey: freshest.weekKey || primary.weekKey || secondary.weekKey,
    monthKey: freshest.monthKey || primary.monthKey || secondary.monthKey,
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0),
  };
}

export function deduplicateHallOfFameEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  const byVisitor = new Map<string, LeaderboardEntry>();
  for (const raw of entries) {
    if (!raw || !raw.visitorId || !raw.name) continue;
    const role: 'owner' | 'guest' =
      raw.role === 'owner' || raw.visitorId === 'owner-bakery' ? 'owner' : 'guest';
    const clean: LeaderboardEntry = {
      ...raw,
      role,
      subtitle: role === 'owner' ? 'Chủ Tiệm Giấc Mơ' : raw.subtitle || '',
      titles: sanitizeHallOfFameTitles(raw.titles, role),
    };
    const existing = byVisitor.get(clean.visitorId);
    byVisitor.set(clean.visitorId, existing ? mergeDuplicateEntries(existing, clean) : clean);
  }

  const byName = new Map<string, LeaderboardEntry>();
  for (const entry of byVisitor.values()) {
    const key = normalizeLeaderboardName(entry.name) || entry.visitorId;
    const existing = byName.get(key);
    byName.set(key, existing ? mergeDuplicateEntries(existing, entry) : entry);
  }

  return Array.from(byName.values()).sort(
    (a, b) => (b.score || 0) - (a.score || 0) || (b.updatedAt || 0) - (a.updatedAt || 0)
  );
}

export function readLocalHallOfFameCache(): HallOfFameStoreState {
  const fallback = createEmptyHallOfFameStore();
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HallOfFameStoreState>;
    for (const cat of HALL_OF_FAME_CATEGORIES) {
      fallback[cat] = Array.isArray(parsed[cat])
        ? deduplicateHallOfFameEntries(parsed[cat])
        : [];
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalHallOfFameCache(store: HallOfFameStoreState): void {
  try {
    const cleaned = createEmptyHallOfFameStore();
    for (const cat of HALL_OF_FAME_CATEGORIES) {
      cleaned[cat] = deduplicateHallOfFameEntries(store[cat] || []);
    }
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore quota errors
  }
}

export function getOrCreateVisitorId(isAdmin = false): string {
  if (isAdmin) return 'owner-bakery';
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing && existing.trim() && existing.trim() !== 'owner-bakery') {
      return existing.trim();
    }
    const generated = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(VISITOR_ID_KEY, generated);
    return generated;
  } catch {
    return 'guest-local';
  }
}

export function getSavedVisitorName(isAdmin: boolean, profileName?: string): string {
  try {
    const saved = localStorage.getItem(VISITOR_NAME_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // Ignore storage errors
  }
  const cleanProfile = profileName?.trim();
  if (cleanProfile) return cleanProfile.slice(0, 40);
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

export function getCurrentMonthKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getCurrentIsoWeekKey(date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getLocalDateIso(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function recordTodayVisitDay(now = new Date()): string[] {
  const today = getLocalDateIso(now);
  try {
    const raw = localStorage.getItem(VISIT_DAYS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v))
      : [];
    const set = new Set(list);
    set.add(today);
    const sorted = Array.from(set).sort();
    localStorage.setItem(VISIT_DAYS_KEY, JSON.stringify(sorted));
    return sorted;
  } catch {
    return [today];
  }
}

export function ensureLeaderboardBaseline(_ent: EntertainmentState): void {
  recordTodayVisitDay();
}

export function computeMoonlightBankCurrencies(ent: EntertainmentState): BankCurrencyTotals {
  const dream = Math.max(0, Math.floor(getTotalDreamCount(ent) || 0));
  const candy = Math.max(0, Math.floor(getTotalCandyCount(ent) || 0));
  const star = Math.max(0, Math.floor(getTotalStarCount(ent) || 0));
  return { dream, candy, star };
}

export function getEntryBankCurrencies(
  entry: Pick<LeaderboardEntry, 'score' | 'bankCurrencies'>
): BankCurrencyTotals {
  if (entry.bankCurrencies) {
    return {
      dream: Math.max(0, Math.floor(entry.bankCurrencies.dream || 0)),
      candy: Math.max(0, Math.floor(entry.bankCurrencies.candy || 0)),
      star: Math.max(0, Math.floor(entry.bankCurrencies.star || 0)),
    };
  }
  return {
    dream: Math.max(0, Math.floor(entry.score || 0)),
    candy: 0,
    star: 0,
  };
}

export function formatCompactCurrency(score: number): string {
  if (!Number.isFinite(score) || score <= 0) return '0';
  if (score >= 1_000_000_000) {
    return `${(score / 1_000_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}B`;
  }
  if (score >= 1_000_000) {
    return `${(score / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}M`;
  }
  if (score >= 10_000) {
    return `${(score / 1_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}K`;
  }
  return Math.floor(score).toLocaleString('vi-VN');
}

export function computeHallOfFameScores(ent: EntertainmentState, now = new Date()): HallOfFameScores {
  const visitDays = new Set<string>(recordTodayVisitDay(now));
  const currentMonthKey = getCurrentMonthKey(now);
  const currentWeekKey = getCurrentIsoWeekKey(now);

  // Merge checked-in days across all months into unique YYYY-MM-DD visit dates
  if (ent.checkedDaysByMonth && typeof ent.checkedDaysByMonth === 'object') {
    for (const [mKey, days] of Object.entries(ent.checkedDaysByMonth)) {
      if (!/^\d{4}-\d{2}$/.test(mKey) || !Array.isArray(days)) continue;
      for (const dayNum of days) {
        const d = Math.floor(Number(dayNum));
        if (d >= 1 && d <= 31) {
          visitDays.add(`${mKey}-${String(d).padStart(2, '0')}`);
        }
      }
    }
  }
  if (ent.checkInMonth && /^\d{4}-\d{2}$/.test(ent.checkInMonth) && Array.isArray(ent.checkedDays)) {
    for (const dayNum of ent.checkedDays) {
      const d = Math.floor(Number(dayNum));
      if (d >= 1 && d <= 31) {
        visitDays.add(`${ent.checkInMonth}-${String(d).padStart(2, '0')}`);
      }
    }
  }

  let visitsMonth = 0;
  let visitsWeek = 0;
  for (const iso of visitDays) {
    if (iso.startsWith(`${currentMonthKey}-`)) {
      visitsMonth += 1;
    }
    const parts = iso.split('-').map(Number);
    if (parts.length === 3) {
      const dt = new Date(parts[0], parts[1] - 1, parts[2]);
      if (getCurrentIsoWeekKey(dt) === currentWeekKey) {
        visitsWeek += 1;
      }
    }
  }
  const visitsAll = Math.max(1, visitDays.size);
  visitsMonth = Math.max(1, visitsMonth);
  visitsWeek = Math.max(1, visitsWeek);

  // 2. Nhiệm vụ (claimed daily quests + check-in days + solved cases + quiz + badges + memory badges)
  const claimedQuestsToday = (ent.dailyQuests || []).filter((q) => q.claimed).length;
  const totalCheckIns = Math.max(
    (ent.checkedDays || []).length,
    Object.values(ent.checkedDaysByMonth || {}).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0)
  );
  const questsAll =
    claimedQuestsToday +
    totalCheckIns +
    (ent.solvedCases || []).length +
    (ent.quizSolvedIds || []).length +
    (ent.badges || []).length +
    Object.keys(ent.memoryBadges || {}).length;
  const questsMonth = Math.max(
    claimedQuestsToday + (ent.checkedDays || []).length,
    Math.min(questsAll, claimedQuestsToday + (ent.checkedDays || []).length + (ent.solvedCases || []).length + (ent.quizSolvedIds || []).length)
  );
  const questsWeek = Math.max(claimedQuestsToday + visitsWeek, Math.min(questsMonth, claimedQuestsToday + visitsWeek + (ent.quizSolvedIds || []).length));

  // 3. Moonlight Bank (sum of Dream + Candy + Star across all tiers)
  const bankCurrencies = computeMoonlightBankCurrencies(ent);
  const dreamBankSum = bankCurrencies.dream + bankCurrencies.candy + bankCurrencies.star;

  // 4. Khung Avatar
  const avatarFramesCount = Array.isArray(ent.ownedAvatarFrames) ? ent.ownedAvatarFrames.length : 0;

  // 5. Pokemon
  const pokemonCount = Array.isArray(ent.ownedPokemonIds) ? ent.ownedPokemonIds.length : 0;

  // 6. Linh Thú
  const spiritsCount = Array.isArray(ent.spirits) ? ent.spirits.length : 0;

  // 7. Trang Trại
  const farmActions =
    (ent.activityStats?.['trang-trai'] || 0) +
    (ent.farmPlots || []).filter((p) => Boolean(p.cropId)).length +
    (ent.placedFarmDecors || []).length +
    Object.values(ent.ownedFarmDecors || {}).reduce(
      (sum, v) => sum + (typeof v === 'number' && Number.isFinite(v) ? v : 0),
      0
    );

  // 8. Hồ Câu
  const caughtFishTotal = Object.values(ent.caughtFish || {}).reduce(
    (sum, v) => sum + (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : 0),
    0
  );

  return {
    visits: { week: visitsWeek, month: visitsMonth, all: visitsAll },
    quests: { week: questsWeek, month: questsMonth, all: questsAll },
    dream_bank: { week: dreamBankSum, month: dreamBankSum, all: dreamBankSum },
    avatar_frames: { week: avatarFramesCount, month: avatarFramesCount, all: avatarFramesCount },
    pokemon: { week: pokemonCount, month: pokemonCount, all: pokemonCount },
    spirits: { week: spiritsCount, month: spiritsCount, all: spiritsCount },
    farm: { week: farmActions, month: farmActions, all: farmActions },
    fishing: { week: caughtFishTotal, month: caughtFishTotal, all: caughtFishTotal },
  };
}

export function computeHallOfFameTitles(
  ent: EntertainmentState,
  isAdmin: boolean,
  _scores?: HallOfFameScores
): { subtitle: string; titles: string[] } {
  const subtitle = isAdmin
    ? 'Chủ Tiệm Giấc Mơ'
    : ent.level >= 150
      ? 'Nàng Thơ Tiệm Bánh'
      : ent.level >= 50
        ? 'Khách Quý Mơ Mộng'
        : 'Khách Ghé Tiệm';

  // Only grant authentic Bakery Badges (Huy hiệu của tiệm)
  const rawBakeryBadges = Array.isArray(ent.badges)
    ? ent.badges
        .map((b) => (typeof b === 'string' ? b.trim() : ''))
        .filter((b) => Boolean(b) && !isBlockedLegacyTitle(b))
    : [];

  const STARTER_BADGE = '🧁 Thành Viên Tiệm Bánh Giấc Mơ';
  // Prefer most recently unlocked specialized bakery badges over the default starter badge
  const specialBakeryBadges = [...rawBakeryBadges]
    .reverse()
    .filter((b) => b !== STARTER_BADGE);

  const titles: string[] = [];
  if (isAdmin) {
    titles.push('👑 Chủ Tiệm Bánh');
    if (specialBakeryBadges.length > 0) {
      titles.push(specialBakeryBadges[0]);
    } else {
      titles.push(STARTER_BADGE);
    }
  } else {
    for (const badge of specialBakeryBadges) {
      if (!titles.includes(badge)) {
        titles.push(badge);
        if (titles.length >= 2) break;
      }
    }
    if (titles.length === 0) {
      titles.push(rawBakeryBadges[0] || STARTER_BADGE);
    }
  }

  return {
    subtitle,
    titles: sanitizeHallOfFameTitles(titles, isAdmin ? 'owner' : 'guest'),
  };
}

export function formatHallOfFameScore(score: number, category: LeaderboardCategory): string {
  if (!Number.isFinite(score) || score <= 0) return '0';
  if (category === 'dream_bank') {
    if (score >= 1_000_000_000) {
      return `${(score / 1_000_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}B`;
    }
    if (score >= 1_000_000) {
      return `${(score / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}M`;
    }
    if (score >= 10_000) {
      return `${(score / 1_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}K`;
    }
  }
  return Math.floor(score).toLocaleString('vi-VN');
}

const avatarThumbCache = new Map<string, string>();

export async function compressAvatarForHallOfFame(rawAvatar?: string): Promise<string> {
  if (!rawAvatar || !isImageAvatarSrc(rawAvatar)) return '';
  const trimmed = rawAvatar.trim();
  if (trimmed.startsWith('/assets/') || /^https:\/\//i.test(trimmed)) {
    return trimmed.slice(0, 500);
  }
  if (!trimmed.startsWith('data:image/')) return '';
  if (trimmed.length <= 24000 && !trimmed.startsWith('data:image/svg')) {
    return trimmed;
  }
  const cached = avatarThumbCache.get(trimmed);
  if (cached !== undefined) return cached;

  if (typeof document === 'undefined') return '';
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        const minSide = Math.min(img.naturalWidth || size, img.naturalHeight || size);
        const sx = ((img.naturalWidth || size) - minSide) / 2;
        const sy = ((img.naturalHeight || size) - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        let compressed = canvas.toDataURL('image/webp', 0.8);
        if (!compressed.startsWith('data:image/webp') || compressed.length > 44000) {
          compressed = canvas.toDataURL('image/jpeg', 0.78);
        }
        const safe = compressed.length <= 48000 ? compressed : '';
        avatarThumbCache.set(trimmed, safe);
        resolve(safe);
      } catch {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = trimmed;
  });
}

export async function syncHallOfFameProfile(params: {
  entertainment: EntertainmentState;
  settings: AppSettings;
  isAdmin: boolean;
  displayNameOverride?: string;
}): Promise<HallOfFameStoreState | null> {
  const { entertainment, settings, isAdmin, displayNameOverride } = params;
  const now = new Date();
  const visitorId = getOrCreateVisitorId(isAdmin);
  const name = (displayNameOverride || getSavedVisitorName(isAdmin, settings.profile?.displayName)).trim().slice(0, 40) || (isAdmin ? 'Chủ Tiệm Bánh' : 'Khách Ghé Tiệm');
  const rawAvatar = settings.profile?.avatar;
  const hasImg = isImageAvatarSrc(rawAvatar);
  const avatarUrl = hasImg ? await compressAvatarForHallOfFame(rawAvatar) : '';
  const avatarEmoji = !hasImg && typeof rawAvatar === 'string' && rawAvatar.trim() ? rawAvatar.trim().slice(0, 8) : '🧁';
  const frameId = entertainment.equippedAvatarFrameId || null;
  const scores = computeHallOfFameScores(entertainment, now);
  const bankCurrencies = computeMoonlightBankCurrencies(entertainment);
  const { subtitle, titles } = computeHallOfFameTitles(entertainment, isAdmin, scores);
  const weekKey = getCurrentIsoWeekKey(now);
  const monthKey = getCurrentMonthKey(now);

  try {
    const res = await fetch('/api/leaderboard/submit', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'TBGM-Admin',
      },
      body: JSON.stringify({
        visitorId,
        name,
        role: isAdmin ? 'owner' : 'guest',
        avatarUrl,
        avatarEmoji,
        frameId,
        level: entertainment.level || 1,
        subtitle,
        titles,
        scores,
        bankCurrencies,
        weekKey,
        monthKey,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<HallOfFameStoreState>;
    const nextStore = createEmptyHallOfFameStore();
    for (const cat of HALL_OF_FAME_CATEGORIES) {
      nextStore[cat] = Array.isArray(data[cat])
        ? deduplicateHallOfFameEntries(data[cat])
        : [];
    }
    writeLocalHallOfFameCache(nextStore);
    return nextStore;
  } catch {
    return null;
  }
}
