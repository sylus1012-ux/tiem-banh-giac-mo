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
} from '../types';
import type { MilkTeaDrink } from '../data/milkTeaData';

export interface DesignOption<T extends string> {
  id: T;
  label: string;
  desc: string;
  swatch?: string;
}

export interface ResearchPreset {
  id: string;
  name: string;
  suggestedTitle: string;
  subtitle: string;
  teaBase: string;
  flavorProfile: string;
  pairingTip: string;
  story: string;
  rarity: InventoryItem['rarity'];
  design: CustomMilkTeaDesign;
}

export const CUP_SHAPE_OPTIONS: DesignOption<CustomCupShape>[] = [
  { id: 'dome', label: 'Ly Nắp Cầu Classic', desc: 'Dáng nắp vòm trong suốt kinh điển, khoe trọn topping' },
  { id: 'cat-ears', label: 'Ly Tai Mèo Kawaii', desc: 'Nắp vòm đính đôi tai mèo hồng xinh xắn siêu cưng' },
  { id: 'bear-bottle', label: 'Bình Gấu Bông', desc: 'Dáng bình gấu bầu bĩnh với hai tai gấu tròn mềm mại' },
  { id: 'crystal', label: 'Ly Pha Lê Kim Cương', desc: 'Thân ly vát cạnh pha lê lấp lánh ánh sáng' },
  { id: 'tall-royal', label: 'Ly Cao Hoàng Gia', desc: 'Thân ly thon dài thanh lịch tôn tầng trà hai sắc' },
  { id: 'chubby', label: 'Ly Bầu Tròn Cute', desc: 'Thân ly tròn đầy dễ thương, cực hợp trân châu đầy ắp' },
];

export const RIM_COLOR_OPTIONS: Array<{ hex: string; label: string }> = [
  { hex: '#7c3aed', label: 'Tím Ánh Trăng' },
  { hex: '#db2777', label: 'Hồng Dâu Phấn' },
  { hex: '#2563eb', label: 'Lam Ngân Hà' },
  { hex: '#0d9488', label: 'Ngọc Bích Mint' },
  { hex: '#b45309', label: 'Vàng Hoàng Kim' },
  { hex: '#6b3e26', label: 'Nâu Ca-Cao' },
];

export const CUP_PATTERN_OPTIONS: DesignOption<CustomCupPattern>[] = [
  { id: 'none', label: 'Trong suốt trơn', desc: 'Khoe trọn sắc trà và topping bên trong' },
  { id: 'clouds-moon', label: 'Mây Trăng & Chòm Sao', desc: 'Họa tiết chòm sao và mây bay mộng mơ' },
  { id: 'sakura', label: 'Hoa Anh Đào Bay', desc: 'Vân cánh hoa anh đào mềm mại quanh thân ly' },
  { id: 'hearts', label: 'Trái Tim Ngọt Ngào', desc: 'Hàng trái tim nhỏ xinh lấp lánh trên thân ly' },
  { id: 'bubbles', label: 'Bong Bóng Đại Dương', desc: 'Bong bóng pha lê nổi nhẹ mát mắt' },
  { id: 'gingham', label: 'Viền Caro Pastel', desc: 'Dải băng caro kawaii ôm quanh thành ly' },
];

export const STRAW_STYLE_OPTIONS: DesignOption<CustomStrawStyle>[] = [
  { id: 'classic', label: 'Ống hút thẳng Pastel', desc: 'Ống hút trân châu bản to bo tròn mượt mà' },
  { id: 'striped', label: 'Ống hút sọc kẹo', desc: 'Họa tiết sọc xoắn ngọt ngào như kẹo gậy' },
  { id: 'crystal', label: 'Ống hút pha lê', desc: 'Trong suốt ánh sao sang trọng' },
  { id: 'heart-top', label: 'Ống hút nơ trái tim', desc: 'Đính charm trái tim ngay cổ ống hút' },
  { id: 'star-top', label: 'Ống hút sao băng', desc: 'Đính ngôi sao vàng nhỏ tỏa sáng' },
];

export const STRAW_COLOR_OPTIONS: Array<{ hex: string; label: string }> = [
  { hex: '#f472b6', label: 'Hồng Dâu' },
  { hex: '#a78bfa', label: 'Tím Oải Hương' },
  { hex: '#60a5fa', label: 'Xanh Bầu Trời' },
  { hex: '#34d399', label: 'Xanh Bạc Hà' },
  { hex: '#fbbf24', label: 'Vàng Mật Ong' },
  { hex: '#fb7185', label: 'Đỏ Cherry' },
];

export const POUR_STYLE_OPTIONS: DesignOption<CustomPourStyle>[] = [
  { id: 'smooth-gradient', label: 'Gradient Chuyển Sắc', desc: 'Hai tầng trà hòa quyện mượt mà tự nhiên' },
  { id: 'two-tone', label: 'Phân 2 Tầng Sắc Nét', desc: 'Lớp trà trên và lớp sữa dưới tách tầng nghệ thuật' },
  { id: 'tiger-stripe', label: 'Vân Đường Đen Hổ Phách', desc: 'Vệt siro đường nâu sóng sánh bám quanh thành ly' },
  { id: 'cloud-swirl', label: 'Sữa Mây Xoáy Bồng Bềnh', desc: 'Làn sữa trắng xoáy nhẹ tạo hiệu ứng bầu trời mây' },
];

export const TEA_COLOR_PRESETS: Array<{
  label: string;
  top: string;
  bottom: string;
  teaBase: string;
}> = [
  { label: 'Anh Đào Ngân Hà', top: '#f9a8d4', bottom: '#c4b5fd', teaBase: 'Trà Sữa Hoa Anh Đào & Oải Hương' },
  { label: 'Dâu Tây Sữa Tươi', top: '#fda4af', bottom: '#fff1f2', teaBase: 'Sữa Tươi Dâu Tây Nghiền Tươi' },
  { label: 'Matcha Kem Sữa', top: '#6ee7b7', bottom: '#fef3c7', teaBase: 'Matcha Uji Nhật Bản & Sữa Tươi' },
  { label: 'Khoai Môn Tím Mộng', top: '#c084fc', bottom: '#f3e8ff', teaBase: 'Trà Sữa Khoai Môn Nghiền Mịn' },
  { label: 'Hồng Trà Đường Đen', top: '#d97706', bottom: '#fde68a', teaBase: 'Hồng Trà Assam & Đường Đen Okinawa' },
  { label: 'Hoa Đậu Biếc Biển Sao', top: '#60a5fa', bottom: '#ddd6fe', teaBase: 'Trà Hoa Đậu Biếc & Sữa Mây Xanh' },
  { label: 'Xoài Đào Hoàng Hôn', top: '#fb923c', bottom: '#fef08a', teaBase: 'Trà Ô Long Đào Xoài Nhiệt Đới' },
  { label: 'Ca-Cao Kem Bạc Hà', top: '#92400e', bottom: '#a7f3d0', teaBase: 'Ca-Cao Bỉ Đậm Đà & Bạc Hà Mát Lạnh' },
];

export const BOTTOM_TOPPING_OPTIONS: DesignOption<CustomBottomTopping>[] = [
  { id: 'black-boba', label: 'Trân châu đường đen', desc: 'Hạt trân châu dẻo mềm óng ánh vị đường nâu', swatch: '#3b1f1a' },
  { id: 'golden-boba', label: 'Trân châu hoàng kim', desc: 'Hạt trân châu mật ong vàng trong ngọt thanh', swatch: '#f59e0b' },
  { id: 'pink-boba', label: 'Trân châu ngọc trai hồng', desc: 'Hạt trân châu vị dâu anh đào căng mọng', swatch: '#f472b6' },
  { id: 'star-boba', label: 'Trân châu tinh tú', desc: 'Hạt trân châu xanh tím chứa ngôi sao vàng bên trong', swatch: '#6366f1' },
  { id: 'coconut-jelly', label: 'Thạch dừa pha lê', desc: 'Viên thạch vuông trong suốt giòn mát sần sật', swatch: '#e0f2fe' },
  { id: 'egg-pudding', label: 'Pudding trứng vàng', desc: 'Lớp pudding béo mịn tan chảy nơi đáy ly', swatch: '#fde047' },
  { id: 'red-bean', label: 'Đậu đỏ hầm ngọt', desc: 'Hạt đậu đỏ ninh mềm thơm bùi chuẩn Nhật', swatch: '#9f1239' },
  { id: 'none', label: 'Không topping đáy', desc: 'Giữ đáy ly trong veo tinh giản' },
];

