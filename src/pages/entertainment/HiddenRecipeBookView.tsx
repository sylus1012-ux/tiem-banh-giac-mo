import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChefHat,
  ChevronRight,
  Gift,
  Heart,
  HelpCircle,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  HIDDEN_CANDY_INGREDIENTS,
  HIDDEN_CANDY_INGREDIENTS_BY_ID,
  HIDDEN_RECIPES,
  HIDDEN_RECIPES_BY_ID,
  type HiddenRecipeItem,
} from '../../data/hiddenRecipeBookData';
import {
  addIngredientStock,
  attemptCombineHiddenIngredients,
  canClaimDailyCandyBasket,
  claimDailyCandyBasket,
  HIDDEN_RECIPE_BOOK_EVENT,
  markHiddenStoryRead,
  readHiddenRecipeBookState,
  toggleFavoriteHiddenRecipe,
  unlockHiddenRecipeClue,
  type CombineAttemptResult,
  type HiddenRecipeBookState,
} from '../../utils/hiddenRecipeBookStore';
import { LOCAL_MODULES_SYNCED_EVENT } from '../../utils/appSync';
import { triggerCandyFireworksConfetti } from '../../utils/confetti';
import { bakeryAudio } from '../../utils/helpers';
import {
  CANDY_TIERS,
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
  DREAM_TIERS,
  getCandyTierBalance,
  getDreamTierBalance,
  getStarTierBalance,
  getTotalDreamCount,
  STAR_TIERS,
} from '../../components/KonpeitoIcon';
import type {
  CandyTier,
  Character,
  EntertainmentState,
  KonpeitoTier,
  StarTier,
} from '../../types';

interface HiddenRecipeBookViewProps {
  onBack: () => void;
  onOpenBakingBook?: () => void;
}

type StudioTab = 'mixer' | 'book';
type BookFilter = 'all' | 'unlocked' | 'locked' | 'favorite';

const MAX_BOWL_TYPES = 4;
const MAX_BOWL_UNITS = 8;
const CLUE_UNLOCK_COST_DREAM = 60;

