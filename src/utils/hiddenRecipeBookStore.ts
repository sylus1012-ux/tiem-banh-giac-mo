import {
  HIDDEN_CANDY_INGREDIENTS,
  HIDDEN_CANDY_INGREDIENTS_BY_ID,
  HIDDEN_RECIPES,
  type HiddenRecipeItem,
} from '../data/hiddenRecipeBookData';
import { notifyLocalModuleMutated } from './appSync';
import { getLocalDateKey } from './dateKey';

export const HIDDEN_RECIPE_BOOK_STORAGE_KEY = 'tbgm_hidden_recipe_book_v1';
export const HIDDEN_RECIPE_BOOK_EVENT = 'tbgm:hidden-recipe-book-updated';

export interface HiddenRecipeBookState {
  ingredientCounts: Record<string, number>;
  unlockedRecipeIds: string[];
  craftedCounts: Record<string, number>;
  readStoryRecipeIds: string[];
  favoriteRecipeIds: string[];
  discoveredClueIds: string[];
  unlockedAtById: Record<string, number>;
  totalCrafts: number;
  lastDailyBasketDate: string;
  updatedAt: number;
}

const DEFAULT_STARTER_QTY = 6;

export function createInitialHiddenRecipeBookState(): HiddenRecipeBookState {
  const ingredientCounts: Record<string, number> = {};
  for (const ing of HIDDEN_CANDY_INGREDIENTS) {
    ingredientCounts[ing.id] = DEFAULT_STARTER_QTY;
  }
  return {
    ingredientCounts,
    unlockedRecipeIds: [],
    craftedCounts: {},
    readStoryRecipeIds: [],
    favoriteRecipeIds: [],
    discoveredClueIds: [],
    unlockedAtById: {},
    totalCrafts: 0,
    lastDailyBasketDate: '',
    updatedAt: 0,
  };
}

function sanitizeStringArray(raw: unknown, validSet: Set<string>): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    if (!validSet.has(item) || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}

const VALID_ING_SET = new Set(HIDDEN_CANDY_INGREDIENTS.map((i) => i.id));
const VALID_RECIPE_SET = new Set(HIDDEN_RECIPES.map((r) => r.id));

export function normalizeHiddenRecipeBookState(raw: unknown): HiddenRecipeBookState {
  const base = createInitialHiddenRecipeBookState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const rawIng =
    obj.ingredientCounts && typeof obj.ingredientCounts === 'object'
      ? (obj.ingredientCounts as Record<string, unknown>)
      : null;

  if (rawIng) {
    for (const ing of HIDDEN_CANDY_INGREDIENTS) {
      const val = Number(rawIng[ing.id]);
      if (Number.isFinite(val) && val >= 0) {
        base.ingredientCounts[ing.id] = Math.min(999, Math.floor(val));
      }
    }
  }

  base.unlockedRecipeIds = sanitizeStringArray(obj.unlockedRecipeIds, VALID_RECIPE_SET);
  base.readStoryRecipeIds = sanitizeStringArray(obj.readStoryRecipeIds, VALID_RECIPE_SET);
  base.favoriteRecipeIds = sanitizeStringArray(obj.favoriteRecipeIds, VALID_RECIPE_SET);
  base.discoveredClueIds = sanitizeStringArray(obj.discoveredClueIds, VALID_RECIPE_SET);

  if (obj.craftedCounts && typeof obj.craftedCounts === 'object') {
    for (const [k, v] of Object.entries(obj.craftedCounts as Record<string, unknown>)) {
      if (!VALID_RECIPE_SET.has(k)) continue;
      const num = Math.floor(Number(v) || 0);
      if (num > 0) base.craftedCounts[k] = num;
    }
  }

  // Guarantee consistency: any recipe with craftedCount > 0 is unlocked
  for (const rId of Object.keys(base.craftedCounts)) {
    if (!base.unlockedRecipeIds.includes(rId)) {
      base.unlockedRecipeIds.push(rId);
    }
  }

  if (obj.unlockedAtById && typeof obj.unlockedAtById === 'object') {
    for (const [k, v] of Object.entries(obj.unlockedAtById as Record<string, unknown>)) {
      if (!VALID_RECIPE_SET.has(k)) continue;
      const ts = Math.floor(Number(v) || 0);
      if (ts > 0) base.unlockedAtById[k] = ts;
    }
  }

  const totalCrafts = Math.floor(Number(obj.totalCrafts) || 0);
  base.totalCrafts = Math.max(
    totalCrafts,
    Object.values(base.craftedCounts).reduce((a, b) => a + b, 0)
  );
  base.lastDailyBasketDate =
    typeof obj.lastDailyBasketDate === 'string' ? obj.lastDailyBasketDate : '';
  base.updatedAt = Math.max(0, Math.floor(Number(obj.updatedAt) || 0));

  return base;
}

