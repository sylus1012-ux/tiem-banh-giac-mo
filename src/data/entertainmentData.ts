import type {
  CinemaMovie,
  CustomCharImage,
  DailyQuest,
  EntertainmentState,
  FarmDecorCategory,
  FarmPlot,
  FarmZoneId,
  FishSpecies,
  ForestSubLocation,
  GemstonePond,
  InventoryItem,
  KonpeitoTier,
  MusicTrack,
  PlacedFarmDecor,
  PromptItem,
  SpiritPet,
} from '../types';

import {
  SWEET_CORNER_DISTRICT,
  SWEET_CORNER_LOCATIONS,
  SWEET_DIARY_DISTRICT,
} from './sweetCornerData';
import {
  FESTIVAL_CORNER_DISTRICT,
  FESTIVAL_CORNER_LOCATIONS,
} from './seasonalFestivalData';
import { DEFAULT_POKEBALL_BAG } from './pokemonWildData';

export const HAUNTED_STREET_DISTRICT = 'Khu Phố Ma Ám' as const;
export const RAINBOW_MUSHROOM_DISTRICT = 'Rừng Nấm Pha Lê Cầu Vồng' as const;
export const RAINBOW_CANDY_EMPIRE_DISTRICT = 'Đế Quốc Kẹo Cầu Vồng' as const;
export const LOVE_DREAM_SYSTEM_DISTRICT = 'Love Dream Outfit Card System' as const;
export const GGAI_SWEET_WORLD_DISTRICT = 'Candy Wonderland' as const;

export interface EntertainmentLocation {
  id: string;
  name: string;
  district:
    | typeof SWEET_DIARY_DISTRICT
    | typeof SWEET_CORNER_DISTRICT
    | typeof FESTIVAL_CORNER_DISTRICT
    | typeof GGAI_SWEET_WORLD_DISTRICT
    | typeof HAUNTED_STREET_DISTRICT
    | typeof RAINBOW_MUSHROOM_DISTRICT
    | typeof RAINBOW_CANDY_EMPIRE_DISTRICT
    | typeof LOVE_DREAM_SYSTEM_DISTRICT
    | 'Pokemon World'
    | 'Khu Rừng Kỳ Ảo'
    | 'Góc Thú Cưng / Linh Thú'
    | 'Thị Trấn Thú Nhồi Bông'
    | 'Phố Ẩm Thực'
    | 'Góc Cửa Tiệm'
    | 'Khu Minigame May Mắn & Trí Tuệ'
    | 'Thư Giãn & Thu Hoạch';
  emoji: string;
  tagline: string;
  description: string;
  activities: string[];
  rewards: string[];
  accentColor: string;
  mode:
    | 'sweet-corner'
    | 'pokedex'
    | 'pokemon-wild'
    | 'pokemon-balls'
    | 'pokemon-notebook'
    | 'casino'
    | 'tarot'
    | 'mystery'
    | 'quiz'
    | 'farm'
    | 'fishing'
    | 'cinema'
    | 'avatar-frames'
    | 'milk-tea-shop'
    | 'magic-item-shop'
    | 'food-street'
    | 'haunted-circus'
    | 'chicken-sauce'
    | 'minigame-arcade'
    | 'board-game-cafe'
    | 'rainbow-mushroom-forest'
    | 'rainbow-candy-empire'
    | 'aikatsu-world'
    | 'ggai-sweet-world'
    | 'adventure';
  baseCoins: number;
  baseExp: number;
  dropPool: Array<{
    id: string;
    name: string;
    emoji: string;
    category: InventoryItem['category'];
    rarity: InventoryItem['rarity'];
    description: string;
  }>;
}

const RAW_ENTERTAINMENT_LOCATIONS: EntertainmentLocation[] = [
  {
    id: 'ggai-sweet-world',
    name: 'Candy Wonderland',
    district: GGAI_SWEET_WORLD_DISTRICT,
    emoji: '🌸',
    tagline: 'Candy Wonderland – A Little World of Happiness: 9 khu công viên, trọn vẹn 45 minigame, 5 loại tiền thưởng & Sweet Shop 9 gian hàng',
    description: 'Khám phá Candy Wonderland — công viên giải trí kỹ thuật số chuẩn phong cách Cute · Sweet · Pastel · Dreamy · Cozy với 45 minigame tương tác từ Daily Gift, Lucky Wheel, Creative Studio, Pet World, Puzzle, Community, Chatbot World, Seasonal Events đến Sweet Shop.',
    activities: ['Công Viên 45 Minigame (9 Khu)', 'Hệ thống 5 Tiền Thưởng', 'Sweet Shop 9 Gian Hàng'],
    rewards: ['Sweet Coins', 'Love Hearts', 'Lucky Tickets', 'Star Points', 'Event Points'],
    accentColor: '#ffe4f2',
    mode: 'ggai-sweet-world',
    baseCoins: 500,
    baseExp: 400,
    dropPool: [],
  },
  {
    id: 'de-quoc-keo-cau-vong',
    name: 'Đế Quốc Kẹo Cầu Vồng',
    district: RAINBOW_CANDY_EMPIRE_DISTRICT,
    emoji: '🌈',
    tagline: 'Gom trọn 21 góc ngọt ngào đáng yêu: Hũ Kẹo, Photobooth 4 tấm, Bánh Bento, Hộp Nhạc, Quả Cầu Tuyết, Tiệc Trà & nhiều hơn nữa',
    description: 'Vương quốc 21 góc tương tác ngọt ngào để sáng tạo, lưu kỷ niệm và nhận thưởng Dream, Candy, Star & EXP.',
    activities: ['21 góc thủ công & bếp bánh', 'Photobooth 4 tấm tải ảnh PNG', 'Hộp nhạc dây cót & Bầu trời sao băng'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#fbcfe8',
    mode: 'rainbow-candy-empire',
    baseCoins: 500,
    baseExp: 400,
    dropPool: [],
  },
  {
    id: 'rung-nam-pha-le',
    name: 'Rừng Nấm Pha Lê Cầu Vồng',
    district: RAINBOW_MUSHROOM_DISTRICT,
    emoji: '🍄',
    tagline: 'Góc 98 tính năng độc quyền riêng tư của Chủ Tiệm (Yuumi)',
    description: 'Không gian thần tiên với 98 tính năng phép thuật bảo mật riêng tư chỉ dành riêng cho Yuumi.',
    activities: ['Khám phá 98 tính năng', 'Tương tác nhận thưởng đặc biệt', 'Nhận thưởng EXP & Xu'],
    rewards: ['EXP', 'Xu Dream', 'Bào tử quý'],
    accentColor: '#ffe4ec',
    mode: 'rainbow-mushroom-forest',
    baseCoins: 888,
    baseExp: 888,
    dropPool: [],
  },
  // Xứ Sở Kẹo Que
  ...SWEET_CORNER_LOCATIONS,
  // Lễ Hội & Mùa Yêu Thương (Bốc quẻ socola 14/2, Lễ hội, Socola, Noel, 14/2, Halloween)
  ...FESTIVAL_CORNER_LOCATIONS,
  // Pokemon World (All-in-one unified portal)
  {
    id: 'pokemon-world',
    name: 'Pokemon World',
    district: 'Pokemon World',
    emoji: '⚡',
    tagline: '18 địa điểm hoang dã bắt Pokemon · Kho 29 Pokéball · Sổ Tay & Bách Khoa 1.025 loài',
    description: 'Toàn bộ thế giới Pokemon gọn gàng trong 1 cổng: ném bóng bắt Pokemon tại 18 vùng hoang dã kèm hiệu ứng ngọt ngào, quản lý kho 29 Pokéball, ghi chép Sổ Tay Huấn Luyện Viên và tra cứu Bách Khoa 1.025 loài Gen 1–9.',
    activities: ['18 Vùng Hoang Dã', 'Kho 29 Pokéball', 'Sổ Tay Pokemon', 'Bách Khoa 1.025 Loài'],
    rewards: ['Dream', 'Candy', 'Star', 'Pokemon', '29 Pokéball'],
    accentColor: '#ffe4e6',
    mode: 'pokemon-wild',
    baseCoins: 440,
    baseExp: 32,
    dropPool: [],
  },
  // Khu Rừng Kỳ Ảo
  {
    id: 'rung-nam-than-tien',
    name: 'Rừng Nấm Thần Tiên',
    district: 'Khu Rừng Kỳ Ảo',
    emoji: '🍄',
    tagline: 'Bản đồ 12 địa điểm nhỏ · Nấm phát sáng, cây cổ thụ & kho báu ẩn',
    description: 'Khám phá bản đồ 12 địa điểm nhỏ trong khu rừng nấm phép thuật để hái nấm sáng, mở rương kho báu và thu thập Item Ma Thuật.',
    activities: ['Hái nấm phát sáng', 'Khám phá gốc cây cổ thụ', 'Tìm rương thần tiên'],
    rewards: ['Dream', 'Candy', 'Star', 'Nguyên liệu', 'Item Ma Thuật'],
    accentColor: '#f3e4ff',
    mode: 'adventure',
    baseCoins: 410,
    baseExp: 25,
    dropPool: [
      { id: 'mat-glow-shroom', name: 'Nấm Phát Sáng', emoji: '🍄', category: 'ingredient', rarity: 'Thường', description: 'Loại nấm tỏa ánh hồng dịu vào ban đêm.' },
      { id: 'magic-fairy-dust', name: 'Bụi Tiên Ánh Sao', emoji: '🪄', category: 'magic', rarity: 'Hiếm', description: 'Item Ma Thuật giúp tăng may mắn nhiệm vụ.' },
    ],
  },
  {
    id: 'khu-rung-keo-deo',
    name: 'Khu Rừng Kẹo Dẻo',
    district: 'Khu Rừng Kỳ Ảo',
    emoji: '🍬',
    tagline: 'Bản đồ 12 địa điểm nhỏ · Cây kẹo ngọt, suối siro & thử thách sưu tầm',
    description: 'Khám phá 12 địa điểm nhỏ trong rừng kẹo dẻo nhiều hương vị, tìm vật phẩm ẩn dưới tán cây kẹo bông.',
    activities: ['Hái kẹo dẻo cầu vồng', 'Múc siro đào', 'Tìm viên kẹo ẩn'],
    rewards: ['Dream', 'Candy', 'Star', 'Kẹo', 'Phụ kiện'],
    accentColor: '#ffe0f0',
    mode: 'adventure',
    baseCoins: 405,
    baseExp: 24,
    dropPool: [
      { id: 'ing-gummy-bear', name: 'Kẹo Dẻo Gấu Hồng', emoji: '🧸', category: 'ingredient', rarity: 'Thường', description: 'Mềm dẻo vị dâu tây ngọt lịm.' },
      { id: 'item-sugar-ticket', name: 'Vé Lễ Hội Kẹo', emoji: '🎟️', category: 'ticket', rarity: 'Hiếm', description: 'Vé đổi thưởng tại Góc Giải Trí.' },
    ],
  },
  {
    id: 'thac-nuoc-sua-dau',
    name: 'Thác Nước Sữa Dâu',
    district: 'Khu Rừng Kỳ Ảo',
    emoji: '🍓',
    tagline: 'Bản đồ 12 địa điểm nhỏ · Thu thập dâu tây tươi & sữa dâu tinh khiết',
    description: 'Khám phá 12 tiểu khu quanh dòng thác sữa dâu hồng ngọt ngào để kiếm Dream, Candy và nguyên liệu hảo hạng.',
    activities: ['Hứng sữa dâu tươi', 'Hái dâu bên bờ thác', 'Nhiệm vụ thu thập nhanh'],
    rewards: ['Dream', 'Candy', 'Star', 'Nguyên liệu', 'Item'],
    accentColor: '#ffd9e3',
    mode: 'adventure',
    baseCoins: 420,
    baseExp: 26,
    dropPool: [
      { id: 'ing-straw-milk', name: 'Bình Sữa Dâu Tinh Khiết', emoji: '🥛', category: 'ingredient', rarity: 'Thường', description: 'Thơm béo vị sữa và dâu chín.' },
      { id: 'ing-ruby-berry', name: 'Dâu Tây Hồng Ngọc', emoji: '🍓', category: 'ingredient', rarity: 'Sử Thi', description: 'Trái dâu quý chỉ mọc cạnh thác.' },
    ],
  },
  {
    id: 'ho-uoc-nguyen',
    name: 'Hồ Ước Nguyện',
    district: 'Khu Rừng Kỳ Ảo',
    emoji: '💗',
    tagline: 'Bản đồ 12 địa điểm nhỏ · Gửi điều ước, nhận quà may mắn & reset lúc 00:00 mỗi ngày',
    description: 'Dạo quanh 12 địa điểm nhỏ bên Hồ Ước Nguyện để thả sao ước nguyện và săn phần thưởng hiếm (reset 12 lượt/ngày lúc 00:00).',
    activities: ['Thả sao ước nguyện', 'Rút quà may mắn', 'Nhiệm vụ ngẫu nhiên'],
    rewards: ['Dream', 'Candy', 'Star', 'Item', 'Item Ma Thuật'],
    accentColor: '#fce1f4',
    mode: 'adventure',
    baseCoins: 450,
    baseExp: 30,
    dropPool: [
      { id: 'magic-wish-pearl', name: 'Ngọc Ước Nguyện', emoji: '🔮', category: 'magic', rarity: 'Sử Thi', description: 'Viên ngọc phát sáng từ đáy Hồ Ước Nguyện.' },
      { id: 'acc-star-halo', name: 'Vòng Sao Nhỏ', emoji: '🌟', category: 'accessory', rarity: 'Hiếm', description: 'Phụ kiện đội đầu cho Linh Thú.' },
    ],
  },
  // Góc Thú Cưng / Linh Thú
  {
    id: 'vuon-thu-cung',
    name: 'Vườn Thú Cưng',
    district: 'Góc Thú Cưng / Linh Thú',
    emoji: '🌷',
    tagline: 'Chăm sóc, cho ăn & chơi cùng thú cưng',
    description: 'Khu vườn đầy hoa dành cho các bé thú cưng vui đùa, tích EXP và nhặt đồ chơi.',
    activities: ['Cho thú cưng ăn bánh', 'Chải lông thư giãn', 'Chơi ném bóng len'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP Thú Cưng', 'Đồ chơi'],
    accentColor: '#dff7eb',
    mode: 'adventure',
    baseCoins: 390,
    baseExp: 28,
    dropPool: [
      { id: 'pet-snack-milk', name: 'Bánh Quy Sữa Thú Cưng', emoji: '🦴', category: 'pet', rarity: 'Thường', description: 'Tăng vui vẻ cho thú cưng & Linh Thú.' },
    ],
  },
  {
    id: 'san-choi-thu-cung',
    name: 'Sân Chơi Thú Cưng',
    district: 'Góc Thú Cưng / Linh Thú',
    emoji: '🛝',
    tagline: 'Vượt chướng ngại vật & truy tìm đồ vật',
    description: 'Khu minigame vận động cho thú cưng rèn phản xạ và săn phần thưởng theo ngày.',
    activities: ['Vượt cầu trượt cầu vồng', 'Truy tìm đồ chơi ẩn', 'Thử thách phản xạ'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP Thú Cưng', 'Đồ chơi'],
    accentColor: '#fff0d6',
    mode: 'adventure',
    baseCoins: 410,
    baseExp: 30,
    dropPool: [
      { id: 'pet-bell-ribbon', name: 'Chuông Nơ Đỏ', emoji: '🎀', category: 'accessory', rarity: 'Hiếm', description: 'Phụ kiện xinh xắn leng keng.' },
    ],
  },
  {
    id: 'hoc-vien-linh-thu',
    name: 'Học Viện Linh Thú',
    district: 'Góc Thú Cưng / Linh Thú',
    emoji: '🎓',
    tagline: 'Lớp học kỹ năng, huấn luyện & bài kiểm tra',
    description: 'Huấn luyện Linh Thú tăng cấp nhanh chóng, mở khóa kỹ năng mới và nhận huy hiệu học viện.',
    activities: ['Tham gia lớp Ma Pháp', 'Huấn luyện kỹ năng', 'Bài kiểm tra thăng cấp'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP Linh Thú', 'Huy hiệu'],
    accentColor: '#e4e9ff',
    mode: 'adventure',
    baseCoins: 440,
    baseExp: 38,
    dropPool: [
      { id: 'spirit-exp-candy', name: 'Kẹo EXP Linh Thú', emoji: '🍬', category: 'spirit', rarity: 'Hiếm', description: 'Tăng mạnh điểm kinh nghiệm cho Linh Thú.' },
    ],
  },
  {
    id: 'vuong-quoc-linh-thu',
    name: 'Vương Quốc Linh Thú',
    district: 'Góc Thú Cưng / Linh Thú',
    emoji: '👑',
    tagline: 'Khám phá lãnh địa hoàng gia & kho báu hiếm',
    description: 'Thực hiện nhiệm vụ hoàng gia của Vương Quốc Linh Thú để săn vật phẩm hiếm và phụ kiện quý.',
    activities: ['Tuần tra lãnh địa mây', 'Nhiệm vụ hoàng gia', 'Mở kho báu vương quốc'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP Linh Thú', 'Phụ kiện hiếm'],
    accentColor: '#f5e1ff',
    mode: 'adventure',
    baseCoins: 470,
    baseExp: 42,
    dropPool: [
      { id: 'acc-royal-crown', name: 'Vương Miện Nhỏ', emoji: '👑', category: 'accessory', rarity: 'Sử Thi', description: 'Phụ kiện hoàng gia cho Linh Thú.' },
    ],
  },
  {
    id: 'cong-vien-linh-thu',
    name: 'Công Viên Linh Thú',
    district: 'Góc Thú Cưng / Linh Thú',
    emoji: '🌳',
    tagline: 'Khu chạy bộ, nghỉ ngơi & tìm vật phẩm lớn',
    description: 'Không gian xanh mát với 6 tiểu khu vui chơi, huấn luyện và thư giãn cho các bé Linh Thú.',
    activities: ['Khu chạy bộ', 'Khu vui chơi', 'Khu nghỉ ngơi', 'Khu tìm vật phẩm'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP Linh Thú', 'Phụ kiện'],
    accentColor: '#ddf6e4',
    mode: 'adventure',
    baseCoins: 420,
    baseExp: 35,
    dropPool: [
      { id: 'spirit-toy-cloud', name: 'Gối Mây Bông', emoji: '☁️', category: 'spirit', rarity: 'Thường', description: 'Giúp Linh Thú thư giãn tăng tâm trạng.' },
    ],
  },
  // Thị Trấn Thú Nhồi Bông
  {
    id: 'thi-tran-thu-nhoi-bong',
    name: 'Thị Trấn Thú Nhồi Bông',
    district: 'Thị Trấn Thú Nhồi Bông',
    emoji: '🧸',
    tagline: '16 địa điểm ngọt ngào · 150 cư dân gấu bông & Nhật Ký Kẹo Bông',
    description: 'Khám phá 16 địa điểm ngọt ngào đáng yêu, gặp gỡ 150 cư dân gấu bông trùm mũ kawaii kèm hồ sơ chi tiết từng bé và lưu giữ kỷ niệm trong Nhật Ký Kẹo Bông.',
    activities: ['Khám phá 16 địa điểm ngọt ngào', 'Kết bạn 150 cư dân gấu bông', 'Sưu tầm Nhật Ký Kẹo Bông'],
    rewards: ['Dream', 'Candy', 'Star', 'Nhật Ký Kẹo Bông', 'Thú nhồi bông', 'Nội thất'],
    accentColor: '#ffead8',
    mode: 'adventure',
    baseCoins: 450,
    baseExp: 32,
    dropPool: [
      { id: 'furn-plush-bear', name: 'Gấu Bông Khổng Lồ', emoji: '🧸', category: 'furniture', rarity: 'Hiếm', description: 'Đặt trang trí phòng ngủ siêu ấm áp.' },
      { id: 'plush-honey-jar', name: 'Hũ Mật Ong Gấu Wicki', emoji: '🍯', category: 'item', rarity: 'Hiếm', description: 'Mật ong ngọt lịm từ Tiệm Mật Ong Gấu Wicki.' },
      { id: 'plush-grape-soda', name: 'Ly Soda Nho Tím Đá Viên', emoji: '🍇', category: 'ingredient', rarity: 'Hiếm', description: 'Thức uống mát lạnh đặc sản của Cún Nho Tím Mọng.' },
      { id: 'plush-melon-hat', name: 'Mũ Trùm Dưa Hấu Mát Lạnh', emoji: '🍉', category: 'accessory', rarity: 'Sử Thi', description: 'Mũ trùm dưa hấu sọc xanh đáng yêu hết nấc.' },
      { id: 'plush-duck-pouch', name: 'Túi Đeo Chéo Vịt Thủy Thủ', emoji: '🦆', category: 'accessory', rarity: 'Sử Thi', description: 'Chiếc túi đeo chéo hình bé vịt bông trắng.' },
      { id: 'plush-piggy-doll', name: 'Búp Bê Heo Hồng Sữa Mini', emoji: '🐷', category: 'pet', rarity: 'Huyền Thoại', description: 'Thú bông heo hồng sữa mềm mịn ôm là mê.' },
    ],
  },
  // Phố Ẩm Thực (tách rời ngay bên dưới Thị Trấn Thú Nhồi Bông)
  {
    id: 'pho-am-thuc',
    name: 'Phố Ẩm Thực Giấc Mơ',
    district: 'Phố Ẩm Thực',
    emoji: '🍜',
    tagline: '21 tiệm ăn & quán trà · 6 không gian mỗi tiệm & 120+ món thanh toán bằng Dream · Candy · Star',
    description: 'Dạo bước qua 21 tiệm ẩm thực dễ thương chia rõ 6 không gian (Sảnh Chính, Tầng 2, Tầng 3, Tầng 4, Sân Thượng, Vườn Hoa), kèm tab Thực Đơn riêng lướt ngang hơn 120 món mỗi tiệm thanh toán bằng 3 loại tiền ảo Dream, Candy, Star.',
    activities: ['Mở 21 map tiệm riêng', 'Check-in 6 không gian (Sảnh Chính → Vườn Hoa)', 'Lướt tab Thực Đơn 120+ món'],
    rewards: ['Dream', 'Candy', 'Star', '21 Bản Đồ Tiệm', '2.500+ Món Ăn'],
    accentColor: '#ffe8d6',
    mode: 'food-street',
    baseCoins: 440,
    baseExp: 30,
    dropPool: [
      { id: 'food-street-ticket', name: 'Phiếu Ẩm Thực Phố Đêm', emoji: '🎟️', category: 'item', rarity: 'Hiếm', description: 'Kỷ niệm dạo bước khắp 21 tiệm ngon tại Phố Ẩm Thực.' },
    ],
  },
  {
    id: 'nau-sot-ga-ran',
    name: 'Xưởng Nấu Sốt Phủ Gà Rán',
    district: 'Phố Ẩm Thực',
    emoji: '🍯',
    tagline: 'Chế biến 8 loại sốt chấm gà rán pha lê · Pha gia vị, canh lửa & khuấy nồi nhận Dream · Candy · Star',
    description: 'Quầy bếp nấu sốt gà rán ngay trong Phố Ẩm Thực: chọn 8 vị sốt nền, phối tối đa 3 hương liệu thơm, canh lửa vừa và khuấy nồi đúng độ sánh nhận thưởng Dream, Candy & Star.',
    activities: ['Chọn 8 nền sốt đặc trưng', 'Phối topping & gia vị thơm', 'Canh lửa & khuấy nồi nấu sốt'],
    rewards: ['Dream', 'Candy', 'Star', 'Sổ Sốt 8 Vị', 'EXP Bếp Trưởng'],
    accentColor: '#fef3c7',
    mode: 'chicken-sauce',
    baseCoins: 420,
    baseExp: 28,
    dropPool: [
      { id: 'sauce-crystal-honey', name: 'Hũ Sốt Mật Ong Hoa Đậu Biếc', emoji: '🍯', category: 'item', rarity: 'Hiếm', description: 'Hũ sốt pha lê xanh óng ánh tự tay nấu trong Phố Ẩm Thực.' },
    ],
  },
  // Góc Cửa Tiệm (6 shops)
  {
    id: 'tiem-do-gom-starlight',
    name: 'Tiệm Đồ Gốm Starlight',
    district: 'Góc Cửa Tiệm',
    emoji: '🏺',
    tagline: 'Nặn gốm ánh sao & hoàn thành đơn thủ công · Reset lượt lúc 00:00 mỗi ngày',
    description: 'Tạo hình bình gốm, vẽ họa tiết ánh sao và giao đơn hàng kiếm Dream, Candy cùng đồ nội thất xinh (reset 10 lượt/ngày lúc 00:00).',
    activities: ['Nặn tách trà gốm', 'Vẽ men ánh sao', 'Giao đơn đặt hàng'],
    rewards: ['Dream', 'Candy', 'Star', 'Đồ gốm', 'Nội thất'],
    accentColor: '#e8e6ff',
    mode: 'adventure',
    baseCoins: 415,
    baseExp: 26,
    dropPool: [
      { id: 'furn-star-vase', name: 'Bình Gốm Starlight', emoji: '🏺', category: 'furniture', rarity: 'Hiếm', description: 'Bình gốm men ngọc phát sáng nhẹ.' },
    ],
  },
  {
    id: 'tiem-keo-ngot',
    name: 'Tiệm Kẹo Ngọt',
    district: 'Góc Cửa Tiệm',
    emoji: '🍭',
    tagline: 'Chế tạo kẹo mút & hoàn thành bộ sưu tập · Reset lượt lúc 00:00 mỗi ngày',
    description: 'Nấu kẹo trái cây, gói hộp kẹo nơ đỏ và hoàn thành đơn hàng khách nhỏ (reset 10 lượt/ngày lúc 00:00).',
    activities: ['Xoay kẹo mút dâu', 'Đóng hộp kẹo lễ hội', 'Giao đơn khách quen'],
    rewards: ['Dream', 'Candy', 'Star', 'Kẹo', 'Nguyên liệu'],
    accentColor: '#ffe1ec',
    mode: 'adventure',
    baseCoins: 395,
    baseExp: 24,
    dropPool: [
      { id: 'ing-lollipop', name: 'Kẹo Mút Cherry', emoji: '🍭', category: 'item', rarity: 'Thường', description: 'Ngọt ngào giòn tan.' },
    ],
  },
  {
    id: 'tiem-banh-hanh-phuc',
    name: 'Tiệm Bánh Hạnh Phúc',
    district: 'Góc Cửa Tiệm',
    emoji: '🧁',
    tagline: 'Nướng bánh, mở công thức & trang trí kem · Reset lượt lúc 00:00 mỗi ngày',
    description: 'Trổ tài làm bánh cupcake, bắt kem hoa hồng và hoàn thành đơn bánh kỷ niệm (reset 10 lượt/ngày lúc 00:00).',
    activities: ['Nướng cupcake kem dâu', 'Trang trí bánh tầng', 'Giao hộp bánh hạnh phúc'],
    rewards: ['Dream', 'Candy', 'Star', 'Bánh', 'Nội thất'],
    accentColor: '#ffdce8',
    mode: 'adventure',
    baseCoins: 430,
    baseExp: 30,
    dropPool: [
      { id: 'ing-happy-cupcake', name: 'Cupcake Hạnh Phúc', emoji: '🧁', category: 'item', rarity: 'Hiếm', description: 'Món bánh đặc trưng của Tiệm Bánh Giấc Mơ.' },
    ],
  },
  {
    id: 'tiem-tra-sua-anh-trang',
    name: 'Tiệm Trà Sữa Ánh Trăng',
    district: 'Góc Cửa Tiệm',
    emoji: '🧋',
    tagline: 'Thực đơn trà sữa nghệ thuật trong suốt · Reset lượt lúc 00:00 mỗi ngày',
    description: 'Khám phá bộ sưu tập trà sữa nghệ thuật trong suốt chia từng ô riêng kèm công thức chi tiết, pha chế nhận Dream, Candy & Star (reset 10 lượt/ngày lúc 00:00).',
    activities: [
      'Nghiên cứu công thức',
      'Tạo công thức',
      'Thiết kế ly đựng trà',
      'Nấu trà',
      'Trang trí topping',
      'Trang trí ly trà',
    ],
    rewards: ['Trà Sữa Nghệ Thuật', 'Dream', 'Candy', 'Star', 'Topping'],
    accentColor: '#f4e6ff',
    mode: 'milk-tea-shop',
    baseCoins: 420,
    baseExp: 26,
    dropPool: [
      { id: 'item-moon-boba', name: 'Trà Sữa Ánh Trăng', emoji: '🧋', category: 'item', rarity: 'Thường', description: 'Thức uống mát lạnh tăng tinh thần.' },
    ],
  },
  {
    id: 'tiem-kem-tho-ngoc',
    name: 'Tiệm Kem Thỏ Ngọc',
    district: 'Góc Cửa Tiệm',
    emoji: '🍨',
    tagline: 'Làm kem mát lạnh & trang trí tai thỏ · Reset lượt lúc 00:00 mỗi ngày',
    description: 'Xúc kem vani dâu tây, rắc cốm sao và phục vụ khách trong tiệm kem Thỏ Ngọc (reset 10 lượt/ngày lúc 00:00).',
    activities: ['Tạo ly kem Thỏ Ngọc', 'Rắc topping cầu vồng', 'Hoàn thành đơn kem'],
    rewards: ['Dream', 'Candy', 'Star', 'Kem', 'Phụ kiện'],
    accentColor: '#e5f6ff',
    mode: 'adventure',
    baseCoins: 410,
    baseExp: 25,
    dropPool: [
      { id: 'item-bunny-parfait', name: 'Kem Parfait Thỏ Ngọc', emoji: '🍨', category: 'item', rarity: 'Hiếm', description: 'Ngọt mát với bánh quy tai thỏ.' },
    ],
  },
  {
    id: 'tiem-cafe-thu-cung-ho-diep',
    name: 'Tiệm Cafe Thú Cưng Hồ Điệp',
    district: 'Góc Cửa Tiệm',
    emoji: '☕',
    tagline: 'Phục vụ cafe & chăm sóc thú cưng trong quán · Reset lượt lúc 00:00 mỗi ngày',
    description: 'Không gian quán cafe bướm hoa kết hợp thú cưng, làm nhiệm vụ phục vụ và nhận đồ chơi (reset 10 lượt/ngày lúc 00:00).',
    activities: ['Pha latte hoa bướm', 'Chăm mèo con trong quán', 'Hoàn thành đơn bàn VIP'],
    rewards: ['Dream', 'Candy', 'Star', 'Item Cafe', 'Phụ kiện'],
    accentColor: '#fcead9',
    mode: 'adventure',
    baseCoins: 435,
    baseExp: 28,
    dropPool: [
      { id: 'acc-butterfly-bow', name: 'Nơ Hồ Điệp Pastel', emoji: '🦋', category: 'accessory', rarity: 'Hiếm', description: 'Phụ kiện cánh bướm siêu xinh.' },
    ],
  },
  {
    id: 'tiem-cafe-vu-tru-board-game',
    name: 'Tiệm Cafe Vũ Trụ Board Game',
    district: 'Góc Cửa Tiệm',
    emoji: '🎲',
    tagline: '12 Bàn Chơi Board Game Trực Tuyến · Kệ Bách Khoa 36 Bộ Board Game · Quầy Đồ Uống Ngân Hà · ⚡ +350~400 EXP',
    description:
      'Không gian Tiệm Cafe Vũ Trụ Board Game hội tụ trọn bộ các loại board game kinh điển & hiện đại: Cờ Caro Vũ Trụ, Cờ Lật Othello, Cờ Tỷ Phú Tinh Vân, Cờ Cá Ngựa Sao Băng, Thả Quân Connect 4, Bài Uno, Mèo Nổ, Đêm Ma Sói, Giải Mã Mastermind, Mê Cung Kho Báu, Xúc Xắc Yahtzee, Đá Quý Splendor/Azul cùng Kệ 36 Bộ Board Game và Quầy Đồ Uống Ngân Hà.',
    activities: [
      '12 Bàn Board Game Trực Tuyến (Cờ Tỷ Phú, Caro, Othello, Cá Ngựa, Uno, Mèo Nổ, Ma Sói...)',
      'Kệ Sưu Tầm 36 Bộ Board Game (Catan, Carcassonne, Splendor, Azul, Dixit, Avalon, Cờ Vua...)',
      'Quầy Đồ Uống & Bánh Ngọt Cafe Vũ Trụ (Latte D20, Trà Sữa Catan, Soda Uno)',
    ],
    rewards: ['Dream', 'Candy', 'Star', '+350~400 EXP', 'Bộ Sưu Tập 36 Board Game'],
    accentColor: '#e0e7ff',
    mode: 'board-game-cafe',
    baseCoins: 460,
    baseExp: 380,
    dropPool: [
      {
        id: 'bg-cosmic-d20-dice',
        name: 'Xúc Xắc Pha Lê Vũ Trụ D20',
        emoji: '🎲',
        category: 'item',
        rarity: 'Huyền Thoại',
        description: 'Viên xúc xắc 20 mặt lấp lánh ánh sao của Tiệm Cafe Vũ Trụ Board Game.',
      },
      {
        id: 'bg-catan-galaxy-box',
        name: 'Hộp Board Game Đảo Catan Ngân Hà',
        emoji: '🏝️',
        category: 'item',
        rarity: 'Hiếm',
        description: 'Ấn bản giới hạn Đảo Catan Tinh Vân tại Tiệm Cafe Vũ Trụ Board Game.',
      },
    ],
  },
  {
    id: 'shop-khung-avatar',
    name: 'Shop Khung Avatar',
    district: 'Góc Cửa Tiệm',
    emoji: '🖼️',
    tagline: '229 Khung Avatar Genshin Impact, Honkai: Star Rail & Đặc Biệt · Từ 1.500 Dream/Candy/Star',
    description: 'Cửa tiệm sưu tầm 229 khung avatar trong suốt chia 3 tab riêng: Genshin Impact (62 khung), Honkai: Star Rail (39 khung) và Khung Đặc Biệt (128 khung). Mua vĩnh viễn bằng cả 3 loại tiền Dream, Candy & Star!',
    activities: ['Sưu tầm khung Genshin Impact', 'Sưu tầm khung Honkai: Star Rail', 'Trang bị khung avatar'],
    rewards: ['Khung Genshin Impact', 'Khung Honkai: Star Rail', 'Sở hữu vĩnh viễn'],
    accentColor: '#ede9fe',
    mode: 'avatar-frames',
    baseCoins: 450,
    baseExp: 30,
    dropPool: [],
  },
  {
    id: 'shop-magic-item',
    name: 'Shop Magic Item',
    district: 'Góc Cửa Tiệm',
    emoji: '🪄',
    tagline: 'Kho lưu trữ item phép thuật',
    description: 'Kho lưu trữ 22 vật phẩm phép thuật trong suốt chia 4 tab riêng (Dược Phẩm & Lọ Phép, Bảo Vật Tinh Tú, Kẹo & Thực Phẩm Phép, Bùa Túi & Đồ Chơi Phép) kèm mã số #01–#22. Giá từ 2.500 trở lên áp dụng đủ cả 3 loại tiền Dream, Candy & Star!',
    activities: ['Sưu tầm Dược Phẩm & Bảo Vật', 'Mua Kẹo & Bùa Phép Thuật', 'Lưu vĩnh viễn vào Túi Đồ'],
    rewards: ['Magic Item', 'Dream', 'Candy', 'Star'],
    accentColor: '#fce7f3',
    mode: 'magic-item-shop',
    baseCoins: 450,
    baseExp: 30,
    dropPool: [],
  },
  {
    id: 'aikatsu-world',
    name: 'Love Dream Outfit Card System',
    district: LOVE_DREAM_SYSTEM_DISTRICT,
    emoji: '🦋',
    tagline:
      '16 Mục Thời Trang Idol Toàn Diện: Tủ Thẻ PR (TOPS · BOTTOMS · SHOES), Gacha Booster, My Lookbook, Đấu Trường, Hologram 3D, Chế Tác DR, Giải Đấu 4 Mùa, Bìa Tạp Chí, Nhóm Idol, Bói Phong Cách, Brand Rank & Đơn Thiết Kế',
    description:
      'Siêu tổ hợp Love Dream Outfit Card System gồm 16 khu vực lướt ngang đồng bộ App ↔ Web: Tủ Thẻ PR (TOPS · BOTTOMS · SHOES · Full Coord Bonus +450 AP), Băng Chuyền HD, Phòng Thay Đồ 3 Ô, Sân Khấu Live, Máy Quay Gacha & Album %, Sổ Tay My Lookbook gắn Nhân Vật, Đấu Trường Style Audition (S/SS/SSS), Hiệu Ứng Hologram 3D & Nâng Sao ★1→★5, Xưởng Chế Tác Dream Rare (DR), Giải Đấu 4 Mùa (Huy Chương & Khung Sân Khấu), Studio Bìa Tạp Chí (xuất PNG), Phối Đồ Nhóm Duo/Trio, Phòng Bói Phong Cách Hôm Nay (+30% Bonus), Bảng Xếp Hạng Brand & Hào Quang, Quầy Đơn Thiết Kế và Tách Khung Card!',
    activities: [
      'Sưu tầm thẻ PR (TOPS · BOTTOMS · SHOES · Full Coord +450 AP) & lọc nhanh Đã có / Yêu thích',
      'Quay Gacha x1/x10 Booster Pack, xem % Album & Chế tác thẻ Dream Rare (DR) tại Xưởng Atelier',
      'Lưu bộ Coord vào My Lookbook, gắn Nhân Vật, chụp Bìa Tạp Chí PNG & Nâng Sao Hologram 3D (★1→★5)',
      'Chinh phục Đấu Trường Style (S/SS/SSS), Giải Đấu 4 Mùa, Biểu diễn Nhóm Duo/Trio, Bói Phong Cách & Giao Đơn Thiết Kế',
    ],
    rewards: ['Outfit Card PR / DR', 'Huy Chương 4 Mùa', 'Mảnh Ánh Sao', 'Dream · Candy · Star', '+380 EXP'],
    accentColor: '#fbcfe8',
    mode: 'aikatsu-world',
    baseCoins: 450,
    baseExp: 380,
    dropPool: [],
  },

  // Khu Minigame May Mắn & Trí Tuệ
  {
    id: 'keo-ngot-phep-thuat',
    name: 'Kẹo Ngọt Phép Thuật',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🍬',
    tagline: 'Nướng kẹo thần kỳ bằng những cú click tay liên tục · ⚡ +350~400 EXP',
    description: 'Trò chơi tương tác siêu vui nhộn! Nhấp chuột liên tục vào Lò Nướng Kẹo Phép Thuật để nướng ra muôn vàn viên kẹo lấp lánh, tích lũy điểm EXP khủng và nhận thưởng Dream, Candy, Star mỗi giây.',
    activities: ['Click nướng kẹo', 'Hiệu ứng rơi kẹo lấp lánh', 'Nâng cấp lò phép thuật', 'Nhận thưởng EXP'],
    rewards: ['Dream', 'Candy', 'Star', '+350~400 EXP'],
    accentColor: '#fbcfe8',
    mode: 'minigame-arcade',
    baseCoins: 500,
    baseExp: 350,
    dropPool: [
      { id: 'item-magical-candy-wand', name: 'Đũa Phép Kẹo Ngọt', emoji: '🪄', category: 'item', rarity: 'Sử Thi', description: 'Đũa phép đặc biệt triệu hồi cơn mưa kẹo.' },
    ],
  },
  {
    id: 'game-bai-uno-vu-tru',
    name: 'Game Bài Uno Vũ Trụ (108 Lá)',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🃏',
    tagline: 'Bàn đấu UNO 4 người · Lá +2, +4 Đổi Màu Vũ Trụ, Cấm Lượt, Đảo Chiều & Hô UNO! · ⚡ +350~400 EXP',
    description:
      'Đấu bài UNO Vũ Trụ 108 lá trực tiếp trên bàn 4 người cùng Chủ Tiệm, Thỏ Ngọc và Cáo Tinh Vân: đánh lá cùng màu, cùng số, tung +2, +4 Đổi Màu Vũ Trụ, Cấm Lượt, Đảo Chiều và bấm chuông HÔ UNO nhận thưởng lớn.',
    activities: [
      'Đấu bài UNO 4 người (Số 0–9, Cấm Lượt, Đảo Chiều, +2, +4 Đổi Màu)',
      'Bấm chuông Hô Vang UNO! nhận thưởng nóng',
      'Kết nối toàn bộ 12 bàn chơi tại Tiệm Cafe Vũ Trụ Board Game',
    ],
    rewards: ['Dream', 'Candy', 'Star', '+350~400 EXP', 'Bộ Bài UNO Vũ Trụ Hoàng Kim'],
    accentColor: '#ffe4e6',
    mode: 'board-game-cafe',
    baseCoins: 470,
    baseExp: 390,
    dropPool: [
      {
        id: 'uno-golden-deck',
        name: 'Bộ Bài UNO Vũ Trụ Hoàng Kim',
        emoji: '🃏',
        category: 'item',
        rarity: 'Huyền Thoại',
        description: 'Bộ bài UNO 108 lá mạ ánh sao của Tiệm Cafe Vũ Trụ Board Game.',
      },
    ],
  },
  {
    id: 'song-bac',
    name: 'Sòng Bạc May Mắn',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🎰',
    tagline: 'Vòng quay, máy may mắn & lật thẻ — Dùng tiền ảo (Dream, Candy & Star)',
    description: 'Minigame xác suất giải trí hoàn toàn bằng tiền ảo Dream, Candy và Star (không tiền thật, có giới hạn 15 lượt/ngày).',
    activities: ['Vòng quay ngọt ngào', 'Máy may mắn 3 ô', 'Lật thẻ bí ẩn'],
    rewards: ['Dream', 'Candy', 'Star', 'Hộp quà ngẫu nhiên', 'Vé'],
    accentColor: '#ffe2e8',
    mode: 'casino',
    baseCoins: 450,
    baseExp: 20,
    dropPool: [],
  },
  {
    id: 'sap-boi-tarot',
    name: 'Sạp Bói Tarot',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🔮',
    tagline: '3 bộ bài độc bản (480 lá/bộ · 1.440 lá không trùng tên) · Reset 00:00 mỗi ngày',
    description: 'Rút lá bài Tarot từ 3 bộ bài riêng biệt với 1.440 tên lá bài không trùng lặp: Kẹo Ngọt, Đá Quý & Hoa Anh Đào — tự động reset 3 lượt rút lúc 00:00 mỗi ngày.',
    activities: ['Rút Tarot Sáng · Chiều · Tối', 'Xào bài tự động', 'Sổ Tay Tarot 1.440 lá'],
    rewards: ['Dream', 'Candy', 'Star', 'Lá bài Tarot 480 lá/bộ', 'Huy hiệu'],
    accentColor: '#ece0ff',
    mode: 'tarot',
    baseCoins: 415,
    baseExp: 25,
    dropPool: [],
  },
  {
    id: 'goc-do-vui',
    name: 'Góc Đố Vui',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '❓',
    tagline: 'Random câu đố liên tục & tự động reset lượt lúc 00:00 mỗi ngày',
    description: 'Thử tài với 18+ câu đố vui đa chủ đề liên tục random sau mỗi câu giải xong. Lượt chơi tự động làm mới lúc 00:00 mỗi ngày.',
    activities: ['Đố vui Pokemon', 'Kiến thức Linh Thú', 'Đố mẹo & Logic', 'Cổ tích & Tiệm Bánh'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP nhiệm vụ', 'Phần thưởng ngẫu nhiên'],
    accentColor: '#e0f2ff',
    mode: 'quiz',
    baseCoins: 390,
    baseExp: 25,
    dropPool: [],
  },
  {
    id: 'mg-catch-chicken',
    name: 'Bắt Miếng Gà Rơi',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🍗',
    tagline: 'Hứng đùi gà vàng rụm, né than cháy khét trong 18 giây · Thưởng Dream · Candy · Star',
    description: 'Di chuyển rổ mây pha lê hứng thật nhiều đùi gà giòn & viên pha lê, né cục than cháy để gom Dream, Candy và Star.',
    activities: ['Hứng đùi gà giòn 18 giây', 'Săn đùi gà pha lê x2 điểm', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#fef3c7',
    mode: 'minigame-arcade',
    baseCoins: 380,
    baseExp: 24,
    dropPool: [],
  },
  {
    id: 'mg-memory-cards',
    name: 'Lật Thẻ Nhớ Món Ngon',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🃏',
    tagline: 'Tìm đủ 6 cặp món gà rán & pizza ẩn sau 12 ô thẻ · Thưởng Dream · Candy · Star',
    description: 'Thử trí nhớ siêu phàm với 12 ô thẻ lật tìm cặp đùi gà, pizza, mật ong pha lê, khoai tây & kem tươi.',
    activities: ['Lật thẻ tìm 6 cặp giống nhau', 'Hoàn thành ít lượt để thưởng cao', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#e0f2fe',
    mode: 'minigame-arcade',
    baseCoins: 390,
    baseExp: 25,
    dropPool: [],
  },
  {
    id: 'mg-number-guess',
    name: 'Giải Mã Két Sắt Pha Lê',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🔐',
    tagline: 'Đoán mật mã bí mật 1–50 với gợi ý nóng/lạnh · Thưởng Dream · Candy · Star',
    description: 'Suy luận nhanh mã số két sắt 1–50 dựa theo gợi ý Cao hơn / Thấp hơn trong tối đa 7 lượt để rinh 3 loại tiền ảo.',
    activities: ['Đoán mã bí mật 1–50', 'Theo dõi gợi ý nóng/lạnh', 'Mở két nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#ede9fe',
    mode: 'minigame-arcade',
    baseCoins: 375,
    baseExp: 22,
    dropPool: [],
  },
  {
    id: 'mg-rps-duel',
    name: 'Oẳn Tù Tì Bếp Trưởng',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '✂️',
    tagline: 'Đấu trí thắng 3 ván trước Thỏ Đầu Bếp Pha Lê · Thưởng Dream · Candy · Star',
    description: 'Chọn Kéo, Búa hoặc Bao để so tài cùng Thỏ Đầu Bếp Pha Lê và mang về bộ 3 tiền ảo Dream, Candy & Star.',
    activities: ['Đấu Kéo - Búa - Bao chạm 3 thắng', 'Đọc vị Thỏ Đầu Bếp', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#fce7f3',
    mode: 'minigame-arcade',
    baseCoins: 365,
    baseExp: 22,
    dropPool: [],
  },
  {
    id: 'mg-whack-mole',
    name: 'Đập Chuột Hộp Gà',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🐭',
    tagline: 'Gõ nhanh chuột tinh nghịch & nhặt đùi gà vàng trên lưới 3×3 · Thưởng Dream · Candy · Star',
    description: 'Phản xạ tay nhanh mắt lẹ trong 15 giây trên lưới 3×3 để bắt chuột trộm gà và thu thập phần thưởng 3 loại tiền.',
    activities: ['Bấm nhanh mục tiêu trên lưới 3×3', 'Săn đùi gà vàng +2 điểm', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#ffedd5',
    mode: 'minigame-arcade',
    baseCoins: 395,
    baseExp: 25,
    dropPool: [],
  },
  {
    id: 'mg-color-match',
    name: 'Pha Màu Pha Lê Chuẩn',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🎨',
    tagline: 'Chọn đúng màu chữ thật thay vì chữ viết qua 8 vòng · Thưởng Dream · Candy · Star',
    description: 'Thử thách mắt tinh não nhạy với hiệu ứng Stroop sắc màu pha lê qua 8 câu liên tiếp.',
    activities: ['Phân biệt màu mực thật qua 8 vòng', 'Giữ chuỗi trả lời đúng', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#e0f2fe',
    mode: 'minigame-arcade',
    baseCoins: 385,
    baseExp: 24,
    dropPool: [],
  },
  {
    id: 'mg-reaction-dash',
    name: 'Phản Xạ Tia Chớp',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '⚡',
    tagline: 'Đo tốc độ phản xạ mili-giây khi đèn hiệu bật xanh · Thưởng Dream · Candy · Star',
    description: 'Chờ tín hiệu chuyển xanh và bấm tức thì để đo tốc độ phản xạ mili-giây, càng nhanh thưởng Dream, Candy & Star càng lớn.',
    activities: ['Canh đèn tín hiệu xanh lá', 'Đo tốc độ phản xạ ms', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#dcfce7',
    mode: 'minigame-arcade',
    baseCoins: 370,
    baseExp: 22,
    dropPool: [],
  },
  {
    id: 'mg-quick-math',
    name: 'Toán Nhanh Tính Bill Quán',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '➕',
    tagline: 'Giải nhanh 6 phép tính nhẩm đơn gà & pizza liên hoàn · Thưởng Dream · Candy · Star',
    description: 'Hóa thân thu ngân siêu tốc tính nhẩm 6 hóa đơn gà rán & pizza liên hoàn để nhận trọn Dream, Candy và Star.',
    activities: ['Tính nhẩm 6 hóa đơn nhanh', 'Chọn đáp án chuẩn trong 4 lựa chọn', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#fef9c3',
    mode: 'minigame-arcade',
    baseCoins: 385,
    baseExp: 25,
    dropPool: [],
  },
  {
    id: 'mg-mini-mines',
    name: 'Dò Mìn Hộp Gà 4×4',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '💣',
    tagline: 'Mở ô hộp gà giòn rụm an toàn trên bảng 4×4 né 3 trái ớt nổ · Thưởng Dream · Candy · Star',
    description: 'Khám phá bảng 4×4 tìm hộp gà giòn rụm và chốt lời bất cứ lúc nào trước khi chạm phải trái ớt cay nổ.',
    activities: ['Mở ô gà trên bảng 4×4', 'Chốt thưởng an toàn hoặc mở tiếp', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#fee2e2',
    mode: 'minigame-arcade',
    baseCoins: 410,
    baseExp: 26,
    dropPool: [],
  },
  {
    id: 'mg-crystal-dice',
    name: 'Đổ Xúc Xắc Pha Lê',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🎲',
    tagline: 'Dự đoán Tài / Xỉu hoặc Đồng Đôi trước khi tung 2 viên xúc xắc · Thưởng Dream · Candy · Star',
    description: 'Chọn cửa Tài, Xỉu hoặc Đồng Đôi rồi tung 2 viên xúc xắc pha lê để nhân phần thưởng Dream, Candy & Star.',
    activities: ['Đoán Tài (8–12), Xỉu (2–6) hoặc Đồng Đôi', 'Tung 2 xúc xắc pha lê', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#f3e8ff',
    mode: 'minigame-arcade',
    baseCoins: 390,
    baseExp: 24,
    dropPool: [],
  },
  {
    id: 'mg-simon-lights',
    name: 'Ghi Nhớ Chuỗi Đèn Bếp',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🌈',
    tagline: 'Bấm lặp lại chuỗi đèn bếp 4 màu ngày càng dài · Thưởng Dream · Candy · Star',
    description: 'Quan sát thứ tự 4 đèn bếp nhấp nháy và bấm lại thật chuẩn xác qua từng cấp độ để nhận Dream, Candy và Star.',
    activities: ['Quan sát chuỗi đèn 4 màu', 'Ghi nhớ & lặp lại đến cấp 5', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#e0f2fe',
    mode: 'minigame-arcade',
    baseCoins: 405,
    baseExp: 26,
    dropPool: [],
  },
  {
    id: 'mg-perfect-flip',
    name: 'Lật Pizza Đúng Nhịp',
    district: 'Khu Minigame May Mắn & Trí Tuệ',
    emoji: '🍕',
    tagline: 'Bấm lật chảo ngay vùng vàng trung tâm thanh nhịp · Thưởng Dream · Candy · Star',
    description: 'Canh đúng khoảnh khắc kim chạy vào vùng vàng hoàn hảo trên thanh nhịp 3 lần để lật bánh pizza vàng ươm.',
    activities: ['Canh vùng vàng giữa thanh nhịp', 'Lật chuẩn 3 chiếc pizza', 'Nhận Dream · Candy · Star'],
    rewards: ['Dream', 'Candy', 'Star', 'EXP'],
    accentColor: '#ffedd5',
    mode: 'minigame-arcade',
    baseCoins: 400,
    baseExp: 26,
    dropPool: [],
  },
  // Thư Giãn & Thu Hoạch
  {
    id: 'trang-trai',
    name: 'Trang Trại',
    district: 'Thư Giãn & Thu Hoạch',
    emoji: '🌾',
    tagline: 'Trồng trọt, tưới nước & thu hoạch nguyên liệu',
    description: 'Gieo hạt dâu tây, lúa mì vàng, hoa oải hương trên 6 ô đất và thu hoạch lấy Dream & Candy.',
    activities: ['Gieo hạt giống', 'Tưới nước nhanh', 'Thu hoạch nông sản'],
    rewards: ['Dream', 'Candy', 'Star', 'Nguyên liệu', 'Item nông trại'],
    accentColor: '#e2f7dc',
    mode: 'farm',
    baseCoins: 430,
    baseExp: 30,
    dropPool: [],
  },
  {
    id: 'ho-cau-ca',
    name: 'Hồ Câu Cá',
    district: 'Thư Giãn & Thu Hoạch',
    emoji: '🎣',
    tagline: 'Thả cần thư giãn & sưu tầm các loài cá hiếm',
    description: 'Canh nhịp giật cần câu để bắt cá thường, cá koi ánh trăng và cá tiên huyền thoại.',
    activities: ['Thả cần câu cá', 'Săn cá hiếm', 'Album sưu tầm cá'],
    rewards: ['Dream', 'Candy', 'Star', 'Cá sưu tầm', 'Huy hiệu Ngư Phủ'],
    accentColor: '#dcf2ff',
    mode: 'fishing',
    baseCoins: 435,
    baseExp: 28,
    dropPool: [],
  },
  {
    id: 'rap-chieu-phim',
    name: 'Rạp Chiếu Phim',
    district: 'Thư Giãn & Thu Hoạch',
    emoji: '🎬',
    tagline: 'Xem phim sự kiện, trailer & sưu tầm vé phim',
    description: 'Thưởng thức trailer và video do Chủ Tiệm đăng tải, hoàn thành nhiệm vụ xem để nhận Dream, Candy & vé phim.',
    activities: ['Xem lịch chiếu', 'Nhiệm vụ xem phim', 'Sưu tầm vé phim'],
    rewards: ['Dream', 'Candy', 'Star', 'Vé phim', 'Huy hiệu'],
    accentColor: '#ffe4ef',
    mode: 'cinema',
    baseCoins: 455,
    baseExp: 30,
    dropPool: [],
  },
  // Khu Phố Ma Ám (Gộp riêng 3 tính năng Halloween, Góc Kinh Dị / Trinh Thám & Rạp Xiếc Quỷ Ám — đặt dưới cùng)
  {
    id: 'dem-halloween-ma-quai',
    name: 'Đêm Halloween & Bí Ngô Ma Quái',
    district: HAUNTED_STREET_DISTRICT,
    emoji: '🎃',
    tagline: 'Khắc đèn bí ngô ma mị, gõ cửa Trick or Treat & nấu vạc thuốc phù thủy',
    description:
      'Bước vào đêm lễ hội ma quái rùng rợn: tự tay khắc khuôn mặt đèn bí ngô phát sáng, gõ cửa nhận kẹo hay thử thách và khuấy vạc thuốc phù thủy.',
    activities: ['Khắc đèn Bí Ngô 3D', 'Gõ cửa Trick or Treat', 'Nấu Vạc Phù Thủy'],
    rewards: ['Dream', 'Candy', 'Star', 'Kẹo Ma Quái'],
    accentColor: '#2e1065',
    mode: 'sweet-corner',
    baseCoins: 480,
    baseExp: 35,
    dropPool: [],
  },
  {
    id: 'goc-kinh-di-trinh-tham',
    name: 'Góc Kinh Dị / Trinh Thám',
    district: HAUNTED_STREET_DISTRICT,
    emoji: '🕯️',
    tagline: '19 ô khung điều tra · 12 Minigame Kinh Dị · Kho nhạc ma ám YouTube random · AI kiến tạo kỳ án',
    description: 'Khám nghiệm hiện trường qua 19 ô khung độc lập (Đèn UV, Radio 66.6 MHz, Bàn Giải Phẫu Búp Bê, Gương Máu, VHS 03:33, Rạp Xiếc Quỷ Ám...) kèm 12 minigame kinh dị và kho nhạc ma ám tự động random.',
    activities: ['19 khung điều tra kinh dị', '12 Minigame Trinh Thám', 'Kho nhạc ma ám & AI kỳ án'],
    rewards: ['Dream', 'Candy', 'Star', '8 Tang Vật Nguyền Rủa', 'Huy hiệu Thám Tử'],
    accentColor: '#f5dbe4',
    mode: 'mystery',
    baseCoins: 480,
    baseExp: 45,
    dropPool: [],
  },
  {
    id: 'rap-xiec-quy-am',
    name: 'Rạp Xiếc Quỷ Ám',
    district: HAUNTED_STREET_DISTRICT,
    emoji: '🎪',
    tagline: 'Quay vòng xoay chú hề ma · Vén màn 3 lều bí ẩn · Kho nhạc ma ám & Reset 00:00 mỗi ngày',
    description: 'Bước vào rạp xiếc đêm huyền bí dưới ánh trăng huyết nguyệt: quay tiết mục chú hề ma, mở 3 lều xiếc quỷ ám và sưu tầm 4 báu vật rạp xiếc — tự động reset 10 vé diễn vào 00:00 mỗi ngày.',
    activities: ['Vòng xoay Chú Hề Ma', '3 Lều Xiếc Quỷ Ám', 'Kho nhạc ma ám YouTube random'],
    rewards: ['Dream', 'Candy', 'Star', '4 Báu Vật Rạp Xiếc', 'Huy hiệu Rạp Xiếc'],
    accentColor: '#3b0a18',
    mode: 'haunted-circus',
    baseCoins: 460,
    baseExp: 40,
    dropPool: [],
  },
];

export const ENTERTAINMENT_LOCATIONS: EntertainmentLocation[] = RAW_ENTERTAINMENT_LOCATIONS.map(
  (loc, index) => ({
    ...loc,
    baseExp:
      loc.baseExp >= 350 && loc.baseExp <= 400
        ? loc.baseExp
        : 350 + ((index * 7) % 51),
    rewards: loc.rewards.some((r) => r.includes('EXP'))
      ? loc.rewards
      : [...loc.rewards.slice(0, 3), '+350~400 EXP', ...loc.rewards.slice(3)],
  })
);

// ============================================================================
// 7 SHOPS SYSTEM
// ============================================================================
export type ShopCategoryId =
  | 'shop-item'
  | 'shop-magic'
  | 'shop-pet'
  | 'shop-furniture'
  | 'shop-pokemon'
  | 'shop-spirit'
  | 'shop-accessory'
  | 'shop-avatar-frame';

export interface ShopProduct {
  id: string;
  shopId: ShopCategoryId;
  name: string;
  emoji: string;
  price: number;
  description: string;
  rarity: InventoryItem['rarity'];
  category: InventoryItem['category'];
  pokemonId?: number;
  spiritTemplate?: {
    species: string;
    element: string;
    emoji: string;
    color: string;
    skills: string[];
  };
}

export const SHOP_TABS: Array<{ id: ShopCategoryId; name: string; emoji: string; desc: string }> = [
  { id: 'shop-item', name: 'Shop Item', emoji: '🛒', desc: 'Vật phẩm nhiệm vụ, tiêu hao & vé hoạt động' },
  { id: 'shop-magic', name: 'Shop Item Ma Thuật', emoji: '✨', desc: 'Vật phẩm phép thuật & sưu tầm hiếm' },
  { id: 'shop-pet', name: 'Shop Thú Cưng', emoji: '🐾', desc: 'Thức ăn, đồ chơi & vật phẩm chăm thú cưng' },
  { id: 'shop-furniture', name: 'Shop Nội Thất', emoji: '🏠', desc: 'Nội thất dùng trực tiếp trong Trang Trí Nhà' },
  { id: 'shop-pokemon', name: 'Shop Pokemon', emoji: '⚡', desc: 'Mở khóa Pokemon vào Bách Khoa 1.025 loài' },
  { id: 'shop-spirit', name: 'Shop Linh Thú', emoji: '🐉', desc: 'Nhận nuôi Linh Thú (tối đa 60 bé) & bánh EXP' },
  { id: 'shop-accessory', name: 'Shop Phụ Kiện', emoji: '🎀', desc: 'Mũ, nơ, kính, cánh trang bị cho Linh Thú/Thú Cưng' },
  { id: 'shop-avatar-frame', name: 'Shop Khung Avatar', emoji: '🖼️', desc: '108 Khung Avatar trong suốt: Genshin Impact (62), Honkai: Star Rail (39) & Đặc Biệt (7) — Từ 1.500 Dream, Candy hoặc Star vĩnh viễn' },
];

export const SHOP_PRODUCTS: ShopProduct[] = [
  // Shop Item
  { id: 'prod-item-1', shopId: 'shop-item', name: 'Vé Hoạt Động Vàng', emoji: '🎟️', price: 60, description: 'Vé tham gia sự kiện đặc biệt trong tiệm.', rarity: 'Thường', category: 'ticket' },
  { id: 'prod-item-2', shopId: 'shop-item', name: 'Hộp Bánh Năng Lượng', emoji: '🍱', price: 90, description: 'Hồi đầy tinh thần khi cày nhiệm vụ.', rarity: 'Thường', category: 'item' },
  { id: 'prod-item-3', shopId: 'shop-item', name: 'Hộp Quà Bí Ẩn Ngọt Ngào', emoji: '🎁', price: 150, description: 'Vật phẩm sưu tầm đáng yêu.', rarity: 'Hiếm', category: 'item' },
  // Shop Magic
  { id: 'prod-magic-1', shopId: 'shop-magic', name: 'Lọ Sao Lấp Lánh', emoji: '🌟', price: 180, description: 'Tỏa ánh sáng pastel thần tiên.', rarity: 'Hiếm', category: 'magic' },
  { id: 'prod-magic-2', shopId: 'shop-magic', name: 'Đũa Phép Kem Dâu', emoji: '🪄', price: 320, description: 'Pháp bảo của phù thủy Tiệm Bánh Giấc Mơ.', rarity: 'Sử Thi', category: 'magic' },
  { id: 'prod-magic-3', shopId: 'shop-magic', name: 'Quả Cầu Pha Lê Mộng Mơ', emoji: '🔮', price: 450, description: 'Lưu giữ những giấc mơ đẹp nhất.', rarity: 'Huyền Thoại', category: 'magic' },
  // Shop Pet
  { id: 'prod-pet-1', shopId: 'shop-pet', name: 'Bánh Quy Sữa Dâu', emoji: '🍪', price: 50, description: 'Thức ăn yêu thích của thú cưng.', rarity: 'Thường', category: 'pet' },
  { id: 'prod-pet-2', shopId: 'shop-pet', name: 'Cuộn Len Hồng', emoji: '🧶', price: 85, description: 'Đồ chơi giúp thú cưng vui cả ngày.', rarity: 'Thường', category: 'pet' },
  { id: 'prod-pet-3', shopId: 'shop-pet', name: 'Bé Mèo Mây Bông', emoji: '🐱', price: 280, description: 'Thú cưng sưu tầm siêu mềm mịn.', rarity: 'Sử Thi', category: 'pet' },
  // Shop Furniture (usable in Trang Trí Nhà!)
  { id: 'furn-bed-pink', shopId: 'shop-furniture', name: 'Giường Công Chúa Dâu', emoji: '🛏️', price: 140, description: 'Giường pastel ren hồng êm ái.', rarity: 'Hiếm', category: 'furniture' },
  { id: 'furn-sofa-cream', shopId: 'shop-furniture', name: 'Sofa Kem Sữa', emoji: '🛋️', price: 120, description: 'Ghế sofa mềm như bánh bông lan.', rarity: 'Thường', category: 'furniture' },
  { id: 'furn-lamp-star', shopId: 'shop-furniture', name: 'Đèn Ngủ Ánh Sao', emoji: '🪔', price: 95, description: 'Đèn tỏa ánh vàng ấm áp.', rarity: 'Thường', category: 'furniture' },
  { id: 'furn-plant-sakura', shopId: 'shop-furniture', name: 'Chậu Cây Anh Đào Nhỏ', emoji: '🪴', price: 110, description: 'Cây hoa anh đào mini nở quanh năm.', rarity: 'Hiếm', category: 'furniture' },
  { id: 'furn-cake-stand', shopId: 'shop-furniture', name: 'Tủ Kính Bánh Mini', emoji: '🧁', price: 160, description: 'Trưng bày bánh ngọt trong phòng.', rarity: 'Sử Thi', category: 'furniture' },
  { id: 'furn-piano-pastel', shopId: 'shop-furniture', name: 'Đàn Piano Hồng Phấn', emoji: '🎹', price: 250, description: 'Đàn piano cổ tích phát nhạc du dương.', rarity: 'Huyền Thoại', category: 'furniture' },
  // Shop Pokemon (unlocks real Dex entries!)
  { id: 'poke-egg-random', shopId: 'shop-pokemon', name: 'Quả Cầu Bắt Pokemon Ngẫu Nhiên', emoji: '🔴', price: 100, description: 'Mở khóa ngay 1 loài Pokemon mới chưa sở hữu trong 1.025 loài!', rarity: 'Hiếm', category: 'pokemon' },
  { id: 'poke-pikachu', shopId: 'shop-pokemon', name: 'Pikachu (#0025)', emoji: '⚡', price: 180, description: 'Mở khóa Pikachu vào Bách Khoa Toàn Thư.', rarity: 'Hiếm', category: 'pokemon', pokemonId: 25 },
  { id: 'poke-eevee', shopId: 'shop-pokemon', name: 'Eevee (#0133)', emoji: '🦊', price: 180, description: 'Mở khóa Eevee đáng yêu vào Pokédex.', rarity: 'Hiếm', category: 'pokemon', pokemonId: 133 },
  { id: 'poke-sylveon', shopId: 'shop-pokemon', name: 'Sylveon (#0700)', emoji: '🎀', price: 260, description: 'Pokemon hệ Tiên nơ hồng hoàn hảo với Tiệm Bánh!', rarity: 'Sử Thi', category: 'pokemon', pokemonId: 700 },
  { id: 'poke-alcremie', shopId: 'shop-pokemon', name: 'Alcremie (#0869)', emoji: '🍰', price: 260, description: 'Pokemon Bánh Kem Dâu chính hiệu!', rarity: 'Sử Thi', category: 'pokemon', pokemonId: 869 },
  { id: 'poke-mew', shopId: 'shop-pokemon', name: 'Mew (#0151)', emoji: '🌸', price: 420, description: 'Pokemon Huyền Ảo màu hồng cực hiếm.', rarity: 'Huyền Thoại', category: 'pokemon', pokemonId: 151 },
  // Shop Linh Thú (adopt new spirits up to 30!)
  {
    id: 'spirit-adopt-bunny',
    shopId: 'shop-spirit',
    name: 'Trứng Linh Thú Thỏ Kem Dâu',
    emoji: '🐰',
    price: 160,
    description: 'Nhận nuôi thêm bé Linh Thú Thỏ Kem Dâu vào bong bóng Linh Thú!',
    rarity: 'Hiếm',
    category: 'spirit',
    spiritTemplate: { species: 'Thỏ Kem Dâu', element: 'Ngọt Ngào', emoji: '🐰', color: '#ffd6e4', skills: ['Nhảy Mây', 'Rắc Đường Sao'] },
  },
  {
    id: 'spirit-adopt-fox',
    shopId: 'shop-spirit',
    name: 'Trứng Linh Thú Cáo Hoa Đào',
    emoji: '🦊',
    price: 210,
    description: 'Nhận nuôi bé Linh Thú Cáo Hoa Đào lấp lánh.',
    rarity: 'Sử Thi',
    category: 'spirit',
    spiritTemplate: { species: 'Cáo Hoa Đào', element: 'Gió Xuân', emoji: '🦊', color: '#ffe1cc', skills: ['Vũ Điệu Cánh Hoa', 'Hồ Ly Chúc Phúc'] },
  },
  {
    id: 'spirit-adopt-dragon',
    shopId: 'shop-spirit',
    name: 'Trứng Linh Thú Rồng Macaron',
    emoji: '🐲',
    price: 290,
    description: 'Nhận nuôi bé Rồng Macaron nhỏ nhắn biết phun kẹo bông.',
    rarity: 'Huyền Thoại',
    category: 'spirit',
    spiritTemplate: { species: 'Rồng Macaron', element: 'Tinh Tú', emoji: '🐲', color: '#e5d9ff', skills: ['Hơi Thở Kẹo Bông', 'Khiên Tinh Vân'] },
  },
  {
    id: 'spirit-adopt-cat',
    shopId: 'shop-spirit',
    name: 'Trứng Linh Thú Mèo Trà Sữa',
    emoji: '🐱',
    price: 180,
    description: 'Bé Mèo Trà Sữa trân châu ngọt lịm luôn quấn chủ.',
    rarity: 'Hiếm',
    category: 'spirit',
    spiritTemplate: { species: 'Mèo Trà Sữa', element: 'Ấm Áp', emoji: '🐱', color: '#fae5d3', skills: ['Gừ Gừ Chữa Lành', 'Bong Bóng Trân Châu'] },
  },
  {
    id: 'spirit-adopt-unicorn',
    shopId: 'shop-spirit',
    name: 'Trứng Linh Thú Kỳ Lân Mây Hồng',
    emoji: '🦄',
    price: 340,
    description: 'Kỳ lân cổ tích tỏa cầu vồng pastel.',
    rarity: 'Huyền Thoại',
    category: 'spirit',
    spiritTemplate: { species: 'Kỳ Lân Mây Hồng', element: 'Cầu Vồng', emoji: '🦄', color: '#f9d8f5', skills: ['Ánh Sáng Giấc Mơ', 'Bước Chân Sao Băng'] },
  },
  { id: 'spirit-exp-cake', shopId: 'shop-spirit', name: 'Bánh Gato EXP Linh Thú', emoji: '🎂', price: 80, description: 'Dùng trong bong bóng Linh Thú để tăng +60 EXP.', rarity: 'Thường', category: 'spirit' },
  // Shop Accessories
  { id: 'acc-cherry-bow', shopId: 'shop-accessory', name: 'Nơ Đỏ Cherry', emoji: '🎀', price: 75, description: 'Trang bị cho Linh Thú thêm phần đáng yêu.', rarity: 'Thường', category: 'accessory' },
  { id: 'acc-beret-chef', shopId: 'shop-accessory', name: 'Mũ Bếp Trưởng Mini', emoji: '👩‍🍳', price: 110, description: 'Mũ thợ bánh nhỏ xíu cho Linh Thú.', rarity: 'Hiếm', category: 'accessory' },
  { id: 'acc-heart-glasses', shopId: 'shop-accessory', name: 'Kính Trái Tim Hồng', emoji: '🕶️', price: 120, description: 'Kính râm hình trái tim siêu ngầu.', rarity: 'Hiếm', category: 'accessory' },
  { id: 'acc-angel-wings', shopId: 'shop-accessory', name: 'Đôi Cánh Thiên Thần Nhỏ', emoji: '🪽', price: 220, description: 'Phụ kiện phát sáng lấp lánh.', rarity: 'Sử Thi', category: 'accessory' },
];

export type TarotSceneType =
  | 'tower'
  | 'wheel'
  | 'temperance'
  | 'canopy'
  | 'crown'
  | 'garden'
  | 'chalice'
  | 'celestial'
  | 'mirror'
  | 'fountain'
  | 'arch'
  | 'sunmoon';

export type TarotSkyTone =
  | 'azure'
  | 'twilight'
  | 'blush'
  | 'champagne'
  | 'celadon'
  | 'royal';

export interface TarotCardDef {
  id: string;
  cardNumber: number;
  romanNumeral: string;
  deckId: 'deck-candy' | 'deck-gem' | 'deck-floral';
  frenchTitle: string;
  kanjiCrest?: string;
  name: string;
  emoji: string;
  meaning: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  konpeito: number;
  sceneType: TarotSceneType;
  skyTone: TarotSkyTone;
}

export interface TarotDeckDef {
  id: 'deck-candy' | 'deck-gem' | 'deck-floral';
  name: string;
  subtitle: string;
  emoji: string;
  previewImage: string;
  description: string;
  cards: TarotCardDef[];
}

export function toRomanNumeral(num: number): string {
  const map: Array<[number, string]> = [
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.max(1, Math.floor(num));
  let res = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      res += sym;
      n -= val;
    }
  }
  return res;
}

const TAROT_SCENES: TarotSceneType[] = [
  'tower',
  'wheel',
  'temperance',
  'canopy',
  'crown',
  'garden',
  'chalice',
  'celestial',
  'mirror',
  'fountain',
  'arch',
  'sunmoon',
];

const TAROT_SKIES: TarotSkyTone[] = [
  'azure',
  'twilight',
  'blush',
  'champagne',
  'celadon',
  'royal',
];

interface TarotArchetypeDef {
  vi: string;
  fr: string;
  meaning: string;
  emoji: string;
  kanji?: string;
}

interface TarotRealmDef {
  vi: string;
  fr: string;
}

const CANDY_ARCHETYPES: TarotArchetypeDef[] = [
  { vi: 'Tháp Bánh', fr: 'Tour', meaning: 'Bước ngoặt ngọt ngào phá bỏ rào cản cũ để mở ra lâu đài hạnh phúc mới.', emoji: '🧁' },
  { vi: 'Bánh Xe Kẹo', fr: 'Roue', meaning: 'Vòng quay vận mệnh đang xoay chuyển theo hướng may mắn và ngọt ngào bất ngờ.', emoji: '🍬' },
  { vi: 'Thiên Thần Mật', fr: 'Ange', meaning: 'Sự cân bằng dịu êm giữa công việc và nghỉ ngơi, tâm hồn được xoa dịu.', emoji: '🍮' },
  { vi: 'Giấc Mơ Đêm', fr: 'Songe', meaning: 'Sau những suy tư sâu lắng, ánh sáng bình minh đang dịu dàng ghé thăm giấc mơ bạn.', emoji: '🌙' },
  { vi: 'Vương Miện Kem', fr: 'Couronne', meaning: 'Thành quả xứng đáng từ lòng kiên nhẫn và tâm huyết ngọt ngào của bạn.', emoji: '👑' },
  { vi: 'Vườn Macaron', fr: 'Jardin', meaning: 'Những cuộc gặp gỡ ấm áp và tình bạn chân thành nảy nở rực rỡ.', emoji: '🍪' },
  { vi: 'Chén Thánh Sữa', fr: 'Calice', meaning: 'Trái tim tràn đầy cảm hứng sáng tạo, yêu thương và niềm vui thuần khiết.', emoji: '🍓' },
  { vi: 'Tinh Tú Đường', fr: 'Étoile', meaning: 'Hy vọng lấp lánh dẫn lối bạn đi qua mọi ngã rẽ với nụ cười rạng rỡ.', emoji: '✨' },
  { vi: 'Tấm Gương Pha Lê', fr: 'Miroir', meaning: 'Nhìn thấu vẻ đẹp nội tâm và nhận ra giá trị thật sự ẩn sâu trong bạn.', emoji: '🪞' },
  { vi: 'Đài Phun Cacao', fr: 'Fontaine', meaning: 'Tài lộc và niềm vui tuôn chảy dồi dào, mang lại sự sung túc cho hôm nay.', emoji: '🍫' },
  { vi: 'Cổng Vòm Bánh Quế', fr: 'Arche', meaning: 'Cánh cửa cơ hội mới đang rộng mở chào đón bước chân tự tin của bạn.', emoji: '🍭' },
  { vi: 'Nhật Nguyệt Tiệm', fr: 'Soleil', meaning: 'Ánh dương rực rỡ sưởi ấm mọi dự định, báo hiệu ngày tràn đầy năng lượng.', emoji: '☀️' },
  { vi: 'Kỵ Sĩ Trà Chiều', fr: 'Chevalier', meaning: 'Hành động quyết đoán nhưng vẫn giữ phong thái thanh lịch, điềm tĩnh.', emoji: '🫖' },
  { vi: 'Nữ Hoàng Tart', fr: 'Reine', meaning: 'Sự khéo léo và trực giác tinh tế giúp bạn thu phục cảm tình của mọi người.', emoji: '🥧' },
  { vi: 'Hiền Triết Croissant', fr: 'Ermite', meaning: 'Khoảng lặng quý giá để lắng nghe tiếng nói dịu dàng bên trong chính mình.', emoji: '🥐' },
  { vi: 'Áng Mây Pudding', fr: 'Nuage', meaning: 'Mọi muộn phiền nhẹ nhàng tan biến, nhường chỗ cho sự bình yên thư thái.', emoji: '🍧' },
];

const CANDY_REALMS: TarotRealmDef[] = [
  { vi: 'Mật Hoa', fr: 'Miel' },
  { vi: 'Dâu Rừng', fr: 'Fraise' },
  { vi: 'Vani Pháp', fr: 'Vanille' },
  { vi: 'Hoa Hồng', fr: 'Rose' },
  { vi: 'Caramel Vàng', fr: 'Caramel' },
  { vi: 'Bạc Hà Tuyết', fr: 'Menthe' },
  { vi: 'Hạt Dẻ Cười', fr: 'Pistache' },
  { vi: 'Phúc Bồn Tử', fr: 'Framboise' },
  { vi: 'Anh Đào Chín', fr: 'Cerise' },
  { vi: 'Cam Đỏ Ngọc', fr: 'Orange' },
  { vi: 'Hạnh Nhân Nướng', fr: 'Amande' },
  { vi: 'Việt Quất Đêm', fr: 'Myrtille' },
  { vi: 'Trà Xanh Uji', fr: 'Matcha' },
  { vi: 'Chanh Tuyết Băng', fr: 'Citron' },
  { vi: 'Đào Tiên Sương', fr: 'Pêche' },
  { vi: 'Quế Ấm Đông', fr: 'Cannelle' },
  { vi: 'Hoa Nhài Trắng', fr: 'Jasmin' },
  { vi: 'Oải Hương Mơ', fr: 'Lavande' },
  { vi: 'Mơ Vàng Nắng', fr: 'Abricot' },
  { vi: 'Lựu Đỏ Thẫm', fr: 'Grenade' },
  { vi: 'Mâm Xôi Đen', fr: 'Mûre' },
  { vi: 'Lê Mật Ong', fr: 'Poire' },
  { vi: 'Nho Tím Sương', fr: 'Raisin' },
  { vi: 'Dừa Non Bông', fr: 'Coco' },
  { vi: 'Cacao Đậm Đà', fr: 'Cacao' },
  { vi: 'Bơ Sữa Tươi', fr: 'Crème' },
  { vi: 'Đường Nâu Ấm', fr: 'Sucre' },
  { vi: 'Hoa Cam Ngọt', fr: 'Néroli' },
  { vi: 'Siro Phong Vàng', fr: 'Érable' },
  { vi: 'Kẹo Bông Sao', fr: 'Guimauve' },
];

const GEM_ARCHETYPES: TarotArchetypeDef[] = [
  { vi: 'Pháp Sư', fr: 'MAGE', meaning: 'Tia sáng giác ngộ xuyên qua màn sương, biến ước mơ bảo thạch thành hiện thực.', emoji: '💎' },
  { vi: 'Nữ Tư Tế', fr: 'SYBIL', meaning: 'Trực giác sâu sắc và trí tuệ tinh anh soi tỏ mọi điều ẩn giấu.', emoji: '🔮' },
  { vi: 'Nữ Hoàng Ngọc', fr: 'EMPRESS', meaning: 'Vẻ đẹp thanh cao, sự trù phú và tình yêu dịu dàng nở rộ quanh bạn.', emoji: '💠' },
  { vi: 'Hoàng Đế Sao', fr: 'EMPEROR', meaning: 'Bản lĩnh vững vàng và quyết tâm đưa bạn chạm đỉnh vinh quang.', emoji: '🌌' },
  { vi: 'Giáo Hoàng Trăng', fr: 'HIEROPHANT', meaning: 'Lời khuyên quý giá từ người dẫn đường mang lại sự an tâm tuyệt đối.', emoji: '👑' },
  { vi: 'Đôi Cánh Tình Nhân', fr: 'LOVERS', meaning: 'Sự gắn kết chân thành và hài hòa tuyệt đẹp dưới bầu trời đầy sao.', emoji: '🍀' },
  { vi: 'Chiến Xa', fr: 'CHARIOT', meaning: 'Tiến bước mạnh mẽ về phía trước, vượt qua mọi thử thách bằng niềm tin.', emoji: '🍇' },
  { vi: 'Sức Mạnh', fr: 'STRENGTH', meaning: 'Sự dịu dàng kết hợp lòng can đảm hóa giải mọi chướng ngại.', emoji: '🌟' },
  { vi: 'Ẩn Sĩ Đèn Lồng', fr: 'HERMIT', meaning: 'Ánh đèn lồng pha lê dẫn lối bạn tìm thấy chân lý bình yên nội tâm.', emoji: '🪞' },
  { vi: 'Vòng Xoay Mệnh', fr: 'FORTUNE', meaning: 'Bánh xe may mắn đang xoay chuyển mang tới cơ hội đổi đời rực rỡ.', emoji: '🐚' },
  { vi: 'Ngôi Sao Hy Vọng', fr: 'STAR', meaning: 'Ánh sáng thuần khiết khẳng định mọi nỗ lực của bạn sắp đơm hoa kết trái.', emoji: '🏛️' },
  { vi: 'Vầng Dương', fr: 'SUN', meaning: 'Nguồn sinh lực vô tận, thắp sáng thành công cho mọi kế hoạch hôm nay.', emoji: '☀️' },
  { vi: 'Thần Sứ Cân Bằng', fr: 'BALANCE', meaning: 'Hòa hợp lý trí và cảm xúc như dòng nước trong vắt phản chiếu bầu trời.', emoji: '⚔️' },
  { vi: 'Thiên Bình Công Lý', fr: 'JUSTICE', meaning: 'Sự công bằng và phần thưởng minh bạch cho tất cả nỗ lực của bạn.', emoji: '💍' },
  { vi: 'Ánh Trăng Huyền', fr: 'LUNA', meaning: 'Giấc mơ kỳ diệu hé lộ cơ hội sáng tạo bất ngờ trong đêm tĩnh lặng.', emoji: '🕯️' },
  { vi: 'Thế Giới Tinh Tú', fr: 'WORLD', meaning: 'Chu kỳ viên mãn khép lại hoàn hảo, mở ra chương mới huy hoàng.', emoji: '⚖️' },
];

const GEM_REALMS: TarotRealmDef[] = [
  { vi: 'Lam Bảo Thạch', fr: 'SAPPHIRE' },
  { vi: 'Pha Lê Xanh', fr: 'CRYSTAL' },
  { vi: 'Ngọc Bích', fr: 'JADE' },
  { vi: 'Thạch Anh Tím', fr: 'AMETHYST' },
  { vi: 'Kim Cương Tuyết', fr: 'DIAMOND' },
  { vi: 'Đá Mặt Trăng', fr: 'MOONLIT' },
  { vi: 'Ngọc Lục Bảo', fr: 'EMERALD' },
  { vi: 'Hồng Ngọc Ruby', fr: 'RUBY' },
  { vi: 'Opale Huyền Ảo', fr: 'OPAL' },
  { vi: 'Hoàng Ngọc Nắng', fr: 'TOPAZ' },
  { vi: 'Ngọc Lam Biển', fr: 'AQUA' },
  { vi: 'Thiên Thanh Lapis', fr: 'LAPIS' },
  { vi: 'Ngọc Trai Đêm', fr: 'PEARL' },
  { vi: 'Hổ Phách Cổ', fr: 'AMBER' },
  { vi: 'Thạch Anh Hồng', fr: 'QUARTZ' },
  { vi: 'Ngọc Lựu Đỏ', fr: 'GARNET' },
  { vi: 'Đá Hoàng Tinh', fr: 'CITRINE' },
  { vi: 'Thủy Tinh Beryl', fr: 'BERYL' },
  { vi: 'Ngọc Tím Tanzan', fr: 'TANZAN' },
  { vi: 'Đá Cực Quang', fr: 'AURORA' },
  { vi: 'Thiên Thạch Sao', fr: 'METEOR' },
  { vi: 'Nguyệt Ngọc Selen', fr: 'SELENITE' },
  { vi: 'Đá Ngân Hà', fr: 'GALAXY' },
  { vi: 'Ngọc Sương Lam', fr: 'AZURE' },
  { vi: 'Hắc Ngọc Onyx', fr: 'ONYX' },
  { vi: 'Ngọc Hồng Spinel', fr: 'SPINEL' },
  { vi: 'Đá Thái Dương', fr: 'HELIOS' },
  { vi: 'Ngọc Băng Zircon', fr: 'ZIRCON' },
  { vi: 'Ngọc Lục Peridot', fr: 'PERIDOT' },
  { vi: 'Bảo Thạch Tinh Vân', fr: 'NEBULA' },
];

const FLORAL_ARCHETYPES: TarotArchetypeDef[] = [
  { vi: 'Tinh Linh', fr: 'SPIRIT', kanji: '花', meaning: 'Vẻ đẹp rực rỡ và hương thơm dịu dàng mang lại niềm vui trọn vẹn hôm nay.', emoji: '🌸' },
  { vi: 'Làn Sóng', fr: 'WAVE', kanji: '波', meaning: 'Dòng chảy thuận lợi cuốn đi mọi muộn phiền, đưa tin vui cập bến.', emoji: '🌊' },
  { vi: 'Thần Gió', fr: 'WIND', kanji: '風', meaning: 'Làn gió nhẹ nhàng nâng đỡ từng bước chân và bảo vệ tâm hồn bạn.', emoji: '🌬️' },
  { vi: 'Bọt Ngọc', fr: 'BUBBLE', kanji: '泡', meaning: 'Thanh lọc năng lượng cũ, để lại tâm trạng nhẹ bẫng và thư thái.', emoji: '🫧' },
  { vi: 'Giấc Mơ Hoa', fr: 'SLEEP', kanji: '眠', meaning: 'Giấc nghỉ bình yên tiếp thêm nguồn cảm hứng diệu kỳ cho ngày mai.', emoji: '🌙' },
  { vi: 'Khiên Phép', fr: 'SHIELD', kanji: '盾', meaning: 'Lá chắn ấm áp che chở bạn khỏi mọi áp lực và điều không như ý.', emoji: '🛡️' },
  { vi: 'Đám Mây Hồng', fr: 'FLOAT', kanji: '浮', meaning: 'Bay bổng tự do trên những đám mây hồng, đón nhận cơ hội bất ngờ.', emoji: '🎈' },
  { vi: 'Vòng Lặp', fr: 'LOOP', kanji: '輪', meaning: 'Kết nối bền chặt và những duyên lành lặp lại theo cách kỳ diệu.', emoji: '♾️' },
  { vi: 'Bước Chạy Xuân', fr: 'DASH', kanji: '駆', meaning: 'Bước bứt phá nhanh nhẹn giúp bạn hoàn thành mục tiêu sớm hơn dự kiến.', emoji: '🦊' },
  { vi: 'Phép Chuyển Hóa', fr: 'CHANGE', kanji: '替', meaning: 'Sự thay đổi tích cực mang đến góc nhìn mới mẻ và tràn đầy hy vọng.', emoji: '✨' },
  { vi: 'Đại Đóa', fr: 'BLOOM', kanji: '大', meaning: 'Tấm lòng rộng mở đón nhận thành quả lớn lao và sự trân trọng.', emoji: '🌺' },
  { vi: 'Cánh Hoa Nhỏ', fr: 'PETAL', kanji: '小', meaning: 'Những niềm vui nhỏ xinh tích tụ thành hạnh phúc ngọt ngào mỗi ngày.', emoji: '🌷' },
  { vi: 'Cơn Mưa Hoa', fr: 'SHOWER', kanji: '桜', meaning: 'Khoảnh khắc lãng mạn như mưa hoa hồng phấn mang may mắn bất ngờ.', emoji: '🌹' },
  { vi: 'Đài Sen', fr: 'LOTUS', kanji: '蓮', meaning: 'Tâm thế an nhiên, thanh khiết giúp bạn tỏa sáng giữa mọi biến động.', emoji: '🪷' },
  { vi: 'Vũ Điệu', fr: 'DANCE', kanji: '舞', meaning: 'Sự chuyển mình diệu kỳ giúp bạn rạng ngời theo nét riêng độc đáo.', emoji: '🦋' },
  { vi: 'Khu Vườn Hoa', fr: 'GARDEN', kanji: '庭', meaning: 'Trăm hoa đua nở báo hiệu một ngày tràn ngập yêu thương và tài lộc.', emoji: '💐' },
];

const FLORAL_REALMS: TarotRealmDef[] = [
  { vi: 'Anh Đào', fr: 'SAKURA' },
  { vi: 'Mẫu Đơn', fr: 'PEONY' },
  { vi: 'Tử Đằng', fr: 'WISTERIA' },
  { vi: 'Hoa Trà Đỏ', fr: 'CAMELLIA' },
  { vi: 'Cẩm Tú Cầu', fr: 'AJISAI' },
  { vi: 'Mộc Lan', fr: 'MAGNOLIA' },
  { vi: 'Bỉ Ngạn Vàng', fr: 'LYCORIS' },
  { vi: 'Diên Vĩ Tím', fr: 'IRIS' },
  { vi: 'Cúc Hoàng Gia', fr: 'KIKU' },
  { vi: 'Mai Trắng', fr: 'UME' },
  { vi: 'Linh Lan', fr: 'SUZURAN' },
  { vi: 'Chi Anh Hồng', fr: 'SHIBA' },
  { vi: 'Sen Ngọc', fr: 'HASU' },
  { vi: 'Quỳnh Đêm', fr: 'GEKKA' },
  { vi: 'Thược Dược', fr: 'DAHLIA' },
  { vi: 'Chuông Xanh', fr: 'KIKYO' },
  { vi: 'Thủy Tiên', fr: 'SUISEN' },
  { vi: 'Mộc Tê Vàng', fr: 'KINMOK' },
  { vi: 'Phù Dung', fr: 'FUYO' },
  { vi: 'Phong Lữ', fr: 'AONI' },
  { vi: 'Đỗ Quyên', fr: 'TSUTSUJI' },
  { vi: 'Thảo Quả Hồng', fr: 'COSMOS' },
  { vi: 'Violet Rừng', fr: 'SUMIRE' },
  { vi: 'Dạ Lan Hương', fr: 'HYACINTH' },
  { vi: 'Cỏ Bốn Lá', fr: 'CLOVER' },
  { vi: 'Lưu Ly Xanh', fr: 'RURI' },
  { vi: 'Bồ Công Anh', fr: 'TANPOPO' },
  { vi: 'Mười Giờ', fr: 'MATSUBA' },
  { vi: 'Tường Vi', fr: 'NOIBARA' },
  { vi: 'Hải Đường', fr: 'KAIDO' },
];

function buildDeckCards(
  deckId: 'deck-candy' | 'deck-gem' | 'deck-floral',
  archetypes: TarotArchetypeDef[],
  realms: TarotRealmDef[],
  konpeitoBase: number,
  konpeitoStep: number
): TarotCardDef[] {
  return Array.from({ length: 480 }, (_, idx) => {
    const num = idx + 1;
    const archIdx = idx % archetypes.length;
    const realmIdx = Math.floor(idx / archetypes.length) % realms.length;
    const arch = archetypes[archIdx];
    const realm = realms[realmIdx];
    const rarity: TarotCardDef['rarity'] =
      idx < 160 ? 'Thường' : idx < 300 ? 'Hiếm' : idx < 410 ? 'Sử Thi' : 'Huyền Thoại';
    const sceneType = TAROT_SCENES[(idx + (deckId === 'deck-gem' ? 4 : deckId === 'deck-floral' ? 8 : 0)) % TAROT_SCENES.length];
    const skyTone = TAROT_SKIES[(idx + Math.floor(idx / 16)) % TAROT_SKIES.length];
    const romanNumeral = toRomanNumeral(num);
    const uniqueCardTitle = `${arch.vi} ${realm.vi}`;
    const uniqueFrenchTitle = `${arch.fr} · ${realm.fr}`;

    return {
      id: `${deckId === 'deck-candy' ? 'candy' : deckId === 'deck-gem' ? 'gem' : 'floral'}-${num}`,
      cardNumber: num,
      romanNumeral,
      deckId,
      frenchTitle: uniqueFrenchTitle,
      kanjiCrest: arch.kanji,
      name: `${romanNumeral} · ${uniqueCardTitle}`,
      emoji: arch.emoji,
      meaning: `${arch.meaning} (Lá ${romanNumeral} ${uniqueCardTitle} — ${uniqueFrenchTitle}, độ hiếm ${rarity}).`,
      rarity,
      konpeito: konpeitoBase + (num % 5) * konpeitoStep + (rarity === 'Huyền Thoại' ? 35 : rarity === 'Sử Thi' ? 20 : rarity === 'Hiếm' ? 10 : 0),
      sceneType,
      skyTone,
    };
  });
}

export const TAROT_DECKS: TarotDeckDef[] = [
  {
    id: 'deck-candy',
    name: 'Bộ Bài Kẹo Ngọt Le Jardin',
    subtitle: 'Le Jardin du Roi · 480 Lá Độc Bản',
    emoji: '🍬',
    previewImage: '/assets/aistudio/61b56074bd026eb1c15a8e007eda8149_2cfeae82.jpg',
    description: 'Bộ bài 480 lá phong cách Le Jardin du Roi Tarot với 480 tên gọi ngọt ngào không trùng lặp.',
    cards: buildDeckCards('deck-candy', CANDY_ARCHETYPES, CANDY_REALMS, 35, 10),
  },
  {
    id: 'deck-gem',
    name: 'Bộ Bài Đá Quý Thiên Hà',
    subtitle: 'Cinnamoroll Céleste · 480 Lá Độc Bản',
    emoji: '💎',
    previewImage: '/assets/aistudio/6fbd42b519306bfb3d1c960b8692027a_34f7c1eb.jpg',
    description: 'Bộ bài 480 lá phong cách Cinnamoroll Thiên Hà xanh pastel với 480 tên bảo thạch riêng biệt.',
    cards: buildDeckCards('deck-gem', GEM_ARCHETYPES, GEM_REALMS, 40, 12),
  },
  {
    id: 'deck-floral',
    name: 'Bộ Bài Hoa Anh Đào Sakura',
    subtitle: 'Sakura Magique · 480 Lá Độc Bản',
    emoji: '🌸',
    previewImage: '/assets/aistudio/74596e8cf4828cd3bb785107546ebaf6_2a8d4565.jpg',
    description: 'Bộ bài 480 lá phong cách Thẻ Bài Sakura hồng rực rỡ với 480 loài hoa tinh linh khác nhau.',
    cards: buildDeckCards('deck-floral', FLORAL_ARCHETYPES, FLORAL_REALMS, 38, 10),
  },
];

export const TAROT_DECK = TAROT_DECKS[0].cards.map((c, i) => ({
  id: i,
  name: c.name,
  emoji: c.emoji,
  meaning: c.meaning,
}));

export const MYSTERY_CASES = [
  {
    id: 'case-1',
    title: 'Chương 1: Chiếc Bánh Dâu Biến Mất Lúc Nửa Đêm',
    clues: [
      'Trên nền gỗ có dấu chân nhỏ dính đường bột hình bàn chân hồ ly.',
      'Chiếc chuông gió không reo — nghĩa là thủ phạm đi vào từ cửa sổ bếp.',
      'Cạnh khay bánh có rơi lại một chiếc nơ màu cam đào.',
    ],
    question: 'Ai là người đã lẻn ăn vụng chiếc bánh dâu?',
    options: ['Chú mèo đen trên mái', 'Cáo con Mochi thích ăn ngọt', 'Kỵ sĩ Noctis tuần tra'],
    correctIndex: 1,
    rewardCoins: 110,
  },
  {
    id: 'case-2',
    title: 'Chương 2: Mật Mã Chiếc Đồng Hồ Sáp Đỏ',
    clues: [
      'Lá thư để lại ba chữ số: 2 - 5 - 12.',
      'Gợi ý trên phong bì: "Số thứ tự chữ cái tạo nên hương vị yêu thích của tiệm: B - E - ... không, thử đếm tháng sinh nhật!"',
      'Tháng 12 có 31 ngày, nhưng mật mã cổ xoay kim đồng hồ về đúng giờ bánh ra lò: 3 giờ chiều (15:00).',
    ],
    question: 'Giờ hẹn bí mật được giấu trong mật mã là mấy giờ?',
    options: ['12:00 trưa', '15:00 chiều', '00:00 nửa đêm'],
    correctIndex: 1,
    rewardCoins: 130,
  },
  {
    id: 'case-3',
    title: 'Chương 3: Bóng Đèn Tím Trong Thư Viện Cổ',
    clues: [
      'Cây nến thứ nhất tắt khi cửa sổ đóng kín.',
      'Sách trên kệ số 4 bị rút ra khỏi hàng, lộ ra một hộp nhạc cổ.',
      'Giai điệu hộp nhạc khớp với tên cuốn sách "Bí Mật Kem Mây".',
    ],
    question: 'Đâu là chìa khóa mở ngăn bí mật trong thư viện?',
    options: ['Thổi tắt hết nến', 'Mở hộp nhạc sau kệ số 4', 'Gõ vào khung cửa sổ'],
    correctIndex: 1,
    rewardCoins: 150,
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    topic: 'Pokemon',
    question: 'Loài Pokemon nào mang số thứ tự Pokédex Quốc Gia #0025?',
    options: ['Eevee', 'Pikachu', 'Jigglypuff', 'Bulbasaur'],
    correctIndex: 1,
  },
  {
    id: 'q2',
    topic: 'Pokemon',
    question: 'Hiện tại Bách Khoa Toàn Thư Pokemon có tổng cộng bao nhiêu loài (tính đến Pecharunt)?',
    options: ['898 loài', '905 loài', '1.025 loài', '1.150 loài'],
    correctIndex: 2,
  },
  {
    id: 'q3',
    topic: 'Linh Thú',
    question: 'Tại Tiệm Bánh Giấc Mơ, người dùng có thể nuôi tối đa bao nhiêu bé Linh Thú?',
    options: ['10 bé', '15 bé', '30 bé', '5 bé'],
    correctIndex: 2,
  },
  {
    id: 'q4',
    topic: 'Đố Mẹo',
    question: 'Cái gì càng nướng càng thơm, càng chia sẻ càng thấy ngọt ngào?',
    options: ['Chiếc bánh giấc mơ', 'Cục nước đá', 'Cây kéo sắt', 'Tờ giấy trắng'],
    correctIndex: 0,
  },
  {
    id: 'q5',
    topic: 'Pokemon',
    question: 'Alcremie (#0869) — Pokemon bánh kem đáng yêu — thuộc hệ nào?',
    options: ['Lửa (Fire)', 'Tiên (Fairy)', 'Nước (Water)', 'Cỏ (Grass)'],
    correctIndex: 1,
  },
  {
    id: 'q6',
    topic: 'Âm Nhạc',
    question: 'Bong bóng Máy Nghe Nhạc ở Tiệm Bánh Giấc Mơ nằm ngay phía dưới bong bóng nào?',
    options: ['Bong bóng Linh Thú', 'Thanh tìm kiếm', 'Chân trang', 'Kệ thể loại'],
    correctIndex: 0,
  },
  {
    id: 'q7',
    topic: 'Pokemon',
    question: 'Loài Pokemon hệ Tiên nào có dải ruy băng hồng mềm mại tiến hóa từ Eevee?',
    options: ['Espeon', 'Sylveon', 'Umbreon', 'Glaceon'],
    correctIndex: 1,
  },
  {
    id: 'q8',
    topic: 'Pokemon',
    question: 'Chú cún bột bánh thơm mùi bánh nướng vùng Paldea (#0926) có tên là gì?',
    options: ['Fidough', 'Yamper', 'Growlithe', 'Rockruff'],
    correctIndex: 0,
  },
  {
    id: 'q9',
    topic: 'Tiệm Bánh',
    question: 'Slogan chính thức của Tiệm Bánh Giấc Mơ là câu nào dưới đây?',
    options: [
      'Nơi những giấc mơ được nướng thành câu chuyện.',
      'Thế giới của những chiếc bánh khổng lồ.',
      'Mỗi ngày một công thức bí mật.',
      'Hương thơm lan tỏa khắp ngân hà.',
    ],
    correctIndex: 0,
  },
  {
    id: 'q10',
    topic: 'Đố Mẹo',
    question: 'Cái gì có cổ nhưng không có đầu, có thân nhưng không có chân, hay đứng cạnh bình hoa?',
    options: ['Chiếc bình trà / chai lọ', 'Chiếc ghế gỗ', 'Cuốn sổ tay', 'Chiếc đồng hồ'],
    correctIndex: 0,
  },
  {
    id: 'q11',
    topic: 'Đố Mẹo',
    question: 'Cái gì càng lau càng ướt, nhưng lại giúp đồ vật khác khô ráo?',
    options: ['Miếng bọt biển', 'Chiếc khăn lau', 'Tờ giấy nướng', 'Chiếc thìa bạc'],
    correctIndex: 1,
  },
  {
    id: 'q12',
    topic: 'Logic',
    question: 'Trong hộp bánh có 12 chiếc macaron. Bạn lấy đi 4 chiếc rồi tặng bạn 2 chiếc trong số đó. Vậy bạn đang giữ bao nhiêu chiếc?',
    options: ['8 chiếc', '6 chiếc', '2 chiếc', '4 chiếc'],
    correctIndex: 2,
  },
  {
    id: 'q13',
    topic: 'Logic',
    question: 'Mỗi ngày một bông hoa ma thuật nở gấp đôi diện tích hôm trước. Ngày thứ 10 hoa phủ kín khu vườn. Hỏi ngày thứ mấy hoa phủ được một nửa khu vườn?',
    options: ['Ngày thứ 5', 'Ngày thứ 8', 'Ngày thứ 9', 'Ngày thứ 7'],
    correctIndex: 2,
  },
  {
    id: 'q14',
    topic: 'Cổ Tích',
    question: 'Ngôi nhà bánh gừng phủ đầy kẹo ngọt xuất hiện trong câu chuyện cổ tích kinh điển nào?',
    options: ['Hansel và Gretel', 'Cô Bé Lọ Lem', 'Nàng Bạch Tuyết', 'Công Chúa Ngủ Trong Rừng'],
    correctIndex: 0,
  },
  {
    id: 'q15',
    topic: 'Linh Thú',
    question: 'Trong bong bóng Nuôi Linh Thú, 4 thao tác chăm sóc cơ bản cho bé là gì?',
    options: [
      'Cho ăn, Chăm sóc, Huấn luyện, Chơi cùng',
      'Đi ngủ, Nấu ăn, Đọc sách, Vẽ tranh',
      'Bơi lội, Chạy bộ, Hát ca, Mua sắm',
      'Tưới cây, Câu cá, Xem phim, Giải đố',
    ],
    correctIndex: 0,
  },
  {
    id: 'q16',
    topic: 'Góc Giải Trí',
    question: 'Hồ nào ở Khu Rừng Kỳ Ảo cho phép bạn thả sao gửi điều ước và nhận quà may mắn?',
    options: ['Hồ Câu Cá', 'Hồ Ước Nguyện', 'Thác Nước Sữa Dâu', 'Hồ Ánh Trăng'],
    correctIndex: 1,
  },
  {
    id: 'q17',
    topic: 'Pokemon',
    question: 'Loài Pokemon Huyền Ảo nào đứng ở vị trí cuối cùng #1025 trong Bách Khoa Toàn Thư hiện tại?',
    options: ['Mew', 'Arceus', 'Pecharunt', 'Terapagos'],
    correctIndex: 2,
  },
  {
    id: 'q18',
    topic: 'Đố Mẹo',
    question: 'Thứ gì luôn đến vào đúng 00:00 mỗi đêm nhưng chưa bao giờ đến vào ban trưa?',
    options: ['Ánh bình minh', 'Ngày mới', 'Cơn mưa rào', 'Cầu vồng pastel'],
    correctIndex: 1,
  },
];

export const FARM_PLOTS_PER_ZONE = 14;

export interface FarmZoneDef {
  id: FarmZoneId;
  name: string;
  shortName: string;
  emoji: string;
  tagline: string;
  plotCount: number;
  badgeStyle: string;
  cardBorderStyle: string;
  activeTabStyle: string;
}

export interface FarmCrop {
  id: string;
  name: string;
  emoji: string;
  zoneId: FarmZoneId;
  growSeconds: number;
  rewardCoins: number;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi';
}

export const FARM_ZONES: FarmZoneDef[] = [
  {
    id: 'flowers',
    name: 'Vườn Hoa Ngọt Ngào',
    shortName: 'Vườn Hoa',
    emoji: '🌸',
    tagline: '14 luống đất chuyên trồng hoa thơm, hoa hồng & cánh hoa pastel',
    plotCount: FARM_PLOTS_PER_ZONE,
    badgeStyle: 'bg-pink-500/15 tbgm-permanent-black border-pink-300/60 dark:border-pink-700/60',
    cardBorderStyle: 'border-pink-200 dark:border-pink-800/80',
    activeTabStyle: 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-transparent shadow-md',
  },
  {
    id: 'fruits',
    name: 'Vườn Trái Cây Mọng Ngọt',
    shortName: 'Trái Cây',
    emoji: '🍓',
    tagline: '14 ô đất màu mỡ cho các loại trái cây nhiệt đới & quả mọng tươi',
    plotCount: FARM_PLOTS_PER_ZONE,
    badgeStyle: 'bg-amber-500/15 tbgm-permanent-black border-amber-300/60 dark:border-amber-700/60',
    cardBorderStyle: 'border-amber-200 dark:border-amber-800/80',
    activeTabStyle: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-transparent shadow-md',
  },
  {
    id: 'veggies',
    name: 'Vườn Rau Củ Xanh Mướt',
    shortName: 'Rau Củ',
    emoji: '🥬',
    tagline: '14 ô đất hữu cơ trồng rau củ tươi giòn và gia vị thơm nồng',
    plotCount: FARM_PLOTS_PER_ZONE,
    badgeStyle: 'bg-emerald-500/15 tbgm-permanent-black border-emerald-300/60 dark:border-emerald-700/60',
    cardBorderStyle: 'border-emerald-200 dark:border-emerald-800/80',
    activeTabStyle: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-transparent shadow-md',
  },
  {
    id: 'mushrooms-nuts',
    name: 'Khu Nấm Rừng & Hạt Bùi',
    shortName: 'Nấm & Hạt',
    emoji: '🍄',
    tagline: '14 ô đất ẩm mịn nuôi nấm rừng quý hiếm, ngũ cốc và các loại hạt',
    plotCount: FARM_PLOTS_PER_ZONE,
    badgeStyle: 'bg-violet-500/15 tbgm-permanent-black border-violet-300/60 dark:border-violet-700/60',
    cardBorderStyle: 'border-violet-200 dark:border-violet-800/80',
    activeTabStyle: 'bg-gradient-to-r from-violet-500 to-purple-500 text-white border-transparent shadow-md',
  },
];

export const FARM_CROPS: FarmCrop[] = [
  // 🌸 VƯỜN HOA (10 loại hạt giống)
  { id: 'crop-lavender', name: 'Oải Hương Mơ', emoji: '🪻', zoneId: 'flowers', growSeconds: 12, rewardCoins: 55, rarity: 'Hiếm' },
  { id: 'crop-bouquet', name: 'Bó Hoa Dại Pastel', emoji: '💐', zoneId: 'flowers', growSeconds: 14, rewardCoins: 65, rarity: 'Sử Thi' },
  { id: 'crop-rose', name: 'Hoa Hồng Nhung', emoji: '🌹', zoneId: 'flowers', growSeconds: 11, rewardCoins: 52, rarity: 'Hiếm' },
  { id: 'crop-hibiscus', name: 'Hoa Dâm Bụt Nhiệt Đới', emoji: '🌺', zoneId: 'flowers', growSeconds: 10, rewardCoins: 48, rarity: 'Thường' },
  { id: 'crop-tulip', name: 'Hoa Tulip Hồng Phấn', emoji: '🌷', zoneId: 'flowers', growSeconds: 9, rewardCoins: 44, rarity: 'Thường' },
  { id: 'crop-lotus', name: 'Hoa Sen Ngọc Bích', emoji: '🪷', zoneId: 'flowers', growSeconds: 15, rewardCoins: 70, rarity: 'Sử Thi' },
  { id: 'crop-blossom', name: 'Hoa Anh Đào Mùa Xuân', emoji: '🌸', zoneId: 'flowers', growSeconds: 12, rewardCoins: 58, rarity: 'Hiếm' },
  { id: 'crop-rosette', name: 'Hoa Cúc Hoàng Gia', emoji: '🏵️', zoneId: 'flowers', growSeconds: 13, rewardCoins: 60, rarity: 'Hiếm' },
  { id: 'crop-sunflower', name: 'Hoa Hướng Dương Nắng', emoji: '🌻', zoneId: 'flowers', growSeconds: 9, rewardCoins: 45, rarity: 'Thường' },
  { id: 'crop-daisy', name: 'Hoa Cúc Họa Mi', emoji: '🌼', zoneId: 'flowers', growSeconds: 7, rewardCoins: 36, rarity: 'Thường' },

  // 🍓 VƯỜN TRÁI CÂY (17 loại hạt giống)
  { id: 'crop-straw', name: 'Dâu Tây Hồng', emoji: '🍓', zoneId: 'fruits', growSeconds: 8, rewardCoins: 35, rarity: 'Thường' },
  { id: 'crop-cherry', name: 'Cherry Ngọt', emoji: '🍒', zoneId: 'fruits', growSeconds: 10, rewardCoins: 45, rarity: 'Thường' },
  { id: 'crop-apple', name: 'Táo Đỏ Mật Ong', emoji: '🍎', zoneId: 'fruits', growSeconds: 9, rewardCoins: 42, rarity: 'Thường' },
  { id: 'crop-watermelon', name: 'Dưa Hấu Đỏ Mọng', emoji: '🍉', zoneId: 'fruits', growSeconds: 12, rewardCoins: 54, rarity: 'Hiếm' },
  { id: 'crop-peach', name: 'Đào Tiên Mềm Ngọt', emoji: '🍑', zoneId: 'fruits', growSeconds: 13, rewardCoins: 62, rarity: 'Sử Thi' },
  { id: 'crop-orange', name: 'Cam Mật Nắng Sớm', emoji: '🍊', zoneId: 'fruits', growSeconds: 8, rewardCoins: 38, rarity: 'Thường' },
  { id: 'crop-mango', name: 'Xoài Cát Hoàng Kim', emoji: '🥭', zoneId: 'fruits', growSeconds: 11, rewardCoins: 50, rarity: 'Hiếm' },
  { id: 'crop-pineapple', name: 'Dứa Mật Vàng Ươm', emoji: '🍍', zoneId: 'fruits', growSeconds: 11, rewardCoins: 52, rarity: 'Hiếm' },
  { id: 'crop-banana', name: 'Chuối Ngự Thơm Lừng', emoji: '🍌', zoneId: 'fruits', growSeconds: 7, rewardCoins: 34, rarity: 'Thường' },
  { id: 'crop-lemon', name: 'Chanh Vàng Thanh Mát', emoji: '🍋', zoneId: 'fruits', growSeconds: 7, rewardCoins: 34, rarity: 'Thường' },
  { id: 'crop-melon', name: 'Dưa Lưới Nhật Bản', emoji: '🍈', zoneId: 'fruits', growSeconds: 14, rewardCoins: 68, rarity: 'Sử Thi' },
  { id: 'crop-pear', name: 'Lê Tuyết Giòn Ngọt', emoji: '🍐', zoneId: 'fruits', growSeconds: 9, rewardCoins: 42, rarity: 'Thường' },
  { id: 'crop-kiwi', name: 'Kiwi Ngọc Lục', emoji: '🥝', zoneId: 'fruits', growSeconds: 10, rewardCoins: 48, rarity: 'Hiếm' },
  { id: 'crop-avocado', name: 'Bơ Sáp Béo Ngậy', emoji: '🥑', zoneId: 'fruits', growSeconds: 12, rewardCoins: 56, rarity: 'Hiếm' },
  { id: 'crop-blueberry', name: 'Việt Quất Mây Xanh', emoji: '🫐', zoneId: 'fruits', growSeconds: 11, rewardCoins: 54, rarity: 'Hiếm' },
  { id: 'crop-grape', name: 'Nho Mẫu Đơn Tím', emoji: '🍇', zoneId: 'fruits', growSeconds: 13, rewardCoins: 64, rarity: 'Sử Thi' },
  { id: 'crop-coconut', name: 'Dừa Xiêm Kem Sữa', emoji: '🥥', zoneId: 'fruits', growSeconds: 10, rewardCoins: 48, rarity: 'Thường' },

  // 🥬 VƯỜN RAU CỦ (15 loại hạt giống)
  { id: 'crop-tomato', name: 'Cà Chua Bi Đỏ', emoji: '🍅', zoneId: 'veggies', growSeconds: 7, rewardCoins: 34, rarity: 'Thường' },
  { id: 'crop-chili', name: 'Ớt Đỏ Cay Nồng', emoji: '🌶️', zoneId: 'veggies', growSeconds: 8, rewardCoins: 38, rarity: 'Thường' },
  { id: 'crop-carrot', name: 'Cà Rốt Mật Giòn', emoji: '🥕', zoneId: 'veggies', growSeconds: 7, rewardCoins: 35, rarity: 'Thường' },
  { id: 'crop-corn', name: 'Bắp Ngô Nếp Ngọt', emoji: '🌽', zoneId: 'veggies', growSeconds: 9, rewardCoins: 44, rarity: 'Thường' },
  { id: 'crop-pea-pod', name: 'Đậu Hà Lan Tươi', emoji: '🫛', zoneId: 'veggies', growSeconds: 8, rewardCoins: 40, rarity: 'Thường' },
  { id: 'crop-leafy-green', name: 'Cải Thảo Xanh Non', emoji: '🥬', zoneId: 'veggies', growSeconds: 6, rewardCoins: 32, rarity: 'Thường' },
  { id: 'crop-bell-pepper', name: 'Ớt Chuông Xanh Giòn', emoji: '🫑', zoneId: 'veggies', growSeconds: 9, rewardCoins: 42, rarity: 'Thường' },
  { id: 'crop-broccoli', name: 'Bông Cải Xanh Mập', emoji: '🥦', zoneId: 'veggies', growSeconds: 10, rewardCoins: 48, rarity: 'Hiếm' },
  { id: 'crop-cucumber', name: 'Dưa Chuột Thanh Mát', emoji: '🥒', zoneId: 'veggies', growSeconds: 7, rewardCoins: 36, rarity: 'Thường' },
  { id: 'crop-eggplant', name: 'Cà Tím Bóng Mượt', emoji: '🍆', zoneId: 'veggies', growSeconds: 9, rewardCoins: 44, rarity: 'Thường' },
  { id: 'crop-sweet-potato', name: 'Khoai Lang Mật Nướng', emoji: '🍠', zoneId: 'veggies', growSeconds: 11, rewardCoins: 54, rarity: 'Hiếm' },
  { id: 'crop-potato', name: 'Khoai Tây Bơ Vàng', emoji: '🥔', zoneId: 'veggies', growSeconds: 8, rewardCoins: 40, rarity: 'Thường' },
  { id: 'crop-onion', name: 'Hành Tây Ngọt Dịu', emoji: '🧅', zoneId: 'veggies', growSeconds: 8, rewardCoins: 38, rarity: 'Thường' },
  { id: 'crop-ginger', name: 'Gừng Vàng Ấm Áp', emoji: '🫚', zoneId: 'veggies', growSeconds: 12, rewardCoins: 58, rarity: 'Hiếm' },
  { id: 'crop-garlic', name: 'Tỏi Trắng Thơm Nồng', emoji: '🧄', zoneId: 'veggies', growSeconds: 10, rewardCoins: 46, rarity: 'Hiếm' },

  // 🍄 KHU NẤM & HẠT (6 loại hạt giống)
  { id: 'crop-wheat', name: 'Lúa Mì Vàng', emoji: '🌾', zoneId: 'mushrooms-nuts', growSeconds: 6, rewardCoins: 28, rarity: 'Thường' },
  { id: 'crop-red-mushroom', name: 'Nấm Đỏ Thần Tiên', emoji: '🍄', zoneId: 'mushrooms-nuts', growSeconds: 12, rewardCoins: 60, rarity: 'Sử Thi' },
  { id: 'crop-brown-mushroom', name: 'Nấm Nâu Rừng Sâu', emoji: '🍄\u200D🟫', zoneId: 'mushrooms-nuts', growSeconds: 11, rewardCoins: 54, rarity: 'Hiếm' },
  { id: 'crop-beans', name: 'Đậu Đỏ Ngọt Bùi', emoji: '🫘', zoneId: 'mushrooms-nuts', growSeconds: 8, rewardCoins: 42, rarity: 'Thường' },
  { id: 'crop-chestnut', name: 'Hạt Dẻ Nướng Bơ', emoji: '🌰', zoneId: 'mushrooms-nuts', growSeconds: 13, rewardCoins: 64, rarity: 'Sử Thi' },
  { id: 'crop-peanut', name: 'Đậu Phộng Rang Thơm', emoji: '🥜', zoneId: 'mushrooms-nuts', growSeconds: 9, rewardCoins: 44, rarity: 'Thường' },
];

export function createDefaultFarmPlots(): FarmPlot[] {
  const plots: FarmPlot[] = [];
  let nextId = 1;
  for (const zone of FARM_ZONES) {
    for (let i = 0; i < zone.plotCount; i += 1) {
      plots.push({
        id: nextId,
        zoneId: zone.id,
        cropId: null,
      });
      nextId += 1;
    }
  }
  return plots;
}

export function normalizeFarmPlots(rawPlots?: FarmPlot[] | null): FarmPlot[] {
  const defaults = createDefaultFarmPlots();
  if (!Array.isArray(rawPlots) || rawPlots.length === 0) {
    return defaults;
  }

  const existingById = new Map<number, FarmPlot>();
  for (const plot of rawPlots) {
    if (plot && typeof plot.id === 'number') {
      existingById.set(plot.id, plot);
    }
  }

  return defaults.map((slot) => {
    const saved = existingById.get(slot.id);
    if (!saved) return slot;
    return {
      ...saved,
      id: slot.id,
      zoneId: slot.zoneId,
      cropId: saved.cropId ?? null,
    };
  });
}

export const FARM_DECOR_SLOTS_PER_ZONE = 6;

export interface FarmDecorDef {
  id: string;
  name: string;
  emoji: string;
  category: FarmDecorCategory;
  categoryLabel: string;
  priceDream: number;
  sweetness: number;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  description: string;
}

export const FARM_DECOR_CATEGORIES: Array<{
  id: 'all' | FarmDecorCategory;
  label: string;
  emoji: string;
}> = [
  { id: 'all', label: 'Tất cả', emoji: '✨' },
  { id: 'fence', label: 'Hàng Rào', emoji: '🪵' },
  { id: 'lantern', label: 'Đèn Lồng', emoji: '🏮' },
  { id: 'statue', label: 'Tượng Nhỏ', emoji: '🐰' },
  { id: 'accent', label: 'Tiểu Cảnh', emoji: '⛲' },
];

export const FARM_DECORS: FarmDecorDef[] = [
  // 🪵 Hàng Rào
  {
    id: 'decor-fence-cream',
    name: 'Hàng Rào Gỗ Sữa Kem',
    emoji: '🪵',
    category: 'fence',
    categoryLabel: 'Hàng Rào',
    priceDream: 180,
    sweetness: 15,
    rarity: 'Thường',
    description: 'Hàng rào gỗ sơn màu kem sữa bo tròn xinh xắn bao quanh luống rau hoa.',
  },
  {
    id: 'decor-fence-rose',
    name: 'Hàng Rào Hoa Hồng Leo',
    emoji: '🌹',
    category: 'fence',
    categoryLabel: 'Hàng Rào',
    priceDream: 320,
    sweetness: 28,
    rarity: 'Hiếm',
    description: 'Hàng rào phủ đầy dây hoa hồng nhung nở rộ tỏa hương thơm dịu.',
  },
  {
    id: 'decor-fence-ribbon',
    name: 'Hàng Rào Nơ Pastel',
    emoji: '🎀',
    category: 'fence',
    categoryLabel: 'Hàng Rào',
    priceDream: 480,
    sweetness: 42,
    rarity: 'Hiếm',
    description: 'Hàng rào trắng muốt thắt ruy-băng nơ hồng dâu ngọt ngào.',
  },
  {
    id: 'decor-fence-candy',
    name: 'Hàng Rào Kẹo Mút Cầu Vồng',
    emoji: '🍬',
    category: 'fence',
    categoryLabel: 'Hàng Rào',
    priceDream: 680,
    sweetness: 58,
    rarity: 'Sử Thi',
    description: 'Hàng rào kẹo ngọt lấp lánh biến cả khu vườn thành xứ sở cổ tích.',
  },

  // 🏮 Đèn Lồng
  {
    id: 'decor-lantern-paper',
    name: 'Đèn Lồng Giấy Hồng',
    emoji: '🏮',
    category: 'lantern',
    categoryLabel: 'Đèn Lồng',
    priceDream: 220,
    sweetness: 20,
    rarity: 'Thường',
    description: 'Chiếc đèn lồng giấy phát ánh sáng hồng ấm áp dịu mắt vào buổi tối.',
  },
  {
    id: 'decor-lantern-sakura',
    name: 'Đèn Lồng Hoa Anh Đào',
    emoji: '🪔',
    category: 'lantern',
    categoryLabel: 'Đèn Lồng',
    priceDream: 400,
    sweetness: 36,
    rarity: 'Hiếm',
    description: 'Đèn lồng khắc cánh hoa anh đào xoay nhẹ trong làn gió vườn.',
  },
  {
    id: 'decor-lantern-star',
    name: 'Đèn Lồng Ngôi Sao Mơ',
    emoji: '🌟',
    category: 'lantern',
    categoryLabel: 'Đèn Lồng',
    priceDream: 600,
    sweetness: 52,
    rarity: 'Sử Thi',
    description: 'Tỏa ánh sao vàng óng ánh giúp cây trồng trông càng lung linh.',
  },
  {
    id: 'decor-lantern-fairy',
    name: 'Chuỗi Đèn Đom Đóm Tiên',
    emoji: '✨',
    category: 'lantern',
    categoryLabel: 'Đèn Lồng',
    priceDream: 820,
    sweetness: 70,
    rarity: 'Sử Thi',
    description: 'Dây đèn pha lê đom đóm lấp lánh như bụi phép thuật của tiên hoa.',
  },

  // 🐰 Tượng Nhỏ
  {
    id: 'decor-statue-bunny',
    name: 'Tượng Thỏ Kem Dâu',
    emoji: '🐰',
    category: 'statue',
    categoryLabel: 'Tượng Nhỏ',
    priceDream: 360,
    sweetness: 34,
    rarity: 'Hiếm',
    description: 'Tượng bé thỏ ôm quả dâu tây bằng sứ men bóng cực kỳ đáng yêu.',
  },
  {
    id: 'decor-statue-bear',
    name: 'Tượng Gấu Bông Mật Ong',
    emoji: '🧸',
    category: 'statue',
    categoryLabel: 'Tượng Nhỏ',
    priceDream: 520,
    sweetness: 48,
    rarity: 'Hiếm',
    description: 'Chú gấu nhỏ cầm hũ mật ong đứng canh giữ khu vườn ngọt ngào.',
  },
  {
    id: 'decor-statue-angel',
    name: 'Tượng Tiên Hoa Nhỏ',
    emoji: '🧚',
    category: 'statue',
    categoryLabel: 'Tượng Nhỏ',
    priceDream: 750,
    sweetness: 65,
    rarity: 'Sử Thi',
    description: 'Bức tượng thiên thần hoa ban phước cho khu vườn luôn thơm ngát.',
  },
  {
    id: 'decor-statue-unicorn',
    name: 'Tượng Kỳ Lân Pha Lê',
    emoji: '🦄',
    category: 'statue',
    categoryLabel: 'Tượng Nhỏ',
    priceDream: 1050,
    sweetness: 90,
    rarity: 'Huyền Thoại',
    description: 'Tượng kỳ lân chạm khắc pha lê hồng nâng tầm đẳng cấp khu vườn.',
  },

  // ⛲ Tiểu Cảnh
  {
    id: 'decor-accent-mailbox',
    name: 'Hòm Thư Kẹo Ngọt',
    emoji: '📮',
    category: 'accent',
    categoryLabel: 'Tiểu Cảnh',
    priceDream: 260,
    sweetness: 24,
    rarity: 'Thường',
    description: 'Hòm thư đỏ hồng nhỏ xinh đặt ngay lối vào khu vườn trồng trọt.',
  },
  {
    id: 'decor-accent-swing',
    name: 'Xích Đu Hoa Cỏ',
    emoji: '🎠',
    category: 'accent',
    categoryLabel: 'Tiểu Cảnh',
    priceDream: 700,
    sweetness: 60,
    rarity: 'Sử Thi',
    description: 'Chiếc xích đu gỗ trắng quấn hoa dịu êm để nghỉ chân ngắm vườn.',
  },
  {
    id: 'decor-accent-fountain',
    name: 'Đài Phun Nước Sữa Dâu',
    emoji: '⛲',
    category: 'accent',
    categoryLabel: 'Tiểu Cảnh',
    priceDream: 900,
    sweetness: 78,
    rarity: 'Sử Thi',
    description: 'Đài phun nước đá cẩm thạch hồng tạo âm thanh róc rách thư giãn.',
  },
  {
    id: 'decor-accent-arch',
    name: 'Cổng Vòm Cầu Vồng Hoa',
    emoji: '🌈',
    category: 'accent',
    categoryLabel: 'Tiểu Cảnh',
    priceDream: 1200,
    sweetness: 105,
    rarity: 'Huyền Thoại',
    description: 'Cổng vòm cầu vồng kết từ trăm đóa hoa pastel — biểu tượng Độ ngọt ngào tối thượng!',
  },
];

export function computeFarmSweetness(
  placedDecors?: PlacedFarmDecor[] | null,
  zoneId?: FarmZoneId
): number {
  if (!Array.isArray(placedDecors) || placedDecors.length === 0) return 0;
  return placedDecors.reduce((sum, item) => {
    if (zoneId && item.zoneId !== zoneId) return sum;
    const def = FARM_DECORS.find((d) => d.id === item.decorId);
    return sum + (def ? def.sweetness : 0);
  }, 0);
}

export function getGardenSweetnessTier(totalSweetness: number): {
  title: string;
  emoji: string;
  bonusExp: number;
  nextMilestone: number | null;
} {
  const bonusExp = Math.min(25, Math.floor(totalSweetness / 35));
  if (totalSweetness >= 800) {
    return { title: 'Vườn Cổ Tích Huyền Ảo', emoji: '👑', bonusExp, nextMilestone: null };
  }
  if (totalSweetness >= 450) {
    return { title: 'Vườn Công Chúa Pastel', emoji: '🎀', bonusExp, nextMilestone: 800 };
  }
  if (totalSweetness >= 220) {
    return { title: 'Vườn Ngọt Lịm Tim', emoji: '🍓', bonusExp, nextMilestone: 450 };
  }
  if (totalSweetness >= 80) {
    return { title: 'Vườn Dịu Dàng', emoji: '🌸', bonusExp, nextMilestone: 220 };
  }
  return { title: 'Vườn Chớm Nở', emoji: '🌱', bonusExp, nextMilestone: 80 };
}

export const GEMSTONE_PONDS: GemstonePond[] = [
  {
    id: 'pond-diamond',
    name: 'Hồ Kim Cương Saphia',
    gemstone: 'Kim Cương & Saphia',
    emoji: '💎',
    colorTheme: 'from-blue-500/20 to-indigo-600/20 border-blue-300',
    description: 'Vùng hồ lấp lánh ánh sáng vĩnh cửu phản chiếu từ các tinh thể kim cương nguyên chất dưới đáy.',
    requiredLevel: 1,
  },
  {
    id: 'pond-ruby',
    name: 'Hồ Hồng Ngọc Ruby',
    gemstone: 'Hồng Ngọc',
    emoji: '❤️',
    colorTheme: 'from-rose-500/20 to-red-600/20 border-rose-300',
    description: 'Làn nước ấm áp ngập tràn sắc đỏ hoàng gia, nơi sinh trưởng của những loài cá mang linh khí lửa.',
    requiredLevel: 1,
  },
  {
    id: 'pond-emerald',
    name: 'Hồ Ngọc Lục Bảo',
    gemstone: 'Lục Bảo Emerald',
    emoji: '💚',
    colorTheme: 'from-emerald-500/20 to-green-600/20 border-emerald-300',
    description: 'Khu rừng ngập nước cổ xưa được bao bọc bởi các thạch anh lục bảo thuần khiết và rêu thảo mộc.',
    requiredLevel: 2,
  },
  {
    id: 'pond-amethyst',
    name: 'Hồ Thạch Anh Tím',
    gemstone: 'Thạch Anh Tím',
    emoji: '💜',
    colorTheme: 'from-purple-500/20 to-violet-600/20 border-purple-300',
    description: 'Hồ nước huyền bí phát ra ánh sáng tím dịu êm vào ban đêm, thu hút các loài cá linh thiêng.',
    requiredLevel: 2,
  },
  {
    id: 'pond-turquoise',
    name: 'Hồ Ngọc Lam Turquoise',
    gemstone: 'Ngọc Lam',
    emoji: '🩵',
    colorTheme: 'from-cyan-500/20 to-teal-600/20 border-cyan-300',
    description: 'Mặt nước trong vắt màu xanh ngọc bích ven biển, nơi giao hòa giữa gió trời và sóng nước êm đềm.',
    requiredLevel: 3,
  },
  {
    id: 'pond-topaz',
    name: 'Hồ Hoàng Ngọc Topaz',
    gemstone: 'Hoàng Ngọc',
    emoji: '💛',
    colorTheme: 'from-amber-400/20 to-yellow-600/20 border-amber-300',
    description: 'Hồ nước phản chiếu ánh nắng vàng rực rỡ như hàng triệu viên topaz lấp lánh mặt trời.',
    requiredLevel: 3,
  },
  {
    id: 'pond-amber',
    name: 'Hồ Hổ Phách Amber',
    gemstone: 'Hổ Phách',
    emoji: '🍯',
    colorTheme: 'from-orange-400/20 to-amber-700/20 border-orange-300',
    description: 'Dòng suối mật ngọt đậm đà hương thơm nhựa thông cổ đại và hoa hướng dương.',
    requiredLevel: 4,
  },
  {
    id: 'pond-opal',
    name: 'Hồ Xà Cừ Opal',
    gemstone: 'Xà Cừ Opal',
    emoji: '🌈',
    colorTheme: 'from-pink-400/20 to-indigo-500/20 border-pink-300',
    description: 'Khu hồ đa sắc màu cầu vồng thay đổi theo nhịp đập cảm xúc của người câu cá.',
    requiredLevel: 4,
  },
  {
    id: 'pond-jade',
    name: 'Hồ Ngọc Bích Jade',
    gemstone: 'Ngọc Bích',
    emoji: '🌿',
    colorTheme: 'from-emerald-600/20 to-teal-800/20 border-emerald-400',
    description: 'Không gian thiền tịnh tĩnh lặng bên đồi trà xanh mướt và những giọt sương mai.',
    requiredLevel: 5,
  },
  {
    id: 'pond-pearl',
    name: 'Hồ Ngọc Trai Luminous',
    gemstone: 'Ngọc Trai Biển',
    emoji: '🦪',
    colorTheme: 'from-slate-300/30 to-blue-200/30 border-slate-300',
    description: 'Hồ nước sâu thẳm dưới ánh trăng tròn, nơi những con trai ngậm ngọc quý trăm năm.',
    requiredLevel: 5,
  },
  {
    id: 'pond-crystal',
    name: 'Hồ Thủy Tinh Thạch Crystal',
    gemstone: 'Thủy Tinh Pha Lê',
    emoji: '🔮',
    colorTheme: 'from-sky-300/30 to-indigo-300/30 border-sky-300',
    description: 'Hồ nước tinh khiết tuyệt đối như gương soi thấu tâm can và tương lai.',
    requiredLevel: 6,
  },
  {
    id: 'pond-garnet',
    name: 'Hồ Huyết Ngọc Garnet',
    gemstone: 'Huyết Ngọc',
    emoji: '🍷',
    colorTheme: 'from-rose-700/20 to-zinc-900/30 border-rose-600',
    description: 'Hồ nước sâu thẳm ẩn chứa năng lượng nguyên thủy mạnh mẽ từ lòng đất mẹ.',
    requiredLevel: 6,
  },
];

export const FISH_SPECIES: FishSpecies[] = [
  // ==========================================
  // 1. HỒ KIM CƯƠNG SAPHIA (15 loài)
  // ==========================================
  {
    id: 'fish-dia-1',
    name: 'Cá Vàng Kem Sữa',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 30,
    pondId: 'pond-diamond',
    size: '12 - 18 cm',
    weight: '0.3 - 0.6 kg',
    habitat: 'Vùng nước nông ngập tràn bọt kem sữa tại Hồ Kim Cương Saphia.',
    lore: 'Loài cá hiền lành thường bơi theo đàn hình trái tim mỗi buổi sáng sớm.',
    behavior: 'Thân thiện, thích bơi gần mặt nước khi có người thả mồi bánh ngọt.',
  },
  {
    id: 'fish-dia-2',
    name: 'Cá Bảy Màu Pha Lê',
    emoji: '🐟',
    rarity: 'Thường',
    coins: 32,
    pondId: 'pond-diamond',
    size: '10 - 15 cm',
    weight: '0.2 - 0.4 kg',
    habitat: 'Khe đá kim cương lấp lánh ánh sáng trắng tinh khiết.',
    lore: 'Vảy cá khúc xạ ánh nắng tạo thành bảy sắc cầu vồng mini.',
    behavior: 'Nhanh nhẹn, bơi lội theo từng tầng nước nông.',
  },
  {
    id: 'fish-dia-3',
    name: 'Cá Chép Saphia Xanh',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 35,
    pondId: 'pond-diamond',
    size: '25 - 35 cm',
    weight: '1.0 - 1.8 kg',
    habitat: 'Gốc cây thủy sinh phủ đầy tinh thể saphia xanh biếc.',
    lore: 'Biểu tượng của sự kiên trì vượt vũ môn hóa rồng trong truyền thuyết.',
    behavior: 'Điềm tĩnh, thích săn mồi vào lúc chiều tà.',
  },
  {
    id: 'fish-dia-4',
    name: 'Cá Hồi Kim Cương Trắng',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 55,
    pondId: 'pond-diamond',
    size: '50 - 70 cm',
    weight: '3.5 - 6.0 kg',
    habitat: 'Dòng thác ngầm chảy xiết từ đỉnh núi đá kim cương.',
    lore: 'Thịt cá trắng ngần như ngọc thạch, mang hương vị thanh mát đặc biệt.',
    behavior: 'Lực bơi cực mạnh, thích ngược dòng nước xiết.',
  },
  {
    id: 'fish-dia-5',
    name: 'Cá Đuối Saphia Xanh',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 60,
    pondId: 'pond-diamond',
    size: '45 - 60 cm',
    weight: '2.5 - 4.0 kg',
    habitat: 'Tầng đá ngầm Saphia sâu thẳm phản chiếu ánh sáng xanh biếc.',
    lore: 'Chiếc đuôi mang tinh thể phát sáng giúp chúng dẫn đường trong đêm tối.',
    behavior: 'Thích lướt nhẹ nhàng theo dòng hải lưu xoáy tròn.',
  },
  {
    id: 'fish-dia-6',
    name: 'Cá Trích Ánh Kim Cương',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 58,
    pondId: 'pond-diamond',
    size: '20 - 30 cm',
    weight: '0.8 - 1.5 kg',
    habitat: 'Vùng vịnh nhỏ nơi ánh sáng kim cương chiếu rọi trực tiếp.',
    lore: 'Đàn cá di chuyển đồng bộ tạo thành lớp khiên bảo vệ lung linh.',
    behavior: 'Luôn di chuyển theo bầy đàn lớn hàng trăm con.',
  },
  {
    id: 'fish-dia-7',
    name: 'Cá Lồng Đèn Saphia',
    emoji: '🏮',
    rarity: 'Sử Thi',
    coins: 95,
    pondId: 'pond-diamond',
    size: '30 - 45 cm',
    weight: '1.5 - 2.8 kg',
    habitat: 'Hang động ngầm tối tăm sâu 50 mét dưới lòng hồ.',
    lore: 'Chiếc cơ quan phát sáng trên đầu có tuổi thọ bằng cả đời người.',
    behavior: 'Phát ra ánh sáng xanh huyền bí để thu hút con mồi nhỏ.',
  },
  {
    id: 'fish-dia-8',
    name: 'Cá Rồng Bạch Kim',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 110,
    pondId: 'pond-diamond',
    size: '90 - 120 cm',
    weight: '12.0 - 18.0 kg',
    habitat: 'Trung tâm thủy cung tự nhiên của Hồ Kim Cương.',
    lore: 'Vảy cá cứng như kim cương nguyên khối, không một vết xước.',
    behavior: 'Uy nghi, độc lập, thống trị các loài cá nhỏ quanh vùng.',
  },
  {
    id: 'fish-dia-9',
    name: 'Cá Kiếm Saphia Hoàng Gia',
    emoji: '🗡️',
    rarity: 'Sử Thi',
    coins: 105,
    pondId: 'pond-diamond',
    size: '60 - 85 cm',
    weight: '4.0 - 7.0 kg',
    habitat: 'Khu vực bãi đá ngầm sắc nhọn như chông.',
    lore: 'Chiếc vây kiếm phía trước có thể cắt đứt cả rong biển cứng nhất.',
    behavior: 'Hiếu chiến khi tranh giành lãnh thổ với các loài cá khác.',
  },
  {
    id: 'fish-dia-10',
    name: 'Thần Kình Ngư Kim Cương',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 180,
    pondId: 'pond-diamond',
    size: '220 - 280 cm',
    weight: '60.0 - 90.0 kg',
    habitat: 'Đáy vực sâu thẳm lót đầy kho báu kim cương cổ đại.',
    lore: 'Sinh vật khổng lồ bảo hộ sự thịnh vượng cho toàn bộ Tiệm Bánh.',
    behavior: 'Hiền từ, chỉ lướt qua mặt nước vào những đêm trăng tròn.',
  },
  {
    id: 'fish-dia-11',
    name: 'Cá Voi Saphia Tinh Tú',
    emoji: '🌌',
    rarity: 'Huyền Thoại',
    coins: 195,
    pondId: 'pond-diamond',
    size: '250 - 310 cm',
    weight: '80.0 - 110.0 kg',
    habitat: 'Tầng nước giao hòa giữa ánh sáng bề mặt và vực sâu.',
    lore: 'Trên lưng mang các đốm sáng tựa chòm sao Bắc Đẩu.',
    behavior: 'Phát ra tiếng hát trầm ấm chữa lành tâm hồn mệt mỏi.',
  },
  {
    id: 'fish-dia-12',
    name: 'Cá Thần Saphia Vĩnh Cửu',
    emoji: '💎',
    rarity: 'Huyền Thoại',
    coins: 210,
    pondId: 'pond-diamond',
    size: '280 - 350 cm',
    weight: '100.0 - 140.0 kg',
    habitat: 'Tâm điểm năng lượng tinh thể kim cương thuần khiết nhất.',
    lore: 'Hóa thân từ giọt nước mắt hạnh phúc của Nữ Thần Giấc Mơ.',
    behavior: 'Tối cao, vô cùng hiếm khi xuất hiện trên mặt nước.',
  },
  {
    id: 'fish-dia-13',
    name: 'Bạch Long Vương Kim Cương',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 320,
    pondId: 'pond-diamond',
    size: '350 - 400 cm',
    weight: '200.0 - 280.0 kg',
    habitat: 'Cổng không gian thần thoại dưới đáy Hồ Kim Cương Saphia.',
    lore: 'Chúa tể tối cao của tất cả các loài cá hệ kim cương.',
    behavior: 'Sức mạnh vô song, chỉ những cần thủ xuất sắc mới câu được.',
  },
  {
    id: 'fish-dia-14',
    name: 'Cá Tiên Saphia Cổ Đại',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 300,
    pondId: 'pond-diamond',
    size: '140 - 180 cm',
    weight: '20.0 - 35.0 kg',
    habitat: 'Rừng cột tinh thể kim cương phát sáng rực rỡ.',
    lore: 'Mang đôi cánh mỏng như sương mai và hào quang saphia.',
    behavior: 'Thích lượn lờ quanh các cột tinh thể phát ra âm thanh du dương.',
  },
  {
    id: 'fish-dia-15',
    name: 'Hư Không Saphia Tinh Linh',
    emoji: '✨',
    rarity: 'Thần Thoại',
    coins: 350,
    pondId: 'pond-diamond',
    size: '300 - 380 cm',
    weight: '180.0 - 250.0 kg',
    habitat: 'Khu vực giao thoa giữa các chiều không gian song song.',
    lore: 'Sinh vật bước ra từ những giấc mơ đẹp nhất của trẻ thơ.',
    behavior: 'Có khả năng uốn cong ánh sáng và tàng hình trong chớp mắt.',
  },

  // ==========================================
  // 2. HỒ HỒNG NGỌC RUBY (15 loài)
  // ==========================================
  {
    id: 'fish-rub-1',
    name: 'Cá Bảy Màu Lửa',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 30,
    pondId: 'pond-ruby',
    size: '10 - 16 cm',
    weight: '0.2 - 0.5 kg',
    habitat: 'Vùng nước suối ấm áp màu hồng ngọc.',
    lore: 'Thân hình nhỏ nhắn nhưng tỏa ra hơi ấm dịu nhẹ dễ chịu.',
    behavior: 'Thích bơi thành đàn gần những hòn đá giữ nhiệt.',
  },
  {
    id: 'fish-rub-2',
    name: 'Cá Kiếm Đỏ Son',
    emoji: '🐟',
    rarity: 'Thường',
    coins: 33,
    pondId: 'pond-ruby',
    size: '15 - 22 cm',
    weight: '0.4 - 0.7 kg',
    habitat: 'Dòng chảy róc rách qua các thềm đá ruby đỏ rực.',
    lore: 'Chiếc đuôi dài nhọn như thanh kiếm gấm thêu hoa.',
    behavior: 'Năng động, bơi lội không mệt mỏi suốt cả ngày.',
  },
  {
    id: 'fish-rub-3',
    name: 'Cá Chép Đỏ Tươi',
    emoji: '🐡',
    rarity: 'Thường',
    coins: 36,
    pondId: 'pond-ruby',
    size: '28 - 40 cm',
    weight: '1.2 - 2.2 kg',
    habitat: 'Hồ nước nông ngập tràn cánh hoa hồng nhung rơi xuống.',
    lore: 'Biểu tượng của niềm vui và sự nhiệt huyết trong cuộc sống.',
    behavior: 'Phàm ăn, dễ dàng tập trung khi thả mồi bột bánh.',
  },
  {
    id: 'fish-rub-4',
    name: 'Cá Koi Hồng Ngọc',
    emoji: '🎏',
    rarity: 'Hiếm',
    coins: 55,
    pondId: 'pond-ruby',
    size: '35 - 50 cm',
    weight: '1.8 - 3.2 kg',
    habitat: 'Dòng suối nước ấm áp sắc đỏ rực rỡ của Hồ Hồng Ngọc Ruby.',
    lore: 'Biểu tượng của sự may mắn và tình yêu nồng cháy trong tiệm bánh.',
    behavior: 'Hay tung tăng nhảy múa trên mặt nước khi nghe tiếng chuông gió.',
  },
  {
    id: 'fish-rub-5',
    name: 'Cá Hồng Vỹ Hỏa Tinh',
    emoji: '🦐',
    rarity: 'Hiếm',
    coins: 58,
    pondId: 'pond-ruby',
    size: '40 - 55 cm',
    weight: '2.0 - 3.5 kg',
    habitat: 'Vùng nước sâu vừa có nhiệt độ ấm áp ổn định.',
    lore: 'Chiếc đuôi đỏ rực như ngọn lửa nhỏ bập bùng dưới nước.',
    behavior: 'Săn mồi về đêm, bơi lội uyển chuyển nhẹ nhàng.',
  },
  {
    id: 'fish-rub-6',
    name: 'Cá Vược Ruby Lửa',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 62,
    pondId: 'pond-ruby',
    size: '45 - 65 cm',
    weight: '2.5 - 4.5 kg',
    habitat: 'Góc khuất dưới các phiến đá hồng ngọc khổng lồ.',
    lore: 'Loài vược có sức mạnh cơ bắp đáng kinh ngạc trong dòng nước ấm.',
    behavior: 'Canh gác lãnh thổ rất nghiêm ngặt.',
  },
  {
    id: 'fish-rub-7',
    name: 'Cá Rồng Hỏa Diệm',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 100,
    pondId: 'pond-ruby',
    size: '80 - 110 cm',
    weight: '10.0 - 15.0 kg',
    habitat: 'Mạch nước nóng ngầm phun trào khoáng chất ruby.',
    lore: 'Vảy cá phát ra nhiệt độ ấm áp như lò nướng bánh mì mới ra lò.',
    behavior: 'Thích bơi ngược dòng nước nóng phun trào.',
  },
  {
    id: 'fish-rub-8',
    name: 'Cá Mập Đỏ San Hô',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 115,
    pondId: 'pond-ruby',
    size: '120 - 160 cm',
    weight: '25.0 - 40.0 kg',
    habitat: 'Vùng rạn san hô ruby đỏ thẫm.',
    lore: 'Sân chơi săn mồi của loài thủy quái nhỏ vùng nước ấm.',
    behavior: 'Săn mồi tốc độ cao, cực kỳ nhạy cảm với mùi mồi.',
  },
  {
    id: 'fish-rub-9',
    name: 'Phượng Hoàng Lửa Thủy Tề',
    emoji: '🔥',
    rarity: 'Sử Thi',
    coins: 125,
    pondId: 'pond-ruby',
    size: '100 - 140 cm',
    weight: '18.0 - 28.0 kg',
    habitat: 'Hồ nước ngập tràn ánh sáng đỏ cam rực rỡ.',
    lore: 'Mỗi lần vẫy đuôi tạo ra các đợt sóng ấm áp lan tỏa khắp hồ.',
    behavior: 'Kiêu hãnh, bơi lội với dáng vẻ vương giả.',
  },
  {
    id: 'fish-rub-10',
    name: 'Hỏa Long Ngư Hoàng Gia',
    emoji: '🐉',
    rarity: 'Huyền Thoại',
    coins: 180,
    pondId: 'pond-ruby',
    size: '120 - 150 cm',
    weight: '15.0 - 22.0 kg',
    habitat: 'Tâm điểm dung nham thạch anh đỏ dưới đáy sâu Hồ Ruby.',
    lore: 'Hậu duệ thần thoại mang vảy rồng đỏ rực, trăm năm mới xuất hiện một lần.',
    behavior: 'Uy nghi, chỉ cắn câu khi người câu giữ tâm trí hoàn toàn tĩnh lặng.',
  },
  {
    id: 'fish-rub-11',
    name: 'Viêm Long Vương Sâu Thẳm',
    emoji: '🌋',
    rarity: 'Huyền Thoại',
    coins: 200,
    pondId: 'pond-ruby',
    size: '250 - 320 cm',
    weight: '90.0 - 130.0 kg',
    habitat: 'Miệng hỏa diệm sơn ngầm dưới đáy hồ ruby.',
    lore: 'Thân hình khổng lồ tỏa ra năng lượng nguyên thủy của lửa đất.',
    behavior: 'Chỉ cắn câu khi cần thủ sử dụng mồi thượng hạng.',
  },
  {
    id: 'fish-rub-12',
    name: 'Cá Voi Lửa Ngân Hà',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 215,
    pondId: 'pond-ruby',
    size: '280 - 360 cm',
    weight: '110.0 - 160.0 kg',
    habitat: 'Tầng nước sâu ấm áp phản chiếu ánh sao trời đỏ.',
    lore: 'Loài cá voi thần thoại bơi qua mang theo hương thơm dâu tây chín mọng.',
    behavior: 'Hiền lành, cất tiếng ca trầm hùng lúc hoàng hôn.',
  },
  {
    id: 'fish-rub-13',
    name: 'Xích Viêm Thần Long Tối Thượng',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 340,
    pondId: 'pond-ruby',
    size: '380 - 420 cm',
    weight: '250.0 - 350.0 kg',
    habitat: 'Cõi nguyên thủy lửa đỏ sâu thẳm nhất.',
    lore: 'Chúa tể bất tử cai quản toàn bộ năng lượng nhiệt huyết của tiệm bánh.',
    behavior: 'Sức mạnh khủng khiếp, thử thách đỉnh cao cho mọi cần thủ.',
  },
  {
    id: 'fish-rub-14',
    name: 'Hồng Ngọc Tinh Linh',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 310,
    pondId: 'pond-ruby',
    size: '130 - 170 cm',
    weight: '15.0 - 25.0 kg',
    habitat: 'Rừng hoa hồng thủy sinh nở rộ quanh bờ hồ.',
    lore: 'Tiên nữ bảo hộ các đóa hoa hồng đỏ thắm trong khu vườn.',
    behavior: 'Bay lượn uyển chuyển trên mặt nước rồi lặn xuống.',
  },
  {
    id: 'fish-rub-15',
    name: 'Phượng Hoàng Lửa Vĩnh Hằng',
    emoji: '🦅',
    rarity: 'Thần Thoại',
    coins: 360,
    pondId: 'pond-ruby',
    size: '320 - 390 cm',
    weight: '190.0 - 270.0 kg',
    habitat: 'Đỉnh cột lửa ruby trung tâm hồ.',
    lore: 'Tái sinh từ tro tàn mỗi khi mùa hoa dâu tây khép lại.',
    behavior: 'Tuyệt mỹ và uy nghiêm, biểu tượng của sự vĩnh cửu.',
  },

  // ==========================================
  // 3. HỒ NGỌC LỤC BẢO (15 loài)
  // ==========================================
  {
    id: 'fish-eme-1',
    name: 'Cá Cóc Lục Bảo',
    emoji: '🐸',
    rarity: 'Thường',
    coins: 35,
    pondId: 'pond-emerald',
    size: '15 - 25 cm',
    weight: '0.4 - 0.9 kg',
    habitat: 'Thảm rêu xanh mướt và dương xỉ cổ thụ ven Hồ Lục Bảo.',
    lore: 'Chuyên gia ngụy trang xuất sắc hòa lẫn vào màu lá cây thảo mộc.',
    behavior: 'Ít khi di chuyển xa, thích nằm dài trên các phiến đá ngậm sương.',
  },
  {
    id: 'fish-eme-2',
    name: 'Cá Bảy Màu Thảo Mộc',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 32,
    pondId: 'pond-emerald',
    size: '10 - 15 cm',
    weight: '0.2 - 0.4 kg',
    habitat: 'Vùng nước nông ngập tràn lá bạc hà và hương thảo.',
    lore: 'Thịt cá thoảng hương thơm tươi mát của thảo mộc tự nhiên.',
    behavior: 'Bơi lội vui vẻ quanh các khóm cây xanh.',
  },
  {
    id: 'fish-eme-3',
    name: 'Cá Chép Xanh Rêu',
    emoji: '🐟',
    rarity: 'Thường',
    coins: 34,
    pondId: 'pond-emerald',
    size: '30 - 45 cm',
    weight: '1.2 - 2.5 kg',
    habitat: 'Dòng suối chảy qua rừng nguyên sinh cổ thụ.',
    lore: 'Lớp vảy phủ một lớp rêu xanh tự nhiên cực kỳ độc đáo.',
    behavior: 'Thích gặm nhấm rêu phong bám trên các khúc gỗ mục.',
  },
  {
    id: 'fish-eme-4',
    name: 'Cá Trắm Lục Bảo',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 52,
    pondId: 'pond-emerald',
    size: '45 - 60 cm',
    weight: '2.5 - 4.5 kg',
    habitat: 'Vực nước sâu trong lành dưới tán lá rừng rậm.',
    lore: 'Loài cá hiền lành chuyên ăn các loại hạt thảo mộc quý hiếm.',
    behavior: 'Khôn ngoan, dễ giật mình khi có tiếng động lớn trên bờ.',
  },
  {
    id: 'fish-eme-5',
    name: 'Cá Lóc Ngọc Lục Bảo',
    emoji: '🐍',
    rarity: 'Hiếm',
    coins: 60,
    pondId: 'pond-emerald',
    size: '50 - 75 cm',
    weight: '3.0 - 5.5 kg',
    habitat: 'Bụi lau sậy rậm rạp ven bờ hồ ngọc lục bảo.',
    lore: 'Thợ săn ẩn mình hoàn hảo dưới lớp nước xanh thẳm.',
    behavior: 'Kiên nhẫn rình mồi trong nhiều giờ liền.',
  },
  {
    id: 'fish-eme-6',
    name: 'Cá Vược Rừng Già',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 58,
    pondId: 'pond-emerald',
    size: '40 - 58 cm',
    weight: '2.2 - 4.0 kg',
    habitat: 'Khu vực ngập nước dưới bóng râm của cây cổ thụ.',
    lore: 'Sở hữu sức mạnh bền bỉ của những sinh vật sống lâu năm trong rừng.',
    behavior: 'Hoạt động mạnh nhất vào lúc sáng sớm sương mù.',
  },
  {
    id: 'fish-eme-7',
    name: 'Kình Ngư Ngọc Lục Bảo',
    emoji: '🐋',
    rarity: 'Sử Thi',
    coins: 110,
    pondId: 'pond-emerald',
    size: '200 - 280 cm',
    weight: '45.0 - 70.0 kg',
    habitat: 'Hồ nước ngầm khổng lồ bên dưới rễ cây thế kỷ của rừng nguyên sinh.',
    lore: 'Tiếng kêu của chúng vang vọng giai điệu chữa lành cho cả khu rừng.',
    behavior: 'Hiền lành, bảo vệ các loài cá nhỏ hơn khỏi dòng chảy xiết.',
  },
  {
    id: 'fish-eme-8',
    name: 'Thanh Xà Thần Long',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 120,
    pondId: 'pond-emerald',
    size: '150 - 200 cm',
    weight: '20.0 - 35.0 kg',
    habitat: 'Dòng suối thiêng uốn lượn quanh đền thờ thần rừng.',
    lore: 'Thân hình uốn lượn như dải lụa ngọc lục bảo giữa ngàn cây.',
    behavior: 'Linh thiêng, mang lại bình an cho bất kỳ ai nhìn thấy.',
  },
  {
    id: 'fish-eme-9',
    name: 'Ba Ba Cổ Đại Thảo Mộc',
    emoji: '🐢',
    rarity: 'Sử Thi',
    coins: 125,
    pondId: 'pond-emerald',
    size: '90 - 130 cm',
    weight: '35.0 - 55.0 kg',
    habitat: 'Bãi bùn khoáng chất tự nhiên giàu dưỡng chất.',
    lore: 'Trên mai mọc lên các khỏm hoa dại tươi tốt quanh năm.',
    behavior: 'Chậm rãi, sống thọ qua nhiều thế hệ.',
  },
  {
    id: 'fish-eme-10',
    name: 'Mộc Linh Thần Long',
    emoji: '🐲',
    rarity: 'Huyền Thoại',
    coins: 185,
    pondId: 'pond-emerald',
    size: '250 - 320 cm',
    weight: '90.0 - 130.0 kg',
    habitat: 'Trung tâm linh khí ngàn năm của khu rừng nguyên sinh.',
    lore: 'Chúa tể thực vật thủy sinh, nơi nào nó bơi qua cây cối đâm chồi nảy lộc.',
    behavior: 'Uy nghi, bảo vệ hệ sinh thái tự nhiên của hồ.',
  },
  {
    id: 'fish-eme-11',
    name: 'Cá Voi Lục Bảo Sương Mai',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 195,
    pondId: 'pond-emerald',
    size: '290 - 350 cm',
    weight: '100.0 - 150.0 kg',
    habitat: 'Vực sâu ngập tràn hơi nước và sương sớm.',
    lore: 'Thân hình khổng lồ mang màu sắc của những chiếc lá non đầu mùa.',
    behavior: 'Cất tiếng hát hòa cùng tiếng gió ngàn.',
  },
  {
    id: 'fish-eme-12',
    name: 'Tinh Thể Lục Bảo Cổ Đại',
    emoji: '💎',
    rarity: 'Huyền Thoại',
    coins: 210,
    pondId: 'pond-emerald',
    size: '200 - 260 cm',
    weight: '70.0 - 100.0 kg',
    habitat: 'Mỏ thạch anh lục bảo nguyên khối dưới đáy hồ.',
    lore: 'Sinh vật hóa thạch sống được bao bọc bởi lớp vỏ tinh thể xanh ngọc.',
    behavior: 'Gần như bất động, hấp thụ tinh hoa đất trời.',
  },
  {
    id: 'fish-eme-13',
    name: 'Sâm Lệnh Thần Long Tối Thượng',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 330,
    pondId: 'pond-emerald',
    size: '380 - 430 cm',
    weight: '240.0 - 330.0 kg',
    habitat: 'Cội nguồn linh căn của toàn bộ thảo mộc thế giới.',
    lore: 'Hóa thân từ củ nhân sâm ngàn năm tuổi sa xuống dòng nước thiêng.',
    behavior: 'Sức mạnh hồi phục vô biên, cực kỳ khó chinh phục.',
  },
  {
    id: 'fish-eme-14',
    name: 'Tiên Thảo Tinh Linh',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 300,
    pondId: 'pond-emerald',
    size: '130 - 160 cm',
    weight: '14.0 - 22.0 kg',
    habitat: 'Khu vườn tiên dược ngập tràn hoa cỏ quý.',
    lore: 'Mang theo hương thơm ngọt ngào của mật hoa và thảo mộc.',
    behavior: 'Nhảy múa tung tăng trên những chiếc lá sen khổng lồ.',
  },
  {
    id: 'fish-eme-15',
    name: 'Mộc Tôn Thần Long Vĩnh Cửu',
    emoji: '🌲',
    rarity: 'Thần Thoại',
    coins: 360,
    pondId: 'pond-emerald',
    size: '400 - 460 cm',
    weight: '300.0 - 400.0 kg',
    habitat: 'Gốc cây thế kỷ trung tâm hồ ngọc lục bảo.',
    lore: 'Thần bảo hộ cho sự xanh tươi vĩnh cửu của Tiệm Bánh Giấc Mơ.',
    behavior: 'Trầm mặc, uy nghiêm, linh hồn của đại ngàn.',
  },

  // ==========================================
  // 4. HỒ THẠCH ANH TÍM (15 loài)
  // ==========================================
  {
    id: 'fish-ame-1',
    name: 'Cá Dạ Quang Tím',
    emoji: '🫧',
    rarity: 'Thường',
    coins: 32,
    pondId: 'pond-amethyst',
    size: '8 - 14 cm',
    weight: '0.1 - 0.3 kg',
    habitat: 'Các hang động thạch anh tím phát sáng lung linh dưới ánh trăng.',
    lore: 'Thân hình trong suốt phản chiếu sắc tím huyền ảo của màn đêm.',
    behavior: 'Bơi thành đàn dày đặc tạo nên dải ngân hà thu nhỏ dưới nước.',
  },
  {
    id: 'fish-ame-2',
    name: 'Cá Bảy Màu Thạch Anh',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 30,
    pondId: 'pond-amethyst',
    size: '12 - 18 cm',
    weight: '0.3 - 0.5 kg',
    habitat: 'Vùng nước nông ngập tràn các mảnh thạch anh vụn.',
    lore: 'Phát ra âm thanh lanh lách như chuông gió mỗi khi bơi lội.',
    behavior: 'Hiếu kỳ, thích quây quần quanh móc câu của người chơi.',
  },
  {
    id: 'fish-ame-3',
    name: 'Cá Chép Tím Hoàng Gia',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 35,
    pondId: 'pond-amethyst',
    size: '28 - 42 cm',
    weight: '1.2 - 2.4 kg',
    habitat: 'Hồ nước tĩnh lặng phản chiếu bầu trời đêm đầy sao.',
    lore: 'Sắc tím hoàng gia biểu trưng cho sự uy quyền và trí tuệ.',
    behavior: 'Trầm ổn, thích bơi ở tầng nước trung bình.',
  },
  {
    id: 'fish-ame-4',
    name: 'Cá Hồi Thạch Anh Tím',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 56,
    pondId: 'pond-amethyst',
    size: '48 - 68 cm',
    weight: '3.0 - 5.8 kg',
    habitat: 'Dòng suối ngầm chảy qua mỏ khoáng sản thạch anh.',
    lore: 'Thịt cá có màu hồng tím độc đáo và vị ngọt đậm đà.',
    behavior: 'Bơi lội mạnh mẽ, phản ứng cực nhanh với mồi động.',
  },
  {
    id: 'fish-ame-5',
    name: 'Cá Đuối Tím Huyền Bí',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 62,
    pondId: 'pond-amethyst',
    size: '50 - 70 cm',
    weight: '3.5 - 6.0 kg',
    habitat: 'Tầng đá đáy hồ phẳng lì phủ đầy thạch anh mịn.',
    lore: 'Đôi cánh rộng lướt đi êm ru trong màn đêm thạch anh tím.',
    behavior: 'Ẩn dật, thích lướt sát đáy hồ.',
  },
  {
    id: 'fish-ame-6',
    name: 'Cá Trích Ánh Trăng Tím',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 59,
    pondId: 'pond-amethyst',
    size: '22 - 32 cm',
    weight: '0.9 - 1.6 kg',
    habitat: 'Vùng vịnh đón ánh trăng rọi thẳng xuống mặt hồ.',
    lore: 'Phát sáng rực rỡ nhất vào thời khắc giao thừa giữa đêm.',
    behavior: 'Di chuyển theo nhịp điệu của ánh trăng.',
  },
  {
    id: 'fish-ame-7',
    name: 'Cá Rồng Tử Tinh',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 105,
    pondId: 'pond-amethyst',
    size: '85 - 115 cm',
    weight: '11.0 - 16.0 kg',
    habitat: 'Hang động thạch anh tím khổng lồ sâu trong lòng núi.',
    lore: 'Vảy cá được cấu tạo từ tinh thể thạch anh tự nhiên nguyên chất.',
    behavior: 'Uy nghi, phát ra ánh hào quang tím ấm áp.',
  },
  {
    id: 'fish-ame-8',
    name: 'Hắc Long Ngư Ma Thuật',
    emoji: '🐍',
    rarity: 'Sử Thi',
    coins: 115,
    pondId: 'pond-amethyst',
    size: '100 - 140 cm',
    weight: '16.0 - 25.0 kg',
    habitat: 'Vực sâu ngập tràn năng lượng huyền bí.',
    lore: 'Sở hữu đôi mắt tinh anh có thể nhìn thấu tâm tư người khác.',
    behavior: 'Thần bí, di chuyển không tiếng động.',
  },
  {
    id: 'fish-ame-9',
    name: 'Cá Mập Thạch Anh Đen',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 120,
    pondId: 'pond-amethyst',
    size: '130 - 170 cm',
    weight: '30.0 - 48.0 kg',
    habitat: 'Vùng nước sâu thẳm giao với hang động tối.',
    lore: 'Bậc thầy săn mồi trong bóng tối thạch anh tím.',
    behavior: 'Săn mồi sắc bén, uy lực vượt trội.',
  },
  {
    id: 'fish-ame-10',
    name: 'Giao Long Thạch Anh',
    emoji: '🐍',
    rarity: 'Huyền Thoại',
    coins: 165,
    pondId: 'pond-amethyst',
    size: '180 - 220 cm',
    weight: '18.0 - 28.0 kg',
    habitat: 'Tâm xoáy nước ngầm chứa năng lượng tâm linh cổ xưa.',
    lore: 'Người sở hữu loài cá này sẽ thấu hiểu được tiếng nói của các vì sao.',
    behavior: 'Rất khôn ngoan, thường thử thách sự kiên nhẫn của người thả câu.',
  },
  {
    id: 'fish-ame-11',
    name: 'Tử Tinh Kình Ngư Khổng Lồ',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 190,
    pondId: 'pond-amethyst',
    size: '270 - 330 cm',
    weight: '85.0 - 125.0 kg',
    habitat: 'Biển hồ ngầm thạch anh tím vô tận.',
    lore: 'Mang trên mình hàng triệu tinh thể thạch anh lấp lánh như bầu trời đêm.',
    behavior: 'Thanh thản bơi lội theo quỹ đạo huyền bí.',
  },
  {
    id: 'fish-ame-12',
    name: 'Tinh Linh Tối Thượng Thạch Anh',
    emoji: '🔮',
    rarity: 'Huyền Thoại',
    coins: 215,
    pondId: 'pond-amethyst',
    size: '210 - 280 cm',
    weight: '65.0 - 95.0 kg',
    habitat: 'Đài quan sát thiên văn ngầm dưới đáy hồ.',
    lore: 'Có khả năng dự báo thời tiết và vận may cho cả tiệm bánh.',
    behavior: 'Bay lượn uyển chuyển giữa các khối thạch anh phát sáng.',
  },
  {
    id: 'fish-ame-13',
    name: 'Hư Không Tử Tinh Thần Long',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 340,
    pondId: 'pond-amethyst',
    size: '390 - 440 cm',
    weight: '260.0 - 360.0 kg',
    habitat: 'Cánh cổng không gian thạch anh tím vĩnh hằng.',
    lore: 'Chúa tể bóng đêm và ánh sáng tím, hiện thân của trí tuệ tối cao.',
    behavior: 'Uy lực vô biên, chỉ xuất hiện vào lúc nguyệt thực.',
  },
  {
    id: 'fish-ame-14',
    name: 'Tinh Tú Tiên Nữ Ngư',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 305,
    pondId: 'pond-amethyst',
    size: '140 - 180 cm',
    weight: '16.0 - 26.0 kg',
    habitat: 'Rừng thạch anh nở hoa tím biếc.',
    lore: 'Vũ công uyển chuyển của các vì sao trên cõi tiên.',
    behavior: 'Thả hồn theo những giai điệu du dương của gió đêm.',
  },
  {
    id: 'fish-ame-15',
    name: 'Vũ Trụ Thạch Anh Thần Long',
    emoji: '🌌',
    rarity: 'Thần Thoại',
    coins: 370,
    pondId: 'pond-amethyst',
    size: '410 - 480 cm',
    weight: '320.0 - 450.0 kg',
    habitat: 'Tâm điểm vũ trụ thu nhỏ dưới đáy hồ thạch anh.',
    lore: 'Chứa đựng cả một dải ngân hà trong từng chiếc vảy tím lấp lánh.',
    behavior: 'Bất khả chiến bại, đỉnh cao sưu tầm của mọi cần thủ.',
  },

  // ==========================================
  // 5. HỒ NGỌC LAM TURQUOISE (15 loài)
  // ==========================================
  {
    id: 'fish-tur-1',
    name: 'Cá Vây Xanh Lam',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 38,
    pondId: 'pond-turquoise',
    size: '20 - 30 cm',
    weight: '0.5 - 1.0 kg',
    habitat: 'Bãi cát san hô trắng mịn tại Hồ Ngọc Lam Turquoise.',
    lore: 'Sở hữu bộ vây mềm mại như lụa lướt nhẹ theo làn gió biển.',
    behavior: 'Rất hiếu động và tò mò với các vật thể lạ rơi xuống nước.',
  },
  {
    id: 'fish-tur-2',
    name: 'Cá Bảy Màu Ngọc Lam',
    emoji: '🐟',
    rarity: 'Thường',
    coins: 34,
    pondId: 'pond-turquoise',
    size: '12 - 18 cm',
    weight: '0.3 - 0.5 kg',
    habitat: 'Vùng nước nông ngập tràn ánh nắng ven bờ biển hồ.',
    lore: 'Màu sắc tươi tắn như bầu trời mùa hạ không một gợn mây.',
    behavior: 'Bơi lội tung tăng theo từng đàn nhỏ.',
  },
  {
    id: 'fish-tur-3',
    name: 'Cá Chép Ngọc Lam',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 36,
    pondId: 'pond-turquoise',
    size: '28 - 40 cm',
    weight: '1.2 - 2.2 kg',
    habitat: 'Khu vực nước nông hiền hòa ven đảo ngọc lam.',
    lore: 'Biểu tượng của sự bình yên và tự do.',
    behavior: 'Thân thiện, thích thưởng thức mồi thơm.',
  },
  {
    id: 'fish-tur-4',
    name: 'Cá Hồi Ngọc Lam Biển',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 58,
    pondId: 'pond-turquoise',
    size: '50 - 72 cm',
    weight: '3.2 - 6.2 kg',
    habitat: 'Dòng hải lưu mát lạnh chảy từ biển khơi vào hồ.',
    lore: 'Thịt cá có vị ngọt thanh như muối biển hòa quyện mật ong.',
    behavior: 'Bơi lội cực kỳ nhanh nhẹn, vượt sóng giỏi.',
  },
  {
    id: 'fish-tur-5',
    name: 'Cá Đuối Xanh Biếc',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 63,
    pondId: 'pond-turquoise',
    size: '48 - 65 cm',
    weight: '2.8 - 4.8 kg',
    habitat: 'Bãi cát trắng mịn phẳng lì dưới đáy hồ ngọc lam.',
    lore: 'Lướt đi uyển chuyển tựa như tấm thảm lụa xanh bay lượn.',
    behavior: 'Thích vùi mình xuống lớp cát mịn khi nghỉ ngơi.',
  },
  {
    id: 'fish-tur-6',
    name: 'Cá Chuồn Ngọc Lam',
    emoji: '🦅',
    rarity: 'Hiếm',
    coins: 60,
    pondId: 'pond-turquoise',
    size: '30 - 45 cm',
    weight: '1.0 - 2.0 kg',
    habitat: 'Tầng mặt nước thoáng đãng nhiều gió trời.',
    lore: 'Có khả năng bay vút lên không trung một đoạn ngắn để trốn kẻ thù.',
    behavior: 'Nhảy múa liên tục trên mặt nước.',
  },
  {
    id: 'fish-tur-7',
    name: 'Cá Rồng Ngọc Lam',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 108,
    pondId: 'pond-turquoise',
    size: '85 - 115 cm',
    weight: '11.0 - 17.0 kg',
    habitat: 'Vực sâu ngọc lam nơi giao hòa giữa sóng và gió.',
    lore: 'Vảy cá sáng lấp lánh như mặt biển dưới ánh nắng trưa.',
    behavior: 'Uy nghi, thống trị vùng biển hồ rộng lớn.',
  },
  {
    id: 'fish-tur-8',
    name: 'Cá Mập Xanh Đại Dương',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 118,
    pondId: 'pond-turquoise',
    size: '130 - 170 cm',
    weight: '32.0 - 50.0 kg',
    habitat: 'Vùng nước sâu trung tâm hồ ngọc lam.',
    lore: 'Kẻ săn mồi đỉnh cao với tốc độ xé gió.',
    behavior: 'Săn mồi sắc bén, lực kéo cần rất mạnh.',
  },
  {
    id: 'fish-tur-9',
    name: 'Thanh Điểu Hải Phượng',
    emoji: '🦅',
    rarity: 'Sử Thi',
    coins: 120,
    pondId: 'pond-turquoise',
    size: '90 - 130 cm',
    weight: '10.0 - 16.0 kg',
    habitat: 'Đỉnh thác nước ngọc lam đổ xuống từ vách đá mây.',
    lore: 'Được mệnh danh là phượng hoàng nước, đôi cánh mang hương thơm gió biển.',
    behavior: 'Thích bay là đà trên mặt nước trước khi lặn sâu xuống vực thẳm.',
  },
  {
    id: 'fish-tur-10',
    name: 'Bích Long Thần Thủy',
    emoji: '🐲',
    rarity: 'Huyền Thoại',
    coins: 185,
    pondId: 'pond-turquoise',
    size: '240 - 300 cm',
    weight: '75.0 - 110.0 kg',
    habitat: 'Đáy vực sâu thẳm ngập tràn san hô ngọc lam.',
    lore: 'Thần linh bảo hộ cho những người đi biển và ngư dân.',
    behavior: 'Trầm tĩnh, uy lực, chỉ cắn câu khi tâm hồn thanh tịnh.',
  },
  {
    id: 'fish-tur-11',
    name: 'Cá Voi Xanh Đại Dương Khổng Lồ',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 195,
    pondId: 'pond-turquoise',
    size: '290 - 360 cm',
    weight: '100.0 - 150.0 kg',
    habitat: 'Vùng biển hồ ngầm bao la rộng lớn.',
    lore: 'Sinh vật vĩ đại nhất vùng ngọc lam, mang hơi thở đại dương.',
    behavior: 'Hiền hòa, phun nước tạo thành cầu vồng nhỏ.',
  },
  {
    id: 'fish-tur-12',
    name: 'Hải Thần Tinh Linh Ngọc Lam',
    emoji: '🧜',
    rarity: 'Huyền Thoại',
    coins: 220,
    pondId: 'pond-turquoise',
    size: '200 - 270 cm',
    weight: '55.0 - 85.0 kg',
    habitat: 'Cung điện ngọc lam dưới đáy nước.',
    lore: 'Nữ hoàng thủy triều ban phước lành cho những mẻ câu bội thu.',
    behavior: 'Vũ công duyên dáng của đại dương.',
  },
  {
    id: 'fish-tur-13',
    name: 'Thanh Long Tối Thượng Đại Dương',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 350,
    pondId: 'pond-turquoise',
    size: '400 - 450 cm',
    weight: '280.0 - 380.0 kg',
    habitat: 'Tâm điểm dòng chảy đại dương nguyên thủy.',
    lore: 'Chúa tể biển sâu, người điều khiển bão tố và sóng thần.',
    behavior: 'Sức mạnh tối cao, thử thách vĩ đại nhất của cần thủ.',
  },
  {
    id: 'fish-tur-14',
    name: 'Sóng Biếc Tiên Nữ Ngư',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 310,
    pondId: 'pond-turquoise',
    size: '140 - 190 cm',
    weight: '17.0 - 28.0 kg',
    habitat: 'Rừng san hô ngọc lam nở rộ.',
    lore: 'Tiên nữ cưỡi sóng bạc, mang tiếng hát ngọt ngào thấu mây xanh.',
    behavior: 'Đùa giỡn với những con sóng lăn tăn.',
  },
  {
    id: 'fish-tur-15',
    name: 'Đại Dương Thần Long Vĩnh Hằng',
    emoji: '🌊',
    rarity: 'Thần Thoại',
    coins: 380,
    pondId: 'pond-turquoise',
    size: '420 - 490 cm',
    weight: '340.0 - 460.0 kg',
    habitat: 'Vực thẳm tận cùng của biển hồ ngọc lam.',
    lore: 'Hóa thân từ sức mạnh vĩnh cửu của đại dương bao la.',
    behavior: 'Uy nghi vô song, bá chủ tối cao của vùng nước xanh.',
  },

  // ==========================================
  // 6. HỒ HOÀNG NGỌC TOPAZ (15 loài)
  // ==========================================
  {
    id: 'fish-top-1',
    name: 'Cá Hoàng Kim Topaz',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 58,
    pondId: 'pond-topaz',
    size: '25 - 40 cm',
    weight: '1.2 - 2.5 kg',
    habitat: 'Khu vực nông ngập tràn ánh nắng vàng ấm áp của Hồ Hoàng Ngọc.',
    lore: 'Vảy cá tỏa ra ánh hào quang ấm áp như những giọt mật ong thượng hạng.',
    behavior: 'Thích tập trung ở những nơi có tia nắng rọi thẳng xuống mặt nước.',
  },
  {
    id: 'fish-top-2',
    name: 'Cá Vàng Mật Ngọt',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 32,
    pondId: 'pond-topaz',
    size: '12 - 18 cm',
    weight: '0.3 - 0.6 kg',
    habitat: 'Vùng nước nông ngập tràn hoa hướng dương rụng.',
    lore: 'Thịt cá có vị ngọt thanh tựa như thạch mật ong.',
    behavior: 'Thân thiện, phàm ăn.',
  },
  {
    id: 'fish-top-3',
    name: 'Cá Chép Vàng Sunburst',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 35,
    pondId: 'pond-topaz',
    size: '30 - 45 cm',
    weight: '1.4 - 2.6 kg',
    habitat: 'Hồ nước phẳng lặng rực rỡ ánh vàng hoàng hôn.',
    lore: 'Biểu tượng của tài lộc và sự thịnh vượng bền lâu.',
    behavior: 'Bơi lội thong thả theo chiều nắng.',
  },
  {
    id: 'fish-top-4',
    name: 'Cá Hồi Vàng Topaz',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 60,
    pondId: 'pond-topaz',
    size: '52 - 75 cm',
    weight: '3.5 - 6.5 kg',
    habitat: 'Dòng suối nước vàng ấm áp chảy qua đồi hoa.',
    lore: 'Thịt cá màu vàng óng ánh như tơ vàng ròng.',
    behavior: 'Bơi ngược dòng cực kỳ mạnh mẽ.',
  },
  {
    id: 'fish-top-5',
    name: 'Cá Đuối Hoàng Kim',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 65,
    pondId: 'pond-topaz',
    size: '50 - 70 cm',
    weight: '3.0 - 5.2 kg',
    habitat: 'Bãi cát vàng óng ánh dưới đáy hồ.',
    lore: 'Lướt đi như chiếc quạt lụa dát vàng rực rỡ.',
    behavior: 'Thanh thoát, uyển chuyển trong làn nước ấm.',
  },
  {
    id: 'fish-top-6',
    name: 'Cá Rô Phi Hoàng Nguyệt',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 56,
    pondId: 'pond-topaz',
    size: '25 - 38 cm',
    weight: '0.9 - 1.8 kg',
    habitat: 'Khóm bèo tây vàng rực ven bờ hồ topaz.',
    lore: 'Sở hữu những sọc vàng óng ánh trên thân như vầng trăng.',
    behavior: 'Sinh sôi nảy nở cực kỳ mạnh mẽ.',
  },
  {
    id: 'fish-top-7',
    name: 'Cá Rồng Hoàng Kim Topaz',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 110,
    pondId: 'pond-topaz',
    size: '90 - 125 cm',
    weight: '13.0 - 19.0 kg',
    habitat: 'Vực sâu ngập tràn ánh nắng rọi xuyên qua mặt hồ.',
    lore: 'Vảy rồng bằng hoàng ngọc tỏa sáng rực rỡ như mặt trời thu nhỏ.',
    behavior: 'Oai phong, thống trị các loài cá nhỏ vùng nước ấm.',
  },
  {
    id: 'fish-top-8',
    name: 'Cá Mập Vàng Thái Dương',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 122,
    pondId: 'pond-topaz',
    size: '140 - 180 cm',
    weight: '35.0 - 55.0 kg',
    habitat: 'Vùng nước sâu trung tâm hồ hoàng ngọc.',
    lore: 'Kẻ săn mồi hung hãn mang sắc màu rực rỡ của nắng hạ.',
    behavior: 'Tốc độ xé nước cực nhanh khi tấn công mồi.',
  },
  {
    id: 'fish-top-9',
    name: 'Kim Long Vương Hoàng Gia',
    emoji: '🐲',
    rarity: 'Sử Thi',
    coins: 130,
    pondId: 'pond-topaz',
    size: '110 - 150 cm',
    weight: '20.0 - 32.0 kg',
    habitat: 'Cung điện hoàng kim dưới đáy hồ.',
    lore: 'Biểu tượng tối cao của phú quý và quyền lực hoàng gia.',
    behavior: 'Kiêu hãnh, bơi lội với phong thái vương giả.',
  },
  {
    id: 'fish-top-10',
    name: 'Thái Dương Kình Ngư',
    emoji: '☀️',
    rarity: 'Huyền Thoại',
    coins: 190,
    pondId: 'pond-topaz',
    size: '250 - 300 cm',
    weight: '80.0 - 120.0 kg',
    habitat: 'Vực sâu trung tâm hồ nơi mặt trời chiếu rọi mạnh mẽ nhất.',
    lore: 'Mang năng lượng của vầng thái dương mùa hạ, xua tan mọi mỏi mệt.',
    behavior: 'Chỉ xuất hiện khi thời tiết quang đãng và có nắng vàng rực rỡ.',
  },
  {
    id: 'fish-top-11',
    name: 'Cá Voi Thái Dương Khổng Lồ',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 205,
    pondId: 'pond-topaz',
    size: '300 - 370 cm',
    weight: '110.0 - 160.0 kg',
    habitat: 'Biển hồ ngầm ngập tràn ánh sáng mặt trời vĩnh cửu.',
    lore: 'Thân hình vĩ đại phản chiếu ánh nắng chói lọi.',
    behavior: 'Bơi lội theo nhịp đập của ánh sáng mặt trời.',
  },
  {
    id: 'fish-top-12',
    name: 'Tinh Linh Thái Dương Topaz',
    emoji: '✨',
    rarity: 'Huyền Thoại',
    coins: 225,
    pondId: 'pond-topaz',
    size: '220 - 290 cm',
    weight: '60.0 - 90.0 kg',
    habitat: 'Đỉnh tháp hoàng ngọc giữa lòng hồ.',
    lore: 'Ban phát nguồn năng lượng tươi vui và ấm áp cho mọi tâm hồn.',
    behavior: 'Phát ra tia sáng ấm áp xua tan bóng tối.',
  },
  {
    id: 'fish-top-13',
    name: 'Kim Long Tối Thượng Thái Dương',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 360,
    pondId: 'pond-topaz',
    size: '410 - 470 cm',
    weight: '290.0 - 390.0 kg',
    habitat: 'Lõi dung nham hoàng ngọc nguyên thủy.',
    lore: 'Chúa tể ánh sáng vàng, hiện thân của vầng thái dương bất diệt.',
    behavior: 'Sức mạnh chói lọi, thử thách đỉnh cao cho cần thủ gan dạ.',
  },
  {
    id: 'fish-top-14',
    name: 'Hoàng Hôn Tiên Nữ Ngư',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 315,
    pondId: 'pond-topaz',
    size: '150 - 200 cm',
    weight: '18.0 - 30.0 kg',
    habitat: 'Rừng hoa hướng dương vàng rực ven bờ.',
    lore: 'Nữ thần ban phát ánh hoàng hôn rực rỡ vào cuối ngày.',
    behavior: 'Nhảy múa dưới ánh nắng chiều tà.',
  },
  {
    id: 'fish-top-15',
    name: 'Thái Dương Thần Long Vĩnh Hằng',
    emoji: '☀️',
    rarity: 'Thần Thoại',
    coins: 390,
    pondId: 'pond-topaz',
    size: '430 - 500 cm',
    weight: '350.0 - 480.0 kg',
    habitat: 'Điểm sáng hội tụ của nghìn mặt trời dưới đáy hồ.',
    lore: 'Sinh vật tối cao đại diện cho ánh sáng và sự sống vô tận.',
    behavior: 'Rực rỡ lói lọi, đỉnh cao vinh quang của nhà sưu tầm.',
  },

  // ==========================================
  // 7. HỒ HỔ PHÁCH AMBER (15 loài)
  // ==========================================
  {
    id: 'fish-amb-1',
    name: 'Cá Chép Mật Hổ Phách',
    emoji: '🍯',
    rarity: 'Thường',
    coins: 34,
    pondId: 'pond-amber',
    size: '30 - 45 cm',
    weight: '1.5 - 2.8 kg',
    habitat: 'Dòng suối ngọt ngào ngập tràn hương hoa hướng dương và nhựa hổ phách.',
    lore: 'Thịt cá thoảng hương vị mật ong rừng và kẹo bơ ngọt ngào.',
    behavior: 'Rất phàm ăn, dễ dàng bị thu hút bởi mồi câu có hương thơm.',
  },
  {
    id: 'fish-amb-2',
    name: 'Cá Bảy Màu Mật Ong',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 31,
    pondId: 'pond-amber',
    size: '10 - 16 cm',
    weight: '0.2 - 0.4 kg',
    habitat: 'Vùng nước nông ngập tràn các giọt nhựa thông thơm ngát.',
    lore: 'Thân hình trong suốt ánh màu hổ phách ngọt ngào.',
    behavior: 'Bơi lội vui vẻ quanh các khối mật đông đặc.',
  },
  {
    id: 'fish-amb-3',
    name: 'Cá Vàng Kẹo Bơ',
    emoji: '🐟',
    rarity: 'Thường',
    coins: 33,
    pondId: 'pond-amber',
    size: '15 - 24 cm',
    weight: '0.4 - 0.8 kg',
    habitat: 'Khóm hoa thông ven suối mật ngọt.',
    lore: 'Hương thơm ngọt ngào thu hút các loài côn trùng nhỏ rơi xuống nước.',
    behavior: 'Hay ngoi lên mặt nước tìm đồ ngọt.',
  },
  {
    id: 'fish-amb-4',
    name: 'Cá Hồi Hổ Phách Cổ',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 57,
    pondId: 'pond-amber',
    size: '48 - 70 cm',
    weight: '3.0 - 5.5 kg',
    habitat: 'Dòng thác mật ong chảy xiết từ thượng nguồn.',
    lore: 'Thịt cá có màu vàng hổ phách và vị ngọt đậm đà khó quên.',
    behavior: 'Bơi lội mạnh mẽ trong dòng chất lỏng sánh đặc.',
  },
  {
    id: 'fish-amb-5',
    name: 'Cá Đuối Nhựa Thông',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 61,
    pondId: 'pond-amber',
    size: '45 - 62 cm',
    weight: '2.6 - 4.6 kg',
    habitat: 'Lớp trầm tích hổ phách lâu năm dưới đáy suối.',
    lore: 'Chiếc đuôi dài tiết ra hương thơm nhựa thông dịu nhẹ.',
    behavior: 'Lướt đi êm ái trong làn nước sánh mật.',
  },
  {
    id: 'fish-amb-6',
    name: 'Cá Trích Mật Ong Rừng',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 56,
    pondId: 'pond-amber',
    size: '22 - 34 cm',
    weight: '0.8 - 1.6 kg',
    habitat: 'Vùng vịnh nhỏ ngập tràn hoa dại ven suối.',
    lore: 'Loài cá nhỏ chuyên ăn phấn hoa rụng xuống mặt nước.',
    behavior: 'Di chuyển theo bầy đàn đông đúc.',
  },
  {
    id: 'fish-amb-7',
    name: 'Cá Rồng Hổ Phách',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 106,
    pondId: 'pond-amber',
    size: '88 - 118 cm',
    weight: '12.0 - 18.0 kg',
    habitat: 'Hang động nhựa thông cổ đại hàng triệu năm.',
    lore: 'Vảy rồng bằng hổ phách nguyên khối chứa đựng nhiều bí ẩn tiền sử.',
    behavior: 'Uy nghi, chậm rãi nhưng vô cùng mạnh mẽ.',
  },
  {
    id: 'fish-amb-8',
    name: 'Cá Mập Nhựa Thông',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 116,
    pondId: 'pond-amber',
    size: '125 - 165 cm',
    weight: '30.0 - 48.0 kg',
    habitat: 'Vùng nước sâu đậm đặc hương vị mật ong.',
    lore: 'Kẻ săn mồi hung hãn của dòng suối mật ngọt.',
    behavior: 'Săn mồi quyết liệt, lực kéo cần cực mạnh.',
  },
  {
    id: 'fish-amb-9',
    name: 'Hóa Thạch Tinh Thể Cổ',
    emoji: '🦖',
    rarity: 'Sử Thi',
    coins: 125,
    pondId: 'pond-amber',
    size: '110 - 140 cm',
    weight: '25.0 - 40.0 kg',
    habitat: 'Lớp trầm tích hổ phách hàng triệu năm dưới đáy suối.',
    lore: 'Bên trong thân cá chứa đựng một giọt nhựa thơm cổ đại nguyên vẹn.',
    behavior: 'Di chuyển rất chậm chạp nhưng có sức nặng tựa ngàn cân.',
  },
  {
    id: 'fish-amb-10',
    name: 'Hổ Phách Thần Long Cổ Đại',
    emoji: '🐲',
    rarity: 'Huyền Thoại',
    coins: 188,
    pondId: 'pond-amber',
    size: '260 - 320 cm',
    weight: '82.0 - 120.0 kg',
    habitat: 'Mạch nhựa thông nguyên thủy lớn nhất trong lòng đất.',
    lore: 'Sinh vật tiền sử mang bảo vật hổ phách quý giá bậc nhất.',
    behavior: 'Trầm mặc, uy nghiêm, cất giấu nhiều bí mật ngàn năm.',
  },
  {
    id: 'fish-amb-11',
    name: 'Cá Voi Mật Ong Khổng Lồ',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 198,
    pondId: 'pond-amber',
    size: '290 - 350 cm',
    weight: '105.0 - 155.0 kg',
    habitat: 'Biển hồ ngầm ngập tràn dòng chất lỏng hổ phách.',
    lore: 'Thân hình vĩ đại lan tỏa hương thơm kẹo bơ khắp không gian.',
    behavior: 'Bơi lội thư thái, hiền hòa.',
  },
  {
    id: 'fish-amb-12',
    name: 'Tinh Linh Nhựa Thông Vĩnh Cửu',
    emoji: '🍯',
    rarity: 'Huyền Thoại',
    coins: 218,
    pondId: 'pond-amber',
    size: '210 - 270 cm',
    weight: '58.0 - 88.0 kg',
    habitat: 'Đền thờ hổ phách cổ thụ ngàn năm.',
    lore: 'Bảo hộ cho sự ngọt ngào và ấm áp của toàn bộ mẻ bánh.',
    behavior: 'Phát ra ánh sáng vàng mật ong ấm cúng.',
  },
  {
    id: 'fish-amb-13',
    name: 'Hổ Phách Thần Long Tối Thượng',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 355,
    pondId: 'pond-amber',
    size: '410 - 470 cm',
    weight: '300.0 - 400.0 kg',
    habitat: 'Cõi nguyên thủy hổ phách vĩnh hằng dưới lòng đất.',
    lore: 'Chúa tể mật ngọt và nhựa thông cổ đại, sức mạnh vô địch.',
    behavior: 'Uy lực khủng khiếp, đỉnh cao chinh phục của cần thủ.',
  },
  {
    id: 'fish-amb-14',
    name: 'Mật Ngọt Tiên Nữ Ngư',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 312,
    pondId: 'pond-amber',
    size: '145 - 195 cm',
    weight: '17.0 - 29.0 kg',
    habitat: 'Rừng hoa hướng dương ngập tràn mật ngọt.',
    lore: 'Nữ thần ban phát hương vị ngọt ngào cho mọi mẻ bánh.',
    behavior: 'Nhảy múa uyển chuyển bên những dòng suối mật.',
  },
  {
    id: 'fish-amb-15',
    name: 'Cổ Đại Hổ Phách Thần Long',
    emoji: '🦖',
    rarity: 'Thần Thoại',
    coins: 385,
    pondId: 'pond-amber',
    size: '430 - 500 cm',
    weight: '360.0 - 490.0 kg',
    habitat: 'Vực sâu hóa thạch hổ phách nguyên thủy.',
    lore: 'Sinh vật tiền sử tối cao mang sức mạnh bất diệt của thời gian.',
    behavior: 'Uy nghi lừng lững, báu vật tối thượng của nhà sưu tầm.',
  },

  // ==========================================
  // 8. HỒ XÀ CỪ OPAL (15 loài)
  // ==========================================
  {
    id: 'fish-opa-1',
    name: 'Cá Cầu Vồng Xà Cừ',
    emoji: '🌈',
    rarity: 'Hiếm',
    coins: 65,
    pondId: 'pond-opal',
    size: '18 - 28 cm',
    weight: '0.6 - 1.3 kg',
    habitat: 'Lớp nước tán xạ ánh sáng 7 màu tại Hồ Xà Cừ Opal.',
    lore: 'Mỗi lần bơi qua, chúng để lại vệt sáng lung linh như dải lụa cầu vồng.',
    behavior: 'Thích đùa giỡn với những bong bóng xà phòng bay trên mặt nước.',
  },
  {
    id: 'fish-opa-2',
    name: 'Cá Bảy Màu Xà Cừ',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 35,
    pondId: 'pond-opal',
    size: '12 - 18 cm',
    weight: '0.3 - 0.6 kg',
    habitat: 'Vùng nước nông phản chiếu ánh sáng đa sắc màu.',
    lore: 'Thân hình liên tục chuyển đổi màu sắc theo cảm xúc.',
    behavior: 'Hiếu động, tò mò.',
  },
  {
    id: 'fish-opa-3',
    name: 'Cá Chép Bảy Sắc Cầu Vồng',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 38,
    pondId: 'pond-opal',
    size: '28 - 42 cm',
    weight: '1.2 - 2.5 kg',
    habitat: 'Mặt hồ phẳng lặng ngập tràn sắc màu mộng mơ.',
    lore: 'Biểu tượng của hy vọng và những giấc mơ đẹp.',
    behavior: 'Bơi lội thong thả theo nhịp sóng đa sắc.',
  },
  {
    id: 'fish-opa-4',
    name: 'Cá Hồi Xà Cừ Đa Sắc',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 62,
    pondId: 'pond-opal',
    size: '50 - 72 cm',
    weight: '3.2 - 6.0 kg',
    habitat: 'Dòng suối uốn lượn qua các thềm đá opal.',
    lore: 'Thịt cá có màu sắc kỳ ảo và hương vị thơm ngon tuyệt đỉnh.',
    behavior: 'Bơi lội cực kỳ linh hoạt trong dòng nước đa sắc.',
  },
  {
    id: 'fish-opa-5',
    name: 'Cá Đuối Cầu Vồng Lấp Lánh',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 66,
    pondId: 'pond-opal',
    size: '48 - 68 cm',
    weight: '2.8 - 5.0 kg',
    habitat: 'Bãi cát xà cừ mịn màng dưới đáy hồ.',
    lore: 'Đôi cánh rộng tỏa ra ánh sáng 7 màu rực rỡ trong đêm.',
    behavior: 'Lướt đi uyển chuyển tựa dải lụa cầu vồng.',
  },
  {
    id: 'fish-opa-6',
    name: 'Cá Chuồn Bảy Sắc',
    emoji: '🦅',
    rarity: 'Hiếm',
    coins: 64,
    pondId: 'pond-opal',
    size: '32 - 48 cm',
    weight: '1.1 - 2.2 kg',
    habitat: 'Tầng mặt nước thoáng đãng nhiều ánh sáng.',
    lore: 'Bay vút lên không trung tạo thành cầu vồng nhỏ hình cung.',
    behavior: 'Nhảy múa liên tục trên mặt hồ.',
  },
  {
    id: 'fish-opa-7',
    name: 'Cá Rồng Opal Đa Sắc',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 112,
    pondId: 'pond-opal',
    size: '90 - 120 cm',
    weight: '12.0 - 18.0 kg',
    habitat: 'Vực sâu ngập tràn tinh thể opal phản chiếu đa chiều.',
    lore: 'Vảy rồng thay đổi màu sắc liên tục theo ánh nhìn của người quan sát.',
    behavior: 'Uy nghi, lộng lẫy tuyệt trần.',
  },
  {
    id: 'fish-opa-8',
    name: 'Cá Mập Cầu Vồng Huyền Ảo',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 122,
    pondId: 'pond-opal',
    size: '135 - 175 cm',
    weight: '34.0 - 52.0 kg',
    habitat: 'Vùng nước sâu trung tâm hồ xà cừ.',
    lore: 'Kẻ săn mồi mang vẻ đẹp lộng lẫy nhưng vô cùng nguy hiểm.',
    behavior: 'Tốc độ xé nước chớp nhoáng.',
  },
  {
    id: 'fish-opa-9',
    name: 'Huyễn Thải Linh Quy',
    emoji: '🐢',
    rarity: 'Sử Thi',
    coins: 130,
    pondId: 'pond-opal',
    size: '85 - 120 cm',
    weight: '32.0 - 50.0 kg',
    habitat: 'Bãi đá xà cừ cổ thụ ngầm dưới nước.',
    lore: 'Mai rùa phản chiếu toàn bộ khung cảnh mộng mơ của tiệm bánh.',
    behavior: 'Điềm tĩnh, thong thả hấp thụ ánh sáng.',
  },
  {
    id: 'fish-opa-10',
    name: 'Cầu Vồng Thần Long Cổ Đại',
    emoji: '🐲',
    rarity: 'Huyền Thoại',
    coins: 192,
    pondId: 'pond-opal',
    size: '270 - 330 cm',
    weight: '85.0 - 125.0 kg',
    habitat: 'Tâm điểm cầu vồng nguyên thủy dưới đáy hồ.',
    lore: 'Sinh vật thần thoại tạo ra những giấc mơ đẹp nhất cho mọi người.',
    behavior: 'Trầm mặc, uy nghiêm, tỏa ra hào quang 7 màu.',
  },
  {
    id: 'fish-opa-11',
    name: 'Cá Voi Cầu Vồng Khổng Lồ',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 202,
    pondId: 'pond-opal',
    size: '310 - 380 cm',
    weight: '115.0 - 165.0 kg',
    habitat: 'Biển hồ ngầm đa sắc màu vô tận.',
    lore: 'Thân hình vĩ đại bơi qua để lại vệt sáng cầu vồng rực rỡ.',
    behavior: 'Bơi lội uyển chuyển theo giai điệu mộng mơ.',
  },
  {
    id: 'fish-opa-12',
    name: 'Tinh Linh Đa Sắc Xà Cừ',
    emoji: '✨',
    rarity: 'Huyền Thoại',
    coins: 230,
    pondId: 'pond-opal',
    size: '220 - 290 cm',
    weight: '62.0 - 92.0 kg',
    habitat: 'Đài quan sát ánh sáng opal giữa lòng hồ.',
    lore: 'Ban phước lành và trí tưởng tượng bay bổng cho các thợ làm bánh.',
    behavior: 'Bay lượn nhẹ nhàng giữa các tinh thể xà cừ.',
  },
  {
    id: 'fish-opa-13',
    name: 'Huyễn Thải Thần Long',
    emoji: '✨',
    rarity: 'Thần Thoại',
    coins: 300,
    pondId: 'pond-opal',
    size: '300 - 350 cm',
    weight: '150.0 - 200.0 kg',
    habitat: 'Không gian đa chiều sâu thẳm giao hòa giữa thực tại và mộng mơ.',
    lore: 'Sinh vật tối thượng của tiệm bánh, hiện thân của mọi giấc mơ đẹp nhất.',
    behavior: 'Cực kỳ hiếm gặp, chỉ cắn câu khi người chơi đạt tâm trạng thăng hoa.',
  },
  {
    id: 'fish-opa-14',
    name: 'Cầu Vồng Tiên Nữ Ngư Tối Thượng',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 320,
    pondId: 'pond-opal',
    size: '150 - 200 cm',
    weight: '18.0 - 30.0 kg',
    habitat: 'Rừng tinh thể xà cừ rực rỡ sắc màu.',
    lore: 'Nữ thần của trí tưởng tượng và nghệ thuật đỉnh cao.',
    behavior: 'Vũ công lộng lẫy nhất cõi mộng mơ.',
  },
  {
    id: 'fish-opa-15',
    name: 'Vũ Trụ Xà Cừ Thần Long Vĩnh Hằng',
    emoji: '🌌',
    rarity: 'Thần Thoại',
    coins: 400,
    pondId: 'pond-opal',
    size: '440 - 510 cm',
    weight: '360.0 - 500.0 kg',
    habitat: 'Tâm điểm hội tụ mọi sắc màu vũ trụ dưới đáy hồ.',
    lore: 'Chúa tể tối cao của không gian đa chiều và những giấc mơ.',
    behavior: 'Tuyệt mỹ và uy quyền tuyệt đối, vương miện của nhà sưu tầm.',
  },

  // ==========================================
  // 9. HỒ NGỌC BÍCH JADE (15 loài)
  // ==========================================
  {
    id: 'fish-jad-1',
    name: 'Cá Koi Ngọc Bích',
    emoji: '🌿',
    rarity: 'Thường',
    coins: 36,
    pondId: 'pond-jade',
    size: '25 - 38 cm',
    weight: '1.0 - 2.0 kg',
    habitat: 'Mặt hồ phẳng lặng như gương nằm giữa những đồi trà xanh.',
    lore: 'Mang năng lượng thiền định giúp tâm hồn người ngắm trở nên bình yên.',
    behavior: 'Bơi lội rất từ tốn, không bao giờ hoảng hốt trước động tĩnh nhỏ.',
  },
  {
    id: 'fish-jad-2',
    name: 'Cá Bảy Màu Trà Xanh',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 32,
    pondId: 'pond-jade',
    size: '10 - 16 cm',
    weight: '0.2 - 0.4 kg',
    habitat: 'Vùng nước nông ngập tràn búp trà non rơi xuống.',
    lore: 'Thịt cá thoảng hương vị trà xanh matcha thơm ngát.',
    behavior: 'Thanh tịnh, bơi lội nhẹ nhàng.',
  },
  {
    id: 'fish-jad-3',
    name: 'Cá Chép Bích Ngọc',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 35,
    pondId: 'pond-jade',
    size: '28 - 40 cm',
    weight: '1.2 - 2.3 kg',
    habitat: 'Khóm sen đá ngọc bích ven bờ hồ.',
    lore: 'Biểu tượng của sự trường thọ và thanh cao.',
    behavior: 'Thong thả lướt đi giữa các tán lá sen.',
  },
  {
    id: 'fish-jad-4',
    name: 'Cá Hồi Ngọc Bích Sương Mai',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 56,
    pondId: 'pond-jade',
    size: '48 - 70 cm',
    weight: '3.0 - 5.8 kg',
    habitat: 'Dòng suối nước lạnh chảy qua đồi trà sớm.',
    lore: 'Thịt cá có màu xanh ngọc bích tinh khiết và vị thanh mát.',
    behavior: 'Bơi lội điềm đạm, mạnh mẽ.',
  },
  {
    id: 'fish-jad-5',
    name: 'Cá Đuối Ngọc Bích Tĩnh Lặng',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 60,
    pondId: 'pond-jade',
    size: '46 - 65 cm',
    weight: '2.6 - 4.6 kg',
    habitat: 'Bãi cát ngọc bích phẳng lặng dưới đáy hồ.',
    lore: 'Lướt đi êm đềm như một áng thơ thiền định.',
    behavior: 'Tĩnh tâm, không tranh giành.',
  },
  {
    id: 'fish-jad-6',
    name: 'Cá Trắm Trà Xanh',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 55,
    pondId: 'pond-jade',
    size: '40 - 58 cm',
    weight: '2.2 - 4.0 kg',
    habitat: 'Vùng nước sâu vừa dưới bóng râm đồi trà.',
    lore: 'Chuyên ăn các loại lá trà non rụng xuống mặt hồ.',
    behavior: 'Hiền lành, chậm rãi.',
  },
  {
    id: 'fish-jad-7',
    name: 'Cá Rồng Ngọc Bích Cổ Đại',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 105,
    pondId: 'pond-jade',
    size: '85 - 115 cm',
    weight: '11.0 - 17.0 kg',
    habitat: 'Hang động ngọc bích thiêng liêng.',
    lore: 'Vảy rồng bằng ngọc bích nguyên khối mang năng lượng thiền định.',
    behavior: 'Uy nghiêm, trầm mặc.',
  },
  {
    id: 'fish-jad-8',
    name: 'Cá Mập Ngọc Bích Rừng Già',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 115,
    pondId: 'pond-jade',
    size: '125 - 165 cm',
    weight: '30.0 - 48.0 kg',
    habitat: 'Vùng nước sâu trung tâm hồ ngọc bích.',
    lore: 'Kẻ bảo hộ thầm lặng của khu rừng trà cổ thụ.',
    behavior: 'Kiên nhẫn, sắc bén.',
  },
  {
    id: 'fish-jad-9',
    name: 'Mộc Linh Quy Thần',
    emoji: '🐢',
    rarity: 'Sử Thi',
    coins: 130,
    pondId: 'pond-jade',
    size: '80 - 110 cm',
    weight: '30.0 - 50.0 kg',
    habitat: 'Gốc cây cổ thụ ngàn năm cắm rễ xuống đáy hồ ngọc bích.',
    lore: 'Sinh vật mang tuổi thọ trường tồn, giữ gìn mạch nguồn thiên nhiên.',
    behavior: 'Thích nằm tĩnh lặng hấp thụ linh khí đất trời vào những trưa hè.',
  },
  {
    id: 'fish-jad-10',
    name: 'Bích Ngọc Thần Long Tối Thượng',
    emoji: '🐲',
    rarity: 'Huyền Thoại',
    coins: 185,
    pondId: 'pond-jade',
    size: '250 - 310 cm',
    weight: '80.0 - 120.0 kg',
    habitat: 'Mạch linh khí ngọc bích nguyên thủy.',
    lore: 'Thần linh bảo hộ cho sự bình yên và tĩnh tại của tiệm bánh.',
    behavior: 'Trầm ổn, uy nghiêm, mang lại sự thư thái tuyệt đối.',
  },
  {
    id: 'fish-jad-11',
    name: 'Cá Voi Ngọc Bích Khổng Lồ',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 195,
    pondId: 'pond-jade',
    size: '290 - 360 cm',
    weight: '105.0 - 150.0 kg',
    habitat: 'Biển hồ ngầm ngọc bích bao la.',
    lore: 'Thân hình vĩ đại mang màu sắc xanh mát của lá trà non.',
    behavior: 'Bơi lội thư thái, phát ra âm thanh thiền định.',
  },
  {
    id: 'fish-jad-12',
    name: 'Thiền Tịnh Tinh Linh Ngọc Bích',
    emoji: '🌿',
    rarity: 'Huyền Thoại',
    coins: 215,
    pondId: 'pond-jade',
    size: '210 - 280 cm',
    weight: '60.0 - 90.0 kg',
    habitat: 'Đền thờ ngọc bích giữa hồ.',
    lore: 'Giúp gột rửa mọi muộn phiền và lo âu trong tâm hồn.',
    behavior: 'Tọa thiền tĩnh lặng trên các đóa sen ngọc.',
  },
  {
    id: 'fish-jad-13',
    name: 'Ngọc Bích Thần Long Vĩnh Hằng',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 345,
    pondId: 'pond-jade',
    size: '400 - 460 cm',
    weight: '290.0 - 390.0 kg',
    habitat: 'Cội nguồn linh căn ngọc bích dưới lòng đất.',
    lore: 'Chúa tể sự bình yên và trường thọ, uy quyền tuyệt đối.',
    behavior: 'Sức mạnh thâm trầm, thử thách tâm bất biến.',
  },
  {
    id: 'fish-jad-14',
    name: 'Trà Xanh Tiên Nữ Ngư',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 305,
    pondId: 'pond-jade',
    size: '140 - 185 cm',
    weight: '16.0 - 27.0 kg',
    habitat: 'Rừng đồi trà xanh ngát sương sớm.',
    lore: 'Nữ thần ban phát những giọt sương mai tinh khiết nhất.',
    behavior: 'Nhảy múa nhẹ nhàng giữa làn sương mờ.',
  },
  {
    id: 'fish-jad-15',
    name: 'Đại Ngàn Thần Long Vĩnh Cửu',
    emoji: '🌲',
    rarity: 'Thần Thoại',
    coins: 375,
    pondId: 'pond-jade',
    size: '420 - 490 cm',
    weight: '340.0 - 470.0 kg',
    habitat: 'Điểm hội tụ linh khí đại ngàn dưới đáy hồ.',
    lore: 'Sinh vật tối cao tượng trưng cho sự trường tồn của thiên nhiên.',
    behavior: 'Trầm mặc uy nghiêm, báu vật tâm linh cao quý nhất.',
  },

  // ==========================================
  // 10. HỒ NGỌC TRAI PEARL (15 loài)
  // ==========================================
  {
    id: 'fish-pea-1',
    name: 'Cá Bống Ngọc Trai',
    emoji: '🦪',
    rarity: 'Thường',
    coins: 30,
    pondId: 'pond-pearl',
    size: '10 - 16 cm',
    weight: '0.2 - 0.5 kg',
    habitat: 'Vùng nước nông lót đầy vỏ trai ngọc lấp lánh ánh trăng.',
    lore: 'Thường ngậm trong miệng một viên trân châu nhỏ phát sáng dịu dàng.',
    behavior: 'Rất nhút nhát, hay trốn vào các vỏ trai khi có bóng người.',
  },
  {
    id: 'fish-pea-2',
    name: 'Cá Bảy Màu Ánh Trăng',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 32,
    pondId: 'pond-pearl',
    size: '12 - 18 cm',
    weight: '0.3 - 0.5 kg',
    habitat: 'Vùng nước nông ngập tràn ánh trăng rằm.',
    lore: 'Thân hình ánh bạc lấp lánh như bụi sao.',
    behavior: 'Bơi lội thong thả theo ánh trăng.',
  },
  {
    id: 'fish-pea-3',
    name: 'Cá Chép Trân Châu',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 34,
    pondId: 'pond-pearl',
    size: '26 - 38 cm',
    weight: '1.1 - 2.1 kg',
    habitat: 'Mặt hồ phẳng lặng phản chiếu ánh trăng bạc.',
    lore: 'Biểu tượng của sự thanh khiết và cao quý.',
    behavior: 'Bơi lội uyển chuyển trong đêm tĩnh lặng.',
  },
  {
    id: 'fish-pea-4',
    name: 'Cá Hồi Trân Châu Bạc',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 55,
    pondId: 'pond-pearl',
    size: '46 - 66 cm',
    weight: '2.8 - 5.2 kg',
    habitat: 'Dòng suối nước lạnh ngập tràn ánh trăng.',
    lore: 'Thịt cá trắng mịn như ngọc trai và vị ngọt thanh.',
    behavior: 'Bơi lội mạnh mẽ dưới ánh đèn đêm.',
  },
  {
    id: 'fish-pea-5',
    name: 'Cá Đuối Trân Châu Sáng',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 59,
    pondId: 'pond-pearl',
    size: '44 - 62 cm',
    weight: '2.5 - 4.2 kg',
    habitat: 'Bãi cát ngọc trai trắng mịn dưới đáy hồ.',
    lore: 'Phát ra ánh sáng dịu êm như ngọc trai thật.',
    behavior: 'Lướt đi êm ái trong bóng đêm.',
  },
  {
    id: 'fish-pea-6',
    name: 'Cá Trích Ánh Trăng',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 54,
    pondId: 'pond-pearl',
    size: '20 - 30 cm',
    weight: '0.7 - 1.4 kg',
    habitat: 'Vùng vịnh đón ánh trăng trực tiếp.',
    lore: 'Đàn cá di chuyển tạo thành dải ngân hà bạc dưới nước.',
    behavior: 'Bơi theo bầy đàn đồng điệu.',
  },
  {
    id: 'fish-pea-7',
    name: 'Cá Rồng Bạch Ngọc',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 102,
    pondId: 'pond-pearl',
    size: '80 - 110 cm',
    weight: '10.0 - 15.0 kg',
    habitat: 'Hang động trân châu khổng lồ sâu dưới đáy hồ.',
    lore: 'Vảy rồng bằng ngọc trai trắng muốt tỏa sáng lóa mắt.',
    behavior: 'Uy nghi, thanh cao.',
  },
  {
    id: 'fish-pea-8',
    name: 'Cá Mập Trân Châu Đêm',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 112,
    pondId: 'pond-pearl',
    size: '120 - 160 cm',
    weight: '28.0 - 45.0 kg',
    habitat: 'Vùng nước sâu thẳm phản chiếu ánh trăng.',
    lore: 'Kẻ săn mồi uy lực mang sắc màu trân châu huyền bí.',
    behavior: 'Săn mồi sắc bén trong đêm tối.',
  },
  {
    id: 'fish-pea-9',
    name: 'Trai Khổng Lồ Ngậm Ngọc',
    emoji: '🦪',
    rarity: 'Sử Thi',
    coins: 120,
    pondId: 'pond-pearl',
    size: '90 - 130 cm',
    weight: '40.0 - 70.0 kg',
    habitat: 'Bãi đá ngầm lót đầy vỏ trai trăm năm.',
    lore: 'Chứa đựng viên trân châu linh khí có sức mạnh chữa lành.',
    behavior: 'Tĩnh lặng, hiếm khi hé mở vỏ.',
  },
  {
    id: 'fish-pea-10',
    name: 'Nguyệt Quang Kình Ngư',
    emoji: '🌙',
    rarity: 'Huyền Thoại',
    coins: 200,
    pondId: 'pond-pearl',
    size: '280 - 320 cm',
    weight: '90.0 - 130.0 kg',
    habitat: 'Vực sâu ngập tràn ánh trăng rằm phản chiếu trực tiếp.',
    lore: 'Bay lượn uyển chuyển giữa tầng nước như đang bơi giữa ngân hà về đêm.',
    behavior: 'Chỉ xuất hiện vào khung giờ đêm khi ánh trăng sáng nhất.',
  },
  {
    id: 'fish-pea-11',
    name: 'Bạch Ngọc Thần Long Cổ Đại',
    emoji: '🐲',
    rarity: 'Huyền Thoại',
    coins: 190,
    pondId: 'pond-pearl',
    size: '260 - 320 cm',
    weight: '82.0 - 122.0 kg',
    habitat: 'Cung điện ngọc trai dưới đáy biển hồ.',
    lore: 'Thần linh bảo hộ cho ánh trăng và màn đêm yên bình.',
    behavior: 'Trầm mặc, uy nghiêm, lộng lẫy dưới ánh trăng.',
  },
  {
    id: 'fish-pea-12',
    name: 'Trân Châu Tinh Linh Vĩnh Hằng',
    emoji: '✨',
    rarity: 'Huyền Thoại',
    coins: 212,
    pondId: 'pond-pearl',
    size: '200 - 260 cm',
    weight: '55.0 - 85.0 kg',
    habitat: 'Đài trân châu phát sáng giữa hồ.',
    lore: 'Ban phước lành và sự thanh cao cho những tâm hồn mộng mơ.',
    behavior: 'Bay lượn nhẹ nhàng trong ánh trăng bạc.',
  },
  {
    id: 'fish-pea-13',
    name: 'Bạch Ngọc Thần Long Tối Thượng',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 340,
    pondId: 'pond-pearl',
    size: '390 - 450 cm',
    weight: '270.0 - 370.0 kg',
    habitat: 'Cõi nguyên thủy trân châu vĩnh hằng.',
    lore: 'Chúa tể ánh trăng và ngọc trai, sức mạnh thanh tao vô địch.',
    behavior: 'Uy lực tuyệt đối, đỉnh cao sưu tầm ban đêm.',
  },
  {
    id: 'fish-pea-14',
    name: 'Ánh Trăng Tiên Nữ Ngư',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 300,
    pondId: 'pond-pearl',
    size: '135 - 180 cm',
    weight: '15.0 - 25.0 kg',
    habitat: 'Rừng trân châu lấp lánh ánh trăng.',
    lore: 'Nữ thần ban phát những giấc mơ đẹp dưới ánh trăng rằm.',
    behavior: 'Vũ công lụa bạc trong đêm huyền ảo.',
  },
  {
    id: 'fish-pea-15',
    name: 'Nguyệt Thần Thần Long Vĩnh Cửu',
    emoji: '🌙',
    rarity: 'Thần Thoại',
    coins: 375,
    pondId: 'pond-pearl',
    size: '420 - 490 cm',
    weight: '330.0 - 460.0 kg',
    habitat: 'Điểm hội tụ ánh trăng nguyên thủy dưới đáy hồ.',
    lore: 'Sinh vật tối cao hiện thân cho ánh trăng rằm vĩnh cửu.',
    behavior: 'Rực rỡ hào quang bạc, bá chủ tối cao về đêm.',
  },

  // ==========================================
  // 11. HỒ THỦY TINH THẠCH CRYSTAL (15 loài)
  // ==========================================
  {
    id: 'fish-cry-1',
    name: 'Cá Nhỏ Pha Lê',
    emoji: '🔮',
    rarity: 'Thường',
    coins: 35,
    pondId: 'pond-crystal',
    size: '12 - 20 cm',
    weight: '0.3 - 0.7 kg',
    habitat: 'Làn nước trong suốt tuyệt đối không một hạt bụi tại Hồ Thủy Tinh.',
    lore: 'Cơ thể trong suốt nhìn thấu cả nội tạng như một khối pha lê sống.',
    behavior: 'Bơi lội cực kỳ nhanh nhẹn, khó bị phát hiện bằng mắt thường.',
  },
  {
    id: 'fish-cry-2',
    name: 'Cá Bảy Màu Thủy Tinh',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 32,
    pondId: 'pond-crystal',
    size: '10 - 16 cm',
    weight: '0.2 - 0.4 kg',
    habitat: 'Vùng nước nông trong vắt như gương soi.',
    lore: 'Phản chiếu hoàn hảo mọi vật xung quanh như thấu kính.',
    behavior: 'Thanh thoát, lướt đi nhẹ nhàng.',
  },
  {
    id: 'fish-cry-3',
    name: 'Cá Chép Pha Lê',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 36,
    pondId: 'pond-crystal',
    size: '28 - 40 cm',
    weight: '1.2 - 2.2 kg',
    habitat: 'Mặt hồ phẳng lặng như gương pha lê.',
    lore: 'Biểu tượng của sự minh bạch và chân thật.',
    behavior: 'Bơi lội từ tốn trong làn nước trong suốt.',
  },
  {
    id: 'fish-cry-4',
    name: 'Cá Hồi Thủy Tinh Băng',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 58,
    pondId: 'pond-crystal',
    size: '50 - 70 cm',
    weight: '3.2 - 5.8 kg',
    habitat: 'Dòng suối nước lạnh tinh khiết từ đỉnh băng.',
    lore: 'Thịt cá trong suốt như thạch pha lê và vị ngọt mát lạnh.',
    behavior: 'Bơi lội nhanh như chớp trong dòng nước băng.',
  },
  {
    id: 'fish-cry-5',
    name: 'Cá Đuối Pha Lê Trong Suốt',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 62,
    pondId: 'pond-crystal',
    size: '48 - 66 cm',
    weight: '2.8 - 4.8 kg',
    habitat: 'Bãi đá pha lê lấp lánh dưới đáy hồ.',
    lore: 'Lướt đi vô hình như một bóng ma ánh sáng.',
    behavior: 'Ẩn mình tuyệt vời trong nước trong suốt.',
  },
  {
    id: 'fish-cry-6',
    name: 'Cá Trích Thủy Tinh',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 56,
    pondId: 'pond-crystal',
    size: '22 - 32 cm',
    weight: '0.8 - 1.5 kg',
    habitat: 'Vùng vịnh nhỏ phản chiếu ánh sáng pha lê.',
    lore: 'Đàn cá trong suốt tạo thành ảo ảnh thị giác độc đáo.',
    behavior: 'Di chuyển đồng điệu theo đàn.',
  },
  {
    id: 'fish-cry-7',
    name: 'Cá Rồng Pha Lê Cổ Đại',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 108,
    pondId: 'pond-crystal',
    size: '88 - 118 cm',
    weight: '11.0 - 17.0 kg',
    habitat: 'Hang động pha lê nguyên khối dưới lòng hồ.',
    lore: 'Vảy rồng bằng thủy tinh thạch anh vô cùng sắc bén và trong suốt.',
    behavior: 'Uy nghi, sáng lóa dưới ánh đèn.',
  },
  {
    id: 'fish-cry-8',
    name: 'Cá Mập Thủy Tinh Sâu Thẳm',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 118,
    pondId: 'pond-crystal',
    size: '130 - 170 cm',
    weight: '32.0 - 50.0 kg',
    habitat: 'Vực sâu nước trong suốt không một hạt bụi.',
    lore: 'Kẻ săn mồi tàng hình hoàn hảo trong lòng nước pha lê.',
    behavior: 'Săn mồi chớp nhoáng, bất ngờ.',
  },
  {
    id: 'fish-cry-9',
    name: 'Gương Thần Linh Quy',
    emoji: '🐢',
    rarity: 'Sử Thi',
    coins: 128,
    pondId: 'pond-crystal',
    size: '85 - 115 cm',
    weight: '30.0 - 48.0 kg',
    habitat: 'Bãi đá pha lê phẳng lì dưới đáy hồ.',
    lore: 'Mai rùa là một tấm gương phản chiếu sự thật nguyên bản.',
    behavior: 'Điềm tĩnh, uy nghiêm.',
  },
  {
    id: 'fish-cry-10',
    name: 'Thiên Nhãn Long Ngư',
    emoji: '👁️',
    rarity: 'Huyền Thoại',
    coins: 210,
    pondId: 'pond-crystal',
    size: '160 - 200 cm',
    weight: '40.0 - 65.0 kg',
    habitat: 'Tâm gương pha lê phản chiếu quá khứ và tương lai.',
    lore: 'Con mắt thứ ba trên trán có khả năng nhìn thấu tâm can vạn vật.',
    behavior: 'Thường nhìn chằm chằm vào người câu như đang đọc suy nghĩ.',
  },
  {
    id: 'fish-cry-11',
    name: 'Thủy Tinh Thạch Kình Ngư Khổng Lồ',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 200,
    pondId: 'pond-crystal',
    size: '280 - 350 cm',
    weight: '95.0 - 140.0 kg',
    habitat: 'Biển hồ ngầm pha lê vô tận.',
    lore: 'Sinh vật vĩ đại trong suốt phản chiếu bầu trời rộng lớn.',
    behavior: 'Bơi lội thanh thản trong làn nước trong vắt.',
  },
  {
    id: 'fish-cry-12',
    name: 'Pha Lê Tinh Linh Vĩnh Hằng',
    emoji: '🔮',
    rarity: 'Huyền Thoại',
    coins: 220,
    pondId: 'pond-crystal',
    size: '210 - 275 cm',
    weight: '58.0 - 88.0 kg',
    habitat: 'Đài gương pha lê giữa hồ.',
    lore: 'Ban phát sự minh mẫn và sáng suốt cho các nhà pha chế.',
    behavior: 'Phát ra ánh sáng khúc xạ rực rỡ.',
  },
  {
    id: 'fish-cry-13',
    name: 'Pha Lê Thần Long Tối Thượng',
    emoji: '🐲',
    rarity: 'Thần Thoại',
    coins: 350,
    pondId: 'pond-crystal',
    size: '400 - 460 cm',
    weight: '280.0 - 380.0 kg',
    habitat: 'Cõi nguyên thủy pha lê trong suốt vĩnh hằng.',
    lore: 'Chúa tể sự minh bạch và thấu suốt, sức mạnh tối cao.',
    behavior: 'Uy lực vô song, đỉnh cao chinh phục của sự tinh khiết.',
  },
  {
    id: 'fish-cry-14',
    name: 'Pha Lê Tiên Nữ Ngư',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 310,
    pondId: 'pond-crystal',
    size: '140 - 185 cm',
    weight: '16.0 - 26.0 kg',
    habitat: 'Rừng cột pha lê trong suốt.',
    lore: 'Nữ thần của sự chân thật và vẻ đẹp nguyên bản.',
    behavior: 'Vũ công pha lê uyển chuyển giữa không trung nước.',
  },
  {
    id: 'fish-cry-15',
    name: 'Hư Không Thủy Tinh Thần Long Vĩnh Hằng',
    emoji: '🔮',
    rarity: 'Thần Thoại',
    coins: 385,
    pondId: 'pond-crystal',
    size: '430 - 500 cm',
    weight: '340.0 - 470.0 kg',
    habitat: 'Điểm hội tụ ánh sáng pha lê nguyên thủy.',
    lore: 'Sinh vật tối cao tượng trưng cho sự hoàn mỹ không tì vết.',
    behavior: 'Trong suốt tột đỉnh, báu vật tối thượng của nhà sưu tầm.',
  },

  // ==========================================
  // 12. HỒ HUYẾT NGỌC GARNET (15 loài)
  // ==========================================
  {
    id: 'fish-gar-1',
    name: 'Cá Vược Huyết Ngọc',
    emoji: '🍷',
    rarity: 'Hiếm',
    coins: 62,
    pondId: 'pond-garnet',
    size: '40 - 55 cm',
    weight: '2.0 - 4.5 kg',
    habitat: 'Vùng nước đỏ thẫm ấm áp chứa khoáng chất garnet nguyên chất.',
    lore: 'Vảy cá cứng như thép và có màu sắc đỏ sẫm tựa rượu vang lâu năm.',
    behavior: 'Tính cách mạnh mẽ, có lực kéo cần câu rất khỏe khi dính mồi.',
  },
  {
    id: 'fish-gar-2',
    name: 'Cá Bảy Màu Huyết Ngọc',
    emoji: '🐠',
    rarity: 'Thường',
    coins: 33,
    pondId: 'pond-garnet',
    size: '12 - 18 cm',
    weight: '0.3 - 0.6 kg',
    habitat: 'Vùng nước nông ngập tràn khoáng chất garnet đỏ thẫm.',
    lore: 'Thân hình ánh đỏ ruby trầm ấm.',
    behavior: 'Bơi lội mạnh mẽ, dẻo dai.',
  },
  {
    id: 'fish-gar-3',
    name: 'Cá Chép Huyết Ngọc',
    emoji: '🎏',
    rarity: 'Thường',
    coins: 36,
    pondId: 'pond-garnet',
    size: '30 - 44 cm',
    weight: '1.3 - 2.5 kg',
    habitat: 'Hồ nước đỏ thẫm tĩnh lặng huyền bí.',
    lore: 'Biểu tượng của sức sống mãnh liệt và sự kiên cường.',
    behavior: 'Bơi lội vững chãi trong dòng nước nặng khoáng chất.',
  },
  {
    id: 'fish-gar-4',
    name: 'Cá Hồi Garnet Đỏ Sẫm',
    emoji: '🦈',
    rarity: 'Hiếm',
    coins: 60,
    pondId: 'pond-garnet',
    size: '52 - 74 cm',
    weight: '3.4 - 6.2 kg',
    habitat: 'Dòng suối ngầm giàu khoáng chất garnet.',
    lore: 'Thịt cá màu đỏ rượu vang và vị béo ngậy đặc biệt.',
    behavior: 'Vượt dòng chảy xiết với sức mạnh phi thường.',
  },
  {
    id: 'fish-gar-5',
    name: 'Cá Đuối Huyết Ngọc',
    emoji: '🐟',
    rarity: 'Hiếm',
    coins: 65,
    pondId: 'pond-garnet',
    size: '50 - 70 cm',
    weight: '3.0 - 5.2 kg',
    habitat: 'Bãi đá garnet đỏ thẫm dưới đáy hồ.',
    lore: 'Đôi cánh rộng lướt đi mạnh mẽ trong làn nước đỏ sẫm.',
    behavior: 'Uy lực, làm chủ tầng đáy hồ.',
  },
  {
    id: 'fish-gar-6',
    name: 'Cá Trích Huyết Ngọc',
    emoji: '🐡',
    rarity: 'Hiếm',
    coins: 58,
    pondId: 'pond-garnet',
    size: '24 - 35 cm',
    weight: '0.9 - 1.8 kg',
    habitat: 'Vùng vịnh nhỏ ngập tràn quặng garnet.',
    lore: 'Đàn cá ánh đỏ tạo thành dòng chảy năng lượng mạnh mẽ.',
    behavior: 'Di chuyển đồng đội kỷ luật.',
  },
  {
    id: 'fish-gar-7',
    name: 'Cá Rồng Huyết Ngọc Cổ Đại',
    emoji: '🐉',
    rarity: 'Sử Thi',
    coins: 110,
    pondId: 'pond-garnet',
    size: '92 - 122 cm',
    weight: '13.0 - 19.0 kg',
    habitat: 'Hang động huyết ngọc sâu thẳm dưới lòng đất.',
    lore: 'Vảy rồng bằng garnet đỏ sẫm vô cùng cứng cáp và quyền lực.',
    behavior: 'Oai phong lẫm liệt, thống trị tầng sâu.',
  },
  {
    id: 'fish-gar-8',
    name: 'Cá Mập Garnet Hắc Ám',
    emoji: '🦈',
    rarity: 'Sử Thi',
    coins: 120,
    pondId: 'pond-garnet',
    size: '140 - 180 cm',
    weight: '36.0 - 55.0 kg',
    habitat: 'Vực sâu thẳm giáp ranh tâm trái đất.',
    lore: 'Kẻ săn mồi đỉnh cao với lực cắn khủng khiếp.',
    behavior: 'Săn mồi quyết liệt, uy lực áp đảo.',
  },
  {
    id: 'fish-gar-9',
    name: 'Huyết Ngọc Cổ Quy',
    emoji: '🐢',
    rarity: 'Sử Thi',
    coins: 132,
    pondId: 'pond-garnet',
    size: '88 - 120 cm',
    weight: '35.0 - 55.0 kg',
    habitat: 'Bãi đá quặng garnet ngàn năm.',
    lore: 'Mai rùa được cấu tạo hoàn toàn từ tinh thể huyết ngọc nguyên chất.',
    behavior: 'Vững chãi tựa núi non, bất động trước sóng gió.',
  },
  {
    id: 'fish-gar-10',
    name: 'Hắc Uyên Ma Long',
    emoji: '🌌',
    rarity: 'Thần Thoại',
    coins: 350,
    pondId: 'pond-garnet',
    size: '350 - 400 cm',
    weight: '220.0 - 300.0 kg',
    habitat: 'Đáy vực sâu thẳm không đáy nơi tiếp giáp với tâm trái đất.',
    lore: 'Thống lĩnh mọi loài thủy quái trong truyền thuyết của Tiệm Bánh.',
    behavior: 'Sức mạnh khủng khiếp, đòi hỏi kỹ năng giật cần bậc thầy mới chinh phục được.',
  },
  {
    id: 'fish-gar-11',
    name: 'Huyết Ngọc Thần Long Cổ Đại',
    emoji: '🐲',
    rarity: 'Huyền Thoại',
    coins: 195,
    pondId: 'pond-garnet',
    size: '270 - 330 cm',
    weight: '88.0 - 128.0 kg',
    habitat: 'Mạch huyết ngọc nguyên thủy sâu nhất.',
    lore: 'Thần linh bảo hộ cho nguồn năng lượng nguyên thủy của lòng đất.',
    behavior: 'Trầm mặc, uy nghiêm, sức mạnh vô biên.',
  },
  {
    id: 'fish-gar-12',
    name: 'Cá Voi Huyết Ngọc Khổng Lồ',
    emoji: '🐋',
    rarity: 'Huyền Thoại',
    coins: 205,
    pondId: 'pond-garnet',
    size: '310 - 380 cm',
    weight: '115.0 - 170.0 kg',
    habitat: 'Biển hồ ngầm huyết ngọc bao la.',
    lore: 'Thân hình vĩ đại mang màu sắc đỏ sẫm tựa hoàng hôn máu.',
    behavior: 'Bơi lội trầm hùng, tạo ra những đợt sóng ngầm mạnh mẽ.',
  },
  {
    id: 'fish-gar-13',
    name: 'Huyết Ngọc Tinh Linh Vĩnh Hằng',
    emoji: '🍷',
    rarity: 'Huyền Thoại',
    coins: 225,
    pondId: 'pond-garnet',
    size: '215 - 280 cm',
    weight: '62.0 - 92.0 kg',
    habitat: 'Đài huyết ngọc giữa hồ.',
    lore: 'Ban phước sức mạnh thể chất và ý chí sắt đá cho các thợ làm bánh.',
    behavior: 'Phát ra ánh sáng đỏ ruby trầm ấm.',
  },
  {
    id: 'fish-gar-14',
    name: 'Huyết Ngọc Tiên Nữ Ngư Tối Thượng',
    emoji: '🧚',
    rarity: 'Thần Thoại',
    coins: 325,
    pondId: 'pond-garnet',
    size: '145 - 195 cm',
    weight: '17.0 - 29.0 kg',
    habitat: 'Rừng thạch anh huyết ngọc.',
    lore: 'Nữ thần cai quản sức mạnh nguyên thủy và lòng can đảm.',
    behavior: 'Vũ công mạnh mẽ và kiêu hãnh.',
  },
  {
    id: 'fish-gar-15',
    name: 'Địa Tâm Huyết Ngọc Thần Long Vĩnh Hằng',
    emoji: '🌋',
    rarity: 'Thần Thoại',
    coins: 420,
    pondId: 'pond-garnet',
    size: '450 - 520 cm',
    weight: '380.0 - 520.0 kg',
    habitat: 'Tâm điểm lõi trái đất dưới đáy hồ huyết ngọc.',
    lore: 'Chúa tể tối cao của năng lượng địa tâm và huyết ngọc nguyên thủy.',
    behavior: 'Uy lực chấn động đất trời, báu vật tối thượng tuyệt đối.',
  },
];


export function getDaysInMonth(year: number, month1to12: number): number {
  return new Date(year, month1to12, 0).getDate();
}

export function getCheckInMonthKey(year: number, month1to12: number): string {
  return `${year}-${String(month1to12).padStart(2, '0')}`;
}

export function isCheckInDateUnlocked(
  year: number,
  month1to12: number,
  day: number,
  now = new Date()
): boolean {
  const maxDay = getDaysInMonth(year, month1to12);
  if (day < 1 || day > maxDay) return false;
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1;
  const curDay = now.getDate();
  if (year !== curYear) return year < curYear;
  if (month1to12 !== curMonth) return month1to12 < curMonth;
  return day <= curDay;
}

export interface MonthlyRewardItem {
  day: number;
  label: string;
  emoji: string;
  coins: number;
  bonusItem?: string;
}

export function getMonthlyRewardsForMonth(year: number, month1to12: number): MonthlyRewardItem[] {
  const daysInMonth = getDaysInMonth(year, month1to12);
  return Array.from({ length: daysInMonth }, (_, idx) => {
    const day = idx + 1;
    if (day === daysInMonth) {
      return { day, label: 'Quà Cuối Tháng', emoji: '👑', coins: 500, bonusItem: 'Vương Miện Giấc Mơ' };
    }
    if (day % 7 === 0) {
      return { day, label: `Mốc ${day} Ngày`, emoji: '🎁', coins: 460, bonusItem: 'Hộp Quà Tinh Tú' };
    }
    if (day % 5 === 0) {
      return { day, label: 'Thưởng Đặc Biệt', emoji: '✨', coins: 430, bonusItem: 'Bụi Sao May Mắn' };
    }
    return {
      day,
      label: '+350~500 Dream 🍬',
      emoji: day % 2 === 0 ? '🍓' : '🧁',
      coins: 350 + Math.min(150, day * 5),
    };
  });
}

export const MONTHLY_REWARDS = getMonthlyRewardsForMonth(
  new Date().getFullYear(),
  new Date().getMonth() + 1
);

// ============================================================================
// 48 FOREST SUB-LOCATIONS (12 SMALL LOCATIONS PER FOREST MAP)
// ============================================================================
export const FOREST_SUB_LOCATIONS: ForestSubLocation[] = [
  // 1. Rừng Nấm Thần Tiên (12 địa điểm nhỏ)
  { id: 'rntt-1', forestId: 'rung-nam-than-tien', name: 'Bãi Nấm Đèn Lồng', emoji: '🏮', zoneLabel: 'Cổng Bắc', description: 'Những cây nấm khổng lồ phát ánh sáng cam ấm áp dẫn lối vào rừng.', activities: ['Thắp đèn bào tử', 'Hái nấm đèn lồng', 'Tìm mảnh bản đồ cổ'], bonusCoins: 10, rarityLabel: 'Thường', mapX: 16, mapY: 22 },
  { id: 'rntt-2', forestId: 'rung-nam-than-tien', name: 'Gốc Sồi Ngàn Năm', emoji: '🌳', zoneLabel: 'Trung Tâm', description: 'Thân cây sồi khổng lồ có hốc cây bí ẩn chứa đầy bụi tiên.', activities: ['Gõ cửa hốc cây', 'Thu thập nhựa sồi ngọt', 'Lắng nghe tiếng rừng'], bonusCoins: 15, rarityLabel: 'Hiếm', mapX: 42, mapY: 28 },
  { id: 'rntt-3', forestId: 'rung-nam-than-tien', name: 'Hang Đá Phát Quang', emoji: '💎', zoneLabel: 'Đông Bắc', description: 'Động pha lê mọc đầy rêu phát sáng xanh tím lấp lánh.', activities: ['Soi tinh thể rêu', 'Khai thác bụi sao', 'Giải đố vách đá'], bonusCoins: 24, rarityLabel: 'Sử Thi', mapX: 74, mapY: 18 },
  { id: 'rntt-4', forestId: 'rung-nam-than-tien', name: 'Suối Bào Tử Bạc', emoji: '🌊', zoneLabel: 'Tây Bắc', description: 'Dòng suối trong vắt cuốn theo hàng ngàn bào tử bạc óng ánh.', activities: ['Múc nước suối phép', 'Rửa nấm pha lê', 'Thả thuyền lá bạc'], bonusCoins: 12, rarityLabel: 'Thường', mapX: 25, mapY: 46 },
  { id: 'rntt-5', forestId: 'rung-nam-than-tien', name: 'Đồi Mũ Nấm Hồng', emoji: '🍄', zoneLabel: 'Sườn Đông', description: 'Ngọn đồi phủ kín nấm chấm bi hồng mềm như gối nhung.', activities: ['Nhảy trên mũ nấm', 'Hái nấm dâu rừng', 'Chụp ảnh tiên nấm'], bonusCoins: 14, rarityLabel: 'Thường', mapX: 62, mapY: 42 },
  { id: 'rntt-6', forestId: 'rung-nam-than-tien', name: 'Khe Sương Mù Tím', emoji: '🌫️', zoneLabel: 'Lõi Rừng', description: 'Làn sương tím mộng mơ giấu kín những rương báu cổ tích.', activities: ['Xua tan sương mù', 'Mở rương tím bị khóa', 'Thu thập sương đêm'], bonusCoins: 26, rarityLabel: 'Sử Thi', mapX: 48, mapY: 58 },
  { id: 'rntt-7', forestId: 'rung-nam-than-tien', name: 'Cổng Rêu Cổ Đại', emoji: '🏛️', zoneLabel: 'Tây Nam', description: 'Cổng đá phủ rêu xanh có khắc phù văn của Nữ Hoàng Rừng.', activities: ['Lau sạch phù văn', 'Kích hoạt cổng đá', 'Nhận ấn ký rừng'], bonusCoins: 20, rarityLabel: 'Hiếm', mapX: 18, mapY: 74 },
  { id: 'rntt-8', forestId: 'rung-nam-than-tien', name: 'Cầu Gỗ Đom Đóm', emoji: '✨', zoneLabel: 'Bờ Nam', description: 'Cây cầu gỗ treo lơ lửng được hàng vạn đom đóm thắp sáng.', activities: ['Bắt nhịp đom đóm', 'Đi dạo ngắm đêm', 'Nhặt chuông gỗ nhỏ'], bonusCoins: 16, rarityLabel: 'Hiếm', mapX: 38, mapY: 80 },
  { id: 'rntt-9', forestId: 'rung-nam-than-tien', name: 'Trảng Cỏ Nguyệt Quế', emoji: '🌿', zoneLabel: 'Thung Lũng', description: 'Bãi cỏ thơm mùi thảo mộc dịu nhẹ nơi các linh thú hay nghỉ ngơi.', activities: ['Kết vòng nguyệt quế', 'Hái lá bạc hà tiên', 'Chơi cùng sóc rừng'], bonusCoins: 12, rarityLabel: 'Thường', mapX: 82, mapY: 46 },
  { id: 'rntt-10', forestId: 'rung-nam-than-tien', name: 'Tổ Chim Phép Thuật', emoji: '🪺', zoneLabel: 'Ngọn Cây Cao', description: 'Tổ chim dệt bằng sợi tơ vàng nằm trên tán rừng cao nhất.', activities: ['Cho chim tiên ăn hạt', 'Tìm lông vũ cầu vồng', 'Ngắm toàn cảnh rừng'], bonusCoins: 22, rarityLabel: 'Hiếm', mapX: 84, mapY: 72 },
  { id: 'rntt-11', forestId: 'rung-nam-than-tien', name: 'Thung Lũng Nấm Tuyết', emoji: '❄️', zoneLabel: 'Cực Đông', description: 'Nấm trắng muốt tỏa hơi mát lạnh quanh năm như tuyết đầu mùa.', activities: ['Gom phấn tuyết nấm', 'Làm kem nấm lạnh', 'Tìm pha lê băng'], bonusCoins: 28, rarityLabel: 'Sử Thi', mapX: 64, mapY: 78 },
  { id: 'rntt-12', forestId: 'rung-nam-than-tien', name: 'Đền Thờ Tiên Nấm', emoji: '👑', zoneLabel: 'Thánh Địa', description: 'Ngôi đền linh thiêng ẩn sâu cuối rừng nơi ban phát Dream thượng hạng.', activities: ['Dâng nấm ánh sao', 'Cầu phúc tại bàn thờ', 'Mở kho báu Tiên Nấm'], bonusCoins: 38, rarityLabel: 'Huyền Thoại', mapX: 52, mapY: 16 },

  // 2. Khu Rừng Kẹo Dẻo (12 địa điểm nhỏ)
  { id: 'krkd-1', forestId: 'khu-rung-keo-deo', name: 'Rừng Cây Kẹo Bông', emoji: '☁️', zoneLabel: 'Cổng Tây', description: 'Những tán cây bồng bềnh vị dâu và việt quất ngọt ngào.', activities: ['Cuộn kẹo bông gòn', 'Lắc nhánh cây đường', 'Tìm kẹo bông ẩn'], bonusCoins: 10, rarityLabel: 'Thường', mapX: 15, mapY: 25 },
  { id: 'krkd-2', forestId: 'khu-rung-keo-deo', name: 'Suối Siro Đào', emoji: '🍑', zoneLabel: 'Bờ Bắc', description: 'Dòng suối sánh mịn màu hồng đào thơm phức.', activities: ['Múc bình siro đào', 'Nếm thử mật đường', 'Tìm viên kẹo nổi'], bonusCoins: 14, rarityLabel: 'Thường', mapX: 38, mapY: 18 },
  { id: 'krkd-3', forestId: 'khu-rung-keo-deo', name: 'Đồi Gummy Bear', emoji: '🧸', zoneLabel: 'Trung Tâm', description: 'Ngọn đồi nơi hàng trăm chú gấu kẹo dẻo nhảy múa.', activities: ['Chơi cùng Gummy Bear', 'Phân loại kẹo 7 vị', 'Nhận hộp quà gấu bông'], bonusCoins: 18, rarityLabel: 'Hiếm', mapX: 56, mapY: 32 },
  { id: 'krkd-4', forestId: 'khu-rung-keo-deo', name: 'Hang Đường Bột', emoji: '🏔️', zoneLabel: 'Đông Bắc', description: 'Hang động phủ đầy đường bột trắng mịn như tuyết.', activities: ['Xúc đường bột tinh khiết', 'Tìm viên kẹo hóa thạch', 'Thắp nến caramel'], bonusCoins: 22, rarityLabel: 'Sử Thi', mapX: 82, mapY: 22 },
  { id: 'krkd-5', forestId: 'khu-rung-keo-deo', name: 'Thung Lũng Kẹo Bạc Hà', emoji: '🍃', zoneLabel: 'Khe Mát', description: 'Thung lũng mát rượi mùi bạc hà với những cây gậy kẹo sọc đỏ.', activities: ['Hái gậy kẹo bạc hà', 'Hít thở hương mát lành', 'Ghép kẹo sọc đôi'], bonusCoins: 15, rarityLabel: 'Hiếm', mapX: 24, mapY: 54 },
  { id: 'krkd-6', forestId: 'khu-rung-keo-deo', name: 'Cầu Vồng Caramel', emoji: '🌈', zoneLabel: 'Vòm Trời', description: 'Cây cầu caramel giòn tan bắc qua dòng sông sữa.', activities: ['Chạy qua cầu caramel', 'Cắt mảnh kẹo bơ cứng', 'Săn sao đường trên cầu'], bonusCoins: 24, rarityLabel: 'Sử Thi', mapX: 48, mapY: 52 },
  { id: 'krkd-7', forestId: 'khu-rung-keo-deo', name: 'Trảng Cỏ Marshmallow', emoji: '🤍', zoneLabel: 'Sườn Đông', description: 'Bãi cỏ trải đầy viên kẹo dẻo trắng phồng êm ái.', activities: ['Nhún nhảy trên kẹo', 'Nướng marshmallow ấm', 'Gói túi kẹo mềm'], bonusCoins: 12, rarityLabel: 'Thường', mapX: 76, mapY: 48 },
  { id: 'krkd-8', forestId: 'khu-rung-keo-deo', name: 'Hồ Nước Ép Dâu', emoji: '🍓', zoneLabel: 'Tây Nam', description: 'Mặt hồ đỏ au trong vắt ngọt lịm hương dâu tây chín.', activities: ['Câu kẹo dẻo cá vàng', 'Lấy nước ép dâu tươi', 'Thả thuyền bánh quy'], bonusCoins: 16, rarityLabel: 'Hiếm', mapX: 18, mapY: 78 },
  { id: 'krkd-9', forestId: 'khu-rung-keo-deo', name: 'Cây Cổ Thụ Sô-cô-la', emoji: '🍫', zoneLabel: 'Lõi Nam', description: 'Cây sô-cô-la vĩ đại chảy dòng cacao ấm quanh gốc.', activities: ['Hứng sốt sô-cô-la', 'Hái hạt cacao vàng', 'Tìm đồng xu sô-cô-la'], bonusCoins: 20, rarityLabel: 'Hiếm', mapX: 42, mapY: 78 },
  { id: 'krkd-10', forestId: 'khu-rung-keo-deo', name: 'Bãi Đá Kẹo Ngọt', emoji: '🍭', zoneLabel: 'Đông Nam', description: 'Những tảng pha lê đường đủ màu lấp lánh dưới nắng.', activities: ['Đẽo tinh thể đường', 'Sưu tầm kẹo đá quý', 'Mài kẹo thành ngọc'], bonusCoins: 26, rarityLabel: 'Sử Thi', mapX: 68, mapY: 74 },
  { id: 'krkd-11', forestId: 'khu-rung-keo-deo', name: 'Vườn Nho Dẻo Tím', emoji: '🍇', zoneLabel: 'Bờ Đông', description: 'Giàn nho kẹo dẻo mọng nước tỏa hương thơm nức mũi.', activities: ['Hái chùm nho dẻo', 'Ép nước nho tím', 'Tạo kẹo nho hoàng gia'], bonusCoins: 15, rarityLabel: 'Hiếm', mapX: 86, mapY: 66 },
  { id: 'krkd-12', forestId: 'khu-rung-keo-deo', name: 'Quảng Trường Kẹo Mút', emoji: '🎠', zoneLabel: 'Thánh Địa Kẹo', description: 'Quảng trường rực rỡ nhất rừng với vòng xoay kẹo mút khổng lồ.', activities: ['Quay vòng xoay kẹo', 'Mở hòm kẹo Dream', 'Rút kẹo mút huyền thoại'], bonusCoins: 36, rarityLabel: 'Huyền Thoại', mapX: 62, mapY: 16 },

  // 3. Thác Nước Sữa Dâu (12 địa điểm nhỏ)
  { id: 'tnsd-1', forestId: 'thac-nuoc-sua-dau', name: 'Đỉnh Thác Kem Tươi', emoji: '🍦', zoneLabel: 'Thượng Nguồn', description: 'Nơi dòng thác sữa dâu đổ xuống từ những đám mây kem bông.', activities: ['Xúc kem tươi đầu nguồn', 'Ngắm cầu vồng thác', 'Nhặt hạt vani bay'], bonusCoins: 22, rarityLabel: 'Sử Thi', mapX: 48, mapY: 16 },
  { id: 'tnsd-2', forestId: 'thac-nuoc-sua-dau', name: 'Bờ Suối Dâu Tây', emoji: '🍓', zoneLabel: 'Tây Bắc', description: 'Bờ suối rợp bóng những bụi dâu tây đỏ mọng chín rộ.', activities: ['Hái giỏ dâu chín mọng', 'Rửa dâu bằng sữa mát', 'Tìm trái dâu đôi'], bonusCoins: 12, rarityLabel: 'Thường', mapX: 20, mapY: 24 },
  { id: 'tnsd-3', forestId: 'thac-nuoc-sua-dau', name: 'Hang Băng Sữa Chua', emoji: '🧊', zoneLabel: 'Đông Bắc', description: 'Hang mát lạnh nơi sữa dâu đông kết thành những trụ kem sữa chua.', activities: ['Cắt kem sữa chua đá', 'Khám phá nhũ băng hồng', 'Tìm kho báu đóng băng'], bonusCoins: 25, rarityLabel: 'Sử Thi', mapX: 78, mapY: 22 },
  { id: 'tnsd-4', forestId: 'thac-nuoc-sua-dau', name: 'Ghềnh Đá Mâm Xôi', emoji: '🫐', zoneLabel: 'Sườn Tây', description: 'Mỏm đá phủ đầy bụi mâm xôi và việt quất hoang dã.', activities: ['Hái mâm xôi tím', 'Trộn sốt berry rừng', 'Tìm quả mọng phát sáng'], bonusCoins: 15, rarityLabel: 'Hiếm', mapX: 16, mapY: 50 },
  { id: 'tnsd-5', forestId: 'thac-nuoc-sua-dau', name: 'Vườn Dâu Bạch Tuyết', emoji: '🤍', zoneLabel: 'Trung Tâm', description: 'Khu vườn hiếm trồng giống dâu tây trắng thơm mùi dứa sữa.', activities: ['Chăm sóc dâu trắng', 'Hái dâu Bạch Tuyết', 'Ươm mầm dâu mới'], bonusCoins: 28, rarityLabel: 'Sử Thi', mapX: 44, mapY: 44 },
  { id: 'tnsd-6', forestId: 'thac-nuoc-sua-dau', name: 'Cầu Sương Hồng Ngọc', emoji: '🌉', zoneLabel: 'Chân Thác', description: 'Cây cầu gỗ vắt ngang màn sương sữa dâu bay lất phất.', activities: ['Đứng ngắm bọt thác', 'Hứng giọt sương hồng', 'Tìm nhẫn ngọc rơi'], bonusCoins: 16, rarityLabel: 'Hiếm', mapX: 66, mapY: 42 },
  { id: 'tnsd-7', forestId: 'thac-nuoc-sua-dau', name: 'Bến Thuyền Sữa Ấm', emoji: '⛵', zoneLabel: 'Hạ Lưu Tây', description: 'Bến thuyền bánh xốp đưa bạn xuôi theo dòng sông sữa ấm áp.', activities: ['Chèo thuyền bánh quế', 'Vớt bình sữa nổi', 'Câu cá sữa dâu'], bonusCoins: 14, rarityLabel: 'Thường', mapX: 24, mapY: 74 },
  { id: 'tnsd-8', forestId: 'thac-nuoc-sua-dau', name: 'Đầm Vani Ngọt Lịm', emoji: '🍮', zoneLabel: 'Hạ Lưu Giữa', description: 'Đầm nước sánh mịn như kem custard tỏa mùi vani dịu dàng.', activities: ['Khuấy kem vani', 'Hái hoa vani vàng', 'Lấy hũ pudding rừng'], bonusCoins: 18, rarityLabel: 'Hiếm', mapX: 50, mapY: 70 },
  { id: 'tnsd-9', forestId: 'thac-nuoc-sua-dau', name: 'Mỏm Đá Mật Ong', emoji: '🍯', zoneLabel: 'Sườn Đông', description: 'Tảng đá vàng óng có tổ ong bướm tiết ra mật hoa dâu.', activities: ['Thu hoạch mật ong dâu', 'Thưởng thức bánh mật', 'Kết bạn ong thợ'], bonusCoins: 20, rarityLabel: 'Hiếm', mapX: 84, mapY: 52 },
  { id: 'tnsd-10', forestId: 'thac-nuoc-sua-dau', name: 'Thung Lũng Hoa Dâu', emoji: '🌸', zoneLabel: 'Đông Nam', description: 'Cánh đồng ngàn bông hoa dâu trắng nhỏ rung rinh trong gió.', activities: ['Bắt bướm phấn hồng', 'Kết vòng hoa dâu', 'Thu phấn hoa ngọt'], bonusCoins: 12, rarityLabel: 'Thường', mapX: 78, mapY: 78 },
  { id: 'tnsd-11', forestId: 'thac-nuoc-sua-dau', name: 'Lạch Nước Siro Đỏ', emoji: '🍒', zoneLabel: 'Bờ Nam', description: 'Nhánh suối nhỏ hòa lẫn nước ép anh đào đỏ thẫm.', activities: ['Hái cherry ven lạch', 'Đóng chai siro đỏ', 'Tìm viên ruby ngọt'], bonusCoins: 20, rarityLabel: 'Hiếm', mapX: 38, mapY: 84 },
  { id: 'tnsd-12', forestId: 'thac-nuoc-sua-dau', name: 'Đảo Nhỏ Kem Dâu', emoji: '🏝️', zoneLabel: 'Trái Tim Thác', description: 'Hòn đảo mộng mơ giữa hồ chân thác cất giữ kho báu Sữa Dâu.', activities: ['Bơi qua đảo kem', 'Mở rương Sữa Dâu', 'Nhận phước lành Thác'], bonusCoins: 38, rarityLabel: 'Huyền Thoại', mapX: 64, mapY: 20 },

  // 4. Hồ Ước Nguyện (12 địa điểm nhỏ)
  { id: 'hun-1', forestId: 'ho-uoc-nguyen', name: 'Bến Thả Đèn Hoa Đăng', emoji: '🏮', zoneLabel: 'Bờ Bắc', description: 'Bến gỗ cổ kính nơi hàng trăm chiếc đèn hoa đăng trôi lững lờ.', activities: ['Thắp đèn hoa đăng', 'Viết điều ước giấy', 'Ngắm ánh đèn phản chiếu'], bonusCoins: 15, rarityLabel: 'Hiếm', mapX: 24, mapY: 20 },
  { id: 'hun-2', forestId: 'ho-uoc-nguyen', name: 'Đảo Pha Lê Giữa Hồ', emoji: '🔮', zoneLabel: 'Trung Tâm Hồ', description: 'Hòn đảo nhỏ lung linh được kết từ các trụ pha lê trong suốt.', activities: ['Chạm cầu pha lê', 'Đọc lời tiên tri hồ', 'Nhặt mảnh sao rơi'], bonusCoins: 28, rarityLabel: 'Sử Thi', mapX: 50, mapY: 46 },
  { id: 'hun-3', forestId: 'ho-uoc-nguyen', name: 'Cây Ước Nguyện Ngàn Lụa', emoji: '🎀', zoneLabel: 'Bờ Tây', description: 'Cây cổ thụ treo kín hàng ngàn dải ruy băng cầu chúc bình an.', activities: ['Buộc ruy băng ước', 'Đọc lời chúc cổ xưa', 'Tìm dải lụa vàng'], bonusCoins: 18, rarityLabel: 'Hiếm', mapX: 16, mapY: 48 },
  { id: 'hun-4', forestId: 'ho-uoc-nguyen', name: 'Cầu Ánh Trăng Bạc', emoji: '🌙', zoneLabel: 'Cầu Đông', description: 'Cây cầu cong vút phản chiếu vầng trăng tròn vành vạnh trên mặt nước.', activities: ['Dạo bước dưới trăng', 'Hứng ánh trăng bạc', 'Tìm ngọc trai trăng'], bonusCoins: 22, rarityLabel: 'Sử Thi', mapX: 74, mapY: 36 },
  { id: 'hun-5', forestId: 'ho-uoc-nguyen', name: 'Ghềnh Sao Băng Rơi', emoji: '🌠', zoneLabel: 'Đông Bắc', description: 'Nơi những mảnh sao băng nhỏ thường rơi xuống ven bờ hồ.', activities: ['Đếm sao băng đêm', 'Nhặt thiên thạch sao', 'Rèn bùa may mắn'], bonusCoins: 26, rarityLabel: 'Sử Thi', mapX: 80, mapY: 18 },
  { id: 'hun-6', forestId: 'ho-uoc-nguyen', name: 'Vườn Sen Ngọc Bích', emoji: '🪷', zoneLabel: 'Góc Tây Nam', description: 'Đầm sen phát ánh sáng xanh lục dịu mắt trên mặt hồ tĩnh lặng.', activities: ['Hứng giọt sương lá sen', 'Chụp ảnh hoa sen ngọc', 'Tìm hạt sen vàng'], bonusCoins: 14, rarityLabel: 'Thường', mapX: 20, mapY: 76 },
  { id: 'hun-7', forestId: 'ho-uoc-nguyen', name: 'Tháp Chuông Gió Nhỏ', emoji: '🎐', zoneLabel: 'Đồi Gió', description: 'Ngọn tháp gỗ treo hàng trăm chiếc chuông thủy tinh ngân vang.', activities: ['Rung chuông gió ước', 'Lắng nghe khúc nhạc gió', 'Tìm chuông pha lê'], bonusCoins: 16, rarityLabel: 'Hiếm', mapX: 38, mapY: 32 },
  { id: 'hun-8', forestId: 'ho-uoc-nguyen', name: 'Bãi Cát Bụi Sao', emoji: '✨', zoneLabel: 'Bờ Nam', description: 'Bờ cát trắng mịn lấp lánh như được rắc bột kim tuyến ngân hà.', activities: ['Đãi cát tìm bụi sao', 'Vẽ điều ước lên cát', 'Nhặt vỏ ốc ánh trăng'], bonusCoins: 12, rarityLabel: 'Thường', mapX: 46, mapY: 82 },
  { id: 'hun-9', forestId: 'ho-uoc-nguyen', name: 'Động Thủy Tinh Tĩnh Lặng', emoji: '💎', zoneLabel: 'Vách Tây', description: 'Hang nước yên bình vang vọng tiếng nhỏ giọt thanh thản tâm hồn.', activities: ['Thiền bên mặt nước', 'Nhặt giọt thủy tinh', 'Mở rương tĩnh lặng'], bonusCoins: 24, rarityLabel: 'Sử Thi', mapX: 66, mapY: 66 },
  { id: 'hun-10', forestId: 'ho-uoc-nguyen', name: 'Đồi Ngắm Ngân Hà', emoji: '🔭', zoneLabel: 'Đông Nam', description: 'Đỉnh đồi thoáng đãng nhìn thẳng lên dải ngân hà vắt ngang trời.', activities: ['Ngắm chòm sao Cupcake', 'Ghi nhật ký tinh tú', 'Săn bụi ngân hà'], bonusCoins: 20, rarityLabel: 'Hiếm', mapX: 84, mapY: 74 },
  { id: 'hun-11', forestId: 'ho-uoc-nguyen', name: 'Bến Đò Giấc Mơ', emoji: '🛶', zoneLabel: 'Cổng Nam', description: 'Chiếc đò gỗ phát sáng tự trôi đưa du khách vòng quanh hồ.', activities: ['Ngồi đò ngắm cảnh', 'Thả xu sao xuống hồ', 'Trò chuyện cùng người lái đò'], bonusCoins: 14, rarityLabel: 'Thường', mapX: 68, mapY: 84 },
  { id: 'hun-12', forestId: 'ho-uoc-nguyen', name: 'Đài Phun Nước Hạnh Phúc', emoji: '⛲', zoneLabel: 'Thánh Địa Hồ', description: 'Đài phun nước huyền thoại ban tặng Dream hiếm cho mọi điều ước chân thành.', activities: ['Ném viên sao Dream', 'Nhận phước lành hồ', 'Mở hòm Ước Nguyện'], bonusCoins: 40, rarityLabel: 'Huyền Thoại', mapX: 54, mapY: 16 },
];

export const DEFAULT_SPIRITS: SpiritPet[] = [
  {
    id: 'spirit-starter-2',
    name: 'Mochi Sao',
    species: 'Mèo Mây Ánh Trăng',
    element: 'Tinh Tú',
    emoji: '🐱',
    level: 2,
    exp: 20,
    hunger: 78,
    mood: 88,
    affection: 65,
    skills: ['Gừ Gừ Chữa Lành'],
    accessories: [],
    evolutionStage: 1,
    favorite: true,
    adoptedAt: Date.now() - 86400000,
    color: '#e6dcfa',
  },
];

export const DEFAULT_MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'track-1',
    title: 'Hộp Nhạc Tiệm Bánh Giấc Mơ',
    artist: 'Dream Bakery Music Box',
    zone: 'Trang Chủ',
    playlist: 'Nhạc Nền Tiệm Bánh',
    genre: 'Other Music',
    melodyPreset: 'musicbox',
    isFavorite: true,
    addedByAdmin: true,
    isPreset: true,
  },
  {
    id: 'track-2',
    title: 'Trà Chiều Sữa Dâu Pastel',
    artist: 'Sweet Bloom Lo-fi',
    zone: 'Góc Cửa Tiệm',
    playlist: 'Nhạc Nền Tiệm Bánh',
    genre: 'Other Music',
    melodyPreset: 'cafe',
    isFavorite: false,
    addedByAdmin: true,
    isPreset: true,
  },
  {
    id: 'track-3',
    title: 'Ánh Sao Rừng Nấm Thần Tiên',
    artist: 'Starlight Chimes',
    zone: 'Khu Rừng Kỳ Ảo',
    playlist: 'Playlist Sự Kiện',
    genre: 'Other Music',
    melodyPreset: 'starlight',
    isFavorite: false,
    addedByAdmin: true,
    isPreset: true,
  },
  {
    id: 'track-4',
    title: 'Lời Ru Của Linh Thú Nhỏ',
    artist: 'Cloudcream Lullaby',
    zone: 'Công Viên Linh Thú',
    playlist: 'Thư Giãn Đêm Muộn',
    genre: 'Other Music',
    melodyPreset: 'lullaby',
    isFavorite: false,
    addedByAdmin: true,
    isPreset: true,
  },
];

export const DEFAULT_MOVIES: CinemaMovie[] = [
  {
    id: 'mov-1',
    title: 'Bí Mật Lò Nướng Sao Băng',
    genre: 'Cổ Tích · Fantasy',
    duration: '03:20',
    description: 'Phim ngắn mở màn lễ hội bánh ngọt thường niên của Vương Quốc Kem Mây.',
    rewardCoins: 420,
    ticketName: 'Vé Vàng Sao Băng',
    emoji: '🌠',
  },
  {
    id: 'mov-2',
    title: 'Hành Trình Của Bé Linh Thú Dâu Tây',
    genre: 'Healing · Phiêu Lưu',
    duration: '04:15',
    description: 'Chuyến phiêu lưu qua Khu Rừng Kẹo Dẻo và Thác Nước Sữa Dâu.',
    rewardCoins: 460,
    ticketName: 'Vé Hồng Dâu Tây',
    emoji: '🍓',
  },
];

export const DEFAULT_DAILY_QUESTS: DailyQuest[] = [
  { id: 'dq-1', title: 'Sưu tầm thẻ tại Love Dream Outfit Card System', locationId: 'aikatsu-world', target: 1, progress: 0, rewardCoins: 420, rewardCandyCount: 165, rewardExp: 30, claimed: false },
  { id: 'dq-2', title: 'Khám phá Khu Rừng Kỳ Ảo 2 lần', locationId: 'rung-nam-than-tien', target: 2, progress: 0, rewardCoins: 480, rewardCandyCount: 185, rewardExp: 40, claimed: false },
  { id: 'dq-3', title: 'Trả lời đúng 1 câu tại Góc Đố Vui', locationId: 'goc-do-vui', target: 1, progress: 0, rewardCoins: 390, rewardCandyCount: 160, rewardExp: 35, claimed: false },
  { id: 'dq-4', title: 'Chăm sóc hoặc huấn luyện Linh Thú', locationId: 'hoc-vien-linh-thu', target: 1, progress: 0, rewardCoins: 455, rewardCandyCount: 180, rewardExp: 45, claimed: false },
  { id: 'dq-5', title: 'Thu hoạch tại Trang Trại hoặc Câu Cá', locationId: 'ho-cau-ca', target: 1, progress: 0, rewardCoins: 435, rewardCandyCount: 175, rewardExp: 35, claimed: false },
];

export const DAILY_QUEST_DATABASE: DailyQuest[] = [
  // Bách Khoa Pokemon
  { id: 'db-pokedex-1', title: 'Tra cứu dữ liệu Pokemon tại Bách Khoa Pokemon', locationId: 'bach-khoa-pokemon', target: 1, progress: 0, rewardCoins: 460, rewardCandyCount: 185, rewardExp: 40, claimed: false },
  { id: 'db-pokedex-2', title: 'Săn tìm & sưu tầm 1 loài mới ở Bách Khoa Pokemon', locationId: 'bach-khoa-pokemon', target: 1, progress: 0, rewardCoins: 485, rewardCandyCount: 192, rewardExp: 44, claimed: false },
  { id: 'db-pokedex-3', title: 'Khám phá hồ sơ hệ nguyên tố tại Bách Khoa Pokemon', locationId: 'bach-khoa-pokemon', target: 2, progress: 0, rewardCoins: 495, rewardCandyCount: 196, rewardExp: 46, claimed: false },

  // Rừng Nấm Thần Tiên
  { id: 'db-rung-nam-1', title: 'Hái nấm phát sáng tại Rừng Nấm Thần Tiên 1 lần', locationId: 'rung-nam-than-tien', target: 1, progress: 0, rewardCoins: 425, rewardCandyCount: 172, rewardExp: 36, claimed: false },
  { id: 'db-rung-nam-2', title: 'Tìm bào tử ánh trăng ở Rừng Nấm Thần Tiên 2 lần', locationId: 'rung-nam-than-tien', target: 2, progress: 0, rewardCoins: 495, rewardCandyCount: 195, rewardExp: 42, claimed: false },
  { id: 'db-rung-nam-3', title: 'Dạo bước qua tán nấm cổ tích tại Rừng Nấm Thần Tiên', locationId: 'rung-nam-than-tien', target: 1, progress: 0, rewardCoins: 440, rewardCandyCount: 178, rewardExp: 38, claimed: false },

  // Khu Rừng Kẹo Dẻo
  { id: 'db-rung-keo-1', title: 'Thám hiểm Khu Rừng Kẹo Dẻo 1 lần', locationId: 'khu-rung-keo-deo', target: 1, progress: 0, rewardCoins: 415, rewardCandyCount: 165, rewardExp: 35, claimed: false },
  { id: 'db-rung-keo-2', title: 'Thu thập kẹo dẻo ngũ sắc ở Khu Rừng Kẹo Dẻo 2 lần', locationId: 'khu-rung-keo-deo', target: 2, progress: 0, rewardCoins: 475, rewardCandyCount: 190, rewardExp: 42, claimed: false },
  { id: 'db-rung-keo-3', title: 'Tìm mật trái cây ngọt tại Khu Rừng Kẹo Dẻo', locationId: 'khu-rung-keo-deo', target: 1, progress: 0, rewardCoins: 430, rewardCandyCount: 174, rewardExp: 36, claimed: false },

  // Thác Nước Sữa Dâu
  { id: 'db-thac-sua-dau-1', title: 'Ghé thăm Thác Nước Sữa Dâu 1 lần', locationId: 'thac-nuoc-sua-dau', target: 1, progress: 0, rewardCoins: 420, rewardCandyCount: 170, rewardExp: 35, claimed: false },
  { id: 'db-thac-sua-dau-2', title: 'Hứng giọt kem dâu mát lành tại Thác Nước Sữa Dâu', locationId: 'thac-nuoc-sua-dau', target: 1, progress: 0, rewardCoins: 445, rewardCandyCount: 180, rewardExp: 38, claimed: false },
  { id: 'db-thac-sua-dau-3', title: 'Ngắm cầu vồng hồng ở Thác Nước Sữa Dâu 2 lần', locationId: 'thac-nuoc-sua-dau', target: 2, progress: 0, rewardCoins: 480, rewardCandyCount: 192, rewardExp: 42, claimed: false },

  // Hồ Ước Nguyện
  { id: 'db-ho-uoc-nguyen-1', title: 'Thả điều ước lấp lánh tại Hồ Ước Nguyện', locationId: 'ho-uoc-nguyen', target: 1, progress: 0, rewardCoins: 465, rewardCandyCount: 190, rewardExp: 40, claimed: false },
  { id: 'db-ho-uoc-nguyen-2', title: 'Tìm mảnh sao rơi dưới đáy Hồ Ước Nguyện', locationId: 'ho-uoc-nguyen', target: 1, progress: 0, rewardCoins: 475, rewardCandyCount: 192, rewardExp: 42, claimed: false },
  { id: 'db-ho-uoc-nguyen-3', title: 'Cầu nguyện bình yên 2 lần tại Hồ Ước Nguyện', locationId: 'ho-uoc-nguyen', target: 2, progress: 0, rewardCoins: 495, rewardCandyCount: 198, rewardExp: 45, claimed: false },

  // Vườn Thú Cưng
  { id: 'db-vuon-thu-cung-1', title: 'Chơi đùa cùng các bé tại Vườn Thú Cưng', locationId: 'vuon-thu-cung', target: 1, progress: 0, rewardCoins: 390, rewardCandyCount: 160, rewardExp: 35, claimed: false },
  { id: 'db-vuon-thu-cung-2', title: 'Cho thú cưng ăn bánh thưởng ở Vườn Thú Cưng', locationId: 'vuon-thu-cung', target: 1, progress: 0, rewardCoins: 425, rewardCandyCount: 172, rewardExp: 36, claimed: false },
  { id: 'db-vuon-thu-cung-3', title: 'Vuốt ve & chải lông các bé 2 lần tại Vườn Thú Cưng', locationId: 'vuon-thu-cung', target: 2, progress: 0, rewardCoins: 460, rewardCandyCount: 185, rewardExp: 40, claimed: false },

  // Sân Chơi Thú Cưng
  { id: 'db-san-choi-thu-cung-1', title: 'Tham gia trò chơi vận động ở Sân Chơi Thú Cưng', locationId: 'san-choi-thu-cung', target: 1, progress: 0, rewardCoins: 405, rewardCandyCount: 165, rewardExp: 35, claimed: false },
  { id: 'db-san-choi-thu-cung-2', title: 'Ném bóng bắt thưởng tại Sân Chơi Thú Cưng', locationId: 'san-choi-thu-cung', target: 1, progress: 0, rewardCoins: 430, rewardCandyCount: 175, rewardExp: 38, claimed: false },
  { id: 'db-san-choi-thu-cung-3', title: 'Thi chạy vượt rào mini ở Sân Chơi Thú Cưng 2 lần', locationId: 'san-choi-thu-cung', target: 2, progress: 0, rewardCoins: 470, rewardCandyCount: 188, rewardExp: 42, claimed: false },

  // Học Viện Linh Thú
  { id: 'db-hoc-vien-linh-thu-1', title: 'Huấn luyện kỹ năng tại Học Viện Linh Thú', locationId: 'hoc-vien-linh-thu', target: 1, progress: 0, rewardCoins: 445, rewardCandyCount: 180, rewardExp: 45, claimed: false },
  { id: 'db-hoc-vien-linh-thu-2', title: 'Luyện phép ánh sao cùng Linh Thú ở Học Viện Linh Thú', locationId: 'hoc-vien-linh-thu', target: 1, progress: 0, rewardCoins: 465, rewardCandyCount: 186, rewardExp: 45, claimed: false },
  { id: 'db-hoc-vien-linh-thu-3', title: 'Hoàn thành 2 tiết thực hành tại Học Viện Linh Thú', locationId: 'hoc-vien-linh-thu', target: 2, progress: 0, rewardCoins: 495, rewardCandyCount: 196, rewardExp: 48, claimed: false },

  // Vương Quốc Linh Thú
  { id: 'db-vuong-quoc-linh-thu-1', title: 'Tuần tra Vương Quốc Linh Thú 1 lần', locationId: 'vuong-quoc-linh-thu', target: 1, progress: 0, rewardCoins: 455, rewardCandyCount: 185, rewardExp: 40, claimed: false },
  { id: 'db-vuong-quoc-linh-thu-2', title: 'Ghé quảng trường hoàng gia ở Vương Quốc Linh Thú', locationId: 'vuong-quoc-linh-thu', target: 1, progress: 0, rewardCoins: 470, rewardCandyCount: 188, rewardExp: 42, claimed: false },
  { id: 'db-vuong-quoc-linh-thu-3', title: 'Tham quan vườn pha lê hoàng gia tại Vương Quốc Linh Thú', locationId: 'vuong-quoc-linh-thu', target: 2, progress: 0, rewardCoins: 495, rewardCandyCount: 195, rewardExp: 46, claimed: false },

  // Công Viên Linh Thú
  { id: 'db-cong-vien-linh-thu-1', title: 'Dạo chơi ở Công Viên Linh Thú 1 lần', locationId: 'cong-vien-linh-thu', target: 1, progress: 0, rewardCoins: 410, rewardCandyCount: 170, rewardExp: 35, claimed: false },
  { id: 'db-cong-vien-linh-thu-2', title: 'Picnic bánh ngọt dưới bóng cây tại Công Viên Linh Thú', locationId: 'cong-vien-linh-thu', target: 1, progress: 0, rewardCoins: 435, rewardCandyCount: 176, rewardExp: 38, claimed: false },
  { id: 'db-cong-vien-linh-thu-3', title: 'Chơi đu quay hoa anh đào ở Công Viên Linh Thú 2 lần', locationId: 'cong-vien-linh-thu', target: 2, progress: 0, rewardCoins: 475, rewardCandyCount: 190, rewardExp: 42, claimed: false },

  // Thị Trấn Thú Nhồi Bông
  { id: 'db-thi-tran-gau-bong-1', title: 'Ghé thăm Thị Trấn Thú Nhồi Bông 1 lần', locationId: 'thi-tran-thu-nhoi-bong', target: 1, progress: 0, rewardCoins: 400, rewardCandyCount: 165, rewardExp: 35, claimed: false },
  { id: 'db-thi-tran-gau-bong-2', title: 'Gắp gấu bông may mắn tại Thị Trấn Thú Nhồi Bông', locationId: 'thi-tran-thu-nhoi-bong', target: 1, progress: 0, rewardCoins: 440, rewardCandyCount: 178, rewardExp: 38, claimed: false },
  { id: 'db-thi-tran-gau-bong-3', title: 'Khâu nơ hồng cho thú bông ở Thị Trấn Thú Nhồi Bông', locationId: 'thi-tran-thu-nhoi-bong', target: 1, progress: 0, rewardCoins: 455, rewardCandyCount: 184, rewardExp: 40, claimed: false },

  // Phố Ẩm Thực
  { id: 'db-pho-am-thuc-1', title: 'Ghé thưởng thức đặc sản tại Phố Ẩm Thực 1 lần', locationId: 'pho-am-thuc', target: 1, progress: 0, rewardCoins: 450, rewardCandyCount: 182, rewardExp: 40, claimed: false },
  { id: 'db-pho-am-thuc-2', title: 'Check-in & đặt món tại 2 tiệm ở Phố Ẩm Thực', locationId: 'pho-am-thuc', target: 2, progress: 0, rewardCoins: 490, rewardCandyCount: 195, rewardExp: 45, claimed: false },
  { id: 'db-pho-am-thuc-3', title: 'Khám phá thực đơn tinh hoa tại Phố Ẩm Thực', locationId: 'pho-am-thuc', target: 1, progress: 0, rewardCoins: 465, rewardCandyCount: 188, rewardExp: 42, claimed: false },

  // Tiệm Đồ Gốm Starlight
  { id: 'db-tiem-gom-1', title: 'Nặn gốm thủ công ở Tiệm Đồ Gốm Starlight', locationId: 'tiem-do-gom-starlight', target: 1, progress: 0, rewardCoins: 440, rewardCandyCount: 180, rewardExp: 40, claimed: false },
  { id: 'db-tiem-gom-2', title: 'Vẽ men ánh sao lên cốc sứ tại Tiệm Đồ Gốm Starlight', locationId: 'tiem-do-gom-starlight', target: 1, progress: 0, rewardCoins: 460, rewardCandyCount: 185, rewardExp: 42, claimed: false },
  { id: 'db-tiem-gom-3', title: 'Nung 2 tác phẩm gốm nghệ thuật tại Tiệm Đồ Gốm Starlight', locationId: 'tiem-do-gom-starlight', target: 2, progress: 0, rewardCoins: 490, rewardCandyCount: 194, rewardExp: 45, claimed: false },

  // Tiệm Kẹo Ngọt
  { id: 'db-tiem-keo-1', title: 'Chế biến kẹo ở Tiệm Kẹo Ngọt 1 lần', locationId: 'tiem-keo-ngot', target: 1, progress: 0, rewardCoins: 385, rewardCandyCount: 155, rewardExp: 30, claimed: false },
  { id: 'db-tiem-keo-2', title: 'Kéo kẹo đường cầu vồng tại Tiệm Kẹo Ngọt', locationId: 'tiem-keo-ngot', target: 1, progress: 0, rewardCoins: 425, rewardCandyCount: 172, rewardExp: 36, claimed: false },
  { id: 'db-tiem-keo-3', title: 'Đóng gói hộp kẹo konpeito 2 lần tại Tiệm Kẹo Ngọt', locationId: 'tiem-keo-ngot', target: 2, progress: 0, rewardCoins: 470, rewardCandyCount: 190, rewardExp: 42, claimed: false },

  // Tiệm Bánh Hạnh Phúc
  { id: 'db-tiem-banh-1', title: 'Nướng bánh thơm tại Tiệm Bánh Hạnh Phúc', locationId: 'tiem-banh-hanh-phuc', target: 1, progress: 0, rewardCoins: 430, rewardCandyCount: 175, rewardExp: 35, claimed: false },
  { id: 'db-tiem-banh-2', title: 'Trang trí bánh kem dâu ở Tiệm Bánh Hạnh Phúc', locationId: 'tiem-banh-hanh-phuc', target: 1, progress: 0, rewardCoins: 450, rewardCandyCount: 182, rewardExp: 38, claimed: false },
  { id: 'db-tiem-banh-3', title: 'Ra lò 2 mẻ bánh bông lan tại Tiệm Bánh Hạnh Phúc', locationId: 'tiem-banh-hanh-phuc', target: 2, progress: 0, rewardCoins: 485, rewardCandyCount: 194, rewardExp: 44, claimed: false },

  // Tiệm Trà Sữa Ánh Trăng
  { id: 'db-tra-sua-1', title: 'Pha trà sữa tại Tiệm Trà Sữa Ánh Trăng', locationId: 'tiem-tra-sua-anh-trang', target: 1, progress: 0, rewardCoins: 425, rewardCandyCount: 170, rewardExp: 35, claimed: false },
  { id: 'db-tra-sua-2', title: 'Sáng tạo 1 ly trà sữa trân châu ở Tiệm Trà Sữa Ánh Trăng', locationId: 'tiem-tra-sua-anh-trang', target: 1, progress: 0, rewardCoins: 455, rewardCandyCount: 182, rewardExp: 40, claimed: false },
  { id: 'db-tra-sua-3', title: 'Lắc 2 ly trà sữa kem cheese tại Tiệm Trà Sữa Ánh Trăng', locationId: 'tiem-tra-sua-anh-trang', target: 2, progress: 0, rewardCoins: 485, rewardCandyCount: 192, rewardExp: 44, claimed: false },

  // Tiệm Kem Thỏ Ngọc
  { id: 'db-tiem-kem-1', title: 'Làm kem mát lạnh tại Tiệm Kem Thỏ Ngọc', locationId: 'tiem-kem-tho-ngoc', target: 1, progress: 0, rewardCoins: 415, rewardCandyCount: 168, rewardExp: 35, claimed: false },
  { id: 'db-tiem-kem-2', title: 'Múc kem viên matcha & dâu ở Tiệm Kem Thỏ Ngọc', locationId: 'tiem-kem-tho-ngoc', target: 1, progress: 0, rewardCoins: 440, rewardCandyCount: 178, rewardExp: 38, claimed: false },
  { id: 'db-tiem-kem-3', title: 'Hoàn thiện 2 ly kem sundae tại Tiệm Kem Thỏ Ngọc', locationId: 'tiem-kem-tho-ngoc', target: 2, progress: 0, rewardCoins: 480, rewardCandyCount: 192, rewardExp: 42, claimed: false },

  // Tiệm Cafe Thú Cưng Hồ Điệp
  { id: 'db-cafe-ho-diep-1', title: 'Phục vụ khách ở Tiệm Cafe Thú Cưng Hồ Điệp', locationId: 'tiem-cafe-thu-cung-ho-diep', target: 1, progress: 0, rewardCoins: 450, rewardCandyCount: 185, rewardExp: 40, claimed: false },
  { id: 'db-cafe-ho-diep-2', title: 'Vẽ latte art hình bướm tại Tiệm Cafe Thú Cưng Hồ Điệp', locationId: 'tiem-cafe-thu-cung-ho-diep', target: 1, progress: 0, rewardCoins: 465, rewardCandyCount: 188, rewardExp: 42, claimed: false },
  { id: 'db-cafe-ho-diep-3', title: 'Chào đón 2 lượt khách quý ở Tiệm Cafe Thú Cưng Hồ Điệp', locationId: 'tiem-cafe-thu-cung-ho-diep', target: 2, progress: 0, rewardCoins: 495, rewardCandyCount: 196, rewardExp: 45, claimed: false },

  // Sòng Bạc May Mắn
  { id: 'db-song-bac-1', title: 'Thử vận may 1 lượt tại Sòng Bạc May Mắn', locationId: 'song-bac', target: 1, progress: 0, rewardCoins: 470, rewardCandyCount: 190, rewardExp: 35, claimed: false },
  { id: 'db-song-bac-2', title: 'Quay vòng quay lộc vàng ở Sòng Bạc May Mắn', locationId: 'song-bac', target: 1, progress: 0, rewardCoins: 480, rewardCandyCount: 192, rewardExp: 38, claimed: false },
  { id: 'db-song-bac-3', title: 'Chinh phục 2 ván cược vui tại Sòng Bạc May Mắn', locationId: 'song-bac', target: 2, progress: 0, rewardCoins: 495, rewardCandyCount: 198, rewardExp: 42, claimed: false },

  // Sạp Bói Tarot
  { id: 'db-sap-tarot-1', title: 'Rút 1 lá bài tại Sạp Bói Tarot', locationId: 'sap-boi-tarot', target: 1, progress: 0, rewardCoins: 395, rewardCandyCount: 160, rewardExp: 35, claimed: false },
  { id: 'db-sap-tarot-2', title: 'Xem thông điệp vũ trụ hôm nay ở Sạp Bói Tarot', locationId: 'sap-boi-tarot', target: 1, progress: 0, rewardCoins: 430, rewardCandyCount: 175, rewardExp: 38, claimed: false },
  { id: 'db-sap-tarot-3', title: 'Lắng nghe lời tiên tri ngọt ngào tại Sạp Bói Tarot', locationId: 'sap-boi-tarot', target: 1, progress: 0, rewardCoins: 450, rewardCandyCount: 184, rewardExp: 40, claimed: false },

  // Góc Kinh Dị / Trinh Thám
  { id: 'db-trinh-tham-1', title: 'Phá 1 vụ án ở Góc Kinh Dị / Trinh Thám', locationId: 'goc-kinh-di-trinh-tham', target: 1, progress: 0, rewardCoins: 500, rewardCandyCount: 200, rewardExp: 50, claimed: false },
  { id: 'db-trinh-tham-2', title: 'Truy tìm manh mối bí ẩn tại Góc Kinh Dị / Trinh Thám', locationId: 'goc-kinh-di-trinh-tham', target: 1, progress: 0, rewardCoins: 485, rewardCandyCount: 195, rewardExp: 46, claimed: false },
  { id: 'db-trinh-tham-3', title: 'Giải mã hồ sơ mật tại Góc Kinh Dị / Trinh Thám', locationId: 'goc-kinh-di-trinh-tham', target: 1, progress: 0, rewardCoins: 495, rewardCandyCount: 198, rewardExp: 48, claimed: false },

  // Góc Đố Vui
  { id: 'db-do-vui-1', title: 'Trả lời đúng 1 câu tại Góc Đố Vui', locationId: 'goc-do-vui', target: 1, progress: 0, rewardCoins: 365, rewardCandyCount: 155, rewardExp: 35, claimed: false },
  { id: 'db-do-vui-2', title: 'Thử tài trí tuệ 2 câu hỏi ở Góc Đố Vui', locationId: 'goc-do-vui', target: 2, progress: 0, rewardCoins: 455, rewardCandyCount: 184, rewardExp: 42, claimed: false },
  { id: 'db-do-vui-3', title: 'Chinh phục câu đố nhanh tại Góc Đố Vui', locationId: 'goc-do-vui', target: 1, progress: 0, rewardCoins: 410, rewardCandyCount: 168, rewardExp: 36, claimed: false },

  // Trang Trại
  { id: 'db-trang-trai-1', title: 'Chăm cây hoặc thu hoạch tại Trang Trại', locationId: 'trang-trai', target: 1, progress: 0, rewardCoins: 430, rewardCandyCount: 175, rewardExp: 35, claimed: false },
  { id: 'db-trang-trai-2', title: 'Gieo hạt giống mới & tưới nước ở Trang Trại', locationId: 'trang-trai', target: 1, progress: 0, rewardCoins: 445, rewardCandyCount: 180, rewardExp: 38, claimed: false },
  { id: 'db-trang-trai-3', title: 'Thu hoạch nông sản tươi ngon 2 lần tại Trang Trại', locationId: 'trang-trai', target: 2, progress: 0, rewardCoins: 485, rewardCandyCount: 194, rewardExp: 44, claimed: false },

  // Hồ Câu Cá
  { id: 'db-ho-cau-ca-1', title: 'Thả cần câu cá 1 lần tại Hồ Câu Cá', locationId: 'ho-cau-ca', target: 1, progress: 0, rewardCoins: 435, rewardCandyCount: 178, rewardExp: 35, claimed: false },
  { id: 'db-ho-cau-ca-2', title: 'Săn cá ánh trăng lấp lánh ở Hồ Câu Cá', locationId: 'ho-cau-ca', target: 1, progress: 0, rewardCoins: 460, rewardCandyCount: 186, rewardExp: 40, claimed: false },
  { id: 'db-ho-cau-ca-3', title: 'Giật cần câu thành công 2 lần tại Hồ Câu Cá', locationId: 'ho-cau-ca', target: 2, progress: 0, rewardCoins: 490, rewardCandyCount: 195, rewardExp: 44, claimed: false },

  // Rạp Chiếu Phim
  { id: 'db-rap-chieu-phim-1', title: 'Thưởng thức 1 bộ phim tại Rạp Chiếu Phim', locationId: 'rap-chieu-phim', target: 1, progress: 0, rewardCoins: 465, rewardCandyCount: 188, rewardExp: 40, claimed: false },
  { id: 'db-rap-chieu-phim-2', title: 'Mua bắp caramel & xem suất chiếu ở Rạp Chiếu Phim', locationId: 'rap-chieu-phim', target: 1, progress: 0, rewardCoins: 475, rewardCandyCount: 190, rewardExp: 42, claimed: false },
  { id: 'db-rap-chieu-phim-3', title: 'Đặt vé ghế VIP thưởng phim tại Rạp Chiếu Phim', locationId: 'rap-chieu-phim', target: 1, progress: 0, rewardCoins: 490, rewardCandyCount: 195, rewardExp: 44, claimed: false },
];

export const DEFAULT_PROMPTS: PromptItem[] = [
  {
    id: 'prompt-imp-1',
    title: 'Quy tắc nhập vai cốt lõi (System Persona)',
    category: 'important',
    folderName: 'Prompt Lệnh Quan Trọng',
    content: 'Tuân thủ tuyệt đối tính cách, bối cảnh và mối quan hệ của nhân vật. Xưng hô tự nhiên, giàu cảm xúc, không tự ý điều khiển hành động của người chơi.',
    description: 'Quy tắc chuẩn khi giao tiếp với chatbot nhân vật.',
    orderIndex: 1,
    createdAt: 1,
    updatedAt: Date.now(),
  },
  {
    id: 'prompt-imp-2',
    title: 'Mẫu định dạng mở đầu (Opening Scene Format)',
    category: 'important',
    folderName: 'Prompt Lệnh Quan Trọng',
    content: 'Bắt đầu bằng khung cảnh giàu cảm giác (ánh sáng, âm thanh, mùi hương), khắc họa ngoại hình và thần thái, kết thúc bằng một cú hích gợi mở tương tác.',
    description: 'Dùng cho AI biên kịch opening scene.',
    orderIndex: 2,
    createdAt: 2,
    updatedAt: Date.now(),
  },
  {
    id: 'ent-prompt-1',
    title: 'Sự kiện ngẫu nhiên: Tiệm bánh mất điện',
    category: 'entertainment',
    folderName: 'Prompt Lệnh Giải Trí',
    content: '*Đêm hội đèn lồng bỗng chốc mất điện toàn khu phố. Ánh nến lung linh hắt bóng lên tường tiệm bánh, tạo nên bầu không khí ấm áp và thân mật.*',
    description: 'Tình huống lãng mạn, cozy.',
    orderIndex: 1,
    createdAt: 1,
    updatedAt: Date.now(),
  },
  {
    id: 'ent-prompt-2',
    title: 'Linh thú rộn ràng pha trà sữa',
    category: 'entertainment',
    folderName: 'Prompt Lệnh Giải Trí',
    content: '*Các bé linh thú trong tiệm hiếu kỳ kéo nhau vào quầy pha chế, vô tình làm đổ bình trân châu đường đen khiến cả căn phòng ngập tràn hương vị ngọt ngào.*',
    description: 'Sự cố dễ thương từ linh thú.',
    orderIndex: 2,
    createdAt: 2,
    updatedAt: Date.now(),
  },
];

export const DEFAULT_CUSTOM_IMAGES: CustomCharImage[] = [];

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMidnightCountdownLabel(nowMs = Date.now()): string {
  const now = new Date(nowMs);
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((nextMidnight.getTime() - nowMs) / 1000));
  const hh = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const ss = String(diffSec % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const DREAM_QUEST_TIERS: KonpeitoTier[] = [
  'F',
  'F+',
  'E',
  'E+',
  'D',
  'D+',
  'C',
  'C+',
  'B',
  'B+',
  'A',
  'A+',
  'S',
  'S+',
  'SS',
  'SS+',
  'SSS',
  'UR',
];

export interface DreamDropRollResult {
  drops: Partial<Record<KonpeitoTier, number>>;
  totalCount: number;
  label: string;
}

export function sumDreamDrops(drops?: Partial<Record<KonpeitoTier, number>> | null): number {
  if (!drops) return 0;
  return DREAM_QUEST_TIERS.reduce((sum, t) => sum + Math.max(0, Number(drops[t]) || 0), 0);
}

export function rollRandomDreamRewards(
  totalAmount = 350 + Math.floor(Math.random() * 151)
): DreamDropRollResult {
  const safeTotal = Math.max(350, Math.min(500, Math.round(totalAmount)));
  const weights: Array<{ tier: KonpeitoTier; weight: number }> = [
    { tier: 'F', weight: 14 },
    { tier: 'F+', weight: 12 },
    { tier: 'E', weight: 11 },
    { tier: 'E+', weight: 10 },
    { tier: 'D', weight: 9 },
    { tier: 'D+', weight: 8 },
    { tier: 'C', weight: 8 },
    { tier: 'C+', weight: 7 },
    { tier: 'B', weight: 6 },
    { tier: 'B+', weight: 5 },
    { tier: 'A', weight: 12 },
    { tier: 'A+', weight: 4 },
    { tier: 'S', weight: 6 },
    { tier: 'S+', weight: 4 },
    { tier: 'SS', weight: 2.5 },
    { tier: 'SS+', weight: 1.5 },
    { tier: 'SSS', weight: 1 },
    { tier: 'UR', weight: 0.7 },
  ];
  const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0);
  const drops: Partial<Record<KonpeitoTier, number>> = {};

  if (safeTotal <= 80) {
    for (let i = 0; i < safeTotal; i += 1) {
      let cursor = Math.random() * totalWeight;
      let picked: KonpeitoTier = 'F';
      for (const entry of weights) {
        cursor -= entry.weight;
        if (cursor <= 0) {
          picked = entry.tier;
          break;
        }
      }
      drops[picked] = (drops[picked] || 0) + 1;
    }
  } else {
    const jittered = weights.map((entry) => ({
      tier: entry.tier,
      w: entry.weight * (0.8 + Math.random() * 0.4),
    }));
    const jTotal = jittered.reduce((s, e) => s + e.w, 0) || 1;
    let assigned = 0;
    for (const entry of jittered) {
      const share = Math.floor((safeTotal * entry.w) / jTotal);
      if (share > 0) {
        drops[entry.tier] = share;
        assigned += share;
      }
    }
    let rem = safeTotal - assigned;
    while (rem > 0) {
      let cursor = Math.random() * totalWeight;
      let picked: KonpeitoTier = 'F';
      for (const entry of weights) {
        cursor -= entry.weight;
        if (cursor <= 0) {
          picked = entry.tier;
          break;
        }
      }
      drops[picked] = (drops[picked] || 0) + 1;
      rem -= 1;
    }
  }

  const parts = DREAM_QUEST_TIERS.filter((t) => (drops[t] || 0) > 0).map(
    (t) => `+${drops[t]} Dream ${t}`
  );

  return {
    drops,
    totalCount: safeTotal,
    label: parts.length <= 4 ? parts.join(' · ') : `${parts.slice(0, 3).join(' · ')} & +${parts.length - 3} rank khác`,
  };
}

export function rollDreamDropsBatch(totalAmount: number): Partial<Record<KonpeitoTier, number>> {
  const safeTotal = Math.max(0, Math.round(totalAmount));
  if (safeTotal === 0) return {};
  const weights: Array<{ tier: KonpeitoTier; weight: number }> = [
    { tier: 'F', weight: 14 },
    { tier: 'F+', weight: 12 },
    { tier: 'E', weight: 11 },
    { tier: 'E+', weight: 10 },
    { tier: 'D', weight: 9 },
    { tier: 'D+', weight: 8 },
    { tier: 'C', weight: 8 },
    { tier: 'C+', weight: 7 },
    { tier: 'B', weight: 6 },
    { tier: 'B+', weight: 5 },
    { tier: 'A', weight: 12 },
    { tier: 'A+', weight: 4 },
    { tier: 'S', weight: 6 },
    { tier: 'S+', weight: 4 },
    { tier: 'SS', weight: 2.5 },
    { tier: 'SS+', weight: 1.5 },
    { tier: 'SSS', weight: 1 },
    { tier: 'UR', weight: 0.7 },
  ];
  const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0);
  const jittered = weights.map((entry) => ({
    tier: entry.tier,
    w: entry.weight * (0.85 + Math.random() * 0.3),
  }));
  const jTotal = jittered.reduce((s, e) => s + e.w, 0) || 1;
  const drops: Partial<Record<KonpeitoTier, number>> = {};
  let assigned = 0;
  for (const entry of jittered) {
    const share = Math.floor((safeTotal * entry.w) / jTotal);
    if (share > 0) {
      drops[entry.tier] = share;
      assigned += share;
    }
  }
  let rem = safeTotal - assigned;
  while (rem > 0) {
    let cursor = Math.random() * totalWeight;
    let picked: KonpeitoTier = 'F';
    for (const entry of weights) {
      cursor -= entry.weight;
      if (cursor <= 0) {
        picked = entry.tier;
        break;
      }
    }
    drops[picked] = (drops[picked] || 0) + 1;
    rem -= 1;
  }
  return drops;
}

export function rollQuestCandyCount(): number {
  return 150 + Math.floor(Math.random() * 51);
}

export function rollQuestStarCount(): number {
  return 150 + Math.floor(Math.random() * 51);
}

// Special Holiday / Surprise Quest boosted reward ranges
export function rollSpecialQuestDreamRewards(): {
  drops: Partial<Record<KonpeitoTier, number>>;
  totalCount: number;
  label: string;
} {
  const safeTotal = 900 + Math.floor(Math.random() * 501); // 900..1,400 Dream
  const drops = rollDreamDropsBatch(safeTotal);
  // Guarantee extra rare high-tier Dream drops for special quests
  const highTiers: KonpeitoTier[] = ['S', 'S+', 'SS', 'SS+', 'SSS', 'UR'];
  const bonusTier = highTiers[Math.floor(Math.random() * highTiers.length)];
  drops[bonusTier] = (drops[bonusTier] || 0) + 12 + Math.floor(Math.random() * 14);
  const actualTotal = sumDreamDrops(drops);
  const parts = DREAM_QUEST_TIERS.filter((t) => (drops[t] || 0) > 0).map(
    (t) => `+${drops[t]} Dream ${t}`
  );
  return {
    drops,
    totalCount: actualTotal,
    label:
      parts.length <= 4
        ? parts.join(' · ')
        : `${parts.slice(0, 3).join(' · ')} & +${parts.length - 3} rank khác`,
  };
}

export function rollSpecialQuestCandyCount(): number {
  return 350 + Math.floor(Math.random() * 201); // 350..550 Candy
}

export function rollSpecialQuestStarCount(): number {
  return 350 + Math.floor(Math.random() * 201); // 350..550 Star
}

export function withRandomizedQuestRewards(
  quest: DailyQuest,
  options?: { isNew?: boolean }
): DailyQuest {
  const isSpecial = quest.questCategory === 'holiday' || quest.questCategory === 'surprise';
  if (isSpecial) {
    const dreamRoll = rollSpecialQuestDreamRewards();
    const candyCount = rollSpecialQuestCandyCount();
    const starCount = rollSpecialQuestStarCount();
    return {
      ...quest,
      rewardCoins: dreamRoll.totalCount,
      rewardDreamDrops: dreamRoll.drops,
      rewardCandyCount: candyCount,
      rewardStarCount: starCount,
      ...(typeof options?.isNew === 'boolean' ? { isNew: options.isNew } : {}),
    };
  }
  const dreamRoll = rollRandomDreamRewards();
  const candyCount = rollQuestCandyCount();
  const starCount = rollQuestStarCount();
  return {
    ...quest,
    rewardCoins: dreamRoll.totalCount,
    rewardDreamDrops: dreamRoll.drops,
    rewardCandyCount: candyCount,
    rewardStarCount: starCount,
    ...(typeof options?.isNew === 'boolean' ? { isNew: options.isNew } : {}),
  };
}

export function normalizeDailyQuestRewards(quest: DailyQuest): DailyQuest {
  const isSpecial = quest.questCategory === 'holiday' || quest.questCategory === 'surprise';
  const minDream = isSpecial ? 900 : 350;
  const maxDream = isSpecial ? 1600 : 500;
  const minSub = isSpecial ? 350 : 150;
  const maxSub = isSpecial ? 550 : 200;

  const validDreamTotal =
    typeof quest.rewardCoins === 'number' &&
    quest.rewardCoins >= minDream &&
    quest.rewardCoins <= maxDream;
  const drops = quest.rewardDreamDrops;
  const dropsTotal = sumDreamDrops(drops);
  const validDreamDrops =
    Boolean(drops) && dropsTotal >= minDream && dropsTotal <= maxDream;
  const validCandy =
    typeof quest.rewardCandyCount === 'number' &&
    quest.rewardCandyCount >= minSub &&
    quest.rewardCandyCount <= maxSub;
  const validStar =
    typeof quest.rewardStarCount === 'number' &&
    quest.rewardStarCount >= minSub &&
    quest.rewardStarCount <= maxSub;

  if (validDreamTotal && validDreamDrops && validCandy && validStar) {
    return quest;
  }

  const dreamRoll =
    validDreamDrops && drops
      ? { drops, totalCount: dropsTotal }
      : isSpecial
        ? rollSpecialQuestDreamRewards()
        : rollRandomDreamRewards(validDreamTotal ? quest.rewardCoins : undefined);

  return {
    ...quest,
    rewardCoins: dreamRoll.totalCount,
    rewardDreamDrops: dreamRoll.drops,
    rewardCandyCount: validCandy
      ? quest.rewardCandyCount
      : isSpecial
        ? rollSpecialQuestCandyCount()
        : rollQuestCandyCount(),
    rewardStarCount: validStar
      ? quest.rewardStarCount
      : isSpecial
        ? rollSpecialQuestStarCount()
        : rollQuestStarCount(),
  };
}

// Anti-repeat memory queue so random quests never cycle the same old missions back-to-back
const RECENT_QUEST_TITLES: string[] = [];
const RECENT_QUEST_LOCATIONS: string[] = [];
const MAX_RECENT_QUEST_TITLES = 45;
const MAX_RECENT_QUEST_LOCATIONS = 10;

function recordPickedQuestHistory(title: string, locationId: string): void {
  RECENT_QUEST_TITLES.push(title);
  if (RECENT_QUEST_TITLES.length > MAX_RECENT_QUEST_TITLES) {
    RECENT_QUEST_TITLES.shift();
  }
  RECENT_QUEST_LOCATIONS.push(locationId);
  if (RECENT_QUEST_LOCATIONS.length > MAX_RECENT_QUEST_LOCATIONS) {
    RECENT_QUEST_LOCATIONS.shift();
  }
}

export function pickRandomDailyQuestFromDb(
  currentQuests: DailyQuest[],
  replacingQuestId?: string
): DailyQuest {
  const targetQuest = replacingQuestId
    ? currentQuests.find((q) => q.id === replacingQuestId)
    : undefined;

  const existingLocations = new Set(currentQuests.map((q) => q.locationId));
  const existingTitles = new Set(currentQuests.map((q) => q.title));
  const recentTitleSet = new Set(RECENT_QUEST_TITLES);
  const recentLocationSet = new Set(RECENT_QUEST_LOCATIONS);

  // Tier 1: Completely fresh title & fresh location (not in current list, not in recent history)
  let candidates = DAILY_QUEST_DATABASE.filter(
    (item) =>
      !existingLocations.has(item.locationId) &&
      !existingTitles.has(item.title) &&
      !recentTitleSet.has(item.title) &&
      !recentLocationSet.has(item.locationId)
  );

  // Tier 2: Not in current list and not recently shown title
  if (candidates.length === 0) {
    candidates = DAILY_QUEST_DATABASE.filter(
      (item) =>
        !existingLocations.has(item.locationId) &&
        !existingTitles.has(item.title) &&
        !recentTitleSet.has(item.title)
    );
  }

  // Tier 3: Not in current list (different location & title)
  if (candidates.length === 0) {
    candidates = DAILY_QUEST_DATABASE.filter(
      (item) => !existingLocations.has(item.locationId) && !existingTitles.has(item.title)
    );
  }

  // Tier 4: Different title from current list & recent history
  if (candidates.length === 0) {
    candidates = DAILY_QUEST_DATABASE.filter(
      (item) => !existingTitles.has(item.title) && !recentTitleSet.has(item.title)
    );
  }

  // Tier 5: Different from replaced quest
  if (candidates.length === 0 && targetQuest) {
    candidates = DAILY_QUEST_DATABASE.filter(
      (item) => item.locationId !== targetQuest.locationId && item.title !== targetQuest.title
    );
  }

  if (candidates.length === 0) {
    candidates = DAILY_QUEST_DATABASE;
  }

  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  recordPickedQuestHistory(picked.title, picked.locationId);

  const uniqueSuffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  return withRandomizedQuestRewards(
    {
      ...picked,
      id: `dq-db-${picked.locationId}-${uniqueSuffix}`,
      progress: 0,
      claimed: false,
    },
    { isNew: true }
  );
}

export const SPECIAL_QUEST_INTERVAL_MS = 5 * 60 * 1000; // Check every 5 minutes
export const SPECIAL_QUEST_PROBABILITY = 0.22; // 22% spawn probability every 5 minutes

interface SpecialQuestTemplate {
  category: 'holiday' | 'surprise';
  eventName: string;
  title: string;
  locationId: string;
  target: number;
  rewardExp: number;
  bonusItem: Omit<InventoryItem, 'quantity'>;
}

export function isSpecialEventQuest(quest: Pick<DailyQuest, 'questCategory' | 'title'>): boolean {
  if (quest.questCategory === 'holiday' || quest.questCategory === 'surprise') {
    return true;
  }
  const lower = (quest.title || '').toLowerCase();
  return lower.includes('lễ hội') || lower.includes('sự kiện') || lower.includes('ngày lễ');
}

const SPECIAL_QUEST_TEMPLATES: SpecialQuestTemplate[] = [
  {
    category: 'holiday',
    eventName: 'Lễ Hội Valentine 14/2',
    title: '🍫 Lễ Hội Valentine: Bốc Quẻ Socola Tình Yêu 14/2',
    locationId: 'boc-que-socola-14-2',
    target: 1,
    rewardExp: 300,
    bonusItem: {
      id: 'special-holiday-valentine-truffle',
      name: 'Hộp Truffle Socola Đỏ 14/2',
      emoji: '🍫',
      category: 'item',
      description: 'Hộp socola lễ hội Valentine 14/2 ngọt lịm kèm lời nhắn yêu thương.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'holiday',
    eventName: 'Hội Hoa Đăng Bốn Mùa',
    title: '🏮 Hội Hoa Đăng: Phóng đèn & ngắm pháo hoa tại Quảng Trường Lễ Hội',
    locationId: 'le-hoi-den-long',
    target: 1,
    rewardExp: 310,
    bonusItem: {
      id: 'special-holiday-sky-lantern',
      name: 'Đèn Hoa Đăng Ước Nguyện Bốn Mùa',
      emoji: '🏮',
      category: 'magic',
      description: 'Chiếc đèn hoa đăng rực rỡ ánh vàng từ Quảng Trường Lễ Hội.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'holiday',
    eventName: 'Đêm Hội Giáng Sinh Noel',
    title: '🎄 Đêm Hội Noel: Trang trí cây thông tại Đêm Noel Tuyết Rơi',
    locationId: 'dem-noel-tuyet-roi',
    target: 1,
    rewardExp: 315,
    bonusItem: {
      id: 'special-holiday-noel-bell',
      name: 'Chuông Vàng Giáng Sinh Tuyết Rơi',
      emoji: '🔔',
      category: 'accessory',
      description: 'Chiếc chuông Noel ngân vang giai điệu ấm áp đêm đông.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'holiday',
    eventName: 'Lễ Hội Hẹn Hò 14/2',
    title: '💝 Lễ Hội Hẹn Hò: Khắc ổ khóa tại Thiên Đường Hẹn Hò 14/2',
    locationId: 'valentine-14-2-lang-man',
    target: 1,
    rewardExp: 305,
    bonusItem: {
      id: 'special-holiday-love-padlock',
      name: 'Ổ Khóa Tình Yêu Cầu Ánh Sao',
      emoji: '💝',
      category: 'accessory',
      description: 'Ổ khóa trái tim kỷ niệm mùa lễ hội Valentine ngọt ngào.',
      rarity: 'Sử Thi',
    },
  },
  {
    category: 'holiday',
    eventName: 'Lễ Hội Ánh Sáng Linh Thú',
    title: '✨ Lễ Hội Ánh Sáng: Hộ tống diễu hành tại Vương Quốc Linh Thú',
    locationId: 'vuong-quoc-linh-thu',
    target: 2,
    rewardExp: 310,
    bonusItem: {
      id: 'special-holiday-light-crest',
      name: 'Huy Hiệu Lễ Hội Ánh Sáng',
      emoji: '✨',
      category: 'magic',
      description: 'Huy hiệu hoàng gia phát sáng từ đoàn diễu hành Vương Quốc Linh Thú.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'holiday',
    eventName: 'Lễ Hội Bánh Dâu Tây',
    title: '🎊 Lễ Hội Bánh Dâu: Làm bánh ngọt tại Tiệm Bánh Hạnh Phúc',
    locationId: 'tiem-banh-hanh-phuc',
    target: 2,
    rewardExp: 280,
    bonusItem: {
      id: 'special-holiday-strawberry-crown',
      name: 'Bánh Kem Dâu Lễ Hội Hoàng Gia',
      emoji: '🎂',
      category: 'item',
      description: 'Món bánh giới hạn mùa Lễ Hội, tỏa hương dâu ngọt dịu.',
      rarity: 'Sử Thi',
    },
  },
  {
    category: 'holiday',
    eventName: 'Đêm Hội Hoa Anh Đào',
    title: '🌸 Đêm Hội Hoa Đào: Thưởng ngoạn Thác Nước Sữa Dâu',
    locationId: 'thac-nuoc-sua-dau',
    target: 2,
    rewardExp: 290,
    bonusItem: {
      id: 'special-holiday-sakura-box',
      name: 'Hộp Quà Hoa Đào Phép Thuật',
      emoji: '🎁',
      category: 'magic',
      description: 'Hộp quà kỷ niệm Đêm Hội Hoa Anh Đào đầy bụi tiên lấp lánh.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'holiday',
    eventName: 'Ngày Hội Linh Thú Thần Tiên',
    title: '🐾 Ngày Hội Linh Thú: Vui chơi tại Học Viện Linh Thú',
    locationId: 'hoc-vien-linh-thu',
    target: 2,
    rewardExp: 310,
    bonusItem: {
      id: 'special-holiday-spirit-ribbon',
      name: 'Nơ Hoàng Gia Ngày Hội Linh Thú',
      emoji: '🎀',
      category: 'accessory',
      description: 'Phụ kiện đặc biệt chỉ xuất hiện trong Ngày Hội Linh Thú.',
      rarity: 'Sử Thi',
    },
  },
  {
    category: 'holiday',
    eventName: 'Lễ Hội Thời Trang Ánh Sao',
    title: '💎 Lễ Hội Ánh Sao: Sưu tầm thẻ tại Love Dream Outfit Card System',
    locationId: 'aikatsu-world',
    target: 1,
    rewardExp: 320,
    bonusItem: {
      id: 'special-holiday-star-prism',
      name: 'Pha Lê Ánh Sao Lễ Hội',
      emoji: '💎',
      category: 'magic',
      description: 'Viên pha lê lam tím lấp lánh phiên bản Lễ Hội Ánh Sao.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'holiday',
    eventName: 'Đại Tiệc Trà Cổ Tích',
    title: '🫖 Đại Tiệc Trà: Dự tiệc tại Tiệm Cafe Thú Cưng Hồ Điệp',
    locationId: 'tiem-cafe-thu-cung-ho-diep',
    target: 2,
    rewardExp: 300,
    bonusItem: {
      id: 'special-holiday-tea-macaron',
      name: 'Hộp Macaron Tiệc Trà Hoàng Gia',
      emoji: '🧁',
      category: 'item',
      description: 'Set bánh macaron 7 màu thượng hạng từ Đại Tiệc Trà.',
      rarity: 'Sử Thi',
    },
  },
  {
    category: 'holiday',
    eventName: 'Lễ Hội Đèn Lồng Phố Ẩm Thực',
    title: '🏮 Đêm Hội Đèn Lồng: Dạo Phố Ẩm Thực Đêm Khuya',
    locationId: 'pho-am-thuc',
    target: 2,
    rewardExp: 295,
    bonusItem: {
      id: 'special-holiday-lantern-candy',
      name: 'Kẹo Đèn Lồng May Mắn',
      emoji: '🏮',
      category: 'item',
      description: 'Chiếc đèn lồng kẹo ngọt mang lại vận may rực rỡ.',
      rarity: 'Sử Thi',
    },
  },
  {
    category: 'surprise',
    eventName: 'Cơn Mưa Sao Băng Bất Ngờ',
    title: '🌠 Sự Kiện Bất Ngờ: Hứng sao băng tại Hồ Ước Nguyện',
    locationId: 'ho-uoc-nguyen',
    target: 1,
    rewardExp: 260,
    bonusItem: {
      id: 'special-surprise-wishing-star',
      name: 'Mảnh Sao Băng Ước Nguyện',
      emoji: '🌟',
      category: 'magic',
      description: 'Mảnh sao băng hiếm rơi xuống bất ngờ trong đêm.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'surprise',
    eventName: 'Đũa Phép Thất Lạc',
    title: '🪄 Bất Ngờ: Khám phá Rừng Nấm Thần Tiên tìm đũa phép',
    locationId: 'rung-nam-than-tien',
    target: 2,
    rewardExp: 275,
    bonusItem: {
      id: 'special-surprise-magic-wand',
      name: 'Đũa Phép Kẹo Bông Bí Ẩn',
      emoji: '🪄',
      category: 'magic',
      description: 'Cây đũa phép bất ngờ phát sáng mỗi khi vẫy nhẹ.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'surprise',
    eventName: 'Chú Cá Vàng Huyền Thoại Xuất Hiện',
    title: '🐠 Bất Ngờ: Thả cần tại Hồ Câu Cá Huyền Bí',
    locationId: 'ho-cau-ca',
    target: 2,
    rewardExp: 270,
    bonusItem: {
      id: 'special-surprise-pearl-shell',
      name: 'Ngọc Trai Xanh Đại Dương',
      emoji: '🫧',
      category: 'item',
      description: 'Viên ngọc trai lấp lánh bất ngờ mắc vào dây câu.',
      rarity: 'Sử Thi',
    },
  },
  {
    category: 'surprise',
    eventName: 'Gấu Bông Đi Lạc Tiệm Bánh',
    title: '🧸 Bất Ngờ: Ghé Thị Trấn Thú Nhồi Bông đón gấu bông',
    locationId: 'thi-tran-thu-nhoi-bong',
    target: 1,
    rewardExp: 250,
    bonusItem: {
      id: 'special-surprise-teddy',
      name: 'Gấu Bông Phiên Bản Bất Ngờ',
      emoji: '🧸',
      category: 'furniture',
      description: 'Chú gấu bông mềm mịn bất ngờ ghé thăm tiệm bánh.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'surprise',
    eventName: 'Pokemon Hiếm Ghé Thăm Đảo',
    title: '⚡ Bất Ngờ: Ghé Đảo Huyền Ảo tìm Pokemon bí ẩn',
    locationId: 'hoang-da-dao-huyen-ao',
    target: 2,
    rewardExp: 315,
    bonusItem: {
      id: 'special-surprise-pokeball-rare',
      name: 'Bóng Ánh Sao May Mắn',
      emoji: '✨',
      category: 'pokemon',
      description: 'Quà tặng bất ngờ từ Đảo Pokemon dành cho nhà huấn luyện.',
      rarity: 'Huyền Thoại',
    },
  },
  {
    category: 'surprise',
    eventName: 'Kho Báu Kẹo Dẻo Ẩn Giấu',
    title: '🍬 Bất Ngờ: Tìm rương kẹo tại Khu Rừng Kẹo Dẻo',
    locationId: 'khu-rung-keo-deo',
    target: 2,
    rewardExp: 285,
    bonusItem: {
      id: 'special-surprise-rainbow-jar',
      name: 'Hũ Kẹo Cầu Vồng Huyền Ảo',
      emoji: '🍭',
      category: 'item',
      description: 'Hũ kẹo phát sáng 7 sắc ẩn giấu trong rừng kẹo dẻo.',
      rarity: 'Sử Thi',
    },
  },
];

let lastSpecialTemplateTitle: string | null = null;

export function createRandomSpecialQuest(
  currentQuests: DailyQuest[],
  forcedCategory?: 'holiday' | 'surprise',
  options?: { persistentToday?: boolean; markAsNew?: boolean }
): DailyQuest {
  const existingTitles = new Set(currentQuests.map((q) => q.title));
  let pool = forcedCategory
    ? SPECIAL_QUEST_TEMPLATES.filter((t) => t.category === forcedCategory)
    : SPECIAL_QUEST_TEMPLATES;

  const filtered = pool.filter(
    (t) => !existingTitles.has(t.title) && t.title !== lastSpecialTemplateTitle
  );
  if (filtered.length > 0) {
    pool = filtered;
  } else {
    const withoutExactDup = pool.filter((t) => !existingTitles.has(t.title));
    if (withoutExactDup.length > 0) {
      pool = withoutExactDup;
    }
  }

  const picked = pool[Math.floor(Math.random() * pool.length)] || SPECIAL_QUEST_TEMPLATES[0];
  lastSpecialTemplateTitle = picked.title;
  const now = Date.now();
  const uniqueSuffix = `${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const markAsNew = options?.markAsNew ?? true;

  return withRandomizedQuestRewards(
    {
      id: `dq-${picked.category}-${picked.locationId}-${uniqueSuffix}`,
      title: picked.title,
      locationId: picked.locationId,
      target: picked.target,
      progress: 0,
      rewardCoins: 1000,
      rewardExp: picked.rewardExp,
      claimed: false,
      isNew: markAsNew,
      questCategory: picked.category,
      specialEventName: picked.eventName,
      specialBonusItem: picked.bonusItem,
      ...(options?.persistentToday
        ? {}
        : { expiresAt: now + 2 * 60 * 60 * 1000 }),
    },
    { isNew: markAsNew }
  );
}

export function createInitialSpecialQuests(
  existingQuests: DailyQuest[] = [],
  count = 3,
  markAsNew = true
): DailyQuest[] {
  const picked: DailyQuest[] = [];
  const combined = [...existingQuests];
  const categories: Array<'holiday' | 'surprise'> = ['holiday', 'holiday', 'surprise'];

  for (let i = 0; i < count; i += 1) {
    const forced = categories[i] || (i % 2 === 0 ? 'holiday' : 'surprise');
    const q = createRandomSpecialQuest(combined, forced, {
      persistentToday: true,
      markAsNew,
    });
    picked.push(q);
    combined.push(q);
  }
  return picked;
}

export function ensureSpecialEventQuests(
  quests: DailyQuest[],
  minSpecialCount = 3
): DailyQuest[] {
  // Normalize any legacy festival quest into the special holiday category
  const normalized = quests.map((q) => {
    if (!q.questCategory && isSpecialEventQuest(q)) {
      return {
        ...q,
        questCategory: 'holiday' as const,
        specialEventName: q.specialEventName || 'Lễ Hội Đặc Biệt',
      };
    }
    return q;
  });

  const existingSpecialCount = normalized.filter((q) => isSpecialEventQuest(q)).length;
  if (existingSpecialCount >= minSpecialCount) {
    return normalized;
  }

  const missing = minSpecialCount - existingSpecialCount;
  const extraSpecials = createInitialSpecialQuests(normalized, missing, false);
  return [...normalized, ...extraSpecials];
}

export function createFreshDailyQuests(
  markAsNew = true,
  count = 5,
  specialCount = 3
): DailyQuest[] {
  const picked: DailyQuest[] = [];
  for (let i = 0; i < count; i += 1) {
    const q = pickRandomDailyQuestFromDb(picked);
    picked.push({ ...q, isNew: markAsNew });
  }
  const specials = createInitialSpecialQuests(picked, specialCount, markAsNew);
  return [...picked, ...specials];
}

export function createDefaultEntertainmentState(): EntertainmentState {
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const todayKey = getLocalDateKey(now);

  return {
    coins: 0,
    konpeitoS: 0,
    konpeitoSPlus: 0,
    dreamBalances: {
      F: 0,
      'F+': 0,
      E: 0,
      'E+': 0,
      D: 0,
      'D+': 0,
      C: 0,
      'C+': 0,
      B: 0,
      'B+': 0,
      A: 0,
      'A+': 0,
      S: 0,
      'S+': 0,
      SS: 0,
      'SS+': 0,
      SSS: 0,
      UR: 0,
    },
    konpeitoTierColors: {
      F: '#94a3b8',
      'F+': '#a65a2e',
      E: '#14d8c4',
      'E+': '#ec4899',
      D: '#f01e68',
      'D+': '#c8102e',
      C: '#3b82f6',
      'C+': '#fb923c',
      B: '#f5a600',
      'B+': '#6d5dfc',
      A: '#10d968',
      'A+': '#1d6bff',
      S: '#ff1e8a',
      'S+': '#e11d38',
      SS: '#f43f8e',
      'SS+': '#9f1239',
      SSS: '#f59e0b',
      UR: '#c026d3',
    },
    customDreamSwatches: [],
    activeKonpeitoTier: 'F',
    secondaryHeartCoins: 0,
    secondaryHeartColor: '#f9a8d4',
    secondaryHeartSwatches: [],
    candyBalances: {
      F: 0,
      E: 0,
      D: 0,
      C: 0,
      B: 0,
      A: 0,
      S: 0,
      'S+': 0,
    },
    candyTierColors: {
      F: '#bae6fd',
      E: '#86efac',
      D: '#fde68a',
      C: '#fda4af',
      B: '#93c5fd',
      A: '#c4b5fd',
      S: '#f0abfc',
      'S+': '#f9a8d4',
    },
    customCandyNames: {},
    customCandySwatches: [],
    activeCandyTier: 'F',
    starBalances: {
      F: 0,
      E: 0,
      D: 0,
      C: 0,
      B: 0,
      A: 0,
      S: 0,
      'S+': 0,
    },
    starTierColors: {
      F: '#f472b6',
      E: '#34d399',
      D: '#fbbf24',
      C: '#fb7185',
      B: '#38bdf8',
      A: '#a78bfa',
      S: '#e879f9',
      'S+': '#f43f5e',
    },
    customStarNames: {},
    customStarSwatches: [],
    activeStarTier: 'F',
    guestCurrenciesZeroedV2: true,
    exploredForestSpots: {},
    exp: 43350,
    level: 153,
    checkInMonth: monthKey,
    checkedDays: [],
    checkedDaysByMonth: { [monthKey]: [] },
    checkInStreak: 0,
    inventory: [],
    badges: ['🧁 Thành Viên Tiệm Bánh Giấc Mơ'],
    dailyQuests: createFreshDailyQuests(),
    dailyQuestsDate: todayKey,
    ownedPokemonIds: [1, 4, 7, 25, 39, 133, 700, 869],
    favoritePokemonIds: [25, 700, 869],
    pokeballBag: { ...DEFAULT_POKEBALL_BAG },
    pokemonNotebook: [],
    pokemonWildCatchesTotal: 0,
    pokemonWildDailyFreeClaimDate: '',
    spirits: DEFAULT_SPIRITS,
    activeSpiritId: DEFAULT_SPIRITS[0].id,
    gardenSpiritId: null,
    musicTracks: DEFAULT_MUSIC_TRACKS,
    deletedPresetTrackIds: [],
    favoriteTrackIds: ['track-1'],
    roomLayouts: [
      {
        id: 'layout-default',
        name: 'Phòng Bánh Dâu Ấm Áp',
        wallTheme: 'Hồng Kem Dâu',
        floorTheme: 'Gỗ Sữa Ấm',
        items: [
          { instanceId: 'inst-1', itemId: 'furn-bed-pink', name: 'Giường Công Chúa Dâu', emoji: '🛏️', x: 1, y: 1, rotation: 0 },
          { instanceId: 'inst-2', itemId: 'furn-cake-stand', name: 'Tủ Kính Bánh Mini', emoji: '🧁', x: 5, y: 1, rotation: 0 },
          { instanceId: 'inst-3', itemId: 'furn-plant-sakura', name: 'Chậu Cây Anh Đào Nhỏ', emoji: '🪴', x: 6, y: 3, rotation: 0 },
        ],
      },
    ],
    activeRoomLayoutId: 'layout-default',
    cleanedSpots: [],
    farmPlots: createDefaultFarmPlots(),
    ownedFarmDecors: {},
    placedFarmDecors: [],
    caughtFish: {},
    collectedTarot: [],
    solvedCases: [],
    casinoPlaysToday: 0,
    casinoDate: todayKey,
    quizDate: todayKey,
    quizPlaysToday: 0,
    quizDailyLimit: 8,
    quizSolvedIds: [],
    quizCurrentId: null,
    quizAutoResetMidnight: true,
    movies: DEFAULT_MOVIES,
    watchedMovieIds: [],
    favoriteMovieIds: [],
    activityStats: {},
    prompts: DEFAULT_PROMPTS,
    customCharacterImages: DEFAULT_CUSTOM_IMAGES,
    memoryBadges: {},
    ownedAvatarFrames: [],
    equippedAvatarFrameId: null,
    luckyGiftDate: '',
    luckyGiftClaimedAccountDates: {},
    luckyGiftLastReward: null,
    luckyGiftHistory: [],
    sparkleMagicEnabled: true,
  };
}
