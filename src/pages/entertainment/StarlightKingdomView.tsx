import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Dices,
  Gift,
  Infinity as InfinityIcon,
  Lock,
  Play,
  Search,
  ShoppingBag,
  Sparkles,
  Trophy,
  Unlock,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { LOCAL_MODULES_SYNCED_EVENT } from '../../utils/appSync';
import { bakeryAudio } from '../../utils/helpers';
import {
  CURRENCIES_BY_ID,
  DIVISIONS_BY_ID,
  getPlayerRankByExp,
  getShopLevelByExp,
  STARLIGHT_456_MINIGAMES,
  STARLIGHT_65_ACHIEVEMENTS,
  STARLIGHT_CURRENCIES,
  STARLIGHT_DIVISIONS,
  type StarlightDivisionId,
  type StarlightMinigameDef,
} from '../../data/starlightKingdomData';
import {
  getAchievementProgressValue,
  getDivisionPlayCounts,
  isMinigameUnlocked,
  readStarlightState,
  STARLIGHT_UPDATE_EVENT,
  unlockMinigameEarly,
  type MinigameCompletionSummary,
  type StarlightKingdomState,
} from '../../utils/starlightKingdomStore';
import { StarlightKingdomGameModal } from '../../components/StarlightKingdomGameModal';

function lazyPanelWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await importer();
      } catch {
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
        }
      }
    }
    const Fallback: React.FC = () => (
      <div className="rounded-3xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
        <div className="text-3xl">🧁</div>
        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
          Khu vực này vừa mất kết nối khi tải. Bấm nút bên dưới để tải lại nhé!
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer"
        >
          Tải lại ngay
        </button>
      </div>
    );
    return { default: Fallback as unknown as T };
  });
}

class PanelErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onReset: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-3xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <div className="text-3xl">🌟</div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Không thể hiển thị khu vực này do kết nối chập chờn.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onReset();
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer"
          >
            Quay lại danh sách 456 Minigame
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const StarlightShopPanel = lazyPanelWithRetry(() => import('./StarlightShopPanel'));
const StarlightQuestsPanel = lazyPanelWithRetry(() =>
  import('./StarlightProgressionPanels').then((m) => ({ default: m.StarlightQuestsPanel }))
);
const StarlightBoxesInventoryPanel = lazyPanelWithRetry(() =>
  import('./StarlightProgressionPanels').then((m) => ({ default: m.StarlightBoxesInventoryPanel }))
);
const StarlightLeaderboardPanel = lazyPanelWithRetry(() =>
  import('./StarlightProgressionPanels').then((m) => ({ default: m.StarlightLeaderboardPanel }))
);
const StarlightAchievementsProfilePanel = lazyPanelWithRetry(() =>
  import('./StarlightProgressionPanels').then((m) => ({
    default: m.StarlightAchievementsProfilePanel,
  }))
);
const StarlightLogbookPanel = lazyPanelWithRetry(() =>
  import('./StarlightProgressionPanels').then((m) => ({
    default: m.StarlightLogbookPanel,
  }))
);

type MainTab =
  | 'games'
  | 'logbook'
  | 'quests'
  | 'shop'
  | 'boxes'
  | 'leaderboard'
  | 'profile';

const GAMES_PAGE_SIZE = 24;

interface StarlightKingdomViewProps {
  onBack: () => void;
}

const PanelLoader: React.FC = () => (
  <div className="py-12 text-center text-xs font-semibold text-slate-500">
    Đang mở khu vực Starlight Kingdom...
  </div>
);

