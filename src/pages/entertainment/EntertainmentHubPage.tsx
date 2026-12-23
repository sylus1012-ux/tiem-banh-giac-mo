import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { MagicOvenLoader } from '../../components/MagicOvenLoader';
import {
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
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { CandyTier, KonpeitoTier, StarTier } from '../../types';
import {
  ENTERTAINMENT_LOCATIONS,
  getCheckInMonthKey,
  getDaysInMonth,
  getLocalDateKey,
  getMidnightCountdownLabel,
  GGAI_SWEET_WORLD_DISTRICT,
  HAUNTED_STREET_DISTRICT,
  isFishingFarmQuest,
  isHauntedQuest,
  isNormalDailyQuest,
  isPokemonQuest,
  isPrivateSweetDiaryLocation,
  isSpecialEventQuest,
  LOVE_DREAM_SYSTEM_DISTRICT,
  PRIVATE_SWEET_DIARY_ORDERED_IDS,
  RAINBOW_CANDY_EMPIRE_DISTRICT,
  RAINBOW_MUSHROOM_DISTRICT,
  SPECIAL_QUEST_INTERVAL_MS,
  STARLIGHT_KINGDOM_DISTRICT,
  sumDreamDrops,
  type ShopCategoryId,
} from '../../data/entertainmentData';
import {
  DAILY_RESET_SYNC_EVENT,
  getDailyLocationLimit,
  getDailyResetCountsSnapshot,
  getMsUntilNextMidnight,
  isDailyResetLocation,
} from '../../utils/dailyReset';
import { EquippedAvatarWithFrame } from '../../components/EquippedAvatarWithFrame';
import { SweetFairyDust } from '../../components/SweetFairyDust';
import { SWEET_CORNER_DISTRICT, SWEET_DIARY_DISTRICT } from '../../data/sweetCornerData';
import { FESTIVAL_CORNER_DISTRICT } from '../../data/seasonalFestivalData';
import { AVATAR_FRAMES_BY_ID } from '../../data/avatarFramesData';
import { isImageAvatarSrc } from '../../utils/avatarUpload';
import { isOpenableGiftBox } from '../../utils/giftBoxSystem';
import { LOCAL_MODULES_SYNCED_EVENT } from '../../utils/appSync';
import { POKEMON_15_EXTRA_MAPS_BY_ID } from '../../data/pokemon15ExtraMapsData';
import type { StandalonePokemonFeatureId } from './PokemonStandaloneFeatureViews';
import { getExpProgressInfo, MAX_ENTERTAINMENT_LEVEL } from '../../utils/levelSystem';
import hauntedCircusStageImg from '../../assets/images/haunted_circus_stage_1795933752478.jpg';
import candyWonderlandPark2dImg from '../../assets/images/candy_wonderland_park_2d_1796627189076.jpg';
import plushieTownTeddy2dImg from '../../assets/images/plushie_town_teddy_2d_1796627190317.jpg';
import { GOTHIC_FEATURE_WALLPAPERS } from '../../data/gothicFeatureWallpapers';
import { useMidnightCursedMode } from '../../utils/dreamNightStore';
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
import {
  ChristmasBgmPlayerCard,
  ChristmasBgmSubViewBar,
} from '../../components/ChristmasBgmPlayer';
import { SweetGiftBoxes50BannerCard } from './SweetGiftBoxes50View';
import { HiddenRecipeBookBannerCard } from './HiddenRecipeBookView';

function lazyHubWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const mod = await importer();
        if (mod && typeof mod === 'object' && 'default' in mod && mod.default) {
          return mod;
        }
        throw new Error('Lazy hub module loaded without default export');
      } catch {
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        }
      }
    }
    const Fallback: React.FC<{ onBack?: () => void }> = ({ onBack }) => (
      <div className="bakery-card rounded-3xl p-8 text-center max-w-md mx-auto my-8 space-y-3">
        <div className="text-4xl">🧁</div>
        <p className="text-sm font-bold text-[var(--tbgm-text)]">
          Kết nối mạng vừa chập chờn khi mở khu giải trí. Anh bấm tải lại bên dưới nhé!
        </p>
        <div className="flex items-center justify-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="h-10 px-5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
            >
              Về Góc Giải Trí
            </button>
          )}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-10 px-6 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
          >
            Tải lại ngay
          </button>
        </div>
      </div>
    );
    return { default: Fallback as unknown as T };
  });
}

class SubViewErrorBoundary extends React.Component<
  { children: React.ReactNode; onBack: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onBack: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bakery-card rounded-3xl p-8 text-center max-w-md mx-auto my-8 space-y-3">
          <div className="text-4xl">✨</div>
          <p className="text-sm font-bold text-[var(--tbgm-text)]">
            Khu vực này vừa gặp gián đoạn khi hiển thị trên trình duyệt.
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onBack();
              }}
              className="h-10 px-5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
            >
              Quay lại Góc Giải Trí
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-10 px-6 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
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

const MonthlyCheckInModal = lazyHubWithRetry(() =>
  import('./MonthlyCheckInModal').then((m) => ({ default: m.MonthlyCheckInModal }))
);
const ShopsView = lazyHubWithRetry(() =>
  import('./ShopsView').then((m) => ({ default: m.ShopsView }))
);
const PokemonWorldHubView = lazyHubWithRetry(() =>
  import('./PokemonWorldHubView').then((m) => ({ default: m.PokemonWorldHubView }))
);
const PokemonStandaloneMapView = lazyHubWithRetry(() =>
  import('./PokemonStandaloneMapView').then((m) => ({ default: m.PokemonStandaloneMapView }))
);
const PokemonStandaloneFeatureView = lazyHubWithRetry(() =>
  import('./PokemonStandaloneFeatureViews').then((m) => ({
    default: m.PokemonStandaloneFeatureView,
  }))
);
const Pokedex1025View = lazyHubWithRetry(() =>
  import('./Pokedex1025View').then((m) => ({ default: m.Pokedex1025View }))
);
const ActivityLocationView = lazyHubWithRetry(() =>
  import('./ActivityLocationView').then((m) => ({ default: m.ActivityLocationView }))
);
const SweetCornerFeatureShell = lazyHubWithRetry(() =>
  import('./SweetCornerFeatureShell').then((m) => ({ default: m.SweetCornerFeatureShell }))
);
const MilkTeaShopView = lazyHubWithRetry(() =>
  import('./MilkTeaShopView').then((m) => ({ default: m.MilkTeaShopView }))
);
const MagicItemShopView = lazyHubWithRetry(() =>
  import('./MagicItemShopView').then((m) => ({ default: m.MagicItemShopView }))
);
const BoardGameCafeView = lazyHubWithRetry(() =>
  import('./BoardGameCafeView').then((m) => ({ default: m.BoardGameCafeView }))
);
const LevelRoadmapModal = lazyHubWithRetry(() =>
  import('./LevelRoadmapModal').then((m) => ({ default: m.LevelRoadmapModal }))
);
const GiftBoxModal = lazyHubWithRetry(() =>
  import('./GiftBoxModal').then((m) => ({ default: m.GiftBoxModal }))
);
const EntertainmentBagModal = lazyHubWithRetry(() =>
  import('./EntertainmentBagModal').then((m) => ({ default: m.EntertainmentBagModal }))
);
const KonpeitoVaultPanel = lazyHubWithRetry(() =>
  import('../../components/KonpeitoVaultPanel').then((m) => ({ default: m.KonpeitoVaultPanel }))
);
const EntertainmentSearchDirectoryModal = lazyHubWithRetry(() =>
  import('./EntertainmentSearchDirectoryModal').then((m) => ({ default: m.EntertainmentSearchDirectoryModal }))
);
const RainbowMushroomForestView = lazyHubWithRetry(() =>
  import('./RainbowMushroomForestView').then((m) => ({ default: m.RainbowMushroomForestView }))
);
const RainbowCandyEmpireView = lazyHubWithRetry(() =>
  import('./RainbowCandyEmpireView').then((m) => ({ default: m.RainbowCandyEmpireView }))
);
const AikatsuWorldView = lazyHubWithRetry(() =>
  import('./AikatsuWorldView').then((m) => ({ default: m.AikatsuWorldView }))
);
const GgaiSweetWorldView = lazyHubWithRetry(() =>
  import('./GgaiSweetWorldView').then((m) => ({ default: m.GgaiSweetWorldView }))
);
const ScarletKingdomView = lazyHubWithRetry(() =>
  import('./ScarletKingdomView').then((m) => ({ default: m.ScarletKingdomView }))
);
const BakingRecipeBookView = lazyHubWithRetry(() =>
  import('./BakingRecipeBookView').then((m) => ({ default: m.BakingRecipeBookView }))
);
const HiddenRecipeBookView = lazyHubWithRetry(() =>
  import('./HiddenRecipeBookView').then((m) => ({ default: m.HiddenRecipeBookView }))
);
const StarlightKingdomView = lazyHubWithRetry(() =>
  import('./StarlightKingdomView').then((m) => ({ default: m.StarlightKingdomView }))
);
const KawaiiGachaPavilionView = lazyHubWithRetry(() =>
  import('./KawaiiGachaPavilionView').then((m) => ({ default: m.KawaiiGachaPavilionView }))
);
const SpiritGachaView = lazyHubWithRetry(() =>
  import('./SpiritGachaView').then((m) => ({ default: m.SpiritGachaView }))
);
const PastryBakingMiniGameView = lazyHubWithRetry(() =>
  import('./PastryBakingMiniGameView').then((m) => ({ default: m.PastryBakingMiniGameView }))
);
const ChristmasEventHubView = lazyHubWithRetry(() =>
  import('./ChristmasEventHubView').then((m) => ({ default: m.ChristmasEventHubView }))
);
const SnowballFightMiniGameView = lazyHubWithRetry(() =>
  import('./SnowballFightMiniGameView').then((m) => ({ default: m.SnowballFightMiniGameView }))
);
const CoinGrindHubView = lazyHubWithRetry(() =>
  import('./CoinGrindHubView').then((m) => ({ default: m.CoinGrindHubView }))
);
const SweetGiftBoxes50View = lazyHubWithRetry(() =>
  import('./SweetGiftBoxes50View').then((m) => ({ default: m.SweetGiftBoxes50View }))
);

const SubViewFallback: React.FC = () => (
  <div className="py-6">
    <MagicOvenLoader
      variant="compact"
      message="Đang hâm nóng không gian giải trí..."
    />
  </div>
);

const ModalSuspenseFallback: React.FC<{ label?: string }> = ({ label }) => {
  const node = (
    <div className="entertainment-feature-scope">
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
        <div className="w-full max-w-sm rounded-3xl bakery-card p-6 border-2 border-rose-200 dark:border-rose-800 shadow-2xl">
          <MagicOvenLoader
            variant="compact"
            message={label || 'Đang mở cửa sổ...'}
          />
        </div>
      </div>
    </div>
  );
  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
};

type QuickBuffTarget =
  | { kind: 'dream'; tier: KonpeitoTier }
  | { kind: 'candy'; tier: CandyTier }
  | { kind: 'star'; tier: StarTier };

const QUICK_BUFF_PRESETS = [100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000];

