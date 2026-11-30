import type { EntertainmentLocation } from './entertainmentData';
import { SWEET_PARADISE_EXTRA_LOCATIONS } from './sweetParadiseExtrasData';
import { SWEET_BLOSSOM_EXTRA_LOCATIONS } from './sweetBlossomExtrasData';

export type SweetCornerFeatureId =
  | 'banh-quy-may-man'
  | 'lo-thuy-tinh-dieu-uoc'
  | 'may-gap-thu-bong'
  | 'hop-nhac-ru-ngu'
  | 'thu-tinh-chim-bo-cau'
  | 'tiem-banh-macaron-xep-tang'
  | 'xem-boi-tinh-duyen'
  | 'bop-bong-bong-xa-stress'
  | 'lat-the-banh-ngot'
  | 'vong-quay-hom-nay-an-gi'
  | 'vuon-hoa-cam-xuc'
  | 'dem-sao-bang-uoc-nguyen'
  | 'quay-trung-gacha-keo'
  | 'pha-tra-hoa-chua-lanh'
  | 'xuong-keo-deo'
  | 'thu-vien-qua-tang-phep-thuat'
  | 'nhat-ky-chu-tiem';

export const SWEET_DIARY_DISTRICT = 'Nhật Ký Kẹo Ngọt' as const;
export const SWEET_CORNER_DISTRICT = 'Xứ Sở Kẹo Que' as const;

