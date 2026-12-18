import coinGrindHeroImg from '../assets/images/coin_grind_hero_2d_1797243054797.jpg';
import farmSpringImg from '../assets/images/garden_season_spring_1795661743827.jpg';
import fishingPondImg from '../assets/images/fishing_pond_2d_1797243051570.jpg';
import candyShopCounterImg from '../assets/images/candy_shop_counter_2d_1797243055257.jpg';
import miniCasinoImg from '../assets/images/mini_casino_2d_1797243055323.jpg';

export type CoinGrindZoneId = 'farm' | 'fishing' | 'candy' | 'casino';

export const COIN_GRIND_IMAGES = {
  hero: coinGrindHeroImg,
  farm: farmSpringImg,
  fishing: fishingPondImg,
  candy: candyShopCounterImg,
  casino: miniCasinoImg,
} as const;

export interface CoinGrindZoneMeta {
  id: CoinGrindZoneId;
  name: string;
  shortName: string;
  emoji: string;
  subtitle: string;
  description: string;
  image: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  deepLinkLocationId: string;
  deepLinkLabel: string;
}

export const COIN_GRIND_ZONES: CoinGrindZoneMeta[] = [
  {
    id: 'farm',
    name: 'Trang Trại Giấc Mơ',
    shortName: 'Trang Trại',
    emoji: '🌾',
    subtitle: 'Gieo hạt · Tưới nước · Thu hoạch nhanh',
    description: 'Trồng các loại nông sản ngọt ngào chu kỳ ngắn, tưới nước rút ngắn thời gian chín và thu hoạch nhận Dream, Candy, Star.',
    image: farmSpringImg,
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    accentText: 'text-emerald-800 dark:text-emerald-200',
    accentBorder: 'border-emerald-300 dark:border-emerald-700',
    deepLinkLocationId: 'trang-trai',
    deepLinkLabel: 'Mở Nông Trại 4 Khu (48 Giống)',
  },
  {
    id: 'fishing',
    name: 'Hồ Câu Cá Pha Lê',
    shortName: 'Hồ Câu Cá',
    emoji: '🎣',
    subtitle: 'Thả câu · Canh nhịp giật cần · Săn cá quý',
    description: 'Thả cần trên cầu gỗ hoàng hôn, bấm giật cần đúng vùng vàng trên thanh căng dây để săn cá Hiếm, Sử Thi và Huyền Thoại.',
    image: fishingPondImg,
    accentBg: 'bg-sky-50 dark:bg-sky-950/40',
    accentText: 'text-sky-800 dark:text-sky-200',
    accentBorder: 'border-sky-300 dark:border-sky-700',
    deepLinkLocationId: 'ho-cau-ca',
    deepLinkLabel: 'Mở Hồ Câu Cá 40 Địa Điểm',
  },
  {
    id: 'candy',
    name: 'Tiệm Kẹo Ngọt',
    shortName: 'Tiệm Kẹo Ngọt',
    emoji: '🍬',
    subtitle: 'Pha chế đơn kẹo · Ghép vị · Tích chuỗi x2',
    description: 'Nhận đơn đặt hàng từ khách ghé tiệm, chọn đúng 3 nguyên liệu kẹo pastel để giao đơn thật nhanh và kích hoạt Fever x2 xu.',
    image: candyShopCounterImg,
    accentBg: 'bg-rose-50 dark:bg-rose-950/40',
    accentText: 'text-rose-800 dark:text-rose-200',
    accentBorder: 'border-rose-300 dark:border-rose-700',
    deepLinkLocationId: 'minigame-lam-banh-ngot',
    deepLinkLabel: 'Mở Lò Bánh Ngọt Thần Kỳ',
  },
  {
    id: 'casino',
    name: 'Sòng Bạc Mini',
    shortName: 'Sòng Bạc Mini',
    emoji: '🎰',
    subtitle: 'Máy Xèng · Tài Xỉu Xúc Xắc · Mở Rương Kho Báu',
    description: 'Khu trò chơi xác suất dùng 100% xu ảo Tiệm Bánh Giấc Mơ với 3 bàn chơi nhanh: Máy Xèng 3 cuộn, Xúc Xắc Tài/Xỉu và Rương 3×3.',
    image: miniCasinoImg,
    accentBg: 'bg-amber-50 dark:bg-amber-950/40',
    accentText: 'text-amber-800 dark:text-amber-200',
    accentBorder: 'border-amber-300 dark:border-amber-700',
    deepLinkLocationId: 'song-bac',
    deepLinkLabel: 'Mở Trang Sòng Bạc Riêng',
  },
];