export const CREAM_TOP_OPTIONS: DesignOption<CustomCreamTop>[] = [
  { id: 'cheese-foam', label: 'Kem Cheese Mặn Béo', desc: 'Lớp milkfoam phô mai trắng ngà sánh mịn', swatch: '#fffbeb' },
  { id: 'strawberry-whip', label: 'Kem Xoắn Dâu Hồng', desc: 'Chóp kem tươi xoắn ốc vị dâu tây pastel', swatch: '#fbcfe8' },
  { id: 'sky-cloud', label: 'Kem Mây Xanh Biếc', desc: 'Lớp kem bồng bềnh sắc trời xanh dịu nhẹ', swatch: '#bae6fd' },
  { id: 'matcha-whip', label: 'Kem Matcha Mịn', desc: 'Chóp kem trà xanh thơm nhẹ vị cốm', swatch: '#bbf7d0' },
  { id: 'none', label: 'Không lớp kem', desc: 'Giữ bề mặt trà thoáng nhẹ thanh mát' },
];

export const FLOATING_TOPPING_OPTIONS: DesignOption<CustomFloatingTopping>[] = [
  { id: 'sakura-petals', label: 'Cánh hoa anh đào', desc: 'Cánh hoa hồng lơ lửng dịu dàng trong trà' },
  { id: 'cotton-clouds', label: 'Mây kẹo bông', desc: 'Những đám mây trắng hồng bồng bềnh' },
  { id: 'strawberry-slices', label: 'Lát dâu tây tươi', desc: 'Lát dâu đỏ mọng nổi bật trên nền sữa' },
  { id: 'peach-slices', label: 'Lát đào cam tươi', desc: 'Miếng đào mọng nước tươi mát' },
  { id: 'ice-cubes', label: 'Viên đá pha lê', desc: 'Viên đá trong suốt lấp lánh mát lạnh' },
  { id: 'glowing-stars', label: 'Bóng sao phát sáng', desc: 'Những ngôi sao vàng nhỏ tỏa sáng trong ly' },
];

export const LID_CHARM_OPTIONS: DesignOption<CustomLidCharm>[] = [
  { id: 'ribbon-bow', label: 'Nơ ruy-băng lụa', desc: 'Chiếc nơ xinh thắt ngay vành nắp ly' },
  { id: 'crown', label: 'Vương miện mini', desc: 'Vương miện vàng nhỏ lấp lánh trên đỉnh nắp' },
  { id: 'angel-wings', label: 'Cánh thiên thần', desc: 'Đôi cánh trắng nhỏ xinh hai bên nắp ly' },
  { id: 'crescent-moon', label: 'Vầng trăng lưỡi liềm', desc: 'Mặt trăng vàng dịu dàng ôm lấy nắp vòm' },
  { id: 'strawberry-crown', label: 'Dâu tây đính đỉnh', desc: 'Trái dâu chín mọng kèm lá xanh trên nắp' },
  { id: 'none', label: 'Không charm nắp', desc: 'Giữ dáng nắp tinh gọn tự nhiên' },
];

export const CUP_STICKER_OPTIONS: DesignOption<CustomCupSticker>[] = [
  { id: 'bear-face', label: 'Mặt gấu mỉm cười', desc: 'Sticker mặt bé gấu má hồng cực đáng yêu' },
  { id: 'cat-wink', label: 'Mèo con nháy mắt', desc: 'Sticker bé mèo nháy mắt tinh nghịch' },
  { id: 'fairy-heart', label: 'Trái tim cánh tiên', desc: 'Huy hiệu trái tim có cánh lấp lánh' },
  { id: 'moon-star', label: 'Biểu tượng Trăng Sao', desc: 'Huy hiệu nhật nguyệt tinh tế' },
  { id: 'sunflower', label: 'Hoa hướng dương', desc: 'Bông hướng dương vàng tươi rạng rỡ' },
  { id: 'none', label: 'Không dán sticker', desc: 'Để trống mặt trước ly' },
];

export const SPARKLE_EFFECT_OPTIONS: DesignOption<CustomSparkleEffect>[] = [
  { id: 'shooting-stars', label: 'Sao băng lấp lánh', desc: 'Những tia sao sáng bao quanh ly trà' },
  { id: 'pastel-bubbles', label: 'Bong bóng pastel', desc: 'Hạt bong bóng tròn nhiều màu nhẹ nhàng' },
  { id: 'falling-petals', label: 'Cánh hoa rơi', desc: 'Cánh hoa hồng bay nhẹ quanh ly' },
  { id: 'moon-dust', label: 'Bụi tiên ánh trăng', desc: 'Hạt bụi sao lung linh quanh viền ly' },
  { id: 'none', label: 'Không hiệu ứng ngoài', desc: 'Giữ viền ly gọn gàng tuyệt đối' },
];

