export type Owner50CategoryId =
  | 'vault-memories'
  | 'mood-atmosphere'
  | 'companion-pets'
  | 'creative-studio'
  | 'private-utilities';

export type Owner50ToolKind =
  | 'time-capsule'
  | 'wax-pin-safe'
  | 'keepsake-shelf'
  | 'pressed-flowers'
  | 'voice-whisper'
  | 'polaroid-film'
  | 'anniversary-countdown'
  | 'uv-invisible-ink'
  | 'future-self-mailbox'
  | 'quote-pinboard'
  | 'rainy-window'
  | 'winter-fireplace'
  | 'mood-jar-30'
  | 'starry-sky-room'
  | 'cozy-reading-desk'
  | 'mini-koi-pond'
  | 'aroma-diffuser'
  | 'sweet-pomodoro'
  | 'sound-mixer'
  | 'goodnight-pillow'
  | 'companion-greeting'
  | 'companion-gift'
  | 'midnight-qa-cards'
  | 'gatekeeper-pet'
  | 'character-soul-notes'
  | 'birthday-tea-party'
  | 'writing-applause'
  | 'dream-log'
  | 'weekly-date-plan'
  | 'whisper-voucher'
  | 'washi-ribbon-studio'
  | 'ink-stamps'
  | 'corkboard-notes'
  | 'handwriting-fonts'
  | 'magic-cover-frames'
  | 'mood-cake-mini'
  | 'scrapbook-collage'
  | 'fairy-string-lights'
  | 'avatar-stickers'
  | 'export-postcard'
  | 'bucket-list'
  | 'writing-wheel'
  | 'character-puzzle'
  | 'habit-tracker'
  | 'gratitude-jar'
  | 'secret-drawer'
  | 'holiday-countdown'
  | 'self-promises'
  | 'healing-sounds'
  | 'owner-wrapped';

export interface Owner50FeatureItem {
  num: number;
  id: Owner50ToolKind;
  category: Owner50CategoryId;
  emoji: string;
  title: string;
  shortDesc: string;
  interactiveHint: string;
  rewardDream: number;
  rewardExp: number;
}

export const OWNER_50_CATEGORIES: Array<{
  id: Owner50CategoryId;
  label: string;
  emoji: string;
  range: string;
}> = [
  { id: 'vault-memories', label: 'Bảo Mật & Kỷ Vật', emoji: '🔐', range: '1–10' },
  { id: 'mood-atmosphere', label: 'Tâm Trạng & Không Gian', emoji: '🌧️', range: '11–20' },
  { id: 'companion-pets', label: 'Nhân Vật & Linh Thú', emoji: '🧸', range: '21–30' },
  { id: 'creative-studio', label: 'Studio Trang Trí', emoji: '🎀', range: '31–40' },
  { id: 'private-utilities', label: 'Tiện Ích & Thử Thách', emoji: '✨', range: '41–50' },
];

