export type TitleBannerFrameCategory = 'default' | 'menhera' | 'cyber';

export interface TitleBannerTextBox {
  topPct: number;
  rightPct: number;
  bottomPct: number;
  leftPct: number;
}

export interface TitleBannerFrameOption {
  id: string;
  name: string;
  category: TitleBannerFrameCategory;
  imageUrl?: string;
  defaultTextColor: string;
  textBox?: TitleBannerTextBox;
  previewTint?: string;
}

export const DEFAULT_TITLE_BANNER_FRAME_ID = 'default';

export const TITLE_BANNER_FRAMES: TitleBannerFrameOption[] = [
  {
    id: 'default',
    name: 'Mặc Định Pastel Mơ Mộng',
    category: 'default',
    defaultTextColor: '#432371',
    previewTint: 'linear-gradient(135deg, #ffffff 0%, #f5ecff 100%)',
  },
  // Pastel Menhera Ribbon & Pulse Collection (Image 4)
  {
    id: 'menhera-bow-dark',
    name: 'Nơ Hồng Viền Than',
    category: 'menhera',
    imageUrl: '/assets/banner-frames/menhera-bow-dark.png',
    defaultTextColor: '#fff5fb',
    textBox: { topPct: 24, rightPct: 8, bottomPct: 16, leftPct: 24 },
  },
  {
    id: 'menhera-pulse-pink',
    name: 'Nhịp Tim Sô-cô-la Hồng',
    category: 'menhera',
    imageUrl: '/assets/banner-frames/menhera-pulse-pink.png',
    defaultTextColor: '#3b1534',
    textBox: { topPct: 22, rightPct: 7, bottomPct: 18, leftPct: 23 },
  },
  {
    id: 'menhera-bow-member',
    name: 'Nơ Ruy-băng Đêm',
    category: 'menhera',
    imageUrl: '/assets/banner-frames/menhera-bow-member.png',
    defaultTextColor: '#ffffff',
    textBox: { topPct: 24, rightPct: 8, bottomPct: 16, leftPct: 24 },
  },
  {
    id: 'menhera-pulse-white',
    name: 'Nhịp Tim Dâu Sữa',
    category: 'menhera',
    imageUrl: '/assets/banner-frames/menhera-pulse-white.png',
    defaultTextColor: '#3b1534',
    textBox: { topPct: 22, rightPct: 7, bottomPct: 18, leftPct: 23 },
  },
  {
    id: 'menhera-chain-bandage',
    name: 'Dây Xích & Băng Cá Nhân',
    category: 'menhera',
    imageUrl: '/assets/banner-frames/menhera-chain-bandage.png',
    defaultTextColor: '#2d1230',
    textBox: { topPct: 22, rightPct: 22, bottomPct: 26, leftPct: 23 },
  },
  // Cyber Neon Sticker Collection (Image 3)
  {
    id: 'cyber-cat-cyan',
    name: 'Mèo Neon Hồng Ngọc',
    category: 'cyber',
    imageUrl: '/assets/banner-frames/cyber-cat-cyan.png',
    defaultTextColor: '#ffffff',
    textBox: { topPct: 38, rightPct: 14, bottomPct: 26, leftPct: 28 },
  },
  {
    id: 'cyber-cat-pink',
    name: 'Mèo Cyber Xanh Bạc Hà',
    category: 'cyber',
    imageUrl: '/assets/banner-frames/cyber-cat-pink.png',
    defaultTextColor: '#ffffff',
    textBox: { topPct: 38, rightPct: 14, bottomPct: 26, leftPct: 28 },
  },
  {
    id: 'cyber-bolt-yellow',
    name: 'Tia Chớp Vàng Chanh',
    category: 'cyber',
    imageUrl: '/assets/banner-frames/cyber-bolt-yellow.png',
    defaultTextColor: '#2d1b00',
    textBox: { topPct: 27, rightPct: 24, bottomPct: 35, leftPct: 20 },
  },
  {
    id: 'cyber-vip-neon',
    name: 'VIP Neon Hồng Rực',
    category: 'cyber',
    imageUrl: '/assets/banner-frames/cyber-vip-neon.png',
    defaultTextColor: '#ffffff',
    textBox: { topPct: 36, rightPct: 22, bottomPct: 28, leftPct: 18 },
  },
  {
    id: 'cyber-sub-dark',
    name: 'Sticker Đen Cá Tính',
    category: 'cyber',
    imageUrl: '/assets/banner-frames/cyber-sub-dark.png',
    defaultTextColor: '#fff5fb',
    textBox: { topPct: 40, rightPct: 18, bottomPct: 24, leftPct: 22 },
  },
  {
    id: 'cyber-jagged-noir',
    name: 'Ruy-băng Đêm Hầm Hố',
    category: 'cyber',
    imageUrl: '/assets/banner-frames/cyber-jagged-noir.png',
    defaultTextColor: '#ffffff',
    textBox: { topPct: 27, rightPct: 24, bottomPct: 35, leftPct: 20 },
  },
  {
    id: 'cyber-cat-mono',
    name: 'Mèo Đen Trắng Tối Giản',
    category: 'cyber',
    imageUrl: '/assets/banner-frames/cyber-cat-mono.png',
    defaultTextColor: '#1e1b2e',
    textBox: { topPct: 38, rightPct: 14, bottomPct: 24, leftPct: 24 },
  },
  {
    id: 'cyber-jagged-pink',
    name: 'Ruy-băng Hồng Kẹo Ngọt',
    category: 'cyber',
    imageUrl: '/assets/banner-frames/cyber-jagged-pink.png',
    defaultTextColor: '#2c0c24',
    textBox: { topPct: 27, rightPct: 24, bottomPct: 35, leftPct: 20 },
  },
];

export function getTitleBannerFrameById(id?: string): TitleBannerFrameOption {
  return TITLE_BANNER_FRAMES.find((f) => f.id === id) || TITLE_BANNER_FRAMES[0];
}