export const RESEARCH_PRESETS: ResearchPreset[] = [
  {
    id: 'preset-sakura-dream',
    name: 'Hương Anh Đào Mộng Mơ',
    suggestedTitle: 'Trà Sữa Anh Đào Ánh Trăng',
    subtitle: 'Moonlit Sakura Cream Tea',
    teaBase: 'Trà Sữa Hoa Anh Đào & Sữa Tươi Kem Mây',
    flavorProfile: 'Thơm dịu cánh hoa anh đào, béo mịn kem dâu, ngọt thanh hậu vị',
    pairingTip: 'Bánh Macaron Anh Đào & Mochi Kem Dâu',
    story: 'Công thức lấy cảm hứng từ khu vườn anh đào dưới ánh trăng rằm, nơi từng cánh hoa rơi nhẹ xuống lớp kem dâu mịn màng.',
    rarity: 'Sử Thi',
    design: {
      cupShape: 'cat-ears',
      rimColor: '#db2777',
      pattern: 'sakura',
      strawStyle: 'heart-top',
      strawColor: '#f472b6',
      liquidTopColor: '#fbcfe8',
      liquidBottomColor: '#c4b5fd',
      pourStyle: 'smooth-gradient',
      bottomTopping: 'pink-boba',
      creamTop: 'strawberry-whip',
      floatingToppings: ['sakura-petals', 'glowing-stars'],
      lidCharm: 'ribbon-bow',
      cupSticker: 'cat-wink',
      sparkleEffect: 'falling-petals',
    },
  },
  {
    id: 'preset-galaxy-star',
    name: 'Hương Ngân Hà Tinh Tú',
    suggestedTitle: 'Trà Sữa Ngân Hà Pha Lê',
    subtitle: 'Crystal Starlight Galaxy Tea',
    teaBase: 'Trà Hoa Đậu Biếc & Khoai Môn Sữa Mây',
    flavorProfile: 'Thanh mát vị hoa đậu biếc, béo nhẹ sữa mây và trân châu tinh tú dai mềm',
    pairingTip: 'Bánh Quy Sao Băng & Tart Việt Quất',
    story: 'Bầu trời đêm lấp lánh được thu nhỏ trong chiếc ly pha lê trong veo, nổi bật với lớp mây kẹo bông và trân châu tinh tú.',
    rarity: 'Huyền Thoại',
    design: {
      cupShape: 'crystal',
      rimColor: '#7c3aed',
      pattern: 'clouds-moon',
      strawStyle: 'star-top',
      strawColor: '#a78bfa',
      liquidTopColor: '#818cf8',
      liquidBottomColor: '#ddd6fe',
      pourStyle: 'cloud-swirl',
      bottomTopping: 'star-boba',
      creamTop: 'sky-cloud',
      floatingToppings: ['cotton-clouds', 'glowing-stars'],
      lidCharm: 'crescent-moon',
      cupSticker: 'moon-star',
      sparkleEffect: 'shooting-stars',
    },
  },
  {
    id: 'preset-bear-boba',
    name: 'Hương Gấu Đường Đen',
    suggestedTitle: 'Sữa Tươi Trân Châu Gấu Mật Ong',
    subtitle: 'Honey Bear Tiger Milk Tea',
    teaBase: 'Sữa Tươi Thanh Trùng & Đường Đen Okinawa',
    flavorProfile: 'Đậm vị đường đen caramel cháy nhẹ, quyện sữa tươi mát béo cùng pudding trứng',
    pairingTip: 'Bánh Bông Lan Trứng Muối & Croissant Bơ',
    story: 'Chiếc bình gấu bầu bĩnh ôm trọn dòng đường đen hổ phách sóng sánh và lớp pudding trứng mềm tan ngọt lịm.',
    rarity: 'Sử Thi',
    design: {
      cupShape: 'bear-bottle',
      rimColor: '#6b3e26',
      pattern: 'hearts',
      strawStyle: 'striped',
      strawColor: '#fbbf24',
      liquidTopColor: '#fef3c7',
      liquidBottomColor: '#d97706',
      pourStyle: 'tiger-stripe',
      bottomTopping: 'black-boba',
      creamTop: 'cheese-foam',
      floatingToppings: ['ice-cubes'],
      lidCharm: 'crown',
      cupSticker: 'bear-face',
      sparkleEffect: 'moon-dust',
    },
  },
  {
    id: 'preset-matcha-garden',
    name: 'Hương Matcha Vườn Sương',
    suggestedTitle: 'Matcha Đậu Đỏ Kem Phô Mai',
    subtitle: 'Uji Matcha Cloud Latte',
    teaBase: 'Matcha Uji Thượng Hạng & Sữa Tươi Kem Cheese',
    flavorProfile: 'Đậm hương trà xanh cốm non, hậu ngọt bùi đậu đỏ và kem cheese mặn béo',
    pairingTip: 'Bánh Dorayaki Nhân Kem & Nama Matcha',
    story: 'Lớp matcha xanh ngọc phân tầng tinh tế trên nền sữa béo, kết hợp đậu đỏ ninh mềm và những viên đá pha lê mát lạnh.',
    rarity: 'Hiếm',
    design: {
      cupShape: 'tall-royal',
      rimColor: '#0d9488',
      pattern: 'bubbles',
      strawStyle: 'crystal',
      strawColor: '#34d399',
      liquidTopColor: '#34d399',
      liquidBottomColor: '#fef9c3',
      pourStyle: 'two-tone',
      bottomTopping: 'red-bean',
      creamTop: 'matcha-whip',
      floatingToppings: ['ice-cubes', 'cotton-clouds'],
      lidCharm: 'angel-wings',
      cupSticker: 'sunflower',
      sparkleEffect: 'pastel-bubbles',
    },
  },
  {
    id: 'preset-berry-chubby',
    name: 'Hương Dâu Đào Ngọt Lịm',
    suggestedTitle: 'Trà Sữa Dâu Đào Kem Tươi',
    subtitle: 'Berry Peach Chubby Parfait',
    teaBase: 'Trà Ô Long Đào & Sữa Dâu Tây Nghiền',
    flavorProfile: 'Chua ngọt tươi tắn từ lát dâu đào chín mọng, hòa cùng thạch dừa giòn sần sật',
    pairingTip: 'Bánh Shortcake Dâu Tây & Tart Đào',
    story: 'Chiếc ly bầu tròn tràn ngập sắc hồng cam tươi rực rỡ, đính trái dâu mọng trên nắp và ngập tràn lát trái cây tươi.',
    rarity: 'Hiếm',
    design: {
      cupShape: 'chubby',
      rimColor: '#db2777',
      pattern: 'gingham',
      strawStyle: 'classic',
      strawColor: '#fb7185',
      liquidTopColor: '#fda4af',
      liquidBottomColor: '#fed7aa',
      pourStyle: 'smooth-gradient',
      bottomTopping: 'coconut-jelly',
      creamTop: 'strawberry-whip',
      floatingToppings: ['strawberry-slices', 'peach-slices'],
      lidCharm: 'strawberry-crown',
      cupSticker: 'fairy-heart',
      sparkleEffect: 'pastel-bubbles',
    },
  },
];

export const DEFAULT_CUSTOM_DESIGN: CustomMilkTeaDesign = {
  ...RESEARCH_PRESETS[0].design,
  floatingToppings: [...RESEARCH_PRESETS[0].design.floatingToppings],
};

function sanitizeHex(color: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : fallback;
}

interface CupGeometry {
  bodyPath: string;
  liquidClipPath: string;
  rimY: number;
  rimLeftX: number;
  rimRightX: number;
  bottomY: number;
  bottomLeftX: number;
  bottomRightX: number;
  lidSvg: (rim: string) => string;
  bodyHighlightPath: string;
  liquidTopY: number;
}

