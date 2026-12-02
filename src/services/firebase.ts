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
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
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
    tenantId?: string | null;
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
  if (!isQuota) {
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

// Mandatory startup Firestore connectivity & quota check
async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (recordFirestoreQuotaExceeded(error)) {
      return false;
    }
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return true;
  }
}

const initialConnectionCheckPromise: Promise<boolean> = isFirestoreQuotaExceeded()
  ? Promise.resolve(false)
  : testConnection();

export function waitForInitialConnectionCheck(): Promise<boolean> {
  if (isFirestoreQuotaExceeded()) return Promise.resolve(false);
  return initialConnectionCheckPromise;
}

export async function probeFirestoreQuota(): Promise<boolean> {
  const ok = await testConnection();
  if (ok) {
    clearFirestoreQuotaCooldown();
  }
  return ok;
}

