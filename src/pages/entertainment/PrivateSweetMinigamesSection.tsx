import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Gift,
  Heart,
  MapPin,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trophy,
  Wand2,
} from 'lucide-react';
import { triggerSweetHarvestEffect } from '../../utils/confetti';
import { bakeryAudio } from '../../utils/helpers';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../../utils/appSync';

export type PrivateCornerZoneId =
  | 'nhat-ky-chu-tiem'
  | 'de-quoc-keo-cau-vong'
  | 'rung-nam-pha-le';

export type SweetMinigameType = 'baking' | 'matching' | 'rhythm' | 'craft';

export interface PrivateSweetMinigameItem {
  id: string;
  order: number;
  title: string;
  emoji: string;
  category: string;
  gameType: SweetMinigameType;
  desc: string;
  stepLabels: [string, string, string];
  sweetQuote: string;
  rewardDream: number;
  rewardCandy: number;
  rewardStar: number;
  rewardExp: number;
}

export interface RainbowEmpireMiniMap {
  id: string;
  order: number;
  name: string;
  emoji: string;
  regionTag: string;
  weatherLabel: string;
  tagline: string;
  lore: string;
  landmarks: [string, string, string];
  signatureTreat: string;
  signatureTreatEmoji: string;
  accentGradient: string;
  borderClass: string;
  linkedMinigameOrders: number[];
}

const DIARY_50_RAW: Array<{
  title: string;
  emoji: string;
  category: string;
  gameType: SweetMinigameType;
  desc: string;
  stepLabels: [string, string, string];
  sweetQuote: string;
}> = [
  {
    title: 'Đóng Dấu Sáp Trái Tim Lên Bì Thư',
    emoji: '💌',
    category: 'Thư Tín & Dấu Sáp',
    gameType: 'craft',
    desc: 'Nấu chảy viên sáp hồng dâu và ấn khuôn vương miện trái tim khép kín bức thư mật gửi người thương.',
    stepLabels: ['Đun sáp dâu', 'Rót lên phong bì', 'Ấn con dấu vàng'],
    sweetQuote: 'Mỗi vết sáp hồng đều giữ chặt một lời hứa không phai.',
  },
  {
    title: 'Gấp Ngôi Sao Giấy Lưu Lời Thì Thầm',
    emoji: '⭐',
    category: 'Kỷ Niệm Ngọt Ngào',
    gameType: 'craft',
    desc: 'Viết câu nói dịu dàng nhất lên dải giấy lụa rồi gấp thành ngôi sao phồng xinh xắn thả vào hũ pha lê.',
    stepLabels: ['Viết lời nhắn', 'Cuộn dải giấy', 'Bóp cánh sao phồng'],
    sweetQuote: 'Hũ sao đầy thêm một viên là tim lại ấm thêm một chút.',
  },
  {
    title: 'Pha Mực Hương Dâu Viết Lưu Bút Đêm',
    emoji: '🖋️',
    category: 'Sổ Tay Phép Thuật',
    gameType: 'baking',
    desc: 'Chưng cất giọt sương hoa hồng cùng tinh chất dâu tây và bụi kim tuyến cho ngòi bút máy lấp lánh.',
    stepLabels: ['Nhỏ tinh chất dâu', 'Pha bụi ánh sao', 'Thử nét bút lụa'],
    sweetQuote: 'Nét chữ thơm hương dâu làm trang sổ tay bừng sáng trong đêm.',
  },
  {
    title: 'Dán Sticker Kỷ Niệm Lên Trang Bìa Nhung',
    emoji: '🎀',
    category: 'Sổ Tay Phép Thuật',
    gameType: 'matching',
    desc: 'Chọn bộ sticker nơ lụa, thỏ kem và gấu dâu bố trí quanh khung ảnh kỷ niệm trên trang sổ tay.',
    stepLabels: ['Chọn sticker nơ', 'Căn góc khung ảnh', 'Phủ lớp kim tuyến'],
    sweetQuote: 'Trang giấy nhỏ nhưng gói trọn cả bầu trời thương nhớ.',
  },
  {
    title: 'Ép Cánh Hoa Anh Đào Giữa Trang Sổ',
    emoji: '🌸',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Nhặt những cánh anh đào đầu mùa ép nhẹ vào giấy nến thơm để làm thẻ đánh dấu trang vĩnh cửu.',
    stepLabels: ['Xếp cánh hoa đào', 'Đặt giấy nến lụa', 'Ép sổ khóa vàng'],
    sweetQuote: 'Mùa xuân nằm yên giữa hai trang giấy chờ anh lật mở.',
  },
  {
    title: 'Lên Dây Cót Hộp Nhạc Ru Giấc Mơ Hồng',
    emoji: '🎠',
    category: 'Giai Điệu Ấm Áp',
    gameType: 'rhythm',
    desc: 'Xoay chìa khóa bạc đánh thức bản valse kẹo ngọt để những chú ngựa gỗ pastel xoay vòng dưới ánh nến.',
    stepLabels: ['Lên dây cót bạc', 'Chạm đúng nhịp chuông', 'Thả nốt nhạc sao'],
    sweetQuote: 'Tiếng nhạc hộp ngân lên, mọi muộn phiền đều hóa thành kẹo bông.',
  },
  {
    title: 'Bắt Đom Đóm Pha Lê Thắp Sáng Bàn Viết',
    emoji: '✨',
    category: 'Phép Thuật Đêm',
    gameType: 'matching',
    desc: 'Mở chiếc lồng đèn thủy tinh đón những chú đom đóm ánh vàng bay về soi sáng góc bàn viết nhật ký.',
    stepLabels: ['Mở nắp đèn lồng', 'Vẫy gọi đom đóm', 'Thắp sáng bàn viết'],
    sweetQuote: 'Ánh sáng dịu hiền nhất là ánh sáng chờ anh viết tiếp câu chuyện.',
  },
  {
    title: 'Nướng Bánh Quy Bơ Kẹp Lời Chúc Bí Mật',
    emoji: '🥠',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Đặt mẩu giấy chúc ngủ ngon vào giữa hai lớp bánh quy bơ vani giòn rụm vừa ra khỏi lò.',
    stepLabels: ['Cán bột bơ vani', 'Kẹp giấy lời chúc', 'Nướng vàng thơm lừng'],
    sweetQuote: 'Cắn một miếng giòn tan, đọc một dòng ngọt lịm.',
  },
  {
    title: 'Thắt Nơ Ruy Băng Lụa Khóa Sổ Mật',
    emoji: '🎗️',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Luồn dải lụa tím pastel qua khuy đồng của cuốn sổ tay và thắt nút cánh bướm thật cân đối.',
    stepLabels: ['Chọn dải lụa tím', 'Thắt nút cánh bướm', 'Gắn chuông bạc nhỏ'],
    sweetQuote: 'Chiếc nơ nhỏ giữ hộ anh mọi bí mật dịu dàng nhất.',
  },
  {
    title: 'Ghép Mảnh Ảnh Polaroid Buổi Hẹn Đầu',
    emoji: '📸',
    category: 'Kỷ Niệm Ngọt Ngào',
    gameType: 'matching',
    desc: 'Sắp xếp các tấm ảnh Polaroid chụp dưới hiên tiệm bánh và viết dòng chú thích bằng bút nhũ trắng.',
    stepLabels: ['Lắc ảnh hiện màu', 'Ghép đúng thứ tự', 'Viết chữ nhũ trắng'],
    sweetQuote: 'Khoảnh khắc trôi qua nhưng nụ cười trong ảnh ở lại mãi.',
  },
  {
    title: 'Pha Tách Cacao Nóng Vẽ Bọt Kem Tim',
    emoji: '☕',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Khuấy socola nguyên chất nóng hổi, đặt kẹo marshmallow thỏ trắng và vẽ trái tim kem sữa đặt cạnh sổ tay.',
    stepLabels: ['Đánh socola nóng', 'Thả marshmallow thỏ', 'Vẽ tim kem sữa'],
    sweetQuote: 'Ngụm cacao ấm đầu môi giúp từng câu chữ thêm phần ngọt ngào.',
  },
  {
    title: 'Gắn Charm Pha Lê Vào Dây Đánh Dấu Trang',
    emoji: '💎',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Xâu hạt ngọc trai mini cùng mặt dây chuyền hình mặt trăng khuyết vào sợi bookmark nhung.',
    stepLabels: ['Xâu hạt ngọc trai', 'Móc charm trăng khuyết', 'Đánh bóng pha lê'],
    sweetQuote: 'Dù dừng ở trang nào cũng có ánh trăng đánh dấu chờ anh.',
  },
  {
    title: 'Mở Hộp Thư Bồ Câu Trắng Trên Mái Tiệm',
    emoji: '🕊️',
    category: 'Thư Tín & Dấu Sáp',
    gameType: 'matching',
    desc: 'Cho chú bồ câu trắng ăn hạt hướng dương và nhận phong thư thơm mùi hoa nhài từ nhân vật thương nhớ.',
    stepLabels: ['Đón bồ câu trắng', 'Mở dải ruy băng', 'Lưu thư vào sổ'],
    sweetQuote: 'Cánh chim bay qua mây hồng mang theo lời hồi âm ấm áp.',
  },
  {
    title: 'Chải Lông Vũ Thiên Thần Làm Bút Phép',
    emoji: '🪶',
    category: 'Sổ Tay Phép Thuật',
    gameType: 'craft',
    desc: 'Vuốt mượt chiếc lông vũ trắng muốt và phủ bụi ánh sao để tạo thành cây bút viết tự động ghi cảm xúc.',
    stepLabels: ['Chải mượt lông vũ', 'Rắc bụi ánh sao', 'Gắn ngòi vàng hồng'],
    sweetQuote: 'Chạm nhẹ ngòi bút, câu chữ tự ngân vang như khúc tình ca.',
  },
  {
    title: 'Sắp Xếp Tủ Băng Cassette Lời Thoại Ngọt',
    emoji: '📼',
    category: 'Giai Điệu Ấm Áp',
    gameType: 'rhythm',
    desc: 'Thu âm lại những câu thoại dịu dàng nhất vào cuộn băng pastel và bấm phát trong tiếng mưa rơi.',
    stepLabels: ['Chọn cuộn băng hồng', 'Chỉnh sóng âm êm', 'Phát lời thì thầm'],
    sweetQuote: 'Giọng nói thân thương vang lên xóa tan cả đêm dài.',
  },
  {
    title: 'Thêu Chữ Cái Lên Khăn Tay Lụa Hồng',
    emoji: '🪡',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Dùng chỉ tơ tằm hồng phấn thêu tên viết tắt và quả dâu nhỏ lên góc khăn tay cất trong ngăn sổ.',
    stepLabels: ['Xỏ chỉ tơ hồng', 'Thêu chữ lồng đôi', 'Ủi phẳng thơm tho'],
    sweetQuote: 'Từng mũi kim nhỏ khâu chặt kỷ niệm vào trong tim.',
  },
  {
    title: 'Rót Trà Hoa Cúc Mật Ong Đêm Khuya',
    emoji: '🫖',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Ủ những bông cúc vàng nhỏ trong ấm sứ trắng, thêm thìa mật ong rừng cho buổi tối đọc lại nhật ký.',
    stepLabels: ['Ủ hoa cúc vàng', 'Pha mật ong rừng', 'Rót ra tách sứ'],
    sweetQuote: 'Hương trà dịu ngọt vỗ về từng trang ký ức của anh.',
  },
  {
    title: 'Tô Màu Nước Pastel Cho Bức Ký Họa',
    emoji: '🎨',
    category: 'Sổ Tay Phép Thuật',
    gameType: 'craft',
    desc: 'Chấm cọ màu hồng đào, tím lavender và xanh mây để tô điểm bức tranh góc tiệm bánh trong sổ.',
    stepLabels: ['Pha màu hồng đào', 'Tô bầu trời mây', 'Điểm nhũ sao vàng'],
    sweetQuote: 'Màu của kỷ niệm luôn là sắc pastel dịu dàng nhất.',
  },
  {
    title: 'Lắc Quả Cầu Tuyết Kỷ Niệm Mùa Đông',
    emoji: '🔮',
    category: 'Kỷ Niệm Ngọt Ngào',
    gameType: 'rhythm',
    desc: 'Lắc nhẹ quả cầu thủy tinh trên bàn để bông tuyết kim tuyến rơi phủ lên đôi tượng nhỏ bên hiên bánh.',
    stepLabels: ['Xoay đế gỗ sồi', 'Lắc tuyết kim tuyến', 'Bật đèn ấm vàng'],
    sweetQuote: 'Bông tuyết rơi mãi trong cầu kính như tình cảm chẳng bao giờ nguội.',
  },
  {
    title: 'Ướp Hương Nước Hoa Vani Vào Trang Giấy',
    emoji: '🧴',
    category: 'Sổ Tay Phép Thuật',
    gameType: 'baking',
    desc: 'Xịt một làn sương hương vani kem sữa và hoa mẫu đơn lên những trang giấy mới tinh trong sổ.',
    stepLabels: ['Chọn nốt hương vani', 'Xịt sương mỏng nhẹ', 'Hong khô bằng gió ấm'],
    sweetQuote: 'Mỗi lần lật trang đều nghe mùi tiệm bánh thân quen.',
  },
  {
    title: 'Ghép Câu Đối Thoại Ngọt Ngào Của Char',
    emoji: '💬',
    category: 'Kỷ Niệm Ngọt Ngào',
    gameType: 'matching',
    desc: 'Tìm và ghép đúng cặp lời thoại đáng yêu nhất giữa Chủ Tiệm và nhân vật để đóng khung lưu niệm.',
    stepLabels: ['Chọn thẻ lời thoại', 'Ghép cặp ăn ý', 'Đóng khung tim vàng'],
    sweetQuote: 'Mỗi câu trả lời đều là một viên đường ngọt tan trong tim.',
  },
  {
    title: 'Xếp Hạc Giấy Cầu Vồng Treo Cửa Sổ',
    emoji: '🦢',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Gấp 7 chú hạc giấy màu cầu vồng pastel xâu thành chuỗi chuông gió treo ngay khung cửa phòng viết.',
    stepLabels: ['Gấp cánh hạc giấy', 'Xâu dây pha lê', 'Treo bên khung cửa'],
    sweetQuote: 'Gió thổi hạc bay mang ước nguyện bay khắp bầu trời.',
  },
  {
    title: 'Làm Kẹo Dẻo Hồ Điệp Trang Trí Bìa Sổ',
    emoji: '🦋',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Đổ khuôn thạch đường trong suốt hình đôi cánh bướm ánh ngọc trai để bày lên khay trà bên sổ.',
    stepLabels: ['Pha siro hoa đậu biếc', 'Đổ khuôn cánh bướm', 'Rắc bột ngọc trai'],
    sweetQuote: 'Cánh bướm kẹo ngọt đậu nhẹ lên trang nhật ký chưa ráo mực.',
  },
  {
    title: 'Đánh Đàn Kalimba Bản Nhạc Chúc Ngủ Ngon',
    emoji: '🎵',
    category: 'Giai Điệu Ấm Áp',
    gameType: 'rhythm',
    desc: 'Gảy các phím đàn gỗ trầm ấm theo ánh sao dẫn đường để tạo nên giai điệu ru êm dịu cuối ngày.',
    stepLabels: ['Chỉnh âm phím đàn', 'Gảy hợp âm sao', 'Ngân nốt kết êm'],
    sweetQuote: 'Thanh âm trong trẻo khép lại một ngày thật trọn vẹn.',
  },
  {
    title: 'Cất Chìa Khóa Vàng Vào Ngăn Kéo Bí Mật',
    emoji: '🗝️',
    category: 'Phép Thuật Đêm',
    gameType: 'matching',
    desc: 'Xoay khớp 3 vòng mật mã hoa hồng trên hộp gỗ cổ điển để cất chiếc chìa khóa sổ tay của riêng anh.',
    stepLabels: ['Xoay vòng mật mã', 'Đặt chìa khóa vàng', 'Niêm phong ánh sao'],
    sweetQuote: 'Chìa khóa này chỉ mở khi đúng chủ nhân chạm tay vào.',
  },
  {
    title: 'Trang Trí Bánh Tart Dâu Tây Mừng Kỷ Niệm',
    emoji: '🍓',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Bắt kem custard vani mịn màng lên đế bánh tart giòn, xếp dâu tây đỏ mọng và lá bạc hà tươi.',
    stepLabels: ['Bắt kem custard', 'Xếp dâu tây tim', 'Quét lớp mơ bóng'],
    sweetQuote: 'Chiếc bánh tart ngọt lịm mừng thêm một trang nhật ký đáng nhớ.',
  },
  {
    title: 'Vẽ Bản Đồ Chòm Sao Ký Ức Trên Trần Phòng',
    emoji: '🌌',
    category: 'Phép Thuật Đêm',
    gameType: 'matching',
    desc: 'Nối những ngôi sao phát sáng trên bầu trời đêm để tạo thành biểu tượng vương miện và cuốn sổ tay.',
    stepLabels: ['Tìm sao chủ đạo', 'Nối đường ánh bạc', 'Thắp sáng chòm sao'],
    sweetQuote: 'Mỗi ngôi sao trên cao đều mang tên một kỷ niệm của anh.',
  },
  {
    title: 'Đóng Khung Hoa Khô & Vé Xem Phim Cũ',
    emoji: '🎟️',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Đặt tấm vé kỷ niệm cạnh nhành hoa baby khô trong khung kính hai mặt viền đồng sang trọng.',
    stepLabels: ['Xếp hoa baby khô', 'Đặt cuống vé hồng', 'Khóa viền đồng cổ'],
    sweetQuote: 'Tấm vé nhỏ nhắc nhớ buổi tối sánh bước bên nhau.',
  },
  {
    title: 'Thắp Nến Thơm Hương Bánh Bơ Sữa',
    emoji: '🕯️',
    category: 'Phép Thuật Đêm',
    gameType: 'baking',
    desc: 'Đốt ngọn nến sáp ong hương bánh quy bơ mới nướng để căn phòng tràn ngập cảm giác bình yên.',
    stepLabels: ['Cắt bấc nến bông', 'Thắp lửa ánh vàng', 'Lan tỏa hương bơ'],
    sweetQuote: 'Ánh nến lung linh làm từng dòng chữ như biết nhảy múa.',
  },
  {
    title: 'Săn Tìm Tem Thư Cổ Tích Hiếm',
    emoji: '📮',
    category: 'Thư Tín & Dấu Sáp',
    gameType: 'matching',
    desc: 'Lựa chọn những con tem in hình lâu đài kẹo, xe ngựa bí ngô và thỏ mặt trăng dán vào bộ sưu tập.',
    stepLabels: ['Soi kính lúp vàng', 'Chọn tem lâu đài', 'Dán vào trang tem'],
    sweetQuote: 'Mỗi con tem là một chuyến du hành qua miền cổ tích.',
  },
  {
    title: 'Pha Sữa Ấm Mật Ong Hoa Oải Hương',
    emoji: '🥛',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Đun ấm sữa tươi cùng nụ oải hương tím và mật ong ngọt dịu giúp thư giãn tuyệt đối khi viết sổ.',
    stepLabels: ['Đun sữa tươi ấm', 'Ngâm nụ oải hương', 'Khuấy mật ong vàng'],
    sweetQuote: 'Hương oải hương dịu êm đưa anh vào giấc mộng ngọt lành.',
  },
  {
    title: 'Khắc Tên Lên Bút Máy Vàng Hồng',
    emoji: '✒️',
    category: 'Sổ Tay Phép Thuật',
    gameType: 'craft',
    desc: 'Dùng tia sáng pha lê khắc chữ ký Chủ Tiệm lên thân cây bút máy độc quyền đính đá ruby.',
    stepLabels: ['Chọn phông chữ bay', 'Khắc tia sáng vàng', 'Đính viên đá hồng'],
    sweetQuote: 'Cây bút mang tên anh, viết nên thế giới của riêng anh.',
  },
  {
    title: 'Chăm Sóc Chậu Sen Đá Hồng Bên Bệ Cửa',
    emoji: '🪴',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Phun sương mát lành và rải sỏi pha lê trắng quanh chậu sen đá hình bông hồng mũm mĩm.',
    stepLabels: ['Phun sương tinh khiết', 'Rải sỏi pha lê', 'Đặt bảng tên nhỏ'],
    sweetQuote: 'Chậu cây nhỏ lớn lên cùng từng trang nhật ký mỗi ngày.',
  },
  {
    title: 'Ghi Chép Công Thức Kẹo Hạnh Phúc',
    emoji: '🍬',
    category: 'Sổ Tay Phép Thuật',
    gameType: 'baking',
    desc: 'Viết công thức pha trộn 3 thìa nụ cười, 2 giọt ánh sao và 1 lời khen ngọt ngào vào trang đặc biệt.',
    stepLabels: ['Đong 3 thìa nụ cười', 'Thêm 2 giọt ánh sao', 'Đóng dấu hoàn hảo'],
    sweetQuote: 'Công thức bí mật chỉ ngon nhất khi nấu bằng cả trái tim.',
  },
  {
    title: 'Bọc Bìa Nhung Tím Đính Đá Mặt Trăng',
    emoji: '📘',
    category: 'Sổ Tay Phép Thuật',
    gameType: 'craft',
    desc: 'May lớp áo nhung tím mịn màng cho cuốn sổ mới và gắn viên đá mặt trăng lấp lánh ở chính giữa.',
    stepLabels: ['Cắt vải nhung tím', 'Viền chỉ kim tuyến', 'Nạm đá mặt trăng'],
    sweetQuote: 'Lớp bìa nhung êm ái bảo vệ trọn vẹn mọi tâm tư.',
  },
  {
    title: 'Thả Đèn Hoa Đăng Giấy Xuống Hồ Sao',
    emoji: '🏮',
    category: 'Phép Thuật Đêm',
    gameType: 'rhythm',
    desc: 'Ghi điều ước lên cánh đèn hoa đăng hồng rồi thả trôi nhẹ trên mặt hồ phản chiếu dải ngân hà.',
    stepLabels: ['Viết điều ước đêm', 'Thắp nến hoa sen', 'Thả trôi mặt hồ'],
    sweetQuote: 'Ánh đèn trôi tới đâu, bình yên nở hoa tới đó.',
  },
  {
    title: 'Làm Bánh Macaron Kẹp Kem Việt Quất',
    emoji: '🧁',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Bắt hai vỏ bánh macaron tím pastel tròn xoe và bơm nhân kem phô mai việt quất chua ngọt.',
    stepLabels: ['Nướng vỏ macaron', 'Bơm kem việt quất', 'Vẽ nơ socola trắng'],
    sweetQuote: 'Vị chua ngọt hài hòa như những câu chuyện vui mỗi ngày.',
  },
  {
    title: 'Chơi Trò Lật Thẻ Ký Ức Đôi Tim',
    emoji: '🃏',
    category: 'Kỷ Niệm Ngọt Ngào',
    gameType: 'matching',
    desc: 'Lật mở những cặp thẻ bài úp mặt in hình kỷ vật ngọt ngào trong thời gian nhanh nhất.',
    stepLabels: ['Lật cặp thẻ đầu', 'Ghi nhớ vị trí', 'Mở trọn bộ tim'],
    sweetQuote: 'Trí nhớ giữ lại những điều đẹp đẽ nhất không bao giờ quên.',
  },
  {
    title: 'Đan Vòng Tay Chỉ Đỏ Đính Chuông Bạc',
    emoji: '🔔',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Tết ba sợi chỉ hồng, đỏ và kim tuyến thành chiếc vòng tay may mắn kêu leng keng vui tai.',
    stepLabels: ['Tết dây tam sắc', 'Luồn chuông bạc nhỏ', 'Thắt nút bình an'],
    sweetQuote: 'Mỗi tiếng chuông ngân là một lời nhắc có người đang nhớ anh.',
  },
  {
    title: 'Quay Đĩa Than Bản Tình Ca Mùa Xuân',
    emoji: 'レコード',
    category: 'Giai Điệu Ấm Áp',
    gameType: 'rhythm',
    desc: 'Đặt kim máy hát lên chiếc đĩa than màu hồng trong suốt để tiếng dương cầm du dương lan tỏa.',
    stepLabels: ['Lau đĩa than hồng', 'Hạ kim máy hát', 'Thưởng thức giai điệu'],
    sweetQuote: 'Tiếng nhạc xưa êm đềm làm không gian lắng đọng ngọt ngào.',
  },
  {
    title: 'Gói Hộp Kẹo Bông Gòn Mây Hồng',
    emoji: '☁️',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Cuộn từng lớp đường tơ hồng phấn thành đám mây tròn trịa và rắc cốm ngôi sao nhiều màu.',
    stepLabels: ['Quay tơ đường hồng', 'Tạo hình đám mây', 'Rắc cốm ngôi sao'],
    sweetQuote: 'Mềm như mây, ngọt như lời chúc đầu ngày.',
  },
  {
    title: 'Phân Loại Hũ Ngọc Cảm Xúc 7 Màu',
    emoji: '🫙',
    category: 'Kỷ Niệm Ngọt Ngào',
    gameType: 'matching',
    desc: 'Đưa những viên ngọc Vui Vẻ, Hạnh Phúc, Nhớ Thương, Bình Yên vào đúng chiếc lọ pha lê phát sáng.',
    stepLabels: ['Nhặt ngọc phát sáng', 'Phân loại sắc màu', 'Đậy nút bần sao'],
    sweetQuote: 'Mỗi cảm xúc đều là một viên ngọc quý đáng trân trọng.',
  },
  {
    title: 'Vẽ Thiệp Chúc Mừng Bằng Bút Nhũ Vàng',
    emoji: '💌',
    category: 'Thư Tín & Dấu Sáp',
    gameType: 'craft',
    desc: 'Kẻ khung viền hoa hồng cổ điển bằng mực nhũ vàng 24K trên tấm thiệp giấy mỹ thuật dày dặn.',
    stepLabels: ['Phác viền hoa hồng', 'Tô nhũ vàng 24K', 'Ký tên Chủ Tiệm'],
    sweetQuote: 'Tấm thiệp viết tay luôn mang hơi ấm không gì thay thế được.',
  },
  {
    title: 'Chế Tạo Đồng Hồ Cát Bụi Kim Tuyến',
    emoji: '⏳',
    category: 'Phép Thuật Đêm',
    gameType: 'craft',
    desc: 'Đổ cát thạch anh hồng và bụi sao bạc vào hai bầu thủy tinh để đếm những phút giây thư giãn.',
    stepLabels: ['Rót cát thạch anh', 'Trộn bụi sao bạc', 'Hàn khung đồng vàng'],
    sweetQuote: 'Thời gian chảy qua hóa thành từng hạt lấp lánh dưới tay anh.',
  },
  {
    title: 'Bày Khay Bánh Su Kem Thiên Nga',
    emoji: '🦢',
    category: 'Bếp Ngọt Riêng Tư',
    gameType: 'baking',
    desc: 'Tạo hình đôi thiên nga từ vỏ bánh su giòn xốp nhân kem vani mát lạnh đặt trên đĩa sứ viền vàng.',
    stepLabels: ['Bơm nhân kem lạnh', 'Gắn cánh thiên nga', 'Rắc đường bột tuyết'],
    sweetQuote: 'Đôi thiên nga bánh ngọt sánh đôi trên bàn trà đêm.',
  },
  {
    title: 'Giải Mã Trang Bản Thảo Cổ Bằng Đèn Tím',
    emoji: '🔦',
    category: 'Phép Thuật Đêm',
    gameType: 'matching',
    desc: 'Chiếu ánh đèn pha lê tím lên trang giấy trắng để làm hiện ra những dòng tâm sự viết bằng mực vô hình.',
    stepLabels: ['Bật đèn pha lê tím', 'Soi dọc trang giấy', 'Đọc dòng chữ ẩn'],
    sweetQuote: 'Những điều chân thành nhất chỉ hiện hình trước ánh sáng riêng tư.',
  },
  {
    title: 'Gắn Nơ Chuông Cho Chú Gấu Bông Canh Sổ',
    emoji: '🧸',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Đội mũ beret len và thắt nơ ca-rô cho chú gấu bông ngồi gác bên cạnh cuốn sổ nhật ký của anh.',
    stepLabels: ['Chải lông gấu bông', 'Đội mũ beret hồng', 'Đặt ôm sổ tay'],
    sweetQuote: 'Chú gấu nhỏ thức canh cho giấc mơ và trang sổ của anh.',
  },
  {
    title: 'Hứng Mưa Cánh Hoa Đào Vào Tách Trà',
    emoji: '🍵',
    category: 'Giai Điệu Ấm Áp',
    gameType: 'rhythm',
    desc: 'Di chuyển tách trà sứ trắng hứng đúng 3 cánh hoa anh đào rơi xuống theo tiếng đàn tranh êm dịu.',
    stepLabels: ['Ngắm gió thổi hoa', 'Đón cánh đào rơi', 'Thưởng trà hoa xuân'],
    sweetQuote: 'Cánh hoa đậu trên mặt trà làm hương xuân ngập tràn căn phòng.',
  },
  {
    title: 'Làm Móc Khóa Resin Giữ Cánh Hồng Tươi',
    emoji: '🌹',
    category: 'Thủ Công Ký Ức',
    gameType: 'craft',
    desc: 'Đổ keo resin trong veo ôm lấy cánh hồng nhung và vảy vàng lá để treo vào gáy sổ nhật ký.',
    stepLabels: ['Xếp cánh hồng nhung', 'Đổ resin trong suốt', 'Chiếu đèn đông kết'],
    sweetQuote: 'Cánh hoa trong pha lê giữ mãi sắc hồng ngày đầu tiên.',
  },
  {
    title: 'Thắp Pháo Hoa Que Mừng Trang Sổ Thứ 100',
    emoji: '🎇',
    category: 'Kỷ Niệm Ngọt Ngào',
    gameType: 'rhythm',
    desc: 'Đốt cây pháo hoa cầm tay nhỏ xíu tỏa tia sáng hình ngôi sao và trái tim mừng cột mốc kỷ niệm.',
    stepLabels: ['Châm que pháo sao', 'Vẽ vòng trái tim', 'Ước nguyện hạnh phúc'],
    sweetQuote: 'Tia sáng lấp lánh chúc mừng hành trình kỷ niệm ngọt ngào của anh!',
  },
];

