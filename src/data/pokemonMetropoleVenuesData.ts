import type {
  PokemonUltimateCurrencyId,
  PokemonUltimateExpId,
  PokemonUltimateRarity,
} from './pokemonUltimateTypesAndCategories';

// ============================================================================
// 1. KHU VUI CHƠI POKÉMON (12 TRÒ CHƠI & GIAN HÀNG CARNIVAL)
// ============================================================================
export interface PokemonAmusementAttraction {
  id: string;
  name: string;
  zone: string;
  emoji: string;
  hostPokemonId: number;
  hostName: string;
  thrillLevel: 'Nhẹ Nhàng' | 'Vui Nhộn' | 'Cảm Giác Mạnh' | 'Lễ Hội Đỉnh Cao';
  rarity: PokemonUltimateRarity;
  ticketCost: number; // 0 = miễn phí / chỉ dùng xu nhỏ, thưởng lại nhiều hơn
  rewardCurrency: PokemonUltimateCurrencyId;
  rewardAmount: number;
  bonusTickets: number;
  expType: PokemonUltimateExpId;
  expAmount: number;
  description: string;
  winFlavor: string;
}

export const POKEMON_AMUSEMENT_ATTRACTIONS: PokemonAmusementAttraction[] = [
  {
    id: 'amu-ferris-sylveon',
    name: 'Vòng Đu Quay Mặt Trời Sylveon',
    zone: 'Quảng Trường Cổng Chào',
    emoji: '🎡',
    hostPokemonId: 700,
    hostName: 'Sylveon',
    thrillLevel: 'Nhẹ Nhàng',
    rarity: 'Rare',
    ticketCost: 0,
    rewardCurrency: 'festivalTickets',
    rewardAmount: 360,
    bonusTickets: 120,
    expType: 'trainerExp',
    expAmount: 240,
    description: 'Cabin kính hồng pastel xoay chậm lên độ cao 120m ngắm trọn 6 lục địa và đại dương ánh sáng.',
    winFlavor: 'Khoảnh khắc cabin dừng ở đỉnh cao nhất, cầu vồng đôi xuất hiện ngay trước cửa kính!',
  },
  {
    id: 'amu-coaster-rayquaza',
    name: 'Tàu Lượn Siêu Tốc Rồng Xanh Rayquaza',
    zone: 'Khu Cảm Giác Mạnh',
    emoji: '🎢',
    hostPokemonId: 384,
    hostName: 'Rayquaza',
    thrillLevel: 'Cảm Giác Mạnh',
    rarity: 'Epic',
    ticketCost: 0,
    rewardCurrency: 'festivalTickets',
    rewardAmount: 520,
    bonusTickets: 180,
    expType: 'skillExp',
    expAmount: 310,
    description: 'Đường ray uốn lượn xuyên qua vòng mây với 3 cú nhào lộn 360° tốc độ siêu thanh.',
    winFlavor: 'Bạn giơ hai tay hò reo suốt chặng lao dốc và lập kỷ lục tốc độ của ngày!',
  },
  {
    id: 'amu-claw-plush',
    name: 'Máy Gắp Gấu Bông Poké-Plush Khổng Lồ',
    zone: 'Phố Arcade Pastel',
    emoji: '🧸',
    hostPokemonId: 778,
    hostName: 'Mimikyu',
    thrillLevel: 'Vui Nhộn',
    rarity: 'Rare',
    ticketCost: 0,
    rewardCurrency: 'pokeCoins',
    rewardAmount: 420,
    bonusTickets: 140,
    expType: 'collectionExp',
    expAmount: 260,
    description: 'Điều khiển cần gắp ánh hồng săn gấu bông Pikachu, Eevee, Snorlax và Alcremie phiên bản giới hạn.',
    winFlavor: 'Cú gắp chuẩn từng milimet đưa liền hai bé gấu bông mềm mịn rơi xuống khay quà!',
  },
  {
    id: 'amu-carousel-rapidash',
    name: 'Đu Quay Ngựa Gỗ Cầu Vồng Rapidash',
    zone: 'Quảng Trường Cổ Tích',
    emoji: '🎠',
    hostPokemonId: 78,
    hostName: 'Galarian Rapidash',
    thrillLevel: 'Nhẹ Nhàng',
    rarity: 'Uncommon',
    ticketCost: 0,
    rewardCurrency: 'contestPoints',
    rewardAmount: 380,
    bonusTickets: 110,
    expType: 'pokemonExp',
    expAmount: 230,
    description: 'Vòng xoay nhạc hộp cổ điển với những chú ngựa gỗ bờm cầu vồng phát sáng dịu nhẹ.',
    winFlavor: 'Tiếng nhạc hộp du dương khiến cả đội Pokémon mỉm cười hạnh phúc tuyệt đối!',
  },
  {
    id: 'amu-mirror-zoroark',
    name: 'Nhà Gương Ảo Ảnh Huyền Bí Zoroark',
    zone: 'Phố Arcade Pastel',
    emoji: '🪞',
    hostPokemonId: 571,
    hostName: 'Zoroark',
    thrillLevel: 'Vui Nhộn',
    rarity: 'Rare',
    ticketCost: 0,
    rewardCurrency: 'researchPoints',
    rewardAmount: 410,
    bonusTickets: 135,
    expType: 'researchExp',
    expAmount: 270,
    description: 'Mê cung gương pha lê phản chiếu hàng trăm hình ảnh Pokémon vui nhộn đầy bất ngờ.',
    winFlavor: 'Bạn tìm ra lối thoát bí mật chỉ trong 45 giây khiến Zoroark bất ngờ vỗ tay!',
  },
  {
    id: 'amu-bumper-pikachu',
    name: 'Đường Đua Xe Đụng Sấm Sét Pikachu',
    zone: 'Khu Cảm Giác Mạnh',
    emoji: '🏎️',
    hostPokemonId: 25,
    hostName: 'Pikachu',
    thrillLevel: 'Vui Nhộn',
    rarity: 'Uncommon',
    ticketCost: 0,
    rewardCurrency: 'pokeCoins',
    rewardAmount: 440,
    bonusTickets: 130,
    expType: 'skillExp',
    expAmount: 250,
    description: 'Sàn đua phát sáng rực rỡ nơi các chiếc xe hình Poké Ball rượt đuổi và tung tia sáng vui nhộn.',
    winFlavor: 'Pha drift xoay vòng siêu mượt giúp bạn trở thành tay lái lụa nhất sàn đua!',
  },
  {
    id: 'amu-fireworks-cinderace',
    name: 'Sân Khấu Pháo Hoa Đêm Cinderace',
    zone: 'Bến Cảng Lễ Hội',
    emoji: '🎆',
    hostPokemonId: 815,
    hostName: 'Cinderace',
    thrillLevel: 'Lễ Hội Đỉnh Cao',
    rarity: 'Legendary',
    ticketCost: 0,
    rewardCurrency: 'festivalTickets',
    rewardAmount: 580,
    bonusTickets: 220,
    expType: 'trainerExp',
    expAmount: 330,
    description: 'Màn trình diễn pháo hoa nhạc nước hoành tráng nhất đại lục với hàng trăm chùm sao màu kẹo ngọt.',
    winFlavor: 'Chùm pháo hoa hình vương miện vàng nở bung trên bầu trời đêm rực rỡ!',
  },
  {
    id: 'amu-bouncy-jigglypuff',
    name: 'Lâu Đài Bóng Bông & Nhạc Hát Jigglypuff',
    zone: 'Quảng Trường Cổ Tích',
    emoji: '🏰',
    hostPokemonId: 39,
    hostName: 'Jigglypuff',
    thrillLevel: 'Nhẹ Nhàng',
    rarity: 'Common',
    ticketCost: 0,
    rewardCurrency: 'festivalTickets',
    rewardAmount: 340,
    bonusTickets: 100,
    expType: 'pokemonExp',
    expAmount: 220,
    description: 'Lâu đài phao màu hồng kem siêu êm nơi các bé Pokémon bật nhảy thỏa thích trong hồ bóng cầu vồng.',
    winFlavor: 'Các bé Pokémon bật nhảy tung tăng giữa hàng ngàn quả bóng pastel mềm mại!',
  },
  {
    id: 'amu-pirate-lapras',
    name: 'Thuyền Hải Tặc Vượt Sóng Lapras',
    zone: 'Bến Cảng Lễ Hội',
    emoji: '⛵',
    hostPokemonId: 131,
    hostName: 'Lapras',
    thrillLevel: 'Cảm Giác Mạnh',
    rarity: 'Rare',
    ticketCost: 0,
    rewardCurrency: 'safariCoins',
    rewardAmount: 450,
    bonusTickets: 150,
    expType: 'trainerExp',
    expAmount: 280,
    description: 'Con tàu khổng lồ lắc lư lên cao góc 75 độ tạo cảm giác bay bổng giữa gió biển mát lạnh.',
    winFlavor: 'Sóng nước mát rượi vỗ nhẹ quanh mạn tàu mang lại tiếng cười sảng khoái!',
  },
  {
    id: 'amu-cinema-mew',
    name: 'Rạp Chiếu Phim 4D Vũ Trụ Mew',
    zone: 'Phố Arcade Pastel',
    emoji: '🎬',
    hostPokemonId: 151,
    hostName: 'Mew',
    thrillLevel: 'Lễ Hội Đỉnh Cao',
    rarity: 'Epic',
    ticketCost: 0,
    rewardCurrency: 'contestPoints',
    rewardAmount: 490,
    bonusTickets: 170,
    expType: 'collectionExp',
    expAmount: 290,
    description: 'Trải nghiệm ghế chuyển động, gió thơm kẹo bông và hiệu ứng 3D du hành cùng Mew qua dải ngân hà.',
    winFlavor: 'Mew tinh nghịch bay xuyên màn hình thả cơn mưa sao lấp lánh ngay trước mặt bạn!',
  },
  {
    id: 'amu-candy-maze',
    name: 'Vườn Mê Cung Kẹo Ngọt Alcremie',
    zone: 'Quảng Trường Cổ Tích',
    emoji: '🍭',
    hostPokemonId: 869,
    hostName: 'Alcremie',
    thrillLevel: 'Vui Nhộn',
    rarity: 'Uncommon',
    ticketCost: 0,
    rewardCurrency: 'pokeCoins',
    rewardAmount: 410,
    bonusTickets: 125,
    expType: 'skillExp',
    expAmount: 245,
    description: 'Mê cung hàng rào kẹo bông hồng và bánh quy khổng lồ với rương kẹo giấu ở trung tâm.',
    winFlavor: 'Bạn tìm ra quảng trường đài phun socola giữa mê cung và nhận rương kẹo thưởng!',
  },
  {
    id: 'amu-ring-toss',
    name: 'Gian Hàng Ném Vòng Trúng Thưởng Poké Ball',
    zone: 'Bến Cảng Lễ Hội',
    emoji: '🎯',
    hostPokemonId: 175,
    hostName: 'Togepi',
    thrillLevel: 'Vui Nhộn',
    rarity: 'Rare',
    ticketCost: 0,
    rewardCurrency: 'treasureTokens',
    rewardAmount: 390,
    bonusTickets: 160,
    expType: 'skillExp',
    expAmount: 260,
    description: 'Ném vòng ánh sáng lọt trúng trụ Poké Ball vàng để rinh về huy hiệu lễ hội và xu kho báu.',
    winFlavor: 'Cả 5 chiếc vòng đều rơi chuẩn xác vào cọc vàng trước sự trầm trồ của cả gian hàng!',
  },
];

