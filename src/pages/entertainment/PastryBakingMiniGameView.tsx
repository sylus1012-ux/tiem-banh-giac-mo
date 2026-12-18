import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChefHat, Flame, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  CandyIcon,
  KonpeitoIcon,
  StarIcon,
} from '../../components/KonpeitoIcon';
import { bakeryAudio } from '../../utils/helpers';
import { triggerSweetHarvestEffect, triggerSweetMissionEffect } from '../../utils/confetti';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../../utils/appSync';

export const PASTRY_MINIGAME_BEST_KEY = 'tbgm_pastry_minigame_best_v1';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';
type DifficultyId = 'relaxed' | 'rush' | 'master';
type OvenPhase = 'idle' | 'baking' | 'baked';

interface CakeBaseOption {
  id: string;
  name: string;
  bodyHex: string;
  shadeHex: string;
}

interface FrostingOption {
  id: string;
  name: string;
  glazeHex: string;
  highlightHex: string;
}

interface ToppingOption {
  id: string;
  name: string;
  emoji: string;
}

interface PastryOrder {
  id: number;
  customerName: string;
  customerEmoji: string;
  cakeTitle: string;
  baseId: string;
  frostingId: string;
  toppingIds: [string, string];
  note: string;
}

interface BestStats {
  bestScore: number;
  totalCakesBaked: number;
  bestCombo: number;
}

interface EarnedRewards {
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  expGained: number;
}

const CAKE_BASES: CakeBaseOption[] = [
  { id: 'vanilla', name: 'Vani Bông Lan', bodyHex: '#fde68a', shadeHex: '#f59e0b' },
  { id: 'strawberry', name: 'Dâu Tây Phấn', bodyHex: '#fbcfe8', shadeHex: '#f472b6' },
  { id: 'choco', name: 'Socola Bỉ', bodyHex: '#92400e', shadeHex: '#451a03' },
  { id: 'matcha', name: 'Matcha Trà Xanh', bodyHex: '#bbf7d0', shadeHex: '#22c55e' },
];

const FROSTING_OPTIONS: FrostingOption[] = [
  { id: 'cream', name: 'Kem Tươi Sữa', glazeHex: '#fffbeb', highlightHex: '#fef3c7' },
  { id: 'berry', name: 'Sốt Dâu Rừng', glazeHex: '#fb7185', highlightHex: '#ffe4e6' },
  { id: 'ganache', name: 'Ganache Ca Cao', glazeHex: '#5c2d16', highlightHex: '#a16207' },
  { id: 'blueberry', name: 'Kem Việt Quất', glazeHex: '#c4b5fd', highlightHex: '#ede9fe' },
];

const TOPPING_OPTIONS: ToppingOption[] = [
  { id: 'berry', name: 'Dâu Tươi', emoji: '🍓' },
  { id: 'blueberry', name: 'Việt Quất', emoji: '🫐' },
  { id: 'macaron', name: 'Macaron', emoji: '🩷' },
  { id: 'star', name: 'Sao Đường', emoji: '⭐' },
  { id: 'mint', name: 'Lá Bạc Hà', emoji: '🌿' },
  { id: 'choco', name: 'Socola Viên', emoji: '🍫' },
];

const CUSTOMERS = [
  { name: 'Thỏ Kem Bơ', emoji: '🐰' },
  { name: 'Mèo Dâu Ngọt', emoji: '🐱' },
  { name: 'Gấu Cacao Ấm', emoji: '🧸' },
  { name: 'Cáo Trà Chiều', emoji: '🦊' },
  { name: 'Cừu Mây Trắng', emoji: '🐑' },
  { name: 'Bé Sóc Hạt Dẻ', emoji: '🐿️' },
];

const DIFFICULTIES: Array<{
  id: DifficultyId;
  label: string;
  durationSec: number;
  ovenSpeed: number;
  scoreMultiplier: number;
  summary: string;
}> = [
  {
    id: 'relaxed',
    label: 'Thư Giãn (90s)',
    durationSec: 90,
    ovenSpeed: 58,
    scoreMultiplier: 1,
    summary: '90 giây nướng thong thả · Nhịp lò êm',
  },
  {
    id: 'rush',
    label: 'Giờ Cao Điểm (75s)',
    durationSec: 75,
    ovenSpeed: 84,
    scoreMultiplier: 1.2,
    summary: '75 giây đông khách · +20% điểm',
  },
  {
    id: 'master',
    label: 'Bếp Trưởng (60s)',
    durationSec: 60,
    ovenSpeed: 112,
    scoreMultiplier: 1.45,
    summary: '60 giây tốc độ cao · +45% điểm',
  },
];

const SWEET_SPOT_MIN = 56;
const SWEET_SPOT_MAX = 84;

