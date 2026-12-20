import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Filter,
  Gift,
  Grid2x2,
  Heart,
  History,
  Layers,
  List,
  Lock,
  Package,
  RefreshCw,
  Repeat,
  Save,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import {
  SCARLET_CHEST_DEFS,
  SCARLET_COLLECTION_SETS,
  SCARLET_DAILY_LOGIN_30,
  SCARLET_ECONOMY_ACHIEVEMENTS,
  SCARLET_EXCHANGE_RECIPES,
  SCARLET_INVENTORY_CATEGORIES,
  SCARLET_ITEM_DATABASE,
  SCARLET_ITEMS_BY_ID,
  SCARLET_RARITY_META,
  SCARLET_SEASONAL_EVENTS,
  SCARLET_SHOP_ZONES,
  type ScarletCurrencyKind,
  type ScarletInventoryCategory,
  type ScarletItemDef,
  type ScarletRarity,
  type ScarletShopZoneId,
} from '../../data/scarletEconomyData';
import { getLocalDateKey } from '../../data/entertainmentData';
import { triggerCandyFireworksConfetti } from '../../utils/confetti';
import type { ScarletKingdomState } from '../../utils/scarletKingdomStore';
import {
  applyEquipmentLoadoutPreset,
  bulkBuyScarletShopItems,
  bulkSellScarletInventoryItems,
  buyScarletShopItem,
  canSellInventoryItem,
  claimCollectionCompletionReward,
  claimDailyCompletionChest,
  claimDailyLoginReward,
  claimEcoDailyQuest,
  claimEconomyAchievement,
  claimEcoWeeklyQuest,
  claimSeasonalEventReward,
  deleteEquipmentLoadoutPreset,
  deleteInventoryFilterPreset,
  exchangeScarletItems,
  getEconomyAchievementProgress,
  getExchangeEligiblePool,
  getRotatingShopCountdownMs,
  getRotatingShopItemIds,
  getTotalInventoryStats,
  giftScarletItem,
  isSecretShopUnlocked,
  markAllEconomyNotificationsRead,
  openScarletChest,
  saveEquipmentLoadoutPreset,
  saveInventoryFilterPreset,
  sellScarletInventoryItem,
  setDailyLoginCycleLength,
  toggleEquipScarletItem,
  toggleFavoriteScarletItem,
  toggleLockScarletItem,
  toggleShowcaseScarletItem,
  useScarletInventoryItem,
  type ChestOpenResult,
  type ScarletEconomyState,
  type ScarletInventorySortMode,
  type ScarletRewardType,
} from '../../utils/scarletEconomyStore';

export type ScarletEconomyTabView = 'rewards' | 'shop' | 'inventory' | 'collection';

interface ScarletEconomyPanelsProps {
  activePanel: ScarletEconomyTabView;
  kingdom: ScarletKingdomState;
  economy: ScarletEconomyState;
  onFeedback: (msg: string, tone?: 'ok' | 'err') => void;
}

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function formatCurrencyLabel(kind: ScarletCurrencyKind, amount: number): string {
  if (kind === 'scarletCoins') return `${amount.toLocaleString()} Scarlet Coins`;
  if (kind === 'royalGems') return `${amount.toLocaleString()} Royal Gems`;
  return `${amount.toLocaleString()} Vé Sự Kiện`;
}

