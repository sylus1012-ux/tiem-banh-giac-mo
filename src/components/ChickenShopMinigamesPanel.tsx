import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, RotateCcw, Sparkles } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  CandyIcon,
  KonpeitoIcon,
  StarIcon,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
} from './KonpeitoIcon';
import { bakeryAudio } from '../utils/helpers';
import { triggerSparkleMagicBurst } from '../utils/confetti';

export type ChickenMinigameId =
  | 'ck-catch'
  | 'ck-memory'
  | 'ck-order'
  | 'ck-whack'
  | 'ck-fry-timing'
  | 'ck-sauce-quiz'
  | 'ck-dice'
  | 'ck-mines'
  | 'ck-math'
  | 'ck-rps'
  | 'ck-simon'
  | 'ck-odd-one';

export interface ChickenMinigameMeta {
  id: ChickenMinigameId;
  name: string;
  emoji: string;
  tagline: string;
}

export const CHICKEN_SHOP_12_MINIGAMES: ChickenMinigameMeta[] = [
  { id: 'ck-catch', name: 'Hứng Đùi Gà Vàng', emoji: '🍗', tagline: 'Di chuyển rổ pha lê hứng đùi gà giòn & né cục than cháy trong 16 giây' },
  { id: 'ck-memory', name: 'Lật Thẻ Thực Đơn Gà', emoji: '🃏', tagline: 'Tìm đủ 6 cặp món gà rán & pizza giấu sau 12 ô thẻ' },
  { id: 'ck-order', name: 'Ghép Đơn Combo Gà', emoji: '🧾', tagline: 'Bấm đúng thứ tự 4 món trong đơn đặt hàng qua 3 lượt' },
  { id: 'ck-whack', name: 'Đuổi Chuột Trộm Gà', emoji: '🐭', tagline: 'Gõ nhanh chuột tinh nghịch & nhặt cánh gà vàng trên lưới 3×3' },
  { id: 'ck-fry-timing', name: 'Canh Chảo Chiên Giòn', emoji: '🔥', tagline: 'Bấm vớt gà đúng vùng vàng giòn rụm trên thanh nhiệt 3 lần' },
  { id: 'ck-sauce-quiz', name: 'Đoán Vị Sốt Chấm', emoji: '🍯', tagline: 'Nhìn mô tả nguyên liệu chọn chuẩn tên loại sốt chấm qua 6 câu' },
  { id: 'ck-dice', name: 'Xúc Xắc Tiệc Gà Rán', emoji: '🎲', tagline: 'Chọn Tài, Xỉu hoặc Đôi Gà Vàng rồi tung 2 xúc xắc pha lê' },
  { id: 'ck-mines', name: 'Dò Hộp Gà Giòn 4×4', emoji: '💣', tagline: 'Mở hộp gà giòn an toàn trên lưới 4×4 né 3 trái ớt cay nổ' },
  { id: 'ck-math', name: 'Tính Bill Quán Gà Siêu Tốc', emoji: '➕', tagline: 'Tính nhẩm nhanh 6 hóa đơn combo gà rán & pizza liên hoàn' },
  { id: 'ck-rps', name: 'Oẳn Tù Tì Bếp Gà', emoji: '✂️', tagline: 'Đấu Kéo - Búa - Bao chạm 3 thắng với Thỏ Đầu Bếp Pha Lê' },
  { id: 'ck-simon', name: 'Chuỗi Đèn Lò Nướng', emoji: '🌈', tagline: 'Ghi nhớ & lặp lại chuỗi đèn lò nướng 4 màu đến cấp 5' },
  { id: 'ck-odd-one', name: 'Tìm Món Khác Biệt', emoji: '🔍', tagline: 'Tìm đúng 1 món ẩn khác biệt giữa lưới 16 ô qua 5 vòng tốc độ' },
];

interface EarnedCurrencies {
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  expGained?: number;
}

type OnWinFn = (coins: number, exp: number, label: string) => EarnedCurrencies;

const RewardBanner: React.FC<{ earned: EarnedCurrencies | null; message: string }> = ({
  earned,
  message,
}) => {
  if (!earned) return null;
  return (
    <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 p-3.5 text-center space-y-2">
      <div className="text-xs sm:text-sm font-extrabold">{message}</div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold font-mono-num">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-100 border border-sky-300">
          <KonpeitoIcon size="xs" /> +{earned.dreamTotal.toLocaleString('vi-VN')} Dream
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-pink-100 border border-pink-300">
          <CandyIcon size="xs" /> +{earned.candyTotal.toLocaleString('vi-VN')} Candy
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300">
          <StarIcon size="xs" /> +{earned.starTotal.toLocaleString('vi-VN')} Star
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-200 border border-amber-400 text-amber-950">
          ⚡ +{(earned.expGained || 380).toLocaleString('vi-VN')} EXP
        </span>
      </div>
    </div>
  );
};

