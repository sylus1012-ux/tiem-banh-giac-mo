import type { Character } from '../types';
import { notifyLocalModuleMutated } from '../utils/appSync';

export const SWEET_GARDEN_STORAGE_KEY = 'tbgm_sweet_garden_v1';
export const SWEET_GARDEN_EVENT = 'tbgm:sweet-garden-updated';

export interface BakeryFriend {
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  favoriteFlavor: string;
  affection: number;
  isPresetBuddy?: boolean;
  addedAt: number;
}

export interface FriendshipCakeGift {
  id: string;
  fromId: string;
  fromName: string;
  fromAvatar: string;
  toId: string;
  toName: string;
  cakeId: string;
  cakeName: string;
  cakeEmoji: string;
  spongeColor: string;
  frostingColor: string;
  ribbonColor: string;
  message: string;
  createdAt: number;
  openedAt?: number;
  thankedAt?: number;
  thankNote?: string;
}

export interface SeasonalLoveLetter {
  id: string;
  dateKey: string; // YYYY-MM-DD
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  seasonLabel: string;
  senderName: string;
  senderEmoji: string;
  senderAvatar?: string;
  title: string;
  body: string;
  pastryGift: string;
  pastryEmoji: string;
  sealColor: string;
  openedAt: number;
}

export interface CustomCakeDesign {
  id: string;
  name: string;
  dedication: string;
  spongeId: string;
  frostingId: string;
  toppingIds: string[];
  candleNumber: string;
  ribbonId: string;
  createdAt: number;
  giftedToName?: string;
}

export interface SweetCountdownItem {
  id: string;
  title: string;
  emoji: string;
  date: string; // YYYY-MM-DD
  repeatYearly: boolean;
  category: 'birthday' | 'anniversary' | 'character' | 'special';
  note?: string;
  claimedYears: string[]; // ['2026']
  createdAt: number;
}

export interface WishRibbonItem {
  id: string;
  author: string;
  text: string;
  ribbonColor: 'rose' | 'sky' | 'cream' | 'lavender' | 'mint';
  charm: string;
  blessings: number;
  createdAt: number;
  slotIndex: number;
}

export interface MoodJarEntry {
  dateKey: string; // YYYY-MM-DD
  moodId: string;
  note: string;
  createdAt: number;
}

export interface SweetGardenLocalState {
  friends: BakeryFriend[];
  cakes: FriendshipCakeGift[];
  loveLetters: SeasonalLoveLetter[];
  lastLetterDate: string;
  customCakes: CustomCakeDesign[];
  charAffection: Record<string, number>;
  countdowns: SweetCountdownItem[];
  wishes: WishRibbonItem[];
  moodEntries: Record<string, MoodJarEntry>;
  claimedMoodMilestones: Record<string, number[]>; // YYYY-MM -> [3, 7, 15, 25]
  seenReceivedCakeIds: string[];
}

export interface CakeFlavorPreset {
  id: string;
  name: string;
  emoji: string;
  spongeColor: string;
  spongeDark: string;
  frostingColor: string;
  ribbonColor: string;
  tagline: string;
}

