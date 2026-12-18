import React, { useCallback, useMemo, useState } from 'react';
import { ArrowUpRight, Flame, RotateCcw, Sparkles, TrendingUp, UtensilsCrossed } from 'lucide-react';
import {
  CANDY_CUSTOMERS,
  CANDY_GRIND_INGREDIENTS,
  CANDY_GRIND_RECIPES,
  CANDY_SHOP_UPGRADE_COSTS,
  COIN_GRIND_IMAGES,
  type CandyRecipeDef,
} from '../../../data/coinGrindData';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../../components/KonpeitoIcon';
import { triggerSweetHarvestEffect } from '../../../utils/confetti';
import { bakeryAudio } from '../../../utils/helpers';
import { useCoinGrindRewards } from './useCoinGrindRewards';

interface CandyShopGrindZoneProps {
  onOpenDeepLink?: (locationId: string) => void;
}

function sameIngredientBag(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((v, idx) => v === sb[idx]);
}

function pickNextOrder(excludeRecipeId?: string) {
  const pool = excludeRecipeId
    ? CANDY_GRIND_RECIPES.filter((r) => r.id !== excludeRecipeId)
    : CANDY_GRIND_RECIPES;
  const recipe = pool[Math.floor(Math.random() * pool.length)] || CANDY_GRIND_RECIPES[0];
  const customer = CANDY_CUSTOMERS[Math.floor(Math.random() * CANDY_CUSTOMERS.length)];
  return { recipe, customer };
}