const MidnightCountdownLabel: React.FC = React.memo(() => {
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const syncIfVisible = () => {
      if (document.visibilityState === 'visible') {
        setTick(Date.now());
      }
    };
    const id = window.setInterval(syncIfVisible, 1000);
    document.addEventListener('visibilitychange', syncIfVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', syncIfVisible);
    };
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
      const syncIfVisible = () => {
        if (document.visibilityState === 'visible') {
          setTick(Date.now());
        }
      };
      const id = window.setInterval(syncIfVisible, 1000);
      document.addEventListener('visibilitychange', syncIfVisible);
      return () => {
        window.clearInterval(id);
        document.removeEventListener('visibilitychange', syncIfVisible);
      };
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

const AUTO_QUEST_SPAWN_INTERVAL_SEC = 5;

const NextQuestCountdownBadge: React.FC<{
  resetVersion: number;
  paused?: boolean;
  onSpawn: () => void;
  variant?: 'normal' | 'special' | 'haunted' | 'pokemon' | 'fishing-farm';
}> = React.memo(({ resetVersion, paused = false, onSpawn, variant = 'normal' }) => {
  const [secLeft, setSecLeft] = useState(AUTO_QUEST_SPAWN_INTERVAL_SEC);

  useEffect(() => {
    setSecLeft(AUTO_QUEST_SPAWN_INTERVAL_SEC);
    if (paused) return;
    let current = AUTO_QUEST_SPAWN_INTERVAL_SEC;
    const intervalId = window.setInterval(() => {
      if (
        document.visibilityState !== 'visible' ||
        document.documentElement.classList.contains('tbgm-is-scrolling')
      ) {
        return;
      }
      if (current <= 1) {
        current = AUTO_QUEST_SPAWN_INTERVAL_SEC;
        setSecLeft(AUTO_QUEST_SPAWN_INTERVAL_SEC);
        onSpawn();
      } else {
        current -= 1;
        setSecLeft(current);
      }
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [resetVersion, paused, onSpawn]);

  const badgeTitle =
    variant === 'special'
      ? 'Tự động làm mới nhiệm vụ lễ hội / sự kiện mỗi 5 giây (nhấn để làm mới ngay)'
      : variant === 'haunted'
        ? 'Tự động làm mới nhiệm vụ Quỷ Ám mỗi 5 giây (nhấn để làm mới ngay)'
        : variant === 'pokemon'
          ? 'Tự động làm mới nhiệm vụ Pokemon mỗi 5 giây (nhấn để làm mới ngay)'
          : variant === 'fishing-farm'
            ? 'Tự động làm mới nhiệm vụ Câu Cá & Farm mỗi 5 giây (nhấn để làm mới ngay)'
            : 'Tự động làm mới nhiệm vụ mỗi 5 giây (nhấn để làm mới ngay)';

  const containerStyle =
    variant === 'special'
      ? 'bg-amber-50/95 dark:bg-amber-950/50 border-amber-300/90 dark:border-amber-700/80 hover:border-amber-500'
      : variant === 'haunted'
        ? 'bg-purple-50/95 dark:bg-purple-950/55 border-purple-300/90 dark:border-purple-700/80 hover:border-rose-500'
        : variant === 'pokemon'
          ? 'bg-sky-50/95 dark:bg-sky-950/50 border-sky-300/90 dark:border-sky-700/80 hover:border-amber-500'
          : variant === 'fishing-farm'
            ? 'bg-emerald-50/95 dark:bg-emerald-950/50 border-emerald-300/90 dark:border-emerald-700/80 hover:border-teal-500'
            : 'bg-pink-50/95 dark:bg-pink-950/50 border-pink-300/90 dark:border-pink-700/80 hover:border-rose-400';

  const accentTextStyle =
    variant === 'special'
      ? 'text-amber-600 dark:text-amber-400'
      : variant === 'haunted'
        ? 'text-purple-700 dark:text-purple-300'
        : variant === 'pokemon'
          ? 'text-sky-600 dark:text-sky-300'
          : variant === 'fishing-farm'
            ? 'text-emerald-600 dark:text-emerald-300'
            : 'text-[var(--tbgm-primary)]';

  const countTextStyle =
    variant === 'special'
      ? 'text-amber-700 dark:text-amber-300'
      : variant === 'haunted'
        ? 'text-purple-800 dark:text-purple-200'
        : variant === 'pokemon'
          ? 'text-sky-700 dark:text-sky-200'
          : variant === 'fishing-farm'
            ? 'text-emerald-700 dark:text-emerald-200'
            : 'text-[var(--tbgm-primary)]';

  return (
    <button
      type="button"
      onClick={() => {
        setSecLeft(AUTO_QUEST_SPAWN_INTERVAL_SEC);
        onSpawn();
      }}
      title={badgeTitle}
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors shadow-2xs ${containerStyle}`}
    >
      <RefreshCw
        className={`w-3.5 h-3.5 shrink-0 animate-spin ${accentTextStyle}`}
        style={{ animationDuration: '5s' }}
      />
      <span>
        Random sau{' '}
        <strong className={`font-mono-num ${countTextStyle}`}>
          {secLeft}s
        </strong>
      </span>
    </button>
  );
});

interface EntertainmentDistrictsSectionProps {
  groupedByDistrict: Array<[string, typeof ENTERTAINMENT_LOCATIONS]>;
  dailyHubTodayKey: string;
  dailyCountsSnapshot: Record<string, number>;
  tarotUsedToday: number;
  quizUsedToday: number;
  quizDailyLimit: number;
  quizAutoResetMidnight: boolean;
  casinoPlaysToday: number;
  onSelectLocation: (id: string) => void;
  onOpenCoinGrindZone: (zone: 'farm' | 'fishing' | 'candy' | 'casino') => void;
}

const SWEET_DIARY_OUTER_DEFAULT_URL = '/assets/backgrounds/diary-outer-sweet-spot-hd.webp';

const BUILTIN_DIARY_BG_MAP: Record<string, string> = {
  'bg-sweet-spot-cafe': '/assets/backgrounds/diary-outer-sweet-spot-hd.webp',
  'bg-pastry-mint': '/assets/backgrounds/diary-pastry-matcha.webp',
  'bg-pastry-pink': '/assets/backgrounds/diary-pastry-strawberry.webp',
  'bg-pastry-blue': '/assets/backgrounds/diary-pastry-blueberry.webp',
  'bg-pastry-yellow': '/assets/backgrounds/diary-pastry-honey.webp',
  'bg-pastry-red': '/assets/backgrounds/diary-pastry-cherry.webp',
  'bg-pastry-purple': '/assets/backgrounds/diary-pastry-lavender.webp',
};

function hexToRgbaInline(hex: string, alpha: number): string {
  const clean = (hex || '#fff6f9').replace('#', '').trim();
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) || 255;
    const g = parseInt(clean.slice(2, 4), 16) || 246;
    const b = parseInt(clean.slice(4, 6), 16) || 249;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(255, 246, 249, ${alpha})`;
}

function readSweetDiaryOuterCardStyle(): React.CSSProperties {
  try {
    const rawPalette = window.localStorage.getItem('tbgm_owner_diary_unlimited_palette_v1');
    const rawCfg = window.localStorage.getItem('tbgm_owner_diary_bg_config_v1');
    const rawCol = window.localStorage.getItem('tbgm_owner_diary_bg_collection_v1');
    const palette = rawPalette ? JSON.parse(rawPalette) : null;
    const cfg = rawCfg ? JSON.parse(rawCfg) : null;
    const customList = rawCol ? JSON.parse(rawCol) : [];

    const lookupBg = (id?: string): string | null => {
      if (!id) return null;
      if (BUILTIN_DIARY_BG_MAP[id]) return BUILTIN_DIARY_BG_MAP[id];
      if (Array.isArray(customList)) {
        const hit = customList.find((x: { id?: string; imageUrl?: string }) => x && x.id === id);
        if (hit && typeof hit.imageUrl === 'string' && hit.imageUrl) return hit.imageUrl;
      }
      return null;
    };

    const chosenId = cfg?.target === 'all' ? cfg?.selectedBgId : cfg?.outerBgId || 'bg-sweet-spot-cafe';
    const outerImgUrl = lookupBg(chosenId) || SWEET_DIARY_OUTER_DEFAULT_URL;

    if (palette?.enabled && palette?.applyToOuterCard !== false) {
      if (palette.colorOnlyMode) {
        return {
          backgroundColor: palette.shellBgHex || '#fdf2f8',
          backgroundImage: `linear-gradient(135deg, ${palette.shellBgHex || '#fdf2f8'} 0%, ${palette.shellBgSecondaryHex || '#f3e8ff'} 100%)`,
          borderColor: palette.shellBorderHex || '#e879f9',
        };
      }
      const rawOpacity = Number(cfg?.shellOverlayOpacity);
      const alpha = Math.max(0.04, Math.min(0.65, (Number.isFinite(rawOpacity) ? rawOpacity : 12) / 100));
      const c1 = hexToRgbaInline(palette.shellBgHex || '#fdf2f8', alpha);
      const c2 = hexToRgbaInline(palette.shellBgSecondaryHex || '#f3e8ff', alpha);
      return {
        backgroundColor: palette.shellBgHex || '#fdf2f8',
        backgroundImage: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%), url("${outerImgUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderColor: palette.shellBorderHex || '#e879f9',
      };
    }

    return {
      backgroundColor: '#fff6f9',
      backgroundImage: `linear-gradient(rgba(255, 250, 252, 0.06), rgba(255, 245, 250, 0.14)), url("${outerImgUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  } catch {
    return {
      backgroundColor: '#fff6f9',
      backgroundImage: `linear-gradient(rgba(255, 250, 252, 0.06), rgba(255, 245, 250, 0.14)), url("${SWEET_DIARY_OUTER_DEFAULT_URL}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
}

const EntertainmentDistrictsSection: React.FC<EntertainmentDistrictsSectionProps> = React.memo(
  ({
    groupedByDistrict,
    dailyHubTodayKey: _dailyHubTodayKey,
    dailyCountsSnapshot,
    tarotUsedToday,
    quizUsedToday,
    quizDailyLimit,
    quizAutoResetMidnight,
    casinoPlaysToday,
    onSelectLocation,
    onOpenCoinGrindZone,
  }) => {
    const midnightMode = useMidnightCursedMode();
    const [sweetDiaryOuterStyle, setSweetDiaryOuterStyle] = useState<React.CSSProperties>(() =>
      readSweetDiaryOuterCardStyle()
    );
    const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<string>('all');

    useEffect(() => {
      const refreshOuterStyle = () => setSweetDiaryOuterStyle(readSweetDiaryOuterCardStyle());
      window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, refreshOuterStyle);
      window.addEventListener('storage', refreshOuterStyle);
      return () => {
        window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, refreshOuterStyle);
        window.removeEventListener('storage', refreshOuterStyle);
      };
    }, []);

    const visibleDistricts = useMemo(
      () =>
        selectedDistrictFilter === 'all'
          ? groupedByDistrict
          : groupedByDistrict.filter(([d]) => d === selectedDistrictFilter),
      [groupedByDistrict, selectedDistrictFilter]
    );

    return (
    <div className="space-y-6">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 tbgm-no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedDistrictFilter('all')}
          className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
            selectedDistrictFilter === 'all'
              ? 'bakery-btn-primary border-transparent shadow-xs'
              : 'bg-white/85 dark:bg-black/30 border-[var(--tbgm-border)] hover:border-rose-400'
          }`}
        >
          🌐 Tất cả ({groupedByDistrict.length} khu)
        </button>
        {groupedByDistrict.map(([district, locs]) => {
          const active = selectedDistrictFilter === district;
          return (
            <button
              key={district}
              type="button"
              onClick={() => setSelectedDistrictFilter(district)}
              className={`shrink-0 whitespace-nowrap px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                active
                  ? 'bakery-btn-primary border-transparent shadow-xs'
                  : 'bg-white/85 dark:bg-black/30 border-[var(--tbgm-border)] hover:border-rose-400'
              }`}
            >
              {district} ({locs.length})
            </button>
          );
        })}
      </div>

      {visibleDistricts.map(([district, locations]) => {
        const isSweetDiaryFolder = district === SWEET_DIARY_DISTRICT;
        const isHauntedStreet = district === HAUNTED_STREET_DISTRICT;
        const isRainbowMushroomFolder = district === RAINBOW_MUSHROOM_DISTRICT;
        const isRainbowCandyEmpireFolder = district === RAINBOW_CANDY_EMPIRE_DISTRICT;
        const isLoveDreamFolder = district === LOVE_DREAM_SYSTEM_DISTRICT;
        const isGgaiSweetWorldFolder = district === GGAI_SWEET_WORLD_DISTRICT;
        return (
          <section
            key={district}
            className="tbgm-perf-section space-y-3.5"
          >
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                {isHauntedStreet ? (
                  <span>🕯️</span>
                ) : isGgaiSweetWorldFolder ? (
                  <span>🌸</span>
                ) : isRainbowCandyEmpireFolder ? (
                  <span>🌈</span>
                ) : isLoveDreamFolder ? (
                  <span>🦋</span>
                ) : isRainbowMushroomFolder ? (
                  <span>🍄</span>
                ) : (
                  <Sparkles className="w-5 h-5 text-[var(--tbgm-primary)]" />
                )}
                <span>{district}</span>
              </h2>
              {isHauntedStreet && (
                <span className="text-xs font-bold text-[var(--tbgm-muted)]">
                  Đêm Halloween · Góc Kinh Dị / Trinh Thám · Rạp Xiếc Quỷ Ám · Scarlet Kingdom (120 Game)
                </span>
              )}
              {isSweetDiaryFolder && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-[11px] font-extrabold tbgm-permanent-black shadow-2xs">
                  <Lock className="w-3.5 h-3.5 text-purple-700" />
                  <span>THƯ MỤC RIÊNG ĐÃ KHÓA (5 GÓC) · NHẬT KÝ · ĐẾ QUỐC · CANDY LAND · THÚ NHỒI BÔNG · RỪNG NẤM (CHỈ CHỦ TIỆM)</span>
                </span>
              )}
              {isRainbowMushroomFolder && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/90 border border-red-400/70 text-[11px] font-extrabold tbgm-permanent-white text-white shadow-sm">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>GÓC NHỎ RIÊNG CỦA YUUMI · 98 TÍNH NĂNG &amp; 50 MINIGAME ĐỘC QUYỀN</span>
                </span>
              )}
            </div>

            {district === 'Khu Minigame May Mắn & Trí Tuệ' && (
              <div className="relative z-10 rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-rose-50 to-emerald-50 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-slate-900">
                <button
                  type="button"
                  onClick={() => onSelectLocation('trung-tam-cay-xu')}
                  className="flex items-start sm:items-center gap-4 min-w-0 text-left cursor-pointer group"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-amber-300 flex items-center justify-center text-3xl sm:text-4xl shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    🪙
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                      HỆ THỐNG MINIGAME &amp; CÀY XU LIÊN HOÀN
                    </div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 group-hover:text-amber-700 transition-colors">
                      Trung Tâm Cày Xu 4 Khu Vực — Trang Trại · Hồ Cá · Tiệm Kẹo · Sòng Bạc Mini
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Gieo trồng thu hoạch nhanh, giật cần Perfect săn cá quý, pha chế đơn kẹo tích chuỗi Fever ×1.35 và thử vận may tại Máy Xèng · Tài Xỉu · Rương Kho Báu để hoàn thành 8 nhiệm vụ cày xu mỗi ngày!
                    </p>
                  </div>
                </button>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {(
                    [
                      { zone: 'farm', label: '🌾 Trang Trại' },
                      { zone: 'fishing', label: '🎣 Hồ Cá' },
                      { zone: 'candy', label: '🍬 Tiệm Kẹo' },
                      { zone: 'casino', label: '🎰 Sòng Bạc' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.zone}
                      type="button"
                      onClick={() => onOpenCoinGrindZone(item.zone)}
                      className="h-10 px-3.5 rounded-2xl bg-white hover:bg-amber-100 border border-amber-300 text-slate-900 text-xs font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div
              className={`relative z-10 ${
                isSweetDiaryFolder ||
                isRainbowMushroomFolder ||
                isRainbowCandyEmpireFolder ||
                isLoveDreamFolder ||
                isGgaiSweetWorldFolder
                  ? 'grid grid-cols-1 gap-4'
                  : isHauntedStreet
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
                    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              }`}
            >
              {locations
                .filter(
                  (loc) =>
                    !(
                      district === 'Khu Minigame May Mắn & Trí Tuệ' &&
                      loc.id === 'trung-tam-cay-xu'
                    )
                )
                .map((loc) => {
                const isHalloweenCard = loc.id === 'dem-halloween-ma-quai';
                const isHorrorCard = loc.id === 'goc-kinh-di-trinh-tham';
                const isCircusCard = loc.id === 'rap-xiec-quy-am';
                const isScarletCard = loc.id === 'scarlet-kingdom';
                const isRainbowMushroomCard = isRainbowMushroomFolder;
                const isRainbowCandyEmpireCard = isRainbowCandyEmpireFolder;
                const isLoveDreamCard = isLoveDreamFolder;
                const isGgaiSweetWorldCard = isGgaiSweetWorldFolder;
                const isDarkGothicCard = isHorrorCard || isCircusCard || isScarletCard;
                const isWhiteTextDarkCard = isDarkGothicCard || isRainbowMushroomCard;
                const isCandyLand =
                  !isHalloweenCard &&
                  !isWhiteTextDarkCard &&
                  !isRainbowCandyEmpireCard &&
                  !isLoveDreamCard &&
                  !isGgaiSweetWorldCard &&
                  (district === SWEET_CORNER_DISTRICT ||
                    district === SWEET_DIARY_DISTRICT ||
                    district === FESTIVAL_CORNER_DISTRICT);

                if (isSweetDiaryFolder) {
                  const isEmpireInsideDiary = loc.id === 'de-quoc-keo-cau-vong';
                  const isCandyLandInsideDiary = loc.id === 'ggai-sweet-world';
                  const isPlushieTownInsideDiary = loc.id === 'thi-tran-thu-nhoi-bong';
                  const isMushroomInsideDiary = loc.id === 'rung-nam-pha-le';
                  const useDarkInkSweetCard = !midnightMode && !isMushroomInsideDiary;

                  const cardClassName = isMushroomInsideDiary
                    ? 'tbgm-rainbow-mushroom-single-card border-red-500/75 text-white shadow-xl'
                    : isEmpireInsideDiary
                      ? `tbgm-rainbow-empire-card border-pink-400/90 ${useDarkInkSweetCard ? 'text-black' : 'text-white'}`
                      : isCandyLandInsideDiary
                        ? `tbgm-candy-wonderland-card border-pink-400/90 ${useDarkInkSweetCard ? 'text-black' : 'text-white'}`
                        : isPlushieTownInsideDiary
                          ? `tbgm-plushie-town-card border-amber-400/90 ${useDarkInkSweetCard ? 'text-black' : 'text-white'}`
                          : `tbgm-sweet-diary-card border-purple-300/90 ${useDarkInkSweetCard ? 'text-black' : 'text-white'}`;

                  const cardStyle = isMushroomInsideDiary || isEmpireInsideDiary
                    ? undefined
                    : isCandyLandInsideDiary
                      ? {
                          backgroundImage: midnightMode
                            ? `linear-gradient(rgba(16, 8, 30, 0.24), rgba(16, 8, 30, 0.36)), url("${GOTHIC_FEATURE_WALLPAPERS.abyssalMall}")`
                            : `linear-gradient(rgba(255, 245, 251, 0.14), rgba(255, 240, 248, 0.22)), url("${candyWonderlandPark2dImg}")`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : isPlushieTownInsideDiary
                        ? {
                            backgroundImage: midnightMode
                              ? `linear-gradient(rgba(16, 8, 30, 0.24), rgba(16, 8, 30, 0.36)), url("${GOTHIC_FEATURE_WALLPAPERS.abyssalMall}")`
                              : `linear-gradient(rgba(255, 249, 242, 0.14), rgba(255, 243, 232, 0.22)), url("${plushieTownTeddy2dImg}")`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : sweetDiaryOuterStyle;

                  const actionLabel = isEmpireInsideDiary
                    ? 'Mở Đế Quốc Cầu Vồng 🔒'
                    : isCandyLandInsideDiary
                      ? 'Mở Candy Land 🔒'
                      : isPlushieTownInsideDiary
                        ? 'Mở Thị Trấn Thú Nhồi Bông 🔒'
                        : isMushroomInsideDiary
                          ? 'Mở Rừng Nấm Pha Lê 🔒'
                          : 'Mở Sổ Nhật Ký Kẹo Ngọt 🔒';

                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => onSelectLocation(loc.id)}
                      className={`tbgm-sweet-dust-card rounded-3xl p-5 sm:p-6 text-left hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-5 border-2 shadow-md ${cardClassName}`}
                      style={cardStyle}
                    >
                      {!isMushroomInsideDiary && <SweetFairyDust />}
                      <div className="relative z-10 flex items-start sm:items-center gap-4 min-w-0">
                        <div
                          className={`w-16 h-16 rounded-3xl flex items-center justify-center text-3xl shrink-0 border-2 shadow-md ${
                            isMushroomInsideDiary
                              ? 'bg-red-950/75 border-red-400/55'
                              : 'border-white'
                          }`}
                          style={isMushroomInsideDiary ? undefined : { backgroundColor: loc.accentColor }}
                        >
                          {loc.emoji}
                        </div>
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            {isEmpireInsideDiary ? (
                              <>
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-extrabold tbgm-permanent-black inline-flex items-center gap-1">
                                  <Lock className="w-3 h-3 text-rose-700" />
                                  <span>ĐÃ KHÓA HOÀN TOÀN · CHỈ CHỦ TIỆM</span>
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-pink-100 border border-pink-300 text-[10px] font-extrabold tbgm-permanent-black">
                                  🗺️ 15 MAP NHỎ ĐẾ QUỐC
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-[10px] font-extrabold tbgm-permanent-black">
                                  🍬 50 MINIGAME NGỌT NGÀO &amp; 21 GÓC
                                </span>
                              </>
                            ) : isCandyLandInsideDiary ? (
                              <>
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-extrabold tbgm-permanent-black inline-flex items-center gap-1">
                                  <Lock className="w-3 h-3 text-rose-700" />
                                  <span>ĐÃ KHÓA HOÀN TOÀN · CHỈ CHỦ TIỆM</span>
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-pink-100 border border-pink-300 text-[10px] font-extrabold tbgm-permanent-black">
                                  🌸 CANDY LAND · 9 KHU CÔNG VIÊN
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-sky-100 border border-sky-300 text-[10px] font-extrabold tbgm-permanent-black">
                                  🎠 45 MINIGAME &amp; SWEET SHOP 9 GIAN
                                </span>
                              </>
                            ) : isPlushieTownInsideDiary ? (
                              <>
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-extrabold tbgm-permanent-black inline-flex items-center gap-1">
                                  <Lock className="w-3 h-3 text-rose-700" />
                                  <span>ĐÃ KHÓA HOÀN TOÀN · CHỈ CHỦ TIỆM</span>
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-orange-100 border border-orange-300 text-[10px] font-extrabold tbgm-permanent-black">
                                  🧸 16 ĐỊA ĐIỂM &amp; 150 CƯ DÂN GẤU BÔNG
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-[10px] font-extrabold tbgm-permanent-black">
                                  📒 NHẬT KÝ KẸO BÔNG
                                </span>
                              </>
                            ) : isMushroomInsideDiary ? (
                              <>
                                <span className="px-2.5 py-0.5 rounded-full bg-red-950/90 border border-red-400/70 text-[10px] font-extrabold tbgm-permanent-white text-white inline-flex items-center gap-1">
                                  <Lock className="w-3 h-3 shrink-0" />
                                  <span>ĐÃ KHÓA HOÀN TOÀN · GÓC RIÊNG YUUMI</span>
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-400/70 text-[10px] font-extrabold tbgm-permanent-white text-white">
                                  🍄 98 TÍNH NĂNG PHÉP THUẬT
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-pink-950/90 border border-pink-400/70 text-[10px] font-extrabold tbgm-permanent-white text-white">
                                  ✨ 50 MINIGAME SIÊU ĐÁNG YÊU
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-extrabold tbgm-permanent-black inline-flex items-center gap-1">
                                  <Lock className="w-3 h-3 text-purple-700" />
                                  <span>MỤC ĐẦU TIÊN · KHÓA RIÊNG CHỦ TIỆM</span>
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-purple-100 border border-purple-300 text-[10px] font-extrabold tbgm-permanent-black">
                                  📖 SỔ TAY PHÉP THUẬT 3D
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-[10px] font-extrabold tbgm-permanent-black">
                                  💜 KỶ NIỆM CHAR &amp; 50 MINIGAME NGỌT NGÀO
                                </span>
                              </>
                            )}
                          </div>
                          <h3
                            className={`font-display font-bold text-lg sm:text-xl ${
                              useDarkInkSweetCard ? 'text-black' : 'text-white'
                            }`}
                          >
                            {loc.name}
                          </h3>
                          <p
                            className={`text-xs sm:text-sm leading-relaxed max-w-2xl ${
                              useDarkInkSweetCard ? 'text-black font-medium' : 'text-white/90'
                            }`}
                          >
                            {loc.tagline}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {loc.activities.map((act) => (
                              <span
                                key={act}
                                className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold ${
                                  isMushroomInsideDiary
                                    ? 'bg-black/45 border-red-400/50 text-white'
                                    : 'bg-white/88 border-pink-200/90 tbgm-permanent-black text-black'
                                }`}
                              >
                                ✦ {act}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`relative z-10 flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 ${
                          useDarkInkSweetCard ? 'border-black/20' : 'border-white/25'
                        }`}
                      >
                        <div
                          className={`flex flex-col items-start md:items-end gap-0.5 text-[11px] font-mono-num font-bold ${
                            useDarkInkSweetCard ? 'text-black' : 'text-white'
                          }`}
                        >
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
                          <span
                            className={`inline-flex items-center gap-1 ${
                              useDarkInkSweetCard ? 'text-purple-800' : 'text-amber-200'
                            }`}
                          >
                            <span>⚡ +350~400 EXP</span>
                          </span>
                        </div>
                        <span className="h-10 px-5 rounded-full bakery-btn-primary tbgm-permanent-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap">
                          <span>{actionLabel}</span>
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </button>
                  );
                }

                const isSweetStaticBlackInkCard =
                  isGgaiSweetWorldCard ||
                  loc.id === 'ggai-sweet-world' ||
                  loc.id === 'thi-tran-thu-nhoi-bong' ||
                  isRainbowCandyEmpireCard ||
                  isLoveDreamCard;
                const cardUsesLightInk = midnightMode || isWhiteTextDarkCard;
                const cardUsesHalloweenFlatInk = !midnightMode && isHalloweenCard;
                const cardUsesSweetBlackInk = !midnightMode && isSweetStaticBlackInkCard;

                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => onSelectLocation(loc.id)}
                    style={
                      isCircusCard
                        ? {
                            backgroundImage: `linear-gradient(rgba(12, 4, 8, 0.52), rgba(14, 4, 8, 0.72)), url("${hauntedCircusStageImg}")`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : isGgaiSweetWorldCard || loc.id === 'ggai-sweet-world'
                          ? {
                              backgroundImage: midnightMode
                                ? `linear-gradient(rgba(16, 8, 30, 0.24), rgba(16, 8, 30, 0.36)), url("${GOTHIC_FEATURE_WALLPAPERS.abyssalMall}")`
                                : `linear-gradient(rgba(255, 245, 251, 0.14), rgba(255, 240, 248, 0.22)), url("${candyWonderlandPark2dImg}")`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }
                          : loc.id === 'thi-tran-thu-nhoi-bong'
                            ? {
                                backgroundImage: midnightMode
                                  ? `linear-gradient(rgba(16, 8, 30, 0.24), rgba(16, 8, 30, 0.36)), url("${GOTHIC_FEATURE_WALLPAPERS.abyssalMall}")`
                                  : `linear-gradient(rgba(255, 249, 242, 0.14), rgba(255, 243, 232, 0.22)), url("${plushieTownTeddy2dImg}")`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                              }
                            : undefined
                    }
                    className={`tbgm-perf-grid-card rounded-3xl p-5 text-left hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col justify-between gap-3 ${
                      isHalloweenCard
                        ? `tbgm-halloween-overlay-bg border-2 border-orange-400/80 shadow-lg ${
                            midnightMode ? 'tbgm-permanent-white text-white' : 'tbgm-halloween-flat-text'
                          }`
                        : isHorrorCard
                          ? 'tbgm-horror-outer-card-bg border-2 border-slate-400/60 tbgm-permanent-white text-white shadow-lg'
                          : isScarletCard
                            ? 'tbgm-scarlet-outer-card-bg border-2 border-rose-500/75 tbgm-permanent-white text-white shadow-xl'
                            : isCircusCard
                              ? 'border-2 border-amber-400/65 tbgm-permanent-white text-white shadow-lg'
                              : isGgaiSweetWorldCard || loc.id === 'ggai-sweet-world'
                                ? `tbgm-candy-wonderland-card border-2 border-pink-400/90 shadow-md ${
                                    midnightMode ? 'tbgm-permanent-white text-white' : 'tbgm-permanent-black text-black'
                                  }`
                                : loc.id === 'thi-tran-thu-nhoi-bong'
                                  ? `tbgm-plushie-town-card border-2 border-amber-400/90 shadow-md ${
                                      midnightMode ? 'tbgm-permanent-white text-white' : 'tbgm-permanent-black text-black'
                                    }`
                                  : isRainbowCandyEmpireCard
                                    ? `tbgm-rainbow-empire-card border-2 border-pink-300/85 shadow-md ${
                                        midnightMode ? 'tbgm-permanent-white text-white' : 'tbgm-permanent-black text-black'
                                      }`
                                    : isLoveDreamCard
                                      ? `tbgm-love-dream-card border-2 border-purple-300/85 shadow-md ${
                                          midnightMode ? 'tbgm-permanent-white text-white' : 'tbgm-permanent-black text-black'
                                        }`
                                      : isRainbowMushroomCard
                                        ? 'tbgm-rainbow-mushroom-single-card border-2 border-red-500/75 tbgm-permanent-white text-white shadow-xl'
                                        : `bakery-card ${isCandyLand ? 'tbgm-sweet-dust-card' : ''} ${
                                            midnightMode ? 'tbgm-permanent-white text-white' : 'text-[var(--tbgm-text)]'
                                          }`
                    }`}
                  >
                    {isCandyLand && <SweetFairyDust compact />}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${
                            isRainbowMushroomCard
                              ? 'bg-red-950/75 border border-red-400/55 shadow-sm'
                              : isRainbowCandyEmpireCard || isGgaiSweetWorldCard
                                ? 'bg-white/75 border border-pink-300/75 shadow-xs'
                                : isLoveDreamCard
                                  ? 'bg-white/55 border border-purple-300/75 shadow-xs'
                                  : ''
                          }`}
                          style={
                            isRainbowMushroomCard ||
                            isRainbowCandyEmpireCard ||
                            isLoveDreamCard ||
                            isGgaiSweetWorldCard
                              ? undefined
                              : { backgroundColor: loc.accentColor }
                          }
                        >
                          {loc.emoji}
                        </div>
                        <div
                          className={`flex flex-col items-end gap-0.5 text-[11px] font-mono-num font-bold shrink-0 ${
                            cardUsesLightInk
                              ? 'text-white'
                              : cardUsesHalloweenFlatInk || cardUsesSweetBlackInk
                                ? 'text-black'
                                : 'text-[var(--tbgm-text)]'
                          }`}
                        >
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
                              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                                <span>⚡ +350~400 EXP</span>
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
                              <span
                                className={`inline-flex items-center gap-1 ${
                                  cardUsesLightInk
                                    ? 'text-amber-200'
                                    : cardUsesHalloweenFlatInk || cardUsesSweetBlackInk
                                      ? 'text-amber-800'
                                      : 'text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                <span>⚡ +350~400 EXP</span>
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
                              <span
                                className={`inline-flex items-center gap-1 ${
                                  cardUsesLightInk
                                    ? 'text-amber-200'
                                    : cardUsesHalloweenFlatInk || cardUsesSweetBlackInk
                                      ? 'text-amber-800'
                                      : 'text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                <span>⚡ +350~400 EXP</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <h3
                        className={`font-display font-bold text-base mt-3 ${
                          cardUsesLightInk
                            ? 'text-white'
                            : cardUsesHalloweenFlatInk || cardUsesSweetBlackInk
                              ? 'text-black'
                              : 'text-[var(--tbgm-text)]'
                        }`}
                      >
                        {loc.name}
                      </h3>
                      <p
                        className={`text-xs mt-1 leading-relaxed font-medium ${
                          cardUsesLightInk
                            ? 'text-white/90'
                            : cardUsesHalloweenFlatInk || cardUsesSweetBlackInk
                              ? 'text-black'
                              : 'text-[var(--tbgm-muted)]'
                        }`}
                      >
                        {loc.tagline}
                      </p>
                    </div>

                    <div
                      className={`relative z-10 pt-2.5 border-t text-[11px] font-semibold flex items-center justify-between gap-2 flex-wrap ${
                        isRainbowMushroomCard
                          ? 'border-red-300/40 text-white'
                          : cardUsesLightInk
                            ? 'border-white/25 text-white/90'
                            : cardUsesHalloweenFlatInk || cardUsesSweetBlackInk
                              ? 'border-black/20 text-black'
                              : 'border-[var(--tbgm-border)] text-[var(--tbgm-muted)]'
                      }`}
                    >
                      <span className="truncate">
                        Thưởng:{' '}
                        {loc.mode === 'magic-item-shop'
                          ? `${loc.rewards.join(', ')} · +350~400 EXP`
                          : 'Dream · Candy · Star · +350~400 EXP'}
                      </span>
                      {(() => {
                        const resetClockClass = cardUsesLightInk
                          ? 'text-amber-200'
                          : cardUsesHalloweenFlatInk || cardUsesSweetBlackInk
                            ? 'text-amber-900'
                            : 'text-[var(--tbgm-primary)]';
                        if (loc.mode === 'tarot') {
                          return (
                            <span className={`inline-flex items-center gap-1 font-mono-num font-bold shrink-0 ${resetClockClass}`}>
                              <Clock3 className="w-3 h-3" />
                              Reset 00:00 · {tarotUsedToday}/3
                            </span>
                          );
                        }
                        if (loc.mode === 'quiz' && quizAutoResetMidnight) {
                          return (
                            <span className={`inline-flex items-center gap-1 font-mono-num font-bold shrink-0 ${resetClockClass}`}>
                              <Clock3 className="w-3 h-3" />
                              Reset 00:00 · {quizUsedToday}/{quizDailyLimit}
                            </span>
                          );
                        }
                        if (loc.mode === 'casino') {
                          return (
                            <span className={`inline-flex items-center gap-1 font-mono-num font-bold shrink-0 ${resetClockClass}`}>
                              <Clock3 className="w-3 h-3" />
                              Reset 00:00 · {casinoPlaysToday}/15
                            </span>
                          );
                        }
                        if (isDailyResetLocation(loc.id)) {
                          const used = dailyCountsSnapshot[loc.id] || 0;
                          const limit = getDailyLocationLimit(loc.id);
                          return (
                            <span className={`inline-flex items-center gap-1 font-mono-num font-bold shrink-0 ${resetClockClass}`}>
                              <Clock3 className="w-3 h-3" />
                              Reset 00:00 · {used}/{limit}
                            </span>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
    );
  }
);

EntertainmentDistrictsSection.displayName = 'EntertainmentDistrictsSection';

export const EntertainmentHubPage: React.FC = () => {
  const {
    entertainment,
    settings,
    updateEntertainment,
    isAdmin,
    activeUserAccount,
    requireAdmin,
    pushToast,
    setRoute,
    activeEntertainmentLocation,
    setActiveEntertainmentLocation,
    claimDailyQuest,
    suggestNewDailyQuest,
    spawnRandomDailyQuest,
    spawnRandomSpecialQuest,
    spawnRandomHauntedQuest,
    spawnRandomPokemonQuest,
    spawnRandomFishingFarmQuest,
    checkHourlySpecialQuestSpawn,
    markDailyQuestsSeen,
    setLuckyGiftModalOpen,
    hasUnclaimedDailyLuckyGift,
    toggleSparkleMagic,
    castSparkleMagicBurst,
  } = useBakery();

  const normalDailyQuests = useMemo(
    () => entertainment.dailyQuests.filter((q) => isNormalDailyQuest(q)),
    [entertainment.dailyQuests]
  );

  const specialDailyQuests = useMemo(
    () => entertainment.dailyQuests.filter((q) => isSpecialEventQuest(q)),
    [entertainment.dailyQuests]
  );

  const hauntedDailyQuests = useMemo(
    () => entertainment.dailyQuests.filter((q) => isHauntedQuest(q)),
    [entertainment.dailyQuests]
  );

  const pokemonDailyQuests = useMemo(
    () => entertainment.dailyQuests.filter((q) => isPokemonQuest(q)),
    [entertainment.dailyQuests]
  );

  const fishingFarmDailyQuests = useMemo(
    () => entertainment.dailyQuests.filter((q) => isFishingFarmQuest(q)),
    [entertainment.dailyQuests]
  );

  const newNormalQuestCount = useMemo(
    () => normalDailyQuests.filter((q) => q.isNew && !q.claimed).length,
    [normalDailyQuests]
  );

  const newSpecialQuestCount = useMemo(
    () => specialDailyQuests.filter((q) => q.isNew && !q.claimed).length,
    [specialDailyQuests]
  );

  const newHauntedQuestCount = useMemo(
    () => hauntedDailyQuests.filter((q) => q.isNew && !q.claimed).length,
    [hauntedDailyQuests]
  );

  const newPokemonQuestCount = useMemo(
    () => pokemonDailyQuests.filter((q) => q.isNew && !q.claimed).length,
    [pokemonDailyQuests]
  );

  const newFishingFarmQuestCount = useMemo(
    () => fishingFarmDailyQuests.filter((q) => q.isNew && !q.claimed).length,
    [fishingFarmDailyQuests]
  );

  const claimableNormalQuestCount = useMemo(
    () => normalDailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length,
    [normalDailyQuests]
  );

  const claimableSpecialQuestCount = useMemo(
    () => specialDailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length,
    [specialDailyQuests]
  );

  const claimableHauntedQuestCount = useMemo(
    () => hauntedDailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length,
    [hauntedDailyQuests]
  );

  const claimablePokemonQuestCount = useMemo(
    () => pokemonDailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length,
    [pokemonDailyQuests]
  );

  const claimableFishingFarmQuestCount = useMemo(
    () => fishingFarmDailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length,
    [fishingFarmDailyQuests]
  );

  const newDailyQuestCount =
    newNormalQuestCount +
    newSpecialQuestCount +
    newHauntedQuestCount +
    newPokemonQuestCount +
    newFishingFarmQuestCount;

  const [questTab, setQuestTab] = useState<
    'normal' | 'special' | 'haunted' | 'pokemon' | 'fishing-farm'
  >('normal');
  const [manualQuestResetTick, setManualQuestResetTick] = useState(0);
  const [manualSpecialQuestResetTick, setManualSpecialQuestResetTick] = useState(0);
  const [manualHauntedQuestResetTick, setManualHauntedQuestResetTick] = useState(0);
  const [manualPokemonQuestResetTick, setManualPokemonQuestResetTick] = useState(0);
  const [manualFishingFarmQuestResetTick, setManualFishingFarmQuestResetTick] = useState(0);

  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showShops, setShowShops] = useState(false);
  const [shopsInitialTab, setShopsInitialTab] = useState<ShopCategoryId>('shop-magic');
  const [showBag, setShowBag] = useState(false);
  const [bagGiftBoxId, setBagGiftBoxId] = useState<string | null>(null);
  const [showLevelRoadmap, setShowLevelRoadmap] = useState(false);
  const [showDirectoryModal, setShowDirectoryModal] = useState(false);
  const [statsCurrencyTab, setStatsCurrencyTab] = useState<'dream' | 'candy' | 'star'>('dream');
  const [buffTarget, setBuffTarget] = useState<QuickBuffTarget | null>(null);
  const [buffAmountDraft, setBuffAmountDraft] = useState<string>('10000');
  const [coinGrindInitialZone, setCoinGrindInitialZone] = useState<'farm' | 'fishing' | 'candy' | 'casino'>('farm');

  useEffect(() => {
    return () => {
      bakeryAudio.stopChristmasBgm();
    };
  }, []);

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
  const [dailyHubTodayKey, setDailyHubTodayKey] = useState<string>(() => getLocalDateKey(new Date()));
  const todayDateSnapshot = useMemo(
    () => new Date(),
    [dailyHubTodayKey, entertainment.dailyQuestsDate, entertainment.checkInMonth]
  );
  const [dailyCountsSnapshot, setDailyCountsSnapshot] = useState<Record<string, number>>(() =>
    getDailyResetCountsSnapshot()
  );

  useEffect(() => {
    const syncHubDailyState = () => {
      const now = new Date();
      setDailyHubTodayKey(getLocalDateKey(now));
      setDailyCountsSnapshot(getDailyResetCountsSnapshot(now));
    };
    syncHubDailyState();

    let midnightTimer = 0;
    const scheduleMidnight = () => {
      midnightTimer = window.setTimeout(() => {
        syncHubDailyState();
        scheduleMidnight();
      }, getMsUntilNextMidnight(new Date()));
    };
    scheduleMidnight();

    const onVisible = () => {
      if (document.visibilityState === 'visible') syncHubDailyState();
    };
    window.addEventListener(DAILY_RESET_SYNC_EVENT, syncHubDailyState);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearTimeout(midnightTimer);
      window.removeEventListener(DAILY_RESET_SYNC_EVENT, syncHubDailyState);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const groupedByDistrict = useMemo(() => {
    const DISTRICT_ORDER = [
      SWEET_DIARY_DISTRICT,
      STARLIGHT_KINGDOM_DISTRICT,
      SWEET_CORNER_DISTRICT,
      GGAI_SWEET_WORLD_DISTRICT,
      FESTIVAL_CORNER_DISTRICT,
      'Pokemon World',
      'Khu Rừng Kỳ Ảo',
      'Góc Thú Cưng / Linh Thú',
      'Thị Trấn Thú Nhồi Bông',
      'Phố Ẩm Thực',
      'Góc Cửa Tiệm',
      'Khu Minigame May Mắn & Trí Tuệ',
      'Thư Giãn & Thu Hoạch',
      RAINBOW_CANDY_EMPIRE_DISTRICT,
      LOVE_DREAM_SYSTEM_DISTRICT,
      HAUNTED_STREET_DISTRICT,
      RAINBOW_MUSHROOM_DISTRICT,
    ];
    const groups = new Map<string, typeof ENTERTAINMENT_LOCATIONS>();
    DISTRICT_ORDER.forEach((d) => groups.set(d, []));
    ENTERTAINMENT_LOCATIONS.forEach((loc) => {
      if (!isAdmin && isPrivateSweetDiaryLocation(loc)) {
        return;
      }
      const arr = groups.get(loc.district) || [];
      arr.push(loc);
      groups.set(loc.district, arr);
    });
    const diaryItems = groups.get(SWEET_DIARY_DISTRICT);
    if (diaryItems && diaryItems.length > 1) {
      const orderIndex = new Map<string, number>(
        PRIVATE_SWEET_DIARY_ORDERED_IDS.map((id, idx) => [id, idx])
      );
      diaryItems.sort(
        (a, b) => (orderIndex.get(a.id) ?? 999) - (orderIndex.get(b.id) ?? 999)
      );
    }
    return Array.from(groups.entries()).filter(([, list]) => list.length > 0);
  }, [isAdmin]);

  // Sub-views (lazy-loaded on demand so Góc Giải Trí opens instantly)
  if (showShops) {
    return (
      <SubViewErrorBoundary onBack={() => setShowShops(false)}>
        <Suspense fallback={<SubViewFallback />}>
          <ShopsView initialShop={shopsInitialTab} onBack={() => setShowShops(false)} />
        </Suspense>
      </SubViewErrorBoundary>
    );
  }

  if (activeEntertainmentLocation) {
    if (activeEntertainmentLocation === 'hop-qua-ngot-ngao-50') {
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <ChristmasBgmSubViewBar />
          <Suspense fallback={<SubViewFallback />}>
            <SweetGiftBoxes50View onBack={() => setActiveEntertainmentLocation(null)} />
          </Suspense>
        </SubViewErrorBoundary>
      );
    }

    // 1. Original Super Center ("Siêu Trung Tâm Pokémon")
    if (activeEntertainmentLocation === 'pokemon-world') {
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <Suspense fallback={<SubViewFallback />}>
            <PokemonWorldHubView
              initialLocationId="pokemon-world"
              onBack={() => setActiveEntertainmentLocation(null)}
            />
          </Suspense>
        </SubViewErrorBoundary>
      );
    }

    // 2. 15 Standalone Extra Pokémon World Maps
    if (POKEMON_15_EXTRA_MAPS_BY_ID[activeEntertainmentLocation]) {
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <Suspense fallback={<SubViewFallback />}>
            <PokemonStandaloneMapView
              mapId={activeEntertainmentLocation}
              onBack={() => setActiveEntertainmentLocation(null)}
            />
          </Suspense>
        </SubViewErrorBoundary>
      );
    }

    // 3. Separated Standalone Metropole / Minigame Feature Sections
    const standaloneFeatureIds: StandalonePokemonFeatureId[] = [
      'pokemon-map-metropole',
      'pokemon-shops-standalone',
      'pokemon-amusement-standalone',
      'pokemon-restaurant-standalone',
      'pokemon-park-standalone',
      'pokemon-minigames-standalone',
    ];
    if (
      standaloneFeatureIds.includes(
        activeEntertainmentLocation as StandalonePokemonFeatureId
      )
    ) {
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <Suspense fallback={<SubViewFallback />}>
            <PokemonStandaloneFeatureView
              featureId={activeEntertainmentLocation as StandalonePokemonFeatureId}
              onBack={() => setActiveEntertainmentLocation(null)}
              onJumpToFeature={(nextId) => setActiveEntertainmentLocation(nextId)}
            />
          </Suspense>
        </SubViewErrorBoundary>
      );
    }

    // 4. Standalone Pokédex 1.025
    if (activeEntertainmentLocation === 'bach-khoa-pokemon') {
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <Suspense fallback={<SubViewFallback />}>
            <Pokedex1025View
              onBack={() => setActiveEntertainmentLocation(null)}
              onOpenWildLocation={(locId) => setActiveEntertainmentLocation(locId)}
            />
          </Suspense>
        </SubViewErrorBoundary>
      );
    }

    // 5. Standalone Wild / Pokéball Inventory / Trainer Notebook
    if (activeEntertainmentLocation === 'kho-pokeball-pokemon') {
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <Suspense fallback={<SubViewFallback />}>
            <PokemonWorldHubView
              initialLocationId="kho-pokeball-pokemon"
              standaloneOnly="balls"
              onBack={() => setActiveEntertainmentLocation(null)}
            />
          </Suspense>
        </SubViewErrorBoundary>
      );
    }

    if (activeEntertainmentLocation === 'so-tay-pokemon') {
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <Suspense fallback={<SubViewFallback />}>
            <PokemonWorldHubView
              initialLocationId="so-tay-pokemon"
              standaloneOnly="notebook"
              onBack={() => setActiveEntertainmentLocation(null)}
            />
          </Suspense>
        </SubViewErrorBoundary>
      );
    }

    if (
      activeEntertainmentLocation === 'dao-pokemon' ||
      activeEntertainmentLocation.startsWith('hoang-da-')
    ) {
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <Suspense fallback={<SubViewFallback />}>
            <PokemonWorldHubView
              initialLocationId={activeEntertainmentLocation}
              standaloneOnly="wild"
              onBack={() => setActiveEntertainmentLocation(null)}
            />
          </Suspense>
        </SubViewErrorBoundary>
      );
    }

    const loc = ENTERTAINMENT_LOCATIONS.find((l) => l.id === activeEntertainmentLocation);
    if (loc && (isAdmin || !isPrivateSweetDiaryLocation(loc))) {
      let content: React.ReactNode;
      if (loc.mode === 'rainbow-candy-empire' || loc.id === 'de-quoc-keo-cau-vong') {
        content = (
          <RainbowCandyEmpireView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'rainbow-mushroom-forest' || loc.id === 'rung-nam-pha-le') {
        content = (
          <RainbowMushroomForestView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'sweet-corner') {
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
      } else if (loc.mode === 'ggai-sweet-world' || loc.id === 'ggai-sweet-world') {
        content = (
          <GgaiSweetWorldView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'scarlet-kingdom' || loc.id === 'scarlet-kingdom') {
        content = (
          <ScarletKingdomView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'starlight-kingdom' || loc.id === 'starlight-kingdom') {
        content = (
          <StarlightKingdomView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'recipe-book' || loc.id === 'so-tay-cong-thuc') {
        content = (
          <BakingRecipeBookView
            onBack={() => setActiveEntertainmentLocation(null)}
            onOpenHiddenRecipeBook={() => setActiveEntertainmentLocation('sach-cong-thuc-an')}
          />
        );
      } else if (loc.mode === 'hidden-recipe-book' || loc.id === 'sach-cong-thuc-an') {
        content = (
          <HiddenRecipeBookView
            onBack={() => setActiveEntertainmentLocation(null)}
            onOpenBakingBook={() => setActiveEntertainmentLocation('so-tay-cong-thuc')}
          />
        );
      } else if (loc.mode === 'kawaii-gacha' || loc.id === 'gacha-hop-qua-may-man') {
        content = (
          <KawaiiGachaPavilionView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'spirit-gacha' || loc.id === 'gacha-linh-thu') {
        content = (
          <SpiritGachaView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'pastry-baking-game' || loc.id === 'minigame-lam-banh-ngot') {
        content = (
          <PastryBakingMiniGameView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'christmas-event-2026' || loc.id === 'chuoi-su-kien-giang-sinh') {
        content = (
          <ChristmasEventHubView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'snowball-fight-game' || loc.id === 'minigame-nem-bong-tuyet') {
        content = (
          <SnowballFightMiniGameView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'coin-grind-hub' || loc.id === 'trung-tam-cay-xu') {
        content = (
          <CoinGrindHubView
            initialZone={coinGrindInitialZone}
            onBack={() => setActiveEntertainmentLocation(null)}
            onOpenLocation={(locId) => setActiveEntertainmentLocation(locId)}
          />
        );
      } else if (loc.mode === 'candy-shop-grind' || loc.id === 'tiem-keo-ngot') {
        content = (
          <CoinGrindHubView
            initialZone="candy"
            onBack={() => setActiveEntertainmentLocation(null)}
            onOpenLocation={(locId) => setActiveEntertainmentLocation(locId)}
          />
        );
      } else if (loc.mode === 'aikatsu-world') {
        content = (
          <AikatsuWorldView
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (loc.mode === 'board-game-cafe') {
        content = (
          <BoardGameCafeView
            location={loc}
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        );
      } else if (
        loc.mode === 'pokemon-wild' ||
        loc.mode === 'pokemon-balls' ||
        loc.mode === 'pokemon-notebook'
      ) {
        content = (
          <PokemonWorldHubView
            initialLocationId={loc.id}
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
      return (
        <SubViewErrorBoundary onBack={() => setActiveEntertainmentLocation(null)}>
          <ChristmasBgmSubViewBar />
          <Suspense fallback={<SubViewFallback />}>{content}</Suspense>
        </SubViewErrorBoundary>
      );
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
                Thế giới phép thuật giải trí với 750+ minigame ngọt ngào đa sắc màu. Tách biệt hoàn toàn với hệ thống quản lý Chatbot.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
            {(() => {
              const nowDate = todayDateSnapshot;
              const hubMonthKey = getCheckInMonthKey(
                nowDate.getFullYear(),
                nowDate.getMonth() + 1
              );
              const totalMonthDays = getDaysInMonth(
                nowDate.getFullYear(),
                nowDate.getMonth() + 1
              );
              const currentMonthCheckedDays =
                entertainment.checkedDaysByMonth?.[hubMonthKey] ||
                (entertainment.checkInMonth === hubMonthKey ? entertainment.checkedDays : []);
              const todayChecked = currentMonthCheckedDays.includes(nowDate.getDate());
              return (
                <button
                  type="button"
                  onClick={() => setShowCheckIn(true)}
                  className="h-11 px-2.5 sm:px-5 rounded-full text-[11px] sm:text-sm font-bold bakery-btn-primary inline-flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer min-w-0"
                >
                  <CalendarHeart className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {!todayChecked ? (
                      <>
                        <span>Điểm Danh</span>
                        <span className="hidden sm:inline">
                          {' '}
                          ({currentMonthCheckedDays.length}/{totalMonthDays})
                        </span>
                      </>
                    ) : (
                      `Điểm Danh (${currentMonthCheckedDays.length}/${totalMonthDays})`
                    )}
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
              onClick={() => {
                setShopsInitialTab('shop-magic');
                setShowShops(true);
              }}
              className="h-11 px-3 sm:px-5 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-rose-400 inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
            >
              <ShoppingBag className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
              <span className="truncate">Candy Store</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveEntertainmentLocation('minigame-lam-banh-ngot')}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold border border-rose-300 bg-rose-50/90 dark:bg-rose-950/45 text-[var(--tbgm-text)] hover:border-rose-500 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-w-0 whitespace-nowrap"
              title="Chơi mini-game Tiệm Nướng Bánh Ngọt Thần Kỳ"
            >
              <span className="shrink-0">🍰</span>
              <span className="truncate">Làm Bánh Ngọt</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveEntertainmentLocation('gacha-hop-qua-may-man')}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 text-white hover:opacity-95 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm min-w-0 whitespace-nowrap"
              title="Mở Sảnh Gacha & Hộp Quà May Mắn Kawaii Pastel — Quay bằng Xu tích lũy nhận Vật phẩm hiếm, Linh thú độc quyền, Nội thất & Phụ kiện"
            >
              <Gift className="w-4 h-4 shrink-0" />
              <span className="truncate">Gacha &amp; Hộp Quà May Mắn</span>
              <span className="px-1.5 py-0.5 rounded-full bg-white/25 text-[9px] sm:text-[10px] font-bold leading-none shrink-0">
                Kawaii
              </span>
            </button>
            <button
              type="button"
              onClick={() => setLuckyGiftModalOpen(true)}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold border border-purple-300 bg-purple-50/90 dark:bg-purple-950/45 text-purple-950 dark:text-purple-100 hover:border-purple-500 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-w-0 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
              <span className="truncate">Quà Đăng Nhập Ngày</span>
              {hasUnclaimedDailyLuckyGift && (
                <span className="px-1.5 py-0.5 rounded-full bg-pink-500 text-white text-[9px] sm:text-[10px] font-bold leading-none shrink-0">
                  Mới
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveEntertainmentLocation('hop-qua-ngot-ngao-50')}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold border border-pink-300 dark:border-pink-700 bg-pink-50/90 dark:bg-pink-950/45 hover:border-pink-500 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-w-0 whitespace-nowrap"
              title="Mở Hệ Thống 54 Hộp Quà Đáng Yêu Ngọt Ngào Random"
            >
              <Gift className="w-4 h-4 text-pink-600 shrink-0" />
              <span className="truncate">54 Hộp Quà Random</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveEntertainmentLocation('sach-cong-thuc-an')}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold border border-fuchsia-300 dark:border-fuchsia-700 bg-fuchsia-50/90 dark:bg-fuchsia-950/45 hover:border-fuchsia-500 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs min-w-0 whitespace-nowrap"
              title="Mở Sách Công Thức Ẩn — kết hợp nguyên liệu kẹo ngọt mở câu chuyện nhân vật độc quyền"
            >
              <Wand2 className="w-4 h-4 text-fuchsia-600 shrink-0" />
              <span className="truncate">Sách Công Thức Ẩn</span>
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
              onClick={() => setShowDirectoryModal(true)}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold bakery-btn-secondary inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0 whitespace-nowrap shadow-sm"
              title="Tra cứu tổng hợp 750+ minigame ngọt ngào đa sắc màu, địa điểm & ý tưởng giải trí"
            >
              <span>🧭 Tra Cứu 750+ Minigame</span>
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
        <div className="p-3.5 rounded-2xl bg-white/85 border border-[var(--tbgm-border)] text-xs tbgm-permanent-black leading-relaxed font-medium">
          <strong>⚠️ Quy định chung:</strong> Tất cả 750+ minigame ngọt ngào đa sắc màu, địa điểm và hoạt động trong Góc Giải Trí đều dùng để cày cấp độ (<strong>+350 ~ +400 EXP / lượt</strong>), cày tiền ảo (Dream, Candy, Star), hoàn thành nhiệm vụ, nhận phần thưởng và phát triển bộ sưu tập (Pokemon, Linh Thú, Nội Thất, Phụ Kiện).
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

        {/* FEATURED KAWAII PASTEL GACHA & LUCKY GIFT BOX PAVILION BANNER */}
        <div
          onClick={() => setActiveEntertainmentLocation('gacha-hop-qua-may-man')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveEntertainmentLocation('gacha-hop-qua-may-man');
            }
          }}
          className="rounded-3xl border-2 border-pink-300 bg-gradient-to-r from-[#fff2f8] via-[#f8eeff] to-[#eef8ff] p-4 sm:p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 text-[#2e1e4b]"
        >
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-pink-300 flex items-center justify-center text-3xl sm:text-4xl shrink-0 shadow-xs tbgm-gacha-box-idle">
              🎁
            </div>
            <div className="min-w-0 space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-pink-600">
                ✦ SẢNH MỚI · KAWAII PASTEL GACHA &amp; HỘP QUÀ MAY MẮN ✦
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#2e1e4b]">
                Hệ Thống Gacha &amp; Hộp Quà May Mắn (5 Tủ Quà &amp; Kệ 6 Blind Box)
              </h2>
              <p className="text-xs sm:text-sm text-[#5b21b6]/85 leading-relaxed">
                Sử dụng <strong>Xu tích lũy</strong> để quay x1 / x10 hoặc tự tay chọn hộp quà bí ẩn với hiệu ứng mở nơ lụa kawaii pastel: nhận <strong>12 Linh thú độc quyền</strong>, <strong>15 Nội thất nhà cửa</strong>, <strong>15 Vật phẩm hiếm</strong> &amp; <strong>15 Phụ kiện</strong>!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="h-11 px-5 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm whitespace-nowrap">
              <Gift className="w-4 h-4" />
              <span>Mở Sảnh Gacha Ngay</span>
              <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        </div>

        {/* FEATURED LIMITED-TIME CHRISTMAS 25/12 EVENT & SNOWBALL FIGHT BANNER */}
        <div className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 via-sky-50 to-rose-50 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-slate-900">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-emerald-300 flex items-center justify-center text-3xl sm:text-4xl shrink-0 shadow-xs">
              🎄
            </div>
            <div className="min-w-0 space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                CHUỖI SỰ KIỆN GIỚI HẠN ĐẾN HẾT 25/12/2026
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                Chuỗi Sự Kiện Giáng Sinh Giới Hạn
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Chơi ngay <strong>Ném Bóng Tuyết 2D</strong>, <strong>Tiệm Bánh Gừng</strong>, <strong>Phân Loại Quà Xe Trượt</strong>, <strong>Lật Thẻ Đêm Thánh</strong>, nhận Bông Tuyết Vàng đổi quà &amp; đua top Bảng Vàng Noel!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveEntertainmentLocation('minigame-nem-bong-tuyet')}
              className="h-11 px-4 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <span>☃️ Ném Bóng Tuyết</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveEntertainmentLocation('chuoi-su-kien-giang-sinh')}
              className="h-11 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-rose-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap hover:brightness-105"
            >
              <span>Mở Chuỗi Event 25/12</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* CHRISTMAS BACKGROUND MUSIC PLAYER WHEN VISITING GÓC GIẢI TRÍ */}
      <ChristmasBgmPlayerCard enableAutoVisitStart />

      {/* 54 ADORABLE SWEET RANDOM GIFT BOXES SHOWCASE */}
      <SweetGiftBoxes50BannerCard
        onOpenFullView={() => setActiveEntertainmentLocation('hop-qua-ngot-ngao-50')}
      />

      {/* HIDDEN RECIPE BOOK ALCHEMY SHOWCASE */}
      <HiddenRecipeBookBannerCard
        onOpenFullView={() => setActiveEntertainmentLocation('sach-cong-thuc-an')}
      />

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
      <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-3.5">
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
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50/90 dark:bg-rose-950/50 border border-[var(--tbgm-border)] text-[11px] font-medium text-[var(--tbgm-muted)]">
              <Clock3 className="w-3.5 h-3.5 text-[var(--tbgm-primary)] shrink-0" />
              <span>
                Reset 00:00 mỗi ngày · Còn{' '}
                <MidnightCountdownLabel />
              </span>
            </div>
          </div>
        </div>

        {/* 4-TAB SWITCHER (LƯỚT NGANG): THƯỜNG · ĐẶC BIỆT · QUỶ ÁM · POKEMON */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
          <div className="w-full sm:w-auto max-w-full overflow-x-auto pb-1 -mb-1 scrollbar-thin">
            <div className="inline-flex flex-nowrap items-center gap-1.5 p-1 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] min-w-max">
              <button
                type="button"
                onClick={() => setQuestTab('normal')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  questTab === 'normal'
                    ? 'bakery-btn-primary shadow-sm'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-white/70 dark:hover:bg-white/10'
                }`}
              >
                <span>📋 Kho Nhiệm Vụ Thường</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono-num leading-none ${
                    questTab === 'normal'
                      ? 'bg-white/25 text-white'
                      : 'bg-rose-100/90 text-rose-700 dark:bg-rose-950/70 dark:text-rose-200'
                  }`}
                >
                  {normalDailyQuests.length}
                </span>
                {claimableNormalQuestCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-bold leading-none">
                    🎁 {claimableNormalQuestCount}
                  </span>
                )}
                {newNormalQuestCount > 0 && questTab !== 'normal' && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setQuestTab('special')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  questTab === 'special'
                    ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-500 text-white shadow-sm'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-amber-50/70 dark:hover:bg-white/10'
                }`}
              >
                <span>🎊 Nhiệm Vụ Đặc Biệt</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono-num leading-none ${
                    questTab === 'special'
                      ? 'bg-white/25 text-white'
                      : 'bg-amber-100/95 text-amber-800 dark:bg-amber-950/70 dark:text-amber-200'
                  }`}
                >
                  {specialDailyQuests.length}
                </span>
                {claimableSpecialQuestCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-bold leading-none">
                    🎁 {claimableSpecialQuestCount}
                  </span>
                )}
                {newSpecialQuestCount > 0 && questTab !== 'special' && (
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold leading-none animate-pulse">
                    {newSpecialQuestCount} mới
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setQuestTab('haunted')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  questTab === 'haunted'
                    ? 'bg-gradient-to-r from-purple-700 via-rose-700 to-slate-900 text-white shadow-sm'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-purple-50/70 dark:hover:bg-white/10'
                }`}
              >
                <span>👻 Nhiệm Vụ Quỷ Ám</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono-num leading-none ${
                    questTab === 'haunted'
                      ? 'bg-white/25 text-white'
                      : 'bg-purple-100/95 text-purple-800 dark:bg-purple-950/70 dark:text-purple-200'
                  }`}
                >
                  {hauntedDailyQuests.length}
                </span>
                {claimableHauntedQuestCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-bold leading-none">
                    🎁 {claimableHauntedQuestCount}
                  </span>
                )}
                {newHauntedQuestCount > 0 && questTab !== 'haunted' && (
                  <span className="px-1.5 py-0.5 rounded-md bg-purple-600 text-white text-[10px] font-bold leading-none animate-pulse">
                    {newHauntedQuestCount} mới
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setQuestTab('pokemon')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  questTab === 'pokemon'
                    ? 'bg-gradient-to-r from-amber-500 via-sky-500 to-indigo-600 text-white shadow-sm'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-sky-50/70 dark:hover:bg-white/10'
                }`}
              >
                <span>⚡ Nhiệm Vụ Pokemon</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono-num leading-none ${
                    questTab === 'pokemon'
                      ? 'bg-white/25 text-white'
                      : 'bg-sky-100/95 text-sky-800 dark:bg-sky-950/70 dark:text-sky-200'
                  }`}
                >
                  {pokemonDailyQuests.length}
                </span>
                {claimablePokemonQuestCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-bold leading-none">
                    🎁 {claimablePokemonQuestCount}
                  </span>
                )}
                {newPokemonQuestCount > 0 && questTab !== 'pokemon' && (
                  <span className="px-1.5 py-0.5 rounded-md bg-sky-600 text-white text-[10px] font-bold leading-none animate-pulse">
                    {newPokemonQuestCount} mới
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setQuestTab('fishing-farm')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  questTab === 'fishing-farm'
                    ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-sm'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-emerald-50/70 dark:hover:bg-white/10'
                }`}
              >
                <span>🎣🌾 Nhiệm Vụ Câu Cá &amp; Farm</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono-num leading-none ${
                    questTab === 'fishing-farm'
                      ? 'bg-white/25 text-white'
                      : 'bg-emerald-100/95 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200'
                  }`}
                >
                  {fishingFarmDailyQuests.length}
                </span>
                {claimableFishingFarmQuestCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-bold leading-none">
                    🎁 {claimableFishingFarmQuestCount}
                  </span>
                )}
                {newFishingFarmQuestCount > 0 && questTab !== 'fishing-farm' && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold leading-none animate-pulse">
                    {newFishingFarmQuestCount} mới
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(() => {
              const isAnyOverlayOpen = Boolean(
                showCheckIn ||
                  showBag ||
                  bagGiftBoxId !== null ||
                  showLevelRoadmap ||
                  showDirectoryModal ||
                  buffTarget !== null
              );
              return (
                <>
                  <div className={questTab === 'normal' ? 'inline-flex items-center gap-2 flex-wrap' : 'hidden'}>
                    <NextQuestCountdownBadge
                      resetVersion={manualQuestResetTick}
                      paused={questTab !== 'normal' || isAnyOverlayOpen}
                      onSpawn={spawnRandomDailyQuest}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        suggestNewDailyQuest(undefined, 'normal');
                        setManualQuestResetTick((n) => n + 1);
                      }}
                      disabled={!normalDailyQuests.some((q) => !q.claimed && q.progress < q.target)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-rose-400 disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors"
                      title="Random ngẫu nhiên một nhiệm vụ thường khác từ kho cơ sở dữ liệu"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                      <span>Gợi ý nhiệm vụ mới</span>
                    </button>
                  </div>

                  <div className={questTab === 'special' ? 'inline-flex items-center gap-2 flex-wrap' : 'hidden'}>
                    <NextQuestCountdownBadge
                      resetVersion={manualSpecialQuestResetTick}
                      paused={questTab !== 'special' || isAnyOverlayOpen}
                      onSpawn={spawnRandomSpecialQuest}
                      variant="special"
                    />
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50/95 dark:bg-indigo-950/50 border border-indigo-200/90 dark:border-indigo-700/70 text-[11px] font-bold text-[var(--tbgm-text)]">
                      <span>🎊 Lễ / Bất Ngờ (5p):</span>
                      <HourlySpecialCountdownLabel lastCheckAt={entertainment.lastSpecialQuestCheckAt} />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        suggestNewDailyQuest(undefined, 'special');
                        setManualSpecialQuestResetTick((n) => n + 1);
                      }}
                      disabled={!specialDailyQuests.some((q) => !q.claimed && q.progress < q.target)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-300 bg-white/90 dark:bg-black/25 hover:border-amber-500 disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors"
                      title="Đổi ngẫu nhiên một nhiệm vụ lễ hội hoặc sự kiện khác"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
                      <span>Đổi nhiệm vụ lễ hội</span>
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          checkHourlySpecialQuestSpawn({ forceSpawn: true });
                          setManualSpecialQuestResetTick((n) => n + 1);
                          setQuestTab('special');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-amber-300 bg-amber-50/95 dark:bg-amber-950/45 hover:border-amber-500 text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors"
                        title="Chủ Tiệm: Gọi thêm 1 Nhiệm vụ Lễ Hội / Sự Kiện Bất Ngờ ngay"
                      >
                        <Crown className="w-3 h-3 text-amber-600" />
                        <span>Gọi thêm sự kiện</span>
                      </button>
                    )}
                  </div>

                  <div className={questTab === 'haunted' ? 'inline-flex items-center gap-2 flex-wrap' : 'hidden'}>
                    <NextQuestCountdownBadge
                      resetVersion={manualHauntedQuestResetTick}
                      paused={questTab !== 'haunted' || isAnyOverlayOpen}
                      onSpawn={spawnRandomHauntedQuest}
                      variant="haunted"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        suggestNewDailyQuest(undefined, 'haunted');
                        setManualHauntedQuestResetTick((n) => n + 1);
                      }}
                      disabled={!hauntedDailyQuests.some((q) => !q.claimed && q.progress < q.target)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-purple-300 bg-white/90 dark:bg-black/25 hover:border-rose-500 disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors"
                      title="Đổi ngẫu nhiên một nhiệm vụ Quỷ Ám khác từ Phố Kinh Dị & Scarlet Kingdom"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Đổi nhiệm vụ quỷ ám</span>
                    </button>
                  </div>

                  <div className={questTab === 'pokemon' ? 'inline-flex items-center gap-2 flex-wrap' : 'hidden'}>
                    <NextQuestCountdownBadge
                      resetVersion={manualPokemonQuestResetTick}
                      paused={questTab !== 'pokemon' || isAnyOverlayOpen}
                      onSpawn={spawnRandomPokemonQuest}
                      variant="pokemon"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        suggestNewDailyQuest(undefined, 'pokemon');
                        setManualPokemonQuestResetTick((n) => n + 1);
                      }}
                      disabled={!pokemonDailyQuests.some((q) => !q.claimed && q.progress < q.target)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-sky-300 bg-white/90 dark:bg-black/25 hover:border-amber-500 disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors"
                      title="Đổi ngẫu nhiên một nhiệm vụ Pokemon khác từ 18 vùng hoang dã & Đảo Pokemon"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>Đổi nhiệm vụ Pokemon</span>
                    </button>
                  </div>

                  <div className={questTab === 'fishing-farm' ? 'inline-flex items-center gap-2 flex-wrap' : 'hidden'}>
                    <NextQuestCountdownBadge
                      resetVersion={manualFishingFarmQuestResetTick}
                      paused={questTab !== 'fishing-farm' || isAnyOverlayOpen}
                      onSpawn={spawnRandomFishingFarmQuest}
                      variant="fishing-farm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        suggestNewDailyQuest(undefined, 'fishing-farm');
                        setManualFishingFarmQuestResetTick((n) => n + 1);
                      }}
                      disabled={!fishingFarmDailyQuests.some((q) => !q.claimed && q.progress < q.target)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-300 bg-white/90 dark:bg-black/25 hover:border-teal-500 disabled:opacity-45 disabled:cursor-not-allowed text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors"
                      title="Đổi ngẫu nhiên một nhiệm vụ Câu Cá & Farm khác từ Hồ Câu Cá 40 địa điểm & Trang Trại"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Đổi nhiệm vụ Câu Cá &amp; Farm</span>
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>

        {questTab === 'special' && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-50/95 via-rose-50/90 to-purple-50/95 border border-amber-300/80 text-xs tbgm-permanent-black font-medium flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>✨ Kho Lễ Hội &amp; Sự Kiện Riêng Biệt:</strong> Toàn bộ nhiệm vụ Ngày Lễ, Lễ Hội Mùa (Valentine 14/2, Hoa Đăng, Giáng Sinh Noel, Ánh Sáng Linh Thú...) và Sự Kiện Bất Ngờ đều tập trung tại đây kèm quà thưởng cao &amp; vật phẩm giới hạn.
            </span>
          </div>
        )}

        {questTab === 'haunted' && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-950/95 via-rose-950/92 to-slate-950/95 border border-purple-500/70 text-xs tbgm-permanent-white text-white font-medium flex flex-wrap items-center justify-between gap-2 shadow-xs">
            <span>
              <strong>👻 Nhiệm Vụ Quỷ Ám (Tự Động Random Sau 5 Giây):</strong> Khám phá Phố Kinh Dị — Rạp Xiếc Quỷ Ám, Góc Kinh Dị &amp; Trinh Thám, Đêm Halloween Ma Quái và Scarlet Kingdom để hoàn thành thử thách &amp; nhận Dream · Candy · Star.
            </span>
          </div>
        )}

        {questTab === 'pokemon' && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-50/95 via-amber-50/90 to-indigo-50/95 border border-sky-300/85 text-xs tbgm-permanent-black font-medium flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>⚡ Nhiệm Vụ Pokemon (Tự Động Random Sau 5 Giây):</strong> Chinh phục 18 vùng hoang dã Pokemon, săn bắt bằng Kho Pokeball &amp; ghi chép vào Sổ Tay Pokemon để hoàn thành nhiệm vụ tự động xoay vòng mỗi 5 giây.
            </span>
          </div>
        )}

        {questTab === 'fishing-farm' && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-50/95 via-teal-50/90 to-cyan-50/95 border border-emerald-300/85 text-xs tbgm-permanent-black font-medium flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>🎣🌾 Nhiệm Vụ Câu Cá &amp; Farm (Tự Động Random Sau 5 Giây):</strong> Thả cần tại 40 địa điểm Hồ Câu Cá (25 cần câu, 35 mồi trái cây &amp; rau củ) và gieo trồng · tưới nước · thu hoạch mùa vụ tại Trang Trại để nhận Dream · Candy · Star.
            </span>
          </div>
        )}

        {(() => {
          const activeQuestList =
            questTab === 'special'
              ? specialDailyQuests
              : questTab === 'haunted'
                ? hauntedDailyQuests
                : questTab === 'pokemon'
                  ? pokemonDailyQuests
                  : questTab === 'fishing-farm'
                    ? fishingFarmDailyQuests
                    : normalDailyQuests;

          if (activeQuestList.length === 0) {
            return (
              <div className="p-6 rounded-2xl border border-dashed border-[var(--tbgm-border)] bg-white/60 dark:bg-black/20 text-center space-y-2.5">
                <div className="text-sm font-bold text-[var(--tbgm-text)]">
                  {questTab === 'special'
                    ? 'Hiện chưa có nhiệm vụ Lễ Hội / Sự Kiện nào trong danh sách'
                    : questTab === 'haunted'
                      ? 'Hiện chưa có nhiệm vụ Quỷ Ám nào trong danh sách'
                      : questTab === 'pokemon'
                        ? 'Hiện chưa có nhiệm vụ Pokemon nào trong danh sách'
                        : questTab === 'fishing-farm'
                          ? 'Hiện chưa có nhiệm vụ Câu Cá & Farm nào trong danh sách'
                          : 'Hiện chưa có nhiệm vụ thường nào trong danh sách'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (questTab === 'special') {
                      checkHourlySpecialQuestSpawn({ forceSpawn: true });
                    } else if (questTab === 'haunted') {
                      spawnRandomHauntedQuest();
                    } else if (questTab === 'pokemon') {
                      spawnRandomPokemonQuest();
                    } else if (questTab === 'fishing-farm') {
                      spawnRandomFishingFarmQuest();
                    } else {
                      spawnRandomDailyQuest();
                    }
                  }}
                  className="px-4 py-2 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                >
                  {questTab === 'special'
                    ? '🎊 Gọi Nhiệm Vụ Lễ Hội Ngay'
                    : questTab === 'haunted'
                      ? '👻 Gọi Nhiệm Vụ Quỷ Ám Ngay'
                      : questTab === 'pokemon'
                        ? '⚡ Gọi Nhiệm Vụ Pokemon Ngay'
                        : questTab === 'fishing-farm'
                          ? '🎣🌾 Gọi Nhiệm Vụ Câu Cá & Farm Ngay'
                          : '✨ Tạo Nhiệm Vụ Thường'}
                </button>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeQuestList.map((q) => {
                const done = q.progress >= q.target;
                const isHoliday = q.questCategory === 'holiday';
                const isSurprise = q.questCategory === 'surprise';
                const isSpecial = isSpecialEventQuest(q);
                const isHaunted = isHauntedQuest(q);
                const isPokemon = isPokemonQuest(q);
                const isFishingFarm = isFishingFarmQuest(q);
                const dreamDrops = q.rewardDreamDrops;
                const dreamTotal = dreamDrops ? sumDreamDrops(dreamDrops) : q.rewardCoins;
                const candyTotal = q.rewardCandyCount ?? (isSpecial ? 420 : 175);
                const starTotal = q.rewardStarCount ?? (isSpecial ? 420 : 175);
                const questSuggestScope = isSpecial
                  ? 'special'
                  : isHaunted
                    ? 'haunted'
                    : isPokemon
                      ? 'pokemon'
                      : isFishingFarm
                        ? 'fishing-farm'
                        : 'normal';

                return (
                  <div
                    key={q.id}
                    className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                      isHoliday || (isSpecial && !isSurprise)
                        ? 'border-amber-400/90 bg-gradient-to-br from-amber-50/95 via-rose-50/92 to-orange-50/95 dark:from-amber-50/90 dark:via-rose-50/88 dark:to-orange-50/90 tbgm-permanent-black ring-1 ring-amber-300/70 shadow-sm'
                        : isSurprise
                          ? 'border-indigo-400/90 bg-gradient-to-br from-sky-50/95 via-indigo-50/92 to-purple-100/92 dark:from-sky-50/90 dark:via-indigo-50/88 dark:to-purple-100/90 tbgm-permanent-black ring-1 ring-purple-300/70 shadow-sm'
                          : isHaunted
                            ? 'border-purple-400/80 bg-gradient-to-br from-purple-50/95 via-rose-50/92 to-slate-100/95 dark:from-purple-50/90 dark:via-rose-50/88 dark:to-slate-100/90 tbgm-permanent-black ring-1 ring-purple-400/50 shadow-sm'
                            : isPokemon
                              ? 'border-sky-400/85 bg-gradient-to-br from-sky-50/95 via-amber-50/90 to-indigo-50/95 dark:from-sky-50/90 dark:via-amber-50/88 dark:to-indigo-50/90 tbgm-permanent-black ring-1 ring-sky-300/60 shadow-sm'
                              : isFishingFarm
                                ? 'border-emerald-400/85 bg-gradient-to-br from-emerald-50/95 via-teal-50/90 to-cyan-50/95 dark:from-emerald-50/90 dark:via-teal-50/88 dark:to-cyan-50/90 tbgm-permanent-black ring-1 ring-emerald-300/60 shadow-sm'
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
                              isSurprise
                                ? 'bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500'
                                : 'bg-gradient-to-r from-amber-500 to-rose-500'
                            }`}
                          >
                            {isSurprise ? '🪄 Sự Kiện Bất Ngờ · Hiếm' : '🎊 Lễ Hội · Quà Đặc Biệt'}
                          </span>
                          {q.specialEventName && (
                            <span className="text-[10px] font-bold text-indigo-900/80 truncate">
                              {q.specialEventName}
                            </span>
                          )}
                        </div>
                      )}
                      {isHaunted && (
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white shadow-xs bg-gradient-to-r from-purple-700 via-rose-700 to-slate-900">
                            👻 Quỷ Ám · Kinh Dị
                          </span>
                        </div>
                      )}
                      {isPokemon && (
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white shadow-xs bg-gradient-to-r from-amber-500 via-sky-500 to-indigo-600">
                            ⚡ Thế Giới Pokemon
                          </span>
                        </div>
                      )}
                      {isFishingFarm && (
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold text-white shadow-xs bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600">
                            🎣🌾 Câu Cá &amp; Nông Trại
                          </span>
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
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300">
                          <span>⚡ +350~400 EXP</span>
                        </span>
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
                            onClick={() => suggestNewDailyQuest(q.id, questSuggestScope)}
                            className="px-2.5 py-1.5 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 hover:border-rose-400 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                            title={
                              isSpecial
                                ? 'Đổi sang một nhiệm vụ lễ hội hoặc sự kiện khác'
                                : isHaunted
                                  ? 'Random một nhiệm vụ Quỷ Ám khác'
                                  : isPokemon
                                    ? 'Random một nhiệm vụ Pokemon khác'
                                    : isFishingFarm
                                      ? 'Random một nhiệm vụ Câu Cá & Farm khác'
                                      : 'Random một nhiệm vụ thường khác từ cơ sở dữ liệu'
                            }
                          >
                            <RefreshCw className="w-3 h-3 text-[var(--tbgm-primary)]" />
                            <span>
                              {isSpecial
                                ? 'Đổi sự kiện khác'
                                : isHaunted || isPokemon || isFishingFarm
                                  ? 'Đổi nhiệm vụ khác'
                                  : 'Gợi ý nhiệm vụ mới'}
                            </span>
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
          );
        })()}
      </section>



      {/* ALL LOCATIONS GROUPED BY DISTRICT (MEMOIZED SO 5S QUEST UPDATES NEVER RE-DIFF 100+ CARDS) */}
      <EntertainmentDistrictsSection
        groupedByDistrict={groupedByDistrict}
        dailyHubTodayKey={dailyHubTodayKey}
        dailyCountsSnapshot={dailyCountsSnapshot}
        tarotUsedToday={
          entertainment.tarotDate === dailyHubTodayKey
            ? entertainment.tarotDrawsToday?.length || 0
            : 0
        }
        quizUsedToday={
          entertainment.quizDate === dailyHubTodayKey
            ? entertainment.quizPlaysToday || 0
            : 0
        }
        quizDailyLimit={entertainment.quizDailyLimit || 8}
        quizAutoResetMidnight={entertainment.quizAutoResetMidnight ?? true}
        casinoPlaysToday={
          entertainment.casinoDate === dailyHubTodayKey
            ? entertainment.casinoPlaysToday || 0
            : 0
        }
        onSelectLocation={setActiveEntertainmentLocation}
        onOpenCoinGrindZone={(zone) => {
          setCoinGrindInitialZone(zone);
          setActiveEntertainmentLocation('trung-tam-cay-xu');
        }}
      />

      {/* MONTHLY CHECK-IN MODAL */}
      {showCheckIn && (
        <SubViewErrorBoundary onBack={() => setShowCheckIn(false)}>
          <Suspense fallback={<ModalSuspenseFallback label="Đang mở lịch Điểm Danh..." />}>
            <MonthlyCheckInModal open={showCheckIn} onClose={() => setShowCheckIn(false)} />
          </Suspense>
        </SubViewErrorBoundary>
      )}

      {/* INVENTORY & BADGES MODAL (LAZY-LOADED) */}
      {showBag && (
        <SubViewErrorBoundary onBack={() => setShowBag(false)}>
          <Suspense fallback={<ModalSuspenseFallback label="Đang mở Túi Đồ..." />}>
            <EntertainmentBagModal
              open={showBag}
              onClose={() => setShowBag(false)}
              unopenedGiftBoxCount={unopenedGiftBoxCount}
              onOpenGiftBox={(boxId) => setBagGiftBoxId(boxId)}
            />
          </Suspense>
        </SubViewErrorBoundary>
      )}

      {bagGiftBoxId !== null && (
        <SubViewErrorBoundary onBack={() => setBagGiftBoxId(null)}>
          <Suspense fallback={<ModalSuspenseFallback label="Đang mở Hộp Quà..." />}>
            <GiftBoxModal
              open={bagGiftBoxId !== null}
              onClose={() => setBagGiftBoxId(null)}
              initialBoxId={bagGiftBoxId}
            />
          </Suspense>
        </SubViewErrorBoundary>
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

      {showLevelRoadmap && (
        <Suspense fallback={null}>
          <LevelRoadmapModal open={showLevelRoadmap} onClose={() => setShowLevelRoadmap(false)} />
        </Suspense>
      )}

      {showDirectoryModal && (
        <Suspense fallback={null}>
          <EntertainmentSearchDirectoryModal onClose={() => setShowDirectoryModal(false)} />
        </Suspense>
      )}
    </div>
  );
};
