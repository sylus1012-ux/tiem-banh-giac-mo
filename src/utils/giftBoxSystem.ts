import type {
  CandyTier,
  GiftBoxDroppedItem,
  GiftBoxOpenResult,
  InventoryItem,
  KonpeitoTier,
  StarTier,
} from '../types';
import {
  DREAM_QUEST_TIERS,
  SHOP_PRODUCTS,
  type MonthlyRewardItem,
} from '../data/entertainmentData';
import {
  rollRandomCandyRewards,
  rollRandomStarRewards,
} from '../components/KonpeitoIcon';
import { BASE_POKEMON_1025 } from '../data/pokemon1025';

export type GiftBoxTierKey = 'legendary-crown' | 'epic-starbox' | 'epic-stardust' | 'rare-daily';

export interface GiftBoxProfile {
  tierKey: GiftBoxTierKey;
  title: string;
  subtitle: string;
  accentGradient: string;
  dreamRange: [number, number];
  candyRange: [number, number];
  starRange: [number, number];
  expRange: [number, number];
  itemCountRange: [number, number];
  pokemonChance: number; // 0..1 per opened box
  highRankBoost: number; // boosts S..UR weights
  previewRows: Array<{
    key: string;
    emoji: string;
    label: string;
    detail: string;
    rateLabel: string;
  }>;
}

export const CHECKIN_DAILY_BOX_ID = 'checkin-item-daily';
export const CHECKIN_CROWN_BOX_ID = 'checkin-item-crown';

export type CheckInRewardBoxMeta = Pick<
  InventoryItem,
  'id' | 'name' | 'emoji' | 'rarity' | 'description'
>;

export function getCheckInRewardBoxMeta(
  reward: Pick<MonthlyRewardItem, 'day' | 'emoji' | 'bonusItem'>,
  daysInMonth: number
): CheckInRewardBoxMeta {
  if (reward.bonusItem) {
    const isEndCrown =
      reward.day === daysInMonth || /vương miện/i.test(reward.bonusItem);
    return {
      id: isEndCrown ? CHECKIN_CROWN_BOX_ID : `checkin-item-${reward.day}`,
      name: reward.bonusItem,
      emoji: reward.emoji,
      rarity: isEndCrown ? 'Huyền Thoại' : 'Sử Thi',
      description: `Hộp quà điểm danh mốc ngày ${reward.day} trong tháng — bấm mở xem & nhận quà ngẫu nhiên!`,
    };
  }
  return {
    id: CHECKIN_DAILY_BOX_ID,
    name: 'Hộp Quà Điểm Danh',
    emoji: '🎁',
    rarity: 'Hiếm',
    description: 'Hộp quà nhận được khi điểm danh hằng ngày — bấm mở xem & nhận quà ngẫu nhiên!',
  };
}

export function findMatchingCheckInBoxInInventory(
  inventory: InventoryItem[],
  meta: Pick<InventoryItem, 'id' | 'name'>
): InventoryItem | undefined {
  const exact = inventory.find(
    (it) => it && it.quantity > 0 && it.id === meta.id && (!meta.name || it.name === meta.name)
  );
  if (exact) return exact;
  return inventory.find(
    (it) =>
      it &&
      it.quantity > 0 &&
      it.id.startsWith('checkin-item-') &&
      it.name.trim().toLowerCase() === meta.name.trim().toLowerCase()
  );
}

export function isCheckInGiftBox(
  item: Pick<InventoryItem, 'id' | 'name'>
): boolean {
  return (
    item.id.startsWith('checkin-item-') ||
    /hộp quà điểm danh|hộp quà tinh tú|bụi sao may mắn|vương miện giấc mơ/i.test(item.name)
  );
}

export function isOpenableGiftBox(
  item: Pick<InventoryItem, 'id' | 'name' | 'emoji'>
): boolean {
  return (
    isCheckInGiftBox(item) ||
    item.id === 'prod-item-3' ||
    /hộp quà/i.test(item.name)
  );
}

