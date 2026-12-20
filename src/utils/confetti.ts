import confetti from 'canvas-confetti';
import {
  pickRandomSparkleEffect,
  SPARKLE_EFFECTS_BY_ID,
  type SparkleEffectKind,
} from './sparkleEffects';

let safeConfettiInstance: confetti.CreateTypes | null = null;

function getSafeConfettiInstance(): confetti.CreateTypes | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  if (!safeConfettiInstance) {
    try {
      safeConfettiInstance = confetti.create(undefined, {
        resize: true,
        useWorker: false,
      });
    } catch {
      return null;
    }
  }
  return safeConfettiInstance;
}

export function safeConfettiFire(opts: confetti.Options): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const width = document.documentElement?.clientWidth || window.innerWidth || 0;
  const height = document.documentElement?.clientHeight || window.innerHeight || 0;
  if (width <= 0 || height <= 0) return;

  try {
    const fireFn = getSafeConfettiInstance();
    if (!fireFn) return;
    const maybePromise = fireFn({
      zIndex: 9999,
      disableForReducedMotion: true,
      ...opts,
    });
    if (maybePromise && typeof (maybePromise as Promise<unknown>).catch === 'function') {
      void (maybePromise as Promise<unknown>).catch(() => {});
    }
  } catch {
    // Safely ignore canvas restriction errors
  }
}

const DEFAULT_DREAM_COLORS = [
  '#9333ea',
  '#dc2626',
  '#ec4899',
  '#f43f5e',
  '#fbbf24',
  '#38bdf8',
  '#34d399',
];

export interface DreamConfettiOptions {
  colors?: string[];
  particleCount?: number;
}

export type SweetCelebrationPattern =
  | 'candy-fountain'
  | 'ribbon-cannons'
  | 'sakura-rain'
  | 'starburst-fireworks'
  | 'heart-spiral'
  | 'macaron-bounce'
  | 'dream-wave'
  | 'fairy-twinkle';

export interface SweetCelebrationTheme {
  id: SweetCelebrationPattern;
  label: string;
  heroEmoji: string;
  emojis: string[];
  colors: string[];
  cardGradient: string;
  badgeClass: string;
  glowColor: string;
  praises: string[];
  chimeNotes: number[];
}

export type SealMagicEffectVariant =
  | 'strawberry-ribbon'
  | 'starlight-wand'
  | 'sakura-spell'
  | 'cotton-candy-halo'
  | 'honey-macaron-charm'
  | 'aikatsu-prism-heart';

export interface SealMagicEffectPreset {
  id: SealMagicEffectVariant;
  label: string;
  sparkleText: string;
  emojis: string[];
  ringColor: string;
  glowColor: string;
  secondaryGlow: string;
  sealAnimationClass: string;
}

export interface SealMagicBurstDetail {
  burstId: number;
  effect: SealMagicEffectPreset;
  questTitle?: string;
}

export interface SweetMissionCelebrationDetail {
  burstId: number;
  theme: SweetCelebrationTheme;
  sealMagic: SealMagicEffectPreset;
  praise: string;
  questTitle?: string;
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  rewardExp: number;
}

export const SWEET_CELEBRATION_EVENT = 'tbgm:daily-mission-celebration';
export const SEAL_MAGIC_EVENT = 'tbgm:seal-magic-burst';

export const SEAL_MAGIC_EFFECTS: SealMagicEffectPreset[] = [
  {
    id: 'strawberry-ribbon',
    label: 'Phép Thuật Dâu Kem Nơ Hồng',
    sparkleText: 'Ngọt lịm tim ✨',
    emojis: ['🍓', '🎀', '🍰', '💖', '🧁', '✨'],
    ringColor: '#f472b6',
    glowColor: 'rgba(244, 114, 182, 0.72)',
    secondaryGlow: 'rgba(251, 207, 232, 0.78)',
    sealAnimationClass: 'animate-tbgm-seal-bounce',
  },
  {
    id: 'starlight-wand',
    label: 'Đũa Phép Ánh Sao Lấp Lánh',
    sparkleText: 'Ting ting! 🪄',
    emojis: ['🌟', '🪄', '💫', '⭐', '💎', '✨'],
    ringColor: '#fbbf24',
    glowColor: 'rgba(251, 191, 36, 0.68)',
    secondaryGlow: 'rgba(192, 132, 252, 0.76)',
    sealAnimationClass: 'animate-tbgm-seal-twirl',
  },
  {
    id: 'sakura-spell',
    label: 'Cánh Hoa Anh Đào Mộng Mơ',
    sparkleText: 'Hoa nở rộ 🌸',
    emojis: ['🌸', '🦋', '🍡', '🌺', '💕', '✨'],
    ringColor: '#f9a8d4',
    glowColor: 'rgba(249, 168, 212, 0.75)',
    secondaryGlow: 'rgba(221, 214, 254, 0.8)',
    sealAnimationClass: 'animate-tbgm-seal-flutter',
  },
  {
    id: 'cotton-candy-halo',
    label: 'Mây Kẹo Bông Cầu Vồng',
    sparkleText: 'Bồng bềnh quá~ 🍭',
    emojis: ['🍭', '🌈', '☁️', '🫧', '🍬', '💫'],
    ringColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.72)',
    secondaryGlow: 'rgba(232, 121, 249, 0.72)',
    sealAnimationClass: 'animate-tbgm-seal-jelly',
  },
  {
    id: 'honey-macaron-charm',
    label: 'Tiệc Bánh Macaron Mật Ong',
    sparkleText: 'Thơm lừng luôn! 🧁',
    emojis: ['🧁', '🍩', '🍯', '🍪', '🍓', '✨'],
    ringColor: '#fb923c',
    glowColor: 'rgba(251, 146, 60, 0.68)',
    secondaryGlow: 'rgba(249, 168, 212, 0.75)',
    sealAnimationClass: 'animate-tbgm-seal-wobble',
  },
  {
    id: 'aikatsu-prism-heart',
    label: 'Pha Lê Lam Tím Huyền Ảo',
    sparkleText: 'Aikatsu Shine! 💙',
    emojis: ['💎', '💙', '💜', '🌟', '🪄', '✨'],
    ringColor: '#a855f7',
    glowColor: 'rgba(56, 189, 248, 0.74)',
    secondaryGlow: 'rgba(168, 85, 247, 0.78)',
    sealAnimationClass: 'animate-tbgm-seal-prism',
  },
];