function loadBestStats(): BestStats {
  if (typeof window === 'undefined') {
    return { bestScore: 0, totalCakesBaked: 0, bestCombo: 0 };
  }
  try {
    const raw = window.localStorage.getItem(PASTRY_MINIGAME_BEST_KEY);
    if (!raw) return { bestScore: 0, totalCakesBaked: 0, bestCombo: 0 };
    const parsed = JSON.parse(raw) as Partial<BestStats>;
    return {
      bestScore: Number(parsed.bestScore) || 0,
      totalCakesBaked: Number(parsed.totalCakesBaked) || 0,
      bestCombo: Number(parsed.bestCombo) || 0,
    };
  } catch {
    return { bestScore: 0, totalCakesBaked: 0, bestCombo: 0 };
  }
}

function createOrder(seq: number): PastryOrder {
  const base = CAKE_BASES[Math.floor(Math.random() * CAKE_BASES.length)]!;
  const frosting = FROSTING_OPTIONS[Math.floor(Math.random() * FROSTING_OPTIONS.length)]!;
  const shuffledToppings = [...TOPPING_OPTIONS].sort(() => Math.random() - 0.5);
  const topA = shuffledToppings[0]!;
  const topB = shuffledToppings[1]!;
  const customer = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)]!;
  return {
    id: seq,
    customerName: customer.name,
    customerEmoji: customer.emoji,
    cakeTitle: `Bánh ${base.name} phủ ${frosting.name}`,
    baseId: base.id,
    frostingId: frosting.id,
    toppingIds: [topA.id, topB.id],
    note: `Nhớ nướng chín vàng và thêm ${topA.name} + ${topB.name} nhé!`,
  };
}

