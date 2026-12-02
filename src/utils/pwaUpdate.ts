import {
  APP_RELEASE_HISTORY,
  CURRENT_RELEASE_VERSION,
  type AppReleaseNote,
} from '../data/releaseHistory';

export interface PwaUpdateStatus {
  supported: boolean;
  checking: boolean;
  updateAvailable: boolean;
  lastCheckedAt: number | null;
  appVersion: string | null;
  latestReleaseVersion: string;
  latestReleases: AppReleaseNote[];
  pendingTargetVersion: string | null;
}

export type UpdateNoticeTab = 'char-updates' | 'owner-updates' | 'system-history';

export interface UpdateNoticeDetail {
  mode: 'update-available' | 'just-updated' | 'history';
  initialTab?: UpdateNoticeTab;
  targetVersion?: string;
  releaseVersion?: string;
  releases?: AppReleaseNote[];
  buildVersion?: string | null;
}

export const OPEN_UPDATE_NOTICE_EVENT = 'tbgm:open-update-notice';
export const SEEN_RELEASE_VERSION_KEY = 'tbgm_seen_release_version_v1';
export const JUST_UPDATED_FORCE_KEY = 'tbgm_just_updated_force_v1';

export function getPlatformSeenReleaseKey(): string {
  if (typeof window === 'undefined') return SEEN_RELEASE_VERSION_KEY;
  try {
    const isStandaloneApp =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    return isStandaloneApp
      ? 'tbgm_seen_release_version_app_v1'
      : 'tbgm_seen_release_version_web_v1';
  } catch {
    return SEEN_RELEASE_VERSION_KEY;
  }
}

type Listener = (status: PwaUpdateStatus) => void;

const listeners = new Set<Listener>();
const SW_RELOAD_THROTTLE_KEY = 'tbgm_sw_reloaded_at';
const RELOADED_FOR_VERSION_KEY = 'tbgm_reloaded_for_version';
const KNOWN_VERSION_KEY = 'tbgm_known_app_version';
const RUNNING_BUILD_VERSION =
  typeof __TBGM_BUILD_VERSION__ === 'string' ? __TBGM_BUILD_VERSION__.trim() : '';

let status: PwaUpdateStatus = {
  supported: typeof window !== 'undefined' && 'serviceWorker' in navigator,
  checking: false,
  updateAvailable: false,
  lastCheckedAt: null,
  appVersion: RUNNING_BUILD_VERSION || null,
  latestReleaseVersion: CURRENT_RELEASE_VERSION,
  latestReleases: APP_RELEASE_HISTORY,
  pendingTargetVersion: null,
};

let initialized = false;
let isReloading = false;
let checkInFlight: Promise<{ changed: boolean; targetVersion: string }> | null = null;
let lastCheckStartedAt = 0;
let initialRuntimeVersion: string | null = null;
let notifiedTargetVersionInSession: string | null = null;

function isUserActivelyTyping(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function notify() {
  for (const cb of listeners) {
    try {
      cb({ ...status });
    } catch {
      // Ignore subscriber errors
    }
  }
}

function setStatus(patch: Partial<PwaUpdateStatus>) {
  status = { ...status, ...patch };
  notify();
}

function stripSyncQueryParam() {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('_sync')) {
      url.searchParams.delete('_sync');
      window.history.replaceState(window.history.state, '', url.toString());
    }
  } catch {
    // Ignore restricted history API
  }
}

async function clearStalePwaCachesAndSw(): Promise<boolean> {
  let clearedSomething = false;
  if (typeof window === 'undefined') return false;
  try {
    if ('caches' in window) {
      const keys = await window.caches.keys();
      if (keys.length > 0) {
        clearedSomething = true;
        await Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false)));
      }
    }
  } catch {
    // Ignore restricted cache API errors
  }
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      if (regs.length > 0) {
        clearedSomething = true;
        await Promise.all(
          regs.map(async (reg) => {
            try {
              if (reg.waiting) {
                reg.waiting.postMessage({ type: 'SKIP_WAITING' });
              }
            } catch {
              // ignore
            }
            await reg.unregister().catch(() => false);
          })
        );
      }
    }
  } catch {
    // Ignore restricted SW API errors
  }
  return clearedSomething;
}

