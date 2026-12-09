export const MAX_ENTERTAINMENT_LEVEL = 23750;

export type LevelRewardRarity = 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';

export interface LevelRealm {
  id: string;
  name: string;
  emoji: string;
  minLevel: number;
  maxLevel: number;
  expPerLevel: number;
  badgeClass: string;
}

export const LEVEL_REALMS: LevelRealm[] = [
  {
    id: 'candy-apprentice',
    name: 'Tập Sự Kẹo Đường',
    emoji: '🍬',
    minLevel: 1,
    maxLevel: 100,
    expPerLevel: 250,
    badgeClass: 'bg-rose-100/95 border-rose-300/80 tbgm-permanent-black',
  },
  {
    id: 'dream-baker',
    name: 'Thợ Bánh Mơ Mộng',
    emoji: '🧁',
    minLevel: 101,
    maxLevel: 300,
    expPerLevel: 350,
    badgeClass: 'bg-pink-100/95 border-pink-300/80 tbgm-permanent-black',
  },
  {
    id: 'strawberry-knight',
    name: 'Hiệp Sĩ Bông Kem',
    emoji: '🍓',
    minLevel: 301,
    maxLevel: 600,
    expPerLevel: 500,
    badgeClass: 'bg-orange-100/95 border-orange-300/80 tbgm-permanent-black',
  },
  {
    id: 'sweet-artisan',
    name: 'Nghệ Nhân Ngọt Ngào',
    emoji: '🎀',
    minLevel: 601,
    maxLevel: 1000,
    expPerLevel: 750,
    badgeClass: 'bg-amber-100/95 border-amber-300/80 tbgm-permanent-black',
  },
  {
    id: 'crystal-mage',
    name: 'Phù Thủy Tinh Cầu',
    emoji: '🔮',
    minLevel: 1001,
    maxLevel: 1500,
    expPerLevel: 1000,
    badgeClass: 'bg-emerald-100/95 border-emerald-300/80 tbgm-permanent-black',
  },
  {
    id: 'star-angel',
    name: 'Thiên Sứ Kẹo Sao',
    emoji: '🌟',
    minLevel: 1501,
    maxLevel: 2200,
    expPerLevel: 1350,
    badgeClass: 'bg-sky-100/95 border-sky-300/80 tbgm-permanent-black',
  },
  {
    id: 'galaxy-guardian',
    name: 'Vệ Thần Ngân Hà',
    emoji: '🦋',
    minLevel: 2201,
    maxLevel: 3000,
    expPerLevel: 1800,
    badgeClass: 'bg-indigo-100/95 border-indigo-300/80 tbgm-permanent-black',
  },
  {
    id: 'bakery-sovereign',
    name: 'Chí Tôn Thiên Đường Bánh',
    emoji: '👑',
    minLevel: 3001,
    maxLevel: 3900,
    expPerLevel: 2400,
    badgeClass: 'bg-purple-100/95 border-purple-300/80 tbgm-permanent-black',
  },
  {
    id: 'eternal-legend',
    name: 'Huyền Thoại Vĩnh Hằng',
    emoji: '💎',
    minLevel: 3901,
    maxLevel: 5500,
    expPerLevel: 3200,
    badgeClass: 'bg-fuchsia-100/95 border-fuchsia-300/80 tbgm-permanent-black',
  },
  {
    id: 'lunar-seraph',
    name: 'Thần Sứ Ánh Trăng',
    emoji: '🌙',
    minLevel: 5501,
    maxLevel: 8000,
    expPerLevel: 4200,
    badgeClass: 'bg-cyan-100/95 border-cyan-300/80 tbgm-permanent-black',
  },
  {
    id: 'nebula-emperor',
    name: 'Đại Đế Tinh Vân',
    emoji: '🌌',
    minLevel: 8001,
    maxLevel: 11000,
    expPerLevel: 5500,
    badgeClass: 'bg-violet-100/95 border-violet-300/80 tbgm-permanent-black',
  },
  {
    id: 'dream-overlord',
    name: 'Chúa Tể Giấc Mơ',
    emoji: '🌠',
    minLevel: 11001,
    maxLevel: 14500,
    expPerLevel: 7000,
    badgeClass: 'bg-rose-100/95 border-rose-400/80 tbgm-permanent-black',
  },
  {
    id: 'sweet-creator',
    name: 'Đấng Sáng Thế Kẹo Ngọt',
    emoji: '✨',
    minLevel: 14501,
    maxLevel: 18500,
    expPerLevel: 9000,
    badgeClass: 'bg-amber-100/95 border-amber-400/80 tbgm-permanent-black',
  },
  {
    id: 'eternal-candy-deity',
    name: 'Thần Chủ Kẹo Ngọt Vĩnh Cửu',
    emoji: '🪐',
    minLevel: 18501,
    maxLevel: MAX_ENTERTAINMENT_LEVEL,
    expPerLevel: 11500,
    badgeClass: 'bg-amber-100/95 border-amber-400/80 tbgm-permanent-black',
  },
];

