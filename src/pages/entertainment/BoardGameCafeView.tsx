import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Coffee,
  Crown,
  Dices,
  Flame,
  Gamepad2,
  Gem,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { triggerBakeryNewsFeed } from '../../components/BakeryNewsFeedToast';
import type { EntertainmentLocation } from '../../data/entertainmentData';
import { getExpProgressInfo } from '../../utils/levelSystem';
import {
  CandyIcon,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
  KonpeitoIcon,
  StarIcon,
} from '../../components/KonpeitoIcon';

interface BoardGameCafeViewProps {
  location: EntertainmentLocation;
  onBack: () => void;
}

type CafeMainTab = 'playable-arena' | 'catalog-shelf' | 'cosmic-menu';

type PlayableGameId =
  | 'gomoku'
  | 'othello'
  | 'monopoly'
  | 'ludo'
  | 'connect4'
  | 'uno'
  | 'exploding-kittens'
  | 'werewolf'
  | 'mastermind'
  | 'labyrinth'
  | 'yahtzee'
  | 'splendor';

interface PlayableGameMeta {
  id: PlayableGameId;
  name: string;
  subtitle: string;
  genre: string;
  players: string;
  emoji: string;
  badgeColor: string;
}

const PLAYABLE_BOARD_GAMES: PlayableGameMeta[] = [
  {
    id: 'uno',
    name: '1. Đấu Bài Uno Vũ Trụ (108 Lá)',
    subtitle: 'Đánh bài cùng màu, cùng số hoặc tung lá Cấm Lượt, Đảo Chiều, +2, +4 Đổi Màu Vũ Trụ & Hô UNO!',
    genre: 'Game Bài · Quốc Dân',
    players: 'Bàn 4 Người',
    emoji: '🃏',
    badgeColor: 'from-rose-500 via-orange-500 to-amber-500',
  },
  {
    id: 'gomoku',
    name: '2. Cờ Caro Vũ Trụ 9×9',
    subtitle: 'Nối 5 ngôi sao liên tiếp trên bàn cờ thiên hà để chiến thắng AI Tiệm Cafe',
    genre: 'Cổ Điển · Trí Tuệ',
    players: '1v1 vs AI',
    emoji: '🌟',
    badgeColor: 'from-indigo-500 to-violet-500',
  },
  {
    id: 'othello',
    name: '3. Cờ Lật Ngân Hà 6×6 (Othello)',
    subtitle: 'Kẹp giữa các quân cờ đối thủ để lật chuỗi thiên thạch đổi màu chiến thuật',
    genre: 'Chiến Thuật · Lật Quân',
    players: '1v1 vs AI',
    emoji: '🌓',
    badgeColor: 'from-violet-500 to-fuchsia-500',
  },
  {
    id: 'monopoly',
    name: '4. Cờ Tỷ Phú Tinh Vân (Monopoly)',
    subtitle: 'Tung xúc xắc di chuyển quanh 16 hành tinh, mua đất, nâng cấp lâu đài sao & rút thẻ Cơ Hội',
    genre: 'Kinh Tế · Xúc Xắc',
    players: '1–4 Người',
    emoji: '🪐',
    badgeColor: 'from-amber-500 to-rose-500',
  },
  {
    id: 'ludo',
    name: '5. Cờ Cá Ngựa Sao Băng (Ludo)',
    subtitle: 'Đổ xúc xắc xuất chuồng & đua 4 chiến mã ánh sao về đích Lâu Đài Vũ Trụ',
    genre: 'Đua Quân · Gia Đình',
    players: '1v1 Đua Tốc Độ',
    emoji: '🦄',
    badgeColor: 'from-pink-500 to-rose-500',
  },
  {
    id: 'connect4',
    name: '6. Thả Quân Nối 4 (Connect 4)',
    subtitle: 'Thả ngọc ánh sao vào 7 cột trọng lực để tạo hàng 4 viên ngang, dọc hoặc chéo',
    genre: 'Trí Tuệ · Trọng Lực',
    players: '1v1 vs AI',
    emoji: '🟣',
    badgeColor: 'from-blue-500 to-indigo-500',
  },
  {
    id: 'exploding-kittens',
    name: '7. Mèo Nổ Vũ Trụ (Exploding Kittens)',
    subtitle: 'Rút bài kịch tính, dùng Thấu Thị 3 Lá, Bỏ Lượt và Tháo Ngòi Laser để sống sót trước Mèo Nổ',
    genre: 'Party · May Rủi',
    players: 'Sinh Tồn',
    emoji: '🐱',
    badgeColor: 'from-orange-500 to-red-500',
  },
  {
    id: 'werewolf',
    name: '8. Đêm Ma Sói Tinh Vân (Werewolf)',
    subtitle: 'Suy luận manh mối từ Tiên Tri, Bảo Vệ, Phù Thủy để tìm ra Ma Sói ẩn mình trong bàn tiệc',
    genre: 'Ẩn Vai · Suy Luận',
    players: '6 Ghế Bàn Tiệc',
    emoji: '🐺',
    badgeColor: 'from-purple-600 to-indigo-700',
  },
  {
    id: 'mastermind',
    name: '9. Giải Mã Mật Thư Tinh Tú (Mastermind)',
    subtitle: 'Suy luận mật mã 4 viên đá quý vũ trụ bí ẩn qua gợi ý đúng vị trí và đúng màu',
    genre: 'Giải Đố · Logic',
    players: 'Thám Tử Vũ Trụ',
    emoji: '🔮',
    badgeColor: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'labyrinth',
    name: '10. Thám Hiểm Mê Cung Kho Báu',
    subtitle: 'Di chuyển trên bàn cờ sương mù 5×5, tìm Chìa Khóa Sao, mở Rương Báu & thoát qua Cổng Ngân Hà',
    genre: 'Phiêu Lưu · Dungeon',
    players: 'Thám Hiểm',
    emoji: '🗺️',
    badgeColor: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'yahtzee',
    name: '11. Xúc Xắc Chiến Thuật (Cosmic Yahtzee)',
    subtitle: 'Tung 5 viên xúc xắc thiên hà, khóa quân tự chọn để săn Cù Lũ, Sảnh Lớn và Ngũ Quý',
    genre: 'Xúc Xắc · Combo',
    players: 'Săn Điểm Cao',
    emoji: '🎲',
    badgeColor: 'from-fuchsia-500 to-pink-600',
  },
  {
    id: 'splendor',
    name: '12. Chế Tác Đá Quý (Splendor & Azul)',
    subtitle: 'Thu thập 5 loại ngọc nguyên tố trên bàn chợ để chế tác Bảo Vật Hoàng Gia Vũ Trụ',
    genre: 'Eurogame · Thu Thập',
    players: 'Thương Gia Sao',
    emoji: '💎',
    badgeColor: 'from-teal-500 to-cyan-600',
  },
];

interface BoardGameCatalogItem {
  id: string;
  name: string;
  englishName: string;
  category: 'euro' | 'party' | 'deduction' | 'classic' | 'family';
  categoryLabel: string;
  players: string;
  duration: string;
  difficulty: string;
  emoji: string;
  description: string;
}

const BOARD_GAME_ENCYCLOPEDIA: BoardGameCatalogItem[] = [
  // Euro / Chiến thuật
  {
    id: 'bg-catan',
    name: 'Đảo Catan Vũ Trụ',
    englishName: 'Catan (Settlers of Catan)',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '3–4 người',
    duration: '60–90 phút',
    difficulty: '⭐⭐⭐',
    emoji: '🏝️',
    description: 'Khai thác tài nguyên gỗ, gạch, lúa, cừu, đá và xây dựng đường sá, khu định cư trên lục giác tinh vân.',
  },
  {
    id: 'bg-carcassonne',
    name: 'Thành Cổ Carcassonne Ánh Sao',
    englishName: 'Carcassonne',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '2–5 người',
    duration: '35–45 phút',
    difficulty: '⭐⭐',
    emoji: '🏰',
    description: 'Lát từng mảnh bản đồ thành trì, con đường, tu viện và đặt quân Meeple để chiếm lĩnh vùng đất ngân hà.',
  },
  {
    id: 'bg-ticket-to-ride',
    name: 'Chuyến Tàu Xuyên Ngân Hà',
    englishName: 'Ticket to Ride',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '2–5 người',
    duration: '45–60 phút',
    difficulty: '⭐⭐',
    emoji: '🚂',
    description: 'Thu thập thẻ toa tàu đa sắc màu để nối liền các trạm không gian xuyên suốt bản đồ vũ trụ.',
  },
  {
    id: 'bg-splendor',
    name: 'Thương Gia Đá Quý Tinh Tú',
    englishName: 'Splendor',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '2–4 người',
    duration: '30 phút',
    difficulty: '⭐⭐',
    emoji: '💎',
    description: 'Thu thập chip ngọc lục bảo, hồng ngọc, kim cương để mua mỏ đá quý và đón Quý Tộc Vũ Trụ ghé thăm.',
  },
  {
    id: 'bg-azul',
    name: 'Gạch Hoa Tinh Vân Azul',
    englishName: 'Azul',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '2–4 người',
    duration: '30–45 phút',
    difficulty: '⭐⭐',
    emoji: '💠',
    description: 'Chọn các viên gạch pha lê rực rỡ từ xưởng chế tác để lát bức tường cung điện ánh sao hoàn mỹ.',
  },
  {
    id: 'bg-7-wonders',
    name: '7 Kỳ Quan Thiên Hà',
    englishName: '7 Wonders',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '2–7 người',
    duration: '30 phút',
    difficulty: '⭐⭐⭐',
    emoji: '🏛️',
    description: 'Draft thẻ bài qua 3 thời đại văn minh, phát triển khoa học, thương mại và xây dựng Kỳ Quan Vũ Trụ.',
  },
  {
    id: 'bg-terraforming-mars',
    name: 'Cải Tạo Sao Hỏa',
    englishName: 'Terraforming Mars',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '1–5 người',
    duration: '90–120 phút',
    difficulty: '⭐⭐⭐⭐',
    emoji: '🪐',
    description: 'Điều hành tập đoàn vũ trụ nâng nhiệt độ, oxy và phủ xanh đại dương trên bề mặt hành tinh đỏ.',
  },
  {
    id: 'bg-wingspan',
    name: 'Đôi Cánh Tinh Vân',
    englishName: 'Wingspan',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '1–5 người',
    duration: '40–70 phút',
    difficulty: '⭐⭐⭐',
    emoji: '🦢',
    description: 'Xây dựng khu bảo tồn các loài chim thần thoại ánh sao với hệ sinh thái rừng, đồng cỏ và đầm lầy.',
  },
  {
    id: 'bg-root',
    name: 'Vương Quốc Rừng Sao Root',
    englishName: 'Root: A Game of Woodland Might',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '2–4 người',
    duration: '60–90 phút',
    difficulty: '⭐⭐⭐⭐',
    emoji: '🦊',
    description: 'Chiến thuật bất đối xứng giữa Hầu Tước Mèo, Vương Triều Chim, Liên Minh Rừng Xanh và Lãng Khách.',
  },
  {
    id: 'bg-scythe',
    name: 'Kỷ Nguyên Cơ Giới Scythe',
    englishName: 'Scythe',
    category: 'euro',
    categoryLabel: 'Chiến Thuật / Eurogame',
    players: '1–5 người',
    duration: '90–115 phút',
    difficulty: '⭐⭐⭐⭐',
    emoji: '⚙️',
    description: 'Điều khiển Mech khổng lồ, mở rộng lãnh thổ, thu hoạch tài nguyên và làm chủ trung tâm Factory.',
  },

  // Party / Nhóm bạn
  {
    id: 'bg-uno',
    name: 'Bài Uno Vũ Trụ',
    englishName: 'UNO Cosmic Edition',
    category: 'party',
    categoryLabel: 'Party / Nhóm Bạn',
    players: '2–10 người',
    duration: '15–20 phút',
    difficulty: '⭐',
    emoji: '🃏',
    description: 'Bộ bài quốc dân với những pha nối bài +2, +4, Đảo Chiều và hô vang UNO kịch tính tới lá cuối cùng.',
  },
  {
    id: 'bg-exploding-kittens',
    name: 'Mèo Nổ Ngân Hà',
    englishName: 'Exploding Kittens',
    category: 'party',
    categoryLabel: 'Party / Nhóm Bạn',
    players: '2–5 người',
    duration: '15 phút',
    difficulty: '⭐',
    emoji: '💣',
    description: 'Trò chơi rút bài siêu hài hước nơi bạn dùng bút laser, bánh taco mèo và phép thuật để né Mèo Nổ.',
  },
  {
    id: 'bg-dixit',
    name: 'Kể Chuyện Giấc Mơ Dixit',
    englishName: 'Dixit Odyssey',
    category: 'party',
    categoryLabel: 'Party / Nhóm Bạn',
    players: '3–12 người',
    duration: '30 phút',
    difficulty: '⭐',
    emoji: '🎨',
    description: 'Đoán bức tranh siêu thực mộng mơ qua những lời gợi ý thơ mộng, tinh tế mà không quá lộ liễu.',
  },
  {
    id: 'bg-codenames',
    name: 'Mật Danh Tinh Tú Codenames',
    englishName: 'Codenames',
    category: 'party',
    categoryLabel: 'Party / Nhóm Bạn',
    players: '4–8+ người',
    duration: '15–20 phút',
    difficulty: '⭐⭐',
    emoji: '🕵️',
    description: 'Đội trưởng đưa 1 từ khóa duy nhất kết nối nhiều mật danh trên bàn mà không chạm phải Sát Thủ.',
  },
  {
    id: 'bg-jenga',
    name: 'Rút Gỗ Trọng Lực Jenga',
    englishName: 'Jenga Cosmic Tower',
    category: 'party',
    categoryLabel: 'Party / Nhóm Bạn',
    players: '2–8 người',
    duration: '15–20 phút',
    difficulty: '⭐',
    emoji: '🧱',
    description: 'Khéo léo rút từng thanh gỗ pha lê từ thân tháp và đặt lên đỉnh sao cho tòa tháp không sụp đổ.',
  },
  {
    id: 'bg-sushi-go',
    name: 'Băng Chuyền Sushi Sao Băng',
    englishName: 'Sushi Go Party!',
    category: 'party',
    categoryLabel: 'Party / Nhóm Bạn',
    players: '2–8 người',
    duration: '20 phút',
    difficulty: '⭐',
    emoji: '🍣',
    description: 'Chuyền bài tốc độ để gom combo Nigiri, Sashimi, Tempura và tráng miệng Pudding ngọt ngào.',
  },
  {
    id: 'bg-sheriff',
    name: 'Cảnh Sát Trưởng Nottingham',
    englishName: 'Sheriff of Nottingham',
    category: 'party',
    categoryLabel: 'Party / Nhóm Bạn',
    players: '3–5 người',
    duration: '45–60 phút',
    difficulty: '⭐⭐',
    emoji: '🤠',
    description: 'Đàm phán, thuyết phục hoặc lén thông quan những túi hàng quý hiếm qua trạm kiểm soát.',
  },

  // Ẩn vai / Suy luận
  {
    id: 'bg-werewolf',
    name: 'Ma Sói Ultimate Vũ Trụ',
    englishName: 'Ultimate Werewolf',
    category: 'deduction',
    categoryLabel: 'Ẩn Vai / Suy Luận',
    players: '5–30 người',
    duration: '30–45 phút',
    difficulty: '⭐⭐',
    emoji: '🐺',
    description: 'Cuộc đấu trí kinh điển giữa phe Dân Làng (Tiên Tri, Bảo Vệ, Phù Thủy, Thợ Săn) và bầy Ma Sói.',
  },
  {
    id: 'bg-avalon',
    name: 'Hiệp Sĩ Bàn Tròn Avalon',
    englishName: 'The Resistance: Avalon',
    category: 'deduction',
    categoryLabel: 'Ẩn Vai / Suy Luận',
    players: '5–10 người',
    duration: '30 phút',
    difficulty: '⭐⭐⭐',
    emoji: '⚔️',
    description: 'Merlin biết ai là kẻ phản bội nhưng phải ẩn mình khéo léo để dẫn dắt các Hiệp Sĩ hoàn thành nhiệm vụ.',
  },
  {
    id: 'bg-coup',
    name: 'Đảo Chính Hoàng Gia Coup',
    englishName: 'Coup',
    category: 'deduction',
    categoryLabel: 'Ẩn Vai / Suy Luận',
    players: '2–6 người',
    duration: '15 phút',
    difficulty: '⭐⭐',
    emoji: '👑',
    description: 'Đấu tâm lý căng thẳng với Công Tước, Sát Thủ, Đại Sứ, Đô Đốc và Bá Tước Phu Nhân.',
  },
  {
    id: 'bg-bang',
    name: 'Cao Bồi Không Gian Bang!',
    englishName: 'Bang! The Bullet',
    category: 'deduction',
    categoryLabel: 'Ẩn Vai / Suy Luận',
    players: '4–7 người',
    duration: '20–40 phút',
    difficulty: '⭐⭐',
    emoji: '🔫',
    description: 'Cảnh Sát Trưởng, Phó Cảnh Sát, Tội Phạm và Kẻ Phản Bội đấu súng thẻ bài kịch tính.',
  },
  {
    id: 'bg-cluedo',
    name: 'Án Mạng Lâu Đài Sao Cluedo',
    englishName: 'Clue / Cluedo',
    category: 'deduction',
    categoryLabel: 'Ẩn Vai / Suy Luận',
    players: '2–6 người',
    duration: '45 phút',
    difficulty: '⭐⭐',
    emoji: '🔍',
    description: 'Di chuyển qua các căn phòng bí mật để suy luận Thủ Phạm, Hung Khí và Hiện Trường vụ án.',
  },
  {
    id: 'bg-love-letter',
    name: 'Thư Tình Công Chúa Ánh Sao',
    englishName: 'Love Letter',
    category: 'deduction',
    categoryLabel: 'Ẩn Vai / Suy Luận',
    players: '2–6 người',
    duration: '15–20 phút',
    difficulty: '⭐',
    emoji: '💌',
    description: 'Chỉ với 16 lá bài nhân vật hoàng실, hãy suy luận bài trên tay đối thủ để trao thư tới Công Chúa.',
  },

  // Cổ điển / Trí tuệ
  {
    id: 'bg-chess',
    name: 'Cờ Vua Pha Lê Vũ Trụ',
    englishName: 'Cosmic Crystal Chess',
    category: 'classic',
    categoryLabel: 'Cổ Điển / Trí Tuệ',
    players: '2 người',
    duration: '20–60 phút',
    difficulty: '⭐⭐⭐⭐',
    emoji: '♟️',
    description: 'Đỉnh cao chiến thuật 64 ô vuông với Vua, Hậu, Xe, Tượng, Mã và Tốt đúc bằng pha lê ánh sao.',
  },
  {
    id: 'bg-xiangqi',
    name: 'Cờ Tướng Thiên Hà',
    englishName: 'Xiangqi / Chinese Chess',
    category: 'classic',
    categoryLabel: 'Cổ Điển / Trí Tuệ',
    players: '2 người',
    duration: '25–60 phút',
    difficulty: '⭐⭐⭐⭐',
    emoji: '帅',
    description: 'Bàn cờ Sở Hà Hán Giới với Pháo, Mã, Xe, Tượng, Sĩ, Tướng trong những thế trận công thủ biến hóa.',
  },
  {
    id: 'bg-go',
    name: 'Cờ Vây Tinh Vân 19×19',
    englishName: 'Go / Baduk / Weiqi',
    category: 'classic',
    categoryLabel: 'Cổ Điển / Trí Tuệ',
    players: '2 người',
    duration: '45–90 phút',
    difficulty: '⭐⭐⭐⭐⭐',
    emoji: '⚪',
    description: 'Nghệ thuật bao vây lãnh thổ bằng các quân cờ Hắc Tinh và Bạch Tinh trên 361 giao điểm vũ trụ.',
  },
  {
    id: 'bg-gomoku',
    name: 'Cờ Caro Ngôi Sao (Gomoku)',
    englishName: 'Gomoku / Five in a Row',
    category: 'classic',
    categoryLabel: 'Cổ Điển / Trí Tuệ',
    players: '2 người',
    duration: '10–20 phút',
    difficulty: '⭐⭐',
    emoji: '🌟',
    description: 'Trò chơi nối 5 quân liên tiếp quen thuộc với những pha chặn hai đầu và tạo nước đôi sắc bén.',
  },
  {
    id: 'bg-othello',
    name: 'Cờ Lật Ngân Hà (Othello)',
    englishName: 'Othello / Reversi',
    category: 'classic',
    categoryLabel: 'Cổ Điển / Trí Tuệ',
    players: '2 người',
    duration: '15–25 phút',
    difficulty: '⭐⭐⭐',
    emoji: '🌓',
    description: 'Một phút để học, một đời để tinh thông — chiếm 4 góc bàn cờ để lật ngược thế cờ ngoạn mục.',
  },
  {
    id: 'bg-connect4',
    name: 'Thả Quân Nối 4 (Connect Four)',
    englishName: 'Connect 4',
    category: 'classic',
    categoryLabel: 'Cổ Điển / Trí Tuệ',
    players: '2 người',
    duration: '10 phút',
    difficulty: '⭐⭐',
    emoji: '🟣',
    description: 'Thả các đồng xu ánh sao vào khung đứng 7×6 để nối 4 quân trước đối thủ.',
  },
  {
    id: 'bg-battleship',
    name: 'Hạm Đội Không Gian Battleship',
    englishName: 'Battleship Galaxy',
    category: 'classic',
    categoryLabel: 'Cổ Điển / Trí Tuệ',
    players: '2 người',
    duration: '20–30 phút',
    difficulty: '⭐⭐',
    emoji: '🚀',
    description: 'Bố trí hạm đội phi thuyền ẩn trên lưới tọa độ và bắn radar dò tìm vị trí chiến hạm đối phương.',
  },

  // Gia đình / Phiêu lưu
  {
    id: 'bg-monopoly',
    name: 'Cờ Tỷ Phú Vũ Trụ',
    englishName: 'Monopoly Cosmic Edition',
    category: 'family',
    categoryLabel: 'Thẻ Bài / Gia Đình',
    players: '2–6 người',
    duration: '60–90 phút',
    difficulty: '⭐⭐',
    emoji: '🏦',
    description: 'Mua bán hành tinh, xây trạm thu phí ánh sao, rút thẻ Khí Vận và trở thành đại tỷ phú ngân hà.',
  },
  {
    id: 'bg-ludo',
    name: 'Cờ Cá Ngựa Sao Băng',
    englishName: 'Ludo / Aeroplane Chess',
    category: 'family',
    categoryLabel: 'Thẻ Bài / Gia Đình',
    players: '2–4 người',
    duration: '20–30 phút',
    difficulty: '⭐',
    emoji: '🦄',
    description: 'Tung xúc xắc 6 nút để xuất chuồng, đá quân đối thủ về bến và đưa 4 chú cá ngựa lên đỉnh tháp.',
  },
  {
    id: 'bg-machi-koro',
    name: 'Thị Trấn Xúc Xắc Machi Koro',
    englishName: 'Machi Koro',
    category: 'family',
    categoryLabel: 'Thẻ Bài / Gia Đình',
    players: '2–4 người',
    duration: '30 phút',
    difficulty: '⭐',
    emoji: '🏙️',
    description: 'Đổ xúc xắc kích hoạt tiệm bánh, nông trại, quán cafe và hoàn thành 4 công trình biểu tượng.',
  },
  {
    id: 'bg-takenoko',
    name: 'Vườn Trúc Gấu Trúc Vũ Trụ',
    englishName: 'Takenoko',
    category: 'family',
    categoryLabel: 'Thẻ Bài / Gia Đình',
    players: '2–4 người',
    duration: '45 phút',
    difficulty: '⭐⭐',
    emoji: '🐼',
    description: 'Chăm sóc khu vườn trúc đa sắc, dẫn nước tưới tiêu và cho chú Gấu Trúc Tinh Vân ăn măng non.',
  },
  {
    id: 'bg-pandemic',
    name: 'Biệt Đội Cứu Hộ Ngân Hà',
    englishName: 'Pandemic Co-op',
    category: 'family',
    categoryLabel: 'Thẻ Bài / Gia Đình',
    players: '2–4 người',
    duration: '45 phút',
    difficulty: '⭐⭐⭐',
    emoji: '🛡️',
    description: 'Board game phối hợp đồng đội (Co-op) nơi cả nhóm cùng hợp sức bảo vệ các hành tinh khỏi bão từ.',
  },
  {
    id: 'bg-risk',
    name: 'Chinh Phục Thiên Hà Risk',
    englishName: 'Risk: Galactic Conquest',
    category: 'family',
    categoryLabel: 'Thẻ Bài / Gia Đình',
    players: '2–6 người',
    duration: '60–120 phút',
    difficulty: '⭐⭐⭐',
    emoji: '🌍',
    description: 'Điều động binh đoàn ánh sao và đấu xúc xắc chiến thuật để thống nhất các chòm sao trên bản đồ.',
  },
];

