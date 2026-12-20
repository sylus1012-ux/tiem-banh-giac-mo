import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Gift,
  Search,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  CANDY_TIERS,
  CandyIcon,
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
  DREAM_TIERS,
  getCandyTierBalance,
  getDreamTierBalance,
  getStarTierBalance,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
  KonpeitoIcon,
  STAR_TIERS,
  StarIcon,
} from '../../components/KonpeitoIcon';
import {
  pickRandomSweetBoxes,
  rollSweetGiftBoxReward,
  SWEET_GIFT_BOXES_54,
  SWEET_GIFT_THEMES,
  type RolledSweetBoxReward,
  type SweetGiftBoxSpec,
  type SweetGiftThemeId,
} from '../../data/sweetGiftBoxes50Data';
import { getLocalDateKey } from '../../data/entertainmentData';
import type {
  CandyTier,
  EntertainmentState,
  InventoryItem,
  KonpeitoTier,
  StarTier,
} from '../../types';
import { triggerCandyFireworksConfetti } from '../../utils/confetti';
import { bakeryAudio } from '../../utils/helpers';

const SWEET_54_STORAGE_KEY = 'tbgm_sweet_54_giftboxes_v1';
const DAILY_FREE_SWEET_BOX_LIMIT = 5;
const SINGLE_BOX_COST = 80;
const FIVE_BOX_COST = 360;

type PayCurrency = 'dream' | 'candy' | 'star';

interface Sweet54ProgressState {
  openedCountsById: Record<string, number>;
  totalOpened: number;
  dailyFreeDate: string;
  dailyFreeUsed: number;
  recentHistory: Array<{
    id: string;
    boxId: string;
    boxName: string;
    boxEmoji: string;
    rarity: InventoryItem['rarity'];
    rewardItemName: string;
    rewardItemEmoji: string;
    openedAt: number;
  }>;
}

