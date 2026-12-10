import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Coins,
  Gift,
  History,
  PackageOpen,
  RotateCcw,
  Sparkles,
  Star,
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
  createSpiritPetFromGachaItem,
  getBannerPool,
  KAWAII_BLIND_BOX_PRESETS,
  KAWAII_GACHA_BANNERS,
  KAWAII_GACHA_POOL,
  KAWAII_GACHA_RARITY_RATES,
  type KawaiiBlindBoxPreset,
  type KawaiiGachaBannerId,
  type KawaiiGachaPoolItem,
  type KawaiiGachaPullRecord,
  type KawaiiGachaRewardCategory,
  PITY_THRESHOLD_UR,
  rollSingleGachaItem,
} from '../../data/kawaiiGachaData';
import { getLocalDateKey } from '../../data/entertainmentData';
import type { CandyTier, EntertainmentState, InventoryItem, KonpeitoTier, StarTier } from '../../types';
import {
  KawaiiGachaHandbookPanel,
  useKawaiiGachaEquipmentActions,
} from '../../components/KawaiiGachaHandbookModal';
import { triggerSweetMissionEffect } from '../../utils/confetti';
import { bakeryAudio } from '../../utils/helpers';

interface KawaiiGachaPavilionViewProps {
  onBack: () => void;
}

type GachaPayCurrency = 'dream' | 'candy' | 'star';
type UnboxingPhase = 'idle' | 'shaking' | 'bursting' | 'revealed';
type PavilionTab = 'machine' | 'blindbox' | 'catalog' | 'history';

const LOCAL_GACHA_STATE_KEY = 'tbgm_kawaii_gacha_pavilion_v1';

interface PersistedGachaState {
  pityCounter: number;
  totalPulls: number;
  unlockedIds: string[];
  history: KawaiiGachaPullRecord[];
  dailyFreeCoinsDate?: string;
}

