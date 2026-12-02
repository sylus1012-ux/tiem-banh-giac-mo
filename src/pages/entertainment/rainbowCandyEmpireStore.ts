import { useCallback, useEffect, useState } from 'react';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../../utils/appSync';

export const RAINBOW_CANDY_EMPIRE_STORAGE_KEY = 'tbgm_rainbow_candy_empire_v1';

export type EmpireCategoryId = 'all' | 'craft' | 'bakery' | 'memory' | 'magic';

export type EmpireStudioId =
  | 'candy-jar'
  | 'photobooth'
  | 'cloud-post'
  | 'bento-cake'
  | 'star-wishes'
  | 'gift-box'
  | 'terrarium'
  | 'perfume'
  | 'claw-machine'
  | 'knitting'
  | 'moon-cinema'
  | 'parfait'
  | 'flower-boutique'
  | 'music-box'
  | 'countdown'
  | 'mood-jelly'
  | 'tea-party'
  | 'toploader'
  | 'snowglobe'
  | 'fortune-cookie'
  | 'picnic';

export interface EmpireStudioMeta {
  id: EmpireStudioId;
  order: number;
  title: string;
  subtitle: string;
  emoji: string;
  category: Exclude<EmpireCategoryId, 'all'>;
  categoryLabel: string;
  accentBg: string;
  accentBorder: string;
}

export const EMPIRE_CATEGORIES: Array<{ id: EmpireCategoryId; label: string }> = [
  { id: 'all', label: 'Tất cả (21)' },
  { id: 'bakery', label: 'Bếp Ngọt & Trà' },
  { id: 'craft', label: 'Thủ Công & Quà' },
  { id: 'memory', label: 'Kỷ Niệm & Ảnh' },
  { id: 'magic', label: 'Chill & Phép Thuật' },
];

