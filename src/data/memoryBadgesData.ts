import type { EntertainmentState } from '../types';
import { getDaysInMonth } from './entertainmentData';
import {
  DEFAULT_PLUSHIE_NOTEBOOK,
  PLUSHIE_RESIDENTS,
  PLUSHIE_TOWN_LOCATIONS,
} from './plushieTownData';

export type MemoryBadgeCategory = 'checkin' | 'area' | 'collection';

export interface MemoryBadgeDef {
  id: string;
  title: string;
  emoji: string;
  category: MemoryBadgeCategory;
  description: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  target: number;
  locationId?: string;
  checkType?: 'total-days' | 'full-month' | 'area-residents' | 'total-residents';
}

export interface MemoryBadgeProgress {
  current: number;
  target: number;
  unlocked: boolean;
  unlockedAt?: number;
  extraLabel?: string;
}

const CHECKIN_MILESTONE_BADGES: MemoryBadgeDef[] = [
  {
    id: 'mb-checkin-1',
    title: 'Bước Chân Đầu Tiên',
    emoji: '🌱',
    category: 'checkin',
    description: 'Hoàn thành ngày điểm danh đầu tiên tại Tiệm Bánh Giấc Mơ.',
    rarity: 'Thường',
    target: 1,
    checkType: 'total-days',
  },
  {
    id: 'mb-checkin-3',
    title: 'Nhịp Sống Ngọt Ngào',
    emoji: '🧁',
    category: 'checkin',
    description: 'Tích lũy 3 ngày điểm danh ấm áp cùng cư dân tiệm bánh.',
    rarity: 'Thường',
    target: 3,
    checkType: 'total-days',
  },
  {
    id: 'mb-checkin-7',
    title: 'Tuần Lễ Hạnh Phúc',
    emoji: '🎀',
    category: 'checkin',
    description: 'Hoàn thành cột mốc 7 ngày điểm danh lưu dấu kỷ niệm.',
    rarity: 'Hiếm',
    target: 7,
    checkType: 'total-days',
  },
  {
    id: 'mb-checkin-14',
    title: 'Hai Tuần Gắn Bó',
    emoji: '🌸',
    category: 'checkin',
    description: 'Đạt mốc 14 ngày điểm danh liên tiếp hoặc tích lũy trong năm.',
    rarity: 'Hiếm',
    target: 14,
    checkType: 'total-days',
  },
  {
    id: 'mb-checkin-full-month',
    title: 'Tháng Viên Mãn Tuyệt Đối',
    emoji: '📅',
    category: 'checkin',
    description: 'Hoàn thành điểm danh đầy đủ 100% số ngày của ít nhất 1 tháng.',
    rarity: 'Sử Thi',
    target: 1,
    checkType: 'full-month',
  },
  {
    id: 'mb-checkin-30',
    title: 'Một Tháng Kiên Trì',
    emoji: '🍯',
    category: 'checkin',
    description: 'Chạm mốc 30 ngày điểm danh tại Tiệm Bánh Giấc Mơ.',
    rarity: 'Sử Thi',
    target: 30,
    checkType: 'total-days',
  },
  {
    id: 'mb-checkin-60',
    title: 'Trái Tim Bền Bỉ',
    emoji: '💎',
    category: 'checkin',
    description: 'Ghi dấu 60 ngày điểm danh ngọt ngào vào sổ tay kỷ niệm.',
    rarity: 'Sử Thi',
    target: 60,
    checkType: 'total-days',
  },
  {
    id: 'mb-checkin-100',
    title: 'Bách Nhật Kỷ Niệm',
    emoji: '👑',
    category: 'checkin',
    description: 'Cột mốc vàng 100 ngày điểm danh đồng hành cùng thị trấn.',
    rarity: 'Huyền Thoại',
    target: 100,
    checkType: 'total-days',
  },
  {
    id: 'mb-checkin-180',
    title: 'Nửa Năm Đồng Hành',
    emoji: '🌟',
    category: 'checkin',
    description: 'Chạm ngưỡng 180 ngày điểm danh đáng tự hào.',
    rarity: 'Huyền Thoại',
    target: 180,
    checkType: 'total-days',
  },
  {
    id: 'mb-checkin-365',
    title: 'Trọn Vẹn Một Năm',
    emoji: '🏆',
    category: 'checkin',
    description: 'Hoàn thành cột mốc tối thượng 365 ngày điểm danh vĩnh viễn.',
    rarity: 'Huyền Thoại',
    target: 365,
    checkType: 'total-days',
  },
];

