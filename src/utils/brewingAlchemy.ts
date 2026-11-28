import type {
  CustomBottomTopping,
  CustomCreamTop,
  CustomCupPattern,
  CustomCupShape,
  CustomCupSticker,
  CustomFloatingTopping,
  CustomLidCharm,
  CustomMilkTeaDesign,
  CustomMilkTeaEntry,
  CustomPourStyle,
  CustomSparkleEffect,
  CustomStrawStyle,
  InventoryItem,
  SweetEffectInfo,
} from '../types';
import {
  BOTTOM_TOPPING_OPTIONS,
  CREAM_TOP_OPTIONS,
  CUP_PATTERN_OPTIONS,
  CUP_SHAPE_OPTIONS,
  CUP_STICKER_OPTIONS,
  FLOATING_TOPPING_OPTIONS,
  LID_CHARM_OPTIONS,
  POUR_STYLE_OPTIONS,
  RIM_COLOR_OPTIONS,
  SPARKLE_EFFECT_OPTIONS,
  STRAW_COLOR_OPTIONS,
  STRAW_STYLE_OPTIONS,
  summarizeDesignSpecs,
  TEA_COLOR_PRESETS,
} from './customMilkTeaSvg';

export const SWEET_EFFECTS: SweetEffectInfo[] = [
  {
    id: 'cotton-sugar-rain',
    name: 'Cơn Mưa Đường Bông',
    emoji: '🍬',
    tagline: 'Ngọt tan nhẹ nhàng như kẹo bông gòn trên đầu lưỡi',
    description:
      'Mỗi khi lắc nhẹ ly trà, những hạt đường bông pastel li ti tan ra tạo lớp vị ngọt mềm dịu mát kéo dài.',
    auraColor: '#fbcfe8',
    particles: ['✦', '♡', '✿', '⋆'],
    bonusDream: 180,
    bonusCandy: 90,
    bonusStar: 65,
  },
  {
    id: 'moonlight-kiss',
    name: 'Nụ Hôn Trăng Bạc',
    emoji: '🌙',
    tagline: 'Ánh trăng êm dịu phủ lên tầng kem sữa mịn màng',
    description:
      'Hương trà thoảng mùi hoa đêm dịu dàng, khiến người thưởng thức cảm thấy bình yên và thư thái lạ thường.',
    auraColor: '#ddd6fe',
    particles: ['☾', '✦', '⋆', '✧'],
    bonusDream: 210,
    bonusCandy: 85,
    bonusStar: 95,
  },
  {
    id: 'sakura-breeze',
    name: 'Gió Xuân Anh Đào',
    emoji: '🌸',
    tagline: 'Cánh hoa hồng phấn khẽ xoay vòng trong tầng trà mát',
    description:
      'Hương hoa anh đào thanh khiết bung nở ngay ngụm đầu tiên, để lại dư vị ngọt thơm vương vấn mãi không thôi.',
    auraColor: '#fda4af',
    particles: ['✿', '❀', '♡', '✦'],
    bonusDream: 195,
    bonusCandy: 110,
    bonusStar: 70,
  },
  {
    id: 'honey-glow',
    name: 'Phép Màu Mật Ong Vàng',
    emoji: '🍯',
    tagline: 'Sắc mật ong ấm áp tỏa sáng lung linh dưới đáy ly',
    description:
      'Từng viên trân châu thấm đẫm mật ong hoa rừng ngọt ấm, nhân đôi niềm vui và tặng thêm một ly thưởng nữa!',
    auraColor: '#fde68a',
    particles: ['✦', '★', '✿', '⋆'],
    bonusDream: 220,
    bonusCandy: 95,
    bonusStar: 80,
    extraCup: true,
  },
  {
    id: 'pink-cloud-foam',
    name: 'Bọt Kem Mây Hồng',
    emoji: '☁️',
    tagline: 'Tầng kem bồng bềnh mềm xốp tựa ôm trọn một áng mây',
    description:
      'Lớp kem sữa đánh bông nhẹ tênh phủ kín mặt trà, tan ra vị béo thơm ngọt dịu cực kỳ gây nghiện.',
    auraColor: '#fce7f3',
    particles: ['☁', '♡', '✦', '⋆'],
    bonusDream: 175,
    bonusCandy: 120,
    bonusStar: 75,
  },
  {
    id: 'starlight-sugar-dust',
    name: 'Bụi Sao Đường Lấp Lánh',
    emoji: '✨',
    tagline: 'Hàng trăm đốm sáng ngọt ngào nhảy múa quanh thành ly',
    description:
      'Đường tinh tú vỡ nhẹ lách tách trên đầu lưỡi như bầu trời sao thu nhỏ, mang lại nguồn năng lượng rực rỡ.',
    auraColor: '#bae6fd',
    particles: ['✧', '✦', '★', '⋆'],
    bonusDream: 240,
    bonusCandy: 90,
    bonusStar: 125,
  },
  {
    id: 'warm-vanilla-hug',
    name: 'Cái Ôm Vani Ấm Áp',
    emoji: '🧸',
    tagline: 'Hương vani sữa bơ dịu ngọt xua tan mọi mệt mỏi',
    description:
      'Ngọt ấm vừa vặn như một buổi chiều cuộn tròn bên tách trà thơm và chiếc bánh quy vừa ra lò.',
    auraColor: '#fed7aa',
    particles: ['♡', '✦', '♪', '⋆'],
    bonusDream: 190,
    bonusCandy: 105,
    bonusStar: 80,
  },
  {
    id: 'strawberry-heartbeat',
    name: 'Nhịp Đập Kẹo Dâu',
    emoji: '🍓',
    tagline: 'Vị dâu tây chín mọng hòa kẹo sữa hồng ngọt lịm',
    description:
      'Chua ngọt tươi tắn đầy sức sống, mỗi ngụm trà đều khiến tâm trạng bừng sáng vui vẻ ngay lập tức.',
    auraColor: '#fecdd3',
    particles: ['♡', '✿', '✦', '♪'],
    bonusDream: 185,
    bonusCandy: 130,
    bonusStar: 70,
  },
  {
    id: 'caramel-symphony',
    name: 'Bản Giao Hưởng Caramel',
    emoji: '🍮',
    tagline: 'Vân đường cháy thơm lừng quyện sữa béo mượt mà',
    description:
      'Vị caramel nâu hổ phách sóng sánh hòa quyện hoàn hảo cùng cốt trà đậm đà, tặng thêm một ly đôi ngọt ngào!',
    auraColor: '#fcd34d',
    particles: ['♪', '✦', '⋆', '♡'],
    bonusDream: 230,
    bonusCandy: 100,
    bonusStar: 90,
    extraCup: true,
  },
  {
    id: 'snow-milk-whisper',
    name: 'Hơi Thở Sữa Tuyết',
    emoji: '❄️',
    tagline: 'Mát lành tinh khôi như bông tuyết ngọt tan trên môi',
    description:
      'Cảm giác mát lạnh thanh tao lan tỏa nhẹ nhàng, tôn bật mùi thơm nguyên bản của lá trà thượng hạng.',
    auraColor: '#cffafe',
    particles: ['❄', '✧', '✦', '⋆'],
    bonusDream: 200,
    bonusCandy: 85,
    bonusStar: 110,
  },
  {
    id: 'crystal-sugar-prism',
    name: 'Lăng Kính Đường Pha Lê',
    emoji: '💎',
    tagline: 'Ánh sắc cầu vồng trong trẻo phản chiếu qua từng lớp trà',
    description:
      'Sự kết hợp hiếm có tạo nên sắc nước trong veo lấp lánh như viên kẹo pha lê, mang lại may mắn bất ngờ.',
    auraColor: '#c4b5fd',
    particles: ['◇', '✦', '✧', '★'],
    bonusDream: 260,
    bonusCandy: 115,
    bonusStar: 130,
  },
  {
    id: 'midnight-tenderness',
    name: 'Chút Dịu Dàng Lúc Nửa Đêm',
    emoji: '🫐',
    tagline: 'Hậu vị ngọt êm sâu lắng dành riêng cho người thương',
    description:
      'Mùi hương ngọt dịu lan tỏa chậm rãi, lưu giữ trọn vẹn cảm giác ấm lòng và thân thương sau từng ngụm trà.',
    auraColor: '#e9d5ff',
    particles: ['♡', '☾', '✦', '✧'],
    bonusDream: 215,
    bonusCandy: 115,
    bonusStar: 105,
    extraCup: true,
  },
];