export const EMPIRE_STUDIOS: EmpireStudioMeta[] = [
  {
    id: 'candy-jar',
    order: 1,
    title: 'Hũ Kẹo Lời Nhắn Ngọt Ngào',
    subtitle: 'Lắc hũ kẹo sao pastel rút lời chúc & bỏ thêm kẹo kỷ niệm',
    emoji: '🍬',
    category: 'magic',
    categoryLabel: 'Chill & Phép Thuật',
    accentBg: 'bg-pink-50 dark:bg-pink-950/35',
    accentBorder: 'border-pink-200 dark:border-pink-800/70',
  },
  {
    id: 'photobooth',
    order: 2,
    title: 'Photobooth Sticker 4 Tấm',
    subtitle: 'Ghép 4 ảnh khung pastel kiểu Hàn, dán sticker & tải ảnh PNG',
    emoji: '📸',
    category: 'memory',
    categoryLabel: 'Kỷ Niệm & Ảnh',
    accentBg: 'bg-rose-50 dark:bg-rose-950/35',
    accentBorder: 'border-rose-200 dark:border-rose-800/70',
  },
  {
    id: 'cloud-post',
    order: 3,
    title: 'Bưu Điện Bồ Câu Mây Hồng',
    subtitle: 'Viết thư đóng dấu sáp trái tim & hẹn ngày mở hộp thời gian',
    emoji: '🕊️',
    category: 'memory',
    categoryLabel: 'Kỷ Niệm & Ảnh',
    accentBg: 'bg-sky-50 dark:bg-sky-950/35',
    accentBorder: 'border-sky-200 dark:border-sky-800/70',
  },
  {
    id: 'bento-cake',
    order: 4,
    title: 'Lò Nướng Bánh Bento Tự Trang Trí',
    subtitle: 'Chọn cốt bánh, bắt kem ren, xếp dâu tây & cất tủ trưng bày',
    emoji: '🎂',
    category: 'bakery',
    categoryLabel: 'Bếp Ngọt & Trà',
    accentBg: 'bg-amber-50 dark:bg-amber-950/35',
    accentBorder: 'border-amber-200 dark:border-amber-800/70',
  },
  {
    id: 'star-wishes',
    order: 5,
    title: 'Bầu Trời Đêm & Hứng Sao Băng',
    subtitle: 'Chạm bắt sao băng gửi điều ước treo lên chòm sao Yuumi',
    emoji: '🌠',
    category: 'magic',
    categoryLabel: 'Chill & Phép Thuật',
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/35',
    accentBorder: 'border-indigo-200 dark:border-indigo-800/70',
  },
  {
    id: 'gift-box',
    order: 6,
    title: 'Quầy Đóng Hộp Quà Ribbon',
    subtitle: 'Chọn hộp pastel, giấy gói, thắt nơ ruy băng & viết thiệp tay',
    emoji: '🎁',
    category: 'craft',
    categoryLabel: 'Thủ Công & Quà',
    accentBg: 'bg-fuchsia-50 dark:bg-fuchsia-950/35',
    accentBorder: 'border-fuchsia-200 dark:border-fuchsia-800/70',
  },
  {
    id: 'terrarium',
    order: 7,
    title: 'Vườn Kính Nhỏ Pastel Terrarium',
    subtitle: 'Sắp xếp rêu hồng, nấm phát sáng, thỏ trắng trong lọ pha lê',
    emoji: '🌷',
    category: 'craft',
    categoryLabel: 'Thủ Công & Quà',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/35',
    accentBorder: 'border-emerald-200 dark:border-emerald-800/70',
  },
  {
    id: 'perfume',
    order: 8,
    title: 'Tiệm Pha Chế Nước Hoa Giấc Mơ',
    subtitle: 'Mix 3 tầng hương ngọt, chọn chai nơ ren & xuất thẻ mùi hương',
    emoji: '🧴',
    category: 'craft',
    categoryLabel: 'Thủ Công & Quà',
    accentBg: 'bg-purple-50 dark:bg-purple-950/35',
    accentBorder: 'border-purple-200 dark:border-purple-800/70',
  },
  {
    id: 'claw-machine',
    order: 9,
    title: 'Máy Gắp Thú Bông Cầu Vồng',
    subtitle: 'Điều khiển cần gắp gấu dâu, mèo bánh kem trưng lên kệ phòng',
    emoji: '🧸',
    category: 'magic',
    categoryLabel: 'Chill & Phép Thuật',
    accentBg: 'bg-pink-50 dark:bg-pink-950/35',
    accentBorder: 'border-pink-200 dark:border-pink-800/70',
  },
  {
    id: 'knitting',
    order: 10,
    title: 'Góc Đan Khăn & Khâu Gấu Bông',
    subtitle: 'Chọn màu len pastel, họa tiết dâu tim & thêu tên Yuumi',
    emoji: '🧶',
    category: 'craft',
    categoryLabel: 'Thủ Công & Quà',
    accentBg: 'bg-orange-50 dark:bg-orange-950/35',
    accentBorder: 'border-orange-200 dark:border-orange-800/70',
  },
  {
    id: 'moon-cinema',
    order: 11,
    title: 'Rạp Chiếu Phim Dưới Ánh Trăng',
    subtitle: 'Chọn phim, pha bắp rang bơ soda dâu & in cuống vé kỷ niệm',
    emoji: '🍿',
    category: 'memory',
    categoryLabel: 'Kỷ Niệm & Ảnh',
    accentBg: 'bg-violet-50 dark:bg-violet-950/35',
    accentBorder: 'border-violet-200 dark:border-violet-800/70',
  },
  {
    id: 'parfait',
    order: 12,
    title: 'Quán Kem Cuộn & Parfait Ly',
    subtitle: 'Xếp 5 tầng kem dâu, thạch đào, sốt socola & chấm độ ngọt',
    emoji: '🍨',
    category: 'bakery',
    categoryLabel: 'Bếp Ngọt & Trà',
    accentBg: 'bg-rose-50 dark:bg-rose-950/35',
    accentBorder: 'border-rose-200 dark:border-rose-800/70',
  },
  {
    id: 'flower-boutique',
    order: 13,
    title: 'Tiệm Hoa Bó Tay Ngôn Ngữ Hoa',
    subtitle: 'Bó hoa từ 18+ loài hoa ý nghĩa lãng mạn kèm giấy gói lụa',
    emoji: '💐',
    category: 'craft',
    categoryLabel: 'Thủ Công & Quà',
    accentBg: 'bg-pink-50 dark:bg-pink-950/35',
    accentBorder: 'border-pink-200 dark:border-pink-800/70',
  },
  {
    id: 'music-box',
    order: 14,
    title: 'Hộp Nhạc Dây Cót Cổ Tích',
    subtitle: 'Lên dây cót bấm nốt chuông trong trẻo & nghe bản ru ngủ',
    emoji: '🎠',
    category: 'magic',
    categoryLabel: 'Chill & Phép Thuật',
    accentBg: 'bg-cyan-50 dark:bg-cyan-950/35',
    accentBorder: 'border-cyan-200 dark:border-cyan-800/70',
  },
  {
    id: 'countdown',
    order: 15,
    title: 'Lịch Đếm Ngược Ngày Đặc Biệt',
    subtitle: 'Đếm ngược sinh nhật, mốc kỷ niệm & ngày hẹn ngọt ngào',
    emoji: '🗓️',
    category: 'memory',
    categoryLabel: 'Kỷ Niệm & Ảnh',
    accentBg: 'bg-red-50 dark:bg-red-950/35',
    accentBorder: 'border-red-200 dark:border-red-800/70',
  },
  {
    id: 'mood-jelly',
    order: 16,
    title: 'Sổ Sticker Tâm Trạng Hàng Ngày',
    subtitle: 'Dán viên thạch cảm xúc lên lịch tháng thành bảng màu pastel',
    emoji: '🫧',
    category: 'memory',
    categoryLabel: 'Kỷ Niệm & Ảnh',
    accentBg: 'bg-teal-50 dark:bg-teal-950/35',
    accentBorder: 'border-teal-200 dark:border-teal-800/70',
  },
  {
    id: 'tea-party',
    order: 17,
    title: 'Bàn Tiệc Trà Chiều & Macaron 3 Tầng',
    subtitle: 'Bày khay bánh 3 tầng, mời nhân vật uống trà & nghe lời khen',
    emoji: '🫖',
    category: 'bakery',
    categoryLabel: 'Bếp Ngọt & Trà',
    accentBg: 'bg-amber-50 dark:bg-amber-950/35',
    accentBorder: 'border-amber-200 dark:border-amber-800/70',
  },
  {
    id: 'toploader',
    order: 18,
    title: 'Tủ Thẻ Bo Góc Photocard Lấp Lánh',
    subtitle: 'Trang trí toploader ngọc trai, cánh bướm & ánh kim hologram',
    emoji: '🪪',
    category: 'memory',
    categoryLabel: 'Kỷ Niệm & Ảnh',
    accentBg: 'bg-fuchsia-50 dark:bg-fuchsia-950/35',
    accentBorder: 'border-fuchsia-200 dark:border-fuchsia-800/70',
  },
  {
    id: 'snowglobe',
    order: 19,
    title: 'Quả Cầu Tuyết Bốn Mùa',
    subtitle: 'Tạo khung cảnh trong cầu thủy tinh & lắc nhẹ ngắm tuyết hoa',
    emoji: '❄️',
    category: 'magic',
    categoryLabel: 'Chill & Phép Thuật',
    accentBg: 'bg-sky-50 dark:bg-sky-950/35',
    accentBorder: 'border-sky-200 dark:border-sky-800/70',
  },
  {
    id: 'fortune-cookie',
    order: 20,
    title: 'Quầy Bói Bánh Quy May Mắn',
    subtitle: 'Bẻ bánh quy giòn mở lời tiên tri ngọt, con số & món hợp mệnh',
    emoji: '🥠',
    category: 'bakery',
    categoryLabel: 'Bếp Ngọt & Trà',
    accentBg: 'bg-yellow-50 dark:bg-yellow-950/35',
    accentBorder: 'border-yellow-200 dark:border-yellow-800/70',
  },
  {
    id: 'picnic',
    order: 21,
    title: 'Sổ Kỷ Niệm Chuyến Dã Ngoại Bãi Cỏ',
    subtitle: 'Trải khăn caro hồng dưới hoa anh đào, xếp giỏ dâu & đĩa nhạc',
    emoji: '🧺',
    category: 'bakery',
    categoryLabel: 'Bếp Ngọt & Trà',
    accentBg: 'bg-lime-50 dark:bg-lime-950/35',
    accentBorder: 'border-lime-200 dark:border-lime-800/70',
  },
];

