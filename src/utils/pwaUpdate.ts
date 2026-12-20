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
  peerReleaseVersion?: string | null;
  peerOriginUrl?: string | null;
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
  peerReleaseVersion: null,
  peerOriginUrl: null,
};

let initialized = false;
let isReloading = false;
let checkInFlight: Promise<{ changed: boolean; targetVersion: string }> | null = null;
let lastCheckStartedAt = 0;
let initialRuntimeVersion: string | null = null;
let notifiedTargetVersionInSession: string | null = null;

function parseReleaseVersionParts(version: string): number[] | null {
  const match = version.trim().match(/^v?(\d+(?:\.\d+)+)/i);
  if (!match) return null;
  const parts = match[1].split('.').map((n) => Number.parseInt(n, 10));
  return parts.every((n) => Number.isFinite(n)) ? parts : null;
}

export function compareReleaseVersions(a: string, b: string): number {
  const pa = parseReleaseVersionParts(a);
  const pb = parseReleaseVersionParts(b);
  if (!pa || !pb) {
    return a.trim().localeCompare(b.trim());
  }
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

function isReleaseNewerThanCurrent(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (!trimmed || !/^v?\d+\.\d+/i.test(trimmed)) return false;
  return compareReleaseVersions(trimmed, CURRENT_RELEASE_VERSION) > 0;
}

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
    let dirty = false;
    if (url.searchParams.has('_sync')) {
      url.searchParams.delete('_sync');
      dirty = true;
    }
    if (url.searchParams.has('_v')) {
      url.searchParams.delete('_v');
      dirty = true;
    }
    if (dirty) {
      window.history.replaceState(window.history.state, '', url.toString());
    }
  } catch {
    // Ignore restricted history API
  }
}

async function clearStalePwaCachesAndSw(forceUnregisterSw = false): Promise<boolean> {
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
      for (const reg of regs) {
        try {
          if (reg.waiting) {
            clearedSomething = true;
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          if (forceUnregisterSw) {
            clearedSomething = true;
            await reg.unregister().catch(() => false);
          } else {
            await reg.update().catch(() => {});
          }
        } catch {
          // ignore
        }
      }
    }
  } catch {
    // Ignore restricted SW API errors
  }
  return clearedSomething;
}

async function purgeRootHtmlHttpCache(): Promise<void> {
  if (typeof window === 'undefined') return;
  const targets = Array.from(
    new Set([window.location.pathname || '/', '/', '/index.html'])
  );
  await Promise.allSettled(
    targets.map((target) =>
      fetch(target, {
        cache: 'reload',
        credentials: 'same-origin',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      })
    )
  );
}

const AUTO_RELOAD_ATTEMPTS_KEY = 'tbgm_auto_reload_attempts';

function isEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function safeReloadOnce(
  bypassThrottle = false,
  targetVersion = '',
  forceUnregisterSw = false
) {
  if (typeof window === 'undefined' || isReloading) return;
  if (!bypassThrottle && isEmbeddedIframe()) {
    return;
  }
  if (!bypassThrottle && isUserActivelyTyping()) {
    return;
  }
  const effectiveTarget = (
    targetVersion ||
    status.pendingTargetVersion ||
    status.latestReleaseVersion ||
    CURRENT_RELEASE_VERSION
  ).trim();
  const stillOnOlderRelease = isReleaseNewerThanCurrent(effectiveTarget);

  try {
    if (!bypassThrottle) {
      const lastReload = Number(window.sessionStorage.getItem(SW_RELOAD_THROTTLE_KEY) || 0);
      const cooldownMs = stillOnOlderRelease ? 8_000 : 18_000;
      if (Number.isFinite(lastReload) && Date.now() - lastReload < cooldownMs) {
        return;
      }
      if (effectiveTarget && window.sessionStorage.getItem(RELOADED_FOR_VERSION_KEY) === effectiveTarget) {
        const attemptsRaw = Number(window.sessionStorage.getItem(AUTO_RELOAD_ATTEMPTS_KEY) || 0);
        if (!stillOnOlderRelease || attemptsRaw >= 2) {
          if (stillOnOlderRelease && notifiedTargetVersionInSession !== effectiveTarget) {
            notifiedTargetVersionInSession = effectiveTarget;
            triggerOpenUpdateNotice({
              mode: 'update-available',
              initialTab: 'system-history',
              targetVersion: effectiveTarget,
              releaseVersion: status.latestReleaseVersion || effectiveTarget,
              releases: status.latestReleases,
              buildVersion: status.appVersion,
            });
          }
          return;
        }
        window.sessionStorage.setItem(AUTO_RELOAD_ATTEMPTS_KEY, String(attemptsRaw + 1));
      } else {
        window.sessionStorage.setItem(AUTO_RELOAD_ATTEMPTS_KEY, '1');
      }
    } else {
      window.sessionStorage.setItem(AUTO_RELOAD_ATTEMPTS_KEY, '0');
    }
    window.sessionStorage.setItem(SW_RELOAD_THROTTLE_KEY, String(Date.now()));
    if (effectiveTarget) {
      window.sessionStorage.setItem(RELOADED_FOR_VERSION_KEY, effectiveTarget);
    }
    if (stillOnOlderRelease) {
      window.sessionStorage.setItem(JUST_UPDATED_FORCE_KEY, '1');
    }
  } catch {
    // Proceed even if sessionStorage is unavailable
  }
  isReloading = true;
  window.setTimeout(() => {
    isReloading = false;
  }, 4_000);

  const shouldUnregisterSw = forceUnregisterSw || stillOnOlderRelease;
  const cleanupTimeoutMs = shouldUnregisterSw ? 3_200 : 1_500;
  const cacheCleanupWithTimeout = Promise.race([
    Promise.all([clearStalePwaCachesAndSw(shouldUnregisterSw), purgeRootHtmlHttpCache()]),
    new Promise<unknown>((resolve) => window.setTimeout(() => resolve(false), cleanupTimeoutMs)),
  ]);

  void cacheCleanupWithTimeout.finally(() => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('_sync', String(Date.now()));
      url.searchParams.set('_v', effectiveTarget);
      window.location.replace(url.toString());
    } catch {
      window.location.reload();
    }
  });
}

