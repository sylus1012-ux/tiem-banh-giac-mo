import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Crown,
  Gift,
  ShoppingBag,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  CHRISTMAS_EVENT_QUESTS,
  CHRISTMAS_EVENT_STAGES,
  CHRISTMAS_SHOP_ITEMS,
  getChristmasCountdown,
  type ChristmasEventQuestDef,
  type ChristmasEventStage,
  type ChristmasShopItemDef,
} from '../../data/christmasEventData';
import {
  fetchChristmasLeaderboard,
  getChristmasVisitorId,
  loadChristmasEventState,
  resolveLeaderboardAvatarSrc,
  resolveLiveUserAvatarUrl,
  saveChristmasEventState,
  subscribeChristmasEventState,
  syncChristmasLeaderboardRecord,
  type ChristmasLeaderboardVisitor,
} from '../../services/christmasEventStore';
import { bakeryAudio } from '../../utils/helpers';
import {
  triggerCandyFireworksConfetti,
  triggerSweetHarvestEffect,
  triggerSweetMissionEffect,
} from '../../utils/confetti';
import { SnowballFightMiniGameView } from './SnowballFightMiniGameView';
import { ChristmasLimitedMinigames } from './ChristmasLimitedMinigames';
import { EquippedAvatarWithFrame } from '../../components/EquippedAvatarWithFrame';
import christmasWonderlandImg from '../../assets/images/christmas_bakery_wonderland_1797058134744.jpg';

type EventTab = 'journey' | 'snowball' | 'minigames' | 'shop' | 'leaderboard';

interface ChristmasEventHubViewProps {
  onBack: () => void;
  initialTab?: EventTab;
}

