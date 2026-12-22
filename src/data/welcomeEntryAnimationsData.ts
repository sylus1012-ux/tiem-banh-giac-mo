import { hexToHsl, hslToHex, normalizeHex } from '../utils/colorTheme';
import {
  WELCOME_GATE_2D_CATEGORIES,
  WELCOME_GATE_2D_SWEET_BACKGROUNDS,
  type WelcomeGate2dCategory,
} from './welcomeGate2dGalleryData';
import {
  WELCOME_GATE_GOTHIC_2D_CATEGORIES,
  WELCOME_GATE_GOTHIC_2D_BACKGROUNDS,
  type WelcomeGateGothic2dCategory,
} from './welcomeGateGothic2dGalleryData';

export type ConcreteEntryAnimationMode =
  | 'envelope'
  | 'spirit'
  | 'hourglass'
  | 'windchime'
  | 'musicbox'
  | 'seal';

export type WelcomeEntryAnimationMode = ConcreteEntryAnimationMode | 'random';

export interface WelcomeEntryModeOption {
  id: WelcomeEntryAnimationMode;
  label: string;
  shortLabel: string;
  subtitle: string;
  assetPath?: string;
  accentEmoji: string;
}

export const WELCOME_ENTRY_ASSETS = {
  envelope: '/assets/welcome/envelope_transparent.png?v=2',
  envelopeFlap: '/assets/welcome/envelope_flap_transparent.png?v=2',
  envelopePocket: '/assets/welcome/envelope_pocket_transparent.png?v=2',
  spirit: '/assets/welcome/spirit_transparent.png',
  hourglass: '/assets/welcome/hourglass_transparent.png?v=3',
  hourglassFrame: '/assets/welcome/hourglass_frame.png?v=1',
  hourglassGlassBack: '/assets/welcome/hourglass_glass_back.png?v=1',
  hourglassUpperSand: '/assets/welcome/hourglass_upper_sand.png?v=1',
  hourglassLowerSand: '/assets/welcome/hourglass_lower_sand.png?v=1',
  hourglassDrop: '/assets/welcome/hourglass_drop.png?v=1',
  windchime: '/assets/welcome/windchime_transparent.png',
  musicbox: '/assets/welcome/musicbox_transparent.png?v=1',
  musicboxCanopy: '/assets/welcome/musicbox_canopy.png?v=2',
  musicboxBase: '/assets/welcome/musicbox_base.png?v=2',
  musicboxCrank: '/assets/welcome/musicbox_crank.png?v=2',
  musicboxPendantA: '/assets/welcome/musicbox_pendant_a.png?v=2',
  musicboxPendantB: '/assets/welcome/musicbox_pendant_b.png?v=2',
  musicboxPendantC: '/assets/welcome/musicbox_pendant_c.png?v=2',
} as const;

export const HOURGLASS_CLIP_PATHS = {
  width: 334,
  height: 479,
  upperBulb:
    'M 114 70 L 105 74 L 97 78 L 91 82 L 86 86 L 81 90 L 78 94 L 75 98 L 73 102 L 72 106 L 71 110 L 70 114 L 70 118 L 70 122 L 70 126 L 71 130 L 71 134 L 72 138 L 73 142 L 75 146 L 76 150 L 78 154 L 80 158 L 82 162 L 84 166 L 87 170 L 90 174 L 93 178 L 96 182 L 100 186 L 104 190 L 108 194 L 112 198 L 117 202 L 122 206 L 127 210 L 132 214 L 138 218 L 148 222 L 152 226 L 160 230 L 162 234 L 164 238 L 164 242 L 164 244 L 170 244 L 170 242 L 170 238 L 171 234 L 173 230 L 175 226 L 178 222 L 183 218 L 187 214 L 192 210 L 196 206 L 201 202 L 204 198 L 210 194 L 214 190 L 219 186 L 223 182 L 226 178 L 230 174 L 233 170 L 236 166 L 241 162 L 242 158 L 246 154 L 248 150 L 248 146 L 250 142 L 252 138 L 252 134 L 253 130 L 254 126 L 253 122 L 253 118 L 250 114 L 249 110 L 247 106 L 245 102 L 241 98 L 237 94 L 232 90 L 226 86 L 217 82 L 207 78 L 197 74 L 123 70 Z',
  lowerBulb:
    'M 162 242 L 154 260 L 150 264 L 146 268 L 142 272 L 138 276 L 134 280 L 130 284 L 126 288 L 122 292 L 118 296 L 114 300 L 110 304 L 107 308 L 104 312 L 101 316 L 98 320 L 95 324 L 93 328 L 92 332 L 92 336 L 95 340 L 91 344 L 88 348 L 84 352 L 82 356 L 82 360 L 82 364 L 82 368 L 83 372 L 85 376 L 86 380 L 88 384 L 90 388 L 94 392 L 96 396 L 101 400 L 109 404 L 114 408 L 123 412 L 133 416 L 162 420 L 163 421 L 169 421 L 182 420 L 203 416 L 211 412 L 221 408 L 226 404 L 232 400 L 236 396 L 240 392 L 243 388 L 245 384 L 248 380 L 250 376 L 251 372 L 251 368 L 251 364 L 251 360 L 251 356 L 251 352 L 251 348 L 249 344 L 247 340 L 245 336 L 242 332 L 240 328 L 238 324 L 235 320 L 232 316 L 229 312 L 226 308 L 222 304 L 218 300 L 214 296 L 210 292 L 206 288 L 202 284 L 198 280 L 194 276 L 190 272 L 186 268 L 182 264 L 179 260 L 171 242 Z',
} as const;

export const WELCOME_ENTRY_MODES: WelcomeEntryModeOption[] = [
  {
    id: 'envelope',
    label: 'Phong Thư Tự Mở',
    shortLabel: 'Phong Thư',
    subtitle: 'Tự động mở thư kèm 165+ thông điệp ngọt ngào ngẫu nhiên',
    assetPath: WELCOME_ENTRY_ASSETS.envelope,
    accentEmoji: '💌',
  },
  {
    id: 'spirit',
    label: 'Linh Thú Ban Điều Ước',
    shortLabel: 'Linh Thú',
    subtitle: 'Linh thú ánh trăng ban lời chúc phúc & điều ước dịu dàng',
    assetPath: WELCOME_ENTRY_ASSETS.spirit,
    accentEmoji: '🌙',
  },
  {
    id: 'hourglass',
    label: 'Đồng Hồ Cát Ngân Hà',
    shortLabel: 'Đồng Hồ Cát',
    subtitle: 'Cát ngân hà chảy nhỏ giọt lung linh & đổi màu không giới hạn',
    assetPath: WELCOME_ENTRY_ASSETS.hourglass,
    accentEmoji: '⏳',
  },
  {
    id: 'windchime',
    label: 'Chuông Gió Đổi Màu',
    shortLabel: 'Chuông Gió',
    subtitle: 'Đung đưa đổi màu vô hạn kèm hiệu ứng ngọt ngào ngẫu nhiên',
    assetPath: WELCOME_ENTRY_ASSETS.windchime,
    accentEmoji: '🎐',
  },
  {
    id: 'musicbox',
    label: 'Hộp Nhạc Đu Quay',
    shortLabel: 'Hộp Nhạc',
    subtitle: 'Đu quay hộp nhạc sao băng ngân vang & đổi màu không giới hạn',
    assetPath: WELCOME_ENTRY_ASSETS.musicbox,
    accentEmoji: '🎠',
  },
  {
    id: 'seal',
    label: 'Con Dấu Kuromi',
    shortLabel: 'Con Dấu',
    subtitle: 'Con dấu 3D cổ điển của Tiệm Bánh Giấc Mơ',
    accentEmoji: '🔮',
  },
  {
    id: 'random',
    label: 'Ngẫu Nhiên Mỗi Lần Ghé',
    shortLabel: 'Ngẫu Nhiên',
    subtitle: 'Tự chọn ngẫu nhiên 1 trong 5 hoạt ảnh phép thuật mỗi lần vào',
    accentEmoji: '🎲',
  },
];

export const FIVE_NEW_MODES: ConcreteEntryAnimationMode[] = [
  'envelope',
  'spirit',
  'hourglass',
  'windchime',
  'musicbox',
];

export const FOUR_NEW_MODES: ConcreteEntryAnimationMode[] = FIVE_NEW_MODES;

export const LOCAL_ENTRY_ANIMATION_STORAGE_KEY = 'tbgm_entry_animation_pref_v1';
export const LOCAL_ENTRY_BG_STORAGE_KEY = 'tbgm_entry_bg_pref_v1';
export const LOCAL_ENTRY_BG_SCOPE_KEY = 'tbgm_entry_bg_scope_v1';
export const LOCAL_ENTRY_AUTO_BG_STORAGE_KEY = 'tbgm_entry_auto_bg_v1';
export const LOCAL_ENTRY_AUTO_WISH_STORAGE_KEY = 'tbgm_entry_auto_wish_v1';
export const LOCAL_ENTRY_SHOW_WISH_STORAGE_KEY = 'tbgm_entry_show_wish_v1';
export const LOCAL_MUSICBOX_AUTO_COLOR_KEY = 'tbgm_musicbox_auto_color_v1';
export const LOCAL_ENVELOPE_AUTO_COLOR_KEY = 'tbgm_envelope_auto_color_v1';
export const LOCAL_HOURGLASS_AUTO_COLOR_KEY = 'tbgm_hourglass_auto_color_v1';
export const LOCAL_WINDCHIME_AUTO_COLOR_KEY = 'tbgm_windchime_auto_color_v1';
export const AUTO_COLOR_CHANGED_EVENT = 'tbgm-entry-auto-color-changed';
export const LOCAL_ENVELOPE_AUTO_COLOR_SPEED_KEY = 'tbgm_envelope_auto_color_speed_v1';
export const LOCAL_HOURGLASS_AUTO_COLOR_SPEED_KEY = 'tbgm_hourglass_auto_color_speed_v1';
export const LOCAL_WINDCHIME_AUTO_COLOR_SPEED_KEY = 'tbgm_windchime_auto_color_speed_v1';
export const LOCAL_MUSICBOX_AUTO_COLOR_SPEED_KEY = 'tbgm_musicbox_auto_color_speed_v1';
export const AUTO_COLOR_SPEED_CHANGED_EVENT = 'tbgm-entry-auto-color-speed-changed';
export const DEFAULT_AUTO_COLOR_SPEED_SEC = 2.3;
export const MIN_AUTO_COLOR_SPEED_SEC = 0.6;
export const MAX_AUTO_COLOR_SPEED_SEC = 10.0;
export const LOCAL_ENTRY_SPIRIT_NAME_KEY = 'tbgm_entry_spirit_name_v1';
export const LOCAL_ENTRY_SPIRIT_MOTION_KEY = 'tbgm_entry_spirit_motion_v1';

