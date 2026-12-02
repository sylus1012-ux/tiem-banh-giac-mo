import type { PokemonNotebookEntry } from '../types';
import type { EntertainmentLocation } from './entertainmentData';
import {
  BASE_POKEMON_1025,
  POKEMON_TYPE_LABELS_VI,
  type PokemonEntry,
} from './pokemon1025';

export type PokeballPattern =
  | 'classic'
  | 'great'
  | 'ultra'
  | 'master'
  | 'safari'
  | 'fast'
  | 'level'
  | 'lure'
  | 'heavy'
  | 'love'
  | 'friend'
  | 'moon'
  | 'sport'
  | 'net'
  | 'dive'
  | 'nest'
  | 'repeat'
  | 'timer'
  | 'luxury'
  | 'premier'
  | 'dusk'
  | 'heal'
  | 'quick'
  | 'cherish'
  | 'dream'
  | 'beast'
  | 'gs'
  | 'origin'
  | 'strange';

export interface PokeballDef {
  id: string;
  name: string;
  enName: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  catchRate: number;
  bonusText: string;
  description: string;
  topColor: string;
  bottomColor: string;
  bandColor: string;
  accentColor: string;
  pattern: PokeballPattern;
  price: number;
  packSize: number;
  bonusTypes?: string[];
  bonusHabitats?: string[];
  guaranteed?: boolean;
  firstTurnBoost?: number;
  repeatBoost?: number;
  timerBoostPerTurn?: number;
  doubleReward?: boolean;
  friendshipBonus?: number;
}

