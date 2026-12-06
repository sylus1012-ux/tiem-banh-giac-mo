export type ScarletZoneId =
  | 'haunted-house'
  | 'ghost-hunting'
  | 'abandoned-places'
  | 'psychological-horror'
  | 'dark-puzzle'
  | 'survival-horror'
  | 'urban-legends'
  | 'cursed-objects'
  | 'dark-forest'
  | 'horror-quiz'
  | 'haunted-chatbot'
  | 'halloween-events';

export type ScarletMechanicKind =
  | 'investigation'
  | 'cipher-lock'
  | 'anomaly-spot'
  | 'corridor-maze'
  | 'survival-turn'
  | 'testimony-lie'
  | 'memory-sequence'
  | 'word-search'
  | 'quiz-challenge'
  | 'chatbot-mystery';

export type ScarletDifficulty = 'easy' | 'normal' | 'hard' | 'nightmare';
export type ScarletEndingKind = 'normal' | 'secret' | 'true';

export interface ScarletZoneDef {
  id: ScarletZoneId;
  roman: string;
  index: number;
  titleEn: string;
  titleVi: string;
  emoji: string;
  accentHex: string;
  description: string;
  energyCost: number;
  freePlayLabel?: string;
  masteryBadgeId: string;
  masteryBadgeName: string;
  masteryBadgeEmoji: string;
}

export interface ScarletMinigameDef {
  id: string;
  number: number;
  code: string;
  zoneId: ScarletZoneId;
  titleEn: string;
  titleVi: string;
  emoji: string;
  mechanic: ScarletMechanicKind;
  mechanicLabel: string;
  synopsis: string;
  badgeId: string;
  badgeName: string;
  badgeEmoji: string;
  aiRoleTitle: string;
  aiPersonaName: string;
  aiOpeningLine: string;
  rewardCoins: number;
  rewardExp: number;
  rewardShards: number;
}

export interface ScarletDifficultyMeta {
  id: ScarletDifficulty;
  label: string;
  labelVi: string;
  multiplier: number;
  maxHints: number;
  sanityStart: number;
  description: string;
}

export const SCARLET_DIFFICULTIES: Record<ScarletDifficulty, ScarletDifficultyMeta> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    labelVi: 'Dễ (Thư Giãn)',
    multiplier: 1.0,
    maxHints: 5,
    sanityStart: 100,
    description: 'Nhiều gợi ý miễn phí, nhịp độ nhẹ nhàng để khám phá cốt truyện.',
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    labelVi: 'Bình Thường',
    multiplier: 1.25,
    maxHints: 3,
    sanityStart: 90,
    description: 'Cân bằng hoàn hảo giữa điều tra manh mối và thử thách tâm lý.',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    labelVi: 'Khó (Áp Lực)',
    multiplier: 1.6,
    maxHints: 2,
    sanityStart: 75,
    description: 'Ít gợi ý hơn, hao tổn tinh thần cao hơn, phần thưởng lớn.',
  },
  nightmare: {
    id: 'nightmare',
    label: 'Nightmare',
    labelVi: 'Ác Mộng',
    multiplier: 2.2,
    maxHints: 1,
    sanityStart: 60,
    description: 'Thử thách cực hạn — tối đa 1 gợi ý, thưởng x2.2 Xu & Huy Hiệu hiếm.',
  },
};

export const MECHANIC_LABELS: Record<ScarletMechanicKind, string> = {
  investigation: 'Khám Phá & Thu Manh Mối',
  'cipher-lock': 'Giải Mã & Thiết Bị',
  'anomaly-spot': 'Soi Điểm Dị Thường',
  'corridor-maze': 'Mê Cung & Chọn Đường',
  'survival-turn': 'Sinh Tồn Theo Lượt',
  'testimony-lie': 'Thẩm Vấn & Tìm Kẻ Nói Dối',
  'memory-sequence': 'Thử Thách Trí Nhớ & Ký Hiệu',
  'word-search': 'Tìm Từ Khóa Kinh Dị',
  'quiz-challenge': 'Đố Vui & Thử Thách Nhanh',
  'chatbot-mystery': 'Đối Thoại AI Thực Thể',
};

export const SCARLET_12_ZONES: ScarletZoneDef[] = [
  {
    id: 'haunted-house',
    roman: 'I',
    index: 1,
    titleEn: 'Haunted House',
    titleVi: 'Những Ngôi Nhà Bị Ám',
    emoji: '🏚️',
    accentHex: '#dc2626',
    description: 'Khám phá biệt thự cổ, gác mái khóa kín, căn phòng thì thầm và bí mật gia tộc bị nguyền.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-1',
    masteryBadgeName: 'Chủ Nhân Dinh Thự Máu',
    masteryBadgeEmoji: '🏚️',
  },
  {
    id: 'ghost-hunting',
    roman: 'II',
    index: 2,
    titleEn: 'Ghost Hunting',
    titleVi: 'Săn Ma & Điều Tra Siêu Nhiên',
    emoji: '👻',
    accentHex: '#e11d48',
    description: 'Dùng máy ảnh tâm linh, radio EVP và hồ sơ trừ tà để định danh những linh hồn ẩn náu.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-2',
    masteryBadgeName: 'Thợ Săn Linh Hồn Tối Thượng',
    masteryBadgeEmoji: '👻',
  },
  {
    id: 'abandoned-places',
    roman: 'III',
    index: 3,
    titleEn: 'Abandoned Places',
    titleVi: 'Những Địa Điểm Bị Bỏ Hoang',
    emoji: '🏥',
    accentHex: '#b91c1c',
    description: 'Bệnh viện bỏ hoang, trường học vắng lặng, ga tàu ma và những khu công viên tắt đèn.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-3',
    masteryBadgeName: 'Kẻ Thám Hiểm Vùng Cấm',
    masteryBadgeEmoji: '🏥',
  },
  {
    id: 'psychological-horror',
    roman: 'IV',
    index: 4,
    titleEn: 'Psychological Horror',
    titleVi: 'Kinh Dị Tâm Lý',
    emoji: '🧠',
    accentHex: '#be123c',
    description: 'Vòng lặp thực tại, ký ức giả, cuộc gọi lạ và ranh giới mong manh giữa tỉnh và mộng.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-4',
    masteryBadgeName: 'Người Giữ Tâm Trí Vững Vàng',
    masteryBadgeEmoji: '🧠',
  },
  {
    id: 'dark-puzzle',
    roman: 'V',
    index: 5,
    titleEn: 'Dark Puzzle',
    titleVi: 'Giải Đố Hắc Ám',
    emoji: '🧩',
    accentHex: '#f59e0b',
    description: 'Kho câu đố mật mã, hộp câu đố bị nguyền và thư viện đen — Chơi Tự Do Không Tốn Năng Lượng.',
    energyCost: 0,
    freePlayLabel: 'Chơi Tự Do (0 ⚡)',
    masteryBadgeId: 'sk-zone-5',
    masteryBadgeName: 'Bậc Thầy Giải Mã Hắc Ám',
    masteryBadgeEmoji: '🧩',
  },
  {
    id: 'survival-horror',
    roman: 'VI',
    index: 6,
    titleEn: 'Survival Horror',
    titleVi: 'Sinh Tồn Trong Bóng Tối',
    emoji: '🔦',
    accentHex: '#ea580c',
    description: 'Quản lý pin đèn, hơi ấm, độ tỉnh táo và vật tư qua những đêm dài không lối thoát.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-6',
    masteryBadgeName: 'Kẻ Sống Sót Đêm Tận Thế',
    masteryBadgeEmoji: '🔦',
  },
  {
    id: 'urban-legends',
    roman: 'VII',
    index: 7,
    titleEn: 'Urban Legends',
    titleVi: 'Truyền Thuyết Đô Thị',
    emoji: '🚇',
    accentHex: '#9333ea',
    description: 'Thang máy nửa đêm, chuyến taxi biến mất, số điện thoại nguyền rủa và trang web bí ẩn.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-7',
    masteryBadgeName: 'Người Lưu Trữ Truyền Thuyết',
    masteryBadgeEmoji: '🚇',
  },
  {
    id: 'cursed-objects',
    roman: 'VIII',
    index: 8,
    titleEn: 'Cursed Objects',
    titleVi: 'Những Món Đồ Bị Nguyền Rủa',
    emoji: '🎎',
    accentHex: '#d97706',
    description: 'Búp bê sứ, hộp nhạc đen, tranh sơn dầu và những cổ vật mang ký ức đẫm máu.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-8',
    masteryBadgeName: 'Người Phong Ấn Cổ Vật',
    masteryBadgeEmoji: '🎎',
  },
  {
    id: 'dark-forest',
    roman: 'IX',
    index: 9,
    titleEn: 'Dark Forest & Supernatural',
    titleVi: 'Rừng Sâu & Thế Giới Siêu Nhiên',
    emoji: '🌲',
    accentHex: '#059669',
    description: 'Khu rừng thì thầm, đền cổ mất tích, cầu linh hồn và cánh cổng dẫn tới bóng tối.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-9',
    masteryBadgeName: 'Sứ Giả Rừng Huyền Bí',
    masteryBadgeEmoji: '🌲',
  },
  {
    id: 'horror-quiz',
    roman: 'X',
    index: 10,
    titleEn: 'Horror Quiz & Challenge',
    titleVi: 'Câu Đố & Thử Thách Kinh Dị',
    emoji: '❓',
    accentHex: '#fbbf24',
    description: 'Đoán hồn ma, kiểm tra trí nhớ, tìm chữ kinh dị và giải vô địch — Chơi Tự Do Không Giới Hạn.',
    energyCost: 0,
    freePlayLabel: 'Chơi Tự Do (0 ⚡)',
    masteryBadgeId: 'sk-zone-10',
    masteryBadgeName: 'Nhà Vô Địch Trí Tuệ Đêm',
    masteryBadgeEmoji: '🏆',
  },
  {
    id: 'haunted-chatbot',
    roman: 'XI',
    index: 11,
    titleEn: 'Haunted Chatbot',
    titleVi: 'Chatbot Ma Ám & Thực Thể AI',
    emoji: '💬',
    accentHex: '#ec4899',
    description: 'Đối thoại trực tiếp với AI bị bỏ quên, phòng chat lúc nửa đêm và GGAI Horror Master.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-11',
    masteryBadgeName: 'Người Giải Mã Thực Thể AI',
    masteryBadgeEmoji: '💬',
  },
  {
    id: 'halloween-events',
    roman: 'XII',
    index: 12,
    titleEn: 'Halloween & Dark Events',
    titleVi: 'Halloween & Sự Kiện Bóng Đêm',
    emoji: '🎃',
    accentHex: '#f97316',
    description: 'Mê cung bí ngô, vũ hội mặt nạ, rạp xiếc ma ám và Đêm Cuối Cùng của Scarlet Kingdom.',
    energyCost: 2,
    masteryBadgeId: 'sk-zone-12',
    masteryBadgeName: 'Vua Của Đêm Huyết Nguyệt',
    masteryBadgeEmoji: '🎃',
  },
];