export interface EmpireCandyNote {
  id: string;
  text: string;
  from: string;
  color: string;
  emoji: string;
  createdAt: string;
}

export interface EmpirePhotoboothStrip {
  id: string;
  frameId: string;
  stickerId: string;
  caption: string;
  dateLabel: string;
  photos: [string, string, string, string];
  createdAt: string;
}

export interface EmpireLetter {
  id: string;
  to: string;
  title: string;
  body: string;
  paperId: string;
  sealId: string;
  unlockDate: string; // YYYY-MM-DD
  opened: boolean;
  createdAt: string;
}

export interface EmpireBentoCake {
  id: string;
  name: string;
  sponge: string;
  frosting: string;
  toppings: string[];
  candle: string;
  message: string;
  createdAt: string;
}

export interface EmpireStarWish {
  id: string;
  text: string;
  xPct: number;
  yPct: number;
  color: string;
  createdAt: string;
}

export interface EmpireGiftBox {
  id: string;
  to: string;
  boxColor: string;
  pattern: string;
  ribbonColor: string;
  item: string;
  note: string;
  createdAt: string;
}

export interface EmpireTerrarium {
  id: string;
  title: string;
  vessel: string;
  base: string;
  items: string[];
  createdAt: string;
}

export interface EmpirePerfume {
  id: string;
  name: string;
  topNote: string;
  heartNote: string;
  baseNote: string;
  bottleStyle: string;
  liquidColor: string;
  createdAt: string;
}