// ============================================================================
// 1. TRANG TRẠI CÀY XU
// ============================================================================
export interface FarmGrindCropDef {
  id: string;
  name: string;
  emoji: string;
  growSeconds: number;
  dreamReward: number;
  candyReward: number;
  starReward: number;
  expReward: number;
  unlockFarmLevel: number;
  tag: string;
}

export const FARM_GRIND_CROPS: FarmGrindCropDef[] = [
  {
    id: 'strawberry-crystal',
    name: 'Dâu Pha Lê',
    emoji: '🍓',
    growSeconds: 8,
    dreamReward: 75,
    candyReward: 32,
    starReward: 24,
    expReward: 65,
    unlockFarmLevel: 1,
    tag: 'Thu hoạch siêu nhanh · 8s',
  },
  {
    id: 'golden-wheat',
    name: 'Lúa Mì Mật Ong',
    emoji: '🌾',
    growSeconds: 12,
    dreamReward: 110,
    candyReward: 44,
    starReward: 35,
    expReward: 85,
    unlockFarmLevel: 1,
    tag: 'Ổn định · 12s',
  },
  {
    id: 'lavender-cloud',
    name: 'Oải Hương Mây',
    emoji: '🪻',
    growSeconds: 18,
    dreamReward: 155,
    candyReward: 60,
    starReward: 50,
    expReward: 110,
    unlockFarmLevel: 1,
    tag: 'Thơm dịu · 18s',
  },
  {
    id: 'milk-mushroom',
    name: 'Nấm Bơ Sữa',
    emoji: '🍄',
    growSeconds: 22,
    dreamReward: 195,
    candyReward: 76,
    starReward: 66,
    expReward: 140,
    unlockFarmLevel: 2,
    tag: 'Vườn Lv.2 · 22s',
  },
  {
    id: 'star-blueberry',
    name: 'Việt Quất Ánh Sao',
    emoji: '🫐',
    growSeconds: 26,
    dreamReward: 245,
    candyReward: 95,
    starReward: 92,
    expReward: 170,
    unlockFarmLevel: 3,
    tag: 'Vườn Lv.3 · 26s',
  },
  {
    id: 'rainbow-melon',
    name: 'Dưa Lưới Cầu Vồng',
    emoji: '🍈',
    growSeconds: 32,
    dreamReward: 320,
    candyReward: 130,
    starReward: 120,
    expReward: 220,
    unlockFarmLevel: 4,
    tag: 'Vườn Lv.4 · 32s',
  },
];

export const FARM_UPGRADE_COSTS: Record<number, number> = {
  1: 450,
  2: 1100,
  3: 2200,
  4: 3800,
};

// ============================================================================
// 2. HỒ CÂU CÁ CÀY XU
// ============================================================================
export type FishGrindRarity = 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';

export interface FishGrindSpeciesDef {
  id: string;
  name: string;
  emoji: string;
  rarity: FishGrindRarity;
  dreamReward: number;
  candyReward: number;
  starReward: number;
  expReward: number;
  weightKg: string;
}

