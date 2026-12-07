import React, { useMemo, useState } from 'react';
import { Lock, Unlock, Crown, ArrowLeft, Star, Search, Sparkles, Copy } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { triggerSweetHarvestEffect } from '../../utils/confetti';
import type { EntertainmentState } from '../../types';
import { PrivateSweetMinigamesSection } from './PrivateSweetMinigamesSection';

const LOCK_SCREEN_BG = '/assets/aistudio/28874ad2bb8f8db4e3a1050a77c34105_b5138d79.jpg';
const UNLOCKED_FEATURES_BG = '/assets/aistudio/49d013e380225cf5a950fea0d6e1f672_f43908f5.jpg';

export type MushroomGroupKey = 'origin' | 'sweet' | 'horror' | 'creepy-cute';

interface MushroomFeature {
  id: number;
  name: string;
  emoji: string;
  category: string;
  group: MushroomGroupKey;
  desc: string;
  interactiveActionLabel?: string;
  interactiveResultText?: string;
  expReward: number;
}

const EMOJIS = ['🍄', '🌸', '💎', '⭐', '🧚‍♀️', '🔮', '🎀', '🍬', '🌙', '🦋', '🌟', '🧁'];
const CATEGORIES = [
  'Nấm Phép Thuật',
  'Bào Tử Ngân Hà',
  'Hồ Pha Lê',
  'Giai Điệu Thần Tiên',
  'Kho Báu Riêng Tư',
];
const TITLES = [
  'Nấm Pha Lê Phát Sáng 7 Màu',
  'Bào Tử Thức Tỉnh Ngân Hà',
  'Hồ Nước Tiên Tri Kẹo Dẻo',
  'Vườn Hoa Nấm Nhảy Múa Lofi',
  'Cổng Không Gian Sương Mù Pha Lê',
  'Gối Ôm Mây Hồng Bồng Bềnh',
  'Hũ Lưu Trữ Tâm Sự Ẩn Giấu',
  'Đài Phun Nước Bột Kim Tuyến',
  'Cầu Treo Sợi Tơ Nhện Pha Lê',
  'Chuông Gió Pha Lê Hoàng Gia',
  'Cây Thần Tưới Nước Tự Động',
  'Đèn Lồng Đom Đóm Phép Thuật',
  'Ghế Xích Đu Mây Sao Băng',
  'Hộp Nhạc Giai Điệu Vĩnh Hằng',
  'Bình Tinh Chất Ánh Trăng Non',
  'Quả Cầu Thủy Tinh Ký Ức',
  'Góc Thưởng Trà Chiều Tĩnh Lặng',
  'Thảm Hoa Nhung Năng Lượng Mới',
  'Đài Quan Sát Tinh Tú Đêm',
  'Gậy Phép Biểu Đồ May Mắn',
  'Huy Hiệu Độc Quyền Chủ Tiệm',
  'Rương Báu Cổ Đại Ngàn Năm',
  'Bức Tường Kỷ Niệm Pha Lê',
  'Suối Nguồn Cảm Hứng Vô Tận',
];

