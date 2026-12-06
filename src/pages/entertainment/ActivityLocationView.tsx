import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Clock, Cloud, Compass, Edit3, Film, MapPin, Plus, RefreshCw, RotateCcw, Shuffle, Sparkles, Trash2, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { pushMoviesToCloud } from '../../services/cloudCatalogSync';
import {
  computeFarmSweetness,
  FARM_CROPS,
  FARM_DECOR_CATEGORIES,
  FARM_DECOR_SLOTS_PER_ZONE,
  FARM_DECORS,
  FARM_ZONES,
  FOREST_SUB_LOCATIONS,
  GEMSTONE_PONDS,
  getGardenSweetnessTier,
  getLocalDateKey,
  normalizeFarmPlots,
  QUIZ_QUESTIONS,
  rollQuestCandyCount,
  rollQuestStarCount,
  rollRandomDreamRewards,
  TAROT_DECKS,
  type EntertainmentLocation,
  type TarotCardDef,
} from '../../data/entertainmentData';
import { FISH_SPECIES } from '../../data/fishingSpeciesData';
import type { FarmDecorCategory, FarmZoneId, FishSpecies, ForestSubLocation, KonpeitoTier } from '../../types';
import { TarotCardVisual } from '../../components/TarotCardVisual';
import { SweetFairyDust } from '../../components/SweetFairyDust';
import { getLevelFromExp, rollFeatureGrindExp } from '../../utils/levelSystem';
const MagicalCandyMiniGameView = React.lazy(() =>
  import('./MagicalCandyMiniGameView').then((m) => ({ default: m.MagicalCandyMiniGameView }))
);
const RainbowMushroomForestView = React.lazy(() =>
  import('./RainbowMushroomForestView').then((m) => ({ default: m.RainbowMushroomForestView }))
);

const PlushieTownView = React.lazy(() =>
  import('./PlushieTownView').then((m) => ({ default: m.PlushieTownView }))
);
const FoodStreetView = React.lazy(() =>
  import('./FoodStreetView').then((m) => ({ default: m.FoodStreetView }))
);
const HorrorDetectiveCornerView = React.lazy(() =>
  import('./HorrorDetectiveCornerView').then((m) => ({ default: m.HorrorDetectiveCornerView }))
);
const HauntedCircusPanel = React.lazy(() =>
  import('../../components/HauntedCircusPanel').then((m) => ({ default: m.HauntedCircusPanel }))
);
const CreepyCuteFeatures = React.lazy(() =>
  import('../dreamnight/CreepyCuteFeatures').then((m) => ({ default: m.CreepyCuteFeatures }))
);
const ChickenSauceView = React.lazy(() =>
  import('./ChickenSauceView').then((m) => ({ default: m.ChickenSauceView }))
);
const TwelveMinigamesView = React.lazy(() =>
  import('./TwelveMinigamesView').then((m) => ({ default: m.TwelveMinigamesView }))
);
const TanNhiFishingGameView = React.lazy(() =>
  import('./TanNhiFishingGameView').then((m) => ({ default: m.TanNhiFishingGameView }))
);
import { HauntedMusicArchiveBar } from '../../components/HauntedMusicArchiveBar';
const HauntedStreetVaultBar = React.lazy(() =>
  import('../../components/HauntedStreetVaultBar').then((m) => ({
    default: m.HauntedStreetVaultBar,
  }))
);
import {
  CandyIcon,
  DREAM_TIERS,
  getDreamTierBalance,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
  KonpeitoIcon,
  KonpeitoText,
  mergeCandyDrops,
  mergeDreamDrops,
  mergeStarDrops,
  rollRandomCandyRewards,
  rollRandomStarRewards,
  StarIcon,
} from '../../components/KonpeitoIcon';
import { triggerSweetHarvestEffect } from '../../utils/confetti';
import {
  getMsUntilNextMidnight,
  isDailyResetLocation,
  useDailyLocationReset,
} from '../../utils/dailyReset';
import { extractSafeYoutubeId } from '../../utils/helpers';
import { GardenSeasonalStage } from '../../components/GardenSeasonalBackdrop';
import { GardenSpiritStroll } from '../../components/GardenSpiritStroll';
import {
  GARDEN_FANTASY_WEATHERS,
  GARDEN_SEASONS,
  GARDEN_WEATHER_ORDER,
  getAutoWeatherForSeason,
  getSeasonForMonth,
  type GardenSeasonMode,
  type GardenWeatherId,
  type GardenWeatherMode,
} from '../../data/gardenSeasons';