// 1. Hứng Đùi Gà Vàng
const CatchChickenGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [basketLane, setBasketLane] = useState(2);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(16);
  const [items, setItems] = useState<Array<{ id: number; lane: number; y: number; kind: 'chicken' | 'crystal' | 'coal' }>>([]);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const laneRef = useRef(2);
  const scoreRef = useRef(0);
  const nextIdRef = useRef(1);
  laneRef.current = basketLane;
  scoreRef.current = score;

  const start = () => {
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(16);
    setBasketLane(2);
    laneRef.current = 2;
    setItems([]);
    setEarned(null);
    setPhase('playing');
    bakeryAudio.playChime();
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const spawn = window.setInterval(() => {
      const r = Math.random();
      const kind = r < 0.6 ? 'chicken' : r < 0.8 ? 'crystal' : 'coal';
      setItems((prev) => [
        ...prev,
        { id: nextIdRef.current++, lane: Math.floor(Math.random() * 5), y: 0, kind },
      ]);
    }, 520);

    const tick = window.setInterval(() => {
      setItems((prev) => {
        const next: typeof prev = [];
        let delta = 0;
        for (const it of prev) {
          const ny = it.y + 11;
          if (ny >= 84 && ny <= 98 && it.lane === laneRef.current) {
            if (it.kind === 'chicken') delta += 1;
            else if (it.kind === 'crystal') delta += 3;
            else delta -= 2;
          } else if (ny < 100) {
            next.push({ ...it, y: ny });
          }
        }
        if (delta !== 0) {
          setScore((s) => Math.max(0, s + delta));
          if (delta > 0) bakeryAudio.playChime();
        }
        return next;
      });
    }, 105);

    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('done');
          const pts = Math.max(1, scoreRef.current);
          setEarned(onWin(165 + pts * 12, 24 + pts, `Hứng được ${scoreRef.current} điểm đùi gà!`));
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(spawn);
      window.clearInterval(tick);
      window.clearInterval(timer);
    };
  }, [phase, onWin]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold font-mono-num">
        <span>Điểm gà: {score}</span>
        <span>Thời gian: {timeLeft}s</span>
      </div>
      <div className="relative h-64 rounded-2xl bg-sky-50 border-2 border-sky-300 overflow-hidden">
        {items.map((it) => (
          <div
            key={it.id}
            className="absolute text-2xl -translate-x-1/2 select-none"
            style={{ left: `${it.lane * 20 + 10}%`, top: `${it.y}%` }}
          >
            {it.kind === 'chicken' ? '🍗' : it.kind === 'crystal' ? '💎' : '🪨'}
          </div>
        ))}
        <div
          className="absolute bottom-2 -translate-x-1/2 text-3xl transition-transform duration-100 select-none"
          style={{ left: `${basketLane * 20 + 10}%` }}
        >
          🧺
        </div>
      </div>
      {phase === 'playing' ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setBasketLane((l) => Math.max(0, l - 1))}
            className="h-12 rounded-2xl bg-sky-100 border-2 border-sky-500 font-extrabold text-sm cursor-pointer active:scale-95"
          >
            ◀ Sang Trái
          </button>
          <button
            type="button"
            onClick={() => setBasketLane((l) => Math.min(4, l + 1))}
            className="h-12 rounded-2xl bg-sky-100 border-2 border-sky-500 font-extrabold text-sm cursor-pointer active:scale-95"
          >
            Sang Phải ▶
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={start}
          className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
        >
          {phase === 'idle' ? '🎮 Bắt Đầu Hứng Gà' : '🔄 Chơi Lại Ván Mới'}
        </button>
      )}
      <RewardBanner earned={earned} message={`Tuyệt vời! Anh hứng được ${score} điểm gà rán giòn!`} />
    </div>
  );
};