interface CosmicCafeDrinkItem {
  id: string;
  name: string;
  category: 'drink' | 'snack' | 'skewer' | 'combo';
  emoji: string;
  tagline: string;
  boardGamePair: string;
}

const COSMIC_CAFE_MENU: CosmicCafeDrinkItem[] = [
  {
    id: 'cafe-latte-d20',
    name: 'Latte Ngân Hà Xúc Xắc D20',
    category: 'drink',
    emoji: '☕',
    tagline: 'Lớp bọt sữa vẽ hình xúc xắc 20 mặt lấp lánh bụi sao vàng',
    boardGamePair: 'Hợp chơi: Catan, Terraforming Mars, D&D',
  },
  {
    id: 'cafe-milktea-catan',
    name: 'Trà Sữa Tinh Vân Lục Giác',
    category: 'drink',
    emoji: '🧋',
    tagline: 'Trân châu pha lê 5 màu đại diện cho 5 nguồn tài nguyên trù phú',
    boardGamePair: 'Hợp chơi: Đảo Catan, Carcassonne',
  },
  {
    id: 'cafe-soda-uno',
    name: 'Soda Sao Băng Đổi Màu +4',
    category: 'drink',
    emoji: '🍹',
    tagline: 'Soda hoa đậu biếc chuyển sắc hồng tím khi khuấy nhẹ cùng đá viên phát sáng',
    boardGamePair: 'Hợp chơi: UNO, Mèo Nổ Vũ Trụ',
  },
  {
    id: 'cafe-cocoa-werewolf',
    name: 'Cacao Nóng Đêm Trăng Sói',
    category: 'drink',
    emoji: '🍫',
    tagline: 'Marshmallow hình mặt trăng tròn nổi trên lớp socola nguyên chất ấm áp',
    boardGamePair: 'Hợp chơi: Ma Sói Ultimate, Avalon, Coup',
  },
  {
    id: 'cafe-matcha-splendor',
    name: 'Matcha Đá Xay Ngọc Lục Bảo',
    category: 'drink',
    emoji: '🍵',
    tagline: 'Matcha Uji thượng hạng phủ kem phô mai mặn và thạch ngọc bích',
    boardGamePair: 'Hợp chơi: Splendor, Azul, 7 Wonders',
  },
  {
    id: 'cafe-peachtea-dixit',
    name: 'Trà Đào Chòm Sao Mộng Mơ',
    category: 'drink',
    emoji: '🍑',
    tagline: 'Hương đào hồng thanh mát điểm xuyết cánh hoa hồng và kẹo sao Konpeito',
    boardGamePair: 'Hợp chơi: Dixit, Love Letter, Takenoko',
  },
  {
    id: 'cafe-cookie-dice',
    name: 'Đĩa Bánh Quy Xúc Xắc May Mắn',
    category: 'snack',
    emoji: '🍪',
    tagline: '6 chiếc bánh quy bơ giòn tan tạo hình mặt xúc xắc từ 1 đến 6 chấm socola',
    boardGamePair: 'Hợp chơi: Cờ Tỷ Phú, Cờ Cá Ngựa, Yahtzee',
  },
  {
    id: 'cafe-macaron-azul',
    name: 'Khay Macaron Tinh Cầu Azul',
    category: 'snack',
    emoji: '🧁',
    tagline: 'Vỏ bánh macaron họa tiết gạch hoa Bồ Đào Nha nhân kem dâu, hồ trăn và việt quất',
    boardGamePair: 'Hợp chơi: Azul, Cờ Vua, Othello',
  },
  {
    id: 'cafe-croissant-star',
    name: 'Croissant Bơ Ánh Sao Nóng Hổi',
    category: 'snack',
    emoji: '🥐',
    tagline: 'Bánh sừng bò ngàn lớp phủ sốt phô mai tan chảy và hạnh nhân lát',
    boardGamePair: 'Hợp chơi: Ticket to Ride, Wingspan',
  },
  {
    id: 'cafe-waffle-galaxy',
    name: 'Waffle Tổ Ong Lục Giác Ngân Hà',
    category: 'snack',
    emoji: '🧇',
    tagline: 'Bánh waffle giòn rụm hình bàn cờ tổ ong dùng kèm kem vani và siro phong',
    boardGamePair: 'Hợp chơi: Cờ Caro, Connect 4, Catan',
  },
  {
    id: 'cafe-popcorn-cosmic',
    name: 'Xô Bắp Rang Phô Mai Vũ Trụ',
    category: 'snack',
    emoji: '🍿',
    tagline: 'Bắp rang bơ phù thủy tẩm bụi sao vàng lấp lánh — ăn đến đâu nổ tung cảm xúc đến đó, tuyệt đối không dính tay để bảo vệ thẻ bài.',
    boardGamePair: 'Hợp chơi: Codenames, Bang!, Sushi Go',
  },
  {
    id: 'cafe-snack-potato-cheese',
    name: 'Snack Khoai Tây Phô Mai Trứng Muối',
    category: 'snack',
    emoji: '🥔',
    tagline: 'Khoai tây chiên giòn yểm bùa phô mai hoàng gia và trứng muối tinh tú, mang lại vận may 100% trong mọi lượt xúc xắc.',
    boardGamePair: 'Hợp chơi: UNO, Mèo Nổ, Cờ Tỷ Phú',
  },
  {
    id: 'cafe-snack-pretzel-honey',
    name: 'Bánh Pretzel Mật Ong Bơ Mini',
    category: 'snack',
    emoji: '🥨',
    tagline: 'Bánh pretzel xoắn phong ấn mật ong phép thuật và bơ tiên nữ, nhấm nháp giúp tăng cường 200% trí tuệ chiến thuật.',
    boardGamePair: 'Hợp chơi: Dixit, Ticket to Ride',
  },
  {
    id: 'cafe-skewer-fishball',
    name: 'Xiên Cá Viên Chiên Giòn Sốt Ớt Ngọt',
    category: 'skewer',
    emoji: '🍢',
    tagline: 'Cá viên chiên giòn từ đầm lầy phép thuật rưới đẫm sốt ớt đỏ dung nham, cắn ngập răng giòn tan sảng khoái.',
    boardGamePair: 'Hợp chơi: Cờ Cá Ngựa, Connect 4, Caro',
  },
  {
    id: 'cafe-skewer-mozzarella',
    name: 'Xiên Phô Mai Mozzarella Kéo Sợi',
    category: 'skewer',
    emoji: '🧀',
    tagline: 'Thanh phô mai kéo sợi Ngân Hà bọc bơ phép thuật — kéo dài vô tận như dải ngân hà và thơm lừng béo ngậy.',
    boardGamePair: 'Hợp chơi: Catan, Azul, Splendor',
  },
  {
    id: 'cafe-skewer-beefball',
    name: 'Xiên Bò Viên Nướng Mật Ong Tiêu',
    category: 'skewer',
    emoji: '🍡',
    tagline: 'Bò viên tẩm mật ong rừng thiêng nướng trên than hồng tinh tú, ăn vào bừng sáng sức mạnh trong mỗi ván đấu.',
    boardGamePair: 'Hợp chơi: Ma Sói, Avalon, Coup',
  },
  {
    id: 'cafe-skewer-sausage',
    name: 'Xúc Xích Đức Xông Khói Sốt Mayonnaise',
    category: 'skewer',
    emoji: '🌭',
    tagline: 'Xúc xích Đức khứa hoa phù thủy chiên phồng xốt mayonnaise ánh trăng, đánh thức vị giác ngay lập tức.',
    boardGamePair: 'Hợp chơi: Bang!, Machi Koro',
  },
  {
    id: 'cafe-soda-ocean',
    name: 'Soda Blue Curacao Ocean Wave',
    category: 'drink',
    emoji: '🥤',
    tagline: 'Soda Đại Dương Xanh pha từ nước suối tiên tri và thạch nha đam trăng rằm, uống vào thấu triệt mọi nước đi của đối thủ.',
    boardGamePair: 'Hợp chơi: Cờ Tỷ Phú, Cờ Vua',
  },
  {
    id: 'cafe-soda-strawberry-float',
    name: 'Soda Dâu Hồng Bọt Mịn Kem Tươi',
    category: 'drink',
    emoji: '🍓',
    tagline: 'Soda dâu hồng bọt mịn yểm bùa tình yêu, phủ viên kem vani mây trắng bồng bềnh ngọt ngào.',
    boardGamePair: 'Hợp chơi: Love Letter, Dixit',
  },
  {
    id: 'cafe-soda-peach',
    name: 'Soda Đào Vàng Nắng Hạ Lô Hội',
    category: 'drink',
    emoji: '🍑',
    tagline: 'Soda đào vàng chiết xuất từ vườn mộng mơ của xứ sở thần tiên, giải nhiệt tức thì trong mọi ván đấu căng thẳng.',
    boardGamePair: 'Hợp chơi: Wingspan, Takenoko',
  },
  {
    id: 'cafe-soda-grape-mint',
    name: 'Soda Nho Tím Pha Lê Bạc Hà',
    category: 'drink',
    emoji: '🍇',
    tagline: 'Soda nho tím pha lê lắc cùng lá bạc hà tinh linh đêm, mang lại sự bình tĩnh tuyệt đối và phán đoán thiên tài.',
    boardGamePair: 'Hợp chơi: Ma Sói, Mèo Nổ',
  },
  {
    id: 'cafe-vip-combo',
    name: 'Combo VIP Bàn Board Game Thâu Đêm',
    category: 'combo',
    emoji: '👑',
    tagline: 'Đặc quyền tối cao: 4 ly soda phép thuật + 2 đĩa xiên chiên hoàng gia + Xô bắp rang phù thủy + Thẻ vàng thuê trọn bộ 36 Board Game!',
    boardGamePair: 'Đặc quyền Chủ Tiệm & Hội Bạn Thân',
  },
];

