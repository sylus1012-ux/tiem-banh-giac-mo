import type {
  AppSettings,
  BackupSnapshot,
  Character,
  CharacterTemplate,
  ChatSession,
  CollectionItem,
  DeviceUserAccountStore,
  EntertainmentState,
  TagItem,
  WorldItem,
} from '../types';
import {
  DEFAULT_COLLECTIONS,
  DEFAULT_DEMO_CHARACTERS,
  DEFAULT_SETTINGS,
  DEFAULT_TAGS,
  DEFAULT_TEMPLATES,
  DEFAULT_WORLDS,
  PERMANENTLY_REMOVED_TAG_NAMES,
} from '../data/presets';
import {
  createDefaultEntertainmentState,
  getCheckInMonthKey,
  getDaysInMonth,
  normalizeDailyQuestRewards,
  normalizeFarmPlots,
} from '../data/entertainmentData';
import { getLevelFromExp, MAX_ENTERTAINMENT_LEVEL } from '../utils/levelSystem';
import { normalizeLockedPrompts } from '../utils/promptOrder';
import { deduplicateSpirits } from '../data/spiritCatalog';
import { evaluateMemoryBadges } from '../data/memoryBadgesData';
import { AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';

const DB_NAME = 'tiem_banh_giac_mo_db';
const DB_VERSION = 1;
const STORE_KV = 'kv_store';

export interface BakeryDatabaseState {
  characters: Character[];
  collections: CollectionItem[];
  deletedCollectionIds: string[];
  worlds: WorldItem[];
  tags: TagItem[];
  deletedTagNames: string[];
  templates: CharacterTemplate[];
  chats: ChatSession[];
  settings: AppSettings;
  entertainment: EntertainmentState;
  backups: BackupSnapshot[];
}

let cachedDbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (cachedDbPromise) return cachedDbPromise;

  cachedDbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB không khả dụng trên trình duyệt này.'));
      return;
    }
    let settled = false;
    const finishReject = (err: Error) => {
      if (settled) return;
      settled = true;
      cachedDbPromise = null;
      reject(err);
    };

    // Guard against browsers/WebViews/private tabs where indexedDB.open hangs indefinitely
    const timer = window.setTimeout(() => {
      finishReject(new Error('IndexedDB timeout'));
    }, 6000);

    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
      };
      req.onsuccess = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          cachedDbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        window.clearTimeout(timer);
        finishReject(req.error || new Error('Không thể mở cơ sở dữ liệu cục bộ.'));
      };
      req.onblocked = () => {
        window.clearTimeout(timer);
        finishReject(new Error('IndexedDB bị chặn bởi tab khác.'));
      };
    } catch (err) {
      window.clearTimeout(timer);
      finishReject(err instanceof Error ? err : new Error('Không thể truy cập IndexedDB.'));
    }
  });

  return cachedDbPromise;
}

function readLocalFallback<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(`tbgm_fallback_${key}`);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

export const PERMANENT_PROGRESS_VAULT_KEY = 'tbgm_permanent_progress_vault_v1';

export interface PermanentProgressVault {
  ownedAvatarFrames: string[];
  equippedAvatarFrameId: string | null;
  checkedDaysByMonth: Record<string, number[]>;
  checkInStreak: number;
  updatedAt: number;
}

function sanitizeVaultCheckedDaysMap(
  raw: unknown
): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [mKeyRaw, daysRaw] of Object.entries(raw as Record<string, unknown>)) {
    const mKey = String(mKeyRaw || '').trim();
    const match = /^(\d{4})-(\d{2})$/.exec(mKey);
    if (!match || !Array.isArray(daysRaw)) continue;
    const y = Number(match[1]);
    const m = Number(match[2]);
    if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) continue;
    const maxDays = getDaysInMonth(y, m);
    const set = new Set<number>();
    for (const d of daysRaw) {
      const num = Math.floor(Number(d));
      if (Number.isInteger(num) && num >= 1 && num <= maxDays) {
        set.add(num);
      }
    }
    if (set.size > 0) {
      out[mKey] = Array.from(set).sort((a, b) => a - b);
    }
  }
  return out;
}