// Precompute cumulative total EXP and realm lookup arrays once for O(1) instantaneous access
const LEVEL_TOTAL_EXP: number[] = new Array(MAX_ENTERTAINMENT_LEVEL + 1).fill(0);
const LEVEL_STEP_EXP: number[] = new Array(MAX_ENTERTAINMENT_LEVEL + 1).fill(0);
const REALM_LOOKUP: LevelRealm[] = new Array(MAX_ENTERTAINMENT_LEVEL + 1);

LEVEL_TOTAL_EXP[1] = 0;
LEVEL_STEP_EXP[1] = 0;

for (let lvl = 2; lvl <= MAX_ENTERTAINMENT_LEVEL; lvl += 1) {
  let r = LEVEL_REALMS[0];
  for (let i = 0; i < LEVEL_REALMS.length; i += 1) {
    const realm = LEVEL_REALMS[i];
    if ((lvl - 1) >= realm.minLevel && (lvl - 1) <= realm.maxLevel) {
      r = realm;
      break;
    }
  }
  const step = r.expPerLevel;
  LEVEL_STEP_EXP[lvl] = step;
  LEVEL_TOTAL_EXP[lvl] = LEVEL_TOTAL_EXP[lvl - 1] + step;
}

for (let lvl = 1; lvl <= MAX_ENTERTAINMENT_LEVEL; lvl += 1) {
  let r = LEVEL_REALMS[LEVEL_REALMS.length - 1];
  for (let i = 0; i < LEVEL_REALMS.length; i += 1) {
    const realm = LEVEL_REALMS[i];
    if (lvl >= realm.minLevel && lvl <= realm.maxLevel) {
      r = realm;
      break;
    }
  }
  REALM_LOOKUP[lvl] = r;
}

export function getRealmForLevel(level: number): LevelRealm {
  const clamped = Math.max(1, Math.min(MAX_ENTERTAINMENT_LEVEL, Math.floor(level)));
  return REALM_LOOKUP[clamped] || LEVEL_REALMS[LEVEL_REALMS.length - 1];
}

export function getTotalExpForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_ENTERTAINMENT_LEVEL, Math.floor(level)));
  return LEVEL_TOTAL_EXP[clamped];
}

export function getExpStepForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_ENTERTAINMENT_LEVEL, Math.floor(level)));
  return LEVEL_STEP_EXP[clamped];
}

export function getLevelFromExp(exp: number): number {
  const safeExp = Math.max(0, Number.isFinite(exp) ? Math.floor(exp) : 0);
  if (safeExp >= LEVEL_TOTAL_EXP[MAX_ENTERTAINMENT_LEVEL]) {
    return MAX_ENTERTAINMENT_LEVEL;
  }
  let lo = 1;
  let hi = MAX_ENTERTAINMENT_LEVEL;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (LEVEL_TOTAL_EXP[mid] <= safeExp) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo;
}

export interface ExpProgressInfo {
  currentLevel: number;
  isMaxLevel: boolean;
  totalExp: number;
  currentLevelBaseExp: number;
  nextLevelTotalExp: number;
  expInCurrentLevel: number;
  expNeededForNextLevel: number;
  remainingExpToNext: number;
  progressPercent: number;
  realm: LevelRealm;
}