export const SWEET_CORNER_LOCATIONS: EntertainmentLocation[] = [
  {
    id: 'nhat-ky-chu-tiem',
    name: 'Nhật Ký Kẹo Ngọt — Sổ Tay Chủ Tiệm 🔒',
    district: SWEET_DIARY_DISTRICT,
    emoji: '📖',
    tagline: 'Thư mục sổ tay phép thuật khóa riêng tư chỉ mình Chủ Tiệm thấy — viết ghi chú & lưu kỷ niệm ngọt ngào với các nhân vật Chatbot',
    description: 'Thư mục tính năng khóa bảo mật riêng tư 100% dành riêng cho Chủ Tiệm để mở sổ tay phép thuật 3D, viết nhật ký, ghi lại ý tưởng cốt truyện và lưu giữ những đoạn hội thoại ngọt ngào nhất cùng dàn nhân vật Chatbot.',
    activities: ['Hiệu ứng mở/đóng sổ tay phép thuật 3D', 'Viết nhật ký & lưu lời thoại từng Char', 'Khóa bảo mật chỉ mình Chủ Tiệm thấy'],
    rewards: ['Dream', 'Candy', 'Star', 'Ký Ức Kẹo Ngọt'],
    accentColor: '#ede9fe',
    mode: 'sweet-corner',
    baseCoins: 420,
    baseExp: 28,
    dropPool: [],
  },
  {
    id: 'banh-quy-may-man',
    name: 'Lò Bánh Quy May Mắn',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🥠',
    tagline: 'Bẻ bánh quy pastel nóng hổi, mở quẻ ngọt ngào & lưu Sổ Quẻ',
    description: 'Chọn vị bánh quy yêu thích rồi bẻ đôi để nhận lời nhắn chữa lành, con số may mắn và món bánh hợp vía hôm nay.',
    activities: ['Bẻ bánh quy may mắn', 'Chọn 5 vị bánh pastel', 'Lưu Sổ Quẻ Ngọt'],
    rewards: ['Dream', 'Candy', 'Star', 'Lời Nhắn May Mắn'],
    accentColor: '#ffe8d6',
    mode: 'sweet-corner',
    baseCoins: 380,
    baseExp: 22,
    dropPool: [],
  },
  {
    id: 'lo-thuy-tinh-dieu-uoc',
    name: 'Lọ Thủy Tinh Sao Giấy',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🫙',
    tagline: 'Gấp ngôi sao giấy màu pastel gửi điều ước vào lọ lấp lánh',
    description: 'Viết điều ước thầm kín, chọn giấy màu mơ mộng và gấp từng ngôi sao nhỏ thả đầy chiếc lọ thủy tinh ký ức.',
    activities: ['Gấp sao giấy điều ước', 'Xem lại điều ước cũ', 'Tích mốc sao may mắn'],
    rewards: ['Dream', 'Candy', 'Star', 'Sao Giấy Phát Sáng'],
    accentColor: '#ede9fe',
    mode: 'sweet-corner',
    baseCoins: 390,
    baseExp: 24,
    dropPool: [],
  },
  {
    id: 'may-gap-thu-bong',
    name: 'Máy Gắp Thú Bông Pastel',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🧸',
    tagline: 'Điều khiển cần gắp rinh 16 bé thú bông mềm mịn về kệ tủ',
    description: 'Di chuyển cần gắp trái phải, canh chuẩn vị trí và thả gắp để sưu tầm đủ bộ 16 bé thú bông ngọt ngào.',
    activities: ['Điều khiển cần gắp 2D', 'Sưu tầm 16 bé thú bông', 'Trưng bày Kệ Thú'],
    rewards: ['Dream', 'Candy', 'Star', 'Thú Bông Sưu Tầm'],
    accentColor: '#fce7f3',
    mode: 'sweet-corner',
    baseCoins: 420,
    baseExp: 28,
    dropPool: [],
  },
  {
    id: 'hop-nhac-ru-ngu',
    name: 'Hộp Nhạc & Đàn Kalimba',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🎵',
    tagline: 'Gảy đàn Kalimba 8 phím pha lê & lên dây cót nghe khúc hát ru',
    description: 'Tự tay đánh những nốt nhạc trong trẻo trên phím đàn Kalimba hoặc xoay chìa khóa dây cót nghe 4 bản nhạc ru dịu êm.',
    activities: ['Chơi đàn Kalimba 8 phím', 'Lên dây cót 4 bản nhạc ru', 'Hiệu ứng nốt nhạc bay'],
    rewards: ['Dream', 'Candy', 'Star', 'Giai Điệu Bình Yên'],
    accentColor: '#e0f2fe',
    mode: 'sweet-corner',
    baseCoins: 385,
    baseExp: 22,
    dropPool: [],
  },
  {
    id: 'thu-tinh-chim-bo-cau',
    name: 'Bưu Điện Con Dấu Sáp',
    district: SWEET_CORNER_DISTRICT,
    emoji: '💌',
    tagline: 'Viết thư ngọt ngào, đóng con dấu sáp & nhờ bồ câu đưa thư',
    description: 'Chọn giấy thư pastel, viết lời yêu thương gửi người thương hoặc chính mình tương lai, đóng dấu sáp và cất Hòm Thư.',
    activities: ['Viết thư giấy pastel', 'Đóng 5 mẫu dấu sáp', 'Lưu Hòm Thư Kỷ Niệm'],
    rewards: ['Dream', 'Candy', 'Star', 'Thư Kỷ Niệm'],
    accentColor: '#ffe4e6',
    mode: 'sweet-corner',
    baseCoins: 395,
    baseExp: 24,
    dropPool: [],
  },
  {
    id: 'tiem-banh-macaron-xep-tang',
    name: 'Xưởng Thiết Kế Bánh Kem',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🧁',
    tagline: 'Tự phối 3 tầng bánh kem, topping trái cây, thắp & thổi nến ước',
    description: 'Tự do chọn cốt bánh, lớp kem chảy, macaron, topping dâu – ngọc trai, viết chữ lên bánh rồi thổi nến cầu nguyện.',
    activities: ['Thiết kế bánh kem 3 tầng', 'Thắp & thổi nến ước', 'Lưu Tủ Bánh Cá Nhân'],
    rewards: ['Dream', 'Candy', 'Star', 'Tác Phẩm Bánh Kem'],
    accentColor: '#fef3c7',
    mode: 'sweet-corner',
    baseCoins: 430,
    baseExp: 28,
    dropPool: [],
  },
  {
    id: 'xem-boi-tinh-duyen',
    name: 'Máy Đo Độ Hợp Đôi',
    district: SWEET_CORNER_DISTRICT,
    emoji: '💘',
    tagline: 'Đo độ ngọt ngào giữa hai cái tên, gợi ý biệt danh & buổi hẹn',
    description: 'Nhập tên hai người hoặc tên nhân vật yêu thích để xem chỉ số đồng điệu trái tim, danh hiệu cặp đôi và ý tưởng hẹn hò.',
    activities: ['Đo chỉ số hợp đôi', 'Gợi ý biệt danh ngọt', 'Lưu Cặp Đôi Yêu Thích'],
    rewards: ['Dream', 'Candy', 'Star', 'Quẻ Tình Duyên'],
    accentColor: '#ffd6e8',
    mode: 'sweet-corner',
    baseCoins: 380,
    baseExp: 20,
    dropPool: [],
  },
  {
    id: 'bop-bong-bong-xa-stress',
    name: 'Bảng Pop-It & Mochi Núng Nính',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🫧',
    tagline: 'Bóp bong bóng cầu vồng phát nhạc & nắn bé Mochi mềm oặt xả stress',
    description: 'Thư giãn tức thì với bảng Pop-It 25 nút màu kẹo phát âm thanh êm tai và bé thỏ Mochi núng nính nảy tưng tưng.',
    activities: ['Bóp Pop-It 25 nút nhạc', 'Nắn bé Mochi núng nính', 'Tích chuỗi Combo xả stress'],
    rewards: ['Dream', 'Candy', 'Star', 'Năng Lượng Vui Vẻ'],
    accentColor: '#e0e7ff',
    mode: 'sweet-corner',
    baseCoins: 375,
    baseExp: 20,
    dropPool: [],
  },
  {
    id: 'lat-the-banh-ngot',
    name: 'Lật Thẻ Ký Ức Tiệm Bánh',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🃏',
    tagline: 'Minigame lật 16 thẻ bánh ngọt tìm 8 cặp giống nhau phá kỷ lục',
    description: 'Thử tài ghi nhớ với 8 cặp bánh kem, macaron, trà sữa và gấu bông đáng yêu, tính số lượt đi và lưu kỷ lục nhanh nhất.',
    activities: ['Lật thẻ 4×4 (8 cặp)', 'Tính lượt đi & thời gian', 'Phá kỷ lục cá nhân'],
    rewards: ['Dream', 'Candy', 'Star', 'Huy Hiệu Trí Nhớ'],
    accentColor: '#f3e8ff',
    mode: 'sweet-corner',
    baseCoins: 440,
    baseExp: 30,
    dropPool: [],
  },
  {
    id: 'vong-quay-hom-nay-an-gi',
    name: 'Vòng Quay Hôm Nay Chọn Gì?',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🎡',
    tagline: 'Quay bánh xe pastel chọn món ăn vặt, việc thư giãn hoặc thêm ô riêng',
    description: 'Phân vân không biết ăn gì hay làm gì? Xoay vòng quay kẹo ngọt với 3 bộ gợi ý sẵn hoặc tự thêm lựa chọn của riêng bạn.',
    activities: ['Quay vòng chọn nhanh', '3 bộ gợi ý ngọt ngào', 'Tự thêm lựa chọn riêng'],
    rewards: ['Dream', 'Candy', 'Star', 'Gợi Ý Hôm Nay'],
    accentColor: '#dcfce7',
    mode: 'sweet-corner',
    baseCoins: 380,
    baseExp: 20,
    dropPool: [],
  },
  {
    id: 'vuon-hoa-cam-xuc',
    name: 'Nhật Ký Hoa Cảm Xúc',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🌸',
    tagline: 'Ghi tâm trạng mỗi ngày để trồng một bông hoa nở rộ trong vườn riêng',
    description: 'Chọn cảm xúc hiện tại và viết vài dòng tâm sự để gieo trồng bông hoa tương ứng, kèm lời vỗ về dịu dàng dành riêng cho bạn.',
    activities: ['Chọn 8 cảm xúc ngày mới', 'Trồng hoa vào vườn kỷ niệm', 'Nhận lời an ủi dịu êm'],
    rewards: ['Dream', 'Candy', 'Star', 'Hoa Cảm Xúc'],
    accentColor: '#fce7f3',
    mode: 'sweet-corner',
    baseCoins: 400,
    baseExp: 24,
    dropPool: [],
  },
  {
    id: 'dem-sao-bang-uoc-nguyen',
    name: 'Đồi Ngắm Mưa Sao Băng',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🌠',
    tagline: 'Chạm bắt những vệt sao băng lướt qua bầu trời tím trong 25 giây',
    description: 'Đắm chìm dưới bầu trời đêm pastel và chạm bắt thật nhiều ngôi sao băng đang rơi để gom Bụi Sao Ước Nguyện.',
    activities: ['Bắt sao băng thời gian thực', 'Tích chuỗi combo sao vàng', 'Phá kỷ lục điểm cao'],
    rewards: ['Dream', 'Candy', 'Star', 'Bụi Sao Ước Nguyện'],
    accentColor: '#ddd6fe',
    mode: 'sweet-corner',
    baseCoins: 450,
    baseExp: 32,
    dropPool: [],
  },
  {
    id: 'quay-trung-gacha-keo',
    name: 'Máy Trứng Gacha Charm Ngọt',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🎀',
    tagline: 'Vặn cần quay trứng bất ngờ sưu tầm trọn bộ 24 Charm mini lấp lánh',
    description: 'Xoay cần gạt máy Gachapon pastel để mở viên trứng phát sáng và săn đủ 24 mẫu Charm mini từ Thường đến Huyền Thoại.',
    activities: ['Vặn cần máy Gachapon', 'Mở trứng bất ngờ 4 độ hiếm', 'Bộ sưu tập 24 Charm'],
    rewards: ['Dream', 'Candy', 'Star', 'Charm Mini Sưu Tầm'],
    accentColor: '#ffe4f2',
    mode: 'sweet-corner',
    baseCoins: 410,
    baseExp: 26,
    dropPool: [],
  },
  {
    id: 'pha-tra-hoa-chua-lanh',
    name: 'Quán Trà Hoa Chữa Lành',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🫖',
    tagline: 'Tự tay ủ ấm trà hoa thơm dịu, thêm mật ong & nhận lời chúc ấm lòng',
    description: 'Chọn nền trà hoa thảo mộc, phối thêm mật ong, cánh hoa khô hay sữa yến mạch, ngắm hơi trà bay và thưởng thức lời chúc an yên.',
    activities: ['Phối 5 vị trà thảo mộc', 'Chọn topping & ấm trà', 'Ủ trà nhận lời chúc ấm'],
    rewards: ['Dream', 'Candy', 'Star', 'Ấm Trà Chữa Lành'],
    accentColor: '#ecfccb',
    mode: 'sweet-corner',
    baseCoins: 395,
    baseExp: 24,
    dropPool: [],
  },
  {
    id: 'xuong-keo-deo',
    name: 'Xưởng Kẹo Dẻo',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🍬',
    tagline: 'Nấu siro trái cây 2 tầng vị, đổ khuôn kẹo gấu núng nính & phủ đường lấp lánh',
    description: 'Tự tay pha chế siro trái cây tươi, chọn khuôn gấu bông, trái tim hay ngôi sao, canh độ dẻo dai và đóng hũ kẹo dẻo thủ công mang về.',
    activities: ['Pha siro 6 vị trái cây', 'Đổ khuôn 6 hình kẹo dẻo', 'Phủ đường chua & đóng hũ'],
    rewards: ['Dream', 'Candy', 'Star', 'Hũ Kẹo Dẻo Thủ Công'],
    accentColor: '#ffd6e8',
    mode: 'sweet-corner',
    baseCoins: 400,
    baseExp: 25,
    dropPool: [],
  },
  {
    id: 'thu-vien-qua-tang-phep-thuat',
    name: 'Thư Viện Quà Tặng Phép Thuật',
    district: SWEET_CORNER_DISTRICT,
    emoji: '🎁',
    tagline: 'Lưu trữ lịch sử những món quà đã tặng bạn bè kèm hiệu ứng ảnh động & lời nhắn ngọt ngào',
    description: 'Không gian trưng bày kỷ niệm toàn bộ những món quà phép thuật bạn đã trao tặng bạn bè, phát sáng cùng hiệu ứng ảnh động lấp lánh và lời chúc ấm áp.',
    activities: ['Gói quà phép thuật động', 'Xem hiệu ứng ảnh động 4 mùa', 'Lưu lịch sử lời nhắn ngọt ngào'],
    rewards: ['Dream', 'Candy', 'Star', 'Kỷ Vật Tình Bạn'],
    accentColor: '#fce7f3',
    mode: 'sweet-corner',
    baseCoins: 410,
    baseExp: 26,
    dropPool: [],
  },
  ...SWEET_PARADISE_EXTRA_LOCATIONS,
  ...SWEET_BLOSSOM_EXTRA_LOCATIONS,
];