export const POKEBALL_CATALOG: PokeballDef[] = [
  {
    id: 'poke-ball',
    name: 'Poké Ball Cổ Điển',
    enName: 'Poké Ball',
    rarity: 'Thường',
    catchRate: 1.0,
    bonusText: '×1.0 cơ bản',
    description: 'Quả cầu tiêu chuẩn đỏ trắng gắn liền với mọi nhà huấn luyện.',
    topColor: '#ef4444',
    bottomColor: '#ffffff',
    bandColor: '#1f2937',
    accentColor: '#ffffff',
    pattern: 'classic',
    price: 40,
    packSize: 10,
  },
  {
    id: 'great-ball',
    name: 'Great Ball Siêu Cấp',
    enName: 'Great Ball',
    rarity: 'Thường',
    catchRate: 1.5,
    bonusText: '×1.5 mọi loài',
    description: 'Tỉ lệ bắt cao hơn 50% so với Poké Ball thường, phù hợp săn Pokémon hiếm.',
    topColor: '#2563eb',
    bottomColor: '#ffffff',
    bandColor: '#1f2937',
    accentColor: '#ef4444',
    pattern: 'great',
    price: 90,
    packSize: 8,
  },
  {
    id: 'ultra-ball',
    name: 'Ultra Ball Thượng Hạng',
    enName: 'Ultra Ball',
    rarity: 'Hiếm',
    catchRate: 2.2,
    bonusText: '×2.2 mọi loài',
    description: 'Thiết kế đen vàng đẳng cấp với lực giữ mạnh mẽ gấp đôi thường.',
    topColor: '#1e293b',
    bottomColor: '#ffffff',
    bandColor: '#111827',
    accentColor: '#facc15',
    pattern: 'ultra',
    price: 160,
    packSize: 6,
  },
  {
    id: 'master-ball',
    name: 'Master Ball Tuyệt Đối',
    enName: 'Master Ball',
    rarity: 'Huyền Thoại',
    catchRate: 255,
    bonusText: '100% bắt trúng',
    description: 'Quả cầu tối thượng với chữ M huyền thoại — ném là bắt trúng 100%, không bao giờ trượt.',
    topColor: '#7e22ce',
    bottomColor: '#ffffff',
    bandColor: '#1f2937',
    accentColor: '#f472b6',
    pattern: 'master',
    price: 1200,
    packSize: 1,
    guaranteed: true,
  },
  {
    id: 'premier-ball',
    name: 'Premier Ball Kỷ Niệm',
    enName: 'Premier Ball',
    rarity: 'Thường',
    catchRate: 1.7,
    bonusText: '×1.7 thanh lịch',
    description: 'Phiên bản trắng tuyết viền đỏ tinh tế dành cho những lần bắt đáng nhớ.',
    topColor: '#f8fafc',
    bottomColor: '#f8fafc',
    bandColor: '#ef4444',
    accentColor: '#ef4444',
    pattern: 'premier',
    price: 85,
    packSize: 6,
  },
  {
    id: 'luxury-ball',
    name: 'Luxury Ball Hoàng Gia',
    enName: 'Luxury Ball',
    rarity: 'Sử Thi',
    catchRate: 2.3,
    bonusText: '×2.3 · ×2 Quà & Thân mật',
    description: 'Bọc nhung đen viền vàng sang trọng, giúp nhân đôi điểm thưởng & thân mật ngay khi thu phục.',
    topColor: '#18181b',
    bottomColor: '#18181b',
    bandColor: '#fbbf24',
    accentColor: '#ef4444',
    pattern: 'luxury',
    price: 260,
    packSize: 4,
    doubleReward: true,
    friendshipBonus: 45,
  },
  {
    id: 'love-ball',
    name: 'Love Ball Tình Yêu',
    enName: 'Love Ball',
    rarity: 'Sử Thi',
    catchRate: 1.8,
    bonusText: '×4.0 Hệ Tiên / Thường',
    description: 'Hồng phấn gắn trái tim ngọt ngào — tỉ lệ bắt vọt lên ×4.0 với hệ Tiên và Thường.',
    topColor: '#f472b6',
    bottomColor: '#fff1f2',
    bandColor: '#9d174d',
    accentColor: '#fbcfe8',
    pattern: 'love',
    price: 220,
    packSize: 5,
    bonusTypes: ['Fairy', 'Normal'],
    friendshipBonus: 35,
  },
  {
    id: 'dream-ball',
    name: 'Dream Ball Giấc Mơ',
    enName: 'Dream Ball',
    rarity: 'Huyền Thoại',
    catchRate: 2.5,
    bonusText: '×4.2 Tiên / Tâm Linh / Đảo Huyền Ảo',
    description: 'Bóng sương hồng tím từ Tiệm Bánh Giấc Mơ — cực nhạy với Pokémon mơ mộng & Shiny.',
    topColor: '#ec4899',
    bottomColor: '#fce7f3',
    bandColor: '#6d28d9',
    accentColor: '#c084fc',
    pattern: 'dream',
    price: 320,
    packSize: 4,
    bonusTypes: ['Fairy', 'Psychic', 'Ghost'],
    bonusHabitats: ['hoang-da-dao-huyen-ao', 'hoang-da-vuon-co-tich-kalos'],
    friendshipBonus: 30,
  },
  {
    id: 'moon-ball',
    name: 'Moon Ball Ánh Trăng',
    enName: 'Moon Ball',
    rarity: 'Sử Thi',
    catchRate: 1.8,
    bonusText: '×4.0 Ma / Bóng Tối / Đêm',
    description: 'Mang biểu tượng trăng khuyết vàng óng, cực mạnh với hệ Bóng Tối, Ma và Tâm Linh.',
    topColor: '#312e81',
    bottomColor: '#f8fafc',
    bandColor: '#0f172a',
    accentColor: '#fde047',
    pattern: 'moon',
    price: 220,
    packSize: 5,
    bonusTypes: ['Dark', 'Ghost', 'Psychic'],
    bonusHabitats: ['hoang-da-rung-anh-trang', 'hoang-da-dam-lay-ma-am'],
  },
  {
    id: 'friend-ball',
    name: 'Friend Ball Tình Bạn',
    enName: 'Friend Ball',
    rarity: 'Hiếm',
    catchRate: 2.0,
    bonusText: '×3.2 Hệ Cỏ · +60 Thân mật',
    description: 'Xanh lá tươi ấm áp giúp Pokémon bắt được thân thiện và quấn quýt ngay từ đầu.',
    topColor: '#22c55e',
    bottomColor: '#ffffff',
    bandColor: '#14532d',
    accentColor: '#fde047',
    pattern: 'friend',
    price: 180,
    packSize: 5,
    bonusTypes: ['Grass'],
    friendshipBonus: 60,
  },
  {
    id: 'heal-ball',
    name: 'Heal Ball Hồi Phục',
    enName: 'Heal Ball',
    rarity: 'Hiếm',
    catchRate: 1.8,
    bonusText: '×2.8 · Đầy HP & Thân mật',
    description: 'Tỏa ánh hồng dịu giúp Pokémon phục hồi hoàn toàn thể lực ngay khi vào Sổ Tay.',
    topColor: '#f9a8d4',
    bottomColor: '#fdf2f8',
    bandColor: '#60a5fa',
    accentColor: '#fde047',
    pattern: 'heal',
    price: 150,
    packSize: 6,
    bonusTypes: ['Fairy', 'Grass', 'Normal'],
    friendshipBonus: 25,
  },
  {
    id: 'quick-ball',
    name: 'Quick Ball Chớp Nhoáng',
    enName: 'Quick Ball',
    rarity: 'Sử Thi',
    catchRate: 1.6,
    bonusText: '×5.0 ở lượt ném ĐẦU TIÊN',
    description: 'Ném ngay ở lượt đầu tiên để đạt lực bắt khủng khiếp ×5.0!',
    topColor: '#0284c7',
    bottomColor: '#e0f2fe',
    bandColor: '#0f172a',
    accentColor: '#facc15',
    pattern: 'quick',
    price: 240,
    packSize: 5,
    firstTurnBoost: 5.0,
  },
  {
    id: 'timer-ball',
    name: 'Timer Ball Thời Gian',
    enName: 'Timer Ball',
    rarity: 'Hiếm',
    catchRate: 1.5,
    bonusText: 'Tăng dần tới ×4.5 theo số lượt',
    description: 'Càng ném nhiều lượt trong một cuộc chạm trán, đồng hồ cát bên trong càng tăng lực bắt.',
    topColor: '#f8fafc',
    bottomColor: '#e2e8f0',
    bandColor: '#1f2937',
    accentColor: '#ef4444',
    pattern: 'timer',
    price: 170,
    packSize: 5,
    timerBoostPerTurn: 0.75,
  },
  {
    id: 'repeat-ball',
    name: 'Repeat Ball Tái Ngộ',
    enName: 'Repeat Ball',
    rarity: 'Hiếm',
    catchRate: 1.5,
    bonusText: '×3.8 nếu đã có trong Pokédex',
    description: 'Ghi nhớ tần số loài đã gặp — cực hiệu quả khi săn Pokémon để cày IVs đẹp & Shiny.',
    topColor: '#ea580c',
    bottomColor: '#ffffff',
    bandColor: '#111827',
    accentColor: '#fde047',
    pattern: 'repeat',
    price: 160,
    packSize: 5,
    repeatBoost: 3.8,
  },
  {
    id: 'fast-ball',
    name: 'Fast Ball Tốc Độ',
    enName: 'Fast Ball',
    rarity: 'Hiếm',
    catchRate: 1.7,
    bonusText: '×3.8 Hệ Điện / Bay',
    description: 'Chuyên dụng bắt những loài di chuyển như tia chớp ở Đảo Sét và Đỉnh Trời.',
    topColor: '#f97316',
    bottomColor: '#fffbeb',
    bandColor: '#1f2937',
    accentColor: '#facc15',
    pattern: 'fast',
    price: 175,
    packSize: 5,
    bonusTypes: ['Electric', 'Flying'],
    bonusHabitats: ['hoang-da-nha-may-set-kanto', 'hoang-da-dinh-troi-gio-loc'],
  },
  {
    id: 'lure-ball',
    name: 'Lure Ball Mồi Câu',
    enName: 'Lure Ball',
    rarity: 'Hiếm',
    catchRate: 1.7,
    bonusText: '×3.8 Hệ Nước',
    description: 'Bóng xanh ngọc viền đỏ bắt cực nhạy các loài Pokémon sinh sống vùng sông biển.',
    topColor: '#0ea5e9',
    bottomColor: '#f0f9ff',
    bandColor: '#1e293b',
    accentColor: '#ef4444',
    pattern: 'lure',
    price: 175,
    packSize: 5,
    bonusTypes: ['Water'],
    bonusHabitats: ['hoang-da-vinh-san-ho-hoenn'],
  },
  {
    id: 'dive-ball',
    name: 'Dive Ball Đại Dương',
    enName: 'Dive Ball',
    rarity: 'Hiếm',
    catchRate: 1.7,
    bonusText: '×3.8 Vịnh San Hô / Đỉnh Băng',
    description: 'Chịu áp suất nước sâu, tỏa ánh xanh lam mát dịu với Pokémon Nước & Băng.',
    topColor: '#38bdf8',
    bottomColor: '#e0f2fe',
    bandColor: '#0c4a6e',
    accentColor: '#bae6fd',
    pattern: 'dive',
    price: 175,
    packSize: 5,
    bonusTypes: ['Water', 'Ice'],
    bonusHabitats: ['hoang-da-vinh-san-ho-hoenn', 'hoang-da-dinh-bang-coronet'],
  },
  {
    id: 'net-ball',
    name: 'Net Ball Lưới Bắt',
    enName: 'Net Ball',
    rarity: 'Hiếm',
    catchRate: 1.7,
    bonusText: '×3.8 Hệ Nước / Bọ',
    description: 'Bao phủ lớp lưới năng lượng siêu nhẹ chuyên bắt Pokémon hệ Bọ và Nước.',
    topColor: '#06b6d4',
    bottomColor: '#ffffff',
    bandColor: '#111827',
    accentColor: '#0f172a',
    pattern: 'net',
    price: 170,
    packSize: 5,
    bonusTypes: ['Bug', 'Water'],
    bonusHabitats: ['hoang-da-doi-hoa-mat-ngot', 'hoang-da-vinh-san-ho-hoenn'],
  },
  {
    id: 'heavy-ball',
    name: 'Heavy Ball Trọng Lực',
    enName: 'Heavy Ball',
    rarity: 'Sử Thi',
    catchRate: 1.8,
    bonusText: '×4.0 Hệ Thép / Đá / Đất',
    description: 'Vỏ titan nặng chắc chuyên khuất phục các Pokémon khổng lồ hệ Thép, Đá và Đất.',
    topColor: '#64748b',
    bottomColor: '#f1f5f9',
    bandColor: '#0f172a',
    accentColor: '#38bdf8',
    pattern: 'heavy',
    price: 200,
    packSize: 5,
    bonusTypes: ['Steel', 'Rock', 'Ground'],
    bonusHabitats: ['hoang-da-ham-mo-thep-galar', 'hoang-da-sa-mac-hoang-cat'],
  },
  {
    id: 'level-ball',
    name: 'Level Ball Đẳng Cấp',
    enName: 'Level Ball',
    rarity: 'Hiếm',
    catchRate: 2.1,
    bonusText: '×3.5 Hệ Lửa / Giác Đấu / Rồng',
    description: 'Đậm tinh thần chiến đấu với ký hiệu chữ V vàng, tỏa uy lực trước loài hệ chiến đấu mạnh.',
    topColor: '#dc2626',
    bottomColor: '#fefce8',
    bandColor: '#1f2937',
    accentColor: '#facc15',
    pattern: 'level',
    price: 190,
    packSize: 5,
    bonusTypes: ['Fire', 'Fighting', 'Dragon'],
    bonusHabitats: ['hoang-da-dau-truong-giac-dau', 'hoang-da-nui-lua-cinnabar'],
  },
  {
    id: 'nest-ball',
    name: 'Nest Ball Tổ Ấm',
    enName: 'Nest Ball',
    rarity: 'Thường',
    catchRate: 1.8,
    bonusText: '×3.4 Hệ Cỏ / Bọ / Đồi Hoa',
    description: 'Sắc xanh vàng dịu nhẹ cực hợp bắt những bé Pokémon nhỏ nhắn trong thảo nguyên.',
    topColor: '#84cc16',
    bottomColor: '#fef9c3',
    bandColor: '#365314',
    accentColor: '#facc15',
    pattern: 'nest',
    price: 120,
    packSize: 6,
    bonusTypes: ['Grass', 'Bug', 'Normal'],
    bonusHabitats: ['hoang-da-thao-nguyen-viridian', 'hoang-da-doi-hoa-mat-ngot'],
  },
  {
    id: 'safari-ball',
    name: 'Safari Ball Thảo Nguyên',
    enName: 'Safari Ball',
    rarity: 'Hiếm',
    catchRate: 1.9,
    bonusText: '×3.4 Khu Bảo Tồn & Sa Mạc',
    description: 'Họa tiết rằn ri cổ điển dành cho những chuyến thám hiểm khu bảo tồn hoang dã.',
    topColor: '#65a30d',
    bottomColor: '#fefce8',
    bandColor: '#1f2937',
    accentColor: '#a16207',
    pattern: 'safari',
    price: 165,
    packSize: 5,
    bonusTypes: ['Ground', 'Grass', 'Normal'],
    bonusHabitats: ['hoang-da-thao-nguyen-viridian', 'hoang-da-sa-mac-hoang-cat'],
  },
  {
    id: 'sport-ball',
    name: 'Sport Ball Hội Thi',
    enName: 'Sport Ball',
    rarity: 'Hiếm',
    catchRate: 1.9,
    bonusText: '×3.5 Hệ Bọ & Giác Đấu',
    description: 'Quả cầu đỏ in dấu Poké Ball cổ điển từ giải đấu săn bọ ở Johto.',
    topColor: '#dc2626',
    bottomColor: '#ffffff',
    bandColor: '#1f2937',
    accentColor: '#f8fafc',
    pattern: 'sport',
    price: 170,
    packSize: 5,
    bonusTypes: ['Bug', 'Fighting'],
  },
  {
    id: 'dusk-ball',
    name: 'Dusk Ball Hoàng Hôn',
    enName: 'Dusk Ball',
    rarity: 'Sử Thi',
    catchRate: 1.9,
    bonusText: '×4.0 Hang Pha Lê / Đầm Lầy / Độc',
    description: 'Phát ánh lục huyền bí trong bóng tối — bá đạo ở hang động, phế tích và đầm lầy ma ám.',
    topColor: '#14532d',
    bottomColor: '#09090b',
    bandColor: '#022c22',
    accentColor: '#4ade80',
    pattern: 'dusk',
    price: 225,
    packSize: 5,
    bonusTypes: ['Ghost', 'Dark', 'Poison', 'Rock'],
    bonusHabitats: [
      'hoang-da-hang-pha-le-unova',
      'hoang-da-dam-lay-ma-am',
      'hoang-da-vuon-nam-doc-paldea',
      'hoang-da-phe-tich-co-dai',
    ],
  },
  {
    id: 'cherish-ball',
    name: 'Cherish Ball Trân Quý',
    enName: 'Cherish Ball',
    rarity: 'Huyền Thoại',
    catchRate: 3.2,
    bonusText: '×4.2 mọi loài · Rất hiếm',
    description: 'Quả cầu đỏ thẫm đặc biệt dành riêng cho các sự kiện phân phát Pokémon kỷ niệm.',
    topColor: '#b91c1c',
    bottomColor: '#dc2626',
    bandColor: '#18181b',
    accentColor: '#fca5a5',
    pattern: 'cherish',
    price: 420,
    packSize: 3,
    doubleReward: true,
    friendshipBonus: 40,
  },
  {
    id: 'beast-ball',
    name: 'Beast Ball Không Gian',
    enName: 'Beast Ball',
    rarity: 'Huyền Thoại',
    catchRate: 2.2,
    bonusText: '×4.8 Hệ Rồng / Đảo Huyền Ảo',
    description: 'Bóng công nghệ Ultra Space xanh lam viền móng vuốt vàng — chuyên săn sinh vật dị giới.',
    topColor: '#1d4ed8',
    bottomColor: '#0f172a',
    bandColor: '#1e293b',
    accentColor: '#facc15',
    pattern: 'beast',
    price: 450,
    packSize: 3,
    bonusTypes: ['Dragon', 'Psychic', 'Steel', 'Electric'],
    bonusHabitats: ['hoang-da-dao-huyen-ao', 'hoang-da-thung-lung-rong'],
  },
  {
    id: 'gs-ball',
    name: 'GS Ball Vàng Cổ',
    enName: 'GS Ball',
    rarity: 'Huyền Thoại',
    catchRate: 3.5,
    bonusText: '×4.5 Hệ Tiên / Tâm Linh / Cỏ',
    description: 'Quả cầu vàng ròng huyền thoại lưu truyền ở rừng Ilex gắn với Celebi.',
    topColor: '#f59e0b',
    bottomColor: '#fef3c7',
    bandColor: '#92400e',
    accentColor: '#fde047',
    pattern: 'gs',
    price: 480,
    packSize: 3,
    bonusTypes: ['Fairy', 'Psychic', 'Grass'],
    friendshipBonus: 50,
  },
  {
    id: 'origin-ball',
    name: 'Origin Ball Khởi Nguyên',
    enName: 'Origin Ball',
    rarity: 'Huyền Thoại',
    catchRate: 3.8,
    bonusText: '×5.0 Rồng / Huyền Ảo / Đỉnh Mt. Coronet',
    description: 'Chế tác từ chuỗi ngọc Red Chain vùng Hisui mang sức mạnh khống chế thời-không.',
    topColor: '#991b1b',
    bottomColor: '#f5f5f4',
    bandColor: '#d97706',
    accentColor: '#fb7185',
    pattern: 'origin',
    price: 520,
    packSize: 2,
    bonusTypes: ['Dragon', 'Steel', 'Water', 'Ghost'],
    bonusHabitats: ['hoang-da-dinh-bang-coronet', 'hoang-da-dao-huyen-ao'],
  },
  {
    id: 'strange-ball',
    name: 'Strange Ball Kỳ Lạ',
    enName: 'Strange Ball',
    rarity: 'Sử Thi',
    catchRate: 2.8,
    bonusText: '×3.8 Hisui & Đầm Lầy Ma Ám',
    description: 'Bóng xanh ngọc bí ẩn xuất hiện khi Pokémon vượt dòng thời gian tới hiện đại.',
    topColor: '#2dd4bf',
    bottomColor: '#f0fdfa',
    bandColor: '#0f766e',
    accentColor: '#99f6e4',
    pattern: 'strange',
    price: 290,
    packSize: 4,
    bonusTypes: ['Ghost', 'Fighting', 'Normal', 'Poison'],
    bonusHabitats: ['hoang-da-dam-lay-ma-am'],
  },
  {
    id: 'hisuian-poke-ball',
    name: 'Hisuian Poké Ball (Cổ Điển)',
    enName: 'Hisuian Poké Ball',
    rarity: 'Thường',
    catchRate: 1.1,
    bonusText: '×1.1 cổ đại',
    description: 'Thiết kế nguyên thủy làm từ gỗ và máy móc thô sơ từ vùng Hisui cổ đại.',
    topColor: '#b45309',
    bottomColor: '#fef3c7',
    bandColor: '#451a03',
    accentColor: '#fde047',
    pattern: 'origin',
    price: 45,
    packSize: 8,
  },
  {
    id: 'hisuian-great-ball',
    name: 'Hisuian Great Ball (Siêu Cấp)',
    enName: 'Hisuian Great Ball',
    rarity: 'Hiếm',
    catchRate: 1.6,
    bonusText: '×1.6 cổ đại',
    description: 'Phiên bản siêu cấp gỗ mộc mạc trang bị móc cài kim loại chắc chắn vùng Hisui.',
    topColor: '#1d4ed8',
    bottomColor: '#fef3c7',
    bandColor: '#1e3a8a',
    accentColor: '#93c5fd',
    pattern: 'origin',
    price: 100,
    packSize: 6,
  },
  {
    id: 'hisuian-ultra-ball',
    name: 'Hisuian Ultra Ball (Thượng Hạng)',
    enName: 'Hisuian Ultra Ball',
    rarity: 'Hiếm',
    catchRate: 2.3,
    bonusText: '×2.3 cổ đại',
    description: 'Bóng thượng hạng phiên bản gỗ đen tuyền và vàng kim cổ xưa từ Hisui.',
    topColor: '#27272a',
    bottomColor: '#fef3c7',
    bandColor: '#09090b',
    accentColor: '#f59e0b',
    pattern: 'origin',
    price: 180,
    packSize: 5,
  },
  {
    id: 'leaden-ball',
    name: 'Leaden Ball (Bóng Chì Nặng)',
    enName: 'Leaden Ball',
    rarity: 'Sử Thi',
    catchRate: 2.6,
    bonusText: '×3.5 Bắt lén & Nặng',
    description: 'Cực kỳ nặng và khó ném xa nhưng có tỉ lệ bắt cực cao nếu ném khi Pokémon không chú ý.',
    topColor: '#3f3f46',
    bottomColor: '#27272a',
    bandColor: '#18181b',
    accentColor: '#d4d4d8',
    pattern: 'heavy',
    price: 240,
    packSize: 4,
    bonusHabitats: ['hoang-da-vung-tundra', 'hoang-da-dinh-bang-coronet'],
  },
  {
    id: 'gigaton-ball',
    name: 'Gigaton Ball (Bóng Khổng Lồ)',
    enName: 'Gigaton Ball',
    rarity: 'Huyền Thoại',
    catchRate: 3.8,
    bonusText: '×5.0 Bắt lén tối thượng',
    description: 'Quả cầu siêu nặng bọc thép đen tuyền — bắt gọn bất kỳ Pokémon hoang dã nào khi đánh úp từ phía sau.',
    topColor: '#18181b',
    bottomColor: '#09090b',
    bandColor: '#52525b',
    accentColor: '#f43f5e',
    pattern: 'heavy',
    price: 450,
    packSize: 2,
    guaranteed: false,
  },
  {
    id: 'wing-ball',
    name: 'Wing Ball (Bóng Cánh Tốc Độ)',
    enName: 'Wing Ball',
    rarity: 'Hiếm',
    catchRate: 2.0,
    bonusText: '×3.0 Bắt Pokémon bay',
    description: 'Gắn cánh lông vũ giúp bay vút cực nhanh, chuyên trị Pokémon bay lượn trên trời cao.',
    topColor: '#0284c7',
    bottomColor: '#e0f2fe',
    bandColor: '#0369a1',
    accentColor: '#7dd3fc',
    pattern: 'origin',
    price: 150,
    packSize: 6,
    bonusTypes: ['Flying'],
  },
  {
    id: 'feather-ball',
    name: 'Feather Ball (Bóng Lông Vũ)',
    enName: 'Feather Ball',
    rarity: 'Thường',
    catchRate: 1.5,
    bonusText: '×2.2 Tốc độ bay xa',
    description: 'Nhẹ như lông hồng, bay thẳng tắp với quỹ đạo chuẩn xác không góc chết.',
    topColor: '#38bdf8',
    bottomColor: '#f0f9ff',
    bandColor: '#0284c7',
    accentColor: '#bae6fd',
    pattern: 'origin',
    price: 110,
    packSize: 8,
  },
  {
    id: 'jet-ball',
    name: 'Jet Ball (Bóng Phản Lực Tốc Độ)',
    enName: 'Jet Ball',
    rarity: 'Sử Thi',
    catchRate: 2.4,
    bonusText: '×3.6 Bay siêu tốc',
    description: 'Tích hợp động cơ phản lực cổ đại, lao vút tới mục tiêu nhanh như chớp.',
    topColor: '#1e40af',
    bottomColor: '#dbeafe',
    bandColor: '#1d4ed8',
    accentColor: '#60a5fa',
    pattern: 'origin',
    price: 280,
    packSize: 4,
  },
];

