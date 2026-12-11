export type Haunted50CategoryId =
  | 'mansion-map'
  | 'entities-pact'
  | 'forensics-cipher'
  | 'horror-minigames'
  | 'market-gothic-lore';

export type Haunted50ToolKind =
  // 1-10: Dinh Thự & Bản Đồ Đêm Khuya
  | 'mansion-5-floors'
  | 'dark-flashlight'
  | 'oil-lamp'
  | 'storm-window'
  | 'cursed-elevator'
  | 'attic-mirror'
  | 'black-rose-garden'
  | 'ghost-train'
  | 'foggy-harbor'
  | 'doll-village'
  // 11-20: Thực Thể Huyền Bí & Khế Ước
  | 'night-bestiary'
  | 'night-pact'
  | 'feed-dark-candy'
  | 'spirit-board'
  | 'sanity-meter'
  | 'missed-call-0333'
  | 'blinking-doll'
  | 'silver-charm'
  | 'black-cat-familiar'
  | 'reverse-curse'
  // 21-30: Điều Tra Vật Chứng & Giải Mã
  | 'darkroom-photo'
  | 'cassette-tape'
  | 'uv-magnifier'
  | 'rune-cipher'
  | 'emf-detector'
  | 'red-string-board'
  | 'charred-files'
  | 'doctor-diary'
  | 'poison-forensics'
  | 'midnight-court'
  // 31-40: Minigame Kinh Dị Ngọt Ngào
  | 'hold-breath-0333'
  | 'hide-and-seek'
  | 'candle-order'
  | 'wisp-catcher'
  | 'fix-clock-0333'
  | 'dark-bakery-dash'
  | 'door-knock-rhythm'
  | 'mirror-puzzle'
  | 'dont-look-back'
  | 'clown-wheel'
  // 41-50: Chợ Đêm, Thời Trang Gothic & Truyền Thuyết
  | 'night-market-0333'
  | 'gothic-closet'
  | 'urban-legends'
  | 'confession-box'
  | 'haunted-fm'
  | 'dark-tarot'
  | 'blood-moon-event'
  | 'night-titles'
  | 'odd-guests-wall'
  | 'crossover-gate';

export interface Haunted50FeatureMeta {
  num: number;
  id: Haunted50ToolKind;
  category: Haunted50CategoryId;
  emoji: string;
  title: string;
  shortDesc: string;
  interactiveHint: string;
  rewardCoins: number;
  rewardExp: number;
}

export const HAUNTED_50_CATEGORIES: Array<{
  id: Haunted50CategoryId;
  emoji: string;
  label: string;
  range: string;
}> = [
  { id: 'mansion-map', emoji: '🏚️', label: 'Dinh Thự & Bản Đồ Đêm Khuya', range: '1–10' },
  { id: 'entities-pact', emoji: '👁️', label: 'Thực Thể & Khế Ước', range: '11–20' },
  { id: 'forensics-cipher', emoji: '🔍', label: 'Điều Tra & Giải Mã', range: '21–30' },
  { id: 'horror-minigames', emoji: '🕯️', label: 'Minigame Kinh Dị Ngọt Ngào', range: '31–40' },
  { id: 'market-gothic-lore', emoji: '🦇', label: 'Chợ Đêm & Truyền Thuyết', range: '41–50' },
];