function deductDreamAcrossTiers(
  prev: EntertainmentState,
  cost: number
): EntertainmentState {
  if (cost <= 0) return prev;
  let remaining = cost;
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

function grantStudioReward(
  prev: EntertainmentState,
  gains: { dream: number; candy: number; star: number; exp: number },
  newInventoryItem?: {
    id: string;
    name: string;
    emoji: string;
    rarity: 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
    description: string;
  }
): EntertainmentState {
  const nextDream = DREAM_TIERS.reduce(
    (acc, t) => {
      acc[t] = getDreamTierBalance(t, prev);
      return acc;
    },
    { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
  );
  const nextCandy = CANDY_TIERS.reduce(
    (acc, t) => {
      acc[t] = getCandyTierBalance(t, prev);
      return acc;
    },
    { ...DEFAULT_CANDY_BALANCES } as Record<CandyTier, number>
  );
  const nextStar = STAR_TIERS.reduce(
    (acc, t) => {
      acc[t] = getStarTierBalance(t, prev);
      return acc;
    },
    { ...DEFAULT_STAR_BALANCES } as Record<StarTier, number>
  );

  nextDream.A = (nextDream.A || 0) + Math.max(0, gains.dream);
  nextCandy.F = (nextCandy.F || 0) + Math.max(0, gains.candy);
  nextStar.F = (nextStar.F || 0) + Math.max(0, gains.star);

  const nextInventory = [...prev.inventory];
  if (newInventoryItem) {
    const existingIdx = nextInventory.findIndex((i) => i.id === newInventoryItem.id);
    if (existingIdx >= 0) {
      nextInventory[existingIdx] = {
        ...nextInventory[existingIdx],
        quantity: nextInventory[existingIdx].quantity + 1,
      };
    } else {
      nextInventory.push({
        ...newInventoryItem,
        category: 'item',
        quantity: 1,
      });
    }
  }

  return {
    ...prev,
    coins: nextDream.A,
    dreamBalances: nextDream,
    secondaryHeartCoins: nextCandy.F,
    candyBalances: nextCandy,
    starBalances: nextStar,
    exp: (prev.exp || 0) + Math.max(0, gains.exp),
    inventory: nextInventory,
  };
}

const RecipeArtworkFrame: React.FC<{
  src: string;
  alt: string;
  emoji: string;
  locked?: boolean;
  className?: string;
}> = ({ src, alt, emoji, locked = false, className = '' }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-rose-100 via-pink-100 to-purple-100 dark:from-rose-950/60 dark:via-pink-950/60 dark:to-purple-950/60 ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-500 ${
            locked ? 'scale-105 blur-[2px] opacity-45 grayscale-[35%]' : 'group-hover:scale-105'
          }`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-4xl select-none">
          {emoji}
        </div>
      )}
      {locked && (
        <div className="absolute inset-0 bg-gradient-to-t from-purple-950/75 via-purple-900/35 to-transparent flex flex-col items-center justify-center text-white p-3 text-center">
          <Lock className="w-5 h-5 mb-1 opacity-90" />
          <span className="text-[11px] font-bold tracking-wide uppercase">
            Công Thức Chưa Khám Phá
          </span>
        </div>
      )}
    </div>
  );
};

export const HiddenRecipeBookBannerCard: React.FC<{
  onOpenFullView: () => void;
}> = ({ onOpenFullView }) => {
  const [bookState, setBookState] = useState<HiddenRecipeBookState>(() =>
    readHiddenRecipeBookState()
  );

  useEffect(() => {
    const refresh = () => setBookState(readHiddenRecipeBookState());
    window.addEventListener(HIDDEN_RECIPE_BOOK_EVENT, refresh);
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, refresh);
    return () => {
      window.removeEventListener(HIDDEN_RECIPE_BOOK_EVENT, refresh);
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, refresh);
    };
  }, []);

  const unlockedCount = bookState.unlockedRecipeIds.length;
  const readCount = bookState.readStoryRecipeIds.length;
  const previewRecipes = useMemo(() => HIDDEN_RECIPES.slice(0, 4), []);

  return (
    <section className="bakery-card rounded-3xl p-5 sm:p-6 border border-pink-300/80 dark:border-pink-600/40 bg-gradient-to-br from-rose-50/90 via-pink-50/85 to-purple-50/85 dark:from-rose-950/35 dark:via-pink-950/30 dark:to-purple-950/35 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
            PHỐ ẨM THỰC · SÁCH CÔNG THỨC ẨN · 16 TRUYỆN ĐỘC QUYỀN
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--tbgm-text)] flex items-center gap-2">
            <span>🔮</span>
            <span>Sách Công Thức Ẩn Kẹo Ngọt</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-2xl leading-relaxed">
            Phối 18 nguyên liệu kẹo ngọt trong Bát Trộn Phép Thuật để mở khóa 16 bí kíp bánh huyền thoại cùng những câu chuyện nhân vật độc quyền của Tiệm Bánh Giấc Mơ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-2xl bg-white/85 dark:bg-black/35 border border-rose-200/80 dark:border-rose-700/40 text-xs font-mono-num">
            <span className="font-bold text-rose-700 dark:text-rose-300">
              {unlockedCount}/{HIDDEN_RECIPES.length}
            </span>{' '}
            <span className="text-[var(--tbgm-muted)]">công thức · </span>
            <span className="font-bold text-purple-700 dark:text-purple-300">
              {readCount}/{HIDDEN_RECIPES.length}
            </span>{' '}
            <span className="text-[var(--tbgm-muted)]">truyện đã đọc</span>
          </div>

          <button
            type="button"
            onClick={() => {
              bakeryAudio.playBakeryBell();
              onOpenFullView();
            }}
            className="min-h-[42px] px-5 py-2.5 rounded-full bakery-btn-primary text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-4 h-4" />
            <span>Mở Sách Công Thức Ẩn</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {previewRecipes.map((recipe) => {
          const isUnlocked = bookState.unlockedRecipeIds.includes(recipe.id);
          return (
            <button
              key={recipe.id}
              type="button"
              onClick={() => {
                bakeryAudio.playBakeryBell();
                onOpenFullView();
              }}
              className="group text-left rounded-2xl bg-white/85 dark:bg-black/30 border border-rose-200/75 dark:border-rose-700/35 p-2 hover:border-rose-400 transition-all cursor-pointer"
            >
              <RecipeArtworkFrame
                src={recipe.artworkUrl}
                alt={recipe.title}
                emoji={recipe.emoji}
                locked={!isUnlocked}
                className="w-full h-24 rounded-xl mb-2"
              />
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300 truncate">
                #{recipe.numberLabel} · {recipe.rarity}
              </div>
              <div className="text-xs font-bold text-[var(--tbgm-text)] truncate mt-0.5">
                {isUnlocked ? `${recipe.emoji} ${recipe.title}` : 'Bí Kíp Đang Khóa'}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export const HiddenRecipeBookView: React.FC<HiddenRecipeBookViewProps> = ({
  onBack,
  onOpenBakingBook,
}) => {
  const {
    entertainment,
    updateEntertainment,
    pushToast,
    characters,
    openCharacterDetail,
  } = useBakery();

  const [bookState, setBookState] = useState<HiddenRecipeBookState>(() =>
    readHiddenRecipeBookState()
  );
  const [studioTab, setStudioTab] = useState<StudioTab>('mixer');
  const [bookFilter, setBookFilter] = useState<BookFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bowl, setBowl] = useState<Record<string, number>>({});
  const [lastResult, setLastResult] = useState<CombineAttemptResult | null>(null);
  const [openedStoryRecipeId, setOpenedStoryRecipeId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setBookState(readHiddenRecipeBookState());
    window.addEventListener(HIDDEN_RECIPE_BOOK_EVENT, refresh);
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, refresh);
    return () => {
      window.removeEventListener(HIDDEN_RECIPE_BOOK_EVENT, refresh);
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, refresh);
    };
  }, []);

  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const basketClaimable = canClaimDailyCandyBasket(bookState);

  const bowlEntries = useMemo(
    () =>
      Object.entries(bowl)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({
          ingredient: HIDDEN_CANDY_INGREDIENTS_BY_ID[id],
          qty,
        }))
        .filter((entry) => Boolean(entry.ingredient)),
    [bowl]
  );

  const totalBowlUnits = useMemo(
    () => bowlEntries.reduce((sum, entry) => sum + entry.qty, 0),
    [bowlEntries]
  );

  const handleAdjustBowl = useCallback(
    (ingredientId: string, delta: number) => {
      bakeryAudio.playBakeryBell();
      setBowl((prev) => {
        const currentQty = prev[ingredientId] || 0;
        const nextQty = currentQty + delta;
        if (nextQty <= 0) {
          const copy = { ...prev };
          delete copy[ingredientId];
          return copy;
        }

        const stock = bookState.ingredientCounts[ingredientId] || 0;
        if (nextQty > stock) {
          pushToast('Số lượng nguyên liệu trong kho không đủ để thêm nữa!', 'error');
          return prev;
        }

        const activeTypes = Object.keys(prev).filter((k) => (prev[k] || 0) > 0);
        if (currentQty === 0 && activeTypes.length >= MAX_BOWL_TYPES) {
          pushToast(`Bát trộn chỉ phối tối đa ${MAX_BOWL_TYPES} loại nguyên liệu cùng lúc.`, 'error');
          return prev;
        }

        const currentTotal = Object.values(prev).reduce((a, b) => a + b, 0);
        if (currentTotal + delta > MAX_BOWL_UNITS) {
          pushToast(`Mỗi mẻ phối chế chứa tối đa ${MAX_BOWL_UNITS} phần nguyên liệu.`, 'error');
          return prev;
        }

        return { ...prev, [ingredientId]: nextQty };
      });
    },
    [bookState.ingredientCounts, pushToast]
  );

  const handleClearBowl = useCallback(() => {
    bakeryAudio.playBakeryBell();
    setBowl({});
  }, []);

  const handleClaimDailyBasket = useCallback(() => {
    const res = claimDailyCandyBasket();
    setBookState(res.nextState);
    if (res.alreadyClaimed) {
      pushToast('Hôm nay Chủ Tiệm đã nhận Rổ Nguyên Liệu Kẹo Ngọt rồi nha!', 'info');
      return;
    }

    const summary = res.grantedItems
      .map((item) => {
        const ing = HIDDEN_CANDY_INGREDIENTS_BY_ID[item.ingredientId];
        return ing ? `${ing.emoji} +${item.amount}` : `+${item.amount}`;
      })
      .join(' · ');

    bakeryAudio.playChime(1046.5);
    triggerCandyFireworksConfetti({ variant: 'quick', extraEmojis: ['🍬', '🍓', '✨'] });
    pushToast(`Đã nhận Rổ Kẹo Hôm Nay: ${summary}`, 'success');
  }, [pushToast]);

  const handleBuyIngredient = useCallback(
    (ingredientId: string, bundleQty = 3) => {
      const ing = HIDDEN_CANDY_INGREDIENTS_BY_ID[ingredientId];
      if (!ing) return;
      const totalCost = ing.costDream * bundleQty;
      if (totalDream < totalCost) {
        pushToast(
          `Cần ${totalCost.toLocaleString('vi-VN')} Dream để mua x${bundleQty} ${ing.name}.`,
          'error'
        );
        return;
      }

      bakeryAudio.playBakeryBell();
      updateEntertainment((prev) => deductDreamAcrossTiers(prev, totalCost));
      const next = addIngredientStock(ingredientId, bundleQty);
      setBookState(next);
      pushToast(`Đã nhập thêm x${bundleQty} ${ing.emoji} ${ing.name}!`, 'success');
    },
    [pushToast, totalDream, updateEntertainment]
  );

  const handleCombine = useCallback(() => {
    if (bowlEntries.length === 0) {
      pushToast('Hãy chọn nguyên liệu kẹo ngọt vào Bát Trộn trước khi kết hợp nhé!', 'error');
      return;
    }

    const result = attemptCombineHiddenIngredients(bowl);
    setBookState(result.nextState);
    setLastResult(result);

    if (result.matchedRecipe) {
      setBowl({});
      const recipe = result.matchedRecipe;
      const factor = result.isFirstDiscovery ? 1 : 0.4;
      const dreamGain = Math.round(recipe.rewards.dream * factor);
      const candyGain = Math.round(recipe.rewards.candy * factor);
      const starGain = Math.round(recipe.rewards.star * factor);
      const expGain = Math.round(recipe.rewards.exp * factor);

      updateEntertainment((prev) =>
        grantStudioReward(
          prev,
          { dream: dreamGain, candy: candyGain, star: starGain, exp: expGain },
          result.isFirstDiscovery
            ? {
                id: `hidden-keepsake-${recipe.id}`,
                name: recipe.exclusiveStory.keepsakeTitle,
                emoji: recipe.emoji,
                rarity: recipe.rarity,
                description: `Kỷ vật độc quyền mở khóa từ ${recipe.title} (${recipe.exclusiveStory.spotlightName}).`,
              }
            : undefined
        )
      );

      bakeryAudio.playChime(result.isFirstDiscovery ? 1174.66 : 987.77);
      triggerCandyFireworksConfetti({
        variant: 'mission',
        extraEmojis: [recipe.emoji, '🔮', '📖', '🍬', '✨'],
      });
      pushToast(
        result.isFirstDiscovery
          ? `Khám phá mới! Mở khóa "${recipe.title}" (+${dreamGain} Dream · +${expGain} EXP)`
          : `Chế biến "${recipe.title}" thành công (+${dreamGain} Dream · +${expGain} EXP)`,
        'success'
      );
      return;
    }

    // Consolation progress reward for trying creative blends
    updateEntertainment((prev) =>
      grantStudioReward(prev, { dream: 30, candy: 12, star: 8, exp: 25 })
    );
    bakeryAudio.playBakeryBell();
    setBowl({});
    pushToast(
      'Tạo ra Kẹo Thử Nghiệm (+30 Dream · +25 EXP). Xem gợi ý lò phép bên dưới nhé!',
      'info'
    );
  }, [bowl, bowlEntries.length, pushToast, updateEntertainment]);

  const handleOpenStory = useCallback((recipeId: string) => {
    bakeryAudio.playBakeryBell();
    const updated = markHiddenStoryRead(recipeId);
    setBookState(updated);
    setOpenedStoryRecipeId(recipeId);
  }, []);

  const handleToggleFavorite = useCallback((recipeId: string) => {
    bakeryAudio.playBakeryBell();
    setBookState(toggleFavoriteHiddenRecipe(recipeId));
  }, []);

  const handleUnlockClue = useCallback(
    (recipe: HiddenRecipeItem) => {
      if (bookState.discoveredClueIds.includes(recipe.id)) return;
      if (totalDream < CLUE_UNLOCK_COST_DREAM) {
        pushToast(
          `Cần ${CLUE_UNLOCK_COST_DREAM} Dream để mở gợi ý định lượng chi tiết.`,
          'error'
        );
        return;
      }
      bakeryAudio.playChime(880);
      updateEntertainment((prev) => deductDreamAcrossTiers(prev, CLUE_UNLOCK_COST_DREAM));
      setBookState(unlockHiddenRecipeClue(recipe.id));
      pushToast(`Đã mở gợi ý nguyên liệu cho #${recipe.numberLabel}!`, 'success');
    },
    [bookState.discoveredClueIds, pushToast, totalDream, updateEntertainment]
  );

  const handleQuickFillRecipe = useCallback(
    (recipe: HiddenRecipeItem) => {
      const nextBowl: Record<string, number> = {};
      for (const req of recipe.ingredients) {
        const stock = bookState.ingredientCounts[req.ingredientId] || 0;
        if (stock < req.amount) {
          const ingName =
            HIDDEN_CANDY_INGREDIENTS_BY_ID[req.ingredientId]?.name || req.ingredientId;
          pushToast(
            `Thiếu nguyên liệu "${ingName}" (cần ${req.amount}, hiện có ${stock}). Hãy nhận rổ ngày hoặc mua thêm trong Bếp Kết Hợp nhé!`,
            'error'
          );
          setStudioTab('mixer');
          return;
        }
        nextBowl[req.ingredientId] = req.amount;
      }
      bakeryAudio.playBakeryBell();
      setBowl(nextBowl);
      setStudioTab('mixer');
      pushToast(`Đã nạp nguyên liệu "${recipe.title}" vào Bát Trộn!`, 'success');
    },
    [bookState.ingredientCounts, pushToast]
  );

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HIDDEN_RECIPES.filter((recipe) => {
      const isUnlocked = bookState.unlockedRecipeIds.includes(recipe.id);
      const isFav = bookState.favoriteRecipeIds.includes(recipe.id);
      if (bookFilter === 'unlocked' && !isUnlocked) return false;
      if (bookFilter === 'locked' && isUnlocked) return false;
      if (bookFilter === 'favorite' && !isFav) return false;
      if (!q) return true;
      return (
        recipe.title.toLowerCase().includes(q) ||
        recipe.flavorProfile.toLowerCase().includes(q) ||
        recipe.hint.toLowerCase().includes(q) ||
        recipe.exclusiveStory.spotlightName.toLowerCase().includes(q) ||
        recipe.exclusiveStory.storyTitle.toLowerCase().includes(q)
      );
    });
  }, [
    bookFilter,
    bookState.favoriteRecipeIds,
    bookState.unlockedRecipeIds,
    searchQuery,
  ]);

  const unlockedCount = bookState.unlockedRecipeIds.length;
  const readStoryCount = bookState.readStoryRecipeIds.length;
  const progressPct = Math.round((unlockedCount / HIDDEN_RECIPES.length) * 100);

  const openedStoryRecipe = openedStoryRecipeId
    ? HIDDEN_RECIPES_BY_ID[openedStoryRecipeId] || null
    : null;

  const matchedCharacters = useMemo<Character[]>(() => {
    if (!openedStoryRecipe) return [];
    const keywords = openedStoryRecipe.exclusiveStory.characterMatchKeywords.map((k) =>
      k.toLowerCase()
    );
    const hits = characters.filter((c) => {
      const hay = `${c.name} ${c.realName} ${c.nickname} ${c.roleTitle} ${c.world} ${c.description} ${c.tags?.join(' ') || ''}`.toLowerCase();
      return keywords.some((kw) => hay.includes(kw));
    });
    if (hits.length > 0) return hits.slice(0, 4);
    return characters.slice(0, 3);
  }, [characters, openedStoryRecipe]);

  return (
    <div className="space-y-6 pb-8 tbgm-blackthorn-dining-scope">
      {/* Studio Hero Header */}
      <section className="bakery-card rounded-3xl p-5 sm:p-6 border border-rose-200/90 dark:border-rose-700/40 bg-gradient-to-br from-rose-50/90 via-pink-50/85 to-purple-50/85 dark:from-rose-950/35 dark:via-pink-950/30 dark:to-purple-950/35 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                bakeryAudio.playBakeryBell();
                onBack();
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 dark:bg-black/35 border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-bold cursor-pointer transition whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại Góc Giải Trí</span>
            </button>

            {onOpenBakingBook && (
              <button
                type="button"
                onClick={() => {
                  bakeryAudio.playBakeryBell();
                  onOpenBakingBook();
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-600/40 text-amber-800 dark:text-amber-200 hover:border-amber-500 text-xs font-bold cursor-pointer transition whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Sổ Tay Làm Bánh</span>
              </button>
            )}
          </div>

          <div className="text-xs font-mono-num font-bold text-rose-700 dark:text-rose-300">
            Dream hiện có: {totalDream.toLocaleString('vi-VN')}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              <ChefHat className="w-3.5 h-3.5" />
              <span>PHỐ ẨM THỰC · XƯỞNG PHÉP THUẬT KẸO NGỌT</span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--tbgm-text)] flex items-center gap-2.5">
              <span>🔮</span>
              <span>Sách Công Thức Ẩn</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-2xl leading-relaxed">
              Kết hợp đúng tỷ lệ các nguyên liệu kẹo ngọt để khám phá 16 công thức bí truyền, nhận kỷ vật vào Túi Đồ và mở ra những trang truyện nhân vật độc quyền.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 px-4 py-3 rounded-2xl bg-white/85 dark:bg-black/35 border border-rose-200/80 dark:border-rose-700/40 text-center font-mono-num shrink-0">
            <div>
              <div className="text-base sm:text-lg font-extrabold text-rose-600 dark:text-rose-300">
                {unlockedCount}/{HIDDEN_RECIPES.length}
              </div>
              <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">Công thức mở</div>
            </div>
            <div>
              <div className="text-base sm:text-lg font-extrabold text-purple-600 dark:text-purple-300">
                {readStoryCount}/{HIDDEN_RECIPES.length}
              </div>
              <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">Truyện đã đọc</div>
            </div>
            <div>
              <div className="text-base sm:text-lg font-extrabold text-amber-600 dark:text-amber-300">
                {bookState.totalCrafts}
              </div>
              <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">Lần pha chế</div>
            </div>
          </div>
        </div>

        {/* Discovery progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--tbgm-muted)] font-mono-num">
            <span>Tiến độ sưu tập Sách Công Thức Ẩn</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/80 dark:bg-black/40 overflow-hidden border border-rose-200/70 dark:border-rose-700/40">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Segmented Sub-tabs */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              bakeryAudio.playBakeryBell();
              setStudioTab('mixer');
            }}
            className={`min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 ${
              studioTab === 'mixer'
                ? 'bakery-btn-primary text-white shadow-sm'
                : 'bg-white/85 dark:bg-black/35 border border-[var(--tbgm-border)] text-[var(--tbgm-text)] hover:border-rose-400'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            <span>Bếp Kết Hợp Kẹo Ngọt</span>
          </button>

          <button
            type="button"
            onClick={() => {
              bakeryAudio.playBakeryBell();
              setStudioTab('book');
            }}
            className={`min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 ${
              studioTab === 'book'
                ? 'bakery-btn-primary text-white shadow-sm'
                : 'bg-white/85 dark:bg-black/35 border border-[var(--tbgm-border)] text-[var(--tbgm-text)] hover:border-rose-400'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Sách Công Thức & Truyện ({HIDDEN_RECIPES.length})</span>
          </button>
        </div>
      </section>

      {studioTab === 'mixer' ? (
        <div className="space-y-6">
          {/* Mixing Bowl + Daily Candy Basket */}
          <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--tbgm-text)] flex items-center gap-2">
                  <span>🥣</span>
                  <span>Bát Trộn Phép Thuật</span>
                </h2>
                <p className="text-xs text-[var(--tbgm-muted)]">
                  Chọn tối đa {MAX_BOWL_TYPES} loại nguyên liệu (tổng tối đa {MAX_BOWL_UNITS} phần), sau đó bấm Kết hợp nguyên liệu.
                </p>
              </div>

              <button
                type="button"
                onClick={handleClaimDailyBasket}
                disabled={!basketClaimable}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0 ${
                  basketClaimable
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer'
                    : 'bg-slate-200/80 dark:bg-white/10 text-[var(--tbgm-muted)] cursor-not-allowed'
                }`}
              >
                <Gift className="w-4 h-4" />
                <span>
                  {basketClaimable
                    ? 'Nhận rổ kẹo hôm nay (+18 món)'
                    : 'Đã nhận rổ kẹo hôm nay'}
                </span>
              </button>
            </div>

            {bowlEntries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-rose-300 dark:border-rose-700/50 bg-rose-50/50 dark:bg-rose-950/20 p-6 text-center space-y-1.5">
                <div className="text-3xl">🍬</div>
                <div className="text-sm font-bold text-[var(--tbgm-text)]">
                  Bát trộn đang trống
                </div>
                <p className="text-xs text-[var(--tbgm-muted)]">
                  Hãy bấm “+1 vào bát” ở kho 18 nguyên liệu kẹo ngọt bên dưới hoặc chọn một gợi ý từ tab Sách Công Thức.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {bowlEntries.map(({ ingredient, qty }) => (
                  <div
                    key={ingredient.id}
                    className="rounded-2xl bg-rose-50/75 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-700/40 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0">{ingredient.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--tbgm-text)] truncate">
                          {ingredient.name}
                        </div>
                        <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                          Trong bát: x{qty}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAdjustBowl(ingredient.id, -1)}
                        aria-label={`Giảm ${ingredient.name}`}
                        className="w-8 h-8 rounded-full bg-white dark:bg-black/40 border border-[var(--tbgm-border)] hover:border-rose-400 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdjustBowl(ingredient.id, 1)}
                        aria-label={`Tăng ${ingredient.name}`}
                        className="w-8 h-8 rounded-full bg-white dark:bg-black/40 border border-[var(--tbgm-border)] hover:border-rose-400 flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs font-mono-num text-[var(--tbgm-muted)]">
                Đã chọn: <strong className="text-[var(--tbgm-text)]">{bowlEntries.length}/{MAX_BOWL_TYPES}</strong> loại ·{' '}
                <strong className="text-[var(--tbgm-text)]">{totalBowlUnits}/{MAX_BOWL_UNITS}</strong> phần
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {bowlEntries.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearBowl}
                    className="min-h-[42px] px-4 py-2 rounded-full bg-white dark:bg-black/35 border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Xóa bát trộn</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCombine}
                  className="min-h-[42px] px-6 py-2.5 rounded-full bakery-btn-primary text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Kết hợp nguyên liệu</span>
                </button>
              </div>
            </div>

            {lastResult && (
              <div
                className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  lastResult.matchedRecipe
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700/50'
                    : 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700/50'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    {lastResult.matchedRecipe
                      ? lastResult.isFirstDiscovery
                        ? 'KHÁM PHÁ CÔNG THỨC ẨN MỚI'
                        : 'CHẾ BIẾN THÀNH CÔNG'
                      : 'KẾT QUẢ THỬ NGHIỆM'}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[var(--tbgm-text)] leading-relaxed">
                    {lastResult.hintMessage}
                  </p>
                </div>

                {lastResult.matchedRecipe && (
                  <button
                    type="button"
                    onClick={() => handleOpenStory(lastResult.matchedRecipe!.id)}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Đọc câu chuyện độc quyền</span>
                  </button>
                )}
              </div>
            )}
          </section>

          {/* 18 Candy Ingredient Pantry */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                Kho 18 Nguyên Liệu Kẹo Ngọt
              </h2>
              <span className="text-xs text-[var(--tbgm-muted)]">
                Bấm “+1 vào bát” để phối chế hoặc nhập thêm bằng Dream
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {HIDDEN_CANDY_INGREDIENTS.map((ing) => {
                const stock = bookState.ingredientCounts[ing.id] || 0;
                const inBowl = bowl[ing.id] || 0;
                const bundleCost = ing.costDream * 3;
                const canAffordBundle = totalDream >= bundleCost;

                return (
                  <div
                    key={ing.id}
                    className="bakery-card rounded-2xl p-4 flex flex-col justify-between gap-3 border border-[var(--tbgm-border)] hover:border-rose-300 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl shrink-0">{ing.emoji}</span>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[var(--tbgm-text)] truncate">
                              {ing.name}
                            </div>
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                              {ing.tierLabel} · {ing.flavorTag}
                            </div>
                          </div>
                        </div>
                        <div className="text-right font-mono-num shrink-0">
                          <div className="text-sm font-extrabold text-[var(--tbgm-text)]">
                            x{stock}
                          </div>
                          {inBowl > 0 && (
                            <div className="text-[10px] font-bold text-rose-600 dark:text-rose-300">
                              Đang chọn {inBowl}
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                        {ing.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAdjustBowl(ing.id, 1)}
                        disabled={stock <= inBowl}
                        className={`flex-1 min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                          stock > inBowl
                            ? 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer'
                            : 'bg-slate-200/80 dark:bg-white/10 text-[var(--tbgm-muted)] cursor-not-allowed'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+1 vào bát</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBuyIngredient(ing.id, 3)}
                        disabled={!canAffordBundle}
                        className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold font-mono-num border transition whitespace-nowrap shrink-0 ${
                          canAffordBundle
                            ? 'bg-white dark:bg-black/35 border-[var(--tbgm-border)] hover:border-amber-400 text-[var(--tbgm-text)] cursor-pointer'
                            : 'bg-slate-100/70 dark:bg-white/5 border-transparent text-[var(--tbgm-muted)] cursor-not-allowed'
                        }`}
                      >
                        Mua +3 · {bundleCost} Dream
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* TAB 2: 16 HIDDEN RECIPES & EXCLUSIVE STORIES */
        <div className="space-y-4">
          <div className="bakery-card rounded-2xl p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên bánh ẩn, nhân vật kể chuyện hoặc gợi ý hương vị..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/90 dark:bg-black/35 border border-[var(--tbgm-border)] focus:outline-none focus:border-rose-400 text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `Tất cả (${HIDDEN_RECIPES.length})` },
                  { id: 'unlocked', label: `Đã mở khóa (${unlockedCount})` },
                  {
                    id: 'locked',
                    label: `Chưa mở khóa (${HIDDEN_RECIPES.length - unlockedCount})`,
                  },
                  {
                    id: 'favorite',
                    label: `Yêu thích (${bookState.favoriteRecipeIds.length})`,
                  },
                ] as Array<{ id: BookFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    bakeryAudio.playBakeryBell();
                    setBookFilter(tab.id);
                  }}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                    bookFilter === tab.id
                      ? 'bakery-btn-primary text-white shadow-sm'
                      : 'bg-white/85 dark:bg-black/35 border border-[var(--tbgm-border)] text-[var(--tbgm-text)] hover:border-rose-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredRecipes.length === 0 ? (
            <div className="bakery-card rounded-3xl p-8 text-center space-y-2">
              <div className="text-3xl">📖</div>
              <div className="text-sm font-bold text-[var(--tbgm-text)]">
                Không tìm thấy công thức phù hợp
              </div>
              <p className="text-xs text-[var(--tbgm-muted)]">
                Thử đổi bộ lọc hoặc từ khóa tìm kiếm khác nhé.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRecipes.map((recipe) => {
                const isUnlocked = bookState.unlockedRecipeIds.includes(recipe.id);
                const isRead = bookState.readStoryRecipeIds.includes(recipe.id);
                const isFav = bookState.favoriteRecipeIds.includes(recipe.id);
                const clueRevealed =
                  isUnlocked || bookState.discoveredClueIds.includes(recipe.id);
                const craftCount = bookState.craftedCounts[recipe.id] || 0;

                return (
                  <article
                    key={recipe.id}
                    className="group bakery-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-4 border border-[var(--tbgm-border)] hover:border-rose-300 transition-all"
                  >
                    <div className="space-y-3">
                      <RecipeArtworkFrame
                        src={recipe.artworkUrl}
                        alt={recipe.title}
                        emoji={recipe.emoji}
                        locked={!isUnlocked}
                        className="w-full h-44 rounded-2xl"
                      />

                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                            CÔNG THỨC #{recipe.numberLabel} · {recipe.rarity} · {recipe.flavorProfile}
                          </div>
                          <h3 className="font-display font-bold text-lg text-[var(--tbgm-text)] leading-snug">
                            {isUnlocked
                              ? `${recipe.emoji} ${recipe.title}`
                              : `🔮 Bí Kíp Đang Khóa #${recipe.numberLabel}`}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(recipe.id)}
                          aria-label={isFav ? 'Bỏ yêu thích' : 'Yêu thích'}
                          className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition ${
                            isFav
                              ? 'bg-rose-500 border-rose-500 text-white'
                              : 'bg-white/85 dark:bg-black/35 border-[var(--tbgm-border)] text-[var(--tbgm-muted)] hover:text-rose-500'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {isUnlocked ? (
                        <div className="space-y-2">
                          <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                            {recipe.tastingNote}
                          </p>
                          <div className="text-xs font-semibold text-[var(--tbgm-text)]">
                            Thành phần:{' '}
                            <span className="font-normal text-[var(--tbgm-muted)]">
                              {recipe.ingredients
                                .map((req) => {
                                  const ing = HIDDEN_CANDY_INGREDIENTS_BY_ID[req.ingredientId];
                                  return `${req.amount}x ${ing?.emoji || ''} ${ing?.name || req.ingredientId}`;
                                })
                                .join(' + ')}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                            Đã chế biến {craftCount} lần · Truyện:{' '}
                            <span
                              className={
                                isRead
                                  ? 'font-bold text-emerald-600 dark:text-emerald-300'
                                  : 'font-bold text-rose-600 dark:text-rose-300'
                              }
                            >
                              {isRead ? 'Đã đọc' : 'Chưa đọc'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs text-[var(--tbgm-text)] leading-relaxed">
                            Gợi ý: {recipe.hint}
                          </p>
                          {clueRevealed && (
                            <div className="rounded-xl p-2.5 bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/40 text-xs text-amber-900 dark:text-amber-100 font-medium">
                              Định lượng bí mật:{' '}
                              {recipe.ingredients
                                .map((req) => {
                                  const ing = HIDDEN_CANDY_INGREDIENTS_BY_ID[req.ingredientId];
                                  return `${req.amount}x ${ing?.emoji || ''} ${ing?.name || req.ingredientId}`;
                                })
                                .join(' + ')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {isUnlocked ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenStory(recipe.id)}
                            className="flex-1 min-h-[40px] px-4 py-2 rounded-xl bakery-btn-primary text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Đọc câu chuyện độc quyền</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickFillRecipe(recipe)}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Nạp nhanh vào bát
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              bakeryAudio.playBakeryBell();
                              setStudioTab('mixer');
                            }}
                            className="flex-1 min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>Thử pha chế ngay</span>
                          </button>

                          {!clueRevealed ? (
                            <button
                              type="button"
                              onClick={() => handleUnlockClue(recipe)}
                              disabled={totalDream < CLUE_UNLOCK_COST_DREAM}
                              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold font-mono-num border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                                totalDream >= CLUE_UNLOCK_COST_DREAM
                                  ? 'bg-white dark:bg-black/35 border-[var(--tbgm-border)] hover:border-amber-400 cursor-pointer'
                                  : 'bg-slate-100/70 dark:bg-white/5 border-transparent text-[var(--tbgm-muted)] cursor-not-allowed'
                              }`}
                            >
                              <HelpCircle className="w-3.5 h-3.5" />
                              <span>Mở gợi ý · {CLUE_UNLOCK_COST_DREAM} Dream</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleQuickFillRecipe(recipe)}
                              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Nạp nhanh vào bát
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Exclusive Character Story Reader Modal */}
      {openedStoryRecipe && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={() => setOpenedStoryRecipeId(null)}
        >
          <div
            className="w-full max-w-2xl bakery-card rounded-3xl overflow-hidden border border-rose-300/80 dark:border-rose-600/40 bg-white dark:bg-zinc-950 shadow-2xl my-auto max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 sm:h-56 shrink-0">
              <RecipeArtworkFrame
                src={openedStoryRecipe.artworkUrl}
                alt={openedStoryRecipe.title}
                emoji={openedStoryRecipe.emoji}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => setOpenedStoryRecipeId(null)}
                aria-label="Đóng truyện"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div className="space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                  CÂU CHUYỆN ĐỘC QUYỀN #{openedStoryRecipe.numberLabel} · {openedStoryRecipe.title}
                </div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--tbgm-text)]">
                  {openedStoryRecipe.exclusiveStory.storyTitle}
                </h2>
                <div className="text-xs sm:text-sm font-semibold text-purple-700 dark:text-purple-300">
                  {openedStoryRecipe.exclusiveStory.spotlightEmoji}{' '}
                  {openedStoryRecipe.exclusiveStory.spotlightName} ·{' '}
                  {openedStoryRecipe.exclusiveStory.spotlightRole}
                </div>
              </div>

              <div className="rounded-2xl p-3.5 bg-rose-50/85 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-700/40 text-xs sm:text-sm italic font-medium text-[var(--tbgm-text)]">
                “{openedStoryRecipe.exclusiveStory.secretQuote}”
              </div>

              <div className="space-y-3 text-sm text-[var(--tbgm-text)] leading-relaxed">
                {openedStoryRecipe.exclusiveStory.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="rounded-2xl p-3.5 bg-amber-50/85 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-700/40 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <div className="font-bold text-amber-800 dark:text-amber-200">
                    🎁 Kỷ vật: {openedStoryRecipe.exclusiveStory.keepsakeTitle}
                  </div>
                  <div className="text-[var(--tbgm-muted)]">
                    Đã lưu vĩnh viễn trong Túi Đồ của Chủ Tiệm
                  </div>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              </div>

              {matchedCharacters.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Nhân vật đồng điệu tại Tiệm</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchedCharacters.map((char) => (
                      <div
                        key={char.id}
                        className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 flex items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[var(--tbgm-text)] truncate">
                            {char.emoji || '🧁'} {char.name}
                          </div>
                          <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                            {char.roleTitle || char.world || 'Thành viên Tiệm Bánh'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            bakeryAudio.playBakeryBell();
                            setOpenedStoryRecipeId(null);
                            openCharacterDetail(char.id);
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Gặp nhân vật
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
