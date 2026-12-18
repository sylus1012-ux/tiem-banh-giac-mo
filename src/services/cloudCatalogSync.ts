import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  AppSettings,
  Character,
  CinemaMovie,
  CollectionItem,
  CustomCharImage,
  DeviceUserAccountStore,
  EntertainmentState,
  MusicTrack,
  PromptItem,
  TagItem,
} from '../types';
import {
  auth,
  clearFirestoreQuotaCooldown,
  db,
  handleFirestoreError,
  isFirestoreQuotaExceeded,
  isVerifiedOwnerUser,
  OperationType,
  probeFirestoreQuota,
  recordFirestoreQuotaExceeded,
  registerActiveFirestoreUnsubscribe,
  waitForInitialConnectionCheck,
} from './firebase';
import { isWipedOrFreshGuestEntertainment } from '../utils/appSync';

const SHARED_CHARACTERS_COLLECTION = 'shared_characters';
const SHARED_MOVIES_COLLECTION = 'shared_movies';
const SHARED_MUSIC_COLLECTION = 'shared_music';
const OWNER_CLOUD_SYNC_COLLECTION = 'owner_cloud_sync';
const ADMINS_COLLECTION = 'admins';

const VALID_DOC_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const PRESET_MUSIC_TRACK_ID_SET = new Set(['track-1', 'track-2', 'track-3', 'track-4']);
const MAX_CLIENT_TS = 9_999_999_999_999;

const cloudOpQueues = new Map<string, Promise<unknown>>();
const ensuredAdminUids = new Set<string>();

let activeForceProbePromise: Promise<boolean> | null = null;
let lastForceProbeTs = 0;
let lastForceProbeOk = false;

export function clearCloudQuotaCooldown(): void {
  clearFirestoreQuotaCooldown();
  lastForceProbeTs = 0;
}

function markQuotaExceededIfNeeded(raw: unknown): boolean {
  return recordFirestoreQuotaExceeded(raw);
}

async function checkQuotaBlocked(force?: boolean): Promise<string | null> {
  const quotaMsg =
    'Cloud Firestore đã chạm hạn mức đọc miễn phí hôm nay (tự mở lại lúc 15:00 chiều theo giờ VN / 00:00 PST). Dữ liệu vẫn đang lưu & đồng bộ an toàn qua máy chủ Tiệm Bánh anh nhé!';
  if (force) {
    const now = Date.now();
    if (now - lastForceProbeTs < 10_000) {
      return lastForceProbeOk ? null : quotaMsg;
    }
    if (!activeForceProbePromise) {
      activeForceProbePromise = probeFirestoreQuota().finally(() => {
        activeForceProbePromise = null;
      });
    }
    const ok = await activeForceProbePromise;
    lastForceProbeTs = Date.now();
    lastForceProbeOk = ok;
    return ok ? null : quotaMsg;
  }
  if (isFirestoreQuotaExceeded()) {
    return quotaMsg;
  }
  const ok = await waitForInitialConnectionCheck();
  if (!ok || isFirestoreQuotaExceeded()) {
    return quotaMsg;
  }
  return null;
}

function createQuotaSafeSubscription(startListener: () => Unsubscribe): Unsubscribe {
  if (isFirestoreQuotaExceeded()) {
    return () => {};
  }
  let cancelled = false;
  let innerUnsub: Unsubscribe | null = null;
  void waitForInitialConnectionCheck().then((ok) => {
    if (cancelled || !ok || isFirestoreQuotaExceeded()) return;
    const rawUnsub = startListener();
    innerUnsub = registerActiveFirestoreUnsubscribe(rawUnsub);
  });
  return () => {
    cancelled = true;
    if (innerUnsub) {
      innerUnsub();
      innerUnsub = null;
    }
  };
}

type CachedCharMeta = {
  clientUpdatedAt: number;
  deleted: boolean;
  isPublic: boolean;
  name: string;
  tagsSig: string;
};
type CachedMovieMeta = {
  clientUpdatedAt: number;
  deleted: boolean;
  deletedExplicitly: boolean;
  title: string;
  sig: string;
};
type CachedMusicMeta = { clientUpdatedAt: number; deleted: boolean; title: string; sig: string };
type CachedOwnerMeta = { clientUpdatedAt: number };

let cachedCharactersMeta: Map<string, CachedCharMeta> | null = null;
let cachedCharactersMetaFetchedAt = 0;
let cachedMoviesMeta: Map<string, CachedMovieMeta> | null = null;
let cachedMoviesMetaFetchedAt = 0;
let cachedMusicMeta: Map<string, CachedMusicMeta> | null = null;
let cachedMusicMetaFetchedAt = 0;
let cachedOwnerSyncMeta: Map<string, CachedOwnerMeta> | null = null;
let cachedOwnerSyncMetaFetchedAt = 0;

export function hasCachedCloudCatalogMeta(): {
  characters: boolean;
  movies: boolean;
  music: boolean;
} {
  return {
    characters: Boolean(cachedCharactersMeta),
    movies: Boolean(cachedMoviesMeta),
    music: Boolean(cachedMusicMeta),
  };
}

let lastPushedCharactersSig = '';
let lastPushedMoviesSig = '';
let lastPushedMusicSig = '';
let lastPushedOwnerSyncSig = '';

const compressedDataUrlCache = new Map<string, string>();
const MAX_COMPRESSED_URL_CACHE = 200;

const CLOUD_OP_TIMEOUT_MS = 22_000;

function runSerializedCloudOp<T>(queueKey: string, task: () => Promise<T>): Promise<T> {
  const prev = cloudOpQueues.get(queueKey) ?? Promise.resolve();
  const guardedTask = () =>
    Promise.race([
      task(),
      new Promise<T>((_resolve, reject) => {
        window.setTimeout(() => {
          reject(new Error('Kết nối Cloud Firestore phản hồi chậm, tự chuyển sang đồng bộ máy chủ.'));
        }, CLOUD_OP_TIMEOUT_MS);
      }),
    ]).catch((err) => {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      } as unknown as T;
    });
  const next = prev.catch(() => undefined).then(guardedTask);
  const tracked = next.finally(() => {
    if (cloudOpQueues.get(queueKey) === tracked) {
      cloudOpQueues.delete(queueKey);
    }
  });
  cloudOpQueues.set(queueKey, tracked);
  return next;
}

function clampClientTimestamp(rawTs: unknown): number {
  const num = Number(rawTs);
  if (!Number.isFinite(num) || num <= 0) {
    return Math.min(MAX_CLIENT_TS, Math.max(1, Math.floor(Date.now())));
  }
  return Math.min(MAX_CLIENT_TS, Math.max(1, Math.floor(num)));
}

function truncateCodePoints(value: unknown, maxLen: number): string {
  const str = String(value ?? '');
  if (str.length <= maxLen) return str;
  return Array.from(str).slice(0, maxLen).join('');
}

export function formatCloudSyncError(raw: unknown): string {
  const rawStr = raw instanceof Error ? raw.message : String(raw ?? '');
  if (!rawStr) return 'Lỗi không xác định khi đồng bộ Cloud Firestore.';
  try {
    const parsed = JSON.parse(rawStr) as {
      error?: string;
      operationType?: string;
      path?: string | null;
    };
    if (parsed && typeof parsed === 'object' && typeof parsed.error === 'string') {
      const msg = parsed.error;
      const pathLabel = parsed.path ? ` (${parsed.path})` : '';
      if (msg.includes('Missing or insufficient permissions')) {
        return `Thiếu quyền ghi Cloud${pathLabel}. Anh kiểm tra đăng nhập đúng Gmail Chủ Tiệm (sylus1012@gmail.com) nhé!`;
      }
      if (msg.includes('Quota exceeded')) {
        return 'Cloud Firestore đã chạm hạn mức đọc miễn phí hôm nay (tự mở lại sau 15:00 chiều VN / 00:00 PST).';
      }
      if (msg.includes('exceeds the maximum allowed size') || msg.includes('longer than')) {
        return `Dữ liệu${pathLabel} vượt giới hạn dung lượng 1MB của Cloud.`;
      }
      return `Lỗi Cloud${pathLabel}: ${msg}`;
    }
  } catch {
    // Raw string wasn't JSON
  }
  return rawStr;
}

