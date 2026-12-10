import type { EntertainmentState, InventoryItem, SpiritPet } from '../types';

export type KawaiiGachaBannerId =
  | 'banner-all'
  | 'banner-spirit'
  | 'banner-furniture'
  | 'banner-rare-item'
  | 'banner-accessory';

export type KawaiiGachaRewardCategory = 'spirit' | 'furniture' | 'item' | 'accessory';

export interface KawaiiGachaPoolItem {
  id: string;
  code: string;
  name: string;
  emoji: string;
  category: KawaiiGachaRewardCategory;
  rarity: InventoryItem['rarity'];
  tagline: string;
  description: string;
  accentBg: string;
  accentBorder: string;
  accentColor: string;
  // Extra metadata when category === 'spirit' so the pet can be adopted into entertainment.spirits
  spiritSpec?: {
    species: string;
    element: string;
    color: string;
    personality: string;
    habitat: string;
    favoriteFood: string;
    bio: string;
    skills: string[];
    evolutionNames: [string, string, string];
  };
}

export interface KawaiiGachaBannerMeta {
  id: KawaiiGachaBannerId;
  name: string;
  subtitle: string;
  emoji: string;
  badge: string;
  themeGradient: string;
  borderClass: string;
  accentHex: string;
  boxTopColor: string;
  boxBodyColor: string;
  ribbonColor: string;
  singleCostCoins: number;
  tenPullCostCoins: number;
  featuredNames: string[];
}

export interface KawaiiBlindBoxPreset {
  index: number;
  name: string;
  subtitle: string;
  emoji: string;
  boxTopColor: string;
  boxBodyColor: string;
  ribbonColor: string;
  glowHex: string;
  charmEmoji: string;
}

export interface KawaiiGachaPullRecord {
  id: string;
  itemId: string;
  name: string;
  emoji: string;
  category: KawaiiGachaRewardCategory;
  rarity: InventoryItem['rarity'];
  bannerId: KawaiiGachaBannerId;
  bannerName: string;
  isNew: boolean;
  pulledAt: string;
}

export const KAWAII_GACHA_RARITY_RATES: Array<{
  rarity: InventoryItem['rarity'];
  ratePercent: number;
  starsLabel: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  glowHex: string;
}> = [
  {
    rarity: 'Huyền Thoại',
    ratePercent: 6,
    starsLabel: '✦✦✦✦ Huyền Thoại (UR)',
    badgeBg: 'bg-gradient-to-r from-amber-100 via-pink-100 to-violet-100',
    badgeText: 'text-violet-950',
    badgeBorder: 'border-amber-400',
    glowHex: '#f59e0b',
  },
  {
    rarity: 'Sử Thi',
    ratePercent: 22,
    starsLabel: '★★★ Sử Thi (SSR)',
    badgeBg: 'bg-fuchsia-100',
    badgeText: 'text-fuchsia-950',
    badgeBorder: 'border-fuchsia-300',
    glowHex: '#ec4899',
  },
  {
    rarity: 'Hiếm',
    ratePercent: 42,
    starsLabel: '★★ Hiếm (SR)',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-950',
    badgeBorder: 'border-sky-300',
    glowHex: '#38bdf8',
  },
  {
    rarity: 'Thường',
    ratePercent: 30,
    starsLabel: '★ Thường (R)',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-900',
    badgeBorder: 'border-rose-200',
    glowHex: '#f472b6',
  },
];

export const KAWAII_GACHA_BANNERS: KawaiiGachaBannerMeta[] = [
  {
    id: 'banner-all',
    name: 'Đại Tiệc Hộp Quà Giấc Mơ',
    subtitle: 'Tất cả Vật Phẩm Hiếm, Linh Thú Độc Quyền, Nội Thất & Phụ Kiện Kawaii',
    emoji: '🎁',
    badge: 'TỔNG HỢP · HOT NHẤT',
    themeGradient: 'from-[#fff5fa] via-[#f8f0ff] to-[#eef8ff]',
    borderClass: 'border-pink-300',
    accentHex: '#ec4899',
    boxTopColor: '#fbcfe8',
    boxBodyColor: '#fff0f7',
    ribbonColor: '#f43f5e',
    singleCostCoins: 150,
    tenPullCostCoins: 1350,
    featuredNames: [
      'Cáo Cửu Vĩ Kẹo Bông Hồng',
      'Đu Quay Ngựa Gỗ Mini Phòng Ngủ',
      'Đũa Phép Ngôi Sao Rosie',
      'Đôi Cánh Thiên Thần Pha Lê Hồng',
    ],
  },
  {
    id: 'banner-spirit',
    name: 'Vườn Cổ Tích Linh Thú Độc Quyền',
    subtitle: 'Triệu hồi Linh Thú Pastel độc bản về nuôi trực tiếp trong Tiệm Bánh',
    emoji: '🦄',
    badge: 'LINH THÚ ĐỘC QUYỀN',
    themeGradient: 'from-[#fdf2f8] via-[#f3e8ff] to-[#ffe4e6]',
    borderClass: 'border-purple-300',
    accentHex: '#9333ea',
    boxTopColor: '#e9d5ff',
    boxBodyColor: '#faf5ff',
    ribbonColor: '#a855f7',
    singleCostCoins: 180,
    tenPullCostCoins: 1600,
    featuredNames: [
      'Cáo Cửu Vĩ Kẹo Bông Hồng',
      'Kỳ Lân Mây Cầu Vồng',
      'Rồng Nhỏ Macaron Dâu',
      'Thỏ Thiên Thần Pha Lê Trăng',
    ],
  },
  {
    id: 'banner-furniture',
    name: 'Hộp Quà Nội Thất Căn Phòng Mơ',
    subtitle: 'Sưu tầm nội thất pastel trang trí nhà cửa & góc tiệm bánh ấm áp',
    emoji: '🎠',
    badge: 'NỘI THẤT NHÀ CỬA',
    themeGradient: 'from-[#fffbeb] via-[#fff1f2] to-[#fdf4ff]',
    borderClass: 'border-amber-300',
    accentHex: '#d97706',
    boxTopColor: '#fde68a',
    boxBodyColor: '#fffbeb',
    ribbonColor: '#f59e0b',
    singleCostCoins: 140,
    tenPullCostCoins: 1250,
    featuredNames: [
      'Đu Quay Ngựa Gỗ Mini Phòng Ngủ',
      'Giường Lâu Đài Mây Hồng Công Chúa',
      'Đài Phun Nước Chocolate Pha Lê',
      'Tủ Nhạc Hộp Ballerina Cổ Điển',
    ],
  },
  {
    id: 'banner-rare-item',
    name: 'Kho Báu Vật Phẩm Hiếm Tiệm Bánh',
    subtitle: 'Bảo vật phép thuật, hộp nhạc cổ tích, quả cầu tuyết & bánh ngọt hiếm',
    emoji: '🪄',
    badge: 'VẬT PHẨM HIẾM',
    themeGradient: 'from-[#f0f9ff] via-[#fdf2f8] to-[#f5f3ff]',
    borderClass: 'border-sky-300',
    accentHex: '#0284c7',
    boxTopColor: '#bae6fd',
    boxBodyColor: '#f0f9ff',
    ribbonColor: '#0ea5e9',
    singleCostCoins: 150,
    tenPullCostCoins: 1350,
    featuredNames: [
      'Đũa Phép Ngôi Sao Rosie',
      'Quả Cầu Tuyết Thỏ Cung Trăng',
      'Vương Miện Pha Lê Tiệm Bánh Giấc Mơ',
      'Hộp Nhạc Cổ Tích Twin Stars',
    ],
  },
  {
    id: 'banner-accessory',
    name: 'Tủ Đồ Phụ Kiện Kawaii Pastel',
    subtitle: 'Cánh thiên thần, nơ chuông bạc, vương miện hoa & phụ kiện cho Linh Thú',
    emoji: '🎀',
    badge: 'PHỤ KIỆN XINH XẮN',
    themeGradient: 'from-[#fff1f2] via-[#fce7f3] to-[#f3e8ff]',
    borderClass: 'border-rose-300',
    accentHex: '#e11d48',
    boxTopColor: '#fecdd3',
    boxBodyColor: '#fff1f2',
    ribbonColor: '#e11d48',
    singleCostCoins: 130,
    tenPullCostCoins: 1150,
    featuredNames: [
      'Đôi Cánh Thiên Thần Pha Lê Hồng',
      'Vương Miện Hoa Hồng Ánh Sao',
      'Áo Choàng Phù Thủy Gấu Teddy',
      'Vòng Hào Quang Cầu Vồng Kẹo Ngọt',
    ],
  },
];