export const POKEBALLS_BY_ID: Record<string, PokeballDef> = Object.fromEntries(
  POKEBALL_CATALOG.map((b) => [b.id, b])
);

export const DEFAULT_POKEBALL_BAG: Record<string, number> = Object.fromEntries(
  POKEBALL_CATALOG.map((ball) => {
    if (ball.id === 'poke-ball') return [ball.id, 25];
    if (ball.id === 'great-ball') return [ball.id, 15];
    if (ball.id === 'ultra-ball') return [ball.id, 10];
    if (ball.id === 'master-ball') return [ball.id, 2];
    if (ball.rarity === 'Huyền Thoại') return [ball.id, 3];
    if (ball.rarity === 'Sử Thi') return [ball.id, 4];
    return [ball.id, 5];
  })
);

export interface WildHabitatDef {
  id: string;
  name: string;
  regionLabel: string;
  emoji: string;
  tagline: string;
  description: string;
  primaryTypes: string[];
  recommendedBallIds: string[];
  accentColor: string;
  arenaGradient: string;
  shinyRate: number;
  featuredIds: number[];
}

export const WILD_POKEMON_HABITATS: WildHabitatDef[] = [
  {
    id: 'hoang-da-thao-nguyen-viridian',
    name: 'Thảo Nguyên Gió Viridian',
    regionLabel: 'Kanto · Hệ Cỏ / Thường / Bọ',
    emoji: '🌾',
    tagline: 'Cánh đồng cỏ xanh rì rào — nơi gặp gỡ Bulbasaur, Pikachu & Eevee hoang dã',
    description: 'Khu thảo nguyên nắng ấm đầu tiên của vùng Kanto với cỏ cao rung rinh đầy Pokémon dễ thương.',
    primaryTypes: ['Grass', 'Normal', 'Bug'],
    recommendedBallIds: ['nest-ball', 'safari-ball', 'friend-ball'],
    accentColor: '#dcfce7',
    arenaGradient: 'from-emerald-100 via-lime-50 to-amber-50',
    shinyRate: 0.06,
    featuredIds: [1, 10, 16, 25, 39, 133, 183, 415],
  },
  {
    id: 'hoang-da-rung-anh-trang',
    name: 'Rừng Ánh Trăng Johto',
    regionLabel: 'Johto · Hệ Tiên / Tâm Linh / Cỏ',
    emoji: '🌙',
    tagline: 'Khu rừng đom đóm bạc dưới trăng khuyết — nơi Clefairy & Umbreon xuất hiện',
    description: 'Rừng Ilex cổ kính về đêm tỏa ánh trăng xanh dịu, thích hợp dùng Moon Ball & GS Ball.',
    primaryTypes: ['Fairy', 'Psychic', 'Grass'],
    recommendedBallIds: ['moon-ball', 'gs-ball', 'dream-ball'],
    accentColor: '#e0e7ff',
    arenaGradient: 'from-indigo-900 via-purple-900 to-slate-900',
    shinyRate: 0.08,
    featuredIds: [35, 175, 196, 197, 251, 282, 517, 856],
  },
  {
    id: 'hoang-da-nui-lua-cinnabar',
    name: 'Miệng Núi Lửa Cinnabar',
    regionLabel: 'Kanto · Hệ Lửa / Đá',
    emoji: '🌋',
    tagline: 'Dung nham rực cháy nuôi dưỡng Charmander, Growlithe & Cinderace hoang dã',
    description: 'Đảo núi lửa nóng bỏng nơi các Pokémon hệ Lửa rèn luyện ngọn lửa bất diệt.',
    primaryTypes: ['Fire', 'Rock'],
    recommendedBallIds: ['level-ball', 'ultra-ball', 'heavy-ball'],
    accentColor: '#ffedd5',
    arenaGradient: 'from-orange-200 via-amber-100 to-rose-200',
    shinyRate: 0.07,
    featuredIds: [4, 37, 58, 77, 155, 255, 653, 813],
  },
  {
    id: 'hoang-da-vinh-san-ho-hoenn',
    name: 'Vịnh San Hô Hoenn',
    regionLabel: 'Hoenn · Hệ Nước / Băng',
    emoji: '🪸',
    tagline: 'Làn nước ngọc bích trong vắt — nơi Squirtle, Mudkip & Milotic bơi lội',
    description: 'Rạn san hô rực rỡ sóng vỗ quanh năm, thiên đường cho Lure Ball, Dive Ball và Net Ball.',
    primaryTypes: ['Water', 'Ice'],
    recommendedBallIds: ['lure-ball', 'dive-ball', 'net-ball'],
    accentColor: '#cffafe',
    arenaGradient: 'from-sky-200 via-cyan-100 to-teal-100',
    shinyRate: 0.07,
    featuredIds: [7, 54, 131, 134, 258, 350, 393, 728],
  },
  {
    id: 'hoang-da-dinh-bang-coronet',
    name: 'Đỉnh Tuyết Mt. Coronet',
    regionLabel: 'Sinnoh · Hệ Băng / Rồng / Thép',
    emoji: '🏔️',
    tagline: 'Đỉnh tuyết vĩnh cửu lấp lánh cực quang — nơi Glaceon & Lucario ẩn cư',
    description: 'Ngọn núi cao nhất vùng Sinnoh phủ tuyết trắng mịn cùng sương mù cực quang kỳ vĩ.',
    primaryTypes: ['Ice', 'Steel', 'Dragon'],
    recommendedBallIds: ['origin-ball', 'dive-ball', 'heavy-ball'],
    accentColor: '#e0f2fe',
    arenaGradient: 'from-sky-100 via-indigo-100 to-slate-200',
    shinyRate: 0.08,
    featuredIds: [144, 215, 361, 448, 461, 471, 872, 974],
  },
  {
    id: 'hoang-da-hang-pha-le-unova',
    name: 'Hang Động Pha Lê Unova',
    regionLabel: 'Unova · Hệ Điện / Đá / Tâm Linh',
    emoji: '💎',
    tagline: 'Đá tích điện phát sáng lơ lửng giữa lòng hang tối đầy bí ẩn',
    description: 'Hang Chargestone lung linh ánh sáng tím xanh, nơi Dusk Ball phát huy sức mạnh vượt trội.',
    primaryTypes: ['Electric', 'Rock', 'Psychic'],
    recommendedBallIds: ['dusk-ball', 'fast-ball', 'quick-ball'],
    accentColor: '#f3e8ff',
    arenaGradient: 'from-violet-900 via-indigo-900 to-sky-900',
    shinyRate: 0.08,
    featuredIds: [524, 595, 600, 605, 703, 719, 932, 957],
  },
  {
    id: 'hoang-da-sa-mac-hoang-cat',
    name: 'Bãi Cát Sa Mạc Hoenn',
    regionLabel: 'Hoenn · Hệ Đất / Đá / Lửa',
    emoji: '🏜️',
    tagline: 'Cồn cát vàng óng gió cuốn — nơi Trapinch, Sandshrew & Larvitar sinh sống',
    description: 'Sa mạc rộng lớn ánh hoàng hôn rực rỡ với những cơn bão cát chứa kho báu cổ.',
    primaryTypes: ['Ground', 'Rock', 'Fire'],
    recommendedBallIds: ['safari-ball', 'heavy-ball', 'ultra-ball'],
    accentColor: '#fef3c7',
    arenaGradient: 'from-amber-200 via-yellow-100 to-orange-200',
    shinyRate: 0.07,
    featuredIds: [27, 50, 104, 246, 328, 443, 551, 969],
  },
  {
    id: 'hoang-da-ham-mo-thep-galar',
    name: 'Hầm Mỏ Thép Cổ Galar',
    regionLabel: 'Galar · Hệ Thép / Giác Đấu',
    emoji: '⚙️',
    tagline: 'Khoáng mạch kim loại sáng bóng — địa bàn của Beldum, Riolu & Tinkaton',
    description: 'Đường hầm mỏ vang tiếng búa thép và khoáng thạch phát sáng, thích hợp Heavy Ball.',
    primaryTypes: ['Steel', 'Fighting'],
    recommendedBallIds: ['heavy-ball', 'level-ball', 'ultra-ball'],
    accentColor: '#e2e8f0',
    arenaGradient: 'from-slate-200 via-zinc-100 to-sky-100',
    shinyRate: 0.075,
    featuredIds: [81, 208, 304, 374, 447, 821, 957, 1000],
  },
  {
    id: 'hoang-da-vuon-co-tich-kalos',
    name: 'Vườn Hoa Cổ Tích Kalos',
    regionLabel: 'Kalos · Hệ Tiên / Cỏ / Bay',
    emoji: '🌸',
    tagline: 'Ngàn hoa anh đào & kem dâu nở rộ — nơi Sylveon, Alcremie & Fidough vui đùa',
    description: 'Khu vườn cổ tích thơm mùi bánh ngọt & hoa hồng, thiên đường của Love Ball & Dream Ball.',
    primaryTypes: ['Fairy', 'Grass', 'Flying'],
    recommendedBallIds: ['love-ball', 'dream-ball', 'heal-ball'],
    accentColor: '#fce7f3',
    arenaGradient: 'from-pink-100 via-rose-50 to-fuchsia-100',
    shinyRate: 0.09,
    featuredIds: [39, 175, 280, 669, 700, 778, 869, 926],
  },
  {
    id: 'hoang-da-dam-lay-ma-am',
    name: 'Đầm Lầy Ma Ám Hisui',
    regionLabel: 'Hisui · Hệ Ma / Bóng Tối / Độc',
    emoji: '👻',
    tagline: 'Làn sương tím ma mị & đèn lồng linh hồn — nơi Gengar, Mimikyu & Zorua ẩn hiện',
    description: 'Đầm lầy cổ xưa vùng Hisui với ánh ma trơi xanh lục, nơi Dusk Ball & Strange Ball cực nhạy.',
    primaryTypes: ['Ghost', 'Dark', 'Poison'],
    recommendedBallIds: ['dusk-ball', 'moon-ball', 'strange-ball'],
    accentColor: '#ede9fe',
    arenaGradient: 'from-purple-950 via-slate-900 to-indigo-950',
    shinyRate: 0.085,
    featuredIds: [92, 94, 200, 355, 570, 607, 778, 1025],
  },
  {
    id: 'hoang-da-thung-lung-rong',
    name: 'Thung Lũng Rồng Thiên Paldea',
    regionLabel: 'Paldea · Hệ Rồng / Bay',
    emoji: '🐉',
    tagline: 'Hẻm núi mây ngũ sắc — nơi Dragonite, Rayquaza & Altaria sải cánh',
    description: 'Vùng đất linh thiêng của các loài Pokémon Rồng kiêu hãnh giữa tầng mây cao.',
    primaryTypes: ['Dragon', 'Flying'],
    recommendedBallIds: ['beast-ball', 'origin-ball', 'level-ball'],
    accentColor: '#e0e7ff',
    arenaGradient: 'from-indigo-200 via-violet-100 to-sky-200',
    shinyRate: 0.09,
    featuredIds: [147, 149, 334, 371, 445, 610, 706, 885],
  },
  {
    id: 'hoang-da-nha-may-set-kanto',
    name: 'Nhà Máy Sét Kanto',
    regionLabel: 'Kanto · Hệ Điện / Thép',
    emoji: '⚡',
    tagline: 'Tia chớp vàng rực nhảy múa — nơi Pikachu, Ampharos & Pawmi tích điện',
    description: 'Khu phát điện cổ bỏ hoang thu hút hàng trăm loài Pokémon hệ Điện tinh nghịch.',
    primaryTypes: ['Electric', 'Steel'],
    recommendedBallIds: ['fast-ball', 'quick-ball', 'ultra-ball'],
    accentColor: '#fef9c3',
    arenaGradient: 'from-amber-100 via-yellow-50 to-sky-100',
    shinyRate: 0.075,
    featuredIds: [25, 100, 125, 135, 179, 403, 777, 921],
  },
  {
    id: 'hoang-da-doi-hoa-mat-ngot',
    name: 'Đồi Hoa Mật Ngọt Alola',
    regionLabel: 'Alola · Hệ Bọ / Cỏ / Tiên',
    emoji: '🦋',
    tagline: 'Hương mật hoa vàng tỏa ngào ngạt — nơi Cutiefly, Butterfree & Lilligant tụ họp',
    description: 'Ngọn đồi Melemele rực rỡ nắng nhiệt đới, cực hợp Net Ball & Nest Ball.',
    primaryTypes: ['Bug', 'Grass', 'Fairy'],
    recommendedBallIds: ['net-ball', 'nest-ball', 'sport-ball'],
    accentColor: '#ecfccb',
    arenaGradient: 'from-lime-100 via-yellow-50 to-pink-100',
    shinyRate: 0.08,
    featuredIds: [12, 165, 267, 548, 742, 753, 824, 919],
  },
  {
    id: 'hoang-da-vuon-nam-doc-paldea',
    name: 'Rừng Nấm Tím Paldea',
    regionLabel: 'Paldea · Hệ Độc / Ma / Cỏ',
    emoji: '🍄',
    tagline: 'Tán nấm phát quang tím hồng — nơi Bulbasaur, Wooper & Clodsire nghỉ ngơi',
    description: 'Rừng nấm kỳ ảo phủ bào tử lấp lánh dịu dàng giữa màn sương chiều.',
    primaryTypes: ['Poison', 'Grass', 'Ghost'],
    recommendedBallIds: ['dusk-ball', 'strange-ball', 'heal-ball'],
    accentColor: '#f5d0fe',
    arenaGradient: 'from-fuchsia-100 via-purple-100 to-emerald-50',
    shinyRate: 0.075,
    featuredIds: [1, 43, 109, 194, 590, 757, 944, 980],
  },
  {
    id: 'hoang-da-dau-truong-giac-dau',
    name: 'Đỉnh Đấu Trường Giác Đấu',
    regionLabel: 'Unova · Hệ Giác Đấu / Đất',
    emoji: '🥊',
    tagline: 'Sân đá ngoài trời rực khí thế — nơi Lucario, Machop & Gallade so tài',
    description: 'Đấu trường cổ trên đỉnh núi đá nơi những chiến binh Pokémon rèn luyện sức mạnh.',
    primaryTypes: ['Fighting', 'Ground'],
    recommendedBallIds: ['level-ball', 'sport-ball', 'ultra-ball'],
    accentColor: '#fee2e2',
    arenaGradient: 'from-rose-100 via-orange-100 to-amber-100',
    shinyRate: 0.075,
    featuredIds: [56, 66, 214, 448, 475, 619, 701, 865],
  },
  {
    id: 'hoang-da-dinh-troi-gio-loc',
    name: 'Đỉnh Trời Gió Lốc Hoenn',
    regionLabel: 'Hoenn · Hệ Bay / Rồng / Điện',
    emoji: '🪽',
    tagline: 'Tháp cao chạm tầng mây trắng — nơi Altaria, Togekiss & Corviknight bay lượn',
    description: 'Ngọn tháp Sky Pillar lộng gió hướng thẳng lên bầu trời xanh thẳm.',
    primaryTypes: ['Flying', 'Dragon', 'Electric'],
    recommendedBallIds: ['fast-ball', 'quick-ball', 'timer-ball'],
    accentColor: '#dbeafe',
    arenaGradient: 'from-sky-100 via-blue-50 to-indigo-100',
    shinyRate: 0.085,
    featuredIds: [16, 176, 276, 334, 396, 468, 661, 823],
  },
  {
    id: 'hoang-da-phe-tich-co-dai',
    name: 'Phế Tích Huyền Bí Sinnoh',
    regionLabel: 'Sinnoh · Hệ Tâm Linh / Bóng Tối / Đá',
    emoji: '🏛️',
    tagline: 'Cột đá khắc chữ cổ đại phát sáng — nơi Gardevoir, Espeon & Absol xuất hiện',
    description: 'Khu đền cổ lưu giữ bí mật thời gian, hấp dẫn những Pokémon thông tuệ.',
    primaryTypes: ['Psychic', 'Dark', 'Rock'],
    recommendedBallIds: ['moon-ball', 'timer-ball', 'dusk-ball'],
    accentColor: '#ede9fe',
    arenaGradient: 'from-stone-200 via-purple-100 to-indigo-100',
    shinyRate: 0.085,
    featuredIds: [63, 196, 201, 282, 359, 436, 677, 935],
  },
  {
    id: 'hoang-da-dao-huyen-ao',
    name: 'Đảo Huyền Ảo & Ultra Space',
    regionLabel: 'Đa Vùng · Huyền Thoại & Shiny ×3',
    emoji: '🌠',
    tagline: 'Vùng đất bí mật nơi Mew, Celebi, Jirachi & Pokémon Huyền Thoại ghé qua',
    description: 'Hòn đảo huyền thoại lơ lửng giữa dải ngân hà với tỉ lệ gặp Pokémon Hiếm & Shiny cao gấp 3 lần!',
    primaryTypes: ['Fairy', 'Psychic', 'Dragon', 'Ghost'],
    recommendedBallIds: ['master-ball', 'dream-ball', 'beast-ball', 'origin-ball'],
    accentColor: '#fae8ff',
    arenaGradient: 'from-fuchsia-950 via-purple-900 to-indigo-950',
    shinyRate: 0.18,
    featuredIds: [144, 150, 151, 249, 250, 251, 384, 385, 491, 493, 700, 719, 800, 869, 890, 1024, 1025],
  },
];

