import React from 'react';
import {
  Cloud,
  Crown,
  Flame,
  Lock,
  Menu,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { Logo } from './Logo';
import { ThemePalettePopover } from './ThemePalettePopover';
import { setMidnightCursedMode, useMidnightCursedMode } from '../utils/dreamNightStore';
import type { AppRoute } from '../types';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

const TOP_LINKS: Array<{ id: AppRoute; label: string }> = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'vault', label: 'Kho Nhân Vật' },
  { id: 'collections', label: 'Bộ Sưu Tập' },
  { id: 'entertainment', label: 'Góc Giải Trí' },
];

export const Header: React.FC<HeaderProps> = React.memo(({ onOpenMobileMenu }) => {
  const {
    route,
    setRoute,
    isAdmin,
    setAdminModalOpen,
    setQuickSearchOpen,
    setActiveEntertainmentLocation,
    entertainment,
    isCloudOwner,
    cloudSyncBusy,
    isSyncingOwner,
    lastCloudSyncError,
    connectCloudSync,
    syncOwnerNow,
  } = useBakery();

  const newDailyQuestCount = entertainment.dailyQuests.filter((q) => q.isNew && !q.claimed).length;
  const isMidnight = useMidnightCursedMode();

  const handleNav = (id: AppRoute) => {
    if (id === 'entertainment') {
      setActiveEntertainmentLocation(null);
    }
    setRoute(id);
  };

  return (
    <header
      style={{
        backgroundImage: `url('/assets/aistudio/9354c35418b020dc3af2b2ba615e99d0_d82a724b.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      className="sticky top-0 z-30 h-14 sm:h-16 px-2.5 sm:px-4 lg:px-6 flex items-center justify-between gap-2 border-b border-[var(--tbgm-border)] bg-[var(--tbgm-card)] backdrop-blur-md"
    >
      <div className="absolute inset-0 bg-transparent dark:bg-black/14 pointer-events-none" />
      {/* Left: Mobile hamburger + Brand */}
      <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5 min-w-0 bg-transparent px-1 py-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-xl border border-white/40 bg-white/80 dark:bg-blue-50/85 text-black dark:text-blue-800 hover:bg-white shrink-0 cursor-pointer shadow-xs"
          aria-label="Mở menu điều hướng"
        >
          <Menu className="w-4 h-4 text-black dark:text-blue-800 font-bold" />
        </button>
        <Logo onClick={() => handleNav('home')} />
      </div>

      {/* Center: Clean single-line navigation links */}
      <nav
        className="relative z-10 hidden xl:flex items-center gap-5 text-sm font-bold shrink-0 bg-white/70 dark:bg-blue-50/80 px-4 py-2 rounded-2xl shadow-xs border border-white/50 dark:border-blue-300/60 backdrop-blur-xs"
        aria-label="Điều hướng chính"
      >
        {TOP_LINKS.map((link) => {
          const active = route === link.id;
          const isEntertainment = link.id === 'entertainment';
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNav(link.id)}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer font-extrabold ${
                active
                  ? 'text-rose-600 dark:text-blue-700'
                  : 'text-black dark:text-blue-800 hover:text-rose-600'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {isEntertainment && <Sparkles className="w-3.5 h-3.5 text-amber-500" />}
                {link.label}
                {isEntertainment && newDailyQuestCount > 0 && (
                  <span
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none shadow-xs"
                    title={`${newDailyQuestCount} nhiệm vụ hàng ngày mới được làm mới`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    {newDailyQuestCount}
                  </span>
                )}
              </span>
              {active && (
                <span className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-rose-600" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Compact Search, Theme & Unlimited Palette, Owner Mode Lock */}
      <div className="relative z-10 flex items-center gap-1 sm:gap-1.5 shrink-0 bg-transparent px-1 py-1">
        <button
          type="button"
          onClick={() => setQuickSearchOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 w-8 h-8 md:w-auto md:h-8 md:px-3 rounded-full border border-white/50 bg-white/80 dark:bg-blue-50/85 text-xs font-black text-black dark:text-blue-800 hover:border-rose-300 transition-colors cursor-pointer shadow-xs"
          aria-label="Tìm kiếm nhanh"
        >
          <Search className="w-3.5 h-3.5 shrink-0 text-black dark:text-blue-800" />
          <span className="hidden md:inline whitespace-nowrap">Tìm bánh...</span>
          <kbd className="hidden lg:inline text-[10px] font-mono-num opacity-70">Ctrl K</kbd>
        </button>

        <ThemePalettePopover />

        <button
          type="button"
          onClick={() => setMidnightCursedMode(!isMidnight)}
          className={`inline-flex items-center justify-center gap-1 h-8 px-2 sm:px-2.5 rounded-full border text-[11px] font-black transition-all cursor-pointer shrink-0 shadow-xs ${
            isMidnight
              ? 'bg-[#2a0f3d] border-fuchsia-400 text-amber-200 hover:bg-[#3a1554]'
              : 'border-white/50 bg-white/80 dark:bg-blue-50/85 text-black dark:text-blue-800 hover:border-purple-400'
          }`}
          title={
            isMidnight
              ? 'Tắt Giờ Đóng Cửa 00:00 (Tiệm Bánh Nửa Đêm)'
              : 'Bật Giờ Đóng Cửa 00:00 (Tiệm Bánh Nửa Đêm & Lò Bánh Bóng Đêm)'
          }
          aria-label="Chuyển đổi Chế độ Nửa Đêm 00:00"
        >
          <Flame className={`w-3.5 h-3.5 shrink-0 ${isMidnight ? 'text-fuchsia-300' : 'text-purple-600'}`} />
          <span className="hidden sm:inline font-mono-num">00:00</span>
        </button>

        {(isAdmin || isCloudOwner) && (
          <button
            type="button"
            disabled={isCloudOwner ? isSyncingOwner : cloudSyncBusy}
            onClick={() => void (isCloudOwner ? syncOwnerNow() : connectCloudSync())}
            className={`relative inline-flex items-center justify-center gap-1 w-8 h-8 sm:w-auto sm:px-2.5 rounded-full border text-[11px] font-black transition-all cursor-pointer shrink-0 shadow-xs disabled:opacity-60 ${
              lastCloudSyncError
                ? 'bg-red-50/95 border-red-400 text-red-700 hover:bg-red-100'
                : isCloudOwner
                  ? 'bg-emerald-50/90 border-emerald-400 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-purple-50/95 border-purple-400 text-purple-800 hover:bg-purple-100'
            }`}
            title={
              lastCloudSyncError
                ? `Cloud Sync lỗi: ${lastCloudSyncError}`
                : isCloudOwner
                  ? 'Đồng bộ Cloud App ↔ Web ngay'
                  : 'Kết nối Google Cloud Sync App ↔ Web'
            }
            aria-label={isCloudOwner ? 'Đồng bộ Cloud App ↔ Web' : 'Kết nối Cloud Sync'}
          >
            {isCloudOwner ? (
              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isSyncingOwner ? 'animate-spin' : ''}`} />
            ) : (
              <Cloud className={`w-3.5 h-3.5 shrink-0 ${cloudSyncBusy ? 'animate-pulse' : ''}`} />
            )}
            <span className="hidden sm:inline whitespace-nowrap">
              {isCloudOwner
                ? isSyncingOwner
                  ? 'Đang sync...'
                  : 'Cloud'
                : cloudSyncBusy
                  ? 'Đang nối...'
                  : 'Cloud'}
            </span>
            <span
              className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-white ${
                lastCloudSyncError
                  ? 'bg-red-500 animate-pulse'
                  : isCloudOwner
                    ? 'bg-emerald-500'
                    : 'bg-amber-500 animate-pulse'
              }`}
              aria-hidden="true"
            />
          </button>
        )}

        {isAdmin ? (
          <button
            type="button"
            onClick={() => setAdminModalOpen(true)}
            className="inline-flex items-center gap-1 h-8 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-black whitespace-nowrap shrink-0 transition-all cursor-pointer bg-rose-600 text-white shadow-xs hover:bg-rose-700"
            title="Đang ở chế độ Chủ Tiệm Bánh (Chủ Sở Hữu)"
          >
            <Crown className="w-3.5 h-3.5 shrink-0" />
            <span>Chủ Tiệm</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setAdminModalOpen(true)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-white/50 bg-white/80 dark:bg-blue-50/85 text-black dark:text-blue-800 hover:text-rose-600 hover:border-rose-300 transition-all cursor-pointer shrink-0 shadow-xs"
            aria-label="Cổng xác thực Chủ Tiệm"
            title="Cổng xác thực riêng cho Chủ Tiệm"
          >
            <Lock className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </header>
  );
});