export const KAWAII_BLIND_BOX_PRESETS: KawaiiBlindBoxPreset[] = [
  {
    index: 0,
    name: 'Hộp Kem Dâu Bông Gòn',
    subtitle: 'Nơ lụa hồng phấn · Tỏa hương dâu tây ngọt lịm',
    emoji: '🍓',
    boxTopColor: '#fbcfe8',
    boxBodyColor: '#fff1f2',
    ribbonColor: '#f43f5e',
    glowHex: 'rgba(244, 63, 94, 0.35)',
    charmEmoji: '🎀',
  },
  {
    index: 1,
    name: 'Hộp Ánh Trăng Tím Lavender',
    subtitle: 'Nơ sao bạc · Phong ấn bụi sao lấp lánh đêm trăng',
    emoji: '🌙',
    boxTopColor: '#e9d5ff',
    boxBodyColor: '#faf5ff',
    ribbonColor: '#9333ea',
    glowHex: 'rgba(147, 51, 234, 0.35)',
    charmEmoji: '✨',
  },
  {
    index: 2,
    name: 'Hộp Mây Xanh Soda Kem',
    subtitle: 'Nơ ngọc bích · Mát lành như bầu trời cổ tích',
    emoji: '☁️',
    boxTopColor: '#bae6fd',
    boxBodyColor: '#f0f9ff',
    ribbonColor: '#0284c7',
    glowHex: 'rgba(2, 132, 199, 0.35)',
    charmEmoji: '💎',
  },
  {
    index: 3,
    name: 'Hộp Bánh Pudding Hoàng Kim',
    subtitle: 'Nơ caramel vàng óng · Ẩn chứa bảo vật hoàng gia',
    emoji: '🍮',
    boxTopColor: '#fde68a',
    boxBodyColor: '#fffbeb',
    ribbonColor: '#d97706',
    glowHex: 'rgba(217, 119, 6, 0.35)',
    charmEmoji: '👑',
  },
  {
    index: 4,
    name: 'Hộp Macaron Bạc Hà Matcha',
    subtitle: 'Nơ lá non · Mang lời chúc bình yên từ khu vườn bánh',
    emoji: '🍵',
    boxTopColor: '#a7f3d0',
    boxBodyColor: '#ecfdf5',
    ribbonColor: '#059669',
    glowHex: 'rgba(5, 150, 105, 0.35)',
    charmEmoji: '🍀',
  },
  {
    index: 5,
    name: 'Hộp Cầu Vồng Little Twin Stars',
    subtitle: 'Nơ thiên thần 7 sắc · May mắn nhân đôi cho chủ tiệm',
    emoji: '🌈',
    boxTopColor: '#f5d0fe',
    boxBodyColor: '#fdf4ff',
    ribbonColor: '#db2777',
    glowHex: 'rgba(219, 39, 119, 0.38)',
    charmEmoji: '🌟',
  },
];