function safeReloadOnce(bypassThrottle = false, targetVersion = '') {
  if (typeof window === 'undefined' || isReloading) return;
  if (!bypassThrottle && isUserActivelyTyping()) {
    return;
  }
  try {
    if (!bypassThrottle) {
      if (
        targetVersion &&
        window.sessionStorage.getItem(RELOADED_FOR_VERSION_KEY) === targetVersion
      ) {
        return;
      }
      const lastReload = Number(window.sessionStorage.getItem(SW_RELOAD_THROTTLE_KEY) || 0);
      if (Number.isFinite(lastReload) && Date.now() - lastReload < 30_000) {
        return;
      }
    }
    window.sessionStorage.setItem(SW_RELOAD_THROTTLE_KEY, String(Date.now()));
    if (targetVersion) {
      window.sessionStorage.setItem(RELOADED_FOR_VERSION_KEY, targetVersion);
    }
  } catch {
    // Proceed even if sessionStorage is unavailable
  }
  isReloading = true;
  void clearStalePwaCachesAndSw().finally(() => {
    try {
      // Cache-busting replace forces Android WebAPK / Samsung Internet to fetch fresh HTML
      const url = new URL(window.location.href);
      url.searchParams.set('_sync', String(Date.now()));
      window.location.replace(url.toString());
    } catch {
      window.location.reload();
    }
  });
}

