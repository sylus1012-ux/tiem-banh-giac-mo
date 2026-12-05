export type GgaiZoneId =
  | 'daily'
  | 'lucky'
  | 'creative'
  | 'pets'
  | 'puzzle'
  | 'community'
  | 'chatbot'
  | 'seasonal'
  | 'collection';

export type GgaiCurrencyKind =
  | 'sweetCoins'
  | 'loveHearts'
  | 'luckyTickets'
  | 'starPoints'
  | 'eventPoints';

export type GgaiRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Special';

export type GgaiShopCategoryId =
  | 'avatar-frames'
  | 'profile-backgrounds'
  | 'stickers'
  | 'nameplates'
  | 'pets'
  | 'teddy-bears'
  | 'decorations'
  | 'postcards'
  | 'seasonal-items';

export interface GgaiCurrencyMeta {
  id: GgaiCurrencyKind;
  name: string;
  shortName: string;
  emoji: string;
  bgHex: string;
  borderHex: string;
  description: string;
}

export interface GgaiParkZone {
  id: GgaiZoneId;
  code: string;
  title: string;
  subtitle: string;
  emoji: string;
  pastelBg: string;
  pastelBorder: string;
  badgeText: string;
}

export interface GgaiMinigameDef {
  id: string;
  number: number;
  code: string;
  titleEn: string;
  titleVi: string;
  zoneId: GgaiZoneId;
  emoji: string;
  shortDesc: string;
  details: string[];
  accentBg: string;
  rewardCurrencies: GgaiCurrencyKind[];
}

export interface GgaiShopItem {
  id: string;
  name: string;
  emoji: string;
  category: GgaiShopCategoryId;
  categoryLabel: string;
  rarity: GgaiRarity;
  currency: GgaiCurrencyKind;
  price: number;
  description: string;
  previewTint: string;
  exclusive?: boolean;
}

export const GGAI_CURRENCIES: Record<GgaiCurrencyKind, GgaiCurrencyMeta> = {
  sweetCoins: {
    id: 'sweetCoins',
    name: 'Sweet Coins',
    shortName: 'Coins',
    emoji: '🪙',
    bgHex: '#fef3c7',
    borderHex: '#f59e0b',
    description: 'Tiền cơ bản để mua sắm tại Sweet Shop và nâng cấp thú cưng / quán cà phê.',
  },
  loveHearts: {
    id: 'loveHearts',
    name: 'Love Hearts',
    shortName: 'Hearts',
    emoji: '💖',
    bgHex: '#fce7f3',
    borderHex: '#f472b6',
    description: 'Điểm tình cảm dùng cho kết bạn, gửi thiệp và đổi quà tình bạn.',
  },
  luckyTickets: {
    id: 'luckyTickets',
    name: 'Lucky Tickets',
    shortName: 'Tickets',
    emoji: '🎟️',
    bgHex: '#ede9fe',
    borderHex: '#a78bfa',
    description: 'Vé may mắn dùng quay Sweet Wheel, mở Mystery Box và sự kiện giới hạn.',
  },
  starPoints: {
    id: 'starPoints',
    name: 'Star Points',
    shortName: 'Stars',
    emoji: '⭐',
    bgHex: '#e0f2fe',
    borderHex: '#38bdf8',
    description: 'Điểm tích lũy từ giải đố trí tuệ, Quiz và khám phá chatbot AI.',
  },
  eventPoints: {
    id: 'eventPoints',
    name: 'Event Points',
    shortName: 'Events',
    emoji: '🌸',
    bgHex: '#dcfce7',
    borderHex: '#34d399',
    description: 'Điểm sự kiện theo mùa để đổi bộ sưu tập giới hạn Xuân Hạ Thu Đông & Sinh Nhật.',
  },
};

export const GGAI_PARK_ZONES: GgaiParkZone[] = [
  {
    id: 'daily',
    code: 'PHẦN I',
    title: 'Daily Activities',
    subtitle: 'Hoạt động hằng ngày (01–05)',
    emoji: '🎁',
    pastelBg: 'from-pink-50 via-rose-50 to-amber-50',
    pastelBorder: 'border-pink-300',
    badgeText: 'Đăng nhập & Quẻ ngọt mỗi ngày',
  },
  {
    id: 'lucky',
    code: 'PHẦN II',
    title: 'Lucky Games',
    subtitle: 'Trò chơi may mắn (06–10)',
    emoji: '🎡',
    pastelBg: 'from-amber-50 via-pink-50 to-purple-50',
    pastelBorder: 'border-amber-300',
    badgeText: 'Vòng quay, Hộp quà & Máy kẹo',
  },
  {
    id: 'creative',
    code: 'PHẦN III',
    title: 'Creative Studio',
    subtitle: 'Xưởng sáng tạo dễ thương (11–15)',
    emoji: '🎨',
    pastelBg: 'from-purple-50 via-pink-50 to-sky-50',
    pastelBorder: 'border-purple-300',
    badgeText: 'Hồ sơ, Gấu bông, Bánh & Phòng mơ',
  },
  {
    id: 'pets',
    code: 'PHẦN IV',
    title: 'Pet World',
    subtitle: 'Nuôi dưỡng thú cưng ảo (16–20)',
    emoji: '🐾',
    pastelBg: 'from-emerald-50 via-teal-50 to-amber-50',
    pastelBorder: 'border-emerald-300',
    badgeText: 'Thú cưng, Ấp trứng, Nông trại & Cat Café',
  },
  {
    id: 'puzzle',
    code: 'PHẦN V',
    title: 'Puzzle Wonderland',
    subtitle: 'Trò chơi trí tuệ & Đố vui (21–25)',
    emoji: '🧩',
    pastelBg: 'from-sky-50 via-indigo-50 to-purple-50',
    pastelBorder: 'border-sky-300',
    badgeText: 'Lật thẻ, Ghép kẹo & Đoán Chatbot',
  },
  {
    id: 'community',
    code: 'PHẦN VI',
    title: 'Community',
    subtitle: 'Kết nối & Cộng đồng ngọt ngào (26–30)',
    emoji: '💌',
    pastelBg: 'from-rose-50 via-pink-50 to-orange-50',
    pastelBorder: 'border-rose-300',
    badgeText: 'Thư bí mật, Bingo & Tâm sự',
  },
  {
    id: 'chatbot',
    code: 'PHẦN VII',
    title: 'Chatbot World',
    subtitle: 'Tương tác Chatbot AI GGAI (31–35)',
    emoji: '🤖',
    pastelBg: 'from-violet-50 via-fuchsia-50 to-pink-50',
    pastelBorder: 'border-violet-300',
    badgeText: 'Blind Date, Soulmate & Bộ sưu tập thẻ',
  },
  {
    id: 'seasonal',
    code: 'PHẦN VIII',
    title: 'Seasonal Events',
    subtitle: 'Sự kiện bốn mùa & Sinh nhật (36–40)',
    emoji: '🌸',
    pastelBg: 'from-lime-50 via-emerald-50 to-sky-50',
    pastelBorder: 'border-teal-300',
    badgeText: 'Xuân · Hạ · Thu · Đông · Sinh Nhật',
  },
  {
    id: 'collection',
    code: 'PHẦN IX',
    title: 'Collection',
    subtitle: 'Sưu tầm & Thành tựu (41–45)',
    emoji: '🏆',
    pastelBg: 'from-amber-50 via-yellow-50 to-rose-50',
    pastelBorder: 'border-yellow-300',
    badgeText: 'Sticker, Bưu thiếp, Kho báu & Phòng trưng bày',
  },
];