// Precompute resident counts per location once for zero-lag evaluation
const RESIDENTS_BY_LOCATION = new Map<string, string[]>();
for (const loc of PLUSHIE_TOWN_LOCATIONS) {
  RESIDENTS_BY_LOCATION.set(
    loc.id,
    PLUSHIE_RESIDENTS.filter((r) => r.homeLocationId === loc.id).map((r) => r.id)
  );
}

const AREA_COLLECTION_BADGES: MemoryBadgeDef[] = PLUSHIE_TOWN_LOCATIONS.map((loc) => {
  const count = (RESIDENTS_BY_LOCATION.get(loc.id) || []).length;
  return {
    id: `mb-area-${loc.id}`,
    title: `Kỷ Niệm ${loc.name}`,
    emoji: loc.emoji,
    category: 'area',
    locationId: loc.id,
    description: `Sưu tầm đủ ${count}/${count} cư dân gấu bông sinh sống tại ${loc.name}.`,
    rarity: loc.rarityLabel,
    target: Math.max(1, count),
    checkType: 'area-residents',
  };
});

const RESIDENT_MILESTONE_BADGES: MemoryBadgeDef[] = [
  {
    id: 'mb-col-15',
    title: 'Bạn Thân Gấu Bông',
    emoji: '🧸',
    category: 'collection',
    description: 'Kết bạn & lưu giữ 15 cư dân gấu bông vào Nhật Ký Kẹo Bông.',
    rarity: 'Thường',
    target: 15,
    checkType: 'total-residents',
  },
  {
    id: 'mb-col-50',
    title: 'Người Giữ Ký Ức Kẹo Bông',
    emoji: '🎀',
    category: 'collection',
    description: 'Sưu tầm 50 cư dân gấu bông đáng yêu trong sổ tay.',
    rarity: 'Hiếm',
    target: 50,
    checkType: 'total-residents',
  },
  {
    id: 'mb-col-100',
    title: 'Thủ Lĩnh Thị Trấn Bông',
    emoji: '💖',
    category: 'collection',
    description: 'Chạm mốc 100 cư dân gấu bông kết nối khắp các khu vực.',
    rarity: 'Sử Thi',
    target: 100,
    checkType: 'total-residents',
  },
  {
    id: 'mb-col-150',
    title: 'Đại Sứ Kỷ Niệm Toàn Thị Trấn',
    emoji: '👑',
    category: 'collection',
    description: 'Sưu tầm trọn bộ 150/150 cư dân gấu bông tại Thị Trấn Thú Nhồi Bông!',
    rarity: 'Huyền Thoại',
    target: 150,
    checkType: 'total-residents',
  },
];

export const MEMORY_BADGES: MemoryBadgeDef[] = [
  ...CHECKIN_MILESTONE_BADGES,
  ...AREA_COLLECTION_BADGES,
  ...RESIDENT_MILESTONE_BADGES,
];