export const FRIENDSHIP_CAKE_PRESETS: CakeFlavorPreset[] = [
  {
    id: 'strawberry-cloud',
    name: 'Bánh Kem Dâu Mây Hồng',
    emoji: '🍓',
    spongeColor: '#FFE4EC',
    spongeDark: '#FBCFE8',
    frostingColor: '#FB7185',
    ribbonColor: '#F43F5E',
    tagline: 'Ngọt thanh vị dâu chín, tan mềm như lời chúc buổi sớm',
  },
  {
    id: 'sky-vanilla',
    name: 'Bánh Bông Lan Mây Xanh',
    emoji: '🩵',
    spongeColor: '#E0F2FE',
    spongeDark: '#BAE6FD',
    frostingColor: '#38BDF8',
    ribbonColor: '#0284C7',
    tagline: 'Nhẹ bẫng hương vani Madagascar và kem sữa tươi',
  },
  {
    id: 'matcha-sakura',
    name: 'Bánh Matcha Hoa Anh Đào',
    emoji: '🌸',
    spongeColor: '#DCFCE7',
    spongeDark: '#BBF7D0',
    frostingColor: '#F472B6',
    ribbonColor: '#EC4899',
    tagline: 'Chút trà xanh Uji dịu nhẹ hòa cùng kem cánh hoa đào',
  },
  {
    id: 'honey-peach',
    name: 'Bánh Đào Tiên Mật Ong',
    emoji: '🍑',
    spongeColor: '#FFEDD5',
    spongeDark: '#FED7AA',
    frostingColor: '#FB923C',
    ribbonColor: '#F97316',
    tagline: 'Thơm lừng đào chín mọng rưới mật hoa dịu ngọt',
  },
  {
    id: 'lavender-berry',
    name: 'Bánh Việt Quất Oải Hương',
    emoji: '🫐',
    spongeColor: '#EDE9FE',
    spongeDark: '#DDD6FE',
    frostingColor: '#A78BFA',
    ribbonColor: '#7C3AED',
    tagline: 'Ngọt dịu mộng mơ cho những tâm hồn yêu sắc tím',
  },
  {
    id: 'choco-velvet',
    name: 'Bánh Socola Nhung Đỏ',
    emoji: '🍫',
    spongeColor: '#F5E6D3',
    spongeDark: '#D6B898',
    frostingColor: '#9A3412',
    ribbonColor: '#E11D48',
    tagline: 'Ấm áp đậm đà vị cacao Bỉ kèm kem phô mai mịn',
  },
  {
    id: 'lemon-star',
    name: 'Bánh Chanh Vàng Sao Sáng',
    emoji: '🍋',
    spongeColor: '#FEF9C3',
    spongeDark: '#FEF08A',
    frostingColor: '#FACC15',
    ribbonColor: '#EAB308',
    tagline: 'Chua ngọt sảng khoái nạp đầy năng lượng rực rỡ',
  },
  {
    id: 'milk-tea-boba',
    name: 'Bánh Kem Trà Sữa Trân Châu',
    emoji: '🧋',
    spongeColor: '#F3E8D2',
    spongeDark: '#E6CFA8',
    frostingColor: '#C08457',
    ribbonColor: '#92400E',
    tagline: 'Đậm hương hồng trà sữa kem mặn béo thơm khó cưỡng',
  },
];

export const DECORATOR_SPONGES = [
  { id: 'vanilla', name: 'Vani Kem Bơ', fill: '#FFF4D9', shade: '#F5DC9F' },
  { id: 'strawberry', name: 'Dâu Tây Mây', fill: '#FFE0EA', shade: '#F9B8CE' },
  { id: 'matcha', name: 'Matcha Uji', fill: '#DCFCE7', shade: '#A7F3D0' },
  { id: 'chocolate', name: 'Socola Ấm', fill: '#C89B7B', shade: '#9C6B4E' },
  { id: 'blueberry', name: 'Việt Quất Tím', fill: '#E9D5FF', shade: '#C4B5FD' },
  { id: 'sky', name: 'Mây Xanh Biển', fill: '#DBEAFE', shade: '#93C5FD' },
];

export const DECORATOR_FROSTINGS = [
  { id: 'pink-cream', name: 'Kem Dâu Hồng', color: '#FF8FAB', highlight: '#FFD6E0' },
  { id: 'snow-white', name: 'Kem Tuyết Vani', color: '#FFFFFF', highlight: '#FFF5F7' },
  { id: 'sky-glaze', name: 'Kem Xanh Pastel', color: '#7DD3FC', highlight: '#E0F2FE' },
  { id: 'lavender-cream', name: 'Kem Tím Mộng', color: '#C4B5FD', highlight: '#EDE9FE' },
  { id: 'peach-cream', name: 'Kem Đào Kem', color: '#FDBA74', highlight: '#FFEDD5' },
  { id: 'cocoa-drip', name: 'Socola Đen Mịn', color: '#6D4C41', highlight: '#A1887F' },
];

