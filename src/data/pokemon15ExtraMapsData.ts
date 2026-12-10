import type { EntertainmentLocation } from './entertainmentData';
import type { PokemonUltimateCurrencyId } from './pokemonUltimateTypesAndCategories';

export const POKEMON_15_MAPS_STORAGE_KEY = 'tbgm_pokemon_15_maps_v1';

export interface PokemonMapSpot {
  id: string;
  code: string;
  name: string;
  emoji: string;
  x: number; // 0..100
  y: number; // 0..100
  kind: 'Trạm Nghỉ' | 'Khám Phá' | 'Kho Báu' | 'Thánh Địa' | 'Điểm Ngắm Cảnh';
  companionPokemonId: number;
  description: string;
  activityLabel: string;
  flavorSuccess: string;
  rewardCoins: number;
  rewardExp: number;
  pokeCurrency: PokemonUltimateCurrencyId;
  pokeAmount: number;
}

export interface PokemonMapRelic {
  id: string;
  name: string;
  emoji: string;
  unlockSpots: number;
  description: string;
}

export interface PokemonStandaloneMapDef {
  id: string;
  mapNumber: number;
  name: string;
  shortTitle: string;
  district: 'Pokemon World';
  emoji: string;
  regionBadge: string;
  weather: string;
  recommendedLevel: number;
  accentColor: string;
  mapGradient: string;
  isDarkTheme?: boolean;
  tagline: string;
  description: string;
  featuredPokemonIds: number[];
  spots: PokemonMapSpot[];
  relics: [PokemonMapRelic, PokemonMapRelic, PokemonMapRelic];
  completionBadge: string;
}

export interface PokemonStandaloneMapSaveEntry {
  visitedSpotIds: string[];
  activeSpotId: string;
  completedActionCount: number;
  claimedRelicIds: string[];
  friendedPokemonIds: number[];
  shinyFoundCount: number;
}

export interface Pokemon15MapsProgressState {
  maps: Record<string, PokemonStandaloneMapSaveEntry>;
  totalExplorations: number;
  updatedAt: number;
}

export const DEFAULT_POKEMON_15_MAPS_STATE: Pokemon15MapsProgressState = {
  maps: {},
  totalExplorations: 0,
  updatedAt: 0,
};

export function createEmptyMapSaveEntry(map: PokemonStandaloneMapDef): PokemonStandaloneMapSaveEntry {
  return {
    visitedSpotIds: [map.spots[0].id],
    activeSpotId: map.spots[0].id,
    completedActionCount: 0,
    claimedRelicIds: [],
    friendedPokemonIds: [],
    shinyFoundCount: 0,
  };
}

export function loadPokemon15MapsState(): Pokemon15MapsProgressState {
  if (typeof window === 'undefined') return DEFAULT_POKEMON_15_MAPS_STATE;
  try {
    const raw = window.localStorage.getItem(POKEMON_15_MAPS_STORAGE_KEY);
    if (!raw) return DEFAULT_POKEMON_15_MAPS_STATE;
    const parsed = JSON.parse(raw) as Partial<Pokemon15MapsProgressState>;
    return {
      maps: parsed && typeof parsed.maps === 'object' && parsed.maps ? parsed.maps : {},
      totalExplorations: Number(parsed?.totalExplorations) || 0,
      updatedAt: Number(parsed?.updatedAt) || 0,
    };
  } catch {
    return DEFAULT_POKEMON_15_MAPS_STATE;
  }
}

interface RawMapBlueprint {
  id: string;
  mapNumber: number;
  name: string;
  shortTitle: string;
  emoji: string;
  regionBadge: string;
  weather: string;
  recommendedLevel: number;
  accentColor: string;
  mapGradient: string;
  isDarkTheme?: boolean;
  tagline: string;
  description: string;
  featuredPokemonIds: number[];
  completionBadge: string;
  spotSpecs: Array<{
    name: string;
    emoji: string;
    x: number;
    y: number;
    kind: PokemonMapSpot['kind'];
    pokeId: number;
    desc: string;
    act: string;
    flavor: string;
    currency: PokemonUltimateCurrencyId;
  }>;
  relics: [
    { name: string; emoji: string; description: string },
    { name: string; emoji: string; description: string },
    { name: string; emoji: string; description: string },
  ];
}