export function getGiftBoxProfile(
  item: Pick<InventoryItem, 'id' | 'name' | 'rarity' | 'description'>
): GiftBoxProfile {
  const lower = item.name.toLowerCase();

  if (lower.includes('vương miện') || item.rarity === 'Huyền Thoại') {
    return {
      tierKey: 'legendary-crown',
      title: item.name,
      subtitle: 'Hộp quà Huyền Thoại cuối tháng — bùng nổ Dream rank cao, vật phẩm quý & cơ hội thu phục Pokemon!',
      accentGradient: 'from-amber-500/20 via-rose-500/15 to-fuchsia-500/20',
      dreamRange: [600, 1100],
      candyRange: [260, 420],
      starRange: [260, 420],
      expRange: [300, 500],
      itemCountRange: [2, 2],
      pokemonChance: 0.45,
      highRankBoost: 2.6,
      previewRows: [
        {
          key: 'dream',
          emoji: '🍬',
          label: 'Tiền Dream (Rank F → UR)',
          detail: '+600 ~ 1.100 Dream (tăng mạnh tỉ lệ Rank S, S+, SS, SS+, SSS & UR)',
          rateLabel: '100%',
        },
        {
          key: 'candy',
          emoji: '💖',
          label: 'Tiền Candy (Rank F → S+)',
          detail: '+260 ~ 420 Candy ngẫu nhiên các rank',
          rateLabel: '100%',
        },
        {
          key: 'star',
          emoji: '⭐',
          label: 'Tiền Star (Rank F → S+)',
          detail: '+260 ~ 420 Star ngẫu nhiên các rank',
          rateLabel: '100%',
        },
        {
          key: 'exp',
          emoji: '✨',
          label: 'Điểm Kinh Nghiệm (+EXP)',
          detail: '+300 ~ 500 EXP tăng cấp giải trí',
          rateLabel: '100%',
        },
        {
          key: 'items',
          emoji: '🎁',
          label: '2 Vật Phẩm Ngẫu Nhiên Cao Cấp',
          detail: 'Nội thất, Pháp bảo ma thuật, Phụ kiện Linh Thú, Thú cưng hoặc Bánh EXP',
          rateLabel: '100%',
        },
        {
          key: 'pokemon',
          emoji: '⚡',
          label: 'Mở khóa Pokemon mới chưa sở hữu',
          detail: 'Thu phục ngẫu nhiên 1 loài Pokemon mới vào Bách Khoa Toàn Thư',
          rateLabel: '45%',
        },
      ],
    };
  }

  if (lower.includes('tinh tú')) {
    return {
      tierKey: 'epic-starbox',
      title: item.name,
      subtitle: 'Hộp quà Sử Thi mốc điểm danh 7 ngày — chứa combo Dream, Candy, Star & quà ngẫu nhiên hiếm!',
      accentGradient: 'from-fuchsia-500/20 via-pink-500/15 to-violet-500/20',
      dreamRange: [420, 780],
      candyRange: [180, 320],
      starRange: [180, 320],
      expRange: [180, 320],
      itemCountRange: [1, 2],
      pokemonChance: 0.28,
      highRankBoost: 1.75,
      previewRows: [
        {
          key: 'dream',
          emoji: '🍬',
          label: 'Tiền Dream (Rank F → UR)',
          detail: '+420 ~ 780 Dream (có cơ hội nổ Rank SS, SS+, SSS & UR)',
          rateLabel: '100%',
        },
        {
          key: 'candy',
          emoji: '💖',
          label: 'Tiền Candy (Rank F → S+)',
          detail: '+180 ~ 320 Candy ngẫu nhiên các rank',
          rateLabel: '100%',
        },
        {
          key: 'star',
          emoji: '⭐',
          label: 'Tiền Star (Rank F → S+)',
          detail: '+180 ~ 320 Star ngẫu nhiên các rank',
          rateLabel: '100%',
        },
        {
          key: 'exp',
          emoji: '✨',
          label: 'Điểm Kinh Nghiệm (+EXP)',
          detail: '+180 ~ 320 EXP tăng cấp giải trí',
          rateLabel: '100%',
        },
        {
          key: 'items',
          emoji: '🎁',
          label: '1 ~ 2 Vật Phẩm Sưu Tầm Ngẫu Nhiên',
          detail: 'Nội thất phòng, Vật phẩm ma thuật, Phụ kiện, Thú cưng, Vé hoặc Bánh EXP',
          rateLabel: '100%',
        },
        {
          key: 'pokemon',
          emoji: '⚡',
          label: 'Mở khóa Pokemon mới chưa sở hữu',
          detail: 'Cơ hội thu phục ngẫu nhiên 1 loài Pokemon mới',
          rateLabel: '28%',
        },
      ],
    };
  }

  if (lower.includes('bụi sao')) {
    return {
      tierKey: 'epic-stardust',
      title: item.name,
      subtitle: 'Hộp quà Sử Thi mốc 5 ngày — tràn ngập ánh sao Star, Dream, Candy & quà tặng bất ngờ!',
      accentGradient: 'from-sky-500/20 via-indigo-500/15 to-amber-500/20',
      dreamRange: [320, 560],
      candyRange: [150, 250],
      starRange: [190, 320],
      expRange: [140, 240],
      itemCountRange: [1, 1],
      pokemonChance: 0.18,
      highRankBoost: 1.4,
      previewRows: [
        {
          key: 'dream',
          emoji: '🍬',
          label: 'Tiền Dream (Rank F → UR)',
          detail: '+320 ~ 560 Dream ngẫu nhiên các rank',
          rateLabel: '100%',
        },
        {
          key: 'candy',
          emoji: '💖',
          label: 'Tiền Candy (Rank F → S+)',
          detail: '+150 ~ 250 Candy ngẫu nhiên các rank',
          rateLabel: '100%',
        },
        {
          key: 'star',
          emoji: '⭐',
          label: 'Tiền Star Thưởng Thêm (Rank F → S+)',
          detail: '+190 ~ 320 Star lấp lánh các rank',
          rateLabel: '100%',
        },
        {
          key: 'exp',
          emoji: '✨',
          label: 'Điểm Kinh Nghiệm (+EXP)',
          detail: '+140 ~ 240 EXP tăng cấp giải trí',
          rateLabel: '100%',
        },
        {
          key: 'items',
          emoji: '🎁',
          label: '1 Vật Phẩm Ngẫu Nhiên',
          detail: 'Vật phẩm ma thuật, Phụ kiện, Nội thất hoặc Bánh EXP Linh Thú',
          rateLabel: '100%',
        },
        {
          key: 'pokemon',
          emoji: '⚡',
          label: 'Mở khóa Pokemon mới chưa sở hữu',
          detail: 'Cơ hội thu phục ngẫu nhiên 1 loài Pokemon mới',
          rateLabel: '18%',
        },
      ],
    };
  }

  return {
    tierKey: 'rare-daily',
    title: item.name,
    subtitle: 'Hộp quà điểm danh ngọt ngào — mở ra để nhận ngẫu nhiên Dream, Candy, Star, EXP & vật phẩm dễ thương!',
    accentGradient: 'from-rose-500/20 via-pink-500/15 to-amber-500/15',
    dreamRange: [220, 450],
    candyRange: [110, 210],
    starRange: [110, 210],
    expRange: [90, 180],
    itemCountRange: [1, 1],
    pokemonChance: 0.12,
    highRankBoost: 1.15,
    previewRows: [
      {
        key: 'dream',
        emoji: '🍬',
        label: 'Tiền Dream (Rank F → UR)',
        detail: '+220 ~ 450 Dream ngẫu nhiên các rank (có thể rơi tới SSS & UR)',
        rateLabel: '100%',
      },
      {
        key: 'candy',
        emoji: '💖',
        label: 'Tiền Candy (Rank F → S+)',
        detail: '+110 ~ 210 Candy ngẫu nhiên các rank',
        rateLabel: '100%',
      },
      {
        key: 'star',
        emoji: '⭐',
        label: 'Tiền Star (Rank F → S+)',
        detail: '+110 ~ 210 Star ngẫu nhiên các rank',
        rateLabel: '100%',
      },
      {
        key: 'exp',
        emoji: '✨',
        label: 'Điểm Kinh Nghiệm (+EXP)',
        detail: '+90 ~ 180 EXP tăng cấp giải trí',
        rateLabel: '100%',
      },
      {
        key: 'items',
        emoji: '🎁',
        label: '1 Vật Phẩm Ngẫu Nhiên',
        detail: 'Nội thất, Phụ kiện, Ma thuật, Thú cưng, Vé hoặc Bánh EXP Linh Thú',
        rateLabel: '100%',
      },
      {
        key: 'pokemon',
        emoji: '⚡',
        label: 'Mở khóa Pokemon mới chưa sở hữu',
        detail: 'Cơ hội bất ngờ thu phục 1 loài Pokemon mới',
        rateLabel: '12%',
      },
    ],
  };
}

