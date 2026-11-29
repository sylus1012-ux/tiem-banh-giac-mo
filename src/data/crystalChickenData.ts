export type ChickenCategory = 'crispy' | 'sweet-crystal' | 'spicy-kr' | 'cheese-butter' | 'combo-side';
export type PizzaCategory = 'cheese' | 'chicken-bbq' | 'seafood' | 'sweet-bakery';

export interface DetailedChickenDish {
  id: string;
  name: string;
  category: ChickenCategory;
  emoji: string;
  badge: string;
  crispiness: 1 | 2 | 3 | 4 | 5;
  spiciness: 0 | 1 | 2 | 3 | 4 | 5;
  serving: string;
  cookSeconds: number;
  priceDisplay: string;
  rewardCoins: number;
  rewardExp: number;
  saucePairing: string;
  ingredients: string[];
  description: string;
  chefNote: string;
}

export interface DetailedPizzaDish {
  id: string;
  name: string;
  category: PizzaCategory;
  emoji: string;
  badge: string;
  cheeseStretch: 1 | 2 | 3 | 4 | 5;
  crustStyle: string;
  sauceBase: string;
  ovenTemp: string;
  bakeTime: string;
  slices: number;
  priceDisplay: string;
  rewardCoins: number;
  rewardExp: number;
  toppings: string[];
  description: string;
  chefNote: string;
}

export interface PizzaCrustOption {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  rimColor: string;
  bonusCoins: number;
}

export interface PizzaSauceOption {
  id: string;
  name: string;
  emoji: string;
  color: string;
  desc: string;
}

export interface PizzaToppingOption {
  id: string;
  name: string;
  emoji: string;
  color: string;
  bonusCoins: number;
}

export interface FryerCutOption {
  id: string;
  name: string;
  emoji: string;
  sweetMin: number;
  sweetMax: number;
  speed: number;
  baseCoins: number;
}

export interface FryerSeasoningOption {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  bonusCoins: number;
}

export interface MysteryFoodCollectible {
  id: string;
  name: string;
  emoji: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại Pha Lê';
  flavorNote: string;
  rewardCoins: number;
}

export interface FoodWheelItem {
  id: string;
  label: string;
  emoji: string;
  color: string;
  suggestion: string;
  rewardCoins: number;
}

export interface MidnightGhostDish {
  id: string;
  name: string;
  emoji: string;
  guestName: string;
  guestEmoji: string;
  cravingLine: string;
  ingredients: string[];
  spookyEffect: string;
  rewardCoins: number;
  rewardExp: number;
}

export interface LoyaltyMilestone {
  stampsRequired: number;
  id: string;
  title: string;
  emoji: string;
  rewardCoins: number;
  rewardExp: number;
  desc: string;
}

export const CHICKEN_CATEGORIES: Array<{ id: 'all' | ChickenCategory; label: string; emoji: string }> = [
  { id: 'all', label: 'Tất cả Gà Rán', emoji: '🍗' },
  { id: 'sweet-crystal', label: 'Sốt Pha Lê Ngọt', emoji: '💎' },
  { id: 'crispy', label: 'Giòn Nguyên Bản', emoji: '✨' },
  { id: 'cheese-butter', label: 'Phô Mai & Bơ Tỏi', emoji: '🧀' },
  { id: 'spicy-kr', label: 'Cay Hàn Quốc', emoji: '🌶️' },
  { id: 'combo-side', label: 'Mâm Combo & Kèm', emoji: '🍟' },
];

export const PIZZA_CATEGORIES: Array<{ id: 'all' | PizzaCategory; label: string; emoji: string }> = [
  { id: 'all', label: 'Tất cả Pizza', emoji: '🍕' },
  { id: 'cheese', label: 'Phô Mai Kéo Sợi', emoji: '🧀' },
  { id: 'chicken-bbq', label: 'Gà Rán & Thịt Nướng', emoji: '🍗' },
  { id: 'seafood', label: 'Hải Sản Pha Lê', emoji: '🦐' },
  { id: 'sweet-bakery', label: 'Pizza Ngọt Tiệm Bánh', emoji: '🍓' },
];

