import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Clock,
  Coffee,
  Cookie,
  Heart,
  History,
  MessageSquareHeart,
  Pin,
  Sparkles,
  TicketCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  CandyIcon,
  KonpeitoIcon,
  StarIcon,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
} from '../components/KonpeitoIcon';
import { useBakery } from '../context/BakeryContext';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../utils/appSync';

const CozyPastelFeatures = React.lazy(() =>
  import('./dreamnight/CozyPastelFeatures').then((m) => ({ default: m.CozyPastelFeatures }))
);
const CreepyCuteFeatures = React.lazy(() =>
  import('./dreamnight/CreepyCuteFeatures').then((m) => ({ default: m.CreepyCuteFeatures }))
);

type TeaLoungeTab =
  | 'all'
  | 'fortune'
  | 'teabar'
  | 'guestbook'
  | 'stampcard'
  | 'recipes'
  | 'bakery-orders'
  | 'bedtime-corner'
  | 'gothic-tea'
  | 'midnight-cookie'
  | 'shadow-oven';

const MAX_DAILY_FORTUNES = 3;

interface CurrencyRewardSnapshot {
  dream: number;
  candy: number;
  star: number;
}

interface FortuneSlip {
  id: string;
  omen: string;
  emoji: string;
  message: string;
  luckyTreat: string;
  luckyNumber: number;
  dateKey: string;
  createdAt: number;
  rewards?: CurrencyRewardSnapshot;
}

interface CraftedDrink {
  id: string;
  name: string;
  base: string;
  topping: string;
  cream: string;
  emoji: string;
  note: string;
  createdAt: number;
  rewards?: CurrencyRewardSnapshot;
}

interface GuestbookNote {
  id: string;
  author: string;
  moodEmoji: string;
  colorKey: 'pink' | 'sky' | 'lavender' | 'butter' | 'mint';
  content: string;
  pinned?: boolean;
  likes: number;
  createdAt: number;
  rewards?: CurrencyRewardSnapshot;
}

interface TeaLoungeStorageState {
  fortuneHistory: FortuneSlip[];
  fortuneDailyDate: string;
  fortuneDailyCount: number;
  craftedDrinks: CraftedDrink[];
  guestbookNotes: GuestbookNote[];
  deletedNoteIds: string[];
  stamps: string[];
  completedCardsCount: number;
  lastFreeStampDate: string;
  unlockedRecipeIds: string[];
}

const STORAGE_KEY = 'tbgm_sweet_tea_lounge_v1';

// Legacy default note signatures to permanently strip so they never reappear
const LEGACY_DEFAULT_NOTE_IDS = new Set(['note-default-1', 'note-default-2']);
const LEGACY_DEFAULT_NOTE_SNIPPETS = [
  'Chào mừng bạn ghé Góc Tiệc Trà & Tiên Tri của Tiệm Bánh Giấc Mơ',
  'Nhạc tiệm bánh hay quá, vừa nghe nhạc vừa tách bánh quy tiên tri',
];

function isLegacyDefaultNote(note: Partial<GuestbookNote> | null | undefined): boolean {
  if (!note || typeof note.id !== 'string') return true;
  if (note.id.startsWith('note-default-') || LEGACY_DEFAULT_NOTE_IDS.has(note.id)) {
    return true;
  }
  const content = typeof note.content === 'string' ? note.content : '';
  return LEGACY_DEFAULT_NOTE_SNIPPETS.some((snippet) => content.includes(snippet));
}

const FORTUNE_POOL: Array<{
  omen: string;
  emoji: string;
  message: string;
  luckyTreat: string;
}> = [
  {
    omen: 'Đại Cát Ngọt Ngào',
    emoji: '🍓',
    message: 'Hôm nay mọi điều dịu dàng nhất đang mỉm cười với bạn. Một niềm vui bất ngờ sắp gõ cửa như hương bánh dâu vừa ra lò!',
    luckyTreat: 'Bánh Kem Dâu Tây My Melody',
  },
  {
    omen: 'Thượng Cát Hương Trà',
    emoji: '🫖',
    message: 'Giữa nhịp sống vội vã, một tách trà ấm và một giấc mơ đẹp sẽ giúp tâm hồn bạn nhẹ bẫng như mây hồng.',
    luckyTreat: 'Trà Bá Tước Kem Phô Mai',
  },
  {
    omen: 'Tinh Tú Rực Rỡ',
    emoji: '✨',
    message: 'Ý tưởng bạn đang ấp ủ sẽ sớm nở hoa rực rỡ. Hãy cứ tự tin bước tiếp với trái tim ấm áp nhé!',
    luckyTreat: 'Macaron Ánh Sao Đêm',
  },
  {
    omen: 'Hồng Phúc Viên Mãn',
    emoji: '🎀',
    message: 'Sự tử tế và ngọt ngào của bạn chính là phép thuật thu hút những người bạn chân thành nhất.',
    luckyTreat: 'Bánh Quy Trái Tim Bơ Pháp',
  },
  {
    omen: 'Bình Yên Tiệm Bánh',
    emoji: '🧁',
    message: 'Đừng quên dành cho bản thân 15 phút nghỉ ngơi thật êm ái hôm nay. Bạn xứng đáng với mọi điều tốt đẹp nhất!',
    luckyTreat: 'Cupcake Kem Tươi Vân Mây',
  },
  {
    omen: 'Cát Tường May Mắn',
    emoji: '🍀',
    message: 'Một cơ hội nhỏ nhưng đáng quý sẽ xuất hiện. Hãy đón nhận bằng nụ cười rạng rỡ nhất của bạn nha!',
    luckyTreat: 'Mousse Matcha Hokkaido',
  },
  {
    omen: 'Mộng Đẹp Đêm Sao',
    emoji: '🌙',
    message: 'Mọi mệt mỏi rồi sẽ tan biến như bọt sữa. Đêm nay bạn sẽ có một giấc mơ thật ngọt ngào và sâu giấc.',
    luckyTreat: 'Sữa Dâu Ấm Mật Ong',
  },
  {
    omen: 'Hỷ Sự Ngập Tràn',
    emoji: '🌸',
    message: 'Tin vui từ một người thân thương hoặc một dự định cũ sẽ mang lại cho bạn nguồn năng lượng tích cực cả tuần.',
    luckyTreat: 'Tart Dâu Rừng Phủ Tuyết',
  },
];

const TEA_BASES = [
  { id: 'earl-grey', label: 'Trà Bá Tước Earl Grey', emoji: '🫖', tag: 'Hương cam bergamot quý phái' },
  { id: 'strawberry-milk', label: 'Sữa Dâu Tươi Hokkaido', emoji: '🍓', tag: 'Ngọt dịu chuẩn tiệc trà My Melody' },
  { id: 'uji-matcha', label: 'Matcha Uji Kem Tươi', emoji: '🍵', tag: 'Thanh mát trà xanh Nhật Bản' },
  { id: 'peach-citrus', label: 'Trà Đào Hồng Cam Sả', emoji: '🍑', tag: 'Thơm mát sảng khoái' },
  { id: 'belgian-choco', label: 'Sô-cô-la Nóng Bỉ', emoji: '🍫', tag: 'Đậm đà ấm áp ngày mưa' },
  { id: 'butterfly-pea', label: 'Trà Hoa Đậu Biếc Ngân Hà', emoji: '🫐', tag: 'Sắc tím ánh sao mộng mơ' },
];

const TEA_TOPPINGS = [
  { id: 'brown-pearl', label: 'Trân Châu Đường Đen', emoji: '🧋' },
  { id: 'cheese-jelly', label: 'Thạch Phô Mai Viên', emoji: '🧀' },
  { id: 'egg-pudding', label: 'Pudding Trứng Mềm', emoji: '🍮' },
  { id: 'heart-berry', label: 'Thạch Dâu Tây Trái Tim', emoji: '💗' },
  { id: 'gold-boba', label: 'Trân Châu Hoàng Kim', emoji: '✨' },
  { id: 'crispy-peach', label: 'Đào Ngâm Giòn Ngọt', emoji: '🍑' },
];

const TEA_CREAMS = [
  { id: 'sea-cheese', label: 'Kem Cheese Muối Biển', emoji: '🥛' },
  { id: 'cloud-whip', label: 'Kem Tươi Vân Mây', emoji: '☁️' },
  { id: 'rose-foam', label: 'Bọt Sữa Hoa Hồng', emoji: '🌹' },
  { id: 'melody-cookie', label: 'Bánh Quy Tai Thỏ My Melody', emoji: '🐰' },
  { id: 'berry-drizzle', label: 'Sốt Dâu Rừng Lấp Lánh', emoji: '🍓' },
  { id: 'rainbow-sprinkle', label: 'Cốm Cầu Vồng Giấc Mơ', emoji: '🌈' },
];