export function readPermanentProgressVault(): PermanentProgressVault | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PERMANENT_PROGRESS_VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PermanentProgressVault>;
    const ownedAvatarFrames = Array.isArray(parsed.ownedAvatarFrames)
      ? Array.from(
          new Set(
            parsed.ownedAvatarFrames
              .map((id) => String(id))
              .filter((id) => AVATAR_FRAMES_BY_ID.has(id))
          )
        )
      : [];
    const equippedAvatarFrameId =
      typeof parsed.equippedAvatarFrameId === 'string' &&
      ownedAvatarFrames.includes(parsed.equippedAvatarFrameId)
        ? parsed.equippedAvatarFrameId
        : null;
    const checkedDaysByMonth = sanitizeVaultCheckedDaysMap(parsed.checkedDaysByMonth);
    const totalChecked = Object.values(checkedDaysByMonth).reduce(
      (sum, arr) => sum + arr.length,
      0
    );
    const checkInStreak = Math.max(
      totalChecked,
      typeof parsed.checkInStreak === 'number' && Number.isFinite(parsed.checkInStreak)
        ? Math.floor(parsed.checkInStreak)
        : 0
    );
    return {
      ownedAvatarFrames,
      equippedAvatarFrameId,
      checkedDaysByMonth,
      checkInStreak,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function writePermanentProgressVault(
  data: {
    ownedAvatarFrames?: unknown[];
    equippedAvatarFrameId?: unknown;
    checkedDaysByMonth?: Record<string, unknown>;
    checkInMonth?: string;
    checkedDays?: unknown[];
    checkInStreak?: unknown;
  },
  options?: { explicitEquip?: boolean }
): PermanentProgressVault {
  const prev = readPermanentProgressVault();
  const incomingFrames = Array.isArray(data.ownedAvatarFrames)
    ? data.ownedAvatarFrames
    : [];
  const incomingEquip =
    typeof data.equippedAvatarFrameId === 'string' &&
    AVATAR_FRAMES_BY_ID.has(data.equippedAvatarFrameId)
      ? data.equippedAvatarFrameId
      : null;

  const ownedAvatarFrames = Array.from(
    new Set(
      [
        ...(prev?.ownedAvatarFrames || []),
        ...incomingFrames,
        ...(incomingEquip ? [incomingEquip] : []),
      ]
        .map((id) => (typeof id === 'string' || typeof id === 'number' ? String(id) : ''))
        .filter((id) => id && AVATAR_FRAMES_BY_ID.has(id))
    )
  );

  const incomingCheckedMap = sanitizeVaultCheckedDaysMap(data.checkedDaysByMonth);
  if (typeof data.checkInMonth === 'string' && Array.isArray(data.checkedDays)) {
    const legacySingle = sanitizeVaultCheckedDaysMap({
      [data.checkInMonth]: data.checkedDays,
    });
    for (const [k, arr] of Object.entries(legacySingle)) {
      incomingCheckedMap[k] = Array.from(
        new Set([...(incomingCheckedMap[k] || []), ...arr])
      ).sort((a, b) => a - b);
    }
  }

  const checkedDaysByMonth: Record<string, number[]> = {};
  const allMonthKeys = new Set([
    ...Object.keys(prev?.checkedDaysByMonth || {}),
    ...Object.keys(incomingCheckedMap),
  ]);
  for (const key of allMonthKeys) {
    const combined = Array.from(
      new Set([
        ...(prev?.checkedDaysByMonth?.[key] || []),
        ...(incomingCheckedMap[key] || []),
      ])
    ).sort((a, b) => a - b);
    if (combined.length > 0) {
      checkedDaysByMonth[key] = combined;
    }
  }

  const totalChecked = Object.values(checkedDaysByMonth).reduce(
    (sum, arr) => sum + arr.length,
    0
  );
  const checkInStreak = Math.max(
    totalChecked,
    prev?.checkInStreak ?? 0,
    typeof data.checkInStreak === 'number' && Number.isFinite(data.checkInStreak)
      ? Math.floor(data.checkInStreak)
      : 0
  );

  let equippedAvatarFrameId = prev?.equippedAvatarFrameId ?? null;
  if (options?.explicitEquip) {
    equippedAvatarFrameId =
      data.equippedAvatarFrameId === null
        ? null
        : incomingEquip && ownedAvatarFrames.includes(incomingEquip)
          ? incomingEquip
          : null;
  } else if (incomingEquip && ownedAvatarFrames.includes(incomingEquip)) {
    equippedAvatarFrameId = incomingEquip;
  }
  if (equippedAvatarFrameId && !ownedAvatarFrames.includes(equippedAvatarFrameId)) {
    equippedAvatarFrameId = null;
  }

  const nextVault: PermanentProgressVault = {
    ownedAvatarFrames,
    equippedAvatarFrameId,
    checkedDaysByMonth,
    checkInStreak,
    updatedAt: Date.now(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PERMANENT_PROGRESS_VAULT_KEY, JSON.stringify(nextVault));
    } catch {
      // ignore storage quota errors cleanly
    }
  }

  return nextVault;
}

async function idbGetMany(keys: string[]): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const store = tx.objectStore(STORE_KV);
      let remaining = keys.length;
      if (remaining === 0) {
        resolve();
        return;
      }
      keys.forEach((key) => {
        const req = store.get(key);
        req.onsuccess = () => {
          out[key] = req.result;
          remaining -= 1;
          if (remaining === 0) resolve();
        };
        req.onerror = () => {
          remaining -= 1;
          if (remaining === 0) resolve();
        };
      });
      tx.onerror = () => reject(tx.error || new Error('Lỗi đọc dữ liệu cục bộ'));
    });
    return out;
  } catch {
    keys.forEach((key) => {
      out[key] = readLocalFallback(key);
    });
    return out;
  }
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const res = await idbGetMany([key]);
  return res[key] as T | undefined;
}

const pendingFallbackTimers: Record<string, number> = {};