export const DETAILED_CHICKEN_MENU: DetailedChickenDish[] = [
  {
    id: 'chk-crystal-honey',
    name: 'Đùi Gà Rán Pha Lê Mật Ong Hoa Đậu Biếc',
    category: 'sweet-crystal',
    emoji: '🍗',
    badge: 'Best Seller Pha Lê',
    crispiness: 5,
    spiciness: 0,
    serving: '2 đùi góc tư khổng lồ · ~540 kcal',
    cookSeconds: 4,
    priceDisplay: 'Thưởng Dream · Candy · Star',
    rewardCoins: 180,
    rewardExp: 45,
    saucePairing: 'Sốt kem sữa chua pha lê xanh & mật ong rừng',
    ingredients: ['Đùi gà tươi ướp sữa tươi', 'Bột chiên vảy tuyết siêu giòn', 'Mật ong hoa nhãn', 'Bơ Pháp lạt', 'Tinh chất hoa đậu biếc ánh xanh'],
    description: 'Lớp vỏ vàng rụm nổ lách tách trong miệng, phủ men mật ong bơ bóng mượt thơm lừng kèm chén sốt kem mát lạnh sắc pha lê xanh độc quyền của tiệm.',
    chefNote: 'Chiên hai lần lửa nhỏ rồi lửa lớn giúp da giòn suốt 40 phút mà thịt bên trong vẫn mọng nước!',
  },
  {
    id: 'chk-snow-cheese-wings',
    name: 'Cánh Gà Lắc Tuyết Phô Mai 3 Tầng',
    category: 'cheese-butter',
    emoji: '🧀',
    badge: 'Béo Ngậy Kéo Sợi',
    crispiness: 5,
    spiciness: 0,
    serving: '6 cánh giữa giòn rụm · ~490 kcal',
    cookSeconds: 4,
    priceDisplay: '85.000đ',
    rewardCoins: 190,
    rewardExp: 48,
    saucePairing: 'Sốt phô mai Cheddar tan chảy ấm nóng',
    ingredients: ['6 cánh gà giữa tuyển chọn', 'Bột phô mai Cheddar tuyết', 'Phô mai Parmesan nghiền mịn', 'Sữa đặc ngọt dịu', 'Lá mùi tây khô'],
    description: 'Từng chiếc cánh gà nóng hổi được lắc ngập bột phô mai tuyết mằn mặn ngọt thanh, chấm thêm chén sốt phô mai nóng béo ngậy ăn là dính luôn.',
    chefNote: 'Lắc ngay khi vừa vớt khỏi chảo dầu 15 giây để bột phô mai bám đều như tuyết mùa đông.',
  },
  {
    id: 'chk-garlic-butter-popcorn',
    name: 'Gà Viên Popcorn Bơ Tỏi Pha Lê',
    category: 'cheese-butter',
    emoji: '🧈',
    badge: 'Ăn Vặt Quốc Dân',
    crispiness: 5,
    spiciness: 1,
    serving: '1 hộp đầy ụ 250g · ~420 kcal',
    cookSeconds: 3,
    priceDisplay: '59.000đ',
    rewardCoins: 145,
    rewardExp: 36,
    saucePairing: 'Sốt mayonnaise trứng muối béo bùi',
    ingredients: ['Thịt đùi gà lọc xương cắt viên', 'Tỏi phi vàng thơm nức', 'Bơ lạt đánh bông', 'Mật ong nguyên chất', 'Tiêu trắng xay nhẹ'],
    description: 'Viên gà nhỏ xinh vừa miệng, không xương tiện tay vừa lướt web vừa nhâm nhi, thơm nức hương bơ tỏi rang giòn.',
    chefNote: 'Cực kỳ hợp để đút cho nhân vật và Linh Thú trong tiệc Mukbang!',
  },
  {
    id: 'chk-yangnyeom-sweet-spicy',
    name: 'Gà Rán Sốt Yangnyeom Cay Ngọt Seoul',
    category: 'spicy-kr',
    emoji: '🌶️',
    badge: 'Chuẩn Vị Hàn',
    crispiness: 4,
    spiciness: 3,
    serving: '5 miếng đùi & cánh · ~560 kcal',
    cookSeconds: 4,
    priceDisplay: '89.000đ',
    rewardCoins: 205,
    rewardExp: 52,
    saucePairing: 'Củ cải trắng muối chua ngọt & sốt kem tỏi',
    ingredients: ['Gà rút xương giòn rụm', 'Tương ớt Gochujang ủ chuẩn Hàn', 'Siro lê ngọt dịu', 'Đậu phộng rang giã nhỏ', 'Mè trắng rang thơm'],
    description: 'Lớp áo sốt đỏ óng ánh quyện giữa vị cay ấm tê đầu lưỡi và hậu ngọt thanh mát của lê tươi, rắc thêm đậu phộng giòn bùi.',
    chefNote: 'Ăn kèm củ cải muối giòn tan để giải ngấy và mở vị giác hết nấc.',
  },
  {
    id: 'chk-volcano-cheese-fire',
    name: 'Gà Sốt Phô Mai Núi Lửa Cay Bùng Nổ',
    category: 'spicy-kr',
    emoji: '🔥',
    badge: 'Thử Thách Cay',
    crispiness: 4,
    spiciness: 5,
    serving: '1 chảo gang nóng + vòng phô mai · ~650 kcal',
    cookSeconds: 5,
    priceDisplay: '115.000đ',
    rewardCoins: 240,
    rewardExp: 60,
    saucePairing: 'Vòng phô mai Mozzarella kéo sợi bất tận',
    ingredients: ['Gà rán tẩm sốt cay siêu nồng', '200g phô mai Mozzarella sợi', 'Bắp Mỹ ngọt xào bơ', 'Bánh gạo Tokbokki chiên giòn', 'Hành lá thái nhỏ'],
    description: 'Chảo gà nóng xèo xèo bao quanh bởi dòng sông phô mai Mozzarella tan chảy cùng bánh gạo dẻo mềm và bắp ngọt xào bơ.',
    chefNote: 'Cuốn một miếng gà cay ngập trong phô mai kéo dài nửa mét — thiên đường ăn đêm đích thực!',
  },
  {
    id: 'chk-original-golden',
    name: 'Gà Rán Giòn Nguyên Bản 11 Loại Thảo Mộc',
    category: 'crispy',
    emoji: '✨',
    badge: 'Kinh Điển Bất Bại',
    crispiness: 5,
    spiciness: 1,
    serving: '3 miếng (đùi, ức, má đùi) · ~580 kcal',
    cookSeconds: 4,
    priceDisplay: '82.000đ',
    rewardCoins: 175,
    rewardExp: 44,
    saucePairing: 'Tương ớt ngọt & tương cà nguyên chất',
    ingredients: ['Gà tươi ướp nước muối thảo mộc 12 tiếng', 'Hỗn hợp 11 gia vị bí truyền', 'Bột mì đa dụng đánh vảy xù', 'Dầu hướng dương tinh luyện'],
    description: 'Vẻ đẹp giản dị mà gây thương nhớ: lớp da xù vàng óng như vảy rồng, cắn một miếng nghe rốp rốp, bên trong thịt trắng mọng ngọt tự nhiên.',
    chefNote: 'Bí quyết nằm ở 12 giờ ướp lạnh giúp gia vị thấm tận xương.',
  },
  {
    id: 'chk-salted-egg-gold',
    name: 'Cánh Gà Sốt Trứng Muối Hoàng Kim',
    category: 'cheese-butter',
    emoji: '🥚',
    badge: 'Béo Bùi Sang Chảnh',
    crispiness: 5,
    spiciness: 1,
    serving: '5 cánh gà giòn · ~530 kcal',
    cookSeconds: 4,
    priceDisplay: '92.000đ',
    rewardCoins: 210,
    rewardExp: 54,
    saucePairing: 'Sốt trứng muối cát mịn đánh bơ',
    ingredients: ['Cánh gà chiên giòn tan', 'Lòng đỏ trứng muối hấp nghiền mịn', 'Lá cà ri chiên thơm', 'Sữa tươi béo', 'Ớt sừng xắt lát nhẹ'],
    description: 'Lớp sốt trứng muối sánh mịn vàng rực bám kín từng thớ da gà giòn, thơm phức hương lá cà ri, mặn bùi quyến rũ khó cưỡng.',
    chefNote: 'Lá cà ri chiên giòn ăn chung sẽ đẩy mùi thơm lên gấp đôi!',
  },
  {
    id: 'chk-crystal-yuzu-glaze',
    name: 'Gà Giòn Sốt Cam Yuzu & Bạc Hà Pha Lê',
    category: 'sweet-crystal',
    emoji: '🍊',
    badge: 'Thanh Mát Độc Quyền',
    crispiness: 5,
    spiciness: 0,
    serving: '4 miếng phi lê giòn · ~460 kcal',
    cookSeconds: 4,
    priceDisplay: '84.000đ',
    rewardCoins: 195,
    rewardExp: 48,
    saucePairing: 'Sốt mứt cam Yuzu Nhật chua ngọt lấp lánh',
    ingredients: ['Phi lê đùi gà rút xương', 'Mứt vỏ cam Yuzu Nhật Bản', 'Mật ong hoa cam', 'Bột chiên Tempura nhẹ', 'Lá bạc hà trang trí'],
    description: 'Món đặc sản mang linh hồn Tiệm Gà Rán Pha Lê Xanh: vị chua thanh của cam Yuzu hòa quyện cùng lớp vỏ giòn rụm, ăn mãi không hề ngấy.',
    chefNote: 'Thích hợp nhất cho những buổi chiều muốn ăn gà rán mà vẫn nhẹ bụng.',
  },
  {
    id: 'chk-soy-garlic-glazed',
    name: 'Gà Rán Sốt Xì Dầu Tỏi Đen Mật Mía',
    category: 'sweet-crystal',
    emoji: '🍯',
    badge: 'Thơm Nức Mũi',
    crispiness: 5,
    spiciness: 0,
    serving: '5 miếng đùi & cánh · ~510 kcal',
    cookSeconds: 4,
    priceDisplay: '86.000đ',
    rewardCoins: 190,
    rewardExp: 46,
    saucePairing: 'Sốt kem mù tạt mật ong dịu nhẹ',
    ingredients: ['Gà chiên vỏ mỏng giòn như kính', 'Xì dầu Nhật ủ gỗ sồi', 'Tỏi đen nghiền thơm ngọt', 'Mật mía vàng', 'Gừng non thái sợi'],
    description: 'Da gà mỏng giòn bóng bẩy màu hổ phách, vị mặn ngọt hài hòa dậy mùi tỏi đen cực kỳ đưa miệng.',
    chefNote: 'Quét sốt bằng cọ mỏng từng miếng để da gà giữ trọn độ giòn tan.',
  },
  {
    id: 'chk-tender-strips',
    name: 'Gà Tender Dài Siêu Mềm Kèm 3 Sốt Chấm',
    category: 'crispy',
    emoji: '🥢',
    badge: 'Mềm Mọng Không Xương',
    crispiness: 4,
    spiciness: 0,
    serving: '6 thanh gà tender + 3 sốt · ~440 kcal',
    cookSeconds: 3,
    priceDisplay: '72.000đ',
    rewardCoins: 165,
    rewardExp: 40,
    saucePairing: 'Bộ 3 sốt: Phô mai xanh, Mật ong mù tạt, BBQ khói',
    ingredients: ['Phi lê ức gà tươi ướp buttermilk', 'Vụn bánh mì Panko Nhật', 'Hành tây bột & tỏi bột', 'Bộ 3 sốt chấm thủ công'],
    description: 'Những thanh gà dài vàng ươm, vỏ ngoài giòn nhẹ, thịt bên trong mềm tan tơi sợi, chấm ngập 3 loại sốt nhà làm.',
    chefNote: 'Ngâm buttermilk giúp thớ thịt ức gà mềm mọng không bao giờ bị khô.',
  },
  {
    id: 'chk-crystal-party-bucket',
    name: 'Xô Gà Tiệc Pha Lê Xanh Khổng Lồ (12 Miếng)',
    category: 'combo-side',
    emoji: '🪣',
    badge: 'Tiệc Vui Hết Cỡ',
    crispiness: 5,
    spiciness: 2,
    serving: '6 đùi + 6 cánh mix 3 vị + 2 khoai lắc + 2 soda pha lê',
    cookSeconds: 5,
    priceDisplay: '249.000đ',
    rewardCoins: 340,
    rewardExp: 88,
    saucePairing: 'Full 4 loại sốt đặc sản + củ cải muối',
    ingredients: ['4 miếng Gà Pha Lê Mật Ong', '4 miếng Gà Tuyết Phô Mai', '4 miếng Gà Yangnyeom', '2 hộp Khoai tây lắc mây hồng', '2 ly Soda Pha Lê Xanh bạc hà'],
    description: 'Chiếc xô tiệc trong mơ dành cho đêm xem phim hoặc tụ tập cùng dàn nhân vật yêu thích, đủ mọi hương vị giòn tan ngọt cay béo.',
    chefNote: 'Đặt xô này là tự động tăng gấp đôi hứng khởi cho cả tiệm bánh!',
  },
  {
    id: 'chk-crystal-fries-soda',
    name: 'Combo Khoai Tây Lắc Phô Mai & Soda Pha Lê Xanh',
    category: 'combo-side',
    emoji: '🍟',
    badge: 'Cặp Đôi Hoàn Hảo',
    crispiness: 5,
    spiciness: 0,
    serving: '1 khoai lắc size L + 4 phô mai que + 1 Soda Pha Lê',
    cookSeconds: 3,
    priceDisplay: '68.000đ',
    rewardCoins: 155,
    rewardExp: 38,
    saucePairing: 'Sốt kem phô mai & tương ớt mật ong',
    ingredients: ['Khoai tây cọng dày giòn rụm', '4 phô mai que kéo sợi', 'Bột lắc phô mai & rong biển', 'Soda chanh xanh hoa đậu biếc thạch pha lê'],
    description: 'Khoai tây chiên vàng giòn thơm phức ăn kèm phô mai que kéo sợi dài tít tắp, nhấp thêm ngụm Soda Pha Lê Xanh mát lạnh có thạch lấp lánh.',
    chefNote: 'Khuấy nhẹ ly Soda Pha Lê để thấy dải màu xanh thiên thanh chuyển tím mộng mơ!',
  },
];