export const WILD_HABITATS_BY_ID: Record<string, WildHabitatDef> = Object.fromEntries(
  WILD_POKEMON_HABITATS.map((h) => [h.id, h])
);

export const WILD_POKEMON_LOCATIONS: EntertainmentLocation[] = [
  {
    id: 'kho-pokeball-pokemon',
    name: 'Kho Chứa Full 29 Loại Pokéball',
    district: 'Pokemon World',
    emoji: '🔴',
    tagline: 'Quản lý kho 29 loại bóng (Master, Dream, Love, Moon, Beast, GS Ball...) & nhận tiếp tế mỗi ngày',
    description: 'Kho chứa toàn bộ 29 loại Pokéball chính thống kèm chỉ số bắt, tiếp tế miễn phí mỗi ngày và đổi thêm bóng.',
    activities: ['Xem kho 29 loại Pokéball', 'Nhận gói tiếp tế miễn phí', 'Mua & chế tạo bóng hiếm'],
    rewards: ['29 Loại Pokéball', 'Master Ball', 'Dream Ball'],
    accentColor: '#fee2e2',
    mode: 'pokemon-balls',
    baseCoins: 380,
    baseExp: 25,
    dropPool: [],
  },
  {
    id: 'so-tay-pokemon',
    name: 'Sổ Tay Huấn Luyện Viên Pokemon',
    district: 'Pokemon World',
    emoji: '📓',
    tagline: 'Lưu hồ sơ chi tiết từng bé đã bắt: Bóng bắt, Địa điểm, IVs 6 chỉ số, Tính cách, Chiêu thức & Ghi chú',
    description: 'Cuốn sổ tay lưu trữ chi tiết mọi Pokémon bạn đã thu phục kèm biệt danh, chỉ số IVs, thân mật và ghi chú riêng.',
    activities: ['Xem hồ sơ IVs & chiêu thức', 'Đặt biệt danh & ghi chú', 'Cho ăn tăng thân mật'],
    rewards: ['Lưu trữ vĩnh viễn', 'IVs & Thân mật', 'Đồng bộ Pokédex'],
    accentColor: '#fef3c7',
    mode: 'pokemon-notebook',
    baseCoins: 390,
    baseExp: 26,
    dropPool: [],
  },
  ...WILD_POKEMON_HABITATS.map(
    (h): EntertainmentLocation => ({
      id: h.id,
      name: h.name,
      district: 'Pokemon World',
      emoji: h.emoji,
      tagline: `${h.regionLabel} · ${h.tagline}`,
      description: h.description,
      activities: ['Tìm Pokemon hoang dã', 'Canh vòng tròn ném bóng', 'Lưu vào Sổ Tay & Pokédex'],
      rewards: ['Pokemon', 'Pokéball', 'Dream', 'Candy', 'Star'],
      accentColor: h.accentColor,
      mode: 'pokemon-wild',
      baseCoins: 440,
      baseExp: 32,
      dropPool: [],
    })
  ),
];