const PastryCanvasArtwork: React.FC<{
  baseId: string | null;
  frostingId: string | null;
  toppingIds: string[];
  ovenPhase: OvenPhase;
  ovenHeat: number;
}> = ({ baseId, frostingId, toppingIds, ovenPhase, ovenHeat }) => {
  const base = CAKE_BASES.find((b) => b.id === baseId) || null;
  const frosting = FROSTING_OPTIONS.find((f) => f.id === frostingId) || null;
  const isPerfectBake =
    ovenPhase === 'baked' && ovenHeat >= SWEET_SPOT_MIN && ovenHeat <= SWEET_SPOT_MAX;
  const isOverbaked = ovenPhase === 'baked' && ovenHeat > SWEET_SPOT_MAX;

  return (
    <div className="relative flex flex-col items-center justify-center py-2 select-none">
      <svg
        viewBox="0 0 260 210"
        className="w-full max-w-[260px] h-auto overflow-visible"
        aria-label="Mô hình bánh ngọt đang làm"
      >
        {/* Porcelain Pedestal Plate */}
        <ellipse cx="130" cy="182" rx="88" ry="12" fill="#f3e8ec" stroke="#b48a96" strokeWidth="2" />
        <rect x="116" y="164" width="28" height="18" rx="4" fill="#f9f1f4" stroke="#b48a96" strokeWidth="2" />
        <ellipse cx="130" cy="162" rx="96" ry="15" fill="#fffdfd" stroke="#b48a96" strokeWidth="2.2" />

        {/* Empty Plate Guide */}
        {!base && (
          <g opacity="0.65">
            <ellipse
              cx="130"
              cy="154"
              rx="64"
              ry="10"
              fill="none"
              stroke="#d9778b"
              strokeWidth="2"
              strokeDasharray="6 5"
            />
            <text
              x="130"
              y="112"
              textAnchor="middle"
              fill="#7c5360"
              fontSize="12"
              fontWeight="700"
            >
              Chọn cốt bánh để bắt đầu
            </text>
          </g>
        )}

        {/* Sponge Cake Base */}
        {base && (
          <g className="transition-transform duration-200">
            {/* Cake Shadow */}
            <ellipse cx="130" cy="160" rx="70" ry="10" fill="rgba(43,24,30,0.08)" />
            {/* Main Cake Cylinder */}
            <path
              d="M62 104 L62 152 C62 162, 198 162, 198 152 L198 104 Z"
              fill={base.bodyHex}
              stroke={isOverbaked ? '#78350f' : base.shadeHex}
              strokeWidth="2.5"
            />
            {/* Baked Warm Crust Glow */}
            {ovenPhase === 'baking' && (
              <ellipse
                cx="130"
                cy="104"
                rx="68"
                ry="13"
                fill="#fb923c"
                opacity={0.25 + (ovenHeat / 100) * 0.35}
              />
            )}
            {/* Top Surface */}
            <ellipse
              cx="130"
              cy="104"
              rx="68"
              ry="13"
              fill={isOverbaked ? '#b45309' : base.bodyHex}
              stroke={isOverbaked ? '#78350f' : base.shadeHex}
              strokeWidth="2.5"
            />
            {/* Golden Sheen Indicator */}
            {isPerfectBake && (
              <ellipse
                cx="130"
                cy="104"
                rx="58"
                ry="9"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
            )}
            {/* Middle Cream Filling Stripe */}
            <path
              d="M63 128 C95 137, 165 137, 197 128"
              fill="none"
              stroke="#fffdf7"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Frosting Glaze Drip Layer */}
        {base && frosting && (
          <g>
            <path
              d="M60 104 C60 91, 200 91, 200 104 L200 116 C193 125, 185 112, 177 123 C170 132, 159 114, 150 125 C140 137, 128 115, 117 124 C106 133, 95 113, 84 122 C75 130, 66 114, 60 116 Z"
              fill={frosting.glazeHex}
              stroke="#7c2d45"
              strokeWidth="1.8"
            />
            <ellipse
              cx="130"
              cy="101"
              rx="65"
              ry="11"
              fill={frosting.highlightHex}
              opacity="0.7"
            />
          </g>
        )}

        {/* Rising Oven Steam */}
        {ovenPhase === 'baking' && (
          <g opacity="0.75">
            <circle cx="98" cy="70" r="5" fill="#fed7aa" />
            <circle cx="130" cy="60" r="6" fill="#fecdd3" />
            <circle cx="162" cy="72" r="4.5" fill="#fde68a" />
          </g>
        )}

        {/* Toppings */}
        {base &&
          toppingIds.map((tid, idx) => {
            const top = TOPPING_OPTIONS.find((t) => t.id === tid);
            if (!top) return null;
            const posX = idx === 0 ? 106 : 154;
            const posY = idx === 0 ? 94 : 92;
            return (
              <g key={`${tid}-${idx}`}>
                <circle
                  cx={posX}
                  cy={posY - 2}
                  r="15"
                  fill="#ffffff"
                  stroke="#e11d48"
                  strokeWidth="1.5"
                />
                <text
                  x={posX}
                  y={posY + 5}
                  textAnchor="middle"
                  fontSize="19"
                >
                  {top.emoji}
                </text>
              </g>
            );
          })}
      </svg>

      <div className="text-xs font-semibold text-[#5b3b44] text-center min-h-[18px]">
        {!base
          ? 'Bước 1: Chọn cốt bánh bên dưới'
          : ovenPhase === 'idle'
            ? 'Bước 2: Cho bánh vào lò nướng đúng nhiệt'
            : ovenPhase === 'baking'
              ? 'Nhấn "Lấy Bánh Ra" khi kim vào vùng vàng!'
              : !frosting
                ? 'Bước 3: Phủ lớp kem theo đơn khách'
                : toppingIds.length < 2
                  ? `Bước 4: Chọn thêm ${2 - toppingIds.length} topping`
                  : 'Bánh đã sẵn sàng — Nhấn "Giao Bánh"!'}
      </div>
    </div>
  );
};

interface PastryBakingMiniGameViewProps {
  onBack: () => void;
}

export const PastryBakingMiniGameView: React.FC<PastryBakingMiniGameViewProps> = ({
  onBack,
}) => {
  const { rewardActivity, entertainment } = useBakery();

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficultyId, setDifficultyId] = useState<DifficultyId>('relaxed');
  const [bestStats, setBestStats] = useState<BestStats>(() => loadBestStats());

  // Active gameplay states
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [cakesServed, setCakesServed] = useState(0);
  const [perfectBakes, setPerfectBakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);

  // Current workbench pastry state
  const [currentOrder, setCurrentOrder] = useState<PastryOrder>(() => createOrder(1));
  const [selectedBaseId, setSelectedBaseId] = useState<string | null>(null);
  const [selectedFrostingId, setSelectedFrostingId] = useState<string | null>(null);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [ovenPhase, setOvenPhase] = useState<OvenPhase>('idle');
  const [ovenHeat, setOvenHeat] = useState(0);
  const [lastOrderFeedback, setLastOrderFeedback] = useState<string>('');
  const [roundRewards, setRoundRewards] = useState<EarnedRewards | null>(null);

  const scoreRef = useRef(0);
  const cakesServedRef = useRef(0);
  const maxComboRef = useRef(0);
  const rewardClaimedRef = useRef(false);
  const ovenDirRef = useRef<1 | -1>(1);
  const ovenHeatRef = useRef(0);
  const orderSeqRef = useRef(2);

  const activeDiff = useMemo(
    () => DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[0]!,
    [difficultyId]
  );

  // Sync bestStats across tabs/devices
  useEffect(() => {
    const sync = () => setBestStats(loadBestStats());
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, sync);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, sync);
  }, []);

  const persistBestStats = useCallback((finalScore: number, served: number, topCombo: number) => {
    const prev = loadBestStats();
    const updated: BestStats = {
      bestScore: Math.max(prev.bestScore, finalScore),
      totalCakesBaked: prev.totalCakesBaked + served,
      bestCombo: Math.max(prev.bestCombo, topCombo),
    };
    setBestStats(updated);
    try {
      window.localStorage.setItem(PASTRY_MINIGAME_BEST_KEY, JSON.stringify(updated));
      notifyLocalModuleMutated(PASTRY_MINIGAME_BEST_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const finishGame = useCallback(() => {
    if (rewardClaimedRef.current) return;
    rewardClaimedRef.current = true;
    const finalScore = scoreRef.current;
    const served = cakesServedRef.current;
    const topCombo = maxComboRef.current;

    persistBestStats(finalScore, served, topCombo);

    const earnedCoins = Math.max(360, Math.round(360 + finalScore * 0.45));
    const earnedExp = Math.max(350, Math.min(400, 350 + served * 8));

    const res = rewardActivity({
      locationId: 'minigame-lam-banh-ngot',
      coins: earnedCoins,
      exp: earnedExp,
      spiritExp: 18,
      toastText: `🧁 Hoàn thành ca làm bánh: ${served} chiếc bánh (${finalScore} điểm)!`,
    });
    setRoundRewards(res);
    setGameState('GAME_OVER');
    bakeryAudio.playBakeryBell('mission');
    triggerSweetMissionEffect({
      questTitle: `Tiệm Nướng Bánh Ngọt (${served} bánh · ${finalScore} điểm)`,
      dreamTotal: res.dreamTotal,
      candyTotal: res.candyTotal,
      starTotal: res.starTotal,
      rewardExp: res.expGained,
    });
  }, [persistBestStats, rewardActivity]);

  // Game countdown timer
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [gameState, finishGame]);

  // Smooth oven needle loop while baking
  useEffect(() => {
    if (gameState !== 'PLAYING' || ovenPhase !== 'baking') return;
    let frameId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      let next = ovenHeatRef.current + ovenDirRef.current * activeDiff.ovenSpeed * dt;
      if (next >= 100) {
        next = 100;
        ovenDirRef.current = -1;
      } else if (next <= 0) {
        next = 0;
        ovenDirRef.current = 1;
      }
      ovenHeatRef.current = next;
      setOvenHeat(Math.round(next));
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [gameState, ovenPhase, activeDiff.ovenSpeed]);

  const resetWorkbench = useCallback(() => {
    setSelectedBaseId(null);
    setSelectedFrostingId(null);
    setSelectedToppings([]);
    setOvenPhase('idle');
    setOvenHeat(0);
    ovenHeatRef.current = 0;
    ovenDirRef.current = 1;
  }, []);

  const handleStartGame = useCallback(() => {
    scoreRef.current = 0;
    cakesServedRef.current = 0;
    maxComboRef.current = 0;
    rewardClaimedRef.current = false;
    orderSeqRef.current = 2;

    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCakesServed(0);
    setPerfectBakes(0);
    setTimeLeft(activeDiff.durationSec);
    setCurrentOrder(createOrder(1));
    setRoundRewards(null);
    setLastOrderFeedback('Đơn hàng đầu tiên đã tới! Chọn cốt bánh rồi cho vào lò nhé.');
    resetWorkbench();
    setGameState('PLAYING');
    bakeryAudio.playSparkleMagicChime();
  }, [activeDiff.durationSec, resetWorkbench]);

  const handleOvenToggle = useCallback(() => {
    if (gameState !== 'PLAYING' || !selectedBaseId) return;
    if (ovenPhase === 'idle') {
      ovenHeatRef.current = 0;
      ovenDirRef.current = 1;
      setOvenHeat(0);
      setOvenPhase('baking');
      bakeryAudio.playChime(523.25);
    } else if (ovenPhase === 'baking') {
      setOvenPhase('baked');
      const hitPerfect = ovenHeatRef.current >= SWEET_SPOT_MIN && ovenHeatRef.current <= SWEET_SPOT_MAX;
      if (hitPerfect) {
        bakeryAudio.playSparkleMagicChime();
      } else {
        bakeryAudio.playChime(440);
      }
    }
  }, [gameState, ovenPhase, selectedBaseId]);

  const handleToggleTopping = (tid: string) => {
    if (gameState !== 'PLAYING') return;
    setSelectedToppings((prev) => {
      if (prev.includes(tid)) return prev.filter((item) => item !== tid);
      if (prev.length >= 2) return [prev[1]!, tid];
      return [...prev, tid];
    });
    bakeryAudio.playChime(659.25);
  };

  const canServeCake = Boolean(
    selectedBaseId && ovenPhase === 'baked' && selectedFrostingId && selectedToppings.length === 2
  );

  const handleServeCake = useCallback(() => {
    if (gameState !== 'PLAYING' || !canServeCake) return;

    const baseMatch = selectedBaseId === currentOrder.baseId;
    const frostingMatch = selectedFrostingId === currentOrder.frostingId;
    const targetTopSet = new Set(currentOrder.toppingIds);
    const toppingHits = selectedToppings.filter((t) => targetTopSet.has(t)).length;
    const ovenPerfect = ovenHeat >= SWEET_SPOT_MIN && ovenHeat <= SWEET_SPOT_MAX;

    let earnedPts = 30;
    if (baseMatch) earnedPts += 40;
    if (frostingMatch) earnedPts += 40;
    earnedPts += toppingHits * 25;
    if (ovenPerfect) {
      earnedPts += 50;
      setPerfectBakes((p) => p + 1);
    } else {
      earnedPts += 15;
    }

    const allAccurate = baseMatch && frostingMatch && toppingHits === 2 && ovenPerfect;
    const nextCombo = allAccurate ? combo + 1 : baseMatch && frostingMatch ? Math.max(1, combo) : 0;
    const comboBonus = nextCombo > 1 ? nextCombo * 20 : 0;
    const totalAdded = Math.round((earnedPts + comboBonus) * activeDiff.scoreMultiplier);

    const nextScore = scoreRef.current + totalAdded;
    scoreRef.current = nextScore;
    setScore(nextScore);

    setCombo(nextCombo);
    if (nextCombo > maxComboRef.current) {
      maxComboRef.current = nextCombo;
      setMaxCombo(nextCombo);
    }

    const nextServed = cakesServedRef.current + 1;
    cakesServedRef.current = nextServed;
    setCakesServed(nextServed);

    if (allAccurate) {
      bakeryAudio.playBakeryBell('mission');
      triggerSweetHarvestEffect({ emojis: ['🧁', '🍓', '⭐'] });
      setLastOrderFeedback(
        `${currentOrder.customerEmoji} ${currentOrder.customerName} cực kỳ hài lòng! Chuỗi chuẩn x${nextCombo} (+${totalAdded} điểm)`
      );
    } else {
      bakeryAudio.playChime(587.33);
      setLastOrderFeedback(
        `${currentOrder.customerEmoji} Đã giao bánh cho ${currentOrder.customerName} (+${totalAdded} điểm)`
      );
    }

    setCurrentOrder(createOrder(orderSeqRef.current++));
    resetWorkbench();
  }, [
    gameState,
    canServeCake,
    selectedBaseId,
    selectedFrostingId,
    selectedToppings,
    ovenHeat,
    currentOrder,
    combo,
    activeDiff.scoreMultiplier,
    resetWorkbench,
  ]);

  // Keyboard shortcuts during active play: Space -> oven start/stop, Enter -> serve cake
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement) return;
      if (ev.code === 'Space') {
        ev.preventDefault();
        handleOvenToggle();
      } else if (ev.key === 'Enter' && canServeCake) {
        ev.preventDefault();
        handleServeCake();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, handleOvenToggle, canServeCake, handleServeCake]);

  const orderBase = CAKE_BASES.find((b) => b.id === currentOrder.baseId)!;
  const orderFrosting = FROSTING_OPTIONS.find((f) => f.id === currentOrder.frostingId)!;
  const orderToppings = currentOrder.toppingIds.map(
    (tid) => TOPPING_OPTIONS.find((t) => t.id === tid)!
  );

  const gradeLabel =
    score >= 1200 ? 'S · Nghệ Nhân Tiệm Bánh' : score >= 750 ? 'A · Đầu Bếp Ngọt Ngào' : score >= 400 ? 'B · Thợ Làm Bánh Chăm Chỉ' : 'C · Tập Sự Đáng Yêu';

  return (
    <div className="space-y-6 pb-20">
      {/* Clean Top Bar */}
      <header className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--tbgm-border)]">
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white/90 text-xs font-bold tbgm-permanent-black inline-flex items-center gap-1.5 hover:border-rose-400 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Góc Giải Trí</span>
        </button>

        <div className="hidden sm:flex items-center gap-3 text-xs font-semibold text-[var(--tbgm-muted)]">
          <span>Xưởng Làm Bánh Ngọt</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num tabular-nums">
            Kỷ lục: {bestStats.bestScore.toLocaleString('vi-VN')} điểm
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num tabular-nums">
            Đã nướng: {bestStats.totalCakesBaked.toLocaleString('vi-VN')} bánh
          </span>
        </div>

        <button
          type="button"
          onClick={handleStartGame}
          className="h-10 px-4 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{gameState === 'PLAYING' ? 'Chơi Lại' : 'Bắt Đầu'}</span>
        </button>
      </header>

      {/* TITLE MENU */}
      {gameState === 'TITLE_MENU' && (
        <section className="rounded-3xl border border-rose-200 bg-[#fffdfa] p-6 sm:p-10 tbgm-permanent-black space-y-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="text-xs font-bold text-rose-700 tracking-wide">
                Phố Ẩm Thực · Mini-Game Làm Bánh Ngọt
              </div>
              <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight text-[#2b181e] text-balance">
                Tiệm Nướng Bánh Ngọt Thần Kỳ
              </h1>
              <p className="text-sm sm:text-base text-[#5b3b44] leading-relaxed max-w-xl">
                Đón đơn đặt hàng của những vị khách đáng yêu, chọn cốt bánh, canh lửa lò nướng chuẩn độ chín vàng, phủ kem mịn và trang trí topping thật nhanh trước khi hết giờ.
              </p>

              {/* Difficulty Segmented Selector */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-[#5b3b44]">Chọn nhịp độ ca làm bánh:</div>
                <div className="flex flex-wrap gap-2">
                  {DIFFICULTIES.map((diff) => {
                    const active = difficultyId === diff.id;
                    return (
                      <button
                        key={diff.id}
                        type="button"
                        onClick={() => setDifficultyId(diff.id)}
                        className={`min-h-[44px] px-4 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-rose-50/70 text-[#2b181e] border-rose-200 hover:border-rose-400'
                        }`}
                      >
                        {diff.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#6d4c55]">{activeDiff.summary}</p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="min-h-[46px] px-7 rounded-xl bakery-btn-primary text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm whitespace-nowrap shrink-0"
                >
                  <ChefHat className="w-4 h-4" />
                  <span>Bắt Đầu Làm Bánh</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/55 p-6 flex flex-col items-center justify-center space-y-4">
              <PastryCanvasArtwork
                baseId="strawberry"
                frostingId="cream"
                toppingIds={['berry', 'macaron']}
                ovenPhase="baked"
                ovenHeat={70}
              />
              <div className="grid grid-cols-3 gap-4 w-full pt-3 border-t border-rose-200 text-center text-xs">
                <div>
                  <div className="font-bold text-[#2b181e]">1. Chọn Cốt</div>
                  <div className="text-[#6d4c55] mt-0.5">4 vị bông lan</div>
                </div>
                <div>
                  <div className="font-bold text-[#2b181e]">2. Canh Lò</div>
                  <div className="text-[#6d4c55] mt-0.5">Vùng vàng 56–84%</div>
                </div>
                <div>
                  <div className="font-bold text-[#2b181e]">3. Phủ &amp; Rắc</div>
                  <div className="text-[#6d4c55] mt-0.5">Kem &amp; 2 topping</div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-rose-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5b3b44]">
            <span>
              Phần thưởng mỗi ca: Dream · Candy · Star · +350~400 EXP
            </span>
            <span className="font-mono-num tabular-nums">
              Cấp hiện tại của tiệm: {entertainment.exp.toLocaleString('vi-VN')} EXP
            </span>
          </div>
        </section>
      )}

      {/* ACTIVE GAMEPLAY */}
      {gameState === 'PLAYING' && (
        <section className="space-y-4 tbgm-permanent-black">
          {/* Unobtrusive Top HUD */}
          <div className="rounded-2xl border border-rose-200 bg-[#fffdfa] px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <div>
                <span className="text-xs text-[#6d4c55] mr-1.5">Điểm:</span>
                <strong className="font-mono-num tabular-nums text-lg text-[#2b181e]">
                  {score.toLocaleString('vi-VN')}
                </strong>
              </div>
              <span aria-hidden="true" className="text-rose-200">|</span>
              <div>
                <span className="text-xs text-[#6d4c55] mr-1.5">Bánh đã giao:</span>
                <strong className="font-mono-num tabular-nums text-lg text-[#2b181e]">
                  {cakesServed}
                </strong>
              </div>
              <span aria-hidden="true" className="text-rose-200">|</span>
              <div>
                <span className="text-xs text-[#6d4c55] mr-1.5">Chuỗi chuẩn:</span>
                <strong className="font-mono-num tabular-nums text-lg text-rose-600">
                  x{combo}
                </strong>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-sm font-bold text-[#2b181e]">
                <span className="text-xs text-[#6d4c55] mr-1.5">Còn lại:</span>
                <span
                  className={`font-mono-num tabular-nums text-lg ${
                    timeLeft <= 12 ? 'text-rose-600' : 'text-[#2b181e]'
                  }`}
                >
                  {timeLeft}s
                </span>
              </div>
            </div>
          </div>

          {/* 2-Column Patisserie Workbench */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Column: Customer Order Ticket + Live SVG Cake Stage */}
            <div className="lg:col-span-5 rounded-3xl border border-rose-200 bg-[#fffdfa] p-5 flex flex-col justify-between gap-5">
              {/* Customer Order Header */}
              <div className="space-y-2 pb-4 border-b border-rose-100">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-[#2b181e]">
                    <span className="text-2xl leading-none">{currentOrder.customerEmoji}</span>
                    <span>Đơn của {currentOrder.customerName}</span>
                  </div>
                  <span className="text-xs font-mono-num tabular-nums text-[#6d4c55]">
                    Đơn #{currentOrder.id}
                  </span>
                </div>
                <p className="text-xs text-[#5b3b44]">{currentOrder.note}</p>

                <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-rose-50/75 border border-rose-200/80">
                    <div className="text-[11px] text-[#6d4c55]">Cốt bánh</div>
                    <div className="font-bold text-[#2b181e] mt-0.5 truncate">
                      {orderBase.name}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-rose-50/75 border border-rose-200/80">
                    <div className="text-[11px] text-[#6d4c55]">Lớp kem</div>
                    <div className="font-bold text-[#2b181e] mt-0.5 truncate">
                      {orderFrosting.name}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-rose-50/75 border border-rose-200/80">
                    <div className="text-[11px] text-[#6d4c55]">Topping</div>
                    <div className="font-bold text-[#2b181e] mt-0.5 truncate">
                      {orderToppings.map((t) => `${t.emoji} ${t.name}`).join(' + ')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Live SVG Pastry Assembly Canvas */}
              <div className="rounded-2xl bg-rose-50/50 border border-rose-200/70 p-4 flex-1 flex flex-col justify-center">
                <PastryCanvasArtwork
                  baseId={selectedBaseId}
                  frostingId={selectedFrostingId}
                  toppingIds={selectedToppings}
                  ovenPhase={ovenPhase}
                  ovenHeat={ovenHeat}
                />
              </div>

              {/* Action Footer */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!canServeCake}
                    onClick={handleServeCake}
                    className="flex-1 min-h-[46px] px-5 rounded-xl bakery-btn-primary disabled:opacity-45 disabled:cursor-not-allowed text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Giao Bánh Cho Khách</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetWorkbench}
                    className="min-h-[46px] px-4 rounded-xl border border-rose-200 bg-white hover:border-rose-400 text-xs font-bold text-[#2b181e] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Làm Lại Chiếc Này
                  </button>
                </div>
                {lastOrderFeedback && (
                  <p className="text-xs font-semibold text-rose-800 text-center">
                    {lastOrderFeedback}
                  </p>
                )}
              </div>
            </div>

            {/* Right Column: Interactive Stations (Base, Oven Timing, Frosting, Toppings) */}
            <div className="lg:col-span-7 rounded-3xl border border-rose-200 bg-[#fffdfa] p-5 sm:p-6 space-y-6">
              {/* Station 1: Sponge Base */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <h2 className="font-display font-bold text-base text-[#2b181e]">
                    01. Chọn Cốt Bánh Bông Lan
                  </h2>
                  <span className="text-[#6d4c55]">
                    {selectedBaseId ? 'Đã chọn cốt' : 'Chưa chọn'}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CAKE_BASES.map((base) => {
                    const active = selectedBaseId === base.id;
                    return (
                      <button
                        key={base.id}
                        type="button"
                        onClick={() => {
                          setSelectedBaseId(base.id);
                          bakeryAudio.playChime(523.25);
                        }}
                        className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                          active
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-[#2b181e] border-rose-200 hover:border-rose-400'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: base.bodyHex }}
                        />
                        <span className="text-xs font-bold truncate">{base.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Station 2: Precision Oven Heat Meter */}
              <div className="space-y-3 pt-4 border-t border-rose-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-base text-[#2b181e]">
                    02. Canh Nhiệt Lò Nướng
                  </h2>
                  <span className="text-xs font-mono-num tabular-nums font-bold text-[#5b3b44]">
                    {ovenPhase === 'idle'
                      ? 'Sẵn sàng (Mục tiêu: 56% – 84%)'
                      : ovenPhase === 'baking'
                        ? `Đang nướng: ${ovenHeat}%`
                        : ovenHeat >= SWEET_SPOT_MIN && ovenHeat <= SWEET_SPOT_MAX
                          ? `Chín Vàng Tuyệt Hảo (${ovenHeat}%)`
                          : ovenHeat < SWEET_SPOT_MIN
                            ? `Hơi Nhẹ Lửa (${ovenHeat}%)`
                            : `Hơi Xém Cạnh (${ovenHeat}%)`}
                  </span>
                </div>

                {/* Gauge Track */}
                <div className="relative h-7 rounded-xl bg-rose-100 border border-rose-200 overflow-hidden">
                  {/* Sweet spot zone */}
                  <div
                    className="absolute top-0 bottom-0 bg-amber-300/80 border-x border-amber-500"
                    style={{
                      left: `${SWEET_SPOT_MIN}%`,
                      width: `${SWEET_SPOT_MAX - SWEET_SPOT_MIN}%`,
                    }}
                  />
                  {/* Moving Needle */}
                  <div
                    className="absolute top-0 bottom-0 w-1.5 bg-[#2b181e] transition-none"
                    style={{ left: `calc(${ovenHeat}% - 3px)` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={!selectedBaseId || ovenPhase === 'baked'}
                    onClick={handleOvenToggle}
                    className="min-h-[44px] px-5 rounded-xl bg-[#2b181e] hover:bg-[#43262f] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Flame className="w-4 h-4 text-amber-300" />
                    <span>
                      {ovenPhase === 'idle'
                        ? 'Cho Vào Lò (Phím Space)'
                        : ovenPhase === 'baking'
                          ? 'Lấy Bánh Ra Ngay (Phím Space)'
                          : 'Đã Nướng Xong'}
                    </span>
                  </button>

                  {ovenPhase === 'baked' && (
                    <button
                      type="button"
                      onClick={() => {
                        setOvenPhase('idle');
                        setOvenHeat(0);
                        ovenHeatRef.current = 0;
                      }}
                      className="min-h-[40px] px-3 rounded-xl border border-rose-200 text-xs font-semibold text-[#5b3b44] hover:border-rose-400 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Nướng Lại Lò
                    </button>
                  )}
                </div>
              </div>

              {/* Station 3: Frosting Glaze */}
              <div className="space-y-2.5 pt-4 border-t border-rose-100">
                <div className="flex items-center justify-between text-xs">
                  <h2 className="font-display font-bold text-base text-[#2b181e]">
                    03. Phủ Lớp Kem Mịn
                  </h2>
                  <span className="text-[#6d4c55]">
                    {selectedFrostingId ? 'Đã phủ kem' : 'Chọn 1 vị kem'}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {FROSTING_OPTIONS.map((fr) => {
                    const active = selectedFrostingId === fr.id;
                    return (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => {
                          setSelectedFrostingId(fr.id);
                          bakeryAudio.playChime(698.46);
                        }}
                        className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                          active
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-[#2b181e] border-rose-200 hover:border-rose-400'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: fr.glazeHex }}
                        />
                        <span className="text-xs font-bold truncate">{fr.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Station 4: Toppings (Pick 2) */}
              <div className="space-y-2.5 pt-4 border-t border-rose-100">
                <div className="flex items-center justify-between text-xs">
                  <h2 className="font-display font-bold text-base text-[#2b181e]">
                    04. Trang Trí Topping (Chọn 2 món)
                  </h2>
                  <span className="font-mono-num tabular-nums text-[#6d4c55]">
                    Đã chọn: {selectedToppings.length}/2
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {TOPPING_OPTIONS.map((top) => {
                    const active = selectedToppings.includes(top.id);
                    return (
                      <button
                        key={top.id}
                        type="button"
                        onClick={() => handleToggleTopping(top.id)}
                        className={`min-h-[46px] px-3.5 py-2 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2 ${
                          active
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-[#2b181e] border-rose-200 hover:border-rose-400'
                        }`}
                      >
                        <span className="text-base leading-none shrink-0">{top.emoji}</span>
                        <span className="text-xs font-bold truncate">{top.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* GAME OVER SUMMARY */}
      {gameState === 'GAME_OVER' && (
        <section className="rounded-3xl border border-rose-200 bg-[#fffdfa] p-6 sm:p-10 tbgm-permanent-black max-w-2xl mx-auto text-center space-y-6 shadow-sm">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 border border-amber-300 mx-auto">
            <Trophy className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-rose-700">Tổng Kết Ca Làm Bánh</div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#2b181e]">
              {gradeLabel}
            </h2>
            <p className="text-sm text-[#5b3b44]">
              Anh đã phục vụ xong ca làm bánh ngọt ngào cho các vị khách nhí!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="p-3.5 rounded-2xl bg-rose-50/75 border border-rose-200">
              <div className="text-xs text-[#6d4c55]">Tổng điểm</div>
              <div className="font-mono-num tabular-nums font-bold text-xl text-[#2b181e] mt-0.5">
                {score.toLocaleString('vi-VN')}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-rose-50/75 border border-rose-200">
              <div className="text-xs text-[#6d4c55]">Bánh đã giao</div>
              <div className="font-mono-num tabular-nums font-bold text-xl text-[#2b181e] mt-0.5">
                {cakesServed}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-rose-50/75 border border-rose-200">
              <div className="text-xs text-[#6d4c55]">Nướng vàng chuẩn</div>
              <div className="font-mono-num tabular-nums font-bold text-xl text-[#2b181e] mt-0.5">
                {perfectBakes}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-rose-50/75 border border-rose-200">
              <div className="text-xs text-[#6d4c55]">Chuỗi cao nhất</div>
              <div className="font-mono-num tabular-nums font-bold text-xl text-[#2b181e] mt-0.5">
                x{maxCombo}
              </div>
            </div>
          </div>

          {roundRewards && (
            <div className="pt-3 border-t border-rose-100 space-y-2">
              <div className="text-xs font-bold text-[#5b3b44]">
                Phần thưởng đã cộng vào Góc Giải Trí:
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono-num tabular-nums font-bold text-[#2b181e]">
                <span className="inline-flex items-center gap-1">
                  <KonpeitoIcon size="xs" /> +{roundRewards.dreamTotal.toLocaleString('vi-VN')} Dream
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <CandyIcon size="xs" /> +{roundRewards.candyTotal.toLocaleString('vi-VN')} Candy
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <StarIcon size="xs" /> +{roundRewards.starTotal.toLocaleString('vi-VN')} Star
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700">
                  +{roundRewards.expGained.toLocaleString('vi-VN')} EXP
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleStartGame}
              className="min-h-[46px] px-6 rounded-xl bakery-btn-primary text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi Lại</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[46px] px-5 rounded-xl border border-rose-200 bg-white hover:border-rose-400 text-sm font-bold text-[#2b181e] cursor-pointer whitespace-nowrap shrink-0"
            >
              Quay Lại Góc Giải Trí
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