function getCupGeometry(shape: CustomCupShape): CupGeometry {
  switch (shape) {
    case 'cat-ears':
      return {
        bodyPath: 'M 76 146 L 94 316 Q 97 336 120 338 L 200 338 Q 223 336 226 316 L 244 146 Z',
        liquidClipPath: 'M 81 154 L 98 313 Q 100 330 120 332 L 200 332 Q 220 330 222 313 L 239 154 Z',
        rimY: 146,
        rimLeftX: 70,
        rimRightX: 250,
        bottomY: 332,
        bottomLeftX: 102,
        bottomRightX: 218,
        liquidTopY: 172,
        bodyHighlightPath: 'M 94 166 L 107 308',
        lidSvg: (rim) => `
          <path d="M 80 144 C 82 90 116 74 160 74 C 204 74 238 90 240 144 Z" fill="rgba(255,255,255,0.48)" stroke="${rim}" stroke-width="4.5" stroke-linejoin="round"/>
          <!-- Cute Cat Ears on Dome -->
          <path d="M 94 98 L 88 58 Q 92 52 100 57 L 128 80 Z" fill="rgba(255,245,250,0.9)" stroke="${rim}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M 97 90 L 94 67 L 116 82 Z" fill="#fbcfe8" opacity="0.9"/>
          <path d="M 226 98 L 232 58 Q 228 52 220 57 L 192 80 Z" fill="rgba(255,245,250,0.9)" stroke="${rim}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M 223 90 L 226 67 L 204 82 Z" fill="#fbcfe8" opacity="0.9"/>
          <path d="M 102 128 C 108 98 130 88 152 86" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.72"/>
        `,
      };
    case 'bear-bottle':
      return {
        bodyPath: 'M 92 146 C 68 176 68 292 92 324 Q 106 340 160 340 Q 214 340 228 324 C 252 292 252 176 228 146 Z',
        liquidClipPath: 'M 97 152 C 75 180 75 288 97 319 Q 110 334 160 334 Q 210 334 223 319 C 245 288 245 180 223 152 Z',
        rimY: 146,
        rimLeftX: 84,
        rimRightX: 236,
        bottomY: 334,
        bottomLeftX: 96,
        bottomRightX: 224,
        liquidTopY: 174,
        bodyHighlightPath: 'M 94 180 C 84 218 86 270 100 306',
        lidSvg: (rim) => `
          <!-- Round Bear Ears -->
          <circle cx="104" cy="96" r="24" fill="rgba(255,250,245,0.92)" stroke="${rim}" stroke-width="4.2"/>
          <circle cx="104" cy="96" r="12" fill="#fde68a" opacity="0.75"/>
          <circle cx="216" cy="96" r="24" fill="rgba(255,250,245,0.92)" stroke="${rim}" stroke-width="4.2"/>
          <circle cx="216" cy="96" r="12" fill="#fde68a" opacity="0.75"/>
          <path d="M 92 144 C 94 94 122 80 160 80 C 198 80 226 94 228 144 Z" fill="rgba(255,255,255,0.52)" stroke="${rim}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M 110 124 C 116 98 134 90 152 89" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.72"/>
        `,
      };
    case 'crystal':
      return {
        bodyPath: 'M 72 146 L 86 244 L 106 336 L 214 336 L 234 244 L 248 146 Z',
        liquidClipPath: 'M 78 153 L 91 243 L 110 330 L 210 330 L 229 243 L 242 153 Z',
        rimY: 146,
        rimLeftX: 66,
        rimRightX: 254,
        bottomY: 330,
        bottomLeftX: 112,
        bottomRightX: 208,
        liquidTopY: 172,
        bodyHighlightPath: 'M 96 164 L 112 314',
        lidSvg: (rim) => `
          <!-- Faceted Crystal Dome -->
          <polygon points="78,144 104,88 160,72 216,88 242,144" fill="rgba(255,255,255,0.48)" stroke="${rim}" stroke-width="4.5" stroke-linejoin="round"/>
          <polyline points="104,88 132,144 160,72 188,144 216,88" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.65"/>
        `,
      };
    case 'tall-royal':
      return {
        bodyPath: 'M 88 132 L 102 332 Q 106 344 126 344 L 194 344 Q 214 344 218 332 L 232 132 Z',
        liquidClipPath: 'M 94 140 L 107 328 Q 110 338 126 338 L 194 338 Q 210 338 213 328 L 226 140 Z',
        rimY: 132,
        rimLeftX: 82,
        rimRightX: 238,
        bottomY: 338,
        bottomLeftX: 110,
        bottomRightX: 210,
        liquidTopY: 162,
        bodyHighlightPath: 'M 106 154 L 116 318',
        lidSvg: (rim) => `
          <path d="M 90 130 C 92 84 122 72 160 72 C 198 72 228 84 230 130 Z" fill="rgba(255,255,255,0.48)" stroke="${rim}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M 108 118 C 114 94 132 84 150 83" fill="none" stroke="#ffffff" stroke-width="4.2" stroke-linecap="round" opacity="0.72"/>
        `,
      };
    case 'chubby':
      return {
        bodyPath: 'M 80 156 C 58 214 66 308 102 334 Q 124 344 160 344 Q 196 344 218 334 C 254 308 262 214 240 156 Z',
        liquidClipPath: 'M 85 162 C 66 216 74 303 106 328 Q 126 338 160 338 Q 194 338 214 328 C 246 303 254 216 235 162 Z',
        rimY: 156,
        rimLeftX: 74,
        rimRightX: 246,
        bottomY: 338,
        bottomLeftX: 102,
        bottomRightX: 218,
        liquidTopY: 184,
        bodyHighlightPath: 'M 88 188 C 76 232 82 284 104 314',
        lidSvg: (rim) => `
          <path d="M 84 154 C 86 102 120 88 160 88 C 200 88 234 102 236 154 Z" fill="rgba(255,255,255,0.48)" stroke="${rim}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M 106 138 C 112 112 130 102 152 100" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.72"/>
        `,
      };
    case 'dome':
    default:
      return {
        bodyPath: 'M 78 146 L 96 318 Q 100 338 122 340 L 198 340 Q 220 338 224 318 L 242 146 Z',
        liquidClipPath: 'M 83 153 L 100 315 Q 104 332 122 334 L 198 334 Q 216 332 220 315 L 237 153 Z',
        rimY: 146,
        rimLeftX: 72,
        rimRightX: 248,
        bottomY: 334,
        bottomLeftX: 104,
        bottomRightX: 216,
        liquidTopY: 172,
        bodyHighlightPath: 'M 96 168 L 109 310',
        lidSvg: (rim) => `
          <path d="M 80 144 C 82 88 118 72 160 72 C 202 72 238 88 240 144 Z" fill="rgba(255,255,255,0.48)" stroke="${rim}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M 102 128 C 108 98 130 86 154 84" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.72"/>
        `,
      };
  }
}

function renderStrawBack(design: CustomMilkTeaDesign, rim: string, uid: string): string {
  const sc = sanitizeHex(design.strawColor, '#f472b6');
  const isCrystal = design.strawStyle === 'crystal';
  const fill = isCrystal ? `rgba(255,255,255,0.62)` : sc;
  const stripeDef =
    design.strawStyle === 'striped'
      ? `<pattern id="st-${uid}" width="12" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <rect width="12" height="16" fill="${sc}"/>
          <rect width="12" height="7" fill="#ffffff" opacity="0.65"/>
        </pattern>`
      : '';
  const bodyFill = design.strawStyle === 'striped' ? `url(#st-${uid})` : fill;

  // Slightly tilted straw going into cup
  return `
    ${stripeDef}
    <g transform="rotate(-7 160 160)">
      <!-- Straw Inside Cup -->
      <rect x="148" y="88" width="24" height="236" rx="10" fill="${bodyFill}" stroke="${rim}" stroke-width="3.6" opacity="0.88"/>
      <line x1="154" y1="96" x2="154" y2="312" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.55"/>
    </g>
  `;
}

function renderStrawTop(design: CustomMilkTeaDesign, rim: string, uid: string): string {
  const sc = sanitizeHex(design.strawColor, '#f472b6');
  const isCrystal = design.strawStyle === 'crystal';
  const bodyFill =
    design.strawStyle === 'striped'
      ? `url(#st-${uid})`
      : isCrystal
        ? 'rgba(255,255,255,0.72)'
        : sc;

  let topper = '';
  if (design.strawStyle === 'heart-top') {
    topper = `
      <path d="M 160 66 C 155 56 142 56 142 66 C 142 75 160 85 160 85 C 160 85 178 75 178 66 C 178 56 165 56 160 66 Z"
        fill="#fb7185" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="151" cy="64" r="2.5" fill="#ffffff" opacity="0.8"/>
    `;
  } else if (design.strawStyle === 'star-top') {
    topper = `
      <polygon points="160,46 165,58 178,59 168,67 171,80 160,73 149,80 152,67 142,59 155,58"
        fill="#fde047" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
    `;
  }

  return `
    <g transform="rotate(-7 160 160)">
      <rect x="148" y="20" width="24" height="72" rx="6" fill="${bodyFill}" stroke="${rim}" stroke-width="3.6"/>
      <ellipse cx="160" cy="22" rx="12" ry="4.5" fill="#ffffff" fill-opacity="0.7" stroke="${rim}" stroke-width="3"/>
      <line x1="154" y1="30" x2="154" y2="86" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.6"/>
      ${topper}
    </g>
  `;
}