export const OWNER_50_FEATURES: Owner50FeatureItem[] = [
  // A. Bảo Mật, Hộp Thời Gian & Lưu Trữ Kỷ Niệm (1–10)
  {
    num: 1,
    id: 'time-capsule',
    category: 'vault-memories',
    emoji: '⏳',
    title: 'Hộp Thời Gian Khóa Ngày',
    shortDesc: 'Niêm phong thư & lời nhắn hẹn ngày mở trong tương lai.',
    interactiveHint: 'Tạo hộp thời gian, đặt ngày mở khóa & xem danh sách hộp đang chờ.',
    rewardDream: 120,
    rewardExp: 45,
  },
  {
    num: 2,
    id: 'wax-pin-safe',
    category: 'vault-memories',
    emoji: '🔏',
    title: 'Két Sắt Dấu Sáp Sinh Nhật',
    shortDesc: 'Đặt mã PIN 4 số riêng tư để khóa các ghi chú tối mật.',
    interactiveHint: 'Thiết lập mã PIN 4 số & mở khóa két dấu sáp bảo mật.',
    rewardDream: 110,
    rewardExp: 40,
  },
  {
    num: 3,
    id: 'keepsake-shelf',
    category: 'vault-memories',
    emoji: '🏺',
    title: 'Kệ Trưng Bày Kỷ Vật Chủ Tiệm',
    shortDesc: 'Lưu giữ tách trà, lá thư đầu tiên, vé xem phim kèm ghi chú.',
    interactiveHint: 'Thêm kỷ vật mới lên kệ và ngắm bộ sưu tập cảm xúc.',
    rewardDream: 100,
    rewardExp: 35,
  },
  {
    num: 4,
    id: 'pressed-flowers',
    category: 'vault-memories',
    emoji: '🌸',
    title: 'Sổ Tay Ép Hoa & Lá Kỷ Niệm',
    shortDesc: 'Chọn loài hoa đại diện cho tâm trạng hôm nay để ép vào trang sổ.',
    interactiveHint: 'Chọn hoa anh đào, oải hương, hồng nhung hoặc cúc dại để ép lưu.',
    rewardDream: 95,
    rewardExp: 35,
  },
  {
    num: 5,
    id: 'voice-whisper',
    category: 'vault-memories',
    emoji: '🎙️',
    title: 'Băng Ghi Âm Lời Thì Thầm',
    shortDesc: 'Lưu lại những câu nói ngắn ấm áp hoặc bản thu giọng nói gắn kỷ niệm.',
    interactiveHint: 'Tạo thẻ ghi âm lời thì thầm và bấm phát giai điệu chuông kèm lời nhắn.',
    rewardDream: 105,
    rewardExp: 40,
  },
  {
    num: 6,
    id: 'polaroid-film',
    category: 'vault-memories',
    emoji: '📸',
    title: 'Cuộn Film Ảnh Polaroid Ký Ức',
    shortDesc: 'Trình bày ảnh & kỷ niệm theo khung Polaroid kéo ngang có chữ viết tay.',
    interactiveHint: 'Tạo tấm ảnh Polaroid kỷ niệm từ nhân vật hoặc khoảnh khắc của anh.',
    rewardDream: 100,
    rewardExp: 38,
  },
  {
    num: 7,
    id: 'anniversary-countdown',
    category: 'vault-memories',
    emoji: '📅',
    title: 'Lịch Kỷ Niệm Đếm Ngày Đặc Biệt',
    shortDesc: 'Đánh dấu ngày đặc biệt, đếm ngược từng ngày và thả pháo hoa chúc mừng.',
    interactiveHint: 'Thêm cột mốc kỷ niệm & xem số ngày đếm ngược tự động.',
    rewardDream: 115,
    rewardExp: 42,
  },
  {
    num: 8,
    id: 'uv-invisible-ink',
    category: 'vault-memories',
    emoji: '🪄',
    title: 'Trang Giấy Mực Tàng Hình',
    shortDesc: 'Viết bí mật ẩn danh, chỉ hiện sáng lấp lánh khi bật đèn soi phép thuật.',
    interactiveHint: 'Viết lời bí mật & bật/tắt đèn soi UV hồng tím để đọc dòng chữ ẩn.',
    rewardDream: 110,
    rewardExp: 40,
  },
  {
    num: 9,
    id: 'future-self-mailbox',
    category: 'vault-memories',
    emoji: '📮',
    title: 'Thùng Thư Gửi Phiên Bản Tương Lai',
    shortDesc: 'Viết thư tự động viên gửi bản thân của 30 ngày sau đọc lại.',
    interactiveHint: 'Gửi bức thư vào hòm thư tương lai hoặc rút lại 1 lá thư cũ để đọc.',
    rewardDream: 120,
    rewardExp: 45,
  },
  {
    num: 10,
    id: 'quote-pinboard',
    category: 'vault-memories',
    emoji: '💬',
    title: 'Bảng Ghim Câu Thoại Đáng Nhớ',
    shortDesc: 'Lưu giữ những câu thoại rung động nhất để làm lời chào mỗi lần ghé.',
    interactiveHint: 'Ghim thêm câu thoại tâm đắc và xáo trộn ngẫu nhiên.',
    rewardDream: 95,
    rewardExp: 35,
  },

  // B. Không Gian Thư Giãn, Tâm Trạng & Thời Tiết Nội Tâm (11–20)
  {
    num: 11,
    id: 'rainy-window',
    category: 'mood-atmosphere',
    emoji: '🌧️',
    title: 'Phòng Ngắm Mưa Ngoài Cửa Sổ',
    shortDesc: 'Khung cửa sổ có hạt mưa trượt nhẹ kèm âm thanh thư giãn dịu êm.',
    interactiveHint: 'Bật chế độ ngắm mưa bên cửa sổ kính & điều chỉnh cường độ hạt mưa.',
    rewardDream: 100,
    rewardExp: 36,
  },
  {
    num: 12,
    id: 'winter-fireplace',
    category: 'mood-atmosphere',
    emoji: '🔥',
    title: 'Lò Sưởi Mùa Đông Tí Tách',
    shortDesc: 'Ánh lửa ấm áp dịu mắt giúp sưởi ấm những đêm thức khuya viết lách.',
    interactiveHint: 'Điều chỉnh độ ấm ngọn lửa và tận hưởng ánh sáng hổ phách.',
    rewardDream: 100,
    rewardExp: 36,
  },
  {
    num: 13,
    id: 'mood-jar-30',
    category: 'mood-atmosphere',
    emoji: '🫙',
    title: 'Lọ Kẹo Tâm Trạng 30 Ngày',
    shortDesc: 'Mỗi ngày thả 1 viên kẹo màu cảm xúc vào lọ thủy tinh cầu vồng.',
    interactiveHint: 'Chọn màu cảm xúc hôm nay để thả viên kẹo mới vào lọ.',
    rewardDream: 110,
    rewardExp: 42,
  },
  {
    num: 14,
    id: 'starry-sky-room',
    category: 'mood-atmosphere',
    emoji: '🌠',
    title: 'Bầu Trời Đêm Ngàn Sao Riêng',
    shortDesc: 'Bầu trời đổi sắc theo khung giờ; chạm lên trời để thả sao băng ước nguyện.',
    interactiveHint: 'Chạm vào bầu trời sao để bắn sao băng và ghi nhận 1 điều ước.',
    rewardDream: 115,
    rewardExp: 44,
  },
  {
    num: 15,
    id: 'cozy-reading-desk',
    category: 'mood-atmosphere',
    emoji: '🛋️',
    title: 'Góc Đọc Sách Yên Tĩnh',
    shortDesc: 'Không gian tối giản chống mỏi mắt với đèn bàn vàng và tách trà nóng.',
    interactiveHint: 'Bật góc đọc sách/viết nhanh cùng tách cacao ấm bốc khói.',
    rewardDream: 95,
    rewardExp: 35,
  },
  {
    num: 16,
    id: 'mini-koi-pond',
    category: 'mood-atmosphere',
    emoji: '🐟',
    title: 'Hồ Cá Koi Mini Của Chủ Tiệm',
    shortDesc: 'Chạm vào mặt hồ trong suốt để tạo gợn sóng và gọi đàn cá Koi bơi lại.',
    interactiveHint: 'Thả thính & chạm mặt hồ để ngắm đàn cá Koi pastel bơi lội.',
    rewardDream: 105,
    rewardExp: 38,
  },
  {
    num: 17,
    id: 'aroma-diffuser',
    category: 'mood-atmosphere',
    emoji: '🫧',
    title: 'Máy Khuếch Tán Hương Thơm Ảo',
    shortDesc: 'Chọn mùi hương Vani ấm, Oải hương, Trà đào hay Bánh mới ra lò.',
    interactiveHint: 'Chọn tinh dầu yêu thích để tỏa làn sương thơm pastel.',
    rewardDream: 95,
    rewardExp: 35,
  },
  {
    num: 18,
    id: 'sweet-pomodoro',
    category: 'mood-atmosphere',
    emoji: '⏲️',
    title: 'Đồng Hồ Cát Tập Trung Pomodoro',
    shortDesc: 'Đếm giờ tập trung 25 phút hoặc 5 phút nghỉ ngơi kèm chuông ngân.',
    interactiveHint: 'Bấm bắt đầu phiên tập trung và nhận thưởng khi hoàn thành.',
    rewardDream: 120,
    rewardExp: 48,
  },
  {
    num: 19,
    id: 'sound-mixer',
    category: 'mood-atmosphere',
    emoji: '🎶',
    title: 'Bộ Trộn Âm Thanh Mưa & Hộp Nhạc',
    shortDesc: 'Phối hợp tiếng chuông gió, tiếng piano dịu nhẹ và tiếng lật trang.',
    interactiveHint: 'Phát tổ hợp âm thanh thư giãn bằng bộ tổng hợp âm thanh dịu tai.',
    rewardDream: 100,
    rewardExp: 38,
  },
  {
    num: 20,
    id: 'goodnight-pillow',
    category: 'mood-atmosphere',
    emoji: '🌙',
    title: 'Gối Ôm Kẹo Bông Chúc Ngủ Ngon',
    shortDesc: 'Bấm chế độ ngủ ngon để làm dịu ánh sáng và đếm cừu mây hồng.',
    interactiveHint: 'Đếm cừu bông bay qua trăng khuyết & nhận lời chúc ngủ ngon.',
    rewardDream: 100,
    rewardExp: 36,
  },

  // C. Tương Tác Nhân Vật & Linh Thú Đồng Hành Riêng (21–30)
  {
    num: 21,
    id: 'companion-greeting',
    category: 'companion-pets',
    emoji: '💐',
    title: 'Bạn Đồng Hành Góc Riêng',
    shortDesc: 'Chọn 1 nhân vật yêu thích chào đón anh theo giờ sáng – trưa – tối – khuya.',
    interactiveHint: 'Chọn nhân vật đồng hành và nghe lời chào riêng theo khung giờ.',
    rewardDream: 110,
    rewardExp: 42,
  },
  {
    num: 22,
    id: 'companion-gift',
    category: 'companion-pets',
    emoji: '🎁',
    title: 'Hộp Quà Bất Ngờ Từ Nhân Vật',
    shortDesc: 'Mở hộp quà nhỏ do bạn đồng hành lén đặt trên bàn viết mỗi lần ghé.',
    interactiveHint: 'Mở hộp quà ngọt từ bạn đồng hành để nhận bánh & lời nhắn.',
    rewardDream: 130,
    rewardExp: 48,
  },
  {
    num: 23,
    id: 'midnight-qa-cards',
    category: 'companion-pets',
    emoji: '🃏',
    title: 'Bộ Bài Tâm Sự Đêm Khuya',
    shortDesc: 'Rút lá bài hỏi đáp sâu sắc hoặc ngọt ngào để trò chuyện cùng nhân vật.',
    interactiveHint: 'Rút 1 lá bài câu hỏi & viết câu trả lời lưu ngay tại chỗ.',
    rewardDream: 110,
    rewardExp: 40,
  },
  {
    num: 24,
    id: 'gatekeeper-pet',
    category: 'companion-pets',
    emoji: '🐾',
    title: 'Linh Thú Gác Cửa Góc Riêng',
    shortDesc: 'Bé linh thú đi tuần, ngủ gật hoặc dụi đầu làm nũng khi anh chạm vào.',
    interactiveHint: 'Xoa đầu, cho ăn bánh quy và xem phản ứng đáng yêu của bé.',
    rewardDream: 105,
    rewardExp: 38,
  },
  {
    num: 25,
    id: 'character-soul-notes',
    category: 'companion-pets',
    emoji: '📜',
    title: 'Sổ Tay Nuôi Tâm Hồn Nhân Vật',
    shortDesc: 'Ghi chép riêng bí mật cốt truyện, sở thích & ký ức của từng nhân vật.',
    interactiveHint: 'Chọn nhân vật và ghi lại ghi chú phát triển tính cách riêng.',
    rewardDream: 105,
    rewardExp: 40,
  },
  {
    num: 26,
    id: 'birthday-tea-party',
    category: 'companion-pets',
    emoji: '🎂',
    title: 'Tiệc Trà Sinh Nhật Bất Ngờ',
    shortDesc: 'Thổi nến bánh kem pastel và nhận thiệp chúc mừng từ cả tiệm bánh.',
    interactiveHint: 'Thắp nến, ước một điều và thổi nến tung pháo giấy chúc mừng!',
    rewardDream: 140,
    rewardExp: 52,
  },
  {
    num: 27,
    id: 'writing-applause',
    category: 'companion-pets',
    emoji: '👏',
    title: 'Máy Chấm Điểm Cảm Hứng Sáng Tác',
    shortDesc: 'Nhập vài dòng cảm xúc để linh thú vỗ tay khen ngợi và đóng tem vàng.',
    interactiveHint: 'Thử viết 1 đoạn ngắn để nhận đánh giá ngọt ngào + tem sao.',
    rewardDream: 110,
    rewardExp: 42,
  },
  {
    num: 28,
    id: 'dream-log',
    category: 'companion-pets',
    emoji: '☁️',
    title: 'Nhật Ký Mộng Mơ (Dream Log)',
    shortDesc: 'Ghi lại giấc mơ đêm qua & giải mã biểu tượng theo phong cách cổ tích.',
    interactiveHint: 'Chọn biểu tượng thấy trong mơ để xem điềm lành ngọt ngào.',
    rewardDream: 105,
    rewardExp: 40,
  },
  {
    num: 29,
    id: 'weekly-date-plan',
    category: 'companion-pets',
    emoji: '🗓️',
    title: 'Lịch Trình Hẹn Hò Tuần Với Nhân Vật',
    shortDesc: 'Lên kế hoạch hẹn hò 7 ngày (dạo vườn hồng, uống trà sữa, ngắm sao...).',
    interactiveHint: 'Tùy chỉnh & tick hoàn thành buổi hẹn từng ngày trong tuần.',
    rewardDream: 115,
    rewardExp: 44,
  },
  {
    num: 30,
    id: 'whisper-voucher',
    category: 'companion-pets',
    emoji: '🎟️',
    title: 'Thẻ Đổi Lời Thì Thầm Ngọt Ngào',
    shortDesc: 'Rút phiếu lời động viên, dỗ dành hoặc khen ngợi độc quyền.',
    interactiveHint: 'Bốc 1 tấm thẻ thì thầm ấm áp dành riêng cho Chủ Tiệm.',
    rewardDream: 100,
    rewardExp: 36,
  },

  // D. Studio Sáng Tạo, Trang Trí & Tự Do Thiết Kế (31–40)
  {
    num: 31,
    id: 'washi-ribbon-studio',
    category: 'creative-studio',
    emoji: '🎗️',
    title: 'Xưởng Dây Ruy-Băng & Washi Tape',
    shortDesc: 'Chọn họa tiết băng keo pastel (caro, tim hồng, sao vàng) viền khung.',
    interactiveHint: 'Chạm chọn mẫu Washi Tape áp dụng ngay lên khung xem trước.',
    rewardDream: 95,
    rewardExp: 35,
  },
  {
    num: 32,
    id: 'ink-stamps',
    category: 'creative-studio',
    emoji: '🐾',
    title: 'Tủ Con Dấu Mực Đóng Trang Sổ',
    shortDesc: 'Đóng bộ con dấu chân mèo, nơ hồng, vương miện, dâu tây lên trang nháp.',
    interactiveHint: 'Bấm chọn con dấu & dập dấu mực lên tấm thiệp trang trí.',
    rewardDream: 100,
    rewardExp: 38,
  },
  {
    num: 33,
    id: 'corkboard-notes',
    category: 'creative-studio',
    emoji: '📌',
    title: 'Bảng Ghim Ghi Chú Tự Do',
    shortDesc: 'Ghim các tờ giấy nhớ pastel nhiều màu kèm biểu tượng cài xinh xắn.',
    interactiveHint: 'Tạo giấy nhớ màu hồng/vàng/mint/tím ghim lên bảng cá nhân.',
    rewardDream: 105,
    rewardExp: 40,
  },
  {
    num: 34,
    id: 'handwriting-fonts',
    category: 'creative-studio',
    emoji: '✒️',
    title: 'Máy Chế Tác Phông Chữ Viết Tay',
    shortDesc: 'Xem thử tiêu đề nhật ký bằng nét chữ thư pháp, mực ánh kim & cầu vồng.',
    interactiveHint: 'Gõ câu tiêu đề và đổi màu mực ánh kim / pastel bay bổng.',
    rewardDream: 95,
    rewardExp: 35,
  },
  {
    num: 35,
    id: 'magic-cover-frames',
    category: 'creative-studio',
    emoji: '🖼️',
    title: 'Khung Viền Bìa Sổ Phép Thuật',
    shortDesc: 'Trang trí khung viền ren phát sáng, sao rơi hoặc cánh hoa đào quanh trang.',
    interactiveHint: 'Chạm thử các kiểu khung viền bìa sổ phát sáng lấp lánh.',
    rewardDream: 95,
    rewardExp: 35,
  },
  {
    num: 36,
    id: 'mood-cake-mini',
    category: 'creative-studio',
    emoji: '🧁',
    title: 'Bàn Làm Bánh Mini Độc Quyền',
    shortDesc: 'Tự chọn cốt bánh, lớp kem phủ và topping trái cây cho chiếc bánh hôm nay.',
    interactiveHint: 'Phối cốt bánh + kem + topping để nướng ra chiếc bánh tâm trạng.',
    rewardDream: 125,
    rewardExp: 46,
  },
  {
    num: 37,
    id: 'scrapbook-collage',
    category: 'creative-studio',
    emoji: '✂️',
    title: 'Góc Cắt Dán Collage (Scrapbook)',
    shortDesc: 'Xếp chồng ảnh nhân vật, chữ trích dẫn & sticker theo bố cục tạp chí.',
    interactiveHint: 'Chọn bố cục tạp chí kawaii và phối ảnh nhân vật ngay.',
    rewardDream: 110,
    rewardExp: 42,
  },
  {
    num: 38,
    id: 'fairy-string-lights',
    category: 'creative-studio',
    emoji: '💡',
    title: 'Bộ Sưu Tập Đèn Dây Trang Trí',
    shortDesc: 'Bật tắt dãy đèn sao, đèn trái tim hay đèn lồng ấm vắt ngang góc riêng.',
    interactiveHint: 'Chọn kiểu đèn dây để bật ánh sáng lung linh trang trí phòng.',
    rewardDream: 95,
    rewardExp: 35,
  },
  {
    num: 39,
    id: 'avatar-stickers',
    category: 'creative-studio',
    emoji: '🪪',
    title: 'Tạo Sticker Từ Avatar Nhân Vật',
    shortDesc: 'Biến avatar nhân vật có sẵn thành sticker viền trắng dễ thương.',
    interactiveHint: 'Chọn nhân vật & khung cắt (Tròn, Trái Tim, Ngôi Sao) tạo sticker.',
    rewardDream: 105,
    rewardExp: 38,
  },
  {
    num: 40,
    id: 'export-postcard',
    category: 'creative-studio',
    emoji: '🖼️',
    title: 'Xuất Trang Nhật Ký Thành Bưu Thiếp',
    shortDesc: 'Tạo và tải về bưu thiếp kỷ niệm dạng ảnh PNG sắc nét.',
    interactiveHint: 'Nhập lời nhắn & bấm Tải Bưu Thiếp PNG lưu về máy ngay.',
    rewardDream: 120,
    rewardExp: 45,
  },

  // E. Tiện Ích Riêng Tư, Thử Thách Cá Nhân & Mini-Games (41–50)
  {
    num: 41,
    id: 'bucket-list',
    category: 'private-utilities',
    emoji: '✅',
    title: 'Danh Sách 100 Điều Muốn Làm',
    shortDesc: 'Checklist mục tiêu cá nhân kèm thanh tiến độ & pháo hoa khi hoàn thành.',
    interactiveHint: 'Thêm mục tiêu mới và tick hoàn thành để bắn pháo chúc mừng.',
    rewardDream: 115,
    rewardExp: 44,
  },
  {
    num: 42,
    id: 'writing-wheel',
    category: 'private-utilities',
    emoji: '🎡',
    title: 'Vòng Quay Gợi Ý Ý Tưởng Viết Lách',
    shortDesc: 'Quay nhận ngay 1 tình huống nhập vai hoặc chủ đề viết cực cuốn.',
    interactiveHint: 'Quay vòng quay ý tưởng và dùng ngay cho trang nhật ký mới.',
    rewardDream: 105,
    rewardExp: 40,
  },
  {
    num: 43,
    id: 'character-puzzle',
    category: 'private-utilities',
    emoji: '🧩',
    title: 'Trò Chơi Ghép Hình Nhân Vật Mini',
    shortDesc: 'Sắp xếp lại 4–6 mảnh ghép ký ức nhân vật để rèn trí nhớ thư giãn.',
    interactiveHint: 'Hoán đổi các mảnh để xếp đúng thứ tự hoàn chỉnh nhận quà.',
    rewardDream: 130,
    rewardExp: 50,
  },
  {
    num: 44,
    id: 'habit-tracker',
    category: 'private-utilities',
    emoji: '🌱',
    title: 'Chuỗi Thói Quen Tích Cực Pastel',
    shortDesc: 'Tick uống nước, ngủ sớm, đọc sách để nuôi cây hoa nở rộ từng ngày.',
    interactiveHint: 'Tick thói quen hôm nay để cây hoa nhỏ nở thêm bông mới.',
    rewardDream: 110,
    rewardExp: 42,
  },
  {
    num: 45,
    id: 'gratitude-jar',
    category: 'private-utilities',
    emoji: '🍓',
    title: 'Bình Đựng 1000 Niềm Vui Nhỏ',
    shortDesc: 'Thả 1 mẩu chuyện vui mỗi ngày vào bình thủy tinh để đọc lại khi cần.',
    interactiveHint: 'Gửi thêm 1 niềm vui nhỏ vào bình hoặc rút ngẫu nhiên 1 tờ giấy.',
    rewardDream: 105,
    rewardExp: 40,
  },
  {
    num: 46,
    id: 'secret-drawer',
    category: 'private-utilities',
    emoji: '🗝️',
    title: 'Ngăn Kéo Bí Mật Ẩn Danh',
    shortDesc: 'Lối vào mật mã dẫn tới ngăn kéo phụ giấu riêng những bí mật thầm kín.',
    interactiveHint: 'Nhập mật mã gợi ý ("1012" hoặc tự đặt) để kéo mở ngăn bí mật.',
    rewardDream: 120,
    rewardExp: 45,
  },
  {
    num: 47,
    id: 'holiday-countdown',
    category: 'private-utilities',
    emoji: '🎆',
    title: 'Đồng Hồ Đếm Ngược Mùa Lễ Hội',
    shortDesc: 'Đếm ngược tự động đến Giáng Sinh, Giao Thừa, Valentine & Halloween.',
    interactiveHint: 'Xem chi tiết số ngày còn lại tới các mùa lễ hội sắp tới.',
    rewardDream: 95,
    rewardExp: 35,
  },
  {
    num: 48,
    id: 'self-promises',
    category: 'private-utilities',
    emoji: '🤝',
    title: 'Thẻ Lời Hứa Với Bản Thân',
    shortDesc: 'Tạo thẻ cam kết nhỏ với bản thân và ấn dấu vân tay trái tim xác nhận.',
    interactiveHint: 'Viết lời hứa & ấn giữ dấu tim hồng để đóng dấu cam kết.',
    rewardDream: 110,
    rewardExp: 40,
  },
  {
    num: 49,
    id: 'healing-sounds',
    category: 'private-utilities',
    emoji: '🌊',
    title: 'Thư Viện Âm Thanh Tự Nhiên Chữa Lành',
    shortDesc: 'Sóng biển đêm, gió đồng cỏ, tiếng tàu hỏa xa & chuông chùa tĩnh lặng.',
    interactiveHint: 'Chọn cảnh âm thanh thiên nhiên dịu nhẹ để thư giãn tức thì.',
    rewardDream: 100,
    rewardExp: 36,
  },
  {
    num: 50,
    id: 'owner-wrapped',
    category: 'private-utilities',
    emoji: '📊',
    title: 'Tổng Kết Năm Riêng Tư (Owner Wrapped)',
    shortDesc: 'Nhìn lại tổng số nhật ký, kỷ vật, tâm trạng nổi bật & bạn đồng hành.',
    interactiveHint: 'Xem bảng thống kê thành tích ngọt ngào của Chủ Tiệm.',
    rewardDream: 150,
    rewardExp: 55,
  },
];