export const FISH_GRIND_SPECIES: FishGrindSpeciesDef[] = [
  { id: 'fg-carp', name: 'Cá Chép Sữa Non', emoji: '🐟', rarity: 'Thường', dreamReward: 85, candyReward: 34, starReward: 26, expReward: 70, weightKg: '1.2 kg' },
  { id: 'fg-shrimp', name: 'Tôm Pha Lê Hồng', emoji: '🦐', rarity: 'Thường', dreamReward: 95, candyReward: 38, starReward: 30, expReward: 75, weightKg: '0.4 kg' },
  { id: 'fg-crab', name: 'Cua Bơ Tỏi Mini', emoji: '🦀', rarity: 'Thường', dreamReward: 110, candyReward: 42, starReward: 34, expReward: 80, weightKg: '0.9 kg' },
  { id: 'fg-puffer', name: 'Cá Nóc Bông Đường', emoji: '🐡', rarity: 'Hiếm', dreamReward: 165, candyReward: 68, starReward: 56, expReward: 120, weightKg: '1.8 kg' },
  { id: 'fg-clown', name: 'Cá Hề Kẹo Cam', emoji: '🐠', rarity: 'Hiếm', dreamReward: 185, candyReward: 74, starReward: 64, expReward: 135, weightKg: '0.7 kg' },
  { id: 'fg-squid', name: 'Mực Đèn Lồng Tím', emoji: '🦑', rarity: 'Hiếm', dreamReward: 205, candyReward: 80, starReward: 72, expReward: 150, weightKg: '2.4 kg' },
  { id: 'fg-dolphin', name: 'Cá Heo Sóng Bạc', emoji: '🐬', rarity: 'Sử Thi', dreamReward: 310, candyReward: 125, starReward: 115, expReward: 215, weightKg: '14.5 kg' },
  { id: 'fg-octopus', name: 'Bạch Tuộc Trân Châu', emoji: '🐙', rarity: 'Sử Thi', dreamReward: 340, candyReward: 140, starReward: 130, expReward: 240, weightKg: '6.8 kg' },
  { id: 'fg-seal', name: 'Hải Cẩu Băng Kem', emoji: '🦭', rarity: 'Huyền Thoại', dreamReward: 520, candyReward: 210, starReward: 195, expReward: 360, weightKg: '28.0 kg' },
  { id: 'fg-whale', name: 'Cá Voi Ngân Hà', emoji: '🐋', rarity: 'Huyền Thoại', dreamReward: 640, candyReward: 260, starReward: 240, expReward: 420, weightKg: '88.0 kg' },
];

export interface FishingRodDef {
  tier: number;
  name: string;
  emoji: string;
  upgradeCostDream: number;
  sweetSpotWidthPct: number;
  rareBonusPct: number;
  coinMultiplier: number;
}

export const FISHING_GRIND_RODS: FishingRodDef[] = [
  { tier: 1, name: 'Cần Tre Kẹo Ngọt', emoji: '🎋', upgradeCostDream: 0, sweetSpotWidthPct: 24, rareBonusPct: 0, coinMultiplier: 1.0 },
  { tier: 2, name: 'Cần Pha Lê Bạc', emoji: '🪄', upgradeCostDream: 550, sweetSpotWidthPct: 30, rareBonusPct: 12, coinMultiplier: 1.25 },
  { tier: 3, name: 'Cần Ánh Trăng Tím', emoji: '🌙', upgradeCostDream: 1400, sweetSpotWidthPct: 36, rareBonusPct: 24, coinMultiplier: 1.55 },
  { tier: 4, name: 'Cần Hoàng Kim Giấc Mơ', emoji: '👑', upgradeCostDream: 3000, sweetSpotWidthPct: 44, rareBonusPct: 38, coinMultiplier: 2.0 },
];

// ============================================================================
// 3. TIỆM KẸO NGỌT CÀY XU
// ============================================================================
export interface CandyIngredientDef {
  id: string;
  name: string;
  emoji: string;
  colorClass: string;
}