// ============================================================================
// 2. NHÀ HÀNG POKÉMON (8 NHÀ HÀNG · 24 MÓN ĐẶC SẢN)
// ============================================================================
export interface PokemonRestaurantDish {
  id: string;
  name: string;
  emoji: string;
  priceCoins: number;
  serveRewardCoins: number;
  expGain: number;
  buffText: string;
}

export interface PokemonRestaurantWing {
  id: string;
  name: string;
  style: string;
  emoji: string;
  chefPokemonId: number;
  chefName: string;
  accentGradient: string;
  description: string;
  dishes: [PokemonRestaurantDish, PokemonRestaurantDish, PokemonRestaurantDish];
}

export const POKEMON_RESTAURANTS: PokemonRestaurantWing[] = [
  {
    id: 'rest-grand-bakery',
    name: 'Nhà Hàng 5 Sao Grand Bakery Hoàng Gia',
    style: 'Ẩm thực Pháp & Bánh Ngọt Thượng Hạng',
    emoji: '👑',
    chefPokemonId: 869,
    chefName: 'Siêu Đầu Bếp Alcremie',
    accentGradient: 'from-rose-100 to-amber-100 border-rose-300',
    description: 'Sảnh tiệc đèn chùm pha lê phục vụ các món bánh tầng hoàng gia và thực đơn degustation 5 sao.',
    dishes: [
      { id: 'd-gb-1', name: 'Tháp Bánh Kem Dâu Tây Hoàng Kim', emoji: '🍰', priceCoins: 180, serveRewardCoins: 460, expGain: 280, buffText: '+280 Trainer EXP & Hạnh phúc tuyệt đối' },
      { id: 'd-gb-2', name: 'Bánh Táo Quế Sốt Vani Thiên Thần', emoji: '🥧', priceCoins: 140, serveRewardCoins: 390, expGain: 240, buffText: 'Thơm lừng bơ sữa, tăng mạnh điểm Contest' },
      { id: 'd-gb-3', name: 'Set Tiệc Tối 5 Món Poké Gourmet', emoji: '🍽️', priceCoins: 240, serveRewardCoins: 560, expGain: 330, buffText: 'Thực đơn đẳng cấp Champion toàn diện' },
    ],
  },
  {
    id: 'rest-poke-puff',
    name: 'Lò Nướng Poké Puff & Poffin Cổ Tích',
    style: 'Tiệm Bánh Mềm Cho Pokémon',
    emoji: '🧁',
    chefPokemonId: 685,
    chefName: 'Bếp trưởng Slurpuff',
    accentGradient: 'from-pink-100 to-fuchsia-100 border-pink-300',
    description: 'Hương vani, socola và dâu chín tỏa ngát từ lò nướng gạch hồng luôn đỏ lửa suốt ngày đêm.',
    dishes: [
      { id: 'd-pp-1', name: 'Supreme Poké Puff Kem Xoắn Hồng', emoji: '🧁', priceCoins: 120, serveRewardCoins: 360, expGain: 230, buffText: 'Món tủ giúp Pokémon lên tim hồng siêu nhanh' },
      { id: 'd-pp-2', name: 'Bánh Poffin Ngũ Vị Cầu Vồng Sinnoh', emoji: '🍩', priceCoins: 150, serveRewardCoins: 410, expGain: 260, buffText: 'Tăng đồng đều cả 5 chỉ số biểu diễn Contest' },
      { id: 'd-pp-3', name: 'Macaron Dâu Kem Nhân Mật Ong', emoji: '🍬', priceCoins: 110, serveRewardCoins: 340, expGain: 220, buffText: 'Giòn nhẹ bên ngoài, tan mềm bên trong' },
    ],
  },
  {
    id: 'rest-charizard-curry',
    name: 'Quán Cà Ri Lửa Trại Galar Charizard',
    style: 'Nồi Cà Ri Đậm Đà Ấm Nóng',
    emoji: '🍛',
    chefPokemonId: 6,
    chefName: 'Đầu bếp Charizard',
    accentGradient: 'from-orange-100 to-red-100 border-orange-300',
    description: 'Không gian ấm cúng như buổi cắm trại thảo nguyên với 100 công thức Cà Ri thơm nức mũi.',
    dishes: [
      { id: 'd-cc-1', name: 'Cà Ri Bò Kem Tươi Hạng Charizard', emoji: '🍛', priceCoins: 160, serveRewardCoins: 450, expGain: 270, buffText: 'Hồi phục toàn bộ năng lượng cho cả đội 6 Pokémon' },
      { id: 'd-cc-2', name: 'Cà Ri Nấm Truffle & Phô Mai Tan Chảy', emoji: '🍲', priceCoins: 150, serveRewardCoins: 420, expGain: 250, buffText: 'Béo ngậy thơm lừng khiến Snorlax mê mẩn' },
      { id: 'd-cc-3', name: 'Xiên Nướng Thảo Mộc Lửa Hồng', emoji: '🍢', priceCoins: 130, serveRewardCoins: 380, expGain: 240, buffText: 'Món nướng dã ngoại giòn rụm đậm đà gia vị' },
    ],
  },
  {
    id: 'rest-sylveon-tea',
    name: 'Phòng Trà Chiều Sylveon & Polteageist',
    style: 'Trà Hoa Hồng & Bánh Quy Hoàng Gia',
    emoji: '🫖',
    chefPokemonId: 700,
    chefName: 'Quản gia Sylveon',
    accentGradient: 'from-rose-100 to-purple-100 border-pink-300',
    description: 'Ban công kính nhìn ra vườn hoa hồng, nơi tiếng tách trà sứ hòa quyện cùng giai điệu piano êm dịu.',
    dishes: [
      { id: 'd-st-1', name: 'Ấm Trà Hoa Hồng Cổ Điển Polteageist', emoji: '🫖', priceCoins: 130, serveRewardCoins: 390, expGain: 240, buffText: 'Thư giãn tinh thần, nhận thêm Contest Points' },
      { id: 'd-st-2', name: 'Khay Bánh Scone Kem Đông & Mứt Dâu', emoji: '🥐', priceCoins: 150, serveRewardCoins: 420, expGain: 260, buffText: 'Bữa trà chiều chuẩn phong cách quý tộc Kalos' },
      { id: 'd-st-3', name: 'Trà Sữa Trân Châu Đường Đen Eevee', emoji: '🧋', priceCoins: 120, serveRewardCoins: 370, expGain: 230, buffText: 'Ngọt thanh béo dịu, ai uống cũng phải khen ngon' },
    ],
  },
  {
    id: 'rest-vanilluxe-ice',
    name: 'Quầy Kem Tuyết Mát Lạnh Vanilluxe',
    style: 'Kem Tuyết & Parfait Mùa Hè',
    emoji: '🍨',
    chefPokemonId: 584,
    chefName: 'Nghệ nhân Vanilluxe',
    accentGradient: 'from-sky-100 to-cyan-100 border-sky-300',
    description: 'Quán kem băng pha lê mát rượi bốn mùa với những ly Parfait trái cây cao vút đầy màu sắc.',
    dishes: [
      { id: 'd-vi-1', name: 'Ly Parfait 5 Tầng Cầu Vồng Berry', emoji: '🍨', priceCoins: 140, serveRewardCoins: 410, expGain: 250, buffText: 'Giải nhiệt tức thì, tăng tốc độ hồi phục' },
      { id: 'd-vi-2', name: 'Kem Ốc Quế Đôi Socola Dâu Vanilluxe', emoji: '🍦', priceCoins: 100, serveRewardCoins: 340, expGain: 215, buffText: 'Mát lạnh ngọt ngào, rất được Baby Pokémon ưa thích' },
      { id: 'd-vi-3', name: 'Bingsu Tuyết Bào Xoài Mật Ong', emoji: '🍧', priceCoins: 150, serveRewardCoins: 420, expGain: 255, buffText: 'Đá bào mịn như bông tan ngay trong miệng' },
    ],
  },
  {
    id: 'rest-tatsugiri-sushi',
    name: 'Quầy Sushi Đại Dương Tatsugiri',
    style: 'Sushi & Hải Sản Tươi Ngon',
    emoji: '🍣',
    chefPokemonId: 978,
    chefName: 'Đầu bếp Tatsugiri',
    accentGradient: 'from-amber-100 to-sky-100 border-amber-300',
    description: 'Quầy bar gỗ tuyết tùng sang trọng chế biến trực tiếp hải sản tươi đánh bắt từ Vịnh San Hô.',
    dishes: [
      { id: 'd-ts-1', name: 'Thuyền Sushi Hoàng Kim 12 Món', emoji: '🍣', priceCoins: 200, serveRewardCoins: 520, expGain: 300, buffText: 'Món đặc sản thượng hạng tăng mạnh Skill EXP' },
      { id: 'd-ts-2', name: 'Mì Ramen Hải Sản Nước Dùng Ngọc Trai', emoji: '🍜', priceCoins: 150, serveRewardCoins: 430, expGain: 260, buffText: 'Nước dùng ngọt thanh ấm bụng ngày gió biển' },
      { id: 'd-ts-3', name: 'Cơm Cuộn Rong Biển Trứng Tôm', emoji: '🍙', priceCoins: 120, serveRewardCoins: 360, expGain: 225, buffText: 'Gọn nhẹ tiện lợi mang theo mọi chuyến thám hiểm' },
    ],
  },
  {
    id: 'rest-dachsbun-bakery',
    name: 'Tiệm Bánh Mì Nóng Giòn Dachsbun',
    style: 'Bánh Mì Nướng Lò Củi & Sandwich',
    emoji: '🥖',
    chefPokemonId: 927,
    chefName: 'Thợ bánh Dachsbun',
    accentGradient: 'from-yellow-100 to-orange-100 border-amber-300',
    description: 'Những ổ bánh mì vàng ươm thơm mùi lúa mạch mới nướng và Sandwich Paldea siêu đầy đặn.',
    dishes: [
      { id: 'd-db-1', name: 'Sandwich Paldea Thảo Dược Siêu Đỉnh', emoji: '🥪', priceCoins: 160, serveRewardCoins: 450, expGain: 275, buffText: 'Tăng vận may gặp gỡ Pokémon Hiếm & Shiny' },
      { id: 'd-db-2', name: 'Bánh Sừng Bò Bơ Tỏi Giòn Rụm', emoji: '🥐', priceCoins: 110, serveRewardCoins: 350, expGain: 220, buffText: 'Thơm phức mùi bơ nướng mới ra lò nóng hổi' },
      { id: 'd-db-3', name: 'Bánh Mì Phô Mai Chảy Hình Pikachu', emoji: '🍞', priceCoins: 130, serveRewardCoins: 380, expGain: 240, buffText: 'Tạo hình siêu dễ thương, giòn ngoài mềm trong' },
    ],
  },
  {
    id: 'rest-shuckle-bar',
    name: 'Quầy Sinh Tố & Nước Ép Shuckle Berry Bar',
    style: 'Sinh Tố Trái Cây & Đồ Uống Năng Lượng',
    emoji: '🥤',
    chefPokemonId: 213,
    chefName: 'Pha chế Shuckle',
    accentGradient: 'from-emerald-100 to-lime-100 border-emerald-300',
    description: 'Quầy bar nhiệt đới ngoài trời chuyên pha chế Berry Juice tự nhiên tươi ngon giàu vitamin.',
    dishes: [
      { id: 'd-sb-1', name: 'Nước Ép Berry Juice Đặc Chế Shuckle', emoji: '🧃', priceCoins: 120, serveRewardCoins: 370, expGain: 235, buffText: 'Thức uống huyền thoại bổ sung sinh lực dồi dào' },
      { id: 'd-sb-2', name: 'Sinh Tố Dâu Tây Chuối Kem Tươi', emoji: '🍓', priceCoins: 110, serveRewardCoins: 350, expGain: 220, buffText: 'Màu hồng xinh xắn, vị ngọt tự nhiên thanh mát' },
      { id: 'd-sb-3', name: 'Mocktail Cầu Vồng Quả Mọng Nhiệt Đới', emoji: '🍹', priceCoins: 150, serveRewardCoins: 420, expGain: 260, buffText: 'Lấp lánh 3 tầng màu cực đẹp để chụp ảnh check-in' },
    ],
  },
];