export interface WildEncounter {
  entry: PokemonEntry;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  level: number;
  shiny: boolean;
  calmRate: number; // 0..1 visual bar
  baseDifficulty: number; // 0.35..0.95
}

const NATURES_VI = [
  'Vui Vẻ (Jolly)',
  'Dịu Dàng (Gentle)',
  'Dũng Cảm (Brave)',
  'Lém Lỉnh (Timid)',
  'Điềm Tĩnh (Calm)',
  'Nhanh Nhẹn (Hasty)',
  'Kiên Cường (Adamant)',
  'Thông Thái (Modest)',
  'Hòa Nhã (Lax)',
  'Tinh Nghịch (Naive)',
];

const ABILITIES_BY_TYPE: Record<string, string[]> = {
  Grass: ['Overgrow', 'Chlorophyll', 'Leaf Guard'],
  Fire: ['Blaze', 'Flash Fire', 'Solar Power'],
  Water: ['Torrent', 'Swift Swim', 'Water Absorb'],
  Electric: ['Static', 'Lightning Rod', 'Volt Absorb'],
  Fairy: ['Cute Charm', 'Pixilate', 'Sweet Veil'],
  Psychic: ['Synchronize', 'Magic Bounce', 'Telepathy'],
  Ghost: ['Levitate', 'Cursed Body', 'Disguise'],
  Dragon: ['Multiscale', 'Mold Breaker', 'Inner Focus'],
  Dark: ['Prankster', 'Dark Aura', 'Pressure'],
  Steel: ['Sturdy', 'Clear Body', 'Light Metal'],
  Ice: ['Snow Cloak', 'Ice Body', 'Refrigerate'],
  Normal: ['Run Away', 'Pickup', 'Serene Grace'],
  Fighting: ['Steadfast', 'Guts', 'Justified'],
  Flying: ['Keen Eye', 'Gale Wings', 'Aerilate'],
  Poison: ['Poison Point', 'Liquid Ooze', 'Corrosion'],
  Ground: ['Sand Veil', 'Sand Stream', 'Arena Trap'],
  Rock: ['Sturdy', 'Rock Head', 'Sand Force'],
  Bug: ['Shield Dust', 'Compound Eyes', 'Swarm'],
};