export const HAUNTED_50_FEATURES: Haunted50FeatureMeta[] = [
  // 1-10
  {
    num: 1,
    id: 'mansion-5-floors',
    category: 'mansion-map',
    emoji: '🏚️',
    title: 'Dinh Thự Huyết Nguyệt 5 Tầng',
    shortDesc: 'Khám phá Tầng Hầm Rượu Vang, Phòng Khách Sương Mù, Thư Viện Bị Khóa, Phòng Gương & Áp Mái.',
    interactiveHint: 'Chọn từng tầng để thám hiểm căn phòng bí mật và nhặt manh mối.',
    rewardCoins: 180,
    rewardExp: 25,
  },
  {
    num: 2,
    id: 'dark-flashlight',
    category: 'mansion-map',
    emoji: '🔦',
    title: 'Đèn Pin Soi Hiện Trường Tối Đen',
    shortDesc: 'Rọi ánh sáng đèn pin tìm 5 dấu vết ẩn giấu trong phòng thí nghiệm ngập bóng tối.',
    interactiveHint: 'Di chuyển vùng sáng hoặc bấm soi từng góc khuất để lộ dấu chân máu.',
    rewardCoins: 170,
    rewardExp: 22,
  },
  {
    num: 3,
    id: 'oil-lamp',
    category: 'mansion-map',
    emoji: '🪔',
    title: 'Đèn Dầu Lửa Ma Trơi',
    shortDesc: 'Ngọn lửa xanh lam bập bùng — châm dầu để đẩy lùi hơi lạnh và giữ vững tinh thần.',
    interactiveHint: 'Bơm dầu ma trơi giữ bấc đèn cháy sáng rực xua tan bóng ma.',
    rewardCoins: 150,
    rewardExp: 20,
  },
  {
    num: 4,
    id: 'storm-window',
    category: 'mansion-map',
    emoji: '🌩️',
    title: 'Cửa Sổ Bão Tố & Nghĩa Trang',
    shortDesc: 'Mỗi tia chớp lóe lên ngoài cửa kính lại hiện ra một bóng đen đứng gần hơn.',
    interactiveHint: 'Gọi sấm sét để quan sát bóng ma ngoài vườn bia mộ.',
    rewardCoins: 155,
    rewardExp: 20,
  },
  {
    num: 5,
    id: 'cursed-elevator',
    category: 'mansion-map',
    emoji: '🛗',
    title: 'Thang Máy Bị Nguyền (10 Tầng + Tầng 13)',
    shortDesc: 'Bấm đúng chuỗi tầng nghi thức 4-2-6-2-10-5 để mở khóa Tầng 13 không có trên bản đồ.',
    interactiveHint: 'Nhập chuỗi tầng bí mật hoặc thử bấm nút lên Tầng 13.',
    rewardCoins: 200,
    rewardExp: 30,
  },
  {
    num: 6,
    id: 'attic-mirror',
    category: 'mansion-map',
    emoji: '🪞',
    title: 'Gác Xép Phủ Vải Bụi & Gương Cổ',
    shortDesc: 'Gạt lớp mạng nhện và kéo tấm vải đỏ để đọc thông điệp viết ngược trong gương.',
    interactiveHint: 'Kéo tấm vải phủ gương cổ để lộ thông điệp ẩn.',
    rewardCoins: 165,
    rewardExp: 22,
  },
  {
    num: 7,
    id: 'black-rose-garden',
    category: 'mansion-map',
    emoji: '🥀',
    title: 'Vườn Hoa Hồng Đen Tưới Sương Đêm',
    shortDesc: 'Chăm sóc 5 bụi hoa hồng đen bằng sương đêm 00:00 để nở hoa đỏ thẫm phát sáng.',
    interactiveHint: 'Tưới sương đêm lên hoa hồng đen để hái cánh hoa ma thuật.',
    rewardCoins: 160,
    rewardExp: 22,
  },
  {
    num: 8,
    id: 'ghost-train',
    category: 'mansion-map',
    emoji: '🚂',
    title: 'Chuyến Tàu Ma Lúc 00:00',
    shortDesc: 'Mua vé tàu đêm băng qua 7 nhà ga sương mù — mỗi ga là một truyền thuyết đô thị.',
    interactiveHint: 'Bấm dập vé và dừng tại từng ga tàu ma sương mù.',
    rewardCoins: 185,
    rewardExp: 26,
  },
  {
    num: 9,
    id: 'foggy-harbor',
    category: 'mansion-map',
    emoji: '⚓',
    title: 'Bến Cảng Sương Mù & Ngọn Hải Đăng Tắt',
    shortDesc: 'Thắp lại ngọn đèn hải đăng để dẫn lối con tàu ma chở đầy kẹo bí ngô cổ.',
    interactiveHint: 'Xoay chùm sáng hải đăng gọi tàu ma cập bến.',
    rewardCoins: 170,
    rewardExp: 24,
  },
  {
    num: 10,
    id: 'doll-village',
    category: 'mansion-map',
    emoji: '🎎',
    title: 'Ngôi Làng Búp Bê Bỏ Hoang',
    shortDesc: 'Thu thập nhật ký các cư dân biến mất một cách bí ẩn và giải cứu búp bê lạc.',
    interactiveHint: 'Khám phá từng căn nhà gỗ bỏ hoang để đọc bút tích cuối cùng.',
    rewardCoins: 180,
    rewardExp: 25,
  },

  // 11-20
  {
    num: 11,
    id: 'night-bestiary',
    category: 'entities-pact',
    emoji: '📖',
    title: 'Từ Điển Quái Vật Đêm Khuya',
    shortDesc: 'Lưu trữ hồ sơ các thực thể: Nữ Bá Tước Bánh Đỏ, Cô Bé Ô Đỏ, Hồn Ma Mèo Đen...',
    interactiveHint: 'Lật xem hồ sơ thực thể và ghi nhận điểm yếu của chúng.',
    rewardCoins: 180,
    rewardExp: 25,
  },
  {
    num: 12,
    id: 'night-pact',
    category: 'entities-pact',
    emoji: '🩸',
    title: 'Ký Khế Ước Với Thực Thể Đêm',
    shortDesc: 'Chọn 1 thực thể đồng hành ban đêm (Vampire / Thần Chết Ngọt Ngào / Hồn Ma Gương).',
    interactiveHint: 'Ấn tay ký khế ước sáp đen để nhận bùa hộ mệnh nửa đêm.',
    rewardCoins: 210,
    rewardExp: 32,
  },
  {
    num: 13,
    id: 'feed-dark-candy',
    category: 'entities-pact',
    emoji: '🍬',
    title: 'Nuôi Thực Thể Bằng Kẹo Đêm Tối',
    shortDesc: 'Đút kẹo dâu đen hoặc bánh tart ánh trăng để xoa dịu cơn giận của thực thể.',
    interactiveHint: 'Chọn món ngọt bóng đêm đút cho thực thể để tăng hảo cảm.',
    rewardCoins: 155,
    rewardExp: 20,
  },
  {
    num: 14,
    id: 'spirit-board',
    category: 'entities-pact',
    emoji: '🪬',
    title: 'Bảng Cầu Cơ Kính Ánh Trăng',
    shortDesc: 'Đặt câu hỏi lúc nửa đêm để miếng gỗ con cơ trượt qua từng chữ cái trả lời.',
    interactiveHint: 'Chọn câu hỏi hoặc nhập điều muốn hỏi rồi thỉnh bảng cầu cơ.',
    rewardCoins: 195,
    rewardExp: 28,
  },
  {
    num: 15,
    id: 'sanity-meter',
    category: 'entities-pact',
    emoji: '🫀',
    title: 'Thanh Tỉnh Táo & Trấn An Tâm Thần',
    shortDesc: 'Theo dõi nhịp tim và dùng trà hoa cúc đen đưa độ tỉnh táo về 100%.',
    interactiveHint: 'Kiểm tra nhịp tim hiện tại và thực hiện nghi thức hít thở sâu.',
    rewardCoins: 145,
    rewardExp: 18,
  },
  {
    num: 16,
    id: 'missed-call-0333',
    category: 'entities-pact',
    emoji: '☎️',
    title: 'Cuộc Gọi Nhỡ Lúc 03:33 Sáng',
    shortDesc: 'Nghe hộp thư thoại chứa tiếng thì thầm bí ẩn của nhân vật từ một thực tại khác.',
    interactiveHint: 'Nhấn nhấc máy nghe tin nhắn thoại từ số lạ lúc 03:33.',
    rewardCoins: 175,
    rewardExp: 24,
  },
  {
    num: 17,
    id: 'blinking-doll',
    category: 'entities-pact',
    emoji: '🪆',
    title: 'Búp Bê Sứ Tự Thay Đổi Tư Thế',
    shortDesc: 'Mỗi lần bạn rời mắt hoặc chuyển tab, con búp bê sứ lại nhích gần về phía màn hình hơn.',
    interactiveHint: 'Chớp mắt hoặc quay đi một giây để xem búp bê đổi dáng.',
    rewardCoins: 160,
    rewardExp: 22,
  },
  {
    num: 18,
    id: 'silver-charm',
    category: 'entities-pact',
    emoji: '🎐',
    title: 'Bùa Hộ Mệnh Chuông Bạc Đuôi Cáo',
    shortDesc: 'Rung chuông bạc bảo vệ giúp bạn miễn nhiễm 1 lần dọa ma bất ngờ.',
    interactiveHint: 'Rung chuông bạc 3 tiếng để kích hoạt vòng bảo hộ.',
    rewardCoins: 150,
    rewardExp: 20,
  },
  {
    num: 19,
    id: 'black-cat-familiar',
    category: 'entities-pact',
    emoji: '🐈‍⬛',
    title: 'Linh Thú Mèo Đen Mắt Vàng Dẫn Đường',
    shortDesc: 'Vuốt ve chú mèo đen để được dẫn qua hành lang tối và đánh hơi vật chứng ẩn.',
    interactiveHint: 'Vuốt ve mèo đen để chú ta ngậm về 1 manh mối sáng rực.',
    rewardCoins: 165,
    rewardExp: 24,
  },
  {
    num: 20,
    id: 'reverse-curse',
    category: 'entities-pact',
    emoji: '🔮',
    title: 'Lời Nguyền Đảo Ngược Trong Gương',
    shortDesc: 'Giải mã các câu thoại ngược chữ của ác linh bằng kính đảo chiều.',
    interactiveHint: 'Bấm lật ngược dòng chữ nguyền rủa để đọc ý nghĩa thật.',
    rewardCoins: 180,
    rewardExp: 25,
  },

  // 21-30
  {
    num: 21,
    id: 'darkroom-photo',
    category: 'forensics-cipher',
    emoji: '🎞️',
    title: 'Phòng Rửa Ảnh Tối Ánh Đèn Đỏ',
    shortDesc: 'Nhúng phim âm bản vào chậu thuốc hiện hình để bóng người lạ mờ dần hiện ra.',
    interactiveHint: 'Lắc khay thuốc hiện hình 3 lần để rửa tấm ảnh hiện trường.',
    rewardCoins: 185,
    rewardExp: 26,
  },
  {
    num: 22,
    id: 'cassette-tape',
    category: 'forensics-cipher',
    emoji: '📼',
    title: 'Băng Cassette Bị Kẹt & Tua Ngược',
    shortDesc: 'Tua ngược đoạn băng rè nhiễu để nghe ra mật khẩu mở két sắt tầng hầm.',
    interactiveHint: 'Nhấn tua băng ngược chiều và giải mã chuỗi số đọc được.',
    rewardCoins: 175,
    rewardExp: 24,
  },
  {
    num: 23,
    id: 'uv-magnifier',
    category: 'forensics-cipher',
    emoji: '🔎',
    title: 'Kính Lúp Soi Mực Đỏ Hiện Trường',
    shortDesc: 'Quét tia UV lên bản đồ án mạng để nhìn thấy tọa độ cất giấu tang vật.',
    interactiveHint: 'Bật tia UV quét qua lá thư giả để lộ mật mã thật.',
    rewardCoins: 170,
    rewardExp: 23,
  },
  {
    num: 24,
    id: 'rune-cipher',
    category: 'forensics-cipher',
    emoji: '🗝️',
    title: 'Giải Mã Cổ Tự Runes Bị Phong Ấn',
    shortDesc: 'Dịch các ký tự cổ xưa khắc trên cửa sắt tầng hầm sang tiếng Việt hiện đại.',
    interactiveHint: 'Chọn cặp cổ tự khớp với mật mã phong ấn.',
    rewardCoins: 190,
    rewardExp: 28,
  },
  {
    num: 25,
    id: 'emf-detector',
    category: 'forensics-cipher',
    emoji: '📟',
    title: 'Máy Đo Từ Trường EMF Đêm Khuya',
    shortDesc: 'Dò tín hiệu 5 vạch đỏ rực khi tiến sát đến vị trí ác linh đang ẩn nấp.',
    interactiveHint: 'Quét máy EMF tìm điểm đạt mức 5.0 đỏ rực.',
    rewardCoins: 165,
    rewardExp: 22,
  },
  {
    num: 26,
    id: 'red-string-board',
    category: 'forensics-cipher',
    emoji: '🧵',
    title: 'Bảng Điều Tra Nối Sợi Chỉ Đỏ',
    shortDesc: 'Tự tay căng chỉ đỏ nối ảnh nghi phạm, hiện trường và tang vật.',
    interactiveHint: 'Ghim thêm sợi chỉ đỏ kết nối các manh mối vụ án.',
    rewardCoins: 175,
    rewardExp: 24,
  },
  {
    num: 27,
    id: 'charred-files',
    category: 'forensics-cipher',
    emoji: '🗂️',
    title: 'Hồ Sơ Vụ Án Bị Đốt Cháy Xém',
    shortDesc: 'Ghép lại 4 mảnh giấy cháy xém để đọc trọn vẹn bản di chúc thất lạc.',
    interactiveHint: 'Sắp xếp 4 mảnh tài liệu bị đốt dở thành văn bản hoàn chỉnh.',
    rewardCoins: 180,
    rewardExp: 25,
  },
  {
    num: 28,
    id: 'doctor-diary',
    category: 'forensics-cipher',
    emoji: '🩺',
    title: 'Nhật Ký Vị Bác Sĩ Bệnh Viện Bỏ Hoang',
    shortDesc: 'Đọc ghi chép qua từng ngày từ lúc còn bình thường đến đêm bệnh viện đóng cửa.',
    interactiveHint: 'Lật từng trang hồ sơ bệnh án tối mật.',
    rewardCoins: 170,
    rewardExp: 24,
  },
  {
    num: 29,
    id: 'poison-forensics',
    category: 'forensics-cipher',
    emoji: '🧪',
    title: 'Khám Nghiệm Lọ Độc Dược & Tinh Thể Tím',
    shortDesc: 'Trộn thuốc thử xác định chất độc gây ngủ sâu được pha vào tách trà.',
    interactiveHint: 'Nhỏ thuốc thử vào 3 mẫu dung dịch tìm ra mẫu Belladonna.',
    rewardCoins: 185,
    rewardExp: 26,
  },
  {
    num: 30,
    id: 'midnight-court',
    category: 'forensics-cipher',
    emoji: '⚖️',
    title: 'Phiên Tòa Phán Quyết Nửa Đêm',
    shortDesc: 'Trình bày 3 bằng chứng thép trước hội đồng linh hồn để kết tội hung thủ thật.',
    interactiveHint: 'Chọn 3 vật chứng chuẩn xác nhất để tuyên án.',
    rewardCoins: 210,
    rewardExp: 32,
  },

  // 31-40
  {
    num: 31,
    id: 'hold-breath-0333',
    category: 'horror-minigames',
    emoji: '🫁',
    title: 'Nín Thở Qua Giờ Linh 03:33',
    shortDesc: 'Nhấn giữ nút Nín Thở trong 5 giây khi bóng ma bước ngang qua khe tủ.',
    interactiveHint: 'Bấm giữ hoặc hoàn tất chuỗi nín thở an toàn 100%.',
    rewardCoins: 190,
    rewardExp: 28,
  },
  {
    num: 32,
    id: 'hide-and-seek',
    category: 'horror-minigames',
    emoji: '🚪',
    title: 'Trốn Tìm Trong Dinh Thự Cấm',
    shortDesc: 'Chọn đúng 1 trong 3 chỗ trốn trước khi tiếng bước chân tiến đến gần.',
    interactiveHint: 'Chọn nhanh Tủ Quần Áo, Gầm Giường hoặc Sau Rèm Nhung.',
    rewardCoins: 180,
    rewardExp: 26,
  },
  {
    num: 33,
    id: 'candle-order',
    category: 'horror-minigames',
    emoji: '🕯️',
    title: 'Thắp 5 Ngọn Nến Đen Đúng Thứ Tự',
    shortDesc: 'Ghi nhớ và thắp đúng thứ tự 5 ngọn nến từ Bắc → Đông → Nam → Tây → Tâm.',
    interactiveHint: 'Thắp lần lượt 5 ngọn nến theo đúng ký tự triệu hồi.',
    rewardCoins: 185,
    rewardExp: 26,
  },
  {
    num: 34,
    id: 'wisp-catcher',
    category: 'horror-minigames',
    emoji: '👻',
    title: 'Bắt Ma Trơi Bằng Vợt Lưới Bạc',
    shortDesc: 'Chạm nhanh vào những đốm lửa ma trơi xanh lơ bay vụt trước mặt.',
    interactiveHint: 'Bắt đủ 5 đốm ma trơi xanh để nhận kẹo linh hồn.',
    rewardCoins: 175,
    rewardExp: 24,
  },
  {
    num: 35,
    id: 'fix-clock-0333',
    category: 'horror-minigames',
    emoji: '🕰️',
    title: 'Sửa Đồng Hồ Quả Lắc Chạy Ngược',
    shortDesc: 'Chỉnh kim giờ & kim phút dừng đúng 03:33 để mở khóa cánh cửa thời gian.',
    interactiveHint: 'Xoay kim giờ về 3 và kim phút về 33.',
    rewardCoins: 185,
    rewardExp: 26,
  },
  {
    num: 36,
    id: 'dark-bakery-dash',
    category: 'horror-minigames',
    emoji: '🧁',
    title: 'Nướng Bánh Cho Khách Ma Đêm Khuya',
    shortDesc: 'Phục vụ đúng món Tart Máu Dâu, Bánh Bí Ngô Đen & Trà Bỉ Ngạn cho thực khách.',
    interactiveHint: 'Chọn đúng món ma khách đang thèm trước khi hết kiên nhẫn.',
    rewardCoins: 195,
    rewardExp: 28,
  },
  {
    num: 37,
    id: 'door-knock-rhythm',
    category: 'horror-minigames',
    emoji: '✊',
    title: 'Nhịp Gõ Cửa 3 Tiếng Lúc Nửa Đêm',
    shortDesc: 'Gõ đáp lại đúng nhịp Cốc - Cốc - Cốc để chứng minh bạn không phải kẻ lạ mặt.',
    interactiveHint: 'Nhấn gõ đủ 3 nhịp đúng tiết tấu trước cửa phòng mật.',
    rewardCoins: 160,
    rewardExp: 22,
  },
  {
    num: 38,
    id: 'mirror-puzzle',
    category: 'horror-minigames',
    emoji: '🧩',
    title: 'Ghép Mảnh Gương Vỡ Thành Chân Dung',
    shortDesc: 'Đổi chỗ 4 mảnh gương vỡ lấp lánh để khôi phục bức chân dung chủ nhân cổ.',
    interactiveHint: 'Chạm 2 mảnh gương để hoán đổi về đúng vị trí.',
    rewardCoins: 190,
    rewardExp: 28,
  },
  {
    num: 39,
    id: 'dont-look-back',
    category: 'horror-minigames',
    emoji: '👣',
    title: 'Thử Thách Không Được Ngoái Lại',
    shortDesc: 'Bước 5 bước thật chậm ra khỏi hành lang tối dù có tiếng gọi tên sau lưng.',
    interactiveHint: 'Bấm "Bước Tới" — tuyệt đối đừng bấm "Ngoái Lại"!',
    rewardCoins: 200,
    rewardExp: 30,
  },
  {
    num: 40,
    id: 'clown-wheel',
    category: 'horror-minigames',
    emoji: '🎪',
    title: 'Vòng Quay May Rủi Của Gã Hề Đêm',
    shortDesc: 'Quay vòng quay rạp xiếc cổ — nhận Kẹo Đen cực hiếm hoặc thử thách rợn tóc gáy.',
    interactiveHint: 'Quay vòng quay gã hề để thử vận may đêm khuya.',
    rewardCoins: 195,
    rewardExp: 28,
  },

  // 41-50
  {
    num: 41,
    id: 'night-market-0333',
    category: 'market-gothic-lore',
    emoji: '🏮',
    title: 'Chợ Đêm Huyền Bí Lúc 03:33',
    shortDesc: 'Săn búp bê vải cổ, mặt nạ cáo đỏ, lọ thuốc tím và trà hoa bỉ ngạn.',
    interactiveHint: 'Chọn món hàng ma quái trong phiên chợ đêm để bỏ vào túi.',
    rewardCoins: 185,
    rewardExp: 26,
  },
  {
    num: 42,
    id: 'gothic-closet',
    category: 'market-gothic-lore',
    emoji: '🦇',
    title: 'Tủ Đồ Gothic Lolita & Phụ Kiện Ma Quái',
    shortDesc: 'Phối mũ phù thủy, cánh dơi ren đen, vòng cổ chuông bạc & băng bịt mắt.',
    interactiveHint: 'Thử trang bị phụ kiện Gothic cho Avatar thám tử đêm của anh.',
    rewardCoins: 175,
    rewardExp: 24,
  },
  {
    num: 43,
    id: 'urban-legends',
    category: 'market-gothic-lore',
    emoji: '💬',
    title: 'Kho Truyền Thuyết Đô Thị Tiệm Bánh',
    shortDesc: 'Đọc những mẩu chuyện kinh dị dạng tin nhắn chat đêm khuya rợn sóng lưng.',
    interactiveHint: 'Bấm mở từng dòng tin nhắn lúc 02:47 sáng.',
    rewardCoins: 170,
    rewardExp: 23,
  },
  {
    num: 44,
    id: 'confession-box',
    category: 'market-gothic-lore',
    emoji: '🔥',
    title: 'Hòm Thư Sám Hối & Đốt Bỏ Nỗi Sợ',
    shortDesc: 'Viết ra điều làm anh lo âu rồi châm lửa ma trơi đốt cháy hóa thành tro bụi.',
    interactiveHint: 'Viết nỗi lo vào giấy đen và bấm châm lửa đốt tan biến.',
    rewardCoins: 180,
    rewardExp: 25,
  },
  {
    num: 45,
    id: 'haunted-fm',
    category: 'market-gothic-lore',
    emoji: '📻',
    title: 'Đài Phát Thanh Ma Ám Haunted FM',
    shortDesc: 'Dò 4 tần số MHz khác nhau nghe tiếng mưa nghĩa trang, đàn piano cổ và lời thì thầm.',
    interactiveHint: 'Vặn núm tần số nghe âm thanh rùng rợn từ làn sóng đêm.',
    rewardCoins: 165,
    rewardExp: 22,
  },
  {
    num: 46,
    id: 'dark-tarot',
    category: 'market-gothic-lore',
    emoji: '🖤',
    title: 'Bói Bài Tarot Hắc Ám Dự Báo Vận Đêm',
    shortDesc: 'Rút 1 trong 3 lá Tarot viền bạc xem thực thể nào đang dõi theo đêm nay.',
    interactiveHint: 'Chạm lật 1 lá bài Tarot hắc ám để xem lời tiên tri.',
    rewardCoins: 190,
    rewardExp: 28,
  },
  {
    num: 47,
    id: 'blood-moon-event',
    category: 'market-gothic-lore',
    emoji: '🌕',
    title: 'Lịch Trăng Máu & Sự Kiện Huyết Nguyệt',
    shortDesc: 'Kích hoạt bầu trời Huyết Nguyệt đỏ rực tăng gấp đôi phần thưởng trinh thám.',
    interactiveHint: 'Ngắm pha trăng máu và nhận phước lành Huyết Nguyệt.',
    rewardCoins: 200,
    rewardExp: 30,
  },
  {
    num: 48,
    id: 'night-titles',
    category: 'market-gothic-lore',
    emoji: '🏅',
    title: 'Bộ Sưu Tập Danh Hiệu Bóng Đêm',
    shortDesc: 'Thu thập các danh hiệu: Kẻ Thức Khuya 03:33, Thợ Săn Búp Bê, Chúa Tể Đêm Đen.',
    interactiveHint: 'Chọn đeo danh hiệu bóng đêm độc quyền trên hồ sơ.',
    rewardCoins: 175,
    rewardExp: 25,
  },
  {
    num: 49,
    id: 'odd-guests-wall',
    category: 'market-gothic-lore',
    emoji: '🧾',
    title: 'Bức Tường Sổ Lưu Bút Của Những Vị Khách Lạ',
    shortDesc: 'Đọc những lời cảm ơn kỳ quặc từ các vị khách ghé tiệm bánh lúc nửa đêm.',
    interactiveHint: 'Xem sổ lưu bút và ghi thêm dấu ấn của Thám Tử Chủ Tiệm.',
    rewardCoins: 160,
    rewardExp: 22,
  },
  {
    num: 50,
    id: 'crossover-gate',
    category: 'market-gothic-lore',
    emoji: '🚪',
    title: 'Cánh Cửa Kết Nối Khu Ma Ám & Góc Riêng',
    shortDesc: 'Đem chiến lợi phẩm từ Khu Ma Ám về Góc Riêng biến thành kỷ vật bảo vệ giấc ngủ.',
    interactiveHint: 'Kích hoạt cổng dịch chuyển ánh sáng kết nối hai thế giới.',
    rewardCoins: 250,
    rewardExp: 40,
  },
];