export const ChristmasEventHubView: React.FC<ChristmasEventHubViewProps> = ({
  onBack,
  initialTab = 'journey',
}) => {
  const {
    isAdmin,
    entertainment,
    settings,
    activeUserAccount,
    rewardActivity,
    updateEntertainment,
    pushToast,
  } = useBakery();

  const [activeTab, setActiveTab] = useState<EventTab>(initialTab);
  const [eventState, setEventState] = useState(() => loadChristmasEventState());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [leaderboard, setLeaderboard] = useState<ChristmasLeaderboardVisitor[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);

  const myVisitorId = getChristmasVisitorId(isAdmin);
  const liveAvatarUrl = useMemo(
    () => resolveLiveUserAvatarUrl({ isAdmin, settings, activeUserAccount }),
    [activeUserAccount, isAdmin, settings]
  );

  useEffect(() => {
    return subscribeChristmasEventState(setEventState);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setNowMs(Date.now());
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    setLoadingBoard(true);
    try {
      const list = await fetchChristmasLeaderboard();
      setLeaderboard(list);
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'leaderboard') {
      void refreshLeaderboard();
    }
  }, [activeTab, refreshLeaderboard]);

  const countdown = useMemo(() => getChristmasCountdown(nowMs), [nowMs]);

  const syncProgressToServer = useCallback(() => {
    void syncChristmasLeaderboardRecord({
      isAdmin,
      entertainment,
      settings,
      activeUserAccount,
    });
  }, [activeUserAccount, entertainment, isAdmin, settings]);

  const handleClaimStage = (stage: ChristmasEventStage) => {
    if (eventState.claimedStageIds.includes(stage.id)) return;
    if (eventState.eventPoints < stage.requiredPoints) {
      pushToast(`Cần đạt ${stage.requiredPoints.toLocaleString('vi-VN')} Điểm Sự Kiện Noel để mở rương này.`, 'info');
      return;
    }

    saveChristmasEventState((prev) => ({
      ...prev,
      claimedStageIds: [...prev.claimedStageIds, stage.id],
      snowflakes: prev.snowflakes + stage.rewardSnowflakes,
    }));

    if (stage.badgeTitle) {
      updateEntertainment((prev) => ({
        ...prev,
        badges: prev.badges.includes(stage.badgeTitle!)
          ? prev.badges
          : [...prev.badges, stage.badgeTitle!],
      }));
    }

    const rw = rewardActivity({
      locationId: 'chuoi-su-kien-giang-sinh',
      coins: stage.rewardCoins,
      exp: stage.rewardExp,
      item: stage.rewardItem,
      spiritExp: 35,
      toastText: `🎁 Mở Rương Chặng ${stage.stageNumber}: ${stage.title}!`,
    });

    syncProgressToServer();
    triggerSweetMissionEffect({
      questTitle: `🎁 Rương Chặng ${stage.stageNumber}: ${stage.title}`,
      dreamTotal: rw.dreamTotal,
      candyTotal: rw.candyTotal,
      starTotal: rw.starTotal,
      rewardExp: rw.expGained,
      celebrationType: 'gift',
    });
    bakeryAudio.playChime();
  };

  const getQuestMetricValue = (metricKey: ChristmasEventQuestDef['metricKey']): number => {
    switch (metricKey) {
      case 'snowballGamesPlayed':
        return eventState.snowballGamesPlayed;
      case 'snowballTotalHits':
        return eventState.snowballTotalHits;
      case 'gingerbreadOrdersServed':
        return eventState.gingerbreadOrdersServed;
      case 'giftSorterSorted':
        return eventState.giftSorterSorted;
      case 'memoryGamesWon':
        return eventState.memoryGamesWon;
      case 'minigamesClearedCount':
        return (
          (eventState.snowballGamesPlayed > 0 ? 1 : 0) +
          (eventState.gingerbreadOrdersServed > 0 ? 1 : 0) +
          (eventState.giftSorterSorted > 0 ? 1 : 0) +
          (eventState.memoryGamesWon > 0 ? 1 : 0)
        );
      default:
        return 0;
    }
  };

  const handleClaimQuest = (quest: ChristmasEventQuestDef) => {
    if (eventState.claimedQuestIds.includes(quest.id)) return;
    const progress = getQuestMetricValue(quest.metricKey);
    if (progress < quest.target) return;

    saveChristmasEventState((prev) => ({
      ...prev,
      claimedQuestIds: [...prev.claimedQuestIds, quest.id],
      snowflakes: prev.snowflakes + quest.rewardSnowflakes,
      eventPoints: prev.eventPoints + quest.rewardEventPoints,
    }));

    rewardActivity({
      locationId: 'chuoi-su-kien-giang-sinh',
      coins: quest.rewardCoins,
      exp: quest.rewardExp,
      spiritExp: 20,
      toastText: `❄️ Hoàn thành nhiệm vụ: ${quest.title}!`,
    });

    syncProgressToServer();
    triggerSweetHarvestEffect({ emojis: [quest.emoji, '❄️', '✨'], isBulk: true });
    triggerCandyFireworksConfetti({
      variant: 'mission',
      extraEmojis: [quest.emoji, '❄️', '🍬', '🍭'],
    });
    bakeryAudio.playChime();
  };

  const handleBuyShopItem = (item: ChristmasShopItemDef) => {
    const alreadyOwned =
      item.id !== 'xmas-shop-dream-chest' && eventState.claimedShopIds.includes(item.id);
    if (alreadyOwned) {
      pushToast(`Anh đã đổi ${item.name} rồi ♡`, 'info');
      return;
    }
    if (eventState.snowflakes < item.costSnowflakes) {
      pushToast(
        `Cần ${item.costSnowflakes} Bông Tuyết Vàng (hiện có ${eventState.snowflakes}). Chơi minigame để kiếm thêm nhé!`,
        'info'
      );
      return;
    }

    saveChristmasEventState((prev) => ({
      ...prev,
      snowflakes: Math.max(0, prev.snowflakes - item.costSnowflakes),
      claimedShopIds:
        item.id === 'xmas-shop-dream-chest'
          ? prev.claimedShopIds
          : [...prev.claimedShopIds, item.id],
    }));

    if (item.badgeId) {
      updateEntertainment((prev) => ({
        ...prev,
        memoryBadges: {
          ...(prev.memoryBadges || {}),
          [item.badgeId!]: Date.now(),
        },
      }));
    }

    const rw = rewardActivity({
      locationId: 'chuoi-su-kien-giang-sinh',
      coins: item.bonusCoins || 200,
      exp: item.bonusExp || 200,
      item: {
        id: item.id,
        name: item.name,
        emoji: item.emoji,
        category: item.category,
        rarity: item.rarity,
        description: item.description,
      },
      toastText: `🎁 Đổi thành công: ${item.name}!`,
    });

    syncProgressToServer();
    triggerSweetMissionEffect({
      questTitle: `🎁 Đổi Quà Noel: ${item.name}`,
      dreamTotal: rw.dreamTotal,
      candyTotal: rw.candyTotal,
      starTotal: rw.starTotal,
      rewardExp: rw.expGained,
      celebrationType: 'gift',
    });
    bakeryAudio.playChime();
  };

  const maxStagePoints = CHRISTMAS_EVENT_STAGES[CHRISTMAS_EVENT_STAGES.length - 1].requiredPoints;
  const stageBarPct = Math.min(100, Math.round((eventState.eventPoints / maxStagePoints) * 100));

  return (
    <div className="space-y-6 pb-20">
      {/* Top Bar Back + Quick Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-4 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-xs sm:text-sm font-bold text-[var(--tbgm-text)] hover:border-rose-400 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Góc Giải Trí</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num font-extrabold">
          <span className="px-3.5 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{eventState.eventPoints.toLocaleString('vi-VN')} Điểm Noel</span>
          </span>
          <span className="px-3.5 py-2 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-300 dark:border-sky-700 text-sky-800 dark:text-sky-200 inline-flex items-center gap-1.5">
            <Snowflake className="w-3.5 h-3.5" />
            <span>{eventState.snowflakes.toLocaleString('vi-VN')} Bông Tuyết Vàng</span>
          </span>
        </div>
      </div>

      {/* Hero Wonderland Banner + Live 25/12 Countdown */}
      <section className="bakery-card relative rounded-3xl overflow-hidden border-2 border-emerald-300/90 dark:border-emerald-800 shadow-lg">
        <div className="relative min-h-[250px] sm:min-h-[280px] flex items-end p-6 sm:p-8 bg-gradient-to-br from-emerald-950 via-red-950 to-slate-950">
          <img
            src={christmasWonderlandImg}
            alt="Chuỗi Sự Kiện Giáng Sinh 25/12"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/60 to-slate-950/35"
          />

          <div className="relative z-10 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-4 text-white">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Chuỗi Hoạt Động Giới Hạn · Đến Hết 25/12/2026
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight">
                🎄 Đại Lễ Giáng Sinh Tuyết Ngọt 25/12
              </h1>
              <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
                Chiến đấu tại <strong>Đại Chiến Ném Bóng Tuyết</strong>, chinh phục <strong>3 Minigame Noel Giới Hạn</strong>, hoàn thành chuỗi nhiệm vụ kiếm Bông Tuyết Vàng &amp; leo Top Đua Điểm Giáng Sinh trước nửa đêm 25/12!
              </p>
            </div>

            <div className="shrink-0 p-4 rounded-2xl bg-slate-950/80 backdrop-blur-sm border border-amber-300/45 text-left lg:text-right space-y-1">
              <div className="text-[11px] font-bold text-amber-200 flex items-center lg:justify-end gap-1.5">
                <Clock3 className="w-3.5 h-3.5" />
                <span>Thời gian còn lại đến 25/12 23:59</span>
              </div>
              <div className="font-mono-num font-extrabold text-lg sm:text-xl text-white">
                {countdown.label}
              </div>
            </div>
          </div>
        </div>

        {/* 5-Stage Milestone Journey Strip */}
        <div className="p-5 sm:p-6 bg-white/95 dark:bg-zinc-900/95 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-display font-extrabold text-sm sm:text-base text-[var(--tbgm-text)]">
              🌟 Hành Trình 5 Mốc Quà Đêm Thánh ({eventState.eventPoints.toLocaleString('vi-VN')} / {maxStagePoints.toLocaleString('vi-VN')} điểm)
            </div>
            <div className="text-xs font-mono-num font-bold text-emerald-600 dark:text-emerald-300">
              {stageBarPct}% Hoàn Thành
            </div>
          </div>

          <div className="h-2.5 w-full rounded-full bg-rose-100 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 rounded-full transition-all duration-300"
              style={{ width: `${stageBarPct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {CHRISTMAS_EVENT_STAGES.map((stage) => {
              const unlocked = eventState.eventPoints >= stage.requiredPoints;
              const claimed = eventState.claimedStageIds.includes(stage.id);
              return (
                <div
                  key={stage.id}
                  className={`p-3 rounded-2xl border flex flex-col justify-between gap-2 transition ${
                    claimed
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800'
                      : unlocked
                        ? 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-400 shadow-xs'
                        : 'bg-slate-50/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-[var(--tbgm-text)]">
                        {stage.emoji} Mốc {stage.stageNumber}
                      </span>
                      <span className="font-mono-num text-[var(--tbgm-muted)]">
                        {stage.requiredPoints.toLocaleString('vi-VN')}đ
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[var(--tbgm-text)] leading-snug">
                      {stage.title}
                    </div>
                    <div className="text-[11px] text-[var(--tbgm-muted)] leading-snug">
                      +{stage.rewardSnowflakes} Tuyết Vàng · {stage.rewardItem?.emoji} Quà
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={claimed || !unlocked}
                    onClick={() => handleClaimStage(stage)}
                    className={`h-8 px-3 rounded-xl text-[11px] font-extrabold transition cursor-pointer disabled:cursor-default ${
                      claimed
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : unlocked
                          ? 'bakery-btn-primary shadow-xs'
                          : 'bg-slate-200/80 dark:bg-white/10 text-[var(--tbgm-muted)] opacity-75'
                    }`}
                  >
                    {claimed ? '✓ Đã Nhận' : unlocked ? 'Nhận Rương' : 'Chưa Đủ Điểm'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 tbgm-no-scrollbar">
        {[
          { id: 'journey' as const, label: '🎯 Nhiệm Vụ Sự Kiện 25/12' },
          { id: 'snowball' as const, label: '☃️ Ném Bóng Tuyết' },
          { id: 'minigames' as const, label: '🎄 3 Minigame Noel' },
          { id: 'shop' as const, label: '🎁 Shop Tuyết Vàng 25/12' },
          { id: 'leaderboard' as const, label: '🏆 Đua Top Giáng Sinh' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 whitespace-nowrap px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold border transition cursor-pointer ${
              activeTab === tab.id
                ? 'bakery-btn-primary border-transparent shadow-sm'
                : 'bg-white/85 dark:bg-black/30 border-[var(--tbgm-border)] text-[var(--tbgm-text)] hover:border-rose-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Event Quests (Check-in removed as requested) */}
      {activeTab === 'journey' && (
        <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display font-extrabold text-lg sm:text-xl flex items-center gap-2 text-[var(--tbgm-text)]">
            <Gift className="w-5 h-5 text-emerald-500" />
            <span>Nhiệm Vụ Chuỗi Sự Kiện Giáng Sinh 25/12</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CHRISTMAS_EVENT_QUESTS.map((quest) => {
              const progress = getQuestMetricValue(quest.metricKey);
              const done = progress >= quest.target;
              const claimed = eventState.claimedQuestIds.includes(quest.id);
              const pct = Math.min(100, Math.round((progress / Math.max(1, quest.target)) * 100));
              return (
                <div
                  key={quest.id}
                  className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-bold text-[var(--tbgm-text)]">
                        {quest.emoji} {quest.title}
                      </div>
                      <span className="text-xs font-mono-num font-extrabold text-[var(--tbgm-muted)] shrink-0">
                        {Math.min(progress, quest.target)}/{quest.target}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="text-[11px] font-mono-num font-bold text-sky-700 dark:text-sky-300">
                      Thưởng: +{quest.rewardSnowflakes} Bông Tuyết · +{quest.rewardEventPoints}đ Noel · +{quest.rewardExp} EXP
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={claimed || !done}
                      onClick={() => handleClaimQuest(quest)}
                      className={`h-9 px-4 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-default ${
                        claimed
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : done
                            ? 'bakery-btn-primary shadow-xs'
                            : 'bg-slate-200/80 dark:bg-white/10 text-[var(--tbgm-muted)]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{claimed ? 'Đã Nhận' : done ? 'Nhận Thưởng' : 'Đang Thực Hiện'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: Snowball Fight */}
      {activeTab === 'snowball' && (
        <SnowballFightMiniGameView onBack={onBack} embedded />
      )}

      {/* TAB 3: 3 Limited Christmas Minigames */}
      {activeTab === 'minigames' && (
        <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-[var(--tbgm-text)]">
              🎄 Bộ 3 Minigame Giới Hạn Mùa Giáng Sinh 25/12
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">
              Mỗi lượt chơi đều thưởng trực tiếp Dream, Candy, Star, EXP cùng Bông Tuyết Vàng &amp; Điểm Đua Top Noel.
            </p>
          </div>
          <ChristmasLimitedMinigames />
        </section>
      )}

      {/* TAB 4: Limited Christmas Gift Shop */}
      {activeTab === 'shop' && (
        <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-extrabold text-lg sm:text-xl flex items-center gap-2 text-[var(--tbgm-text)]">
              <ShoppingBag className="w-5 h-5 text-rose-500" />
              <span>Cửa Hàng Bông Tuyết Giới Hạn Đến 25/12</span>
            </h2>
            <span className="text-xs sm:text-sm font-mono-num font-extrabold text-sky-700 dark:text-sky-300">
              Đang có: {eventState.snowflakes.toLocaleString('vi-VN')} ❄️
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {CHRISTMAS_SHOP_ITEMS.map((item) => {
              const owned =
                item.id !== 'xmas-shop-dream-chest' && eventState.claimedShopIds.includes(item.id);
              const canAfford = eventState.snowflakes >= item.costSnowflakes;
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-3xl">{item.emoji}</span>
                      <span className="text-[11px] font-extrabold text-amber-600 dark:text-amber-300">
                        {item.rarity}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-[var(--tbgm-text)]">{item.name}</div>
                    <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={owned}
                    onClick={() => handleBuyShopItem(item)}
                    className={`h-10 px-4 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-default ${
                      owned
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : canAfford
                          ? 'bakery-btn-primary shadow-xs'
                          : 'bg-slate-200 dark:bg-white/10 text-[var(--tbgm-muted)]'
                    }`}
                  >
                    <Snowflake className="w-3.5 h-3.5" />
                    <span>
                      {owned
                        ? 'Đã Sở Hữu'
                        : `Đổi ${item.costSnowflakes.toLocaleString('vi-VN')} Tuyết Vàng`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 5: Christmas Event Top Ranking */}
      {activeTab === 'leaderboard' && (
        <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="font-display font-extrabold text-lg sm:text-xl flex items-center gap-2 text-[var(--tbgm-text)]">
                <Crown className="w-5 h-5 text-amber-500" />
                <span>Bảng Xếp Hạng Đua Top Giáng Sinh 25/12</span>
              </h2>
              <p className="text-xs text-[var(--tbgm-muted)]">
                Tổng hợp điểm Chuỗi Hoạt Động Giáng Sinh &amp; kỷ lục Đại Chiến Ném Bóng Tuyết.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void refreshLeaderboard()}
                className="h-9 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-bold cursor-pointer"
              >
                {loadingBoard ? 'Đang tải...' : 'Làm mới BXH'}
              </button>
            </div>
          </div>

          {leaderboard.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-[var(--tbgm-border)] text-center text-sm text-[var(--tbgm-muted)]">
              Chưa có thành tích Noel nào được ghi danh. Chơi ngay một trận Ném Bóng Tuyết để lên Top 1!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--tbgm-border)] text-[var(--tbgm-muted)]">
                    <th className="py-2.5 px-3 font-bold">Hạng</th>
                    <th className="py-2.5 px-3 font-bold">Thành Viên</th>
                    <th className="py-2.5 px-3 font-bold text-right">Điểm Noel</th>
                    <th className="py-2.5 px-3 font-bold text-right">Kỷ Lục Tuyết</th>
                    <th className="py-2.5 px-3 font-bold text-right">Game Đã Chơi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tbgm-border)]/60">
                  {leaderboard.map((entry, idx) => {
                    const isMe = entry.visitorId === myVisitorId;
                    const avatarSrc = resolveLeaderboardAvatarSrc(entry.avatarUrl, {
                      isCurrentUser: isMe,
                      liveAvatarUrl,
                    });
                    return (
                      <tr key={entry.visitorId} className="hover:bg-rose-50/40 dark:hover:bg-white/5">
                        <td className="py-2.5 px-3 font-mono-num font-extrabold">
                          {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <EquippedAvatarWithFrame
                              frameId={entry.frameId || undefined}
                              avatarSrc={avatarSrc}
                              sizeClass="w-9 h-9"
                              alt={entry.name}
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-[var(--tbgm-text)] truncate">
                                {entry.name}
                              </div>
                              <div className="text-[10px] text-[var(--tbgm-muted)]">
                                {entry.role === 'owner' ? 'Chủ Tiệm Bánh' : 'Khách Tham Dự'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num font-extrabold text-emerald-700 dark:text-emerald-300">
                          {entry.eventPoints.toLocaleString('vi-VN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num font-bold text-sky-700 dark:text-sky-300">
                          {entry.snowballBestScore.toLocaleString('vi-VN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-[var(--tbgm-muted)]">
                          {entry.minigamesCleared}/4
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
