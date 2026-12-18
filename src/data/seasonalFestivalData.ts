import type { EntertainmentLocation } from './entertainmentData';

export const FESTIVAL_CORNER_DISTRICT = 'Lễ Hội & Mùa Yêu Thương' as const;

export const FESTIVAL_CORNER_LOCATIONS: EntertainmentLocation[] = [
  {
    id: 'chuoi-su-kien-giang-sinh',
    name: 'Chuỗi Sự Kiện Giáng Sinh 25/12',
    district: FESTIVAL_CORNER_DISTRICT,
    emoji: '🎄',
    tagline: 'Giới hạn đến hết 25/12 · 4 minigame Noel, nhiệm vụ sự kiện, rương mốc & shop quà Tuyết Vàng',
    description:
      'Chuỗi hoạt động Giáng Sinh giới hạn đến hết 23:59:59 ngày 25/12/2026: Đại Chiến Ném Bóng Tuyết, Tiệm Bánh Gừng & Cacao, Phân Loại Quà Xe Trượt Tuyết, Lật Thẻ Ký Ức Đêm Thánh cùng 5 rương mốc quà và bảng xếp hạng Đua Top Giáng Sinh.',
    activities: ['Đại Chiến Ném Bóng Tuyết', '3 Minigame Noel Giới Hạn', 'Shop Quà & Đua Top 25/12'],
    rewards: ['Dream', 'Candy', 'Star', 'Bông Tuyết Vàng', 'Quà Noel Giới Hạn'],
    accentColor: '#dcfce7',
    mode: 'christmas-event-2026',
    baseCoins: 550,
    baseExp: 400,
    dropPool: [],
  },
  {
    id: 'minigame-nem-bong-tuyet',
    name: 'Đại Chiến Ném Bóng Tuyết Noel',
    district: FESTIVAL_CORNER_DISTRICT,
    emoji: '☃️',
    tagline: 'Minigame ném bóng tuyết 2D tốc độ cao · Phá tuyết địch, combo Bão Tuyết Mega-Ball & ghi điểm Đua Top 25/12',
    description:
      'Đấu trường ném bóng tuyết sân vườn Giáng Sinh tương tác trực tiếp trên Canvas: nhắm ném bóng tuyết hạ Người Tuyết, Yêu Tinh Nghịch, Tuần Lộc Mũi Đỏ, chặn bóng địch bay tới, tích combo 5x phóng Bão Tuyết Mega-Ball!',
    activities: ['Ngắm bắn Canvas 2D mượt mà', 'Chặn bóng địch & nạp tuyết', 'Combo 5x Bão Tuyết Mega-Ball'],
    rewards: ['Dream', 'Candy', 'Star', 'Điểm Sự Kiện Noel'],
    accentColor: '#e0f2fe',
    mode: 'snowball-fight-game',
    baseCoins: 520,
    baseExp: 380,
    dropPool: [],
  },
  {
    id: 'boc-que-socola-14-2',
    name: 'Bốc Quẻ Socola 14/2',
    district: FESTIVAL_CORNER_DISTRICT,
    emoji: '🍫',
    tagline: 'Bóc viên socola Valentine bí mật & nhận lời nhắn ngọt ngào ngẫu nhiên ngày 14/2',
    description:
      'Chọn hương vị socola Valentine yêu thích trong hộp quà nhung đỏ, mở lớp giấy bạc vàng óng để bốc quẻ tình yêu 14/2 và cất vào Sổ Quẻ Socola.',
    activities: ['Bốc quẻ Socola 14/2', '6 hương vị Truffle cao cấp', 'Lưu Sổ Quẻ Valentine'],
    rewards: ['Dream', 'Candy', 'Star', 'Lời Nhắn 14/2'],
    accentColor: '#f8d7da',
    mode: 'sweet-corner',
    baseCoins: 410,
    baseExp: 26,
    dropPool: [],
  },
  {
    id: 'le-hoi-den-long',
    name: 'Quảng Trường Lễ Hội & Hoa Đăng',
    district: FESTIVAL_CORNER_DISTRICT,
    emoji: '🏮',
    tagline: 'Phóng đèn hoa đăng đêm hội, ngắm pháo hoa tương tác & dạo hội chợ 4 mùa',
    description:
      'Viết điều ước lên chiếc đèn hoa đăng rực sáng, thả bay lên bầu trời đêm lễ hội và chạm bầu trời để bắn pháo hoa rực rỡ cùng nhân vật yêu thích.',
    activities: ['Phóng đèn hoa đăng', 'Chạm bắn pháo hoa', 'Đổi 4 mùa lễ hội'],
    rewards: ['Dream', 'Candy', 'Star', 'Đèn Hoa Đăng'],
    accentColor: '#ffedd5',
    mode: 'sweet-corner',
    baseCoins: 430,
    baseExp: 28,
    dropPool: [],
  },
  {
    id: 'xuong-socola-nghe-thuat',
    name: 'Xưởng Socola Nghệ Thuật',
    district: 'Phố Ẩm Thực',
    emoji: '🫕',
    tagline: 'Đổ khuôn socola thủ công, nhúng Fondue dâu tây & gói quà tặng nhân vật',
    description:
      'Tự tay chọn cacao nguyên chất, đổ khuôn trái tim/vương miện, rắc vàng lá 24K rồi nhúng dâu tây qua thác socola chảy ấm áp.',
    activities: ['Đổ khuôn Socola 3 bước', 'Nhúng thác Fondue', 'Gói hộp tặng nhân vật'],
    rewards: ['Dream', 'Candy', 'Star', 'Socola Thủ Công'],
    accentColor: '#fde6d8',
    mode: 'sweet-corner',
    baseCoins: 440,
    baseExp: 30,
    dropPool: [],
  },
  {
    id: 'dem-noel-tuyet-roi',
    name: 'Đêm Noel Tuyết Rơi',
    district: FESTIVAL_CORNER_DISTRICT,
    emoji: '🎄',
    tagline: 'Trang trí cây thông Noel, mở 24 ô Lịch Mùa Vọng & sưởi ấm bên lò sưởi',
    description:
      'Treo quả châu, chuông vàng, ngôi sao lên cây thông tuyết lung linh, bật hiệu ứng tuyết rơi lãng mạn và mở từng ô quà Lịch Mùa Vọng.',
    activities: ['Trang trí Cây Thông Noel', 'Mở 24 ô Mùa Vọng', 'Pha cacao & tuyết rơi'],
    rewards: ['Dream', 'Candy', 'Star', 'Quà Giáng Sinh'],
    accentColor: '#dcfce7',
    mode: 'sweet-corner',
    baseCoins: 450,
    baseExp: 32,
    dropPool: [],
  },
  {
    id: 'valentine-14-2-lang-man',
    name: 'Thiên Đường Hẹn Hò 14/2',
    district: FESTIVAL_CORNER_DISTRICT,
    emoji: '💝',
    tagline: 'Viết thiệp tỏ tình 14/2, khóa ổ khóa tình yêu & tạo kịch bản hẹn hò',
    description:
      'Chọn Socola Chân Ái hay Socola Nghĩa Vụ, khắc tên lên Ổ Khóa Tình Yêu treo cầu ánh sao và xoay kịch bản hẹn hò Valentine lãng mạn.',
    activities: ['Khóa Tình Yêu Cầu Sao', 'Thiệp Tỏ Tình 14/2', 'Kịch bản hẹn hò ngẫu nhiên'],
    rewards: ['Dream', 'Candy', 'Star', 'Ổ Khóa Tình Yêu'],
    accentColor: '#ffe4ef',
    mode: 'sweet-corner',
    baseCoins: 460,
    baseExp: 32,
    dropPool: [],
  },
];