export const DETAILED_PIZZA_MENU: DetailedPizzaDish[] = [
  {
    id: 'piz-four-cheese-crystal',
    name: 'Pizza 4 Tầng Phô Mai Mật Ong Pha Lê',
    category: 'cheese',
    emoji: '🧀',
    badge: 'Kéo Sợi Bất Tận',
    cheeseStretch: 5,
    crustStyle: 'Đế tươi ủ lạnh 48h · Viền nhồi phô mai',
    sauceBase: 'Sốt kem tươi tỏi thơm đánh mịn',
    ovenTemp: '245°C',
    bakeTime: '11 phút',
    slices: 8,
    priceDisplay: '159.000đ',
    rewardCoins: 230,
    rewardExp: 58,
    toppings: ['Mozzarella tươi kéo sợi', 'Cheddar vàng đậm đà', 'Parmesan bào sợi', 'Cream Cheese béo mịn', 'Rưới mật ong hoa rừng lấp lánh'],
    description: 'Giấc mơ của tín đồ phô mai: bốn tầng phô mai thượng hạng tan chảy quyện vào nhau, chấm thêm chút mật ong hoa rừng tạo vị mặn ngọt thần thánh.',
    chefNote: 'Ăn ngay khi bánh vừa rời lò 2 phút để trải nghiệm cú kéo sợi siêu đỉnh!',
  },
  {
    id: 'piz-crispy-chicken-bbq',
    name: 'Pizza Gà Rán Giòn Sốt BBQ Khói & Phô Mai',
    category: 'chicken-bbq',
    emoji: '🍗',
    badge: 'Kết Hợp Hoàn Mỹ',
    cheeseStretch: 5,
    crustStyle: 'Đế giòn kiểu Ý · Viền xúc xích mật ong',
    sauceBase: 'Sốt BBQ mật ong hun khói',
    ovenTemp: '240°C',
    bakeTime: '12 phút',
    slices: 8,
    priceDisplay: '175.000đ',
    rewardCoins: 255,
    rewardExp: 65,
    toppings: ['Gà rán giòn cắt miếng vừa ăn', 'Thịt xông khói giòn', 'Hành tây tím nướng ngọt', 'Bắp Mỹ vàng tươi', 'Phô mai Mozzarella phủ dày'],
    description: 'Khi gà rán giòn rụm gặp gỡ đế pizza nóng hổi và sốt BBQ khói thơm lừng — hai món khoái khẩu nhất hội tụ trong một chiếc bánh!',
    chefNote: 'Gà rán được đặt lên vào 3 phút nướng cuối nên vẫn giữ được độ giòn rụm đáng kinh ngạc.',
  },
  {
    id: 'piz-pepperoni-classic',
    name: 'Pizza Pepperoni Xúc Xích Ý Ngập Phô Mai',
    category: 'chicken-bbq',
    emoji: '🍕',
    badge: 'Huyền Thoại Kinh Điển',
    cheeseStretch: 5,
    crustStyle: 'Đế mỏng giòn viền phồng kiểu Napoli',
    sauceBase: 'Sốt cà chua San Marzano nấu chậm',
    ovenTemp: '250°C',
    bakeTime: '10 phút',
    slices: 8,
    priceDisplay: '149.000đ',
    rewardCoins: 220,
    rewardExp: 55,
    toppings: ['Xúc xích Pepperoni xếp kín mặt bánh', 'Phô mai Mozzarella double', 'Lá Oregano thơm', 'Ớt khô nghiền nhẹ', 'Dầu oliu nguyên chất'],
    description: 'Từng lát xúc xích Pepperoni cong viền giòn xém cạnh, tỏa hương thơm quyến rũ trên nền sốt cà chua tươi chua ngọt và lớp phô mai dày ngập.',
    chefNote: 'Nhỏ vài giọt mật ong cay lên trên lát Pepperoni sẽ mở ra chân trời vị giác mới!',
  },
  {
    id: 'piz-crystal-ocean',
    name: 'Pizza Hải Sản Đại Dương Pha Lê Xanh',
    category: 'seafood',
    emoji: '🦐',
    badge: 'Signature Tiệm Pha Lê',
    cheeseStretch: 4,
    crustStyle: 'Đế thủ công mềm dai · Viền khoai lang tím',
    sauceBase: 'Sốt kem bơ chanh tỏi thanh béo',
    ovenTemp: '240°C',
    bakeTime: '12 phút',
    slices: 8,
    priceDisplay: '189.000đ',
    rewardCoins: 275,
    rewardExp: 70,
    toppings: ['Tôm sú tươi bóc vỏ', 'Mực khoanh giòn ngọt', 'Thanh cua tuyết Nhật', 'Dứa mật vàng ươm', 'Phô mai Mozzarella & thì là tươi'],
    description: 'Hải sản tươi roi rói nướng cùng sốt kem chanh tỏi dịu nhẹ, điểm xuyết những miếng dứa mật mọng nước ngọt thanh như làn gió biển pha lê.',
    chefNote: 'Viền khoai lang ngọt bùi ăn đến miếng cuối cùng vẫn thích mê.',
  },
  {
    id: 'piz-truffle-mushroom',
    name: 'Pizza Nấm Truffle Kem Trắng Hoàng Gia',
    category: 'cheese',
    emoji: '🍄',
    badge: 'Thơm Béo Thượng Hạng',
    cheeseStretch: 5,
    crustStyle: 'Đế lên men tự nhiên giòn xốp',
    sauceBase: 'Sốt kem nấm Truffle đen Pháp',
    ovenTemp: '245°C',
    bakeTime: '11 phút',
    slices: 8,
    priceDisplay: '179.000đ',
    rewardCoins: 260,
    rewardExp: 66,
    toppings: ['Nấm mỡ & nấm đùi gà áp chảo bơ', 'Dầu nấm Truffle thơm nồng', 'Phô mai Mozzarella & Parmesan', 'Thịt nguội hun khói', 'Lá thyme tươi'],
    description: 'Hương nấm Truffle sang trọng lan tỏa ngay khi vừa mở hộp bánh, hòa quyện hoàn hảo với lớp kem trắng mượt mà và nấm áp chảo bơ thơm lừng.',
    chefNote: 'Món tủ cho những tối mưa nghe nhạc nhẹ trong Tiệm Bánh Giấc Mơ.',
  },
  {
    id: 'piz-korean-bulgogi',
    name: 'Pizza Bò Bulgogi & Gà Teriyaki Đôi Ngả',
    category: 'chicken-bbq',
    emoji: '🥩',
    badge: 'Half & Half 2 Vị',
    cheeseStretch: 4,
    crustStyle: 'Đế dày mềm · Viền phô mai béo',
    sauceBase: 'Nửa sốt Bulgogi ngọt · Nửa sốt Teriyaki',
    ovenTemp: '240°C',
    bakeTime: '12 phút',
    slices: 8,
    priceDisplay: '185.000đ',
    rewardCoins: 265,
    rewardExp: 68,
    toppings: ['Thịt bò Mỹ ướp Bulgogi mềm ngọt', 'Gà nướng sốt Teriyaki óng ả', 'Ớt chuông đỏ vàng', 'Nấm hương tươi', 'Mè rang & rong biển sợi'],
    description: 'Không cần phân vân chọn vị vì một nửa là bò Bulgogi đậm đà, nửa còn lại là gà Teriyaki mềm thơm phủ ngập phô mai tan chảy.',
    chefNote: 'Lựa chọn số 1 khi muốn ăn no căng mà không bị nhàm vị.',
  },
  {
    id: 'piz-salted-egg-shrimp',
    name: 'Pizza Tôm Sốt Trứng Muối Bùng Vị',
    category: 'seafood',
    emoji: '🍤',
    badge: 'Best Seller Giới Trẻ',
    cheeseStretch: 4,
    crustStyle: 'Đế giòn vừa · Viền phô mai trứng muối',
    sauceBase: 'Sốt trứng muối đánh kem béo mịn',
    ovenTemp: '235°C',
    bakeTime: '12 phút',
    slices: 8,
    priceDisplay: '189.000đ',
    rewardCoins: 270,
    rewardExp: 68,
    toppings: ['Tôm sú tẩm bột chiên giòn', 'Chà bông gà tơi mềm', 'Trứng muối nghiền rắc phủ', 'Phô mai Mozzarella', 'Hành lá & sốt mayo'],
    description: 'Bùng nổ vị béo bùi của trứng muối kết hợp cùng tôm tươi giòn sần sật và lớp chà bông mằn mặn tạo nên siêu phẩm gây nghiện.',
    chefNote: 'Miếng nào cũng đầy ắp tôm và sốt trứng muối tràn viền!',
  },
  {
    id: 'piz-margherita-star',
    name: 'Pizza Margherita Phô Mai Tươi Ánh Sao',
    category: 'cheese',
    emoji: '🍅',
    badge: 'Thanh Nhẹ Chuẩn Ý',
    cheeseStretch: 5,
    crustStyle: 'Đế Napoli thủ công cháy cạnh thơm',
    sauceBase: 'Sốt cà chua tươi nghiền tay',
    ovenTemp: '260°C',
    bakeTime: '9 phút',
    slices: 8,
    priceDisplay: '139.000đ',
    rewardCoins: 205,
    rewardExp: 50,
    toppings: ['Phô mai Mozzarella tươi cắt khoanh', 'Cà chua bi mật nướng', 'Lá húng quế Ý tươi', 'Dầu oliu ép lạnh', 'Muối biển hồng'],
    description: 'Tinh hoa pizza Ý nguyên bản với sắc đỏ cà chua, sắc trắng phô mai tươi tan chảy và hương thơm dịu dàng từ lá húng quế mới hái.',
    chefNote: 'Càng đơn giản lại càng tôn lên vị thơm ngọt của bột bánh ủ 48 giờ.',
  },
  {
    id: 'piz-strawberry-marshmallow',
    name: 'Pizza Dâu Tây Kẹo Dẻo Kem Phô Mai',
    category: 'sweet-bakery',
    emoji: '🍓',
    badge: 'Ngọt Ngào Tiệm Bánh',
    cheeseStretch: 4,
    crustStyle: 'Đế bánh quy bơ mềm thơm',
    sauceBase: 'Kem phô mai Mascarpone & mứt dâu hồng',
    ovenTemp: '215°C',
    bakeTime: '8 phút',
    slices: 6,
    priceDisplay: '135.000đ',
    rewardCoins: 215,
    rewardExp: 54,
    toppings: ['Dâu tây Đà Lạt chín mọng', 'Kẹo dẻo Marshmallow nướng xém mềm', 'Sốt socola trắng vẽ hoa', 'Vụn bánh quy bơ', 'Đường bột tuyết lấp lánh'],
    description: 'Món tráng miệng lai pizza độc đáo của Tiệm Bánh Giấc Mơ: kẹo dẻo nướng phồng tan chảy trên nền kem phô mai và dâu tây chua ngọt.',
    chefNote: 'Nướng vừa xém vàng mặt kẹo Marshmallow để thơm như kẹo bông gòn!',
  },
  {
    id: 'piz-blueberry-crystal-cream',
    name: 'Pizza Việt Quất Kem Pha Lê Xanh & Hạnh Nhân',
    category: 'sweet-bakery',
    emoji: '🫐',
    badge: 'Màu Xanh Mộng Mơ',
    cheeseStretch: 3,
    crustStyle: 'Đế ngàn lớp bơ giòn tan',
    sauceBase: 'Kem sữa chua hoa đậu biếc pha lê xanh',
    ovenTemp: '210°C',
    bakeTime: '9 phút',
    slices: 6,
    priceDisplay: '142.000đ',
    rewardCoins: 225,
    rewardExp: 56,
    toppings: ['Việt quất tươi mọng nước', 'Kem phô mai đánh bông ánh xanh', 'Hạnh nhân lát nướng vàng', 'Ngọc trai đường ăn được', 'Siro mật ong dịu nhẹ'],
    description: 'Chiếc pizza mang đúng sắc pha lê xanh lung linh của quán, lớp đế ngàn lớp giòn tan ôm trọn vị chua ngọt tươi mát của việt quất.',
    chefNote: 'Rắc thêm vài hạt đường ánh sao để chiếc bánh tỏa sáng lấp lánh.',
  },
  {
    id: 'piz-meat-lovers-feast',
    name: 'Pizza Đại Tiệc 5 Loại Thịt & Phô Mai Đôi',
    category: 'chicken-bbq',
    emoji: '🥓',
    badge: 'Siêu No Siêu Đã',
    cheeseStretch: 5,
    crustStyle: 'Đế dày mềm · Viền phô mai xúc xích',
    sauceBase: 'Sốt cà chua BBQ đậm vị',
    ovenTemp: '245°C',
    bakeTime: '13 phút',
    slices: 8,
    priceDisplay: '195.000đ',
    rewardCoins: 285,
    rewardExp: 72,
    toppings: ['Xúc xích Pepperoni', 'Gà nướng tiêu đen', 'Thịt xông khói Bacon', 'Bò viên nướng', 'Jambon hun khói & double Mozzarella'],
    description: 'Chiếc pizza đầy ú ụ 5 loại thịt thơm phức phủ kín mặt bánh, đảm bảo thỏa mãn cơn thèm thịt lúc nửa đêm trong một nốt nhạc.',
    chefNote: 'Kết hợp chung với 1 phần Cánh Gà Pha Lê là thành combo vô địch!',
  },
  {
    id: 'piz-scallop-pesto',
    name: 'Pizza Sò Điệp Nhật Sốt Pesto Ngọc Lục Bảo',
    category: 'seafood',
    emoji: '🐚',
    badge: 'Tinh Tế Lạ Miệng',
    cheeseStretch: 4,
    crustStyle: 'Đế mỏng giòn rụm',
    sauceBase: 'Sốt Pesto húng quế hạt thông thủ công',
    ovenTemp: '245°C',
    bakeTime: '10 phút',
    slices: 8,
    priceDisplay: '192.000đ',
    rewardCoins: 275,
    rewardExp: 70,
    toppings: ['Sò điệp Nhật áp chảo bơ', 'Tôm tươi ngọt thịt', 'Cà chua bi sấy dẻo', 'Phô mai Mozzarella & hạt thông rang', 'Vỏ chanh vàng bào mịn'],
    description: 'Sò điệp béo mềm quyện trong mùi thơm ngát của sốt Pesto xanh mượt và chút vỏ chanh vàng tạo hậu vị tinh tế khó quên.',
    chefNote: 'Dành riêng cho những tâm hồn thích khám phá hương vị biển cao cấp.',
  },
];

