export type PokemonUltimateCurrencyId =
  | 'pokeCoins'
  | 'battlePoints'
  | 'safariCoins'
  | 'contestPoints'
  | 'festivalTickets'
  | 'researchPoints'
  | 'treasureTokens';

export type PokemonUltimateExpId =
  | 'trainerExp'
  | 'pokemonExp'
  | 'skillExp'
  | 'collectionExp'
  | 'researchExp';

export type PokemonUltimateRarity =
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Mythical';

export type PokemonUltimateDifficulty =
  | 'Easy'
  | 'Normal'
  | 'Hard'
  | 'Expert'
  | 'Master';

export type PokemonUltimatePlayMode = 'solo' | 'team' | 'community';

export interface PokemonUltimateCategoryDef {
  id: string;
  groupNumber: number; // 1..25
  codeLabel: string; // "NHÓM 01"
  enTitle: string; // "POKÉMON CAPTURE"
  viTitle: string; // "HỆ THỐNG SĂN BẮT POKÉMON"
  emoji: string;
  primaryCurrency: PokemonUltimateCurrencyId;
  primaryExp: PokemonUltimateExpId;
  accentClass: string;
  badgeClass: string;
  description: string;
}

export interface PokemonUltimateMinigameSeed {
  num: number; // 1..785
  code: string; // "001".."785"
  groupNumber: number; // 1..25
  title: string;
  viTitle: string;
  emoji: string;
  idea: string;
  context: string;
  gameplay: string[];
  missions: [string, string, string];
  rewardsText: string[];
  primaryCurrency: PokemonUltimateCurrencyId;
  primaryExp: PokemonUltimateExpId;
  baseRarity: PokemonUltimateRarity;
  featuredPokemonIds: number[];
  isAssistantMergedIdea?: boolean;
  isRegionalExpansion?: boolean;
  isSweetColorfulExpansion?: boolean;
}

export interface PokemonUltimateMinigameProfile {
  code: string;
  level: number;
  unlockedDifficulty: PokemonUltimateDifficulty;
  totalPlays: number;
  totalCompletions: number;
  highScore: number;
  bestTimeSec: number;
  totalRewardsCount: number;
  missionProgress: [number, number, number];
  missionTargets: [number, number, number];
  questCycle: number; // increments every time all 3 missions are finished (Rule 08)
  lastPlayedAt?: string;
}

export interface PokemonUltimateHistoryEntry {
  id: string;
  code: string;
  title: string;
  groupNumber: number;
  completedAt: string;
  score: number;
  durationSec: number;
  difficulty: PokemonUltimateDifficulty;
  playMode: PokemonUltimatePlayMode;
  specialFeat: string;
  missionCompleted: string;
  rarityDrop: PokemonUltimateRarity;
  rewardSummary: string;
}

export interface PokemonUltimateCollectionJournal {
  caughtPokemonIds: number[];
  shinyPokemonIds: number[];
  legendaryPokemonIds: number[];
  collectedItems: string[];
  earnedBadges: string[];
  unlockedOutfits: string[];
  tcgCards: string[];
  exploredRegions: string[];
}

export interface PokemonUltimateWorldState {
  currencies: Record<PokemonUltimateCurrencyId, number>;
  experiences: Record<PokemonUltimateExpId, number>;
  profiles: Record<string, PokemonUltimateMinigameProfile>;
  history: PokemonUltimateHistoryEntry[];
  claimedAchievements: string[];
  collection: PokemonUltimateCollectionJournal;
  visitedMapZones: string[];
  activeMapZoneId: string;
  purchasedShopItems: Record<string, number>;
  venueVisits: Record<string, number>;
  restaurantOrdersServed: number;
  parkBondScore: number;
  amusementTicketsEarned: number;
}

export const POKEMON_ULTIMATE_STORAGE_KEY = 'tbgm_pokemon_ultimate_world_v1';

export const POKEMON_ULTIMATE_GENRES: string[] = [
  'Open World RPG',
  'Pokemon Adventure',
  'Life Simulation',
  'Pokémon Collection',
  'Battle Competition',
  'Exploration',
  'Farming',
  'Crafting',
  'Trading',
  'Social Simulation',
];

