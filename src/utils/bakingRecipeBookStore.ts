import { broadcastSyncSignal } from './appSync';

export const BAKING_RECIPE_BOOK_STORAGE_KEY = 'tbgm_bakery_recipe_book_v1';
export const BAKING_RECIPE_BOOK_EVENT = 'tbgm-baking-recipe-book-updated';

export type BakingRecipeCategory =
  | 'Bánh Kem'
  | 'Bánh Nướng Pháp'
  | 'Bánh Quy & Tart'
  | 'Mochi & Tráng Miệng'
  | 'Đồ Uống & Sốt'
  | 'Ý Tưởng Mới';

export type BakingRecipeDifficulty = 'Dễ' | 'Vừa' | 'Khó' | 'Nghệ Nhân';

export interface BakingRecipeItem {
  id: string;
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
  bakedCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface BakingRecipeBookState {
  version: number;
  recipes: BakingRecipeItem[];
}

export const BAKING_RECIPE_CATEGORIES: BakingRecipeCategory[] = [
  'Bánh Kem',
  'Bánh Nướng Pháp',
  'Bánh Quy & Tart',
  'Mochi & Tráng Miệng',
  'Đồ Uống & Sốt',
  'Ý Tưởng Mới',
];

export const BAKING_RECIPE_EMOJIS = [
  '🍰',
  '🧁',
  '🥐',
  '🍓',
  '🍪',
  '🥧',
  '🍮',
  '🍩',
  '🍫',
  '🥞',
  '🍡',
  '🍞',
  '🧇',
  '🍑',
  '🍯',
  '🍵',
];

const SEED_TIME = 1765000000000;

export const DEFAULT_BAKING_RECIPES: BakingRecipeItem[] = [
  {
    id: 'recipe-strawberry-shortcake',
    title: 'Bánh Bông Lan Dâu Kem Tươi Phủ Tuyết',
    emoji: '🍰',
    category: 'Bánh Kem',
    difficulty: 'Vừa',
    prepTime: '30 phút',
    bakeTemp: '165°C · 32 phút',
    servings: '6–8 lát',
    ingredients: [
      '4 quả trứng gà tươi (nhiệt độ phòng)',
      '100g bột mì số 8 (rây thật mịn)',
      '90g đường cát mịn & 1 ống vani',
      '40ml sữa tươi không đường + 35ml dầu ăn',
      '250ml whipping cream lạnh + 25g đường bột',
      '200g dâu tây chín đỏ rửa sạch, cắt lát',
    ],
    steps: [
      'Làm nóng lò ở 165°C trước 10 phút, lót giấy nến đáy khuôn tròn 18cm.',
      'Đánh bông lòng trắng trứng với đường đến chóp mềm, sau đó trộn nhẹ cùng hỗn hợp lòng đỏ, sữa, dầu và bột rây theo kỹ thuật fold.',
      'Đổ bột vào khuôn, gõ nhẹ cho vỡ bọt khí lớn rồi nướng 32 phút đến khi mặt bánh vàng nhẹ và xiên tăm rút ra khô ráo.',
      'Để cốt bánh nguội hoàn toàn trên rack, cắt ngang làm 2–3 tầng đều nhau.',
      'Đánh bông whipping cream lạnh với đường bột, phết xen kẽ lớp kem và dâu tây thái lát, phủ kem kín mặt bánh rồi rắc nhẹ đường bột như lớp tuyết mỏng.',
    ],
    notes: 'Ướp lạnh bánh 1 giờ trước khi cắt giúp lát bánh đứng dáng, kem mát mịn và mùi dâu dậy thơm hơn hẳn.',
    favorite: true,
    bakedCount: 1,
    createdAt: SEED_TIME,
    updatedAt: SEED_TIME,
  },
  {
    id: 'recipe-french-butter-croissant',
    title: 'Bánh Sừng Bò Bơ Pháp Ngàn Lớp',
    emoji: '🥐',
    category: 'Bánh Nướng Pháp',
    difficulty: 'Khó',
    prepTime: '45 phút (+ ủ lạnh)',
    bakeTemp: '200°C · 16–18 phút',
    servings: '8 chiếc',
    ingredients: [
      '300g bột mì đa dụng protein cao',
      '140ml sữa tươi lạnh + 35g đường + 5g muối',
      '6g men nở khô Instant',
      '160g bơ lạt Pháp (cán thành tấm vuông lạnh)',
      '1 lòng đỏ trứng + 1 thìa sữa để phết mặt bánh',
    ],
    steps: [
      'Nhồi bột, sữa, đường, muối và men đến khi thành khối mịn, bọc kín cho nghỉ ngăn mát 45 phút.',
      'Cán bột thành hình chữ nhật, đặt tấm bơ lạnh vào giữa, gói kín mép rồi cán dài và gấp làm 3 (lặp lại 3 lần, mỗi lần nghỉ lạnh 25 phút).',
      'Cán khối bột dày khoảng 4mm, cắt thành các tam giác cân dài rồi cuộn chặt từ đáy lên đỉnh thành hình sừng bò.',
      'Ủ ấm khoảng 90 phút cho bánh nở gấp đôi và rung nhẹ như thạch.',
      'Phết hỗn hợp trứng sữa mỏng đều lên mặt, nướng 200°C trong 16–18 phút đến khi vỏ phồng giòn màu vàng hổ phách.',
    ],
    notes: 'Giữ bơ luôn đủ lạnh trong lúc cán để các lớp bơ và bột tách nhau rõ rệt tạo vân tổ ong bên trong.',
    favorite: true,
    bakedCount: 0,
    createdAt: SEED_TIME - 1000,
    updatedAt: SEED_TIME - 1000,
  },
  {
    id: 'recipe-vanilla-caramel-tart',
    title: 'Bánh Tart Trứng Caramel Vani Vỏ Giòn',
    emoji: '🥧',
    category: 'Bánh Quy & Tart',
    difficulty: 'Dễ',
    prepTime: '20 phút',
    bakeTemp: '190°C · 22 phút',
    servings: '10 chiếc',
    ingredients: [
      '10 vỏ đế bánh tart ngàn lớp (hoặc vỏ bơ giòn)',
      '3 lòng đỏ trứng gà ta',
      '160ml whipping cream + 120ml sữa tươi không đường',
      '45g đường cát + 1 thìa nhỏ tinh chất vani hạt',
      '1 nhúm muối tinh tạo hậu vị béo thanh',
    ],
    steps: [
      'Làm nóng lò ở 190°C, xếp sẵn các khuôn đế tart lên khay nướng.',
      'Hâm ấm nhẹ sữa tươi với đường cho tan hết, không đun sôi rồi để nguội bớt.',
      'Đánh tan lòng đỏ trứng với whipping cream và vani, rót từ từ sữa ấm vào khuấy đều rồi lọc qua rây 2 lần cho mịn mượt.',
      'Rót hỗn hợp kem trứng vào khoảng 80% chiều cao mỗi đế tart.',
      'Nướng 20–22 phút đến khi vỏ vàng giòn và mặt kem trứng nổi đốm cháy caramel thơm lừng.',
    ],
    notes: 'Ăn ngay khi còn âm ấm sẽ cảm nhận trọn vẹn lớp vỏ giòn rụm và phần nhân trứng tan chảy béo mịn.',
    favorite: false,
    bakedCount: 0,
    createdAt: SEED_TIME - 2000,
    updatedAt: SEED_TIME - 2000,
  },
  {
    id: 'recipe-royal-icing-cookies',
    title: 'Bánh Quy Bơ Vẽ Kem Hoàng Gia',
    emoji: '🍪',
    category: 'Bánh Quy & Tart',
    difficulty: 'Dễ',
    prepTime: '25 phút',
    bakeTemp: '170°C · 12 phút',
    servings: '20 chiếc',
    ingredients: [
      '115g bơ lạt để mềm ở nhiệt độ phòng',
      '75g đường bột + 1 lòng đỏ trứng gà',
      '200g bột mì đa dụng + 1/2 thìa chiết xuất vani',
      '150g đường bột icing + 1 lòng trắng trứng (hoặc bột meringue)',
      'Màu thực phẩm pastel & cốm ngọc trai trang trí',
    ],
    steps: [
      'Đánh bơ mềm với đường bột đến khi sáng màu, cho lòng đỏ trứng và vani vào trộn đều rồi rây bột mì vào gom thành khối.',
      'Cán bột dày 5mm giữa 2 lớp giấy nến, cho vào ngăn mát 15 phút rồi cắt bằng khuôn hình trái tim, ngôi sao, chú thỏ.',
      'Nướng 170°C trong 11–12 phút đến khi rìa bánh vừa se vàng thì lấy ra để nguội hẳn.',
      'Đánh hỗn hợp royal icing mịn bóng, chia màu pastel vào túi bắt kem cắt đầu siêu nhỏ.',
      'Viền khung bánh trước rồi phủ kem đầy bên trong, điểm thêm cốm sao và để khô mặt 2–3 giờ trước khi đóng hộp.',
    ],
    notes: 'Không đánh bơ quá bông để bánh quy giữ sắc nét đường khuôn và không bị chảy dáng khi nướng.',
    favorite: false,
    bakedCount: 0,
    createdAt: SEED_TIME - 3000,
    updatedAt: SEED_TIME - 3000,
  },
  {
    id: 'recipe-strawberry-cream-mochi',
    title: 'Mochi Kem Dâu Tây Tuyết Mềm',
    emoji: '🍡',
    category: 'Mochi & Tráng Miệng',
    difficulty: 'Vừa',
    prepTime: '25 phút',
    bakeTemp: 'Hấp chín · 15 phút',
    servings: '8 viên',
    ingredients: [
      '120g bột nếp Nhật (hoặc bột nếp mịn) + 30g bột bắp',
      '180ml sữa tươi + 40g đường + 15g bơ lạt',
      '150ml whipping cream đánh bông lạnh',
      '8 trái dâu tây tươi căng mọng',
      '30g bột nếp rang chín làm bột áo chống dính',
    ],
    steps: [
      'Khuấy tan bột nếp, bột bắp, đường và sữa tươi, lọc qua rây cho mịn rồi đem hấp cách thủy 15 phút đến khi bột trong dẻo.',
      'Cho bơ lạt vào khối bột còn ấm, mang găng tay nhồi kéo dẻo mịn đến khi bóng mượt.',
      'Chia bột thành 8 phần đều nhau, áo nhẹ lớp bột nếp rang rồi cán tròn mỏng vừa phải.',
      'Đặt nhân kem tươi lạnh và 1 trái dâu tây nguyên quả vào giữa, túm kín đáy thật khéo.',
      'Ướp lạnh 20 phút rồi rắc thêm chút bột áo trắng mịn là sẵn sàng thưởng thức.',
    ],
    notes: 'Có thể thêm vài giọt si-rô dâu hoặc bột matcha vào khối bột nếp để tạo lớp vỏ pastel cực xinh.',
    favorite: false,
    bakedCount: 0,
    createdAt: SEED_TIME - 4000,
    updatedAt: SEED_TIME - 4000,
  },
  {
    id: 'recipe-classic-tiramisu',
    title: 'Tiramisu Cà Phê Cacao Mềm Mịn',
    emoji: '🍮',
    category: 'Mochi & Tráng Miệng',
    difficulty: 'Dễ',
    prepTime: '20 phút (+ làm lạnh)',
    bakeTemp: 'Không cần lò · Ủ lạnh 4 giờ',
    servings: '6 hũ',
    ingredients: [
      '250g phô mai Mascarpone lạnh',
      '200ml whipping cream + 50g đường mịn',
      '1 gói bánh sâm panh (Ladyfingers)',
      '120ml cà phê espresso đậm pha ấm + 1 thìa si-rô vani',
      '2 thìa bột cacao nguyên chất không đường',
    ],
    steps: [
      'Đánh bông mềm whipping cream với đường mịn, sau đó trộn nhẹ nhàng cùng phô mai Mascarpone đến khi thành lớp kem mịn mượt.',
      'Pha cà phê espresso để nguội bớt rồi thêm chút si-rô vani khuấy đều.',
      'Nhúng nhanh từng thanh bánh Ladyfingers qua cà phê (1–2 giây mỗi mặt) rồi xếp kín lớp đáy khuôn hoặc hũ thủy tinh.',
      'Phủ 1 lớp kem Mascarpone dày lên trên, lặp lại thêm 1 tầng bánh và 1 tầng kem phẳng mặt.',
      'Ủ lạnh ít nhất 4 giờ (ngon nhất qua đêm), ngay trước khi dùng rây kín một lớp bột cacao thơm đắng nhẹ lên bề mặt.',
    ],
    notes: 'Nhúng bánh thật nhanh tay để bánh giữ được độ mềm xốp mà không bị sũng nước cà phê.',
    favorite: false,
    bakedCount: 0,
    createdAt: SEED_TIME - 5000,
    updatedAt: SEED_TIME - 5000,
  },
];

function sanitizeRecipe(raw: unknown, idx: number): BakingRecipeItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<BakingRecipeItem>;
  const title = typeof r.title === 'string' ? r.title.trim() : '';
  if (!title) return null;
  const ingredients = Array.isArray(r.ingredients)
    ? r.ingredients.map((x) => String(x).trim()).filter(Boolean)
    : [];
  const steps = Array.isArray(r.steps)
    ? r.steps.map((x) => String(x).trim()).filter(Boolean)
    : [];
  const category = BAKING_RECIPE_CATEGORIES.includes(r.category as BakingRecipeCategory)
    ? (r.category as BakingRecipeCategory)
    : 'Ý Tưởng Mới';
  const difficulty: BakingRecipeDifficulty =
    r.difficulty === 'Dễ' ||
    r.difficulty === 'Vừa' ||
    r.difficulty === 'Khó' ||
    r.difficulty === 'Nghệ Nhân'
      ? r.difficulty
      : 'Vừa';
  return {
    id: typeof r.id === 'string' && r.id.trim() ? r.id.trim() : `recipe-${Date.now()}-${idx}`,
    title,
    emoji: typeof r.emoji === 'string' && r.emoji.trim() ? r.emoji.trim() : '🧁',
    category,
    difficulty,
    prepTime: typeof r.prepTime === 'string' && r.prepTime.trim() ? r.prepTime.trim() : '25 phút',
    bakeTemp: typeof r.bakeTemp === 'string' && r.bakeTemp.trim() ? r.bakeTemp.trim() : '175°C · 25 phút',
    servings: typeof r.servings === 'string' && r.servings.trim() ? r.servings.trim() : '4–6 phần',
    ingredients,
    steps,
    notes: typeof r.notes === 'string' ? r.notes : '',
    favorite: Boolean(r.favorite),
    bakedCount: typeof r.bakedCount === 'number' && Number.isFinite(r.bakedCount) ? Math.max(0, r.bakedCount) : 0,
    createdAt: typeof r.createdAt === 'number' ? r.createdAt : Date.now(),
    updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : Date.now(),
  };
}