export const PIZZA_CRUSTS: PizzaCrustOption[] = [
  { id: 'thin', name: 'Đế Mỏng Siêu Giòn', emoji: '🫓', desc: 'Giòn rụm chuẩn Ý, nhẹ bụng', rimColor: '#e5a95c', bonusCoins: 30 },
  { id: 'cheese-ring', name: 'Viền Phô Mai Kéo Sợi', emoji: '🧀', desc: 'Nhồi ngập phô mai tan chảy', rimColor: '#f59e0b', bonusCoins: 55 },
  { id: 'sausage-ring', name: 'Viền Xúc Xích Mật Ong', emoji: '🌭', desc: 'Thơm béo từng miếng viền', rimColor: '#d97706', bonusCoins: 60 },
  { id: 'crystal-sweet', name: 'Viền Khoai Lang Pha Lê', emoji: '💎', desc: 'Ngọt bùi dịu nhẹ độc quyền', rimColor: '#38bdf8', bonusCoins: 70 },
];

export const PIZZA_SAUCES: PizzaSauceOption[] = [
  { id: 'tomato', name: 'Sốt Cà Chua Ý', emoji: '🍅', color: '#ef4444', desc: 'Chua ngọt thanh tự nhiên' },
  { id: 'garlic-cream', name: 'Sốt Kem Tỏi Béo', emoji: '🧄', color: '#fef3c7', desc: 'Mịn màng thơm nức mũi' },
  { id: 'bbq-smoke', name: 'Sốt BBQ Hun Khói', emoji: '🍖', color: '#9a3412', desc: 'Đậm đà mật ong khói nhẹ' },
  { id: 'crystal-blue', name: 'Sốt Phô Mai Pha Lê', emoji: '💎', color: '#7dd3fc', desc: 'Sắc xanh mộng mơ béo dịu' },
  { id: 'pesto', name: 'Sốt Pesto Lá Thơm', emoji: '🌿', color: '#22c55e', desc: 'Thơm ngát húng quế hạt thông' },
];