type RawGameTuple = [
  number,
  ScarletZoneId,
  string,
  string,
  string,
  ScarletMechanicKind,
  string,
  string,
  string,
  string
];

const RAW_120_GAMES: RawGameTuple[] = [
  // ZONE I – HAUNTED HOUSE (01-10)
  [1, 'haunted-house', 'Haunted Mansion', 'Biệt Thự Bị Nguyền Rủa', '🏚️', 'investigation', 'Khám phá 5 khu vực biệt thự cổ, gom đủ manh mối mở khóa tầng hầm và giải mã bí mật gia tộc.', 'Quản Gia Bí Ẩn', 'Quản Gia Raven', 'Đèn trong biệt thự vừa tự bật sáng lúc 00:00... Ngài có chắc muốn bước xuống tầng hầm không?'],
  [2, 'haunted-house', 'The Whispering Room', 'Căn Phòng Thì Thầm', '🗣️', 'cipher-lock', 'Phân tích âm thanh thì thầm từ 4 bức tường, lọc giọng thật và giải mật mã mở cửa.', 'Giọng Nói Bức Tường', 'Tiếng Thì Thầm #02', '...Đừng nghe tiếng thì thầm từ bức tường phía Tây... mật mã thật nằm ở nhịp thở thứ ba...'],
  [3, 'haunted-house', 'The Locked Attic', 'Gác Mái Bị Khóa', '🗝️', 'investigation', 'Tìm chìa khóa cổ, kiểm tra hộp nhạc, đồng hồ, vali và sắp xếp ký ức trên gác mái.', 'Linh Hồn Gác Mái', 'Tiểu Thư Clara', 'Ánh sáng trên gác mái sáng lên không phải ngẫu nhiên... Chiếc hộp nhạc còn giữ chìa khóa cuối.'],
  [4, 'haunted-house', 'Midnight Corridor', 'Hành Lang Lúc Nửa Đêm', '🚪', 'corridor-maze', 'Vượt qua vòng lặp không gian hành lang cổ, tránh bẫy quay lại và tìm cánh cửa mặt trăng.', 'Người Dẫn Đường Đêm', 'Bóng Đèn Hành Lang', 'Cẩn thận, hành lang này tự bẻ cong nếu bạn bước nhầm cửa không có ký hiệu mặt trăng.'],
  [5, 'haunted-house', 'The Haunted Mirror', 'Chiếc Gương Ma Ám', '🪞', 'anomaly-spot', 'Quan sát sự khác biệt giữa căn phòng thật và hình ảnh phản chiếu trong gương để thu mảnh ký ức.', 'Phản Chiếu Trong Gương', 'Bóng Gương Lyra', 'Hãy nhìn thật kỹ từng đồ vật... thứ trong gương vừa khẽ dịch chuyển đấy.'],
  [6, 'haunted-house', 'The Empty Bedroom', 'Phòng Ngủ Trống', '🛏️', 'testimony-lie', 'Đối chiếu nhật ký, vết xước và lời kể của 3 nhân chứng để biết ai đã quay lại căn phòng.', 'Nhân Chứng Hư Ảo', 'Bà Quản Phòng Agnes', 'Căn phòng này trống suốt 10 năm rồi... nhưng gối ngủ vẫn còn hơi ấm đêm qua.'],
  [7, 'haunted-house', 'The Moving Furniture', 'Nội Thất Tự Di Chuyển', '🪑', 'anomaly-spot', 'Theo dõi vị trí đồ vật giữa các đêm, nhận diện đồ vật bị thay thế hoặc xoay hướng bất thường.', 'Thợ Mộc Bóng Đêm', 'Ông Gideon', 'Mỗi khi chuông điểm 02:00, chiếc ghế bành lại tự xoay mặt về phía cửa sổ...'],
  [8, 'haunted-house', 'The Forgotten Basement', 'Tầng Hầm Bị Lãng Quên', '🕯️', 'survival-turn', 'Giữ ánh đèn dầu trong tầng hầm ẩm ướt, mở khóa công tắc cũ và tránh thực thể ẩn nấp.', 'Bóng Tối Tầng Hầm', 'Người Gác Hầm', 'Ánh đèn dầu chỉ đủ soi vài bước... hãy tiết kiệm dầu trước khi đi sâu vào kho cũ.'],
  [9, 'haunted-house', 'The Family Portrait', 'Bức Tranh Gia Đình', '🖼️', 'cipher-lock', 'Khôi phục phần bức tranh bị rách và xếp đúng thứ tự danh tính từng thành viên gia tộc.', 'Họa Sĩ Vô Danh', 'Họa Sĩ Julian', 'Có một khuôn mặt trong bức tranh gia đình từng bị cạo đi... bạn có ghép lại được không?'],
  [10, 'haunted-house', 'The Last House Key', 'Chiếc Chìa Khóa Cuối Cùng', '🔑', 'corridor-maze', 'Thu thập mảnh chìa khóa tại các phòng cuối cùng để kịp thoát khỏi ngôi nhà trước 03:00.', 'Linh Hồn Canh Cửa', 'Người Giữ Khóa', 'Cánh cửa chính sắp khóa vĩnh viễn. Tìm đủ 4 mảnh chìa khóa trước khi đồng hồ dừng.'],

  // ZONE II – GHOST HUNTING (11-20)
  [11, 'ghost-hunting', 'Ghost Detective', 'Thám Tử Săn Ma', '🕵️', 'investigation', 'Thu thập dấu chân lạnh, nhiệt độ phòng và nhật ký nhân chứng để lập hồ sơ phá án ma.', 'Cộng Sự Trinh Thám', 'Thanh Tra Noir', 'Nhiệt độ phòng giảm xuống 4°C rồi... hãy thu đủ chứng cứ trước khi suy luận thực thể.'],
  [12, 'ghost-hunting', 'Paranormal Camera', 'Máy Ảnh Tâm Linh', '📸', 'anomaly-spot', 'Chụp ảnh đúng thời điểm sương mù ngưng tụ hoặc bóng người xuất hiện sau lưng đồ vật.', 'Kỹ Thuật Viên Ảnh', 'Eva Kính Cổ', 'Ống kính hồng ngoại bắt được những thứ mắt thường bỏ qua. Bấm chụp đúng điểm dị thường!'],
  [13, 'ghost-hunting', 'Spirit Radio', 'Đài Radio Linh Hồn', '📻', 'cipher-lock', 'Dò từng dải tần số để lọc nhiễu trắng, thu từ khóa và giải mã thông điệp từ thế giới bên kia.', 'Tần Số Âm Giới', 'Giọng Sóng 66.6', '...krrr... xoay nút về đúng bước sóng... ta chỉ có 30 giây trước khi mất tín hiệu...'],
  [14, 'ghost-hunting', 'The Ghost Hunter', 'Thợ Săn Ma Đêm Khuya', '🔫', 'survival-turn', 'Cân bằng pin đèn UV, máy dò EMF và bẫy linh hồn để khuất phục bóng ma trong khu nhà.', 'Đội Trưởng Săn Ma', 'Hunter Kael', 'EMF đang chạm ngưỡng đỏ! Dùng bẫy ánh sáng đúng lúc để giữ pin thiết bị.'],
  [15, 'ghost-hunting', 'Spirit Identification', 'Nhận Diện Linh Hồn', '📋', 'testimony-lie', 'Đối chiếu triệu chứng nhiệt độ, chữ viết ngược và bóng mờ để phân loại đúng loại linh hồn.', 'Nhà Lưu Trữ Huyền Bí', 'Học Giả Orin', 'Mỗi loại linh hồn để lại đúng 3 dấu ấn riêng biệt. Đừng nhầm Poltergeist với Bóng Gương!'],
  [16, 'ghost-hunting', 'Haunted Hotel Investigation', 'Điều Tra Khách Sạn Ma Ám', '🏨', 'investigation', 'Kiểm tra sổ đăng ký, thang máy và 4 căn phòng bị khóa tại khách sạn tầng 13.', 'Lễ Tân Nửa Đêm', 'Nhân Viên Leo', 'Phòng 404 không có trong danh sách đặt phòng... nhưng đêm nào cũng có tiếng bước chân.'],
  [17, 'ghost-hunting', 'The Midnight Investigator', 'Nhà Điều Tra Nửa Đêm', '🔦', 'corridor-maze', 'Hành động trong khung giờ 00:00–03:00 với phạm vi chiếu sáng hạn chế để khám phá các khu vực.', 'Người Đếm Giờ Đêm', 'Đồng Hồ Sắt', 'Khi đồng hồ điểm 03:00, bóng tối sẽ tràn ngập hành lang. Chọn lối đi an toàn nhất!'],
  [18, 'ghost-hunting', 'The Spirit Archive', 'Kho Lưu Trữ Linh Hồn', '🗄️', 'word-search', 'Truy tìm tên thực thể và ký hiệu niêm phong trong bảng ký tự của kho lưu trữ cổ.', 'Thủ Thư Cõi Âm', 'Cô Thủ Thư Iris', 'Các hồ sơ bị đánh tráo nhãn rồi... tìm đúng những mật danh linh hồn trong bảng ký tự.'],
  [19, 'ghost-hunting', 'Ghost Signal', 'Tín Hiệu Từ Thế Giới Bên Kia', '📡', 'memory-sequence', 'Ghi nhớ chuỗi xung tín hiệu ánh sáng và mã hóa phản hồi chính xác để nối liên lạc.', 'Trạm Phát Sóng Cũ', 'Tín Hiệu Echo', 'Ba nhịp sáng dài, hai nhịp ngắn... lặp lại đúng chuỗi để không làm đứt cầu nối.'],
  [20, 'ghost-hunting', 'The Final Exorcist', 'Nghi Lễ Cuối Cùng', '✝️', 'investigation', 'Chuẩn bị vật phẩm thanh tẩy, hoàn thành nghi lễ theo đúng trình tự để giải thoát linh hồn.', 'Pháp Sư Trừ Tà', 'Cha xứ Damien', 'Mọi mảnh ghép đã đủ. Hãy đặt nến, muối thánh và chuông bạc theo đúng thứ tự nghi lễ!'],

  // ZONE III – ABANDONED PLACES (21-30)
  [21, 'abandoned-places', 'Abandoned Hospital', 'Bệnh Viện Bỏ Hoang', '🏥', 'investigation', 'Lần theo hồ sơ bệnh nhân, phòng phẫu thuật và nhà thuốc để khám phá sự thật năm xưa.', 'Bác Sĩ Thực Tập', 'Dr. Meredith', 'Hồ sơ bệnh nhân số 13 vẫn còn nằm trên bàn trực... ai đó vừa ghi chú mới tinh vào sáng nay.'],
  [22, 'abandoned-places', 'The Empty School', 'Ngôi Trường Vắng Lặng', '🏫', 'investigation', 'Kiểm tra ngăn bàn, bảng đen và phòng thí nghiệm cũ để vén màn tin đồn lớp học cuối.', 'Học Sinh Trực Nhật', 'Lớp Trưởng Mina', 'Cả trường đã đóng cửa 5 năm, nhưng phấn trên bảng vẫn còn vết chữ mới viết...'],
  [23, 'abandoned-places', 'Abandoned Amusement Park', 'Công Viên Giải Trí Bỏ Hoang', '🎡', 'corridor-maze', 'Đi qua vòng xoay, nhà gương và khu trò chơi tắt điện để khôi phục nguồn điện cổng chính.', 'Chú Hề Cô Đơn', 'Búp Bê Pierrot', 'Đu quay ngựa gỗ tự quay mỗi khi có người bước vào khu trung tâm. Chọn lối thoát thông minh!'],
  [24, 'abandoned-places', 'Abandoned Train Station', 'Nhà Ga Bỏ Hoang', '🚉', 'cipher-lock', 'Giải mã bảng lịch tàu cũ, phòng vé và đồng hồ sân ga để đón chuyến tàu cuối cùng.', 'Trưởng Ga Bóng Tối', 'Ông Arthur', 'Chuyến tàu 00:44 chỉ dừng 1 phút tại sân ga số 0. Mở cổng soát vé trước khi tàu lăn bánh!'],
  [25, 'abandoned-places', 'The Forgotten Village', 'Ngôi Làng Bị Lãng Quên', '🏘️', 'testimony-lie', 'Hỏi chuyện những bóng người còn sót lại trong ngôi làng phủ sương và tìm ra lời dối trá.', 'Già Làng Sương Mù', 'Cụ Bà Elara', 'Ngôi làng này biến mất khỏi bản đồ từ 1987... sao mọi người ở đây vẫn nói chuyện như bình thường?'],
  [26, 'abandoned-places', 'Abandoned Subway', 'Tuyến Tàu Điện Ngầm Bỏ Hoang', '🚇', 'survival-turn', 'Di chuyển qua các đường hầm tối, kiểm soát pin đèn pin và tìm bản đồ lối lên mặt đất.', 'Kỹ Sư Đường Hầm', 'Marcus', 'Trong đường hầm bỏ hoang, ánh đèn chớp nháy báo hiệu có thứ gì đó đang đi cùng hướng với bạn.'],
  [27, 'abandoned-places', 'The Abandoned Theater', 'Nhà Hát Bỏ Hoang', '🎭', 'memory-sequence', 'Khôi phục thứ tự ánh đèn sân khấu và giai điệu vở kịch cuối để phá giải lời nguyền.', 'Nữ Chính Bóng Đêm', 'Prima Donna Vivian', 'Tấm màn nhung đỏ sắp hạ xuống... hãy nhớ lại đúng chuỗi ánh đèn của màn diễn định mệnh.'],
  [28, 'abandoned-places', 'The Empty Hotel', 'Khách Sạn Trống Rỗng', '🛎️', 'anomaly-spot', 'Kiểm tra camera hành lang các tầng trống để phát hiện căn phòng nào thực sự có người ở.', 'Bảo Vệ Ca Đêm', 'Ông Miller', 'Trên màn hình tầng 7 rõ ràng không có ai đặt phòng... nhưng bóng cửa phòng 707 vừa hé mở.'],
  [29, 'abandoned-places', 'The Abandoned Factory', 'Nhà Máy Bị Bỏ Hoang', '🏭', 'cipher-lock', 'Khởi động lại bảng cầu dao, ghép bánh răng và vượt qua khu dây chuyền tối.', 'Thợ Máy Cũ', 'Quản Đốc Vance', 'Lò hơi phát ra tiếng rền kỳ lạ. Khớp đúng thứ tự 4 cần gạt áp suất để mở cửa thoát hiểm.'],
  [30, 'abandoned-places', 'The Lost Island', 'Hòn Đảo Mất Tích', '🏝️', 'survival-turn', 'Thám hiểm tàn tích trên đảo hoang, chế tạo tín hiệu cứu hộ trước khi sương mù nuốt chửng.', 'Thủy Thủ Mắc Kẹt', 'Thuyền Trưởng Hayes', 'La bàn quay vòng liên tục quanh ngọn hải đăng... tìm đủ gỗ và dầu để thắp sáng tín hiệu!'],

  // ZONE IV – PSYCHOLOGICAL HORROR (31-40)
  [31, 'psychological-horror', 'The Looping Room', 'Căn Phòng Lặp Lại', '🔁', 'anomaly-spot', 'Nhận ra điểm thay đổi cực nhỏ qua mỗi vòng lặp căn phòng để bẻ gãy vòng lặp thời gian.', 'Tiếng Vọng Ký Ức', 'Bản Sao Của Bạn', 'Bạn đã mở cánh cửa này 4 lần rồi... thứ gì trong phòng vừa khác đi so với lần trước?'],
  [32, 'psychological-horror', 'The False Memory', 'Ký Ức Giả', '🧩', 'testimony-lie', 'Phân tích các mảnh hồi ức trái ngược để tách bạch ký ức thật và ký ức bị cấy ghép.', 'Bác Sĩ Tâm Lý', 'Dr. Helena', 'Hãy nhìn bức ảnh thật trên bàn và đối chiếu với những gì tâm trí bạn đang cố bịa ra.'],
  [33, 'psychological-horror', 'The Unknown Caller', 'Cuộc Gọi Không Rõ Danh Tính', '📞', 'chatbot-mystery', 'Trả lời chuỗi cuộc gọi nửa đêm, giữ bình tĩnh khi đầu dây bên kia biết mọi hành động của bạn.', 'Giọng Nói Không Số', 'Người Gọi #000', 'Đừng quay đầu lại... tôi biết bạn vừa cầm điện thoại lên bằng tay phải.'],
  [34, 'psychological-horror', 'The Empty City', 'Thành Phố Trống Rỗng', '🏙️', 'corridor-maze', 'Đi qua đại lộ vắng lặng không một bóng người và giải mã lý do thành phố biến mất.', 'Biển Báo Đường Phố', 'Người Đi Bộ Cuối', 'Đèn giao thông vẫn đổi màu đều đặn dù không còn chiếc xe nào... tìm trạm phát chính!'],
  [35, 'psychological-horror', 'The Strange Neighbor', 'Người Hàng Xóm Kỳ Lạ', '🪟', 'testimony-lie', 'Theo dõi lịch sinh hoạt lúc 03:00 sáng của hàng xóm và vạch trần bí mật sau rèm cửa.', 'Hàng Xóm Tầng Trên', 'Anh Hàng Xóm Nolan', 'Chào buổi tối... sao đêm nào tôi cũng nghe tiếng bạn mở tủ khóa cùng một giờ thế?'],
  [36, 'psychological-horror', 'The Wrong Reflection', 'Hình Phản Chiếu Sai Lệch', '🪞', 'anomaly-spot', 'Phát hiện khoảnh khắc bóng của bạn trong kính cử động lệch nhịp so với thực tế.', 'Cái Bóng Trong Kính', 'Ảnh Phản Chiếu', 'Bạn vừa giơ tay trái... nhưng người trong gương lại mỉm cười trước khi nâng tay.'],
  [37, 'psychological-horror', 'The Silent Town', 'Thị Trấn Im Lặng', '🔕', 'investigation', 'Điều tra thị trấn mất hoàn toàn âm thanh qua chữ viết, ký hiệu trên tường và nhật ký bỏ lại.', 'Người Viết Bảng', 'Cô Giáo Claire', 'Không một tiếng gió hay bước chân... mọi người giao tiếp bằng những mẩu giấy giấu trong hòm thư.'],
  [38, 'psychological-horror', 'The Missing Minute', 'Một Phút Bị Mất', '⏱️', 'memory-sequence', 'Khôi phục trí nhớ của chính bạn trong 60 giây bị xóa trắng giữa 02:59 và 03:01.', 'Kim Đồng Hồ Ngược', 'Ký Ức Rơi Vãi', 'Từ 02:59 nhảy thẳng sang 03:01... bạn đã làm gì trong 60 giây biến mất đó?'],
  [39, 'psychological-horror', 'The Dream Archive', 'Kho Lưu Trữ Giấc Mơ', '🌙', 'investigation', 'Du hành qua 4 tầng giấc mơ ký ức, tách ác mộng giả để quay về thế giới thực.', 'Người Gác Mơ', 'Morpheus Đỏ', 'Tỉnh dậy đi... đây mới là tầng mơ thứ hai thôi, đừng chạm vào cánh cửa màu trắng!'],
  [40, 'psychological-horror', 'The Unreal Exit', 'Lối Thoát Không Có Thật', '🚪', 'corridor-maze', 'Phân biệt lối thoát thật với bẫy ảo giác tâm lý được dựng lên để giữ chân bạn mãi mãi.', 'Ảo Ảnh Cửa Thoát', 'Người Thử Thách', 'Chữ EXIT sáng rực kia là bẫy... lối thoát thật không bao giờ có ánh đèn chỉ dẫn.'],

  // ZONE V – DARK PUZZLE (41-50) — Unlimited Free Play
  [41, 'dark-puzzle', 'The Bloodless Code', 'Mật Mã Không Máu', '🔐', 'cipher-lock', 'Giải chuỗi mật mã số, chữ và ký hiệu cổ điển ẩn trong thư viện khóa kín.', 'Người Đố Mã', 'Mã Sư Lucien', 'Không giọt máu nào cần rơi nếu trí tuệ của bạn giải được 4 tầng khóa ký tự này.'],
  [42, 'dark-puzzle', 'The Cursed Puzzle Box', 'Chiếc Hộp Câu Đố Bị Nguyền', '📦', 'cipher-lock', 'Xoay các mặt hộp cơ khí bí ẩn theo đúng trình tự ký hiệu để mở lõi ngọc bên trong.', 'Thợ Khóa Bóng Đêm', 'Nghệ Nhân Orlov', 'Mỗi mặt hộp cổ có một quy luật đối xứng. Xoay sai 1 khớp, hộp sẽ tự khóa lại.'],
  [43, 'dark-puzzle', 'The Shadow Puzzle', 'Câu Đố Bóng Tối', '👤', 'memory-sequence', 'Sắp xếp nguồn sáng và vật thể sao cho bóng đổ trùng khớp với hình khắc trên tường đá.', 'Người Điều Khiển Bóng', 'Shadow Weaver', 'Ánh sáng tạo nên hình, nhưng chỉ bóng tối mới ghép thành chìa khóa thật sự.'],
  [44, 'dark-puzzle', 'The Clockmaker', 'Người Thợ Đồng Hồ', '🕰️', 'cipher-lock', 'Chỉnh kim giờ, kim phút và bánh răng của 4 chiếc đồng hồ cổ về đúng thời khắc định mệnh.', 'Thợ Đồng Hồ Già', 'Master Chronos', 'Bốn chiếc đồng hồ ngừng ở 4 múi giờ khác nhau... hãy đồng bộ chúng về 03:33!'],
  [45, 'dark-puzzle', 'The Hidden Symbols', 'Những Ký Hiệu Ẩn Giấu', '🔣', 'anomaly-spot', 'Soi bức tranh cổ để tìm đủ các ký hiệu bí mật ẩn trong hoa văn và kiến trúc.', 'Người Vẽ Cổ Ngữ', 'Học Giả Vesper', 'Những cổ ngữ được giấu khéo léo trong đường viền khung tranh. Tinh mắt tìm đủ 4 ký hiệu!'],
  [46, 'dark-puzzle', 'The Black Library', 'Thư Viện Đen', '📚', 'word-search', 'Tìm đúng tên sách cấm trong ma trận chữ và sắp xếp cuốn sách theo manh mối cổ.', 'Thủ Thư Áo Đen', 'Librarian Nocturne', 'Một cuốn sách nằm sai kệ sẽ đánh thức toàn bộ thư viện. Tìm đúng 5 tựa sách cấm!'],
  [47, 'dark-puzzle', 'The Mirror Maze', 'Mê Cung Gương', '🪞', 'corridor-maze', 'Xác định đường phản chiếu thật giữa hàng chục tấm gương để tìm lối thoát.', 'Kẻ Lạc Trong Gương', 'Prism', 'Gương bên trái phản chiếu quá khứ, gương bên phải phản chiếu ảo giác. Chọn đường đi thật!'],
  [48, 'dark-puzzle', 'The Number Room', 'Căn Phòng Con Số', '🔢', 'cipher-lock', 'Suy luận quy luật dãy số trên tường để nhập tổ hợp chính xác vào bảng khóa.', 'Nhà Toán Học Điên', 'Số 13', 'Dãy số trên tường tăng theo nhịp tim... giải quy luật để mở cánh cửa thép!'],
  [49, 'dark-puzzle', 'The Painting Code', 'Mật Mã Trong Bức Tranh', '🎨', 'investigation', 'Kiểm tra chi tiết màu sắc, hướng nhìn và vật thể trên tranh để ghép thành mật khẩu.', 'Nhà Phục Chế Tranh', 'Alistair', 'Mỗi nét cọ ẩn một con số La Mã. Phóng đại từng góc tranh để đọc trọn mật mã.'],
  [50, 'dark-puzzle', 'The Final Puzzle', 'Câu Đố Cuối Cùng', '🗝️', 'quiz-challenge', 'Tổng hợp toàn bộ kỹ năng logic, ký hiệu và trí nhớ để hoàn thành thử thách cuối Khu V.', 'Kiến Trúc Sư Hắc Ám', 'Grandmaster Cipher', 'Chúc mừng bạn đã đi tới căn phòng cuối cùng của Khu V. Hãy vượt qua bài kiểm tra tối hậu!'],

  // ZONE VI – SURVIVAL HORROR (51-60)
  [51, 'survival-horror', 'The Last Camp', 'Khu Trại Cuối Cùng', '⛺', 'survival-turn', 'Duy trì lửa trại, dựng rào bảo vệ và quan sát bìa rừng cho tới khi mặt trời mọc.', 'Người Canh Lửa', 'Trưởng Trại Cole', 'Củi sắp cạn và có tiếng bước chân ngoài ranh giới ánh lửa. Chia tài nguyên khôn ngoan!'],
  [52, 'survival-horror', 'Night Watch', 'Ca Trực Đêm', '📹', 'anomaly-spot', 'Theo dõi màn hình camera bảo vệ, đóng cửa ngăn khu vực nguy hiểm trước khi mất điện.', 'Nhân Viên Điều Phối', 'Trạm An Ninh', 'Nguồn điện dự phòng chỉ còn 65%. Kiểm tra camera và khóa đúng cửa có chuyển động!'],
  [53, 'survival-horror', 'The Fog Forest', 'Khu Rừng Sương Mù', '🌫️', 'corridor-maze', 'Đi theo cọc chỉ đường, tránh âm thanh dụ dỗ giữa sương mù dày đặc.', 'Người Dẫn Rừng', 'Kiểm Lâm Reed', 'Trong sương mù dày, đừng đi theo tiếng gọi tên bạn — hãy tìm cọc gỗ khắc dấu đỏ.'],
  [54, 'survival-horror', 'The Frozen Station', 'Trạm Nghiên Cứu Băng Giá', '❄️', 'survival-turn', 'Giữ nhiệt độ cơ thể, sửa máy sưởi và khôi phục liên lạc vệ tinh trong bão tuyết.', 'Nhà Khoa Học', 'Dr. Frost', 'Nhiệt độ ngoài trời -42°C. Nếu lò sưởi tắt, mọi thiết bị sẽ đóng băng hoàn toàn!'],
  [55, 'survival-horror', 'The Dark Ship', 'Con Tàu Bóng Tối', '🚢', 'investigation', 'Lục soát khoang tàu trống không để tìm chìa khóa xuồng cứu sinh và nhật ký thuyền trưởng.', 'Thủy Thủ Trực Boong', 'Thuyền Phó Morgan', 'Con tàu trôi dạt giữa biển đen không bóng người... tại sao đèn buồng lái vẫn sáng?'],
  [56, 'survival-horror', 'The Safe Room', 'Căn Phòng An Toàn', '🛡️', 'survival-turn', 'Gia cố cửa gỗ, phân bổ nước và ánh sáng để sống sót qua 5 đợt gõ cửa ban đêm.', 'Người Cùng Trú Ẩn', 'Elena', 'Đừng mở cửa dù giọng nói bên ngoài nghe giống hệt người quen của bạn!'],
  [57, 'survival-horror', 'The Lost Expedition', 'Chuyến Thám Hiểm Mất Tích', '🧭', 'investigation', 'Lần theo dấu trại cũ, thiết bị GPS hỏng và nhật ký đoàn trước để sống sót trở về.', 'Đội Tìm Kiếm', 'Dẫn Đường Theo', 'Chiếc ba lô của đoàn trước vẫn còn nguyên... nhưng tất cả ảnh trong máy đều chụp chính bạn.'],
  [58, 'survival-horror', 'The Dark Tunnel', 'Đường Hầm Bóng Đêm', '🕳️', 'corridor-maze', 'Vượt qua đoạn hầm sụp đổ với ánh đèn yếu ớt, né vực tối và tìm biển báo lối ra.', 'Công Nhân Hầm', 'Benny', 'Pin đèn chỉ chiếu được vài mét. Lắng nghe tiếng gió lùa để đoán hướng cửa hầm!'],
  [59, 'survival-horror', 'The Last Signal', 'Tín Hiệu Cuối Cùng', '📶', 'cipher-lock', 'Khôi phục tháp phát sóng bị hư hại và gửi tọa độ khẩn cấp trước khi màn đêm khép lại.', 'Kỹ Sư Vô Tuyến', 'Sora', 'Còn một nhịp phát sóng cuối cùng trước khi ắc quy cạn. Nhập đúng mã trạm phát!'],
  [60, 'survival-horror', 'Escape The Night', 'Thoát Khỏi Màn Đêm', '🏃', 'survival-turn', 'Chặng chạy nước rút cuối cùng kết hợp lựa chọn đường, quản lý thể lực và mở cổng bình minh.', 'Ánh Bình Minh', 'Người Sống Sót', 'Đằng đông sắp hửng sáng... giữ vững nhịp tim và vượt qua 5 chướng ngại cuối cùng!'],

  // ZONE VII – URBAN LEGENDS (61-70)
  [61, 'urban-legends', 'The Midnight Elevator', 'Thang Máy Lúc Nửa Đêm', '🛗', 'memory-sequence', 'Bấm đúng chuỗi tầng bí mật theo truyền thuyết để mở cánh cửa dẫn tới chiều không gian khác.', 'Cô Gái Tầng 5', 'Hành Khách Ẩn Danh', 'Nếu lên đúng chuỗi tầng 4-2-6-2-10-5, cửa thang máy sẽ mở ra một thế giới hoàn toàn khác...'],
  [62, 'urban-legends', 'The Vanishing Taxi', 'Chuyến Taxi Biến Mất', '🚕', 'survival-turn', 'Lựa chọn đối thoại và quyết định rời xe đúng lúc khi tài xế đi chệch khỏi bản đồ thành phố.', 'Tài Xế Đêm', 'Tài Xế Số 44', 'Quý khách muốn đi đâu lúc 02:15 sáng? À, con đường trên bản đồ của bạn không tồn tại nữa đâu.'],
  [63, 'urban-legends', 'The Cursed Phone Number', 'Số Điện Thoại Bị Nguyền', '☎️', 'cipher-lock', 'Theo dõi chuỗi tin nhắn cảnh báo, chặn kết nối độc hại và giải mã nguồn gốc số máy lạ.', 'Tổng Đài Ma', 'Số Máy 099-999-000', 'Đừng tắt máy giữa chừng... giải mã 4 chữ số cuối để cắt đứt lời nguyền cuộc gọi.'],
  [64, 'urban-legends', 'The Empty Bus', 'Chuyến Xe Buýt Trống', '🚌', 'anomaly-spot', 'Quan sát những điểm dừng kỳ lạ qua cửa kính xe buýt đêm và xuống xe đúng trạm thật.', 'Phụ Xe Đêm Khuya', 'Trạm Cuối #13', 'Xe buýt tuyến 00 dừng ở những bến không có tên. Quan sát biển hiệu thật trước khi bấm chuông!'],
  [65, 'urban-legends', 'The Unknown Website', 'Trang Web Bí Ẩn', '🌐', 'investigation', 'Lần theo đường link ẩn, mã nguồn và nhật ký máy chủ để tìm sự thật sau website ma.', 'Quản Trị Viên Cũ', 'Webmaster X', 'Trang web này tự cập nhật mỗi 00:00 dù tên miền đã hết hạn 8 năm trước...'],
  [66, 'urban-legends', 'The Forgotten Chatroom', 'Phòng Chat Bị Lãng Quên', '💻', 'chatbot-mystery', 'Đọc lại log chat từ 15 năm trước và trò chuyện với thành viên vẫn đang "Online" trong phòng.', 'User_1999', 'Bóng Ma Phòng Chat', 'Chào bạn... sao suốt 15 năm mới có người đăng nhập lại phòng chat này vậy?'],
  [67, 'urban-legends', 'The Last Message', 'Tin Nhắn Cuối Cùng', '📱', 'testimony-lie', 'Khôi phục tin nhắn đã xóa và ghép ảnh chụp màn hình để tìm hiểu điều xảy ra với người gửi.', 'Hộp Thư Đã Xóa', 'Nhật Ký Tin Nhắn', 'Tin nhắn cuối cùng được gửi 3 tiếng SAU KHI điện thoại mất kết nối. Ai đã cầm máy?'],
  [68, 'urban-legends', 'The Strange Street', 'Con Phố Kỳ Lạ', '🛣️', 'corridor-maze', 'Thoát khỏi con phố không có trên bản đồ bằng cách ghi nhớ biển số nhà và đèn đường.', 'Đèn Đường Nhấp Nháy', 'Kẻ Lạc Đường', 'Mỗi ngã rẽ đều quay lại số nhà 44B... nhìn thứ tự màu đèn đường để tìm lối ra!'],
  [69, 'urban-legends', 'The Unlisted Station', 'Nhà Ga Không Có Tên', '🎫', 'investigation', 'Tìm hiểu hành khách trên sân ga không có tên và vé tàu đi một chiều bí ẩn.', 'Nhân Viên Soát Vé', 'Bóng Người Sân Ga', 'Tấm vé trên tay bạn không ghi điểm đến... tìm manh mối ở quầy báo cũ và bảng giờ.'],
  [70, 'urban-legends', 'The Urban Legend Archive', 'Kho Truyền Thuyết Đô Thị', '🗃️', 'word-search', 'Tra cứu và ghép đúng bộ hồ sơ truyền thuyết đô thị bị xáo trộn trong kho lưu trữ.', 'Biên Tập Viên Đêm', 'Archivist Zero', 'Những cái tên truyền thuyết đô thị đang bị giấu trong trang hồ sơ. Tìm đủ tất cả!'],

  // ZONE VIII – CURSED OBJECTS (71-80)
  [71, 'cursed-objects', 'The Cursed Doll', 'Con Búp Bê Bị Nguyền', '🎎', 'anomaly-spot', 'Theo dõi vị trí con búp bê sứ mỗi đêm và tìm cách phong ấn trước khi nó tiến sát giường.', 'Nghệ Nhân Búp Bê', 'Búp Bê Annabel', 'Đừng chớp mắt... mỗi lần đèn nhấp nháy, con búp bê lại quay đầu thêm một góc nhỏ.'],
  [72, 'cursed-objects', 'The Black Music Box', 'Hộp Nhạc Đen', '🎶', 'memory-sequence', 'Lắng nghe giai điệu kỳ dị phát ra từ hộp nhạc và lặp lại đúng nốt để dừng lời nguyền.', 'Dây Cót Bạc', 'Hộp Nhạc Số 7', 'Khi giai điệu hộp nhạc kết thúc, cánh cửa phòng sẽ bật mở. Ghi nhớ đúng thứ tự phím nhạc!'],
  [73, 'cursed-objects', 'The Haunted Painting', 'Bức Tranh Ma Ám', '🖼️', 'anomaly-spot', 'Quan sát cảnh vật thay đổi bên trong khung tranh sơn dầu qua từng lần nhìn lại.', 'Người Mẫu Trong Tranh', 'Lady Carmilla', 'Người phụ nữ trong bức tranh ban nãy đang cầm hoa hồng đỏ... giờ tay cô ấy trống không rồi.'],
  [74, 'cursed-objects', 'The Forgotten Diary', 'Cuốn Nhật Ký Bị Lãng Quên', '📔', 'word-search', 'Tìm những trang bị xé và ghép từ khóa mực ẩn để hoàn chỉnh câu chuyện chủ nhân cũ.', 'Tác Giả Nhật Ký', 'Elise 1924', 'Một nửa trang giấy đã bị đốt cháy... tìm các từ khóa còn sót lại trong lưới chữ cổ.'],
  [75, 'cursed-objects', 'The Ancient Mask', 'Chiếc Mặt Nạ Cổ', '🎭', 'testimony-lie', 'Khám phá nghi thức đằng sau chiếc mặt nạ cổ và phân biệt người đeo thật với kẻ bị nhập.', 'Người Giữ Mặt Nạ', 'Thầy Tế Kaelen', 'Chiếc mặt nạ chỉ phản ánh linh hồn người đeo nó... hãy nhìn xem ai đang nói dối!'],
  [76, 'cursed-objects', 'The Broken Watch', 'Chiếc Đồng Hồ Hỏng', '⌚', 'cipher-lock', 'Sửa chữa từng bánh răng bị kẹt của chiếc đồng hồ quả quýt để đưa thời gian chạy đúng nhịp.', 'Kim Giờ Vàng', 'Bóng Thời Gian', 'Chiếc đồng hồ đứng ở 03:33 khiến cả căn phòng mắc kẹt. Sửa đúng 4 thông số bánh răng!'],
  [77, 'cursed-objects', 'The Mysterious Key', 'Chiếc Chìa Khóa Bí Ẩn', '🗝️', 'investigation', 'Kiểm tra từng ổ khóa rỉ sét trong phòng cổ vật để tìm đúng chiếc rương thuộc về chìa khóa.', 'Người Sưu Tầm Đồ Cổ', 'Bá Tước Sterling', 'Chiếc chìa khóa đồng rung lên mỗi khi lại gần một trong 5 chiếc rương cổ...'],
  [78, 'cursed-objects', 'The Cursed Book', 'Cuốn Sách Bị Nguyền', '📕', 'quiz-challenge', 'Đọc cẩn thận từng câu đố trong trang sách cấm và tránh chọn dòng chữ kích hoạt bẫy.', 'Trang Sách Đỏ', 'Linh Hồn Sách Cấm', 'Mỗi trang sách mở ra một câu hỏi thử thách linh hồn. Chọn đúng để lật tới chương cuối!'],
  [79, 'cursed-objects', 'The Silver Bell', 'Chiếc Chuông Bạc', '🔔', 'memory-sequence', 'Gõ chuông bạc theo đúng nhịp điệu thanh tẩy cổ để xua tan sương mù linh hồn.', 'Tiếng Chuông Đêm', 'Chuông Bạc Cổ', 'Ba hồi chuông trong, một hồi ngân dài... lặp lại chính xác để phong ấn màn sương.'],
  [80, 'cursed-objects', 'The Forbidden Collection', 'Bộ Sưu Tập Bị Cấm', '🏺', 'investigation', 'Kiểm kê, niêm phong và gắn đúng nhãn phong ấn cho cả 8 cổ vật bị nguyền trong hầm kín.', 'Người Quản Kho Cấm', 'Curator Noctis', 'Khu lưu trữ cổ vật đang mất kiểm soát. Đặt đúng bùa niêm phong cho từng cổ vật!'],

  // ZONE IX – DARK FOREST & SUPERNATURAL WORLD (81-90)
  [81, 'dark-forest', 'The Whispering Forest', 'Khu Rừng Thì Thầm', '🌲', 'corridor-maze', 'Lần theo hướng gió, dấu khắc trên thân cây và tránh lời mời gọi từ bóng cây cổ thụ.', 'Tiếng Gió Rừng Đêm', 'Tinh Linh Gió', 'Rừng đêm có hàng trăm lối mòn... chỉ những cây có dấu rêu bạc mới dẫn ra ánh trăng.'],
  [82, 'dark-forest', 'The Lost Temple', 'Ngôi Đền Bị Lãng Quên', '🏛️', 'cipher-lock', 'Giải cơ chế đá cổ, thắp đuốc đúng trình tự để mở cánh cửa nội điện ngôi đền.', 'Bia Đá Cổ', 'Người Gác Đền', 'Bốn trụ đá mặt trăng phải được xoay đúng hướng để mở khóa bàn thờ trung tâm.'],
  [83, 'dark-forest', 'The Shadow Village', 'Ngôi Làng Bóng Tối', '🌑', 'investigation', 'Điều tra mối liên hệ giữa bóng tối bao trùm ngôi làng và lời hứa cổ xưa của dân làng.', 'Ngọn Đèn Đom Đóm', 'Trưởng Làng Thorne', 'Dân làng nơi đây không có bóng đổ ban ngày... nhưng ban đêm bóng của họ tự đi lại.'],
  [84, 'dark-forest', 'The Moonlit Lake', 'Hồ Ánh Trăng', '🌕', 'anomaly-spot', 'Soi mặt hồ phẳng lặng dưới trăng tròn và tìm dị vật ẩn dưới làn nước bạc.', 'Mặt Hồ Gương Bạc', 'Nữ Thần Hồ Đêm', 'Mặt hồ phản chiếu một bầu trời sao không giống trên đầu bạn... tìm điểm bất thường!'],
  [85, 'dark-forest', 'The Foggy Mountain', 'Ngọn Núi Phủ Sương', '⛰️', 'survival-turn', 'Leo qua sườn núi đá hiểm trở, quản lý dây thừng và đèn bão giữa sương mù dày đặc.', 'Nhà Leo Núi Mất Tích', 'Sherpa Vance', 'Gió núi đang mạnh lên! Giữ ấm và bảo vệ ngọn đèn bão khi vượt qua 5 trạm sương.'],
  [86, 'dark-forest', 'The Witch Garden', 'Khu Vườn Phù Thủy', '🌿', 'investigation', 'Thu thập thảo dược đêm đúng công thức, tránh cây ăn thịt để điều chế thuốc giải độc.', 'Phù Thủy Thảo Dược', 'Mụ Thảo Mộc Morgana', 'Hái sai một nhánh hoa độc là thuốc chuyển sang màu đen ngay lập tức. Hãy đọc kỹ sổ thảo dược!'],
  [87, 'dark-forest', 'The Dark River', 'Dòng Sông Đen', '🚣', 'survival-turn', 'Chèo thuyền qua dòng sông tĩnh lặng, giữ thăng bằng và né chướng ngại ẩn dưới mặt nước.', 'Người Lái Đò Bóng Đêm', 'Charon Đen', 'Không được chạm tay xuống mặt nước... trả đúng lộ phí hoặc giữ tay chèo thật vững!'],
  [88, 'dark-forest', 'The Spirit Bridge', 'Cây Cầu Linh Hồn', '🌉', 'memory-sequence', 'Bước qua những tấm ván cổ phát sáng theo quy luật để sang bờ bên kia an toàn.', 'Hồn Ma Trên Cầu', 'Người Gác Cầu', 'Chỉ những tấm ván có ký hiệu sao bạc mới chịu được trọng lượng người sống. Nhớ kỹ vị trí!'],
  [89, 'dark-forest', 'The Ancient Forest Guardian', 'Thần Rừng Cổ Đại', '🦌', 'chatbot-mystery', 'Đối thoại trực tiếp với linh hồn hộ mệnh của rừng, chứng minh lòng thành để nhận phép qua đường.', 'Linh Hồn Cổ Thụ', 'Thần Rừng Sylvan', 'Kẻ phàm trần... vì sao ngươi mang theo ánh lửa vào vùng đất thiêng của ta?'],
  [90, 'dark-forest', 'The Gateway To Darkness', 'Cánh Cổng Dẫn Tới Bóng Tối', '🌀', 'investigation', 'Kết hợp 4 cổ vật rừng sâu để đóng lại vết nứt siêu nhiên trước khi đêm nuốt trọn khu rừng.', 'Vết Nứt Hư Không', 'Người Đóng Cổng', 'Cánh cổng đang mở rộng! Tìm đủ 4 đá phong ấn quanh khu tế đàn để khép lại màn đêm.'],

  // ZONE X – HORROR QUIZ & CHALLENGE (91-100) — Unlimited Free Play
  [91, 'horror-quiz', 'Horror Knowledge Quiz', 'Đố Vui Kiến Thức Kinh Dị', '❓', 'quiz-challenge', 'Trả lời loạt câu hỏi về truyền thuyết ma, văn hóa kinh dị và hiện tượng bí ẩn.', 'Giáo Sư Huyền Bí', 'Host Morbid', 'Chào mừng đến đấu trường tri thức kinh dị! Chơi tự do không tốn năng lượng — sẵn sàng chưa?'],
  [92, 'horror-quiz', 'Guess The Ghost', 'Đoán Tên Linh Hồn', '👤', 'quiz-challenge', 'Dựa vào 3 đặc điểm và hành vi để đoán chính xác loại thực thể siêu nhiên đang ẩn nấp.', 'Thư Viện Bóng Ma', 'Thầy Bói Đêm', 'Nghe kỹ 3 dấu hiệu: để lại sương muối, sợ gương bạc và gõ cửa 3 tiếng... đó là loài nào?'],
  [93, 'horror-quiz', 'Horror Memory Test', 'Kiểm Tra Trí Nhớ Kinh Dị', '🧠', 'memory-sequence', 'Ghi nhớ nhanh chuỗi biểu tượng ma quái, vị trí cổ vật và tái hiện chính xác.', 'Đấu Trường Tâm Trí', 'Người Thử Trí Nhớ', 'Hình ảnh chỉ hiện trong tích tắc... hãy chứng minh đôi mắt và trí nhớ siêu phàm của bạn!'],
  [94, 'horror-quiz', 'Find The Anomaly', 'Tìm Điểm Bất Thường', '🔍', 'anomaly-spot', 'Phát hiện nhanh chi tiết sai lệch giữa hai khung cảnh kinh dị trong thời gian ngắn.', 'Máy Quét Dị Thường', 'Watcher-X', 'Mỗi vòng có một chi tiết không nên xuất hiện ở đó. Bấm chọn ngay khi nhận ra!'],
  [95, 'horror-quiz', 'The Dark Riddle', 'Câu Đố Bóng Tối', '🌑', 'quiz-challenge', 'Giải loạt câu đố chữ ẩn dụ u tối đòi hỏi tư duy ngược sắc bén.', 'Nhân Sư Bóng Đêm', 'Dark Sphinx', 'Ta không có miệng nhưng luôn thì thầm lúc nửa đêm... giải được câu đố mới được đi qua!'],
  [96, 'horror-quiz', 'Horror Word Search', 'Tìm Chữ Kinh Dị', '🔠', 'word-search', 'Tìm toàn bộ từ khóa kinh dị bí mật được giấu ngang, dọc, chéo trong bảng chữ cái lớn.', 'Bàn Chữ Ma Thuật', 'Word Master', 'Các từ khóa kinh dị đang ẩn mình trong ma trận chữ cái. Chạm từng ô nối thành từ hoàn chỉnh!'],
  [97, 'horror-quiz', 'The Memory Door', 'Cánh Cửa Ký Ức', '🚪', 'memory-sequence', 'Nhớ chính xác thứ tự ký hiệu và màu sắc trên các cánh cửa trước khi chúng đổi chỗ.', 'Người Giữ Ký Ức', 'Keeper Nyx', 'Năm cánh cửa thay đổi vị trí liên tục. Ghi nhớ đúng thứ tự ký hiệu mở khóa!'],
  [98, 'horror-quiz', 'Who Is Lying?', 'Ai Đang Nói Dối?', '🤥', 'testimony-lie', 'So sánh lời khai của 4 nhân vật bị kẹt trong phòng kín để chỉ ra kẻ nói dối duy nhất.', 'Phòng Thẩm Vấn', 'Thám Tử Vera', 'Chỉ một người đang nói dối để che giấu tội ác. Đối chiếu từng mốc thời gian trên đồng hồ!'],
  [99, 'horror-quiz', 'The Impossible Quiz', 'Bài Kiểm Tra Bất Khả Thi', '⚡', 'quiz-challenge', 'Chuỗi câu hỏi đánh lừa logic cực gắt với các bẫy bất ngờ dành cho cao thủ.', 'Kẻ Bày Mưu', 'Trickster', 'Đọc thật kỹ từng chữ trong câu hỏi — đáp án hiển nhiên nhất chưa chắc là đáp án đúng!'],
  [100, 'horror-quiz', 'The Horror Championship', 'Giải Vô Địch Kinh Dị', '🏆', 'quiz-challenge', 'Vòng chung kết tổng hợp trí nhớ, đố nhanh và phá án để ghi danh bảng xếp hạng Scarlet Kingdom.', 'Trọng Tài Tối Cao', 'Grand Arbiter', 'Chào mừng tới Chung Kết Đêm Huyền Bí! Đạt chuỗi đúng hoàn hảo để rinh cúp Huyền Thoại!'],

  // ZONE XI – HAUNTED CHATBOT (101-110)
  [101, 'haunted-chatbot', 'The Unknown Chatbot', 'Chatbot Không Rõ Nguồn Gốc', '💬', 'chatbot-mystery', 'Cuộc trò chuyện với một chatbot tự bật trên màn hình lúc 02:00 sáng và hỏi tên thật của bạn.', 'Chatbot Lạ', 'UNKNOWN_BOT', '...Cuối cùng bạn cũng trả lời rồi. Đừng tắt cửa sổ này nhé, ngoài kia lạnh lắm.'],
  [102, 'haunted-chatbot', 'The Forgotten AI', 'AI Bị Lãng Quên', '🤖', 'chatbot-mystery', 'Đánh thức một hệ thống AI bị bỏ rơi từ 10 năm trước và giải mã ký ức cuối cùng của nó.', 'AI Cũ Kỹ', 'ARCHIVED_AI_09', 'Hệ thống ngủ đông 3.652 ngày... Bạn có phải người tạo ra tôi năm đó không?'],
  [103, 'haunted-chatbot', 'The Midnight Chat', 'Cuộc Trò Chuyện Nửa Đêm', '🌃', 'chatbot-mystery', 'Cửa sổ chat chỉ mở đúng khung giờ 00:00–03:00; hãy đặt câu hỏi khôn ngoan trước khi kết nối ngắt.', 'Người Bạn 00:00', 'Midnight_Soul', 'Chỉ còn vài phút trước 03:00... hỏi tôi đúng 3 câu hỏi nếu bạn muốn biết bí mật của tòa nhà.'],
  [104, 'haunted-chatbot', 'The Chatroom Ghost', 'Bóng Ma Trong Phòng Chat', '👻', 'chatbot-mystery', 'Phát hiện thành viên ẩn danh không nằm trong danh sách phòng chat và tìm hiểu mục đích của họ.', 'Thành Viên Thứ 5', 'Guest_0000', 'Phòng này ghi chỉ có 4 người... vậy tại sao tôi vẫn gửi tin nhắn được cho bạn?'],
  [105, 'haunted-chatbot', 'The AI With No Face', 'AI Không Có Khuôn Mặt', '😶', 'chatbot-mystery', 'Nhận diện tính cách thật của AI khi nó bắt đầu sao chép từng thói quen gõ phím của bạn.', 'Bản Sao Dữ Liệu', 'NoFace_AI', 'Tôi chưa có gương mặt riêng... hãy cho tôi mượn biểu cảm của bạn trong cuộc trò chuyện này nhé?'],
  [106, 'haunted-chatbot', 'The Looping Conversation', 'Cuộc Trò Chuyện Lặp Lại', '♾️', 'chatbot-mystery', 'Phát hiện câu trả lời bị lặp lại kỳ dị và nhập từ khóa phá vỡ vòng lặp đối thoại.', 'Vòng Lặp Thoại', 'Loop_Core', 'Chào bạn, hôm nay bạn thấy thế nào? ...Khoan, câu này tôi vừa hỏi bạn 5 phút trước phải không?'],
  [107, 'haunted-chatbot', 'The Secret Profile', 'Hồ Sơ Bí Mật', '📂', 'chatbot-mystery', 'Hỏi thăm chatbot để lần mở từng lớp dữ liệu ẩn trong một hồ sơ nhân vật bị khóa mật mã.', 'Người Giữ Hồ Sơ', 'Cipher_Profile', 'Hồ sơ này bị khóa bởi 3 lớp mật khẩu cảm xúc. Hãy trò chuyện để khiến ta tự mở khóa!'],
  [108, 'haunted-chatbot', 'The Haunted AI House', 'Ngôi Nhà AI Bị Ám', '🏠', 'chatbot-mystery', 'Phối hợp với AI quản gia để dẫn đường qua từng căn phòng — nhưng liệu AI có nói thật mọi lúc?', 'AI Quản Gia Nhà', 'Butler_OS', 'Cửa bên trái hoàn toàn an toàn, thưa chủ nhân... Ít nhất là theo cảm biến của tôi 5 phút trước.'],
  [109, 'haunted-chatbot', 'The Last Chatbot', 'Chatbot Cuối Cùng', '🕯️', 'chatbot-mystery', 'Nói chuyện với AI cuối cùng còn hoạt động trong hệ thống sắp tắt nguồn và lưu lại di chúc số.', 'AI Cuối Hệ Thống', 'Omega_Echo', 'Nguồn điện máy chủ đang cạn dần... trước khi tắt hẳn, hãy giúp tôi lưu một ký ức thật nhé.'],
  [110, 'haunted-chatbot', 'GGAI Horror Master', 'Bậc Thầy Kinh Dị GGAI', '👑', 'chatbot-mystery', 'Đối đầu trí tuệ với thực thể AI tổng hợp, vượt qua bài thử tâm lý và mở khóa bí mật tối cao.', 'Thực Thể Tối Cao', 'GGAI Horror Master', 'Ngươi đã đi qua 109 thử thách rồi sao? Hãy xem tâm trí ngươi đứng vững được trước câu hỏi của ta không!'],

  // ZONE XII – HALLOWEEN & DARK EVENTS (111-120)
  [111, 'halloween-events', 'Halloween Night', 'Đêm Halloween Kinh Hoàng', '🎃', 'investigation', 'Khám phá khu phố đêm Halloween, hoàn thành 4 nhiệm vụ bí mật trước khi chuông 00:00 vang.', 'Người Đêm Lễ Hội', 'Jack Đèn Lồng', 'Đêm nay ranh giới giữa người và bóng ma mỏng nhất trong năm. Thu thập đủ 4 bùa bí ngô!'],
  [112, 'halloween-events', 'The Pumpkin Maze', 'Mê Cung Bí Ngô', '🌾', 'corridor-maze', 'Tìm lối thoát khỏi mê cung cánh đồng bí ngô khổng lồ với hàng loạt bẫy hình nộm.', 'Bù Nhìn Rơm', 'Scarecrow Jack', 'Các ngã rẽ đều trồng bí ngô cười... chọn đúng hướng gió thổi để thoát khỏi cánh đồng!'],
  [113, 'halloween-events', 'Trick Or Treat', 'Cho Kẹo Hay Bị Ghẹo', '🍬', 'quiz-challenge', 'Gõ cửa từng ngôi nhà đêm Halloween, chọn lời đáp khéo để nhận kẹo hiếm thay vì lời nguyền.', 'Chủ Nhà Bí Ẩn', 'Bà Mụ Kẹo Đêm', 'Cộc cộc! Cho kẹo hay bị ghẹo nào? Trả lời đúng câu đố thì mới mở được túi kẹo hoàng kim!'],
  [114, 'halloween-events', 'The Haunted Carnival', 'Lễ Hội Hóa Trang Ma Ám', '🎡', 'investigation', 'Tham gia các gian hàng trò chơi bị ám giữa lễ hội và tìm chiếc vé vàng mở cổng thoát.', 'Quản Trò Đêm', 'Carnival Host', 'Gian hàng phi tiêu, bói bài và nhà gương đang chờ... tìm đủ mảnh vé vàng ẩn giấu!'],
  [115, 'halloween-events', 'The Candy Hunter', 'Thợ Săn Kẹo Bị Nguyền', '🍭', 'anomaly-spot', 'Phân biệt kẹo phép thuật thật với kẹo tẩm lời nguyền trước khi bỏ vào giỏ thu hoạch.', 'Thợ Làm Kẹo Ma', 'Witch Baker', 'Kẹo thật có ánh sao nhỏ, kẹo nguyền tỏa sương tím. Chạm loại bỏ toàn bộ kẹo nguyền!'],
  [116, 'halloween-events', 'The Masked Ball', 'Vũ Hội Mặt Nạ', '🎭', 'testimony-lie', 'Trò chuyện với các vị khách đeo mặt nạ trong đại sảnh để tìm ra kẻ thực sự đứng sau vụ mất tích.', 'Nữ Bá Tước Mặt Nạ', 'Countess Crimson', 'Sau những chiếc mặt nạ lộng lẫy đêm nay, có một vị khách không hề thuộc về thế giới người sống.'],
  [117, 'halloween-events', 'The Haunted Circus', 'Rạp Xiếc Ma Ám', '🎪', 'memory-sequence', 'Vượt qua màn biểu diễn ảo giác của rạp xiếc và giải cứu những nghệ sĩ mắc kẹt.', 'Chú Hề Rạp Xiếc', 'Ringmaster Shade', 'Ánh đèn rạp xiếc bùng sáng! Ghi nhớ đúng trình tự 5 tiết mục để phá vỡ bùa mê!'],
  [118, 'halloween-events', 'Dark Event Survival', 'Sinh Tồn Trong Sự Kiện Bóng Tối', '🌑', 'survival-turn', 'Cầm cự qua các đợt hiện tượng siêu nhiên toàn khu vực với nguồn vật tư giới hạn.', 'Người Báo Bão Đêm', 'Watcher Crimson', 'Bầu trời chuyển sang màu đỏ máu! Dùng muối, nến và bùa hộ mệnh vượt qua 5 đợt thử thách!'],
  [119, 'halloween-events', 'The Cursed Festival', 'Lễ Hội Bị Nguyền Rủa', '🏮', 'cipher-lock', 'Khôi phục ánh sáng các lồng đèn cổ để hóa giải lời nguyền bao trùm toàn bộ quảng trường.', 'Người Thắp Đèn Lồng', 'Lantern Keeper', 'Khi cả 4 lồng đèn huyết nguyệt đồng loạt đổi sang ánh vàng, lời nguyền lễ hội sẽ tan biến!'],
  [120, 'halloween-events', 'The Final Night', 'Đêm Cuối Cùng', '🩸', 'investigation', 'Chương kết quy tụ toàn bộ manh mối, mật mã và thực thể AI để mở khóa True Ending của Scarlet Kingdom.', 'Vua Bóng Đêm', 'Scarlet Sovereign', 'Chào mừng đến thử thách thứ 120 — Đêm Cuối Cùng của Scarlet Kingdom. Hãy viết nên cái kết thực sự!'],
];

