import type {
  InventoryItem,
  LuckyGiftDropResult,
  LuckyGiftRewardType,
} from '../types';
import { MAGIC_ITEMS, type MagicItemProduct } from './magicItemsData';
import { getLocalDateKey, rollDreamDropsBatch, sumDreamDrops } from './entertainmentData';
import {
  rollRandomCandyRewards,
  rollRandomStarRewards,
} from '../components/KonpeitoIcon';

export interface LuckyGiftDropRateSpec {
  type: LuckyGiftRewardType;
  label: string;
  shortTag: string;
  ratePercent: number;
  rarityLabel: InventoryItem['rarity'];
  rangeDescription: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export const LUCKY_GIFT_DROP_RATES: LuckyGiftDropRateSpec[] = [
  {
    type: 'dream',
    label: 'Dream',
    shortTag: 'Kẹo Ánh Sao',
    ratePercent: 38,
    rarityLabel: 'Thường',
    rangeDescription: '420 – 680 Dream đa bậc',
    accentBg: 'from-pink-50/95 via-rose-50/90 to-amber-50/90',
    accentBorder: 'border-pink-300/85',
    accentText: 'text-rose-700',
  },
  {
    type: 'candy',
    label: 'Candy',
    shortTag: 'Kẹo Ngọt Lấp Lánh',
    ratePercent: 28,
    rarityLabel: 'Hiếm',
    rangeDescription: '160 – 280 Candy đa bậc',
    accentBg: 'from-sky-50/95 via-fuchsia-50/90 to-pink-50/90',
    accentBorder: 'border-fuchsia-300/85',
    accentText: 'text-fuchsia-700',
  },
  {
    type: 'star',
    label: 'Star',
    shortTag: 'Ngôi Sao Cầu Vồng',
    ratePercent: 20,
    rarityLabel: 'Sử Thi',
    rangeDescription: '95 – 170 Star tỏa sáng',
    accentBg: 'from-amber-50/95 via-yellow-50/90 to-orange-50/90',
    accentBorder: 'border-amber-300/90',
    accentText: 'text-amber-800',
  },
  {
    type: 'magic_item',
    label: 'Magic Item',
    shortTag: 'Vật Phẩm Ma Thuật',
    ratePercent: 14,
    rarityLabel: 'Huyền Thoại',
    rangeDescription: '1 trong 22 Bảo Vật Phép Thuật',
    accentBg: 'from-violet-50/95 via-purple-50/90 to-indigo-50/90',
    accentBorder: 'border-violet-300/90',
    accentText: 'text-violet-800',
  },
];

export interface LuckyGiftBoxOption {
  index: number;
  id: string;
  name: string;
  subtitle: string;
  ribbonColor: string;
  boxGradient: string;
  glowColor: string;
  borderColor: string;
}

export const LUCKY_GIFT_BOX_OPTIONS: LuckyGiftBoxOption[] = [
  {
    index: 0,
    id: 'box-dream-velvet',
    name: 'Hộp Nhung Mộng Mơ',
    subtitle: 'Dải ruy băng hoa hồng ánh trăng',
    ribbonColor: '#ec4899',
    boxGradient: 'from-pink-100/95 via-rose-50/95 to-purple-100/95',
    glowColor: 'rgba(244, 114, 182, 0.35)',
    borderColor: 'border-pink-300/90',
  },
  {
    index: 1,
    id: 'box-star-crystal',
    name: 'Hộp Pha Lê Ánh Sao',
    subtitle: 'Niêm phong bụi sao ngân hà',
    ribbonColor: '#8b5cf6',
    boxGradient: 'from-violet-100/95 via-sky-50/95 to-fuchsia-100/95',
    glowColor: 'rgba(139, 92, 246, 0.34)',
    borderColor: 'border-violet-300/90',
  },
  {
    index: 2,
    id: 'box-candy-prism',
    name: 'Hộp Kẹo Phép Thuật',
    subtitle: 'Hương dâu kem và phép màu lấp lánh',
    ribbonColor: '#f59e0b',
    boxGradient: 'from-amber-100/95 via-rose-50/95 to-sky-100/95',
    glowColor: 'rgba(251, 191, 36, 0.34)',
    borderColor: 'border-amber-300/90',
  },
];

export const LUCKY_GIFT_DAILY_EXP = 50;

export function rollLuckyGiftRewardType(): LuckyGiftRewardType {
  const totalWeight = LUCKY_GIFT_DROP_RATES.reduce((sum, spec) => sum + spec.ratePercent, 0);
  let cursor = Math.random() * totalWeight;
  for (const spec of LUCKY_GIFT_DROP_RATES) {
    cursor -= spec.ratePercent;
    if (cursor <= 0) {
      return spec.type;
    }
  }
  return 'dream';
}

function pickWeightedMagicItem(): MagicItemProduct {
  const pool = MAGIC_ITEMS;
  const weighted = pool.map((item) => {
    const w =
      item.rarity === 'Huyền Thoại'
        ? 1.15
        : item.rarity === 'Sử Thi'
          ? 1.5
          : item.rarity === 'Hiếm'
            ? 2.0
            : 2.2;
    return { item, w };
  });
  const total = weighted.reduce((acc, entry) => acc + entry.w, 0);
  let cursor = Math.random() * total;
  for (const entry of weighted) {
    cursor -= entry.w;
    if (cursor <= 0) return entry.item;
  }
  return pool[0];
}

export function generateDailyLuckyGiftDrop(opts: {
  boxIndex?: number;
  accountName?: string;
  now?: Date;
}): LuckyGiftDropResult {
  const now = opts.now ?? new Date();
  const safeBoxIdx =
    typeof opts.boxIndex === 'number' && opts.boxIndex >= 0 && opts.boxIndex < LUCKY_GIFT_BOX_OPTIONS.length
      ? opts.boxIndex
      : 0;
  const boxMeta = LUCKY_GIFT_BOX_OPTIONS[safeBoxIdx];
  const rewardType = rollLuckyGiftRewardType();
  const claimedDate = getLocalDateKey(now);
  const claimedAt = now.toISOString();
  const resultId = `lgs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  if (rewardType === 'magic_item') {
    const product = pickWeightedMagicItem();
    return {
      id: resultId,
      rewardType: 'magic_item',
      title: `${product.code} ${product.name}`,
      subtitle: product.subtitle,
      rarity: product.rarity,
      accentColor: '#8b5cf6',
      dreamTotal: 0,
      candyTotal: 0,
      starTotal: 0,
      magicItem: {
        id: product.id,
        code: product.code,
        name: product.name,
        subtitle: product.subtitle,
        magicEffect: product.magicEffect,
        origin: product.origin,
        image: product.image,
        rarity: product.rarity,
        accentTint: product.accentTint,
      },
      expGained: LUCKY_GIFT_DAILY_EXP,
      boxIndex: boxMeta.index,
      boxName: boxMeta.name,
      claimedDate,
      claimedAt,
      accountName: opts.accountName,
    };
  }

  if (rewardType === 'star') {
    const starCount = 95 + Math.floor(Math.random() * 76); // 95..170
    const starRoll = rollRandomStarRewards(starCount);
    return {
      id: resultId,
      rewardType: 'star',
      title: `+${starRoll.totalCount.toLocaleString('vi-VN')} Star Lấp Lánh`,
      subtitle: 'Ngôi sao cầu vồng rơi từ bầu trời Tiệm Bánh Giấc Mơ',
      rarity: 'Sử Thi',
      accentColor: '#f59e0b',
      dreamTotal: 0,
      candyTotal: 0,
      starTotal: starRoll.totalCount,
      starDrops: starRoll.drops,
      expGained: LUCKY_GIFT_DAILY_EXP,
      boxIndex: boxMeta.index,
      boxName: boxMeta.name,
      claimedDate,
      claimedAt,
      accountName: opts.accountName,
    };
  }

  if (rewardType === 'candy') {
    const candyCount = 160 + Math.floor(Math.random() * 121); // 160..280
    const candyRoll = rollRandomCandyRewards(candyCount);
    return {
      id: resultId,
      rewardType: 'candy',
      title: `+${candyRoll.totalCount.toLocaleString('vi-VN')} Candy Ngọt Ngào`,
      subtitle: 'Hộp kẹo pha lê đủ hương vị dành riêng cho hôm nay',
      rarity: 'Hiếm',
      accentColor: '#d946ef',
      dreamTotal: 0,
      candyTotal: candyRoll.totalCount,
      candyDrops: candyRoll.drops,
      starTotal: 0,
      expGained: LUCKY_GIFT_DAILY_EXP,
      boxIndex: boxMeta.index,
      boxName: boxMeta.name,
      claimedDate,
      claimedAt,
      accountName: opts.accountName,
    };
  }

  const dreamCount = 420 + Math.floor(Math.random() * 261); // 420..680
  const dreamDrops = rollDreamDropsBatch(dreamCount);
  const totalDream = sumDreamDrops(dreamDrops);
  return {
    id: resultId,
    rewardType: 'dream',
    title: `+${totalDream.toLocaleString('vi-VN')} Dream Ánh Sao`,
    subtitle: 'Những viên kẹo sao Konpeito rực rỡ chúc một ngày thật đẹp',
    rarity: totalDream >= 580 ? 'Hiếm' : 'Thường',
    accentColor: '#ec4899',
    dreamTotal: totalDream,
    dreamDrops,
    candyTotal: 0,
    starTotal: 0,
    expGained: LUCKY_GIFT_DAILY_EXP,
    boxIndex: boxMeta.index,
    boxName: boxMeta.name,
    claimedDate,
    claimedAt,
    accountName: opts.accountName,
  };
}