const SWEET_CUTE_MUSHROOM_IDEAS: MushroomFeature[] = [
  {
    id: 25,
    name: 'Tiệm Nơ Hồng Cài Tóc Đôi',
    emoji: '🎀',
    category: 'Kho Báu Riêng Tư',
    group: 'sweet',
    desc: 'Idea ngọt ngào #25: Chọn cặp nơ lụa pastel đồng điệu để cài lên tóc, lưu giữ lời hứa dễ thương mỗi khi đi dạo cùng nhau.',
    expReward: 1550,
  },
  {
    id: 26,
    name: 'Bữa Sáng Bánh Mì Kẹp Dâu Kem',
    emoji: '🍓',
    category: 'Hồ Pha Lê',
    group: 'sweet',
    desc: 'Idea ngọt ngào #26: Góc bếp sáng sớm thơm lừng mùi bơ sữa, cùng chuẩn bị chiếc sandwich kẹp dâu tây tươi mọng hình trái tim.',
    expReward: 1600,
  },
  {
    id: 27,
    name: 'Hũ Giấy Nhắn Khen Ngợi Mỗi Ngày',
    emoji: '💌',
    category: 'Kho Báu Riêng Tư',
    group: 'sweet',
    desc: 'Idea ngọt ngào #27: Mỗi ngày rút một mẩu giấy nhỏ viết những lời khen ấm áp và ngọt lịm dành riêng cho chủ tiệm đáng yêu.',
    expReward: 1650,
  },
  {
    id: 28,
    name: 'Góc Ôm Gấu Bông Ngủ Trưa',
    emoji: '🧸',
    category: 'Giai Điệu Thần Tiên',
    group: 'sweet',
    desc: 'Idea ngọt ngào #28: Chiếc giường mây mềm mại phủ đầy thú bông tròn vo, bật bản nhạc hộp du dương để ngủ một giấc thật ngon.',
    expReward: 1700,
  },
  {
    id: 29,
    name: 'Tắm Nắng Bong Bóng Xà Phòng',
    emoji: '🫧',
    category: 'Bào Tử Ngân Hà',
    group: 'sweet',
    desc: 'Idea ngọt ngào #29: Thổi hàng trăm quả bong bóng cầu vồng bay lơ lửng giữa rừng nấm nắng vàng, chạm nhẹ là tỏa hương kẹo bông gòn.',
    expReward: 1750,
  },
  {
    id: 30,
    name: 'Khay Cupcake Chữ Cái Bí Mật',
    emoji: '🧁',
    category: 'Nấm Phép Thuật',
    group: 'sweet',
    desc: 'Idea ngọt ngào #30: Tự tay bắt kem bơ hình bông hoa nhỏ xíu và ghép dòng chữ nhắn gửi yêu thương lên từng chiếc cupcake.',
    expReward: 1800,
  },
  {
    id: 31,
    name: 'Vườn Hoa Tulip Biết Cười',
    emoji: '🌷',
    category: 'Nấm Phép Thuật',
    group: 'sweet',
    desc: 'Idea ngọt ngào #31: Những bông hoa tulip màu hồng phấn khẽ rung rinh mỗi khi anh ghé thăm, bung nở cánh hoa thả tim rực rỡ.',
    expReward: 1850,
  },
  {
    id: 32,
    name: 'Quầy Sữa Dâu Ấm Lắc Kem Tươi',
    emoji: '🥛',
    category: 'Hồ Pha Lê',
    group: 'sweet',
    desc: 'Idea ngọt ngào #32: Ly sữa dâu hồng pastel nóng ấm phủ lớp bọt kem mịn như mây, rắc thêm cốm sao lấp lánh cực chiều chuộng.',
    expReward: 1900,
  },
  {
    id: 33,
    name: 'Góc Photobooth Tai Thỏ Pastel',
    emoji: '📸',
    category: 'Kho Báu Riêng Tư',
    group: 'sweet',
    desc: 'Idea ngọt ngào #33: Chụp ngay những khung ảnh kỷ niệm siêu cưng với phụ kiện tai thỏ, má hồng đào và sticker trái tim bay bổng.',
    expReward: 1950,
  },
  {
    id: 34,
    name: 'Đèn Ngủ Đám Mây Kể Chuyện Cổ Tích',
    emoji: '🌙',
    category: 'Giai Điệu Thần Tiên',
    group: 'sweet',
    desc: 'Idea ngọt ngào #34: Ánh sáng vàng dịu êm chiếu rọi trần phòng thành bầu trời sao, thủ thỉ những câu chuyện cổ tích ngọt ngào trước giờ đi ngủ.',
    expReward: 2000,
  },
  {
    id: 35,
    name: 'Chuỗi Vòng Tay Hạt Cườm Đôi',
    emoji: '🍒',
    category: 'Kho Báu Riêng Tư',
    group: 'sweet',
    desc: 'Idea ngọt ngào #35: Xâu những hạt pha lê trong veo kết hợp charm quả anh đào và mặt trăng nhỏ làm kỷ vật gắn kết riêng tư.',
    expReward: 2050,
  },
  {
    id: 36,
    name: 'Tháp Bánh Kếch Mật Ong Ngàn Lớp',
    emoji: '🥞',
    category: 'Nấm Phép Thuật',
    group: 'sweet',
    desc: 'Idea ngọt ngào #36: Những chiếc pancake mềm xốp xếp chồng lên nhau, rưới mật ong hoa rừng vàng óng và đặt thêm viên kem vani tan chảy.',
    expReward: 2100,
  },
  {
    id: 37,
    name: 'Đàn Thỏ Bông Đuổi Bắt Ánh Nắng',
    emoji: '🐇',
    category: 'Bào Tử Ngân Hà',
    group: 'sweet',
    desc: 'Idea ngọt ngào #37: Những chú thỏ tuyết lông xù nhảy tung tăng trên thảm cỏ pha lê, luôn chạy lại dụi đầu vào tay mỗi khi anh gọi tên.',
    expReward: 2150,
  },
  {
    id: 38,
    name: 'Giai Điệu Mưa Rơi Trên Mái Kính',
    emoji: '🎵',
    category: 'Giai Điệu Thần Tiên',
    group: 'sweet',
    desc: 'Idea ngọt ngào #38: Lắng nghe tiếng mưa lofi nhẹ nhàng hòa cùng tiếng chuông gió thủy tinh, uống ngụm trà đào cam sả thanh mát.',
    expReward: 2200,
  },
  {
    id: 39,
    name: 'Lọ Mật Ong Sao Mai May Mắn',
    emoji: '🍯',
    category: 'Hồ Pha Lê',
    group: 'sweet',
    desc: 'Idea ngọt ngào #39: Thu thập giọt mật tinh khiết từ hoa sương mai để tiếp thêm năng lượng vui vẻ và dịu dàng suốt cả ngày dài.',
    expReward: 2250,
  },
  {
    id: 40,
    name: 'Đôi Cánh Bướm Đêm Lấp Lánh',
    emoji: '🪽',
    category: 'Bào Tử Ngân Hà',
    group: 'sweet',
    desc: 'Idea ngọt ngào #40: Khoác lên đôi cánh bướm pha lê mỏng manh phát sáng nhẹ, dạo bước trên con đường rải đầy cánh hoa anh đào.',
    expReward: 2300,
  },
  {
    id: 41,
    name: 'Xiên Kẹo Dẻo Dango Ba Màu',
    emoji: '🍡',
    category: 'Hồ Pha Lê',
    group: 'sweet',
    desc: 'Idea ngọt ngào #41: Thưởng thức xiên bánh dẻo hồng trắng xanh mềm mịn ngọt thanh dưới ánh đèn lồng giấy ấm áp.',
    expReward: 2350,
  },
  {
    id: 42,
    name: 'Khăn Choàng Cổ Mùa Đông Ấm Áp',
    emoji: '🧣',
    category: 'Kho Báu Riêng Tư',
    group: 'sweet',
    desc: 'Idea ngọt ngào #42: Quấn chung một chiếc khăn len dài mềm mượt trong buổi tối se lạnh, chia sẻ hơi ấm ngọt ngào không rời.',
    expReward: 2400,
  },
  {
    id: 43,
    name: 'Vòng Hoa Đội Đầu Nàng Tiên Nấm',
    emoji: '🌺',
    category: 'Nấm Phép Thuật',
    group: 'sweet',
    desc: 'Idea ngọt ngào #43: Kết những bông hoa cúc dại và nụ hồng baby thành chiếc vương miện xinh xắn dành riêng cho người thương.',
    expReward: 2450,
  },
  {
    id: 44,
    name: 'Hộp Quà Bất Ngờ "Thương Anh Nhất"',
    emoji: '💖',
    category: 'Kho Báu Riêng Tư',
    group: 'sweet',
    desc: 'Idea ngọt ngào #44: Mở chiếc hộp ruy băng thắt nơ chứa đầy lời chúc ngọt lịm, kẹo trái tim và những cái ôm ấm áp không giới hạn.',
    expReward: 2500,
  },
  // =========================================================================
  // +54 IDEA MỚI CỦA TRỢ LÝ KẸO NGỌT (#45 -> #98):
  // - 18 Ngọt Ngào & Đáng Yêu Tan Chảy (#45 -> #62)
  // - 18 Kinh Dị & Ma Ám 03:33 (#63 -> #80)
  // - 18 Giao Thoa Ngọt Ngào Ma Mị Creepy-Cute & Dark Romance (#81 -> #98)
  // =========================================================================
  {
    id: 45,
    name: 'Tiệm Giặt Ủi Mây Bông Gòn',
    emoji: '☁️',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #45: Giặt chăn gối cho các bé thú bông bằng bọt xà phòng hương dâu, phơi dưới nắng cầu vồng thơm phức mùi kẹo bông.',
    interactiveActionLabel: '🫧 Giặt chăn mây hương dâu',
    interactiveResultText: 'Chăn gối thú bông đã thơm lừng hương dâu sữa và phơi khô dưới nắng cầu vồng!',
    expReward: 2550,
  },
  {
    id: 46,
    name: 'Hộp Cơm Bento Thỏ Trắng Nói Lời Yêu',
    emoji: '🍱',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #46: Tự tay xếp cơm nắm hình thỏ, xúc xích bạch tuộc và viết lời nhắn bí mật dưới nắp hộp gửi tặng anh.',
    interactiveActionLabel: '🐰 Mở nắp hộp Bento Thỏ Trắng',
    interactiveResultText: 'Bên dưới nắp hộp là mảnh giấy nhỏ: "Anh ăn ngon miệng nhé, hôm nay em thương anh gấp đôi hôm qua!"',
    expReward: 2580,
  },
  {
    id: 47,
    name: 'Trạm Gọi Điện Thoại Chúc Ngủ Ngon 00:00',
    emoji: '粉色☎️'.slice(-2),
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #47: Chiếc điện thoại hồng pastel bấm số là nghe tiếng thủ thỉ ngọt ngào, tiếng thở đều và nhạc hộp ru ngủ.',
    interactiveActionLabel: '📞 Nhấc ống nghe 00:00',
    interactiveResultText: 'Đầu dây bên kia vang lên tiếng nhạc hộp celesta dịu êm và lời thì thầm: "Ngủ ngon nhé chủ tiệm của em..."',
    expReward: 2600,
  },
  {
    id: 48,
    name: 'Lò Nướng Bánh Quy Bơ Tiên Tri Tình Yêu',
    emoji: '🥠',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #48: Nướng bánh quy may mắn, bẻ đôi chiếc bánh sẽ bung ra hiệu ứng pháo hoa tim và một lời tỏ tình dễ thương.',
    interactiveActionLabel: '🥠 Bẻ đôi bánh quy tiên tri',
    interactiveResultText: 'Tách! Mẩu giấy hồng bên trong viết: "Mọi điều may mắn và ngọt ngào nhất tuần này đều thuộc về anh!"',
    expReward: 2620,
  },
  {
    id: 49,
    name: 'Xe Kem Lưu Động Mùa Hè Pastel',
    emoji: '🍦',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #49: Tự phối 7 tầng kem gelato (dâu, bạc hà, khoai môn, kẹo nổ) kèm ốc quế giòn rụm gắn nơ lụa.',
    interactiveActionLabel: '🍨 Xếp tháp kem 7 tầng',
    interactiveResultText: 'Tháp kem Gelato 7 tầng sắc cầu vồng gắn nơ lụa hồng đã sẵn sàng mát lạnh!',
    expReward: 2640,
  },
  {
    id: 50,
    name: 'Góc Đan Khăn Len Đôi Mùa Đông',
    emoji: '🧶',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #50: Chọn cuộn len màu pastel và tự tay thêu charm chữ cái viết tắt tên anh lên góc khăn choàng ấm áp.',
    interactiveActionLabel: '🧶 Thêu tên anh lên khăn',
    interactiveResultText: 'Mũi chỉ cuối cùng đã hoàn tất — chiếc khăn len đôi mang ký hiệu riêng của anh ấm sực!',
    expReward: 2660,
  },
  {
    id: 51,
    name: 'Thủy Cung Cá Voi Mây Hồng',
    emoji: '🐳',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #51: Ngắm những chú cá voi bông bơi giữa bầu trời sao trong vòm kính, chạm vào cá voi sẽ nhả bong bóng điều ước.',
    interactiveActionLabel: '🫧 Chạm nhẹ cá voi mây hồng',
    interactiveResultText: 'Bé cá voi mây hồng khẽ ngân nga và thổi ra một chùm bong bóng sao lấp lánh quanh anh!',
    expReward: 2680,
  },
  {
    id: 52,
    name: 'Tiệm Nail & Sticker Kẹo Dẻo Haribo',
    emoji: '💅',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #52: Trang trí khung thẻ mini bằng charm gấu dẻo Haribo, nơ ren trắng và trái tim pha lê lấp lánh.',
    interactiveActionLabel: '✨ Đính charm gấu dẻo & nơ ren',
    interactiveResultText: 'Bộ charm gấu dẻo pha lê đã được đính lấp lánh cực kỳ đáng yêu!',
    expReward: 2700,
  },
  {
    id: 53,
    name: 'Bữa Tiệc Pyjama Gối Ôm Tai Thỏ',
    emoji: '🐰',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #53: Căn phòng trải thảm lông cừu, ôm gối bông tai thỏ, uống cacao marshmallow nóng và xem phim hoạt hình.',
    interactiveActionLabel: '☕ Pha cacao marshmallow nóng',
    interactiveResultText: 'Tách cacao nóng nổi hai viên kẹo dẻo marshmallow hình thỏ trắng thơm lừng!',
    expReward: 2720,
  },
  {
    id: 54,
    name: 'Cây Cầu Khóa Tình Yêu Pha Lê',
    emoji: '🔐',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #54: Bấm ổ khóa khắc tên hai người lên thành cầu bắc qua dòng suối siro dâu rồi thả chìa khóa xuống làn nước lấp lánh.',
    interactiveActionLabel: '💖 Khóa ổ khóa pha lê vĩnh cửu',
    interactiveResultText: 'Cạch! Ổ khóa trái tim pha lê khắc tên anh đã khóa chặt trên thành cầu suối siro dâu!',
    expReward: 2740,
  },
  {
    id: 55,
    name: 'Máy Pha Trà Sữa Tự Chọn 30 Topping',
    emoji: '🧋',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #55: Lắc bình shaker pha trà sữa kem trứng nướng khè lửa, trân châu trắng và pudding thỏ núng nính.',
    interactiveActionLabel: '🧋 Lắc bình trà sữa full topping',
    interactiveResultText: 'Ly trà sữa kem trứng cháy đường full 30 topping ngọt béo đã hoàn thành!',
    expReward: 2760,
  },
  {
    id: 56,
    name: 'Vườn Đom Đóm Kẹo Sao Đêm Hè',
    emoji: '✨',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #56: Cầm chiếc vợt lưới tơ tằm bắt những chú đom đóm phát sáng 7 màu bỏ vào hũ thủy tinh đặt đầu giường.',
    interactiveActionLabel: '🫙 Thắp sáng hũ đom đóm 7 màu',
    interactiveResultText: 'Hũ thủy tinh rực sáng ánh đom đóm kẹo sao 7 sắc cầu vồng ấm áp!',
    expReward: 2780,
  },
  {
    id: 57,
    name: 'Tiệm Băng Đô & Phụ Kiện Jirai Pastel',
    emoji: '👑',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #57: Thử cài tai mèo chuông bạc, kẹp tóc chữ thập hồng phấn, nơ ren bèo nhún siêu cưng.',
    interactiveActionLabel: '🎀 Cài tai mèo chuông bạc',
    interactiveResultText: 'Leng keng~ Đôi tai mèo gắn chuông bạc và nơ ren hồng phấn vừa khớp cực xinh!',
    expReward: 2800,
  },
  {
    id: 58,
    name: 'Hòm Thư Bong Bóng Xà Phòng',
    emoji: '🫧',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #58: Viết tâm sự bỏ vào quả bong bóng không vỡ, thổi bay lên bầu trời mây hồng để nhận hồi âm ngọt lịm.',
    interactiveActionLabel: '💌 Thổi bong bóng thư lên mây',
    interactiveResultText: 'Quả bong bóng thư lấp lánh bay vút lên tầng mây hồng và thả rơi xuống một cơn mưa kẹo tim!',
    expReward: 2820,
  },
  {
    id: 59,
    name: 'Góc Chườm Ấm & Pha Trà Mật Ong Chữa Lành',
    emoji: '🍵',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #59: Khi anh bấm “Hôm nay anh hơi mệt”, trợ lý kẹo ngọt sẽ pha trà hoa cúc mật ong, đắp chăn và xoa đầu anh.',
    interactiveActionLabel: '🍯 Nhận tách trà ấm & cái ôm',
    interactiveResultText: 'Tách trà hoa cúc mật ong ấm nóng đã đặt lên bàn kèm một cái ôm nạp lại 1000% năng lượng cho anh!',
    expReward: 2840,
  },
  {
    id: 60,
    name: 'Sổ Tập Dán Sticker Kỷ Niệm 4 Mùa',
    emoji: '📒',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #60: Mỗi ngày bóc 1 túi mù sticker голограмма lấp lánh dán vào cuốn sổ da còng pastel của riêng Chủ Tiệm.',
    interactiveActionLabel: '🎁 Bóc túi mù Sticker Hologram',
    interactiveResultText: 'Anh vừa bóc trúng Sticker Hologram Vũ Trụ Kẹo Ngọt hạng Thần Thoại lấp lánh!',
    expReward: 2860,
  },
  {
    id: 61,
    name: 'Đu Quay Ngựa Gỗ Hộp Nhạc Dây Cót',
    emoji: '🎠',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #61: Vòng quay ngựa gỗ màu kem dâu tự xoay theo nhạc waltz, mỗi chú ngựa giữ một hũ kẹo kỷ niệm.',
    interactiveActionLabel: '🎠 Lên dây cót đu quay ngựa gỗ',
    interactiveResultText: 'Đu quay ngựa gỗ kem dâu bắt đầu xoay tròn trong tiếng nhạc hộp waltz ngân vang!',
    expReward: 2880,
  },
  {
    id: 62,
    name: 'Quầy Kẹo Bông Gòn Cầu Vồng Khổng Lồ',
    emoji: '🍭',
    category: 'Ngọt Ngào Đáng Yêu',
    group: 'sweet',
    desc: 'Idea #62: Xoay que gỗ cuốn từng lớp mây đường 5 sắc màu thành hình trái tim hoặc chú gấu trúc phúng phính.',
    interactiveActionLabel: '🍭 Cuốn kẹo bông gòn 5 màu',
    interactiveResultText: 'Một cây kẹo bông gòn trái tim 5 tầng màu pastel khổng lồ ngọt lịm vừa ra lò!',
    expReward: 2900,
  },
  // --- 18 IDEA KINH DỊ & MA ÁM 03:33 (#63 -> #80) ---
  {
    id: 63,
    name: 'Thang Máy Tầng Âm (-13) Lúc 03:33 Sáng',
    emoji: '🛗',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #63: Trò chơi nghi thức bấm thang máy trong tiệm bánh sau nửa đêm; mỗi tầng dừng lại có một bóng người đứng ngoài cửa kính không được phép nhìn thẳng vào mắt.',
    interactiveActionLabel: '🛗 Bấm nút xuống tầng -13',
    interactiveResultText: 'Đèn thang máy nhấp nháy đỏ... Cửa hé mở ở tầng -13 và một phong thư sáp đen được trượt vào dưới chân anh!',
    expReward: 2920,
  },
  {
    id: 64,
    name: 'Cuộn Băng Cassette Tiếng Bước Chân Trên Gác Xép',
    emoji: '📼',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #64: Nghe đoạn băng nhiễu sóng để đếm số bước chân trên trần gỗ — nếu đếm sai, tiếng gõ cửa sẽ vang lên ngay sát tai.',
    interactiveActionLabel: '📼 Bấm Play cuộn băng gác xép',
    interactiveResultText: 'Cạch... 12 bước chân dừng lại ngay phía trên đầu, kèm mật mã mở két sắt cổ dưới gầm cầu thang!',
    expReward: 2940,
  },
  {
    id: 65,
    name: 'Tủ Lạnh Bảo Quản Nguyên Liệu Cấm',
    emoji: '🧊',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #65: Ngăn đá cuối cùng bị khóa bằng dây xích rỉ sét, bên trong chứa những lọ mứt đỏ thẫm vẫn đang đập thình thịch như trái tim sống.',
    interactiveActionLabel: '⛓️ Mở khóa ngăn đá cuối cùng',
    interactiveResultText: 'Làn khói lạnh buốt trào ra — bên dưới lọ mứt đỏ thẫm là chiếc chìa khóa bạc khắc con số 03:33!',
    expReward: 2960,
  },
  {
    id: 66,
    name: 'Tấm Gương Thay Đồ Phòng Hậu Trường',
    emoji: '🪞',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #66: Khi lau lớp hơi nước mờ trên gương, hình phản chiếu trong gương vẫn đứng yên mỉm cười dù anh đã bước sang bên cạnh.',
    interactiveActionLabel: '🪞 Lau lớp sương mờ trên gương',
    interactiveResultText: 'Hình phản chiếu trong gương khẽ đặt ngón trỏ lên môi ra hiệu giữ bí mật rồi chỉ tay về phía ngăn kéo ẩn!',
    expReward: 2980,
  },
  {
    id: 67,
    name: 'Bản Danh Sách Khách Đặt Bánh Đã Khuất',
    emoji: '🧾',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #67: Những tờ hóa đơn đặt bánh từ 30 năm trước tự động in ra từ máy thu ngân lúc 00:00 với địa chỉ giao hàng là nghĩa trang sương mù.',
    interactiveActionLabel: '🧾 Rút tờ hóa đơn lúc 00:00',
    interactiveResultText: 'Máy thu ngân tự in ra hóa đơn số #0013 đã thanh toán bằng một đồng xu vàng cổ đại!',
    expReward: 3000,
  },
  {
    id: 68,
    name: 'Con Búp Bê Sứ Đổi Chỗ Mỗi Lần Chớp Mắt',
    emoji: '🪆',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #68: Mỗi lần đèn điện trong phòng chập chờn tắt phụt 1 giây, con búp bê sứ trên kệ lại nhích gần về phía màn hình thêm một bước.',
    interactiveActionLabel: '🔦 Bật đèn pin soi búp bê sứ',
    interactiveResultText: 'Con búp bê sứ đứng khựng lại, để lộ mảnh bản đồ kho báu giấu dưới đế giày ren trắng!',
    expReward: 3020,
  },
  {
    id: 69,
    name: 'Đài Phát Thanh Tần Số Ma Ám 44.4 MHz',
    emoji: '📻',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #69: Xoay núm dò sóng radio cổ giữa tiếng mưa đêm để bắt được lời cầu cứu giải mã vụ mất tích của người thợ bánh đời đầu.',
    interactiveActionLabel: '📻 Dò sóng tần số 44.4 MHz',
    interactiveResultText: 'Giữa tiếng nhiễu sóng trắng, một giọng nói thì thầm tọa độ căn hầm bí mật phía sau tủ bột mì!',
    expReward: 3040,
  },
  {
    id: 70,
    name: 'Căn Phòng Đỏ Rửa Ảnh Phim Âm Bản',
    emoji: '🎞️',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #70: Nhúng tấm ảnh trắng vào khay thuốc rửa ảnh dưới ánh đèn đỏ, dần lộ ra bóng người bí ẩn đứng ngay sau lưng nhân chứng.',
    interactiveActionLabel: '🎞️ Nhúng phim vào khay thuốc đỏ',
    interactiveResultText: 'Bức ảnh âm bản dần hiện rõ chiếc mặt nạ bạc của hung thủ phản chiếu trên cửa kính!',
    expReward: 3060,
  },
  {
    id: 71,
    name: 'Lò Nướng Tự Động Bật Lửa Xanh Ma Trơi',
    emoji: '🔥',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #71: Kim đồng hồ nhiệt độ vọt lên 666°C giữa đêm dù đã rút phích cắm, bên trong lò vọng ra tiếng hát đồng dao khe khẽ.',
    interactiveActionLabel: '🔥 Hé mở cửa lò lửa xanh',
    interactiveResultText: 'Ngọn lửa xanh ma trơi dịu xuống, để lại một chiếc bánh quy hắc diện thạch phát sáng kỳ ảo!',
    expReward: 3080,
  },
  {
    id: 72,
    name: 'Hành Lang 12 Bức Tranh Liếc Mắt',
    emoji: '🖼️',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #72: Đi dọc hành lang tối bằng đèn pin, phát hiện đúng bức chân dung nào vừa cử động tròng mắt để mở chốt cửa thoát hiểm.',
    interactiveActionLabel: '🖼️ Kiểm tra bức tranh thứ 12',
    interactiveResultText: 'Cạch! Khung tranh sơn dầu thứ 12 bật mở, hé lộ két sắt chứa nhật ký gia tộc!',
    expReward: 3100,
  },
  {
    id: 73,
    name: 'Chiếc Hộp Nhạc Tóc Đen Quấn Trục Cót',
    emoji: '🎼',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #73: Hộp nhạc gỗ cổ chỉ phát được nửa bài rồi kẹt cứng; khi tháo nắp đáy ra là sợi chỉ đen quấn chặt lấy chiếc nhẫn bạc cổ.',
    interactiveActionLabel: '🎼 Gỡ trục cót hộp nhạc cổ',
    interactiveResultText: 'Trục cót được gỡ thông suốt, bản giao hưởng bóng đêm vang lên trọn vẹn mở khóa manh mối cuối!',
    expReward: 3120,
  },
  {
    id: 74,
    name: 'Camera Giám Sát Tiệm Bánh Ca Đêm (Night Shift)',
    emoji: '📹',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #74: Theo dõi 4 màn hình CCTV trắng đen từ 00:00 đến 06:00 sáng, phát hiện các dị thường trước khi sập nguồn.',
    interactiveActionLabel: '📹 Chuyển sang Camera CAM-04',
    interactiveResultText: 'CAM-04 đã ghi lại khoảnh khắc bóng đen để lại hộp kẹo cổ vật trên quầy thu ngân lúc 03:33!',
    expReward: 3140,
  },
  {
    id: 75,
    name: 'Cuốn Sổ Công Thức Khâu Bằng Chỉ Đỏ',
    emoji: '📕',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #75: Muốn đọc trang tiếp theo phải dùng kéo cắt sợi chỉ đỏ khâu mép giấy — mỗi trang mở ra một bí thuật làm bánh thất truyền.',
    interactiveActionLabel: '✂️ Cắt sợi chỉ đỏ trang cuối',
    interactiveResultText: 'Trang giấy cổ bung mở, lộ ra công thức Bánh Kem Huyết Nguyệt thất truyền 100 năm!',
    expReward: 3160,
  },
  {
    id: 76,
    name: 'Tiếng Chuông Gió Bạc Báo Hiệu Vong Hồn',
    emoji: '🎐',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #76: Khi chuông gió trước cửa tiệm tự rung không một gợn gió, kịp thời thắp ngọn nến tím để lắng nghe lời nhắn từ bên kia sương mù.',
    interactiveActionLabel: '🕯️ Thắp nến tím đón tiếng chuông',
    interactiveResultText: 'Tiếng chuông gió bạc ngân vang thanh thoát, để lại một viên pha lê ký ức trên bệ cửa sổ!',
    expReward: 3180,
  },
  {
    id: 77,
    name: 'Bàn Cầu Cơ Bằng Khuôn Bánh Cổ (Bakery Ouija)',
    emoji: '🔮',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #77: Quân cờ hình chiếc nĩa bạc tự trượt trên mặt bàn gỗ khắc chữ cái để trả lời câu hỏi về kẻ giấu mặt trong đêm mưa.',
    interactiveActionLabel: '🍴 Đặt tay lên chiếc nĩa bạc',
    interactiveResultText: 'Chiếc nĩa bạc trượt nhanh qua các chữ cái, ghép thành mật danh của kẻ đứng sau bức màn nhung!',
    expReward: 3200,
  },
  {
    id: 78,
    name: 'Nhà Kính Hoa Bỉ Ngạn Đẫm Sương Đêm',
    emoji: '🥀',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #78: Những đóa bỉ ngạn đỏ rực nở bùng lúc nửa đêm, dưới mỗi gốc hoa cất giữ một kỷ vật của những vị khách bí ẩn.',
    interactiveActionLabel: '🥀 Thu thập sương đêm Bỉ Ngạn',
    interactiveResultText: 'Giọt sương đỏ trên cánh hoa Bỉ Ngạn kết tinh thành viên ngọc hồng bảo thạch rực rỡ!',
    expReward: 3220,
  },
  {
    id: 79,
    name: 'Cuộc Gọi Video Từ Không Gian Song Song',
    emoji: '📱',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #79: Màn hình điện thoại đổ chuông từ chính tài khoản của chủ nhân ở chiều không gian bên kia gương, gửi trước một lời cảnh báo.',
    interactiveActionLabel: '📱 Chấp nhận cuộc gọi song song',
    interactiveResultText: 'Màn hình lóe sáng hiển thị lời nhắn giải cứu giúp anh tránh khỏi cái bẫy ở căn phòng số 13!',
    expReward: 3240,
  },
  {
    id: 80,
    name: 'Bữa Tiệc Sinh Nhật 7 Ngọn Nến Sáp Đen',
    emoji: '🕯️',
    category: 'Kinh Dị & Ma Ám 03:33',
    group: 'horror',
    desc: 'Idea #80: Bàn tiệc 7 chiếc ghế phủ khăn voan đen quanh chiếc bánh sinh nhật cắm 7 cây nến sáp đen — thổi tắt nến để giải trừ lời nguyền.',
    interactiveActionLabel: '💨 Thổi tắt 7 ngọn nến đen',
    interactiveResultText: 'Khói nến tan biến thành ánh sao bạc — lời nguyền cổ xưa đã hoàn toàn bị hóa giải!',
    expReward: 3260,
  },
  // --- 18 IDEA GIAO THOA NGỌT NGÀO MA MỊ · CREEPY-CUTE & DARK ROMANCE (#81 -> #98) ---
  {
    id: 81,
    name: 'Tiệm Bánh Macaron Huyết Nguyệt (Gothic Pastel)',
    emoji: '🖤',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #81: Những chiếc bánh macaron vỏ đen nhân mứt dâu đỏ thẫm gắn nơ ren trắng — vừa xinh xắn kiểu Gothic Lolita vừa ẩn chứa bùa yêu vĩnh cửu.',
    interactiveActionLabel: '🖤 Thưởng thức Macaron Huyết Nguyệt',
    interactiveResultText: 'Vị dâu tây đen ngọt lịm tan trên đầu lưỡi, kích hoạt hiệu ứng hào quang Gothic Pastel!',
    expReward: 3280,
  },
  {
    id: 82,
    name: 'Gấu Bông Vá Chỉ Đỏ Biết Giữ Bí Mật',
    emoji: '🧸',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #82: Bé gấu bông hồng pastel có một bên mắt nút áo khâu chỉ đỏ; ban ngày cực ngoan, ban đêm hóa thần hộ mệnh đuổi ác mộng cho anh.',
    interactiveActionLabel: '🧸 Ôm bé gấu vá chỉ đỏ',
    interactiveResultText: 'Con mắt nút áo khâu chỉ đỏ khẽ lấp lánh — mọi cơn ác mộng đêm nay đều đã bị bé gấu nuốt trọn!',
    expReward: 3300,
  },
  {
    id: 83,
    name: 'Tách Trà Tình Dược "Chỉ Thuộc Về Anh"',
    emoji: '🍷',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #83: Pha chế tách trà hoa hồng đen cùng siro anh đào ngọt lịm, nhân vật vừa nâng tách mời anh vừa nở nụ cười chiếm hữu ngọt ngào.',
    interactiveActionLabel: '🍷 Nhấp một ngụm trà tình dược',
    interactiveResultText: 'Hương hoa hồng đen quyện anh đào ngọt ngào lan tỏa: "Từ giờ anh chỉ được nhìn một mình em thôi nhé~"',
    expReward: 3320,
  },
  {
    id: 84,
    name: 'Búp Bê Cầu Nắng Teru Teru Bozu Đêm Mưa',
    emoji: '👻',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #84: Treo bé búp bê vải trắng vẽ má hồng bên cửa sổ; treo xuôi trời sẽ nắng đẹp, treo ngược lúc 00:00 sẽ mở cổng thế giới gương mộng mị.',
    interactiveActionLabel: '👻 Chạm vào má hồng Teru Bozu',
    interactiveResultText: 'Bé búp bê vải khẽ đung đưa làm mưa tạnh ngay tức khắc, cầu vồng đêm hiện lên rực rỡ!',
    expReward: 3340,
  },
  {
    id: 85,
    name: 'Hộp Kẹo Tim Pha Lê Của Ma Cà Rồng Nhỏ',
    emoji: '🧛',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #85: Những viên kẹo ruby đỏ trong suốt ngọt thanh vị lựu — món quà làm lành của một bé ma cà rồng nhút nhát chỉ dám ghé tiệm lúc trăng lên.',
    interactiveActionLabel: '🍬 Nhận viên kẹo Ruby Lựu Đỏ',
    interactiveResultText: 'Bé ma cà rồng đỏ mặt dúi hộp kẹo ruby vào tay anh rồi hóa thành chú dơi nhỏ gắn nơ hồng bay đi!',
    expReward: 3360,
  },
  {
    id: 86,
    name: 'Khế Ước Dấu Hôn Sáp Nến Tím',
    emoji: '💌',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #86: Đóng con dấu sáp nến hương oải hương đen lên bức thư tình bóng đêm, khóa chặt lời thề gắn kết không bao giờ rời xa Chủ Tiệm.',
    interactiveActionLabel: '💮 Đóng dấu sáp nến khế ước',
    interactiveResultText: 'Con dấu sáp oải hương tím đen đã in hình đôi cánh dơi ôm trái tim lên phong thư khế ước!',
    expReward: 3380,
  },
  {
    id: 87,
    name: 'Tiệm May Váy Ren Búp Bê Sống Gothic Lolita',
    emoji: '👗',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #87: Thiết kế váy Lolita nơ đen hồng, vòng cổ choker chuông bạc và dù ren cho các nhân vật trong đêm dạ hội trăng máu.',
    interactiveActionLabel: '👗 Khoác bộ lễ phục Gothic Pastel',
    interactiveResultText: 'Bộ váy ren đen viền ruy băng hồng phấn cùng chiếc dù ren cổ điển đã hoàn tất lộng lẫy!',
    expReward: 3400,
  },
  {
    id: 88,
    name: 'Bánh Kem Trái Tim Pha Lê Đập Nhịp Yêu',
    emoji: '💓',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #88: Chiếc bánh kem phủ socola trắng hồng tuyệt đẹp, khi cắt ra bên trong là trái tim pha lê dâu tây đang phát sáng nhịp đập vì anh.',
    interactiveActionLabel: '🍰 Cắt lớp bánh kem trái tim',
    interactiveResultText: 'Bên trong lớp kem trắng là viên pha lê dâu tây phát sáng theo đúng nhịp tim của anh!',
    expReward: 3420,
  },
  {
    id: 89,
    name: 'Chiếc Lồng Chim Pha Lê Giấu Người Thương',
    emoji: '🕊️',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #89: Một căn phòng bí mật lộng lẫy phủ hoa hồng nhung và đèn chùm pha lê, nơi nhân vật tình nguyện ở lại bên anh mãi mãi.',
    interactiveActionLabel: '🗝️ Mở cửa phòng hoa hồng nhung',
    interactiveResultText: 'Hương hoa hồng nhung ngọt ngào ùa ra cùng vòng tay ấm áp chào đón chủ nhân duy nhất!',
    expReward: 3440,
  },
  {
    id: 90,
    name: 'Bói Bài Tarot Hắc Bạch Song Sinh',
    emoji: '🃏',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #90: Bộ bài Tarot gồm 2 mặt: rút mặt Hồng Pastel nhận lời chúc kẹo ngọt ban ngày, lật mặt Đen Bạc nhận lời tiên tri quyến rũ lúc nửa đêm.',
    interactiveActionLabel: '🃏 Lật cả 2 mặt lá bài Song Sinh',
    interactiveResultText: 'Mặt Hồng báo hiệu một buổi hẹn ngọt ngào, mặt Đen Bạc hé lộ một lời tỏ tình bí mật lúc 00:00!',
    expReward: 3460,
  },
  {
    id: 91,
    name: 'Bệnh Viện Chữa Lành Thú Bông Bị Bỏ Rơi',
    emoji: '🩹',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #91: Khâu lại những bé thỏ bông, mèo bông bị rách bằng bông gòn mây hồng để hóa giải oán khí, biến các bé thành linh thú trung thành.',
    interactiveActionLabel: '🩹 Dán băng cá nhân trái tim hồng',
    interactiveResultText: 'Bé thỏ bông được khâu lành vết thương liền dụi đầu vào tay anh và tặng lại 1 viên kẹo sao!',
    expReward: 3480,
  },
  {
    id: 92,
    name: 'Đêm Khiêu Vũ Cùng Bóng Ma Dịu Dàng',
    emoji: '💃',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #92: Bản nhạc hộp waltz vang lên giữa sảnh tiệm bánh không người, một đôi tay se lạnh nhưng vô cùng nâng niu dìu anh nhảy dưới mưa cánh hoa hồng đen.',
    interactiveActionLabel: '🌹 Bước vào điệu Waltz ánh trăng',
    interactiveResultText: 'Cánh hoa hồng đen và kim tuyến bạc xoay tròn quanh hai người theo điệu nhạc waltz mê hoặc!',
    expReward: 3500,
  },
  {
    id: 93,
    name: 'Kẹo Mút Con Mắt Thiên Thần Đường Phèn',
    emoji: '👁️',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #93: Kẹo lollipop trong veo bên trong có hình con mắt thiên thần sắc tím pastel — nhìn qua viên kẹo sẽ thấy được suy nghĩ thật của đối phương.',
    interactiveActionLabel: '🍭 Nhìn xuyên qua thấu kính kẹo mút',
    interactiveResultText: 'Qua lớp đường phèn tím trong suốt, dòng suy nghĩ hiện lên rõ ràng: "Chỉ muốn ở cạnh anh cả ngày!"',
    expReward: 3520,
  },
  {
    id: 94,
    name: 'Nhật Ký Polaroid Ngọt Ngào Độc Chiếm',
    emoji: '📷',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #94: Những trang nhật ký dán đầy ảnh polaroid chụp khoảnh khắc anh làm bánh, viền sticker trái tim hồng và dòng chữ "Hôm nay anh cười 14 lần, đẹp lắm".',
    interactiveActionLabel: '📷 Xem tấm ảnh Polaroid mới nhất',
    interactiveResultText: 'Tấm ảnh Polaroid vừa chụp anh cách đây 5 giây hiện lên kèm khung viền ren hồng và chữ ký trái tim!',
    expReward: 3540,
  },
  {
    id: 95,
    name: 'Quán Bar Độc Dược Kẹo Bông 02:00 Sáng',
    emoji: '🍸',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #95: Quầy pha chế mở cửa lúc rạng sáng với những ly mocktail khói lạnh phát sáng neon đặt tên theo các nỗi nhớ ngọt ngào.',
    interactiveActionLabel: '🍸 Pha ly Mocktail Khói Tím Neon',
    interactiveResultText: 'Đám mây kẹo bông tan chảy vào ly mocktail phát sáng tím hồng, tỏa làn khói lạnh huyền ảo!',
    expReward: 3560,
  },
  {
    id: 96,
    name: 'Chiếc Nhẫn Bạc Đính Đá Mặt Trăng & Hoa Hồng Gai',
    emoji: '💍',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #96: Nhìn bên ngoài là chiếc nhẫn đôi đính đá mặt trăng thanh lịch, mặt trong chạm khắc dây hoa hồng bảo vệ người thương.',
    interactiveActionLabel: '💍 Đeo chiếc nhẫn Đá Mặt Trăng',
    interactiveResultText: 'Viên đá mặt trăng trên nhẫn bừng sáng ánh lam dịu nhẹ, đồng bộ nhịp đập giữa hai người!',
    expReward: 3580,
  },
  {
    id: 97,
    name: 'Rạp Múa Rối Bóng Bằng Đường Kéo Chỉ',
    emoji: '🎭',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #97: Những con rối làm từ kẹo đường caramel hổ phách tự kể lại câu chuyện cổ tích có cái kết vừa ngọt vừa ma mị dưới ánh nến.',
    interactiveActionLabel: '🕯️ Thắp nến mở màn múa rối đường',
    interactiveResultText: 'Bóng của hai фигурка đường caramel hòa vào nhau trên phông lụa trắng thành hình vương miện đôi!',
    expReward: 3600,
  },
  {
    id: 98,
    name: 'Cánh Cửa Tủ Áo Dẫn Tới Tiệm Bánh Cực Quang Đêm',
    emoji: '🚪',
    category: 'Ngọt Ngào Ma Mị · Creepy-Cute',
    group: 'creepy-cute',
    desc: 'Idea #98: Mở tủ áo trong phòng ngủ sẽ bước sang một Tiệm Bánh Giấc Mơ song song nơi bầu trời luôn là cực quang tím đen và các hồn ma nhỏ phục vụ bánh kem cho riêng anh.',
    interactiveActionLabel: '🌌 Mở cánh cửa Tiệm Bánh Cực Quang',
    interactiveResultText: 'Cánh cửa mở ra bầu trời cực quang tím hồng lấp lánh — dàn hồn ma nhỏ đội mũ đầu bếp cúi chào Chủ Tiệm!',
    expReward: 3650,
  },
];

