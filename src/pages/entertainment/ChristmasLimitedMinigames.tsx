import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Gift,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../components/KonpeitoIcon';
import { bakeryAudio } from '../../utils/helpers';
import { triggerSweetHarvestEffect, triggerSweetMissionEffect } from '../../utils/confetti';
import {
  recordGiftSorterRun,
  recordGingerbreadRun,
  recordMemoryWinRun,
  syncChristmasLeaderboardRecord,
} from '../../services/christmasEventStore';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

function useSyncHallAfterChristmasGame() {
  const { isAdmin, entertainment, settings, activeUserAccount } = useBakery();
  return useCallback(() => {
    void syncChristmasLeaderboardRecord({
      isAdmin,
      entertainment,
      settings,
      activeUserAccount,
    });
  }, [activeUserAccount, entertainment, isAdmin, settings]);
}

// ============================================================================
// MINIGAME 1: TIỆM BÁNH GỪNG & CACAO ẤM ÁP (Gingerbread & Cocoa Rush)
// ============================================================================
const GINGER_SHAPES = [
  { id: 'man', label: 'Chú Bánh Gừng', emoji: '🍪' },
  { id: 'tree', label: 'Thông Giáng Sinh', emoji: '🎄' },
  { id: 'star', label: 'Ngôi Sao Tuyết', emoji: '🌟' },
] as const;

const GINGER_ICINGS = [
  { id: 'snow', label: 'Kem Tuyết Trắng', emoji: '🤍' },
  { id: 'berry', label: 'Mứt Dâu Đỏ', emoji: '🍓' },
  { id: 'mint', label: 'Bạc Hà Băng', emoji: '🌿' },
] as const;

const COCOA_TOPPINGS = [
  { id: 'marshmallow', label: 'Kẹo Dẻo Bông', emoji: '☁️' },
  { id: 'cane', label: 'Kẹo Gậy Đỏ', emoji: '🍬' },
  { id: 'cinnamon', label: 'Quế Mật Ong', emoji: '🍯' },
] as const;

interface GingerOrder {
  customerEmoji: string;
  customerName: string;
  shapeId: string;
  icingId: string;
  toppingId: string;
}

const XMAS_CUSTOMERS = [
  { emoji: '🦌', name: 'Tuần Lộc Đỏ' },
  { emoji: '⛄', name: 'Người Tuyết Bông' },
  { emoji: '🧝', name: 'Yêu Tinh Quà' },
  { emoji: '🎅', name: 'Ông Già Noel' },
  { emoji: '🐻‍❄️', name: 'Gấu Bắc Cực' },
];

function createRandomGingerOrder(): GingerOrder {
  const cust = XMAS_CUSTOMERS[Math.floor(Math.random() * XMAS_CUSTOMERS.length)];
  return {
    customerEmoji: cust.emoji,
    customerName: cust.name,
    shapeId: GINGER_SHAPES[Math.floor(Math.random() * GINGER_SHAPES.length)].id,
    icingId: GINGER_ICINGS[Math.floor(Math.random() * GINGER_ICINGS.length)].id,
    toppingId: COCOA_TOPPINGS[Math.floor(Math.random() * COCOA_TOPPINGS.length)].id,
  };
}