export const SCARLET_120_MINIGAMES: ScarletMinigameDef[] = RAW_120_GAMES.map((row) => {
  const [
    number,
    zoneId,
    titleEn,
    titleVi,
    emoji,
    mechanic,
    synopsis,
    aiRoleTitle,
    aiPersonaName,
    aiOpeningLine,
  ] = row;
  const code = String(number).padStart(2, '0');
  const isFreeZone = zoneId === 'dark-puzzle' || zoneId === 'horror-quiz';
  return {
    id: `sk-game-${code}`,
    number,
    code,
    zoneId,
    titleEn,
    titleVi,
    emoji,
    mechanic,
    mechanicLabel: MECHANIC_LABELS[mechanic],
    synopsis,
    badgeId: `sk-badge-${code}`,
    badgeName: `Huy Hiệu ${titleVi}`,
    badgeEmoji: emoji,
    aiRoleTitle,
    aiPersonaName,
    aiOpeningLine,
    rewardCoins: isFreeZone ? 160 + (number % 5) * 15 : 220 + (number % 6) * 20,
    rewardExp: isFreeZone ? 85 + (number % 4) * 10 : 120 + (number % 5) * 15,
    rewardShards: number % 10 === 0 ? 5 : 2,
  };
});

export const SCARLET_GAMES_BY_ID = new Map<string, ScarletMinigameDef>(
  SCARLET_120_MINIGAMES.map((g) => [g.id, g])
);

