import type {
  AppSettings,
  BackupSnapshot,
  Character,
  CharacterTemplate,
  ChatSession,
  CinemaMovie,
  CollectionItem,
  CustomCharImage,
  DeviceUserAccountStore,
  EntertainmentState,
  PromptItem,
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
import { getLevelFromExp, getTotalExpForLevel, MAX_ENTERTAINMENT_LEVEL } from '../utils/levelSystem';
const TARGET_SYNC_MIN_EXP = getTotalExpForLevel(430);
import { normalizeLockedPrompts } from '../utils/promptOrder';
import { deduplicateSpirits } from '../data/spiritCatalog';
import { evaluateMemoryBadges } from '../data/memoryBadgesData';
import { AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';

const DB_NAME = 'tiem_banh_giac_mo_db';
const DB_VERSION = 1;
const STORE_KV = 'kv_store';

export interface BakeryDatabaseState {
  characters: Character[];
  deletedCharacterIds: string[];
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
export const PERMANENT_THEME_VAULT_KEY = 'tbgm_permanent_theme_vault_v1';
export const PERMANENT_PROMPTS_VAULT_KEY = 'tbgm_permanent_prompts_vault_v1';
export const PERMANENT_TAGS_VAULT_KEY = 'tbgm_permanent_tags_vault_v1';
export const PERMANENT_DELETED_CHARS_KEY = 'tbgm_deleted_character_ids_v1';

export interface PermanentTagsVault {
  tags: TagItem[];
  deletedTagNames: string[];
  updatedAt: number;
}

export function readTagsVault(): PermanentTagsVault | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PERMANENT_TAGS_VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PermanentTagsVault>;
    if (!parsed || typeof parsed !== 'object') return null;
    const removedSet = new Set(PERMANENTLY_REMOVED_TAG_NAMES.map((n) => n.toLowerCase()));
    const deletedTagNames = Array.isArray(parsed.deletedTagNames)
      ? Array.from(
          new Set(
            parsed.deletedTagNames
              .map((n) => String(n).trim().toLowerCase())
              .filter(Boolean)
          )
        )
      : [];
    const deletedSet = new Set([...removedSet, ...deletedTagNames]);
    const tags = Array.isArray(parsed.tags)
      ? parsed.tags.filter(
          (t): t is TagItem =>
            Boolean(
              t &&
                typeof t === 'object' &&
                typeof t.name === 'string' &&
                t.name.trim() &&
                !deletedSet.has(t.name.trim().toLowerCase())
            )
        )
      : [];
    return {
      tags,
      deletedTagNames,
      updatedAt:
        typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)
          ? parsed.updatedAt
          : Date.now(),
    };
  } catch {
    return null;
  }
}

export function writeTagsVault(
  tags?: TagItem[],
  deletedTagNames?: string[],
  updatedAt?: number
): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readTagsVault();
    const removedSet = new Set(PERMANENTLY_REMOVED_TAG_NAMES.map((n) => n.toLowerCase()));
    const rawDeleted = deletedTagNames ?? existing?.deletedTagNames ?? [];
    const cleanDeleted = Array.from(
      new Set(
        rawDeleted
          .map((n) => String(n).trim().toLowerCase())
          .filter((n) => Boolean(n && !removedSet.has(n)))
      )
    );
    const deletedSet = new Set([...removedSet, ...cleanDeleted]);
    const rawTags = tags ?? existing?.tags ?? [];
    const seen = new Set<string>();
    const cleanTags: TagItem[] = [];
    for (const item of rawTags) {
      if (!item || typeof item !== 'object' || typeof item.name !== 'string') continue;
      const cleanName = item.name.trim();
      if (!cleanName) continue;
      const key = cleanName.toLowerCase();
      if (deletedSet.has(key) || seen.has(key)) continue;
      seen.add(key);
      cleanTags.push({
        id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `tag-${key}`,
        name: cleanName,
        icon: typeof item.icon === 'string' ? item.icon : '',
        color: typeof item.color === 'string' && item.color.trim() ? item.color.trim() : '#ffd6e4',
        isGenre: Boolean(item.isGenre),
      });
    }
    const resolvedTs =
      typeof updatedAt === 'number' && Number.isFinite(updatedAt) && updatedAt > 0
        ? Math.floor(updatedAt)
        : Date.now();
    const payload: PermanentTagsVault = {
      tags: cleanTags,
      deletedTagNames: cleanDeleted,
      updatedAt: resolvedTs,
    };
    window.localStorage.setItem(PERMANENT_TAGS_VAULT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export interface PermanentPromptsVault {
  prompts: PromptItem[];
  deletedPromptIds: string[];
  updatedAt: number;
}

export function sanitizeIdList(raw: unknown, maxLen = 1000): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || clean.length > 160 || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= maxLen) break;
  }
  return out;
}

export function readPromptsVault(): PermanentPromptsVault | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PERMANENT_PROMPTS_VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PermanentPromptsVault>;
    if (!parsed || typeof parsed !== 'object') return null;
    const prompts = Array.isArray(parsed.prompts)
      ? parsed.prompts.filter(
          (p): p is PromptItem =>
            Boolean(p && typeof p === 'object' && typeof p.id === 'string' && typeof p.title === 'string')
        )
      : [];
    const deletedPromptIds = sanitizeIdList(parsed.deletedPromptIds, 1000);
    return {
      prompts,
      deletedPromptIds,
      updatedAt:
        typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)
          ? parsed.updatedAt
          : Date.now(),
    };
  } catch {
    return null;
  }
}

let lastWrittenPromptsRef: PromptItem[] | null = null;
let lastWrittenDeletedPromptIdsRef: string[] | null = null;