const EMPIRE_50_RAW: Array<{
  title: string;
  emoji: string;
  category: string;
  gameType: SweetMinigameType;
  desc: string;
  stepLabels: [string, string, string];
  sweetQuote: string;
}> = [
  {
    title: 'Xây Tháp Macaron Cầu Vồng 7 Tầng',
    emoji: '🌈',
    category: 'Hoàng Cung Bánh Kẹo',
    gameType: 'baking',
    desc: 'Xếp những chiếc macaron đủ 7 sắc cầu vồng pastel lên tháp pha lê cao vút giữa sảnh tiệc hoàng gia.',
    stepLabels: ['Chọn 7 màu vỏ bánh', 'Bắt kem gắn tầng', 'Đặt vương miện đường'],
    sweetQuote: 'Tháp macaron rực rỡ tỏa hương ngọt ngào khắp Đế Quốc!',
  },
  {
    title: 'Lái Thuyền Kẹo Bông Qua Sông Sữa Dâu',
    emoji: '⛵',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'rhythm',
    desc: 'Chèo chiếc thuyền mây bông hồng lướt êm trên dòng sông sữa dâu thơm lừng và vớt kẹo sao nổi.',
    stepLabels: ['Thả thuyền mây hồng', 'Chèo theo sóng sữa', 'Vớt kẹo sao vàng'],
    sweetQuote: 'Sông sữa dâu êm đềm đưa anh đi qua những bờ kẹo ngọt.',
  },
  {
    title: 'Quay Máy Gacha Trứng Đường Pha Lê',
    emoji: '🔮',
    category: 'Quảng Trường Kẹo',
    gameType: 'matching',
    desc: 'Bỏ xu kẹo vào cỗ máy gacha hoàng kim và xoay tay cầm để mở quả trứng chứa búp bê đường hiếm.',
    stepLabels: ['Thả xu kẹo vàng', 'Xoay cần gacha', 'Mở trứng pha lê'],
    sweetQuote: 'Mỗi quả trứng mở ra là một bất ngờ đáng yêu tan chảy!',
  },
  {
    title: 'Nặn Kẹo Dẻo Gấu Dâu Mũm Mĩm',
    emoji: '🧸',
    category: 'Xưởng Kẹo Ngọt',
    gameType: 'baking',
    desc: 'Đổ siro dâu tây nguyên chất vào khuôn gấu nhỏ, phủ lớp đường cát chua ngọt lấp lánh.',
    stepLabels: ['Nấu siro dâu tươi', 'Đổ khuôn gấu tròn', 'Áo đường kim tuyến'],
    sweetQuote: 'Những chú gấu kẹo dẻo mềm dẻo núng nính nhìn là muốn cưng.',
  },
  {
    title: 'Thổi Bong Bóng Kẹo Cao Su Khổng Lồ',
    emoji: '🫧',
    category: 'Quảng Trường Kẹo',
    gameType: 'rhythm',
    desc: 'Canh chuẩn nhịp hơi để thổi quả bong bóng hương đào bay bổng lên tận đỉnh tháp chuông.',
    stepLabels: ['Chọn kẹo vị đào', 'Lấy hơi đều nhịp', 'Thả bóng bay cao'],
    sweetQuote: 'Bong bóng hồng bay lên mang theo tiếng cười trong trẻo.',
  },
  {
    title: 'Trang Trí Lâu Đài Bánh Gừng Mùa Lễ Hội',
    emoji: '🏰',
    category: 'Hoàng Cung Bánh Kẹo',
    gameType: 'craft',
    desc: 'Bắt kem đường royal icing gắn mái ngói bánh quế, cửa sổ kẹo kính và hàng rào kẹo gậy bạc hà.',
    stepLabels: ['Dựng tường bánh gừng', 'Lợp ngói kẹo dẻo', 'Bật đèn đường kính'],
    sweetQuote: 'Tòa lâu đài thơm mùi quế mật ấm áp suốt bốn mùa.',
  },
  {
    title: 'Hái Trái Dâu Pha Lê Trên Đồi Kem Tươi',
    emoji: '🍓',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'matching',
    desc: 'Dạo bước trên ngọn đồi phủ kem whipped trắng muốt để thu hoạch những quả dâu tây to tròn bóng bẩy.',
    stepLabels: ['Dạo đồi kem tươi', 'Chọn dâu chín đỏ', 'Xếp đầy giỏ mây'],
    sweetQuote: 'Dâu tây mọng nước chấm kem tươi là mỹ vị nhân gian.',
  },
  {
    title: 'Kéo Chỉ Đường Nghệ Thuật Hình Phượng Hoàng',
    emoji: '🍭',
    category: 'Xưởng Kẹo Ngọt',
    gameType: 'craft',
    desc: 'Dùng muỗng đồng vẽ đường mạch nha nóng chảy thành hình chim phượng hoàng và vương miện vàng óng.',
    stepLabels: ['Đun đường hổ phách', 'Vẽ nét cánh bay', 'Gắn que tre trúc'],
    sweetQuote: 'Tác phẩm đường kéo chỉ óng ánh như hổ phách dưới nắng.',
  },
  {
    title: 'Xếp Hộp Bento Bánh Kem Mini Hàn Quốc',
    emoji: '🎂',
    category: 'Hoàng Cung Bánh Kẹo',
    gameType: 'baking',
    desc: 'Chà láng chiếc bánh kem mini màu vàng bơ, vẽ mặt gấu cười và đặt vào hộp bã mía thắt dây thừng.',
    stepLabels: ['Chà láng kem bơ', 'Vẽ mặt gấu cưng', 'Đóng hộp thắt nơ'],
    sweetQuote: 'Chiếc bánh nhỏ xinh vừa vặn trong lòng bàn tay thương mến.',
  },
  {
    title: 'Bắt Sao Băng Kẹo Konpeito Trên Cầu Mây',
    emoji: '🌠',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'rhythm',
    desc: 'Đứng trên cây cầu vồng bắc ngang tầng mây và đưa vợt lụa đón những hạt kẹo sao Konpeito rơi xuống.',
    stepLabels: ['Bước lên cầu mây', 'Đưa vợt đúng nhịp', 'Thu đầy hũ sao'],
    sweetQuote: 'Mưa kẹo Konpeito rơi leng keng như bản giao hưởng bầu trời.',
  },
  {
    title: 'Pha Ly Soda Cầu Vồng Bồng Bềnh Mây Trắng',
    emoji: '🍹',
    category: 'Bếp Ngọt & Trà',
    gameType: 'baking',
    desc: 'Rót 3 tầng siro xanh biển, tím đào và hồng dâu, đặt đám mây kẹo bông gòn lên miệng ly cho tan chảy.',
    stepLabels: ['Phân 3 tầng siro', 'Rót soda sủi bọt', 'Đặt mây kẹo bông'],
    sweetQuote: 'Mây kẹo tan xuống làm ly soda bừng lên bảy sắc cầu vồng.',
  },
  {
    title: 'Ghép Mảnh Kính Màu Nhà Thờ Kẹo Ngọt',
    emoji: '🪟',
    category: 'Thủ Công Hoàng Gia',
    gameType: 'matching',
    desc: 'Lắp ghép các phiến kẹo đường trong suốt nhiều màu tạo nên khung cửa sổ kính màu lộng lẫy.',
    stepLabels: ['Chọn kẹo kính màu', 'Ghép khung hoa hồng', 'Đón nắng xuyên qua'],
    sweetQuote: 'Nắng chiếu qua ô cửa kẹo nhuộm cả căn phòng thành sắc cầu vồng.',
  },
  {
    title: 'Nướng Bánh Waffle Trái Tim Phủ Kem Dâu',
    emoji: '🧇',
    category: 'Hoàng Cung Bánh Kẹo',
    gameType: 'baking',
    desc: 'Đổ bột trứng sữa vào khuôn waffle hình hoa 4 cánh trái tim, thêm viên kem dâu và sốt socola.',
    stepLabels: ['Đổ khuôn waffle tim', 'Nướng vàng giòn rụm', 'Đặt viên kem dâu'],
    sweetQuote: 'Bánh waffle nóng giòn hòa quyện cùng kem lạnh tan ngay đầu lưỡi.',
  },
  {
    title: 'Đặt Chỗ Bàn Xoay Tách Trà Pastel',
    emoji: '🫖',
    category: 'Quảng Trường Kẹo',
    gameType: 'rhythm',
    desc: 'Ngồi vào chiếc tách trà sứ khổng lồ và xoay vô-lăng theo nhịp nhạc lễ hội vui nhộn.',
    stepLabels: ['Chọn tách trà hồng', 'Xoay theo nhịp nhạc', 'Tung hoa giấy mừng'],
    sweetQuote: 'Vòng xoay tách trà mang lại cảm giác vô tư như ngày thơ bé.',
  },
  {
    title: 'Làm Bó Hoa Kẹo Mút Chupa Chups Khổng Lồ',
    emoji: '💐',
    category: 'Thủ Công Hoàng Gia',
    gameType: 'craft',
    desc: 'Kết 25 cây kẹo mút vị trái cây cùng hoa baby khô trong giấy gói lụa hồng ánh kim.',
    stepLabels: ['Xếp vòng kẹo mút', 'Điểm hoa baby trắng', 'Bọc giấy lụa hồng'],
    sweetQuote: 'Bó hoa vừa đẹp vừa ngọt, ngắm xong lại thưởng thức được ngay.',
  },
  {
    title: 'Đánh Thức Rồng Con Marshmallow Ngủ Gật',
    emoji: '🐉',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'rhythm',
    desc: 'Gãi nhẹ cằm và đút bánh quy mật ong cho chú rồng con thân mềm như kẹo dẻo đang cuộn tròn.',
    stepLabels: ['Đút bánh mật ong', 'Vuốt đôi sừng nhỏ', 'Rồng con phun tim'],
    sweetQuote: 'Chú rồng marshmallow khẽ ngáp một cái rồi phun ra bong bóng trái tim!',
  },
  {
    title: 'Chế Tác Vương Miện Đường Kính Pha Lê',
    emoji: '👑',
    category: 'Thủ Công Hoàng Gia',
    gameType: 'craft',
    desc: 'Đúc đường isomalt trong vắt như kim cương và gắn ngọc đường hồng làm vương miện Quốc Vương Kẹo.',
    stepLabels: ['Nấu đường isomalt', 'Uốn vòm vương miện', 'Đính ngọc đường hồng'],
    sweetQuote: 'Chiếc vương miện lấp lánh xứng tầm Chủ Tiệm Đế Quốc Cầu Vồng.',
  },
  {
    title: 'Bắt Kem Hoa Tulip Lên Cupcake Bơ Tươi',
    emoji: '🌷',
    category: 'Hoàng Cung Bánh Kẹo',
    gameType: 'baking',
    desc: 'Dùng đui bắt kem Nga tạo hình những đóa tulip hồng vàng nở rộ trên mặt chiếc bánh cupcake.',
    stepLabels: ['Pha kem bơ 2 màu', 'Bắt đóa tulip nở', 'Viền lá bạc hà kem'],
    sweetQuote: 'Cả một vườn hoa tulip thu nhỏ nằm gọn trên khay bánh.',
  },
  {
    title: 'Xếp Tàu Lửa Bánh Quy Chở Quà Tặng',
    emoji: '🚂',
    category: 'Quảng Trường Kẹo',
    gameType: 'matching',
    desc: 'Lắp bánh xe kẹo socola vào các toa tàu bánh quy và xếp đầy kẹo dẻo giao tới 15 vùng đất.',
    stepLabels: ['Lắp bánh xe kẹo', 'Chất đầy toa quà', 'Kéo còi xuất phát'],
    sweetQuote: 'Đoàn tàu bánh quy xình xịch mang niềm vui đi khắp vương quốc.',
  },
  {
    title: 'Làm Thạch Pudding Mèo Béo Núng Nính',
    emoji: '🍮',
    category: 'Bếp Ngọt & Trà',
    gameType: 'baking',
    desc: 'Đổ khuôn pudding sữa dừa hình chú mèo trắng nằm sấp, gõ nhẹ muỗng là lắc lư cực cưng.',
    stepLabels: ['Đổ khuôn mèo sữa', 'Ướp lạnh đông mịn', 'Vẽ mắt mũi socola'],
    sweetQuote: 'Chú mèo pudding rung rinh núng nính không nỡ ăn chút nào!',
  },
  {
    title: 'Chụp Ảnh Photobooth Vương Quốc Mây Hồng',
    emoji: '📸',
    category: 'Thủ Công Hoàng Gia',
    gameType: 'craft',
    desc: 'Đội phụ kiện tai thỏ kem dâu, tạo dáng 4 kiểu liên tiếp và dán khung viền cầu vồng lấp lánh.',
    stepLabels: ['Đeo tai thỏ kem', 'Chụp 4 kiểu cưng', 'In dải ảnh pastel'],
    sweetQuote: 'Tấm ảnh 4 khung lưu lại nụ cười rạng rỡ nhất hôm nay.',
  },
  {
    title: 'Tìm Kho Báu Viên Kẹo Ngọc Trai Biển Sữa',
    emoji: '🦪',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'matching',
    desc: 'Mở những vỏ sò bánh quy macaron dưới đáy vịnh kem vani để tìm viên kẹo ngọc trai phát sáng.',
    stepLabels: ['Lặn vịnh kem vani', 'Mở vỏ sò macaron', 'Thu ngọc trai đường'],
    sweetQuote: 'Viên ngọc trai đường tỏa ánh cầu vồng dịu mắt.',
  },
  {
    title: 'Cuộn Kem Lạnh Thái Lan Vị Đào Dâu',
    emoji: '🍨',
    category: 'Bếp Ngọt & Trà',
    gameType: 'baking',
    desc: 'Dầm dâu tươi và đào chín trên chảo băng lạnh rồi đẩy xẻng tạo thành 6 cuộn kem tròn đều.',
    stepLabels: ['Trải sữa dâu đào', 'Đẩy 6 cuộn kem', 'Rưới sốt phô mai'],
    sweetQuote: 'Từng cuộn kem tròn trịa mát lạnh tan chảy ngọt ngào.',
  },
  {
    title: 'Thả Khinh Khí Cầu Kẹo Mút Lên Trời Cao',
    emoji: '🎈',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'rhythm',
    desc: 'Bơm khí ngọt vào quả khinh khí cầu sọc pastel để bay ngắm toàn cảnh 15 bản đồ Đế Quốc.',
    stepLabels: ['Thắp lửa đường ấm', 'Nâng giỏ mây bay', 'Ngắm toàn Đế Quốc'],
    sweetQuote: 'Từ trên mây nhìn xuống, cả Đế Quốc như một hộp kẹo khổng lồ.',
  },
  {
    title: 'Đóng Hộp Socola Trái Tim 12 Vị Đặc Biệt',
    emoji: '🍫',
    category: 'Xưởng Kẹo Ngọt',
    gameType: 'matching',
    desc: 'Sắp xếp 12 viên truffle socola nhân dâu, matcha, hạt dẻ và rượu anh đào vào hộp nhung đỏ.',
    stepLabels: ['Chọn 12 viên truffle', 'Xếp đúng ô tim', 'Thắt ruy băng vàng'],
    sweetQuote: 'Mỗi viên socola mang một tầng hương vị yêu thương khác nhau.',
  },
  {
    title: 'Quay Vòng Đu Quay Mặt Trời Kẹo Quế',
    emoji: '🎡',
    category: 'Quảng Trường Kẹo',
    gameType: 'rhythm',
    desc: 'Thắp sáng từng khoang cabin hình quả dâu trên vòng đu quay khổng lồ giữa quảng trường.',
    stepLabels: ['Bật đèn 12 cabin', 'Quay vòng êm ái', 'Ngắm pháo hoa đường'],
    sweetQuote: 'Khi cabin lên tới đỉnh cao nhất, điều ước sẽ thành sự thật.',
  },
  {
    title: 'Làm Bánh Crepe Ngàn Lớp Kem Xoài Dâu',
    emoji: '🥞',
    category: 'Hoàng Cung Bánh Kẹo',
    gameType: 'baking',
    desc: 'Tráng 20 lớp vỏ bánh crepe mỏng mịn xen kẽ lớp kem tươi vani và lát dâu tây đỏ mọng.',
    stepLabels: ['Tráng 20 lớp crepe', 'Phết kem xen dâu', 'Rắc bột đường mịn'],
    sweetQuote: 'Hai mươi lớp bánh mềm tan như mây trong từng lát cắt.',
  },
  {
    title: 'Trang Trí Thẻ Bo Góc Toploader Kem Bơ',
    emoji: '🪪',
    category: 'Thủ Công Hoàng Gia',
    gameType: 'craft',
    desc: 'Bắt keo kem giả màu hồng trắng quanh bìa thẻ bo góc và đính charm nơ, vương miện, kẹo mút.',
    stepLabels: ['Viền keo kem hồng', 'Đính charm vương miện', 'Phủ nhũ hologram'],
    sweetQuote: 'Chiếc toploader độc nhất vô nhị bảo vệ tấm ảnh quý giá.',
  },
  {
    title: 'Nhúng Táo Đỏ Vào Nồi Đường Caramel Bóng',
    emoji: '🍎',
    category: 'Xưởng Kẹo Ngọt',
    gameType: 'baking',
    desc: 'Xoay quả táo đỏ mọng trong lớp đường caramel hổ phách nóng chảy và lăn qua hạt cốm màu.',
    stepLabels: ['Đun đường caramel', 'Nhúng xoay quả táo', 'Rắc cốm cầu vồng'],
    sweetQuote: 'Vỏ đường giòn rụm bọc lấy vị táo giòn ngọt thanh mát.',
  },
  {
    title: 'Gảy Đàn Hạc Pha Lê Tại Đài Phun Socola',
    emoji: '⛲',
    category: 'Quảng Trường Kẹo',
    gameType: 'rhythm',
    desc: 'Chạm vào những tia nước socola trắng hồng ở đài phun trung tâm để phát ra tiếng đàn hạc thần tiên.',
    stepLabels: ['Khởi động đài phun', 'Gảy dây ánh sáng', 'Hòa tấu ngọt ngào'],
    sweetQuote: 'Đài phun socola ngân vang khúc nhạc chào đón nhà vua.',
  },
  {
    title: 'Cắt Bánh Bông Lan Cuộn Họa Tiết Dâu Tây',
    emoji: '🍥',
    category: 'Hoàng Cung Bánh Kẹo',
    gameType: 'baking',
    desc: 'Vẽ hình quả dâu lên khay bột trước khi nướng rồi cuộn tròn với lớp kem sữa tươi dày dặn.',
    stepLabels: ['Vẽ họa tiết dâu', 'Cuộn kem sữa tươi', 'Cắt lát tròn xoe'],
    sweetQuote: 'Mỗi lát bánh cuộn đều nở rộ những trái dâu xinh xắn.',
  },
  {
    title: 'Ươm Mầm Cây Kẹo Mút Trong Chậu Pha Lê',
    emoji: '🌱',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'craft',
    desc: 'Gieo hạt đường cầu vồng và tưới sương sữa dâu để cây trổ ra những quả kẹo mút xoay tròn.',
    stepLabels: ['Gieo hạt đường sao', 'Tưới sương sữa dâu', 'Thu hoạch kẹo mút'],
    sweetQuote: 'Ở Đế Quốc Cầu Vồng, ngay cả cây cối cũng nở ra kẹo ngọt!',
  },
  {
    title: 'Đan Giỏ Mây Đựng Bánh Mì Nướng Bơ Mật',
    emoji: '🧺',
    category: 'Thủ Công Hoàng Gia',
    gameType: 'craft',
    desc: 'Lót khăn vải ca-rô hồng trắng vào giỏ mây đan tay và xếp bánh mì brioche phết bơ mật ong.',
    stepLabels: ['Đan giỏ mây tròn', 'Trải khăn ca-rô hồng', 'Xếp bánh thơm nóng'],
    sweetQuote: 'Giỏ dã ngoại sẵn sàng cho buổi chiều thảnh thơi trên đồi cỏ.',
  },
  {
    title: 'Ghép Đôi Giày Thủy Tinh Kẹo Đường Hồng',
    emoji: '👠',
    category: 'Thủ Công Hoàng Gia',
    gameType: 'matching',
    desc: 'Tìm đúng cặp nơ pha lê và hoa đường để hoàn thiện đôi giày kẹo kính trong tủ trưng bày lâu đài.',
    stepLabels: ['Đánh bóng kẹo kính', 'Gắn nơ pha lê đôi', 'Đặt lên gối nhung'],
    sweetQuote: 'Đôi giày kẹo kính lấp lánh như bước ra từ giấc mơ cổ tích.',
  },
  {
    title: 'Làm Kẹo Bông Gòn Hình Thỏ Trắng Đội Vương Miện',
    emoji: '🐰',
    category: 'Xưởng Kẹo Ngọt',
    gameType: 'baking',
    desc: 'Quay tơ đường trắng hồng tạo hình chú thỏ hai tai dài, gắn mắt socola và vương miện bánh quy.',
    stepLabels: ['Quay bông đường trắng', 'Nặn đôi tai hồng', 'Đội vương miện nhỏ'],
    sweetQuote: 'Chú thỏ kẹo bông tròn xoe mỉm cười chào Chủ Tiệm.',
  },
  {
    title: 'Thắp Đèn Đường Kẹo Gậy Khắp Đại Lộ',
    emoji: '🍬',
    category: 'Quảng Trường Kẹo',
    gameType: 'matching',
    desc: 'Chạm lần lượt vào hàng đèn đường hình kẹo gậy sọc đỏ trắng để thắp sáng con phố đêm.',
    stepLabels: ['Chạm đèn kẹo gậy', 'Nối mạch ánh sao', 'Thắp sáng đại lộ'],
    sweetQuote: 'Đại lộ Kẹo Gậy lung linh dẫn lối về thẳng Hoàng Cung.',
  },
  {
    title: 'Nướng Bánh Mochi Kem Lạnh Nhân Dâu Tươi',
    emoji: '🍡',
    category: 'Bếp Ngọt & Trà',
    gameType: 'baking',
    desc: 'Nhào vỏ bột nếp hồng dẻo mịn bọc lấy viên kem vani và quả dâu tây nguyên trái mát lạnh.',
    stepLabels: ['Cán vỏ mochi hồng', 'Bọc kem và dâu', 'Phủ bột tuyết mịn'],
    sweetQuote: 'Lớp vỏ dẻo mềm ôm trọn nhân kem dâu mát lạnh sảng khoái.',
  },
  {
    title: 'Vẽ Bản Đồ Kho Báu 15 Vùng Đất Kẹo',
    emoji: '🗺️',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'craft',
    desc: 'Đóng dấu mộc 15 địa danh ngọt ngào lên tấm bản đồ giấy da thơm mùi vani của Đế Quốc.',
    stepLabels: ['Trải bản đồ vani', 'Đóng dấu 15 vùng', 'Viền nhũ cầu vồng'],
    sweetQuote: 'Mười lăm vùng đất kẹo ngọt đều nằm dưới quyền cai quản của anh.',
  },
  {
    title: 'Pha Trà Sữa Khoai Môn Trân Châu Hoàng Kim',
    emoji: '🧋',
    category: 'Bếp Ngọt & Trà',
    gameType: 'baking',
    desc: 'Khuấy sốt khoai môn tím pastel quanh thành cốc, múc trân châu mật ong vàng óng và phủ kem cheese.',
    stepLabels: ['Quét vân khoai môn', 'Múc trân châu vàng', 'Rót lớp kem cheese'],
    sweetQuote: 'Vị béo ngậy của kem cheese hòa cùng trân châu dai mềm cực cuốn.',
  },
  {
    title: 'Gắp Gấu Bông Hoàng Tử Kẹo Trong Tủ Kính',
    emoji: '🕹️',
    category: 'Quảng Trường Kẹo',
    gameType: 'rhythm',
    desc: 'Căn đúng tọa độ chiếc càng bạc để gắp chú gấu bông mặc áo choàng hoàng gia ôm viên kẹo tim.',
    stepLabels: ['Di chuyển càng bạc', 'Hạ chuẩn tâm điểm', 'Rinh gấu hoàng tử'],
    sweetQuote: 'Càng gắp bách phát bách trúng, rinh ngay gấu bông hiếm về tủ!',
  },
  {
    title: 'Bắt Kem Đường Lên Bánh Quy Ngôi Sao Băng',
    emoji: '🌟',
    category: 'Xưởng Kẹo Ngọt',
    gameType: 'baking',
    desc: 'Viền kem đường màu xanh thiên thanh và vàng chanh lên những chiếc bánh quy ngôi sao 5 cánh.',
    stepLabels: ['Đi viền kem đường', 'Tô mặt bóng gương', 'Gắn hạt ngọc đường'],
    sweetQuote: 'Những ngôi sao bánh quy lấp lánh như vừa hái từ bầu trời đêm.',
  },
  {
    title: 'Tổ Chức Buổi Hòa Nhạc Hộp Nhạc Dây Cót',
    emoji: '🎼',
    category: 'Quảng Trường Kẹo',
    gameType: 'rhythm',
    desc: 'Đồng bộ 5 chiếc hộp nhạc cổ tích cùng ngân vang bản giao hưởng Đế Quốc Kẹo Cầu Vồng.',
    stepLabels: ['Lên cót 5 hộp nhạc', 'Hòa nhịp chuông ngân', 'Mở màn vũ hội'],
    sweetQuote: 'Tiếng chuông ngân vang khắp quảng trường mở màn đêm hội cổ tích.',
  },
  {
    title: 'Làm Kẹo Nổ Popping Candy Hương Việt Quất',
    emoji: '💥',
    category: 'Xưởng Kẹo Ngọt',
    gameType: 'baking',
    desc: 'Nén bọt khí ngọt vào những tinh thể đường màu tím xanh nổ lách tách vui tai khi thưởng thức.',
    stepLabels: ['Nấu tinh thể đường', 'Nén bọt khí ngọt', 'Đóng gói túi sao'],
    sweetQuote: 'Những viên kẹo nổ lách tách mang lại niềm vui bất ngờ.',
  },
  {
    title: 'Xâu Rèm Pha Lê Kẹo Đường Treo Ban Công',
    emoji: '🎐',
    category: 'Thủ Công Hoàng Gia',
    gameType: 'craft',
    desc: 'Kết hàng trăm hạt đường pha lê trong suốt thành bức rèm lấp lánh đón nắng sớm ở ban công lâu đài.',
    stepLabels: ['Chọn hạt pha lê', 'Xâu chuỗi 7 sắc', 'Treo rèm ban công'],
    sweetQuote: 'Mỗi khi gió lướt qua, bức rèm pha lê lại gieo tiếng nhạc dịu êm.',
  },
  {
    title: 'Nướng Bánh Croissant Nhân Kem Dâu Tươi',
    emoji: '🥐',
    category: 'Hoàng Cung Bánh Kẹo',
    gameType: 'baking',
    desc: 'Nướng chiếc sừng bò ngàn lớp vàng ươm thơm bơ Pháp, xẻ dọc kẹp kem tươi và dâu tây cắt đôi.',
    stepLabels: ['Nướng vỏ ngàn lớp', 'Bơm kem tươi mịn', 'Xếp dâu phủ đường'],
    sweetQuote: 'Vỏ bánh giòn rụm bên ngoài, mềm béo ngọt mát bên trong.',
  },
  {
    title: 'Tìm Cặp Chìa Khóa Mở Rương Báu Kẹo Hoàng Gia',
    emoji: '🗝️',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'matching',
    desc: 'Ghép 2 nửa chìa khóa vàng đính hồng ngọc để mở chiếc rương báu giữa sảnh chính lâu đài.',
    stepLabels: ['Tìm nửa khóa trái', 'Ghép nửa khóa phải', 'Mở rương báu vàng'],
    sweetQuote: 'Rương báu mở tung, ngập tràn kim cương đường và sao ước nguyện!',
  },
  {
    title: 'Bày Bàn Dã Ngoại Trên Thảm Cỏ Kẹo Bạc Hà',
    emoji: '🧺',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'craft',
    desc: 'Trải thảm ren trắng trên đồi cỏ thơm hương bạc hà, bày bình trà hoa hồng và khay bánh macaron.',
    stepLabels: ['Trải thảm ren trắng', 'Đặt ấm trà hồng', 'Bày khay bánh ngọt'],
    sweetQuote: 'Gió mát hương bạc hà làm buổi dã ngoại thêm phần thơ mộng.',
  },
  {
    title: 'Chạm Khắc Kẹo Đường Dalgona Hình Vương Miện',
    emoji: '🍯',
    category: 'Xưởng Kẹo Ngọt',
    gameType: 'craft',
    desc: 'Dùng kim vàng tách khéo hình chiếc vương miện trên miếng kẹo đường dalgona thơm lừng không vỡ.',
    stepLabels: ['Ép khuôn vương miện', 'Đi kim vàng khéo', 'Tách trọn hình xinh'],
    sweetQuote: 'Đôi tay khéo léo tách trọn chiếc vương miện đường hoàn mỹ!',
  },
  {
    title: 'Làm Kem Que Cầu Vồng Trái Cây Tươi',
    emoji: '🍧',
    category: 'Bếp Ngọt & Trà',
    gameType: 'baking',
    desc: 'Xếp lát kiwi, dâu tây, cam vàng và việt quất vào khuôn cùng nước ép ngọt mát rồi cấp đông.',
    stepLabels: ['Xếp lát trái cây', 'Rót nước ép ngọt', 'Đông lạnh trong veo'],
    sweetQuote: 'Que kem trong veo ngập tràn sắc màu trái cây tươi mát.',
  },
  {
    title: 'Thắp Sáng Ngọn Hải Đăng Kẹo Đường Bên Bờ Vịnh',
    emoji: '🗼',
    category: 'Du Ngoạn Đế Quốc',
    gameType: 'rhythm',
    desc: 'Xoay thấu kính pha lê trên đỉnh ngọn hải đăng kẹo gậy để chiếu luồng sáng cầu vồng khắp vịnh biển sữa.',
    stepLabels: ['Lau thấu kính sao', 'Thắp ngọn đèn hồng', 'Chiếu sáng bảy sắc'],
    sweetQuote: 'Ánh sáng cầu vồng soi đường cho mọi con tàu kẹo ngọt cập bến bình yên.',
  },
];