function renderLiquid(design: CustomMilkTeaDesign, geom: CupGeometry, uid: string): string {
  const topC = sanitizeHex(design.liquidTopColor, '#fbcfe8');
  const botC = sanitizeHex(design.liquidBottomColor, '#c4b5fd');
  const y0 = geom.liquidTopY;
  const midY = Math.round((y0 + geom.bottomY) / 2);

  if (design.pourStyle === 'two-tone') {
    return `
      <rect x="55" y="${y0}" width="210" height="${midY - y0 + 10}" fill="${topC}"/>
      <path d="M 55 ${midY} Q 108 ${midY - 12} 160 ${midY} T 265 ${midY} L 265 360 L 55 360 Z" fill="${botC}"/>
      <path d="M 55 ${y0} Q 108 ${y0 - 9} 160 ${y0} T 265 ${y0} L 265 ${y0 + 18} L 55 ${y0 + 18} Z" fill="${topC}"/>
    `;
  }

  let overlay = '';
  if (design.pourStyle === 'tiger-stripe') {
    overlay = `
      <path d="M 76 196 Q 112 206 132 232 Q 114 244 84 238 Z" fill="#78350f" opacity="0.42"/>
      <path d="M 244 206 Q 204 218 190 248 Q 214 256 238 242 Z" fill="#78350f" opacity="0.42"/>
      <path d="M 84 268 Q 130 256 156 286 Q 124 300 90 294 Z" fill="#78350f" opacity="0.38"/>
      <path d="M 232 272 Q 192 264 172 296 Q 204 306 226 296 Z" fill="#78350f" opacity="0.38"/>
    `;
  } else if (design.pourStyle === 'cloud-swirl') {
    overlay = `
      <path d="M 78 228 Q 106 206 136 222 Q 160 202 186 224 Q 216 210 242 232 L 242 254 Q 202 244 162 256 Q 122 246 78 258 Z" fill="#ffffff" opacity="0.48"/>
      <path d="M 88 282 Q 126 268 164 284 Q 198 270 232 288 L 232 304 Q 190 296 156 306 Q 118 298 88 304 Z" fill="#ffffff" opacity="0.35"/>
    `;
  }

  return `
    <defs>
      <linearGradient id="liq-${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${topC}"/>
        <stop offset="100%" stop-color="${botC}"/>
      </linearGradient>
    </defs>
    <path d="M 55 ${y0} Q 108 ${y0 - 9} 160 ${y0} T 265 ${y0} L 265 360 L 55 360 Z" fill="url(#liq-${uid})"/>
    ${overlay}
  `;
}

function renderBottomTopping(design: CustomMilkTeaDesign, rim: string): string {
  const t = design.bottomTopping;
  if (t === 'none') return '';

  if (t === 'egg-pudding') {
    return `
      <path d="M 92 296 Q 160 286 228 296 L 232 340 L 88 340 Z" fill="#fde047" stroke="${rim}" stroke-width="2.2" opacity="0.94"/>
      <path d="M 104 302 Q 160 294 216 302" fill="none" stroke="#fef9c3" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
    `;
  }

  if (t === 'coconut-jelly') {
    const cubes = [
      [112, 304, -12],
      [138, 310, 8],
      [164, 304, -6],
      [190, 310, 14],
      [126, 286, 10],
      [154, 288, -10],
      [182, 286, 6],
    ];
    return cubes
      .map(
        ([x, y, rot]) => `
        <g transform="translate(${x},${y}) rotate(${rot})">
          <rect x="-11" y="-11" width="22" height="22" rx="5" fill="#f0f9ff" fill-opacity="0.88" stroke="#7dd3fc" stroke-width="2.2"/>
          <rect x="-6" y="-6" width="6" height="6" rx="2" fill="#ffffff" opacity="0.9"/>
        </g>`
      )
      .join('');
  }

  if (t === 'red-bean') {
    const beans = [
      [112, 314, -20],
      [132, 318, 12],
      [152, 312, -8],
      [172, 318, 18],
      [192, 314, -15],
      [208, 316, 10],
      [122, 298, 14],
      [146, 296, -12],
      [170, 298, 8],
      [194, 298, -16],
    ];
    return beans
      .map(
        ([x, y, rot]) => `
        <g transform="translate(${x},${y}) rotate(${rot})">
          <ellipse cx="0" cy="0" rx="10" ry="6.5" fill="#9f1239" stroke="#4c0519" stroke-width="2"/>
          <ellipse cx="-2.5" cy="-2" rx="3" ry="1.5" fill="#fda4af" opacity="0.7"/>
        </g>`
      )
      .join('');
  }

  // Pearl variants: black-boba, golden-boba, pink-boba, star-boba
  const pearlCoords = [
    [114, 315],
    [138, 318],
    [162, 315],
    [186, 318],
    [208, 314],
    [126, 294],
    [150, 296],
    [174, 294],
    [198, 295],
  ];
  const colorMap: Record<string, { fill: string; stroke: string; shine: string }> = {
    'black-boba': { fill: '#3b1f1a', stroke: '#1f0d0a', shine: '#f5d0fe' },
    'golden-boba': { fill: '#f59e0b', stroke: '#92400e', shine: '#fef3c7' },
    'pink-boba': { fill: '#f472b6', stroke: '#9d174d', shine: '#fce7f3' },
    'star-boba': { fill: '#6366f1', stroke: '#312e81', shine: '#fde047' },
  };
  const pal = colorMap[t] || colorMap['black-boba'];

  return pearlCoords
    .map(([cx, cy]) => {
      const starInner =
        t === 'star-boba'
          ? `<polygon points="${cx},${cy - 5} ${cx + 1.6},${cy - 1.5} ${cx + 5},${cy - 1} ${cx + 2.4},${cy + 1.4} ${cx + 3.2},${cy + 5} ${cx},${cy + 3} ${cx - 3.2},${cy + 5} ${cx - 2.4},${cy + 1.4} ${cx - 5},${cy - 1} ${cx - 1.6},${cy - 1.5}" fill="#fde047"/>`
          : `<circle cx="${cx - 3.5}" cy="${cy - 3.5}" r="2.8" fill="${pal.shine}" opacity="0.8"/>`;
      return `
        <circle cx="${cx}" cy="${cy}" r="10.5" fill="${pal.fill}" stroke="${pal.stroke}" stroke-width="2.2"/>
        ${starInner}
      `;
    })
    .join('');
}

function renderFloatingToppings(design: CustomMilkTeaDesign, rim: string): string {
  const parts: string[] = [];
  for (const item of design.floatingToppings) {
    if (item === 'sakura-petals') {
      parts.push(`
        <g opacity="0.92">
          <path d="M 118 228 C 110 216 126 212 128 224 C 132 214 142 222 130 232 Z" fill="#fbcfe8" stroke="#db2777" stroke-width="1.8"/>
          <path d="M 196 244 C 188 232 204 228 206 240 C 210 230 220 238 208 248 Z" fill="#f9a8d4" stroke="#db2777" stroke-width="1.8"/>
          <path d="M 150 256 C 144 246 158 242 160 252 C 164 244 172 250 162 259 Z" fill="#fce7f3" stroke="#db2777" stroke-width="1.6"/>
        </g>
      `);
    } else if (item === 'cotton-clouds') {
      parts.push(`
        <g opacity="0.92">
          <path d="M 102 224 Q 102 212 114 212 Q 120 202 132 208 Q 144 208 144 220 Q 148 228 136 230 L 106 230 Q 98 229 102 224 Z" fill="#ffffff" stroke="${rim}" stroke-width="2"/>
          <path d="M 180 252 Q 180 242 190 242 Q 196 234 206 239 Q 216 239 216 249 Q 220 256 210 257 L 184 257 Q 177 256 180 252 Z" fill="#ffffff" stroke="${rim}" stroke-width="2"/>
        </g>
      `);
    } else if (item === 'strawberry-slices') {
      parts.push(`
        <g>
          <path d="M 116 242 C 106 232 108 218 122 218 C 136 218 138 232 128 242 Q 122 248 116 242 Z" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
          <path d="M 118 237 C 113 230 115 224 122 224 C 129 224 131 230 126 237 Z" fill="#ffe4e6"/>
          <path d="M 194 232 C 184 222 186 208 200 208 C 214 208 216 222 206 232 Q 200 238 194 232 Z" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
          <path d="M 196 227 C 191 220 193 214 200 214 C 207 214 209 220 204 227 Z" fill="#ffe4e6"/>
        </g>
      `);
    } else if (item === 'peach-slices') {
      parts.push(`
        <g>
          <path d="M 106 250 A 16 16 0 0 1 138 250 Z" fill="#fdba74" stroke="#ea580c" stroke-width="2" transform="rotate(-18 122 250)"/>
          <path d="M 184 224 A 15 15 0 0 1 214 224 Z" fill="#fed7aa" stroke="#ea580c" stroke-width="2" transform="rotate(20 199 224)"/>
        </g>
      `);
    } else if (item === 'ice-cubes') {
      parts.push(`
        <g opacity="0.82">
          <rect x="106" y="186" width="26" height="24" rx="6" fill="#ffffff" fill-opacity="0.55" stroke="#ffffff" stroke-width="2.5" transform="rotate(-10 119 198)"/>
          <rect x="184" y="190" width="25" height="24" rx="6" fill="#ffffff" fill-opacity="0.55" stroke="#ffffff" stroke-width="2.5" transform="rotate(12 196 202)"/>
          <rect x="148" y="206" width="22" height="22" rx="5" fill="#ffffff" fill-opacity="0.45" stroke="#ffffff" stroke-width="2.2" transform="rotate(6 159 217)"/>
        </g>
      `);
    } else if (item === 'glowing-stars') {
      parts.push(`
        <g>
          <polygon points="122,202 125,210 133,211 127,216 129,224 122,219 115,224 117,216 111,211 119,210" fill="#fef08a" stroke="#eab308" stroke-width="1.6"/>
          <polygon points="200,236 202.5,242 209,243 204,247 205.5,253 200,249.5 194.5,253 196,247 191,243 197.5,242" fill="#fef08a" stroke="#eab308" stroke-width="1.5"/>
          <circle cx="144" cy="240" r="3" fill="#ffffff" opacity="0.9"/>
          <circle cx="178" cy="212" r="2.5" fill="#ffffff" opacity="0.9"/>
        </g>
      `);
    }
  }
  return parts.join('');
}