const SECRET_RECIPES = [
  {
    id: 'recipe-melody-shortcake',
    title: 'Bánh Kem Dâu Tai Thỏ My Melody',
    emoji: '🍰',
    rarity: 'Huyền Thoại Tiệm Bánh',
    ingredients: 'Bột mì hoa hồng, Dâu tây Bạch Tuyết, Kem tươi Hokkaido, Nơ đường hồng pastel',
    secretTip: 'Phết một lớp si-rô hoa hồng mỏng lên cốt bánh khi còn ấm để giữ trọn độ mềm ẩm như mây.',
    story:
      'Công thức đầu tiên được Chủ Tiệm viết vào cuốn sổ bìa nhung hồng. Tương truyền bất kỳ ai thưởng thức miếng bánh này cùng một tách trà ấm đều sẽ tìm thấy một giấc mơ thật đẹp vào đêm hôm đó.',
  },
  {
    id: 'recipe-earl-grey-mist',
    title: 'Trà Bá Tước Sương Mai & Macaron Nơ Hồng',
    emoji: '🫖',
    rarity: 'Đặc Sản Tiệc Trà',
    ingredients: 'Lá trà Earl Grey ủ sương sớm, Sữa tươi nguyên kem, Vỏ hạnh nhân nghiền mịn, Mật ong rừng',
    secretTip: 'Ủ trà đúng 3 phút ở 92°C rồi rót qua rây bạc để hương cam bergamot lan tỏa dịu dàng nhất.',
    story:
      'Mỗi buổi sáng khi Tiệm Bánh Giấc Mơ vừa mở cửa lúc 06:00, hương trà Bá Tước hòa cùng tiếng nhạc du dương đã trở thành lời chào quen thuộc đón những vị khách đầu tiên.',
  },
  {
    id: 'recipe-starlight-cookie',
    title: 'Bánh Quy Cầu Phúc Ánh Sao Đêm',
    emoji: '🥠',
    rarity: 'Phép Thuật Cổ Điển',
    ingredients: 'Bơ lạt Pháp, Đường bột vani, Hạnh nhân lát nướng, Bụi sao Konpeito nghiền',
    secretTip: 'Gập bánh ngay trong 5 giây đầu khi vừa lấy khỏi lò để kẹp tờ giấy lời chúc vào giữa mà bánh vẫn giòn tan.',
    story:
      'Những chiếc bánh quy giòn rụm ẩn chứa thông điệp chữa lành được nướng riêng cho những tâm hồn cần một lời động viên ấm áp.',
  },
  {
    id: 'recipe-blueberry-cloud',
    title: 'Mousse Việt Quất Mây Xanh Linh Thú',
    emoji: '🫐',
    rarity: 'Bí Truyền Linh Thú',
    ingredients: 'Việt quất tươi mọng, Sữa chua Hy Lạp, Gelatin thực vật, Hoa cẩm tú cầu đường',
    secretTip: 'Làm lạnh khuôn sứ trước 20 phút để lớp mousse mịn mượt như nhung.',
    story:
      'Món tráng miệng yêu thích nhất của các bé Linh Thú trong vườn tiệm bánh sau mỗi buổi chiều dạo chơi.',
  },
  {
    id: 'recipe-rose-cupcake',
    title: 'Cupcake Hoa Hồng Kem Bơ Nơ Ren',
    emoji: '🧁',
    rarity: 'Ngọt Ngào Cổ Tích',
    ingredients: 'Mứt cánh hoa hồng Đà Lạt, Bơ tươi đánh bông, Sữa đặc ngọt dịu, Dâu tây bi',
    secretTip: 'Thêm một giọt nước cốt chanh vàng vào kem bơ để vị ngọt thanh thoát không bao giờ ngấy.',
    story:
      'Chiếc bánh nhỏ xinh luôn nằm ở tầng cao nhất của khay trà chiều 3 tầng, tỏa hương thơm dịu nhẹ khắp góc tiệm.',
  },
  {
    id: 'recipe-crystal-snow',
    title: 'Bánh Tuyết Pha Lê Giấc Mơ',
    emoji: '❄️',
    rarity: 'Báu Vật Mùa Đông',
    ingredients: 'Vỏ mochi tuyết mềm, Nhân kem phô mai dâu rừng, Đường băng tinh khiết',
    secretTip: 'Thưởng thức khi bánh vừa mát lạnh để cảm nhận lớp vỏ mềm tan ngay đầu lưỡi.',
    story:
      'Công thức bí mật chỉ xuất hiện trong những đêm trăng sáng, mang lại may mắn và bình yên cho người sở hữu.',
  },
];

const NOTE_COLOR_STYLES: Record<
  GuestbookNote['colorKey'],
  { label: string; badge: string; border: string }
> = {
  pink: {
    label: 'Hồng Dâu',
    badge: 'bg-pink-100/55 border-pink-300/85',
    border: 'border-pink-300/85',
  },
  sky: {
    label: 'Xanh Mây',
    badge: 'bg-sky-100/55 border-sky-300/85',
    border: 'border-sky-300/85',
  },
  lavender: {
    label: 'Tím Mộng Mơ',
    badge: 'bg-purple-100/55 border-purple-300/85',
    border: 'border-purple-300/85',
  },
  butter: {
    label: 'Vàng Kem Bơ',
    badge: 'bg-amber-100/55 border-amber-300/85',
    border: 'border-amber-300/85',
  },
  mint: {
    label: 'Xanh Bạc Hà',
    badge: 'bg-emerald-100/55 border-emerald-300/85',
    border: 'border-emerald-300/85',
  },
};

function getTodayDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getCountdownToMidnightLabel(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, midnight.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${String(minutes).padStart(2, '0')}p`;
}

function formatDateTimeVi(timestamp: number): string {
  try {
    const d = new Date(timestamp);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    return `${hh}:${mm} · ${dd}/${mo}`;
  } catch {
    return '';
  }
}

function loadTeaLoungeState(): TeaLoungeStorageState {
  const today = getTodayDateString();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        fortuneHistory: [],
        fortuneDailyDate: today,
        fortuneDailyCount: 0,
        craftedDrinks: [],
        guestbookNotes: [],
        deletedNoteIds: ['note-default-1', 'note-default-2'],
        stamps: ['🍓', '🎀', '🧁'],
        completedCardsCount: 0,
        lastFreeStampDate: '',
        unlockedRecipeIds: ['recipe-melody-shortcake', 'recipe-earl-grey-mist'],
      };
    }
    const parsed = JSON.parse(raw) as Partial<TeaLoungeStorageState>;
    const deletedSet = new Set<string>([
      'note-default-1',
      'note-default-2',
      ...(Array.isArray(parsed.deletedNoteIds) ? parsed.deletedNoteIds : []),
    ]);

    const rawNotes = Array.isArray(parsed.guestbookNotes) ? parsed.guestbookNotes : [];
    const cleanedNotes = rawNotes
      .filter((note) => !isLegacyDefaultNote(note) && !deletedSet.has(note.id))
      .slice(0, 50);

    const history = Array.isArray(parsed.fortuneHistory)
      ? parsed.fortuneHistory.slice(0, 30)
      : [];

    // Calculate daily count accurately with automatic 00:00 reset
    const savedDate = typeof parsed.fortuneDailyDate === 'string' ? parsed.fortuneDailyDate : '';
    let dailyCount = 0;
    if (savedDate === today && typeof parsed.fortuneDailyCount === 'number') {
      dailyCount = Math.max(0, Math.min(MAX_DAILY_FORTUNES, parsed.fortuneDailyCount));
    } else {
      // Count how many slips in history were drawn today (00:00 local time onwards)
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const drawnToday = history.filter(
        (item) =>
          item.dateKey === today ||
          (typeof item.createdAt === 'number' && item.createdAt >= startOfToday.getTime())
      ).length;
      dailyCount = Math.min(MAX_DAILY_FORTUNES, drawnToday);
    }

    const cleanedState: TeaLoungeStorageState = {
      fortuneHistory: history,
      fortuneDailyDate: today,
      fortuneDailyCount: dailyCount,
      craftedDrinks: Array.isArray(parsed.craftedDrinks) ? parsed.craftedDrinks.slice(0, 30) : [],
      guestbookNotes: cleanedNotes,
      deletedNoteIds: Array.from(deletedSet),
      stamps: Array.isArray(parsed.stamps) ? parsed.stamps.slice(0, 10) : ['🍓', '🎀', '🧁'],
      completedCardsCount:
        typeof parsed.completedCardsCount === 'number' ? parsed.completedCardsCount : 0,
      lastFreeStampDate:
        typeof parsed.lastFreeStampDate === 'string' ? parsed.lastFreeStampDate : '',
      unlockedRecipeIds:
        Array.isArray(parsed.unlockedRecipeIds) && parsed.unlockedRecipeIds.length > 0
          ? parsed.unlockedRecipeIds
          : ['recipe-melody-shortcake', 'recipe-earl-grey-mist'],
    };

    // Persist cleaned state immediately so old default notes are permanently purged
    saveTeaLoungeState(cleanedState, false);
    return cleanedState;
  } catch {
    return {
      fortuneHistory: [],
      fortuneDailyDate: today,
      fortuneDailyCount: 0,
      craftedDrinks: [],
      guestbookNotes: [],
      deletedNoteIds: ['note-default-1', 'note-default-2'],
      stamps: ['🍓', '🎀', '🧁'],
      completedCardsCount: 0,
      lastFreeStampDate: '',
      unlockedRecipeIds: ['recipe-melody-shortcake', 'recipe-earl-grey-mist'],
    };
  }
}

function saveTeaLoungeState(state: TeaLoungeStorageState, broadcast = true): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (broadcast) {
      notifyLocalModuleMutated(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors in restricted WebViews
  }
}

interface TeaLoungeTrack {
  id: string;
  title: string;
  themeId: string;
  themeName: string;
  tempo: number;
  notes: number[];
  desc: string;
}

const TEA_MUSIC_THEMES = [
  { id: 'all', name: '🎶 Tất Cả Chủ Đề' },
  { id: 'royal-tea', name: '🫖 Tiệc Trà Hoàng Gia' },
  { id: 'starlight-lofi', name: '🌙 Đêm Ngân Hà Lofi' },
  { id: 'mint-blossom', name: '🌸 Mùa Xuân Bạc Hà' },
  { id: 'dream-bakery', name: '🍰 Tiệm Bánh Giấc Mơ' },
  { id: 'favorites', name: '💖 Yêu Thích Cá Nhân' },
] as const;

const TEA_LOUNGE_TRACKS: TeaLoungeTrack[] = [
  {
    id: 'track-royal-earl-grey',
    title: 'Vũ Điệu Trà Bá Tước',
    themeId: 'royal-tea',
    themeName: '🫖 Tiệc Trà Hoàng Gia',
    tempo: 2600,
    notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    desc: 'Giai điệu trà chiều thanh tao, sang trọng',
  },
  {
    id: 'track-royal-rose-waltz',
    title: 'Điệu Waltz Cánh Hồng Kem Bơ',
    themeId: 'royal-tea',
    themeName: '🫖 Tiệc Trà Hoàng Gia',
    tempo: 2900,
    notes: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33],
    desc: 'Nhẹ nhàng như tiếng tách sứ chạm nhau',
  },
  {
    id: 'track-starlight-drift',
    title: 'Trôi Giữa Dải Ngân Hà',
    themeId: 'starlight-lofi',
    themeName: '🌙 Đêm Ngân Hà Lofi',
    tempo: 3600,
    notes: [220.0, 261.63, 329.63, 392.0, 493.88],
    desc: 'Nhạc chill sâu lắng dưới ánh sao băng',
  },
  {
    id: 'track-moon-lullaby',
    title: 'Khúc Ru Trăng Non Ngọt Ngào',
    themeId: 'starlight-lofi',
    themeName: '🌙 Đêm Ngân Hà Lofi',
    tempo: 4000,
    notes: [196.0, 246.94, 293.66, 329.63, 392.0],
    desc: 'Êm dịu thư giãn tinh thần buổi tối',
  },
  {
    id: 'track-mint-chime',
    title: 'Chuông Gió Rừng Bạc Hà',
    themeId: 'mint-blossom',
    themeName: '🌸 Mùa Xuân Bạc Hà',
    tempo: 2200,
    notes: [329.63, 392.0, 440.0, 523.25, 659.25],
    desc: 'Tiếng chuông gió trong trẻo và hương lá mát',
  },
  {
    id: 'track-sakura-breeze',
    title: 'Gió Xuân Mùa Hoa Nở',
    themeId: 'mint-blossom',
    themeName: '🌸 Mùa Xuân Bạc Hà',
    tempo: 2500,
    notes: [261.63, 329.63, 392.0, 523.25, 587.33],
    desc: 'Nụ hoa bừng nở giữa khu vườn pastel',
  },
  {
    id: 'track-bakery-musicbox',
    title: 'Hộp Nhạc Tiệm Bánh Giấc Mơ',
    themeId: 'dream-bakery',
    themeName: '🍰 Tiệm Bánh Giấc Mơ',
    tempo: 2700,
    notes: [261.63, 293.66, 329.63, 440.0, 523.25, 659.25],
    desc: 'Hộp nhạc cổ tích thân thương ấm áp',
  },
  {
    id: 'track-melody-shortcake',
    title: 'Bánh Kem Dâu Tai Thỏ',
    themeId: 'dream-bakery',
    themeName: '🍰 Tiệm Bánh Giấc Mơ',
    tempo: 2400,
    notes: [293.66, 329.63, 392.0, 440.0, 587.33],
    desc: 'Giai điệu vui tươi ngọt ngào bên lò nướng',
  },
];

const FAVORITE_MUSIC_STORAGE_KEY = 'tbgm_sweet_tea_music_favorites_v1';

function loadFavoriteTrackIds(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITE_MUSIC_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function saveFavoriteTrackIds(ids: string[]): void {
  try {
    window.localStorage.setItem(FAVORITE_MUSIC_STORAGE_KEY, JSON.stringify(ids));
    notifyLocalModuleMutated(FAVORITE_MUSIC_STORAGE_KEY);
  } catch {
    // Ignore storage quota errors
  }
}

function SweetTeaMusicController() {
  const { pushToast } = useBakery();
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeThemeId, setActiveThemeId] = useState<string>('royal-tea');
  const [activeTrackId, setActiveTrackId] = useState<string>(TEA_LOUNGE_TRACKS[0].id);
  const [favoriteTrackIds, setFavoriteTrackIds] = useState<string[]>(() => loadFavoriteTrackIds());
  const [showTrackList, setShowTrackList] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const onExternalSync = () => {
      setFavoriteTrackIds(loadFavoriteTrackIds());
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onExternalSync);
    return () => {
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onExternalSync);
    };
  }, []);

  const currentTrack =
    TEA_LOUNGE_TRACKS.find((t) => t.id === activeTrackId) || TEA_LOUNGE_TRACKS[0];

  const visibleTracks = useMemo(() => {
    if (activeThemeId === 'favorites') {
      return TEA_LOUNGE_TRACKS.filter((t) => favoriteTrackIds.includes(t.id));
    }
    if (activeThemeId === 'all') {
      return TEA_LOUNGE_TRACKS;
    }
    return TEA_LOUNGE_TRACKS.filter((t) => t.themeId === activeThemeId);
  }, [activeThemeId, favoriteTrackIds]);

  const stopMusic = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const startMusicForTrack = useCallback((track: TeaLoungeTrack) => {
    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      if (timerRef.current) window.clearInterval(timerRef.current);

      const playNote = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
        const now = audioCtxRef.current.currentTime;
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();

        const randNote = track.notes[Math.floor(Math.random() * track.notes.length)] || 329.63;
        osc.frequency.setValueAtTime(randNote, now);
        osc.type = 'sine';

        gain.gain.setValueAtTime(0.008, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.45);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);

        osc.start(now);
        osc.stop(now + 2.2);
      };

      playNote();
      timerRef.current = window.setInterval(playNote, track.tempo);
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggleMusic = () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusicForTrack(currentTrack);
    }
  };

  const handleSelectTrack = (track: TeaLoungeTrack) => {
    setActiveTrackId(track.id);
    if (isPlaying) {
      startMusicForTrack(track);
    }
  };

  const handleChangeTheme = (themeId: string) => {
    setActiveThemeId(themeId);
    const nextList =
      themeId === 'favorites'
        ? TEA_LOUNGE_TRACKS.filter((t) => favoriteTrackIds.includes(t.id))
        : themeId === 'all'
          ? TEA_LOUNGE_TRACKS
          : TEA_LOUNGE_TRACKS.filter((t) => t.themeId === themeId);
    if (nextList.length > 0 && !nextList.some((t) => t.id === activeTrackId)) {
      const nextTrack = nextList[0];
      setActiveTrackId(nextTrack.id);
      if (isPlaying) {
        startMusicForTrack(nextTrack);
      }
    }
  };

  const toggleFavoriteTrack = (trackId: string) => {
    const alreadySaved = favoriteTrackIds.includes(trackId);
    const track = TEA_LOUNGE_TRACKS.find((t) => t.id === trackId);
    setFavoriteTrackIds((prev) => {
      const exists = prev.includes(trackId);
      const next = exists ? prev.filter((id) => id !== trackId) : [...prev, trackId];
      saveFavoriteTrackIds(next);
      return next;
    });
    if (!alreadySaved) {
      pushToast(
        `Đã lưu "${track?.title || 'bản nhạc'}" vào danh sách phát cá nhân yêu thích! 💖🎵`,
        'fresh-baked'
      );
    } else {
      pushToast(`Đã gỡ "${track?.title || 'bản nhạc'}" khỏi danh sách yêu thích.`, 'info');
    }
  };

  const isCurrentFavorite = favoriteTrackIds.includes(currentTrack.id);

  return (
    <div className="rounded-3xl border-2 border-pink-300 bg-white/90 p-3.5 sm:p-4 shadow-sm my-3 tbgm-permanent-black space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-pink-100 border border-pink-300 flex items-center justify-center text-xl shadow-xs shrink-0">
            🎵
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <h4 className="font-display font-bold text-xs sm:text-sm truncate">
                {currentTrack.title} ({currentTrack.themeName})
              </h4>
              {isPlaying && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-[10px] font-extrabold">
                  ● Đang phát
                </span>
              )}
            </div>
            <p className="text-[11px] font-semibold opacity-85">{currentTrack.desc}</p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <select
            value={activeThemeId}
            onChange={(e) => handleChangeTheme(e.target.value)}
            aria-label="Chọn chủ đề danh sách phát"
            className="h-9 px-3 rounded-2xl border border-pink-300 text-xs font-bold bg-white cursor-pointer focus:outline-none focus:border-pink-500"
          >
            {TEA_MUSIC_THEMES.map((theme) => (
              <option key={theme.id} value={theme.id}>
                {theme.id === 'favorites'
                  ? `${theme.name} (${favoriteTrackIds.length})`
                  : theme.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => toggleFavoriteTrack(currentTrack.id)}
            className={`h-9 px-3 rounded-2xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              isCurrentFavorite
                ? 'bg-rose-100 border-rose-400'
                : 'bg-white border-pink-300 hover:bg-pink-50'
            }`}
            title="Lưu bài nhạc này vào danh sách phát cá nhân"
          >
            <Heart
              className={`w-3.5 h-3.5 ${isCurrentFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
            />
            <span>{isCurrentFavorite ? 'Đã yêu thích' : 'Thêm vào yêu thích'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTrackList((v) => !v)}
            className="h-9 px-3 rounded-2xl text-xs font-bold border border-pink-300 bg-white hover:bg-pink-50 cursor-pointer"
          >
            {showTrackList ? 'Ẩn danh sách' : `Danh sách (${visibleTracks.length})`}
          </button>

          <button
            type="button"
            onClick={toggleMusic}
            className={`h-9 px-4 rounded-2xl text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer border shadow-xs transition-colors ${
              isPlaying
                ? 'bg-rose-200 border-rose-400 hover:bg-rose-300'
                : 'bg-pink-200 border-pink-400 hover:bg-pink-300'
            }`}
          >
            {isPlaying ? '⏸ Tạm Dừng' : '▶ Bật Nhạc'}
          </button>
        </div>
      </div>

      {showTrackList && (
        <div className="pt-2.5 border-t border-pink-200 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-extrabold">
              {activeThemeId === 'favorites'
                ? `💖 Danh sách phát cá nhân (${visibleTracks.length} bài)`
                : `🎼 Danh sách nhạc theo chủ đề (${visibleTracks.length} bài)`}
            </span>
            <button
              type="button"
              onClick={() => handleChangeTheme(activeThemeId === 'favorites' ? 'all' : 'favorites')}
              className="text-[11px] font-bold underline cursor-pointer"
            >
              {activeThemeId === 'favorites'
                ? 'Xem tất cả bài nhạc'
                : `Mở danh sách yêu thích (${favoriteTrackIds.length})`}
            </button>
          </div>

          {visibleTracks.length === 0 ? (
            <div className="p-3 rounded-2xl bg-pink-50/80 border border-pink-200 text-xs font-semibold text-center">
              Chưa có bản nhạc nào trong danh sách yêu thích. Nhấn nút "Thêm vào yêu thích" ở bài nhạc bên dưới để lưu nhé! 💖
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {visibleTracks.map((track) => {
                const isSelected = track.id === currentTrack.id;
                const isFav = favoriteTrackIds.includes(track.id);
                return (
                  <div
                    key={track.id}
                    className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-pink-100/90 border-pink-400'
                        : 'bg-white border-pink-200 hover:border-pink-400'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectTrack(track)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <div className="text-xs font-extrabold truncate">
                        {isSelected && isPlaying ? '▶ ' : '♪ '}
                        {track.title}
                      </div>
                      <div className="text-[10px] font-semibold opacity-80 truncate">
                        {track.themeName} · {track.desc}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteTrack(track.id)}
                      className={`h-8 px-2.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer ${
                        isFav
                          ? 'bg-rose-100 border-rose-400'
                          : 'bg-white border-pink-300 hover:bg-pink-50'
                      }`}
                      title={isFav ? 'Bỏ khỏi danh sách phát cá nhân' : 'Thêm vào yêu thích'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      <span className="hidden sm:inline">
                        {isFav ? 'Đã lưu' : 'Thêm vào yêu thích'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export const SweetTeaLoungePage: React.FC = () => {
  const { isAdmin, activeUserAccount, entertainment, rewardActivity, pushToast, setRoute } =
    useBakery();
  const [state, setState] = useState<TeaLoungeStorageState>(() => loadTeaLoungeState());
  const [activeTab, setActiveTab] = useState<TeaLoungeTab>('all');
  const [todayStr, setTodayStr] = useState<string>(() => getTodayDateString());
  const [midnightCountdown, setMidnightCountdown] = useState<string>(() =>
    getCountdownToMidnightLabel()
  );

  // Fortune Cookie state
  const [activeFortune, setActiveFortune] = useState<FortuneSlip | null>(
    () => state.fortuneHistory[0] || null
  );

  // Dream Tea Bar state
  const [selectedBase, setSelectedBase] = useState(TEA_BASES[1].id);
  const [selectedTopping, setSelectedTopping] = useState(TEA_TOPPINGS[3].id);
  const [selectedCream, setSelectedCream] = useState(TEA_CREAMS[3].id);
  const [latestDrink, setLatestDrink] = useState<CraftedDrink | null>(
    () => state.craftedDrinks[0] || null
  );

  // Guestbook state
  const [noteAuthor, setNoteAuthor] = useState(
    () => activeUserAccount?.displayName || (isAdmin ? 'Chủ Tiệm Bánh ♡' : '')
  );
  const [noteContent, setNoteContent] = useState('');
  const [noteEmoji, setNoteEmoji] = useState('🍓');
  const [noteColor, setNoteColor] = useState<GuestbookNote['colorKey']>('pink');

  // Secret Recipe Book state
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(SECRET_RECIPES[0].id);

  const updateState = useCallback(
    (updater: (prev: TeaLoungeStorageState) => TeaLoungeStorageState) => {
      setState((prev) => {
        const next = updater(prev);
        saveTeaLoungeState(next);
        return next;
      });
    },
    []
  );

  // Automatic 00:00 (0h) daily reset watcher
  useEffect(() => {
    const checkMidnightReset = () => {
      const currentDay = getTodayDateString();
      setMidnightCountdown(getCountdownToMidnightLabel());
      setTodayStr(currentDay);
      setState((prev) => {
        if (prev.fortuneDailyDate !== currentDay) {
          const resetNext: TeaLoungeStorageState = {
            ...prev,
            fortuneDailyDate: currentDay,
            fortuneDailyCount: 0,
          };
          saveTeaLoungeState(resetNext);
          return resetNext;
        }
        return prev;
      });
    };

    checkMidnightReset();
    const timer = window.setInterval(checkMidnightReset, 15000);
    const onExternalSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ key?: string; internalMutation?: boolean }>).detail;
      if (detail?.internalMutation) return;
      if (detail?.key && detail.key !== STORAGE_KEY) return;
      setState(loadTeaLoungeState());
    };
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY) {
        setState(loadTeaLoungeState());
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onExternalSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onExternalSync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Live 3 Virtual Currency Totals
  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandy = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStar = useMemo(() => getTotalStarCount(entertainment), [entertainment]);

  // Current daily fortune cookie count (auto-resets at 00:00)
  const todayFortuneCount =
    state.fortuneDailyDate === todayStr ? state.fortuneDailyCount : 0;
  const remainingFortunesToday = Math.max(0, MAX_DAILY_FORTUNES - todayFortuneCount);

  // 1. Crack Fortune Cookie (Bánh Quy Cầu Phúc - Max 3/day, Reset at 00:00)
  const handleCrackFortuneCookie = () => {
    const currentDay = getTodayDateString();
    const usedToday = state.fortuneDailyDate === currentDay ? state.fortuneDailyCount : 0;

    if (usedToday >= MAX_DAILY_FORTUNES) {
      pushToast(
        `🥠 Hôm nay bạn đã rút tối đa ${MAX_DAILY_FORTUNES}/${MAX_DAILY_FORTUNES} Bánh Cầu Phúc rồi! Lượt rút sẽ tự động reset lúc 00:00 nhé ♡`,
        'info'
      );
      return;
    }

    const rewardResult = rewardActivity({
      locationId: 'sweet-tea-fortune-cookie',
      coins: 35,
      exp: 18,
      spiritExp: 10,
      toastText: `🥠 Rút Bánh Cầu Phúc (${usedToday + 1}/${MAX_DAILY_FORTUNES} bánh hôm nay · +1 Dấu mộc)!`,
    });

    const picked = FORTUNE_POOL[Math.floor(Math.random() * FORTUNE_POOL.length)];
    const slip: FortuneSlip = {
      id: `fortune-${Date.now()}`,
      omen: picked.omen,
      emoji: picked.emoji,
      message: picked.message,
      luckyTreat: picked.luckyTreat,
      luckyNumber: Math.floor(Math.random() * 89) + 10,
      dateKey: currentDay,
      createdAt: Date.now(),
      rewards: {
        dream: rewardResult.dreamTotal,
        candy: rewardResult.candyTotal,
        star: rewardResult.starTotal,
      },
    };

    setActiveFortune(slip);
    setTodayStr(currentDay);
    updateState((prev) => {
      const prevCount = prev.fortuneDailyDate === currentDay ? prev.fortuneDailyCount : 0;
      return {
        ...prev,
        fortuneDailyDate: currentDay,
        fortuneDailyCount: Math.min(MAX_DAILY_FORTUNES, prevCount + 1),
        fortuneHistory: [slip, ...prev.fortuneHistory].slice(0, 30),
        stamps: prev.stamps.length < 10 ? [...prev.stamps, '🥠'] : prev.stamps,
      };
    });
  };

  const handleClearFortuneHistory = () => {
    updateState((prev) => ({
      ...prev,
      fortuneHistory: [],
    }));
    setActiveFortune(null);
    pushToast('🗑️ Đã xóa danh sách lịch sử rút bánh cầu phúc.', 'info');
  };

  // 2. Brew Dream Tea Drink (All 3 Virtual Currencies)
  const handleBrewDrink = () => {
    const baseObj = TEA_BASES.find((b) => b.id === selectedBase) || TEA_BASES[0];
    const topObj = TEA_TOPPINGS.find((t) => t.id === selectedTopping) || TEA_TOPPINGS[0];
    const creamObj = TEA_CREAMS.find((c) => c.id === selectedCream) || TEA_CREAMS[0];

    const rewardResult = rewardActivity({
      locationId: 'sweet-tea-dream-bar',
      coins: 40,
      exp: 22,
      spiritExp: 12,
      toastText: `🧋 Pha chế thành công "${baseObj.label} · ${creamObj.label}" (+1 Dấu mộc thẻ tích điểm)!`,
    });

    const drink: CraftedDrink = {
      id: `drink-${Date.now()}`,
      name: `${baseObj.label} · ${creamObj.label}`,
      base: baseObj.label,
      topping: topObj.label,
      cream: creamObj.label,
      emoji: baseObj.emoji,
      note: `${baseObj.tag}, kết hợp cùng ${topObj.label.toLowerCase()} và lớp ${creamObj.label.toLowerCase()} thơm ngậy.`,
      createdAt: Date.now(),
      rewards: {
        dream: rewardResult.dreamTotal,
        candy: rewardResult.candyTotal,
        star: rewardResult.starTotal,
      },
    };

    setLatestDrink(drink);
    updateState((prev) => ({
      ...prev,
      craftedDrinks: [drink, ...prev.craftedDrinks].slice(0, 24),
      stamps: prev.stamps.length < 10 ? [...prev.stamps, '🧋'] : prev.stamps,
    }));
  };

  // 3. Post Guestbook Note (All 3 Virtual Currencies, No Default Notes)
  const handlePostNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteContent.trim();
    if (!trimmed) {
      pushToast('Hãy viết vài lời nhắn dễ thương trước khi gửi lên bảng lưu bút nhé ♡', 'info');
      return;
    }
    const authorName =
      noteAuthor.trim() ||
      activeUserAccount?.displayName ||
      (isAdmin ? 'Chủ Tiệm Bánh ♡' : 'Khách Ghé Tiệm');

    const rewardResult = rewardActivity({
      locationId: 'sweet-tea-guestbook',
      coins: 30,
      exp: 15,
      spiritExp: 10,
      toastText: '💌 Đã dán lưu bút lên Bảng Kỷ Niệm Tiệm Bánh (+1 Dấu mộc)!',
    });

    const newNote: GuestbookNote = {
      id: `note-${Date.now()}`,
      author: authorName.slice(0, 36),
      moodEmoji: noteEmoji,
      colorKey: noteColor,
      content: trimmed.slice(0, 240),
      pinned: isAdmin,
      likes: 1,
      createdAt: Date.now(),
      rewards: {
        dream: rewardResult.dreamTotal,
        candy: rewardResult.candyTotal,
        star: rewardResult.starTotal,
      },
    };

    setNoteContent('');
    updateState((prev) => ({
      ...prev,
      guestbookNotes: [newNote, ...prev.guestbookNotes].slice(0, 50),
      stamps: prev.stamps.length < 10 ? [...prev.stamps, '💌'] : prev.stamps,
    }));
  };

  const handleLikeNote = (noteId: string) => {
    updateState((prev) => ({
      ...prev,
      guestbookNotes: prev.guestbookNotes.map((n) =>
        n.id === noteId ? { ...n, likes: n.likes + 1 } : n
      ),
    }));
  };

  const handleTogglePinNote = (noteId: string) => {
    if (!isAdmin) return;
    updateState((prev) => ({
      ...prev,
      guestbookNotes: prev.guestbookNotes.map((n) =>
        n.id === noteId ? { ...n, pinned: !n.pinned } : n
      ),
    }));
    pushToast('📌 Đã cập nhật ghim lưu bút của Chủ Tiệm!', 'sparkle');
  };

  const handleDeleteNote = (noteId: string) => {
    updateState((prev) => ({
      ...prev,
      guestbookNotes: prev.guestbookNotes.filter((n) => n.id !== noteId),
      deletedNoteIds: Array.from(new Set([...(prev.deletedNoteIds || []), noteId])),
    }));
    pushToast('🗑️ Đã xóa vĩnh viễn lưu bút khỏi bảng tin.', 'info');
  };

  const handleClearAllNotes = () => {
    updateState((prev) => ({
      ...prev,
      deletedNoteIds: Array.from(
        new Set([...(prev.deletedNoteIds || []), ...prev.guestbookNotes.map((n) => n.id)])
      ),
      guestbookNotes: [],
    }));
    pushToast('🗑️ Đã xóa sạch toàn bộ lưu bút cũ trên bảng tin.', 'info');
  };

  // 4. Bakery Stamp Card Actions (All 3 Virtual Currencies)
  const canClaimDailyStamp = state.lastFreeStampDate !== todayStr && state.stamps.length < 10;

  const handleClaimDailyStamp = () => {
    if (state.stamps.length >= 10) {
      pushToast('Thẻ đã đủ 10/10 dấu mộc rồi! Hãy bấm Đổi Quà Đặc Biệt ngay nhé 🎁', 'sparkle');
      return;
    }
    if (state.lastFreeStampDate === todayStr) {
      pushToast(
        'Hôm nay bạn đã đóng dấu điểm danh miễn phí rồi! Hãy rút bánh cầu phúc hoặc pha trà để nhận thêm dấu nhé 🍓',
        'info'
      );
      return;
    }
    updateState((prev) => ({
      ...prev,
      lastFreeStampDate: todayStr,
      stamps: [...prev.stamps, '🐾'].slice(0, 10),
    }));
    rewardActivity({
      locationId: 'sweet-tea-daily-stamp',
      coins: 25,
      exp: 14,
      spiritExp: 8,
      toastText: '🐾 Đã đóng 1 dấu mộc Tai Thỏ lên Thẻ Tích Điểm Tiệm Bánh!',
    });
  };

  const handleRedeemStampCard = () => {
    if (state.stamps.length < 10) {
      pushToast(
        `Cần đủ 10/10 dấu mộc để đổi hộp quà (hiện có ${state.stamps.length}/10 dấu) 🎟️`,
        'info'
      );
      return;
    }
    const nextCardNum = state.completedCardsCount + 1;
    updateState((prev) => ({
      ...prev,
      stamps: [],
      completedCardsCount: nextCardNum,
    }));
    rewardActivity({
      locationId: 'sweet-tea-stamp-redeem',
      coins: 250,
      exp: 90,
      spiritExp: 45,
      item: {
        id: 'sweet-tea-melody-giftbox',
        name: 'Hộp Quà Tiệc Trà My Melody',
        emoji: '🎁',
        category: 'item',
        rarity: 'Huyền Thoại',
        description: 'Phần thưởng hoàn thành đủ 10 dấu mộc Thẻ Tích Điểm Tiệc Trà Chiều.',
      },
      toastText: `🎁 Đổi thành công Thẻ Tích Điểm #${nextCardNum} nhận Hộp Quà Tiệc Trà My Melody & cả 3 loại tiền ảo!`,
    });
  };

  // 5. Unlock Secret Recipe (All 3 Virtual Currencies)
  const handleUnlockRecipe = (recipeId: string, title: string) => {
    setSelectedRecipeId(recipeId);
    if (state.unlockedRecipeIds.includes(recipeId)) {
      return;
    }
    updateState((prev) => ({
      ...prev,
      unlockedRecipeIds: [...prev.unlockedRecipeIds, recipeId],
      stamps: prev.stamps.length < 10 ? [...prev.stamps, '📖'] : prev.stamps,
    }));
    rewardActivity({
      locationId: `sweet-tea-recipe-${recipeId}`,
      coins: 35,
      exp: 20,
      spiritExp: 12,
      toastText: `📖 Đã mở khóa & nếm thử công thức bí mật "${title}" (+1 Dấu mộc)!`,
    });
  };

  const sortedNotes = useMemo(() => {
    return [...state.guestbookNotes]
      .filter((note) => !isLegacyDefaultNote(note))
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return b.createdAt - a.createdAt;
      });
  }, [state.guestbookNotes]);

  const activeRecipe =
    SECRET_RECIPES.find((r) => r.id === selectedRecipeId) || SECRET_RECIPES[0];

  const translucentFrameClass =
    'rounded-2xl bg-white/72 dark:bg-white/72 border border-pink-300/90 p-3.5 sm:p-4 shadow-sm tbgm-permanent-black [text-shadow:0_1px_0_#fff,0_0_8px_rgba(255,255,255,0.98),0_0_14px_rgba(255,255,255,0.95)]';

  return (
    <div className="sweet-tea-feature-scope space-y-6 pb-16">
      {/* HERO HEADER WITH IMAGE 2 BACKGROUND & TRANSLUCENT FRAME */}
      <section className="bakery-card sweet-tea-bg rounded-3xl p-5 sm:p-7 border-2 border-pink-300/85 shadow-xl">
        <div className={translucentFrameClass}>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">
                Tiệc Trà My Melody &amp; Sổ Tay Giấc Mơ ♡
              </h1>
              <p className="text-xs sm:text-sm font-semibold leading-relaxed max-w-2xl">
                Rút Bánh Quy Cầu Phúc (tối đa 3 bánh/ngày · tự động reset lúc 00:00), pha chế trà chiều, đóng dấu thẻ tích điểm đổi quà, ghi lưu bút và mở sổ công thức bí mật nhận đủ 3 loại tiền ảo (Dream · Candy · Star).
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRoute('home')}
              className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-white/85 hover:bg-rose-100 border border-pink-300 tbgm-permanent-black cursor-pointer shrink-0 shadow-xs"
              aria-label="Đóng nhanh quay về trang chủ"
              title="Đóng nhanh"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 3 Virtual Currencies Live Balances + Lounge Status */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-2xl bg-white/65 border border-pink-300/85 inline-flex items-center gap-1.5">
              <KonpeitoIcon size="xs" />
              <span className="text-[11px] font-bold">Dream:</span>
              <span className="font-mono-num font-extrabold text-xs sm:text-sm">
                {totalDream.toLocaleString('vi-VN')}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-white/65 border border-pink-300/85 inline-flex items-center gap-1.5">
              <CandyIcon size="xs" />
              <span className="text-[11px] font-bold">Candy:</span>
              <span className="font-mono-num font-extrabold text-xs sm:text-sm">
                {totalCandy.toLocaleString('vi-VN')}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-white/65 border border-pink-300/85 inline-flex items-center gap-1.5">
              <StarIcon size="xs" />
              <span className="text-[11px] font-bold">Star:</span>
              <span className="font-mono-num font-extrabold text-xs sm:text-sm">
                {totalStar.toLocaleString('vi-VN')}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-white/55 border border-pink-300/85 text-center">
              <span className="text-[11px] font-bold">Bánh Cầu Phúc Hôm Nay: </span>
              <span className="font-mono-num font-extrabold text-xs sm:text-sm">
                {todayFortuneCount}/{MAX_DAILY_FORTUNES} 🥠
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-white/55 border border-pink-300/85 text-center">
              <span className="text-[11px] font-bold">Dấu Mộc Thẻ Quà: </span>
              <span className="font-mono-num font-extrabold text-xs sm:text-sm">
                {state.stamps.length}/10 🐾
              </span>
            </div>
          </div>

          {/* Background Music Controller */}
          <SweetTeaMusicController />

          {/* Filter Tabs */}
          <div className="mt-4 pt-3 border-t border-pink-300/60 flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: '✨ Tất cả 10 tính năng' },
              { id: 'fortune', label: `🥠 Bánh Cầu Phúc (${todayFortuneCount}/${MAX_DAILY_FORTUNES})` },
              { id: 'teabar', label: '🧋 Tủ Pha Chế Trà Chiều' },
              { id: 'stampcard', label: '🎟️ Thẻ Tích Điểm Đổi Quà' },
              { id: 'guestbook', label: '💌 Lưu Bút Giấc Mơ' },
              { id: 'recipes', label: '📖 Sổ Công Thức Bí Mật' },
              { id: 'bakery-orders', label: '👩‍🍳 Xưởng Đơn Bánh Bí Ẩn' },
              { id: 'bedtime-corner', label: '🌙 Góc Đọc Truyện Ngủ Ngon' },
              { id: 'gothic-tea', label: '🎀 Tiệc Trà Búp Bê Ma Quái' },
              { id: 'midnight-cookie', label: '🥠 Bánh Quy Đen 00:00' },
              { id: 'shadow-oven', label: '👻 Lò Bánh Bóng Đêm' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TeaLoungeTab)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bakery-btn-primary text-white shadow-sm'
                    : 'bg-white/45 hover:bg-white/65 border border-pink-300/80 tbgm-permanent-black'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 1. BÁNH QUY CẦU PHÚC & TIÊN TRI (MAX 3/DAY, RESET 00:00, WITH HISTORY) */}
        {(activeTab === 'all' || activeTab === 'fortune') && (
          <section className="lg:col-span-6 bakery-card tbgm-perf-grid-card sweet-tea-bg rounded-3xl p-5 border-2 border-pink-300/80 shadow-lg flex flex-col justify-between gap-4">
            <div className={translucentFrameClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
                  <Cookie className="w-5 h-5" />
                  <span>1. Bánh Quy Cầu Phúc &amp; Tiên Tri</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/65 border border-pink-300">
                  +35 Dream · +9 Candy · +175 Star
                </span>
              </div>
              <p className="text-xs font-semibold mt-1">
                Mỗi ngày được rút tối đa <strong>3 Bánh Cầu Phúc</strong>. Lượt rút tự động reset về 0/3 vào đúng <strong>00:00 (0h) mỗi ngày</strong>!
              </p>

              {/* Daily Limit & 00:00 Reset Status Bar */}
              <div className="mt-2.5 p-2.5 rounded-xl bg-white/55 border border-pink-300/85 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <div className="flex items-center gap-1.5">
                  <span>🥠 Hôm nay đã rút:</span>
                  <span className="px-2 py-0.5 rounded-full bg-pink-200/80 border border-pink-400 font-mono-num">
                    {todayFortuneCount}/{MAX_DAILY_FORTUNES} bánh
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Reset 00:00 (còn {midnightCountdown})</span>
                </div>
              </div>

              {/* Active Drawn Cookie Display */}
              <div className="mt-3 p-4 rounded-2xl bg-white/45 border border-pink-300/85 text-center space-y-2.5">
                {activeFortune ? (
                  <>
                    <div className="text-3xl">{activeFortune.emoji}</div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/70 border border-pink-300 text-xs font-extrabold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Quẻ: {activeFortune.omen}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold leading-relaxed">
                      “{activeFortune.message}”
                    </p>
                    <div className="pt-2 border-t border-pink-300/60 flex flex-wrap items-center justify-center gap-3 text-[11px] font-extrabold">
                      <span>🍰 Bánh may mắn: {activeFortune.luckyTreat}</span>
                      <span>🔢 Số may mắn: #{activeFortune.luckyNumber}</span>
                    </div>
                    {activeFortune.rewards && (
                      <div className="pt-1 flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold">
                        <span className="px-2 py-0.5 rounded-full bg-white/65 border border-pink-300 inline-flex items-center gap-1">
                          <KonpeitoIcon size="xs" /> +{activeFortune.rewards.dream} Dream
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/65 border border-pink-300 inline-flex items-center gap-1">
                          <CandyIcon size="xs" /> +{activeFortune.rewards.candy} Candy
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/65 border border-pink-300 inline-flex items-center gap-1">
                          <StarIcon size="xs" /> +{activeFortune.rewards.star} Star
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-4 space-y-2">
                    <div className="text-4xl">🥠</div>
                    <div className="text-xs font-bold">
                      Chiếc Bánh Quy Cầu Phúc thơm bơ đang chờ bạn tách mở lời chúc may mắn hôm nay ♡
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3">
                <button
                  type="button"
                  onClick={handleCrackFortuneCookie}
                  disabled={remainingFortunesToday <= 0}
                  className={`w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-extrabold transition-all shadow-md ${
                    remainingFortunesToday > 0
                      ? 'bakery-btn-primary text-white cursor-pointer'
                      : 'bg-white/55 border border-pink-300 tbgm-permanent-black opacity-75 cursor-not-allowed'
                  }`}
                >
                  {remainingFortunesToday > 0
                    ? `🥠 Rút Bánh Quy Cầu Phúc (Còn ${remainingFortunesToday}/${MAX_DAILY_FORTUNES} lượt hôm nay)`
                    : '⏳ Đã rút đủ 3/3 bánh hôm nay · Tự động reset lúc 00:00'}
                </button>
              </div>

              {/* LỊCH SỬ RÚT BÁNH CẦU PHÚC */}
              <div className="mt-4 pt-3 border-t border-pink-300/70 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold flex items-center gap-1.5">
                    <History className="w-4 h-4" />
                    <span>Lịch Sử Rút Bánh Cầu Phúc ({state.fortuneHistory.length})</span>
                  </div>
                  {state.fortuneHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearFortuneHistory}
                      className="px-2 py-0.5 rounded-lg bg-white/60 hover:bg-rose-100 border border-pink-300 text-[10px] font-extrabold cursor-pointer"
                    >
                      Xóa lịch sử
                    </button>
                  )}
                </div>

                {state.fortuneHistory.length === 0 ? (
                  <div className="p-3 rounded-xl bg-white/35 border border-dashed border-pink-300 text-center text-[11px] font-bold">
                    Chưa có lịch sử rút bánh cầu phúc. Hãy rút chiếc bánh đầu tiên nhé!
                  </div>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {state.fortuneHistory.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveFortune(item)}
                        className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                          activeFortune?.id === item.id
                            ? 'bg-white/80 border-pink-500 ring-1 ring-pink-400'
                            : 'bg-white/45 hover:bg-white/65 border-pink-300/80'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold">
                            <span>{item.emoji}</span>
                            <span className="truncate">
                              #{state.fortuneHistory.length - idx} · {item.omen}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold line-clamp-1">
                            “{item.message}”
                          </div>
                          <div className="text-[10px] font-bold flex flex-wrap items-center gap-2">
                            <span>🍰 {item.luckyTreat}</span>
                            <span>🔢 #{item.luckyNumber}</span>
                            {item.rewards && (
                              <span>
                                (+{item.rewards.dream} Dream · +{item.rewards.candy} Candy · +{item.rewards.star} Star)
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono-num font-extrabold shrink-0 px-1.5 py-0.5 rounded-md bg-white/60 border border-pink-200">
                          {formatDateTimeVi(item.createdAt)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 2. THẺ TÍCH ĐIỂM ĐỔI QUÀ TIỆM BÁNH (ALL 3 VIRTUAL CURRENCIES) */}
        {(activeTab === 'all' || activeTab === 'stampcard') && (
          <section className="lg:col-span-6 bakery-card tbgm-perf-grid-card sweet-tea-bg rounded-3xl p-5 border-2 border-pink-300/80 shadow-lg flex flex-col justify-between gap-4">
            <div className={translucentFrameClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
                  <TicketCheck className="w-5 h-5" />
                  <span>2. Thẻ Tích Điểm Đổi Quà Tiệm Bánh</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/65 border border-pink-300">
                  Đã đổi: {state.completedCardsCount} thẻ
                </span>
              </div>
              <p className="text-xs font-semibold mt-1">
                Mỗi lần rút bánh cầu phúc, pha trà chiều, viết lưu bút hoặc đóng dấu hằng ngày sẽ nhận 1 dấu mộc &amp; đủ 3 tiền ảo. Đủ 10 dấu đổi ngay <strong>+250 Dream · +63 Candy · +1.250 Star</strong> &amp; Hộp Quà Tiệc Trà My Melody!
              </p>

              {/* 10-slot Stamp Grid */}
              <div className="mt-3.5 grid grid-cols-5 gap-2">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const stampEmoji = state.stamps[idx];
                  return (
                    <div
                      key={idx}
                      className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${
                        stampEmoji
                          ? 'bg-white/60 border-pink-400 shadow-xs'
                          : 'bg-white/25 border-dashed border-pink-300/80'
                      }`}
                    >
                      <span className="text-xl sm:text-2xl">{stampEmoji || '🐾'}</span>
                      <span className="text-[10px] font-mono-num font-extrabold">
                        #{idx + 1}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* 3 Virtual Currencies Reward Preview */}
              <div className="mt-3 p-2.5 rounded-xl bg-white/50 border border-pink-300/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold">
                <span>🎁 Thưởng đủ 10/10 dấu:</span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <KonpeitoIcon size="xs" /> +250 Dream
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CandyIcon size="xs" /> +63 Candy
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <StarIcon size="xs" /> +1.250 Star
                  </span>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleClaimDailyStamp}
                  disabled={!canClaimDailyStamp}
                  className="py-2.5 px-3 rounded-full text-xs font-extrabold bg-white/60 hover:bg-white/80 disabled:opacity-55 border border-pink-300 tbgm-permanent-black cursor-pointer"
                >
                  {state.lastFreeStampDate === todayStr
                    ? '✓ Đã đóng dấu miễn phí hôm nay'
                    : '🐾 Điểm Danh (+25 Dream · +6 Candy · +125 Star)'}
                </button>
                <button
                  type="button"
                  onClick={handleRedeemStampCard}
                  className={`py-2.5 px-3 rounded-full text-xs font-extrabold cursor-pointer shadow-md ${
                    state.stamps.length >= 10
                      ? 'bakery-btn-primary text-white'
                      : 'bg-white/45 border border-pink-300 tbgm-permanent-black'
                  }`}
                >
                  🎁 Đổi Quà Thẻ ({state.stamps.length}/10 Dấu)
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 3. TỦ PHA CHẾ ĐỒ UỐNG & TRÀ CHIỀU (ALL 3 VIRTUAL CURRENCIES) */}
        {(activeTab === 'all' || activeTab === 'teabar') && (
          <section className="lg:col-span-7 bakery-card tbgm-perf-grid-card sweet-tea-bg rounded-3xl p-5 border-2 border-pink-300/80 shadow-lg space-y-4">
            <div className={translucentFrameClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
                  <Coffee className="w-5 h-5" />
                  <span>3. Tủ Pha Chế Đồ Uống &amp; Trà Chiều</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/65 border border-pink-300">
                  +40 Dream · +10 Candy · +200 Star · Đã pha: {state.craftedDrinks.length}
                </span>
              </div>
              <p className="text-xs font-semibold mt-1">
                Chọn 3 tầng nguyên liệu yêu thích để pha chế thức uống trà chiều và nhận đủ 3 loại tiền ảo (Dream, Candy, Star):
              </p>

              <div className="mt-3 space-y-3">
                {/* Step 1: Base */}
                <div>
                  <div className="text-xs font-extrabold mb-1.5">1. Chọn Nền Trà / Sữa:</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {TEA_BASES.map((base) => (
                      <button
                        key={base.id}
                        type="button"
                        onClick={() => setSelectedBase(base.id)}
                        className={`p-2 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                          selectedBase === base.id
                            ? 'bg-white/80 border-pink-500 ring-2 ring-pink-400/50'
                            : 'bg-white/35 hover:bg-white/50 border-pink-300/80'
                        }`}
                      >
                        <span>{base.emoji} </span>
                        <span>{base.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 2: Topping */}
                <div>
                  <div className="text-xs font-extrabold mb-1.5">2. Chọn Topping Ngọt:</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {TEA_TOPPINGS.map((top) => (
                      <button
                        key={top.id}
                        type="button"
                        onClick={() => setSelectedTopping(top.id)}
                        className={`p-2 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                          selectedTopping === top.id
                            ? 'bg-white/80 border-pink-500 ring-2 ring-pink-400/50'
                            : 'bg-white/35 hover:bg-white/50 border-pink-300/80'
                        }`}
                      >
                        <span>{top.emoji} </span>
                        <span>{top.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 3: Cream */}
                <div>
                  <div className="text-xs font-extrabold mb-1.5">3. Chọn Kem Phủ &amp; Trang Trí:</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {TEA_CREAMS.map((cr) => (
                      <button
                        key={cr.id}
                        type="button"
                        onClick={() => setSelectedCream(cr.id)}
                        className={`p-2 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                          selectedCream === cr.id
                            ? 'bg-white/80 border-pink-500 ring-2 ring-pink-400/50'
                            : 'bg-white/35 hover:bg-white/50 border-pink-300/80'
                        }`}
                      >
                        <span>{cr.emoji} </span>
                        <span>{cr.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBrewDrink}
                className="mt-4 w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-extrabold bakery-btn-primary cursor-pointer shadow-md"
              >
                🧋 Pha Chế Trà Chiều (+40 Dream · +10 Candy · +200 Star · +1 Dấu)
              </button>

              {latestDrink && (
                <div className="mt-3 p-3 rounded-2xl bg-white/45 border border-pink-300/85 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">
                      {latestDrink.emoji} Món vừa pha: {latestDrink.name}
                    </span>
                    <span className="text-[11px] font-extrabold">★★★★★</span>
                  </div>
                  <div className="text-[11px] font-semibold">
                    Topping: {latestDrink.topping} · {latestDrink.note}
                  </div>
                  {latestDrink.rewards && (
                    <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
                      <span className="inline-flex items-center gap-1">
                        <KonpeitoIcon size="xs" /> +{latestDrink.rewards.dream} Dream
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CandyIcon size="xs" /> +{latestDrink.rewards.candy} Candy
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <StarIcon size="xs" /> +{latestDrink.rewards.star} Star
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 4. SỔ CÔNG THỨC BÍ MẬT (ALL 3 VIRTUAL CURRENCIES) */}
        {(activeTab === 'all' || activeTab === 'recipes') && (
          <section className="lg:col-span-5 bakery-card tbgm-perf-grid-card sweet-tea-bg rounded-3xl p-5 border-2 border-pink-300/80 shadow-lg space-y-4">
            <div className={translucentFrameClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  <span>4. Sổ Công Thức Bí Mật</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/65 border border-pink-300">
                  {state.unlockedRecipeIds.length}/{SECRET_RECIPES.length} trang · +35 Dream · +9 Candy · +175 Star
                </span>
              </div>
              <p className="text-xs font-semibold mt-1">
                Bấm vào từng món bánh cổ tích để mở khóa bí quyết làm bánh &amp; nhận đủ 3 loại tiền ảo:
              </p>

              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {SECRET_RECIPES.map((rec) => {
                  const unlocked = state.unlockedRecipeIds.includes(rec.id);
                  const active = selectedRecipeId === rec.id;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => handleUnlockRecipe(rec.id, rec.title)}
                      className={`p-2 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-white/80 border-pink-500 ring-2 ring-pink-400/50'
                          : 'bg-white/35 hover:bg-white/50 border-pink-300/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-base">{rec.emoji}</span>
                        <span className="text-[10px] font-extrabold">
                          {unlocked ? 'Đã mở ✓' : '+Mở khóa'}
                        </span>
                      </div>
                      <div className="truncate mt-0.5">{rec.title}</div>
                    </button>
                  );
                })}
              </div>

              {/* Active Recipe Story Card */}
              <div className="mt-3 p-3.5 rounded-2xl bg-white/45 border border-pink-300/85 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display font-extrabold text-sm flex items-center gap-1.5">
                    <span>{activeRecipe.emoji}</span>
                    <span>{activeRecipe.title}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-white/65 border border-pink-300 text-[10px] font-extrabold shrink-0">
                    {activeRecipe.rarity}
                  </span>
                </div>
                <div className="text-xs font-semibold">
                  <strong>Nguyên liệu bí mật:</strong> {activeRecipe.ingredients}
                </div>
                <div className="text-xs font-semibold">
                  <strong>Bí quyết Chủ Tiệm:</strong> {activeRecipe.secretTip}
                </div>
                <p className="text-xs font-bold leading-relaxed pt-1.5 border-t border-pink-300/60">
                  “{activeRecipe.story}”
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 5. HỘP THƯ NHỎ GỬI TIỆM BÁNH (LƯU BÚT GIẤC MƠ — OLD NOTES PERMANENTLY REMOVED + 3 CURRENCIES) */}
        {(activeTab === 'all' || activeTab === 'guestbook') && (
          <section className="lg:col-span-12 bakery-card tbgm-perf-grid-card sweet-tea-bg rounded-3xl p-5 sm:p-6 border-2 border-pink-300/80 shadow-lg">
            <div className={translucentFrameClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-extrabold text-lg sm:text-xl flex items-center gap-2">
                    <MessageSquareHeart className="w-5 h-5" />
                    <span>5. Hộp Thư Nhỏ Gửi Tiệm Bánh (Lưu Bút Giấc Mơ)</span>
                  </h2>
                  <p className="text-xs font-semibold mt-0.5">
                    Chọn mẫu giấy note pastel để lại lời chúc kỷ niệm nhận đủ 3 tiền ảo (+30 Dream · +8 Candy · +150 Star).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-white/60 border border-pink-300">
                    {sortedNotes.length} tờ lưu bút
                  </span>
                  {sortedNotes.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllNotes}
                      className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-white/65 hover:bg-rose-100 border border-pink-300 cursor-pointer"
                    >
                      🗑️ Xóa hết lưu bút
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={handlePostNote} className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-3">
                <div className="lg:col-span-4 space-y-2">
                  <input
                    type="text"
                    value={noteAuthor}
                    onChange={(e) => setNoteAuthor(e.target.value)}
                    placeholder="Tên của bạn (VD: Khách ghé tiệm)..."
                    maxLength={36}
                    className="w-full h-9 px-3 rounded-xl border border-pink-300 bg-white/60 text-xs font-bold tbgm-permanent-black focus:outline-none"
                  />
                  <div className="flex items-center gap-1 flex-wrap">
                    {['🍓', '🧁', '🐰', '🫖', '🎀', '💌', '✨', '🌸'].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setNoteEmoji(em)}
                        className={`w-8 h-8 rounded-xl border text-base inline-flex items-center justify-center cursor-pointer ${
                          noteEmoji === em
                            ? 'bg-white/85 border-pink-500 scale-105'
                            : 'bg-white/35 border-pink-300/80'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(Object.keys(NOTE_COLOR_STYLES) as Array<GuestbookNote['colorKey']>).map(
                      (ck) => (
                        <button
                          key={ck}
                          type="button"
                          onClick={() => setNoteColor(ck)}
                          className={`px-2.5 py-1 rounded-full border text-[11px] font-extrabold cursor-pointer ${
                            NOTE_COLOR_STYLES[ck].badge
                          } ${noteColor === ck ? 'ring-2 ring-pink-500' : ''}`}
                        >
                          {NOTE_COLOR_STYLES[ck].label}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="lg:col-span-8 flex flex-col sm:flex-row gap-2">
                  <textarea
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Viết lời chúc, cảm nhận hoặc kỷ niệm nhỏ gửi Tiệm Bánh Giấc Mơ..."
                    rows={3}
                    maxLength={240}
                    className="flex-1 p-3 rounded-2xl border border-pink-300 bg-white/60 text-xs font-bold tbgm-permanent-black focus:outline-none resize-none"
                  />
                  <button
                    type="submit"
                    className="sm:w-48 py-2.5 px-4 rounded-2xl text-xs font-extrabold bakery-btn-primary cursor-pointer shadow-md shrink-0"
                  >
                    💌 Dán Lưu Bút (+30 Dream · +8 Candy · +150 Star)
                  </button>
                </div>
              </form>

              {/* Sticky Notes Board */}
              {sortedNotes.length === 0 ? (
                <div className="mt-4 p-5 rounded-2xl bg-white/40 border border-dashed border-pink-300/85 text-center text-xs font-bold">
                  Bảng lưu bút hiện đang trống. Hãy viết lời nhắn mới để nhận ngay Dream, Candy và Star nhé ♡
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {sortedNotes.map((note) => {
                    const style = NOTE_COLOR_STYLES[note.colorKey] || NOTE_COLOR_STYLES.pink;
                    return (
                      <div
                        key={note.id}
                        className={`p-3.5 rounded-2xl border ${style.badge} flex flex-col justify-between gap-2.5 shadow-xs`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-lg shrink-0">{note.moodEmoji}</span>
                              <span className="font-extrabold text-xs truncate">{note.author}</span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {note.pinned && (
                                <span className="px-2 py-0.5 rounded-full bg-white/65 border border-pink-300 text-[10px] font-extrabold">
                                  📌 Đã ghim
                                </span>
                              )}
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => handleTogglePinNote(note.id)}
                                  className="w-6 h-6 rounded-lg bg-white/60 hover:bg-white/85 inline-flex items-center justify-center cursor-pointer"
                                  title="Ghim hoặc bỏ ghim lưu bút"
                                >
                                  <Pin className="w-3 h-3" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteNote(note.id)}
                                className="w-6 h-6 rounded-lg bg-white/60 hover:bg-red-100 inline-flex items-center justify-center cursor-pointer"
                                title="Xóa vĩnh viễn lưu bút này"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs font-bold leading-relaxed break-words">
                            “{note.content}”
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-pink-300/50 text-[11px] font-extrabold">
                          <span className="inline-flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            <span>{formatDateTimeVi(note.createdAt) || 'Lưu bút mới'}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleLikeNote(note.id)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/60 hover:bg-white/85 border border-pink-300 cursor-pointer"
                          >
                            <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />
                            <span>{note.likes}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 6. XƯỞNG LÀM BÁNH THEO ĐƠN KHÁCH BÍ ẨN */}
        {(activeTab === 'all' || activeTab === 'bakery-orders') && (
          <section className="lg:col-span-12 tbgm-perf-grid-card">
            <Suspense fallback={null}>
              <CozyPastelFeatures activeId="bakery-orders" />
            </Suspense>
          </section>
        )}

        {/* 7. GÓC ĐỌC TRUYỆN CHÚC NGỦ NGON */}
        {(activeTab === 'all' || activeTab === 'bedtime-corner') && (
          <section className="lg:col-span-12 tbgm-perf-grid-card">
            <Suspense fallback={null}>
              <CozyPastelFeatures activeId="bedtime-corner" />
            </Suspense>
          </section>
        )}

        {/* 8. TIỆC TRÀ BÚP BÊ MA QUÁI */}
        {(activeTab === 'all' || activeTab === 'gothic-tea') && (
          <section className="lg:col-span-12 tbgm-perf-grid-card">
            <Suspense fallback={null}>
              <CreepyCuteFeatures activeId="gothic-tea" />
            </Suspense>
          </section>
        )}

        {/* 9. BÁNH QUY ĐEN NỬA ĐÊM & TAROT BÚP BÊ */}
        {(activeTab === 'all' || activeTab === 'midnight-cookie') && (
          <section className="lg:col-span-12 tbgm-perf-grid-card">
            <Suspense fallback={null}>
              <CreepyCuteFeatures activeId="midnight-cookie" />
            </Suspense>
          </section>
        )}

        {/* 10. LÒ NƯỚNG PHÉP THUẬT — CHẾ ĐỘ BÁNH BÓNG ĐÊM */}
        {(activeTab === 'all' || activeTab === 'shadow-oven') && (
          <section className="lg:col-span-12 tbgm-perf-grid-card">
            <Suspense fallback={null}>
              <CreepyCuteFeatures activeId="shadow-oven" />
            </Suspense>
          </section>
        )}
      </div>
    </div>
  );
};