export const SWEET_CORNER_IDS = new Set<string>(SWEET_CORNER_LOCATIONS.map((l) => l.id));

/* ================= Feature 1: Fortune Cookie Data ================= */
export const FORTUNE_COOKIE_FLAVORS = [
  { id: 'vanilla', name: 'Vani Bơ Mật', emoji: '🥠', color: '#f6c88f', accent: '#d97706' },
  { id: 'strawberry', name: 'Dâu Tây Hồng', emoji: '🍓', color: '#fda4af', accent: '#e11d48' },
  { id: 'matcha', name: 'Matcha Sữa', emoji: '🍵', color: '#a7f3d0', accent: '#059669' },
  { id: 'lavender', name: 'Oải Hương Tím', emoji: '🪻', color: '#d8b4fe', accent: '#7c3aed' },
  { id: 'sakura', name: 'Hoa Anh Đào', emoji: '🌸', color: '#fbcfe8', accent: '#db2777' },
] as const;

export const FORTUNE_QUOTES: Array<{ text: string; luckyCake: string; vibe: string }> = [
  { text: 'Hôm nay vũ trụ đang âm thầm gói một niềm vui bất ngờ có nơ hồng dành riêng cho bạn đó!', luckyCake: 'Bánh Mousse Dâu Sữa', vibe: 'Ngọt Ngào Rực Rỡ' },
  { text: 'Bạn đã cố gắng rất nhiều rồi, cứ cho phép bản thân chậm lại một chút và tự thưởng một món thật ngon nhé.', luckyCake: 'Macaron Vani Pháp', vibe: 'Dịu Dàng Chữa Lành' },
  { text: 'Một tin nhắn dễ thương hoặc một cuộc gặp gỡ ấm áp đang trên đường tìm đến bạn trong tuần này.', luckyCake: 'Bánh Su Kem Phô Mai', vibe: 'Duyên Lành Gõ Cửa' },
  { text: 'Điều bạn đang ấp ủ sẽ nở hoa đúng lúc đẹp nhất — chỉ cần giữ trái tim ấm và đôi mắt lấp lánh thôi.', luckyCake: 'Tiramisu Trà Xanh', vibe: 'Hy Vọng Lấp Lánh' },
  { text: 'Mọi muộn phiền hôm qua đã tan như kẹo bông gòn gặp nắng sớm. Hôm nay nhẹ tênh rồi nhé!', luckyCake: 'Bánh Bông Lan Mây Trắng', vibe: 'Nhẹ Nhàng An Yên' },
  { text: 'Có ai đó rất trân trọng sự xuất hiện của bạn, dù đôi khi họ ngại nói thành lời.', luckyCake: 'Tart Đào Mật Ong', vibe: 'Được Yêu Thương' },
  { text: 'Đừng quên uống một ngụm nước mát, thả lỏng hai vai và mỉm cười — bạn xinh đẹp nhất khi thoải mái!', luckyCake: 'Pudding Caramel Mềm', vibe: 'Tươi Tắn Rạng Ngời' },
  { text: 'Một ý tưởng sáng tạo cực xịn sắp lóe lên trong đầu bạn, nhớ ghi nhanh vào sổ tay nhé.', luckyCake: 'Cupcake Việt Quất Kem Tươi', vibe: 'Cảm Hứng Bùng Nổ' },
  { text: 'Hôm nay làm gì cũng thuận tay, chọn gì cũng trúng món ngon nhất tiệm!', luckyCake: 'Croissant Bơ Đường Nâu', vibe: 'May Mắn Ngập Tràn' },
  { text: 'Những bông hoa đẹp nhất không vội vàng nở — bạn đang đi đúng nhịp điệu dịu dàng của riêng mình.', luckyCake: 'Bánh Phô Mai Hoa Anh Đào', vibe: 'Bình Thản Tự Tin' },
  { text: 'Gửi bạn 1000 điểm đáng yêu cộng thêm một cái ôm vô hình ấm như bánh mới ra lò!', luckyCake: 'Donut Dâu Rắc Cốm Sao', vibe: 'Đáng Yêu Vô Đối' },
  { text: 'Nếu hôm nay thấy hơi mệt, hãy để Tiệm Bánh Giấc Mơ cất giùm bạn một nửa âu lo nhé.', luckyCake: 'Bánh Kem Sô-cô-la Nóng', vibe: 'Ấm Áp Vỗ Về' },
  { text: 'Mọi điều tử tế bạn từng trao đi đang quay lại dưới hình hài của thật nhiều may mắn nhỏ xinh.', luckyCake: 'Bánh Quy Bơ Mật Ong', vibe: 'Phúc Lành Quay Về' },
  { text: 'Tối nay hãy tự thưởng cho mình một bản nhạc êm và một giấc ngủ thật sâu không mộng mị nhé.', luckyCake: 'Bánh Sữa Tươi Trân Châu', vibe: 'Mơ Đẹp Đêm Nay' },
  { text: 'Bạn luôn đủ tốt, đủ đặc biệt và xứng đáng với những điều dịu dàng nhất thế gian này.', luckyCake: 'Mille Crepe Kem Dâu', vibe: 'Trân Quý Bản Thân' },
  { text: 'Sắp có một món quà nhỏ hoặc một lời khen chân thành làm tim bạn rung rinh suốt cả ngày!', luckyCake: 'Bánh Cuộn Kem Tím Khoai Môn', vibe: 'Bất Ngờ Ngọt Lịm' },
];

