import type { Character, PastryCategoriesVaultState, PastryCategoryItem } from '../types';

export const PASTRY_CATEGORIES_STORAGE_KEY = 'tbgm_pastry_categories_v1';

export const PASTRY_CATEGORY_EMOJI_CHOICES = [
  '🎂',
  '🧁',
  '🍓',
  '🍮',
  '🍡',
  '🥐',
  '🥧',
  '🍪',
  '🍫',
  '🍬',
  '🍵',
  '🍯',
  '🍨',
  '🍰',
  '🥞',
  '🥯',
];

export const PASTRY_CATEGORY_COLOR_CHOICES = [
  '#d93b68',
  '#e11d48',
  '#ec4899',
  '#db2777',
  '#f59e0b',
  '#d97706',
  '#10b981',
  '#059669',
  '#6366f1',
  '#8b5cf6',
  '#0ea5e9',
  '#854d0e',
];

const SEED_TS = 1735689600000;

export const DEFAULT_PASTRY_CATEGORIES: PastryCategoryItem[] = [
  {
    id: 'pastry-cat-gateau',
    name: 'Bánh Kem & Gateau',
    emoji: '🎂',
    color: '#d93b68',
    description: 'Những chiếc bánh kem nhiều tầng tinh xảo, dành cho nhân vật dịu dàng, quý phái hoặc mang khí chất hoàng gia.',
    flavorTagline: 'Kem tươi Vani · Dâu tây · Bông lan mềm',
    subTypes: ['Gateau Dâu Tây', 'Red Velvet', 'Bánh Kem Cổ Điển', 'Bánh Kem Đêm Đen', 'Shortcake Nhật'],
    order: 0,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    isPreset: true,
  },
  {
    id: 'pastry-cat-cupcake',
    name: 'Cupcake & Muffin',
    emoji: '🧁',
    color: '#ec4899',
    description: 'Nhỏ nhắn, đáng yêu và rực rỡ sắc màu kem xoắn — hợp với các nhân vật hoạt bát, ấm áp hoặc tinh nghịch.',
    flavorTagline: 'Bơ đường · Kem bơ hoa hồng · Quả mọng',
    subTypes: ['Cupcake Dâu Hồng', 'Cupcake Choco Chip', 'Muffin Việt Quất', 'Cupcake Trà Hoa'],
    order: 1,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    isPreset: true,
  },
  {
    id: 'pastry-cat-macaron',
    name: 'Macaron & Bánh Quy',
    emoji: '🍪',
    color: '#8b5cf6',
    description: 'Vỏ giòn nhẹ tan cùng nhân ganache tinh tế — thích hợp cho các nhân vật bí ẩn, kiêu kỳ hoặc thanh lịch.',
    flavorTagline: 'Hạnh nhân · Oải hương · Caramel muối',
    subTypes: ['Macaron Hoa Hồng', 'Macaron Oải Hương', 'Cookie Bơ Đen', 'Madeleine Mật Ong'],
    order: 2,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    isPreset: true,
  },
  {
    id: 'pastry-cat-mochi',
    name: 'Mochi & Wagashi',
    emoji: '🍡',
    color: '#10b981',
    description: 'Mềm dẻo thanh tao mang nét Á Đông, gợi cảm giác bình yên, huyền ảo hoặc cổ phong mộng mơ.',
    flavorTagline: 'Matcha Uji · Đậu đỏ · Hoa anh đào',
    subTypes: ['Daifuku Dâu', 'Mochi Matcha', 'Dango Tam Sắc', 'Nerikiri Hoa Anh Đào'],
    order: 3,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    isPreset: true,
  },
  {
    id: 'pastry-cat-mousse',
    name: 'Mousse & Tiramisu',
    emoji: '🍮',
    color: '#854d0e',
    description: 'Mát lạnh, quyến rũ và có chiều sâu vị đắng ngọt đan xen — dành cho nhân vật trầm lặng, trưởng thành hoặc dark-sweet.',
    flavorTagline: 'Espresso · Cacao đắng · Phô mai Mascarpone',
    subTypes: ['Tiramisu Cổ Điển', 'Mousse Socola Đen', 'Panna Cotta Vani', 'Crème Brûlée'],
    order: 4,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    isPreset: true,
  },
  {
    id: 'pastry-cat-tart',
    name: 'Tart & Pie Trái Cây',
    emoji: '🥧',
    color: '#f59e0b',
    description: 'Đế bánh giòn rụm ôm trọn nhân kem trứng và trái cây tươi — dành cho nhân vật sắc sảo, rạng rỡ và giàu năng lượng.',
    flavorTagline: 'Chanh vàng · Đào chín · Kem trứng nướng',
    subTypes: ['Tart Chanh Tuyết', 'Tart Đào Mật', 'Tart Trứng Bồ Đào Nha', 'Pie Táo Quế'],
    order: 5,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    isPreset: true,
  },
  {
    id: 'pastry-cat-croissant',
    name: 'Croissant & Bánh Nướng',
    emoji: '🥐',
    color: '#d97706',
    description: 'Hương bơ Pháp ấm áp lan tỏa từ lò nướng sớm — hợp với nhân vật đời thường, chăm chỉ hoặc phiêu lưu.',
    flavorTagline: 'Bơ lên men · Quế · Sữa đặc nướng',
    subTypes: ['Croissant Bơ Pháp', 'Pain au Chocolat', 'Cinnamon Roll', 'Bánh Mì Hoa Cúc'],
    order: 6,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    isPreset: true,
  },
  {
    id: 'pastry-cat-parfait',
    name: 'Kẹo Ngọt & Tráng Miệng Lạnh',
    emoji: '🍨',
    color: '#0ea5e9',
    description: 'Thế giới pha lê băng giá và kẹo ngọt lung linh — dành cho nhân vật giả tưởng, tiên linh hoặc thế giới mở kỳ ảo.',
    flavorTagline: 'Bạc hà · Kẹo sao Konpeito · Kem tuyết',
    subTypes: ['Parfait Tinh Tú', 'Kem Gelato Dâu', 'Kẹo Pha Lê', 'Pudding Sữa Tươi'],
    order: 7,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    isPreset: true,
  },
];