export function mergeHiddenRecipeBookStates(
  a: HiddenRecipeBookState,
  b: HiddenRecipeBookState,
  preferRemote = true
): HiddenRecipeBookState {
  const chooseB = b.updatedAt !== a.updatedAt ? b.updatedAt > a.updatedAt : preferRemote;
  const primary = chooseB ? b : a;
  const secondary = chooseB ? a : b;

  const unlockedRecipeIds = Array.from(
    new Set([...primary.unlockedRecipeIds, ...secondary.unlockedRecipeIds])
  );
  const readStoryRecipeIds = Array.from(
    new Set([...primary.readStoryRecipeIds, ...secondary.readStoryRecipeIds])
  );
  const favoriteRecipeIds = Array.from(
    new Set([...primary.favoriteRecipeIds, ...secondary.favoriteRecipeIds])
  );
  const discoveredClueIds = Array.from(
    new Set([...primary.discoveredClueIds, ...secondary.discoveredClueIds])
  );

  const craftedCounts: Record<string, number> = {};
  for (const rId of unlockedRecipeIds) {
    const count = Math.max(a.craftedCounts[rId] || 0, b.craftedCounts[rId] || 0);
    if (count > 0) craftedCounts[rId] = count;
  }

  const unlockedAtById: Record<string, number> = {};
  for (const rId of unlockedRecipeIds) {
    const tsA = a.unlockedAtById[rId] || 0;
    const tsB = b.unlockedAtById[rId] || 0;
    if (tsA > 0 && tsB > 0) unlockedAtById[rId] = Math.min(tsA, tsB);
    else if (tsA > 0 || tsB > 0) unlockedAtById[rId] = tsA || tsB;
  }

  const ingredientCounts: Record<string, number> = {};
  for (const ing of HIDDEN_CANDY_INGREDIENTS) {
    // Take newest device's inventory if updated timestamps differ meaningfully; otherwise max
    if (Math.abs(a.updatedAt - b.updatedAt) > 1500) {
      ingredientCounts[ing.id] = primary.ingredientCounts[ing.id] ?? DEFAULT_STARTER_QTY;
    } else {
      ingredientCounts[ing.id] = Math.max(
        a.ingredientCounts[ing.id] ?? 0,
        b.ingredientCounts[ing.id] ?? 0
      );
    }
  }

  const lastDailyBasketDate =
    [a.lastDailyBasketDate, b.lastDailyBasketDate].filter(Boolean).sort().pop() || '';

  return {
    ingredientCounts,
    unlockedRecipeIds,
    craftedCounts,
    readStoryRecipeIds,
    favoriteRecipeIds,
    discoveredClueIds,
    unlockedAtById,
    totalCrafts: Math.max(a.totalCrafts, b.totalCrafts),
    lastDailyBasketDate,
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  };
}

export function readHiddenRecipeBookState(): HiddenRecipeBookState {
  if (typeof window === 'undefined') return createInitialHiddenRecipeBookState();
  try {
    const raw = window.localStorage.getItem(HIDDEN_RECIPE_BOOK_STORAGE_KEY);
    if (!raw) return createInitialHiddenRecipeBookState();
    return normalizeHiddenRecipeBookState(JSON.parse(raw));
  } catch {
    return createInitialHiddenRecipeBookState();
  }
}