export interface StarterIngredientDef {
  id: string;
  name: string;
  emoji: string;
  rarity: InventoryItem['rarity'];
  description: string;
}

export const STARTER_BREWING_INGREDIENTS: StarterIngredientDef[] = [
  {
    id: 'brew-ing-oolong-moon',
    name: 'Lá Trà Ô Long Ánh Trăng',
    emoji: '🍃',
    rarity: 'Hiếm',
    description: 'Lá trà Ô Long hái sương đêm, thơm dịu thanh tao khi ủ cốt trà sữa.',
  },
  {
    id: 'brew-ing-pink-cloud-milk',
    name: 'Sữa Tươi Mây Hồng',
    emoji: '🥛',
    rarity: 'Thường',
    description: 'Sữa tươi béo mịn đánh nhẹ bọt mây hồng ngọt dịu.',
  },
  {
    id: 'brew-ing-honey-boba',
    name: 'Trân Châu Đường Đen Mật Ong',
    emoji: '🧋',
    rarity: 'Hiếm',
    description: 'Trân châu nấu chậm trong mật ong và đường nâu dẻo mềm óng ánh.',
  },
  {
    id: 'brew-ing-sakura-petal',
    name: 'Cánh Hoa Anh Đào Ướp Đường',
    emoji: '🌸',
    rarity: 'Sử Thi',
    description: 'Cánh hoa anh đào hồng phấn ướp mật ngọt thanh thơm ngát.',
  },
  {
    id: 'brew-ing-fresh-strawberry',
    name: 'Dâu Tây Sương Mai',
    emoji: '🍓',
    rarity: 'Thường',
    description: 'Dâu tây chín mọng hái sớm, tạo sắc hồng tươi và vị chua ngọt hài hòa.',
  },
  {
    id: 'brew-ing-uji-matcha',
    name: 'Bột Matcha Uji Thượng Hạng',
    emoji: '🍵',
    rarity: 'Hiếm',
    description: 'Bột trà xanh nghiền mịn màu xanh ngọc, thơm vị cốm non dịu ngọt.',
  },
  {
    id: 'brew-ing-taro-velvet',
    name: 'Khoai Môn Tím Nghiền Mịn',
    emoji: '🍠',
    rarity: 'Hiếm',
    description: 'Khoai môn tím dẻo bùi tạo sắc tím pastel mộng mơ cho ly trà.',
  },
  {
    id: 'brew-ing-star-sugar',
    name: 'Đường Tinh Tú Lấp Lánh',
    emoji: '⭐',
    rarity: 'Sử Thi',
    description: 'Tinh thể đường nhỏ hình ngôi sao mang vị ngọt thanh phát sáng dịu nhẹ.',
  },
  {
    id: 'brew-ing-cheese-cream',
    name: 'Kem Phô Mai Mặn Béo',
    emoji: '🧀',
    rarity: 'Hiếm',
    description: 'Lớp kem cheese sánh mịn cân bằng hoàn hảo với mọi loại cốt trà.',
  },
  {
    id: 'brew-ing-peach-nectar',
    name: 'Mật Đào Hoàng Hôn',
    emoji: '🍑',
    rarity: 'Hiếm',
    description: 'Nước cốt đào chín vàng óng thơm lừng vị trái cây nhiệt đới.',
  },
];

