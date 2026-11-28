export const THEME_ROOM_BG_PATH =
  '/assets/aistudio/6c987556b77426d2da0241184f8e6c40_cfea7310.jpg';

export const LEGACY_AOI_AVATAR_PATH =
  '/assets/aistudio/91d3d7a1c1d447c7f667fbb4a64c2b42_a11bd3c5.jpg';

export const KUROMI_DEFAULT_AVATAR_PATH =
  '/assets/aistudio/368532ee69b6c24e2d0ef5aff6c2d04f_4a1de680.jpg';

export function isLegacyOrDefaultAvatar(url?: string | null): boolean {
  const clean = (url || '').trim();
  return (
    !clean ||
    clean === LEGACY_AOI_AVATAR_PATH ||
    clean === '/assets/aistudio/kuromi_seal_logo.jpg' ||
    clean === KUROMI_DEFAULT_AVATAR_PATH ||
    clean.startsWith('data:image/svg+xml')
  );
}

export function resolveKuromiSafeAvatar(url?: string | null): string {
  if (isLegacyOrDefaultAvatar(url)) {
    return KUROMI_DEFAULT_AVATAR_PATH;
  }
  return (url || '').trim();
}
