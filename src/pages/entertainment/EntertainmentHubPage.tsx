import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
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
  getDaysInMonth,
  getLocalDateKey,
  getMidnightCountdownLabel,
  GGAI_SWEET_WORLD_DISTRICT,
  HAUNTED_STREET_DISTRICT,
  isSpecialEventQuest,
  LOVE_DREAM_SYSTEM_DISTRICT,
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
import { getExpProgressInfo, MAX_ENTERTAINMENT_LEVEL } from '../../utils/levelSystem';
import hauntedCircusStageImg from '../../assets/images/haunted_circus_stage_1795933752478.jpg';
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

const MonthlyCheckInModal = lazy(() =>
  import('./MonthlyCheckInModal').then((m) => ({ default: m.MonthlyCheckInModal }))
);
const ShopsView = lazy(() =>
  import('./ShopsView').then((m) => ({ default: m.ShopsView }))
);
const PokemonWorldHubView = lazy(() =>
  import('./PokemonWorldHubView').then((m) => ({ default: m.PokemonWorldHubView }))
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
const BoardGameCafeView = lazy(() =>
  import('./BoardGameCafeView').then((m) => ({ default: m.BoardGameCafeView }))
);
const LevelRoadmapModal = lazy(() =>
  import('./LevelRoadmapModal').then((m) => ({ default: m.LevelRoadmapModal }))
);
const GiftBoxModal = lazy(() =>
  import('./GiftBoxModal').then((m) => ({ default: m.GiftBoxModal }))
);
const EntertainmentBagModal = lazy(() =>
  import('./EntertainmentBagModal').then((m) => ({ default: m.EntertainmentBagModal }))
);
const KonpeitoVaultPanel = lazy(() =>
  import('../../components/KonpeitoVaultPanel').then((m) => ({ default: m.KonpeitoVaultPanel }))
);
const EntertainmentSearchDirectoryModal = lazy(() =>
  import('./EntertainmentSearchDirectoryModal').then((m) => ({ default: m.EntertainmentSearchDirectoryModal }))
);
const RainbowMushroomForestView = lazy(() =>
  import('./RainbowMushroomForestView').then((m) => ({ default: m.RainbowMushroomForestView }))
);
const RainbowCandyEmpireView = lazy(() =>
  import('./RainbowCandyEmpireView').then((m) => ({ default: m.RainbowCandyEmpireView }))
);
const AikatsuWorldView = lazy(() =>
  import('./AikatsuWorldView').then((m) => ({ default: m.AikatsuWorldView }))
);
const GgaiSweetWorldView = lazy(() =>
  import('./GgaiSweetWorldView').then((m) => ({ default: m.GgaiSweetWorldView }))
);
const ScarletKingdomView = lazy(() =>
  import('./ScarletKingdomView').then((m) => ({ default: m.ScarletKingdomView }))
);
const BakingRecipeBookView = lazy(() =>
  import('./BakingRecipeBookView').then((m) => ({ default: m.BakingRecipeBookView }))
);
const StarlightKingdomView = lazy(() =>
  import('./StarlightKingdomView').then((m) => ({ default: m.StarlightKingdomView }))
);

const SubViewFallback: React.FC = () => (
  <div className="py-6">
    <MagicOvenLoader
      variant="compact"
      message="Đang hâm nóng không gian giải trí..."
    />
  </div>
);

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
  variant?: 'normal' | 'special';
}> = React.memo(({ resetVersion, paused = false, onSpawn, variant = 'normal' }) => {
  const [secLeft, setSecLeft] = useState(AUTO_QUEST_SPAWN_INTERVAL_SEC);

  useEffect(() => {
    setSecLeft(AUTO_QUEST_SPAWN_INTERVAL_SEC);
    if (paused) return;
    let current = AUTO_QUEST_SPAWN_INTERVAL_SEC;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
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

  const isSpecial = variant === 'special';

  return (
    <button
      type="button"
      onClick={() => {
        setSecLeft(AUTO_QUEST_SPAWN_INTERVAL_SEC);
        onSpawn();
      }}
      title={
        isSpecial
          ? 'Tự động làm mới nhiệm vụ lễ hội / sự kiện mỗi 5 giây (nhấn để làm mới ngay)'
          : 'Tự động làm mới nhiệm vụ mỗi 5 giây (nhấn để làm mới ngay)'
      }
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer transition-colors shadow-2xs ${
        isSpecial
          ? 'bg-amber-50/95 dark:bg-amber-950/50 border-amber-300/90 dark:border-amber-700/80 hover:border-amber-500'
          : 'bg-pink-50/95 dark:bg-pink-950/50 border-pink-300/90 dark:border-pink-700/80 hover:border-rose-400'
      }`}
    >
      <RefreshCw
        className={`w-3.5 h-3.5 shrink-0 animate-spin ${
          isSpecial ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--tbgm-primary)]'
        }`}
        style={{ animationDuration: '5s' }}
      />
      <span>
        Làm mới nhiệm vụ sau{' '}
        <strong
          className={`font-mono-num ${
            isSpecial ? 'text-amber-700 dark:text-amber-300' : 'text-[var(--tbgm-primary)]'
          }`}
        >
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
}

const SWEET_DIARY_OUTER_DEFAULT_URL =
  '/assets/backgrounds/diary-outer-sweet-spot-hd.webp';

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
  }) => {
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
                  <span>THƯ MỤC TÍNH NĂNG RIÊNG · CHỈ MÌNH CHỦ TIỆM THẤY</span>
                </span>
              )}
              {isRainbowMushroomFolder && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/90 border border-red-400/70 text-[11px] font-extrabold tbgm-permanent-white text-white shadow-sm">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>GÓC NHỎ RIÊNG CỦA YUUMI · 24 TÍNH NĂNG ĐỘC QUYỀN</span>
                </span>
              )}
            </div>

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
              {locations.map((loc) => {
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
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => onSelectLocation(loc.id)}
                      className="tbgm-sweet-dust-card tbgm-sweet-diary-card rounded-3xl p-5 sm:p-6 text-left hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-5 border-2 border-purple-300/90 shadow-md"
                      style={sweetDiaryOuterStyle}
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
                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                            <span>⚡ +350~400 EXP</span>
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
                    onClick={() => onSelectLocation(loc.id)}
                    style={
                      isCircusCard
                        ? {
                            backgroundImage: `linear-gradient(rgba(12, 4, 8, 0.52), rgba(14, 4, 8, 0.72)), url("${hauntedCircusStageImg}")`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : isGgaiSweetWorldCard
                          ? {
                              background:
                                'linear-gradient(135deg, #FFE6F2 0%, #FFF7EC 38%, #E6F4FE 72%, #F3E8FF 100%)',
                            }
                          : undefined
                    }
                    className={`tbgm-perf-grid-card rounded-3xl p-5 text-left hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col justify-between gap-3 ${
                      isHalloweenCard
                        ? 'tbgm-halloween-overlay-bg border-2 border-orange-400/80 tbgm-img-text-black text-black shadow-lg'
                        : isHorrorCard
                          ? 'tbgm-horror-outer-card-bg border-2 border-slate-400/60 tbgm-permanent-white text-white shadow-lg'
                          : isScarletCard
                            ? 'tbgm-scarlet-outer-card-bg border-2 border-rose-500/75 tbgm-permanent-white text-white shadow-xl'
                            : isCircusCard
                              ? 'border-2 border-amber-400/65 tbgm-permanent-white text-white shadow-lg'
                              : isGgaiSweetWorldCard
                                ? 'border-2 border-pink-300/90 tbgm-permanent-black text-black shadow-md'
                                : isRainbowCandyEmpireCard
                                  ? 'tbgm-rainbow-empire-card border-2 border-pink-300/85 text-black shadow-md'
                                  : isLoveDreamCard
                                    ? 'tbgm-love-dream-card border-2 border-purple-300/85 text-black shadow-md'
                                    : isRainbowMushroomCard
                                      ? 'tbgm-rainbow-mushroom-single-card border-2 border-red-500/75 tbgm-permanent-white text-white shadow-xl'
                                      : `bakery-card ${isCandyLand ? 'tbgm-sweet-dust-card' : ''}`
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
                            isHalloweenCard
                              ? 'text-black'
                              : isWhiteTextDarkCard
                                ? 'text-white'
                                : 'tbgm-permanent-black'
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
                              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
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
                                  isWhiteTextDarkCard
                                    ? 'text-white'
                                    : isHalloweenCard
                                      ? 'text-amber-900'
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
                          isWhiteTextDarkCard
                            ? 'text-white'
                            : isHalloweenCard || isLoveDreamCard
                              ? 'text-black'
                              : ''
                        }`}
                      >
                        {loc.name}
                      </h3>
                      <p
                        className={`text-xs mt-1 leading-relaxed ${
                          isHalloweenCard || isLoveDreamCard
                            ? 'text-black font-semibold'
                            : isWhiteTextDarkCard
                              ? 'text-white/95'
                              : 'text-[var(--tbgm-muted)]'
                        }`}
                      >
                        {loc.tagline}
                      </p>
                    </div>

                    <div
                      className={`relative z-10 pt-2.5 border-t text-[11px] font-semibold flex items-center justify-between gap-2 flex-wrap ${
                        isHalloweenCard || isRainbowCandyEmpireCard || isLoveDreamCard
                          ? 'border-slate-900/25 text-black'
                          : isRainbowMushroomCard
                            ? 'border-red-300/40 text-white'
                            : isDarkGothicCard
                              ? 'border-white/30 text-white'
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
                        if (loc.mode === 'tarot') {
                          return (
                            <span className="inline-flex items-center gap-1 font-mono-num font-bold text-[var(--tbgm-primary)] shrink-0">
                              <Clock3 className="w-3 h-3" />
                              Reset 00:00 · {tarotUsedToday}/3
                            </span>
                          );
                        }
                        if (loc.mode === 'quiz' && quizAutoResetMidnight) {
                          return (
                            <span className="inline-flex items-center gap-1 font-mono-num font-bold text-[var(--tbgm-primary)] shrink-0">
                              <Clock3 className="w-3 h-3" />
                              Reset 00:00 · {quizUsedToday}/{quizDailyLimit}
                            </span>
                          );
                        }
                        if (loc.mode === 'casino') {
                          return (
                            <span className="inline-flex items-center gap-1 font-mono-num font-bold text-[var(--tbgm-primary)] shrink-0">
                              <Clock3 className="w-3 h-3" />
                              Reset 00:00 · {casinoPlaysToday}/15
                            </span>
                          );
                        }
                        if (isDailyResetLocation(loc.id)) {
                          const used = dailyCountsSnapshot[loc.id] || 0;
                          const limit = getDailyLocationLimit(loc.id);
                          return (
                            <span
                              className={`inline-flex items-center gap-1 font-mono-num font-bold shrink-0 ${
                                isDarkGothicCard ? 'text-amber-200' : 'text-[var(--tbgm-primary)]'
                              }`}
                            >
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
    checkHourlySpecialQuestSpawn,
    markDailyQuestsSeen,
    setLuckyGiftModalOpen,
    hasUnclaimedDailyLuckyGift,
    toggleSparkleMagic,
    castSparkleMagicBurst,
  } = useBakery();

  const normalDailyQuests = useMemo(
    () => entertainment.dailyQuests.filter((q) => !isSpecialEventQuest(q)),
    [entertainment.dailyQuests]
  );

  const specialDailyQuests = useMemo(
    () => entertainment.dailyQuests.filter((q) => isSpecialEventQuest(q)),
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

  const claimableNormalQuestCount = useMemo(
    () => normalDailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length,
    [normalDailyQuests]
  );

  const claimableSpecialQuestCount = useMemo(
    () => specialDailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length,
    [specialDailyQuests]
  );

  const newDailyQuestCount = newNormalQuestCount + newSpecialQuestCount;

  const [questTab, setQuestTab] = useState<'normal' | 'special'>('normal');
  const [manualQuestResetTick, setManualQuestResetTick] = useState(0);
  const [manualSpecialQuestResetTick, setManualSpecialQuestResetTick] = useState(0);

  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showShops, setShowShops] = useState(false);
  const [shopsInitialTab, setShopsInitialTab] = useState<ShopCategoryId>('shop-item');
  const [showBag, setShowBag] = useState(false);
  const [bagGiftBoxId, setBagGiftBoxId] = useState<string | null>(null);
  const [showLevelRoadmap, setShowLevelRoadmap] = useState(false);
  const [showDirectoryModal, setShowDirectoryModal] = useState(false);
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
  const [dailyHubTodayKey, setDailyHubTodayKey] = useState<string>(() => getLocalDateKey(new Date()));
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
      SWEET_DIARY_DISTRICT,
    ];
    const groups = new Map<string, typeof ENTERTAINMENT_LOCATIONS>();
    DISTRICT_ORDER.forEach((d) => groups.set(d, []));
    ENTERTAINMENT_LOCATIONS.forEach((loc) => {
      if (!isAdmin && (loc.id === 'nhat-ky-chu-tiem' || loc.id === 'rung-nam-pha-le')) return;
      const arr = groups.get(loc.district) || [];
      arr.push(loc);
      groups.set(loc.district, arr);
    });
    return Array.from(groups.entries()).filter(([, list]) => list.length > 0);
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
    const isPokemonPortalRoute =
      activeEntertainmentLocation === 'pokemon-world' ||
      activeEntertainmentLocation === 'bach-khoa-pokemon' ||
      activeEntertainmentLocation === 'kho-pokeball-pokemon' ||
      activeEntertainmentLocation === 'so-tay-pokemon' ||
      activeEntertainmentLocation === 'dao-pokemon' ||
      activeEntertainmentLocation.startsWith('hoang-da-');

    if (isPokemonPortalRoute) {
      return (
        <Suspense fallback={<SubViewFallback />}>
          <PokemonWorldHubView
            initialLocationId={activeEntertainmentLocation}
            onBack={() => setActiveEntertainmentLocation(null)}
          />
        </Suspense>
      );
    }

    const loc = ENTERTAINMENT_LOCATIONS.find((l) => l.id === activeEntertainmentLocation);
    if (loc && (isAdmin || (loc.id !== 'nhat-ky-chu-tiem' && loc.id !== 'rung-nam-pha-le'))) {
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
                Thế giới phép thuật giải trí với 345 địa điểm &amp; hoạt động ngọt ngào đa sắc màu. Tách biệt hoàn toàn với hệ thống quản lý Chatbot.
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
              onClick={() => setShowDirectoryModal(true)}
              className="h-11 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-bold bakery-btn-secondary inline-flex items-center justify-center gap-1.5 cursor-pointer min-w-0 whitespace-nowrap shadow-sm"
              title="Tra cứu tổng hợp 345 địa điểm, tính năng & ý tưởng giải trí"
            >
              <span>🧭 Tra Cứu 345 Tính Năng</span>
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
          <strong>⚠️ Quy định chung:</strong> Tất cả 345 địa điểm, tính năng và hoạt động trong Góc Giải Trí đều dùng để cày cấp độ (<strong>+350 ~ +400 EXP / lượt</strong>), cày tiền ảo (Dream, Candy, Star), hoàn thành nhiệm vụ, nhận phần thưởng và phát triển bộ sưu tập (Pokemon, Linh Thú, Nội Thất, Phụ Kiện).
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

        {/* 2-TAB SWITCHER (LƯỚT NGANG): KHO NHIỆM VỤ THƯỜNG vs NHIỆM VỤ ĐẶC BIỆT */}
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
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className={questTab === 'normal' ? 'inline-flex items-center gap-2 flex-wrap' : 'hidden'}>
              <NextQuestCountdownBadge
                resetVersion={manualQuestResetTick}
                paused={false}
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
                paused={false}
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
          </div>
        </div>

        {questTab === 'special' && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-50/95 via-rose-50/90 to-purple-50/95 border border-amber-300/80 text-xs tbgm-permanent-black font-medium flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>✨ Kho Lễ Hội &amp; Sự Kiện Riêng Biệt:</strong> Toàn bộ nhiệm vụ Ngày Lễ, Lễ Hội Mùa (Valentine 14/2, Hoa Đăng, Giáng Sinh Noel, Ánh Sáng Linh Thú...) và Sự Kiện Bất Ngờ đều tập trung tại đây kèm quà thưởng cao &amp; vật phẩm giới hạn.
            </span>
          </div>
        )}

        {(questTab === 'special' ? specialDailyQuests : normalDailyQuests).length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-[var(--tbgm-border)] bg-white/60 dark:bg-black/20 text-center space-y-2.5">
            <div className="text-sm font-bold text-[var(--tbgm-text)]">
              {questTab === 'special'
                ? 'Hiện chưa có nhiệm vụ Lễ Hội / Sự Kiện nào trong danh sách'
                : 'Hiện chưa có nhiệm vụ thường nào trong danh sách'}
            </div>
            <button
              type="button"
              onClick={() =>
                questTab === 'special'
                  ? checkHourlySpecialQuestSpawn({ forceSpawn: true })
                  : spawnRandomDailyQuest()
              }
              className="px-4 py-2 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
            >
              {questTab === 'special' ? '🎊 Gọi Nhiệm Vụ Lễ Hội Ngay' : '✨ Tạo Nhiệm Vụ Thường'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(questTab === 'special' ? specialDailyQuests : normalDailyQuests).map((q) => {
              const done = q.progress >= q.target;
              const isHoliday = q.questCategory === 'holiday';
              const isSurprise = q.questCategory === 'surprise';
              const isSpecial = isSpecialEventQuest(q);
              const dreamDrops = q.rewardDreamDrops;
              const dreamTotal = dreamDrops ? sumDreamDrops(dreamDrops) : q.rewardCoins;
              const candyTotal = q.rewardCandyCount ?? (isSpecial ? 420 : 175);
              const starTotal = q.rewardStarCount ?? (isSpecial ? 420 : 175);
              return (
                <div
                  key={q.id}
                  className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2.5 ${
                    isHoliday || (isSpecial && !isSurprise)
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
                          onClick={() =>
                            suggestNewDailyQuest(q.id, isSpecial ? 'special' : 'normal')
                          }
                          className="px-2.5 py-1.5 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 hover:border-rose-400 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                          title={
                            isSpecial
                              ? 'Đổi sang một nhiệm vụ lễ hội hoặc sự kiện khác'
                              : 'Random một nhiệm vụ thường khác từ cơ sở dữ liệu'
                          }
                        >
                          <RefreshCw className="w-3 h-3 text-[var(--tbgm-primary)]" />
                          <span>{isSpecial ? 'Đổi sự kiện khác' : 'Gợi ý nhiệm vụ mới'}</span>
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
        )}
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
      />

      {/* MONTHLY CHECK-IN MODAL */}
      {showCheckIn && (
        <Suspense fallback={null}>
          <MonthlyCheckInModal open={showCheckIn} onClose={() => setShowCheckIn(false)} />
        </Suspense>
      )}

      {/* INVENTORY & BADGES MODAL (LAZY-LOADED) */}
      {showBag && (
        <Suspense fallback={null}>
          <EntertainmentBagModal
            open={showBag}
            onClose={() => setShowBag(false)}
            unopenedGiftBoxCount={unopenedGiftBoxCount}
            onOpenGiftBox={(boxId) => setBagGiftBoxId(boxId)}
          />
        </Suspense>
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