export const MANSION_5_FLOORS = [
  { id: 'f1', name: 'Tầng Hầm Rượu Vang Đỏ', emoji: '🍷', clue: 'Tìm thấy nút bần khắc ký hiệu IX trên thùng gỗ sồi.' },
  { id: 'f2', name: 'Phòng Khách Sương Mù', emoji: '🕯️', clue: 'Chiếc đồng hồ đứng ở 03:33, mặt kính có vết vân tay lạnh.' },
  { id: 'f3', name: 'Thư Viện Bị Khóa', emoji: '📚', clue: 'Cuốn sách bìa da đen mở sẵn trang nói về Hoa Bỉ Ngạn.' },
  { id: 'f4', name: 'Phòng Gương Phản Chiếu', emoji: '🪞', clue: 'Một tấm gương không phản chiếu ánh nến mà hiện hành lang khác.' },
  { id: 'f5', name: 'Gác Áp Mái Búp Bê', emoji: '🪆', clue: 'Hộp nhạc dây cót đang tự xoay bên cạnh chiếc ruy-băng đỏ.' },
];

export const NIGHT_BESTIARY_ENTITIES = [
  {
    id: 'countess',
    name: 'Nữ Bá Tước Bánh Đỏ',
    emoji: '🩸',
    danger: 'Cấp IV · Rất Ngọt Ngào Nhưng Nguy Hiểm',
    weakness: 'Kỵ trà hoa hồng ấm và ánh nắng ban mai.',
    lore: 'Thường xuất hiện lúc 00:00 để thử vị bánh tart dâu trong phòng tối.',
  },
  {
    id: 'umbrella-girl',
    name: 'Cô Bé Ô Đỏ Mưa Rào',
    emoji: '☂️',
    danger: 'Cấp III · Ám Ảnh Tiếng Bước Chân',
    weakness: 'Nghe tiếng chuông bạc sẽ dừng bước và mỉm cười.',
    lore: 'Đứng dưới hiên tiệm bánh mỗi đêm bão tố tìm chiếc kẹp tóc thất lạc.',
  },
  {
    id: 'black-cat-lord',
    name: 'Hồn Ma Mèo Đen 9 Mạng',
    emoji: '🐈‍⬛',
    danger: 'Cấp II · Tinh Nghịch & Hộ Mệnh',
    weakness: 'Không cưỡng lại được bánh quy cá hồi & cái xoa đầu.',
    lore: 'Biết mọi lối đi bí mật nối từ Tầng 13 về Góc Riêng của Chủ Tiệm.',
  },
  {
    id: 'mirror-twin',
    name: 'Bóng Gương Thực Tại Song Song',
    emoji: '🪞',
    danger: 'Cấp V · Cấm Tuyệt Đối Chạm Tay Vào Kính',
    weakness: 'Phủ khăn nhung tím hoặc bật đèn UV.',
    lore: 'Bắt chước mọi cử chỉ của bạn nhưng chậm hơn đúng 0.5 giây.',
  },
];