function renderCreamTop(design: CustomMilkTeaDesign, geom: CupGeometry, rim: string): string {
  const c = design.creamTop;
  if (c === 'none') return '';
  const y = geom.liquidTopY;

  if (c === 'cheese-foam') {
    return `
      <path d="M 76 ${y - 6} Q 112 ${y - 16} 160 ${y - 8} Q 208 ${y - 16} 244 ${y - 6} L 244 ${y + 20} Q 214 ${y + 30} 188 ${y + 18} Q 160 ${y + 32} 130 ${y + 18} Q 102 ${y + 30} 76 ${y + 18} Z"
        fill="#fffbeb" stroke="${rim}" stroke-width="2.2" opacity="0.95"/>
    `;
  }

  const colorMap: Record<string, { main: string; hi: string }> = {
    'strawberry-whip': { main: '#fbcfe8', hi: '#fdf2f8' },
    'sky-cloud': { main: '#bae6fd', hi: '#f0f9ff' },
    'matcha-whip': { main: '#bbf7d0', hi: '#f0fdf4' },
  };
  const pal = colorMap[c] || colorMap['strawberry-whip'];

  return `
    <g>
      <path d="M 96 ${y + 6} C 92 ${y - 18} 118 ${y - 24} 134 ${y - 18} C 138 ${y - 44} 182 ${y - 44} 186 ${y - 18} C 202 ${y - 24} 228 ${y - 18} 224 ${y + 6} Q 190 ${y + 16} 160 ${y + 10} Q 130 ${y + 16} 96 ${y + 6} Z"
        fill="${pal.main}" stroke="${rim}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M 118 ${y - 8} Q 160 ${y - 26} 202 ${y - 8}" fill="none" stroke="${pal.hi}" stroke-width="4.5" stroke-linecap="round" opacity="0.85"/>
    </g>
  `;
}

function renderCupPattern(design: CustomMilkTeaDesign, rim: string): string {
  switch (design.pattern) {
    case 'clouds-moon':
      return `
        <g opacity="0.65" stroke="#ffffff" stroke-width="2" fill="none">
          <path d="M 104 208 L 122 222 L 138 206 L 154 220" stroke-dasharray="3 3"/>
          <circle cx="104" cy="208" r="2.5" fill="#ffffff"/>
          <circle cx="122" cy="222" r="2.5" fill="#ffffff"/>
          <circle cx="138" cy="206" r="2.5" fill="#ffffff"/>
          <circle cx="154" cy="220" r="2.5" fill="#ffffff"/>
          <path d="M 206 196 A 11 11 0 1 0 218 210 A 8.5 8.5 0 1 1 206 196 Z" fill="#fef08a" stroke="none"/>
        </g>
      `;
    case 'sakura':
      return `
        <g opacity="0.55" fill="#ffffff">
          <circle cx="106" cy="204" r="4"/><circle cx="113" cy="200" r="4"/><circle cx="110" cy="209" r="4"/>
          <circle cx="206" cy="220" r="4"/><circle cx="213" cy="216" r="4"/><circle cx="210" cy="225" r="4"/>
          <circle cx="124" cy="264" r="3.5"/><circle cx="130" cy="260" r="3.5"/><circle cx="127" cy="269" r="3.5"/>
        </g>
      `;
    case 'hearts':
      return `
        <g opacity="0.6" fill="#ffffff">
          <path d="M 112 204 C 109 198 101 198 101 204 C 101 209 112 215 112 215 C 112 215 123 209 123 204 C 123 198 115 198 112 204 Z"/>
          <path d="M 206 218 C 203 212 195 212 195 218 C 195 223 206 229 206 229 C 206 229 217 223 217 218 C 217 212 209 212 206 218 Z"/>
          <path d="M 126 266 C 124 261 117 261 117 266 C 117 270 126 275 126 275 C 126 275 135 270 135 266 C 135 261 128 261 126 266 Z"/>
        </g>
      `;
    case 'bubbles':
      return `
        <g opacity="0.65" stroke="#ffffff" stroke-width="2" fill="rgba(255,255,255,0.2)">
          <circle cx="112" cy="208" r="8"/><circle cx="126" cy="224" r="4.5"/>
          <circle cx="206" cy="212" r="9"/><circle cx="192" cy="232" r="5"/>
          <circle cx="118" cy="268" r="6"/><circle cx="202" cy="268" r="5"/>
        </g>
      `;
    case 'gingham':
      return `
        <g opacity="0.32">
          <rect x="82" y="218" width="156" height="22" fill="#ffffff"/>
          <rect x="96" y="218" width="14" height="22" fill="${rim}"/>
          <rect x="124" y="218" width="14" height="22" fill="${rim}"/>
          <rect x="152" y="218" width="14" height="22" fill="${rim}"/>
          <rect x="180" y="218" width="14" height="22" fill="${rim}"/>
          <rect x="208" y="218" width="14" height="22" fill="${rim}"/>
        </g>
      `;
    case 'none':
    default:
      return '';
  }
}

