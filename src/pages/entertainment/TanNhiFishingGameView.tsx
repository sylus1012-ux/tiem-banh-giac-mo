import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  Backpack,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Coins,
  Fish,
  Heart,
  MapPin,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { bakeryAudio } from '../../utils/helpers';
import { hexToHsl, hexToRgb, hslToHex, normalizeHex } from '../../utils/colorTheme';
import {
  BAIT_SHOP,
  FISH_CATALOG,
  FISHING_REGION_TABS,
  FISHING_SPOTS,
  ROD_SHOP,
  type BaitCategory,
  type BaitDef,
  type FishingRarity,
  type FishingRegionId,
  type FishingSpotDef,
  type RodDef,
} from '../../data/smokyFishingCatalog';

export type { FishingRarity };

interface CaughtEntry {
  uid: string;
  itemId: string;
  name: string;
  emoji: string;
  rarity: FishingRarity;
  weightKg: number;
  sellValue: number;
  isFavorite: boolean;
  caughtAt: number;
  spotName?: string;
}

export interface TanNhiFishingGameViewProps {
  onFishCaughtForQuest?: (entry: {
    id: string;
    name: string;
    emoji: string;
    rarity: FishingRarity;
    sellValue: number;
  }) => void;
}

const DEFAULT_LAKE_HEX = '#7e67a8';

const RARITY_META: Record<
  FishingRarity,
  {
    label: string;
    order: number;
    textClass: string;
    borderClass: string;
    surfaceClass: string;
  }
> = {
  trash: {
    label: 'Rác',
    order: 0,
    textClass: 'text-slate-300',
    borderClass: 'border-slate-400/30',
    surfaceClass: 'bg-slate-900/35',
  },
  common: {
    label: 'Thường',
    order: 1,
    textClass: 'text-[#d8e6e3]',
    borderClass: 'border-[#cbd5e1]/35',
    surfaceClass: 'bg-[#2c253a]/40',
  },
  epic: {
    label: 'Epic',
    order: 2,
    textClass: 'text-[#c9b3ff]',
    borderClass: 'border-[#b99aff]/45',
    surfaceClass: 'bg-[#3b2c59]/45',
  },
  legendary: {
    label: 'Huyền Thoại',
    order: 3,
    textClass: 'text-[#9ee8d8]',
    borderClass: 'border-[#8be0ce]/55',
    surfaceClass: 'bg-[#1f3b3b]/45',
  },
  mythic: {
    label: 'Vĩ Đại',
    order: 4,
    textClass: 'text-[#f8e7b0]',
    borderClass: 'border-[#e8d59a]/65',
    surfaceClass: 'bg-gradient-to-br from-[#41315c]/55 to-[#214240]/55',
  },
};

type CastPhase = 'idle' | 'waiting' | 'biting' | 'reeling';
type GameTab = 'lake' | 'shop' | 'backpack';

const SESSION_STORAGE_KEY = 'tbgm_tannhi_fishing_session_v1';

interface SavedSessionData {
  money: number;
  ownedRodIds: string[];
  equippedRodId: string;
  baitUses: Record<string, number>;
  selectedBaitId: string | null;
  backpack: CaughtEntry[];
  totalCaught: number;
  selectedSpotId: string;
  lakeHex: string;
  autoRandomColor: boolean;
  autoColorSpeedMs: number;
}

function loadSession(): SavedSessionData {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<SavedSessionData>;
      const validRodIds = new Set(ROD_SHOP.map((r) => r.id));
      const validBaitIds = new Set(BAIT_SHOP.map((b) => b.id));
      const validSpotIds = new Set(FISHING_SPOTS.map((s) => s.id));

      const ownedRodIds =
        Array.isArray(p.ownedRodIds) && p.ownedRodIds.length > 0
          ? Array.from(new Set(['rod-bamboo', ...p.ownedRodIds.filter((id) => validRodIds.has(id))]))
          : ['rod-bamboo'];

      const equippedRodId =
        typeof p.equippedRodId === 'string' && ownedRodIds.includes(p.equippedRodId)
          ? p.equippedRodId
          : 'rod-bamboo';

      const cleanedBaitUses: Record<string, number> = {};
      if (p.baitUses && typeof p.baitUses === 'object') {
        for (const [k, v] of Object.entries(p.baitUses)) {
          const num = Math.max(0, Number(v) || 0);
          if (num <= 0) continue;
          if (validBaitIds.has(k)) {
            cleanedBaitUses[k] = num;
          } else if (k === 'bait-worm') {
            cleanedBaitUses['bait-f-strawberry'] = (cleanedBaitUses['bait-f-strawberry'] || 0) + num;
          } else if (k === 'bait-petal') {
            cleanedBaitUses['bait-f-grape'] = (cleanedBaitUses['bait-f-grape'] || 0) + num;
          } else if (k === 'bait-silver') {
            cleanedBaitUses['bait-f-blueberry'] = (cleanedBaitUses['bait-f-blueberry'] || 0) + num;
          } else if (k === 'bait-jade-serpent') {
            cleanedBaitUses['bait-f-olive'] = (cleanedBaitUses['bait-f-olive'] || 0) + num;
          }
        }
      }

      const selectedBaitId =
        typeof p.selectedBaitId === 'string' && validBaitIds.has(p.selectedBaitId)
          ? p.selectedBaitId
          : null;

      const selectedSpotId =
        typeof p.selectedSpotId === 'string' && validSpotIds.has(p.selectedSpotId)
          ? p.selectedSpotId
          : FISHING_SPOTS[0].id;

      const lakeHex =
        typeof p.lakeHex === 'string' && normalizeHex(p.lakeHex)
          ? (normalizeHex(p.lakeHex) as string)
          : DEFAULT_LAKE_HEX;

      return {
        money: Math.max(0, Number(p.money) || 60),
        ownedRodIds,
        equippedRodId,
        baitUses: cleanedBaitUses,
        selectedBaitId,
        backpack: Array.isArray(p.backpack) ? p.backpack : [],
        totalCaught: Math.max(0, Number(p.totalCaught) || 0),
        selectedSpotId,
        lakeHex,
        autoRandomColor: typeof p.autoRandomColor === 'boolean' ? p.autoRandomColor : true,
        autoColorSpeedMs:
          typeof p.autoColorSpeedMs === 'number' && p.autoColorSpeedMs >= 800 && p.autoColorSpeedMs <= 8000
            ? p.autoColorSpeedMs
            : 2400,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    money: 60,
    ownedRodIds: ['rod-bamboo'],
    equippedRodId: 'rod-bamboo',
    baitUses: { 'bait-f-strawberry': 2, 'bait-v-carrot': 2 },
    selectedBaitId: null,
    backpack: [],
    totalCaught: 0,
    selectedSpotId: FISHING_SPOTS[0].id,
    lakeHex: DEFAULT_LAKE_HEX,
    autoRandomColor: true,
    autoColorSpeedMs: 2400,
  };
}