export function sanitizeSubTypes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean.slice(0, 60));
    if (out.length >= 24) break;
  }
  return out;
}

export function normalizePastryCategoryItem(
  raw: Partial<PastryCategoryItem> | null | undefined,
  fallbackOrder = 0
): PastryCategoryItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : '';
  if (!id || !name) return null;
  const now = Date.now();
  return {
    id: id.slice(0, 120),
    name: name.slice(0, 80),
    emoji: typeof raw.emoji === 'string' && raw.emoji.trim() ? raw.emoji.trim().slice(0, 12) : '🍰',
    color:
      typeof raw.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw.color.trim())
        ? raw.color.trim()
        : '#d93b68',
    description:
      typeof raw.description === 'string' ? raw.description.trim().slice(0, 280) : '',
    flavorTagline:
      typeof raw.flavorTagline === 'string' ? raw.flavorTagline.trim().slice(0, 120) : '',
    subTypes: sanitizeSubTypes(raw.subTypes),
    order:
      typeof raw.order === 'number' && Number.isFinite(raw.order)
        ? Math.floor(raw.order)
        : fallbackOrder,
    createdAt:
      typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
        ? Math.floor(raw.createdAt)
        : now,
    updatedAt:
      typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
        ? Math.floor(raw.updatedAt)
        : now,
    ...(raw.isPreset ? { isPreset: true } : {}),
  };
}

export function createDefaultPastryCategoriesState(): PastryCategoriesVaultState {
  return {
    categories: DEFAULT_PASTRY_CATEGORIES.map((c) => ({ ...c, subTypes: [...c.subTypes] })),
    deletedIds: [],
    updatedAt: 0,
  };
}

