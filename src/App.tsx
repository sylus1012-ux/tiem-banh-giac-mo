import React, { lazy, Suspense, useEffect, useState } from 'react';
import { BakeryProvider, useBakery } from './context/BakeryContext';
import { ToastProvider } from './context/ToastContext';
import { SparkleBackground } from './components/SparkleBackground';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { BakeryNewsFeedToast } from './components/BakeryNewsFeedToast';
import {
  MagicOvenLoader,
  MagicOvenOverlay,
  runWithMagicOven,
} from './components/MagicOvenLoader';
import type { AppRoute } from './types';
import { bakeryAudio } from './utils/helpers';

function lazyWithRetry<T extends React.ComponentType<{}>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        const mod = await importer();
        if (mod && typeof mod === 'object' && 'default' in mod && mod.default) {
          return mod;
        }
        throw new Error('Lazy route module loaded without default export');
      } catch {
        if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
        }
      }
    }
    try {
      const inIframe = (() => {
        try {
          return window.self !== window.top;
        } catch {
          return true;
        }
      })();
      if (!inIframe) {
        const lastReload = Number(window.sessionStorage.getItem('tbgm_chunk_reload_at') || 0);
        if (!Number.isFinite(lastReload) || Date.now() - lastReload > 20000) {
          window.sessionStorage.setItem('tbgm_chunk_reload_at', String(Date.now()));
          window.location.reload();
          return await new Promise<never>(() => {});
        }
      }
    } catch {
      // Ignore storage restrictions in constrained WebViews
    }
    const FallbackComponent: React.FC = () => (
      <div className="bakery-card rounded-3xl p-8 text-center max-w-md mx-auto my-8 space-y-3">
        <div className="text-4xl">🧁</div>
        <p className="text-sm font-bold text-[var(--tbgm-text)]">
          Kết nối mạng vừa chập chờn khi tải trang. Anh bấm tải lại bên dưới nhé!
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-10 px-6 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer"
        >
          Tải lại ngay
        </button>
      </div>
    );
    return { default: FallbackComponent as unknown as T };
  });
}

