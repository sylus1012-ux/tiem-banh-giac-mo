import { registerSW } from 'virtual:pwa-register';

export interface PwaUpdateStatus {
  supported: boolean;
  checking: boolean;
  updateAvailable: boolean;
  lastCheckedAt: number | null;
  appVersion: string | null;
}

type Listener = (status: PwaUpdateStatus) => void;

const listeners = new Set<Listener>();
const SW_RELOAD_THROTTLE_KEY = 'tbgm_sw_reloaded_at';
const KNOWN_VERSION_KEY = 'tbgm_known_app_version';

let status: PwaUpdateStatus = {
  supported: typeof window !== 'undefined' && 'serviceWorker' in navigator,
  checking: false,
  updateAvailable: false,
  lastCheckedAt: null,
  appVersion: null,
};

let activeRegistration: ServiceWorkerRegistration | null = null;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let initialized = false;
let isReloading = false;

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

function safeReloadOnce() {
  if (typeof window === 'undefined' || isReloading) return;
  try {
    const lastReload = Number(window.sessionStorage.getItem(SW_RELOAD_THROTTLE_KEY) || 0);
    if (Number.isFinite(lastReload) && Date.now() - lastReload < 12_000) {
      return;
    }
    window.sessionStorage.setItem(SW_RELOAD_THROTTLE_KEY, String(Date.now()));
  } catch {
    // Proceed even if sessionStorage is unavailable
  }
  isReloading = true;
  window.location.reload();
}

async function checkServerVersionChange(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const res = await fetch('/api/app-version', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = (await res.json()) as { version?: string };
    const nextVersion = typeof data.version === 'string' ? data.version.trim() : '';
    if (!nextVersion) return false;

    const prevVersion = (() => {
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

    setStatus({ appVersion: nextVersion, lastCheckedAt: Date.now() });

    if (prevVersion && prevVersion !== nextVersion) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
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

  try {
    if (!import.meta.env.PROD && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const reg of regs) {
          void reg.unregister();
        }
      });
      void checkServerVersionChange();
      return;
    }

    if (import.meta.env.PROD && window.self === window.top && 'serviceWorker' in navigator) {
      const hadControllerAtBoot = Boolean(navigator.serviceWorker.controller);

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadControllerAtBoot) {
          safeReloadOnce();
        }
      });

      updateSWFn = registerSW({
        immediate: true,
        onNeedRefresh() {
          setStatus({ updateAvailable: true });
          if (updateSWFn) {
            void updateSWFn(true);
          }
        },
        onRegisteredSW(_swUrl, reg) {
          if (!reg) return;
          activeRegistration = reg;

          const runCheck = () => {
            if (document.visibilityState === 'hidden') return;
            void reg.update().catch(() => undefined);
            void checkServerVersionChange().then((changed) => {
              if (changed) {
                void reg.update().catch(() => undefined);
              }
            });
          };

          window.setInterval(runCheck, 60_000);
          window.addEventListener('online', runCheck);
          window.addEventListener('focus', runCheck);
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
              runCheck();
            }
          });

          // Initial immediate check on launch (critical when opening installed PWA)
          void reg.update().catch(() => undefined);
          void checkServerVersionChange();
        },
      });
    } else {
      void checkServerVersionChange();
    }
  } catch {
    // Ignore restricted WebView contexts
  }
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
    const versionChanged = await checkServerVersionChange();

    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      const reg =
        activeRegistration || (await navigator.serviceWorker.getRegistration().catch(() => undefined));
      if (reg) {
        activeRegistration = reg;
        await reg.update().catch(() => undefined);
        const waiting = reg.waiting;
        if (waiting) {
          waiting.postMessage({ type: 'SKIP_WAITING' });
          setStatus({ updateAvailable: true, checking: false, lastCheckedAt: Date.now() });
          if (updateSWFn) {
            await updateSWFn(true);
          } else {
            safeReloadOnce();
          }
          return {
            updated: true,
            message: 'Đã tìm thấy bản mới và đang cập nhật app ngay! ✨',
          };
        }
        if (reg.installing) {
          setStatus({ updateAvailable: true, checking: false, lastCheckedAt: Date.now() });
          return {
            updated: true,
            message: 'Đang tải phiên bản mới nhất, app sẽ tự làm mới ngay khi xong nhé! ✨',
          };
        }
      }
    }

    setStatus({ checking: false, lastCheckedAt: Date.now() });
    if (versionChanged) {
      safeReloadOnce();
      return {
        updated: true,
        message: 'Phát hiện bản cập nhật mới từ máy chủ — đang tải lại app! ✨',
      };
    }

    return {
      updated: false,
      message: 'App đang ở phiên bản mới nhất rồi nè! 🌸',
    };
  } catch {
    setStatus({ checking: false, lastCheckedAt: Date.now() });
    return {
      updated: false,
      message: 'Chưa kiểm tra được bản cập nhật mới lúc này. Hãy thử lại sau vài giây nhé!',
    };
  }
}
