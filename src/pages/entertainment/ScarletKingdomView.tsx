import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bell,
  BookmarkCheck,
  BookOpen,
  Calendar,
  Check,
  Crown,
  Dices,
  Flame,
  Gift,
  Medal,
  Package,
  Pin,
  Play,
  Search,
  ShoppingBag,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { EntertainmentState } from '../../types';
import { getLocalDateKey } from '../../data/entertainmentData';
import { useBakery } from '../../context/BakeryContext';
import {
  MECHANIC_LABELS,
  SCARLET_120_MINIGAMES,
  SCARLET_12_ZONES,
  SCARLET_ACHIEVEMENTS,
  SCARLET_ALL_BADGES,
  SCARLET_GAMES_BY_ID,
  SCARLET_RANK_TIERS,
  SCARLET_SHOP_ITEMS,
  SCARLET_ZONES_BY_ID,
  type ScarletMechanicKind,
  type ScarletMinigameDef,
  type ScarletShopCategory,
  type ScarletZoneId,
} from '../../data/scarletKingdomZonesData';
import {
  buyOrEquipScarletShopItem,
  claimScarletAchievement,
  claimScarletDailyQuest,
  claimScarletWeeklyChallenge,
  ENERGY_REGEN_INTERVAL_MS,
  getAchievementMetricValue,
  getScarletExpForNextLevel,
  getScarletRankTier,
  isScarletKingdomSyncEvent,
  MAX_SCARLET_ENERGY,
  readScarletKingdomState,
  SCARLET_KINGDOM_EVENT,
  togglePinScarletBadge,
  type ScarletCompletionResult,
  type ScarletKingdomState,
} from '../../utils/scarletKingdomStore';
import { LOCAL_MODULES_SYNCED_EVENT } from '../../utils/appSync';
import { bakeryAudio } from '../../utils/helpers';
import { triggerCandyFireworksConfetti } from '../../utils/confetti';
import { ScarletKingdomGameModal } from '../../components/ScarletKingdomGameModal';
import { SCARLET_ITEMS_BY_ID } from '../../data/scarletEconomyData';
import {
  checkExpiringItemsNotification,
  getTotalInventoryStats,
  isScarletEconomySyncEvent,
  markAllEconomyNotificationsRead,
  readScarletEconomyState,
  SCARLET_ECONOMY_EVENT,
  type ScarletEconomyState,
} from '../../utils/scarletEconomyStore';

const ScarletEconomyPanels = lazy(() => import('./ScarletEconomyPanels'));

interface ScarletKingdomViewProps {
  onBack: () => void;
}

type ScarletTab =
  | 'zones'
  | 'eco-rewards'
  | 'eco-shop'
  | 'eco-inventory'
  | 'eco-collection'
  | 'quests'
  | 'badges'
  | 'ranking'
  | 'shop';
type LeaderboardPeriod = 'weekly' | 'monthly' | 'seasonal';

const THEME_SURFACES: Record<string, string> = {
  'sk-theme-obsidian': 'border-rose-400/50',
  'sk-theme-midnight-velvet': 'border-purple-400/55',
  'sk-theme-blood-cathedral': 'border-amber-400/55',
  'sk-theme-emerald-forest': 'border-emerald-400/50',
};

