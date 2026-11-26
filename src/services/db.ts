import type {
  AppSettings,
  BackupSnapshot,
  Character,
  CharacterTemplate,
  ChatSession,
  CollectionItem,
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
  isCheckInDateUnlocked,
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
  if (key !== 'entertainment' && key !== 'settings') return;
  if (typeof window === 'undefined') return;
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

export function normalizeEntertainmentState(
  raw?: Partial<EntertainmentState> | null
): EntertainmentState {
  const defaults = createDefaultEntertainmentState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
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
    const match = /^(\d{4})-(\d{2})$/.exec(String(monthKey || '').trim());
    if (!match || !Array.isArray(days)) return;
    const y = Number(match[1]);
    const m = Number(match[2]);
    if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) return;
    const prevSet = new Set(sanitizedByMonth[monthKey] || []);
    for (const d of days) {
      const num = Number(d);
      if (Number.isInteger(num) && isCheckInDateUnlocked(y, m, num, now)) {
        prevSet.add(num);
      }
    }
    sanitizedByMonth[monthKey] = Array.from(prevSet).sort((a, b) => a - b);
  };

  if (raw.checkedDaysByMonth && typeof raw.checkedDaysByMonth === 'object') {
    for (const [mKey, days] of Object.entries(raw.checkedDaysByMonth)) {
      appendDaysForMonth(mKey, days);
    }
  }
  if (typeof raw.checkInMonth === 'string' && Array.isArray(raw.checkedDays)) {
    appendDaysForMonth(raw.checkInMonth, raw.checkedDays);
  }
  if (!sanitizedByMonth[currentMonthKey]) {
    sanitizedByMonth[currentMonthKey] = [];
  }

  const normalizedCheckedDays = sanitizedByMonth[currentMonthKey];
  const totalYearChecked = Object.entries(sanitizedByMonth).reduce((sum, [mKey, arr]) => {
    return mKey.startsWith(`${currentYear}-`) ? sum + arr.length : sum;
  }, 0);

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
    checkInStreak: totalYearChecked,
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
    prompts: normalizeLockedPrompts(
      Array.isArray(raw.prompts) ? raw.prompts : defaults.prompts
    ),
    customCharacterImages: Array.isArray(raw.customCharacterImages)
      ? raw.customCharacterImages
      : defaults.customCharacterImages,
    ...(() => {
      const sanitizedOwnedFrames = Array.isArray(raw.ownedAvatarFrames)
        ? Array.from(
            new Set(
              raw.ownedAvatarFrames
                .map((id) => String(id))
                .filter((id) => AVATAR_FRAMES_BY_ID.has(id))
            )
          )
        : [];
      const sanitizedEquippedFrame =
        typeof raw.equippedAvatarFrameId === 'string' &&
        sanitizedOwnedFrames.includes(raw.equippedAvatarFrameId)
          ? raw.equippedAvatarFrameId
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
        checkInStreak: totalYearChecked,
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
  };
}

export const dbService = {
  async loadAll(): Promise<BakeryDatabaseState> {
    const raw = await idbGetMany([
      'characters',
      'collections',
      'worlds',
      'tags',
      'deleted_tag_names',
      'templates',
      'chats',
      'settings',
      'entertainment',
      'backups',
    ]);

    const characters = Array.isArray(raw.characters) ? (raw.characters as Character[]) : undefined;
    const collections = Array.isArray(raw.collections)
      ? (raw.collections as CollectionItem[])
      : undefined;
    const worlds = Array.isArray(raw.worlds) ? (raw.worlds as WorldItem[]) : undefined;
    const tags = Array.isArray(raw.tags) ? (raw.tags as TagItem[]) : undefined;
    const deletedTagNamesRaw = Array.isArray(raw.deleted_tag_names)
      ? (raw.deleted_tag_names as string[])
      : undefined;
    const templates = Array.isArray(raw.templates)
      ? (raw.templates as CharacterTemplate[])
      : undefined;
    const chats = Array.isArray(raw.chats) ? (raw.chats as ChatSession[]) : undefined;
    const settings = raw.settings as AppSettings | undefined;
    const entertainment = raw.entertainment as Partial<EntertainmentState> | undefined;
    const backups = Array.isArray(raw.backups) ? (raw.backups as BackupSnapshot[]) : undefined;

    const deletedTagNames = Array.isArray(deletedTagNamesRaw)
      ? Array.from(new Set(deletedTagNamesRaw.map((n) => String(n).trim().toLowerCase()).filter(Boolean)))
      : [];

    const mergedTags = mergeAndDedupeTags(tags, deletedTagNames);
    const tagsChanged =
      !tags ||
      mergedTags.length !== tags.length ||
      mergedTags.some((t, i) => tags[i]?.id !== t.id || tags[i]?.name !== t.name);

    const initial: BakeryDatabaseState = {
      characters: characters ?? DEFAULT_DEMO_CHARACTERS,
      collections: collections ?? DEFAULT_COLLECTIONS,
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
            profile: { ...DEFAULT_SETTINGS.profile, ...(settings.profile || {}) },
            randomBg: { ...DEFAULT_SETTINGS.randomBg, ...(settings.randomBg || {}) },
          }
        : DEFAULT_SETTINGS,
      entertainment: normalizeEntertainmentState(entertainment),
      backups: backups ?? [],
    };

    // Persist seeded defaults asynchronously in a single batch so loadAll returns immediately
    const seeds: Array<[string, unknown]> = [];
    if (!characters) seeds.push(['characters', initial.characters]);
    if (!collections) seeds.push(['collections', initial.collections]);
    if (!worlds) seeds.push(['worlds', initial.worlds]);
    if (tagsChanged) seeds.push(['tags', initial.tags]);
    if (!templates) seeds.push(['templates', initial.templates]);
    if (!settings) seeds.push(['settings', initial.settings]);
    const entertainmentRestored =
      !entertainment ||
      (typeof entertainment.exp === 'number' && entertainment.exp < 43350) ||
      entertainment.level !== initial.entertainment.level ||
      entertainment.coins !== initial.entertainment.coins ||
      entertainment.secondaryHeartCoins !== initial.entertainment.secondaryHeartCoins;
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

  estimateBytes(obj: unknown): number {
    try {
      return new Blob([JSON.stringify(obj)]).size;
    } catch {
      return JSON.stringify(obj).length * 2;
    }
  },
};
