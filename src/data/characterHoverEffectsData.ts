import { notifyLocalModuleMutated } from '../utils/appSync';

export const CHAR_HOVER_FX_STORAGE_KEY = 'tbgm_char_hover_fx_mode_v1';

export type CharacterHoverFxMode =
  | 'unlimited-random'
  | 'character-signature'
  | 'holo-prism'
  | 'tilt-3d'
  | 'fairy-stardust'
  | 'aurora-halo'
  | 'velvet-spotlight'
  | 'off';

export type CharacterHoverChoreography =
  | 'holo-foil'
  | 'tilt-bloom'
  | 'fairy-rise'
  | 'aurora-ring'
  | 'starlight-float'
  | 'velvet-spotlight'
  | 'macaron-bounce'
  | 'petal-drift'
  | 'crystal-prism'
  | 'dream-ripple'
  | 'ribbon-shimmer'
  | 'cosmic-nebula';

export interface CharacterHoverModeOption {
  id: CharacterHoverFxMode;
  label: string;
  shortLabel: string;
  badgeEmoji: string;
  description: string;
}

export const CHARACTER_HOVER_MODE_OPTIONS: CharacterHoverModeOption[] = [
  {
    id: 'unlimited-random',
    label: 'Vô Hạn Ngẫu Nhiên (Mỗi Lần Di Chuột)',
    shortLabel: 'Vô hạn ∞',
    badgeEmoji: '✨',
    description: 'Tự phối vô hạn sắc độ 360° & 12 vũ đạo hoạt họa khác nhau mỗi khi di chuột qua từng nhân vật.',
  },
  {
    id: 'character-signature',
    label: 'Độc Bản Theo Nhân Vật',
    shortLabel: 'Độc bản',
    badgeEmoji: '🎨',
    description: 'Mỗi nhân vật sở hữu một hào quang, góc nghiêng & hạt phép thuật riêng biệt mãi mãi.',
  },
  {
    id: 'holo-prism',
    label: 'Thẻ Holo Kim Tuyến 7 Sắc',
    shortLabel: 'Holo',
    badgeEmoji: '🪩',
    description: 'Ánh kim phản chiếu chéo lấp lánh kết hợp viền cầu vồng óng ánh 60fps.',
  },
  {
    id: 'tilt-3d',
    label: '3D Parallax Nghiêng Theo Chuột',
    shortLabel: '3D Tilt',
    badgeEmoji: '🧊',
    description: 'Thẻ nhân vật nghiêng chiều sâu 3D mềm mại và rọi đèn theo từng chuyển động con trỏ.',
  },
  {
    id: 'fairy-stardust',
    label: 'Bụi Tiên & Sao Bay Phép Thuật',
    shortLabel: 'Bụi tiên',
    badgeEmoji: '🦋',
    description: 'Đàn đom đóm sao, cánh hoa và bụi phép thuật bay lên xung quanh thẻ khi chạm chuột.',
  },
  {
    id: 'aurora-halo',
    label: 'Hào Quang Aurora Đa Sắc',
    shortLabel: 'Aurora',
    badgeEmoji: '🌈',
    description: 'Vòng sáng cực quang xoay mượt ôm trọn khung nhân vật với bóng đổ dịu mắt.',
  },
  {
    id: 'velvet-spotlight',
    label: 'Ánh Sân Khấu Nhung Hồng',
    shortLabel: 'Spotlight',
    badgeEmoji: '🌟',
    description: 'Tâm sáng sân khấu rọi nổi bật gương mặt nhân vật cùng dải ruy-băng ánh kim.',
  },
  {
    id: 'off',
    label: 'Tắt Hoạt Họa Hover',
    shortLabel: 'Tắt',
    badgeEmoji: '○',
    description: 'Chỉ giữ nâng nhẹ tối giản khi di chuột.',
  },
];

export const CHARACTER_HOVER_CHOREOGRAPHIES: readonly CharacterHoverChoreography[] = [
  'holo-foil',
  'tilt-bloom',
  'fairy-rise',
  'aurora-ring',
  'starlight-float',
  'velvet-spotlight',
  'macaron-bounce',
  'petal-drift',
  'crystal-prism',
  'dream-ripple',
  'ribbon-shimmer',
  'cosmic-nebula',
] as const;

export const CHOREOGRAPHY_VI_LABELS: Record<CharacterHoverChoreography, string> = {
  'holo-foil': 'Phản Chiếu Holo',
  'tilt-bloom': 'Nở Hoa 3D',
  'fairy-rise': 'Bụi Tiên Bay',
  'aurora-ring': 'Vòng Sáng Aurora',
  'starlight-float': 'Sao Băng Lơ Lửng',
  'velvet-spotlight': 'Tâm Sáng Nhung',
  'macaron-bounce': 'Nhún Kem Ngọt',
  'petal-drift': 'Mưa Cánh Hoa',
  'crystal-prism': 'Lăng Kính Pha Lê',
  'dream-ripple': 'Sóng Giấc Mơ',
  'ribbon-shimmer': 'Ruy-Băng Lụa Sáng',
  'cosmic-nebula': 'Tinh Vân Sao Đêm',
};