interface MonopolyTile {
  index: number;
  name: string;
  emoji: string;
  type: 'go' | 'planet' | 'chance' | 'tax' | 'jackpot' | 'portal';
  cost: number;
  rent: number;
}

const MONOPOLY_TILES: MonopolyTile[] = [
  { index: 0, name: 'Trạm Khởi Hành GO', emoji: '🚀', type: 'go', cost: 0, rent: 0 },
  { index: 1, name: 'Hành Tinh Dâu Tây', emoji: '🍓', type: 'planet', cost: 120, rent: 60 },
  { index: 2, name: 'Thẻ Cơ Hội Vũ Trụ', emoji: '🔮', type: 'chance', cost: 0, rent: 0 },
  { index: 3, name: 'Tiệm Trà Sao Băng', emoji: '🧋', type: 'planet', cost: 150, rent: 80 },
  { index: 4, name: 'Thuế Bụi Sao', emoji: '💫', type: 'tax', cost: 0, rent: 50 },
  { index: 5, name: 'Đảo Mặt Trăng Khuyết', emoji: '🌙', type: 'planet', cost: 180, rent: 95 },
  { index: 6, name: 'Thành Phố Pha Lê', emoji: '💎', type: 'planet', cost: 200, rent: 110 },
  { index: 7, name: 'Thẻ Khí Vận Ngân Hà', emoji: '🌠', type: 'chance', cost: 0, rent: 0 },
  { index: 8, name: 'Kho Báu Tinh Vân', emoji: '🎁', type: 'jackpot', cost: 0, rent: 0 },
  { index: 9, name: 'Vườn Thực Vật Ánh Sao', emoji: '🌸', type: 'planet', cost: 220, rent: 125 },
  { index: 10, name: 'Trạm Năng Lượng Mặt Trời', emoji: '☀️', type: 'planet', cost: 250, rent: 140 },
  { index: 11, name: 'Thẻ Cơ Hội Tinh Tú', emoji: '✨', type: 'chance', cost: 0, rent: 0 },
  { index: 12, name: 'Cổng Dịch Chuyển', emoji: '🌀', type: 'portal', cost: 0, rent: 0 },
  { index: 13, name: 'Lâu Đài Hoàng Đạo', emoji: '🏰', type: 'planet', cost: 280, rent: 160 },
  { index: 14, name: 'Đài Quan Sát Thiên Văn', emoji: '🔭', type: 'planet', cost: 310, rent: 185 },
  { index: 15, name: 'Đế Chế Thiên Hà Tối Cao', emoji: '👑', type: 'planet', cost: 360, rent: 220 },
];

type UnoColor = 'rose' | 'indigo' | 'amber' | 'emerald';

interface UnoCard {
  id: string;
  color: UnoColor;
  label: string;
  value: string;
  emoji: string;
  isSpecial?: boolean;
}

const UNO_COLOR_STYLES: Record<UnoColor, { name: string; bg: string; border: string; text: string }> = {
  rose: {
    name: 'Hồng Tinh Vân',
    bg: 'bg-rose-500 text-white',
    border: 'border-rose-300',
    text: 'text-rose-600 dark:text-rose-300',
  },
  indigo: {
    name: 'Lam Ngân Hà',
    bg: 'bg-indigo-600 text-white',
    border: 'border-indigo-300',
    text: 'text-indigo-600 dark:text-indigo-300',
  },
  amber: {
    name: 'Vàng Ánh Sao',
    bg: 'bg-amber-500 text-white',
    border: 'border-amber-300',
    text: 'text-amber-600 dark:text-amber-300',
  },
  emerald: {
    name: 'Lục Ngọc Bích',
    bg: 'bg-emerald-600 text-white',
    border: 'border-emerald-300',
    text: 'text-emerald-600 dark:text-emerald-300',
  },
};

