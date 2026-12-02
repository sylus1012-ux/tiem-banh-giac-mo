import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { EntertainmentLocation } from '../../data/entertainmentData';
import {
  FOOD_STREET_CATEGORIES,
  FOOD_STREET_SHOPS,
  type FoodStreetCategory,
  type FoodStreetMenuItem,
  type FoodStreetShop,
} from '../../data/foodStreetData';
import { getFullShopMenu } from '../../data/foodStreetFullMenus';
import type { CandyTier, EntertainmentState, KonpeitoTier, StarTier } from '../../types';
import { bakeryAudio } from '../../utils/helpers';
import { rollFeatureGrindExp } from '../../utils/levelSystem';
import {
  CANDY_TIERS,
  CandyIcon,
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
  DREAM_TIERS,
  getCandyTierBalance,
  getDreamTierBalance,
  getStarTierBalance,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
  KonpeitoIcon,
  STAR_TIERS,
  StarIcon,
} from '../../components/KonpeitoIcon';

interface FoodStreetViewProps {
  location: EntertainmentLocation;
  HeaderBar: React.ReactNode;
}

type FoodPayCurrency = 'dream' | 'candy' | 'star';

interface FoodStreetProgress {
  visitedShopIds: string[];
  exploredSpotIds: string[];
  tastedDishIds: string[];
}

interface ShopMapTile {
  id: string;
  floorCode: string;
  label: string;
  shortRole: string;
  emoji: string;
  detail: string;
}

interface TileCheckInBurst {
  burstKey: number;
  emoji: string;
  dream: number;
  candy: number;
  star: number;
}

const PROGRESS_STORAGE_KEY = 'tbgm_food_street_progress_v1';
const MENU_PAGE_SIZE = 24;

const DEFAULT_PROGRESS: FoodStreetProgress = {
  visitedShopIds: [],
  exploredSpotIds: [],
  tastedDishIds: [],
};

