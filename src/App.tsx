import React, { Component, lazy, Suspense, useState } from 'react';
import { BakeryProvider, useBakery } from './context/BakeryContext';
import { ToastProvider } from './context/ToastContext';
import { SparkleBackground } from './components/SparkleBackground';
import { MagicWeatherOverlay } from './components/MagicWeatherOverlay';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { SweetMissionCelebration } from './components/SweetMissionCelebration';
import { FriendshipCakeNotifier } from './components/FriendshipCakeNotifier';
import { HomePage } from './pages/HomePage';
import type { AppRoute } from './types';

function lazyWithRetry<T extends React.ComponentType<{}>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch (firstErr) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      try {
        return await importer();
      } catch {
        try {
          const lastReload = Number(window.sessionStorage.getItem('tbgm_chunk_reload_at') || 0);
          if (!Number.isFinite(lastReload) || Date.now() - lastReload > 15000) {
            window.sessionStorage.setItem('tbgm_chunk_reload_at', String(Date.now()));
            window.location.reload();
          }
        } catch {
          // Ignore storage restrictions in constrained WebViews
        }
        throw firstErr;
      }
    }
  });
}

class AppErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Lỗi tải giao diện',
    };
  }

  componentDidCatch(error: unknown) {
    const msg = error instanceof Error ? error.message : String(error || '');
    const isStaleModuleMismatch =
      /Invalid hook call|Cannot read properties of null \(reading '(?:useState|useEffect|useContext|useRef|useMemo|useCallback)'\)|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
        msg
      );
    if (!isStaleModuleMismatch) return;
    try {
      const last = Number(window.sessionStorage.getItem('tbgm_hook_reload_at') || 0);
      if (!Number.isFinite(last) || Date.now() - last > 15000) {
        window.sessionStorage.setItem('tbgm_hook_reload_at', String(Date.now()));
        window.location.reload();
      }
    } catch {
      // Ignore storage restrictions
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-rose-50 text-rose-950">
          <div className="max-w-md w-full rounded-3xl bg-white/95 border border-rose-200 shadow-xl p-8 text-center space-y-4">
            <div className="text-5xl">🧁</div>
            <h1 className="font-display font-bold text-xl">
              Tiệm Bánh Giấc Mơ đang tải lại...
            </h1>
            <p className="text-sm text-rose-700/80">
              Kết nối vừa chập chờn nhẹ trong trình duyệt. Bấm nút bên dưới để mở lại tiệm bánh ngay nhé!
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-11 px-7 rounded-full text-sm font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-md cursor-pointer transition"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Lazy-load secondary routes & heavy modals so guests download a tiny initial bundle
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
const HallOfFamePage = lazyWithRetry(() =>
  import('./pages/entertainment/LeaderboardModal').then((m) => ({
    default: m.HallOfFamePage,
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
  import('./components/LuckyGiftShopModal').then((m) => ({ default: m.LuckyGiftShopModal }))
);
const FloatingBubbles = lazyWithRetry(() =>
  import('./components/FloatingBubbles').then((m) => ({ default: m.FloatingBubbles }))
);
const SparkleMagicOverlay = lazyWithRetry(() =>
  import('./components/SparkleMagicOverlay').then((m) => ({ default: m.SparkleMagicOverlay }))
);

const CHAR_ROUTES = new Set<AppRoute>([
  'vault',
  'editor',
  'detail',
  'favorites',
  'collections',
  'genres',
  'worlds',
  'image-vault',
  'prompt-vault',
]);

const BakerySkeleton: React.FC = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-56 rounded-3xl bg-rose-100/70 dark:bg-rose-950/40" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="h-24 rounded-3xl bg-rose-100/60 dark:bg-rose-950/30" />
      ))}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="rounded-3xl border border-rose-200/60 dark:border-rose-900 p-4 space-y-3">
          <div className="aspect-[4/3] rounded-2xl bg-rose-100/70 dark:bg-rose-950/40" />
          <div className="h-4 w-2/3 rounded-full bg-rose-100/80 dark:bg-rose-950/50" />
          <div className="h-3 w-full rounded-full bg-rose-100/60 dark:bg-rose-950/30" />
        </div>
      ))}
    </div>
  </div>
);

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
  } = useBakery();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    if (loading) return <BakerySkeleton />;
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
            onClick={() => void reloadData()}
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
      case 'hall-of-fame':
        return <HallOfFamePage />;
      case 'vault':
        return <CharacterVaultPage />;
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
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-[var(--tbgm-text)] relative isolate">
      <SparkleBackground />
      <MagicWeatherOverlay />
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
          <Suspense fallback={<BakerySkeleton />}>{renderPage()}</Suspense>
        </main>
      </div>

      {/* Fixed Bottom-Left Stacked Bubbles (lazy-loaded so first paint is instant) */}
      <Suspense fallback={null}>
        <FloatingBubbles />
      </Suspense>

      {/* Modals & Toasts (loaded lazily on demand) */}
      {adminModalOpen && (
        <Suspense fallback={null}>
          <AdminAuthModal />
        </Suspense>
      )}
      {quickSearchOpen && (
        <Suspense fallback={null}>
          <QuickSearchModal />
        </Suspense>
      )}
      {userAccountModalOpen && (
        <Suspense fallback={null}>
          <UserAccountModal />
        </Suspense>
      )}
      {luckyGiftModalOpen && (
        <Suspense fallback={null}>
          <LuckyGiftShopModal />
        </Suspense>
      )}
      <ToastContainer />
      <Suspense fallback={null}>
        <SparkleMagicOverlay />
      </Suspense>
      <SweetMissionCelebration />
      <FriendshipCakeNotifier />
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <ToastProvider>
        <BakeryProvider>
          <AppShell />
        </BakeryProvider>
      </ToastProvider>
    </AppErrorBoundary>
  );
}