export const GGAI_45_MINIGAMES: GgaiMinigameDef[] = [
  // PHẦN I. DAILY ACTIVITIES (01–05)
  {
    id: 'ggai-01-daily-gift',
    number: 1,
    code: '01',
    titleEn: 'DAILY GIFT',
    titleVi: 'Hộp Quà Mỗi Ngày',
    zoneId: 'daily',
    emoji: '🎁',
    shortDesc: 'Chuỗi đăng nhập 7 ngày nâng cấp phần thưởng, ngày thứ 7 mở Hộp Quà Lớn đặc biệt.',
    details: ['Ruy băng pastel & ánh sáng nhẹ nhàng', 'Lưu lịch sử nhận quà & chuỗi 7 ngày', 'Thưởng Sweet Coins, Love Hearts, Lucky Tickets & vật phẩm'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['sweetCoins', 'loveHearts', 'luckyTickets'],
  },
  {
    id: 'ggai-02-sweet-fortune',
    number: 2,
    code: '02',
    titleEn: 'SWEET FORTUNE',
    titleVi: 'Bánh Quy May Mắn',
    zoneId: 'daily',
    emoji: '🥠',
    shortDesc: 'Chọn 1 chiếc bánh quy trên bàn gỗ có sữa và dâu tây để mở thông điệp bí mật hằng ngày.',
    details: ['Hiệu ứng tách bánh vỡ dễ thương', 'Lời chúc tích cực & gợi ý chatbot thú vị', 'Cơ hội trúng xu, tim, sticker hoặc vé may mắn'],
    accentBg: '#ffedd5',
    rewardCurrencies: ['sweetCoins', 'loveHearts'],
  },
  {
    id: 'ggai-03-lucky-bear',
    number: 3,
    code: '03',
    titleEn: 'LUCKY BEAR',
    titleVi: 'Gấu Bông May Mắn',
    zoneId: 'daily',
    emoji: '🧸',
    shortDesc: 'Chọn chú gấu bông trên kệ gỗ để nhận hộp quà bí mật & sưu tầm vào Lucky Bear Album.',
    details: ['4 cấp độ hiếm: Common, Rare, Epic, Legendary', 'Hoạt ảnh gấu nhảy ôm quà vui nhộn', 'Lưu bộ sưu tập Lucky Bear Album'],
    accentBg: '#fef3c7',
    rewardCurrencies: ['sweetCoins', 'luckyTickets'],
  },
  {
    id: 'ggai-04-love-letter',
    number: 4,
    code: '04',
    titleEn: 'LOVE LETTER',
    titleVi: 'Lá Thư Ngọt Ngào',
    zoneId: 'daily',
    emoji: '💌',
    shortDesc: 'Mở phong bì đóng dấu sáp hoa nhỏ trên bàn viết thư & lưu giữ vào My Love Letters.',
    details: ['Lời chúc buổi sáng & lời nhắn từ chatbot', 'Một số thư ẩn mã vật phẩm sưu tầm', 'Lưu vĩnh viễn vào mục My Love Letters'],
    accentBg: '#ffe4e6',
    rewardCurrencies: ['loveHearts', 'sweetCoins'],
  },
  {
    id: 'ggai-05-dream-of-today',
    number: 5,
    code: '05',
    titleEn: 'DREAM OF TODAY',
    titleVi: 'Giấc Mơ Hôm Nay',
    zoneId: 'daily',
    emoji: '🌙',
    shortDesc: 'Rút 1 lá bài Tarot phong cách dễ thương (Sweet Star, Little Bunny, Pink Moon...) mỗi ngày.',
    details: ['Bộ bài mặt trăng, sao, mèo con, thỏ trắng', 'Sưu tập trọn bộ lá bài Tarot pastel', 'Lá bài đặc biệt mang thông điệp sự kiện'],
    accentBg: '#ede9fe',
    rewardCurrencies: ['starPoints', 'loveHearts'],
  },

  // PHẦN II. LUCKY GAMES (06–10)
  {
    id: 'ggai-06-sweet-wheel',
    number: 6,
    code: '06',
    titleEn: 'SWEET WHEEL',
    titleVi: 'Vòng Quay Ngọt Ngào',
    zoneId: 'lucky',
    emoji: '🎡',
    shortDesc: 'Vòng quay may mắn nhiều màu pastel với ô thưởng Rare Sticker, Frame & Túi Xu.',
    details: ['Xoay mượt với hiệu ứng dừng ô chính xác', 'Lượt quay miễn phí hoặc dùng Lucky Tickets', 'Lưu lịch sử quay thưởng đầy đủ'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['sweetCoins', 'loveHearts', 'starPoints'],
  },
  {
    id: 'ggai-07-mystery-box',
    number: 7,
    code: '07',
    titleEn: 'MYSTERY BOX',
    titleVi: 'Hộp Quà Bí Ẩn',
    zoneId: 'lucky',
    emoji: '🎀',
    shortDesc: 'Chọn hộp hình Trái Tim, Chú Mèo, Ngôi Sao hoặc Ruy Băng để mở vật phẩm theo độ hiếm.',
    details: ['4 thiết kế hộp bí ẩn đặc trưng', 'Rơi xu, sticker, khung avatar & đồ sự kiện', 'Mở miễn phí hoặc dùng Mystery Key / Tickets'],
    accentBg: '#f3e8ff',
    rewardCurrencies: ['sweetCoins', 'luckyTickets'],
  },
  {
    id: 'ggai-08-candy-machine',
    number: 8,
    code: '08',
    titleEn: 'CANDY MACHINE',
    titleVi: 'Máy Bán Kẹo',
    zoneId: 'lucky',
    emoji: '🍬',
    shortDesc: 'Tương tác 4 cỗ máy Dâu Tây, Chocolate, Cầu Vồng & Galaxy để hoàn thành bộ sưu tập kẹo.',
    details: ['4 máy bán kẹo trong suốt nhiều màu', 'Hàng chục viên kẹo hình tim, sao, gấu bông', 'Hoàn thành bộ kẹo để mở thưởng lớn'],
    accentBg: '#e0f2fe',
    rewardCurrencies: ['sweetCoins', 'loveHearts'],
  },
  {
    id: 'ggai-09-bunny-lottery',
    number: 9,
    code: '09',
    titleEn: 'BUNNY LOTTERY',
    titleVi: 'Xổ Số Thỏ Con',
    zoneId: 'lucky',
    emoji: '🐇',
    shortDesc: 'Tìm những chú thỏ đang nấp sau bụi hoa, chiếc nấm và giỏ cà rốt trong khu vườn.',
    details: ['Mở khóa các bé thỏ vào Bunny Collection', 'Mỗi chú thỏ có tên, biểu cảm & độ hiếm riêng', 'Phần thưởng cà rốt, túi xu & hộp quà hiếm'],
    accentBg: '#dcfce7',
    rewardCurrencies: ['sweetCoins', 'loveHearts'],
  },
  {
    id: 'ggai-10-flower-garden',
    number: 10,
    code: '10',
    titleEn: 'FLOWER GARDEN',
    titleVi: 'Khu Vườn May Mắn',
    zoneId: 'lucky',
    emoji: '🌷',
    shortDesc: 'Chọn một bông hoa (Hồng, Tulip, Hướng Dương, Anh Đào, Cẩm Tú Cầu) nở cánh lộ quà.',
    details: ['Hiệu ứng cánh hoa nở chậm dịu mắt', 'Mở khóa hoa trồng vào Flower Collection', 'Thu thập vật phẩm trang trí khu vườn'],
    accentBg: '#fdf2f8',
    rewardCurrencies: ['loveHearts', 'eventPoints'],
  },

  // PHẦN III. CREATIVE GAMES (11–15)
  {
    id: 'ggai-11-profile-studio',
    number: 11,
    code: '11',
    titleEn: 'MY PROFILE STUDIO',
    titleVi: 'Xưởng Trang Trí Hồ Sơ',
    zoneId: 'creative',
    emoji: '🪪',
    shortDesc: 'Tùy biến khung avatar, nền hồ sơ, bảng màu & nameplate theo 6 chủ đề GGAI siêu xinh.',
    details: ['6 chủ đề: Pink Princess, Strawberry Garden, Cloudy Sky...', 'Xem trước hồ sơ trước khi lưu mẫu', 'Lưu và chuyển đổi nhiều phong cách'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['starPoints', 'loveHearts'],
  },
  {
    id: 'ggai-12-teddy-dress-up',
    number: 12,
    code: '12',
    titleEn: 'TEDDY DRESS UP',
    titleVi: 'Thời Trang Gấu Bông',
    zoneId: 'creative',
    emoji: '👗',
    shortDesc: 'Phối váy công chúa, hoodie, mũ beret, nơ tóc & kính mắt rồi đặt tên cho chú gấu của bạn.',
    details: ['Nhiều màu áo, phụ kiện & biểu cảm gấu', 'Đặt tên và trưng bày vào bộ sưu tập cá nhân', 'Tham gia bình chọn chủ đề Teddy Fashion'],
    accentBg: '#ffedd5',
    rewardCurrencies: ['sweetCoins', 'loveHearts'],
  },
  {
    id: 'ggai-13-cake-designer',
    number: 13,
    code: '13',
    titleEn: 'CAKE DESIGNER',
    titleVi: 'Thiết Kế Bánh Kem',
    zoneId: 'creative',
    emoji: '🎂',
    shortDesc: 'Chọn hình dáng bánh, số tầng, màu kem & rắc dâu tây, cherry, hoa đường rồi lưu Cake Album.',
    details: ['5 chủ đề: Birthday, Strawberry, Wedding, Galaxy, Princess', 'Tự chọn topping & ruy băng trang trí', 'Lưu tác phẩm vào Cake Album riêng'],
    accentBg: '#ffe4e6',
    rewardCurrencies: ['sweetCoins', 'starPoints'],
  },
  {
    id: 'ggai-14-dream-room',
    number: 14,
    code: '14',
    titleEn: 'DREAM ROOM',
    titleVi: 'Căn Phòng Trong Mơ',
    zoneId: 'creative',
    emoji: '🛋️',
    shortDesc: 'Trang trí giường, bàn học, đèn ngủ, thảm & thú bông theo phong cách Kawaii hoặc Cozy Café.',
    details: ['5 phong cách phòng & đổi màu tường/sàn', 'Sắp xếp bộ nội thất đã mở khóa', 'Lưu cấu hình phòng mơ riêng tư'],
    accentBg: '#ede9fe',
    rewardCurrencies: ['sweetCoins', 'loveHearts'],
  },
  {
    id: 'ggai-15-moodboard-maker',
    number: 15,
    code: '15',
    titleEn: 'MOODBOARD MAKER',
    titleVi: 'Bảng Cảm Hứng',
    zoneId: 'creative',
    emoji: '🖼️',
    shortDesc: 'Tạo Moodboard Coquette, Soft Girl, Cottagecore hay Fairycore bằng sticker, khung ảnh & chữ.',
    details: ['8 bảng chủ đề thẩm mỹ hot nhất', 'Ghép sticker, họa tiết nền & thông điệp', 'Lưu bảng cảm hứng vào hồ sơ GGAI'],
    accentBg: '#e0f2fe',
    rewardCurrencies: ['starPoints', 'loveHearts'],
  },

  // PHẦN IV. CUTE PETS (16–20)
  {
    id: 'ggai-16-my-little-pet',
    number: 16,
    code: '16',
    titleEn: 'MY LITTLE PET',
    titleVi: 'Thú Cưng Của Tôi',
    zoneId: 'pets',
    emoji: '🐱',
    shortDesc: 'Nhận miễn phí Mèo Con, Chó Con, Thỏ Trắng, Gấu Nhỏ hoặc Cáo Tuyết để cho ăn, tắm & chơi đùa.',
    details: ['Tăng cấp độ & điểm thân thiết mỗi ngày', 'Mở khóa biểu cảm, hoạt ảnh & phụ kiện mới', 'Sưu tầm toàn bộ vào Pet Album'],
    accentBg: '#dcfce7',
    rewardCurrencies: ['sweetCoins', 'loveHearts'],
  },
  {
    id: 'ggai-17-egg-surprise',
    number: 17,
    code: '17',
    titleEn: 'EGG SURPRISE',
    titleVi: 'Trứng Thú Cưng Bí Ẩn',
    zoneId: 'pets',
    emoji: '🥚',
    shortDesc: 'Ấp những quả trứng hoa văn pastel để nở ra các sinh vật dễ thương từ Common đến Legendary.',
    details: ['Ủ ấm & gõ vỏ trứng trực tiếp trong game', 'Theo dõi danh sách thú cưng đã nở & còn thiếu', 'Độ hiếm cao kèm phụ kiện phát sáng'],
    accentBg: '#fef3c7',
    rewardCurrencies: ['sweetCoins', 'starPoints'],
  },
  {
    id: 'ggai-18-bunny-farm',
    number: 18,
    code: '18',
    titleEn: 'BUNNY FARM',
    titleVi: 'Nông Trại Thỏ',
    zoneId: 'pets',
    emoji: '🥕',
    shortDesc: 'Trồng cà rốt, dâu tây, chăm sóc đàn thỏ nhiều giống lông và mở rộng khu vườn hoa, hồ nước.',
    details: ['Gieo hạt, tưới nước & thu hoạch nông sản', 'Mở khóa 5 khu vực nông trại đáng yêu', 'Thu thập nhiều giống thỏ mới'],
    accentBg: '#d1fae5',
    rewardCurrencies: ['sweetCoins', 'eventPoints'],
  },
  {
    id: 'ggai-19-cat-cafe',
    number: 19,
    code: '19',
    titleEn: 'CAT CAFÉ',
    titleVi: 'Quán Cà Phê Mèo',
    zoneId: 'pets',
    emoji: '☕',
    shortDesc: 'Pha trà sữa, bánh kem, chocolate nóng phục vụ khách cùng dàn mèo phục vụ siêu đáng yêu.',
    details: ['Menu 6 món ngọt chuẩn tiệm bánh', 'Thu xu nâng cấp nội thất & mở khóa mèo mới', 'Quán càng cao cấp phần thưởng càng lớn'],
    accentBg: '#ffedd5',
    rewardCurrencies: ['sweetCoins', 'loveHearts'],
  },
  {
    id: 'ggai-20-teddy-friendship',
    number: 20,
    code: '20',
    titleEn: 'TEDDY FRIENDSHIP',
    titleVi: 'Tình Bạn Gấu Bông',
    zoneId: 'pets',
    emoji: '🍯',
    shortDesc: 'Trò chuyện, tặng quà & làm vườn cùng chú gấu bông có tính cách riêng để tăng điểm Friendship.',
    details: ['4 chú gấu cá tính: Đọc sách, Ăn bánh, Làm vườn, Nghe nhạc', 'Mở khóa hội thoại dễ thương theo cột mốc', 'Nhận thêm Love Hearts & đồ trang trí'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['loveHearts', 'starPoints'],
  },

  // PHẦN V. PUZZLE & QUIZ (21–25)
  {
    id: 'ggai-21-sweet-memory',
    number: 21,
    code: '21',
    titleEn: 'SWEET MEMORY',
    titleVi: 'Trò Chơi Trí Nhớ',
    zoneId: 'puzzle',
    emoji: '🃏',
    shortDesc: 'Lật thẻ tìm cặp hình mèo, thỏ, dâu tây, bánh kem với nhiều cấp độ từ Dễ đến Siêu Khó.',
    details: ['Đếm số lượt lật & thưởng hoàn thành nhanh', '3 cấp độ thử thách trí nhớ', 'Tích lũy Star Points & Sweet Coins'],
    accentBg: '#e0f2fe',
    rewardCurrencies: ['starPoints', 'sweetCoins'],
  },
  {
    id: 'ggai-22-puzzle-wonderland',
    number: 22,
    code: '22',
    titleEn: 'PUZZLE WONDERLAND',
    titleVi: 'Thế Giới Ghép Tranh',
    zoneId: 'puzzle',
    emoji: '🧩',
    shortDesc: 'Hoán đổi mảnh ghép hoàn chỉnh bộ tranh Anime, Fantasy, Cổ Tích & Thế Giới Chatbot GGAI.',
    details: ['Nhiều chủ đề tranh mộng mơ sắc nét', 'Sắp xếp mảnh ghép trượt mượt 60fps', 'Nhận thưởng Star Points & Bưu thiếp'],
    accentBg: '#ede9fe',
    rewardCurrencies: ['starPoints', 'sweetCoins'],
  },
  {
    id: 'ggai-23-candy-match',
    number: 23,
    code: '23',
    titleEn: 'CANDY MATCH',
    titleVi: 'Ghép Kẹo',
    zoneId: 'puzzle',
    emoji: '🍭',
    shortDesc: 'Di chuyển các viên kẹo pastel tạo hàng 3 viên cùng loại trở lên để ghi điểm mục tiêu.',
    details: ['Bảng kẹo 5x5 với kẹo tim, sao, dâu & gấu', 'Giới hạn lượt đi kèm combo cộng điểm', 'Vượt màn nhận xu & đồ trang trí'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['sweetCoins', 'starPoints'],
  },
  {
    id: 'ggai-24-guess-character',
    number: 24,
    code: '24',
    titleEn: 'GUESS THE CHARACTER',
    titleVi: 'Đoán Nhân Vật',
    zoneId: 'puzzle',
    emoji: '🕵️',
    shortDesc: 'Đọc các gợi ý theo cấp độ về nghề nghiệp, tính cách & bối cảnh để đoán đúng chatbot trong kho.',
    details: ['Lấy dữ liệu trực tiếp từ kho nhân vật thật', 'Đoán đúng ngay gợi ý đầu thưởng gấp đôi', 'Khám phá thêm những nhân vật ít biết'],
    accentBg: '#dbeafe',
    rewardCurrencies: ['starPoints', 'loveHearts'],
  },
  {
    id: 'ggai-25-daily-quiz',
    number: 25,
    code: '25',
    titleEn: 'DAILY QUIZ',
    titleVi: 'Đố Vui Mỗi Ngày',
    zoneId: 'puzzle',
    emoji: '📝',
    shortDesc: 'Trả lời trắc nghiệm chủ đề Anime, Manga, Game, Fantasy & AI Chatbot kèm giải thích ngắn.',
    details: ['Bộ câu hỏi đổi mới phong phú', 'Hiển thị đáp án đúng & giải thích chi tiết', 'Tích Star Points đổi sticker & huy hiệu'],
    accentBg: '#f0fdf4',
    rewardCurrencies: ['starPoints', 'sweetCoins'],
  },

  // PHẦN VI. COMMUNITY GAMES (26–30)
  {
    id: 'ggai-26-secret-admirer',
    number: 26,
    code: '26',
    titleEn: 'SECRET ADMIRER',
    titleVi: 'Lời Nhắn Bí Mật',
    zoneId: 'community',
    emoji: '💝',
    shortDesc: 'Chọn mẫu thiệp trái tim, hoa hồng, gấu bông gửi lời nhắn ẩn danh hoặc công khai cực dễ thương.',
    details: ['5 mẫu thiệp pastel chọn lọc an toàn', 'Kiểm tra hộp thư Secret Inbox hằng ngày', 'Tặng Love Hearts khi gửi lời chúc tốt lành'],
    accentBg: '#ffe4e6',
    rewardCurrencies: ['loveHearts', 'sweetCoins'],
  },
  {
    id: 'ggai-27-matching-day',
    number: 27,
    code: '27',
    titleEn: 'MATCHING DAY',
    titleVi: 'Ngày Kết Nối',
    zoneId: 'community',
    emoji: '🤝',
    shortDesc: 'Chọn sở thích như Anime, Chatbot, Viết Truyện, Fantasy để tìm hồ sơ đồng điệu kết bạn.',
    details: ['Đề xuất kết bạn cùng tần số sở thích', 'Đồng ý kết nối để mở khóa Friendship Card', 'Bảo mật riêng tư, không lộ thông tin cá nhân'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['loveHearts', 'starPoints'],
  },
  {
    id: 'ggai-28-friendship-card',
    number: 28,
    code: '28',
    titleEn: 'FRIENDSHIP CARD',
    titleVi: 'Thiệp Tình Bạn',
    zoneId: 'community',
    emoji: '🎀',
    shortDesc: 'Tự tay phối màu nền, sticker & lời chúc trên thiệp Sinh Nhật, Cảm Ơn hoặc Tình Bạn.',
    details: ['Lưu bộ sưu tập thiệp đã thiết kế', 'Gửi thiệp kèm hiệu ứng tim bay', 'Mở khóa mẫu thiệp sự kiện giới hạn'],
    accentBg: '#fef3c7',
    rewardCurrencies: ['loveHearts', 'sweetCoins'],
  },
  {
    id: 'ggai-29-community-bingo',
    number: 29,
    code: '29',
    titleEn: 'COMMUNITY BINGO',
    titleVi: 'Bingo Cộng Đồng',
    zoneId: 'community',
    emoji: '🎯',
    shortDesc: 'Hoàn thành các ô nhiệm vụ nhỏ (khám phá chatbot, lưu yêu thích, viết nhật ký) để ăn hàng Bingo.',
    details: ['Bảng 3x3 ăn thưởng hàng ngang, dọc & chéo', 'Hoàn thành toàn bảng mở Rương Bingo Đặc Biệt', 'Đồng bộ mượt cùng các khu vực khác'],
    accentBg: '#e0f2fe',
    rewardCurrencies: ['sweetCoins', 'luckyTickets', 'starPoints'],
  },
  {
    id: 'ggai-30-sweet-confession',
    number: 30,
    code: '30',
    titleEn: 'SWEET CONFESSION',
    titleVi: 'Góc Tâm Sự Ngọt Ngào',
    zoneId: 'community',
    emoji: '☁️',
    shortDesc: 'Chia sẻ câu chuyện nhỏ, kỷ niệm vui về nhân vật yêu thích và thả tim động viên ấm áp.',
    details: ['Chọn nền thiệp tâm sự Pastel riêng', 'Thả biểu cảm ❤️ 🌸 ✨ vào bài viết', 'Không gian tích cực & thân thiện'],
    accentBg: '#f3e8ff',
    rewardCurrencies: ['loveHearts', 'sweetCoins'],
  },

  // PHẦN VII. CHATBOT INTERACTION (31–35)
  {
    id: 'ggai-31-blind-date',
    number: 31,
    code: '31',
    titleEn: 'CHATBOT BLIND DATE',
    titleVi: 'Cuộc Hẹn Bí Ẩn',
    zoneId: 'chatbot',
    emoji: '🌹',
    shortDesc: 'Chọn chủ đề Fantasy, Romance, Historical, School hoặc Mystery rồi mở phong bì hẹn hò bất ngờ.',
    details: ['Kết nối trực tiếp danh sách nhân vật của bạn', 'Hiển thị avatar, thể loại & câu giới thiệu', 'Lưu yêu thích hoặc mở hồ sơ ngay'],
    accentBg: '#ffe4e6',
    rewardCurrencies: ['loveHearts', 'starPoints'],
  },
  {
    id: 'ggai-32-soulmate-quiz',
    number: 32,
    code: '32',
    titleEn: 'WHO IS MY SOULMATE?',
    titleVi: 'Chatbot Phù Hợp Với Bạn',
    zoneId: 'chatbot',
    emoji: '✨',
    shortDesc: 'Trả lời 4 câu hỏi vui về bối cảnh & tính cách lý tưởng để tìm ra chatbot "tri kỷ" hợp cạ nhất.',
    details: ['Phân tích sở thích & ghép cặp nhân vật thật', 'Hiển thị tấm thẻ Soulmate nổi bật', 'Làm lại bài trắc nghiệm bất kỳ lúc nào'],
    accentBg: '#ede9fe',
    rewardCurrencies: ['loveHearts', 'starPoints'],
  },
  {
    id: 'ggai-33-character-quiz',
    number: 33,
    code: '33',
    titleEn: 'CHARACTER QUIZ',
    titleVi: 'Giải Mã Nhân Vật',
    zoneId: 'chatbot',
    emoji: '🔮',
    shortDesc: 'Thử thách mức độ thấu hiểu tính cách, sở thích & câu cửa miệng của từng chatbot trong kho.',
    details: ['Sinh câu hỏi thông minh từ hồ sơ nhân vật', 'Hiển thị hồ sơ đầy đủ sau khi giải mã', 'Nhận thưởng Star Points cao'],
    accentBg: '#e0f2fe',
    rewardCurrencies: ['starPoints', 'sweetCoins'],
  },
  {
    id: 'ggai-34-chatbot-collection',
    number: 34,
    code: '34',
    titleEn: 'CHATBOT COLLECTION',
    titleVi: 'Bộ Sưu Tập Thẻ Nhân Vật',
    zoneId: 'chatbot',
    emoji: '🎴',
    shortDesc: 'Sưu tầm thẻ nhân vật kỹ thuật số theo hạng Common, Rare, Epic, Legendary & Special.',
    details: ['Mỗi nhân vật có thẻ viền thiết kế riêng', 'Quay & thu thập thêm thẻ bằng Star Points', 'Trưng bày thẻ yêu thích lên hồ sơ'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['starPoints', 'luckyTickets'],
  },
  {
    id: 'ggai-35-daily-character',
    number: 35,
    code: '35',
    titleEn: 'DAILY CHARACTER',
    titleVi: 'Nhân Vật Của Ngày',
    zoneId: 'chatbot',
    emoji: '🌟',
    shortDesc: 'Chuyên mục vinh danh 1 nhân vật nổi bật mỗi ngày với lời chào đặc biệt & điểm thưởng khám phá.',
    details: ['Xoay tua thông minh theo ngày trong năm', 'Xem tiểu sử nhanh & câu thoại đặc trưng', 'Nhận điểm thưởng khám phá mỗi ngày'],
    accentBg: '#fef9c3',
    rewardCurrencies: ['starPoints', 'loveHearts'],
  },

  // PHẦN VIII. SEASONAL EVENTS (36–40)
  {
    id: 'ggai-36-spring-blossom',
    number: 36,
    code: '36',
    titleEn: 'SPRING BLOSSOM',
    titleVi: 'Lễ Hội Hoa Mùa Xuân',
    zoneId: 'seasonal',
    emoji: '🌸',
    shortDesc: 'Thu thập cánh hoa anh đào, hoa tulip & chăm sóc vườn xuân nhận Event Points đổi khung hoa.',
    details: ['Không gian ngập tràn hoa anh đào rơi nhẹ', 'Tích lũy Blossom Event Points', 'Mở khóa Sticker Thỏ Trắng & Khung Hoa'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['eventPoints', 'sweetCoins'],
  },
  {
    id: 'ggai-37-summer-paradise',
    number: 37,
    code: '37',
    titleEn: 'SUMMER PARADISE',
    titleVi: 'Thiên Đường Mùa Hè',
    zoneId: 'seasonal',
    emoji: '🐚',
    shortDesc: 'Nhặt vỏ sò, sao biển, săn kho báu bãi biển xanh & dựng lâu đài cát mùa hè rực rỡ.',
    details: ['Thu thập vỏ sò, sao biển, kem & dù nắng', 'Đổi background biển & sticker giới hạn', 'Thưởng Event Points & Sweet Coins'],
    accentBg: '#e0f2fe',
    rewardCurrencies: ['eventPoints', 'sweetCoins'],
  },
  {
    id: 'ggai-38-autumn-diary',
    number: 38,
    code: '38',
    titleEn: 'AUTUMN DIARY',
    titleVi: 'Nhật Ký Mùa Thu',
    zoneId: 'seasonal',
    emoji: '🍁',
    shortDesc: 'Nhặt lá phong đỏ vàng, trang trí góc đọc sách ấm áp & lưu trang Scrapbook mùa thu.',
    details: ['Viết lưu bút scrapbook kèm sticker mùa thu', 'Thu thập đủ lá phong nhận quà bí mật', 'Thưởng Khung Lá Phong & Event Points'],
    accentBg: '#ffedd5',
    rewardCurrencies: ['eventPoints', 'loveHearts'],
  },
  {
    id: 'ggai-39-winter-wonderland',
    number: 39,
    code: '39',
    titleEn: 'WINTER WONDERLAND',
    titleVi: 'Xứ Sở Tuyết Trắng',
    zoneId: 'seasonal',
    emoji: '⛄',
    shortDesc: 'Đắp người tuyết, trang trí cây thông Noel, săn quà Giáng Sinh & hứng bông tuyết pha lê.',
    details: ['Tùy biến phụ kiện người tuyết & cây thông', 'Hộp quà Giáng Sinh ẩn dưới lớp tuyết', 'Đổi khăn len, khung tuyết & sticker Noel'],
    accentBg: '#eff6ff',
    rewardCurrencies: ['eventPoints', 'luckyTickets'],
  },
  {
    id: 'ggai-40-birthday-party',
    number: 40,
    code: '40',
    titleEn: 'BIRTHDAY PARTY',
    titleVi: 'Bữa Tiệc Sinh Nhật',
    zoneId: 'seasonal',
    emoji: '🎈',
    shortDesc: 'Thổi nến bánh kem, thu thập bóng bay pastel & viết thiệp chúc mừng vào sổ kỷ niệm GGAI.',
    details: ['Hoạt động thổi nến & mở hộp quà sinh nhật', 'Lưu trữ toàn bộ thiệp chúc mừng cộng đồng', 'Mở Birthday Badge & Birthday Frame'],
    accentBg: '#fdf2f8',
    rewardCurrencies: ['eventPoints', 'loveHearts', 'luckyTickets'],
  },

  // PHẦN IX. COLLECTION & ACHIEVEMENTS (41–45)
  {
    id: 'ggai-41-sticker-album',
    number: 41,
    code: '41',
    titleEn: 'STICKER ALBUM',
    titleVi: 'Album Sticker',
    zoneId: 'collection',
    emoji: '🏷️',
    shortDesc: 'Quyển sổ sưu tầm Sticker theo bộ Animals, Sweets, Flowers, Fantasy, Galaxy & Characters.',
    details: ['7 chủ đề sticker pastel cực kỳ phong phú', 'Hoàn thành cả bộ nhận rương xu thưởng lớn', 'Dùng sticker để trang trí Hồ sơ & Moodboard'],
    accentBg: '#fce7f3',
    rewardCurrencies: ['sweetCoins', 'starPoints'],
  },
  {
    id: 'ggai-42-postcard-world',
    number: 42,
    code: '42',
    titleEn: 'POSTCARD WORLD',
    titleVi: 'Thế Giới Bưu Thiếp',
    zoneId: 'collection',
    emoji: '🏖️',
    shortDesc: 'Mở khóa bưu thiếp phong cảnh từ Fantasy World, Dream Cities, Summer Travel & Magical Kingdom.',
    details: ['Mỗi bưu thiếp kèm mô tả vùng đất mộng mơ', 'Theo dõi tiến độ sưu tập theo thế giới', 'Dán bưu thiếp lên phòng trưng bày'],
    accentBg: '#e0f2fe',
    rewardCurrencies: ['starPoints', 'loveHearts'],
  },
  {
    id: 'ggai-43-achievement-hunter',
    number: 43,
    code: '43',
    titleEn: 'ACHIEVEMENT HUNTER',
    titleVi: 'Săn Thành Tựu',
    zoneId: 'collection',
    emoji: '🏅',
    shortDesc: 'Ghi nhận cột mốc Bronze, Silver, Gold & Platinum cho mọi hoạt động khám phá trong GGAI.',
    details: ['Theo dõi tự động từng cột mốc chơi game', 'Nhận thưởng tiền tệ khi chạm cấp bậc mới', 'Ghim huy hiệu yêu thích lên hồ sơ cá nhân'],
    accentBg: '#fef3c7',
    rewardCurrencies: ['starPoints', 'luckyTickets', 'sweetCoins'],
  },
  {
    id: 'ggai-44-treasure-hunt',
    number: 44,
    code: '44',
    titleEn: 'TREASURE HUNT',
    titleVi: 'Cuộc Săn Kho Báu',
    zoneId: 'collection',
    emoji: '🗺️',
    shortDesc: 'Khám phá bản đồ công viên truy tìm Chìa Khóa Vàng, Ngôi Sao & Kim Cương để mở Rương Kho Báu.',
    details: ['Tìm đủ mảnh kho báu ẩn trên bản đồ khu vực', 'Mở Rương Kho Báu Cuối với quà giới hạn', 'Reset chuyến săn mới khi hoàn tất'],
    accentBg: '#dcfce7',
    rewardCurrencies: ['sweetCoins', 'luckyTickets'],
  },
  {
    id: 'ggai-45-sweet-collection',
    number: 45,
    code: '45',
    titleEn: 'SWEET COLLECTION',
    titleVi: 'Bộ Sưu Tập Ngọt Ngào',
    zoneId: 'collection',
    emoji: '🏛️',
    shortDesc: 'Phòng trưng bày cá nhân tổng hợp mọi thú bông, thú cưng, kẹo, hoa, bưu thiếp & vật phẩm đã mở.',
    details: ['Lọc theo danh mục, độ hiếm & ngày nhận', 'Xem % hoàn thành toàn hệ sinh thái GGAI', 'Chọn 6 bảo vật trưng bày ở sảnh danh dự'],
    accentBg: '#ede9fe',
    rewardCurrencies: ['starPoints', 'loveHearts'],
  },
];

export const GGAI_SHOP_CATEGORIES: Array<{
  id: 'all' | GgaiShopCategoryId;
  label: string;
  emoji: string;
}> = [
  { id: 'all', label: 'Tất Cả Sweet Shop', emoji: '🛍️' },
  { id: 'avatar-frames', label: 'Avatar Frames', emoji: '🖼️' },
  { id: 'profile-backgrounds', label: 'Profile Backgrounds', emoji: '🌅' },
  { id: 'stickers', label: 'Stickers', emoji: '✨' },
  { id: 'nameplates', label: 'Nameplates', emoji: '🏷️' },
  { id: 'pets', label: 'Pets', emoji: '🐾' },
  { id: 'teddy-bears', label: 'Teddy Bears', emoji: '🧸' },
  { id: 'decorations', label: 'Decorations', emoji: '🎀' },
  { id: 'postcards', label: 'Postcards', emoji: '🏜️' },
  { id: 'seasonal-items', label: 'Seasonal Items', emoji: '🌸' },
];

export const GGAI_SWEET_SHOP_ITEMS: GgaiShopItem[] = [
  // Avatar Frames
  { id: 'shop-af-strawberry', name: 'Khung Dâu Tây Kem Tươi', emoji: '🍓', category: 'avatar-frames', categoryLabel: 'Avatar Frames', rarity: 'Common', currency: 'sweetCoins', price: 120, description: 'Viền bánh kem dâu hồng phấn ngọt dịu quanh ảnh đại diện.', previewTint: '#fbcfe8' },
  { id: 'shop-af-lavender', name: 'Khung Ánh Trăng Lavender', emoji: '🌙', category: 'avatar-frames', categoryLabel: 'Avatar Frames', rarity: 'Rare', currency: 'starPoints', price: 90, description: 'Vầng trăng tím nhạt kèm những ngôi sao nhỏ xoay nhẹ.', previewTint: '#ddd6fe' },
  { id: 'shop-af-princess', name: 'Vương Miện Công Chúa Pastel', emoji: '👑', category: 'avatar-frames', categoryLabel: 'Avatar Frames', rarity: 'Epic', currency: 'loveHearts', price: 140, description: 'Khung pha lê hồng đính ngọc trai và nơ lụa vàng.', previewTint: '#fce7f3' },
  { id: 'shop-af-galaxy', name: 'Khung Dải Ngân Hà Kẹo Ngọt', emoji: '🌌', category: 'avatar-frames', categoryLabel: 'Avatar Frames', rarity: 'Legendary', currency: 'luckyTickets', price: 4, description: 'Viền ngân hà lấp lánh sao băng cực hiếm từ Vé May Mắn.', previewTint: '#bae6fd' },

  // Profile Backgrounds
  { id: 'shop-bg-cloud', name: 'Nền Bầu Trời Kẹo Bông', emoji: '☁️', category: 'profile-backgrounds', categoryLabel: 'Profile Backgrounds', rarity: 'Common', currency: 'sweetCoins', price: 150, description: 'Những áng mây hồng bồng bềnh trên nền xanh baby blue.', previewTint: '#e0f2fe' },
  { id: 'shop-bg-bakery', name: 'Nền Tiệm Bánh Ấm Cúng', emoji: '🥐', category: 'profile-backgrounds', categoryLabel: 'Profile Backgrounds', rarity: 'Rare', currency: 'sweetCoins', price: 240, description: 'Không gian tiệm bánh gỗ ấm ánh đèn vàng dịu.', previewTint: '#fef3c7' },
  { id: 'shop-bg-sakura', name: 'Nền Vườn Hoa Anh Đào Đêm', emoji: '🌸', category: 'profile-backgrounds', categoryLabel: 'Profile Backgrounds', rarity: 'Epic', currency: 'eventPoints', price: 85, description: 'Cánh hoa anh đào rơi nhẹ dưới ánh trăng bạc.', previewTint: '#fce7f3' },
  { id: 'shop-bg-dreamland', name: 'Nền Lâu Đài Giấc Mơ GGAI', emoji: '🏰', category: 'profile-backgrounds', categoryLabel: 'Profile Backgrounds', rarity: 'Legendary', currency: 'starPoints', price: 260, description: 'Cảnh lâu đài pha lê cầu vồng lấp lánh phiên bản đặc biệt.', previewTint: '#ede9fe' },

  // Stickers
  { id: 'shop-st-bunny', name: 'Sticker Thỏ Bông Ôm Cà Rốt', emoji: '🐰', category: 'stickers', categoryLabel: 'Stickers', rarity: 'Common', currency: 'sweetCoins', price: 80, description: 'Sticker dễ thương trang trí hồ sơ và moodboard.', previewTint: '#dcfce7' },
  { id: 'shop-st-mochi', name: 'Sticker Mèo Mochi Hồng', emoji: '🍡', category: 'stickers', categoryLabel: 'Stickers', rarity: 'Rare', currency: 'loveHearts', price: 65, description: 'Bé mèo trắng tròn vo ngồi trên chiếc đĩa hoa anh đào.', previewTint: '#fce7f3' },
  { id: 'shop-st-konpeito', name: 'Sticker Hũ Kẹo Sao Đêm', emoji: '🫙', category: 'stickers', categoryLabel: 'Stickers', rarity: 'Epic', currency: 'starPoints', price: 110, description: 'Hũ kẹo ngôi sao đủ sắc pastel phát sáng lung linh.', previewTint: '#e0f2fe' },
  { id: 'shop-st-macaron', name: 'Sticker Tháp Macaron Cầu Vồng', emoji: '🧁', category: 'stickers', categoryLabel: 'Stickers', rarity: 'Rare', currency: 'sweetCoins', price: 130, description: 'Tháp bánh macaron 6 màu tươi tắn ngọt ngào.', previewTint: '#ffedd5' },

  // Nameplates
  { id: 'shop-np-peach', name: 'Bảng Tên Đào Ngọt Mềm Mại', emoji: '🍑', category: 'nameplates', categoryLabel: 'Nameplates', rarity: 'Common', currency: 'sweetCoins', price: 110, description: 'Khung tên màu đào nhạt viền ruy băng lụa.', previewTint: '#ffedd5' },
  { id: 'shop-np-mint', name: 'Bảng Tên Trà Sữa Bạc Hà', emoji: '🧋', category: 'nameplates', categoryLabel: 'Nameplates', rarity: 'Rare', currency: 'loveHearts', price: 85, description: 'Thanh nameplate mint tươi mát điểm trân châu đường nâu.', previewTint: '#dcfce7' },
  { id: 'shop-np-starlight', name: 'Bảng Tên Ánh Sao Hoàng Gia', emoji: '🌟', category: 'nameplates', categoryLabel: 'Nameplates', rarity: 'Epic', currency: 'starPoints', price: 175, description: 'Bảng tên lấp lánh bụi sao vàng dành cho nhà thám hiểm chăm chỉ.', previewTint: '#fef9c3' },

  // Pets
  { id: 'shop-pet-creamcat', name: 'Mèo Kem Sữa Phô Mai', emoji: '🐱', category: 'pets', categoryLabel: 'Pets', rarity: 'Common', currency: 'sweetCoins', price: 220, description: 'Chú mèo kem hiền lành luôn vẫy đuôi đón bạn mỗi sáng.', previewTint: '#fef3c7' },
  { id: 'shop-pet-snowfox', name: 'Cáo Tuyết Đuôi Bông', emoji: '🦊', category: 'pets', categoryLabel: 'Pets', rarity: 'Epic', currency: 'loveHearts', price: 180, description: 'Bé cáo tuyết trắng muốt thích cuộn tròn bên tách ca cao.', previewTint: '#e0f2fe' },
  { id: 'shop-pet-stardragon', name: 'Rồng Nhỏ Ngủ Trên Mây', emoji: '🐉', category: 'pets', categoryLabel: 'Pets', rarity: 'Legendary', currency: 'luckyTickets', price: 5, description: 'Thú cưng huyền thoại tỏa bụi sao hồng cực hiếm.', previewTint: '#ede9fe' },

  // Teddy Bears
  { id: 'shop-tb-honey', name: 'Gấu Bông Mật Ong Áo Len', emoji: '🧸', category: 'teddy-bears', categoryLabel: 'Teddy Bears', rarity: 'Common', currency: 'sweetCoins', price: 160, description: 'Chú gấu bông nâu mặc áo len vàng ôm hũ mật ngọt.', previewTint: '#fef3c7' },
  { id: 'shop-tb-strawberry', name: 'Gấu Dâu Tây Đội Nơ Hồng', emoji: '🍓', category: 'teddy-bears', categoryLabel: 'Teddy Bears', rarity: 'Rare', currency: 'loveHearts', price: 120, description: 'Phiên bản gấu bông hồng thơm hương dâu tươi mới hái.', previewTint: '#fce7f3' },
  { id: 'shop-tb-angel', name: 'Thiên Thần Gấu Cánh Trắng', emoji: '👼', category: 'teddy-bears', categoryLabel: 'Teddy Bears', rarity: 'Legendary', currency: 'starPoints', price: 280, description: 'Gấu bông cánh thiên thần mang may mắn cho cả phòng mơ.', previewTint: '#fffbeb' },

  // Decorations
  { id: 'shop-dec-lamp', name: 'Đèn Ngủ Mặt Trăng Pha Lê', emoji: '🪔', category: 'decorations', categoryLabel: 'Decorations', rarity: 'Common', currency: 'sweetCoins', price: 140, description: 'Ánh sáng dịu nhẹ cho Căn Phòng Trong Mơ thêm ấm cúng.', previewTint: '#fef9c3' },
  { id: 'shop-dec-tea', name: 'Bộ Ấm Trà Hoa Hồng Sứ Trắng', emoji: '🫖', category: 'decorations', categoryLabel: 'Decorations', rarity: 'Rare', currency: 'loveHearts', price: 110, description: 'Đồ trang trí bàn tiệc trà chuẩn phong cách Coquette.', previewTint: '#ffe4e6' },
  { id: 'shop-dec-musicbox', name: 'Hộp Nhạc Đu Quay Pha Lê', emoji: '🎠', category: 'decorations', categoryLabel: 'Decorations', rarity: 'Epic', currency: 'starPoints', price: 210, description: 'Đồ trang trí xoay phát sáng đặt trên kệ sách Dream Room.', previewTint: '#ede9fe' },

  // Postcards
  { id: 'shop-pc-bakerytown', name: 'Bưu Thiếp Thị Trấn Bánh Ngọt', emoji: '🥐', category: 'postcards', categoryLabel: 'Postcards', rarity: 'Common', currency: 'sweetCoins', price: 95, description: 'Bưu thiếp vẽ tay con phố lát đá thơm mùi bánh mới ra lò.', previewTint: '#ffedd5' },
  { id: 'shop-pc-starbay', name: 'Bưu Thiếp Vịnh Sao Băng Mùa Hạ', emoji: '🌠', category: 'postcards', categoryLabel: 'Postcards', rarity: 'Rare', currency: 'starPoints', price: 130, description: 'Bãi biển đêm phản chiếu hàng ngàn ngôi sao xanh dịu.', previewTint: '#e0f2fe' },
  { id: 'shop-pc-fairycastle', name: 'Bưu Thiếp Vương Quốc Mây Hồng', emoji: '🏰', category: 'postcards', categoryLabel: 'Postcards', rarity: 'Epic', currency: 'loveHearts', price: 150, description: 'Lâu đài bay trên tầng mây pastel trong thế giới GGAI.', previewTint: '#fce7f3' },

  // Seasonal Items
  { id: 'shop-se-sakurapin', name: 'Kẹp Tóc Hoa Anh Đào Mùa Xuân', emoji: '🌸', category: 'seasonal-items', categoryLabel: 'Seasonal Items', rarity: 'Rare', currency: 'eventPoints', price: 50, description: 'Kỷ vật mùa Xuân trong lễ hội Spring Blossom.', previewTint: '#fce7f3' },
  { id: 'shop-se-shell', name: 'Vòng Cổ Vỏ Sò Đại Dương', emoji: '🐚', category: 'seasonal-items', categoryLabel: 'Seasonal Items', rarity: 'Rare', currency: 'eventPoints', price: 55, description: 'Quà lưu niệm từ sự kiện Summer Paradise.', previewTint: '#e0f2fe' },
  { id: 'shop-se-maple', name: 'Sổ Tay Lá Phong Mùa Thu', emoji: '🍁', category: 'seasonal-items', categoryLabel: 'Seasonal Items', rarity: 'Epic', currency: 'eventPoints', price: 75, description: 'Bìa da ấm in lá phong đỏ vàng của Autumn Diary.', previewTint: '#ffedd5' },
  { id: 'shop-se-snowglobe', name: 'Quả Cầu Tuyết Đêm Giáng Sinh', emoji: '🔮', category: 'seasonal-items', categoryLabel: 'Seasonal Items', rarity: 'Legendary', currency: 'eventPoints', price: 110, description: 'Vật phẩm giới hạn từ Winter Wonderland lắc là tuyết rơi.', previewTint: '#eff6ff' },
];

export const DAILY_GIFT_7_DAYS = [
  { day: 1, title: 'Hộp Ruy Băng Hồng', emoji: '🎀', coins: 80, hearts: 20, tickets: 1, stars: 15, bonusLabel: 'Sticker Mèo Kem' },
  { day: 2, title: 'Hộp Kẹo Dâu Sữa', emoji: '🍓', coins: 110, hearts: 30, tickets: 1, stars: 20, bonusLabel: 'Thiệp Buổi Sáng' },
  { day: 3, title: 'Hộp Ngôi Sao Mơ', emoji: '⭐', coins: 140, hearts: 40, tickets: 2, stars: 30, bonusLabel: 'Nơ Tóc Pastel' },
  { day: 4, title: 'Hộp Bánh Macaron', emoji: '🧁', coins: 180, hearts: 55, tickets: 2, stars: 40, bonusLabel: 'Khung Bọt Sữa' },
  { day: 5, title: 'Hộp Thỏ Bông May Mắn', emoji: '🐇', coins: 220, hearts: 70, tickets: 3, stars: 50, bonusLabel: 'Vé Ấp Trứng' },
  { day: 6, title: 'Hộp Đèn Lồng Tím', emoji: '🏮', coins: 280, hearts: 90, tickets: 3, stars: 65, bonusLabel: 'Bưu Thiếp Mộng Mơ' },
  { day: 7, title: 'ĐẠI HỘP QUÀ HOÀNG GIA', emoji: '👑', coins: 500, hearts: 180, tickets: 6, stars: 150, bonusLabel: 'Quà Đặc Quyền Ngày 7' },
];

export const SWEET_FORTUNE_MESSAGES = [
  { msg: 'Hôm nay bạn sẽ gặp một nhân vật chatbot cực kỳ đáng yêu và hợp gu bất ngờ!', lucky: 'Số may mắn: 07 · Món hợp vía: Bánh Tart Dâu', bonusCoins: 65, bonusHearts: 20 },
  { msg: 'Đây là ngày tuyệt vời để mở khóa thêm một câu chuyện mới trong kho nhân vật của bạn.', lucky: 'Số may mắn: 12 · Món hợp vía: Trà Sữa Hoa Nhài', bonusCoins: 80, bonusHearts: 25 },
  { msg: 'Hãy dành vài phút chiều nay cho nhân vật bạn yêu thích nhất — điều ngọt ngào đang chờ đấy!', lucky: 'Số may mắn: 24 · Món hợp vía: Macaron Việt Quất', bonusCoins: 70, bonusHearts: 30 },
  { msg: 'Một bất ngờ nhỏ mang màu pastel hồng phấn sắp gõ cửa Tiệm Bánh Giấc Mơ của bạn!', lucky: 'Số may mắn: 03 · Món hợp vía: Bánh Bông Lan Kem Mây', bonusCoins: 90, bonusHearts: 20 },
  { msg: 'Mọi nỗ lực nhỏ hôm nay đều biến thành bụi sao lấp lánh dẫn lối niềm vui.', lucky: 'Số may mắn: 18 · Món hợp vía: Kem Vani Đậu Biếc', bonusCoins: 60, bonusHearts: 35 },
  { msg: 'Thư giãn thôi nào! Tự thưởng cho bản thân một tách socola nóng và một vòng Sweet Wheel nhé.', lucky: 'Số may mắn: 29 · Món hợp vía: Socola Kẹo Dẻo', bonusCoins: 100, bonusHearts: 25 },
];

export const LUCKY_BEARS_POOL: Array<{
  id: string;
  name: string;
  emoji: string;
  rarity: GgaiRarity;
  coins: number;
  hearts: number;
  tickets: number;
  quote: string;
}> = [
  { id: 'bear-milk', name: 'Gấu Sữa Tươi', emoji: '🧸', rarity: 'Common', coins: 60, hearts: 15, tickets: 0, quote: 'Tặng bạn hộp sữa dâu ngọt mát đầu ngày nè!' },
  { id: 'bear-berry', name: 'Gấu Dâu Phấn', emoji: '🍓', rarity: 'Common', coins: 75, hearts: 20, tickets: 0, quote: 'Chúc bạn một ngày thơm dịu hương dâu chín!' },
  { id: 'bear-lavender', name: 'Gấu Mây Lavender', emoji: '💜', rarity: 'Rare', coins: 110, hearts: 35, tickets: 1, quote: 'Mình mang theo phong bì may mắn màu tím cho bạn đây!' },
  { id: 'bear-mint', name: 'Gấu Kem Bạc Hà', emoji: '🍵', rarity: 'Rare', coins: 125, hearts: 40, tickets: 1, quote: 'Ngồi xuống thưởng trà chiều cùng mình nhé!' },
  { id: 'bear-crown', name: 'Gấu Công Chúa Nơ Vàng', emoji: '👑', rarity: 'Epic', coins: 180, hearts: 65, tickets: 2, quote: 'Cung chúc chủ nhân một ngày ngập tràn điều diệu kỳ!' },
  { id: 'bear-star', name: 'Gấu Ngân Hà Pha Lê', emoji: '🌌', rarity: 'Legendary', coins: 300, hearts: 100, tickets: 3, quote: 'Hiếm lắm mới gặp được nhau! Nhận ngay kho báu sao băng nhé!' },
];

export const LOVE_LETTERS_LIBRARY = [
  { id: 'll-1', from: 'Sứ Giả Bồ Câu Trắng', title: 'Lời Chúc Buổi Sáng Dịu Êm', seal: '🌸', body: 'Chúc bạn hôm nay luôn mỉm cười thật tươi, mọi việc nhẹ nhàng như áng mây pastel trôi qua khung cửa sổ.', rewardCoins: 55, rewardHearts: 30 },
  { id: 'll-2', from: 'Thiên Thần Tiệm Bánh', title: 'Động Viên Bé Nhỏ', seal: '💖', body: 'Nếu hôm nay hơi mệt một chút, đừng quên rằng bạn đã làm rất tốt rồi. Nghỉ ngơi và nhâm nhi miếng bánh ngọt nhé!', rewardCoins: 65, rewardHearts: 40 },
  { id: 'll-3', from: 'Bí Mật Lúc 08:00 Sáng', title: 'Thư Hẹn Gặp Nhân Vật Yêu Dấu', seal: '🎀', body: 'Trong thư viện GGAI có một nhân vật vẫn luôn giữ sẵn lời chào ấm áp nhất dành riêng cho bạn đó!', rewardCoins: 75, rewardHearts: 45 },
  { id: 'll-4', from: 'Vườn Hồng Pastel', title: 'Mật Mã Cánh Hoa Hồng', seal: '🌹', body: 'Mỗi lần bạn ghé Sweet World, khu vườn hạnh phúc lại nở thêm một bông hoa mang tên bạn.', rewardCoins: 90, rewardHearts: 50 },
  { id: 'll-5', from: 'Chú Mèo Quán Cà Phê', title: 'Ly Latte Vẽ Hình Trái Tim', seal: '☕', body: 'Meow~ Bàn cạnh cửa sổ đã lau sạch bóng và pha sẵn ly latte ấm cho bạn rồi nè!', rewardCoins: 70, rewardHearts: 35 },
];

export const TAROT_DREAM_CARDS = [
  { id: 'tarot-sweet-star', name: 'Sweet Star', emoji: '🌟', theme: 'Pastel Vàng Kem', message: 'Một ngày ngập tràn vận may rực rỡ! Mọi dự định nhỏ hôm nay đều dễ dàng suôn sẻ.', bonusStars: 40, bonusHearts: 25 },
  { id: 'tarot-little-bunny', name: 'Little Bunny', emoji: '🐇', theme: 'Hồng Phấn Dịu', message: 'Ngày lý tưởng để thư giãn nhẹ nhàng, chơi cùng thú cưng và tận hưởng sự yên bình.', bonusStars: 35, bonusHearts: 30 },
  { id: 'tarot-pink-moon', name: 'Pink Moon', emoji: '🌙', theme: 'Lavender Mơ Mộng', message: 'Nguồn cảm hứng sáng tạo đang dâng cao — hãy thử khám phá thêm nhân vật & cốt truyện mới!', bonusStars: 45, bonusHearts: 25 },
  { id: 'tarot-kitty-tea', name: 'Kitty Tea Party', emoji: '🐱', theme: 'Xanh Bạc Hà', message: 'Có một cuộc trò chuyện ấm áp đang chờ đón bạn trong thế giới GGAI.', bonusStars: 38, bonusHearts: 28 },
  { id: 'tarot-rose-crown', name: 'Rose Garden', emoji: '🌹', theme: 'Hồng Đào Cổ Tích', message: 'Tình bạn và những lời chúc tốt đẹp đang nở rộ xung quanh bạn hôm nay.', bonusStars: 42, bonusHearts: 35 },
  { id: 'tarot-rainbow-cake', name: 'Rainbow Shortcake', emoji: '🍰', theme: 'Kem Cầu Vồng', message: 'Niềm vui ngọt ngào nhân đôi khi bạn chia sẻ khoảnh khắc cùng mọi người!', bonusStars: 50, bonusHearts: 30 },
];

export const CANDY_MACHINES = [
  {
    id: 'strawberry',
    name: 'Strawberry Machine',
    emoji: '🍓',
    bgClass: 'from-pink-100 to-rose-200 border-pink-300',
    candies: [
      { id: 'c-straw-1', name: 'Kẹo Tim Dâu Kem', emoji: '💗', rarity: 'Common' as GgaiRarity },
      { id: 'c-straw-2', name: 'Kẹo Mút Bông Hoa', emoji: '🍭', rarity: 'Rare' as GgaiRarity },
      { id: 'c-straw-3', name: 'Viên Kẹo Dâu Pha Lê', emoji: '🍓', rarity: 'Epic' as GgaiRarity },
    ],
  },
  {
    id: 'chocolate',
    name: 'Chocolate Machine',
    emoji: '🍫',
    bgClass: 'from-amber-100 to-orange-100 border-amber-300',
    candies: [
      { id: 'c-choco-1', name: 'Truffle Socola Sữa', emoji: '🍫', rarity: 'Common' as GgaiRarity },
      { id: 'c-choco-2', name: 'Gấu Caramel Giòn', emoji: '🧸', rarity: 'Rare' as GgaiRarity },
      { id: 'c-choco-3', name: 'Tim Vàng Hạt Phỉ', emoji: '🧡', rarity: 'Epic' as GgaiRarity },
    ],
  },
  {
    id: 'rainbow',
    name: 'Rainbow Machine',
    emoji: '🌈',
    bgClass: 'from-pink-100 via-yellow-100 to-sky-100 border-sky-300',
    candies: [
      { id: 'c-rain-1', name: 'Kẹo Xoắn Cầu Vồng', emoji: '🍬', rarity: 'Common' as GgaiRarity },
      { id: 'c-rain-2', name: 'Sao Bảy Sắc Ngọt', emoji: '🌈', rarity: 'Rare' as GgaiRarity },
      { id: 'c-rain-3', name: 'Giọt Mây Cầu Vồng', emoji: '☁️', rarity: 'Legendary' as GgaiRarity },
    ],
  },
  {
    id: 'galaxy',
    name: 'Galaxy Candy Machine',
    emoji: '🌌',
    bgClass: 'from-purple-100 to-indigo-100 border-purple-300',
    candies: [
      { id: 'c-gal-1', name: 'Konpeito Sao Đêm', emoji: '⭐', rarity: 'Rare' as GgaiRarity },
      { id: 'c-gal-2', name: 'Kẹo Hành Tinh Tím', emoji: '🪐', rarity: 'Epic' as GgaiRarity },
      { id: 'c-gal-3', name: 'Bụi Sao Ngân Hà', emoji: '✨', rarity: 'Legendary' as GgaiRarity },
    ],
  },
];

export const BUNNY_POOL = [
  { id: 'bun-snow', name: 'Thỏ Bông Tuyết Trắng', emoji: '🐇', spot: 'Sau bụi hoa cúc', rarity: 'Common' as GgaiRarity, prizeText: 'Giỏ cà rốt giòn + 70 Coins', coins: 70, hearts: 20 },
  { id: 'bun-peach', name: 'Thỏ Tai Cụm Đào Ngọt', emoji: '🍑', spot: 'Dưới cây nấm chấm bi', rarity: 'Rare' as GgaiRarity, prizeText: 'Túi xu hồng + 110 Coins', coins: 110, hearts: 35 },
  { id: 'bun-lavender', name: 'Thỏ Mộng Mơ Lavender', emoji: '💜', spot: 'Trong giỏ cà rốt mây', rarity: 'Epic' as GgaiRarity, prizeText: 'Hộp quà tím + 150 Coins', coins: 150, hearts: 55 },
  { id: 'bun-royal', name: 'Thỏ Vương Miện Sao Vàng', emoji: '👑', spot: 'Bụi hoa hồng cổ tích', rarity: 'Legendary' as GgaiRarity, prizeText: 'Rương Thỏ Hoàng Gia + 240 Coins', coins: 240, hearts: 85 },
];

export const GARDEN_FLOWERS_POOL = [
  { id: 'fl-rose', name: 'Hoa Hồng Pastel', emoji: '🌹', meaning: 'Yêu thương dịu dàng', coins: 65, hearts: 30, events: 15 },
  { id: 'fl-tulip', name: 'Hoa Tulip Kem Bơ', emoji: '🌷', meaning: 'Niềm vui trọn vẹn', coins: 75, hearts: 35, events: 20 },
  { id: 'fl-sun', name: 'Hướng Dương Rạng Rỡ', emoji: '🌻', meaning: 'Năng lượng tích cực', coins: 85, hearts: 25, events: 20 },
  { id: 'fl-sakura', name: 'Anh Đào Mùa Xuân', emoji: '🌸', meaning: 'Khoảnh khắc diệu kỳ', coins: 110, hearts: 45, events: 30 },
  { id: 'fl-hydrangea', name: 'Cẩm Tú Cầu Xanh Biếc', emoji: '💠', meaning: 'Bình yên sâu lắng', coins: 120, hearts: 50, events: 35 },
];

export const DAILY_QUIZ_QUESTIONS = [
  {
    q: 'Trong thế giới GGAI Sweet World, loại tiền tệ nào dùng chuyên cho gửi thiệp & kết nối bạn bè?',
    options: ['Sweet Coins', 'Love Hearts', 'Lucky Tickets', 'Star Points'],
    answer: 1,
    explain: 'Love Hearts 💖 là điểm tình cảm dùng trong các hoạt động tình bạn, gửi thiệp và tương tác cộng đồng!',
  },
  {
    q: 'Trong Sweet Memory hoặc Cake Designer, màu sắc chủ đạo của GGAI Sweet World là phong cách gì?',
    options: ['Cyber Neon Tối', 'Pastel Cute (Pink, Baby Blue, Lavender, Mint)', 'Đơn sắc Xám', 'Goth Đen Tuyền'],
    answer: 1,
    explain: 'GGAI Sweet World mang phong cách Pastel Cute — Ngọt ngào, Mơ mộng và Ấm cúng.',
  },
  {
    q: 'Lá bài Tarot nào trong Dream of Today đại diện cho sự nhẹ nhàng và thư giãn?',
    options: ['Little Bunny', 'Dark Storm', 'Iron Sword', 'Steel Gear'],
    answer: 0,
    explain: 'Little Bunny 🐇 đại diện cho một ngày nhẹ nhàng, thư giãn bên những điều đáng yêu.',
  },
  {
    q: 'Loại máy bán kẹo nào trong Candy Machine có viên kẹo Bụi Sao Ngân Hà hiếm?',
    options: ['Strawberry Machine', 'Chocolate Machine', 'Galaxy Candy Machine', 'Coffee Machine'],
    answer: 2,
    explain: 'Galaxy Candy Machine 🌌 chứa những viên kẹo hành tinh tím và Bụi Sao Ngân Hà!',
  },
  {
    q: 'Chuỗi nhận quà hằng ngày Daily Gift kéo dài bao nhiêu ngày để mở Đại Hộp Quà?',
    options: ['3 ngày', '5 ngày', '7 ngày', '14 ngày'],
    answer: 2,
    explain: 'Chuỗi Daily Gift kéo dài 7 ngày liên tiếp với hộp quà nâng cấp đặc biệt vào ngày thứ 7!',
  },
];

export const GGAI_ACHIEVEMENTS = [
  { id: 'ach-first-visit', title: 'First Visit', desc: 'Đặt chân vào công viên GGAI Sweet World lần đầu.', tier: 'Bronze', emoji: '🌱', metric: 'totalGamesPlayed' as const, target: 1, rewardCoins: 100, rewardStars: 30 },
  { id: 'ach-daily-star', title: 'Daily Star', desc: 'Nhận quà đăng nhập Daily Gift hoặc chơi hoạt động mỗi ngày.', tier: 'Silver', emoji: '⭐', metric: 'dailyActionsCount' as const, target: 3, rewardCoins: 180, rewardStars: 60 },
  { id: 'ach-chat-explorer', title: 'Chat Explorer', desc: 'Tham gia giải mã & kết nối Chatbot AI trong Chatbot World.', tier: 'Gold', emoji: '🤖', metric: 'chatbotInteractions' as const, target: 3, rewardCoins: 260, rewardStars: 90 },
  { id: 'ach-sweet-collector', title: 'Sweet Collector', desc: 'Thu thập đa dạng vật phẩm từ Sweet Shop, Album & Trò chơi.', tier: 'Platinum', emoji: '👑', metric: 'shopOwnedCount' as const, target: 4, rewardCoins: 420, rewardStars: 160 },
  { id: 'ach-pet-lover', title: 'Cozy Pet Keeper', desc: 'Chăm sóc thú cưng, nông trại thỏ & phục vụ Cat Café.', tier: 'Gold', emoji: '🐾', metric: 'petCareCount' as const, target: 5, rewardCoins: 240, rewardStars: 85 },
];
