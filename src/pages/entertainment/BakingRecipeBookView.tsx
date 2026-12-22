import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Copy,
  Flame,
  Heart,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Thermometer,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { EntertainmentState } from '../../types';
import { LOCAL_MODULES_SYNCED_EVENT } from '../../utils/appSync';
import { bakeryAudio } from '../../utils/helpers';
import magicBakeryOven2dBg from '../../assets/images/magic_bakery_oven_2d_bg_1796644234502.jpg';
import {
  BAKING_RECIPE_BOOK_EVENT,
  BAKING_RECIPE_BOOK_STORAGE_KEY,
  BAKING_RECIPE_CATEGORIES,
  BAKING_RECIPE_EMOJIS,
  deleteBakingRecipe,
  incrementBakedCount,
  readBakingRecipeBookState,
  toggleFavoriteBakingRecipe,
  upsertBakingRecipe,
  type BakingRecipeBookState,
  type BakingRecipeCategory,
  type BakingRecipeDifficulty,
  type BakingRecipeItem,
} from '../../utils/bakingRecipeBookStore';

interface BakingRecipeBookViewProps {
  onBack: () => void;
  onOpenHiddenRecipeBook?: () => void;
}

const DIFFICULTIES: BakingRecipeDifficulty[] = ['Dễ', 'Vừa', 'Khó', 'Nghệ Nhân'];

type OvenRevealPhase = 'baking' | 'opening' | 'fresh';

/* ============================================================================
   Mini Illustrated Oven SVG (Plays right before the recipe pops out fresh!)
   ============================================================================ */
const MiniOvenRevealArtwork: React.FC<{ emoji: string; phase: OvenRevealPhase }> = ({
  emoji,
  phase,
}) => {
  const isOpening = phase === 'opening';
  return (
    <div
      className={`relative w-44 h-44 mx-auto select-none flex items-center justify-center ${
        phase === 'baking' ? 'tbgm-mini-oven-baking' : ''
      }`}
    >
      {/* Warm radial glow when oven door opens */}
      <div
        aria-hidden="true"
        className={`absolute inset-2 rounded-full transition-all duration-300 pointer-events-none ${
          isOpening
            ? 'opacity-100 scale-125 bg-amber-300/45'
            : 'opacity-65 scale-100 bg-orange-300/30'
        }`}
      />

      {/* Rising steam curls above chimney */}
      <div aria-hidden="true" className="absolute -top-2 right-9 flex gap-1.5 pointer-events-none">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-100/90 tbgm-fresh-steam-1" />
        <span className="w-2 h-2 rounded-full bg-rose-100/90 tbgm-fresh-steam-2" />
        <span className="w-2.5 h-2.5 rounded-full bg-orange-100/90 tbgm-fresh-steam-3" />
      </div>

      {/* Golden crumb sparks bursting when door opens */}
      {isOpening && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <span className="absolute top-5 left-5 text-base tbgm-fresh-spark">✨</span>
          <span className="absolute top-3 right-6 text-lg tbgm-fresh-spark">🌟</span>
          <span className="absolute bottom-8 left-4 text-sm tbgm-fresh-spark">✨</span>
          <span className="absolute bottom-6 right-4 text-base tbgm-fresh-spark">💫</span>
        </div>
      )}

      <svg
        viewBox="0 0 180 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-40 h-40 relative z-10 overflow-visible"
        aria-hidden="true"
      >
        {/* Chimney */}
        <rect x="116" y="24" width="18" height="22" rx="4" fill="#d97757" stroke="#7c2d12" strokeWidth="2.4" />
        <rect x="112" y="20" width="26" height="7" rx="3.5" fill="#fbbf24" stroke="#7c2d12" strokeWidth="2.2" />

        {/* Oven Feet */}
        <rect x="44" y="152" width="14" height="10" rx="4" fill="#b45309" stroke="#7c2d12" strokeWidth="2" />
        <rect x="122" y="152" width="14" height="10" rx="4" fill="#b45309" stroke="#7c2d12" strokeWidth="2" />

        {/* Main Arched Oven Body */}
        <path
          d="M32 82 C32 48, 58 34, 90 34 C122 34, 148 48, 148 82 L148 144 C148 151, 142 156, 135 156 L45 156 C38 156, 32 151, 32 144 Z"
          fill="#fff5e6"
          stroke="#7c2d12"
          strokeWidth="3"
        />

        {/* Top Dial + Knobs */}
        <circle cx="90" cy="54" r="11" fill="#fffbeb" stroke="#9a3412" strokeWidth="2.2" />
        <line
          x1="90"
          y1="54"
          x2={isOpening ? '97' : '90'}
          y2={isOpening ? '49' : '46'}
          stroke="#e11d48"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="58" cy="56" r="5" fill="#d97757" stroke="#7c2d12" strokeWidth="1.8" />
        <circle cx="122" cy="56" r="5" fill="#d97757" stroke="#7c2d12" strokeWidth="1.8" />

        {/* Hearth Frame */}
        <rect x="48" y="74" width="84" height="72" rx="16" fill="#5c2824" stroke="#3f1a18" strokeWidth="2.4" />

        {/* Glowing Warm Interior */}
        <rect
          x="54"
          y="80"
          width="72"
          height="60"
          rx="12"
          fill={isOpening ? '#fef08a' : '#fb923c'}
        />

        {/* Flickering Mini Flames */}
        <path
          d="M66 138 C64 130, 69 125, 72 121 C75 125, 78 130, 76 138 Z"
          fill="#f97316"
          className="tbgm-mini-oven-flame"
        />
        <path
          d="M84 138 C81 127, 88 121, 90 116 C93 122, 99 127, 96 138 Z"
          fill="#fde047"
          className="tbgm-mini-oven-flame"
        />
        <path
          d="M104 138 C102 130, 107 125, 110 121 C113 125, 116 130, 114 138 Z"
          fill="#f97316"
          className="tbgm-mini-oven-flame"
        />

        {/* Oven Rack */}
        <line x1="56" y1="126" x2="124" y2="126" stroke="#7c2d12" strokeWidth="3" strokeLinecap="round" />

        {/* Swinging Glass Door */}
        <g className={`tbgm-mini-oven-door ${isOpening ? 'tbgm-mini-oven-door-opened' : ''}`}>
          <rect
            x="54"
            y="80"
            width="72"
            height="60"
            rx="12"
            fill="#ffffff"
            fillOpacity="0.22"
            stroke="#9a3412"
            strokeWidth="2"
          />
          <line x1="63" y1="90" x2="78" y2="90" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.65" />
          <rect x="74" y="138" width="32" height="5" rx="2.5" fill="#fde68a" stroke="#7c2d12" strokeWidth="1.6" />
        </g>
      </svg>

      {/* The pastry icon glowing inside the oven window & rising slightly as it opens */}
      <span
        className={`absolute z-20 text-3xl transition-all duration-300 pointer-events-none ${
          isOpening ? 'translate-y-1 scale-125' : 'translate-y-4 scale-100'
        }`}
      >
        {emoji}
      </span>
    </div>
  );
};