const RAW_MAP_BLUEPRINTS: RawMapBlueprint[] = [
  {
    id: 'pokemon-map-01',
    mapNumber: 1,
    name: 'Map 01 · Thung Lũng Cầu Vồng Kanto',
    shortTitle: 'Thung Lũng Cầu Vồng Kanto',
    emoji: '🌈',
    regionBadge: 'Kanto · Khởi Nguồn Cổ Điển',
    weather: '☀️ Nắng ấm cầu vồng 7 sắc',
    recommendedLevel: 1,
    accentColor: '#ffe4e6',
    mapGradient: 'from-rose-100 via-amber-50 to-sky-100',
    tagline: 'Hành trình 8 tọa độ qua Thị Trấn Pallet, Rừng Viridian, Cầu Cerulean & Cao Nguyên Indigo',
    description:
      'Bản đồ tách riêng tái hiện trọn vẹn hành trình Kanto ngọt ngào rực rỡ sắc màu cùng Pikachu, Bulbasaur, Charmander và Squirtle.',
    featuredPokemonIds: [1, 4, 7, 25, 39, 133, 143, 151],
    completionBadge: 'Huy Hiệu Nhà Thám Hiểm Kanto Cầu Vồng',
    spotSpecs: [
      { name: 'Thị Trấn Pallet Hoa Nắng', emoji: '🏡', x: 14, y: 78, kind: 'Trạm Nghỉ', pokeId: 25, desc: 'Điểm xuất phát yên bình bên phòng thí nghiệm GS. Oak.', act: 'Nhận la bàn khởi hành', flavor: 'Pikachu vẫy đuôi chào mừng bạn bước vào Thung Lũng Kanto!', currency: 'pokeCoins' },
      { name: 'Rừng Viridian Lá Ngọc', emoji: '🌲', x: 24, y: 54, kind: 'Khám Phá', pokeId: 1, desc: 'Rừng thông rợp bóng nơi Bulbasaur tắm nắng ban mai.', act: 'Tìm quả mọng Viridian', flavor: 'Bạn hái được giỏ Oran Berry căng mọng dưới tán cây!', currency: 'safariCoins' },
      { name: 'Thành Phố Pewter Đá Phấn', emoji: '🪨', x: 20, y: 26, kind: 'Điểm Ngắm Cảnh', pokeId: 74, desc: 'Quảng trường đá cổ kính với bảo tàng hóa thạch.', act: 'Đánh bóng hóa thạch cổ', flavor: 'Hóa thạch lóe sáng ánh hổ phách rực rỡ!', currency: 'treasureTokens' },
      { name: 'Mũi Cerulean Sóng Bạc', emoji: '🌊', x: 48, y: 20, kind: 'Điểm Ngắm Cảnh', pokeId: 7, desc: 'Cầu vồng bắc qua vịnh nước trong xanh bên ngọn hải đăng.', act: 'Ngắm sóng cùng Squirtle', flavor: 'Cầu vồng đôi xuất hiện ngay trên mặt biển Cerulean!', currency: 'festivalTickets' },
      { name: 'Sân Ga Saffron Ánh Vàng', emoji: '🚄', x: 56, y: 48, kind: 'Khám Phá', pokeId: 133, desc: 'Trạm tàu siêu tốc kết nối bốn phương.', act: 'Check-in vé tàu vàng', flavor: 'Eevee nhảy tung tăng bên sân ga lấp lánh!', currency: 'pokeCoins' },
      { name: 'Đồi Lavender Hoa Oải Hương', emoji: '🪻', x: 80, y: 42, kind: 'Thánh Địa', pokeId: 39, desc: 'Thảm hoa tím dịu êm cùng khúc hát ru của Jigglypuff.', act: 'Nghe khúc nhạc hoa tím', flavor: 'Giai điệu êm đềm giúp toàn đội tràn đầy năng lượng!', currency: 'contestPoints' },
      { name: 'Đảo Nóng Cinnabar', emoji: '🌋', x: 42, y: 82, kind: 'Kho Báu', pokeId: 4, desc: 'Suối khoáng ấm áp nơi Charmander nhóm lửa trại.', act: 'Mở rương dung nham ấm', flavor: 'Ngọn lửa nhỏ tỏa hương kẹo caramen ngọt ấm!', currency: 'battlePoints' },
      { name: 'Cao Nguyên Indigo Vô Địch', emoji: '👑', x: 84, y: 18, kind: 'Thánh Địa', pokeId: 151, desc: 'Đỉnh cao danh vọng của Kanto giữa biển mây cầu vồng.', act: 'Khắc tên lên bảng vàng', flavor: 'Mew thoáng hiện giữa quầng sáng cầu vồng Kanto!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'La Bàn Pallet', emoji: '🧭', description: 'Mở khóa khi đặt chân tới 3 tọa độ tại Kanto.' },
      { name: 'Huy Chương Cầu Vồng', emoji: '🏅', description: 'Mở khóa khi khám phá 6 tọa độ tại Kanto.' },
      { name: 'Vương Miện Indigo', emoji: '👑', description: 'Mở khóa khi chinh phục trọn vẹn 8 tọa độ Kanto.' },
    ],
  },
  {
    id: 'pokemon-map-02',
    mapNumber: 2,
    name: 'Map 02 · Quần Đảo Pha Lê Johto',
    shortTitle: 'Quần Đảo Pha Lê Johto',
    emoji: '🔮',
    regionBadge: 'Johto · Tháp Chuông Cổ Kính',
    weather: '🌸 Gió mùa hoa anh đào',
    recommendedLevel: 5,
    accentColor: '#f3e8ff',
    mapGradient: 'from-purple-100 via-pink-50 to-amber-50',
    tagline: 'Chu du 8 địa danh New Bark, Tháp Chuông Ecruteak, Đảo Xoáy Nước & Đỉnh Núi Bạc',
    description:
      'Bản đồ tách riêng vùng Johto thơ mộng với rừng Ilex cổ thụ, tháp chuông vàng lá thu và đỉnh Mt. Silver phủ tuyết bạc.',
    featuredPokemonIds: [152, 155, 158, 175, 196, 197, 249, 250],
    completionBadge: 'Huy Hiệu Lông Vũ Cầu Vồng Johto',
    spotSpecs: [
      { name: 'Làng New Bark Gió Mới', emoji: '🍃', x: 84, y: 76, kind: 'Trạm Nghỉ', pokeId: 152, desc: 'Cánh đồng cối xay gió thơm mùi lá non.', act: 'Hứng làn gió mới', flavor: 'Chikorita tung lá thơm dịu mát cả góc trời!', currency: 'pokeCoins' },
      { name: 'Tháp Sprout Violet', emoji: '🏯', x: 64, y: 54, kind: 'Khám Phá', pokeId: 175, desc: 'Ngôi tháp gỗ uyển chuyển giữa hồ sen.', act: 'Rung chuông gỗ cầu may', flavor: 'Togepi nở nụ cười rạng rỡ mang lại may mắn!', currency: 'festivalTickets' },
      { name: 'Rừng Ilex Đom Đóm', emoji: '✨', x: 46, y: 76, kind: 'Thánh Địa', pokeId: 251, desc: 'Miếu thờ rừng xanh nơi Celebi bảo hộ thời gian.', act: 'Thăm miếu rừng cổ', flavor: 'Ánh sáng xanh ngọc tỏa ra từ miếu Ilex!', currency: 'safariCoins' },
      { name: 'Thành Phố Goldenrod Pha Lê', emoji: '💎', x: 34, y: 58, kind: 'Kho Báu', pokeId: 196, desc: 'Trung tâm tàu điện ngầm và tháp radio rực sáng.', act: 'Quay số may mắn tháp Radio', flavor: 'Bạn trúng thưởng thẻ quà tặng Goldenrod!', currency: 'pokeCoins' },
      { name: 'Hồ Giận Dữ Sắc Đỏ', emoji: '🌊', x: 68, y: 22, kind: 'Khám Phá', pokeId: 158, desc: 'Mặt hồ phẳng lặng phản chiếu ánh cực quang.', act: 'Quan sát đàn Gyarados', flavor: 'Totodile nhảy cẫng bên mặt hồ lấp lánh!', currency: 'battlePoints' },
      { name: 'Tháp Chuông Ecruteak', emoji: '🔔', x: 48, y: 30, kind: 'Thánh Địa', pokeId: 250, desc: 'Ngọn tháp 9 tầng nơi Ho-Oh đáp cánh.', act: 'Nhặt lông vũ ngũ sắc', flavor: 'Lông vũ cầu vồng lấp lánh sưởi ấm bàn tay!', currency: 'researchPoints' },
      { name: 'Quần Đảo Xoáy Nước Bạc', emoji: '🌀', x: 18, y: 66, kind: 'Kho Báu', pokeId: 249, desc: 'Bốn hòn đảo ngọc xanh bảo vệ biển sâu.', act: 'Nghe tiếng sáo Lugia', flavor: 'Âm thanh biển khơi vang vọng thật thanh bình!', currency: 'treasureTokens' },
      { name: 'Đỉnh Mt. Silver Bạch Kim', emoji: '🏔️', x: 18, y: 22, kind: 'Điểm Ngắm Cảnh', pokeId: 155, desc: 'Đỉnh núi linh thiêng của các nhà vô địch huyền thoại.', act: 'Thắp đuốc bạc đỉnh núi', flavor: 'Ánh sao băng Johto lướt qua ngay trên đỉnh núi!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Chuông Đồng Violet', emoji: '🔔', description: 'Mở khóa khi khám phá 3 điểm tại Quần Đảo Johto.' },
      { name: 'Lông Bạc Đại Dương', emoji: '🪽', description: 'Mở khóa khi khám phá 6 điểm tại Quần Đảo Johto.' },
      { name: 'Lông Cầu Vồng Ho-Oh', emoji: '🪶', description: 'Mở khóa khi hoàn tất 8 điểm Quần Đảo Johto.' },
    ],
  },
  {
    id: 'pokemon-map-03',
    mapNumber: 3,
    name: 'Map 03 · Vịnh San Hô Rực Rỡ Hoenn',
    shortTitle: 'Vịnh San Hô Rực Rỡ Hoenn',
    emoji: '🐚',
    regionBadge: 'Hoenn · Biển Xanh & Bầu Trời',
    weather: '🌤️ Biển xanh nắng vàng dịu',
    recommendedLevel: 8,
    accentColor: '#cffafe',
    mapGradient: 'from-cyan-100 via-sky-50 to-teal-100',
    tagline: 'Lướt sóng qua Slateport, Thành Phố Núi Lửa Sootopolis, Thác Sao Băng & Sky Pillar',
    description:
      'Thế giới biển đảo ngọc lam Hoenn với rạn san hô phát sáng, thành phố trong miệng núi lửa biển và cột trời Rayquaza.',
    featuredPokemonIds: [252, 255, 258, 282, 350, 382, 383, 384],
    completionBadge: 'Huy Hiệu Hải Lưu Ngọc Bích Hoenn',
    spotSpecs: [
      { name: 'Bãi Biển Petalburg Vỏ Sò', emoji: '🐚', x: 16, y: 74, kind: 'Trạm Nghỉ', pokeId: 258, desc: 'Bờ cát trắng mịn đầy vỏ sò ngũ sắc.', act: 'Thu thập vỏ sò sao biển', flavor: 'Mudkip tìm thấy viên ngọc trai hồng nhỏ xíu!', currency: 'pokeCoins' },
      { name: 'Cảng Chợ Nổi Slateport', emoji: '⛵', x: 34, y: 80, kind: 'Kho Báu', pokeId: 255, desc: 'Khu chợ ven biển thơm nức mùi kem Soda Hoenn.', act: 'Thưởng thức Soda Pop mát lạnh', flavor: 'Torchic reo vui bên quầy kem biển xanh!', currency: 'festivalTickets' },
      { name: 'Rừng Hoa Verdanturf', emoji: '🌼', x: 24, y: 46, kind: 'Điểm Ngắm Cảnh', pokeId: 282, desc: 'Thung lũng gió mát với vườn hoa trắng tinh khôi.', act: 'Chăm sóc vườn hoa Gardevoir', flavor: 'Hương hoa dại lan tỏa ngọt ngào khắp thung lũng!', currency: 'contestPoints' },
      { name: 'Thác Sao Băng Meteor', emoji: '☄️', x: 18, y: 20, kind: 'Khám Phá', pokeId: 374, desc: 'Hang động thác nước lấp lánh mảnh thiên thạch.', act: 'Nhặt mảnh sao băng ánh tím', flavor: 'Mảnh thiên thạch phát nhịp sáng lấp lánh!', currency: 'treasureTokens' },
      { name: 'Làng Nhà Cây Fortree', emoji: '🌳', x: 48, y: 24, kind: 'Khám Phá', pokeId: 252, desc: 'Ngôi làng treo trên ngọn cây cổ thụ khổng lồ.', act: 'Băng qua cầu dây trên cao', flavor: 'Treecko vẫy chào từ tán lá cao vút!', currency: 'safariCoins' },
      { name: 'Vịnh Trắng Sootopolis', emoji: '🏛️', x: 72, y: 50, kind: 'Thánh Địa', pokeId: 350, desc: 'Thành phố cẩm thạch trắng giữa lòng biển ngọc.', act: 'Ngắm Milotic dưới ánh nắng', flavor: 'Cầu vồng nước rực sáng giữa vịnh Sootopolis!', currency: 'researchPoints' },
      { name: 'Rạn San Hô Sâu Pacifidlog', emoji: '🪸', x: 60, y: 82, kind: 'Kho Báu', pokeId: 382, desc: 'Đô thị nổi bằng gỗ giữa những rạn san hô rực rỡ.', act: 'Lặn ngắm san hô cầu vồng', flavor: 'Rạn san hô phát quang tuyệt đẹp dưới làn nước trong!', currency: 'treasureTokens' },
      { name: 'Cột Trời Sky Pillar', emoji: '🐉', x: 84, y: 22, kind: 'Thánh Địa', pokeId: 384, desc: 'Tòa tháp cổ chạm tới tầng mây xanh biếc.', act: 'Chào đón Rayquaza trên đỉnh tháp', flavor: 'Ngọn gió tầng mây mang lại cảm giác tự do vô tận!', currency: 'battlePoints' },
    ],
    relics: [
      { name: 'Ngọc Trai Slateport', emoji: '🫧', description: 'Mở khóa khi mở 3 tọa độ tại Vịnh San Hô Hoenn.' },
      { name: 'Viên Đá Sao Băng', emoji: '☄️', description: 'Mở khóa khi mở 6 tọa độ tại Vịnh San Hô Hoenn.' },
      { name: 'Ngọc Lục Bảo Sky Pillar', emoji: '💚', description: 'Mở khóa khi mở đủ 8 tọa độ tại Vịnh San Hô Hoenn.' },
    ],
  },
  {
    id: 'pokemon-map-04',
    mapNumber: 4,
    name: 'Map 04 · Đỉnh Tuyết & Hồ Thiêng Sinnoh',
    shortTitle: 'Đỉnh Tuyết & Hồ Thiêng Sinnoh',
    emoji: '❄️',
    regionBadge: 'Sinnoh · Ba Hồ Thiêng & Spear Pillar',
    weather: '❄️ Tuyết rơi lấp lánh cực quang',
    recommendedLevel: 12,
    accentColor: '#e0f2fe',
    mapGradient: 'from-sky-100 via-indigo-50 to-cyan-100',
    tagline: 'Chinh phục 3 Hồ Thiêng, Vườn Hoa Floaroma, Thành Phố Tuyết Snowpoint & Đỉnh Coronet',
    description:
      'Bản đồ tuyết pha lê Sinnoh nối liền ba hồ thiêng huyền thoại, thảm hoa Floaroma và cột đá Spear Pillar trên đỉnh Coronet.',
    featuredPokemonIds: [387, 390, 393, 448, 471, 480, 483, 484],
    completionBadge: 'Huy Hiệu Sao Băng Mt. Coronet',
    spotSpecs: [
      { name: 'Hồ Chân Lý Verity', emoji: '💧', x: 14, y: 74, kind: 'Thánh Địa', pokeId: 393, desc: 'Mặt hồ phẳng lặng phản chiếu ánh hồng bình minh.', act: 'Soi bóng mặt hồ thiêng', flavor: 'Piplup tạo vòng nước lung linh trên mặt hồ!', currency: 'pokeCoins' },
      { name: 'Vườn Hoa Ngọt Floaroma', emoji: '🌷', x: 24, y: 46, kind: 'Điểm Ngắm Cảnh', pokeId: 492, desc: 'Thung lũng hoa muôn sắc thơm lừng mật ngọt.', act: 'Hái mật hoa Gracidea', flavor: 'Shaymin nở nụ cười giữa biển hoa rực rỡ!', currency: 'contestPoints' },
      { name: 'Thư Viện Cổ Canalave', emoji: '📚', x: 16, y: 24, kind: 'Khám Phá', pokeId: 448, desc: 'Kho sách cổ lưu giữ truyền thuyết về thời gian.', act: 'Đọc truyền thuyết Sinnoh', flavor: 'Lucario đồng hành giúp bạn giải mã cổ thư!', currency: 'battlePoints' },
      { name: 'Hồ Tinh Thần Valor', emoji: '✨', x: 82, y: 72, kind: 'Thánh Địa', pokeId: 387, desc: 'Hòn đảo nhỏ giữa hồ nước trong vắt.', act: 'Tĩnh tâm nhận phúc lành', flavor: 'Turtwig mọc thêm bông hoa nhỏ trên tán lá!', currency: 'safariCoins' },
      { name: 'Thung Lũng Cối Xay Gió', emoji: '🌬️', x: 40, y: 58, kind: 'Khám Phá', pokeId: 390, desc: 'Cánh đồng cối xay gió quay đều đón nắng.', act: 'Thu thập năng lượng gió', flavor: 'Chimchar nhảy múa quanh vòng quay rực nắng!', currency: 'festivalTickets' },
      { name: 'Thành Phố Tuyết Snowpoint', emoji: '⛄', x: 52, y: 16, kind: 'Trạm Nghỉ', pokeId: 471, desc: 'Ngôi làng băng tuyết ấm áp bên ánh đèn lồng.', act: 'Uống cacao nóng cùng Glaceon', flavor: 'Ly cacao marshmallow ngọt ấm giữa trời tuyết!', currency: 'pokeCoins' },
      { name: 'Hồ Ý Chí Acuity', emoji: '🔮', x: 76, y: 26, kind: 'Kho Báu', pokeId: 480, desc: 'Mặt hồ đóng băng tỏa ánh sáng ngọc lam.', act: 'Nhặt tinh thể băng vĩnh cửu', flavor: 'Tinh thể băng tỏa ánh cầu vồng huyền ảo!', currency: 'treasureTokens' },
      { name: 'Đỉnh Spear Pillar', emoji: '⏳', x: 48, y: 38, kind: 'Thánh Địa', pokeId: 483, desc: 'Đền đá cổ nơi thời gian và không gian giao hòa.', act: 'Khởi động đồng hồ Dialga', flavor: 'Ánh cực quang ngũ sắc rực sáng cả đỉnh Coronet!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Hoa Gracidea Nở Rộ', emoji: '🌸', description: 'Mở khóa khi mở 3 điểm tại Bản Đồ Sinnoh.' },
      { name: 'Chìa Khóa Hồ Thiêng', emoji: '🗝️', description: 'Mở khóa khi mở 6 điểm tại Bản Đồ Sinnoh.' },
      { name: 'Quả Cầu Thời Gian', emoji: '⌛', description: 'Mở khóa khi chinh phục đủ 8 điểm Sinnoh.' },
    ],
  },
  {
    id: 'pokemon-map-05',
    mapNumber: 5,
    name: 'Map 05 · Thành Phố Ánh Đèn Unova',
    shortTitle: 'Thành Phố Ánh Đèn Unova',
    emoji: '🌃',
    regionBadge: 'Unova · Đô Thị Neon & Rừng Trắng',
    weather: '✨ Đêm neon sao sáng',
    recommendedLevel: 15,
    accentColor: '#e0e7ff',
    mapGradient: 'from-slate-900 via-indigo-900 to-purple-900',
    isDarkTheme: true,
    tagline: 'Dạo bước Cầu Skyarrow, Vòng Đu Quay Nimbasa, Tháp Xoắn Rồng & Cây Cổ Thụ Trắng',
    description:
      'Đô thị ánh đèn hiện đại Unova với những cây cầu vĩ đại, công viên giải trí Nimbasa rực rỡ và ngôi đền Victini.',
    featuredPokemonIds: [494, 495, 498, 501, 571, 637, 643, 644],
    completionBadge: 'Huy Hiệu Ánh Đèn Skyarrow Unova',
    spotSpecs: [
      { name: 'Cầu Skyarrow Rực Sáng', emoji: '🌉', x: 24, y: 78, kind: 'Điểm Ngắm Cảnh', pokeId: 501, desc: 'Cây cầu dây văng dài nhất Unova rực ánh đèn.', act: 'Đi dạo ngắm đường chân trời', flavor: 'Oshawott ngắm tàu thủy lướt dưới ánh đèn cầu!', currency: 'pokeCoins' },
      { name: 'Đảo Tự Do Victini', emoji: '🗽', x: 14, y: 54, kind: 'Thánh Địa', pokeId: 494, desc: 'Ngọn hải đăng chiến thắng ngọt ngào của Victini.', act: 'Nhận phước lành chữ V', flavor: 'Victini tặng bạn chiếc macaron hình chữ V!', currency: 'researchPoints' },
      { name: 'Đại Lộ Castelia Kem Ngọt', emoji: '🍦', x: 38, y: 66, kind: 'Kho Báu', pokeId: 582, desc: 'Khu phố sầm uất nổi tiếng với món Casteliacone.', act: 'Mua kem ốc quế Casteliacone', flavor: 'Vị kem vani mát lạnh làm ai cũng thích mê!', currency: 'festivalTickets' },
      { name: 'Công Viên Nimbasa Neon', emoji: '🎡', x: 52, y: 42, kind: 'Trạm Nghỉ', pokeId: 587, desc: 'Vòng đu quay âm nhạc rực rỡ sắc cầu vồng.', act: 'Ngồi vòng đu quay ngắm sao', flavor: 'Emolga lượn vòng quanh cabin phát sáng!', currency: 'festivalTickets' },
      { name: 'Đầm Lầy Icirrus Hoa Sen', emoji: '🪷', x: 32, y: 24, kind: 'Khám Phá', pokeId: 495, desc: 'Thung lũng sương nhẹ với những tán lá vàng.', act: 'Tìm lá mùa thu pha lê', flavor: 'Snivy khéo léo nhặt giúp bạn chiếc lá ánh kim!', currency: 'safariCoins' },
      { name: 'Lâu Đài Cổ Relic', emoji: '🏺', x: 64, y: 68, kind: 'Kho Báu', pokeId: 637, desc: 'Tàn tích sa mạc nơi Volcarona tỏa ánh mặt trời.', act: 'Khám phá căn phòng ánh dương', flavor: 'Lửa mặt trời cổ đại chiếu sáng rương báu!', currency: 'treasureTokens' },
      { name: 'Tháp Xoắn Dragonspiral', emoji: '🗼', x: 54, y: 16, kind: 'Thánh Địa', pokeId: 643, desc: 'Tòa tháp đá cổ nơi Reshiram & Zekrom thức giấc.', act: 'Thắp sáng ngọn đèn lý tưởng', flavor: 'Hào quang trắng xanh tỏa rạng trên đỉnh tháp!', currency: 'battlePoints' },
      { name: 'Rừng Trắng White Treehollow', emoji: '🌳', x: 84, y: 46, kind: 'Khám Phá', pokeId: 498, desc: 'Cây cổ thụ khổng lồ chứa 10 tầng thử thách thân thiện.', act: 'Chạm tán cây ánh sáng', flavor: 'Tepig nhảy múa bên suối nhạc rừng Trắng!', currency: 'contestPoints' },
    ],
    relics: [
      { name: 'Ốc Quế Castelia Vàng', emoji: '🍦', description: 'Mở khóa khi tham quan 3 điểm tại Unova.' },
      { name: 'Vé VIP Vòng Đu Quay', emoji: '🎡', description: 'Mở khóa khi tham quan 6 điểm tại Unova.' },
      { name: 'Vương Miện Ánh Sáng Unova', emoji: '🌟', description: 'Mở khóa khi hoàn tất 8 điểm tại Unova.' },
    ],
  },
  {
    id: 'pokemon-map-06',
    mapNumber: 6,
    name: 'Map 06 · Vườn Hồng Hoàng Gia Kalos',
    shortTitle: 'Vườn Hồng Hoàng Gia Kalos',
    emoji: '🌹',
    regionBadge: 'Kalos · Kinh Đô Ánh Sáng & Cổ Tích',
    weather: '🌸 Mưa hoa hồng pastel',
    recommendedLevel: 18,
    accentColor: '#fce7f3',
    mapGradient: 'from-pink-100 via-rose-50 to-purple-100',
    tagline: 'Lâu Đài Parfum, Thị Trấn Cổ Tích Laverre, Tháp Tiến Hóa Mega & Thánh Địa Xerneas',
    description:
      'Vùng đất thanh lịch Kalos ngập tràn hương bánh Poké Puff, lâu đài vườn hồng kiểu Pháp và rừng cây tiên nữ Laverre.',
    featuredPokemonIds: [650, 653, 656, 678, 700, 702, 716, 719],
    completionBadge: 'Huy Hiệu Kim Cương Hồng Kalos',
    spotSpecs: [
      { name: 'Quảng Trường Lumiose Hoa Lệ', emoji: '🗼', x: 48, y: 46, kind: 'Trạm Nghỉ', pokeId: 700, desc: 'Ngọn tháp pha lê tỏa sáng rực rỡ giữa kinh đô.', act: 'Thưởng trà bánh Poké Puff', flavor: 'Sylveon cột dải ruy-băng hồng chúc mừng bạn!', currency: 'pokeCoins' },
      { name: 'Vườn Mê Cung Lâu Đài Parfum', emoji: '🏰', x: 24, y: 66, kind: 'Điểm Ngắm Cảnh', pokeId: 653, desc: 'Cung điện hoa hồng cùng hồ nước tượng Furfrou.', act: 'Dạo vườn mê cung hoa hồng', flavor: 'Fennekin ngửi hương hoa hồng phấn dịu nhẹ!', currency: 'festivalTickets' },
      { name: 'Thị Trấn Cổ Tích Laverre', emoji: '🍄', x: 46, y: 18, kind: 'Khám Phá', pokeId: 682, desc: 'Ngôi làng nhà nấm với cây cổ thụ 1.500 tuổi.', act: 'Ghế cây cổ tích nhặt túi thơm', flavor: 'Hương hoa oải hương & vani ngọt ngào lan tỏa!', currency: 'contestPoints' },
      { name: 'Tháp Mastery Đá Mega', emoji: '🧬', x: 18, y: 36, kind: 'Thánh Địa', pokeId: 448, desc: 'Tòa tháp sát biển lưu giữ bí mật đá Mega.', act: 'Đánh bóng viên Mega Stone', flavor: 'Viên đá Mega phát sáng 7 màu rực rỡ!', currency: 'battlePoints' },
      { name: 'Cung Đường Đá Menhir', emoji: '🪨', x: 28, y: 46, kind: 'Khám Phá', pokeId: 656, desc: 'Con đường hoa dại và những khối đá huyền bí.', act: 'Đếm cột đá phát sáng', flavor: 'Froakie bật nhảy nhanh nhẹn qua từng cột đá!', currency: 'safariCoins' },
      { name: 'Hồ Gương Reflection', emoji: '🪞', x: 34, y: 28, kind: 'Kho Báu', pokeId: 719, desc: 'Hang pha lê phản chiếu hàng trăm ảnh lung linh.', act: 'Nhặt kim cương hồng Diancie', flavor: 'Viên kim cương hồng lấp lánh như kẹo pha lê!', currency: 'treasureTokens' },
      { name: 'Thị Trấn Tuyết Snowbelle', emoji: '☃️', x: 76, y: 74, kind: 'Điểm Ngắm Cảnh', pokeId: 650, desc: 'Khu phố tuyết êm đềm bên rừng cây cổ thụ.', act: 'Tìm quả cầu tuyết pha lê', flavor: 'Chespin đội mũ len ấm áp trượt tuyết vui nhộn!', currency: 'pokeCoins' },
      { name: 'Vườn Vĩnh Hằng Xerneas', emoji: '🦌', x: 82, y: 34, kind: 'Thánh Địa', pokeId: 716, desc: 'Thánh địa ánh sáng cầu vồng của sự sống.', act: 'Nhận ánh sáng cầu vồng Xerneas', flavor: 'Cây cổ thụ nở hoa sáng rực cả bầu trời Kalos!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Ruy-Băng Sylveon', emoji: '🎀', description: 'Mở khóa khi khám phá 3 điểm tại Vườn Hồng Kalos.' },
      { name: 'Kim Cương Hồng Diancie', emoji: '💎', description: 'Mở khóa khi khám phá 6 điểm tại Vườn Hồng Kalos.' },
      { name: 'Sừng Cầu Vồng Kalos', emoji: '🌈', description: 'Mở khóa khi chinh phục đủ 8 điểm tại Kalos.' },
    ],
  },
  {
    id: 'pokemon-map-07',
    mapNumber: 7,
    name: 'Map 07 · Quần Đảo Nhiệt Đới Alola',
    shortTitle: 'Quần Đảo Nhiệt Đới Alola',
    emoji: '🌺',
    regionBadge: 'Alola · 4 Hòn Đảo Thiên Đường',
    weather: '🌴 Nắng biển nhiệt đới & hoa dâm bụt',
    recommendedLevel: 20,
    accentColor: '#fef3c7',
    mapGradient: 'from-amber-100 via-orange-50 to-cyan-100',
    tagline: 'Lướt Mantine qua 4 đảo Melemele, Akala, Ula’ula, Poni & Thiên Đường Aether',
    description:
      'Chuyến nghỉ dưỡng Alola rực rỡ nắng vàng với nước ép Malasada, bãi biển Alolan Raichu và đàn bướm hoa Comfey.',
    featuredPokemonIds: [722, 725, 728, 745, 764, 778, 785, 791],
    completionBadge: 'Huy Hiệu Hoa Dâm Bụt Alola',
    spotSpecs: [
      { name: 'Bãi Biển Melemele Vàng', emoji: '🏖️', x: 18, y: 26, kind: 'Trạm Nghỉ', pokeId: 722, desc: 'Bờ cát trắng với tiếng sóng vỗ dịu êm.', act: 'Nhâm nhi bánh Malasada nóng', flavor: 'Rowlet tròn vo say sưa thưởng thức bánh ngọt!', currency: 'pokeCoins' },
      { name: 'Hồ Vô Cực Ten Carat', emoji: '💎', x: 24, y: 42, kind: 'Kho Báu', pokeId: 745, desc: 'Hồ nước trong xanh ẩn sau vách đá hoa.', act: 'Nhặt tinh thể Z-Crystal', flavor: 'Viên Z-Crystal tỏa sáng lấp lánh dưới nắng!', currency: 'treasureTokens' },
      { name: 'Rừng Lush Akala', emoji: '🌿', x: 46, y: 36, kind: 'Khám Phá', pokeId: 764, desc: 'Khu rừng hoa rực rỡ hương thơm trái cây nhiệt đới.', act: 'Kết vòng hoa cùng Comfey', flavor: 'Vòng hoa Alola thơm ngát sắc hồng vàng!', currency: 'contestPoints' },
      { name: 'Bãi Lướt Sóng Heahea', emoji: '🏄', x: 42, y: 58, kind: 'Điểm Ngắm Cảnh', pokeId: 728, desc: 'Nơi Mantine và Popplio biểu diễn nhào lộn trên sóng.', act: 'Lướt sóng Mantine Surf', flavor: 'Cú nhảy trên đỉnh sóng tạo bọt cầu vồng!', currency: 'festivalTickets' },
      { name: 'Thiên Đường Trắng Aether', emoji: '🏝️', x: 52, y: 54, kind: 'Khám Phá', pokeId: 791, desc: 'Khu bảo tồn trắng tinh khôi giữa lòng đại dương.', act: 'Thăm vườn bảo tồn Pokémon', flavor: 'Các bé Pokémon tung tăng trong khu vườn tràn nắng!', currency: 'safariCoins' },
      { name: 'Đỉnh Núi Malie Ula’ula', emoji: '⛩️', x: 80, y: 28, kind: 'Điểm Ngắm Cảnh', pokeId: 725, desc: 'Vườn trà kiểu Á Đông giữa hòn đảo nhiệt đới.', act: 'Thưởng trà hoa dâm bụt', flavor: 'Litten cuộn tròn ấm áp bên ấm trà thơm!', currency: 'pokeCoins' },
      { name: 'Làng Thuyền Poni Seafolk', emoji: '⛵', x: 74, y: 74, kind: 'Kho Báu', pokeId: 778, desc: 'Làng nổi ghép từ những con thuyền vẽ hoa.', act: 'Trao đổi ngọc biển Poni', flavor: 'Mimikyu vẫy chiếc khăn đáng yêu cảm ơn bạn!', currency: 'safariCoins' },
      { name: 'Đền Nhật Nguyệt Altar', emoji: '🌞', x: 86, y: 60, kind: 'Thánh Địa', pokeId: 791, desc: 'Bàn thờ cổ đón bình minh Solgaleo và ánh trăng Lunala.', act: 'Thổi sáo Mặt Trời & Mặt Trăng', flavor: 'Cả bầu trời Alola rực sáng ánh bình minh huyền diệu!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Vòng Hoa Lei Alola', emoji: '🌺', description: 'Mở khóa khi khám phá 3 điểm tại Quần Đảo Alola.' },
      { name: 'Bánh Malasada Hoàng Kim', emoji: '🍩', description: 'Mở khóa khi khám phá 6 điểm tại Quần Đảo Alola.' },
      { name: 'Pha Lê Nhật Nguyệt', emoji: '🌞', description: 'Mở khóa khi mở đủ 8 điểm tại Alola.' },
    ],
  },
  {
    id: 'pokemon-map-08',
    mapNumber: 8,
    name: 'Map 08 · Vương Quốc Sương Mù Galar',
    shortTitle: 'Vương Quốc Sương Mù Galar',
    emoji: '🏰',
    regionBadge: 'Galar · Rừng Nấm & Crown Tundra',
    weather: '🧚 Sương mờ phát sáng cổ tích',
    recommendedLevel: 22,
    accentColor: '#e9d5ff',
    mapGradient: 'from-violet-100 via-fuchsia-50 to-emerald-100',
    tagline: 'Rừng Nấm Phát Sáng Ballonlea, Vùng Wild Area, Thành Hammerlocke & Vùng Tuyết Vương Miện',
    description:
      'Hành trình qua vương quốc Galar kỳ vĩ với rừng nấm dạ quang Ballonlea, lâu đài rồng Hammerlocke và vùng đất truyền thuyết Crown Tundra.',
    featuredPokemonIds: [810, 813, 816, 858, 869, 888, 889, 898],
    completionBadge: 'Huy Hiệu Vương Miện Cổ Tích Galar',
    spotSpecs: [
      { name: 'Làng Postwick Đồi Cừu', emoji: '🐑', x: 46, y: 84, kind: 'Trạm Nghỉ', pokeId: 831, desc: 'Ngôi làng cỏ xanh yên bình nơi Wooloo gặm cỏ.', act: 'Vuốt ve bộ lông mềm Wooloo', flavor: 'Wooloo cuộn tròn êm như chiếc gối bông!', currency: 'pokeCoins' },
      { name: 'Thảo Nguyên Wild Area', emoji: '🏕️', x: 48, y: 66, kind: 'Khám Phá', pokeId: 813, desc: 'Thảo nguyên rộng lớn nấu món Cà Ri Pokémon ấm bụng.', act: 'Nấu nồi Cà Ri Galar thơm lừng', flavor: 'Món Cà Ri xếp hạng Charizard khiến cả đội thích mê!', currency: 'festivalTickets' },
      { name: 'Rừng Nấm Dạ Quang Ballonlea', emoji: '🍄', x: 20, y: 46, kind: 'Thánh Địa', pokeId: 858, desc: 'Khu rừng nấm phát sáng ánh hồng tím kỳ ảo.', act: 'Chạm cây nấm chuông pha lê', flavor: 'Hàng trăm bào tử sáng bay lên như đom đóm!', currency: 'contestPoints' },
      { name: 'Xưởng Bánh Tiệm Alcremie', emoji: '🧁', x: 26, y: 28, kind: 'Kho Báu', pokeId: 869, desc: 'Tiệm bánh kem tươi trứ danh thành phố Circhester.', act: 'Xoay vòng tạo Alcremie Cầu Vồng', flavor: 'Bánh kem Alcremie ngọt ngào tan chảy trên môi!', currency: 'festivalTickets' },
      { name: 'Thành Cổ Hammerlocke', emoji: '🏰', x: 52, y: 42, kind: 'Khám Phá', pokeId: 810, desc: 'Thành trì đá cổ kính với mái vòm rồng uy nghi.', act: 'Thăm kho báu vương thất', flavor: 'Grookey gõ nhịp trống rộn ràng khắp quảng trường!', currency: 'battlePoints' },
      { name: 'Bãi Biển Hát Hulbury', emoji: '⚓', x: 74, y: 54, kind: 'Điểm Ngắm Cảnh', pokeId: 816, desc: 'Thành phố hải đăng bên vịnh biển xanh biếc.', act: 'Nghe tiếng chuông hải đăng', flavor: 'Sobble vui vẻ tạo bong bóng cầu vồng trên biển!', currency: 'safariCoins' },
      { name: 'Miếu Rừng Slumbering', emoji: '⚔️', x: 34, y: 78, kind: 'Thánh Địa', pokeId: 888, desc: 'Khu rừng cổ xưa của Zacian & Zamazenta.', act: 'Chiêm ngưỡng thanh kiếm ánh sáng', flavor: 'Ánh hào quang vàng xanh bảo vệ cả vương quốc!', currency: 'researchPoints' },
      { name: 'Vùng Tuyết Crown Tundra', emoji: '👑', x: 72, y: 20, kind: 'Kho Báu', pokeId: 898, desc: 'Đỉnh tuyết thần thoại nơi Calyrex ngự trị.', act: 'Nhặt bông hoa băng Vương Miện', flavor: 'Calyrex rắc bụi tuyết bạc lấp lánh chúc phúc!', currency: 'treasureTokens' },
    ],
    relics: [
      { name: 'Bào Tử Nấm Ballonlea', emoji: '🍄', description: 'Mở khóa khi mở 3 điểm tại Vương Quốc Galar.' },
      { name: 'Kem Tươi Alcremie Dâu', emoji: '🍓', description: 'Mở khóa khi mở 6 điểm tại Vương Quốc Galar.' },
      { name: 'Vương Miện Pha Lê Galar', emoji: '👑', description: 'Mở khóa khi hoàn tất 8 điểm Galar.' },
    ],
  },
  {
    id: 'pokemon-map-09',
    mapNumber: 9,
    name: 'Map 09 · Học Viện Kho Báu Paldea',
    shortTitle: 'Học Viện Kho Báu Paldea',
    emoji: '💎',
    regionBadge: 'Paldea · Terastal & Area Zero',
    weather: '✨ Tinh thể Terastal 18 hệ lấp lánh',
    recommendedLevel: 25,
    accentColor: '#ddd6fe',
    mapGradient: 'from-indigo-100 via-sky-50 to-pink-100',
    tagline: 'Học Viện Mesagoza, Rừng Tre Kitakami, Công Viên Terarium Blueberry & Đáy Area Zero',
    description:
      'Khám phá vùng đất kho báu Paldea rực rỡ ánh tinh thể Terastal, cùng Tinkaton, Fidough và Terapagos khám phá Area Zero.',
    featuredPokemonIds: [906, 909, 912, 926, 959, 1007, 1008, 1024],
    completionBadge: 'Huy Hiệu Tinh Thể Terastal Paldea',
    spotSpecs: [
      { name: 'Quảng Trường Học Viện Mesagoza', emoji: '🎓', x: 48, y: 58, kind: 'Trạm Nghỉ', pokeId: 906, desc: 'Khuôn viên học viện tráng lệ ngập tràn sinh viên.', act: 'Nhận túi học cụ Săn Kho Báu', flavor: 'Sprigatito nhảy lên vai bạn sẵn sàng phiêu lưu!', currency: 'pokeCoins' },
      { name: 'Tiệm Bánh Mì Kem Fidough', emoji: '🥐', x: 24, y: 66, kind: 'Kho Báu', pokeId: 926, desc: 'Lò bánh mì thơm nức tại thị trấn Artazon.', act: 'Nướng bánh mì kem Fidough', flavor: 'Mùi bánh mới nướng thơm lừng cả khu phố!', currency: 'festivalTickets' },
      { name: 'Hồ Ngọc Casseroya', emoji: '🌊', x: 22, y: 26, kind: 'Điểm Ngắm Cảnh', pokeId: 912, desc: 'Hồ nước rộng nhất Paldea với đàn Tatsugiri.', act: 'Chèo thuyền ngắm cảnh hồ', flavor: 'Quaxly chải tóc mượt mà trên mũi thuyền!', currency: 'safariCoins' },
      { name: 'Núi Tuyết Glaseado', emoji: '🏂', x: 64, y: 22, kind: 'Khám Phá', pokeId: 909, desc: 'Đỉnh núi tuyết với đường trượt ván ngoạn mục.', act: 'Trượt tuyết nhận cờ Paldea', flavor: 'Fuecoco hát vang suốt đường trượt xuống núi!', currency: 'battlePoints' },
      { name: 'Xưởng Búa Pha Lê Tinkaton', emoji: '🔨', x: 78, y: 46, kind: 'Kho Báu', pokeId: 959, desc: 'Đỉnh đồi nơi Tinkaton rèn những chiếc búa hồng xinh.', act: 'Rèn trang sức pha lê hồng', flavor: 'Chiếc búa pha lê tạo nên viên ngọc lấp lánh!', currency: 'contestPoints' },
      { name: 'Lễ Hội Mặt Nạ Kitakami', emoji: '🎭', x: 82, y: 74, kind: 'Điểm Ngắm Cảnh', pokeId: 1017, desc: 'Ngôi làng lễ hội mùa thu rực rỡ đèn lồng.', act: 'Tham dự lễ hội Ogrepon', flavor: 'Đèn lồng hoa đăng bay lên sáng rực đêm thu!', currency: 'festivalTickets' },
      { name: 'Vòm Sinh Thái Blueberry', emoji: '🌐', x: 34, y: 78, kind: 'Khám Phá', pokeId: 1008, desc: 'Khu phức hợp 4 hệ sinh thái dưới đại dương.', act: 'Khám phá mái vòm 4 mùa', flavor: 'Ánh sáng 4 mùa hòa quyện đẹp như tranh vẽ!', currency: 'pokeCoins' },
      { name: 'Đáy Pha Lê Area Zero', emoji: '💠', x: 50, y: 38, kind: 'Thánh Địa', pokeId: 1024, desc: 'Tầng sâu nhất phát sáng tinh thể cầu vồng Terapagos.', act: 'Kích hoạt tinh thể Terastal', flavor: 'Vương miện Terastal 18 hệ bừng sáng rực rỡ!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Bánh Mì Kem Fidough', emoji: '🥐', description: 'Mở khóa khi mở 3 điểm tại Học Viện Paldea.' },
      { name: 'Mặt Nạ Hoa Kitakami', emoji: '🎭', description: 'Mở khóa khi mở 6 điểm tại Học Viện Paldea.' },
      { name: 'Quả Cầu Terastal', emoji: '💠', description: 'Mở khóa khi mở đủ 8 điểm tại Học Viện Paldea.' },
    ],
  },
  {
    id: 'pokemon-map-10',
    mapNumber: 10,
    name: 'Map 10 · Đảo Kẹo Bông & Tiệm Bánh Alcremie',
    shortTitle: 'Đảo Kẹo Bông Alcremie',
    emoji: '🧁',
    regionBadge: 'Sweet Island · Vương Quốc Bánh Ngọt',
    weather: '🍓 Gió hương dâu tây & kem vani',
    recommendedLevel: 10,
    accentColor: '#ffe4f2',
    mapGradient: 'from-pink-100 via-rose-100 to-amber-100',
    tagline: 'Hòn đảo cổ tích dành riêng cho tín đồ đồ ngọt: Slurpuff, Alcremie, Dachsbun & Swirlix',
    description:
      'Toàn bộ bản đồ được xây từ bánh quy bơ, kem dâu, dòng sông sô-cô-la sữa và cầu vồng kẹo bông gòn ngọt ngào.',
    featuredPokemonIds: [684, 685, 840, 841, 868, 869, 926, 927],
    completionBadge: 'Huy Hiệu Bếp Trưởng Đảo Alcremie',
    spotSpecs: [
      { name: 'Cảng Kẹo Bông Hồng', emoji: '🍭', x: 16, y: 68, kind: 'Trạm Nghỉ', pokeId: 684, desc: 'Bến cảng lát gạch đường viên pastel mềm mịn.', act: 'Cuộn kẹo bông đám mây', flavor: 'Swirlix cuộn cho bạn đám mây kẹo bông khổng lồ!', currency: 'pokeCoins' },
      { name: 'Lâu Đài Bánh Macaron', emoji: '🧁', x: 34, y: 40, kind: 'Khám Phá', pokeId: 869, desc: 'Tòa lâu đài bảy sắc ghép từ hàng nghìn chiếc macaron.', act: 'Trang trí tháp macaron dâu', flavor: 'Alcremie rắc thêm vụn đường sao vàng óng!', currency: 'contestPoints' },
      { name: 'Dòng Sông Sữa Dâu', emoji: '🍓', x: 52, y: 62, kind: 'Điểm Ngắm Cảnh', pokeId: 868, desc: 'Dòng sông hồng ngọt chảy qua vườn dâu chín mọng.', act: 'Chèo thuyền bánh quế ngắm dâu', flavor: 'Hương dâu sữa thơm lừng theo gió bay khắp đảo!', currency: 'festivalTickets' },
      { name: 'Lò Nướng Vàng Dachsbun', emoji: '🥐', x: 24, y: 22, kind: 'Kho Báu', pokeId: 927, desc: 'Lò nướng cổ thụ luôn giữ nhiệt độ ấm áp vừa vặn.', act: 'Nướng mẻ bánh mì brioche', flavor: 'Dachsbun cười tít mắt với mẻ bánh vàng ươm!', currency: 'pokeCoins' },
      { name: 'Vườn Táo Đường Applin', emoji: '🍎', x: 64, y: 26, kind: 'Khám Phá', pokeId: 840, desc: 'Khu vườn táo mật ngọt ngào tỏa hương quế ấm.', act: 'Hái táo caramel phủ đường', flavor: 'Applin ló mặt từ quả táo caramel bóng loáng!', currency: 'safariCoins' },
      { name: 'Quán Trà Slurpuff 5 Sao', emoji: '🍵', x: 76, y: 52, kind: 'Trạm Nghỉ', pokeId: 685, desc: 'Phòng trà chiều sang trọng phục vụ 30 loại bánh.', act: 'Thưởng trà hoa hồng bánh kem', flavor: 'Một buổi chiều thư giãn trọn vẹn vị ngọt!', currency: 'festivalTickets' },
      { name: 'Đồi Kem Tuyết Vanilluxe', emoji: '🍨', x: 48, y: 18, kind: 'Điểm Ngắm Cảnh', pokeId: 584, desc: 'Ngọn đồi kem bạc hà socola mát lạnh bốn mùa.', act: 'Nặn tượng kem 3 tầng', flavor: 'Ly kem 3 tầng cầu vồng không bao giờ tan!', currency: 'treasureTokens' },
      { name: 'Đài Phun Nước Kem Tươi', emoji: '⛲', x: 84, y: 78, kind: 'Thánh Địa', pokeId: 869, desc: 'Trung tâm lễ hội bánh ngọt tỏa mưa kim tuyến ăn được.', act: 'Mở đại tiệc Alcremie Cầu Vồng', flavor: 'Cả đảo ngọt ngào ngập tràn pháo hoa trái tim!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Thìa Bạc Kem Dâu', emoji: '🥄', description: 'Mở khóa khi mở 3 tọa độ tại Đảo Kẹo Bông.' },
      { name: 'Vương Miện Macaron', emoji: '🧁', description: 'Mở khóa khi mở 6 tọa độ tại Đảo Kẹo Bông.' },
      { name: 'Công Thức Alcremie Vô Cực', emoji: '📜', description: 'Mở khóa khi hoàn tất 8 tọa độ Đảo Kẹo Bông.' },
    ],
  },
  {
    id: 'pokemon-map-11',
    mapNumber: 11,
    name: 'Map 11 · Rừng Đom Đóm & Hồ Trăng Rằm',
    shortTitle: 'Rừng Đom Đóm & Hồ Trăng Rằm',
    emoji: '🌙',
    regionBadge: 'Moonlight Woods · Đêm Cổ Tích Huyền Ảo',
    weather: '🌙 Trăng tròn bạc & đom đóm lấp lánh',
    recommendedLevel: 26,
    accentColor: '#c7d2fe',
    mapGradient: 'from-indigo-950 via-purple-950 to-slate-900',
    isDarkTheme: true,
    tagline: 'Lạc bước vào rừng đêm phát sáng của Cresselia, Umbreon, Lunatone & đàn Volbeat',
    description:
      'Khu rừng đêm không hề đáng sợ mà lung linh dịu dàng như giấc mơ ngọt, ngập tràn đom đóm vàng và ánh trăng bạc.',
    featuredPokemonIds: [35, 36, 197, 313, 314, 337, 488, 709],
    completionBadge: 'Huy Hiệu Lông Trăng Cresselia',
    spotSpecs: [
      { name: 'Cổng Hoa Dạ Lý Hương', emoji: '🪻', x: 16, y: 74, kind: 'Trạm Nghỉ', pokeId: 197, desc: 'Cánh cổng dây leo nở hoa rực rỡ khi trăng lên.', act: 'Thắp đèn lồng đom đóm', flavor: 'Vòng sáng vàng trên trán Umbreon dẫn lối bạn!', currency: 'pokeCoins' },
      { name: 'Thảm Cỏ Đom Đóm Volbeat', emoji: '✨', x: 34, y: 54, kind: 'Điểm Ngắm Cảnh', pokeId: 313, desc: 'Hàng nghìn Volbeat & Illumise vẽ hình trái tim trên không.', act: 'Chụp ảnh vũ điệu đom đóm', flavor: 'Bầu trời đêm bừng sáng dải ngân hà nhỏ!', currency: 'festivalTickets' },
      { name: 'Vòng Tròn Đá Clefairy', emoji: '🌕', x: 24, y: 26, kind: 'Khám Phá', pokeId: 35, desc: 'Nơi đàn Clefairy nắm tay nhảy múa đón trăng tròn.', act: 'Cùng nhảy điệu Moon Dance', flavor: 'Clefairy tặng bạn viên Moon Stone sáng dịu!', currency: 'treasureTokens' },
      { name: 'Hồ Soi Bóng Nguyệt Quế', emoji: '🌊', x: 52, y: 66, kind: 'Thánh Địa', pokeId: 36, desc: 'Mặt hồ phẳng như gương phản chiếu tròn vành vạnh ánh trăng.', act: 'Thả hoa đăng xuống mặt hồ', flavor: 'Những cánh hoa đăng phát sáng trôi êm đềm!', currency: 'safariCoins' },
      { name: 'Cây Sồi Ánh Bạc Phantump', emoji: '🌳', x: 50, y: 28, kind: 'Khám Phá', pokeId: 709, desc: 'Cây cổ thụ có những tán lá phát quang xanh lam.', act: 'Nghe tiếng gió thì thầm', flavor: 'Rừng cổ thụ hát ru bản nhạc đêm bình yên!', currency: 'contestPoints' },
      { name: 'Đồi Sao Băng Lunatone', emoji: '🪨', x: 74, y: 34, kind: 'Kho Báu', pokeId: 337, desc: 'Đồi đá trăng phát ánh sáng ngọc trai huyền bí.', act: 'Thu thập bụi sao trăng', flavor: 'Bụi sao bạc lấp lánh chảy vào hũ pha lê!', currency: 'treasureTokens' },
      { name: 'Đảo Mơ Ngủ Musharna', emoji: '☁️', x: 70, y: 76, kind: 'Trạm Nghỉ', pokeId: 518, desc: 'Sương mù hồng hương oải hương mang lại giấc ngủ ngon.', act: 'Hít thở làn sương mù mơ màng', flavor: 'Cảm giác thư thái nhẹ nhàng lan tỏa khắp tâm trí!', currency: 'pokeCoins' },
      { name: 'Cung Điện Trăng Cresselia', emoji: '🌙', x: 86, y: 20, kind: 'Thánh Địa', pokeId: 488, desc: 'Đài thiên văn giữa rừng đêm nơi Cresselia ban tặng Lông Trăng.', act: 'Nhận Lông Trăng An Bình', flavor: 'Ánh trăng cầu vồng xua tan mọi mệt mỏi!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Đèn Lồng Đom Đóm', emoji: '🏮', description: 'Mở khóa khi thắp sáng 3 điểm Rừng Đom Đóm.' },
      { name: 'Đá Mặt Trăng Pha Lê', emoji: '🌕', description: 'Mở khóa khi thắp sáng 6 điểm Rừng Đom Đóm.' },
      { name: 'Lông Vũ Trăng Rằm', emoji: '🌙', description: 'Mở khóa khi chinh phục 8 điểm Rừng Đom Đóm.' },
    ],
  },
  {
    id: 'pokemon-map-12',
    mapNumber: 12,
    name: 'Map 12 · Vương Quốc Bầu Trời & Đảo Mây',
    shortTitle: 'Vương Quốc Bầu Trời Đảo Mây',
    emoji: '☁️',
    regionBadge: 'Sky Realm · Quần Đảo Trên Tầng Mây',
    weather: '⛅ Mây bông trắng xóa & cầu vồng đôi',
    recommendedLevel: 28,
    accentColor: '#e0f2fe',
    mapGradient: 'from-sky-100 via-blue-50 to-indigo-100',
    tagline: 'Cưỡi Altaria & Dragonite bay qua 8 hòn đảo lơ lửng trên tầng mây trắng xóa',
    description:
      'Quần đảo lơ lửng giữa bầu trời xanh thẳm nơi Altaria, Togekiss, Latias, Latios và Ho-Oh tự do sải cánh.',
    featuredPokemonIds: [18, 149, 334, 380, 381, 468, 823, 887],
    completionBadge: 'Huy Hiệu Đôi Cánh Tầng Mây',
    spotSpecs: [
      { name: 'Bến Khinh Khí Cầu Mây', emoji: '🎈', x: 16, y: 76, kind: 'Trạm Nghỉ', pokeId: 334, desc: 'Cảng bay trên không với hàng chục khinh khí cầu pastel.', act: 'Lên khinh khí cầu Altaria', flavor: 'Lông cánh mây mềm của Altaria bồng bềnh êm ái!', currency: 'pokeCoins' },
      { name: 'Đảo Bông Gòn Swablu', emoji: '☁️', x: 30, y: 50, kind: 'Điểm Ngắm Cảnh', pokeId: 334, desc: 'Hòn đảo có lớp cỏ trắng mềm như mây.', act: 'Nghỉ ngơi trên thảm mây', flavor: 'Đàn Swablu đậu nhẹ lên mũ bạn thật đáng yêu!', currency: 'festivalTickets' },
      { name: 'Cầu Vồng Bảy Sắc Ho-Oh', emoji: '🌈', x: 52, y: 66, kind: 'Thánh Địa', pokeId: 250, desc: 'Cây cầu ánh sáng nối liền hai hòn đảo lớn.', act: 'Băng qua cầu vồng tầng không', flavor: 'Dưới chân bạn là dải cầu vồng rực sáng!', currency: 'researchPoints' },
      { name: 'Tháp Bưu Điện Dragonite', emoji: '✉️', x: 24, y: 24, kind: 'Khám Phá', pokeId: 149, desc: 'Nơi gửi những bức thư bay khắp thế giới Pokémon.', act: 'Gửi bưu thiếp bầu trời', flavor: 'Dragonite đeo túi thư mỉm cười cất cánh!', currency: 'pokeCoins' },
      { name: 'Đảo Gió Chiều Togekiss', emoji: '🕊️', x: 52, y: 26, kind: 'Điểm Ngắm Cảnh', pokeId: 468, desc: 'Thảo nguyên mây mang lại hạnh phúc và hòa bình.', act: 'Nhận phúc lành gió thuận', flavor: 'Togekiss rắc cánh hoa may mắn xuống thảo nguyên!', currency: 'contestPoints' },
      { name: 'Đồi Song Sinh Latias & Latios', emoji: '✈️', x: 74, y: 42, kind: 'Khám Phá', pokeId: 380, desc: 'Ngọn đồi đôi hình cánh én bên hồ mây.', act: 'Bay lượn cùng Latias', flavor: 'Tốc độ lướt mây mượt mà khiến bạn reo vang!', currency: 'safariCoins' },
      { name: 'Đài Quan Sát Sao Băng', emoji: '🔭', x: 64, y: 78, kind: 'Kho Báu', pokeId: 823, desc: 'Đài kính thiên văn ngắm trọn giải ngân hà ban ngày.', act: 'Thu thập bụi khí quyển vàng', flavor: 'Chiếc hộp chứa ánh nắng vàng tầng cao!', currency: 'treasureTokens' },
      { name: 'Đỉnh Thiên Đàng Mây Cao', emoji: '🪽', x: 84, y: 18, kind: 'Thánh Địa', pokeId: 384, desc: 'Nơi cao nhất trên tầng mây nhìn xuống toàn cõi Pokémon.', act: 'Chạm đỉnh bầu trời xanh', flavor: 'Cảm giác tự do tuyệt đối giữa biển mây vô tận!', currency: 'battlePoints' },
    ],
    relics: [
      { name: 'Vé Bay Khinh Khí Cầu', emoji: '🎈', description: 'Mở khóa khi bay tới 3 Đảo Mây.' },
      { name: 'Lông Cánh Altaria Bồng Bềnh', emoji: '☁️', description: 'Mở khóa khi bay tới 6 Đảo Mây.' },
      { name: 'La Bàn Bầu Trời Vô Tận', emoji: '🪽', description: 'Mở khóa khi khám phá đủ 8 Đảo Mây.' },
    ],
  },
  {
    id: 'pokemon-map-13',
    mapNumber: 13,
    name: 'Map 13 · Thành Phố Ngầm Pha Lê & Mỏ Đá Quý',
    shortTitle: 'Thành Phố Ngầm Pha Lê',
    emoji: '💠',
    regionBadge: 'Crystal Cavern · Kinh Đô Đá Quý',
    weather: '💎 Tinh thể phát quang bảy màu',
    recommendedLevel: 30,
    accentColor: '#fce7f3',
    mapGradient: 'from-fuchsia-950 via-purple-900 to-indigo-950',
    isDarkTheme: true,
    tagline: 'Hang Ngọc Diancie, Động Tinh Thể Sableye, Chợ Đá Quý Carbink & Hồ Thạch Anh Tím',
    description:
      'Thế giới dưới lòng đất rực rỡ muôn màu nhờ hàng triệu khối pha lê, kim cương hồng và tinh thể thạch anh phát sáng.',
    featuredPokemonIds: [302, 303, 526, 703, 719, 932, 934, 959],
    completionBadge: 'Huy Hiệu Kim Cương Trái Tim Diancie',
    spotSpecs: [
      { name: 'Cổng Thạch Anh Hồng', emoji: '🪨', x: 16, y: 74, kind: 'Trạm Nghỉ', pokeId: 703, desc: 'Lối vào hang động rộng thênh thang tỏa ánh hồng dịu.', act: 'Đốt đèn mỏ pha lê', flavor: 'Ánh sáng hồng phản chiếu lung linh vách đá!', currency: 'treasureTokens' },
      { name: 'Mạch Ngọc Bích Sableye', emoji: '💎', x: 32, y: 48, kind: 'Kho Báu', pokeId: 302, desc: 'Động đá quý nơi Sableye sưu tầm những viên ngọc đẹp nhất.', act: 'Khai thác cụm ngọc lục bảo', flavor: 'Ba viên ngọc lục bảo lấp lánh bật ra từ vách đá!', currency: 'treasureTokens' },
      { name: 'Hồ Pha Lê Bảy Màu', emoji: '🌈', x: 50, y: 68, kind: 'Điểm Ngắm Cảnh', pokeId: 703, desc: 'Mặt hồ dưới lòng đất phản chiếu ánh cầu vồng trần hang.', act: 'Ngắm cầu vồng pha lê', flavor: 'Từng giọt nước rơi xuống hồ phát âm thanh như đàn hạc!', currency: 'festivalTickets' },
      { name: 'Chợ Đá Quý Carbink', emoji: '🪙', x: 26, y: 24, kind: 'Kho Báu', pokeId: 526, desc: 'Khu chợ nhộn nhịp của các thợ kim hoàn Carbink.', act: 'Chế tác nhẫn đá quý mini', flavor: 'Chiếc nhẫn đá quý sáng chói cực kỳ tinh xảo!', currency: 'contestPoints' },
      { name: 'Đường Ray Tàu Mỏ Vàng', emoji: '🚞', x: 54, y: 38, kind: 'Khám Phá', pokeId: 934, desc: 'Tuyến xe mỏ chạy xuyên qua những trụ tinh thể khổng lồ.', act: 'Lái xe mỏ siêu tốc', flavor: 'Chuyến đi xuyên hang pha lê phấn khích tột độ!', currency: 'pokeCoins' },
      { name: 'Động Pha Lê Âm Nhạc', emoji: '🎵', x: 74, y: 26, kind: 'Điểm Ngắm Cảnh', pokeId: 303, desc: 'Những cột đá nhỏ vang lên nốt nhạc khi chạm nhẹ.', act: 'Chơi bản nhạc pha lê', flavor: 'Giai điệu trong veo ngân vang khắp động lớn!', currency: 'festivalTickets' },
      { name: 'Xưởng Kim Hoàn Hoàng Gia', emoji: '👑', x: 72, y: 74, kind: 'Khám Phá', pokeId: 959, desc: 'Nơi rèn vương miện cho các Pokémon Hoàng Gia.', act: 'Đánh bóng vương miện ngọc', flavor: 'Từng viên ngọc sáng lên rực rỡ dưới tay bạn!', currency: 'contestPoints' },
      { name: 'Ngai Vàng Kim Cương Diancie', emoji: '💠', x: 86, y: 50, kind: 'Thánh Địa', pokeId: 719, desc: 'Cung điện lộng lẫy nhất của Công Chúa Diancie.', act: 'Nhận Viên Kim Cương Trái Tim', flavor: 'Diancie tạo tặng bạn viên kim cương hồng rạng rỡ!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Búa Khai Khoáng Bạc', emoji: '⛏️', description: 'Mở khóa khi mở 3 tọa độ Thành Phố Pha Lê.' },
      { name: 'Cụm Thạch Anh Bảy Màu', emoji: '🔮', description: 'Mở khóa khi mở 6 tọa độ Thành Phố Pha Lê.' },
      { name: 'Trái Tim Kim Cương Diancie', emoji: '💖', description: 'Mở khóa khi mở đủ 8 tọa độ Thành Phố Pha Lê.' },
    ],
  },
  {
    id: 'pokemon-map-14',
    mapNumber: 14,
    name: 'Map 14 · Đấu Trường Nhà Vô Địch & Hội Chợ Quán Quân',
    shortTitle: 'Đấu Trường Quán Quân',
    emoji: '🏆',
    regionBadge: 'Champions Stadium · Đỉnh Cao Danh Vọng',
    weather: '🎆 Pháo hoa lễ hội quán quân',
    recommendedLevel: 35,
    accentColor: '#fef08a',
    mapGradient: 'from-amber-100 via-yellow-50 to-rose-100',
    tagline: 'Đại Sảnh Danh Vọng, Sân Khấu Thi Đấu 8 Hệ, Khu Giao Lưu Quán Quân & Bệ Vinh Quang',
    description:
      'Khu liên hợp đấu trường lễ hội rực rỡ cờ hoa dành cho các HLV tụ họp giao lưu, thi đấu giao hữu và ghi danh bảng vàng.',
    featuredPokemonIds: [6, 25, 149, 282, 445, 448, 700, 888],
    completionBadge: 'Cúp Vàng Siêu Quán Quân Pokémon',
    spotSpecs: [
      { name: 'Cổng Khải Hoàn Quán Quân', emoji: '🚩', x: 14, y: 74, kind: 'Trạm Nghỉ', pokeId: 25, desc: 'Cổng chào hoành tráng ngập tràn cờ ngũ sắc.', act: 'Nhận thẻ thí sinh VIP', flavor: 'Khán giả reo hò chào đón HLV tài năng!', currency: 'pokeCoins' },
      { name: 'Phòng Chiến Thuật Thông Minh', emoji: '♟️', x: 28, y: 46, kind: 'Khám Phá', pokeId: 448, desc: 'Nơi luyện tập phối hợp chiêu thức đẹp mắt.', act: 'Lập đội hình 6 Pokémon mơ ước', flavor: 'Chiến thuật phối hợp đạt điểm tuyệt đối!', currency: 'battlePoints' },
      { name: 'Khu Rèn Sức Mạnh Vui Nhộn', emoji: '🥊', x: 22, y: 22, kind: 'Khám Phá', pokeId: 445, desc: 'Sân tập thân thiện nâng cao thể lực và phản xạ.', act: 'Vượt chướng ngại vật tốc độ', flavor: 'Toàn đội lập kỷ lục mới trên đường chạy!', currency: 'battlePoints' },
      { name: 'Hội Chợ Quà Lưu Niệm Cup', emoji: '🛍️', x: 48, y: 74, kind: 'Kho Báu', pokeId: 700, desc: 'Quầy lưu niệm bán áo choàng, nơ và huy hiệu quán quân.', act: 'Nhận huy chương kỷ niệm vàng', flavor: 'Tấm huy chương vàng óng khắc tên tiệm bánh!', currency: 'festivalTickets' },
      { name: 'Sân Khấu Biểu Diễn Contest', emoji: '🎭', x: 50, y: 42, kind: 'Điểm Ngắm Cảnh', pokeId: 282, desc: 'Sân khấu trình diễn chiêu thức ánh sáng rực rỡ.', act: 'Trình diễn combo ánh sao', flavor: 'Màn trình diễn nhận mưa hoa hồng từ khán giả!', currency: 'festivalTickets' },
      { name: 'Nhà Hàng Tiệc Chiến Thắng', emoji: '🍽️', x: 74, y: 66, kind: 'Trạm Nghỉ', pokeId: 149, desc: 'Phòng tiệc sang trọng mừng các tân quán quân.', act: 'Cắt bánh Gato Quán Quân', flavor: 'Chiếc bánh 5 tầng ngọt ngào chia cho mọi Pokémon!', currency: 'pokeCoins' },
      { name: 'Đại Sảnh Danh Vọng Hall of Fame', emoji: '🏛️', x: 72, y: 28, kind: 'Thánh Địa', pokeId: 6, desc: 'Nơi lưu giữ tượng vàng của các HLV vĩ đại.', act: 'In dấu tay lưu niệm vàng', flavor: 'Tên bạn sáng rực trên bức tường Danh Vọng!', currency: 'researchPoints' },
      { name: 'Bệ Vinh Quang Trung Tâm', emoji: '🏆', x: 86, y: 46, kind: 'Thánh Địa', pokeId: 888, desc: 'Sân vận động mái vòm sáng rực pháo hoa.', act: 'Nâng cao Cúp Vàng Quán Quân', flavor: 'Pháo hoa rợp trời vinh danh Nhà Vô Địch mới!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Thẻ Thi Đấu Vàng', emoji: '🎫', description: 'Mở khóa khi mở 3 khu Đấu Trường Quán Quân.' },
      { name: 'Băng Đô Tinh Thần', emoji: '🎗️', description: 'Mở khóa khi mở 6 khu Đấu Trường Quán Quân.' },
      { name: 'Cúp Vàng Siêu Quán Quân', emoji: '🏆', description: 'Mở khóa khi hoàn tất 8 khu Đấu Trường.' },
    ],
  },
  {
    id: 'pokemon-map-15',
    mapNumber: 15,
    name: 'Map 15 · Ngân Hà Ultra Space & Đảo Ngôi Sao',
    shortTitle: 'Ngân Hà Ultra Space',
    emoji: '🌠',
    regionBadge: 'Cosmic Galaxy · Chân Trời Huyền Thoại',
    weather: '🌌 Mưa sao băng ngân hà đa sắc',
    recommendedLevel: 40,
    accentColor: '#e9d5ff',
    mapGradient: 'from-fuchsia-950 via-indigo-950 to-sky-950',
    isDarkTheme: true,
    tagline: 'Đài Sao Băng Jirachi, Dải Ngân Hà Cosmog, Cổng Không Gian Palkia & Bến Đỗ Arceus',
    description:
      'Bản đồ tối thượng ngoài dải ngân hà lấp lánh vô vàn tinh vân màu hồng tím, nơi các Pokémon Huyền Thoại hội tụ chúc phúc.',
    featuredPokemonIds: [151, 251, 385, 386, 492, 493, 789, 800],
    completionBadge: 'Huy Hiệu Đấng Sáng Tạo Ngân Hà',
    spotSpecs: [
      { name: 'Cổng Tinh Vân Hồng Cosmog', emoji: '🌌', x: 14, y: 72, kind: 'Trạm Nghỉ', pokeId: 789, desc: 'Cánh cổng xoáy tinh vân dịu nhẹ dẫn ra vũ trụ.', act: 'Đón sao nhỏ Cosmog', flavor: 'Cosmog tỏa bụi sao hồng quanh vai bạn!', currency: 'pokeCoins' },
      { name: 'Vành Đai Hành Tinh Kẹo', emoji: '🪐', x: 32, y: 50, kind: 'Điểm Ngắm Cảnh', pokeId: 151, desc: 'Những mảnh tinh thể sắc pastel xoay quanh hành tinh.', act: 'Chạm mảnh tinh thể trôi nổi', flavor: 'Mew lộn nhào vui vẻ quanh vành đai ánh sáng!', currency: 'treasureTokens' },
      { name: 'Thư Viện Vũ Trụ Celebi', emoji: '🌿', x: 24, y: 24, kind: 'Khám Phá', pokeId: 251, desc: 'Hòn đảo xanh bay giữa không gian lưu giữ ký ức.', act: 'Mở cuộn giấy thời gian', flavor: 'Kỷ niệm đẹp từ mọi vùng đất hiện lên rực rỡ!', currency: 'safariCoins' },
      { name: 'Đài Sao Ước Nguyện Jirachi', emoji: '🌠', x: 52, y: 64, kind: 'Thánh Địa', pokeId: 385, desc: 'Đền đài vàng nơi mọi điều ước ngọt ngào thành hiện thực.', act: 'Viết điều ước lên dải lụa sao', flavor: 'Jirachi mở mắt thứ ba gửi ngàn ánh sao may mắn!', currency: 'festivalTickets' },
      { name: 'Cổng Không Gian Palkia', emoji: '🌀', x: 48, y: 26, kind: 'Khám Phá', pokeId: 484, desc: 'Cổng pha lê kết nối hàng trăm thế giới song song.', act: 'Quan sát vạn hoa tinh tú', flavor: 'Kính vạn hoa vũ trụ chiếu hàng ngàn sắc màu!', currency: 'battlePoints' },
      { name: 'Quảng Trường Ánh Sáng Necrozma', emoji: '☀️', x: 74, y: 36, kind: 'Kho Báu', pokeId: 800, desc: 'Lăng kính khổng lồ hội tụ ánh sáng tinh khiết.', act: 'Thu hồi mảnh Lăng Kính Sáng', flavor: 'Lăng kính bảy sắc rực sáng không gian!', currency: 'treasureTokens' },
      { name: 'Vườn Hoa Thiên Đường Shaymin', emoji: '💐', x: 72, y: 74, kind: 'Điểm Ngắm Cảnh', pokeId: 492, desc: 'Khu vườn nổi ngập tràn hoa Gracidea giữa dải ngân hà.', act: 'Ngửi hương hoa vũ trụ', flavor: 'Hương hoa thơm dịu lan tỏa khắp tinh cầu!', currency: 'contestPoints' },
      { name: 'Bến Đỗ Tối Thượng Hall of Origin', emoji: '👑', x: 86, y: 18, kind: 'Thánh Địa', pokeId: 493, desc: 'Cầu thang pha lê chạm tới vùng ánh sáng Arceus.', act: 'Thổi sáo Azure Flute vinh danh', flavor: 'Ngàn sao băng đồng loạt tỏa sáng mừng nhà thám hiểm tối thượng!', currency: 'researchPoints' },
    ],
    relics: [
      { name: 'Bình Bụi Sao Ngân Hà', emoji: '✨', description: 'Mở khóa khi mở 3 tọa độ Ngân Hà Ultra Space.' },
      { name: 'Dải Lụa Điều Ước Jirachi', emoji: '🌠', description: 'Mở khóa khi mở 6 tọa độ Ngân Hà Ultra Space.' },
      { name: 'Sáo Pha Lê Azure Flute', emoji: '👑', description: 'Mở khóa khi mở đủ 8 tọa độ Ngân Hà Ultra Space.' },
    ],
  },
];

export const POKEMON_15_EXTRA_MAPS: PokemonStandaloneMapDef[] = RAW_MAP_BLUEPRINTS.map((bp) => ({
  id: bp.id,
  mapNumber: bp.mapNumber,
  name: bp.name,
  shortTitle: bp.shortTitle,
  district: 'Pokemon World',
  emoji: bp.emoji,
  regionBadge: bp.regionBadge,
  weather: bp.weather,
  recommendedLevel: bp.recommendedLevel,
  accentColor: bp.accentColor,
  mapGradient: bp.mapGradient,
  isDarkTheme: bp.isDarkTheme,
  tagline: bp.tagline,
  description: bp.description,
  featuredPokemonIds: bp.featuredPokemonIds,
  completionBadge: bp.completionBadge,
  spots: bp.spotSpecs.map((sp, idx) => ({
    id: `${bp.id}-spot-${idx + 1}`,
    code: `M${String(bp.mapNumber).padStart(2, '0')}-${idx + 1}`,
    name: sp.name,
    emoji: sp.emoji,
    x: sp.x,
    y: sp.y,
    kind: sp.kind,
    companionPokemonId: sp.pokeId,
    description: sp.desc,
    activityLabel: sp.act,
    flavorSuccess: sp.flavor,
    rewardCoins: 440 + idx * 35 + bp.mapNumber * 12,
    rewardExp: 360 + ((idx * 17 + bp.mapNumber * 5) % 41),
    pokeCurrency: sp.currency,
    pokeAmount: 320 + idx * 45,
  })),
  relics: [
    {
      id: `${bp.id}-relic-1`,
      name: bp.relics[0].name,
      emoji: bp.relics[0].emoji,
      unlockSpots: 3,
      description: bp.relics[0].description,
    },
    {
      id: `${bp.id}-relic-2`,
      name: bp.relics[1].name,
      emoji: bp.relics[1].emoji,
      unlockSpots: 6,
      description: bp.relics[1].description,
    },
    {
      id: `${bp.id}-relic-3`,
      name: bp.relics[2].name,
      emoji: bp.relics[2].emoji,
      unlockSpots: 8,
      description: bp.relics[2].description,
    },
  ],
}));

export const POKEMON_15_EXTRA_MAPS_BY_ID: Record<string, PokemonStandaloneMapDef> =
  Object.fromEntries(POKEMON_15_EXTRA_MAPS.map((m) => [m.id, m]));

export const POKEMON_15_MAPS_ENTERTAINMENT_LOCATIONS: EntertainmentLocation[] =
  POKEMON_15_EXTRA_MAPS.map((m) => ({
    id: m.id,
    name: m.name,
    district: 'Pokemon World',
    emoji: m.emoji,
    tagline: `${m.regionBadge} · 8 Tọa Độ 2D · 3 Báu Vật & Kết Bạn Pokémon Bản Địa`,
    description: m.description,
    activities: [
      'Khám phá 8 tọa độ bản đồ 2D',
      'Tìm & kết bạn Pokémon bản địa (Shiny)',
      'Thu thập 3 Báu Vật & Huy Hiệu Map',
    ],
    rewards: ['Dream', 'Candy', 'Star', 'PokéCoins', m.completionBadge],
    accentColor: m.accentColor,
    mode: 'pokemon-standalone-map',
    baseCoins: 460 + m.mapNumber * 15,
    baseExp: 360 + ((m.mapNumber * 7) % 41),
    dropPool: [],
  }));