const MUSHROOM_50_RAW: Array<{
  title: string;
  emoji: string;
  category: string;
  gameType: SweetMinigameType;
  desc: string;
  stepLabels: [string, string, string];
  sweetQuote: string;
}> = [
  {
    title: 'Chạm Nhẹ Mũ Nấm Pha Lê Đánh Thức Hợp Âm',
    emoji: '🍄',
    category: 'Rừng Nấm Thần Tiên',
    gameType: 'rhythm',
    desc: 'Gõ nhẹ lên 7 mũ nấm pha lê phát sáng theo thứ tự cầu vồng để rừng cây ngân vang khúc hát thần tiên.',
    stepLabels: ['Chạm nấm hồng phấn', 'Gõ chuỗi 7 sắc', 'Đánh thức rừng sao'],
    sweetQuote: 'Mỗi mũ nấm pha lê ngân lên một nốt nhạc chữa lành dịu êm.',
  },
  {
    title: 'Hứng Giọt Sương Mai Trên Lá Nấm Hồng',
    emoji: '💧',
    category: 'Suối Nguồn Pha Lê',
    gameType: 'rhythm',
    desc: 'Nghiêng chiếc lá sen pha lê để gom những giọt sương sớm ngọt như mật hoa vào bình thủy tinh.',
    stepLabels: ['Nghiêng lá pha lê', 'Đón giọt sương hồng', 'Cất vào bình ngọc'],
    sweetQuote: 'Giọt sương ban mai tinh khiết mang theo phép thuật may mắn.',
  },
  {
    title: 'Gom Bào Tử Ánh Sao Vào Lọ Ước Nguyện',
    emoji: '✨',
    category: 'Bào Tử Ngân Hà',
    gameType: 'matching',
    desc: 'Thu thập những hạt bào tử lơ lửng phát sáng vàng, tím và hồng trong khu rừng đêm yên tĩnh.',
    stepLabels: ['Mở lọ pha lê', 'Vẫy vợt ánh trăng', 'Đậy nắp niêm sao'],
    sweetQuote: 'Hàng ngàn hạt bào tử lấp lánh như dải ngân hà thu nhỏ.',
  },
  {
    title: 'Nướng Bánh Cupcake Nấm Đỏ Chấm Bi Trắng',
    emoji: '🧁',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Bắt mũ kem dâu đỏ tươi và chấm những giọt socola trắng tròn xoe giống hệt cây nấm cổ tích.',
    stepLabels: ['Nướng cốt bánh vani', 'Bắt mũ kem dâu', 'Chấm bi socola trắng'],
    sweetQuote: 'Chiếc bánh cupcake hình nấm nhỏ xinh cưng không nỡ cắn.',
  },
  {
    title: 'Ru Tinh Linh Thỏ Tuyết Ngủ Trên Đệm Rêu Hồng',
    emoji: '🐇',
    category: 'Thú Cưng Thần Tiên',
    gameType: 'rhythm',
    desc: 'Trải lớp rêu nhung hồng phấn dưới gốc nấm đại thụ và vỗ về chú thỏ tuyết chìm vào giấc mơ.',
    stepLabels: ['Trải đệm rêu hồng', 'Vuốt đôi tai mềm', 'Hát khúc ru êm'],
    sweetQuote: 'Chú thỏ tuyết khẽ dụi đầu vào tay anh rồi thở đều ấm áp.',
  },
  {
    title: 'Đan Xích Đu Dây Leo Hoa Chuông Pha Lê',
    emoji: '🎐',
    category: 'Rừng Nấm Thần Tiên',
    gameType: 'craft',
    desc: 'Quấn những nhánh dây leo nở đầy hoa linh lan phát sáng quanh chiếc ghế xích đu treo dưới tán nấm.',
    stepLabels: ['Quấn dây leo xanh', 'Cài hoa chuông trắng', 'Đung đưa dưới trăng'],
    sweetQuote: 'Ngồi trên xích đu hoa chuông, mọi âu lo đều tan theo gió.',
  },
  {
    title: 'Pha Súp Kem Nấm Ngọt & Bánh Mì Bơ Tỏi',
    emoji: '🥣',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Nấu nồi súp kem sữa thơm ngậy trong chiếc bát bánh mì tròn nóng hổi cho bữa tối ấm lòng.',
    stepLabels: ['Khuấy kem sữa tươi', 'Thêm nấm tuyết ngọt', 'Nướng giòn bánh mì'],
    sweetQuote: 'Hơi ấm từ bát súp kem lan tỏa sưởi ấm cả khu rừng đêm.',
  },
  {
    title: 'Thắp Đèn Lồng Đom Đóm Dọc Lối Mòn Đá Quý',
    emoji: '🏮',
    category: 'Bào Tử Ngân Hà',
    gameType: 'matching',
    desc: 'Treo những chiếc đèn lồng vỏ quả hồ đào phát sáng dọc theo bậc thang đá thạch anh dẫn vào rừng.',
    stepLabels: ['Treo đèn hồ đào', 'Gọi đom đóm vào', 'Soi sáng lối mòn'],
    sweetQuote: 'Con đường đá quý bừng sáng dẫn anh về góc nhỏ bình yên.',
  },
  {
    title: 'Ươm Mầm Nấm Cầu Vồng Trong Nhà Kính Mini',
    emoji: '🌈',
    category: 'Rừng Nấm Thần Tiên',
    gameType: 'craft',
    desc: 'Đặt phôi nấm phép thuật vào chậu đất sao và tưới nước suối ngân hà để nấm bung ô 7 màu.',
    stepLabels: ['Đặt mầm nấm sao', 'Tưới nước ngân hà', 'Nấm bung ô 7 sắc'],
    sweetQuote: 'Chiếc ô nấm cầu vồng bung nở rực rỡ chào đón chủ nhân!',
  },
  {
    title: 'Chế Tác Vòng Cổ Giọt Sương Đóng Băng',
    emoji: '💎',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Đóng băng giọt sương hồng trên đỉnh nấm thành viên pha lê vĩnh cửu lồng vào dây chuyền bạc.',
    stepLabels: ['Chọn giọt sương hồng', 'Kết tinh pha lê', 'Lồng dây bạc mảnh'],
    sweetQuote: 'Viên pha lê sương mai giữ mãi ánh sáng trong trẻo trên ngực áo.',
  },
  {
    title: 'Bày Tiệc Trà Trên Bàn Nấm Khổng Lồ',
    emoji: '🫖',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Dọn bộ ấm tách hình hoa cúc và đĩa bánh quy hạnh nhân lên chiếc bàn mũ nấm phẳng mịn.',
    stepLabels: ['Trải khăn ren lá', 'Rót trà hoa sương', 'Bày bánh hạnh nhân'],
    sweetQuote: 'Buổi tiệc trà giữa rừng nấm yên bình như một giấc chiêm bao.',
  },
  {
    title: 'Ghép Đôi Cánh Bướm Pha Lê Phát Sáng',
    emoji: '🦋',
    category: 'Bào Tử Ngân Hà',
    gameType: 'matching',
    desc: 'Tìm những cặp cánh bướm ánh lam và ánh hồng đồng điệu đang đậu trên những tán nấm đêm.',
    stepLabels: ['Soi ánh trăng non', 'Tìm cặp cánh đôi', 'Đàn bướm tung bay'],
    sweetQuote: 'Đàn bướm pha lê vỗ cánh vẽ nên vệt sáng lung linh giữa không trung.',
  },
  {
    title: 'Làm Kẹo Dẻo Mũ Nấm Vị Dâu Sữa Chua',
    emoji: '🍬',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Kết hợp tầng chân nấm bằng kẹo sữa chua trắng mịn và mũ nấm bằng thạch dâu tây đỏ mọng.',
    stepLabels: ['Đổ chân sữa chua', 'Đổ mũ thạch dâu', 'Rắc đường tuyết mịn'],
    sweetQuote: 'Vị chua dịu của sữa chua quyện cùng thạch dâu ngọt thanh cực hợp.',
  },
  {
    title: 'Gõ Chuông Gió Vỏ Sò Pha Lê Bên Bờ Hồ',
    emoji: '🐚',
    category: 'Suối Nguồn Pha Lê',
    gameType: 'rhythm',
    desc: 'Chạm theo làn gió nhẹ vào chuỗi chuông gió kết từ đá quý và vỏ sò ngọc trai bên hồ nước.',
    stepLabels: ['Đón làn gió đêm', 'Chạm chuỗi đá quý', 'Ngân tiếng chuông thanh'],
    sweetQuote: 'Tiếng chuông pha lê vang vọng trên mặt hồ phẳng lặng như gương.',
  },
  {
    title: 'Tắm Bọt Mây Hồng Cho Cáo Nhỏ Đuôi Bông',
    emoji: '🦊',
    category: 'Thú Cưng Thần Tiên',
    gameType: 'craft',
    desc: 'Tạo bọt xà phòng hương đào trong bồn đá ấm và chải chiếc đuôi bông xù cho chú cáo nhỏ rừng nấm.',
    stepLabels: ['Tạo bọt hương đào', 'Gội chiếc đuôi bông', 'Thắt nơ cổ xinh'],
    sweetQuote: 'Chú cáo nhỏ thơm phức mùi đào nhảy lên lòng anh làm nũng.',
  },
  {
    title: 'Vẽ Bùa Bình An Bằng Phấn Hoa Phát Sáng',
    emoji: '🌸',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Dùng phấn hoa dạ quang vẽ hình ngôi sao và chiếc lá may mắn lên tấm thẻ gỗ trầm hương.',
    stepLabels: ['Nghiền phấn hoa sao', 'Vẽ dấu bình an', 'Treo đầu giường ngủ'],
    sweetQuote: 'Lá bùa nhỏ tỏa ánh sáng dịu canh giữ giấc ngủ ngon.',
  },
  {
    title: 'Thả Thuyền Lá Sen Chở Nến Qua Suối Ngân Hà',
    emoji: '🛶',
    category: 'Suối Nguồn Pha Lê',
    gameType: 'rhythm',
    desc: 'Đặt ngọn nến sáp ong nhỏ lên chiếc thuyền lá sen và dẫn lối qua dòng suối lấp lánh ánh sao.',
    stepLabels: ['Gấp thuyền lá sen', 'Thắp nến sáp ong', 'Thả xuôi dòng suối'],
    sweetQuote: 'Ngọn nến nhỏ trôi trên dòng suối sao mang lời ước nguyện đi xa.',
  },
  {
    title: 'Nướng Bánh Mì Nấm Phô Mai Tan Chảy',
    emoji: '🧀',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Phủ đầy phô mai mozzarella lên chiếc bánh mì tròn hình mũ nấm rồi nướng tới khi kéo sợi vàng óng.',
    stepLabels: ['Nhồi nhân kem nấm', 'Phủ ngập phô mai', 'Nướng vàng kéo sợi'],
    sweetQuote: 'Lớp phô mai kéo sợi thơm lừng vừa thổi vừa ăn ngon tuyệt.',
  },
  {
    title: 'Mở Rương Gỗ Cổ Thụ Dưới Gốc Nấm Ngàn Năm',
    emoji: '🗝️',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'matching',
    desc: 'Ghép 3 mảnh ngọc lục bảo, hồng ngọc và lam ngọc vào ổ khóa rương cổ dưới gốc nấm đại thụ.',
    stepLabels: ['Đặt ngọc lục bảo', 'Khớp viên hồng ngọc', 'Mở nắp rương báu'],
    sweetQuote: 'Rương cổ mở ra, trao tặng anh kho báu bào tử ngàn năm!',
  },
  {
    title: 'Xếp Đệm Gối Mây Hồng Trong Ngôi Nhà Nấm',
    emoji: '🛋️',
    category: 'Rừng Nấm Thần Tiên',
    gameType: 'craft',
    desc: 'Bày những chiếc gối ôm hình đám mây, ngôi sao và kẹo tròn quanh lò sưởi ấm trong nhà nấm.',
    stepLabels: ['Trải thảm lông cừu', 'Xếp gối mây hồng', 'Thắp đèn sưởi ấm'],
    sweetQuote: 'Căn phòng bên trong cây nấm ấm cúng và êm ái đến mức chẳng muốn rời.',
  },
  {
    title: 'Pha Nước Giải Khát Mật Hoa Tuyết Lê',
    emoji: '🍐',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Chưng lê tuyết ngọt thanh cùng mật hoa rừng và kỷ tử đỏ trong bình thủy tinh trong suốt.',
    stepLabels: ['Cắt lát tuyết lê', 'Chưng mật hoa rừng', 'Rót ra ly ngọc'],
    sweetQuote: 'Ngụm nước lê mật hoa ngọt mát làm dịu ngay cổ họng.',
  },
  {
    title: 'Soi Kính Viễn Vọng Ngắm Cực Quang Rừng Nấm',
    emoji: '🔭',
    category: 'Bào Tử Ngân Hà',
    gameType: 'matching',
    desc: 'Xoay ống kính pha lê trên đài quan sát ngọn nấm cao nhất để bắt trọn dải cực quang tím hồng.',
    stepLabels: ['Chỉnh tiêu cự sao', 'Bắt dải cực quang', 'Lưu ảnh thiên hà'],
    sweetQuote: 'Bầu trời cực quang tím hồng phản chiếu lên hàng ngàn mũ nấm pha lê.',
  },
  {
    title: 'Kết Vương Miện Hoa Cúc Dại & Nấm Mini',
    emoji: '🌺',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Đan những nhành cúc trắng nhỏ li ti xen kẽ nấm ngọc trai thành chiếc vòng đội đầu xinh xắn.',
    stepLabels: ['Tết cành cúc trắng', 'Gắn nấm ngọc trai', 'Buộc nơ lụa sau'],
    sweetQuote: 'Chiếc vòng hoa rừng nấm mang vẻ đẹp trong trẻo như sương mai.',
  },
  {
    title: 'Đánh Thức Hộp Nhạc Quả Thông Vàng',
    emoji: '🎶',
    category: 'Rừng Nấm Thần Tiên',
    gameType: 'rhythm',
    desc: 'Xoay nhẹ quả thông mạ vàng trên cành thông tuyết để mở từng cánh vảy phát ra tiếng nhạc du dương.',
    stepLabels: ['Xoay cuống thông vàng', 'Mở cánh vảy ngọc', 'Nghe khúc nhạc rừng'],
    sweetQuote: 'Tiếng nhạc từ quả thông vàng làm cả khu rừng chìm vào tĩnh lặng ngọt ngào.',
  },
  {
    title: 'Làm Bánh Tart Socola Rừng Đen Anh Đào',
    emoji: '🍒',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Phủ kem tươi trắng mịn lên cốt bánh socola đậm đà và đặt những quả anh đào đỏ thẫm lên đỉnh.',
    stepLabels: ['Rót ganache socola', 'Bắt chóp kem tươi', 'Đặt quả anh đào'],
    sweetQuote: 'Vị socola trầm ấm quyện cùng anh đào ngọt mọng đầy mê hoặc.',
  },
  {
    title: 'Bắt Bong Bóng Bào Tử Mơ Màng Giữa Đêm',
    emoji: '🫧',
    category: 'Bào Tử Ngân Hà',
    gameType: 'rhythm',
    desc: 'Chạm nhẹ vào những quả bong bóng bào tử bay lên từ mặt hồ để chúng bung ra bụi kim tuyến.',
    stepLabels: ['Ngắm bóng bay lên', 'Chạm đúng tâm sáng', 'Bung mưa kim tuyến'],
    sweetQuote: 'Bong bóng vỡ ra hóa thành cơn mưa sao nhỏ rơi quanh vai anh.',
  },
  {
    title: 'Khâu Túi Thơm Thảo Mộc Giấc Ngủ Ngon',
    emoji: '🌿',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Cho cánh hoa nhài, oải hương và lá bạc hà khô vào túi gấm thêu hình cây nấm nhỏ.',
    stepLabels: ['Trộn cánh hoa khô', 'Cho vào túi gấm', 'Thắt dây tua rua'],
    sweetQuote: 'Hương thảo mộc thanh dịu theo anh vào từng giấc mơ đẹp.',
  },
  {
    title: 'Dẫn Đàn Đom Đóm Xếp Hình Trái Tim Lớn',
    emoji: '💖',
    category: 'Bào Tử Ngân Hà',
    gameType: 'matching',
    desc: 'Vẽ đường dẫn bằng gậy phép pha lê để đàn đom đóm rừng nấm bay tụ lại thành hình trái tim rực sáng.',
    stepLabels: ['Vẫy gậy pha lê', 'Dẫn đường ánh sáng', 'Kết vòng trái tim'],
    sweetQuote: 'Trái tim đom đóm tỏa sáng giữa rừng đêm dành riêng tặng anh!',
  },
  {
    title: 'Làm Kẹo Bông Gòn Hình Đám Mây Cực Quang',
    emoji: '☁️',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Quay đường tơ 3 màu tím, hồng và xanh ngọc tạo thành cây kẹo bông phát sáng dưới ánh trăng.',
    stepLabels: ['Quay đường tím hồng', 'Lồng sắc xanh ngọc', 'Rắc bột sao đêm'],
    sweetQuote: 'Cây kẹo bông như một mảnh mây cực quang vừa hái xuống từ bầu trời.',
  },
  {
    title: 'Tìm Viên Đá Mặt Trăng Dưới Đáy Hồ Gương',
    emoji: '🌙',
    category: 'Suối Nguồn Pha Lê',
    gameType: 'matching',
    desc: 'Nhìn xuyên qua làn nước trong vắt của Hồ Gương để nhặt viên đá mặt trăng tỏa hào quang trắng bạc.',
    stepLabels: ['Rẽ làn nước trong', 'Nhặt đá mặt trăng', 'Đặt lên đài ngọc'],
    sweetQuote: 'Viên đá mặt trăng ấm áp phản chiếu ánh sáng dịu dàng nhất.',
  },
  {
    title: 'Đút Quả Việt Quất Ngọt Cho Sóc Bông Nhỏ',
    emoji: '🐿️',
    category: 'Thú Cưng Thần Tiên',
    gameType: 'rhythm',
    desc: 'Đưa từng quả việt quất chín mọng và hạt dẻ nướng cho chú sóc má phính đang ngồi trên mũ nấm.',
    stepLabels: ['Chọn việt quất mọng', 'Đút sóc má phính', 'Nhận hạt dẻ vàng'],
    sweetQuote: 'Chú sóc nhỏ ôm quả việt quất bằng hai tay rồi tặng lại anh hạt dẻ may mắn.',
  },
  {
    title: 'Chế Tạo Lọ Nước Hoa Sương Rừng & Hoa Hồng Đêm',
    emoji: '🧴',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Chưng cất hương hoa hồng nở lúc nửa đêm cùng giọt sương thông xanh trong lọ pha lê tím.',
    stepLabels: ['Chưng cánh hồng đêm', 'Hòa giọt sương thông', 'Chiết lọ pha lê'],
    sweetQuote: 'Mùi hương vừa ngọt ngào vừa huyền bí vương vấn mãi không rời.',
  },
  {
    title: 'Bắc Cầu Đá Thạch Anh Hồng Qua Suối Nhỏ',
    emoji: '🌉',
    category: 'Suối Nguồn Pha Lê',
    gameType: 'matching',
    desc: 'Sắp xếp những phiến đá thạch anh hồng nhẵn mịn nối liền hai bờ suối dẫn tới đảo nấm trung tâm.',
    stepLabels: ['Chọn phiến thạch anh', 'Xếp vững nhịp cầu', 'Thắp đèn hai bờ'],
    sweetQuote: 'Cây cầu thạch anh hồng lấp lánh dưới làn nước suối trong veo.',
  },
  {
    title: 'Nướng Bánh Quy Bơ Hình Lá Phong & Nấm Nhỏ',
    emoji: '🍪',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Cắt bột bánh quy bơ hạnh nhân bằng khuôn chiếc lá và cây nấm, phủ lớp đường quế thơm lừng.',
    stepLabels: ['Dập khuôn nấm lá', 'Nướng vàng giòn tan', 'Phủ đường quế thơm'],
    sweetQuote: 'Mùi bánh quy bơ quế bay khắp khu rừng làm ai cũng mê mẩn.',
  },
  {
    title: 'Gảy Đàn Lyre Dây Tơ Nhện Pha Lê',
    emoji: '🪕',
    category: 'Rừng Nấm Thần Tiên',
    gameType: 'rhythm',
    desc: 'Chạm vào những sợi tơ pha lê căng giữa hai cành gỗ trắng để tấu lên khúc nhạc ru rừng đêm.',
    stepLabels: ['Chỉnh dây tơ bạc', 'Gảy nốt ngân vang', 'Đánh thức hoa đêm'],
    sweetQuote: 'Tiếng đàn trong vắt như giọt sương rơi trên mặt ngọc.',
  },
  {
    title: 'Trang Trí Quả Cầu Rêu Phát Sáng Terrarium',
    emoji: '🔮',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Đặt cụm nấm pha lê tí hon, đá tím amethyst và chú thỏ sứ vào trong bình cầu thủy tinh treo.',
    stepLabels: ['Trải lớp rêu nhung', 'Đặt nấm & đá tím', 'Thắp dây đèn sao'],
    sweetQuote: 'Một góc Rừng Nấm Pha Lê thu nhỏ luôn tỏa sáng ngay trên bàn của anh.',
  },
  {
    title: 'Làm Thạch Sương Sáo Hoa Đậu Biếc Sữa Dừa',
    emoji: '🍨',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Cắt những viên thạch xanh biếc như bầu trời đêm hòa trong cốt sữa dừa béo ngậy mát lạnh.',
    stepLabels: ['Cắt thạch xanh sao', 'Rót sữa dừa béo', 'Điểm hoa nhài trắng'],
    sweetQuote: 'Bát chè thạch xanh ngọc thanh mát xua tan mọi mệt mỏi.',
  },
  {
    title: 'Mở Phong Ấn Cuốn Sách Cổ Tích Rừng Nấm',
    emoji: '📖',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'matching',
    desc: 'Chạm đúng 3 ký hiệu Mặt Trăng, Ngôi Sao và Cây Nấm trên bìa sách cổ để đọc truyền thuyết bí mật.',
    stepLabels: ['Chạm ấn Mặt Trăng', 'Thắp ấn Ngôi Sao', 'Lật mở trang vàng'],
    sweetQuote: 'Cuốn sách cổ ghi lại rằng khu rừng này chỉ nở hoa khi Chủ Tiệm mỉm cười.',
  },
  {
    title: 'Đan Khăn Choàng Lông Vũ Mây Trắng',
    emoji: '🧣',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Dệt những sợi tơ mây mềm mại ấm áp thành chiếc khăn choàng nhẹ bẫng cho những đêm dạo rừng.',
    stepLabels: ['Kéo sợi tơ mây', 'Đan mũi khăn mềm', 'Đính khuy ngọc trai'],
    sweetQuote: 'Chiếc khăn mây ôm lấy bờ vai êm ái như một cái ôm dịu dàng.',
  },
  {
    title: 'Hứng Sao Rơi Vào Giỏ Mây Bên Hồ Pha Lê',
    emoji: '🌠',
    category: 'Suối Nguồn Pha Lê',
    gameType: 'rhythm',
    desc: 'Di chuyển giỏ mây lót nhung dọc bờ hồ để đón những mảnh sao nhỏ rơi xuống từ bầu trời đêm.',
    stepLabels: ['Canh hướng sao rơi', 'Đưa giỏ mây đón', 'Cất sao vào rương'],
    sweetQuote: 'Mỗi mảnh sao rơi xuống đều mang theo một điều may mắn trọn vẹn.',
  },
  {
    title: 'Làm Bánh Mousse Dâu Tây Phủ Gương Pha Lê',
    emoji: '🍰',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Rót lớp tráng gương hồng trong veo phản chiếu ánh sao lên mặt chiếc bánh mousse dâu mềm mịn.',
    stepLabels: ['Đổ khuôn mousse dâu', 'Rót lớp gương hồng', 'Điểm vàng lá mỏng'],
    sweetQuote: 'Mặt bánh bóng như gương soi chiếu cả bầu trời sao rừng nấm.',
  },
  {
    title: 'Chải Đôi Cánh Cho Tinh Linh Bướm Đêm Nhung Hồng',
    emoji: '🧚‍♀️',
    category: 'Thú Cưng Thần Tiên',
    gameType: 'craft',
    desc: 'Dùng cọ lông mềm phủ bụi phấn vàng lên đôi cánh nhung hồng của nàng tinh linh nhỏ trong rừng.',
    stepLabels: ['Phủi sạch sương đêm', 'Phủ phấn sao vàng', 'Tinh linh múa hát'],
    sweetQuote: 'Tinh linh nhỏ xoay vòng rắc bụi phép thuật chúc phúc quanh anh.',
  },
  {
    title: 'Ghép Mảnh Bản Đồ Đảo Nấm Bí Ẩn Trên Mây',
    emoji: '🗺️',
    category: 'Rừng Nấm Thần Tiên',
    gameType: 'matching',
    desc: 'Ghép 4 mảnh bản đồ bằng lá vàng tìm thấy trong hốc cây để mở lối lên hòn đảo nấm lơ lửng.',
    stepLabels: ['Ghép 4 mảnh vàng', 'Soi tia trăng bạc', 'Mở cổng mây bay'],
    sweetQuote: 'Cầu thang ánh sáng hiện ra dẫn thẳng lên hòn đảo nấm trên mây!',
  },
  {
    title: 'Pha Trà Hoa Hồng Đen & Mật Ong Sao Mai',
    emoji: '🌹',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Ủ nụ hồng nhung quý hiếm trong bình thủy tinh, thêm giọt mật ong sao mai cho sắc trà hồng ngọc.',
    stepLabels: ['Ủ nụ hồng nhung', 'Nhỏ mật sao mai', 'Thưởng thức hương đêm'],
    sweetQuote: 'Sắc trà hồng ngọc óng ánh mang hương thơm quyến rũ khó quên.',
  },
  {
    title: 'Thắp Nến Thơm Trong Những Hốc Cây Pha Lê',
    emoji: '🕯️',
    category: 'Rừng Nấm Thần Tiên',
    gameType: 'matching',
    desc: 'Đặt từng cốc nến thơm hương vani và gỗ thông vào các hốc cây pha lê để cả khu rừng ấm áp.',
    stepLabels: ['Đặt cốc nến thơm', 'Thắp ngọn lửa ấm', 'Rừng pha lê bừng sáng'],
    sweetQuote: 'Ánh nến phản chiếu qua vách pha lê tạo nên muôn vàn sắc cầu vồng.',
  },
  {
    title: 'Làm Kẹo Hồ Lô Dâu Tây Vỏ Đường Pha Lê',
    emoji: '🍡',
    category: 'Bếp Nấm Ngọt Ngào',
    gameType: 'baking',
    desc: 'Xiên 5 quả dâu tây rừng chín mọng và áo một lớp đường kính mỏng giòn tan trong suốt.',
    stepLabels: ['Xiên 5 quả dâu rừng', 'Áo lớp đường kính', 'Làm nguội giòn tan'],
    sweetQuote: 'Lớp vỏ đường mỏng giòn rụm bọc lấy vị dâu rừng ngọt lịm.',
  },
  {
    title: 'Đặt Thư Ước Nguyện Vào Hốc Cây Thần Ngàn Năm',
    emoji: '💌',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Cuộn tròn tờ giấy viết điều ước của anh, buộc dây ruy băng đỏ và gửi vào hốc Cây Thần.',
    stepLabels: ['Cuộn giấy điều ước', 'Buộc ruy băng đỏ', 'Gửi vào Cây Thần'],
    sweetQuote: 'Cây Thần khẽ rung lá phát sáng, nhận lời biến điều ước của anh thành hiện thực.',
  },
  {
    title: 'Hoà Tấu Đàn Dương Cầm Nước Bên Thác Pha Lê',
    emoji: '🎹',
    category: 'Suối Nguồn Pha Lê',
    gameType: 'rhythm',
    desc: 'Lướt ngón tay trên những phím đàn bằng pha lê đặt ngay trước ngọn thác ánh trăng tuyệt đẹp.',
    stepLabels: ['Chạm phím pha lê', 'Hòa nhịp tiếng thác', 'Bung nở hoa nước'],
    sweetQuote: 'Mỗi phím đàn vang lên làm dòng thác bắn lên những giọt nước hình cánh hoa.',
  },
  {
    title: 'Gắn Đá Quý Lên Vương Miện Chủ Nhân Rừng Nấm',
    emoji: '👑',
    category: 'Kho Báu Rừng Nấm',
    gameType: 'craft',
    desc: 'Khảm 7 viên ngọc bào tử cầu vồng lên chiếc vương miện bạc chạm khắc hoa văn dây leo hoàng gia.',
    stepLabels: ['Đánh bóng khung bạc', 'Khảm 7 ngọc bào tử', 'Tỏa hào quang chủ nhân'],
    sweetQuote: 'Vương miện bừng sáng khẳng định quyền năng độc nhất của Chủ Tiệm!',
  },
  {
    title: 'Mở Đại Tiệc Pháo Hoa Bào Tử Cầu Vồng Đêm',
    emoji: '🎆',
    category: 'Bào Tử Ngân Hà',
    gameType: 'rhythm',
    desc: 'Phóng những chùm bào tử ánh sáng lên bầu trời đêm để nở thành pháo hoa hình nấm, sao và trái tim.',
    stepLabels: ['Nạp bào tử 7 sắc', 'Phóng lên trời đêm', 'Ngắm mưa sao hồng'],
    sweetQuote: 'Bầu trời Rừng Nấm Pha Lê rực sáng pháo hoa ngọt ngào chúc mừng riêng anh!',
  },
];