// 1. Bốc Quẻ Socola 14/2
export interface ChocolateFlavorDef {
  id: string;
  name: string;
  emoji: string;
  shellHex: string;
  swirlHex: string;
  foilHex: string;
  vibeTag: string;
}

export const CHOCOLATE_142_FLAVORS: ChocolateFlavorDef[] = [
  {
    id: 'ruby-berry',
    name: 'Socola Dâu Ruby 14/2',
    emoji: '🍓',
    shellHex: '#ec4899',
    swirlHex: '#fbcfe8',
    foilHex: '#fda4af',
    vibeTag: 'Rung Động Ngọt Ngào',
  },
  {
    id: 'dark-velvet',
    name: 'Socola Đen Nhung Đỏ',
    emoji: '🖤',
    shellHex: '#451a03',
    swirlHex: '#f43f5e',
    foilHex: '#fbbf24',
    vibeTag: 'Say Đắm Khó Cưỡng',
  },
  {
    id: 'milk-honey',
    name: 'Socola Sữa Mật Ong',
    emoji: '🍯',
    shellHex: '#9a5b25',
    swirlHex: '#fde68a',
    foilHex: '#f59e0b',
    vibeTag: 'Ấm Áp Dịu Dàng',
  },
  {
    id: 'white-snow',
    name: 'Socola Trắng Kem Vani',
    emoji: '🤍',
    shellHex: '#fef3c7',
    swirlHex: '#f9a8d4',
    foilHex: '#e9d5ff',
    vibeTag: 'Thuần Khiết Lãng Mạn',
  },
  {
    id: 'matcha-jade',
    name: 'Socola Matcha Hạnh Nhân',
    emoji: '🍵',
    shellHex: '#15803d',
    swirlHex: '#bbf7d0',
    foilHex: '#86efac',
    vibeTag: 'Bình Yên Chậm Nhịp',
  },
  {
    id: 'salted-caramel',
    name: 'Socola Caramel Muối Biển',
    emoji: '✨',
    shellHex: '#78350f',
    swirlHex: '#fb923c',
    foilHex: '#fde047',
    vibeTag: 'Bất Ngờ Thú Vị',
  },
];