function createRandomUnoCard(seed: string): UnoCard {
  const colors: UnoColor[] = ['rose', 'indigo', 'amber', 'emerald'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const pool = [
    { value: '0', label: 'Số 0 Tinh Vân', emoji: '0️⃣', isSpecial: false },
    { value: '1', label: 'Số 1 Ánh Sao', emoji: '1️⃣', isSpecial: false },
    { value: '2', label: 'Số 2 Song Tinh', emoji: '2️⃣', isSpecial: false },
    { value: '3', label: 'Số 3 Tam Giác', emoji: '3️⃣', isSpecial: false },
    { value: '4', label: 'Số 4 Tứ Phương', emoji: '4️⃣', isSpecial: false },
    { value: '5', label: 'Số 5 Ngũ Hành', emoji: '5️⃣', isSpecial: false },
    { value: '6', label: 'Số 6 Lục Giác', emoji: '6️⃣', isSpecial: false },
    { value: '7', label: 'Số 7 Bắc Đẩu', emoji: '7️⃣', isSpecial: false },
    { value: '8', label: 'Số 8 Vô Cực', emoji: '8️⃣', isSpecial: false },
    { value: '9', label: 'Số 9 Cửu Thiên', emoji: '9️⃣', isSpecial: false },
    { value: 'SKIP', label: 'Cấm Lượt (Skip)', emoji: '🚫', isSpecial: true },
    { value: 'REV', label: 'Đảo Chiều (Reverse)', emoji: '🔄', isSpecial: true },
    { value: 'PLUS2', label: 'Rút +2 Lá (+2)', emoji: '⚡', isSpecial: true },
    { value: 'WILD', label: 'Đổi Màu Vũ Trụ', emoji: '🌈', isSpecial: true },
    { value: 'WILD4', label: 'Đại Vũ Trụ Rút +4', emoji: '🔥', isSpecial: true },
  ];
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return {
    id: `${seed}-${Math.random().toString(36).slice(2, 7)}`,
    color,
    label: pick.label,
    value: pick.value,
    emoji: pick.emoji,
    isSpecial: pick.isSpecial,
  };
}

const MASTERMIND_GEMS = [
  { id: 'ruby', emoji: '❤️', name: 'Hồng Ngọc' },
  { id: 'sapphire', emoji: '💙', name: 'Lam Ngọc' },
  { id: 'emerald', emoji: '💚', name: 'Lục Bảo' },
  { id: 'topaz', emoji: '💛', name: 'Hoàng Ngọc' },
  { id: 'amethyst', emoji: '💜', name: 'Thạch Anh Tím' },
  { id: 'diamond', emoji: '💎', name: 'Kim Cương Sao' },
];

export const BoardGameCafeView: React.FC<BoardGameCafeViewProps> = ({
  location,
  onBack,
}) => {
  const { entertainment, rewardActivity } = useBakery();
  const expInfo = getExpProgressInfo(entertainment.exp || 0);

  const [mainTab, setMainTab] = useState<CafeMainTab>('playable-arena');
  const [activeGameId, setActiveGameId] = useState<PlayableGameId>('uno');

  // Reward toast state
  const [lastRewardBanner, setLastRewardBanner] = useState<{
    title: string;
    note: string;
    dream: number;
    candy: number;
    star: number;
    exp: number;
  } | null>(null);

  const grantBoardGameReward = (title: string, note: string, inventoryItem?: string) => {
    const res = rewardActivity({
      locationId: location.id,
      coins: location.baseCoins || 460,
      exp: location.baseExp || 380,
      item: inventoryItem
        ? {
            id: `bg-${inventoryItem.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}`,
            name: inventoryItem,
            emoji: '🎲',
            category: 'item',
            rarity: 'Hiếm',
            description: `${title} — ${note}`,
          }
        : undefined,
      toastText: `${title} — ${note}`,
    });
    if (res) {
      setLastRewardBanner({
        title,
        note,
        dream: res.dreamTotal,
        candy: res.candyTotal,
        star: res.starTotal,
        exp: res.expGained,
      });
    }
    return res;
  };

  // ============================================================================
  // 1. GOMOKU (CỜ CARO VŨ TRỤ 9x9 - 5 IN A ROW)
  // ============================================================================
  const GOMOKU_SIZE = 9;
  const [gomokuBoard, setGomokuBoard] = useState<Array<'player' | 'ai' | null>>(() =>
    Array(GOMOKU_SIZE * GOMOKU_SIZE).fill(null)
  );
  const [gomokuStatus, setGomokuStatus] = useState<string>(
    'Lượt của anh (🌟): Hãy đặt 5 ngôi sao liên tiếp ngang, dọc hoặc chéo!'
  );
  const [gomokuWins, setGomokuWins] = useState<number>(0);

  const checkGomokuLine = (
    board: Array<'player' | 'ai' | null>,
    who: 'player' | 'ai',
    targetLen = 5
  ): boolean => {
    const dirs = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ];
    for (let r = 0; r < GOMOKU_SIZE; r++) {
      for (let c = 0; c < GOMOKU_SIZE; c++) {
        if (board[r * GOMOKU_SIZE + c] !== who) continue;
        for (const [dr, dc] of dirs) {
          let count = 1;
          for (let step = 1; step < targetLen; step++) {
            const nr = r + dr * step;
            const nc = c + dc * step;
            if (
              nr < 0 ||
              nr >= GOMOKU_SIZE ||
              nc < 0 ||
              nc >= GOMOKU_SIZE ||
              board[nr * GOMOKU_SIZE + nc] !== who
            ) {
              break;
            }
            count++;
          }
          if (count >= targetLen) return true;
        }
      }
    }
    return false;
  };

  const pickBestGomokuAiMove = (board: Array<'player' | 'ai' | null>): number => {
    const emptyIndices = board
      .map((v, i) => (v === null ? i : -1))
      .filter((i) => i !== -1);
    if (emptyIndices.length === 0) return -1;

    // 1. Check immediate AI win (5) or player block (5) or 4-in-a-row
    for (const targetLen of [5, 4, 3]) {
      for (const who of ['ai', 'player'] as const) {
        for (const idx of emptyIndices) {
          const clone = [...board];
          clone[idx] = who;
          if (checkGomokuLine(clone, who, targetLen)) {
            return idx;
          }
        }
      }
    }

    // 2. Pick cell adjacent to existing stones near center
    const center = Math.floor(GOMOKU_SIZE / 2);
    let bestIdx = emptyIndices[0];
    let bestScore = -999;
    for (const idx of emptyIndices) {
      const r = Math.floor(idx / GOMOKU_SIZE);
      const c = idx % GOMOKU_SIZE;
      let score = 10 - (Math.abs(r - center) + Math.abs(c - center));
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < GOMOKU_SIZE && nc >= 0 && nc < GOMOKU_SIZE) {
            const neighbor = board[nr * GOMOKU_SIZE + nc];
            if (neighbor === 'player') score += 4;
            if (neighbor === 'ai') score += 3;
          }
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    }
    return bestIdx;
  };

  const handleGomokuClick = (index: number) => {
    if (gomokuBoard[index] !== null) return;
    const next = [...gomokuBoard];
    next[index] = 'player';

    if (checkGomokuLine(next, 'player', 5)) {
      setGomokuBoard(next);
      setGomokuWins((w) => w + 1);
      setGomokuStatus('🎉 Tuyệt đỉnh! Anh đã nối thành công 5 Ngôi Sao Vũ Trụ!');
      grantBoardGameReward(
        'Thắng Cờ Caro Vũ Trụ 9×9',
        'Nối 5 ngôi sao chiến thắng AI Tiệm Cafe',
        '🌟 Huy Hiệu Kỳ Thủ Caro Vũ Trụ'
      );
      return;
    }

    const aiIdx = pickBestGomokuAiMove(next);
    if (aiIdx === -1) {
      setGomokuBoard(next);
      setGomokuStatus('🤝 Bàn cờ hòa đầy sao! Thưởng ván cờ trí tuệ!');
      grantBoardGameReward('Hoàn thành ván Cờ Caro Vũ Trụ', 'Đấu trí kịch tính');
      return;
    }

    next[aiIdx] = 'ai';
    setGomokuBoard(next);

    if (checkGomokuLine(next, 'ai', 5)) {
      setGomokuStatus('🔮 AI Tiệm Cafe vừa nối 5 viên pha lê! Anh vẫn nhận thưởng EXP cày cấp nhé!');
      grantBoardGameReward('Đấu Cờ Caro Vũ Trụ 9×9', 'Hoàn thành ván đấu cùng AI Tiệm Cafe');
      return;
    }

    const playerStones = next.filter((x) => x === 'player').length;
    if (playerStones % 4 === 0) {
      grantBoardGameReward(
        'Combo Nước Cờ Caro Tinh Tú',
        `Đã triển khai ${playerStones} nước cờ chiến thuật`
      );
    }
    setGomokuStatus(`Lượt của anh (🌟) — Đã đi ${playerStones} nước cờ trên bàn thiên hà.`);
  };

  const resetGomoku = () => {
    setGomokuBoard(Array(GOMOKU_SIZE * GOMOKU_SIZE).fill(null));
    setGomokuStatus('Bàn cờ Caro Vũ Trụ 9×9 mới đã sẵn sàng! Lượt của anh (🌟).');
  };

  // ============================================================================
  // 2. OTHELLO / REVERSI (CỜ LẬT NGÂN HÀ 6x6)
  // ============================================================================
  const OTHELLO_SIZE = 6;
  const createInitialOthello = (): Array<'player' | 'ai' | null> => {
    const b: Array<'player' | 'ai' | null> = Array(OTHELLO_SIZE * OTHELLO_SIZE).fill(null);
    const mid = OTHELLO_SIZE / 2;
    b[(mid - 1) * OTHELLO_SIZE + (mid - 1)] = 'ai';
    b[(mid - 1) * OTHELLO_SIZE + mid] = 'player';
    b[mid * OTHELLO_SIZE + (mid - 1)] = 'player';
    b[mid * OTHELLO_SIZE + mid] = 'ai';
    return b;
  };

  const [othelloBoard, setOthelloBoard] = useState<Array<'player' | 'ai' | null>>(
    createInitialOthello
  );
  const [othelloStatus, setOthelloStatus] = useState<string>(
    'Kẹp quân 🔮 của AI ở giữa để lật thành quân 🌕 của anh!'
  );

  const getOthelloFlips = (
    board: Array<'player' | 'ai' | null>,
    index: number,
    who: 'player' | 'ai'
  ): number[] => {
    if (board[index] !== null) return [];
    const opp = who === 'player' ? 'ai' : 'player';
    const r0 = Math.floor(index / OTHELLO_SIZE);
    const c0 = index % OTHELLO_SIZE;
    const dirs = [
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 0],
      [1, 1],
    ];
    const allFlips: number[] = [];
    for (const [dr, dc] of dirs) {
      const line: number[] = [];
      let r = r0 + dr;
      let c = c0 + dc;
      while (r >= 0 && r < OTHELLO_SIZE && c >= 0 && c < OTHELLO_SIZE) {
        const cell = board[r * OTHELLO_SIZE + c];
        if (cell === opp) {
          line.push(r * OTHELLO_SIZE + c);
        } else if (cell === who) {
          if (line.length > 0) allFlips.push(...line);
          break;
        } else {
          break;
        }
        r += dr;
        c += dc;
      }
    }
    return allFlips;
  };

  const handleOthelloClick = (index: number) => {
    const flips = getOthelloFlips(othelloBoard, index, 'player');
    if (flips.length === 0) return;

    const next = [...othelloBoard];
    next[index] = 'player';
    flips.forEach((f) => {
      next[f] = 'player';
    });

    // AI move
    let bestAiIdx = -1;
    let bestAiFlips: number[] = [];
    for (let i = 0; i < next.length; i++) {
      const af = getOthelloFlips(next, i, 'ai');
      if (af.length > bestAiFlips.length) {
        bestAiFlips = af;
        bestAiIdx = i;
      }
    }

    if (bestAiIdx !== -1) {
      next[bestAiIdx] = 'ai';
      bestAiFlips.forEach((f) => {
        next[f] = 'ai';
      });
    }

    setOthelloBoard(next);
    const pCount = next.filter((x) => x === 'player').length;
    const aCount = next.filter((x) => x === 'ai').length;

    const hasPlayerMove = next.some((_, i) => getOthelloFlips(next, i, 'player').length > 0);
    if (!hasPlayerMove) {
      const won = pCount >= aCount;
      setOthelloStatus(
        won
          ? `🏆 Kết thúc ván! Anh thắng áp đảo ${pCount} 🌕 vs ${aCount} 🔮!`
          : `✨ Ván cờ kết thúc (${pCount} 🌕 - ${aCount} 🔮). Anh vẫn nhận trọn gói EXP cày cấp!`
      );
      grantBoardGameReward(
        'Hoàn thành Cờ Lật Ngân Hà (Othello)',
        `Tỷ số lật quân: ${pCount} Mặt Trăng vs ${aCount} Tinh Cầu`,
        won ? '🌓 Quân Cờ Othello Ngân Hà' : undefined
      );
    } else {
      setOthelloStatus(
        `Đã lật +${flips.length} quân! Tỷ số hiện tại: Anh ${pCount} 🌕 — AI ${aCount} 🔮`
      );
      if (flips.length >= 2) {
        grantBoardGameReward(
          'Combo Lật Quân Othello',
          `Lật liên hoàn ${flips.length} quân cờ ngân hà`
        );
      }
    }
  };

  // ============================================================================
  // 3. COSMIC MONOPOLY (CỜ TỶ PHÚ TINH VÂN - 16 TILES)
  // ============================================================================
  const [monopolyPos, setMonopolyPos] = useState<number>(0);
  const [monopolyCoins, setMonopolyCoins] = useState<number>(1500);
  const [monopolyOwned, setMonopolyOwned] = useState<Record<number, number>>({});
  const [monopolyDice, setMonopolyDice] = useState<[number, number]>([6, 6]);
  const [monopolyLaps, setMonopolyLaps] = useState<number>(0);
  const [monopolyLog, setMonopolyLog] = useState<string>(
    'Nhấn "Tung Xúc Xắc Di Chuyển" để du hành qua 16 hành tinh và xây dựng Đế Chế Tỷ Phú!'
  );

  const handleRollMonopoly = () => {
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const steps = d1 + d2;
    const rawNext = monopolyPos + steps;
    const passedGo = rawNext >= MONOPOLY_TILES.length;
    const nextPos = rawNext % MONOPOLY_TILES.length;
    const tile = MONOPOLY_TILES[nextPos];

    let coinDelta = passedGo ? 300 : 0;
    let msg = `🎲 Tung được ${d1} + ${d2} = ${steps} bước → Đến [${tile.emoji} ${tile.name}].`;

    if (passedGo) {
      setMonopolyLaps((l) => l + 1);
      msg += ' 🚀 Đi qua Trạm GO nhận +300 Xu Vũ Trụ!';
    }

    if (tile.type === 'chance') {
      const bonus = 180 + Math.floor(Math.random() * 150);
      coinDelta += bonus;
      msg += ` 🔮 Thẻ Cơ Hội Tinh Vân tặng anh +${bonus} Xu Vũ Trụ!`;
    } else if (tile.type === 'jackpot') {
      coinDelta += 400;
      msg += ' 🎁 Mở Kho Báu Tinh Vân trúng lớn +400 Xu Vũ Trụ!';
    } else if (tile.type === 'tax') {
      coinDelta -= 50;
      msg += ' 💫 Đóng phí bảo trì đường sao -50 Xu.';
    } else if (tile.type === 'portal') {
      coinDelta += 220;
      msg += ' 🌀 Bước qua Cổng Dịch Chuyển nhận năng lượng +220 Xu!';
    } else if (tile.type === 'planet' && monopolyOwned[nextPos]) {
      const starLevel = monopolyOwned[nextPos];
      const income = tile.rent * starLevel;
      coinDelta += income;
      msg += ` 🏰 Hành tinh của anh (${starLevel}⭐) thu lợi nhuận +${income} Xu!`;
    }

    setMonopolyDice([d1, d2]);
    setMonopolyPos(nextPos);
    setMonopolyCoins((c) => Math.max(200, c + coinDelta));
    setMonopolyLog(msg);

    grantBoardGameReward(
      `Cờ Tỷ Phú Tinh Vân: ${tile.name}`,
      `Tung xúc xắc ${d1}+${d2}=${steps} bước`,
      passedGo ? '🪐 Sổ Đỏ Hành Tinh Tỷ Phú' : undefined
    );
  };

  const handleBuyOrUpgradeMonopolyPlanet = () => {
    const tile = MONOPOLY_TILES[monopolyPos];
    if (tile.type !== 'planet') return;
    const currentLevel = monopolyOwned[monopolyPos] || 0;
    if (currentLevel >= 3) return;
    const price = currentLevel === 0 ? tile.cost : Math.round(tile.cost * 0.75);
    setMonopolyCoins((c) => Math.max(100, c - price + 120));
    setMonopolyOwned((prev) => ({ ...prev, [monopolyPos]: currentLevel + 1 }));
    setMonopolyLog(
      `🏰 Đã nâng cấp [${tile.emoji} ${tile.name}] lên cấp ${currentLevel + 1}⭐! Nhận thưởng Đầu Tư Bất Động Sản Vũ Trụ!`
    );
    grantBoardGameReward(
      `Sở hữu ${tile.name} (${currentLevel + 1}⭐)`,
      'Đầu tư bất động sản Cờ Tỷ Phú Tinh Vân',
      `🏰 Lâu Đài ${tile.name}`
    );
  };

  // ============================================================================
  // 4. COSMIC LUDO (CỜ CÁ NGỰA SAO BĂNG)
  // ============================================================================
  const LUDO_GOAL = 20;
  const [ludoPlayerSteeds, setLudoPlayerSteeds] = useState<number[]>([0, 0, 0, 0]);
  const [ludoAiSteeds, setLudoAiSteeds] = useState<number[]>([0, 0, 0, 0]);
  const [ludoDie, setLudoDie] = useState<number>(6);
  const [ludoLog, setLudoLog] = useState<string>(
    'Tung xúc xắc Sao Băng để đưa 4 chiến mã 🦄 về đích Lâu Đài Vũ Trụ (Mốc 20)!'
  );

  const handleRollLudo = (steedIdx: number) => {
    const roll = Math.floor(Math.random() * 6) + 1;
    setLudoDie(roll);

    const nextPlayer = [...ludoPlayerSteeds];
    const current = nextPlayer[steedIdx];
    const advanced = Math.min(LUDO_GOAL, current + roll + (roll === 6 ? 2 : 0));
    nextPlayer[steedIdx] = advanced;

    // AI also advances a random steed
    const nextAi = [...ludoAiSteeds];
    const aiPick = nextAi.findIndex((p) => p < LUDO_GOAL);
    if (aiPick !== -1) {
      const aiRoll = Math.floor(Math.random() * 5) + 1;
      nextAi[aiPick] = Math.min(LUDO_GOAL, nextAi[aiPick] + aiRoll);
    }

    setLudoPlayerSteeds(nextPlayer);
    setLudoAiSteeds(nextAi);

    const finishedCount = nextPlayer.filter((p) => p >= LUDO_GOAL).length;
    if (advanced >= LUDO_GOAL && current < LUDO_GOAL) {
      setLudoLog(
        `🏆 Chiến mã 🦄 #${steedIdx + 1} đã bay thẳng vào Lâu Đài Vũ Trụ (${finishedCount}/4 về đích)!`
      );
      grantBoardGameReward(
        `Cá Ngựa Sao Băng #${steedIdx + 1} Về Đích!`,
        `Tung được ${roll} nút đưa chiến mã lên đỉnh tháp`,
        '🦄 Tượng Cá Ngựa Sao Băng'
      );
    } else {
      setLudoLog(
        `🎲 Tung được ${roll} nút${roll === 6 ? ' (Bonus +2 bước Phi Nước Đại!)' : ''} → Chiến mã 🦄 #${steedIdx + 1} tiến tới ô ${advanced}/${LUDO_GOAL}!`
      );
      grantBoardGameReward(
        'Đua Cờ Cá Ngựa Sao Băng',
        `Chiến mã #${steedIdx + 1} tiến lên ô ${advanced}/${LUDO_GOAL}`
      );
    }
  };

  const resetLudo = () => {
    setLudoPlayerSteeds([0, 0, 0, 0]);
    setLudoAiSteeds([0, 0, 0, 0]);
    setLudoLog('Cuộc đua Cờ Cá Ngựa Sao Băng mới đã bắt đầu!');
  };

  // ============================================================================
  // 5. COSMIC CONNECT 4 (THẢ QUÂN NỐI 4 - 7x6)
  // ============================================================================
  const C4_COLS = 7;
  const C4_ROWS = 6;
  const [c4Board, setC4Board] = useState<Array<'player' | 'ai' | null>>(() =>
    Array(C4_ROWS * C4_COLS).fill(null)
  );
  const [c4Status, setC4Status] = useState<string>(
    'Chọn 1 trong 7 cột trọng lực để thả ngọc ánh sao 🌟 nối thành hàng 4!'
  );

  const checkConnect4Win = (
    board: Array<'player' | 'ai' | null>,
    who: 'player' | 'ai'
  ): boolean => {
    const dirs = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ];
    for (let r = 0; r < C4_ROWS; r++) {
      for (let c = 0; c < C4_COLS; c++) {
        if (board[r * C4_COLS + c] !== who) continue;
        for (const [dr, dc] of dirs) {
          let count = 1;
          for (let s = 1; s < 4; s++) {
            const nr = r + dr * s;
            const nc = c + dc * s;
            if (
              nr < 0 ||
              nr >= C4_ROWS ||
              nc < 0 ||
              nc >= C4_COLS ||
              board[nr * C4_COLS + nc] !== who
            ) {
              break;
            }
            count++;
          }
          if (count >= 4) return true;
        }
      }
    }
    return false;
  };

  const dropConnect4Disc = (
    board: Array<'player' | 'ai' | null>,
    col: number,
    who: 'player' | 'ai'
  ): number => {
    for (let r = C4_ROWS - 1; r >= 0; r--) {
      const idx = r * C4_COLS + col;
      if (board[idx] === null) {
        board[idx] = who;
        return idx;
      }
    }
    return -1;
  };

  const handleConnect4Drop = (col: number) => {
    const next = [...c4Board];
    const placedIdx = dropConnect4Disc(next, col, 'player');
    if (placedIdx === -1) return;

    if (checkConnect4Win(next, 'player')) {
      setC4Board(next);
      setC4Status('🎉 Chiến thắng! Anh đã nối 4 viên Ngọc Ánh Sao thẳng hàng!');
      grantBoardGameReward(
        'Thắng Thả Quân Nối 4 (Connect 4)',
        'Nối 4 ngọc ánh sao chiến thắng AI',
        '🟣 Ngọc Trọng Lực Connect 4'
      );
      return;
    }

    // AI chooses a column
    const availableCols = Array.from({ length: C4_COLS }, (_, c) => c).filter(
      (c) => next[c] === null
    );
    if (availableCols.length > 0) {
      let chosenCol = availableCols[Math.floor(Math.random() * availableCols.length)];
      // Try winning or blocking
      for (const who of ['ai', 'player'] as const) {
        for (const candidateCol of availableCols) {
          const sim = [...next];
          dropConnect4Disc(sim, candidateCol, who);
          if (checkConnect4Win(sim, who)) {
            chosenCol = candidateCol;
            break;
          }
        }
      }
      dropConnect4Disc(next, chosenCol, 'ai');
    }

    setC4Board(next);
    if (checkConnect4Win(next, 'ai')) {
      setC4Status('🔮 AI vừa nối 4 viên pha lê! Anh vẫn được thưởng EXP ván đấu!');
      grantBoardGameReward('Đấu Thả Quân Nối 4', 'Hoàn thành ván Connect 4 cùng AI');
    } else {
      const count = next.filter((x) => x === 'player').length;
      setC4Status(`Đã thả ngọc vào cột #${col + 1} (${count} quân trên bàn).`);
      if (count % 3 === 0) {
        grantBoardGameReward('Chuỗi Thả Quân Connect 4', `Đã thả ${count} viên ngọc trọng lực`);
      }
    }
  };

  // ============================================================================
  // 6. COSMIC UNO (ĐẤU BÀI UNO VŨ TRỤ 108 LÁ - BÀN 4 NGƯỜI)
  // ============================================================================
  const [unoHand, setUnoHand] = useState<UnoCard[]>(() =>
    Array.from({ length: 7 }, (_, i) => createRandomUnoCard(`init-${i}`))
  );
  const [unoTopCard, setUnoTopCard] = useState<UnoCard>(() =>
    createRandomUnoCard('top-0')
  );
  const [unoAiCount, setUnoAiCount] = useState<number>(5);
  const [unoBunnyCount, setUnoBunnyCount] = useState<number>(6);
  const [unoFoxCount, setUnoFoxCount] = useState<number>(4);
  const [unoDirection, setUnoDirection] = useState<'cw' | 'ccw'>('cw');
  const [unoWins, setUnoWins] = useState<number>(0);
  const [unoCalled, setUnoCalled] = useState<boolean>(false);
  const [unoStatus, setUnoStatus] = useState<string>(
    'Đánh lá bài cùng Màu, cùng Số/Ký hiệu hoặc tung lá Đổi Màu 🌈 / Đại Vũ Trụ +4 🔥!'
  );

  const canPlayUnoCard = (card: UnoCard, top: UnoCard): boolean => {
    if (card.value === 'WILD' || card.value === 'WILD4') return true;
    return card.color === top.color || card.value === top.value;
  };

  const handleChangeUnoColor = (newColor: UnoColor) => {
    setUnoTopCard((prev) => ({
      ...prev,
      color: newColor,
    }));
    setUnoStatus(
      `🌈 Đã đổi màu bàn đấu UNO sang [${UNO_COLOR_STYLES[newColor].name}]! Lượt của anh tiếp tục!`
    );
  };

  const handleCallUnoShout = () => {
    setUnoCalled(true);
    setUnoStatus('🔔 "UNO!!!" — Anh vừa hô vang UNO chấn động cả Tiệm Cafe Vũ Trụ! Nhận thưởng nóng!');
    grantBoardGameReward(
      'Hô Vang UNO Vũ Trụ!',
      'Báo hiệu UNO kịch tính trên bàn đấu 4 người',
      '🔔 Huy Hiệu Hô Vang UNO'
    );
  };

  const handlePlayUnoCard = (card: UnoCard) => {
    if (!canPlayUnoCard(card, unoTopCard)) {
      setUnoStatus('⚠️ Lá bài này chưa khớp Màu hoặc Số với bài trên bàn! Hãy chọn lá có viền sáng, Đổi Màu Bàn hoặc Rút Bài.');
      return;
    }

    const remaining = unoHand.filter((c) => c.id !== card.id);
    setUnoTopCard(card);

    if (remaining.length === 1 && !unoCalled) {
      setUnoCalled(true);
    }

    if (remaining.length === 0) {
      const freshHand = Array.from({ length: 7 }, (_, i) =>
        createRandomUnoCard(`win-${Date.now()}-${i}`)
      );
      setUnoHand(freshHand);
      setUnoAiCount(6);
      setUnoBunnyCount(6);
      setUnoFoxCount(5);
      setUnoCalled(false);
      setUnoWins((w) => w + 1);
      setUnoStatus('🎉🏆 UNO & CHIẾN THẮNG TUYỆT ĐỐI! Anh đã đánh hết sạch bài trên tay và làm chủ bàn UNO Vũ Trụ!');
      grantBoardGameReward(
        'Thắng Ván Bài UNO Vũ Trụ (108 Lá)!',
        'Đánh hết toàn bộ bài trên tay trước 3 đối thủ',
        '🃏 Bộ Bài UNO Vũ Trụ Hoàng Kim'
      );
      return;
    }

    let nextAi = unoAiCount;
    let nextBunny = unoBunnyCount;
    let nextFox = unoFoxCount;

    if (card.value === 'WILD4') {
      nextAi += 4;
      setUnoStatus(
        `🔥 ĐẠI VŨ TRỤ +4! Anh khiến Chủ Tiệm phải rút thêm 4 lá (${nextAi} lá) & được tự do chọn màu bàn đấu!`
      );
    } else if (card.value === 'PLUS2') {
      nextAi += 2;
      setUnoStatus(`⚡ Anh tung lá [Rút +2] khiến Chủ Tiệm phải ôm thêm 2 lá (${nextAi} lá)!`);
    } else if (card.value === 'REV') {
      setUnoDirection((d) => (d === 'cw' ? 'ccw' : 'cw'));
      setUnoStatus(`🔄 Anh tung lá [Đảo Chiều Vũ Trụ]! Vòng đánh đảo ngược, anh được đánh tiếp!`);
    } else if (card.value === 'SKIP') {
      setUnoStatus(`🚫 Anh dùng [Cấm Lượt] khóa cứng lượt đối thủ! Tiếp tục lượt của anh!`);
    } else if (card.value === 'WILD') {
      setUnoStatus(
        `🌈 Anh tung [Đổi Màu Vũ Trụ] chuyển bàn sang màu ${UNO_COLOR_STYLES[card.color].name}! Có thể bấm chọn màu bất kỳ bên dưới!`
      );
    } else {
      nextAi = Math.max(2, nextAi - 1);
      nextBunny = Math.max(2, nextBunny + (Math.random() > 0.5 ? 1 : -1));
      nextFox = Math.max(2, nextFox + (Math.random() > 0.5 ? 1 : -1));
      setUnoStatus(
        `✨ Đã đánh [${card.emoji} ${card.label} - ${UNO_COLOR_STYLES[card.color].name}]. Anh còn ${remaining.length} lá!`
      );
    }

    setUnoHand(remaining);
    setUnoAiCount(nextAi);
    setUnoBunnyCount(nextBunny);
    setUnoFoxCount(nextFox);
    grantBoardGameReward(
      `Đánh Bài UNO: ${card.label}`,
      `Bàn UNO Vũ Trụ — Anh còn ${remaining.length} lá trên tay`
    );
  };

  const handleDrawUnoCard = () => {
    const drawn = createRandomUnoCard(`draw-${Date.now()}`);
    // Guarantee drawn card matches current table color 60% of the time so player never gets stuck
    if (Math.random() < 0.6) {
      drawn.color = unoTopCard.color;
    }
    setUnoHand((prev) => [...prev, drawn]);
    setUnoStatus(`🃏 Đã rút thêm [${drawn.emoji} ${drawn.label} - ${UNO_COLOR_STYLES[drawn.color].name}].`);
  };

  const handleAutoPlayUnoCard = () => {
    const playable = unoHand.find((c) => canPlayUnoCard(c, unoTopCard));
    if (playable) {
      handlePlayUnoCard(playable);
    } else {
      const drawn = createRandomUnoCard(`auto-${Date.now()}`);
      drawn.color = unoTopCard.color;
      handlePlayUnoCard(drawn);
    }
  };

  const handleNewUnoGame = () => {
    setUnoHand(
      Array.from({ length: 7 }, (_, i) => createRandomUnoCard(`new-${Date.now()}-${i}`))
    );
    setUnoTopCard(createRandomUnoCard(`top-${Date.now()}`));
    setUnoAiCount(6);
    setUnoBunnyCount(6);
    setUnoFoxCount(6);
    setUnoCalled(false);
    setUnoStatus('🃏 Đã chia ván Bài UNO Vũ Trụ 4 người mới! Lượt đánh đầu tiên của anh!');
  };

  // ============================================================================
  // 7. COSMIC EXPLODING KITTENS (MÈO NỔ VŨ TRỤ)
  // ============================================================================
  interface KittenDeckCard {
    type: 'safe' | 'defuse' | 'skip' | 'peek' | 'bomb';
    name: string;
    emoji: string;
    desc: string;
  }

  const generateKittenDeck = (): KittenDeckCard[] => [
    { type: 'safe', name: 'Mèo Taco Tinh Vân', emoji: '🌮', desc: 'Mèo an toàn đáng yêu (+Điểm May Mắn)' },
    { type: 'safe', name: 'Mèo Cầu Vồng Ngân Hà', emoji: '🌈', desc: 'Mèo an toàn tỏa sáng lấp lánh' },
    { type: 'peek', name: 'Thấu Thị 3 Lá Tương Lai', emoji: '🔮', desc: 'Soi trước 3 lá bài trên đỉnh bộ bài' },
    { type: 'defuse', name: 'Bút Laser Tháo Ngòi', emoji: '🛡️', desc: 'Vô hiệu hóa 1 quả Mèo Nổ Vũ Trụ' },
    { type: 'bomb', name: 'MÈO NỔ VŨ TRỤ!', emoji: '💣', desc: 'Kích hoạt vụ nổ tinh vân nếu không có Tháo Ngòi!' },
    { type: 'safe', name: 'Mèo Khoai Tây Phi Hành Gia', emoji: '🥔', desc: 'Mèo an toàn du hành vũ trụ' },
    { type: 'skip', name: 'Giày Tên Lửa Bỏ Lượt', emoji: '⏭️', desc: 'Né lượt rút bài nguy hiểm' },
    { type: 'safe', name: 'Mèo Dưa Hấu Ánh Sao', emoji: '🍉', desc: 'Mèo an toàn ngọt ngào' },
  ];

  const [kittenDeck, setKittenDeck] = useState<KittenDeckCard[]>(generateKittenDeck);
  const [kittenDefuses, setKittenDefuses] = useState<number>(1);
  const [kittenPeeks, setKittenPeeks] = useState<KittenDeckCard[]>([]);
  const [kittenStreak, setKittenStreak] = useState<number>(0);
  const [kittenStatus, setKittenStatus] = useState<string>(
    'Rút bài từ bộ bài Mèo Nổ Vũ Trụ hoặc dùng Thấu Thị 3 Lá trước khi rút!'
  );

  const handleDrawKittenCard = () => {
    if (kittenDeck.length === 0) {
      setKittenDeck(generateKittenDeck());
      return;
    }
    const [top, ...rest] = kittenDeck;
    setKittenPeeks([]);

    if (top.type === 'bomb') {
      if (kittenDefuses > 0) {
        setKittenDefuses((d) => d - 1);
        setKittenStreak((s) => s + 1);
        setKittenDeck([...rest, top]);
        setKittenStatus(
          '💣💥 Rút trúng MÈO NỔ VŨ TRỤ nhưng anh đã dùng 🛡️ Bút Laser Tháo Ngòi thành công! Nhận thưởng lớn!'
        );
        grantBoardGameReward(
          'Tháo Ngòi Mèo Nổ Vũ Trụ!',
          'Dùng Bút Laser thuần hóa Mèo Nổ thành công',
          '🐱 Huy Hiệu Thuần Hóa Mèo Nổ'
        );
      } else {
        setKittenDeck(generateKittenDeck());
        setKittenDefuses(1);
        setKittenStreak(0);
        setKittenStatus('💥 BÙM! Mèo Nổ Tinh Vân phát nổ! Đã chia lại bàn mới kèm 1 Tháo Ngòi miễn phí!');
        grantBoardGameReward('Trải nghiệm Mèo Nổ Vũ Trụ', 'Ván bài Mèo Nổ kịch tính');
      }
      return;
    }

    if (top.type === 'defuse') {
      setKittenDefuses((d) => d + 1);
    }
    const nextStreak = kittenStreak + 1;
    setKittenStreak(nextStreak);
    setKittenDeck(rest.length > 0 ? rest : generateKittenDeck());
    setKittenStatus(`🎉 Rút được [${top.emoji} ${top.name}] — ${top.desc}! (Chuỗi sống sót: ${nextStreak})`);
    grantBoardGameReward(
      `Mèo Nổ Vũ Trụ: ${top.name}`,
      `Chuỗi rút bài an toàn liên tiếp: ${nextStreak}`
    );
  };

  const handlePeekKittenDeck = () => {
    setKittenPeeks(kittenDeck.slice(0, 3));
    setKittenStatus('🔮 Thấu Thị Tương Lai: Đã soi thấy 3 lá bài sắp tới trên đỉnh bộ bài!');
  };

  const handleShuffleKittenDeck = () => {
    const shuffled = [...kittenDeck].sort(() => Math.random() - 0.5);
    setKittenDeck(shuffled);
    setKittenPeeks([]);
    setKittenStatus('🔀 Đã xào lại bộ bài Mèo Nổ Vũ Trụ để đổi vận!');
  };

  // ============================================================================
  // 8. ONE-NIGHT COSMIC WEREWOLF (ĐÊM MA SÓI TINH VÂN)
  // ============================================================================
  interface WerewolfSeat {
    seat: number;
    name: string;
    avatar: string;
    role: string;
    isWolf: boolean;
    clue: string;
  }

  const createWerewolfTable = (): WerewolfSeat[] => {
    const wolfSeat = Math.floor(Math.random() * 6);
    const profiles = [
      { name: 'Thỏ Ngọc Tiên Tri', avatar: '🐰', role: 'Tiên Tri Vũ Trụ' },
      { name: 'Cáo Tuyết Bảo Vệ', avatar: '🦊', role: 'Bảo Vệ Ánh Sao' },
      { name: 'Mèo Mun Phù Thủy', avatar: '🐈‍⬛', role: 'Phù Thủy Ngân Hà' },
      { name: 'Gấu Bông Thợ Săn', avatar: '🧸', role: 'Thợ Săn Tinh Tú' },
      { name: 'Cún Con Thám Tử', avatar: '🐶', role: 'Thám Tử Đêm Trăng' },
      { name: 'Sóc Nhỏ Dân Làng', avatar: '🐿️', role: 'Dân Làng Tinh Vân' },
    ];
    return profiles.map((p, idx) => {
      const isWolf = idx === wolfSeat;
      return {
        seat: idx + 1,
        name: p.name,
        avatar: p.avatar,
        role: isWolf ? '🐺 Ma Sói Vũ Trụ (Ẩn Vai)' : p.role,
        isWolf,
        clue: isWolf
          ? 'Có vết bụi sao lạ trên áo choàng và né tránh ánh trăng tròn...'
          : `Khẳng định nghi phạm số #${wolfSeat + 1} có hành tung bí ẩn đêm qua!`,
      };
    });
  };

  const [werewolfSeats, setWerewolfSeats] = useState<WerewolfSeat[]>(createWerewolfTable);
  const [revealedSeats, setRevealedSeats] = useState<number[]>([]);
  const [werewolfVotedSeat, setWerewolfVotedSeat] = useState<number | null>(null);
  const [werewolfStatus, setWerewolfStatus] = useState<string>(
    'Hãy thu thập manh mối từ các ghế trong bàn tiệc và bỏ phiếu chỉ điểm Ma Sói Vũ Trụ!'
  );

  const handleInspectWerewolfSeat = (seatIdx: number) => {
    if (!revealedSeats.includes(seatIdx)) {
      setRevealedSeats((prev) => [...prev, seatIdx]);
    }
    const s = werewolfSeats[seatIdx];
    setWerewolfStatus(`🔍 Lời khai ghế #${s.seat} (${s.name}): "${s.clue}"`);
  };

  const handleVoteWerewolf = (seatIdx: number) => {
    setWerewolfVotedSeat(seatIdx);
    const target = werewolfSeats[seatIdx];
    if (target.isWolf) {
      setWerewolfStatus(
        `🎉 CHÍNH XÁC! Ghế #${target.seat} (${target.name}) chính là 🐺 MA SÓI VŨ TRỤ! Phe Dân Làng đại thắng!`
      );
      grantBoardGameReward(
        'Phá Án Đêm Ma Sói Tinh Vân!',
        `Bắt trúng Ma Sói ẩn mình ở ghế #${target.seat}`,
        '🐺 Huy Hiệu Thợ Săn Ma Sói Vũ Trụ'
      );
    } else {
      const realWolf = werewolfSeats.find((s) => s.isWolf);
      setWerewolfStatus(
        `🌙 Ghế #${target.seat} là ${target.role}! Ma Sói thật sự là ghế #${realWolf?.seat} (${realWolf?.name}). Anh vẫn nhận thưởng EXP suy luận!`
      );
      grantBoardGameReward('Ván Đêm Ma Sói Tinh Vân', 'Hoàn thành phiên suy luận bàn tiệc Ma Sói');
    }
  };

  const resetWerewolf = () => {
    setWerewolfSeats(createWerewolfTable());
    setRevealedSeats([]);
    setWerewolfVotedSeat(null);
    setWerewolfStatus('Đêm Trăng Mới đã buông xuống Tiệm Cafe Vũ Trụ! Hãy tìm ra Ma Sói!');
  };

  // ============================================================================
  // 9. COSMIC MASTERMIND (GIẢI MÃ MẬT THƯ TINH TÚ)
  // ============================================================================
  const createSecretCode = (): string[] =>
    Array.from(
      { length: 4 },
      () => MASTERMIND_GEMS[Math.floor(Math.random() * MASTERMIND_GEMS.length)].id
    );

  const [secretCode, setSecretCode] = useState<string[]>(createSecretCode);
  const [currentGuess, setCurrentGuess] = useState<string[]>([
    'ruby',
    'sapphire',
    'emerald',
    'diamond',
  ]);
  const [guessHistory, setGuessHistory] = useState<
    Array<{ guess: string[]; exact: number; partial: number }>
  >([]);
  const [mastermindStatus, setMastermindStatus] = useState<string>(
    'Chọn 4 viên đá quý vũ trụ và nhấn "Giải Mã" để tìm tổ hợp bí mật!'
  );

  const handleSubmitMastermind = () => {
    let exact = 0;
    const secretRemain: string[] = [];
    const guessRemain: string[] = [];

    for (let i = 0; i < 4; i++) {
      if (currentGuess[i] === secretCode[i]) {
        exact++;
      } else {
        secretRemain.push(secretCode[i]);
        guessRemain.push(currentGuess[i]);
      }
    }

    let partial = 0;
    for (const g of guessRemain) {
      const matchIdx = secretRemain.indexOf(g);
      if (matchIdx !== -1) {
        partial++;
        secretRemain.splice(matchIdx, 1);
      }
    }

    const nextHist = [{ guess: [...currentGuess], exact, partial }, ...guessHistory];
    setGuessHistory(nextHist);

    if (exact === 4) {
      setMastermindStatus(
        '🏆 MẬT THƯ ĐÃ MỞ! Anh đã giải mã chính xác cả 4 viên Đá Quý Tinh Tú!'
      );
      grantBoardGameReward(
        'Giải Mã Mật Thư Tinh Tú (Mastermind)',
        `Phá khóa thành công sau ${nextHist.length} lượt suy luận`,
        '🔮 Hộp Mật Thư Tinh Tú'
      );
      setSecretCode(createSecretCode());
      setGuessHistory([]);
    } else {
      setMastermindStatus(
        `🎯 Kết quả: ${exact} viên đúng vị trí · ✨ ${partial} viên đúng màu sai chỗ.`
      );
      grantBoardGameReward(
        'Suy Luận Mật Thư Mastermind',
        `Đạt ${exact} đúng vị trí, ${partial} đúng màu`
      );
    }
  };

  // ============================================================================
  // 10. COSMIC LABYRINTH (THÁM HIỂM MÊ CUNG KHO BÁU 5x5)
  // ============================================================================
  type LabyrinthTileType = 'empty' | 'chest' | 'key' | 'portal' | 'crystal';

  const createLabyrinthBoard = (): LabyrinthTileType[] => {
    const tiles: LabyrinthTileType[] = Array(25).fill('empty');
    tiles[6] = 'chest';
    tiles[8] = 'crystal';
    tiles[12] = 'key';
    tiles[16] = 'chest';
    tiles[18] = 'crystal';
    tiles[24] = 'portal';
    return tiles;
  };

  const [labTiles, setLabTiles] = useState<LabyrinthTileType[]>(createLabyrinthBoard);
  const [labRevealed, setLabRevealed] = useState<number[]>([0]);
  const [labHeroPos, setLabHeroPos] = useState<number>(0);
  const [labHasKey, setLabHasKey] = useState<boolean>(false);
  const [labStatus, setLabStatus] = useState<string>(
    'Chạm vào các ô trong Mê Cung 5×5 để thám hiểm, nhặt Chìa Khóa Sao 🗝️ và mở Cổng Ngân Hà 🌌!'
  );

  const handleExploreLabyrinth = (idx: number) => {
    setLabHeroPos(idx);
    if (!labRevealed.includes(idx)) {
      setLabRevealed((prev) => [...prev, idx]);
    }
    const kind = labTiles[idx];
    if (kind === 'key') {
      setLabHasKey(true);
      setLabStatus('🗝️ Tuyệt vời! Anh đã tìm thấy Chìa Khóa Tinh Tú! Giờ hãy tiến tới ô #25 để mở Cổng Ngân Hà!');
      grantBoardGameReward(
        'Tìm thấy Chìa Khóa Mê Cung!',
        'Khám phá bàn cờ Thám Hiểm Mê Cung',
        '🗝️ Chìa Khóa Mê Cung Tinh Tú'
      );
    } else if (kind === 'chest' || kind === 'crystal') {
      setLabStatus('💎 Mở Rương Kho Báu Mê Cung nhận ngọc ánh sao và +350~400 EXP!');
      grantBoardGameReward('Mở Rương Mê Cung Vũ Trụ', `Khám phá ô kho báu #${idx + 1}`);
    } else if (kind === 'portal') {
      setLabStatus(
        labHasKey
          ? '🌌 CỔNG NGÂN HÀ KHAI MỞ! Anh đã chinh phục trọn vẹn Mê Cung Kho Báu!'
          : '🌌 Đã tìm thấy Cổng Ngân Hà! Thưởng thám hiểm mê cung ngay!'
      );
      grantBoardGameReward(
        'Chinh Phục Mê Cung Kho Báu!',
        'Vượt qua mê cung 5×5 thành công',
        '🗺️ Bản Đồ Kho Báu Tinh Vân'
      );
      setLabTiles(createLabyrinthBoard());
      setLabRevealed([0]);
      setLabHeroPos(0);
      setLabHasKey(false);
    } else {
      setLabStatus(`🧭 Nhà thám hiểm đã di chuyển tới tọa độ ô #${idx + 1}/25.`);
    }
  };

  // ============================================================================
  // 11. COSMIC YAHTZEE (XÚC XẮC CHIẾN THUẬT YAHTZEE)
  // ============================================================================
  const [yahtzeeDice, setYahtzeeDice] = useState<number[]>([6, 6, 5, 5, 6]);
  const [yahtzeeHeld, setYahtzeeHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [yahtzeeStatus, setYahtzeeStatus] = useState<string>(
    'Chọn giữ các viên xúc xắc ưng ý rồi tung để săn Cù Lũ, Sảnh Vũ Trụ hoặc Ngũ Quý Yahtzee!'
  );

  const evaluateYahtzeeCombo = (dice: number[]): { label: string; score: number } => {
    const counts: Record<number, number> = {};
    dice.forEach((d) => {
      counts[d] = (counts[d] || 0) + 1;
    });
    const freq = Object.values(counts).sort((a, b) => b - a);
    const sum = dice.reduce((a, b) => a + b, 0);
    const sortedUnique = Array.from(new Set(dice)).sort((a, b) => a - b).join('');

    if (freq[0] === 5) return { label: '👑 NGŨ QUÝ YAHTZEE VŨ TRỤ!', score: 500 };
    if (freq[0] === 4) return { label: '🔥 TỨ QUÝ ÁNH SAO!', score: 350 + sum * 5 };
    if (freq[0] === 3 && freq[1] === 2) return { label: '🏰 CÙ LŨ (FULL HOUSE)!', score: 300 + sum * 4 };
    if (sortedUnique.includes('12345') || sortedUnique.includes('23456')) {
      return { label: '🌈 SẢNH ĐẠI THIÊN HÀ!', score: 320 };
    }
    if (freq[0] === 3) return { label: '✨ SÁM CÔ TINH TÚ!', score: 220 + sum * 3 };
    if (freq[0] === 2 && freq[1] === 2) return { label: '💫 THÚ (HAI ĐÔI SAO)!', score: 180 + sum * 2 };
    return { label: '🎲 TỔ HỢP SAO MAY MẮN', score: 150 + sum * 2 };
  };

  const handleRollYahtzee = () => {
    const next = yahtzeeDice.map((val, idx) =>
      yahtzeeHeld[idx] ? val : Math.floor(Math.random() * 6) + 1
    );
    setYahtzeeDice(next);
    const combo = evaluateYahtzeeCombo(next);
    setYahtzeeStatus(
      `🎲 Kết quả: [${next.join(' · ')}] → ${combo.label} (${combo.score} Điểm Vũ Trụ)!`
    );
    grantBoardGameReward(
      `Yahtzee Vũ Trụ: ${combo.label}`,
      `Đạt ${combo.score} điểm với tổ hợp [${next.join('-')}]`,
      combo.score >= 300 ? '🎲 Xúc Xắc Vàng Yahtzee' : undefined
    );
  };

  // ============================================================================
  // 12. COSMIC SPLENDOR & AZUL (CHẾ TÁC ĐÁ QUÝ)
  // ============================================================================
  const [splendorGems, setSplendorGems] = useState<Record<string, number>>({
    ruby: 2,
    sapphire: 2,
    emerald: 2,
    diamond: 1,
    topaz: 2,
  });
  const [craftedArtifacts, setCraftedArtifacts] = useState<string[]>([]);

  const handleDraftSplendorGem = (gemId: string, gemName: string) => {
    setSplendorGems((prev) => ({ ...prev, [gemId]: (prev[gemId] || 0) + 2 }));
    grantBoardGameReward(
      `Thu thập Đá Quý Splendor: +2 ${gemName}`,
      'Khai thác mỏ đá quý trên bàn chợ vũ trụ'
    );
  };

  const handleCraftSplendorArtifact = (artifactName: string, emoji: string) => {
    if (!craftedArtifacts.includes(artifactName)) {
      setCraftedArtifacts((prev) => [...prev, artifactName]);
    }
    grantBoardGameReward(
      `Chế tác Bảo Vật: ${artifactName}`,
      'Hoàn thành thẻ Quý Tộc Splendor & Azul Vũ Trụ',
      `${emoji} ${artifactName}`
    );
  };

  // ============================================================================
  // TAB 2: CATALOG FILTER & CHECK-IN STATE
  // ============================================================================
  const [catalogCategory, setCatalogCategory] = useState<
    'all' | 'euro' | 'party' | 'deduction' | 'classic' | 'family'
  >('all');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [checkedBoardGames, setCheckedBoardGames] = useState<Record<string, number>>({});

  const filteredCatalog = useMemo(() => {
    return BOARD_GAME_ENCYCLOPEDIA.filter((item) => {
      if (catalogCategory !== 'all' && item.category !== catalogCategory) return false;
      if (catalogSearch.trim()) {
        const q = catalogSearch.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.englishName.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [catalogCategory, catalogSearch]);

  const handlePlayCatalogBox = (game: BoardGameCatalogItem) => {
    const nextCount = (checkedBoardGames[game.id] || 0) + 1;
    setCheckedBoardGames((prev) => ({ ...prev, [game.id]: nextCount }));
    grantBoardGameReward(
      `Trải nghiệm bàn chơi: ${game.name}`,
      `${game.englishName} (${game.categoryLabel}) — Lần chơi #${nextCount}`,
      `🎲 Hộp Board Game: ${game.name}`
    );
  };

  // ============================================================================
  // TAB 3: COSMIC CAFE MENU ORDER
  // ============================================================================
  const [orderedCafeItems, setOrderedCafeItems] = useState<Record<string, number>>({});
  const [cafeMenuFilter, setCafeMenuFilter] = useState<'all' | 'snack' | 'skewer' | 'drink' | 'combo'>('all');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleFilterEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ category?: string }>;
      if (customEvent.detail && customEvent.detail.category) {
        setMainTab('cosmic-menu');
        setCafeMenuFilter(customEvent.detail.category as any);
      }
    };
    window.addEventListener('tbgm:filter-cafe-menu', handleFilterEvent as EventListener);
    return () => {
      window.removeEventListener('tbgm:filter-cafe-menu', handleFilterEvent as EventListener);
    };
  }, []);

  const filteredCafeMenu = useMemo(() => {
    return COSMIC_CAFE_MENU.filter((item) => {
      if (cafeMenuFilter !== 'all' && item.category !== cafeMenuFilter) return false;
      return true;
    });
  }, [cafeMenuFilter]);

  const handleOrderCafeItem = (item: CosmicCafeDrinkItem) => {
    const nextCount = (orderedCafeItems[item.id] || 0) + 1;
    setOrderedCafeItems((prev) => ({ ...prev, [item.id]: nextCount }));
    triggerBakeryNewsFeed({
      name: item.name,
      emoji: item.emoji,
      tagline: item.tagline,
    });
    grantBoardGameReward(
      `Thưởng thức: ${item.name}`,
      `${item.boardGamePair} (Đã gọi ${nextCount} phần)`,
      `${item.emoji} ${item.name}`
    );
  };

  // Quick 1-Tap Grind EXP & Collect All
  const handleQuickCosmicGrind = () => {
    grantBoardGameReward(
      'Combo Cày EXP Tiệm Cafe Vũ Trụ Board Game',
      'Thưởng nóng phiên đấu Board Game Đa Vũ Trụ',
      '🎲 Thẻ Thành Viên VIP Tiệm Cafe Vũ Trụ Board Game'
    );
  };

  const activeGameMeta =
    PLAYABLE_BOARD_GAMES.find((g) => g.id === activeGameId) || PLAYABLE_BOARD_GAMES[0];

  return (
    <div className="space-y-6 pb-20">
      {/* COSMIC HEADER BANNER */}
      <section className="rounded-3xl p-6 sm:p-8 border-2 border-indigo-300/80 dark:border-indigo-700/80 bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-fuchsia-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="h-10 px-4 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại Góc Giải Trí</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-bold inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>⚡ +350~400 EXP / lượt chơi</span>
              </span>
              <button
                type="button"
                onClick={handleQuickCosmicGrind}
                className="h-10 px-4 rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-500 text-white text-xs sm:text-sm font-black shadow-md hover:opacity-95 active:scale-95 inline-flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Wand2 className="w-4 h-4" />
                <span>⚡ Cày EXP Nhanh (+350~400 EXP)</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 border-2 border-white/40 flex items-center justify-center text-4xl sm:text-5xl shadow-lg shrink-0">
                🎲
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-300/40 text-indigo-200 text-[11px] font-bold">
                  ✦ COSMIC BOARD GAME CAFE · FULL 12 BÀN CHƠI &amp; 36 BỘ SƯU TẬP ✦
                </div>
                <h1 className="font-display font-bold text-2xl sm:text-4xl mt-1.5 text-white">
                  {location.name}
                </h1>
                <p className="text-xs sm:text-sm text-indigo-100/90 mt-1 max-w-2xl leading-relaxed">
                  Không gian cafe board game ngân hà hội tụ đầy đủ mọi thể loại: Chiến thuật Eurogame, Cờ Tỷ Phú, Cờ Caro, Othello, Cờ Cá Ngựa, Connect 4, Bài Uno, Mèo Nổ, Ma Sói, Giải Mã Mastermind, Mê Cung &amp; Quầy Đồ Uống Vũ Trụ.
                </p>
              </div>
            </div>

            {/* Live Currency & Level Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
              <div className="px-3.5 py-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                <div className="text-[10px] font-semibold text-indigo-200 flex items-center gap-1">
                  <KonpeitoIcon size="sm" tier="A" />
                  <span>Dream</span>
                </div>
                <div className="font-mono-num font-bold text-sm sm:text-base text-pink-200 mt-0.5">
                  {getTotalDreamCount(entertainment).toLocaleString('vi-VN')}
                </div>
              </div>
              <div className="px-3.5 py-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                <div className="text-[10px] font-semibold text-indigo-200 flex items-center gap-1">
                  <CandyIcon size="sm" tier="A" />
                  <span>Candy</span>
                </div>
                <div className="font-mono-num font-bold text-sm sm:text-base text-cyan-200 mt-0.5">
                  {getTotalCandyCount(entertainment).toLocaleString('vi-VN')}
                </div>
              </div>
              <div className="px-3.5 py-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                <div className="text-[10px] font-semibold text-indigo-200 flex items-center gap-1">
                  <StarIcon size="sm" tier="A" />
                  <span>Star</span>
                </div>
                <div className="font-mono-num font-bold text-sm sm:text-base text-amber-200 mt-0.5">
                  {getTotalStarCount(entertainment).toLocaleString('vi-VN')}
                </div>
              </div>
              <div className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-br from-amber-500/25 to-rose-500/25 border border-amber-300/40 backdrop-blur-xs">
                <div className="text-[10px] font-bold text-amber-200 flex items-center justify-between">
                  <span>Lv.{expInfo.currentLevel}</span>
                  <span>{expInfo.progressPercent}%</span>
                </div>
                <div className="font-mono-num font-black text-xs sm:text-sm text-white mt-0.5">
                  ⚡ {(entertainment.exp || 0).toLocaleString('vi-VN')} EXP
                </div>
              </div>
            </div>
          </div>

          {/* LIVE REWARD TOAST BANNER */}
          {lastRewardBanner && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/25 via-teal-500/25 to-indigo-500/25 border border-emerald-300/50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-white truncate">
                    {lastRewardBanner.title}
                  </div>
                  <div className="text-[11px] text-emerald-100/90 truncate">
                    {lastRewardBanner.note}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num font-bold">
                <span className="px-2.5 py-1 rounded-full bg-pink-500/30 border border-pink-300/50 text-pink-100">
                  +{lastRewardBanner.dream} Dream
                </span>
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/30 border border-cyan-300/50 text-cyan-100">
                  +{lastRewardBanner.candy} Candy
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/30 border border-amber-300/50 text-amber-100">
                  +{lastRewardBanner.star} Star
                </span>
                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 text-white font-black shadow-xs">
                  ⚡ +{lastRewardBanner.exp} EXP
                </span>
              </div>
            </div>
          )}

          {/* 3 MAIN NAVIGATION TABS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setMainTab('playable-arena')}
              className={`h-12 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all border ${
                mainTab === 'playable-arena'
                  ? 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 text-white border-white/50 shadow-lg'
                  : 'bg-white/10 hover:bg-white/20 text-indigo-100 border-white/15'
              }`}
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>🎲 Sảnh Chơi 12 Board Game Trực Tuyến</span>
            </button>
            <button
              type="button"
              onClick={() => setMainTab('catalog-shelf')}
              className={`h-12 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all border ${
                mainTab === 'catalog-shelf'
                  ? 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 text-white border-white/50 shadow-lg'
                  : 'bg-white/10 hover:bg-white/20 text-indigo-100 border-white/15'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>📚 Kệ Bách Khoa 36 Bộ Board Game</span>
            </button>
            <button
              type="button"
              onClick={() => setMainTab('cosmic-menu')}
              className={`h-12 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all border ${
                mainTab === 'cosmic-menu'
                  ? 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 text-white border-white/50 shadow-lg'
                  : 'bg-white/10 hover:bg-white/20 text-indigo-100 border-white/15'
              }`}
            >
              <Coffee className="w-4 h-4 shrink-0" />
              <span>☕ Quầy Đồ Uống &amp; Bánh Ngọt Vũ Trụ</span>
            </button>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* TAB 1: 12 PLAYABLE INTERACTIVE BOARD GAMES ARENA                     */}
      {/* ==================================================================== */}
      {mainTab === 'playable-arena' && (
        <div className="space-y-6">
          {/* 12 Game Switcher Grid */}
          <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
                  <Dices className="w-5 h-5 text-[var(--tbgm-primary)]" />
                  <span>Chọn Bàn Chơi Board Game Vũ Trụ (12 Thể Loại Kinh Điển &amp; Hiện Đại)</span>
                </h2>
                <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                  Mỗi bàn chơi đều tương tác trực tiếp, tự động cộng +350~500 Dream, +150~200 Candy, +150~200 Star và ⚡ +350~400 EXP!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {PLAYABLE_BOARD_GAMES.map((g) => {
                const active = g.id === activeGameId;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setActiveGameId(g.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                      active
                        ? 'border-indigo-500 bg-indigo-50/95 dark:bg-indigo-950/60 ring-2 ring-indigo-400/70 shadow-sm'
                        : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-indigo-400'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${g.badgeColor} text-white flex items-center justify-center text-xl shrink-0 shadow-xs`}
                    >
                      {g.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display font-bold text-xs sm:text-sm truncate">
                        {g.name}
                      </div>
                      <div className="text-[10px] font-semibold text-[var(--tbgm-muted)] truncate mt-0.5">
                        {g.genre} · {g.players}
                      </div>
                      <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                        ⚡ +350~400 EXP
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ACTIVE BOARD GAME TABLE */}
          <section className="bakery-card rounded-3xl p-5 sm:p-7 space-y-5 border-2 border-indigo-200 dark:border-indigo-800/80">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--tbgm-border)]">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${activeGameMeta.badgeColor} text-white flex items-center justify-center text-2xl shadow-sm`}
                >
                  {activeGameMeta.emoji}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-bold text-lg sm:text-2xl">
                      {activeGameMeta.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-200 text-[11px] font-bold">
                      {activeGameMeta.genre}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
                    {activeGameMeta.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  grantBoardGameReward(
                    `Thưởng Bàn Chơi: ${activeGameMeta.name}`,
                    'Nhận thưởng trực tiếp tại bàn Board Game Vũ Trụ'
                  )
                }
                className="h-10 px-4 rounded-full bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>Nhận Thưởng Ván Đấu (+350~400 EXP)</span>
              </button>
            </div>

            {/* -------------------------------------------------------------- */}
            {/* GAME 1: CỜ CARO VŨ TRỤ 9x9                                     */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'gomoku' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                  <div className="text-xs sm:text-sm font-bold">{gomokuStatus}</div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 text-xs font-bold">
                      🏆 Thắng: {gomokuWins} ván
                    </span>
                    <button
                      type="button"
                      onClick={resetGomoku}
                      className="h-9 px-3.5 rounded-full border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:border-indigo-400"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Ván mới</span>
                    </button>
                  </div>
                </div>

                <div className="max-w-md mx-auto grid grid-cols-9 gap-1.5 p-3 rounded-3xl bg-slate-900 border-2 border-indigo-400/60 shadow-inner">
                  {gomokuBoard.map((cell, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleGomokuClick(idx)}
                      className={`aspect-square rounded-xl border text-base sm:text-lg font-bold flex items-center justify-center cursor-pointer transition-all ${
                        cell === 'player'
                          ? 'bg-amber-400/30 border-amber-300 text-amber-200 scale-105'
                          : cell === 'ai'
                            ? 'bg-fuchsia-500/30 border-fuchsia-400 text-fuchsia-200'
                            : 'bg-slate-800/90 border-slate-700 hover:bg-indigo-900/60 hover:border-indigo-400'
                      }`}
                    >
                      {cell === 'player' ? '🌟' : cell === 'ai' ? '🔮' : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 2: CỜ LẬT NGÂN HÀ 6x6 (OTHELLO)                           */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'othello' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
                  <div className="text-xs sm:text-sm font-bold">{othelloStatus}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setOthelloBoard(createInitialOthello());
                      setOthelloStatus('Đã xếp lại bàn Cờ Lật Ngân Hà 6×6 mới!');
                    }}
                    className="h-9 px-3.5 rounded-full border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Xếp lại bàn</span>
                  </button>
                </div>

                <div className="max-w-sm mx-auto grid grid-cols-6 gap-2 p-3.5 rounded-3xl bg-indigo-950 border-2 border-purple-400/60">
                  {othelloBoard.map((cell, idx) => {
                    const legalFlips = getOthelloFlips(othelloBoard, idx, 'player');
                    const isLegal = legalFlips.length > 0;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleOthelloClick(idx)}
                        className={`aspect-square rounded-2xl border flex items-center justify-center text-xl sm:text-2xl cursor-pointer transition-all ${
                          cell === 'player'
                            ? 'bg-amber-400/25 border-amber-300'
                            : cell === 'ai'
                              ? 'bg-purple-500/25 border-purple-300'
                              : isLegal
                                ? 'bg-emerald-500/25 border-emerald-400 ring-2 ring-emerald-400/60 hover:scale-105'
                                : 'bg-slate-900/80 border-slate-800 opacity-75'
                        }`}
                        title={
                          isLegal
                            ? `Đặt vào đây để lật +${legalFlips.length} quân đối thủ!`
                            : undefined
                        }
                      >
                        {cell === 'player'
                          ? '🌕'
                          : cell === 'ai'
                            ? '🔮'
                            : isLegal
                              ? '✨'
                              : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 3: CỜ TỶ PHÚ TINH VÂN (COSMIC MONOPOLY)                   */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'monopoly' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-amber-50/85 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100">
                      {monopolyLog}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[var(--tbgm-muted)]">
                      <span>💰 Ngân sách: {monopolyCoins.toLocaleString('vi-VN')} Xu Vũ Trụ</span>
                      <span>🪐 Hành tinh sở hữu: {Object.keys(monopolyOwned).length}/10</span>
                      <span>🚀 Số vòng thiên hà: {monopolyLaps}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRollMonopoly}
                      className="h-11 px-5 rounded-full bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-md"
                    >
                      <Dices className="w-4 h-4" />
                      <span>
                        Tung Xúc Xắc ({monopolyDice[0]} + {monopolyDice[1]})
                      </span>
                    </button>
                    {MONOPOLY_TILES[monopolyPos].type === 'planet' &&
                      (monopolyOwned[monopolyPos] || 0) < 3 && (
                        <button
                          type="button"
                          onClick={handleBuyOrUpgradeMonopolyPlanet}
                          className="h-11 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Crown className="w-4 h-4" />
                          <span>
                            {(monopolyOwned[monopolyPos] || 0) === 0
                              ? `Mua Hành Tinh (${MONOPOLY_TILES[monopolyPos].cost} Xu)`
                              : `Nâng Cấp Lâu Đài ${(monopolyOwned[monopolyPos] || 0) + 1}⭐`}
                          </span>
                        </button>
                      )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {MONOPOLY_TILES.map((tile) => {
                    const isHere = monopolyPos === tile.index;
                    const ownedStars = monopolyOwned[tile.index] || 0;
                    return (
                      <div
                        key={tile.index}
                        className={`p-3 rounded-2xl border transition-all relative ${
                          isHere
                            ? 'border-rose-500 bg-rose-50/95 dark:bg-rose-950/60 ring-2 ring-rose-400 shadow-md'
                            : ownedStars > 0
                              ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35'
                              : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-mono-num font-bold text-[var(--tbgm-muted)]">
                            Ô #{tile.index + 1}
                          </span>
                          {ownedStars > 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                              {'⭐'.repeat(ownedStars)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-2xl">{tile.emoji}</span>
                          <div className="min-w-0">
                            <div className="font-display font-bold text-xs sm:text-sm truncate">
                              {tile.name}
                            </div>
                            <div className="text-[10px] text-[var(--tbgm-muted)]">
                              {tile.type === 'planet'
                                ? `Giá ${tile.cost} · Thuê ${tile.rent}`
                                : 'Ô Đặc Biệt Vũ Trụ'}
                            </div>
                          </div>
                        </div>
                        {isHere && (
                          <div className="mt-2 px-2.5 py-1 rounded-xl bg-rose-500 text-white text-[11px] font-bold inline-flex items-center gap-1">
                            <span>🚀 Phi thuyền của anh đang ở đây</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 4: CỜ CÁ NGỰA SAO BĂNG (COSMIC LUDO)                      */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'ludo' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-pink-50/85 dark:bg-pink-950/35 border border-pink-300 dark:border-pink-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-bold">{ludoLog}</div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-bold">
                      🎲 Xúc xắc: {ludoDie} nút
                    </span>
                    <button
                      type="button"
                      onClick={resetLudo}
                      className="h-9 px-3.5 rounded-full border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Đua lại</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ludoPlayerSteeds.map((pos, idx) => {
                    const percent = Math.round((pos / LUDO_GOAL) * 100);
                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display font-bold text-sm flex items-center gap-1.5">
                            <span className="text-xl">🦄</span>
                            <span>Chiến Mã Sao Băng #{idx + 1}</span>
                          </span>
                          <span className="font-mono-num text-xs font-bold text-[var(--tbgm-primary)]">
                            Ô {pos}/{LUDO_GOAL} ({percent}%)
                          </span>
                        </div>
                        <div className="h-3 rounded-full bg-rose-100 dark:bg-rose-950 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRollLudo(idx)}
                          className="w-full h-10 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Dices className="w-4 h-4" />
                          <span>
                            {pos >= LUDO_GOAL
                              ? '🏰 Đã Về Đích Lâu Đài Sao (Nhận Thưởng Thêm)'
                              : `Tung Xúc Xắc Phi Nước Đại Chiến Mã #${idx + 1}`}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 5: THẢ QUÂN NỐI 4 (CONNECT 4 - 7x6)                       */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'connect4' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                  <div className="text-xs sm:text-sm font-bold">{c4Status}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setC4Board(Array(C4_ROWS * C4_COLS).fill(null));
                      setC4Status('Bàn Thả Quân Nối 4 mới đã sẵn sàng!');
                    }}
                    className="h-9 px-3.5 rounded-full border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm mới bàn</span>
                  </button>
                </div>

                <div className="max-w-md mx-auto space-y-2">
                  <div className="grid grid-cols-7 gap-1.5">
                    {Array.from({ length: C4_COLS }, (_, c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleConnect4Drop(c)}
                        className="h-9 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer"
                      >
                        ↓ Cột {c + 1}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 p-3 rounded-3xl bg-indigo-950 border-2 border-indigo-400/60">
                    {c4Board.map((cell, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleConnect4Drop(idx % C4_COLS)}
                        className={`aspect-square rounded-full border-2 flex items-center justify-center text-lg sm:text-xl cursor-pointer transition-all ${
                          cell === 'player'
                            ? 'bg-amber-400 border-amber-200 shadow-md'
                            : cell === 'ai'
                              ? 'bg-fuchsia-500 border-fuchsia-200 shadow-md'
                              : 'bg-slate-900 border-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        {cell === 'player' ? '🌟' : cell === 'ai' ? '🔮' : ''}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* -------------------------------------------------------------- */}
            {/* GAME 1: ĐẤU BÀI UNO VŨ TRỤ (108 LÁ - BÀN 4 NGƯỜI)               */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'uno' && (
              <div className="space-y-5">
                {/* Status & Quick Controls Bar */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50/90 via-amber-50/90 to-indigo-50/90 dark:from-rose-950/45 dark:via-amber-950/35 dark:to-indigo-950/45 border border-rose-300 dark:border-rose-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs sm:text-sm font-bold">{unoStatus}</div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--tbgm-muted)]">
                      <span>
                        {unoDirection === 'cw'
                          ? '↻ Vòng đánh: Cùng chiều kim đồng hồ'
                          : '↺ Vòng đánh: Ngược chiều kim đồng hồ'}
                      </span>
                      <span>·</span>
                      <span className="text-amber-700 dark:text-amber-300">
                        🏆 Thắng UNO: {unoWins} ván
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoPlayUnoCard}
                      className="h-9 px-3.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-black shadow-xs hover:opacity-95 cursor-pointer"
                    >
                      ⚡ Đánh Nhanh (+350~400 EXP)
                    </button>
                    <button
                      type="button"
                      onClick={handleDrawUnoCard}
                      className="h-9 px-3.5 rounded-full bakery-btn-primary text-xs font-bold cursor-pointer"
                    >
                      + Rút 1 Lá Bài
                    </button>
                    <button
                      type="button"
                      onClick={handleNewUnoGame}
                      className="h-9 px-3.5 rounded-full border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Chia Ván Mới</span>
                    </button>
                  </div>
                </div>

                {/* 3 Opponents Around the 4-Player UNO Table */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 flex items-center gap-2.5">
                    <span className="text-2xl">🐰</span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs truncate">
                        Thỏ Ngọc (Ghế Trái)
                      </div>
                      <div className="text-[11px] font-bold text-rose-600 dark:text-rose-300">
                        🃏 Còn {unoBunnyCount} lá
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl border-2 border-indigo-400/70 bg-indigo-50/80 dark:bg-indigo-950/40 flex items-center gap-2.5">
                    <span className="text-2xl">🧙‍♂️</span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs truncate">
                        Chủ Tiệm Vũ Trụ
                      </div>
                      <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                        🃏 Còn {unoAiCount} lá
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 flex items-center gap-2.5">
                    <span className="text-2xl">🦊</span>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs truncate">
                        Cáo Tinh Vân (Ghế Phải)
                      </div>
                      <div className="text-[11px] font-bold text-amber-600 dark:text-amber-300">
                        🃏 Còn {unoFoxCount} lá
                      </div>
                    </div>
                  </div>
                </div>

                {/* Center Table Top Card + Wild Color Picker + UNO Shout Button */}
                <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white border-2 border-indigo-400/50 flex flex-col md:flex-row items-center justify-around gap-5">
                  {/* Draw Pile */}
                  <button
                    type="button"
                    onClick={handleDrawUnoCard}
                    className="w-32 h-44 rounded-3xl p-4 border-4 border-amber-300/80 bg-gradient-to-br from-zinc-900 via-rose-950 to-indigo-950 shadow-xl flex flex-col items-center justify-between cursor-pointer hover:scale-105 transition-transform"
                  >
                    <span className="text-[10px] font-black tracking-widest text-amber-300">
                      BỘ BÀI 108 LÁ
                    </span>
                    <span className="font-display font-black text-2xl text-amber-300 -rotate-12">
                      UNO
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                      + Chạm Rút Bài
                    </span>
                  </button>

                  {/* Current Top Card */}
                  <div className="flex flex-col items-center">
                    <div className="text-[11px] font-bold text-indigo-200 mb-2">
                      LÁ BÀI TRÊN BÀN HIỆN TẠI:
                    </div>
                    <div
                      className={`w-36 h-48 rounded-3xl p-4 border-4 ${UNO_COLOR_STYLES[unoTopCard.color].bg} ${UNO_COLOR_STYLES[unoTopCard.color].border} shadow-2xl flex flex-col items-center justify-between`}
                    >
                      <span className="text-xs font-black uppercase tracking-wider">
                        {UNO_COLOR_STYLES[unoTopCard.color].name}
                      </span>
                      <span className="text-5xl">{unoTopCard.emoji}</span>
                      <span className="font-display font-bold text-sm text-center">
                        {unoTopCard.label}
                      </span>
                    </div>
                  </div>

                  {/* Wild Color Switcher & UNO Shout Button */}
                  <div className="space-y-3 text-center">
                    <div className="text-xs font-bold text-indigo-200">
                      🌈 ĐỔI MÀU BÀN ĐẤU UNO:
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(['rose', 'indigo', 'amber', 'emerald'] as UnoColor[]).map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => handleChangeUnoColor(col)}
                          className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer transition-transform active:scale-95 ${
                            UNO_COLOR_STYLES[col].bg
                          } ${
                            unoTopCard.color === col
                              ? 'border-white ring-2 ring-amber-300 scale-105'
                              : 'border-white/40 opacity-85 hover:opacity-100'
                          }`}
                        >
                          {UNO_COLOR_STYLES[col].name}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleCallUnoShout}
                      className="w-full h-11 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white font-display font-black text-sm shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>🔔 HÔ "UNO!" (+350~400 EXP)</span>
                    </button>
                  </div>
                </div>

                {/* Player Hand */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="text-xs sm:text-sm font-bold text-[var(--tbgm-text)]">
                      🃏 BÀI TRÊN TAY CỦA ANH ({unoHand.length} LÁ) — CHẠM VÀO LÁ BÀI ĐỂ ĐÁNH:
                    </div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      ✨ Các lá có viền sáng là lá hợp lệ đánh được ngay!
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
                    {unoHand.map((card) => {
                      const playable = canPlayUnoCard(card, unoTopCard);
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => handlePlayUnoCard(card)}
                          className={`p-3.5 rounded-2xl border-2 flex flex-col items-center justify-between gap-2 cursor-pointer transition-all ${
                            UNO_COLOR_STYLES[card.color].bg
                          } ${UNO_COLOR_STYLES[card.color].border} ${
                            playable
                              ? 'ring-2 ring-amber-300 hover:-translate-y-2 shadow-xl'
                              : 'opacity-70 hover:opacity-95'
                          }`}
                        >
                          <span className="text-[10px] font-bold">
                            {UNO_COLOR_STYLES[card.color].name}
                          </span>
                          <span className="text-3xl">{card.emoji}</span>
                          <span className="font-display font-bold text-xs text-center">
                            {card.label}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-black/30 text-[10px] font-bold">
                            {playable ? '✨ Đánh ngay' : 'Khác màu/số'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 7: MÈO NỔ VŨ TRỤ (EXPLODING KITTENS)                      */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'exploding-kittens' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-orange-50/85 dark:bg-orange-950/40 border border-orange-300 dark:border-orange-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-bold">{kittenStatus}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="px-3 py-1 rounded-full bg-emerald-600 text-white">
                      🛡️ Bút Laser Tháo Ngòi: {kittenDefuses}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-amber-500 text-white">
                      🔥 Chuỗi rút an toàn: {kittenStreak}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 py-2">
                  <button
                    type="button"
                    onClick={handleDrawKittenCard}
                    className="h-12 px-6 rounded-2xl bakery-btn-primary text-sm font-black inline-flex items-center gap-2 cursor-pointer shadow-lg"
                  >
                    <span>🐱 Rút 1 Lá Từ Đỉnh Bộ Bài ({kittenDeck.length} lá)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePeekKittenDeck}
                    className="h-12 px-5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>🔮 Thấu Thị 3 Lá Đầu</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShuffleKittenDeck}
                    className="h-12 px-5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>🔀 Xào Bài Né Mèo Nổ</span>
                  </button>
                </div>

                {kittenPeeks.length > 0 && (
                  <div className="p-4 rounded-2xl bg-purple-950/90 text-white border border-purple-400 space-y-2">
                    <div className="text-xs font-bold text-purple-200">
                      🔮 3 LÁ BÀI SẮP TỚI TRÊN ĐỈNH BỘ BÀI:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {kittenPeeks.map((c, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                            c.type === 'bomb'
                              ? 'bg-red-600/40 border-red-300'
                              : 'bg-white/10 border-white/20'
                          }`}
                        >
                          <span className="text-2xl">{c.emoji}</span>
                          <div>
                            <div className="text-xs font-bold">
                              Lá #{idx + 1}: {c.name}
                            </div>
                            <div className="text-[11px] text-purple-200">{c.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 8: ĐÊM MA SÓI TINH VÂN (ONE-NIGHT WEREWOLF)               */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'werewolf' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-indigo-50/85 dark:bg-indigo-950/50 border border-indigo-300 dark:border-indigo-700 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-bold">{werewolfStatus}</div>
                  <button
                    type="button"
                    onClick={resetWerewolf}
                    className="h-9 px-3.5 rounded-full border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Đêm Trăng Mới</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {werewolfSeats.map((s, idx) => {
                    const inspected = revealedSeats.includes(idx);
                    const voted = werewolfVotedSeat !== null;
                    return (
                      <div
                        key={s.seat}
                        className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="text-3xl">{s.avatar}</span>
                            <div>
                              <div className="font-display font-bold text-sm">
                                Ghế #{s.seat}: {s.name}
                              </div>
                              <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                                {voted ? s.role : 'Vai trò đang ẩn'}
                              </div>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-[var(--tbgm-muted)] bg-rose-50/70 dark:bg-black/40 p-2.5 rounded-xl">
                          {inspected
                            ? `💬 "${s.clue}"`
                            : 'Chạm "Nghe Lời Khai" để xem manh mối đêm qua.'}
                        </p>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleInspectWerewolfSeat(idx)}
                            className="h-9 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold cursor-pointer hover:border-indigo-400"
                          >
                            🔍 Nghe Lời Khai
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVoteWerewolf(idx)}
                            className="h-9 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer"
                          >
                            🐺 Bỏ Phiếu Bắt
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 9: GIẢI MÃ MẬT THƯ TINH TÚ (MASTERMIND)                   */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'mastermind' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-cyan-50/85 dark:bg-cyan-950/40 border border-cyan-300 dark:border-cyan-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-bold">{mastermindStatus}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setSecretCode(createSecretCode());
                      setGuessHistory([]);
                      setMastermindStatus('Đã tạo Mật Thư 4 Đá Quý mới!');
                    }}
                    className="h-9 px-3.5 rounded-full border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold cursor-pointer"
                  >
                    Đổi Mật Mã Mới
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
                  {currentGuess.map((gemId, slotIdx) => {
                    const gem =
                      MASTERMIND_GEMS.find((g) => g.id === gemId) || MASTERMIND_GEMS[0];
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        onClick={() => {
                          const curIdx = MASTERMIND_GEMS.findIndex((g) => g.id === gemId);
                          const nextGem =
                            MASTERMIND_GEMS[(curIdx + 1) % MASTERMIND_GEMS.length];
                          const copy = [...currentGuess];
                          copy[slotIdx] = nextGem.id;
                          setCurrentGuess(copy);
                        }}
                        className="p-3 rounded-2xl border-2 border-indigo-300 bg-white dark:bg-zinc-900 flex flex-col items-center gap-1 cursor-pointer hover:border-rose-400"
                      >
                        <span className="text-3xl">{gem.emoji}</span>
                        <span className="text-[11px] font-bold">{gem.name}</span>
                        <span className="text-[10px] text-[var(--tbgm-muted)]">
                          Chạm để đổi
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleSubmitMastermind}
                    className="h-11 px-6 rounded-full bakery-btn-primary text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    🔮 Kiểm Tra Tổ Hợp 4 Đá Quý
                  </button>
                </div>

                {guessHistory.length > 0 && (
                  <div className="space-y-2 max-w-md mx-auto">
                    {guessHistory.slice(0, 5).map((row, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 flex items-center justify-between text-xs font-bold"
                      >
                        <div className="flex items-center gap-2 text-lg">
                          {row.guess.map((gid, i) => (
                            <span key={i}>
                              {MASTERMIND_GEMS.find((g) => g.id === gid)?.emoji}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                            🎯 {row.exact} đúng chỗ
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                            ✨ {row.partial} đúng màu
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 10: THÁM HIỂM MÊ CUNG KHO BÁU 5x5                         */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'labyrinth' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50/85 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-bold">{labStatus}</div>
                  <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-bold">
                    {labHasKey ? '🗝️ Đã có Chìa Khóa Sao' : '🔍 Đang tìm Chìa Khóa Sao'}
                  </span>
                </div>

                <div className="max-w-md mx-auto grid grid-cols-5 gap-2 p-3 rounded-3xl bg-slate-950 border-2 border-emerald-400/60">
                  {labTiles.map((tile, idx) => {
                    const isRev = labRevealed.includes(idx);
                    const isHero = labHeroPos === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleExploreLabyrinth(idx)}
                        className={`aspect-square rounded-2xl border flex flex-col items-center justify-center text-xl cursor-pointer transition-all ${
                          isHero
                            ? 'bg-amber-400/35 border-amber-300 ring-2 ring-amber-300'
                            : isRev
                              ? 'bg-emerald-900/50 border-emerald-500/60 text-white'
                              : 'bg-slate-800 border-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        <span>
                          {isHero
                            ? '🧑‍🚀'
                            : !isRev
                              ? '🌫️'
                              : tile === 'key'
                                ? '🗝️'
                                : tile === 'chest'
                                  ? '🎁'
                                  : tile === 'crystal'
                                    ? '💎'
                                    : tile === 'portal'
                                      ? '🌌'
                                      : '✨'}
                        </span>
                        <span className="text-[9px] font-mono-num text-emerald-200">
                          #{idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 11: XÚC XẮC CHIẾN THUẬT YAHTZEE                           */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'yahtzee' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-fuchsia-50/85 dark:bg-fuchsia-950/40 border border-fuchsia-300 dark:border-fuchsia-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-bold">{yahtzeeStatus}</div>
                  <button
                    type="button"
                    onClick={handleRollYahtzee}
                    className="h-10 px-5 rounded-full bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Dices className="w-4 h-4" />
                    <span>Tung 5 Xúc Xắc Vũ Trụ</span>
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2.5 max-w-lg mx-auto">
                  {yahtzeeDice.map((val, idx) => {
                    const held = yahtzeeHeld[idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          const next = [...yahtzeeHeld];
                          next[idx] = !next[idx];
                          setYahtzeeHeld(next);
                        }}
                        className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                          held
                            ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/60 ring-2 ring-amber-300'
                            : 'border-[var(--tbgm-border)] bg-white dark:bg-zinc-900'
                        }`}
                      >
                        <span className="font-mono-num font-black text-2xl sm:text-3xl text-[var(--tbgm-primary)]">
                          {val}
                        </span>
                        <span className="text-[10px] font-bold">
                          {held ? '🔒 Đang Giữ' : 'Chạm để giữ'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------- */}
            {/* GAME 12: CHẾ TÁC ĐÁ QUÝ (SPLENDOR & AZUL)                      */}
            {/* -------------------------------------------------------------- */}
            {activeGameId === 'splendor' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {MASTERMIND_GEMS.slice(0, 5).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handleDraftSplendorGem(g.id, g.name)}
                      className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-teal-400 flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <span className="text-3xl">{g.emoji}</span>
                      <span className="font-display font-bold text-xs">{g.name}</span>
                      <span className="font-mono-num text-xs font-bold text-teal-600 dark:text-teal-300">
                        Đang có: {splendorGems[g.id] || 0} viên
                      </span>
                      <span className="text-[10px] font-bold text-[var(--tbgm-primary)]">
                        + Lấy 2 viên
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      name: 'Vương Miện Tinh Vân Azul',
                      emoji: '👑',
                      desc: 'Bảo vật Hoàng Gia Quý Tộc Vũ Trụ (+4 Uy Danh)',
                    },
                    {
                      name: 'Dây Chuyền Lục Bảo Splendor',
                      emoji: '📿',
                      desc: 'Chế tác từ ngọc lục bảo và kim cương ánh sao (+5 Uy Danh)',
                    },
                    {
                      name: 'Ấn Tín Thiên Hà Tối Cao',
                      emoji: '💠',
                      desc: 'Tuyệt tác gạch hoa pha lê đa vũ trụ (+6 Uy Danh)',
                    },
                  ].map((art) => (
                    <div
                      key={art.name}
                      className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 space-y-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-3xl">{art.emoji}</span>
                        <div>
                          <div className="font-display font-bold text-sm">{art.name}</div>
                          <div className="text-[11px] text-[var(--tbgm-muted)]">{art.desc}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCraftSplendorArtifact(art.name, art.emoji)}
                        className="w-full h-10 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer"
                      >
                        💎 Chế Tác &amp; Lưu Túi Đồ (+350~400 EXP)
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: KỆ BÁCH KHOA 36 BỘ BOARD GAME KINH ĐIỂN & HIỆN ĐẠI            */}
      {/* ==================================================================== */}
      {mainTab === 'catalog-shelf' && (
        <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg sm:text-2xl flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[var(--tbgm-primary)]" />
                <span>Kệ Sưu Tầm 36 Bộ Board Game Kinh Điển &amp; Hiện Đại</span>
              </h2>
              <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
                Mở hộp bất kỳ bộ Board Game nào trên kệ để trải nghiệm cùng hội bạn, lưu hộp sưu tầm vào Túi Đồ và nhận ⚡ +350~400 EXP!
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Tìm Catan, Uno, Ma Sói, Azul..."
                className="w-full h-10 pl-9 pr-3 rounded-full border border-[var(--tbgm-border)] bg-white dark:bg-black/35 text-xs font-semibold"
              />
            </div>
          </div>

          {/* Genre Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: '🎲 Tất cả (36 Bộ)' },
              { id: 'euro', label: '🏰 Chiến Thuật / Eurogame (10)' },
              { id: 'party', label: '🎉 Party / Nhóm Bạn (7)' },
              { id: 'deduction', label: '🐺 Ẩn Vai / Suy Luận (6)' },
              { id: 'classic', label: '♟️ Cổ Điển / Trí Tuệ (7)' },
              { id: 'family', label: '🪐 Gia Đình / Phiêu Lưu (6)' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCatalogCategory(cat.id as typeof catalogCategory)}
                className={`h-9 px-3.5 rounded-full text-xs font-bold cursor-pointer transition-all border ${
                  catalogCategory === cat.id
                    ? 'bakery-btn-primary border-transparent'
                    : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredCatalog.map((item) => {
              const playCount = checkedBoardGames[item.id] || 0;
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 flex flex-col justify-between gap-3 hover:border-indigo-400 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-2xl shrink-0">
                          {item.emoji}
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base">
                            {item.name}
                          </h3>
                          <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                            {item.englishName}
                          </div>
                        </div>
                      </div>
                      {playCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">
                          Đã chơi {playCount}x
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[var(--tbgm-muted)]">
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-[var(--tbgm-border)]">
                        👥 {item.players}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-[var(--tbgm-border)]">
                        ⏱️ {item.duration}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-[var(--tbgm-border)]">
                        Độ khó: {item.difficulty}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePlayCatalogBox(item)}
                    className="w-full h-10 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Dices className="w-4 h-4" />
                    <span>Mở Hộp &amp; Trải Nghiệm (+350~400 EXP)</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: QUẦY ĐỒ UỐNG & BÁNH NGỌT TIỆM CAFE VŨ TRỤ                     */}
      {/* ==================================================================== */}
      {mainTab === 'cosmic-menu' && (
        <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-2xl flex items-center gap-2">
              <Coffee className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>Quầy Đồ Uống &amp; Bánh Ngọt Tiệm Cafe Vũ Trụ Board Game</span>
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
              Vừa đấu trí Board Game vừa nhâm nhi Latte Ngân Hà, Trà Sữa Lục Giác Catan và Bánh Quy Xúc Xắc D20 — mỗi món đều lưu vào Túi Đồ và cộng ⚡ +350~400 EXP!
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: '✨ Tất cả món', emoji: '🌟' },
              { id: 'snack', label: 'Snack Giòn Tan', emoji: '🍿' },
              { id: 'skewer', label: 'Xiên Chiên Đêm', emoji: '🍢' },
              { id: 'drink', label: 'Soda & Đồ Uống', emoji: '🥤' },
              { id: 'combo', label: 'Combo VIP', emoji: '👑' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCafeMenuFilter(cat.id as typeof cafeMenuFilter)}
                className={`h-9 px-3.5 rounded-full text-xs font-bold cursor-pointer transition-all border inline-flex items-center gap-1.5 ${
                  cafeMenuFilter === cat.id
                    ? 'bakery-btn-primary border-transparent'
                    : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredCafeMenu.map((drink) => {
              const count = orderedCafeItems[drink.id] || 0;
              return (
                <div
                  key={drink.id}
                  className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 flex flex-col justify-between gap-3 hover:border-rose-400 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-2xl shrink-0">
                          {drink.emoji}
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base">
                            {drink.name}
                          </h3>
                          <span className="text-[10px] font-bold text-[var(--tbgm-primary)]">
                            {drink.boardGamePair}
                          </span>
                        </div>
                      </div>
                      {count > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold shrink-0">
                          Đã gọi {count}x
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                      {drink.tagline}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOrderCafeItem(drink)}
                    className="w-full h-10 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Phục Vụ Tận Bàn (+350~400 EXP)</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