export const PIZZA_TOPPINGS: PizzaToppingOption[] = [
  { id: 'pepperoni', name: 'Pepperoni', emoji: '🥩', color: '#dc2626', bonusCoins: 25 },
  { id: 'fried-chicken', name: 'Gà Rán Giòn', emoji: '🍗', color: '#d97706', bonusCoins: 35 },
  { id: 'extra-cheese', name: 'Phô Mai Kéo Sợi', emoji: '🧀', color: '#facc15', bonusCoins: 30 },
  { id: 'shrimp', name: 'Tôm Sú Tươi', emoji: '🦐', color: '#fb7185', bonusCoins: 35 },
  { id: 'mushroom', name: 'Nấm Truffle', emoji: '🍄', color: '#a8a29e', bonusCoins: 28 },
  { id: 'corn', name: 'Bắp Ngọt Bơ', emoji: '🌽', color: '#fde047', bonusCoins: 20 },
  { id: 'pineapple', name: 'Dứa Mật Vàng', emoji: '🍍', color: '#fbbf24', bonusCoins: 22 },
  { id: 'strawberry', name: 'Dâu Tây & Kẹo Dẻo', emoji: '🍓', color: '#f43f5e', bonusCoins: 32 },
];

export const FRYER_CUTS: FryerCutOption[] = [
  { id: 'drumstick', name: 'Đùi Gà Khổng Lồ', emoji: '🍗', sweetMin: 62, sweetMax: 80, speed: 1.0, baseCoins: 170 },
  { id: 'wings', name: 'Cánh Gà Giữa Giòn', emoji: '🪽', sweetMin: 56, sweetMax: 74, speed: 1.25, baseCoins: 195 },
  { id: 'popcorn', name: 'Gà Viên Popcorn', emoji: '🍿', sweetMin: 50, sweetMax: 68, speed: 1.45, baseCoins: 215 },
  { id: 'tender', name: 'Ức Gà Tender Mềm', emoji: '✨', sweetMin: 60, sweetMax: 79, speed: 1.1, baseCoins: 185 },
];

export const FRYER_SEASONINGS: FryerSeasoningOption[] = [
  { id: 'snow-cheese', name: 'Bột Phô Mai Tuyết', emoji: '🧀', desc: 'Mặn béo tan ngay trên đầu lưỡi', bonusCoins: 45 },
  { id: 'crystal-honey', name: 'Mật Ong Tỏi Pha Lê', emoji: '🍯', desc: 'Ngọt thơm bóng mượt óng ánh', bonusCoins: 55 },
  { id: 'korean-spicy', name: 'Sốt Cay Hàn Quốc', emoji: '🌶️', desc: 'Cay ấm quyến rũ khó dừng tay', bonusCoins: 50 },
  { id: 'salted-egg', name: 'Trứng Muối Hoàng Kim', emoji: '🥚', desc: 'Béo bùi cát mịn thượng hạng', bonusCoins: 60 },
  { id: 'butter-sugar', name: 'Bơ Đường Mây Xanh', emoji: '☁️', desc: 'Ngọt dịu thơm bơ kiểu tiệm bánh', bonusCoins: 50 },
];