export const RAINBOW_EMPIRE_15_MINI_MAPS: RainbowEmpireMiniMap[] = [
  {
    id: 'map-01-cung-dien-macaron',
    order: 1,
    name: 'Cung Điện Macaron Hoàng Gia',
    emoji: '🏰',
    regionTag: 'Trung Tâm Hoàng Cung',
    weatherLabel: '🌤️ Nắng Vàng Bụi Đường',
    tagline: 'Lâu đài mái vòm macaron 7 sắc nơi đặt ngai vàng kẹo bông và sảnh tiệc trà trung tâm.',
    lore: 'Trái tim của Đế Quốc Kẹo Cầu Vồng với những tháp chuông bánh quy bơ và đại sảnh lát gạch socola trắng phản chiếu ánh đèn chùm pha lê.',
    landmarks: ['Sảnh Ngai Vàng Kẹo Bông', 'Tháp Macaron 7 Tầng', 'Ban Công Vương Miện Đường'],
    signatureTreat: 'Tháp Macaron Hoàng Gia Dát Vàng',
    signatureTreatEmoji: '🧁',
    accentGradient: 'from-pink-100/95 via-rose-50/90 to-amber-50/95',
    borderClass: 'border-pink-300',
    linkedMinigameOrders: [1, 6, 17, 18],
  },
  {
    id: 'map-02-thi-tran-keo-bong-may-hong',
    order: 2,
    name: 'Thị Trấn Kẹo Bông Mây Hồng',
    emoji: '☁️',
    regionTag: 'Quần Đảo Tầng Mây',
    weatherLabel: '🌈 Mưa Cốm Ngôi Sao',
    tagline: 'Thị trấn lơ lửng trên những đám mây kẹo bông gòn mềm xốp thơm hương dâu tây.',
    lore: 'Những ngôi nhà nhỏ có mái làm từ kẹo bông hồng phấn, nơi bồ câu đưa thư bay qua các cây cầu cầu vồng nối liền từng đám mây.',
    landmarks: ['Bưu Điện Bồ Câu Mây', 'Xưởng Quay Tơ Đường', 'Bến Khinh Khí Cầu Kẹo'],
    signatureTreat: 'Kẹo Bông Gòn Thỏ Trắng Mây Hồng',
    signatureTreatEmoji: '🐰',
    accentGradient: 'from-rose-100/95 via-pink-50/90 to-sky-50/95',
    borderClass: 'border-rose-300',
    linkedMinigameOrders: [10, 11, 24, 35],
  },
  {
    id: 'map-03-vinh-sua-dau-kem-tuoi',
    order: 3,
    name: 'Vịnh Sữa Dâu & Bờ Biển Kem Tươi',
    emoji: '🌊',
    regionTag: 'Bờ Vịnh Phía Nam',
    weatherLabel: '🍓 Gió Thơm Hương Dâu',
    tagline: 'Vịnh biển nước sữa dâu hồng ngọt mát với bãi cát đường vani và bọt sóng kem whipped.',
    lore: 'Những con thuyền bánh quế neo đậu bên bờ biển kem tươi trắng muốt, phía xa là ngọn hải đăng kẹo gậy soi sáng suốt đêm ngày.',
    landmarks: ['Bến Thuyền Kẹo Bông', 'Đồi Dâu Pha Lê', 'Hải Đăng Kẹo Gậy Đỏ'],
    signatureTreat: 'Soda Sữa Dâu Ngọc Trai Biển',
    signatureTreatEmoji: '🍹',
    accentGradient: 'from-pink-100/95 via-red-50/90 to-orange-50/95',
    borderClass: 'border-pink-300',
    linkedMinigameOrders: [2, 7, 22, 50],
  },
  {
    id: 'map-04-rung-keo-mut-chupa-chups',
    order: 4,
    name: 'Rừng Kẹo Mút Xoáy Cầu Vồng',
    emoji: '🍭',
    regionTag: 'Thung Lũng Phía Đông',
    weatherLabel: '🍃 Gió Hương Trái Cây',
    tagline: 'Khu rừng cổ tích nơi hàng ngàn cây kẹo mút khổng lồ xoay tròn tỏa hương cam, dâu, nho.',
    lore: 'Con đường lát bánh quy giòn dẫn qua những tán cây kẹo mút nhiều màu và vườn kẹo dẻo gấu dâu núng nính.',
    landmarks: ['Vườn Ươm Cây Kẹo Mút', 'Suối Siro Trái Cây', 'Trạm Tàu Lửa Bánh Quy'],
    signatureTreat: 'Bó Hoa Kẹo Mút Cầu Vồng 25 Cây',
    signatureTreatEmoji: '💐',
    accentGradient: 'from-amber-100/95 via-pink-50/90 to-emerald-50/95',
    borderClass: 'border-amber-300',
    linkedMinigameOrders: [4, 15, 19, 32],
  },
  {
    id: 'map-05-quang-truong-du-quay-keo-que',
    order: 5,
    name: 'Quảng Trường Đu Quay & Hộp Nhạc',
    emoji: '🎡',
    regionTag: 'Khu Lễ Hội Trung Tâm',
    weatherLabel: '🎇 Pháo Hoa Đường Kính',
    tagline: 'Quảng trường sôi động với vòng đu quay cabin dâu tây, tách trà xoay và đài phun socola.',
    lore: 'Nơi diễn ra lễ hội suốt bốn mùa với tiếng hộp nhạc dây cót ngân vang và những cỗ máy gắp thú bông, gacha trứng đường lấp lánh.',
    landmarks: ['Vòng Đu Quay Mặt Trời', 'Đài Phun Socola Hồng', 'Cung Đường Gacha & Gắp Thú'],
    signatureTreat: 'Táo Đỏ Nhúng Đường Caramel Cốm Màu',
    signatureTreatEmoji: '🍎',
    accentGradient: 'from-fuchsia-100/95 via-rose-50/90 to-amber-50/95',
    borderClass: 'border-fuchsia-300',
    linkedMinigameOrders: [3, 14, 26, 30, 40, 42],
  },
  {
    id: 'map-06-thung-lung-banh-bento-kem-bo',
    order: 6,
    name: 'Thung Lũng Bánh Bento & Đồi Tulip Kem',
    emoji: '🎂',
    regionTag: 'Cao Nguyên Bơ Sữa',
    weatherLabel: '🌷 Nắng Ấm Hương Vani',
    tagline: 'Thung lũng xanh mát ngập tràn tiệm bánh Bento Hàn Quốc và cánh đồng hoa tulip bằng kem bơ.',
    lore: 'Mỗi căn nhà gỗ nhỏ ở đây đều là một lò nướng bánh thơm lừng mùi bơ Pháp, nơi những chiếc bánh bento nhỏ xinh được vẽ tay tỉ mỉ.',
    landmarks: ['Phố Lò Nướng Bento', 'Vườn Tulip Kem Bơ', 'Nhà Kính Bánh Cuộn Dâu'],
    signatureTreat: 'Bánh Bento Kem Bơ Vẽ Gấu Cưng',
    signatureTreatEmoji: '🎂',
    accentGradient: 'from-amber-100/95 via-yellow-50/90 to-rose-50/95',
    borderClass: 'border-amber-300',
    linkedMinigameOrders: [9, 13, 18, 27, 31, 45],
  },
  {
    id: 'map-07-ho-pudding-thach-guong',
    order: 7,
    name: 'Hồ Pudding Caramel & Đảo Thạch Gương',
    emoji: '🍮',
    regionTag: 'Ốc Đảo Ngọt Mát',
    weatherLabel: '🫧 Sương Mát Hương Dừa',
    tagline: 'Mặt hồ trong veo núng nính như thạch gương bao quanh hòn đảo pudding mèo béo mềm mịn.',
    lore: 'Bước chân lên đảo thạch sẽ cảm nhận độ đàn hồi êm ái như nệm mây, xung quanh là các quán kem cuộn và parfait 5 tầng mát lạnh.',
    landmarks: ['Đảo Pudding Mèo Trắng', 'Quầy Parfait Ly Pha Lê', 'Cầu Thạch Trái Cây 7 Màu'],
    signatureTreat: 'Pudding Mèo Béo Sữa Dừa Caramel',
    signatureTreatEmoji: '🍮',
    accentGradient: 'from-orange-100/95 via-amber-50/90 to-pink-50/95',
    borderClass: 'border-orange-300',
    linkedMinigameOrders: [20, 23, 37, 49],
  },
  {
    id: 'map-08-dai-lo-photobooth-ruy-bang',
    order: 8,
    name: 'Đại Lộ Photobooth & Phố Thủ Công Ribbon',
    emoji: '📸',
    regionTag: 'Khu Phố Nghệ Thuật',
    weatherLabel: '✨ Ánh Chớp Kim Tuyến',
    tagline: 'Con phố pastel rực rỡ với hàng chục buồng chụp ảnh 4 tấm, tiệm toploader kem và quầy gói quà.',
    lore: 'Mọi góc phố đều được trang trí bằng nơ ruy băng lụa khổng lồ và gương soi viền kem, nơi lưu giữ hàng ngàn bức ảnh kỷ niệm đẹp nhất.',
    landmarks: ['Studio Photobooth 4 Tấm', 'Xưởng Toploader Kem Bơ', 'Tiệm Gói Hộp Quà Ribbon'],
    signatureTreat: 'Bánh Quy Ngôi Sao Băng Vẽ Kem Đường',
    signatureTreatEmoji: '🌟',
    accentGradient: 'from-rose-100/95 via-fuchsia-50/90 to-purple-50/95',
    borderClass: 'border-rose-300',
    linkedMinigameOrders: [12, 21, 28, 34, 41, 44],
  },
  {
    id: 'map-09-rung-marshmallow-rong-con',
    order: 9,
    name: 'Đồi Marshmallow & Hang Rồng Kẹo Dẻo',
    emoji: '🐉',
    regionTag: 'Vùng Đồi Phía Bắc',
    weatherLabel: '🔥 Lửa Trại Hương Ca Cao',
    tagline: 'Những ngọn đồi trắng hồng êm như gối bông nơi đàn rồng con marshmallow hiền lành sinh sống.',
    lore: 'Đàn rồng con ở đây không phun lửa mà chỉ phun ra bong bóng trái tim và hương kẹo dẻo nướng thơm phức mỗi khi được vuốt ve.',
    landmarks: ['Ổ Rồng Con Marshmallow', 'Trại Nướng Kẹo Bông Đêm', 'Đồi Cỏ Kẹo Bạc Hà'],
    signatureTreat: 'Marshmallow Nướng Kẹp Bánh Quy Socola',
    signatureTreatEmoji: '🍡',
    accentGradient: 'from-purple-100/95 via-pink-50/90 to-rose-50/95',
    borderClass: 'border-purple-300',
    linkedMinigameOrders: [5, 16, 33, 47],
  },
  {
    id: 'map-10-xuong-duong-keo-chi-ho-phach',
    order: 10,
    name: 'Phố Cổ Đường Kéo Chỉ & Kẹo Dalgona',
    emoji: '🍯',
    regionTag: 'Khu Phố Nghệ Nhân',
    weatherLabel: '🏮 Đèn Lồng Đường Kính',
    tagline: 'Khu phố cổ lung linh ánh đèn lồng nơi các nghệ nhân kéo chỉ đường phượng hoàng và khắc kẹo dalgona.',
    lore: 'Hương đường thắng caramel thơm ngào ngạt suốt con dốc đá, nơi từng tác phẩm kẹo đường trong suốt như pha lê được chế tác bằng tay.',
    landmarks: ['Lò Đường Kéo Chỉ Hoàng Kim', 'Quầy Chạm Khắc Dalgona', 'Nhà Máy Kẹo Nổ Popping'],
    signatureTreat: 'Kẹo Đường Kéo Chỉ Phượng Hoàng Vàng',
    signatureTreatEmoji: '🍭',
    accentGradient: 'from-amber-100/95 via-orange-50/90 to-yellow-50/95',
    borderClass: 'border-amber-300',
    linkedMinigameOrders: [8, 25, 43, 48],
  },
  {
    id: 'map-11-vuon-tra-chieu-cong-chua',
    order: 11,
    name: 'Vườn Hồng Tiệc Trà & Nhà Kính Pha Lê',
    emoji: '🫖',
    regionTag: 'Khu Vườn Hoàng Gia',
    weatherLabel: '🌸 Mưa Cánh Hoa Hồng',
    tagline: 'Khu vườn hồng pastel bao quanh nhà kính pha lê với những bàn tiệc trà 3 tầng sang trọng.',
    lore: 'Nơi các nhân vật yêu thích cùng ngồi thưởng thức trà đào mật ong, bánh scone kem clotted và trò chuyện dưới mái vòm hoa hồng.',
    landmarks: ['Nhà Kính Tiệc Trà 3 Tầng', 'Vườn Hoa Ngôn Ngữ Tình Yêu', 'Góc Nước Hoa Giấc Mơ'],
    signatureTreat: 'Khay Trà Chiều Hoàng Gia 3 Tầng',
    signatureTreatEmoji: '🫖',
    accentGradient: 'from-pink-100/95 via-rose-50/90 to-emerald-50/95',
    borderClass: 'border-pink-300',
    linkedMinigameOrders: [15, 18, 27, 39],
  },
  {
    id: 'map-12-cung-duong-sao-bang-konpeito',
    order: 12,
    name: 'Đài Quan Sát Sao Băng Konpeito',
    emoji: '🌠',
    regionTag: 'Đỉnh Trời Ngân Hà',
    weatherLabel: '🌌 Đêm Sao Konpeito Rơi',
    tagline: 'Đài thiên văn nối liền với cầu vồng đêm nơi những cơn mưa kẹo sao Konpeito rơi xuống không ngừng.',
    lore: 'Mỗi ngôi sao băng lướt qua bầu trời Đế Quốc đều kết tinh thành một viên đường Konpeito lấp lánh mang theo lời chúc thành sự thật.',
    landmarks: ['Cầu Mây Hứng Sao Băng', 'Tháp Chuông Chòm Sao Yuumi', 'Rạp Chiếu Phim Ánh Trăng'],
    signatureTreat: 'Hũ Kẹo Sao Băng Konpeito 7 Sắc',
    signatureTreatEmoji: '🌟',
    accentGradient: 'from-indigo-100/95 via-purple-50/90 to-pink-50/95',
    borderClass: 'border-indigo-300',
    linkedMinigameOrders: [10, 24, 36, 41],
  },
  {
    id: 'map-13-lang-mua-dong-qua-cau-tuyet',
    order: 13,
    name: 'Làng Mùa Đông Tuyết Đường & Bánh Gừng',
    emoji: '❄️',
    regionTag: 'Thung Lũng Tuyết Ngọt',
    weatherLabel: '🌨️ Tuyết Bột Đường Vani',
    tagline: 'Ngôi làng phủ tuyết bằng đường bột vani ngọt lịm với những ngôi nhà bánh gừng thắp đèn vàng ấm.',
    lore: 'Không bao giờ lạnh giá, tuyết ở đây mềm và ngọt như kem bông, nơi anh có thể đan khăn len hồng và lắc những quả cầu tuyết kỷ niệm.',
    landmarks: ['Khu Phố Lâu Đài Bánh Gừng', 'Tiệm Đan Khăn & Gấu Bông', 'Xưởng Quả Cầu Tuyết Pha Lê'],
    signatureTreat: 'Cacao Nóng Kem Tuyết & Bánh Gừng Mật Ong',
    signatureTreatEmoji: '🍪',
    accentGradient: 'from-sky-100/95 via-indigo-50/90 to-rose-50/95',
    borderClass: 'border-sky-300',
    linkedMinigameOrders: [6, 12, 37, 45],
  },
  {
    id: 'map-14-ga-tau-keo-ngot-xuyen-may',
    order: 14,
    name: 'Ga Tàu Lửa Kẹo Ngọt Xuyên Mây',
    emoji: '🚂',
    regionTag: 'Trục Giao Thông Cầu Vồng',
    weatherLabel: '🌈 Cầu Vồng Đôi Rực Rỡ',
    tagline: 'Nhà ga cổ tích với đường ray bằng kẹo cam thảo và đoàn tàu bánh quy chạy vòng quanh 15 bản đồ.',
    lore: 'Chỉ cần bước lên toa tàu bọc nhung hồng, đoàn tàu sẽ đưa Chủ Tiệm đi dạo qua toàn bộ các thắng cảnh đẹp nhất của Đế Quốc Kẹo Cầu Vồng.',
    landmarks: ['Sân Ga Đồng Hồ Kẹo Mút', 'Đường Ray Cầu Vồng Trên Không', 'Toa Tàu Trà Sữa Hoàng Gia'],
    signatureTreat: 'Vé Tàu Socola Vàng & Trà Sữa Hoàng Kim',
    signatureTreatEmoji: '🧋',
    accentGradient: 'from-amber-100/95 via-rose-50/90 to-sky-50/95',
    borderClass: 'border-amber-300',
    linkedMinigameOrders: [19, 36, 38, 39],
  },
  {
    id: 'map-15-dao-kho-bau-vuong-mien-duong',
    order: 15,
    name: 'Đảo Kho Báu Vương Miện Pha Lê Đường',
    emoji: '👑',
    regionTag: 'Thánh Địa Tối Thượng',
    weatherLabel: '✨ Hào Quang Kim Tuyến Vàng',
    tagline: 'Hòn đảo bí mật dành riêng cho Chủ Tiệm nơi cất giữ Rương Báu Hoàng Gia và Vương Miện Đường Kính.',
    lore: 'Chỉ mở cổng khi có dấu ấn của Chủ Tiệm, hòn đảo quy tụ những viên kim cương đường isomalt quý hiếm nhất và kho báu ngọt ngào vô tận.',
    landmarks: ['Đền Vương Miện Đường Pha Lê', 'Hầm Rương Báu Hoàng Gia', 'Đài Ước Nguyện Cầu Vồng Tối Thượng'],
    signatureTreat: 'Vương Miện Đường Pha Lê Đính Ngọc Hồng',
    signatureTreatEmoji: '👑',
    accentGradient: 'from-rose-100/95 via-amber-100/90 to-purple-100/95',
    borderClass: 'border-rose-400',
    linkedMinigameOrders: [17, 34, 38, 46],
  },
];