export const PRESSED_FLOWER_TYPES = [
  { id: 'sakura', name: 'Hoa Anh Đào Phấn', emoji: '🌸', meaning: 'Khởi đầu nhẹ nhàng & bình yên' },
  { id: 'lavender', name: 'Oải Hương Tím', emoji: '🪻', meaning: 'Giấc ngủ êm & sự thủy chung' },
  { id: 'rose', name: 'Hồng Nhung Đỏ', emoji: '🌹', meaning: 'Nồng ấm & trân trọng từng khoảnh khắc' },
  { id: 'daisy', name: 'Cúc Họa Mi Trắng', emoji: '🌼', meaning: 'Trong trẻo, thuần khiết & hy vọng' },
  { id: 'tulip', name: 'Tulip Kem Vàng', emoji: '🌷', meaning: 'Nắng ấm dịu dàng sau cơn mưa' },
];

export const MOOD_CANDY_OPTIONS = [
  { id: 'happy', label: 'Rạng Rỡ', emoji: '🍓', colorHex: '#fb7185' },
  { id: 'peaceful', label: 'Bình Yên', emoji: '🩵', colorHex: '#38bdf8' },
  { id: 'dreamy', label: 'Mơ Mộng', emoji: '🪻', colorHex: '#c084fc' },
  { id: 'cozy', label: 'Ấm Áp', emoji: '🍯', colorHex: '#fbbf24' },
  { id: 'shy', label: 'Bẽn Lẽn', emoji: '🍑', colorHex: '#f472b6' },
  { id: 'tired', label: 'Hơi Mệt', emoji: '🌧️', colorHex: '#94a3b8' },
];