export const DECORATOR_TOPPINGS = [
  { id: 'strawberries', name: 'Dâu Tươi', emoji: '🍓' },
  { id: 'ribbon-bow', name: 'Nơ Ruy-băng', emoji: '🎀' },
  { id: 'sugar-pearls', name: 'Ngọc Trai Đường', emoji: '🫧' },
  { id: 'candy-hearts', name: 'Trái Tim Kẹo', emoji: '💖' },
  { id: 'sakura-petals', name: 'Hoa Anh Đào', emoji: '🌸' },
  { id: 'gold-stars', name: 'Ngôi Sao Vàng', emoji: '⭐' },
];

export const RIBBON_COLORS: Array<{
  id: WishRibbonItem['ribbonColor'];
  name: string;
  bg: string;
  border: string;
  text: string;
  hex: string;
}> = [
  { id: 'rose', name: 'Hồng Dâu', bg: '#FFE4EC', border: '#FB7185', text: '#9F1239', hex: '#FB7185' },
  { id: 'sky', name: 'Xanh Trời', bg: '#E0F2FE', border: '#38BDF8', text: '#075985', hex: '#38BDF8' },
  { id: 'cream', name: 'Kem Bơ', bg: '#FEF3C7', border: '#F59E0B', text: '#92400E', hex: '#FBBF24' },
  { id: 'lavender', name: 'Tím Oải Hương', bg: '#EDE9FE', border: '#A78BFA', text: '#5B21B6', hex: '#A78BFA' },
  { id: 'mint', name: 'Bạc Hà Dịu', bg: '#D1FAE5', border: '#34D399', text: '#065F46', hex: '#34D399' },
];

export const WISH_CHARMS = ['🌸', '⭐', '🎀', '🌙', '🍓', '🩵', '🧁', '🍀'];

export interface MoodFlavorDef {
  id: string;
  label: string;
  scoopName: string;
  emoji: string;
  color: string;
  highlight: string;
  message: string;
}

export const MOOD_FLAVORS: MoodFlavorDef[] = [
  {
    id: 'happy',
    label: 'Vui vẻ',
    scoopName: 'Kem Dâu Ngọt',
    emoji: '🍓',
    color: '#FB7185',
    highlight: '#FFE4E6',
    message: 'Hôm nay tràn đầy niềm vui ngọt lịm như dâu chín mọng!',
  },
  {
    id: 'sweet',
    label: 'Ngọt ngào',
    scoopName: 'Kẹo Đào Tiên',
    emoji: '🍑',
    color: '#FB923C',
    highlight: '#FFEDD5',
    message: 'Một ngày dịu dàng với toàn những khoảnh khắc đáng yêu.',
  },
  {
    id: 'dreamy',
    label: 'Mơ mộng',
    scoopName: 'Kem Mây Xanh',
    emoji: '🩵',
    color: '#38BDF8',
    highlight: '#E0F2FE',
    message: 'Thả hồn trôi nhẹ giữa những tầng mây pastel êm ái.',
  },
  {
    id: 'peaceful',
    label: 'Bình yên',
    scoopName: 'Kem Matcha Dịu',
    emoji: '🍵',
    color: '#34D399',
    highlight: '#D1FAE5',
    message: 'Lòng nhẹ tênh như tách trà ấm bên cửa sổ tiệm bánh.',
  },
  {
    id: 'excited',
    label: 'Hào hứng',
    scoopName: 'Kẹo Chanh Sao',
    emoji: '⭐',
    color: '#FACC15',
    highlight: '#FEF9C3',
    message: 'Năng lượng lấp lánh sẵn sàng chinh phục mọi điều thú vị!',
  },
  {
    id: 'romantic',
    label: 'Lãng mạn',
    scoopName: 'Kem Việt Quất',
    emoji: '🫐',
    color: '#A78BFA',
    highlight: '#EDE9FE',
    message: 'Tim rung rinh những nhịp ngọt ngào khó gọi thành tên.',
  },
  {
    id: 'tired',
    label: 'Hơi mệt',
    scoopName: 'Socola Ấm Áp',
    emoji: '🍫',
    color: '#B45309',
    highlight: '#FDE68A',
    message: 'Nghỉ ngơi một chút nhé, tiệm bánh luôn có socola nóng đợi bạn.',
  },
  {
    id: 'need-hug',
    label: 'Cần ôm',
    scoopName: 'Kem Vani Bông',
    emoji: '🧸',
    color: '#F472B6',
    highlight: '#FCE7F3',
    message: 'Gửi bạn một cái ôm mềm mại như chiếc gối bông ở tiệm ♡',
  },
];