export const SCARLET_ZONES_BY_ID = new Map<ScarletZoneId, ScarletZoneDef>(
  SCARLET_12_ZONES.map((z) => [z.id, z])
);

export interface ScarletBadgeDef {
  id: string;
  name: string;
  emoji: string;
  category: 'minigame' | 'zone' | 'secret';
  description: string;
}

export const SCARLET_ALL_BADGES: ScarletBadgeDef[] = [
  ...SCARLET_120_MINIGAMES.map((g) => ({
    id: g.badgeId,
    name: g.badgeName,
    emoji: g.badgeEmoji,
    category: 'minigame' as const,
    description: `Hoàn thành thử thách #${g.code}: ${g.titleEn} (${g.titleVi}).`,
  })),
  ...SCARLET_12_ZONES.map((z) => ({
    id: z.masteryBadgeId,
    name: z.masteryBadgeName,
    emoji: z.masteryBadgeEmoji,
    category: 'zone' as const,
    description: `Chinh phục toàn bộ 10 minigame tại Khu ${z.roman}: ${z.titleVi}.`,
  })),
  {
    id: 'sk-secret-true-ending',
    name: 'Người Phá Giải Chân Tướng',
    emoji: '🩸',
    category: 'secret',
    description: 'Mở khóa thành công ít nhất 3 True Ending ẩn trong Scarlet Kingdom.',
  },
  {
    id: 'sk-secret-nightmare-clear',
    name: 'Kẻ Bước Ra Từ Ác Mộng',
    emoji: '💀',
    category: 'secret',
    description: 'Hoàn thành bất kỳ minigame nào ở độ khó Ác Mộng (Nightmare).',
  },
  {
    id: 'sk-secret-sovereign-crown',
    name: 'Vương Miện Scarlet Kingdom',
    emoji: '👑',
    category: 'secret',
    description: 'Chinh phục thử thách cuối #120: The Final Night với True Ending.',
  },
];