export function normalizePastryCategoriesState(raw: unknown): PastryCategoriesVaultState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultPastryCategoriesState();
  }
  const obj = raw as Partial<PastryCategoriesVaultState>;
  const deletedIds = Array.isArray(obj.deletedIds)
    ? Array.from(
        new Set(
          obj.deletedIds
            .map((id) => (typeof id === 'string' ? id.trim() : ''))
            .filter(Boolean)
        )
      ).slice(0, 400)
    : [];
  const deletedSet = new Set(deletedIds);

  const byId = new Map<string, PastryCategoryItem>();
  if (Array.isArray(obj.categories)) {
    obj.categories.forEach((item, idx) => {
      const normalized = normalizePastryCategoryItem(item, idx);
      if (normalized && !deletedSet.has(normalized.id)) {
        byId.set(normalized.id, normalized);
      }
    });
  } else {
    DEFAULT_PASTRY_CATEGORIES.forEach((item) => {
      if (!deletedSet.has(item.id)) {
        byId.set(item.id, { ...item, subTypes: [...item.subTypes] });
      }
    });
  }

  // Seed any non-deleted default preset categories if this state came from an empty/partial object
  if (!Array.isArray(obj.categories)) {
    DEFAULT_PASTRY_CATEGORIES.forEach((preset) => {
      if (!deletedSet.has(preset.id) && !byId.has(preset.id)) {
        byId.set(preset.id, { ...preset, subTypes: [...preset.subTypes] });
      }
    });
  }

  const categories = Array.from(byId.values()).sort(
    (a, b) => a.order - b.order || a.createdAt - b.createdAt
  );

  return {
    categories,
    deletedIds,
    updatedAt:
      typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt)
        ? Math.floor(obj.updatedAt)
        : 0,
  };
}

export function mergePastryCategoriesStates(
  a: PastryCategoriesVaultState,
  b: PastryCategoriesVaultState,
  preferB = true
): PastryCategoriesVaultState {
  const deletedIds = Array.from(new Set([...a.deletedIds, ...b.deletedIds])).slice(0, 400);
  const deletedSet = new Set(deletedIds);
  const map = new Map<string, PastryCategoryItem>();

  for (const item of a.categories) {
    if (!deletedSet.has(item.id)) map.set(item.id, item);
  }
  for (const item of b.categories) {
    if (deletedSet.has(item.id)) continue;
    const prev = map.get(item.id);
    if (!prev) {
      map.set(item.id, item);
    } else if (
      item.updatedAt > prev.updatedAt ||
      (item.updatedAt === prev.updatedAt && preferB)
    ) {
      map.set(item.id, item);
    }
  }

  // If an item was explicitly re-saved newer than nothing, deletedSet only holds explicit deletes;
  // allow explicitly newer incoming items to stay unless deleted later
  const categories = Array.from(map.values()).sort(
    (x, y) => x.order - y.order || x.createdAt - y.createdAt
  );

  return {
    categories,
    deletedIds,
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0),
  };
}

export function readPastryCategoriesState(): PastryCategoriesVaultState {
  if (typeof window === 'undefined') {
    return createDefaultPastryCategoriesState();
  }
  try {
    const raw = window.localStorage.getItem(PASTRY_CATEGORIES_STORAGE_KEY);
    if (!raw) {
      const defaults = createDefaultPastryCategoriesState();
      return defaults;
    }
    return normalizePastryCategoriesState(JSON.parse(raw));
  } catch {
    return createDefaultPastryCategoriesState();
  }
}

export function writePastryCategoriesState(state: PastryCategoriesVaultState): void {
  if (typeof window === 'undefined') return;
  try {
    const normalized = normalizePastryCategoriesState(state);
    window.localStorage.setItem(PASTRY_CATEGORIES_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
}

export function resolveCharacterPastryCategory(
  char: Pick<Character, 'pastryCategoryId' | 'pastrySubTypes'>,
  categories: PastryCategoryItem[]
): {
  category: PastryCategoryItem | null;
  subTypes: string[];
} {
  const catId = typeof char.pastryCategoryId === 'string' ? char.pastryCategoryId.trim() : '';
  const category = catId ? categories.find((c) => c.id === catId) || null : null;
  const subTypes = sanitizeSubTypes(char.pastrySubTypes);
  return { category, subTypes };
}