export const POKEMON_ULTIMATE_CURRENCIES: {
  id: PokemonUltimateCurrencyId;
  name: string;
  viName: string;
  emoji: string;
  colorClass: string;
}[] = [
  { id: 'pokeCoins', name: 'PokéCoins', viName: 'Xu PokéCoins', emoji: '🪙', colorClass: 'text-amber-700 bg-amber-50 border-amber-300' },
  { id: 'battlePoints', name: 'Battle Points', viName: 'Điểm Đấu Trường BP', emoji: '⚔️', colorClass: 'text-rose-700 bg-rose-50 border-rose-300' },
  { id: 'safariCoins', name: 'Safari Coins', viName: 'Xu Khu Bảo Tồn', emoji: '🌿', colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-300' },
  { id: 'contestPoints', name: 'Contest Points', viName: 'Điểm Biểu Diễn CP', emoji: '🎀', colorClass: 'text-pink-700 bg-pink-50 border-pink-300' },
  { id: 'festivalTickets', name: 'Festival Tickets', viName: 'Vé Lễ Hội', emoji: '🎡', colorClass: 'text-purple-700 bg-purple-50 border-purple-300' },
  { id: 'researchPoints', name: 'Research Points', viName: 'Điểm Nghiên Cứu RP', emoji: '🔬', colorClass: 'text-sky-700 bg-sky-50 border-sky-300' },
  { id: 'treasureTokens', name: 'Treasure Tokens', viName: 'Ấn Kho Báu Cổ', emoji: '💎', colorClass: 'text-indigo-700 bg-indigo-50 border-indigo-300' },
];

export const POKEMON_ULTIMATE_EXPERIENCES: {
  id: PokemonUltimateExpId;
  name: string;
  viName: string;
  emoji: string;
  barClass: string;
}[] = [
  { id: 'trainerExp', name: 'Trainer EXP', viName: 'Kinh Nghiệm HLV', emoji: '🧢', barClass: 'from-rose-500 to-pink-500' },
  { id: 'pokemonExp', name: 'Pokémon EXP', viName: 'Kinh Nghiệm Pokémon', emoji: '⚡', barClass: 'from-amber-500 to-yellow-500' },
  { id: 'skillExp', name: 'Skill EXP', viName: 'Kinh Nghiệm Kỹ Năng', emoji: '🎯', barClass: 'from-emerald-500 to-teal-500' },
  { id: 'collectionExp', name: 'Collection EXP', viName: 'Kinh Nghiệm Sưu Tập', emoji: '📚', barClass: 'from-purple-500 to-fuchsia-500' },
  { id: 'researchExp', name: 'Research EXP', viName: 'Kinh Nghiệm Nghiên Cứu', emoji: '🧪', barClass: 'from-sky-500 to-indigo-500' },
];

export const POKEMON_ULTIMATE_RARITIES: {
  id: PokemonUltimateRarity;
  viName: string;
  emoji: string;
  badgeClass: string;
  multiplier: number;
}[] = [
  { id: 'Common', viName: 'Common · Thường', emoji: '⚪', badgeClass: 'bg-slate-100 text-slate-800 border-slate-300', multiplier: 1 },
  { id: 'Uncommon', viName: 'Uncommon · Khá Hiếm', emoji: '🟢', badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300', multiplier: 1.25 },
  { id: 'Rare', viName: 'Rare · Hiếm', emoji: '🔵', badgeClass: 'bg-sky-100 text-sky-900 border-sky-300', multiplier: 1.6 },
  { id: 'Epic', viName: 'Epic · Sử Thi', emoji: '🟣', badgeClass: 'bg-purple-100 text-purple-900 border-purple-300', multiplier: 2.1 },
  { id: 'Legendary', viName: 'Legendary · Huyền Thoại', emoji: '🟡', badgeClass: 'bg-amber-100 text-amber-950 border-amber-400', multiplier: 3.0 },
  { id: 'Mythical', viName: 'Mythical · Thần Thoại', emoji: '🌈', badgeClass: 'bg-gradient-to-r from-pink-200 via-amber-200 to-sky-200 text-rose-950 border-rose-400', multiplier: 4.5 },
];

export const POKEMON_ULTIMATE_RULES: string[] = [
  '01. Tất cả minigame đều hoạt động độc lập trong thế giới Pokémon.',
  '02. Người chơi có thể tham gia bất kỳ minigame nào bất cứ lúc nào.',
  '03. Mỗi minigame có cấp độ, độ khó và bảng thành tích riêng.',
  '04. Hoàn thành nhiệm vụ trong minigame sẽ mở khóa phần thưởng và khu vực mới.',
  '05. Tất cả Pokémon, vật phẩm và huy hiệu thu được đều được lưu trong bộ sưu tập cá nhân.',
  '06. Minigame có thể chơi lại không giới hạn để nâng cao điểm số và thu thập phần thưởng.',
  '07. Mỗi nhóm minigame liên kết trực tiếp với hệ thống Pokédex, Trainer Level và khu vực bản đồ.',
  '08. Khi hoàn thành một minigame, hệ thống tự động tạo nhiệm vụ mới để người chơi tiếp tục khám phá.',
  '09. Một số minigame đặc biệt sẽ mở ra sự kiện hiếm hoặc Pokémon huyền thoại.',
  '10. Toàn bộ tiến trình của 785 minigame ngọt ngào đa sắc màu (750+: 250 Core + 35 Idea Của Bé + 400 Vùng Đất + 100 Ngọt Ngào Đa Sắc Màu) được ghi nhận trong Nhật Ký Huấn Luyện Viên.',
  '11. Mỗi minigame đều hiển thị bảng thông tin: tiến độ hiện tại, lịch sử đã tham gia, số lần hoàn thành, kỷ lục điểm số và danh sách phần thưởng đã nhận.',
  '12. Hệ thống tự động lưu dữ liệu ngay sau khi kết thúc mỗi lượt chơi và đồng bộ Web ↔ App.',
  '13. Người chơi có thể xem lại toàn bộ thành tích và phần thưởng đã đạt được trong từng minigame.',
  '14. Các minigame có thể mở khóa độ khó cao hơn (Easy → Normal → Hard → Expert → Master) khi người chơi đạt đủ cấp độ.',
  '15. Mọi hoạt động đều có thể lựa chọn tham gia theo chế độ Cá Nhân, Đội Nhóm hoặc Sự Kiện Cộng Đồng.',
];

export const POKEMON_ULTIMATE_CATEGORIES: PokemonUltimateCategoryDef[] = [
  {
    id: 'cat-01',
    groupNumber: 1,
    codeLabel: 'NHÓM 01',
    enTitle: 'POKÉMON CAPTURE',
    viTitle: 'HỆ THỐNG SĂN BẮT POKÉMON',
    emoji: '🔴',
    primaryCurrency: 'safariCoins',
    primaryExp: 'collectionExp',
    accentClass: 'from-rose-100/90 to-pink-100/90 border-rose-300',
    badgeClass: 'bg-rose-500 text-white',
    description: 'Khám phá hoang dã, Safari, săn đêm, lặn biển, bầu trời, PokéRadar Shiny & Biến thể vùng miền.',
  },
  {
    id: 'cat-02',
    groupNumber: 2,
    codeLabel: 'NHÓM 02',
    enTitle: 'POKÉMON BATTLE',
    viTitle: 'HỆ THỐNG ĐẤU TRƯỜNG POKÉMON',
    emoji: '⚔️',
    primaryCurrency: 'battlePoints',
    primaryExp: 'pokemonExp',
    accentClass: 'from-red-100/90 to-amber-100/90 border-red-300',
    badgeClass: 'bg-red-600 text-white',
    description: 'Đấu 1v1, 2v2, 3v3, Battle Tower 100 tầng, 8 Gym, Champion, Mega Stone, Terastal & Gigantamax.',
  },
  {
    id: 'cat-03',
    groupNumber: 3,
    codeLabel: 'NHÓM 03',
    enTitle: 'POKÉMON RANCH',
    viTitle: 'HỆ THỐNG TRANG TRẠI & CHĂM SÓC',
    emoji: '🏡',
    primaryCurrency: 'pokeCoins',
    primaryExp: 'trainerExp',
    accentClass: 'from-emerald-100/90 to-lime-100/90 border-emerald-300',
    badgeClass: 'bg-emerald-600 text-white',
    description: 'Cho ăn, thu hoạch Berry, tắm suối, ấp trứng Baby Shiny, Poké-Amie 5 tim hồng & PokéWalker.',
  },
  {
    id: 'cat-04',
    groupNumber: 4,
    codeLabel: 'NHÓM 04',
    enTitle: 'POKÉMON CONTEST',
    viTitle: 'HỆ THỐNG CUỘC THI & BIỂU DIỄN',
    emoji: '🎀',
    primaryCurrency: 'contestPoints',
    primaryExp: 'skillExp',
    accentClass: 'from-pink-100/90 to-fuchsia-100/90 border-pink-300',
    badgeClass: 'bg-pink-600 text-white',
    description: 'Thi Sắc Đẹp, Phong Thái, Đáng Yêu, Trí Tuệ, Sức Bền, Nhạc Kịch, 25 Ruy Băng & Poké Dress-Up.',
  },
  {
    id: 'cat-05',
    groupNumber: 5,
    codeLabel: 'NHÓM 05',
    enTitle: 'POKÉMON RACING',
    viTitle: 'HỆ THỐNG ĐUA & THỂ THAO',
    emoji: '🏁',
    primaryCurrency: 'pokeCoins',
    primaryExp: 'skillExp',
    accentClass: 'from-sky-100/90 to-cyan-100/90 border-sky-300',
    badgeClass: 'bg-sky-600 text-white',
    description: 'Đua chạy bộ, cưỡi Lapras, đua bay, vượt chướng ngại vật, lướt sóng, trượt tuyết & Pokéathlon.',
  },
  {
    id: 'cat-06',
    groupNumber: 6,
    codeLabel: 'NHÓM 06',
    enTitle: 'POKÉMON PUZZLE',
    viTitle: 'HỆ THỐNG CÂU ĐỐ & TRÍ TUỆ',
    emoji: '🧩',
    primaryCurrency: 'researchPoints',
    primaryExp: 'researchExp',
    accentClass: 'from-violet-100/90 to-indigo-100/90 border-violet-300',
    badgeClass: 'bg-violet-600 text-white',
    description: 'Lật thẻ trí nhớ, đố vui Pokédex, khắc chế hệ, chuỗi tiến hóa, đoán bóng đen & 28 chữ cổ Unown.',
  },
  {
    id: 'cat-07',
    groupNumber: 7,
    codeLabel: 'NHÓM 07',
    enTitle: 'POKÉMON FISHING',
    viTitle: 'HỆ THỐNG CÂU CÁ ĐẠI DƯƠNG',
    emoji: '🎣',
    primaryCurrency: 'safariCoins',
    primaryExp: 'collectionExp',
    accentClass: 'from-cyan-100/90 to-blue-100/90 border-cyan-300',
    badgeClass: 'bg-cyan-600 text-white',
    description: 'Câu cá bờ hồ, biển sâu, săn Magikarp Vàng Shiny, giải đấu câu cá & Hồ Thủy Tinh Milotic.',
  },
  {
    id: 'cat-08',
    groupNumber: 8,
    codeLabel: 'NHÓM 08',
    enTitle: 'POKÉMON COOKING',
    viTitle: 'HỆ THỐNG NẤU ĂN & TIỆM BÁNH',
    emoji: '🧁',
    primaryCurrency: 'pokeCoins',
    primaryExp: 'skillExp',
    accentClass: 'from-amber-100/90 to-rose-100/90 border-amber-300',
    badgeClass: 'bg-amber-600 text-white',
    description: 'Nướng bánh Poké Puff, Poffin, Cà Ri cắm trại, Tiệc trà Sylveon & Alcremie 9 vị, Quán Café cổ tích.',
  },
  {
    id: 'cat-09',
    groupNumber: 9,
    codeLabel: 'NHÓM 09',
    enTitle: 'POKÉMON EXPLORATION',
    viTitle: 'HỆ THỐNG THÁM HIỂM THẾ GIỚI',
    emoji: '🧭',
    primaryCurrency: 'treasureTokens',
    primaryExp: 'trainerExp',
    accentClass: 'from-teal-100/90 to-emerald-100/90 border-teal-300',
    badgeClass: 'bg-teal-600 text-white',
    description: 'Thám hiểm rừng sâu, hang động pha lê, đại dương, đền cổ, Grand Underground & Mystery Dungeon.',
  },
  {
    id: 'cat-10',
    groupNumber: 10,
    codeLabel: 'NHÓM 10',
    enTitle: 'POKÉMON TRAINING',
    viTitle: 'HỆ THỐNG HUẤN LUYỆN CHUYÊN SÂU',
    emoji: '🥊',
    primaryCurrency: 'battlePoints',
    primaryExp: 'pokemonExp',
    accentClass: 'from-orange-100/90 to-amber-100/90 border-orange-300',
    badgeClass: 'bg-orange-600 text-white',
    description: 'Rèn luyện Sức mạnh, Tốc độ, Chính xác, Sức bền, Tinh thông chiêu thức & Võ đường Nắp Chai Vàng IVs.',
  },
  {
    id: 'cat-11',
    groupNumber: 11,
    codeLabel: 'NHÓM 11',
    enTitle: 'POKÉMON SOCIAL',
    viTitle: 'HỆ THỐNG ĐỜI SỐNG & TƯƠNG TÁC',
    emoji: '💞',
    primaryCurrency: 'festivalTickets',
    primaryExp: 'trainerExp',
    accentClass: 'from-rose-100/90 to-purple-100/90 border-rose-300',
    badgeClass: 'bg-rose-500 text-white',
    description: 'Tiệc dã ngoại, khu vui chơi, tiệc ngủ pijama, sinh nhật, trao đổi quà & Đài phát thanh PokéGear.',
  },
  {
    id: 'cat-12',
    groupNumber: 12,
    codeLabel: 'NHÓM 12',
    enTitle: 'POKÉMON BUSINESS',
    viTitle: 'HỆ THỐNG KINH DOANH & THƯƠNG MẠI',
    emoji: '🏪',
    primaryCurrency: 'pokeCoins',
    primaryExp: 'trainerExp',
    accentClass: 'from-yellow-100/90 to-amber-100/90 border-yellow-400',
    badgeClass: 'bg-amber-600 text-white',
    description: 'Quản lý Poké Mart, Nhà máy Poké Ball, Chợ Berry, Đấu giá, Khách sạn 5 sao & Game Corner.',
  },
  {
    id: 'cat-13',
    groupNumber: 13,
    codeLabel: 'NHÓM 13',
    enTitle: 'POKÉMON MYSTERY',
    viTitle: 'HỆ THỐNG BÍ ẨN & ĐIỀU TRA',
    emoji: '🔍',
    primaryCurrency: 'researchPoints',
    primaryExp: 'researchExp',
    accentClass: 'from-purple-100/90 to-slate-200/90 border-purple-400',
    badgeClass: 'bg-purple-700 text-white',
    description: 'Điều tra dinh thự ma ám, Thị trấn Lavender, Lâu đài Gengar, tàu ma, mật thư & Hồi sinh Hóa Thạch.',
  },
  {
    id: 'cat-14',
    groupNumber: 14,
    codeLabel: 'NHÓM 14',
    enTitle: 'POKÉMON CRAFTING',
    viTitle: 'HỆ THỐNG CHẾ TẠO & SÁNG TẠO',
    emoji: '🛠️',
    primaryCurrency: 'treasureTokens',
    primaryExp: 'skillExp',
    accentClass: 'from-amber-100/90 to-orange-100/90 border-amber-300',
    badgeClass: 'bg-amber-700 text-white',
    description: 'Rèn bóng Apricorn thủ công, pha chế Potion, may thời trang HLV, đóng nội thất & nhà máy đồ chơi.',
  },
  {
    id: 'cat-15',
    groupNumber: 15,
    codeLabel: 'NHÓM 15',
    enTitle: 'POKÉMON COLLECTION',
    viTitle: 'HỆ THỐNG SƯU TẬP & GACHA',
    emoji: '🃏',
    primaryCurrency: 'treasureTokens',
    primaryExp: 'collectionExp',
    accentClass: 'from-fuchsia-100/90 to-pink-100/90 border-fuchsia-300',
    badgeClass: 'bg-fuchsia-600 text-white',
    description: 'Sưu tập 1.025 Pokédex, Shiny, Bóc túi thẻ bài Pokémon TCG Holo/Rainbow, Máy gắp gấu bông Poké-Plush.',
  },
  {
    id: 'cat-16',
    groupNumber: 16,
    codeLabel: 'NHÓM 16',
    enTitle: 'POKÉMON PHOTO & ART',
    viTitle: 'HỆ THỐNG NHIẾP ẢNH & NGHỆ THUẬT',
    emoji: '📸',
    primaryCurrency: 'contestPoints',
    primaryExp: 'collectionExp',
    accentClass: 'from-pink-100/90 to-sky-100/90 border-pink-300',
    badgeClass: 'bg-pink-600 text-white',
    description: 'Chụp ảnh bình minh, hoàng hôn, đáy biển, ký họa, triển lãm tranh & Studio Sticker Poké-Snap Illumina.',
  },
  {
    id: 'cat-17',
    groupNumber: 17,
    codeLabel: 'NHÓM 17',
    enTitle: 'POKÉMON SURVIVAL',
    viTitle: 'HỆ THỐNG SINH TỒN & CẮM TRẠI',
    emoji: '⛺',
    primaryCurrency: 'safariCoins',
    primaryExp: 'trainerExp',
    accentClass: 'from-emerald-100/90 to-teal-100/90 border-emerald-300',
    badgeClass: 'bg-emerald-700 text-white',
    description: 'Cắm trại rừng sâu, sinh tồn sa mạc, núi tuyết, nướng lửa trại, ngắm sao đêm & Cực Quang Bắc Cực.',
  },
  {
    id: 'cat-18',
    groupNumber: 18,
    codeLabel: 'NHÓM 18',
    enTitle: 'POKÉMON WATER ACTIVITIES',
    viTitle: 'HỆ THỐNG THỂ THAO DƯỚI NƯỚC',
    emoji: '🌊',
    primaryCurrency: 'festivalTickets',
    primaryExp: 'skillExp',
    accentClass: 'from-sky-100/90 to-blue-100/90 border-sky-300',
    badgeClass: 'bg-blue-600 text-white',
    description: 'Thuỷ cầu, đua bơi, du ngoạn rạn san hô, bóng chuyền bãi biển, lâu đài cát & Lướt sóng Mantine Surf.',
  },
  {
    id: 'cat-19',
    groupNumber: 19,
    codeLabel: 'NHÓM 19',
    enTitle: 'POKÉMON PUZZLE ADVENTURE',
    viTitle: 'HỆ THỐNG THỬ THÁCH TƯ DUY NÂNG CAO',
    emoji: '🔮',
    primaryCurrency: 'researchPoints',
    primaryExp: 'researchExp',
    accentClass: 'from-indigo-100/90 to-purple-100/90 border-indigo-300',
    badgeClass: 'bg-indigo-600 text-white',
    description: 'Mê cung cổ đại, ghép ngọc nguyên tố, giai điệu ánh sáng, lăng kính pha lê & Mật ngữ Đền thờ 6 Regi.',
  },
  {
    id: 'cat-20',
    groupNumber: 20,
    codeLabel: 'NHÓM 20',
    enTitle: 'POKÉMON FESTIVAL',
    viTitle: 'HỆ THỐNG LỄ HỘI & SỰ KIỆN',
    emoji: '🎆',
    primaryCurrency: 'festivalTickets',
    primaryExp: 'trainerExp',
    accentClass: 'from-rose-100/90 to-amber-100/90 border-rose-300',
    badgeClass: 'bg-rose-600 text-white',
    description: 'Diễu hành xe hoa, lễ hội pháo hoa, lễ hội hoa, Halloween, Giáng Sinh, hoa đăng & Sao Băng Jirachi.',
  },
  {
    id: 'cat-21',
    groupNumber: 21,
    codeLabel: 'NHÓM 21',
    enTitle: 'POKÉMON FARM & GARDEN',
    viTitle: 'HỆ THỐNG NÔNG NGHIỆP & LÀM VƯỜN',
    emoji: '🌻',
    primaryCurrency: 'safariCoins',
    primaryExp: 'skillExp',
    accentClass: 'from-lime-100/90 to-emerald-100/90 border-lime-400',
    badgeClass: 'bg-lime-600 text-white',
    description: 'Vườn hoa cổ tích, nhà kính pha lê, cắm hoa, Vườn Dâu Berry 12 Ô & Biệt Thự Trophy Garden.',
  },
  {
    id: 'cat-22',
    groupNumber: 22,
    codeLabel: 'NHÓM 22',
    enTitle: 'POKÉMON RESEARCH',
    viTitle: 'HỆ THỐNG NGHIÊN CỨU KHOA HỌC',
    emoji: '🔬',
    primaryCurrency: 'researchPoints',
    primaryExp: 'researchExp',
    accentClass: 'from-cyan-100/90 to-indigo-100/90 border-cyan-300',
    badgeClass: 'bg-cyan-700 text-white',
    description: 'Khảo sát sinh cảnh, tập tính, tiến hóa, phân tích chiêu thức, thời tiết & Sổ Nghiên Cứu Legends Cấp 10.',
  },
  {
    id: 'cat-23',
    groupNumber: 23,
    codeLabel: 'NHÓM 23',
    enTitle: 'POKÉMON TRANSPORT & DELIVERY',
    viTitle: 'HỆ THỐNG VẬN CHUYỂN & GIAO HÀNG',
    emoji: '💌',
    primaryCurrency: 'pokeCoins',
    primaryExp: 'trainerExp',
    accentClass: 'from-sky-100/90 to-rose-100/90 border-sky-300',
    badgeClass: 'bg-sky-600 text-white',
    description: 'Giao bánh kem, chuyển phát nhanh, đường hàng không, tàu Magnet Train & Bưu Điện Pelipper - Dragonite.',
  },
  {
    id: 'cat-24',
    groupNumber: 24,
    codeLabel: 'NHÓM 24',
    enTitle: 'POKÉMON TREASURE & COLLECTION HUNT',
    viTitle: 'HỆ THỐNG KHO BÁU & SĂN VẬT PHẨM',
    emoji: '💎',
    primaryCurrency: 'treasureTokens',
    primaryExp: 'collectionExp',
    accentClass: 'from-amber-100/90 to-yellow-100/90 border-amber-400',
    badgeClass: 'bg-amber-600 text-white',
    description: 'Truy tìm rương vàng, khai thác đá quý, hang động pha lê, xu cổ Gimmighoul & bản đồ kho báu.',
  },
  {
    id: 'cat-25',
    groupNumber: 25,
    codeLabel: 'NHÓM 25',
    enTitle: 'POKÉMON LEGENDARY ADVENTURE',
    viTitle: 'HỆ THỐNG PHIÊU LƯU POKÉMON HUYỀN THOẠI',
    emoji: '👑',
    primaryCurrency: 'treasureTokens',
    primaryExp: 'pokemonExp',
    accentClass: 'from-amber-200/90 via-rose-100/90 to-indigo-200/90 border-amber-400',
    badgeClass: 'bg-gradient-to-r from-amber-600 to-rose-600 text-white',
    description: 'Dấu chân thần thú, Đền thờ linh thiêng, Lời tiên tri cổ đại, Cổng Ultra Wormhole & Ultimate Pokémon Master.',
  },
];

export interface PokemonUltimateAchievementDef {
  id: string;
  code: string;
  title: string;
  viTitle: string;
  description: string;
  emoji: string;
  rarity: PokemonUltimateRarity;
  rewardCurrency: PokemonUltimateCurrencyId;
  rewardAmount: number;
  rewardExp: number;
}

export const POKEMON_ULTIMATE_ACHIEVEMENTS: PokemonUltimateAchievementDef[] = [
  {
    id: 'ach-first-capture',
    code: 'FIRST CAPTURE',
    title: 'FIRST CAPTURE',
    viTitle: 'Thu Phục Đầu Tiên',
    description: 'Bắt Pokémon đầu tiên hoặc hoàn thành minigame săn bắt đầu tiên trong hệ thống.',
    emoji: '🔴',
    rarity: 'Common',
    rewardCurrency: 'pokeCoins',
    rewardAmount: 1500,
    rewardExp: 500,
  },
  {
    id: 'ach-master-collector',
    code: 'MASTER COLLECTOR',
    title: 'MASTER COLLECTOR',
    viTitle: 'Bậc Thầy Sưu Tập Pokédex',
    description: 'Sở hữu từ 25 loài Pokémon trở lên hoặc hoàn thành 10 minigame Sưu Tập & Gacha.',
    emoji: '📖',
    rarity: 'Rare',
    rewardCurrency: 'treasureTokens',
    rewardAmount: 2500,
    rewardExp: 1200,
  },
  {
    id: 'ach-battle-champion',
    code: 'BATTLE CHAMPION',
    title: 'BATTLE CHAMPION',
    viTitle: 'Nhà Vô Địch Đấu Trường',
    description: 'Chiến thắng giải đấu Champion hoặc hoàn thành 5 minigame thuộc Nhóm 02: Pokémon Battle.',
    emoji: '🏆',
    rarity: 'Epic',
    rewardCurrency: 'battlePoints',
    rewardAmount: 3000,
    rewardExp: 1500,
  },
  {
    id: 'ach-safari-explorer',
    code: 'SAFARI EXPLORER',
    title: 'SAFARI EXPLORER',
    viTitle: 'Nhà Thám Hiểm Safari',
    description: 'Khám phá khu bảo tồn Safari và hoàn thành 5 minigame thuộc Nhóm 01 & Nhóm 09.',
    emoji: '🌿',
    rarity: 'Rare',
    rewardCurrency: 'safariCoins',
    rewardAmount: 2400,
    rewardExp: 1100,
  },
  {
    id: 'ach-grand-chef',
    code: 'GRAND CHEF',
    title: 'GRAND CHEF',
    viTitle: 'Đại Đầu Bếp Tiệm Bánh Pokémon',
    description: 'Hoàn thành các công thức nấu ăn Poké Puff, Poffin, Cà Ri trong Nhóm 08: Pokémon Cooking.',
    emoji: '🧁',
    rarity: 'Epic',
    rewardCurrency: 'contestPoints',
    rewardAmount: 2800,
    rewardExp: 1400,
  },
  {
    id: 'ach-master-trainer',
    code: 'MASTER TRAINER',
    title: 'MASTER TRAINER',
    viTitle: 'Đại Sư Huấn Luyện Viên',
    description: 'Đạt tổng cấp độ Huấn Luyện cao hoặc hoàn thành 15 lượt huấn luyện & chăm sóc.',
    emoji: '🥊',
    rarity: 'Legendary',
    rewardCurrency: 'battlePoints',
    rewardAmount: 4500,
    rewardExp: 2200,
  },
  {
    id: 'ach-legendary-explorer',
    code: 'LEGENDARY EXPLORER',
    title: 'LEGENDARY EXPLORER',
    viTitle: 'Thợ Săn Huyền Thoại Vũ Trụ',
    description: 'Ghi nhận ít nhất 5 Pokémon Huyền Thoại hoặc chinh phục Nhóm 25: Legendary Adventure.',
    emoji: '🌌',
    rarity: 'Legendary',
    rewardCurrency: 'treasureTokens',
    rewardAmount: 6000,
    rewardExp: 3000,
  },
  {
    id: 'ach-ultimate-master',
    code: 'ULTIMATE POKÉMON MASTER',
    title: 'ULTIMATE POKÉMON MASTER',
    viTitle: 'Tối Thượng Danh Hiệu Pokémon Master',
    description: 'Trải nghiệm các nhóm minigame trong hệ thống Open World và đạt mốc 30 lượt hoàn thành.',
    emoji: '👑',
    rarity: 'Mythical',
    rewardCurrency: 'pokeCoins',
    rewardAmount: 15000,
    rewardExp: 8888,
  },
];

export interface PokemonUltimateLeaderboardDef {
  id: string;
  title: string;
  viTitle: string;
  emoji: string;
  metricLabel: string;
  rivals: { name: string; title: string; avatarPokemonId: number; baseScore: number }[];
}

export const POKEMON_ULTIMATE_LEADERBOARDS: PokemonUltimateLeaderboardDef[] = [
  {
    id: 'global',
    title: 'Global Leaderboard',
    viTitle: 'Bảng Xếp Hạng Toàn Cầu',
    emoji: '🌍',
    metricLabel: 'Điểm Thế Giới Mở',
    rivals: [
      { name: 'Champion Cynthia', title: 'Nữ Hoàng Thần Thoại Sinnoh', avatarPokemonId: 445, baseScore: 48500 },
      { name: 'Legend Red', title: 'Đỉnh Núi Bạc Mt. Silver', avatarPokemonId: 6, baseScore: 46200 },
      { name: 'Champion Leon', title: 'Nhà Vô Địch Bất Bại Galar', avatarPokemonId: 6, baseScore: 41800 },
      { name: 'Champion Steven', title: 'Bậc Thầy Đá Quý Hoenn', avatarPokemonId: 376, baseScore: 37400 },
      { name: 'Princess Serena', title: 'Nữ Hoàng Biểu Diễn Kalos', avatarPokemonId: 700, baseScore: 33900 },
    ],
  },
  {
    id: 'weekly',
    title: 'Weekly Leaderboard',
    viTitle: 'Bảng Xếp Hạng Tuần',
    emoji: '📅',
    metricLabel: 'Điểm Tuần Này',
    rivals: [
      { name: 'Nemona', title: 'Hội Trưởng Đấu Trường Paldea', avatarPokemonId: 923, baseScore: 14200 },
      { name: 'Dawn (Hikari)', title: 'Ngôi Sao Contest Sinnoh', avatarPokemonId: 393, baseScore: 12600 },
      { name: 'Lillie', title: 'Thiên Thần Ánh Sao Alola', avatarPokemonId: 38, baseScore: 10900 },
      { name: 'May (Haruka)', title: 'Nhà Thám Hiểm Hoenn', avatarPokemonId: 257, baseScore: 9400 },
    ],
  },
  {
    id: 'daily',
    title: 'Daily Leaderboard',
    viTitle: 'Bảng Xếp Hạng Ngày',
    emoji: '☀️',
    metricLabel: 'Điểm Hôm Nay',
    rivals: [
      { name: 'Marnie', title: 'Idol Thị Trấn Spikemuth', avatarPokemonId: 877, baseScore: 4200 },
      { name: 'Rosa', title: 'Ngôi Sao Pokéstar Unova', avatarPokemonId: 497, baseScore: 3650 },
      { name: 'Misty', title: 'Nàng Tiên Cá Cerulean', avatarPokemonId: 121, baseScore: 2900 },
      { name: 'Elesa', title: 'Siêu Mẫu Sàn Diễn Nimbasa', avatarPokemonId: 587, baseScore: 2350 },
    ],
  },
  {
    id: 'friend',
    title: 'Friend Leaderboard',
    viTitle: 'Bảng Xếp Hạng Bạn Bè Tiệm Bánh',
    emoji: '💞',
    metricLabel: 'Điểm Thân Thiết',
    rivals: [
      { name: 'Bé Sylveon Dâu Tây', title: 'Quản Lý Tiệc Trà Chiều', avatarPokemonId: 700, baseScore: 9800 },
      { name: 'Bé Alcremie Kem Tươi', title: 'Bếp Trưởng Lò Nướng Poffin', avatarPokemonId: 869, baseScore: 8400 },
      { name: 'Bé Jirachi Ánh Sao', title: 'Sứ Giả Ước Nguyện', avatarPokemonId: 385, baseScore: 7600 },
      { name: 'Bé Mew Kẹo Bông', title: 'Linh Thú Cổ Tích', avatarPokemonId: 151, baseScore: 6500 },
    ],
  },
  {
    id: 'battle',
    title: 'Battle Ranking',
    viTitle: 'Xếp Hạng Đấu Trường Battle',
    emoji: '⚔️',
    metricLabel: 'Battle Points (BP)',
    rivals: [
      { name: 'Cynthia', title: 'Bậc Thầy Garchomp Mega', avatarPokemonId: 445, baseScore: 18500 },
      { name: 'Blue Oak', title: 'Thủ Lĩnh Viridian Gym', avatarPokemonId: 9, baseScore: 15900 },
      { name: 'Lance', title: 'Tứ Đại Thiên Vương Hệ Rồng', avatarPokemonId: 149, baseScore: 14200 },
      { name: 'Iris', title: 'Nữ Hoàng Rồng Unova', avatarPokemonId: 612, baseScore: 12100 },
    ],
  },
  {
    id: 'collection',
    title: 'Collection Ranking',
    viTitle: 'Xếp Hạng Sưu Tập & Pokédex',
    emoji: '📚',
    metricLabel: 'Điểm Sưu Tập',
    rivals: [
      { name: 'Professor Oak', title: 'Cha Đẻ Bách Khoa Pokédex', avatarPokemonId: 133, baseScore: 22400 },
      { name: 'Goh', title: 'Thợ Săn Mọi Loài Pokémon', avatarPokemonId: 815, baseScore: 18900 },
      { name: 'Crystal', title: 'Chuyên Gia Thu Phục Johto', avatarPokemonId: 245, baseScore: 16200 },
      { name: 'Volo', title: 'Thương Nhân Cổ Vật Hisui', avatarPokemonId: 175, baseScore: 13800 },
    ],
  },
  {
    id: 'contest',
    title: 'Contest Ranking',
    viTitle: 'Xếp Hạng Biểu Diễn & Ruy Băng',
    emoji: '🎀',
    metricLabel: 'Contest Points (CP)',
    rivals: [
      { name: 'Wallace', title: 'Đại Sư Sắc Đẹp Sootopolis', avatarPokemonId: 350, baseScore: 17800 },
      { name: 'Lisia', title: 'Thần Tượng Contest Hoenn', avatarPokemonId: 334, baseScore: 16400 },
      { name: 'Fantina', title: 'Nữ Hoàng Khiêu Vũ Hearthome', avatarPokemonId: 429, baseScore: 14100 },
      { name: 'Serena', title: 'Công Chúa Kalos Showcase', avatarPokemonId: 655, baseScore: 12900 },
    ],
  },
  {
    id: 'exploration',
    title: 'Exploration Ranking',
    viTitle: 'Xếp Hạng Thám Hiểm Thế Giới',
    emoji: '🧭',
    metricLabel: 'Điểm Thám Hiểm',
    rivals: [
      { name: 'Brandon', title: 'Vua Kim Tự Tháp Battle Pyramid', avatarPokemonId: 379, baseScore: 16900 },
      { name: 'Roark', title: 'Kỹ Sư Hầm Ngầm Grand Underground', avatarPokemonId: 409, baseScore: 14300 },
      { name: 'Akari', title: 'Đội Khảo Sát Ngân Hà Hisui', avatarPokemonId: 503, baseScore: 12700 },
      { name: 'Arven', title: 'Thợ Săn Thảo Dược Bí Truyền', avatarPokemonId: 943, baseScore: 11200 },
    ],
  },
  {
    id: 'racing',
    title: 'Racing Ranking',
    viTitle: 'Xếp Hạng Đua & Thể Thao',
    emoji: '🏁',
    metricLabel: 'Điểm Tốc Độ',
    rivals: [
      { name: 'Skyla', title: 'Phi Công Bầu Trời Mistralton', avatarPokemonId: 581, baseScore: 15200 },
      { name: 'Marlon', title: 'Kình Ngư Đại Dương Humilau', avatarPokemonId: 593, baseScore: 13500 },
      { name: 'Korrina', title: 'Nữ Hoàng Patin Shalour', avatarPokemonId: 448, baseScore: 11800 },
      { name: 'Winona', title: 'Cánh Chim Ngàn Mây Fortree', avatarPokemonId: 277, baseScore: 10400 },
    ],
  },
  {
    id: 'master',
    title: 'Master Ranking',
    viTitle: 'Bảng Vinh Danh Ultimate Master',
    emoji: '👑',
    metricLabel: 'Tổng Điểm Master',
    rivals: [
      { name: 'Arceus Chosen', title: 'Huyền Thoại Khởi Nguyên', avatarPokemonId: 493, baseScore: 68000 },
      { name: 'Grand Master Red', title: 'Huyền Thoại Kanto & Johto', avatarPokemonId: 25, baseScore: 59500 },
      { name: 'Empress Cynthia', title: 'Nữ Hoàng Bất Khả Chiến Bại', avatarPokemonId: 445, baseScore: 54200 },
      { name: 'King N Harmonia', title: 'Người Lắng Nghe Tiếng Nói Pokémon', avatarPokemonId: 643, baseScore: 49800 },
    ],
  },
];