export type AutoColorEntryMode = 'envelope' | 'hourglass' | 'windchime' | 'musicbox';

const AUTO_COLOR_STORAGE_KEY_BY_MODE: Record<AutoColorEntryMode, string> = {
  envelope: LOCAL_ENVELOPE_AUTO_COLOR_KEY,
  hourglass: LOCAL_HOURGLASS_AUTO_COLOR_KEY,
  windchime: LOCAL_WINDCHIME_AUTO_COLOR_KEY,
  musicbox: LOCAL_MUSICBOX_AUTO_COLOR_KEY,
};

const AUTO_COLOR_SPEED_KEY_BY_MODE: Record<AutoColorEntryMode, string> = {
  envelope: LOCAL_ENVELOPE_AUTO_COLOR_SPEED_KEY,
  hourglass: LOCAL_HOURGLASS_AUTO_COLOR_SPEED_KEY,
  windchime: LOCAL_WINDCHIME_AUTO_COLOR_SPEED_KEY,
  musicbox: LOCAL_MUSICBOX_AUTO_COLOR_SPEED_KEY,
};

export function clampAutoColorSpeedSec(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num) || num <= 0) return DEFAULT_AUTO_COLOR_SPEED_SEC;
  const clamped = Math.max(MIN_AUTO_COLOR_SPEED_SEC, Math.min(MAX_AUTO_COLOR_SPEED_SEC, num));
  return Math.round(clamped * 10) / 10;
}

export function getLocalAutoColorPref(mode: AutoColorEntryMode): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(AUTO_COLOR_STORAGE_KEY_BY_MODE[mode]) !== 'false';
  } catch {
    return true;
  }
}

export function setLocalAutoColorPref(mode: AutoColorEntryMode, enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTO_COLOR_STORAGE_KEY_BY_MODE[mode], String(enabled));
    window.dispatchEvent(new CustomEvent(AUTO_COLOR_CHANGED_EVENT));
    if (mode === 'musicbox') {
      window.dispatchEvent(new CustomEvent('tbgm-musicbox-auto-color-changed'));
    }
  } catch {
    // Ignore storage access errors
  }
}

export function getLocalAutoColorSpeedPref(mode: AutoColorEntryMode): number {
  if (typeof window === 'undefined') return DEFAULT_AUTO_COLOR_SPEED_SEC;
  try {
    const saved = window.localStorage.getItem(AUTO_COLOR_SPEED_KEY_BY_MODE[mode]);
    if (!saved) return DEFAULT_AUTO_COLOR_SPEED_SEC;
    return clampAutoColorSpeedSec(Number(saved));
  } catch {
    return DEFAULT_AUTO_COLOR_SPEED_SEC;
  }
}

export function setLocalAutoColorSpeedPref(mode: AutoColorEntryMode, speedSec: number): void {
  if (typeof window === 'undefined') return;
  const normalized = clampAutoColorSpeedSec(speedSec);
  try {
    window.localStorage.setItem(AUTO_COLOR_SPEED_KEY_BY_MODE[mode], String(normalized));
    window.dispatchEvent(new CustomEvent(AUTO_COLOR_SPEED_CHANGED_EVENT));
  } catch {
    // Ignore storage access errors
  }
}

export type SpiritMotionStyle = 'float' | 'bounce' | 'idle';
export const DEFAULT_ENTRY_SPIRIT_NAME = 'Melody';

export interface SpiritMotionOption {
  id: SpiritMotionStyle;
  label: string;
  vnLabel: string;
  emoji: string;
  animClass: string;
}

export const SPIRIT_MOTION_OPTIONS: readonly SpiritMotionOption[] = [
  {
    id: 'float',
    label: 'Float',
    vnLabel: 'Lơ lửng',
    emoji: '☁️',
    animClass: 'tbgm-float-gentle',
  },
  {
    id: 'bounce',
    label: 'Bounce',
    vnLabel: 'Nhún nhảy',
    emoji: '✨',
    animClass: 'tbgm-spirit-motion-bounce',
  },
  {
    id: 'idle',
    label: 'Idle',
    vnLabel: 'Thư giãn',
    emoji: '🌙',
    animClass: 'tbgm-spirit-motion-idle',
  },
];

export function isValidSpiritMotion(val: unknown): val is SpiritMotionStyle {
  return val === 'float' || val === 'bounce' || val === 'idle';
}

export function sanitizeSpiritName(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_ENTRY_SPIRIT_NAME;
  const trimmed = raw.trim().replace(/\s+/g, ' ').slice(0, 24);
  return trimmed || DEFAULT_ENTRY_SPIRIT_NAME;
}

export function getSpiritMotionAnimClass(motion?: SpiritMotionStyle | null): string {
  if (motion === 'bounce') return 'tbgm-spirit-motion-bounce';
  if (motion === 'idle') return 'tbgm-spirit-motion-idle';
  return 'tbgm-float-gentle';
}

export type WelcomeGateBgEffect =
  | 'none'
  | 'static2d'
  | 'butterfly'
  | 'stars'
  | 'fish'
  | 'meteors'
  | 'tech'
  | 'flame'
  | 'feathers'
  | 'petals';

export type WelcomeGateBgScope = 'sweet2d' | 'gothic2d' | 'animated' | 'all';

export interface WelcomeGateBackgroundItem {
  id: string;
  name: string;
  url: string;
  thumbUrl: string;
  effect?: WelcomeGateBgEffect;
  isStatic2d?: boolean;
  category?: string;
}

export {
  WELCOME_GATE_2D_CATEGORIES,
  WELCOME_GATE_2D_SWEET_BACKGROUNDS,
  type WelcomeGate2dCategory,
  WELCOME_GATE_GOTHIC_2D_CATEGORIES,
  WELCOME_GATE_GOTHIC_2D_BACKGROUNDS,
  type WelcomeGateGothic2dCategory,
};