export const SWEET_CELEBRATION_THEMES: SweetCelebrationTheme[] = [
  {
    id: 'candy-fountain',
    label: 'Mưa Kẹo Dâu Kem',
    heroEmoji: '🍓',
    emojis: ['🍓', '🍰', '🍬', '💖', '🧁', '✨'],
    colors: ['#ff85a7', '#ffb3c6', '#ffe5ec', '#fb7185', '#fde047', '#f472b6'],
    cardGradient:
      'from-rose-100/95 via-pink-50/95 to-amber-50/95 dark:from-rose-950/95 dark:via-pink-950/95 dark:to-fuchsia-950/95',
    badgeClass: 'bg-rose-500/15 tbgm-permanent-black border-rose-300/70',
    glowColor: 'rgba(244, 114, 182, 0.42)',
    praises: [
      'Ngọt lịm tim luôn! Phần thưởng dâu kem tới liền nè~',
      'Giỏi quá trời ơi! Tặng cậu một cơn mưa kẹo dâu siêu thơm!',
      'Hoàn thành xuất sắc! Nhận quà ngọt ngào thôi nào~',
    ],
    chimeNotes: [880, 1108.73, 1318.51],
  },
  {
    id: 'ribbon-cannons',
    label: 'Pháo Hoa Nơ Hồng',
    heroEmoji: '🎀',
    emojis: ['🎀', '💗', '🌷', '🌸', '💝', '✨'],
    colors: ['#f472b6', '#f9a8d4', '#fbcfe8', '#ec4899', '#e879f9', '#fef08a'],
    cardGradient:
      'from-pink-100/95 via-fuchsia-50/95 to-rose-50/95 dark:from-pink-950/95 dark:via-fuchsia-950/95 dark:to-rose-950/95',
    badgeClass: 'bg-pink-500/15 tbgm-permanent-black border-pink-300/70',
    glowColor: 'rgba(236, 72, 153, 0.4)',
    praises: [
      'Bắn pháo nơ hồng chúc mừng cậu nè! Dễ thương hết nấc~',
      '10 điểm chăm chỉ! Gói quà thắt nơ xinh xắn đã về tay!',
      'Đáng yêu xỉu luôn! Tiếp tục tỏa sáng nha cậu ơi~',
    ],
    chimeNotes: [783.99, 987.77, 1174.66],
  },
  {
    id: 'sakura-rain',
    label: 'Cơn Mưa Hoa Anh Đào',
    heroEmoji: '🌸',
    emojis: ['🌸', '🍡', '🦋', '🌺', '💕', '✨'],
    colors: ['#fbcfe8', '#f9a8d4', '#fda4af', '#fff1f2', '#c4b5fd', '#fcd34d'],
    cardGradient:
      'from-pink-50/95 via-rose-100/95 to-purple-50/95 dark:from-rose-950/95 dark:via-purple-950/95 dark:to-pink-950/95',
    badgeClass: 'bg-fuchsia-500/15 tbgm-permanent-black border-fuchsia-300/70',
    glowColor: 'rgba(249, 168, 212, 0.45)',
    praises: [
      'Cánh hoa anh đào bay phấp phới mừng cậu nhận thưởng nè~',
      'Nhẹ nhàng mà siêu giỏi! Quà ngọt rơi đầy giỏ luôn rồi!',
      'Thơm mùi bánh mochi & hoa đào! Chúc cậu một ngày thật chill~',
    ],
    chimeNotes: [987.77, 1174.66, 1479.98],
  },
  {
    id: 'starburst-fireworks',
    label: 'Bầu Trời Sao Kẹo Ngọt',
    heroEmoji: '🌟',
    emojis: ['🌟', '⭐', '🍭', '💫', '🦄', '✨'],
    colors: ['#fde047', '#f472b6', '#a78bfa', '#38bdf8', '#fb923c', '#5eead4'],
    cardGradient:
      'from-amber-100/95 via-pink-50/95 to-violet-100/95 dark:from-amber-950/95 dark:via-fuchsia-950/95 dark:to-violet-950/95',
    badgeClass: 'bg-amber-500/15 tbgm-permanent-black border-amber-300/70',
    glowColor: 'rgba(251, 191, 36, 0.42)',
    praises: [
      'Lấp lánh như ngôi sao kẹo ngọt! Quà siêu xịn đã cập bến~',
      'Bùm! Pháo hoa sao băng nổ tung chúc mừng cậu nè!',
      'Cậu đỉnh quá luôn! Cả bầu trời sao đang cổ vũ cho cậu đó~',
    ],
    chimeNotes: [1046.5, 1318.51, 1567.98],
  },
  {
    id: 'heart-spiral',
    label: 'Vòng Xoáy Trái Tim Pastel',
    heroEmoji: '💖',
    emojis: ['💖', '💘', '💓', '🫶', '🍓', '✨'],
    colors: ['#fb7185', '#f43f5e', '#f9a8d4', '#fda4af', '#e879f9', '#fef08a'],
    cardGradient:
      'from-rose-100/95 via-red-50/95 to-pink-100/95 dark:from-rose-950/95 dark:via-pink-950/95 dark:to-red-950/95',
    badgeClass: 'bg-rose-500/15 tbgm-permanent-black border-rose-300/70',
    glowColor: 'rgba(251, 113, 133, 0.45)',
    praises: [
      'Gửi ngàn trái tim nhỏ xinh chúc mừng cậu hoàn thành nhiệm vụ!',
      'Yêu quá đi mất! Quà thưởng bay thẳng vào tim nè~',
      'Siêu phẩm đáng yêu! Cậu làm nhiệm vụ nhanh như chớp luôn!',
    ],
    chimeNotes: [880, 1046.5, 1318.51],
  },
  {
    id: 'macaron-bounce',
    label: 'Tiệc Bánh Macaron Dễ Thương',
    heroEmoji: '🧁',
    emojis: ['🧁', '🍩', '🍪', '🍰', '🍮', '🍓'],
    colors: ['#f9a8d4', '#a7f3d0', '#fde68a', '#ddd6fe', '#fed7aa', '#bae6fd'],
    cardGradient:
      'from-amber-50/95 via-rose-50/95 to-emerald-50/95 dark:from-amber-950/95 dark:via-rose-950/95 dark:to-teal-950/95',
    badgeClass: 'bg-orange-500/15 tbgm-permanent-black border-orange-300/70',
    glowColor: 'rgba(251, 146, 60, 0.38)',
    praises: [
      'Ting ting! Mẻ bánh macaron ngọt ngào mới ra lò cho cậu nè~',
      'Thơm nức mũi luôn! Thưởng nóng sau lượt nhiệm vụ hoàn hảo!',
      'Tiệc bánh kẹo mở màn rồi! Nhận quà vui vẻ nha cậu ơi~',
    ],
    chimeNotes: [659.25, 880, 1174.66],
  },
  {
    id: 'dream-wave',
    label: 'Sóng Kẹo Bông Cầu Vồng',
    heroEmoji: '🌈',
    emojis: ['🌈', '☁️', '🍭', '🫧', '🍬', '💫'],
    colors: ['#f472b6', '#fb923c', '#fde047', '#4ade80', '#38bdf8', '#c084fc'],
    cardGradient:
      'from-sky-100/95 via-pink-50/95 to-violet-100/95 dark:from-sky-950/95 dark:via-fuchsia-950/95 dark:to-indigo-950/95',
    badgeClass: 'bg-sky-500/15 tbgm-permanent-black border-sky-300/70',
    glowColor: 'rgba(56, 189, 248, 0.4)',
    praises: [
      'Làn sóng cầu vồng kẹo bông tràn ngập niềm vui tới cậu nè!',
      'Ngọt ngào như mây kẹo bông! Quà thưởng cực xịn luôn nha~',
      'Xịn sò hết ý! Cầu vồng lấp lánh mừng cậu xong nhiệm vụ!',
    ],
    chimeNotes: [783.99, 1046.5, 1318.51],
  },
  {
    id: 'fairy-twinkle',
    label: 'Tiệc Trà Gấu Bông Phép Thuật',
    heroEmoji: '🧸',
    emojis: ['🧸', '🍯', '🍑', '🎀', '✨', '🌸'],
    colors: ['#fdba74', '#f9a8d4', '#fde047', '#c4b5fd', '#fca5a5', '#fef3c7'],
    cardGradient:
      'from-orange-100/95 via-amber-50/95 to-pink-100/95 dark:from-orange-950/95 dark:via-amber-950/95 dark:to-rose-950/95',
    badgeClass: 'bg-amber-500/15 tbgm-permanent-black border-amber-300/70',
    glowColor: 'rgba(253, 186, 116, 0.44)',
    praises: [
      'Gấu bông ôm quà ngọt chạy tới tặng cậu liền nè~',
      'Bụi tiên lấp lánh rắc đầy niềm vui! Cậu siêu đáng yêu luôn!',
      'Quà thơm mùi mật ong & đào chín! Chúc cậu chơi thật vui nha~',
    ],
    chimeNotes: [932.33, 1174.66, 1396.91],
  },
];