// ============================================================================
// 3. CÔNG VIÊN POKÉMON (8 KHU VỰC SINH THÁI & GẮN KẾT)
// ============================================================================
export interface PokemonParkZone {
  id: string;
  name: string;
  emoji: string;
  atmosphere: string;
  mascotPokemonId: number;
  visitorPokemonIds: number[];
  accentGradient: string;
  description: string;
  actions: [
    { id: string; label: string; emoji: string; bondGain: number; coinGain: number; flavor: string },
    { id: string; label: string; emoji: string; bondGain: number; coinGain: number; flavor: string },
    { id: string; label: string; emoji: string; bondGain: number; coinGain: number; flavor: string },
  ];
}

export const POKEMON_PARK_ZONES: PokemonParkZone[] = [
  {
    id: 'park-sakura-meadow',
    name: 'Đồng Cỏ Hoa Anh Đào Nắng Sớm',
    emoji: '🌸',
    atmosphere: 'Cánh hoa rơi dịu nhẹ',
    mascotPokemonId: 700,
    visitorPokemonIds: [133, 421, 700, 175],
    accentGradient: 'from-pink-100 to-rose-100 border-pink-300',
    description: 'Thảm cỏ rộng thênh thang rợp bóng anh đào hồng phớt, nơi các Trainer trải thảm dạo chơi cùng Pokémon.',
    actions: [
      { id: 'pk-sak-1', label: 'Dạo bộ ngắm hoa anh đào', emoji: '🚶', bondGain: 35, coinGain: 340, flavor: 'Gió nhẹ cuốn cánh hoa bay vòng quanh khiến Pokémon vui vẻ xoay tròn!' },
      { id: 'pk-sak-2', label: 'Đút bánh Poké Puff dâu tây', emoji: '🧁', bondGain: 50, coinGain: 380, flavor: 'Trái tim hồng bay rợp trời khi Pokémon thưởng thức miếng bánh ngọt!' },
      { id: 'pk-sak-3', label: 'Chụp ảnh chân dung dưới tán hoa', emoji: '📸', bondGain: 40, coinGain: 410, flavor: 'Bức ảnh tỏa sáng như bìa tạp chí Pokémon World tháng này!' },
    ],
  },
  {
    id: 'park-milotic-pond',
    name: 'Hồ Thiên Nga Pha Lê Milotic',
    emoji: '🦢',
    atmosphere: 'Mặt hồ gương soi mây',
    mascotPokemonId: 350,
    visitorPokemonIds: [350, 131, 393, 134],
    accentGradient: 'from-cyan-100 to-sky-100 border-cyan-300',
    description: 'Hồ nước trong vắt có cầu gỗ bắc ngang, hoa súng hồng nở rộ và làn sương cầu vồng lấp lánh.',
    actions: [
      { id: 'pk-mil-1', label: 'Thả bánh cốm cho Pokémon nước', emoji: '💧', bondGain: 40, coinGain: 360, flavor: 'Piplup và Vaporeon bơi lượn tạo vòng sóng hình trái tim trên mặt hồ!' },
      { id: 'pk-mil-2', label: 'Ngồi cầu gỗ nghe tiếng suối róc rách', emoji: '🌿', bondGain: 35, coinGain: 340, flavor: 'Milotic vẫy đuôi ánh ngọc tạo màn cầu vồng nhỏ ngay trước mặt bạn!' },
      { id: 'pk-mil-3', label: 'Thả thuyền giấy ước nguyện', emoji: '⛵', bondGain: 45, coinGain: 400, flavor: 'Chiếc thuyền giấy mang điều ước nhẹ nhàng trôi qua đài sen hồng!' },
    ],
  },
  {
    id: 'park-baby-playground',
    name: 'Sân Chơi Cầu Trượt Baby Pokémon',
    emoji: '🛝',
    atmosphere: 'Rộn ràng tiếng cười',
    mascotPokemonId: 172,
    visitorPokemonIds: [172, 173, 174, 175, 440],
    accentGradient: 'from-yellow-100 to-amber-100 border-amber-300',
    description: 'Khu vui chơi ngoài trời an toàn với cầu trượt cầu vồng, xích đu mây và hố cát mịn cho các bé Pokémon nhỏ.',
    actions: [
      { id: 'pk-bab-1', label: 'Đẩy xích đu cho Pichu & Cleffa', emoji: '🎠', bondGain: 45, coinGain: 370, flavor: 'Các bé Pokémon con cười khúc khích thích thú mỗi lần bay lên cao!' },
      { id: 'pk-bab-2', label: 'Xây lâu đài cát trang trí vỏ sò', emoji: '🏰', bondGain: 40, coinGain: 390, flavor: 'Togepi đội vương miện lá xanh ngồi làm chủ nhân lâu đài cát mini!' },
      { id: 'pk-bab-3', label: 'Chơi trốn tìm sau bụi hoa cúc', emoji: '🌼', bondGain: 50, coinGain: 420, flavor: 'Igglybuff nảy tưng tưng nhảy ra ôm lấy bạn cực kỳ dễ thương!' },
    ],
  },
  {
    id: 'park-squirtle-fountain',
    name: 'Quảng Trường Đài Phun Nước Squirtle',
    emoji: '⛲',
    atmosphere: 'Mát mẻ & sôi động',
    mascotPokemonId: 7,
    visitorPokemonIds: [7, 54, 183, 501],
    accentGradient: 'from-blue-100 to-indigo-100 border-blue-300',
    description: 'Quảng trường lát đá hoa giữa công viên nơi đội cứu hỏa Squirtle biểu diễn nhạc nước cầu vồng.',
    actions: [
      { id: 'pk-squ-1', label: 'Xem show nhạc nước cầu vồng', emoji: '🌈', bondGain: 40, coinGain: 380, flavor: 'Đội Squirtle đeo kính râm phun vòi nước theo nhịp nhạc cực kỳ ăn ý!' },
      { id: 'pk-squ-2', label: 'Thổi bong bóng xà phòng khổng lồ', emoji: '🫧', bondGain: 45, coinGain: 360, flavor: 'Marill chạy đuổi theo hàng trăm quả bong bóng lấp lánh dưới nắng!' },
      { id: 'pk-squ-3', label: 'Nghỉ chân uống nước ép mát lạnh', emoji: '🥤', bondGain: 35, coinGain: 350, flavor: 'Cả đội lấy lại 100% sự sảng khoái bên ghế đá rợp bóng cây!' },
    ],
  },
  {
    id: 'park-butterfly-garden',
    name: 'Vườn Bướm Mật Hoa Vivillon',
    emoji: '🦋',
    atmosphere: 'Ngập tràn sắc hoa bướm',
    mascotPokemonId: 666,
    visitorPokemonIds: [12, 267, 666, 742],
    accentGradient: 'from-emerald-100 to-pink-100 border-emerald-300',
    description: 'Vòm kính cổ tích trồng hàng trăm loài hoa quý, nơi Butterfree, Beautifly và Vivillon bay lượn từng đàn.',
    actions: [
      { id: 'pk-but-1', label: 'Tưới nước cho luống hoa mật ngọt', emoji: '🌷', bondGain: 40, coinGain: 370, flavor: 'Những bông hoa nở bung tức thì thu hút đàn bướm rực rỡ bay tới!' },
      { id: 'pk-but-2', label: 'Chụp ảnh đàn bướm 20 sắc màu', emoji: '📷', bondGain: 45, coinGain: 420, flavor: 'Bộ ảnh sưu tập Vườn Bướm nhận thêm điểm Nghiên Cứu quý giá!' },
      { id: 'pk-but-3', label: 'Kết vòng hoa đội đầu cho Pokémon', emoji: '💐', bondGain: 55, coinGain: 390, flavor: 'Vòng hoa cúc hồng khiến Pokémon đồng hành tự hào khoe khắp công viên!' },
    ],
  },
  {
    id: 'park-sunny-picnic',
    name: 'Đồi Picnic Nắng Vàng & Cối Xay Gió',
    emoji: '🧺',
    atmosphere: 'Gió đồng nội thanh bình',
    mascotPokemonId: 25,
    visitorPokemonIds: [25, 1, 143, 831],
    accentGradient: 'from-lime-100 to-yellow-100 border-lime-400',
    description: 'Sườn đồi thoáng đãng bên cối xay gió gỗ xoay đều, nơi các gia đình Trainer tụ họp tổ chức tiệc dã ngoại.',
    actions: [
      { id: 'pk-pic-1', label: 'Bày tiệc Sandwich & Trà Sữa ngoài trời', emoji: '🥪', bondGain: 50, coinGain: 410, flavor: 'Bulbasaur và Pikachu cụng ly nước ép giữa bầu trời trong xanh!' },
      { id: 'pk-pic-2', label: 'Thả diều hình Dragonite trên đồi gió', emoji: '🪁', bondGain: 45, coinGain: 390, flavor: 'Cánh diều bay cao vút kéo theo dải ruy băng cầu vồng phấp phới!' },
      { id: 'pk-pic-3', label: 'Chơi ném bóng Poké Toy cùng Wooloo', emoji: '⚽', bondGain: 40, coinGain: 370, flavor: 'Wooloo lăn tròn mềm như cục bông bắt gọn quả bóng trong tiếng vỗ tay!' },
    ],
  },
  {
    id: 'park-firefly-woods',
    name: 'Rừng Đom Đóm Ánh Trăng Huyền Ảo',
    emoji: '✨',
    atmosphere: 'Ánh sáng đom đóm dịu êm',
    mascotPokemonId: 197,
    visitorPokemonIds: [197, 313, 314, 756],
    accentGradient: 'from-indigo-100 to-purple-100 border-indigo-300',
    description: 'Lối mòn gỗ uốn lượn qua rừng nấm phát sáng Shiinotic và điệu múa ánh sáng kỳ diệu của Volbeat & Illumise.',
    actions: [
      { id: 'pk-fir-1', label: 'Ngắm vũ điệu ánh sáng Volbeat', emoji: '🌟', bondGain: 45, coinGain: 420, flavor: 'Hàng trăm đốm sáng vàng vẽ thành hình ngôi sao lấp lánh giữa khu rừng!' },
      { id: 'pk-fir-2', label: 'Lắng nghe nhạc rừng thanh bình', emoji: '🎶', bondGain: 40, coinGain: 380, flavor: 'Giai điệu thiên nhiên dịu nhẹ giúp mọi mệt mỏi tan biến hoàn toàn!' },
      { id: 'pk-fir-3', label: 'Thắp đèn lồng hoa đăng thả suối', emoji: '🏮', bondGain: 55, coinGain: 450, flavor: 'Ánh đèn lồng phản chiếu trên dòng suối đẹp như một giấc mơ cổ tích!' },
    ],
  },
  {
    id: 'park-jirachi-hill',
    name: 'Đỉnh Đồi Ngắm Sao Ước Nguyện Jirachi',
    emoji: '🌠',
    atmosphere: 'Bầu trời ngàn sao lấp lánh',
    mascotPokemonId: 385,
    visitorPokemonIds: [385, 151, 35, 196],
    accentGradient: 'from-violet-100 to-amber-100 border-violet-300',
    description: 'Điểm cao nhất của Đại Công Viên với đài thiên văn mở và cây điều ước treo hàng ngàn dải giấy màu.',
    actions: [
      { id: 'pk-jir-1', label: 'Viết thẻ điều ước treo lên cây ánh sao', emoji: '🏷️', bondGain: 55, coinGain: 460, flavor: 'Dải giấy điều ước khẽ phát sáng vàng khi làn gió đêm thổi qua!' },
      { id: 'pk-jir-2', label: 'Ngắm chòm sao Pokémon qua kính thiên văn', emoji: '🔭', bondGain: 50, coinGain: 480, flavor: 'Bạn nhìn thấy chòm sao Mew và ngôi sao băng lướt ngang bầu trời!' },
      { id: 'pk-jir-3', label: 'Nhận phước lành ánh sao từ Jirachi', emoji: '👑', bondGain: 65, coinGain: 520, flavor: 'Jirachi mỉm cười rắc bụi sao may mắn tăng mạnh độ gắn kết cả đội!' },
    ],
  },
];