function formatCurrencyShort(kind: ScarletCurrencyKind, amount: number): string {
  if (kind === 'scarletCoins') return `🪙 ${amount.toLocaleString()}`;
  if (kind === 'royalGems') return `💎 ${amount.toLocaleString()}`;
  return `🎫 ${amount.toLocaleString()}`;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/* =========================================================================
   1. REWARD CENTER PANEL
   ========================================================================= */
const ScarletRewardCenterPanel: React.FC<{
  kingdom: ScarletKingdomState;
  economy: ScarletEconomyState;
  onFeedback: (msg: string, tone?: 'ok' | 'err') => void;
}> = ({ kingdom, economy, onFeedback }) => {
  const [subTab, setSubTab] = useState<'daily' | 'quests' | 'achievements' | 'events' | 'history'>('daily');
  const [histQuery, setHistQuery] = useState('');
  const [histType, setHistType] = useState<'ALL' | ScarletRewardType>('ALL');
  const [histRarity, setHistRarity] = useState<'ALL' | ScarletRarity>('ALL');

  const todayKey = getLocalDateKey();
  const alreadyClaimedToday = economy.dailyLogin.lastClaimDateKey === todayKey;
  const cycleLength = economy.dailyLogin.cycleLength;
  const calendarDays = SCARLET_DAILY_LOGIN_30.slice(0, cycleLength);
  const claimedSet = new Set(economy.dailyLogin.claimedDays.filter((d) => d <= cycleLength));
  const nextClaimDay = claimedSet.size >= cycleLength ? 1 : claimedSet.size + 1;

  const filteredHistory = useMemo(() => {
    const q = histQuery.trim().toLowerCase();
    return economy.rewardHistory.filter((entry) => {
      if (histType !== 'ALL' && entry.type !== histType) return false;
      if (histRarity !== 'ALL' && entry.rarity !== histRarity) return false;
      if (q) {
        const hay = `${entry.title} ${entry.source} ${entry.type} ${entry.gameId || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [economy.rewardHistory, histQuery, histRarity, histType]);

  const allDailyQuestsClaimed = economy.ecoDailyQuests.every((q) => q.claimed);
  const completedDailyCount = economy.ecoDailyQuests.filter((q) => q.claimed).length;

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-rose-500/20 pb-3">
        {[
          { id: 'daily' as const, label: 'Điểm Danh 7/14/30 Ngày' },
          { id: 'quests' as const, label: 'Nhiệm Vụ Ngày & Tuần' },
          { id: 'achievements' as const, label: 'Thành Tựu & Lên Cấp' },
          { id: 'events' as const, label: 'Sự Kiện (Limited)' },
          { id: 'history' as const, label: `Lịch Sử Thưởng (${economy.rewardHistory.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              subTab === t.id
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-zinc-900/80 text-zinc-300 hover:text-white border border-zinc-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1A. DAILY LOGIN CALENDAR */}
      {subTab === 'daily' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-xl border border-amber-500/25 bg-zinc-950/90 p-5">
            <div>
              <h3 className="text-lg font-bold text-amber-200">Lịch Điểm Danh Hằng Ngày</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Chuỗi đăng nhập: <span className="text-amber-300 font-semibold tabular-nums">{economy.dailyLogin.streakCount} ngày</span> · Đã nhận{' '}
                <span className="text-rose-200 font-semibold tabular-nums">{claimedSet.size}/{cycleLength}</span> ngày trong chu kỳ hiện tại · Tự động chuyển thẳng vào Infinite Inventory.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900 p-1">
                {([7, 14, 30] as const).map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setDailyLoginCycleLength(len)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      cycleLength === len ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {len} Ngày
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={alreadyClaimedToday}
                onClick={() => {
                  const res = claimDailyLoginReward();
                  if (res.ok) onFeedback(`Điểm danh Ngày ${res.day} thành công! Quà đã vào Kho Vô Hạn.`, 'ok');
                  else onFeedback(res.reason || 'Không thể điểm danh.', 'err');
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  alreadyClaimedToday
                    ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 to-rose-600 text-white hover:brightness-110'
                }`}
              >
                {alreadyClaimedToday ? 'Đã Nhận Hôm Nay' : `Nhận Quà Ngày ${nextClaimDay}`}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {calendarDays.map((step) => {
              const isClaimed = claimedSet.has(step.day);
              const isTodayTarget = !alreadyClaimedToday && step.day === nextClaimDay;
              const itemDef = step.itemId ? SCARLET_ITEMS_BY_ID.get(step.itemId) : undefined;
              const isMilestone = step.day === 7 || step.day === 14 || step.day === 21 || step.day === 30;
              return (
                <div
                  key={step.day}
                  className={`rounded-xl border p-3 transition-colors ${
                    isClaimed
                      ? 'border-emerald-500/40 bg-emerald-950/20'
                      : isTodayTarget
                      ? 'border-amber-400 bg-amber-950/25'
                      : isMilestone
                      ? 'border-rose-500/40 bg-rose-950/20'
                      : 'border-zinc-800 bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="font-bold text-zinc-200 tabular-nums">Ngày {step.day}</span>
                    <span>{isClaimed ? 'Đã nhận' : isTodayTarget ? 'Hôm nay' : isMilestone ? 'Mốc VIP' : 'Chưa mở'}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-2xl">{itemDef?.emoji || '🎁'}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{itemDef?.name || step.label}</div>
                      <div className="text-[11px] text-amber-300 tabular-nums">
                        +{step.coins} Xu · +{step.gems} Gem
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 1B. DAILY & WEEKLY QUESTS */}
      {subTab === 'quests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Daily Quests + Daily Completion Chest */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">Nhiệm Vụ Ngày (Daily Quests)</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Hoàn thành cả 6 nhiệm vụ ngày để mở Daily Completion Chest.</p>
              </div>
              <span className="text-xs font-bold text-amber-300 tabular-nums">
                {completedDailyCount}/6 xong
              </span>
            </div>

            {/* Daily Completion Chest Banner */}
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/25 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🩸</span>
                <div>
                  <div className="text-sm font-bold text-rose-100">Daily Completion Chest</div>
                  <div className="text-xs text-zinc-300">Scarlet Chest x1 · +300 Scarlet Coins · +5 Royal Gems</div>
                </div>
              </div>
              <button
                type="button"
                disabled={economy.dailyCompletionChestClaimed || !allDailyQuestsClaimed}
                onClick={() => {
                  const res = claimDailyCompletionChest();
                  if (res.ok) {
                    triggerCandyFireworksConfetti({ variant: 'gift' });
                    onFeedback('Đã nhận Daily Completion Chest vào kho!', 'ok');
                  }
                  else onFeedback(res.reason || 'Chưa đủ điều kiện.', 'err');
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                  economy.dailyCompletionChestClaimed
                    ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                    : allDailyQuestsClaimed
                    ? 'bg-rose-600 text-white hover:bg-rose-500'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                {economy.dailyCompletionChestClaimed ? 'Đã Nhận' : 'Mở Rương Ngày'}
              </button>
            </div>

            <div className="space-y-2.5">
              {economy.ecoDailyQuests.map((q) => {
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                const rewardItem = q.rewardItemId ? SCARLET_ITEMS_BY_ID.get(q.rewardItemId) : undefined;
                const ready = q.progress >= q.target && !q.claimed;
                return (
                  <div key={q.id} className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-zinc-100">{q.title}</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 tabular-nums">
                        Tiến độ: {q.progress}/{q.target} · +{q.rewardCoins} Xu · +{q.rewardGems} Gem
                        {rewardItem ? ` · ${rewardItem.emoji} ${rewardItem.name}` : ''}
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-rose-500 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => {
                        const res = claimEcoDailyQuest(q.id);
                        if (res.ok) {
                          triggerCandyFireworksConfetti({ variant: 'mission' });
                          onFeedback(`Đã nhận thưởng nhiệm vụ "${q.title}"!`, 'ok');
                        }
                        else onFeedback(res.reason || 'Chưa hoàn thành.', 'err');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                        q.claimed
                          ? 'bg-emerald-950/60 text-emerald-300'
                          : ready
                          ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                          : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      {q.claimed ? 'Đã nhận' : 'Nhận'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly Quests */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">Nhiệm Vụ Tuần (Weekly Quests)</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Chu kỳ {economy.ecoWeeklyKey} · Thưởng Royal Gems & Rương Cao Cấp.</p>
              </div>
              <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            </div>

            <div className="space-y-3">
              {economy.ecoWeeklyQuests.map((q) => {
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                const rewardItem = q.rewardItemId ? SCARLET_ITEMS_BY_ID.get(q.rewardItemId) : undefined;
                const ready = q.progress >= q.target && !q.claimed;
                return (
                  <div key={q.id} className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-zinc-100">{q.title}</div>
                        <div className="text-xs text-amber-300 mt-1 tabular-nums">
                          +{q.rewardCoins} Scarlet Coins · +{q.rewardGems} Royal Gems
                          {rewardItem ? ` · ${rewardItem.emoji} ${rewardItem.name}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          const res = claimEcoWeeklyQuest(q.id);
                          if (res.ok) {
                            triggerCandyFireworksConfetti({ variant: 'mission' });
                            onFeedback(`Đã nhận thưởng tuần: ${q.title}!`, 'ok');
                          }
                          else onFeedback(res.reason || 'Chưa đạt yêu cầu.', 'err');
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                          q.claimed
                            ? 'bg-emerald-950/60 text-emerald-300'
                            : ready
                            ? 'bg-rose-600 text-white hover:bg-rose-500'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        {q.claimed ? 'Đã nhận' : 'Nhận Thưởng'}
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-400 tabular-nums">
                      <div className="flex-1 h-2 rounded-full bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-amber-500 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span>
                        {q.progress}/{q.target}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Minigame Reward Types Quick Reference */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3.5 text-xs text-zinc-300 space-y-1.5">
              <div className="font-semibold text-zinc-100">Cơ Chế Phần Thưởng Thống Nhất Toàn Minigame</div>
              <div>· <span className="text-amber-300 font-medium">First Clear</span>: Thưởng 1 lần đầu (+80 Xu, +2 Gems, Rương & Key Item khu vực).</div>
              <div>· <span className="text-sky-300 font-medium">Replay Reward</span>: Rơi vật phẩm chơi lại (tối đa 5 lượt rơi đồ/game/ngày).</div>
              <div>· <span className="text-purple-300 font-medium">Perfect Clear</span>: Tỉnh táo ≥ 80% + không dùng gợi ý (+140 Xu, +3 Gems, Rương Vàng/Scarlet).</div>
              <div>· <span className="text-rose-300 font-medium">Secret Reward</span>: Mở kết cục Secret/True nhận kho báu ẩn độc quyền.</div>
            </div>
          </div>
        </div>
      )}

      {/* 1C. ACHIEVEMENTS & LEVEL UP HISTORY */}
      {subTab === 'achievements' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-base font-bold text-white">Thành Tựu Kinh Tế & Kho Vô Hạn</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SCARLET_ECONOMY_ACHIEVEMENTS.map((ach) => {
                const progress = getEconomyAchievementProgress(ach.metric, kingdom, economy);
                const claimed = economy.claimedEcoAchievementIds.includes(ach.id);
                const ready = progress >= ach.target && !claimed;
                const pct = Math.min(100, Math.round((progress / ach.target) * 100));
                const rewardItem = ach.rewardItemId ? SCARLET_ITEMS_BY_ID.get(ach.rewardItemId) : undefined;
                return (
                  <div key={ach.id} className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">
                          {ach.emoji} {ach.title}
                        </span>
                        <span className="text-xs text-zinc-400 tabular-nums">
                          {Math.min(progress, ach.target)}/{ach.target}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">{ach.desc}</p>
                      <div className="mt-2 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                        <div className="h-full bg-amber-400" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
                      <span className="text-[11px] text-amber-300 tabular-nums">
                        +{ach.rewardCoins} Xu · +{ach.rewardGems} Gem{rewardItem ? ` · ${rewardItem.emoji}` : ''}
                      </span>
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          const res = claimEconomyAchievement(ach.id);
                          if (res.ok) onFeedback(`Đã nhận thành tựu ${ach.title}!`, 'ok');
                          else onFeedback(res.reason || 'Chưa đạt mốc.', 'err');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                          claimed
                            ? 'bg-emerald-950/60 text-emerald-300'
                            : ready
                            ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        {claimed ? 'Đã lưu vĩnh viễn' : 'Nhận'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Level Up History */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Lịch Sử Tăng Cấp (Lv.{kingdom.level})</h3>
              <span className="text-xs text-zinc-400 tabular-nums">{economy.levelUpHistory.length} mốc</span>
            </div>
            <p className="text-xs text-zinc-400">
              Mỗi lần lên cấp tự động thưởng Scarlet Coins, Royal Gems và Rương (mốc Lv.5/Lv.10 tặng Royal & Legendary Chest).
            </p>
            {economy.levelUpHistory.length === 0 ? (
              <div className="text-xs text-zinc-500 py-8 text-center">
                Hoàn thành minigame hoặc nhận thưởng để tăng cấp và ghi lại lịch sử tại đây.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {economy.levelUpHistory.map((lvl) => {
                  const item = lvl.rewardItemId ? SCARLET_ITEMS_BY_ID.get(lvl.rewardItemId) : undefined;
                  return (
                    <div key={lvl.id} className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5 text-xs">
                      <div className="flex items-center justify-between font-semibold text-amber-200">
                        <span>
                          Lv.{lvl.fromLevel} → Lv.{lvl.toLevel}
                        </span>
                        <span className="text-[11px] text-zinc-500 font-normal">{formatTime(lvl.timestamp)}</span>
                      </div>
                      <div className="text-zinc-300 mt-1 tabular-nums">
                        +{lvl.rewardCoins} Xu · +{lvl.rewardGems} Gems {item ? `· ${item.emoji} ${item.name}` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 1D. SEASONAL EVENTS */}
      {subTab === 'events' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-500/25 bg-zinc-950/90 p-4 text-xs text-zinc-300">
            Vật phẩm sự kiện được đánh dấu <strong className="text-amber-300">LIMITED / Event Exclusive</strong>. Khi sự kiện kết thúc, toàn bộ vật phẩm bạn đã nhận vẫn được <strong className="text-emerald-300">lưu vĩnh viễn trong Infinite Inventory</strong>.
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SCARLET_SEASONAL_EVENTS.map((ev) => {
              const claimed = economy.claimedEventIds.includes(ev.id);
              const unlocked = kingdom.completedGameIds.length >= ev.requiredMinigames;
              const item = SCARLET_ITEMS_BY_ID.get(ev.rewardItemId);
              return (
                <div key={ev.id} className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-amber-300 font-semibold">
                      <span>LIMITED · EVENT EXCLUSIVE</span>
                      <span className="tabular-nums text-zinc-400">
                        {Math.min(kingdom.completedGameIds.length, ev.requiredMinigames)}/{ev.requiredMinigames} game
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1.5">
                      {ev.emoji} {ev.title}
                    </h4>
                    <p className="text-xs text-zinc-400 mt-1">{ev.themeDesc}</p>
                    <div className="mt-3 rounded-lg bg-zinc-900/90 border border-zinc-800 p-2.5 text-xs text-zinc-200 space-y-1">
                      <div>Quà vĩnh viễn: {item?.emoji} <strong>{item?.name}</strong></div>
                      <div className="text-amber-300 tabular-nums">
                        +{ev.rewardCoins} Xu · +{ev.rewardGems} Gems · +{ev.rewardTokens} Vé Sự Kiện
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={claimed || !unlocked}
                    onClick={() => {
                      const res = claimSeasonalEventReward(ev.id);
                      if (res.ok) onFeedback(`Đã nhận quà sự kiện ${ev.title}!`, 'ok');
                      else onFeedback(res.reason || 'Chưa mở khóa.', 'err');
                    }}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                      claimed
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                        : unlocked
                        ? 'bg-rose-600 text-white hover:bg-rose-500'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    {claimed ? 'Đã Lưu Vĩnh Viễn Trong Kho' : unlocked ? 'Nhận Quà Sự Kiện' : `Hoàn thành ${ev.requiredMinigames} minigame`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 1E. REWARD HISTORY */}
      {subTab === 'history' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={histQuery}
                onChange={(e) => setHistQuery(e.target.value)}
                placeholder="Tìm lịch sử theo tên phần thưởng, nguồn hoặc minigame..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-rose-500"
              />
            </div>
            <select
              value={histType}
              onChange={(e) => setHistType(e.target.value as 'ALL' | ScarletRewardType)}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
            >
              <option value="ALL">Mọi loại phần thưởng</option>
              <option value="FIRST_CLEAR">First Clear</option>
              <option value="REPLAY">Replay</option>
              <option value="PERFECT_CLEAR">Perfect Clear</option>
              <option value="SECRET">Secret Reward</option>
              <option value="DAILY_LOGIN">Daily Login</option>
              <option value="DAILY_QUEST">Daily Quest</option>
              <option value="WEEKLY_QUEST">Weekly Quest</option>
              <option value="ACHIEVEMENT">Achievement</option>
              <option value="LEVEL_UP">Level Up</option>
              <option value="EVENT">Event</option>
              <option value="CHEST">Chest</option>
              <option value="COLLECTION">Collection</option>
            </select>
            <select
              value={histRarity}
              onChange={(e) => setHistRarity(e.target.value as 'ALL' | ScarletRarity)}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
            >
              <option value="ALL">Mọi độ hiếm</option>
              {Object.values(SCARLET_RARITY_META).map((rm) => (
                <option key={rm.id} value={rm.id}>
                  {rm.label} ({rm.labelVi})
                </option>
              ))}
            </select>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 py-10 text-center text-xs text-zinc-500">
              Chưa có lịch sử nhận thưởng khớp bộ lọc.
            </div>
          ) : (
            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {filteredHistory.map((h) => {
                const rm = SCARLET_RARITY_META[h.rarity];
                return (
                  <div key={h.id} className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`font-bold ${rm.textClass}`}>{rm.label}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="font-semibold text-white">{h.title}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-400">{h.source}</span>
                      </div>
                      <div className="text-xs text-zinc-300 mt-1 flex flex-wrap items-center gap-2 tabular-nums">
                        {h.coins ? <span className="text-amber-300">+{h.coins} Xu</span> : null}
                        {h.gems ? <span className="text-sky-300">+{h.gems} Gems</span> : null}
                        {h.eventTokens ? <span className="text-purple-300">+{h.eventTokens} Vé SK</span> : null}
                        {h.items?.map((it, idx) => {
                          const d = SCARLET_ITEMS_BY_ID.get(it.itemId);
                          return (
                            <span key={`${it.itemId}-${idx}`} className="text-rose-200">
                              {d?.emoji} {d?.name || it.itemId} x{it.qty}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[11px] text-emerald-400 font-medium">Đã chuyển vào Kho Vô Hạn</div>
                      <div className="text-[11px] text-zinc-500 tabular-nums">{formatTime(h.timestamp)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   2. ITEM SHOP PANEL (10 ZONES + BULK BUY + SELL / BULK SELL + TX HISTORY)
   ========================================================================= */
const ScarletItemShopPanel: React.FC<{
  kingdom: ScarletKingdomState;
  economy: ScarletEconomyState;
  onFeedback: (msg: string, tone?: 'ok' | 'err') => void;
}> = ({ kingdom, economy, onFeedback }) => {
  const [mode, setMode] = useState<'zones' | 'sell' | 'transactions'>('zones');
  const [selectedZone, setSelectedZone] = useState<ScarletShopZoneId>('royal-market');
  const [searchQuery, setSearchQuery] = useState('');
  const [rarityFilter, setRarityFilter] = useState<'ALL' | ScarletRarity | 'LIMITED'>('ALL');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [confirmItem, setConfirmItem] = useState<{ item: ScarletItemDef; qty: number } | null>(null);
  const [previewOutfit, setPreviewOutfit] = useState<ScarletItemDef | null>(null);
  const [chestOddsId, setChestOddsId] = useState<string | null>(null);
  const [countdownMs, setCountdownMs] = useState(() => getRotatingShopCountdownMs());
  const [sellSelections, setSellSelections] = useState<Record<string, number>>({});
  const [txQuery, setTxQuery] = useState('');
  const [txKindFilter, setTxKindFilter] = useState<'ALL' | 'BUY' | 'SELL' | 'EXCHANGE' | 'GIFT'>('ALL');

  useEffect(() => {
    const id = window.setInterval(() => setCountdownMs(getRotatingShopCountdownMs()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const secretStatus = useMemo(() => isSecretShopUnlocked(kingdom, economy), [kingdom, economy]);
  const rotatingIds = useMemo(() => new Set(getRotatingShopItemIds()), []);

  const zoneItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SCARLET_ITEM_DATABASE.filter((it) => {
      if (!it.price) return false;
      if (selectedZone === 'rotating-shop') {
        if (!rotatingIds.has(it.id)) return false;
      } else {
        if (!it.shopZones.includes(selectedZone)) return false;
      }
      if (rarityFilter === 'LIMITED') {
        if (!it.isLimited) return false;
      } else if (rarityFilter !== 'ALL' && it.rarity !== rarityFilter) {
        return false;
      }
      if (q) {
        const hay = `${it.name} ${it.code} ${it.description} ${it.effectText || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rarityFilter, rotatingIds, searchQuery, selectedZone]);

  const cartEntries = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, q]) => q > 0)
        .map(([itemId, qty]) => ({ item: SCARLET_ITEMS_BY_ID.get(itemId), itemId, qty }))
        .filter((e): e is { item: ScarletItemDef; itemId: string; qty: number } => Boolean(e.item && e.item.price)),
    [cart]
  );

  const cartTotals = useMemo(() => {
    let coins = 0;
    let gems = 0;
    let tokens = 0;
    for (const e of cartEntries) {
      const c = e.item.price!.amount * e.qty;
      if (e.item.price!.currency === 'scarletCoins') coins += c;
      else if (e.item.price!.currency === 'royalGems') gems += c;
      else tokens += c;
    }
    return { coins, gems, tokens, totalItems: cartEntries.reduce((s, e) => s + e.qty, 0) };
  }, [cartEntries]);

  const sellableInventoryList = useMemo(() => {
    return Object.values(economy.inventory)
      .map((rec) => ({
        rec,
        def: SCARLET_ITEMS_BY_ID.get(rec.itemId),
        check: canSellInventoryItem(rec.itemId, economy),
      }))
      .filter((x): x is { rec: typeof x.rec; def: ScarletItemDef; check: typeof x.check } => Boolean(x.def))
      .sort((a, b) => Number(b.check.allowed) - Number(a.check.allowed) || b.def.sellValue - a.def.sellValue);
  }, [economy]);

  const selectedSellPreview = useMemo(() => {
    let totalCoins = 0;
    let totalCount = 0;
    const entries: Array<{ itemId: string; qty: number }> = [];
    for (const [itemId, qty] of Object.entries(sellSelections)) {
      if (qty <= 0) continue;
      const def = SCARLET_ITEMS_BY_ID.get(itemId);
      const check = canSellInventoryItem(itemId, economy);
      if (!def || !check.allowed) continue;
      const clamped = Math.min(qty, check.maxSellable);
      if (clamped > 0) {
        totalCoins += def.sellValue * clamped;
        totalCount += clamped;
        entries.push({ itemId, qty: clamped });
      }
    }
    return { totalCoins, totalCount, entries };
  }, [economy, sellSelections]);

  const filteredTransactions = useMemo(() => {
    const q = txQuery.trim().toLowerCase();
    return economy.transactionHistory.filter((tx) => {
      if (txKindFilter === 'BUY' && tx.kind !== 'BUY' && tx.kind !== 'BULK_BUY') return false;
      if (txKindFilter === 'SELL' && tx.kind !== 'SELL' && tx.kind !== 'BULK_SELL') return false;
      if (txKindFilter === 'EXCHANGE' && tx.kind !== 'EXCHANGE') return false;
      if (txKindFilter === 'GIFT' && tx.kind !== 'GIFT') return false;
      if (q && !`${tx.title} ${tx.recipient || ''} ${tx.note || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [economy.transactionHistory, txKindFilter, txQuery]);

  const currentZoneMeta = SCARLET_SHOP_ZONES.find((z) => z.id === selectedZone)!;

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-500/20 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('zones')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
              mode === 'zones' ? 'bg-rose-600 text-white' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
            }`}
          >
            10 Phân Khu Cửa Hàng
          </button>
          <button
            type="button"
            onClick={() => setMode('sell')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
              mode === 'sell' ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
            }`}
          >
            Bán & Thanh Lý (Sell / Bulk Sell)
          </button>
          <button
            type="button"
            onClick={() => setMode('transactions')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
              mode === 'transactions' ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
            }`}
          >
            Lịch Sử Giao Dịch ({economy.transactionHistory.length})
          </button>
        </div>

        {/* Live Balances */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums text-zinc-200">
          <span>🪙 {kingdom.horrorCoins.toLocaleString()} Scarlet Coins</span>
          <span className="text-zinc-600">·</span>
          <span>💎 {kingdom.soulShards.toLocaleString()} Royal Gems</span>
          <span className="text-zinc-600">·</span>
          <span>🎫 {economy.eventTokens.toLocaleString()} Vé Sự Kiện</span>
        </div>
      </div>

      {/* MODE 1: 10 SHOP ZONES */}
      {mode === 'zones' && (
        <div className="space-y-4">
          {/* 10 Zone Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {SCARLET_SHOP_ZONES.map((z) => {
              const active = selectedZone === z.id;
              const lockedSecret = z.id === 'secret-shop' && !secretStatus.unlocked;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZone(z.id)}
                  className={`rounded-xl border p-2.5 text-left transition-colors ${
                    active
                      ? 'border-rose-500 bg-rose-950/40 text-white'
                      : 'border-zinc-800 bg-zinc-950/80 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-bold">
                    <span className="truncate">
                      {z.emoji} {z.name}
                    </span>
                    {lockedSecret && <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate mt-0.5">{z.nameVi}</div>
                </button>
              );
            })}
          </div>

          {/* Zone Header Banner */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                {currentZoneMeta.emoji} {currentZoneMeta.name} — {currentZoneMeta.nameVi}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">{currentZoneMeta.desc}</p>
            </div>
            {selectedZone === 'rotating-shop' && (
              <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold tabular-nums">
                <Clock className="w-4 h-4" />
                <span>Làm mới sau: {formatCountdown(countdownMs)}</span>
              </div>
            )}
            {selectedZone === 'secret-shop' && (
              <div className={`text-xs font-semibold ${secretStatus.unlocked ? 'text-emerald-300' : 'text-amber-300'}`}>
                {secretStatus.reason}
              </div>
            )}
          </div>

          {/* Search + Rarity Filter + Bulk Cart Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm vật phẩm trong phân khu..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-rose-500"
              />
            </div>
            <select
              value={rarityFilter}
              onChange={(e) => setRarityFilter(e.target.value as 'ALL' | ScarletRarity | 'LIMITED')}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
            >
              <option value="ALL">Mọi độ hiếm</option>
              {Object.values(SCARLET_RARITY_META).map((rm) => (
                <option key={rm.id} value={rm.id}>
                  {rm.label} ({rm.labelVi})
                </option>
              ))}
              <option value="LIMITED">LIMITED (Sự Kiện)</option>
            </select>
          </div>

          {/* Bulk Purchase Cart Bar */}
          {cartEntries.length > 0 && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-xs text-amber-100 space-y-0.5">
                <div className="font-bold flex items-center gap-1.5">
                  <ShoppingCart className="w-4 h-4 text-amber-400" />
                  Giỏ Mua Hàng Loạt ({cartTotals.totalItems} vật phẩm)
                </div>
                <div className="text-amber-200/90 tabular-nums">
                  Tổng: {cartTotals.coins > 0 ? `🪙 ${cartTotals.coins.toLocaleString()} ` : ''}
                  {cartTotals.gems > 0 ? `💎 ${cartTotals.gems.toLocaleString()} ` : ''}
                  {cartTotals.tokens > 0 ? `🎫 ${cartTotals.tokens.toLocaleString()}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCart({})}
                  className="px-3 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white border border-zinc-700"
                >
                  Xóa giỏ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = bulkBuyScarletShopItems(cartEntries.map((e) => ({ itemId: e.itemId, qty: e.qty })));
                    if (res.ok) {
                      setCart({});
                      onFeedback(`Mua hàng loạt thành công ${res.boughtCount} vật phẩm vào Kho Vô Hạn!`, 'ok');
                    } else {
                      onFeedback(res.reason || 'Không đủ tiền tệ.', 'err');
                    }
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-zinc-950 hover:bg-amber-400 whitespace-nowrap"
                >
                  Thanh Toán Giỏ Hàng
                </button>
              </div>
            </div>
          )}

          {/* Outfit Preview Banner when in Outfit Shop */}
          {selectedZone === 'outfit-shop' && previewOutfit && (
            <div className="rounded-xl border border-rose-500/40 bg-zinc-950 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-xl flex items-center justify-center text-4xl border border-white/15 shrink-0"
                  style={{ background: `radial-gradient(circle, ${previewOutfit.accentHex || '#9f1239'}55, #09090b)` }}
                >
                  {previewOutfit.emoji}
                </div>
                <div>
                  <div className="text-xs text-rose-300 font-semibold">Xem Trước Trang Phục (Outfit Preview)</div>
                  <div className="text-base font-bold text-white">{previewOutfit.name}</div>
                  <p className="text-xs text-zinc-400 mt-0.5">{previewOutfit.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOutfit(null)}
                className="px-3 py-1.5 rounded-lg text-xs border border-zinc-700 text-zinc-300 hover:text-white self-start sm:self-center"
              >
                Đóng xem trước
              </button>
            </div>
          )}

          {/* Secret Shop Locked State */}
          {selectedZone === 'secret-shop' && !secretStatus.unlocked ? (
            <div className="rounded-xl border border-amber-500/30 bg-zinc-950/90 py-12 px-6 text-center space-y-2">
              <Lock className="w-8 h-8 text-amber-400 mx-auto" />
              <div className="text-base font-bold text-white">Cửa Hàng Bí Mật Đang Niêm Phong</div>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">{secretStatus.reason}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {zoneItems.map((item) => {
                const rm = SCARLET_RARITY_META[item.rarity];
                const ownedQty = economy.inventory[item.id]?.quantity || 0;
                const inCartQty = cart[item.id] || 0;
                const isChest = Boolean(SCARLET_CHEST_DEFS[item.id]);
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border bg-zinc-950/90 p-4 flex flex-col justify-between gap-3 ${rm.borderClass}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl shrink-0">
                            {item.emoji}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white truncate">{item.name}</div>
                            <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 flex-wrap">
                              <span className={`font-semibold ${rm.textClass}`}>{rm.label}</span>
                              {item.isLimited && (
                                <>
                                  <span>·</span>
                                  <span className="text-amber-300 font-semibold">LIMITED</span>
                                </>
                              )}
                              <span>·</span>
                              <span className="tabular-nums">Đang có: {ownedQty}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-400 leading-relaxed">{item.description}</p>
                      {item.effectText && (
                        <div className="text-[11px] text-emerald-300">Công dụng: {item.effectText}</div>
                      )}
                      {item.usageScope && (
                        <div className="text-[11px] text-zinc-500">Phạm vi: {item.usageScope}</div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-zinc-800/80 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-amber-300 tabular-nums">
                          {formatCurrencyShort(item.price!.currency, item.price!.amount)}
                        </span>
                        <div className="flex items-center gap-2">
                          {item.category === 'outfit' && (
                            <button
                              type="button"
                              onClick={() => setPreviewOutfit(item)}
                              className="text-[11px] text-rose-300 hover:text-rose-200 underline"
                            >
                              Xem trước
                            </button>
                          )}
                          {isChest && (
                            <button
                              type="button"
                              onClick={() => setChestOddsId(item.id)}
                              className="text-[11px] text-sky-300 hover:text-sky-200 underline"
                            >
                              Tỷ lệ rơi
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmItem({ item, qty: 1 })}
                          className="flex-1 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-500 transition-colors"
                        >
                          Mua Ngay
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => ({ ...prev, [item.id]: Math.min(99, (prev[item.id] || 0) + 1) }))
                          }
                          className="px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-900 border border-zinc-700 text-zinc-200 hover:border-amber-400 whitespace-nowrap tabular-nums"
                        >
                          + Giỏ{inCartQty > 0 ? ` (${inCartQty})` : ''}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: SELL & BULK SELL */}
      {mode === 'sell' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">Bán & Thanh Lý Vật Phẩm (Sell / Bulk Sell)</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Hệ thống tự động bảo vệ 100% <strong className="text-amber-300">Key Item</strong>, vật phẩm đang <strong className="text-amber-300">Khóa (LOCK)</strong>, đồ không thể bán và bản cuối cùng đang trang bị.
              </p>
            </div>
            {selectedSellPreview.totalCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  const res = bulkSellScarletInventoryItems(selectedSellPreview.entries);
                  if (res.ok) {
                    setSellSelections({});
                    onFeedback(
                      `Đã bán ${res.soldTotal} vật phẩm, nhận +${res.earnedCoins?.toLocaleString()} Scarlet Coins!`,
                      'ok'
                    );
                  } else {
                    onFeedback(res.reason || 'Không thể bán.', 'err');
                  }
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-zinc-950 hover:bg-amber-400 whitespace-nowrap tabular-nums"
              >
                Bán {selectedSellPreview.totalCount} Món (+{selectedSellPreview.totalCoins.toLocaleString()} Xu)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sellableInventoryList.map(({ rec, def, check }) => {
              const chosenQty = sellSelections[rec.itemId] || 0;
              return (
                <div
                  key={rec.itemId}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                    check.allowed ? 'border-zinc-800 bg-zinc-950/90' : 'border-zinc-900 bg-zinc-950/40 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl">{def.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{def.name}</div>
                        <div className="text-[11px] text-zinc-400 tabular-nums">
                          Có x{rec.quantity} · Giá bán: 🪙 {def.sellValue}/cái
                        </div>
                      </div>
                    </div>
                    {rec.locked && <Lock className="w-4 h-4 text-amber-400 shrink-0" />}
                  </div>

                  {check.allowed ? (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSellSelections((p) => ({
                              ...p,
                              [rec.itemId]: Math.max(0, (p[rec.itemId] || 0) - 1),
                            }))
                          }
                          className="w-7 h-7 rounded bg-zinc-900 border border-zinc-700 text-xs text-white"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-amber-300 tabular-nums">
                          {chosenQty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSellSelections((p) => ({
                              ...p,
                              [rec.itemId]: Math.min(check.maxSellable, (p[rec.itemId] || 0) + 1),
                            }))
                          }
                          className="w-7 h-7 rounded bg-zinc-900 border border-zinc-700 text-xs text-white"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSellSelections((p) => ({ ...p, [rec.itemId]: check.maxSellable }))
                          }
                          className="px-2 py-1 rounded bg-zinc-800 text-[11px] text-zinc-300 hover:text-white"
                        >
                          Tối đa ({check.maxSellable})
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const qtyToSell = chosenQty > 0 ? chosenQty : 1;
                          const res = sellScarletInventoryItem(rec.itemId, qtyToSell);
                          if (res.ok) {
                            setSellSelections((p) => ({ ...p, [rec.itemId]: 0 }));
                            onFeedback(
                              `Đã bán ${def.name} x${qtyToSell} nhận +${res.earnedCoins?.toLocaleString()} Xu!`,
                              'ok'
                            );
                          } else {
                            onFeedback(res.reason || 'Không thể bán.', 'err');
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-500 whitespace-nowrap"
                      >
                        Bán
                      </button>
                    </div>
                  ) : (
                    <div className="text-[11px] text-amber-300/90 pt-1">{check.reason}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 3: TRANSACTION HISTORY */}
      {mode === 'transactions' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={txQuery}
                onChange={(e) => setTxQuery(e.target.value)}
                placeholder="Tìm giao dịch theo tên vật phẩm hoặc người nhận..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 pl-9 pr-3 py-2 text-xs text-white"
              />
            </div>
            <select
              value={txKindFilter}
              onChange={(e) => setTxKindFilter(e.target.value as typeof txKindFilter)}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
            >
              <option value="ALL">Mọi giao dịch</option>
              <option value="BUY">Mua / Bulk Buy</option>
              <option value="SELL">Bán / Bulk Sell</option>
              <option value="EXCHANGE">Quy đổi (Exchange)</option>
              <option value="GIFT">Gửi tặng (Gift)</option>
            </select>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 py-10 text-center text-xs text-zinc-500">
              Chưa có giao dịch nào.
            </div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filteredTransactions.map((tx) => {
                const isSell = tx.kind === 'SELL' || tx.kind === 'BULK_SELL';
                const isBuy = tx.kind === 'BUY' || tx.kind === 'BULK_BUY';
                return (
                  <div
                    key={tx.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">
                        {tx.kind} · {tx.title}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">
                        {tx.note ? `Ghi chú: "${tx.note}" · ` : ''}
                        Trạng thái: {tx.status} · {formatTime(tx.timestamp)}
                      </div>
                    </div>
                    <div
                      className={`text-xs font-bold tabular-nums ${
                        isSell ? 'text-emerald-400' : isBuy ? 'text-rose-300' : 'text-sky-300'
                      }`}
                    >
                      {tx.amount > 0
                        ? `${isSell ? '+' : '-'}${formatCurrencyLabel(tx.currency, tx.amount)}`
                        : 'Hoàn tất'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PURCHASE CONFIRMATION MODAL */}
      {confirmItem && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/35 bg-zinc-950 p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{confirmItem.item.emoji}</span>
                <div>
                  <h4 className="text-base font-bold text-white">Xác Nhận Mua Vật Phẩm</h4>
                  <div className="text-xs text-zinc-400">{confirmItem.item.name}</div>
                </div>
              </div>
              <button type="button" onClick={() => setConfirmItem(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-300">{confirmItem.item.description}</p>

            <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 p-3">
              <span className="text-xs text-zinc-300">Số lượng mua:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmItem((c) => (c ? { ...c, qty: Math.max(1, c.qty - 1) } : null))}
                  className="w-7 h-7 rounded bg-zinc-800 text-white font-bold"
                >
                  -
                </button>
                <span className="w-8 text-center text-sm font-bold text-white tabular-nums">{confirmItem.qty}</span>
                <button
                  type="button"
                  onClick={() => setConfirmItem((c) => (c ? { ...c, qty: Math.min(99, c.qty + 1) } : null))}
                  className="w-7 h-7 rounded bg-zinc-800 text-white font-bold"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmItem((c) => (c ? { ...c, qty: 5 } : null))}
                  className="px-2 py-1 rounded bg-zinc-800 text-[11px] text-amber-300"
                >
                  x5
                </button>
              </div>
            </div>

            {(() => {
              const curKind = confirmItem.item.price!.currency;
              const totalPrice = confirmItem.item.price!.amount * confirmItem.qty;
              const currentBal =
                curKind === 'scarletCoins'
                  ? kingdom.horrorCoins
                  : curKind === 'royalGems'
                  ? kingdom.soulShards
                  : economy.eventTokens;
              const afterBal = currentBal - totalPrice;
              return (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-xs space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Tổng thanh toán:</span>
                    <span className="font-bold text-amber-300">{formatCurrencyLabel(curKind, totalPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Số dư hiện tại:</span>
                    <span className="text-zinc-200">{formatCurrencyLabel(curKind, currentBal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Số dư sau khi mua:</span>
                    <span className={afterBal >= 0 ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                      {afterBal >= 0 ? formatCurrencyLabel(curKind, afterBal) : 'Không đủ số dư'}
                    </span>
                  </div>
                </div>
              );
            })()}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-zinc-300 border border-zinc-700 hover:text-white"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = buyScarletShopItem(confirmItem.item.id, confirmItem.qty);
                  if (res.ok) {
                    onFeedback(
                      `Đã mua ${confirmItem.item.name} x${confirmItem.qty} và lưu vào Infinite Inventory!`,
                      'ok'
                    );
                    setConfirmItem(null);
                  } else {
                    onFeedback(res.reason || 'Giao dịch thất bại.', 'err');
                  }
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-500"
              >
                Xác Nhận Mua
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHEST DROP ODDS PREVIEW MODAL */}
      {chestOddsId && SCARLET_CHEST_DEFS[chestOddsId] && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          {(() => {
            const chest = SCARLET_CHEST_DEFS[chestOddsId];
            const totalW = chest.dropPool.reduce((s, d) => s + d.weight, 0);
            return (
              <div className="w-full max-w-md rounded-2xl border border-amber-500/35 bg-zinc-950 p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-bold text-white">
                      {chest.emoji} Tỷ Lệ Rơi — {chest.name}
                    </h4>
                    <p className="text-xs text-zinc-400 mt-0.5">{chest.description}</p>
                  </div>
                  <button type="button" onClick={() => setChestOddsId(null)} className="text-zinc-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 text-xs text-amber-200 tabular-nums">
                  Chắc chắn nhận: 🪙 {chest.guaranteedCoins[0]}–{chest.guaranteedCoins[1]} Scarlet Coins
                  {chest.guaranteedGems ? ` · 💎 ${chest.guaranteedGems[0]}–${chest.guaranteedGems[1]} Royal Gems` : ''} · Quay {chest.rollCount} lượt vật phẩm (giữ toàn bộ bản sao trùng lặp).
                </div>
                <div className="space-y-1.5">
                  {chest.dropPool.map((entry, idx) => {
                    const pct = ((entry.weight / totalW) * 100).toFixed(1);
                    const def = entry.itemId ? SCARLET_ITEMS_BY_ID.get(entry.itemId) : undefined;
                    const rm = def ? SCARLET_RARITY_META[def.rarity] : SCARLET_RARITY_META.COMMON;
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-xs"
                      >
                        <span className="text-zinc-200">
                          {def?.emoji} {entry.label} <span className={`ml-1 ${rm.textClass}`}>({rm.label})</span>
                        </span>
                        <span className="font-bold text-amber-300 tabular-nums">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setChestOddsId(null)}
                  className="w-full py-2 rounded-lg text-xs font-bold bg-zinc-800 text-white hover:bg-zinc-700"
                >
                  Đóng
                </button>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   3. INFINITE INVENTORY PANEL (12 CATEGORIES + GRID/LIST + FILTERS + LOADOUTS)
   ========================================================================= */
const ScarletInfiniteInventoryPanel: React.FC<{
  economy: ScarletEconomyState;
  onFeedback: (msg: string, tone?: 'ok' | 'err') => void;
}> = ({ economy, onFeedback }) => {
  const [category, setCategory] = useState<'all' | ScarletInventoryCategory>('all');
  const [rarity, setRarity] = useState<'ALL' | ScarletRarity | 'LIMITED'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'equipped' | 'unequipped' | 'favorite' | 'locked' | 'usable'>('all');
  const [sortBy, setSortBy] = useState<ScarletInventorySortMode>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [chestResult, setChestResult] = useState<ChestOpenResult | null>(null);
  const [presetName, setPresetName] = useState('');
  const [filterPresetName, setFilterPresetName] = useState('');
  const [sellQty, setSellQty] = useState(1);
  const [giftMode, setGiftMode] = useState(false);
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [giftQty, setGiftQty] = useState(1);

  const stats = useMemo(() => getTotalInventoryStats(economy), [economy]);
  const equippedSet = useMemo(() => new Set(Object.values(economy.equippedSlots).filter(Boolean)), [economy.equippedSlots]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = Object.values(economy.inventory)
      .map((rec) => ({ rec, def: SCARLET_ITEMS_BY_ID.get(rec.itemId) }))
      .filter((x): x is { rec: typeof x.rec; def: ScarletItemDef } => Boolean(x.def && x.rec.quantity > 0))
      .filter(({ rec, def }) => {
        if (category !== 'all' && def.category !== category) return false;
        if (rarity === 'LIMITED') {
          if (!def.isLimited) return false;
        } else if (rarity !== 'ALL' && def.rarity !== rarity) {
          return false;
        }
        const isEq = equippedSet.has(def.id);
        if (statusFilter === 'equipped' && !isEq) return false;
        if (statusFilter === 'unequipped' && isEq) return false;
        if (statusFilter === 'favorite' && !rec.favorite) return false;
        if (statusFilter === 'locked' && !rec.locked) return false;
        if (statusFilter === 'usable' && !def.usable) return false;
        if (q) {
          const hay = `${def.name} ${def.code} ${def.description} ${rec.sources.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    list.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.rec.lastAcquiredAt - a.rec.lastAcquiredAt;
        case 'oldest':
          return a.rec.firstAcquiredAt - b.rec.firstAcquiredAt;
        case 'rarity_desc':
          return SCARLET_RARITY_META[b.def.rarity].rank - SCARLET_RARITY_META[a.def.rarity].rank;
        case 'rarity_asc':
          return SCARLET_RARITY_META[a.def.rarity].rank - SCARLET_RARITY_META[b.def.rarity].rank;
        case 'name_asc':
          return a.def.name.localeCompare(b.def.name);
        case 'name_desc':
          return b.def.name.localeCompare(a.def.name);
        case 'qty_desc':
          return b.rec.quantity - a.rec.quantity;
        case 'qty_asc':
          return a.rec.quantity - b.rec.quantity;
        case 'value_desc':
          return b.def.sellValue - a.def.sellValue;
        case 'category':
          return a.def.category.localeCompare(b.def.category);
        default:
          return 0;
      }
    });
    return list;
  }, [category, economy.inventory, equippedSet, rarity, searchQuery, sortBy, statusFilter]);

  const paginated = filteredItems.slice(0, visibleCount);
  const selectedRec = selectedItemId ? economy.inventory[selectedItemId] : undefined;
  const selectedDef = selectedItemId ? SCARLET_ITEMS_BY_ID.get(selectedItemId) : undefined;

  return (
    <div className="space-y-4">
      {/* Infinite Inventory KPI Header */}
      <div className="rounded-xl border border-rose-500/25 bg-zinc-950/90 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">Kho Lưu Trữ Vô Hạn (Infinite Inventory · Không Giới Hạn Ô Chứa)</h3>
          <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
            Tổng bản sao: <strong className="text-amber-300">{stats.totalCopies.toLocaleString()}</strong> · Số loại: <strong className="text-white">{stats.uniqueItems}</strong> · Đang trang bị: <strong className="text-emerald-300">{stats.equippedCount}</strong> · Yêu thích: <strong className="text-rose-300">{stats.favoriteCount}</strong> · Đang khóa: <strong className="text-sky-300">{stats.lockedCount}</strong>
          </p>
        </div>

        {/* Active Boosters Summary */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300">
          {economy.activeBoosters.expPct > 0 && <span>⚡ +{economy.activeBoosters.expPct}% EXP</span>}
          {economy.activeBoosters.coinPct > 0 && <span>🪙 +{economy.activeBoosters.coinPct}% Coins</span>}
          {economy.activeBoosters.scorePct > 0 && <span>📈 +{economy.activeBoosters.scorePct}% Score</span>}
          {economy.activeBoosters.freeHints > 0 && <span>💡 {economy.activeBoosters.freeHints} Gợi ý nạp sẵn</span>}
          {economy.activeBoosters.extraSanityBoost > 0 && <span>❤️ +{economy.activeBoosters.extraSanityBoost}% Sanity nạp sẵn</span>}
        </div>
      </div>

      {/* Equipment Loadout Presets Bar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/85 p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-rose-400" />
            Trang Bị Hiện Tại & Bộ Trang Bị Lưu Sẵn (Loadout Presets)
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Tên bộ trang bị..."
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-white w-40"
            />
            <button
              type="button"
              onClick={() => {
                const res = saveEquipmentLoadoutPreset(presetName);
                if (res.ok) {
                  setPresetName('');
                  onFeedback('Đã lưu bộ trang bị vào Loadout Presets!', 'ok');
                } else {
                  onFeedback(res.reason || 'Nhập tên bộ trang bị.', 'err');
                }
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500 flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" /> Lưu Bộ
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-300">
          {Object.entries(economy.equippedSlots).length === 0 ? (
            <span className="text-zinc-500">Chưa trang bị món nào. Chọn Outfit, Accessory hoặc Cosmetic bên dưới để trang bị.</span>
          ) : (
            Object.entries(economy.equippedSlots).map(([slot, id]) => {
              const d = id ? SCARLET_ITEMS_BY_ID.get(id) : undefined;
              if (!d) return null;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedItemId(d.id)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-emerald-500/35 text-emerald-200 hover:border-emerald-400"
                >
                  {d.emoji} {d.name}
                </button>
              );
            })
          )}
        </div>

        {economy.loadoutPresets.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-800/80">
            <span className="text-[11px] text-zinc-500">Bộ đã lưu:</span>
            {economy.loadoutPresets.map((lp) => (
              <div key={lp.id} className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900 overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    applyEquipmentLoadoutPreset(lp.id);
                    onFeedback(`Đã áp dụng bộ trang bị "${lp.name}"!`, 'ok');
                  }}
                  className="px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-zinc-800"
                >
                  {lp.name}
                </button>
                <button
                  type="button"
                  onClick={() => deleteEquipmentLoadoutPreset(lp.id)}
                  className="px-1.5 py-1 text-zinc-500 hover:text-rose-400"
                  title="Xóa bộ"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 12 Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {SCARLET_INVENTORY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setCategory(cat.id);
              setVisibleCount(24);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              category === cat.id
                ? 'bg-rose-600 text-white'
                : 'bg-zinc-900/90 text-zinc-300 border border-zinc-800 hover:text-white'
            }`}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Multi-Filter, 10 Sorts, Grid/List, & Custom Saved Filter Presets */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên, mã vật phẩm, nguồn nhận..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 pl-9 pr-3 py-1.5 text-xs text-white"
            />
          </div>

          <select
            value={rarity}
            onChange={(e) => setRarity(e.target.value as typeof rarity)}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="ALL">Độ hiếm: Tất cả</option>
            {Object.values(SCARLET_RARITY_META).map((rm) => (
              <option key={rm.id} value={rm.id}>
                {rm.label}
              </option>
            ))}
            <option value="LIMITED">LIMITED</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="equipped">Đang trang bị</option>
            <option value="unequipped">Chưa trang bị</option>
            <option value="favorite">Yêu thích (Favorite)</option>
            <option value="locked">Đang khóa (Locked)</option>
            <option value="usable">Có thể dùng / Mở rương</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ScarletInventorySortMode)}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="newest">Sắp xếp: Mới nhận nhất</option>
            <option value="oldest">Sắp xếp: Cũ nhất</option>
            <option value="rarity_desc">Độ hiếm: Cao → Thấp</option>
            <option value="rarity_asc">Độ hiếm: Thấp → Cao</option>
            <option value="name_asc">Tên: A → Z</option>
            <option value="name_desc">Tên: Z → A</option>
            <option value="qty_desc">Số lượng: Nhiều → Ít</option>
            <option value="qty_asc">Số lượng: Ít → Nhiều</option>
            <option value="value_desc">Giá trị: Cao → Thấp</option>
            <option value="category">Theo danh mục</option>
          </select>

          <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-rose-600 text-white' : 'text-zinc-400'}`}
              title="Grid View"
            >
              <Grid2x2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-rose-600 text-white' : 'text-zinc-400'}`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Custom Saved Filter Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-800/80 text-xs">
          <Filter className="w-3.5 h-3.5 text-zinc-500" />
          <input
            type="text"
            value={filterPresetName}
            onChange={(e) => setFilterPresetName(e.target.value)}
            placeholder="Lưu bộ lọc tùy chỉnh..."
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-white w-40"
          />
          <button
            type="button"
            onClick={() => {
              saveInventoryFilterPreset({
                name: filterPresetName || `${category} · ${rarity}`,
                category,
                rarity,
                status: statusFilter,
                sortBy,
              });
              setFilterPresetName('');
              onFeedback('Đã lưu bộ lọc kho đồ!', 'ok');
            }}
            className="px-2.5 py-1 rounded-lg bg-zinc-800 text-[11px] text-zinc-200 hover:bg-zinc-700"
          >
            Lưu Bộ Lọc
          </button>
          {economy.filterPresets.map((fp) => (
            <div key={fp.id} className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900">
              <button
                type="button"
                onClick={() => {
                  setCategory(fp.category);
                  setRarity(fp.rarity);
                  setStatusFilter(fp.status);
                  setSortBy(fp.sortBy);
                }}
                className="px-2 py-1 text-[11px] text-sky-300 hover:text-white"
              >
                {fp.name}
              </button>
              <button
                type="button"
                onClick={() => deleteInventoryFilterPreset(fp.id)}
                className="px-1.5 py-1 text-zinc-500 hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Inventory Grid / List */}
      {paginated.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 py-12 text-center text-xs text-zinc-500">
          Không tìm thấy vật phẩm nào khớp bộ lọc hiện tại. Hãy khám phá minigame hoặc ghé Item Shop!
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {paginated.map(({ rec, def }) => {
            const rm = SCARLET_RARITY_META[def.rarity];
            const isEq = equippedSet.has(def.id);
            return (
              <button
                key={def.id}
                type="button"
                onClick={() => {
                  setSelectedItemId(def.id);
                  setSellQty(1);
                  setGiftMode(false);
                }}
                className={`rounded-xl border bg-zinc-950/90 p-3 text-left transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-2 ${rm.borderClass}`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="text-3xl">{def.emoji}</span>
                  <div className="flex items-center gap-1 text-[11px]">
                    {rec.favorite && <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />}
                    {rec.locked && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                    <span className="font-bold text-white tabular-nums">x{rec.quantity}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-white line-clamp-2">{def.name}</div>
                  <div className="text-[10px] mt-1 flex items-center gap-1 flex-wrap">
                    <span className={`font-semibold ${rm.textClass}`}>{rm.label}</span>
                    {def.isLimited && <span className="text-amber-300">· LIMITED</span>}
                    {isEq && <span className="text-emerald-400 font-semibold">· Đang dùng</span>}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {paginated.map(({ rec, def }) => {
            const rm = SCARLET_RARITY_META[def.rarity];
            const isEq = equippedSet.has(def.id);
            return (
              <button
                key={def.id}
                type="button"
                onClick={() => {
                  setSelectedItemId(def.id);
                  setSellQty(1);
                  setGiftMode(false);
                }}
                className={`w-full rounded-xl border bg-zinc-950/90 p-3 text-left flex items-center justify-between gap-3 hover:bg-zinc-900/80 ${rm.borderClass}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{def.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {def.name} <span className="text-zinc-500 font-normal">({def.code})</span>
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      <span className={rm.textClass}>{rm.label}</span> · {rec.sources[0] || 'Scarlet Kingdom'} · Giá bán: 🪙 {def.sellValue}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs">
                  {isEq && <span className="text-emerald-400 font-semibold">Đang trang bị</span>}
                  {rec.favorite && <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />}
                  {rec.locked && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                  <span className="font-bold text-white tabular-nums">x{rec.quantity}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Load More Pagination */}
      {filteredItems.length > visibleCount && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((v) => v + 24)}
            className="px-5 py-2 rounded-lg text-xs font-bold bg-zinc-900 border border-zinc-700 text-zinc-200 hover:border-rose-500"
          >
            Tải thêm ({filteredItems.length - visibleCount} vật phẩm còn lại)
          </button>
        </div>
      )}

      {/* ITEM DETAIL & ACTION MODAL */}
      {selectedRec && selectedDef && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          {(() => {
            const rm = SCARLET_RARITY_META[selectedDef.rarity];
            const isEq = equippedSet.has(selectedDef.id);
            const isShowcased = economy.showcasedItemIds.includes(selectedDef.id);
            const sellCheck = canSellInventoryItem(selectedDef.id, economy);
            const itemAudits = economy.itemAuditLog.filter((a) => a.itemId === selectedDef.id).slice(0, 8);
            const isChest = selectedDef.category === 'chest';

            return (
              <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-rose-500/35 bg-zinc-950 p-5 space-y-4 shadow-2xl">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-14 h-14 rounded-xl border bg-zinc-900 flex items-center justify-center text-3xl ${rm.borderClass}`}>
                      {selectedDef.emoji}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">{selectedDef.name}</h4>
                      <div className="text-xs text-zinc-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className={`font-bold ${rm.textClass}`}>{rm.label} ({rm.labelVi})</span>
                        {selectedDef.isLimited && <span className="text-amber-300 font-bold">· LIMITED</span>}
                        <span>·</span>
                        <span className="tabular-nums">Mã: {selectedDef.code}</span>
                        <span>·</span>
                        <span className="text-white font-bold tabular-nums">Sở hữu: x{selectedRec.quantity}</span>
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={() => setSelectedItemId(null)} className="text-zinc-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 text-xs text-zinc-300 space-y-1.5">
                  <p>{selectedDef.description}</p>
                  {selectedDef.effectText && <div className="text-emerald-300 font-medium">Hiệu ứng: {selectedDef.effectText}</div>}
                  {selectedDef.usageScope && <div className="text-zinc-400">Phạm vi dùng: {selectedDef.usageScope}</div>}
                  <div className="text-zinc-400">
                    Thời hạn: <span className="text-emerald-300">{selectedRec.isPermanent ? 'Vĩnh viễn (Permanent)' : 'Có thời hạn'}</span> · Giao dịch: {selectedDef.tradable ? 'Cho phép' : 'Không thể giao dịch'} · Giá bán: 🪙 {selectedDef.sellValue}
                  </div>
                  <div className="text-zinc-500">
                    Nguồn nhận: {selectedRec.sources.join(' · ') || 'Scarlet Kingdom'} · Nhận lần đầu: {formatTime(selectedRec.firstAcquiredAt)}
                  </div>
                </div>

                {/* Primary Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {isChest && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const res = openScarletChest(selectedDef.id, 1);
                          if (res.ok) {
                            setChestResult(res);
                            if (selectedRec.quantity <= 1) setSelectedItemId(null);
                          } else onFeedback(res.reason || 'Không thể mở rương.', 'err');
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-zinc-950 hover:bg-amber-400"
                      >
                        Mở 1 Rương
                      </button>
                      {selectedRec.quantity >= 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            const openN = Math.min(5, selectedRec.quantity);
                            const res = openScarletChest(selectedDef.id, openN);
                            if (res.ok) {
                              setChestResult(res);
                              if (selectedRec.quantity <= openN) setSelectedItemId(null);
                            } else onFeedback(res.reason || 'Không thể mở rương.', 'err');
                          }}
                          className="px-3.5 py-2 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-500"
                        >
                          Mở nhanh x{Math.min(5, selectedRec.quantity)}
                        </button>
                      )}
                    </>
                  )}

                  {!isChest && selectedDef.usable && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = useScarletInventoryItem(selectedDef.id);
                        if (res.ok) {
                          onFeedback(res.effectMessage || 'Đã sử dụng vật phẩm!', 'ok');
                          if (selectedRec.quantity <= 1) setSelectedItemId(null);
                        } else onFeedback(res.reason || 'Không thể sử dụng.', 'err');
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500"
                    >
                      USE (Sử Dụng)
                    </button>
                  )}

                  {selectedDef.equipSlot && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = toggleEquipScarletItem(selectedDef.id);
                        if (res.ok) {
                          onFeedback(res.equipped ? `Đã trang bị ${selectedDef.name}!` : `Đã gỡ trang bị ${selectedDef.name}.`, 'ok');
                        }
                      }}
                      className={`px-4 py-2 rounded-lg text-xs font-bold ${
                        isEq ? 'bg-zinc-800 text-amber-300 border border-amber-500/40' : 'bg-rose-600 text-white hover:bg-rose-500'
                      }`}
                    >
                      {isEq ? 'Gỡ Trang Bị' : 'EQUIP (Trang Bị)'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const res = toggleLockScarletItem(selectedDef.id);
                      if (res.ok) onFeedback(res.locked ? 'Đã khóa bảo vệ vật phẩm.' : 'Đã mở khóa vật phẩm.', 'ok');
                      else onFeedback(res.reason || 'Không thể đổi trạng thái khóa.', 'err');
                    }}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-900 border border-zinc-700 text-zinc-200 flex items-center gap-1"
                  >
                    {selectedRec.locked ? <Unlock className="w-3.5 h-3.5 text-amber-400" /> : <Lock className="w-3.5 h-3.5" />}
                    {selectedRec.locked ? 'Mở Khóa' : 'LOCK'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const fav = toggleFavoriteScarletItem(selectedDef.id);
                      onFeedback(fav ? 'Đã thêm vào Yêu Thích.' : 'Đã bỏ Yêu Thích.', 'ok');
                    }}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-900 border border-zinc-700 text-zinc-200 flex items-center gap-1"
                  >
                    <Heart className={`w-3.5 h-3.5 ${selectedRec.favorite ? 'text-rose-400 fill-rose-400' : ''}`} />
                    Favorite
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const res = toggleShowcaseScarletItem(selectedDef.id);
                      onFeedback(res.showcased ? 'Đã ghim lên Phòng Trưng Bày!' : 'Đã gỡ khỏi Phòng Trưng Bày.', 'ok');
                    }}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-900 border border-zinc-700 text-zinc-200 flex items-center gap-1"
                  >
                    <Star className={`w-3.5 h-3.5 ${isShowcased ? 'text-amber-400 fill-amber-400' : ''}`} />
                    {isShowcased ? 'Đang Trưng Bày' : 'Trưng Bày'}
                  </button>

                  {sellCheck.allowed && (
                    <button
                      type="button"
                      onClick={() => setGiftMode((g) => !g)}
                      className="px-3 py-2 rounded-lg text-xs font-semibold bg-zinc-900 border border-zinc-700 text-sky-300 flex items-center gap-1"
                    >
                      <Gift className="w-3.5 h-3.5" /> GIFT
                    </button>
                  )}
                </div>

                {/* Sell Section inside Modal */}
                {sellCheck.allowed ? (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-zinc-300">
                      Bán nhanh (tối đa {sellCheck.maxSellable}): <strong className="text-amber-300 tabular-nums">+{(selectedDef.sellValue * sellQty).toLocaleString()} Xu</strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSellQty((q) => Math.max(1, q - 1))}
                        className="w-7 h-7 rounded bg-zinc-800 text-white text-xs"
                      >
                        -
                      </button>
                      <span className="w-7 text-center text-xs font-bold text-white tabular-nums">{sellQty}</span>
                      <button
                        type="button"
                        onClick={() => setSellQty((q) => Math.min(sellCheck.maxSellable, q + 1))}
                        className="w-7 h-7 rounded bg-zinc-800 text-white text-xs"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = sellScarletInventoryItem(selectedDef.id, sellQty);
                          if (res.ok) {
                            onFeedback(`Đã bán ${selectedDef.name} x${sellQty} (+${res.earnedCoins?.toLocaleString()} Xu)!`, 'ok');
                            if (selectedRec.quantity <= sellQty) setSelectedItemId(null);
                            else setSellQty(1);
                          } else onFeedback(res.reason || 'Không thể bán.', 'err');
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-zinc-950 hover:bg-amber-400"
                      >
                        SELL
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-amber-300/90">{sellCheck.reason}</div>
                )}

                {/* Gift Form */}
                {giftMode && sellCheck.allowed && (
                  <div className="rounded-xl border border-sky-500/35 bg-sky-950/20 p-3.5 space-y-2.5">
                    <div className="text-xs font-bold text-sky-200">Gửi Tặng Vật Phẩm (Item Gift)</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={giftRecipient}
                        onChange={(e) => setGiftRecipient(e.target.value)}
                        placeholder="Tên người nhận..."
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-white"
                      />
                      <input
                        type="number"
                        min={1}
                        max={sellCheck.maxSellable}
                        value={giftQty}
                        onChange={(e) => setGiftQty(Math.max(1, Math.min(sellCheck.maxSellable, Number(e.target.value) || 1)))}
                        className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Lời nhắn kèm theo (tuỳ chọn)..."
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = giftScarletItem({
                          itemId: selectedDef.id,
                          qty: giftQty,
                          recipientName: giftRecipient,
                          note: giftNote,
                        });
                        if (res.ok) {
                          onFeedback(`Đã gửi tặng ${selectedDef.name} x${giftQty} cho ${giftRecipient}!`, 'ok');
                          setGiftMode(false);
                          setGiftRecipient('');
                          setGiftNote('');
                          if (selectedRec.quantity <= giftQty) setSelectedItemId(null);
                        } else {
                          onFeedback(res.reason || 'Không thể gửi quà.', 'err');
                        }
                      }}
                      className="px-4 py-1.5 rounded-lg text-xs font-bold bg-sky-500 text-zinc-950 hover:bg-sky-400"
                    >
                      Xác Nhận Gửi Tặng
                    </button>
                  </div>
                )}

                {/* Item Audit History */}
                <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                  <div className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-zinc-400" />
                    Lịch Sử Vật Phẩm (Audit Log)
                  </div>
                  {itemAudits.length === 0 ? (
                    <div className="text-[11px] text-zinc-500">Vật phẩm lưu trữ ổn định trong Infinite Inventory.</div>
                  ) : (
                    <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                      {itemAudits.map((a) => (
                        <div key={a.id} className="text-[11px] text-zinc-400 flex items-center justify-between gap-2">
                          <span className="truncate">
                            <strong className="text-zinc-200">{a.action}</strong> · {a.detail}
                          </span>
                          <span className="text-zinc-500 shrink-0 tabular-nums">{formatTime(a.timestamp)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* CHEST OPENING RESULT MODAL */}
      {chestResult && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-amber-400/50 bg-zinc-950 p-5 space-y-4 shadow-2xl text-center">
            <div className="text-4xl">{SCARLET_CHEST_DEFS[chestResult.chestId]?.emoji || '🧰'}</div>
            <div>
              <h4 className="text-lg font-bold text-amber-200">
                Mở {SCARLET_CHEST_DEFS[chestResult.chestId]?.name} x{chestResult.openedQty} Thành Công!
              </h4>
              <p className="text-xs text-zinc-400 mt-1">
                Toàn bộ phần thưởng (bao gồm bản sao trùng lặp) đã được chuyển vào Infinite Inventory.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 flex items-center justify-center gap-4 text-sm font-bold tabular-nums">
              <span className="text-amber-300">🪙 +{chestResult.coinsWon.toLocaleString()} Coins</span>
              {chestResult.gemsWon > 0 && <span className="text-sky-300">💎 +{chestResult.gemsWon} Gems</span>}
            </div>
            <div className="space-y-1.5 text-left max-h-56 overflow-y-auto">
              {chestResult.itemsWon.map((it) => {
                const def = SCARLET_ITEMS_BY_ID.get(it.itemId);
                const rm = def ? SCARLET_RARITY_META[def.rarity] : SCARLET_RARITY_META.COMMON;
                return (
                  <div
                    key={it.itemId}
                    className={`rounded-lg border bg-zinc-900/80 px-3 py-2 flex items-center justify-between text-xs ${rm.borderClass}`}
                  >
                    <span className="text-white font-semibold">
                      {def?.emoji} {def?.name || it.itemId}
                    </span>
                    <span className={`font-bold tabular-nums ${rm.textClass}`}>
                      {rm.label} · x{it.qty}
                    </span>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setChestResult(null)}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-amber-500 text-zinc-950 hover:bg-amber-400"
            >
              Tuyệt Vời!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   4. COLLECTION BOOK, PERSONAL SHOWCASE GALLERY & ITEM EXCHANGE PANEL
   ========================================================================= */
const ScarletCollectionGalleryPanel: React.FC<{
  economy: ScarletEconomyState;
  onFeedback: (msg: string, tone?: 'ok' | 'err') => void;
}> = ({ economy, onFeedback }) => {
  const [subTab, setSubTab] = useState<'book' | 'showcase' | 'exchange'>('book');
  const [bookFilter, setBookFilter] = useState<'all' | 'owned' | 'missing'>('all');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-rose-500/20 pb-3">
        {[
          { id: 'book' as const, label: 'Collection Book (6 Bộ Sưu Tập)' },
          { id: 'showcase' as const, label: `Phòng Trưng Bày (${economy.showcasedItemIds.length})` },
          { id: 'exchange' as const, label: 'Quy Đổi Vật Phẩm (Item Exchange)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
              subTab === t.id ? 'bg-rose-600 text-white' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 4A. COLLECTION BOOK */}
      {subTab === 'book' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-400">Hiển thị:</span>
            {(['all', 'owned', 'missing'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setBookFilter(f)}
                className={`px-3 py-1 rounded-lg font-semibold ${
                  bookFilter === f ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                }`}
              >
                {f === 'all' ? 'Tất cả' : f === 'owned' ? 'Đã sở hữu' : 'Chưa sở hữu'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {SCARLET_COLLECTION_SETS.map((col) => {
              const ownedIds = col.itemIds.filter((id) => (economy.inventory[id]?.quantity || 0) > 0);
              const pct = Math.round((ownedIds.length / col.itemIds.length) * 100);
              const completed = ownedIds.length >= col.itemIds.length;
              const claimed = economy.claimedCollectionIds.includes(col.id);
              const visibleItems = col.itemIds.filter((id) => {
                const has = (economy.inventory[id]?.quantity || 0) > 0;
                if (bookFilter === 'owned') return has;
                if (bookFilter === 'missing') return !has;
                return true;
              });
              const rewardChest = SCARLET_ITEMS_BY_ID.get(col.rewardChestId);

              return (
                <div key={col.id} className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {col.emoji} {col.name}
                      </h4>
                      <p className="text-xs text-zinc-400 mt-0.5">{col.description}</p>
                    </div>
                    <span className="text-xs font-bold text-amber-300 tabular-nums shrink-0">
                      {ownedIds.length}/{col.itemIds.length} ({pct}%)
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-rose-500 to-amber-400" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {visibleItems.map((id) => {
                      const def = SCARLET_ITEMS_BY_ID.get(id);
                      const qty = economy.inventory[id]?.quantity || 0;
                      if (!def) return null;
                      return (
                        <div
                          key={id}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] flex items-center justify-between gap-1.5 ${
                            qty > 0
                              ? 'border-emerald-500/35 bg-emerald-950/20 text-zinc-100'
                              : 'border-zinc-800/80 bg-zinc-900/40 text-zinc-500'
                          }`}
                        >
                          <span className="truncate">
                            {def.emoji} {def.name}
                          </span>
                          <span className="shrink-0 tabular-nums">{qty > 0 ? `x${qty}` : 'Chưa có'}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                    <div className="text-[11px] text-amber-300 tabular-nums">
                      Thưởng: +{col.rewardCoins} Xu · +{col.rewardGems} Gems · {rewardChest?.emoji} {rewardChest?.name}
                    </div>
                    <button
                      type="button"
                      disabled={!completed || claimed}
                      onClick={() => {
                        const res = claimCollectionCompletionReward(col.id);
                        if (res.ok) onFeedback(`Hoàn thành ${col.name}! Đã nhận thưởng!`, 'ok');
                        else onFeedback(res.reason || 'Chưa đủ bộ.', 'err');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                        claimed
                          ? 'bg-emerald-950/60 text-emerald-300'
                          : completed
                          ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                          : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      {claimed ? 'Đã nhận thưởng' : 'Nhận Thưởng Bộ'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4B. PERSONAL SHOWCASE GALLERY */}
      {subTab === 'showcase' && (
        <div className="space-y-3">
          <p className="text-xs text-zinc-400">
            Ghim các vật phẩm yêu thích, Legendary, Mythic hoặc Limited từ Infinite Inventory để trưng bày nổi bật tại đây.
          </p>
          {economy.showcasedItemIds.length === 0 ? (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 py-10 text-center text-xs text-zinc-500">
              Chưa ghim vật phẩm nào. Mở một vật phẩm trong Infinite Inventory và bấm "Trưng Bày".
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {economy.showcasedItemIds.map((id) => {
                const def = SCARLET_ITEMS_BY_ID.get(id);
                const rec = economy.inventory[id];
                if (!def || !rec) return null;
                const rm = SCARLET_RARITY_META[def.rarity];
                return (
                  <div key={id} className={`rounded-xl border bg-zinc-950/95 p-4 text-center space-y-2 ${rm.borderClass}`}>
                    <div className="text-4xl">{def.emoji}</div>
                    <div className="text-xs font-bold text-white">{def.name}</div>
                    <div className={`text-[11px] font-semibold ${rm.textClass}`}>
                      {rm.label} · Sở hữu x{rec.quantity}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleShowcaseScarletItem(id)}
                      className="text-[11px] text-zinc-400 hover:text-rose-300 underline"
                    >
                      Gỡ trưng bày
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4C. ITEM EXCHANGE BENCH */}
      {subTab === 'exchange' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 text-xs text-zinc-300">
            <strong className="text-amber-300">Item Exchange</strong> cho phép ghép nhiều bản sao vật phẩm trùng lặp (chưa khóa, không phải Key Item, không chạm bản cuối đang trang bị) thành Rương Kho Báu cấp cao hơn.
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SCARLET_EXCHANGE_RECIPES.map((recp) => {
              const pool = getExchangeEligiblePool(recp.costRarity, economy);
              const totalAvail = pool.reduce((s, p) => s + p.availableQty, 0);
              const canCraft = totalAvail >= recp.costQty;
              const rewardDef = SCARLET_ITEMS_BY_ID.get(recp.rewardItemId);
              const rm = SCARLET_RARITY_META[recp.costRarity];
              return (
                <div key={recp.id} className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Repeat className="w-4 h-4 text-amber-400" /> {recp.title}
                      </span>
                      <span className={`text-xs font-bold tabular-nums ${canCraft ? 'text-emerald-400' : 'text-zinc-400'}`}>
                        {totalAvail}/{recp.costQty} <span className={rm.textClass}>{recp.costRarity}</span>
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">{recp.desc}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                    <span className="text-xs text-amber-200 font-semibold">
                      Nhận: {rewardDef?.emoji} {rewardDef?.name} x{recp.rewardQty}
                    </span>
                    <button
                      type="button"
                      disabled={!canCraft}
                      onClick={() => {
                        const res = exchangeScarletItems(recp.id);
                        if (res.ok) onFeedback(`Quy đổi thành công: Nhận ${res.rewardName}!`, 'ok');
                        else onFeedback(res.reason || 'Chưa đủ nguyên liệu.', 'err');
                      }}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                        canCraft
                          ? 'bg-rose-600 text-white hover:bg-rose-500'
                          : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      Ghép Ngay
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   5. NOTIFICATION CENTER MODAL
   ========================================================================= */
export const ScarletNotificationModal: React.FC<{
  economy: ScarletEconomyState;
  onClose: () => void;
}> = ({ economy, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-2xl border border-rose-500/35 bg-zinc-950 shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Bell className="w-4 h-4 text-amber-400" />
            Trung Tâm Thông Báo ({economy.notifications.length})
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => markAllEconomyNotificationsRead()}
              className="text-xs text-sky-300 hover:text-sky-200"
            >
              Đánh dấu đã đọc
            </button>
            <button type="button" onClick={onClose} className="text-zinc-400 hover:text-white">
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
                  n.read ? 'border-zinc-800 bg-zinc-900/50' : 'border-amber-500/40 bg-amber-950/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-amber-200">{n.title}</span>
                  <span className="text-[11px] text-zinc-500 tabular-nums">{formatTime(n.timestamp)}</span>
                </div>
                <div className="text-zinc-300 mt-1">{n.message}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   MAIN EXPORTED PANEL ROUTER
   ========================================================================= */
const ScarletEconomyPanels: React.FC<ScarletEconomyPanelsProps> = ({
  activePanel,
  kingdom,
  economy,
  onFeedback,
}) => {
  if (activePanel === 'rewards') {
    return <ScarletRewardCenterPanel kingdom={kingdom} economy={economy} onFeedback={onFeedback} />;
  }
  if (activePanel === 'shop') {
    return <ScarletItemShopPanel kingdom={kingdom} economy={economy} onFeedback={onFeedback} />;
  }
  if (activePanel === 'inventory') {
    return <ScarletInfiniteInventoryPanel economy={economy} onFeedback={onFeedback} />;
  }
  return <ScarletCollectionGalleryPanel economy={economy} onFeedback={onFeedback} />;
};

export default ScarletEconomyPanels;