function renderLidCharm(design: CustomMilkTeaDesign, geom: CupGeometry, rim: string): string {
  const y = geom.rimY;
  switch (design.lidCharm) {
    case 'ribbon-bow':
      return `
        <g transform="translate(160,${y + 4})">
          <path d="M -4 0 L -34 -16 Q -42 0 -30 16 Z" fill="#f472b6" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M 4 0 L 34 -16 Q 42 0 30 16 Z" fill="#f472b6" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M -6 8 L -20 34 L -6 26 Z" fill="#fb7185" stroke="${rim}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M 6 8 L 20 34 L 6 26 Z" fill="#fb7185" stroke="${rim}" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="0" cy="0" r="9" fill="#fbcfe8" stroke="${rim}" stroke-width="3"/>
        </g>
      `;
    case 'crown':
      return `
        <g transform="translate(202,78) rotate(16)">
          <polygon points="-22,12 -18,-10 -6,2 0,-14 6,2 18,-10 22,12" fill="#fde047" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="0" cy="-14" r="3.5" fill="#fb7185"/>
          <circle cx="-18" cy="-10" r="3" fill="#60a5fa"/>
          <circle cx="18" cy="-10" r="3" fill="#60a5fa"/>
        </g>
      `;
    case 'angel-wings':
      return `
        <g>
          <path d="M 76 ${y - 4} C 42 ${y - 24} 36 ${y - 2} 54 ${y + 8} C 42 ${y + 14} 50 ${y + 28} 72 ${y + 18} Z" fill="#ffffff" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M 244 ${y - 4} C 278 ${y - 24} 284 ${y - 2} 266 ${y + 8} C 278 ${y + 14} 270 ${y + 28} 248 ${y + 18} Z" fill="#ffffff" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
        </g>
      `;
    case 'crescent-moon':
      return `
        <g transform="translate(214,96)">
          <path d="M 6 -20 A 20 20 0 1 0 22 10 A 15 15 0 1 1 6 -20 Z" fill="#fde047" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
        </g>
      `;
    case 'strawberry-crown':
      return `
        <g transform="translate(198,94) rotate(14)">
          <path d="M -14 -4 C -16 -16 16 -16 14 -4 C 12 10 4 18 0 18 C -4 18 -12 10 -14 -4 Z" fill="#fb7185" stroke="${rim}" stroke-width="3"/>
          <path d="M -10 -12 L 0 -6 L 10 -12 L 5 -18 L 0 -13 L -5 -18 Z" fill="#34d399" stroke="${rim}" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="-5" cy="-1" r="1.5" fill="#fef08a"/>
          <circle cx="4" cy="2" r="1.5" fill="#fef08a"/>
          <circle cx="-1" cy="8" r="1.5" fill="#fef08a"/>
        </g>
      `;
    case 'none':
    default:
      return '';
  }
}

function renderCupSticker(design: CustomMilkTeaDesign, rim: string): string {
  switch (design.cupSticker) {
    case 'bear-face':
      return `
        <g transform="translate(160,240)">
          <circle cx="-18" cy="-18" r="10" fill="#fffbeb" stroke="${rim}" stroke-width="2.8"/>
          <circle cx="18" cy="-18" r="10" fill="#fffbeb" stroke="${rim}" stroke-width="2.8"/>
          <ellipse cx="0" cy="0" rx="26" ry="22" fill="#fffbeb" stroke="${rim}" stroke-width="3"/>
          <circle cx="-10" cy="-2" r="3" fill="${rim}"/>
          <circle cx="10" cy="-2" r="3" fill="${rim}"/>
          <ellipse cx="-16" cy="5" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.8"/>
          <ellipse cx="16" cy="5" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.8"/>
          <path d="M -4 5 Q 0 9 4 5" fill="none" stroke="${rim}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      `;
    case 'cat-wink':
      return `
        <g transform="translate(160,240)">
          <polygon points="-22,-10 -18,-28 -4,-18" fill="#ffffff" stroke="${rim}" stroke-width="2.8" stroke-linejoin="round"/>
          <polygon points="22,-10 18,-28 4,-18" fill="#ffffff" stroke="${rim}" stroke-width="2.8" stroke-linejoin="round"/>
          <ellipse cx="0" cy="0" rx="25" ry="21" fill="#ffffff" stroke="${rim}" stroke-width="3"/>
          <circle cx="-10" cy="-2" r="3" fill="${rim}"/>
          <path d="M 6 -2 Q 10 -6 14 -2" fill="none" stroke="${rim}" stroke-width="2.6" stroke-linecap="round"/>
          <ellipse cx="-15" cy="5" rx="4" ry="2.5" fill="#f9a8d4"/>
          <ellipse cx="15" cy="5" rx="4" ry="2.5" fill="#f9a8d4"/>
          <path d="M -5 5 Q -2 8 0 5 Q 2 8 5 5" fill="none" stroke="${rim}" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      `;
    case 'fairy-heart':
      return `
        <g transform="translate(160,242)">
          <path d="M -20 -4 C -36 -16 -40 2 -24 6 C -34 12 -26 20 -14 10 Z" fill="#ffffff" stroke="${rim}" stroke-width="2.4"/>
          <path d="M 20 -4 C 36 -16 40 2 24 6 C 34 12 26 20 14 10 Z" fill="#ffffff" stroke="${rim}" stroke-width="2.4"/>
          <path d="M 0 -8 C -7 -22 -24 -16 -20 0 C -17 11 0 21 0 21 C 0 21 17 11 20 0 C 24 -16 7 -22 0 -8 Z" fill="#fb7185" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="-8" cy="-5" r="3" fill="#ffffff" opacity="0.8"/>
        </g>
      `;
    case 'moon-star':
      return `
        <g transform="translate(160,240)">
          <circle cx="0" cy="0" r="24" fill="rgba(255,255,255,0.88)" stroke="${rim}" stroke-width="2.8"/>
          <path d="M 2 -13 A 13 13 0 1 0 13 7 A 10 10 0 1 1 2 -13 Z" fill="#fde047" stroke="${rim}" stroke-width="2"/>
          <polygon points="9,-7 10.8,-3 15,-2.5 11.8,0.4 12.6,4.5 9,2.4 5.4,4.5 6.2,0.4 3,-2.5 7.2,-3" fill="#f472b6"/>
        </g>
      `;
    case 'sunflower':
      return `
        <g transform="translate(160,240)">
          <g fill="#fde047" stroke="#ca8a04" stroke-width="2">
            <ellipse cx="0" cy="-17" rx="5.5" ry="9"/>
            <ellipse cx="0" cy="17" rx="5.5" ry="9"/>
            <ellipse cx="-17" cy="0" rx="9" ry="5.5"/>
            <ellipse cx="17" cy="0" rx="9" ry="5.5"/>
            <ellipse cx="-12" cy="-12" rx="6" ry="8" transform="rotate(-45 -12 -12)"/>
            <ellipse cx="12" cy="-12" rx="6" ry="8" transform="rotate(45 12 -12)"/>
            <ellipse cx="-12" cy="12" rx="6" ry="8" transform="rotate(45 -12 12)"/>
            <ellipse cx="12" cy="12" rx="6" ry="8" transform="rotate(-45 12 12)"/>
          </g>
          <circle cx="0" cy="0" r="11" fill="#78350f" stroke="${rim}" stroke-width="2.4"/>
          <circle cx="-3.5" cy="-1" r="1.6" fill="#ffffff"/>
          <circle cx="3.5" cy="-1" r="1.6" fill="#ffffff"/>
          <path d="M -3 3 Q 0 6 3 3" fill="none" stroke="#fef3c7" stroke-width="1.8" stroke-linecap="round"/>
        </g>
      `;
    case 'none':
    default:
      return '';
  }
}