export const ScarletKingdomView: React.FC<ScarletKingdomViewProps> = React.memo(({ onBack }) => {
  const { updateEntertainment, pushToast } = useBakery();

  const [state, setState] = useState<ScarletKingdomState>(() => readScarletKingdomState());
  const [economy, setEconomy] = useState<ScarletEconomyState>(() => readScarletEconomyState());
  const [notifOpen, setNotifOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ScarletTab>('zones');
  const [selectedZoneId, setSelectedZoneId] = useState<ScarletZoneId | 'all'>('haunted-house');
  const [selectedMechanic, setSelectedMechanic] = useState<ScarletMechanicKind | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [shopCategory, setShopCategory] = useState<'all' | ScarletShopCategory>('all');
  const [leaderboardPeriod, setLeaderboardPeriod] = useState<LeaderboardPeriod>('weekly');
  const [activeGame, setActiveGame] = useState<ScarletMinigameDef | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    checkExpiringItemsNotification();
    const refresh = () => setState(readScarletKingdomState());
    const refreshEco = () => setEconomy(readScarletEconomyState());
    const onSync = (ev: Event) => {
      if (isScarletKingdomSyncEvent(ev)) refresh();
      if (isScarletEconomySyncEvent(ev)) refreshEco();
    };
    const onStorage = (ev: StorageEvent) => {
      if (!ev.key || ev.key.includes('tbgm_scarlet_kingdom')) refresh();
      if (!ev.key || ev.key.includes('tbgm_scarlet_economy')) refreshEco();
    };
    window.addEventListener(SCARLET_KINGDOM_EVENT, refresh);
    window.addEventListener(SCARLET_ECONOMY_EVENT, refreshEco);
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onSync);
    window.addEventListener('storage', onStorage);
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
      setState(readScarletKingdomState());
    }, 5000);
    return () => {
      window.removeEventListener(SCARLET_KINGDOM_EVENT, refresh);
      window.removeEventListener(SCARLET_ECONOMY_EVENT, refreshEco);
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onSync);
      window.removeEventListener('storage', onStorage);
      window.clearInterval(interval);
    };
  }, []);

  const grantBakeryReward = useCallback(
    (coinsGain: number, expGain: number) => {
      const todayKey = getLocalDateKey();
      updateEntertainment((prev: EntertainmentState) => {
        const nextDream = { ...(prev.dreamBalances || {}) };
        nextDream.A = (nextDream.A || 0) + coinsGain;
        const nextQuests = Array.isArray(prev.dailyQuests)
          ? prev.dailyQuests.map((q) => {
              if (q.locationId === 'scarlet-kingdom' && !q.claimed) {
                return {
                  ...q,
                  progress: Math.min(q.target, q.progress + 1),
                  isNew: false,
                };
              }
              return q;
            })
          : prev.dailyQuests;
        return {
          ...prev,
          coins: (prev.coins || 0) + coinsGain,
          exp: (prev.exp || 0) + expGain,
          dreamBalances: nextDream,
          dailyQuests: nextQuests,
          dailyQuestsDate: todayKey,
          activityStats: {
            ...(prev.activityStats || {}),
            'scarlet-kingdom': ((prev.activityStats || {})['scarlet-kingdom'] || 0) + 1,
          },
        };
      });
    },
    [updateEntertainment]
  );

  const handleGameCompleted = useCallback(
    (result: ScarletCompletionResult, game: ScarletMinigameDef) => {
      const bakeryCoins = Math.max(80, Math.round(result.coinsEarned * 0.45));
      const bakeryExp = Math.max(60, Math.round(result.expEarned * 0.6));
      grantBakeryReward(bakeryCoins, bakeryExp);
      pushToast(
        `Hoàn thành ${game.emoji} ${game.titleVi}: +${result.coinsEarned} Horror Coins & +${result.expEarned} EXP!`,
        'sparkle'
      );
    },
    [grantBakeryReward, pushToast]
  );

  const currentRank = useMemo(() => getScarletRankTier(state.rankScore), [state.rankScore]);
  const nextRank = useMemo(
    () => SCARLET_RANK_TIERS.find((t) => t.minScore > currentRank.minScore) || null,
    [currentRank]
  );
  const expNeeded = useMemo(() => getScarletExpForNextLevel(state.level), [state.level]);
  const expPct = Math.min(100, Math.round((state.exp / Math.max(1, expNeeded)) * 100));

  const totalEndingsUnlocked = useMemo(
    () => Object.values(state.endingsByGameId).reduce((acc, arr) => acc + arr.length, 0),
    [state.endingsByGameId]
  );

  const energyCountdownText = useMemo(() => {
    if (state.energy >= MAX_SCARLET_ENERGY) return 'Đầy 30/30';
    const elapsed = Math.max(0, nowMs - state.lastEnergyRegenAt);
    const remainingMs = Math.max(1000, ENERGY_REGEN_INTERVAL_MS - (elapsed % ENERGY_REGEN_INTERVAL_MS));
    const mins = Math.floor(remainingMs / 60000);
    const secs = Math.floor((remainingMs % 60000) / 1000);
    return `+1⚡ sau ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [nowMs, state.energy, state.lastEnergyRegenAt]);

  const equippedFrame = useMemo(
    () => SCARLET_SHOP_ITEMS.find((i) => i.id === state.equippedFrameId) || null,
    [state.equippedFrameId]
  );
  const equippedTitle = useMemo(
    () => SCARLET_SHOP_ITEMS.find((i) => i.id === state.equippedTitleId) || null,
    [state.equippedTitleId]
  );
  const equippedEffect = useMemo(
    () => SCARLET_SHOP_ITEMS.find((i) => i.id === state.equippedEffectId) || null,
    [state.equippedEffectId]
  );
  const ecoEquippedOutfit = economy.equippedSlots.outfit
    ? SCARLET_ITEMS_BY_ID.get(economy.equippedSlots.outfit) || null
    : null;
  const ecoEquippedAccessory = economy.equippedSlots.accessory
    ? SCARLET_ITEMS_BY_ID.get(economy.equippedSlots.accessory) || null
    : null;
  const ecoEquippedTitle = economy.equippedSlots.title
    ? SCARLET_ITEMS_BY_ID.get(economy.equippedSlots.title) || null
    : null;
  const unreadNotifsCount = useMemo(
    () => economy.notifications.filter((n) => !n.read).length,
    [economy.notifications]
  );
  const invStats = useMemo(() => getTotalInventoryStats(economy), [economy]);
  const handleEconomyFeedback = useCallback(
    (msg: string, tone: 'ok' | 'err' = 'ok') => {
      if (tone === 'ok') bakeryAudio.playChime(880);
      pushToast(msg, tone === 'ok' ? 'sparkle' : 'info');
    },
    [pushToast]
  );
  const shellSurface = THEME_SURFACES[state.equippedThemeId] || THEME_SURFACES['sk-theme-obsidian'];

  const pinnedBadges = useMemo(
    () =>
      state.pinnedBadgeIds
        .map((id) => SCARLET_ALL_BADGES.find((b) => b.id === id))
        .filter((b): b is NonNullable<typeof b> => Boolean(b)),
    [state.pinnedBadgeIds]
  );

  const savedRunsList = useMemo(
    () =>
      Object.values(state.savedRunsByGameId)
        .sort((a, b) => b.savedAt - a.savedAt)
        .map((run) => ({ run, game: SCARLET_GAMES_BY_ID.get(run.gameId) }))
        .filter((item): item is { run: typeof item.run; game: ScarletMinigameDef } => Boolean(item.game)),
    [state.savedRunsByGameId]
  );

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SCARLET_120_MINIGAMES.filter((g) => {
      if (!q && selectedZoneId !== 'all' && g.zoneId !== selectedZoneId) return false;
      if (selectedMechanic !== 'all' && g.mechanic !== selectedMechanic) return false;
      if (!q) return true;
      return (
        g.titleVi.toLowerCase().includes(q) ||
        g.titleEn.toLowerCase().includes(q) ||
        g.code.includes(q) ||
        g.mechanicLabel.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedMechanic, selectedZoneId]);

  const activeZoneMeta = useMemo(
    () => (selectedZoneId === 'all' ? null : SCARLET_ZONES_BY_ID.get(selectedZoneId) || null),
    [selectedZoneId]
  );

  const filteredBadges = useMemo(() => {
    return SCARLET_ALL_BADGES.filter((b) => {
      const unlocked = state.unlockedBadgeIds.includes(b.id);
      if (badgeFilter === 'unlocked') return unlocked;
      if (badgeFilter === 'locked') return !unlocked;
      return true;
    });
  }, [badgeFilter, state.unlockedBadgeIds]);

  const filteredShopItems = useMemo(() => {
    if (shopCategory === 'all') return SCARLET_SHOP_ITEMS;
    return SCARLET_SHOP_ITEMS.filter((i) => i.category === shopCategory);
  }, [shopCategory]);

  const leaderboardEntries = useMemo(() => {
    const mult = leaderboardPeriod === 'weekly' ? 1 : leaderboardPeriod === 'monthly' ? 3.2 : 7.5;
    const npcSeeds = [
      { name: 'Bá Tước Noctis', title: 'Chúa Tể Vương Quốc Đỏ', base: 1480, emoji: '🩸' },
      { name: 'Thám Tử Scarlett', title: 'Bậc Thầy Phong Ấn Cổ Vật', base: 1120, emoji: '🕵️' },
      { name: 'Quản Gia Raven', title: 'Kẻ Dạo Bước Nửa Đêm', base: 860, emoji: '🕯️' },
      { name: 'Nghệ Nhân Evelyn', title: 'Người Phá Giải Tiếng Thì Thầm', base: 540, emoji: '🪡' },
      { name: 'Linh Hồn Số 09', title: 'Tân Binh Bóng Đêm', base: 290, emoji: '👻' },
    ];
    const rows = [
      ...npcSeeds.map((n) => ({
        id: n.name,
        name: n.name,
        title: n.title,
        emoji: n.emoji,
        score: Math.round(n.base * mult),
        isPlayer: false,
      })),
      {
        id: 'player',
        name: 'Bạn (Chủ Tiệm Giấc Mơ)',
        title: equippedTitle?.name || currentRank.titleVi,
        emoji: currentRank.emoji,
        score: state.rankScore,
        isPlayer: true,
      },
    ];
    return rows.sort((a, b) => b.score - a.score);
  }, [currentRank.emoji, currentRank.titleVi, equippedTitle?.name, leaderboardPeriod, state.rankScore]);

  const weeklyZone = SCARLET_ZONES_BY_ID.get(state.weeklyChallenge.focusZoneId);

  return (
    <div
      className={`tbgm-scarlet-inner-scope rounded-3xl border shadow-2xl text-white tbgm-permanent-white ${shellSurface}`}
    >
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-0">
        <div className="sticky top-0 w-full h-[100dvh] max-h-full tbgm-scarlet-bg-image" />
      </div>
      <div className="relative z-10 p-4 sm:p-6 space-y-5">
      {/* Top Hero & Player Profile Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-rose-500/25">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#221019] border border-rose-500/35 text-rose-100 hover:bg-rose-900/50 text-xs font-bold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Quay Lại
            </button>
            <span className="text-xs font-extrabold uppercase tracking-widest text-rose-300">
              Scarlet Kingdom · 120 Minigame Kinh Dị – Siêu Nhiên
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
            <span>🩸</span>
            <span>SCARLET KINGDOM</span>
          </h2>
          <p className="text-xs sm:text-sm text-rose-100/80 max-w-2xl">
            12 Khu Vực Chủ Đề · 10 Cơ Chế Chơi Độc Lập · 360 Kết Cục · Đối Thoại Thực Thể AI & Lưu Ván Dở Bất Kỳ Lúc Nào.
          </p>
        </div>

        {/* Profile & Currency Summary Card */}
        <div
          className={`rounded-2xl bg-[#180b12]/95 border p-3.5 sm:p-4 min-w-[290px] max-w-md space-y-2.5 ${
            equippedFrame ? equippedFrame.accentCss : 'border-rose-500/35'
          } ${equippedEffect ? `ring-2 ${equippedEffect.accentCss}` : ''}`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                <span>{currentRank.emoji}</span>
                <span>Lv.{state.level}</span>
                <span className={currentRank.colorClass}>· {currentRank.title}</span>
              </div>
              <div className="text-[11px] font-semibold text-rose-200">
                {ecoEquippedTitle
                  ? `${ecoEquippedTitle.emoji} ${ecoEquippedTitle.name}`
                  : equippedTitle
                    ? `${equippedTitle.emoji} ${equippedTitle.name}`
                    : currentRank.titleVi}
              </div>
              {(ecoEquippedOutfit || ecoEquippedAccessory) && (
                <div className="text-[11px] text-amber-200/90 mt-0.5 truncate">
                  {[ecoEquippedOutfit && `${ecoEquippedOutfit.emoji} ${ecoEquippedOutfit.name}`, ecoEquippedAccessory && `${ecoEquippedAccessory.emoji} ${ecoEquippedAccessory.name}`]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}
            </div>
            <div className="text-right text-xs font-mono-num tabular-nums space-y-0.5">
              <div className="text-amber-300 font-extrabold">🪙 {state.horrorCoins.toLocaleString()} Coins</div>
              <div className="text-sky-300 font-bold">💎 {state.soulShards.toLocaleString()} Gems · 🎫 {economy.eventTokens}</div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-rose-200 font-mono-num tabular-nums">
              <span>EXP {state.exp}/{expNeeded}</span>
              <span className="text-emerald-300 font-bold">
                ⚡ {state.energy}/{MAX_SCARLET_ENERGY} · {energyCountdownText}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#2a121d] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-red-500 to-amber-400 transition-all"
                style={{ width: `${expPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-rose-100/90 pt-0.5 font-mono-num tabular-nums">
            <span>Hoàn thành: <strong className="text-white">{state.completedGameIds.length}/120</strong></span>
            <span>Kho ∞: <strong className="text-amber-300">{invStats.totalCopies}</strong></span>
            <span>Kết cục: <strong className="text-emerald-300">{totalEndingsUnlocked}/360</strong></span>
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="inline-flex items-center gap-1 text-amber-200 hover:text-white font-bold cursor-pointer"
              title="Trung Tâm Thông Báo"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{unreadNotifsCount > 0 ? `${unreadNotifsCount} mới` : 'Thông báo'}</span>
            </button>
          </div>

          {pinnedBadges.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-rose-500/20 text-[11px] text-amber-200">
              <Pin className="w-3 h-3 text-amber-300" />
              {pinnedBadges.map((b) => (
                <span key={b.id} className="font-bold">
                  {b.emoji} {b.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Unified Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'zones' as ScarletTab, label: '12 Khu Vực (120 Game)', icon: Flame },
            { id: 'eco-rewards' as ScarletTab, label: 'Reward Center', icon: Gift },
            { id: 'eco-shop' as ScarletTab, label: 'Item Shop (10 Khu)', icon: ShoppingBag },
            { id: 'eco-inventory' as ScarletTab, label: `Kho Vô Hạn (${invStats.totalCopies})`, icon: Package },
            { id: 'eco-collection' as ScarletTab, label: 'Collection & Quy Đổi', icon: BookOpen },
            { id: 'quests' as ScarletTab, label: 'Nhiệm Vụ Khu Vực', icon: Calendar },
            { id: 'badges' as ScarletTab, label: 'Huy Hiệu & Kết Cục', icon: Award },
            { id: 'ranking' as ScarletTab, label: 'Xếp Hạng', icon: Trophy },
            { id: 'shop' as ScarletTab, label: 'Tinh Lực & Khung', icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-rose-600 border-rose-300 text-white shadow-md shadow-rose-900/40'
                    : 'bg-[#1a0c13] border-rose-500/30 text-rose-100 hover:border-rose-400/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            const rand = SCARLET_120_MINIGAMES[Math.floor(Math.random() * SCARLET_120_MINIGAMES.length)];
            if (rand) {
              bakeryAudio.playChime(740);
              setActiveGame(rand);
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <Dices className="w-4 h-4" /> Chơi Ngẫu Nhiên
        </button>
      </div>

      {/* UNIFIED ECONOMY TABS (LAZY-LOADED) */}
      {(activeTab === 'eco-rewards' ||
        activeTab === 'eco-shop' ||
        activeTab === 'eco-inventory' ||
        activeTab === 'eco-collection') && (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-rose-500/25 bg-zinc-950/80 py-14 text-center text-xs text-rose-200">
              Đang tải hệ thống Reward · Item Shop · Infinite Inventory...
            </div>
          }
        >
          <ScarletEconomyPanels
            activePanel={
              activeTab === 'eco-rewards'
                ? 'rewards'
                : activeTab === 'eco-shop'
                  ? 'shop'
                  : activeTab === 'eco-inventory'
                    ? 'inventory'
                    : 'collection'
            }
            kingdom={state}
            economy={economy}
            onFeedback={handleEconomyFeedback}
          />
        </Suspense>
      )}

      {/* TAB 1: 12 ZONES & 120 MINIGAMES */}
      {activeTab === 'zones' && (
        <div className="space-y-4">
          {savedRunsList.length > 0 && (
            <div className="rounded-2xl bg-amber-950/35 border border-amber-400/45 p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                <BookmarkCheck className="w-4 h-4" /> Ván Chơi Đang Lưu ({savedRunsList.length}) — Bấm Để Tiếp Tục Ngay:
              </div>
              <div className="flex flex-wrap gap-2">
                {savedRunsList.map(({ game, run }) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => setActiveGame(game)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#25130a] border border-amber-400/45 text-xs font-bold text-amber-100 hover:bg-amber-900/40 cursor-pointer"
                  >
                    <span>{game.emoji}</span>
                    <span>#{game.code} {game.titleVi}</span>
                    <span className="text-amber-300 font-mono-num">({run.sanity}%)</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Zone Selector Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
            <button
              type="button"
              onClick={() => setSelectedZoneId('all')}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                selectedZoneId === 'all'
                  ? 'bg-rose-600/85 border-rose-300 text-white'
                  : 'bg-[#170b12] border-rose-500/25 text-rose-100 hover:border-rose-400/60'
              }`}
            >
              <div className="font-extrabold text-xs">🌐 Tất Cả 12 Khu</div>
              <div className="text-[11px] text-rose-200/80 font-mono-num">{state.completedGameIds.length}/120 Hoàn thành</div>
            </button>

            {SCARLET_12_ZONES.map((z) => {
              const zoneDone = SCARLET_120_MINIGAMES.filter(
                (g) => g.zoneId === z.id && state.completedGameIds.includes(g.id)
              ).length;
              const active = selectedZoneId === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZoneId(z.id)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? 'bg-rose-600/85 border-rose-300 text-white'
                      : 'bg-[#170b12] border-rose-500/25 text-rose-100 hover:border-rose-400/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-extrabold text-xs truncate">
                    <span className="truncate">{z.emoji} {z.roman}. {z.titleVi}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px] mt-0.5 font-mono-num">
                    <span className="text-rose-200/85">{zoneDone}/10</span>
                    {z.energyCost === 0 ? (
                      <span className="text-emerald-300 font-bold">Miễn phí ∞</span>
                    ) : (
                      <span className="text-amber-300">{z.energyCost}⚡</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search & Mechanic Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-rose-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên tiếng Việt, tiếng Anh hoặc mã số (01–120)..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#150910] border border-rose-500/30 text-xs sm:text-sm text-white focus:outline-none focus:border-rose-400"
              />
            </div>
            <select
              value={selectedMechanic}
              onChange={(e) => setSelectedMechanic(e.target.value as ScarletMechanicKind | 'all')}
              className="px-3.5 py-2.5 rounded-xl bg-[#150910] border border-rose-500/30 text-xs sm:text-sm text-white font-semibold focus:outline-none focus:border-rose-400 cursor-pointer"
            >
              <option value="all">Tất cả 10 cơ chế chơi</option>
              {(Object.keys(MECHANIC_LABELS) as ScarletMechanicKind[]).map((m) => (
                <option key={m} value={m}>
                  {MECHANIC_LABELS[m]}
                </option>
              ))}
            </select>
          </div>

          {/* Active Zone Banner */}
          {activeZoneMeta && !searchQuery.trim() && (
            <div className="rounded-2xl bg-[#190b13] border border-rose-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-rose-300">
                  KHU VỰC {activeZoneMeta.roman} · {activeZoneMeta.titleEn}
                </div>
                <h3 className="text-lg font-extrabold text-white">
                  {activeZoneMeta.emoji} {activeZoneMeta.titleVi}
                </h3>
                <p className="text-xs text-rose-100/80 mt-0.5">{activeZoneMeta.description}</p>
              </div>
              <div className="text-xs font-bold shrink-0">
                {activeZoneMeta.energyCost === 0 ? (
                  <span className="text-emerald-300">⚡ Chơi Không Giới Hạn (0 Năng lượng)</span>
                ) : (
                  <span className="text-amber-300">Tiêu hao {activeZoneMeta.energyCost}⚡ / lượt mới</span>
                )}
              </div>
            </div>
          )}

          {/* Minigames Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredGames.map((g) => {
              const completed = state.completedGameIds.includes(g.id);
              const unlockedEndings = state.endingsByGameId[g.id] || [];
              const hasSaved = Boolean(state.savedRunsByGameId[g.id]);
              const bestDiff = state.bestDifficultyByGameId[g.id];
              const gZone = SCARLET_ZONES_BY_ID.get(g.zoneId);

              return (
                <div
                  key={g.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition ${
                    completed
                      ? 'bg-[#190d14] border-emerald-500/40'
                      : 'bg-[#160a11] border-rose-500/30 hover:border-rose-400/70'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">{g.emoji}</span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-rose-300 truncate">
                            #{g.code} · {g.mechanicLabel} · +{g.rewardCoins} Xu
                            {gZone?.energyCost === 0 ? ' · Free Play' : ''}
                          </div>
                          <h4 className="font-extrabold text-sm sm:text-base text-white leading-snug">
                            {g.titleVi}
                          </h4>
                          <div className="text-[11px] text-rose-200/70">{g.titleEn}</div>
                        </div>
                      </div>
                      {completed && (
                        <span className="text-emerald-300 text-xs font-extrabold shrink-0">✓ Đã phá</span>
                      )}
                    </div>

                    <p className="text-xs text-rose-100/80 leading-relaxed line-clamp-2">{g.synopsis}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-rose-500/20">
                    <div className="flex items-center gap-2 text-[11px] text-rose-200">
                      <span>AI: {g.aiPersonaName}</span>
                      <span>·</span>
                      <span className="font-mono-num">Kết cục {unlockedEndings.length}/3</span>
                      {bestDiff && <span className="text-amber-300 uppercase">· {bestDiff}</span>}
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveGame(g)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition whitespace-nowrap ${
                        hasSaved
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-rose-600 hover:bg-rose-500 text-white'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      {hasSaved ? 'Tiếp Tục Lưu' : 'Khám Phá'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: DAILY QUESTS & WEEKLY CHALLENGE */}
      {activeTab === 'quests' && (
        <div className="space-y-4">
          {/* Weekly Challenge */}
          <div className="rounded-2xl bg-gradient-to-r from-[#230b16] to-[#170b14] border border-amber-400/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                🗓️ Thử Thách Tuần ({state.weeklyChallenge.weekKey}) · Chủ Đề {weeklyZone?.emoji} {weeklyZone?.titleVi}
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                {state.weeklyChallenge.title}
              </h3>
              <div className="text-xs text-rose-100/85 font-mono-num">
                Tiến độ: <strong className="text-white">{state.weeklyChallenge.progress}/{state.weeklyChallenge.target}</strong> ·
                Thưởng: <strong className="text-amber-300">+{state.weeklyChallenge.rewardCoins} Xu</strong>,{' '}
                <strong className="text-purple-300">+{state.weeklyChallenge.rewardShards} Mảnh</strong> &{' '}
                <strong>+{state.weeklyChallenge.rewardExp} EXP</strong>
              </div>
            </div>
            <button
              type="button"
              disabled={
                state.weeklyChallenge.claimed ||
                state.weeklyChallenge.progress < state.weeklyChallenge.target
              }
              onClick={() => {
                const res = claimScarletWeeklyChallenge();
                if (res.ok) {
                  setState(res.state);
                  grantBakeryReward(250, 180);
                  bakeryAudio.playChime(1046.5);
                  pushToast('Đã nhận thưởng Rương Thử Thách Tuần Scarlet Kingdom!', 'sparkle');
                }
              }}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 transition ${
                state.weeklyChallenge.claimed
                  ? 'bg-emerald-950/60 border border-emerald-400/40 text-emerald-300'
                  : state.weeklyChallenge.progress >= state.weeklyChallenge.target
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                    : 'bg-[#26121c] border border-rose-500/25 text-rose-200/50 cursor-not-allowed'
              }`}
            >
              {state.weeklyChallenge.claimed
                ? '✓ Đã Nhận Thưởng'
                : state.weeklyChallenge.progress >= state.weeklyChallenge.target
                  ? 'Nhận Thưởng Tuần'
                  : 'Đang Tiến Hành'}
            </button>
          </div>

          {/* Daily Quests */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-rose-200">
              <span className="font-extrabold uppercase tracking-wider">Nhiệm Vụ Hằng Ngày (Làm mới 00:00 mỗi đêm)</span>
              <span className="font-mono-num">{state.dailyDateKey}</span>
            </div>
            {state.dailyQuests.map((q) => {
              const ready = !q.claimed && q.progress >= q.target;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-[#160a11] border border-rose-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-white">{q.title}</div>
                    <div className="text-xs text-rose-200/80 font-mono-num">
                      Tiến độ: <strong className="text-white">{q.progress}/{q.target}</strong> ·
                      +{q.rewardCoins} Xu · +{q.rewardExp} EXP · +{q.rewardShards} Mảnh
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => {
                      const res = claimScarletDailyQuest(q.id);
                      if (res.ok) {
                        setState(res.state);
                        grantBakeryReward(80, 70);
                        bakeryAudio.playChime(880);
                        triggerCandyFireworksConfetti({ variant: 'mission' });
                        pushToast(`Hoàn thành nhiệm vụ: +${q.rewardCoins} Horror Coins!`, 'sparkle');
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition ${
                      q.claimed
                        ? 'bg-emerald-950/60 border border-emerald-400/40 text-emerald-300'
                        : ready
                          ? 'bg-rose-600 hover:bg-rose-500 text-white cursor-pointer'
                          : 'bg-[#25111b] border border-rose-500/25 text-rose-200/50 cursor-not-allowed'
                    }`}
                  >
                    {q.claimed ? '✓ Đã Nhận' : ready ? 'Nhận Thưởng' : `${q.progress}/${q.target}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: BADGES (135) & ENDINGS GRIMOIRE (360) */}
      {activeTab === 'badges' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                🏅 Bộ Sưu Tập Huy Hiệu ({state.unlockedBadgeIds.length}/135)
              </h3>
              <p className="text-xs text-rose-200/80">
                Ghim tối đa 3 huy hiệu nổi bật lên Thẻ Hồ Sơ Chủ Tiệm của bạn!
              </p>
            </div>
            <div className="flex gap-2">
              {(
                [
                  { id: 'all', label: 'Tất cả (135)' },
                  { id: 'unlocked', label: `Đã mở (${state.unlockedBadgeIds.length})` },
                  { id: 'locked', label: 'Chưa mở' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBadgeFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer whitespace-nowrap ${
                    badgeFilter === f.id
                      ? 'bg-rose-600 border-rose-300 text-white'
                      : 'bg-[#170b12] border-rose-500/30 text-rose-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {filteredBadges.map((b) => {
              const unlocked = state.unlockedBadgeIds.includes(b.id);
              const pinned = state.pinnedBadgeIds.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`rounded-2xl border p-3 flex items-start justify-between gap-2 ${
                    unlocked
                      ? 'bg-[#1a0d14] border-amber-400/45'
                      : 'bg-[#12080d] border-rose-500/20 opacity-70'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="text-2xl shrink-0">{unlocked ? b.emoji : '🔒'}</span>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-white truncate">{b.name}</div>
                      <p className="text-[11px] text-rose-200/80">{b.description}</p>
                    </div>
                  </div>
                  {unlocked && (
                    <button
                      type="button"
                      onClick={() => setState(togglePinScarletBadge(b.id))}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer shrink-0 ${
                        pinned
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-[#29131e] text-rose-200 hover:text-white'
                      }`}
                    >
                      {pinned ? 'Đã ghim' : 'Ghim'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* 360 Endings Grimoire Summary by Zone */}
          <div className="rounded-2xl bg-[#160a11] border border-rose-500/30 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-extrabold text-sm sm:text-base text-white">
                📖 Sổ Tay Kết Cục ({totalEndingsUnlocked}/360 · Normal / Secret / True Ending)
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {SCARLET_12_ZONES.map((z) => {
                const gamesInZone = SCARLET_120_MINIGAMES.filter((g) => g.zoneId === z.id);
                const endingsCount = gamesInZone.reduce(
                  (sum, g) => sum + (state.endingsByGameId[g.id]?.length || 0),
                  0
                );
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setSelectedZoneId(z.id);
                      setActiveTab('zones');
                    }}
                    className="p-3 rounded-xl bg-[#1e0e16] border border-rose-500/25 hover:border-rose-400 text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-white">
                      <span>{z.emoji} {z.roman}. {z.titleVi}</span>
                      <span className="font-mono-num text-amber-300">{endingsCount}/30</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RANKING & ACHIEVEMENTS */}
      {activeTab === 'ranking' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Ranking */}
          <div className="rounded-2xl bg-[#160a11] border border-rose-500/30 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-base text-white flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-amber-300" /> Bảng Xếp Hạng Scarlet
                </h3>
                <p className="text-xs text-rose-200/80">
                  Hạng hiện tại: <strong className={currentRank.colorClass}>{currentRank.emoji} {currentRank.title}</strong> ({state.rankScore} điểm
                  {nextRank ? ` · cần ${nextRank.minScore - state.rankScore}đ lên ${nextRank.title}` : ' · Đỉnh cao tối thượng'})
                </p>
              </div>
              <div className="flex gap-1">
                {(['weekly', 'monthly', 'seasonal'] as LeaderboardPeriod[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setLeaderboardPeriod(p)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      leaderboardPeriod === p
                        ? 'bg-rose-600 text-white'
                        : 'bg-[#26121c] text-rose-200'
                    }`}
                  >
                    {p === 'weekly' ? 'Tuần' : p === 'monthly' ? 'Tháng' : 'Mùa'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {leaderboardEntries.map((row, idx) => (
                <div
                  key={row.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                    row.isPlayer
                      ? 'bg-rose-950/60 border-amber-400/60'
                      : 'bg-[#1c0d15] border-rose-500/20'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-num font-extrabold text-sm w-6 text-center text-amber-300">
                      #{idx + 1}
                    </span>
                    <span className="text-lg">{row.emoji}</span>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-white truncate">{row.name}</div>
                      <div className="text-[11px] text-rose-200/80 truncate">{row.title}</div>
                    </div>
                  </div>
                  <span className="font-mono-num font-extrabold text-sm text-amber-300 shrink-0">
                    {row.score}đ
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="rounded-2xl bg-[#160a11] border border-rose-500/30 p-4 space-y-3">
            <h3 className="font-extrabold text-base text-white flex items-center gap-1.5">
              <Medal className="w-4 h-4 text-rose-400" /> Thành Tựu Danh Giá ({state.claimedAchievementIds.length}/{SCARLET_ACHIEVEMENTS.length})
            </h3>
            <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
              {SCARLET_ACHIEVEMENTS.map((ach) => {
                const claimed = state.claimedAchievementIds.includes(ach.id);
                const val = getAchievementMetricValue(state, ach.metric);
                const ready = !claimed && val >= ach.target;
                return (
                  <div
                    key={ach.id}
                    className="p-3 rounded-xl bg-[#1c0d15] border border-rose-500/25 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-white">
                        {ach.emoji} {ach.title}
                      </div>
                      <p className="text-[11px] text-rose-200/80">{ach.description}</p>
                      <div className="text-[11px] font-mono-num text-amber-300 mt-0.5">
                        {Math.min(val, ach.target)}/{ach.target} · +{ach.rewardCoins} Xu · +{ach.rewardShards} Mảnh
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => {
                        const res = claimScarletAchievement(ach.id);
                        if (res.ok) {
                          setState(res.state);
                          grantBakeryReward(180, 150);
                          bakeryAudio.playChime(987.77);
                          pushToast(`Đạt thành tựu ${ach.emoji} ${ach.title}!`, 'sparkle');
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 ${
                        claimed
                          ? 'bg-emerald-950/60 border border-emerald-400/40 text-emerald-300'
                          : ready
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-[#27121c] text-rose-200/50 cursor-not-allowed'
                      }`}
                    >
                      {claimed ? '✓ Đã Nhận' : ready ? 'Nhận' : 'Chưa đủ'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: HORROR SHOP */}
      {activeTab === 'shop' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'tonic', label: '⚡ Thuốc Năng Lượng' },
                { id: 'frame', label: '🖼️ Khung Hồ Sơ' },
                { id: 'title', label: '🏷️ Danh Hiệu' },
                { id: 'theme', label: '🎨 Chủ Đề Giao Diện' },
                { id: 'effect', label: '✨ Hiệu Ứng' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setShopCategory(cat.id as 'all' | ScarletShopCategory)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer whitespace-nowrap ${
                    shopCategory === cat.id
                      ? 'bg-rose-600 border-rose-300 text-white'
                      : 'bg-[#170b12] border-rose-500/30 text-rose-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono-num text-amber-300 font-bold">
              Ví: 🪙 {state.horrorCoins} Xu · 🔮 {state.soulShards} Mảnh · ⚡ {state.energy}/30
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredShopItems.map((item) => {
              const owned = item.category !== 'tonic' && state.ownedShopItemIds.includes(item.id);
              const equipped =
                (item.category === 'frame' && state.equippedFrameId === item.id) ||
                (item.category === 'title' && state.equippedTitleId === item.id) ||
                (item.category === 'theme' && state.equippedThemeId === item.id) ||
                (item.category === 'effect' && state.equippedEffectId === item.id);

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                    equipped
                      ? 'bg-[#210e18] border-amber-400/60'
                      : 'bg-[#160a11] border-rose-500/30'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-rose-300">{item.categoryLabel}</span>
                      {equipped && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-300">
                          <Check className="w-3 h-3" /> Đang dùng
                        </span>
                      )}
                    </div>
                    <h4 className="font-extrabold text-sm sm:text-base text-white">
                      {item.emoji} {item.name}
                    </h4>
                    <p className="text-xs text-rose-100/80">{item.description}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-rose-500/20">
                    <div className="text-xs font-mono-num font-bold text-amber-300">
                      {owned
                        ? 'Đã sở hữu'
                        : `${item.priceCoins} Xu${item.priceShards ? ` + ${item.priceShards} Mảnh` : ''}`}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = buyOrEquipScarletShopItem(item.id);
                        setState(res.state);
                        if (!res.ok) {
                          pushToast(res.reason || 'Không đủ tài nguyên!', 'info');
                        } else if (res.action === 'used-tonic') {
                          bakeryAudio.playChime(987.77);
                          pushToast(`Đã dùng ${item.name} — Năng lượng hiện tại: ${res.state.energy}/30 ⚡`, 'sparkle');
                        } else if (res.action === 'bought') {
                          bakeryAudio.playChime(880);
                          pushToast(`Đã mở khóa & trang bị ${item.name}!`, 'sparkle');
                        } else {
                          bakeryAudio.playChime(659.25);
                        }
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                        equipped
                          ? 'bg-[#2b1420] border border-rose-400/40 text-rose-100'
                          : owned
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-rose-600 hover:bg-rose-500 text-white'
                      }`}
                    >
                      {item.category === 'tonic'
                        ? 'Mua & Dùng Ngay'
                        : equipped
                          ? item.category === 'theme'
                            ? 'Đang Áp Dụng'
                            : 'Gỡ Trang Bị'
                          : owned
                            ? 'Trang Bị'
                            : 'Mở Khóa'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Notification Center Modal */}
      {notifOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="tbgm-scarlet-modal-card w-full max-w-lg max-h-[85vh] flex flex-col rounded-2xl border border-rose-400/50 shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Bell className="w-4 h-4 text-amber-400" />
                Trung Tâm Thông Báo ({economy.notifications.length})
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => markAllEconomyNotificationsRead()}
                  className="text-xs text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  Đánh dấu đã đọc
                </button>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4 space-y-2 overflow-y-auto">
              {economy.notifications.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500">Chưa có thông báo nào.</div>
              ) : (
                economy.notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3 text-xs ${
                      n.read ? 'border-zinc-800 bg-zinc-900/60' : 'border-amber-500/45 bg-amber-950/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-amber-200">{n.title}</span>
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        {new Date(n.timestamp).toLocaleString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="text-zinc-200 mt-1">{n.message}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Active Playable Game Modal */}
      {activeGame && (
        <ScarletKingdomGameModal
          game={activeGame}
          kingdomState={state}
          onClose={() => setActiveGame(null)}
          onStateUpdated={setState}
          onGameCompleted={handleGameCompleted}
          onOpenShopTonic={() => {
            setActiveTab('shop');
            setShopCategory('tonic');
          }}
        />
      )}
      </div>
    </div>
  );
});

ScarletKingdomView.displayName = 'ScarletKingdomView';
export default ScarletKingdomView;