function loadFoodStreetProgress(): FoodStreetProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<FoodStreetProgress>;
    return {
      visitedShopIds: Array.isArray(parsed.visitedShopIds) ? parsed.visitedShopIds : [],
      exploredSpotIds: Array.isArray(parsed.exploredSpotIds) ? parsed.exploredSpotIds : [],
      tastedDishIds: Array.isArray(parsed.tastedDishIds) ? parsed.tastedDishIds : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/**
 * Xây dựng đúng 6 ô không gian chuẩn cho tất cả 21 map Phố Ẩm Thực:
 * Sảnh Chính · Tầng 2 · Tầng 3 · Tầng 4 · Sân Thượng · Vườn Hoa
 */
function buildShopMapTiles(shop: FoodStreetShop): ShopMapTile[] {
  const spot1 = shop.mapSpots[0];
  const spot2 = shop.mapSpots[1];
  const spot3 = shop.mapSpots[2];
  const spot4 = shop.mapSpots[3];
  const signatureDish = shop.menu.find((m) => m.isSignature) || shop.menu[0];

  return [
    {
      id: `${shop.id}-space-sanh-chinh`,
      floorCode: 'Khu 1',
      label: 'Sảnh Chính',
      shortRole: spot1?.label || 'Đón khách & Quầy chính',
      emoji: '🏛️',
      detail: `${spot1 ? `${spot1.label} — ${spot1.detail} ` : ''}${shop.mascotName} (${shop.mascotRole}) đón khách tại ${shop.address} (${shop.openHours}): “${shop.mascotQuote}”`,
    },
    {
      id: `${shop.id}-space-tang-2`,
      floorCode: 'Khu 2',
      label: 'Tầng 2',
      shortRole: spot2?.label || 'Không gian thưởng thức',
      emoji: '🪴',
      detail: spot2
        ? `Không gian Tầng 2 của ${shop.name} bố trí ${spot2.label}: ${spot2.detail}`
        : `Không gian Tầng 2 ấm cúng của ${shop.name} với dãy bàn gỗ pastel nhìn xuống mặt phố nhộn nhịp.`,
    },
    {
      id: `${shop.id}-space-tang-3`,
      floorCode: 'Khu 3',
      label: 'Tầng 3',
      shortRole: spot3?.label || 'Góc trải nghiệm & bếp mở',
      emoji: '✨',
      detail: spot3
        ? `Không gian Tầng 3 tại ${shop.name} nổi bật với ${spot3.label}: ${spot3.detail}`
        : `Tầng 3 của ${shop.name} dành cho nhóm bạn ngồi lâu, thưởng thức trọn vẹn hương vị đặc trưng của tiệm.`,
    },
    {
      id: `${shop.id}-space-tang-4`,
      floorCode: 'Khu 4',
      label: 'Tầng 4',
      shortRole: spot4?.label || 'Phòng riêng & Ngắm phố',
      emoji: '🛋️',
      detail: spot4
        ? `Không gian Tầng 4 yên tĩnh tại ${shop.name} nổi bật với ${spot4.label}: ${spot4.detail}`
        : `Tầng 4 riêng tư với ghế sofa êm ái và cửa kính lớn ngắm toàn cảnh khu ${shop.zoneLabel}.`,
    },
    {
      id: `${shop.id}-space-san-thuong`,
      floorCode: 'Khu 5',
      label: 'Sân Thượng',
      shortRole: 'Ngắm phố đêm & Gió trời',
      emoji: '🌌',
      detail: `Sân Thượng lộng gió trên mái ${shop.name} (${shop.signName}) giăng đèn vàng dịu nhẹ, ngắm toàn cảnh Phố Ẩm Thực Giấc Mơ khi thưởng thức ${signatureDish?.name || 'món đặc trưng'} (${shop.openHours}).`,
    },
    {
      id: `${shop.id}-space-vuon-hoa`,
      floorCode: 'Khu 6',
      label: 'Vườn Hoa',
      shortRole: 'Sân vườn & Góc check-in',
      emoji: '🌸',
      detail: `Vườn Hoa thơm mát ngay khuôn viên ${shop.name} với giàn hoa pastel, lối đi lát đá nhỏ và bàn trà ngoài trời để check-in lưu niệm cùng ${shop.mascotName}.`,
    },
  ];
}

/**
 * Trừ tiền trực tiếp từ tổng số dư của loại tiền ảo đang chọn (Dream / Candy / Star), không hiển thị hay xếp rank
 */
function deductCurrencyPool(
  prev: EntertainmentState,
  currency: FoodPayCurrency,
  cost: number
): EntertainmentState {
  if (currency === 'dream') {
    const nextDreamBalances = DREAM_TIERS.reduce(
      (acc, t) => {
        acc[t] = getDreamTierBalance(t, prev);
        return acc;
      },
      { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
    );
    const orderedTiers: KonpeitoTier[] = [
      'A',
      ...DREAM_TIERS.filter((t) => t !== 'A'),
    ];
    let remaining = cost;
    for (const t of orderedTiers) {
      if (remaining <= 0) break;
      const take = Math.min(nextDreamBalances[t] || 0, remaining);
      nextDreamBalances[t] = (nextDreamBalances[t] || 0) - take;
      remaining -= take;
    }
    return {
      ...prev,
      coins: nextDreamBalances.A,
      konpeitoS: nextDreamBalances.S,
      konpeitoSPlus: nextDreamBalances['S+'],
      dreamBalances: nextDreamBalances,
    };
  }

  if (currency === 'candy') {
    const nextCandyBalances = CANDY_TIERS.reduce(
      (acc, t) => {
        acc[t] = getCandyTierBalance(t, prev);
        return acc;
      },
      { ...DEFAULT_CANDY_BALANCES } as Record<CandyTier, number>
    );
    let remaining = cost;
    for (const t of CANDY_TIERS) {
      if (remaining <= 0) break;
      const take = Math.min(nextCandyBalances[t] || 0, remaining);
      nextCandyBalances[t] = (nextCandyBalances[t] || 0) - take;
      remaining -= take;
    }
    return {
      ...prev,
      secondaryHeartCoins: nextCandyBalances.F,
      candyBalances: nextCandyBalances,
    };
  }

  const nextStarBalances = STAR_TIERS.reduce(
    (acc, t) => {
      acc[t] = getStarTierBalance(t, prev);
      return acc;
    },
    { ...DEFAULT_STAR_BALANCES } as Record<StarTier, number>
  );
  let remaining = cost;
  for (const t of STAR_TIERS) {
    if (remaining <= 0) break;
    const take = Math.min(nextStarBalances[t] || 0, remaining);
    nextStarBalances[t] = (nextStarBalances[t] || 0) - take;
    remaining -= take;
  }
  return {
    ...prev,
    starBalances: nextStarBalances,
  };
}

export const FoodStreetView: React.FC<FoodStreetViewProps> = ({ location, HeaderBar }) => {
  const { entertainment, updateEntertainment, rewardActivity, pushToast } = useBakery();

  const [progress, setProgress] = useState<FoodStreetProgress>(() => loadFoodStreetProgress());
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<'Tất cả' | FoodStreetCategory>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnvisited, setOnlyUnvisited] = useState(false);

  // 3-currency virtual payment state (ONLY Dream / Candy / Star — NO Rank!)
  const [payCurrency, setPayCurrency] = useState<FoodPayCurrency>('dream');

  // Per-shop map & menu states
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [shopDetailTab, setShopDetailTab] = useState<'info' | 'menu'>('info');
  const [tileBursts, setTileBursts] = useState<Record<string, TileCheckInBurst>>({});
  const [menuTagFilter, setMenuTagFilter] = useState<string>('Tất cả');
  const [menuSearch, setMenuSearch] = useState('');
  const [menuPage, setMenuPage] = useState<number>(1);
  const [trayQuantities, setTrayQuantities] = useState<Record<string, number>>({});
  const [recentBanner, setRecentBanner] = useState<string | null>(null);

  const detailTabsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Reset menu page when filter or search changes
  useEffect(() => {
    setMenuPage(1);
  }, [menuTagFilter, menuSearch, selectedShopId]);

  const selectedShop = useMemo(
    () => FOOD_STREET_SHOPS.find((s) => s.id === selectedShopId) || null,
    [selectedShopId]
  );

  const selectedShopMenu = useMemo(
    () => (selectedShop ? getFullShopMenu(selectedShop) : []),
    [selectedShop]
  );

  const selectedShopIndex = useMemo(
    () => (selectedShop ? FOOD_STREET_SHOPS.findIndex((s) => s.id === selectedShop.id) : -1),
    [selectedShop]
  );

  const totalDishCount = useMemo(
    () => FOOD_STREET_SHOPS.reduce((sum, shop) => sum + getFullShopMenu(shop).length, 0),
    []
  );

  const validTileIdSet = useMemo(() => {
    const set = new Set<string>();
    FOOD_STREET_SHOPS.forEach((shop) => {
      buildShopMapTiles(shop).forEach((t) => set.add(t.id));
    });
    return set;
  }, []);

  const totalTileCount = validTileIdSet.size;
  const totalValidExploredCount = useMemo(
    () => progress.exploredSpotIds.filter((id) => validTileIdSet.has(id)).length,
    [progress.exploredSpotIds, validTileIdSet]
  );

  // Real total balances across all 3 web virtual currencies (no rank labels)
  const dreamBalance = getTotalDreamCount(entertainment);
  const candyBalance = getTotalCandyCount(entertainment);
  const starBalance = getTotalStarCount(entertainment);

  const getActiveCurrencySummary = () => {
    if (payCurrency === 'dream') {
      return { balance: dreamBalance, unitLabel: 'Dream' };
    }
    if (payCurrency === 'candy') {
      return { balance: candyBalance, unitLabel: 'Candy' };
    }
    return { balance: starBalance, unitLabel: 'Star' };
  };

  const getDishPrice = (
    item: FoodStreetMenuItem,
    currency: FoodPayCurrency = payCurrency
  ) => {
    if (currency === 'dream') {
      return { cost: item.priceDream, balance: dreamBalance, unitLabel: 'Dream' };
    }
    if (currency === 'candy') {
      return { cost: item.priceCandy, balance: candyBalance, unitLabel: 'Candy' };
    }
    return { cost: item.priceStar, balance: starBalance, unitLabel: 'Star' };
  };

  const renderSelectedCurrencyIcon = (size: 'xs' | 'sm' | 'md' = 'xs') => {
    if (payCurrency === 'dream') return <KonpeitoIcon size={size} tier="A" />;
    if (payCurrency === 'candy') return <CandyIcon size={size} tier="F" />;
    return <StarIcon size={size} tier="F" />;
  };

  const getShopPriceRange = (shop: FoodStreetShop) => {
    const fullMenu = getFullShopMenu(shop);
    const prices = fullMenu.map((m) => getDishPrice(m).cost);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
      count: fullMenu.length,
    };
  };

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FOOD_STREET_SHOPS.filter((shop) => {
      if (activeCategory !== 'Tất cả' && shop.category !== activeCategory) return false;
      if (onlyUnvisited && progress.visitedShopIds.includes(shop.id)) return false;
      if (!q) return true;
      const inShop =
        shop.name.toLowerCase().includes(q) ||
        shop.signName.toLowerCase().includes(q) ||
        shop.tagline.toLowerCase().includes(q) ||
        shop.mascotName.toLowerCase().includes(q) ||
        shop.category.toLowerCase().includes(q);
      if (inShop) return true;
      return getFullShopMenu(shop).some(
        (m) => m.name.toLowerCase().includes(q) || m.ingredients.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, onlyUnvisited, progress.visitedShopIds, searchQuery]);

  const openShopMap = (shop: FoodStreetShop) => {
    const tiles = buildShopMapTiles(shop);
    setSelectedShopId(shop.id);
    setSelectedTileId(tiles[0]?.id || null);
    setShopDetailTab('info');
    setTileBursts({});
    setMenuTagFilter('Tất cả');
    setMenuSearch('');
    setMenuPage(1);
    setTrayQuantities({});
    setRecentBanner(null);

    setProgress((prev) => {
      if (prev.visitedShopIds.includes(shop.id)) return prev;
      return {
        ...prev,
        visitedShopIds: [...prev.visitedShopIds, shop.id],
      };
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStepShop = (delta: number) => {
    if (selectedShopIndex < 0) return;
    const nextIdx =
      (selectedShopIndex + delta + FOOD_STREET_SHOPS.length) % FOOD_STREET_SHOPS.length;
    openShopMap(FOOD_STREET_SHOPS[nextIdx]);
  };

  const triggerTileBurst = (
    tileId: string,
    emoji: string,
    dream: number,
    candy: number,
    star: number
  ) => {
    const burstKey = Date.now() + Math.floor(Math.random() * 1000);
    setTileBursts((prev) => ({
      ...prev,
      [tileId]: { burstKey, emoji, dream, candy, star },
    }));
    window.setTimeout(() => {
      setTileBursts((prev) => {
        if (prev[tileId]?.burstKey !== burstKey) return prev;
        const copy = { ...prev };
        delete copy[tileId];
        return copy;
      });
    }, 1500);
  };

  const handleVisitTile = (shop: FoodStreetShop, tile: ShopMapTile) => {
    setSelectedTileId(tile.id);
    setShopDetailTab('info');
    const alreadyExplored = progress.exploredSpotIds.includes(tile.id);

    if (!alreadyExplored) {
      setProgress((prev) => ({
        ...prev,
        visitedShopIds: prev.visitedShopIds.includes(shop.id)
          ? prev.visitedShopIds
          : [...prev.visitedShopIds, shop.id],
        exploredSpotIds: prev.exploredSpotIds.includes(tile.id)
          ? prev.exploredSpotIds
          : [...prev.exploredSpotIds, tile.id],
      }));
    }
    const res = rewardActivity({
      locationId: location.id,
      coins: 410,
      exp: 375,
      toastText: `Đã ghé không gian "${tile.label}" tại ${shop.name}!`,
    });
    bakeryAudio.playChime();
    triggerTileBurst(tile.id, tile.emoji, res.dreamTotal, res.candyTotal, res.starTotal);
    setRecentBanner(
      `Đã check-in ${tile.emoji} ${tile.label} tại ${shop.name} · +${res.dreamTotal} Dream · +${res.candyTotal} Candy · +${res.starTotal} Star · +${res.expGained} EXP`
    );
  };

  const handleVisitAllTilesInShop = (shop: FoodStreetShop, tiles: ShopMapTile[]) => {
    const unvisited = tiles.filter((t) => !progress.exploredSpotIds.includes(t.id));

    if (unvisited.length > 0) {
      setProgress((prev) => {
        const merged = new Set(prev.exploredSpotIds);
        unvisited.forEach((t) => merged.add(t.id));
        return {
          ...prev,
          visitedShopIds: prev.visitedShopIds.includes(shop.id)
            ? prev.visitedShopIds
            : [...prev.visitedShopIds, shop.id],
          exploredSpotIds: Array.from(merged),
        };
      });
    }

    const res = rewardActivity({
      locationId: location.id,
      coins: Math.min(500, 390 + Math.max(1, unvisited.length) * 18),
      exp: 385,
      toastText:
        unvisited.length > 0
          ? `Đã check-in nhanh ${unvisited.length} ô map tại ${shop.name}!`
          : `Đã tuần tra lại toàn bộ ${tiles.length} ô map tại ${shop.name}!`,
    });
    bakeryAudio.playChime();
    (unvisited.length > 0 ? unvisited : tiles).forEach((t) => {
      triggerTileBurst(t.id, t.emoji, res.dreamTotal, res.candyTotal, res.starTotal);
    });
    if (unvisited[0]) {
      setSelectedTileId(unvisited[0].id);
    }
    setRecentBanner(
      `Check-in nhanh tại ${shop.name} · +${res.dreamTotal} Dream · +${res.candyTotal} Candy · +${res.starTotal} Star · +${res.expGained} EXP`
    );
  };

  const handleBuySingleDish = (shop: FoodStreetShop, item: FoodStreetMenuItem) => {
    const payInfo = getDishPrice(item);
    if (payInfo.balance < payInfo.cost) {
      pushToast(
        `Chưa đủ ${payInfo.unitLabel} (cần ${payInfo.cost.toLocaleString('vi-VN')}, hiện có ${payInfo.balance.toLocaleString('vi-VN')}). Anh có thể chuyển sang loại tiền khác ở thanh phía trên nhé!`,
        'error'
      );
      return;
    }

    const firstTime = !progress.tastedDishIds.includes(item.id);
    const invId = `foodstreet-${item.id}`;
    const gainedExp = rollFeatureGrindExp();

    updateEntertainment((prev) => {
      const deducted = deductCurrencyPool(prev, payCurrency, payInfo.cost);
      const existingIdx = deducted.inventory.findIndex((i) => i.id === invId);
      const nextInventory =
        existingIdx >= 0
          ? deducted.inventory.map((i, idx) =>
              idx === existingIdx ? { ...i, quantity: i.quantity + 1 } : i
            )
          : [
              ...deducted.inventory,
              {
                id: invId,
                name: `${item.name} (${shop.signName})`,
                emoji: item.emoji,
                category: 'item' as const,
                rarity: item.isSignature ? ('Hiếm' as const) : ('Thường' as const),
                quantity: 1,
                description: item.description,
              },
            ];

      return {
        ...deducted,
        exp: (deducted.exp || 0) + gainedExp,
        inventory: nextInventory,
      };
    });

    if (firstTime) {
      setProgress((prev) => ({
        ...prev,
        visitedShopIds: prev.visitedShopIds.includes(shop.id)
          ? prev.visitedShopIds
          : [...prev.visitedShopIds, shop.id],
        tastedDishIds: [...prev.tastedDishIds, item.id],
      }));
    }

    bakeryAudio.playChime();
    const summaryText = `Đã mua & thưởng thức ${item.emoji} ${item.name} bằng ${payInfo.cost.toLocaleString('vi-VN')} ${payInfo.unitLabel} · +${gainedExp} EXP`;
    setRecentBanner(summaryText);
    pushToast(summaryText, 'sparkle');
  };

  const adjustTrayQty = (dishId: string, delta: number) => {
    setTrayQuantities((prev) => {
      const next = (prev[dishId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[dishId];
        return copy;
      }
      return { ...prev, [dishId]: Math.min(20, next) };
    });
  };

  const handleCheckoutTray = (shop: FoodStreetShop, fullMenu: FoodStreetMenuItem[]) => {
    const orderedEntries = fullMenu
      .map((item) => ({ item, qty: trayQuantities[item.id] || 0 }))
      .filter((e) => e.qty > 0);
    if (orderedEntries.length === 0) return;

    const totalCost = orderedEntries.reduce(
      (sum, e) => sum + getDishPrice(e.item).cost * e.qty,
      0
    );
    const totalCount = orderedEntries.reduce((sum, e) => sum + e.qty, 0);
    const curr = getActiveCurrencySummary();

    if (curr.balance < totalCost) {
      pushToast(
        `Chưa đủ ${curr.unitLabel} cho cả khay (cần ${totalCost.toLocaleString('vi-VN')}, hiện có ${curr.balance.toLocaleString('vi-VN')}).`,
        'error'
      );
      return;
    }

    const gainedExp = rollFeatureGrindExp();

    updateEntertainment((prev) => {
      const deducted = deductCurrencyPool(prev, payCurrency, totalCost);
      let nextInventory = [...deducted.inventory];
      orderedEntries.forEach(({ item, qty }) => {
        const invId = `foodstreet-${item.id}`;
        const existingIdx = nextInventory.findIndex((i) => i.id === invId);
        if (existingIdx >= 0) {
          nextInventory = nextInventory.map((i, idx) =>
            idx === existingIdx ? { ...i, quantity: i.quantity + qty } : i
          );
        } else {
          nextInventory.push({
            id: invId,
            name: `${item.name} (${shop.signName})`,
            emoji: item.emoji,
            category: 'item',
            rarity: item.isSignature ? 'Hiếm' : 'Thường',
            quantity: qty,
            description: item.description,
          });
        }
      });

      return {
        ...deducted,
        exp: (deducted.exp || 0) + gainedExp,
        inventory: nextInventory,
      };
    });

    setProgress((prev) => {
      const mergedDishes = new Set(prev.tastedDishIds);
      orderedEntries.forEach(({ item }) => mergedDishes.add(item.id));
      return {
        ...prev,
        visitedShopIds: prev.visitedShopIds.includes(shop.id)
          ? prev.visitedShopIds
          : [...prev.visitedShopIds, shop.id],
        tastedDishIds: Array.from(mergedDishes),
      };
    });

    bakeryAudio.playChime();
    setTrayQuantities({});
    const msg = `Đã thanh toán khay ${totalCount} món tại ${shop.name} bằng ${totalCost.toLocaleString('vi-VN')} ${curr.unitLabel} · +${gainedExp} EXP!`;
    setRecentBanner(msg);
    pushToast(msg, 'sparkle');
  };

  // ============================================================================
  // CLEAN 3-CURRENCY SWITCHER BAR (ONLY Dream / Candy / Star — ZERO RANK UI!)
  // ============================================================================
  const CurrencyBar = (
    <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs sm:text-sm font-bold flex items-center gap-2 text-[var(--tbgm-text)]">
          <ArrowLeftRight className="w-4 h-4 text-rose-500" />
          <span>Chọn loại tiền thanh toán (Dream · Candy · Star)</span>
        </div>
        <div className="text-xs font-semibold text-[var(--tbgm-muted)] tabular-nums">
          Đang dùng:{' '}
          <strong className="text-[var(--tbgm-text)]">
            {getActiveCurrencySummary().unitLabel} (
            {getActiveCurrencySummary().balance.toLocaleString('vi-VN')})
          </strong>
        </div>
      </div>

      {/* 3 Clean Virtual Currency Tabs with Live Total Balances */}
      <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-rose-100/70 dark:bg-rose-950/45 border border-[var(--tbgm-border)]">
        <button
          type="button"
          onClick={() => setPayCurrency('dream')}
          className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer tabular-nums ${
            payCurrency === 'dream'
              ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <KonpeitoIcon size="sm" tier="A" />
            <span>Dream</span>
          </span>
          <span className="text-[11px] font-mono-num opacity-80">
            {dreamBalance.toLocaleString('vi-VN')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setPayCurrency('candy')}
          className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer tabular-nums ${
            payCurrency === 'candy'
              ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <CandyIcon size="sm" tier="F" />
            <span>Candy</span>
          </span>
          <span className="text-[11px] font-mono-num opacity-80">
            {candyBalance.toLocaleString('vi-VN')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setPayCurrency('star')}
          className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer tabular-nums ${
            payCurrency === 'star'
              ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <StarIcon size="sm" tier="F" />
            <span>Star</span>
          </span>
          <span className="text-[11px] font-mono-num opacity-80">
            {starBalance.toLocaleString('vi-VN')}
          </span>
        </button>
      </div>
    </section>
  );

  // ============================================================================
  // VIEW 2: INDIVIDUAL SHOP — IMAGE + 6 SPACES + HORIZONTAL TABS (INFO | MENU)
  // ============================================================================
  if (selectedShop) {
    const shopTiles = buildShopMapTiles(selectedShop);
    const activeTile = shopTiles.find((t) => t.id === selectedTileId) || shopTiles[0];
    const activeTileIndex = Math.max(
      0,
      shopTiles.findIndex((t) => t.id === activeTile.id)
    );
    const exploredInShop = shopTiles.filter((t) => progress.exploredSpotIds.includes(t.id)).length;
    const unvisitedInShop = shopTiles.length - exploredInShop;
    const shopTastedDishes = selectedShopMenu.filter((m) =>
      progress.tastedDishIds.includes(m.id)
    ).length;

    const shopRange = getShopPriceRange(selectedShop);
    const activeCurrencySummary = getActiveCurrencySummary();

    const uniqueMenuTags = Array.from(new Set(selectedShopMenu.map((m) => m.tag)));
    const menuFilters = ['Tất cả', 'Món đặc trưng', ...uniqueMenuTags];

    const visibleMenu = selectedShopMenu.filter((item) => {
      if (menuTagFilter === 'Món đặc trưng' && !item.isSignature) return false;
      if (
        menuTagFilter !== 'Tất cả' &&
        menuTagFilter !== 'Món đặc trưng' &&
        item.tag !== menuTagFilter
      ) {
        return false;
      }
      const q = menuSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.ingredients.toLowerCase().includes(q)
      );
    });

    const totalPages = Math.max(1, Math.ceil(visibleMenu.length / MENU_PAGE_SIZE));
    const safePage = Math.min(menuPage, totalPages);
    const pagedMenu = visibleMenu.slice(
      (safePage - 1) * MENU_PAGE_SIZE,
      safePage * MENU_PAGE_SIZE
    );

    const trayEntries = selectedShopMenu
      .map((item) => ({ item, qty: trayQuantities[item.id] || 0 }))
      .filter((e) => e.qty > 0);
    const trayTotalDream = trayEntries.reduce((s, e) => s + e.item.priceDream * e.qty, 0);
    const trayTotalCandy = trayEntries.reduce((s, e) => s + e.item.priceCandy * e.qty, 0);
    const trayTotalStar = trayEntries.reduce((s, e) => s + e.item.priceStar * e.qty, 0);
    const trayTotalSelected =
      payCurrency === 'dream'
        ? trayTotalDream
        : payCurrency === 'candy'
          ? trayTotalCandy
          : trayTotalStar;
    const trayTotalCount = trayEntries.reduce((s, e) => s + e.qty, 0);

    return (
      <div className="space-y-5 pb-10">
        {HeaderBar}

        {/* Top Navigation & Quick 21-Shop Switcher */}
        <div className="bakery-card rounded-3xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedShopId(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:bg-[var(--tbgm-accent-soft)] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại Bản Đồ 21 Tiệm</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[var(--tbgm-muted)] tabular-nums">
                Map #{String(selectedShopIndex + 1).padStart(2, '0')} / {FOOD_STREET_SHOPS.length}
              </span>
              <button
                type="button"
                onClick={() => handleStepShop(-1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:border-rose-400 text-xs font-bold transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Tiệm trước</span>
              </button>
              <button
                type="button"
                onClick={() => handleStepShop(1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:border-rose-400 text-xs font-bold transition-colors cursor-pointer"
              >
                <span>Tiệm tiếp</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {FOOD_STREET_SHOPS.map((shop, idx) => {
              const isCurrent = shop.id === selectedShop.id;
              return (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => openShopMap(shop)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                    isCurrent
                      ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                      : 'bg-[var(--tbgm-surface)] text-[var(--tbgm-text)] border-[var(--tbgm-border)] hover:border-rose-300'
                  }`}
                >
                  <span>{shop.emoji}</span>
                  <span className="tabular-nums opacity-75">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="max-w-[115px] truncate">{shop.signName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Currency Payment Bar (Zero Rank) */}
        {CurrencyBar}

        {recentBanner && (
          <div className="bakery-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3 bg-emerald-50/90 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-100">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{recentBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setRecentBanner(null)}
              className="p-1 rounded-full hover:bg-emerald-200/50 dark:hover:bg-emerald-800/50 text-emerald-700 dark:text-emerald-300 cursor-pointer"
              aria-label="Đóng thông báo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 1. CLEAN TRANSPARENT SHOP ARTWORK STAGE */}
        <section className="bakery-card rounded-3xl overflow-hidden">
          <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[var(--tbgm-border)] flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[var(--tbgm-muted)]">
                {selectedShop.address} · {selectedShop.zoneLabel} · {selectedShop.category}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--tbgm-text)] flex items-center gap-2">
                <span>{selectedShop.emoji}</span>
                <span>{selectedShop.name}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">
                Biển hiệu:{' '}
                <strong className="text-[var(--tbgm-text)]">{selectedShop.signName}</strong> · Giờ
                mở cửa:{' '}
                <strong className="text-[var(--tbgm-text)] tabular-nums">
                  {selectedShop.openHours}
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[var(--tbgm-muted)] tabular-nums">
              <span>
                Không gian:{' '}
                <strong className="text-[var(--tbgm-text)]">
                  {exploredInShop}/{shopTiles.length}
                </strong>
              </span>
              <span>·</span>
              <span>
                Đã thử:{' '}
                <strong className="text-[var(--tbgm-text)]">
                  {shopTastedDishes}/{selectedShopMenu.length} món
                </strong>
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[var(--tbgm-text)]">
                {renderSelectedCurrencyIcon('xs')}
                <strong>
                  {shopRange.min.toLocaleString('vi-VN')} – {shopRange.max.toLocaleString('vi-VN')}{' '}
                  {activeCurrencySummary.unitLabel}
                </strong>
              </span>
            </div>
          </div>

          {/* Unobstructed Transparent Isometric Shop Showcase */}
          <div className="p-4 sm:p-6">
            <div
              className="relative rounded-3xl overflow-hidden border border-black/10 min-h-[280px] sm:min-h-[340px] flex flex-col items-center justify-center p-6 sm:p-8"
              style={{ background: selectedShop.mapGradient }}
            >
              <div className="absolute top-3.5 left-4 flex items-center gap-1.5 text-[11px] font-bold text-[#3b293d]">
                <Compass className="w-3.5 h-3.5 text-rose-500" />
                <span>
                  Map #{String(selectedShopIndex + 1).padStart(2, '0')} · {selectedShop.signName}
                </span>
              </div>
              <div className="absolute top-3.5 right-4 hidden sm:flex items-center gap-1.5 text-[11px] font-bold text-[#3b293d]">
                <Clock className="w-3.5 h-3.5 text-rose-500" />
                <span className="tabular-nums">{selectedShop.openHours}</span>
              </div>

              <img
                src={selectedShop.imageUrl}
                alt={selectedShop.name}
                className="relative z-10 w-full max-w-[330px] sm:max-w-[370px] max-h-[250px] sm:max-h-[295px] object-contain drop-shadow-[0_16px_24px_rgba(45,30,47,0.2)] transition-transform duration-300 hover:scale-[1.03]"
              />
            </div>
          </div>
        </section>

        {/* 2. THANH TAB LƯỚT NGANG: THÔNG TIN & MÔ TẢ MAP  |  THỰC ĐƠN (MENU RIÊNG) */}
        <div
          ref={detailTabsRef}
          className="bakery-card rounded-2xl p-2 flex items-center gap-2 overflow-x-auto flex-nowrap"
          role="tablist"
          aria-label="Chuyển đổi giữa Thông tin mô tả bản đồ và Thực đơn món ăn"
        >
          <button
            type="button"
            role="tab"
            aria-selected={shopDetailTab === 'info'}
            onClick={() => setShopDetailTab('info')}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              shopDetailTab === 'info'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'bg-[var(--tbgm-surface)] text-[var(--tbgm-text)] border border-[var(--tbgm-border)] hover:border-rose-300'
            }`}
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>Thông Tin &amp; Mô Tả Map (6 Không Gian)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={shopDetailTab === 'menu'}
            onClick={() => setShopDetailTab('menu')}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer tabular-nums ${
              shopDetailTab === 'menu'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'bg-[var(--tbgm-surface)] text-[var(--tbgm-text)] border border-[var(--tbgm-border)] hover:border-rose-300'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4 shrink-0" />
            <span>Thực Đơn ({selectedShopMenu.length} Món)</span>
            {trayTotalCount > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  shopDetailTab === 'menu'
                    ? 'bg-white/25 text-white'
                    : 'bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-300'
                }`}
              >
                Khay {trayTotalCount}
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: THÔNG TIN GIỚI THIỆU TIỆM (TRÊN CÙNG) + 6 KHÔNG GIAN TIỆM (BÊN DƯỚI) */}
        {shopDetailTab === 'info' && (
          <div className="space-y-4">
            {/* 1. KHUNG THÔNG TIN GIỚI THIỆU TIỆM (XẾP LÊN PHÍA TRÊN KHÔNG GIAN TIỆM) */}
            <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5 text-rose-500" />
                  <h3 className="font-display font-bold text-lg sm:text-xl text-[var(--tbgm-text)]">
                    Thông Tin Giới Thiệu · {selectedShop.name}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  Đón khách:{' '}
                  <strong className="text-[var(--tbgm-text)]">{selectedShop.mascotName}</strong> (
                  {selectedShop.mascotRole})
                </span>
              </div>

              <p className="text-sm text-[var(--tbgm-text)] leading-relaxed">
                {selectedShop.intro}
              </p>

              <p className="text-xs sm:text-sm italic text-[var(--tbgm-muted)]">
                {selectedShop.mascotName} nhắn nhủ: “{selectedShop.mascotQuote}”
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                {selectedShop.highlights.map((hl, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--tbgm-text)] flex items-start gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{hl}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 2. LIST 6 Ô KHÔNG GIAN CỦA TIỆM (SẢNH CHÍNH · TẦNG 2 · TẦNG 3 · TẦNG 4 · SÂN THƯỢNG · VƯỜN HOA) */}
            <section className="space-y-3">
              <div className="bakery-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="text-xs font-bold flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[var(--tbgm-text)]">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    <span>
                      {selectedShop.emoji} Không Gian Bản Đồ · 6 Khu Vực (Sảnh Chính → Vườn Hoa)
                    </span>
                  </span>
                  <span className="text-[var(--tbgm-muted)] tabular-nums">
                    Chưa ghé: <strong className="text-[var(--tbgm-text)]">{unvisitedInShop}</strong>{' '}
                    · Đã check-in:{' '}
                    <strong className="text-[var(--tbgm-text)]">{exploredInShop}/6</strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleVisitAllTilesInShop(selectedShop, shopTiles)}
                  disabled={unvisitedInShop === 0}
                  className="px-3.5 h-8 rounded-full text-xs font-bold bakery-btn-primary disabled:opacity-45 cursor-pointer"
                >
                  ✨ Check-in đủ 6 không gian {unvisitedInShop > 0 ? `(${unvisitedInShop})` : '(Đủ)'}
                </button>
              </div>

              {/* 6 Ô Khung Nhỏ Từng Không Gian */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {shopTiles.map((tile, index) => {
                  const isVisited = progress.exploredSpotIds.includes(tile.id);
                  const isSelected = activeTile?.id === tile.id;
                  const burst = tileBursts[tile.id];

                  return (
                    <div
                      key={tile.id}
                      onClick={() => handleVisitTile(selectedShop, tile)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleVisitTile(selectedShop, tile);
                        }
                      }}
                      className={`bakery-card rounded-3xl p-3.5 text-center space-y-2 border-2 transition-all relative overflow-visible cursor-pointer ${
                        burst
                          ? 'border-pink-400 ring-2 ring-pink-300/60'
                          : isSelected
                            ? 'border-rose-400 dark:border-rose-500 shadow-sm'
                            : isVisited
                              ? 'border-emerald-400/80 dark:border-emerald-500/80'
                              : 'border-[var(--tbgm-border)] hover:border-rose-300'
                      }`}
                    >
                      {burst && (
                        <>
                          <div
                            key={`ring-${burst.burstKey}`}
                            className="animate-tbgm-harvest-ring pointer-events-none absolute inset-0 rounded-3xl border-2 border-pink-400/80 bg-pink-300/15"
                          />
                          <div
                            key={`float-${burst.burstKey}`}
                            className="animate-tbgm-harvest-float pointer-events-none absolute -top-2 inset-x-0 z-20 flex flex-col items-center gap-0.5"
                          >
                            <span className="text-2xl drop-shadow-sm">{burst.emoji}✨</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md whitespace-nowrap tabular-nums">
                              +{burst.dream} · +{burst.candy} · +{burst.star}
                            </span>
                          </div>
                        </>
                      )}

                      <div className="flex items-center justify-between text-[11px] font-bold text-[var(--tbgm-muted)] tabular-nums">
                        <span>Ô #{index + 1}</span>
                        <span className={isVisited ? 'text-emerald-600 dark:text-emerald-400' : ''}>
                          {isVisited ? '✨ Đã ghé' : 'Mới'}
                        </span>
                      </div>

                      <div className="text-3xl sm:text-4xl py-0.5 leading-none">{tile.emoji}</div>

                      <div className="space-y-0.5 min-h-[2.6rem] flex flex-col items-center justify-center">
                        <div className="text-xs font-extrabold leading-tight text-[var(--tbgm-text)]">
                          {tile.label}
                        </div>
                        <div className="text-[10px] font-medium leading-tight text-[var(--tbgm-muted)] line-clamp-1">
                          {tile.shortRole}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleVisitTile(selectedShop, tile);
                        }}
                        className={`w-full h-8 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                          !isVisited
                            ? 'bakery-btn-primary'
                            : isSelected
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'border border-[var(--tbgm-border)] hover:border-rose-400 text-[var(--tbgm-text)]'
                        }`}
                      >
                        {!isVisited ? 'Ghé khu này ✨' : isSelected ? 'Đang xem ✓' : 'Xem lại'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Chi tiết không gian đang chọn */}
            {activeTile && (
              <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-3 border-2 border-rose-200/80 dark:border-rose-800/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl leading-none">{activeTile.emoji}</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                          {activeTile.label}
                        </h3>
                        <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                          · {activeTile.shortRole}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                        {activeTile.floorCode} / 6 không gian của {selectedShop.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx =
                          (activeTileIndex - 1 + shopTiles.length) % shopTiles.length;
                        setSelectedTileId(shopTiles[prevIdx].id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:border-rose-400 text-xs font-bold cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Khu trước</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (activeTileIndex + 1) % shopTiles.length;
                        setSelectedTileId(shopTiles[nextIdx].id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:border-rose-400 text-xs font-bold cursor-pointer"
                    >
                      <span>Khu tiếp</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[var(--tbgm-text)] leading-relaxed">
                  {activeTile.detail}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--tbgm-border)] text-xs font-semibold text-[var(--tbgm-muted)]">
                  {progress.exploredSpotIds.includes(activeTile.id) ? (
                    <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Đã check-in không gian này vào nhật ký phố
                    </span>
                  ) : (
                    <span>Bấm “Ghé khu này ✨” ở ô phía trên để nhận Dream · Candy · Star</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setShopDetailTab('menu')}
                    className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 hover:underline font-bold cursor-pointer"
                  >
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    <span>Mở tab Thực Đơn ({selectedShopMenu.length} món) →</span>
                  </button>
                </div>
              </section>
            )}

            {/* Tổng quan đầy đủ 6 không gian của tiệm */}
            <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-rose-500" />
                  <h3 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                    Sơ Đồ 6 Không Gian · {selectedShop.name}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  Sảnh Chính · Tầng 2 · Tầng 3 · Tầng 4 · Sân Thượng · Vườn Hoa
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {shopTiles.map((tile) => {
                  const isCurrent = activeTile?.id === tile.id;
                  const isVisited = progress.exploredSpotIds.includes(tile.id);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleVisitTile(selectedShop, tile)}
                      className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer space-y-1.5 ${
                        isCurrent
                          ? 'border-rose-400 bg-rose-50/60 dark:bg-rose-950/35'
                          : 'border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:border-rose-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg leading-none shrink-0">{tile.emoji}</span>
                          <span className="font-display font-bold text-sm text-[var(--tbgm-text)] truncate">
                            {tile.label}
                          </span>
                          <span className="text-[11px] font-semibold text-[var(--tbgm-muted)] truncate">
                            · {tile.shortRole}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-bold shrink-0 ${
                            isVisited
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-[var(--tbgm-muted)]'
                          }`}
                        >
                          {isVisited ? '✓ Đã ghé' : tile.floorCode}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed line-clamp-2">
                        {tile.detail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: THỰC ĐƠN RIÊNG (120+ MÓN / TIỆM — ONLY DREAM · CANDY · STAR) */}
        {shopDetailTab === 'menu' && (
          <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[var(--tbgm-border)] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="w-5 h-5 text-rose-500" />
                  <h3 className="font-display font-bold text-xl text-[var(--tbgm-text)]">
                    Thực Đơn {selectedShopMenu.length} Món &amp; Giá Bán (Dream · Candy · Star)
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] tabular-nums">
                  Hiển thị {visibleMenu.length}/{selectedShopMenu.length} món · Thanh toán bằng{' '}
                  <strong className="text-[var(--tbgm-text)]">
                    {activeCurrencySummary.unitLabel}
                  </strong>{' '}
                  (Số dư: {activeCurrencySummary.balance.toLocaleString('vi-VN')})
                </p>
              </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Tìm trong 120+ món hoặc nguyên liệu..."
                className="w-full pl-9 pr-4 py-2 rounded-full border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] text-sm text-[var(--tbgm-text)] focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
            </div>
          </div>

          {/* Menu Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {menuFilters.map((tag) => {
              const active = menuTagFilter === tag;
              const tagCount =
                tag === 'Tất cả'
                  ? selectedShopMenu.length
                  : tag === 'Món đặc trưng'
                    ? selectedShopMenu.filter((m) => m.isSignature).length
                    : selectedShopMenu.filter((m) => m.tag === tag).length;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setMenuTagFilter(tag)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border tabular-nums ${
                    active
                      ? 'bg-rose-500 text-white border-rose-500'
                      : 'bg-[var(--tbgm-surface)] text-[var(--tbgm-text)] border-[var(--tbgm-border)] hover:border-rose-300'
                  }`}
                >
                  {tag} ({tagCount})
                </button>
              );
            })}
          </div>

          {pagedMenu.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-8 text-center text-sm text-[var(--tbgm-muted)]">
              Không tìm thấy món nào khớp từ khóa “{menuSearch}”.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pagedMenu.map((item) => {
                  const isTasted = progress.tastedDishIds.includes(item.id);
                  const qtyInTray = trayQuantities[item.id] || 0;
                  const selectedPrice = getDishPrice(item);
                  const canAfford = selectedPrice.balance >= selectedPrice.cost;

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-colors hover:border-rose-300"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="text-2xl leading-none mt-0.5 shrink-0">
                              {item.emoji}
                            </span>
                            <div className="min-w-0">
                              <h4 className="font-display font-bold text-base text-[var(--tbgm-text)] leading-snug">
                                {item.name}
                              </h4>
                              <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                                {item.tag} · {item.serving}
                                {item.isSignature && (
                                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                                    {' '}
                                    · ★ Đặc trưng
                                  </span>
                                )}
                                {isTasted && (
                                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                    {' '}
                                    · ✓ Đã thử
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          {/* Active Selected Virtual Currency Price */}
                          <div className="text-right shrink-0 tabular-nums">
                            <div className="inline-flex items-center justify-end gap-1 font-display font-extrabold text-base text-rose-600 dark:text-rose-400">
                              <span>{selectedPrice.cost.toLocaleString('vi-VN')}</span>
                              {renderSelectedCurrencyIcon('xs')}
                            </div>
                            <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                              {selectedPrice.unitLabel}
                            </div>
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-[var(--tbgm-text)] leading-relaxed">
                          {item.description}
                        </p>

                        <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed pt-2 border-t border-[var(--tbgm-border)]/70">
                          <span className="font-semibold text-[var(--tbgm-text)]">Thành phần:</span>{' '}
                          {item.ingredients}
                        </p>

                        {/* Đủ cả 3 loại tiền ảo (không rank) */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold tabular-nums pt-1 text-[var(--tbgm-muted)]">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              payCurrency === 'dream' ? 'text-[var(--tbgm-text)] font-bold' : ''
                            }`}
                          >
                            <KonpeitoIcon size="xs" tier="A" />
                            <span>{item.priceDream.toLocaleString('vi-VN')} Dream</span>
                          </span>
                          <span>·</span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              payCurrency === 'candy' ? 'text-[var(--tbgm-text)] font-bold' : ''
                            }`}
                          >
                            <CandyIcon size="xs" tier="F" />
                            <span>{item.priceCandy.toLocaleString('vi-VN')} Candy</span>
                          </span>
                          <span>·</span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              payCurrency === 'star' ? 'text-[var(--tbgm-text)] font-bold' : ''
                            }`}
                          >
                            <StarIcon size="xs" tier="F" />
                            <span>{item.priceStar.toLocaleString('vi-VN')} Star</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--tbgm-border)]">
                        {qtyInTray > 0 ? (
                          <div className="inline-flex items-center gap-2 rounded-full border border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/40 px-2 py-1">
                            <button
                              type="button"
                              onClick={() => adjustTrayQty(item.id, -1)}
                              className="w-6 h-6 rounded-full bg-white dark:bg-neutral-900 flex items-center justify-center text-rose-600 hover:bg-rose-100 cursor-pointer"
                              aria-label="Giảm số lượng"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold tabular-nums min-w-[20px] text-center">
                              {qtyInTray}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustTrayQty(item.id, 1)}
                              className="w-6 h-6 rounded-full bg-white dark:bg-neutral-900 flex items-center justify-center text-rose-600 hover:bg-rose-100 cursor-pointer"
                              aria-label="Tăng số lượng"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => adjustTrayQty(item.id, 1)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-semibold text-[var(--tbgm-text)] transition-colors cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Thêm vào khay</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleBuySingleDish(selectedShop, item)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                            canAfford
                              ? 'bg-rose-500 hover:bg-rose-600 text-white'
                              : 'bg-neutral-200 dark:bg-neutral-800 text-[var(--tbgm-muted)] hover:bg-neutral-300'
                          }`}
                        >
                          <span>
                            Mua {selectedPrice.cost.toLocaleString('vi-VN')}{' '}
                            {selectedPrice.unitLabel}
                          </span>
                          {renderSelectedCurrencyIcon('xs')}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Clean Pagination Controls for 120+ Dishes */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--tbgm-border)]">
                  <span className="text-xs font-semibold text-[var(--tbgm-muted)] tabular-nums">
                    Trang {safePage} / {totalPages} ({visibleMenu.length} món)
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => {
                        setMenuPage((p) => Math.max(1, p - 1));
                        detailTabsRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:border-rose-400 disabled:opacity-40 cursor-pointer"
                    >
                      ← Trang trước
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => {
                          setMenuPage(pageNum);
                          detailTabsRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                        }}
                        className={`w-8 h-8 rounded-full text-xs font-bold tabular-nums transition-colors cursor-pointer border ${
                          pageNum === safePage
                            ? 'bg-rose-500 text-white border-rose-500'
                            : 'border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:border-rose-400'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => {
                        setMenuPage((p) => Math.min(totalPages, p + 1));
                        detailTabsRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] hover:border-rose-400 disabled:opacity-40 cursor-pointer"
                    >
                      Trang sau →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Live Tasting Tray — ONLY Dream / Candy / Star */}
          {trayEntries.length > 0 && (
            <div className="rounded-2xl border-2 border-rose-300 dark:border-rose-700 bg-rose-50/75 dark:bg-rose-950/35 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-rose-500" />
                  <h4 className="font-display font-bold text-base text-[var(--tbgm-text)]">
                    Khay Gọi Món Tại {selectedShop.signName} ({trayTotalCount} phần)
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setTrayQuantities({})}
                  className="text-xs font-semibold text-[var(--tbgm-muted)] hover:text-rose-600 cursor-pointer"
                >
                  Xóa khay
                </button>
              </div>

              <div className="divide-y divide-[var(--tbgm-border)]/70">
                {trayEntries.map(({ item, qty }) => {
                  const unitPrice = getDishPrice(item);
                  return (
                    <div
                      key={item.id}
                      className="py-2 flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span>{item.emoji}</span>
                        <span className="font-semibold truncate">{item.name}</span>
                        <span className="text-[var(--tbgm-muted)] tabular-nums">×{qty}</span>
                      </div>
                      <div className="font-bold tabular-nums shrink-0 inline-flex items-center gap-1">
                        <span>{(unitPrice.cost * qty).toLocaleString('vi-VN')}</span>
                        {renderSelectedCurrencyIcon('xs')}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-rose-200 dark:border-rose-800 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 tabular-nums">
                  <div className="text-xs text-[var(--tbgm-muted)]">
                    Tổng thanh toán ({activeCurrencySummary.unitLabel})
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 text-base font-extrabold text-rose-600 dark:text-rose-400">
                      <span>
                        {trayTotalSelected.toLocaleString('vi-VN')}{' '}
                        {activeCurrencySummary.unitLabel}
                      </span>
                      {renderSelectedCurrencyIcon('sm')}
                    </span>
                    <span className="text-[var(--tbgm-muted)] font-semibold">
                      (hoặc {trayTotalDream.toLocaleString('vi-VN')} Dream ·{' '}
                      {trayTotalCandy.toLocaleString('vi-VN')} Candy ·{' '}
                      {trayTotalStar.toLocaleString('vi-VN')} Star)
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCheckoutTray(selectedShop, selectedShopMenu)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    Thanh toán {trayTotalSelected.toLocaleString('vi-VN')}{' '}
                    {activeCurrencySummary.unitLabel}
                  </span>
                </button>
              </div>
            </div>
          )}
        </section>
        )}
      </div>
    );
  }

  // ============================================================================
  // VIEW 1: PHỐ ẨM THỰC — 21 SMALL FRAMED SHOP MAP TILES (FARM-PLOT GRID STYLE)
  // ============================================================================
  return (
    <div className="space-y-5 pb-10">
      {HeaderBar}

      {/* Editorial Street Summary */}
      <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Khu Phố Độc Lập · 21 Ô Map Tiệm Ẩm Thực · 120+ Món Mỗi Tiệm
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--tbgm-text)]">
              🍜 Phố Ẩm Thực Giấc Mơ
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] leading-relaxed">
              Mỗi tiệm có 6 không gian riêng (Sảnh Chính, Tầng 2, Tầng 3, Tầng 4, Sân Thượng, Vườn
              Hoa) kèm tab Thực Đơn lướt ngang riêng biệt với hơn 120 món thanh toán bằng 3 loại
              tiền ảo Dream, Candy, Star.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-[var(--tbgm-border)] tabular-nums">
            <div>
              <div className="text-[11px] text-[var(--tbgm-muted)]">Tiệm đã ghé</div>
              <div className="font-display font-extrabold text-lg text-[var(--tbgm-text)]">
                {progress.visitedShopIds.length}
                <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  /{FOOD_STREET_SHOPS.length}
                </span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--tbgm-muted)]">Không gian đã mở</div>
              <div className="font-display font-extrabold text-lg text-[var(--tbgm-text)]">
                {totalValidExploredCount}
                <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  /{totalTileCount}
                </span>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--tbgm-muted)]">Món đã thử</div>
              <div className="font-display font-extrabold text-lg text-[var(--tbgm-text)]">
                {progress.tastedDishIds.length}
                <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  /{totalDishCount.toLocaleString('vi-VN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Currency Virtual Payment Bar (Zero Rank) */}
      {CurrencyBar}

      {/* Zone Category Filter Tabs + Search */}
      <section className="bakery-card rounded-3xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FOOD_STREET_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              const count =
                category === 'Tất cả'
                  ? FOOD_STREET_SHOPS.length
                  : FOOD_STREET_SHOPS.filter((s) => s.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border tabular-nums ${
                    active
                      ? 'bg-rose-500 text-white border-rose-500 shadow-xs'
                      : 'bg-[var(--tbgm-surface)] text-[var(--tbgm-text)] border-[var(--tbgm-border)] hover:border-rose-300'
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setOnlyUnvisited((v) => !v)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border ${
                onlyUnvisited
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-[var(--tbgm-surface)] text-[var(--tbgm-muted)] border-[var(--tbgm-border)] hover:border-amber-300'
              }`}
            >
              Chưa ghé
            </button>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên tiệm hoặc món..."
              className="w-full pl-9 pr-4 py-1.5 rounded-full border border-[var(--tbgm-border)] bg-[var(--tbgm-surface)] text-xs sm:text-sm text-[var(--tbgm-text)] focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
        </div>
      </section>

      {/* 21 SMALL FRAMED SHOP-MAP TILES GRID */}
      {filteredShops.length === 0 ? (
        <div className="bakery-card rounded-3xl p-10 text-center space-y-2">
          <p className="font-display font-bold text-lg text-[var(--tbgm-text)]">
            Không có tiệm nào khớp bộ lọc hiện tại
          </p>
          <p className="text-sm text-[var(--tbgm-muted)]">
            Thử đổi từ khóa tìm kiếm hoặc chọn lại “Tất cả” để xem đủ 21 ô map tiệm nhé.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filteredShops.map((shop) => {
            const shopIdx = FOOD_STREET_SHOPS.findIndex((s) => s.id === shop.id) + 1;
            const visited = progress.visitedShopIds.includes(shop.id);
            const range = getShopPriceRange(shop);
            const tiles = buildShopMapTiles(shop);
            const doneTiles = tiles.filter((t) => progress.exploredSpotIds.includes(t.id)).length;

            return (
              <div
                key={shop.id}
                onClick={() => openShopMap(shop)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openShopMap(shop);
                  }
                }}
                className={`group bakery-card rounded-3xl p-3 text-center flex flex-col justify-between gap-2.5 border-2 transition-all hover:-translate-y-1 cursor-pointer ${
                  visited
                    ? 'border-emerald-400/80 dark:border-emerald-500/80'
                    : 'border-[var(--tbgm-border)] hover:border-rose-300'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold text-[var(--tbgm-muted)] tabular-nums">
                  <span>Map #{String(shopIdx).padStart(2, '0')}</span>
                  <span className={visited ? 'text-emerald-600 dark:text-emerald-400' : ''}>
                    {doneTiles > 0 ? `✨ ${doneTiles}/${tiles.length} ô` : `${range.count} món`}
                  </span>
                </div>

                <div
                  className="rounded-2xl h-32 sm:h-36 flex items-center justify-center p-2.5 overflow-hidden border border-black/5"
                  style={{ background: shop.mapGradient }}
                >
                  <img
                    src={shop.imageUrl}
                    alt={shop.name}
                    loading="lazy"
                    className="max-h-28 sm:max-h-32 w-auto object-contain drop-shadow-[0_8px_12px_rgba(45,30,47,0.16)] transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="space-y-1">
                  <h3 className="text-xs font-bold leading-snug text-[var(--tbgm-text)] line-clamp-2 min-h-[2.1rem] flex items-center justify-center">
                    {shop.emoji} {shop.name}
                  </h3>
                  <div className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-[var(--tbgm-muted)] tabular-nums">
                    <span>{range.count} món · Từ {range.min.toLocaleString('vi-VN')}</span>
                    {renderSelectedCurrencyIcon('xs')}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openShopMap(shop);
                  }}
                  className="w-full h-8 rounded-full text-[11px] font-bold bakery-btn-primary cursor-pointer"
                >
                  Vào Map #{String(shopIdx).padStart(2, '0')} →
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