export function getExpProgressInfo(exp: number): ExpProgressInfo {
  const safeExp = Math.max(0, Number.isFinite(exp) ? Math.floor(exp) : 0);
  const currentLevel = getLevelFromExp(safeExp);
  const isMaxLevel = currentLevel >= MAX_ENTERTAINMENT_LEVEL;
  const currentLevelBaseExp = LEVEL_TOTAL_EXP[currentLevel];
  const nextLevelTotalExp = isMaxLevel
    ? LEVEL_TOTAL_EXP[MAX_ENTERTAINMENT_LEVEL]
    : LEVEL_TOTAL_EXP[currentLevel + 1];
  const expNeededForNextLevel = isMaxLevel ? 0 : nextLevelTotalExp - currentLevelBaseExp;
  const expInCurrentLevel = isMaxLevel ? 0 : Math.max(0, safeExp - currentLevelBaseExp);
  const remainingExpToNext = isMaxLevel ? 0 : Math.max(0, nextLevelTotalExp - safeExp);
  const progressPercent = isMaxLevel
    ? 100
    : Math.min(100, Math.round((expInCurrentLevel / Math.max(1, expNeededForNextLevel)) * 100));

  return {
    currentLevel,
    isMaxLevel,
    totalExp: safeExp,
    currentLevelBaseExp,
    nextLevelTotalExp,
    expInCurrentLevel,
    expNeededForNextLevel,
    remainingExpToNext,
    progressPercent,
    realm: getRealmForLevel(currentLevel),
  };
}

export interface LevelRewardSpec {
  level: number;
  realm: LevelRealm;
  requiredTotalExp: number;
  expFromPrevLevel: number;
  isMilestone: boolean;
  rarity: LevelRewardRarity;
  rewardTitle: string;
  rewardEmoji: string;
  rewardDescription: string;
  dreamBreakdown: { A: number; S: number; 'S+': number };
  dreamTotal: number;
  candyAmount: number;
  starAmount: number;
  conditions: string[];
}

const KEEPSAKE_PREFIXES = [
  'Kẹo Bông',
  'Bánh Macaron',
  'Huy Hiệu Dâu',
  'Bùa Sao Băng',
  'Nơ Ruy Băng',
  'Mochi Hoa Đào',
  'Bánh Quy Bơ',
  'Pha Lê Sữa',
  'Chuông Thủy Tinh',
  'Trà Mật Ong',
  'Bánh Kem Gấu',
  'Kẹo Trái Tim',
  'Đèn Lồng Mây',
  'Hộp Nhạc Pastel',
  'Bông Tuyết Ngọt',
];

const KEEPSAKE_SUFFIXES = [
  'Ánh Hồng',
  'Ngân Hà',
  'Pha Lê',
  'Bình Minh',
  'Sương Mai',
  'Cầu Vồng',
  'Mộng Mơ',
  'Lấp Lánh',
  'Thiên Sứ',
  'Vĩnh Cửu',
  'Ngọt Ngào',
  'Hoàng Hôn',
];

const REGULAR_EMOJIS = ['🍬', '🧁', '🍓', '🎀', '🍡', '🍪', '🍰', '🍭', '🌸', '✨', '🧸', '🍮', '🍑', '🦋', '💖'];
const RARE_EMOJIS = ['🎁', '🎀', '🌟', '🎂', '💐', '🪄', '🪩'];
const EPIC_EMOJIS = ['🏆', '👑', '🔮', '🌠', '💎', '🦋'];

