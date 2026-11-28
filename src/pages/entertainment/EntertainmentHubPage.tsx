import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Backpack,
  CalendarHeart,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Crown,
  Gift,
  Lock,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trophy,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { CandyTier, KonpeitoTier, StarTier } from '../../types';
import {
  ENTERTAINMENT_LOCATIONS,
  getDaysInMonth,
  getMidnightCountdownLabel,
  SPECIAL_QUEST_INTERVAL_MS,
  sumDreamDrops,
  type ShopCategoryId,
} from '../../data/entertainmentData';
import { EquippedAvatarWithFrame } from '../../components/EquippedAvatarWithFrame';
import { SweetFairyDust } from '../../components/SweetFairyDust';
import { SWEET_CORNER_DISTRICT, SWEET_DIARY_DISTRICT } from '../../data/sweetCornerData';
import { AVATAR_FRAMES_BY_ID } from '../../data/avatarFramesData';
import { isImageAvatarSrc } from '../../utils/avatarUpload';
import { MILK_TEA_DRINKS_BY_ID } from '../../data/milkTeaData';
import { customMilkTeaToDataUrl } from '../../utils/customMilkTeaSvg';
import { MAGIC_ITEMS_BY_ID } from '../../data/magicItemsData';
import { syncHallOfFameProfile } from '../../utils/leaderboard';
import { isOpenableGiftBox } from '../../utils/giftBoxSystem';
import { getExpProgressInfo, MAX_ENTERTAINMENT_LEVEL } from '../../utils/levelSystem';
import { HORROR_DETECTIVE_IDEAS } from '../../data/horrorIdeasData';

const MonthlyCheckInModal = lazy(() =>
  import('./MonthlyCheckInModal').then((m) => ({ default: m.MonthlyCheckInModal }))
);
const ShopsView = lazy(() =>
  import('./ShopsView').then((m) => ({ default: m.ShopsView }))
);
const Pokedex1025View = lazy(() =>
  import('./Pokedex1025View').then((m) => ({ default: m.Pokedex1025View }))
);
const HouseDecoratorView = lazy(() =>
  import('./HouseDecoratorView').then((m) => ({ default: m.HouseDecoratorView }))
);
const ActivityLocationView = lazy(() =>
  import('./ActivityLocationView').then((m) => ({ default: m.ActivityLocationView }))
);
const SweetCornerFeatureShell = lazy(() =>
  import('./SweetCornerFeatureShell').then((m) => ({ default: m.SweetCornerFeatureShell }))
);
const MilkTeaShopView = lazy(() =>
  import('./MilkTeaShopView').then((m) => ({ default: m.MilkTeaShopView }))
);
const MagicItemShopView = lazy(() =>
  import('./MagicItemShopView').then((m) => ({ default: m.MagicItemShopView }))
);
const LeaderboardModal = lazy(() =>
  import('./LeaderboardModal').then((m) => ({ default: m.LeaderboardModal }))
);
const LevelRoadmapModal = lazy(() =>
  import('./LevelRoadmapModal').then((m) => ({ default: m.LevelRoadmapModal }))
);
const GiftBoxModal = lazy(() =>
  import('./GiftBoxModal').then((m) => ({ default: m.GiftBoxModal }))
);
const KonpeitoVaultPanel = lazy(() =>
  import('../../components/KonpeitoVaultPanel').then((m) => ({ default: m.KonpeitoVaultPanel }))
);

const SubViewFallback: React.FC = () => (
  <div className="bakery-card rounded-3xl p-8 animate-pulse space-y-4">
    <div className="h-7 w-52 rounded-full bg-rose-100/80 dark:bg-rose-950/40" />
    <div className="h-64 rounded-2xl bg-rose-100/60 dark:bg-rose-950/30" />
  </div>
);
import {
  CANDY_TIER_META,
  CANDY_TIERS,
  CandyIcon,
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
  DREAM_TIERS,
  getCandyTierBalance,
  getCandyTierDisplayInfo,
  getDreamTierBalance,
  getDreamTierDisplayInfo,
  getStarTierBalance,
  getStarTierDisplayInfo,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
  KONPEITO_TIER_META,
  KonpeitoIcon,
  STAR_TIER_META,
  STAR_TIERS,
  StarIcon,
} from '../../components/KonpeitoIcon';
import { bakeryAudio } from '../../utils/helpers';

type QuickBuffTarget =
  | { kind: 'dream'; tier: KonpeitoTier }
  | { kind: 'candy'; tier: CandyTier }
  | { kind: 'star'; tier: StarTier };

const QUICK_BUFF_PRESETS = [100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000];

const MidnightCountdownLabel: React.FC = React.memo(() => {
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <strong className="font-mono-num text-[var(--tbgm-text)]">
      {getMidnightCountdownLabel(tick)}
    </strong>
  );
});

const HourlySpecialCountdownLabel: React.FC<{ lastCheckAt?: number }> = React.memo(
  ({ lastCheckAt }) => {
    const [tick, setTick] = useState(() => Date.now());
    useEffect(() => {
      const id = window.setInterval(() => setTick(Date.now()), 1000);
      return () => window.clearInterval(id);
    }, []);
    const anchor = lastCheckAt || tick;
    const remMs = Math.max(0, anchor + SPECIAL_QUEST_INTERVAL_MS - tick);
    const mins = Math.floor(remMs / 60000);
    const secs = Math.floor((remMs % 60000) / 1000);
    return (
      <strong className="font-mono-num text-[var(--tbgm-text)]">
        {String(mins).padStart(2, '0')}p {String(secs).padStart(2, '0')}s
      </strong>
    );
  }
);

