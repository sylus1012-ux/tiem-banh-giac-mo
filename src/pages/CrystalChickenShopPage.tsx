import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  Clock,
  Flame,
  Gift,
  Heart,
  Moon,
  Plus,
  RotateCw,
  ScrollText,
  Sparkles,
  Star,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  CandyIcon,
  KonpeitoIcon,
  StarIcon,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
} from '../components/KonpeitoIcon';
import {
  CHICKEN_CATEGORIES,
  DEFAULT_FOOD_WHEEL_ITEMS,
  DELIVERY_MENU_POOL,
  DETAILED_CHICKEN_MENU,
  DETAILED_PIZZA_MENU,
  FRYER_CUTS,
  FRYER_SEASONINGS,
  LOYALTY_MILESTONES,
  MIDNIGHT_GHOST_MENU,
  MUKBANG_FOODS,
  MUKBANG_REACTIONS_EAT_ALONE,
  MUKBANG_REACTIONS_FEED,
  MYSTERIOUS_RECEIPT_NOTES,
  MYSTERY_FOOD_CATALOG,
  PIZZA_CATEGORIES,
  PIZZA_CRUSTS,
  PIZZA_SAUCES,
  PIZZA_TOPPINGS,
  type ChickenCategory,
  type DetailedChickenDish,
  type DetailedPizzaDish,
  type FoodWheelItem,
  type MysteryFoodCollectible,
  type PizzaCategory,
} from '../data/crystalChickenData';
import {
  CrystalCookingStageModal,
  LiveSvgPizzaPreview,
  type CookingStageSession,
  type ThreeCurrencySnapshot,
} from '../components/CrystalCookingStage';
import { setMidnightCursedMode, useMidnightCursedMode } from '../utils/dreamNightStore';
import { bakeryAudio } from '../utils/helpers';
import { triggerSparkleMagicBurst } from '../utils/confetti';

const ChickenShopMinigamesPanel = React.lazy(() =>
  import('../components/ChickenShopMinigamesPanel').then((m) => ({
    default: m.ChickenShopMinigamesPanel,
  }))
);
const CrystalRecipeBookPanel = React.lazy(() =>
  import('../components/CrystalRecipeBookPanel').then((m) => ({
    default: m.CrystalRecipeBookPanel,
  }))
);

type CrystalShopTab =
  | 'chicken-menu'
  | 'pizza-menu'
  | 'recipe-book'
  | 'minigames'
  | 'pizza-maker'
  | 'crispy-fryer'
  | 'mystery-box'
  | 'food-wheel'
  | 'delivery'
  | 'mukbang'
  | 'stamp-card'
  | 'midnight-diner';

interface MysteriousReceipt {
  id: string;
  orderTitle: string;
  guestName: string;
  note: string;
  createdAt: number;
  isMidnight: boolean;
}

interface CrystalShopLocalState {
  totalDishesCooked: number;
  stamps: Array<'🍗' | '🍕'>;
  completedStampCards: number;
  claimedMilestones: string[];
  collectedMysteryIds: string[];
  mysteryOpenCount: number;
  deliveryStreak: number;
  bestDeliveryStreak: number;
  mukbangAffection: Record<string, number>;
  customWheelLabels: string[];
  receipts: MysteriousReceipt[];
  burntChickenCount: number;
  perfectFryCount: number;
}

const STORAGE_KEY = 'tbgm_crystal_chicken_shop_v1';

const DEFAULT_SHOP_STATE: CrystalShopLocalState = {
  totalDishesCooked: 0,
  stamps: [],
  completedStampCards: 0,
  claimedMilestones: [],
  collectedMysteryIds: [],
  mysteryOpenCount: 0,
  deliveryStreak: 0,
  bestDeliveryStreak: 0,
  mukbangAffection: {},
  customWheelLabels: [],
  receipts: [],
  burntChickenCount: 0,
  perfectFryCount: 0,
};

function readShopState(): CrystalShopLocalState {
  if (typeof window === 'undefined') return DEFAULT_SHOP_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SHOP_STATE;
    const parsed = JSON.parse(raw) as Partial<CrystalShopLocalState>;
    return {
      ...DEFAULT_SHOP_STATE,
      ...parsed,
      stamps: Array.isArray(parsed.stamps) ? parsed.stamps.slice(0, 10) : [],
      claimedMilestones: Array.isArray(parsed.claimedMilestones) ? parsed.claimedMilestones : [],
      collectedMysteryIds: Array.isArray(parsed.collectedMysteryIds) ? parsed.collectedMysteryIds : [],
      customWheelLabels: Array.isArray(parsed.customWheelLabels) ? parsed.customWheelLabels.slice(0, 6) : [],
      receipts: Array.isArray(parsed.receipts) ? parsed.receipts.slice(0, 24) : [],
      mukbangAffection:
        parsed.mukbangAffection && typeof parsed.mukbangAffection === 'object'
          ? parsed.mukbangAffection
          : {},
    };
  } catch {
    return DEFAULT_SHOP_STATE;
  }
}