/* ================= Feature 2: Origami Star Jar Data ================= */
export const STAR_PAPER_COLORS = [
  { id: 'pink', name: 'Hồng Phấn', hex: '#f472b6', soft: '#fce7f3' },
  { id: 'lavender', name: 'Tím Mơ', hex: '#a855f7', soft: '#f3e8ff' },
  { id: 'sky', name: 'Xanh Mây', hex: '#38bdf8', soft: '#e0f2fe' },
  { id: 'butter', name: 'Vàng Bơ', hex: '#fbbf24', soft: '#fef3c7' },
  { id: 'mint', name: 'Bạc Hà', hex: '#34d399', soft: '#d1fae5' },
  { id: 'peach', name: 'Cam Đào', hex: '#fb923c', soft: '#ffedd5' },
] as const;

/* ================= Feature 3: Claw Machine Plushies ================= */
export interface ClawPlushie {
  id: string;
  name: string;
  emoji: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi';
  color: string;
  note: string;
}

export const CLAW_PLUSHIES: ClawPlushie[] = [
  { id: 'plush-mochi-bunny', name: 'Thỏ Mochi Dâu', emoji: '🐰', rarity: 'Thường', color: '#fbcfe8', note: 'Mềm như bánh mochi mới nặn.' },
  { id: 'plush-cream-cat', name: 'Mèo Kem Vani', emoji: '🐱', rarity: 'Thường', color: '#fef3c7', note: 'Thích cuộn tròn ngủ cạnh lò bánh.' },
  { id: 'plush-bear-honey', name: 'Gấu Bơ Mật Ong', emoji: '🧸', rarity: 'Thường', color: '#fed7aa', note: 'Ôm cực êm, thơm mùi bơ ngọt.' },
  { id: 'plush-chick-lemon', name: 'Gà Con Chanh Dây', emoji: '🐣', rarity: 'Thường', color: '#fef08a', note: 'Kêu chíp chíp mỗi khi chạm bụng.' },
  { id: 'plush-hamster-puff', name: 'Chuột Hamster Bông', emoji: '🐹', rarity: 'Thường', color: '#fde68a', note: 'Hai má phúng phính giấu hạt dẻ.' },
  { id: 'plush-panda-boba', name: 'Gấu Trúc Trà Sữa', emoji: '🐼', rarity: 'Thường', color: '#e2e8f0', note: 'Đam mê trân châu đường đen.' },
  { id: 'plush-fox-lavender', name: 'Cáo Mây Tím', emoji: '🦊', rarity: 'Hiếm', color: '#e9d5ff', note: 'Chiếc đuôi bông xù tỏa hương oải hương.' },
  { id: 'plush-seal-ice', name: 'Hải Cẩu Kem Bạc Hà', emoji: '🦭', rarity: 'Hiếm', color: '#cffafe', note: 'Tròn ủng thích lăn lộn trên tuyết.' },
  { id: 'plush-frog-matcha', name: 'Ếch Cốm Matcha', emoji: '🐸', rarity: 'Hiếm', color: '#bbf7d0', note: 'Đeo nơ cổ áo chuẩn quý ông nhỏ.' },
  { id: 'plush-penguin-berry', name: 'Cánh Cụt Việt Quất', emoji: '🐧', rarity: 'Hiếm', color: '#bae6fd', note: 'Luôn mang theo chiếc khăn len hồng.' },
  { id: 'plush-koala-cloud', name: 'Koala Gối Mây', emoji: '🐨', rarity: 'Hiếm', color: '#ddd6fe', note: 'Chuyên gia ru ngủ chỉ sau 3 phút.' },
  { id: 'plush-alpaca-cotton', name: 'Lạc Đà Kẹo Bông', emoji: '🦙', rarity: 'Hiếm', color: '#fce7f3', note: 'Bộ lông mềm mượt bảy sắc cầu vồng.' },
  { id: 'plush-unicorn-dream', name: 'Kỳ Lân Giấc Mơ', emoji: '🦄', rarity: 'Sử Thi', color: '#f5d0fe', note: 'Bờm phát sáng dưới ánh trăng hồng.' },
  { id: 'plush-dragon-macaron', name: 'Rồng Con Macaron', emoji: '🐲', rarity: 'Sử Thi', color: '#a7f3d0', note: 'Khè ra khói mùi kẹo dâu thơm phức.' },
  { id: 'plush-angel-kitty', name: 'Mèo Thiên Thần Sao', emoji: '🪽', rarity: 'Sử Thi', color: '#e0e7ff', note: 'Cánh nhỏ lấp lánh bảo vệ giấc mơ.' },
  { id: 'plush-royal-kuromi', name: 'Bé Tím Vương Miện', emoji: '👑', rarity: 'Sử Thi', color: '#d8b4fe', note: 'Phiên bản giới hạn của Tiệm Bánh!' },
];