function getTimeUntilMidnightLabel(nowMs: number): string {
  const now = new Date(nowMs);
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((nextMidnight.getTime() - nowMs) / 1000));
  const hh = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const ss = String(diffSec % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function pickRandomQuestionId(solvedIds: string[], excludeId?: string | null): string {
  const solvedSet = new Set(solvedIds);
  let pool = QUIZ_QUESTIONS.filter((item) => !solvedSet.has(item.id) && item.id !== excludeId);
  if (pool.length === 0) {
    pool = QUIZ_QUESTIONS.filter((item) => item.id !== excludeId);
  }
  if (pool.length === 0) {
    return QUIZ_QUESTIONS[0].id;
  }
  return pool[Math.floor(Math.random() * pool.length)].id;
}

const TOTAL_TAROT_CARDS = TAROT_DECKS.reduce((acc, d) => acc + d.cards.length, 0);
const ALL_TAROT_CARDS_BY_ID = new Map<string, TarotCardDef>();
TAROT_DECKS.forEach((d) => d.cards.forEach((c) => ALL_TAROT_CARDS_BY_ID.set(c.id, c)));

const MidnightCountdownText: React.FC = React.memo(() => {
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <>{getTimeUntilMidnightLabel(tick)}</>;
});

interface FishingCastWidgetProps {
  pondId: string;
  pondName: string;
  pondFishList: FishSpecies[];
  lastCatch: string | null;
  onCastStart: () => void;
  onCatch: (caught: FishSpecies) => void;
}

const FishingCastWidget: React.FC<FishingCastWidgetProps> = React.memo(({
  pondId,
  pondName,
  pondFishList,
  lastCatch,
  onCastStart,
  onCatch,
}) => {
  const [fishingCursor, setFishingCursor] = useState(10);
  const [fishingActive, setFishingActive] = useState(false);

  useEffect(() => {
    setFishingActive(false);
    setFishingCursor(10);
  }, [pondId]);

  useEffect(() => {
    if (!fishingActive) return;
    let dir = 1;
    const t = window.setInterval(() => {
      setFishingCursor((prev) => {
        const next = prev + dir * 8;
        if (next >= 96) dir = -1;
        if (next <= 4) dir = 1;
        return Math.max(0, Math.min(100, next));
      });
    }, 65);
    return () => window.clearInterval(t);
  }, [fishingActive]);

  const handleReel = () => {
    if (!fishingActive) {
      setFishingActive(true);
      onCastStart();
      return;
    }
    setFishingActive(false);
    const inSweetSpot = fishingCursor >= 36 && fishingCursor <= 64;
    const pool = inSweetSpot
      ? pondFishList.filter((f) => f.rarity !== 'Thường')
      : pondFishList;
    const actualPool = pool.length > 0 ? pool : pondFishList;
    const caught = actualPool[Math.floor(Math.random() * actualPool.length)];
    if (caught) onCatch(caught);
  };

  return (
    <>
      <div className="relative h-8 rounded-full bg-sky-100 dark:bg-sky-950/60 border border-[var(--tbgm-border)] overflow-hidden">
        <div className="absolute inset-y-0 left-[36%] right-[36%] bg-rose-300/65 dark:bg-rose-600/50" />
        <div
          className="absolute top-1 bottom-1 w-3 rounded-full bg-[var(--tbgm-primary)] transition-transform duration-75"
          style={{ left: `calc(${fishingCursor}% - 6px)` }}
        />
      </div>
      {lastCatch && (
        <div className="text-sm font-bold text-[var(--tbgm-primary)] flex items-center justify-center gap-1 flex-wrap">
          <KonpeitoText text={lastCatch} size="sm" />
          <CandyIcon size="xs" />
          <StarIcon size="xs" />
        </div>
      )}
      <button
        type="button"
        onClick={handleReel}
        className="h-11 px-8 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer shadow-md"
      >
        {fishingActive ? 'GIẬT CẦN NGAY! 🐟' : `Thả Cần Câu tại ${pondName} 🎣`}
      </button>
    </>
  );
});

interface ActivityLocationViewProps {
  location: EntertainmentLocation;
  onBack: () => void;
}

export const ActivityLocationView: React.FC<ActivityLocationViewProps> = ({
  location,
  onBack,
}) => {
  const {
    entertainment,
    updateEntertainment,
    rewardActivity,
    interactWithSpirit,
    isAdmin,
    pushToast,
    settings,
    isCloudOwner,
    cloudSyncBusy,
    connectCloudSync,
    syncOwnerNow,
    isSyncingOwner,
  } = useBakery();

  // Generic Adventure & Forest Map state
  const [recentLog, setRecentLog] = useState<string[]>([]);
  const [selectedForestSpotId, setSelectedForestSpotId] = useState<string | null>(null);
  const [fishingModeTab, setFishingModeTab] = useState<'tannhi' | 'gemstone'>('tannhi');

  // Casino state (Internal Dream only, 15/day cap)
  const [slotReels, setSlotReels] = useState<string[]>(['🍓', '🧁', '🍒']);
  const [casinoMsg, setCasinoMsg] = useState('');

  // Tarot state
  const [selectedTarotDeckId, setSelectedTarotDeckId] = useState<'deck-candy' | 'deck-gem' | 'deck-floral'>('deck-candy');
  const [drawnTarot, setDrawnTarot] = useState<(TarotCardDef & { session: 'Sáng' | 'Chiều' | 'Tối' }) | null>(null);
  const [showTarotNotebookModal, setShowTarotNotebookModal] = useState<boolean>(false);
  const [inspectingTarotCard, setInspectingTarotCard] = useState<TarotCardDef | null>(null);
  const [tarotFilterRarity, setTarotFilterRarity] = useState<string>('Tất cả');
  const [tarotUnlockFilter, setTarotUnlockFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [tarotPageIdx, setTarotPageIdx] = useState<number>(0);
  const [isShufflingTarot, setIsShufflingTarot] = useState<boolean>(false);
  const dailyReset = useDailyLocationReset(location.id);

  // Quiz state
  const [quizFeedback, setQuizFeedback] = useState<{ type: 'correct' | 'wrong'; text: string } | null>(null);
  const [quizWrongOpts, setQuizWrongOpts] = useState<number[]>([]);
  const [quizSolvedJustNow, setQuizSolvedJustNow] = useState(false);
  const autoNextTimerRef = useRef<number | null>(null);

  // Farm & Quiz live clock tick
  const [activeFarmZone, setActiveFarmZone] = useState<FarmZoneId>('flowers');
  const [selectedCropId, setSelectedCropId] = useState(FARM_CROPS[0].id);
  const [decorShopOpen, setDecorShopOpen] = useState(false);
  const [decorCategory, setDecorCategory] = useState<'all' | FarmDecorCategory>('all');
  const [selectedDecorId, setSelectedDecorId] = useState<string>(FARM_DECORS[0].id);
  const [gardenSeasonMode, setGardenSeasonMode] = useState<GardenSeasonMode>(() => {
    try {
      const saved = window.localStorage.getItem('tbgm-garden-season-mode');
      if (
        saved === 'auto' ||
        saved === 'spring' ||
        saved === 'summer' ||
        saved === 'autumn' ||
        saved === 'winter' ||
        saved === 'night' ||
        saved === 'rainbow' ||
        saved === 'weather'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });
  const [gardenWeatherMode, setGardenWeatherMode] = useState<GardenWeatherMode>(() => {
    try {
      const saved = window.localStorage.getItem('tbgm-garden-weather-mode');
      if (
        saved === 'auto' ||
        (saved && Object.prototype.hasOwnProperty.call(GARDEN_FANTASY_WEATHERS, saved))
      ) {
        return saved as GardenWeatherMode;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });
  const [claimedWeatherIds, setClaimedWeatherIds] = useState<GardenWeatherId[]>(() => {
    try {
      const todayKey = getLocalDateKey(new Date());
      const raw = window.localStorage.getItem(`tbgm-garden-weather-claims-${todayKey}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((id): id is GardenWeatherId =>
            Object.prototype.hasOwnProperty.call(GARDEN_FANTASY_WEATHERS, id)
          );
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [gardenParticlesEnabled, setGardenParticlesEnabled] = useState<boolean>(true);
  const [gardenCurrentMonth, setGardenCurrentMonth] = useState<number>(
    () => new Date().getMonth() + 1
  );
  const [nowTick, setNowTick] = useState(Date.now());
  const [harvestPlotBursts, setHarvestPlotBursts] = useState<
    Record<
      number,
      {
        burstKey: number;
        emoji: string;
        cropName: string;
        dream: number;
        candy: number;
        star: number;
      }
    >
  >({});
  const [harvestCelebration, setHarvestCelebration] = useState<{
    burstKey: number;
    emojis: string[];
    title: string;
    subtitle: string;
    dreamTotal: number;
    candyTotal: number;
    starTotal: number;
    expTotal: number;
  } | null>(null);
  const harvestBurstSeqRef = useRef(0);
  const harvestCelebrationTimerRef = useRef<number | null>(null);

  // Fishing state
  const [selectedPondId, setSelectedPondId] = useState<string | null>(null);
  const [lastCatch, setLastCatch] = useState<string | null>(null);
  const [handbookOpen, setHandbookOpen] = useState(false);
  const [selectedFishDetail, setSelectedFishDetail] = useState<FishSpecies | null>(null);
  const [handbookFilterRarity, setHandbookFilterRarity] = useState<string>('Tất cả');

  // Cinema Admin Add / Edit Movie
  const [showAddMovie, setShowAddMovie] = useState(false);
  const [editingMovieId, setEditingMovieId] = useState<string | null>(null);
  const [movieTitle, setMovieTitle] = useState('');
  const [movieDesc, setMovieDesc] = useState('');
  const [movieYt, setMovieYt] = useState('');

  const hasGrowingFarmPlot =
    location.mode === 'farm' &&
    entertainment.farmPlots.some((p) => Boolean(p.cropId && p.readyAt && p.readyAt > nowTick));

  useEffect(() => {
    if (location.mode !== 'farm') return;
    const syncMonth = () => {
      const m = new Date().getMonth() + 1;
      setGardenCurrentMonth((prev) => (prev === m ? prev : m));
    };
    syncMonth();
    const monthTimer = window.setInterval(syncMonth, 60_000);
    return () => window.clearInterval(monthTimer);
  }, [location.mode]);

  const handleSelectGardenSeasonMode = useCallback(
    (mode: GardenSeasonMode) => {
      setGardenSeasonMode(mode);
      try {
        window.localStorage.setItem('tbgm-garden-season-mode', mode);
      } catch {
        // ignore storage errors
      }
      if (mode === 'night') {
        pushToast('🌙 Đã bật chế độ Vườn Đêm Ánh Sao & Đom Đóm!', 'sparkle');
      } else if (mode === 'rainbow') {
        pushToast('🌈 Đã bật chế độ Vườn Cầu Vồng Kẹo Mây!', 'sparkle');
      } else if (mode === 'weather') {
        pushToast('🌦️ Đã bật chế độ Vườn Thời Tiết Kỳ Ảo Trên Mây!', 'sparkle');
      } else if (mode !== 'auto') {
        const theme = GARDEN_SEASONS[mode];
        if (theme) {
          pushToast(`${theme.emoji} Đã chuyển khu vườn sang ${theme.name}!`, 'info');
        }
      }
    },
    [pushToast]
  );

  const handleSelectGardenWeatherMode = useCallback(
    (mode: GardenWeatherMode) => {
      setGardenWeatherMode(mode);
      try {
        window.localStorage.setItem('tbgm-garden-weather-mode', mode);
      } catch {
        // ignore storage errors
      }
      if (mode !== 'auto') {
        const w = GARDEN_FANTASY_WEATHERS[mode];
        if (w) {
          triggerSweetHarvestEffect({ emojis: [w.emoji, '✨', '💖'], isBulk: false });
          pushToast(
            `${w.emoji} Thời tiết kỳ ảo: ${w.name} (${w.blessingLabel})!`,
            'sparkle'
          );
        }
      }
    },
    [pushToast]
  );

  const handleRandomizeGardenWeather = useCallback(() => {
    const pool = GARDEN_WEATHER_ORDER.filter((id) => id !== gardenWeatherMode);
    const pickedId =
      pool[Math.floor(Math.random() * pool.length)] || GARDEN_WEATHER_ORDER[0];
    handleSelectGardenWeatherMode(pickedId);
  }, [gardenWeatherMode, handleSelectGardenWeatherMode]);

  const handleClaimGardenWeatherReward = useCallback(
    (weatherId: GardenWeatherId) => {
      const w = GARDEN_FANTASY_WEATHERS[weatherId];
      if (!w) return;
      if (claimedWeatherIds.includes(weatherId)) {
        pushToast(
          `Anh đã nhận Phần Thưởng Thời Tiết của ${w.emoji} ${w.name} hôm nay rồi! Hãy chọn hiện tượng thời tiết khác để nhận thêm nhé ✨`,
          'info'
        );
        return;
      }

      const nextClaimed = [...claimedWeatherIds, weatherId];
      setClaimedWeatherIds(nextClaimed);
      try {
        const todayKey = getLocalDateKey(new Date());
        window.localStorage.setItem(
          `tbgm-garden-weather-claims-${todayKey}`,
          JSON.stringify(nextClaimed)
        );
      } catch {
        // ignore storage errors
      }

      const gainedWeatherExp = rollFeatureGrindExp(w.claimExp);
      updateEntertainment((prev) => {
        const nextDream = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          { A: w.claimDream }
        );
        const nextCandy = mergeCandyDrops(
          prev.candyBalances,
          prev.secondaryHeartCoins,
          { F: w.claimCandy }
        );
        const nextStar = mergeStarDrops(prev.starBalances, { E: w.claimStar });
        const nextInv = [...prev.inventory];
        const existingIdx = nextInv.findIndex((it) => it.id === w.rewardItem.id);
        if (existingIdx >= 0) {
          nextInv[existingIdx] = {
            ...nextInv[existingIdx],
            quantity: nextInv[existingIdx].quantity + 1,
          };
        } else {
          nextInv.unshift({
            id: w.rewardItem.id,
            name: w.rewardItem.name,
            emoji: w.rewardItem.emoji,
            category: 'item',
            rarity: w.rewardItem.rarity,
            quantity: 1,
            description: w.rewardItem.description,
          });
        }
        const nextExp = prev.exp + gainedWeatherExp;
        return {
          ...prev,
          coins: nextDream.A,
          konpeitoS: nextDream.S,
          konpeitoSPlus: nextDream['S+'],
          dreamBalances: nextDream,
          secondaryHeartCoins: nextCandy.F,
          candyBalances: nextCandy,
          starBalances: nextStar,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          inventory: nextInv,
        };
      });
      harvestBurstSeqRef.current += 1;
      const burstKey = harvestBurstSeqRef.current;
      setHarvestCelebration({
        burstKey,
        emojis: [w.emoji, w.rewardItem.emoji, '🎁', '✨'],
        title: `🎁 Nhận Phần Thưởng Thời Tiết: ${w.emoji} ${w.name}!`,
        subtitle: `Đã lưu kỷ vật [${w.rewardItem.emoji} ${w.rewardItem.name}] vào Túi Đồ & cộng thưởng trực tiếp!`,
        dreamTotal: w.claimDream,
        candyTotal: w.claimCandy,
        starTotal: w.claimStar,
        expTotal: gainedWeatherExp,
      });
      if (harvestCelebrationTimerRef.current) {
        window.clearTimeout(harvestCelebrationTimerRef.current);
      }
      harvestCelebrationTimerRef.current = window.setTimeout(() => {
        setHarvestCelebration((prev) => (prev?.burstKey === burstKey ? null : prev));
      }, 3000);

      triggerSweetHarvestEffect({
        emojis: [w.emoji, w.rewardItem.emoji, '🎁', '✨'],
        isBulk: true,
      });
      pushToast(
        `🎁 Đã nhận Phần Thưởng Thời Tiết [${w.emoji} ${w.name}]: +${w.claimDream} Dream, +${w.claimCandy} Candy, +${w.claimStar} Star, +${gainedWeatherExp} EXP & 1 ${w.rewardItem.emoji} ${w.rewardItem.name}!`,
        'sparkle'
      );
    },
    [claimedWeatherIds, pushToast, updateEntertainment]
  );

  useEffect(() => {
    if (location.mode === 'farm') {
      if (!hasGrowingFarmPlot) return;
      const t = window.setInterval(() => setNowTick(Date.now()), 2000);
      return () => window.clearInterval(t);
    }
    const needsMidnightWatch =
      location.mode === 'quiz' ||
      location.mode === 'tarot' ||
      location.mode === 'casino' ||
      isDailyResetLocation(location.id);
    if (!needsMidnightWatch) return;

    let midnightTimer = 0;
    const scheduleMidnight = () => {
      midnightTimer = window.setTimeout(() => {
        setNowTick(Date.now());
        scheduleMidnight();
      }, getMsUntilNextMidnight(new Date()));
    };
    scheduleMidnight();

    // Only check date rollover every 30s; live 1s countdown is isolated inside MidnightCountdownText
    const t = window.setInterval(() => setNowTick(Date.now()), 30_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') setNowTick(Date.now());
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearTimeout(midnightTimer);
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [location.mode, location.id, hasGrowingFarmPlot]);

  useEffect(() => {
    setSelectedForestSpotId(null);
    setSelectedPondId(null);
    setRecentLog([]);
  }, [location.id]);

  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) {
        window.clearTimeout(autoNextTimerRef.current);
      }
    };
  }, []);

  const quizAutoResetEnabled = entertainment.quizAutoResetMidnight ?? true;
  const quizDailyLimit = entertainment.quizDailyLimit || 8;
  const localTodayKey = getLocalDateKey(new Date(nowTick));

  // Automatically reset daily quiz turns at 00:00 local midnight when mode is active
  useEffect(() => {
    if (location.mode !== 'quiz') return;
    const storedDate = entertainment.quizDate || localTodayKey;
    const needsMidnightReset = quizAutoResetEnabled && storedDate !== localTodayKey;
    const hasValidCurrent =
      Boolean(entertainment.quizCurrentId) &&
      QUIZ_QUESTIONS.some((item) => item.id === entertainment.quizCurrentId);

    if (needsMidnightReset) {
      const nextId = pickRandomQuestionId(entertainment.quizSolvedIds || [], entertainment.quizCurrentId);
      updateEntertainment((prev) => ({
        ...prev,
        quizDate: localTodayKey,
        quizPlaysToday: 0,
        quizCurrentId: nextId,
      }));
      setQuizFeedback(null);
      setQuizWrongOpts([]);
      setQuizSolvedJustNow(false);
      pushToast('🌙 Đã sang 00:00 ngày mới! Lượt giải đố hôm nay đã được làm mới!', 'sparkle');
      return;
    }

    if (!hasValidCurrent) {
      const nextId = pickRandomQuestionId(entertainment.quizSolvedIds || [], null);
      updateEntertainment((prev) => ({
        ...prev,
        quizDate: prev.quizDate || localTodayKey,
        quizCurrentId: nextId,
      }));
    }
  }, [
    location.mode,
    localTodayKey,
    quizAutoResetEnabled,
    entertainment.quizDate,
    entertainment.quizCurrentId,
    entertainment.quizSolvedIds,
    updateEntertainment,
    pushToast,
  ]);

  // Automatically reset daily Tarot turns (Sáng · Chiều · Tối) at 00:00 local midnight
  useEffect(() => {
    if (location.mode !== 'tarot') return;
    if (entertainment.tarotDate === localTodayKey) return;
    const hadPreviousDate = Boolean(entertainment.tarotDate);
    updateEntertainment((prev) => ({
      ...prev,
      tarotDate: localTodayKey,
      tarotDrawsToday: [],
    }));
    if (hadPreviousDate) {
      pushToast('🌙 Đã sang 00:00 ngày mới! 3 lượt rút bài Tarot (Sáng · Chiều · Tối) đã được làm mới!', 'sparkle');
    }
  }, [location.mode, localTodayKey, entertainment.tarotDate, updateEntertainment, pushToast]);

  const advanceToRandomQuiz = useCallback(
    (solvedIdsAfter: string[], prevQuestionId: string) => {
      if (autoNextTimerRef.current) {
        window.clearTimeout(autoNextTimerRef.current);
        autoNextTimerRef.current = null;
      }
      const nextId = pickRandomQuestionId(solvedIdsAfter, prevQuestionId);
      updateEntertainment((prev) => ({
        ...prev,
        quizCurrentId: nextId,
      }));
      setQuizFeedback(null);
      setQuizWrongOpts([]);
      setQuizSolvedJustNow(false);
    },
    [updateEntertainment]
  );

  // 10-Second Auto-Random Question Spawner for Quiz mode
  const [quizAutoRandom10s, setQuizAutoRandom10s] = useState<boolean>(true);
  const [quizRandomCountdown, setQuizRandomCountdown] = useState<number>(10);

  useEffect(() => {
    if (location.mode !== 'quiz' || !quizAutoRandom10s) return;
    const id = window.setInterval(() => {
      setQuizRandomCountdown((prev) => {
        if (prev <= 1) {
          advanceToRandomQuiz(
            entertainment.quizSolvedIds || [],
            entertainment.quizCurrentId || QUIZ_QUESTIONS[0].id
          );
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    location.mode,
    quizAutoRandom10s,
    entertainment.quizSolvedIds,
    entertainment.quizCurrentId,
    advanceToRandomQuiz,
  ]);

  // (Fishing 65ms cursor timer is isolated inside FishingCastWidget)

  const isHorrorHeader =
    location.id === 'goc-kinh-di-trinh-tham' || location.id === 'rap-xiec-quy-am';
  const HeaderBar = (
    <div className={`flex items-start justify-between gap-3 ${isHorrorHeader ? 'tbgm-permanent-white text-white' : ''}`}>
      <div className="min-w-0">
        <button
          type="button"
          onClick={onBack}
          className={`inline-flex items-center gap-1.5 text-xs font-bold mb-1 cursor-pointer ${
            isHorrorHeader
              ? 'text-amber-200 hover:text-white'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)]'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
        </button>
        <h1 className="font-display font-bold text-2xl sm:text-3xl">
          {location.emoji} {location.name}
        </h1>
        <p
          className={`text-xs sm:text-sm mt-0.5 ${
            isHorrorHeader ? 'text-white/90' : 'text-[var(--tbgm-muted)]'
          }`}
        >
          {location.description}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold bg-amber-100/90 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-300/80 dark:border-amber-700/70">
            <span>⚡ Cày Level: +350 ~ +400 EXP / lượt</span>
          </div>
          <button
            type="button"
            onClick={() =>
              rewardActivity({
                locationId: location.id,
                coins: 420,
                exp: location.baseExp,
                toastText: `⚡ Cày EXP nhanh tại ${location.emoji} ${location.name}!`,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bakery-btn-primary shadow-xs cursor-pointer hover:scale-[1.02] transition-all"
          >
            <Sparkles className="w-3 h-3" />
            <span>⚡ Cày EXP Nhanh (+350~400 EXP)</span>
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={onBack}
        aria-label="Đóng giao diện"
        title="Đóng giao diện"
        className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-xs ${
          isHorrorHeader
            ? 'border-amber-500/45 bg-black/55 text-white hover:bg-rose-950/80 hover:border-amber-400'
            : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 hover:bg-rose-50/90 dark:hover:bg-rose-950/50'
        }`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  // ============================================================================
  // 1. SÒNG BẠC (INTERNAL KONPEITO ONLY, 15 PLAYS/DAY)
  // ============================================================================
  if (location.mode === 'casino') {
    const today = getLocalDateKey(new Date(nowTick));
    const playsToday = entertainment.casinoDate === today ? entertainment.casinoPlaysToday : 0;
    const limit = 15;
    const symbols = ['🍓', '🧁', '🍒', '🌟', '🎀', '🍰'];

    const spinSlots = () => {
      const nextPlaysToday = playsToday >= limit ? 1 : playsToday + 1;

      const r1 = symbols[Math.floor(Math.random() * symbols.length)];
      const r2 = symbols[Math.floor(Math.random() * symbols.length)];
      const r3 = symbols[Math.floor(Math.random() * symbols.length)];
      setSlotReels([r1, r2, r3]);

      let dreamRoll = rollRandomDreamRewards(350 + Math.floor(Math.random() * 51));
      let candyTotal = 150 + Math.floor(Math.random() * 21);
      let starTotal = 150 + Math.floor(Math.random() * 21);
      if (r1 === r2 && r2 === r3) {
        dreamRoll = rollRandomDreamRewards(470 + Math.floor(Math.random() * 31));
        candyTotal = 185 + Math.floor(Math.random() * 16);
        starTotal = 185 + Math.floor(Math.random() * 16);
      } else if (r1 === r2 || r2 === r3 || r1 === r3) {
        dreamRoll = rollRandomDreamRewards(410 + Math.floor(Math.random() * 51));
        candyTotal = 165 + Math.floor(Math.random() * 21);
        starTotal = 165 + Math.floor(Math.random() * 21);
      }
      const candyReward = rollRandomCandyRewards(candyTotal);
      const starReward = rollRandomStarRewards(starTotal);
      const gainedExp = rollFeatureGrindExp();

      updateEntertainment((prev) => {
        const nextExp = prev.exp + gainedExp;
        const nextLevel = getLevelFromExp(nextExp);
        const nextDreamBalances = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          {
            ...dreamRoll.drops,
            A: (dreamRoll.drops.A || 0) - 20,
          }
        );
        const nextCandyBalances = mergeCandyDrops(
          prev.candyBalances,
          prev.secondaryHeartCoins,
          candyReward.drops
        );
        const nextStarBalances = mergeStarDrops(prev.starBalances, starReward.drops);
        const nextQuests = prev.dailyQuests.map((q) =>
          q.locationId === location.id
            ? { ...q, progress: Math.min(q.target, q.progress + 1), isNew: false }
            : q
        );
        return {
          ...prev,
          coins: nextDreamBalances.A,
          konpeitoS: nextDreamBalances.S,
          konpeitoSPlus: nextDreamBalances['S+'],
          dreamBalances: nextDreamBalances,
          secondaryHeartCoins: nextCandyBalances.F,
          candyBalances: nextCandyBalances,
          starBalances: nextStarBalances,
          exp: nextExp,
          level: nextLevel,
          dailyQuests: nextQuests,
          activityStats: {
            ...prev.activityStats,
            [location.id]: (prev.activityStats[location.id] || 0) + 1,
          },
          casinoDate: today,
          casinoPlaysToday: nextPlaysToday,
        };
      });
      const msg =
        r1 === r2 && r2 === r3
          ? `🎉 NỔ HŨ NGỌT NGÀO! Trúng +${dreamRoll.totalCount} Dream 🍬, +${candyTotal} Candy, +${starTotal} Star & +${gainedExp} EXP!`
          : r1 === r2 || r2 === r3 || r1 === r3
            ? `✨ Trùng 2 biểu tượng! Nhận +${dreamRoll.totalCount} Dream 🍬, +${candyTotal} Candy, +${starTotal} Star & +${gainedExp} EXP.`
            : `🧁 Lượt quay may mắn! Nhận +${dreamRoll.totalCount} Dream 🍬, +${candyTotal} Candy, +${starTotal} Star & +${gainedExp} EXP.`;
      setCasinoMsg(msg);
      pushToast(msg, 'sparkle');
    };

    return (
      <div className="space-y-6 pb-16">
        {HeaderBar}
        <div className="p-3.5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-xs font-semibold text-amber-900 dark:text-amber-200">
          ⚠️ Quy định an toàn: Sòng Bạc chỉ sử dụng 3 loại tiền ảo (Dream, Candy và Star) của Tiệm Bánh Giấc Mơ, hoàn toàn không dùng tiền thật và không quy đổi thành tiền thật. Lượt hôm nay: {playsToday}/{limit} · Tự động làm mới khi đủ lượt hoặc lúc 00:00 (còn <span className="font-mono-num font-bold"><MidnightCountdownText /></span>). Thưởng mỗi lượt: +350~500 Dream (F → UR), +150~200 Candy (F → S+), +150~200 Star (F → S+) &amp; +350~400 EXP.
        </div>

        <div className="bakery-card rounded-3xl p-8 text-center max-w-xl mx-auto space-y-6">
          <div className="text-sm font-bold text-[var(--tbgm-muted)]">
            Máy Quay Bánh Ngọt (20 Dream / lượt · Thưởng +350~500 Dream, +150~200 Candy, +150~200 Star &amp; +350~400 EXP)
          </div>
          <div className="flex items-center justify-center gap-4">
            {slotReels.map((sym, idx) => (
              <div
                key={idx}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl border-2 border-rose-300 dark:border-rose-700 bg-rose-50/90 dark:bg-rose-950/50 flex items-center justify-center text-4xl sm:text-5xl shadow-inner"
              >
                {sym}
              </div>
            ))}
          </div>

          {casinoMsg && (
            <p className="text-sm font-bold text-[var(--tbgm-primary)] flex items-center justify-center gap-1 flex-wrap">
              <KonpeitoText text={casinoMsg} size="sm" />
              <CandyIcon size="xs" />
              <StarIcon size="xs" />
            </p>
          )}

          <button
            type="button"
            onClick={spinSlots}
            className="h-12 px-8 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer"
          >
            Quay May Mắn &amp; Cày EXP ({Math.max(1, limit - playsToday)} lượt chu kỳ) 🎰
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 2. SẠP BÓI TAROT (3 Decks · 160 cards each · 480 cards total · Le Jardin du Roi Style)
  // ============================================================================
  if (location.mode === 'tarot') {
    const todayKey = getLocalDateKey(new Date(nowTick));
    const storedDate = entertainment.tarotDate || todayKey;
    const isNewDay = storedDate !== todayKey;
    const drawsToday = isNewDay ? [] : (entertainment.tarotDrawsToday || []);

    const activeDeck = TAROT_DECKS.find((d) => d.id === selectedTarotDeckId) || TAROT_DECKS[0];
    const allCardsById = ALL_TAROT_CARDS_BY_ID;

    const handleDrawCard = (session: 'Sáng' | 'Chiều' | 'Tối') => {
      setIsShufflingTarot(true);

      // Auto-shuffle deck & pick random card
      const shuffledCards = [...activeDeck.cards].sort(() => Math.random() - 0.5);
      const card = shuffledCards[0];
      setDrawnTarot({ ...card, session });

      window.setTimeout(() => {
        setIsShufflingTarot(false);
      }, 280);

      const notebookItem = {
        id: `tarot-nb-${Date.now()}`,
        cardId: card.id,
        deckId: activeDeck.id,
        deckName: activeDeck.name,
        name: card.name,
        emoji: card.emoji,
        meaning: card.meaning,
        session,
        timestamp: Date.now(),
      };

      updateEntertainment((prev) => {
        const currentDraws = isNewDay ? [] : (prev.tarotDrawsToday || []);
        const nextDraws = currentDraws.includes(session)
          ? currentDraws
          : [...currentDraws, session];
        return {
          ...prev,
          tarotDate: todayKey,
          tarotDrawsToday: nextDraws,
          collectedTarot: Array.from(new Set([...(prev.collectedTarot || []), card.id])),
          tarotNotebook: [notebookItem, ...(prev.tarotNotebook || [])],
        };
      });

      rewardActivity({
        locationId: location.id,
        coins: 420,
        exp: 360,
        toastText: `Rút lá Tarot (${session}) ${card.emoji} ${card.name}!`,
      });
    };

    const collectedSet = new Set(entertainment.collectedTarot || []);
    const unlockedInDeck = activeDeck.cards.filter((c) => collectedSet.has(c.id)).length;
    const totalTarotUnlocked = TAROT_DECKS.reduce(
      (acc, d) => acc + d.cards.filter((c) => collectedSet.has(c.id)).length,
      0
    );
    const totalTarotCards = TOTAL_TAROT_CARDS;

    // Filter deck cards for gallery
    const filteredDeckCards = activeDeck.cards.filter((c) => {
      if (tarotFilterRarity !== 'Tất cả' && c.rarity !== tarotFilterRarity) return false;
      const isUnlocked = collectedSet.has(c.id);
      if (tarotUnlockFilter === 'unlocked' && !isUnlocked) return false;
      if (tarotUnlockFilter === 'locked' && isUnlocked) return false;
      return true;
    });

    const pageSize = 48;
    const totalPages = Math.max(1, Math.ceil(filteredDeckCards.length / pageSize));
    const safePageIdx = Math.min(tarotPageIdx, totalPages - 1);
    const pagedDeckCards = filteredDeckCards.slice(
      safePageIdx * pageSize,
      (safePageIdx + 1) * pageSize
    );

    const activePreviewCard =
      drawnTarot && drawnTarot.deckId === activeDeck.id
        ? drawnTarot
        : drawnTarot || activeDeck.cards[15]; // Defaults to XVI-style frame when locked

    return (
      <div className="space-y-6 pb-20">
        {HeaderBar}

        {/* Top Header & Reference Deck Showcase */}
        <div className="max-w-5xl mx-auto bakery-card rounded-3xl p-4 sm:p-6">
          <div className="flex flex-col md:flex-row items-center gap-5">
            <div className="w-28 sm:w-32 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-[#c7a368] shadow-md shrink-0 bg-[#f6efe0]">
              <img
                src={activeDeck.previewImage}
                alt={`Ấn bản chuẩn ${activeDeck.name}`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2 text-center md:text-left">
              <div className="text-xs font-semibold text-[#8a5d43] dark:text-amber-300">
                {activeDeck.subtitle} · 3 Bộ Bài Hoàng Gia · {totalTarotCards.toLocaleString('vi-VN')} Lá Tổng ({activeDeck.cards.length} Lá/Bộ)
              </div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl tbgm-permanent-black">
                Sạp Bói Tarot 3 Ấn Bản ({activeDeck.cards.length} Lá/Bộ · Kẹo Ngọt, Đá Quý & Hoa)
              </h2>
              <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                Cả 3 bộ bài đều có tối đa <strong className="text-[var(--tbgm-primary)]">480 lá</strong> với minh họa riêng theo từng ấn bản.
                Mỗi ngày được rút tối đa 3 phiên (<strong className="text-[var(--tbgm-primary)]">Sáng · Chiều · Tối</strong>), tự động xào bài và reset lúc 00:00 (còn <span className="font-mono-num font-bold"><MidnightCountdownText /></span>).
              </p>

              <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowTarotNotebookModal(true)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-2xl text-xs font-bold bakery-btn-primary shadow-xs cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Sổ Tay Tarot ({totalTarotUnlocked}/{totalTarotCards.toLocaleString('vi-VN')})</span>
                </button>
                <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  Lượt hôm nay: <span className="font-mono-num font-bold">{drawsToday.length}/3</span> phiên · Reset 00:00
                </span>
                {isAdmin && drawsToday.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      updateEntertainment((prev) => ({
                        ...prev,
                        tarotDate: todayKey,
                        tarotDrawsToday: [],
                      }));
                      pushToast('Chủ Tiệm đã làm mới 3 lượt rút Tarot hôm nay! ✨', 'sparkle');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer"
                    title="Chủ Tiệm làm mới lượt Tarot ngay"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset ngay
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Separate Deck Tabs (Horizontal Scrollable on Mobile) */}
        <div className="max-w-5xl mx-auto flex items-center gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3">
          {TAROT_DECKS.map((deck) => {
            const deckUnlocked = deck.cards.filter((c) => collectedSet.has(c.id)).length;
            const active = selectedTarotDeckId === deck.id;
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => {
                  setSelectedTarotDeckId(deck.id);
                  setTarotPageIdx(0);
                }}
                className={`shrink-0 w-[235px] sm:w-auto p-3 rounded-2xl text-left cursor-pointer transition-all flex items-center gap-3 border ${
                  active
                    ? 'bakery-btn-primary shadow-md border-rose-400'
                    : 'bg-white/90 dark:bg-zinc-800/85 tbgm-permanent-black border-[var(--tbgm-border)] hover:bg-rose-50 dark:hover:bg-zinc-800'
                }`}
              >
                <img
                  src={deck.previewImage}
                  alt={deck.name}
                  className="w-10 h-12 rounded-xl object-cover border border-white/60 shrink-0 shadow-2xs"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-xs sm:text-sm truncate">
                    {deck.emoji} {deck.name}
                  </div>
                  <div className="text-[11px] opacity-85 truncate">
                    {deck.subtitle} · Mở {deckUnlocked}/{deck.cards.length}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Tarot Draw Stage & 480-Card Visual Gallery */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Draw Card Stage */}
          <div className="lg:col-span-5 bakery-card rounded-3xl p-5 sm:p-6 text-center space-y-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[var(--tbgm-primary)]">
                {activeDeck.emoji} {activeDeck.name}
              </div>
              <p className="text-[11px] text-[var(--tbgm-muted)]">
                {activeDeck.description}
              </p>
            </div>

            <div className="py-2 flex flex-col items-center justify-center">
              <div
                className={`transition-transform duration-300 ${
                  isShufflingTarot ? 'scale-95 rotate-3 opacity-80' : 'scale-100 rotate-0 opacity-100'
                }`}
              >
                <TarotCardVisual
                  card={activePreviewCard}
                  locked={!drawnTarot}
                  size="lg"
                  className="mx-auto"
                />
              </div>
            </div>

            {drawnTarot ? (
              <div className="text-left p-4 rounded-2xl bg-[#fbf6ea] dark:bg-rose-950/40 text-xs space-y-1.5 border border-[#dccab0] dark:border-rose-800 tbgm-permanent-black">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">
                    {drawnTarot.name}
                  </span>
                  <span className="text-[11px] font-bold shrink-0">
                    {drawnTarot.rarity}
                  </span>
                </div>
                <div className="text-xs font-semibold flex items-center gap-1 flex-wrap">
                  <span>Phiên {drawnTarot.session} · {drawnTarot.frenchTitle} · +350~500 Dream</span>
                  <KonpeitoIcon size="xs" />
                  <span>· +150~200 Candy</span>
                  <CandyIcon size="xs" />
                  <span>· +150~200 Star</span>
                  <StarIcon size="xs" />
                  <span className="text-amber-700 font-bold">· ⚡ +350~400 EXP</span>
                </div>
                <p className="text-xs leading-relaxed pt-1">
                  {drawnTarot.meaning}
                </p>
              </div>
            ) : (
              <div className="text-xs text-[var(--tbgm-muted)] py-1">
                Chọn một phiên (Sáng, Chiều hoặc Tối) bên dưới để xào bài và rút lá Tarot hôm nay.
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 pt-1">
              {(['Sáng', 'Chiều', 'Tối'] as const).map((session) => {
                const used = drawsToday.includes(session);
                return (
                  <button
                    key={session}
                    type="button"
                    onClick={() => handleDrawCard(session)}
                    className="h-12 rounded-2xl text-xs font-bold cursor-pointer transition-all flex flex-col items-center justify-center shadow-2xs bakery-btn-primary hover:scale-[1.02]"
                  >
                    <span>{session === 'Sáng' ? '🌅 Sáng' : session === 'Chiều' ? '☀️ Chiều' : '🌙 Tối'}</span>
                    <span className="text-[10px] opacity-85">{used ? 'Rút tiếp (+EXP) ✓' : 'Xào & Rút'}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--tbgm-muted)]">
              Reset lượt rút lúc 00:00 mỗi ngày · Đã dùng {drawsToday.length}/3 lượt hôm nay
            </p>
          </div>

          {/* Right: Visual Card Gallery (160 cards per deck, 480 total) */}
          <div className="lg:col-span-7 bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base tbgm-permanent-black">
                  Thư Viện {activeDeck.name} ({unlockedInDeck}/{activeDeck.cards.length})
                </h3>
                <p className="text-[11px] text-[var(--tbgm-muted)]">
                  Chạm vào lá bài đã mở để xem toàn cảnh minh họa và lời giải chi tiết.
                </p>
              </div>
              <span className="text-xs font-bold text-[var(--tbgm-primary)] tabular-nums">
                {activeDeck.cards.length} Lá bài
              </span>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800/80">
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'unlocked', label: `Đã mở (${unlockedInDeck})` },
                  { id: 'locked', label: `Chưa mở (${activeDeck.cards.length - unlockedInDeck})` },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTarotUnlockFilter(opt.id as 'all' | 'unlocked' | 'locked');
                      setTarotPageIdx(0);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      tarotUnlockFilter === opt.id
                        ? 'bg-white dark:bg-zinc-900 text-[var(--tbgm-primary)] shadow-xs'
                        : 'tbgm-permanent-black'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto">
                {['Tất cả', 'Thường', 'Hiếm', 'Sử Thi', 'Huyền Thoại'].map((rar) => (
                  <button
                    key={rar}
                    type="button"
                    onClick={() => {
                      setTarotFilterRarity(rar);
                      setTarotPageIdx(0);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      tarotFilterRarity === rar
                        ? 'bakery-btn-primary'
                        : 'bg-zinc-100 dark:bg-zinc-800 tbgm-permanent-black hover:bg-rose-50'
                    }`}
                  >
                    {rar}
                  </button>
                ))}
              </div>
            </div>

            {/* Pagination Bar (48 cards per page across 480 cards) */}
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {Array.from({ length: totalPages }, (_, i) => {
                  const startNum = i * pageSize + 1;
                  const endNum = Math.min((i + 1) * pageSize, filteredDeckCards.length);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setTarotPageIdx(i)}
                      className={`shrink-0 whitespace-nowrap px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-colors tabular-nums ${
                        safePageIdx === i
                          ? 'bakery-btn-primary shadow-2xs'
                          : 'bg-zinc-100 dark:bg-zinc-800 tbgm-permanent-black hover:bg-rose-50'
                      }`}
                    >
                      Lá {startNum}–{endNum}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Illustrated Card Grid */}
            {pagedDeckCards.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--tbgm-muted)]">
                Chưa có lá bài nào trong bộ lọc này. Hãy rút bài mỗi ngày để mở khóa thêm lá mới!
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 max-h-[560px] overflow-y-auto pr-1 py-1">
                {pagedDeckCards.map((c) => {
                  const unlocked = collectedSet.has(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        if (unlocked) {
                          setInspectingTarotCard(c);
                        } else {
                          pushToast(`Lá ${c.romanNumeral} chưa mở khóa — Hãy rút bài để sưu tầm nhé!`, 'info');
                        }
                      }}
                      className={`tbgm-sweet-dust-card group flex flex-col items-center text-center gap-1.5 p-2 rounded-2xl border transition-all cursor-pointer ${
                        unlocked
                          ? 'border-[#dfc9a6] bg-[#fdfaf2] dark:bg-zinc-800/80 hover:-translate-y-0.5 hover:shadow-md'
                          : 'border-[var(--tbgm-border)] bg-zinc-50/70 dark:bg-zinc-900/40 opacity-85 hover:opacity-100'
                      }`}
                    >
                      <SweetFairyDust compact />
                      <div className="relative z-10 flex flex-col items-center gap-1.5 w-full">
                        <TarotCardVisual card={c} locked={!unlocked} size="md" />
                        <div className="w-full px-1 space-y-0.5">
                          <div className="text-[11px] font-bold tbgm-permanent-black truncate">
                            {unlocked ? c.name : `${c.romanNumeral} · Chưa mở`}
                          </div>
                          <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                            {c.rarity} · {c.frenchTitle}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Full Card Inspection Modal */}
        {inspectingTarotCard && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in"
            onClick={() => setInspectingTarotCard(null)}
          >
            <div
              className="bakery-card w-full max-w-md rounded-3xl p-6 space-y-4 shadow-2xl border border-[#d6c29f] text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tbgm-permanent-black">
                  {(TAROT_DECKS.find((d) => d.id === inspectingTarotCard.deckId)?.name) || 'Tarot'} · {inspectingTarotCard.rarity}
                </span>
                <button
                  type="button"
                  onClick={() => setInspectingTarotCard(null)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-600 hover:bg-rose-100 dark:hover:bg-zinc-800 cursor-pointer font-bold"
                >
                  ✕
                </button>
              </div>
              <TarotCardVisual card={inspectingTarotCard} size="lg" className="mx-auto" />
              <div className="space-y-1.5 text-left p-4 rounded-2xl bg-white/80 dark:bg-zinc-800/70 border border-[#e3d3b6] dark:border-zinc-700 tbgm-permanent-black">
                <h4 className="font-display font-bold text-base">
                  {inspectingTarotCard.name}
                </h4>
                <div className="text-xs font-semibold flex items-center gap-1 flex-wrap">
                  <span>{inspectingTarotCard.frenchTitle} · +350~500 Dream</span>
                  <KonpeitoIcon size="xs" />
                  <span>· +150~200 Candy</span>
                  <CandyIcon size="xs" />
                  <span>· +150~200 Star</span>
                  <StarIcon size="xs" />
                  <span className="text-amber-700 font-bold">· ⚡ +350~400 EXP</span>
                </div>
                <p className="text-xs leading-relaxed pt-1">
                  {inspectingTarotCard.meaning}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tarot Notebook History Modal */}
        {showTarotNotebookModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/38 backdrop-blur-xs animate-fade-in">
            <div className="bakery-card w-full max-w-3xl max-h-[85vh] rounded-3xl p-6 flex flex-col shadow-2xl border border-[var(--tbgm-border)] overflow-hidden">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--tbgm-border)]">
                <div>
                  <h3 className="font-display font-black text-lg tbgm-permanent-black flex items-center gap-2">
                    <span>📖 Sổ Tay Tarot Vĩnh Viễn (Tarot Notebook)</span>
                  </h3>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    Lịch sử toàn bộ các lá bài từ 3 bộ bài (tối đa 480 lá/bộ) đã rút được tự động xào bài và lưu trữ vĩnh viễn.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTarotNotebookModal(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 cursor-pointer font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-1 space-y-3 py-3">
                {(!entertainment.tarotNotebook || entertainment.tarotNotebook.length === 0) ? (
                  <div className="text-center py-12 text-zinc-400 text-sm">
                    Chưa có lịch sử rút bài nào. Hãy thử rút bài Sáng, Chiều hoặc Tối ngay hôm nay! 🔮
                  </div>
                ) : (
                  entertainment.tarotNotebook.map((item) => {
                    const matchedCard = allCardsById.get(item.cardId) || activeDeck.cards[0];
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl border border-[#e3d3b6] dark:border-purple-800/60 bg-[#fcf9f1] dark:bg-purple-950/20 flex items-start gap-4 shadow-2xs"
                      >
                        <TarotCardVisual card={matchedCard} size="sm" className="shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-bold text-sm tbgm-permanent-black truncate">
                              {item.name}
                            </h4>
                            <span className="text-[11px] font-bold tbgm-permanent-black shrink-0">
                              Phiên {item.session}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--tbgm-primary)] font-bold mt-0.5">
                            {item.deckName}
                          </p>
                          <p className="text-xs text-[var(--tbgm-muted)] mt-1 leading-relaxed">
                            "{item.meaning}"
                          </p>
                          <span className="text-[10px] text-zinc-400 block mt-2 font-mono-num">
                            Thời gian rút: {new Date(item.timestamp).toLocaleString('vi-VN')}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="pt-3 border-t border-[var(--tbgm-border)] text-center text-xs text-[var(--tbgm-muted)]">
                Sổ tay lưu giữ vĩnh viễn hành trình bói bài Tarot của bạn tại Tiệm Bánh Giấc Mơ. ✨
              </div>
            </div>
          </div>
        )}

        {/* BÓI BÀI TAROT BÚP BÊ & BÁNH QUY ĐEN NỬA ĐÊM */}
        <Suspense fallback={null}>
          <CreepyCuteFeatures activeId="midnight-cookie" />
        </Suspense>
      </div>
    );
  }

  // ============================================================================
  // 3. GÓC KINH DỊ / TRINH THÁM (TRỌN BỘ 18 TÍNH NĂNG KINH DỊ & TRINH THÁM)
  // ============================================================================
  if (location.mode === 'mystery') {
    return (
      <Suspense
        fallback={
          <div className="horror-corner-scope">
            <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold tbgm-permanent-white text-white">
              🕯️ Đang mở Góc Kinh Dị / Trinh Thám (850 Chương)...
            </div>
          </div>
        }
      >
        <HorrorDetectiveCornerView
          HeaderBar={HeaderBar}
          locationId={location.id}
          solvedCases={entertainment.solvedCases}
          onMarkCaseSolved={(caseId) => {
            if (!entertainment.solvedCases.includes(caseId)) {
              updateEntertainment((prev) => ({
                ...prev,
                solvedCases: [...prev.solvedCases, caseId],
              }));
            }
          }}
          onRewardHorror={({ coins, exp, badge, toastText }) =>
            rewardActivity({
              locationId: location.id,
              coins,
              exp,
              badge,
              toastText,
            })
          }
        />
      </Suspense>
    );
  }

  // ============================================================================
  // 3B. RẠP XIẾC QUỶ ÁM (RESET 00:00 MỖI NGÀY + KHO NHẠC MA ÁM RANDOM)
  // ============================================================================
  if (location.mode === 'haunted-circus') {
    return (
      <div className="horror-corner-scope space-y-6 pb-16 tbgm-permanent-white text-white">
        <div className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-amber-500/40 tbgm-permanent-white text-white shadow-xl">
          {HeaderBar}
        </div>

        <Suspense fallback={null}>
          <HauntedStreetVaultBar />
        </Suspense>

        <HauntedMusicArchiveBar
          featureAccessKey={`circus-${location.id}`}
          contextLabel="Rạp Xiếc Quỷ Ám"
        />

        <Suspense
          fallback={
            <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold tbgm-permanent-white text-white">
              🎪 Đang kéo màn nhung Rạp Xiếc Quỷ Ám...
            </div>
          }
        >
          <HauntedCircusPanel
            onRewardCircus={({ coins, exp, badge, toastText }) =>
              rewardActivity({
                locationId: location.id,
                coins,
                exp,
                badge,
                toastText,
              })
            }
          />
        </Suspense>
      </div>
    );
  }

  // ============================================================================
  // 4. GÓC ĐỐ VUI (Random liên tục & Chế độ Reset lượt lúc 00:00 mỗi ngày)
  // ============================================================================
  if (location.mode === 'quiz') {
    const solvedIds = entertainment.quizSolvedIds || [];
    const playsToday =
      quizAutoResetEnabled && entertainment.quizDate !== localTodayKey
        ? 0
        : entertainment.quizPlaysToday || 0;
    const remainingTurns = Math.max(0, quizDailyLimit - playsToday);
    const outOfTurns = false;

    const activeQuestion =
      QUIZ_QUESTIONS.find((item) => item.id === entertainment.quizCurrentId) || QUIZ_QUESTIONS[0];

    const toggleAutoResetMode = () => {
      const nextMode = !quizAutoResetEnabled;
      updateEntertainment((prev) => ({
        ...prev,
        quizAutoResetMidnight: nextMode,
        quizDate: localTodayKey,
      }));
      pushToast(
        nextMode
          ? '🕛 Đã bật chế độ giới hạn & tự động reset lượt giải đố lúc 00:00 mỗi ngày.'
          : '♾️ Đã tắt giới hạn ngày — giải đố tự do liên tục không giới hạn lượt.',
        'info'
      );
    };

    const handleAdminResetTurns = () => {
      if (!isAdmin) return;
      const nextId = pickRandomQuestionId(solvedIds, activeQuestion.id);
      updateEntertainment((prev) => ({
        ...prev,
        quizDate: localTodayKey,
        quizPlaysToday: 0,
        quizCurrentId: nextId,
      }));
      setQuizFeedback(null);
      setQuizWrongOpts([]);
      setQuizSolvedJustNow(false);
      pushToast('Chủ Tiệm đã làm mới lượt giải đố hôm nay! ✨', 'sparkle');
    };

    const handleAnswer = (idx: number) => {
      if (quizSolvedJustNow) return;

      if (idx === activeQuestion.correctIndex) {
        const nextSolvedRaw = Array.from(new Set([...solvedIds, activeQuestion.id]));
        const completedFullBank = nextSolvedRaw.length >= QUIZ_QUESTIONS.length;
        const nextSolved = completedFullBank ? [] : nextSolvedRaw;
        const nextPlays = playsToday >= quizDailyLimit ? 1 : playsToday + 1;
        const hasMoreTurns = true;

        updateEntertainment((prev) => ({
          ...prev,
          quizDate: localTodayKey,
          quizPlaysToday: nextPlays,
          quizSolvedIds: nextSolved,
        }));

        const res = rewardActivity({
          locationId: location.id,
          coins: 420,
          exp: 25,
          badge: completedFullBank ? '🧠 Quán Quân Đố Vui Tiệm Bánh' : undefined,
          toastText: 'Trả lời chuẩn xác! ❓✨',
        });

        setQuizSolvedJustNow(true);
        setQuizFeedback({
          type: 'correct',
          text: completedFullBank
            ? `Tuyệt vời! Bạn đã giải hết trọn bộ 18 câu đố — kho câu đố sẽ trộn mới hoàn toàn! (+${res.dreamTotal} Dream, +${res.candyTotal} Candy, +${res.starTotal} Star & +${res.expGained} EXP) 🏆`
            : hasMoreTurns
              ? `Chính xác! +${res.dreamTotal} Dream, +${res.candyTotal} Candy, +${res.starTotal} Star & +${res.expGained} EXP 🎉 Đang random câu đố mới...`
              : `Chính xác! +${res.dreamTotal} Dream, +${res.candyTotal} Candy, +${res.starTotal} Star & +${res.expGained} EXP 🎉 Bạn đã hoàn thành đủ lượt giải đố hôm nay!`,
        });

        if (hasMoreTurns) {
          if (autoNextTimerRef.current) window.clearTimeout(autoNextTimerRef.current);
          autoNextTimerRef.current = window.setTimeout(() => {
            advanceToRandomQuiz(nextSolved, activeQuestion.id);
          }, 1500);
        }
      } else {
        setQuizWrongOpts((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
        setQuizFeedback({
          type: 'wrong',
          text: 'Chưa đúng rồi nè! Hãy thử đáp án khác hoặc nhấn "Đổi câu random" nhé.',
        });
      }
    };

    return (
      <div className="space-y-5 pb-16">
        {HeaderBar}

        {/* Daily 00:00 Midnight Reset Status Bar */}
        <div className="bakery-card rounded-3xl p-4 sm:p-5 max-w-2xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <Clock className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
              <span>Chế độ Reset lượt lúc 00:00 mỗi ngày</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleAutoResetMode}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  quizAutoResetEnabled
                    ? 'bg-[var(--tbgm-primary)] text-white'
                    : 'border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 text-[var(--tbgm-muted)]'
                }`}
              >
                {quizAutoResetEnabled ? '🕛 Đang bật (8 lượt/ngày)' : '♾️ Đang tắt (Tự do)'}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={handleAdminResetTurns}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer"
                  title="Chủ Tiệm làm mới lượt ngay"
                >
                  <RotateCcw className="w-3 h-3" /> Reset ngay
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/35 border border-[var(--tbgm-border)]">
              <div className="text-[11px] text-[var(--tbgm-muted)]">Lượt giải đố hôm nay</div>
              <div className="font-mono-num font-bold text-sm text-[var(--tbgm-primary)] mt-0.5">
                {quizAutoResetEnabled
                  ? `${playsToday} / ${quizDailyLimit} lượt`
                  : `${playsToday} câu (Không giới hạn)`}
              </div>
            </div>

            <div className="p-2.5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/35 border border-[var(--tbgm-border)]">
              <div className="text-[11px] text-[var(--tbgm-muted)]">Đếm ngược reset 00:00</div>
              <div className="font-mono-num font-bold text-sm mt-0.5">
                ⏳ <MidnightCountdownText />
              </div>
            </div>

            <div className="p-2.5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/35 border border-[var(--tbgm-border)]">
              <div className="text-[11px] text-[var(--tbgm-muted)]">Ngân hàng câu đố random</div>
              <div className="font-mono-num font-bold text-sm mt-0.5">
                {solvedIds.length} / {QUIZ_QUESTIONS.length} câu đã giải
              </div>
            </div>
          </div>

          {quizAutoResetEnabled && (
            <div className="h-2 rounded-full bg-rose-100 dark:bg-rose-950 overflow-hidden">
              <div
                className="h-full bg-[var(--tbgm-primary)] transition-all"
                style={{ width: `${Math.min(100, Math.round((playsToday / quizDailyLimit) * 100))}%` }}
              />
            </div>
          )}
        </div>

        {/* Active Quiz Card or Daily Limit Reached Banner */}
        {outOfTurns ? (
          <div className="bakery-card rounded-3xl p-7 max-w-2xl text-center space-y-3 border-2 border-rose-200 dark:border-rose-800">
            <div className="text-4xl">🌙✨</div>
            <h2 className="font-display font-bold text-xl">
              Bạn đã hoàn thành đủ {quizDailyLimit}/{quizDailyLimit} lượt giải đố hôm nay!
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-md mx-auto leading-relaxed">
              Hệ thống sẽ tự động làm mới toàn bộ {quizDailyLimit} lượt giải đố vào đúng{' '}
              <strong className="text-[var(--tbgm-primary)]">00:00 đêm nay</strong>.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-[var(--tbgm-border)] font-mono-num font-bold text-sm text-[var(--tbgm-primary)]">
              <Clock className="w-4 h-4" />
              <span>Tự động reset sau: <MidnightCountdownText /></span>
            </div>
          </div>
        ) : (
          <div className="bakery-card rounded-3xl p-6 max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--tbgm-primary)]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Chủ đề: {activeQuestion.topic}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setQuizAutoRandom10s((v) => !v);
                    setQuizRandomCountdown(10);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--tbgm-border)] text-[11px] font-bold bg-rose-50/80 dark:bg-rose-950/40 cursor-pointer"
                >
                  🎲 Random 10s: {quizAutoRandom10s ? `${quizRandomCountdown}s` : 'Tắt'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizRandomCountdown(10);
                    advanceToRandomQuiz(solvedIds, activeQuestion.id);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--tbgm-border)] text-[11px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 cursor-pointer"
                >
                  <Shuffle className="w-3 h-3" /> Đổi câu random
                </button>
              </div>
            </div>

            <h2 className="font-display font-bold text-lg sm:text-xl leading-snug">
              {activeQuestion.question}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeQuestion.options.map((opt, i) => {
                const isWrong = quizWrongOpts.includes(i);
                const isCorrectHighlight = quizSolvedJustNow && i === activeQuestion.correctIndex;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={quizSolvedJustNow || isWrong}
                    onClick={() => handleAnswer(i)}
                    className={`p-3.5 rounded-2xl border text-left text-sm font-bold transition-all cursor-pointer ${
                      isCorrectHighlight
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : isWrong
                          ? 'border-rose-300 bg-rose-50/70 dark:bg-rose-950/30 text-rose-400 line-through opacity-65 cursor-not-allowed'
                          : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400'
                    }`}
                  >
                    {String.fromCharCode(65 + i)}. {opt}
                  </button>
                );
              })}
            </div>

            {quizFeedback && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--tbgm-border)]">
                <span
                  className={`text-xs sm:text-sm font-bold ${
                    quizFeedback.type === 'correct'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[var(--tbgm-primary)]'
                  }`}
                >
                  {quizFeedback.text}
                </span>
                {quizSolvedJustNow && (!quizAutoResetEnabled || playsToday < quizDailyLimit) && (
                  <button
                    type="button"
                    onClick={() => advanceToRandomQuiz(solvedIds, activeQuestion.id)}
                    className="px-4 py-1.5 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" /> Câu random tiếp theo →
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // 5. TRANG TRẠI (4 Khu Vực Riêng Biệt · 14 Ô Đất / Khu · 48 Loại Hạt Giống)
  // ============================================================================
  if (location.mode === 'farm') {
    const allPlots = normalizeFarmPlots(entertainment.farmPlots);
    const currentZone = FARM_ZONES.find((z) => z.id === activeFarmZone) || FARM_ZONES[0];
    const zoneCrops = FARM_CROPS.filter((c) => c.zoneId === currentZone.id);
    const activeCrop =
      zoneCrops.find((c) => c.id === selectedCropId) || zoneCrops[0] || FARM_CROPS[0];
    const zonePlots = allPlots.filter((p) => p.zoneId === currentZone.id);

    const handleSelectFarmZone = (zoneId: FarmZoneId) => {
      setActiveFarmZone(zoneId);
      const firstCropInZone = FARM_CROPS.find((c) => c.zoneId === zoneId);
      if (firstCropInZone) {
        setSelectedCropId(firstCropInZone.id);
      }
    };

    const plant = (plotId: number) => {
      const now = Date.now();
      setNowTick(now);
      updateEntertainment((prev) => ({
        ...prev,
        farmPlots: normalizeFarmPlots(prev.farmPlots).map((p) =>
          p.id === plotId
            ? {
                ...p,
                cropId: activeCrop.id,
                cropName: activeCrop.name,
                emoji: activeCrop.emoji,
                plantedAt: now,
                readyAt: now + activeCrop.growSeconds * 1000,
                watered: false,
              }
            : p
        ),
      }));
    };

    const plantAllEmptyInZone = () => {
      const emptyIds = new Set(zonePlots.filter((p) => !p.cropId).map((p) => p.id));
      if (emptyIds.size === 0) {
        pushToast(`Cả ${zonePlots.length} ô đất trong ${currentZone.shortName} đều đang có cây rồi! 🌱`, 'info');
        return;
      }
      const now = Date.now();
      setNowTick(now);
      updateEntertainment((prev) => ({
        ...prev,
        farmPlots: normalizeFarmPlots(prev.farmPlots).map((p) =>
          emptyIds.has(p.id)
            ? {
                ...p,
                cropId: activeCrop.id,
                cropName: activeCrop.name,
                emoji: activeCrop.emoji,
                plantedAt: now,
                readyAt: now + activeCrop.growSeconds * 1000,
                watered: false,
              }
            : p
        ),
      }));
      pushToast(`Đã gieo ${emptyIds.size} ô ${activeCrop.emoji} ${activeCrop.name} tại ${currentZone.shortName}!`, 'sparkle');
    };

    const waterPlot = (plotId: number) => {
      const now = Date.now();
      setNowTick(now);
      updateEntertainment((prev) => ({
        ...prev,
        farmPlots: normalizeFarmPlots(prev.farmPlots).map((p) =>
          p.id === plotId ? { ...p, readyAt: now, watered: true } : p
        ),
      }));
    };

    const waterAllInZone = () => {
      const growingIds = new Set(
        zonePlots
          .filter((p) => p.cropId && !(p.readyAt && nowTick >= p.readyAt))
          .map((p) => p.id)
      );
      if (growingIds.size === 0) {
        pushToast('Không có ô nào đang chờ tưới nước trong khu này! 💧', 'info');
        return;
      }
      const now = Date.now();
      updateEntertainment((prev) => ({
        ...prev,
        farmPlots: normalizeFarmPlots(prev.farmPlots).map((p) =>
          growingIds.has(p.id) ? { ...p, readyAt: now, watered: true } : p
        ),
      }));
      setNowTick(Date.now());
      pushToast(`💧 Đã tưới nhanh ${growingIds.size} ô đất trong ${currentZone.shortName} — tất cả đã chín!`, 'sparkle');
    };

    // =========================================================================
    // TRANG TRÍ KHU VƯỜN & ĐIỂM "ĐỘ NGỌT NGÀO" (Fences, Lanterns, Statues...)
    // =========================================================================
    const ownedFarmDecors = entertainment.ownedFarmDecors || {};
    const placedFarmDecors = entertainment.placedFarmDecors || [];
    const zonePlacedDecors = placedFarmDecors.filter((d) => d.zoneId === currentZone.id);
    const zoneSweetness = computeFarmSweetness(placedFarmDecors, currentZone.id);
    const totalSweetness = computeFarmSweetness(placedFarmDecors);
    const sweetnessTier = getGardenSweetnessTier(totalSweetness);
    const resolvedSeasonId =
      gardenSeasonMode === 'auto'
        ? getSeasonForMonth(gardenCurrentMonth)
        : gardenSeasonMode;
    const resolvedWeatherId =
      gardenWeatherMode === 'auto'
        ? getAutoWeatherForSeason(resolvedSeasonId)
        : gardenWeatherMode;
    const activeFantasyWeather =
      GARDEN_FANTASY_WEATHERS[resolvedWeatherId] || GARDEN_FANTASY_WEATHERS['clear-bliss'];
    const harvestExpPerPlot =
      22 + sweetnessTier.bonusExp + activeFantasyWeather.bonusExp;

    const buyFarmDecor = (decorId: string) => {
      const def = FARM_DECORS.find((d) => d.id === decorId);
      if (!def) return;
      const currentTotalDream = getTotalDreamCount(entertainment);
      if (currentTotalDream < def.priceDream) {
        pushToast(
          `Chưa đủ Dream để mua ${def.emoji} ${def.name}! Cần ${def.priceDream.toLocaleString('vi-VN')} Dream (hiện có ${currentTotalDream.toLocaleString('vi-VN')}).`,
          'error'
        );
        return;
      }

      updateEntertainment((prev) => {
        let remaining = def.priceDream;
        const nextDreamBalances = {} as Record<KonpeitoTier, number>;
        for (const tier of DREAM_TIERS) {
          const bal = getDreamTierBalance(tier, prev);
          if (remaining > 0 && bal > 0) {
            const take = Math.min(bal, remaining);
            nextDreamBalances[tier] = bal - take;
            remaining -= take;
          } else {
            nextDreamBalances[tier] = bal;
          }
        }
        const prevOwned = prev.ownedFarmDecors || {};
        return {
          ...prev,
          coins: nextDreamBalances.A,
          konpeitoS: nextDreamBalances.S,
          konpeitoSPlus: nextDreamBalances['S+'],
          dreamBalances: nextDreamBalances,
          ownedFarmDecors: {
            ...prevOwned,
            [def.id]: (prevOwned[def.id] || 0) + 1,
          },
        };
      });

      setSelectedDecorId(def.id);
      triggerSweetHarvestEffect({ emojis: [def.emoji, '🎀', '✨'], isBulk: false });
      pushToast(
        `Đã mua ${def.emoji} ${def.name} (+${def.sweetness} Độ ngọt ngào khi đặt vào vườn)! 🎀`,
        'sparkle'
      );
    };

    const placeFarmDecorInSlot = (decorId: string, preferredSlot?: number) => {
      const def = FARM_DECORS.find((d) => d.id === decorId);
      if (!def) return;
      const ownedQty = ownedFarmDecors[def.id] || 0;
      if (ownedQty <= 0) {
        pushToast(`Bạn chưa có ${def.emoji} ${def.name} trong kho. Hãy bấm "Mua ngay" trước nhé!`, 'info');
        return;
      }
      const occupiedSlots = new Set(zonePlacedDecors.map((d) => d.slotIndex));
      let targetSlot =
        typeof preferredSlot === 'number' && !occupiedSlots.has(preferredSlot) ? preferredSlot : -1;
      if (targetSlot < 0) {
        for (let s = 0; s < FARM_DECOR_SLOTS_PER_ZONE; s += 1) {
          if (!occupiedSlots.has(s)) {
            targetSlot = s;
            break;
          }
        }
      }
      if (targetSlot < 0) {
        pushToast(
          `${currentZone.shortName} đã đặt đủ ${FARM_DECOR_SLOTS_PER_ZONE} vật phẩm trang trí rồi! Bấm vào món đang đặt để cất về kho nếu muốn đổi nhé.`,
          'info'
        );
        return;
      }

      updateEntertainment((prev) => {
        const prevOwned = prev.ownedFarmDecors || {};
        const qty = prevOwned[def.id] || 0;
        if (qty <= 0) return prev;
        const prevPlaced = prev.placedFarmDecors || [];
        return {
          ...prev,
          ownedFarmDecors: {
            ...prevOwned,
            [def.id]: Math.max(0, qty - 1),
          },
          placedFarmDecors: [
            ...prevPlaced,
            {
              instanceId: `fdec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              decorId: def.id,
              zoneId: currentZone.id,
              slotIndex: targetSlot,
            },
          ],
        };
      });

      triggerSweetHarvestEffect({ emojis: [def.emoji, '💖', '✨'], isBulk: false });
      pushToast(
        `Đã đặt ${def.emoji} ${def.name} vào ${currentZone.shortName} (+${def.sweetness} Độ ngọt ngào)! ✨`,
        'sparkle'
      );
    };

    const removePlacedFarmDecor = (instanceId: string) => {
      const target = placedFarmDecors.find((d) => d.instanceId === instanceId);
      if (!target) return;
      const def = FARM_DECORS.find((d) => d.id === target.decorId);
      updateEntertainment((prev) => {
        const prevOwned = prev.ownedFarmDecors || {};
        const prevPlaced = prev.placedFarmDecors || [];
        return {
          ...prev,
          ownedFarmDecors: {
            ...prevOwned,
            [target.decorId]: (prevOwned[target.decorId] || 0) + 1,
          },
          placedFarmDecors: prevPlaced.filter((d) => d.instanceId !== instanceId),
        };
      });
      if (def) {
        pushToast(`Đã cất ${def.emoji} ${def.name} về kho trang trí vườn.`, 'info');
      }
    };

    const triggerHarvestFeedback = (params: {
      plotEntries: Array<{
        plotId: number;
        emoji: string;
        cropName: string;
        dream: number;
        candy: number;
        star: number;
      }>;
      title: string;
      dreamTotal: number;
      candyTotal: number;
      starTotal: number;
      expTotal: number;
      origin?: { x: number; y: number };
      isBulk?: boolean;
    }) => {
      harvestBurstSeqRef.current += 1;
      const burstKey = harvestBurstSeqRef.current;
      const sweetSubtitles = [
        'Tươi ngon ngọt lịm! Tiền thưởng đã cộng thẳng vào ví rồi nè~',
        'Thu hoạch siêu mướt! Dream, Candy & Star đã cập nhật tức thì ✨',
        'Nông sản thơm lừng vừa về giỏ! Nhận trọn quà ngọt ngào nha~',
        'Giỏi hết nấc luôn! Số dư tài khoản vừa tăng vèo vèo rồi đó 💖',
      ];
      const subtitle = sweetSubtitles[burstKey % sweetSubtitles.length];

      setHarvestPlotBursts((prev) => {
        const next = { ...prev };
        for (const entry of params.plotEntries) {
          next[entry.plotId] = {
            burstKey,
            emoji: entry.emoji,
            cropName: entry.cropName,
            dream: entry.dream,
            candy: entry.candy,
            star: entry.star,
          };
        }
        return next;
      });

      const affectedIds = params.plotEntries.map((e) => e.plotId);
      window.setTimeout(() => {
        setHarvestPlotBursts((prev) => {
          const next = { ...prev };
          for (const pid of affectedIds) {
            if (next[pid]?.burstKey === burstKey) {
              delete next[pid];
            }
          }
          return next;
        });
      }, 1550);

      setHarvestCelebration({
        burstKey,
        emojis: Array.from(new Set(params.plotEntries.map((e) => e.emoji))).slice(0, 4),
        title: params.title,
        subtitle,
        dreamTotal: params.dreamTotal,
        candyTotal: params.candyTotal,
        starTotal: params.starTotal,
        expTotal: params.expTotal,
      });

      if (harvestCelebrationTimerRef.current) {
        window.clearTimeout(harvestCelebrationTimerRef.current);
      }
      harvestCelebrationTimerRef.current = window.setTimeout(() => {
        setHarvestCelebration((prev) => (prev?.burstKey === burstKey ? null : prev));
      }, 2700);

      triggerSweetHarvestEffect({
        emojis: params.plotEntries.map((e) => e.emoji),
        origin: params.origin,
        isBulk: params.isBulk,
      });
    };

    const harvest = (plotId: number, e?: React.MouseEvent<HTMLButtonElement>) => {
      const plot = allPlots.find((p) => p.id === plotId);
      if (!plot || !plot.cropId) return;
      const crop = FARM_CROPS.find((c) => c.id === plot.cropId) || FARM_CROPS[0];

      let origin: { x: number; y: number } | undefined;
      if (e && typeof window !== 'undefined' && window.innerWidth > 0 && window.innerHeight > 0) {
        const rect = e.currentTarget.getBoundingClientRect();
        origin = {
          x: Math.max(0.08, Math.min(0.92, (rect.left + rect.width / 2) / window.innerWidth)),
          y: Math.max(0.12, Math.min(0.88, (rect.top + rect.height / 2) / window.innerHeight)),
        };
      }

      updateEntertainment((prev) => {
        const nextDream = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          { A: activeFantasyWeather.bonusDream }
        );
        const nextCandy = mergeCandyDrops(
          prev.candyBalances,
          prev.secondaryHeartCoins,
          { F: activeFantasyWeather.bonusCandy }
        );
        const nextStar = mergeStarDrops(prev.starBalances, {
          E: activeFantasyWeather.bonusStar,
        });
        return {
          ...prev,
          coins: nextDream.A,
          konpeitoS: nextDream.S,
          konpeitoSPlus: nextDream['S+'],
          dreamBalances: nextDream,
          secondaryHeartCoins: nextCandy.F,
          candyBalances: nextCandy,
          starBalances: nextStar,
          farmPlots: normalizeFarmPlots(prev.farmPlots).map((p) =>
            p.id === plotId ? { id: p.id, zoneId: p.zoneId, cropId: null } : p
          ),
        };
      });
      const gained = rewardActivity({
        locationId: location.id,
        coins: 420,
        exp: harvestExpPerPlot,
        item: {
          id: `harvest-${crop.id}`,
          name: crop.name,
          emoji: crop.emoji,
          category: 'ingredient',
          rarity: crop.rarity,
          description: `Nông sản tươi thu hoạch từ ${currentZone.name}.`,
        },
        toastText: `Thu hoạch ${crop.emoji} ${crop.name} (+Phúc lành ${activeFantasyWeather.emoji} ${activeFantasyWeather.shortName})! 🌾`,
      });

      const plotDream = gained.dreamTotal + activeFantasyWeather.bonusDream;
      const plotCandy = gained.candyTotal + activeFantasyWeather.bonusCandy;
      const plotStar = gained.starTotal + activeFantasyWeather.bonusStar;

      triggerHarvestFeedback({
        plotEntries: [
          {
            plotId,
            emoji: crop.emoji,
            cropName: crop.name,
            dream: plotDream,
            candy: plotCandy,
            star: plotStar,
          },
        ],
        title: `Thu hoạch ${crop.emoji} ${crop.name} (+Lộc ${activeFantasyWeather.emoji} ${activeFantasyWeather.shortName})!`,
        dreamTotal: plotDream,
        candyTotal: plotCandy,
        starTotal: plotStar,
        expTotal: gained.expGained,
        origin,
        isBulk: false,
      });
    };

    const harvestAllReadyInZone = () => {
      const readyPlots = zonePlots.filter(
        (p) => p.cropId && Boolean(p.readyAt && nowTick >= p.readyAt)
      );
      if (readyPlots.length === 0) {
        pushToast(`Chưa có cây nào chín để thu hoạch trong ${currentZone.shortName}!`, 'info');
        return;
      }
      const readyIds = new Set(readyPlots.map((p) => p.id));
      const harvestedCounts = new Map<string, { crop: (typeof FARM_CROPS)[number]; qty: number }>();
      for (const p of readyPlots) {
        const crop = FARM_CROPS.find((c) => c.id === p.cropId) || FARM_CROPS[0];
        const prevEntry = harvestedCounts.get(crop.id);
        harvestedCounts.set(crop.id, { crop, qty: (prevEntry?.qty || 0) + 1 });
      }

      // Clear all harvested plots, add extra harvested items & credit currency drops for the (count - 1) additional plots
      const harvestedList = Array.from(harvestedCounts.values());
      const primaryCrop = harvestedList[0]?.crop || activeCrop;
      const count = readyPlots.length;
      const extraRollsCount = Math.max(0, count - 1);
      const extraDreamResults = Array.from({ length: extraRollsCount }, () =>
        rollRandomDreamRewards()
      );
      const extraCandyResults = Array.from({ length: extraRollsCount }, () =>
        rollRandomCandyRewards(rollQuestCandyCount())
      );
      const extraStarResults = Array.from({ length: extraRollsCount }, () =>
        rollRandomStarRewards(rollQuestStarCount())
      );
      const extraExpTotal = Array.from({ length: extraRollsCount }, () =>
        rollFeatureGrindExp()
      ).reduce((sum, v) => sum + v, 0);

      updateEntertainment((prev) => {
        const nextInventory = [...prev.inventory];
        for (const { crop, qty } of harvestedList) {
          const extraQty = crop.id === primaryCrop.id ? qty - 1 : qty;
          if (extraQty <= 0) continue;
          const itemId = `harvest-${crop.id}`;
          const existingIdx = nextInventory.findIndex((it) => it.id === itemId);
          if (existingIdx >= 0) {
            nextInventory[existingIdx] = {
              ...nextInventory[existingIdx],
              quantity: nextInventory[existingIdx].quantity + extraQty,
            };
          } else {
            nextInventory.unshift({
              id: itemId,
              name: crop.name,
              emoji: crop.emoji,
              category: 'ingredient',
              rarity: crop.rarity,
              quantity: extraQty,
              description: `Nông sản tươi thu hoạch từ ${currentZone.name}.`,
            });
          }
        }

        let nextDreamBalances = prev.dreamBalances;
        let nextCoins = prev.coins;
        let nextKonpeitoS = prev.konpeitoS;
        let nextKonpeitoSPlus = prev.konpeitoSPlus;
        for (const res of extraDreamResults) {
          const merged = mergeDreamDrops(
            nextDreamBalances,
            nextCoins,
            nextKonpeitoS,
            nextKonpeitoSPlus,
            res.drops
          );
          nextDreamBalances = merged;
          nextCoins = merged.A;
          nextKonpeitoS = merged.S;
          nextKonpeitoSPlus = merged['S+'];
        }

        let nextCandyBalances = prev.candyBalances;
        let nextSecondaryHeartCoins = prev.secondaryHeartCoins;
        for (const res of extraCandyResults) {
          const merged = mergeCandyDrops(nextCandyBalances, nextSecondaryHeartCoins, res.drops);
          nextCandyBalances = merged;
          nextSecondaryHeartCoins = merged.F;
        }

        let nextStarBalances = prev.starBalances;
        for (const res of extraStarResults) {
          nextStarBalances = mergeStarDrops(nextStarBalances, res.drops);
        }

        const nextExp = prev.exp + extraExpTotal;
        return {
          ...prev,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          coins: nextCoins,
          konpeitoS: nextKonpeitoS,
          konpeitoSPlus: nextKonpeitoSPlus,
          dreamBalances: nextDreamBalances,
          secondaryHeartCoins: nextSecondaryHeartCoins,
          candyBalances: nextCandyBalances,
          starBalances: nextStarBalances,
          farmPlots: normalizeFarmPlots(prev.farmPlots).map((p) =>
            readyIds.has(p.id) ? { id: p.id, zoneId: p.zoneId, cropId: null } : p
          ),
          inventory: nextInventory,
        };
      });

      const baseGained = rewardActivity({
        locationId: location.id,
        coins: 420 * count,
        exp: 390,
        item: {
          id: `harvest-${primaryCrop.id}`,
          name: primaryCrop.name,
          emoji: primaryCrop.emoji,
          category: 'ingredient',
          rarity: primaryCrop.rarity,
          description: `Nông sản tươi thu hoạch từ ${currentZone.name}.`,
        },
        toastText: `Thu hoạch nhanh ${count} ô tại ${currentZone.emoji} ${currentZone.shortName}! ✨`,
      });

      const totalDreamGained =
        baseGained.dreamTotal + extraDreamResults.reduce((sum, r) => sum + r.totalCount, 0);
      const totalCandyGained =
        baseGained.candyTotal + extraCandyResults.reduce((sum, r) => sum + r.totalCount, 0);
      const totalStarGained =
        baseGained.starTotal + extraStarResults.reduce((sum, r) => sum + r.totalCount, 0);
      const totalExpGained = baseGained.expGained + extraExpTotal;

      const perPlotEntries = readyPlots.map((p, idx) => {
        const crop = FARM_CROPS.find((c) => c.id === p.cropId) || FARM_CROPS[0];
        const dreamForPlot =
          idx === 0 ? baseGained.dreamTotal : extraDreamResults[idx - 1]?.totalCount || 0;
        const candyForPlot =
          idx === 0 ? baseGained.candyTotal : extraCandyResults[idx - 1]?.totalCount || 0;
        const starForPlot =
          idx === 0 ? baseGained.starTotal : extraStarResults[idx - 1]?.totalCount || 0;
        return {
          plotId: p.id,
          emoji: crop.emoji,
          cropName: crop.name,
          dream: dreamForPlot,
          candy: candyForPlot,
          star: starForPlot,
        };
      });

      triggerHarvestFeedback({
        plotEntries: perPlotEntries,
        title: `Thu hoạch trọn ${count} ô tại ${currentZone.emoji} ${currentZone.shortName}!`,
        dreamTotal: totalDreamGained,
        candyTotal: totalCandyGained,
        starTotal: totalStarGained,
        expTotal: totalExpGained,
        isBulk: true,
      });
    };

    const emptyCountInZone = zonePlots.filter((p) => !p.cropId).length;
    const growingCountInZone = zonePlots.filter(
      (p) => p.cropId && !(p.readyAt && nowTick >= p.readyAt)
    ).length;
    const readyCountInZone = zonePlots.filter(
      (p) => p.cropId && Boolean(p.readyAt && nowTick >= p.readyAt)
    ).length;

    const liveDreamTotal = getTotalDreamCount(entertainment);
    const liveCandyTotal = getTotalCandyCount(entertainment);
    const liveStarTotal = getTotalStarCount(entertainment);

    return (
      <div className="space-y-5 pb-16 relative">
        {HeaderBar}

        <GardenSeasonalStage
          currentMonth={gardenCurrentMonth}
          seasonMode={gardenSeasonMode}
          onSelectSeasonMode={handleSelectGardenSeasonMode}
          weatherMode={gardenWeatherMode}
          onSelectWeatherMode={handleSelectGardenWeatherMode}
          onRandomizeWeather={handleRandomizeGardenWeather}
          claimedWeatherIds={claimedWeatherIds}
          onClaimWeatherReward={handleClaimGardenWeatherReward}
          particlesEnabled={gardenParticlesEnabled}
          onToggleParticles={() => setGardenParticlesEnabled((v) => !v)}
          animationsAllowed={settings.animationsEnabled}
        >
        {/* Dải Số Dư Tài Khoản Cập Nhật Tức Thì Khi Thu Hoạch (Dream · Candy · Star) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div
            key={`farm-dream-${harvestCelebration?.burstKey ?? 0}`}
            className={`bakery-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3 relative overflow-visible border border-pink-300/60 dark:border-pink-700/60 ${
              harvestCelebration ? 'animate-tbgm-currency-bump ring-2 ring-pink-400/50' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-pink-500/15 flex items-center justify-center shrink-0">
                <KonpeitoIcon size="md" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold tbgm-permanent-black">Số dư Dream</div>
                <div className="text-base font-black font-mono-num tbgm-permanent-black truncate">
                  {liveDreamTotal.toLocaleString('vi-VN')}
                </div>
              </div>
            </div>
            {harvestCelebration && (
              <span
                key={`delta-dream-${harvestCelebration.burstKey}`}
                className="animate-tbgm-delta-rise pointer-events-none px-2.5 py-1 rounded-full text-xs font-black bg-pink-500 text-white shadow-md whitespace-nowrap"
              >
                +{harvestCelebration.dreamTotal.toLocaleString('vi-VN')} ✨
              </span>
            )}
          </div>

          <div
            key={`farm-candy-${harvestCelebration?.burstKey ?? 0}`}
            className={`bakery-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3 relative overflow-visible border border-rose-300/60 dark:border-rose-700/60 ${
              harvestCelebration ? 'animate-tbgm-currency-bump ring-2 ring-rose-400/50' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 flex items-center justify-center shrink-0">
                <CandyIcon size="md" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold tbgm-permanent-black">Số dư Candy</div>
                <div className="text-base font-black font-mono-num tbgm-permanent-black truncate">
                  {liveCandyTotal.toLocaleString('vi-VN')}
                </div>
              </div>
            </div>
            {harvestCelebration && (
              <span
                key={`delta-candy-${harvestCelebration.burstKey}`}
                className="animate-tbgm-delta-rise pointer-events-none px-2.5 py-1 rounded-full text-xs font-black bg-rose-500 text-white shadow-md whitespace-nowrap"
              >
                +{harvestCelebration.candyTotal.toLocaleString('vi-VN')} 🍬
              </span>
            )}
          </div>

          <div
            key={`farm-star-${harvestCelebration?.burstKey ?? 0}`}
            className={`bakery-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3 relative overflow-visible border border-amber-300/60 dark:border-amber-700/60 ${
              harvestCelebration ? 'animate-tbgm-currency-bump ring-2 ring-amber-400/50' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                <StarIcon size="md" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold tbgm-permanent-black">Số dư Star</div>
                <div className="text-base font-black font-mono-num tbgm-permanent-black truncate">
                  {liveStarTotal.toLocaleString('vi-VN')}
                </div>
              </div>
            </div>
            {harvestCelebration && (
              <span
                key={`delta-star-${harvestCelebration.burstKey}`}
                className="animate-tbgm-delta-rise pointer-events-none px-2.5 py-1 rounded-full text-xs font-black bg-amber-500 text-white shadow-md whitespace-nowrap"
              >
                +{harvestCelebration.starTotal.toLocaleString('vi-VN')} ⭐
              </span>
            )}
          </div>
        </div>

        {/* Hiệu Ứng Ribbon Ngọt Ngào Nổi Lên Khi Thu Hoạch Thành Công */}
        {harvestCelebration && (
          <div
            key={`harvest-banner-${harvestCelebration.burstKey}`}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[80] w-[min(92vw,440px)] pointer-events-none"
          >
            <div className="animate-tbgm-sweet-banner rounded-3xl p-3.5 border-2 border-pink-300/90 dark:border-pink-600/80 bg-gradient-to-r from-rose-50/95 via-pink-50/95 to-amber-50/95 dark:from-rose-950/95 dark:via-pink-950/95 dark:to-amber-950/95 shadow-2xl tbgm-permanent-black">
              <div className="flex items-center gap-3">
                <div className="animate-tbgm-mascot-hop text-3xl leading-none shrink-0 flex items-center">
                  {harvestCelebration.emojis.slice(0, 2).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black truncate">
                    {harvestCelebration.title}
                  </div>
                  <div className="text-[11px] font-semibold mt-0.5">
                    {harvestCelebration.subtitle}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black bg-pink-500/15">
                      +{harvestCelebration.dreamTotal.toLocaleString('vi-VN')}
                      <KonpeitoIcon size="xs" />
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black bg-rose-500/15">
                      +{harvestCelebration.candyTotal.toLocaleString('vi-VN')}
                      <CandyIcon size="xs" />
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black bg-amber-500/15">
                      +{harvestCelebration.starTotal.toLocaleString('vi-VN')}
                      <StarIcon size="xs" />
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/15">
                      +{harvestCelebration.expTotal} EXP
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Linh Thú Đi Dạo Trong Khu Vườn (Kết nối Góc Linh Thú & Khu Trồng Trọt) */}
        <GardenSpiritStroll
          spirits={entertainment.spirits}
          selectedSpiritId={entertainment.gardenSpiritId}
          onSelectSpirit={(spiritId) => {
            updateEntertainment((prev) => ({ ...prev, gardenSpiritId: spiritId }));
            if (spiritId) {
              const picked = entertainment.spirits.find((sp) => sp.id === spiritId);
              if (picked) {
                pushToast(
                  `${picked.emoji} ${picked.name} đã ra dạo chơi trong ${currentZone.name}!`,
                  'sparkle'
                );
              }
            } else {
              pushToast('Đã gọi bé Linh Thú về nghỉ ngơi trong nhà rồi nhé!', 'info');
            }
          }}
          onInteractSpirit={(spirit) => {
            interactWithSpirit(spirit.id, 'play');
          }}
          zoneName={currentZone.shortName}
          zoneEmoji={currentZone.emoji}
          readyCropCount={readyCountInZone}
          growingCropCount={growingCountInZone}
          placedDecorEmojis={zonePlacedDecors
            .map((d) => FARM_DECORS.find((def) => def.id === d.decorId)?.emoji)
            .filter((e): e is string => Boolean(e))}
          animationsEnabled={settings.animationsEnabled}
          activeSeasonId={resolvedSeasonId}
          activeWeatherEmoji={activeFantasyWeather.emoji}
          activeWeatherName={activeFantasyWeather.shortName}
          activeWeatherReaction={activeFantasyWeather.spiritReaction}
        />

        {/* 4 Tab Khu Vực Trang Trại Riêng Biệt */}
        <div className="bakery-card rounded-3xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-black flex items-center gap-1.5">
                <span>🏡 Chọn Khu Vực Trồng Trọt</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 tbgm-permanent-black border border-emerald-400/40">
                  {FARM_CROPS.length} loại hạt · {allPlots.length} ô đất
                </span>
              </div>
              <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">{currentZone.tagline}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {FARM_ZONES.map((zone) => {
              const zPlots = allPlots.filter((p) => p.zoneId === zone.id);
              const zPlanted = zPlots.filter((p) => Boolean(p.cropId)).length;
              const zReady = zPlots.filter(
                (p) => p.cropId && Boolean(p.readyAt && nowTick >= p.readyAt)
              ).length;
              const zSeedCount = FARM_CROPS.filter((c) => c.zoneId === zone.id).length;
              const isSelected = zone.id === currentZone.id;

              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => handleSelectFarmZone(zone.id)}
                  className={`rounded-2xl p-3 text-left border transition-all cursor-pointer ${
                    isSelected
                      ? zone.activeTabStyle
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-lg leading-none">{zone.emoji}</span>
                    {zReady > 0 ? (
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-white/25 text-white'
                            : 'bg-emerald-500 text-white'
                        }`}
                      >
                        ✨ {zReady} chín
                      </span>
                    ) : (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-black/5 dark:bg-white/10 tbgm-permanent-black'
                        }`}
                      >
                        {zPlanted}/{zone.plotCount} ô
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-black mt-2 truncate">{zone.shortName}</div>
                  <div
                    className={`text-[11px] font-medium mt-0.5 ${
                      isSelected ? 'text-white/90' : 'text-[var(--tbgm-muted)]'
                    }`}
                  >
                    {zSeedCount} hạt giống · {zone.plotCount} ô đất
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Khu Vực Trang Trí & Điểm 'Độ Ngọt Ngào' Của Khu Vườn */}
        <div className="bakery-card rounded-3xl p-4 space-y-3 border-2 border-pink-200/80 dark:border-pink-800/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-black tbgm-permanent-black">
                  {sweetnessTier.emoji} Độ Ngọt Ngào Khu Vườn: {totalSweetness.toLocaleString('vi-VN')} điểm
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-pink-500/15 tbgm-permanent-black border border-pink-300/60 dark:border-pink-700/60">
                  {sweetnessTier.title}
                </span>
                {sweetnessTier.bonusExp > 0 && (
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 tbgm-permanent-black border border-emerald-400/50">
                    +{sweetnessTier.bonusExp} EXP thưởng/ô thu hoạch
                  </span>
                )}
              </div>
              <p className="text-xs tbgm-permanent-black">
                Khu <strong>{currentZone.shortName}</strong> đang có{' '}
                <strong className="tbgm-permanent-black">{zoneSweetness} điểm Độ ngọt ngào</strong> ({zonePlacedDecors.length}/{FARM_DECOR_SLOTS_PER_ZONE} vị trí trang trí)
                {sweetnessTier.nextMilestone
                  ? ` · Cần thêm ${Math.max(0, sweetnessTier.nextMilestone - totalSweetness)} điểm để thăng hạng vườn!`
                  : ' · Đã đạt cảnh giới Vườn Cổ Tích tối thượng!'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDecorShopOpen((v) => !v)}
              className="px-4 h-9 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer shrink-0"
            >
              {decorShopOpen ? 'Đóng Cửa Hàng Trang Trí ✕' : '🎀 Mua & Đặt Trang Trí Vườn'}
            </button>
          </div>

          {/* 6 Vị Trí Đặt Hàng Rào, Đèn Lồng, Tượng Nhỏ Trong Khu Vườn Hiện Tại */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {Array.from({ length: FARM_DECOR_SLOTS_PER_ZONE }, (_, slotIdx) => {
              const placed = zonePlacedDecors.find((d) => d.slotIndex === slotIdx);
              const def = placed ? FARM_DECORS.find((d) => d.id === placed.decorId) : null;
              const selectedOwnedQty = ownedFarmDecors[selectedDecorId] || 0;
              const selectedDef = FARM_DECORS.find((d) => d.id === selectedDecorId) || FARM_DECORS[0];

              if (placed && def) {
                return (
                  <div
                    key={placed.instanceId}
                    className="rounded-2xl p-2.5 text-center border border-pink-300/80 dark:border-pink-700/70 bg-gradient-to-b from-pink-50/90 to-rose-50/70 dark:from-pink-950/50 dark:to-rose-950/40 space-y-1 tbgm-permanent-black"
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold tbgm-permanent-black">
                      <span>Góc #{slotIdx + 1}</span>
                      <span>+{def.sweetness} 💖</span>
                    </div>
                    <div className="text-3xl leading-none py-0.5">{def.emoji}</div>
                    <div className="text-[11px] font-bold truncate" title={def.name}>
                      {def.name}
                    </div>
                    <button
                      type="button"
                      onClick={() => removePlacedFarmDecor(placed.instanceId)}
                      className="w-full h-6 rounded-full text-[10px] font-bold border border-pink-300/70 dark:border-pink-700 hover:bg-pink-500/15 cursor-pointer"
                    >
                      Cất về kho
                    </button>
                  </div>
                );
              }

              return (
                <button
                  key={`empty-decor-slot-${currentZone.id}-${slotIdx}`}
                  type="button"
                  onClick={() => {
                    if (selectedOwnedQty > 0) {
                      placeFarmDecorInSlot(selectedDecorId, slotIdx);
                    } else {
                      setDecorShopOpen(true);
                    }
                  }}
                  className="rounded-2xl p-2.5 text-center border-2 border-dashed border-pink-300/60 dark:border-pink-800/70 bg-white/50 dark:bg-black/15 hover:border-pink-400 transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[104px] tbgm-permanent-black"
                >
                  <span className="text-[10px] font-bold">Góc #{slotIdx + 1}</span>
                  <span className="text-xl opacity-75">
                    {selectedOwnedQty > 0 ? selectedDef.emoji : '✨'}
                  </span>
                  <span className="text-[10px] font-bold leading-tight">
                    {selectedOwnedQty > 0 ? `Đặt ${selectedDef.emoji} (có ${selectedOwnedQty})` : '+ Đặt trang trí'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Cửa Hàng & Kho Vật Phẩm Trang Trí Vườn (16 món: Hàng Rào, Đèn Lồng, Tượng Nhỏ, Tiểu Cảnh) */}
          {decorShopOpen && (
            <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FARM_DECOR_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setDecorCategory(cat.id)}
                      className={`px-3 h-8 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                        decorCategory === cat.id
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                          : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
                      }`}
                    >
                      {cat.emoji} {cat.label}
                    </button>
                  ))}
                </div>
                <div className="text-[11px] font-bold tbgm-permanent-black">
                  Mua bằng Dream · Đặt tối đa {FARM_DECOR_SLOTS_PER_ZONE} món / mỗi khu vườn
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {FARM_DECORS.filter(
                  (d) => decorCategory === 'all' || d.category === decorCategory
                ).map((decor) => {
                  const ownedQty = ownedFarmDecors[decor.id] || 0;
                  const isPicked = selectedDecorId === decor.id;
                  return (
                    <div
                      key={decor.id}
                      onClick={() => setSelectedDecorId(decor.id)}
                      className={`rounded-2xl p-3 border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                        isPicked
                          ? 'border-pink-400 bg-pink-50/85 dark:bg-pink-950/40 ring-1 ring-pink-300'
                          : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-pink-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="text-3xl leading-none shrink-0">{decor.emoji}</div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black leading-snug tbgm-permanent-black">{decor.name}</div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10px] font-bold">
                            <span className="px-1.5 py-0.5 rounded-full bg-pink-500/15 tbgm-permanent-black">
                              +{decor.sweetness} Độ ngọt ngào
                            </span>
                            <span className="tbgm-permanent-black">Kho: {ownedQty}</span>
                          </div>
                          <p className="text-[11px] text-[var(--tbgm-muted)] mt-1 line-clamp-2">
                            {decor.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            buyFarmDecor(decor.id);
                          }}
                          className="flex-1 h-8 rounded-full text-[11px] font-bold bakery-btn-primary cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <span>Mua {decor.priceDream.toLocaleString('vi-VN')}</span>
                          <KonpeitoIcon size="xs" />
                        </button>
                        {ownedQty > 0 && (
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              placeFarmDecorInSlot(decor.id);
                            }}
                            className="px-3 h-8 rounded-full text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shrink-0"
                          >
                            Đặt ngay ✨
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bộ Chọn Hạt Giống Của Khu Hiện Tại */}
        <div className="bakery-card rounded-3xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black">
                {currentZone.emoji} Hạt giống {currentZone.name} ({zoneCrops.length} loại):
              </span>
              <span className="text-[11px] font-bold text-[var(--tbgm-muted)] inline-flex items-center gap-1 flex-wrap">
                <span>Mỗi lần thu hoạch: +350~500</span>
                <KonpeitoIcon size="xs" />
                <span>· +150~200</span>
                <CandyIcon size="xs" />
                <span>· +150~200</span>
                <StarIcon size="xs" />
                <span className="text-amber-700 dark:text-amber-300">· ⚡ +350~400 EXP</span>
              </span>
            </div>
            <div className="text-xs font-bold px-2.5 py-1 rounded-xl bg-[var(--tbgm-primary)]/10 text-[var(--tbgm-primary)] border border-[var(--tbgm-primary)]/30">
              Đang chọn: {activeCrop.emoji} {activeCrop.name} ({activeCrop.growSeconds}s)
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {zoneCrops.map((crop) => {
              const isSelected = activeCrop.id === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => setSelectedCropId(crop.id)}
                  className={`px-3 py-2 rounded-2xl text-left border transition-all cursor-pointer flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-sm'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
                  }`}
                >
                  <span className="text-xl leading-none shrink-0">{crop.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate">{crop.name}</div>
                    <div
                      className={`text-[10px] font-semibold flex items-center gap-1.5 ${
                        isSelected ? 'text-white/85' : 'text-[var(--tbgm-muted)]'
                      }`}
                    >
                      <span>⏱ {crop.growSeconds}s</span>
                      <span>·</span>
                      <span>{crop.rarity}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Thanh Thao Tác Nhanh Cho 14 Ô Đất Trong Khu */}
        <div className="bakery-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="text-xs font-bold flex flex-wrap items-center gap-2">
            <span className={`px-2.5 py-1 rounded-xl border ${currentZone.badgeStyle}`}>
              {currentZone.emoji} {currentZone.name} · {zonePlots.length} ô đất
            </span>
            <span className="tbgm-permanent-black">
              Trống: <strong>{emptyCountInZone}</strong> · Đang lớn:{' '}
              <strong>{growingCountInZone}</strong> · Đã chín:{' '}
              <strong>{readyCountInZone}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={plantAllEmptyInZone}
              disabled={emptyCountInZone === 0}
              className="px-3.5 h-8 rounded-full text-xs font-bold bakery-btn-primary disabled:opacity-45 cursor-pointer"
            >
              🌱 Gieo nhanh {emptyCountInZone > 0 ? `(${emptyCountInZone} ô)` : ''}
            </button>
            <button
              type="button"
              onClick={waterAllInZone}
              disabled={growingCountInZone === 0}
              className="px-3.5 h-8 rounded-full text-xs font-bold border border-sky-400/60 bg-sky-500/15 tbgm-permanent-black hover:bg-sky-500/25 disabled:opacity-45 cursor-pointer"
            >
              💧 Tưới cả khu {growingCountInZone > 0 ? `(${growingCountInZone})` : ''}
            </button>
            <button
              type="button"
              onClick={harvestAllReadyInZone}
              disabled={readyCountInZone === 0}
              className="px-3.5 h-8 rounded-full text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-45 cursor-pointer"
            >
              ✨ Thu hoạch cả khu {readyCountInZone > 0 ? `(${readyCountInZone})` : ''}
            </button>
          </div>
        </div>

        {/* 14 Ô Đất Trong Khu Đang Chọn */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {zonePlots.map((plot, index) => {
            const ready = Boolean(plot.readyAt && nowTick >= plot.readyAt);
            const remainSec = plot.readyAt
              ? Math.max(0, Math.ceil((plot.readyAt - nowTick) / 1000))
              : 0;
            const plotBurst = harvestPlotBursts[plot.id];
            return (
              <div
                key={plot.id}
                className={`bakery-card rounded-3xl p-3.5 text-center space-y-2.5 border-2 transition-all relative overflow-visible ${
                  plotBurst
                    ? 'border-pink-400 dark:border-pink-400 ring-2 ring-pink-300/60'
                    : ready
                      ? 'border-emerald-400 dark:border-emerald-500 shadow-sm'
                      : currentZone.cardBorderStyle
                }`}
              >
                {/* Vòng sáng pastel & Hiệu ứng bay lên ngay trên ô vừa thu hoạch */}
                {plotBurst && (
                  <>
                    <div
                      key={`ring-${plotBurst.burstKey}`}
                      className="animate-tbgm-harvest-ring pointer-events-none absolute inset-0 rounded-3xl border-2 border-pink-400/80 bg-pink-300/15"
                    />
                    <div
                      key={`float-${plotBurst.burstKey}`}
                      className="animate-tbgm-harvest-float pointer-events-none absolute -top-2 inset-x-0 z-20 flex flex-col items-center gap-0.5"
                    >
                      <span className="text-2xl drop-shadow-sm">
                        {plotBurst.emoji}✨
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md whitespace-nowrap">
                        +{plotBurst.dream} · +{plotBurst.candy} · +{plotBurst.star}
                      </span>
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--tbgm-muted)]">
                  <span>Ô #{index + 1}</span>
                  <span>{plot.cropId ? (ready ? '✨ Chín' : `⏱ ${remainSec}s`) : 'Trống'}</span>
                </div>
                <div className={`text-4xl py-1 leading-none ${ready ? 'animate-tbgm-mascot-hop' : ''}`}>
                  {plot.cropId ? (ready ? plot.emoji : '🌱') : '🟫'}
                </div>
                <div className="text-[11px] font-bold leading-snug min-h-[2rem] flex items-center justify-center">
                  {plot.cropId
                    ? ready
                      ? `${plot.cropName}`
                      : `Đang lớn (${plot.cropName})`
                    : 'Sẵn sàng gieo hạt'}
                </div>
                {!plot.cropId ? (
                  <button
                    type="button"
                    onClick={() => plant(plot.id)}
                    className="w-full h-8 rounded-full text-[11px] font-bold bakery-btn-primary cursor-pointer"
                  >
                    Gieo {activeCrop.emoji}
                  </button>
                ) : ready ? (
                  <button
                    type="button"
                    onClick={(e) => harvest(plot.id, e)}
                    className="w-full h-8 rounded-full text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    Thu hoạch ✨
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => waterPlot(plot.id)}
                    className="w-full h-8 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-sky-400 cursor-pointer"
                  >
                    💧 Tưới nhanh
                  </button>
                )}
              </div>
            );
          })}
        </div>
        </GardenSeasonalStage>
      </div>
    );
  }

  // ============================================================================
  // 6. HỒ CÂU CÁ (12 Gemstone Ponds & Permanent Fish Collection Handbook)
  // ============================================================================
  if (location.mode === 'fishing') {
    const currentPond = GEMSTONE_PONDS.find((p) => p.id === selectedPondId);
    const pondFishList = currentPond
      ? FISH_SPECIES.filter((f) => f.pondId === currentPond.id)
      : [];

    const handleCatchFish = (caught: FishSpecies) => {
      updateEntertainment((prev) => ({
        ...prev,
        caughtFish: {
          ...prev.caughtFish,
          [caught.id]: (prev.caughtFish[caught.id] || 0) + 1,
        },
      }));

      const res = rewardActivity({
        locationId: location.id,
        coins: 420,
        exp: 30,
        item: {
          id: caught.id,
          name: caught.name,
          emoji: caught.emoji,
          category: 'fish',
          rarity: caught.rarity === 'Thần Thoại' ? 'Huyền Thoại' : (caught.rarity as any),
          description: `Cá quý hiếm thuộc ${currentPond?.name || 'Hồ Đá Quý'}.`,
        },
        toastText: `Giật cần trúng ${caught.emoji} ${caught.name}! 🎣`,
      });
      setLastCatch(
        `Câu được ${caught.emoji} ${caught.name} (${caught.rarity})! +${res.dreamTotal} Dream 🍬, +${res.candyTotal} Candy, +${res.starTotal} Star & +${res.expGained} EXP`
      );
    };

    const totalSpeciesCount = FISH_SPECIES.length;
    const unlockedSpeciesCount = FISH_SPECIES.filter(
      (f) => (entertainment.caughtFish[f.id] || 0) > 0
    ).length;

    return (
      <div className="space-y-5 pb-20 w-full max-w-full overflow-x-hidden">
        {HeaderBar}

        {/* Mode Switcher: Mini Game Câu Cá Tím Khói vs 12 Hồ Đá Quý */}
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2 px-2">
          <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-black/15 backdrop-blur-md border border-white/25">
            <button
              type="button"
              onClick={() => setFishingModeTab('tannhi')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                fishingModeTab === 'tannhi'
                  ? 'bg-[#3c2f54] text-white shadow-sm'
                  : 'text-[var(--tbgm-text)] hover:opacity-80'
              }`}
            >
              🎣 Hồ Câu Cá Tím Khói
            </button>
            <button
              type="button"
              onClick={() => setFishingModeTab('gemstone')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                fishingModeTab === 'gemstone'
                  ? 'bg-[#3c2f54] text-white shadow-sm'
                  : 'text-[var(--tbgm-text)] hover:opacity-80'
              }`}
            >
              💎 12 Hồ Đá Quý & Sổ Tay ({unlockedSpeciesCount}/{totalSpeciesCount})
            </button>
          </div>
        </div>

        {fishingModeTab === 'tannhi' ? (
          <Suspense
            fallback={
              <div className="max-w-4xl mx-auto rounded-3xl border border-white/20 bg-[#2d233c]/40 backdrop-blur-md py-12 text-center text-sm text-white">
                Đang mở Hồ Câu Cá Tím Khói...
              </div>
            }
          >
            <TanNhiFishingGameView
              onFishCaughtForQuest={(entry) => {
                if (entry.rarity !== 'trash') {
                  rewardActivity({
                    locationId: location.id,
                    coins: Math.max(120, entry.sellValue * 2),
                    exp: entry.rarity === 'mythic' ? 50 : entry.rarity === 'legendary' ? 38 : 24,
                    toastText: `Câu trúng ${entry.emoji} ${entry.name} (+$${entry.sellValue})!`,
                  });
                }
              }}
            />
          </Suspense>
        ) : (
          <>
        {/* Top Action Bar: Handbook Button */}
        <div className="max-w-4xl mx-auto flex items-center justify-between px-2 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-2xl shrink-0">🎣</span>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base sm:text-lg tbgm-permanent-black truncate">
                {currentPond ? currentPond.name : 'Hệ Thống 12 Khu Hồ Đá Quý'}
              </h2>
              <p className="text-xs text-[var(--tbgm-muted)] truncate">
                {currentPond
                  ? currentPond.description
                  : 'Chọn một trong 12 khu hồ đá quý độc lập để thả cần câu cá quý hiếm!'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setHandbookOpen(true)}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-2xl text-xs font-bold bakery-btn-primary shadow-xs cursor-pointer shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>📖 Sổ Tay ({unlockedSpeciesCount}/{totalSpeciesCount})</span>
          </button>
        </div>

        {/* If no pond selected, show 12 Gemstone Ponds Grid */}
        {!selectedPondId ? (
          <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GEMSTONE_PONDS.map((pond) => {
              const pondSpecies = FISH_SPECIES.filter((f) => f.pondId === pond.id);
              const caughtInPond = pondSpecies.filter(
                (f) => (entertainment.caughtFish[f.id] || 0) > 0
              ).length;
              return (
                <div
                  key={pond.id}
                  onClick={() => setSelectedPondId(pond.id)}
                  className={`bakery-card rounded-3xl p-5 border cursor-pointer hover:scale-[1.02] transition-all duration-200 flex flex-col justify-between bg-gradient-to-br ${pond.colorTheme}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{pond.emoji}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80 dark:bg-zinc-800 tbgm-permanent-black shadow-2xs">
                        {pond.gemstone}
                      </span>
                    </div>
                    <h3 className="font-display font-black text-base tbgm-permanent-black">
                      {pond.name}
                    </h3>
                    <p className="text-xs text-[var(--tbgm-muted)] line-clamp-2">
                      {pond.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--tbgm-border)] flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--tbgm-muted)]">
                      Đã sưu tầm: <strong className="font-mono-num text-[var(--tbgm-primary)]">{caughtInPond}/{pondSpecies.length}</strong> loài
                    </span>
                    <span className="font-extrabold text-[var(--tbgm-primary)] inline-flex items-center gap-1">
                      Vào hồ 🎣
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Fishing interface for selected pond */
          <div className="max-w-xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSelectedPondId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại danh sách 12 khu hồ</span>
              </button>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-[var(--tbgm-primary)]">
                {currentPond?.emoji} {currentPond?.gemstone}
              </span>
            </div>

            <div className="bakery-card rounded-3xl p-6 text-center space-y-5">
              <div className="text-4xl">{currentPond?.emoji}</div>
              <h3 className="font-display font-black text-xl tbgm-permanent-black">
                {currentPond?.name}
              </h3>
              <p className="text-xs text-[var(--tbgm-muted)]">
                Thả cần rồi nhấn Giật Cần đúng lúc phao rơi vào vùng hồng đậm ở giữa để câu cá hiếm tại {currentPond?.name}!
              </p>
              <FishingCastWidget
                pondId={selectedPondId}
                pondName={currentPond?.name || ''}
                pondFishList={pondFishList}
                lastCatch={lastCatch}
                onCastStart={() => setLastCatch(null)}
                onCatch={handleCatchFish}
              />

              <div className="pt-4 border-t border-[var(--tbgm-border)] text-left space-y-3">
                <h4 className="font-bold text-xs text-[var(--tbgm-muted)]">Cá sinh trưởng tại hồ này (Nhấn để xem hồ sơ chi tiết):</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {pondFishList.map((f) => {
                    const caughtCount = entertainment.caughtFish[f.id] || 0;
                    return (
                      <div
                        key={f.id}
                        onClick={() => setSelectedFishDetail(f)}
                        className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                          caughtCount > 0
                            ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                            : 'bg-zinc-100 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700 opacity-70'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs tbgm-permanent-black">
                            {f.emoji} {f.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-zinc-900 tbgm-permanent-black shadow-2xs">
                            {f.rarity}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-[var(--tbgm-muted)] flex items-center justify-between gap-1 flex-wrap">
                          <span>Đã câu: <strong className="font-mono-num">{caughtCount}</strong></span>
                          <span className="tbgm-permanent-black font-bold inline-flex items-center gap-1 flex-wrap">
                            <span>+350~500</span>
                            <KonpeitoIcon size="xs" />
                            <span>+150~200</span>
                            <CandyIcon size="xs" />
                            <span>+150~200</span>
                            <StarIcon size="xs" />
                            <span className="text-amber-700">⚡ +350~400 EXP</span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Permanent Collection Handbook Modal */}
        {handbookOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/38 backdrop-blur-xs animate-fade-in">
            <div className="bakery-card w-full max-w-3xl max-h-[85vh] rounded-3xl p-6 flex flex-col shadow-2xl border border-[var(--tbgm-border)] overflow-hidden">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--tbgm-border)]">
                <div>
                  <h3 className="font-display font-black text-lg tbgm-permanent-black flex items-center gap-2">
                    <span>📖 Sổ Tay Sưu Tầm Cá Vĩnh Viễn</span>
                  </h3>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    Đã sưu tầm tổng cộng <strong className="text-[var(--tbgm-primary)] font-mono-num">{unlockedSpeciesCount}</strong> / {totalSpeciesCount} loài cá quý hiếm.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHandbookOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Rarity Filter Tabs */}
              <div className="flex items-center gap-2 py-3 overflow-x-auto shrink-0">
                {['Tất cả', 'Thường', 'Hiếm', 'Sử Thi', 'Huyền Thoại', 'Thần Thoại'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setHandbookFilterRarity(r)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                      handbookFilterRarity === r
                        ? 'bakery-btn-primary shadow-xs'
                        : 'bg-zinc-100 dark:bg-zinc-800 tbgm-permanent-black hover:bg-rose-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              {/* Fish Species Grid */}
              <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-3 py-2">
                {FISH_SPECIES.filter(
                  (f) => handbookFilterRarity === 'Tất cả' || f.rarity === handbookFilterRarity
                ).map((f) => {
                  const caughtCount = entertainment.caughtFish[f.id] || 0;
                  const pondInfo = GEMSTONE_PONDS.find((p) => p.id === f.pondId);
                  return (
                    <div
                      key={f.id}
                      onClick={() => setSelectedFishDetail(f)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                        caughtCount > 0
                          ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 hover:shadow-xs'
                          : 'bg-zinc-100/70 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-700 opacity-65'
                      }`}
                    >
                      <div className="text-3xl shrink-0 p-2 rounded-xl bg-white dark:bg-zinc-900 shadow-2xs">
                        {caughtCount > 0 ? f.emoji : '❓'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-bold text-xs tbgm-permanent-black truncate">
                            {caughtCount > 0 ? f.name : 'Chưa Khám Phá'}
                          </h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-zinc-900 tbgm-permanent-black shrink-0">
                            {f.rarity}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--tbgm-muted)] truncate mt-0.5">
                          {pondInfo ? pondInfo.name : 'Hồ Đá Quý'}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-[11px]">
                          <span className="font-bold tbgm-permanent-black">
                            Đã bắt: <strong className="font-mono-num">{caughtCount}</strong>
                          </span>
                          <span className="text-[var(--tbgm-primary)] font-bold">Xem hồ sơ ➔</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-[var(--tbgm-border)] text-center text-xs text-[var(--tbgm-muted)]">
                Sổ tay lưu giữ vĩnh viễn toàn bộ thành tích câu cá của bạn tại Tiệm Bánh Giấc Mơ. ♡
              </div>
            </div>
          </div>
        )}

        {/* Detailed Fish Profile Modal */}
        {selectedFishDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/38 backdrop-blur-xs animate-fade-in">
            <div className="bakery-card w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-[var(--tbgm-border)] space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--tbgm-border)]">
                <div className="flex items-center gap-3">
                  <span className="text-4xl p-2 rounded-2xl bg-rose-100 dark:bg-rose-950/60">
                    {selectedFishDetail.emoji}
                  </span>
                  <div>
                    <h3 className="font-display font-black text-base tbgm-permanent-black">
                      {selectedFishDetail.name}
                    </h3>
                    <p className="text-xs tbgm-permanent-black font-bold inline-flex items-center gap-1 flex-wrap">
                      <span>{selectedFishDetail.rarity} · +350~500</span>
                      <KonpeitoIcon size="xs" />
                      <span>· +150~200</span>
                      <CandyIcon size="xs" />
                      <span>· +150~200</span>
                      <StarIcon size="xs" />
                      <span className="text-amber-700">· ⚡ +350~400 EXP</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFishDetail(null)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs tbgm-permanent-black">
                <div className="grid grid-cols-2 gap-2 bg-rose-50/50 dark:bg-zinc-800/60 p-3 rounded-2xl">
                  <div>
                    <span>Kích thước chuẩn:</span>
                    <p className="font-bold font-mono-num">{selectedFishDetail.size}</p>
                  </div>
                  <div>
                    <span>Trọng lượng trung bình:</span>
                    <p className="font-bold font-mono-num">{selectedFishDetail.weight}</p>
                  </div>
                </div>

                <div>
                  <span className="font-bold">Khu vực sinh trưởng (Hồ đá quý):</span>
                  <p className="mt-0.5">
                    {GEMSTONE_PONDS.find((p) => p.id === selectedFishDetail.pondId)?.name || 'Hồ Đá Quý'}
                  </p>
                </div>

                <div>
                  <span className="font-bold">Môi trường sống tự nhiên:</span>
                  <p className="mt-0.5 italic">{selectedFishDetail.habitat}</p>
                </div>

                <div>
                  <span className="font-bold">Hành vi & Đặc tính:</span>
                  <p className="mt-0.5">{selectedFishDetail.behavior}</p>
                </div>

                <div>
                  <span className="font-bold">Hồ sơ truyền thuyết (Lore):</span>
                  <p className="mt-0.5 bg-rose-50/70 dark:bg-rose-950/30 p-3 rounded-2xl border border-rose-200/60">
                    "{selectedFishDetail.lore}"
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs font-bold border-t border-[var(--tbgm-border)]">
                  <span className="text-[var(--tbgm-muted)]">Số lượng đã câu trong sổ tay:</span>
                  <span className="font-mono-num text-sm text-[var(--tbgm-primary)]">
                    {entertainment.caughtFish[selectedFishDetail.id] || 0} con
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedFishDetail(null)}
                className="w-full h-10 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer shadow-sm"
              >
                Đã hiểu ✧
              </button>
            </div>
          </div>
        )}
          </>
        )}
      </div>
    );
  }

  // ============================================================================
  // 7. RẠP CHIẾU PHIM (With Admin YouTube Trailer Uploader)
  // ============================================================================
  if (location.mode === 'cinema') {
    const handleStartEditMovie = (mov: (typeof entertainment.movies)[number]) => {
      if (!isAdmin) return;
      setEditingMovieId(mov.id);
      setMovieTitle(mov.title || '');
      setMovieYt(
        mov.youtubeUrl || (mov.youtubeId ? `https://youtu.be/${mov.youtubeId}` : '')
      );
      setMovieDesc(mov.description || '');
      setShowAddMovie(true);
    };

    const handleAddMovie = (e: React.FormEvent) => {
      e.preventDefault();
      if (!movieTitle.trim()) return;
      const ytId = movieYt.trim() ? extractSafeYoutubeId(movieYt) : null;
      if (movieYt.trim() && !ytId) {
        pushToast('Link YouTube chưa hợp lệ.', 'error');
        return;
      }
      const nowTs = Date.now();
      const trimmedTitle = movieTitle.trim();
      const trimmedDesc =
        movieDesc.trim() || 'Suất chiếu đặc biệt từ Chủ Tiệm Bánh Giấc Mơ.';

      if (editingMovieId) {
        updateEntertainment((prev) => ({
          ...prev,
          movies: prev.movies.map((m) =>
            m.id === editingMovieId
              ? {
                  ...m,
                  title: trimmedTitle,
                  duration: ytId ? 'Video YouTube' : 'Suất chiếu đặc biệt',
                  description: trimmedDesc,
                  youtubeUrl: movieYt.trim() || undefined,
                  youtubeId: ytId || undefined,
                  ticketName: `Vé ${trimmedTitle.slice(0, 18)}`,
                  updatedAt: nowTs,
                }
              : m
          ),
        }));
        setEditingMovieId(null);
        setMovieTitle('');
        setMovieDesc('');
        setMovieYt('');
        setShowAddMovie(false);
        pushToast(`Đã cập nhật thông tin phim "${trimmedTitle}"! 🎬✨`, 'sparkle');
        return;
      }

      const newMovieId = `mov-${nowTs}`;
      updateEntertainment((prev) => {
        const nextTimestamps = { ...(prev.deletedMovieTimestamps || {}) };
        delete nextTimestamps[newMovieId];
        return {
          ...prev,
          deletedMovieIds: (prev.deletedMovieIds || []).filter((id) => id !== newMovieId),
          deletedMovieTimestamps: nextTimestamps,
          movies: [
            {
              id: newMovieId,
              title: trimmedTitle,
              genre: 'Sự Kiện Chủ Tiệm',
              duration: ytId ? 'Video YouTube' : 'Suất chiếu đặc biệt',
              description: trimmedDesc,
              youtubeUrl: movieYt.trim() || undefined,
              youtubeId: ytId || undefined,
              rewardCoins: 70,
              ticketName: `Vé ${trimmedTitle.slice(0, 18)}`,
              emoji: '🎬',
              updatedAt: nowTs,
            },
            ...prev.movies,
          ],
        };
      });
      setMovieTitle('');
      setMovieDesc('');
      setMovieYt('');
      setShowAddMovie(false);
      pushToast(
        isCloudOwner
          ? 'Đã đăng suất chiếu mới & đồng bộ Cloud App ↔ Web! 🎬☁️'
          : 'Đã lưu phim mới trên máy! 🎬✨',
        'sparkle'
      );
    };

    const handleDeleteMovie = (movieId: string) => {
      if (!isAdmin) return;
      const nowTs = Date.now();
      const nextMovies = entertainment.movies.filter((m) => m.id !== movieId);
      const nextDeletedIds = Array.from(
        new Set([...(entertainment.deletedMovieIds || []), movieId])
      );
      const nextTimestamps = {
        ...(entertainment.deletedMovieTimestamps || {}),
        [movieId]: nowTs,
      };
      updateEntertainment((prev) => ({
        ...prev,
        movies: prev.movies.filter((m) => m.id !== movieId),
        deletedMovieIds: Array.from(new Set([...(prev.deletedMovieIds || []), movieId])),
        deletedMovieTimestamps: {
          ...(prev.deletedMovieTimestamps || {}),
          [movieId]: nowTs,
        },
        favoriteMovieIds: (prev.favoriteMovieIds ?? []).filter((id) => id !== movieId),
      }));
      if (isCloudOwner) {
        void pushMoviesToCloud(nextMovies, nextDeletedIds, {
          explicitDeleteIds: [movieId],
          deletedMovieTimestamps: nextTimestamps,
        });
      }
      pushToast('Đã gỡ suất chiếu khỏi Rạp Chiếu Phim.', 'info');
    };

    const watchMovie = (mov: (typeof entertainment.movies)[number]) => {
      updateEntertainment((prev) => ({
        ...prev,
        watchedMovieIds: Array.from(new Set([...prev.watchedMovieIds, mov.id])),
      }));
      rewardActivity({
        locationId: location.id,
        coins: 420,
        exp: 30,
        item: {
          id: `ticket-${mov.id}`,
          name: mov.ticketName,
          emoji: '🎟️',
          category: 'ticket',
          rarity: 'Hiếm',
          description: `Vé kỷ niệm bộ phim "${mov.title}".`,
        },
        toastText: `Đã xem "${mov.title}"! Nhận ${mov.ticketName} 🎬`,
      });
    };

    return (
      <div className="space-y-6 pb-16">
        {HeaderBar}
        {isAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              {isCloudOwner ? (
                <button
                  type="button"
                  disabled={isSyncingOwner}
                  onClick={() => void syncOwnerNow()}
                  className="h-10 px-4 rounded-full text-xs font-bold bakery-card border border-[var(--tbgm-border)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingOwner ? 'animate-spin' : ''}`} />
                  <span>{isSyncingOwner ? 'Đang đồng bộ Cloud...' : '☁️ Đồng bộ Cloud App ↔ Web'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={cloudSyncBusy}
                  onClick={() => void connectCloudSync()}
                  className="h-10 px-4 rounded-full text-xs font-bold bakery-card border border-[var(--tbgm-border)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{cloudSyncBusy ? 'Đang kết nối...' : '☁️ Kết nối Cloud để đồng bộ App ↔ Web'}</span>
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                if (showAddMovie && editingMovieId) {
                  setEditingMovieId(null);
                  setMovieTitle('');
                  setMovieDesc('');
                  setMovieYt('');
                  return;
                }
                setEditingMovieId(null);
                setShowAddMovie((v) => !v);
              }}
              className="h-10 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Chủ Tiệm đăng phim / trailer YouTube
            </button>
          </div>
        )}

        {showAddMovie && isAdmin && (
          <form onSubmit={handleAddMovie} className="bakery-card rounded-3xl p-5 space-y-3 max-w-xl">
            <div className="font-bold text-sm">
              {editingMovieId ? 'Chỉnh sửa thông tin phim' : 'Thêm suất chiếu sự kiện mới'}
            </div>
            <input
              type="text"
              required
              value={movieTitle}
              onChange={(e) => setMovieTitle(e.target.value)}
              placeholder="Tên phim / Trailer *"
              className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
            />
            <input
              type="url"
              value={movieYt}
              onChange={(e) => setMovieYt(e.target.value)}
              placeholder="Link YouTube (không bắt buộc)"
              className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
            />
            <textarea
              rows={2}
              value={movieDesc}
              onChange={(e) => setMovieDesc(e.target.value)}
              placeholder="Mô tả ngắn..."
              className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
            />
            <div className="flex items-center gap-2">
              <button type="submit" className="h-9 px-5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer">
                {editingMovieId ? 'Lưu chỉnh sửa' : 'Đăng lên lịch chiếu'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddMovie(false);
                  setEditingMovieId(null);
                  setMovieTitle('');
                  setMovieDesc('');
                  setMovieYt('');
                }}
                className="h-9 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 cursor-pointer"
              >
                Huỷ
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {entertainment.movies.map((mov) => (
            <div key={mov.id} className="bakery-card rounded-3xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[var(--tbgm-primary)]">
                    {mov.emoji} {mov.genre} · {mov.duration}
                  </div>
                  <h3 className="font-display font-bold text-lg mt-0.5">{mov.title}</h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStartEditMovie(mov)}
                        title="Sửa thông tin phim"
                        aria-label={`Sửa phim ${mov.title}`}
                        className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMovie(mov.id)}
                        title="Gỡ suất chiếu này"
                        aria-label={`Gỡ phim ${mov.title}`}
                        className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <Film className="w-5 h-5 text-[var(--tbgm-muted)]" />
                </div>
              </div>
              {mov.youtubeId && (
                <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                  <iframe
                    src={`https://www.youtube.com/embed/${mov.youtubeId}`}
                    title={mov.title}
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              )}
              <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">{mov.description}</p>
              <button
                type="button"
                onClick={() => watchMovie(mov)}
                className="w-full h-10 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
              >
                <span className="inline-flex items-center justify-center gap-1 flex-wrap">
                  <span>Xem &amp; Nhận {mov.ticketName} (+350~500</span>
                  <KonpeitoIcon size="xs" />
                  <span>· +150~200</span>
                  <CandyIcon size="xs" />
                  <span>· +150~200</span>
                  <StarIcon size="xs" />
                  <span>· ⚡ +350~400 EXP)</span>
                </span>
              </button>
            </div>
          ))}
        </div>

        {/* RẠP CHIẾU BÓNG MA NHỎ (MÚA RỐI BÓNG NGỌT NGÀO PHA MA QUÁI) */}
        <Suspense fallback={null}>
          <CreepyCuteFeatures activeId="shadow-theater" />
        </Suspense>
      </div>
    );
  }

  // ============================================================================
  // 7.4. PLUSHIE TOWN (16 SWEET LOCATIONS, 150 PLUSHIE RESIDENTS & PERMANENT NOTEBOOK)
  // ============================================================================
  if (location.id === 'thi-tran-thu-nhoi-bong') {
    return (
      <Suspense
        fallback={
          <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold">
            🧸 Đang mở Thị Trấn Thú Nhồi Bông...
          </div>
        }
      >
        <PlushieTownView location={location} HeaderBar={HeaderBar} />
      </Suspense>
    );
  }

  // ============================================================================
  // 7.4b. FOOD STREET (21 INDEPENDENT SHOPS, 21 INDIVIDUAL MAPS & PRICED MENUS)
  // ============================================================================
  if (location.id === 'pho-am-thuc') {
    return (
      <Suspense
        fallback={
          <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold">
            🍱 Đang mở Phố Ẩm Thực...
          </div>
        }
      >
        <FoodStreetView location={location} HeaderBar={HeaderBar} />
      </Suspense>
    );
  }

  // ============================================================================
  // 7.4c. NẤU SỐT GÀ RÁN PHA LÊ XANH (PHỐ ẨM THỰC TRONG GÓC GIẢI TRÍ)
  // ============================================================================
  if (location.mode === 'chicken-sauce') {
    return (
      <Suspense
        fallback={
          <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold tbgm-permanent-black">
            🍯 Đang mở Bếp Nấu Sốt Gà Rán...
          </div>
        }
      >
        <ChickenSauceView location={location} HeaderBar={HeaderBar} />
      </Suspense>
    );
  }

  if (location.id === 'keo-ngot-phep-thuat') {
    return (
      <div className="space-y-6">
        {HeaderBar}
        <Suspense
          fallback={
            <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold tbgm-permanent-black">
              🍬 Đang hâm nóng Lò Kẹo Ngọt Phép Thuật...
            </div>
          }
        >
          <MagicalCandyMiniGameView onBack={onBack} />
        </Suspense>
      </div>
    );
  }

  if (location.id === 'rung-nam-pha-le' || location.mode === 'rainbow-mushroom-forest') {
    return (
      <div className="space-y-6">
        {HeaderBar}
        <Suspense
          fallback={
            <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold tbgm-permanent-black">
              🍄 Đang mở Rừng Nấm Pha Lê Cầu Vồng...
            </div>
          }
        >
          <RainbowMushroomForestView onBack={onBack} />
        </Suspense>
      </div>
    );
  }

  // ============================================================================
  // 7.4d. 12 MINIGAME GÓC GIẢI TRÍ (KHU MINIGAME MAY MẮN & TRÍ TUỆ)
  // ============================================================================
  if (location.mode === 'minigame-arcade') {
    return (
      <Suspense
        fallback={
          <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold tbgm-permanent-black">
            🎮 Đang mở khu Minigame...
          </div>
        }
      >
        <TwelveMinigamesView location={location} HeaderBar={HeaderBar} />
      </Suspense>
    );
  }

  // ============================================================================
  // 7.5. FOREST MAP (12 SMALL SUB-LOCATIONS PER FOREST FEATURE)
  // ============================================================================
  const forestSpots: ForestSubLocation[] = FOREST_SUB_LOCATIONS.filter(
    (s) => s.forestId === location.id
  );

  if (forestSpots.length > 0) {
    const exploredMap = entertainment.exploredForestSpots || {};
    const exploredCount = forestSpots.filter((s) => (exploredMap[s.id] || 0) > 0).length;
    const activeSpot = forestSpots.find((s) => s.id === selectedForestSpotId) || null;

    const runForestSpotActivity = (spot: ForestSubLocation, activityName: string) => {
      if (dailyReset.hasDailyReset) {
        if (dailyReset.remainingToday <= 0) {
          dailyReset.resetNow();
        }
        dailyReset.recordTurnUsed();
      }

      const drop =
        location.dropPool.length > 0 && Math.random() > 0.25
          ? location.dropPool[Math.floor(Math.random() * location.dropPool.length)]
          : undefined;

      updateEntertainment((prev) => ({
        ...prev,
        exploredForestSpots: {
          ...(prev.exploredForestSpots || {}),
          [spot.id]: ((prev.exploredForestSpots || {})[spot.id] || 0) + 1,
        },
      }));

      const res = rewardActivity({
        locationId: location.id,
        coins: 420,
        exp: location.baseExp + 10,
        item: drop,
        badge: exploredCount + ((exploredMap[spot.id] || 0) === 0 ? 1 : 0) >= 12 ? `🧭 Nhà Thám Hiểm ${location.name}` : undefined,
        toastText: `[${spot.name}] ${activityName}${
          drop ? ` + ${drop.emoji} ${drop.name}` : ''
        }! ✨`,
      });

      setRecentLog((prev) => [
        `${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} · [${spot.name}] "${activityName}" → +${res.dreamTotal} Dream 🍬, +${res.candyTotal} Candy, +${res.starTotal} Star & +${res.expGained} EXP${
          drop ? ` & nhặt ${drop.emoji} ${drop.name}` : ''
        }`,
        ...prev.slice(0, 6),
      ]);
    };

    const dailyResetBanner = dailyReset.hasDailyReset ? (
      <div className="bakery-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs border border-[var(--tbgm-border)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--tbgm-text)]">
          <Clock className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
          <span>
            Lượt hôm nay:{' '}
            <strong className="font-mono-num text-[var(--tbgm-primary)]">
              {dailyReset.usedToday}/{dailyReset.dailyLimit}
            </strong>{' '}
            lượt
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-[var(--tbgm-muted)]">
            Reset 00:00 · còn <strong className="font-mono-num text-[var(--tbgm-text)]"><MidnightCountdownText /></strong>
          </span>
          {isAdmin && dailyReset.usedToday > 0 && (
            <button
              type="button"
              onClick={() => {
                dailyReset.resetNow();
                pushToast(`Chủ Tiệm đã làm mới lượt tại ${location.name}! ✨`, 'sparkle');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset ngay
            </button>
          )}
        </div>
      </div>
    ) : null;

    return (
      <div className="space-y-6 pb-16">
        {HeaderBar}
        {dailyResetBanner}

        {!activeSpot ? (
          <div className="space-y-5">
            {/* Compact Header for 12 Sub-Locations List */}
            <div className="bakery-card rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[var(--tbgm-primary)] inline-flex items-center gap-1.5">
                  <Compass className="w-4 h-4" />
                  <span>DANH SÁCH 12 ĐỊA ĐIỂM NHỎ TRONG KHU RỪNG</span>
                </div>
                <h2 className="font-display font-bold text-lg sm:text-xl mt-0.5">
                  {location.emoji} {location.name}
                </h2>
              </div>
              <span className="px-3.5 py-1.5 rounded-full text-xs font-mono-num font-bold bg-emerald-100 dark:bg-emerald-950/60 tbgm-permanent-black border border-emerald-300 dark:border-emerald-700">
                Đã khám phá: {exploredCount}/{forestSpots.length} điểm
              </span>
            </div>

            {/* 12 Sub-Locations Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {forestSpots.map((spot, idx) => {
                const visits = exploredMap[spot.id] || 0;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedForestSpotId(spot.id)}
                    className="bakery-card rounded-3xl p-4 text-left hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-[var(--tbgm-border)] flex items-center justify-center text-2xl shrink-0">
                            {spot.emoji}
                          </span>
                          <div>
                            <div className="text-[10px] font-bold text-[var(--tbgm-muted)] inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[var(--tbgm-primary)]" />
                              <span>Điểm #{idx + 1} · {spot.zoneLabel}</span>
                            </div>
                            <h3 className="font-display font-bold text-sm">{spot.name}</h3>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 tbgm-permanent-black shrink-0">
                          {spot.rarityLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--tbgm-muted)] mt-2 line-clamp-2">
                        {spot.description}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[var(--tbgm-border)] flex items-center justify-between text-[11px] font-bold">
                      <span className="tbgm-permanent-black">
                        Đã ghé: <strong className="font-mono-num">{visits}</strong> lần
                      </span>
                      <div className="flex items-center gap-1.5 font-mono-num flex-wrap justify-end tbgm-permanent-black">
                        <span className="inline-flex items-center gap-0.5">
                          <span>+350~500</span>
                          <KonpeitoIcon size="xs" />
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <span>+150~200</span>
                          <CandyIcon size="xs" />
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <span>+150~200</span>
                          <StarIcon size="xs" />
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-300">
                          <span>⚡ +350~400 EXP</span>
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Selected Sub-Location Exploration View */
          <div className="bakery-card rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedForestSpotId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại Bản Đồ 12 Địa Điểm ({location.name})</span>
              </button>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 tbgm-permanent-black">
                {activeSpot.zoneLabel} · {activeSpot.rarityLabel}
              </span>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-[var(--tbgm-border)]">
              <span className="text-4xl p-2 rounded-2xl bg-white dark:bg-zinc-900 shadow-xs">
                {activeSpot.emoji}
              </span>
              <div>
                <h2 className="font-display font-bold text-xl">{activeSpot.name}</h2>
                <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-1">
                  {activeSpot.description}
                </p>
                <div className="mt-2 text-xs font-mono-num font-bold flex items-center gap-3 flex-wrap tbgm-permanent-black">
                  <span className="inline-flex items-center gap-1">
                    <span>Thưởng mỗi lượt: +350~500 Dream</span>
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
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                    <span>⚡ +350~400 EXP</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {activeSpot.activities.map((act) => (
                <button
                  key={act}
                  type="button"
                  onClick={() => runForestSpotActivity(activeSpot, act)}
                  className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400 hover:-translate-y-0.5 transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl">{activeSpot.emoji}</span>
                    <div className="flex flex-col items-end gap-0.5 text-[11px] font-mono-num font-bold tbgm-permanent-black">
                      <span className="inline-flex items-center gap-1">
                        <span>+350~500</span>
                        <KonpeitoIcon size="xs" />
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span>+150~200</span>
                        <CandyIcon size="xs" />
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span>+150~200</span>
                        <StarIcon size="xs" />
                      </span>
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                        <span>⚡ +350~400 EXP</span>
                      </span>
                    </div>
                  </div>
                  <div className="font-bold text-sm mt-2">{act}</div>
                  <div className="text-[11px] text-[var(--tbgm-muted)] mt-1 inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Thực hiện tại {activeSpot.name}
                  </div>
                </button>
              ))}
            </div>

            {recentLog.length > 0 && (
              <div className="pt-4 border-t border-[var(--tbgm-border)] space-y-1.5">
                <div className="text-xs font-bold text-[var(--tbgm-muted)]">Nhật ký thám hiểm vừa nhận:</div>
                {recentLog.map((line, i) => (
                  <div key={i} className="text-xs text-[var(--tbgm-text)] bg-rose-50/60 dark:bg-rose-950/30 px-3 py-2 rounded-xl">
                    <KonpeitoText text={line} size="xs" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // 8. ALL OTHER LOCATIONS (Adventure / Foraging / Pet Academy / 6 Artisan Shops)
  // ============================================================================
  const runActivity = (activityName: string) => {
    if (dailyReset.hasDailyReset) {
      if (dailyReset.remainingToday <= 0) {
        dailyReset.resetNow();
      }
      dailyReset.recordTurnUsed();
    }

    const drop =
      location.dropPool.length > 0 && Math.random() > 0.3
        ? location.dropPool[Math.floor(Math.random() * location.dropPool.length)]
        : undefined;
    const isSpiritLoc = [
      'hoc-vien-linh-thu',
      'vuong-quoc-linh-thu',
      'cong-vien-linh-thu',
      'vuon-thu-cung',
      'san-choi-thu-cung',
    ].includes(location.id);

    const res = rewardActivity({
      locationId: location.id,
      coins: 420,
      exp: location.baseExp,
      item: drop,
      spiritExp: isSpiritLoc ? 25 : 0,
      toastText: `${activityName}${
        isSpiritLoc ? ' (+25 EXP Linh Thú)' : ''
      }${drop ? ` + ${drop.emoji} ${drop.name}` : ''}! ✨`,
    });

    setRecentLog((prev) => [
      `${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} · Hoàn thành "${activityName}" → +${res.dreamTotal} Dream 🍬, +${res.candyTotal} Candy, +${res.starTotal} Star & +${res.expGained} EXP${
        drop ? ` & nhặt được ${drop.emoji} ${drop.name}` : ''
      }`,
      ...prev.slice(0, 5),
    ]);
  };

  return (
    <div className="space-y-6 pb-16">
      {HeaderBar}

      {dailyReset.hasDailyReset && (
        <div className="bakery-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs border border-[var(--tbgm-border)]">
          <div className="flex items-center gap-2 font-semibold text-[var(--tbgm-text)]">
            <Clock className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
            <span>
              Lượt hôm nay tại {location.name}:{' '}
              <strong className="font-mono-num text-[var(--tbgm-primary)]">
                {dailyReset.usedToday}/{dailyReset.dailyLimit}
              </strong>{' '}
              lượt
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[var(--tbgm-muted)]">
              Reset lúc 00:00 · còn <strong className="font-mono-num text-[var(--tbgm-text)]"><MidnightCountdownText /></strong>
            </span>
            {isAdmin && dailyReset.usedToday > 0 && (
              <button
                type="button"
                onClick={() => {
                  dailyReset.resetNow();
                  pushToast(`Chủ Tiệm đã làm mới lượt tại ${location.name}! ✨`, 'sparkle');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset ngay
              </button>
            )}
          </div>
        </div>
      )}

      <div className="bakery-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[var(--tbgm-primary)]">{location.district}</div>
            <h2 className="font-display font-bold text-xl mt-0.5">
              Hoạt động cày Dream, Candy, Star &amp; EXP tại {location.name}
            </h2>
          </div>
          <div className="text-xs text-[var(--tbgm-muted)]">
            Phần thưởng: <strong className="text-[var(--tbgm-text)]">{location.rewards.join(' · ')}</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {location.activities.map((act) => (
            <button
              key={act}
              type="button"
              onClick={() => runActivity(act)}
              className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400 hover:-translate-y-0.5 transition-all text-left cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl">{location.emoji}</span>
                <div className="flex flex-col items-end gap-0.5 text-[11px] font-mono-num font-bold tbgm-permanent-black">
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
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                    <span>⚡ +350~400 EXP</span>
                  </span>
                </div>
              </div>
              <div className="font-bold text-sm mt-2">{act}</div>
              <div className="text-[11px] text-[var(--tbgm-muted)] mt-1 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Nhấn để thực hiện &amp; cày EXP ngay
              </div>
            </button>
          ))}
        </div>

        {recentLog.length > 0 && (
          <div className="pt-4 border-t border-[var(--tbgm-border)] space-y-1.5">
            <div className="text-xs font-bold text-[var(--tbgm-muted)]">Nhật ký phần thưởng vừa nhận:</div>
            {recentLog.map((line, i) => (
              <div key={i} className="text-xs text-[var(--tbgm-text)] bg-rose-50/60 dark:bg-rose-950/30 px-3 py-2 rounded-xl">
                <KonpeitoText text={line} size="xs" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