function readSweet54Progress(): Sweet54ProgressState {
  const today = getLocalDateKey(new Date());
  try {
    const raw = window.localStorage.getItem(SWEET_54_STORAGE_KEY);
    if (!raw) {
      return {
        openedCountsById: {},
        totalOpened: 0,
        dailyFreeDate: today,
        dailyFreeUsed: 0,
        recentHistory: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<Sweet54ProgressState>;
    const isSameDay = parsed.dailyFreeDate === today;
    return {
      openedCountsById:
        parsed.openedCountsById && typeof parsed.openedCountsById === 'object'
          ? parsed.openedCountsById
          : {},
      totalOpened: typeof parsed.totalOpened === 'number' ? parsed.totalOpened : 0,
      dailyFreeDate: today,
      dailyFreeUsed:
        isSameDay && typeof parsed.dailyFreeUsed === 'number'
          ? Math.max(0, parsed.dailyFreeUsed)
          : 0,
      recentHistory: Array.isArray(parsed.recentHistory)
        ? parsed.recentHistory.slice(0, 30)
        : [],
    };
  } catch {
    return {
      openedCountsById: {},
      totalOpened: 0,
      dailyFreeDate: today,
      dailyFreeUsed: 0,
      recentHistory: [],
    };
  }
}

function writeSweet54Progress(next: Sweet54ProgressState): void {
  try {
    window.localStorage.setItem(
      SWEET_54_STORAGE_KEY,
      JSON.stringify({
        ...next,
        recentHistory: next.recentHistory.slice(0, 30),
      })
    );
  } catch {
    // Ignore storage errors
  }
}

const RARITY_TEXT_COLOR: Record<InventoryItem['rarity'], string> = {
  Thường: 'text-rose-700 dark:text-rose-300',
  Hiếm: 'text-sky-700 dark:text-sky-300',
  'Sử Thi': 'text-fuchsia-700 dark:text-fuchsia-300',
  'Huyền Thoại': 'text-amber-700 dark:text-amber-300',
};

/** Custom SVG adorable pastel gift box illustration */
export const SweetBoxSvgArtwork: React.FC<{
  box: Pick<
    SweetGiftBoxSpec,
    'boxTopColor' | 'boxBodyColor' | 'ribbonColor' | 'glowHex' | 'emoji' | 'charmEmoji'
  >;
  shaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({ box, shaking = false, size = 'md' }) => {
  const px = size === 'lg' ? 112 : size === 'sm' ? 62 : 82;
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-200 ${
        shaking ? 'animate-tbgm-lucky-box-wobble scale-105' : ''
      }`}
      style={{ width: px, height: px }}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        style={{ filter: `drop-shadow(0 8px 16px ${box.glowHex})` }}
      >
        {/* Box Base */}
        <rect
          x="16"
          y="40"
          width="64"
          height="42"
          rx="10"
          fill={box.boxBodyColor.trim()}
          stroke={box.ribbonColor}
          strokeWidth="2.5"
        />
        {/* Box Lid */}
        <rect
          x="11"
          y="28"
          width="74"
          height="16"
          rx="7"
          fill={box.boxTopColor}
          stroke={box.ribbonColor}
          strokeWidth="2.5"
        />
        {/* Ribbon Vertical */}
        <rect x="42" y="28" width="12" height="54" rx="2" fill={box.ribbonColor} />
        {/* Ribbon Horizontal */}
        <rect
          x="16"
          y="55"
          width="64"
          height="8"
          fill={box.ribbonColor}
          opacity="0.28"
        />
        {/* Bow Loops */}
        <path
          d="M48 28C40 16 26 15 24 23C22 29 37 31 48 28Z"
          fill={box.ribbonColor}
        />
        <path
          d="M48 28C56 16 70 15 72 23C74 29 59 31 48 28Z"
          fill={box.ribbonColor}
        />
        <circle
          cx="48"
          cy="28"
          r="5.5"
          fill="#fef08a"
          stroke={box.ribbonColor}
          strokeWidth="2"
        />
      </svg>
      <span
        className={`absolute bottom-1.5 right-1.5 rounded-full bg-white/95 dark:bg-slate-900/95 border border-rose-200 dark:border-slate-700 shadow-xs flex items-center justify-center ${
          size === 'lg' ? 'w-9 h-9 text-xl' : size === 'sm' ? 'w-6 h-6 text-xs' : 'w-7 h-7 text-sm'
        }`}
      >
        {box.emoji}
      </span>
    </div>
  );
};

function deductCurrencyAcrossTiers(
  prev: EntertainmentState,
  cost: number,
  currency: PayCurrency
): EntertainmentState {
  if (cost <= 0) return prev;
  let remaining = cost;
  if (currency === 'dream') {
    const nextDream = DREAM_TIERS.reduce(
      (acc, t) => {
        acc[t] = getDreamTierBalance(t, prev);
        return acc;
      },
      { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
    );
    for (const tier of DREAM_TIERS) {
      if (remaining <= 0) break;
      const avail = nextDream[tier] || 0;
      if (avail > 0) {
        const take = Math.min(avail, remaining);
        nextDream[tier] = avail - take;
        remaining -= take;
      }
    }
    return {
      ...prev,
      coins: nextDream.A,
      konpeitoS: nextDream.S,
      konpeitoSPlus: nextDream['S+'],
      dreamBalances: nextDream,
    };
  }

  if (currency === 'candy') {
    const nextCandy = CANDY_TIERS.reduce(
      (acc, t) => {
        acc[t] = getCandyTierBalance(t, prev);
        return acc;
      },
      { ...DEFAULT_CANDY_BALANCES } as Record<CandyTier, number>
    );
    for (const tier of CANDY_TIERS) {
      if (remaining <= 0) break;
      const avail = nextCandy[tier] || 0;
      if (avail > 0) {
        const take = Math.min(avail, remaining);
        nextCandy[tier] = avail - take;
        remaining -= take;
      }
    }
    return {
      ...prev,
      secondaryHeartCoins: nextCandy.F,
      candyBalances: nextCandy,
    };
  }

  const nextStar = STAR_TIERS.reduce(
    (acc, t) => {
      acc[t] = getStarTierBalance(t, prev);
      return acc;
    },
    { ...DEFAULT_STAR_BALANCES } as Record<StarTier, number>
  );
  for (const tier of STAR_TIERS) {
    if (remaining <= 0) break;
    const avail = nextStar[tier] || 0;
    if (avail > 0) {
      const take = Math.min(avail, remaining);
      nextStar[tier] = avail - take;
      remaining -= take;
    }
  }
  return {
    ...prev,
    starBalances: nextStar,
  };
}

function applyRewardsToEntertainment(
  prev: EntertainmentState,
  rewards: RolledSweetBoxReward[],
  cost: number,
  currency: PayCurrency
): EntertainmentState {
  const afterCost = deductCurrencyAcrossTiers(prev, cost, currency);
  const nextDream = DREAM_TIERS.reduce(
    (acc, t) => {
      acc[t] = getDreamTierBalance(t, afterCost);
      return acc;
    },
    { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
  );
  const nextCandy = CANDY_TIERS.reduce(
    (acc, t) => {
      acc[t] = getCandyTierBalance(t, afterCost);
      return acc;
    },
    { ...DEFAULT_CANDY_BALANCES } as Record<CandyTier, number>
  );
  const nextStar = STAR_TIERS.reduce(
    (acc, t) => {
      acc[t] = getStarTierBalance(t, afterCost);
      return acc;
    },
    { ...DEFAULT_STAR_BALANCES } as Record<StarTier, number>
  );

  let addDream = 0;
  let addCandy = 0;
  let addStar = 0;
  let addExp = 0;
  const nextInventory = [...afterCost.inventory];

  rewards.forEach((r) => {
    addDream += r.dreamGain;
    addCandy += r.candyGain;
    addStar += r.starGain;
    addExp += r.expGain;

    const itemId = `sweet54-${r.box.id}`;
    const existingIdx = nextInventory.findIndex((it) => it.id === itemId);
    if (existingIdx >= 0) {
      nextInventory[existingIdx] = {
        ...nextInventory[existingIdx],
        quantity: nextInventory[existingIdx].quantity + 1,
      };
    } else {
      nextInventory.push({
        id: itemId,
        name: r.box.rewardItemName,
        emoji: r.box.rewardItemEmoji,
        category: r.box.rewardItemCategory,
        rarity: r.box.rarity,
        quantity: 1,
        description: `${r.box.rewardItemDescription} (Mở từ ${r.box.name})`,
      });
    }
  });

  nextDream.A = (nextDream.A || 0) + addDream;
  nextCandy.F = (nextCandy.F || 0) + addCandy;
  nextStar.F = (nextStar.F || 0) + addStar;

  return {
    ...afterCost,
    coins: nextDream.A,
    dreamBalances: nextDream,
    secondaryHeartCoins: nextCandy.F,
    candyBalances: nextCandy,
    starBalances: nextStar,
    exp: afterCost.exp + addExp,
    inventory: nextInventory,
  };
}

/** Compact interactive featured banner inside main Góc Giải Trí Hub */
export const SweetGiftBoxes50BannerCard: React.FC<{
  onOpenFullView: () => void;
}> = ({ onOpenFullView }) => {
  const { entertainment, updateEntertainment, pushToast } = useBakery();
  const [progress, setProgress] = useState<Sweet54ProgressState>(() => readSweet54Progress());
  const [quickResult, setQuickResult] = useState<RolledSweetBoxReward | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  const previewBoxes = useMemo(() => SWEET_GIFT_BOXES_54.slice(0, 6), []);
  const discoveredCount = Object.keys(progress.openedCountsById).length;
  const remainingFree = Math.max(0, DAILY_FREE_SWEET_BOX_LIMIT - progress.dailyFreeUsed);
  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);

  const handleQuickRandomOpen = () => {
    if (isOpening) return;
    const cost = remainingFree > 0 ? 0 : SINGLE_BOX_COST;
    if (cost > 0 && totalDream < cost) {
      pushToast(
        `Đã hết ${DAILY_FREE_SWEET_BOX_LIMIT} lượt miễn phí hôm nay. Cần ${SINGLE_BOX_COST} Dream hoặc mở Kho 54 Hộp để chọn Candy/Star nhé!`,
        'error'
      );
      return;
    }

    setIsOpening(true);
    window.setTimeout(() => {
      const openedSet = new Set(Object.keys(progress.openedCountsById));
      const [picked] = pickRandomSweetBoxes(1, openedSet);
      const reward = rollSweetGiftBoxReward(picked);

      updateEntertainment((prev) => applyRewardsToEntertainment(prev, [reward], cost, 'dream'));

      const nextProgress: Sweet54ProgressState = {
        ...progress,
        openedCountsById: {
          ...progress.openedCountsById,
          [picked.id]: (progress.openedCountsById[picked.id] || 0) + 1,
        },
        totalOpened: progress.totalOpened + 1,
        dailyFreeDate: getLocalDateKey(new Date()),
        dailyFreeUsed:
          remainingFree > 0 ? progress.dailyFreeUsed + 1 : progress.dailyFreeUsed,
        recentHistory: [
          {
            id: `s54-${Date.now().toString(36)}`,
            boxId: picked.id,
            boxName: picked.name,
            boxEmoji: picked.emoji,
            rarity: picked.rarity,
            rewardItemName: picked.rewardItemName,
            rewardItemEmoji: picked.rewardItemEmoji,
            openedAt: Date.now(),
          },
          ...progress.recentHistory,
        ].slice(0, 30),
      };
      setProgress(nextProgress);
      writeSweet54Progress(nextProgress);
      setQuickResult(reward);
      setIsOpening(false);

      const isEpicOrLegend = picked.rarity === 'Sử Thi' || picked.rarity === 'Huyền Thoại';
      bakeryAudio.playLuckyBoxRevealChime(isEpicOrLegend);
      triggerCandyFireworksConfetti();
      pushToast(
        `🎁 Mở được ${picked.name} (${picked.rarity}): +${reward.dreamGain} Dream & ${picked.rewardItemEmoji} ${picked.rewardItemName}!`,
        'sparkle'
      );
    }, 320);
  };

  return (
    <section
      aria-label="Hệ thống 54 hộp quà đáng yêu ngọt ngào random"
      className="rounded-3xl border border-pink-300/90 dark:border-pink-800/80 bg-gradient-to-br from-[#fff3f8] via-[#fdf6ff] to-[#f0f9ff] dark:from-slate-900/95 dark:via-fuchsia-950/45 dark:to-sky-950/45 p-5 sm:p-6 shadow-sm space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="text-[11px] font-bold tracking-wide text-pink-700 dark:text-pink-300">
            Kho Hộp Quà Đáng Yêu · <span className="tabular-nums">{discoveredCount}/54</span> mẫu đã mở ·{' '}
            <span className="tabular-nums">{remainingFree}/{DAILY_FREE_SWEET_BOX_LIMIT}</span> lượt miễn phí hôm nay
          </div>
          <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
            Hệ Thống 54 Hộp Quà Đáng Yêu Ngọt Ngào Random
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
            Bốc ngẫu nhiên hoặc tự chọn từ 54 chiếc hộp thắt nơ pastel (Bánh Ngọt, Giáng Sinh, Phép Thuật, Thú Bông, Trà Sữa &amp; Hoàng Gia) để nhận Dream, Candy, Star, EXP và kỷ vật vào Túi Đồ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={isOpening}
            onClick={handleQuickRandomOpen}
            className="h-11 px-5 rounded-xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-xs disabled:opacity-60"
          >
            <Shuffle className="w-4 h-4 shrink-0" />
            <span>{isOpening ? 'Đang mở quà...' : 'Bốc Ngẫu Nhiên 1 Hộp'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenFullView}
            className="h-11 px-4 rounded-xl border border-pink-300 dark:border-pink-700 bg-white/90 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 hover:border-pink-500 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Gift className="w-4 h-4 text-pink-600 dark:text-pink-400 shrink-0" />
            <span>Xem Toàn Bộ 54 Hộp</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* 6 Adorable Sample Gift Boxes Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {previewBoxes.map((box) => {
          const opened = (progress.openedCountsById[box.id] || 0) > 0;
          return (
            <button
              key={box.id}
              type="button"
              onClick={onOpenFullView}
              className="p-2.5 rounded-2xl border border-pink-200/90 dark:border-pink-900/70 bg-white/85 dark:bg-slate-900/75 hover:border-pink-400 transition-all text-center flex flex-col items-center gap-1 cursor-pointer"
            >
              <SweetBoxSvgArtwork box={box} size="sm" />
              <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100 line-clamp-1 w-full">
                {box.name.replace(/^Hộp\s+/i, '')}
              </div>
              <div className={`text-[10px] font-semibold ${RARITY_TEXT_COLOR[box.rarity]}`}>
                {box.rarity} {opened ? '· Đã mở' : ''}
              </div>
            </button>
          );
        })}
      </div>

      {/* Inline Instant Random Reveal Card */}
      {quickResult && (
        <div className="p-4 rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-white/95 dark:bg-slate-900/95 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <SweetBoxSvgArtwork box={quickResult.box} size="sm" />
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                Vừa mở: {quickResult.box.code} · {quickResult.box.rarity}
              </div>
              <div className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 truncate">
                {quickResult.box.name}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Nhận {quickResult.box.rewardItemEmoji} <strong>{quickResult.box.rewardItemName}</strong> · +{quickResult.dreamGain} Dream · +{quickResult.candyGain} Candy · +{quickResult.starGain} Star · +{quickResult.expGain} EXP
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenFullView}
            className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-pink-400 cursor-pointer whitespace-nowrap shrink-0"
          >
            Mở Thêm Trong Kho 54 Hộp
          </button>
        </div>
      )}
    </section>
  );
};

/** Full 54 Sweet Kawaii Random Gift Boxes Explorer & Multi-Draw View */
export const SweetGiftBoxes50View: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { entertainment, updateEntertainment, pushToast } = useBakery();
  const [progress, setProgress] = useState<Sweet54ProgressState>(() => readSweet54Progress());
  const [selectedTheme, setSelectedTheme] = useState<'all' | SweetGiftThemeId>('all');
  const [selectedRarity, setSelectedRarity] = useState<'all' | InventoryItem['rarity']>('all');
  const [searchText, setSearchText] = useState('');
  const [payCurrency, setPayCurrency] = useState<PayCurrency>('dream');
  const [openingState, setOpeningState] = useState<'idle' | 'shaking' | 'revealed'>('idle');
  const [spotlightBox, setSpotlightBox] = useState<SweetGiftBoxSpec>(SWEET_GIFT_BOXES_54[0]);
  const [latestResults, setLatestResults] = useState<RolledSweetBoxReward[]>([]);
  const timerRef = useRef<number | null>(null);

  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandy = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStar = useMemo(() => getTotalStarCount(entertainment), [entertainment]);
  const activeBalance =
    payCurrency === 'dream' ? totalDream : payCurrency === 'candy' ? totalCandy : totalStar;

  const remainingFreeToday = Math.max(0, DAILY_FREE_SWEET_BOX_LIMIT - progress.dailyFreeUsed);
  const discoveredCount = Object.keys(progress.openedCountsById).length;

  const filteredBoxes = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return SWEET_GIFT_BOXES_54.filter((box) => {
      if (selectedTheme !== 'all' && box.themeId !== selectedTheme) return false;
      if (selectedRarity !== 'all' && box.rarity !== selectedRarity) return false;
      if (
        q &&
        !box.name.toLowerCase().includes(q) &&
        !box.code.toLowerCase().includes(q) &&
        !box.rewardItemName.toLowerCase().includes(q) &&
        !box.themeName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedTheme, selectedRarity, searchText]);

  const executeBoxOpening = (boxesToOpen: SweetGiftBoxSpec[], countMode: 'single' | 'five') => {
    if (openingState === 'shaking') return;

    const freeToUse = countMode === 'single' ? (remainingFreeToday > 0 ? 1 : 0) : 0;
    const coinCost =
      freeToUse > 0 ? 0 : countMode === 'five' ? FIVE_BOX_COST : SINGLE_BOX_COST;

    if (coinCost > 0 && activeBalance < coinCost) {
      pushToast(
        `Cần ${coinCost.toLocaleString('vi-VN')} Xu để mở khi đã hết lượt miễn phí hôm nay nhé!`,
        'error'
      );
      return;
    }

    setSpotlightBox(boxesToOpen[0]);
    setOpeningState('shaking');
    bakeryAudio.playChime(880);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const rolled = boxesToOpen.map((b) => rollSweetGiftBoxReward(b));
      updateEntertainment((prev) => applyRewardsToEntertainment(prev, rolled, coinCost, payCurrency));

      const nextCounts = { ...progress.openedCountsById };
      const newHistoryEntries = rolled.map((r, idx) => {
        nextCounts[r.box.id] = (nextCounts[r.box.id] || 0) + 1;
        return {
          id: `s54-${Date.now().toString(36)}-${idx}`,
          boxId: r.box.id,
          boxName: r.box.name,
          boxEmoji: r.box.emoji,
          rarity: r.box.rarity,
          rewardItemName: r.box.rewardItemName,
          rewardItemEmoji: r.box.rewardItemEmoji,
          openedAt: Date.now(),
        };
      });

      const nextProgress: Sweet54ProgressState = {
        openedCountsById: nextCounts,
        totalOpened: progress.totalOpened + rolled.length,
        dailyFreeDate: getLocalDateKey(new Date()),
        dailyFreeUsed: progress.dailyFreeUsed + freeToUse,
        recentHistory: [...newHistoryEntries, ...progress.recentHistory].slice(0, 30),
      };
      setProgress(nextProgress);
      writeSweet54Progress(nextProgress);

      setLatestResults(rolled);
      setSpotlightBox(rolled[0].box);
      setOpeningState('revealed');

      const hasRare = rolled.some(
        (r) => r.box.rarity === 'Sử Thi' || r.box.rarity === 'Huyền Thoại'
      );
      bakeryAudio.playLuckyBoxRevealChime(hasRare);
      triggerCandyFireworksConfetti();

      const totalDreamWon = rolled.reduce((s, r) => s + r.dreamGain, 0);
      pushToast(
        rolled.length === 1
          ? `🎁 Đã mở ${rolled[0].box.name}: +${totalDreamWon} Dream & ${rolled[0].box.rewardItemEmoji} ${rolled[0].box.rewardItemName}!`
          : `🎉 Đã mở Combo 5 Hộp Quà Ngẫu Nhiên: +${totalDreamWon.toLocaleString('vi-VN')} Dream & 5 kỷ vật mới!`,
        'sparkle'
      );
    }, 420);
  };

  const handleDrawRandom = (count: 1 | 5) => {
    const openedSet = new Set(Object.keys(progress.openedCountsById));
    const chosen = pickRandomSweetBoxes(count, openedSet);
    executeBoxOpening(chosen, count === 5 ? 'five' : 'single');
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="h-11 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-slate-900/90 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer hover:border-pink-400"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay Lại Góc Giải Trí</span>
        </button>

        <div className="text-xs sm:text-sm font-semibold text-[var(--tbgm-muted)] tabular-nums">
          Bộ sưu tập: <strong className="text-[var(--tbgm-text)]">{discoveredCount}/54 hộp</strong> · Đã mở:{' '}
          <strong className="text-[var(--tbgm-text)]">{progress.totalOpened} lần</strong>
        </div>
      </div>

      {/* Main Randomizer Stage */}
      <section className="rounded-3xl border border-pink-300/90 dark:border-pink-800 bg-gradient-to-br from-[#fff3f8] via-[#fdf5ff] to-[#eef8ff] dark:from-slate-900/95 dark:via-fuchsia-950/45 dark:to-sky-950/45 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
          <div className="flex flex-col items-center justify-center p-5 rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-pink-200 dark:border-pink-800/80 min-w-[200px]">
            <SweetBoxSvgArtwork
              box={spotlightBox}
              shaking={openingState === 'shaking'}
              size="lg"
            />
            <div className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-100 text-center">
              {spotlightBox.name}
            </div>
            <div className={`text-[11px] font-semibold ${RARITY_TEXT_COLOR[spotlightBox.rarity]}`}>
              {spotlightBox.code} · {spotlightBox.rarity}
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-pink-700 dark:text-pink-300">
                54 Hộp Quà Đáng Yêu · Tự động random kỷ vật &amp; tiền thưởng
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-slate-100">
                Kho 54 Hộp Quà Ngọt Ngào Random
              </h1>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Mỗi ngày được tặng <strong>{DAILY_FREE_SWEET_BOX_LIMIT} lượt bốc ngẫu nhiên miễn phí</strong> (hiện còn{' '}
                <strong className="tabular-nums text-emerald-700 dark:text-emerald-300">
                  {remainingFreeToday}/{DAILY_FREE_SWEET_BOX_LIMIT} lượt
                </strong>
                ). Sau đó chỉ tốn {SINGLE_BOX_COST} Xu/hộp hoặc {FIVE_BOX_COST} Xu/Combo 5 hộp.
              </p>
            </div>

            {/* Currency Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Thanh toán bằng:
              </span>
              <button
                type="button"
                onClick={() => setPayCurrency('dream')}
                className={`h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer tabular-nums ${
                  payCurrency === 'dream'
                    ? 'bg-rose-600 text-white border-transparent'
                    : 'bg-white/90 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                <KonpeitoIcon size="xs" />
                <span>Dream ({totalDream.toLocaleString('vi-VN')})</span>
              </button>
              <button
                type="button"
                onClick={() => setPayCurrency('candy')}
                className={`h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer tabular-nums ${
                  payCurrency === 'candy'
                    ? 'bg-fuchsia-600 text-white border-transparent'
                    : 'bg-white/90 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                <CandyIcon size="xs" />
                <span>Candy ({totalCandy.toLocaleString('vi-VN')})</span>
              </button>
              <button
                type="button"
                onClick={() => setPayCurrency('star')}
                className={`h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer tabular-nums ${
                  payCurrency === 'star'
                    ? 'bg-amber-600 text-white border-transparent'
                    : 'bg-white/90 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                <StarIcon size="xs" />
                <span>Star ({totalStar.toLocaleString('vi-VN')})</span>
              </button>
            </div>

            {/* Primary Draw Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={openingState === 'shaking'}
                onClick={() => handleDrawRandom(1)}
                className="h-12 px-6 rounded-xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm whitespace-nowrap disabled:opacity-60"
              >
                <Shuffle className="w-4 h-4 shrink-0" />
                <span>
                  {openingState === 'shaking'
                    ? 'Đang mở hộp...'
                    : remainingFreeToday > 0
                      ? `Bốc Ngẫu Nhiên 1 Hộp (Miễn Phí · còn ${remainingFreeToday})`
                      : `Bốc Ngẫu Nhiên 1 Hộp (${SINGLE_BOX_COST} Xu)`}
                </span>
              </button>

              <button
                type="button"
                disabled={openingState === 'shaking'}
                onClick={() => handleDrawRandom(5)}
                className="h-12 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Bốc Combo 5 Hộp Random ({FIVE_BOX_COST} Xu)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Reward Reveal Panel */}
        {openingState === 'revealed' && latestResults.length > 0 && (
          <div className="p-4 sm:p-5 rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-white/95 dark:bg-slate-900/95 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-emerald-200/70 dark:border-emerald-800/70">
              <div className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                Quà Ngẫu Nhiên Vừa Mở ({latestResults.length} hộp)
              </div>
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Đã thêm vào Túi Đồ &amp; cộng Xu</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {latestResults.map((res, idx) => (
                <div
                  key={`${res.box.id}-${idx}`}
                  className="p-3.5 rounded-2xl border border-pink-200/80 dark:border-pink-900/70 bg-rose-50/60 dark:bg-slate-800/80 flex items-start gap-3"
                >
                  <SweetBoxSvgArtwork box={res.box} size="sm" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {res.box.code} · {res.box.themeName} ·{' '}
                      <span className={RARITY_TEXT_COLOR[res.box.rarity]}>{res.box.rarity}</span>
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {res.box.rewardItemEmoji} {res.box.rewardItemName}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      “{res.sweetWishMessage}”
                    </p>
                    <div className="text-[11px] font-mono-num font-bold text-slate-800 dark:text-slate-200 pt-0.5">
                      +{res.dreamGain} Dream · +{res.candyGain} Candy · +{res.starGain} Star · +{res.expGain} EXP
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Filter & Search Bar for All 54 Gift Boxes */}
      <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl">
              Toàn Bộ 54 Mẫu Hộp Quà Đáng Yêu Ngọt Ngào
            </h2>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Bấm “Mở Hộp Này” trên bất kỳ hộp nào để mở ngay hộp đó hoặc lọc theo chủ đề bên dưới.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tìm tên hộp quà hoặc vật phẩm..."
              aria-label="Tìm kiếm trong 54 hộp quà"
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-slate-900/80 text-xs sm:text-sm focus:outline-none focus:border-pink-400"
            />
          </div>
        </div>

        {/* Theme Segmented Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTheme('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors border ${
              selectedTheme === 'all'
                ? 'bakery-btn-primary border-transparent'
                : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-slate-900/60 hover:border-pink-400'
            }`}
          >
            Tất cả (54)
          </button>
          {SWEET_GIFT_THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => setSelectedTheme(theme.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors border whitespace-nowrap ${
                selectedTheme === theme.id
                  ? 'bakery-btn-primary border-transparent'
                  : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-slate-900/60 hover:border-pink-400'
              }`}
            >
              {theme.emoji} {theme.label} (9)
            </button>
          ))}
        </div>

        {/* Rarity Filter */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-bold text-[var(--tbgm-muted)] mr-1">Độ hiếm:</span>
          {(['all', 'Thường', 'Hiếm', 'Sử Thi', 'Huyền Thoại'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setSelectedRarity(r)}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer border ${
                selectedRarity === r
                  ? 'bg-rose-600 text-white border-transparent'
                  : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-slate-900/60 hover:border-rose-400'
              }`}
            >
              {r === 'all' ? 'Tất cả' : r}
            </button>
          ))}
        </div>

        {/* 54-Box Grid */}
        {filteredBoxes.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-[var(--tbgm-border)] text-center text-sm text-[var(--tbgm-muted)]">
            Không tìm thấy hộp quà nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredBoxes.map((box) => {
              const openedTimes = progress.openedCountsById[box.id] || 0;
              return (
                <article
                  key={box.id}
                  className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-slate-900/80 flex flex-col justify-between gap-3 hover:border-pink-400 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <SweetBoxSvgArtwork box={box} size="md" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] text-[var(--tbgm-muted)]">
                        <span className="font-mono-num">{box.code}</span> ·{' '}
                        <span className={`font-bold ${RARITY_TEXT_COLOR[box.rarity]}`}>
                          {box.rarity}
                        </span>
                        {openedTimes > 0 && (
                          <>
                            {' · '}
                            <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                              Đã mở ×{openedTimes}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-text)] leading-snug">
                        {box.name}
                      </h3>
                      <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                        {box.sweetTagline}
                      </p>
                      <div className="text-[11px] font-semibold text-[var(--tbgm-text)] pt-0.5">
                        Kỷ vật: {box.rewardItemEmoji} {box.rewardItemName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--tbgm-border)]/70">
                    <span className="text-[11px] text-[var(--tbgm-muted)] truncate">
                      {box.themeName}
                    </span>
                    <button
                      type="button"
                      disabled={openingState === 'shaking'}
                      onClick={() => executeBoxOpening([box], 'single')}
                      className="h-9 px-3.5 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                    >
                      {remainingFreeToday > 0 ? 'Mở Miễn Phí' : `Mở (${SINGLE_BOX_COST} Xu)`}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
