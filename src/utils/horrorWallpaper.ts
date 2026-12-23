export interface HorrorWallpaperItem {
  id: string;
  name: string;
  url: string;
  isCustom?: boolean;
}

export type HorrorWallpaperDisplayMode = 'frosted' | 'wallpaper-cards';

export interface HorrorWallpaperState {
  items: HorrorWallpaperItem[];
  activeId: string;
  cardDisplayMode: HorrorWallpaperDisplayMode;
  cardVeilOpacity: number;
}

import { GOTHIC_FEATURE_WALLPAPERS } from '../data/gothicFeatureWallpapers';

export const HORROR_DEFAULT_WALLPAPER_URL = '/assets/aistudio/3a224c27b46b7ae0954f6684967764fc_b17e626e.jpg';
export const HORROR_MIDNIGHT_WALLPAPER_URL = GOTHIC_FEATURE_WALLPAPERS.eternalGraveyard;

export const HORROR_WALLPAPER_STORAGE_KEY = 'tbgm_horror_custom_bg_v3';
export const HORROR_WALLPAPER_CHANGE_EVENT = 'tbgm-horror-bg-change';

const REMOVED_OLD_SVG_IDS = new Set([
  'none',
  'gothic-blood-moon',
  'gothic-mist-alley',
  'gothic-velvet-manor',
  'gothic-violet-crypt',
  'gothic-mirror-hall',
  'gothic-crimson-ink',
  'gothic-maple-lantern-manor',
]);

export const BUILTIN_HORROR_WALLPAPERS: HorrorWallpaperItem[] = [
  {
    id: 'classic-velvet-manor',
    name: '🕯️ Trang Viên Nhung Đỏ Cổ Điển',
    url: HORROR_DEFAULT_WALLPAPER_URL,
  },
  {
    id: 'gothic-eternal-graveyard',
    name: '⛪ Thánh Đường Nghĩa Trang Vĩnh Hằng (2D)',
    url: HORROR_MIDNIGHT_WALLPAPER_URL,
  },
];

const DEFAULT_HORROR_WALLPAPER_STATE: HorrorWallpaperState = {
  items: [],
  activeId: BUILTIN_HORROR_WALLPAPERS[0].id,
  cardDisplayMode: 'wallpaper-cards',
  cardVeilOpacity: 34,
};

export function readHorrorWallpaperState(): HorrorWallpaperState {
  try {
    const rawV3 = window.localStorage.getItem(HORROR_WALLPAPER_STORAGE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<HorrorWallpaperState>;
      const items = Array.isArray(parsed.items)
        ? parsed.items.filter((i) => i && i.url && !REMOVED_OLD_SVG_IDS.has(i.id))
        : [];
      const activeId =
        parsed.activeId && !REMOVED_OLD_SVG_IDS.has(parsed.activeId)
          ? parsed.activeId
          : items[0]?.id || BUILTIN_HORROR_WALLPAPERS[0].id;
      const cardDisplayMode: HorrorWallpaperDisplayMode =
        parsed.cardDisplayMode === 'frosted' ? 'frosted' : 'wallpaper-cards';
      const cardVeilOpacity =
        typeof parsed.cardVeilOpacity === 'number'
          ? Math.min(92, Math.max(18, parsed.cardVeilOpacity))
          : DEFAULT_HORROR_WALLPAPER_STATE.cardVeilOpacity;

      return {
        items,
        activeId,
        cardDisplayMode,
        cardVeilOpacity,
      };
    }

    // Migrate only custom uploaded items from v2/v1, permanently purging old SVG gradients
    const legacyRaw =
      window.localStorage.getItem('tbgm_horror_custom_bg_v2') ||
      window.localStorage.getItem('tbgm_horror_custom_bg_v1');
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as Partial<HorrorWallpaperState>;
      const items = Array.isArray(parsed.items)
        ? parsed.items.filter((i) => i && i.url && !REMOVED_OLD_SVG_IDS.has(i.id))
        : [];
      const hasValidCustomActive =
        parsed.activeId &&
        !REMOVED_OLD_SVG_IDS.has(parsed.activeId) &&
        (items.some((i) => i.id === parsed.activeId) || parsed.activeId.startsWith('vault-'));

      return {
        items,
        activeId: hasValidCustomActive ? (parsed.activeId as string) : BUILTIN_HORROR_WALLPAPERS[0].id,
        cardDisplayMode: 'wallpaper-cards',
        cardVeilOpacity: DEFAULT_HORROR_WALLPAPER_STATE.cardVeilOpacity,
      };
    }

    return { ...DEFAULT_HORROR_WALLPAPER_STATE };
  } catch {
    return { ...DEFAULT_HORROR_WALLPAPER_STATE };
  }
}

export function writeHorrorWallpaperState(state: HorrorWallpaperState): void {
  try {
    window.localStorage.setItem(HORROR_WALLPAPER_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(HORROR_WALLPAPER_CHANGE_EVENT, { detail: state }));
  } catch {
    // Ignore storage quota issues
  }
}

export function resolveActiveHorrorWallpaper(
  state: HorrorWallpaperState,
  vaultImages?: Array<{ id: string; title: string; imageUrl: string }>,
  isMidnight = false
): HorrorWallpaperItem {
  const all = [
    ...BUILTIN_HORROR_WALLPAPERS,
    ...state.items,
    ...(vaultImages || []).map((v) => ({
      id: `vault-${v.id}`,
      name: `📁 Kho Ảnh: ${v.title}`,
      url: v.imageUrl,
    })),
  ];
  const resolved = all.find((w) => w.id === state.activeId) || state.items[0] || BUILTIN_HORROR_WALLPAPERS[0];
  if (isMidnight && resolved.id === 'classic-velvet-manor') {
    return BUILTIN_HORROR_WALLPAPERS[1];
  }
  if (!isMidnight && resolved.id === 'gothic-eternal-graveyard') {
    return BUILTIN_HORROR_WALLPAPERS[0];
  }
  return resolved;
}
