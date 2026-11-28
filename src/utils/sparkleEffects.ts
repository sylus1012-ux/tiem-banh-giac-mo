export type SparkleEffectKind =
  | 'sakura-rain'
  | 'konpeito-candy'
  | 'sugar-hearts'
  | 'honey-butterflies'
  | 'shooting-stars'
  | 'cotton-candy-rainbow'
  | 'strawberry-cream'
  | 'cloud-kitty-paws'
  | 'moonlight-fairy'
  | 'princess-ribbons'
  | 'melody-notes'
  | 'mint-snowflakes'
  | 'lucky-clovers'
  | 'milk-bubbles';

export type SparkleShapeKind =
  | 'star'
  | 'sakura'
  | 'konpeito'
  | 'heart'
  | 'butterfly'
  | 'shooting-star'
  | 'rainbow'
  | 'strawberry'
  | 'paw'
  | 'crescent'
  | 'ribbon'
  | 'note'
  | 'snowflake'
  | 'clover'
  | 'bubble';

export type SparkleMotionKind =
  | 'radial'
  | 'rise'
  | 'fall'
  | 'flutter'
  | 'meteor'
  | 'bubble';

export interface SparkleEffectPreset {
  id: SparkleEffectKind;
  name: string;
  emoji: string;
  motion: SparkleMotionKind;
  colors: string[];
  confettiEmojis: string[];
  shapes: SparkleShapeKind[];
}