export interface EmpirePlushieWin {
  id: string;
  plushieId: string;
  name: string;
  emoji: string;
  rarity: 'Thường' | 'Hiếm' | 'Cực Hiếm';
  color: string;
  wonAt: string;
}

export interface EmpireKnitCraft {
  id: string;
  kind: 'scarf' | 'plushie';
  title: string;
  primaryColor: string;
  secondaryColor: string;
  pattern: string;
  embroidery: string;
  createdAt: string;
}

export interface EmpireCinemaTicket {
  id: string;
  movieTitle: string;
  genre: string;
  companion: string;
  snack: string;
  seat: string;
  themeColor: string;
  createdAt: string;
}

export interface EmpireParfait {
  id: string;
  name: string;
  base: string;
  iceCream: string;
  fruit: string;
  sauce: string;
  topping: string;
  sweetScore: number;
  createdAt: string;
}

export interface EmpireBouquet {
  id: string;
  title: string;
  flowers: string[];
  wrapColor: string;
  ribbon: string;
  message: string;
  createdAt: string;
}

export interface EmpireMusicMelody {
  id: string;
  name: string;
  notes: number[];
  figure: string;
  createdAt: string;
}

export interface EmpireCountdown {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  emoji: string;
  accent: string;
  note: string;
}

export interface EmpireMoodEntry {
  dateKey: string; // YYYY-MM-DD
  moodId: string;
  note: string;
}

export interface EmpireTeaMemory {
  id: string;
  tea: string;
  tier1: string;
  tier2: string;
  tier3: string;
  guests: string[];
  compliment: string;
  createdAt: string;
}

export interface EmpireToploader {
  id: string;
  title: string;
  imageUrl: string;
  holoStyle: string;
  charms: string[];
  caption: string;
  createdAt: string;
}

export interface EmpireSnowglobe {
  id: string;
  title: string;
  scene: string;
  particle: string;
  plaque: string;
  baseColor: string;
  createdAt: string;
}

export interface EmpireFortune {
  id: string;
  flavor: string;
  message: string;
  luckyNumber: number;
  luckyDessert: string;
  luckyColor: string;
  createdAt: string;
}

export interface EmpirePicnic {
  id: string;
  title: string;
  blanket: string;
  items: string[];
  dateLabel: string;
  caption: string;
  createdAt: string;
}