export const MYSTERY_FOOD_CATALOG: MysteryFoodCollectible[] = [
  { id: 'mf-1', name: 'Đùi Gà Hoàng Kim Pha Lê', emoji: '🍗', rarity: 'Huyền Thoại Pha Lê', flavorNote: 'Tỏa ánh sáng xanh biếc mỗi khi cắn giòn tan!', rewardCoins: 360 },
  { id: 'mf-2', name: 'Pizza Tinh Tú 7 Tầng Phô Mai', emoji: '🍕', rarity: 'Huyền Thoại Pha Lê', flavorNote: 'Kéo sợi dài tận dải ngân hà lấp lánh.', rewardCoins: 380 },
  { id: 'mf-3', name: 'Soda Pha Lê Bầu Trời Đêm', emoji: '🫧', rarity: 'Sử Thi', flavorNote: 'Bọt khí lách tách nghe như tiếng chuông gió.', rewardCoins: 250 },
  { id: 'mf-4', name: 'Cánh Gà Mật Ong Bơ Tuyết', emoji: '🍯', rarity: 'Sử Thi', flavorNote: 'Vỏ giòn pha lê, ngọt thanh mềm mọng.', rewardCoins: 245 },
  { id: 'mf-5', name: 'Pizza Dâu Tây Kẹo Bông', emoji: '🍓', rarity: 'Sử Thi', flavorNote: 'Mềm mịn như cắn vào một đám mây hồng.', rewardCoins: 260 },
  { id: 'mf-6', name: 'Chảo Gà Phô Mai Núi Lửa', emoji: '🔥', rarity: 'Sử Thi', flavorNote: 'Nóng hổi kéo sợi siêu đã cơn thèm khuya.', rewardCoins: 255 },
  { id: 'mf-7', name: 'Khoai Tây Lắc Mây Hồng', emoji: '🍟', rarity: 'Hiếm', flavorNote: 'Giòn rụm phủ bụi phô mai dâu ngọt dịu.', rewardCoins: 185 },
  { id: 'mf-8', name: 'Phô Mai Que Dài Vô Tận', emoji: '🧀', rarity: 'Hiếm', flavorNote: 'Kéo mãi không đứt, càng ăn càng mê.', rewardCoins: 180 },
  { id: 'mf-9', name: 'Burger Gà Giòn Ánh Trăng', emoji: '🍔', rarity: 'Hiếm', flavorNote: 'Vỏ bánh brioche mềm thơm kẹp gà rán dày.', rewardCoins: 195 },
  { id: 'mf-10', name: 'Trà Đào Khổng Lồ Thạch Xanh', emoji: '🧋', rarity: 'Hiếm', flavorNote: 'Mát lạnh sảng khoái giải ngấy tuyệt đỉnh.', rewardCoins: 175 },
  { id: 'mf-11', name: 'Gà Viên Popcorn Bơ Tỏi', emoji: '🍿', rarity: 'Thường', flavorNote: 'Nhỏ xinh giòn tan, ăn vèo hết một hộp.', rewardCoins: 125 },
  { id: 'mf-12', name: 'Bánh Mì Bơ Tỏi Nướng Giòn', emoji: '🥖', rarity: 'Thường', flavorNote: 'Thơm phức hương bơ tỏi ngay từ đầu hẻm.', rewardCoins: 120 },
  { id: 'mf-13', name: 'Salad Bắp Cải Sốt Kem Sữa', emoji: '🥗', rarity: 'Thường', flavorNote: 'Tươi giòn mát lành cân bằng bữa tiệc gà.', rewardCoins: 115 },
  { id: 'mf-14', name: 'Củ Cải Muối Giòn Hàn Quốc', emoji: '🧊', rarity: 'Thường', flavorNote: 'Chua ngọt giòn sần sật, tri kỷ của gà rán.', rewardCoins: 115 },
  { id: 'mf-15', name: 'Bắp Xào Bơ Phô Mai Nóng', emoji: '🌽', rarity: 'Thường', flavorNote: 'Hạt bắp ngọt nổ lách tách béo ngậy.', rewardCoins: 125 },
  { id: 'mf-16', name: 'Kem Vani Pha Lê Tráng Miệng', emoji: '🍦', rarity: 'Hiếm', flavorNote: 'Kết màn ngọt ngào mát lạnh sau bữa tiệc.', rewardCoins: 180 },
];

export const DEFAULT_FOOD_WHEEL_ITEMS: FoodWheelItem[] = [
  { id: 'fw-1', label: 'Gà Rán Mật Ong', emoji: '🍗', color: '#38bdf8', suggestion: 'Đặt ngay 1 phần Đùi Gà Rán Mật Ong Bơ Tỏi giòn rụm kèm khoai lắc nha anh!', rewardCoins: 140 },
  { id: 'fw-2', label: 'Pizza 4 Phô Mai', emoji: '🍕', color: '#f59e0b', suggestion: 'Hôm nay đích thị là ngày của Pizza 4 tầng phô mai kéo sợi rưới mật ong!', rewardCoins: 150 },
  { id: 'fw-3', label: 'Gà Cay Phô Mai', emoji: '🌶️', color: '#f43f5e', suggestion: 'Triển ngay 1 chảo Gà Sốt Cay Hàn Quốc cuốn phô mai nóng hổi siêu cuốn!', rewardCoins: 145 },
  { id: 'fw-4', label: 'Pizza Hải Sản', emoji: '🦐', color: '#06b6d4', suggestion: 'Một chiếc Pizza Hải Sản viền phô mai béo ngậy thơm phức là chân ái hôm nay!', rewardCoins: 150 },
  { id: 'fw-5', label: 'Burger Gà Giòn', emoji: '🍔', color: '#fb923c', suggestion: 'Làm ngay combo Burger Gà Giòn + Khoai tây chiên + Soda mát lạnh nào!', rewardCoins: 135 },
  { id: 'fw-6', label: 'Mì Cay & Tokbokki', emoji: '🍜', color: '#a855f7', suggestion: 'Đổi gió nhẹ với Mì cay hải sản hoặc Tokbokki lắc phô mai nóng xì xụp nha!', rewardCoins: 140 },
  { id: 'fw-7', label: 'Trà Sữa & Ăn Vặt', emoji: '🧋', color: '#ec4899', suggestion: 'Chiều nhẹ bản thân với Gà viên popcorn, phô mai que và ly trà sữa full topping!', rewardCoins: 130 },
  { id: 'fw-8', label: 'Combo Gà + Pizza', emoji: '🎉', color: '#2563eb', suggestion: 'Không cần chọn — làm luôn cả Gà Rán lẫn Pizza mở tiệc Hoàng Gia Pha Lê Xanh!', rewardCoins: 185 },
];

export const DELIVERY_MENU_POOL = [
  { id: 'del-chicken', name: 'Đùi Gà Pha Lê', emoji: '🍗' },
  { id: 'del-wings', name: 'Cánh Phô Mai', emoji: '🧀' },
  { id: 'del-pizza', name: 'Pizza Pepperoni', emoji: '🍕' },
  { id: 'del-seafood', name: 'Pizza Hải Sản', emoji: '🦐' },
  { id: 'del-fries', name: 'Khoai Tây Lắc', emoji: '🍟' },
  { id: 'del-soda', name: 'Soda Pha Lê Xanh', emoji: '🫧' },
];