export const DEFAULT_BAKERY_FRIENDS: BakeryFriend[] = [
  {
    id: 'buddy-melody',
    name: 'Bé Thỏ Melody',
    nickname: 'Phụ bếp trà chiều',
    avatar: '🐰',
    favoriteFlavor: 'Bánh Kem Dâu Mây Hồng',
    affection: 3,
    isPresetBuddy: true,
    addedAt: 1735689600000,
  },
  {
    id: 'buddy-mochi',
    name: 'Mèo Kem Mochi',
    nickname: 'Chuyên gia đánh kem',
    avatar: '🐱',
    favoriteFlavor: 'Bánh Bông Lan Mây Xanh',
    affection: 2,
    isPresetBuddy: true,
    addedAt: 1735689601000,
  },
  {
    id: 'buddy-cinnamon',
    name: 'Cún Bông Quế Nhỏ',
    nickname: 'Người đưa thư pastel',
    avatar: '🐶',
    favoriteFlavor: 'Bánh Đào Tiên Mật Ong',
    affection: 2,
    isPresetBuddy: true,
    addedAt: 1735689602000,
  },
  {
    id: 'buddy-luna',
    name: 'Tiểu Tiên Ánh Trăng',
    nickname: 'Người giữ cây ước nguyện',
    avatar: '🧚',
    favoriteFlavor: 'Bánh Việt Quất Oải Hương',
    affection: 2,
    isPresetBuddy: true,
    addedAt: 1735689603000,
  },
];

const BUDDY_REPLY_LINES = [
  'Áaa cảm ơn chiếc bánh siêu ngon của bạn nha! Mình gửi lại bạn một miếng bánh nóng hổi vừa ra lò nè ♡',
  'Ngọt lịm tim luôn đó! Tặng lại bạn chiếc bánh tình bạn đặc biệt để hôm nay thật nhiều may mắn nhé 🎀',
  'Mùi bánh thơm nức cả tiệm luôn! Mình nướng vội chiếc bánh nhỏ này tặng lại bạn nè, ăn cho vui nha 🍓',
  'Nhận được bánh của bạn là hết mệt liền á! Chúc bạn cả ngày êm dịu như lớp kem bông này nha 🩵',
];

export function pickBuddyReplyLine(): string {
  return BUDDY_REPLY_LINES[Math.floor(Math.random() * BUDDY_REPLY_LINES.length)];
}

export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getCurrentSeason(now = new Date()): {
  season: SeasonalLoveLetter['season'];
  label: string;
  sealColor: string;
} {
  const month = now.getMonth() + 1;
  if (month >= 3 && month <= 5) {
    return { season: 'spring', label: 'Mùa Xuân Anh Đào', sealColor: '#F472B6' };
  }
  if (month >= 6 && month <= 8) {
    return { season: 'summer', label: 'Mùa Hạ Mây Xanh', sealColor: '#38BDF8' };
  }
  if (month >= 9 && month <= 11) {
    return { season: 'autumn', label: 'Mùa Thu Mật Ong', sealColor: '#F59E0B' };
  }
  return { season: 'winter', label: 'Mùa Đông Socola Ấm', sealColor: '#E11D48' };
}