let shuffledQueue: SweetCelebrationTheme[] = [];
let lastThemeId: SweetCelebrationPattern | null = null;
let shuffledSealQueue: SealMagicEffectPreset[] = [];
let lastSealEffectId: SealMagicEffectVariant | null = null;
let burstCounter = 0;

function pickNextSweetTheme(): SweetCelebrationTheme {
  if (shuffledQueue.length === 0) {
    const copy = [...SWEET_CELEBRATION_THEMES];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    // Guarantee no back-to-back repeat across cycle boundaries
    if (copy.length > 1 && copy[0].id === lastThemeId) {
      [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
    }
    shuffledQueue = copy;
  }
  const chosen = shuffledQueue.shift() || SWEET_CELEBRATION_THEMES[0];
  lastThemeId = chosen.id;
  return chosen;
}

export function pickNextSealMagicEffect(): SealMagicEffectPreset {
  if (shuffledSealQueue.length === 0) {
    const copy = [...SEAL_MAGIC_EFFECTS];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (copy.length > 1 && copy[0].id === lastSealEffectId) {
      [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
    }
    shuffledSealQueue = copy;
  }
  const chosen = shuffledSealQueue.shift() || SEAL_MAGIC_EFFECTS[0];
  lastSealEffectId = chosen.id;
  return chosen;
}

function buildEmojiShapes(emojis: string[]): confetti.Shape[] {
  try {
    const shapeFromText = (
      confetti as unknown as {
        shapeFromText?: (opts: { text: string; scalar?: number }) => confetti.Shape;
      }
    ).shapeFromText;
    if (typeof shapeFromText !== 'function') return [];
    return emojis.slice(0, 4).map((text) => shapeFromText({ text, scalar: 1.75 }));
  } catch {
    return [];
  }
}

function scheduleBurst(delayMs: number, fn: () => void): void {
  if (delayMs <= 0) {
    fn();
    return;
  }
  window.setTimeout(() => {
    try {
      fn();
    } catch {
      // Safely ignore canvas issues
    }
  }, delayMs);
}

function fireThemedConfetti(theme: SweetCelebrationTheme, extraColors?: string[]): void {
  const palette =
    extraColors && extraColors.length > 0
      ? [...theme.colors, ...extraColors.slice(0, 4)]
      : theme.colors;
  const emojiShapes = buildEmojiShapes(theme.emojis);
  const mixedShapes: confetti.Shape[] =
    emojiShapes.length > 0 ? ['circle', 'square', ...emojiShapes] : ['circle', 'square'];

  const fire = (opts: confetti.Options) => {
    safeConfettiFire({
      disableForReducedMotion: true,
      zIndex: 9999,
      ...opts,
    });
  };

  switch (theme.id) {
    case 'candy-fountain':
      fire({
        particleCount: 44,
        angle: 65,
        spread: 64,
        startVelocity: 50,
        origin: { x: 0.14, y: 0.8 },
        colors: palette,
        shapes: mixedShapes,
        scalar: 1.18,
      });
      fire({
        particleCount: 44,
        angle: 115,
        spread: 64,
        startVelocity: 50,
        origin: { x: 0.86, y: 0.8 },
        colors: palette,
        shapes: mixedShapes,
        scalar: 1.18,
      });
      scheduleBurst(170, () => {
        fire({
          particleCount: 38,
          spread: 360,
          startVelocity: 32,
          decay: 0.91,
          gravity: 0.65,
          ticks: 200,
          origin: { x: 0.5, y: 0.42 },
          colors: palette,
          shapes: emojiShapes.length > 0 ? ['circle', ...emojiShapes] : ['circle'],
          scalar: 1.4,
        });
      });
      break;

    case 'ribbon-cannons':
      [0, 160, 320].forEach((delay, idx) => {
        scheduleBurst(delay, () => {
          const fromLeft = idx % 2 === 0;
          fire({
            particleCount: 34,
            angle: fromLeft ? 52 : 128,
            spread: 50,
            startVelocity: 52,
            origin: { x: fromLeft ? 0.04 : 0.96, y: 0.62 - idx * 0.08 },
            colors: palette,
            shapes: mixedShapes,
            scalar: 1.2,
          });
        });
      });
      break;

    case 'sakura-rain':
      [0, 140, 280, 420].forEach((delay, idx) => {
        scheduleBurst(delay, () => {
          fire({
            particleCount: 24,
            angle: 270,
            spread: 110,
            startVelocity: 18,
            gravity: 0.55,
            ticks: 240,
            drift: idx % 2 === 0 ? 0.8 : -0.8,
            origin: { x: 0.18 + idx * 0.22, y: 0.04 },
            colors: palette,
            shapes: mixedShapes,
            scalar: 1.35,
          });
        });
      });
      break;

    case 'starburst-fireworks':
      [
        { delay: 0, x: 0.25, y: 0.42 },
        { delay: 140, x: 0.75, y: 0.38 },
        { delay: 280, x: 0.5, y: 0.3 },
        { delay: 420, x: 0.5, y: 0.55 },
      ].forEach((spot) => {
        scheduleBurst(spot.delay, () => {
          fire({
            particleCount: 32,
            spread: 360,
            startVelocity: 28,
            gravity: 0.75,
            ticks: 180,
            origin: { x: spot.x, y: spot.y },
            colors: palette,
            shapes: mixedShapes,
            scalar: 1.25,
          });
        });
      });
      break;

    case 'heart-spiral':
      fire({
        particleCount: 50,
        spread: 360,
        startVelocity: 32,
        decay: 0.91,
        gravity: 0.5,
        origin: { x: 0.5, y: 0.48 },
        colors: palette,
        shapes: emojiShapes.length > 0 ? emojiShapes : ['circle'],
        scalar: 1.45,
      });
      scheduleBurst(200, () => {
        fire({
          particleCount: 44,
          spread: 120,
          startVelocity: 42,
          origin: { x: 0.5, y: 0.65 },
          colors: palette,
          shapes: ['circle'],
          scalar: 1.05,
        });
      });
      break;

    case 'macaron-bounce':
      fire({
        particleCount: 64,
        angle: 90,
        spread: 88,
        startVelocity: 55,
        gravity: 0.9,
        origin: { x: 0.5, y: 0.92 },
        colors: palette,
        shapes: mixedShapes,
        scalar: 1.3,
      });
      scheduleBurst(220, () => {
        fire({
          particleCount: 28,
          angle: 70,
          spread: 55,
          startVelocity: 44,
          origin: { x: 0.32, y: 0.9 },
          colors: palette,
          shapes: emojiShapes.length > 0 ? emojiShapes : ['circle'],
          scalar: 1.4,
        });
        fire({
          particleCount: 28,
          angle: 110,
          spread: 55,
          startVelocity: 44,
          origin: { x: 0.68, y: 0.9 },
          colors: palette,
          shapes: emojiShapes.length > 0 ? emojiShapes : ['circle'],
          scalar: 1.4,
        });
      });
      break;

    case 'dream-wave':
      [0.14, 0.32, 0.5, 0.68, 0.86].forEach((xPos, idx) => {
        scheduleBurst(idx * 85, () => {
          fire({
            particleCount: 22,
            angle: 90,
            spread: 55,
            startVelocity: 38,
            origin: { x: xPos, y: 0.72 },
            colors: palette,
            shapes: mixedShapes,
            scalar: 1.25,
          });
        });
      });
      break;

    case 'fairy-twinkle':
    default:
      fire({
        particleCount: 45,
        spread: 140,
        startVelocity: 24,
        gravity: 0.42,
        ticks: 240,
        origin: { x: 0.5, y: 0.42 },
        colors: palette,
        shapes: emojiShapes.length > 0 ? emojiShapes : ['circle'],
        scalar: 1.5,
      });
      scheduleBurst(180, () => {
        fire({
          particleCount: 40,
          spread: 160,
          startVelocity: 20,
          gravity: 0.35,
          ticks: 220,
          origin: { x: 0.3, y: 0.36 },
          colors: palette,
          shapes: ['circle'],
          scalar: 0.95,
        });
        fire({
          particleCount: 40,
          spread: 160,
          startVelocity: 20,
          gravity: 0.35,
          ticks: 220,
          origin: { x: 0.7, y: 0.36 },
          colors: palette,
          shapes: ['circle'],
          scalar: 0.95,
        });
      });
      break;
  }
}

export interface SweetMissionEffectInput {
  questTitle?: string;
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  rewardExp: number;
  extraColors?: string[];
  celebrationType?: 'mission' | 'gift';
}

/**
 * Triggers a standalone random cute sweet magical effect directly on any visible Con Dấu.
 */
export function triggerSealMagicEffect(questTitle?: string): SealMagicEffectPreset | null {
  if (typeof window === 'undefined') return null;

  const effect = pickNextSealMagicEffect();
  burstCounter += 1;

  try {
    const detail: SealMagicBurstDetail = {
      burstId: burstCounter,
      effect,
      questTitle,
    };
    window.dispatchEvent(new CustomEvent<SealMagicBurstDetail>(SEAL_MAGIC_EVENT, { detail }));
  } catch {
    // Safely ignore if CustomEvent dispatch fails
  }

  return effect;
}

/**
 * Triggers a cute, sweet, continuously randomized celebration effect
 * (multi-wave pastel/emoji confetti + synchronized animated UI overlay + Con Dấu magic).
 */
export function triggerSweetMissionEffect(
  input: SweetMissionEffectInput
): SweetCelebrationTheme | null {
  if (typeof window === 'undefined') return null;

  const theme = pickNextSweetTheme();
  const sealMagic = pickNextSealMagicEffect();
  const praise = theme.praises[Math.floor(Math.random() * theme.praises.length)] || theme.praises[0];
  burstCounter += 1;

  try {
    fireThemedConfetti(theme, input.extraColors);
    // Layer staggered sparkling sweet candy firework starbursts in the upper sky for every mission/gift celebration
    const fireworkEmojis =
      input.celebrationType === 'gift'
        ? ['🎁', '🍬', '🍭', '✨', '🌟']
        : ['🍬', '🍭', '🧁', '✨', '🌟'];
    const crownEmojis = buildEmojiShapes(fireworkEmojis);
    const crownShapes: confetti.Shape[] =
      crownEmojis.length > 0 ? ['star', 'circle', ...crownEmojis] : ['star', 'circle', 'square'];

    scheduleBurst(180, () => {
      safeConfettiFire({
        particleCount: 28,
        spread: 360,
        startVelocity: 30,
        decay: 0.92,
        gravity: 0.6,
        ticks: 205,
        origin: { x: 0.28, y: 0.34 },
        colors: CANDY_FIREWORKS_COLORS,
        shapes: crownShapes,
        scalar: 1.28,
      });
    });

    scheduleBurst(320, () => {
      safeConfettiFire({
        particleCount: 28,
        spread: 360,
        startVelocity: 30,
        decay: 0.92,
        gravity: 0.6,
        ticks: 205,
        origin: { x: 0.72, y: 0.32 },
        colors: CANDY_FIREWORKS_COLORS,
        shapes: crownShapes,
        scalar: 1.28,
      });
    });

    scheduleBurst(460, () => {
      safeConfettiFire({
        particleCount: 36,
        spread: 360,
        startVelocity: 34,
        decay: 0.91,
        gravity: 0.56,
        ticks: 220,
        origin: { x: 0.5, y: 0.28 },
        colors: CANDY_FIREWORKS_COLORS,
        shapes: crownShapes,
        scalar: 1.36,
      });
    });
  } catch {
    // Safely ignore if canvas context is unavailable
  }

  try {
    const detail: SweetMissionCelebrationDetail = {
      burstId: burstCounter,
      theme,
      sealMagic,
      praise,
      questTitle: input.questTitle,
      dreamTotal: input.dreamTotal,
      candyTotal: input.candyTotal,
      starTotal: input.starTotal,
      rewardExp: input.rewardExp,
    };
    window.dispatchEvent(new CustomEvent<SweetMissionCelebrationDetail>(SWEET_CELEBRATION_EVENT, { detail }));
  } catch {
    // Safely ignore if CustomEvent dispatch fails
  }

  return theme;
}

export const CANDY_FIREWORKS_COLORS = [
  '#ff6b9d',
  '#ff9ecd',
  '#fde047',
  '#fffbeb',
  '#6ee7b7',
  '#7dd3fc',
  '#c084fc',
  '#fb923c',
  '#fda4af',
];

export interface CandyFireworksOptions {
  variant?: 'mission' | 'gift' | 'quick';
  origin?: { x: number; y: number };
  extraEmojis?: string[];
  extraColors?: string[];
}

/**
 * Fires a dedicated multi-wave Sparkling Sweet Candy Fireworks (`Pháo hoa kẹo ngọt lấp lánh`) sequence
 * powered by `canvas-confetti` when completing shop missions or opening gifts.
 */
export function triggerCandyFireworksConfetti(options: CandyFireworksOptions = {}): void {
  if (typeof window === 'undefined') return;

  const variant = options.variant || 'mission';
  const palette =
    options.extraColors && options.extraColors.length > 0
      ? [...CANDY_FIREWORKS_COLORS, ...options.extraColors.slice(0, 4)]
      : CANDY_FIREWORKS_COLORS;

  const baseEmojis =
    variant === 'gift'
      ? ['🎁', '🍬', '🍭', '✨', '🌟', '🧁', '🍓', '💫']
      : ['🍬', '🍭', '✨', '🌟', '🧁', '🍓', '💫', '⭐'];
  const mergedEmojis = Array.from(
    new Set([...(options.extraEmojis || []), ...baseEmojis])
  ).slice(0, 6);

  const emojiShapes = buildEmojiShapes(mergedEmojis);
  const mixedShapes: confetti.Shape[] =
    emojiShapes.length > 0 ? ['star', 'circle', ...emojiShapes] : ['star', 'circle', 'square'];

  const fire = (opts: confetti.Options) => {
    safeConfettiFire({
      colors: palette,
      zIndex: 9999,
      disableForReducedMotion: true,
      ...opts,
    });
  };

  try {
    if (variant === 'quick') {
      const spot = options.origin || { x: 0.5, y: 0.45 };
      fire({
        particleCount: 38,
        spread: 360,
        startVelocity: 31,
        decay: 0.91,
        gravity: 0.62,
        ticks: 190,
        origin: spot,
        shapes: mixedShapes,
        scalar: 1.25,
      });
      scheduleBurst(130, () => {
        fire({
          particleCount: 20,
          angle: 65,
          spread: 54,
          startVelocity: 39,
          origin: { x: Math.max(0.12, spot.x - 0.14), y: Math.min(0.85, spot.y + 0.12) },
          shapes: emojiShapes.length > 0 ? ['star', ...emojiShapes] : ['star', 'circle'],
          scalar: 1.32,
        });
        fire({
          particleCount: 20,
          angle: 115,
          spread: 54,
          startVelocity: 39,
          origin: { x: Math.min(0.88, spot.x + 0.14), y: Math.min(0.85, spot.y + 0.12) },
          shapes: emojiShapes.length > 0 ? ['star', ...emojiShapes] : ['star', 'circle'],
          scalar: 1.32,
        });
      });
      return;
    }

    // Wave 1: Twin diagonal pastel candy & star launchers
    fire({
      particleCount: 44,
      angle: 64,
      spread: 62,
      startVelocity: 55,
      gravity: 0.84,
      ticks: 215,
      origin: { x: 0.14, y: 0.84 },
      shapes: mixedShapes,
      scalar: 1.22,
    });
    fire({
      particleCount: 44,
      angle: 116,
      spread: 62,
      startVelocity: 55,
      gravity: 0.84,
      ticks: 215,
      origin: { x: 0.86, y: 0.84 },
      shapes: mixedShapes,
      scalar: 1.22,
    });

    // Wave 2: Left & right upper-sky candy firework starbursts
    scheduleBurst(160, () => {
      fire({
        particleCount: 38,
        spread: 360,
        startVelocity: 32,
        decay: 0.92,
        gravity: 0.6,
        ticks: 210,
        origin: { x: 0.28, y: 0.34 },
        shapes: mixedShapes,
        scalar: 1.3,
      });
    });

    scheduleBurst(300, () => {
      fire({
        particleCount: 38,
        spread: 360,
        startVelocity: 32,
        decay: 0.92,
        gravity: 0.6,
        ticks: 210,
        origin: { x: 0.72, y: 0.32 },
        shapes: mixedShapes,
        scalar: 1.3,
      });
    });

    // Wave 3: Grand center sparkling candy crown detonation
    scheduleBurst(460, () => {
      fire({
        particleCount: variant === 'gift' ? 54 : 46,
        spread: 360,
        startVelocity: 36,
        decay: 0.91,
        gravity: 0.54,
        ticks: 230,
        origin: options.origin || { x: 0.5, y: 0.28 },
        shapes: emojiShapes.length > 0 ? ['star', 'circle', ...emojiShapes] : mixedShapes,
        scalar: 1.38,
      });
    });

    // Wave 4: Soft golden-pastel sparkle shimmer cascade
    scheduleBurst(620, () => {
      fire({
        particleCount: 28,
        angle: 270,
        spread: 140,
        startVelocity: 14,
        gravity: 0.36,
        ticks: 210,
        origin: { x: 0.5, y: 0.16 },
        colors: ['#fde047', '#fffbeb', '#fbcfe8', '#7dd3fc', '#c084fc'],
        shapes: ['star', 'circle'],
        scalar: 1.05,
      });
    });
  } catch {
    // Safely ignore if canvas context is unavailable
  }
}

/**
 * Reusable celebration confetti helper powered by `canvas-confetti`.
 */
export function triggerMissionConfetti(options: DreamConfettiOptions = {}): void {
  if (typeof window === 'undefined') return;

  const palette =
    options.colors && options.colors.length > 0 ? options.colors : DEFAULT_DREAM_COLORS;
  const baseCount = options.particleCount ?? 70;

  try {
    safeConfettiFire({
      particleCount: Math.round(baseCount * 0.5),
      angle: 60,
      spread: 58,
      origin: { x: 0.15, y: 0.65 },
      colors: palette,
      disableForReducedMotion: true,
    });
    safeConfettiFire({
      particleCount: Math.round(baseCount * 0.5),
      angle: 120,
      spread: 58,
      origin: { x: 0.85, y: 0.65 },
      colors: palette,
      disableForReducedMotion: true,
    });
    safeConfettiFire({
      particleCount: Math.round(baseCount * 0.75),
      spread: 80,
      origin: { x: 0.5, y: 0.55 },
      colors: palette,
      disableForReducedMotion: true,
    });
  } catch {
    // Safely ignore if canvas context is unavailable
  }
}

export interface SweetHarvestEffectInput {
  emojis: string[];
  origin?: { x: number; y: number };
  isBulk?: boolean;
}

const HARVEST_PASTEL_COLORS = [
  '#ff85a7',
  '#fda4af',
  '#fde047',
  '#6ee7b7',
  '#93c5fd',
  '#d8b4fe',
  '#fbcfe8',
];

function playSoftHarvestChime(isBulk: boolean): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = isBulk ? [783.99, 987.77, 1174.66, 1567.98] : [880, 1174.66, 1318.51];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.065 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.26);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Safely ignore audio restrictions
  }
}

