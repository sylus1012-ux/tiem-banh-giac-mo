import React, { useMemo, useState } from 'react';
import { BookOpen, Flame, Heart, Search, Shuffle } from 'lucide-react';
import {
  CRYSTAL_SAUCE_RECIPES,
  DETAILED_CHICKEN_MENU,
  DETAILED_PIZZA_MENU,
} from '../data/crystalChickenData';
import type { CookingStageSession } from './CrystalCookingStage';
import { CandyIcon, KonpeitoIcon, StarIcon } from './KonpeitoIcon';

type RecipeFilter = 'all' | 'chicken' | 'pizza' | 'sauce' | 'favorites';

interface UnifiedRecipeEntry {
  id: string;
  kind: 'chicken' | 'pizza' | 'sauce';
  mode: CookingStageSession['mode'];
  title: string;
  emoji: string;
  badge: string;
  specs: string;
  pairing: string;
  ingredients: string[];
  chefTip: string;
  rewardCoins: number;
  rewardExp: number;
}

const RECIPES_LOCAL_KEY = 'tbgm_crystal_recipe_book_v1';

function readRecipeBookPrefs(): { favorites: string[]; cooked: string[] } {
  try {
    const raw = localStorage.getItem(RECIPES_LOCAL_KEY);
    if (!raw) return { favorites: [], cooked: [] };
    const parsed = JSON.parse(raw) as { favorites?: string[]; cooked?: string[] };
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      cooked: Array.isArray(parsed.cooked) ? parsed.cooked : [],
    };
  } catch {
    return { favorites: [], cooked: [] };
  }
}