export const WELCOME_GATE_BACKGROUNDS: readonly WelcomeGateBackgroundItem[] = [
  {
    id: 'gate-bg-starry-heart',
    name: 'Sao Trời Tim Hồng',
    url: '/assets/aistudio/2055b02b2ddf364a458e13b9186e687a_6abea3de.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-starry-heart.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-pearl-clouds',
    name: 'Mây Ngọc Trai Bướm',
    url: '/assets/aistudio/f8c41de97ff65b75ca3ae9ad7a99049d_abfeefc5.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-pearl-clouds.jpg',
    effect: 'butterfly',
  },
  {
    id: 'gate-bg-sky-sakura',
    name: 'Anh Đào Trời Xanh',
    url: '/assets/aistudio/97d9ebddf797b18136f2020fc4f0af34_bf398547.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-sky-sakura.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-pastel-rainbow',
    name: 'Cầu Vồng Nơ Hồng',
    url: '/assets/aistudio/8adc475802da9ef3b2eee73c1af57153_2f52b66d.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-pastel-rainbow.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-mint-waves',
    name: 'Sóng Bạc Hà Trái Tim',
    url: '/assets/aistudio/211ec1c6e9a0e6bb896e0590faf2c9ce_d7f476a0.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-mint-waves.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-hanging-stars',
    name: 'Mây Bồng Sao Treo',
    url: '/assets/aistudio/a17fb62ef4b4cb820e8d96d1608b9ef8_4e9fb789.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-hanging-stars.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-pink-swirl',
    name: 'Xoáy Kẹo Hồng Sao',
    url: '/assets/aistudio/e7233e2a77008aec21cb9b368b22ef29_8a9d5ae7.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-pink-swirl.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-music-notes',
    name: 'Khuông Nhạc Pastel',
    url: '/assets/aistudio/976a8de108867143a977af7ca7f3e85c_599f1ba1.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-music-notes.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-sakura-umbrella',
    name: 'Ô Giấy Rừng Đào',
    url: '/assets/aistudio/8b5fa3e2be46fb9b28a9a26880dc1e04_9d406702.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-sakura-umbrella.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-sakura-bloom',
    name: 'Vườn Hoa Anh Đào',
    url: '/assets/aistudio/7617c53364355ce78ae5a8442468b5f1_f528c81b.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-sakura-bloom.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-crimson-moon',
    name: 'Trăng Đỏ Cầu Anh Đào',
    url: '/assets/aistudio/7985f23ee808b8614a34b61b144aa1a4_d328c0b1.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-crimson-moon.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-watercolor-petals',
    name: 'Mưa Cánh Đào Nước',
    url: '/assets/aistudio/c930cb663deacf872e17732c6ebe9f7e_38e8c7df.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-watercolor-petals.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-stardust-wash',
    name: 'Ngân Hà Bột Màu',
    url: '/assets/aistudio/1a67013a01f82e51dea3012df065634d_128de93a.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-stardust-wash.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-sakura-bokeh',
    name: 'Ánh Sáng Đào Bokeh',
    url: '/assets/aistudio/08b3e30e0d4dfbe8ee7ddbcad07f030d_dfb58fb8.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-sakura-bokeh.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-pastel-stars',
    name: 'Ngôi Sao Kem Trắng',
    url: '/assets/aistudio/6c1a314d0b767d2e05b72fa89eb4d2b7_48b4ccbb.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-pastel-stars.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-parchment-sakura',
    name: 'Thư Họa Nhành Đào',
    url: '/assets/aistudio/66a41db840c091c058f7d74b788e887e_ad73d919.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-parchment-sakura.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-sakura-hills',
    name: 'Đồi Hoa Đào Hồng',
    url: '/assets/aistudio/7946a8401ff67f0c14cce28c38d0f864_af04eb75.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-sakura-hills.jpg',
    effect: 'petals',
  },
  // --- 17 ANIMATED BACKGROUNDS ---
  {
    id: 'gate-bg-blue-flame',
    name: 'Ngọn Lửa Xanh Khung Vàng',
    url: '/assets/aistudio/4dd771062a323a095ea2e6441361b31b_1196cd95.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-blue-flame.jpg',
    effect: 'flame',
  },
  {
    id: 'gate-bg-pink-wave-stars',
    name: 'Sóng Mây Hồng Ngôi Sao',
    url: '/assets/aistudio/4955caf0200213eed6ae00f86fa07bb3_13e4ee6f.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-pink-wave-stars.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-night-meteors',
    name: 'Trời Đêm Mây Sao Băng',
    url: '/assets/aistudio/966e688840900071be56f5184298c8da_7b2c9f1a.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-night-meteors.jpg',
    effect: 'meteors',
  },
  {
    id: 'gate-bg-moon-night-floral',
    name: 'Vầng Trăng Xanh Hoa Đêm',
    url: '/assets/aistudio/f664fece21b0ee01b4cb524d92b4db89_70ab1777.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-moon-night-floral.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-crystal-butterfly',
    name: 'Cánh Bướm Pha Lê Tím',
    url: '/assets/aistudio/0907c4e0b8ad50f44baf8428e2866113_a2b536bf.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-crystal-butterfly.jpg',
    effect: 'butterfly',
  },
  {
    id: 'gate-bg-ice-phoenix',
    name: 'Thánh Chim Băng Ánh Sáng',
    url: '/assets/aistudio/232792dd60e94ef49241ae8050b470c1_1c35873e.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-ice-phoenix.jpg',
    effect: 'feathers',
  },
  {
    id: 'gate-bg-wisteria-feathers',
    name: 'Đêm Tử Đằng Lông Vũ',
    url: '/assets/aistudio/9eb7b65f90394ac42e537b0a7861c74e_86f3cc88.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-wisteria-feathers.jpg',
    effect: 'feathers',
  },
  {
    id: 'gate-bg-violet-lightning',
    name: 'Hoa Tím Tia Sét Inazuma',
    url: '/assets/aistudio/6eaeb8a3c79826bf2e832134b1531166_74bc5e94.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-violet-lightning.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-neon-circuit',
    name: 'Mạch Điện Neon Hồng Xanh',
    url: '/assets/aistudio/7eccaef70be42e2ea7d5387585670726_bae15895.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-neon-circuit.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-inazuma-wave',
    name: 'Sóng Hoa Tím Inazuma',
    url: '/assets/aistudio/e5eadfdbce33d743302cf5f598e0627b_9286dcb5.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-inazuma-wave.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-aquarium-arch',
    name: 'Thủy Cung Cổng Ánh Sáng',
    url: '/assets/aistudio/1bf3b852e84c5be7ad046e2dbd27f034_82b34887.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-aquarium-arch.jpg',
    effect: 'fish',
  },
  {
    id: 'gate-bg-golden-meteors',
    name: 'Sao Băng Vàng Phố Cổ',
    url: '/assets/aistudio/06d65f507059fa5462fb6763f2dc5472_14aea8c5.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-golden-meteors.jpg',
    effect: 'meteors',
  },
  {
    id: 'gate-bg-cyber-galaxy',
    name: 'Dải Ngân Hà Công Nghệ Tím',
    url: '/assets/aistudio/9267b33b3a5b6deaa54b1d52b3cdf829_b2c49b69.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-cyber-galaxy.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-cyber-grid',
    name: 'Mạng Lưới Cyber Xanh Tím',
    url: '/assets/aistudio/c367396dbd880fe34ad9ca14b7e08115_f3eccef7.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-cyber-grid.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-cyber-moon',
    name: 'Trăng Xanh Công Nghệ Hoa Đêm',
    url: '/assets/welcome/bg_cyber_moon_clean.jpg?v=1',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-cyber-moon.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-cyber-stars',
    name: 'Hình Học Ánh Sao Tím Hồng',
    url: '/assets/aistudio/71b06aaf7e7af099ef72468b6d1f660a_2220c8b9.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-cyber-stars.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-crystal-sky-stars',
    name: 'Bầu Trời Ngôi Sao Pha Lê',
    url: '/assets/aistudio/a1f6c8cea4a2b7446d64686cfc0bfd12_189e5b23.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-crystal-sky-stars.jpg',
    effect: 'stars',
  },
  // --- 28 NEW FAST ANIMATED BACKGROUNDS ---
  {
    id: 'gate-bg-midnight-neon-sakura',
    name: 'Hoa Đào Neon Đêm Đen',
    url: '/assets/aistudio/5595837d179a1aefbaaf602ce673d70c_bd16a1d6.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-midnight-neon-sakura.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-pastel-meteor-streaks',
    name: 'Mưa Sao Băng Pastel',
    url: '/assets/aistudio/de9a08666f12c0ae3b2789d183d93011_0b86b1ec.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-pastel-meteor-streaks.jpg',
    effect: 'meteors',
  },
  {
    id: 'gate-bg-sky-clock-sakura',
    name: 'Đồng Hồ Mây Xanh Cánh Đào',
    url: '/assets/aistudio/248c9d03be4049d4dbe392eb9a80e36e_090072fd.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-sky-clock-sakura.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-angel-wings-clouds',
    name: 'Đôi Cánh Thiên Thần Mây Hồng',
    url: '/assets/aistudio/b06b7867d49b9f2d251323b3c05d0142_aa658fdd.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-angel-wings-clouds.jpg',
    effect: 'feathers',
  },
  {
    id: 'gate-bg-pink-glow-stars',
    name: 'Bầu Trời Ngôi Sao Hồng Rực',
    url: '/assets/aistudio/c79db6a687bf89e43530ea4b02dfbd67_e69b41d8.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-pink-glow-stars.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-mystic-zodiac-pyramid',
    name: 'Kim Tự Tháp Hoàng Đạo Phép Thuật',
    url: '/assets/aistudio/8e1c13c6c126d85700936861ea4cb109_f70b4382.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-mystic-zodiac-pyramid.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-amethyst-dreamcatcher',
    name: 'Vòng Phép Chòm Sao Thạch Anh',
    url: '/assets/aistudio/6c7d2e56601505590ccf94ea45b3f952__1__d8a865dd.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-amethyst-dreamcatcher.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-vivid-pink-sakura',
    name: 'Anh Đào Hồng Phấn Rực Rỡ',
    url: '/assets/aistudio/ac015a4301a58b9393cd9b72aa824a12_96fbe40a.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-vivid-pink-sakura.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-kimono-sakura-bloom',
    name: 'Hoa Đào Kimono Mùa Xuân',
    url: '/assets/aistudio/d5f354a30b0fa635c466013b1a7169c4_58a0f66c.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-kimono-sakura-bloom.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-emerald-pisces-seal',
    name: 'Ấn Ký Song Ngư Ngọc Bích',
    url: '/assets/aistudio/60daad7914cf32e852fe7c3f40e425e5_5220826f.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-emerald-pisces-seal.jpg',
    effect: 'fish',
  },
  {
    id: 'gate-bg-twilight-compass-star',
    name: 'La Bàn Ánh Sao Hoàng Hôn',
    url: '/assets/aistudio/3d09d6878b4c809d35d9ae4a1bd92c9e_c7c8825a.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-twilight-compass-star.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-indigo-star-charm',
    name: 'Bùa Sao Tam Giác Đêm Xanh',
    url: '/assets/aistudio/49216c8b12a32a99027e211f6c422170_7cf4c4b3.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-indigo-star-charm.jpg',
    effect: 'meteors',
  },
  {
    id: 'gate-bg-astral-nebula-compass',
    name: 'La Bàn Tinh Vân Tím Xanh',
    url: '/assets/aistudio/5330adc4db7c4365239a58aac61e2d98_b53c8143.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-astral-nebula-compass.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-crystal-violet-sakura',
    name: 'Hoa Đào Pha Lê Tím Lung Linh',
    url: '/assets/aistudio/3c4ab1d56fb2b31d9d05802236bbe38a_ea66087e.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-crystal-violet-sakura.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-dream-ferris-clouds',
    name: 'Vòng Quay Sao Mây Cầu Vồng',
    url: '/assets/aistudio/7c76c9c9fbbb2829cd567c5388edea09_920aa10b.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-dream-ferris-clouds.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-japanese-cloud-sakura',
    name: 'Mây Hoa Đào Cổ Điển Nhật Bản',
    url: '/assets/aistudio/e9212ad7f13ff299b58750f430580cbc_a33785c0.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-japanese-cloud-sakura.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-violet-cyber-prism',
    name: 'Lăng Kính Tinh Tú Tím Đậm',
    url: '/assets/aistudio/093d168663ee05603750c11c5eba6812_7430f598.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-violet-cyber-prism.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-crimson-moon-sigil',
    name: 'Ấn Ký Trăng Đỏ Chòm Sao',
    url: '/assets/aistudio/0e4133731774b70174d4581f7fd2c30f_00a5445b.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-crimson-moon-sigil.jpg',
    effect: 'meteors',
  },
  {
    id: 'gate-bg-celestial-astrolabe',
    name: 'Vòng Phép Thiên Văn Nhật Nguyệt',
    url: '/assets/aistudio/87a8b85c911ef5db785ed7d2483c1294_0d3b37c7.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-celestial-astrolabe.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-cosmic-whale-orbit',
    name: 'Cá Voi Ngân Hà Vòng Sao Thổ',
    url: '/assets/aistudio/97ff28a2a8ed8fee88bf1ed1f344058c_cad6a557.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-cosmic-whale-orbit.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-octagon-star-circle',
    name: 'Vòng Tròn Bát Quái Ánh Sao',
    url: '/assets/aistudio/4c6d62e5b2be4359e5fbe31cc5504726_1581f8a5.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-octagon-star-circle.jpg',
    effect: 'tech',
  },
  {
    id: 'gate-bg-royal-purple-gold-floral',
    name: 'Hoa Tím Khung Vàng Dạ Khúc',
    url: '/assets/aistudio/3ad32293799b3de1b0db57c9c184fdcd_7bf9625e.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-royal-purple-gold-floral.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-dreamy-crescent-clouds',
    name: 'Trăng Khuyết Mây Tím Ngọt Ngào',
    url: '/assets/aistudio/ed2fa8bd5ea8f3fc679f7a4a69fc3d43_a90c94f7.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-dreamy-crescent-clouds.jpg',
    effect: 'stars',
  },
  {
    id: 'gate-bg-black-cat-sakura-pond',
    name: 'Mèo Đen Dạo Hồ Hoa Anh Đào',
    url: '/assets/aistudio/bcc14acd7ffa287345cc90c72ad5cb7f_f3649156.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-black-cat-sakura-pond.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-periwinkle-galaxy-sketch',
    name: 'Vũ Trụ Phấn Xanh Hành Tinh',
    url: '/assets/aistudio/39d1add7f9830e639f5b4125facd13df_e44d6f8f.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-periwinkle-galaxy-sketch.jpg',
    effect: 'meteors',
  },
  {
    id: 'gate-bg-watercolor-coral-fish',
    name: 'Đại Dương San Hô Đàn Cá Nhỏ',
    url: '/assets/aistudio/8e028e2235623362964231fc312f1b35_faabccde.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-watercolor-coral-fish.jpg',
    effect: 'fish',
  },
  {
    id: 'gate-bg-imperial-crimson-lotus',
    name: 'Hoa Đỏ Vân Mây Hoàng Gia',
    url: '/assets/aistudio/60c536f080cd676ff68ead139a51355f_53a38b7d.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-imperial-crimson-lotus.jpg',
    effect: 'petals',
  },
  {
    id: 'gate-bg-pastel-sakura-clouds',
    name: 'Mây Hồng Cành Đào Bay Gió',
    url: '/assets/aistudio/5d36757425086614086a20107e502e34_54af702e.jpg',
    thumbUrl: '/assets/welcome/thumbs/gate-bg-pastel-sakura-clouds.jpg',
    effect: 'petals',
  },
];