/* ============================================================================
   Recipe Editor Form State
   ============================================================================ */
interface RecipeDraftForm {
  id?: string;
  title: string;
  emoji: string;
  category: BakingRecipeCategory;
  difficulty: BakingRecipeDifficulty;
  prepTime: string;
  bakeTemp: string;
  servings: string;
  ingredients: string[];
  steps: string[];
  notes: string;
  favorite: boolean;
}

function createBlankDraft(): RecipeDraftForm {
  return {
    title: '',
    emoji: '🍰',
    category: 'Ý Tưởng Mới',
    difficulty: 'Vừa',
    prepTime: '25 phút',
    bakeTemp: '175°C · 25 phút',
    servings: '4–6 phần',
    ingredients: ['', '', ''],
    steps: ['', '', ''],
    notes: '',
    favorite: false,
  };
}

function draftFromRecipe(r: BakingRecipeItem): RecipeDraftForm {
  return {
    id: r.id,
    title: r.title,
    emoji: r.emoji,
    category: r.category,
    difficulty: r.difficulty,
    prepTime: r.prepTime,
    bakeTemp: r.bakeTemp,
    servings: r.servings,
    ingredients: r.ingredients.length > 0 ? [...r.ingredients] : [''],
    steps: r.steps.length > 0 ? [...r.steps] : [''],
    notes: r.notes,
    favorite: r.favorite,
  };
}

/* ============================================================================
   Main View: Sổ Tay Công Thức
   ============================================================================ */