export interface RainbowCandyEmpireState {
  visitedStudios: Record<string, boolean>;
  candyJar: EmpireCandyNote[];
  photobooths: EmpirePhotoboothStrip[];
  letters: EmpireLetter[];
  cakes: EmpireBentoCake[];
  starWishes: EmpireStarWish[];
  giftBoxes: EmpireGiftBox[];
  terrariums: EmpireTerrarium[];
  perfumes: EmpirePerfume[];
  plushies: EmpirePlushieWin[];
  knits: EmpireKnitCraft[];
  tickets: EmpireCinemaTicket[];
  parfaits: EmpireParfait[];
  bouquets: EmpireBouquet[];
  melodies: EmpireMusicMelody[];
  countdowns: EmpireCountdown[];
  moods: Record<string, EmpireMoodEntry>;
  teaMemories: EmpireTeaMemory[];
  toploaders: EmpireToploader[];
  snowglobes: EmpireSnowglobe[];
  fortunes: EmpireFortune[];
  picnics: EmpirePicnic[];
}

const DEFAULT_CANDY_NOTES: EmpireCandyNote[] = [
  {
    id: 'starter-candy-1',
    text: 'Hôm nay Yuumi đã cố gắng rất nhiều rồi, uống một ngụm trà sữa dâu và cười thật tươi nhé!',
    from: 'Trợ Lý Kẹo Ngọt',
    color: '#fbcfe8',
    emoji: '🍓',
    createdAt: '2026-12-01',
  },
  {
    id: 'starter-candy-2',
    text: 'Mỗi khi mệt mỏi cứ mở hũ kẹo này ra nha, cả Đế Quốc Kẹo Cầu Vồng luôn ở đây ôm anh thật chặt!',
    from: 'Tiệm Bánh Giấc Mơ',
    color: '#ddd6fe',
    emoji: '🎀',
    createdAt: '2026-12-01',
  },
  {
    id: 'starter-candy-3',
    text: 'Chúc anh Yuumi một ngày ngọt như bánh macaron dâu tây và dịu êm như mây hồng buổi sớm ✨',
    from: 'Gấu Bông Dâu',
    color: '#bae6fd',
    emoji: '☁️',
    createdAt: '2026-12-01',
  },
  {
    id: 'starter-candy-4',
    text: 'Một nụ cười của anh làm cả bầu trời cầu vồng bừng sáng hơn gấp ngàn lần luôn đó 🩵',
    from: 'Thỏ Kem Vani',
    color: '#fef08a',
    emoji: '🌟',
    createdAt: '2026-12-01',
  },
];

const DEFAULT_STAR_WISHES: EmpireStarWish[] = [
  {
    id: 'starter-star-1',
    text: 'Mong mọi ngày của Yuumi đều bình yên, vui vẻ và ngọt ngào ✨',
    xPct: 24,
    yPct: 30,
    color: '#fde68a',
    createdAt: '2026-12-01',
  },
  {
    id: 'starter-star-2',
    text: 'Tiệm Bánh Giấc Mơ lúc nào cũng ngập tràn cảm hứng sáng tạo!',
    xPct: 68,
    yPct: 42,
    color: '#f9a8d4',
    createdAt: '2026-12-01',
  },
];

const DEFAULT_COUNTDOWNS: EmpireCountdown[] = [
  {
    id: 'starter-cd-1',
    title: 'Đêm Giáng Sinh Ngọt Ngào',
    date: '2026-12-25',
    emoji: '🎄',
    accent: '#fb7185',
    note: 'Cả tiệm bánh cùng nướng bánh khúc cây dâu tây!',
  },
  {
    id: 'starter-cd-2',
    title: 'Đón Năm Mới 2027',
    date: '2027-01-01',
    emoji: '🎆',
    accent: '#a78bfa',
    note: 'Ngắm pháo hoa cầu vồng và mở ước nguyện mới!',
  },
];

export function createDefaultEmpireState(): RainbowCandyEmpireState {
  return {
    visitedStudios: {},
    candyJar: DEFAULT_CANDY_NOTES,
    photobooths: [],
    letters: [],
    cakes: [],
    starWishes: DEFAULT_STAR_WISHES,
    giftBoxes: [],
    terrariums: [],
    perfumes: [],
    plushies: [],
    knits: [],
    tickets: [],
    parfaits: [],
    bouquets: [],
    melodies: [],
    countdowns: DEFAULT_COUNTDOWNS,
    moods: {},
    teaMemories: [],
    toploaders: [],
    snowglobes: [],
    fortunes: [],
    picnics: [],
  };
}