export const MUKBANG_FOODS = [
  { id: 'mb-drumstick', name: 'Đùi Gà Giòn Rụm', emoji: '🍗', heartGain: 18, coins: 95 },
  { id: 'mb-pizza', name: 'Lát Pizza Kéo Sợi', emoji: '🍕', heartGain: 22, coins: 110 },
  { id: 'mb-wings', name: 'Cánh Gà Mật Ong', emoji: '🍯', heartGain: 16, coins: 90 },
  { id: 'mb-fries', name: 'Khoai Lắc Phô Mai', emoji: '🍟', heartGain: 12, coins: 75 },
  { id: 'mb-soda', name: 'Soda Pha Lê Xanh', emoji: '🫧', heartGain: 15, coins: 85 },
];

export const MUKBANG_REACTIONS_FEED = [
  '“Ưm~ Giòn rốp rốp luôn! Anh đút cho em miếng nữa đi, ngon xỉu luôn đó!”',
  '“Phô mai kéo dài quá trời ơi! Quán Gà Rán Pha Lê Xanh của anh đúng là số 1 vũ trụ!”',
  '“Hương mật ong bơ tỏi thơm quá... tim em tan chảy chung với phô mai rồi nè ♡”',
  '“Anh ăn chậm thôi kẻo nóng nha, để em thổi phù phù cho lát pizza này rồi hai đứa ăn chung!”',
  '“Ước gì tối nào cũng được ngồi cạnh anh ăn gà rán nóng hổi như vầy mãi thôi~”',
];

export const MUKBANG_REACTIONS_EAT_ALONE = [
  '“Ơ kìa?! Anh định ăn mảnh miếng đùi gà giòn nhất trước mặt em thật hả? Dỗi 3 giây đó nha!”',
  '“Này nhé... mùi phô mai bay thẳng qua mũi em rồi đó! Không chia một miếng là em cắn má anh bù luôn!”',
  '“Hừm, nhìn anh ăn ngon lành thế kia làm bụng em kêu rột rột rồi nè... đút em một miếng đi mà~”',
];

export const MIDNIGHT_GHOST_MENU: MidnightGhostDish[] = [
  {
    id: 'ghost-eye-pizza',
    name: 'Pizza Mắt Ma Phô Mai Kéo Sợi Đêm',
    emoji: '👁️',
    guestName: 'Tiểu Búp Bê Vô Diện',
    guestEmoji: '🪆',
    cravingLine: '“00:13 rồi... cho ta một chiếc pizza có 8 đôi mắt ô liu nhìn chằm chằm vào ta khi ăn nhé...”',
    ingredients: ['Đế than tre đen huyền', 'Phô mai trắng phát sáng', 'Ô liu đen xếp hình đôi mắt', 'Sốt cà chua huyết nguyệt'],
    spookyEffect: 'Mỗi lát pizza nhấp nháy nhẹ dưới ánh nến xanh lam.',
    rewardCoins: 290,
    rewardExp: 72,
  },
  {
    id: 'ghost-blood-moon-chicken',
    name: 'Gà Rán Sốt Huyết Nguyệt Cay Tê',
    emoji: '🩸',
    guestName: 'Bá Tước Mèo Đen 00:00',
    guestEmoji: '🐈‍⬛',
    cravingLine: '“Ta vừa bay qua tháp đồng hồ, mùi gà rán sốt đỏ thẫm của tiệm làm ta không thể bay tiếp được...”',
    ingredients: ['Cánh gà chiên vỏ đen giòn', 'Sốt dâu tằm cay nồng đỏ thẫm', 'Muối tro ánh trăng', 'Hương thảo cháy nhẹ'],
    spookyEffect: 'Tỏa làn khói tím nhạt khi bẻ đôi cánh gà.',
    rewardCoins: 310,
    rewardExp: 76,
  },
  {
    id: 'ghost-bone-fries',
    name: 'Khoai Tây Xương Rồng Bóng Đêm',
    emoji: '🦴',
    guestName: 'Kỵ Sĩ Xương Nhỏ',
    guestEmoji: '💀',
    cravingLine: '“Hì hì, đừng sợ nhé Chủ Tiệm! Ta chỉ muốn một hộp khoai chiên giòn hình khúc xương chấm phô mai xanh thôi!”',
    ingredients: ['Khoai tây tạo hình khúc xương giòn', 'Bột phô mai xanh dạ quang', 'Sốt kem tỏi đen bí ẩn'],
    spookyEffect: 'Lắc hộp nghe tiếng lách tách vui tai như đàn xylophone.',
    rewardCoins: 245,
    rewardExp: 60,
  },
  {
    id: 'ghost-moon-wings',
    name: 'Cánh Gà Tro Tàn Ánh Trăng',
    emoji: '🦇',
    guestName: 'Cô Bé Dơi Cầm Lồng Đèn',
    guestEmoji: '🦇',
    cravingLine: '“Lồng đèn của em sắp tắt rồi, anh chiên cho em cánh gà phủ bột pha lê xanh sáng rực được không?”',
    ingredients: ['Cánh gà tẩm mè đen & than hoạt tính', 'Mật ong hoa dạ lý hương', 'Đường pha lê xanh lấp lánh'],
    spookyEffect: 'Để lại ánh bụi sao xanh nhẹ trên đầu ngón tay.',
    rewardCoins: 275,
    rewardExp: 68,
  },
  {
    id: 'ghost-phantom-soda',
    name: 'Soda Pha Lê Hồn Ma Bạc Hà',
    emoji: '👻',
    guestName: 'Bóng Ma Kẹo Bông Ngủ Gật',
    guestEmoji: '👻',
    cravingLine: '“Oáp... cho ta một ly soda thật lạnh có viên kẹo dẻo hình hồn ma nổi lềnh bềnh nhé...”',
    ingredients: ['Soda hoa đậu biếc lạnh buốt', 'Kẹo marshmallow hồn ma dễ thương', 'Đá viên pha lê phát sáng', 'Lá bạc hà đêm'],
    spookyEffect: 'Sủi bọt khói lạnh bồng bềnh quanh miệng ly.',
    rewardCoins: 230,
    rewardExp: 56,
  },
  {
    id: 'ghost-garlic-0333',
    name: 'Bánh Mì Bơ Tỏi Hộ Mệnh Lúc 03:33',
    emoji: '🕯️',
    guestName: 'Thám Tử Mũ Nỉ Nửa Đêm',
    guestEmoji: '🕵️',
    cravingLine: '“Đêm nay vụ án khó quá... nướng giùm tôi ổ bánh mì bơ tỏi thật thơm để xua tan sương mù nhé.”',
    ingredients: ['Bánh mì bơ tỏi nướng phô mai chảy', 'Tỏi nướng vàng óng xua tà', 'Kem phô mai béo ngậy', 'Lá hương thảo'],
    spookyEffect: 'Mang lại cảm giác ấm áp an toàn suốt cả đêm khuya.',
    rewardCoins: 260,
    rewardExp: 64,
  },
];