const SEASONAL_LETTER_POOL: Array<{
  title: string;
  body: string;
  pastryGift: string;
  pastryEmoji: string;
}> = [
  {
    title: 'Gửi người giữ chìa khóa tiệm bánh ngọt nhất thế gian',
    body: 'Hôm nay nắng ghé qua khung cửa sổ tiệm bánh dịu lắm. Mình vừa để phần cho bạn chiếc bánh thơm nhất mẻ đầu tiên, nhớ ăn chậm rãi và đừng để bản thân mệt quá nhé. Dù ngày mai bận rộn đến đâu, góc nhỏ này vẫn luôn sáng đèn đợi bạn về.',
    pastryGift: 'Bánh Tart Dâu Tây Nướng Sớm',
    pastryEmoji: '🍓',
  },
  {
    title: 'Một phong thư nhỏ giấu mùi vani và lời chúc ngủ ngon',
    body: 'Cảm ơn vì đã luôn chăm chút cho từng câu chuyện và từng nhân vật nơi đây bằng cả trái tim. Mỗi lần bạn ghé qua, không khí trong tiệm lại ấm lên thêm một chút. Gửi kèm lá thư này là chiếc bánh su kem mềm mịn thay cho một cái ôm thật khẽ.',
    pastryGift: 'Su Kem Vani Bông Tuyết',
    pastryEmoji: '🧁',
  },
  {
    title: 'Bí mật nhỏ ép giữa cánh hoa anh đào mùa này',
    body: 'Nếu hôm nay có điều gì khiến bạn hơi chùng lòng, hãy mở hộp bánh này ra và hít một hơi thật sâu hương bơ sữa ngọt lành nhé. Mọi chuyện tốt đẹp đang xếp hàng trên đường tìm đến bạn rồi đó — tin mình đi!',
    pastryGift: 'Hộp Macaron Anh Đào 3 Vị',
    pastryEmoji: '🌸',
  },
  {
    title: 'Thư tay từ gian bếp đêm đầy sao',
    body: 'Lúc tiệm lên đèn vàng, mình viết vội vài dòng này niêm phong bằng con dấu sáp hồng. Mong mỗi ước nguyện bạn buộc lên tán cây đều nở hoa thật đẹp, và mong nụ cười của bạn luôn dịu dàng như vị kem tươi vừa đánh xong.',
    pastryGift: 'Bánh Quy Bơ Ánh Trăng',
    pastryEmoji: '🌙',
  },
  {
    title: 'Hẹn bạn một buổi chiều thảnh thơi bên tách trà đào',
    body: 'Chẳng cần lý do đặc biệt nào đâu, chỉ là hôm nay chợt nhớ đến bạn nên muốn gửi một lá thư có mùi mật ong và hoa cúc. Chúc bạn hôm nay gặp toàn người dễ thương, chuyện gì cũng trôi chảy nhẹ tênh nhé!',
    pastryGift: 'Bánh Mousse Đào Tiên Mật Ong',
    pastryEmoji: '🍑',
  },
  {
    title: 'Lời nhắn bí mật đặt dưới đĩa bánh ngọt',
    body: 'Bạn biết không, điều ngọt ngào nhất trong tiệm bánh này không phải là đường hay kem, mà chính là sự hiện diện của bạn. Hãy tự thưởng cho mình một khoảng nghỉ ngắn và nhâm nhi món bánh nhỏ này thật vui vẻ nha!',
    pastryGift: 'Bánh Cuộn Matcha Kem Sữa',
    pastryEmoji: '🍰',
  },
];