export interface Chocolate142FortuneDef {
  title: string;
  message: string;
  dateTip: string;
  sweetRate: number;
}

export const CHOCOLATE_142_FORTUNES: Chocolate142FortuneDef[] = [
  {
    title: 'Quẻ Chân Ái Đỏ Thắm',
    message: 'Người ấy đang lén nghĩ đến nụ cười của bạn nhiều hơn bạn tưởng đấy. Đêm 14/2 này chỉ cần một lời nhắn nhỏ cũng đủ làm tim cả hai tan chảy.',
    dateTip: 'Cùng nhấm nháp socola nóng dưới ánh đèn vàng ấm.',
    sweetRate: 99,
  },
  {
    title: 'Quẻ Kẹo Bông Thầm Thương',
    message: 'Một tín hiệu ngọt ngào bất ngờ sắp gõ cửa trái tim bạn trong ngày 14/2. Đừng ngại ngùng đáp lại bằng một chiếc ôm thật chặt nhé!',
    dateTip: 'Tặng nhau một thanh socola kèm mẩu giấy viết tay.',
    sweetRate: 95,
  },
  {
    title: 'Quẻ Trăng Mật Hoa Hồng',
    message: 'Hôm nay vận đào hoa nở rộ như cánh hồng ướp socola! Mọi cuộc trò chuyện dịu dàng đều dễ hóa thành kỷ niệm đáng nhớ suốt cả năm.',
    dateTip: 'Dạo phố đêm và chia sẻ một hộp truffle 6 viên.',
    sweetRate: 98,
  },
  {
    title: 'Quẻ Cacao Ấm Lòng',
    message: 'Dù ngoài trời có se lạnh, luôn có một trái tim sẵn sàng giữ tay bạn thật ấm. Hãy cho phép bản thân được chiều chuộng hết mực trong ngày Valentine.',
    dateTip: 'Nghe một bản nhạc du dương và pha ly cacao marshmallow.',
    sweetRate: 92,
  },
  {
    title: 'Quẻ Mật Ngọt Bất Ngờ',
    message: 'Đằng sau vẻ ngoài điềm tĩnh là một người đang âm thầm chuẩn bị điều lãng mạn dành riêng cho bạn. Hãy mở lòng đón nhận món quà 14/2 này!',
    dateTip: 'Chụp chung một tấm ảnh lưu niệm cùng món bánh ngọt.',
    sweetRate: 96,
  },
  {
    title: 'Quẻ Nơ Hồng Định Mệnh',
    message: 'Sợi chỉ đỏ tơ hồng đang khẽ rung lên báo hiệu một bước tiến mới cực kỳ ngọt ngào giữa hai người. Độ hợp đôi hôm nay đạt đỉnh!',
    dateTip: 'Cùng chọn một bộ phim lãng mạn tại Rạp Chiếu Phim Mini.',
    sweetRate: 100,
  },
  {
    title: 'Quẻ Vani Dịu Êm',
    message: 'Tình yêu không cần ồn ào, chỉ cần hai người cùng lặng lẽ chia đôi miếng bánh socola cũng đã là hạnh phúc trọn vẹn nhất ngày 14/2.',
    dateTip: 'Viết 3 điều bạn trân trọng nhất về đối phương.',
    sweetRate: 93,
  },
  {
    title: 'Quẻ Hạnh Nhân Giòn Tan',
    message: 'Chút giận dỗi vu vơ sẽ nhanh chóng tan biến như lớp socola mềm trên đầu lưỡi, nhường chỗ cho tiếng cười giòn tan và cái nắm tay không buông.',
    dateTip: 'Gửi tặng một sticker dễ thương kèm lời khen thật lòng.',
    sweetRate: 91,
  },
  {
    title: 'Quẻ Ánh Sao Đêm 14/2',
    message: 'Khoảnh khắc đẹp nhất không nằm ở món quà đắt tiền, mà là ánh mắt nhìn nhau long lanh dưới bầu trời đầy sao đêm Valentine.',
    dateTip: 'Thả một điều ước 14/2 vào Lọ Thủy Tinh Sao Giấy.',
    sweetRate: 97,
  },
  {
    title: 'Quẻ Tự Thương Lấy Mình',
    message: 'Ngày 14/2 này cũng đừng quên tặng chính mình viên socola ngon nhất — vì người xứng đáng được yêu thương nhất luôn bắt đầu từ chính bạn.',
    dateTip: 'Tự thưởng một buổi tối thư giãn trọn vẹn ở Tiệm Bánh.',
    sweetRate: 94,
  },
  {
    title: 'Quẻ Bức Thư Dấu Sáp',
    message: 'Một lời tỏ tình hoặc lời cảm ơn chân thành hôm nay sẽ có sức mạnh gấp bội. Đừng giữ mãi trong lòng những câu yêu thương chưa kịp nói.',
    dateTip: 'Đóng dấu sáp gửi một lá thư ngọt ngào ở Bưu Điện.',
    sweetRate: 96,
  },
  {
    title: 'Quẻ Caramel Tan Chảy',
    message: 'Nhịp tim đập nhanh hơn một nhịp mỗi khi nhắc tên ai đó — đó chính là phép màu ngọt ngào nhất mà ngày 14/2 gửi tặng riêng bạn.',
    dateTip: 'Chia sẻ món tráng miệng dâu nhúng socola ấm.',
    sweetRate: 98,
  },
];