function build50Minigames(
  zoneId: PrivateCornerZoneId,
  rawList: typeof DIARY_50_RAW
): PrivateSweetMinigameItem[] {
  return rawList.map((item, idx) => {
    const order = idx + 1;
    return {
      id: `${zoneId}-sweet-mg-${String(order).padStart(2, '0')}`,
      order,
      title: item.title,
      emoji: item.emoji,
      category: item.category,
      gameType: item.gameType,
      desc: item.desc,
      stepLabels: item.stepLabels,
      sweetQuote: item.sweetQuote,
      rewardDream: 380 + (idx % 7) * 20,
      rewardCandy: 165 + (idx % 5) * 10,
      rewardStar: 165 + (idx % 5) * 10,
      rewardExp: 360 + (idx % 6) * 15,
    };
  });
}

export const PRIVATE_CORNER_50_MINIGAMES: Record<
  PrivateCornerZoneId,
  PrivateSweetMinigameItem[]
> = {
  'nhat-ky-chu-tiem': build50Minigames('nhat-ky-chu-tiem', DIARY_50_RAW),
  'de-quoc-keo-cau-vong': build50Minigames('de-quoc-keo-cau-vong', EMPIRE_50_RAW),
  'rung-nam-pha-le': build50Minigames('rung-nam-pha-le', MUSHROOM_50_RAW),
};