function rgbaFromHex(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function generateNextRandomLakeHex(prevHex: string): string {
  const prev = hexToHsl(prevHex);
  const hueJump = 38 + Math.floor(Math.random() * 145);
  const h = (prev.h + hueJump) % 360;
  const s = 48 + Math.floor(Math.random() * 38);
  const l = 46 + Math.floor(Math.random() * 16);
  return hslToHex(h, s, l);
}

interface LakeDynamicPalette {
  h: number;
  s: number;
  l: number;
  baseHex: string;
  accentLight: string;
  accentAlt: string;
  silverHex: string;
  frameBg: string;
  frameBorder: string;
  lakeCanvasBg: string;
  blob1Bg: string;
  blob2Bg: string;
  blob3Bg: string;
  moonGlowBg: string;
  bobberIdle: string;
  bobberBite: string;
}

function deriveLakePalette(hex: string): LakeDynamicPalette {
  const safeHex = normalizeHex(hex) || DEFAULT_LAKE_HEX;
  const { h, s, l } = hexToHsl(safeHex);
  const sat = Math.max(24, Math.min(92, s));
  const hAnalog = (h + 26) % 360;
  const hComp = (h + 150) % 360;
  const hTriad = (h + 215) % 360;

  const deep1 = hslToHex(h, Math.min(58, sat), 17);
  const deep2 = hslToHex(hAnalog, Math.min(54, sat), 22);
  const deep3 = hslToHex(hComp, Math.min(50, sat), 16);

  const lakeTop = hslToHex(h, Math.min(62, sat), 21);
  const lakeMid = hslToHex(hAnalog, Math.min(64, sat), 25);
  const lakeBottom = hslToHex(hComp, Math.min(56, sat), 15);

  const accentLight = hslToHex(h, Math.min(90, Math.max(42, sat)), 78);
  const accentAlt = hslToHex(hComp, Math.min(84, Math.max(46, sat)), 77);
  const accentTriad = hslToHex(hTriad, Math.min(80, Math.max(40, sat)), 74);
  const silverHex = '#dbe4f0';

  return {
    h,
    s: sat,
    l,
    baseHex: safeHex,
    accentLight,
    accentAlt,
    silverHex,
    frameBg: `linear-gradient(135deg, ${rgbaFromHex(deep1, 0.84)} 0%, ${rgbaFromHex(deep2, 0.78)} 52%, ${rgbaFromHex(deep3, 0.84)} 100%)`,
    frameBorder: rgbaFromHex(accentLight, 0.38),
    lakeCanvasBg: `linear-gradient(180deg, ${rgbaFromHex(lakeTop, 0.8)} 0%, ${rgbaFromHex(lakeMid, 0.76)} 52%, ${rgbaFromHex(lakeBottom, 0.88)} 100%)`,
    blob1Bg: `radial-gradient(circle, ${rgbaFromHex(accentAlt, 0.56)} 0%, ${rgbaFromHex(safeHex, 0.36)} 55%, transparent 78%)`,
    blob2Bg: `radial-gradient(circle, ${rgbaFromHex(silverHex, 0.42)} 0%, ${rgbaFromHex(accentLight, 0.44)} 52%, transparent 76%)`,
    blob3Bg: `radial-gradient(circle, ${rgbaFromHex(accentTriad, 0.46)} 0%, ${rgbaFromHex(safeHex, 0.34)} 60%, transparent 80%)`,
    moonGlowBg: `radial-gradient(circle, rgba(240,248,255,0.86) 0%, ${rgbaFromHex(accentAlt, 0.42)} 55%, transparent 80%)`,
    bobberIdle: accentLight,
    bobberBite: accentAlt,
  };
}

/**
 * Slender winding serpent SVG frame ornament synced dynamically with the live lake color.
 */
const SerpentBorderFrame: React.FC<{
  primaryHex: string;
  accentHex: string;
  silverHex: string;
}> = ({ primaryHex, accentHex, silverHex }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1000 620"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 w-full h-full z-10"
  >
    <defs>
      <linearGradient id="serpentStrokeMain" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={accentHex} stopOpacity="0.88" />
        <stop offset="35%" stopColor={silverHex} stopOpacity="0.92" />
        <stop offset="70%" stopColor={primaryHex} stopOpacity="0.85" />
        <stop offset="100%" stopColor={accentHex} stopOpacity="0.88" />
      </linearGradient>
      <linearGradient id="serpentStrokeSoft" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={silverHex} stopOpacity="0.45" />
        <stop offset="50%" stopColor={accentHex} stopOpacity="0.38" />
        <stop offset="100%" stopColor={primaryHex} stopOpacity="0.48" />
      </linearGradient>
    </defs>

    <rect
      x="10"
      y="10"
      width="980"
      height="600"
      rx="26"
      fill="none"
      stroke="url(#serpentStrokeSoft)"
      strokeWidth="1"
    />

    <path
      d="M 44 14 Q 140 4, 240 15 T 440 13 T 640 15 T 840 12 Q 920 10, 964 20 Q 988 26, 988 54"
      fill="none"
      stroke="url(#serpentStrokeMain)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M 988 54 Q 995 160, 986 270 T 989 480 Q 990 555, 978 588 Q 970 606, 940 607"
      fill="none"
      stroke="url(#serpentStrokeMain)"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M 940 607 Q 830 615, 720 605 T 500 608 T 280 605 T 76 607 Q 24 607, 14 584 Q 10 568, 12 536"
      fill="none"
      stroke="url(#serpentStrokeMain)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M 12 536 Q 5 420, 14 310 T 11 115 Q 11 55, 22 30"
      fill="none"
      stroke="url(#serpentStrokeMain)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeDasharray="6 4 14 3"
    />

    <path
      d="M 22 30 Q 28 14, 46 14 Q 36 22, 22 30 Z"
      fill={accentHex}
      fillOpacity="0.88"
      stroke={silverHex}
      strokeWidth="0.9"
    />
    <circle cx="34" cy="19" r="1.7" fill="#1e182c" />
    <circle cx="964" cy="20" r="2.2" fill={silverHex} fillOpacity="0.72" />
    <circle cx="24" cy="596" r="2" fill={accentHex} fillOpacity="0.72" />
  </svg>
);

export const TanNhiFishingGameView: React.FC<TanNhiFishingGameViewProps> = ({
  onFishCaughtForQuest,
}) => {
  const initial = useMemo(() => loadSession(), []);

  const [money, setMoney] = useState<number>(initial.money);
  const [ownedRodIds, setOwnedRodIds] = useState<string[]>(initial.ownedRodIds);
  const [equippedRodId, setEquippedRodId] = useState<string>(initial.equippedRodId);
  const [baitUses, setBaitUses] = useState<Record<string, number>>(initial.baitUses);
  const [selectedBaitId, setSelectedBaitId] = useState<string | null>(initial.selectedBaitId);
  const [backpack, setBackpack] = useState<CaughtEntry[]>(initial.backpack);
  const [totalCaught, setTotalCaught] = useState<number>(initial.totalCaught);

  // 40 Fishing Spots State
  const [selectedSpotId, setSelectedSpotId] = useState<string>(initial.selectedSpotId);
  const [showSpotPicker, setShowSpotPicker] = useState<boolean>(false);
  const [spotRegionFilter, setSpotRegionFilter] = useState<'all' | FishingRegionId>('all');
  const [spotSearch, setSpotSearch] = useState<string>('');

  // Unlimited + Continuous Auto Random Lake Color State
  const [lakeHex, setLakeHex] = useState<string>(initial.lakeHex);
  const [autoRandomColor, setAutoRandomColor] = useState<boolean>(initial.autoRandomColor);
  const [autoColorSpeedMs, setAutoColorSpeedMs] = useState<number>(initial.autoColorSpeedMs);
  const [showColorPanel, setShowColorPanel] = useState<boolean>(false);

  // Navigation & Shop Filters
  const [activeTab, setActiveTab] = useState<GameTab>('lake');
  const [shopSubTab, setShopSubTab] = useState<'rods' | 'baits'>('rods');
  const [rodFilter, setRodFilter] = useState<'all' | 'owned' | 'affordable'>('all');
  const [baitCategoryFilter, setBaitCategoryFilter] = useState<'all' | BaitCategory | 'owned'>('all');
  const [bagFilter, setBagFilter] = useState<'all' | 'favorite' | FishingRarity>('all');

  const [castPhase, setCastPhase] = useState<CastPhase>('idle');
  const [statusMessage, setStatusMessage] = useState<string>(
    'Thả cần xuống mặt hồ để bắt đầu buổi câu cá thư giãn.'
  );
  const [lastCatch, setLastCatch] = useState<CaughtEntry | null>(null);
  const [noticeBanner, setNoticeBanner] = useState<{ text: string; tone: 'jade' | 'silver' | 'warn' } | null>(null);

  const waitTimerRef = useRef<number | null>(null);
  const missTimerRef = useRef<number | null>(null);
  const reelTimerRef = useRef<number | null>(null);

  // Continuous random lake color loop (runs smoothly whenever enabled)
  useEffect(() => {
    if (!autoRandomColor) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setLakeHex((prev) => generateNextRandomLakeHex(prev));
    }, autoColorSpeedMs);
    return () => window.clearInterval(id);
  }, [autoRandomColor, autoColorSpeedMs]);

  const lakePalette = useMemo(() => deriveLakePalette(lakeHex), [lakeHex]);

  // Persist smoothly in sessionStorage (zero backend DB needed)
  useEffect(() => {
    try {
      const payload: SavedSessionData = {
        money,
        ownedRodIds,
        equippedRodId,
        baitUses,
        selectedBaitId,
        backpack,
        totalCaught,
        selectedSpotId,
        lakeHex,
        autoRandomColor,
        autoColorSpeedMs,
      };
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [
    money,
    ownedRodIds,
    equippedRodId,
    baitUses,
    selectedBaitId,
    backpack,
    totalCaught,
    selectedSpotId,
    lakeHex,
    autoRandomColor,
    autoColorSpeedMs,
  ]);

  const clearTimers = useCallback(() => {
    if (waitTimerRef.current) {
      window.clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (missTimerRef.current) {
      window.clearTimeout(missTimerRef.current);
      missTimerRef.current = null;
    }
    if (reelTimerRef.current) {
      window.clearTimeout(reelTimerRef.current);
      reelTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const activeSpot = useMemo(
    () => FISHING_SPOTS.find((s) => s.id === selectedSpotId) || FISHING_SPOTS[0],
    [selectedSpotId]
  );

  const equippedRod = useMemo(
    () => ROD_SHOP.find((r) => r.id === equippedRodId) || ROD_SHOP[0],
    [equippedRodId]
  );

  const activeBait = useMemo(() => {
    if (!selectedBaitId) return null;
    if ((baitUses[selectedBaitId] || 0) <= 0) return null;
    return BAIT_SHOP.find((b) => b.id === selectedBaitId) || null;
  }, [baitUses, selectedBaitId]);

  const showNotice = useCallback((text: string, tone: 'jade' | 'silver' | 'warn' = 'jade') => {
    setNoticeBanner({ text, tone });
  }, []);

  const handleSelectSpot = useCallback(
    (spot: FishingSpotDef) => {
      if (castPhase !== 'idle') {
        clearTimers();
        setCastPhase('idle');
      }
      setSelectedSpotId(spot.id);
      if (!autoRandomColor) {
        setLakeHex(spot.defaultHex);
      }
      setStatusMessage(
        `Đã chuyển sang #${spot.index} ${spot.emoji} ${spot.name} (+${spot.valueBonusPct}% thưởng $). Thả cần ngay nhé!`
      );
      bakeryAudio.playChime(587.33);
    },
    [autoRandomColor, castPhase, clearTimers]
  );

  const handleStepSpot = useCallback(
    (delta: number) => {
      const idx = FISHING_SPOTS.findIndex((s) => s.id === activeSpot.id);
      const nextIdx = (idx + delta + FISHING_SPOTS.length) % FISHING_SPOTS.length;
      handleSelectSpot(FISHING_SPOTS[nextIdx]);
    },
    [activeSpot.id, handleSelectSpot]
  );

  const handleRandomSpot = useCallback(() => {
    const others = FISHING_SPOTS.filter((s) => s.id !== activeSpot.id);
    const picked = others[Math.floor(Math.random() * others.length)] || FISHING_SPOTS[0];
    handleSelectSpot(picked);
  }, [activeSpot.id, handleSelectSpot]);

  const rollCatch = useCallback(
    (rod: RodDef, bait: BaitDef | null, spot: FishingSpotDef): CaughtEntry => {
      let wTrash = 18;
      let wCommon = 52;
      let wEpic = 21;
      let wLegendary = 7.2;
      let wMythic = 1.8;

      const totalTrashRed = Math.min(
        0.97,
        rod.trashReduction + (bait?.trashReduction || 0) * 0.55 + spot.trashReduction * 0.45
      );
      wTrash = Math.max(0.5, wTrash * (1 - totalTrashRed));

      const combinedRare = rod.rareBonus + spot.rareBonus * 0.65;
      wEpic += combinedRare * 13 + (bait?.epicBoost || 0) * 28;
      wLegendary += combinedRare * 10.5 + (bait?.legendaryBoost || 0) * 26;
      wMythic += combinedRare * 5.2 + (bait?.mythicBoost || 0) * 18;

      const totalW = wTrash + wCommon + wEpic + wLegendary + wMythic;
      const r = Math.random() * totalW;

      let chosenRarity: FishingRarity = 'common';
      if (r < wTrash) chosenRarity = 'trash';
      else if (r < wTrash + wCommon) chosenRarity = 'common';
      else if (r < wTrash + wCommon + wEpic) chosenRarity = 'epic';
      else if (r < wTrash + wCommon + wEpic + wLegendary) chosenRarity = 'legendary';
      else chosenRarity = 'mythic';

      const pool = FISH_CATALOG.filter((f) => f.rarity === chosenRarity);
      const picked = pool[Math.floor(Math.random() * pool.length)] || FISH_CATALOG[0];

      const weightKg = Number(
        (picked.minKg + Math.random() * Math.max(0.1, picked.maxKg - picked.minKg)).toFixed(2)
      );
      const sizeRatio =
        picked.maxKg > picked.minKg
          ? (weightKg - picked.minKg) / (picked.maxKg - picked.minKg)
          : 0.5;
      const weightMult = 0.9 + sizeRatio * 0.28;
      const valueMult = 1 + (rod.valueBonusPct + spot.valueBonusPct) / 100;
      const sellValue =
        picked.baseValue === 0
          ? 0
          : Math.max(1, Math.round(picked.baseValue * weightMult * (picked.rarity === 'trash' ? 1 : valueMult)));

      return {
        uid: `catch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        itemId: picked.id,
        name: picked.name,
        emoji: picked.emoji,
        rarity: picked.rarity,
        weightKg,
        sellValue,
        isFavorite: false,
        caughtAt: Date.now(),
        spotName: spot.name,
      };
    },
    []
  );

  // Step 1: Cast line
  const handleCastLine = useCallback(() => {
    clearTimers();
    setNoticeBanner(null);

    const usedBait = activeBait;
    if (usedBait) {
      setBaitUses((prev) => {
        const nextCount = Math.max(0, (prev[usedBait.id] || 0) - 1);
        if (nextCount === 0 && selectedBaitId === usedBait.id) {
          setSelectedBaitId(null);
        }
        return { ...prev, [usedBait.id]: nextCount };
      });
    }

    setCastPhase('waiting');
    setStatusMessage(
      usedBait
        ? `Đã thả cần tại ${activeSpot.name} cùng ${usedBait.emoji} ${usedBait.name}... Chờ phao động tĩnh!`
        : `Phao đã chạm mặt nước ${activeSpot.name}... Quan sát sóng nước và chờ cá cắn câu!`
    );
    bakeryAudio.playChime(440);

    const waitMs = Math.round((1250 + Math.random() * 1850) * equippedRod.waitSpeedMult);
    waitTimerRef.current = window.setTimeout(() => {
      setCastPhase('biting');
      setStatusMessage('Phao chìm mạnh! Cá đang cắn câu — bấm KÉO CÁ NGAY!');
      bakeryAudio.playChime(784);

      const biteWindowMs = 2400 + equippedRod.biteWindowBonusMs;
      missTimerRef.current = window.setTimeout(() => {
        setCastPhase('idle');
        setStatusMessage('Cá đã tuột khỏi lưỡi câu! Thả cần lại để thử vận may nhé.');
        showNotice('Chậm tay mất một nhịp — cá vừa lặn xuống đáy hồ!', 'warn');
      }, biteWindowMs);
    }, waitMs);
  }, [activeBait, activeSpot.name, clearTimers, equippedRod, selectedBaitId, showNotice]);

  // Step 2/3: Reel in
  const handleReelAction = useCallback(() => {
    if (castPhase === 'idle') {
      handleCastLine();
      return;
    }

    if (castPhase === 'waiting') {
      clearTimers();
      setCastPhase('idle');
      setStatusMessage('Kéo hơi sớm rồi — cá chưa kịp cắn câu! Thả cần lại nhé.');
      showNotice('Phao chưa chìm, hãy đợi sóng nước gợn mạnh rồi kéo!', 'warn');
      return;
    }

    if (castPhase === 'biting') {
      clearTimers();
      setCastPhase('reeling');
      setStatusMessage('Đang kéo cá lên bờ...');
      bakeryAudio.playChime(932.33);

      const caught = rollCatch(equippedRod, activeBait, activeSpot);
      reelTimerRef.current = window.setTimeout(() => {
        setBackpack((prev) => [caught, ...prev]);
        setTotalCaught((c) => c + 1);
        setLastCatch(caught);
        setCastPhase('idle');

        const meta = RARITY_META[caught.rarity];
        setStatusMessage(
          caught.rarity === 'trash'
            ? `Vớt được ${caught.emoji} ${caught.name} (${meta.label} · $${caught.sellValue}) — đã cất vào Balo.`
            : `Câu trúng ${caught.emoji} ${caught.name} [${meta.label}] (${caught.weightKg} kg · $${caught.sellValue}) tại ${activeSpot.name}!`
        );

        if (caught.rarity === 'mythic' || caught.rarity === 'legendary') {
          bakeryAudio.playChime(1046.5);
        }

        if (onFishCaughtForQuest) {
          onFishCaughtForQuest({
            id: caught.itemId,
            name: caught.name,
            emoji: caught.emoji,
            rarity: caught.rarity,
            sellValue: caught.sellValue,
          });
        }
      }, 360);
    }
  }, [
    activeBait,
    activeSpot,
    castPhase,
    clearTimers,
    equippedRod,
    handleCastLine,
    onFishCaughtForQuest,
    rollCatch,
    showNotice,
  ]);

  // Quick actions on backpack & lastCatch
  const handleToggleFavorite = useCallback((uid: string) => {
    setBackpack((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, isFavorite: !item.isFavorite } : item))
    );
    setLastCatch((prev) => (prev && prev.uid === uid ? { ...prev, isFavorite: !prev.isFavorite } : prev));
  }, []);

  const handleSellSingle = useCallback(
    (uid: string) => {
      const target = backpack.find((b) => b.uid === uid);
      if (!target) return;
      if (target.isFavorite) {
        showNotice(
          `${target.emoji} ${target.name} đang được đánh dấu Yêu thích — bỏ tim trước nếu muốn bán lẻ nhé!`,
          'warn'
        );
        return;
      }
      setBackpack((prev) => prev.filter((b) => b.uid !== uid));
      setMoney((m) => m + target.sellValue);
      setLastCatch((prev) => (prev && prev.uid === uid ? null : prev));
      bakeryAudio.playChime(659.25);
      showNotice(`Đã bán ${target.emoji} ${target.name} và nhận +$${target.sellValue}!`, 'jade');
    },
    [backpack, showNotice]
  );

  const handleSellAllNonFavorite = useCallback(() => {
    if (backpack.length === 0) {
      showNotice('Balo đang trống — hãy thả cần câu thêm cá nhé!', 'silver');
      return;
    }

    const favoritesKept = backpack.filter((item) => item.isFavorite);
    const toSell = backpack.filter((item) => !item.isFavorite);

    if (toSell.length === 0) {
      showNotice(
        `Không bán con nào — toàn bộ ${favoritesKept.length} con cá Yêu thích đã được giữ lại an toàn!`,
        'warn'
      );
      return;
    }

    const earned = toSell.reduce((sum, item) => sum + item.sellValue, 0);
    setBackpack(favoritesKept);
    setMoney((m) => m + earned);
    setLastCatch((prev) => (prev && !prev.isFavorite ? null : prev));
    bakeryAudio.playChime(880);

    if (favoritesKept.length > 0) {
      showNotice(
        `Đã bán ${toSell.length} vật phẩm nhận +$${earned.toLocaleString()} · Giữ lại an toàn ${favoritesKept.length} con cá Yêu thích!`,
        'jade'
      );
    } else {
      showNotice(`Đã bán toàn bộ ${toSell.length} vật phẩm trong giỏ và nhận +$${earned.toLocaleString()}!`, 'jade');
    }
  }, [backpack, showNotice]);

  // Shop actions
  const handleBuyOrEquipRod = useCallback(
    (rod: RodDef) => {
      const owned = ownedRodIds.includes(rod.id);
      if (owned) {
        setEquippedRodId(rod.id);
        bakeryAudio.playChime(700);
        showNotice(`Đã trang bị ${rod.emoji} ${rod.name}!`, 'jade');
        return;
      }
      if (money < rod.price) {
        showNotice(`Chưa đủ tiền $ (cần $${rod.price.toLocaleString()}, hiện có $${money.toLocaleString()}).`, 'warn');
        return;
      }
      setMoney((m) => m - rod.price);
      setOwnedRodIds((prev) => [...prev, rod.id]);
      setEquippedRodId(rod.id);
      bakeryAudio.playChime(987.77);
      showNotice(`Mua và trang bị thành công ${rod.emoji} ${rod.name}!`, 'jade');
    },
    [money, ownedRodIds, showNotice]
  );

  const handleBuyBait = useCallback(
    (bait: BaitDef) => {
      if (money < bait.packPrice) {
        showNotice(
          `Chưa đủ tiền $ để mua ${bait.name} (cần $${bait.packPrice}, hiện có $${money.toLocaleString()}).`,
          'warn'
        );
        return;
      }
      setMoney((m) => m - bait.packPrice);
      setBaitUses((prev) => ({
        ...prev,
        [bait.id]: (prev[bait.id] || 0) + bait.packUses,
      }));
      setSelectedBaitId(bait.id);
      bakeryAudio.playChime(784);
      showNotice(`Đã mua +${bait.packUses} lượt ${bait.emoji} ${bait.name} và tự động gắn mồi!`, 'jade');
    },
    [money, showNotice]
  );

  const sellableStats = useMemo(() => {
    const sellable = backpack.filter((b) => !b.isFavorite);
    const favCount = backpack.length - sellable.length;
    const totalVal = sellable.reduce((s, b) => s + b.sellValue, 0);
    return { sellableCount: sellable.length, favCount, totalVal };
  }, [backpack]);

  const filteredBackpack = useMemo(() => {
    return backpack.filter((item) => {
      if (bagFilter === 'all') return true;
      if (bagFilter === 'favorite') return item.isFavorite;
      return item.rarity === bagFilter;
    });
  }, [backpack, bagFilter]);

  const filteredSpots = useMemo(() => {
    const q = spotSearch.trim().toLowerCase();
    return FISHING_SPOTS.filter((s) => {
      if (spotRegionFilter !== 'all' && s.region !== spotRegionFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.regionLabel.toLowerCase().includes(q) ||
        String(s.index).includes(q)
      );
    });
  }, [spotRegionFilter, spotSearch]);

  const filteredRods = useMemo(() => {
    return ROD_SHOP.filter((rod) => {
      if (rodFilter === 'owned') return ownedRodIds.includes(rod.id);
      if (rodFilter === 'affordable') return !ownedRodIds.includes(rod.id) && money >= rod.price;
      return true;
    });
  }, [money, ownedRodIds, rodFilter]);

  const filteredBaits = useMemo(() => {
    return BAIT_SHOP.filter((bait) => {
      if (baitCategoryFilter === 'owned') return (baitUses[bait.id] || 0) > 0;
      if (baitCategoryFilter === 'fruit' || baitCategoryFilter === 'vegetable') {
        return bait.category === baitCategoryFilter;
      }
      return true;
    });
  }, [baitCategoryFilter, baitUses]);

  const ownedBaitsList = useMemo(
    () => BAIT_SHOP.filter((b) => (baitUses[b.id] || 0) > 0),
    [baitUses]
  );

  const totalBaitRemaining = useMemo(
    () => Object.values(baitUses).reduce((s, v) => s + Math.max(0, v), 0),
    [baitUses]
  );

  return (
    <div className="w-full max-w-4xl mx-auto px-1 sm:px-2 overflow-x-hidden">
      {/* Main Dynamic-Color Frosted Frame with Watercolor Wash & Winding Serpent Border */}
      <div
        className="relative rounded-[28px] overflow-hidden border backdrop-blur-md shadow-2xl text-[#f1f5f9] transition-all duration-1000"
        style={{
          background: lakePalette.frameBg,
          borderColor: lakePalette.frameBorder,
        }}
      >
        {/* Dynamic Watercolor Wash Blobs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 w-72 h-72 rounded-full blur-3xl opacity-50 transition-all duration-1000"
          style={{ background: lakePalette.blob1Bg }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -right-16 w-80 h-80 rounded-full blur-3xl opacity-45 transition-all duration-1000"
          style={{ background: lakePalette.blob2Bg }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 w-96 h-64 rounded-full blur-3xl opacity-40 transition-all duration-1000"
          style={{ background: lakePalette.blob3Bg }}
        />

        {/* Slender Winding Serpent Border synced with live lake color */}
        <SerpentBorderFrame
          primaryHex={lakePalette.accentLight}
          accentHex={lakePalette.accentAlt}
          silverHex={lakePalette.silverHex}
        />

        {/* Inner Content Container (~20% frosted layer over watercolor wash) */}
        <div className="relative z-20 p-4 sm:p-6 space-y-4 bg-[#14111f]/20">
          {/* Top Bar: Title, Equipped Rod & Spot, and Money $ Balance in Top-Right */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/15">
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-lg sm:text-2xl font-display font-extrabold tracking-tight text-white">
                Hồ Câu Cá Tím Khói
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#e2e8f0]/90">
                <span style={{ color: lakePalette.accentAlt }}>
                  {equippedRod.emoji} {equippedRod.name}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activeSpot.emoji} #{activeSpot.index}/40
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Đã câu: {totalCaught}</span>
              </div>
            </div>

            {/* Clear Money $ Balance at Top-Right */}
            <div
              className="shrink-0 rounded-2xl border bg-[#161322]/45 backdrop-blur-md px-4 py-2 text-right transition-colors duration-1000"
              style={{ borderColor: rgbaFromHex(lakePalette.accentAlt, 0.5) }}
            >
              <div className="text-[11px] text-[#cbd5e1] flex items-center justify-end gap-1">
                <Coins className="w-3.5 h-3.5" style={{ color: lakePalette.accentAlt }} />
                <span>Số dư hiện tại</span>
              </div>
              <div
                className="text-lg sm:text-xl font-extrabold tabular-nums leading-tight transition-colors duration-1000"
                style={{ color: lakePalette.accentAlt }}
              >
                ${money.toLocaleString()}
              </div>
            </div>
          </div>

          {/* 3 Main Game Tabs: Mặt Hồ / Shop Cần & Mồi / Balo Cá */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'lake' as GameTab, label: 'Mặt Hồ (40 Địa Điểm)', icon: Fish },
              { id: 'shop' as GameTab, label: 'Shop (25 Cần · 35 Mồi)', icon: ShoppingBag },
              {
                id: 'backpack' as GameTab,
                label: `Balo Cá (${backpack.length})`,
                icon: Backpack,
              },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white/20 border-white/60 text-white shadow-sm'
                      : 'bg-[#1a1526]/30 border-white/20 text-[#dbe4f0] hover:text-white hover:border-white/40'
                  }`}
                >
                  <Icon className="w-4 h-4" style={{ color: lakePalette.accentAlt }} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Live Feedback Banner */}
          {noticeBanner && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium flex items-center justify-between gap-2 backdrop-blur-sm ${
                noticeBanner.tone === 'jade'
                  ? 'border-[#8be0ce]/50 bg-[#1a3534]/50 text-[#d7faf1]'
                  : noticeBanner.tone === 'warn'
                    ? 'border-[#e8d59a]/50 bg-[#3d3122]/50 text-[#fdf3d0]'
                    : 'border-[#cbd5e1]/35 bg-[#251f33]/50 text-[#e2e8f0]'
              }`}
            >
              <span>{noticeBanner.text}</span>
              <button
                type="button"
                onClick={() => setNoticeBanner(null)}
                className="text-xs opacity-75 hover:opacity-100 shrink-0 cursor-pointer"
              >
                Ẩn
              </button>
            </div>
          )}

          {/* ================= TAB 1: LAKE FISHING AREA ================= */}
          {activeTab === 'lake' && (
            <div className="space-y-3.5">
              {/* 40 Fishing Spots Compact Selector Bar */}
              <div className="rounded-2xl border border-white/20 bg-[#161322]/40 backdrop-blur-md p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-2xl shrink-0">{activeSpot.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold text-white truncate">
                        #{activeSpot.index}/40 · {activeSpot.name}
                      </div>
                      <div className="text-[11px] text-[#dbe4f0]/85 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                        <span>{activeSpot.regionLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: lakePalette.accentAlt }}>+{activeSpot.valueBonusPct}% thưởng $</span>
                        <span aria-hidden="true">·</span>
                        <span>-{Math.round(activeSpot.trashReduction * 100)}% rác</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStepSpot(-1)}
                      aria-label="Địa điểm trước"
                      className="p-2 rounded-xl border border-white/20 bg-[#1b1629]/60 text-white hover:bg-white/15 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepSpot(1)}
                      aria-label="Địa điểm tiếp theo"
                      className="p-2 rounded-xl border border-white/20 bg-[#1b1629]/60 text-white hover:bg-white/15 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleRandomSpot}
                      title="Chọn ngẫu nhiên 1 trong 40 địa điểm"
                      className="p-2 rounded-xl border border-white/20 bg-[#1b1629]/60 text-white hover:bg-white/15 cursor-pointer"
                    >
                      <Shuffle className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSpotPicker((v) => !v)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold border border-white/30 bg-white/15 text-white hover:bg-white/25 whitespace-nowrap cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" style={{ color: lakePalette.accentAlt }} />
                      <span>40 Địa Điểm</span>
                      {showSpotPicker ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Expandable 40-Location Browser */}
                {showSpotPicker && (
                  <div className="pt-2.5 border-t border-white/15 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {FISHING_REGION_TABS.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setSpotRegionFilter(r.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                            spotRegionFilter === r.id
                              ? 'bg-white/25 border-white/65 text-white'
                              : 'bg-[#1a1526]/45 border-white/15 text-[#cbd5e1] hover:text-white'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#cbd5e1]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={spotSearch}
                        onChange={(e) => setSpotSearch(e.target.value)}
                        placeholder="Tìm theo tên hoặc số (1–40)..."
                        className="w-full rounded-xl border border-white/20 bg-[#14111f]/70 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-[#cbd5e1]/60 focus:outline-none focus:border-white/50"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-0.5">
                      {filteredSpots.map((spot) => {
                        const isCurrent = spot.id === activeSpot.id;
                        return (
                          <button
                            key={spot.id}
                            type="button"
                            onClick={() => {
                              handleSelectSpot(spot);
                              setShowSpotPicker(false);
                            }}
                            className={`text-left rounded-xl border p-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                              isCurrent
                                ? 'border-white/75 bg-white/20'
                                : 'border-white/15 bg-[#181424]/50 hover:bg-white/10'
                            }`}
                          >
                            <span className="text-xl shrink-0 leading-none mt-0.5">{spot.emoji}</span>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-white truncate">
                                #{spot.index} {spot.name}
                              </div>
                              <div className="text-[11px] text-[#dbe4f0]/80 tabular-nums">
                                {spot.regionLabel} · +{spot.valueBonusPct}% $ · +{Math.round(spot.rareBonus * 100)}% hiếm
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Unlimited Lake Color + Continuous Auto Random Color Toolbar */}
              <div className="rounded-2xl border border-white/20 bg-[#161322]/40 backdrop-blur-md p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Native Unlimited Spectrum Picker */}
                    <label
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-white/25 bg-[#1b1629]/60 text-xs font-bold text-white cursor-pointer hover:bg-white/15"
                      title="Chọn màu hồ câu không giới hạn (16,7 triệu màu)"
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-white/70 shrink-0 transition-colors duration-700"
                        style={{ backgroundColor: lakeHex }}
                      />
                      <span>Màu Hồ</span>
                      <input
                        type="color"
                        value={lakeHex}
                        onChange={(e) => {
                          setAutoRandomColor(false);
                          setLakeHex(e.target.value);
                        }}
                        aria-label="Chọn màu hồ câu không giới hạn"
                        className="sr-only"
                      />
                    </label>

                    {/* Continuous Auto Random Toggle */}
                    <button
                      type="button"
                      onClick={() => setAutoRandomColor((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                        autoRandomColor
                          ? 'bg-white/25 border-white/65 text-white'
                          : 'bg-[#1b1629]/55 border-white/20 text-[#cbd5e1] hover:text-white'
                      }`}
                    >
                      {autoRandomColor ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>Tự đổi màu: {autoRandomColor ? 'Bật' : 'Tắt'}</span>
                    </button>

                    {/* Instant Random Color Jump */}
                    <button
                      type="button"
                      onClick={() => setLakeHex((prev) => generateNextRandomLakeHex(prev))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-white/20 bg-[#1b1629]/55 text-white hover:bg-white/15 whitespace-nowrap cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" style={{ color: lakePalette.accentAlt }} />
                      <span>Đổi ngay</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowColorPanel((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border border-white/20 bg-[#1b1629]/55 text-[#e2e8f0] hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    <Palette className="w-3.5 h-3.5" style={{ color: lakePalette.accentLight }} />
                    <span>Chỉnh vô hạn</span>
                    {showColorPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {showColorPanel && (
                  <div className="pt-2.5 border-t border-white/15 space-y-2.5 text-xs">
                    {/* Continuous 0–359° Hue Rainbow Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#dbe4f0]">
                        <span>Sắc màu không giới hạn (0°–359°)</span>
                        <span className="font-mono uppercase">{lakeHex}</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={359}
                        value={lakePalette.h}
                        onChange={(e) => {
                          setAutoRandomColor(false);
                          setLakeHex(hslToHex(Number(e.target.value), lakePalette.s, Math.max(40, Math.min(62, lakePalette.l || 52))));
                        }}
                        aria-label="Thanh trượt sắc màu hồ câu"
                        className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background:
                            'linear-gradient(90deg, #ff5e7e 0%, #ffb35e 17%, #d9ff5e 33%, #5effb3 50%, #5ec4ff 67%, #9d5eff 83%, #ff5e7e 100%)',
                        }}
                      />
                    </div>

                    {/* Saturation Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#dbe4f0]">
                        <span>Độ rực màu</span>
                        <span className="tabular-nums">{lakePalette.s}%</span>
                      </div>
                      <input
                        type="range"
                        min={18}
                        max={95}
                        value={lakePalette.s}
                        onChange={(e) => {
                          setAutoRandomColor(false);
                          setLakeHex(hslToHex(lakePalette.h, Number(e.target.value), Math.max(42, Math.min(60, lakePalette.l || 52))));
                        }}
                        aria-label="Thanh trượt độ rực màu hồ"
                        className="w-full h-2 rounded-full accent-white cursor-pointer"
                      />
                    </div>

                    {/* Auto Random Speed & Reset */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-[#cbd5e1]">Tốc độ đổi màu:</span>
                        {[
                          { label: 'Nhanh', ms: 1200 },
                          { label: 'Vừa', ms: 2400 },
                          { label: 'Chậm', ms: 4200 },
                        ].map((sp) => (
                          <button
                            key={sp.ms}
                            type="button"
                            onClick={() => {
                              setAutoColorSpeedMs(sp.ms);
                              setAutoRandomColor(true);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              autoColorSpeedMs === sp.ms && autoRandomColor
                                ? 'bg-white/25 border-white/65 text-white'
                                : 'bg-[#1a1526]/45 border-white/15 text-[#cbd5e1] hover:text-white'
                            }`}
                          >
                            {sp.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setAutoRandomColor(false);
                          setLakeHex(DEFAULT_LAKE_HEX);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-white/20 bg-[#1a1526]/55 text-[#dbe4f0] hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Tím khói gốc</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Lake Canvas */}
              <div
                className="relative rounded-2xl border overflow-hidden min-h-[250px] sm:min-h-[285px] flex flex-col justify-between p-4 transition-all duration-1000"
                style={{
                  background: lakePalette.lakeCanvasBg,
                  borderColor: rgbaFromHex(lakePalette.accentLight, 0.34),
                }}
              >
                {/* Ambient Moonlit Watercolor Shimmer */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-8 w-20 h-20 rounded-full blur-xl opacity-55 transition-all duration-1000"
                  style={{ background: lakePalette.moonGlowBg }}
                />
                {/* Moon disc */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-6 right-10 w-10 h-10 rounded-full bg-gradient-to-br from-[#f8fafc] to-[#cbd5e1]/75 opacity-80 shadow-lg"
                />

                {/* Spot description subtle caption */}
                <div className="relative z-10 text-[11px] text-white/75 pr-16 truncate">
                  {activeSpot.desc}
                </div>

                {/* Water Surface & Bobber SVG Scene */}
                <div className="relative z-10 flex-1 flex flex-col items-center justify-center py-1">
                  <svg
                    viewBox="0 0 420 155"
                    className="w-full max-w-[420px] h-auto select-none"
                    aria-label="Mặt hồ câu cá và phao câu"
                  >
                    <defs>
                      <linearGradient id="lakeSurfaceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={lakePalette.accentLight} stopOpacity="0.28" />
                        <stop offset="50%" stopColor={lakePalette.accentAlt} stopOpacity="0.38" />
                        <stop offset="100%" stopColor={lakePalette.silverHex} stopOpacity="0.24" />
                      </linearGradient>
                    </defs>

                    <ellipse cx="210" cy="108" rx="185" ry="34" fill="url(#lakeSurfaceGrad)" />
                    <path
                      d="M 45 96 Q 130 88, 210 96 T 375 96"
                      fill="none"
                      stroke={lakePalette.silverHex}
                      strokeOpacity="0.28"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M 75 122 Q 155 115, 225 122 T 355 122"
                      fill="none"
                      stroke={lakePalette.accentAlt}
                      strokeOpacity="0.34"
                      strokeWidth="1.1"
                    />

                    {/* Slender Rod Tip on Left */}
                    <path
                      d="M 10 22 Q 82 14, 150 32"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 10 22 Q 82 14, 150 32"
                      fill="none"
                      stroke={lakePalette.accentAlt}
                      strokeWidth="1.1"
                      strokeLinecap="round"
                    />

                    {/* Fishing Line (when cast) */}
                    {castPhase !== 'idle' && (
                      <path
                        d={
                          castPhase === 'biting'
                            ? 'M 150 32 Q 190 78, 225 110'
                            : castPhase === 'reeling'
                              ? 'M 150 32 Q 178 58, 208 78'
                              : 'M 150 32 Q 192 68, 225 100'
                        }
                        fill="none"
                        stroke="#e2e8f0"
                        strokeOpacity="0.88"
                        strokeWidth="1.2"
                      />
                    )}

                    {/* Ripples around Bobber */}
                    {castPhase !== 'idle' && (
                      <>
                        <ellipse
                          cx={castPhase === 'reeling' ? 208 : 225}
                          cy={castPhase === 'biting' ? 110 : 104}
                          rx={castPhase === 'biting' ? 42 : 24}
                          ry={castPhase === 'biting' ? 12 : 6}
                          fill="none"
                          stroke={lakePalette.accentAlt}
                          strokeOpacity={castPhase === 'biting' ? 0.92 : 0.5}
                          strokeWidth={castPhase === 'biting' ? 2 : 1.2}
                          className={castPhase === 'biting' ? 'animate-ping' : ''}
                        />
                        <ellipse
                          cx={castPhase === 'reeling' ? 208 : 225}
                          cy={castPhase === 'biting' ? 110 : 104}
                          rx={castPhase === 'biting' ? 62 : 38}
                          ry={castPhase === 'biting' ? 17 : 10}
                          fill="none"
                          stroke={lakePalette.silverHex}
                          strokeOpacity={castPhase === 'biting' ? 0.62 : 0.28}
                          strokeWidth="1"
                        />
                      </>
                    )}

                    {/* Floating Bobber (Phao Câu) */}
                    {castPhase !== 'idle' ? (
                      <g
                        transform={
                          castPhase === 'biting'
                            ? 'translate(225, 111)'
                            : castPhase === 'reeling'
                              ? 'translate(208, 76)'
                              : 'translate(225, 99)'
                        }
                      >
                        <line x1="0" y1="-15" x2="0" y2="9" stroke="#e2e8f0" strokeWidth="1.8" />
                        <circle
                          cx="0"
                          cy="-2"
                          r="7.5"
                          fill={castPhase === 'biting' ? lakePalette.bobberBite : lakePalette.bobberIdle}
                          stroke="#f8fafc"
                          strokeWidth="1.4"
                        />
                        <path d="M -7.2 -2 A 7.2 7.2 0 0 0 7.2 -2 Z" fill="#f8fafc" />
                      </g>
                    ) : (
                      <g opacity="0.5">
                        <ellipse cx="235" cy="108" rx="14" ry="5.5" fill={lakePalette.accentAlt} />
                        <polygon points="248,108 258,102 258,114" fill={lakePalette.accentAlt} />
                      </g>
                    )}
                  </svg>

                  {/* Phase Status Text */}
                  <div
                    className="mt-1 text-center text-xs sm:text-sm font-semibold px-3"
                    style={{ color: castPhase === 'biting' ? lakePalette.accentAlt : '#f1f5f9' }}
                  >
                    {statusMessage}
                  </div>
                </div>

                {/* Bottom Action Controls inside Lake */}
                <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/15">
                  {/* Active Bait Quick Selector */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs w-full sm:w-auto">
                    <span className="text-[#dbe4f0]/90">Mồi đang dùng:</span>
                    <select
                      value={activeBait?.id || ''}
                      onChange={(e) => setSelectedBaitId(e.target.value || null)}
                      disabled={castPhase !== 'idle'}
                      className="flex-1 sm:flex-initial max-w-full rounded-xl border border-white/25 bg-[#161322]/75 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-white/60"
                    >
                      <option value="">Không dùng mồi (Miễn phí)</option>
                      {ownedBaitsList.length > 0 && (
                        <optgroup label={`Đang có trong túi (${ownedBaitsList.length} loại)`}>
                          {ownedBaitsList.map((b) => (
                            <option key={`owned-${b.id}`} value={b.id}>
                              {b.emoji} {b.name} (còn {baitUses[b.id] || 0} lượt)
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <optgroup label="Trái cây (20 loại)">
                        {BAIT_SHOP.filter((b) => b.category === 'fruit').map((b) => {
                          const cnt = baitUses[b.id] || 0;
                          return (
                            <option key={b.id} value={b.id} disabled={cnt <= 0}>
                              {b.emoji} {b.name} ({cnt > 0 ? `còn ${cnt}` : 'chưa mua'})
                            </option>
                          );
                        })}
                      </optgroup>
                      <optgroup label="Rau củ (15 loại)">
                        {BAIT_SHOP.filter((b) => b.category === 'vegetable').map((b) => {
                          const cnt = baitUses[b.id] || 0;
                          return (
                            <option key={b.id} value={b.id} disabled={cnt <= 0}>
                              {b.emoji} {b.name} ({cnt > 0 ? `còn ${cnt}` : 'chưa mua'})
                            </option>
                          );
                        })}
                      </optgroup>
                    </select>
                  </div>

                  {/* Primary Cast / Wait / Pull Button */}
                  <button
                    type="button"
                    disabled={castPhase === 'reeling'}
                    onClick={handleReelAction}
                    className={`w-full sm:w-auto min-w-[190px] px-5 py-2.5 rounded-xl text-sm font-extrabold border transition-all whitespace-nowrap cursor-pointer ${
                      castPhase === 'biting'
                        ? 'text-[#141a24] border-white shadow-lg scale-[1.02]'
                        : castPhase === 'waiting'
                          ? 'bg-[#2a223b]/80 text-[#e2e8f0] border-white/40 hover:bg-[#382d4f]'
                          : 'text-white border-white/50 hover:brightness-110'
                    }`}
                    style={
                      castPhase === 'biting'
                        ? { backgroundColor: lakePalette.accentAlt }
                        : castPhase === 'idle'
                          ? {
                              background: `linear-gradient(90deg, ${rgbaFromHex(lakePalette.baseHex, 0.92)}, ${rgbaFromHex(lakePalette.accentAlt, 0.72)})`,
                            }
                          : undefined
                    }
                  >
                    {castPhase === 'idle' && '🎣 Thả Cần Câu'}
                    {castPhase === 'waiting' && '⏳ Đang Chờ Cắn Câu...'}
                    {castPhase === 'biting' && '✨ Kéo Cá Ngay!'}
                    {castPhase === 'reeling' && '🌊 Đang Kéo Lên...'}
                  </button>
                </div>
              </div>

              {/* Latest Catch Card (with instant Favorite & Quick Sell) */}
              {lastCatch && (
                <div
                  className={`rounded-2xl border p-4 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${RARITY_META[lastCatch.rarity].borderClass} ${RARITY_META[lastCatch.rarity].surfaceClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-[#181322]/55 border border-white/20 flex items-center justify-center text-3xl shrink-0">
                      {lastCatch.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-[#cbd5e1]/85 flex flex-wrap items-center gap-1.5">
                        <span className={`font-bold ${RARITY_META[lastCatch.rarity].textClass}`}>
                          {RARITY_META[lastCatch.rarity].label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{lastCatch.weightKg} kg</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#a8e6cf] tabular-nums">
                          Giá bán: ${lastCatch.sellValue}
                        </span>
                      </div>
                      <div className="text-sm sm:text-base font-extrabold text-white truncate">
                        {lastCatch.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(lastCatch.uid)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        lastCatch.isFavorite
                          ? 'bg-[#5c3252]/70 border-[#f4a7c4]/65 text-[#ffdce9]'
                          : 'bg-[#1e182b]/55 border-white/25 text-[#cbd5e1] hover:text-white'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          lastCatch.isFavorite ? 'fill-[#f4a7c4] text-[#f4a7c4]' : ''
                        }`}
                      />
                      <span>{lastCatch.isFavorite ? 'Đã Yêu Thích' : 'Yêu Thích'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSellSingle(lastCatch.uid)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#a8e6cf] text-[#17232b] hover:brightness-105 whitespace-nowrap cursor-pointer tabular-nums"
                    >
                      Bán Ngay +${lastCatch.sellValue}
                    </button>
                  </div>
                </div>
              )}

              {/* Compact 4-Tier Rarity + Trash Guide Strip */}
              <div className="rounded-2xl border border-white/20 bg-[#161322]/35 backdrop-blur-sm p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#cbd5e1]">
                <span className="font-semibold text-white">Phân hạng mặt hồ:</span>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-slate-300">Rác ($0–$3)</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#d8e6e3]">Thường</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#c9b3ff] font-semibold">Epic</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9ee8d8] font-semibold">Huyền Thoại</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#f8e7b0] font-bold">Vĩ Đại</span>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: SHOP (25 RODS + 35 FRUIT & VEG BAITS) ================= */}
          {activeTab === 'shop' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShopSubTab('rods')}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                    shopSubTab === 'rods'
                      ? 'bg-white/20 border-white/65 text-white'
                      : 'bg-[#1a1526]/35 border-white/20 text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  <Anchor className="w-3.5 h-3.5 inline mr-1.5" style={{ color: lakePalette.accentAlt }} />
                  Mua Cần Câu ({ownedRodIds.length}/{ROD_SHOP.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShopSubTab('baits')}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                    shopSubTab === 'baits'
                      ? 'bg-white/20 border-white/65 text-white'
                      : 'bg-[#1a1526]/35 border-white/20 text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 inline mr-1.5" style={{ color: lakePalette.accentLight }} />
                  Mồi Trái Cây & Rau Củ ({BAIT_SHOP.length} loại · Còn {totalBaitRemaining})
                </button>
              </div>

              {/* Shop Sub-tab 1: 25 Rods */}
              {shopSubTab === 'rods' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `Tất cả (${ROD_SHOP.length})` },
                        { id: 'owned', label: `Đã sở hữu (${ownedRodIds.length})` },
                        { id: 'affordable', label: 'Đủ tiền mua' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setRodFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                          rodFilter === f.id
                            ? 'bg-white/20 border-white/65 text-white'
                            : 'bg-[#1a1526]/35 border-white/20 text-[#cbd5e1] hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {filteredRods.length === 0 ? (
                    <div className="rounded-2xl border border-white/20 bg-[#1a1526]/35 py-8 text-center text-xs text-[#cbd5e1]">
                      Chưa có cần câu nào trong mục lọc này. Hãy câu thêm cá bán lấy $ nhé!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-0.5">
                      {filteredRods.map((rod) => {
                        const owned = ownedRodIds.includes(rod.id);
                        const equipped = equippedRodId === rod.id;
                        const canAfford = money >= rod.price;
                        return (
                          <div
                            key={rod.id}
                            className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 backdrop-blur-sm ${
                              equipped
                                ? 'border-[#a8e6cf]/75 bg-[#1e3536]/50'
                                : 'border-white/20 bg-[#1a1526]/40'
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="text-2xl shrink-0">{rod.emoji}</span>
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold text-white truncate">
                                      #{rod.tier} {rod.name}
                                    </div>
                                    <div className="text-[11px] text-[#a8e6cf] tabular-nums">
                                      +{rod.valueBonusPct}% $ · Giảm {Math.round(rod.trashReduction * 100)}% rác
                                    </div>
                                  </div>
                                </div>
                                <span className="text-xs font-extrabold text-[#f8e7b0] tabular-nums shrink-0">
                                  {rod.price === 0 ? 'Miễn phí' : `$${rod.price.toLocaleString()}`}
                                </span>
                              </div>
                              <p className="text-xs text-[#cbd5e1]/90 leading-relaxed">{rod.desc}</p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleBuyOrEquipRod(rod)}
                              disabled={!owned && !canAfford}
                              className={`w-full py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                equipped
                                  ? 'bg-[#a8e6cf]/20 border-[#a8e6cf]/60 text-[#b8f3e4]'
                                  : owned
                                    ? 'bg-[#3c2f54]/75 border-[#c9b3ff]/50 text-white hover:bg-[#4c3c6b]'
                                    : canAfford
                                      ? 'bg-[#a8e6cf] border-[#a8e6cf] text-[#17232b] hover:brightness-105'
                                      : 'bg-[#1c1629]/45 border-white/15 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              {equipped ? (
                                <span className="inline-flex items-center gap-1">
                                  <Check className="w-3.5 h-3.5" /> Đang Trang Bị
                                </span>
                              ) : owned ? (
                                'Chọn Trang Bị'
                              ) : canAfford ? (
                                `Mua & Trang Bị ($${rod.price.toLocaleString()})`
                              ) : (
                                `Cần $${rod.price.toLocaleString()}`
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Shop Sub-tab 2: 35 Fruit & Vegetable Baits */}
              {shopSubTab === 'baits' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `Tất cả (${BAIT_SHOP.length})` },
                        { id: 'fruit', label: `🍓 Trái cây (${BAIT_SHOP.filter((b) => b.category === 'fruit').length})` },
                        { id: 'vegetable', label: `🥕 Rau củ (${BAIT_SHOP.filter((b) => b.category === 'vegetable').length})` },
                        { id: 'owned', label: `Đang có (${ownedBaitsList.length})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setBaitCategoryFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                          baitCategoryFilter === f.id
                            ? 'bg-white/20 border-white/65 text-white'
                            : 'bg-[#1a1526]/35 border-white/20 text-[#cbd5e1] hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {filteredBaits.length === 0 ? (
                    <div className="rounded-2xl border border-white/20 bg-[#1a1526]/35 py-8 text-center text-xs text-[#cbd5e1]">
                      Chưa có mồi nào trong mục này. Chọn tab Trái cây hoặc Rau củ để mua thêm nhé!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-0.5">
                      {filteredBaits.map((bait) => {
                        const uses = baitUses[bait.id] || 0;
                        const isSelected = activeBait?.id === bait.id;
                        const canAfford = money >= bait.packPrice;
                        return (
                          <div
                            key={bait.id}
                            className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 backdrop-blur-sm ${
                              isSelected
                                ? 'border-[#c9b3ff]/75 bg-[#32254c]/55'
                                : 'border-white/20 bg-[#1a1526]/40'
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="text-2xl shrink-0">{bait.emoji}</span>
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold text-white truncate">{bait.name}</div>
                                    <div className="text-[11px] text-[#cbd5e1] tabular-nums">
                                      {bait.category === 'fruit' ? 'Trái cây' : 'Rau củ'} · Có:{' '}
                                      <strong className="text-[#a8e6cf]">{uses} lượt</strong>
                                    </div>
                                  </div>
                                </div>
                                <span className="text-xs font-extrabold text-[#f8e7b0] tabular-nums shrink-0">
                                  ${bait.packPrice} / {bait.packUses} lượt
                                </span>
                              </div>
                              <p className="text-xs text-[#cbd5e1]/90 leading-relaxed">{bait.desc}</p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleBuyBait(bait)}
                                disabled={!canAfford}
                                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                  canAfford
                                    ? 'bg-[#a8e6cf] border-[#a8e6cf] text-[#17232b] hover:brightness-105'
                                    : 'bg-[#1c1629]/45 border-white/15 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                Mua +{bait.packUses} lượt (${bait.packPrice})
                              </button>
                              {uses > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedBaitId(isSelected ? null : bait.id);
                                    showNotice(
                                      isSelected
                                        ? `Đã tháo ${bait.name}.`
                                        : `Đang gắn ${bait.emoji} ${bait.name} (còn ${uses} lượt).`,
                                      'silver'
                                    );
                                  }}
                                  className={`px-3 py-2 rounded-xl text-xs font-bold border whitespace-nowrap cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#4b386b] border-[#c9b3ff]/70 text-white'
                                      : 'bg-[#1d1729]/60 border-white/30 text-[#e2e8f0]'
                                  }`}
                                >
                                  {isSelected ? 'Đang gắn' : 'Dùng'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: BACKPACK, FAVORITES & SELLING ================= */}
          {activeTab === 'backpack' && (
            <div className="space-y-4">
              {/* Bulk Sell Bar (Always protects Favorites) */}
              <div className="rounded-2xl border border-white/25 bg-[#161322]/45 backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs">
                  <div className="text-sm font-bold text-white">
                    Balo Cá & Vật Phẩm ({backpack.length} món)
                  </div>
                  <div className="text-[#cbd5e1] tabular-nums">
                    Có thể bán: <strong className="text-[#a8e6cf]">{sellableStats.sellableCount}</strong> (+${sellableStats.totalVal.toLocaleString()}) · Được giữ an toàn (Yêu thích):{' '}
                    <strong className="text-[#f4a7c4]">{sellableStats.favCount} con</strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSellAllNonFavorite}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-[#a8e6cf] text-[#17232b] hover:brightness-105 whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>
                    Bán tất cả cá trong giỏ ({sellableStats.sellableCount} · +${sellableStats.totalVal.toLocaleString()})
                  </span>
                </button>
              </div>

              {/* Filter Strip */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'favorite', label: '♥ Yêu thích' },
                    { id: 'mythic', label: 'Vĩ Đại' },
                    { id: 'legendary', label: 'Huyền Thoại' },
                    { id: 'epic', label: 'Epic' },
                    { id: 'common', label: 'Thường' },
                    { id: 'trash', label: 'Rác' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setBagFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      bagFilter === f.id
                        ? 'bg-white/20 border-white/65 text-white'
                        : 'bg-[#1a1526]/35 border-white/20 text-[#cbd5e1] hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Backpack Items List */}
              {filteredBackpack.length === 0 ? (
                <div className="rounded-2xl border border-white/20 bg-[#1a1526]/35 py-10 text-center text-xs text-[#cbd5e1]/80">
                  Chưa có cá hoặc vật phẩm nào trong mục này. Quay lại Mặt Hồ để thả cần câu nhé!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-0.5">
                  {filteredBackpack.map((item) => {
                    const meta = RARITY_META[item.rarity];
                    return (
                      <div
                        key={item.uid}
                        className={`rounded-2xl border p-3.5 flex items-center justify-between gap-2.5 backdrop-blur-sm ${meta.borderClass} ${meta.surfaceClass}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl shrink-0">{item.emoji}</span>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-white truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#cbd5e1]/85 flex flex-wrap items-center gap-1.5 tabular-nums">
                              <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.weightKg} kg</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#a8e6cf] font-bold">${item.sellValue}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleFavorite(item.uid)}
                            title={item.isFavorite ? 'Bỏ Yêu thích' : 'Đánh dấu Yêu thích (không bị bán tất cả)'}
                            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                              item.isFavorite
                                ? 'bg-[#5c3252]/70 border-[#f4a7c4]/70 text-[#ffdce9]'
                                : 'bg-[#1b1526]/55 border-white/25 text-[#cbd5e1] hover:text-white'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                item.isFavorite ? 'fill-[#f4a7c4] text-[#f4a7c4]' : ''
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSellSingle(item.uid)}
                            disabled={item.isFavorite}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap tabular-nums ${
                              item.isFavorite
                                ? 'bg-[#1c1629]/45 border-white/15 text-slate-400 cursor-not-allowed'
                                : 'bg-[#a8e6cf]/20 border-[#a8e6cf]/60 text-[#d7faf1] hover:bg-[#a8e6cf] hover:text-[#17232b] cursor-pointer'
                            }`}
                          >
                            {item.isFavorite ? 'Giữ lại' : `Bán $${item.sellValue}`}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TanNhiFishingGameView;