// Lazy-load pages & non-critical overlays to keep initial entry bundle lean
const HomePage = lazyWithRetry(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const FloatingBubbles = lazyWithRetry(() =>
  import('./components/FloatingBubbles').then((m) => ({ default: m.FloatingBubbles }))
);
const UpdateNotificationModal = lazyWithRetry(() =>
  import('./components/UpdateNotificationModal').then((m) => ({
    default: m.UpdateNotificationModal,
  }))
);
const MidnightCursedOverlay = lazyWithRetry(() =>
  import('./components/MidnightCursedOverlay').then((m) => ({
    default: m.MidnightCursedOverlay,
  }))
);
const AdminAuthModal = lazyWithRetry(() =>
  import('./components/AdminAuthModal').then((m) => ({ default: m.AdminAuthModal }))
);
const QuickSearchModal = lazyWithRetry(() =>
  import('./components/QuickSearchModal').then((m) => ({ default: m.QuickSearchModal }))
);
const UserAccountModal = lazyWithRetry(() =>
  import('./components/UserAccountModal').then((m) => ({ default: m.UserAccountModal }))
);
const LuckyGiftShopModal = lazyWithRetry(() =>
  import('./components/LuckyGiftShopModal').then((m) => ({
    default: m.LuckyGiftShopModal,
  }))
);
const MagicWeatherOverlay = lazyWithRetry(() =>
  import('./components/MagicWeatherOverlay').then((m) => ({
    default: m.MagicWeatherOverlay,
  }))
);
const SparkleMagicOverlay = lazyWithRetry(() =>
  import('./components/SparkleMagicOverlay').then((m) => ({
    default: m.SparkleMagicOverlay,
  }))
);
const SweetMissionCelebration = lazyWithRetry(() =>
  import('./components/SweetMissionCelebration').then((m) => ({
    default: m.SweetMissionCelebration,
  }))
);
const FriendshipCakeNotifier = lazyWithRetry(() =>
  import('./components/FriendshipCakeNotifier').then((m) => ({
    default: m.FriendshipCakeNotifier,
  }))
);
const CharacterVaultPage = lazyWithRetry(() =>
  import('./pages/CharacterVaultPage').then((m) => ({ default: m.CharacterVaultPage }))
);
const CharacterEditorPage = lazyWithRetry(() =>
  import('./pages/CharacterEditorPage').then((m) => ({ default: m.CharacterEditorPage }))
);
const CharacterDetailPage = lazyWithRetry(() =>
  import('./pages/CharacterDetailPage').then((m) => ({ default: m.CharacterDetailPage }))
);
const FavoritesDraftsPage = lazyWithRetry(() =>
  import('./pages/FavoritesDraftsPage').then((m) => ({ default: m.FavoritesDraftsPage }))
);
const CollectionsPage = lazyWithRetry(() =>
  import('./pages/CollectionsPage').then((m) => ({ default: m.CollectionsPage }))
);
const GenresTagsPage = lazyWithRetry(() =>
  import('./pages/GenresTagsPage').then((m) => ({ default: m.GenresTagsPage }))
);
const WorldsPage = lazyWithRetry(() =>
  import('./pages/WorldsPage').then((m) => ({ default: m.WorldsPage }))
);
const CharacterImageVaultPage = lazyWithRetry(() =>
  import('./pages/CharacterImageVaultPage').then((m) => ({ default: m.CharacterImageVaultPage }))
);
const PromptVaultPage = lazyWithRetry(() =>
  import('./pages/PromptVaultPage').then((m) => ({ default: m.PromptVaultPage }))
);
const SettingsBackupPage = lazyWithRetry(() =>
  import('./pages/SettingsBackupPage').then((m) => ({ default: m.SettingsBackupPage }))
);
const EntertainmentHubPage = lazyWithRetry(() =>
  import('./pages/entertainment/EntertainmentHubPage').then((m) => ({
    default: m.EntertainmentHubPage,
  }))
);
const SweetTeaLoungePage = lazyWithRetry(() =>
  import('./pages/SweetTeaLoungePage').then((m) => ({
    default: m.SweetTeaLoungePage,
  }))
);
const SweetGardenPage = lazyWithRetry(() =>
  import('./pages/SweetGardenPage').then((m) => ({
    default: m.SweetGardenPage,
  }))
);
const CrystalChickenShopPage = lazyWithRetry(() =>
  import('./pages/CrystalChickenShopPage').then((m) => ({
    default: m.CrystalChickenShopPage,
  }))
);
const SweetMailboxPage = lazyWithRetry(() =>
  import('./components/SweetMailboxSection').then((m) => ({
    default: () => <m.SweetMailboxSection fullPage />,
  }))
);

const CHAR_ROUTES = new Set<AppRoute>([
  'vault',
  'sweet-mailbox',
  'editor',
  'detail',
  'favorites',
  'collections',
  'genres',
  'worlds',
  'image-vault',
  'prompt-vault',
]);

const getRouteOvenMessage = (route: AppRoute): string => {
  if (route === 'detail') return 'Đang nướng hồ sơ chi tiết nhân vật...';
  if (route === 'editor') return 'Đang nhóm lửa bàn nướng nhân vật...';
  if (route === 'vault' || route === 'favorites' || route === 'collections') {
    return 'Đang bày dữ liệu nhân vật lên kệ bánh...';
  }
  if (CHAR_ROUTES.has(route)) return 'Đang chuẩn bị dữ liệu nhân vật phép thuật...';
  if (route === 'crystal-chicken') {
    return 'Đang làm nóng chảo dầu & lò pizza Pha Lê Xanh...';
  }
  if (route === 'sweet-mailbox') {
    return 'Đang mở Hòm Thư Kẹo Ngọt (Đóng Góp Idea & Feedback Char)...';
  }
  if (route === 'entertainment' || route === 'tea-lounge' || route === 'sweet-garden') {
    return 'Đang hâm nóng góc giải trí ngọt ngào...';
  }
  return 'Đang chuẩn bị dữ liệu Tiệm Bánh Giấc Mơ...';
};

const AppShell: React.FC = () => {
  const {
    route,
    loading,
    dbError,
    reloadData,
    adminModalOpen,
    quickSearchOpen,
    userAccountModalOpen,
    luckyGiftModalOpen,
    isAdmin,
    cloudAuthReady,
    isCloudOwner,
    entertainment,
    settings,
    activeUserAccount,
  } = useBakery();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bubblesReady, setBubblesReady] = useState(false);
  const [ambientOverlaysReady, setAmbientOverlaysReady] = useState(false);

  useEffect(() => {
    (window as unknown as { __TBGM_MOUNTED__?: boolean }).__TBGM_MOUNTED__ = true;
    const syncVisibility = () => {
      document.documentElement.classList.toggle('tbgm-tab-hidden', document.hidden);
    };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);

    // Passive scroll-boost: pause non-essential ambient infinite animations while scrolling
    // so mobile & PWA touch scrolling stays permanently locked at 60fps with zero jank.
    let scrollEndTimer = 0;
    let scrollActive = false;
    const onScrollStart = () => {
      if (!scrollActive) {
        scrollActive = true;
        document.documentElement.classList.add('tbgm-is-scrolling');
      }
      window.clearTimeout(scrollEndTimer);
      scrollEndTimer = window.setTimeout(() => {
        scrollActive = false;
        document.documentElement.classList.remove('tbgm-is-scrolling');
      }, 150);
    };
    window.addEventListener('scroll', onScrollStart, { passive: true });

    // Stagger mounting heavy non-critical overlays until after initial paint
    const bubblesTimer = window.setTimeout(() => setBubblesReady(true), 120);
    let ambientTimer = 0;
    let idleId = 0;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof winWithIdle.requestIdleCallback === 'function') {
      idleId = winWithIdle.requestIdleCallback(() => setAmbientOverlaysReady(true), {
        timeout: 450,
      });
    } else {
      ambientTimer = window.setTimeout(() => setAmbientOverlaysReady(true), 380);
    }

    const onInteractiveBellClick = (event: MouseEvent) => {
      if (!event.isTrusted) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest('button, [role="button"], a[href], summary');
      if (!trigger) return;
      if (
        trigger.matches(':disabled') ||
        trigger.getAttribute('aria-disabled') === 'true' ||
        trigger.closest('[data-no-christmas-bell="true"]')
      ) {
        return;
      }

      const explicitVariant = trigger.getAttribute('data-christmas-bell');
      const variant: 'soft' | 'bright' | 'festive' =
        explicitVariant === 'festive' || trigger.classList.contains('bakery-btn-primary')
          ? 'festive'
          : explicitVariant === 'bright' ||
              (trigger.tagName === 'BUTTON' && !trigger.closest('aside, nav'))
            ? 'bright'
            : 'soft';

      bakeryAudio.playChristmasButtonBell(variant);
    };
    document.addEventListener('click', onInteractiveBellClick, { capture: true, passive: true });

    return () => {
      document.removeEventListener('click', onInteractiveBellClick, { capture: true });
      document.removeEventListener('visibilitychange', syncVisibility);
      window.removeEventListener('scroll', onScrollStart);
      window.clearTimeout(scrollEndTimer);
      window.clearTimeout(bubblesTimer);
      window.clearTimeout(ambientTimer);
      if (idleId && typeof winWithIdle.cancelIdleCallback === 'function') {
        winWithIdle.cancelIdleCallback(idleId);
      }
      document.documentElement.classList.remove('tbgm-tab-hidden', 'tbgm-is-scrolling');
    };
  }, []);

  const ovenMessage = getRouteOvenMessage(route);

  const renderPage = () => {
    if (loading) {
      return (
        <MagicOvenLoader
          variant="page"
          message="Đang nướng dữ liệu nhân vật và kho bánh..."
        />
      );
    }
    if (dbError) {
      return (
        <div className="bakery-card rounded-3xl p-10 text-center max-w-md mx-auto my-12 space-y-3">
          <div className="text-5xl">🧁</div>
          <h2 className="font-display font-bold text-xl">Ôi... có một chiếc bánh bị lỗi rồi!</h2>
          <p className="text-sm text-[var(--tbgm-muted)]">
            {dbError || 'Thử lại một lần nữa nhé.'}
          </p>
          <button
            type="button"
            onClick={() =>
              void runWithMagicOven(
                'Đang hâm nóng lại dữ liệu tiệm bánh...',
                () => reloadData(),
                { minDurationMs: 750 }
              )
            }
            className="h-10 px-6 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      );
    }

    switch (route) {
      case 'home':
        return <HomePage />;
      case 'vault':
        return <CharacterVaultPage />;
      case 'sweet-mailbox':
        return <SweetMailboxPage />;
      case 'editor':
        return <CharacterEditorPage />;
      case 'detail':
        return <CharacterDetailPage />;
      case 'favorites':
        return <FavoritesDraftsPage />;
      case 'collections':
        return <CollectionsPage />;
      case 'genres':
        return <GenresTagsPage />;
      case 'worlds':
        return <WorldsPage />;
      case 'image-vault':
        return isAdmin ? <CharacterImageVaultPage /> : <HomePage />;
      case 'prompt-vault':
        return <PromptVaultPage />;
      case 'settings':
        return <SettingsBackupPage />;
      case 'entertainment':
        return <EntertainmentHubPage />;
      case 'tea-lounge':
        return <SweetTeaLoungePage />;
      case 'sweet-garden':
        return <SweetGardenPage />;
      case 'crystal-chicken':
        return <CrystalChickenShopPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-[var(--tbgm-text)] relative isolate">
      <SparkleBackground />
      <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

      <div className="flex-1 flex min-w-0">
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
        <main
          className={`flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-6 pb-28 max-w-[1400px] mx-auto w-full ${
            CHAR_ROUTES.has(route)
              ? 'char-feature-scope'
              : route === 'entertainment'
                ? 'entertainment-feature-scope'
                : ''
          }`}
        >
          <Suspense fallback={<MagicOvenLoader variant="page" message={ovenMessage} />}>
            {renderPage()}
          </Suspense>
        </main>
      </div>

      {/* Deferred non-critical overlays, weather effects & background notifiers */}
      {bubblesReady && (
        <Suspense fallback={null}>
          <FloatingBubbles />
        </Suspense>
      )}
      {ambientOverlaysReady && (
        <Suspense fallback={null}>
          {!userAccountModalOpen && <MagicWeatherOverlay />}
          <SparkleMagicOverlay />
          <SweetMissionCelebration />
          <FriendshipCakeNotifier />
          <MidnightCursedOverlay />
          <UpdateNotificationModal />
        </Suspense>
      )}

      {/* On-demand Modals */}
      {(adminModalOpen || quickSearchOpen || userAccountModalOpen || luckyGiftModalOpen) && (
        <Suspense fallback={null}>
          {adminModalOpen && <AdminAuthModal />}
          {quickSearchOpen && <QuickSearchModal />}
          {userAccountModalOpen && <UserAccountModal />}
          {luckyGiftModalOpen && <LuckyGiftShopModal />}
        </Suspense>
      )}

      <MagicOvenOverlay />
      <ToastContainer />
      <BakeryNewsFeedToast />
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <BakeryProvider>
        <AppShell />
      </BakeryProvider>
    </ToastProvider>
  );
}
