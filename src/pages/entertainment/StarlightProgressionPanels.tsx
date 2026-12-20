import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Gift,
  Infinity as InfinityIcon,
  Lock,
  NotebookPen,
  Package,
  Pin,
  Play,
  Search,
  Sparkles,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import {
  CURRENCIES_BY_ID,
  DIVISIONS_BY_ID,
  getPlayerRankByExp,
  RARITIES_BY_ID,
  REWARD_BOXES_BY_ID,
  SHOP_ITEMS_BY_ID,
  STARLIGHT_10_LEADERBOARD_TYPES,
  STARLIGHT_10_RANKING_CATEGORIES,
  STARLIGHT_15_REWARD_BOXES,
  STARLIGHT_456_MINIGAMES,
  STARLIGHT_65_ACHIEVEMENTS,
  STARLIGHT_7_SEASONS,
  STARLIGHT_8_EVENTS,
  STARLIGHT_8_TOP_REWARDS,
  STARLIGHT_DIFFICULTIES,
  STARLIGHT_DIVISIONS,
  STARLIGHT_GUILDS,
  STARLIGHT_NPC_CHEFS,
  STARLIGHT_PLAYER_RANKS,
  STARLIGHT_RARITIES,
  STARLIGHT_SPECIALTIES,
  type AchievementGroup,
  type LeaderboardTypeId,
  type RankingCategoryId,
  type StarlightCurrencyId,
  type StarlightDifficulty,
  type StarlightDivisionId,
  type StarlightMinigameDef,
  type StarlightRarity,
} from '../../data/starlightKingdomData';
import {
  claimSeasonRankReward,
  claimStarlightAchievement,
  claimStarlightQuest,
  equipPlayerTitle,
  generateNewInfiniteQuest,
  getAchievementProgressValue,
  getDivisionPlayCounts,
  getInventoryBonusStats,
  isMinigameUnlocked,
  openRewardBox,
  participateSeasonalEvent,
  saveLogbookNote,
  setActiveSeasonAndGuild,
  toggleLogbookPin,
  toggleTrackQuest,
  unlockBatchLockedGames,
  unlockMinigameEarly,
  type OpenedBoxResult,
  type QuestCategory,
  type StarlightKingdomState,
} from '../../utils/starlightKingdomStore';
import { triggerCandyFireworksConfetti } from '../../utils/confetti';