function readPersistedGachaState(): PersistedGachaState {
  try {
    const raw = window.localStorage.getItem(LOCAL_GACHA_STATE_KEY);
    if (!raw) {
      return { pityCounter: 0, totalPulls: 0, unlockedIds: [], history: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedGachaState>;
    return {
      pityCounter: typeof parsed.pityCounter === 'number' ? Math.max(0, parsed.pityCounter) : 0,
      totalPulls: typeof parsed.totalPulls === 'number' ? Math.max(0, parsed.totalPulls) : 0,
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 60) : [],
      dailyFreeCoinsDate:
        typeof parsed.dailyFreeCoinsDate === 'string' ? parsed.dailyFreeCoinsDate : undefined,
    };
  } catch {
    return { pityCounter: 0, totalPulls: 0, unlockedIds: [], history: [] };
  }
}

function writePersistedGachaState(state: PersistedGachaState): void {
  try {
    window.localStorage.setItem(
      LOCAL_GACHA_STATE_KEY,
      JSON.stringify({
        ...state,
        history: state.history.slice(0, 60),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

const CATEGORY_LABEL_MAP: Record<
  KawaiiGachaRewardCategory,
  { label: string; emoji: string; pillBg: string; pillText: string }
> = {
  spirit: {
    label: 'Linh Thú Độc Quyền',
    emoji: '🦄',
    pillBg: 'bg-purple-100 border-purple-300',
    pillText: 'text-purple-950',
  },
  furniture: {
    label: 'Nội Thất Nhà Cửa',
    emoji: '🎠',
    pillBg: 'bg-amber-100 border-amber-300',
    pillText: 'text-amber-950',
  },
  item: {
    label: 'Vật Phẩm Hiếm',
    emoji: '🪄',
    pillBg: 'bg-sky-100 border-sky-300',
    pillText: 'text-sky-950',
  },
  accessory: {
    label: 'Phụ Kiện Kawaii',
    emoji: '🎀',
    pillBg: 'bg-pink-100 border-pink-300',
    pillText: 'text-pink-950',
  },
};

const RARITY_STYLE_MAP: Record<
  InventoryItem['rarity'],
  {
    stars: string;
    cardBg: string;
    borderClass: string;
    badgeBg: string;
    badgeText: string;
    glowShadow: string;
  }
> = {
  'Huyền Thoại': {
    stars: '✦✦✦✦ Huyền Thoại',
    cardBg: 'from-amber-100/95 via-pink-100/95 to-violet-100/95',
    borderClass: 'border-amber-400 ring-2 ring-pink-300/80',
    badgeBg: 'bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600',
    badgeText: 'text-white',
    glowShadow: '0 14px 34px rgba(236, 72, 153, 0.32)',
  },
  'Sử Thi': {
    stars: '★★★ Sử Thi',
    cardBg: 'from-fuchsia-50/95 via-pink-50/95 to-rose-100/95',
    borderClass: 'border-fuchsia-400',
    badgeBg: 'bg-fuchsia-600',
    badgeText: 'text-white',
    glowShadow: '0 10px 26px rgba(217, 70, 239, 0.24)',
  },
  Hiếm: {
    stars: '★★ Hiếm',
    cardBg: 'from-sky-50/95 via-indigo-50/90 to-pink-50/90',
    borderClass: 'border-sky-300',
    badgeBg: 'bg-sky-600',
    badgeText: 'text-white',
    glowShadow: '0 8px 20px rgba(14, 165, 233, 0.18)',
  },
  Thường: {
    stars: '★ Thường',
    cardBg: 'from-white/95 via-rose-50/75 to-pink-50/75',
    borderClass: 'border-pink-200',
    badgeBg: 'bg-rose-500',
    badgeText: 'text-white',
    glowShadow: '0 6px 16px rgba(244, 114, 182, 0.14)',
  },
};

const KawaiiGiftBoxArtwork: React.FC<{
  boxTopColor: string;
  boxBodyColor: string;
  ribbonColor: string;
  accentHex: string;
  phase: UnboxingPhase;
  size?: 'lg' | 'md';
  charmEmoji?: string;
}> = ({
  boxTopColor,
  boxBodyColor,
  ribbonColor,
  accentHex,
  phase,
  size = 'lg',
  charmEmoji = '✨',
}) => {
  const isShaking = phase === 'shaking';
  const isBursting = phase === 'bursting';
  const dim = size === 'lg' ? 168 : 104;

  return (
    <div
      className={`relative mx-auto flex items-center justify-center select-none ${
        size === 'lg' ? 'w-44 h-44 sm:w-48 sm:h-48' : 'w-26 h-26'
      }`}
    >
      {/* Pastel Glow Halo */}
      <div
        className="pointer-events-none absolute inset-2 rounded-full opacity-75 transition-transform duration-300"
        style={{
          background: `radial-gradient(circle, ${accentHex}55 0%, ${boxTopColor}44 48%, transparent 72%)`,
          transform: isBursting ? 'scale(1.35)' : isShaking ? 'scale(1.12)' : 'scale(1)',
        }}
        aria-hidden="true"
      />

      {/* Bursting Star & Heart Particles During Unboxing */}
      {(isShaking || isBursting) && (
        <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
          {[
            { left: '8%', top: '12%', sym: '✨', delay: '0s' },
            { left: '84%', top: '10%', sym: '💖', delay: '0.08s' },
            { left: '12%', top: '76%', sym: '🌸', delay: '0.14s' },
            { left: '82%', top: '74%', sym: '⭐', delay: '0.06s' },
            { left: '48%', top: '-4%', sym: charmEmoji, delay: '0.04s' },
          ].map((p, idx) => (
            <span
              key={idx}
              className="absolute text-lg sm:text-xl tbgm-gacha-burst-ray"
              style={{ left: p.left, top: p.top, animationDelay: p.delay }}
            >
              {p.sym}
            </span>
          ))}
        </div>
      )}

      {/* Kawaii Pastel Gift Box SVG */}
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 160 160"
        fill="none"
        aria-hidden="true"
        className={
          isShaking || isBursting ? 'tbgm-gacha-box-shake' : 'tbgm-gacha-box-idle'
        }
        style={{
          filter: `drop-shadow(0 12px 24px ${accentHex}44)`,
        }}
      >
        {/* Soft ground shadow */}
        <ellipse cx="80" cy="144" rx="48" ry="8" fill={accentHex} opacity="0.22" />

        {/* Box Lower Body */}
        <rect
          x="30"
          y="68"
          width="100"
          height="68"
          rx="16"
          fill={boxBodyColor}
          stroke={ribbonColor}
          strokeWidth="3.5"
        />

        {/* Cute Polka Dots & Pastel Stars on Box Body */}
        <circle cx="48" cy="90" r="4.5" fill={boxTopColor} opacity="0.85" />
        <circle cx="112" cy="92" r="4.5" fill={boxTopColor} opacity="0.85" />
        <circle cx="52" cy="116" r="3.5" fill={boxTopColor} opacity="0.85" />
        <circle cx="108" cy="116" r="3.5" fill={boxTopColor} opacity="0.85" />

        {/* Vertical & Horizontal Satin Ribbons on Body */}
        <rect x="71" y="68" width="18" height="68" fill={ribbonColor} opacity="0.92" />
        <rect x="30" y="95" width="100" height="12" fill={ribbonColor} opacity="0.85" />

        {/* Kawaii Smiling Face on the Gift Box */}
        <circle cx="58" cy="101" r="3.2" fill="#3b1d5e" />
        <circle cx="102" cy="101" r="3.2" fill="#3b1d5e" />
        <circle cx="57" cy="100" r="1.1" fill="#ffffff" />
        <circle cx="101" cy="100" r="1.1" fill="#ffffff" />
        <ellipse cx="51" cy="106" rx="4.2" ry="2.2" fill="#f43f5e" opacity="0.45" />
        <ellipse cx="109" cy="106" rx="4.2" ry="2.2" fill="#f43f5e" opacity="0.45" />
        <path
          d="M75 104 Q80 109 85 104"
          stroke="#3b1d5e"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Animated Lid + Big Kawaii Bow Group (flies up when bursting!) */}
        <g className={isBursting ? 'tbgm-gacha-lid-fly' : ''}>
          {/* Big Satin Bow Left & Right Loops */}
          <path
            d="M80 48 C64 24, 38 26, 42 44 C45 56, 66 54, 80 48 Z"
            fill={ribbonColor}
            stroke="#ffffff"
            strokeWidth="2"
          />
          <path
            d="M80 48 C96 24, 122 26, 118 44 C115 56, 94 54, 80 48 Z"
            fill={ribbonColor}
            stroke="#ffffff"
            strokeWidth="2"
          />
          {/* Ribbon tails */}
          <path
            d="M74 49 L58 64 L67 66 L78 52 Z"
            fill={ribbonColor}
          />
          <path
            d="M86 49 L102 64 L93 66 L82 52 Z"
            fill={ribbonColor}
          />

          {/* Box Lid */}
          <rect
            x="22"
            y="48"
            width="116"
            height="24"
            rx="11"
            fill={boxTopColor}
            stroke={ribbonColor}
            strokeWidth="3.5"
          />
          {/* Scalloped Frosting Trim along Lid Bottom */}
          <path
            d="M26 70 Q35 76 44 70 T62 70 T80 70 T98 70 T116 70 T134 70"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {/* Lid Center Ribbon Strap */}
          <rect x="71" y="48" width="18" height="24" rx="3" fill={ribbonColor} />

          {/* Heart Jewel Knot in Center of Bow */}
          <circle
            cx="80"
            cy="48"
            r="9"
            fill="#fde047"
            stroke={ribbonColor}
            strokeWidth="2.5"
          />
          <path
            d="M80 52 C80 52 74 48 74 45 C74 43 76 42 78 43.5 L80 45 L82 43.5 C84 42 86 43 86 45 C86 48 80 52 80 52 Z"
            fill={ribbonColor}
          />
        </g>

        {/* Sparkle Stars around Top */}
        <path
          d="M24 24 L26.5 30 L32.5 32.5 L26.5 35 L24 41 L21.5 35 L15.5 32.5 L21.5 30 Z"
          fill="#fbbf24"
        />
        <path
          d="M136 20 L138 25 L143 27 L138 29 L136 34 L134 29 L129 27 L134 25 Z"
          fill="#f472b6"
        />
      </svg>
    </div>
  );
};

export const KawaiiGachaPavilionView: React.FC<KawaiiGachaPavilionViewProps> = ({ onBack }) => {
  const {
    entertainment,
    updateEntertainment,
    rewardActivity,
    adoptSpirit,
    setRoute,
    pushToast,
    castSparkleMagicBurst,
  } = useBakery();

  const {
    equipItemToMainScreen,
    isItemEquippedOnMainScreen,
  } = useKawaiiGachaEquipmentActions();

  const [activeTab, setActiveTab] = useState<PavilionTab>('machine');
  const [selectedBannerId, setSelectedBannerId] = useState<KawaiiGachaBannerId>('banner-all');
  const [payCurrency, setPayCurrency] = useState<GachaPayCurrency>('dream');

  const [gachaState, setGachaState] = useState<PersistedGachaState>(() =>
    readPersistedGachaState()
  );
  const [unboxingPhase, setUnboxingPhase] = useState<UnboxingPhase>('idle');
  const [activeBlindBoxIdx, setActiveBlindBoxIdx] = useState<number | null>(null);
  const [latestPullResults, setLatestPullResults] = useState<
    Array<{ item: KawaiiGachaPoolItem; isNew: boolean; triggeredPity: boolean }>
  >([]);

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const currentBanner = useMemo(
    () =>
      KAWAII_GACHA_BANNERS.find((b) => b.id === selectedBannerId) || KAWAII_GACHA_BANNERS[0],
    [selectedBannerId]
  );

  // Total accumulated balances across all tiers so users can seamlessly spend their accumulated Xu
  const totalDreamCoins = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandyCoins = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStarCoins = useMemo(() => getTotalStarCount(entertainment), [entertainment]);

  const activeCurrencyBalance =
    payCurrency === 'dream'
      ? totalDreamCoins
      : payCurrency === 'candy'
        ? totalCandyCoins
        : totalStarCoins;

  const activeCurrencyLabel =
    payCurrency === 'dream'
      ? 'Xu Giấc Mơ (Dream)'
      : payCurrency === 'candy'
        ? 'Xu Kẹo Ngọt (Candy)'
        : 'Xu Ánh Sao (Star)';

  // Combine persisted unlocked IDs with existing inventory & adopted spirits
  const ownedItemIdsSet = useMemo(() => {
    const set = new Set<string>(gachaState.unlockedIds);
    entertainment.inventory.forEach((it) => {
      if (it.quantity > 0) set.add(it.id);
    });
    entertainment.spirits.forEach((sp) => {
      const matched = KAWAII_GACHA_POOL.find(
        (g) => g.category === 'spirit' && g.spiritSpec?.species === sp.species
      );
      if (matched) set.add(matched.id);
    });
    return set;
  }, [gachaState.unlockedIds, entertainment.inventory, entertainment.spirits]);

  const todayKey = getLocalDateKey(new Date());
  const canClaimDailyFreeGachaCoins = gachaState.dailyFreeCoinsDate !== todayKey;

  const handleClaimDailyFreeCoins = () => {
    if (!canClaimDailyFreeGachaCoins) return;
    updateEntertainment((prev) => {
      const nextDream = DREAM_TIERS.reduce(
        (acc, t) => {
          acc[t] = getDreamTierBalance(t, prev);
          return acc;
        },
        { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
      );
      nextDream.A = (nextDream.A || 0) + 1500;
      const nextCandy = {
        ...DEFAULT_CANDY_BALANCES,
        ...(prev.candyBalances || {}),
        F: getCandyTierBalance('F', prev) + 1500,
      };
      const nextStar = {
        ...DEFAULT_STAR_BALANCES,
        ...(prev.starBalances || {}),
        F: getStarTierBalance('F', prev) + 1500,
      };
      return {
        ...prev,
        coins: nextDream.A,
        dreamBalances: nextDream,
        secondaryHeartCoins: nextCandy.F,
        candyBalances: nextCandy,
        starBalances: nextStar,
      };
    });

    const nextState: PersistedGachaState = {
      ...gachaState,
      dailyFreeCoinsDate: todayKey,
    };
    setGachaState(nextState);
    writePersistedGachaState(nextState);
    bakeryAudio.playLuckyBoxRevealChime(true);
    pushToast(
      '🎁 Đã nhận +1.500 Xu Giấc Mơ, +1.500 Xu Kẹo Ngọt & +1.500 Xu Ánh Sao thử vận may Gacha hôm nay!',
      'sparkle'
    );
  };

  // Smart deduction across tiers (deducts from lowest-to-highest available tiers so any accumulated coins work)
  const deductAccumulatedCoins = (
    prev: EntertainmentState,
    cost: number,
    currency: GachaPayCurrency
  ): EntertainmentState => {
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
  };

  const executeGachaPull = (pullCount: 1 | 10, customBlindBox?: KawaiiBlindBoxPreset) => {
    if (unboxingPhase === 'shaking' || unboxingPhase === 'bursting') return;

    const cost =
      pullCount === 10 ? currentBanner.tenPullCostCoins : currentBanner.singleCostCoins;

    if (activeCurrencyBalance < cost) {
      pushToast(
        `Bạn cần ${cost.toLocaleString('vi-VN')} ${activeCurrencyLabel} để mở hộp quà. Hãy bấm "Nhận +1.500 Xu May Mắn Miễn Phí" ở góc trên nhé!`,
        'error'
      );
      return;
    }

    if (customBlindBox) {
      setActiveBlindBoxIdx(customBlindBox.index);
    } else {
      setActiveBlindBoxIdx(null);
    }

    setUnboxingPhase('shaking');
    setLatestPullResults([]);
    bakeryAudio.playChime(783.99);

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const t1 = window.setTimeout(() => {
      setUnboxingPhase('bursting');
      bakeryAudio.playChime(1046.5);
    }, 520);

    const t2 = window.setTimeout(() => {
      // Roll 1 or 10 items with Pity & 10-pull Epic/Legendary guarantee
      let runningPity = gachaState.pityCounter;
      const results: Array<{
        item: KawaiiGachaPoolItem;
        isNew: boolean;
        triggeredPity: boolean;
      }> = [];
      const tempOwned = new Set(ownedItemIdsSet);
      let hasEpicOrHigher = false;

      for (let i = 0; i < pullCount; i += 1) {
        const forceEpicOnLast = pullCount === 10 && i === 9 && !hasEpicOrHigher;
        const rolled = rollSingleGachaItem({
          bannerId: currentBanner.id,
          currentPity: runningPity,
          forceMinRarity: forceEpicOnLast ? 'Sử Thi' : undefined,
        });
        runningPity = rolled.nextPity;
        if (rolled.item.rarity === 'Sử Thi' || rolled.item.rarity === 'Huyền Thoại') {
          hasEpicOrHigher = true;
        }
        const isNew = !tempOwned.has(rolled.item.id);
        tempOwned.add(rolled.item.id);
        results.push({
          item: rolled.item,
          isNew,
          triggeredPity: rolled.triggeredPity,
        });
      }

      // Deduct coins and add all pulled items to inventory (and unlock accessories for active spirit)
      updateEntertainment((prev) => {
        const afterDeduct = deductAccumulatedCoins(prev, cost, payCurrency);
        const nextInventory = [...afterDeduct.inventory];

        results.forEach(({ item }) => {
          const existingIdx = nextInventory.findIndex((inv) => inv.id === item.id);
          if (existingIdx >= 0) {
            nextInventory[existingIdx] = {
              ...nextInventory[existingIdx],
              quantity: nextInventory[existingIdx].quantity + 1,
            };
          } else {
            nextInventory.push({
              id: item.id,
              name: item.name,
              emoji: item.emoji,
              category: item.category,
              quantity: 1,
              description: item.description,
              rarity: item.rarity,
            });
          }
        });

        // Also unlock pulled accessories on the active Spirit Pet
        const pulledAccessories = results
          .filter((r) => r.item.category === 'accessory')
          .map((r) => r.item.name);

        const nextSpirits =
          pulledAccessories.length > 0
            ? afterDeduct.spirits.map((sp) =>
                sp.id === afterDeduct.activeSpiritId
                  ? {
                      ...sp,
                      accessories: Array.from(new Set([...sp.accessories, ...pulledAccessories])),
                    }
                  : sp
              )
            : afterDeduct.spirits;

        const firstPulledSpirit = results.find((r) => r.item.category === 'spirit')?.item;

        return {
          ...afterDeduct,
          inventory: nextInventory,
          inventoryUpdatedAt: Date.now(),
          spirits: nextSpirits,
          kawaiiGachaUnlockedIds: Array.from(
            new Set([...(afterDeduct.kawaiiGachaUnlockedIds || []), ...Array.from(tempOwned)])
          ),
          equippedMainScreenGachaSpiritId:
            afterDeduct.equippedMainScreenGachaSpiritId || firstPulledSpirit?.id || null,
        };
      });

      // Adopt any newly pulled Spirit Pets straight into the player's Spirit Sanctuary
      results.forEach(({ item }) => {
        if (item.category === 'spirit') {
          const spiritPayload = createSpiritPetFromGachaItem(item);
          if (spiritPayload) {
            adoptSpirit(spiritPayload);
          }
        }
      });

      // Persist Gacha history & pity
      const nowIso = new Date().toISOString();
      const newRecords: KawaiiGachaPullRecord[] = results.map((r, idx) => ({
        id: `gacha-${Date.now()}-${idx}`,
        itemId: r.item.id,
        name: r.item.name,
        emoji: r.item.emoji,
        category: r.item.category,
        rarity: r.item.rarity,
        bannerId: currentBanner.id,
        bannerName: customBlindBox ? customBlindBox.name : currentBanner.name,
        isNew: r.isNew,
        pulledAt: nowIso,
      }));

      const nextPersisted: PersistedGachaState = {
        ...gachaState,
        pityCounter: runningPity,
        totalPulls: gachaState.totalPulls + pullCount,
        unlockedIds: Array.from(tempOwned),
        history: [...newRecords, ...gachaState.history].slice(0, 60),
      };
      setGachaState(nextPersisted);
      writePersistedGachaState(nextPersisted);

      setLatestPullResults(results);
      setUnboxingPhase('revealed');
      setActiveBlindBoxIdx(null);

      // Award EXP & celebratory burst
      const hasLegendary = results.some((r) => r.item.rarity === 'Huyền Thoại');
      const hasEpicOrLegendary = results.some(
        (r) => r.item.rarity === 'Sử Thi' || r.item.rarity === 'Huyền Thoại'
      );
      bakeryAudio.playLuckyBoxRevealChime(hasEpicOrLegendary);
      if (hasLegendary) {
        triggerSweetMissionEffect({
          questTitle: `Nổ Hũ Huyền Thoại · ${currentBanner.name}`,
          dreamTotal: 120,
          candyTotal: 60,
          starTotal: 30,
          rewardExp: pullCount === 10 ? 400 : 360,
        });
        castSparkleMagicBurst({ x: 0.5, y: 0.42 }, '✦ Nổ Hũ Huyền Thoại Gacha! ✨');
      }

      rewardActivity({
        locationId: 'gacha-hop-qua-may-man',
        coins: pullCount === 10 ? 120 : 40,
        exp: pullCount === 10 ? 400 : 360,
        spiritExp: 35,
        toastText:
          pullCount === 10
            ? `🎉 Đã mở 10 Hộp Quà May Mắn (${currentBanner.name})!`
            : `🎁 Mở hộp quà nhận: ${results[0].item.emoji} ${results[0].item.name} (${results[0].item.rarity})!`,
      });
    }, 920);

    timersRef.current = [t1, t2];
  };

  const pityProgressPct = Math.min(
    100,
    Math.round((gachaState.pityCounter / PITY_THRESHOLD_UR) * 100)
  );
  const pullsUntilGuaranteedUR = Math.max(1, PITY_THRESHOLD_UR - gachaState.pityCounter);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Kawaii Pastel Header Banner */}
      <section className="rounded-3xl border-2 border-pink-300/90 bg-gradient-to-br from-[#fff5fa] via-[#faf2ff] to-[#eef8ff] p-5 sm:p-6 shadow-md space-y-4 text-[#2e1e4b]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="h-11 px-4 rounded-2xl bg-white hover:bg-pink-50 border border-pink-200 text-xs sm:text-sm font-bold text-[#3b1d68] inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-2xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Góc Giải Trí</span>
            </button>

            <div className="min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-pink-600">
                ✦ KAWAII PASTEL GACHA &amp; LUCKY GIFT BOX PAVILION ✦
              </div>
              <h1 className="font-display font-bold text-xl sm:text-3xl text-[#2e1e4b] mt-0.5">
                🎁 Hệ Thống Gacha &amp; Hộp Quà May Mắn
              </h1>
              <p className="text-xs sm:text-sm text-[#5b21b6]/85 mt-0.5">
                Dùng Xu tích lũy mở hộp quà kawaii pastel nhận Vật phẩm hiếm, Linh thú độc quyền, Nội thất trang trí nhà cửa &amp; Phụ kiện!
              </p>
            </div>
          </div>

          {/* Daily Free Gacha Coins Bonus Button */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!canClaimDailyFreeGachaCoins}
              onClick={handleClaimDailyFreeCoins}
              className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap ${
                canClaimDailyFreeGachaCoins
                  ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 text-white shadow-sm hover:opacity-95 cursor-pointer'
                  : 'bg-white/80 border border-purple-200 text-[#6d28d9]/70 cursor-not-allowed'
              }`}
            >
              <Gift className="w-4 h-4 shrink-0" />
              <span>
                {canClaimDailyFreeGachaCoins
                  ? 'Nhận +1.500 Xu May Mắn Miễn Phí'
                  : 'Đã nhận +1.500 Xu miễn phí hôm nay ✓'}
              </span>
            </button>
          </div>
        </div>

        {/* Accumulated Coin Wallet Bar + Payment Currency Switcher & Pity Counter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
          {/* 3 Currency Selectors */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setPayCurrency('dream')}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                payCurrency === 'dream'
                  ? 'bg-white border-pink-400 ring-2 ring-pink-300/75 shadow-xs'
                  : 'bg-white/75 border-pink-200/80 hover:bg-white'
              }`}
            >
              <KonpeitoIcon size="md" tier="S+" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-[#6d28d9] flex items-center justify-between">
                  <span>Xu Giấc Mơ</span>
                  {payCurrency === 'dream' && (
                    <span className="text-[10px] text-pink-600 font-extrabold">Đang dùng</span>
                  )}
                </div>
                <div className="font-mono-num font-extrabold text-base text-[#2e1e4b] truncate">
                  {totalDreamCoins.toLocaleString('vi-VN')} Xu
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPayCurrency('candy')}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                payCurrency === 'candy'
                  ? 'bg-white border-fuchsia-400 ring-2 ring-fuchsia-300/75 shadow-xs'
                  : 'bg-white/75 border-purple-200/80 hover:bg-white'
              }`}
            >
              <CandyIcon size="md" tier="S+" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-[#6d28d9] flex items-center justify-between">
                  <span>Xu Kẹo Ngọt</span>
                  {payCurrency === 'candy' && (
                    <span className="text-[10px] text-fuchsia-600 font-extrabold">Đang dùng</span>
                  )}
                </div>
                <div className="font-mono-num font-extrabold text-base text-[#2e1e4b] truncate">
                  {totalCandyCoins.toLocaleString('vi-VN')} Xu
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPayCurrency('star')}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                payCurrency === 'star'
                  ? 'bg-white border-amber-400 ring-2 ring-amber-300/75 shadow-xs'
                  : 'bg-white/75 border-amber-200/80 hover:bg-white'
              }`}
            >
              <StarIcon size="md" tier="S+" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-[#6d28d9] flex items-center justify-between">
                  <span>Xu Ánh Sao</span>
                  {payCurrency === 'star' && (
                    <span className="text-[10px] text-amber-600 font-extrabold">Đang dùng</span>
                  )}
                </div>
                <div className="font-mono-num font-extrabold text-base text-[#2e1e4b] truncate">
                  {totalStarCoins.toLocaleString('vi-VN')} Xu
                </div>
              </div>
            </button>
          </div>

          {/* Pity Counter & Collection Progress Meter */}
          <div className="lg:col-span-5 p-3.5 rounded-2xl bg-white/90 border border-purple-200/90 flex flex-col justify-center gap-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#2e1e4b]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-pink-500" />
                <span>Bảo Hiểm Hộp Quà Huyền Thoại (UR)</span>
              </span>
              <span className="font-mono-num text-pink-600 font-extrabold">
                {gachaState.pityCounter} / {PITY_THRESHOLD_UR} lượt
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-pink-100 overflow-hidden border border-pink-200/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-400 via-fuchsia-500 to-amber-400 transition-all duration-300"
                style={{ width: `${pityProgressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#5b21b6]/85 font-medium">
              <span>
                Chỉ còn <strong className="font-mono-num text-pink-600">{pullsUntilGuaranteedUR}</strong> lượt chắc chắn nổ ✦ Huyền Thoại
              </span>
              <span className="font-mono-num font-bold">
                Sưu tập: {ownedItemIdsSet.size}/{KAWAII_GACHA_POOL.length}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Navigation Sub-Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 tbgm-no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('machine')}
            className={`h-10 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'machine'
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-sm'
                : 'bg-white/85 border border-pink-200 text-[#3b1d68] hover:bg-white'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Sân Khấu Gacha &amp; Mở Hộp (x1 / x10)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('blindbox')}
            className={`h-10 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'blindbox'
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-sm'
                : 'bg-white/85 border border-pink-200 text-[#3b1d68] hover:bg-white'
            }`}
          >
            <PackageOpen className="w-4 h-4" />
            <span>Kệ 6 Hộp Quà Bí Ẩn (Tự Tay Chọn Hộp)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`h-10 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'catalog'
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-sm'
                : 'bg-white/85 border border-pink-200 text-[#3b1d68] hover:bg-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>
              Sổ Tay Bộ Sưu Tập (Handbook) &amp; Trang Bị ({ownedItemIdsSet.size}/
              {KAWAII_GACHA_POOL.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`h-10 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'history'
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-sm'
                : 'bg-white/85 border border-pink-200 text-[#3b1d68] hover:bg-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Nhật Ký Mở Hộp ({gachaState.history.length})</span>
          </button>
        </div>
      </section>

      {/* 5 Kawaii Banner Selector Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tbgm-text)]">
            🌸 Chọn Tủ Hộp Quà Chủ Đề (5 Chủ Đề Kawaii Pastel)
          </h2>
          <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
            Đang chọn: <strong className="text-[var(--tbgm-text)]">{currentBanner.name}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {KAWAII_GACHA_BANNERS.map((banner) => {
            const isSelected = banner.id === selectedBannerId;
            return (
              <button
                key={banner.id}
                type="button"
                onClick={() => {
                  setSelectedBannerId(banner.id);
                  if (unboxingPhase === 'revealed') {
                    setUnboxingPhase('idle');
                  }
                }}
                className={`rounded-3xl p-4 border-2 text-left transition-all cursor-pointer bg-gradient-to-br ${
                  banner.themeGradient
                } text-[#2e1e4b] flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? `${banner.borderClass} ring-2 ring-pink-400/80 shadow-md -translate-y-0.5`
                    : 'border-white/90 hover:border-pink-300 opacity-90 hover:opacity-100'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-10 h-10 rounded-2xl bg-white/90 border border-pink-200 flex items-center justify-center text-2xl shadow-2xs">
                      {banner.emoji}
                    </span>
                    <span
                      className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: banner.accentHex }}
                    >
                      {banner.badge}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#2e1e4b] leading-snug pt-1">
                    {banner.name}
                  </h3>
                  <p className="text-[11px] text-[#5b21b6]/85 leading-relaxed line-clamp-2">
                    {banner.subtitle}
                  </p>
                </div>

                <div className="pt-2 border-t border-purple-200/60 flex items-center justify-between text-[11px] font-mono-num font-bold text-[#4c1d95]">
                  <span>1 Hộp: {banner.singleCostCoins} Xu</span>
                  <span>10 Hộp: {banner.tenPullCostCoins.toLocaleString('vi-VN')} Xu</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: MAIN KAWAII GACHA UNBOXING STAGE */}
      {activeTab === 'machine' && (
        <section
          className={`rounded-3xl border-2 ${currentBanner.borderClass} bg-gradient-to-br ${currentBanner.themeGradient} p-5 sm:p-7 shadow-md text-[#2e1e4b] space-y-6`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Column: Animated Kawaii Pastel Gift Box Centerpiece */}
            <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4 p-5 rounded-3xl bg-white/75 border border-pink-200/80 shadow-xs">
              <div className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
                {currentBanner.badge}
              </div>

              <KawaiiGiftBoxArtwork
                boxTopColor={currentBanner.boxTopColor}
                boxBodyColor={currentBanner.boxBodyColor}
                ribbonColor={currentBanner.ribbonColor}
                accentHex={currentBanner.accentHex}
                phase={unboxingPhase}
                size="lg"
                charmEmoji={currentBanner.emoji}
              />

              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#2e1e4b]">
                  {unboxingPhase === 'shaking'
                    ? 'Hộp quà đang rung rinh lấp lánh...'
                    : unboxingPhase === 'bursting'
                      ? 'Bung nắp nơ lụa! Phép thuật tỏa sáng ✨'
                      : currentBanner.name}
                </h3>
                <p className="text-xs text-[#5b21b6]/85 max-w-sm mx-auto leading-relaxed">
                  {currentBanner.subtitle}
                </p>
              </div>

              {/* Featured UR Highlights */}
              <div className="w-full pt-2 border-t border-pink-200/70 space-y-1.5">
                <div className="text-[11px] font-bold text-[#6d28d9]">
                  ✦ Tâm điểm Huyền Thoại (UR) trong hộp:
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold text-[#2e1e4b]">
                  {currentBanner.featuredNames.map((fName, idx) => (
                    <span key={fName}>
                      {idx > 0 ? ' · ' : ''}
                      {fName}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Pull Buttons (x1 & x10) */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={unboxingPhase === 'shaking' || unboxingPhase === 'bursting'}
                  onClick={() => executeGachaPull(1)}
                  className="h-12 px-4 rounded-2xl bg-white hover:bg-pink-50 border-2 border-pink-400 text-[#2e1e4b] font-bold text-xs sm:text-sm inline-flex flex-col items-center justify-center cursor-pointer shadow-xs transition-transform active:scale-95 disabled:opacity-60 whitespace-nowrap"
                >
                  <span>🎁 Mở 1 Hộp Quà</span>
                  <span className="text-[11px] font-mono-num text-pink-600 font-extrabold">
                    {currentBanner.singleCostCoins.toLocaleString('vi-VN')} Xu
                  </span>
                </button>

                <button
                  type="button"
                  disabled={unboxingPhase === 'shaking' || unboxingPhase === 'bursting'}
                  onClick={() => executeGachaPull(10)}
                  className="h-12 px-4 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 hover:opacity-95 text-white font-bold text-xs sm:text-sm inline-flex flex-col items-center justify-center cursor-pointer shadow-md transition-transform active:scale-95 disabled:opacity-60 whitespace-nowrap"
                >
                  <span>✨ Mở 10 Hộp (-10% · ≥1 SSR)</span>
                  <span className="text-[11px] font-mono-num text-amber-200 font-extrabold">
                    {currentBanner.tenPullCostCoins.toLocaleString('vi-VN')} Xu
                  </span>
                </button>
              </div>
            </div>

            {/* Right Column: Unboxing Reveal Showcase OR Banner Preview Cards */}
            <div className="lg:col-span-7 space-y-4">
              {latestPullResults.length > 0 ? (
                <div className="rounded-3xl bg-white/90 border-2 border-pink-300 p-4 sm:p-5 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-pink-200">
                    <div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-[#2e1e4b] flex items-center gap-2">
                        <span>🎉</span>
                        <span>
                          Kết Quả Mở {latestPullResults.length} Hộp Quà May Mắn
                        </span>
                      </h3>
                      <p className="text-xs text-[#6d28d9]">
                        Tất cả vật phẩm đã được cộng vào Túi Đồ &amp; Linh Thú đã vào Chuồng Linh Thú!
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRoute('home')}
                        className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-2xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Xem ngoài Màn Hình Chính</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLatestPullResults([])}
                        className="h-9 px-3.5 rounded-xl bg-pink-50 hover:bg-pink-100 border border-pink-200 text-xs font-bold text-[#4c1d95] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Xem danh sách quà</span>
                      </button>
                    </div>
                  </div>

                  <div
                    className={`grid gap-3 ${
                      latestPullResults.length === 1
                        ? 'grid-cols-1 max-w-md mx-auto'
                        : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {latestPullResults.map((res, idx) => {
                      const rStyle = RARITY_STYLE_MAP[res.item.rarity];
                      const catMeta = CATEGORY_LABEL_MAP[res.item.category];
                      const isEquipped = isItemEquippedOnMainScreen(res.item);
                      return (
                        <div
                          key={`${res.item.id}-${idx}`}
                          style={{
                            animationDelay: `${idx * 0.05}s`,
                            boxShadow: rStyle.glowShadow,
                          }}
                          className={`tbgm-gacha-card-reveal rounded-2xl p-3.5 border-2 bg-gradient-to-br ${rStyle.cardBg} ${rStyle.borderClass} flex flex-col justify-between gap-2.5`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-14 h-14 rounded-2xl bg-white/95 border border-pink-200 flex items-center justify-center text-3xl shrink-0 shadow-2xs">
                              {res.item.emoji}
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-extrabold">
                                <span
                                  className={`px-2 py-0.5 rounded-md ${rStyle.badgeBg} ${rStyle.badgeText}`}
                                >
                                  {rStyle.stars}
                                </span>
                                <span className="text-[#5b21b6]">
                                  {catMeta.emoji} {catMeta.label}
                                </span>
                                {res.isNew && (
                                  <span className="text-rose-600 font-extrabold">· MỚI!</span>
                                )}
                                {res.triggeredPity && (
                                  <span className="text-amber-700 font-extrabold">· BẢO HIỂM UR</span>
                                )}
                              </div>

                              <h4 className="font-display font-bold text-sm text-[#2e1e4b] leading-snug">
                                {res.item.name}
                              </h4>
                              <p className="text-[11px] text-[#4c1d95]/85 leading-snug line-clamp-2">
                                {res.item.tagline}
                              </p>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-pink-200/70 flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-emerald-700">
                              ✓ Đã lưu vào Sổ Tay Bộ Sưu Tập
                            </span>
                            <button
                              type="button"
                              onClick={() => equipItemToMainScreen(res.item)}
                              className={`h-8 px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                                isEquipped
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-95 text-white shadow-2xs'
                              }`}
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>
                                {isEquipped
                                  ? 'Đang ở Màn Hình Chính ✓'
                                  : 'Trang bị ra Màn Hình Chính'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl bg-white/85 border border-pink-200/90 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-[#2e1e4b]">
                        ✨ Vật Phẩm Nổi Bật Trong {currentBanner.name}
                      </h3>
                      <p className="text-xs text-[#6d28d9]">
                        Bấm &ldquo;Mở 1 Hộp Quà&rdquo; hoặc &ldquo;Mở 10 Hộp&rdquo; bên trái để xem hiệu ứng bung nắp hộp quà kawaii pastel!
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {getBannerPool(selectedBannerId)
                      .slice(0, 8)
                      .map((item) => {
                        const rStyle = RARITY_STYLE_MAP[item.rarity];
                        const catMeta = CATEGORY_LABEL_MAP[item.category];
                        const isOwned = ownedItemIdsSet.has(item.id);
                        return (
                          <div
                            key={item.id}
                            className={`rounded-2xl p-3 border bg-gradient-to-br ${rStyle.cardBg} ${rStyle.borderClass} flex items-start gap-3`}
                          >
                            <div className="w-12 h-12 rounded-2xl bg-white/95 border border-pink-200 flex items-center justify-center text-2xl shrink-0">
                              {item.emoji}
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-[#6d28d9]">
                                <span>
                                  {rStyle.stars} · {catMeta.label}
                                </span>
                                {isOwned && (
                                  <span className="text-emerald-700 font-extrabold">Đã có ✓</span>
                                )}
                              </div>
                              <div className="font-display font-bold text-xs sm:text-sm text-[#2e1e4b] truncate">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-[#4c1d95]/80 line-clamp-2 leading-snug">
                                {item.tagline}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: 6 KAWAII BLIND BOXES SHELF (TỰ TAY CHỌN HỘP QUÀ MAY MẮN) */}
      {activeTab === 'blindbox' && (
        <section className="rounded-3xl border-2 border-pink-300 bg-gradient-to-br from-[#fff5fa] via-[#faf5ff] to-[#f0f9ff] p-5 sm:p-6 shadow-md text-[#2e1e4b] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg sm:text-2xl text-[#2e1e4b]">
                🎀 Kệ 6 Hộp Quà Bí Ẩn (Kawaii Pastel Blind Box)
              </h2>
              <p className="text-xs sm:text-sm text-[#5b21b6]/85 mt-0.5">
                Chạm trực tiếp vào bất kỳ hộp quà nào trên kệ để tự tay mở nơ lụa ({currentBanner.singleCostCoins} Xu / hộp · Đang áp dụng tủ quà: <strong>{currentBanner.name}</strong>)
              </p>
            </div>
            <div className="text-xs font-mono-num font-bold text-pink-600">
              Giá mỗi hộp: {currentBanner.singleCostCoins.toLocaleString('vi-VN')} Xu
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {KAWAII_BLIND_BOX_PRESETS.map((box) => {
              const isThisBoxAnimating =
                activeBlindBoxIdx === box.index &&
                (unboxingPhase === 'shaking' || unboxingPhase === 'bursting');

              return (
                <button
                  key={box.index}
                  type="button"
                  disabled={unboxingPhase === 'shaking' || unboxingPhase === 'bursting'}
                  onClick={() => executeGachaPull(1, box)}
                  className={`group rounded-3xl p-4 border-2 bg-white/90 hover:bg-white text-center transition-all cursor-pointer shadow-sm hover:-translate-y-1 flex flex-col items-center justify-between gap-2 ${
                    isThisBoxAnimating
                      ? 'border-pink-500 ring-4 ring-pink-300/70'
                      : 'border-pink-200 hover:border-pink-400'
                  }`}
                >
                  <KawaiiGiftBoxArtwork
                    boxTopColor={box.boxTopColor}
                    boxBodyColor={box.boxBodyColor}
                    ribbonColor={box.ribbonColor}
                    accentHex={box.ribbonColor}
                    phase={isThisBoxAnimating ? unboxingPhase : 'idle'}
                    size="md"
                    charmEmoji={box.charmEmoji}
                  />

                  <div className="space-y-1">
                    <div className="font-display font-bold text-sm sm:text-base text-[#2e1e4b]">
                      {box.emoji} {box.name}
                    </div>
                    <p className="text-[11px] text-[#5b21b6]/80 leading-snug">
                      {box.subtitle}
                    </p>
                  </div>

                  <div className="mt-2 w-full h-10 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-2xs whitespace-nowrap">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isThisBoxAnimating
                        ? 'Đang bung nơ hộp quà...'
                        : `Mở Hộp Này (${currentBanner.singleCostCoins} Xu)`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Show Latest Blind Box Reveal Directly Below */}
          {latestPullResults.length > 0 && (
            <div className="rounded-3xl bg-white/95 border-2 border-pink-300 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display font-bold text-base text-[#2e1e4b]">
                  🎉 Món quà vừa bước ra từ hộp quà của anh:
                </div>
                <button
                  type="button"
                  onClick={() => setRoute('home')}
                  className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Xem ngoài Màn Hình Chính</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {latestPullResults.map((res, idx) => {
                  const rStyle = RARITY_STYLE_MAP[res.item.rarity];
                  const catMeta = CATEGORY_LABEL_MAP[res.item.category];
                  const isEquipped = isItemEquippedOnMainScreen(res.item);
                  return (
                    <div
                      key={`${res.item.id}-bb-${idx}`}
                      className={`tbgm-gacha-card-reveal rounded-2xl p-4 border-2 bg-gradient-to-br ${rStyle.cardBg} ${rStyle.borderClass} flex flex-col justify-between gap-3`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-14 h-14 rounded-2xl bg-white border border-pink-200 flex items-center justify-center text-3xl shrink-0">
                          {res.item.emoji}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-[11px] font-extrabold text-pink-600">
                            {rStyle.stars} · {catMeta.label} {res.isNew ? '· MỚI SỞ HỮU!' : ''}
                          </div>
                          <h4 className="font-display font-bold text-base text-[#2e1e4b]">
                            {res.item.name}
                          </h4>
                          <p className="text-xs text-[#4c1d95]/85 leading-relaxed">
                            {res.item.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-pink-200/70 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-emerald-700">
                          ✓ Đã ghi vào Sổ Tay Bộ Sưu Tập
                        </span>
                        <button
                          type="button"
                          onClick={() => equipItemToMainScreen(res.item)}
                          className={`h-8 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
                            isEquipped
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            {isEquipped
                              ? 'Đang ở Màn Hình Chính ✓'
                              : 'Trang bị ra Màn Hình Chính'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: SỔ TAY BỘ SƯU TẬP (HANDBOOK) & PHÒNG TRANG BỊ MÀN HÌNH CHÍNH */}
      {activeTab === 'catalog' && (
        <section className="space-y-5">
          {/* Rarity Drop Rates Summary Card */}
          <div className="rounded-3xl border-2 border-pink-300 bg-white/95 p-4 sm:p-5 shadow-xs text-[#2e1e4b] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base sm:text-lg text-[#2e1e4b]">
                📊 Bảng Tỉ Lệ Rơi Hộp Quà May Mắn (Cam kết 100% UR ở lượt {PITY_THRESHOLD_UR})
              </h2>
              <span className="text-xs font-mono-num font-bold text-pink-600">
                Tổng 57 vật phẩm độc quyền
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {KAWAII_GACHA_RARITY_RATES.map((r) => (
                <div
                  key={r.rarity}
                  className={`p-3 rounded-2xl border ${r.badgeBorder} ${r.badgeBg} flex items-center justify-between gap-2`}
                >
                  <div className={`text-xs font-extrabold ${r.badgeText}`}>{r.starsLabel}</div>
                  <div className="font-mono-num font-extrabold text-sm sm:text-base text-[#2e1e4b]">
                    {r.ratePercent}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          <KawaiiGachaHandbookPanel
            onGoToGachaStage={() => setActiveTab('machine')}
            onGoToMainScreen={() => setRoute('home')}
          />
        </section>
      )}

      {/* TAB 4: PULL HISTORY */}
      {activeTab === 'history' && (
        <section className="rounded-3xl border-2 border-pink-300 bg-white/95 p-5 sm:p-6 shadow-md text-[#2e1e4b] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base sm:text-xl text-[#2e1e4b]">
                📜 Nhật Ký Mở Hộp Quà May Mắn ({gachaState.totalPulls} lượt đã mở)
              </h2>
              <p className="text-xs text-[#6d28d9]">
                Lưu trữ 60 lần mở hộp quà gần nhất của anh tại Tiệm Bánh Giấc Mơ.
              </p>
            </div>
          </div>

          {gachaState.history.length === 0 ? (
            <div className="p-10 rounded-3xl border border-dashed border-pink-300 text-center space-y-2">
              <div className="text-4xl">🎁</div>
              <div className="font-bold text-sm text-[#2e1e4b]">
                Chưa có lịch sử mở hộp quà nào
              </div>
              <p className="text-xs text-[#6d28d9]">
                Hãy quay sang mục Sân Khấu Gacha hoặc Kệ 6 Hộp Quà Bí Ẩn để mở hộp quà đầu tiên nhé!
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {gachaState.history.map((rec) => {
                const catMeta = CATEGORY_LABEL_MAP[rec.category];
                return (
                  <div
                    key={rec.id}
                    className="p-3 rounded-2xl bg-pink-50/60 border border-pink-200 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-white border border-pink-200 flex items-center justify-center text-xl shrink-0">
                        {rec.emoji}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-[#2e1e4b] truncate">
                          {rec.name}{' '}
                          {rec.isNew && (
                            <span className="text-[10px] font-extrabold text-rose-600">
                              · MỚI!
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#6d28d9] truncate">
                          {catMeta.label} · {rec.bannerName} ·{' '}
                          {new Date(rec.pulledAt).toLocaleString('vi-VN')}
                        </div>
                      </div>
                    </div>

                    <span className="text-xs font-extrabold text-[#4c1d95] shrink-0">
                      {RARITY_STYLE_MAP[rec.rarity].stars}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default KawaiiGachaPavilionView;