export const SPARKLE_MAGIC_EFFECTS: SparkleEffectPreset[] = [
  {
    id: 'sakura-rain',
    name: 'Mưa Hoa Anh Đào',
    emoji: '🌸',
    motion: 'fall',
    colors: ['#fbcfe8', '#f9a8d4', '#f472b6', '#ffe4e6', '#ffffff'],
    confettiEmojis: ['🌸', '🌷', '✨'],
    shapes: ['sakura', 'sakura', 'star', 'heart'],
  },
  {
    id: 'konpeito-candy',
    name: 'Bão Kẹo Sao Konpeito',
    emoji: '🍬',
    motion: 'radial',
    colors: ['#fde047', '#f9a8d4', '#a7f3d0', '#bae6fd', '#ddd6fe'],
    confettiEmojis: ['🍬', '🍭', '⭐'],
    shapes: ['konpeito', 'konpeito', 'star'],
  },
  {
    id: 'sugar-hearts',
    name: 'Bong Bóng Trái Tim',
    emoji: '💖',
    motion: 'rise',
    colors: ['#f472b6', '#fb7185', '#f9a8d4', '#c084fc', '#fda4af'],
    confettiEmojis: ['💖', '💕', '💗'],
    shapes: ['heart', 'heart', 'star'],
  },
  {
    id: 'honey-butterflies',
    name: 'Đàn Bướm Mật Ngọt',
    emoji: '🦋',
    motion: 'flutter',
    colors: ['#93c5fd', '#c4b5fd', '#f9a8d4', '#fde68a', '#a7f3d0'],
    confettiEmojis: ['🦋', '✨', '🌼'],
    shapes: ['butterfly', 'butterfly', 'star'],
  },
  {
    id: 'shooting-stars',
    name: 'Mưa Sao Băng Mộng Mơ',
    emoji: '🌠',
    motion: 'meteor',
    colors: ['#fde047', '#fef08a', '#bae6fd', '#c4b5fd', '#ffffff'],
    confettiEmojis: ['🌠', '⭐', '✨'],
    shapes: ['shooting-star', 'star', 'crescent'],
  },
  {
    id: 'cotton-candy-rainbow',
    name: 'Cầu Vồng Kẹo Bông',
    emoji: '🌈',
    motion: 'bubble',
    colors: ['#fda4af', '#fdba74', '#fde047', '#86efac', '#93c5fd', '#d8b4fe'],
    confettiEmojis: ['🌈', '☁️', '✨'],
    shapes: ['rainbow', 'star', 'bubble', 'konpeito'],
  },
  {
    id: 'strawberry-cream',
    name: 'Dâu Tây Kem Tươi',
    emoji: '🍓',
    motion: 'rise',
    colors: ['#fb7185', '#f43f5e', '#fbcfe8', '#fef3c7', '#86efac'],
    confettiEmojis: ['🍓', '🍰', '💗'],
    shapes: ['strawberry', 'strawberry', 'heart', 'konpeito'],
  },
  {
    id: 'cloud-kitty-paws',
    name: 'Dấu Chân Mèo Mây',
    emoji: '🐾',
    motion: 'rise',
    colors: ['#f9a8d4', '#fbcfe8', '#ddd6fe', '#bae6fd', '#fde68a'],
    confettiEmojis: ['🐾', '💖', '✨'],
    shapes: ['paw', 'paw', 'heart'],
  },
  {
    id: 'moonlight-fairy',
    name: 'Bụi Tiên Ánh Trăng',
    emoji: '🌙',
    motion: 'radial',
    colors: ['#fde047', '#c4b5fd', '#a5b4fc', '#e9d5ff', '#ffffff'],
    confettiEmojis: ['🌙', '✨', '💎'],
    shapes: ['crescent', 'star', 'konpeito'],
  },
  {
    id: 'princess-ribbons',
    name: 'Nơ Ruy Băng Công Chúa',
    emoji: '🎀',
    motion: 'fall',
    colors: ['#f472b6', '#fbcfe8', '#e9d5ff', '#fda4af', '#fde68a'],
    confettiEmojis: ['🎀', '🌸', '💖'],
    shapes: ['ribbon', 'ribbon', 'heart', 'star'],
  },
  {
    id: 'melody-notes',
    name: 'Nốt Nhạc Kẹo Mật',
    emoji: '🎵',
    motion: 'rise',
    colors: ['#c084fc', '#f472b6', '#38bdf8', '#fde047', '#a7f3d0'],
    confettiEmojis: ['🎵', '🎶', '✨'],
    shapes: ['note', 'note', 'star', 'heart'],
  },
  {
    id: 'mint-snowflakes',
    name: 'Bông Tuyết Bạc Hà',
    emoji: '❄️',
    motion: 'fall',
    colors: ['#a5f3fc', '#bae6fd', '#a7f3d0', '#e0f2fe', '#ffffff'],
    confettiEmojis: ['❄️', '💎', '✨'],
    shapes: ['snowflake', 'snowflake', 'star'],
  },
  {
    id: 'lucky-clovers',
    name: 'Cỏ Bốn Lá May Mắn',
    emoji: '🍀',
    motion: 'fall',
    colors: ['#86efac', '#6ee7b7', '#a7f3d0', '#fde047', '#bef264'],
    confettiEmojis: ['🍀', '🌟', '✨'],
    shapes: ['clover', 'clover', 'star'],
  },
  {
    id: 'milk-bubbles',
    name: 'Bong Bóng Sữa Tươi',
    emoji: '🫧',
    motion: 'bubble',
    colors: ['#e0f2fe', '#fce7f3', '#ede9fe', '#ccfbf1', '#ffffff'],
    confettiEmojis: ['🫧', '🤍', '✨'],
    shapes: ['bubble', 'bubble', 'star', 'heart'],
  },
];

export const SPARKLE_EFFECTS_BY_ID: Record<SparkleEffectKind, SparkleEffectPreset> =
  SPARKLE_MAGIC_EFFECTS.reduce(
    (acc, preset) => {
      acc[preset.id] = preset;
      return acc;
    },
    {} as Record<SparkleEffectKind, SparkleEffectPreset>
  );

export const ALL_CUTE_TAP_SHAPES: SparkleShapeKind[] = [
  'star',
  'sakura',
  'konpeito',
  'heart',
  'butterfly',
  'crescent',
  'ribbon',
  'note',
  'strawberry',
  'paw',
  'clover',
  'snowflake',
  'bubble',
  'rainbow',
];

export const SWEET_PASTEL_PALETTE = [
  '#fde047',
  '#f472b6',
  '#c084fc',
  '#38bdf8',
  '#a7f3d0',
  '#fda4af',
  '#fbcfe8',
  '#ffffff',
];

export function pickRandomSparkleEffect(
  excludeId?: SparkleEffectKind | null
): SparkleEffectPreset {
  const pool = excludeId
    ? SPARKLE_MAGIC_EFFECTS.filter((item) => item.id !== excludeId)
    : SPARKLE_MAGIC_EFFECTS;
  const source = pool.length > 0 ? pool : SPARKLE_MAGIC_EFFECTS;
  return source[Math.floor(Math.random() * source.length)];
}