export function generateDailyLoveLetter(
  characters: Character[],
  dateKey = getTodayDateKey()
): SeasonalLoveLetter {
  const seasonMeta = getCurrentSeason();
  const realChars = characters.filter((c) => !c.isDemo && c.name?.trim());
  const seed = dateKey
    .split('')
    .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const template = SEASONAL_LETTER_POOL[Math.abs(seed) % SEASONAL_LETTER_POOL.length];

  let senderName = 'Bé Thỏ Melody · Chủ Tiệc Trà';
  let senderEmoji = '🐰';
  let senderAvatar: string | undefined;

  if (realChars.length > 0) {
    const picked = realChars[Math.abs(seed) % realChars.length];
    senderName = picked.name;
    senderEmoji = picked.emoji || '🧁';
    senderAvatar = picked.avatar || undefined;
  } else {
    const buddy = DEFAULT_BAKERY_FRIENDS[Math.abs(seed) % DEFAULT_BAKERY_FRIENDS.length];
    senderName = buddy.name;
    senderEmoji = buddy.avatar;
  }

  return {
    id: `letter-${dateKey}-${Math.random().toString(36).slice(2, 6)}`,
    dateKey,
    season: seasonMeta.season,
    seasonLabel: seasonMeta.label,
    senderName,
    senderEmoji,
    senderAvatar,
    title: template.title,
    body: template.body,
    pastryGift: template.pastryGift,
    pastryEmoji: template.pastryEmoji,
    sealColor: seasonMeta.sealColor,
    openedAt: Date.now(),
  };
}

export function createDefaultSweetGardenState(): SweetGardenLocalState {
  return {
    friends: DEFAULT_BAKERY_FRIENDS,
    cakes: [],
    loveLetters: [],
    lastLetterDate: '',
    customCakes: [],
    charAffection: {},
    countdowns: [
      {
        id: 'cd-welcome-bakery',
        title: 'Ngày Hẹn Tiệc Trà Tiệm Bánh Giấc Mơ',
        emoji: '🎂',
        date: getTodayDateKey(),
        repeatYearly: true,
        category: 'anniversary',
        note: 'Ngày kỷ niệm ngọt ngào của riêng khu vườn tiệm bánh ♡',
        claimedYears: [],
        createdAt: Date.now(),
      },
    ],
    wishes: [
      {
        id: 'wish-seed-1',
        author: 'Bé Thỏ Melody',
        text: 'Chúc mọi ngày của bạn đều dịu dàng, ấm áp và ngập tràn vị bánh ngọt ♡',
        ribbonColor: 'rose',
        charm: '🌸',
        blessings: 3,
        createdAt: Date.now() - 86400000,
        slotIndex: 1,
      },
      {
        id: 'wish-seed-2',
        author: 'Tiểu Tiên Ánh Trăng',
        text: 'Mong mọi nhân vật và câu chuyện bạn ấp ủ đều nở hoa rực rỡ nhất ✨',
        ribbonColor: 'sky',
        charm: '⭐',
        blessings: 2,
        createdAt: Date.now() - 43200000,
        slotIndex: 4,
      },
    ],
    moodEntries: {},
    claimedMoodMilestones: {},
    seenReceivedCakeIds: [],
  };
}

export function readSweetGardenLocalState(): SweetGardenLocalState {
  const defaults = createDefaultSweetGardenState();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(SWEET_GARDEN_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SweetGardenLocalState>;
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      friends:
        Array.isArray(parsed.friends) && parsed.friends.length > 0
          ? parsed.friends
          : defaults.friends,
      cakes: Array.isArray(parsed.cakes) ? parsed.cakes : [],
      loveLetters: Array.isArray(parsed.loveLetters) ? parsed.loveLetters : [],
      lastLetterDate: typeof parsed.lastLetterDate === 'string' ? parsed.lastLetterDate : '',
      customCakes: Array.isArray(parsed.customCakes) ? parsed.customCakes : [],
      charAffection:
        parsed.charAffection && typeof parsed.charAffection === 'object'
          ? parsed.charAffection
          : {},
      countdowns: Array.isArray(parsed.countdowns) ? parsed.countdowns : defaults.countdowns,
      wishes: Array.isArray(parsed.wishes) && parsed.wishes.length > 0 ? parsed.wishes : defaults.wishes,
      moodEntries:
        parsed.moodEntries && typeof parsed.moodEntries === 'object' ? parsed.moodEntries : {},
      claimedMoodMilestones:
        parsed.claimedMoodMilestones && typeof parsed.claimedMoodMilestones === 'object'
          ? parsed.claimedMoodMilestones
          : {},
      seenReceivedCakeIds: Array.isArray(parsed.seenReceivedCakeIds)
        ? parsed.seenReceivedCakeIds
        : [],
    };
  } catch {
    return defaults;
  }
}