interface PanelCommonProps {
  state: StarlightKingdomState;
  playerName: string;
  onStateChange: (next: StarlightKingdomState) => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

// =========================
// 1. INFINITE QUEST PANEL
// =========================
export const StarlightQuestsPanel: React.FC<PanelCommonProps> = ({
  state,
  onStateChange,
  onNotify,
}) => {
  const [filterCat, setFilterCat] = useState<QuestCategory | 'all' | 'history'>('all');
  const [genDiff, setGenDiff] = useState<StarlightDifficulty>('normal');

  const visibleQuests = useMemo(() => {
    if (filterCat === 'history') return [];
    const list =
      filterCat === 'all'
        ? state.quests
        : state.quests.filter((q) => q.category === filterCat);
    return [...list].sort((a, b) => {
      const rank = (s: string) => (s === 'CLAIMABLE' ? 0 : s === 'IN_PROGRESS' ? 1 : 2);
      return rank(a.status) - rank(b.status);
    });
  }, [filterCat, state.quests]);

  const claimableCount = useMemo(
    () => state.quests.filter((q) => q.status === 'CLAIMABLE').length,
    [state.quests]
  );

  return (
    <div className="space-y-5">
      {/* Infinite Quest Generator Header */}
      <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-r from-indigo-50 via-white to-fuchsia-50 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
            <InfinityIcon className="w-4 h-4" />
            HỆ THỐNG NHIỆM VỤ VÔ HẠN · ĐÃ HOÀN THÀNH {state.questsCompletedCount} NHIỆM VỤ ({state.infiniteQuestsCompletedCount} VÔ HẠN)
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            Tự động tạo nhiệm vụ mới liên tục QUEST #001, #002, ... qua 7 cấp độ khó không giới hạn số lần hoàn thành.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={genDiff}
            onChange={(e) => setGenDiff(e.target.value as StarlightDifficulty)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
          >
            {STARLIGHT_DIFFICULTIES.map((d) => (
              <option key={d.id} value={d.id}>
                Độ khó: {d.nameVi} (×{d.multiplier})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const next = generateNewInfiniteQuest(genDiff);
              onStateChange(next);
              onNotify(`Đã khởi tạo QUEST #${String(next.infiniteQuestCounter).padStart(3, '0')}!`, 'ok');
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            + Tạo Nhiệm Vụ Vô Hạn
          </button>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: `Tất cả (${claimableCount} sẵn nhận)` },
          { id: 'daily', label: 'Hàng Ngày (8)' },
          { id: 'weekly', label: 'Hàng Tuần (8)' },
          { id: 'monthly', label: 'Hàng Tháng (8)' },
          { id: 'infinite', label: '♾️ Vô Hạn' },
          { id: 'special', label: '⭐ Đặc Biệt (15)' },
          { id: 'cooking', label: '🍳 Nấu Ăn' },
          { id: 'baking', label: '🎂 Làm Bánh' },
          { id: 'drink', label: '🧋 Pha Chế' },
          { id: 'restaurant', label: '🏪 Nhà Hàng' },
          { id: 'history', label: `📜 Lịch Sử (${state.questHistory.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilterCat(t.id as QuestCategory | 'all' | 'history')}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer ${
              filterCat === t.id
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filterCat === 'history' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
          {state.questHistory.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa có nhiệm vụ nào được nhận thưởng trong lịch sử.</p>
          ) : (
            state.questHistory.map((h) => (
              <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 text-xs">
                <div>
                  <span className="font-bold text-indigo-600 dark:text-indigo-300">{h.questCode}</span> ·{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">{h.title}</span>
                  <div className="text-[11px] text-slate-500">{h.rewardSummary}</div>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(h.claimedAt).toLocaleString('vi-VN')}
                </span>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleQuests.map((q) => {
            const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
            const tracked = state.trackedQuestIds.includes(q.id);
            const specCur = q.rewards.specialtyCurrency
              ? CURRENCIES_BY_ID.get(q.rewards.specialtyCurrency.id)
              : null;
            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-4 bg-white dark:bg-slate-900 space-y-2.5 ${
                  q.status === 'CLAIMABLE'
                    ? 'border-emerald-400 dark:border-emerald-600'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                      {q.code} · {q.difficulty.toUpperCase()} · {q.status}
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                      {q.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStateChange(toggleTrackQuest(q.id))}
                    title="Ghim theo dõi nhiệm vụ"
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                      tracked
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-400'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">{q.description}</p>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold tabular-nums">
                    <span className="text-slate-500">Tiến độ</span>
                    <span className="text-slate-800 dark:text-slate-200">
                      {q.progress} / {q.target} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${q.status === 'CLAIMABLE' ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                  <div className="text-slate-600 dark:text-slate-300 tabular-nums">
                    🪙 {q.rewards.gold}
                    {q.rewards.diamonds ? ` · 💎 ${q.rewards.diamonds}` : ''}
                    {specCur && q.rewards.specialtyCurrency
                      ? ` · ${specCur.emoji} ${q.rewards.specialtyCurrency.amount}`
                      : ''}
                    {` · ✨ ${q.rewards.exp} EXP`}
                    {q.rewards.boxId ? ` · 🎁 Rương` : ''}
                  </div>
                  <button
                    type="button"
                    disabled={q.status !== 'CLAIMABLE'}
                    onClick={() => {
                      const res = claimStarlightQuest(q.id);
                      onStateChange(res.nextState);
                      if (res.ok) {
                        triggerCandyFireworksConfetti({ variant: 'mission' });
                      }
                      onNotify(res.message, res.ok ? 'ok' : 'err');
                    }}
                    className={`px-3.5 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                      q.status === 'CLAIMABLE'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {q.status === 'CLAIMED' ? 'Đã Nhận' : q.status === 'CLAIMABLE' ? 'Nhận Thưởng' : 'Đang Làm'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// =========================
// 2. REWARD BOXES (15) & UNLIMITED INVENTORY
// =========================
export const StarlightBoxesInventoryPanel: React.FC<PanelCommonProps> = ({
  state,
  onStateChange,
  onNotify,
}) => {
  const [rarityFilter, setRarityFilter] = useState<StarlightRarity | 'all'>('all');
  const [openedResult, setOpenedResult] = useState<OpenedBoxResult | null>(null);
  const bonusStats = useMemo(() => getInventoryBonusStats(state), [state]);

  const inventoryItems = useMemo(
    () =>
      Object.entries(state.inventory)
        .filter(([, qty]) => qty > 0)
        .map(([itemId, qty]) => ({ item: SHOP_ITEMS_BY_ID.get(itemId), qty }))
        .filter((x): x is { item: NonNullable<typeof x.item>; qty: number } => Boolean(x.item))
        .filter((x) => rarityFilter === 'all' || x.item.rarity === rarityFilter),
    [rarityFilter, state.inventory]
  );

  const totalBoxes = useMemo(
    () => Object.values(state.boxes).reduce((acc, v) => acc + v, 0),
    [state.boxes]
  );

  return (
    <div className="space-y-6">
      {/* 15 Reward Boxes Section */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Gift className="w-5 h-5 text-fuchsia-500" />
              Hệ Thống 15 Loại Rương Kho Báu (Đang sở hữu: {totalBoxes})
            </h3>
            <p className="text-xs text-slate-500">
              Hoàn thành minigame, nhiệm vụ hoặc mua tại Siêu Cửa Hàng để tích lũy rương không giới hạn.
            </p>
          </div>
          <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums">
            Tổng Buff Kho Đồ: Chất lượng +{bonusStats.quality} · Tốc độ +{bonusStats.speed} · Sáng tạo +{bonusStats.creativity}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STARLIGHT_15_REWARD_BOXES.map((box) => {
            const count = state.boxes[box.id] || 0;
            const rar = RARITIES_BY_ID.get(box.rarity)!;
            return (
              <div
                key={box.id}
                className={`rounded-2xl border p-4 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 ${rar.borderClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl">{box.emoji}</span>
                    <span className="text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
                      Đang có: ×{count}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white mt-1.5">
                    {box.nameVi}
                  </div>
                  <div className={`text-[11px] font-bold ${rar.textClass}`}>
                    {box.nameEn} · {rar.nameVi}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{box.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={count < 1}
                    onClick={() => {
                      const res = openRewardBox(box.id, 1);
                      onStateChange(res.nextState);
                      if (res.ok && res.result) setOpenedResult(res.result);
                      onNotify(res.message, res.ok ? 'ok' : 'err');
                    }}
                    className="flex-1 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 disabled:opacity-35 text-white text-xs font-bold cursor-pointer"
                  >
                    Mở ×1
                  </button>
                  {count >= 5 && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = openRewardBox(box.id, 5);
                        onStateChange(res.nextState);
                        if (res.ok && res.result) setOpenedResult(res.result);
                        onNotify(res.message, res.ok ? 'ok' : 'err');
                      }}
                      className="px-3 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Mở ×5
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unlimited Inventory by 6 Rarities */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Package className="w-4 h-4 text-amber-500" />
            Kho Vật Phẩm Không Giới Hạn ({inventoryItems.length} loại)
          </h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setRarityFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                rarityFilter === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              Tất cả
            </button>
            {STARLIGHT_RARITIES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRarityFilter(r.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  rarityFilter === r.id
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {r.nameEn}
              </button>
            ))}
          </div>
        </div>

        {inventoryItems.length === 0 ? (
          <p className="text-xs text-slate-500">Chưa có vật phẩm thuộc độ hiếm này trong kho.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {inventoryItems.map(({ item, qty }) => {
              const rar = RARITIES_BY_ID.get(item.rarity)!;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 flex items-center justify-between gap-2.5 ${rar.borderClass}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl shrink-0">{item.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.name}
                      </div>
                      <div className={`text-[11px] font-semibold ${rar.textClass}`}>
                        {rar.nameEn} · +{item.qualityBonus}Q / +{item.speedBonus}S / +{item.creativityBonus}C
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold tabular-nums text-slate-900 dark:text-white shrink-0">
                    ×{qty}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reward History */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
          📜 Lịch Sử Nhận Phần Thưởng ({state.rewardHistory.length})
        </h3>
        {state.rewardHistory.length === 0 ? (
          <p className="text-xs text-slate-500">Chơi minigame, mở rương hoặc nhận nhiệm vụ để ghi nhận lịch sử thưởng.</p>
        ) : (
          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {state.rewardHistory.slice(0, 30).map((r) => (
              <div key={r.claimId} className="text-xs flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                <div>
                  <span className="font-bold text-amber-700 dark:text-amber-300 tabular-nums">{r.claimId}</span> ·{' '}
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{r.source}</span>
                  <div className="text-[11px] text-slate-500">{r.summary}</div>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(r.timestamp).toLocaleTimeString('vi-VN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Box Open Reveal Modal */}
      {openedResult && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/70">
          <div className="w-full max-w-md rounded-3xl border border-fuchsia-400 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-fuchsia-500" />
                Mở Thành Công ×{openedResult.count} {openedResult.boxName}
              </div>
              <button
                type="button"
                onClick={() => setOpenedResult(null)}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 p-3 flex flex-wrap gap-3 text-sm font-bold tabular-nums">
              {(Object.entries(openedResult.currencies) as Array<[StarlightCurrencyId, number]>).map(
                ([cId, amt]) => {
                  const meta = CURRENCIES_BY_ID.get(cId);
                  return meta ? (
                    <span key={cId}>
                      {meta.emoji} +{amt.toLocaleString('vi-VN')} {meta.shortLabel}
                    </span>
                  ) : null;
                }
              )}
            </div>

            <div className="space-y-2 max-h-[240px] overflow-y-auto">
              {openedResult.items.map((it) => {
                const rar = RARITIES_BY_ID.get(it.rarity)!;
                return (
                  <div
                    key={it.itemId}
                    className={`rounded-xl border p-2.5 flex items-center justify-between ${rar.borderClass}`}
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {it.emoji} {it.name} <span className={`ml-1 ${rar.textClass}`}>({rar.nameEn})</span>
                    </div>
                    <span className="text-xs font-extrabold tabular-nums">×{it.qty}</span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOpenedResult(null)}
              className="w-full py-2.5 rounded-xl bg-fuchsia-600 text-white text-xs font-bold cursor-pointer"
            >
              Cất Vào Kho ({openedResult.claimId})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// =========================
// 3. LEADERBOARD, SEASONS & EVENTS PANEL
// =========================
export const StarlightLeaderboardPanel: React.FC<PanelCommonProps> = ({
  state,
  playerName,
  onStateChange,
  onNotify,
}) => {
  const [lbType, setLbType] = useState<LeaderboardTypeId>('global');
  const [category, setCategory] = useState<RankingCategoryId>('total-exp');

  const activeSeason = useMemo(
    () => STARLIGHT_7_SEASONS.find((s) => s.id === state.activeSeasonId) || STARLIGHT_7_SEASONS[0],
    [state.activeSeasonId]
  );

  const activeGuild = useMemo(
    () => STARLIGHT_GUILDS.find((g) => g.id === state.selectedGuildId) || STARLIGHT_GUILDS[0],
    [state.selectedGuildId]
  );

  const playerScoreForCategory = useMemo(() => {
    switch (category) {
      case 'cooking':
        return state.specialtyExp.cooking;
      case 'baking':
        return state.specialtyExp.baking;
      case 'drink':
        return state.specialtyExp.mixing;
      case 'restaurant':
        return state.specialtyExp.restaurant;
      case 'minigame':
        return getAchievementProgressValue(state, 'totalPlays') * 450;
      case 'perfect':
        return getAchievementProgressValue(state, 'sssCount') * 1200;
      case 'quest':
        return state.questsCompletedCount * 650;
      case 'collection':
        return Object.values(state.inventory).filter((v) => v > 0).length * 900;
      case 'reputation':
        return state.currencies.reputationPoints * 40;
      case 'total-exp':
      default:
        return state.totalExp;
    }
  }, [category, state]);

  const rankedRows = useMemo(() => {
    const typeScale: Record<LeaderboardTypeId, number> = {
      global: 1,
      weekly: 0.25,
      monthly: 0.55,
      'all-time': 1.25,
      friend: 0.45,
      event: 0.35,
      guild: 1.4,
      achievement: 0.6,
      reputation: 0.5,
      champion: 1.1,
    };
    const scale = typeScale[lbType];
    const pool =
      lbType === 'friend'
        ? STARLIGHT_NPC_CHEFS.filter((n) => n.isFriend)
        : STARLIGHT_NPC_CHEFS;

    const npcRows = pool.map((n, idx) => ({
      id: n.id,
      name: lbType === 'guild' ? n.guild : n.name,
      emoji: n.emoji,
      subtitle: `${n.title} · ${n.guild}`,
      score: Math.round(n.baseScore * scale * (1 - (idx % 3) * 0.04)),
      isMe: false,
    }));

    const meRow = {
      id: 'me-player',
      name: lbType === 'guild' ? `${activeGuild.name} (Hội của bạn)` : `${playerName} (Bạn)`,
      emoji: '🌟',
      subtitle: `${state.equippedTitle} · ${activeGuild.name}`,
      score: playerScoreForCategory,
      isMe: true,
    };

    return [...npcRows, meRow].sort((a, b) => b.score - a.score);
  }, [activeGuild.name, lbType, playerName, playerScoreForCategory, state.equippedTitle]);

  const myRankPos = rankedRows.findIndex((r) => r.isMe) + 1;

  return (
    <div className="space-y-6">
      {/* Season Switcher & Top Reward Claim */}
      <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-gradient-to-r from-amber-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
              MÙA GIẢI ĐANG KÍCH HOẠT · {activeSeason.emoji} {activeSeason.nameVi} ({activeSeason.nameEn})
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {activeSeason.bonusNote} · Hạng hiện tại của bạn: <strong className="text-indigo-700 dark:text-indigo-300 tabular-nums">Top #{myRankPos}</strong>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={state.activeSeasonId}
              onChange={(e) => onStateChange(setActiveSeasonAndGuild({ activeSeasonId: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
            >
              {STARLIGHT_7_SEASONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.emoji} {s.nameVi}
                </option>
              ))}
            </select>
            <select
              value={state.selectedGuildId}
              onChange={(e) => onStateChange(setActiveSeasonAndGuild({ selectedGuildId: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
            >
              {STARLIGHT_GUILDS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.emoji} {g.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const res = claimSeasonRankReward(activeSeason.id, activeSeason.nameVi, myRankPos);
                onStateChange(res.nextState);
                onNotify(res.message, res.ok ? 'ok' : 'err');
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              Nhận Quà Mùa (Top #{myRankPos})
            </button>
          </div>
        </div>
      </div>

      {/* 10 Leaderboard Types & 10 Categories */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {STARLIGHT_10_LEADERBOARD_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setLbType(t.id)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer ${
                lbType === t.id
                  ? 'bg-slate-900 border-slate-900 text-white dark:bg-amber-500 dark:border-amber-500 dark:text-slate-950'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.emoji} {t.nameVi}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STARLIGHT_10_RANKING_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                category === c.id
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {c.emoji} {c.nameVi}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard Table + 8 Top Reward Tiers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" /> Bảng Xếp Hạng Trực Tuyến
            </span>
            <span className="text-xs text-slate-500">Điểm của bạn: {playerScoreForCategory.toLocaleString('vi-VN')}</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {rankedRows.map((row, idx) => (
              <div
                key={row.id}
                className={`px-4 py-3 flex items-center justify-between gap-3 ${
                  row.isMe ? 'bg-amber-50 dark:bg-amber-950/30' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 text-center font-extrabold text-sm tabular-nums text-slate-700 dark:text-slate-200">
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                  </span>
                  <span className="text-xl shrink-0">{row.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {row.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{row.subtitle}</div>
                  </div>
                </div>
                <div className="text-xs font-extrabold tabular-nums text-indigo-700 dark:text-indigo-300 shrink-0">
                  {row.score.toLocaleString('vi-VN')} pts
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              🎁 8 Nhóm Thưởng Top Mùa Giải
            </h4>
            <div className="space-y-1.5">
              {STARLIGHT_8_TOP_REWARDS.map((tier) => (
                <div
                  key={tier.id}
                  className="text-xs flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5 tabular-nums"
                >
                  <span className="font-bold text-slate-800 dark:text-slate-100">{tier.rangeLabel}</span>
                  <span className="text-slate-600 dark:text-slate-300">
                    🪙 {tier.gold.toLocaleString('vi-VN')} · 💎 {tier.diamonds}
                    {tier.crystals > 0 ? ` · 🔮 ${tier.crystals}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {state.rankingHistory.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                🏛️ Lịch Sử Xếp Hạng ({state.rankingHistory.length})
              </h4>
              {state.rankingHistory.slice(0, 6).map((rh) => (
                <div key={rh.id} className="text-xs border-b border-slate-100 dark:border-slate-800 pb-1.5">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {rh.seasonName} · {rh.tierLabel} (#{rh.rankPosition})
                  </div>
                  <div className="text-[11px] text-slate-500">{rh.rewardSummary}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 8 Seasonal Events Hub */}
      <div className="space-y-3">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">
          🎪 8 Lễ Hội & Sự Kiện Ẩm Thực Theo Mùa (Vé hiện có: 🎟️ {state.currencies.eventTickets})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STARLIGHT_8_EVENTS.map((evt) => {
            const joined = state.eventPlayCounts[evt.id] || 0;
            return (
              <div
                key={evt.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{evt.emoji}</span>
                    <span className="text-[11px] font-bold text-rose-600 dark:text-rose-300">
                      {evt.cadence}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white mt-1.5">
                    {evt.nameVi}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{evt.description}</p>
                </div>
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                    Thưởng: 🪙 {evt.rewardGold} · 💎 {evt.rewardDiamonds} · 🎁 1 Rương {joined > 0 ? `(Đã dự ${joined})` : ''}
                  </div>
                  <button
                    type="button"
                    disabled={state.currencies.eventTickets < evt.ticketCost}
                    onClick={() => {
                      const res = participateSeasonalEvent(evt.id);
                      onStateChange(res.nextState);
                      onNotify(res.message, res.ok ? 'ok' : 'err');
                    }}
                    className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                  >
                    Tham Gia (🎟️ {evt.ticketCost} Vé)
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =========================
// 4. ACHIEVEMENTS (65) & PLAYER PROFILE PANEL
// =========================
export const StarlightAchievementsProfilePanel: React.FC<PanelCommonProps> = ({
  state,
  playerName,
  onStateChange,
  onNotify,
}) => {
  const [group, setGroup] = useState<AchievementGroup>('cooking');
  const currentRank = useMemo(() => getPlayerRankByExp(state.totalExp), [state.totalExp]);
  const nextRank = useMemo(
    () => STARLIGHT_PLAYER_RANKS.find((r) => r.index === currentRank.index + 1) || null,
    [currentRank.index]
  );

  const visibleAchs = useMemo(
    () => STARLIGHT_65_ACHIEVEMENTS.filter((a) => a.group === group),
    [group]
  );

  return (
    <div className="space-y-6">
      {/* Player Profile Card + 12 Rank Ladder + 5 Specialty EXPs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-2xl border border-amber-300 dark:border-amber-700 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-amber-300/40 flex items-center justify-center text-3xl shrink-0">
              {currentRank.emoji}
            </div>
            <div>
              <div className="text-xs font-bold text-amber-300">
                HẠNG {currentRank.index}/12 · {currentRank.nameEn}
              </div>
              <h3 className="font-display font-bold text-xl">{playerName}</h3>
              <div className="text-xs text-slate-300">{state.equippedTitle}</div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between tabular-nums">
              <span className="text-slate-300">Tổng EXP: {state.totalExp.toLocaleString('vi-VN')}</span>
              <span className="text-amber-300">
                {nextRank ? `Mốc kế: ${nextRank.minTotalExp.toLocaleString('vi-VN')} (${nextRank.nameVi})` : 'Tối Thượng'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-rose-400"
                style={{
                  width: nextRank
                    ? `${Math.min(100, Math.round((state.totalExp / nextRank.minTotalExp) * 100))}%`
                    : '100%',
                }}
              />
            </div>
          </div>

          {/* Title Selector */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase text-slate-400">
              Chọn Danh Hiệu Hiển Thị ({state.unlockedTitles.length})
            </div>
            <select
              value={state.equippedTitle}
              onChange={(e) => onStateChange(equipPlayerTitle(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold text-white"
            >
              {state.unlockedTitles.map((t) => (
                <option key={t} value={t} className="text-slate-900">
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 5 Specialty EXP & 12 Player Ranks */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-500" />
            5 Nhánh Kinh Nghiệm Chuyên Ngành & 12 Cấp Bậc Đầu Bếp
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {STARLIGHT_SPECIALTIES.map((sp) => {
              const exp = state.specialtyExp[sp.id] || 0;
              const lv = Math.floor(exp / 500) + 1;
              const pct = Math.min(100, Math.round(((exp % 500) / 500) * 100));
              return (
                <div key={sp.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{sp.emoji} {sp.nameVi}</span>
                    <span className="text-indigo-600 dark:text-indigo-300 tabular-nums">Lv.{lv}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-1.5">
                    <div className="h-full bg-indigo-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums mt-1">
                    {exp.toLocaleString('vi-VN')} EXP
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {STARLIGHT_PLAYER_RANKS.map((r) => {
              const reached = state.totalExp >= r.minTotalExp;
              return (
                <span
                  key={r.id}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border ${
                    reached
                      ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-400'
                  }`}
                >
                  {r.emoji} {r.index}. {r.nameVi}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* 65 Achievements */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Hệ Thống 65 Thành Tựu ({state.claimedAchievementIds.length} / {STARLIGHT_65_ACHIEVEMENTS.length} đã nhận)
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'cooking' as AchievementGroup, label: '🍳 Nấu Ăn (10)' },
              { id: 'baking' as AchievementGroup, label: '🎂 Làm Bánh (10)' },
              { id: 'drink' as AchievementGroup, label: '🧋 Pha Chế (10)' },
              { id: 'quest' as AchievementGroup, label: '📜 Nhiệm Vụ (10)' },
              { id: 'competition' as AchievementGroup, label: '🏆 Đấu Trường (10)' },
              { id: 'shop' as AchievementGroup, label: '🛍️ Cửa Hàng (15)' },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroup(g.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer ${
                  group === g.id
                    ? 'bg-amber-500 border-amber-500 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleAchs.map((ach) => {
            const val = getAchievementProgressValue(state, ach.metric);
            const pct = Math.min(100, Math.round((val / ach.target) * 100));
            const claimed = state.claimedAchievementIds.includes(ach.id);
            const ready = !claimed && val >= ach.target;
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-4 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 ${
                  ready
                    ? 'border-emerald-400 dark:border-emerald-600'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl shrink-0">{ach.emoji}</span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {ach.nameVi} <span className="text-xs font-normal text-slate-400">· {ach.nameEn}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        Tiến độ: {Math.min(val, ach.target)} / {ach.target} · Thưởng 🪙 {ach.rewardGold} · 💎 {ach.rewardDiamonds}
                        {ach.rewardBoxId ? ` · 🎁 ${REWARD_BOXES_BY_ID.get(ach.rewardBoxId)?.nameVi}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full ${claimed ? 'bg-amber-400' : ready ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => {
                    const res = claimStarlightAchievement(ach.id);
                    onStateChange(res.nextState);
                    onNotify(res.message, res.ok ? 'ok' : 'err');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    claimed
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                      : ready
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {claimed ? (
                    <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Đã Nhận</span>
                  ) : ready ? (
                    'Nhận Quà'
                  ) : (
                    `${pct}%`
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =========================
// 5. LOCKED & UNPLAYED MINIGAME LOGBOOK (SỔ NHẬT KÝ MINIGAME CHƯA MỞ KHÓA)
// =========================
type LogbookMode = 'locked' | 'unlocked-unplayed' | 'pinned' | 'completed' | 'all' | 'history';
const LOGBOOK_PAGE_SIZE = 24;

interface StarlightLogbookPanelProps extends PanelCommonProps {
  onPlayGame?: (game: StarlightMinigameDef) => void;
}

export const StarlightLogbookPanel: React.FC<StarlightLogbookPanelProps> = ({
  state,
  onStateChange,
  onNotify,
  onPlayGame,
}) => {
  const [mode, setMode] = useState<LogbookMode>('locked');
  const [divisionFilter, setDivisionFilter] = useState<StarlightDivisionId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const gameRecords = state?.gameRecords || {};
  const pinnedIds = Array.isArray(state?.logbookPinnedGameIds) ? state.logbookPinnedGameIds : [];
  const logbookNotes = state?.logbookNotes || {};
  const unlockHistory = Array.isArray(state?.unlockHistory) ? state.unlockHistory : [];
  const currencies = state?.currencies || ({} as StarlightKingdomState['currencies']);

  const divCounts = useMemo(() => getDivisionPlayCounts(state), [state]);

  const counts = useMemo(() => {
    let locked = 0;
    let unlockedUnplayed = 0;
    let completed = 0;
    let sss = 0;
    for (const g of STARLIGHT_456_MINIGAMES) {
      const unlocked = isMinigameUnlocked(state, g, divCounts);
      const rec = gameRecords[g.id];
      if (!unlocked) {
        locked += 1;
      } else if (!rec || rec.plays <= 0) {
        unlockedUnplayed += 1;
      } else {
        completed += 1;
        if (rec.sssCount > 0) sss += 1;
      }
    }
    return { locked, unlockedUnplayed, completed, sss };
  }, [divCounts, gameRecords, state]);

  const filteredGames = useMemo(() => {
    if (mode === 'history') return [];
    const q = searchQuery.trim().toLowerCase();
    return STARLIGHT_456_MINIGAMES.filter((g) => {
      if (divisionFilter !== 'all' && g.division !== divisionFilter) return false;
      const unlocked = isMinigameUnlocked(state, g, divCounts);
      const rec = gameRecords[g.id];
      const played = Boolean(rec && rec.plays > 0);
      const pinned = pinnedIds.includes(g.id);

      if (mode === 'locked' && unlocked) return false;
      if (mode === 'unlocked-unplayed' && (!unlocked || played)) return false;
      if (mode === 'pinned' && !pinned) return false;
      if (mode === 'completed' && !played) return false;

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
  }, [divisionFilter, divCounts, gameRecords, mode, pinnedIds, searchQuery, state]);

  const totalPages = Math.max(1, Math.ceil(filteredGames.length / LOGBOOK_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedGames = useMemo(() => {
    const start = (safePage - 1) * LOGBOOK_PAGE_SIZE;
    return filteredGames.slice(start, start + LOGBOOK_PAGE_SIZE);
  }, [filteredGames, safePage]);

  const changeMode = (nextMode: LogbookMode) => {
    setMode(nextMode);
    setPage(1);
  };

  const changeDivision = (nextDiv: StarlightDivisionId | 'all') => {
    setDivisionFilter(nextDiv);
    setPage(1);
  };

  const handleOpenNote = (gameId: string) => {
    if (editingNoteId === gameId) {
      setEditingNoteId(null);
      return;
    }
    setEditingNoteId(gameId);
    setNoteDraft(logbookNotes[gameId] || '');
  };

  const handleSaveNote = (gameId: string) => {
    const next = saveLogbookNote(gameId, noteDraft);
    onStateChange(next);
    setEditingNoteId(null);
    onNotify('Đã lưu ghi chú vào Sổ Nhật Ký Minigame!');
  };

  return (
    <div className="space-y-5">
      {/* Header & Summary */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <BookOpen className="w-4 h-4" />
              Sổ Nhật Ký Minigame Starlight · 456 Thử Thách
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Sổ Nhật Ký Minigame Chưa Mở Khóa &amp; Tiến Trình Mở Khu Vực
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl">
              Theo dõi toàn bộ minigame đang khóa, mốc tự mở theo số ván đã chơi ở từng khu, mở khóa sớm bằng tiền tệ, ghim mục tiêu hoặc lưu ghi chú chiến thuật riêng.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const res = unlockBatchLockedGames(divisionFilter, 5);
              onStateChange(res.nextState);
              onNotify(res.message, res.ok ? 'ok' : 'err');
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Unlock className="w-4 h-4" />
            Mở Nhanh 5 Game Đủ Tiền
          </button>
        </div>

        {/* 4 Summary Counters (Clean Typographic Cards) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              🔒 Chưa Mở Khóa
            </div>
            <div className="text-xl font-black text-rose-600 dark:text-rose-400 tabular-nums mt-0.5">
              {counts.locked} <span className="text-xs font-semibold text-slate-400">/ 456</span>
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              🗝️ Đã Mở · Chưa Chơi
            </div>
            <div className="text-xl font-black text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">
              {counts.unlockedUnplayed} <span className="text-xs font-semibold text-slate-400">/ 456</span>
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              ✅ Đã Chinh Phục
            </div>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              {counts.completed} <span className="text-xs font-semibold text-slate-400">/ 456</span>
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              💯 Đạt Hạng SSS
            </div>
            <div className="text-xl font-black text-fuchsia-600 dark:text-fuchsia-400 tabular-nums mt-0.5">
              {counts.sss} <span className="text-xs font-semibold text-slate-400">/ 456</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'locked' as LogbookMode, label: `🔒 Chưa Mở Khóa (${counts.locked})` },
          { id: 'unlocked-unplayed' as LogbookMode, label: `🗝️ Đã Mở · Chưa Chơi (${counts.unlockedUnplayed})` },
          { id: 'pinned' as LogbookMode, label: `📌 Đã Ghim (${pinnedIds.length})` },
          { id: 'completed' as LogbookMode, label: `✅ Đã Hoàn Thành (${counts.completed})` },
          { id: 'all' as LogbookMode, label: '🌟 Tất Cả 456' },
          { id: 'history' as LogbookMode, label: `📜 Lịch Sử Mở Khóa (${unlockHistory.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => changeMode(t.id)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              mode === t.id
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {mode === 'history' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">
            Lịch Sử Mở Khóa Gần Đây
          </h4>
          {unlockHistory.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Chưa có lượt mở khóa mới nào. Hãy chơi thêm minigame hoặc bấm &ldquo;Mở Khóa Ngay&rdquo; để ghi nhận vào nhật ký nhé!
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {unlockHistory.slice(0, 60).map((entry) => (
                <div
                  key={entry.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 dark:text-white">
                      #{entry.codeStr} · {entry.nameVi}
                    </span>
                    <span className="text-slate-400 mx-1.5">·</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {entry.method === 'milestone'
                        ? 'Tự mở theo mốc lượt chơi'
                        : `Mở khóa sớm (${entry.costSummary || 'Tiền tệ'})`}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    {new Date(entry.timestamp).toLocaleString('vi-VN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Division Filter + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => changeDivision('all')}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer ${
                  divisionFilter === 'all'
                    ? 'bg-amber-500 border-amber-500 text-slate-950'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                Tất cả 6 khu
              </button>
              {STARLIGHT_DIVISIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => changeDivision(d.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer ${
                    divisionFilter === d.id
                      ? 'bg-amber-500 border-amber-500 text-slate-950'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {d.emoji} {d.nameVi} ({divCounts[d.id]} ván)
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm mã (#001–#456) hoặc tên..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
          </div>

          {/* Logbook List */}
          {pagedGames.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
              <div className="text-3xl">📘</div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Không có minigame nào khớp bộ lọc hiện tại
              </div>
              <p className="text-xs text-slate-500">
                Thử đổi sang mục khác hoặc xóa từ khóa tìm kiếm để xem toàn bộ 456 minigame.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {pagedGames.map((game) => {
                const div = DIVISIONS_BY_ID.get(game.division)!;
                const unlocked = isMinigameUnlocked(state, game, divCounts);
                const rec = gameRecords[game.id];
                const divPlayed = divCounts[game.division] || 0;
                const pct =
                  game.requiredDivisionPlays > 0
                    ? Math.min(100, Math.round((divPlayed / game.requiredDivisionPlays) * 100))
                    : 100;
                const curMeta = CURRENCIES_BY_ID.get(game.unlockCost.currency);
                const pinned = pinnedIds.includes(game.id);
                const savedNote = logbookNotes[game.id];
                const canAfford =
                  (currencies[game.unlockCost.currency] || 0) >= game.unlockCost.amount;

                return (
                  <div
                    key={game.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 bg-white dark:bg-slate-900 ${
                      unlocked
                        ? 'border-slate-200 dark:border-slate-800'
                        : 'border-rose-200/80 dark:border-rose-900/60'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl shrink-0">{game.emoji}</span>
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                              #{game.codeStr} · {div.nameVi} · {game.nameEn}
                            </div>
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                              {game.nameVi}
                            </h4>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onStateChange(toggleLogbookPin(game.id))}
                          title={pinned ? 'Bỏ ghim mục tiêu' : 'Ghim vào danh sách theo dõi'}
                          className={`p-1.5 rounded-lg border cursor-pointer shrink-0 ${
                            pinned
                              ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {game.tagline}
                      </p>

                      {!unlocked ? (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                            <span className="font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                              <Lock className="w-3 h-3" /> Đang khóa
                            </span>
                            <span>
                              Mốc mở: {Math.min(divPlayed, game.requiredDivisionPlays)}/{game.requiredDivisionPlays} ván {div.emoji}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div className="h-full bg-amber-500" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      ) : (
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold tabular-nums">
                          {rec && rec.plays > 0
                            ? `✅ Đã chơi ${rec.plays} lượt · Kỷ lục ${rec.bestScore}/1000 (${rec.bestGrade})`
                            : '🗝️ Đã mở khóa · Sẵn sàng chơi lần đầu (Thưởng ×1.5)'}
                        </div>
                      )}

                      {savedNote && editingNoteId !== game.id && (
                        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 px-2.5 py-1.5 text-[11px] text-slate-700 dark:text-slate-200">
                          📝 {savedNote}
                        </div>
                      )}

                      {editingNoteId === game.id && (
                        <div className="space-y-1.5 pt-1">
                          <textarea
                            rows={2}
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Ghi chú mẹo chơi hoặc kế hoạch mở khóa..."
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 cursor-pointer"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveNote(game.id)}
                              className="px-3 py-1 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-[11px] font-bold cursor-pointer"
                            >
                              Lưu Ghi Chú
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenNote(game.id)}
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-400 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <NotebookPen className="w-3.5 h-3.5" />
                        {savedNote ? 'Sửa Ghi Chú' : 'Ghi Chú'}
                      </button>

                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => onPlayGame?.(game)}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Chơi Ngay
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const res = unlockMinigameEarly(game.id);
                            onStateChange(res.nextState);
                            onNotify(res.message, res.ok ? 'ok' : 'err');
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            canAfford
                              ? 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          Mở ({curMeta?.emoji} {game.unlockCost.amount.toLocaleString('vi-VN')})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="text-xs text-slate-500 tabular-nums">
                Trang <strong>{safePage}</strong> / {totalPages} · Hiển thị {pagedGames.length} trên tổng {filteredGames.length} minigame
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
        </>
      )}
    </div>
  );
};