export function readBakingRecipeBookState(): BakingRecipeBookState {
  if (typeof window === 'undefined') {
    return { version: 1, recipes: DEFAULT_BAKING_RECIPES };
  }
  try {
    const raw = window.localStorage.getItem(BAKING_RECIPE_BOOK_STORAGE_KEY);
    if (!raw) {
      return { version: 1, recipes: DEFAULT_BAKING_RECIPES };
    }
    const parsed = JSON.parse(raw) as Partial<BakingRecipeBookState>;
    if (!parsed || !Array.isArray(parsed.recipes)) {
      return { version: 1, recipes: DEFAULT_BAKING_RECIPES };
    }
    const clean = parsed.recipes
      .map((item, idx) => sanitizeRecipe(item, idx))
      .filter((item): item is BakingRecipeItem => Boolean(item));
    return { version: 1, recipes: clean };
  } catch {
    return { version: 1, recipes: DEFAULT_BAKING_RECIPES };
  }
}

export function writeBakingRecipeBookState(next: BakingRecipeBookState): BakingRecipeBookState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BAKING_RECIPE_BOOK_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(BAKING_RECIPE_BOOK_EVENT, { detail: next }));
      broadcastSyncSignal('local-module', BAKING_RECIPE_BOOK_STORAGE_KEY);
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function upsertBakingRecipe(
  input: Omit<BakingRecipeItem, 'id' | 'createdAt' | 'updatedAt' | 'bakedCount'> & {
    id?: string;
    bakedCount?: number;
  }
): { state: BakingRecipeBookState; saved: BakingRecipeItem; isNew: boolean } {
  const prev = readBakingRecipeBookState();
  const now = Date.now();
  const existingIdx = input.id ? prev.recipes.findIndex((r) => r.id === input.id) : -1;
  if (existingIdx >= 0) {
    const old = prev.recipes[existingIdx];
    const updated: BakingRecipeItem = {
      ...old,
      title: input.title.trim(),
      emoji: input.emoji || '🧁',
      category: input.category,
      difficulty: input.difficulty,
      prepTime: input.prepTime.trim() || '25 phút',
      bakeTemp: input.bakeTemp.trim() || '175°C · 25 phút',
      servings: input.servings.trim() || '4–6 phần',
      ingredients: input.ingredients.map((s) => s.trim()).filter(Boolean),
      steps: input.steps.map((s) => s.trim()).filter(Boolean),
      notes: input.notes.trim(),
      favorite: input.favorite,
      bakedCount: typeof input.bakedCount === 'number' ? input.bakedCount : old.bakedCount,
      updatedAt: now,
    };
    const nextRecipes = [...prev.recipes];
    nextRecipes[existingIdx] = updated;
    return {
      state: writeBakingRecipeBookState({ version: 1, recipes: nextRecipes }),
      saved: updated,
      isNew: false,
    };
  }

  const created: BakingRecipeItem = {
    id: `recipe-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim(),
    emoji: input.emoji || '🧁',
    category: input.category,
    difficulty: input.difficulty,
    prepTime: input.prepTime.trim() || '25 phút',
    bakeTemp: input.bakeTemp.trim() || '175°C · 25 phút',
    servings: input.servings.trim() || '4–6 phần',
    ingredients: input.ingredients.map((s) => s.trim()).filter(Boolean),
    steps: input.steps.map((s) => s.trim()).filter(Boolean),
    notes: input.notes.trim(),
    favorite: input.favorite,
    bakedCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  return {
    state: writeBakingRecipeBookState({ version: 1, recipes: [created, ...prev.recipes] }),
    saved: created,
    isNew: true,
  };
}

export function deleteBakingRecipe(recipeId: string): BakingRecipeBookState {
  const prev = readBakingRecipeBookState();
  return writeBakingRecipeBookState({
    version: 1,
    recipes: prev.recipes.filter((r) => r.id !== recipeId),
  });
}

export function toggleFavoriteBakingRecipe(recipeId: string): BakingRecipeBookState {
  const prev = readBakingRecipeBookState();
  return writeBakingRecipeBookState({
    version: 1,
    recipes: prev.recipes.map((r) =>
      r.id === recipeId ? { ...r, favorite: !r.favorite, updatedAt: Date.now() } : r
    ),
  });
}

export function incrementBakedCount(recipeId: string): BakingRecipeBookState {
  const prev = readBakingRecipeBookState();
  return writeBakingRecipeBookState({
    version: 1,
    recipes: prev.recipes.map((r) =>
      r.id === recipeId ? { ...r, bakedCount: r.bakedCount + 1, updatedAt: Date.now() } : r
    ),
  });
}