export const DARK_TAROT_CARDS = [
  {
    name: 'XVIII · Huyết Nguyệt (The Blood Moon)',
    emoji: '🌕',
    omen: 'Đêm nay trực giác của anh sắc bén gấp đôi — mọi bí mật đều sẽ tự phơi bày.',
  },
  {
    name: 'XIII · Búp Bê Sứ Hoàng Gia (The Porcelain Empress)',
    emoji: '🪆',
    omen: 'Có một món quà bí ẩn đang chờ anh ở Gác Áp Mái hoặc Chợ Đêm 03:33.',
  },
  {
    name: '0 · Chú Mèo Canh Cổng Đêm (The Midnight Familiar)',
    emoji: '🐈‍⬛',
    omen: 'Mọi lời nguyền xấu đêm nay đều bị chuông bạc chặn đứng ngoài cửa.',
  },
];

export const NIGHT_MARKET_GOODS = [
  { id: 'nm-1', emoji: '🪆', name: 'Búp Bê Vải Ruy-băng Đỏ', priceLabel: 'Miễn Phí Đêm Nay' },
  { id: 'nm-2', emoji: '🦊', name: 'Mặt Nạ Cáo Đỏ Chợ Âm', priceLabel: 'Miễn Phí Đêm Nay' },
  { id: 'nm-3', emoji: '🧪', name: 'Lọ Sương Hoa Bỉ Ngạn', priceLabel: 'Miễn Phí Đêm Nay' },
  { id: 'nm-4', emoji: '🫖', name: 'Trà Đen Ánh Trăng Mật', priceLabel: 'Miễn Phí Đêm Nay' },
];