function getSiblingAppletOrigin(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const { protocol, host } = window.location;
    if (protocol !== 'https:') return null;
    if (host.startsWith('ais-dev-')) {
      return `${protocol}//ais-pre-${host.slice('ais-dev-'.length)}`;
    }
    if (host.startsWith('ais-pre-')) {
      return `${protocol}//ais-dev-${host.slice('ais-pre-'.length)}`;
    }
  } catch {
    // Ignore invalid location
  }
  return null;
}

async function fetchPeerVersionSummary(): Promise<{
  peerOriginUrl: string | null;
  peerReleaseVersion: string | null;
}> {
  if (typeof window === 'undefined') {
    return { peerOriginUrl: null, peerReleaseVersion: null };
  }
  const host = window.location.hostname || '';
  if (!host.startsWith('ais-pre-')) {
    return { peerOriginUrl: null, peerReleaseVersion: null };
  }
  const peerOrigin = getSiblingAppletOrigin();
  if (!peerOrigin) {
    return { peerOriginUrl: null, peerReleaseVersion: null };
  }
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 3500);
  try {
    const res = await fetch(`${peerOrigin}/api/app-version?t=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'include',
      signal: ctrl.signal,
    });
    if (!res.ok) return { peerOriginUrl: peerOrigin, peerReleaseVersion: null };
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) return { peerOriginUrl: peerOrigin, peerReleaseVersion: null };
    const parsed = (await res.json()) as { releaseVersion?: string };
    const rel = typeof parsed.releaseVersion === 'string' ? parsed.releaseVersion.trim() : '';
    return {
      peerOriginUrl: peerOrigin,
      peerReleaseVersion: rel || null,
    };
  } catch {
    return { peerOriginUrl: peerOrigin, peerReleaseVersion: null };
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchVersionPayload(): Promise<{
  redirectedToAuthSync: boolean;
  data: {
    version?: string;
    buildVersion?: string | null;
    builtAt?: string | null;
    releaseVersion?: string;
    releases?: AppReleaseNote[];
  } | null;
}> {
  const isAiStudioHost =
    typeof window !== 'undefined' &&
    /^(ais-dev-|ais-pre-)/.test(window.location.hostname || '');
  const endpoints =
    import.meta.env.PROD && !isAiStudioHost
      ? ['/version.json', '/build-version.json', '/api/app-version']
      : ['/api/app-version', '/version.json', '/build-version.json'];
  const isInIframe = isEmbeddedIframe();

  for (const endpoint of endpoints) {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 4500);
    try {
      const res = await fetch(`${endpoint}?t=${Date.now()}&_cb=${Math.random().toString(36).slice(2, 7)}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache, no-store', Pragma: 'no-cache' },
        signal: ctrl.signal,
      });
      if (!isInIframe && res.redirected && res.url.includes('__cookie_check')) {
        return { redirectedToAuthSync: true, data: null };
      }
      if (!res.ok) continue;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) continue;
      const parsed = (await res.json()) as {
        version?: string;
        buildVersion?: string | null;
        builtAt?: string | null;
        releaseVersion?: string;
        releases?: AppReleaseNote[];
      };
      if (parsed && (parsed.version || parsed.buildVersion || parsed.releaseVersion)) {
        return { redirectedToAuthSync: false, data: parsed };
      }
    } catch {
      // Try next fallback endpoint
    } finally {
      window.clearTimeout(timer);
    }
  }
  return { redirectedToAuthSync: false, data: null };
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
      const [{ redirectedToAuthSync, data }, peerInfo] = await Promise.all([
        fetchVersionPayload(),
        fetchPeerVersionSummary(),
      ]);
      if (peerInfo.peerOriginUrl || peerInfo.peerReleaseVersion) {
        setStatus({
          peerOriginUrl: peerInfo.peerOriginUrl,
          peerReleaseVersion: peerInfo.peerReleaseVersion,
        });
      }
      if (redirectedToAuthSync) {
        return { changed: true, targetVersion: `${CURRENT_RELEASE_VERSION}-auth-sync` };
      }
      if (!data) {
        return { changed: false, targetVersion: '' };
      }
      const serverBuildVersion =
        typeof data.buildVersion === 'string' ? data.buildVersion.trim() : '';
      const serverReleaseVersion =
        typeof data.releaseVersion === 'string' && data.releaseVersion.trim()
          ? data.releaseVersion.trim()
          : CURRENT_RELEASE_VERSION;
      const nextVersion =
        typeof data.version === 'string' && data.version.trim()
          ? data.version.trim()
          : serverBuildVersion || serverReleaseVersion;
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
      if (isReleaseNewerThanCurrent(serverReleaseVersion)) {
        try {
          const prevReloadedTarget = window.sessionStorage.getItem(RELOADED_FOR_VERSION_KEY) || '';
          if (prevReloadedTarget && prevReloadedTarget !== serverReleaseVersion) {
            window.sessionStorage.removeItem(RELOADED_FOR_VERSION_KEY);
            window.sessionStorage.removeItem(AUTO_RELOAD_ATTEMPTS_KEY);
          }
        } catch {
          // Ignore
        }
        setStatus({ updateAvailable: true, pendingTargetVersion: serverReleaseVersion });
        return { changed: true, targetVersion: serverReleaseVersion };
      }

      // 2. In PROD builds, compare exact compiled bundle ID against live version/build-version.json
      if (
        import.meta.env.PROD &&
        RUNNING_BUILD_VERSION &&
        serverBuildVersion &&
        RUNNING_BUILD_VERSION !== serverBuildVersion
      ) {
        setStatus({ updateAvailable: true, pendingTargetVersion: serverBuildVersion });
        return { changed: true, targetVersion: serverBuildVersion };
      }

      // 3. Per-runtime memory check (only tracks actual release+build version, never downgrading)
      if (!initialRuntimeVersion) {
        initialRuntimeVersion = nextVersion;
      } else if (
        initialRuntimeVersion !== nextVersion &&
        compareReleaseVersions(serverReleaseVersion, CURRENT_RELEASE_VERSION) >= 0
      ) {
        setStatus({ updateAvailable: true, pendingTargetVersion: nextVersion });
        return { changed: true, targetVersion: nextVersion };
      }

      if (
        prevSessionVersion &&
        prevSessionVersion !== nextVersion &&
        !import.meta.env.DEV &&
        compareReleaseVersions(serverReleaseVersion, CURRENT_RELEASE_VERSION) >= 0
      ) {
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
  const inIframe = isEmbeddedIframe();

  try {
    let swRegistration: ServiceWorkerRegistration | null = null;

    if ('serviceWorker' in navigator) {
      if (inIframe) {
        // Inside embedded Preview iframes (e.g., AI Studio Samsung Browser Preview),
        // Service Workers can intercept navigation redirects and cause blank white/gray screens.
        // Proactively unregister any stale SW in this iframe context without forcing a reload.
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister().catch(() => false))))
          .catch(() => {});
      } else {
        let hadInitialController = Boolean(navigator.serviceWorker.controller);

        const activateWaitingWorker = (reg: ServiceWorkerRegistration) => {
          if (reg.waiting) {
            try {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            } catch {
              // Ignore postMessage errors
            }
          }
        };

        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (hadInitialController) {
            const hasNewerRelease = isReleaseNewerThanCurrent(status.latestReleaseVersion);
            if (!import.meta.env.PROD && !hasNewerRelease) {
              return;
            }
            const nextTag =
              status.pendingTargetVersion ||
              (hasNewerRelease ? status.latestReleaseVersion : `sw-${Date.now()}`);
            safeReloadOnce(true, nextTag, hasNewerRelease);
          } else {
            hadInitialController = true;
          }
        });

        navigator.serviceWorker.addEventListener('message', (event) => {
          const msgType = event.data && event.data.type;
          if (msgType === 'TBGM_FORCE_RELOAD' || msgType === 'TBGM_SW_ACTIVATED') {
            const buildVer =
              typeof event.data.buildVersion === 'string' &&
              event.data.buildVersion &&
              !event.data.buildVersion.includes('__TBGM_SW_')
                ? event.data.buildVersion.trim()
                : '';
            const ver =
              typeof event.data.version === 'string' &&
              event.data.version &&
              !event.data.version.includes('__TBGM_SW_')
                ? event.data.version.trim()
                : '';
            const target = ver || buildVer;
            const isReleaseDiff = Boolean(ver) && isReleaseNewerThanCurrent(ver);
            const isProdBuildDiff =
              import.meta.env.PROD &&
              Boolean(buildVer) &&
              Boolean(RUNNING_BUILD_VERSION) &&
              buildVer !== RUNNING_BUILD_VERSION;
            if (isReleaseDiff || isProdBuildDiff) {
              safeReloadOnce(true, target, isReleaseDiff);
            }
          }
        });

        navigator.serviceWorker
          .register('/sw.js', { scope: '/', updateViaCache: 'none' })
          .then((reg) => {
            swRegistration = reg;
            activateWaitingWorker(reg);
            reg.addEventListener('updatefound', () => {
              const installing = reg.installing;
              if (!installing) return;
              installing.addEventListener('statechange', () => {
                if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                  try {
                    installing.postMessage({ type: 'SKIP_WAITING' });
                  } catch {
                    // Ignore
                  }
                }
              });
            });
            void reg.update().catch(() => {});
          })
          .catch(() => {});
      }
    }

    const triggerSwUpdateCheck = () => {
      if (swRegistration && !inIframe) {
        void swRegistration.update().catch(() => {});
      }
    };

    const runLiveVersionCheck = (force = false) => {
      if (document.visibilityState === 'hidden' || isUserActivelyTyping()) return;
      void checkServerVersionChange(force).then(({ changed, targetVersion }) => {
        if (!changed) return;
        const effectiveTarget = targetVersion || status.latestReleaseVersion;
        const isMajorReleaseJump = isReleaseNewerThanCurrent(effectiveTarget);
        const isProdBuildChange =
          import.meta.env.PROD &&
          Boolean(RUNNING_BUILD_VERSION) &&
          Boolean(targetVersion) &&
          targetVersion !== RUNNING_BUILD_VERSION;

        if (!inIframe) {
          safeReloadOnce(isMajorReleaseJump, effectiveTarget, isMajorReleaseJump || isProdBuildChange);
        } else if (
          (isMajorReleaseJump || isProdBuildChange) &&
          notifiedTargetVersionInSession !== effectiveTarget
        ) {
          notifiedTargetVersionInSession = effectiveTarget;
          triggerOpenUpdateNotice({
            mode: 'update-available',
            initialTab: 'system-history',
            targetVersion: effectiveTarget,
            releaseVersion: status.latestReleaseVersion,
            releases: status.latestReleases,
            buildVersion: status.appVersion,
          });
        }
      });
    };

    // Wait until after initial paint settles before checking server versions
    window.setTimeout(() => runLiveVersionCheck(true), 3500);
    window.setInterval(() => runLiveVersionCheck(true), 45_000);
    window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        triggerSwUpdateCheck();
      }
    }, 60_000);
    window.addEventListener('online', () => {
      triggerSwUpdateCheck();
      runLiveVersionCheck(true);
    });
    window.addEventListener('focus', () => {
      triggerSwUpdateCheck();
      runLiveVersionCheck(true);
    });
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        triggerSwUpdateCheck();
        runLiveVersionCheck(true);
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        triggerSwUpdateCheck();
        runLiveVersionCheck(true);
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
  isReloading = false;
  safeReloadOnce(true, targetVersion, true);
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
    try {
      window.sessionStorage.removeItem(SW_RELOAD_THROTTLE_KEY);
      window.sessionStorage.removeItem(RELOADED_FOR_VERSION_KEY);
      window.sessionStorage.removeItem(AUTO_RELOAD_ATTEMPTS_KEY);
    } catch {
      // Ignore
    }
    await clearStalePwaCachesAndSw(true);
    const { changed: versionChanged, targetVersion } = await checkServerVersionChange(true);

    setStatus({ checking: false, lastCheckedAt: Date.now() });
    applyUpdateReloadNow(targetVersion || status.latestReleaseVersion || CURRENT_RELEASE_VERSION);
    return {
      updated: true,
      message: versionChanged
        ? 'Đã tìm thấy bản cập nhật mới — đang tải lại phiên bản mới nhất ngay! ✨'
        : 'Đã dọn sạch bộ nhớ đệm & đang đồng bộ tải lại bản mới nhất ngay! ✨',
    };
  } catch {
    setStatus({ checking: false, lastCheckedAt: Date.now() });
    applyUpdateReloadNow(status.latestReleaseVersion || CURRENT_RELEASE_VERSION);
    return {
      updated: true,
      message: 'Đang làm mới & tải lại phiên bản mới nhất từ máy chủ! ✨',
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