export const KAWAII_GACHA_POOL: KawaiiGachaPoolItem[] = [
  // ===========================================================================
  // 1. LINH THÚ ĐỘC QUYỀN (EXCLUSIVE SPIRIT PETS) — 12 BÉ
  // ===========================================================================
  {
    id: 'gacha-spirit-kitsune-candy',
    code: 'SP-01',
    name: 'Cáo Cửu Vĩ Kẹo Bông Hồng',
    emoji: '🦊',
    category: 'spirit',
    rarity: 'Huyền Thoại',
    tagline: 'Linh thú độc quyền Gacha · 9 chiếc đuôi kẹo bông gòn tỏa hương dâu trăng',
    description:
      'Chú cáo chín đuôi mang bộ lông hồng phấn mềm như mây kẹo bông. Mỗi khi vẫy đuôi, bé rắc những hạt đường sao lấp lánh mang lại đại vận may cho cả Tiệm Bánh Giấc Mơ.',
    accentBg: 'from-pink-100 via-rose-50 to-amber-50',
    accentBorder: 'border-pink-300',
    accentColor: '#ec4899',
    spiritSpec: {
      species: 'Cáo Cửu Vĩ Kẹo Bông Hồng',
      element: 'Tinh Tú Ngọt Ngào',
      color: '#fce7f3',
      personality: 'Kiêu kỳ đáng yêu, cực kỳ quấn chủ và thích nằm ngủ trên khay bánh macaron.',
      habitat: 'Đền Hoa Anh Đào Kem Dâu & Cung Trăng Kẹo Bông',
      favoriteFood: 'Macaron dâu tây hoàng kim & kẹo sao Konpeito',
      bio: 'Linh thú Huyền Thoại độc quyền chỉ xuất hiện trong Hộp Quà May Mắn của Tiệm Bánh Giấc Mơ.',
      skills: ['Mưa Sao Kẹo Bông', 'Hào Quang Cửu Vĩ Mộng Mơ', 'Chúc Phúc Đại Cát'],
      evolutionNames: ['Cáo Bông Nhỏ', 'Hồ Ly Kem Dâu', 'Cửu Vĩ Thiên Hồ Kẹo Bông'],
    },
  },
  {
    id: 'gacha-spirit-unicorn-cloud',
    code: 'SP-02',
    name: 'Kỳ Lân Mây Cầu Vồng',
    emoji: '🦄',
    category: 'spirit',
    rarity: 'Huyền Thoại',
    tagline: 'Linh thú độc quyền Gacha · Chiếc sừng pha lê 7 sắc tạo cầu vồng bánh ngọt',
    description:
      'Bé kỳ lân có bờm lông màu pastel cầu vồng và đôi cánh mây nhỏ xíu. Mỗi bước chân của bé tạo ra những đám mây kem tươi bồng bềnh giữa sảnh tiệm bánh.',
    accentBg: 'from-purple-100 via-pink-50 to-sky-100',
    accentBorder: 'border-purple-300',
    accentColor: '#9333ea',
    spiritSpec: {
      species: 'Kỳ Lân Mây Cầu Vồng',
      element: 'Ánh Sáng Cầu Vồng',
      color: '#f3e8ff',
      personality: 'Dịu dàng, thuần khiết, luôn mang theo những giấc mơ cổ tích ngọt lành.',
      habitat: 'Lâu Đài Mây Cầu Vồng & Đảo Đu Quay Cổ Tích',
      favoriteFood: 'Kem bông gòn 7 sắc & sương sớm pha lê',
      bio: 'Linh thú cổ tích canh giữ vòng đu quay Little Twin Stars trên tầng mây hồng.',
      skills: ['Cầu Vồng Ngọt Ngào', 'Đôi Cánh Mây Bông', 'Ánh Sao Tinh Khiết'],
      evolutionNames: ['Kỳ Lân Sữa Non', 'Kỳ Lân Mây Hồng', 'Thánh Thú Kỳ Lân Tinh Vân'],
    },
  },
  {
    id: 'gacha-spirit-macaron-dragon',
    code: 'SP-03',
    name: 'Rồng Nhỏ Macaron Dâu',
    emoji: '🐉',
    category: 'spirit',
    rarity: 'Huyền Thoại',
    tagline: 'Linh thú độc quyền Gacha · Khè ra ngọn lửa hương vani ấm áp nướng bánh',
    description:
      'Bé rồng mini tròn ủm với đôi sừng hình bánh sừng bò và chiếc bụng mềm thơm mùi kem vani. Bé luôn phụ giúp lò nướng bánh giữ lửa hồng thơm phức suốt cả ngày.',
    accentBg: 'from-amber-100 via-rose-50 to-pink-100',
    accentBorder: 'border-amber-300',
    accentColor: '#f59e0b',
    spiritSpec: {
      species: 'Rồng Nhỏ Macaron Dâu',
      element: 'Hỏa Diệm Vani',
      color: '#fef3c7',
      personality: 'Ham ăn, nhiệt tình, thích ấp ấm những mẻ bánh vừa ra lò.',
      habitat: 'Lò Nướng Pha Lê & Đảo Bánh Ngọt Trên Mây',
      favoriteFood: 'Bánh su kem nhân vani nóng & dâu tây phủ chocolate',
      bio: 'Rồng thần hộ mệnh của Tiệm Bánh Giấc Mơ, mang lại hương thơm quyến rũ cho mọi mẻ bánh.',
      skills: ['Hơi Thở Vani Ấm Áp', 'Đôi Cánh Macaron', 'Khiên Đường Phèn Hoàng Kim'],
      evolutionNames: ['Rồng Sữa Macaron', 'Rồng Kem Bơ Hồng', 'Thần Long Bánh Ngọt Hoàng Gia'],
    },
  },
  {
    id: 'gacha-spirit-moon-bunny',
    code: 'SP-04',
    name: 'Thỏ Thiên Thần Pha Lê Trăng',
    emoji: '🐰',
    category: 'spirit',
    rarity: 'Huyền Thoại',
    tagline: 'Linh thú độc quyền Gacha · Ngồi trên chiếc giỏ sao đung đưa giữa vầng trăng khuyết',
    description:
      'Bé thỏ trắng muốt có đôi cánh thiên thần nhỏ và chiếc giỏ ánh sao lấp lánh. Bước ra từ quả cầu tuyết cung trăng để canh giữ giấc ngủ êm đềm cho chủ nhân.',
    accentBg: 'from-violet-100 via-fuchsia-50 to-sky-100',
    accentBorder: 'border-violet-300',
    accentColor: '#7c3aed',
    spiritSpec: {
      species: 'Thỏ Thiên Thần Pha Lê Trăng',
      element: 'Ánh Trăng Pha Lê',
      color: '#ede9fe',
      personality: 'Ngoan ngoãn, thích hát ru và rắc bụi sao tím pastel.',
      habitat: 'Quả Cầu Tuyết Cung Trăng & Hồ Sao Băng',
      favoriteFood: 'Bánh mochi trăng rằm & trà hoa cúc mật ong',
      bio: 'Sứ giả cung trăng mang theo lời chúc bình an và may mắn cho mỗi đêm ngọt ngào.',
      skills: ['Khúc Ru Ánh Trăng', 'Giỏ Sao Đung Đưa', 'Phước Lành Thiên Thần'],
      evolutionNames: ['Thỏ Ngọc Mơ Màng', 'Thỏ Cánh Sao', 'Thiên Thần Thỏ Cung Trăng'],
    },
  },
  {
    id: 'gacha-spirit-butter-cat',
    code: 'SP-05',
    name: 'Mèo Kem Bơ Tai Cụp',
    emoji: '🐱',
    category: 'spirit',
    rarity: 'Sử Thi',
    tagline: 'Linh thú Sử Thi · Bộ lông vàng kem thơm lừng mùi bơ sữa Pháp',
    description:
      'Bé mèo Scottish Fold tai cụp tròn xoe đeo chiếc nơ hồng pastel, thích cuộn tròn như một chiếc bánh cuộn kem bơ trên quầy thu ngân.',
    accentBg: 'from-amber-50 to-pink-50',
    accentBorder: 'border-amber-300',
    accentColor: '#ec4899',
    spiritSpec: {
      species: 'Mèo Kem Bơ Tai Cụp',
      element: 'Ngọt Ngào',
      color: '#fef3c7',
      personality: 'Làm nũng giỏi số một, tiếng kêu meo meo làm khách hàng tan chảy.',
      habitat: 'Quầy Bánh Sừng Bò & Ghế Sofa Nhung Hồng',
      favoriteFood: 'Sữa ấm pha mật ong & bánh quy cá',
      bio: 'Linh vật chiêu tài của tiệm bánh, giúp khách ghé thăm luôn mỉm cười hạnh phúc.',
      skills: ['Cú Chớp Mắt Tan Chảy', 'Vẫy Tay Chiêu Tài'],
      evolutionNames: ['Mèo Bơ Nhỏ', 'Mèo Kem Sữa', 'Hoàng Tử Mèo Kem Bơ'],
    },
  },
  {
    id: 'gacha-spirit-pudding-pup',
    code: 'SP-06',
    name: 'Cún Bông Pudding Caramel',
    emoji: '🐶',
    category: 'spirit',
    rarity: 'Sử Thi',
    tagline: 'Linh thú Sử Thi · Đôi tai mềm như lớp sốt caramel óng ả trên bánh flan',
    description:
      'Chú cún Poodle bông xù đội chiếc mũ beret bánh pudding nhỏ trên đầu, lúc nào cũng vẫy đuôi tít mù chào đón anh về tiệm.',
    accentBg: 'from-orange-50 to-amber-100',
    accentBorder: 'border-orange-300',
    accentColor: '#ea580c',
    spiritSpec: {
      species: 'Cún Bông Pudding Caramel',
      element: 'Ánh Dương',
      color: '#ffedd5',
      personality: 'Trung thành, vui nhộn, thích chạy lon ton mang giỏ quà.',
      habitat: 'Sân Vườn Tiệm Bánh & Góc Trà Chiều',
      favoriteFood: 'Bánh flan trứng sữa & xương bánh quy bơ',
      bio: 'Người bạn nhỏ luôn tràn đầy năng lượng tích cực mỗi ngày.',
      skills: ['Vẫy Đuôi Hạnh Phúc', 'Giao Quà Siêu Tốc'],
      evolutionNames: ['Cún Flan Nhỏ', 'Cún Caramel Bông', 'Thủ Hộ Cún Hoàng Kim'],
    },
  },
  {
    id: 'gacha-spirit-honey-squirrel',
    code: 'SP-07',
    name: 'Sóc Nhỏ Hạt Dẻ Mật Ong',
    emoji: '🐿️',
    category: 'spirit',
    rarity: 'Sử Thi',
    tagline: 'Linh thú Sử Thi · Chiếc đuôi bông khổng lồ cất giấu hạt dẻ nướng thơm bùi',
    description:
      'Bé sóc nhỏ đeo tạp dề đầu bếp phụ việc nhặt hạt dẻ, hạnh nhân và óc chó để trang trí lên những chiếc bánh tart của tiệm.',
    accentBg: 'from-amber-50 to-rose-50',
    accentBorder: 'border-amber-300',
    accentColor: '#d97706',
    spiritSpec: {
      species: 'Sóc Nhỏ Hạt Dẻ Mật Ong',
      element: 'Thảo Mộc',
      color: '#fde68a',
      personality: 'Chăm chỉ, khéo tay, thích tích trữ hạt dẻ bọc đường.',
      habitat: 'Kho Nguyên Liệu Bánh & Cây Sồi Cổ Tích',
      favoriteFood: 'Bánh tart hạt dẻ nướng & mật ong rừng hoa',
      bio: 'Trợ lý bếp bánh đắc lực chuyên chọn những hạt dẻ ngon nhất.',
      skills: ['Thu Thập Hạt Quý', 'Đuôi Bông Ấm Áp'],
      evolutionNames: ['Sóc Hạt Dẻ', 'Sóc Đầu Bếp Mật Ong', 'Bếp Trưởng Sóc Hoàng Gia'],
    },
  },
  {
    id: 'gacha-spirit-snow-seal',
    code: 'SP-08',
    name: 'Hải Cẩu Bông Tuyết Dâu',
    emoji: '🦭',
    category: 'spirit',
    rarity: 'Sử Thi',
    tagline: 'Linh thú Sử Thi · Tròn xoe như viên mochi kem tuyết nhân dâu tây tươi',
    description:
      'Bé hải cẩu trắng hồng mát lạnh cực kỳ thích nằm cạnh tủ kem Gelato và vỗ bụng bộp bộp theo điệu nhạc.',
    accentBg: 'from-sky-50 to-pink-50',
    accentBorder: 'border-sky-300',
    accentColor: '#0284c7',
    spiritSpec: {
      species: 'Hải Cẩu Bông Tuyết Dâu',
      element: 'Băng Tuyết Ngọt',
      color: '#e0f2fe',
      personality: 'Hiền lành, thư thái, nhìn vào là thấy mát lòng ngay.',
      habitat: 'Quầy Kem Gelato & Đài Phun Nước Băng Tuyết',
      favoriteFood: 'Bánh mochi kem tuyết & siro dâu đá bào',
      bio: 'Chuyên gia giữ lạnh tự nhiên cho những chiếc bánh kem mùa hè.',
      skills: ['Hơi Sương Kem Tuyết', 'Vỗ Bụng Vui Vẻ'],
      evolutionNames: ['Hải Cẩu Mochi', 'Hải Cẩu Kem Tuyết', 'Hoàng Tử Hải Cẩu Bắc Cực'],
    },
  },
  {
    id: 'gacha-spirit-matcha-panda',
    code: 'SP-09',
    name: 'Gấu Trúc Trà Sữa Matcha',
    emoji: '🐼',
    category: 'spirit',
    rarity: 'Hiếm',
    tagline: 'Linh thú Hiếm · Say mê trà sữa matcha kem phô mai của Tiệm Bánh',
    description:
      'Bé gấu trúc mũm mĩm có đôi tai xanh pastel màu bột trà xanh Uji, lúc nào cũng ôm khư khư ly trà sữa trân châu đường đen.',
    accentBg: 'from-emerald-50 to-teal-50',
    accentBorder: 'border-emerald-200',
    accentColor: '#059669',
    spiritSpec: {
      species: 'Gấu Trúc Trà Sữa Matcha',
      element: 'Trà Xanh',
      color: '#d1fae5',
      personality: 'Thong thả, đáng yêu, thích lăn tròn trên thảm cỏ.',
      habitat: 'Quầy Trà Sữa & Vườn Trúc Matcha',
      favoriteFood: 'Bánh tiramisu matcha & trân châu hoàng kim',
      bio: 'Khách quen kiêm linh thú thử vị của quầy trà sữa giấc mơ.',
      skills: ['Hương Trà Thư Giãn', 'Cú Lăn Mũm Mĩm'],
      evolutionNames: ['Gấu Trúc Non', 'Gấu Trúc Matcha', 'Đại Sư Gấu Trúc Trà Đạo'],
    },
  },
  {
    id: 'gacha-spirit-blueberry-penguin',
    code: 'SP-10',
    name: 'Chim Cánh Cụt Kem Việt Quất',
    emoji: '🐧',
    category: 'spirit',
    rarity: 'Hiếm',
    tagline: 'Linh thú Hiếm · Đeo nơ cổ phục vụ bàn siêu lịch sự',
    description:
      'Bé chim cánh cụt nhỏ nhắn mặc bộ vest màu tím xanh việt quất, đi lạch bạch bê khay bánh su kem phục vụ bàn trà.',
    accentBg: 'from-indigo-50 to-sky-50',
    accentBorder: 'border-indigo-200',
    accentColor: '#4f46e5',
    spiritSpec: {
      species: 'Chim Cánh Cụt Kem Việt Quất',
      element: 'Băng Giá',
      color: '#e0e7ff',
      personality: 'Lịch thiệp, chu đáo, bước đi lạch bạch cực kỳ ngộ nghĩnh.',
      habitat: 'Phòng Trà Lạnh & Tủ Bánh Việt Quất',
      favoriteFood: 'Bánh cheesecake việt quất & đá viên pha lê',
      bio: 'Quản gia nhí dễ thương của khu vực bàn tiệc trà chiều.',
      skills: ['Phục Vụ Hoàn Hảo', 'Trượt Băng Giao Bánh'],
      evolutionNames: ['Cánh Cụt Nhí', 'Cánh Cụt Việt Quất', 'Quản Gia Cánh Cụt Hoàng Gia'],
    },
  },
  {
    id: 'gacha-spirit-sailor-duck',
    code: 'SP-11',
    name: 'Vịt Bông Thủy Thủ Vàng',
    emoji: '🐤',
    category: 'spirit',
    rarity: 'Hiếm',
    tagline: 'Linh thú Hiếm · Đội mũ thủy thủ trắng bơi quanh hồ trà sữa',
    description:
      'Chú vịt vàng ươm mềm mịn đội mũ thủy thủ tí hon, luôn hát líu lo mỗi khi có khách ghé mở hộp quà.',
    accentBg: 'from-yellow-50 to-amber-50',
    accentBorder: 'border-yellow-300',
    accentColor: '#ca8a04',
    spiritSpec: {
      species: 'Vịt Bông Thủy Thủ Vàng',
      element: 'Suối Ngọt',
      color: '#fef9c3',
      personality: 'Hồn nhiên, lạc quan, tiếng kêu quạc quạc mang lại tiếng cười.',
      habitat: 'Hồ Sen Mây & Đài Phun Nước Tiệm Bánh',
      favoriteFood: 'Vụn bánh mì bơ tỏi & hạt ngô ngọt',
      bio: 'Thủy thủ tý hon tuần tra quanh hồ nước cổ tích của lâu đài mây.',
      skills: ['Khúc Hát Thủy Thủ', 'Sóng Nước Lấp Lánh'],
      evolutionNames: ['Vịt Bông Nhỏ', 'Vịt Thủy Thủ', 'Thuyền Trưởng Vịt Vàng'],
    },
  },
  {
    id: 'gacha-spirit-cookie-hedgehog',
    code: 'SP-12',
    name: 'Nhím Nhỏ Bánh Quy Bơ',
    emoji: '🦔',
    category: 'spirit',
    rarity: 'Hiếm',
    tagline: 'Linh thú Hiếm · Bộ lông gai mềm như kem bơ bắt bông trên cupcake',
    description:
      'Bé nhím tròn xoe có lớp lưng nhìn y hệt chiếc bánh quy sô-cô-la chip giòn rụm vừa ra lò.',
    accentBg: 'from-orange-50 to-rose-50',
    accentBorder: 'border-orange-200',
    accentColor: '#d97706',
    spiritSpec: {
      species: 'Nhím Nhỏ Bánh Quy Bơ',
      element: 'Đất Ngọt',
      color: '#ffedd5',
      personality: 'Nhút nhát nhưng ấm áp, thích cuộn tròn thành viên bánh quy.',
      habitat: 'Hộp Bánh Quy Galletitas & Góc Bếp Ấm',
      favoriteFood: 'Bánh quy bơ hạnh nhân & sô-cô-la chip',
      bio: 'Bạn thân của Thỏ Đầu Bếp trong chiếc hộp bánh quy hồng.',
      skills: ['Cuộn Tròn Bánh Quy', 'Hương Bơ Thơm Lừng'],
      evolutionNames: ['Nhím Bơ Nhỏ', 'Nhím Bánh Quy', 'Lãnh Chúa Nhím Hạnh Nhân'],
    },
  },

  // ===========================================================================
  // 2. NỘI THẤT TRANG TRÍ NHÀ CỬA (PASTEL HOME FURNITURE) — 15 MÓN
  // ===========================================================================
  {
    id: 'gacha-furn-carousel-mini',
    code: 'FN-01',
    name: 'Đu Quay Ngựa Gỗ Mini Phòng Ngủ',
    emoji: '🎠',
    category: 'furniture',
    rarity: 'Huyền Thoại',
    tagline: 'Nội thất Huyền Thoại · Vòng xoay ngựa gỗ phát nhạc & ánh đèn pastel tự xoay',
    description:
      'Mô hình vòng đu quay ngựa gỗ Little Twin Stars thu nhỏ đặt giữa phòng ngủ, vừa xoay tròn 360° vừa tỏa ánh đèn hồng lam dịu nhẹ và tiếng hộp nhạc cổ tích.',
    accentBg: 'from-pink-100 via-purple-50 to-sky-100',
    accentBorder: 'border-pink-300',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-furn-cloud-princess-bed',
    code: 'FN-02',
    name: 'Giường Lâu Đài Mây Hồng Công Chúa',
    emoji: '🛏️',
    category: 'furniture',
    rarity: 'Huyền Thoại',
    tagline: 'Nội thất Huyền Thoại · Giường bốn cọc rèm voan ánh sao và nệm mây bông gòn',
    description:
      'Chiếc giường ngủ mang hình dáng lâu đài trên mây với khung vương miện mạ vàng hồng, rèm lụa đính pha lê và chiếc nệm êm như nằm giữa tầng mây cổ tích.',
    accentBg: 'from-rose-100 via-pink-50 to-purple-100',
    accentBorder: 'border-rose-300',
    accentColor: '#f43f5e',
  },
  {
    id: 'gacha-furn-choco-fountain',
    code: 'FN-03',
    name: 'Đài Phun Nước Chocolate Pha Lê',
    emoji: '⛲',
    category: 'furniture',
    rarity: 'Huyền Thoại',
    tagline: 'Nội thất Huyền Thoại · Thác sô-cô-la hồng dâu chảy tràn 3 tầng pha lê',
    description:
      'Đài phun nước 3 tầng bằng pha lê chạm khắc hoa hồng, nơi dòng chocolate dâu tây hồng phấn tuôn chảy không ngừng và tỏa hương thơm ngọt khắp căn phòng.',
    accentBg: 'from-amber-100 via-pink-50 to-rose-100',
    accentBorder: 'border-amber-300',
    accentColor: '#d97706',
  },
  {
    id: 'gacha-furn-ballerina-cabinet',
    code: 'FN-04',
    name: 'Tủ Nhạc Hộp Ballerina Cổ Điển',
    emoji: '🩰',
    category: 'furniture',
    rarity: 'Huyền Thoại',
    tagline: 'Nội thất Huyền Thoại · Tủ trưng bày gỗ sồi trắng kèm bé ma vũ công xoay tròn',
    description:
      'Chiếc tủ kệ cổ điển khảm ngọc trai tím pastel, tầng trên cùng đặt hộp nhạc mở nắp với vũ công ba-lê xoay tròn mỗi khi có người bước vào phòng.',
    accentBg: 'from-violet-100 via-purple-50 to-pink-100',
    accentBorder: 'border-violet-300',
    accentColor: '#7c3aed',
  },
  {
    id: 'gacha-furn-macaron-tea-table',
    code: 'FN-05',
    name: 'Bàn Trà Bánh Macaron 3 Tầng',
    emoji: '🫖',
    category: 'furniture',
    rarity: 'Sử Thi',
    tagline: 'Nội thất Sử Thi · Bàn trà tròn hình bánh macaron kèm tháp bánh 3 tầng',
    description:
      'Bộ bàn trà chiều pastel với mặt bàn kính chạm hoa văn ren vàng và khay bánh 3 tầng luôn đầy ắp macaron, cupcake và ấm trà sứ hoa hồng.',
    accentBg: 'from-pink-50 to-amber-50',
    accentBorder: 'border-pink-300',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-furn-teddy-sofa',
    code: 'FN-06',
    name: 'Ghế Sofa Gấu Bông Khổng Lồ',
    emoji: '🧸',
    category: 'furniture',
    rarity: 'Sử Thi',
    tagline: 'Nội thất Sử Thi · Ghế sofa nhung mịn hình vòng tay gấu phù thủy Teddy',
    description:
      'Chiếc sofa đôi bọc nhung kem bơ với phần tựa lưng là chú gấu bông khổng lồ đội mũ phù thủy tím luôn dang tay ôm trọn người ngồi.',
    accentBg: 'from-amber-50 to-purple-50',
    accentBorder: 'border-amber-300',
    accentColor: '#9333ea',
  },
  {
    id: 'gacha-furn-shooting-star-chandelier',
    code: 'FN-07',
    name: 'Đèn Chùm Sao Băng Lấp Lánh',
    emoji: '🪔',
    category: 'furniture',
    rarity: 'Sử Thi',
    tagline: 'Nội thất Sử Thi · Đèn chùm pha lê treo những ngôi sao và mặt trăng phát sáng',
    description:
      'Chiếc đèn chùm trần nhà kết từ hàng trăm hạt pha lê hình giọt sương và ngôi sao vàng, chiếu lên tường phòng những dải ngân hà lung linh.',
    accentBg: 'from-yellow-50 to-sky-50',
    accentBorder: 'border-amber-300',
    accentColor: '#eab308',
  },
  {
    id: 'gacha-furn-sakura-bookshelf',
    code: 'FN-08',
    name: 'Kệ Sách Phép Thuật Hoa Anh Đào',
    emoji: '📚',
    category: 'furniture',
    rarity: 'Sử Thi',
    tagline: 'Nội thất Sử Thi · Tủ sách gỗ hồng phấn có cánh hoa anh đào bay lượn',
    description:
      'Kệ sách 4 tầng chạm khắc cành hoa anh đào nổi, nơi lưu giữ những cuốn sổ công thức bánh ngọt và truyện cổ tích phát sáng trong bóng tối.',
    accentBg: 'from-rose-50 to-pink-100',
    accentBorder: 'border-rose-300',
    accentColor: '#f43f5e',
  },
  {
    id: 'gacha-furn-strawberry-heart-rug',
    code: 'FN-09',
    name: 'Thảm Nhung Trái Tim Dâu Tây',
    emoji: '💗',
    category: 'furniture',
    rarity: 'Hiếm',
    tagline: 'Nội thất Hiếm · Thảm lông cừu mềm mịn viền bèo ren trắng cổ tích',
    description:
      'Tấm thảm trải sàn hình trái tim màu hồng dâu tây với lớp lông dày êm ái và đường viền ren kem bơ giúp căn phòng bừng sáng.',
    accentBg: 'from-pink-50 to-rose-50',
    accentBorder: 'border-pink-200',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-furn-bunny-ear-mirror',
    code: 'FN-10',
    name: 'Gương Soi Tai Thỏ Đính Nơ',
    emoji: '🪞',
    category: 'furniture',
    rarity: 'Hiếm',
    tagline: 'Nội thất Hiếm · Gương toàn thân khung tai thỏ trắng đính nơ lụa hồng',
    description:
      'Chiếc gương trang điểm toàn thân có đôi tai thỏ bầu bĩnh phía trên cùng dải đèn LED ánh trăng dịu mắt quanh viền gương.',
    accentBg: 'from-purple-50 to-pink-50',
    accentBorder: 'border-purple-200',
    accentColor: '#a855f7',
  },
  {
    id: 'gacha-furn-glowing-mushroom-pot',
    code: 'FN-11',
    name: 'Chậu Cây Nấm Phát Sáng Pastel',
    emoji: '🍄',
    category: 'furniture',
    rarity: 'Hiếm',
    tagline: 'Nội thất Hiếm · Tiểu cảnh nấm pha lê phát sáng đổi màu theo nhạc',
    description:
      'Chậu sứ trắng trồng 3 cây nấm kẹo ngọt sắc hồng, lam và tím luôn phát ra ánh sáng đom đóm ấm áp ở góc bàn làm việc.',
    accentBg: 'from-sky-50 to-purple-50',
    accentBorder: 'border-sky-200',
    accentColor: '#0284c7',
  },
  {
    id: 'gacha-furn-moon-pendulum-clock',
    code: 'FN-12',
    name: 'Đồng Hồ Quả Lắc Cung Trăng',
    emoji: '🕰️',
    category: 'furniture',
    rarity: 'Hiếm',
    tagline: 'Nội thất Hiếm · Quả lắc hình ngôi sao đung đưa dưới vầng trăng khuyết',
    description:
      'Đồng hồ treo tường màu tím lavender với quả lắc ngôi sao vàng lắc lư nhịp nhàng và điểm chuông bằng giai điệu hộp nhạc mỗi giờ.',
    accentBg: 'from-violet-50 to-indigo-50',
    accentBorder: 'border-violet-200',
    accentColor: '#7c3aed',
  },
  {
    id: 'gacha-furn-croissant-cushion',
    code: 'FN-13',
    name: 'Gối Ôm Bánh Sừng Bò Bơ',
    emoji: '🥐',
    category: 'furniture',
    rarity: 'Thường',
    tagline: 'Nội thất Thường · Gối bông mềm xốp hình chiếc bánh croissant vàng ươm',
    description:
      'Chiếc gối tựa lưng đặt trên ghế sofa hoặc giường ngủ, vừa êm vừa nhìn ngon mắt như bánh sừng bò mới nướng.',
    accentBg: 'from-amber-50 to-yellow-50',
    accentBorder: 'border-amber-200',
    accentColor: '#d97706',
  },
  {
    id: 'gacha-furn-mini-star-lamp',
    code: 'FN-14',
    name: 'Đèn Ngủ Sao Nhỏ Ấm Áp',
    emoji: '🌟',
    category: 'furniture',
    rarity: 'Thường',
    tagline: 'Nội thất Thường · Đèn để bàn hình ngôi sao mỉm cười tỏa sáng dịu nhẹ',
    description:
      'Chiếc đèn ngủ mini đặt đầu giường giúp xua tan bóng tối và mang lại những giấc mơ ngọt ngào.',
    accentBg: 'from-yellow-50 to-amber-50',
    accentBorder: 'border-yellow-200',
    accentColor: '#eab308',
  },
  {
    id: 'gacha-furn-tulip-milk-vase',
    code: 'FN-15',
    name: 'Bình Hoa Tulip Kem Sữa',
    emoji: '🌷',
    category: 'furniture',
    rarity: 'Thường',
    tagline: 'Nội thất Thường · Bình gốm sứ trắng cắm những bông hoa tulip hồng phấn',
    description:
      'Bình hoa nhỏ xinh đặt trên bàn trà giúp không gian căn phòng luôn tươi tắn và tràn ngập sắc xuân.',
    accentBg: 'from-rose-50 to-pink-50',
    accentBorder: 'border-rose-200',
    accentColor: '#f43f5e',
  },

  // ===========================================================================
  // 3. VẬT PHẨM HIẾM & BẢO VẬT (RARE BAKERY ITEMS) — 15 MÓN
  // ===========================================================================
  {
    id: 'gacha-item-rosie-star-wand',
    code: 'IT-01',
    name: 'Đũa Phép Ngôi Sao Rosie',
    emoji: '🪄',
    category: 'item',
    rarity: 'Huyền Thoại',
    tagline: 'Vật phẩm Huyền Thoại · Đũa phép ngôi sao vàng của Gấu Phù Thủy Rosie',
    description:
      'Cây đũa phép bằng gỗ sồi gắn ngôi sao pha lê phát sáng rực rỡ. Mỗi lần vung nhẹ sẽ triệu hồi cơn mưa bụi sao và kẹo ngọt lấp lánh khắp tiệm bánh.',
    accentBg: 'from-amber-100 via-purple-50 to-pink-100',
    accentBorder: 'border-amber-400',
    accentColor: '#f59e0b',
  },
  {
    id: 'gacha-item-moon-bunny-snowglobe',
    code: 'IT-02',
    name: 'Quả Cầu Tuyết Thỏ Cung Trăng',
    emoji: '🔮',
    category: 'item',
    rarity: 'Huyền Thoại',
    tagline: 'Vật phẩm Huyền Thoại · Quả cầu pha lê chứa vầng trăng khuyết & gia đình thỏ bông',
    description:
      'Bảo vật trưng bày độc bản với những bông tuyết ánh sao không bao giờ ngừng rơi quanh chiếc giỏ thỏ đung đưa dưới vầng trăng tím hồng.',
    accentBg: 'from-violet-100 via-pink-50 to-sky-100',
    accentBorder: 'border-violet-300',
    accentColor: '#8b5cf6',
  },
  {
    id: 'gacha-item-dream-bakery-crown',
    code: 'IT-03',
    name: 'Vương Miện Pha Lê Tiệm Bánh Giấc Mơ',
    emoji: '👑',
    category: 'item',
    rarity: 'Huyền Thoại',
    tagline: 'Vật phẩm Huyền Thoại · Biểu tượng tối cao của Chủ Tiệm Bánh Giấc Mơ',
    description:
      'Chiếc vương miện khảm ngọc bích hồng, kim cương ánh sao và biểu tượng trái tim Aoi lấp lánh, chứng nhận danh hiệu Bậc Thầy Giấc Mơ Ngọt Ngào.',
    accentBg: 'from-pink-100 via-amber-50 to-rose-100',
    accentBorder: 'border-pink-400',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-item-twinstars-musicbox',
    code: 'IT-04',
    name: 'Hộp Nhạc Cổ Tích Twin Stars',
    emoji: '🎶',
    category: 'item',
    rarity: 'Huyền Thoại',
    tagline: 'Vật phẩm Huyền Thoại · Hộp nhạc xoay vòng kỳ lân phát bản giao hưởng giấc mơ',
    description:
      'Chiếc hộp nhạc mạ vàng trắng khắc dòng chữ Happy Little Twin Stars, khi lên dây cót sẽ ngân vang khúc nhạc ru êm dịu nhất thế gian.',
    accentBg: 'from-sky-100 via-pink-50 to-amber-50',
    accentBorder: 'border-sky-300',
    accentColor: '#0284c7',
  },
  {
    id: 'gacha-item-galletitas-tin-box',
    code: 'IT-05',
    name: 'Hộp Thiếc Bánh Quy Galletitas Hồng',
    emoji: '🍪',
    category: 'item',
    rarity: 'Sử Thi',
    tagline: 'Vật phẩm Sử Thi · Hộp thiếc tròn màu hồng phấn đầy ắp bánh quy gấu bơ',
    description:
      'Hộp bánh quy kỷ niệm do chính tay Thỏ Đầu Bếp nướng, bên trong gồm 9 vị bánh quy bơ hạnh nhân, sô-cô-la và mứt dâu.',
    accentBg: 'from-pink-50 to-rose-100',
    accentBorder: 'border-pink-300',
    accentColor: '#f43f5e',
  },
  {
    id: 'gacha-item-starlight-hourglass',
    code: 'IT-06',
    name: 'Lọ Cát Thời Gian Ánh Sao',
    emoji: '⏳',
    category: 'item',
    rarity: 'Sử Thi',
    tagline: 'Vật phẩm Sử Thi · Đồng hồ cát pha lê chảy những hạt bụi sao cầu vồng',
    description:
      'Mỗi hạt cát rơi xuống bên trong lọ pha lê đều biến thành một điều ước ngọt ngào được lưu giữ mãi mãi trong Tiệm Bánh.',
    accentBg: 'from-purple-50 to-amber-50',
    accentBorder: 'border-purple-300',
    accentColor: '#9333ea',
  },
  {
    id: 'gacha-item-rainbow-windchime',
    code: 'IT-07',
    name: 'Chuông Gió Pha Lê Đổi Màu',
    emoji: '🎐',
    category: 'item',
    rarity: 'Sử Thi',
    tagline: 'Vật phẩm Sử Thi · Chuông gió thủy tinh tự động chuyển sắc pastel theo làn gió',
    description:
      'Treo trước hiên tiệm bánh để mỗi khi gió thổi qua, tiếng chuông ngân leng keng lại gọi những vị khách đáng yêu ghé thăm.',
    accentBg: 'from-sky-50 to-pink-50',
    accentBorder: 'border-sky-300',
    accentColor: '#0ea5e9',
  },
  {
    id: 'gacha-item-golden-recipe-tome',
    code: 'IT-08',
    name: 'Sổ Tay Công Thức Bí Truyền Hoàng Kim',
    emoji: '📖',
    category: 'item',
    rarity: 'Sử Thi',
    tagline: 'Vật phẩm Sử Thi · Ghi chép 100 công thức bánh ngọt và trà sữa thần kỳ',
    description:
      'Cuốn sổ bìa nhung hồng đóng khóa vàng, lưu giữ bí quyết pha chế những món bánh phát sáng chỉ có tại Tiệm Bánh Giấc Mơ.',
    accentBg: 'from-amber-50 to-rose-50',
    accentBorder: 'border-amber-300',
    accentColor: '#d97706',
  },
  {
    id: 'gacha-item-golden-boba-bottle',
    code: 'IT-09',
    name: 'Bình Trà Sữa Trân Châu Hoàng Kim',
    emoji: '🧋',
    category: 'item',
    rarity: 'Hiếm',
    tagline: 'Vật phẩm Hiếm · Bình pha lê tai gấu đựng trà sữa kem phô mai trân châu vàng',
    description:
      'Thức uống đặc chế hạng sang với lớp kem phô mai béo ngậy và những viên trân châu mật ong óng ánh như ngọc.',
    accentBg: 'from-amber-50 to-yellow-50',
    accentBorder: 'border-amber-200',
    accentColor: '#ca8a04',
  },
  {
    id: 'gacha-item-konpeito-star-jar',
    code: 'IT-10',
    name: 'Hũ Kẹo Sao Konpeito Cầu Vồng',
    emoji: '🍬',
    category: 'item',
    rarity: 'Hiếm',
    tagline: 'Vật phẩm Hiếm · Lọ thủy tinh thắt nơ chứa đầy kẹo sao 7 màu lấp lánh',
    description:
      'Món quà kỷ niệm ngọt lịm được kết tinh từ đường phèn nguyên chất và ánh sao đêm.',
    accentBg: 'from-pink-50 to-sky-50',
    accentBorder: 'border-pink-200',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-item-moonlight-wish-card',
    code: 'IT-11',
    name: 'Thẻ Bài Ước Nguyện Ánh Trăng',
    emoji: '🎴',
    category: 'item',
    rarity: 'Hiếm',
    tagline: 'Vật phẩm Hiếm · Tấm thiệp mạ kim tuyến bạc ghi lời chúc may mắn',
    description:
      'Tấm thẻ phép thuật giúp nhân đôi niềm vui mỗi khi mở hộp quà hoặc khám phá các khu vực trong Góc Giải Trí.',
    accentBg: 'from-indigo-50 to-purple-50',
    accentBorder: 'border-indigo-200',
    accentColor: '#6366f1',
  },
  {
    id: 'gacha-item-rose-macaron-box',
    code: 'IT-12',
    name: 'Hộp Bánh Macaron Hoa Hồng',
    emoji: '🧁',
    category: 'item',
    rarity: 'Hiếm',
    tagline: 'Vật phẩm Hiếm · Hộp quà thắt ruy-băng lụa gồm 6 chiếc macaron cánh hoa hồng',
    description:
      'Vỏ bánh giòn xốp kết hợp nhân kem hoa hồng Đà Lạt và mứt vải thiều thanh mát.',
    accentBg: 'from-rose-50 to-pink-50',
    accentBorder: 'border-rose-200',
    accentColor: '#e11d48',
  },
  {
    id: 'gacha-item-smiling-bear-cookie',
    code: 'IT-13',
    name: 'Bánh Quy Gấu Cười Giòn Tan',
    emoji: '🐻',
    category: 'item',
    rarity: 'Thường',
    tagline: 'Vật phẩm Thường · Bánh quy bơ khuôn mặt gấu mỉm cười ngọt ngào',
    description: 'Món ăn vặt yêu thích của mọi Linh Thú trong tiệm bánh.',
    accentBg: 'from-amber-50 to-orange-50',
    accentBorder: 'border-amber-200',
    accentColor: '#d97706',
  },
  {
    id: 'gacha-item-strawberry-heart-lollipop',
    code: 'IT-14',
    name: 'Kẹo Mút Trái Tim Dâu Tây',
    emoji: '🍭',
    category: 'item',
    rarity: 'Thường',
    tagline: 'Vật phẩm Thường · Kẹo mút đường phèn trong suốt hình trái tim hồng',
    description: 'Viên kẹo mút ngọt dịu làm bừng sáng tâm trạng mỗi ngày.',
    accentBg: 'from-pink-50 to-rose-50',
    accentBorder: 'border-pink-200',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-item-honey-egg-tart',
    code: 'IT-15',
    name: 'Bánh Tart Trứng Mật Ong',
    emoji: '🥧',
    category: 'item',
    rarity: 'Thường',
    tagline: 'Vật phẩm Thường · Lớp vỏ ngàn lớp giòn rụm cùng nhân kem trứng béo thơm',
    description: 'Chiếc bánh tart nóng hổi vừa lấy ra từ lò nướng Tiệm Bánh Giấc Mơ.',
    accentBg: 'from-yellow-50 to-amber-50',
    accentBorder: 'border-yellow-200',
    accentColor: '#ca8a04',
  },

  // ===========================================================================
  // 4. PHỤ KIỆN KAWAII PASTEL (CUTE ACCESSORIES) — 15 MÓN
  // ===========================================================================
  {
    id: 'gacha-acc-crystal-angel-wings',
    code: 'AC-01',
    name: 'Đôi Cánh Thiên Thần Pha Lê Hồng',
    emoji: '🪽',
    category: 'accessory',
    rarity: 'Huyền Thoại',
    tagline: 'Phụ kiện Huyền Thoại · Đôi cánh lông vũ pha lê hồng phát sáng sau lưng',
    description:
      'Phụ kiện cao cấp nhất của Tiệm Bánh Giấc Mơ! Khi trang bị cho Linh Thú hoặc chủ tiệm, đôi cánh sẽ nhẹ nhàng vỗ nhịp và rắc những hạt lông vũ ánh sao.',
    accentBg: 'from-pink-100 via-rose-50 to-purple-100',
    accentBorder: 'border-pink-400',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-acc-starlight-rose-tiara',
    code: 'AC-02',
    name: 'Vương Miện Hoa Hồng Ánh Sao',
    emoji: '👑',
    category: 'accessory',
    rarity: 'Huyền Thoại',
    tagline: 'Phụ kiện Huyền Thoại · Vương miện kết từ hoa hồng pastel và ngọc trai tím',
    description:
      'Lấy cảm hứng từ vòng đu quay Vintage Rose, chiếc vương miện mang vẻ đẹp cổ điển quý phái với viên ngọc trái tim tím ở chính giữa.',
    accentBg: 'from-purple-100 via-pink-50 to-amber-100',
    accentBorder: 'border-purple-300',
    accentColor: '#9333ea',
  },
  {
    id: 'gacha-acc-wizard-teddy-cape',
    code: 'AC-03',
    name: 'Áo Choàng Phù Thủy Gấu Teddy',
    emoji: '🧥',
    category: 'accessory',
    rarity: 'Huyền Thoại',
    tagline: 'Phụ kiện Huyền Thoại · Áo choàng nhung tím thêu sao vàng và mũ chóp phép thuật',
    description:
      'Bộ trang phục phù thủy ngọt ngào giống hệt chú gấu Rosie trong hộp quà phép thuật, giúp tăng vẻ đáng yêu và thần thái bí ẩn.',
    accentBg: 'from-violet-100 via-indigo-50 to-pink-100',
    accentBorder: 'border-violet-300',
    accentColor: '#7c3aed',
  },
  {
    id: 'gacha-acc-rainbow-candy-halo',
    code: 'AC-04',
    name: 'Vòng Hào Quang Cầu Vồng Kẹo Ngọt',
    emoji: '🌈',
    category: 'accessory',
    rarity: 'Huyền Thoại',
    tagline: 'Phụ kiện Huyền Thoại · Vòng hào quang 7 sắc lơ lửng kèm ngôi sao xoay tròn',
    description:
      'Vòng hào quang ánh sáng pastel lơ lửng phía trên đầu, tỏa ra những bong bóng kẹo ngọt và ngôi sao nhỏ lấp lánh.',
    accentBg: 'from-sky-100 via-pink-50 to-yellow-100',
    accentBorder: 'border-sky-300',
    accentColor: '#0284c7',
  },
  {
    id: 'gacha-acc-velvet-silver-bell-bow',
    code: 'AC-05',
    name: 'Nơ Nhung Đính Chuông Bạc Leng Keng',
    emoji: '🎀',
    category: 'accessory',
    rarity: 'Sử Thi',
    tagline: 'Phụ kiện Sử Thi · Chiếc nơ nhung hồng phấn đính chuông bạc ngân vang',
    description:
      'Mỗi bước đi đều phát ra tiếng chuông leng keng trong trẻo xua tan mọi muộn phiền.',
    accentBg: 'from-pink-50 to-rose-100',
    accentBorder: 'border-pink-300',
    accentColor: '#f43f5e',
  },
  {
    id: 'gacha-acc-strawberry-bunny-bag',
    code: 'AC-06',
    name: 'Túi Đeo Chéo Thỏ Dâu Tây',
    emoji: '👜',
    category: 'accessory',
    rarity: 'Sử Thi',
    tagline: 'Phụ kiện Sử Thi · Túi bông đeo chéo hình bé thỏ ôm trái dâu tây đỏ mọng',
    description:
      'Chiếc túi nhỏ xinh dùng để đựng kẹo sao Konpeito và những tấm thiệp chúc mừng trong tiệm bánh.',
    accentBg: 'from-rose-50 to-pink-100',
    accentBorder: 'border-rose-300',
    accentColor: '#e11d48',
  },
  {
    id: 'gacha-acc-golden-star-chef-beret',
    code: 'AC-07',
    name: 'Mũ Beret Bếp Trưởng Sao Vàng',
    emoji: '👩‍🍳',
    category: 'accessory',
    rarity: 'Sử Thi',
    tagline: 'Phụ kiện Sử Thi · Mũ nồi trắng kem thêu huy hiệu ngôi sao vàng Tiệm Bánh',
    description:
      'Chiếc mũ danh dự dành cho Bếp Trưởng Bánh Ngọt và các bé Linh Thú phụ bếp.',
    accentBg: 'from-amber-50 to-yellow-100',
    accentBorder: 'border-amber-300',
    accentColor: '#d97706',
  },
  {
    id: 'gacha-acc-crystal-heart-glasses',
    code: 'AC-08',
    name: 'Kính Mắt Trái Tim Pha Lê Tím',
    emoji: '🕶️',
    category: 'accessory',
    rarity: 'Sử Thi',
    tagline: 'Phụ kiện Sử Thi · Gọng kính vàng hồng đính ngọc trai cùng tròng kính tim pastel',
    description:
      'Khi đeo chiếc kính này, mọi khung cảnh xung quanh đều rực rỡ sắc hồng tím mộng mơ.',
    accentBg: 'from-purple-50 to-pink-50',
    accentBorder: 'border-purple-300',
    accentColor: '#a855f7',
  },
  {
    id: 'gacha-acc-moonlight-pearl-collar',
    code: 'AC-09',
    name: 'Vòng Cổ Ngọc Trai Ánh Trăng',
    emoji: '📿',
    category: 'accessory',
    rarity: 'Hiếm',
    tagline: 'Phụ kiện Hiếm · Chuỗi ngọc trai trắng ánh xà cừ đính mặt dây chuyền trăng khuyết',
    description:
      'Món trang sức thanh lịch tôn lên vẻ quý tộc cho chủ nhân và các bé Linh Thú.',
    accentBg: 'from-slate-50 to-purple-50',
    accentBorder: 'border-purple-200',
    accentColor: '#7c3aed',
  },
  {
    id: 'gacha-acc-double-sakura-hairpin',
    code: 'AC-10',
    name: 'Kẹp Tóc Hoa Anh Đào Kép',
    emoji: '🌸',
    category: 'accessory',
    rarity: 'Hiếm',
    tagline: 'Phụ kiện Hiếm · Kẹp tóc hai bông hoa anh đào năm cánh đính nhụy pha lê',
    description:
      'Mang lại nét dịu dàng như làn gió mùa xuân mỗi khi cài lên mái tóc.',
    accentBg: 'from-pink-50 to-rose-50',
    accentBorder: 'border-pink-200',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-acc-cream-wool-scarf',
    code: 'AC-11',
    name: 'Khăn Choàng Len Kem Sữa',
    emoji: '🧣',
    category: 'accessory',
    rarity: 'Hiếm',
    tagline: 'Phụ kiện Hiếm · Khăn len đan tay mềm mịn thêu hình chiếc bánh cupcake nhỏ',
    description:
      'Giữ ấm cổ trong những ngày đông tuyết rơi bên quả cầu tuyết Giáng Sinh.',
    accentBg: 'from-amber-50 to-orange-50',
    accentBorder: 'border-amber-200',
    accentColor: '#d97706',
  },
  {
    id: 'gacha-acc-pink-velvet-cat-ears',
    code: 'AC-12',
    name: 'Băng Đô Tai Mèo Nhung Hồng',
    emoji: '🐱',
    category: 'accessory',
    rarity: 'Hiếm',
    tagline: 'Phụ kiện Hiếm · Băng đô tai mèo bọc nhung hồng phấn kèm nơ ren trắng',
    description:
      'Biến bất kỳ ai đội lên cũng trở nên dễ thương gấp mười lần.',
    accentBg: 'from-rose-50 to-pink-50',
    accentBorder: 'border-rose-200',
    accentColor: '#f43f5e',
  },
  {
    id: 'gacha-acc-mini-star-badge',
    code: 'AC-13',
    name: 'Huy Hiệu Ngôi Sao Nhỏ',
    emoji: '⭐',
    category: 'accessory',
    rarity: 'Thường',
    tagline: 'Phụ kiện Thường · Huy hiệu cài áo hình ngôi sao mỉm cười lấp lánh',
    description: 'Huy hiệu kỷ niệm dành cho khách hàng thân thiết của Tiệm Bánh Giấc Mơ.',
    accentBg: 'from-yellow-50 to-amber-50',
    accentBorder: 'border-yellow-200',
    accentColor: '#ca8a04',
  },
  {
    id: 'gacha-acc-polka-wrist-bow',
    code: 'AC-14',
    name: 'Nơ Cổ Tay Chấm Bi Hồng',
    emoji: '🎗️',
    category: 'accessory',
    rarity: 'Thường',
    tagline: 'Phụ kiện Thường · Dải ruy-băng chấm bi buộc cổ tay xinh xắn',
    description: 'Phụ kiện nhỏ gọn mang phong cách kawaii ngọt ngào.',
    accentBg: 'from-pink-50 to-rose-50',
    accentBorder: 'border-pink-200',
    accentColor: '#ec4899',
  },
  {
    id: 'gacha-acc-lucky-mini-bell',
    code: 'AC-15',
    name: 'Chuông Nhỏ May Mắn',
    emoji: '🔔',
    category: 'accessory',
    rarity: 'Thường',
    tagline: 'Phụ kiện Thường · Chiếc lục lạc vàng nhỏ gắn trên cổ áo hoặc túi xách',
    description: 'Ngân vang âm thanh vui tai báo hiệu điều lành sắp tới.',
    accentBg: 'from-amber-50 to-yellow-50',
    accentBorder: 'border-amber-200',
    accentColor: '#d97706',
  },
];