export function getCheckInTotals(ent: EntertainmentState): {
  totalCheckedDays: number;
  completedMonthsCount: number;
  completedMonthLabels: string[];
} {
  const byMonth: Record<string, number[]> = {
    ...(ent.checkInMonth ? { [ent.checkInMonth]: ent.checkedDays || [] } : {}),
    ...(ent.checkedDaysByMonth || {}),
  };

  let totalCheckedDays = 0;
  const completedMonthLabels: string[] = [];

  for (const [mKey, days] of Object.entries(byMonth)) {
    if (!Array.isArray(days)) continue;
    const uniqueDays = new Set(days.filter((d) => Number.isInteger(d) && d >= 1 && d <= 31));
    totalCheckedDays += uniqueDays.size;

    const match = /^(\d{4})-(\d{2})$/.exec(mKey);
    if (match) {
      const y = Number(match[1]);
      const m = Number(match[2]);
      const daysInMonth = getDaysInMonth(y, m);
      if (uniqueDays.size >= daysInMonth && daysInMonth > 0) {
        completedMonthLabels.push(`Tháng ${String(m).padStart(2, '0')}/${y}`);
      }
    }
  }

  // Fallback if streak is higher due to legacy data
  const effectiveTotal = Math.max(totalCheckedDays, ent.checkInStreak || 0);
  return {
    totalCheckedDays: effectiveTotal,
    completedMonthsCount: completedMonthLabels.length,
    completedMonthLabels,
  };
}

export function evaluateMemoryBadges(
  ent: EntertainmentState,
  now = Date.now()
): {
  nextMemoryBadges: Record<string, number>;
  nextBadges: string[];
  newlyUnlocked: MemoryBadgeDef[];
  progressById: Record<string, MemoryBadgeProgress>;
  totalCheckInDays: number;
  completedMonthsCount: number;
  unlockedResidentsTotal: number;
} {
  const existingMap: Record<string, number> = { ...(ent.memoryBadges || {}) };
  const notebookMap = {
    ...DEFAULT_PLUSHIE_NOTEBOOK,
    ...(ent.plushieNotebook || {}),
  };

  const unlockedResidentsTotal = PLUSHIE_RESIDENTS.reduce(
    (sum, r) => (notebookMap[r.id] ? sum + 1 : sum),
    0
  );

  const { totalCheckedDays, completedMonthsCount, completedMonthLabels } =
    getCheckInTotals(ent);

  const newlyUnlocked: MemoryBadgeDef[] = [];
  const progressById: Record<string, MemoryBadgeProgress> = {};
  const nextMemoryBadges: Record<string, number> = { ...existingMap };
  const nextBadges = [...(ent.badges || [])];

  for (const badge of MEMORY_BADGES) {
    let current = 0;
    let extraLabel: string | undefined;

    if (badge.checkType === 'total-days') {
      current = Math.min(badge.target, totalCheckedDays);
    } else if (badge.checkType === 'full-month') {
      current = Math.min(1, completedMonthsCount);
      if (completedMonthLabels.length > 0) {
        extraLabel = `Đã trọn vẹn: ${completedMonthLabels.join(', ')}`;
      }
    } else if (badge.checkType === 'area-residents' && badge.locationId) {
      const locResidentIds = RESIDENTS_BY_LOCATION.get(badge.locationId) || [];
      current = locResidentIds.reduce((cnt, id) => (notebookMap[id] ? cnt + 1 : cnt), 0);
    } else if (badge.checkType === 'total-residents') {
      current = Math.min(badge.target, unlockedResidentsTotal);
    }

    const metCondition = current >= badge.target;
    const prevTimestamp = existingMap[badge.id];
    const unlocked = Boolean(prevTimestamp) || metCondition;

    if (metCondition && !prevTimestamp) {
      nextMemoryBadges[badge.id] = now;
      newlyUnlocked.push(badge);
      const badgeText = `${badge.emoji} ${badge.title}`;
      if (!nextBadges.includes(badgeText)) {
        nextBadges.push(badgeText);
      }
    }

    progressById[badge.id] = {
      current: unlocked ? badge.target : current,
      target: badge.target,
      unlocked,
      unlockedAt: nextMemoryBadges[badge.id],
      extraLabel,
    };
  }

  return {
    nextMemoryBadges,
    nextBadges,
    newlyUnlocked,
    progressById,
    totalCheckInDays: totalCheckedDays,
    completedMonthsCount,
    unlockedResidentsTotal,
  };
}
