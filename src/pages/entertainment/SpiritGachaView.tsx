import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Coins,
  Gift,
  Heart,
  History,
  Lock,
  Search,
  Sparkles,
  Star,
  X,
  Zap,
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
import { getLocalDateKey } from '../../data/entertainmentData';
import {
  hasAdoptedSpiritSpecies,
  MAX_SPIRITS,
  normalizeSpiritSpeciesKey,
  type SpiritRarity,
} from '../../data/spiritCatalog';
import {
  createSpiritPetFromGachaEntry,
  KAWAII_SPIRIT_CAPSULES,
  type PersistedSpiritGachaState,
  PITY_THRESHOLD_LEGENDARY,
  readPersistedSpiritGachaState,
  rollSingleSpiritEntry,
  SPIRIT_GACHA_BANNERS,
  SPIRIT_GACHA_POOL,
  SPIRIT_RARITY_META,
  SPIRIT_RARITY_ORDER,
  type SpiritCapsuleShell,
  type SpiritGachaBannerId,
  type SpiritGachaEntry,
  type SpiritGachaPullLog,
  type SpiritHandbookRecord,
  type SpiritOpeningStyle,
  writePersistedSpiritGachaState,
} from '../../data/spiritGachaData';
import type {
  CandyTier,
  EntertainmentState,
  KonpeitoTier,
  SpiritPet,
  StarTier,
} from '../../types';
import { triggerSweetMissionEffect } from '../../utils/confetti';
import { bakeryAudio } from '../../utils/helpers';
import spiritGachaHeroImg from '../../assets/images/spirit_gacha_hero_1797095755872.jpg';
import spiritHandbookCrestImg from '../../assets/images/spirit_handbook_crest_1797095748992.jpg';

interface SpiritGachaViewProps {
  onBack: () => void;
  embedded?: boolean;
}

type PayCurrency = 'dream' | 'candy' | 'star';
type SpiritViewTab = 'gacha' | 'handbook' | 'history';
type HatchPhase = 'idle' | 'shaking' | 'cracking' | 'revealed';

interface PullDisplayCard {
  entry: SpiritGachaEntry;
  isNewToHandbook: boolean;
  bondStarsAfter: number;
  triggeredPity: boolean;
  duplicateBonusCoins: number;
  adoptedIntoSanctuary: boolean;
}

