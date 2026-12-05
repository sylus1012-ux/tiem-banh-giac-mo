export type HorrorBadgeCategory =
  | 'investigation'
  | 'midnight'
  | 'effects'
  | 'minigame';

export type HorrorBadgeRarity = 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';

export interface HorrorBadgeDef {
  id: string;
  title: string;
  emoji: string;
  category: HorrorBadgeCategory;
  categoryLabel: string;
  rarity: HorrorBadgeRarity;
  description: string;
  unlockHint: string;
  metricKey:
    | 'totalSolvedCases'
    | 'aiCasesGenerated'
    | 'effectsDiscoveredCount'
    | 'minigamesWon'
    | 'artifactsCount'
    | 'ideasExploredCount'
    | 'notesWrittenCount'
    | 'ritualsCompletedCount';
  target: number;
}

export const HORROR_BADGE_CATEGORIES: Array<{
  id: 'all' | HorrorBadgeCategory;
  label: string;
  emoji: string;
}> = [
  { id: 'all', label: 'Tất Cả Huy Hiệu', emoji: '🏅' },
  { id: 'investigation', label: 'Thám Tử & Kỳ Án', emoji: '🔎' },
  { id: 'midnight', label: 'Ma Ám 03:33 & Nghi Thức', emoji: '🕯️' },
  { id: 'effects', label: 'Kho Hiệu Ứng & Hiện Trường', emoji: '✨' },
  { id: 'minigame', label: 'Chinh Phục Minigame', emoji: '🎮' },
];

