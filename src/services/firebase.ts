import { initializeApp, getApps } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  setLogLevel,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

setLogLevel('silent');

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const db = (() => {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
})();
export const auth = getAuth(app);
void setPersistence(auth, browserLocalPersistence).catch(() => undefined);

export const BOOTSTRAPPED_OWNER_EMAIL = 'sylus1012@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: boolean | string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const FIRESTORE_QUOTA_STORAGE_KEY = 'tbgm_firestore_quota_cooldown_until';
const FIRESTORE_QUOTA_COOLDOWN_MS = 30 * 60_000;

let quotaCooldownUntilTs = (() => {
  try {
    const raw = Number(window.localStorage.getItem(FIRESTORE_QUOTA_STORAGE_KEY) || 0);
    return Number.isFinite(raw) && raw > Date.now() ? raw : 0;
  } catch {
    return 0;
  }
})();

const activeFirestoreUnsubscribes = new Set<() => void>();

export function registerActiveFirestoreUnsubscribe(unsub: () => void): () => void {
  activeFirestoreUnsubscribes.add(unsub);
  return () => {
    activeFirestoreUnsubscribes.delete(unsub);
    try {
      unsub();
    } catch {
      // Ignore unsubscribe errors
    }
  };
}

function stopAllActiveFirestoreListeners(): void {
  const list = Array.from(activeFirestoreUnsubscribes);
  activeFirestoreUnsubscribes.clear();
  for (const unsub of list) {
    try {
      unsub();
    } catch {
      // Ignore unsubscribe errors
    }
  }
}

export function isOfflineFirestoreError(raw: unknown): boolean {
  const code = (raw as { code?: string } | null)?.code || '';
  if (code === 'unavailable') return true;
  const msg = raw instanceof Error ? raw.message : String(raw ?? '');
  const lower = msg.toLowerCase();
  return (
    lower.includes('client is offline') ||
    lower.includes('could not reach cloud firestore backend') ||
    lower.includes('failed to get document because the client is offline') ||
    lower.includes('network error')
  );
}

export function isQuotaExceededError(raw: unknown): boolean {
  const code = (raw as { code?: string } | null)?.code || '';
  if (code === 'resource-exhausted') return true;
  const msg = raw instanceof Error ? raw.message : String(raw ?? '');
  const lower = msg.toLowerCase();
  return (
    lower.includes('quota exceeded') ||
    lower.includes('quota limit exceeded') ||
    lower.includes('resource-exhausted') ||
    lower.includes('free daily read units')
  );
}

export function recordFirestoreQuotaExceeded(raw: unknown): boolean {
  if (!isQuotaExceededError(raw)) return false;
  quotaCooldownUntilTs = Date.now() + FIRESTORE_QUOTA_COOLDOWN_MS;
  try {
    window.localStorage.setItem(FIRESTORE_QUOTA_STORAGE_KEY, String(quotaCooldownUntilTs));
  } catch {
    // Ignore storage errors
  }
  stopAllActiveFirestoreListeners();
  return true;
}

export function isFirestoreQuotaExceeded(): boolean {
  if (Date.now() < quotaCooldownUntilTs) return true;
  try {
    const stored = Number(window.localStorage.getItem(FIRESTORE_QUOTA_STORAGE_KEY) || 0);
    if (Number.isFinite(stored) && stored > Date.now()) {
      quotaCooldownUntilTs = stored;
      return true;
    }
    if (stored > 0) {
      window.localStorage.removeItem(FIRESTORE_QUOTA_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return false;
}

export function clearFirestoreQuotaCooldown(): void {
  quotaCooldownUntilTs = 0;
  try {
    window.localStorage.removeItem(FIRESTORE_QUOTA_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const isQuota = recordFirestoreQuotaExceeded(error);
  const isOffline = isOfflineFirestoreError(error);
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  if (isOffline) {
    // Transient offline/network state: rely on local/server fallback without triggering error overlays
  } else if (!isQuota) {
    console.error('Firestore Error: ', JSON.stringify(errInfo));
  } else {
    console.warn('Firestore Quota Reached (Circuit-Breaker Active):', path || operationType);
  }
  throw new Error(JSON.stringify(errInfo));
}

export function isVerifiedOwnerUser(user: User | null | undefined): boolean {
  if (!user || !user.email || !user.emailVerified) return false;
  return user.email.trim().toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL;
}

export async function signInOwnerWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutCloudSync(): Promise<void> {
  await signOut(auth);
}

let cachedConnectionOk: boolean | null = null;
let activeConnectionCheckPromise: Promise<boolean> | null = null;

// Mandatory startup Firestore connectivity & quota check
async function testConnection(): Promise<boolean> {
  try {
    await Promise.race([
      getDocFromServer(doc(db, 'test', 'connection')),
      new Promise<never>((_resolve, reject) =>
        window.setTimeout(() => reject(new Error('network error: firestore probe timeout')), 6000)
      ),
    ]);
    cachedConnectionOk = true;
    return true;
  } catch (error) {
    if (recordFirestoreQuotaExceeded(error)) {
      cachedConnectionOk = false;
      return false;
    }
    if (isOfflineFirestoreError(error)) {
      return true;
    }
    return true;
  }
}

export function waitForInitialConnectionCheck(): Promise<boolean> {
  if (isFirestoreQuotaExceeded()) return Promise.resolve(false);
  if (cachedConnectionOk === true) return Promise.resolve(true);
  if (!activeConnectionCheckPromise) {
    activeConnectionCheckPromise = testConnection().finally(() => {
      activeConnectionCheckPromise = null;
    });
  }
  return activeConnectionCheckPromise;
}

export async function probeFirestoreQuota(): Promise<boolean> {
  cachedConnectionOk = null;
  const ok = await testConnection();
  if (ok) {
    clearFirestoreQuotaCooldown();
  }
  return ok;
}