export function writePromptsVault(
  prompts: PromptItem[],
  deletedPromptIds: string[] = []
): void {
  if (typeof window === 'undefined') return;
  if (prompts === lastWrittenPromptsRef && deletedPromptIds === lastWrittenDeletedPromptIdsRef) {
    return;
  }
  try {
    const cleanDeleted = sanitizeIdList(deletedPromptIds, 1000);
    const deletedSet = new Set(cleanDeleted);
    const cleanPrompts = normalizeLockedPrompts(
      prompts.filter(
        (p) => Boolean(p && typeof p === 'object' && typeof p.id === 'string' && !deletedSet.has(p.id))
      )
    );
    const payload: PermanentPromptsVault = {
      prompts: cleanPrompts,
      deletedPromptIds: cleanDeleted,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(PERMANENT_PROMPTS_VAULT_KEY, JSON.stringify(payload));
    lastWrittenPromptsRef = prompts;
    lastWrittenDeletedPromptIdsRef = deletedPromptIds;
  } catch {
    // ignore storage quota errors
  }
}

export function mergePromptLists(
  lists: Array<PromptItem[] | undefined | null>,
  deletedPromptIds: string[] = []
): PromptItem[] {
  const deletedSet = new Set(sanitizeIdList(deletedPromptIds, 1000));
  const byId = new Map<string, PromptItem>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
      const id = item.id.trim();
      if (!id || deletedSet.has(id)) continue;
      const prev = byId.get(id);
      if (!prev) {
        byId.set(id, item);
      } else {
        const prevTs = Math.max(prev.updatedAt || 0, prev.createdAt || 0);
        const nextTs = Math.max(item.updatedAt || 0, item.createdAt || 0);
        if (nextTs > prevTs) {
          byId.set(id, {
            ...item,
            useCount: Math.max(prev.useCount || 0, item.useCount || 0),
          });
        } else if (nextTs === prevTs) {
          // Prefer whichever has richer content / higher useCount
          const prevLen = (prev.content || '').length + (prev.title || '').length;
          const nextLen = (item.content || '').length + (item.title || '').length;
          const winner = nextLen > prevLen ? item : prev;
          byId.set(id, {
            ...winner,
            useCount: Math.max(prev.useCount || 0, item.useCount || 0),
          });
        } else {
          byId.set(id, {
            ...prev,
            useCount: Math.max(prev.useCount || 0, item.useCount || 0),
          });
        }
      }
    }
  }
  return normalizeLockedPrompts(Array.from(byId.values()));
}

export function mergeCustomCharImages(
  lists: Array<CustomCharImage[] | undefined | null>,
  deletedImageIds: string[] = []
): CustomCharImage[] {
  const deletedSet = new Set(sanitizeIdList(deletedImageIds, 1000));
  const byId = new Map<string, CustomCharImage>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
      const id = item.id.trim();
      if (!id || deletedSet.has(id)) continue;
      const prev = byId.get(id);
      if (!prev || (item.updatedAt || 0) >= (prev.updatedAt || 0)) {
        byId.set(id, item);
      }
    }
  }
  return Array.from(byId.values()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function getMovieSortTimestamp(movie: CinemaMovie, fallbackIdx = 0): number {
  if (typeof movie.updatedAt === 'number' && Number.isFinite(movie.updatedAt) && movie.updatedAt > 0) {
    return Math.floor(movie.updatedAt);
  }
  const tsMatch = /^mov-(\d{10,})$/.exec(movie.id);
  if (tsMatch) {
    const parsed = Number(tsMatch[1]);
    if (Number.isFinite(parsed)) return parsed;
  }
  // Keep preset movies mov-1 / mov-2 after user-added movies
  return Math.max(0, 1000 - fallbackIdx);
}

export function mergeMovieLists(
  lists: Array<CinemaMovie[] | undefined | null>,
  deletedMovieIds: string[] = []
): CinemaMovie[] {
  const deletedSet = new Set(sanitizeIdList(deletedMovieIds, 500));
  const byId = new Map<string, { movie: CinemaMovie; ts: number; idx: number }>();
  let orderCounter = 0;

  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
      const id = item.id.trim();
      if (!id || deletedSet.has(id) || typeof item.title !== 'string') continue;
      const idx = orderCounter++;
      const ts = getMovieSortTimestamp(item, idx);
      const prev = byId.get(id);
      if (!prev) {
        byId.set(id, { movie: { ...item, id }, ts, idx });
      } else {
        const prevLen =
          (prev.movie.description || '').length +
          (prev.movie.youtubeUrl || '').length +
          (prev.movie.title || '').length;
        const nextLen =
          (item.description || '').length +
          (item.youtubeUrl || '').length +
          (item.title || '').length;
        const chooseIncoming = ts > prev.ts || (ts === prev.ts && nextLen >= prevLen);
        byId.set(id, {
          movie: chooseIncoming ? { ...prev.movie, ...item, id } : { ...item, ...prev.movie, id },
          ts: Math.max(prev.ts, ts),
          idx: prev.idx,
        });
      }
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => (b.ts !== a.ts ? b.ts - a.ts : a.idx - b.idx))
    .map((entry) => entry.movie);
}

export function readDeletedCharacterIdsSync(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const direct = window.localStorage.getItem(PERMANENT_DELETED_CHARS_KEY);
    const parsedDirect = direct ? (JSON.parse(direct) as unknown) : [];
    const fallback = readLocalFallback<string[]>('deleted_character_ids') || [];
    return sanitizeIdList([...(Array.isArray(parsedDirect) ? parsedDirect : []), ...fallback], 1000);
  } catch {
    return sanitizeIdList(readLocalFallback<string[]>('deleted_character_ids'), 1000);
  }
}

export function writeDeletedCharacterIdsSync(ids: string[]): void {
  if (typeof window === 'undefined') return;
  const clean = sanitizeIdList(ids, 1000);
  try {
    window.localStorage.setItem(PERMANENT_DELETED_CHARS_KEY, JSON.stringify(clean));
    window.localStorage.setItem('tbgm_fallback_deleted_character_ids', JSON.stringify(clean));
  } catch {
    // ignore quota errors
  }
}

export function mergeCharacterLists(
  lists: Array<Character[] | undefined | null>,
  deletedCharacterIds: string[] = [],
  localFavoriteIds?: Set<string>
): Character[] {
  const deletedSet = new Set(sanitizeIdList(deletedCharacterIds, 1000));
  const byId = new Map<string, Character>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const char of list) {
      if (!char || typeof char !== 'object' || typeof char.id !== 'string') continue;
      const id = char.id.trim();
      if (!id || deletedSet.has(id)) continue;
      const prev = byId.get(id);
      if (!prev) {
        byId.set(id, {
          ...char,
          favorite: localFavoriteIds?.has(id) ? true : Boolean(char.favorite),
        });
      } else {
        const prevTs = Math.max(prev.updatedAt || 0, prev.createdAt || 0);
        const nextTs = Math.max(char.updatedAt || 0, char.createdAt || 0);
        const winner = nextTs > prevTs ? char : prev;
        const fav = Boolean(prev.favorite || char.favorite || localFavoriteIds?.has(id));
        byId.set(id, { ...winner, favorite: fav });
      }
    }
  }
  return Array.from(byId.values()).sort(
    (a, b) => Math.max(b.updatedAt || 0, b.createdAt || 0) - Math.max(a.updatedAt || 0, a.createdAt || 0)
  );
}

/**
 * Strip duplicate base64 avatar blobs inside character version history snapshots before network sync
 * so multi-character catalogs stay compact and never exceed Express payload limits.
 */