interface PrivateProgressRecord {
  completedMinigames: Record<string, number>;
  exploredMaps: Record<string, number>;
}

const PROGRESS_STORAGE_KEY_PREFIX = 'tbgm_private_sweet_arcade_v1_';

function loadZoneProgress(zoneId: PrivateCornerZoneId): PrivateProgressRecord {
  try {
    const raw = window.localStorage.getItem(`${PROGRESS_STORAGE_KEY_PREFIX}${zoneId}`);
    if (!raw) return { completedMinigames: {}, exploredMaps: {} };
    const parsed = JSON.parse(raw);
    return {
      completedMinigames:
        parsed && typeof parsed.completedMinigames === 'object' && parsed.completedMinigames
          ? parsed.completedMinigames
          : {},
      exploredMaps:
        parsed && typeof parsed.exploredMaps === 'object' && parsed.exploredMaps
          ? parsed.exploredMaps
          : {},
    };
  } catch {
    return { completedMinigames: {}, exploredMaps: {} };
  }
}

function saveZoneProgress(zoneId: PrivateCornerZoneId, next: PrivateProgressRecord) {
  try {
    const key = `${PROGRESS_STORAGE_KEY_PREFIX}${zoneId}`;
    window.localStorage.setItem(key, JSON.stringify(next));
    notifyLocalModuleMutated(key);
  } catch {
    // ignore storage quota errors
  }
}