// 2. Lật Thẻ Thực Đơn Gà
const ChickenMemoryGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const icons = ['🍗', '🍕', '🧀', '🍯', '🍟', '💎'];
  const buildDeck = () =>
    [...icons, ...icons]
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({ id: idx, emoji }));

  const [cards, setCards] = useState(buildDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const lockRef = useRef(false);

  const reset = () => {
    setCards(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setEarned(null);
    lockRef.current = false;
  };

  const handleFlip = (idx: number) => {
    if (lockRef.current || flipped.includes(idx) || matched.includes(idx)) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      lockRef.current = true;
      const [a, b] = next;
      if (cards[a].emoji === cards[b].emoji) {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        lockRef.current = false;
        bakeryAudio.playChime();
        if (nextMatched.length === cards.length) {
          setEarned(onWin(Math.max(180, 310 - moves * 8), 32, 'Lật Thẻ Thực Đơn Gà'));
        }
      } else {
        window.setTimeout(() => {
          setFlipped([]);
          lockRef.current = false;
        }, 550);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold font-mono-num">
        <span>Số cặp: {matched.length / 2}/6</span>
        <span>Số lượt lật: {moves}</span>
      </div>
      <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
        {cards.map((c, idx) => {
          const open = flipped.includes(idx) || matched.includes(idx);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`h-16 rounded-2xl border-2 text-2xl font-extrabold flex items-center justify-center cursor-pointer transition-transform ${
                matched.includes(idx)
                  ? 'bg-emerald-100 border-emerald-500'
                  : open
                    ? 'bg-amber-50 border-amber-400'
                    : 'bg-sky-100 border-sky-400 hover:bg-sky-200'
              }`}
            >
              {open ? c.emoji : '❓'}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={reset}
        className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer inline-flex items-center justify-center gap-2"
      >
        <RotateCcw className="w-4 h-4" /> Xếp Lại Bộ Thẻ Mới
      </button>
      <RewardBanner earned={earned} message={`Quá đỉnh! Anh mở hết 6 cặp món ngon sau ${moves} lượt!`} />
    </div>
  );
};

// 3. Ghép Đơn Combo Gà
const ORDER_ITEMS = [
  { id: 'drum', label: 'Đùi Gà', emoji: '🍗' },
  { id: 'pizza', label: 'Pizza', emoji: '🍕' },
  { id: 'fries', label: 'Khoai Tây', emoji: '🍟' },
  { id: 'cheese', label: 'Phô Mai', emoji: '🧀' },
  { id: 'honey', label: 'Sốt Mật', emoji: '🍯' },
  { id: 'tea', label: 'Trà Xanh', emoji: '🧋' },
];

const OrderBuilderGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const randomOrder = () =>
    Array.from({ length: 4 }, () => ORDER_ITEMS[Math.floor(Math.random() * ORDER_ITEMS.length)]);

  const [round, setRound] = useState(1);
  const [target, setTarget] = useState(randomOrder);
  const [picked, setPicked] = useState<string[]>([]);
  const [status, setStatus] = useState('Chọn đúng thứ tự 4 món trong đơn hàng!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const pick = (id: string) => {
    if (earned) return;
    const expected = target[picked.length].id;
    if (id !== expected) {
      setPicked([]);
      setStatus('Nhầm thứ tự món rồi! Thử chọn lại từ món đầu tiên của đơn nhé.');
      return;
    }
    const next = [...picked, id];
    setPicked(next);
    bakeryAudio.playChime();
    if (next.length === target.length) {
      if (round >= 3) {
        setStatus('Đã giao trọn 3 đơn combo thần tốc!');
        setEarned(onWin(240, 30, 'Ghép Đơn Combo Gà'));
      } else {
        const nextRound = round + 1;
        setRound(nextRound);
        setTarget(randomOrder());
        setPicked([]);
        setStatus(`Chuẩn xác! Sang đơn hàng #${nextRound}/3 nha anh!`);
      }
    }
  };

  const reset = () => {
    setRound(1);
    setTarget(randomOrder());
    setPicked([]);
    setStatus('Chọn đúng thứ tự 4 món trong đơn hàng!');
    setEarned(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold font-mono-num">
        <span>Đơn hàng: {round}/3</span>
        <span>Đã xếp: {picked.length}/4</span>
      </div>
      <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 text-center space-y-2">
        <div className="text-xs font-extrabold">ĐƠN KHÁCH ĐẶT THEO THỨ TỰ:</div>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {target.map((it, idx) => (
            <span
              key={idx}
              className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1 ${
                idx < picked.length
                  ? 'bg-emerald-200 border-emerald-600'
                  : 'bg-white border-amber-300'
              }`}
            >
              <span>{it.emoji}</span>
              <span>{it.label}</span>
            </span>
          ))}
        </div>
        <p className="text-xs font-bold">{status}</p>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {ORDER_ITEMS.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => pick(it.id)}
            className="h-12 rounded-2xl bg-white hover:bg-sky-50 border-2 border-sky-400 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="text-lg">{it.emoji}</span>
            <span>{it.label}</span>
          </button>
        ))}
      </div>
      {earned && (
        <button
          type="button"
          onClick={reset}
          className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
        >
          🔄 Nhận Ca Đơn Mới
        </button>
      )}
      <RewardBanner earned={earned} message="Tuyệt vời! Anh đóng gói đủ 3 combo siêu chuẩn!" />
    </div>
  );
};

// 4. Đuổi Chuột Trộm Gà
const WhackChickenGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [activeHole, setActiveHole] = useState(-1);
  const [kind, setKind] = useState<'mouse' | 'wing' | 'chili'>('mouse');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  const start = () => {
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(15);
    setEarned(null);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const hop = window.setInterval(() => {
      setActiveHole(Math.floor(Math.random() * 9));
      const r = Math.random();
      setKind(r < 0.55 ? 'mouse' : r < 0.85 ? 'wing' : 'chili');
    }, 620);

    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('done');
          setActiveHole(-1);
          const pts = Math.max(1, scoreRef.current);
          setEarned(onWin(170 + pts * 12, 26, 'Đuổi Chuột Trộm Gà'));
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(hop);
      window.clearInterval(timer);
    };
  }, [phase, onWin]);

  const hit = (idx: number) => {
    if (phase !== 'playing' || idx !== activeHole) return;
    setActiveHole(-1);
    if (kind === 'mouse') {
      setScore((s) => s + 1);
      bakeryAudio.playChime();
    } else if (kind === 'wing') {
      setScore((s) => s + 2);
      bakeryAudio.playChime();
    } else {
      setScore((s) => Math.max(0, s - 1));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold font-mono-num">
        <span>Điểm bảo vệ gà: {score}</span>
        <span>Thời gian: {timeLeft}s</span>
      </div>
      <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
        {Array.from({ length: 9 }).map((_, idx) => {
          const isUp = idx === activeHole;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => hit(idx)}
              className={`h-20 rounded-2xl border-2 text-3xl flex items-center justify-center cursor-pointer transition-transform ${
                isUp ? 'bg-amber-100 border-amber-500 scale-105' : 'bg-sky-50 border-sky-300'
              }`}
            >
              {isUp ? (kind === 'mouse' ? '🐭' : kind === 'wing' ? '🍗' : '🌶️') : '📦'}
            </button>
          );
        })}
      </div>
      {phase !== 'playing' && (
        <button
          type="button"
          onClick={start}
          className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
        >
          {phase === 'idle' ? '🐭 Bắt Đầu Canh Hộp Gà' : '🔄 Chơi Lại Ván Mới'}
        </button>
      )}
      <RewardBanner earned={earned} message={`Tuyệt vời! Anh giữ được ${score} điểm bảo vệ quầy gà!`} />
    </div>
  );
};

// 5. Canh Chảo Chiên Giòn
const FryTimingGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [pos, setPos] = useState(10);
  const [running, setRunning] = useState(false);
  const [hits, setHits] = useState(0);
  const [round, setRound] = useState(1);
  const [msg, setMsg] = useState('Canh kim chạy vào vùng vàng giữa 38% – 62% rồi bấm Vớt Gà!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const dirRef = useRef(1);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setPos((p) => {
        const np = p + dirRef.current * 4;
        if (np >= 96) {
          dirRef.current = -1;
          return 96;
        }
        if (np <= 4) {
          dirRef.current = 1;
          return 4;
        }
        return np;
      });
    }, 30);
    return () => window.clearInterval(t);
  }, [running]);

  const stop = () => {
    if (!running) return;
    const ok = pos >= 38 && pos <= 62;
    const nextHits = hits + (ok ? 1 : 0);
    setHits(nextHits);
    if (ok) bakeryAudio.playChime();
    if (round >= 3) {
      setRunning(false);
      setMsg(`Hoàn tất 3 mẻ gà — Chiên giòn hoàn hảo ${nextHits}/3 lần!`);
      setEarned(onWin(175 + nextHits * 30, 28, 'Canh Chảo Chiên Giòn'));
    } else {
      setRound((r) => r + 1);
      setMsg(ok ? '🍗 Vàng rụm chuẩn xác! Tiếp tục mẻ tiếp theo!' : '💨 Hơi lệch nhịp xíu! Thử lại mẻ sau nha!');
    }
  };

  const start = () => {
    setRound(1);
    setHits(0);
    setPos(10);
    setEarned(null);
    setMsg('Canh kim chạy vào vùng vàng giữa rồi bấm Vớt Gà!');
    setRunning(true);
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Mẻ gà: {round}/3</span>
        <span>Chuẩn giòn: {hits}</span>
      </div>
      <div className="relative h-12 rounded-2xl bg-sky-100 border-2 border-sky-400 overflow-hidden">
        <div
          className="absolute top-0 bottom-0 bg-amber-300 border-x-2 border-amber-600"
          style={{ left: '38%', width: '24%' }}
        />
        <div
          className="absolute top-1 bottom-1 w-2.5 rounded-full bg-rose-600 -translate-x-1/2"
          style={{ left: `${pos}%` }}
        />
      </div>
      <p className="text-xs font-bold">{msg}</p>
      {running ? (
        <button
          type="button"
          onClick={stop}
          className="w-full h-12 rounded-2xl bg-amber-200 hover:bg-amber-300 border-2 border-amber-600 font-extrabold text-sm cursor-pointer"
        >
          🔥 Vớt Đùi Gà Ngay!
        </button>
      ) : (
        <button
          type="button"
          onClick={start}
          className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
        >
          🍳 Bắt Đầu Chiên 3 Mẻ Gà
        </button>
      )}
      <RewardBanner earned={earned} message={`Bếp trưởng chiên chuẩn ${hits}/3 mẻ gà vàng rụm!`} />
    </div>
  );
};

// 6. Đoán Vị Sốt Chấm
const SAUCE_QUESTIONS = [
  { clue: 'Hoa đậu biếc xanh ngọc hòa mật ong rừng ngọt dịu, bóng mượt.', answer: 'Sốt Mật Ong Hoa Đậu Biếc', opts: ['Sốt Mật Ong Hoa Đậu Biếc', 'Sốt Tương Ớt Cay', 'Sốt Xì Dầu Tỏi Đen'] },
  { clue: 'Bơ Pháp lạt đun chảy với tỏi phi thơm nức và kem sữa béo mịn.', answer: 'Sốt Bơ Pháp Tỏi Phi', opts: ['Sốt Cam Yuzu', 'Sốt Bơ Pháp Tỏi Phi', 'Sốt Dâu Tằm Đêm'] },
  { clue: 'Phô mai Cheddar tan chảy sánh mịn rắc chút tiêu trắng dịu nhẹ.', answer: 'Sốt Phô Mai Cheddar Tuyết', opts: ['Sốt Phô Mai Cheddar Tuyết', 'Sốt Trứng Muối', 'Sốt Tương Ớt Gochujang'] },
  { clue: 'Lòng đỏ trứng muối nghiền cát vàng óng quyện lá cà ri thơm.', answer: 'Sốt Trứng Muối Hoàng Kim', opts: ['Sốt Mật Ong Hoa Đậu Biếc', 'Sốt Trứng Muối Hoàng Kim', 'Sốt Xì Dầu Tỏi Đen'] },
  { clue: 'Ớt đỏ Hàn Quốc cay nồng quyện mạch nha và mè trắng rang.', answer: 'Sốt Cay Gochujang', opts: ['Sốt Cam Yuzu', 'Sốt Phô Mai Cheddar Tuyết', 'Sốt Cay Gochujang'] },
  { clue: 'Cam vàng Nhật Bản thơm thanh kết hợp lá bạc hà mát lạnh.', answer: 'Sốt Cam Yuzu Bạc Hà', opts: ['Sốt Cam Yuzu Bạc Hà', 'Sốt Bơ Pháp Tỏi Phi', 'Sốt Trứng Muối Hoàng Kim'] },
];

const SauceQuizGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const q = SAUCE_QUESTIONS[idx];
  const answer = (opt: string) => {
    if (earned) return;
    const isOk = opt === q.answer;
    const nextCorrect = correct + (isOk ? 1 : 0);
    setCorrect(nextCorrect);
    if (isOk) bakeryAudio.playChime();
    if (idx >= SAUCE_QUESTIONS.length - 1) {
      setEarned(onWin(175 + nextCorrect * 15, 28, 'Đoán Vị Sốt Chấm'));
    } else {
      setIdx((i) => i + 1);
    }
  };

  const reset = () => {
    setIdx(0);
    setCorrect(0);
    setEarned(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Câu hỏi: {idx + 1}/6</span>
        <span>Đúng: {correct}</span>
      </div>
      <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 text-center">
        <div className="text-xs font-bold mb-1">Nguyên liệu đặc trưng:</div>
        <div className="text-sm font-extrabold">{q.clue}</div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {q.opts.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => answer(opt)}
            className="min-h-12 px-3 py-2 rounded-2xl bg-white hover:bg-sky-50 border-2 border-sky-400 font-extrabold text-xs cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
      {earned && (
        <button
          type="button"
          onClick={reset}
          className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
        >
          🔄 Đoán Bộ Câu Mới
        </button>
      )}
      <RewardBanner earned={earned} message={`Anh đoán đúng ${correct}/6 công thức sốt gà rán!`} />
    </div>
  );
};

// 7. Xúc Xắc Tiệc Gà Rán
const ChickenDiceGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [bet, setBet] = useState<'tai' | 'xiu' | 'double'>('tai');
  const [dice, setDice] = useState<[number, number]>([4, 5]);
  const [msg, setMsg] = useState('Chọn cửa Tài, Xỉu hoặc Đôi Gà Vàng rồi tung xúc xắc!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const roll = () => {
    const a = 1 + Math.floor(Math.random() * 6);
    const b = 1 + Math.floor(Math.random() * 6);
    const sum = a + b;
    setDice([a, b]);
    const won =
      (bet === 'tai' && sum >= 8) ||
      (bet === 'xiu' && sum <= 6) ||
      (bet === 'double' && a === b);
    if (won) {
      bakeryAudio.playChime();
      setMsg(`🎲 Tổng ${sum} (${a} + ${b}) — Trúng lớn rồi anh!`);
      setEarned(onWin(bet === 'double' ? 290 : 215, 26, 'Xúc Xắc Tiệc Gà Rán'));
    } else {
      setMsg(`🎲 Tổng ${sum} (${a} + ${b}) — Tặng quà khích lệ & mời anh tung ván mới!`);
      setEarned(onWin(120, 14, 'Xúc Xắc Tiệc Gà Rán'));
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex justify-center gap-4 text-4xl py-2">
        <span className="w-16 h-16 rounded-2xl bg-sky-50 border-2 border-sky-400 inline-flex items-center justify-center font-extrabold">
          {dice[0]}
        </span>
        <span className="w-16 h-16 rounded-2xl bg-sky-50 border-2 border-sky-400 inline-flex items-center justify-center font-extrabold">
          {dice[1]}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: 'xiu' as const, label: 'Xỉu (2–6)' },
          { id: 'tai' as const, label: 'Tài (8–12)' },
          { id: 'double' as const, label: 'Đôi Gà Vàng' },
        ].map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setBet(o.id)}
            className={`h-11 rounded-2xl border-2 text-xs font-extrabold cursor-pointer ${
              bet === o.id ? 'bg-sky-200 border-sky-600' : 'bg-white border-sky-300'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <p className="text-xs font-bold">{msg}</p>
      <button
        type="button"
        onClick={roll}
        className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
      >
        🎲 Tung Xúc Xắc Tiệc Gà
      </button>
      <RewardBanner earned={earned} message={msg} />
    </div>
  );
};

// 8. Dò Hộp Gà Giòn 4×4
const ChickenMinesGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const makeBoard = () => {
    const bombs = new Set<number>();
    while (bombs.size < 3) bombs.add(Math.floor(Math.random() * 16));
    return Array.from({ length: 16 }, (_, i) => (bombs.has(i) ? 'chili' : 'chicken'));
  };

  const [board, setBoard] = useState<Array<'chili' | 'chicken'>>(makeBoard);
  const [opened, setOpened] = useState<number[]>([]);
  const [busted, setBusted] = useState(false);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const safeOpened = opened.filter((i) => board[i] === 'chicken').length;

  const openCell = (idx: number) => {
    if (busted || earned || opened.includes(idx)) return;
    const next = [...opened, idx];
    setOpened(next);
    if (board[idx] === 'chili') {
      setBusted(true);
    } else {
      bakeryAudio.playChime();
    }
  };

  const cashOut = () => {
    if (busted || earned || safeOpened === 0) return;
    setEarned(onWin(155 + safeOpened * 24, 26, 'Dò Hộp Gà Giòn'));
  };

  const reset = () => {
    setBoard(makeBoard());
    setOpened([]);
    setBusted(false);
    setEarned(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Hộp gà an toàn: {safeOpened}/13</span>
        <span>Ớt cay ẩn: 3</span>
      </div>
      <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
        {board.map((cell, idx) => {
          const isOpen = opened.includes(idx) || busted;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => openCell(idx)}
              className={`h-14 rounded-2xl border-2 text-xl font-extrabold flex items-center justify-center cursor-pointer ${
                !isOpen
                  ? 'bg-sky-100 hover:bg-sky-200 border-sky-400'
                  : cell === 'chili'
                    ? 'bg-rose-100 border-rose-500'
                    : 'bg-amber-50 border-amber-400'
              }`}
            >
              {isOpen ? (cell === 'chili' ? '🌶️' : '🍗') : '📦'}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        {!busted && !earned && safeOpened > 0 && (
          <button
            type="button"
            onClick={cashOut}
            className="flex-1 h-11 rounded-2xl bg-emerald-200 hover:bg-emerald-300 border-2 border-emerald-600 font-extrabold text-xs cursor-pointer"
          >
            💰 Chốt Thưởng ({safeOpened} hộp gà)
          </button>
        )}
        <button
          type="button"
          onClick={reset}
          className="flex-1 h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-xs cursor-pointer"
        >
          🔄 Mở Bảng Hộp Mới
        </button>
      </div>
      {busted && !earned && (
        <div className="text-center text-xs font-extrabold text-rose-700">
          🌶️ Trúng trái ớt siêu cay rồi! Mở bảng mới để thử lại nha anh!
        </div>
      )}
      <RewardBanner earned={earned} message={`Chốt thành công ${safeOpened} hộp gà giòn rụm!`} />
    </div>
  );
};

// 9. Tính Bill Quán Gà Siêu Tốc
const ChickenMathGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const genQ = () => {
    const a = 15 + Math.floor(Math.random() * 45);
    const b = 12 + Math.floor(Math.random() * 38);
    const ans = a + b;
    const opts = [ans, ans + 5, ans - 4, ans + 10].sort(() => Math.random() - 0.5);
    return { text: `Đơn gà ${a} + Pizza ${b} = ?`, ans, opts };
  };

  const [step, setStep] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [q, setQ] = useState(genQ);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const pick = (v: number) => {
    if (earned) return;
    const ok = v === q.ans;
    const nextCorrect = correct + (ok ? 1 : 0);
    setCorrect(nextCorrect);
    if (ok) bakeryAudio.playChime();
    if (step >= 6) {
      setEarned(onWin(175 + nextCorrect * 18, 28, 'Tính Bill Quán Gà'));
    } else {
      setStep((s) => s + 1);
      setQ(genQ());
    }
  };

  const reset = () => {
    setStep(1);
    setCorrect(0);
    setQ(genQ());
    setEarned(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Hóa đơn: {step}/6</span>
        <span>Chuẩn xác: {correct}</span>
      </div>
      <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-5 text-center text-lg font-extrabold font-mono-num">
        {q.text}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {q.opts.map((opt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => pick(opt)}
            className="h-12 rounded-2xl bg-white hover:bg-sky-50 border-2 border-sky-400 font-extrabold text-base font-mono-num cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
      {earned && (
        <button
          type="button"
          onClick={reset}
          className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
        >
          🔄 Tính Ca Mới
        </button>
      )}
      <RewardBanner earned={earned} message={`Thu ngân siêu tốc tính đúng ${correct}/6 hóa đơn!`} />
    </div>
  );
};

// 10. Oẳn Tù Tì Bếp Gà
const ChickenRpsGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const moves = [
    { id: 'rock', label: 'Đùi Gà (Búa)', emoji: '🍗' },
    { id: 'scissors', label: 'Kéo Cắt Pizza', emoji: '✂️' },
    { id: 'paper', label: 'Hộp Bánh (Bao)', emoji: '🍕' },
  ] as const;

  const [me, setMe] = useState(0);
  const [bot, setBot] = useState(0);
  const [log, setLog] = useState('Chọn Đùi Gà, Kéo hoặc Hộp Bánh để đấu chạm 3 với Thỏ Đầu Bếp!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const play = (id: 'rock' | 'scissors' | 'paper') => {
    if (earned) return;
    const botPick = moves[Math.floor(Math.random() * 3)].id;
    let nextMe = me;
    let nextBot = bot;
    if (id === botPick) {
      setLog(`Hòa! Thỏ Đầu Bếp cũng ra ${moves.find((m) => m.id === botPick)?.emoji}.`);
    } else if (
      (id === 'rock' && botPick === 'scissors') ||
      (id === 'scissors' && botPick === 'paper') ||
      (id === 'paper' && botPick === 'rock')
    ) {
      nextMe += 1;
      setMe(nextMe);
      bakeryAudio.playChime();
      setLog(`Anh thắng hiệp này! Thỏ Đầu Bếp ra ${moves.find((m) => m.id === botPick)?.emoji}.`);
    } else {
      nextBot += 1;
      setBot(nextBot);
      setLog(`Thỏ Đầu Bếp thắng hiệp này với ${moves.find((m) => m.id === botPick)?.emoji}!`);
    }
    if (nextMe >= 3) {
      setEarned(onWin(230, 28, 'Oẳn Tù Tì Bếp Gà'));
    } else if (nextBot >= 3) {
      setEarned(onWin(130, 16, 'Oẳn Tù Tì Bếp Gà'));
    }
  };

  const reset = () => {
    setMe(0);
    setBot(0);
    setLog('Chọn Đùi Gà, Kéo hoặc Hộp Bánh để đấu chạm 3 với Thỏ Đầu Bếp!');
    setEarned(null);
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex justify-center gap-6 text-sm font-extrabold font-mono-num">
        <span>Anh: {me}/3</span>
        <span>Thỏ Đầu Bếp: {bot}/3</span>
      </div>
      <p className="text-xs font-bold bg-sky-50 border border-sky-300 rounded-2xl p-3">{log}</p>
      <div className="grid grid-cols-3 gap-2.5">
        {moves.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => play(m.id)}
            className="h-16 rounded-2xl bg-white hover:bg-sky-50 border-2 border-sky-400 font-extrabold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer"
          >
            <span className="text-2xl">{m.emoji}</span>
            <span>{m.label}</span>
          </button>
        ))}
      </div>
      {earned && (
        <button
          type="button"
          onClick={reset}
          className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
        >
          🔄 Đấu Lại Hiệp Mới
        </button>
      )}
      <RewardBanner earned={earned} message={me >= 3 ? 'Anh hạ gục Thỏ Đầu Bếp Pha Lê!' : 'Quà khích lệ trận đấu siêu dễ thương!'} />
    </div>
  );
};

// 11. Chuỗi Đèn Lò Nướng
const ChickenSimonGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const pads = [
    { id: 0, label: 'Vàng Giòn', bg: 'bg-amber-200 border-amber-500' },
    { id: 1, label: 'Pha Lê', bg: 'bg-sky-200 border-sky-500' },
    { id: 2, label: 'Dâu Tây', bg: 'bg-pink-200 border-pink-500' },
    { id: 3, label: 'Bạc Hà', bg: 'bg-emerald-200 border-emerald-500' },
  ];

  const [seq, setSeq] = useState<number[]>([]);
  const [lit, setLit] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [showing, setShowing] = useState(false);
  const [msg, setMsg] = useState('Bấm Bắt Đầu để xem đèn lò nướng nhấp nháy!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const playSequence = useCallback((list: number[]) => {
    setShowing(true);
    setStep(0);
    list.forEach((padId, i) => {
      window.setTimeout(() => {
        setLit(padId);
        bakeryAudio.playChime();
        window.setTimeout(() => {
          setLit(null);
          if (i === list.length - 1) {
            setShowing(false);
            setMsg(`Lặp lại ${list.length} đèn nào anh!`);
          }
        }, 320);
      }, i * 520 + 250);
    });
  }, []);

  const start = () => {
    const first = [Math.floor(Math.random() * 4)];
    setSeq(first);
    setEarned(null);
    setMsg('Quan sát chuỗi đèn lò nướng...');
    playSequence(first);
  };

  const press = (id: number) => {
    if (showing || seq.length === 0 || earned) return;
    setLit(id);
    window.setTimeout(() => setLit(null), 180);
    if (id !== seq[step]) {
      setMsg('Nhầm đèn lò nướng rồi! Bấm Bắt Đầu để thử lại nha!');
      setSeq([]);
      return;
    }
    bakeryAudio.playChime();
    const nextStep = step + 1;
    if (nextStep === seq.length) {
      if (seq.length >= 5) {
        setMsg('Xuất sắc! Ghi nhớ trọn vẹn 5 cấp đèn lò nướng!');
        setEarned(onWin(260, 32, 'Chuỗi Đèn Lò Nướng'));
      } else {
        const nextSeq = [...seq, Math.floor(Math.random() * 4)];
        setSeq(nextSeq);
        setMsg(`Chuẩn! Chuẩn bị cấp ${nextSeq.length}/5...`);
        playSequence(nextSeq);
      }
    } else {
      setStep(nextStep);
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="text-xs font-extrabold font-mono-num">Cấp độ lò: {seq.length}/5</div>
      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        {pads.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => press(p.id)}
            className={`h-20 rounded-2xl border-2 font-extrabold text-xs cursor-pointer transition-transform ${
              p.bg
            } ${lit === p.id ? 'scale-105 ring-4 ring-sky-400' : ''}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="text-xs font-bold">{msg}</p>
      <button
        type="button"
        onClick={start}
        className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
      >
        🌈 {seq.length === 0 ? 'Bắt Đầu Đèn Lò Nướng' : 'Chơi Lại Từ Cấp 1'}
      </button>
      <RewardBanner earned={earned} message="Trí nhớ bếp trưởng siêu đỉnh qua đủ 5 cấp!" />
    </div>
  );
};

// 12. Tìm Món Khác Biệt
const ODD_SETS = [
  { main: '🍗', odd: '🍖' },
  { main: '🍕', odd: '🧀' },
  { main: '🍟', odd: '🥨' },
  { main: '🍯', odd: '🧈' },
  { main: '🧋', odd: '🥤' },
];

const OddOneOutGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const buildRound = (rIdx: number) => {
    const pair = ODD_SETS[rIdx % ODD_SETS.length];
    return { pair, oddIndex: Math.floor(Math.random() * 16) };
  };

  const [round, setRound] = useState(0);
  const [board, setBoard] = useState(() => buildRound(0));
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const pick = (idx: number) => {
    if (earned) return;
    if (idx !== board.oddIndex) return;
    bakeryAudio.playChime();
    if (round >= 4) {
      setEarned(onWin(225, 28, 'Tìm Món Khác Biệt'));
    } else {
      const next = round + 1;
      setRound(next);
      setBoard(buildRound(next));
    }
  };

  const reset = () => {
    setRound(0);
    setBoard(buildRound(0));
    setEarned(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Vòng mắt tinh: {round + 1}/5</span>
        <span>Tìm: {board.pair.odd}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
        {Array.from({ length: 16 }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => pick(idx)}
            className="h-14 rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-300 text-2xl flex items-center justify-center cursor-pointer"
          >
            {idx === board.oddIndex ? board.pair.odd : board.pair.main}
          </button>
        ))}
      </div>
      {earned && (
        <button
          type="button"
          onClick={reset}
          className="w-full h-11 rounded-2xl bg-sky-200 hover:bg-sky-300 border-2 border-sky-600 font-extrabold text-sm cursor-pointer"
        >
          🔄 Chơi Lại 5 Vòng
        </button>
      )}
      <RewardBanner earned={earned} message="Mắt siêu tinh! Anh tìm đúng tất cả món khác biệt!" />
    </div>
  );
};

export const ChickenShopMinigamesPanel: React.FC = () => {
  const { entertainment, rewardActivity } = useBakery();
  const [activeId, setActiveId] = useState<ChickenMinigameId>('ck-catch');

  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandy = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStar = useMemo(() => getTotalStarCount(entertainment), [entertainment]);

  const handleReward = useCallback<OnWinFn>(
    (coins, exp, label) => {
      triggerSparkleMagicBurst();
      return rewardActivity({
        locationId: 'crystal-chicken-shop',
        coins,
        exp,
        spiritExp: 14,
        toastText: `🍗 Thắng ${label} tại Tiệm Gà Rán Pha Lê Xanh!`,
      });
    },
    [rewardActivity]
  );

  const meta =
    CHICKEN_SHOP_12_MINIGAMES.find((g) => g.id === activeId) || CHICKEN_SHOP_12_MINIGAMES[0];

  return (
    <section className="space-y-4 tbgm-permanent-black">
      <div className="bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
        <div className="rounded-2xl bg-white/92 border border-sky-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl flex items-center gap-2">
                <Award className="w-5 h-5" />
                <span>🎮 12 Minigame Tiệm Gà Rán Pha Lê Xanh</span>
              </h2>
              <p className="text-xs font-semibold">
                Chơi ngay tại Tiệm Gà Rán để rinh trọn 3 loại tiền ảo Dream · Candy · Star &amp; ⚡ +350~400 EXP / ván!
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold font-mono-num">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-300">
                <KonpeitoIcon size="xs" /> {totalDream.toLocaleString('vi-VN')}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-pink-50 border border-pink-300">
                <CandyIcon size="xs" /> {totalCandy.toLocaleString('vi-VN')}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300">
                <StarIcon size="xs" /> {totalStar.toLocaleString('vi-VN')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CHICKEN_SHOP_12_MINIGAMES.map((g, idx) => {
              const active = g.id === activeId;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveId(g.id)}
                  className={`h-9 px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    active
                      ? 'bg-sky-200 border-2 border-sky-600 shadow-xs'
                      : 'bg-white border border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  <span>{g.emoji}</span>
                  <span>
                    {idx + 1}. {g.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bakery-card rounded-3xl p-4 sm:p-6 border border-sky-300">
        <div className="rounded-2xl bg-white/94 border border-sky-200 p-5 sm:p-6 space-y-5">
          <div className="text-center space-y-1 pb-3 border-b border-sky-200">
            <div className="inline-flex items-center gap-1.5 text-sm font-extrabold">
              <Sparkles className="w-4 h-4" />
              <span>
                {meta.emoji} {meta.name}
              </span>
            </div>
            <p className="text-xs font-semibold">{meta.tagline}</p>
          </div>

          {activeId === 'ck-catch' && <CatchChickenGame onWin={handleReward} />}
          {activeId === 'ck-memory' && <ChickenMemoryGame onWin={handleReward} />}
          {activeId === 'ck-order' && <OrderBuilderGame onWin={handleReward} />}
          {activeId === 'ck-whack' && <WhackChickenGame onWin={handleReward} />}
          {activeId === 'ck-fry-timing' && <FryTimingGame onWin={handleReward} />}
          {activeId === 'ck-sauce-quiz' && <SauceQuizGame onWin={handleReward} />}
          {activeId === 'ck-dice' && <ChickenDiceGame onWin={handleReward} />}
          {activeId === 'ck-mines' && <ChickenMinesGame onWin={handleReward} />}
          {activeId === 'ck-math' && <ChickenMathGame onWin={handleReward} />}
          {activeId === 'ck-rps' && <ChickenRpsGame onWin={handleReward} />}
          {activeId === 'ck-simon' && <ChickenSimonGame onWin={handleReward} />}
          {activeId === 'ck-odd-one' && <OddOneOutGame onWin={handleReward} />}
        </div>
      </div>
    </section>
  );
};