export const EntertainmentHubPage: React.FC = () => {
  const {
    entertainment,
    settings,
    updateEntertainment,
    isAdmin,
    requireAdmin,
    pushToast,
    setRoute,
    activeEntertainmentLocation,
    setActiveEntertainmentLocation,
    claimDailyQuest,
    suggestNewDailyQuest,
    spawnRandomDailyQuest,
    checkHourlySpecialQuestSpawn,
    markDailyQuestsSeen,
    setLuckyGiftModalOpen,
    hasUnclaimedDailyLuckyGift,
    toggleSparkleMagic,
    castSparkleMagicBurst,
  } = useBakery();

  const newDailyQuestCount = useMemo(
    () => entertainment.dailyQuests.filter((q) => q.isNew && !q.claimed).length,
    [entertainment.dailyQuests]
  );

  // Automatic 5-second random new quest generator while viewing Daily Mission board
  const [nextQuestInSec, setNextQuestInSec] = useState(5);
  const nextQuestSecRef = useRef(5);
  useEffect(() => {
    if (activeEntertainmentLocation) return;
    nextQuestSecRef.current = 5;
    setNextQuestInSec(5);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (nextQuestSecRef.current <= 1) {
        nextQuestSecRef.current = 5;
        setNextQuestInSec(5);
        spawnRandomDailyQuest();
      } else {
        nextQuestSecRef.current -= 1;
        setNextQuestInSec(nextQuestSecRef.current);
      }
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [activeEntertainmentLocation, spawnRandomDailyQuest]);

  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showShops, setShowShops] = useState(false);
  const [shopsInitialTab, setShopsInitialTab] = useState<ShopCategoryId>('shop-item');
  const [showBag, setShowBag] = useState(false);
  const [bagGiftBoxId, setBagGiftBoxId] = useState<string | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showLevelRoadmap, setShowLevelRoadmap] = useState(false);

  // Quietly register Owner & Guest visitors' circular avatar, equipped frame, and 8-category stats to Sảnh Vinh Danh
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void syncHallOfFameProfile({
        entertainment,
        settings,
        isAdmin,
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [
    isAdmin,
    settings.profile?.displayName,
    settings.profile?.avatar,
    entertainment.equippedAvatarFrameId,
    entertainment.ownedAvatarFrames?.length,
    entertainment.ownedPokemonIds.length,
    entertainment.spirits.length,
    entertainment.checkedDays.length,
    entertainment.coins,
    entertainment.level,
  ]);
  const [statsCurrencyTab, setStatsCurrencyTab] = useState<'dream' | 'candy' | 'star'>('dream');
  const [buffTarget, setBuffTarget] = useState<QuickBuffTarget | null>(null);
  const [buffAmountDraft, setBuffAmountDraft] = useState<string>('10000');

  const unopenedGiftBoxCount = useMemo(
    () =>
      entertainment.inventory.reduce(
        (sum, it) => (it.quantity > 0 && isOpenableGiftBox(it) ? sum + it.quantity : sum),
        0
      ),
    [entertainment.inventory]
  );

  const handleSelectRankTile = (target: QuickBuffTarget) => {
    if (target.kind === 'dream') {
      updateEntertainment((prev) => ({ ...prev, activeKonpeitoTier: target.tier }));
    } else if (target.kind === 'candy') {
      updateEntertainment((prev) => ({ ...prev, activeCandyTier: target.tier }));
    } else {
      updateEntertainment((prev) => ({ ...prev, activeStarTier: target.tier }));
    }
    if (isAdmin) {
      setBuffTarget(target);
    }
  };

  const handleOwnerQuickBuff = (target: QuickBuffTarget, rawAmount: number) => {
    if (!requireAdmin('add buff tiền tự do cho riêng Chủ Tiệm')) return;
    const amount = Math.floor(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      pushToast('Vui lòng nhập số tiền cần buff lớn hơn 0.', 'error');
      return;
    }
    const capped = Math.min(amount, 999_999_999);

    if (target.kind === 'dream') {
      const info = getDreamTierDisplayInfo(target.tier, entertainment);
      updateEntertainment((prev) => {
        const nextBalances = DREAM_TIERS.reduce(
          (acc, t) => {
            acc[t] = getDreamTierBalance(t, prev);
            return acc;
          },
          { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
        );
        nextBalances[target.tier] = nextBalances[target.tier] + capped;
        return {
          ...prev,
          coins: nextBalances.A,
          konpeitoS: nextBalances.S,
          konpeitoSPlus: nextBalances['S+'],
          dreamBalances: nextBalances,
        };
      });
      bakeryAudio.playChime(1318.51);
      pushToast(
        `👑 Đã buff +${capped.toLocaleString('vi-VN')} ${info.displayName} (${KONPEITO_TIER_META[target.tier].shortLabel})! ✨`,
        'sparkle'
      );
      return;
    }

    if (target.kind === 'candy') {
      const info = getCandyTierDisplayInfo(target.tier, entertainment);
      updateEntertainment((prev) => {
        const nextVal = getCandyTierBalance(target.tier, prev) + capped;
        return {
          ...prev,
          secondaryHeartCoins: target.tier === 'F' ? nextVal : prev.secondaryHeartCoins,
          candyBalances: {
            ...DEFAULT_CANDY_BALANCES,
            ...(prev.candyBalances || {}),
            [target.tier]: nextVal,
          },
        };
      });
      bakeryAudio.playChime(1318.51);
      pushToast(
        `👑 Đã buff +${capped.toLocaleString('vi-VN')} ${info.displayName} (${CANDY_TIER_META[target.tier].shortLabel})! ✨`,
        'sparkle'
      );
      return;
    }

    const info = getStarTierDisplayInfo(target.tier, entertainment);
    updateEntertainment((prev) => ({
      ...prev,
      starBalances: {
        ...DEFAULT_STAR_BALANCES,
        ...(prev.starBalances || {}),
        [target.tier]: getStarTierBalance(target.tier, prev) + capped,
      },
    }));
    bakeryAudio.playChime(1318.51);
    pushToast(
      `👑 Đã buff +${capped.toLocaleString('vi-VN')} ${info.displayName} (${STAR_TIER_META[target.tier].shortLabel})! ✨`,
      'sparkle'
    );
  };

  const levelProgress = useMemo(
    () => getExpProgressInfo(entertainment.exp),
    [entertainment.exp]
  );

  const unclaimedLevelCount = useMemo(() => {
    const claimed = new Set(entertainment.claimedLevelRewards || []);
    let count = 0;
    for (let lvl = 1; lvl <= levelProgress.currentLevel; lvl += 1) {
      if (!claimed.has(lvl)) count += 1;
    }
    return count;
  }, [entertainment.claimedLevelRewards, levelProgress.currentLevel]);
  const todayDateSnapshot = useMemo(() => new Date(), [entertainment.dailyQuestsDate, entertainment.checkInMonth]);

  const groupedByDistrict = useMemo(() => {
    const groups = new Map<string, typeof ENTERTAINMENT_LOCATIONS>();
    ENTERTAINMENT_LOCATIONS.forEach((loc) => {
      if (!isAdmin && loc.id === 'nhat-ky-chu-tiem') return;
      const arr = groups.get(loc.district) || [];
      arr.push(loc);
      groups.set(loc.district, arr);
    });
    return Array.from(groups.entries());
  }, [isAdmin]);

  // Sub-views (lazy-loaded on demand so Góc Giải Trí opens instantly)
  if (showShops) {
    return (
      <Suspense fallback={<SubViewFallback />}>
        <ShopsView initialShop={shopsInitialTab} onBack={() => setShowShops(false)} />
      </Suspense>
    );
  }

  if (activeEntertainmentLocation) {
    const loc = ENTERTAINMENT_LOCATIONS.find((l) => l.id === activeEntertainmentLocation);
    if (loc) {
      let content: React.ReactNode;
      if (loc.mode === 'sweet-corner') {
        content = (
          <SweetCornerFeatureShell
            location={loc}
            onBack={() => setActiveEntertainmentLocation(null)}
            onSelectLocation={(id) => setActiveEntertainmentLocation(id)}
          />
        );
      } else if (loc.mode === 'avatar-frames') {
        content = (
          <ShopsView
            initialShop="shop-avatar-frame"
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'milk-tea-shop') {
        content = (
          <MilkTeaShopView
            location={loc}
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'magic-item-shop') {
        content = (
          <MagicItemShopView
            location={loc}
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'pokedex') {
        content = <Pokedex1025View onBack={() => setActiveEntertainmentLocation(null)} />;
      } else if (loc.mode === 'clean-house' || loc.mode === 'decorate-house') {
        content = (
          <HouseDecoratorView
            mode={loc.mode}
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else {
        content = (
          <ActivityLocationView
            location={loc}
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      }
      return <Suspense fallback={<SubViewFallback />}>{content}</Suspense>;
    }
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Header Banner */}
      <section className="bakery-card rounded-3xl p-6 sm:p-8 space-y-5 relative">
        <button
          type="button"
          onClick={() => setRoute('home')}
          aria-label="Đóng Góc Giải Trí"
          title="Đóng giao diện Góc Giải Trí"
          className="absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 hover:bg-rose-50/90 dark:hover:bg-rose-950/50 flex items-center justify-center transition-all cursor-pointer shadow-xs z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 pr-9 sm:pr-10">
            <button
              type="button"
              onClick={() => {
                setShopsInitialTab('shop-avatar-frame');
                setShowShops(true);
              }}
              className="group shrink-0 rounded-full p-0.5 transition-transform hover:scale-105 cursor-pointer"
              title={
                entertainment.equippedAvatarFrameId &&
                AVATAR_FRAMES_BY_ID.get(entertainment.equippedAvatarFrameId)
                  ? `Đang đeo: ${AVATAR_FRAMES_BY_ID.get(entertainment.equippedAvatarFrameId)?.name} — Nhấn để mở Shop Khung Avatar & đổi ảnh Avatar`
                  : 'Nhấn để mở Shop Khung Avatar & tải ảnh Avatar từ máy'
              }
            >
              <EquippedAvatarWithFrame
                frameId={entertainment.equippedAvatarFrameId}
                avatarSrc={
                  isImageAvatarSrc(settings.profile?.avatar)
                    ? settings.profile?.avatar
                    : undefined
                }
                avatarEmoji={
                  !isImageAvatarSrc(settings.profile?.avatar)
                    ? settings.profile?.avatar || '🧁'
                    : '🧁'
                }
                sizeClass="w-16 h-16 sm:w-20 sm:h-20"
                alt={settings.profile?.displayName || 'Chủ Tiệm'}
              />
            </button>
            <div>
              <div className="text-xs font-bold tracking-wide text-[var(--tbgm-primary)]">
                ✦ DANH MỤC RIÊNG BIỆT · DREAM ENTERTAINMENT ✦
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-4xl mt-1">
                🍰 Góc Giải Trí — Tiệm Bánh Giấc Mơ
              </h1>
              <p className="text-sm text-[var(--tbgm-muted)] mt-1.5 max-w-2xl leading-relaxed">
                Thế giới giải trí phép thuật với 46 địa điểm giải trí thú vị ngọt ngào, 8 cửa hàng (gồm Shop Khung Avatar), Bách Khoa Toàn Thư 1.025 Pokemon và Điểm Danh Tháng. Tách biệt hoàn toàn với hệ thống quản lý Chatbot.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
            {(() => {
              const nowDate = todayDateSnapshot;
              const totalMonthDays = getDaysInMonth(
                nowDate.getFullYear(),
                nowDate.getMonth() + 1
              );
              const todayChecked = entertainment.checkedDays.includes(nowDate.getDate());
              return (
                <button
                  type="button"
                  onClick={() => setShowCheckIn(true)}
                  className="h-11 px-3 sm:px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
                >
                  <CalendarHeart className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    Điểm Danh ({entertainment.checkedDays.length}/{totalMonthDays})
                  </span>
                  {!todayChecked && (
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-white/25 text-[9px] sm:text-[10px] font-bold leading-none shrink-0">
                      Hôm nay
                    </span>
                  )}
                </button>
              );
            })()}
            <button
              type="button"
              onClick={() => setShowLeaderboard(true)}
              className="h-11 px-3 sm:px-5 rounded-full text-xs sm:text-sm font-bold bg-amber-500 text-amber-950 hover:bg-amber-400 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-w-0"
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span className="truncate">Sảnh Vinh Danh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShopsInitialTab('shop-item');
                setShowShops(true);
              }}
              className="h-11 px-3 sm:px-5 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-rose-400 inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
            >
              <ShoppingBag className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
              <span className="truncate">Candy Store</span>
            </button>
            <button
              type="button"
              onClick={() => setLuckyGiftModalOpen(true)}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 text-white hover:opacity-95 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-w-0 whitespace-nowrap"
            >
              <Gift className="w-4 h-4 shrink-0" />
              <span className="truncate">Tiệm Quà May Mắn</span>
              {hasUnclaimedDailyLuckyGift && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/25 text-[9px] sm:text-[10px] font-bold leading-none shrink-0">
                  Mới
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveEntertainmentLocation('thu-vien-qua-tang-phep-thuat')}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold border border-rose-300 dark:border-rose-700 bg-rose-50/90 dark:bg-rose-950/45 hover:border-rose-500 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-w-0 whitespace-nowrap"
              title="Mở trang Thư Viện Quà Tặng Phép Thuật — lưu trữ lịch sử quà tặng bạn bè kèm hiệu ứng ảnh động & lời nhắn ngọt ngào"
            >
              <Gift className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
              <span className="truncate">Thư Viện Quà Tặng Phép Thuật</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                castSparkleMagicBurst(
                  {
                    x: (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                    y: (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                  },
                  'Phép Thuật Lấp Lánh ✨'
                );
              }}
              title="Tung ngẫu nhiên 1 trong 14 hiệu ứng ngọt ngào lấp lánh"
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-purple-400 inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0 whitespace-nowrap"
            >
              <Wand2 className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">Phép Thuật Lấp Lánh</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSparkleMagic()}
              aria-pressed={entertainment.sparkleMagicEnabled !== false}
              className={`h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0 whitespace-nowrap transition-colors ${
                entertainment.sparkleMagicEnabled !== false
                  ? 'border-amber-300 bg-amber-50/90 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200'
                  : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-[var(--tbgm-muted)]'
              }`}
              title="Bật hoặc tắt hiệu ứng sao sáng lấp lánh nền"
            >
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">
                {entertainment.sparkleMagicEnabled !== false ? 'Lấp lánh: Bật' : 'Lấp lánh: Tắt'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowBag(true)}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-rose-400 inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
            >
              <Backpack className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
              <span className="truncate">Túi Đồ ({entertainment.inventory.length})</span>
              {unopenedGiftBoxCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-mono-num font-bold leading-none shrink-0">
                  🎁 {unopenedGiftBoxCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Strict Rule Notice */}
        <div className="p-3.5 rounded-2xl bg-rose-50/85 dark:bg-rose-950/40 border border-[var(--tbgm-border)] text-xs text-[var(--tbgm-muted)] leading-relaxed">
          <strong className="text-[var(--tbgm-text)]">⚠️ Quy định chung:</strong> Tất cả địa điểm và hoạt động trong Góc Giải Trí chỉ được áp dụng vào việc cày tiền ảo, hoàn thành nhiệm vụ, nhận phần thưởng và phát triển bộ sưu tập (Pokemon, Linh Thú, Nội Thất, Phụ Kiện).
        </div>

        {/* Vertical Stats Column: Level/EXP, Pokédex, Linh Thú */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setShowLevelRoadmap(true)}
            className="w-full p-3.5 sm:p-4 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] hover:border-rose-400 hover:bg-white/90 dark:hover:bg-black/40 transition-all flex items-center justify-between gap-3 text-left cursor-pointer group"
            title={`Nhấn để xem danh sách ${MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')} cấp độ, EXP chi tiết, điều kiện tăng cấp & kho lưu trữ phần thưởng`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs sm:text-sm font-semibold text-[var(--tbgm-muted)] group-hover:text-[var(--tbgm-text)] transition-colors">
                Cấp độ giải trí
              </span>
              {unclaimedLevelCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-mono-num font-bold leading-none shrink-0">
                  +{unclaimedLevelCount} quà
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono-num font-bold text-base sm:text-xl text-[var(--tbgm-text)]">
                Lv.{levelProgress.currentLevel.toLocaleString('vi-VN')} ·{' '}
                {entertainment.exp.toLocaleString('vi-VN')} EXP
              </span>
              <span className="hidden sm:inline text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                / {MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')}
              </span>
              <ChevronRight className="w-4 h-4 text-[var(--tbgm-muted)] group-hover:text-[var(--tbgm-primary)] group-hover:translate-x-0.5 transition-all" />
            </div>
          </button>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-[var(--tbgm-muted)]">
              Pokédex sở hữu
            </span>
            <span className="font-mono-num font-bold text-base sm:text-xl text-[var(--tbgm-text)]">
              ⚡ {entertainment.ownedPokemonIds.length} / 1.025
            </span>
          </div>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-[var(--tbgm-muted)]">
              Linh Thú đang nuôi
            </span>
            <span className="font-mono-num font-bold text-base sm:text-xl text-[var(--tbgm-text)]">
              🐉 {entertainment.spirits.length} / 60 bé
            </span>
          </div>
        </div>
      </section>

      {/* DEDICATED ENLARGED CURRENCY BALANCES SECTION (Dream / Candy / Star) */}
      {(() => {
        const totalDream = getTotalDreamCount(entertainment);
        const activeDreamTier = entertainment.activeKonpeitoTier || 'F';
        const activeDreamInfo = getDreamTierDisplayInfo(activeDreamTier, entertainment);
        const totalCandy = getTotalCandyCount(entertainment);
        const activeCandyTier = entertainment.activeCandyTier || 'F';
        const activeCandyInfo = getCandyTierDisplayInfo(activeCandyTier, entertainment);
        const totalStar = getTotalStarCount(entertainment);
        const activeStarTier = entertainment.activeStarTier || 'F';
        const activeStarInfo = getStarTierDisplayInfo(activeStarTier, entertainment);

        return (
          <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-rose-100/75 dark:bg-rose-950/50 border border-[var(--tbgm-border)]">
              <button
                type="button"
                onClick={() => setStatsCurrencyTab('dream')}
                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  statsCurrencyTab === 'dream'
                    ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                }`}
              >
                <KonpeitoIcon size="sm" tier={activeDreamTier} />
                <span>Dream</span>
              </button>
              <button
                type="button"
                onClick={() => setStatsCurrencyTab('candy')}
                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  statsCurrencyTab === 'candy'
                    ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                }`}
              >
                <CandyIcon size="sm" />
                <span>Candy</span>
              </button>
              <button
                type="button"
                onClick={() => setStatsCurrencyTab('star')}
                className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  statsCurrencyTab === 'star'
                    ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                }`}
              >
                <StarIcon size="sm" />
                <span>Star</span>
              </button>
            </div>

            {statsCurrencyTab === 'dream' ? (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)]">
                  <div className="flex items-center gap-3">
                    <KonpeitoIcon size="xl" tier={activeDreamTier} />
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-[var(--tbgm-muted)]">
                        Tổng số dư:
                      </div>
                      <div
                        className="font-mono-num font-bold text-2xl sm:text-3xl"
                        style={{ color: activeDreamInfo.hex }}
                      >
                        {totalDream.toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {DREAM_TIERS.map((tier) => {
                    const tInfo = getDreamTierDisplayInfo(tier, entertainment);
                    const amount = getDreamTierBalance(tier, entertainment);
                    const isSelected = activeDreamTier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => handleSelectRankTile({ kind: 'dream', tier })}
                        className={`group p-3 rounded-2xl border flex items-center gap-2.5 text-left cursor-pointer transition-all active:scale-[0.98] ${
                          isSelected
                            ? 'bg-white/95 dark:bg-black/45 shadow-xs ring-2 ring-rose-300/80'
                            : 'bg-white/75 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400 hover:bg-white/90 dark:hover:bg-black/40'
                        }`}
                        style={{
                          color: tInfo.hex,
                          borderColor: isSelected ? tInfo.hex : undefined,
                        }}
                        title={
                          isAdmin
                            ? `Nhấn để chọn & add buff ${tInfo.displayName} (Rank ${tier})`
                            : `${tInfo.displayName} (Rank ${tier}): ${amount.toLocaleString('vi-VN')}`
                        }
                      >
                        <KonpeitoIcon size="md" tier={tier} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold opacity-85 flex items-center justify-between gap-1">
                            <span>Rank {tier}</span>
                            {isAdmin && (
                              <Plus className="w-3 h-3 opacity-60 group-hover:opacity-100 shrink-0" />
                            )}
                          </div>
                          <div className="font-mono-num font-bold text-sm sm:text-base truncate">
                            {amount.toLocaleString('vi-VN')}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : statsCurrencyTab === 'candy' ? (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)]">
                  <div className="flex items-center gap-3">
                    <CandyIcon size="xl" tier={activeCandyTier} />
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-[var(--tbgm-muted)]">
                        Tổng số dư:
                      </div>
                      <div
                        className="font-mono-num font-bold text-2xl sm:text-3xl"
                        style={{ color: activeCandyInfo.hex }}
                      >
                        {totalCandy.toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CANDY_TIERS.map((tier) => {
                    const tInfo = getCandyTierDisplayInfo(tier, entertainment);
                    const amount = getCandyTierBalance(tier, entertainment);
                    const isSelected = activeCandyTier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => handleSelectRankTile({ kind: 'candy', tier })}
                        className={`group p-3 rounded-2xl border flex items-center gap-2.5 text-left cursor-pointer transition-all active:scale-[0.98] ${
                          isSelected
                            ? 'bg-white/95 dark:bg-black/45 shadow-xs ring-2 ring-rose-300/80'
                            : 'bg-white/75 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400 hover:bg-white/90 dark:hover:bg-black/40'
                        }`}
                        style={{
                          color: tInfo.hex,
                          borderColor: isSelected ? tInfo.hex : undefined,
                        }}
                        title={
                          isAdmin
                            ? `Nhấn để chọn & add buff ${tInfo.displayName} (Rank ${tier})`
                            : `${tInfo.displayName} (Rank ${tier}): ${amount.toLocaleString('vi-VN')}`
                        }
                      >
                        <CandyIcon size="md" tier={tier} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold opacity-85 flex items-center justify-between gap-1">
                            <span>Rank {tier}</span>
                            {isAdmin && (
                              <Plus className="w-3 h-3 opacity-60 group-hover:opacity-100 shrink-0" />
                            )}
                          </div>
                          <div className="font-mono-num font-bold text-sm sm:text-base truncate">
                            {amount.toLocaleString('vi-VN')}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)]">
                  <div className="flex items-center gap-3">
                    <StarIcon size="xl" tier={activeStarTier} />
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-[var(--tbgm-muted)]">
                        Tổng số dư:
                      </div>
                      <div
                        className="font-mono-num font-bold text-2xl sm:text-3xl"
                        style={{ color: activeStarInfo.hex }}
                      >
                        {totalStar.toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {STAR_TIERS.map((tier) => {
                    const tInfo = getStarTierDisplayInfo(tier, entertainment);
                    const amount = getStarTierBalance(tier, entertainment);
                    const isSelected = activeStarTier === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => handleSelectRankTile({ kind: 'star', tier })}
                        className={`group p-3 rounded-2xl border flex items-center gap-2.5 text-left cursor-pointer transition-all active:scale-[0.98] ${
                          isSelected
                            ? 'bg-white/95 dark:bg-black/45 shadow-xs ring-2 ring-rose-300/80'
                            : 'bg-white/75 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400 hover:bg-white/90 dark:hover:bg-black/40'
                        }`}
                        style={{
                          color: tInfo.hex,
                          borderColor: isSelected ? tInfo.hex : undefined,
                        }}
                        title={
                          isAdmin
                            ? `Nhấn để chọn & add buff ${tInfo.displayName} (Rank ${tier})`
                            : `${tInfo.displayName} (Rank ${tier}): ${amount.toLocaleString('vi-VN')}`
                        }
                      >
                        <StarIcon size="md" tier={tier} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold opacity-85 flex items-center justify-between gap-1">
                            <span>Rank {tier}</span>
                            {isAdmin && (
                              <Plus className="w-3 h-3 opacity-60 group-hover:opacity-100 shrink-0" />
                            )}
                          </div>
                          <div className="font-mono-num font-bold text-sm sm:text-base truncate">
                            {amount.toLocaleString('vi-VN')}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        );
      })()}

      {/* 3-TAB KONPEITO CURRENCY VAULT (A / S / S+) & COLOR CUSTOMIZER */}
      <Suspense fallback={null}>
        <KonpeitoVaultPanel />
      </Suspense>

      {/* DAILY DREAM MISSION PANEL */}
      <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-lg flex flex-wrap items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[var(--tbgm-primary)]" />
            <span>Daily Mission</span>
            {newDailyQuestCount > 0 && (
              <button
                type="button"
                onClick={() => markDailyQuestsSeen()}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-bold shadow-xs hover:bg-rose-600 transition-colors cursor-pointer"
                title="Có nhiệm vụ mới được làm mới — nhấn để đánh dấu đã xem"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>{newDailyQuestCount} mới</span>
              </button>
            )}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-50/95 dark:bg-pink-950/50 border border-pink-200/90 dark:border-pink-800/70 text-[11px] font-bold text-[var(--tbgm-text)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--tbgm-primary)] shrink-0" />
              <span>
                Nhiệm vụ mới sau{' '}
                <strong className="font-mono-num text-[var(--tbgm-primary)]">
                  {nextQuestInSec}s
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                suggestNewDailyQuest();
                nextQuestSecRef.current = 5;
                setNextQuestInSec(5);
              }}
              disabled={!entertainment.dailyQuests.some((q) => !q.claimed && q.progress < q.target)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-rose-400 disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors"
              title="Random ngẫu nhiên một nhiệm vụ khác từ bộ cơ sở dữ liệu"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
              <span>Gợi ý nhiệm vụ mới</span>
            </button>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50/95 dark:bg-indigo-950/50 border border-indigo-200/90 dark:border-indigo-700/70 text-[11px] font-bold text-[var(--tbgm-text)]">
              <span>🎊 Lễ / Bất Ngờ (1h):</span>
              <HourlySpecialCountdownLabel lastCheckAt={entertainment.lastSpecialQuestCheckAt} />
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => checkHourlySpecialQuestSpawn({ forceSpawn: true })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-amber-300 bg-amber-50/95 dark:bg-amber-950/45 hover:border-amber-500 text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors"
                title="Chủ Tiệm: Gọi thử 1 Nhiệm vụ Ngày Lễ / Bất Ngờ ngay"
              >
                <Crown className="w-3 h-3 text-amber-600" />
                <span>Thử sự kiện</span>
              </button>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50/90 dark:bg-rose-950/50 border border-[var(--tbgm-border)] text-[11px] font-medium text-[var(--tbgm-muted)]">
              <Clock3 className="w-3.5 h-3.5 text-[var(--tbgm-primary)] shrink-0" />
              <span>
                Reset 00:00 mỗi ngày · Còn{' '}
                <MidnightCountdownLabel />
              </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {entertainment.dailyQuests.map((q) => {
            const done = q.progress >= q.target;
            const isHoliday = q.questCategory === 'holiday';
            const isSurprise = q.questCategory === 'surprise';
            const isSpecial = isHoliday || isSurprise;
            const dreamDrops = q.rewardDreamDrops;
            const dreamTotal = dreamDrops ? sumDreamDrops(dreamDrops) : q.rewardCoins;
            const candyTotal = q.rewardCandyCount ?? (isSpecial ? 420 : 175);
            const starTotal = q.rewardStarCount ?? (isSpecial ? 420 : 175);
            return (
              <div
                key={q.id}
                className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                  isHoliday
                    ? 'border-amber-400/90 bg-gradient-to-br from-amber-50/95 via-rose-50/92 to-orange-50/95 dark:from-amber-50/90 dark:via-rose-50/88 dark:to-orange-50/90 tbgm-permanent-black ring-1 ring-amber-300/70 shadow-sm'
                    : isSurprise
                      ? 'border-indigo-400/90 bg-gradient-to-br from-sky-50/95 via-indigo-50/92 to-purple-100/92 dark:from-sky-50/90 dark:via-indigo-50/88 dark:to-purple-100/90 tbgm-permanent-black ring-1 ring-purple-300/70 shadow-sm'
                      : q.isNew && !q.claimed
                        ? 'bg-white/75 dark:bg-black/20 border-rose-400/80 ring-1 ring-rose-300/60 dark:ring-rose-700/50'
                        : 'bg-white/75 dark:bg-black/20 border-[var(--tbgm-border)]'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  {isSpecial && (
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white shadow-xs ${
                          isHoliday
                            ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                            : 'bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500'
                        }`}
                      >
                        {isHoliday ? '🎊 Ngày Lễ · Quà Đặc Biệt' : '🪄 Bất Ngờ · Hiếm (1h)'}
                      </span>
                      {q.specialEventName && (
                        <span className="text-[10px] font-bold text-indigo-900/80 truncate">
                          {q.specialEventName}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold leading-snug">{q.title}</div>
                    {q.isNew && !q.claimed && (
                      <span className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-bold leading-none shrink-0">
                        Mới
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                    Tiến độ: {q.progress}/{q.target}
                  </div>
                  <div className="text-[11px] font-mono-num flex items-center gap-3 flex-wrap">
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--tbgm-text)]">
                      <KonpeitoIcon size="xs" tier="A" />
                      <span>+{dreamTotal} Dream</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--tbgm-text)]">
                      <CandyIcon size="xs" />
                      <span>+{candyTotal} Candy</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[var(--tbgm-text)]">
                      <StarIcon size="xs" />
                      <span>+{starTotal} Star</span>
                    </span>
                    {isSpecial && (
                      <span className="inline-flex items-center gap-1 font-bold text-indigo-700">
                        +{q.rewardExp} EXP
                      </span>
                    )}
                  </div>
                  {q.specialBonusItem && (
                    <div className="pt-0.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/90 border border-amber-300/90 text-[10px] font-extrabold text-amber-950">
                        <span>{q.specialBonusItem.emoji}</span>
                        <span>+1 {q.specialBonusItem.name}</span>
                        <span className="opacity-75">({q.specialBonusItem.rarity})</span>
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-end gap-2 flex-wrap">
                  {q.claimed ? (
                    <span className="text-xs font-bold tbgm-permanent-black inline-flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Đã nhận
                    </span>
                  ) : done ? (
                    <button
                      type="button"
                      onClick={() => claimDailyQuest(q.id)}
                      className="px-3 py-1.5 rounded-full text-xs font-bold bakery-btn-primary shrink-0 cursor-pointer"
                    >
                      Nhận quà
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => suggestNewDailyQuest(q.id)}
                        className="px-2.5 py-1.5 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 hover:border-rose-400 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                        title="Random một nhiệm vụ khác từ cơ sở dữ liệu"
                      >
                        <RefreshCw className="w-3 h-3 text-[var(--tbgm-primary)]" />
                        <span>Gợi ý nhiệm vụ mới</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (q.isNew) markDailyQuestsSeen(q.id);
                          setActiveEntertainmentLocation(q.locationId);
                        }}
                        className="px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] hover:border-rose-400 shrink-0 cursor-pointer"
                      >
                        Đi làm
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ALL LOCATIONS GROUPED BY DISTRICT (WITH DEDICATED NHẬT KÝ KẸO NGỌT FOLDER RIGHT ABOVE XỨ SỞ KẸO QUE) */}
      <div className="space-y-8">
        {groupedByDistrict.map(([district, locations]) => {
          const isSweetDiaryFolder = district === SWEET_DIARY_DISTRICT;
          return (
            <section
              key={district}
              className={
                isSweetDiaryFolder
                  ? 'bakery-card rounded-3xl p-5 sm:p-6 space-y-4 border-2 border-purple-300/90 dark:border-purple-800/80 bg-gradient-to-br from-purple-50/90 via-rose-50/85 to-amber-50/75 dark:from-purple-950/45 dark:via-rose-950/35 dark:to-slate-900/65 shadow-sm'
                  : 'space-y-3.5'
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[var(--tbgm-primary)]" />
                  <span>{district}</span>
                </h2>
                {isSweetDiaryFolder && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-[11px] font-extrabold tbgm-permanent-black shadow-2xs">
                    <Lock className="w-3.5 h-3.5 text-purple-700" />
                    <span>THƯ MỤC TÍNH NĂNG RIÊNG · CHỈ MÌNH CHỦ TIỆM THẤY</span>
                  </span>
                )}
              </div>

              <div
                className={
                  isSweetDiaryFolder
                    ? 'grid grid-cols-1 gap-4'
                    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                }
              >
                {locations.map((loc) => {
                  const isCandyLand =
                    district === SWEET_CORNER_DISTRICT || district === SWEET_DIARY_DISTRICT;

                  if (isSweetDiaryFolder) {
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => setActiveEntertainmentLocation(loc.id)}
                        className="tbgm-sweet-dust-card bakery-card rounded-3xl p-5 sm:p-6 text-left hover:-translate-y-1 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-5 border-2 border-purple-300/90 dark:border-purple-700/80"
                      >
                        <SweetFairyDust />
                        <div className="relative z-10 flex items-start sm:items-center gap-4 min-w-0">
                          <div
                            className="w-16 h-16 rounded-3xl flex items-center justify-center text-3xl shrink-0 border-2 border-white shadow-md"
                            style={{ backgroundColor: loc.accentColor }}
                          >
                            {loc.emoji}
                          </div>
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-0.5 rounded-full bg-purple-100 border border-purple-300 text-[10px] font-extrabold tbgm-permanent-black">
                                📖 SỔ TAY PHÉP THUẬT 3D
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-[10px] font-extrabold tbgm-permanent-black">
                                💜 KỶ NIỆM &amp; LỜI THOẠI CHATBOT
                              </span>
                            </div>
                            <h3 className="font-display font-bold text-lg sm:text-xl">
                              {loc.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] leading-relaxed max-w-2xl">
                              {loc.tagline}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              {loc.activities.map((act) => (
                                <span
                                  key={act}
                                  className="px-2.5 py-1 rounded-xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] text-[11px] font-bold"
                                >
                                  ✦ {act}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="relative z-10 flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[var(--tbgm-border)]">
                          <div className="flex flex-col items-start md:items-end gap-0.5 text-[11px] font-mono-num font-bold tbgm-permanent-black">
                            <span className="inline-flex items-center gap-1">
                              <span>+350~500 Dream</span>
                              <KonpeitoIcon size="xs" />
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span>+150~200 Candy</span>
                              <CandyIcon size="xs" />
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span>+150~200 Star</span>
                              <StarIcon size="xs" />
                            </span>
                          </div>
                          <span className="h-10 px-5 rounded-full bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap">
                            <span>Mở Sổ Nhật Ký Kẹo Ngọt</span>
                            <ChevronRight className="w-4 h-4" />
                          </span>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => setActiveEntertainmentLocation(loc.id)}
                      className={`bakery-card rounded-3xl p-5 text-left hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                        isCandyLand ? 'tbgm-sweet-dust-card' : ''
                      }`}
                    >
                      {isCandyLand && <SweetFairyDust />}
                      <div className="relative z-10">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                            style={{ backgroundColor: loc.accentColor }}
                          >
                            {loc.emoji}
                          </div>
                          <div className="flex flex-col items-end gap-0.5 text-[11px] font-mono-num font-bold shrink-0 tbgm-permanent-black">
                            {loc.mode === 'avatar-frames' ? (
                              <>
                                <span className="inline-flex items-center gap-1">
                                  <span>Từ 1.500+ Dream</span>
                                  <KonpeitoIcon size="xs" />
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span>Từ 1.500+ Candy</span>
                                  <CandyIcon size="xs" />
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span>Từ 1.500+ Star</span>
                                  <StarIcon size="xs" />
                                </span>
                              </>
                            ) : loc.mode === 'magic-item-shop' ? (
                              <>
                                <span className="inline-flex items-center gap-1">
                                  <span>Từ 2.500+ Dream</span>
                                  <KonpeitoIcon size="xs" />
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span>Từ 2.500+ Candy</span>
                                  <CandyIcon size="xs" />
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span>Từ 2.500+ Star</span>
                                  <StarIcon size="xs" />
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="inline-flex items-center gap-1">
                                  <span>+350~500 Dream</span>
                                  <KonpeitoIcon size="xs" />
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span>+150~200 Candy</span>
                                  <CandyIcon size="xs" />
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span>+150~200 Star</span>
                                  <StarIcon size="xs" />
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <h3 className="font-display font-bold text-base mt-3">{loc.name}</h3>
                        <p className="text-xs text-[var(--tbgm-muted)] mt-1 leading-relaxed">
                          {loc.tagline}
                        </p>
                      </div>

                      <div className="relative z-10 pt-2.5 border-t border-[var(--tbgm-border)] text-[11px] font-semibold text-[var(--tbgm-muted)] truncate">
                        Thưởng:{' '}
                        {loc.mode === 'magic-item-shop'
                          ? loc.rewards.join(', ')
                          : loc.rewards.slice(0, 3).join(' · ')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* KHO 16 Ý TƯỞNG & ĐỀ XUẤT KỲ ÁN KINH DỊ / TRINH THÁM (16 KHUNG RIÊNG) */}
      {/* ==================================================================== */}
      <section className="space-y-4">
        <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-rose-300 bg-rose-50/95 tbgm-permanent-black text-black flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-200 border border-rose-400 text-xs font-extrabold tbgm-permanent-black text-black">
              <span>🕯️ HORROR IDEAS · 16 Ô KHUNG Ý TƯỞNG KỲ ÁN RIÊNG LẺ</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl tbgm-permanent-black text-black">
              🩸 Bộ Sưu Tập 16 Ý Tưởng &amp; Cốt Truyện Kinh Dị / Trinh Thám Rùng Rợn
            </h2>
            <p className="text-xs sm:text-sm font-semibold tbgm-permanent-black text-black leading-relaxed max-w-3xl">
              Mỗi ý tưởng kỳ án nằm trong một ô khung riêng biệt với chữ màu đen sắc nét. Anh có thể bấm chọn bất kỳ ô khung nào để chuyển thẳng vào <strong>Góc Kinh Dị / Trinh Thám</strong> dựng hồ sơ vụ án AI hoặc đưa vào <strong>Nhật Ký Chủ Tiệm</strong> để AI chắp bút văn phong Gothic hoa mỹ.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveEntertainmentLocation('goc-kinh-di-trinh-tham')}
            className="h-11 px-5 rounded-full bg-rose-300 hover:bg-rose-400 border-2 border-rose-500 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 tbgm-permanent-black text-black shadow-xs"
          >
            <span>🕯️ Vào Góc Kinh Dị / Trinh Thám</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {HORROR_DETECTIVE_IDEAS.map((idea) => (
            <div
              key={idea.id}
              className="bakery-card rounded-3xl p-5 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black flex flex-col justify-between gap-3.5 shadow-sm hover:-translate-y-0.5 transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-rose-100 border-2 border-rose-300 flex items-center justify-center text-2xl shrink-0">
                    {idea.icon}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-purple-100 border border-purple-300 text-[10px] font-extrabold text-right tbgm-permanent-black text-black">
                    {idea.atmosphereTag}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base leading-snug tbgm-permanent-black text-black">
                  {idea.title}
                </h3>

                <div className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-amber-100/90 border border-amber-300 tbgm-permanent-black text-black">
                  📍 Hiện trường: {idea.setting}
                </div>

                <p className="text-xs font-semibold leading-relaxed tbgm-permanent-black text-black">
                  {idea.prompt}
                </p>

                <div className="p-2.5 rounded-2xl bg-rose-50/95 border border-rose-300 text-[11px] font-bold leading-relaxed tbgm-permanent-black text-black">
                  🔍 <strong>Manh mối mấu chốt:</strong> {idea.clueHook}
                </div>
              </div>

              <div className="pt-2 border-t border-rose-200 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      window.localStorage.setItem(
                        'tbgm_selected_horror_idea_prompt',
                        JSON.stringify({
                          title: idea.title,
                          prompt: idea.prompt,
                          clueHook: idea.clueHook,
                        })
                      );
                    } catch {
                      // Ignore storage errors
                    }
                    bakeryAudio.playChime(523.25);
                    pushToast(
                      `🕯️ Đã nạp ý tưởng "${idea.title}" vào Góc Kinh Dị / Trinh Thám!`,
                      'sparkle'
                    );
                    setActiveEntertainmentLocation('goc-kinh-di-trinh-tham');
                  }}
                  className="w-full h-9 px-3 rounded-full bg-rose-200 hover:bg-rose-300 border-2 border-rose-400 text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black inline-flex items-center justify-center gap-1.5"
                >
                  <span>🕯️ Điều Tra Kỳ Án Này</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const fullText = `${idea.title}\nBối cảnh: ${idea.setting}\nCốt truyện: ${idea.prompt}\nManh mối: ${idea.clueHook}`;
                    void navigator.clipboard?.writeText(fullText);
                    pushToast(
                      `📖 Đã sao chép cốt truyện "${idea.title}" để anh dán vào Nhật Ký hoặc AI!`,
                      'sparkle'
                    );
                  }}
                  className="w-full h-8 px-3 rounded-full bg-white hover:bg-rose-50 border border-rose-300 text-[11px] font-extrabold cursor-pointer tbgm-permanent-black text-black inline-flex items-center justify-center gap-1"
                >
                  <span>📋 Sao Chép Cốt Truyện Kinh Dị</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MONTHLY CHECK-IN MODAL */}
      {showCheckIn && (
        <Suspense fallback={null}>
          <MonthlyCheckInModal open={showCheckIn} onClose={() => setShowCheckIn(false)} />
        </Suspense>
      )}

      {/* INVENTORY & BADGES MODAL */}
      {showBag && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          onClick={() => setShowBag(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[84vh] overflow-y-auto rounded-3xl bakery-card p-6 border-2 border-rose-200 dark:border-rose-800 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--tbgm-border)]">
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <Backpack className="w-5 h-5 text-[var(--tbgm-primary)]" />
                Túi Vật Phẩm & Huy Hiệu
              </h2>
              <button type="button" onClick={() => setShowBag(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <div className="text-xs font-bold text-[var(--tbgm-muted)] mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" /> Huy hiệu đã mở khóa ({entertainment.badges.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {entertainment.badges.map((b) => (
                  <span
                    key={b}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="text-xs font-bold text-[var(--tbgm-muted)]">
                  Vật phẩm trong túi ({entertainment.inventory.length})
                </div>
                {unopenedGiftBoxCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-[var(--tbgm-primary)] text-[11px] font-bold">
                    🎁 Có {unopenedGiftBoxCount} hộp quà mở nhận thưởng ngay!
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {entertainment.inventory.map((it) => {
                  const openable = it.quantity > 0 && isOpenableGiftBox(it);
                  if (openable) {
                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => setBagGiftBoxId(it.id)}
                        className="p-3 rounded-2xl border-2 border-rose-300 dark:border-rose-700 bg-gradient-to-br from-rose-50/90 to-amber-50/80 dark:from-rose-950/40 dark:to-amber-950/30 hover:border-[var(--tbgm-primary)] transition-all flex items-center gap-3 text-left cursor-pointer shadow-xs"
                      >
                        <span className="text-2xl shrink-0">{it.emoji}</span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold truncate flex items-center gap-1.5">
                            <span className="truncate">{it.name}</span>
                            <span className="px-1.5 py-0.5 rounded-full bg-[var(--tbgm-primary)] text-white text-[10px] font-mono-num leading-none shrink-0">
                              ×{it.quantity}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                            {it.rarity} · Bấm để mở xem &amp; nhận quà ngẫu nhiên
                          </div>
                          <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--tbgm-primary)] text-white text-[10px] font-bold">
                            <Sparkles className="w-3 h-3" />
                            <span>Mở Xem &amp; Nhận Quà 🎁</span>
                          </div>
                        </div>
                      </button>
                    );
                  }
                  const milkTeaDrink = MILK_TEA_DRINKS_BY_ID.get(it.id);
                  const customMilkTea = (entertainment.customMilkTeas || []).find(
                    (c) => c.id === it.id
                  );
                  const magicItem = MAGIC_ITEMS_BY_ID.get(it.id);
                  const customImgSrc =
                    milkTeaDrink?.image ||
                    (customMilkTea
                      ? customMilkTeaToDataUrl(customMilkTea.design, `bag-${customMilkTea.id}`)
                      : null) ||
                    magicItem?.image ||
                    null;
                  const customImgAlt =
                    milkTeaDrink?.name || customMilkTea?.name || magicItem?.name || it.name;
                  return (
                    <div
                      key={it.id}
                      className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 flex items-center gap-3"
                    >
                      {customImgSrc ? (
                        <img
                          src={customImgSrc}
                          alt={customImgAlt}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-contain shrink-0 drop-shadow-xs"
                        />
                      ) : (
                        <span className="text-2xl">{it.emoji}</span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">
                          {it.name} ×{it.quantity}
                        </div>
                        <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                          {it.rarity} · {it.description}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {bagGiftBoxId !== null && (
        <Suspense fallback={null}>
          <GiftBoxModal
            open={bagGiftBoxId !== null}
            onClose={() => setBagGiftBoxId(null)}
            initialBoxId={bagGiftBoxId}
          />
        </Suspense>
      )}

      {/* OWNER-ONLY QUICK BUFF MODAL WHEN CLICKING ANY RANK TILE */}
      {isAdmin && buffTarget && (() => {
        const isDream = buffTarget.kind === 'dream';
        const isCandy = buffTarget.kind === 'candy';
        const displayInfo = isDream
          ? getDreamTierDisplayInfo(buffTarget.tier, entertainment)
          : isCandy
            ? getCandyTierDisplayInfo(buffTarget.tier, entertainment)
            : getStarTierDisplayInfo(buffTarget.tier, entertainment);
        const currentBalance = isDream
          ? getDreamTierBalance(buffTarget.tier, entertainment)
          : isCandy
            ? getCandyTierBalance(buffTarget.tier, entertainment)
            : getStarTierBalance(buffTarget.tier, entertainment);
        const currencyLabel = isDream ? 'Dream' : isCandy ? 'Candy' : 'Star';

        const tierList = isDream ? DREAM_TIERS : isCandy ? CANDY_TIERS : STAR_TIERS;
        const curIdx = tierList.indexOf(buffTarget.tier as never);
        const goStep = (delta: number) => {
          const nextIdx = curIdx + delta;
          if (nextIdx < 0 || nextIdx >= tierList.length) return;
          if (isDream) {
            handleSelectRankTile({ kind: 'dream', tier: DREAM_TIERS[nextIdx] });
          } else if (isCandy) {
            handleSelectRankTile({ kind: 'candy', tier: CANDY_TIERS[nextIdx] });
          } else {
            handleSelectRankTile({ kind: 'star', tier: STAR_TIERS[nextIdx] });
          }
        };

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
            onClick={() => setBuffTarget(null)}
          >
            <div
              className="w-full max-w-md rounded-3xl bakery-card p-5 border-2 space-y-4 shadow-2xl"
              style={{ borderColor: displayInfo.hex }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-14 h-14 rounded-2xl border-2 bg-white/90 dark:bg-zinc-900/90 flex items-center justify-center p-1.5 shrink-0"
                    style={{ borderColor: displayInfo.hex }}
                  >
                    {isDream ? (
                      <KonpeitoIcon size="xl" tier={buffTarget.tier} />
                    ) : isCandy ? (
                      <CandyIcon size="xl" tier={buffTarget.tier} />
                    ) : (
                      <StarIcon size="xl" tier={buffTarget.tier} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 tbgm-permanent-black dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700">
                        <Crown className="w-3 h-3" /> Add Buff {currencyLabel}
                      </span>
                      <span
                        className="text-[11px] font-black px-2 py-0.5 rounded-full border"
                        style={{
                          borderColor: displayInfo.hex,
                          color: displayInfo.hex,
                          backgroundColor: `${displayInfo.hex}18`,
                        }}
                      >
                        Rank {buffTarget.tier}
                      </span>
                    </div>
                    <h3
                      className="font-display font-bold text-sm sm:text-base truncate mt-1"
                      style={{ color: displayInfo.hex }}
                    >
                      {displayInfo.displayName}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBuffTarget(null)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                  aria-label="Đóng bảng buff tiền"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Live Current Balance + Prev/Next Rank Switcher */}
              <div className="p-3.5 rounded-2xl bg-rose-50/80 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => goStep(-1)}
                  disabled={curIdx <= 0}
                  className="w-9 h-9 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-zinc-900 flex items-center justify-center disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed shrink-0"
                  title="Rank trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-center min-w-0">
                  <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                    Số dư hiện tại (Rank {buffTarget.tier})
                  </div>
                  <div
                    className="font-mono-num font-black text-2xl truncate"
                    style={{ color: displayInfo.hex }}
                  >
                    {currentBalance.toLocaleString('vi-VN')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => goStep(1)}
                  disabled={curIdx >= tierList.length - 1}
                  className="w-9 h-9 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-zinc-900 flex items-center justify-center disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed shrink-0"
                  title="Rank tiếp theo"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Horizontal Rank Jumper */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {tierList.map((t) => {
                  const active = t === buffTarget.tier;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        if (isDream) handleSelectRankTile({ kind: 'dream', tier: t as KonpeitoTier });
                        else if (isCandy) handleSelectRankTile({ kind: 'candy', tier: t as CandyTier });
                        else handleSelectRankTile({ kind: 'star', tier: t as StarTier });
                      }}
                      className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bakery-btn-primary border-transparent shadow-xs'
                          : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>

              {/* Fast 1-Tap Preset Buff Buttons */}
              <div className="grid grid-cols-3 gap-2">
                {QUICK_BUFF_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleOwnerQuickBuff(buffTarget, preset)}
                    className="h-10 px-2 rounded-xl text-xs font-mono-num font-bold bg-white/90 dark:bg-zinc-900 border hover:border-amber-400 active:scale-[0.97] inline-flex items-center justify-center gap-1 cursor-pointer transition-all"
                    style={{ borderColor: displayInfo.hex, color: displayInfo.hex }}
                  >
                    <span>+{preset.toLocaleString('vi-VN')}</span>
                  </button>
                ))}
              </div>

              {/* Custom Amount Input + Add Buff */}
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={999999999}
                  value={buffAmountDraft}
                  onChange={(e) => setBuffAmountDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleOwnerQuickBuff(buffTarget, Number(buffAmountDraft));
                    }
                  }}
                  placeholder="Nhập số tiền..."
                  aria-label="Số tiền cần buff"
                  className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/40 text-sm font-mono-num font-bold"
                />
                <button
                  type="button"
                  onClick={() => handleOwnerQuickBuff(buffTarget, Number(buffAmountDraft))}
                  className="h-10 px-4 rounded-xl text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Buff</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {showLeaderboard && (
        <Suspense fallback={null}>
          <LeaderboardModal
            onClose={() => setShowLeaderboard(false)}
            onOpenAvatarShop={() => {
              setShopsInitialTab('shop-avatar-frame');
              setShowShops(true);
            }}
          />
        </Suspense>
      )}
      {showLevelRoadmap && (
        <Suspense fallback={null}>
          <LevelRoadmapModal open={showLevelRoadmap} onClose={() => setShowLevelRoadmap(false)} />
        </Suspense>
      )}
    </div>
  );
};