async function ensureOwnerAdminDoc(): Promise<void> {
  const user = auth.currentUser;
  if (!isVerifiedOwnerUser(user) || !user?.uid) return;
  const uid = user.uid.trim();
  if (!VALID_DOC_ID_RE.test(uid) || ensuredAdminUids.has(uid)) return;
  if (isFirestoreQuotaExceeded()) return;

  const adminRef = doc(db, ADMINS_COLLECTION, uid);
  const adminPath = `${ADMINS_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(adminRef);
    if (snap.exists()) {
      ensuredAdminUids.add(uid);
      return;
    }
    await setDoc(adminRef, {
      uid,
      role: 'owner',
      createdAt: serverTimestamp(),
    });
    ensuredAdminUids.add(uid);
  } catch (error) {
    if (markQuotaExceededIfNeeded(error)) {
      ensuredAdminUids.add(uid);
      return;
    }
    try {
      const recheck = await getDoc(adminRef);
      if (recheck.exists()) {
        ensuredAdminUids.add(uid);
        return;
      }
    } catch {
      // Ignore recheck failure
    }
    try {
      handleFirestoreError(error, OperationType.WRITE, adminPath);
    } catch {
      // Non-fatal: rules also honor isBootstrappedOwner() directly
    }
  }
}

async function safeUpsertCloudDoc(params: {
  collectionName: string;
  docId: string;
  knownExists: boolean;
  createData: Record<string, unknown>;
  updateData: Record<string, unknown>;
}): Promise<void> {
  const docRef = doc(db, params.collectionName, params.docId);
  const docPath = `${params.collectionName}/${params.docId}`;

  if (params.knownExists) {
    try {
      await updateDoc(docRef, {
        ...params.updateData,
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  }

  // Re-check server state before creating so concurrent App <-> Web writes don't collide on createdAt
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      try {
        await updateDoc(docRef, {
          ...params.updateData,
          updatedAt: serverTimestamp(),
        });
        return;
      } catch (updateErr) {
        handleFirestoreError(updateErr, OperationType.UPDATE, docPath);
      }
    }
  } catch (getErr) {
    handleFirestoreError(getErr, OperationType.GET, docPath);
  }

  try {
    await setDoc(docRef, {
      ...params.createData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (createErr) {
    try {
      const raceSnap = await getDoc(docRef);
      if (raceSnap.exists()) {
        await updateDoc(docRef, {
          ...params.updateData,
          updatedAt: serverTimestamp(),
        });
        return;
      }
    } catch {
      // Fall through to structured CREATE error
    }
    handleFirestoreError(createErr, OperationType.CREATE, docPath);
  }
}

interface CloudCharacterDoc {
  id: string;
  isPublic: boolean;
  deleted: boolean;
  name: string;
  clientUpdatedAt: number;
  characterData: Record<string, unknown>;
}

interface CloudMovieDoc {
  id: string;
  isPublic: boolean;
  deleted: boolean;
  title: string;
  clientUpdatedAt: number;
  movieData: Record<string, unknown>;
}

interface CloudMusicDoc {
  id: string;
  isPublic: boolean;
  deleted: boolean;
  title: string;
  clientUpdatedAt: number;
  trackData: Record<string, unknown>;
}

interface OwnerCloudSyncFirestoreDoc {
  id: string;
  ownerOnly: boolean;
  clientUpdatedAt: number;
  payloadData: Record<string, unknown>;
}

export interface OwnerCloudSyncUpdate {
  clientUpdatedAt: number;
  entertainment?: Partial<EntertainmentState> | null;
  profile?: Partial<AppSettings['profile']> | null;
  themeSettings?: Partial<AppSettings> | null;
  deviceUserAccounts?: DeviceUserAccountStore | null;
  localModules?: Record<string, string> | null;
  prompts?: PromptItem[];
  deletedPromptIds?: string[];
  customCharacterImages?: CustomCharImage[];
  deletedCustomImageIds?: string[];
  tags?: TagItem[];
  deletedTagNames?: string[];
  tagsUpdatedAt?: number;
  collections?: CollectionItem[];
  deletedCollectionIds?: string[];
}

function sanitizeFirestoreValue(value: unknown, depth = 0, inArray = false): unknown {
  if (depth > 12) return '';
  if (value === undefined) return null;
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (Array.isArray(value)) {
    const sanitizedItems = value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeFirestoreValue(item, depth + 1, true));
    // Firestore forbids arrays nested directly inside arrays
    return inArray ? { __nestedArray: sanitizedItems } : sanitizedItems;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = sanitizeFirestoreValue(v, depth + 1, false);
    }
    return out;
  }
  return String(value);
}

function restoreSanitizedFirestoreValue(value: unknown, depth = 0): unknown {
  if (depth > 14 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.map((item) => restoreSanitizedFirestoreValue(item, depth + 1));
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (keys.length === 1 && keys[0] === '__nestedArray' && Array.isArray(obj.__nestedArray)) {
    return obj.__nestedArray.map((item) => restoreSanitizedFirestoreValue(item, depth + 1));
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = restoreSanitizedFirestoreValue(v, depth + 1);
  }
  return out;
}

function scrubOversizedDataUrls(value: unknown, maxChars: number, depth = 0): unknown {
  if (depth > 12 || value === null || value === undefined) return value;
  if (typeof value === 'string') {
    if (value.startsWith('data:image/') && value.length > maxChars) {
      return '';
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => scrubOversizedDataUrls(item, maxChars, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = scrubOversizedDataUrls(v, maxChars, depth + 1);
    }
    return out;
  }
  return value;
}

function approxUtf8Bytes(obj: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(obj)).length;
  } catch {
    return JSON.stringify(obj).length * 2;
  }
}

async function compressDataUrlIfOversized(
  src: string,
  maxChars = 160_000
): Promise<string> {
  if (!src || !src.startsWith('data:image/') || src.length <= maxChars) {
    return src;
  }
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return src;
  }
  const cacheKey = `${maxChars}:${src.length}:${src.slice(0, 48)}:${src.slice(-32)}`;
  const cached = compressedDataUrlCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }
  return new Promise((resolve) => {
    const finish = (out: string) => {
      if (compressedDataUrlCache.size >= MAX_COMPRESSED_URL_CACHE) {
        compressedDataUrlCache.clear();
      }
      compressedDataUrlCache.set(cacheKey, out);
      resolve(out);
    };
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 840;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round((img.width || maxSide) * scale));
        const height = Math.max(1, Math.round((img.height || maxSide) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const qualities = [0.84, 0.72, 0.6];
        for (const q of qualities) {
          const webp = canvas.toDataURL('image/webp', q);
          if (webp.length <= maxChars) {
            finish(webp);
            return;
          }
        }
        finish(canvas.toDataURL('image/jpeg', 0.68));
      } catch {
        finish(src);
      }
    };
    img.onerror = () => finish(src);
    img.src = src;
  });
}

function buildCharacterTagsSig(
  charLike:
    | { genre?: unknown; tags?: unknown; pastryCategoryId?: unknown; pastrySubTypes?: unknown }
    | null
    | undefined
): string {
  if (!charLike || typeof charLike !== 'object') return '';
  const genre = typeof charLike.genre === 'string' ? charLike.genre.trim().toLowerCase() : '';
  const tags = Array.isArray(charLike.tags)
    ? charLike.tags
        .map((t) => (typeof t === 'string' ? t.trim().toLowerCase() : ''))
        .filter(Boolean)
        .sort()
        .join(',')
    : '';
  const pastryCategoryId =
    typeof charLike.pastryCategoryId === 'string'
      ? charLike.pastryCategoryId.trim().toLowerCase()
      : '';
  const pastrySubTypes = Array.isArray(charLike.pastrySubTypes)
    ? charLike.pastrySubTypes
        .map((s) => (typeof s === 'string' ? s.trim().toLowerCase() : ''))
        .filter(Boolean)
        .sort()
        .join(',')
    : '';
  return `${genre}|${tags}|${pastryCategoryId}|${pastrySubTypes}`;
}

function scrubNonAvatarDataUrls(
  value: Record<string, unknown>,
  maxChars: number
): Record<string, unknown> {
  const savedAvatar = value.avatar;
  const scrubbed = scrubOversizedDataUrls(
    { ...value, avatar: '' },
    maxChars
  ) as Record<string, unknown>;
  scrubbed.avatar = savedAvatar;
  return scrubbed;
}

async function prepareCharacterForCloud(
  character: Character
): Promise<Record<string, unknown>> {
  const { versions: _omitVersions, ...liveFields } = character;
  const compactAvatar = await compressDataUrlIfOversized(
    typeof liveFields.avatar === 'string' ? liveFields.avatar : '',
    160_000
  );
  let sanitized = sanitizeFirestoreValue({
    ...liveFields,
    avatar: compactAvatar,
  }) as Record<string, unknown>;

  if (
    approxUtf8Bytes(sanitized) > 720_000 &&
    typeof sanitized.avatar === 'string' &&
    sanitized.avatar.startsWith('data:image/')
  ) {
    sanitized.avatar = await compressDataUrlIfOversized(sanitized.avatar, 85_000);
  }
  if (approxUtf8Bytes(sanitized) > 740_000) {
    sanitized = scrubNonAvatarDataUrls(sanitized, 60_000);
  }
  if (approxUtf8Bytes(sanitized) > 780_000) {
    if (typeof sanitized.avatar === 'string' && sanitized.avatar.startsWith('data:image/')) {
      sanitized.avatar = await compressDataUrlIfOversized(sanitized.avatar, 50_000);
    }
    sanitized = scrubNonAvatarDataUrls(sanitized, 20_000);
  }
  if (approxUtf8Bytes(sanitized) > 840_000) {
    sanitized = scrubNonAvatarDataUrls(sanitized, 0);
  }
  if (approxUtf8Bytes(sanitized) > 880_000) {
    sanitized = scrubOversizedDataUrls(sanitized, 0) as Record<string, unknown>;
  }
  const keys = Object.keys(sanitized);
  if (keys.length > 120) {
    const bounded: Record<string, unknown> = {};
    for (const k of keys.slice(0, 120)) {
      bounded[k] = sanitized[k];
    }
    sanitized = bounded;
  }
  return sanitized;
}

// ============================================================================
// 1. SHARED CHARACTERS (/shared_characters/{characterId})
// ============================================================================
export function subscribeCloudCharacters(
  isCloudOwner: boolean,
  onUpdate: (payload: { characters: Character[]; deletedIds: string[] }) => void
): Unsubscribe {
  return createQuotaSafeSubscription(() => {
    const colRef = collection(db, SHARED_CHARACTERS_COLLECTION);
    const q = isCloudOwner ? colRef : query(colRef, where('isPublic', '==', true));

    return onSnapshot(
      q,
      (snapshot) => {
        const characters: Character[] = [];
        const deletedIds: string[] = [];
        const nextMeta = isCloudOwner ? new Map<string, CachedCharMeta>() : null;
        snapshot.forEach((docSnap) => {
          const raw = docSnap.data() as Partial<CloudCharacterDoc>;
          const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : docSnap.id;
          const charRawData =
            raw.characterData && typeof raw.characterData === 'object'
              ? (raw.characterData as Record<string, unknown>)
              : null;
          if (nextMeta) {
            nextMeta.set(docSnap.id, {
              clientUpdatedAt: typeof raw.clientUpdatedAt === 'number' ? raw.clientUpdatedAt : 0,
              deleted: Boolean(raw.deleted),
              isPublic: Boolean(raw.isPublic),
              name: typeof raw.name === 'string' ? raw.name : '',
              tagsSig: buildCharacterTagsSig(charRawData),
            });
          }
          if (raw.deleted) {
            deletedIds.push(id);
            return;
          }
          if (charRawData) {
            const restoredData = restoreSanitizedFirestoreValue(
              charRawData
            ) as unknown as Character;
            const restored = {
              ...restoredData,
              id,
              updatedAt:
                typeof raw.clientUpdatedAt === 'number' && raw.clientUpdatedAt > 0
                  ? raw.clientUpdatedAt
                  : Number(charRawData.updatedAt || 0),
            };
            characters.push(restored);
          }
        });
        if (nextMeta) {
          cachedCharactersMeta = nextMeta;
          cachedCharactersMetaFetchedAt = Date.now();
        }
        onUpdate({ characters, deletedIds });
      },
      (error) => {
        markQuotaExceededIfNeeded(error);
        try {
          handleFirestoreError(error, OperationType.LIST, SHARED_CHARACTERS_COLLECTION);
        } catch {
          // Logged via handleFirestoreError
        }
      }
    );
  });
}

export async function pullCloudCharactersOnce(
  isCloudOwner: boolean,
  options?: { force?: boolean }
): Promise<{ ok: boolean; characters: Character[]; deletedIds: string[]; error?: string }> {
  const quotaErr = await checkQuotaBlocked(options?.force);
  if (quotaErr) {
    return { ok: false, characters: [], deletedIds: [], error: quotaErr };
  }
  try {
    const colRef = collection(db, SHARED_CHARACTERS_COLLECTION);
    const q = isCloudOwner ? colRef : query(colRef, where('isPublic', '==', true));
    const snapshot = await getDocs(q);
    const characters: Character[] = [];
    const deletedIds: string[] = [];
    const nextMeta = isCloudOwner ? new Map<string, CachedCharMeta>() : null;
    snapshot.forEach((docSnap) => {
      const raw = docSnap.data() as Partial<CloudCharacterDoc>;
      const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : docSnap.id;
      const charRawData =
        raw.characterData && typeof raw.characterData === 'object'
          ? (raw.characterData as Record<string, unknown>)
          : null;
      if (nextMeta) {
        nextMeta.set(docSnap.id, {
          clientUpdatedAt: typeof raw.clientUpdatedAt === 'number' ? raw.clientUpdatedAt : 0,
          deleted: Boolean(raw.deleted),
          isPublic: Boolean(raw.isPublic),
          name: typeof raw.name === 'string' ? raw.name : '',
          tagsSig: buildCharacterTagsSig(charRawData),
        });
      }
      if (raw.deleted) {
        deletedIds.push(id);
        return;
      }
      if (charRawData) {
        const restoredData = restoreSanitizedFirestoreValue(
          charRawData
        ) as unknown as Character;
        characters.push({
          ...restoredData,
          id,
          updatedAt:
            typeof raw.clientUpdatedAt === 'number' && raw.clientUpdatedAt > 0
              ? raw.clientUpdatedAt
              : Number(charRawData.updatedAt || 0),
        });
      }
    });
    if (nextMeta) {
      cachedCharactersMeta = nextMeta;
      cachedCharactersMetaFetchedAt = Date.now();
    }
    return { ok: true, characters, deletedIds };
  } catch (error) {
    markQuotaExceededIfNeeded(error);
    try {
      handleFirestoreError(error, OperationType.LIST, SHARED_CHARACTERS_COLLECTION);
    } catch (wrapped) {
      return {
        ok: false,
        characters: [],
        deletedIds: [],
        error: wrapped instanceof Error ? wrapped.message : String(error),
      };
    }
  }
}

export function pushCharactersToCloud(
  characters: Character[],
  deletedCharacterIds: string[],
  options?: { force?: boolean }
): Promise<{ ok: boolean; pushedCount: number; skippedCount: number; error?: string }> {
  return runSerializedCloudOp(SHARED_CHARACTERS_COLLECTION, async () => {
    if (!isVerifiedOwnerUser(auth.currentUser)) {
      return {
        ok: false,
        pushedCount: 0,
        skippedCount: 0,
        error: 'Cần đăng nhập Google Chủ Tiệm để đồng bộ Cloud App ↔ Web.',
      };
    }

    const quotaErr = await checkQuotaBlocked(options?.force);
    if (quotaErr) {
      return { ok: false, pushedCount: 0, skippedCount: 0, error: quotaErr };
    }

    const payloadSig = `${characters
      .map(
        (c) =>
          `${c.id}:${c.updatedAt || c.createdAt || 0}:${c.visibility}:${c.name}:${buildCharacterTagsSig(c)}`
      )
      .join('|')}#${deletedCharacterIds.join(',')}`;
    if (!options?.force && payloadSig === lastPushedCharactersSig) {
      return { ok: true, pushedCount: 0, skippedCount: characters.length };
    }

    await ensureOwnerAdminDoc();

    const colRef = collection(db, SHARED_CHARACTERS_COLLECTION);
    let existingMap = cachedCharactersMeta;

    const metaFresh = Boolean(existingMap) && Date.now() - cachedCharactersMetaFetchedAt < 15_000;
    if (!existingMap || (options?.force && !metaFresh)) {
      const freshMap = new Map<string, CachedCharMeta>();
      try {
        const snap = await getDocs(colRef);
        snap.forEach((d) => {
          const data = d.data() as Partial<CloudCharacterDoc>;
          const charRawData =
            data.characterData && typeof data.characterData === 'object'
              ? (data.characterData as Record<string, unknown>)
              : null;
          freshMap.set(d.id, {
            clientUpdatedAt: typeof data.clientUpdatedAt === 'number' ? data.clientUpdatedAt : 0,
            deleted: Boolean(data.deleted),
            isPublic: Boolean(data.isPublic),
            name: typeof data.name === 'string' ? data.name : '',
            tagsSig: buildCharacterTagsSig(charRawData),
          });
        });
        cachedCharactersMeta = freshMap;
        cachedCharactersMetaFetchedAt = Date.now();
        existingMap = freshMap;
      } catch (error) {
        markQuotaExceededIfNeeded(error);
        try {
          handleFirestoreError(error, OperationType.LIST, SHARED_CHARACTERS_COLLECTION);
        } catch (wrapped) {
          return {
            ok: false,
            pushedCount: 0,
            skippedCount: 0,
            error: wrapped instanceof Error ? wrapped.message : String(error),
          };
        }
      }
    }

    if (!existingMap) {
      existingMap = new Map();
      cachedCharactersMeta = existingMap;
    }

    let pushedCount = 0;
    let skippedCount = 0;
    const activeIdSet = new Set<string>();

    let firstError: string | undefined;
    const pendingCharUploads: Array<{
      id: string;
      char: Character;
      clientUpdatedAt: number;
      isPublic: boolean;
      name: string;
      tagsSig: string;
      prev: CachedCharMeta | undefined;
    }> = [];

    for (const char of characters) {
      const id = String(char?.id || '').trim();
      if (!id || !VALID_DOC_ID_RE.test(id)) continue;
      activeIdSet.add(id);

      const clientUpdatedAt = clampClientTimestamp(char.updatedAt || char.createdAt || Date.now());
      const isPublic = char.visibility !== 'private';
      const name = truncateCodePoints(char.name || '', 280);
      const tagsSig = buildCharacterTagsSig(char);
      const prev = existingMap.get(id);

      // Never allow an older or freshly reinstalled device to resurrect a newer Cloud deletion tombstone
      if (prev?.deleted && prev.clientUpdatedAt >= clientUpdatedAt) {
        skippedCount += 1;
        continue;
      }

      if (
        prev &&
        !prev.deleted &&
        prev.clientUpdatedAt >= clientUpdatedAt &&
        prev.isPublic === isPublic &&
        prev.name === name &&
        prev.tagsSig === tagsSig
      ) {
        skippedCount += 1;
        continue;
      }

      pendingCharUploads.push({ id, char, clientUpdatedAt, isPublic, name, tagsSig, prev });
    }

    for (let i = 0; i < pendingCharUploads.length; i += 4) {
      if (isFirestoreQuotaExceeded()) break;
      const batch = pendingCharUploads.slice(i, i + 4);
      await Promise.all(
        batch.map(async ({ id, char, clientUpdatedAt, isPublic, name, tagsSig, prev }) => {
          const characterData = await prepareCharacterForCloud(char);
          try {
            await safeUpsertCloudDoc({
              collectionName: SHARED_CHARACTERS_COLLECTION,
              docId: id,
              knownExists: Boolean(prev),
              createData: {
                id,
                isPublic,
                deleted: false,
                name,
                clientUpdatedAt,
                characterData,
              },
              updateData: {
                isPublic,
                deleted: false,
                name,
                clientUpdatedAt,
                characterData,
              },
            });
            existingMap.set(id, { clientUpdatedAt, deleted: false, isPublic, name, tagsSig });
            pushedCount += 1;
          } catch (wrapped) {
            markQuotaExceededIfNeeded(wrapped);
            if (!firstError) {
              firstError = wrapped instanceof Error ? wrapped.message : String(wrapped);
            }
          }
        })
      );
    }

    if (!isFirestoreQuotaExceeded()) {
      for (const rawDelId of deletedCharacterIds) {
        const delId = String(rawDelId || '').trim();
        if (!delId || !VALID_DOC_ID_RE.test(delId) || activeIdSet.has(delId)) continue;
        const prev = existingMap.get(delId);
        if (prev?.deleted) continue;

        const nowMs = clampClientTimestamp(Date.now());
        const safeName = truncateCodePoints(prev?.name || '', 280);
        try {
          await safeUpsertCloudDoc({
            collectionName: SHARED_CHARACTERS_COLLECTION,
            docId: delId,
            knownExists: Boolean(prev),
            createData: {
              id: delId,
              isPublic: false,
              deleted: true,
              name: safeName,
              clientUpdatedAt: nowMs,
              characterData: {},
            },
            updateData: {
              isPublic: false,
              deleted: true,
              name: safeName,
              clientUpdatedAt: nowMs,
              characterData: {},
            },
          });
          existingMap.set(delId, {
            clientUpdatedAt: nowMs,
            deleted: true,
            isPublic: false,
            name: safeName,
            tagsSig: '',
          });
          pushedCount += 1;
        } catch (wrapped) {
          markQuotaExceededIfNeeded(wrapped);
          if (isFirestoreQuotaExceeded()) break;
        }
      }
    }

    if (!firstError) {
      lastPushedCharactersSig = payloadSig;
    }

    return { ok: !firstError, pushedCount, skippedCount, ...(firstError ? { error: firstError } : {}) };
  });
}