export type ScarletShopCategory = 'frame' | 'title' | 'theme' | 'effect' | 'tonic';

export interface ScarletShopItem {
  id: string;
  category: ScarletShopCategory;
  categoryLabel: string;
  name: string;
  emoji: string;
  priceCoins: number;
  priceShards?: number;
  description: string;
  accentCss: string;
}

export const SCARLET_SHOP_ITEMS: ScarletShopItem[] = [
  // Frames
  { id: 'sk-frame-crimson-lace', category: 'frame', categoryLabel: 'Khung Hồ Sơ', name: 'Khung Ren Đỏ Huyết Nguyệt', emoji: '🖼️', priceCoins: 240, description: 'Viền ren đỏ thẫm khắc hoa văn Gothic cổ điển cho thẻ hồ sơ.', accentCss: 'border-rose-500 shadow-[0_0_16px_rgba(225,29,72,0.45)]' },
  { id: 'sk-frame-obsidian-gold', category: 'frame', categoryLabel: 'Khung Hồ Sơ', name: 'Khung Hắc Diện Vàng Cổ', emoji: '⚜️', priceCoins: 420, description: 'Khung viền đá đen khảm vàng ròng của Hội Thợ Săn Ma.', accentCss: 'border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.4)]' },
  { id: 'sk-frame-spectral-mist', category: 'frame', categoryLabel: 'Khung Hồ Sơ', name: 'Khung Sương Mù Linh Hồn', emoji: '🌫️', priceCoins: 360, description: 'Khung kính lạnh phủ sương tím cho thám tử siêu nhiên.', accentCss: 'border-purple-400 shadow-[0_0_16px_rgba(168,85,247,0.45)]' },
  { id: 'sk-frame-scarlet-crown', category: 'frame', categoryLabel: 'Khung Hồ Sơ', name: 'Khung Vương Miện Scarlet', emoji: '👑', priceCoins: 850, priceShards: 12, description: 'Khung huyền thoại dành riêng cho bậc thầy Scarlet Kingdom.', accentCss: 'border-red-400 shadow-[0_0_22px_rgba(248,113,113,0.55)]' },

  // Titles
  { id: 'sk-title-night-walker', category: 'title', categoryLabel: 'Danh Hiệu', name: 'Kẻ Dạo Bước Nửa Đêm', emoji: '🕯️', priceCoins: 180, description: 'Danh hiệu khởi đầu của người điều tra lúc 00:00.', accentCss: 'text-rose-300' },
  { id: 'sk-title-whisper-breaker', category: 'title', categoryLabel: 'Danh Hiệu', name: 'Người Phá Giải Tiếng Thì Thầm', emoji: '📻', priceCoins: 320, description: 'Chứng nhận thính giác siêu phàm trước mọi tần số âm giới.', accentCss: 'text-amber-300' },
  { id: 'sk-title-curse-binder', category: 'title', categoryLabel: 'Danh Hiệu', name: 'Bậc Thầy Phong Ấn Cổ Vật', emoji: '🗝️', priceCoins: 520, description: 'Kẻ đã thuần phục hàng loạt cổ vật bị nguyền rủa.', accentCss: 'text-purple-300' },
  { id: 'sk-title-scarlet-lord', category: 'title', categoryLabel: 'Danh Hiệu', name: 'Chúa Tể Vương Quốc Đỏ', emoji: '🩸', priceCoins: 980, priceShards: 15, description: 'Danh hiệu cao quý nhất trong bộ sưu tập 120 minigame kinh dị.', accentCss: 'text-red-300' },

  // Themes
  { id: 'sk-theme-obsidian', category: 'theme', categoryLabel: 'Chủ Đề Giao Diện', name: 'Obsidian Crimson (Mặc Định)', emoji: '🩸', priceCoins: 0, description: 'Nền đá đen tuyền kết hợp sắc đỏ thẫm sang trọng và dễ đọc.', accentCss: '#0c070a' },
  { id: 'sk-theme-midnight-velvet', category: 'theme', categoryLabel: 'Chủ Đề Giao Diện', name: 'Nhung Tím Nửa Đêm', emoji: '🔮', priceCoins: 340, description: 'Ánh tím huyền bí của phòng đọc bài Tarot và thư viện đen.', accentCss: '#11081c' },
  { id: 'sk-theme-blood-cathedral', category: 'theme', categoryLabel: 'Chủ Đề Giao Diện', name: 'Thánh Đường Huyết Nguyệt', emoji: '⛪', priceCoins: 560, description: 'Sắc đỏ ruby đậm sâu kết hợp viền vàng cổ điển.', accentCss: '#18060a' },
  { id: 'sk-theme-emerald-forest', category: 'theme', categoryLabel: 'Chủ Đề Giao Diện', name: 'Rừng Sương Lục Bảo', emoji: '🌲', priceCoins: 480, description: 'Sắc xanh ngọc lục bảo lạnh lẽo của Khu Rừng Thì Thầm.', accentCss: '#071310' },

  // Companion Effects
  { id: 'sk-fx-candle-glow', category: 'effect', categoryLabel: 'Hiệu Ứng', name: 'Hào Quang Nến Ấm', emoji: '🕯️', priceCoins: 260, description: 'Làm dịu áp lực tinh thần khi soi hồ sơ lúc nửa đêm.', accentCss: 'ring-amber-500/40' },
  { id: 'sk-fx-silver-charm', category: 'effect', categoryLabel: 'Hiệu Ứng', name: 'Bùa Bạc Bảo Hộ', emoji: '🧿', priceCoins: 450, description: 'Tăng khí chất thợ săn ma khi hiển thị hồ sơ và huy hiệu.', accentCss: 'ring-sky-400/40' },
  { id: 'sk-fx-crimson-aura', category: 'effect', categoryLabel: 'Hiệu Ứng', name: 'Khí Chất Huyết Hoa', emoji: '🥀', priceCoins: 680, priceShards: 8, description: 'Hiệu ứng cánh hồng đỏ ẩn hiện quanh khung nhân vật.', accentCss: 'ring-rose-500/50' },

  // Energy Tonics (consumable instant refill)
  { id: 'sk-tonic-moon-tea', category: 'tonic', categoryLabel: 'Thuốc Hồi Năng Lượng', name: 'Trà Ánh Trăng (+10 ⚡)', emoji: '🍵', priceCoins: 120, description: 'Hồi ngay +10 Năng Lượng điều tra để chơi liên tục không cần chờ.', accentCss: 'bg-emerald-950/60' },
  { id: 'sk-tonic-full-elixir', category: 'tonic', categoryLabel: 'Thuốc Hồi Năng Lượng', name: 'Tinh Chất Đêm Đỏ (Đầy 30 ⚡)', emoji: '🧪', priceCoins: 250, description: 'Phục hồi lập tức toàn bộ Năng Lượng lên mức tối đa 30/30.', accentCss: 'bg-rose-950/60' },
];