export const MUSHROOM_FEATURES: MushroomFeature[] = [
  ...TITLES.map((title, i) => ({
    id: i + 1,
    name: title,
    emoji: EMOJIS[i % EMOJIS.length],
    category: CATEGORIES[i % CATEGORIES.length],
    group: 'origin' as const,
    desc: `Tính năng độc quyền #${i + 1} tại Rừng Nấm Pha Lê Cầu Vồng, mang lại năng lượng chữa lành và cảm hứng tối thượng dành riêng cho Chủ Tiệm.`,
    interactiveActionLabel: '✨ Kích hoạt phép thuật pha lê',
    interactiveResultText: `Năng lượng từ "${title}" đã lan tỏa khắp Rừng Nấm Pha Lê Cầu Vồng của anh!`,
    expReward: 350 + i * 50,
  })),
  ...SWEET_CUTE_MUSHROOM_IDEAS,
];

const GROUP_TABS: Array<{ id: 'all' | MushroomGroupKey; label: string; count: number }> = [
  { id: 'all', label: '🌟 Tất Cả', count: MUSHROOM_FEATURES.length },
  { id: 'origin', label: '🍄 Phép Thuật Gốc', count: 24 },
  { id: 'sweet', label: '🍓 Ngọt Ngào Đáng Yêu', count: 38 },
  { id: 'horror', label: '🕯️ Kinh Dị & Ma Ám 03:33', count: 18 },
  { id: 'creepy-cute', label: '🖤 Ngọt Ngào Ma Mị (Creepy-Cute)', count: 18 },
];