// 2. Quảng Trường Lễ Hội
export const FESTIVAL_SEASONS = [
  {
    id: 'lantern-night',
    name: 'Đêm Hội Hoa Đăng',
    emoji: '🏮',
    skyGradient: 'linear-gradient(180deg, #1a0b2e 0%, #3b0764 48%, #7c2d12 100%)',
    lanternColors: ['#fb923c', '#facc15', '#fb7185', '#f472b6'],
    desc: 'Hàng trăm chiếc đèn hoa đăng rực sáng bay lên bầu trời đêm mang theo điều ước an lành.',
  },
  {
    id: 'sakura-matsuri',
    name: 'Lễ Hội Hoa Anh Đào',
    emoji: '🌸',
    skyGradient: 'linear-gradient(180deg, #311042 0%, #831843 52%, #be185d 100%)',
    lanternColors: ['#fbcfe8', '#f9a8d4', '#fde047', '#f472b6'],
    desc: 'Cánh hoa anh đào rơi dưới ánh đèn lồng hồng phấn và tiếng trống hội rộn ràng.',
  },
  {
    id: 'moon-harvest',
    name: 'Đêm Hội Trăng Rằm',
    emoji: '🌕',
    skyGradient: 'linear-gradient(180deg, #090d24 0%, #1e1b4b 55%, #312e81 100%)',
    lanternColors: ['#fef08a', '#fbbf24', '#fb923c', '#38bdf8'],
    desc: 'Vầng trăng vàng tròn vành vạnh soi sáng mặt hồ và những chiếc đèn lồng cá chép.',
  },
  {
    id: 'starlight-carnival',
    name: 'Đại Hội Sao Băng',
    emoji: '🎡',
    skyGradient: 'linear-gradient(180deg, #0f172a 0%, #3b0764 52%, #1d4ed8 100%)',
    lanternColors: ['#38bdf8', '#c084fc', '#f472b6', '#fde047'],
    desc: 'Pháo hoa rực rỡ nối tiếp nhau trên bầu trời đêm cùng vòng quay ánh sao lung linh.',
  },
];

// 3. Xưởng Socola Nghệ Thuật
export const CHOC_BASES = [
  { id: 'dark', name: 'Đen 75%', emoji: '🍫', color: '#3e2723', highlight: '#6d4c41' },
  { id: 'milk', name: 'Sữa Béo', emoji: '🤎', color: '#795548', highlight: '#a1887f' },
  { id: 'ruby', name: 'Dâu Ruby', emoji: '🍓', color: '#ec4899', highlight: '#fbcfe8' },
  { id: 'white', name: 'Trắng Tuyết', emoji: '🤍', color: '#fef3c7', highlight: '#ffffff' },
  { id: 'matcha', name: 'Matcha', emoji: '🍵', color: '#16a34a', highlight: '#bbf7d0' },
];