/* ================= Feature 4: Music Box & Kalimba ================= */
export const KALIMBA_KEYS = [
  { note: 'C5', label: 'Đô', freq: 523.25, color: '#fda4af', height: 'h-32' },
  { note: 'D5', label: 'Rê', freq: 587.33, color: '#fdba74', height: 'h-36' },
  { note: 'E5', label: 'Mi', freq: 659.25, color: '#fde047', height: 'h-40' },
  { note: 'F5', label: 'Fa', freq: 698.46, color: '#86efac', height: 'h-44' },
  { note: 'G5', label: 'Sol', freq: 783.99, color: '#7dd3fc', height: 'h-40' },
  { note: 'A5', label: 'La', freq: 880.0, color: '#c4b5fd', height: 'h-36' },
  { note: 'B5', label: 'Si', freq: 987.77, color: '#f0abfc', height: 'h-32' },
  { note: 'C6', label: 'Đô+', freq: 1046.5, color: '#f9a8d4', height: 'h-28' },
] as const;

export const MUSIC_BOX_MELODIES: Array<{
  id: string;
  name: string;
  emoji: string;
  tempoMs: number;
  notes: number[]; // indices into KALIMBA_KEYS
}> = [
  {
    id: 'twinkle',
    name: 'Ngôi Sao Nhỏ Lấp Lánh',
    emoji: '🌟',
    tempoMs: 360,
    notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
  },
  {
    id: 'sweet-cake',
    name: 'Khúc Hát Tiệm Bánh Mơ',
    emoji: '🍰',
    tempoMs: 320,
    notes: [2, 4, 5, 7, 5, 4, 2, 1, 2, 4, 3, 2, 1, 0],
  },
  {
    id: 'cotton-rain',
    name: 'Mưa Kẹo Bông Chiều Tím',
    emoji: '🌧️',
    tempoMs: 340,
    notes: [7, 5, 4, 2, 4, 5, 7, 6, 4, 3, 2, 4, 2, 0],
  },
  {
    id: 'lullaby',
    name: 'Chúc Bé Ngủ Thật Ngon',
    emoji: '🌙',
    tempoMs: 420,
    notes: [2, 2, 4, 2, 2, 4, 2, 4, 7, 6, 5, 5, 4, 0],
  },
];