/**
 * Fires a sweet, pastel emoji-confetti celebration when the user harvests crops
 * (localized sparkle burst for single plot or celebratory twin-fountain for bulk zone harvest).
 */
export function triggerSweetHarvestEffect({
  emojis,
  origin,
  isBulk = false,
}: SweetHarvestEffectInput): void {
  if (typeof window === 'undefined') return;

  playSoftHarvestChime(isBulk);

  const uniqueEmojis = Array.from(new Set([...emojis.slice(0, 3), '✨', '💖', '🍬', '⭐']));
  const emojiShapes = buildEmojiShapes(uniqueEmojis);
  const mixedShapes: confetti.Shape[] =
    emojiShapes.length > 0 ? ['circle', ...emojiShapes] : ['circle', 'square'];

  const fire = (opts: confetti.Options) => {
    safeConfettiFire({
      disableForReducedMotion: true,
      zIndex: 9999,
      colors: HARVEST_PASTEL_COLORS,
      ...opts,
    });
  };

  try {
    if (isBulk) {
      fire({
        particleCount: 44,
        angle: 65,
        spread: 66,
        startVelocity: 46,
        origin: { x: 0.14, y: 0.78 },
        shapes: mixedShapes,
        scalar: 1.25,
      });
      fire({
        particleCount: 44,
        angle: 115,
        spread: 66,
        startVelocity: 46,
        origin: { x: 0.86, y: 0.78 },
        shapes: mixedShapes,
        scalar: 1.25,
      });
      scheduleBurst(150, () => {
        fire({
          particleCount: 38,
          spread: 110,
          startVelocity: 34,
          gravity: 0.75,
          origin: { x: 0.5, y: 0.5 },
          shapes: emojiShapes.length > 0 ? emojiShapes : ['circle'],
          scalar: 1.45,
        });
      });
    } else {
      const spot = origin || { x: 0.5, y: 0.55 };
      fire({
        particleCount: 24,
        spread: 78,
        startVelocity: 30,
        gravity: 0.85,
        ticks: 130,
        origin: spot,
        shapes: mixedShapes,
        scalar: 1.2,
      });
      scheduleBurst(90, () => {
        fire({
          particleCount: 12,
          spread: 100,
          startVelocity: 22,
          gravity: 0.65,
          ticks: 110,
          origin: spot,
          shapes: emojiShapes.length > 0 ? emojiShapes : ['circle'],
          scalar: 1.38,
        });
      });
    }
  } catch {
    // Safely ignore if canvas context is unavailable
  }
}