const HOVER_GLYPH_POOL = [
  '✦',
  '✧',
  '⋆',
  '🫧',
  '🌸',
  '🎀',
  '💫',
  '🧁',
  '🍓',
  '💎',
  '🦋',
  '🌙',
  '⭐',
  '❄️',
  '🪄',
  '💖',
  '🌺',
  '🪷',
] as const;

export interface CharacterHoverInstance {
  choreography: CharacterHoverChoreography;
  choreographyLabel: string;
  hueA: number;
  hueB: number;
  hueC: number;
  sheenAngleDeg: number;
  liftPx: number;
  scale: number;
  rotDeg: number;
  durationMs: number;
  glyphA: string;
  glyphB: string;
  glyphC: string;
}

function fnv1aHash(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateHoverInstanceForCharacter(
  charId: string,
  mode: CharacterHoverFxMode,
  hoverSeq = 0
): CharacterHoverInstance {
  const seedInput =
    mode === 'unlimited-random'
      ? `${charId}:${hoverSeq}:${Math.floor(Math.random() * 0xffffffff)}`
      : `${charId}:${mode}`;
  const rng = mulberry32(fnv1aHash(seedInput));

  let choreography: CharacterHoverChoreography;
  if (mode === 'holo-prism') {
    choreography = rng() > 0.5 ? 'holo-foil' : 'crystal-prism';
  } else if (mode === 'tilt-3d') {
    choreography = rng() > 0.45 ? 'tilt-bloom' : 'macaron-bounce';
  } else if (mode === 'fairy-stardust') {
    const fairyPool: CharacterHoverChoreography[] = ['fairy-rise', 'petal-drift', 'starlight-float'];
    choreography = fairyPool[Math.floor(rng() * fairyPool.length)];
  } else if (mode === 'aurora-halo') {
    choreography = rng() > 0.5 ? 'aurora-ring' : 'dream-ripple';
  } else if (mode === 'velvet-spotlight') {
    choreography = rng() > 0.5 ? 'velvet-spotlight' : 'ribbon-shimmer';
  } else {
    choreography =
      CHARACTER_HOVER_CHOREOGRAPHIES[Math.floor(rng() * CHARACTER_HOVER_CHOREOGRAPHIES.length)];
  }

  const hueA = Math.floor(rng() * 360);
  const hueB = (hueA + 42 + Math.floor(rng() * 110)) % 360;
  const hueC = (hueB + 55 + Math.floor(rng() * 100)) % 360;
  const sheenAngleDeg = Math.round(18 + rng() * 144);
  const liftPx = Number((4.5 + rng() * 4.5).toFixed(1));
  const scale = Number((1.012 + rng() * 0.016).toFixed(3));
  const rotDeg = Number(((rng() - 0.5) * 2.2).toFixed(2));
  const durationMs = Math.round(1850 + rng() * 1450);
  const glyphA = HOVER_GLYPH_POOL[Math.floor(rng() * HOVER_GLYPH_POOL.length)];
  const glyphB = HOVER_GLYPH_POOL[Math.floor(rng() * HOVER_GLYPH_POOL.length)];
  const glyphC = HOVER_GLYPH_POOL[Math.floor(rng() * HOVER_GLYPH_POOL.length)];

  return {
    choreography,
    choreographyLabel: CHOREOGRAPHY_VI_LABELS[choreography],
    hueA,
    hueB,
    hueC,
    sheenAngleDeg,
    liftPx,
    scale,
    rotDeg,
    durationMs,
    glyphA,
    glyphB,
    glyphC,
  };
}

const VALID_MODES = new Set<CharacterHoverFxMode>(
  CHARACTER_HOVER_MODE_OPTIONS.map((o) => o.id)
);

export function readCharacterHoverFxMode(): CharacterHoverFxMode {
  if (typeof window === 'undefined') return 'unlimited-random';
  try {
    const raw = (window.localStorage.getItem(CHAR_HOVER_FX_STORAGE_KEY) || '').trim();
    if (!raw) return 'unlimited-random';
    const parsed = raw.startsWith('"') ? (JSON.parse(raw) as string) : raw;
    if (VALID_MODES.has(parsed as CharacterHoverFxMode)) {
      return parsed as CharacterHoverFxMode;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'unlimited-random';
}

export function writeCharacterHoverFxMode(mode: CharacterHoverFxMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CHAR_HOVER_FX_STORAGE_KEY, mode);
    notifyLocalModuleMutated(CHAR_HOVER_FX_STORAGE_KEY);
  } catch {
    // Ignore storage write errors
  }
}
