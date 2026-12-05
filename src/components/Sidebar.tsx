import React, { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  Cloud,
  FolderHeart,
  Gamepad2,
  Globe2,
  Heart,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  PlusCircle,
  RefreshCw,
  Settings,
  Tags,
  Terminal,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  isCakeAddressedToUser,
  readSweetGardenLocalState,
  SWEET_GARDEN_EVENT,
} from '../services/sweetGardenStore';
import type { AppRoute } from '../types';
import { CURRENT_RELEASE_VERSION } from '../data/releaseHistory';
import {
  checkForAppUpdateNow,
  getPwaUpdateStatus,
  subscribePwaUpdateStatus,
  triggerOpenUpdateNotice,
} from '../utils/pwaUpdate';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(({ mobileOpen, onCloseMobile }) => {
  const {
    route,
    setRoute,
    isAdmin,
    openCharacterEditor,
    characters,
    entertainment,
    settings,
    activeUserAccount,
    setActiveEntertainmentLocation,
    setVaultGenreFilter,
    isCloudOwner,
    cloudSyncEmail,
    cloudSyncBusy,
    isSyncingOwner,
    lastCloudSyncError,
    connectCloudSync,
    syncOwnerNow,
  } = useBakery();

  const [unreadFriendshipCakes, setUnreadFriendshipCakes] = useState(0);
  const [pwaStatus, setPwaStatus] = useState(() => getPwaUpdateStatus());
  const liveReleaseVersion = pwaStatus.latestReleaseVersion || CURRENT_RELEASE_VERSION;

  useEffect(() => {
    return subscribePwaUpdateStatus((next) => {
      setPwaStatus(next);
    });
  }, []);

  useEffect(() => {
    const computeUnread = () => {
      const local = readSweetGardenLocalState();
      const ids = [activeUserAccount?.id || '', isAdmin ? 'owner' : '', 'me'].filter(Boolean);
      const names = [
        settings.profile?.displayName || '',
        activeUserAccount?.displayName || '',
        isAdmin ? 'Chủ Tiệm' : '',
      ].filter(Boolean);
      const count = local.cakes.filter(
        (c) => !c.openedAt && isCakeAddressedToUser(c, ids, names)
      ).length;
      setUnreadFriendshipCakes(count);
    };
    computeUnread();
    window.addEventListener(SWEET_GARDEN_EVENT, computeUnread);
    return () => window.removeEventListener(SWEET_GARDEN_EVENT, computeUnread);
  }, [activeUserAccount?.id, activeUserAccount?.displayName, settings.profile?.displayName, isAdmin]);

  const favCount = useMemo(
    () => characters.filter((c) => c.favorite).length,
    [characters]
  );
  const newDailyQuestCount = useMemo(
    () => entertainment.dailyQuests.filter((q) => q.isNew && !q.claimed).length,
    [entertainment.dailyQuests]
  );

  const bakeryNav: Array<{
    id: AppRoute;
    label: string;
    icon: React.ReactNode;
    adminOnly?: boolean;
    count?: number;
  }> = [
    { id: 'home', label: 'Trang chủ', icon: <Home className="w-4 h-4" /> },
    { id: 'editor', label: 'Nướng Nhân Vật Mới', icon: <PlusCircle className="w-4 h-4" />, adminOnly: true },
    { id: 'vault', label: 'Kho Nhân Vật', icon: <LayoutGrid className="w-4 h-4" />, count: characters.length },
    { id: 'image-vault', label: 'Kho Ảnh Nhân Vật', icon: <ImageIcon className="w-4 h-4" />, adminOnly: true },
    { id: 'prompt-vault', label: 'Kho Lưu Trữ Lệnh', icon: <Terminal className="w-4 h-4" /> },
    { id: 'favorites', label: 'Yêu Thích & Nháp', icon: <Heart className="w-4 h-4" />, count: favCount },
    { id: 'collections', label: 'Bộ Sưu Tập', icon: <FolderHeart className="w-4 h-4" /> },
    { id: 'genres', label: 'Kệ Thể Loại & Tag', icon: <Tags className="w-4 h-4" /> },
    { id: 'worlds', label: 'Lò Nướng Thế Giới', icon: <Globe2 className="w-4 h-4" /> },
    { id: 'settings', label: 'Góc Bếp & Sao Lưu', icon: <Settings className="w-4 h-4" />, adminOnly: true },
  ];

  const handleSelect = (id: AppRoute, adminOnly?: boolean) => {
    onCloseMobile();
    if (id === 'vault') setVaultGenreFilter(null);
    if (id === 'editor' && adminOnly) {
      openCharacterEditor(null);
      return;
    }
    if (id === 'entertainment') {
      setActiveEntertainmentLocation(null);
    }
    setRoute(id);
  };

  const navContent = (
    <div className="flex flex-col h-full py-4 px-3 overflow-y-auto">
      {/* Section 1: Chatbot Character Bakery */}
      <div className="mb-2 px-3 text-xs font-bold tracking-wide text-[var(--tbgm-text)]/80">
        Tiệm Bánh Nhân Vật
      </div>
      <div className="space-y-1">
        {bakeryNav
          .filter((item) => !item.adminOnly || isAdmin)
          .map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id, item.adminOnly)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--tbgm-primary)] text-white shadow-sm'
                    : 'text-[var(--tbgm-text)] hover:bg-white/65 dark:hover:bg-black/35'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  {typeof item.count === 'number' && (
                    <span
                      className={`text-xs font-mono-num ${
                        active ? 'text-white/90' : 'text-[var(--tbgm-text)]/75'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
      </div>

      {/* Strict Separation Divider */}
      <div className="my-4 border-t border-[var(--tbgm-border)]" />

      {/* Section 2: Completely Separate Category — Dream Entertainment */}
      <div className="mb-2 px-3 text-xs font-bold tracking-wide text-[var(--tbgm-text)]/80">
        Danh Mục Riêng · Giải Trí
      </div>
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => handleSelect('entertainment')}
          className={`w-full flex items-center justify-between gap-2 px-3 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            route === 'entertainment'
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md'
              : 'bg-white/45 dark:bg-white/35 text-[var(--tbgm-text)] border border-[var(--tbgm-border)] hover:border-rose-400'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Gamepad2 className="w-4 h-4 shrink-0" />
            <span className="truncate">Góc Giải Trí</span>
          </span>
          {newDailyQuestCount > 0 && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none shrink-0 shadow-xs"
              title={`${newDailyQuestCount} nhiệm vụ hàng ngày mới`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              {newDailyQuestCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            setRoute('entertainment');
            setActiveEntertainmentLocation('tiem-cafe-vu-tru-board-game');
          }}
          className="w-full flex items-center justify-between gap-2 px-3 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-md hover:opacity-95"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="text-base leading-none shrink-0">🎲</span>
            <span className="truncate">Tiệm Cafe Vũ Trụ Board Game</span>
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-white/25 text-[10px] font-bold leading-none shrink-0">
            12 Game
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            setRoute('entertainment');
            setActiveEntertainmentLocation('game-bai-uno-vu-tru');
          }}
          className="w-full flex items-center justify-between gap-2 px-3 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white shadow-md hover:opacity-95"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="text-base leading-none shrink-0">🃏</span>
            <span className="truncate">Game Bài Uno Vũ Trụ (108 Lá)</span>
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-white/25 text-[10px] font-bold leading-none shrink-0">
            UNO!
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('tea-lounge')}
          className={`w-full flex items-center justify-between gap-2 px-3 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            route === 'tea-lounge'
              ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md'
              : 'bg-white/45 dark:bg-white/35 text-[var(--tbgm-text)] border border-[var(--tbgm-border)] hover:border-pink-400'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="text-base leading-none shrink-0">🫖</span>
            <span className="truncate">Tiệc Trà &amp; Tiên Tri</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('sweet-garden')}
          className={`w-full flex items-center justify-between gap-2 px-3 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            route === 'sweet-garden'
              ? 'bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white shadow-md'
              : 'bg-white/45 dark:bg-white/35 text-[var(--tbgm-text)] border border-[var(--tbgm-border)] hover:border-rose-400'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="text-base leading-none shrink-0">🌸</span>
            <span className="truncate">Vườn Ngọt Ngào</span>
          </span>
          {unreadFriendshipCakes > 0 && (
            <span
              className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-mono-num font-bold leading-none shrink-0"
              title={`${unreadFriendshipCakes} Bánh Tình Bạn chưa mở`}
            >
              {unreadFriendshipCakes}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSelect('crystal-chicken')}
          className={`w-full flex items-center justify-between gap-2 px-3 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            route === 'crystal-chicken'
              ? 'bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-600 text-white shadow-md'
              : 'bg-white/45 dark:bg-white/35 text-[var(--tbgm-text)] border border-sky-300/80 dark:border-cyan-800 hover:border-sky-400'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="text-base leading-none shrink-0">🍗</span>
            <span className="truncate">Tiệm Gà Rán Pha Lê Xanh</span>
          </span>
          <span className="text-xs leading-none shrink-0">💎</span>
        </button>
      </div>

      <div className="mt-2 px-3 text-[11px] leading-relaxed text-[var(--tbgm-text)]/80">
        Góc Giải Trí, Tiệm Cafe Vũ Trụ Board Game, Game Bài Uno, Tiệc Trà, Vườn Ngọt Ngào &amp; Tiệm Gà Rán Pha Lê Xanh đã tích hợp đầy đủ.
      </div>

      {/* Bottom Bakery Cupcake Note */}
      <div className="mt-auto pt-6 pb-20 lg:pb-24">
        <div className="rounded-2xl p-3.5 border border-[var(--tbgm-border)] bg-white/40 dark:bg-white/30 text-center">
          <div className="text-2xl mb-1" aria-hidden="true">
            🧁
          </div>
          <p className="text-xs font-medium leading-relaxed text-[var(--tbgm-text)]/85">
            “Bánh hôm nay cũng ngọt như giấc mơ của bạn ♡”
          </p>
          <div className="mt-2 pt-2 border-t border-[var(--tbgm-border)] flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[var(--tbgm-primary)]">
            <BookHeart className="w-3.5 h-3.5" />
            <span>{isAdmin ? 'Chế độ Chủ Tiệm (Đang mở)' : 'Tiệm Bánh Giấc Mơ · TBGM'}</span>
          </div>
          {isAdmin && (
            <div className="mt-2.5 space-y-1.5">
              <button
                type="button"
                disabled={isCloudOwner ? isSyncingOwner : cloudSyncBusy}
                onClick={() => void (isCloudOwner ? syncOwnerNow() : connectCloudSync())}
                className={`w-full min-h-9 px-3 py-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs disabled:opacity-60 ${
                  isCloudOwner
                    ? 'bakery-btn-primary text-white'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-95'
                }`}
              >
                {isCloudOwner ? (
                  <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isSyncingOwner ? 'animate-spin' : ''}`} />
                ) : (
                  <Cloud className={`w-3.5 h-3.5 shrink-0 ${cloudSyncBusy ? 'animate-pulse' : ''}`} />
                )}
                <span className="truncate">
                  {isCloudOwner
                    ? isSyncingOwner
                      ? 'Đang đồng bộ Cloud...'
                      : '☁️ Đồng Bộ Cloud App ↔ Web'
                    : cloudSyncBusy
                      ? 'Đang kết nối Google...'
                      : '☁️ Kết Nối Cloud App ↔ Web'}
                </span>
              </button>
              {isCloudOwner && cloudSyncEmail && !lastCloudSyncError && (
                <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 truncate">
                  ✓ Cloud bật ({cloudSyncEmail})
                </div>
              )}
              {lastCloudSyncError && (
                <div className="p-2 rounded-xl bg-red-50/95 border border-red-300 text-[10px] font-bold text-red-700 leading-snug text-left">
                  {lastCloudSyncError}
                </div>
              )}
            </div>
          )}
          <PWAInstallButton />
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                triggerOpenUpdateNotice({
                  mode: 'history',
                  releaseVersion: liveReleaseVersion,
                  initialTab: 'char-updates',
                });
              }}
              className="h-8 px-2 rounded-xl text-[11px] font-bold border border-rose-200/80 bg-rose-50/90 hover:bg-rose-100 text-rose-700 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <span>🧁 TB Char mới</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                triggerOpenUpdateNotice({
                  mode: 'history',
                  releaseVersion: liveReleaseVersion,
                  initialTab: 'owner-updates',
                });
              }}
              className="h-8 px-2 rounded-xl text-[11px] font-bold border border-amber-200/80 bg-amber-50/90 hover:bg-amber-100 text-amber-800 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <span>{isAdmin ? '✍️ Viết TB Web/App' : '📢 TB Web/App'}</span>
            </button>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                triggerOpenUpdateNotice({
                  mode: 'history',
                  releaseVersion: liveReleaseVersion,
                  initialTab: 'system-history',
                });
              }}
              className="flex-1 h-8 px-2.5 rounded-xl text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/75 hover:bg-white text-[var(--tbgm-text)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>📜 Nhật ký cập nhật</span>
              <span className="font-mono font-extrabold text-[var(--tbgm-primary)]">
                {liveReleaseVersion}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                void checkForAppUpdateNow();
              }}
              title="Làm mới & đồng bộ phiên bản App/Web mới nhất"
              className={`h-8 px-2.5 rounded-xl text-[11px] font-extrabold border inline-flex items-center justify-center gap-1 cursor-pointer transition-all shrink-0 ${
                pwaStatus.updateAvailable
                  ? 'bg-emerald-500 text-white border-emerald-600 animate-pulse'
                  : 'bg-white/75 hover:bg-white text-[var(--tbgm-primary)] border-[var(--tbgm-border)]'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${pwaStatus.checking ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[var(--tbgm-border)] menu-bg-surface sticky top-14 sm:top-16 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)]">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#fff8fc] dark:bg-[#eaf3ff] menu-bg-surface border-r border-[var(--tbgm-border)] shadow-2xl flex flex-col isolate">
            <div className="flex items-center justify-between px-4 h-14 border-b border-[var(--tbgm-border)] bg-white/80 dark:bg-[#eaf3ff]/85 backdrop-blur-xs shrink-0">
              <span className="font-display font-bold text-sm text-[var(--tbgm-text)]">
                Tiệm Bánh Giấc Mơ
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center border border-[var(--tbgm-border)] bg-white/85 dark:bg-white/75 text-[var(--tbgm-text)] cursor-pointer"
                aria-label="Đóng menu"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto bg-white/35 dark:bg-[#eaf3ff]/30">{navContent}</div>
          </aside>
        </div>
      )}
    </>
  );
});
