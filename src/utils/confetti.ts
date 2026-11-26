import confetti from 'canvas-confetti';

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

export interface SweetMissionCelebrationDetail {
  burstId: number;
  theme: SweetCelebrationTheme;
  praise: string;
  questTitle?: string;
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  rewardExp: number;
}

export const SWEET_CELEBRATION_EVENT = 'tbgm:daily-mission-celebration';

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
    void confetti({
      disableForReducedMotion: true,
      zIndex: 9999,
      ...opts,
    });
  };

  switch (theme.id) {
    case 'candy-fountain':
      fire({
        particleCount: 42,
        angle: 65,
        spread: 62,
        startVelocity: 48,
        origin: { x: 0.12, y: 0.78 },
        colors: palette,
        shapes: mixedShapes,
        scalar: 1.15,
      });
      fire({
        particleCount: 42,
        angle: 115,
        spread: 62,
        startVelocity: 48,
        origin: { x: 0.88, y: 0.78 },
        colors: palette,
        shapes: mixedShapes,
        scalar: 1.15,
      });
      scheduleBurst(180, () => {
        fire({
          particleCount: 36,
          spread: 95,
          startVelocity: 38,
          origin: { x: 0.5, y: 0.56 },
          colors: palette,
          shapes: emojiShapes.length > 0 ? emojiShapes : ['circle'],
          scalar: 1.45,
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
}

/**
 * Triggers a cute, sweet, continuously randomized celebration effect
 * (multi-wave pastel/emoji confetti + synchronized animated UI overlay event).
 */
export function triggerSweetMissionEffect(
  input: SweetMissionEffectInput
): SweetCelebrationTheme | null {
  if (typeof window === 'undefined') return null;

  const theme = pickNextSweetTheme();
  const praise = theme.praises[Math.floor(Math.random() * theme.praises.length)] || theme.praises[0];
  burstCounter += 1;

  try {
    fireThemedConfetti(theme, input.extraColors);
  } catch {
    // Safely ignore if canvas context is unavailable
  }

  try {
    const detail: SweetMissionCelebrationDetail = {
      burstId: burstCounter,
      theme,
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

export const SWEET_LEVEL_UP_EVENT = 'tbgm:level-up-celebration';

export interface SweetLevelUpCelebrationDetail {
  burstId: number;
  theme: SweetCelebrationTheme;
  praise: string;
  fromLevel: number;
  toLevel: number;
  unlockedLevels: number[];
  totalExp: number;
}

export interface SweetLevelUpEffectInput {
  fromLevel: number;
  toLevel: number;
  totalExp: number;
  extraColors?: string[];
}

const LEVEL_UP_SWEET_PRAISES = [
  'Chúc mừng lên cấp mới nha! Quà ngọt ngào đã mở khoá rồi nè~',
  'Đỉnh quá trời ơi! Cấp độ mới tinh lấp lánh kèm rương quà xinh xắn!',
  'Ting ting~ Lên level mới siêu dễ thương, nhận thưởng thôi nào!',
  'Ngọt lịm tim luôn! Một cột mốc cấp độ mới vừa rực sáng nè~',
  'Giỏi hết nấc! Tiệm bánh thả mưa kẹo sao chúc mừng cậu thăng cấp!',
  'Ôi lung linh quá đi! Phần thưởng cấp mới đã sẵn sàng để lưu kho rồi~',
];

let levelUpBurstCounter = 0;

/**
 * Triggers a cute, sweet, randomized celebration effect when the user levels up
 * in the 23,750-level system (multi-wave pastel confetti + LevelUpCelebration popup).
 */
export function triggerSweetLevelUpEffect(
  input: SweetLevelUpEffectInput
): SweetCelebrationTheme | null {
  if (typeof window === 'undefined') return null;
  if (input.toLevel <= input.fromLevel) return null;

  const theme = pickNextSweetTheme();
  const praise =
    LEVEL_UP_SWEET_PRAISES[Math.floor(Math.random() * LEVEL_UP_SWEET_PRAISES.length)] ||
    LEVEL_UP_SWEET_PRAISES[0];
  levelUpBurstCounter += 1;

  const unlockedLevels: number[] = [];
  for (let lvl = input.fromLevel + 1; lvl <= input.toLevel; lvl += 1) {
    unlockedLevels.push(lvl);
  }

  try {
    fireThemedConfetti(theme, input.extraColors);
  } catch {
    // Safely ignore if canvas context is unavailable
  }

  try {
    const detail: SweetLevelUpCelebrationDetail = {
      burstId: levelUpBurstCounter,
      theme,
      praise,
      fromLevel: input.fromLevel,
      toLevel: input.toLevel,
      unlockedLevels,
      totalExp: input.totalExp,
    };
    window.dispatchEvent(
      new CustomEvent<SweetLevelUpCelebrationDetail>(SWEET_LEVEL_UP_EVENT, { detail })
    );
  } catch {
    // Safely ignore if CustomEvent dispatch fails
  }

  return theme;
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
    void confetti({
      particleCount: Math.round(baseCount * 0.5),
      angle: 60,
      spread: 58,
      origin: { x: 0.15, y: 0.65 },
      colors: palette,
      disableForReducedMotion: true,
    });
    void confetti({
      particleCount: Math.round(baseCount * 0.5),
      angle: 120,
      spread: 58,
      origin: { x: 0.85, y: 0.65 },
      colors: palette,
      disableForReducedMotion: true,
    });
    void confetti({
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
    void confetti({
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
    void confetti({
      particleCount: 22,
      spread: 74,
      startVelocity: 28,
      gravity: 0.72,
      ticks: 105,
      scalar: 0.88,
      origin: origin || { x: 0.5, y: 0.55 },
      colors: ['#ff85a7', '#fbcfe8', '#fde047', '#a7f3d0', '#c4b5fd', '#fda4af'],
      shapes: ['circle'],
      disableForReducedMotion: true,
      zIndex: 9999,
    });
  } catch {
    // Safely ignore if canvas context is unavailable
  }
}