// ============================================================================
// 2. SHARED MOVIES (/shared_movies/{movieId})
// ============================================================================
function resolveMovieClientTimestamp(movie: CinemaMovie): number {
  if (typeof movie.updatedAt === 'number' && Number.isFinite(movie.updatedAt) && movie.updatedAt > 0) {
    return Math.floor(movie.updatedAt);
  }
  const tsMatch = /^mov-(\d{10,})$/.exec(movie.id);
  if (tsMatch) {
    const parsed = Number(tsMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const numMatch = /^mov-(\d+)$/.exec(movie.id);
  if (numMatch) {
    return Math.max(1, Number(numMatch[1]));
  }
  return Date.now();
}

function buildMovieSignature(movie: Partial<CinemaMovie>): string {
  return [
    String(movie.title || ''),
    String(movie.genre || ''),
    String(movie.duration || ''),
    String(movie.description || ''),
    String(movie.youtubeUrl || ''),
    String(movie.youtubeId || ''),
    String(movie.ticketName || ''),
    String(movie.emoji || ''),
  ].join('|');
}

export function subscribeCloudMovies(
  isCloudOwner: boolean,
  onUpdate: (payload: {
    movies: CinemaMovie[];
    deletedIds: string[];
    explicitDeletedIds: string[];
    deletedAtById: Record<string, number>;
  }) => void
): Unsubscribe {
  return createQuotaSafeSubscription(() => {
    const colRef = collection(db, SHARED_MOVIES_COLLECTION);
    const q = isCloudOwner ? colRef : query(colRef, where('isPublic', '==', true));

    return onSnapshot(
      q,
      (snapshot) => {
        const movies: CinemaMovie[] = [];
        const deletedIds: string[] = [];
        const explicitDeletedIds: string[] = [];
        const deletedAtById: Record<string, number> = {};
        const nextMeta = isCloudOwner ? new Map<string, CachedMovieMeta>() : null;
        snapshot.forEach((docSnap) => {
          const raw = docSnap.data() as Partial<CloudMovieDoc>;
          const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : docSnap.id;
          const mData =
            raw.movieData && typeof raw.movieData === 'object'
              ? (raw.movieData as Record<string, unknown>)
              : null;
          if (nextMeta) {
            nextMeta.set(docSnap.id, {
              clientUpdatedAt: typeof raw.clientUpdatedAt === 'number' ? raw.clientUpdatedAt : 0,
              deleted: Boolean(raw.deleted),
              deletedExplicitly: Boolean(mData && mData.deletedExplicitly === true),
              title: typeof raw.title === 'string' ? raw.title : '',
              sig: mData ? buildMovieSignature(mData as Partial<CinemaMovie>) : '',
            });
          }
          if (raw.deleted) {
            deletedIds.push(id);
            const delAtRaw = Number((mData && mData.deletedAt) || raw.clientUpdatedAt || 0);
            if (Number.isFinite(delAtRaw) && delAtRaw > 0) {
              deletedAtById[id] = Math.floor(delAtRaw);
            }
            if (mData && mData.deletedExplicitly === true) {
              explicitDeletedIds.push(id);
            }
            return;
          }
          if (mData) {
            const dataObj = mData as unknown as CinemaMovie;
            if (typeof dataObj.title === 'string' && dataObj.title.trim()) {
              movies.push({
                ...dataObj,
                id,
                updatedAt:
                  typeof raw.clientUpdatedAt === 'number' && raw.clientUpdatedAt > 0
                    ? raw.clientUpdatedAt
                    : dataObj.updatedAt,
              });
            }
          }
        });
        if (nextMeta) {
          cachedMoviesMeta = nextMeta;
          cachedMoviesMetaFetchedAt = Date.now();
        }
        onUpdate({ movies, deletedIds, explicitDeletedIds, deletedAtById });
      },
      (error) => {
        markQuotaExceededIfNeeded(error);
        try {
          handleFirestoreError(error, OperationType.LIST, SHARED_MOVIES_COLLECTION);
        } catch {
          // Logged via handleFirestoreError
        }
      }
    );
  });
}

export async function pullCloudMoviesOnce(
  isCloudOwner: boolean,
  options?: { force?: boolean }
): Promise<{
  ok: boolean;
  movies: CinemaMovie[];
  deletedIds: string[];
  explicitDeletedIds: string[];
  deletedAtById: Record<string, number>;
  error?: string;
}> {
  const quotaErr = await checkQuotaBlocked(options?.force);
  if (quotaErr) {
    return {
      ok: false,
      movies: [],
      deletedIds: [],
      explicitDeletedIds: [],
      deletedAtById: {},
      error: quotaErr,
    };
  }
  try {
    const colRef = collection(db, SHARED_MOVIES_COLLECTION);
    const q = isCloudOwner ? colRef : query(colRef, where('isPublic', '==', true));
    const snapshot = await getDocs(q);
    const movies: CinemaMovie[] = [];
    const deletedIds: string[] = [];
    const explicitDeletedIds: string[] = [];
    const deletedAtById: Record<string, number> = {};
    const nextMeta = isCloudOwner ? new Map<string, CachedMovieMeta>() : null;

    snapshot.forEach((docSnap) => {
      const raw = docSnap.data() as Partial<CloudMovieDoc>;
      const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : docSnap.id;
      const mData =
        raw.movieData && typeof raw.movieData === 'object'
          ? (raw.movieData as Record<string, unknown>)
          : null;
      if (nextMeta) {
        nextMeta.set(docSnap.id, {
          clientUpdatedAt: typeof raw.clientUpdatedAt === 'number' ? raw.clientUpdatedAt : 0,
          deleted: Boolean(raw.deleted),
          deletedExplicitly: Boolean(mData && mData.deletedExplicitly === true),
          title: typeof raw.title === 'string' ? raw.title : '',
          sig: mData ? buildMovieSignature(mData as Partial<CinemaMovie>) : '',
        });
      }
      if (raw.deleted) {
        deletedIds.push(id);
        const delAtRaw = Number((mData && mData.deletedAt) || raw.clientUpdatedAt || 0);
        if (Number.isFinite(delAtRaw) && delAtRaw > 0) {
          deletedAtById[id] = Math.floor(delAtRaw);
        }
        if (mData && mData.deletedExplicitly === true) {
          explicitDeletedIds.push(id);
        }
        return;
      }
      if (mData) {
        const dataObj = mData as unknown as CinemaMovie;
        if (typeof dataObj.title === 'string' && dataObj.title.trim()) {
          movies.push({
            ...dataObj,
            id,
            updatedAt:
              typeof raw.clientUpdatedAt === 'number' && raw.clientUpdatedAt > 0
                ? raw.clientUpdatedAt
                : dataObj.updatedAt,
          });
        }
      }
    });

    if (nextMeta) {
      cachedMoviesMeta = nextMeta;
      cachedMoviesMetaFetchedAt = Date.now();
    }
    return { ok: true, movies, deletedIds, explicitDeletedIds, deletedAtById };
  } catch (error) {
    markQuotaExceededIfNeeded(error);
    try {
      handleFirestoreError(error, OperationType.LIST, SHARED_MOVIES_COLLECTION);
    } catch (wrapped) {
      return {
        ok: false,
        movies: [],
        deletedIds: [],
        explicitDeletedIds: [],
        deletedAtById: {},
        error: wrapped instanceof Error ? wrapped.message : String(error),
      };
    }
  }
}

export function pushMoviesToCloud(
  movies: CinemaMovie[],
  deletedMovieIds: string[],
  options?: {
    explicitDeleteIds?: string[];
    deletedMovieTimestamps?: Record<string, number>;
    force?: boolean;
  }
): Promise<{ ok: boolean; pushedCount: number; skippedCount: number; error?: string }> {
  return runSerializedCloudOp(SHARED_MOVIES_COLLECTION, async () => {
    if (!isVerifiedOwnerUser(auth.currentUser)) {
      return {
        ok: false,
        pushedCount: 0,
        skippedCount: 0,
        error: 'Cần đăng nhập Google Chủ Tiệm để đồng bộ phim Cloud App ↔ Web.',
      };
    }

    const quotaErr = await checkQuotaBlocked(options?.force);
    if (quotaErr) {
      return { ok: false, pushedCount: 0, skippedCount: 0, error: quotaErr };
    }

    const payloadSig = `${movies
      .map((m) => `${m.id}:${m.updatedAt || 0}:${buildMovieSignature(m)}`)
      .join('||')}#${deletedMovieIds.join(',')}`;
    if (!options?.force && !options?.explicitDeleteIds?.length && payloadSig === lastPushedMoviesSig) {
      return { ok: true, pushedCount: 0, skippedCount: movies.length };
    }

    await ensureOwnerAdminDoc();

    const colRef = collection(db, SHARED_MOVIES_COLLECTION);
    let existingMap = cachedMoviesMeta;

    const moviesMetaFresh = Boolean(existingMap) && Date.now() - cachedMoviesMetaFetchedAt < 15_000;
    if (!existingMap || (options?.force && !moviesMetaFresh)) {
      const freshMap = new Map<string, CachedMovieMeta>();
      try {
        const snap = await getDocs(colRef);
        snap.forEach((d) => {
          const data = d.data() as Partial<CloudMovieDoc>;
          const mData =
            data.movieData && typeof data.movieData === 'object'
              ? (data.movieData as Record<string, unknown>)
              : null;
          freshMap.set(d.id, {
            clientUpdatedAt: typeof data.clientUpdatedAt === 'number' ? data.clientUpdatedAt : 0,
            deleted: Boolean(data.deleted),
            deletedExplicitly: Boolean(mData && mData.deletedExplicitly === true),
            title: typeof data.title === 'string' ? data.title : '',
            sig: mData ? buildMovieSignature(mData as Partial<CinemaMovie>) : '',
          });
        });
        cachedMoviesMeta = freshMap;
        cachedMoviesMetaFetchedAt = Date.now();
        existingMap = freshMap;
      } catch (error) {
        markQuotaExceededIfNeeded(error);
        try {
          handleFirestoreError(error, OperationType.LIST, SHARED_MOVIES_COLLECTION);
        } catch (wrapped) {
          return {
            ok: false,
            pushedCount: 0,
            skippedCount: 0,
            error: wrapped instanceof Error ? wrapped.message : String(error),
          };
        }
      }
    }

    if (!existingMap) {
      existingMap = new Map();
      cachedMoviesMeta = existingMap;
    }

    let pushedCount = 0;
    let skippedCount = 0;
    let firstError: string | undefined;
    const activeIdSet = new Set<string>();
    const deletedSet = new Set(deletedMovieIds.map((id) => String(id).trim()).filter(Boolean));
    const explicitDeleteSet = new Set(
      (options?.explicitDeleteIds || []).map((id) => String(id).trim()).filter(Boolean)
    );
    const deletedTimestamps = options?.deletedMovieTimestamps || {};

    for (const mov of movies) {
      const id = String(mov?.id || '').trim();
      if (!id || !VALID_DOC_ID_RE.test(id)) continue;
      const clientUpdatedAt = clampClientTimestamp(resolveMovieClientTimestamp(mov));
      const delTs = Number(deletedTimestamps[id] || 0);
      if (deletedSet.has(id) && (explicitDeleteSet.has(id) || delTs >= clientUpdatedAt)) {
        continue;
      }
      activeIdSet.add(id);

      const prev = existingMap.get(id);

      // Protect Cloud deletion tombstones from being resurrected by stale/fresh-install presets (e.g. mov-1, mov-2)
      if (prev?.deleted && (prev.deletedExplicitly || prev.clientUpdatedAt >= clientUpdatedAt)) {
        skippedCount += 1;
        continue;
      }

      const writeTs = prev?.deleted
        ? clampClientTimestamp(Math.max(clientUpdatedAt, prev.clientUpdatedAt + 1, Date.now()))
        : clientUpdatedAt;
      const title = truncateCodePoints(mov.title || '', 240);
      const movieData = sanitizeFirestoreValue({
        ...mov,
        id,
        updatedAt: writeTs,
      }) as Record<string, unknown>;
      const sig = buildMovieSignature(mov);

      if (
        prev &&
        !prev.deleted &&
        prev.clientUpdatedAt >= writeTs &&
        prev.title === title &&
        prev.sig === sig
      ) {
        skippedCount += 1;
        continue;
      }

      try {
        await safeUpsertCloudDoc({
          collectionName: SHARED_MOVIES_COLLECTION,
          docId: id,
          knownExists: Boolean(prev),
          createData: {
            id,
            isPublic: true,
            deleted: false,
            title,
            clientUpdatedAt: writeTs,
            movieData,
          },
          updateData: {
            isPublic: true,
            deleted: false,
            title,
            clientUpdatedAt: writeTs,
            movieData,
          },
        });
        existingMap.set(id, {
          clientUpdatedAt: writeTs,
          deleted: false,
          deletedExplicitly: false,
          title,
          sig,
        });
        pushedCount += 1;
      } catch (wrapped) {
        markQuotaExceededIfNeeded(wrapped);
        if (!firstError) {
          firstError = wrapped instanceof Error ? wrapped.message : String(wrapped);
        }
        if (isFirestoreQuotaExceeded()) break;
      }
    }

    if (!isFirestoreQuotaExceeded()) {
      for (const rawDelId of deletedMovieIds) {
        const delId = String(rawDelId || '').trim();
        if (!delId || !VALID_DOC_ID_RE.test(delId) || activeIdSet.has(delId)) continue;
        const prev = existingMap.get(delId);
        const isExplicit = explicitDeleteSet.has(delId);
        const delTsRaw = Number(deletedTimestamps[delId] || 0);
        const hasTimestamp = Number.isFinite(delTsRaw) && delTsRaw > 0;

        if (prev?.deleted && (prev.deletedExplicitly || !isExplicit)) continue;

        if (prev && !prev.deleted && !isExplicit && (!hasTimestamp || delTsRaw <= prev.clientUpdatedAt)) {
          continue;
        }
        if (!prev && !isExplicit && !hasTimestamp && !/^mov-[12]$/.test(delId)) {
          continue;
        }

        const nowMs = clampClientTimestamp(
          hasTimestamp ? Math.max(delTsRaw, (prev?.clientUpdatedAt || 0) + 1) : Date.now()
        );
        const safeTitle = truncateCodePoints(prev?.title || '', 240);
        const tombstoneData: Record<string, unknown> =
          isExplicit || hasTimestamp ? { deletedExplicitly: true, deletedAt: nowMs } : {};
        try {
          await safeUpsertCloudDoc({
            collectionName: SHARED_MOVIES_COLLECTION,
            docId: delId,
            knownExists: Boolean(prev),
            createData: {
              id: delId,
              isPublic: false,
              deleted: true,
              title: safeTitle,
              clientUpdatedAt: nowMs,
              movieData: tombstoneData,
            },
            updateData: {
              isPublic: false,
              deleted: true,
              title: safeTitle,
              clientUpdatedAt: nowMs,
              movieData: tombstoneData,
            },
          });
          existingMap.set(delId, {
            clientUpdatedAt: nowMs,
            deleted: true,
            deletedExplicitly: Boolean(isExplicit || hasTimestamp),
            title: safeTitle,
            sig: '',
          });
          pushedCount += 1;
        } catch (wrapped) {
          markQuotaExceededIfNeeded(wrapped);
          if (!firstError) {
            firstError = wrapped instanceof Error ? wrapped.message : String(wrapped);
          }
          if (isFirestoreQuotaExceeded()) break;
        }
      }
    }

    if (!firstError) {
      lastPushedMoviesSig = payloadSig;
    }

    return { ok: !firstError, pushedCount, skippedCount, ...(firstError ? { error: firstError } : {}) };
  });
}

// ============================================================================
// 3. SHARED MUSIC (/shared_music/{trackId})
// ============================================================================
function resolveTrackClientTimestamp(track: MusicTrack): number {
  const tsMatch = /^track-(\d{10,})-/.exec(track.id);
  if (tsMatch) {
    const parsed = Number(tsMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const presetMatch = /^track-(\d+)$/.exec(track.id);
  if (presetMatch) {
    return Math.max(1, Number(presetMatch[1]));
  }
  return Date.now();
}

function buildTrackSignature(track: Partial<MusicTrack>): string {
  return [
    String(track.title || ''),
    String(track.artist || ''),
    String(track.genre || ''),
    String(track.youtubeId || ''),
    String(track.youtubeUrl || ''),
    String(track.zone || ''),
    String(track.playlist || ''),
  ].join('|');
}

export function subscribeCloudMusic(
  isCloudOwner: boolean,
  onUpdate: (payload: {
    tracks: MusicTrack[];
    deletedPresetIds: string[];
    deletedTrackIds: string[];
  }) => void
): Unsubscribe {
  return createQuotaSafeSubscription(() => {
    const colRef = collection(db, SHARED_MUSIC_COLLECTION);
    const q = isCloudOwner ? colRef : query(colRef, where('isPublic', '==', true));

    return onSnapshot(
      q,
      (snapshot) => {
        const tracks: MusicTrack[] = [];
        const deletedPresetIds: string[] = [];
        const deletedTrackIds: string[] = [];
        const nextMeta = isCloudOwner ? new Map<string, CachedMusicMeta>() : null;
        snapshot.forEach((docSnap) => {
          const raw = docSnap.data() as Partial<CloudMusicDoc>;
          const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : docSnap.id;
          if (nextMeta) {
            nextMeta.set(docSnap.id, {
              clientUpdatedAt: typeof raw.clientUpdatedAt === 'number' ? raw.clientUpdatedAt : 0,
              deleted: Boolean(raw.deleted),
              title: typeof raw.title === 'string' ? raw.title : '',
              sig:
                raw.trackData && typeof raw.trackData === 'object'
                  ? buildTrackSignature(raw.trackData as Partial<MusicTrack>)
                  : '',
            });
          }
          if (raw.deleted) {
            if (PRESET_MUSIC_TRACK_ID_SET.has(id)) {
              deletedPresetIds.push(id);
            } else {
              deletedTrackIds.push(id);
            }
            return;
          }
          if (raw.trackData && typeof raw.trackData === 'object') {
            const tData = raw.trackData as unknown as MusicTrack;
            if (typeof tData.title === 'string' && tData.title.trim()) {
              tracks.push({ ...tData, id });
            }
          }
        });
        if (nextMeta) {
          cachedMusicMeta = nextMeta;
          cachedMusicMetaFetchedAt = Date.now();
        }
        onUpdate({ tracks, deletedPresetIds, deletedTrackIds });
      },
      (error) => {
        markQuotaExceededIfNeeded(error);
        try {
          handleFirestoreError(error, OperationType.LIST, SHARED_MUSIC_COLLECTION);
        } catch {
          // Logged via handleFirestoreError
        }
      }
    );
  });
}

export async function pullCloudMusicOnce(
  isCloudOwner: boolean,
  options?: { force?: boolean }
): Promise<{
  ok: boolean;
  tracks: MusicTrack[];
  deletedPresetIds: string[];
  deletedTrackIds: string[];
  error?: string;
}> {
  const quotaErr = await checkQuotaBlocked(options?.force);
  if (quotaErr) {
    return {
      ok: false,
      tracks: [],
      deletedPresetIds: [],
      deletedTrackIds: [],
      error: quotaErr,
    };
  }
  try {
    const colRef = collection(db, SHARED_MUSIC_COLLECTION);
    const q = isCloudOwner ? colRef : query(colRef, where('isPublic', '==', true));
    const snapshot = await getDocs(q);
    const tracks: MusicTrack[] = [];
    const deletedPresetIds: string[] = [];
    const deletedTrackIds: string[] = [];
    const nextMeta = isCloudOwner ? new Map<string, CachedMusicMeta>() : null;

    snapshot.forEach((docSnap) => {
      const raw = docSnap.data() as Partial<CloudMusicDoc>;
      const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : docSnap.id;
      if (nextMeta) {
        nextMeta.set(docSnap.id, {
          clientUpdatedAt: typeof raw.clientUpdatedAt === 'number' ? raw.clientUpdatedAt : 0,
          deleted: Boolean(raw.deleted),
          title: typeof raw.title === 'string' ? raw.title : '',
          sig:
            raw.trackData && typeof raw.trackData === 'object'
              ? buildTrackSignature(raw.trackData as Partial<MusicTrack>)
              : '',
        });
      }
      if (raw.deleted) {
        if (PRESET_MUSIC_TRACK_ID_SET.has(id)) {
          deletedPresetIds.push(id);
        } else {
          deletedTrackIds.push(id);
        }
        return;
      }
      if (raw.trackData && typeof raw.trackData === 'object') {
        const tData = raw.trackData as unknown as MusicTrack;
        if (typeof tData.title === 'string' && tData.title.trim()) {
          tracks.push({ ...tData, id });
        }
      }
    });

    if (nextMeta) {
      cachedMusicMeta = nextMeta;
      cachedMusicMetaFetchedAt = Date.now();
    }
    return { ok: true, tracks, deletedPresetIds, deletedTrackIds };
  } catch (error) {
    markQuotaExceededIfNeeded(error);
    try {
      handleFirestoreError(error, OperationType.LIST, SHARED_MUSIC_COLLECTION);
    } catch (wrapped) {
      return {
        ok: false,
        tracks: [],
        deletedPresetIds: [],
        deletedTrackIds: [],
        error: wrapped instanceof Error ? wrapped.message : String(error),
      };
    }
  }
}

export function pushMusicToCloud(
  tracks: MusicTrack[],
  deletedPresetIds: string[],
  deletedTrackIds: string[],
  options?: { force?: boolean }
): Promise<{ ok: boolean; pushedCount: number; skippedCount: number; error?: string }> {
  return runSerializedCloudOp(SHARED_MUSIC_COLLECTION, async () => {
    if (!isVerifiedOwnerUser(auth.currentUser)) {
      return {
        ok: false,
        pushedCount: 0,
        skippedCount: 0,
        error: 'Cần đăng nhập Google Chủ Tiệm để đồng bộ nhạc Cloud App ↔ Web.',
      };
    }

    const quotaErr = await checkQuotaBlocked(options?.force);
    if (quotaErr) {
      return { ok: false, pushedCount: 0, skippedCount: 0, error: quotaErr };
    }

    const payloadSig = `${tracks
      .map((t) => `${t.id}:${buildTrackSignature(t)}`)
      .join('||')}#${deletedPresetIds.join(',')}/${deletedTrackIds.join(',')}`;
    if (!options?.force && payloadSig === lastPushedMusicSig) {
      return { ok: true, pushedCount: 0, skippedCount: tracks.length };
    }

    await ensureOwnerAdminDoc();

    const colRef = collection(db, SHARED_MUSIC_COLLECTION);
    let existingMap = cachedMusicMeta;

    const musicMetaFresh = Boolean(existingMap) && Date.now() - cachedMusicMetaFetchedAt < 15_000;
    if (!existingMap || (options?.force && !musicMetaFresh)) {
      const freshMap = new Map<string, CachedMusicMeta>();
      try {
        const snap = await getDocs(colRef);
        snap.forEach((d) => {
          const data = d.data() as Partial<CloudMusicDoc>;
          freshMap.set(d.id, {
            clientUpdatedAt: typeof data.clientUpdatedAt === 'number' ? data.clientUpdatedAt : 0,
            deleted: Boolean(data.deleted),
            title: typeof data.title === 'string' ? data.title : '',
            sig:
              data.trackData && typeof data.trackData === 'object'
                ? buildTrackSignature(data.trackData as Partial<MusicTrack>)
                : '',
          });
        });
        cachedMusicMeta = freshMap;
        cachedMusicMetaFetchedAt = Date.now();
        existingMap = freshMap;
      } catch (error) {
        markQuotaExceededIfNeeded(error);
        try {
          handleFirestoreError(error, OperationType.LIST, SHARED_MUSIC_COLLECTION);
        } catch (wrapped) {
          return {
            ok: false,
            pushedCount: 0,
            skippedCount: 0,
            error: wrapped instanceof Error ? wrapped.message : String(error),
          };
        }
      }
    }

    if (!existingMap) {
      existingMap = new Map();
      cachedMusicMeta = existingMap;
    }

    let pushedCount = 0;
    let skippedCount = 0;
    let firstError: string | undefined;
    const activeIdSet = new Set<string>();
    const allDeletedIds = Array.from(
      new Set([...deletedPresetIds, ...deletedTrackIds].map((id) => String(id).trim()).filter(Boolean))
    );
    const deletedSet = new Set(allDeletedIds);

    for (const track of tracks) {
      const id = String(track?.id || '').trim();
      if (!id || !VALID_DOC_ID_RE.test(id) || deletedSet.has(id)) continue;
      activeIdSet.add(id);

      const clientUpdatedAt = clampClientTimestamp(resolveTrackClientTimestamp(track));
      const title = truncateCodePoints(track.title || '', 240);
      const trackData = sanitizeFirestoreValue({
        ...track,
        id,
      }) as Record<string, unknown>;
      const sig = buildTrackSignature(track);
      const prev = existingMap.get(id);

      // Protect Cloud deletion tombstones from being resurrected by fresh-install presets (track-1..track-4)
      if (prev?.deleted && prev.clientUpdatedAt >= clientUpdatedAt) {
        skippedCount += 1;
        continue;
      }

      if (
        prev &&
        !prev.deleted &&
        prev.title === title &&
        prev.sig === sig &&
        prev.clientUpdatedAt >= clientUpdatedAt
      ) {
        skippedCount += 1;
        continue;
      }

      const writeTs = clampClientTimestamp(Math.max(clientUpdatedAt, prev ? Date.now() : clientUpdatedAt));

      try {
        await safeUpsertCloudDoc({
          collectionName: SHARED_MUSIC_COLLECTION,
          docId: id,
          knownExists: Boolean(prev),
          createData: {
            id,
            isPublic: true,
            deleted: false,
            title,
            clientUpdatedAt: writeTs,
            trackData,
          },
          updateData: {
            isPublic: true,
            deleted: false,
            title,
            clientUpdatedAt: writeTs,
            trackData,
          },
        });
        existingMap.set(id, { clientUpdatedAt: writeTs, deleted: false, title, sig });
        pushedCount += 1;
      } catch (wrapped) {
        markQuotaExceededIfNeeded(wrapped);
        if (!firstError) {
          firstError = wrapped instanceof Error ? wrapped.message : String(wrapped);
        }
        if (isFirestoreQuotaExceeded()) break;
      }
    }

    if (!isFirestoreQuotaExceeded()) {
      for (const delId of allDeletedIds) {
        if (!VALID_DOC_ID_RE.test(delId) || activeIdSet.has(delId)) continue;
        const prev = existingMap.get(delId);
        if (prev?.deleted) continue;

        const nowMs = clampClientTimestamp(Date.now());
        const safeTitle = truncateCodePoints(prev?.title || '', 240);
        try {
          await safeUpsertCloudDoc({
            collectionName: SHARED_MUSIC_COLLECTION,
            docId: delId,
            knownExists: Boolean(prev),
            createData: {
              id: delId,
              isPublic: false,
              deleted: true,
              title: safeTitle,
              clientUpdatedAt: nowMs,
              trackData: {},
            },
            updateData: {
              isPublic: false,
              deleted: true,
              title: safeTitle,
              clientUpdatedAt: nowMs,
              trackData: {},
            },
          });
          existingMap.set(delId, { clientUpdatedAt: nowMs, deleted: true, title: safeTitle, sig: '' });
          pushedCount += 1;
        } catch (wrapped) {
          markQuotaExceededIfNeeded(wrapped);
          if (isFirestoreQuotaExceeded()) break;
        }
      }
    }

    if (!firstError) {
      lastPushedMusicSig = payloadSig;
    }

    return { ok: !firstError, pushedCount, skippedCount, ...(firstError ? { error: firstError } : {}) };
  });
}

// ============================================================================
// 4. OWNER CLOUD SYNC (/owner_cloud_sync/{syncDocId})
// ============================================================================
const OWNER_DOC_ENTERTAINMENT = 'owner-entertainment';
const OWNER_DOC_PROFILE = 'owner-profile';
const OWNER_DOC_LOCAL_MODULES = 'owner-local-modules';
const OWNER_DOC_PROMPTS = 'owner-prompts';

function stripEntertainmentFieldsForCloudDoc(ent: EntertainmentState): Record<string, unknown> {
  const {
    prompts: _prompts,
    deletedPromptIds: _deletedPromptIds,
    customCharacterImages: _customImgs,
    deletedCustomImageIds: _deletedImgs,
    musicTracks: _musicTracks,
    deletedPresetTrackIds: _deletedPresetTracks,
    deletedTrackIds: _deletedTracks,
    movies: _movies,
    deletedMovieIds: _deletedMovies,
    deletedMovieTimestamps: _deletedMovieTimestamps,
    guestCurrenciesZeroedV2: _guestZeroed,
    ...rest
  } = ent;
  return sanitizeFirestoreValue(rest) as Record<string, unknown>;
}

function trimLocalModulesForFirestore(
  modules: Record<string, string>,
  maxTotalBytes = 680_000
): Record<string, string> {
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(modules)) {
    if (typeof v === 'string' && v.length > 0) {
      clean[k] = v;
    }
  }
  if (approxUtf8Bytes(clean) <= maxTotalBytes) {
    return clean;
  }

  // Strip oversized inline data URLs inside diary background collection/config first so diary text & all minigames still sync cleanly
  const compact: Record<string, string> = { ...clean };
  for (const key of Object.keys(compact)) {
    if (approxUtf8Bytes(compact) <= maxTotalBytes) {
      return compact;
    }
    if (!compact[key] || compact[key].length < 40_000) continue;
    try {
      const parsed = JSON.parse(compact[key]) as unknown;
      const scrubbed = JSON.stringify(parsed, (_k, val) => {
        if (typeof val === 'string' && val.startsWith('data:image/') && val.length > 90_000) {
          return '';
        }
        return val;
      });
      compact[key] = scrubbed;
    } catch {
      if (compact[key].length > 160_000) {
        delete compact[key];
      }
    }
  }
  if (approxUtf8Bytes(compact) <= maxTotalBytes) {
    return compact;
  }

  // Fallback: omit largest single entries until safely under ceiling
  const entries = Object.entries(compact).sort((a, b) => a[1].length - b[1].length);
  const finalOut: Record<string, string> = {};
  let running = 64;
  for (const [k, v] of entries) {
    const cost = k.length + v.length + 16;
    if (running + cost <= maxTotalBytes) {
      finalOut[k] = v;
      running += cost;
    }
  }
  return finalOut;
}

function parseOwnerCloudSyncSnapshot(
  docs: Array<{ id: string; data: Partial<OwnerCloudSyncFirestoreDoc> }>
): { update: OwnerCloudSyncUpdate; hasAnyDoc: boolean; meta: Map<string, CachedOwnerMeta> } {
  const meta = new Map<string, CachedOwnerMeta>();
  const update: OwnerCloudSyncUpdate = { clientUpdatedAt: 0 };
  let hasAnyDoc = false;

  for (const entry of docs) {
    const raw = entry.data;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : entry.id;
    const ts = typeof raw.clientUpdatedAt === 'number' ? raw.clientUpdatedAt : 0;
    meta.set(entry.id, { clientUpdatedAt: ts });
    if (ts > update.clientUpdatedAt) {
      update.clientUpdatedAt = ts;
    }
    const payloadRaw =
      raw.payloadData && typeof raw.payloadData === 'object' ? raw.payloadData : null;
    if (!payloadRaw) continue;
    const payload = restoreSanitizedFirestoreValue(payloadRaw) as Record<string, unknown>;
    hasAnyDoc = true;

    if (id === OWNER_DOC_ENTERTAINMENT) {
      if (payload.data && typeof payload.data === 'object') {
        update.entertainment = payload.data as Partial<EntertainmentState>;
      }
    } else if (id === OWNER_DOC_PROFILE) {
      if (payload.profile && typeof payload.profile === 'object') {
        update.profile = payload.profile as Partial<AppSettings['profile']>;
      }
      if (payload.themeSettings && typeof payload.themeSettings === 'object') {
        update.themeSettings = payload.themeSettings as Partial<AppSettings>;
      }
      if (payload.deviceUserAccounts && typeof payload.deviceUserAccounts === 'object') {
        update.deviceUserAccounts = payload.deviceUserAccounts as DeviceUserAccountStore;
      }
    } else if (id === OWNER_DOC_LOCAL_MODULES) {
      if (payload.modules && typeof payload.modules === 'object') {
        update.localModules = payload.modules as Record<string, string>;
      }
    } else if (id === OWNER_DOC_PROMPTS) {
      if (Array.isArray(payload.prompts)) {
        update.prompts = payload.prompts as PromptItem[];
      }
      if (Array.isArray(payload.deletedPromptIds)) {
        update.deletedPromptIds = payload.deletedPromptIds as string[];
      }
      if (Array.isArray(payload.customCharacterImages)) {
        update.customCharacterImages = payload.customCharacterImages as CustomCharImage[];
      }
      if (Array.isArray(payload.deletedCustomImageIds)) {
        update.deletedCustomImageIds = payload.deletedCustomImageIds as string[];
      }
      if (Array.isArray(payload.tags)) {
        update.tags = payload.tags as TagItem[];
      }
      if (Array.isArray(payload.deletedTagNames)) {
        update.deletedTagNames = payload.deletedTagNames as string[];
      }
      if (typeof payload.tagsUpdatedAt === 'number' && Number.isFinite(payload.tagsUpdatedAt)) {
        update.tagsUpdatedAt = payload.tagsUpdatedAt;
      }
      if (Array.isArray(payload.collections)) {
        update.collections = payload.collections as CollectionItem[];
      }
      if (Array.isArray(payload.deletedCollectionIds)) {
        update.deletedCollectionIds = payload.deletedCollectionIds as string[];
      }
    }
  }

  return { update, hasAnyDoc, meta };
}

export function subscribeOwnerCloudSync(
  isCloudOwner: boolean,
  onUpdate: (payload: OwnerCloudSyncUpdate) => void
): Unsubscribe {
  if (!isCloudOwner) {
    return () => {};
  }
  return createQuotaSafeSubscription(() => {
    const colRef = collection(db, OWNER_CLOUD_SYNC_COLLECTION);
    const q = query(colRef, where('ownerOnly', '==', true));

    return onSnapshot(
      q,
      (snapshot) => {
        const docs: Array<{ id: string; data: Partial<OwnerCloudSyncFirestoreDoc> }> = [];
        snapshot.forEach((docSnap) => {
          docs.push({
            id: docSnap.id,
            data: docSnap.data() as Partial<OwnerCloudSyncFirestoreDoc>,
          });
        });
        const { update, hasAnyDoc, meta } = parseOwnerCloudSyncSnapshot(docs);
        cachedOwnerSyncMeta = meta;
        cachedOwnerSyncMetaFetchedAt = Date.now();
        if (hasAnyDoc) {
          onUpdate(update);
        }
      },
      (error) => {
        markQuotaExceededIfNeeded(error);
        try {
          handleFirestoreError(error, OperationType.LIST, OWNER_CLOUD_SYNC_COLLECTION);
        } catch {
          // Logged via handleFirestoreError
        }
      }
    );
  });
}

export async function pullOwnerCloudSyncOnce(
  isCloudOwner: boolean,
  options?: { force?: boolean }
): Promise<{ ok: boolean; update: OwnerCloudSyncUpdate | null; error?: string }> {
  if (!isCloudOwner || !isVerifiedOwnerUser(auth.currentUser)) {
    return { ok: false, update: null };
  }
  const quotaErr = await checkQuotaBlocked(options?.force);
  if (quotaErr) {
    return { ok: false, update: null, error: quotaErr };
  }
  try {
    const colRef = collection(db, OWNER_CLOUD_SYNC_COLLECTION);
    const snapshot = await getDocs(query(colRef, where('ownerOnly', '==', true)));
    const docs: Array<{ id: string; data: Partial<OwnerCloudSyncFirestoreDoc> }> = [];
    snapshot.forEach((docSnap) => {
      docs.push({
        id: docSnap.id,
        data: docSnap.data() as Partial<OwnerCloudSyncFirestoreDoc>,
      });
    });
    const { update, hasAnyDoc, meta } = parseOwnerCloudSyncSnapshot(docs);
    cachedOwnerSyncMeta = meta;
    cachedOwnerSyncMetaFetchedAt = Date.now();
    return { ok: true, update: hasAnyDoc ? update : null };
  } catch (error) {
    markQuotaExceededIfNeeded(error);
    try {
      handleFirestoreError(error, OperationType.LIST, OWNER_CLOUD_SYNC_COLLECTION);
    } catch (wrapped) {
      return {
        ok: false,
        update: null,
        error: wrapped instanceof Error ? wrapped.message : String(error),
      };
    }
  }
}

export function pushOwnerCloudSync(params: {
  clientUpdatedAt: number;
  entertainment: EntertainmentState;
  profile: AppSettings['profile'];
  themeSettings: Partial<AppSettings>;
  deviceUserAccounts: DeviceUserAccountStore;
  localModules: Record<string, string>;
  tags?: TagItem[];
  deletedTagNames?: string[];
  tagsUpdatedAt?: number;
  collections?: CollectionItem[];
  deletedCollectionIds?: string[];
  force?: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  return runSerializedCloudOp(OWNER_CLOUD_SYNC_COLLECTION, async () => {
    if (!isVerifiedOwnerUser(auth.currentUser)) {
      return { ok: false, error: 'Chưa kết nối Google Chủ Tiệm.' };
    }

    const quotaErr = await checkQuotaBlocked(params.force);
    if (quotaErr) {
      return { ok: false, error: quotaErr };
    }

    const ent = params.entertainment;
    const tagsSig = Array.isArray(params.tags)
      ? `${params.tags.length}:${params.tags.map((t) => t.name.trim().toLowerCase()).sort().join(',')}`
      : '';
    const delTagsSig = Array.isArray(params.deletedTagNames)
      ? `${params.deletedTagNames.length}:${[...params.deletedTagNames].sort().join(',')}`
      : '';
    const tagsVaultLen = params.localModules?.tbgm_permanent_tags_vault_v1?.length || 0;
    const sumMap = (m: unknown) =>
      m && typeof m === 'object'
        ? Object.values(m as Record<string, unknown>).reduce<number>(
            (acc, v) => acc + (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : 0),
            0
          )
        : 0;
    const dreamTotal = sumMap(ent.dreamBalances);
    const candyTotal = sumMap(ent.candyBalances);
    const starTotal = sumMap(ent.starBalances);
    const checkedByMonthSig = ent.checkedDaysByMonth
      ? Object.entries(ent.checkedDaysByMonth)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, v]) => `${k}:${Array.isArray(v) ? v.length : 0}`)
          .join(',')
      : '';
    const ownerSig = `${params.clientUpdatedAt}|${ent.coins}|${dreamTotal}:${candyTotal}:${starTotal}|${ent.exp}|${ent.checkInStreak || 0}:${checkedByMonthSig}|${ent.inventory?.length || 0}:${ent.inventoryUpdatedAt || 0}|${ent.prompts?.length || 0}|${ent.customCharacterImages?.length || 0}|${Object.keys(params.localModules || {}).length}:${tagsVaultLen}|${tagsSig}|${delTagsSig}|${params.tagsUpdatedAt || 0}|${params.collections?.length || 0}|${params.profile.displayName || ''}:${(params.profile.avatar || '').length}`;
    if (!params.force && ownerSig === lastPushedOwnerSyncSig) {
      return { ok: true };
    }

    await ensureOwnerAdminDoc();

    const colRef = collection(db, OWNER_CLOUD_SYNC_COLLECTION);
    let existingMap = cachedOwnerSyncMeta;

    const ownerMetaFresh = Boolean(existingMap) && Date.now() - cachedOwnerSyncMetaFetchedAt < 15_000;
    if (!existingMap || (params.force && !ownerMetaFresh)) {
      const freshMap = new Map<string, CachedOwnerMeta>();
      try {
        const snap = await getDocs(query(colRef, where('ownerOnly', '==', true)));
        snap.forEach((d) => {
          const data = d.data() as Partial<OwnerCloudSyncFirestoreDoc>;
          freshMap.set(d.id, {
            clientUpdatedAt: typeof data.clientUpdatedAt === 'number' ? data.clientUpdatedAt : 0,
          });
        });
        cachedOwnerSyncMeta = freshMap;
        cachedOwnerSyncMetaFetchedAt = Date.now();
        existingMap = freshMap;
      } catch (error) {
        markQuotaExceededIfNeeded(error);
        try {
          handleFirestoreError(error, OperationType.LIST, OWNER_CLOUD_SYNC_COLLECTION);
        } catch (wrapped) {
          return {
            ok: false,
            error: wrapped instanceof Error ? wrapped.message : String(error),
          };
        }
      }
    }

    if (!existingMap) {
      existingMap = new Map();
      cachedOwnerSyncMeta = existingMap;
    }

    const clientTs = clampClientTimestamp(params.clientUpdatedAt || Date.now());

    // 1. owner-entertainment (keep safely below Firestore 1 MiB protobuf ceiling)
    let compactEnt = stripEntertainmentFieldsForCloudDoc(params.entertainment);
    if (approxUtf8Bytes({ data: compactEnt }) > 740_000) {
      delete compactEnt.giftBoxHistory;
      delete compactEnt.luckyGiftHistory;
    }
    if (approxUtf8Bytes({ data: compactEnt }) > 740_000) {
      compactEnt = scrubOversizedDataUrls(compactEnt, 60_000) as Record<string, unknown>;
    }

    // 2. owner-profile
    const compactAvatar = await compressDataUrlIfOversized(
      typeof params.profile.avatar === 'string' ? params.profile.avatar : '',
      140_000
    );
    const cleanAccounts = {
      activeAccountId: params.deviceUserAccounts.activeAccountId,
      accounts: await Promise.all(
        (params.deviceUserAccounts.accounts || []).slice(0, 20).map(async (acc) => ({
          ...acc,
          avatarUrl: await compressDataUrlIfOversized(acc.avatarUrl || '', 80_000),
        }))
      ),
    };
    const profilePayloadRaw = sanitizeFirestoreValue({
      profile: {
        ...params.profile,
        avatar: compactAvatar,
      },
      themeSettings: params.themeSettings,
      deviceUserAccounts: cleanAccounts,
    }) as Record<string, unknown>;

    // 3. owner-local-modules
    const compactModules = trimLocalModulesForFirestore(params.localModules, 680_000);
    const modulesPayloadRaw = sanitizeFirestoreValue({
      modules: compactModules,
    }) as Record<string, unknown>;

    // 4. owner-prompts (prompts, custom character images, plus exact tags & collections catalog)
    const compactImages = await Promise.all(
      (params.entertainment.customCharacterImages || []).slice(0, 120).map(async (img) => ({
        ...img,
        imageUrl: await compressDataUrlIfOversized(img.imageUrl || '', 100_000),
      }))
    );
    const catalogExtras: Record<string, unknown> = {};
    if (Array.isArray(params.tags)) {
      catalogExtras.tags = params.tags.slice(0, 300);
    }
    if (Array.isArray(params.deletedTagNames)) {
      catalogExtras.deletedTagNames = params.deletedTagNames.slice(0, 300);
    }
    if (typeof params.tagsUpdatedAt === 'number' && Number.isFinite(params.tagsUpdatedAt)) {
      catalogExtras.tagsUpdatedAt = clampClientTimestamp(params.tagsUpdatedAt);
    }
    if (Array.isArray(params.collections)) {
      catalogExtras.collections = params.collections.slice(0, 200);
    }
    if (Array.isArray(params.deletedCollectionIds)) {
      catalogExtras.deletedCollectionIds = params.deletedCollectionIds.slice(0, 200);
    }

    let promptsPayloadRaw = sanitizeFirestoreValue({
      prompts: params.entertainment.prompts || [],
      deletedPromptIds: params.entertainment.deletedPromptIds || [],
      customCharacterImages: compactImages,
      deletedCustomImageIds: params.entertainment.deletedCustomImageIds || [],
      ...catalogExtras,
    }) as Record<string, unknown>;
    if (approxUtf8Bytes(promptsPayloadRaw) > 740_000) {
      promptsPayloadRaw = sanitizeFirestoreValue({
        prompts: params.entertainment.prompts || [],
        deletedPromptIds: params.entertainment.deletedPromptIds || [],
        customCharacterImages: compactImages.filter((i) => !i.imageUrl.startsWith('data:')),
        deletedCustomImageIds: params.entertainment.deletedCustomImageIds || [],
        ...catalogExtras,
      }) as Record<string, unknown>;
    }

    const docsToWrite: Array<{ docId: string; payloadData: Record<string, unknown> }> = [
      { docId: OWNER_DOC_ENTERTAINMENT, payloadData: { data: compactEnt } },
      { docId: OWNER_DOC_PROFILE, payloadData: profilePayloadRaw },
      { docId: OWNER_DOC_LOCAL_MODULES, payloadData: modulesPayloadRaw },
      { docId: OWNER_DOC_PROMPTS, payloadData: promptsPayloadRaw },
    ];

    const incomingIsWipedGuest = isWipedOrFreshGuestEntertainment(params.entertainment);
    let firstError: string | undefined;

    await Promise.all(
      docsToWrite.map(async (entry) => {
        if (
          entry.docId === OWNER_DOC_ENTERTAINMENT &&
          incomingIsWipedGuest &&
          existingMap.has(OWNER_DOC_ENTERTAINMENT)
        ) {
          return;
        }
        if (Object.keys(entry.payloadData).length > 150) {
          if (!firstError) {
            firstError = `Dữ liệu ${entry.docId} vượt quá 150 trường hợp lệ.`;
          }
          return;
        }
        if (approxUtf8Bytes(entry.payloadData) > 860_000) {
          if (!firstError) {
            firstError = `Gói dữ liệu ${entry.docId} vượt quá giới hạn dung lượng Cloud 1MB.`;
          }
          return;
        }
        const prev = existingMap.get(entry.docId);
        try {
          await safeUpsertCloudDoc({
            collectionName: OWNER_CLOUD_SYNC_COLLECTION,
            docId: entry.docId,
            knownExists: Boolean(prev),
            createData: {
              id: entry.docId,
              ownerOnly: true,
              clientUpdatedAt: clientTs,
              payloadData: entry.payloadData,
            },
            updateData: {
              clientUpdatedAt: clientTs,
              payloadData: entry.payloadData,
            },
          });
          existingMap.set(entry.docId, { clientUpdatedAt: clientTs });
        } catch (wrapped) {
          markQuotaExceededIfNeeded(wrapped);
          if (!firstError) {
            firstError = wrapped instanceof Error ? wrapped.message : String(wrapped);
          }
        }
      })
    );

    if (!firstError) {
      lastPushedOwnerSyncSig = ownerSig;
    }

    return firstError ? { ok: false, error: firstError } : { ok: true };
  });
}