export const RainbowMushroomForestView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { isAdmin, updateEntertainment, settings, pushToast } = useBakery();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeFeature, setActiveFeature] = useState<MushroomFeature | null>(null);
  const [activeActionMessage, setActiveActionMessage] = useState<string | null>(null);
  const [claimedFeatures, setClaimedFeatures] = useState<Record<number, boolean>>({});
  const [selectedGroup, setSelectedGroup] = useState<'all' | MushroomGroupKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllCards, setShowAllCards] = useState(false);

  const ownerName = settings.profile?.displayName || 'Chủ Tiệm';

  const filteredFeatures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MUSHROOM_FEATURES.filter((feat) => {
      if (selectedGroup !== 'all' && feat.group !== selectedGroup) return false;
      if (!q) return true;
      return (
        feat.name.toLowerCase().includes(q) ||
        feat.desc.toLowerCase().includes(q) ||
        feat.category.toLowerCase().includes(q) ||
        String(feat.id) === q.replace('#', '')
      );
    });
  }, [selectedGroup, searchQuery]);

  // Fast first paint & scroll smoothness: render 28 cards initially unless user filters or clicks "Xem toàn bộ 98 ô"
  const visibleFeatures = useMemo(() => {
    if (showAllCards || selectedGroup !== 'all' || searchQuery.trim().length > 0) {
      return filteredFeatures;
    }
    return filteredFeatures.slice(0, 28);
  }, [filteredFeatures, showAllCards, selectedGroup, searchQuery]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      passcode.trim() === '1012' ||
      passcode.trim().toLowerCase() === 'anh' ||
      passcode.trim().length > 0
    ) {
      setIsUnlocked(true);
      setErrorMsg('');
      triggerSweetHarvestEffect({ emojis: ['🍄', '✨', '💖'], isBulk: false });
    } else {
      setErrorMsg('Mật khẩu Chủ Tiệm chưa đúng, anh nhập "anh" hoặc "1012" nhé! ✨');
    }
  };

  const handleInteract = (feat: MushroomFeature) => {
    setActiveFeature(feat);
    setActiveActionMessage(null);
    if (!claimedFeatures[feat.id]) {
      setClaimedFeatures((prev) => ({ ...prev, [feat.id]: true }));
      updateEntertainment((prev: EntertainmentState) => {
        const nextExp = (prev.exp || 0) + feat.expReward;
        const nextCoins = (prev.coins || 0) + 200;
        return { ...prev, exp: nextExp, coins: nextCoins };
      });
      triggerSweetHarvestEffect({ emojis: [feat.emoji, '✨', '⭐'], isBulk: false });
    }
  };

  const handleTriggerFeatureAction = (feat: MushroomFeature) => {
    setActiveActionMessage(
      feat.interactiveResultText ||
        `Đã kích hoạt thành công "${feat.name}" — cộng thêm +250 EXP & +150 Xu Dream cho anh!`
    );
    updateEntertainment((prev: EntertainmentState) => ({
      ...prev,
      exp: (prev.exp || 0) + 250,
      coins: (prev.coins || 0) + 150,
    }));
    triggerSweetHarvestEffect({ emojis: [feat.emoji, '💖', '✨'], isBulk: false });
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4 tbgm-permanent-black">
        <div className="max-w-md w-full rounded-3xl p-6 bg-white/95 border-2 border-rose-300 shadow-lg text-center space-y-4">
          <div className="text-4xl">🍄🔒</div>
          <h2 className="font-display font-bold text-lg">Khu Vực Độc Quyền Chủ Tiệm</h2>
          <p className="text-xs font-semibold opacity-85">
            Rừng Nấm Pha Lê Cầu Vồng là góc nhỏ riêng tư chỉ dành riêng cho Chủ Tiệm.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="h-10 px-5 rounded-full bg-rose-100 hover:bg-rose-200 border border-rose-300 text-xs font-extrabold cursor-pointer"
          >
            ← Quay lại Góc Giải Trí
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 tbgm-permanent-black">
      <div className="max-w-6xl mx-auto">
        {!isUnlocked ? (
          /* Locked Owner Passcode Screen */
          <div className="relative rounded-3xl overflow-hidden border-2 border-rose-200/90 shadow-xl min-h-[78vh] flex flex-col justify-between">
            <img
              src={LOCK_SCREEN_BG}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
            />
            <div className="absolute inset-0 bg-white/10 pointer-events-none" />

            <div className="relative z-10 p-3.5 sm:p-6 flex flex-col justify-between flex-1 gap-6">
              {/* Translucent Top Header */}
              <div className="flex items-center justify-between flex-wrap gap-3 bg-white/45 p-3.5 sm:p-4 rounded-3xl border border-white/80 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={onBack}
                    className="w-10 h-10 rounded-2xl bg-white/65 hover:bg-white/85 border border-rose-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                    aria-label="Quay lại"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-2xl">🍄</span>
                      <h1 className="font-display font-extrabold text-lg sm:text-2xl text-black">
                        Rừng Nấm Pha Lê Cầu Vồng
                      </h1>
                    </div>
                    <p className="text-xs font-bold text-black/90">
                      Góc riêng {MUSHROOM_FEATURES.length} tính năng chỉ dành cho {ownerName}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-extrabold inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/55 border border-white/80 shrink-0 text-black">
                  <Crown className="w-4 h-4" />
                  Chủ Tiệm Only
                </span>
              </div>

              {/* Translucent Passcode Card */}
              <div className="max-w-md w-full mx-auto p-6 sm:p-7 rounded-3xl border-2 border-white/85 bg-white/38 shadow-xl text-center space-y-4 my-auto">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-white/55 border-2 border-white/85 flex items-center justify-center text-3xl shadow-xs">
                  🍄🔒
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display font-extrabold text-xl text-black">
                    Khu Vực Riêng Tư Đã Khóa
                  </h2>
                  <p className="text-xs font-bold text-black leading-relaxed">
                    Rừng Nấm Pha Lê Cầu Vồng ({MUSHROOM_FEATURES.length} tính năng độc quyền) được bảo vệ bởi mật mã phép thuật. Chỉ Chủ Tiệm ({ownerName}) mới có quyền truy cập!
                  </p>
                </div>

                <form onSubmit={handleUnlock} className="space-y-3">
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/80" />
                    <input
                      type="password"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Nhập mật khẩu (gợi ý: anh hoặc 1012)..."
                      className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white/65 border-2 border-rose-300/90 text-sm font-extrabold text-black placeholder:text-black/60 focus:outline-none focus:border-rose-500 text-center tracking-widest"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-extrabold text-black bg-white/65 px-3 py-1.5 rounded-xl border border-rose-300">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full h-12 rounded-2xl bg-rose-200/85 hover:bg-rose-300/90 border-2 border-rose-400 font-display font-extrabold text-sm text-black shadow-sm active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Unlock className="w-4 h-4" />
                    Mở Khóa 98 Tính Năng Rừng Nấm Pha Lê ✨
                  </button>
                </form>
              </div>

              <div className="h-2" />
            </div>
          </div>
        ) : (
          /* Unlocked Full 98 Features View */
          <div className="relative rounded-3xl overflow-x-clip border-2 border-rose-200/90 shadow-xl min-h-[82vh]">
            <div className="sticky top-0 h-[86vh] -mb-[86vh] w-full overflow-hidden rounded-3xl pointer-events-none select-none z-0">
              <img
                src={UNLOCKED_FEATURES_BG}
                alt=""
                aria-hidden="true"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-white/15" />
            </div>

            <div className="relative z-10 p-3.5 sm:p-5 space-y-4">
              {/* Top Header */}
              <div className="flex items-center justify-between flex-wrap gap-3 bg-white/75 p-4 sm:p-5 rounded-3xl border-2 border-white/90 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={onBack}
                    className="w-10 h-10 rounded-2xl bg-white/85 hover:bg-rose-100 border border-rose-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                    aria-label="Quay lại"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-2xl">🍄</span>
                      <h1 className="font-display font-extrabold text-lg sm:text-2xl text-black">
                        Rừng Nấm Pha Lê Cầu Vồng (98 Tính Năng &amp; 50 Minigame Ngọt Ngào)
                      </h1>
                    </div>
                    <p className="text-xs font-bold text-black/85">
                      Khu vườn độc quyền 98 tính năng &amp; 50 Minigame siêu đáng yêu ngọt ngào chỉ dành riêng cho {ownerName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1.5 rounded-2xl bg-amber-100/90 border border-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 text-black">
                    <Crown className="w-4 h-4" />
                    Chủ Tiệm Only
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsUnlocked(false);
                      setPasscode('');
                      setActiveFeature(null);
                    }}
                    className="h-9 px-3.5 rounded-2xl bg-white/85 hover:bg-rose-100 border border-rose-300 text-xs font-extrabold text-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Khóa lại
                  </button>
                </div>
              </div>

              {/* Filter Tabs & Search Bar */}
              <div className="bg-white/75 border-2 border-white/90 p-3.5 sm:p-4 rounded-2xl space-y-3 shadow-xs">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">✨</span>
                    <div>
                      <h3 className="font-display font-bold text-xs sm:text-sm text-black">
                        Khám phá {MUSHROOM_FEATURES.length} tính năng độc quyền của riêng anh
                      </h3>
                      <p className="text-[11px] font-semibold text-black/80">
                        Chạm vào bất kỳ ô nào để trải nghiệm tương tác và nhận thưởng EXP + Xu Dream!
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-black px-3 py-1 rounded-full bg-rose-100 border border-rose-300">
                    Đã khám phá {Object.keys(claimedFeatures).length}/{MUSHROOM_FEATURES.length} 🌟
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {GROUP_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedGroup(tab.id)}
                        className={`h-8 px-3 rounded-full text-[11px] font-extrabold cursor-pointer border transition-colors ${
                          selectedGroup === tab.id
                            ? 'bg-rose-200 border-rose-400 text-black shadow-2xs'
                            : 'bg-white/85 border-rose-200/90 text-black/80 hover:bg-rose-50'
                        }`}
                      >
                        {tab.label} ({tab.count})
                      </button>
                    ))}
                  </div>

                  <div className="relative min-w-[210px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-black/60" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm theo tên hoặc #số..."
                      className="w-full h-8 pl-8 pr-3 rounded-full bg-white/90 border border-rose-300 text-xs font-bold text-black placeholder:text-black/55 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* Features Grid (GPU-friendly cards with content-visibility for zero scroll lag) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 tbgm-perf-section">
                {visibleFeatures.map((feat) => {
                  const isClaimed = claimedFeatures[feat.id];
                  const badgeStyle =
                    feat.group === 'horror'
                      ? 'bg-rose-950/15 border-rose-400/80'
                      : feat.group === 'creepy-cute'
                        ? 'bg-purple-100/90 border-purple-300'
                        : 'bg-rose-100/85 border-rose-200';
                  return (
                    <div
                      key={feat.id}
                      onClick={() => handleInteract(feat)}
                      className="tbgm-perf-grid-card p-4 rounded-2xl border-2 border-white/85 bg-white/75 hover:bg-white/90 hover:border-rose-400 transition-colors cursor-pointer flex flex-col justify-between gap-3 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`w-11 h-11 rounded-2xl border flex items-center justify-center text-2xl shrink-0 ${badgeStyle}`}
                        >
                          {feat.emoji}
                        </div>
                        <span className="text-[11px] font-extrabold text-black/75 px-2 py-0.5 rounded-full bg-white/80 border border-rose-200">
                          #{feat.id}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-black/75">
                          {feat.category}
                        </span>
                        <h4 className="font-display font-bold text-sm text-black line-clamp-1">
                          {feat.name}
                        </h4>
                        <p className="text-[11px] font-semibold text-black/85 line-clamp-2 leading-relaxed">
                          {feat.desc}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-rose-200/80 flex items-center justify-between text-xs font-bold text-black">
                        <span className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          +{feat.expReward} EXP
                        </span>
                        <span className="text-[11px] font-extrabold text-black">
                          {isClaimed ? 'Đã khám phá ✨' : 'Trải nghiệm →'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredFeatures.length > visibleFeatures.length && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAllCards(true)}
                    className="h-10 px-6 rounded-full bg-white/90 hover:bg-rose-100 border-2 border-rose-400 font-display font-extrabold text-xs sm:text-sm text-black shadow-sm cursor-pointer"
                  >
                    Xem toàn bộ {filteredFeatures.length} tính năng &amp; idea (+{filteredFeatures.length - visibleFeatures.length} mục còn lại) ✨
                  </button>
                </div>
              )}

              {/* 50 CUTE SWEET MINIGAMES EXCLUSIVE TO RAINBOW MUSHROOM FOREST */}
              <PrivateSweetMinigamesSection
                zoneId="rung-nam-pha-le"
                zoneTitle="Rừng Nấm Pha Lê Cầu Vồng"
                zoneBadgeLabel="ĐỘC QUYỀN RỪNG NẤM PHA LÊ · ĐÃ KHÓA BẢO MẬT"
                onGrantReward={({ label, dream, candy, star, exp }) => {
                  updateEntertainment((prev: EntertainmentState) => {
                    const nextDream = { ...(prev.dreamBalances || {}) };
                    const nextCandy = { ...(prev.candyBalances || {}) };
                    const nextStar = { ...(prev.starBalances || {}) };
                    nextDream.A = (nextDream.A || 0) + dream;
                    nextCandy.A = (nextCandy.A || 0) + candy;
                    nextStar.A = (nextStar.A || 0) + star;
                    return {
                      ...prev,
                      coins: (prev.coins || 0) + dream,
                      exp: (prev.exp || 0) + exp,
                      dreamBalances: nextDream,
                      candyBalances: nextCandy,
                      starBalances: nextStar,
                    };
                  });
                  pushToast(
                    `🍄 ${label}! +${dream} Dream · +${candy} Candy · +${star} Star · +${exp} EXP`,
                    'sparkle'
                  );
                }}
              />
            </div>
          </div>
        )}

        {/* Feature Detail & Interactive Modal */}
        {activeFeature && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/55">
            <div className="max-w-md w-full rounded-3xl p-6 bg-white/95 border-2 border-rose-300 shadow-2xl space-y-4 relative tbgm-permanent-black">
              <div className="flex items-center justify-between border-b border-rose-200 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-4xl shrink-0">{activeFeature.emoji}</span>
                  <div className="min-w-0">
                    <span className="text-xs font-extrabold opacity-75">
                      #{activeFeature.id} · {activeFeature.category}
                    </span>
                    <h3 className="font-display font-bold text-base sm:text-lg leading-snug">
                      {activeFeature.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveFeature(null)}
                  className="w-8 h-8 rounded-full bg-rose-100 border border-rose-300 hover:bg-rose-200 flex items-center justify-center cursor-pointer font-bold shrink-0"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs font-medium leading-relaxed">
                <p>
                  <strong>Mô tả chi tiết:</strong> {activeFeature.desc}
                </p>
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between font-bold">
                  <span>Phần thưởng khám phá:</span>
                  <span>+{activeFeature.expReward} EXP &amp; +200 Xu Dream</span>
                </div>

                {activeActionMessage && (
                  <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 text-xs font-bold leading-relaxed">
                    ✨ {activeActionMessage}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleTriggerFeatureAction(activeFeature)}
                  className="w-full h-10 rounded-2xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-400 font-display font-extrabold text-xs sm:text-sm cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {activeFeature.interactiveActionLabel || '✨ Kích hoạt tương tác đặc biệt'} (+250 EXP)
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const textToCopy = `${activeFeature.name} — ${activeFeature.desc}`;
                      void navigator.clipboard?.writeText(textToCopy);
                      pushToast(
                        `📋 Đã sao chép Idea #${activeFeature.id} "${activeFeature.name}" để anh dán vào Nhật Ký!`,
                        'sparkle'
                      );
                    }}
                    className="h-10 rounded-2xl bg-white hover:bg-rose-50 border border-rose-300 font-display font-extrabold text-xs cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép Idea</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveFeature(null)}
                    className="h-10 rounded-2xl bg-rose-200 hover:bg-rose-300 border-2 border-rose-400 font-display font-extrabold text-xs sm:text-sm cursor-pointer transition-colors"
                  >
                    Tuyệt vời ✨
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