export const HORROR_BADGES_CATALOG: HorrorBadgeDef[] = [
  // Investigation (6)
  {
    id: 'hb-first-case',
    title: 'Thám Tử Nhung Đỏ Tập Sự',
    emoji: '🔍',
    category: 'investigation',
    categoryLabel: 'Thám Tử & Kỳ Án',
    rarity: 'Thường',
    description: 'Phá giải thành công vụ án hoặc câu đố kinh dị đầu tiên tại Góc Trinh Thám.',
    unlockHint: 'Giải đúng 1 câu đố / kỳ án kinh dị',
    metricKey: 'totalSolvedCases',
    target: 1,
  },
  {
    id: 'hb-case-5',
    title: 'Người Đọc Hồ Sơ Đẫm Máu',
    emoji: '📁',
    category: 'investigation',
    categoryLabel: 'Thám Tử & Kỳ Án',
    rarity: 'Hiếm',
    description: 'Lật tẩy hung thủ thật sự đằng sau 5 vụ án bí ẩn liên tiếp.',
    unlockHint: 'Giải đúng 5 câu đố / kỳ án kinh dị',
    metricKey: 'totalSolvedCases',
    target: 5,
  },
  {
    id: 'hb-case-15',
    title: 'Bậc Thầy Suy Luận Huyết Nguyệt',
    emoji: '🩸',
    category: 'investigation',
    categoryLabel: 'Thám Tử & Kỳ Án',
    rarity: 'Sử Thi',
    description: 'Phá giải 15 hồ sơ kỳ án phức tạp giữa màn sương nửa đêm.',
    unlockHint: 'Giải đúng 15 câu đố / kỳ án kinh dị',
    metricKey: 'totalSolvedCases',
    target: 15,
  },
  {
    id: 'hb-case-30',
    title: 'Huyền Thoại Phá Án 850 Chương',
    emoji: '👑',
    category: 'investigation',
    categoryLabel: 'Thám Tử & Kỳ Án',
    rarity: 'Huyền Thoại',
    description: 'Chạm mốc 30 vụ án được phá giải chuẩn xác không sai một dấu vết.',
    unlockHint: 'Giải đúng 30 câu đố / kỳ án kinh dị',
    metricKey: 'totalSolvedCases',
    target: 30,
  },
  {
    id: 'hb-ai-case-1',
    title: 'Biên Kịch Kỳ Án AI',
    emoji: '🪦',
    category: 'investigation',
    categoryLabel: 'Thám Tử & Kỳ Án',
    rarity: 'Hiếm',
    description: 'Triệu hồi AI Kiến Tạo thành công hồ sơ án mạng Gothic đầu tiên.',
    unlockHint: 'Tạo 1 Hồ Sơ Kỳ Án bằng AI',
    metricKey: 'aiCasesGenerated',
    target: 1,
  },
  {
    id: 'hb-ai-case-3',
    title: 'Kiến Trúc Sư Án Mạng Nửa Đêm',
    emoji: '🕯️',
    category: 'investigation',
    categoryLabel: 'Thám Tử & Kỳ Án',
    rarity: 'Sử Thi',
    description: 'Dệt nên 3 hồ sơ kỳ án kinh dị riêng từ dàn nhân vật Tiệm Bánh.',
    unlockHint: 'Tạo 3 Hồ Sơ Kỳ Án bằng AI',
    metricKey: 'aiCasesGenerated',
    target: 3,
  },

  // Midnight & Rituals (6)
  {
    id: 'hb-ritual-1',
    title: 'Người Thắp Nến Đen Đầu Tiên',
    emoji: '🕯️',
    category: 'midnight',
    categoryLabel: 'Ma Ám 03:33 & Nghi Thức',
    rarity: 'Thường',
    description: 'Hoàn thành thành công 1 nghi thức hoặc khung điều tra hiện trường riêng lẻ.',
    unlockHint: 'Hoàn thành 1 khung nghi thức / hiện trường',
    metricKey: 'ritualsCompletedCount',
    target: 1,
  },
  {
    id: 'hb-ritual-5',
    title: 'Thủ Hộ Cửa Phòng Số 13',
    emoji: '🚪',
    category: 'midnight',
    categoryLabel: 'Ma Ám 03:33 & Nghi Thức',
    rarity: 'Hiếm',
    description: 'Chinh phục 5 thử thách tâm linh như Đèn UV, Nến Đen, Gương Cổ hay Phòng Số 13.',
    unlockHint: 'Hoàn thành 5 nghi thức / hiện trường',
    metricKey: 'ritualsCompletedCount',
    target: 5,
  },
  {
    id: 'hb-artifact-3',
    title: 'Người Giữ Di Vật Bị Nguyền',
    emoji: '🗝️',
    category: 'midnight',
    categoryLabel: 'Ma Ám 03:33 & Nghi Thức',
    rarity: 'Hiếm',
    description: 'Phong ấn 3 tang vật bị nguyền rủa vào tủ trưng bày kính tối.',
    unlockHint: 'Sưu tầm 3/8 Tang vật bị nguyền',
    metricKey: 'artifactsCount',
    target: 3,
  },
  {
    id: 'hb-artifact-8',
    title: 'Chủ Nhân Tủ Tang Vật Tối Thượng',
    emoji: '🏺',
    category: 'midnight',
    categoryLabel: 'Ma Ám 03:33 & Nghi Thức',
    rarity: 'Huyền Thoại',
    description: 'Mở khóa trọn bộ 8/8 Tang Vật Bị Nguyền Rủa của Góc Kinh Dị.',
    unlockHint: 'Sưu tầm đủ 8/8 Tang vật bị nguyền',
    metricKey: 'artifactsCount',
    target: 8,
  },
  {
    id: 'hb-note-1',
    title: 'Chủ Nhân Sổ Tay Ma Ám',
    emoji: '📖',
    category: 'midnight',
    categoryLabel: 'Ma Ám 03:33 & Nghi Thức',
    rarity: 'Thường',
    description: 'Ghi lại manh mối hoặc hiện tượng lúc 00:00 đầu tiên vào Sổ Tay Ma Ám.',
    unlockHint: 'Viết 1 ghi chú trong Sổ Tay Ma Ám',
    metricKey: 'notesWrittenCount',
    target: 1,
  },
  {
    id: 'hb-note-5',
    title: 'Biên Niên Sử Khu Phố Ma Ám',
    emoji: '🖋️',
    category: 'midnight',
    categoryLabel: 'Ma Ám 03:33 & Nghi Thức',
    rarity: 'Sử Thi',
    description: 'Lưu giữ 5 trang ghi chép điều tra hiện tượng kỳ bí lúc nửa đêm.',
    unlockHint: 'Viết 5 ghi chú trong Sổ Tay Ma Ám',
    metricKey: 'notesWrittenCount',
    target: 5,
  },

  // Effects & Ideas Exploration (6)
  {
    id: 'hb-fx-3',
    title: 'Người Triệu Hồi Sương Đêm',
    emoji: '🌫️',
    category: 'effects',
    categoryLabel: 'Kho Hiệu Ứng & Hiện Trường',
    rarity: 'Thường',
    description: 'Kích hoạt thử 3 hiệu ứng hoạt ảnh rùng rợn trong Kho 56 Hiệu Ứng.',
    unlockHint: 'Khám phá 3 hiệu ứng kinh dị',
    metricKey: 'effectsDiscoveredCount',
    target: 3,
  },
  {
    id: 'hb-fx-15',
    title: 'Bậc Thầy Ảo Ảnh Huyết Nguyệt',
    emoji: '🦇',
    category: 'effects',
    categoryLabel: 'Kho Hiệu Ứng & Hiện Trường',
    rarity: 'Hiếm',
    description: 'Trải nghiệm 15 hiệu ứng hoạt ảnh ma quái & creepy-cute khác nhau.',
    unlockHint: 'Khám phá 15 hiệu ứng kinh dị',
    metricKey: 'effectsDiscoveredCount',
    target: 15,
  },
  {
    id: 'hb-fx-35',
    title: 'Đạo Diễn Hiện Trường Bóng Đêm',
    emoji: '🎭',
    category: 'effects',
    categoryLabel: 'Kho Hiệu Ứng & Hiện Trường',
    rarity: 'Sử Thi',
    description: 'Sưu tầm và kích hoạt hơn 35 hiệu ứng hoạt ảnh từ Kho Hiệu Ứng Kinh Dị.',
    unlockHint: 'Khám phá 35 hiệu ứng kinh dị',
    metricKey: 'effectsDiscoveredCount',
    target: 35,
  },
  {
    id: 'hb-fx-50',
    title: 'Chúa Tể 50+ Hoạt Ảnh Ma Mị',
    emoji: '🌌',
    category: 'effects',
    categoryLabel: 'Kho Hiệu Ứng & Hiện Trường',
    rarity: 'Huyền Thoại',
    description: 'Chạm tới ngưỡng 50 hiệu ứng hoạt ảnh kinh dị — toàn quyền điều khiển bầu không khí đêm.',
    unlockHint: 'Khám phá 50+ hiệu ứng kinh dị',
    metricKey: 'effectsDiscoveredCount',
    target: 50,
  },
  {
    id: 'hb-idea-3',
    title: 'Nhà Sưu Tầm Cốt Truyện Đêm',
    emoji: '📜',
    category: 'effects',
    categoryLabel: 'Kho Hiệu Ứng & Hiện Trường',
    rarity: 'Thường',
    description: 'Nạp hoặc sao chép 3 ý tưởng từ kho 102 ô khung kỳ án kinh dị.',
    unlockHint: 'Sử dụng 3 ý tưởng từ kho 102 idea',
    metricKey: 'ideasExploredCount',
    target: 3,
  },
  {
    id: 'hb-idea-12',
    title: 'Kho Tàng Bóng Tối 102 Kỳ Án',
    emoji: '🖤',
    category: 'effects',
    categoryLabel: 'Kho Hiệu Ứng & Hiện Trường',
    rarity: 'Sử Thi',
    description: 'Khám phá & lưu dụng 12 ý tưởng kỳ án kinh dị, ma ám 03:33 & creepy-cute.',
    unlockHint: 'Sử dụng 12 ý tưởng từ kho 102 idea',
    metricKey: 'ideasExploredCount',
    target: 12,
  },

  // Minigames (6)
  {
    id: 'hb-mini-1',
    title: 'Tân Binh Minigame Kinh Dị',
    emoji: '🎮',
    category: 'minigame',
    categoryLabel: 'Chinh Phục Minigame',
    rarity: 'Thường',
    description: 'Thắng ván minigame kinh dị / trinh thám đầu tiên trong bộ 12 minigame.',
    unlockHint: 'Thắng 1 ván trong 12 Minigame Kinh Dị',
    metricKey: 'minigamesWon',
    target: 1,
  },
  {
    id: 'hb-mini-5',
    title: 'Thợ Săn Bóng Ma Hành Lang',
    emoji: '👻',
    category: 'minigame',
    categoryLabel: 'Chinh Phục Minigame',
    rarity: 'Hiếm',
    description: 'Chiến thắng 5 ván minigame kinh dị mà không hề chùn bước trước bóng tối.',
    unlockHint: 'Thắng 5 ván trong 12 Minigame Kinh Dị',
    metricKey: 'minigamesWon',
    target: 5,
  },
  {
    id: 'hb-mini-12',
    title: 'Cao Thủ 12 Trò Chơi Quỷ Ám',
    emoji: '🗡️',
    category: 'minigame',
    categoryLabel: 'Chinh Phục Minigame',
    rarity: 'Sử Thi',
    description: 'Đạt 12 lần chiến thắng qua các thử thách phản xạ, giải mã và đấu trí Tử Thần.',
    unlockHint: 'Thắng 12 ván trong 12 Minigame Kinh Dị',
    metricKey: 'minigamesWon',
    target: 12,
  },
  {
    id: 'hb-mini-25',
    title: 'Quán Quân Rạp Xiếc & Minigame Đêm',
    emoji: '🎪',
    category: 'minigame',
    categoryLabel: 'Chinh Phục Minigame',
    rarity: 'Huyền Thoại',
    description: 'Chinh phục 25 chiến thắng lừng lẫy tại Góc Kinh Dị & Rạp Xiếc Quỷ Ám.',
    unlockHint: 'Thắng 25 ván trong 12 Minigame Kinh Dị',
    metricKey: 'minigamesWon',
    target: 25,
  },
  {
    id: 'hb-ritual-10',
    title: 'Pháp Sư Huyền Học Tiệm Bánh',
    emoji: '🔮',
    category: 'minigame',
    categoryLabel: 'Chinh Phục Minigame',
    rarity: 'Sử Thi',
    description: 'Hoàn thành 10 lần giải mã hiện trường, nối sợi chỉ đỏ hoặc gọi hồn thành công.',
    unlockHint: 'Hoàn thành 10 nghi thức / hiện trường',
    metricKey: 'ritualsCompletedCount',
    target: 10,
  },
  {
    id: 'hb-grand-collector',
    title: 'Nữ Hoàng & Chủ Tiệm Bóng Đêm Vĩnh Cửu',
    emoji: '🦇',
    category: 'minigame',
    categoryLabel: 'Chinh Phục Minigame',
    rarity: 'Huyền Thoại',
    description: 'Khám phá trọn vẹn 25 hiệu ứng rùng rợn để khắc tên lên Tủ Huy Hiệu Vĩnh Viễn.',
    unlockHint: 'Khám phá ít nhất 25 hiệu ứng kinh dị',
    metricKey: 'effectsDiscoveredCount',
    target: 25,
  },
];