function renderSparkleEffect(design: CustomMilkTeaDesign): string {
  switch (design.sparkleEffect) {
    case 'shooting-stars':
      return `
        <g>
          <path d="M 42 110 L 46 122 L 58 126 L 46 130 L 42 142 L 38 130 L 26 126 L 38 122 Z" fill="#fde047" stroke="#eab308" stroke-width="1.5"/>
          <path d="M 278 164 L 281 174 L 291 177 L 281 180 L 278 190 L 275 180 L 265 177 L 275 174 Z" fill="#f9a8d4" stroke="#db2777" stroke-width="1.4"/>
          <path d="M 52 276 L 54.5 283 L 61.5 285.5 L 54.5 288 L 52 295 L 49.5 288 L 42.5 285.5 L 49.5 283 Z" fill="#c4b5fd" stroke="#7c3aed" stroke-width="1.3"/>
          <circle cx="270" cy="96" r="4" fill="#fde047"/>
          <circle cx="268" cy="274" r="3.5" fill="#93c5fd"/>
        </g>
      `;
    case 'pastel-bubbles':
      return `
        <g opacity="0.88">
          <circle cx="46" cy="134" r="11" fill="#fbcfe8" stroke="#f472b6" stroke-width="2"/>
          <circle cx="42" cy="130" r="3" fill="#ffffff"/>
          <circle cx="276" cy="176" r="12" fill="#bae6fd" stroke="#38bdf8" stroke-width="2"/>
          <circle cx="272" cy="172" r="3.5" fill="#ffffff"/>
          <circle cx="54" cy="264" r="8" fill="#ddd6fe" stroke="#a78bfa" stroke-width="2"/>
          <circle cx="266" cy="270" r="9" fill="#fef08a" stroke="#eab308" stroke-width="2"/>
        </g>
      `;
    case 'falling-petals':
      return `
        <g>
          <path d="M 40 124 C 32 112 48 106 50 118 C 54 108 64 116 52 126 Z" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.8"/>
          <path d="M 272 150 C 264 138 280 132 282 144 C 286 134 296 142 284 152 Z" fill="#f9a8d4" stroke="#ec4899" stroke-width="1.8"/>
          <path d="M 48 258 C 40 246 56 240 58 252 C 62 242 72 250 60 260 Z" fill="#fce7f3" stroke="#ec4899" stroke-width="1.6"/>
          <path d="M 264 268 C 258 258 272 254 274 264 C 278 256 286 262 276 271 Z" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.6"/>
        </g>
      `;
    case 'moon-dust':
      return `
        <g>
          <circle cx="46" cy="120" r="4" fill="#fde047"/>
          <circle cx="58" cy="148" r="2.5" fill="#ffffff"/>
          <circle cx="42" cy="240" r="3.5" fill="#c4b5fd"/>
          <circle cx="274" cy="126" r="4.5" fill="#f9a8d4"/>
          <circle cx="284" cy="196" r="3" fill="#fde047"/>
          <circle cx="268" cy="260" r="4" fill="#a78bfa"/>
          <path d="M 264 88 L 267 96 L 275 99 L 267 102 L 264 110 L 261 102 L 253 99 L 261 96 Z" fill="#fef08a"/>
        </g>
      `;
    case 'none':
    default:
      return '';
  }
}

export function buildCustomMilkTeaSvgMarkup(design: CustomMilkTeaDesign, uid = 'cup'): string {
  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const rim = sanitizeHex(design.rimColor, '#7c3aed');
  const geom = getCupGeometry(design.cupShape);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 380" width="320" height="380">
  <defs>
    <clipPath id="clip-${safeUid}">
      <path d="${geom.liquidClipPath}"/>
    </clipPath>
    <filter id="soft-${safeUid}" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#1e1b4b" flood-opacity="0.14"/>
    </filter>
  </defs>

  <!-- Outer Sparkle Effects -->
  ${renderSparkleEffect(design)}

  <g filter="url(#soft-${safeUid})">
    <!-- Straw Top (sticking out above lid) -->
    ${renderStrawTop(design, rim, safeUid)}

    <!-- Translucent Glass Cup Back Shell -->
    <path d="${geom.bodyPath}" fill="rgba(255,255,255,0.68)" stroke="${rim}" stroke-width="4.5" stroke-linejoin="round"/>

    <!-- Inside Cup Clipped Contents: Liquid + Straw Inside + Toppings + Pattern -->
    <g clip-path="url(#clip-${safeUid})">
      ${renderLiquid(design, geom, safeUid)}
      ${renderStrawBack(design, rim, safeUid)}
      ${renderCupPattern(design, rim)}
      ${renderFloatingToppings(design, rim)}
      ${renderBottomTopping(design, rim)}
      ${renderCreamTop(design, geom, rim)}
    </g>

    <!-- Crisp Cup Front Rim & Glass Reflection -->
    <path d="${geom.bodyPath}" fill="none" stroke="${rim}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="${geom.bodyHighlightPath}" fill="none" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round" opacity="0.52"/>

    <!-- Dome / Custom Lid -->
    ${geom.lidSvg(rim)}

    <!-- Cup Rim Collar -->
    <rect x="${geom.rimLeftX}" y="${geom.rimY - 6}" width="${geom.rimRightX - geom.rimLeftX}" height="15" rx="7.5" fill="#ffffff" fill-opacity="0.92" stroke="${rim}" stroke-width="4"/>

    <!-- Front Cup Sticker -->
    ${renderCupSticker(design, rim)}

    <!-- Lid Charm / Decoration -->
    ${renderLidCharm(design, geom, rim)}
  </g>
</svg>`;
}

export function customMilkTeaToDataUrl(design: CustomMilkTeaDesign, uid = 'cup'): string {
  const svg = buildCustomMilkTeaSvgMarkup(design, uid);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function summarizeDesignSpecs(design: CustomMilkTeaDesign): {
  cupShapeLabel: string;
  strawLabel: string;
  pourLabel: string;
  toppingsList: string[];
} {
  const cupShapeLabel =
    CUP_SHAPE_OPTIONS.find((o) => o.id === design.cupShape)?.label || 'Ly Nắp Cầu Classic';
  const strawLabel =
    STRAW_STYLE_OPTIONS.find((o) => o.id === design.strawStyle)?.label || 'Ống hút thẳng Pastel';
  const pourLabel =
    POUR_STYLE_OPTIONS.find((o) => o.id === design.pourStyle)?.label || 'Gradient Chuyển Sắc';

  const toppingsList: string[] = [];
  const bot = BOTTOM_TOPPING_OPTIONS.find((o) => o.id === design.bottomTopping);
  if (bot && bot.id !== 'none') toppingsList.push(bot.label);

  const cream = CREAM_TOP_OPTIONS.find((o) => o.id === design.creamTop);
  if (cream && cream.id !== 'none') toppingsList.push(cream.label);

  for (const ft of design.floatingToppings) {
    const found = FLOATING_TOPPING_OPTIONS.find((o) => o.id === ft);
    if (found) toppingsList.push(found.label);
  }

  const charm = LID_CHARM_OPTIONS.find((o) => o.id === design.lidCharm);
  if (charm && charm.id !== 'none') toppingsList.push(`Trang trí nắp: ${charm.label}`);

  const sticker = CUP_STICKER_OPTIONS.find((o) => o.id === design.cupSticker);
  if (sticker && sticker.id !== 'none') toppingsList.push(`Sticker: ${sticker.label}`);

  if (toppingsList.length === 0) {
    toppingsList.push('Trà sữa nguyên bản tinh khiết');
  }

  return { cupShapeLabel, strawLabel, pourLabel, toppingsList };
}

export function customMilkTeaToDrink(entry: CustomMilkTeaEntry): MilkTeaDrink {
  return {
    id: entry.id,
    number: entry.number,
    name: entry.name,
    subtitle: entry.subtitle,
    collection: 'custom',
    collectionLabel: 'Tự Thiết Kế',
    image: customMilkTeaToDataUrl(entry.design, entry.id),
    accentTint: entry.accentTint || entry.design.liquidTopColor || '#fbcfe8',
    rarity: entry.rarity,
    teaBase: entry.teaBase,
    flavorProfile: entry.flavorProfile,
    toppings: entry.toppings,
    sweetness: entry.sweetness,
    volume: entry.volume,
    calories: entry.calories,
    temperature: entry.temperature,
    strawStyle: entry.strawStyle,
    story: entry.story,
    pairingTip: entry.pairingTip,
    baseCoins: 450,
    baseExp: 32,
    isCustom: true,
    creatorName: entry.creatorName,
    createdAt: entry.createdAt,
    customDesign: entry.design,
    sweetEffect: entry.sweetEffect,
    combinedIngredients: entry.combinedIngredients,
  };
}