function saveRecipeBookPrefs(prefs: { favorites: string[]; cooked: string[] }) {
  try {
    localStorage.setItem(RECIPES_LOCAL_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export const CrystalRecipeBookPanel: React.FC<{
  onStartCooking: (session: CookingStageSession) => void;
}> = ({ onStartCooking }) => {
  const [filter, setFilter] = useState<RecipeFilter>('all');
  const [query, setQuery] = useState('');
  const [prefs, setPrefs] = useState<{ favorites: string[]; cooked: string[] }>(() =>
    readRecipeBookPrefs()
  );

  const allRecipes = useMemo<UnifiedRecipeEntry[]>(() => {
    const chickenList: UnifiedRecipeEntry[] = DETAILED_CHICKEN_MENU.map((d) => ({
      id: d.id,
      kind: 'chicken',
      mode: 'fry',
      title: d.name,
      emoji: d.emoji,
      badge: `Gà Rán · ${d.badge}`,
      specs: `Độ giòn ${'⭐'.repeat(d.crispiness)} · ${d.serving}`,
      pairing: d.saucePairing,
      ingredients: d.ingredients,
      chefTip: d.chefNote,
      rewardCoins: d.rewardCoins,
      rewardExp: d.rewardExp,
    }));

    const pizzaList: UnifiedRecipeEntry[] = DETAILED_PIZZA_MENU.map((p) => ({
      id: p.id,
      kind: 'pizza',
      mode: 'pizza',
      title: p.name,
      emoji: p.emoji,
      badge: `Pizza · ${p.badge}`,
      specs: `Lò ${p.ovenTemp} (${p.bakeTime}) · Phô mai ${'🧀'.repeat(p.cheeseStretch)}`,
      pairing: `${p.crustStyle} · ${p.sauceBase}`,
      ingredients: p.toppings,
      chefTip: p.chefNote,
      rewardCoins: p.rewardCoins,
      rewardExp: p.rewardExp,
    }));

    const sauceList: UnifiedRecipeEntry[] = CRYSTAL_SAUCE_RECIPES.map((s) => ({
      id: s.id,
      kind: 'sauce',
      mode: 'sauce',
      title: s.name,
      emoji: s.emoji,
      badge: `Sốt Gà Rán · ${s.idealTemp}`,
      specs: `Nhiệt độ ${s.idealTemp} · ${s.simmerTime}`,
      pairing: s.pairing,
      ingredients: s.ingredients,
      chefTip: s.chefTip,
      rewardCoins: s.rewardCoins,
      rewardExp: s.rewardExp,
    }));

    return [...chickenList, ...pizzaList, ...sauceList];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRecipes.filter((r) => {
      if (filter === 'favorites' && !prefs.favorites.includes(r.id)) return false;
      if (filter !== 'all' && filter !== 'favorites' && r.kind !== filter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q)) ||
        r.pairing.toLowerCase().includes(q)
      );
    });
  }, [allRecipes, filter, prefs.favorites, query]);

  const toggleFavorite = (id: string) => {
    setPrefs((prev) => {
      const nextFav = prev.favorites.includes(id)
        ? prev.favorites.filter((x) => x !== id)
        : [...prev.favorites, id];
      const next = { ...prev, favorites: nextFav };
      saveRecipeBookPrefs(next);
      return next;
    });
  };

  const cookRecipe = (r: UnifiedRecipeEntry) => {
    setPrefs((prev) => {
      if (prev.cooked.includes(r.id)) return prev;
      const next = { ...prev, cooked: [...prev.cooked, r.id] };
      saveRecipeBookPrefs(next);
      return next;
    });
    onStartCooking({
      mode: r.mode,
      dishId: r.id,
      dishName: r.title,
      dishEmoji: r.emoji,
      rewardCoins: r.rewardCoins,
      rewardExp: r.rewardExp,
      note: `📖 Công thức Sổ Tay: ${r.chefTip}`,
    });
  };

  const cookRandomRecipe = () => {
    const pool = filtered.length > 0 ? filtered : allRecipes;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) cookRecipe(picked);
  };

  return (
    <section className="space-y-4 tbgm-permanent-black">
      <div className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-sky-300">
        <div className="rounded-2xl bg-white/92 border border-sky-200 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold text-xl flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <span>📖 Sổ Tay Công Thức Tiệm Gà Rán Pha Lê Xanh ({allRecipes.length} Món)</span>
              </h2>
              <p className="text-xs font-semibold mt-0.5">
                Trọn bộ công thức Gà Rán, Pizza &amp; Sốt Chấm bí truyền · Đã nấu thử {prefs.cooked.length}/{allRecipes.length} món · Yêu thích {prefs.favorites.length} món
              </p>
            </div>

            <button
              type="button"
              onClick={cookRandomRecipe}
              className="h-10 px-4 rounded-2xl bg-gradient-to-r from-pink-200 via-amber-100 to-sky-200 hover:brightness-95 border-2 border-sky-500 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Shuffle className="w-4 h-4" />
              <span>🎲 Nấu Ngẫu Nhiên 1 Công Thức</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all' as const, label: `Tất cả (${allRecipes.length})` },
                { id: 'chicken' as const, label: `🍗 Gà Rán (${DETAILED_CHICKEN_MENU.length})` },
                { id: 'pizza' as const, label: `🍕 Pizza (${DETAILED_PIZZA_MENU.length})` },
                { id: 'sauce' as const, label: `🍯 Sốt Chấm (${CRYSTAL_SAUCE_RECIPES.length})` },
                { id: 'favorites' as const, label: `❤️ Yêu thích (${prefs.favorites.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`h-9 px-3 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                    filter === tab.id
                      ? 'bg-sky-200 border-2 border-sky-600'
                      : 'bg-white border border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-70" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên món hoặc nguyên liệu..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-white border border-sky-300 text-xs font-semibold"
              />
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bakery-card rounded-3xl p-8 text-center text-xs font-extrabold">
          Chưa tìm thấy công thức phù hợp với bộ lọc này — thử đổi từ khóa hoặc chọn mục Tất cả nhé anh!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((r) => {
            const isFav = prefs.favorites.includes(r.id);
            const isCooked = prefs.cooked.includes(r.id);
            return (
              <article
                key={r.id}
                className="bakery-card tbgm-perf-grid-card rounded-3xl p-3.5 sm:p-4 border border-sky-300"
              >
                <div className="h-full rounded-2xl bg-white/90 border border-sky-200 p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-sky-100 border border-sky-300 flex items-center justify-center text-2xl shrink-0">
                          {r.emoji}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-extrabold opacity-80 truncate">
                            {r.badge} {isCooked ? '· ✅ Đã nấu' : ''}
                          </div>
                          <h3 className="font-display font-extrabold text-sm sm:text-base leading-snug">
                            {r.title}
                          </h3>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(r.id)}
                        aria-label="Lưu yêu thích"
                        className={`w-8 h-8 rounded-full border inline-flex items-center justify-center shrink-0 cursor-pointer ${
                          isFav
                            ? 'bg-pink-100 border-pink-400 text-rose-600'
                            : 'bg-white border-sky-300 hover:bg-pink-50'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
                      </button>
                    </div>

                    <div className="rounded-xl bg-amber-50 border border-amber-300 px-2.5 py-1.5 text-[11px] font-extrabold">
                      {r.specs}
                    </div>

                    <div className="text-[11px] font-semibold space-y-1">
                      <div>
                        <strong>🍽️ Kết hợp chuẩn:</strong> {r.pairing}
                      </div>
                      <div>
                        <strong>🧂 Nguyên liệu:</strong> {r.ingredients.join(' · ')}
                      </div>
                    </div>

                    <p className="text-[11px] italic font-semibold bg-sky-50 border border-sky-200 rounded-xl p-2">
                      💡 Bí quyết: {r.chefTip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => cookRecipe(r)}
                    className="w-full h-10 rounded-2xl bg-gradient-to-r from-sky-200 via-cyan-100 to-amber-200 hover:brightness-95 border-2 border-sky-500 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>Nấu ngay (hiệu ứng ngẫu nhiên)</span>
                    <KonpeitoIcon size="xs" />
                    <CandyIcon size="xs" />
                    <StarIcon size="xs" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