const MOVES_BY_TYPE: Record<string, string[]> = {
  Grass: ['Magical Leaf', 'Giga Drain', 'Energy Ball', 'Synthesis'],
  Fire: ['Flamethrower', 'Flame Wheel', 'Fire Spin', 'Sunny Day'],
  Water: ['Hydro Pump', 'Bubble Beam', 'Surf', 'Aqua Ring'],
  Electric: ['Thunderbolt', 'Electro Ball', 'Spark', 'Thunder Wave'],
  Fairy: ['Moonblast', 'Dazzling Gleam', 'Draining Kiss', 'Play Rough'],
  Psychic: ['Psychic', 'Psybeam', 'Calm Mind', 'Future Sight'],
  Ghost: ['Shadow Ball', 'Phantom Force', 'Hex', 'Confuse Ray'],
  Dragon: ['Dragon Pulse', 'Draco Meteor', 'Dragon Claw', 'Dragon Dance'],
  Dark: ['Dark Pulse', 'Night Slash', 'Foul Play', 'Nasty Plot'],
  Steel: ['Flash Cannon', 'Iron Head', 'Meteor Mash', 'Iron Defense'],
  Ice: ['Ice Beam', 'Blizzard', 'Aurora Veil', 'Freeze-Dry'],
  Normal: ['Hyper Voice', 'Swift', 'Sweet Scent', 'Charm'],
  Fighting: ['Aura Sphere', 'Close Combat', 'Brick Break', 'Bulk Up'],
  Flying: ['Air Slash', 'Hurricane', 'Roost', 'Tailwind'],
  Poison: ['Sludge Bomb', 'Venoshock', 'Toxic', 'Acid Spray'],
  Ground: ['Earth Power', 'Earthquake', 'Bulldoze', 'Sandstorm'],
  Rock: ['Power Gem', 'Stone Edge', 'Rock Slide', 'Stealth Rock'],
  Bug: ['Bug Buzz', 'Silver Wind', 'X-Scissor', 'Quiver Dance'],
};