export interface PrivateSweetMinigamesSectionProps {
  zoneId: PrivateCornerZoneId;
  zoneTitle: string;
  zoneBadgeLabel?: string;
  includeEmpireMaps?: boolean;
  initialViewMode?: 'minigames' | 'maps';
  onGrantReward: (params: {
    label: string;
    emojis: string[];
    dream: number;
    candy: number;
    star: number;
    exp: number;
  }) => void;
}

export const PrivateSweetMinigamesSection: React.FC<PrivateSweetMinigamesSectionProps> = ({
  zoneId,
  zoneTitle,
  zoneBadgeLabel,
  includeEmpireMaps = false,
  initialViewMode = 'minigames',
  onGrantReward,
}) => {
  const minigames = useMemo(() => PRIVATE_CORNER_50_MINIGAMES[zoneId] || [], [zoneId]);
  const [progress, setProgress] = useState<PrivateProgressRecord>(() => loadZoneProgress(zoneId));
  const [subTab, setSubTab] = useState<'minigames' | 'maps'>(
    includeEmpireMaps ? initialViewMode : 'minigames'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAllGames, setShowAllGames] = useState<boolean>(false);

  // Active Minigame Interactive Modal State
  const [activeGame, setActiveGame] = useState<PrivateSweetMinigameItem | null>(null);
  const [completedSteps, setCompletedSteps] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [sweetMeter, setSweetMeter] = useState<number>(0);
  const [justFinishedGame, setJustFinishedGame] = useState<boolean>(false);

  // Active Map Explorer State (for Rainbow Candy Empire 15 mini-maps)
  const [activeMap, setActiveMap] = useState<RainbowEmpireMiniMap | null>(null);
  const [checkedLandmarks, setCheckedLandmarks] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);

  useEffect(() => {
    const sync = () => setProgress(loadZoneProgress(zoneId));
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [zoneId]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    minigames.forEach((m) => set.add(m.category));
    return ['all', ...Array.from(set)];
  }, [minigames]);

  const filteredMinigames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return minigames.filter((m) => {
      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.desc.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        String(m.order) === q.replace('#', '')
      );
    });
  }, [minigames, selectedCategory, searchQuery]);

  const visibleMinigames = useMemo(() => {
    if (showAllGames || selectedCategory !== 'all' || searchQuery.trim().length > 0) {
      return filteredMinigames;
    }
    return filteredMinigames.slice(0, 24);
  }, [filteredMinigames, showAllGames, selectedCategory, searchQuery]);

  const completedGameCount = useMemo(
    () => minigames.filter((m) => (progress.completedMinigames[m.id] || 0) > 0).length,
    [minigames, progress.completedMinigames]
  );

  const exploredMapCount = useMemo(
    () =>
      RAINBOW_EMPIRE_15_MINI_MAPS.filter((mp) => (progress.exploredMaps[mp.id] || 0) > 0).length,
    [progress.exploredMaps]
  );

  const handleOpenGame = (game: PrivateSweetMinigameItem) => {
    setActiveGame(game);
    setCompletedSteps([false, false, false]);
    setSweetMeter(0);
    setJustFinishedGame(false);
    bakeryAudio.playChime(783.99);
  };

  const handleStepClick = (idx: 0 | 1 | 2) => {
    if (!activeGame) return;
    const nextSteps: [boolean, boolean, boolean] = [...completedSteps] as [
      boolean,
      boolean,
      boolean,
    ];
    if (!nextSteps[idx]) {
      nextSteps[idx] = true;
      setCompletedSteps(nextSteps);
      const count = nextSteps.filter(Boolean).length;
      setSweetMeter(Math.min(100, count * 34));
      bakeryAudio.playChime(659.25 + idx * 110);

      if (count === 3 && !justFinishedGame) {
        completeActiveMinigame(activeGame);
      }
    }
  };

  const completeActiveMinigame = (game: PrivateSweetMinigameItem) => {
    setCompletedSteps([true, true, true]);
    setSweetMeter(100);
    setJustFinishedGame(true);

    const nextProgress: PrivateProgressRecord = {
      ...progress,
      completedMinigames: {
        ...progress.completedMinigames,
        [game.id]: (progress.completedMinigames[game.id] || 0) + 1,
      },
    };
    setProgress(nextProgress);
    saveZoneProgress(zoneId, nextProgress);

    bakeryAudio.playSparkleMagicChime();
    triggerSweetHarvestEffect({ emojis: [game.emoji, '💖', '✨', '🍬'], isBulk: false });
    onGrantReward({
      label: `Hoàn thành Minigame #${game.order} "${game.title}"`,
      emojis: [game.emoji, '💖', '✨'],
      dream: game.rewardDream,
      candy: game.rewardCandy,
      star: game.rewardStar,
      exp: game.rewardExp,
    });
  };

  const handleOpenMap = (mp: RainbowEmpireMiniMap) => {
    setActiveMap(mp);
    setCheckedLandmarks([false, false, false]);
    bakeryAudio.playChime(880);
  };

  const handleClaimMapExploration = (mp: RainbowEmpireMiniMap) => {
    setCheckedLandmarks([true, true, true]);
    const nextProgress: PrivateProgressRecord = {
      ...progress,
      exploredMaps: {
        ...progress.exploredMaps,
        [mp.id]: (progress.exploredMaps[mp.id] || 0) + 1,
      },
    };
    setProgress(nextProgress);
    saveZoneProgress(zoneId, nextProgress);

    bakeryAudio.playSparkleMagicChime();
    triggerSweetHarvestEffect({
      emojis: [mp.emoji, mp.signatureTreatEmoji, '🌈', '✨'],
      isBulk: false,
    });
    onGrantReward({
      label: `Khám phá Map #${mp.order} "${mp.name}" & nhận ${mp.signatureTreat}`,
      emojis: [mp.emoji, mp.signatureTreatEmoji, '🌈'],
      dream: 480,
      candy: 195,
      star: 195,
      exp: 400,
    });
  };

  return (
    <section className="rounded-3xl p-4 sm:p-6 bg-gradient-to-br from-rose-50/95 via-pink-50/92 to-purple-50/95 border-2 border-rose-300/90 shadow-md space-y-5 tbgm-permanent-black">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-rose-200/80 pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[11px] font-extrabold">
              <Crown className="w-3.5 h-3.5 text-amber-600" />
              <span>{zoneBadgeLabel || 'ĐỘC QUYỀN CHỦ TIỆM · ĐÃ KHÓA BẢO MẬT'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-[11px] font-extrabold">
              <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
              <span>50 Minigame Siêu Đáng Yêu Ngọt Ngào</span>
            </span>
            {includeEmpireMaps && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 border border-purple-300 text-[11px] font-extrabold">
                <MapPin className="w-3 h-3 text-purple-700" />
                <span>15 Map Nhỏ Đế Quốc Cầu Vồng</span>
              </span>
            )}
          </div>
          <h3 className="font-display font-bold text-lg sm:text-2xl flex items-center gap-2">
            <span>🎀</span>
            <span>
              {includeEmpireMaps
                ? `Thế Giới 15 Map Nhỏ & 50 Minigame Ngọt Ngào — ${zoneTitle}`
                : `Kho 50 Minigame Siêu Đáng Yêu Ngọt Ngào — ${zoneTitle}`}
            </span>
          </h3>
          <p className="text-xs sm:text-sm font-semibold opacity-85">
            Chạm vào từng minigame để thực hiện 3 bước tương tác đáng yêu (hoặc hoàn thành nhanh 1
            chạm) và nhận trọn bộ thưởng Dream · Candy · Star · EXP!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="px-3.5 py-2 rounded-2xl bg-white/90 border border-rose-300 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-2xs">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>
              Đã chơi: {completedGameCount}/{minigames.length} game
            </span>
          </div>
          {includeEmpireMaps && (
            <div className="px-3.5 py-2 rounded-2xl bg-white/90 border border-purple-300 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-2xs">
              <MapPin className="w-4 h-4 text-purple-600" />
              <span>Đã mở: {exploredMapCount}/15 Map</span>
            </div>
          )}
        </div>
      </div>

      {/* Mode Switcher when Rainbow Candy Empire includes 15 Mini-Maps */}
      {includeEmpireMaps && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('maps')}
            className={`h-10 px-4 rounded-2xl text-xs sm:text-sm font-extrabold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === 'maps'
                ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white border-transparent shadow-sm'
                : 'bg-white/90 border-rose-300 hover:border-rose-500'
            }`}
          >
            <span>🗺️ Bản Đồ 15 Map Nhỏ Đế Quốc ({exploredMapCount}/15)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('minigames')}
            className={`h-10 px-4 rounded-2xl text-xs sm:text-sm font-extrabold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === 'minigames'
                ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 text-white border-transparent shadow-sm'
                : 'bg-white/90 border-rose-300 hover:border-rose-500'
            }`}
          >
            <span>🍬 50 Minigame Siêu Đáng Yêu Ngọt Ngào ({completedGameCount}/50)</span>
          </button>
        </div>
      )}

      {/* VIEW 1: 15 MINI-MAPS OF RAINBOW CANDY EMPIRE */}
      {includeEmpireMaps && subTab === 'maps' ? (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-white/85 border border-purple-200 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span>
              🌈 <strong>Bản Đồ 15 Vùng Đất Nhỏ Đế Quốc Kẹo Cầu Vồng:</strong> Chạm vào bất kỳ map
              nhỏ nào để du ngoạn 3 địa danh nổi bật, thưởng thức món bánh kẹo đặc sản và mở nhanh
              các minigame gắn liền với vùng đất đó!
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {RAINBOW_EMPIRE_15_MINI_MAPS.map((mp) => {
              const visitCount = progress.exploredMaps[mp.id] || 0;
              return (
                <div
                  key={mp.id}
                  onClick={() => handleOpenMap(mp)}
                  className={`rounded-3xl p-4 sm:p-5 bg-gradient-to-br ${mp.accentGradient} border-2 ${mp.borderClass} hover:border-rose-500 hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-3.5 shadow-xs`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-12 h-12 rounded-2xl bg-white/90 border border-rose-200 flex items-center justify-center text-2xl shadow-2xs shrink-0">
                          {mp.emoji}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full bg-white/90 border border-rose-200 text-[10px] font-extrabold">
                              MAP #{String(mp.order).padStart(2, '0')}
                            </span>
                            <span className="text-[10px] font-extrabold opacity-75">
                              {mp.regionTag}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-base leading-snug mt-0.5">
                            {mp.name}
                          </h4>
                        </div>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 border border-black/10 text-[11px] font-bold">
                      <span>{mp.weatherLabel}</span>
                    </div>

                    <p className="text-xs font-semibold leading-relaxed opacity-90">{mp.tagline}</p>

                    <div className="space-y-1 pt-0.5">
                      <div className="text-[11px] font-extrabold opacity-80">
                        📍 3 Thắng cảnh trong map:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {mp.landmarks.map((lm) => (
                          <span
                            key={lm}
                            className="px-2 py-0.5 rounded-lg bg-white/85 border border-rose-200/80 text-[10px] font-bold"
                          >
                            ✦ {lm}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-black/10 flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="inline-flex items-center gap-1 truncate">
                      <span>{mp.signatureTreatEmoji}</span>
                      <span className="truncate">{mp.signatureTreat}</span>
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/90 border border-rose-300 shrink-0">
                      {visitCount > 0 ? `Đã ghé (${visitCount}) ✨` : 'Du ngoạn →'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* VIEW 2: 50 SWEET CUTE MINIGAMES */
        <div className="space-y-4">
          {/* Category Filter + Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`h-9 px-3.5 rounded-full text-xs font-extrabold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-rose-500 text-white border-rose-600 shadow-2xs'
                        : 'bg-white/90 border-rose-200 hover:border-rose-400'
                    }`}
                  >
                    {cat === 'all' ? `🌟 Tất cả (${minigames.length})` : cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm trong 50 minigame ngọt ngào..."
                className="w-full h-9 pl-9 pr-3.5 rounded-full bg-white/90 border border-rose-300 text-xs font-bold focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* 50 Minigame Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {visibleMinigames.map((mg) => {
              const plays = progress.completedMinigames[mg.id] || 0;
              return (
                <div
                  key={mg.id}
                  onClick={() => handleOpenGame(mg)}
                  className="rounded-2xl p-4 bg-white/90 hover:bg-white border-2 border-rose-200/90 hover:border-rose-400 transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-3 shadow-2xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-2xl shrink-0">
                        {mg.emoji}
                      </div>
                      <div className="flex items-center gap-1">
                        {plays > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-[10px] font-extrabold text-emerald-900">
                            ✓ {plays} lần
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 border border-rose-200 text-[10px] font-extrabold">
                          #{String(mg.order).padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-700">
                        {mg.category}
                      </span>
                      <h4 className="font-display font-bold text-sm leading-snug mt-0.5 line-clamp-2">
                        {mg.title}
                      </h4>
                      <p className="text-[11px] font-medium opacity-80 mt-1 line-clamp-2 leading-relaxed">
                        {mg.desc}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-rose-100 flex items-center justify-between text-[11px] font-extrabold">
                    <span className="inline-flex items-center gap-1 text-amber-700">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />+{mg.rewardDream}{' '}
                      Dream · +{mg.rewardExp} EXP
                    </span>
                    <span className="text-rose-600 inline-flex items-center gap-0.5">
                      <Play className="w-3 h-3 fill-current" />
                      <span>Chơi</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredMinigames.length > visibleMinigames.length && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setShowAllGames(true)}
                className="h-10 px-6 rounded-full bg-white hover:bg-rose-100 border-2 border-rose-400 font-display font-extrabold text-xs sm:text-sm shadow-xs cursor-pointer"
              >
                Xem trọn bộ {filteredMinigames.length} Minigame Siêu Đáng Yêu (+
                {filteredMinigames.length - visibleMinigames.length} game còn lại) ✨
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: PLAY SWEET MINIGAME INTERACTIVE MODAL */}
      {activeGame && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60"
          onClick={() => setActiveGame(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-white via-rose-50 to-pink-50 border-2 border-rose-300 shadow-2xl space-y-4 relative tbgm-permanent-black"
          >
            <div className="flex items-start justify-between gap-3 border-b border-rose-200 pb-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-rose-100 border-2 border-rose-300 flex items-center justify-center text-3xl shrink-0 shadow-2xs">
                  {activeGame.emoji}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-rose-200/80 text-[10px] font-extrabold">
                      MINIGAME #{String(activeGame.order).padStart(2, '0')}/50
                    </span>
                    <span className="text-[11px] font-extrabold text-rose-700">
                      {activeGame.category}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg leading-snug mt-0.5">
                    {activeGame.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="w-8 h-8 rounded-full bg-rose-100 border border-rose-300 hover:bg-rose-200 flex items-center justify-center font-bold cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <p className="text-xs sm:text-sm font-semibold leading-relaxed">{activeGame.desc}</p>

            {/* Sweet Progress Meter */}
            <div className="space-y-1.5 bg-white/85 p-3.5 rounded-2xl border border-rose-200">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span>🍓 Độ Ngọt Hoàn Thiện:</span>
                <span className="text-rose-600">{sweetMeter}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-rose-100 overflow-hidden border border-rose-200">
                <div
                  className="h-full bg-gradient-to-r from-pink-400 via-rose-500 to-amber-400 transition-all duration-300"
                  style={{ width: `${sweetMeter}%` }}
                />
              </div>
            </div>

            {/* 3 Interactive Cute Steps */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold">
                ✨ Chạm lần lượt 3 bước đáng yêu bên dưới (hoặc bấm Hoàn thành nhanh):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {activeGame.stepLabels.map((stepText, idx) => {
                  const done = completedSteps[idx as 0 | 1 | 2];
                  return (
                    <button
                      key={stepText}
                      type="button"
                      onClick={() => handleStepClick(idx as 0 | 1 | 2)}
                      className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                        done
                          ? 'bg-emerald-50 border-emerald-400 shadow-2xs'
                          : 'bg-white hover:bg-rose-50 border-rose-200 hover:border-rose-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold">
                        <span>Bước {idx + 1}</span>
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                        )}
                      </div>
                      <div className="text-xs font-bold leading-snug">{stepText}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sweet Quote & Reward Box */}
            <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-300 space-y-1.5">
              <div className="text-xs italic font-bold">“{activeGame.sweetQuote}”</div>
              <div className="text-[11px] font-extrabold flex flex-wrap items-center gap-2 pt-1 border-t border-amber-200/80">
                <Gift className="w-3.5 h-3.5 text-rose-600" />
                <span>
                  Thưởng: +{activeGame.rewardDream} Dream · +{activeGame.rewardCandy} Candy · +
                  {activeGame.rewardStar} Star · +{activeGame.rewardExp} EXP
                </span>
              </div>
            </div>

            {justFinishedGame && (
              <div className="p-3 rounded-2xl bg-emerald-100/90 border-2 border-emerald-400 text-xs font-extrabold text-center">
                🎉 Tuyệt vời! Anh đã hoàn thành "{activeGame.title}" và nhận đầy đủ phần thưởng ngọt
                ngào!
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCompletedSteps([false, false, false]);
                  setSweetMeter(0);
                  setJustFinishedGame(false);
                }}
                className="h-10 px-4 rounded-2xl bg-white border border-rose-300 hover:bg-rose-50 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Chơi lại</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => completeActiveMinigame(activeGame)}
                  className="h-10 px-5 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Wand2 className="w-4 h-4" />
                  <span>
                    {justFinishedGame ? 'Nhận Thưởng Thêm Lần Nữa ✨' : 'Hoàn Thành & Nhận Quà Ngay ✨'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EXPLORE MINI-MAP MODAL (15 MAPS OF RAINBOW CANDY EMPIRE) */}
      {activeMap && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60"
          onClick={() => setActiveMap(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full max-h-[88vh] overflow-y-auto rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-white via-pink-50 to-amber-50 border-2 border-rose-300 shadow-2xl space-y-4 relative tbgm-permanent-black"
          >
            <div className="flex items-start justify-between gap-3 border-b border-rose-200 pb-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-white border-2 border-rose-300 flex items-center justify-center text-3xl shrink-0 shadow-2xs">
                  {activeMap.emoji}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-rose-200/80 text-[10px] font-extrabold">
                      MAP #{String(activeMap.order).padStart(2, '0')}/15
                    </span>
                    <span className="text-[11px] font-extrabold text-purple-800">
                      {activeMap.regionTag}
                    </span>
                    <span className="text-[11px] font-bold opacity-80">
                      {activeMap.weatherLabel}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-xl leading-snug mt-0.5">
                    {activeMap.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveMap(null)}
                className="w-8 h-8 rounded-full bg-rose-100 border border-rose-300 hover:bg-rose-200 flex items-center justify-center font-bold cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <p className="text-xs sm:text-sm font-semibold leading-relaxed">{activeMap.lore}</p>

            {/* 3 Interactive Landmarks */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold">
                📍 Điểm check-in trong bản đồ (chạm để ghé thăm từng điểm):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {activeMap.landmarks.map((lm, idx) => {
                  const visited = checkedLandmarks[idx as 0 | 1 | 2];
                  return (
                    <button
                      key={lm}
                      type="button"
                      onClick={() => {
                        const next: [boolean, boolean, boolean] = [...checkedLandmarks] as [
                          boolean,
                          boolean,
                          boolean,
                        ];
                        next[idx as 0 | 1 | 2] = true;
                        setCheckedLandmarks(next);
                        bakeryAudio.playChime(740 + idx * 90);
                      }}
                      className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        visited
                          ? 'bg-emerald-50 border-emerald-400'
                          : 'bg-white hover:bg-rose-50 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold mb-1">
                        <span>Điểm #{idx + 1}</span>
                        {visited ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        )}
                      </div>
                      <div className="text-xs font-bold leading-snug">{lm}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Signature Treat */}
            <div className="p-3.5 rounded-2xl bg-white/90 border border-rose-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{activeMap.signatureTreatEmoji}</span>
                <div>
                  <div className="text-[10px] font-extrabold uppercase text-rose-700">
                    Đặc sản vùng đất
                  </div>
                  <div className="text-xs sm:text-sm font-bold">{activeMap.signatureTreat}</div>
                </div>
              </div>
              <span className="text-[11px] font-extrabold text-amber-700 shrink-0">
                +480 Dream · +400 EXP
              </span>
            </div>

            {/* Linked Minigames inside this Map */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold">
                🎮 Minigame ngọt ngào tại vùng đất này (chạm để mở chơi ngay):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeMap.linkedMinigameOrders.map((orderNum) => {
                  const mg = minigames.find((g) => g.order === orderNum);
                  if (!mg) return null;
                  return (
                    <button
                      key={mg.id}
                      type="button"
                      onClick={() => {
                        setActiveMap(null);
                        handleOpenGame(mg);
                      }}
                      className="p-2.5 rounded-2xl bg-white hover:bg-rose-50 border border-rose-200 hover:border-rose-400 text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">{mg.emoji}</span>
                        <span className="text-xs font-bold truncate">
                          #{mg.order}. {mg.title}
                        </span>
                      </div>
                      <Play className="w-3.5 h-3.5 text-rose-500 shrink-0 fill-current" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleClaimMapExploration(activeMap)}
                className="h-10 px-5 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>Check-in Map &amp; Nhận Đặc Sản (+480 Dream · +400 EXP) ✨</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