function writeShopState(next: CrystalShopLocalState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const SHOP_TABS: Array<{ id: CrystalShopTab; label: string; emoji: string }> = [
  { id: 'chicken-menu', label: 'Thực Đơn Gà Rán', emoji: '🍗' },
  { id: 'pizza-menu', label: 'Menu Pizza', emoji: '🍕' },
  { id: 'recipe-book', label: 'Sổ Tay Công Thức', emoji: '📖' },
  { id: 'minigames', label: '12 Minigame Gà Rán', emoji: '🎮' },
  { id: 'pizza-maker', label: 'Lò Nướng Pizza', emoji: '🔥' },
  { id: 'crispy-fryer', label: 'Chảo Gà Siêu Giòn', emoji: '🍳' },
  { id: 'mystery-box', label: 'Combo Hộp Bất Ngờ', emoji: '🎁' },
  { id: 'food-wheel', label: 'Vòng Quay Ăn Gì', emoji: '🎡' },
  { id: 'delivery', label: 'Shipper Tốc Hành', emoji: '🛵' },
  { id: 'mukbang', label: 'Tiệc Mukbang', emoji: '🍽️' },
  { id: 'stamp-card', label: 'Thẻ Tích Tem', emoji: '🎟️' },
  { id: 'midnight-diner', label: 'Quán 00:00 & Hóa Đơn', emoji: '🕯️' },
];

const ThreeCurrencyMiniBadge: React.FC<{ label?: string }> = ({ label = 'Thưởng 3 tiền ảo:' }) => (
  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold">
    <span>{label}</span>
    <KonpeitoIcon size="xs" />
    <CandyIcon size="xs" />
    <StarIcon size="xs" />
  </span>
);

const EarnedCurrencyStrip: React.FC<{
  earned: ThreeCurrencySnapshot;
  exp?: number;
}> = ({ earned, exp }) => (
  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-100 border border-sky-300 font-mono-num">
      <KonpeitoIcon size="xs" />
      <span>+{earned.dreamTotal.toLocaleString('vi-VN')} Dream</span>
    </span>
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-pink-100 border border-pink-300 font-mono-num">
      <CandyIcon size="xs" />
      <span>+{earned.candyTotal.toLocaleString('vi-VN')} Candy</span>
    </span>
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-300 font-mono-num">
      <StarIcon size="xs" />
      <span>+{earned.starTotal.toLocaleString('vi-VN')} Star</span>
    </span>
    {typeof exp === 'number' && exp > 0 && (
      <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-emerald-100 border border-emerald-300 font-mono-num">
        +{exp} EXP
      </span>
    )}
  </div>
);

export const CrystalChickenShopPage: React.FC = () => {
  const { characters, entertainment, rewardActivity, pushToast } = useBakery();
  const midnightMode = useMidnightCursedMode();

  const [activeTab, setActiveTab] = useState<CrystalShopTab>('chicken-menu');
  const [shopState, setShopState] = useState<CrystalShopLocalState>(() => readShopState());
  const [cookingSession, setCookingSession] = useState<CookingStageSession | null>(null);

  // Live 3 Virtual Currency Totals
  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandy = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStar = useMemo(() => getTotalStarCount(entertainment), [entertainment]);

  // Menu filters & detail selection
  const [chickenCat, setChickenCat] = useState<'all' | ChickenCategory>('all');
  const [pizzaCat, setPizzaCat] = useState<'all' | PizzaCategory>('all');
  const [selectedChicken, setSelectedChicken] = useState<DetailedChickenDish | null>(null);
  const [selectedPizza, setSelectedPizza] = useState<DetailedPizzaDish | null>(null);

  // Pizza Maker state
  const [crustId, setCrustId] = useState(PIZZA_CRUSTS[1].id);
  const [sauceId, setSauceId] = useState(PIZZA_SAUCES[0].id);
  const [toppingIds, setToppingIds] = useState<string[]>(['fried-chicken', 'extra-cheese', 'pepperoni']);
  const [pizzaOvenActive, setPizzaOvenActive] = useState(false);
  const [pizzaOvenMeter, setPizzaOvenMeter] = useState(0);
  const [pizzaBakeResult, setPizzaBakeResult] = useState<{
    text: string;
    earned?: ThreeCurrencySnapshot;
  } | null>(null);
  const pizzaRafRef = useRef<number | null>(null);

  // Crispy Chicken Fryer mini-game state
  const [fryCutId, setFryCutId] = useState(FRYER_CUTS[0].id);
  const [frySeasoningId, setFrySeasoningId] = useState(FRYER_SEASONINGS[1].id);
  const [fryingActive, setFryingActive] = useState(false);
  const [fryMeter, setFryMeter] = useState(0);
  const [fryOutcome, setFryOutcome] = useState<{
    tier: 'early' | 'perfect' | 'burnt';
    title: string;
    desc: string;
    earned: ThreeCurrencySnapshot;
    exp: number;
  } | null>(null);
  const fryRafRef = useRef<number | null>(null);

  // Mystery Box state
  const [boxShaking, setBoxShaking] = useState(false);
  const [lastMysteryDrop, setLastMysteryDrop] = useState<{
    item: MysteryFoodCollectible;
    isNew: boolean;
    earned: ThreeCurrencySnapshot;
  } | null>(null);

  // Food Wheel state
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelWinner, setWheelWinner] = useState<{
    item: FoodWheelItem;
    earned: ThreeCurrencySnapshot;
  } | null>(null);
  const [customFoodInput, setCustomFoodInput] = useState('');

  // Shipper Tốc Hành (Delivery) state
  const [deliveryOrder, setDeliveryOrder] = useState<{
    guestName: string;
    guestEmoji: string;
    items: Array<{ id: string; name: string; emoji: string }>;
    timeLeft: number;
  } | null>(null);
  const [packedIds, setPackedIds] = useState<string[]>([]);
  const [deliveryFeedback, setDeliveryFeedback] = useState<{
    text: string;
    earned?: ThreeCurrencySnapshot;
  } | null>(null);

  // Mukbang state
  const mukbangPartners = useMemo(() => {
    const list: Array<{ id: string; name: string; avatar?: string; emoji: string; role: string }> = [];
    characters.slice(0, 14).forEach((c) => {
      list.push({
        id: `char-${c.id}`,
        name: c.name,
        avatar: c.avatar,
        emoji: c.emoji || '🧁',
        role: 'Nhân vật của anh',
      });
    });
    entertainment.spirits.slice(0, 8).forEach((sp) => {
      list.push({
        id: `spirit-${sp.id}`,
        name: sp.name,
        emoji: sp.emoji || '🦊',
        role: 'Linh Thú',
      });
    });
    if (list.length === 0) {
      list.push(
        { id: 'mascot-crystal-bunny', name: 'Bé Thỏ Pha Lê Xanh', emoji: '🐰', role: 'Linh vật quán' },
        { id: 'mascot-cheese-cat', name: 'Mèo Phô Mai Kéo Sợi', emoji: '🐱', role: 'Phụ bếp dễ thương' }
      );
    }
    return list;
  }, [characters, entertainment.spirits]);

  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    () => mukbangPartners[0]?.id || 'mascot-crystal-bunny'
  );
  const [mukbangBubble, setMukbangBubble] = useState<string>(
    '“Tới giờ ăn tiệc gà rán & pizza rồi! Anh chọn món để đút em hoặc ăn chung nha~”'
  );
  const [mukbangLastReward, setMukbangLastReward] = useState<ThreeCurrencySnapshot | null>(null);
  const [mukbangFloatEmoji, setMukbangFloatEmoji] = useState<string | null>(null);

  const persistState = useCallback(
    (updater: (prev: CrystalShopLocalState) => CrystalShopLocalState) => {
      setShopState((prev) => {
        const next = updater(prev);
        writeShopState(next);
        return next;
      });
    },
    []
  );

  const addStampAndReceipt = useCallback(
    (
      stamp: '🍗' | '🍕',
      receiptInfo?: { orderTitle: string; guestName: string; isMidnight?: boolean }
    ) => {
      persistState((prev) => {
        const nextStamps = [...prev.stamps, stamp];
        const wrappedStamps = nextStamps.length > 10 ? [stamp] : nextStamps;
        const completedBump = nextStamps.length === 10 ? 1 : 0;
        const nextReceipts = receiptInfo
          ? [
              {
                id: `rcp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                orderTitle: receiptInfo.orderTitle,
                guestName: receiptInfo.guestName,
                note: pickRandom(MYSTERIOUS_RECEIPT_NOTES),
                createdAt: Date.now(),
                isMidnight: Boolean(receiptInfo.isMidnight),
              },
              ...prev.receipts,
            ].slice(0, 24)
          : prev.receipts;

        return {
          ...prev,
          totalDishesCooked: prev.totalDishesCooked + 1,
          stamps: wrappedStamps,
          completedStampCards: prev.completedStampCards + completedBump,
          receipts: nextReceipts,
        };
      });
    },
    [persistState]
  );

  // Cooking stage completion callback returning real 3 virtual currencies
  const handleCookingComplete = useCallback(
    (session: CookingStageSession): ThreeCurrencySnapshot => {
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: session.rewardCoins,
        exp: session.rewardExp,
        toastText: `${session.dishEmoji} Đã ra lò ${session.dishName}! Nhận Dream · Candy · Star & +1 Tem Quán!`,
      });
      addStampAndReceipt(session.mode === 'pizza' ? '🍕' : '🍗', {
        orderTitle: session.dishName,
        guestName:
          session.mode === 'midnight' ? 'Thực Khách Nửa Đêm 00:00' : 'Chủ Tiệm Pha Lê Xanh',
        isMidnight: session.mode === 'midnight',
      });
      return earned;
    },
    [addStampAndReceipt, rewardActivity]
  );

  useEffect(() => {
    return () => {
      if (pizzaRafRef.current) cancelAnimationFrame(pizzaRafRef.current);
      if (fryRafRef.current) cancelAnimationFrame(fryRafRef.current);
    };
  }, []);

  // Shipper countdown timer
  useEffect(() => {
    if (!deliveryOrder) return;
    const id = window.setInterval(() => {
      setDeliveryOrder((prev) => {
        if (!prev) return null;
        if (prev.timeLeft <= 1) {
          setDeliveryFeedback({
            text: '⏰ Hết giờ giao đơn! Khách hơi đói bụng một xíu, bấm nhận đơn mới để gỡ lại chuỗi nha!',
          });
          persistState((s) => ({ ...s, deliveryStreak: 0 }));
          return null;
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [deliveryOrder, persistState]);

  // Filtered menus
  const filteredChicken = useMemo(
    () =>
      chickenCat === 'all'
        ? DETAILED_CHICKEN_MENU
        : DETAILED_CHICKEN_MENU.filter((item) => item.category === chickenCat),
    [chickenCat]
  );

  const filteredPizza = useMemo(
    () =>
      pizzaCat === 'all'
        ? DETAILED_PIZZA_MENU
        : DETAILED_PIZZA_MENU.filter((item) => item.category === pizzaCat),
    [pizzaCat]
  );

  // Pizza Maker actions
  const activeCrust = PIZZA_CRUSTS.find((c) => c.id === crustId) || PIZZA_CRUSTS[0];
  const activeSauce = PIZZA_SAUCES.find((s) => s.id === sauceId) || PIZZA_SAUCES[0];
  const activeToppings = useMemo(
    () => PIZZA_TOPPINGS.filter((t) => toppingIds.includes(t.id)),
    [toppingIds]
  );

  const toggleTopping = (id: string) => {
    setToppingIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 6 ? [...prev, id] : prev
    );
  };

  const startPizzaBaking = () => {
    if (pizzaOvenActive) return;
    setPizzaBakeResult(null);
    setPizzaOvenActive(true);
    setPizzaOvenMeter(0);
    bakeryAudio.playChime();
    const startTs = performance.now();
    const tick = (now: number) => {
      const pct = Math.min(100, ((now - startTs) / 3600) * 100);
      setPizzaOvenMeter(pct);
      if (pct >= 100) {
        setPizzaOvenActive(false);
        finishPizzaBaking(100);
        return;
      }
      pizzaRafRef.current = requestAnimationFrame(tick);
    };
    pizzaRafRef.current = requestAnimationFrame(tick);
  };

  const finishPizzaBaking = (overridePct?: number) => {
    if (pizzaRafRef.current) cancelAnimationFrame(pizzaRafRef.current);
    setPizzaOvenActive(false);
    const val = overridePct ?? pizzaOvenMeter;
    const baseCoins =
      120 + activeCrust.bonusCoins + activeToppings.reduce((sum, t) => sum + t.bonusCoins, 0);

    if (val >= 66 && val <= 85) {
      const total = Math.round(baseCoins * 1.35);
      setPizzaBakeResult({
        text: `🌟 PIZZA 5 SAO HOÀN HẢO! Đế ${activeCrust.name} vàng giòn rụm, phô mai kéo sợi siêu đỉnh!`,
      });
      setCookingSession({
        mode: 'pizza',
        dishName: `Pizza Tự Chọn ${activeCrust.name}`,
        dishEmoji: '🍕',
        rewardCoins: total,
        rewardExp: 72,
        note: `Gồm ${activeSauce.name} + ${
          activeToppings.map((t) => t.name).join(', ') || 'Phô mai nguyên bản'
        }.`,
      });
    } else if (val < 66) {
      const total = Math.round(baseCoins * 0.8);
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: total,
        exp: 36,
        toastText: '🍕 Pizza tự chọn ra lò! Đã cộng Dream · Candy · Star!',
      });
      setPizzaBakeResult({
        text: '🧀 Bánh hơi mềm dẻo kiểu ấm áp — Lần sau đợi kim vào vùng Vàng Giòn (66%–85%) để lên 5 sao nhé!',
        earned,
      });
      addStampAndReceipt('🍕');
    } else {
      const total = Math.round(baseCoins * 0.75);
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: total,
        exp: 38,
        toastText: '🍕 Pizza cháy cạnh bóng đêm! Đã cộng Dream · Candy · Star!',
      });
      setPizzaBakeResult({
        text: '🔥 Viền cháy xém nhẹ phong cách Pizza Lò Củi Bóng Đêm siêu hài!',
        earned,
      });
      addStampAndReceipt('🍕');
    }
  };

  // Crispy Fryer Mini-game actions
  const activeFryCut = FRYER_CUTS.find((c) => c.id === fryCutId) || FRYER_CUTS[0];
  const activeSeasoning =
    FRYER_SEASONINGS.find((s) => s.id === frySeasoningId) || FRYER_SEASONINGS[0];

  const startFrying = () => {
    if (fryingActive) return;
    setFryOutcome(null);
    setFryingActive(true);
    setFryMeter(0);
    bakeryAudio.playChime();
    const startTs = performance.now();
    const duration = 3400 / activeFryCut.speed;
    const tick = (now: number) => {
      const pct = Math.min(100, ((now - startTs) / duration) * 100);
      setFryMeter(pct);
      if (pct >= 100) {
        setFryingActive(false);
        pullChickenOut(100);
        return;
      }
      fryRafRef.current = requestAnimationFrame(tick);
    };
    fryRafRef.current = requestAnimationFrame(tick);
  };

  const pullChickenOut = (overridePct?: number) => {
    if (fryRafRef.current) cancelAnimationFrame(fryRafRef.current);
    setFryingActive(false);
    const val = overridePct ?? fryMeter;
    const base = activeFryCut.baseCoins + activeSeasoning.bonusCoins;

    if (val >= activeFryCut.sweetMin && val <= activeFryCut.sweetMax) {
      const total = Math.round(base * 1.4);
      bakeryAudio.playChime();
      triggerSparkleMagicBurst();
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: total,
        exp: 70,
        toastText: '🍗 Gà Siêu Giòn 5 Sao! Đã cộng Dream · Candy · Star!',
      });
      setFryOutcome({
        tier: 'perfect',
        title: `✨ SIÊU GIÒN 5 SAO — ${activeFryCut.name} lắc ${activeSeasoning.name}!`,
        desc: 'Vỏ vàng rụm nổ rốp rốp, bên trong thịt mọng nước thơm nức mũi cả con phố pha lê!',
        earned,
        exp: 70,
      });
      persistState((s) => ({ ...s, perfectFryCount: s.perfectFryCount + 1 }));
      addStampAndReceipt('🍗', {
        orderTitle: `${activeFryCut.name} · ${activeSeasoning.name}`,
        guestName: 'Bếp Chiên Pha Lê Xanh',
      });
    } else if (val < activeFryCut.sweetMin) {
      const total = Math.round(base * 0.65);
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: total,
        exp: 28,
        toastText: '🍗 Vớt gà sớm — Đã cộng Dream · Candy · Star!',
      });
      setFryOutcome({
        tier: 'early',
        title: '🐣 Vớt hơi sớm một xíu rồi!',
        desc: 'Gà vừa chín tới nhưng lớp vỏ chưa kịp nổ giòn pha lê. Đợi kim chạy vào vùng Vàng Rụm nha anh!',
        earned,
        exp: 28,
      });
      addStampAndReceipt('🍗');
    } else {
      const total = Math.round(base * 0.7);
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: total,
        exp: 42,
        toastText: '🖤 Ra lò Gà Bóng Đêm Cháy Khét! Đã cộng Dream · Candy · Star!',
      });
      setFryOutcome({
        tier: 'burnt',
        title: '🖤 GÀ BÓNG ĐÊM CHÁY KHÉT PHIÊN BẢN GIỚI HẠN!',
        desc: 'Ôi không, chậm tay 1 nhịp biến ngay thành món Gà Than Tre Bóng Đêm siêu hài hước (khách ma 00:00 lại cực thích món này)!',
        earned,
        exp: 42,
      });
      persistState((s) => ({ ...s, burntChickenCount: s.burntChickenCount + 1 }));
      addStampAndReceipt('🍗', {
        orderTitle: 'Gà Bóng Đêm Cháy Khét Huyền Thoại',
        guestName: 'Khách Ma Tò Mò',
        isMidnight: true,
      });
    }
  };

  // Mystery Box Gacha
  const handleOpenMysteryBox = () => {
    if (boxShaking) return;
    setBoxShaking(true);
    bakeryAudio.playChime();
    window.setTimeout(() => {
      const roll = Math.random();
      const targetRarity: MysteryFoodCollectible['rarity'] =
        roll < 0.1
          ? 'Huyền Thoại Pha Lê'
          : roll < 0.34
            ? 'Sử Thi'
            : roll < 0.68
              ? 'Hiếm'
              : 'Thường';
      const pool = MYSTERY_FOOD_CATALOG.filter((i) => i.rarity === targetRarity);
      const picked = pickRandom(pool.length > 0 ? pool : MYSTERY_FOOD_CATALOG);
      const isNew = !shopState.collectedMysteryIds.includes(picked.id);
      triggerSparkleMagicBurst();
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: picked.rewardCoins + (isNew ? 80 : 0),
        exp: isNew ? 65 : 35,
        toastText: `🎁 Mở hộp được ${picked.name} (${picked.rarity}) · Nhận Dream · Candy · Star!`,
      });
      setLastMysteryDrop({ item: picked, isNew, earned });
      setBoxShaking(false);
      persistState((prev) => ({
        ...prev,
        mysteryOpenCount: prev.mysteryOpenCount + 1,
        collectedMysteryIds: isNew
          ? [...prev.collectedMysteryIds, picked.id]
          : prev.collectedMysteryIds,
      }));
    }, 650);
  };

  // Food Wheel
  const wheelItems: FoodWheelItem[] = useMemo(() => {
    const extras: FoodWheelItem[] = shopState.customWheelLabels.map((label, idx) => ({
      id: `custom-${idx}`,
      label,
      emoji: '🍽️',
      color: idx % 2 === 0 ? '#7dd3fc' : '#5eead4',
      suggestion: `Vũ trụ Pha Lê Xanh chốt đơn món “${label}” do chính anh thêm vào hôm nay!`,
      rewardCoins: 155,
    }));
    return [...DEFAULT_FOOD_WHEEL_ITEMS, ...extras];
  }, [shopState.customWheelLabels]);

  const handleSpinWheel = () => {
    if (wheelSpinning || wheelItems.length === 0) return;
    setWheelSpinning(true);
    setWheelWinner(null);
    bakeryAudio.playChime();
    const chosenIdx = Math.floor(Math.random() * wheelItems.length);
    const sliceDeg = 360 / wheelItems.length;
    const targetSliceCenter = chosenIdx * sliceDeg + sliceDeg / 2;
    const extraTurns = 360 * (5 + Math.floor(Math.random() * 2));
    const nextAngle = wheelAngle + extraTurns + (360 - ((wheelAngle + targetSliceCenter) % 360));
    setWheelAngle(nextAngle);

    window.setTimeout(() => {
      const winner = wheelItems[chosenIdx];
      setWheelSpinning(false);
      triggerSparkleMagicBurst();
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: winner.rewardCoins,
        exp: 40,
        toastText: `🎡 Hôm nay ăn ${winner.label}! Nhận Dream · Candy · Star!`,
      });
      setWheelWinner({ item: winner, earned });
    }, 3100);
  };

  const handleAddCustomWheelItem = () => {
    const clean = customFoodInput.trim();
    if (!clean) return;
    if (shopState.customWheelLabels.length >= 6) {
      pushToast('Đã đạt tối đa 6 món tự thêm trên vòng quay rồi nha anh!', 'info');
      return;
    }
    persistState((prev) => ({
      ...prev,
      customWheelLabels: [...prev.customWheelLabels, clean],
    }));
    setCustomFoodInput('');
    pushToast(`Đã thêm “${clean}” vào Vòng Quay Ăn Gì!`, 'sparkle');
  };

  // Shipper Tốc Hành actions
  const spawnDeliveryOrder = () => {
    const partner = pickRandom(mukbangPartners);
    const count = 3 + (shopState.deliveryStreak >= 3 ? 1 : 0);
    const items = Array.from({ length: count }, () => pickRandom(DELIVERY_MENU_POOL));
    setDeliveryOrder({
      guestName: partner.name,
      guestEmoji: partner.emoji,
      items,
      timeLeft: 18,
    });
    setPackedIds([]);
    setDeliveryFeedback(null);
    bakeryAudio.playChime();
  };

  const handlePackItem = (itemId: string) => {
    if (!deliveryOrder) return;
    const nextPacked = [...packedIds, itemId];
    setPackedIds(nextPacked);

    if (nextPacked.length === deliveryOrder.items.length) {
      const need = [...deliveryOrder.items.map((i) => i.id)].sort().join(',');
      const got = [...nextPacked].sort().join(',');
      if (need === got) {
        const nextStreak = shopState.deliveryStreak + 1;
        const coins = 190 + deliveryOrder.timeLeft * 8 + nextStreak * 20;
        const guestName = deliveryOrder.guestName;
        const orderIcons = deliveryOrder.items.map((i) => i.emoji).join(' ');
        setDeliveryOrder(null);
        setPackedIds([]);
        triggerSparkleMagicBurst();
        bakeryAudio.playChime();
        const earned = rewardActivity({
          locationId: 'crystal-chicken-shop',
          coins,
          exp: 58,
          toastText: `🛵 Giao thành công đơn cho ${guestName}! Nhận Dream · Candy · Star!`,
        });
        setDeliveryFeedback({
          text: `🛵 GIAO THẦN TỐC 5 SAO cho ${guestName}! Chuỗi x${nextStreak} · Nhận trọn 3 tiền ảo & 1 Hóa Đơn Bí Ẩn!`,
          earned,
        });
        persistState((prev) => ({
          ...prev,
          deliveryStreak: nextStreak,
          bestDeliveryStreak: Math.max(prev.bestDeliveryStreak, nextStreak),
        }));
        addStampAndReceipt('🍗', {
          orderTitle: `Đơn Shipper ${orderIcons}`,
          guestName,
          isMidnight: midnightMode,
        });
      } else {
        setDeliveryFeedback({
          text: '❌ Ôi nhầm món trong hộp rồi! Khách cười trừ nhờ anh đóng lại đơn mới nha.',
        });
        setDeliveryOrder(null);
        setPackedIds([]);
        persistState((prev) => ({ ...prev, deliveryStreak: 0 }));
      }
    }
  };

  // Mukbang actions
  const activePartner =
    mukbangPartners.find((p) => p.id === selectedPartnerId) || mukbangPartners[0];
  const partnerAffection = shopState.mukbangAffection[activePartner.id] || 0;

  const handleFeedPartner = (food: (typeof MUKBANG_FOODS)[number], eatAlone = false) => {
    bakeryAudio.playChime();
    setMukbangFloatEmoji(eatAlone ? '😤' : food.emoji);
    window.setTimeout(() => setMukbangFloatEmoji(null), 900);

    if (eatAlone) {
      setMukbangBubble(pickRandom(MUKBANG_REACTIONS_EAT_ALONE));
      const earned = rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins: Math.round(food.coins * 0.7),
        exp: 22,
        toastText: `😋 Anh ăn mảnh ${food.name} làm ${activePartner.name} dỗi yêu!`,
      });
      setMukbangLastReward(earned);
      return;
    }

    setMukbangBubble(pickRandom(MUKBANG_REACTIONS_FEED));
    triggerSparkleMagicBurst();
    const earned = rewardActivity({
      locationId: 'crystal-chicken-shop',
      coins: food.coins,
      exp: 35,
      spiritExp: 25,
      toastText: `💖 Đút ${food.name} cho ${activePartner.name}! +${food.heartGain} thân thiết & Dream · Candy · Star!`,
    });
    setMukbangLastReward(earned);
    persistState((prev) => ({
      ...prev,
      mukbangAffection: {
        ...prev.mukbangAffection,
        [activePartner.id]: (prev.mukbangAffection[activePartner.id] || 0) + food.heartGain,
      },
    }));
  };

  // Claim Loyalty Milestone
  const handleClaimMilestone = (msId: string) => {
    const ms = LOYALTY_MILESTONES.find((m) => m.id === msId);
    if (!ms) return;
    const totalStamps = shopState.stamps.length + shopState.completedStampCards * 10;
    if (totalStamps < ms.stampsRequired || shopState.claimedMilestones.includes(ms.id)) return;
    triggerSparkleMagicBurst();
    bakeryAudio.playChime();
    rewardActivity({
      locationId: 'crystal-chicken-shop',
      coins: ms.rewardCoins,
      exp: ms.rewardExp,
      badge: `${ms.emoji} ${ms.title}`,
      toastText: `👑 Nhận danh hiệu ${ms.title}! Đã cộng Dream · Candy · Star!`,
    });
    persistState((prev) => ({
      ...prev,
      claimedMilestones: [...prev.claimedMilestones, ms.id],
    }));
  };

  const totalEarnedStamps = shopState.stamps.length + shopState.completedStampCards * 10;

  // High-contrast frosted white card frame with permanent crisp black text
  const crystalPanelClass =
    'rounded-2xl bg-white/88 border border-sky-300/90 p-4 sm:p-5 shadow-sm tbgm-permanent-black';
  const primaryActionBtnClass =
    'bg-gradient-to-r from-sky-200 via-cyan-200 to-amber-200 border-2 border-sky-500 tbgm-permanent-black font-extrabold hover:brightness-95 shadow-xs cursor-pointer';
  const warmActionBtnClass =
    'bg-gradient-to-r from-amber-200 via-orange-200 to-rose-200 border-2 border-amber-500 tbgm-permanent-black font-extrabold hover:brightness-95 shadow-xs cursor-pointer';

  return (
    <div className="space-y-6 tbgm-permanent-black tbgm-blackthorn-dining-scope">
      {/* HERO BANNER — TIỆM GÀ RÁN PHA LÊ XANH */}
      <section className="bakery-card rounded-3xl p-4 sm:p-6 border-2 border-sky-400/90 shadow-lg">
        <div className={crystalPanelClass}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-1.5 text-xs font-extrabold tracking-wide">
                <span>💎</span>
                <span>TIỆM BÁNH GIẤC MƠ · PHỐ ẨM THỰC ĐÊM</span>
                {midnightMode && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-200 border border-indigo-400">
                    🕯️ CA ĐÊM 00:00 ĐANG MỞ
                  </span>
                )}
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight">
                🍗💎 Tiệm Gà Rán Pha Lê Xanh
              </h1>
              <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                Thiên đường gà rán giòn rụm ánh pha lê &amp; pizza phô mai kéo sợi nóng hổi — nấu ăn, quay món, giao đơn, tiệc Mukbang và phục vụ quán đêm 00:00 để nhận trọn 3 loại tiền ảo của web (Dream · Candy · Star)!
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 shrink-0">
              <div className="rounded-2xl px-3 py-2 bg-sky-50/95 border border-sky-300">
                <div className="text-[11px] font-bold">Món đã ra lò</div>
                <div className="font-mono-num font-extrabold text-base">
                  {shopState.totalDishesCooked} 🍗
                </div>
              </div>
              <div className="rounded-2xl px-3 py-2 bg-amber-50/95 border border-amber-300">
                <div className="text-[11px] font-bold">Thẻ Tích Tem</div>
                <div className="font-mono-num font-extrabold text-base">
                  {shopState.stamps.length}/10 🎟️
                </div>
              </div>
              <div className="rounded-2xl px-3 py-2 bg-cyan-50/95 border border-cyan-300">
                <div className="text-[11px] font-bold">Bộ Sưu Tập</div>
                <div className="font-mono-num font-extrabold text-base">
                  {shopState.collectedMysteryIds.length}/{MYSTERY_FOOD_CATALOG.length} 🎁
                </div>
              </div>
              <div className="rounded-2xl px-3 py-2 bg-indigo-50/95 border border-indigo-300">
                <div className="text-[11px] font-bold">Hóa Đơn Bí Ẩn</div>
                <div className="font-mono-num font-extrabold text-base">
                  {shopState.receipts.length} 🧾
                </div>
              </div>
            </div>
          </div>

          {/* 3 Virtual Currencies Live Balances */}
          <div className="mt-4 pt-3 border-t border-sky-200 flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-2xl bg-sky-50 border border-sky-300 inline-flex items-center gap-1.5">
              <KonpeitoIcon size="xs" />
              <span className="text-xs font-bold">Dream:</span>
              <span className="font-mono-num font-extrabold text-xs sm:text-sm">
                {totalDream.toLocaleString('vi-VN')}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-pink-50 border border-pink-300 inline-flex items-center gap-1.5">
              <CandyIcon size="xs" />
              <span className="text-xs font-bold">Candy:</span>
              <span className="font-mono-num font-extrabold text-xs sm:text-sm">
                {totalCandy.toLocaleString('vi-VN')}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-amber-50 border border-amber-300 inline-flex items-center gap-1.5">
              <StarIcon size="xs" />
              <span className="text-xs font-bold">Star:</span>
              <span className="font-mono-num font-extrabold text-xs sm:text-sm">
                {totalStar.toLocaleString('vi-VN')}
              </span>
            </div>

            <div className="ml-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('recipe-book')}
                className="h-9 px-3.5 rounded-2xl bg-pink-100 hover:bg-pink-200 border border-pink-400 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>📖</span>
                <span>Mở Sổ Tay Công Thức</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('minigames')}
                className="h-9 px-3.5 rounded-2xl bg-sky-200 hover:bg-sky-300 border border-sky-500 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>🎮</span>
                <span>Chơi 12 Minigame Gà Rán</span>
              </button>
            </div>
          </div>

          {/* Horizontal Tab Navigation */}
          <div className="mt-4 pt-3 border-t border-sky-200 flex flex-wrap gap-2">
            {SHOP_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-9 px-3.5 rounded-2xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-200 border-2 border-sky-600 shadow-xs'
                      : 'bg-white border border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  <span>{tab.emoji}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          TAB 1: THỰC ĐƠN GÀ RÁN SIÊU CHI TIẾT
         ===================================================================== */}
      {activeTab === 'chicken-menu' && (
        <section className="space-y-4">
          <div className="bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-xl flex items-center gap-2">
                  <span>🍗</span>
                  <span>Thực Đơn Gà Rán Pha Lê Xanh ({DETAILED_CHICKEN_MENU.length} Món Tuyệt Đỉnh)</span>
                </h2>
                <p className="text-xs font-semibold mt-0.5">
                  Xem chi tiết nguyên liệu, độ giòn, độ cay, sốt chấm &amp; bấm chiên ngay để nhận Dream · Candy · Star!
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CHICKEN_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setChickenCat(c.id)}
                    className={`h-8 px-3 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                      chickenCat === c.id
                        ? 'bg-sky-200 border-2 border-sky-600'
                        : 'bg-white border border-sky-300 hover:bg-sky-50'
                    }`}
                  >
                    {c.emoji} {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredChicken.map((dish) => (
              <article
                key={dish.id}
                className="bakery-card tbgm-perf-grid-card rounded-3xl p-3.5 sm:p-4 border border-sky-300"
              >
                <div className="h-full rounded-2xl bg-white/88 border border-sky-200/90 p-4 flex flex-col justify-between gap-3.5">
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-100 via-cyan-50 to-amber-100 border border-sky-400 flex items-center justify-center text-2xl shrink-0">
                        {dish.emoji}
                      </div>
                      <div className="min-w-0">
                        <div className="inline-flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                          <span className="px-2 py-0.5 rounded-lg bg-sky-100 border border-sky-300">
                            {dish.badge}
                          </span>
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-300">
                            <KonpeitoIcon size="xs" />
                            <CandyIcon size="xs" />
                            <StarIcon size="xs" />
                          </span>
                        </div>
                        <h3 className="font-display font-extrabold text-base leading-snug mt-1">
                          {dish.name}
                        </h3>
                      </div>
                    </div>

                    <p className="text-xs font-medium leading-relaxed">{dish.description}</p>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-extrabold">
                      <div className="rounded-xl px-2.5 py-1.5 bg-amber-50 border border-amber-300">
                        Độ giòn: {'⭐'.repeat(dish.crispiness)}
                      </div>
                      <div className="rounded-xl px-2.5 py-1.5 bg-rose-50 border border-rose-300">
                        Độ cay: {dish.spiciness === 0 ? 'Không cay 🌿' : '🌶️'.repeat(dish.spiciness)}
                      </div>
                    </div>

                    <div className="text-[11px] space-y-1 font-semibold">
                      <div>
                        <span className="font-extrabold">🥣 Sốt đi kèm:</span> {dish.saucePairing}
                      </div>
                      <div>
                        <span className="font-extrabold">🍽️ Khẩu phần:</span> {dish.serving}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {dish.ingredients.slice(0, 4).map((ing) => (
                        <span
                          key={ing}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-sky-50 border border-sky-300"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-sky-200 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedChicken(dish)}
                      className="h-9 px-3 rounded-xl text-xs font-extrabold border border-sky-400 bg-white hover:bg-sky-50 cursor-pointer"
                    >
                      Chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCookingSession({
                          mode: 'fry',
                          dishName: dish.name,
                          dishEmoji: dish.emoji,
                          rewardCoins: dish.rewardCoins,
                          rewardExp: dish.rewardExp,
                          note: `💡 Mẹo bếp trưởng: ${dish.chefNote}`,
                        })
                      }
                      className={`flex-1 h-9 px-3 rounded-xl text-xs inline-flex items-center justify-center gap-1.5 ${primaryActionBtnClass}`}
                    >
                      <Flame className="w-3.5 h-3.5 shrink-0" />
                      <span>Chiên nhận</span>
                      <KonpeitoIcon size="xs" />
                      <CandyIcon size="xs" />
                      <StarIcon size="xs" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {selectedChicken && (
            <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/55">
              <div className="w-full max-w-lg rounded-3xl bg-white border-2 border-sky-400 p-6 space-y-4 shadow-2xl tbgm-permanent-black">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{selectedChicken.emoji}</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                        <span className="px-2 py-0.5 rounded-lg bg-sky-100 border border-sky-300">
                          {selectedChicken.badge}
                        </span>
                        <ThreeCurrencyMiniBadge label="Nhận:" />
                      </div>
                      <h3 className="font-display font-extrabold text-xl mt-1">
                        {selectedChicken.name}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedChicken(null)}
                    className="w-8 h-8 rounded-full border border-sky-400 bg-white inline-flex items-center justify-center cursor-pointer font-extrabold"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-sm font-medium leading-relaxed">{selectedChicken.description}</p>
                <div className="rounded-2xl p-3.5 bg-sky-50 border border-sky-300 space-y-2 text-xs font-semibold">
                  <div>
                    <strong>🥣 Sốt chấm chuẩn vị:</strong> {selectedChicken.saucePairing}
                  </div>
                  <div>
                    <strong>🍽️ Khẩu phần:</strong> {selectedChicken.serving}
                  </div>
                  <div>
                    <strong>🧂 Thành phần đầy đủ:</strong> {selectedChicken.ingredients.join(' · ')}
                  </div>
                  <div className="pt-1 font-extrabold">
                    👨‍🍳 Bí quyết bếp trưởng: {selectedChicken.chefNote}
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedChicken(null)}
                    className="h-10 px-4 rounded-xl text-xs font-extrabold border border-sky-400 bg-white cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = selectedChicken;
                      setSelectedChicken(null);
                      setCookingSession({
                        mode: 'fry',
                        dishName: d.name,
                        dishEmoji: d.emoji,
                        rewardCoins: d.rewardCoins,
                        rewardExp: d.rewardExp,
                        note: `💡 Mẹo bếp trưởng: ${d.chefNote}`,
                      });
                    }}
                    className={`h-10 px-5 rounded-xl text-xs inline-flex items-center gap-1.5 ${primaryActionBtnClass}`}
                  >
                    <span>Chiên nóng nhận 3 tiền ảo! 🍗✨</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          TAB 2: MENU PIZZA SIÊU CHI TIẾT
         ===================================================================== */}
      {activeTab === 'pizza-menu' && (
        <section className="space-y-4">
          <div className="bakery-card rounded-3xl p-4 sm:p-5 border border-amber-300">
            <div className="rounded-2xl bg-white/88 border border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-xl flex items-center gap-2">
                  <span>🍕</span>
                  <span>Menu Pizza Lò Pha Lê ({DETAILED_PIZZA_MENU.length} Vị Kéo Sợi Siêu Ngon)</span>
                </h2>
                <p className="text-xs font-semibold mt-0.5">
                  Đầy đủ thông số đế bánh, sốt nền, độ kéo sợi phô mai, nhiệt độ nướng lò &amp; nhận Dream · Candy · Star!
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PIZZA_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPizzaCat(c.id)}
                    className={`h-8 px-3 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                      pizzaCat === c.id
                        ? 'bg-amber-200 border-2 border-amber-600'
                        : 'bg-white border border-amber-300 hover:bg-amber-50'
                    }`}
                  >
                    {c.emoji} {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPizza.map((pizza) => (
              <article
                key={pizza.id}
                className="bakery-card tbgm-perf-grid-card rounded-3xl p-3.5 sm:p-4 border border-amber-300"
              >
                <div className="h-full rounded-2xl bg-white/88 border border-amber-200/90 p-4 flex flex-col justify-between gap-3.5">
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 via-orange-50 to-sky-100 border border-amber-400 flex items-center justify-center text-2xl shrink-0">
                        {pizza.emoji}
                      </div>
                      <div className="min-w-0">
                        <div className="inline-flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                          <span className="px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-300">
                            {pizza.badge}
                          </span>
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-sky-100 border border-sky-300">
                            <KonpeitoIcon size="xs" />
                            <CandyIcon size="xs" />
                            <StarIcon size="xs" />
                          </span>
                        </div>
                        <h3 className="font-display font-extrabold text-base leading-snug mt-1">
                          {pizza.name}
                        </h3>
                      </div>
                    </div>

                    <p className="text-xs font-medium leading-relaxed">{pizza.description}</p>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-extrabold">
                      <div className="rounded-xl px-2.5 py-1.5 bg-amber-50 border border-amber-300">
                        Kéo sợi: {'🧀'.repeat(pizza.cheeseStretch)}
                      </div>
                      <div className="rounded-xl px-2.5 py-1.5 bg-sky-50 border border-sky-300">
                        🔥 {pizza.ovenTemp} · {pizza.bakeTime}
                      </div>
                    </div>

                    <div className="text-[11px] space-y-1 font-semibold">
                      <div>
                        <span className="font-extrabold">🫓 Đế bánh:</span> {pizza.crustStyle}
                      </div>
                      <div>
                        <span className="font-extrabold">🍅 Sốt nền:</span> {pizza.sauceBase} ({pizza.slices} lát)
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {pizza.toppings.slice(0, 4).map((top) => (
                        <span
                          key={top}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-50 border border-amber-300"
                        >
                          {top}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-amber-200 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPizza(pizza)}
                      className="h-9 px-3 rounded-xl text-xs font-extrabold border border-amber-400 bg-white hover:bg-amber-50 cursor-pointer"
                    >
                      Chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCookingSession({
                          mode: 'pizza',
                          dishName: pizza.name,
                          dishEmoji: pizza.emoji,
                          rewardCoins: pizza.rewardCoins,
                          rewardExp: pizza.rewardExp,
                          note: `🍕 Ghi chú lò nướng: ${pizza.chefNote}`,
                        })
                      }
                      className={`flex-1 h-9 px-3 rounded-xl text-xs inline-flex items-center justify-center gap-1.5 ${warmActionBtnClass}`}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Nướng nhận</span>
                      <KonpeitoIcon size="xs" />
                      <CandyIcon size="xs" />
                      <StarIcon size="xs" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {selectedPizza && (
            <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/55">
              <div className="w-full max-w-lg rounded-3xl bg-white border-2 border-amber-400 p-6 space-y-4 shadow-2xl tbgm-permanent-black">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{selectedPizza.emoji}</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                        <span className="px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-300">
                          {selectedPizza.badge}
                        </span>
                        <ThreeCurrencyMiniBadge label="Nhận:" />
                      </div>
                      <h3 className="font-display font-extrabold text-xl mt-1">
                        {selectedPizza.name}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPizza(null)}
                    className="w-8 h-8 rounded-full border border-amber-400 bg-white inline-flex items-center justify-center cursor-pointer font-extrabold"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-sm font-medium leading-relaxed">{selectedPizza.description}</p>
                <div className="rounded-2xl p-3.5 bg-amber-50 border border-amber-300 space-y-2 text-xs font-semibold">
                  <div>
                    <strong>🫓 Đế &amp; Viền:</strong> {selectedPizza.crustStyle} ({selectedPizza.slices} lát)
                  </div>
                  <div>
                    <strong>🍅 Sốt nền:</strong> {selectedPizza.sauceBase}
                  </div>
                  <div>
                    <strong>🔥 Lò nướng:</strong> {selectedPizza.ovenTemp} trong {selectedPizza.bakeTime}
                  </div>
                  <div>
                    <strong>🧀 Topping đầy đủ:</strong> {selectedPizza.toppings.join(' · ')}
                  </div>
                  <div className="pt-1 font-extrabold">
                    👨‍🍳 Mẹo thưởng thức: {selectedPizza.chefNote}
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPizza(null)}
                    className="h-10 px-4 rounded-xl text-xs font-extrabold border border-amber-400 bg-white cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const p = selectedPizza;
                      setSelectedPizza(null);
                      setCookingSession({
                        mode: 'pizza',
                        dishName: p.name,
                        dishEmoji: p.emoji,
                        rewardCoins: p.rewardCoins,
                        rewardExp: p.rewardExp,
                        note: `🍕 Mẹo thưởng thức: ${p.chefNote}`,
                      });
                    }}
                    className={`h-10 px-5 rounded-xl text-xs inline-flex items-center gap-1.5 ${warmActionBtnClass}`}
                  >
                    <span>Đút lò nhận 3 tiền ảo! 🍕✨</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          TAB 3: LÒ NƯỚNG PIZZA TỰ CHỌN TOPPING (PIZZA MAKER)
         ===================================================================== */}
      {activeTab === 'pizza-maker' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="h-full rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 flex flex-col items-center justify-between gap-4">
              <div className="text-center space-y-1">
                <h2 className="font-display font-extrabold text-xl">🔥 Lò Nướng Pizza Tự Chọn</h2>
                <p className="text-xs font-semibold">
                  Phối đế, sốt và tối đa 6 topping, bấm Nướng &amp; dừng đúng vùng Vàng 5 Sao để nhận Dream · Candy · Star!
                </p>
              </div>

              <LiveSvgPizzaPreview
                rimColor={activeCrust.rimColor}
                sauceColor={activeSauce.color}
                selectedToppings={activeToppings}
                isBaking={pizzaOvenActive}
              />

              <div className="w-full space-y-2">
                <div className="flex justify-between text-[11px] font-extrabold">
                  <span>Nhiệt độ Lò Pha Lê</span>
                  <span>Vùng vàng 5⭐: 66% – 85%</span>
                </div>
                <div className="relative h-5 rounded-full bg-slate-200 overflow-hidden border border-sky-400">
                  <div
                    className="absolute inset-y-0 bg-amber-300/90"
                    style={{ left: '66%', width: '19%' }}
                  />
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500 transition-[width] duration-75"
                    style={{ width: `${pizzaOvenMeter}%` }}
                  />
                </div>

                {!pizzaOvenActive ? (
                  <button
                    type="button"
                    onClick={startPizzaBaking}
                    className={`w-full h-11 rounded-2xl text-sm ${warmActionBtnClass}`}
                  >
                    🔥 Đút Pizza Vào Lò Nướng!
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => finishPizzaBaking()}
                    className="w-full h-11 rounded-2xl text-sm font-extrabold bg-emerald-200 border-2 border-emerald-600 shadow-sm cursor-pointer"
                  >
                    ✨ LẤY BÁNH RA NGAY! ({Math.round(pizzaOvenMeter)}%)
                  </button>
                )}

                {pizzaBakeResult && (
                  <div className="rounded-2xl p-3 bg-sky-50 border border-sky-300 text-xs font-bold space-y-1.5">
                    <div>{pizzaBakeResult.text}</div>
                    {pizzaBakeResult.earned && <EarnedCurrencyStrip earned={pizzaBakeResult.earned} />}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-5">
              <div className="space-y-2">
                <h3 className="font-display font-extrabold text-sm">1. Chọn Đế &amp; Viền Bánh</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PIZZA_CRUSTS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCrustId(c.id)}
                      className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                        crustId === c.id
                          ? 'bg-sky-100 border-2 border-sky-600'
                          : 'bg-white border-sky-300 hover:bg-sky-50'
                      }`}
                    >
                      <div className="font-extrabold text-xs">
                        {c.emoji} {c.name}
                      </div>
                      <div className="text-[11px] font-medium mt-0.5">{c.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-extrabold text-sm">2. Quét Sốt Nền</h3>
                <div className="flex flex-wrap gap-2">
                  {PIZZA_SAUCES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSauceId(s.id)}
                      className={`px-3 py-2 rounded-2xl text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer ${
                        sauceId === s.id
                          ? 'bg-sky-200 border-2 border-sky-600'
                          : 'bg-white border-sky-300 hover:bg-sky-50'
                      }`}
                    >
                      <span>{s.emoji}</span>
                      <span>{s.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-sm">
                    3. Rải Topping ({toppingIds.length}/6)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setToppingIds([])}
                    className="text-[11px] font-extrabold underline cursor-pointer"
                  >
                    Xóa hết topping
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PIZZA_TOPPINGS.map((t) => {
                    const picked = toppingIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTopping(t.id)}
                        className={`p-2.5 rounded-2xl text-left border text-xs font-extrabold transition-all cursor-pointer ${
                          picked
                            ? 'bg-amber-100 border-2 border-amber-500'
                            : 'bg-white border-sky-300 hover:bg-amber-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">{t.emoji}</span>
                          {picked && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <div className="mt-1 truncate">{t.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 4: CHẢO GÀ RÁN SIÊU GIÒN (CRISPY CHICKEN TIMER)
         ===================================================================== */}
      {activeTab === 'crispy-fryer' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-5">
              <div>
                <h2 className="font-display font-extrabold text-xl">🍳 Chảo Gà Rán Siêu Giòn</h2>
                <p className="text-xs font-semibold mt-0.5">
                  Thả gà vào chảo dầu sôi xèo xèo, vớt đúng vùng Vàng Rụm để nhận Dream · Candy · Star! Chậm tay sẽ thành “Gà Bóng Đêm Cháy Khét” siêu hài!
                </p>
              </div>

              <div className="rounded-3xl p-6 bg-gradient-to-b from-sky-50 via-cyan-50 to-amber-50 border-2 border-sky-400 text-center space-y-4">
                <div className="relative h-28 flex items-center justify-center">
                  {fryingActive && (
                    <>
                      <span className="absolute top-2 left-1/3 w-3.5 h-3.5 rounded-full bg-amber-300 border border-white tbgm-cook-bubble-1" />
                      <span className="absolute top-4 right-1/3 w-4 h-4 rounded-full bg-sky-300 border border-white tbgm-cook-bubble-2" />
                      <span className="absolute top-1 left-1/2 text-base tbgm-cook-float-1">✨</span>
                    </>
                  )}
                  <div
                    className={`w-24 h-24 rounded-full border-4 flex items-center justify-center text-5xl shadow-md ${
                      fryingActive
                        ? 'bg-amber-200 border-amber-500 tbgm-cook-bounce'
                        : fryOutcome?.tier === 'burnt'
                          ? 'bg-slate-300 border-slate-600'
                          : 'bg-white border-sky-400'
                    }`}
                  >
                    {fryOutcome?.tier === 'burnt' ? '🖤' : activeFryCut.emoji}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-extrabold">
                    <span>Nhiệt chảo dầu sôi</span>
                    <span>
                      Vàng Giòn 5⭐: {activeFryCut.sweetMin}% – {activeFryCut.sweetMax}%
                    </span>
                  </div>
                  <div className="relative h-6 rounded-full bg-slate-200 overflow-hidden border border-sky-400">
                    <div
                      className="absolute inset-y-0 bg-amber-300/95"
                      style={{
                        left: `${activeFryCut.sweetMin}%`,
                        width: `${activeFryCut.sweetMax - activeFryCut.sweetMin}%`,
                      }}
                    />
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 via-amber-500 to-slate-800"
                      style={{ width: `${fryMeter}%` }}
                    />
                  </div>
                </div>

                {!fryingActive ? (
                  <button
                    type="button"
                    onClick={startFrying}
                    className={`w-full h-11 rounded-2xl text-sm ${primaryActionBtnClass}`}
                  >
                    🔥 Thả {activeFryCut.name} Vào Chảo Chiên!
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => pullChickenOut()}
                    className={`w-full h-11 rounded-2xl text-sm ${warmActionBtnClass}`}
                  >
                    🥢 VỚT GÀ &amp; LẮC BỘT NGAY! ({Math.round(fryMeter)}%)
                  </button>
                )}

                {fryOutcome && (
                  <div className="rounded-2xl p-3.5 bg-white border-2 border-sky-300 text-left space-y-2">
                    <div className="font-extrabold text-xs sm:text-sm">{fryOutcome.title}</div>
                    <p className="text-xs font-medium">{fryOutcome.desc}</p>
                    <EarnedCurrencyStrip earned={fryOutcome.earned} exp={fryOutcome.exp} />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-5">
              <div className="space-y-2">
                <h3 className="font-display font-extrabold text-sm">1. Chọn Phần Gà Đem Chiên</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {FRYER_CUTS.map((cut) => (
                    <button
                      key={cut.id}
                      type="button"
                      onClick={() => setFryCutId(cut.id)}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                        fryCutId === cut.id
                          ? 'bg-sky-100 border-2 border-sky-600'
                          : 'bg-white border-sky-300 hover:bg-sky-50'
                      }`}
                    >
                      <div className="text-2xl">{cut.emoji}</div>
                      <div className="font-extrabold text-xs mt-1">{cut.name}</div>
                      <div className="text-[11px] font-semibold">Tốc độ x{cut.speed}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-extrabold text-sm">
                  2. Chọn Bột Lắc / Sốt Rưới Khi Vớt
                </h3>
                <div className="space-y-2">
                  {FRYER_SEASONINGS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setFrySeasoningId(s.id)}
                      className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between gap-3 cursor-pointer ${
                        frySeasoningId === s.id
                          ? 'bg-amber-100 border-2 border-amber-500'
                          : 'bg-white border-sky-300 hover:bg-amber-50'
                      }`}
                    >
                      <div>
                        <div className="font-extrabold text-xs">
                          {s.emoji} {s.name}
                        </div>
                        <div className="text-[11px] font-medium">{s.desc}</div>
                      </div>
                      <span className="inline-flex items-center gap-0.5 shrink-0">
                        <KonpeitoIcon size="xs" />
                        <CandyIcon size="xs" />
                        <StarIcon size="xs" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl p-3 bg-sky-50 border border-sky-300 flex items-center justify-between text-xs font-extrabold">
                <span>⭐ Siêu Giòn 5 Sao: {shopState.perfectFryCount}</span>
                <span>🖤 Gà Bóng Đêm: {shopState.burntChickenCount}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 5: COMBO HỘP BẤT NGỜ (MYSTERY FAST-FOOD BOX)
         ===================================================================== */}
      {activeTab === 'mystery-box' && (
        <section className="space-y-5">
          <div className="bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-xl">
                <h2 className="font-display font-extrabold text-xl sm:text-2xl">
                  🎁 Combo Hộp Bất Ngờ Pha Lê Xanh
                </h2>
                <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                  Khui hộp đồ ăn nhanh ngẫu nhiên để sưu tầm trọn bộ{' '}
                  <strong>{MYSTERY_FOOD_CATALOG.length} món thực đơn độc quyền</strong> và nhận ngay 3 loại tiền ảo (Dream · Candy · Star)!
                </p>
                <button
                  type="button"
                  onClick={handleOpenMysteryBox}
                  disabled={boxShaking}
                  className={`h-11 px-6 rounded-2xl text-sm inline-flex items-center gap-2 disabled:opacity-60 ${primaryActionBtnClass}`}
                >
                  <Gift className="w-4 h-4" />
                  <span>{boxShaking ? 'Đang lắc hộp pha lê...' : 'Khui Hộp Bất Ngờ Ngay! ✨'}</span>
                </button>
              </div>

              <div className="w-full md:w-80 rounded-3xl p-5 bg-gradient-to-br from-sky-50 via-white to-amber-50 border-2 border-sky-400 text-center space-y-2">
                <div className={`text-6xl leading-none ${boxShaking ? 'tbgm-cook-bounce' : ''}`}>
                  {lastMysteryDrop ? lastMysteryDrop.item.emoji : '🎁'}
                </div>
                {lastMysteryDrop ? (
                  <>
                    <div className="text-[11px] font-extrabold">
                      {lastMysteryDrop.item.rarity}{' '}
                      {lastMysteryDrop.isNew ? '· MỚI SƯU TẦM!' : '· ĐÃ SỞ HỮU'}
                    </div>
                    <div className="font-display font-extrabold text-base">
                      {lastMysteryDrop.item.name}
                    </div>
                    <p className="text-xs font-medium">{lastMysteryDrop.item.flavorNote}</p>
                    <div className="pt-1 flex justify-center">
                      <EarnedCurrencyStrip earned={lastMysteryDrop.earned} />
                    </div>
                  </>
                ) : (
                  <p className="text-xs font-semibold">
                    Bấm khui hộp để xem hôm nay anh nhận được siêu phẩm gì nha!
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-extrabold text-base">
                  📚 Bộ Sưu Tập Thực Đơn Pha Lê ({shopState.collectedMysteryIds.length}/
                  {MYSTERY_FOOD_CATALOG.length})
                </h3>
                <span className="text-xs font-extrabold">Đã khui: {shopState.mysteryOpenCount} hộp</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {MYSTERY_FOOD_CATALOG.map((item) => {
                  const owned = shopState.collectedMysteryIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-3 border text-center space-y-1 ${
                        owned
                          ? 'bg-sky-50 border-sky-400'
                          : 'bg-slate-100/80 border-dashed border-slate-400 opacity-75'
                      }`}
                    >
                      <div className="text-3xl">{owned ? item.emoji : '❓'}</div>
                      <div className="font-extrabold text-xs leading-snug">
                        {owned ? item.name : 'Món ăn bí ẩn'}
                      </div>
                      <div className="text-[10px] font-bold">{item.rarity}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 6: HÔM NAY ĂN GÌ? — VÒNG QUAY GÀ RÁN & PIZZA
         ===================================================================== */}
      {activeTab === 'food-wheel' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 flex flex-col items-center gap-4">
              <div className="text-center">
                <h2 className="font-display font-extrabold text-xl">🎡 Hôm Nay Ăn Gì?</h2>
                <p className="text-xs font-semibold">
                  Phân vân tối nay ăn gà rán hay pizza? Quay một vòng chốt món + nhận Dream · Candy · Star!
                </p>
              </div>

              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 text-2xl drop-shadow-sm select-none">
                  🔻
                </div>
                <svg
                  viewBox="0 0 200 200"
                  className="w-full h-full drop-shadow-md"
                  style={{
                    transform: `rotate(${wheelAngle}deg)`,
                    transition: wheelSpinning
                      ? 'transform 3s cubic-bezier(0.17, 0.88, 0.32, 1)'
                      : 'none',
                  }}
                >
                  {wheelItems.map((item, idx) => {
                    const total = wheelItems.length;
                    const startDeg = (idx * 360) / total - 90;
                    const endDeg = ((idx + 1) * 360) / total - 90;
                    const startRad = (startDeg * Math.PI) / 180;
                    const endRad = (endDeg * Math.PI) / 180;
                    const x1 = 100 + 94 * Math.cos(startRad);
                    const y1 = 100 + 94 * Math.sin(startRad);
                    const x2 = 100 + 94 * Math.cos(endRad);
                    const y2 = 100 + 94 * Math.sin(endRad);
                    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
                    const midRad = (((startDeg + endDeg) / 2) * Math.PI) / 180;
                    const tx = 100 + 62 * Math.cos(midRad);
                    const ty = 100 + 62 * Math.sin(midRad);
                    return (
                      <g key={item.id}>
                        <path
                          d={`M100,100 L${x1},${y1} A94,94 0 ${largeArc},1 ${x2},${y2} Z`}
                          fill={item.color}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <text
                          x={tx}
                          y={ty}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="16"
                        >
                          {item.emoji}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="100" cy="100" r="18" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
                  <text x="100" y="100" textAnchor="middle" dominantBaseline="central" fontSize="14">
                    💎
                  </text>
                </svg>
              </div>

              <button
                type="button"
                onClick={handleSpinWheel}
                disabled={wheelSpinning}
                className={`h-11 px-7 rounded-2xl text-sm inline-flex items-center gap-2 disabled:opacity-60 ${primaryActionBtnClass}`}
              >
                <RotateCw className={`w-4 h-4 ${wheelSpinning ? 'animate-spin' : ''}`} />
                <span>{wheelSpinning ? 'Đang quay món ngon...' : 'Quay Vòng Quay Ăn Gì!'}</span>
              </button>

              {wheelWinner && (
                <div className="w-full rounded-2xl p-4 bg-sky-50 border-2 border-sky-400 text-center space-y-2">
                  <div className="text-2xl">{wheelWinner.item.emoji}</div>
                  <div className="font-display font-extrabold text-base">
                    Chốt đơn: {wheelWinner.item.label}!
                  </div>
                  <p className="text-xs font-semibold">{wheelWinner.item.suggestion}</p>
                  <div className="flex justify-center">
                    <EarnedCurrencyStrip earned={wheelWinner.earned} exp={40} />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-4">
              <h3 className="font-display font-extrabold text-base">
                📝 Danh Sách Món Trên Vòng Quay ({wheelItems.length} ô)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {wheelItems.map((it) => (
                  <div
                    key={it.id}
                    className="rounded-2xl px-3 py-2 bg-white border border-sky-300 flex items-center gap-2 text-xs font-extrabold"
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-black/20"
                      style={{ backgroundColor: it.color }}
                    />
                    <span>{it.emoji}</span>
                    <span className="truncate">{it.label}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-sky-200 space-y-2">
                <div className="text-xs font-extrabold">
                  Thêm món anh đang thèm vào vòng quay (tối đa 6 món):
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customFoodInput}
                    onChange={(e) => setCustomFoodInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCustomWheelItem()}
                    placeholder="Ví dụ: Gà rán sốt bơ mật ong..."
                    className="flex-1 h-10 px-3.5 rounded-xl border border-sky-400 bg-white text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomWheelItem}
                    className={`h-10 px-4 rounded-xl text-xs inline-flex items-center gap-1 ${primaryActionBtnClass}`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Thêm</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 7: SHIPPER TỐC HÀNH (MIDNIGHT DELIVERY MINI-GAME)
         ===================================================================== */}
      {activeTab === 'delivery' && (
        <section className="bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
          <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-xl flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  <span>Shipper Tốc Hành Pha Lê Xanh</span>
                </h2>
                <p className="text-xs font-semibold">
                  Đóng đúng từng món khách gọi trước khi hết 18 giây để nhận Dream · Candy · Star &amp; Hóa Đơn Bí Ẩn!
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <span className="px-3 py-1.5 rounded-xl bg-sky-100 border border-sky-300">
                  🔥 Chuỗi: {shopState.deliveryStreak}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300">
                  🏆 Kỷ lục: {shopState.bestDeliveryStreak}
                </span>
              </div>
            </div>

            {!deliveryOrder ? (
              <div className="rounded-3xl p-7 text-center bg-sky-50 border border-sky-300 space-y-4">
                <div className="text-5xl">🛵🍗🍕</div>
                {deliveryFeedback && (
                  <div className="max-w-lg mx-auto rounded-2xl p-3.5 bg-white border border-sky-400 text-xs font-extrabold space-y-2">
                    <div>{deliveryFeedback.text}</div>
                    {deliveryFeedback.earned && (
                      <div className="flex justify-center">
                        <EarnedCurrencyStrip earned={deliveryFeedback.earned} exp={58} />
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={spawnDeliveryOrder}
                  className={`h-11 px-7 rounded-2xl text-sm ${primaryActionBtnClass}`}
                >
                  Nhận Đơn Đặt Hàng Mới! 🔔
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl p-4 bg-sky-50 border-2 border-sky-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="text-xs font-extrabold">
                      Đơn đặt từ: {deliveryOrder.guestEmoji} {deliveryOrder.guestName}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {deliveryOrder.items.map((it, i) => (
                        <span
                          key={`${it.id}-${i}`}
                          className="px-3 py-1.5 rounded-xl bg-white border border-sky-400 text-xs font-extrabold"
                        >
                          {it.emoji} {it.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-lg font-mono-num font-black shrink-0 px-3 py-1 rounded-xl bg-rose-100 border border-rose-400">
                    <Clock className="w-5 h-5" />
                    <span>{deliveryOrder.timeLeft}s</span>
                  </div>
                </div>

                <div className="text-xs font-extrabold">
                  Đã bỏ vào hộp ({packedIds.length}/{deliveryOrder.items.length}):{' '}
                  {packedIds
                    .map((id) => DELIVERY_MENU_POOL.find((x) => x.id === id)?.emoji || '')
                    .join(' ')}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {DELIVERY_MENU_POOL.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handlePackItem(item.id)}
                      className="p-4 rounded-2xl bg-white border-2 border-sky-300 hover:bg-sky-50 text-center space-y-1 cursor-pointer active:scale-95 transition-transform"
                    >
                      <div className="text-3xl">{item.emoji}</div>
                      <div className="font-extrabold text-xs">{item.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 8: TIỆC MUKBANG CÙNG NHÂN VẬT & LINH THÚ
         ===================================================================== */}
      {activeTab === 'mukbang' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bakery-card rounded-3xl p-4 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 space-y-3">
              <h3 className="font-display font-extrabold text-base">🧸 Chọn Bạn Ăn Chung Bàn</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {mukbangPartners.map((p) => {
                  const active = activePartner.id === p.id;
                  const hearts = shopState.mukbangAffection[p.id] || 0;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedPartnerId(p.id);
                        setMukbangBubble(
                          `“Chào anh! ${p.name} tới bàn tiệc Gà Rán Pha Lê Xanh rồi nè, hôm nay mình ăn gì đây?”`
                        );
                      }}
                      className={`w-full p-2.5 rounded-2xl border flex items-center gap-3 text-left cursor-pointer ${
                        active ? 'bg-sky-100 border-2 border-sky-600' : 'bg-white border-sky-300'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-sky-50 flex items-center justify-center text-xl shrink-0 border border-sky-300">
                        {p.avatar ? (
                          <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          p.emoji
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold text-xs truncate">{p.name}</div>
                        <div className="text-[10px] font-bold">
                          {p.role} · ❤️ {hearts}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-5">
              <div className="rounded-3xl p-5 bg-gradient-to-br from-sky-50 via-white to-pink-50 border border-sky-300 text-center space-y-3 relative overflow-hidden">
                {mukbangFloatEmoji && (
                  <span className="absolute top-3 right-6 text-3xl tbgm-cook-float-1 pointer-events-none">
                    {mukbangFloatEmoji}
                  </span>
                )}
                <div className="w-24 h-24 mx-auto rounded-3xl overflow-hidden border-4 border-sky-300 shadow-md bg-white flex items-center justify-center text-5xl">
                  {activePartner.avatar ? (
                    <img
                      src={activePartner.avatar}
                      alt={activePartner.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    activePartner.emoji
                  )}
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xl">{activePartner.name}</h2>
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold mt-0.5">
                    <Heart className="w-3.5 h-3.5 fill-rose-500" />
                    <span>Độ thân thiết tiệc ăn: {partnerAffection} điểm</span>
                  </div>
                </div>
                <div className="max-w-xl mx-auto rounded-2xl p-3.5 bg-white border border-sky-300 text-xs sm:text-sm font-bold leading-relaxed">
                  {mukbangBubble}
                </div>
                {mukbangLastReward && (
                  <div className="flex justify-center">
                    <EarnedCurrencyStrip earned={mukbangLastReward} />
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-extrabold">
                  🍗 Chọn món đút cho {activePartner.name} hoặc chọc ghẹo ăn mảnh (nhận Dream · Candy · Star):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {MUKBANG_FOODS.map((food) => (
                    <div
                      key={food.id}
                      className="rounded-2xl p-3 bg-white border border-sky-300 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{food.emoji}</span>
                        <div>
                          <div className="font-extrabold text-xs">{food.name}</div>
                          <div className="text-[10px] font-bold flex items-center gap-1">
                            <span>+{food.heartGain} ❤️ ·</span>
                            <KonpeitoIcon size="xs" />
                            <CandyIcon size="xs" />
                            <StarIcon size="xs" />
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleFeedPartner(food, false)}
                          className={`flex-1 h-8 rounded-xl text-[11px] ${primaryActionBtnClass}`}
                        >
                          Đút ăn 💖
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFeedPartner(food, true)}
                          className="h-8 px-2.5 rounded-xl text-[11px] font-extrabold bg-rose-100 border border-rose-400 cursor-pointer"
                          title="Trêu ăn mảnh để xem phản ứng dỗi siêu cưng!"
                        >
                          Ăn mảnh 😋
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 9: THẺ TÍCH TEM KHÁCH QUEN QUÁN ĂN ĐÊM
         ===================================================================== */}
      {activeTab === 'stamp-card' && (
        <section className="space-y-5">
          <div className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-sky-400">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-extrabold text-xl">
                    🎟️ Thẻ Tích Tem Khách Quen Pha Lê Xanh
                  </h2>
                  <p className="text-xs font-semibold">
                    Mỗi lần chiên gà, nướng pizza hoặc giao đơn thành công sẽ tự đóng 1 dấu mộc! Tổng tích lũy:{' '}
                    <strong>{totalEarnedStamps} dấu</strong> ({shopState.completedStampCards} thẻ đầy).
                  </p>
                </div>
                <div className="px-3.5 py-2 rounded-2xl bg-sky-200 border-2 border-sky-600 font-mono-num font-extrabold text-sm">
                  {shopState.stamps.length} / 10 ô hiện tại
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const stamp = shopState.stamps[idx];
                  return (
                    <div
                      key={idx}
                      className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-1 ${
                        stamp
                          ? 'bg-gradient-to-br from-sky-100 to-amber-100 border-sky-500 shadow-xs'
                          : 'bg-white border-dashed border-sky-400'
                      }`}
                    >
                      <span className="text-2xl sm:text-3xl">{stamp || '💎'}</span>
                      <span className="text-[10px] font-mono-num font-extrabold">#{idx + 1}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LOYALTY_MILESTONES.map((ms) => {
              const unlocked = totalEarnedStamps >= ms.stampsRequired;
              const claimed = shopState.claimedMilestones.includes(ms.id);
              return (
                <div
                  key={ms.id}
                  className="bakery-card rounded-3xl p-4 border border-sky-300"
                >
                  <div className="h-full rounded-2xl bg-white/88 border border-sky-200 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{ms.emoji}</span>
                        <span className="text-[11px] font-mono-num font-extrabold px-2 py-0.5 rounded-lg bg-sky-100 border border-sky-300">
                          {Math.min(totalEarnedStamps, ms.stampsRequired)}/{ms.stampsRequired} tem
                        </span>
                      </div>
                      <h3 className="font-display font-extrabold text-base">{ms.title}</h3>
                      <p className="text-xs font-medium">{ms.desc}</p>
                      <div className="text-xs font-extrabold flex items-center gap-1">
                        <span>🎁 Nhận</span>
                        <KonpeitoIcon size="xs" />
                        <CandyIcon size="xs" />
                        <StarIcon size="xs" />
                        <span>&amp; +{ms.rewardExp} EXP</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!unlocked || claimed}
                      onClick={() => handleClaimMilestone(ms.id)}
                      className={`h-10 rounded-2xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 ${
                        claimed
                          ? 'bg-emerald-100 border border-emerald-400'
                          : unlocked
                            ? primaryActionBtnClass
                            : 'bg-slate-200 border border-slate-400 opacity-65 cursor-not-allowed'
                      }`}
                    >
                      <Award className="w-4 h-4" />
                      <span>
                        {claimed
                          ? 'Đã nhận danh hiệu ✓'
                          : unlocked
                            ? 'Nhận danh hiệu ngay!'
                            : 'Chưa đủ tem'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 10: QUÁN GÀ RÁN 00:00 & HÓA ĐƠN BÍ ẨN TỪ THỰC KHÁCH LẠ
         ===================================================================== */}
      {activeTab === 'midnight-diner' && (
        <section className="space-y-5">
          <div className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-indigo-400 shadow-md">
            <div className="rounded-2xl bg-white/90 border border-indigo-300 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  <Moon className="w-4 h-4" />
                  <span>CA ĐÊM BÍ MẬT · QUÁN GÀ RÁN 00:00 (MIDNIGHT GHOST DINER)</span>
                </div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl">
                  🕯️ Thực Đơn Ăn Khuya Kinh Dị Dễ Thương
                </h2>
                <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                  Phục vụ những vị khách ma đáng yêu ghé quán sau nửa đêm để nhận trọn 3 loại tiền ảo (Dream · Candy · Star) &amp; một <strong>Tờ Hóa Đơn Bí Ẩn</strong> có lời tiên tri dưới vết dầu gà!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMidnightCursedMode(!midnightMode)}
                className={`h-10 px-4 rounded-2xl text-xs font-extrabold shrink-0 cursor-pointer border-2 ${
                  midnightMode
                    ? 'bg-indigo-200 border-indigo-600'
                    : 'bg-white border-indigo-400 hover:bg-indigo-50'
                }`}
              >
                {midnightMode ? '🕯️ Đang bật không khí 00:00' : '🌙 Bật không khí 00:00 toàn web'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {MIDNIGHT_GHOST_MENU.map((dish) => (
              <article
                key={dish.id}
                className="bakery-card rounded-3xl p-3.5 sm:p-4 border-2 border-indigo-400 shadow-sm"
              >
                <div className="h-full rounded-2xl bg-white/90 border border-indigo-200 p-4 flex flex-col justify-between gap-3.5">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-100 border border-indigo-400 flex items-center justify-center text-2xl shrink-0">
                        {dish.emoji}
                      </div>
                      <div>
                        <div className="text-[11px] font-extrabold">
                          Khách: {dish.guestEmoji} {dish.guestName}
                        </div>
                        <h3 className="font-display font-extrabold text-base leading-snug">
                          {dish.name}
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs italic font-semibold bg-indigo-50 rounded-xl p-2.5 border border-indigo-200">
                      {dish.cravingLine}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {dish.ingredients.map((ing) => (
                        <span
                          key={ing}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-sky-50 border border-indigo-300"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                    <div className="text-[11px] font-extrabold">
                      ✨ Hiệu ứng đêm: {dish.spookyEffect}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCookingSession({
                        mode: 'midnight',
                        dishName: dish.name,
                        dishEmoji: dish.emoji,
                        rewardCoins: dish.rewardCoins,
                        rewardExp: dish.rewardExp,
                        note: `${dish.guestEmoji} ${dish.guestName} đã để lại một tờ Hóa Đơn Bí Ẩn trên bàn!`,
                      })
                    }
                    className={`w-full h-10 rounded-2xl text-xs inline-flex items-center justify-center gap-1.5 ${primaryActionBtnClass}`}
                  >
                    <span>🕯️ Phục vụ nhận</span>
                    <KonpeitoIcon size="xs" />
                    <CandyIcon size="xs" />
                    <StarIcon size="xs" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Mysterious Receipts Archive */}
          <div className="bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
            <div className="rounded-2xl bg-white/88 border border-sky-200 p-4 sm:p-5 space-y-3">
              <h3 className="font-display font-extrabold text-base flex items-center gap-2">
                <ScrollText className="w-4 h-4" />
                <span>🧾 Lưu Trữ Hóa Đơn Bí Ẩn Từ Thực Khách ({shopState.receipts.length})</span>
              </h3>
              {shopState.receipts.length === 0 ? (
                <p className="text-xs font-semibold">
                  Chưa có hóa đơn nào — hãy chiên một món gà, giao 1 đơn Shipper hoặc phục vụ khách đêm 00:00 để nhận lời nhắn bí ẩn đầu tiên nha anh!
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {shopState.receipts.slice(0, 12).map((rcp) => (
                    <div
                      key={rcp.id}
                      className={`rounded-2xl p-3.5 border space-y-1.5 ${
                        rcp.isMidnight
                          ? 'bg-indigo-50 border-indigo-400'
                          : 'bg-amber-50 border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                        <span>
                          {rcp.isMidnight ? '🕯️' : '🧾'} {rcp.orderTitle}
                        </span>
                        <span>{rcp.guestName}</span>
                      </div>
                      <p className="text-xs font-medium leading-relaxed">{rcp.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB: SỔ TAY CÔNG THỨC (30 MÓN GÀ RÁN, PIZZA & SỐT CHẤM)
         ===================================================================== */}
      {activeTab === 'recipe-book' && (
        <Suspense
          fallback={
            <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold tbgm-permanent-black">
              📖 Đang mở Sổ Tay Công Thức Tiệm Gà Rán...
            </div>
          }
        >
          <CrystalRecipeBookPanel onStartCooking={(s) => setCookingSession(s)} />
        </Suspense>
      )}

      {/* =====================================================================
          TAB 11: 12 MINIGAME TIỆM GÀ RÁN PHA LÊ XANH
         ===================================================================== */}
      {activeTab === 'minigames' && (
        <Suspense
          fallback={
            <div className="bakery-card rounded-3xl p-8 text-center text-sm font-bold tbgm-permanent-black">
              🎮 Đang mở 12 Minigame Tiệm Gà Rán...
            </div>
          }
        >
          <ChickenShopMinigamesPanel />
        </Suspense>
      )}

      {/* Footer Note */}
      <section className="bakery-card rounded-3xl p-3.5 border border-sky-300">
        <div className="rounded-2xl bg-white/88 border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-extrabold">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4" />
            <span>Tiệm Gà Rán Pha Lê Xanh mở cửa 24/7 — Nấu ăn, quay món &amp; nhận Dream · Candy · Star!</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-amber-400" />
            <span>Chất lượng Pha Lê 5 Sao</span>
          </div>
        </div>
      </section>

      {/* Cute Sweet Cooking Stage Modal */}
      <CrystalCookingStageModal
        session={cookingSession}
        onComplete={handleCookingComplete}
        onClose={() => setCookingSession(null)}
      />
    </div>
  );
};