export function pickWildEncounter(
  habitatId: string,
  catalog: PokemonEntry[] = BASE_POKEMON_1025
): WildEncounter {
  const habitat = WILD_HABITATS_BY_ID[habitatId] || WILD_POKEMON_HABITATS[0];
  const roll = Math.random();
  const isFeaturedRoll = roll < 0.48 && habitat.featuredIds.length > 0;

  let chosen: PokemonEntry | undefined;
  if (isFeaturedRoll) {
    const id = habitat.featuredIds[Math.floor(Math.random() * habitat.featuredIds.length)];
    chosen = catalog.find((p) => p.id === id);
  }

  if (!chosen) {
    const matching = catalog.filter((p) =>
      p.types.some((t) => habitat.primaryTypes.includes(t))
    );
    const pool = matching.length > 0 ? matching : catalog;
    chosen = pool[Math.floor(Math.random() * pool.length)];
  }

  const isMythicIsland = habitat.id === 'hoang-da-dao-huyen-ao';
  const rarity: WildEncounter['rarity'] = isMythicIsland
    ? Math.random() < 0.45
      ? 'Huyền Thoại'
      : 'Sử Thi'
    : chosen.id === 150 ||
        chosen.id === 151 ||
        chosen.id === 249 ||
        chosen.id === 250 ||
        chosen.id === 251 ||
        chosen.id === 384 ||
        chosen.id === 493 ||
        chosen.id === 1025
      ? 'Huyền Thoại'
      : habitat.featuredIds.includes(chosen.id) && Math.random() < 0.45
        ? 'Sử Thi'
        : Math.random() < 0.35
          ? 'Hiếm'
          : 'Thường';

  const shiny = Math.random() < habitat.shinyRate;
  const level =
    rarity === 'Huyền Thoại'
      ? 45 + Math.floor(Math.random() * 31)
      : rarity === 'Sử Thi'
        ? 28 + Math.floor(Math.random() * 25)
        : rarity === 'Hiếm'
          ? 15 + Math.floor(Math.random() * 22)
          : 5 + Math.floor(Math.random() * 18);

  const baseDifficulty =
    rarity === 'Huyền Thoại'
      ? 0.24
      : rarity === 'Sử Thi'
        ? 0.36
        : rarity === 'Hiếm'
          ? 0.52
          : 0.68;

  return {
    entry: chosen,
    rarity,
    level,
    shiny,
    calmRate: 0.45 + Math.random() * 0.3,
    baseDifficulty,
  };
}