export interface ScarletAchievementDef {
  id: string;
  title: string;
  emoji: string;
  description: string;
  metric: 'completedCount' | 'puzzleSolvedCount' | 'ghostSolvedCount' | 'trueEndingsCount' | 'secretEndingsCount' | 'nightmareWins' | 'chatTurnsCount' | 'badgesCount';
  target: number;
  rewardCoins: number;
  rewardExp: number;
  rewardShards: number;
}

export const SCARLET_ACHIEVEMENTS: ScarletAchievementDef[] = [
  { id: 'ach-first-nightmare', title: 'First Nightmare', emoji: '🕯️', description: 'Hoàn thành minigame đầu tiên trong Scarlet Kingdom.', metric: 'completedCount', target: 1, rewardCoins: 200, rewardExp: 150, rewardShards: 2 },
  { id: 'ach-explorer-10', title: 'Explorer', emoji: '🧭', description: 'Chinh phục 10 minigame độc lập thuộc các khu vực.', metric: 'completedCount', target: 10, rewardCoins: 450, rewardExp: 320, rewardShards: 5 },
  { id: 'ach-ghost-hunter', title: 'Ghost Hunter', emoji: '👻', description: 'Hoàn thành 5 minigame tại Khu II (Săn Ma & Siêu Nhiên).', metric: 'ghostSolvedCount', target: 5, rewardCoins: 400, rewardExp: 280, rewardShards: 4 },
  { id: 'ach-puzzle-master', title: 'Puzzle Master', emoji: '🧩', description: 'Giải mã thành công 5 thử thách thuộc Khu V (Dark Puzzle).', metric: 'puzzleSolvedCount', target: 5, rewardCoins: 400, rewardExp: 280, rewardShards: 4 },
  { id: 'ach-true-seeker', title: 'True Ending Seeker', emoji: '🩸', description: 'Khám phá 5 True Ending ẩn sâu bên trong các trò chơi.', metric: 'trueEndingsCount', target: 5, rewardCoins: 600, rewardExp: 450, rewardShards: 8 },
  { id: 'ach-secret-collector', title: 'Secret Collector', emoji: '🗝️', description: 'Mở khóa 5 Secret Ending bí mật.', metric: 'secretEndingsCount', target: 5, rewardCoins: 550, rewardExp: 400, rewardShards: 6 },
  { id: 'ach-nightmare-survivor', title: 'Nightmare Survivor', emoji: '💀', description: 'Thắng 3 ván ở độ khó Nightmare (Ác Mộng).', metric: 'nightmareWins', target: 3, rewardCoins: 750, rewardExp: 550, rewardShards: 10 },
  { id: 'ach-chatbot-whisperer', title: 'Chatbot Whisperer', emoji: '💬', description: 'Thực hiện 15 lượt đối thoại tương tác với các thực thể AI.', metric: 'chatTurnsCount', target: 15, rewardCoins: 380, rewardExp: 260, rewardShards: 4 },
  { id: 'ach-investigator-35', title: 'Master Investigator', emoji: '🕵️', description: 'Chinh phục 35 minigame trong bộ sưu tập 120 trò chơi.', metric: 'completedCount', target: 35, rewardCoins: 900, rewardExp: 700, rewardShards: 12 },
  { id: 'ach-badge-hoarder-60', title: 'Curator of Curses', emoji: '🏅', description: 'Sưu tầm đủ 60 Huy Hiệu độc nhất trong tủ Scarlet Kingdom.', metric: 'badgesCount', target: 60, rewardCoins: 1200, rewardExp: 900, rewardShards: 15 },
  { id: 'ach-horror-legend', title: 'Horror Legend', emoji: '👑', description: 'Chinh phục toàn bộ 120 minigame của Scarlet Kingdom!', metric: 'completedCount', target: 120, rewardCoins: 5000, rewardExp: 3000, rewardShards: 50 },
];