function scheduleLocalFallbackMirror(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  // Mirror tiny critical collection/deletion keys synchronously so an immediate reload can never lose a deletion
  if (key === 'collections' || key === 'deleted_collection_ids') {
    try {
      localStorage.setItem(`tbgm_fallback_${key}`, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
    return;
  }
  if (key !== 'entertainment' && key !== 'settings') return;
  if (key === 'entertainment' && value && typeof value === 'object') {
    writePermanentProgressVault(value as Partial<EntertainmentState>);
  }
  if (pendingFallbackTimers[key]) {
    window.clearTimeout(pendingFallbackTimers[key]);
  }
  pendingFallbackTimers[key] = window.setTimeout(() => {
    delete pendingFallbackTimers[key];
    try {
      localStorage.setItem(`tbgm_fallback_${key}`, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }, 900);
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  scheduleLocalFallbackMirror(key, value);
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      const store = tx.objectStore(STORE_KV);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem(`tbgm_fallback_${key}`, JSON.stringify(value));
    } catch {
      // Storage full fallback ignored cleanly
    }
  }
}

async function idbSetMany(entries: Array<[string, unknown]>): Promise<void> {
  if (entries.length === 0) return;
  entries.forEach(([key, value]) => {
    scheduleLocalFallbackMirror(key, value);
  });
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      const store = tx.objectStore(STORE_KV);
      entries.forEach(([key, value]) => {
        store.put(value, key);
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    entries.forEach(([key, value]) => {
      try {
        localStorage.setItem(`tbgm_fallback_${key}`, JSON.stringify(value));
      } catch {
        // Ignore storage full error
      }
    });
  }
}

export function mergeAndDedupeTags(
  savedTags?: TagItem[],
  deletedTagNames: string[] = []
): TagItem[] {
  const result: TagItem[] = [];
  const seenNames = new Set<string>();
  const seenIds = new Set<string>();
  const blockedNames = new Set<string>([
    ...PERMANENTLY_REMOVED_TAG_NAMES.map((n) => n.toLowerCase()),
    ...deletedTagNames.map((n) => n.trim().toLowerCase()).filter(Boolean),
  ]);

  const pushUnique = (item: TagItem) => {
    if (!item || typeof item.name !== 'string') return;
    const cleanName = item.name.trim();
    if (!cleanName) return;
    const nameKey = cleanName.toLowerCase();
    if (blockedNames.has(nameKey)) return;
    if (seenNames.has(nameKey)) return;

    let uniqueId = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `tag-${nameKey}`;
    if (seenIds.has(uniqueId)) {
      let suffix = 2;
      while (seenIds.has(`${uniqueId}-${suffix}`)) {
        suffix += 1;
      }
      uniqueId = `${uniqueId}-${suffix}`;
    }

    seenNames.add(nameKey);
    seenIds.add(uniqueId);
    result.push({ ...item, id: uniqueId, name: cleanName });
  };

  if (Array.isArray(savedTags)) {
    savedTags.forEach(pushUnique);
  }
  DEFAULT_TAGS.forEach(pushUnique);

  return result;
}

export function sanitizeDeletedCollectionIds(raw?: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

export function filterDeletedCollections(
  items: CollectionItem[],
  deletedIds: string[] = []
): CollectionItem[] {
  if (!Array.isArray(items)) return [];
  const blocked = new Set(sanitizeDeletedCollectionIds(deletedIds));
  const seenIds = new Set<string>();
  const result: CollectionItem[] = [];
  for (const col of items) {
    if (!col || typeof col !== 'object' || typeof col.id !== 'string') continue;
    const cleanId = col.id.trim();
    if (!cleanId || blocked.has(cleanId) || seenIds.has(cleanId)) continue;
    seenIds.add(cleanId);
    result.push({
      ...col,
      id: cleanId,
      characterIds: Array.isArray(col.characterIds) ? col.characterIds : [],
    });
  }
  return result;
}

export interface EntertainmentRecoverySources {
  fallbackOwnedFrames?: unknown[];
  fallbackEquippedFrameId?: unknown;
  accountFrameIds?: unknown[];
  extraCheckedDaysByMonth?: Record<string, unknown>;
  extraCheckInStreak?: unknown;
}

export function normalizeEntertainmentState(
  raw?: Partial<EntertainmentState> | null,
  extraRecovery?: EntertainmentRecoverySources
): EntertainmentState {
  const defaults = createDefaultEntertainmentState();
  const vault = readPermanentProgressVault();
  const extraFrameCandidates = [
    ...(Array.isArray(extraRecovery?.fallbackOwnedFrames) ? extraRecovery.fallbackOwnedFrames : []),
    ...(Array.isArray(extraRecovery?.accountFrameIds) ? extraRecovery.accountFrameIds : []),
    ...(vault?.ownedAvatarFrames || []),
    extraRecovery?.fallbackEquippedFrameId,
    vault?.equippedAvatarFrameId,
  ]
    .map((id) => (typeof id === 'string' || typeof id === 'number' ? String(id) : ''))
    .filter((id) => id && AVATAR_FRAMES_BY_ID.has(id));

  if (!raw || typeof raw !== 'object') {
    const recoveredCheckedMap: Record<string, number[]> = {};
    const nowInit = new Date();
    const initMonthKey = getCheckInMonthKey(nowInit.getFullYear(), nowInit.getMonth() + 1);
    const mergeInitChecked = (src?: Record<string, unknown> | null) => {
      if (!src || typeof src !== 'object') return;
      for (const [mKey, days] of Object.entries(src)) {
        const sanitized = sanitizeVaultCheckedDaysMap({ [mKey]: days });
        if (sanitized[mKey]) {
          recoveredCheckedMap[mKey] = Array.from(
            new Set([...(recoveredCheckedMap[mKey] || []), ...sanitized[mKey]])
          ).sort((a, b) => a - b);
        }
      }
    };
    mergeInitChecked(vault?.checkedDaysByMonth);
    mergeInitChecked(extraRecovery?.extraCheckedDaysByMonth);
    if (!recoveredCheckedMap[initMonthKey]) {
      recoveredCheckedMap[initMonthKey] = [];
    }
    const allRecoveredChecked = Object.values(recoveredCheckedMap).reduce(
      (sum, arr) => sum + arr.length,
      0
    );
    const recoveredStreak = Math.max(
      allRecoveredChecked,
      vault?.checkInStreak ?? 0,
      typeof extraRecovery?.extraCheckInStreak === 'number' &&
        Number.isFinite(extraRecovery.extraCheckInStreak)
        ? Math.floor(extraRecovery.extraCheckInStreak)
        : 0
    );

    if (extraFrameCandidates.length === 0 && allRecoveredChecked === 0 && recoveredStreak === 0) {
      return defaults;
    }
    const recoveredFrames = Array.from(
      new Set([...(defaults.ownedAvatarFrames || []), ...extraFrameCandidates])
    );
    const recoveredEquipped =
      typeof extraRecovery?.fallbackEquippedFrameId === 'string' &&
      recoveredFrames.includes(extraRecovery.fallbackEquippedFrameId)
        ? extraRecovery.fallbackEquippedFrameId
        : vault?.equippedAvatarFrameId && recoveredFrames.includes(vault.equippedAvatarFrameId)
          ? vault.equippedAvatarFrameId
          : defaults.equippedAvatarFrameId;
    return {
      ...defaults,
      checkInMonth: initMonthKey,
      checkedDays: recoveredCheckedMap[initMonthKey] || [],
      checkedDaysByMonth: recoveredCheckedMap,
      checkInStreak: recoveredStreak,
      ownedAvatarFrames: recoveredFrames,
      equippedAvatarFrameId: recoveredEquipped,
    };
  }

  const defaultCandyF = defaults.candyBalances?.F ?? 10000000;
  const legacyF =
    typeof raw.secondaryHeartCoins === 'number' && Number.isFinite(raw.secondaryHeartCoins)
      ? raw.secondaryHeartCoins
      : defaultCandyF;

  let mergedCandyBalances: NonNullable<EntertainmentState['candyBalances']> = {
    ...(defaults.candyBalances || {}),
    F: legacyF,
    ...(raw.candyBalances && typeof raw.candyBalances === 'object' ? raw.candyBalances : {}),
  };

  const totalCandySum = Object.values(mergedCandyBalances).reduce(
    (sum, v) => sum + (typeof v === 'number' && Number.isFinite(v) ? v : 0),
    0
  );
  if (totalCandySum < 15850000 && defaults.candyBalances) {
    mergedCandyBalances = { ...defaults.candyBalances };
  }

  const mergedStarBalances = {
    ...(defaults.starBalances || {}),
    ...(raw.starBalances && typeof raw.starBalances === 'object' ? raw.starBalances : {}),
  };

  let mergedDreamBalances: NonNullable<EntertainmentState['dreamBalances']> = {
    ...(defaults.dreamBalances || {}),
    A:
      typeof raw.coins === 'number' && Number.isFinite(raw.coins)
        ? raw.coins
        : defaults.coins,
    S:
      typeof raw.konpeitoS === 'number' && Number.isFinite(raw.konpeitoS)
        ? raw.konpeitoS
        : (defaults.konpeitoS ?? 55000000),
    'S+':
      typeof raw.konpeitoSPlus === 'number' && Number.isFinite(raw.konpeitoSPlus)
        ? raw.konpeitoSPlus
        : (defaults.konpeitoSPlus ?? 45000000),
    ...(raw.dreamBalances && typeof raw.dreamBalances === 'object' ? raw.dreamBalances : {}),
  };

  const totalDreamSum = Object.values(mergedDreamBalances).reduce(
    (sum, v) => sum + (typeof v === 'number' && Number.isFinite(v) ? v : 0),
    0
  );
  if (totalDreamSum < 1000000000 && defaults.dreamBalances) {
    mergedDreamBalances = { ...defaults.dreamBalances };
  }

  const baseKonpeitoColors = defaults.konpeitoTierColors || {};
  const isLegacy3Tier = !raw.dreamBalances;
  const rawDreamColors =
    raw.konpeitoTierColors && typeof raw.konpeitoTierColors === 'object'
      ? { ...raw.konpeitoTierColors }
      : {};
  if (isLegacy3Tier) {
    if (rawDreamColors.A?.toLowerCase() === '#9333ea') delete rawDreamColors.A;
    if (rawDreamColors.S?.toLowerCase() === '#dc2626') delete rawDreamColors.S;
    if (rawDreamColors['S+']?.toLowerCase() === '#ec4899') delete rawDreamColors['S+'];
  }
  const mergedKonpeitoColors = {
    ...baseKonpeitoColors,
    ...rawDreamColors,
  };

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentMonthKey = getCheckInMonthKey(currentYear, currentMonth);

  const sanitizedByMonth: Record<string, number[]> = {};
  const appendDaysForMonth = (monthKey: string, days: unknown) => {
    const cleanKey = String(monthKey || '').trim();
    const match = /^(\d{4})-(\d{2})$/.exec(cleanKey);
    if (!match || !Array.isArray(days)) return;
    const y = Number(match[1]);
    const m = Number(match[2]);
    if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) return;
    const maxDays = getDaysInMonth(y, m);
    const prevSet = new Set(sanitizedByMonth[cleanKey] || []);
    for (const d of days) {
      const num = Math.floor(Number(d));
      if (Number.isInteger(num) && num >= 1 && num <= maxDays) {
        prevSet.add(num);
      }
    }
    sanitizedByMonth[cleanKey] = Array.from(prevSet).sort((a, b) => a - b);
  };

  if (raw.checkedDaysByMonth && typeof raw.checkedDaysByMonth === 'object') {
    for (const [mKey, days] of Object.entries(raw.checkedDaysByMonth)) {
      appendDaysForMonth(mKey, days);
    }
  }
  if (typeof raw.checkInMonth === 'string' && Array.isArray(raw.checkedDays)) {
    appendDaysForMonth(raw.checkInMonth, raw.checkedDays);
  }
  if (vault?.checkedDaysByMonth) {
    for (const [mKey, days] of Object.entries(vault.checkedDaysByMonth)) {
      appendDaysForMonth(mKey, days);
    }
  }
  if (extraRecovery?.extraCheckedDaysByMonth && typeof extraRecovery.extraCheckedDaysByMonth === 'object') {
    for (const [mKey, days] of Object.entries(extraRecovery.extraCheckedDaysByMonth)) {
      appendDaysForMonth(mKey, days);
    }
  }
  if (!sanitizedByMonth[currentMonthKey]) {
    sanitizedByMonth[currentMonthKey] = [];
  }

  const normalizedCheckedDays = sanitizedByMonth[currentMonthKey];
  const allTimeChecked = Object.values(sanitizedByMonth).reduce(
    (sum, arr) => sum + arr.length,
    0
  );
  const resolvedCheckInStreak = Math.max(
    allTimeChecked,
    typeof raw.checkInStreak === 'number' && Number.isFinite(raw.checkInStreak)
      ? Math.floor(raw.checkInStreak)
      : 0,
    vault?.checkInStreak ?? 0,
    typeof extraRecovery?.extraCheckInStreak === 'number' &&
      Number.isFinite(extraRecovery.extraCheckInStreak)
      ? Math.floor(extraRecovery.extraCheckInStreak)
      : 0
  );

  const rawExp =
    typeof raw.exp === 'number' && Number.isFinite(raw.exp) && raw.exp >= 0
      ? Math.floor(raw.exp)
      : defaults.exp;
  // Minimum baseline EXP for Level 153 (43,350 EXP)
  const safeExp = Math.max(43350, rawExp);
  const computedLevel = getLevelFromExp(safeExp);

  // Strictly keep locked levels (> computedLevel) permanently locked
  const sanitizedClaimedLevels = Array.isArray(raw.claimedLevelRewards)
    ? Array.from(
        new Set(
          raw.claimedLevelRewards
            .map((n) => Math.floor(Number(n)))
            .filter(
              (n) =>
                Number.isInteger(n) &&
                n >= 1 &&
                n <= MAX_ENTERTAINMENT_LEVEL &&
                n <= computedLevel
            )
        )
      ).sort((a, b) => a - b)
    : [];

  const sanitizedVaultMap = new Map<number, NonNullable<EntertainmentState['levelRewardVault']>[number]>();
  if (Array.isArray(raw.levelRewardVault)) {
    for (const entry of raw.levelRewardVault) {
      if (!entry || typeof entry !== 'object') continue;
      const lvl = Math.floor(Number(entry.level));
      if (
        !Number.isInteger(lvl) ||
        lvl < 1 ||
        lvl > MAX_ENTERTAINMENT_LEVEL ||
        lvl > computedLevel
      ) {
        continue;
      }
      sanitizedVaultMap.set(lvl, {
        level: lvl,
        rewardTitle: String(entry.rewardTitle || `Quà Cấp Độ Lv.${lvl}`),
        rewardEmoji: String(entry.rewardEmoji || '🎁'),
        rarity:
          entry.rarity === 'Huyền Thoại' ||
          entry.rarity === 'Sử Thi' ||
          entry.rarity === 'Hiếm'
            ? entry.rarity
            : 'Thường',
        dreamAmount: Math.max(0, Number(entry.dreamAmount) || 0),
        candyAmount: Math.max(0, Number(entry.candyAmount) || 0),
        starAmount: Math.max(0, Number(entry.starAmount) || 0),
        claimedAt: String(entry.claimedAt || new Date().toISOString()),
      });
    }
  }
  const sanitizedLevelVault = Array.from(sanitizedVaultMap.values()).sort(
    (a, b) => b.level - a.level
  );

  const dedupedSpirits = deduplicateSpirits(
    Array.isArray(raw.spirits) ? raw.spirits : defaults.spirits
  );
  const normalizedSpirits = dedupedSpirits.length > 0 ? dedupedSpirits : defaults.spirits;
  const resolvedActiveSpiritId =
    raw.activeSpiritId && normalizedSpirits.some((sp) => sp.id === raw.activeSpiritId)
      ? raw.activeSpiritId
      : normalizedSpirits[0]?.id || defaults.activeSpiritId;
  const resolvedGardenSpiritId =
    raw.gardenSpiritId && normalizedSpirits.some((sp) => sp.id === raw.gardenSpiritId)
      ? raw.gardenSpiritId
      : null;

  return {
    ...defaults,
    ...raw,
    exp: safeExp,
    level: computedLevel,
    claimedLevelRewards: sanitizedClaimedLevels,
    levelRewardVault: sanitizedLevelVault,
    checkInMonth: currentMonthKey,
    checkedDays: normalizedCheckedDays,
    checkedDaysByMonth: sanitizedByMonth,
    checkInStreak: resolvedCheckInStreak,
    coins: mergedDreamBalances.A ?? defaults.coins,
    konpeitoS: mergedDreamBalances.S ?? (defaults.konpeitoS ?? 20),
    konpeitoSPlus: mergedDreamBalances['S+'] ?? (defaults.konpeitoSPlus ?? 5),
    dreamBalances: mergedDreamBalances,
    secondaryHeartCoins: mergedCandyBalances.F,
    candyBalances: mergedCandyBalances,
    starBalances: mergedStarBalances,
    konpeitoTierColors: mergedKonpeitoColors,
    candyTierColors: {
      ...(defaults.candyTierColors || {}),
      ...(raw.candyTierColors && typeof raw.candyTierColors === 'object'
        ? raw.candyTierColors
        : {}),
    },
    starTierColors: {
      ...(defaults.starTierColors || {}),
      ...(raw.starTierColors && typeof raw.starTierColors === 'object'
        ? raw.starTierColors
        : {}),
    },
    customDreamNames:
      raw.customDreamNames && typeof raw.customDreamNames === 'object'
        ? raw.customDreamNames
        : defaults.customDreamNames,
    customCandyNames:
      raw.customCandyNames && typeof raw.customCandyNames === 'object'
        ? raw.customCandyNames
        : defaults.customCandyNames,
    customStarNames:
      raw.customStarNames && typeof raw.customStarNames === 'object'
        ? raw.customStarNames
        : defaults.customStarNames,
    customDreamSwatches: Array.isArray(raw.customDreamSwatches)
      ? raw.customDreamSwatches
      : defaults.customDreamSwatches,
    customCandySwatches: Array.isArray(raw.customCandySwatches)
      ? raw.customCandySwatches
      : Array.isArray(raw.secondaryHeartSwatches)
        ? raw.secondaryHeartSwatches
        : defaults.customCandySwatches,
    customStarSwatches: Array.isArray(raw.customStarSwatches)
      ? raw.customStarSwatches
      : defaults.customStarSwatches,
    secondaryHeartSwatches: Array.isArray(raw.secondaryHeartSwatches)
      ? raw.secondaryHeartSwatches
      : defaults.secondaryHeartSwatches,
    activityStats: {
      ...defaults.activityStats,
      ...(raw.activityStats && typeof raw.activityStats === 'object' ? raw.activityStats : {}),
    },
    dailyQuests:
      Array.isArray(raw.dailyQuests) && raw.dailyQuests.length > 0
        ? raw.dailyQuests.map(normalizeDailyQuestRewards)
        : defaults.dailyQuests,
    spirits: normalizedSpirits,
    activeSpiritId: resolvedActiveSpiritId,
    gardenSpiritId: resolvedGardenSpiritId,
    musicTracks: Array.isArray(raw.musicTracks) ? raw.musicTracks : defaults.musicTracks,
    inventory: Array.isArray(raw.inventory) ? raw.inventory : defaults.inventory,
    farmPlots: normalizeFarmPlots(raw.farmPlots),
    ownedFarmDecors:
      raw.ownedFarmDecors && typeof raw.ownedFarmDecors === 'object'
        ? raw.ownedFarmDecors
        : {},
    placedFarmDecors: Array.isArray(raw.placedFarmDecors) ? raw.placedFarmDecors : [],
    giftBoxHistory: Array.isArray(raw.giftBoxHistory) ? raw.giftBoxHistory : [],
    roomLayouts:
      Array.isArray(raw.roomLayouts) && raw.roomLayouts.length > 0
        ? raw.roomLayouts
        : defaults.roomLayouts,
    ownedPokemonIds: Array.isArray(raw.ownedPokemonIds)
      ? raw.ownedPokemonIds
      : defaults.ownedPokemonIds,
    favoritePokemonIds: Array.isArray(raw.favoritePokemonIds)
      ? raw.favoritePokemonIds
      : defaults.favoritePokemonIds,
    favoriteTrackIds: Array.isArray(raw.favoriteTrackIds)
      ? raw.favoriteTrackIds
      : defaults.favoriteTrackIds,
    deletedPresetTrackIds: Array.isArray(raw.deletedPresetTrackIds)
      ? raw.deletedPresetTrackIds
      : defaults.deletedPresetTrackIds,
    deletedTrackIds: Array.isArray(raw.deletedTrackIds)
      ? raw.deletedTrackIds
      : [],
    prompts: normalizeLockedPrompts(
      Array.isArray(raw.prompts) ? raw.prompts : defaults.prompts
    ),
    customCharacterImages: Array.isArray(raw.customCharacterImages)
      ? raw.customCharacterImages
      : defaults.customCharacterImages,
    customMilkTeas: Array.isArray(raw.customMilkTeas)
      ? raw.customMilkTeas.filter(
          (entry) =>
            entry &&
            typeof entry === 'object' &&
            typeof entry.id === 'string' &&
            typeof entry.name === 'string' &&
            entry.design &&
            typeof entry.design === 'object'
        )
      : [],
    ...(() => {
      const sanitizedOwnedFrames = Array.from(
        new Set(
          [
            ...(Array.isArray(raw.ownedAvatarFrames) ? raw.ownedAvatarFrames : []),
            ...(Array.isArray(extraRecovery?.fallbackOwnedFrames) ? extraRecovery.fallbackOwnedFrames : []),
            ...(Array.isArray(extraRecovery?.accountFrameIds) ? extraRecovery.accountFrameIds : []),
            ...(vault?.ownedAvatarFrames || []),
            raw.equippedAvatarFrameId,
            extraRecovery?.fallbackEquippedFrameId,
            vault?.equippedAvatarFrameId,
          ]
            .map((id) => (typeof id === 'string' || typeof id === 'number' ? String(id) : ''))
            .filter((id) => id && AVATAR_FRAMES_BY_ID.has(id))
        )
      );
      const sanitizedEquippedFrame =
        typeof raw.equippedAvatarFrameId === 'string' &&
        sanitizedOwnedFrames.includes(raw.equippedAvatarFrameId)
          ? raw.equippedAvatarFrameId
          : typeof extraRecovery?.fallbackEquippedFrameId === 'string' &&
              sanitizedOwnedFrames.includes(extraRecovery.fallbackEquippedFrameId)
            ? extraRecovery.fallbackEquippedFrameId
            : vault?.equippedAvatarFrameId &&
                sanitizedOwnedFrames.includes(vault.equippedAvatarFrameId)
              ? vault.equippedAvatarFrameId
              : null;
      const sanitizedMemoryBadges: Record<string, number> = {};
      if (raw.memoryBadges && typeof raw.memoryBadges === 'object') {
        for (const [bId, ts] of Object.entries(raw.memoryBadges)) {
          if (typeof ts === 'number' && Number.isFinite(ts) && ts > 0) {
            sanitizedMemoryBadges[bId] = ts;
          }
        }
      }
      const draftState: EntertainmentState = {
        ...defaults,
        ...raw,
        checkInMonth: currentMonthKey,
        checkedDays: normalizedCheckedDays,
        checkedDaysByMonth: sanitizedByMonth,
        checkInStreak: resolvedCheckInStreak,
        badges: Array.isArray(raw.badges) ? raw.badges : defaults.badges,
        memoryBadges: sanitizedMemoryBadges,
        ownedAvatarFrames: sanitizedOwnedFrames,
        equippedAvatarFrameId: sanitizedEquippedFrame,
      };
      const evaluated = evaluateMemoryBadges(draftState);
      return {
        memoryBadges: evaluated.nextMemoryBadges,
        badges: evaluated.nextBadges,
        ownedAvatarFrames: sanitizedOwnedFrames,
        equippedAvatarFrameId: sanitizedEquippedFrame,
      };
    })(),
    luckyGiftDate: typeof raw.luckyGiftDate === 'string' ? raw.luckyGiftDate : '',
    luckyGiftClaimedAccountDates:
      raw.luckyGiftClaimedAccountDates && typeof raw.luckyGiftClaimedAccountDates === 'object'
        ? { ...raw.luckyGiftClaimedAccountDates }
        : {},
    luckyGiftLastReward:
      raw.luckyGiftLastReward && typeof raw.luckyGiftLastReward === 'object'
        ? raw.luckyGiftLastReward
        : null,
    luckyGiftHistory: Array.isArray(raw.luckyGiftHistory)
      ? raw.luckyGiftHistory.slice(0, 30)
      : [],
    sparkleMagicEnabled:
      typeof raw.sparkleMagicEnabled === 'boolean' ? raw.sparkleMagicEnabled : true,
  };
}

export const dbService = {
  readSyncDeletedCollectionIds(): string[] {
    return sanitizeDeletedCollectionIds(readLocalFallback<string[]>('deleted_collection_ids'));
  },

  async loadAll(): Promise<BakeryDatabaseState> {
    const raw = await idbGetMany([
      'characters',
      'collections',
      'deleted_collection_ids',
      'worlds',
      'tags',
      'deleted_tag_names',
      'templates',
      'chats',
      'settings',
      'entertainment',
      'backups',
      'device_user_accounts_v1',
    ]);

    const characters = Array.isArray(raw.characters) ? (raw.characters as Character[]) : undefined;
    const fallbackCollections = readLocalFallback<CollectionItem[]>('collections');
    const collections = Array.isArray(raw.collections)
      ? (raw.collections as CollectionItem[])
      : Array.isArray(fallbackCollections)
        ? fallbackCollections
        : undefined;
    const deletedCollectionIds = sanitizeDeletedCollectionIds([
      ...(Array.isArray(raw.deleted_collection_ids) ? (raw.deleted_collection_ids as string[]) : []),
      ...(readLocalFallback<string[]>('deleted_collection_ids') || []),
    ]);
    const resolvedCollections = filterDeletedCollections(
      collections ?? DEFAULT_COLLECTIONS,
      deletedCollectionIds
    );
    const worlds = Array.isArray(raw.worlds) ? (raw.worlds as WorldItem[]) : undefined;
    const tags = Array.isArray(raw.tags) ? (raw.tags as TagItem[]) : undefined;
    const deletedTagNamesRaw = Array.isArray(raw.deleted_tag_names)
      ? (raw.deleted_tag_names as string[])
      : undefined;
    const templates = Array.isArray(raw.templates)
      ? (raw.templates as CharacterTemplate[])
      : undefined;
    const chats = Array.isArray(raw.chats) ? (raw.chats as ChatSession[]) : undefined;
    const settings =
      (raw.settings as AppSettings | undefined) ??
      readLocalFallback<AppSettings>('settings');
    const fallbackEntertainment = readLocalFallback<Partial<EntertainmentState>>('entertainment');
    const entertainment =
      (raw.entertainment as Partial<EntertainmentState> | undefined) ??
      fallbackEntertainment;
    const permanentVault = readPermanentProgressVault();
    const rawAccountStore = raw.device_user_accounts_v1 as Partial<DeviceUserAccountStore> | undefined;
    const accountFrameIds =
      rawAccountStore && Array.isArray(rawAccountStore.accounts)
        ? rawAccountStore.accounts.map((acc) => acc?.frameId)
        : [];
    const backups = Array.isArray(raw.backups) ? (raw.backups as BackupSnapshot[]) : undefined;

    const deletedTagNames = Array.isArray(deletedTagNamesRaw)
      ? Array.from(new Set(deletedTagNamesRaw.map((n) => String(n).trim().toLowerCase()).filter(Boolean)))
      : [];

    const mergedTags = mergeAndDedupeTags(tags, deletedTagNames);
    const tagsChanged =
      !tags ||
      mergedTags.length !== tags.length ||
      mergedTags.some((t, i) => tags[i]?.id !== t.id || tags[i]?.name !== t.name);
    const collectionsChanged =
      !Array.isArray(raw.collections) ||
      resolvedCollections.length !== (raw.collections as CollectionItem[]).length;

    const initial: BakeryDatabaseState = {
      characters: characters ?? DEFAULT_DEMO_CHARACTERS,
      collections: resolvedCollections,
      deletedCollectionIds,
      worlds: worlds ?? DEFAULT_WORLDS,
      tags: mergedTags,
      deletedTagNames,
      templates: templates ?? DEFAULT_TEMPLATES,
      chats: chats ?? [],
      settings: settings
        ? {
            ...DEFAULT_SETTINGS,
            ...settings,
            customTheme: {
              ...DEFAULT_SETTINGS.customTheme,
              ...(settings.customTheme || {}),
              savedColors: Array.isArray(settings.customTheme?.savedColors)
                ? settings.customTheme.savedColors
                : DEFAULT_SETTINGS.customTheme.savedColors,
            },
            customText: {
              ...(DEFAULT_SETTINGS.customText || {
                enabled: false,
                textHex: '#1e40af',
                savedTextColors: ['#1e40af', '#d93b68', '#6d28d9', '#0f766e', '#b45309', '#3d222c'],
                fontId: 'quicksand',
              }),
              ...(settings.customText || {}),
              savedTextColors: Array.isArray(settings.customText?.savedTextColors)
                ? settings.customText.savedTextColors
                : DEFAULT_SETTINGS.customText?.savedTextColors || [],
            },
            activeSquirrelThemeId:
              typeof settings.activeSquirrelThemeId === 'string'
                ? settings.activeSquirrelThemeId
                : DEFAULT_SETTINGS.activeSquirrelThemeId,
            squirrelThemeOverrides:
              settings.squirrelThemeOverrides && typeof settings.squirrelThemeOverrides === 'object'
                ? settings.squirrelThemeOverrides
                : {},
            customSquirrelThemes: Array.isArray(settings.customSquirrelThemes)
              ? settings.customSquirrelThemes
              : [],
            profile: { ...DEFAULT_SETTINGS.profile, ...(settings.profile || {}) },
            randomBg: { ...DEFAULT_SETTINGS.randomBg, ...(settings.randomBg || {}) },
          }
        : DEFAULT_SETTINGS,
      entertainment: normalizeEntertainmentState(entertainment, {
        fallbackOwnedFrames: [
          ...(Array.isArray(fallbackEntertainment?.ownedAvatarFrames)
            ? fallbackEntertainment.ownedAvatarFrames
            : []),
          ...(permanentVault?.ownedAvatarFrames || []),
        ],
        fallbackEquippedFrameId:
          fallbackEntertainment?.equippedAvatarFrameId ??
          permanentVault?.equippedAvatarFrameId,
        accountFrameIds,
        extraCheckedDaysByMonth: {
          ...(fallbackEntertainment?.checkedDaysByMonth || {}),
          ...(permanentVault?.checkedDaysByMonth || {}),
        },
        extraCheckInStreak: Math.max(
          typeof fallbackEntertainment?.checkInStreak === 'number'
            ? fallbackEntertainment.checkInStreak
            : 0,
          permanentVault?.checkInStreak ?? 0
        ),
      }),
      backups: backups ?? [],
    };

    writePermanentProgressVault(initial.entertainment);

    // Persist seeded defaults asynchronously in a single batch so loadAll returns immediately
    const seeds: Array<[string, unknown]> = [];
    if (!characters) seeds.push(['characters', initial.characters]);
    if (collectionsChanged) seeds.push(['collections', initial.collections]);
    if (deletedCollectionIds.length > 0 && !Array.isArray(raw.deleted_collection_ids)) {
      seeds.push(['deleted_collection_ids', deletedCollectionIds]);
    }
    if (!worlds) seeds.push(['worlds', initial.worlds]);
    if (tagsChanged) seeds.push(['tags', initial.tags]);
    if (!templates) seeds.push(['templates', initial.templates]);
    if (!settings) seeds.push(['settings', initial.settings]);
    const rawOwnedFrameCount = Array.isArray(entertainment?.ownedAvatarFrames)
      ? entertainment.ownedAvatarFrames.length
      : 0;
    const rawCheckedTotal = entertainment?.checkedDaysByMonth
      ? Object.values(entertainment.checkedDaysByMonth).reduce(
          (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
          0
        )
      : Array.isArray(entertainment?.checkedDays)
        ? entertainment.checkedDays.length
        : 0;
    const initialCheckedTotal = initial.entertainment.checkedDaysByMonth
      ? Object.values(initial.entertainment.checkedDaysByMonth).reduce(
          (sum, arr) => sum + arr.length,
          0
        )
      : initial.entertainment.checkedDays.length;
    const entertainmentRestored =
      !raw.entertainment ||
      !entertainment ||
      (typeof entertainment.exp === 'number' && entertainment.exp < 43350) ||
      entertainment.level !== initial.entertainment.level ||
      entertainment.coins !== initial.entertainment.coins ||
      entertainment.secondaryHeartCoins !== initial.entertainment.secondaryHeartCoins ||
      (initial.entertainment.ownedAvatarFrames?.length ?? 0) !== rawOwnedFrameCount ||
      initialCheckedTotal !== rawCheckedTotal ||
      initial.entertainment.checkInStreak !== (entertainment.checkInStreak ?? 0);
    if (entertainmentRestored) {
      seeds.push(['entertainment', initial.entertainment]);
    }
    if (seeds.length > 0) {
      void idbSetMany(seeds);
    }

    return initial;
  },

  saveCharacters: (data: Character[]) => idbSet('characters', data),
  saveCollections: (data: CollectionItem[]) => idbSet('collections', data),
  saveDeletedCollectionIds: (data: string[]) => idbSet('deleted_collection_ids', data),
  saveWorlds: (data: WorldItem[]) => idbSet('worlds', data),
  saveTags: (data: TagItem[]) => idbSet('tags', data),
  saveDeletedTagNames: (data: string[]) => idbSet('deleted_tag_names', data),
  saveTemplates: (data: CharacterTemplate[]) => idbSet('templates', data),
  saveChats: (data: ChatSession[]) => idbSet('chats', data),
  saveSettings: (data: AppSettings) => idbSet('settings', data),
  saveEntertainment: (data: EntertainmentState) => idbSet('entertainment', data),
  saveBackups: (data: BackupSnapshot[]) => idbSet('backups', data),

  saveEditorDraft: (draft: Character | null) => idbSet('editor_draft', draft),
  loadEditorDraft: () => idbGet<Character | null>('editor_draft'),

  // Strictly IndexedDB-only device user accounts (zero localStorage, zero backend, zero storage quota)
  async loadDeviceUserAccounts(): Promise<DeviceUserAccountStore> {
    try {
      const db = await openDB();
      return await new Promise<DeviceUserAccountStore>((resolve) => {
        const tx = db.transaction(STORE_KV, 'readonly');
        const req = tx.objectStore(STORE_KV).get('device_user_accounts_v1');
        req.onsuccess = () => {
          const val = req.result as Partial<DeviceUserAccountStore> | undefined;
          if (val && Array.isArray(val.accounts)) {
            resolve({
              activeAccountId: typeof val.activeAccountId === 'string' ? val.activeAccountId : null,
              accounts: val.accounts,
            });
          } else {
            resolve({ activeAccountId: null, accounts: [] });
          }
        };
        req.onerror = () => resolve({ activeAccountId: null, accounts: [] });
      });
    } catch {
      return { activeAccountId: null, accounts: [] };
    }
  },

  async saveDeviceUserAccounts(storeData: DeviceUserAccountStore): Promise<void> {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_KV, 'readwrite');
        tx.objectStore(STORE_KV).put(storeData, 'device_user_accounts_v1');
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('Không thể lưu tài khoản trên thiết bị.'));
      });
    } catch {
      // Keep running gracefully in memory if browser restricts IndexedDB
    }
  },

  estimateBytes(obj: unknown): number {
    try {
      return new Blob([JSON.stringify(obj)]).size;
    } catch {
      return JSON.stringify(obj).length * 2;
    }
  },
};