export const BakingRecipeBookView: React.FC<BakingRecipeBookViewProps> = React.memo(
  ({ onBack, onOpenHiddenRecipeBook }) => {
  const { updateEntertainment, pushToast } = useBakery();

  const [book, setBook] = useState<BakingRecipeBookState>(() => readBakingRecipeBookState());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Tất cả' | 'Yêu thích' | BakingRecipeCategory>('Tất cả');

  // Active opened recipe + Mini Oven reveal animation state
  const [openedRecipeId, setOpenedRecipeId] = useState<string | null>(null);
  const [ovenPhase, setOvenPhase] = useState<OvenRevealPhase>('baking');
  const [revealNonce, setRevealNonce] = useState(0);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  // Create / Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<RecipeDraftForm>(() => createBlankDraft());
  const [bulkIngredientText, setBulkIngredientText] = useState('');
  const [showBulkIngredients, setShowBulkIngredients] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const clearOvenTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearOvenTimers(), [clearOvenTimers]);

  // Cross-tab & cloud sync listener
  useEffect(() => {
    const refresh = () => setBook(readBakingRecipeBookState());
    const onStorage = (ev: StorageEvent) => {
      if (!ev.key || ev.key === BAKING_RECIPE_BOOK_STORAGE_KEY) refresh();
    };
    window.addEventListener(BAKING_RECIPE_BOOK_EVENT, refresh);
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(BAKING_RECIPE_BOOK_EVENT, refresh);
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const openedRecipe = useMemo(
    () => (openedRecipeId ? book.recipes.find((r) => r.id === openedRecipeId) || null : null),
    [book.recipes, openedRecipeId]
  );

  const triggerOvenReveal = useCallback(
    (recipeId: string) => {
      clearOvenTimers();
      setOpenedRecipeId(recipeId);
      setCheckedIngredients({});
      setCheckedSteps({});
      setConfirmDeleteId(null);
      setOvenPhase('baking');
      setRevealNonce((n) => n + 1);
      bakeryAudio.playChime(523.25);

      const t1 = window.setTimeout(() => {
        setOvenPhase('opening');
        bakeryAudio.playChime(1046.5);
      }, 540);
      const t2 = window.setTimeout(() => {
        setOvenPhase('fresh');
      }, 920);
      timersRef.current.push(t1, t2);
    },
    [clearOvenTimers]
  );

  const skipOvenReveal = useCallback(() => {
    clearOvenTimers();
    setOvenPhase('fresh');
  }, [clearOvenTimers]);

  const closeRecipeModal = useCallback(() => {
    clearOvenTimers();
    setOpenedRecipeId(null);
    setConfirmDeleteId(null);
  }, [clearOvenTimers]);

  const grantBakingReward = useCallback(
    (dreamGain: number, candyGain: number, expGain: number) => {
      updateEntertainment((prev: EntertainmentState) => {
        const nextDream = { ...(prev.dreamBalances || {}) };
        const nextCandy = { ...(prev.candyBalances || {}) };
        nextDream.A = (nextDream.A || 0) + dreamGain;
        nextCandy.A = (nextCandy.A || 0) + candyGain;
        return {
          ...prev,
          coins: (prev.coins || 0) + dreamGain,
          exp: (prev.exp || 0) + expGain,
          dreamBalances: nextDream,
          candyBalances: nextCandy,
        };
      });
    },
    [updateEntertainment]
  );

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return book.recipes.filter((r) => {
      if (selectedCategory === 'Yêu thích' && !r.favorite) return false;
      if (
        selectedCategory !== 'Tất cả' &&
        selectedCategory !== 'Yêu thích' &&
        r.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.notes.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q)) ||
        r.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [book.recipes, searchQuery, selectedCategory]);

  const favoriteCount = useMemo(
    () => book.recipes.filter((r) => r.favorite).length,
    [book.recipes]
  );
  const totalBakedCount = useMemo(
    () => book.recipes.reduce((sum, r) => sum + (r.bakedCount || 0), 0),
    [book.recipes]
  );

  const handleOpenCreate = () => {
    setDraft(createBlankDraft());
    setBulkIngredientText('');
    setShowBulkIngredients(false);
    setEditorOpen(true);
  };

  const handleOpenEdit = (recipe: BakingRecipeItem) => {
    setDraft(draftFromRecipe(recipe));
    setBulkIngredientText('');
    setShowBulkIngredients(false);
    setEditorOpen(true);
  };

  const handleDuplicateRecipe = (recipe: BakingRecipeItem) => {
    const { state, saved } = upsertBakingRecipe({
      title: `${recipe.title} (Bản biến tấu)`,
      emoji: recipe.emoji,
      category: recipe.category,
      difficulty: recipe.difficulty,
      prepTime: recipe.prepTime,
      bakeTemp: recipe.bakeTemp,
      servings: recipe.servings,
      ingredients: [...recipe.ingredients],
      steps: [...recipe.steps],
      notes: recipe.notes,
      favorite: false,
    });
    setBook(state);
    pushToast(`📖 Đã nhân bản công thức "${saved.title}"!`, 'sparkle');
    triggerOvenReveal(saved.id);
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = draft.title.trim();
    if (!cleanTitle) {
      pushToast('Anh hãy nhập Tên món bánh trước khi lưu nhé!', 'info');
      return;
    }
    const cleanIngredients = draft.ingredients.map((s) => s.trim()).filter(Boolean);
    const cleanSteps = draft.steps.map((s) => s.trim()).filter(Boolean);
    if (cleanIngredients.length === 0) {
      pushToast('Anh hãy thêm ít nhất 1 nguyên liệu cho công thức nhé!', 'info');
      return;
    }
    if (cleanSteps.length === 0) {
      pushToast('Anh hãy thêm ít nhất 1 bước thực hiện nhé!', 'info');
      return;
    }

    const { state, saved, isNew } = upsertBakingRecipe({
      id: draft.id,
      title: cleanTitle,
      emoji: draft.emoji,
      category: draft.category,
      difficulty: draft.difficulty,
      prepTime: draft.prepTime,
      bakeTemp: draft.bakeTemp,
      servings: draft.servings,
      ingredients: cleanIngredients,
      steps: cleanSteps,
      notes: draft.notes,
      favorite: draft.favorite,
    });
    setBook(state);
    setEditorOpen(false);
    if (isNew) {
      grantBakingReward(150, 60, 90);
      pushToast(`🔥 Đã lưu công thức "${saved.title}" vào Sổ Tay (+150 Dream · +90 EXP)!`, 'sparkle');
    } else {
      pushToast(`✨ Đã cập nhật công thức "${saved.title}"!`, 'sparkle');
    }
    triggerOvenReveal(saved.id);
  };

  const handleToggleFavorite = (recipeId: string, ev?: React.MouseEvent) => {
    ev?.stopPropagation();
    const next = toggleFavoriteBakingRecipe(recipeId);
    setBook(next);
    bakeryAudio.playChime(784);
  };

  const handleDeleteConfirmed = (recipe: BakingRecipeItem) => {
    const next = deleteBakingRecipe(recipe.id);
    setBook(next);
    closeRecipeModal();
    pushToast(`Đã xóa công thức "${recipe.title}" khỏi sổ tay.`, 'info');
  };

  const handleMarkBaked = (recipe: BakingRecipeItem) => {
    const next = incrementBakedCount(recipe.id);
    setBook(next);
    grantBakingReward(120, 50, 75);
    bakeryAudio.playChime(1174.66);
    pushToast(
      `🧁 Nướng thành công "${recipe.title}"! +120 Dream · +50 Candy · +75 EXP!`,
      'sparkle'
    );
  };

  const applyBulkIngredients = () => {
    const lines = bulkIngredientText
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    setDraft((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients.filter((x) => x.trim()), ...lines],
    }));
    setBulkIngredientText('');
    setShowBulkIngredients(false);
  };

  const completedStepsCount = useMemo(() => {
    if (!openedRecipe) return 0;
    return openedRecipe.steps.reduce((acc, _, idx) => acc + (checkedSteps[idx] ? 1 : 0), 0);
  }, [checkedSteps, openedRecipe]);

  return (
    <div className="space-y-6 pb-16 tbgm-blackthorn-dining-scope">
      {/* Top Cozy Bakery Header */}
      <section className="bakery-card rounded-3xl p-5 sm:p-7 border-2 border-amber-300/80 dark:border-amber-500/35 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-amber-100/65 via-rose-50/35 to-transparent dark:from-amber-500/15 dark:via-rose-500/10 dark:to-transparent"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 dark:bg-black/35 border border-[var(--tbgm-border)] hover:border-amber-400 text-xs font-bold cursor-pointer transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quay lại Góc Giải Trí</span>
              </button>
              {onOpenHiddenRecipeBook && (
                <button
                  type="button"
                  onClick={() => {
                    bakeryAudio.playBakeryBell();
                    onOpenHiddenRecipeBook();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50/90 dark:bg-rose-950/35 border border-rose-300/80 dark:border-rose-600/40 text-rose-700 dark:text-rose-200 hover:border-rose-500 text-xs font-bold cursor-pointer transition whitespace-nowrap"
                >
                  <span>🔮</span>
                  <span>Sách Công Thức Ẩn</span>
                </button>
              )}
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                <ChefHat className="w-3.5 h-3.5" />
                Phố Ẩm Thực · Kho Lưu Công Thức Bánh
              </span>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
              <span>📖</span>
              <span>Sổ Tay Công Thức Làm Bánh</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-2xl leading-relaxed">
              Lưu giữ trọn vẹn mọi ý tưởng công thức làm bánh với tên món, nguyên liệu chi tiết và từng bước thực hiện. Chạm vào bất kỳ ý tưởng nào để xem hoạt ảnh <strong>Lò Nướng ra lò nóng hổi</strong>!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300/75 dark:border-amber-500/35 text-xs font-mono-num">
              <div className="text-center">
                <div className="font-extrabold text-base text-amber-700 dark:text-amber-300">
                  {book.recipes.length}
                </div>
                <div className="text-[10px] font-bold text-[var(--tbgm-muted)]">Công thức</div>
              </div>
              <div className="w-px h-7 bg-amber-300/60 dark:bg-amber-500/30" />
              <div className="text-center">
                <div className="font-extrabold text-base text-rose-600 dark:text-rose-300">
                  {favoriteCount}
                </div>
                <div className="text-[10px] font-bold text-[var(--tbgm-muted)]">Yêu thích</div>
              </div>
              <div className="w-px h-7 bg-amber-300/60 dark:bg-amber-500/30" />
              <div className="text-center">
                <div className="font-extrabold text-base text-orange-600 dark:text-orange-300">
                  {totalBakedCount}
                </div>
                <div className="text-[10px] font-bold text-[var(--tbgm-muted)]">Mẻ đã nướng</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bakery-btn-primary text-white font-extrabold text-xs sm:text-sm shadow-md cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Viết Công Thức Mới</span>
            </button>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Strip */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm công thức theo tên món, nguyên liệu (dâu, bơ Pháp, matcha...) hoặc bước làm..."
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white/90 dark:bg-black/35 border border-[var(--tbgm-border)] focus:outline-none focus:border-amber-400 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 tbgm-no-scrollbar">
          {(['Tất cả', 'Yêu thích', ...BAKING_RECIPE_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  active
                    ? 'bakery-btn-primary border-transparent shadow-xs'
                    : 'bg-white/85 dark:bg-black/30 border-[var(--tbgm-border)] hover:border-amber-400'
                }`}
              >
                {cat === 'Yêu thích' ? `❤️ Yêu thích (${favoriteCount})` : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipes Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="bakery-card rounded-3xl p-10 text-center space-y-3">
          <div className="text-4xl">🧁</div>
          <h3 className="font-display font-bold text-lg">Chưa tìm thấy công thức phù hợp</h3>
          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-md mx-auto">
            Thử đổi từ khóa tìm kiếm hoặc bấm tạo ngay một ý tưởng làm bánh mới vào Sổ Tay Công Thức nhé!
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bakery-btn-primary text-xs font-extrabold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tạo Công Thức Đầu Tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRecipes.map((recipe) => (
            <div
              key={recipe.id}
              onClick={() => triggerOvenReveal(recipe.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerOvenReveal(recipe.id);
                }
              }}
              className="group bakery-card rounded-3xl p-5 border border-amber-200/85 dark:border-amber-500/25 hover:border-amber-400 hover:-translate-y-1 transition-all duration-150 cursor-pointer flex flex-col justify-between gap-4 shadow-sm hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 via-orange-100 to-rose-100 dark:from-amber-900/50 dark:to-rose-900/40 border border-amber-300/70 dark:border-amber-500/35 flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform">
                      {recipe.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold text-amber-700 dark:text-amber-300 truncate">
                        {recipe.category} · {recipe.difficulty}
                      </div>
                      <h3 className="font-display font-bold text-base leading-snug line-clamp-2">
                        {recipe.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(ev) => handleToggleFavorite(recipe.id, ev)}
                    aria-label={recipe.favorite ? 'Bỏ yêu thích' : 'Yêu thích'}
                    className={`p-2 rounded-xl border transition shrink-0 cursor-pointer ${
                      recipe.favorite
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 text-rose-500'
                        : 'bg-white/75 dark:bg-black/25 border-[var(--tbgm-border)] text-[var(--tbgm-muted)] hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${recipe.favorite ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[var(--tbgm-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5 text-orange-500" />
                    {recipe.bakeTemp}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    {recipe.prepTime}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-rose-500" />
                    {recipe.servings}
                  </span>
                </div>

                {/* Quick Ingredients Preview */}
                <div className="rounded-2xl bg-amber-50/65 dark:bg-black/25 border border-amber-200/60 dark:border-white/10 p-3 space-y-1">
                  <div className="text-[11px] font-extrabold text-amber-800 dark:text-amber-200">
                    🥣 {recipe.ingredients.length} nguyên liệu · 📝 {recipe.steps.length} bước thực hiện
                  </div>
                  <p className="text-xs text-[var(--tbgm-muted)] line-clamp-2 leading-relaxed">
                    {recipe.ingredients.slice(0, 3).join(' · ')}
                    {recipe.ingredients.length > 3 ? ` · +${recipe.ingredients.length - 3} mục khác` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--tbgm-border)]">
                <span className="text-[11px] font-mono-num font-bold text-[var(--tbgm-muted)]">
                  {recipe.bakedCount > 0 ? `🔥 Đã nướng ${recipe.bakedCount} lần` : '✨ Ý tưởng mới'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-extrabold shadow-xs group-hover:brightness-105 transition">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Mở Lò Xem</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================================================================== */}
      {/* MINI OVEN REVEAL + FRESHLY BAKED RECIPE DETAIL MODAL                 */}
      {/* ==================================================================== */}
      {openedRecipe && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={openedRecipe.title}
          onClick={ovenPhase !== 'fresh' ? skipOvenReveal : closeRecipeModal}
        >
          {ovenPhase !== 'fresh' ? (
            /* STAGE 1 & 2: COMPACT MINI OVEN BAKING & DOOR OPENING ANIMATION */
            <div
              key={`oven-${revealNonce}`}
              onClick={(e) => {
                e.stopPropagation();
                skipOvenReveal();
              }}
              className="tbgm-mini-oven-pop relative overflow-hidden w-full max-w-sm rounded-3xl bg-[#fffaf2] border-2 border-amber-400/90 p-6 sm:p-7 text-center shadow-2xl space-y-3 cursor-pointer"
            >
              <img
                src={magicBakeryOven2dBg}
                alt="Không gian Lò Nướng Sổ Tay Công Thức 2D"
                referrerPolicy="no-referrer"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/55 via-[#fff8f0]/68 to-[#fff3e4]/82"
              />
              <div className="relative z-10 space-y-3">
                <MiniOvenRevealArtwork emoji={openedRecipe.emoji} phase={ovenPhase} />
                <div className="rounded-2xl bg-white/85 border border-amber-200/90 px-3.5 py-2.5 space-y-1 shadow-xs">
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-amber-800">
                    {ovenPhase === 'opening' ? '✨ TING! VỪA RA LÒ NÓNG HỔI ✨' : '🔥 LÒ NƯỚNG SỔ TAY CÔNG THỨC'}
                  </div>
                  <h3 className="font-display font-bold text-lg leading-snug text-[#2b141d]">
                    {openedRecipe.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#5e3442]">
                    {ovenPhase === 'opening'
                      ? 'Hương bánh thơm lừng đang tỏa ra, mở trang công thức ngay...'
                      : `Đang hâm nóng công thức ở ${openedRecipe.bakeTemp}...`}
                  </p>
                </div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/85 border border-amber-200/90 text-[11px] font-bold text-amber-800">
                  (Chạm để mở ngay)
                </div>
              </div>
            </div>
          ) : (
            /* STAGE 3: FRESHLY BAKED RECIPE SHEET POPPING OUT OF THE OVEN */
            <div
              key={`fresh-${revealNonce}`}
              onClick={(e) => e.stopPropagation()}
              className="tbgm-fresh-baked-rise w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-[#fffdf9] dark:bg-[#1a1420] border-2 border-amber-400/80 shadow-[0_24px_70px_-18px_rgba(217,119,6,0.45)] overflow-hidden"
            >
              {/* Freshly Baked Ribbon & Header */}
              <div className="relative px-5 sm:px-6 pt-5 pb-4 bg-gradient-to-r from-amber-100/90 via-orange-50/85 to-rose-100/80 dark:from-amber-950/60 dark:via-orange-950/40 dark:to-rose-950/50 border-b border-amber-300/70 dark:border-amber-500/30">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Dish Icon with Gentle Rising Hot Steam Wisps */}
                    <div className="relative shrink-0 mt-1">
                      <div
                        aria-hidden="true"
                        className="absolute -top-4 left-1/2 -translate-x-1/2 flex gap-1 pointer-events-none"
                      >
                        <span className="w-1.5 h-3.5 rounded-full bg-amber-500/45 dark:bg-amber-200/60 tbgm-fresh-steam-1" />
                        <span className="w-1.5 h-4 rounded-full bg-orange-400/45 dark:bg-orange-200/60 tbgm-fresh-steam-2" />
                        <span className="w-1.5 h-3 rounded-full bg-rose-400/40 dark:bg-rose-200/60 tbgm-fresh-steam-3" />
                      </div>
                      <div className="w-14 h-14 rounded-2xl bg-white/95 dark:bg-black/40 border-2 border-amber-300 dark:border-amber-400/50 flex items-center justify-center text-3xl shadow-sm">
                        {openedRecipe.emoji}
                      </div>
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-2xs">
                          <Flame className="w-3 h-3" /> Vừa ra lò nóng hổi!
                        </span>
                        <span className="text-amber-800 dark:text-amber-200">
                          {openedRecipe.category} · Độ khó: {openedRecipe.difficulty}
                        </span>
                      </div>
                      <h2 className="font-display font-bold text-xl sm:text-2xl leading-tight">
                        {openedRecipe.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[var(--tbgm-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-600" /> Chuẩn bị: {openedRecipe.prepTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Thermometer className="w-3.5 h-3.5 text-orange-600" /> Nhiệt nướng: {openedRecipe.bakeTemp}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-rose-500" /> Khẩu phần: {openedRecipe.servings}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeRecipeModal}
                    aria-label="Đóng công thức"
                    className="p-2 rounded-xl bg-white/85 dark:bg-black/40 border border-amber-300/70 dark:border-white/15 hover:border-rose-400 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Recipe Content */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                {/* 1. NGUYÊN LIỆU */}
                <div className="rounded-2xl bg-amber-50/65 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-500/25 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-base flex items-center gap-2">
                      <span>🥣</span>
                      <span>Nguyên Liệu ({openedRecipe.ingredients.length})</span>
                    </h3>
                    <span className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                      Bấm tick từng món đã chuẩn bị
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {openedRecipe.ingredients.map((item, idx) => {
                      const done = Boolean(checkedIngredients[idx]);
                      return (
                        <button
                          key={`${openedRecipe.id}-ing-${idx}`}
                          type="button"
                          onClick={() =>
                            setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left text-xs sm:text-sm transition cursor-pointer ${
                            done
                              ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-400/70 line-through opacity-75'
                              : 'bg-white/90 dark:bg-black/30 border-amber-200/70 dark:border-white/10 hover:border-amber-400'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                              done
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-amber-400 bg-white dark:bg-black/20'
                            }`}
                          >
                            {done && <Check className="w-3 h-3" />}
                          </span>
                          <span className="leading-snug">{item}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. CÁC BƯỚC THỰC HIỆN */}
                <div className="rounded-2xl bg-white/90 dark:bg-black/25 border border-[var(--tbgm-border)] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-base flex items-center gap-2">
                      <span>📝</span>
                      <span>Các Bước Thực Hiện ({openedRecipe.steps.length} bước)</span>
                    </h3>
                    <span className="text-xs font-mono-num font-bold text-amber-700 dark:text-amber-300">
                      Tiến độ: {completedStepsCount}/{openedRecipe.steps.length}
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-amber-100 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 transition-all duration-300"
                      style={{
                        width: `${
                          openedRecipe.steps.length > 0
                            ? Math.round((completedStepsCount / openedRecipe.steps.length) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>

                  <div className="space-y-2.5">
                    {openedRecipe.steps.map((step, idx) => {
                      const done = Boolean(checkedSteps[idx]);
                      return (
                        <button
                          key={`${openedRecipe.id}-step-${idx}`}
                          type="button"
                          onClick={() =>
                            setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className={`w-full flex items-start gap-3 p-3 rounded-2xl border text-left transition cursor-pointer ${
                            done
                              ? 'bg-emerald-50/85 dark:bg-emerald-950/30 border-emerald-400/70 opacity-80'
                              : 'bg-amber-50/40 dark:bg-white/5 border-amber-200/70 dark:border-white/10 hover:border-amber-400'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-xl font-mono-num text-xs font-extrabold flex items-center justify-center shrink-0 ${
                              done
                                ? 'bg-emerald-500 text-white'
                                : 'bg-gradient-to-br from-amber-500 to-orange-500 text-white'
                            }`}
                          >
                            {done ? <Check className="w-4 h-4" /> : idx + 1}
                          </span>
                          <p
                            className={`text-xs sm:text-sm leading-relaxed pt-0.5 ${
                              done ? 'line-through' : ''
                            }`}
                          >
                            {step}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. BÍ QUYẾT / GHI CHÚ */}
                {openedRecipe.notes && (
                  <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/80 dark:border-rose-500/25 p-4 space-y-1">
                    <div className="text-xs font-extrabold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Bí Quyết &amp; Ghi Chú Chủ Tiệm
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed">{openedRecipe.notes}</p>
                  </div>
                )}
              </div>

              {/* Footer Action Bar */}
              <div className="px-5 sm:px-6 py-3.5 bg-amber-50/85 dark:bg-black/40 border-t border-amber-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMarkBaked(openedRecipe)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-white text-xs font-extrabold shadow-xs cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Đã Nướng Xong ({openedRecipe.bakedCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerOvenReveal(openedRecipe.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-white/10 border border-amber-300/80 dark:border-white/15 text-xs font-bold hover:border-amber-500 cursor-pointer"
                    title="Chạy lại hiệu ứng Lò Nướng ra lò"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Nướng lại</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(openedRecipe.id)}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                      openedRecipe.favorite
                        ? 'bg-rose-500 border-rose-500 text-white'
                        : 'bg-white dark:bg-white/10 border-[var(--tbgm-border)] hover:border-rose-400'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${openedRecipe.favorite ? 'fill-current' : ''}`} />
                    <span>{openedRecipe.favorite ? 'Đã thích' : 'Thích'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(openedRecipe)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white dark:bg-white/10 border border-[var(--tbgm-border)] hover:border-amber-400 text-xs font-bold cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicateRecipe(openedRecipe)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white dark:bg-white/10 border border-[var(--tbgm-border)] hover:border-amber-400 text-xs font-bold cursor-pointer"
                    title="Nhân bản thành ý tưởng mới"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {confirmDeleteId === openedRecipe.id ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirmed(openedRecipe)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Xác nhận xóa?
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(openedRecipe.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white dark:bg-white/10 border border-red-300/70 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-bold cursor-pointer"
                      title="Xóa công thức"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* CREATE / EDIT DETAILED RECIPE MODAL (TÊN MÓN, NGUYÊN LIỆU, CÁC BƯỚC) */}
      {/* ==================================================================== */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={draft.id ? 'Chỉnh sửa công thức' : 'Viết công thức mới'}
        >
          <form
            onSubmit={handleSaveDraft}
            className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-[#fffdf9] dark:bg-[#1a1420] border-2 border-amber-400/75 shadow-2xl overflow-hidden"
          >
            {/* Editor Header */}
            <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-amber-100/85 to-rose-100/75 dark:from-amber-950/55 dark:to-rose-950/45 border-b border-amber-300/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-amber-700 dark:text-amber-300" />
                <h2 className="font-display font-bold text-lg sm:text-xl">
                  {draft.id ? 'Chỉnh Sửa Công Thức Làm Bánh' : 'Viết Ý Tưởng Công Thức Mới'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Đóng biểu mẫu"
                className="p-2 rounded-xl bg-white/85 dark:bg-black/40 border border-[var(--tbgm-border)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Editor Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Tên món + Icon picker */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-200">
                  1. Tên món bánh *
                </label>
                <input
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Ví dụ: Bánh Mousse Đào Hoa Anh Đào, Macaron Matcha Kem Bơ..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-white dark:bg-black/35 border border-amber-300/80 dark:border-white/15 focus:outline-none focus:border-amber-500 text-sm font-semibold"
                />

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-bold text-[var(--tbgm-muted)] mr-1">Biểu tượng:</span>
                  {BAKING_RECIPE_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, emoji: em }))}
                      className={`w-8 h-8 rounded-xl text-lg flex items-center justify-center border transition cursor-pointer ${
                        draft.emoji === em
                          ? 'bg-amber-200 dark:bg-amber-600/50 border-amber-500 scale-110'
                          : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-amber-400'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              {/* Metadata grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--tbgm-muted)]">Danh mục</label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, category: e.target.value as BakingRecipeCategory }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm font-semibold"
                  >
                    {BAKING_RECIPE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--tbgm-muted)]">Độ khó</label>
                  <select
                    value={draft.difficulty}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        difficulty: e.target.value as BakingRecipeDifficulty,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm font-semibold"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--tbgm-muted)]">Khẩu phần</label>
                  <input
                    type="text"
                    value={draft.servings}
                    onChange={(e) => setDraft((p) => ({ ...p, servings: e.target.value }))}
                    placeholder="VD: 6–8 phần"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--tbgm-muted)]">Thời gian chuẩn bị</label>
                  <input
                    type="text"
                    value={draft.prepTime}
                    onChange={(e) => setDraft((p) => ({ ...p, prepTime: e.target.value }))}
                    placeholder="VD: 25 phút"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                    Nhiệt độ &amp; Thời gian nướng
                  </label>
                  <input
                    type="text"
                    value={draft.bakeTemp}
                    onChange={(e) => setDraft((p) => ({ ...p, bakeTemp: e.target.value }))}
                    placeholder="VD: 175°C · 25 phút (hoặc Ủ lạnh 4 giờ)"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* 2. NGUYÊN LIỆU */}
              <div className="space-y-2.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-500/25 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-200">
                    2. Nguyên liệu *
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkIngredients((v) => !v)}
                      className="text-[11px] font-bold text-amber-700 dark:text-amber-300 underline cursor-pointer"
                    >
                      {showBulkIngredients ? 'Ẩn dán nhanh' : 'Dán nhiều dòng'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({ ...p, ingredients: [...p.ingredients, ''] }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 text-white text-[11px] font-extrabold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Thêm dòng
                    </button>
                  </div>
                </div>

                {showBulkIngredients && (
                  <div className="space-y-2 pb-2">
                    <textarea
                      rows={3}
                      value={bulkIngredientText}
                      onChange={(e) => setBulkIngredientText(e.target.value)}
                      placeholder="Dán danh sách nguyên liệu (mỗi dòng 1 nguyên liệu)..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-black/35 border border-amber-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={applyBulkIngredients}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Thêm vào danh sách nguyên liệu
                    </button>
                  </div>
                )}

                <div className="space-y-2">
                  {draft.ingredients.map((ing, idx) => (
                    <div key={`draft-ing-${idx}`} className="flex items-center gap-2">
                      <span className="w-6 text-center text-xs font-mono-num font-bold text-amber-700 dark:text-amber-300 shrink-0">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={ing}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...p.ingredients];
                            next[idx] = e.target.value;
                            return { ...p, ingredients: next };
                          })
                        }
                        placeholder={
                          idx === 0
                            ? 'VD: 200g bột mì số 8'
                            : idx === 1
                              ? 'VD: 120g bơ lạt để mềm'
                              : 'Nhập nguyên liệu & định lượng...'
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm"
                      />
                      {draft.ingredients.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              ingredients: p.ingredients.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Xóa nguyên liệu"
                          className="p-2 rounded-xl text-[var(--tbgm-muted)] hover:text-red-500 cursor-pointer shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. CÁC BƯỚC THỰC HIỆN */}
              <div className="space-y-2.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/15 border border-rose-200/75 dark:border-rose-500/25 p-4">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-rose-800 dark:text-rose-200">
                    3. Các bước thực hiện *
                  </label>
                  <button
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, steps: [...p.steps, ''] }))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500 text-white text-[11px] font-extrabold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Thêm bước
                  </button>
                </div>

                <div className="space-y-2.5">
                  {draft.steps.map((step, idx) => (
                    <div key={`draft-step-${idx}`} className="flex items-start gap-2">
                      <span className="mt-2 px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-extrabold whitespace-nowrap shrink-0">
                        Bước {idx + 1}
                      </span>
                      <textarea
                        rows={2}
                        value={step}
                        onChange={(e) =>
                          setDraft((p) => {
                            const next = [...p.steps];
                            next[idx] = e.target.value;
                            return { ...p, steps: next };
                          })
                        }
                        placeholder={
                          idx === 0
                            ? 'VD: Làm nóng lò ở 175°C trước 10 phút, rây mịn bột mì...'
                            : 'Mô tả chi tiết thao tác ở bước này...'
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm"
                      />
                      <div className="flex flex-col gap-1 shrink-0 pt-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => {
                                const next = [...p.steps];
                                [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                return { ...p, steps: next };
                              })
                            }
                            aria-label="Đẩy bước lên"
                            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {idx < draft.steps.length - 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => {
                                const next = [...p.steps];
                                [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                                return { ...p, steps: next };
                              })
                            }
                            aria-label="Đẩy bước xuống"
                            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {draft.steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                steps: p.steps.filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Xóa bước"
                            className="p-1 rounded-lg text-[var(--tbgm-muted)] hover:text-red-500 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Bí quyết / ghi chú thêm */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[var(--tbgm-muted)]">
                  4. Bí quyết &amp; Ghi chú riêng (tùy chọn)
                </label>
                <textarea
                  rows={2}
                  value={draft.notes}
                  onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Mẹo canh lửa, biến tấu hương vị, cách bảo quản bánh..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm"
                />
              </div>
            </div>

            {/* Editor Footer */}
            <div className="px-5 sm:px-6 py-3.5 bg-amber-50/85 dark:bg-black/40 border-t border-amber-200/80 dark:border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-white/10 border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:brightness-105 text-white text-xs sm:text-sm font-extrabold shadow-md cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                <span>{draft.id ? 'Lưu Thay Đổi & Mở Lò' : 'Đưa Vào Lò & Lưu Công Thức'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
});

BakingRecipeBookView.displayName = 'BakingRecipeBookView';
export default BakingRecipeBookView;