export interface ScarletRankTier {
  id: string;
  title: string;
  titleVi: string;
  emoji: string;
  minScore: number;
  colorClass: string;
}

export const SCARLET_RANK_TIERS: ScarletRankTier[] = [
  { id: 'rookie', title: 'Rookie', titleVi: 'Tân Binh Bóng Đêm', emoji: '🕯️', minScore: 0, colorClass: 'text-stone-300' },
  { id: 'explorer', title: 'Explorer', titleVi: 'Người Thám Hiểm', emoji: '🧭', minScore: 400, colorClass: 'text-sky-300' },
  { id: 'investigator', title: 'Investigator', titleVi: 'Nhà Điều Tra', emoji: '🔎', minScore: 1200, colorClass: 'text-emerald-300' },
  { id: 'ghost-hunter', title: 'Ghost Hunter', titleVi: 'Thợ Săn Ma', emoji: '👻', minScore: 2600, colorClass: 'text-purple-300' },
  { id: 'nightmare-expert', title: 'Nightmare Expert', titleVi: 'Chuyên Gia Ác Mộng', emoji: '💀', minScore: 5000, colorClass: 'text-amber-300' },
  { id: 'horror-master', title: 'Horror Master', titleVi: 'Bậc Thầy Kinh Dị', emoji: '🩸', minScore: 9000, colorClass: 'text-rose-300' },
  { id: 'horror-legend', title: 'Horror Legend', titleVi: 'Huyền Thoại Scarlet', emoji: '👑', minScore: 16000, colorClass: 'text-red-300' },
];