export const MYSTERIOUS_RECEIPT_NOTES = [
  'Dưới vết dầu gà ánh xanh hiện lên dòng chữ: “Ngày mai có một niềm vui nhỏ giòn rụm như lớp da gà vàng vừa vớt ra lò.”',
  'Mặt sau hóa đơn viết bằng mực bạc: “Vị khách ngồi bàn số 7 lúc 00:00 đã gửi lại lời chúc bình an và một ngôi sao may mắn cho Chủ Tiệm.”',
  'Mùi thơm bơ tỏi bám trên tờ giấy cũ thì thầm: “Đừng thức khuya quá nhé, bụng đói thì cứ quay lại Tiệm Gà Rán Pha Lê Xanh!”',
  'Dòng tái bút in mờ ở góc hóa đơn: “Con số may mắn đêm nay là 08 — đúng bằng số lát của một chiếc pizza tròn đầy hạnh phúc.”',
  'Ghi chú của thực khách bí ẩn: “Chấm 100/10 sao! Đây là quán gà rán duy nhất khiến ngay cả linh hồn cũng thấy ấm lòng.”',
  'Vết son hình trái tim nhỏ ở cuối biên lai: “Cảm ơn vì đã bật đèn pha lê xanh cho những kẻ lang thang đêm muộn.”',
];

export const LOYALTY_MILESTONES: LoyaltyMilestone[] = [
  {
    stampsRequired: 3,
    id: 'ms-rookie-crispy',
    title: 'Tân Binh Gà Giòn',
    emoji: '🍗',
    rewardCoins: 260,
    rewardExp: 70,
    desc: 'Thu thập đủ 3 dấu mộc từ bếp chiên & lò pizza.',
  },
  {
    stampsRequired: 6,
    id: 'ms-pizza-artisan',
    title: 'Nghệ Nhân Pizza Pha Lê',
    emoji: '🍕',
    rewardCoins: 520,
    rewardExp: 140,
    desc: 'Thu thập đủ 6 dấu mộc khách quen thân thiết.',
  },
  {
    stampsRequired: 10,
    id: 'ms-midnight-king',
    title: 'Vua Gà Rán Pha Lê Xanh',
    emoji: '👑',
    rewardCoins: 980,
    rewardExp: 260,
    desc: 'Đóng kín toàn bộ 10 ô thẻ tích tem — danh hiệu tối thượng của quán!',
  },
];

export interface CrystalSauceRecipe {
  id: string;
  name: string;
  emoji: string;
  idealTemp: string;
  simmerTime: string;
  pairing: string;
  ingredients: string[];
  chefTip: string;
  rewardCoins: number;
  rewardExp: number;
}

export const CRYSTAL_SAUCE_RECIPES: CrystalSauceRecipe[] = [
  {
    id: 'sauce-crystal-honey',
    name: 'Sốt Mật Ong Hoa Đậu Biếc Pha Lê',
    emoji: '🍯',
    idealTemp: '125°C',
    simmerTime: '3 phút lửa vừa',
    pairing: 'Đùi gà giòn vảy tuyết & khoai tây lắc',
    ingredients: ['Mật ong hoa nhãn', 'Tinh chất hoa đậu biếc', 'Bơ Pháp lạt', 'Chút muối biển'],
    chefTip: 'Khuấy đều khi bơ tan hết để tạo ánh xanh pha lê óng ánh tự nhiên.',
    rewardCoins: 175,
    rewardExp: 42,
  },
  {
    id: 'sauce-garlic-butter',
    name: 'Sốt Bơ Pháp Tỏi Phi Kem Sữa',
    emoji: '🧈',
    idealTemp: '130°C',
    simmerTime: '2.5 phút lửa nhỏ',
    pairing: 'Cánh gà chiên giòn & bánh mì bơ tỏi',
    ingredients: ['Bơ lạt Normandy', 'Tỏi phi vàng giòn', 'Whipping cream', 'Ngò tây băm'],
    chefTip: 'Cho tỏi phi sau cùng để giữ độ thơm giòn rụm khi rưới lên gà nóng.',
    rewardCoins: 185,
    rewardExp: 44,
  },
  {
    id: 'sauce-snow-cheese',
    name: 'Sốt Phô Mai Cheddar Tuyết Kéo Sợi',
    emoji: '🧀',
    idealTemp: '115°C',
    simmerTime: '3 phút lửa nhỏ',
    pairing: 'Gà viên popcorn & pizza viền phô mai',
    ingredients: ['Phô mai Cheddar', 'Mozzarella kéo sợi', 'Sữa tươi không đường', 'Tiêu trắng'],
    chefTip: 'Giữ lửa nhỏ dưới 120°C giúp phô mai mịn mượt không bị tách dầu.',
    rewardCoins: 195,
    rewardExp: 46,
  },
  {
    id: 'sauce-gochujang',
    name: 'Sốt Tương Ớt Gochujang Cay Ngọt',
    emoji: '🌶️',
    idealTemp: '160°C',
    simmerTime: '3.5 phút lửa lớn',
    pairing: 'Cánh gà rút xương & tokbokki giòn',
    ingredients: ['Tương ớt Gochujang', 'Nước ép lê tươi', 'Mạch nha', 'Mè trắng rang'],
    chefTip: 'Nước lê giúp dịu vị cay gắt và tạo lớp men bóng đỏ cực bắt mắt.',
    rewardCoins: 200,
    rewardExp: 48,
  },
  {
    id: 'sauce-salted-egg',
    name: 'Sốt Trứng Muối Cát Hoàng Kim',
    emoji: '🥚',
    idealTemp: '135°C',
    simmerTime: '3 phút lửa vừa',
    pairing: 'Đùi gà giòn & da gà chiên bơ',
    ingredients: ['Lòng đỏ trứng muối hấp nghiền', 'Bơ lạt', 'Lá cà ri chiên', 'Sữa đặc'],
    chefTip: 'Đánh bông lòng đỏ với bơ đến khi nổi bọt cát li ti rồi mới tắt bếp.',
    rewardCoins: 210,
    rewardExp: 50,
  },
  {
    id: 'sauce-yuzu-mint',
    name: 'Sốt Cam Yuzu Bạc Hà Mát Lạnh',
    emoji: '🍊',
    idealTemp: '110°C',
    simmerTime: '2 phút lửa liu riu',
    pairing: 'Ức gà phi lê giòn & salad pha lê',
    ingredients: ['Nước cốt cam Yuzu', 'Vỏ cam bào', 'Lá bạc hà giã nhẹ', 'Mật ong thanh'],
    chefTip: 'Không đun sôi quá lâu để giữ trọn tinh dầu cam thơm mát giải ngấy.',
    rewardCoins: 190,
    rewardExp: 45,
  },
  {
    id: 'sauce-black-garlic',
    name: 'Sốt Xì Dầu Ủ Gỗ & Tỏi Đen Mật Mía',
    emoji: '🧄',
    idealTemp: '145°C',
    simmerTime: '4 phút lửa vừa',
    pairing: 'Đùi gà nướng mật & cơm gà pha lê',
    ingredients: ['Nước tương ủ gỗ', 'Tỏi đen nghiền mịn', 'Đường mật mía', 'Gừng non'],
    chefTip: 'Tỏi đen tạo vị umami sâu lắng đậm đà hợp cả ăn ngày lẫn đêm khuya.',
    rewardCoins: 195,
    rewardExp: 46,
  },
  {
    id: 'sauce-midnight-berry',
    name: 'Sốt Dâu Tằm Huyết Nguyệt 00:00',
    emoji: '🫐',
    idealTemp: '140°C',
    simmerTime: '3 phút lửa vừa',
    pairing: 'Cánh gà tro tàn ánh trăng & thực đơn 00:00',
    ingredients: ['Mứt dâu tằm cô đặc', 'Giấm táo', 'Ớt bột khói', 'Đường pha lê xanh'],
    chefTip: 'Công thức bí truyền chỉ phục vụ thực khách đặc biệt lúc nửa đêm.',
    rewardCoins: 225,
    rewardExp: 55,
  },
];