/* ================= Feature 5: Wax Seal Post Office ================= */
export const LETTER_PAPERS = [
  { id: 'rose', name: 'Giấy Hoa Hồng', bg: 'from-rose-50 to-pink-50', border: 'border-rose-200' },
  { id: 'lavender', name: 'Giấy Tím Mơ', bg: 'from-purple-50 to-fuchsia-50', border: 'border-purple-200' },
  { id: 'cream', name: 'Giấy Kem Vani', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
  { id: 'sky', name: 'Giấy Mây Trời', bg: 'from-sky-50 to-indigo-50', border: 'border-sky-200' },
] as const;

export const WAX_SEALS = [
  { id: 'heart', name: 'Sáp Trái Tim', emoji: '💖', color: '#e11d48' },
  { id: 'rose', name: 'Sáp Hoa Hồng', emoji: '🌹', color: '#be123c' },
  { id: 'crown', name: 'Sáp Vương Miện', emoji: '👑', color: '#d97706' },
  { id: 'butterfly', name: 'Sáp Cánh Bướm', emoji: '🦋', color: '#7c3aed' },
  { id: 'star', name: 'Sáp Ánh Sao', emoji: '⭐', color: '#2563eb' },
] as const;

/* ================= Feature 6: Tiered Cake Designer ================= */
export const CAKE_SPONGES = [
  { id: 'strawberry', name: 'Dâu Phấn', fill: '#fbcfe8', stroke: '#f472b6' },
  { id: 'vanilla', name: 'Kem Vani', fill: '#fef3c7', stroke: '#f59e0b' },
  { id: 'lavender', name: 'Khoai Môn Tím', fill: '#e9d5ff', stroke: '#a855f7' },
  { id: 'matcha', name: 'Matcha Xanh', fill: '#bbf7d0', stroke: '#22c55e' },
  { id: 'choco', name: 'Sô-cô-la Sữa', fill: '#d6a27b', stroke: '#92400e' },
] as const;

export const CAKE_DRIPS = [
  { id: 'cream', name: 'Kem Tươi Trắng', color: '#ffffff' },
  { id: 'berry', name: 'Sốt Dâu Hồng', color: '#fb7185' },
  { id: 'violet', name: 'Sốt Việt Quất', color: '#c084fc' },
  { id: 'choco', name: 'Sô-cô-la Đen', color: '#6b3f24' },
  { id: 'honey', name: 'Caramel Mật Ong', color: '#fbbf24' },
] as const;

export const CAKE_TOPPINGS = [
  { id: 'strawberries', name: 'Dâu Tây Tươi', emoji: '🍓' },
  { id: 'macarons', name: 'Macaron Cầu Vồng', emoji: '🧁' },
  { id: 'cherries', name: 'Cherry Đỏ Mọng', emoji: '🍒' },
  { id: 'pearls', name: 'Ngọc Trai & Sao', emoji: '✨' },
  { id: 'flowers', name: 'Hoa Kem Pastel', emoji: '🌸' },
] as const;

/* ================= Feature 7: Love Compatibility Data ================= */
export const COMPATIBILITY_TIERS = [
  { min: 92, title: 'Định Mệnh Ngọt Lịm 💖', nickname: 'Cặp Đôi Kẹo Bông Vĩnh Cửu', dateIdea: 'Cùng nhau ngắm hoàng hôn tím, ăn bánh kem dâu và nghe nhạc hộp nhạc thật êm.' },
  { min: 82, title: 'Tâm Đầu Ý Hợp ✨', nickname: 'Đôi Cánh Bướm Mơ Mộng', dateIdea: 'Đi uống trà sữa trân châu, chụp ảnh sticker và dạo phố đèn lồng buổi tối.' },
  { min: 70, title: 'Duyên Lành Rung Động 🌸', nickname: 'Cặp Đôi Macaron Hồng', dateIdea: 'Cùng làm bánh quy tại nhà, xem một bộ phim hoạt hình ấm áp và ăn bỏng ngô.' },
  { min: 55, title: 'Hấp Dẫn Đáng Yêu 🍓', nickname: 'Đôi Bạn Trò Chuyện Thâu Đêm', dateIdea: 'Ngồi quán trà hoa yên tĩnh kể chuyện vu vơ và chia nhau đĩa bánh ngọt.' },
  { min: 0, title: 'Bất Ngờ Thú Vị 🎀', nickname: 'Mảnh Ghép Trái Dấu Dễ Thương', dateIdea: 'Thử cùng chơi máy gắp thú bông và thách đố nhau lật thẻ bánh ngọt nhé!' },
] as const;

/* ================= Feature 9: Memory Card Pairs ================= */
export const MEMORY_CARD_SYMBOLS = [
  { id: 'cake', emoji: '🎂', label: 'Bánh Kem' },
  { id: 'cupcake', emoji: '🧁', label: 'Cupcake' },
  { id: 'strawberry', emoji: '🍓', label: 'Dâu Tây' },
  { id: 'boba', emoji: '🧋', label: 'Trà Sữa' },
  { id: 'candy', emoji: '🍬', label: 'Kẹo Ngọt' },
  { id: 'bunny', emoji: '🐰', label: 'Thỏ Bông' },
  { id: 'ribbon', emoji: '🎀', label: 'Nơ Hồng' },
  { id: 'star', emoji: '🌟', label: 'Sao Mơ' },
] as const;

/* ================= Feature 10: Decision Wheel Presets ================= */
export const DECISION_WHEEL_PRESETS: Record<
  'food' | 'activity' | 'compliment',
  { label: string; emoji: string; items: string[] }
> = {
  food: {
    label: 'Ăn vặt ngọt gì?',
    emoji: '🍰',
    items: [
      'Trà sữa trân châu 🧋',
      'Bánh mousse dâu 🍓',
      'Kem vani ốc quế 🍦',
      'Bánh su kem phô mai 🥐',
      'Pudding caramel 🍮',
      'Bánh crepe sầu riêng 🥞',
      'Matcha đá xay 🍵',
      'Bánh quy bơ nóng 🍪',
    ],
  },
  activity: {
    label: 'Làm gì cho vui?',
    emoji: '🎀',
    items: [
      'Xem 1 tập phim ấm áp 🎬',
      'Nghe nhạc hộp nhạc 🎵',
      'Vẽ nhân vật mới 🎨',
      'Uống trà hoa nghỉ 10p 🫖',
      'Ngủ trưa 20 phút 💤',
      'Đọc vài trang truyện 📖',
      'Tưới cây & ngắm trời 🌸',
      'Viết 1 điều ước mới 🫙',
    ],
  },
  compliment: {
    label: 'Nhận lời khen ngọt',
    emoji: '💖',
    items: [
      'Hôm nay bạn siêu đáng yêu! 🌸',
      'Nụ cười của bạn tỏa nắng ✨',
      'Gu thẩm mỹ đỉnh nóc kịch trần 👑',
      'Bạn luôn mang lại cảm giác ấm áp 🫂',
      'Trái tim bạn ngọt hơn cả bánh kem 🎂',
      'Bạn làm mọi thứ đều rất có tâm 💎',
      'Vũ trụ chấm bạn 1000/10 điểm 🌟',
      'Xứng đáng được cưng chiều mỗi ngày 🎀',
    ],
  },
};

/* ================= Feature 11: Mood Flower Garden ================= */
export const MOOD_FLOWERS = [
  { id: 'happy', mood: 'Hạnh Phúc', flower: 'Hướng Dương Nhỏ', emoji: '🌻', color: '#fef08a', comfort: 'Thật tuyệt vời! Hãy giữ trọn tia nắng ấm áp này trong tim thật lâu nhé.' },
  { id: 'dreamy', mood: 'Mơ Mộng', flower: 'Oải Hương Tím', emoji: '🪻', color: '#e9d5ff', comfort: 'Những giấc mơ dịu dàng hôm nay chính là hạt mầm cho phép màu ngày mai.' },
  { id: 'peaceful', mood: 'Bình Yên', flower: 'Hoa Cúc Trắng', emoji: '🌼', color: '#f1f5f9', comfort: 'Một ngày êm đềm không sóng gió là món quà quý giá nhất đấy.' },
  { id: 'inlove', mood: 'Ngọt Ngào', flower: 'Hoa Hồng Phấn', emoji: '🌹', color: '#fecdd3', comfort: 'Trái tim đang rung rinh thật dễ thương! Chúc niềm ngọt ngào này cứ lớn dần.' },
  { id: 'tired', mood: 'Hơi Mệt', flower: 'Hoa Anh Đào', emoji: '🌸', color: '#fce7f3', comfort: 'Thương bạn nhiều lắm. Cứ đặt mọi thứ xuống một chút, nghỉ ngơi rồi mới đi tiếp nhé.' },
  { id: 'missing', mood: 'Nhớ Ai Đó', flower: 'Lưu Ly Xanh', emoji: '🩵', color: '#e0f2fe', comfort: 'Nỗi nhớ dịu dàng cũng là một cách yêu thương rất đẹp. Gửi bạn một cái ôm ấm!' },
  { id: 'excited', mood: 'Hào Hứng', flower: 'Tulip Rực Rỡ', emoji: '🌷', color: '#fbcfe8', comfort: 'Năng lượng lấp lánh quá đi! Chắc chắn hôm nay bạn sẽ làm nên điều thật vui.' },
  { id: 'cozy', mood: 'Muốn Được Ôm', flower: 'Hoa Sen Hồng', emoji: '🪷', color: '#f5d0fe', comfort: 'Lại đây nào, Tiệm Bánh Giấc Mơ ôm bạn thật chặt cho tan hết mệt mỏi nhé 🫂' },
] as const;

/* ================= Feature 13: 24 Gachapon Mini Charms ================= */
export interface GachaCharm {
  id: string;
  name: string;
  emoji: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  color: string;
}

export const GACHA_CHARMS: GachaCharm[] = [
  { id: 'ch-1', name: 'Kẹo Mút Dâu', emoji: '🍭', rarity: 'Thường', color: '#fda4af' },
  { id: 'ch-2', name: 'Bánh Donut Hồng', emoji: '🍩', rarity: 'Thường', color: '#fbcfe8' },
  { id: 'ch-3', name: 'Nơ Ruy-băng', emoji: '🎀', rarity: 'Thường', color: '#f9a8d4' },
  { id: 'ch-4', name: 'Cốc Kem Mềm', emoji: '🍦', rarity: 'Thường', color: '#fef3c7' },
  { id: 'ch-5', name: 'Hạt Đậu Thần', emoji: '🫘', rarity: 'Thường', color: '#bbf7d0' },
  { id: 'ch-6', name: 'Bánh Quy Sao', emoji: '🍪', rarity: 'Thường', color: '#fed7aa' },
  { id: 'ch-7', name: 'Đám Mây Nhỏ', emoji: '☁️', rarity: 'Thường', color: '#e0f2fe' },
  { id: 'ch-8', name: 'Hoa Tulip Nhí', emoji: '🌷', rarity: 'Thường', color: '#fecdd3' },
  { id: 'ch-9', name: 'Trà Sữa Mini', emoji: '🧋', rarity: 'Thường', color: '#fde68a' },
  { id: 'ch-10', name: 'Chìa Khóa Tim', emoji: '🗝️', rarity: 'Thường', color: '#fde047' },
  { id: 'ch-11', name: 'Bướm Pha Lê', emoji: '🦋', rarity: 'Hiếm', color: '#c4b5fd' },
  { id: 'ch-12', name: 'Vỏ Sò Ngọc', emoji: '🐚', rarity: 'Hiếm', color: '#a5f3fc' },
  { id: 'ch-13', name: 'Trăng Khuyết Bạc', emoji: '🌙', rarity: 'Hiếm', color: '#ddd6fe' },
  { id: 'ch-14', name: 'Chuông Gió Mơ', emoji: '🎐', rarity: 'Hiếm', color: '#bae6fd' },
  { id: 'ch-15', name: 'Hoa Hồng Sáp', emoji: '🌹', rarity: 'Hiếm', color: '#fda4af' },
  { id: 'ch-16', name: 'Thiên Nga Kem', emoji: '🦢', rarity: 'Hiếm', color: '#f1f5f9' },
  { id: 'ch-17', name: 'Mèo Chiêu Tài', emoji: '🐱', rarity: 'Hiếm', color: '#fef08a' },
  { id: 'ch-18', name: 'Cầu Vồng Pastel', emoji: '🌈', rarity: 'Sử Thi', color: '#f5d0fe' },
  { id: 'ch-19', name: 'Quả Cầu Tuyết', emoji: '🔮', rarity: 'Sử Thi', color: '#d8b4fe' },
  { id: 'ch-20', name: 'Đũa Phép Ánh Sao', emoji: '🪄', rarity: 'Sử Thi', color: '#f0abfc' },
  { id: 'ch-21', name: 'Kỳ Lân Bông Nhí', emoji: '🦄', rarity: 'Sử Thi', color: '#fbcfe8' },
  { id: 'ch-22', name: 'Vương Miện Pha Lê', emoji: '👑', rarity: 'Huyền Thoại', color: '#fde047' },
  { id: 'ch-23', name: 'Trái Tim Thiên Hà', emoji: '💖', rarity: 'Huyền Thoại', color: '#f472b6' },
  { id: 'ch-24', name: 'Con Dấu Giấc Mơ', emoji: '✨', rarity: 'Huyền Thoại', color: '#a855f7' },
];

/* ================= Feature 14: Healing Floral Tea Atelier ================= */
export const TEA_BASES = [
  { id: 'chamomile', name: 'Hoa Cúc Mật Ong', emoji: '🌼', color: '#fde68a', effect: 'Xoa dịu căng thẳng, giúp đầu óc nhẹ bẫng' },
  { id: 'rose', name: 'Hoa Hồng Pháp', emoji: '🌹', color: '#fda4af', effect: 'Làm ấm trái tim, thơm dịu ngọt ngào' },
  { id: 'peach', name: 'Oolong Đào Chín', emoji: '🍑', color: '#fdba74', effect: 'Tươi tỉnh dịu nhẹ, ngọt thanh đầu lưỡi' },
  { id: 'lavender', name: 'Oải Hương Mơ', emoji: '🪻', color: '#d8b4fe', effect: 'Ru êm cảm xúc, cho giấc ngủ sâu bình yên' },
  { id: 'butterfly-pea', name: 'Hoa Đậu Biếc Sữa', emoji: '🫧', color: '#93c5fd', effect: 'Trong trẻo mộng mơ, tiếp thêm cảm hứng sáng tạo' },
] as const;

export const TEA_ADDONS = [
  { id: 'honey', name: 'Mật Ong Rừng', emoji: '🍯' },
  { id: 'red-date', name: 'Táo Đỏ Kỷ Tử', emoji: '🍒' },
  { id: 'oat-milk', name: 'Sữa Yến Mạch Béo', emoji: '🥛' },
  { id: 'petals', name: 'Cánh Hoa Khô', emoji: '🌸' },
  { id: 'cinnamon', name: 'Quế Thanh Ấm', emoji: '🪵' },
  { id: 'sugar-star', name: 'Đường Phèn Sao', emoji: '⭐' },
] as const;

export const TEA_BLESSINGS = [
  'Nhấp một ngụm trà ấm, chúc mọi âu lo hôm nay tan chậm theo làn khói thơm nhé.',
  'Hương hoa này dành riêng cho trái tim dịu dàng của bạn — chúc một ngày thật êm ái!',
  'Uống cạn chén trà mộng mơ này, mọi dự định sắp tới của bạn đều sẽ nở hoa rực rỡ.',
  'Mỗi tách trà là một lời nhắc: bạn xứng đáng được nâng niu và yêu thương thật nhiều.',
  'Chúc đôi tay bạn luôn ấm, đôi mắt luôn lấp lánh và giấc mơ đêm nay thật ngọt ngào.',
];

/* ================= Feature 15: Gummy Candy Factory (Xưởng Kẹo Dẻo) ================= */
export const GUMMY_FLAVORS = [
  { id: 'strawberry', name: 'Dâu Tây Mật', emoji: '🍓', color: '#fb7185', soft: '#ffe4e6', note: 'Ngọt thanh mọng nước' },
  { id: 'peach', name: 'Đào Tiên Sữa', emoji: '🍑', color: '#fb923c', soft: '#ffedd5', note: 'Thơm dịu êm đầu lưỡi' },
  { id: 'grape', name: 'Nho Tím Hoàng Gia', emoji: '🍇', color: '#a855f7', soft: '#f3e8ff', note: 'Đậm đà hương nho chín' },
  { id: 'apple', name: 'Táo Xanh Bạc Hà', emoji: '🍏', color: '#22c55e', soft: '#dcfce7', note: 'Mát lành thanh khiết' },
  { id: 'yuzu', name: 'Chanh Yuzu Vàng', emoji: '🍋', color: '#eab308', soft: '#fef9c3', note: 'Chua nhẹ bừng tỉnh' },
  { id: 'blueberry', name: 'Việt Quất Mây', emoji: '🫐', color: '#3b82f6', soft: '#dbeafe', note: 'Ngọt dịu mát lịm' },
] as const;

export const GUMMY_MOLDS = [
  { id: 'bear', name: 'Gấu Bông', emoji: '🧸' },
  { id: 'heart', name: 'Trái Tim', emoji: '💖' },
  { id: 'star', name: 'Ngôi Sao', emoji: '⭐' },
  { id: 'bunny', name: 'Thỏ Mây', emoji: '🐰' },
  { id: 'sakura', name: 'Hoa Đào', emoji: '🌸' },
  { id: 'cat', name: 'Mèo Con', emoji: '🐱' },
] as const;

export const GUMMY_COATINGS = [
  { id: 'crystal-sugar', name: 'Đường Pha Lê', emoji: '✨', desc: 'Hạt đường mịn lấp lánh ngọt dịu' },
  { id: 'sour-powder', name: 'Bột Chua Ngọt', emoji: '🍋', desc: 'Áo bột chanh tuyết kích thích vị giác' },
  { id: 'rainbow-sprinkles', name: 'Cầu Vồng Giòn', emoji: '🌈', desc: 'Cốm đường bảy sắc vui mắt' },
  { id: 'glossy-clear', name: 'Trong Veo Tự Nhiên', emoji: '💧', desc: 'Bóng mịn như viên thạch pha lê' },
] as const;

export const GUMMY_TEXTURES = [
  { id: 'soft', name: 'Mềm Tan Nhẹ', bounceDesc: 'Mềm mịn tan ngay đầu lưỡi' },
  { id: 'bouncy', name: 'Dẻo Núng Nính', bounceDesc: 'Đàn hồi nảy tưng cực vui tay' },
  { id: 'chewy', name: 'Dai Giòn Sần Sật', bounceDesc: 'Dẻo dai nhai vui miệng suốt buổi' },
] as const;