export function computeCatchProbability(opts: {
  ball: PokeballDef;
  encounter: WildEncounter;
  habitatId: string;
  turnCount: number;
  hasBerry: boolean;
  isAlreadyOwned: boolean;
  timingQuality: 'perfect' | 'great' | 'normal';
}): { probability: number; multiplier: number; reasonTags: string[] } {
  const { ball, encounter, habitatId, turnCount, hasBerry, isAlreadyOwned, timingQuality } = opts;

  if (ball.guaranteed) {
    return {
      probability: 1,
      multiplier: 255,
      reasonTags: ['Master Ball bảo chứng 100%'],
    };
  }

  let mult = ball.catchRate;
  const reasonTags: string[] = [];

  if (ball.bonusTypes && encounter.entry.types.some((t) => ball.bonusTypes!.includes(t))) {
    mult = Math.max(mult, ball.catchRate * 1.9);
    reasonTags.push(
      `Khắc hệ ${encounter.entry.types
        .map((t) => POKEMON_TYPE_LABELS_VI[t]?.vi || t)
        .join('/')} (×${mult.toFixed(1)})`
    );
  }
  if (ball.bonusHabitats && ball.bonusHabitats.includes(habitatId)) {
    mult = Math.max(mult, 3.8);
    reasonTags.push('Hợp địa điểm hoang dã');
  }
  if (ball.firstTurnBoost && turnCount === 0) {
    mult = Math.max(mult, ball.firstTurnBoost);
    reasonTags.push('Lượt đầu Quick Ball ×5.0');
  }
  if (ball.timerBoostPerTurn && turnCount > 0) {
    const timerMult = Math.min(4.5, 1.5 + turnCount * ball.timerBoostPerTurn);
    mult = Math.max(mult, timerMult);
    reasonTags.push(`Timer lượt ${turnCount + 1} (×${timerMult.toFixed(1)})`);
  }
  if (ball.repeatBoost && isAlreadyOwned) {
    mult = Math.max(mult, ball.repeatBoost);
    reasonTags.push('Đã có trong Pokédex ×3.8');
  }
  if (hasBerry) {
    mult *= 1.45;
    reasonTags.push('Quả Mọng dịu êm ×1.45');
  }
  if (timingQuality === 'perfect') {
    mult *= 1.35;
    reasonTags.push('Ném chuẩn Tâm Vòng ×1.35');
  } else if (timingQuality === 'great') {
    mult *= 1.15;
    reasonTags.push('Ném Tốt ×1.15');
  }

  const raw = Math.min(0.98, Math.max(0.12, encounter.baseDifficulty * mult * 0.46));
  return {
    probability: Math.round(raw * 100) / 100,
    multiplier: Number(mult.toFixed(2)),
    reasonTags,
  };
}

export function createNotebookEntryFromCatch(opts: {
  entry: PokemonEntry;
  ball: PokeballDef;
  habitat: WildHabitatDef;
  level: number;
  shiny: boolean;
  types?: string[];
  heightM?: number;
  weightKg?: number;
  stats?: Array<{ label: string; value: number }>;
}): PokemonNotebookEntry {
  const { entry, ball, habitat, level, shiny, types, heightM, weightKg, stats } = opts;
  const resolvedTypes = types && types.length > 0 ? types : entry.types;
  const mainType = resolvedTypes[0] || 'Fairy';
  const secondType = resolvedTypes[1] || mainType;

  const abilityPool = ABILITIES_BY_TYPE[mainType] || ABILITIES_BY_TYPE.Fairy;
  const primaryMoves = MOVES_BY_TYPE[mainType] || MOVES_BY_TYPE.Fairy;
  const secondaryMoves = MOVES_BY_TYPE[secondType] || MOVES_BY_TYPE.Normal;
  const moves = Array.from(
    new Set([
      primaryMoves[0],
      primaryMoves[1],
      secondaryMoves[0],
      secondaryMoves[2] || primaryMoves[3],
    ])
  ).slice(0, 4);

  const rollIv = () => Math.floor(Math.random() * 14) + 18; // 18..31 satisfying IVs
  const baseFriend = Math.min(255, 70 + (ball.friendshipBonus || 0) + (shiny ? 30 : 0));

  return {
    id: `poke-note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pokemonId: entry.id,
    name: entry.name,
    shiny,
    caughtBallId: ball.id,
    caughtLocationId: habitat.id,
    caughtLocationName: habitat.name,
    caughtAt: new Date().toISOString(),
    level,
    nature: NATURES_VI[Math.floor(Math.random() * NATURES_VI.length)],
    ability: abilityPool[Math.floor(Math.random() * abilityPool.length)],
    types: resolvedTypes,
    ivs: {
      hp: rollIv(),
      atk: rollIv(),
      def: rollIv(),
      spa: rollIv(),
      spd: rollIv(),
      spe: rollIv(),
    },
    moves,
    friendship: baseFriend,
    heightM,
    weightKg,
    stats,
    trainerNote: shiny
      ? `Bắt được dạng Shiny lấp lánh tại ${habitat.name} bằng ${ball.name}!`
      : `Thu phục tại ${habitat.name} bằng ${ball.name}.`,
    favorite: shiny,
  };
}