export const CHOC_MOLDS = [
  { id: 'heart', name: 'Trái Tim', emoji: '❤️' },
  { id: 'crown', name: 'Vương Miện', emoji: '👑' },
  { id: 'bear', name: 'Gấu Bông', emoji: '🧸' },
  { id: 'star', name: 'Ngôi Sao', emoji: '⭐' },
];

export const CHOC_TOPPINGS = [
  { id: 'gold', name: 'Lá Vàng 24K', emoji: '✨' },
  { id: 'strawberry', name: 'Dâu Sấy Giòn', emoji: '🍓' },
  { id: 'hazelnut', name: 'Hạt Phỉ Rang', emoji: '🌰' },
  { id: 'sprinkles', name: 'Cốm Tim Hồng', emoji: '💖' },
];

// 4. Đêm Noel Tuyết Rơi
export const NOEL_ORNAMENTS = [
  { id: 'star', emoji: '🌟', name: 'Sao Đỉnh Cây' },
  { id: 'bell', emoji: '🔔', name: 'Chuông Vàng' },
  { id: 'bauble-red', emoji: '🔴', name: 'Quả Châu Đỏ' },
  { id: 'candy-cane', emoji: '🍬', name: 'Kẹo Gậy Bạc Hà' },
  { id: 'gingerbread', emoji: '🍪', name: 'Bánh Gừng' },
  { id: 'ribbon', emoji: '🎀', name: 'Nơ Nhung Noel' },
];

export const NOEL_ADVENT_MESSAGES = [
  'Bánh quy gừng nóng vừa ra lò kèm ly cacao marshmallow ấm áp!',
  'Ông già Noel lén đặt một hộp kẹo sao vào đôi tất len cạnh lò sưởi.',
  'Một bông tuyết đầu mùa rơi đúng vào lòng bàn tay kèm lời chúc bình an.',
  'Giai điệu Jingle Bells vang lên từ hộp nhạc pha lê của tiệm bánh.',
  'Nhân vật yêu thích của bạn vừa gửi một chiếc khăn choàng len màu đỏ ấm.',
  'Lò sưởi bùng lên ánh lửa vàng ấm xua tan mọi mệt mỏi cuối năm.',
  'Thêm một chút quế thơm và mật ong cho đêm Giáng Sinh thật ngọt!',
  'Ngôi sao trên đỉnh cây thông phát sáng rực rỡ báo hiệu điều ước sắp thành.',
];

// 5. Valentine 14/2
export const VALENTINE_DATE_SCENARIOS = [
  'Cùng nắm tay dạo dưới cơn mưa phùn nhẹ, chia chung một chiếc ô trong suốt và ghé tiệm bánh mua socola nóng.',
  'Ngồi cạnh cửa sổ tầng hai nhìn xuống phố đêm rực ánh đèn, mở hộp socola 14/2 và đọc to lá thư viết tay.',
  'Hẹn hò bí mật tại tháp đồng hồ lúc 20:14, treo ổ khóa khắc tên hai người rồi ngắm pháo hoa nhỏ trên mặt hồ.',
  'Đóng cửa tiệm bánh sớm một buổi tối để cùng tự tay nhúng dâu tây vào thác socola nóng chảy.',
  'Chuyến dã ngoại ngắm sao đêm Valentine với chăn ấm, trà hoa hồng và playlist những bản tình ca dịu êm.',
  'Cùng chơi trò rút thăm câu hỏi thật lòng 14/2 — ai thua phải nói một lời khen ngọt ngào nhất cho đối phương.',
];

// 6. Halloween Ma Quái
export const HALLOWEEN_EYES = [
  { id: 'triangle', label: 'Tam Giác Ma Quái', emoji: '🔺' },
  { id: 'crescent', label: 'Trăng Lưỡi Liềm', emoji: '🌙' },
  { id: 'cat', label: 'Mắt Mèo Phù Thủy', emoji: '😼' },
  { id: 'heart-dark', label: 'Tim Hắc Ám', emoji: '🖤' },
];