export function compactCharacterForSync(char: Character): Character {
  if (!Array.isArray(char.versions) || char.versions.length === 0) return char;
  const trimmedVersions = char.versions.slice(0, 6).map((ver) => {
    if (!ver || !ver.snapshot || typeof ver.snapshot !== 'object') return ver;
    const snapAvatar = typeof ver.snapshot.avatar === 'string' ? ver.snapshot.avatar : '';
    const isLargeBase64 = snapAvatar.startsWith('data:') && snapAvatar.length > 4000;
    if (!isLargeBase64) return ver;
    return {
      ...ver,
      snapshot: {
        ...ver.snapshot,
        avatar: '',
      },
    };
  });
  return {
    ...char,
    versions: trimmedVersions,
  };
}

export interface PermanentThemeVault {
  theme: 'light' | 'dark';
  accent: AppSettings['accent'];
  customTheme: AppSettings['customTheme'];
  customText?: AppSettings['customText'];
  activeSquirrelThemeId?: string;
  squirrelThemeOverrides?: AppSettings['squirrelThemeOverrides'];
  customSquirrelThemes?: AppSettings['customSquirrelThemes'];
  fontSize?: AppSettings['fontSize'];
  randomBg?: AppSettings['randomBg'];
  updatedAt: number;
}

export interface PermanentProgressVault {
  ownedAvatarFrames: string[];
  equippedAvatarFrameId: string | null;
  checkedDaysByMonth: Record<string, number[]>;
  checkInStreak: number;
  exp?: number;
  claimedLevelRewards?: number[];
  themeSettings?: PermanentThemeVault | null;
  updatedAt: number;
}

export function readThemeVault(): PermanentThemeVault | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PERMANENT_THEME_VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PermanentThemeVault>;
    if (!parsed || typeof parsed !== 'object') return null;
    const theme: 'light' | 'dark' = parsed.theme === 'dark' ? 'dark' : 'light';
    const accent =
      typeof parsed.accent === 'string' && parsed.accent
        ? (parsed.accent as AppSettings['accent'])
        : DEFAULT_SETTINGS.accent;
    const customTheme: AppSettings['customTheme'] = {
      ...DEFAULT_SETTINGS.customTheme,
      ...(parsed.customTheme || {}),
      savedColors: Array.isArray(parsed.customTheme?.savedColors)
        ? parsed.customTheme.savedColors
        : DEFAULT_SETTINGS.customTheme.savedColors,
    };
    const customText: AppSettings['customText'] = {
      ...(DEFAULT_SETTINGS.customText || {
        enabled: false,
        textHex: '#1e40af',
        savedTextColors: ['#1e40af', '#d93b68', '#6d28d9', '#0f766e', '#b45309', '#3d222c'],
        fontId: 'quicksand',
      }),
      ...(parsed.customText || {}),
      savedTextColors: Array.isArray(parsed.customText?.savedTextColors)
        ? parsed.customText.savedTextColors
        : DEFAULT_SETTINGS.customText?.savedTextColors || [],
    };
    return {
      theme,
      accent,
      customTheme,
      customText,
      activeSquirrelThemeId:
        typeof parsed.activeSquirrelThemeId === 'string' && parsed.activeSquirrelThemeId.trim()
          ? parsed.activeSquirrelThemeId.trim()
          : DEFAULT_SETTINGS.activeSquirrelThemeId,
      squirrelThemeOverrides:
        parsed.squirrelThemeOverrides && typeof parsed.squirrelThemeOverrides === 'object'
          ? parsed.squirrelThemeOverrides
          : {},
      customSquirrelThemes: Array.isArray(parsed.customSquirrelThemes)
        ? parsed.customSquirrelThemes
        : [],
      fontSize:
        parsed.fontSize === 'sm' || parsed.fontSize === 'lg' ? parsed.fontSize : 'md',
      randomBg:
        parsed.randomBg && typeof parsed.randomBg === 'object'
          ? { ...DEFAULT_SETTINGS.randomBg, ...parsed.randomBg }
          : DEFAULT_SETTINGS.randomBg,
      updatedAt:
        typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt) && parsed.updatedAt > 0
          ? parsed.updatedAt
          : Date.now(),
    };
  } catch {
    return null;
  }
}

export function writeThemeVault(
  settings: Partial<AppSettings> | PermanentThemeVault,
  explicitTimestamp?: number
): PermanentThemeVault {
  const prev = readThemeVault();
  const s = settings as Partial<AppSettings> & { updatedAt?: number };
  const resolvedUpdatedAt =
    typeof explicitTimestamp === 'number' && explicitTimestamp > 0
      ? explicitTimestamp
      : typeof s.themeVaultUpdatedAt === 'number' && s.themeVaultUpdatedAt > 0
        ? s.themeVaultUpdatedAt
        : typeof s.updatedAt === 'number' && s.updatedAt > 0
          ? s.updatedAt
          : prev?.updatedAt || Date.now();

  const nextVault: PermanentThemeVault = {
    theme: s.theme === 'dark' ? 'dark' : s.theme === 'light' ? 'light' : prev?.theme || DEFAULT_SETTINGS.theme,
    accent: s.accent || prev?.accent || DEFAULT_SETTINGS.accent,
    customTheme: {
      ...DEFAULT_SETTINGS.customTheme,
      ...(prev?.customTheme || {}),
      ...(s.customTheme || {}),
      savedColors: Array.isArray(s.customTheme?.savedColors)
        ? s.customTheme.savedColors
        : prev?.customTheme?.savedColors || DEFAULT_SETTINGS.customTheme.savedColors,
    },
    customText: {
      ...(DEFAULT_SETTINGS.customText || {
        enabled: false,
        textHex: '#1e40af',
        savedTextColors: ['#1e40af', '#d93b68', '#6d28d9', '#0f766e', '#b45309', '#3d222c'],
        fontId: 'quicksand',
      }),
      ...(prev?.customText || {}),
      ...(s.customText || {}),
      savedTextColors: Array.isArray(s.customText?.savedTextColors)
        ? s.customText.savedTextColors
        : prev?.customText?.savedTextColors || DEFAULT_SETTINGS.customText?.savedTextColors || [],
    },
    activeSquirrelThemeId:
      typeof s.activeSquirrelThemeId === 'string' && s.activeSquirrelThemeId.trim()
        ? s.activeSquirrelThemeId.trim()
        : prev?.activeSquirrelThemeId || DEFAULT_SETTINGS.activeSquirrelThemeId,
    squirrelThemeOverrides:
      s.squirrelThemeOverrides && typeof s.squirrelThemeOverrides === 'object'
        ? s.squirrelThemeOverrides
        : prev?.squirrelThemeOverrides || {},
    customSquirrelThemes: Array.isArray(s.customSquirrelThemes)
      ? s.customSquirrelThemes
      : prev?.customSquirrelThemes || [],
    fontSize: s.fontSize || prev?.fontSize || DEFAULT_SETTINGS.fontSize,
    randomBg:
      s.randomBg && typeof s.randomBg === 'object'
        ? { ...DEFAULT_SETTINGS.randomBg, ...(prev?.randomBg || {}), ...s.randomBg }
        : prev?.randomBg || DEFAULT_SETTINGS.randomBg,
    updatedAt: resolvedUpdatedAt,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PERMANENT_THEME_VAULT_KEY, JSON.stringify(nextVault));
    } catch {
      // ignore storage quota errors cleanly
    }
  }
  return nextVault;
}