export function loadEmpireState(): RainbowCandyEmpireState {
  const base = createDefaultEmpireState();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(RAINBOW_CANDY_EMPIRE_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<RainbowCandyEmpireState>;
    return {
      ...base,
      ...parsed,
      visitedStudios: { ...(parsed.visitedStudios || {}) },
      candyJar: Array.isArray(parsed.candyJar) && parsed.candyJar.length > 0 ? parsed.candyJar : base.candyJar,
      photobooths: Array.isArray(parsed.photobooths) ? parsed.photobooths : [],
      letters: Array.isArray(parsed.letters) ? parsed.letters : [],
      cakes: Array.isArray(parsed.cakes) ? parsed.cakes : [],
      starWishes: Array.isArray(parsed.starWishes) ? parsed.starWishes : base.starWishes,
      giftBoxes: Array.isArray(parsed.giftBoxes) ? parsed.giftBoxes : [],
      terrariums: Array.isArray(parsed.terrariums) ? parsed.terrariums : [],
      perfumes: Array.isArray(parsed.perfumes) ? parsed.perfumes : [],
      plushies: Array.isArray(parsed.plushies) ? parsed.plushies : [],
      knits: Array.isArray(parsed.knits) ? parsed.knits : [],
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : [],
      parfaits: Array.isArray(parsed.parfaits) ? parsed.parfaits : [],
      bouquets: Array.isArray(parsed.bouquets) ? parsed.bouquets : [],
      melodies: Array.isArray(parsed.melodies) ? parsed.melodies : [],
      countdowns: Array.isArray(parsed.countdowns) ? parsed.countdowns : base.countdowns,
      moods: parsed.moods && typeof parsed.moods === 'object' ? parsed.moods : {},
      teaMemories: Array.isArray(parsed.teaMemories) ? parsed.teaMemories : [],
      toploaders: Array.isArray(parsed.toploaders) ? parsed.toploaders : [],
      snowglobes: Array.isArray(parsed.snowglobes) ? parsed.snowglobes : [],
      fortunes: Array.isArray(parsed.fortunes) ? parsed.fortunes : [],
      picnics: Array.isArray(parsed.picnics) ? parsed.picnics : [],
    };
  } catch {
    return base;
  }
}

export function saveEmpireState(state: RainbowCandyEmpireState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RAINBOW_CANDY_EMPIRE_STORAGE_KEY, JSON.stringify(state));
    notifyLocalModuleMutated(RAINBOW_CANDY_EMPIRE_STORAGE_KEY);
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function useRainbowCandyEmpireStore() {
  const [state, setState] = useState<RainbowCandyEmpireState>(() => loadEmpireState());

  useEffect(() => {
    const handleSynced = () => {
      setState(loadEmpireState());
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, handleSynced);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, handleSynced);
  }, []);

  const updateState = useCallback(
    (updater: (prev: RainbowCandyEmpireState) => RainbowCandyEmpireState) => {
      setState((prev) => {
        const next = updater(prev);
        saveEmpireState(next);
        return next;
      });
    },
    []
  );

  return { state, updateState };
}

export function getStudioItemCount(state: RainbowCandyEmpireState, id: EmpireStudioId): number {
  switch (id) {
    case 'candy-jar':
      return state.candyJar.length;
    case 'photobooth':
      return state.photobooths.length;
    case 'cloud-post':
      return state.letters.length;
    case 'bento-cake':
      return state.cakes.length;
    case 'star-wishes':
      return state.starWishes.length;
    case 'gift-box':
      return state.giftBoxes.length;
    case 'terrarium':
      return state.terrariums.length;
    case 'perfume':
      return state.perfumes.length;
    case 'claw-machine':
      return state.plushies.length;
    case 'knitting':
      return state.knits.length;
    case 'moon-cinema':
      return state.tickets.length;
    case 'parfait':
      return state.parfaits.length;
    case 'flower-boutique':
      return state.bouquets.length;
    case 'music-box':
      return state.melodies.length;
    case 'countdown':
      return state.countdowns.length;
    case 'mood-jelly':
      return Object.keys(state.moods).length;
    case 'tea-party':
      return state.teaMemories.length;
    case 'toploader':
      return state.toploaders.length;
    case 'snowglobe':
      return state.snowglobes.length;
    case 'fortune-cookie':
      return state.fortunes.length;
    case 'picnic':
      return state.picnics.length;
  }
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function todayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