export const HALLOWEEN_MOUTHS = [
  { id: 'jagged', label: 'Răng Cưa Nhọn', emoji: '😈' },
  { id: 'stitched', label: 'Khâu Chỉ Đen', emoji: '🪡' },
  { id: 'fangs', label: 'Nanh Ma Cà Rồng', emoji: '🧛' },
  { id: 'grin', label: 'Cười Bí Ẩn', emoji: '🎃' },
];

export const HALLOWEEN_GLOWS = [
  { id: 'amber', name: 'Lửa Cam Ma Mị', hex: '#f97316', glow: 'rgba(249, 115, 22, 0.78)' },
  { id: 'phantom', name: 'Ma Trơi Xanh Ngọc', hex: '#22c55e', glow: 'rgba(34, 197, 94, 0.78)' },
  { id: 'crimson', name: 'Ánh Nến Huyết Đỏ', hex: '#ef4444', glow: 'rgba(239, 68, 68, 0.8)' },
  { id: 'violet', name: 'Tím Phù Thủy', hex: '#a855f7', glow: 'rgba(168, 85, 247, 0.82)' },
];

export const HALLOWEEN_POTION_INGREDIENTS = [
  { id: 'bat-wing', name: 'Cánh Dơi Đêm', emoji: '🦇' },
  { id: 'eye-candy', name: 'Kẹo Nhãn Cầu', emoji: '👁️' },
  { id: 'spider-silk', name: 'Tơ Nhện Bạc', emoji: '🕸️' },
  { id: 'black-rose', name: 'Hoa Hồng Đen', emoji: '🥀' },
  { id: 'ghost-sugar', name: 'Đường Bóng Ma', emoji: '👻' },
  { id: 'moon-mushroom', name: 'Nấm Trăng Máu', emoji: '🍄' },
];

export const HALLOWEEN_POTION_RESULTS = [
  {
    name: 'Độc Dược Trăng Máu 03:33',
    color: '#dc2626',
    desc: 'Chất lỏng đỏ thẫm sôi lăn tăn tỏa mùi hoa hồng đen và quế cay nồng.',
  },
  {
    name: 'Thuốc Tàng Hình Hồn Ma',
    color: '#9333ea',
    desc: 'Làn khói tím bốc lên tạo thành hình chú ma nhỏ bay lượn quanh vạc.',
  },
  {
    name: 'Nước Ép Bí Ngô Bị Nguyền',
    color: '#ea580c',
    desc: 'Vị ngọt béo ma mị khiến ai uống xong cũng nghe thấy tiếng chuông lúc nửa đêm.',
  },
  {
    name: 'Lọ Ma Trơi Rừng Sâu',
    color: '#16a34a',
    desc: 'Ánh sáng xanh lục phát sáng rực rỡ soi rõ những chiếc bóng ẩn trong màn sương.',
  },
];

export const HALLOWEEN_TRICK_OR_TREAT_DOORS = [
  {
    id: 'door-1',
    name: 'Cánh Cửa Búp Bê Sứ',
    emoji: '🎎',
    treat: 'Bạn nhận được 3 viên Kẹo Mắt Mèo Phát Sáng và một cái nháy mắt từ con búp bê sứ!',
    trick: 'Cánh cửa tự khép lại cái "rầm", một sợi chỉ đỏ rơi xuống cùng mảnh giấy: "Đừng quay đầu lại..."',
  },
  {
    id: 'door-2',
    name: 'Hầm Rượu Ma Cà Rồng',
    emoji: '🦇',
    treat: 'Chúa tể Ma Cà Rồng tặng bạn ly Soda Việt Quất Đỏ Thẫm kèm kẹo dẻo hình dơi.',
    trick: 'Một đàn dơi giấy ùa ra bay tán loạn trong tiếng cười vang vọng khắp hành lang tối!',
  },
  {
    id: 'door-3',
    name: 'Tiệm Bánh Phù Thủy Tím',
    emoji: '🧙‍♀️',
    treat: 'Phù thủy bánh ngọt trao cho bạn chiếc Cupcake Mạng Nhện phủ socola đen siêu ngon.',
    trick: 'Khói tím bốc lên biến chiếc mũ của bạn thành tai mèo trong 10 giây vì quên câu thần chú!',
  },
  {
    id: 'door-4',
    name: 'Phòng Gương Số 13',
    emoji: '🪞',
    treat: 'Từ trong tấm gương nứt, một bàn tay đeo găng ren trắng đưa ra Hộp Kẹo Bí Ngô Vàng.',
    trick: 'Bóng của bạn trong gương bỗng giơ tay vẫy chào dù bạn đang đứng yên bất động!',
  },
];
