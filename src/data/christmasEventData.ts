import type { InventoryItem } from '../types';

// Chuỗi sự kiện Giáng Sinh giới hạn đến hết 23:59:59 ngày 25/12/2026 (giờ địa phương)
export const CHRISTMAS_EVENT_END_TS = new Date(2026, 11, 25, 23, 59, 59, 999).getTime();

export interface ChristmasCountdownSnapshot {
  isActive: boolean;
  isExpired: boolean;
  totalMsLeft: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label: string;
}

export function isChristmasEventActive(nowMs = Date.now()): boolean {
  return nowMs <= CHRISTMAS_EVENT_END_TS;
}

export function getChristmasCountdown(nowMs = Date.now()): ChristmasCountdownSnapshot {
  const diff = Math.max(0, CHRISTMAS_EVENT_END_TS - nowMs);
  const isExpired = nowMs > CHRISTMAS_EVENT_END_TS;
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const label = isExpired
    ? 'Sự kiện đã khép lại sau 25/12/2026'
    : `Còn ${days} ngày ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return {
    isActive: !isExpired,
    isExpired,
    totalMsLeft: diff,
    days,
    hours,
    minutes,
    seconds,
    label,
  };
}

export interface ChristmasEventStage {
  id: string;
  stageNumber: number;
  title: string;
  emoji: string;
  requiredPoints: number;
  description: string;
  rewardSnowflakes: number;
  rewardCoins: number;
  rewardExp: number;
  badgeTitle?: string;
  rewardItem?: Omit<InventoryItem, 'quantity'>;
}

export const CHRISTMAS_EVENT_STAGES: ChristmasEventStage[] = [
  {
    id: 'xmas-stage-1',
    stageNumber: 1,
    title: 'Chạm Tuyết Sân Vườn',
    emoji: '❄️',
    requiredPoints: 150,
    description: 'Khởi động mùa lễ hội với trận ném bóng tuyết đầu tiên.',
    rewardSnowflakes: 45,
    rewardCoins: 350,
    rewardExp: 350,
    rewardItem: {
      id: 'xmas-scarf-charm',
      name: 'Khăn Choàng Tuyết Đỏ',
      emoji: '🧣',
      category: 'accessory',
      rarity: 'Hiếm',
      description: 'Vật phẩm kỷ niệm Chặng 1 Chuỗi Giáng Sinh 25/12.',
    },
  },
  {
    id: 'xmas-stage-2',
    stageNumber: 2,
    title: 'Lò Bánh Gừng Ấm Áp',
    emoji: '🍪',
    requiredPoints: 450,
    description: 'Phục vụ đơn bánh gừng & cacao nóng hổi cho khách đêm đông.',
    rewardSnowflakes: 75,
    rewardCoins: 450,
    rewardExp: 450,
    rewardItem: {
      id: 'xmas-ginger-buddy',
      name: 'Chú Bánh Gừng Cười Tươi',
      emoji: '🍪',
      category: 'furniture',
      rarity: 'Hiếm',
      description: 'Vật phẩm trang trí Chặng 2 Chuỗi Giáng Sinh 25/12.',
    },
  },
  {
    id: 'xmas-stage-3',
    stageNumber: 3,
    title: 'Đoàn Xe Tuần Lộc Bạc',
    emoji: '🦌',
    requiredPoints: 900,
    description: 'Phân loại quà tặng & tích lũy điểm qua các minigame Noel.',
    rewardSnowflakes: 110,
    rewardCoins: 600,
    rewardExp: 550,
    badgeTitle: '🦌 Hiệp Sĩ Tuần Lộc Giáng Sinh',
    rewardItem: {
      id: 'xmas-reindeer-bell',
      name: 'Chuông Tuần Lộc Ánh Bạc',
      emoji: '🔔',
      category: 'accessory',
      rarity: 'Sử Thi',
      description: 'Phát ra tiếng chuông ngân vang mỗi lần rung.',
    },
  },
  {
    id: 'xmas-stage-4',
    stageNumber: 4,
    title: 'Ánh Sao Đêm Thánh',
    emoji: '🌟',
    requiredPoints: 1500,
    description: 'Bứt phá bảng xếp hạng Đua Top Giáng Sinh.',
    rewardSnowflakes: 150,
    rewardCoins: 850,
    rewardExp: 700,
    rewardItem: {
      id: 'xmas-snow-castle',
      name: 'Quả Cầu Tuyết Lâu Đài Bánh',
      emoji: '🔮',
      category: 'furniture',
      rarity: 'Sử Thi',
      description: 'Mô hình lâu đài phủ tuyết lung linh đặt trong phòng.',
    },
  },
  {
    id: 'xmas-stage-5',
    stageNumber: 5,
    title: 'Đêm Huyền Diệu 25/12',
    emoji: '👑',
    requiredPoints: 2300,
    description: 'Hoàn tất trọn vẹn Chuỗi Hoạt Động Giáng Sinh Giới Hạn 25/12!',
    rewardSnowflakes: 250,
    rewardCoins: 1500,
    rewardExp: 1200,
    badgeTitle: '🎄 Chúa Tể Đêm Giáng Sinh 25/12',
    rewardItem: {
      id: 'xmas-golden-sleigh',
      name: 'Xe Trượt Tuyết Hoàng Kim 25/12',
      emoji: '🛷',
      category: 'pet',
      rarity: 'Huyền Thoại',
      description: 'Báu vật giới hạn tối thượng chỉ có đến hết 25/12/2026.',
    },
  },
];

export interface ChristmasEventQuestDef {
  id: string;
  title: string;
  emoji: string;
  metricKey:
    | 'snowballGamesPlayed'
    | 'snowballTotalHits'
    | 'gingerbreadOrdersServed'
    | 'giftSorterSorted'
    | 'memoryGamesWon'
    | 'minigamesClearedCount';
  target: number;
  rewardSnowflakes: number;
  rewardEventPoints: number;
  rewardCoins: number;
  rewardExp: number;
}

export const CHRISTMAS_EVENT_QUESTS: ChristmasEventQuestDef[] = [
  {
    id: 'xq-snow-1',
    title: 'Tham gia 2 trận Đại Chiến Ném Bóng Tuyết',
    emoji: '☃️',
    metricKey: 'snowballGamesPlayed',
    target: 2,
    rewardSnowflakes: 55,
    rewardEventPoints: 120,
    rewardCoins: 380,
    rewardExp: 360,
  },
  {
    id: 'xq-snow-hits',
    title: 'Ném trúng 25 mục tiêu trong Đấu Trường Tuyết',
    emoji: '❄️',
    metricKey: 'snowballTotalHits',
    target: 25,
    rewardSnowflakes: 75,
    rewardEventPoints: 160,
    rewardCoins: 420,
    rewardExp: 400,
  },
  {
    id: 'xq-gingerbread',
    title: 'Hoàn thành 8 đơn Bánh Gừng & Cacao Ấm Áp',
    emoji: '🍪',
    metricKey: 'gingerbreadOrdersServed',
    target: 8,
    rewardSnowflakes: 65,
    rewardEventPoints: 140,
    rewardCoins: 400,
    rewardExp: 380,
  },
  {
    id: 'xq-gifts',
    title: 'Phân loại chuẩn 20 hộp quà trên Xe Trượt Tuyết',
    emoji: '🎁',
    metricKey: 'giftSorterSorted',
    target: 20,
    rewardSnowflakes: 70,
    rewardEventPoints: 150,
    rewardCoins: 420,
    rewardExp: 390,
  },
  {
    id: 'xq-memory',
    title: 'Thắng 2 ván Lật Thẻ Ký Ức Đêm Thánh',
    emoji: '🔔',
    metricKey: 'memoryGamesWon',
    target: 2,
    rewardSnowflakes: 60,
    rewardEventPoints: 140,
    rewardCoins: 400,
    rewardExp: 380,
  },
  {
    id: 'xq-all-games',
    title: 'Trải nghiệm đủ cả 4 Minigame Giáng Sinh 25/12',
    emoji: '🎄',
    metricKey: 'minigamesClearedCount',
    target: 4,
    rewardSnowflakes: 130,
    rewardEventPoints: 260,
    rewardCoins: 700,
    rewardExp: 600,
  },
];

export interface ChristmasShopItemDef {
  id: string;
  name: string;
  emoji: string;
  costSnowflakes: number;
  rarity: InventoryItem['rarity'];
  category: InventoryItem['category'];
  description: string;
  badgeId?: string;
  bonusCoins?: number;
  bonusExp?: number;
}

export const CHRISTMAS_SHOP_ITEMS: ChristmasShopItemDef[] = [
  {
    id: 'xmas-shop-cocoa',
    name: 'Ly Cacao Marshmallow Tuyết Trắng',
    emoji: '☕',
    costSnowflakes: 45,
    rarity: 'Hiếm',
    category: 'ingredient',
    description: 'Cacao Bỉ nóng hổi phủ kẹo dẻo bông gòn mùa đông.',
    bonusCoins: 200,
    bonusExp: 180,
  },
  {
    id: 'xmas-shop-candycane',
    name: 'Quyền Trượng Kẹo Gậy Bạc Hà',
    emoji: '🍬',
    costSnowflakes: 70,
    rarity: 'Hiếm',
    category: 'accessory',
    description: 'Phụ kiện kẹo gậy sọc đỏ trắng phát ánh sao Noel.',
    badgeId: 'noel-candy-cane-2026',
  },
  {
    id: 'xmas-shop-plush-snowman',
    name: 'Bé Người Tuyết Mũi Cà Rốt Bông',
    emoji: '⛄',
    costSnowflakes: 95,
    rarity: 'Sử Thi',
    category: 'pet',
    description: 'Thú bông người tuyết quàng khăn đỏ cực dễ thương.',
    badgeId: 'noel-snowman-pet-2026',
  },
  {
    id: 'xmas-shop-crown',
    name: 'Vương Miện Pha Lê Tuyết 25/12',
    emoji: '❄️',
    costSnowflakes: 140,
    rarity: 'Sử Thi',
    category: 'accessory',
    description: 'Vương miện băng pha lê lấp lánh giới hạn Giáng Sinh 2026.',
    badgeId: 'noel-snow-crown-2026',
    bonusCoins: 350,
    bonusExp: 320,
  },
  {
    id: 'xmas-shop-aurora-tree',
    name: 'Cây Thông Cực Quang Trong Tiệm',
    emoji: '🎄',
    costSnowflakes: 180,
    rarity: 'Huyền Thoại',
    category: 'furniture',
    description: 'Cây thông pha lê tỏa ánh cực quang rực rỡ cho tiệm bánh.',
    badgeId: 'noel-aurora-tree-2026',
    bonusCoins: 500,
    bonusExp: 450,
  },
  {
    id: 'xmas-shop-dream-chest',
    name: 'Rương Kho Báu Ông Già Noel (Quà Lớn)',
    emoji: '🎅',
    costSnowflakes: 120,
    rarity: 'Huyền Thoại',
    category: 'item',
    description: 'Mở ngay để nhận Dream, Candy, Star & EXP bùng nổ!',
    bonusCoins: 950,
    bonusExp: 750,
  },
];