export const CandyShopGrindZone: React.FC<CandyShopGrindZoneProps> = ({ onOpenDeepLink }) => {
  const { state, updateState, totalDream, spendDreamCoins, grantReward } = useCoinGrindRewards();
  const [order, setOrder] = useState<{
    recipe: CandyRecipeDef;
    customer: { name: string; avatar: string };
  }>(() => pickNextOrder());
  const [trayIds, setTrayIds] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [statusFeedback, setStatusFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [imgError, setImgError] = useState(false);

  const shopMultiplier = 1 + (state.candyShopLevel - 1) * 0.2;
  const feverMultiplier = streak >= 2 ? 1.35 : 1;
  const upgradeCost = CANDY_SHOP_UPGRADE_COSTS[state.candyShopLevel];

  const ingredientsById = useMemo(
    () => new Map(CANDY_GRIND_INGREDIENTS.map((i) => [i.id, i])),
    []
  );

  const serveTray = useCallback(
    (chosenIds: string[]) => {
      const target = order.recipe;
      const isMatch = sameIngredientBag(chosenIds, target.ingredients);

      if (!isMatch) {
        setStreak(0);
        setTrayIds([]);
        setStatusFeedback({
          ok: false,
          message: 'Sai nguyên liệu rồi! Nhìn kỹ 3 biểu tượng trong đơn đặt hàng nhé.',
        });
        return;
      }

      const nextStreak = streak + 1;
      const nextFever = nextStreak >= 2 ? 1.35 : 1;
      const totalMul = shopMultiplier * nextFever;
      const dreamSum = Math.round(target.dreamReward * totalMul);
      const candySum = Math.round(target.candyReward * totalMul);
      const starSum = Math.round(target.starReward * totalMul);
      const expSum = Math.round(target.expReward * shopMultiplier);

      setStreak(nextStreak);
      setTrayIds([]);
      setOrder(pickNextOrder(target.id));
      setStatusFeedback({
        ok: true,
        message: `Giao thành công ${target.emoji} ${target.name}! +${dreamSum} Dream, +${candySum} Candy, +${starSum} Star`,
      });

      updateState((prev) => ({
        ...prev,
        candyOrdersServed: prev.candyOrdersServed + 1,
        candyBestStreak: Math.max(prev.candyBestStreak, nextStreak),
        unlockedCandyIds: prev.unlockedCandyIds.includes(target.id)
          ? prev.unlockedCandyIds
          : [...prev.unlockedCandyIds, target.id],
      }));

      if (nextStreak >= 2) {
        triggerSweetHarvestEffect({ emojis: [target.emoji, '🍬', '✨'], isBulk: nextStreak >= 4 });
      } else {
        bakeryAudio.playChime();
      }

      grantReward({
        zone: 'candy',
        title: `Giao đơn ${target.name}${nextStreak >= 2 ? ` (Combo ×${nextStreak})` : ''}`,
        dream: dreamSum,
        candy: candySum,
        star: starSum,
        exp: expSum,
        dailyQuestLocationIds: ['tiem-keo-ngot', 'minigame-lam-banh-ngot'],
        missionIncrements: {
          'candy-serve': 1,
          ...(nextStreak >= 2 ? { 'candy-combo': 1 } : {}),
        },
        sound: nextStreak >= 2 ? 'magic' : 'chime',
      });
    },
    [order.recipe, streak, shopMultiplier, updateState, grantReward]
  );

  const handlePickIngredient = (ingId: string) => {
    if (trayIds.length >= 3) return;
    const next = [...trayIds, ingId];
    setStatusFeedback(null);
    if (next.length === 3) {
      serveTray(next);
    } else {
      setTrayIds(next);
    }
  };

  const handleUpgradeShop = () => {
    if (!upgradeCost) return;
    const ok = spendDreamCoins(upgradeCost, `nâng cấp Tiệm Kẹo lên Lv.${state.candyShopLevel + 1}`);
    if (!ok) return;
    updateState((prev) => ({
      ...prev,
      candyShopLevel: Math.min(5, prev.candyShopLevel + 1),
    }));
  };

  const handleSkipOrder = () => {
    setStreak(0);
    setTrayIds([]);
    setStatusFeedback(null);
    setOrder(pickNextOrder(order.recipe.id));
  };

  return (
    <div className="space-y-5">
      {/* Zone Visual Header */}
      <div className="relative rounded-2xl overflow-hidden border border-rose-200/80 dark:border-rose-800/70 bg-rose-950/80">
        {!imgError ? (
          <img
            src={COIN_GRIND_IMAGES.candy}
            alt="Minh họa Tiệm Kẹo Ngọt"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-44 sm:h-52 object-cover"
          />
        ) : (
          <div className="w-full h-44 sm:h-52 bg-gradient-to-br from-rose-700 via-pink-700 to-fuchsia-800 flex items-center justify-center text-5xl">
            🍬🍭🧁
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3 text-white">
          <div className="space-y-1">
            <div className="text-xs font-medium text-rose-200 tracking-wide font-mono-num">
              Tiệm Kẹo Lv.{state.candyShopLevel} · Giá bán ×{shopMultiplier.toFixed(1)} · Đã giao{' '}
              {state.candyOrdersServed.toLocaleString('vi-VN')} đơn · Kỷ lục chuỗi ×
              {state.candyBestStreak}
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
              🍬 Tiệm Kẹo Ngọt — Pha Chế Đơn Hàng
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {upgradeCost && (
              <button
                type="button"
                onClick={handleUpgradeShop}
                disabled={totalDream < upgradeCost}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>
                  Nâng Quầy Lv.{state.candyShopLevel + 1} ({upgradeCost.toLocaleString('vi-VN')} Dream)
                </span>
              </button>
            )}
            {onOpenDeepLink && (
              <button
                type="button"
                onClick={() => onOpenDeepLink('minigame-lam-banh-ngot')}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
              >
                <span>Lò Bánh Ngọt</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Counter Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Customer Order & Mixing Tray */}
        <div className="lg:col-span-5 rounded-2xl border border-rose-200/80 dark:border-rose-800/70 bg-white/85 dark:bg-black/30 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-2xl shrink-0">
                  {order.customer.avatar}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                    Khách đang chờ tại quầy
                  </div>
                  <div className="text-sm font-bold text-[var(--tbgm-text)] truncate">
                    {order.customer.name}
                  </div>
                </div>
              </div>
              <div
                className={`text-xs font-mono-num font-bold px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 shrink-0 ${
                  streak >= 2
                    ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200'
                    : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 text-[var(--tbgm-muted)]'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  Chuỗi ×{streak}
                  {streak >= 2 ? ' · Fever ×1.35' : ''}
                </span>
              </div>
            </div>

            {/* Target Recipe Box */}
            <div className="rounded-2xl border border-rose-200/90 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/35 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-2xl">{order.recipe.emoji}</span>
                  <span className="text-sm font-bold text-[var(--tbgm-text)] truncate">
                    {order.recipe.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSkipOrder}
                  className="text-[11px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] cursor-pointer shrink-0"
                >
                  Đổi đơn
                </button>
              </div>

              <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                Công thức cần 3 nguyên liệu (chọn theo thứ tự bất kỳ):
              </div>

              <div className="grid grid-cols-3 gap-2">
                {order.recipe.ingredients.map((ingId, idx) => {
                  const ing = ingredientsById.get(ingId);
                  if (!ing) return null;
                  return (
                    <div
                      key={`${ingId}-${idx}`}
                      className={`rounded-xl border px-2 py-2 text-center ${ing.colorClass}`}
                    >
                      <div className="text-xl leading-none">{ing.emoji}</div>
                      <div className="text-[11px] font-bold mt-1 truncate">{ing.name}</div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 pt-1 text-xs font-mono-num font-bold text-[var(--tbgm-text)]">
                <span className="inline-flex items-center gap-1">
                  <KonpeitoIcon size="xs" />+
                  {Math.round(order.recipe.dreamReward * shopMultiplier * feverMultiplier)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CandyIcon size="xs" />+
                  {Math.round(order.recipe.candyReward * shopMultiplier * feverMultiplier)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <StarIcon size="xs" />+
                  {Math.round(order.recipe.starReward * shopMultiplier * feverMultiplier)}
                </span>
              </div>
            </div>
          </div>

          {/* Active Mixing Tray */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--tbgm-border)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--tbgm-text)] inline-flex items-center gap-1.5">
                <UtensilsCrossed className="w-3.5 h-3.5 text-rose-500" />
                <span>Khay pha chế ({trayIds.length}/3)</span>
              </span>
              {trayIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTrayIds([])}
                  className="text-xs font-bold text-[var(--tbgm-muted)] hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Xóa khay</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((slotIdx) => {
                const pickedId = trayIds[slotIdx];
                const ing = pickedId ? ingredientsById.get(pickedId) : null;
                return (
                  <div
                    key={slotIdx}
                    className={`h-16 rounded-xl border flex flex-col items-center justify-center px-2 transition-all ${
                      ing
                        ? `${ing.colorClass} shadow-xs`
                        : 'border-dashed border-[var(--tbgm-border)] bg-white/50 dark:bg-black/20 text-[var(--tbgm-muted)]'
                    }`}
                  >
                    {ing ? (
                      <>
                        <span className="text-2xl leading-none">{ing.emoji}</span>
                        <span className="text-[10px] font-bold mt-1 truncate max-w-full">
                          {ing.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-[11px] font-mono-num">Ô #{slotIdx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: 6 Ingredient Pickers + Unlocked Candy Showcase */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-[var(--tbgm-text)]">
                Chọn 3 nguyên liệu kẹo vào khay (giao tự động khi đủ 3)
              </h4>
              <span className="text-xs text-[var(--tbgm-muted)]">
                Đạt chuỗi ×2 để kích hoạt Fever +35% xu
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CANDY_GRIND_INGREDIENTS.map((ing) => (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => handlePickIngredient(ing.id)}
                  className={`min-h-[76px] p-3 rounded-2xl border text-left transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center gap-2.5 ${ing.colorClass}`}
                >
                  <span className="text-3xl shrink-0">{ing.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-snug">{ing.name}</div>
                    <div className="text-[11px] opacity-75">Bấm thêm vào khay</div>
                  </div>
                </button>
              ))}
            </div>

            {statusFeedback && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 ${
                  statusFeedback.ok
                    ? 'border-emerald-300 bg-emerald-50/90 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-100'
                    : 'border-rose-300 bg-rose-50/90 text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-100'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{statusFeedback.message}</span>
              </div>
            )}
          </div>

          {/* Candy Recipe Menu Progress */}
          <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-[var(--tbgm-text)]">
                Thực đơn kẹo ngọt đã pha chế ({state.unlockedCandyIds.length}/{CANDY_GRIND_RECIPES.length})
              </h4>
              <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                {CANDY_GRIND_RECIPES.length} món đặc trưng
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {CANDY_GRIND_RECIPES.map((recipe) => {
                const unlocked = state.unlockedCandyIds.includes(recipe.id);
                return (
                  <div
                    key={recipe.id}
                    className={`rounded-xl border p-2 text-center ${
                      unlocked
                        ? 'border-rose-300 dark:border-rose-700 bg-rose-50/80 dark:bg-rose-950/40'
                        : 'border-dashed border-[var(--tbgm-border)] bg-white/40 dark:bg-black/20 opacity-55'
                    }`}
                  >
                    <div className="text-2xl leading-none">{unlocked ? recipe.emoji : '❔'}</div>
                    <div className="text-[10px] font-bold text-[var(--tbgm-text)] mt-1 truncate">
                      {unlocked ? recipe.name : 'Chưa pha'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