export const AROMA_SCENTS = [
  { id: 'vanilla', name: 'Vani & Sữa Nóng', emoji: '🥛', color: 'from-amber-100 to-orange-100', note: 'Hương ngọt béo dịu nhẹ ôm ấp tâm trí.' },
  { id: 'lavender', name: 'Oải Hương Đêm Sao', emoji: '🪻', color: 'from-purple-100 to-indigo-100', note: 'Thả lỏng vai, xua tan căng thẳng cuối ngày.' },
  { id: 'peach-tea', name: 'Trà Đào Mật Ong', emoji: '🍑', color: 'from-rose-100 to-amber-100', note: 'Tươi mát, ngọt thanh đầy cảm hứng sáng tạo.' },
  { id: 'fresh-bread', name: 'Bánh Bơ Mới Ra Lò', emoji: '🥐', color: 'from-yellow-100 to-amber-100', note: 'Ấm áp như buổi sáng sớm trong căn bếp nhỏ.' },
];

export const MIDNIGHT_QA_CARDS = [
  'Nếu hôm nay có thể gói gọn thành một hương vị bánh ngọt, đó sẽ là vị gì?',
  'Điều nhỏ xíu nào khiến anh mỉm cười nhiều nhất trong tuần vừa rồi?',
  'Nếu nhân vật anh thương bước ra ngoài đời 1 tiếng, anh muốn dẫn họ đi đâu đầu tiên?',
  'Kỷ niệm êm đềm nhất vào một buổi tối mưa mà anh từng nhớ mãi là gì?',
  'Một lời khen dịu dàng nhất mà anh muốn tự gửi tới chính bản thân mình lúc này?',
  'Nếu có một cánh cửa dẫn đến thế giới trong mơ, anh muốn mở nó vào lúc mấy giờ?',
];