export function getLevelRewardSpec(level: number): LevelRewardSpec {
  const clamped = Math.max(1, Math.min(MAX_ENTERTAINMENT_LEVEL, Math.floor(level)));
  const realm = getRealmForLevel(clamped);
  const requiredTotalExp = LEVEL_TOTAL_EXP[clamped];
  const expFromPrevLevel = LEVEL_STEP_EXP[clamped];

  const isFinalMax = clamped === MAX_ENTERTAINMENT_LEVEL;
  const isCentury = clamped % 100 === 0;
  const isFifty = clamped % 50 === 0;
  const isTen = clamped % 10 === 0;
  const isFive = clamped % 5 === 0;
  const isMilestone = clamped === 1 || isFinalMax || isTen;

  const rarity: LevelRewardRarity =
    isFinalMax || isCentury
      ? 'Huyền Thoại'
      : isFifty
        ? 'Sử Thi'
        : isTen || isFive
          ? 'Hiếm'
          : 'Thường';

  const tierFactor = Math.floor((clamped - 1) / 100);
  let dreamA = 120 + tierFactor * 35 + (clamped % 10) * 10;
  let dreamS = isTen ? 8 + Math.floor(tierFactor * 1.5) : isFive ? 3 : 1;
  let dreamSPlus = isFinalMax ? 500 : isCentury ? 30 + tierFactor * 2 : isFifty ? 12 + tierFactor : isTen ? 2 : 0;

  let candyAmount = 35 + tierFactor * 8 + (clamped % 10) * 3;
  let starAmount = 30 + tierFactor * 7 + (clamped % 10) * 3;

  if (isFifty) {
    dreamA += 600 + tierFactor * 120;
    dreamS += 25;
    candyAmount += 180 + tierFactor * 25;
    starAmount += 160 + tierFactor * 25;
  }
  if (isCentury) {
    dreamA += 1500 + tierFactor * 250;
    dreamS += 60;
    candyAmount += 420 + tierFactor * 45;
    starAmount += 400 + tierFactor * 45;
  }
  if (isFinalMax) {
    dreamA = 237500;
    dreamS = 23750;
    dreamSPlus = 2375;
    candyAmount = 23750;
    starAmount = 23750;
  }

  const dreamTotal = dreamA + dreamS + dreamSPlus;

  const prefix = KEEPSAKE_PREFIXES[(clamped * 7) % KEEPSAKE_PREFIXES.length];
  const suffix = KEEPSAKE_SUFFIXES[(clamped * 11 + tierFactor) % KEEPSAKE_SUFFIXES.length];

  let rewardTitle = `${prefix} ${suffix} #${clamped}`;
  let rewardEmoji = REGULAR_EMOJIS[clamped % REGULAR_EMOJIS.length];
  let rewardDescription = `Kỷ vật lưu kho độc quyền khi chạm mốc Lv.${clamped} (${realm.name}).`;

  if (clamped === 1) {
    rewardTitle = 'Huy Hiệu Khởi Hành Tiệm Bánh #1';
    rewardEmoji = '🎀';
    rewardDescription = 'Món quà chào mừng đầu tiên khi đặt chân vào Góc Giải Trí.';
  } else if (isFinalMax) {
    rewardTitle = 'Vương Miện Huyền Thoại 23.750 Vĩnh Hằng';
    rewardEmoji = '👑';
    rewardDescription = 'Đỉnh cao tối thượng Lv.23.750 — Bảo vật vinh danh bậc thầy vĩ đại nhất Góc Giải Trí!';
  } else if (isCentury) {
    rewardTitle = `Bảo Vật Bách Cấp · ${realm.name} Lv.${clamped}`;
    rewardEmoji = '💎';
    rewardDescription = `Rương bách cấp huyền thoại chỉ mở khoá khi đạt tròn Lv.${clamped}.`;
  } else if (isFifty) {
    rewardTitle = `Vương Miện Cảnh Giới · ${prefix} Lv.${clamped}`;
    rewardEmoji = EPIC_EMOJIS[(clamped / 50) % EPIC_EMOJIS.length];
    rewardDescription = `Quà mốc Sử Thi đánh dấu cột mốc 50 cấp độ rực rỡ.`;
  } else if (isTen) {
    rewardTitle = `Rương Quà Mốc Thập Cấp · ${prefix} #${clamped}`;
    rewardEmoji = RARE_EMOJIS[(clamped / 10) % RARE_EMOJIS.length];
    rewardDescription = `Phần thưởng đặc biệt mỗi 10 cấp độ kèm Dream Rank S & S+.`;
  } else if (isFive) {
    rewardTitle = `Bánh Đặc Sản ${suffix} #${clamped}`;
    rewardEmoji = RARE_EMOJIS[(clamped / 5) % RARE_EMOJIS.length];
    rewardDescription = `Phần thưởng cột mốc 5 cấp kèm thêm Dream Rank S.`;
  }

  const conditions: string[] =
    clamped === 1
      ? ['Mở khoá mặc định khi tham gia Góc Giải Trí.']
      : [
          `Tích luỹ đủ tổng ${requiredTotalExp.toLocaleString('vi-VN')} EXP (+${expFromPrevLevel.toLocaleString('vi-VN')} EXP từ Lv.${clamped - 1}).`,
          `Đã hoàn thành & mở khoá cấp độ liền trước (Lv.${clamped - 1}).`,
          isFinalMax || isCentury
            ? 'Mốc đặc biệt bị khoá vĩnh viễn cho tới khi tự cày đủ EXP đạt đúng cấp.'
            : 'Khoá vĩnh viễn khi chưa đủ EXP, tự động mở khoá ngay khi lên cấp.',
        ];

  return {
    level: clamped,
    realm,
    requiredTotalExp,
    expFromPrevLevel,
    isMilestone,
    rarity,
    rewardTitle,
    rewardEmoji,
    rewardDescription,
    dreamBreakdown: { A: dreamA, S: dreamS, 'S+': dreamSPlus },
    dreamTotal,
    candyAmount,
    starAmount,
    conditions,
  };
}