export const StarlightKingdomView: React.FC<StarlightKingdomViewProps> = ({ onBack }) => {
  const { settings, updateEntertainment, pushToast } = useBakery();
  const [state, setState] = useState<StarlightKingdomState>(() => readStarlightState());
  const [activeTab, setActiveTab] = useState<MainTab>('games');
  const [activeDivision, setActiveDivision] = useState<StarlightDivisionId | 'all'>('cooking');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'unlocked' | 'unplayed' | 'locked' | 'sss'
  >('all');
  const [page, setPage] = useState(1);
  const [playingGame, setPlayingGame] = useState<StarlightMinigameDef | null>(null);

  const playerName = settings.profile?.displayName || 'Chủ Tiệm Starlight';

  useEffect(() => {
    const syncState = () => setState(readStarlightState());
    window.addEventListener(STARLIGHT_UPDATE_EVENT, syncState);
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, syncState);
    return () => {
      window.removeEventListener(STARLIGHT_UPDATE_EVENT, syncState);
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, syncState);
    };
  }, []);

  const handleNotify = useCallback(
    (msg: string, tone: 'ok' | 'err' = 'ok') => {
      if (tone === 'ok') bakeryAudio.playChime(860);
      pushToast(msg, tone === 'ok' ? 'sparkle' : 'info');
    },
    [pushToast]
  );

  const handleGameCompleted = useCallback(
    (summary: MinigameCompletionSummary, game: StarlightMinigameDef) => {
      setState(readStarlightState());
      const bakeryCoins = Math.max(80, Math.round((summary.currenciesEarned.gold || 120) * 0.4));
      const bakeryExp = Math.max(50, Math.round(summary.expEarned * 0.5));
      updateEntertainment((prev) => {
        const nextDream = { ...(prev.dreamBalances || {}) };
        nextDream.A = (nextDream.A || 0) + bakeryCoins;
        return {
          ...prev,
          coins: (prev.coins || 0) + bakeryCoins,
          exp: (prev.exp || 0) + bakeryExp,
          dreamBalances: nextDream,
        };
      });
      pushToast(
        `Starlight #${game.codeStr} ${game.nameVi} đạt hạng ${summary.grade} (${summary.totalScore}/1000) · +${bakeryCoins} Xu Giấc Mơ!`,
        'sparkle'
      );
    },
    [pushToast, updateEntertainment]
  );

  const currentRank = useMemo(() => getPlayerRankByExp(state.totalExp), [state.totalExp]);
  const shopLevel = useMemo(() => getShopLevelByExp(state.shopExp), [state.shopExp]);
  const divPlayCounts = useMemo(() => getDivisionPlayCounts(state), [state]);

  const claimableQuestsCount = useMemo(
    () => state.quests.filter((q) => q.status === 'CLAIMABLE').length,
    [state.quests]
  );

  const totalUnopenedBoxes = useMemo(
    () => Object.values(state.boxes).reduce((acc, v) => acc + v, 0),
    [state.boxes]
  );

  const claimableAchCount = useMemo(
    () =>
      STARLIGHT_65_ACHIEVEMENTS.filter(
        (a) =>
          !state.claimedAchievementIds.includes(a.id) &&
          getAchievementProgressValue(state, a.metric) >= a.target
      ).length,
    [state]
  );

  const { uniquePlayedCount, unlockedCount, lockedCount } = useMemo(() => {
    let played = 0;
    let unlocked = 0;
    for (const g of STARLIGHT_456_MINIGAMES) {
      if (isMinigameUnlocked(state, g, divPlayCounts)) unlocked += 1;
      if ((state.gameRecords[g.id]?.plays || 0) > 0) played += 1;
    }
    return {
      uniquePlayedCount: played,
      unlockedCount: unlocked,
      lockedCount: STARLIGHT_456_MINIGAMES.length - unlocked,
    };
  }, [divPlayCounts, state]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STARLIGHT_456_MINIGAMES.filter((g) => {
      if (activeDivision !== 'all' && g.division !== activeDivision) return false;
      const unlocked = isMinigameUnlocked(state, g, divPlayCounts);
      const rec = state.gameRecords[g.id];
      if (statusFilter === 'unlocked' && !unlocked) return false;
      if (statusFilter === 'locked' && unlocked) return false;
      if (statusFilter === 'unplayed' && (!unlocked || (rec && rec.plays > 0))) return false;
      if (statusFilter === 'sss' && (!rec || rec.sssCount <= 0)) return false;
      if (
        q &&
        !g.nameVi.toLowerCase().includes(q) &&
        !g.nameEn.toLowerCase().includes(q) &&
        !g.codeStr.includes(q) &&
        !g.tagline.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeDivision, divPlayCounts, searchQuery, state, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredGames.length / GAMES_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedGames = useMemo(() => {
    const start = (safePage - 1) * GAMES_PAGE_SIZE;
    return filteredGames.slice(start, start + GAMES_PAGE_SIZE);
  }, [filteredGames, safePage]);

  const trackedQuests = useMemo(
    () =>
      state.trackedQuestIds
        .map((id) => state.quests.find((q) => q.id === id))
        .filter((q): q is NonNullable<typeof q> => Boolean(q && q.status !== 'CLAIMED'))
        .slice(0, 3),
    [state.quests, state.trackedQuestIds]
  );

  const launchRandomGame = () => {
    const unlockedFiltered = filteredGames.filter((g) =>
      isMinigameUnlocked(state, g, divPlayCounts)
    );
    const pool =
      unlockedFiltered.length > 0
        ? unlockedFiltered
        : STARLIGHT_456_MINIGAMES.filter((g) => isMinigameUnlocked(state, g, divPlayCounts));
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) setPlayingGame(picked);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-amber-300/60 dark:border-amber-700/60 bg-gradient-to-br from-slate-900 via-indigo-950 to-rose-950 text-white p-5 sm:p-7 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại Góc Giải Trí
            </button>
            <div className="text-xs font-bold tracking-wider uppercase text-amber-300">
              STARLIGHT KINGDOM · COOKING &amp; BAKING WORLD
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight">
              🌟 Vương Quốc Ẩm Thực Starlight
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
              456 minigame nấu ăn · làm bánh · pha chế · nhà hàng · đấu trường · sáng tạo · Sổ Nhật Ký Chưa Mở Khóa · 8 tiền tệ · 15 rương kho báu · nhiệm vụ vô hạn · siêu cửa hàng 23 khu &amp; BXH 10 hạng mục.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs space-y-0.5">
              <div className="font-bold text-amber-300">
                {currentRank.emoji} {currentRank.nameVi} (Hạng {currentRank.index}/12)
              </div>
              <div className="text-slate-200 tabular-nums">
                Mở khóa: <strong>{unlockedCount}/456</strong> · Đã chơi: <strong>{uniquePlayedCount}/456</strong> · Shop Lv.{shopLevel.level}
              </div>
            </div>
            <button
              type="button"
              onClick={launchRandomGame}
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 text-slate-950 font-extrabold text-xs shadow-lg hover:brightness-105 active:scale-95 transition-transform flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Dices className="w-4 h-4" />
              Chơi Ngẫu Nhiên
            </button>
          </div>
        </div>

        {/* 8 Currencies Compact Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-2 border-t border-white/15">
          {STARLIGHT_CURRENCIES.map((c) => (
            <div
              key={c.id}
              title={`${c.nameVi} (${c.nameEn}): ${c.description}`}
              className="rounded-xl bg-white/10 border border-white/10 px-2.5 py-2"
            >
              <div className="text-[11px] text-slate-300 truncate">
                {c.emoji} {c.shortLabel}
              </div>
              <div className="text-sm font-extrabold text-white tabular-nums mt-0.5">
                {(state.currencies[c.id] || 0).toLocaleString('vi-VN')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main System Tabs */}
      <nav className="flex flex-wrap gap-2" aria-label="Khu vực Starlight Kingdom">
        {[
          { id: 'games' as MainTab, icon: Sparkles, label: '456 Minigame (6 Khu)', badge: '' },
          {
            id: 'logbook' as MainTab,
            icon: BookOpen,
            label: 'Sổ Nhật Ký Chưa Mở',
            badge: lockedCount > 0 ? String(lockedCount) : '',
          },
          {
            id: 'quests' as MainTab,
            icon: InfinityIcon,
            label: 'Nhiệm Vụ Vô Hạn',
            badge: claimableQuestsCount > 0 ? String(claimableQuestsCount) : '',
          },
          { id: 'shop' as MainTab, icon: ShoppingBag, label: 'Siêu Cửa Hàng 23 Khu', badge: '' },
          {
            id: 'boxes' as MainTab,
            icon: Gift,
            label: '15 Rương & Kho Đồ',
            badge: totalUnopenedBoxes > 0 ? String(totalUnopenedBoxes) : '',
          },
          { id: 'leaderboard' as MainTab, icon: Trophy, label: 'BXH 10 Loại & Mùa Giải', badge: '' },
          {
            id: 'profile' as MainTab,
            icon: Award,
            label: '65 Thành Tựu & Hồ Sơ',
            badge: claimableAchCount > 0 ? String(claimableAchCount) : '',
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-900 border-slate-900 text-white dark:bg-amber-500 dark:border-amber-500 dark:text-slate-950 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-amber-400'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold tabular-nums">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* TAB: 456 MINIGAMES */}
      {activeTab === 'games' && (
        <div className="space-y-5">
          {/* Tracked Quests Compact Strip */}
          {trackedQuests.length > 0 && (
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-indigo-900 dark:text-indigo-200">
                <span className="font-bold">📌 Đang theo dõi:</span>
                {trackedQuests.map((q) => (
                  <span key={q.id} className="tabular-nums">
                    {q.title} (<strong>{q.progress}/{q.target}</strong>)
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('quests')}
                className="font-bold text-indigo-700 dark:text-indigo-300 hover:underline whitespace-nowrap cursor-pointer"
              >
                Mở bảng nhiệm vụ →
              </button>
            </div>
          )}

          {/* 6 Divisions Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveDivision('all');
                setPage(1);
              }}
              className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                activeDivision === 'all'
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-300'
              }`}
            >
              <div className="text-lg">🌟</div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mt-1">Tất cả 456</div>
              <div className="text-[11px] text-slate-500">6 Chuyên ngành</div>
            </button>

            {STARLIGHT_DIVISIONS.map((div) => {
              const active = activeDivision === div.id;
              return (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => {
                    setActiveDivision(div.id);
                    setPage(1);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-300'
                  }`}
                >
                  <div className="text-lg">{div.emoji}</div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 truncate">
                    {div.nameVi}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {div.partLabel} · {divPlayCounts[div.id]} ván
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search & Status Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm theo mã (#001–#456), tên tiếng Việt hoặc tiếng Anh..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all' as const, label: `Tất cả (${filteredGames.length})` },
                { id: 'unlocked' as const, label: 'Đã mở khóa' },
                { id: 'unplayed' as const, label: 'Chưa chơi' },
                { id: 'locked' as const, label: 'Chưa mở khóa' },
                { id: 'sss' as const, label: 'Đã đạt SSS' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(f.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer ${
                    statusFilter === f.id
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Minigame Cards Grid (Paginated 24/page for fast mobile rendering) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {pagedGames.map((game) => {
              const rec = state.gameRecords[game.id];
              const unlocked = isMinigameUnlocked(state, game, divPlayCounts);
              const div = DIVISIONS_BY_ID.get(game.division)!;
              const divPlayed = divPlayCounts[game.division] || 0;
              const curMeta = CURRENCIES_BY_ID.get(game.unlockCost.currency);
              return (
                <div
                  key={game.id}
                  className={`rounded-2xl border bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3 transition-colors ${
                    unlocked
                      ? 'border-slate-200 dark:border-slate-800 hover:border-amber-400'
                      : 'border-rose-200/80 dark:border-rose-900/50 bg-slate-50/70 dark:bg-slate-900/70'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">{game.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 truncate">
                            #{game.codeStr} · {game.nameEn}
                          </div>
                          <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                            {game.nameVi}
                          </h3>
                        </div>
                      </div>
                      {rec ? (
                        <span className="text-xs font-black text-fuchsia-600 dark:text-fuchsia-300 tabular-nums shrink-0">
                          {rec.bestGrade}
                        </span>
                      ) : !unlocked ? (
                        <Lock className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {game.tagline}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {!unlocked
                        ? `Mở mốc ${Math.min(divPlayed, game.requiredDivisionPlays)}/${game.requiredDivisionPlays} ván ${div.emoji}`
                        : rec
                        ? `Kỷ lục: ${rec.bestScore}/1000 · ${rec.plays} lượt`
                        : `Thưởng lần đầu ×1.5 · 🪙 ${game.baseGold}+`}
                    </div>
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => setPlayingGame(game)}
                        className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 active:scale-95 transition-transform cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Chơi Ngay
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            const res = unlockMinigameEarly(game.id);
                            setState(res.nextState);
                            handleNotify(res.message, res.ok ? 'ok' : 'err');
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <Unlock className="w-3 h-3" />
                          Mở ({curMeta?.emoji} {game.unlockCost.amount})
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('logbook')}
                          title="Xem trong Sổ Nhật Ký Chưa Mở"
                          className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs text-slate-500 tabular-nums">
                Trang <strong>{safePage}</strong> / {totalPages} · Hiển thị {pagedGames.length} / {filteredGames.length} minigame
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Trước
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                >
                  Sau <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* LAZY-LOADED FEATURE PANELS */}
      {activeTab !== 'games' && (
        <PanelErrorBoundary onReset={() => setActiveTab('games')}>
          <Suspense fallback={<PanelLoader />}>
            {activeTab === 'logbook' && (
              <StarlightLogbookPanel
                state={state}
                playerName={playerName}
                onStateChange={setState}
                onNotify={handleNotify}
                onPlayGame={(game) => setPlayingGame(game)}
              />
            )}
            {activeTab === 'quests' && (
              <StarlightQuestsPanel
                state={state}
                playerName={playerName}
                onStateChange={setState}
                onNotify={handleNotify}
              />
            )}
            {activeTab === 'shop' && (
              <StarlightShopPanel
                state={state}
                onStateChange={setState}
                onNotify={handleNotify}
              />
            )}
            {activeTab === 'boxes' && (
              <StarlightBoxesInventoryPanel
                state={state}
                playerName={playerName}
                onStateChange={setState}
                onNotify={handleNotify}
              />
            )}
            {activeTab === 'leaderboard' && (
              <StarlightLeaderboardPanel
                state={state}
                playerName={playerName}
                onStateChange={setState}
                onNotify={handleNotify}
              />
            )}
            {activeTab === 'profile' && (
              <StarlightAchievementsProfilePanel
                state={state}
                playerName={playerName}
                onStateChange={setState}
                onNotify={handleNotify}
              />
            )}
          </Suspense>
        </PanelErrorBoundary>
      )}

      {/* Interactive Minigame Modal */}
      {playingGame && (
        <StarlightKingdomGameModal
          game={playingGame}
          onClose={() => setPlayingGame(null)}
          onCompleted={handleGameCompleted}
        />
      )}
    </div>
  );
};

export default StarlightKingdomView;