/**
 * Lightweight single-shot pastel sprinkle tailored for Check-In taps.
 * Uses simple circle shapes & short ticks so rapid taps stay 60fps on mobile.
 */
export function triggerCheckInSweetPop(origin?: { x: number; y: number }): void {
  if (typeof window === 'undefined') return;
  try {
    const spot = origin || { x: 0.5, y: 0.55 };
    const candyShapes = buildEmojiShapes(['🍬', '🍭', '🎁', '🍓']);
    safeConfettiFire({
      particleCount: 26,
      spread: 95,
      startVelocity: 30,
      gravity: 0.7,
      ticks: 125,
      scalar: 1.05,
      origin: spot,
      colors: CANDY_FIREWORKS_COLORS,
      shapes: candyShapes.length > 0 ? ['circle', ...candyShapes] : ['circle'],
      disableForReducedMotion: true,
      zIndex: 9999,
    });
  } catch {
    // Safely ignore if canvas context is unavailable
  }
}

export const SPARKLE_MAGIC_EVENT = 'tbgm:sparkle-magic-burst';

export interface SparkleMagicBurstDetail {
  burstId: number;
  origin: { x: number; y: number };
  intensity: 'normal' | 'grand';
  effectId: SparkleEffectKind;
  label?: string;
}

let lastSparkleEffectId: SparkleEffectKind | null = null;