export const DREAM_SYMBOLS_LIST = [
  { id: 'moon', emoji: '🌙', name: 'Trăng Khuyết Bạc', omen: 'Điềm lành: Một người thân thiết đang nhớ đến anh thật dịu dàng.' },
  { id: 'train', emoji: '🚂', name: 'Chuyến Tàu Trên Mây', omen: 'Cơ hội mới hoặc ý tưởng sáng tạo lớn sắp ghé trạm!' },
  { id: 'cat', emoji: '🐈', name: 'Mèo Trắng Đeo Chuông', omen: 'Bình an vây quanh, mọi vướng bận hôm nay sẽ tự động tháo gỡ.' },
  { id: 'cake', emoji: '🍰', name: 'Bánh Kem Dâu Tươi', omen: 'Tin vui ngọt ngào về tình cảm hoặc thành quả nhỏ sắp nở hoa.' },
  { id: 'ocean', emoji: '🌊', name: 'Biển Đêm Phát Sáng', omen: 'Tâm hồn anh đang dần được chữa lành và tìm lại sự tĩnh tại.' },
];

export const WHISPER_VOUCHERS_POOL = [
  '“Dù hôm nay có hơi mệt một chút, anh vẫn làm rất tốt rồi. Nghỉ ngơi uống miếng trà ấm nhé ♡”',
  '“Trong cả Tiệm Bánh Giấc Mơ rộng lớn, góc nhỏ có anh ngồi lúc nào cũng sáng nhất.”',
  '“Đừng áp lực quá nha Chủ Tiệm ơi, mọi điều dễ thương đang xếp hàng chờ đến lượt ôm anh đấy!”',
  '“Hôm nay anh xứng đáng nhận 100 điểm dịu dàng và một chiếc bánh kem dâu siêu to!”',
  '“Nếu thế giới ngoài kia ồn ào quá, cứ đóng cửa vào đây nghe tiếng mưa cùng em và các nhân vật nha.”',
];

export const WRITING_WHEEL_PROMPTS = [
  'Viết một bức thư ngắn bắt đầu bằng: "Lúc 00:00 đêm nay, ngoài cửa sổ bất ngờ..."',
  'Kể lại một buổi chiều mưa hai nhân vật trú chung dưới mái hiên tiệm bánh.',
  'Ghi lại 3 điều nhỏ bé khiến anh cảm thấy biết ơn nhất ngay khoảnh khắc này.',
  'Mô tả một món bánh tưởng tượng mang hương vị của ký ức đẹp nhất.',
  'Tưởng tượng nhân vật anh thương lén pha cho anh một ly cacao nóng vì thấy anh thức khuya.',
  'Viết một đoạn đối thoại ngắn dưới ánh đèn dây vàng ở ban công tiệm bánh.',
];