const KawaiiSpiritEggSvg: React.FC<{
  shell: SpiritCapsuleShell;
  phase: HatchPhase;
  accentHex: string;
}> = ({ shell, phase, accentHex }) => {
  const isWobbling = phase === 'shaking';
  const isCracking = phase === 'cracking';

  return (
    <div className="relative mx-auto w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center select-none">
      {/* Radial glow aura */}
      <div
        className="pointer-events-none absolute inset-2 rounded-full transition-transform duration-300"
        style={{
          background: `radial-gradient(circle, ${accentHex}4d 0%, ${shell.topColor}40 50%, transparent 72%)`,
          transform: isCracking ? 'scale(1.3)' : isWobbling ? 'scale(1.12)' : 'scale(1)',
        }}
        aria-hidden="true"
      />

      {(isWobbling || isCracking) && (
        <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
          {[
            { left: '8%', top: '14%', sym: '✨', delay: '0s' },
            { left: '84%', top: '12%', sym: '💖', delay: '0.07s' },
            { left: '10%', top: '76%', sym: '🌸', delay: '0.13s' },
            { left: '82%', top: '76%', sym: '⭐', delay: '0.05s' },
            { left: '47%', top: '-4%', sym: shell.eggEmoji, delay: '0.03s' },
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

      <svg
        width="172"
        height="172"
        viewBox="0 0 160 160"
        fill="none"
        aria-hidden="true"
        className={
          isWobbling || isCracking ? 'tbgm-egg-wobble' : 'tbgm-gacha-box-idle'
        }
      >
        {/* Ground shadow */}
        <ellipse cx="80" cy="144" rx="44" ry="8" fill={accentHex} opacity="0.22" />

        {/* Egg Main Base */}
        <path
          d="M80 22 C52 22, 34 62, 34 94 C34 123, 53 140, 80 140 C107 140, 126 123, 126 94 C126 62, 108 22, 80 22 Z"
          fill={shell.bodyColor}
          stroke={shell.ribbonColor}
          strokeWidth="3.5"
        />

        {/* Pastel Top Cap Accent (pops off on cracking phase!) */}
        <g className={isCracking ? 'tbgm-egg-cap-pop' : ''}>
          <path
            d="M80 22 C58 22, 43 44, 38 68 Q56 76 70 67 T96 68 T122 68 C117 44, 102 22, 80 22 Z"
            fill={shell.topColor}
            stroke={shell.ribbonColor}
            strokeWidth="3"
          />
          <circle cx="66" cy="44" r="5" fill="#ffffff" opacity="0.7" />
          <circle cx="96" cy="48" r="3.8" fill={shell.spotColor} opacity="0.65" />
          <circle cx="80" cy="33" r="4" fill="#fde047" opacity="0.9" />
        </g>

        {/* Cute Pastel Egg Spots */}
        <circle cx="50" cy="108" r="6" fill={shell.topColor} opacity="0.85" />
        <circle cx="110" cy="112" r="5.5" fill={shell.topColor} opacity="0.85" />
        <circle cx="60" cy="126" r="4" fill={shell.spotColor} opacity="0.55" />
        <circle cx="100" cy="86" r="4" fill={shell.spotColor} opacity="0.55" />

        {/* Kawaii Face on Egg */}
        <circle cx="64" cy="96" r="3.4" fill="#3b1d5e" />
        <circle cx="96" cy="96" r="3.4" fill="#3b1d5e" />
        <circle cx="62.8" cy="94.7" r="1.15" fill="#ffffff" />
        <circle cx="94.8" cy="94.7" r="1.15" fill="#ffffff" />
        <ellipse cx="56" cy="102" rx="4.5" ry="2.4" fill="#f43f5e" opacity="0.45" />
        <ellipse cx="104" cy="102" rx="4.5" ry="2.4" fill="#f43f5e" opacity="0.45" />
        <path
          d="M75 100 Q80 105 85 100"
          stroke="#3b1d5e"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Satin Bow Charm at Egg Waist */}
        <path
          d="M80 116 C69 109, 58 113, 61 121 C63 127, 73 123, 80 118 Z"
          fill={shell.ribbonColor}
        />
        <path
          d="M80 116 C91 109, 102 113, 99 121 C97 127, 87 123, 80 118 Z"
          fill={shell.ribbonColor}
        />
        <circle cx="80" cy="117" r="4.5" fill="#fde047" stroke={shell.ribbonColor} strokeWidth="2" />

        {/* Glowing Crack Zig-Zag Lines during cracking */}
        {isCracking && (
          <g className="tbgm-egg-crack-pulse">
            <path
              d="M44 74 L58 84 L68 72 L82 86 L96 73 L114 82"
              stroke="#fbbf24"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M44 74 L58 84 L68 72 L82 86 L96 73 L114 82"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        )}

        {/* Sparkle Stars */}
        <path
          d="M24 28 L26.5 34 L32.5 36.5 L26.5 39 L24 45 L21.5 39 L15.5 36.5 L21.5 34 Z"
          fill="#fbbf24"
        />
        <path
          d="M134 24 L136 29 L141 31 L136 33 L134 38 L132 33 L127 31 L132 29 Z"
          fill="#f472b6"
        />
      </svg>
    </div>
  );
};

const KawaiiSpiritGiftBoxSvg: React.FC<{
  shell: SpiritCapsuleShell;
  phase: HatchPhase;
  accentHex: string;
}> = ({ shell, phase, accentHex }) => {
  const isShaking = phase === 'shaking';
  const isBursting = phase === 'cracking';

  return (
    <div className="relative mx-auto w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center select-none">
      <div
        className="pointer-events-none absolute inset-2 rounded-full transition-transform duration-300"
        style={{
          background: `radial-gradient(circle, ${accentHex}50 0%, ${shell.topColor}45 48%, transparent 72%)`,
          transform: isBursting ? 'scale(1.32)' : isShaking ? 'scale(1.12)' : 'scale(1)',
        }}
        aria-hidden="true"
      />

      {(isShaking || isBursting) && (
        <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
          {[
            { left: '8%', top: '12%', sym: '✨', delay: '0s' },
            { left: '84%', top: '10%', sym: '💖', delay: '0.08s' },
            { left: '12%', top: '76%', sym: '🌸', delay: '0.14s' },
            { left: '82%', top: '74%', sym: '⭐', delay: '0.06s' },
            { left: '48%', top: '-4%', sym: shell.boxEmoji, delay: '0.04s' },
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

      <svg
        width="172"
        height="172"
        viewBox="0 0 160 160"
        fill="none"
        aria-hidden="true"
        className={isShaking || isBursting ? 'tbgm-gacha-box-shake' : 'tbgm-gacha-box-idle'}
      >
        <ellipse cx="80" cy="144" rx="48" ry="8" fill={accentHex} opacity="0.22" />
        <rect
          x="30"
          y="68"
          width="100"
          height="68"
          rx="16"
          fill={shell.bodyColor}
          stroke={shell.ribbonColor}
          strokeWidth="3.5"
        />
        <circle cx="48" cy="90" r="4.5" fill={shell.topColor} opacity="0.85" />
        <circle cx="112" cy="92" r="4.5" fill={shell.topColor} opacity="0.85" />
        <rect x="71" y="68" width="18" height="68" fill={shell.ribbonColor} opacity="0.92" />
        <rect x="30" y="95" width="100" height="12" fill={shell.ribbonColor} opacity="0.85" />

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

        <g className={isBursting ? 'tbgm-gacha-lid-fly' : ''}>
          <path
            d="M80 48 C64 24, 38 26, 42 44 C45 56, 66 54, 80 48 Z"
            fill={shell.ribbonColor}
            stroke="#ffffff"
            strokeWidth="2"
          />
          <path
            d="M80 48 C96 24, 122 26, 118 44 C115 56, 94 54, 80 48 Z"
            fill={shell.ribbonColor}
            stroke="#ffffff"
            strokeWidth="2"
          />
          <rect
            x="22"
            y="48"
            width="116"
            height="24"
            rx="11"
            fill={shell.topColor}
            stroke={shell.ribbonColor}
            strokeWidth="3.5"
          />
          <path
            d="M26 70 Q35 76 44 70 T62 70 T80 70 T98 70 T116 70 T134 70"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <rect x="71" y="48" width="18" height="24" rx="3" fill={shell.ribbonColor} />
          <circle cx="80" cy="48" r="9" fill="#fde047" stroke={shell.ribbonColor} strokeWidth="2.5" />
        </g>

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

export const SpiritGachaView: React.FC<SpiritGachaViewProps> = ({
  onBack,
  embedded = false,
}) => {
  const {
    entertainment,
    updateEntertainment,
    rewardActivity,
    pushToast,
    castSparkleMagicBurst,
  } = useBakery();

  const [activeTab, setActiveTab] = useState<SpiritViewTab>('gacha');
  const [selectedBannerId, setSelectedBannerId] =
    useState<SpiritGachaBannerId>('banner-spirit-all');
  const [payCurrency, setPayCurrency] = useState<PayCurrency>('dream');
  const [openingStyle, setOpeningStyle] = useState<SpiritOpeningStyle>('egg');
  const [selectedShellIdx, setSelectedShellIdx] = useState<number>(0);
  const [skipAnimation, setSkipAnimation] = useState<boolean>(false);

  const [hatchPhase, setHatchPhase] = useState<HatchPhase>('idle');
  const [latestPulls, setLatestPulls] = useState<PullDisplayCard[]>([]);
  const [gachaState, setGachaState] = useState<PersistedSpiritGachaState>(() =>
    readPersistedSpiritGachaState()
  );

  // Handbook Filters & Detail Modal
  const [handbookSearch, setHandbookSearch] = useState('');
  const [handbookRarityFilter, setHandbookRarityFilter] = useState<'all' | SpiritRarity>('all');
  const [handbookStatusFilter, setHandbookStatusFilter] = useState<
    'all' | 'unlocked' | 'locked' | 'favorite'
  >('all');
  const [inspectEntry, setInspectEntry] = useState<SpiritGachaEntry | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [crestImgFailed, setCrestImgFailed] = useState(false);

  const timersRef = useRef<number[]>([]);
  const pendingRevealFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    if (!inspectEntry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectEntry(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectEntry]);

  // Sync any spirits already adopted in sanctuary into Sổ Tay Linh Thú automatically
  useEffect(() => {
    if (entertainment.spirits.length === 0) return;
    setGachaState((prev) => {
      let changed = false;
      const nextMap = { ...prev.unlockedBySpecies };
      for (const sp of entertainment.spirits) {
        const key = normalizeSpiritSpeciesKey(sp.species);
        const match = SPIRIT_GACHA_POOL.find(
          (entry) => normalizeSpiritSpeciesKey(entry.species) === key
        );
        if (match && !nextMap[key]) {
          changed = true;
          nextMap[key] = {
            speciesKey: key,
            entryId: match.id,
            species: match.species,
            pullCount: 1,
            bondStars: 1,
            firstObtainedAt: new Date(sp.adoptedAt || Date.now()).toISOString(),
            lastObtainedAt: new Date().toISOString(),
            favorite: Boolean(sp.favorite),
          };
        }
      }
      if (!changed) return prev;
      const nextState: PersistedSpiritGachaState = {
        ...prev,
        unlockedBySpecies: nextMap,
      };
      writePersistedSpiritGachaState(nextState);
      return nextState;
    });
  }, [entertainment.spirits]);

  const currentBanner = useMemo(
    () =>
      SPIRIT_GACHA_BANNERS.find((b) => b.id === selectedBannerId) ||
      SPIRIT_GACHA_BANNERS[0],
    [selectedBannerId]
  );

  const currentShell =
    KAWAII_SPIRIT_CAPSULES[selectedShellIdx] || KAWAII_SPIRIT_CAPSULES[0];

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
      ? 'Xu Giấc Mơ'
      : payCurrency === 'candy'
        ? 'Xu Kẹo Ngọt'
        : 'Xu Ánh Sao';

  const todayKey = getLocalDateKey(new Date());
  const canClaimDailyCoins = gachaState.dailyFreeCoinsDate !== todayKey;

  const unlockedCount = useMemo(
    () =>
      SPIRIT_GACHA_POOL.filter((entry) =>
        Boolean(gachaState.unlockedBySpecies[normalizeSpiritSpeciesKey(entry.species)])
      ).length,
    [gachaState.unlockedBySpecies]
  );

  const rarityBreakdown = useMemo(() => {
    return SPIRIT_RARITY_ORDER.map((rarity) => {
      const total = SPIRIT_GACHA_POOL.filter((e) => e.rarity === rarity).length;
      const owned = SPIRIT_GACHA_POOL.filter(
        (e) =>
          e.rarity === rarity &&
          Boolean(gachaState.unlockedBySpecies[normalizeSpiritSpeciesKey(e.species)])
      ).length;
      return {
        rarity,
        meta: SPIRIT_RARITY_META[rarity],
        total,
        owned,
      };
    });
  }, [gachaState.unlockedBySpecies]);

  const filteredHandbookEntries = useMemo(() => {
    const q = handbookSearch.trim().toLowerCase();
    return SPIRIT_GACHA_POOL.filter((entry) => {
      const key = normalizeSpiritSpeciesKey(entry.species);
      const record = gachaState.unlockedBySpecies[key];
      if (handbookRarityFilter !== 'all' && entry.rarity !== handbookRarityFilter) {
        return false;
      }
      if (handbookStatusFilter === 'unlocked' && !record) return false;
      if (handbookStatusFilter === 'locked' && record) return false;
      if (handbookStatusFilter === 'favorite' && !record?.favorite) return false;
      if (!q) return true;
      return (
        entry.species.toLowerCase().includes(q) ||
        entry.defaultName.toLowerCase().includes(q) ||
        entry.element.toLowerCase().includes(q) ||
        entry.code.toLowerCase().includes(q)
      );
    });
  }, [
    gachaState.unlockedBySpecies,
    handbookRarityFilter,
    handbookSearch,
    handbookStatusFilter,
  ]);

  const deductAccumulatedCoins = (
    prev: EntertainmentState,
    cost: number,
    currency: PayCurrency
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

  const handleClaimDailyCoins = () => {
    if (!canClaimDailyCoins) return;
    updateEntertainment((prev) => {
      const nextDream = DREAM_TIERS.reduce(
        (acc, t) => {
          acc[t] = getDreamTierBalance(t, prev);
          return acc;
        },
        { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
      );
      nextDream.A = (nextDream.A || 0) + 1200;
      const nextCandy = {
        ...DEFAULT_CANDY_BALANCES,
        ...(prev.candyBalances || {}),
        F: getCandyTierBalance('F', prev) + 1200,
      };
      const nextStar = {
        ...DEFAULT_STAR_BALANCES,
        ...(prev.starBalances || {}),
        F: getStarTierBalance('F', prev) + 1200,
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

    const nextState: PersistedSpiritGachaState = {
      ...gachaState,
      dailyFreeCoinsDate: todayKey,
    };
    setGachaState(nextState);
    writePersistedSpiritGachaState(nextState);
    bakeryAudio.playLuckyBoxRevealChime(true);
    pushToast(
      '🥚 Đã nhận +1.200 Xu Giấc Mơ, +1.200 Xu Kẹo Ngọt & +1.200 Xu Ánh Sao ấp trứng Linh Thú hôm nay!',
      'sparkle'
    );
  };

  const executeSpiritPull = (pullCount: 1 | 10) => {
    if (hatchPhase === 'shaking' || hatchPhase === 'cracking') return;

    const cost =
      pullCount === 10
        ? currentBanner.tenPullCostCoins
        : currentBanner.singleCostCoins;

    if (activeCurrencyBalance < cost) {
      pushToast(
        `Bạn cần ${cost.toLocaleString('vi-VN')} ${activeCurrencyLabel}. Hãy bấm "Nhận +1.200 Xu Miễn Phí Hôm Nay" ở trên hoặc chơi minigame để gom Xu nhé!`,
        'error'
      );
      return;
    }

    setLatestPulls([]);
    bakeryAudio.playChime(783.99);

    const finalizePull = () => {
      pendingRevealFnRef.current = null;
      let runningPity = gachaState.pityCounter;
      const rolledList: Array<{
        entry: SpiritGachaEntry;
        triggeredPity: boolean;
      }> = [];
      let hasEpicOrLegendary = false;

      for (let i = 0; i < pullCount; i += 1) {
        const forceEpicOnLast = pullCount === 10 && i === 9 && !hasEpicOrLegendary;
        const rolled = rollSingleSpiritEntry({
          bannerId: currentBanner.id,
          currentPity: runningPity,
          forceMinRarity: forceEpicOnLast ? 'Sử Thi' : undefined,
        });
        runningPity = rolled.nextPity;
        if (rolled.entry.rarity === 'Sử Thi' || rolled.entry.rarity === 'Huyền Thoại') {
          hasEpicOrLegendary = true;
        }
        rolledList.push({
          entry: rolled.entry,
          triggeredPity: rolled.triggeredPity,
        });
      }

      const nowIso = new Date().toISOString();
      const nextHandbookMap: Record<string, SpiritHandbookRecord> = {
        ...gachaState.unlockedBySpecies,
      };
      const displayCards: PullDisplayCard[] = [];
      const newLogs: SpiritGachaPullLog[] = [];

      // Calculate duplicate bonuses & handbook updates cleanly
      let totalDuplicateBonusCoins = 0;
      const existingSanctuaryKeys = new Set(
        entertainment.spirits.map((sp) => normalizeSpiritSpeciesKey(sp.species))
      );
      let projectedSanctuaryCount = entertainment.spirits.length;

      rolledList.forEach(({ entry, triggeredPity }, idx) => {
        const speciesKey = normalizeSpiritSpeciesKey(entry.species);
        const existingRecord = nextHandbookMap[speciesKey];
        const isNewToHandbook = !existingRecord;
        const nextPullCount = (existingRecord?.pullCount || 0) + 1;
        const bondStarsAfter = Math.min(5, nextPullCount);

        nextHandbookMap[speciesKey] = {
          speciesKey,
          entryId: entry.id,
          species: entry.species,
          pullCount: nextPullCount,
          bondStars: bondStarsAfter,
          firstObtainedAt: existingRecord?.firstObtainedAt || nowIso,
          lastObtainedAt: nowIso,
          favorite: existingRecord?.favorite || entry.rarity === 'Huyền Thoại',
        };

        const alreadyInSanctuary = existingSanctuaryKeys.has(speciesKey);
        let adoptedNow = false;
        let duplicateBonusCoins = 0;

        if (!alreadyInSanctuary && projectedSanctuaryCount < MAX_SPIRITS) {
          existingSanctuaryKeys.add(speciesKey);
          projectedSanctuaryCount += 1;
          adoptedNow = true;
        } else {
          duplicateBonusCoins = SPIRIT_RARITY_META[entry.rarity].duplicateCoinBonus;
          totalDuplicateBonusCoins += duplicateBonusCoins;
        }

        displayCards.push({
          entry,
          isNewToHandbook,
          bondStarsAfter,
          triggeredPity,
          duplicateBonusCoins,
          adoptedIntoSanctuary: adoptedNow,
        });

        newLogs.push({
          id: `spg-${Date.now()}-${idx}`,
          entryId: entry.id,
          species: entry.species,
          defaultName: entry.defaultName,
          emoji: entry.emoji,
          rarity: entry.rarity,
          rarityEn: entry.rarityEn,
          bannerId: currentBanner.id,
          bannerName: currentBanner.name,
          openingStyle,
          isNew: isNewToHandbook,
          bondStarsAfter,
          triggeredPity,
          pulledAt: nowIso,
        });
      });

      // Apply coin deduction, duplicate cashback, and sanctuary adoption/EXP boost in one atomic update
      updateEntertainment((prev) => {
        const afterDeduct = deductAccumulatedCoins(prev, cost, payCurrency);
        const workingSpirits: SpiritPet[] = [...afterDeduct.spirits];
        let nextActiveSpiritId = afterDeduct.activeSpiritId;

        rolledList.forEach(({ entry }, idx) => {
          const speciesKey = normalizeSpiritSpeciesKey(entry.species);
          const existingIdx = workingSpirits.findIndex(
            (sp) => normalizeSpiritSpeciesKey(sp.species) === speciesKey
          );

          if (existingIdx >= 0) {
            const target = workingSpirits[existingIdx];
            const bonusExp = entry.rarity === 'Huyền Thoại' ? 95 : 45;
            const totalExp = target.exp + bonusExp;
            const gainedLevels = Math.floor(totalExp / 100);
            workingSpirits[existingIdx] = {
              ...target,
              level: target.level + gainedLevels,
              exp: totalExp % 100,
              affection: Math.min(100, target.affection + 15),
              mood: Math.min(100, (typeof target.mood === 'number' ? target.mood : 90) + 12),
            };
          } else if (workingSpirits.length < MAX_SPIRITS) {
            const payload = createSpiritPetFromGachaEntry(entry);
            const created: SpiritPet = {
              ...payload,
              id: `spirit-gacha-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
              adoptedAt: Date.now() + idx,
            };
            workingSpirits.push(created);
            if (!nextActiveSpiritId || entry.rarity === 'Huyền Thoại') {
              nextActiveSpiritId = created.id;
            }
          }
        });

        // Refund bonus Xu Giấc Mơ for duplicate pulls or full sanctuary
        const nextDreamBalances = DREAM_TIERS.reduce(
          (acc, t) => {
            acc[t] = getDreamTierBalance(t, afterDeduct);
            return acc;
          },
          { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
        );
        if (totalDuplicateBonusCoins > 0) {
          nextDreamBalances.A = (nextDreamBalances.A || 0) + totalDuplicateBonusCoins;
        }

        return {
          ...afterDeduct,
          spirits: workingSpirits,
          activeSpiritId: nextActiveSpiritId,
          coins: nextDreamBalances.A,
          dreamBalances: nextDreamBalances,
        };
      });

      const nextPersisted: PersistedSpiritGachaState = {
        ...gachaState,
        pityCounter: runningPity,
        totalPulls: gachaState.totalPulls + pullCount,
        unlockedBySpecies: nextHandbookMap,
        history: [...newLogs, ...gachaState.history].slice(0, 80),
      };
      setGachaState(nextPersisted);
      writePersistedSpiritGachaState(nextPersisted);

      setLatestPulls(displayCards);
      setHatchPhase('revealed');

      const hasLegendary = displayCards.some((c) => c.entry.rarity === 'Huyền Thoại');
      const hasEpicOrHigh = displayCards.some(
        (c) => c.entry.rarity === 'Sử Thi' || c.entry.rarity === 'Huyền Thoại'
      );
      bakeryAudio.playLuckyBoxRevealChime(hasEpicOrHigh);

      if (hasLegendary) {
        triggerSweetMissionEffect({
          questTitle: `Nở Trứng Huyền Thoại · ${currentBanner.name}`,
          dreamTotal: 150,
          candyTotal: 80,
          starTotal: 40,
          rewardExp: pullCount === 10 ? 400 : 370,
        });
        castSparkleMagicBurst({ x: 0.5, y: 0.4 }, '🥚✦ Linh Thú Huyền Thoại Nở Rộ! ✨');
      }

      const newlyAdoptedCount = displayCards.filter((c) => c.adoptedIntoSanctuary).length;
      rewardActivity({
        locationId: 'gacha-linh-thu',
        coins: pullCount === 10 ? 100 : 35,
        exp: pullCount === 10 ? 400 : 365,
        spiritExp: 40,
        toastText:
          pullCount === 10
            ? `🥚 Đã quay 10 Linh Thú! (${newlyAdoptedCount} bé mới về vườn · +${totalDuplicateBonusCoins} Xu sao tích lũy)`
            : `${displayCards[0].entry.emoji} Nhận bé ${displayCards[0].entry.species} (${SPIRIT_RARITY_META[displayCards[0].entry.rarity].rarityEn})!`,
      });
    };

    if (skipAnimation) {
      finalizePull();
      return;
    }

    pendingRevealFnRef.current = finalizePull;
    setHatchPhase('shaking');

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const t1 = window.setTimeout(() => {
      setHatchPhase('cracking');
      bakeryAudio.playChime(1046.5);
    }, 560);

    const t2 = window.setTimeout(() => {
      finalizePull();
    }, 1080);

    timersRef.current = [t1, t2];
  };

  const handleTapFastHatch = () => {
    if (hatchPhase !== 'shaking' && hatchPhase !== 'cracking') return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (pendingRevealFnRef.current) {
      pendingRevealFnRef.current();
    }
  };

  const handleToggleFavorite = (entry: SpiritGachaEntry) => {
    const key = normalizeSpiritSpeciesKey(entry.species);
    const existing = gachaState.unlockedBySpecies[key];
    if (!existing) return;
    const nextFav = !existing.favorite;
    const nextState: PersistedSpiritGachaState = {
      ...gachaState,
      unlockedBySpecies: {
        ...gachaState.unlockedBySpecies,
        [key]: { ...existing, favorite: nextFav },
      },
    };
    setGachaState(nextState);
    writePersistedSpiritGachaState(nextState);
    updateEntertainment((prev) => ({
      ...prev,
      spirits: prev.spirits.map((sp) =>
        normalizeSpiritSpeciesKey(sp.species) === key ? { ...sp, favorite: nextFav } : sp
      ),
    }));
  };

  const handleSetActiveOrAdopt = (entry: SpiritGachaEntry) => {
    const key = normalizeSpiritSpeciesKey(entry.species);
    const unlocked = Boolean(gachaState.unlockedBySpecies[key]);
    if (!unlocked) {
      pushToast('Hãy quay Gacha để mở khóa bé Linh Thú này trước nhé!', 'info');
      return;
    }
    const existingSanctuary = entertainment.spirits.find(
      (sp) => normalizeSpiritSpeciesKey(sp.species) === key
    );
    if (existingSanctuary) {
      updateEntertainment((prev) => ({
        ...prev,
        activeSpiritId: existingSanctuary.id,
      }));
      bakeryAudio.playChime(987.77);
      pushToast(
        `${entry.emoji} Đã chọn "${existingSanctuary.name}" làm Linh Thú đồng hành chính!`,
        'sparkle'
      );
      return;
    }

    if (entertainment.spirits.length >= MAX_SPIRITS) {
      pushToast(
        `Vườn Linh Thú đã đủ ${MAX_SPIRITS}/${MAX_SPIRITS} bé, nhưng bé vẫn được lưu vĩnh viễn trong Sổ Tay Linh Thú!`,
        'info'
      );
      return;
    }

    const payload = createSpiritPetFromGachaEntry(entry);
    const created: SpiritPet = {
      ...payload,
      id: `spirit-hb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      adoptedAt: Date.now(),
    };
    updateEntertainment((prev) => ({
      ...prev,
      spirits: [...prev.spirits, created],
      activeSpiritId: created.id,
    }));
    bakeryAudio.playChime(1046.5);
    pushToast(
      `${entry.emoji} Đã đón bé "${created.name}" từ Sổ Tay vào vườn Linh Thú đồng hành!`,
      'sparkle'
    );
  };

  return (
    <div className={embedded ? 'space-y-5 pb-4' : 'space-y-6 pb-20'}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!embedded ? (
          <button
            type="button"
            onClick={onBack}
            className="h-10 px-4 rounded-full border border-[var(--tbgm-border)] bg-white/90 hover:border-pink-400 text-xs sm:text-sm font-bold text-[var(--tbgm-text)] inline-flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Góc Giải Trí</span>
          </button>
        ) : (
          <div className="text-xs font-bold text-pink-700">
            🥚 Vườn Ấp Trứng &amp; Gacha Linh Thú Kawaii
          </div>
        )}

        <button
          type="button"
          onClick={handleClaimDailyCoins}
          disabled={!canClaimDailyCoins}
          className={`h-10 px-4 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap ${
            canClaimDailyCoins
              ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 text-white shadow-sm hover:opacity-95 cursor-pointer'
              : 'border border-emerald-300 bg-emerald-50 text-emerald-800 cursor-default'
          }`}
        >
          {canClaimDailyCoins ? (
            <>
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Nhận +1.200 Xu Ấp Trứng Miễn Phí</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Đã nhận quà Xu hôm nay</span>
            </>
          )}
        </button>
      </div>

      {/* Kawaii Hero Showcase */}
      <section className="rounded-3xl border-2 border-pink-300/90 bg-gradient-to-br from-[#fff3f8] via-[#f8eeff] to-[#eef8ff] overflow-hidden shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] items-center">
          <div className="p-5 sm:p-7 space-y-4 text-[#2e1e4b]">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-pink-600">
              VƯỜN ẤP TRỨNG &amp; HỘP QUÀ LINH THÚ · TIỆM BÁNH GIẤC MƠ
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl leading-tight text-[#2e1e4b]">
              Gacha Linh Thú Kawaii &amp; Sổ Tay Bộ Sưu Tập
            </h1>
            <p className="text-xs sm:text-sm text-[#4c1d95]/90 leading-relaxed max-w-xl">
              Dùng <strong>Xu tích lũy</strong> để quay trứng thần kỳ hoặc mở hộp quà nơ lụa kawaii, triệu hồi{' '}
              <strong>{SPIRIT_GACHA_POOL.length} loài Linh Thú</strong> thuộc 4 bậc hiếm{' '}
              <strong>Common · Rare · Epic · Legendary</strong> và lưu vĩnh viễn vào Sổ Tay Linh Thú!
            </p>

            {/* Clean unboxed summary stats */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-semibold text-[#3b1d5e] pt-1">
              <span className="font-mono-num">
                📖 Sổ Tay: <strong>{unlockedCount}</strong>/{SPIRIT_GACHA_POOL.length} loài
              </span>
              <span className="text-pink-400" aria-hidden="true">·</span>
              <span className="font-mono-num">
                🐉 Đang nuôi: <strong>{entertainment.spirits.length}</strong>/{MAX_SPIRITS} bé
              </span>
              <span className="text-pink-400" aria-hidden="true">·</span>
              <span className="font-mono-num">
                ✨ Bảo hiểm Legendary: <strong>{gachaState.pityCounter}</strong>/{PITY_THRESHOLD_LEGENDARY}
              </span>
            </div>
          </div>

          <div className="relative h-48 sm:h-56 lg:h-full min-h-[190px] bg-gradient-to-br from-pink-100 via-purple-100 to-sky-100">
            {!heroImgFailed ? (
              <img
                src={spiritGachaHeroImg}
                alt="Sảnh Gacha Trứng Thần Kỳ và Hộp Quà Linh Thú Kawaii"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl">
                🥚✨🎁
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#fff3f8]/45 via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Accumulated Coin Currency Selector + Pity Meter */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-sm sm:text-base text-[var(--tbgm-text)] flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>Chọn loại Xu tích lũy để quay thưởng</span>
            </h2>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Hệ thống tự động trừ cộng gộp từ các bậc xu bạn đang tích lũy.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setPayCurrency('dream')}
              className={`px-3 py-2 rounded-2xl border text-left transition-all cursor-pointer ${
                payCurrency === 'dream'
                  ? 'border-pink-400 bg-pink-50/90 shadow-xs ring-2 ring-pink-200'
                  : 'border-[var(--tbgm-border)] bg-white/80 hover:border-pink-300'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-pink-700">
                <KonpeitoIcon tier="A" size="xs" />
                <span className="truncate">Xu Giấc Mơ</span>
              </div>
              <div className="font-mono-num font-bold text-sm sm:text-base text-[#2e1e4b] mt-0.5">
                {totalDreamCoins.toLocaleString('vi-VN')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPayCurrency('candy')}
              className={`px-3 py-2 rounded-2xl border text-left transition-all cursor-pointer ${
                payCurrency === 'candy'
                  ? 'border-rose-400 bg-rose-50/90 shadow-xs ring-2 ring-rose-200'
                  : 'border-[var(--tbgm-border)] bg-white/80 hover:border-rose-300'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-700">
                <CandyIcon tier="F" size="xs" />
                <span className="truncate">Xu Kẹo Ngọt</span>
              </div>
              <div className="font-mono-num font-bold text-sm sm:text-base text-[#2e1e4b] mt-0.5">
                {totalCandyCoins.toLocaleString('vi-VN')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPayCurrency('star')}
              className={`px-3 py-2 rounded-2xl border text-left transition-all cursor-pointer ${
                payCurrency === 'star'
                  ? 'border-amber-400 bg-amber-50/90 shadow-xs ring-2 ring-amber-200'
                  : 'border-[var(--tbgm-border)] bg-white/80 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700">
                <StarIcon tier="F" size="xs" />
                <span className="truncate">Xu Ánh Sao</span>
              </div>
              <div className="font-mono-num font-bold text-sm sm:text-base text-[#2e1e4b] mt-0.5">
                {totalStarCoins.toLocaleString('vi-VN')}
              </div>
            </button>
          </div>
        </div>

        {/* Legendary Pity Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--tbgm-text)]">
              Bảo hiểm chắc chắn trúng <strong>Legendary · Huyền Thoại</strong>
            </span>
            <span className="font-mono-num text-pink-700 font-bold">
              {gachaState.pityCounter} / {PITY_THRESHOLD_LEGENDARY} lượt
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-pink-100 overflow-hidden">
            <div
              className="w-full h-full rounded-full bg-gradient-to-r from-pink-400 via-fuchsia-500 to-amber-400 origin-left transition-transform duration-300 ease-out will-change-transform"
              style={{
                transform: `scaleX(${Math.min(
                  1,
                  Math.max(0, gachaState.pityCounter / PITY_THRESHOLD_LEGENDARY)
                )})`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Main Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('gacha')}
          className={`h-11 px-5 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
            activeTab === 'gacha'
              ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-sm'
              : 'border border-[var(--tbgm-border)] bg-white/90 text-[var(--tbgm-text)] hover:border-pink-300'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>Quay Thưởng &amp; Ấp Trứng</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('handbook')}
          className={`h-11 px-5 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
            activeTab === 'handbook'
              ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-sm'
              : 'border border-[var(--tbgm-border)] bg-white/90 text-[var(--tbgm-text)] hover:border-pink-300'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="font-mono-num">
            Sổ Tay Linh Thú ({unlockedCount}/{SPIRIT_GACHA_POOL.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`h-11 px-5 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
            activeTab === 'history'
              ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-sm'
              : 'border border-[var(--tbgm-border)] bg-white/90 text-[var(--tbgm-text)] hover:border-pink-300'
          }`}
        >
          <History className="w-4 h-4 shrink-0" />
          <span className="font-mono-num">
            Nhật Ký Quay ({gachaState.totalPulls})
          </span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: GACHA MACHINE & KAWAII EGG / GIFT BOX UNBOXING STAGE            */}
      {/* ===================================================================== */}
      {activeTab === 'gacha' && (
        <div className="space-y-6">
          {/* 4 Banner Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {SPIRIT_GACHA_BANNERS.map((banner) => {
              const isSelected = banner.id === selectedBannerId;
              return (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => setSelectedBannerId(banner.id)}
                  className={`rounded-3xl border-2 p-4 text-left transition-all cursor-pointer bg-gradient-to-br ${banner.gradientClass} ${
                    isSelected
                      ? `${banner.borderClass} ring-2 ring-pink-300 shadow-sm -translate-y-0.5`
                      : 'border-white/90 opacity-90 hover:opacity-100 hover:border-pink-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-2xl">{banner.emoji}</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full bg-white/85 text-pink-700">
                      {banner.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#2e1e4b] mt-2 leading-snug">
                    {banner.name}
                  </h3>
                  <p className="text-[11px] text-[#5b21b6]/85 mt-1 line-clamp-2">
                    {banner.subtitle}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono-num font-bold text-pink-700">
                    <span>x1: {banner.singleCostCoins} Xu</span>
                    <span>x10: {banner.tenPullCostCoins} Xu</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Central Kawaii Hatchery / Gift Stage */}
          <section
            className={`rounded-3xl border-2 ${currentBanner.borderClass} bg-gradient-to-br ${currentBanner.gradientClass} p-5 sm:p-7 space-y-5 shadow-sm text-[#2e1e4b]`}
          >
            {/* Opening Style + Shell + Skip Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpeningStyle('egg')}
                  className={`h-9 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    openingStyle === 'egg'
                      ? 'bg-pink-600 text-white shadow-xs'
                      : 'bg-white/85 text-[#3b1d5e] border border-pink-200 hover:border-pink-400'
                  }`}
                >
                  <span>🥚</span>
                  <span>Hiệu ứng Mở Trứng Thần Kỳ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOpeningStyle('giftbox')}
                  className={`h-9 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    openingStyle === 'giftbox'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-white/85 text-[#3b1d5e] border border-purple-200 hover:border-purple-400'
                  }`}
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Hiệu ứng Mở Hộp Quà Nơ Lụa</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {KAWAII_SPIRIT_CAPSULES.map((shell) => (
                  <button
                    key={shell.index}
                    type="button"
                    onClick={() => setSelectedShellIdx(shell.index)}
                    title={shell.name}
                    className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                      selectedShellIdx === shell.index
                        ? 'bg-white text-[#2e1e4b] border-2 border-pink-400 shadow-xs'
                        : 'bg-white/70 text-[#4c1d95] border border-white hover:bg-white'
                    }`}
                  >
                    <span>{openingStyle === 'egg' ? shell.eggEmoji : shell.boxEmoji}</span>
                    <span className="hidden sm:inline">{shell.name.replace('Trứng ', '')}</span>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setSkipAnimation((v) => !v)}
                  aria-pressed={skipAnimation}
                  className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    skipAnimation
                      ? 'bg-amber-100 text-amber-900 border border-amber-400'
                      : 'bg-white/75 text-[#4c1d95] border border-pink-200'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{skipAnimation ? 'Mở nhanh: Bật' : 'Mở nhanh: Tắt'}</span>
                </button>
              </div>
            </div>

            {/* Interactive Egg / Gift Box Stage */}
            <div className="rounded-3xl bg-white/75 border border-white/95 p-5 sm:p-7 flex flex-col items-center text-center space-y-4">
              {openingStyle === 'egg' ? (
                <KawaiiSpiritEggSvg
                  shell={currentShell}
                  phase={hatchPhase}
                  accentHex={currentBanner.accentHex}
                />
              ) : (
                <KawaiiSpiritGiftBoxSvg
                  shell={currentShell}
                  phase={hatchPhase}
                  accentHex={currentBanner.accentHex}
                />
              )}

              <div className="space-y-1 max-w-lg">
                <div className="text-sm sm:text-base font-bold text-[#2e1e4b]">
                  {hatchPhase === 'shaking'
                    ? openingStyle === 'egg'
                      ? '✨ Trứng thần kỳ đang rung lắc phát sáng...'
                      : '🎀 Hộp quà nơ lụa đang rung nhẹ chuẩn bị bung...'
                    : hatchPhase === 'cracking'
                      ? openingStyle === 'egg'
                        ? '💥 Tách vỏ! Linh Thú sắp chào đời!'
                        : '🌟 Bung nắp hộp quà! Ánh sao đang tỏa sáng!'
                      : hatchPhase === 'revealed'
                        ? '🎉 Chúc mừng! Bé Linh Thú đã gia nhập Sổ Tay của bạn!'
                        : `${currentShell.name} · ${currentShell.subtitle}`}
                </div>

                {/* Unboxed rarity rate strip */}
                <div className="text-[11px] font-semibold text-[#5b21b6]/85 font-mono-num">
                  Common 44% · Rare 32% · Epic 18% · Legendary 6% (Quay x10 chắc chắn ≥1 Epic+)
                </div>
              </div>

              {(hatchPhase === 'shaking' || hatchPhase === 'cracking') && (
                <button
                  type="button"
                  onClick={handleTapFastHatch}
                  className="tbgm-spirit-cta-pulse h-10 px-5 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 text-white text-xs sm:text-sm font-bold shadow-sm hover:opacity-95 active:scale-95 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  👆 Chạm để {openingStyle === 'egg' ? 'Đập Vỏ Trứng' : 'Bung Hộp Quà'} Ngay!
                </button>
              )}

              {/* Pull x1 / x10 Buttons */}
              <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm mx-auto pt-1">
                <button
                  type="button"
                  disabled={hatchPhase === 'shaking' || hatchPhase === 'cracking'}
                  onClick={() => executeSpiritPull(1)}
                  className="h-10 px-3 rounded-xl border-2 border-pink-400 bg-white hover:bg-pink-50 text-[#2e1e4b] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs whitespace-nowrap"
                >
                  <span>{openingStyle === 'egg' ? '🥚' : '🎁'} Quay x1</span>
                  <span className="font-mono-num px-1.5 py-0.5 rounded-full bg-pink-100 text-pink-800 text-[11px]">
                    {currentBanner.singleCostCoins} {activeCurrencyLabel}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={hatchPhase === 'shaking' || hatchPhase === 'cracking'}
                  onClick={() => executeSpiritPull(10)}
                  className="h-10 px-3 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 hover:opacity-95 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-sm whitespace-nowrap"
                >
                  <span>✨ Quay x10</span>
                  <span className="font-mono-num px-1.5 py-0.5 rounded-full bg-white/25 text-white text-[11px]">
                    {currentBanner.tenPullCostCoins.toLocaleString('vi-VN')} {activeCurrencyLabel}
                  </span>
                </button>
              </div>
            </div>

            {/* Revealed Pull Result Cards */}
            {latestPulls.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm sm:text-base text-[#2e1e4b]">
                    ✨ Kết quả triệu hồi ({latestPulls.length} Linh Thú)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('handbook')}
                    className="text-xs font-bold text-pink-700 hover:underline cursor-pointer"
                  >
                    Xem toàn bộ trong Sổ Tay Linh Thú →
                  </button>
                </div>

                <div
                  className={`grid gap-3 ${
                    latestPulls.length === 1
                      ? 'grid-cols-1 max-w-sm mx-auto'
                      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                  }`}
                >
                  {latestPulls.map((card, idx) => {
                    const rMeta = SPIRIT_RARITY_META[card.entry.rarity];
                    return (
                      <button
                        key={`${card.entry.id}-${idx}`}
                        type="button"
                        onClick={() => setInspectEntry(card.entry)}
                        style={{ animationDelay: `${idx * 55}ms` }}
                        className={`tbgm-gacha-card-reveal rounded-3xl border-2 ${rMeta.borderClass} bg-gradient-to-br ${rMeta.cardGradient} p-3.5 text-center space-y-2 shadow-sm hover:-translate-y-0.5 transition-transform cursor-pointer`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                          <span className={`px-2 py-0.5 rounded-full ${rMeta.badgeClass}`}>
                            {rMeta.rarityEn}
                          </span>
                          {card.isNewToHandbook ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                              MỚI!
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-mono-num">
                              ★{card.bondStarsAfter}
                            </span>
                          )}
                        </div>

                        <div className="text-4xl sm:text-5xl py-1">{card.entry.emoji}</div>

                        <div>
                          <div className="font-bold text-xs sm:text-sm text-[#2e1e4b] line-clamp-1">
                            {card.entry.species}
                          </div>
                          <div className="text-[11px] font-semibold text-[#5b21b6]/80">
                            {rMeta.starsSymbol} {rMeta.rarityVi} · Hệ {card.entry.element}
                          </div>
                        </div>

                        {card.duplicateBonusCoins > 0 ? (
                          <div className="text-[10px] font-bold text-amber-800 bg-amber-100/80 rounded-xl px-2 py-1 font-mono-num">
                            Trùng loài: +45 EXP bé &amp; +{card.duplicateBonusCoins} Xu
                          </div>
                        ) : (
                          <div className="text-[10px] font-bold text-emerald-800 bg-emerald-100/80 rounded-xl px-2 py-1">
                            Đã vào Sổ Tay &amp; Vườn Linh Thú
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: SỔ TAY LINH THÚ (SPIRIT HANDBOOK)                              */}
      {/* ===================================================================== */}
      {activeTab === 'handbook' && (
        <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-5">
          {/* Handbook Header & Rarity Progress */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl border-2 border-pink-300 bg-pink-50 overflow-hidden shrink-0 flex items-center justify-center">
                {!crestImgFailed ? (
                  <img
                    src={spiritHandbookCrestImg}
                    alt="Biểu tượng Sổ Tay Linh Thú"
                    referrerPolicy="no-referrer"
                    onError={() => setCrestImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl">📖</span>
                )}
              </div>
              <div>
                <h2 className="font-display font-bold text-xl text-[var(--tbgm-text)]">
                  Sổ Tay Linh Thú Tiệm Bánh Giấc Mơ
                </h2>
                <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">
                  Mỗi Linh Thú nhận từ Gacha sẽ được ghi danh vĩnh viễn tại đây. Quay trùng loài để nâng cấp Sao Gắn Kết (★1 → ★5)!
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="font-mono-num font-bold text-xl text-pink-700">
                {unlockedCount} / {SPIRIT_GACHA_POOL.length} loài
              </div>
              <div className="text-xs font-semibold text-[var(--tbgm-muted)] font-mono-num">
                Hoàn thành{' '}
                {Math.round((unlockedCount / Math.max(1, SPIRIT_GACHA_POOL.length)) * 100)}%
              </div>
            </div>
          </div>

          {/* 4 Rarity Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {rarityBreakdown.map(({ rarity, meta, total, owned }) => (
              <button
                key={rarity}
                type="button"
                onClick={() =>
                  setHandbookRarityFilter((prev) => (prev === rarity ? 'all' : rarity))
                }
                className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                  handbookRarityFilter === rarity
                    ? `${meta.borderClass} bg-gradient-to-br ${meta.cardGradient} ring-2 ring-pink-300`
                    : 'border-[var(--tbgm-border)] bg-white/85 hover:border-pink-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-xs font-bold">
                  <span className={meta.textAccentClass}>{meta.rarityEn}</span>
                  <span className="font-mono-num text-[#2e1e4b]">
                    {owned}/{total}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--tbgm-muted)] mt-0.5">
                  {meta.starsSymbol} {meta.rarityVi}
                </div>
              </button>
            ))}
          </div>

          {/* Search & Status Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={handbookSearch}
                onChange={(e) => setHandbookSearch(e.target.value)}
                placeholder="Tìm tên loài, hệ nguyên tố hoặc mã LT..."
                className="w-full h-10 pl-10 pr-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/95 text-xs sm:text-sm text-[var(--tbgm-text)] focus:outline-none focus:border-pink-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'unlocked', label: 'Đã sở hữu' },
                  { id: 'locked', label: 'Chưa mở khóa' },
                  { id: 'favorite', label: 'Yêu thích ♡' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHandbookStatusFilter(opt.id)}
                  className={`h-9 px-3.5 rounded-full text-xs font-bold cursor-pointer transition-all whitespace-nowrap ${
                    handbookStatusFilter === opt.id
                      ? 'bg-pink-600 text-white'
                      : 'border border-[var(--tbgm-border)] bg-white/85 text-[var(--tbgm-text)] hover:border-pink-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Handbook Grid */}
          {filteredHandbookEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-pink-300 p-8 text-center text-sm text-[var(--tbgm-muted)]">
              Không tìm thấy Linh Thú phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredHandbookEntries.map((entry) => {
                const key = normalizeSpiritSpeciesKey(entry.species);
                const record = gachaState.unlockedBySpecies[key];
                const isUnlocked = Boolean(record);
                const rMeta = SPIRIT_RARITY_META[entry.rarity];

                return (
                  <div
                    key={entry.id}
                    className={`tbgm-perf-grid-card rounded-3xl border-2 p-3.5 flex flex-col justify-between gap-2 transition-transform duration-200 ${
                      isUnlocked
                        ? `${rMeta.borderClass} bg-gradient-to-br ${rMeta.cardGradient} shadow-xs hover:-translate-y-0.5`
                        : 'border-slate-200 bg-slate-100/80 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono-num font-bold text-[var(--tbgm-muted)]">
                        {entry.code}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rMeta.badgeClass}`}>
                          {rMeta.rarityEn}
                        </span>
                        {isUnlocked && (
                          <button
                            type="button"
                            onClick={() => handleToggleFavorite(entry)}
                            aria-label={`Đánh dấu yêu thích ${entry.species}`}
                            className="p-1 rounded-full hover:bg-white/80 cursor-pointer"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                record.favorite
                                  ? 'fill-rose-500 text-rose-500'
                                  : 'text-slate-400'
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setInspectEntry(entry)}
                      className="text-center space-y-1.5 py-1 cursor-pointer flex-1"
                    >
                      <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/80 border border-white shadow-xs">
                        <span
                          className={`text-4xl ${!isUnlocked ? 'grayscale opacity-45' : ''}`}
                        >
                          {entry.emoji}
                        </span>
                        {!isUnlocked && (
                          <Lock className="w-4 h-4 text-slate-500 absolute bottom-1 right-1" />
                        )}
                      </div>
                      <div className="font-bold text-xs sm:text-sm text-[#2e1e4b] line-clamp-1">
                        {entry.species}
                      </div>
                      <div className="text-[11px] text-[#5b21b6]/80">
                        {rMeta.rarityVi} · Hệ {entry.element}
                      </div>
                    </button>

                    <div className="flex items-center justify-between text-[11px] font-mono-num pt-1 border-t border-black/5">
                      {isUnlocked ? (
                        <>
                          <span className="text-amber-600 font-bold">
                            {'★'.repeat(record.bondStars)}
                            {'☆'.repeat(5 - record.bondStars)}
                          </span>
                          <span className="text-[var(--tbgm-muted)] font-semibold">
                            x{record.pullCount}
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-500 mx-auto text-[10px]">
                          Chưa triệu hồi
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: NHẬT KÝ TRIỆU HỒI (PULL HISTORY)                               */}
      {/* ===================================================================== */}
      {activeTab === 'history' && (
        <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--tbgm-text)]">
              Nhật Ký Quay Trứng &amp; Mở Hộp Quà Linh Thú
            </h2>
            <span className="text-xs font-mono-num font-bold text-[var(--tbgm-muted)]">
              {gachaState.history.length} lượt gần nhất
            </span>
          </div>

          {gachaState.history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-pink-300 p-8 text-center text-sm text-[var(--tbgm-muted)]">
              Bạn chưa thực hiện lượt quay nào. Hãy thử ấp quả trứng thần kỳ đầu tiên nhé!
            </div>
          ) : (
            <div className="space-y-2">
              {gachaState.history.map((log) => {
                const rMeta = SPIRIT_RARITY_META[log.rarity];
                return (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-[var(--tbgm-border)] bg-white/85 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl shrink-0">{log.emoji}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-[#2e1e4b] truncate">
                            {log.species}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rMeta.badgeClass}`}>
                            {log.rarityEn} · {log.rarity}
                          </span>
                          {log.isNew && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold">
                              MỚI
                            </span>
                          )}
                          {log.triggeredPity && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                              Bảo hiểm Pity
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--tbgm-muted)] mt-0.5">
                          {log.openingStyle === 'egg' ? '🥚 Mở Trứng' : '🎁 Hộp Quà'} ·{' '}
                          {log.bannerName} · ★{log.bondStarsAfter}
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                      {new Date(log.pulledAt).toLocaleString('vi-VN')}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ===================================================================== */}
      {/* SPIRIT HANDBOOK INSPECT MODAL                                         */}
      {/* ===================================================================== */}
      {inspectEntry &&
        createPortal(
          <div
            className="tbgm-spirit-backdrop-enter fixed inset-0 z-[1200] bg-black/55 flex items-center justify-center p-4"
            onClick={() => setInspectEntry(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={inspectEntry.species}
              onClick={(e) => e.stopPropagation()}
              className="tbgm-spirit-modal-enter w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl border-2 border-pink-300 bg-white p-5 sm:p-6 space-y-4 shadow-2xl text-[#2e1e4b]"
            >
              {(() => {
                const key = normalizeSpiritSpeciesKey(inspectEntry.species);
                const record = gachaState.unlockedBySpecies[key];
                const isUnlocked = Boolean(record);
                const rMeta = SPIRIT_RARITY_META[inspectEntry.rarity];
                const isSanctuaryActive = entertainment.spirits.some(
                  (sp) =>
                    normalizeSpiritSpeciesKey(sp.species) === key &&
                    sp.id === entertainment.activeSpiritId
                );

                return (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-16 h-16 rounded-2xl border-2 border-pink-200 flex items-center justify-center text-4xl shrink-0"
                          style={{ backgroundColor: inspectEntry.color }}
                        >
                          {inspectEntry.emoji}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${rMeta.badgeClass}`}>
                              {rMeta.labelFull}
                            </span>
                            <span className="text-xs font-mono-num font-bold text-[#5b21b6]">
                              {inspectEntry.code}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-xl mt-1">
                            {inspectEntry.species}
                          </h3>
                          <div className="text-xs text-[#5b21b6]/80">
                            {inspectEntry.category} · Hệ {inspectEntry.element}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setInspectEntry(null)}
                        aria-label="Đóng hồ sơ Linh Thú"
                        className="w-8 h-8 rounded-full border border-pink-200 flex items-center justify-center hover:bg-pink-50 cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {isUnlocked ? (
                      <div className="rounded-2xl bg-pink-50/90 border border-pink-200 px-4 py-2.5 flex items-center justify-between text-xs font-semibold">
                        <span className="text-amber-600 font-bold">
                          Sao Gắn Kết: {'★'.repeat(record.bondStars)}
                          {'☆'.repeat(5 - record.bondStars)}
                        </span>
                        <span className="font-mono-num text-[#3b1d5e]">
                          Đã triệu hồi {record.pullCount} lần
                        </span>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-slate-100 border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600">
                        Bé Linh Thú này chưa mở khóa. Hãy quay Gacha để đón bé về Sổ Tay nhé!
                      </div>
                    )}

                    <p className="text-xs sm:text-sm leading-relaxed text-[#3b1d5e]">
                      {inspectEntry.bio}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-3">
                        <div className="font-bold text-rose-700 mb-0.5">Tính cách</div>
                        <div>{inspectEntry.personality}</div>
                      </div>
                      <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-3">
                        <div className="font-bold text-sky-700 mb-0.5">Môi trường sống</div>
                        <div>{inspectEntry.habitat}</div>
                      </div>
                      <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3 sm:col-span-2">
                        <div className="font-bold text-amber-800 mb-0.5">Món ăn yêu thích</div>
                        <div>{inspectEntry.favoriteFood}</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#3b1d5e]">
                        Kỹ năng &amp; Chuỗi Tiến Hóa 3 Giai Đoạn
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {inspectEntry.skills.map((sk) => (
                          <span
                            key={sk}
                            className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-900 text-[11px] font-semibold"
                          >
                            ✦ {sk}
                          </span>
                        ))}
                      </div>
                      <div className="text-xs font-semibold text-[#5b21b6] bg-purple-50/70 rounded-2xl px-3.5 py-2.5">
                        {inspectEntry.evolutionNames.join(' → ')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-pink-100">
                      {isUnlocked && (
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(inspectEntry)}
                          className="h-10 px-4 rounded-full border border-pink-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-pink-50 cursor-pointer"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              record?.favorite
                                ? 'fill-rose-500 text-rose-500'
                                : 'text-pink-500'
                            }`}
                          />
                          <span>{record?.favorite ? 'Đã yêu thích' : 'Yêu thích'}</span>
                        </button>
                      )}

                      {isUnlocked && (
                        <button
                          type="button"
                          onClick={() => handleSetActiveOrAdopt(inspectEntry)}
                          disabled={isSanctuaryActive}
                          className={`h-10 px-5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
                            isSanctuaryActive
                              ? 'bg-emerald-100 text-emerald-800 cursor-default'
                              : 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:opacity-95 cursor-pointer'
                          }`}
                        >
                          <Star className="w-4 h-4" />
                          <span>
                            {isSanctuaryActive
                              ? 'Đang làm Linh Thú đồng hành'
                              : 'Đặt làm Linh Thú đồng hành'}
                          </span>
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default SpiritGachaView;