export function rollRandomSweetEffect(): SweetEffectInfo {
  const idx = Math.floor(Math.random() * SWEET_EFFECTS.length);
  return SWEET_EFFECTS[idx] || SWEET_EFFECTS[0];
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickHighestRarity(items: InventoryItem[]): InventoryItem['rarity'] {
  const hasMagic = items.some((i) => i.category === 'magic');
  const ranks: Record<InventoryItem['rarity'], number> = {
    Thường: 1,
    Hiếm: 2,
    'Sử Thi': 3,
    'Huyền Thoại': 4,
  };
  let maxRank = items.reduce((m, it) => Math.max(m, ranks[it.rarity] || 1), 1);
  if (hasMagic || items.length >= 4) {
    maxRank = Math.min(4, maxRank + 1);
  }
  if (maxRank >= 4) return 'Huyền Thoại';
  if (maxRank === 3) return 'Sử Thi';
  return 'Hiếm';
}

interface PaletteMatch {
  top: string;
  bottom: string;
  rim: string;
  straw: string;
  teaBase: string;
  flavorHint: string;
  titlePrefix: string;
  cupShape?: CustomCupShape;
  pourStyle?: CustomPourStyle;
  bottomTopping?: CustomBottomTopping;
  creamTop?: CustomCreamTop;
  floating?: CustomFloatingTopping;
  lidCharm?: CustomLidCharm;
  sticker?: CustomCupSticker;
  sparkle?: CustomSparkleEffect;
  pattern?: CustomCupPattern;
}

const KEYWORD_THEMES: Array<{ keywords: string[]; match: PaletteMatch }> = [
  {
    keywords: ['anh đào', 'sakura', 'hoa đào', 'hoa hồng', 'cánh hoa'],
    match: {
      top: '#fbcfe8',
      bottom: '#f9a8d4',
      rim: '#db2777',
      straw: '#f472b6',
      teaBase: 'Trà Sữa Hoa Anh Đào Ủ Mật',
      flavorHint: 'thơm dịu cánh hoa anh đào và sữa mây hồng',
      titlePrefix: 'Trà Sữa Anh Đào',
      cupShape: 'cat-ears',
      bottomTopping: 'pink-boba',
      creamTop: 'strawberry-whip',
      floating: 'sakura-petals',
      lidCharm: 'ribbon-bow',
      sparkle: 'falling-petals',
      pattern: 'sakura',
    },
  },
  {
    keywords: ['dâu', 'berry', 'cherry', 'nho đỏ', 'việt quất'],
    match: {
      top: '#fda4af',
      bottom: '#fff1f2',
      rim: '#db2777',
      straw: '#fb7185',
      teaBase: 'Sữa Tươi Dâu Tây Nghiền Mịn',
      flavorHint: 'chua ngọt dâu chín hòa quyện kem tươi béo nhẹ',
      titlePrefix: 'Trà Sữa Dâu Ngọt',
      cupShape: 'chubby',
      bottomTopping: 'pink-boba',
      creamTop: 'strawberry-whip',
      floating: 'strawberry-slices',
      lidCharm: 'strawberry-crown',
      sticker: 'fairy-heart',
      pattern: 'hearts',
    },
  },
  {
    keywords: ['matcha', 'trà xanh', 'lá trà', 'bạc hà', 'mint', 'cốm'],
    match: {
      top: '#6ee7b7',
      bottom: '#fef3c7',
      rim: '#0d9488',
      straw: '#34d399',
      teaBase: 'Matcha Uji & Trà Xanh Sữa Tươi',
      flavorHint: 'thanh mát hương trà xanh cốm non và hậu vị béo dịu',
      titlePrefix: 'Matcha Mây Xanh',
      cupShape: 'tall-royal',
      pourStyle: 'two-tone',
      bottomTopping: 'red-bean',
      creamTop: 'matcha-whip',
      floating: 'ice-cubes',
      pattern: 'bubbles',
    },
  },
  {
    keywords: ['khoai môn', 'tím', 'oải hương', 'lavender', 'ma thuật', 'phép', 'magic', 'ngân hà', 'vũ trụ'],
    match: {
      top: '#c084fc',
      bottom: '#ddd6fe',
      rim: '#7c3aed',
      straw: '#a78bfa',
      teaBase: 'Trà Sữa Khoai Môn & Hoa Oải Hương Tinh Tú',
      flavorHint: 'béo thơm khoai môn tím quyện chút phép màu ngọt ngào',
      titlePrefix: 'Trà Sữa Tinh Tú',
      cupShape: 'crystal',
      pourStyle: 'cloud-swirl',
      bottomTopping: 'star-boba',
      creamTop: 'sky-cloud',
      floating: 'glowing-stars',
      lidCharm: 'crescent-moon',
      sticker: 'moon-star',
      sparkle: 'shooting-stars',
      pattern: 'clouds-moon',
    },
  },
  {
    keywords: ['mật ong', 'đường đen', 'caramel', 'trân châu', 'gấu', 'nâu', 'cacao', 'socola', 'chocolate', 'cà phê'],
    match: {
      top: '#fef3c7',
      bottom: '#d97706',
      rim: '#6b3e26',
      straw: '#fbbf24',
      teaBase: 'Hồng Trà Đường Đen & Mật Ong Hoàng Kim',
      flavorHint: 'đậm vị đường đen caramel cháy nhẹ và sữa tươi mát béo',
      titlePrefix: 'Trà Sữa Mật Ong',
      cupShape: 'bear-bottle',
      pourStyle: 'tiger-stripe',
      bottomTopping: 'black-boba',
      creamTop: 'cheese-foam',
      lidCharm: 'crown',
      sticker: 'bear-face',
      sparkle: 'moon-dust',
    },
  },
  {
    keywords: ['đào', 'xoài', 'cam', 'chanh', 'vàng', 'hướng dương', 'nắng'],
    match: {
      top: '#fb923c',
      bottom: '#fef08a',
      rim: '#b45309',
      straw: '#fbbf24',
      teaBase: 'Trà Ô Long Đào Xoài Mật Hoa',
      flavorHint: 'tươi mát vị đào chín mọng và hương trà thanh tao',
      titlePrefix: 'Trà Sữa Đào Nắng',
      cupShape: 'dome',
      bottomTopping: 'golden-boba',
      creamTop: 'cheese-foam',
      floating: 'peach-slices',
      sticker: 'sunflower',
      sparkle: 'pastel-bubbles',
    },
  },
  {
    keywords: ['biển', 'cá', 'thủy', 'băng', 'tuyết', 'xanh', 'mây', 'trăng', 'sao'],
    match: {
      top: '#60a5fa',
      bottom: '#e0f2fe',
      rim: '#2563eb',
      straw: '#60a5fa',
      teaBase: 'Trà Hoa Đậu Biếc & Sữa Mây Biển Xanh',
      flavorHint: 'mát lạnh vị sữa mây và đậu biếc thanh khiết',
      titlePrefix: 'Trà Sữa Mây Biển',
      cupShape: 'crystal',
      pourStyle: 'cloud-swirl',
      bottomTopping: 'coconut-jelly',
      creamTop: 'sky-cloud',
      floating: 'cotton-clouds',
      lidCharm: 'angel-wings',
      sparkle: 'shooting-stars',
      pattern: 'bubbles',
    },
  },
];

const POETIC_SUFFIXES = [
  'Ánh Trăng',
  'Mộng Mơ',
  'Ngọt Lịm',
  'Pha Lê',
  'Hòa Quyện',
  'Tinh Tú',
  'Bồng Bềnh',
  'Kỳ Diệu',
  'Mật Mây',
  'Nhiệm Màu',
];

const PAIRING_TIPS = [
  'Bánh Macaron Kem Bơ & Bánh Quy Bơ Sữa',
  'Bánh Mochi Kem Tươi & Tart Trái Cây',
  'Bánh Bông Lan Trứng Muối & Croissant Bơ',
  'Bánh Crepe Nghìn Lớp & Pudding Caramel',
  'Bánh Shortcake Dâu Tây & Kẹo Đường Sao',
];

export function synthesizeRecipeFromItems(params: {
  selectedItems: InventoryItem[];
  customName?: string;
  creatorName?: string;
  nextDrinkNumber: number;
}): { entry: CustomMilkTeaEntry; sweetEffect: SweetEffectInfo } {
  const { selectedItems, customName, creatorName, nextDrinkNumber } = params;
  const sweetEffect = rollRandomSweetEffect();
  const combinedText = selectedItems
    .map((it) => `${it.name} ${it.description}`)
    .join(' ')
    .toLowerCase();

  const matchedThemes = KEYWORD_THEMES.filter((t) =>
    t.keywords.some((kw) => combinedText.includes(kw))
  ).map((t) => t.match);

  const primary = matchedThemes[0];
  const secondary = matchedThemes[1];
  const fallbackTea = pickRandom(TEA_COLOR_PRESETS);

  const liquidTopColor = primary?.top || fallbackTea.top;
  const liquidBottomColor = secondary?.bottom || primary?.bottom || fallbackTea.bottom;
  const rimColor = primary?.rim || pickRandom(RIM_COLOR_OPTIONS).hex;
  const strawColor = secondary?.straw || primary?.straw || pickRandom(STRAW_COLOR_OPTIONS).hex;

  const cupShape: CustomCupShape =
    primary?.cupShape ||
    (selectedItems.some((i) => i.category === 'magic')
      ? 'crystal'
      : pickRandom(CUP_SHAPE_OPTIONS).id);

  const pattern: CustomCupPattern =
    primary?.pattern || secondary?.pattern || pickRandom(CUP_PATTERN_OPTIONS).id;

  const strawStyle: CustomStrawStyle = selectedItems.some((i) => i.category === 'magic')
    ? pickRandom(['star-top', 'heart-top', 'crystal'] as CustomStrawStyle[])
    : pickRandom(STRAW_STYLE_OPTIONS).id;

  const pourStyle: CustomPourStyle =
    primary?.pourStyle || pickRandom(POUR_STYLE_OPTIONS).id;

  const bottomTopping: CustomBottomTopping =
    primary?.bottomTopping ||
    pickRandom(BOTTOM_TOPPING_OPTIONS.filter((o) => o.id !== 'none')).id;

  const creamTop: CustomCreamTop =
    secondary?.creamTop ||
    primary?.creamTop ||
    pickRandom(CREAM_TOP_OPTIONS.filter((o) => o.id !== 'none')).id;

  const floatingSet = new Set<CustomFloatingTopping>();
  if (primary?.floating) floatingSet.add(primary.floating);
  if (secondary?.floating) floatingSet.add(secondary.floating);
  while (floatingSet.size < 2) {
    floatingSet.add(pickRandom(FLOATING_TOPPING_OPTIONS).id);
  }
  const floatingToppings = Array.from(floatingSet).slice(0, 3);

  const lidCharm: CustomLidCharm =
    primary?.lidCharm ||
    pickRandom(LID_CHARM_OPTIONS.filter((o) => o.id !== 'none')).id;

  const cupSticker: CustomCupSticker =
    secondary?.sticker ||
    primary?.sticker ||
    pickRandom(CUP_STICKER_OPTIONS.filter((o) => o.id !== 'none')).id;

  const sparkleEffect: CustomSparkleEffect =
    primary?.sparkle ||
    pickRandom(SPARKLE_EFFECT_OPTIONS.filter((o) => o.id !== 'none')).id;

  const design: CustomMilkTeaDesign = {
    cupShape,
    rimColor,
    pattern,
    strawStyle,
    strawColor,
    liquidTopColor,
    liquidBottomColor,
    pourStyle,
    bottomTopping,
    creamTop,
    floatingToppings,
    lidCharm,
    cupSticker,
    sparkleEffect,
  };

  const specs = summarizeDesignSpecs(design);
  const rarity = pickHighestRarity(selectedItems);

  const cleanCustomName = customName?.trim();
  const autoName = `${primary?.titlePrefix || 'Trà Sữa Phối Vị'} ${pickRandom(POETIC_SUFFIXES)}`;
  const finalName = cleanCustomName || autoName;

  const ingredientListNames = selectedItems.map((i) => i.name);
  const uniqueNames = Array.from(new Set(ingredientListNames));
  const teaBase =
    primary?.teaBase ||
    `${fallbackTea.teaBase} phối cùng ${uniqueNames[0] || 'nguyên liệu đặc biệt'}`;

  const flavorProfile = primary
    ? `${primary.flavorHint.charAt(0).toUpperCase()}${primary.flavorHint.slice(1)} · Hiệu ứng ${sweetEffect.name}`
    : `Vị trà sữa sáng tạo hòa quyện từ ${uniqueNames.slice(0, 2).join(' & ')} · ${sweetEffect.name}`;

  const caloriesNum =
    265 +
    selectedItems.length * 14 +
    (bottomTopping !== 'none' ? 45 : 0) +
    (creamTop !== 'none' ? 50 : 0);

  const drinkId = `brew-boba-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const entry: CustomMilkTeaEntry = {
    id: drinkId,
    number: nextDrinkNumber,
    name: finalName,
    subtitle: `Brewing Room Formula · ${sweetEffect.name}`,
    teaBase,
    flavorProfile,
    toppings: [
      ...specs.toppingsList,
      `Hiệu ứng ngọt ngào: ${sweetEffect.emoji} ${sweetEffect.name}`,
    ],
    sweetness: 'Ngọt dịu cân bằng (60%)',
    volume: '650ml (Size L)',
    calories: `~${caloriesNum} kcal`,
    temperature: 'Đá vừa mát lạnh',
    strawStyle: `${specs.strawLabel} · ${specs.cupShapeLabel}`,
    pairingTip: pickRandom(PAIRING_TIPS),
    story: `Công thức độc quyền được kết hợp tại Phòng Pha Chế từ ${uniqueNames.join(', ')}. Ly mang hiệu ứng ngọt ngào "${sweetEffect.name}" — ${sweetEffect.description}`,
    rarity,
    accentTint: sweetEffect.auraColor || liquidTopColor,
    creatorName: creatorName?.trim() || 'Chủ Tiệm & Khách Quý',
    createdAt: Date.now(),
    design,
    sweetEffect,
    combinedIngredients: selectedItems.map((it) => ({
      id: it.id,
      name: it.name,
      emoji: it.emoji,
    })),
    craftedInBrewingRoom: true,
  };

  return { entry, sweetEffect };
}