export function findWelcomeGateBackground(id?: string | null): WelcomeGateBackgroundItem | null {
  if (!id || id === 'random') return null;
  return (
    WELCOME_GATE_BACKGROUNDS.find((bg) => bg.id === id) ||
    WELCOME_GATE_2D_SWEET_BACKGROUNDS.find((bg) => bg.id === id) ||
    WELCOME_GATE_GOTHIC_2D_BACKGROUNDS.find((bg) => bg.id === id) ||
    null
  );
}

export function pickRandomGateBackground(
  excludeId?: string,
  scope: WelcomeGateBgScope = 'all'
): WelcomeGateBackgroundItem {
  const pool: readonly WelcomeGateBackgroundItem[] =
    scope === 'sweet2d'
      ? WELCOME_GATE_2D_SWEET_BACKGROUNDS
      : scope === 'gothic2d'
        ? WELCOME_GATE_GOTHIC_2D_BACKGROUNDS
        : scope === 'animated'
          ? WELCOME_GATE_BACKGROUNDS
          : [
              ...WELCOME_GATE_BACKGROUNDS,
              ...WELCOME_GATE_2D_SWEET_BACKGROUNDS,
              ...WELCOME_GATE_GOTHIC_2D_BACKGROUNDS,
            ];
  if (pool.length <= 1) return pool[0];
  let idx = Math.floor(Math.random() * pool.length);
  if (excludeId && pool[idx].id === excludeId) {
    idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  return pool[idx];
}

export function isValidEntryAnimationMode(val: unknown): val is WelcomeEntryAnimationMode {
  return (
    val === 'envelope' ||
    val === 'spirit' ||
    val === 'hourglass' ||
    val === 'windchime' ||
    val === 'musicbox' ||
    val === 'seal' ||
    val === 'random'
  );
}

export function resolveConcreteEntryMode(
  mode?: WelcomeEntryAnimationMode | null
): ConcreteEntryAnimationMode {
  if (!mode || mode === 'random' || !isValidEntryAnimationMode(mode)) {
    return FIVE_NEW_MODES[Math.floor(Math.random() * FIVE_NEW_MODES.length)];
  }
  return mode;
}

export interface UnlimitedEntryPalette {
  hueDeg: number;
  hueShiftDeg: number;
  primaryHex: string;
  secondaryHex: string;
  tertiaryHex: string;
  deepTextHex: string;
  softBgHex: string;
  sandColors: [string, string, string, string, string];
}

// Base artwork hues so hue-rotate maps cleanly onto the desired target hue
const ARTWORK_BASE_HUE: Record<ConcreteEntryAnimationMode, number> = {
  envelope: 264, // rich violet-purple
  spirit: 224, // celestial sky-blue & lavender
  hourglass: 268, // cosmic purple-violet dripping galaxy hourglass
  windchime: 274, // pastel lavender & sakura
  musicbox: 256, // starry violet-indigo carousel music box
  seal: 256,
};

export function createUnlimitedPaletteFromHue(
  hueDeg: number,
  mode: ConcreteEntryAnimationMode,
  sat = 78,
  light = 56
): UnlimitedEntryPalette {
  const h = ((Math.round(hueDeg) % 360) + 360) % 360;
  const baseHue = ARTWORK_BASE_HUE[mode] ?? 264;
  const hueShiftDeg = ((h - baseHue + 540) % 360) - 180;
  const s = Math.max(48, Math.min(96, sat));
  const l = Math.max(42, Math.min(68, light));

  const primaryHex = hslToHex(h, s, l);
  const secondaryHex = hslToHex((h + 48) % 360, Math.min(95, s + 6), Math.min(72, l + 8));
  const tertiaryHex = hslToHex((h + 312) % 360, Math.min(95, s + 4), Math.min(74, l + 10));
  const deepTextHex = hslToHex(h, Math.min(90, s), 28);
  const softBgHex = hslToHex(h, Math.min(82, s), 96);

  const sandColors: [string, string, string, string, string] = [
    hslToHex(h, 88, 62),
    hslToHex((h + 52) % 360, 90, 64),
    hslToHex((h + 118) % 360, 86, 60),
    hslToHex((h + 196) % 360, 90, 63),
    hslToHex((h + 284) % 360, 88, 66),
  ];

  return {
    hueDeg: h,
    hueShiftDeg,
    primaryHex,
    secondaryHex,
    tertiaryHex,
    deepTextHex,
    softBgHex,
    sandColors,
  };
}

export function rollUnlimitedPalette(mode: ConcreteEntryAnimationMode): UnlimitedEntryPalette {
  const h = Math.floor(Math.random() * 360);
  const s = 68 + Math.floor(Math.random() * 26);
  const l = 50 + Math.floor(Math.random() * 15);
  return createUnlimitedPaletteFromHue(h, mode, s, l);
}

export function paletteFromHex(
  hex: string | undefined,
  mode: ConcreteEntryAnimationMode
): UnlimitedEntryPalette {
  const normalized = normalizeHex(hex || '');
  if (!normalized) return rollUnlimitedPalette(mode);
  const { h, s, l } = hexToHsl(normalized);
  return createUnlimitedPaletteFromHue(h, mode, Math.max(55, s), Math.max(45, Math.min(66, l)));
}

// -----------------------------------------------------------------------------
// 165 UNIQUE SWEET & ADORABLE RANDOM LETTER MESSAGES (150+ REQUIREMENT)
// -----------------------------------------------------------------------------
export const ENVELOPE_SWEET_MESSAGES: readonly string[] = [
  'Chào mừng bạn ghé tiệm! Hôm nay lò bánh vừa ra mẻ mây hồng thơm ngọt dành riêng cho bạn đó.',
  'Mong ngày hôm nay của bạn nhẹ tênh như lớp kem tươi tan mềm trên đầu lưỡi.',
  'Có một chiếc bánh nhỏ nướng bằng ánh sao và một chút thương nhớ đang đợi bạn bên trong tiệm.',
  'Nếu ngoài kia hơi ồn ào, cứ ghé vào đây ngồi một lát, nhâm nhi trà hoa và để lòng thật bình yên nhé.',
  'Bạn đã cố gắng rất nhiều rồi, thưởng cho bản thân một khoảnh khắc thật ngọt ngào hôm nay nha!',
  'Mỗi lần bạn mở cánh cửa tiệm bánh này, chuông gió trên mái hiên lại reo lên giai điệu hạnh phúc nhất.',
  'Gửi bạn một cái ôm ấm áp như chiếc bánh sừng bò vừa mới ra lò còn vương mùi bơ sữa.',
  'Chúc đôi mắt bạn luôn lấp lánh ánh cười và trái tim lúc nào cũng đầy ắp những điều dễ thương.',
  'Hôm nay bầu trời có thể nhiều mây, nhưng trong tiệm bánh nhỏ này nắng lúc nào cũng vàng ươm.',
  'Bật mí nhỏ nè: sự xuất hiện của bạn chính là nguyên liệu bí mật làm cả tiệm bánh ngọt thêm gấp đôi đó!',
  'Mong mọi mệt mỏi của bạn sẽ tan biến nhanh như viên đường bông chạm vào tách cacao nóng.',
  'Đừng quên mỉm cười thật tươi hôm nay nhé, vì nụ cười của bạn đáng yêu hơn tất thảy các loại kẹo ngọt.',
  'Gửi tặng bạn một lọ bụi sao lấp lánh để rắc lên mọi ước mơ đang ấp ủ trong tim.',
  'Hôm nay bạn xứng đáng nhận được thật nhiều lời khen, thật nhiều hoa thơm và một chiếc bánh thật xinh.',
  'Dù bước đi nhanh hay chậm, chỉ cần bạn luôn vui vẻ với nhịp điệu của riêng mình là tuyệt vời nhất rồi.',
  'Trong ngăn kéo bí mật của tiệm có cất sẵn một chút may mắn nhỏ, hôm nay gửi trọn cho bạn mang về nha!',
  'Mùi hương vani, dâu tây và một chút phép màu vừa hòa quyện để đón bước chân bạn ghé thăm.',
  'Hy vọng những điều tốt đẹp nhất sẽ bất ngờ gõ cửa tìm bạn giống như bức thư nhỏ xinh này vậy.',
  'Cảm ơn bạn vì đã luôn dịu dàng với thế giới, hôm nay để thế giới dịu dàng lại với bạn thật nhiều nhé.',
  'Một tách trà đào mát lạnh và hàng ngàn lời chúc ngọt ngào đang chờ sẵn trên bàn gỗ cạnh cửa sổ.',
  'Mỗi ngày trôi qua cùng bạn đều giống như một trang truyện cổ tích có kết thúc ngập tràn ánh sáng.',
  'Hãy tin rằng mọi hạt giống yêu thương bạn gieo xuống đều đang âm thầm nở hoa rực rỡ đó.',
  'Tiệm bánh nhỏ có thể không lớn, nhưng niềm vui khi được gặp bạn thì bao la như dải ngân hà.',
  'Chúc bạn gặp toàn những người tử tế, nghe toàn những câu chuyện vui và ăn toàn những món thật ngon.',
  'Đặt nhẹ những lo âu ngoài bậc thềm đi nào, bước vào đây chỉ có tiếng cười và hương bánh ngọt thôi!',
  'Bạn giống như mảnh trăng non sáng trong, chỉ cần xuất hiện thôi cũng đủ làm cả bầu trời dịu mắt.',
  'Gửi bạn một chiếc kẹo cầu vồng: mỗi màu sắc là một niềm vui nho nhỏ sẽ ghé thăm bạn trong tuần này.',
  'Hôm nay thời tiết thật đẹp để yêu thương bản thân thêm một chút và mơ những giấc mơ thật hồng.',
  'Nếu bạn đang chờ một tín hiệu để mỉm cười, thì lá thư thơm mùi hoa anh đào này chính là tín hiệu đó!',
  'Chúc trái tim nhỏ bé của bạn luôn ấm áp, an yên và được nâng niu như báu vật quý giá nhất.',
  'Có những ngày chẳng cần lý do gì to tát, chỉ cần một chiếc bánh macaron pastel là đủ thấy đời đáng yêu.',
  'Cánh bướm ánh trăng vừa ghé qua thì thầm rằng hôm nay bạn sẽ có một niềm vui bất ngờ siêu dễ thương.',
  'Nhớ uống đủ nước, nghỉ ngơi thật ngoan và đừng để chiếc bụng đói meo phải đợi lâu nhé!',
  'Thế giới này trở nên rực rỡ hơn rất nhiều chỉ vì có một người đáng yêu như bạn đang hiện diện.',
  'Gửi vào phong thư này ba muỗng bình an, hai giọt nắng mai và vô vàn tiếng cười giòn tan.',
  'Dù hôm qua có chút xíu gợn mây, hôm nay nhất định sẽ là một bầu trời trong veo đầy gió mát.',
  'Mọi điều ước thì thầm dưới ánh đèn tiệm bánh đều được các vì sao ghi chép lại cẩn thận lắm đó.',
  'Chúc bạn bước qua mọi thử thách nhẹ nhàng như chú mèo nhỏ nhảy qua thảm cỏ mềm.',
  'Hãy tự hào về từng bước nhỏ bé mà bạn đã đi qua, bởi mỗi bước đều tạo nên phiên bản rực rỡ hôm nay.',
  'Chiếc bánh kem dâu vừa được điểm thêm một quả anh đào đỏ mọng để chúc mừng ngày vui của bạn.',
  'Nắng sớm vừa ghé qua khung cửa sổ, gửi lời chào ấm áp nhất đến vị khách dễ thương nhất tiệm.',
  'Mong rằng bất cứ nơi nào bạn đặt chân đến đều nở rộ những đóa hoa dịu dàng và thơm ngát.',
  'Cứ mơ thật lớn và yêu thật sâu nhé, vì tiệm bánh giấc mơ sẽ luôn là bến đỗ bình yên ủng hộ bạn.',
  'Một chút ngọt của mật ong, một chút thơm của quế ấm — gói ghém cả mùa yêu thương gửi đến tay bạn.',
  'Hôm nay bạn trông rạng rỡ hơn cả ánh nến lung linh trên chiếc bánh sinh nhật lấp lánh nữa đó!',
  'Đừng vội vàng quá nhé, những điều đẹp đẽ nhất thường thích xuất hiện khi ta thong thả tận hưởng hiện tại.',
  'Gửi bạn một chiếc hộp nhạc nhỏ trong tim, hễ thấy hơi mệt là giai điệu vui tươi lại ngân vang.',
  'Chúc cho mọi cuộc gặp gỡ của bạn hôm nay đều mang lại cảm giác ấm áp như gặp lại cố nhân.',
  'Bạn chính là hương vị ngọt ngào nhất mà chẳng công thức làm bánh nào trên đời có thể sao chép được.',
  'Nghe nói ai mở trúng lá thư này sẽ được thần may mắn âm thầm dẫn lối suốt cả ngày dài đó nha!',
  'Hãy để những lời khen dịu dàng ôm lấy bạn hôm nay: bạn đã làm rất tốt và rất đáng được yêu thương.',
  'Một làn gió mát mang theo cánh hoa anh đào vừa bay ngang qua, gửi lời chúc an lành tới bạn.',
  'Chúc những ý tưởng sáng tạo trong đầu bạn nở bung rực rỡ như pháo hoa trên bầu trời đêm hè.',
  'Có một góc bàn cạnh cửa kính luôn dành riêng cho bạn mỗi khi muốn trốn thế giới một chút xíu.',
  'Đôi khi hạnh phúc chỉ giản đơn là mùi bánh nướng thơm lừng và cảm giác được ai đó nhớ đến.',
  'Mình đã gói thật kỹ một đám mây bông mềm mịn trong bức thư này để bạn gối đầu khi mỏi mệt.',
  'Chúc bạn luôn giữ được sự hồn nhiên trong trẻo và niềm háo hức với những điều kỳ diệu nhỏ bé.',
  'Nếu nỗi buồn là cơn mưa rào, thì lá thư này chính là chiếc ô cầu vồng che chắn cho bạn luôn khô ráo.',
  'Từng hạt đường lấp lánh trên mặt bánh đang thì thầm lời cảm ơn vì bạn đã ghé thăm hôm nay.',
  'Chúc bạn có một ngày thật trọn vẹn, từ sáng sớm dịu dàng cho tới tối muộn êm đềm giấc ngủ ngon.',
  'Bạn không cần phải hoàn hảo mới xứng đáng được yêu, chính sự chân thành của bạn đã là phép màu rồi.',
  'Gửi tặng bạn một chùm sao băng mini: chạm nhẹ vào trái tim và ước một điều khiến bạn bật cười nhé!',
  'Hôm nay hãy cho phép bản thân được chiều chuộng như một nhân vật chính bước ra từ thế giới cổ tích.',
  'Mỗi khoảnh khắc bạn mỉm cười là thêm một bông hoa nhỏ nở rộ trong khu vườn bí mật của tiệm bánh.',
  'Chúc chiếc ví luôn rủng rỉnh, tâm hồn luôn phơi phới và mọi kế hoạch đều suôn sẻ vượt mong đợi!',
  'Có những niềm vui nhỏ bé nhưng đủ sức sưởi ấm cả một mùa đông — mong hôm nay bạn gặp thật nhiều niềm vui như thế.',
  'Gửi bạn một muỗng kem matcha thơm dịu để cân bằng lại mọi bộn bề ngoài kia nhé.',
  'Ánh trăng đêm qua đã nhờ phong thư tím này chuyển lời: bạn luôn tỏa sáng theo cách thật riêng biệt.',
  'Hy vọng những dòng chữ bé xíu này có thể làm khóe môi bạn cong lên thành một nụ cười thật xinh.',
  'Chúc mọi điều bạn đang mong chờ sẽ sớm gõ cửa với phiên bản ngọt ngào hơn cả trong tưởng tượng.',
  'Tiệm bánh nhỏ vừa bật bản nhạc du dương nhất chỉ để chào đón khoảnh khắc bạn bước vào.',
  'Bạn là một ngôi sao nhỏ rất chăm chỉ, nhớ thỉnh thoảng tắt đèn nghỉ ngơi để nạp lại ánh sáng nha!',
  'Gửi đến bạn hương thơm của bánh tart trứng vàng ươm và lời chúc bình an tròn đầy từng phút giây.',
  'Dù đi đâu về đâu, hãy nhớ luôn có một thế giới pastel dịu ngọt chờ bạn quay về nghỉ chân.',
  'Mong rằng những điều khiến bạn bận lòng sẽ sớm hóa thành làn khói mỏng tan vào bầu trời xanh.',
  'Hôm nay có một phép màu nho nhỏ đang len lỏi gần bạn lắm rồi, mở lòng đón nhận nhé!',
  'Chúc đôi tay bạn luôn chạm vào những điều ấm áp và đôi chân luôn bước trên những con đường nở hoa.',
  'Một miếng bánh bông lan mềm mịn kèm theo một lời nhắn nhỏ: bạn tuyệt vời hơn bạn nghĩ rất nhiều!',
  'Gửi bạn chút nắng hồng của buổi sớm mai để cả ngày tràn đầy năng lượng tích cực và hứng khởi.',
  'Chúc cho mọi giấc mơ đêm nay của bạn đều có cánh, đưa bạn bay qua những cánh đồng oải hương thơm ngát.',
  'Cảm ơn bạn đã mang theo nguồn năng lượng ấm áp như nắng thu ghé thăm tiệm bánh giấc mơ.',
  'Nếu cuộc sống là một hộp sô-cô-la, chúc viên kẹo bạn chọn hôm nay mang nhân caramel ngọt lịm nhất!',
  'Đừng quên rằng sau mỗi cơn mưa nhỏ, bầu trời lại rửa sạch mọi bụi bặm để cầu vồng xuất hiện rực rỡ hơn.',
  'Tặng bạn một chiếc nơ lụa sắc tím mộng mơ buộc gọn tất cả may mắn vào bên cạnh bạn suốt tuần.',
  'Hôm nay hãy đi thật chậm, thở thật sâu và lắng nghe những thanh âm trong trẻo xung quanh mình nhé.',
  'Chúc trái tim bạn luôn mềm mại nhưng vững vàng, dịu dàng với người khác và bao dung với chính mình.',
  'Chiếc chuông đồng trên cửa tiệm rung lên leng keng — báo hiệu vị khách quý siêu dễ thương vừa đến!',
  'Gửi bạn một bầu trời đầy kẹo bông gòn, nơi mọi muộn phiền đều bị gió thổi bay mất tiêu.',
  'Mong rằng những câu chuyện bạn kể hôm nay sẽ ngập tràn tiếng cười và ánh mắt rạng rỡ.',
  'Bạn giống như giai điệu hộp nhạc cũ: càng lắng nghe kỹ lại càng thấy êm dịu và thương mến vô cùng.',
  'Chúc bạn luôn tìm thấy niềm vui trong những điều giản dị nhất — như một tách trà ấm hay ánh hoàng hôn tím.',
  'Lá thư này được đóng dấu bằng sáp phép màu, có tác dụng xua tan mọi mệt mỏi trong vòng ba giây!',
  'Hãy tin vào trái tim mình nhé, trực giác dịu dàng của bạn luôn biết dẫn lối tới nơi có ánh sáng.',
  'Một chiếc bánh cupcake phủ đầy cốm cầu vồng vừa ra lò, dành phần đầu tiên cho bạn thưởng thức nè!',
  'Chúc những người bạn thương yêu cũng luôn bình an, để nụ cười trên môi bạn lúc nào cũng trọn vẹn.',
  'Bầu trời đêm có triệu vì sao, nhưng chỉ cần một ánh nhìn ấm áp của bạn cũng đủ sáng rực cả gian phòng.',
  'Gửi tặng bạn một cánh hoa lưu ly xanh biếc mang ý nghĩa: những kỷ niệm đẹp sẽ mãi ở bên bạn.',
  'Hôm nay nếu có chút lười biếng cũng không sao đâu nha, ngay cả những đám mây cũng thích trôi thật chậm mà!',
  'Chúc mọi tin nhắn bạn nhận được hôm nay đều là tin vui khiến trái tim nhảy múa tưng bừng.',
  'Tiệm bánh giấc mơ đã cất sẵn cho bạn một góc trời bình yên không có áp lực hay vội vã.',
  'Mong rằng bạn sẽ luôn được bao bọc bởi những cái ôm chân thành và những lời nói ngọt tựa mật hoa.',
  'Một chút phép màu hồng phấn vừa rơi nhẹ lên vai bạn — đó là dấu hiệu của một ngày siêu thuận lợi!',
  'Chúc mọi dự định ấp ủ bấy lâu của bạn sớm đơm hoa kết trái ngọt lịm ngoài mong đợi.',
  'Cứ bước tiếp với nụ cười rạng rỡ nhé, vì phía trước còn rất nhiều khung cảnh đẹp đang chờ bạn khám phá.',
  'Gửi bạn một lọ thủy tinh đựng đầy tiếng sóng êm và gió biển mát lành để tâm hồn luôn thư thái.',
  'Bạn có biết không? Chỉ cần bạn vui thôi là cả tiệm bánh nhỏ này đã cảm thấy như đang mở hội rồi!',
  'Chúc từng giờ trôi qua hôm nay đều mượt mà như lớp kem mịn được phết tỉ mỉ trên bánh gato.',
  'Đôi khi một lời động viên nhỏ cũng có thể thắp sáng cả một ngày — cố lên nhé, bạn đang làm quá tuyệt!',
  'Gửi bạn một đoá tulip pastel mang lời chúc: mọi điều dịu dàng nhất sẽ luôn tìm thấy bạn.',
  'Mong rằng mỗi sáng thức dậy bạn đều có một lý do dễ thương để háo hức chào đón ngày mới.',
  'Nếu thấy hơi mỏi mắt, hãy nhìn ra xa một chút và tưởng tượng một cánh đồng hoa tím bát ngát nhé!',
  'Chúc bạn lúc nào cũng giữ được ngọn lửa nhỏ ấm áp trong tim, đủ sáng để sưởi ấm những ngày gió lạnh.',
  'Một viên kẹo bạc hà mát rượi và một chiếc bánh quy bơ hình ngôi sao đang chờ bạn khám phá bên trong.',
  'Hãy đối xử với bản thân thật dịu dàng như cách bạn vỗ về một chú mèo con đang cuộn tròn ngủ trưa.',
  'Chúc cho những điều không vui sớm lùi lại phía sau, nhường chỗ cho hàng loạt bất ngờ đáng yêu phía trước.',
  'Lá thư nhỏ này bay xuyên qua màn sương sớm chỉ để nói với bạn một câu: hôm nay bạn rất đáng yêu!',
  'Mong rằng từng bữa ăn của bạn đều ngon miệng, từng giấc ngủ đều sâu và từng giấc mơ đều dịu ngọt.',
  'Gửi bạn một bó hoa baby trắng muốt, chúc tâm trí bạn luôn nhẹ nhàng và tinh khôi như sương mai.',
  'Bạn chính là tác giả của những ngày rực rỡ nhất, cứ tô vẽ cuộc sống bằng những sắc màu bạn yêu thích nhất nha!',
  'Chúc con đường bạn chọn luôn rộng mở, ngập tràn ánh nắng dịu nhẹ và những người bạn đồng hành tuyệt vời.',
  'Hương bánh mì mới nướng quyện cùng gió chiều đang gửi đến bạn lời chào nồng hậu nhất.',
  'Dù hôm nay bận rộn đến đâu, cũng nhớ dành năm phút mỉm cười với chính mình trong gương nhé!',
  'Tặng bạn một chiếc vé hạng nhất tới Vương Quốc Giấc Mơ — nơi mọi câu chuyện đều có cái kết thật ngọt.',
  'Chúc cho những mong ước thầm kín nhất của bạn đều nhẹ nhàng trở thành hiện thực trong năm nay.',
  'Mỗi lần bạn ghé qua, tiệm bánh lại có thêm một kỷ niệm lung linh để cất vào chiếc hũ thủy tinh ký ức.',
  'Gửi bạn một cơn mưa sao băng toàn kẹo ngọt, rơi xuống đâu là niềm vui nảy mầm tới đó!',
  'Mong rằng trái tim bạn sẽ không bao giờ phải cô đơn, vì luôn có những điều ấm áp âm thầm dõi theo.',
  'Một chiếc bánh pudding mềm núng nính kèm lời chúc: mọi chuyện khó khăn sẽ hóa mềm mỏng và dễ dàng hết thôi!',
  'Chúc bạn gặp được thật nhiều điều trùng hợp đáng yêu khiến cả ngày trở nên kỳ diệu lạ thường.',
  'Ánh đèn vàng ấm áp trong tiệm đã bật sáng rồi, chào mừng bạn trở về ngôi nhà nhỏ của những giấc mơ.',
  'Gửi tặng bạn một chùm bóng bay sắc pastel để buộc mọi muộn phiền thả trôi lên tầng mây cao.',
  'Bạn mang trong mình một sức hút dịu dàng rất riêng, giống như mùi hoa nhài thoang thoảng trong đêm trăng.',
  'Chúc mọi nỗ lực âm thầm của bạn đều được đền đáp xứng đáng bằng những quả ngọt rực rỡ nhất.',
  'Hôm nay hãy nghe một bản nhạc bạn thật thích và ngân nga theo vài câu cho lòng thêm vui nhé!',
  'Trong chiếc phong thư phép thuật này có giấu một nụ cười dự phòng — lấy ra dùng bất cứ khi nào cần nha!',
  'Mong rằng niềm vui hôm nay của bạn sẽ kéo dài thật lâu, lan tỏa ngọt ngào sang tận ngày mai.',
  'Gửi bạn một miếng bánh tiramisu thơm lừng vị cà phê nhẹ, chúc tinh thần bạn luôn tỉnh táo và phấn chấn.',
  'Mọi bông hoa đều có mùa nở rộ riêng, và mùa rực rỡ nhất của bạn đang đến thật gần rồi đó!',
  'Chúc bạn có những cuộc trò chuyện thật vui vẻ, khiến thời gian trôi qua mà vẫn thấy tràn đầy năng lượng.',
  'Một làn khói thơm từ tách trà hoa cúc đang vẽ nên hình trái tim nhỏ để chúc bạn thật nhiều sức khỏe.',
  'Bạn là một phép màu biết đi, đừng bao giờ nghi ngờ giá trị tuyệt đẹp của chính mình nhé!',
  'Gửi đến bạn làn gió mát từ khu rừng thần tiên, mang theo hương cỏ non và sự bình yên tuyệt đối.',
  'Chúc cho trang nhật ký hôm nay của bạn chỉ toàn những dòng chữ vui tươi và kỷ niệm đáng nhớ.',
  'Chiếc bánh crepe ngàn lớp mềm mịn này là phần thưởng cho sự kiên nhẫn đáng ngưỡng mộ của bạn đó!',
  'Mong rằng dù bầu trời đổi mùa thế nào, lòng bạn vẫn luôn có một góc xuân ấm áp nở hoa.',
  'Gửi bạn một cái nháy mắt tinh nghịch từ Kuromi và cả tiệm bánh: vào chọn ngay chiếc bánh bạn mê nhất nào!',
  'Chúc mọi lo lắng nhỏ xíu đều tan biến như bọt xà phòng lấp lánh dưới ánh mặt trời.',
  'Sự tử tế và trái tim ấm áp của bạn chính là thứ trang sức lấp lánh nhất mà không gì sánh bằng.',
  'Một lá bùa bình an làm từ giấy gấp sao vừa được đặt gọn trong bức thư này dành riêng cho bạn.',
  'Chúc bạn hôm nay sẽ phát hiện ra ít nhất ba điều nhỏ bé khiến bạn cảm thấy cuộc đời thật đáng yêu.',
  'Tiệm bánh giấc mơ luôn mở cửa đón bạn với hương dâu tây chín mọng và những lời chúc dịu dàng nhất.',
  'Gửi bạn một mảnh hoàng hôn màu tím hồng mộng mơ để kết thúc mọi mệt nhoài thật êm ái.',
  'Chúc đôi vai bạn luôn nhẹ nhõm, bước chân luôn thanh thản và tâm hồn luôn ngập tràn tiếng hát.',
  'Bức thư này được viết bằng mực ánh sao, chỉ hiện rõ những điều hạnh phúc nhất khi chính tay bạn mở ra.',
  'Mong rằng từng khoảnh khắc sắp tới sẽ nâng niu bạn thật dịu dàng như cánh hoa rơi trên mặt hồ êm.',
  'Một chiếc bánh mochi mềm dẻo nhân kem lạnh gửi tới bạn lời chúc một ngày ngọt ngào không giới hạn!',
  'Chúc cho nụ cười của bạn luôn là điều đẹp đẽ nhất chiếu sáng cả một góc trời.',
  'Cứ thoải mái là chính mình nhé, vì phiên bản tự nhiên và vui vẻ nhất của bạn là điều tuyệt vời nhất.',
  'Gửi bạn một cơn gió nhỏ mang theo tiếng chuông gió ngân vang và hàng trăm lời chúc phúc lành.',
  'Hôm nay mọi vì sao đều xếp hàng ngay ngắn để cổ vũ cho những bước đi đầy tự tin của bạn đó!',
  'Mong rằng bạn sẽ luôn giữ được trái tim ấm nóng và đôi mắt biết tìm thấy vẻ đẹp ở khắp mọi nơi.',
  'Một muỗng mật hoa trăng và hai hạt lấp lánh — công thức đặc biệt để ngày hôm nay của bạn thật hoàn hảo.',
  'Chúc mọi cánh cửa bạn gõ hôm nay đều mở ra bằng sự chào đón nồng nhiệt và chân thành nhất.',
  'Cảm ơn bạn đã dành thời gian ghé thăm tiệm bánh nhỏ, chúc bạn mang về thật nhiều niềm vui lấp lánh!',
  'Và cuối cùng, nhớ nhé: hôm nay, ngày mai và rất nhiều ngày sau nữa, bạn luôn xứng đáng được hạnh phúc thật trọn vẹn!',
];

// -----------------------------------------------------------------------------
// 64 CELESTIAL SPIRIT PET RANDOM BLESSINGS & WISHES
// -----------------------------------------------------------------------------
export interface SpiritBlessingItem {
  title: string;
  blessing: string;
  auraTag: string;
}

export const SPIRIT_BLESSING_WISHES: readonly SpiritBlessingItem[] = [
  {
    title: 'Phước Lành Ánh Trăng Bạc',
    blessing: 'Linh thú ánh trăng vỗ nhẹ đôi cánh, ban tặng bạn một ngày trong trẻo, an yên và ngọt ngào không gợn lo âu.',
    auraTag: 'Bình An',
  },
  {
    title: 'Điều Ước Ngân Hà Rực Rỡ',
    blessing: 'Nguyện cho điều ước sâu thẳm nhất trong tim bạn sớm hóa thành ngôi sao sáng dẫn lối tới hiện thực.',
    auraTag: 'Ước Mơ',
  },
  {
    title: 'Chúc Phúc Cánh Hoa Lưu Ly',
    blessing: 'Mỗi bước chân bạn đi qua đều được bao bọc bởi sự dịu dàng, tử tế và những cuộc gặp gỡ đầy duyên lành.',
    auraTag: 'Duyên Lành',
  },
  {
    title: 'Hào Quang Kẹo Bông Ngọt Lành',
    blessing: 'Linh thú rắc xuống chút bụi phép ngọt thơm, biến mọi vướng bận hôm nay thành niềm vui nhẹ tênh.',
    auraTag: 'Ngọt Ngào',
  },
  {
    title: 'Lời Chúc Giấc Ngủ Êm Đềm',
    blessing: 'Chúc tâm trí bạn luôn tĩnh lặng như mặt hồ đêm trăng, đêm về mơ toàn những giấc mộng cổ tích đẹp đẽ.',
    auraTag: 'Thư Thái',
  },
  {
    title: 'Phép Màu Nụ Cười Rạng Rỡ',
    blessing: 'Ban tặng bạn nguồn năng lượng lấp lánh để khóe môi lúc nào cũng nở nụ cười tươi tắn nhất.',
    auraTag: 'Niềm Vui',
  },
  {
    title: 'Hộ Mệnh Sao Mai Dẫn Đường',
    blessing: 'Dù bạn chọn con đường nào sắp tới, ánh sáng của linh thú sẽ luôn soi rọi và bảo vệ bạn thật vững vàng.',
    auraTag: 'Che Chở',
  },
  {
    title: 'Điều Ước Tài Lộc Nở Hoa',
    blessing: 'Chúc mọi công sức bạn vun trồng đều kết trái ngọt, may mắn và sung túc nối đuôi nhau ghé thăm.',
    auraTag: 'May Mắn',
  },
  {
    title: 'Lời Chúc Trái Tim Ấm Áp',
    blessing: 'Nguyện cho trái tim bạn luôn được vỗ về bởi những yêu thương chân thành và chẳng bao giờ thấy lạnh lẽo.',
    auraTag: 'Yêu Thương',
  },
  {
    title: 'Bụi Phép Sáng Tạo Thăng Hoa',
    blessing: 'Linh thú chạm nhẹ vầng trăng khuyết trên trán, thổi bùng những ý tưởng diệu kỳ và cảm hứng bất tận cho bạn.',
    auraTag: 'Cảm Hứng',
  },
  {
    title: 'Chúc Phúc Sức Khỏe Dồi Dào',
    blessing: 'Gửi dòng suối ánh sáng xanh mát tiếp thêm sinh lực, chúc bạn luôn khỏe khoắn, tràn đầy sức sống mỗi ngày.',
    auraTag: 'Sức Khỏe',
  },
  {
    title: 'Điều Ước Mùa Xuân Bất Tận',
    blessing: 'Mong rằng khu vườn tâm hồn bạn lúc nào cũng rợp bóng hoa thơm và rộn ràng tiếng chim hót bình yên.',
    auraTag: 'Tươi Mới',
  },
  {
    title: 'Phước Lành Gió Nhẹ Mây Bay',
    blessing: 'Mọi áp lực sẽ lặng lẽ tan vào làn sương sớm, chỉ còn lại sự tự do và hứng khởi đồng hành bên bạn.',
    auraTag: 'Nhẹ Nhàng',
  },
  {
    title: 'Lời Chúc Tin Vui Bất Ngờ',
    blessing: 'Linh thú lắng nghe tiếng sao rơi và báo tin: sắp có một bất ngờ cực kỳ đáng yêu tìm tới bạn đó!',
    auraTag: 'Bất Ngờ',
  },
  {
    title: 'Hào Quang Tự Tin Tỏa Sáng',
    blessing: 'Bạn vốn đã là một báu vật rực rỡ; chúc bạn luôn tự tin sải cánh và tự hào về chính bản thân mình.',
    auraTag: 'Tỏa Sáng',
  },
  {
    title: 'Điều Ước Tình Thân Trọn Vẹn',
    blessing: 'Chúc những người bạn yêu quý nhất đều khỏe mạnh, bình an và luôn sát cánh sẻ chia mọi niềm vui cùng bạn.',
    auraTag: 'Sum Vầy',
  },
  {
    title: 'Phép Màu Tan Biến Muộn Phiền',
    blessing: 'Đôi cánh phát sáng nhẹ nhàng quét sạch mọi đám mây xám, trả lại cho bạn bầu trời xanh biếc trong lành.',
    auraTag: 'Chữa Lành',
  },
  {
    title: 'Lời Chúc Mật Hoa Đêm Trăng',
    blessing: 'Chúc từng khoảnh khắc nhỏ trong ngày của bạn đều đọng lại dư vị ngọt ngào tựa giọt mật hoa tinh khiết.',
    auraTag: 'Dịu Dàng',
  },
  {
    title: 'Chúc Phúc Hành Trình Hanh Thông',
    blessing: 'Mọi dự định bạn đặt tay vào hôm nay đều trôi chảy nhịp nhàng, gặp dữ hóa lành, gặp khó hóa dễ.',
    auraTag: 'Thuận Lợi',
  },
  {
    title: 'Điều Ước Trái Tim Hồn Nhiên',
    blessing: 'Nguyện cho bạn mãi giữ được ánh nhìn trong veo, luôn thấy thế giới này đầy ắp những điều kỳ diệu.',
    auraTag: 'Trong Trẻo',
  },
  {
    title: 'Hào Quang Ngọc Trai Bình Minh',
    blessing: 'Chúc mỗi sớm mai mở mắt bạn đều đón nhận cảm giác an lành, hào hứng và tràn đầy hy vọng mới.',
    auraTag: 'Hy Vọng',
  },
  {
    title: 'Lời Chúc Những Bữa Ăn Ngon',
    blessing: 'Linh thú chúc bạn hôm nay ăn gì cũng ngon miệng, uống gì cũng thơm mát và thưởng thức thật nhiều bánh ngọt!',
    auraTag: 'Vui Vẻ',
  },
  {
    title: 'Phước Lành Đóa Sen Ánh Sao',
    blessing: 'Giữa muôn vàn ồn ã, chúc bạn luôn giữ được sự điềm tĩnh thanh cao và một cõi lòng thật bình yên.',
    auraTag: 'An Tĩnh',
  },
  {
    title: 'Điều Ước Cuộc Gặp Gỡ Diệu Kỳ',
    blessing: 'Chúc bạn sớm gặp những người bạn đồng điệu tâm hồn, cùng nhau viết nên thật nhiều kỷ niệm lấp lánh.',
    auraTag: 'Kết Nối',
  },
  {
    title: 'Chúc Phúc Vầng Trăng Viên Mãn',
    blessing: 'Nguyện mọi mong cầu lành thiện của bạn đều tròn đầy như ánh trăng rằm sáng tỏ giữa trời đêm.',
    auraTag: 'Viên Mãn',
  },
  {
    title: 'Bụi Sao Đánh Thức Phép Màu',
    blessing: 'Hãy tin vào những điều kỳ diệu bé nhỏ — linh thú vừa gửi một phép màu xinh xắn đi trước đón đường bạn rồi!',
    auraTag: 'Kỳ Diệu',
  },
  {
    title: 'Lời Chúc Vững Vàng Dịu Êm',
    blessing: 'Chúc bạn đủ mềm mại để cảm nhận yêu thương, và đủ kiên cường để mỉm cười trước mọi cơn gió ngược.',
    auraTag: 'Kiên Định',
  },
  {
    title: 'Hào Quang Hoa Anh Đào Bay',
    blessing: 'Từng cánh hoa ánh sáng xoay tròn quanh bạn, mang theo niềm hạnh phúc dịu dàng suốt cả bốn mùa.',
    auraTag: 'Hạnh Phúc',
  },
  {
    title: 'Điều Ước Thời Gian Dịu Lại',
    blessing: 'Chúc bạn luôn có thật nhiều khoảng lặng quý giá để tận hưởng những sở thích khiến trái tim rung rinh.',
    auraTag: 'Thảnh Thơi',
  },
  {
    title: 'Phước Lành Chòm Sao May Mắn',
    blessing: 'Bảy ngôi sao sáng nhất trên bầu trời đêm nay đã đồng thanh chúc phúc cho mọi bước tiến của bạn.',
    auraTag: 'Cát Tường',
  },
  {
    title: 'Lời Chúc Nắng Ấm Sau Mưa',
    blessing: 'Nếu lòng còn chút gợn mây, cầu vồng rực rỡ nhất đang chuẩn bị vắt ngang bầu trời của bạn ngay thôi.',
    auraTag: 'Rạng Rỡ',
  },
  {
    title: 'Chúc Phúc Ngọt Lành Trọn Đêm',
    blessing: 'Linh thú gập nhẹ đôi cánh ôm lấy giấc mơ của bạn, canh giữ để đêm nay chỉ toàn ánh sao và bình yên.',
    auraTag: 'An Lành',
  },
];

// -----------------------------------------------------------------------------
// HOURGLASS MULTI-COLOR TIME WHISPERS
// -----------------------------------------------------------------------------
export const HOURGLASS_TIME_WHISPERS: readonly string[] = [
  'Từng hạt cát cầu vồng đang đong đầy những khoảnh khắc ngọt ngào nhất dành cho bạn.',
  'Thời gian trôi thật dịu dàng khi mỗi hạt cát rơi xuống đều hóa thành một niềm vui nhỏ.',
  'Đổi sắc cát phép thuật để mở ra một chương mới lấp lánh sắc màu của riêng bạn!',
  'Mỗi giọt thời gian trong tiệm bánh đều mang hương hoa anh đào và ánh sao rực rỡ.',
  'Lật nhẹ đồng hồ cát, mọi muộn phiền cũ ở lại phía sau và chỉ còn may mắn tuôn chảy.',
  'Cát phép không giới hạn sắc màu — giống như trí tưởng tượng rực rỡ trong trái tim bạn.',
  'Dừng lại một nhịp giữa dòng thời gian để cảm nhận thế giới này dịu dàng với bạn nhường nào.',
  'Hạt cát đầu tiên chúc bạn bình an, hạt cát tiếp theo chúc bạn cả ngày rạng rỡ nụ cười.',
  'Từng dòng cát ngũ sắc tuôn rơi đang dệt nên một buổi ghé tiệm thật diệu kỳ.',
  'Khi cát phép chuyển màu, một điều bất ngờ dễ thương cũng đang âm thầm đến gần bạn.',
  'Thời gian đẹp nhất là khoảnh khắc bạn được thư thả bên những nhân vật mình yêu quý.',
  'Mỗi sắc màu chảy qua eo thủy tinh là một lời chúc ngọt lành gửi trọn đến tay bạn.',
];

// -----------------------------------------------------------------------------
// WIND CHIME UNLIMITED COLOR + RANDOM SWEET EFFECTS
// -----------------------------------------------------------------------------
export type WindChimeEffectKind =
  | 'sakura'
  | 'hearts'
  | 'stardust'
  | 'music'
  | 'bubbles'
  | 'ribbons';

export interface WindChimeSweetEffect {
  kind: WindChimeEffectKind;
  name: string;
  symbols: [string, string, string];
  whisper: string;
}

export const WINDCHIME_SWEET_EFFECTS: readonly WindChimeSweetEffect[] = [
  {
    kind: 'sakura',
    name: 'Mưa Hoa Anh Đào',
    symbols: ['🌸', '✿', '❀'],
    whisper: 'Gió nhẹ lướt qua chuông thủy tinh, thả rơi cơn mưa hoa anh đào thơm ngọt.',
  },
  {
    kind: 'hearts',
    name: 'Tim Ngọt Phất Phơ',
    symbols: ['💖', '💗', '♡'],
    whisper: 'Từng nhịp chuông leng keng hóa thành hàng chục trái tim pastel bay bổng quanh bạn.',
  },
  {
    kind: 'stardust',
    name: 'Bụi Sao Lấp Lánh',
    symbols: ['✦', '✨', '⋆'],
    whisper: 'Chuông gió đổi sắc ngân vang, rắc đầy bụi sao lấp lánh chúc bạn một ngày tỏa sáng.',
  },
  {
    kind: 'music',
    name: 'Giai Điệu Kẹo Ngọt',
    symbols: ['♪', '♫', '♬'],
    whisper: 'Âm thanh trong veo ngân dài như hộp nhạc cổ tích chào đón bạn ghé tiệm mua bánh.',
  },
  {
    kind: 'bubbles',
    name: 'Bong Bóng Cầu Vồng',
    symbols: ['🫧', '✧', '○'],
    whisper: 'Bong bóng sắc màu phản chiếu ánh nắng, mang theo tiếng cười giòn tan bay khắp hiên nhà.',
  },
  {
    kind: 'ribbons',
    name: 'Dải Lụa Phép Màu',
    symbols: ['🎀', '🦋', '✧'],
    whisper: 'Cánh bướm và dải ruy-băng ánh sáng xoay tròn theo làn gió, gửi lời chúc thật dịu ngọt.',
  },
];

// -----------------------------------------------------------------------------
// CAROUSEL MUSIC BOX UNLIMITED COLOR + SWEET MELODY WHISPERS
// -----------------------------------------------------------------------------
export interface MusicBoxMelodyItem {
  title: string;
  whisper: string;
  notes: [string, string, string];
}

export const MUSICBOX_MELODY_WHISPERS: readonly MusicBoxMelodyItem[] = [
  {
    title: 'Vũ Điệu Sao Băng',
    whisper: 'Lên dây cót hộp nhạc đu quay, từng chùm sao nhỏ xoay tròn mang theo lời chúc siêu ngọt ngào!',
    notes: ['♪', '✦', '♫'],
  },
  {
    title: 'Khúc Hát Mây Hồng',
    whisper: 'Giai điệu pha lê ngân vang dịu êm, biến mọi muộn phiền hôm nay thành tiếng cười trong trẻo.',
    notes: ['♫', '♬', '⋆'],
  },
  {
    title: 'Đu Quay Ngân Hà',
    whisper: 'Vòng xoay ánh sáng đổi sắc vô hạn, chúc bạn một buổi ghé tiệm thật lấp lánh và bình yên.',
    notes: ['♬', '✧', '♪'],
  },
  {
    title: 'Hộp Nhạc Kẹo Bông',
    whisper: 'Mỗi nốt nhạc bay lên là một điều ước nhỏ dễ thương vừa được gửi tới bầu trời dành riêng cho bạn.',
    notes: ['♪', '♡', '♫'],
  },
  {
    title: 'Bản Waltz Ánh Trăng',
    whisper: 'Chú bé hamster trong đu quay đang vẫy tay chào bạn — chúc trái tim bạn luôn ấm áp ngọt lành!',
    notes: ['♫', '☾', '✦'],
  },
  {
    title: 'Dải Ngân Hà Pha Lê',
    whisper: 'Hộp nhạc đổi màu cầu vồng không giới hạn, mở ra cả một vương quốc bánh ngọt cổ tích đón bạn.',
    notes: ['✦', '♪', '♬'],
  },
  {
    title: 'Chuông Nhạc Bình Minh',
    whisper: 'Tiếng leng keng pha lê vang lên báo hiệu hôm nay sẽ có thật nhiều niềm vui bất ngờ tìm đến bạn!',
    notes: ['♬', '✨', '♪'],
  },
  {
    title: 'Khúc Ru Giấc Mơ Ngọt',
    whisper: 'Hãy thả lỏng vai và nghe từng nốt nhạc sao lấp lánh ôm ấp tâm hồn bạn thật dịu dàng nhé.',
    notes: ['♪', '♫', '✧'],
  },
  {
    title: 'Điệu Nhảy Bụi Sao',
    whisper: 'Vòng quay kỳ diệu không bao giờ dừng lại — chúc mọi ước mơ xinh xắn của bạn sớm nở hoa rực rỡ!',
    notes: ['⋆', '♫', '♬'],
  },
  {
    title: 'Mật Ngọt Đêm Sao',
    whisper: 'Từng chùm sao treo rung rinh theo nhịp nhạc, gửi trọn bình an và may mắn vào lòng bàn tay bạn.',
    notes: ['♪', '✿', '♫'],
  },
];

export function pickRandomItem<T>(arr: readonly T[], excludeIndex?: number): {
  item: T;
  index: number;
} {
  if (arr.length <= 1) return { item: arr[0], index: 0 };
  let idx = Math.floor(Math.random() * arr.length);
  if (typeof excludeIndex === 'number' && idx === excludeIndex) {
    idx = (idx + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length;
  }
  return { item: arr[idx], index: idx };
}