export function writeHiddenRecipeBookState(nextState: HiddenRecipeBookState): HiddenRecipeBookState {
  const stamped: HiddenRecipeBookState = {
    ...normalizeHiddenRecipeBookState(nextState),
    updatedAt: Date.now(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(HIDDEN_RECIPE_BOOK_STORAGE_KEY, JSON.stringify(stamped));
      notifyLocalModuleMutated(HIDDEN_RECIPE_BOOK_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent(HIDDEN_RECIPE_BOOK_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
  return stamped;
}

export function canClaimDailyCandyBasket(state: HiddenRecipeBookState): boolean {
  const today = getLocalDateKey();
  return state.lastDailyBasketDate !== today;
}

export function claimDailyCandyBasket(): {
  nextState: HiddenRecipeBookState;
  grantedItems: Array<{ ingredientId: string; amount: number }>;
  alreadyClaimed: boolean;
} {
  const current = readHiddenRecipeBookState();
  const today = getLocalDateKey();
  if (current.lastDailyBasketDate === today) {
    return { nextState: current, grantedItems: [], alreadyClaimed: true };
  }

  const shuffled = [...HIDDEN_CANDY_INGREDIENTS].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, 6);
  const nextCounts = { ...current.ingredientCounts };
  const grantedItems: Array<{ ingredientId: string; amount: number }> = [];

  for (const ing of picked) {
    const addAmt = 3;
    nextCounts[ing.id] = Math.min(999, (nextCounts[ing.id] || 0) + addAmt);
    grantedItems.push({ ingredientId: ing.id, amount: addAmt });
  }

  const nextState = writeHiddenRecipeBookState({
    ...current,
    ingredientCounts: nextCounts,
    lastDailyBasketDate: today,
  });

  return { nextState, grantedItems, alreadyClaimed: false };
}

export function addIngredientStock(ingredientId: string, amount: number): HiddenRecipeBookState {
  const current = readHiddenRecipeBookState();
  if (!VALID_ING_SET.has(ingredientId) || amount <= 0) return current;
  return writeHiddenRecipeBookState({
    ...current,
    ingredientCounts: {
      ...current.ingredientCounts,
      [ingredientId]: Math.min(999, (current.ingredientCounts[ingredientId] || 0) + amount),
    },
  });
}

export interface CombineAttemptResult {
  nextState: HiddenRecipeBookState;
  matchedRecipe: HiddenRecipeItem | null;
  isFirstDiscovery: boolean;
  hintMessage: string;
  closestRecipeTitle?: string;
}

export function attemptCombineHiddenIngredients(
  basket: Record<string, number>
): CombineAttemptResult {
  const current = readHiddenRecipeBookState();
  const cleanBasket: Record<string, number> = {};
  for (const [k, v] of Object.entries(basket)) {
    const qty = Math.floor(Number(v) || 0);
    if (qty > 0 && VALID_ING_SET.has(k)) {
      cleanBasket[k] = qty;
    }
  }

  const selectedKeys = Object.keys(cleanBasket);
  if (selectedKeys.length === 0) {
    return {
      nextState: current,
      matchedRecipe: null,
      isFirstDiscovery: false,
      hintMessage: 'Hãy chọn ít nhất 2 nguyên liệu kẹo ngọt vào Bát Trộn Phép Thuật nhé!',
    };
  }

  // Verify stock availability
  for (const key of selectedKeys) {
    if ((current.ingredientCounts[key] || 0) < cleanBasket[key]) {
      const ingName = HIDDEN_CANDY_INGREDIENTS_BY_ID[key]?.name || key;
      return {
        nextState: current,
        matchedRecipe: null,
        isFirstDiscovery: false,
        hintMessage: `Nguyên liệu "${ingName}" hiện không đủ số lượng trong kho!`,
      };
    }
  }

  // Deduct used ingredients
  const nextCounts = { ...current.ingredientCounts };
  for (const key of selectedKeys) {
    nextCounts[key] = Math.max(0, (nextCounts[key] || 0) - cleanBasket[key]);
  }

  // Exact multiset match check
  let exactMatch: HiddenRecipeItem | null = null;
  for (const recipe of HIDDEN_RECIPES) {
    if (recipe.ingredients.length !== selectedKeys.length) continue;
    const allMatched = recipe.ingredients.every(
      (req) => (cleanBasket[req.ingredientId] || 0) === req.amount
    );
    if (allMatched) {
      exactMatch = recipe;
      break;
    }
  }

  if (exactMatch) {
    const isFirstDiscovery = !current.unlockedRecipeIds.includes(exactMatch.id);
    const unlockedRecipeIds = isFirstDiscovery
      ? [...current.unlockedRecipeIds, exactMatch.id]
      : current.unlockedRecipeIds;
    const craftedCounts = {
      ...current.craftedCounts,
      [exactMatch.id]: (current.craftedCounts[exactMatch.id] || 0) + 1,
    };
    const unlockedAtById = {
      ...current.unlockedAtById,
      ...(current.unlockedAtById[exactMatch.id] ? {} : { [exactMatch.id]: Date.now() }),
    };

    const nextState = writeHiddenRecipeBookState({
      ...current,
      ingredientCounts: nextCounts,
      unlockedRecipeIds,
      craftedCounts,
      unlockedAtById,
      totalCrafts: current.totalCrafts + 1,
    });

    return {
      nextState,
      matchedRecipe: exactMatch,
      isFirstDiscovery,
      hintMessage: isFirstDiscovery
        ? `Mở khóa thành công Công Thức Ẩn "${exactMatch.title}" & Câu Chuyện Độc Quyền!`
        : `Chế biến lại thành công "${exactMatch.title}" thơm lừng!`,
    };
  }

  // Partial overlap clue calculation (prioritize locked recipes so user learns new combinations)
  let bestRecipe: HiddenRecipeItem | null = null;
  let bestScore = -1;
  for (const recipe of HIDDEN_RECIPES) {
    const isLockedBonus = current.unlockedRecipeIds.includes(recipe.id) ? 0 : 0.25;
    let overlapUnits = 0;
    for (const req of recipe.ingredients) {
      overlapUnits += Math.min(req.amount, cleanBasket[req.ingredientId] || 0);
    }
    const distinctOverlap = recipe.ingredients.filter(
      (req) => (cleanBasket[req.ingredientId] || 0) > 0
    ).length;
    const score = distinctOverlap * 2 + overlapUnits * 0.5 + isLockedBonus;
    if (distinctOverlap > 0 && score > bestScore) {
      bestScore = score;
      bestRecipe = recipe;
    }
  }

  const nextState = writeHiddenRecipeBookState({
    ...current,
    ingredientCounts: nextCounts,
    totalCrafts: current.totalCrafts + 1,
  });

  if (bestRecipe) {
    const matchedTypes = bestRecipe.ingredients.filter(
      (req) => (cleanBasket[req.ingredientId] || 0) > 0
    ).length;
    return {
      nextState,
      matchedRecipe: null,
      isFirstDiscovery: false,
      closestRecipeTitle: bestRecipe.title,
      hintMessage: `Hỗn hợp tạo ra Kẹo Mây Thử Nghiệm! Gợi ý từ lò phép: công thức bạn vừa pha có ${matchedTypes}/${bestRecipe.ingredients.length} nguyên liệu trùng với một bí kíp trong Sách Ẩn (${bestRecipe.flavorProfile}).`,
    };
  }

  return {
    nextState,
    matchedRecipe: null,
    isFirstDiscovery: false,
    hintMessage:
      'Hỗn hợp tạo thành viên Kẹo Ngọt Sáng Tạo dễ thương! Hãy thử kết hợp các nguyên liệu theo gợi ý để tìm đúng công thức ẩn nhé.',
  };
}

export function unlockHiddenRecipeClue(recipeId: string): HiddenRecipeBookState {
  const current = readHiddenRecipeBookState();
  if (!VALID_RECIPE_SET.has(recipeId) || current.discoveredClueIds.includes(recipeId)) {
    return current;
  }
  return writeHiddenRecipeBookState({
    ...current,
    discoveredClueIds: [...current.discoveredClueIds, recipeId],
  });
}

export function markHiddenStoryRead(recipeId: string): HiddenRecipeBookState {
  const current = readHiddenRecipeBookState();
  if (!VALID_RECIPE_SET.has(recipeId) || current.readStoryRecipeIds.includes(recipeId)) {
    return current;
  }
  return writeHiddenRecipeBookState({
    ...current,
    readStoryRecipeIds: [...current.readStoryRecipeIds, recipeId],
  });
}

export function toggleFavoriteHiddenRecipe(recipeId: string): HiddenRecipeBookState {
  const current = readHiddenRecipeBookState();
  if (!VALID_RECIPE_SET.has(recipeId)) return current;
  const exists = current.favoriteRecipeIds.includes(recipeId);
  return writeHiddenRecipeBookState({
    ...current,
    favoriteRecipeIds: exists
      ? current.favoriteRecipeIds.filter((id) => id !== recipeId)
      : [...current.favoriteRecipeIds, recipeId],
  });
}