export const MIN_FEATURE_GRIND_EXP = 350;
export const MAX_FEATURE_GRIND_EXP = 400;

export function rollFeatureGrindExp(requestedExp?: number): number {
  if (
    typeof requestedExp === 'number' &&
    Number.isFinite(requestedExp) &&
    requestedExp >= MIN_FEATURE_GRIND_EXP &&
    requestedExp <= MAX_FEATURE_GRIND_EXP
  ) {
    return Math.floor(requestedExp);
  }
  return (
    MIN_FEATURE_GRIND_EXP +
    Math.floor(Math.random() * (MAX_FEATURE_GRIND_EXP - MIN_FEATURE_GRIND_EXP + 1))
  );
}

export const EXP_EARNING_GUIDE: Array<{ icon: string; title: string; expText: string; detail: string }> = [
  {
    icon: '🎡',
    title: '750+ Minigame Ngọt Ngào Đa Sắc Màu & Góc Giải Trí',
    expText: '+350 ~ +400 EXP / lượt',
    detail: 'Cày cấp không giới hạn tại toàn bộ 750+ minigame ngọt ngào đa sắc màu và 100+ cổng địa điểm giải trí (785 minigame Pokémon World Ultimate, 456 minigame Starlight Kingdom, 120 minigame Scarlet Kingdom, 29 góc Xứ Sở Kẹo Que, 18 điểm Phố Ẩm Thực, 17 khu Minigame May Mắn & Trí Tuệ, 13 Góc Cửa Tiệm...) — mỗi lượt hoàn thành nhận ngẫu nhiên +350 đến +400 EXP.',
  },
  {
    icon: '⚡',
    title: 'Thế Giới Pokémon 1025 & Linh Thú',
    expText: '+350 ~ +400 EXP / hoạt động',
    detail: 'Bắt Pokémon hoang dã, mở Pokédex, nhận Pokéball, ghi Sổ Tay hoặc chăm sóc 60 Linh Thú.',
  },
  {
    icon: '📋',
    title: 'Daily Mission mỗi ngày',
    expText: '+350 ~ +400 EXP / nhiệm vụ',
    detail: 'Hoàn thành nhiệm vụ hằng ngày trong Góc Giải Trí và bấm Nhận quà.',
  },
  {
    icon: '📅',
    title: 'Điểm Danh Tháng',
    expText: '+350 ~ +400 EXP / ngày',
    detail: 'Mở bảng Điểm Danh mỗi ngày để nhận EXP cùng Dream, Candy & Star.',
  },
];