export function writeSweetGardenLocalState(state: SweetGardenLocalState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SWEET_GARDEN_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(SWEET_GARDEN_EVENT));
    notifyLocalModuleMutated(SWEET_GARDEN_STORAGE_KEY);
  } catch {
    // ignore storage quota errors
  }
}

export function mergeFriendshipCakes(
  localCakes: FriendshipCakeGift[],
  remoteCakes: FriendshipCakeGift[]
): FriendshipCakeGift[] {
  const byId = new Map<string, FriendshipCakeGift>();
  for (const cake of [...localCakes, ...remoteCakes]) {
    if (!cake || typeof cake.id !== 'string') continue;
    const prev = byId.get(cake.id);
    if (!prev) {
      byId.set(cake.id, cake);
    } else {
      byId.set(cake.id, {
        ...prev,
        ...cake,
        openedAt: prev.openedAt || cake.openedAt,
        thankedAt: prev.thankedAt || cake.thankedAt,
        thankNote: cake.thankNote || prev.thankNote,
      });
    }
  }
  return Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function mergeWishRibbons(
  localWishes: WishRibbonItem[],
  remoteWishes: WishRibbonItem[]
): WishRibbonItem[] {
  const byId = new Map<string, WishRibbonItem>();
  for (const wish of [...localWishes, ...remoteWishes]) {
    if (!wish || typeof wish.id !== 'string') continue;
    const prev = byId.get(wish.id);
    if (!prev) {
      byId.set(wish.id, wish);
    } else {
      byId.set(wish.id, {
        ...prev,
        ...wish,
        blessings: Math.max(prev.blessings || 0, wish.blessings || 0),
      });
    }
  }
  return Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function computeDaysUntilCountdown(
  dateStr: string,
  repeatYearly: boolean,
  now = new Date()
): { daysLeft: number; isToday: boolean; isPast: boolean; targetDateLabel: string } {
  const parts = dateStr.split('-').map((n) => Number(n));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return { daysLeft: 0, isToday: false, isPast: false, targetDateLabel: dateStr };
  }
  const [y, m, d] = parts;
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let target = new Date(repeatYearly ? now.getFullYear() : y, m - 1, d);
  if (repeatYearly && target.getTime() < todayMidnight.getTime()) {
    target = new Date(now.getFullYear() + 1, m - 1, d);
  }
  const diffDays = Math.round((target.getTime() - todayMidnight.getTime()) / 86400000);
  const label = `${String(target.getDate()).padStart(2, '0')}/${String(target.getMonth() + 1).padStart(2, '0')}/${target.getFullYear()}`;
  return {
    daysLeft: diffDays,
    isToday: diffDays === 0,
    isPast: diffDays < 0,
    targetDateLabel: label,
  };
}

export function isCakeAddressedToUser(
  cake: FriendshipCakeGift,
  userIds: string[],
  userNames: string[]
): boolean {
  const normIds = new Set(userIds.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const normNames = new Set(userNames.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const toId = (cake.toId || '').trim().toLowerCase();
  const toName = (cake.toName || '').trim().toLowerCase();
  if (toId === 'me' || toId === 'owner' || toId === 'self') return true;
  if (normIds.has(toId) || normNames.has(toName)) return true;
  return false;
}