export const GingerbreadRushGame: React.FC = () => {
  const { rewardActivity } = useBakery();
  const syncHall = useSyncHallAfterChristmasGame();

  const [state, setState] = useState<GameState>('TITLE_MENU');
  const [timeLeft, setTimeLeft] = useState(50);
  const [score, setScore] = useState(0);
  const [served, setServed] = useState(0);
  const [combo, setCombo] = useState(0);
  const [order, setOrder] = useState<GingerOrder>(() => createRandomGingerOrder());
  const [pickedShape, setPickedShape] = useState<string>('');
  const [pickedIcing, setPickedIcing] = useState<string>('');
  const [pickedTopping, setPickedTopping] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const [summary, setSummary] = useState<{
    dreamTotal: number;
    candyTotal: number;
    starTotal: number;
    expGained: number;
    pointsEarned: number;
    snowflakesEarned: number;
  } | null>(null);

  const scoreRef = useRef(0);
  const servedRef = useRef(0);
  scoreRef.current = score;
  servedRef.current = served;

  const finishGame = useCallback(() => {
    const finalScore = scoreRef.current;
    const finalServed = servedRef.current;
    const rw = rewardActivity({
      locationId: 'chuoi-su-kien-giang-sinh',
      coins: Math.max(220, Math.round(finalScore * 0.7)),
      exp: Math.max(260, 260 + finalServed * 25),
      spiritExp: 24,
      toastText: `🍪 Giao xong ${finalServed} đơn Bánh Gừng & Cacao (${finalScore}đ)!`,
    });
    const xmas = recordGingerbreadRun({ score: finalScore, ordersServed: finalServed });
    syncHall();
    setSummary({
      ...rw,
      pointsEarned: xmas.pointsEarned,
      snowflakesEarned: xmas.snowflakesEarned,
    });
    triggerSweetHarvestEffect({ emojis: ['🍪', '☕', '❄️'], isBulk: false });
    bakeryAudio.playChime();
    setState('GAME_OVER');
  }, [rewardActivity, syncHall]);

  useEffect(() => {
    if (state !== 'PLAYING') return;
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
  }, [finishGame, state]);

  const start = () => {
    setScore(0);
    setServed(0);
    setCombo(0);
    setTimeLeft(50);
    setOrder(createRandomGingerOrder());
    setPickedShape('');
    setPickedIcing('');
    setPickedTopping('');
    setFeedback('');
    setSummary(null);
    setState('PLAYING');
    bakeryAudio.playChime(540);
  };

  const serveOrder = () => {
    if (!pickedShape || !pickedIcing || !pickedTopping) {
      setFeedback('Chọn đủ cả 3 bước: Hình bánh, Kem phủ & Topping cacao nhé!');
      return;
    }
    const isExact =
      pickedShape === order.shapeId &&
      pickedIcing === order.icingId &&
      pickedTopping === order.toppingId;

    if (isExact) {
      const nextCombo = combo + 1;
      const pts = 90 + Math.min(120, (nextCombo - 1) * 25);
      setCombo(nextCombo);
      setServed((s) => s + 1);
      setScore((sc) => sc + pts);
      setFeedback(`✨ Tuyệt hảo! +${pts}đ (Combo ${nextCombo}x)`);
      bakeryAudio.playChime();
    } else {
      setCombo(0);
      setScore((sc) => Math.max(0, sc + 15));
      setFeedback('Hơi lệch công thức một chút (+15đ khích lệ), đổi đơn mới nhé!');
      bakeryAudio.playChime(540);
    }
    setOrder(createRandomGingerOrder());
    setPickedShape('');
    setPickedIcing('');
    setPickedTopping('');
  };

  const shapeObj = GINGER_SHAPES.find((s) => s.id === order.shapeId);
  const icingObj = GINGER_ICINGS.find((i) => i.id === order.icingId);
  const topObj = COCOA_TOPPINGS.find((t) => t.id === order.toppingId);

  if (state === 'TITLE_MENU') {
    return (
      <div className="p-6 sm:p-8 rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-amber-50 via-rose-50 to-white dark:from-amber-950/35 dark:via-zinc-900 dark:to-zinc-950 text-center space-y-4">
        <div className="text-4xl">🍪☕</div>
        <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--tbgm-text)]">
          Tiệm Bánh Gừng &amp; Cacao Ấm Áp
        </h3>
        <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-lg mx-auto">
          Lắp nhanh từng đơn Bánh Gừng + Kem Tuyết + Topping Cacao trong 50 giây để nhận Bông Tuyết Vàng &amp; Điểm Sự Kiện Noel 25/12!
        </p>
        <button
          type="button"
          onClick={start}
          className="h-11 px-7 rounded-full bakery-btn-primary text-sm font-extrabold cursor-pointer inline-flex items-center gap-2 shadow-md"
        >
          <Flame className="w-4 h-4" />
          <span>Mở Lò Bánh Gừng Ngay</span>
        </button>
      </div>
    );
  }

  if (state === 'GAME_OVER') {
    return (
      <div className="p-6 sm:p-8 rounded-3xl border-2 border-amber-300/80 bg-white/95 dark:bg-zinc-900 text-center space-y-4">
        <div className="text-4xl">🎉🍪</div>
        <h3 className="font-display font-extrabold text-2xl font-mono-num text-[var(--tbgm-text)]">
          {score.toLocaleString('vi-VN')} Điểm · {served} Đơn Hoàn Hảo
        </h3>
        {summary && (
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-mono-num font-bold text-[var(--tbgm-text)]">
            <span className="inline-flex items-center gap-1">
              <KonpeitoIcon size="xs" tier="A" /> +{summary.dreamTotal}
            </span>
            <span className="inline-flex items-center gap-1">
              <CandyIcon size="xs" /> +{summary.candyTotal}
            </span>
            <span className="inline-flex items-center gap-1">
              <StarIcon size="xs" /> +{summary.starTotal}
            </span>
            <span className="text-sky-600 dark:text-sky-300">
              🎄 +{summary.pointsEarned}đ Noel · ❄️ +{summary.snowflakesEarned} Tuyết Vàng
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={start}
          className="h-11 px-6 rounded-full bakery-btn-primary text-sm font-extrabold cursor-pointer inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Chơi Lại</span>
        </button>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 rounded-3xl border-2 border-amber-300/80 bg-amber-50/60 dark:bg-zinc-900/90 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num font-extrabold">
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-amber-200 dark:border-amber-800">
          ⏱️ {timeLeft}s
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300">
          Điểm: {score.toLocaleString('vi-VN')} · Combo {combo}x
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-amber-200 dark:border-amber-800">
          Đã giao: {served}
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-black/35 border border-amber-200/80 dark:border-amber-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{order.customerEmoji}</span>
          <div>
            <div className="text-xs font-extrabold text-rose-600 dark:text-rose-300">
              Đơn của {order.customerName}
            </div>
            <div className="text-sm font-bold text-[var(--tbgm-text)] mt-0.5">
              {shapeObj?.emoji} {shapeObj?.label} + {icingObj?.emoji} {icingObj?.label} + {topObj?.emoji} {topObj?.label}
            </div>
          </div>
        </div>
        {feedback && (
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">{feedback}</div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">1. Hình Bánh Gừng</div>
          <div className="grid grid-cols-1 gap-1.5">
            {GINGER_SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setPickedShape(s.id)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold text-left flex items-center gap-2 cursor-pointer transition ${
                  pickedShape === s.id
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                    : 'bg-white dark:bg-black/30 border-[var(--tbgm-border)] text-[var(--tbgm-text)]'
                }`}
              >
                <span>{s.emoji}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">2. Lớp Kem Phủ</div>
          <div className="grid grid-cols-1 gap-1.5">
            {GINGER_ICINGS.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => setPickedIcing(i.id)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold text-left flex items-center gap-2 cursor-pointer transition ${
                  pickedIcing === i.id
                    ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                    : 'bg-white dark:bg-black/30 border-[var(--tbgm-border)] text-[var(--tbgm-text)]'
                }`}
              >
                <span>{i.emoji}</span>
                <span>{i.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">3. Topping Ly Cacao</div>
          <div className="grid grid-cols-1 gap-1.5">
            {COCOA_TOPPINGS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPickedTopping(t.id)}
                className={`px-3 py-2 rounded-xl border text-xs font-bold text-left flex items-center gap-2 cursor-pointer transition ${
                  pickedTopping === t.id
                    ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                    : 'bg-white dark:bg-black/30 border-[var(--tbgm-border)] text-[var(--tbgm-text)]'
                }`}
              >
                <span>{t.emoji}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={serveOrder}
          className="h-11 px-7 rounded-full bakery-btn-primary text-sm font-extrabold cursor-pointer inline-flex items-center gap-2 shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Giao Đơn Ngay</span>
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// MINIGAME 2: PHÂN LOẠI QUÀ XE TRƯỢT TUYẾT (Santa Sleigh Gift Sorter)
// ============================================================================
interface GiftBeltItem {
  id: number;
  kind: 'red' | 'plush' | 'cookie' | 'bell' | 'coal';
  emoji: string;
  label: string;
}

const GIFT_BINS = [
  { kind: 'red' as const, label: 'Túi Hộp Quà', emoji: '🎁', color: 'from-rose-500 to-red-500' },
  { kind: 'plush' as const, label: 'Túi Thú Bông', emoji: '🧸', color: 'from-amber-500 to-orange-500' },
  { kind: 'cookie' as const, label: 'Túi Bánh Gừng', emoji: '🍪', color: 'from-emerald-500 to-teal-500' },
  { kind: 'bell' as const, label: 'Túi Chuông Sao', emoji: '🔔', color: 'from-sky-500 to-indigo-500' },
];

function createBeltQueue(count = 5): GiftBeltItem[] {
  const pool: Array<Omit<GiftBeltItem, 'id'>> = [
    { kind: 'red', emoji: '🎁', label: 'Hộp Quà Đỏ' },
    { kind: 'plush', emoji: '🧸', label: 'Gấu Bông Noel' },
    { kind: 'cookie', emoji: '🍪', label: 'Bánh Gừng Vàng' },
    { kind: 'bell', emoji: '🔔', label: 'Chuông Bạc' },
    { kind: 'coal', emoji: '🪨', label: 'Than Đen (Hất Ra!)' },
  ];
  return Array.from({ length: count }, (_, idx) => {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { ...pick, id: Date.now() + idx + Math.random() };
  });
}

export const SleighGiftSorterGame: React.FC = () => {
  const { rewardActivity } = useBakery();
  const syncHall = useSyncHallAfterChristmasGame();

  const [state, setState] = useState<GameState>('TITLE_MENU');
  const [timeLeft, setTimeLeft] = useState(40);
  const [score, setScore] = useState(0);
  const [sortedCount, setSortedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [queue, setQueue] = useState<GiftBeltItem[]>(() => createBeltQueue(5));
  const [notice, setNotice] = useState('');
  const [summary, setSummary] = useState<{
    dreamTotal: number;
    candyTotal: number;
    starTotal: number;
    pointsEarned: number;
    snowflakesEarned: number;
  } | null>(null);

  const scoreRef = useRef(0);
  const sortedRef = useRef(0);
  scoreRef.current = score;
  sortedRef.current = sortedCount;

  const finishSorter = useCallback(() => {
    const finalScore = scoreRef.current;
    const finalSorted = sortedRef.current;
    const rw = rewardActivity({
      locationId: 'chuoi-su-kien-giang-sinh',
      coins: Math.max(220, Math.round(finalScore * 0.65)),
      exp: Math.max(260, 260 + finalSorted * 12),
      spiritExp: 24,
      toastText: `🎁 Phân loại ${finalSorted} món quà cho Xe Trượt Tuyết (${finalScore}đ)!`,
    });
    const xmas = recordGiftSorterRun({ score: finalScore, giftsSorted: finalSorted });
    syncHall();
    setSummary({
      dreamTotal: rw.dreamTotal,
      candyTotal: rw.candyTotal,
      starTotal: rw.starTotal,
      pointsEarned: xmas.pointsEarned,
      snowflakesEarned: xmas.snowflakesEarned,
    });
    triggerSweetHarvestEffect({ emojis: ['🎁', '🛷', '🔔'], isBulk: false });
    bakeryAudio.playChime();
    setState('GAME_OVER');
  }, [rewardActivity, syncHall]);

  useEffect(() => {
    if (state !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishSorter();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finishSorter, state]);

  const start = () => {
    setScore(0);
    setSortedCount(0);
    setStreak(0);
    setTimeLeft(40);
    setQueue(createBeltQueue(5));
    setNotice('');
    setSummary(null);
    setState('PLAYING');
    bakeryAudio.playChime(540);
  };

  const handleSort = (action: GiftBeltItem['kind']) => {
    const current = queue[0];
    if (!current) return;
    const isCorrect = current.kind === action;
    if (isCorrect) {
      const nextStreak = streak + 1;
      const fever = nextStreak >= 5 ? 2 : 1;
      const pts = (current.kind === 'coal' ? 45 : 35) * fever;
      setStreak(nextStreak);
      setSortedCount((c) => c + 1);
      setScore((s) => s + pts);
      setNotice(
        fever > 1 ? `🔥 FEVER 2x! +${pts}đ (${nextStreak} chuỗi)` : `Chuẩn xác! +${pts}đ`
      );
      bakeryAudio.playChime();
    } else {
      setStreak(0);
      setScore((s) => Math.max(0, s - 10));
      setNotice('Nhầm túi mất rồi (-10đ)! Nhìn kỹ món đầu hàng nhé.');
    }
    const nextItem = createBeltQueue(1)[0];
    setQueue((prev) => [...prev.slice(1), nextItem]);
  };

  if (state === 'TITLE_MENU') {
    return (
      <div className="p-6 sm:p-8 rounded-3xl border-2 border-emerald-300/80 bg-gradient-to-br from-emerald-50 via-sky-50 to-white dark:from-emerald-950/35 dark:via-zinc-900 dark:to-zinc-950 text-center space-y-4">
        <div className="text-4xl">🛷🎁</div>
        <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--tbgm-text)]">
          Phân Loại Quà Xe Trượt Tuyết Ông Già Noel
        </h3>
        <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-lg mx-auto">
          Bấm chọn đúng Túi Quà cho món đầu tiên trên băng chuyền trong 40 giây. Gặp 🪨 Than Đen thì nhấn <strong>Hất Than Ra</strong>! Chuỗi 5+ bật nhân đôi điểm!
        </p>
        <button
          type="button"
          onClick={start}
          className="h-11 px-7 rounded-full bakery-btn-primary text-sm font-extrabold cursor-pointer inline-flex items-center gap-2 shadow-md"
        >
          <Gift className="w-4 h-4" />
          <span>Khởi Động Băng Chuyền Quà</span>
        </button>
      </div>
    );
  }

  if (state === 'GAME_OVER') {
    return (
      <div className="p-6 sm:p-8 rounded-3xl border-2 border-emerald-300/80 bg-white/95 dark:bg-zinc-900 text-center space-y-4">
        <div className="text-4xl">🛷✨</div>
        <h3 className="font-display font-extrabold text-2xl font-mono-num text-[var(--tbgm-text)]">
          {score.toLocaleString('vi-VN')} Điểm · {sortedCount} Quà Đúng Túi
        </h3>
        {summary && (
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-mono-num font-bold text-[var(--tbgm-text)]">
            <span>+{summary.dreamTotal} Dream</span>
            <span>+{summary.candyTotal} Candy</span>
            <span>+{summary.starTotal} Star</span>
            <span className="text-emerald-600 dark:text-emerald-300">
              🎄 +{summary.pointsEarned}đ Noel · ❄️ +{summary.snowflakesEarned} Tuyết Vàng
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={start}
          className="h-11 px-6 rounded-full bakery-btn-primary text-sm font-extrabold cursor-pointer inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Chơi Lại</span>
        </button>
      </div>
    );
  }

  const head = queue[0];

  return (
    <div className="p-5 sm:p-6 rounded-3xl border-2 border-emerald-300/80 bg-emerald-50/50 dark:bg-zinc-900/90 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num font-extrabold">
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-emerald-200 dark:border-emerald-800">
          ⏱️ {timeLeft}s
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
          Điểm: {score.toLocaleString('vi-VN')} · Chuỗi {streak}x
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-emerald-200 dark:border-emerald-800">
          Đúng: {sortedCount}
        </span>
      </div>

      {/* Conveyor Belt */}
      <div className="p-4 rounded-2xl bg-white/95 dark:bg-black/40 border border-emerald-200 dark:border-emerald-800 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--tbgm-muted)]">
          <span>Băng chuyền tiếp theo (Xử lý món đầu tiên bên trái)</span>
          {notice && <span className="text-rose-600 dark:text-rose-300">{notice}</span>}
        </div>
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {queue.map((item, idx) => (
            <div
              key={item.id}
              className={`shrink-0 rounded-2xl p-3 border text-center transition-all ${
                idx === 0
                  ? 'w-28 bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-400 shadow-sm scale-105'
                  : 'w-20 bg-slate-50 dark:bg-white/5 border-[var(--tbgm-border)] opacity-70'
              }`}
            >
              <div className={idx === 0 ? 'text-4xl' : 'text-2xl'}>{item.emoji}</div>
              <div className="text-[10px] font-bold mt-1 truncate text-[var(--tbgm-text)]">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4 Sacks + Coal Reject */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {GIFT_BINS.map((bin) => (
          <button
            key={bin.kind}
            type="button"
            onClick={() => handleSort(bin.kind)}
            className={`p-3.5 rounded-2xl bg-gradient-to-br ${bin.color} text-white font-extrabold text-xs shadow-sm hover:brightness-105 active:scale-[0.98] transition cursor-pointer flex flex-col items-center gap-1`}
          >
            <span className="text-2xl">{bin.emoji}</span>
            <span>{bin.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleSort('coal')}
          className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs shadow-sm active:scale-[0.98] transition cursor-pointer flex flex-col items-center justify-center gap-1"
        >
          <Trash2 className="w-5 h-5 text-rose-400" />
          <span>Hất Than ({head?.kind === 'coal' ? '🪨' : 'Bẫy'})</span>
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// MINIGAME 3: LẬT THẺ KÝ ỨC ĐÊM THÁNH (Christmas Memory 4x4)
// ============================================================================
interface MemoryCard {
  uid: number;
  pairId: string;
  emoji: string;
  label: string;
  matched: boolean;
}

const MEMORY_CHARMS = [
  { pairId: 'tree', emoji: '🎄', label: 'Thông Noel' },
  { pairId: 'santa', emoji: '🎅', label: 'Ông Già Noel' },
  { pairId: 'snowman', emoji: '⛄', label: 'Người Tuyết' },
  { pairId: 'reindeer', emoji: '🦌', label: 'Tuần Lộc' },
  { pairId: 'gift', emoji: '🎁', label: 'Hộp Quà' },
  { pairId: 'bell', emoji: '🔔', label: 'Chuông Vàng' },
  { pairId: 'sock', emoji: '🧦', label: 'Tất Len' },
  { pairId: 'cookie', emoji: '🍪', label: 'Bánh Gừng' },
];

function createShuffledMemoryDeck(): MemoryCard[] {
  const doubled = [...MEMORY_CHARMS, ...MEMORY_CHARMS].map((item, idx) => ({
    ...item,
    uid: idx,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export const ChristmasMemoryGame: React.FC = () => {
  const { rewardActivity } = useBakery();
  const syncHall = useSyncHallAfterChristmasGame();

  const [state, setState] = useState<GameState>('TITLE_MENU');
  const [cards, setCards] = useState<MemoryCard[]>(() => createShuffledMemoryDeck());
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);
  const [summary, setSummary] = useState<{
    dreamTotal: number;
    candyTotal: number;
    starTotal: number;
    pointsEarned: number;
    snowflakesEarned: number;
  } | null>(null);

  const flipTimerRef = useRef<number>(0);

  useEffect(() => {
    return () => window.clearTimeout(flipTimerRef.current);
  }, []);

  const matchedPairs = useMemo(() => cards.filter((c) => c.matched).length / 2, [cards]);

  const start = () => {
    window.clearTimeout(flipTimerRef.current);
    setCards(createShuffledMemoryDeck());
    setFlippedIndices([]);
    setMoves(0);
    setCombo(0);
    setScore(0);
    setLocked(false);
    setSummary(null);
    setState('PLAYING');
    bakeryAudio.playChime(540);
  };

  const handleFlip = (idx: number) => {
    if (locked || state !== 'PLAYING') return;
    if (cards[idx].matched || flippedIndices.includes(idx)) return;

    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);
    bakeryAudio.playChime(540);

    if (nextFlipped.length === 2) {
      const [firstIdx, secondIdx] = nextFlipped;
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (cards[firstIdx].pairId === cards[secondIdx].pairId) {
        const nextCombo = combo + 1;
        const pts = 110 + (nextCombo - 1) * 40;
        const nextScore = score + pts;
        setCombo(nextCombo);
        setScore(nextScore);

        const nextCards = cards.map((c, cIdx) =>
          cIdx === firstIdx || cIdx === secondIdx ? { ...c, matched: true } : c
        );
        setCards(nextCards);
        setFlippedIndices([]);
        bakeryAudio.playChime();

        if (nextCards.every((c) => c.matched)) {
          const rw = rewardActivity({
            locationId: 'chuoi-su-kien-giang-sinh',
            coins: Math.max(260, Math.round(nextScore * 0.65)),
            exp: 360,
            spiritExp: 28,
            toastText: `🔔 Ghép xong 8 cặp Ký Ức Đêm Thánh trong ${nextMoves} lượt!`,
          });
          const xmas = recordMemoryWinRun({ moves: nextMoves, score: nextScore });
          syncHall();
          setSummary({
            dreamTotal: rw.dreamTotal,
            candyTotal: rw.candyTotal,
            starTotal: rw.starTotal,
            pointsEarned: xmas.pointsEarned,
            snowflakesEarned: xmas.snowflakesEarned,
          });
          triggerSweetMissionEffect({
            questTitle: '🔔 Lật Thẻ Ký Ức Đêm Thánh',
            dreamTotal: rw.dreamTotal,
            candyTotal: rw.candyTotal,
            starTotal: rw.starTotal,
            rewardExp: rw.expGained,
          });
          setState('GAME_OVER');
        }
      } else {
        setCombo(0);
        setLocked(true);
        flipTimerRef.current = window.setTimeout(() => {
          setFlippedIndices([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  if (state === 'TITLE_MENU') {
    return (
      <div className="p-6 sm:p-8 rounded-3xl border-2 border-rose-300/80 bg-gradient-to-br from-rose-50 via-pink-50 to-white dark:from-rose-950/35 dark:via-zinc-900 dark:to-zinc-950 text-center space-y-4">
        <div className="text-4xl">🔔🎄</div>
        <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--tbgm-text)]">
          Lật Thẻ Ký Ức Đêm Thánh (4×4)
        </h3>
        <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-lg mx-auto">
          Lật mở và ghép đúng 8 cặp bùa Giáng Sinh với ít lượt nhất có thể để nhân combo điểm Sự Kiện 25/12!
        </p>
        <button
          type="button"
          onClick={start}
          className="h-11 px-7 rounded-full bakery-btn-primary text-sm font-extrabold cursor-pointer inline-flex items-center gap-2 shadow-md"
        >
          <Sparkles className="w-4 h-4" />
          <span>Bắt Đầu Lật Thẻ Noel</span>
        </button>
      </div>
    );
  }

  if (state === 'GAME_OVER') {
    return (
      <div className="p-6 sm:p-8 rounded-3xl border-2 border-rose-300/80 bg-white/95 dark:bg-zinc-900 text-center space-y-4">
        <div className="text-4xl">🏆🎄</div>
        <h3 className="font-display font-extrabold text-2xl font-mono-num text-[var(--tbgm-text)]">
          Hoàn Thành Trong {moves} Lượt · {score.toLocaleString('vi-VN')} Điểm
        </h3>
        {summary && (
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-mono-num font-bold text-[var(--tbgm-text)]">
            <span>+{summary.dreamTotal} Dream</span>
            <span>+{summary.candyTotal} Candy</span>
            <span>+{summary.starTotal} Star</span>
            <span className="text-rose-600 dark:text-rose-300">
              🎄 +{summary.pointsEarned}đ Noel · ❄️ +{summary.snowflakesEarned} Tuyết Vàng
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={start}
          className="h-11 px-6 rounded-full bakery-btn-primary text-sm font-extrabold cursor-pointer inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Chơi Lại</span>
        </button>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 rounded-3xl border-2 border-rose-300/80 bg-rose-50/45 dark:bg-zinc-900/90 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num font-extrabold">
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-rose-200 dark:border-rose-800">
          Đã ghép: {matchedPairs}/8 cặp
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300">
          Lượt lật: {moves} · Combo {combo}x
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-black/40 border border-rose-200 dark:border-rose-800">
          {score.toLocaleString('vi-VN')}đ
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
        {cards.map((card, idx) => {
          const isOpen = card.matched || flippedIndices.includes(idx);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer select-none ${
                card.matched
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 scale-[0.97]'
                  : isOpen
                    ? 'bg-white dark:bg-zinc-800 border-rose-400 shadow-sm'
                    : 'bg-gradient-to-br from-rose-500 to-red-600 border-amber-200/80 text-white hover:brightness-105'
              }`}
            >
              {isOpen ? (
                <>
                  <span className="text-2xl sm:text-3xl">{card.emoji}</span>
                  <span className="text-[10px] font-bold text-[var(--tbgm-text)] mt-0.5 truncate max-w-full px-1">
                    {card.label}
                  </span>
                </>
              ) : (
                <span className="text-xl sm:text-2xl">❄️</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const ChristmasLimitedMinigames: React.FC = () => {
  const [activeGame, setActiveGame] = useState<'gingerbread' | 'sorter' | 'memory'>('gingerbread');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveGame('gingerbread')}
          className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold border transition cursor-pointer inline-flex items-center gap-2 ${
            activeGame === 'gingerbread'
              ? 'bakery-btn-primary border-transparent shadow-sm'
              : 'bg-white/85 dark:bg-black/30 border-[var(--tbgm-border)] text-[var(--tbgm-text)]'
          }`}
        >
          <span>🍪</span>
          <span>1. Bánh Gừng &amp; Cacao</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveGame('sorter')}
          className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold border transition cursor-pointer inline-flex items-center gap-2 ${
            activeGame === 'sorter'
              ? 'bakery-btn-primary border-transparent shadow-sm'
              : 'bg-white/85 dark:bg-black/30 border-[var(--tbgm-border)] text-[var(--tbgm-text)]'
          }`}
        >
          <span>🛷</span>
          <span>2. Phân Loại Quà Trượt Tuyết</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveGame('memory')}
          className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold border transition cursor-pointer inline-flex items-center gap-2 ${
            activeGame === 'memory'
              ? 'bakery-btn-primary border-transparent shadow-sm'
              : 'bg-white/85 dark:bg-black/30 border-[var(--tbgm-border)] text-[var(--tbgm-text)]'
          }`}
        >
          <span>🔔</span>
          <span>3. Lật Thẻ Ký Ức Đêm Thánh</span>
        </button>
      </div>

      {activeGame === 'gingerbread' && <GingerbreadRushGame />}
      {activeGame === 'sorter' && <SleighGiftSorterGame />}
      {activeGame === 'memory' && <ChristmasMemoryGame />}
    </div>
  );
};