export const KAWAII_GACHA_POOL_BY_ID = new Map<string, KawaiiGachaPoolItem>(
  KAWAII_GACHA_POOL.map((item) => [item.id, item])
);

export const PITY_THRESHOLD_UR = 20;

export function getBannerPool(bannerId: KawaiiGachaBannerId): KawaiiGachaPoolItem[] {
  if (bannerId === 'banner-spirit') {
    return KAWAII_GACHA_POOL.filter((it) => it.category === 'spirit');
  }
  if (bannerId === 'banner-furniture') {
    return KAWAII_GACHA_POOL.filter((it) => it.category === 'furniture');
  }
  if (bannerId === 'banner-rare-item') {
    return KAWAII_GACHA_POOL.filter((it) => it.category === 'item');
  }
  if (bannerId === 'banner-accessory') {
    return KAWAII_GACHA_POOL.filter((it) => it.category === 'accessory');
  }
  return KAWAII_GACHA_POOL;
}

export function rollSingleGachaItem(opts: {
  bannerId: KawaiiGachaBannerId;
  currentPity: number;
  forceMinRarity?: 'Sử Thi' | 'Huyền Thoại';
}): { item: KawaiiGachaPoolItem; nextPity: number; triggeredPity: boolean } {
  const pool = getBannerPool(opts.bannerId);
  const nextCount = opts.currentPity + 1;

  // Hard pity at 20 pulls -> guaranteed Huyền Thoại
  let targetRarity: InventoryItem['rarity'];
  let triggeredPity = false;

  if (nextCount >= PITY_THRESHOLD_UR || opts.forceMinRarity === 'Huyền Thoại') {
    targetRarity = 'Huyền Thoại';
    triggeredPity = nextCount >= PITY_THRESHOLD_UR;
  } else {
    const roll = Math.random() * 100;
    if (roll < 6) {
      targetRarity = 'Huyền Thoại';
    } else if (roll < 28) {
      targetRarity = 'Sử Thi';
    } else if (roll < 70) {
      targetRarity = 'Hiếm';
    } else {
      targetRarity = 'Thường';
    }

    if (
      opts.forceMinRarity === 'Sử Thi' &&
      targetRarity !== 'Huyền Thoại' &&
      targetRarity !== 'Sử Thi'
    ) {
      targetRarity = 'Sử Thi';
    }
  }

  let candidates = pool.filter((it) => it.rarity === targetRarity);
  if (candidates.length === 0) {
    // Fallback if a banner (like Spirit banner) doesn't have 'Thường'
    candidates = pool.filter((it) => it.rarity === 'Hiếm');
  }
  if (candidates.length === 0) {
    candidates = pool;
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  const finalPity = chosen.rarity === 'Huyền Thoại' ? 0 : nextCount;

  return {
    item: chosen,
    nextPity: finalPity,
    triggeredPity,
  };
}

export function createSpiritPetFromGachaItem(
  item: KawaiiGachaPoolItem
): Omit<SpiritPet, 'id' | 'adoptedAt'> | null {
  if (item.category !== 'spirit' || !item.spiritSpec) return null;
  return {
    name: item.name,
    species: item.spiritSpec.species,
    element: item.spiritSpec.element,
    emoji: item.emoji,
    level: 1,
    exp: 0,
    hunger: 95,
    mood: 100,
    affection: 85,
    skills: item.spiritSpec.skills,
    accessories: [],
    evolutionStage: 1,
    favorite: item.rarity === 'Huyền Thoại',
    color: item.spiritSpec.color,
    personality: item.spiritSpec.personality,
    habitat: item.spiritSpec.habitat,
    favoriteFood: item.spiritSpec.favoriteFood,
    bio: item.spiritSpec.bio,
    rarity: item.rarity,
    category: 'Côn Trùng & Kỳ Bí',
    evolutionNames: item.spiritSpec.evolutionNames,
  };
}

export const LOCAL_GACHA_STATE_KEY = 'tbgm_kawaii_gacha_pavilion_v1';

export interface PersistedGachaState {
  pityCounter: number;
  totalPulls: number;
  unlockedIds: string[];
  history: KawaiiGachaPullRecord[];
  dailyFreeCoinsDate?: string;
}

export function readPersistedGachaState(): PersistedGachaState {
  if (typeof window === 'undefined') {
    return { pityCounter: 0, totalPulls: 0, unlockedIds: [], history: [] };
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_GACHA_STATE_KEY);
    if (!raw) {
      return { pityCounter: 0, totalPulls: 0, unlockedIds: [], history: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedGachaState>;
    return {
      pityCounter: typeof parsed.pityCounter === 'number' ? Math.max(0, parsed.pityCounter) : 0,
      totalPulls: typeof parsed.totalPulls === 'number' ? Math.max(0, parsed.totalPulls) : 0,
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 60) : [],
      dailyFreeCoinsDate:
        typeof parsed.dailyFreeCoinsDate === 'string' ? parsed.dailyFreeCoinsDate : undefined,
    };
  } catch {
    return { pityCounter: 0, totalPulls: 0, unlockedIds: [], history: [] };
  }
}

export function writePersistedGachaState(state: PersistedGachaState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LOCAL_GACHA_STATE_KEY,
      JSON.stringify({
        ...state,
        history: state.history.slice(0, 60),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export const KAWAII_GACHA_CATEGORY_META: Record<
  KawaiiGachaRewardCategory,
  { label: string; shortLabel: string; emoji: string; pillBg: string; pillText: string }
> = {
  spirit: {
    label: 'Linh Thú Độc Quyền',
    shortLabel: 'Linh Thú',
    emoji: '🦄',
    pillBg: 'bg-purple-100 border-purple-300',
    pillText: 'text-purple-950',
  },
  furniture: {
    label: 'Nội Thất Nhà Cửa',
    shortLabel: 'Nội Thất',
    emoji: '🎠',
    pillBg: 'bg-amber-100 border-amber-300',
    pillText: 'text-amber-950',
  },
  item: {
    label: 'Vật Phẩm Hiếm',
    shortLabel: 'Vật Phẩm',
    emoji: '🪄',
    pillBg: 'bg-sky-100 border-sky-300',
    pillText: 'text-sky-950',
  },
  accessory: {
    label: 'Phụ Kiện Kawaii',
    shortLabel: 'Phụ Kiện',
    emoji: '🎀',
    pillBg: 'bg-pink-100 border-pink-300',
    pillText: 'text-pink-950',
  },
};

export const KAWAII_GACHA_RARITY_STYLE_MAP: Record<
  InventoryItem['rarity'],
  {
    stars: string;
    cardBg: string;
    borderClass: string;
    badgeBg: string;
    badgeText: string;
    glowShadow: string;
  }
> = {
  'Huyền Thoại': {
    stars: '✦✦✦✦ Huyền Thoại',
    cardBg: 'from-amber-100/95 via-pink-100/95 to-violet-100/95',
    borderClass: 'border-amber-400 ring-2 ring-pink-300/80',
    badgeBg: 'bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600',
    badgeText: 'text-white',
    glowShadow: '0 14px 34px rgba(236, 72, 153, 0.32)',
  },
  'Sử Thi': {
    stars: '★★★ Sử Thi',
    cardBg: 'from-fuchsia-50/95 via-pink-50/95 to-rose-100/95',
    borderClass: 'border-fuchsia-400',
    badgeBg: 'bg-fuchsia-600',
    badgeText: 'text-white',
    glowShadow: '0 10px 26px rgba(217, 70, 239, 0.24)',
  },
  Hiếm: {
    stars: '★★ Hiếm',
    cardBg: 'from-sky-50/95 via-indigo-50/90 to-pink-50/90',
    borderClass: 'border-sky-300',
    badgeBg: 'bg-sky-600',
    badgeText: 'text-white',
    glowShadow: '0 8px 20px rgba(14, 165, 233, 0.18)',
  },
  Thường: {
    stars: '★ Thường',
    cardBg: 'from-rose-50/95 via-white/95 to-pink-50/90',
    borderClass: 'border-rose-200',
    badgeBg: 'bg-rose-500',
    badgeText: 'text-white',
    glowShadow: '0 6px 16px rgba(244, 114, 182, 0.14)',
  },
};

export function getKawaiiGachaItemById(id?: string | null): KawaiiGachaPoolItem | null {
  if (!id) return null;
  return KAWAII_GACHA_POOL.find((it) => it.id === id) || null;
}

export function getOwnedKawaiiGachaItemIds(
  entertainment: EntertainmentState,
  extraUnlockedIds?: string[]
): Set<string> {
  const persisted = readPersistedGachaState();
  const set = new Set<string>([
    ...persisted.unlockedIds,
    ...(entertainment.kawaiiGachaUnlockedIds || []),
    ...(extraUnlockedIds || []),
  ]);

  entertainment.inventory.forEach((it) => {
    if (it.quantity > 0 && it.id.startsWith('gacha-')) {
      set.add(it.id);
    }
  });

  entertainment.spirits.forEach((sp) => {
    const matched = KAWAII_GACHA_POOL.find(
      (g) =>
        g.category === 'spirit' &&
        (g.spiritSpec?.species === sp.species || g.name === sp.name)
    );
    if (matched) set.add(matched.id);
  });

  return set;
}

export function getEquippedMainScreenGachaSetup(
  entertainment: EntertainmentState,
  ownedSetInput?: Set<string>
): {
  equippedSpiritItem: KawaiiGachaPoolItem | null;
  activeBakerySpirit: SpiritPet | null;
  equippedAccessories: KawaiiGachaPoolItem[];
  equippedFurniture: KawaiiGachaPoolItem[];
  ownedSet: Set<string>;
} {
  const ownedSet = ownedSetInput || getOwnedKawaiiGachaItemIds(entertainment);

  // 1. Spirit Pet equipped on Main Screen
  let equippedSpiritItem = getKawaiiGachaItemById(
    entertainment.equippedMainScreenGachaSpiritId
  );
  if (!equippedSpiritItem || equippedSpiritItem.category !== 'spirit') {
    // Fallback to the highest-rarity owned Gacha spirit if available
    const ownedSpirits = KAWAII_GACHA_POOL.filter(
      (it) => it.category === 'spirit' && ownedSet.has(it.id)
    );
    equippedSpiritItem = ownedSpirits[0] || null;
  }

  // Match corresponding SpiritPet from entertainment.spirits (or activeSpiritId)
  const matchedSpiritPet =
    (equippedSpiritItem
      ? entertainment.spirits.find(
          (sp) =>
            sp.species === equippedSpiritItem?.spiritSpec?.species ||
            sp.name === equippedSpiritItem?.name
        )
      : null) ||
    entertainment.spirits.find((sp) => sp.id === entertainment.activeSpiritId) ||
    entertainment.spirits[0] ||
    null;

  // 2. Equipped Kawaii Accessories (up to 3)
  const explicitAccIds = entertainment.equippedMainScreenGachaAccessoryIds;
  let equippedAccessories: KawaiiGachaPoolItem[] = [];
  if (Array.isArray(explicitAccIds)) {
    equippedAccessories = explicitAccIds
      .map((id) => getKawaiiGachaItemById(id))
      .filter((it): it is KawaiiGachaPoolItem => Boolean(it && it.category === 'accessory'))
      .slice(0, 3);
  } else {
    // Auto-select up to 3 owned accessories if user hasn't customized yet
    equippedAccessories = KAWAII_GACHA_POOL.filter(
      (it) => it.category === 'accessory' && ownedSet.has(it.id)
    ).slice(0, 3);
  }

  // 3. Equipped Kawaii Furniture & Rare Items on Main Screen Showcase (up to 3)
  const explicitFurnIds = entertainment.equippedMainScreenGachaFurnitureIds;
  let equippedFurniture: KawaiiGachaPoolItem[] = [];
  if (Array.isArray(explicitFurnIds)) {
    equippedFurniture = explicitFurnIds
      .map((id) => getKawaiiGachaItemById(id))
      .filter(
        (it): it is KawaiiGachaPoolItem =>
          Boolean(it && (it.category === 'furniture' || it.category === 'item'))
      )
      .slice(0, 3);
  } else {
    equippedFurniture = KAWAII_GACHA_POOL.filter(
      (it) => (it.category === 'furniture' || it.category === 'item') && ownedSet.has(it.id)
    ).slice(0, 3);
  }

  return {
    equippedSpiritItem,
    activeBakerySpirit: matchedSpiritPet,
    equippedAccessories,
    equippedFurniture,
    ownedSet,
  };
}