export const GOTHIC_CLOSET_ITEMS = [
  { id: 'gc-hat', emoji: '🎩', label: 'Mũ Chóp Phù Thủy Ren Đen' },
  { id: 'gc-wings', emoji: '🦇', label: 'Cánh Dơi Nhung Huyết Nguyệt' },
  { id: 'gc-bell', emoji: '🎐', label: 'Vòng Cổ Chuông Bạc Đuôi Cáo' },
  { id: 'gc-patch', emoji: '🏴‍☠️', label: 'Băng Bịt Mắt Hoa Hồng Đen' },
];

export const URBAN_LEGEND_CHATS = [
  { time: '02:45', sender: 'Số Lạ ???', text: 'Chủ Tiệm ơi... anh có nghe tiếng mở cửa lò nướng dưới tầng hầm không?' },
  { time: '02:47', sender: 'Chủ Tiệm', text: 'Tiệm đóng cửa từ 22:00 rồi mà? Ai đang ở dưới đó?' },
  { time: '03:33', sender: 'Số Lạ ???', text: 'Không sao đâu, em chỉ vừa nướng xong mẻ bánh Tart Dâu Huyết Nguyệt cho anh thôi ♡' },
];

export const NIGHT_TITLES_POOL = [
  '🕯️ Kẻ Thức Khuya 03:33',
  '🪆 Thợ Săn Búp Bê Sứ',
  '🦇 Chúa Tể Dinh Thự Huyết Nguyệt',
  '🐈‍⬛ Chủ Nhân Mèo Đen Mắt Vàng',
  '🩸 Thám Tử Tiệm Bánh Nửa Đêm',
];