export function mergeThemeVaultIntoSettings(
  baseSettings?: Partial<AppSettings> | null,
  vaultOverride?: PermanentThemeVault | null
): AppSettings {
  const vault = vaultOverride ?? readThemeVault();
  const base = baseSettings || {};
  const baseTs =
    typeof base.themeVaultUpdatedAt === 'number' && base.themeVaultUpdatedAt > 0
      ? base.themeVaultUpdatedAt
      : 0;
  const vaultTs = vault?.updatedAt || 0;
  const preferVault = Boolean(vault && (vaultTs >= baseTs || !baseSettings));
  const themeSource = preferVault && vault ? vault : base;

  const merged: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...base,
    theme:
      themeSource.theme === 'dark' || themeSource.theme === 'light'
        ? themeSource.theme
        : DEFAULT_SETTINGS.theme,
    accent: themeSource.accent || DEFAULT_SETTINGS.accent,
    customTheme: {
      ...DEFAULT_SETTINGS.customTheme,
      ...(base.customTheme || {}),
      ...(themeSource.customTheme || {}),
      savedColors: Array.isArray(themeSource.customTheme?.savedColors)
        ? themeSource.customTheme.savedColors
        : Array.isArray(base.customTheme?.savedColors)
          ? base.customTheme.savedColors
          : DEFAULT_SETTINGS.customTheme.savedColors,
    },
    customText: {
      ...(DEFAULT_SETTINGS.customText || {
        enabled: false,
        textHex: '#1e40af',
        savedTextColors: ['#1e40af', '#d93b68', '#6d28d9', '#0f766e', '#b45309', '#3d222c'],
        fontId: 'quicksand',
      }),
      ...(base.customText || {}),
      ...(themeSource.customText || {}),
      savedTextColors: Array.isArray(themeSource.customText?.savedTextColors)
        ? themeSource.customText.savedTextColors
        : Array.isArray(base.customText?.savedTextColors)
          ? base.customText.savedTextColors
          : DEFAULT_SETTINGS.customText?.savedTextColors || [],
    },
    activeSquirrelThemeId:
      typeof themeSource.activeSquirrelThemeId === 'string' &&
      themeSource.activeSquirrelThemeId.trim()
        ? themeSource.activeSquirrelThemeId.trim()
        : DEFAULT_SETTINGS.activeSquirrelThemeId,
    squirrelThemeOverrides:
      themeSource.squirrelThemeOverrides && typeof themeSource.squirrelThemeOverrides === 'object'
        ? themeSource.squirrelThemeOverrides
        : base.squirrelThemeOverrides || {},
    customSquirrelThemes: Array.isArray(themeSource.customSquirrelThemes)
      ? themeSource.customSquirrelThemes
      : Array.isArray(base.customSquirrelThemes)
        ? base.customSquirrelThemes
        : [],
    fontSize: themeSource.fontSize || base.fontSize || DEFAULT_SETTINGS.fontSize,
    profile: { ...DEFAULT_SETTINGS.profile, ...(base.profile || {}) },
    randomBg: {
      ...DEFAULT_SETTINGS.randomBg,
      ...(base.randomBg || {}),
      ...(themeSource.randomBg || {}),
    },
    themeVaultUpdatedAt: Math.max(baseTs, vaultTs),
  };

  return merged;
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
    const exp =
      typeof parsed.exp === 'number' && Number.isFinite(parsed.exp) && parsed.exp >= 0
        ? Math.floor(parsed.exp)
        : 0;
    const claimedLevelRewards = Array.isArray(parsed.claimedLevelRewards)
      ? Array.from(
          new Set(
            parsed.claimedLevelRewards
              .map((n) => Math.floor(Number(n)))
              .filter((n) => Number.isInteger(n) && n >= 1 && n <= MAX_ENTERTAINMENT_LEVEL)
          )
        ).sort((a, b) => a - b)
      : [];

    return {
      ownedAvatarFrames,
      equippedAvatarFrameId,
      checkedDaysByMonth,
      checkInStreak,
      exp,
      claimedLevelRewards,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

let lastProgressVaultCache: { sig: string; vault: PermanentProgressVault } | null = null;

export function writePermanentProgressVault(
  data: {
    ownedAvatarFrames?: unknown[];
    equippedAvatarFrameId?: unknown;
    checkedDaysByMonth?: Record<string, unknown>;
    checkInMonth?: string;
    checkedDays?: unknown[];
    checkInStreak?: unknown;
    exp?: unknown;
    claimedLevelRewards?: unknown[];
  },
  options?: { explicitEquip?: boolean }
): PermanentProgressVault {
  const incomingExpNum =
    typeof data.exp === 'number' && Number.isFinite(data.exp) && data.exp >= 0
      ? Math.floor(data.exp)
      : 0;
  const incomingClaimedLen = Array.isArray(data.claimedLevelRewards)
    ? data.claimedLevelRewards.length
    : 0;
  const checkedMapSig =
    data.checkedDaysByMonth && typeof data.checkedDaysByMonth === 'object'
      ? Object.entries(data.checkedDaysByMonth)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, v]) => `${k}:${Array.isArray(v) ? v.length : 0}`)
          .join(',')
      : '';
  const quickSig = !options?.explicitEquip
    ? `${Array.isArray(data.ownedAvatarFrames) ? data.ownedAvatarFrames.length : 0}|${String(data.equippedAvatarFrameId ?? '')}|${String(data.checkInMonth ?? '')}|${Array.isArray(data.checkedDays) ? data.checkedDays.length : 0}|${checkedMapSig}|${String(data.checkInStreak ?? 0)}|${incomingExpNum}|${incomingClaimedLen}`
    : '';
  if (quickSig && lastProgressVaultCache && lastProgressVaultCache.sig === quickSig) {
    return lastProgressVaultCache.vault;
  }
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

  const exp = Math.max(prev?.exp ?? 0, incomingExpNum);
  const claimedLevelRewards = Array.from(
    new Set(
      [
        ...(prev?.claimedLevelRewards || []),
        ...(Array.isArray(data.claimedLevelRewards) ? data.claimedLevelRewards : []),
      ]
        .map((n) => Math.floor(Number(n)))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= MAX_ENTERTAINMENT_LEVEL)
    )
  ).sort((a, b) => a - b);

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
    exp,
    claimedLevelRewards,
    updatedAt: Date.now(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PERMANENT_PROGRESS_VAULT_KEY, JSON.stringify(nextVault));
    } catch {
      // ignore storage quota errors cleanly
    }
  }

  const savedCheckedMapSig = Object.entries(checkedDaysByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v.length}`)
    .join(',');

  lastProgressVaultCache = {
    sig: `${ownedAvatarFrames.length}|${String(equippedAvatarFrameId ?? '')}|${String(data.checkInMonth ?? '')}|${Array.isArray(data.checkedDays) ? data.checkedDays.length : 0}|${savedCheckedMapSig}|${checkInStreak}|${exp}|${claimedLevelRewards.length}`,
    vault: nextVault,
  };

  return nextVault;
}

async function idbGetManyWithStatus(
  keys: string[]
): Promise<{ data: Record<string, unknown>; fromFallback: boolean }> {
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
    return { data: out, fromFallback: false };
  } catch {
    keys.forEach((key) => {
      out[key] = readLocalFallback(key);
    });
    return { data: out, fromFallback: true };
  }
}

async function idbGetMany(keys: string[]): Promise<Record<string, unknown>> {
  const { data } = await idbGetManyWithStatus(keys);
  return data;
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const res = await idbGetMany([key]);
  return res[key] as T | undefined;
}

const pendingFallbackTimers: Record<string, number> = {};

function scheduleLocalFallbackMirror(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  // Mirror critical collections, tags, and deletions synchronously so immediate reloads never lose state
  if (key === 'tags' && Array.isArray(value)) {
    writeTagsVault(value as TagItem[], undefined);
    return;
  }
  if (key === 'deleted_tag_names' && Array.isArray(value)) {
    writeTagsVault(undefined, value as string[]);
    try {
      window.localStorage.setItem(`tbgm_fallback_${key}`, JSON.stringify(value));
    } catch {
      // ignore
    }
    return;
  }
  if (key === 'collections' || key === 'deleted_collection_ids' || key === 'deleted_character_ids' || key === 'worlds') {
    if (key === 'deleted_character_ids' && Array.isArray(value)) {
      writeDeletedCharacterIdsSync(value as string[]);
      return;
    }
    try {
      window.localStorage.setItem(`tbgm_fallback_${key}`, JSON.stringify(value));
    } catch {
      // ignore
    }
    return;
  }
  if (key !== 'entertainment' && key !== 'settings') return;
  if (key === 'entertainment' && value && typeof value === 'object') {
    const ent = value as Partial<EntertainmentState>;
    writePermanentProgressVault(ent);
    if (Array.isArray(ent.prompts)) {
      writePromptsVault(ent.prompts, ent.deletedPromptIds || []);
    }
  }
  if (key === 'settings' && value && typeof value === 'object') {
    const st = value as Partial<AppSettings>;
    writeThemeVault(st, st.themeVaultUpdatedAt);
  }
  if (pendingFallbackTimers[key]) {
    window.clearTimeout(pendingFallbackTimers[key]);
  }
  pendingFallbackTimers[key] = window.setTimeout(() => {
    delete pendingFallbackTimers[key];
    try {
      window.localStorage.setItem(`tbgm_fallback_${key}`, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }, 400);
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

interface PendingDebouncedWrite {
  timer: number;
  value: unknown;
  resolvers: Array<() => void>;
}

const pendingDebouncedWrites = new Map<string, PendingDebouncedWrite>();
let debouncedFlushListenersRegistered = false;

export function flushAllDebouncedIdbWrites(): void {
  if (pendingDebouncedWrites.size === 0) return;
  const entries = Array.from(pendingDebouncedWrites.entries());
  pendingDebouncedWrites.clear();
  for (const [key, pending] of entries) {
    window.clearTimeout(pending.timer);
    void idbSet(key, pending.value).finally(() => {
      pending.resolvers.forEach((resolve) => resolve());
    });
  }
}

function ensureDebouncedFlushListeners(): void {
  if (debouncedFlushListenersRegistered || typeof window === 'undefined') return;
  debouncedFlushListenersRegistered = true;
  window.addEventListener('pagehide', flushAllDebouncedIdbWrites);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushAllDebouncedIdbWrites();
    }
  });
}

function scheduleDebouncedIdbWrite<T>(
  key: string,
  value: T,
  delayMs = 320
): Promise<void> {
  if (typeof window === 'undefined') {
    return idbSet(key, value);
  }
  ensureDebouncedFlushListeners();

  return new Promise<void>((resolve) => {
    const existing = pendingDebouncedWrites.get(key);
    const resolvers = existing ? [...existing.resolvers, resolve] : [resolve];
    if (existing) {
      window.clearTimeout(existing.timer);
    }
    const timer = window.setTimeout(() => {
      const current = pendingDebouncedWrites.get(key);
      if (!current) return;
      pendingDebouncedWrites.delete(key);
      const runWrite = () => {
        void idbSet(key, current.value).finally(() => {
          current.resolvers.forEach((done) => done());
        });
      };
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
      if (typeof ric === 'function') {
        ric(runWrite, { timeout: 2000 });
      } else {
        runWrite();
      }
    }, delayMs);

    pendingDebouncedWrites.set(key, {
      timer,
      value,
      resolvers,
    });
  });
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
  extraExp?: unknown;
  extraClaimedLevelRewards?: unknown[];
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

  const recoveredExtraExp = Math.max(
    vault?.exp ?? 0,
    typeof extraRecovery?.extraExp === 'number' && Number.isFinite(extraRecovery.extraExp)
      ? Math.floor(extraRecovery.extraExp)
      : 0
  );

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

    if (
      extraFrameCandidates.length === 0 &&
      allRecoveredChecked === 0 &&
      recoveredStreak === 0 &&
      recoveredExtraExp === 0
    ) {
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
    const initSafeExp = Math.max(TARGET_SYNC_MIN_EXP, defaults.exp, recoveredExtraExp);
    const initSafeLevel = getLevelFromExp(initSafeExp);
    return {
      ...defaults,
      exp: initSafeExp,
      level: initSafeLevel,
      claimedLevelRewards: vault?.claimedLevelRewards || defaults.claimedLevelRewards,
      checkInMonth: initMonthKey,
      checkedDays: recoveredCheckedMap[initMonthKey] || [],
      checkedDaysByMonth: recoveredCheckedMap,
      checkInStreak: recoveredStreak,
      ownedAvatarFrames: recoveredFrames,
      equippedAvatarFrameId: recoveredEquipped,
    };
  }

  const defaultCandyF = defaults.candyBalances?.F ?? 0;
  const legacyF =
    typeof raw.secondaryHeartCoins === 'number' && Number.isFinite(raw.secondaryHeartCoins)
      ? Math.max(0, Math.floor(raw.secondaryHeartCoins))
      : defaultCandyF;

  const rawCandyBalances =
    raw.candyBalances && typeof raw.candyBalances === 'object' ? raw.candyBalances : {};
  const mergedCandyBalances: NonNullable<EntertainmentState['candyBalances']> = {
    ...(defaults.candyBalances || {}),
    F: legacyF,
    ...Object.fromEntries(
      Object.entries(rawCandyBalances).map(([k, v]) => [
        k,
        typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0,
      ])
    ),
  };

  const rawStarBalances =
    raw.starBalances && typeof raw.starBalances === 'object' ? raw.starBalances : {};
  const mergedStarBalances: NonNullable<EntertainmentState['starBalances']> = {
    ...(defaults.starBalances || {}),
    ...Object.fromEntries(
      Object.entries(rawStarBalances).map(([k, v]) => [
        k,
        typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0,
      ])
    ),
  };

  const rawDreamBalances =
    raw.dreamBalances && typeof raw.dreamBalances === 'object' ? raw.dreamBalances : {};
  const mergedDreamBalances: NonNullable<EntertainmentState['dreamBalances']> = {
    ...(defaults.dreamBalances || {}),
    A:
      typeof raw.coins === 'number' && Number.isFinite(raw.coins)
        ? Math.max(0, Math.floor(raw.coins))
        : (defaults.coins ?? 0),
    S:
      typeof raw.konpeitoS === 'number' && Number.isFinite(raw.konpeitoS)
        ? Math.max(0, Math.floor(raw.konpeitoS))
        : (defaults.konpeitoS ?? 0),
    'S+':
      typeof raw.konpeitoSPlus === 'number' && Number.isFinite(raw.konpeitoSPlus)
        ? Math.max(0, Math.floor(raw.konpeitoSPlus))
        : (defaults.konpeitoSPlus ?? 0),
    ...Object.fromEntries(
      Object.entries(rawDreamBalances).map(([k, v]) => [
        k,
        typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0,
      ])
    ),
  };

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
  // Minimum baseline EXP for Level 430 co-synchronization + monotonic recovery from vault & server
  const safeExp = Math.max(TARGET_SYNC_MIN_EXP, rawExp, recoveredExtraExp);
  const computedLevel = getLevelFromExp(safeExp);

  // Strictly keep locked levels (> computedLevel) permanently locked
  const allClaimedCandidates = [
    ...(Array.isArray(raw.claimedLevelRewards) ? raw.claimedLevelRewards : []),
    ...(Array.isArray(vault?.claimedLevelRewards) ? vault.claimedLevelRewards : []),
    ...(Array.isArray(extraRecovery?.extraClaimedLevelRewards)
      ? extraRecovery.extraClaimedLevelRewards
      : []),
  ];
  const sanitizedClaimedLevels = Array.from(
    new Set(
      allClaimedCandidates
        .map((n) => Math.floor(Number(n)))
        .filter(
          (n) =>
            Number.isInteger(n) &&
            n >= 1 &&
            n <= MAX_ENTERTAINMENT_LEVEL &&
            n <= computedLevel
        )
    )
  ).sort((a, b) => a - b);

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
    coins: mergedDreamBalances.A ?? 0,
    konpeitoS: mergedDreamBalances.S ?? 0,
    konpeitoSPlus: mergedDreamBalances['S+'] ?? 0,
    dreamBalances: mergedDreamBalances,
    secondaryHeartCoins: mergedCandyBalances.F ?? 0,
    candyBalances: mergedCandyBalances,
    starBalances: mergedStarBalances,
    guestCurrenciesZeroedV2:
      typeof raw.guestCurrenciesZeroedV2 === 'boolean' ? raw.guestCurrenciesZeroedV2 : false,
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
    musicTracks: Array.isArray(raw.musicTracks)
      ? raw.musicTracks
      : defaults.musicTracks,
    inventory: (() => {
      try {
        if (typeof window !== 'undefined') {
          const clearedFlag = window.localStorage.getItem('tbgm_inventory_cleared_v20261128');
          if (!clearedFlag) {
            window.localStorage.setItem('tbgm_inventory_cleared_v20261128', '1');
            return [];
          }
        }
      } catch {
        // Ignore storage errors
      }
      const list = Array.isArray(raw.inventory) ? raw.inventory : defaults.inventory;
      return list.filter(
        (it) => it && typeof it === 'object' && typeof it.id === 'string' && (it.quantity || 0) > 0
      );
    })(),
    inventoryUpdatedAt:
      typeof raw.inventoryUpdatedAt === 'number' &&
      Number.isFinite(raw.inventoryUpdatedAt) &&
      raw.inventoryUpdatedAt > 0
        ? Math.floor(raw.inventoryUpdatedAt)
        : 0,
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
    pokeballBag: (() => {
      const merged: Record<string, number> = { ...(defaults.pokeballBag || {}) };
      if (raw.pokeballBag && typeof raw.pokeballBag === 'object') {
        for (const [k, v] of Object.entries(raw.pokeballBag)) {
          if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
            merged[k] = Math.floor(v);
          }
        }
      }
      return merged;
    })(),
    pokemonNotebook: Array.isArray(raw.pokemonNotebook)
      ? raw.pokemonNotebook.filter(
          (entry) =>
            entry &&
            typeof entry === 'object' &&
            typeof entry.id === 'string' &&
            typeof entry.pokemonId === 'number'
        )
      : [],
    pokemonWildCatchesTotal:
      typeof raw.pokemonWildCatchesTotal === 'number' && Number.isFinite(raw.pokemonWildCatchesTotal)
        ? Math.max(0, Math.floor(raw.pokemonWildCatchesTotal))
        : 0,
    pokemonWildDailyFreeClaimDate:
      typeof raw.pokemonWildDailyFreeClaimDate === 'string'
        ? raw.pokemonWildDailyFreeClaimDate
        : '',
    favoriteTrackIds: Array.isArray(raw.favoriteTrackIds)
      ? raw.favoriteTrackIds
      : defaults.favoriteTrackIds,
    deletedPresetTrackIds: sanitizeIdList(raw.deletedPresetTrackIds, 100),
    deletedTrackIds: sanitizeIdList(raw.deletedTrackIds, 500),
    prompts: normalizeLockedPrompts(
      Array.isArray(raw.prompts) ? raw.prompts : defaults.prompts
    ),
    deletedPromptIds: sanitizeIdList(raw.deletedPromptIds, 1000),
    customCharacterImages: Array.isArray(raw.customCharacterImages)
      ? raw.customCharacterImages
      : defaults.customCharacterImages,
    deletedCustomImageIds: sanitizeIdList(raw.deletedCustomImageIds, 1000),
    ...(() => {
      const cleanTimestamps: Record<string, number> = {};
      if (raw.deletedMovieTimestamps && typeof raw.deletedMovieTimestamps === 'object') {
        for (const [k, v] of Object.entries(raw.deletedMovieTimestamps)) {
          const cleanId = String(k || '').trim();
          if (cleanId && typeof v === 'number' && Number.isFinite(v) && v > 0) {
            cleanTimestamps[cleanId] = Math.floor(v);
          }
        }
      }
      const rawMoviesList = Array.isArray(raw.movies) ? raw.movies : defaults.movies;
      const rawMovieMaxTs = new Map<string, number>();
      rawMoviesList.forEach((m, idx) => {
        if (m && typeof m === 'object' && typeof m.id === 'string' && m.id.trim()) {
          const id = m.id.trim();
          const ts = getMovieSortTimestamp(m, idx);
          const prev = rawMovieMaxTs.get(id) ?? 0;
          if (ts > prev) rawMovieMaxTs.set(id, ts);
        }
      });
      const cleanDeletedMovieIds = sanitizeIdList(raw.deletedMovieIds, 500).filter((id) => {
        const movieTs = rawMovieMaxTs.get(id);
        if (movieTs === undefined) return true;
        const delTs = cleanTimestamps[id] || 0;
        // If movie is actively present in raw.movies and no newer explicit delete timestamp exists, keep movie alive
        return delTs > movieTs;
      });
      const mergedMovies = mergeMovieLists([rawMoviesList], cleanDeletedMovieIds);
      return {
        movies: mergedMovies,
        deletedMovieIds: cleanDeletedMovieIds,
        deletedMovieTimestamps: cleanTimestamps,
      };
    })(),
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
  readSyncDeletedCharacterIds(): string[] {
    return readDeletedCharacterIdsSync();
  },

  async loadAll(): Promise<BakeryDatabaseState> {
    const { data: raw, fromFallback } = await idbGetManyWithStatus([
      'characters',
      'deleted_character_ids',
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

    const backups = Array.isArray(raw.backups) ? (raw.backups as BackupSnapshot[]) : [];
    const deletedCharacterIds = sanitizeIdList(
      [
        ...(Array.isArray(raw.deleted_character_ids) ? (raw.deleted_character_ids as string[]) : []),
        ...readDeletedCharacterIdsSync(),
      ],
      1000
    );
    const characters = Array.isArray(raw.characters) ? (raw.characters as Character[]) : undefined;
    const resolvedCharacters = (characters ?? DEFAULT_DEMO_CHARACTERS).filter(
      (c) => Boolean(c && typeof c.id === 'string' && !deletedCharacterIds.includes(c.id))
    );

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
    const fallbackWorlds = readLocalFallback<WorldItem[]>('worlds');
    const worlds = Array.isArray(raw.worlds)
      ? (raw.worlds as WorldItem[])
      : Array.isArray(fallbackWorlds)
        ? fallbackWorlds
        : undefined;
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
    const promptsVault = readPromptsVault();
    const entertainment =
      (raw.entertainment as Partial<EntertainmentState> | undefined) ??
      fallbackEntertainment;
    const permanentVault = readPermanentProgressVault();
    const rawAccountStore = raw.device_user_accounts_v1 as Partial<DeviceUserAccountStore> | undefined;
    const accountFrameIds =
      rawAccountStore && Array.isArray(rawAccountStore.accounts)
        ? rawAccountStore.accounts.map((acc) => acc?.frameId)
        : [];

    const fallbackTags = readLocalFallback<TagItem[]>('tags');
    const fallbackDeletedTags = readLocalFallback<string[]>('deleted_tag_names');
    const tagsVault = readTagsVault();
    const backupTagLists = backups.flatMap((snap) =>
      Array.isArray(snap?.data?.tags) ? snap.data.tags : []
    );
    const characterDerivedTags: TagItem[] = [];
    for (const ch of resolvedCharacters) {
      if (!ch || typeof ch !== 'object') continue;
      if (typeof ch.genre === 'string' && ch.genre.trim()) {
        const gName = ch.genre.trim();
        characterDerivedTags.push({
          id: `tag-char-genre-${gName.toLowerCase()}`,
          name: gName,
          icon: '',
          color: '#ffd6e4',
          isGenre: true,
        });
      }
      if (Array.isArray(ch.tags)) {
        for (const tName of ch.tags) {
          if (typeof tName === 'string' && tName.trim()) {
            const clean = tName.trim();
            characterDerivedTags.push({
              id: `tag-char-${clean.toLowerCase()}`,
              name: clean,
              icon: '',
              color: '#ffe0ec',
              isGenre: false,
            });
          }
        }
      }
    }

    const activeVaultTagNames = new Set(
      (tagsVault?.tags || [])
        .map((t) => (t && typeof t.name === 'string' ? t.name.trim().toLowerCase() : ''))
        .filter(Boolean)
    );
    const deletedTagNames = Array.from(
      new Set(
        [
          ...(Array.isArray(deletedTagNamesRaw) ? deletedTagNamesRaw : []),
          ...(Array.isArray(fallbackDeletedTags) ? fallbackDeletedTags : []),
          ...(tagsVault?.deletedTagNames || []),
        ]
          .map((n) => String(n).trim().toLowerCase())
          .filter((n) => Boolean(n && !activeVaultTagNames.has(n)))
      )
    );

    const mergedTags = mergeAndDedupeTags(
      [
        ...(tagsVault?.tags || []),
        ...(Array.isArray(tags) ? tags : []),
        ...(Array.isArray(fallbackTags) ? fallbackTags : []),
        ...backupTagLists,
        ...characterDerivedTags,
      ],
      deletedTagNames
    );
    const tagsChanged =
      !tags ||
      mergedTags.length !== tags.length ||
      mergedTags.some((t, i) => tags[i]?.id !== t.id || tags[i]?.name !== t.name);
    const collectionsChanged =
      !Array.isArray(raw.collections) ||
      resolvedCollections.length !== (raw.collections as CollectionItem[]).length;

    const themeVault = readThemeVault();
    const resolvedSettings = mergeThemeVaultIntoSettings(settings, themeVault);

    const normalizedEntertainment = normalizeEntertainmentState(entertainment, {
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
    });

    // Automatic recovery pass for Prompts & Custom Character Images from fallback localStorage, micro-vault, and backups
    const mergedDeletedPromptIds = sanitizeIdList(
      [
        ...(normalizedEntertainment.deletedPromptIds || []),
        ...(Array.isArray(fallbackEntertainment?.deletedPromptIds)
          ? fallbackEntertainment.deletedPromptIds
          : []),
        ...(promptsVault?.deletedPromptIds || []),
      ],
      1000
    );
    const backupPromptLists = backups.map((snap) => snap?.data?.entertainment?.prompts);
    const recoveredPrompts = mergePromptLists(
      [
        normalizedEntertainment.prompts,
        fallbackEntertainment?.prompts,
        promptsVault?.prompts,
        ...backupPromptLists,
      ],
      mergedDeletedPromptIds
    );
    const mergedDeletedImageIds = sanitizeIdList(
      [
        ...(normalizedEntertainment.deletedCustomImageIds || []),
        ...(Array.isArray(fallbackEntertainment?.deletedCustomImageIds)
          ? fallbackEntertainment.deletedCustomImageIds
          : []),
      ],
      1000
    );
    const backupImageLists = backups.map((snap) => snap?.data?.entertainment?.customCharacterImages);
    const recoveredCustomImages = mergeCustomCharImages(
      [
        normalizedEntertainment.customCharacterImages,
        fallbackEntertainment?.customCharacterImages,
        ...backupImageLists,
      ],
      mergedDeletedImageIds
    );

    const finalEntertainment: EntertainmentState = {
      ...normalizedEntertainment,
      prompts: recoveredPrompts,
      deletedPromptIds: mergedDeletedPromptIds,
      customCharacterImages: recoveredCustomImages,
      deletedCustomImageIds: mergedDeletedImageIds,
    };

    const initial: BakeryDatabaseState = {
      characters: resolvedCharacters,
      deletedCharacterIds,
      collections: resolvedCollections,
      deletedCollectionIds,
      worlds: worlds ?? DEFAULT_WORLDS,
      tags: mergedTags,
      deletedTagNames,
      templates: templates ?? DEFAULT_TEMPLATES,
      chats: chats ?? [],
      settings: resolvedSettings,
      entertainment: finalEntertainment,
      backups,
    };

    writePermanentProgressVault(initial.entertainment);
    writePromptsVault(initial.entertainment.prompts, initial.entertainment.deletedPromptIds || []);
    writeTagsVault(initial.tags, initial.deletedTagNames);
    if (deletedCharacterIds.length > 0) {
      writeDeletedCharacterIdsSync(deletedCharacterIds);
    }
    if (settings || themeVault) {
      writeThemeVault(initial.settings, initial.settings.themeVaultUpdatedAt);
    }

    // Never overwrite IndexedDB with seeded defaults if IndexedDB failed/timed out on open
    if (!fromFallback) {
      const seeds: Array<[string, unknown]> = [];
      if (!characters) seeds.push(['characters', initial.characters]);
      if (deletedCharacterIds.length > 0 && !Array.isArray(raw.deleted_character_ids)) {
        seeds.push(['deleted_character_ids', deletedCharacterIds]);
      }
      if (collectionsChanged) seeds.push(['collections', initial.collections]);
      if (deletedCollectionIds.length > 0 && !Array.isArray(raw.deleted_collection_ids)) {
        seeds.push(['deleted_collection_ids', deletedCollectionIds]);
      }
      if (!worlds) seeds.push(['worlds', initial.worlds]);
      if (tagsChanged) seeds.push(['tags', initial.tags]);
      if (! templates) seeds.push(['templates', initial.templates]);
      const settingsRestoredFromVault =
        !settings ||
        settings.activeSquirrelThemeId !== initial.settings.activeSquirrelThemeId ||
        settings.theme !== initial.settings.theme ||
        settings.accent !== initial.settings.accent ||
        settings.customTheme?.primaryHex !== initial.settings.customTheme.primaryHex ||
        settings.customTheme?.customBgHex !== initial.settings.customTheme.customBgHex;
      if (settingsRestoredFromVault) seeds.push(['settings', initial.settings]);
      const rawOwnedFrameCount = Array.isArray(entertainment?.ownedAvatarFrames)
        ? entertainment.ownedAvatarFrames.length
        : 0;
      const rawPromptCount = Array.isArray(entertainment?.prompts)
        ? entertainment.prompts.length
        : 0;
      const rawImageCount = Array.isArray(entertainment?.customCharacterImages)
        ? entertainment.customCharacterImages.length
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
        (typeof entertainment.exp === 'number' && entertainment.exp < TARGET_SYNC_MIN_EXP) ||
        entertainment.level !== initial.entertainment.level ||
        (initial.entertainment.ownedAvatarFrames?.length ?? 0) !== rawOwnedFrameCount ||
        initial.entertainment.prompts.length !== rawPromptCount ||
        initial.entertainment.customCharacterImages.length !== rawImageCount ||
        initialCheckedTotal !== rawCheckedTotal ||
        initial.entertainment.checkInStreak !== (entertainment.checkInStreak ?? 0);
      if (entertainmentRestored) {
        seeds.push(['entertainment', initial.entertainment]);
      }
      if (seeds.length > 0) {
        void idbSetMany(seeds);
      }
    }

    return initial;
  },

  saveCharacters: (data: Character[]) => idbSet('characters', data),
  saveDeletedCharacterIds: (data: string[]) => {
    writeDeletedCharacterIdsSync(data);
    return idbSet('deleted_character_ids', data);
  },
  saveCollections: (data: CollectionItem[]) => idbSet('collections', data),
  saveDeletedCollectionIds: (data: string[]) => idbSet('deleted_collection_ids', data),
  saveWorlds: (data: WorldItem[]) => idbSet('worlds', data),
  saveTags: (data: TagItem[]) => {
    writeTagsVault(data, undefined);
    return idbSet('tags', data);
  },
  saveDeletedTagNames: (data: string[]) => {
    writeTagsVault(undefined, data);
    return idbSet('deleted_tag_names', data);
  },
  saveTemplates: (data: CharacterTemplate[]) => idbSet('templates', data),
  saveChats: (data: ChatSession[]) => idbSet('chats', data),
  saveSettings: (data: AppSettings) => {
    writeThemeVault(data, data.themeVaultUpdatedAt);
    return scheduleDebouncedIdbWrite('settings', data, 320);
  },
  saveEntertainment: (data: EntertainmentState) => {
    writePermanentProgressVault(data);
    return scheduleDebouncedIdbWrite('entertainment', data, 360);
  },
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