function randomInt(min: number, max: number): number {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function rollDreamDropsForBox(
  totalAmount: number,
  highRankBoost: number
): Partial<Record<KonpeitoTier, number>> {
  const baseWeights: Array<{ tier: KonpeitoTier; weight: number }> = [
    { tier: 'F', weight: 13 },
    { tier: 'F+', weight: 11 },
    { tier: 'E', weight: 10 },
    { tier: 'E+', weight: 9 },
    { tier: 'D', weight: 8.5 },
    { tier: 'D+', weight: 8 },
    { tier: 'C', weight: 7.5 },
    { tier: 'C+', weight: 7 },
    { tier: 'B', weight: 6.5 },
    { tier: 'B+', weight: 5.5 },
    { tier: 'A', weight: 10 },
    { tier: 'A+', weight: 4.5 },
    { tier: 'S', weight: 6 * highRankBoost },
    { tier: 'S+', weight: 4 * highRankBoost },
    { tier: 'SS', weight: 2.6 * highRankBoost },
    { tier: 'SS+', weight: 1.7 * highRankBoost },
    { tier: 'SSS', weight: 1.15 * highRankBoost },
    { tier: 'UR', weight: 0.85 * highRankBoost },
  ];

  const totalWeight = baseWeights.reduce((sum, w) => sum + w.weight, 0);
  const drops: Partial<Record<KonpeitoTier, number>> = {};

  if (totalAmount <= 80) {
    for (let i = 0; i < totalAmount; i += 1) {
      let cursor = Math.random() * totalWeight;
      let picked: KonpeitoTier = 'F';
      for (const entry of baseWeights) {
        cursor -= entry.weight;
        if (cursor <= 0) {
          picked = entry.tier;
          break;
        }
      }
      drops[picked] = (drops[picked] || 0) + 1;
    }
  } else {
    const jittered = baseWeights.map((entry) => ({
      tier: entry.tier,
      w: entry.weight * (0.8 + Math.random() * 0.4),
    }));
    const jTotal = jittered.reduce((s, e) => s + e.w, 0) || 1;
    let assigned = 0;
    for (const entry of jittered) {
      const share = Math.floor((totalAmount * entry.w) / jTotal);
      if (share > 0) {
        drops[entry.tier] = share;
        assigned += share;
      }
    }
    let rem = totalAmount - assigned;
    while (rem > 0) {
      let cursor = Math.random() * totalWeight;
      let picked: KonpeitoTier = 'F';
      for (const entry of baseWeights) {
        cursor -= entry.weight;
        if (cursor <= 0) {
          picked = entry.tier;
          break;
        }
      }
      drops[picked] = (drops[picked] || 0) + 1;
      rem -= 1;
    }
  }

  return drops;
}

const GIFT_BOX_ITEM_POOL: Array<Omit<GiftBoxDroppedItem, 'quantity'>> = [
  ...SHOP_PRODUCTS.filter(
    (p) =>
      p.shopId !== 'shop-pokemon' &&
      !p.spiritTemplate &&
      p.id !== 'prod-item-3' // avoid infinite self-nesting gift box loop
  ).map((p) => ({
    id: p.id,
    name: p.name,
    emoji: p.emoji,
    category: p.category,
    rarity: p.rarity,
    description: p.description,
  })),
  {
    id: 'spirit-exp-cake',
    name: 'Bánh Gato EXP Linh Thú',
    emoji: '🎂',
    category: 'spirit',
    rarity: 'Thường',
    description: 'Tăng +60 EXP cho Linh Thú.',
  },
  {
    id: 'acc-cherry-bow',
    name: 'Nơ Đỏ Cherry',
    emoji: '🎀',
    category: 'accessory',
    rarity: 'Thường',
    description: 'Trang bị cho Linh Thú thêm phần đáng yêu.',
  },
  {
    id: 'acc-star-halo',
    name: 'Vòng Nguyệt Quế Tinh Tú',
    emoji: '💫',
    category: 'accessory',
    rarity: 'Sử Thi',
    description: 'Vòng ánh sao lung linh dành riêng cho Linh Thú.',
  },
  {
    id: 'magic-dream-jar',
    name: 'Hũ Đường Sao Ngân Hà',
    emoji: '🫙',
    category: 'magic',
    rarity: 'Hiếm',
    description: 'Chứa đầy tinh thể đường sao lấp lánh mang lại may mắn.',
  },
  {
    id: 'furn-music-box',
    name: 'Hộp Nhạc Pha Lê Tiệm Bánh',
    emoji: '🎼',
    category: 'furniture',
    rarity: 'Huyền Thoại',
    description: 'Vật phẩm trang trí phòng phát ra giai điệu cổ tích dịu êm.',
  },
];

function pickRandomGiftItem(preferHighRarity: boolean): Omit<GiftBoxDroppedItem, 'quantity'> {
  const weighted = GIFT_BOX_ITEM_POOL.map((it) => {
    let w = 10;
    if (it.rarity === 'Thường') w = preferHighRarity ? 4 : 12;
    else if (it.rarity === 'Hiếm') w = preferHighRarity ? 10 : 11;
    else if (it.rarity === 'Sử Thi') w = preferHighRarity ? 14 : 7;
    else if (it.rarity === 'Huyền Thoại') w = preferHighRarity ? 10 : 3.5;
    return { it, w };
  });
  const total = weighted.reduce((sum, x) => sum + x.w, 0);
  let cursor = Math.random() * total;
  for (const entry of weighted) {
    cursor -= entry.w;
    if (cursor <= 0) return entry.it;
  }
  return GIFT_BOX_ITEM_POOL[0];
}

export function rollGiftBoxOpening(
  boxItem: Pick<InventoryItem, 'id' | 'name' | 'emoji' | 'rarity' | 'description'>,
  openCount: number,
  ownedPokemonIds: number[]
): GiftBoxOpenResult {
  const safeCount = Math.max(1, Math.floor(openCount));
  const profile = getGiftBoxProfile(boxItem);

  const dreamDrops: Partial<Record<KonpeitoTier, number>> = {};
  const candyDrops: Partial<Record<CandyTier, number>> = {};
  const starDrops: Partial<Record<StarTier, number>> = {};
  let dreamTotal = 0;
  let candyTotal = 0;
  let starTotal = 0;
  let expGained = 0;

  const itemMap = new Map<string, GiftBoxDroppedItem>();
  const ownedSet = new Set<number>(ownedPokemonIds);
  const availablePokemonIds: number[] = [];
  for (let pid = 1; pid <= 1025; pid += 1) {
    if (!ownedSet.has(pid)) availablePokemonIds.push(pid);
  }
  const unlockedPokemons: Array<{ id: number; name: string }> = [];
  const preferHigh = profile.tierKey === 'legendary-crown' || profile.tierKey === 'epic-starbox';

  let pendingDream = 0;
  let pendingCandy = 0;
  let pendingStar = 0;

  for (let i = 0; i < safeCount; i += 1) {
    pendingDream += randomInt(profile.dreamRange[0], profile.dreamRange[1]);
    pendingCandy += randomInt(profile.candyRange[0], profile.candyRange[1]);
    pendingStar += randomInt(profile.starRange[0], profile.starRange[1]);
    expGained += randomInt(profile.expRange[0], profile.expRange[1]);

    const itemDropsCount = randomInt(profile.itemCountRange[0], profile.itemCountRange[1]);
    for (let k = 0; k < itemDropsCount; k += 1) {
      const picked = pickRandomGiftItem(preferHigh);
      const existing = itemMap.get(picked.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        itemMap.set(picked.id, { ...picked, quantity: 1 });
      }
    }

    if (availablePokemonIds.length > 0 && Math.random() < profile.pokemonChance) {
      const randIdx = Math.floor(Math.random() * availablePokemonIds.length);
      const chosenId = availablePokemonIds[randIdx];
      // O(1) swap-pop removal
      availablePokemonIds[randIdx] = availablePokemonIds[availablePokemonIds.length - 1];
      availablePokemonIds.pop();
      const found = BASE_POKEMON_1025[chosenId - 1];
      unlockedPokemons.push({
        id: chosenId,
        name: found ? found.name : `Pokemon #${String(chosenId).padStart(4, '0')}`,
      });
    }
  }

  if (pendingDream > 0) {
    const rolledDream = rollDreamDropsForBox(pendingDream, profile.highRankBoost);
    for (const tier of DREAM_QUEST_TIERS) {
      const n = rolledDream[tier] || 0;
      if (n > 0) {
        dreamDrops[tier] = n;
        dreamTotal += n;
      }
    }
  }

  if (pendingCandy > 0) {
    const rolledCandy = rollRandomCandyRewards(pendingCandy);
    for (const [tier, n] of Object.entries(rolledCandy.drops) as Array<[CandyTier, number]>) {
      if (n > 0) {
        candyDrops[tier] = n;
        candyTotal += n;
      }
    }
  }

  if (pendingStar > 0) {
    const rolledStar = rollRandomStarRewards(pendingStar);
    for (const [tier, n] of Object.entries(rolledStar.drops) as Array<[StarTier, number]>) {
      if (n > 0) {
        starDrops[tier] = n;
        starTotal += n;
      }
    }
  }

  return {
    boxId: boxItem.id,
    boxName: boxItem.name,
    boxEmoji: boxItem.emoji,
    boxRarity: boxItem.rarity,
    openedCount: safeCount,
    dreamDrops,
    dreamTotal,
    candyDrops,
    candyTotal,
    starDrops,
    starTotal,
    expGained,
    items: Array.from(itemMap.values()),
    unlockedPokemons,
    openedAt: new Date().toISOString(),
  };
}