export const CANDY_GRIND_INGREDIENTS: CandyIngredientDef[] = [
  { id: 'cloud-sugar', name: 'Đường Mây', emoji: '☁️', colorClass: 'bg-sky-50 border-sky-300 text-sky-900 dark:bg-sky-950/50 dark:border-sky-700 dark:text-sky-100' },
  { id: 'wild-berry', name: 'Dâu Rừng', emoji: '🍓', colorClass: 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-950/50 dark:border-rose-700 dark:text-rose-100' },
  { id: 'matcha-leaf', name: 'Matcha Trà Xanh', emoji: '🍵', colorClass: 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-100' },
  { id: 'butter-milk', name: 'Bơ Sữa Tươi', emoji: '🥛', colorClass: 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/50 dark:border-amber-700 dark:text-amber-100' },
  { id: 'cocoa-choco', name: 'Socola Đậm', emoji: '🍫', colorClass: 'bg-orange-50 border-orange-300 text-orange-950 dark:bg-orange-950/50 dark:border-orange-700 dark:text-orange-100' },
  { id: 'star-blueberry', name: 'Việt Quất Sao', emoji: '🫐', colorClass: 'bg-violet-50 border-violet-300 text-violet-900 dark:bg-violet-950/50 dark:border-violet-700 dark:text-violet-100' },
];

export interface CandyRecipeDef {
  id: string;
  name: string;
  emoji: string;
  ingredients: [string, string, string];
  dreamReward: number;
  candyReward: number;
  starReward: number;
  expReward: number;
}

export const CANDY_GRIND_RECIPES: CandyRecipeDef[] = [
  {
    id: 'candy-cloud-pop',
    name: 'Kẹo Bông Đám Mây Dâu',
    emoji: '🍭',
    ingredients: ['cloud-sugar', 'wild-berry', 'butter-milk'],
    dreamReward: 135,
    candyReward: 85,
    starReward: 48,
    expReward: 110,
  },
  {
    id: 'candy-matcha-bear',
    name: 'Kẹo Dẻo Gấu Matcha Sữa',
    emoji: '🧸',
    ingredients: ['matcha-leaf', 'butter-milk', 'cloud-sugar'],
    dreamReward: 145,
    candyReward: 92,
    starReward: 52,
    expReward: 120,
  },
  {
    id: 'candy-berry-choco',
    name: 'Socola Dâu Rừng Giòn',
    emoji: '🍫',
    ingredients: ['cocoa-choco', 'wild-berry', 'butter-milk'],
    dreamReward: 155,
    candyReward: 98,
    starReward: 58,
    expReward: 130,
  },
  {
    id: 'candy-star-konpeito',
    name: 'Kẹo Konpeito Ánh Sao',
    emoji: '🍬',
    ingredients: ['cloud-sugar', 'star-blueberry', 'wild-berry'],
    dreamReward: 165,
    candyReward: 110,
    starReward: 72,
    expReward: 145,
  },
  {
    id: 'candy-galaxy-truffle',
    name: 'Truffle Việt Quất Socola',
    emoji: '🟣',
    ingredients: ['cocoa-choco', 'star-blueberry', 'butter-milk'],
    dreamReward: 175,
    candyReward: 118,
    starReward: 78,
    expReward: 155,
  },
  {
    id: 'candy-uji-parfait',
    name: 'Kẹo Kem Matcha Việt Quất',
    emoji: '🍡',
    ingredients: ['matcha-leaf', 'star-blueberry', 'cloud-sugar'],
    dreamReward: 185,
    candyReward: 124,
    starReward: 84,
    expReward: 165,
  },
];

export const CANDY_CUSTOMERS = [
  { name: 'Bé Thỏ Mochi', avatar: '🐰' },
  { name: 'Mèo Kem Dâu', avatar: '🐱' },
  { name: 'Cáo Đuôi Sao', avatar: '🦊' },
  { name: 'Gấu Trúc Trà Sữa', avatar: '🐼' },
  { name: 'Sóc Hạt Dẻ', avatar: '🐿️' },
  { name: 'Cún Bông Vanilla', avatar: '🐶' },
];

export const CANDY_SHOP_UPGRADE_COSTS: Record<number, number> = {
  1: 500,
  2: 1250,
  3: 2400,
  4: 4000,
};

// ============================================================================
// 4. SÒNG BẠC MINI CÀY XU
// ============================================================================
export const CASINO_SLOT_SYMBOLS = ['🍓', '🧁', '🍬', '🌟', '💎', '👑'] as const;

export const CASINO_BET_OPTIONS = [0, 20, 50, 100] as const;

// ============================================================================
// 5. HỆ THỐNG NHIỆM VỤ CÀY XU (4 KHU VỰC + CHU KỲ LẶP LẠI)
// ============================================================================
export interface CoinGrindMissionDef {
  id: string;
  zone: CoinGrindZoneId | 'all';
  title: string;
  description: string;
  emoji: string;
  baseTarget: number;
  targetStep: number;
  baseDreamReward: number;
  baseCandyReward: number;
  baseStarReward: number;
  baseExpReward: number;
}

export const COIN_GRIND_MISSIONS: CoinGrindMissionDef[] = [
  {
    id: 'farm-harvest',
    zone: 'farm',
    title: 'Thu Hoạch Vườn Mơ',
    description: 'Thu hoạch nông sản chín tại Trang Trại Giấc Mơ',
    emoji: '🌾',
    baseTarget: 3,
    targetStep: 3,
    baseDreamReward: 260,
    baseCandyReward: 110,
    baseStarReward: 95,
    baseExpReward: 180,
  },
  {
    id: 'farm-water',
    zone: 'farm',
    title: 'Tưới Nước Chăm Vườn',
    description: 'Tưới nước hoặc bón phân rút ngắn thời gian chín',
    emoji: '💧',
    baseTarget: 3,
    targetStep: 3,
    baseDreamReward: 220,
    baseCandyReward: 95,
    baseStarReward: 85,
    baseExpReward: 150,
  },
  {
    id: 'fish-catch',
    zone: 'fishing',
    title: 'Thợ Câu Hồ Pha Lê',
    description: 'Câu thành công cá ở Hồ Câu Cá Pha Lê',
    emoji: '🎣',
    baseTarget: 3,
    targetStep: 3,
    baseDreamReward: 280,
    baseCandyReward: 120,
    baseStarReward: 105,
    baseExpReward: 190,
  },
  {
    id: 'fish-perfect',
    zone: 'fishing',
    title: 'Giật Cần Chuẩn Tâm',
    description: 'Đạt cú giật cần Perfect hoặc câu cá Hiếm trở lên',
    emoji: '✨',
    baseTarget: 2,
    targetStep: 2,
    baseDreamReward: 340,
    baseCandyReward: 145,
    baseStarReward: 135,
    baseExpReward: 240,
  },
  {
    id: 'candy-serve',
    zone: 'candy',
    title: 'Đơn Hàng Tiệm Kẹo Ngọt',
    description: 'Pha chế đúng nguyên liệu và giao đơn cho khách',
    emoji: '🍬',
    baseTarget: 3,
    targetStep: 3,
    baseDreamReward: 290,
    baseCandyReward: 160,
    baseStarReward: 110,
    baseExpReward: 200,
  },
  {
    id: 'candy-combo',
    zone: 'candy',
    title: 'Chuỗi Phục Vụ Siêu Tốc',
    description: 'Đạt chuỗi đơn liên tiếp (Combo từ ×2 trở lên)',
    emoji: '🔥',
    baseTarget: 2,
    targetStep: 2,
    baseDreamReward: 360,
    baseCandyReward: 185,
    baseStarReward: 140,
    baseExpReward: 250,
  },
  {
    id: 'casino-play',
    zone: 'casino',
    title: 'Vận May Sòng Bạc Mini',
    description: 'Hoàn thành lượt chơi tại Máy Xèng, Tài Xỉu hoặc Mở Rương',
    emoji: '🎰',
    baseTarget: 3,
    targetStep: 3,
    baseDreamReward: 270,
    baseCandyReward: 115,
    baseStarReward: 120,
    baseExpReward: 185,
  },
  {
    id: 'all-zones-tour',
    zone: 'all',
    title: 'Vòng Tour 4 Khu Cày Xu',
    description: 'Tham gia hoạt động ở cả 4 khu vực trong hôm nay',
    emoji: '🏆',
    baseTarget: 4,
    targetStep: 0,
    baseDreamReward: 650,
    baseCandyReward: 280,
    baseStarReward: 260,
    baseExpReward: 420,
  },
];