/**
 * Triggers the Phép Thuật Lấp Lánh burst, randomly selecting among 14 cute sweet effects.
 */
export function triggerSparkleMagicBurst(options?: {
  origin?: { x: number; y: number };
  intensity?: 'normal' | 'grand';
  label?: string;
  effectId?: SparkleEffectKind;
}): void {
  if (typeof window === 'undefined') return;

  const origin = options?.origin || { x: 0.5, y: 0.45 };
  const intensity = options?.intensity || 'normal';
  const preset = options?.effectId
    ? SPARKLE_EFFECTS_BY_ID[options.effectId]
    : pickRandomSparkleEffect(lastSparkleEffectId);
  lastSparkleEffectId = preset.id;
  burstCounter += 1;

  const resolvedLabel = options?.label
    ? `${preset.emoji} ${preset.name}`
    : `${preset.emoji} ${preset.name}`;

  try {
    const detail: SparkleMagicBurstDetail = {
      burstId: burstCounter,
      origin,
      intensity,
      effectId: preset.id,
      label: options?.label ? resolvedLabel : undefined,
    };
    window.dispatchEvent(new CustomEvent<SparkleMagicBurstDetail>(SPARKLE_MAGIC_EVENT, { detail }));
  } catch {
    // Safely ignore CustomEvent dispatch errors
  }

  const sparklePalette = preset.colors;
  const emojiShapes = buildEmojiShapes(preset.confettiEmojis);
  const shapes: confetti.Shape[] =
    emojiShapes.length > 0 ? ['circle', ...emojiShapes] : ['circle', 'square'];

  try {
    if (preset.motion === 'fall') {
      safeConfettiFire({
        particleCount: intensity === 'grand' ? 48 : 28,
        angle: 270,
        spread: 140,
        startVelocity: 16,
        gravity: 0.36,
        drift: (Math.random() - 0.5) * 0.9,
        ticks: 210,
        scalar: intensity === 'grand' ? 1.28 : 1.12,
        origin: { x: 0.5, y: 0.08 },
        colors: sparklePalette,
        shapes,
        disableForReducedMotion: true,
        zIndex: 9999,
      });
    } else if (preset.motion === 'meteor') {
      safeConfettiFire({
        particleCount: intensity === 'grand' ? 42 : 24,
        angle: 325,
        spread: 42,
        startVelocity: 46,
        gravity: 0.35,
        ticks: 160,
        scalar: 1.18,
        origin: { x: 0.12, y: 0.18 },
        colors: sparklePalette,
        shapes,
        disableForReducedMotion: true,
        zIndex: 9999,
      });
    } else {
      safeConfettiFire({
        particleCount: intensity === 'grand' ? 54 : 30,
        spread: intensity === 'grand' ? 120 : 90,
        startVelocity: intensity === 'grand' ? 36 : 26,
        gravity: preset.motion === 'bubble' || preset.motion === 'rise' ? 0.34 : 0.52,
        ticks: 170,
        scalar: intensity === 'grand' ? 1.25 : 1.08,
        origin,
        colors: sparklePalette,
        shapes,
        disableForReducedMotion: true,
        zIndex: 9999,
      });
    }

    if (intensity === 'grand') {
      scheduleBurst(160, () => {
        safeConfettiFire({
          particleCount: 24,
          angle: 60,
          spread: 58,
          startVelocity: 38,
          origin: { x: 0.16, y: 0.7 },
          colors: sparklePalette,
          shapes,
          disableForReducedMotion: true,
          zIndex: 9999,
        });
        safeConfettiFire({
          particleCount: 24,
          angle: 120,
          spread: 58,
          startVelocity: 38,
          origin: { x: 0.84, y: 0.7 },
          colors: sparklePalette,
          shapes,
          disableForReducedMotion: true,
          zIndex: 9999,
        });
      });
    }
  } catch {
    // Safely ignore canvas restriction errors
  }
}