async function checkServerVersionChange(
  force = false
): Promise<{ changed: boolean; targetVersion: string }> {
  if (typeof window === 'undefined') return { changed: false, targetVersion: '' };
  if (checkInFlight) return checkInFlight;
  const now = Date.now();
  if (!force && now - lastCheckStartedAt < 4_000) {
    return { changed: false, targetVersion: '' };
  }
  lastCheckStartedAt = now;

  checkInFlight = (async () => {
    try {
      const res = await fetch(`/api/app-version?t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!res.ok) return { changed: false, targetVersion: '' };
      const data = (await res.json()) as {
        version?: string;
        buildVersion?: string | null;
        builtAt?: string | null;
        releaseVersion?: string;
        releases?: AppReleaseNote[];
      };
      const nextVersion = typeof data.version === 'string' ? data.version.trim() : '';
      const serverBuildVersion =
        typeof data.buildVersion === 'string' ? data.buildVersion.trim() : '';
      const serverBootTs = Number(data.builtAt || 0);
      const serverReleaseVersion =
        typeof data.releaseVersion === 'string' && data.releaseVersion.trim()
          ? data.releaseVersion.trim()
          : CURRENT_RELEASE_VERSION;
      const serverReleases =
        Array.isArray(data.releases) && data.releases.length > 0
          ? data.releases
          : APP_RELEASE_HISTORY;
      if (!nextVersion) return { changed: false, targetVersion: '' };

      const prevSessionVersion = (() => {
        try {
          return window.sessionStorage.getItem(KNOWN_VERSION_KEY) || '';
        } catch {
          return '';
        }
      })();

      try {
        window.sessionStorage.setItem(KNOWN_VERSION_KEY, nextVersion);
      } catch {
        // Ignore
      }

      setStatus({
        appVersion: nextVersion,
        lastCheckedAt: Date.now(),
        latestReleaseVersion: serverReleaseVersion,
        latestReleases: serverReleases,
      });

      // 1. Live release version mismatch (server released a newer changelog version than this loaded JS bundle)
      if (serverReleaseVersion && serverReleaseVersion !== CURRENT_RELEASE_VERSION) {
        setStatus({ updateAvailable: true, pendingTargetVersion: serverReleaseVersion });
        return { changed: true, targetVersion: serverReleaseVersion };
      }

      // 2. In PROD builds, compare exact compiled bundle ID against live build-version.json
      if (
        import.meta.env.PROD &&
        RUNNING_BUILD_VERSION &&
        serverBuildVersion &&
        RUNNING_BUILD_VERSION !== serverBuildVersion
      ) {
        setStatus({ updateAvailable: true, pendingTargetVersion: serverBuildVersion });
        return { changed: true, targetVersion: serverBuildVersion };
      }

      // 3. In DEV builds, if this installed PWA tab loaded a cached JS bundle compiled BEFORE
      // the current server restart (e.g. Samsung Browser WebAPK disk cache), surface update notice.
      const runningTs = Number(RUNNING_BUILD_VERSION || 0);
      if (
        !import.meta.env.PROD &&
        Number.isFinite(runningTs) &&
        runningTs > 0 &&
        Number.isFinite(serverBootTs) &&
        serverBootTs > 0 &&
        runningTs < serverBootTs - 20_000
      ) {
        setStatus({ updateAvailable: true, pendingTargetVersion: nextVersion });
        return { changed: true, targetVersion: nextVersion };
      }

      // 4. Per-runtime memory check (detects server restart/update while tab is open)
      if (initialRuntimeVersion && initialRuntimeVersion !== nextVersion) {
        setStatus({ updateAvailable: true, pendingTargetVersion: nextVersion });
        return { changed: true, targetVersion: nextVersion };
      }
      if (!initialRuntimeVersion) {
        initialRuntimeVersion = nextVersion;
      }

      if (prevSessionVersion && prevSessionVersion !== nextVersion) {
        setStatus({ updateAvailable: true, pendingTargetVersion: nextVersion });
        return { changed: true, targetVersion: nextVersion };
      }

      setStatus({ updateAvailable: false, pendingTargetVersion: null });
      return { changed: false, targetVersion: nextVersion };
    } catch {
      return { changed: false, targetVersion: '' };
    } finally {
      checkInFlight = null;
    }
  })();

  return checkInFlight;
}

export function subscribePwaUpdateStatus(cb: Listener): () => void {
  listeners.add(cb);
  cb({ ...status });
  return () => {
    listeners.delete(cb);
  };
}

export function getPwaUpdateStatus(): PwaUpdateStatus {
  return { ...status };
}

export function initPwaLiveSync(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  stripSyncQueryParam();

  try {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'TBGM_FORCE_RELOAD') {
          safeReloadOnce();
        }
      });

      const hadControllerAtBoot = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadControllerAtBoot) {
          safeReloadOnce();
        }
      });
    }

    // Purge any stale caches / Service Workers on startup
    void clearStalePwaCachesAndSw();

    const runLiveVersionCheck = () => {
      if (document.visibilityState === 'hidden' || isUserActivelyTyping()) return;
      void checkServerVersionChange(false).then(({ changed, targetVersion }) => {
        if (changed) {
          if (
            status.latestReleaseVersion &&
            status.latestReleaseVersion !== CURRENT_RELEASE_VERSION &&
            !isUserActivelyTyping()
          ) {
            safeReloadOnce(false, targetVersion || status.latestReleaseVersion);
          }
          if (targetVersion && notifiedTargetVersionInSession === targetVersion) {
            return;
          }
          notifiedTargetVersionInSession = targetVersion || status.latestReleaseVersion;
          triggerOpenUpdateNotice({
            mode: 'update-available',
            targetVersion,
            releaseVersion: status.latestReleaseVersion,
            releases: status.latestReleases,
            buildVersion: status.appVersion,
          });
        }
      });
    };

    runLiveVersionCheck();
    // Calm 60s background check (online/visibility/pageshow trigger checks when idle)
    window.setInterval(runLiveVersionCheck, 60_000);
    window.addEventListener('online', runLiveVersionCheck);
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        runLiveVersionCheck();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        runLiveVersionCheck();
      }
    });
  } catch {
    // Ignore restricted WebView contexts
  }
}

export function triggerOpenUpdateNotice(detail?: UpdateNoticeDetail): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent<UpdateNoticeDetail>(OPEN_UPDATE_NOTICE_EVENT, {
        detail: detail || {
          mode: status.updateAvailable ? 'update-available' : 'history',
          targetVersion: status.pendingTargetVersion || undefined,
          releaseVersion: status.latestReleaseVersion,
          releases: status.latestReleases,
          buildVersion: status.appVersion,
        },
      })
    );
  } catch {
    // Ignore CustomEvent issues
  }
}

export function applyUpdateReloadNow(targetVersion = ''): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(JUST_UPDATED_FORCE_KEY, '1');
  } catch {
    // Ignore storage restrictions
  }
  safeReloadOnce(true, targetVersion);
}

export async function checkForAppUpdateNow(): Promise<{
  updated: boolean;
  message: string;
}> {
  if (typeof window === 'undefined') {
    return { updated: false, message: 'Không khả dụng.' };
  }
  setStatus({ checking: true });
  try {
    const cleared = await clearStalePwaCachesAndSw();
    const { changed: versionChanged, targetVersion } = await checkServerVersionChange(true);

    setStatus({ checking: false, lastCheckedAt: Date.now() });
    if (versionChanged) {
      notifiedTargetVersionInSession = targetVersion || status.latestReleaseVersion;
      triggerOpenUpdateNotice({
        mode: 'update-available',
        targetVersion,
        releaseVersion: status.latestReleaseVersion,
        releases: status.latestReleases,
        buildVersion: status.appVersion,
      });
      return {
        updated: true,
        message: 'Đã tìm thấy bản cập nhật mới — mở bảng chi tiết phiên bản ngay! ✨',
      };
    }

    if (cleared) {
      applyUpdateReloadNow(targetVersion);
      return {
        updated: true,
        message: 'Đã dọn bộ nhớ đệm & đang tải lại bản mới nhất! ✨',
      };
    }

    return {
      updated: false,
      message: 'App đang chạy đúng phiên bản mới nhất đồng bộ với web rồi nè! 🌸',
    };
  } catch {
    setStatus({ checking: false, lastCheckedAt: Date.now() });
    return {
      updated: false,
      message: 'Chưa kiểm tra được bản cập nhật mới lúc này. Hãy thử lại sau vài giây nhé!',
    };
  }
}

export async function checkAppUpdateOnSync(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const { changed, targetVersion } = await checkServerVersionChange(true);
    if (changed) {
      applyUpdateReloadNow(targetVersion);
      return true;
    }
  } catch {
    // Ignore version check network failures during sync
  }
  return false;
}

