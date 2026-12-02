import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, RotateCcw, Sparkles } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { EntertainmentLocation } from '../../data/entertainmentData';
import {
  CandyIcon,
  KonpeitoIcon,
  StarIcon,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
} from '../../components/KonpeitoIcon';
import { bakeryAudio } from '../../utils/helpers';
import { triggerSparkleMagicBurst } from '../../utils/confetti';

export type MinigameId =
  | 'mg-catch-chicken'
  | 'mg-memory-cards'
  | 'mg-number-guess'
  | 'mg-rps-duel'
  | 'mg-whack-mole'
  | 'mg-color-match'
  | 'mg-reaction-dash'
  | 'mg-quick-math'
  | 'mg-mini-mines'
  | 'mg-crystal-dice'
  | 'mg-simon-lights'
  | 'mg-perfect-flip';

export interface MinigameMeta {
  id: MinigameId;
  name: string;
  emoji: string;
  tagline: string;
}

export const TWELVE_MINIGAMES_META: MinigameMeta[] = [
  { id: 'mg-catch-chicken', name: 'Bắt Miếng Gà Rơi', emoji: '🍗', tagline: 'Hứng đùi gà vàng rụm, né than cháy khét trong 18 giây' },
  { id: 'mg-memory-cards', name: 'Lật Thẻ Nhớ Món Ngon', emoji: '🃏', tagline: 'Tìm đủ 6 cặp món gà rán & pizza ẩn sau 12 ô thẻ' },
  { id: 'mg-number-guess', name: 'Giải Mã Két Sắt Pha Lê', emoji: '🔐', tagline: 'Đoán mật mã bí mật 1–50 với gợi ý nóng/lạnh' },
  { id: 'mg-rps-duel', name: 'Oẳn Tù Tì Bếp Trưởng', emoji: '✂️', tagline: 'Đấu trí thắng 3 ván trước Thỏ Đầu Bếp Pha Lê' },
  { id: 'mg-whack-mole', name: 'Đập Chuột Hộp Gà', emoji: '🐭', tagline: 'Gõ nhanh chuột tinh nghịch & nhặt đùi gà vàng trên lưới 3×3' },
  { id: 'mg-color-match', name: 'Pha Màu Pha Lê Chuẩn', emoji: '🎨', tagline: 'Chọn đúng màu chữ thật thay vì chữ viết để qua 8 vòng' },
  { id: 'mg-reaction-dash', name: 'Phản Xạ Tia Chớp', emoji: '⚡', tagline: 'Đo tốc độ phản xạ mili-giây khi đèn hiệu bật xanh' },
  { id: 'mg-quick-math', name: 'Toán Nhanh Tính Bill Quán', emoji: '➕', tagline: 'Giải nhanh 6 phép tính nhẩm đơn gà & pizza liên hoàn' },
  { id: 'mg-mini-mines', name: 'Dò Mìn Hộp Gà 4×4', emoji: '💣', tagline: 'Mở ô nhặt xu an toàn & rút thưởng trước khi trúng ớt siêu cay' },
  { id: 'mg-crystal-dice', name: 'Đổ Xúc Xắc Pha Lê', emoji: '🎲', tagline: 'Dự đoán Tài / Xỉu / Số 7 May Mắn với 2 viên xúc xắc' },
  { id: 'mg-simon-lights', name: 'Ghi Nhớ Chuỗi Đèn Bếp', emoji: '🌈', tagline: 'Ghi nhớ và bấm lại chuỗi 4 ô đèn màu pha lê ngày càng dài' },
  { id: 'mg-perfect-flip', name: 'Lật Pizza Đúng Nhịp', emoji: '🍕', tagline: 'Dừng kim căn chuẩn giữa vùng vàng qua 4 lần lật bánh' },
];

interface EarnedCurrencies {
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  expGained?: number;
}

interface TwelveMinigamesViewProps {
  location: EntertainmentLocation;
  HeaderBar: React.ReactNode;
}

const GameRewardBanner: React.FC<{
  title: string;
  earned: EarnedCurrencies | null;
  onRestart: () => void;
}> = ({ title, earned, onRestart }) => (
  <div className="rounded-2xl p-4 bg-sky-50 border-2 border-sky-400 space-y-2.5 text-center tbgm-permanent-black">
    <div className="font-display font-extrabold text-base">{title}</div>
    {earned && (
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold font-mono-num">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border border-sky-300">
          <KonpeitoIcon size="xs" /> +{earned.dreamTotal.toLocaleString('vi-VN')} Dream
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border border-pink-300">
          <CandyIcon size="xs" /> +{earned.candyTotal.toLocaleString('vi-VN')} Candy
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border border-amber-300">
          <StarIcon size="xs" /> +{earned.starTotal.toLocaleString('vi-VN')} Star
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-400 text-amber-950">
          ⚡ +{(earned.expGained || 380).toLocaleString('vi-VN')} EXP
        </span>
      </div>
    )}
    <button
      type="button"
      onClick={onRestart}
      className="min-h-[44px] px-5 rounded-2xl text-xs font-extrabold bg-gradient-to-r from-sky-200 via-cyan-200 to-amber-200 border-2 border-sky-500 inline-flex items-center gap-1.5 cursor-pointer"
    >
      <RotateCcw className="w-4 h-4" />
      <span>Chơi Lại Ván Mới</span>
    </button>
  </div>
);

// ============================================================================
// 1. BẮT MIẾNG GÀ RƠI
// ============================================================================
const CatchChickenGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'GAME_OVER'>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(18);
  const [drops, setDrops] = useState<Array<{ id: number; x: number; y: number; emoji: string; pts: number }>>([]);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const scoreRef = useRef(0);

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(18);
    setDrops([]);
    setEarned(null);
    setPhase('PLAYING');
  };

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const countdown = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('GAME_OVER');
          const finalScore = Math.max(10, scoreRef.current);
          setEarned(onWin(120 + finalScore * 2, 36 + Math.floor(finalScore / 5), 'Bắt Miếng Gà Rơi'));
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const spawner = window.setInterval(() => {
      const pool = [
        { emoji: '🍗', pts: 10 },
        { emoji: '🍕', pts: 12 },
        { emoji: '⭐', pts: 15 },
        { emoji: '🖤', pts: -8 },
      ];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      setDrops((prev) => [
        ...prev.slice(-9),
        {
          id: Date.now() + Math.random(),
          x: 8 + Math.random() * 80,
          y: 10 + Math.random() * 72,
          emoji: pick.emoji,
          pts: pick.pts,
        },
      ]);
    }, 620);

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(spawner);
    };
  }, [phase, onWin]);

  const tapDrop = (id: number, pts: number) => {
    setDrops((prev) => prev.filter((d) => d.id !== id));
    const next = Math.max(0, scoreRef.current + pts);
    scoreRef.current = next;
    setScore(next);
    if (pts > 0) bakeryAudio.playChime();
  };

  return (
    <div className="space-y-4">
      {phase === 'TITLE_MENU' && (
        <div className="text-center py-6 space-y-3">
          <div className="text-5xl">🍗🍕⭐</div>
          <p className="text-xs sm:text-sm font-bold max-w-md mx-auto">
            Chạm nhanh vào đùi gà (+10), pizza (+12) và sao pha lê (+15) xuất hiện trên bàn, tránh than cháy (-8) trong 18 giây!
          </p>
          <button
            type="button"
            onClick={start}
            className="min-h-[44px] px-6 rounded-2xl text-sm font-extrabold bg-sky-200 border-2 border-sky-600 cursor-pointer"
          >
            Bắt Đầu Chơi
          </button>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold font-mono-num">
            <span>Điểm: {score}</span>
            <span>Thời gian: {timeLeft}s</span>
          </div>
          <div className="relative h-64 rounded-3xl bg-gradient-to-b from-sky-100 via-white to-amber-50 border-2 border-sky-400 overflow-hidden select-none">
            {drops.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => tapDrop(d.id, d.pts)}
                style={{ left: `${d.x}%`, top: `${d.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl bg-white/95 border border-sky-400 shadow-sm text-2xl flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                {d.emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'GAME_OVER' && (
        <GameRewardBanner
          title={`🎉 Hoàn tất! Anh bắt được ${score} điểm!`}
          earned={earned}
          onRestart={start}
        />
      )}
    </div>
  );
};

// ============================================================================
// 2. LẬT THẺ NHỚ MÓN NGON (4x3)
// ============================================================================
const MEMORY_ICONS = ['🍗', '🍕', '🧀', '🍟', '🧋', '🧁'];

const MemoryCardsGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const buildDeck = () =>
    [...MEMORY_ICONS, ...MEMORY_ICONS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({ id: idx, emoji, matched: false }));

  const [cards, setCards] = useState(buildDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const lockRef = useRef(false);

  const reset = () => {
    lockRef.current = false;
    setCards(buildDeck());
    setFlipped([]);
    setMoves(0);
    setEarned(null);
  };

  const handleFlip = (idx: number) => {
    if (lockRef.current || flipped.includes(idx) || cards[idx].matched) return;
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (cards[a].emoji === cards[b].emoji) {
        bakeryAudio.playChime();
        const updated = cards.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        setCards(updated);
        setFlipped([]);
        if (updated.every((c) => c.matched)) {
          setEarned(onWin(220, 50, 'Lật Thẻ Nhớ Món Ngon'));
        }
      } else {
        lockRef.current = true;
        window.setTimeout(() => {
          setFlipped([]);
          lockRef.current = false;
        }, 520);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-extrabold font-mono-num">
        <span>Số lượt lật: {moves}</span>
        <span>Đã ghép: {cards.filter((c) => c.matched).length / 2} / 6 cặp</span>
      </div>
      <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
        {cards.map((c, idx) => {
          const shown = c.matched || flipped.includes(idx);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`h-16 sm:h-20 rounded-2xl border-2 text-2xl font-extrabold flex items-center justify-center cursor-pointer transition-transform ${
                c.matched
                  ? 'bg-emerald-100 border-emerald-500'
                  : shown
                    ? 'bg-amber-100 border-amber-500'
                    : 'bg-sky-100 border-sky-400 hover:bg-sky-200'
              }`}
            >
              {shown ? c.emoji : '💎'}
            </button>
          );
        })}
      </div>
      {earned && (
        <GameRewardBanner
          title={`🧠 Tuyệt vời! Hoàn thành bàn thẻ nhớ sau ${moves} lượt!`}
          earned={earned}
          onRestart={reset}
        />
      )}
    </div>
  );
};

// ============================================================================
// 3. GIẢI MÃ KÉT SẮT PHA LÊ (1–50)
// ============================================================================
const NumberGuessGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const [target, setTarget] = useState(() => 1 + Math.floor(Math.random() * 50));
  const [input, setInput] = useState('');
  const [hint, setHint] = useState('Nhập một số từ 1 đến 50 để mở khóa két sắt Dream!');
  const [tries, setTries] = useState(0);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const reset = () => {
    setTarget(1 + Math.floor(Math.random() * 50));
    setInput('');
    setHint('Nhập một số từ 1 đến 50 để mở khóa két sắt Dream!');
    setTries(0);
    setEarned(null);
  };

  const submitGuess = () => {
    if (earned) return;
    const val = Math.floor(Number(input));
    if (!Number.isFinite(val) || val < 1 || val > 50) {
      setHint('Vui lòng nhập số hợp lệ từ 1 đến 50 nha anh!');
      return;
    }
    const nextTries = tries + 1;
    setTries(nextTries);
    setInput('');
    if (val === target) {
      bakeryAudio.playChime();
      setHint(`🔓 CHÍNH XÁC! Mật mã là ${target}!`);
      setEarned(onWin(Math.max(150, 270 - nextTries * 15), 48, 'Giải Mã Két Sắt Pha Lê'));
    } else if (val < target) {
      setHint(`⬆️ Số ${val} hơi NHỎ hơn mật mã bí mật (Thử số lớn hơn)!`);
    } else {
      setHint(`⬇️ Số ${val} hơi LỚN hơn mật mã bí mật (Thử số nhỏ hơn)!`);
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto text-center">
      <div className="text-4xl">🔐💎</div>
      <p className="text-xs sm:text-sm font-bold">{hint}</p>
      <div className="text-xs font-mono-num font-extrabold">Số lần đoán: {tries}</div>
      {!earned ? (
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            max={50}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitGuess()}
            placeholder="1 – 50"
            className="flex-1 min-h-[44px] px-4 rounded-2xl border-2 border-sky-400 bg-white text-center font-mono-num font-extrabold text-base"
          />
          <button
            type="button"
            onClick={submitGuess}
            className="min-h-[44px] px-5 rounded-2xl text-xs sm:text-sm font-extrabold bg-sky-200 border-2 border-sky-600 cursor-pointer"
          >
            Kiểm Tra
          </button>
        </div>
      ) : (
        <GameRewardBanner
          title={`🔐 Mở khóa két sắt thành công sau ${tries} lần đoán!`}
          earned={earned}
          onRestart={reset}
        />
      )}
    </div>
  );
};

// ============================================================================
// 4. OẲN TÙ TÌ BẾP TRƯỞNG
// ============================================================================
const RPS_CHOICES = [
  { id: 'rock', label: 'Búa', emoji: '✊', beats: 'scissors' },
  { id: 'paper', label: 'Bao', emoji: '🖐️', beats: 'rock' },
  { id: 'scissors', label: 'Kéo', emoji: '✌️', beats: 'paper' },
] as const;

const RpsDuelGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const [playerWins, setPlayerWins] = useState(0);
  const [botWins, setBotWins] = useState(0);
  const [lastRound, setLastRound] = useState('Chọn Kéo, Búa hoặc Bao — ai thắng 3 hiệp trước sẽ thắng chung cuộc!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const reset = () => {
    setPlayerWins(0);
    setBotWins(0);
    setLastRound('Chọn Kéo, Búa hoặc Bao — ai thắng 3 hiệp trước sẽ thắng chung cuộc!');
    setEarned(null);
  };

  const play = (choiceId: (typeof RPS_CHOICES)[number]['id']) => {
    if (earned) return;
    const pChoice = RPS_CHOICES.find((c) => c.id === choiceId)!;
    const bChoice = RPS_CHOICES[Math.floor(Math.random() * RPS_CHOICES.length)];
    if (pChoice.id === bChoice.id) {
      setLastRound(`Hòa! Cả hai cùng ra ${pChoice.emoji} ${pChoice.label}`);
      return;
    }
    if (pChoice.beats === bChoice.id) {
      bakeryAudio.playChime();
      const nw = playerWins + 1;
      setPlayerWins(nw);
      setLastRound(`Anh thắng hiệp này! ${pChoice.emoji} thắng ${bChoice.emoji}`);
      if (nw >= 3) {
        setEarned(onWin(210, 45, 'Oẳn Tù Tì Bếp Trưởng'));
      }
    } else {
      const nb = botWins + 1;
      setBotWins(nb);
      setLastRound(`Thỏ Đầu Bếp thắng hiệp này! ${bChoice.emoji} thắng ${pChoice.emoji}`);
      if (nb >= 3) {
        setEarned(onWin(120, 28, 'Oẳn Tù Tì Bếp Trưởng (An Ủi)'));
      }
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto text-center">
      <div className="flex items-center justify-center gap-6 text-sm font-extrabold font-mono-num">
        <span className="px-3 py-1.5 rounded-xl bg-sky-100 border border-sky-400">Anh: {playerWins}/3</span>
        <span className="px-3 py-1.5 rounded-xl bg-rose-100 border border-rose-400">Thỏ Đầu Bếp: {botWins}/3</span>
      </div>
      <p className="text-xs sm:text-sm font-bold">{lastRound}</p>
      {!earned ? (
        <div className="grid grid-cols-3 gap-3">
          {RPS_CHOICES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => play(c.id)}
              className="min-h-[68px] rounded-2xl bg-white border-2 border-sky-400 hover:bg-sky-50 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95"
            >
              <span className="text-2xl">{c.emoji}</span>
              <span className="text-xs font-extrabold">{c.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <GameRewardBanner
          title={playerWins >= 3 ? '🏆 Anh đã đánh bại Thỏ Đầu Bếp 3 ván!' : '🐰 Thỏ Đầu Bếp thắng sát nút — vẫn nhận quà động viên!'}
          earned={earned}
          onRestart={reset}
        />
      )}
    </div>
  );
};

// ============================================================================
// 5. ĐẬP CHUỘT HỘP GÀ (3x3)
// ============================================================================
const WhackMoleGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const [phase, setPhase] = useState<'TITLE_MENU' | 'PLAYING' | 'GAME_OVER'>('TITLE_MENU');
  const [activeSlot, setActiveSlot] = useState<{ idx: number; emoji: string; pts: number } | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(16);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const scoreRef = useRef(0);

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(16);
    setEarned(null);
    setPhase('PLAYING');
  };

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const tId = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('GAME_OVER');
          const s = Math.max(10, scoreRef.current);
          setEarned(onWin(130 + s * 2, 38, 'Đập Chuột Hộp Gà'));
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const mId = window.setInterval(() => {
      const idx = Math.floor(Math.random() * 9);
      const isGolden = Math.random() < 0.35;
      setActiveSlot({ idx, emoji: isGolden ? '🍗' : '🐭', pts: isGolden ? 15 : 10 });
    }, 640);

    return () => {
      window.clearInterval(tId);
      window.clearInterval(mId);
    };
  }, [phase, onWin]);

  const hit = (idx: number) => {
    if (!activeSlot || activeSlot.idx !== idx) return;
    const next = scoreRef.current + activeSlot.pts;
    scoreRef.current = next;
    setScore(next);
    setActiveSlot(null);
    bakeryAudio.playChime();
  };

  return (
    <div className="space-y-4 max-w-sm mx-auto text-center">
      {phase === 'TITLE_MENU' && (
        <div className="py-5 space-y-3">
          <div className="text-4xl">🐭🍗</div>
          <p className="text-xs font-bold">Gõ nhanh các ô có chuột 🐭 (+10) hoặc đùi gà vàng 🍗 (+15) trong 16 giây!</p>
          <button
            type="button"
            onClick={start}
            className="min-h-[44px] px-6 rounded-2xl text-sm font-extrabold bg-amber-200 border-2 border-amber-500 cursor-pointer"
          >
            Bắt Đầu Đập Chuột
          </button>
        </div>
      )}

      {phase === 'PLAYING' && (
        <div className="space-y-3">
          <div className="flex justify-between text-xs font-extrabold font-mono-num">
            <span>Điểm: {score}</span>
            <span>Còn lại: {timeLeft}s</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {Array.from({ length: 9 }).map((_, idx) => {
              const show = activeSlot?.idx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => hit(idx)}
                  className={`h-20 rounded-2xl border-2 text-3xl flex items-center justify-center cursor-pointer active:scale-95 ${
                    show ? 'bg-amber-100 border-amber-500' : 'bg-sky-50 border-sky-300'
                  }`}
                >
                  {show ? activeSlot?.emoji : '🪣'}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === 'GAME_OVER' && (
        <GameRewardBanner
          title={`🐭 Tổng kết: ${score} điểm!`}
          earned={earned}
          onRestart={start}
        />
      )}
    </div>
  );
};

// ============================================================================
// 6. PHA MÀU PHA LÊ CHUẨN XÁC (STROOP)
// ============================================================================
const STROOP_COLORS = [
  { id: 'red', label: 'ĐỎ DÂU', hex: '#dc2626' },
  { id: 'blue', label: 'XANH BIỂN', hex: '#2563eb' },
  { id: 'green', label: 'XANH LÁ', hex: '#16a34a' },
  { id: 'amber', label: 'VÀNG MẬT', hex: '#d97706' },
];

const ColorMatchGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const makeQ = () => {
    const word = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
    const ink = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
    return { wordLabel: word.label, inkId: ink.id, inkHex: ink.hex };
  };

  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [q, setQ] = useState(makeQ);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const reset = () => {
    setRound(1);
    setCorrect(0);
    setQ(makeQ());
    setEarned(null);
  };

  const pickColor = (id: string) => {
    if (earned) return;
    const isOk = id === q.inkId;
    const nextCorrect = correct + (isOk ? 1 : 0);
    if (isOk) {
      setCorrect(nextCorrect);
      bakeryAudio.playChime();
    }
    if (round >= 8) {
      setEarned(onWin(120 + nextCorrect * 20, 40, 'Pha Màu Pha Lê Chuẩn'));
    } else {
      setRound((r) => r + 1);
      setQ(makeQ());
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto text-center">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Vòng: {round}/8</span>
        <span>Đúng: {correct}</span>
      </div>
      {!earned ? (
        <>
          <div className="rounded-3xl p-6 bg-white border-2 border-sky-300 space-y-2">
            <div className="text-xs font-bold">Chọn đúng MÀU MỰC của chữ bên dưới (không nhìn nghĩa chữ!):</div>
            <div className="text-3xl font-display font-black" style={{ color: q.inkHex }}>
              {q.wordLabel}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {STROOP_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => pickColor(c.id)}
                className="min-h-[46px] rounded-2xl bg-white border-2 border-sky-400 hover:bg-sky-50 font-extrabold text-xs cursor-pointer"
              >
                {c.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <GameRewardBanner
          title={`🎨 Hoàn thành 8 vòng — Chính xác ${correct}/8!`}
          earned={earned}
          onRestart={reset}
        />
      )}
    </div>
  );
};

// ============================================================================
// 7. PHẢN XẠ TIA CHỚP
// ============================================================================
const ReactionDashGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const [status, setStatus] = useState<'IDLE' | 'WAIT' | 'READY' | 'TOO_EARLY' | 'DONE'>('IDLE');
  const [ms, setMs] = useState<number | null>(null);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const startAtRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const begin = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setMs(null);
    setEarned(null);
    setStatus('WAIT');
    timerRef.current = window.setTimeout(() => {
      startAtRef.current = performance.now();
      setStatus('READY');
      bakeryAudio.playChime();
    }, 1200 + Math.random() * 1900);
  };

  const handlePadClick = () => {
    if (status === 'WAIT') {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setStatus('TOO_EARLY');
      return;
    }
    if (status === 'READY') {
      const diff = Math.max(80, Math.round(performance.now() - startAtRef.current));
      setMs(diff);
      setStatus('DONE');
      const bonus = diff < 280 ? 250 : diff < 450 ? 200 : 150;
      setEarned(onWin(bonus, 42, 'Phản Xạ Tia Chớp'));
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto text-center">
      {status === 'IDLE' && (
        <div className="py-5 space-y-3">
          <div className="text-4xl">⚡</div>
          <p className="text-xs font-bold">Chờ đèn chuyển sang XANH LÁ rồi chạm ngay để đo phản xạ mili-giây!</p>
          <button
            type="button"
            onClick={begin}
            className="min-h-[44px] px-6 rounded-2xl text-sm font-extrabold bg-sky-200 border-2 border-sky-600 cursor-pointer"
          >
            Bắt Đầu Thử Phản Xạ
          </button>
        </div>
      )}

      {(status === 'WAIT' || status === 'READY') && (
        <button
          type="button"
          onClick={handlePadClick}
          className={`w-full h-48 rounded-3xl border-4 font-display font-extrabold text-xl cursor-pointer transition-colors ${
            status === 'READY'
              ? 'bg-emerald-200 border-emerald-600'
              : 'bg-rose-100 border-rose-500'
          }`}
        >
          {status === 'READY' ? '⚡ BẤM NGAY LẬP TỨC!' : '⏳ Chờ đèn chuyển XANH...'}
        </button>
      )}

      {status === 'TOO_EARLY' && (
        <div className="rounded-2xl p-5 bg-rose-50 border-2 border-rose-400 space-y-3">
          <div className="font-extrabold text-sm">😅 Bấm hơi vội rồi! Đèn chưa xanh mà anh ơi!</div>
          <button
            type="button"
            onClick={begin}
            className="min-h-[44px] px-5 rounded-2xl text-xs font-extrabold bg-white border-2 border-rose-500 cursor-pointer"
          >
            Thử Lại
          </button>
        </div>
      )}

      {status === 'DONE' && earned && (
        <GameRewardBanner
          title={`⚡ Phản xạ của anh đạt ${ms} ms!`}
          earned={earned}
          onRestart={begin}
        />
      )}
    </div>
  );
};

// ============================================================================
// 8. TOÁN NHANH TÍNH BILL QUÁN
// ============================================================================
const QuickMathGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const genQ = () => {
    const a = 6 + Math.floor(Math.random() * 19);
    const b = 3 + Math.floor(Math.random() * 14);
    const ans = a + b;
    const opts = Array.from(new Set([ans, ans + 2, Math.max(1, ans - 3), ans + 5])).sort(
      () => Math.random() - 0.5
    );
    return { text: `${a} miếng gà + ${b} lát pizza = ?`, ans, opts };
  };

  const [qIdx, setQIdx] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [q, setQ] = useState(genQ);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const reset = () => {
    setQIdx(1);
    setCorrect(0);
    setQ(genQ());
    setEarned(null);
  };

  const choose = (val: number) => {
    if (earned) return;
    const ok = val === q.ans;
    const nextCorrect = correct + (ok ? 1 : 0);
    if (ok) {
      setCorrect(nextCorrect);
      bakeryAudio.playChime();
    }
    if (qIdx >= 6) {
      setEarned(onWin(120 + nextCorrect * 22, 42, 'Toán Nhanh Tính Bill Quán'));
    } else {
      setQIdx((i) => i + 1);
      setQ(genQ());
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto text-center">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Câu: {qIdx}/6</span>
        <span>Đúng: {correct}</span>
      </div>
      {!earned ? (
        <>
          <div className="rounded-3xl p-6 bg-amber-50 border-2 border-amber-400 font-display font-extrabold text-lg">
            {q.text}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {q.opts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => choose(opt)}
                className="min-h-[48px] rounded-2xl bg-white border-2 border-sky-400 hover:bg-sky-50 font-mono-num font-extrabold text-base cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <GameRewardBanner
          title={`➕ Tính bill hoàn hảo: đúng ${correct}/6 câu!`}
          earned={earned}
          onRestart={reset}
        />
      )}
    </div>
  );
};

// ============================================================================
// 9. DÒ MÌN HỘP GÀ 4x4
// ============================================================================
const MiniMinesGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const buildBoard = () => {
    const traps = new Set<number>();
    while (traps.size < 4) traps.add(Math.floor(Math.random() * 16));
    return Array.from({ length: 16 }, (_, idx) => ({
      idx,
      isTrap: traps.has(idx),
      opened: false,
    }));
  };

  const [cells, setCells] = useState(buildBoard);
  const [safeCount, setSafeCount] = useState(0);
  const [busted, setBusted] = useState(false);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const reset = () => {
    setCells(buildBoard());
    setSafeCount(0);
    setBusted(false);
    setEarned(null);
  };

  const tapCell = (idx: number) => {
    if (busted || earned || cells[idx].opened) return;
    const next = cells.map((c) => (c.idx === idx ? { ...c, opened: true } : c));
    setCells(next);
    if (cells[idx].isTrap) {
      setBusted(true);
      setEarned(onWin(90 + safeCount * 10, 26, 'Dò Mìn Hộp Gà 4×4'));
    } else {
      bakeryAudio.playChime();
      const ns = safeCount + 1;
      setSafeCount(ns);
      if (ns >= 12) {
        setEarned(onWin(320, 65, 'Dò Mìn Toàn Thắng 12 Ô'));
      }
    }
  };

  const cashOut = () => {
    if (busted || earned || safeCount === 0) return;
    setEarned(onWin(120 + safeCount * 22, 42, 'Dò Mìn Hộp Gà 4×4'));
  };

  return (
    <div className="space-y-4 max-w-sm mx-auto text-center">
      <div className="flex items-center justify-between text-xs font-extrabold font-mono-num">
        <span>Ô an toàn đã mở: {safeCount}/12</span>
        <span>Ớt siêu cay ẩn: 4 🌶️</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {cells.map((c) => (
          <button
            key={c.idx}
            type="button"
            onClick={() => tapCell(c.idx)}
            className={`h-14 rounded-2xl border-2 text-2xl flex items-center justify-center cursor-pointer ${
              !c.opened
                ? 'bg-sky-100 border-sky-400 hover:bg-sky-200'
                : c.isTrap
                  ? 'bg-rose-200 border-rose-600'
                  : 'bg-amber-100 border-amber-500'
            }`}
          >
            {c.opened ? (c.isTrap ? '🌶️' : '🍗') : '🎁'}
          </button>
        ))}
      </div>
      {!earned && safeCount > 0 && (
        <button
          type="button"
          onClick={cashOut}
          className="min-h-[44px] px-5 rounded-2xl text-xs font-extrabold bg-emerald-200 border-2 border-emerald-600 cursor-pointer"
        >
          Chốt Quà An Toàn Ngay! (+{safeCount} ô)
        </button>
      )}
      {earned && (
        <GameRewardBanner
          title={busted ? `🌶️ Trúng ớt siêu cay ở ô thứ ${safeCount + 1}!` : `🏆 Tuyệt đỉnh! Mở an toàn ${safeCount} ô!`}
          earned={earned}
          onRestart={reset}
        />
      )}
    </div>
  );
};

// ============================================================================
// 10. ĐỔ XÚC XẮC PHA LÊ
// ============================================================================
const CrystalDiceGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const [dice, setDice] = useState<[number, number]>([3, 4]);
  const [pick, setPick] = useState<'low' | 'seven' | 'high'>('high');
  const [outcome, setOutcome] = useState<string | null>(null);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const roll = () => {
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const sum = d1 + d2;
    setDice([d1, d2]);
    const won =
      (pick === 'low' && sum <= 6) ||
      (pick === 'seven' && sum === 7) ||
      (pick === 'high' && sum >= 8);
    if (won) {
      bakeryAudio.playChime();
      setOutcome(`🎲 Ra ${d1} + ${d2} = ${sum} — ĐOÁN TRÚNG RỒI!`);
      setEarned(onWin(pick === 'seven' ? 280 : 195, 44, 'Đổ Xúc Xắc Pha Lê'));
    } else {
      setOutcome(`🎲 Ra ${d1} + ${d2} = ${sum} — Lệch nhẹ một xíu, vẫn nhận quà tham gia!`);
      setEarned(onWin(110, 24, 'Đổ Xúc Xắc Pha Lê'));
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto text-center">
      <div className="flex items-center justify-center gap-4 text-4xl font-mono-num font-black">
        <span className="w-16 h-16 rounded-2xl bg-white border-2 border-sky-400 flex items-center justify-center">
          {dice[0]}
        </span>
        <span className="w-16 h-16 rounded-2xl bg-white border-2 border-sky-400 flex items-center justify-center">
          {dice[1]}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: 'low', label: 'Nhỏ (2–6)' },
          { id: 'seven', label: 'Số 7 Vàng' },
          { id: 'high', label: 'Lớn (8–12)' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setPick(opt.id as 'low' | 'seven' | 'high')}
            className={`min-h-[44px] rounded-2xl text-xs font-extrabold border cursor-pointer ${
              pick === opt.id ? 'bg-sky-200 border-2 border-sky-600' : 'bg-white border-sky-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={roll}
        className="min-h-[44px] px-7 rounded-2xl text-sm font-extrabold bg-amber-200 border-2 border-amber-500 cursor-pointer"
      >
        🎲 Lắc Xúc Xắc Pha Lê!
      </button>
      {outcome && earned && (
        <GameRewardBanner title={outcome} earned={earned} onRestart={() => { setOutcome(null); setEarned(null); }} />
      )}
    </div>
  );
};

// ============================================================================
// 11. GHI NHỚ CHUỖI ĐÈN BẾP
// ============================================================================
const SIMON_PADS = [
  { id: 0, label: 'Xanh Trời', emoji: '💎', bg: 'bg-sky-200 border-sky-600' },
  { id: 1, label: 'Hồng Dâu', emoji: '🍓', bg: 'bg-pink-200 border-pink-600' },
  { id: 2, label: 'Vàng Mật', emoji: '🍯', bg: 'bg-amber-200 border-amber-600' },
  { id: 3, label: 'Xanh Bạc Hà', emoji: '🌿', bg: 'bg-emerald-200 border-emerald-600' },
];

const SimonLightsGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const [seq, setSeq] = useState<number[]>([]);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [showing, setShowing] = useState(false);
  const [userPos, setUserPos] = useState(0);
  const [round, setRound] = useState(0);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const [failed, setFailed] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const playSequence = useCallback((nextSeq: number[]) => {
    clearTimers();
    setShowing(true);
    setUserPos(0);
    nextSeq.forEach((padId, i) => {
      const t1 = window.setTimeout(() => {
        setLitPad(padId);
        bakeryAudio.playChime();
      }, 450 + i * 580);
      const t2 = window.setTimeout(() => setLitPad(null), 820 + i * 580);
      timersRef.current.push(t1, t2);
    });
    const tDone = window.setTimeout(() => setShowing(false), 500 + nextSeq.length * 580);
    timersRef.current.push(tDone);
  }, []);

  const start = () => {
    setFailed(false);
    setEarned(null);
    const first = [Math.floor(Math.random() * 4)];
    setSeq(first);
    setRound(1);
    playSequence(first);
  };

  const tapPad = (padId: number) => {
    if (showing || seq.length === 0 || earned || failed) return;
    setLitPad(padId);
    window.setTimeout(() => setLitPad(null), 180);

    if (padId !== seq[userPos]) {
      setFailed(true);
      setEarned(onWin(100 + round * 20, 30, 'Ghi Nhớ Chuỗi Đèn Bếp'));
      return;
    }

    bakeryAudio.playChime();
    const nextPos = userPos + 1;
    if (nextPos === seq.length) {
      if (seq.length >= 4) {
        setEarned(onWin(260, 56, 'Ghi Nhớ Chuỗi Đèn Bếp (Chiến Thắng)'));
      } else {
        const nextSeq = [...seq, Math.floor(Math.random() * 4)];
        setSeq(nextSeq);
        setRound(nextSeq.length);
        playSequence(nextSeq);
      }
    } else {
      setUserPos(nextPos);
    }
  };

  return (
    <div className="space-y-4 max-w-sm mx-auto text-center">
      <div className="text-xs font-extrabold font-mono-num">
        {seq.length === 0
          ? 'Bấm Bắt Đầu để xem đèn nhấp nháy!'
          : showing
            ? `👀 Đang phát chuỗi vòng ${round}/4...`
            : `👆 Lượt anh bấm (${userPos}/${seq.length})`}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {SIMON_PADS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => tapPad(p.id)}
            className={`h-24 rounded-2xl border-2 font-extrabold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-transform ${
              p.bg
            } ${litPad === p.id ? 'scale-105 brightness-90 ring-4 ring-black/25' : ''}`}
          >
            <span className="text-2xl">{p.emoji}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </div>
      {seq.length === 0 && (
        <button
          type="button"
          onClick={start}
          className="min-h-[44px] px-6 rounded-2xl text-sm font-extrabold bg-sky-200 border-2 border-sky-600 cursor-pointer"
        >
          Bắt Đầu Vòng 1
        </button>
      )}
      {earned && (
        <GameRewardBanner
          title={failed ? `🌈 Nhớ được tới vòng ${round}!` : '🌈 Siêu trí nhớ! Vượt trọn 4 vòng chuỗi đèn!'}
          earned={earned}
          onRestart={start}
        />
      )}
    </div>
  );
};

// ============================================================================
// 12. LẬT PIZZA ĐÚNG NHỊP
// ============================================================================
const PerfectFlipGame: React.FC<{ onWin: (coins: number, exp: number, label: string) => EarnedCurrencies }> = ({ onWin }) => {
  const [active, setActive] = useState(false);
  const [pos, setPos] = useState(50);
  const [flips, setFlips] = useState(0);
  const [hits, setHits] = useState(0);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const rafRef = useRef<number | null>(null);

  const start = () => {
    setFlips(0);
    setHits(0);
    setEarned(null);
    setActive(true);
  };

  useEffect(() => {
    if (!active) return;
    const t0 = performance.now();
    const tick = (now: number) => {
      const wave = 50 + 46 * Math.sin((now - t0) / 260);
      setPos(wave);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active]);

  const flipNow = () => {
    if (!active) return;
    const perfect = pos >= 38 && pos <= 62;
    const nextHits = hits + (perfect ? 1 : 0);
    const nextFlips = flips + 1;
    if (perfect) bakeryAudio.playChime();
    setHits(nextHits);
    setFlips(nextFlips);
    if (nextFlips >= 4) {
      setActive(false);
      setEarned(onWin(130 + nextHits * 35, 45, 'Lật Pizza Đúng Nhịp'));
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto text-center">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Lần lật: {flips}/4</span>
        <span>Chuẩn giữa: {hits}</span>
      </div>
      <div className="relative h-8 rounded-full bg-slate-200 border-2 border-amber-500 overflow-hidden">
        <div className="absolute inset-y-0 bg-emerald-300" style={{ left: '38%', width: '24%' }} />
        <div
          className="absolute top-0 bottom-0 w-3 -ml-1.5 bg-slate-900 rounded-full"
          style={{ left: `${pos}%` }}
        />
      </div>
      {!active && !earned && (
        <button
          type="button"
          onClick={start}
          className="min-h-[44px] px-6 rounded-2xl text-sm font-extrabold bg-amber-200 border-2 border-amber-500 cursor-pointer"
        >
          🍕 Bắt Đầu Tung Chảo Pizza!
        </button>
      )}
      {active && (
        <button
          type="button"
          onClick={flipNow}
          className="min-h-[48px] w-full rounded-2xl text-sm font-extrabold bg-sky-200 border-2 border-sky-600 cursor-pointer"
        >
          ✨ LẬT BÁNH NGAY!
        </button>
      )}
      {earned && (
        <GameRewardBanner
          title={`🍕 Tung bánh điêu luyện! Trúng vùng vàng ${hits}/4 lần!`}
          earned={earned}
          onRestart={start}
        />
      )}
    </div>
  );
};

// ============================================================================
// MAIN TWELVE MINIGAMES VIEW
// ============================================================================
export const TwelveMinigamesView: React.FC<TwelveMinigamesViewProps> = ({
  location,
  HeaderBar,
}) => {
  const { entertainment, rewardActivity } = useBakery();
  const initialGame = TWELVE_MINIGAMES_META.some((g) => g.id === location.id)
    ? (location.id as MinigameId)
    : 'mg-catch-chicken';
  const [activeGameId, setActiveGameId] = useState<MinigameId>(initialGame);

  useEffect(() => {
    if (TWELVE_MINIGAMES_META.some((g) => g.id === location.id)) {
      setActiveGameId(location.id as MinigameId);
    }
  }, [location.id]);

  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandy = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStar = useMemo(() => getTotalStarCount(entertainment), [entertainment]);

  const handleReward = useCallback(
    (coins: number, exp: number, label: string): EarnedCurrencies => {
      triggerSparkleMagicBurst();
      return rewardActivity({
        locationId: activeGameId,
        coins,
        exp,
        spiritExp: 14,
        toastText: `🎮 Hoàn thành ${label}!`,
      });
    },
    [activeGameId, rewardActivity]
  );

  const currentMeta =
    TWELVE_MINIGAMES_META.find((g) => g.id === activeGameId) || TWELVE_MINIGAMES_META[0];

  return (
    <div className="space-y-6 pb-20 tbgm-permanent-black">
      {HeaderBar}

      {/* Top 3-Currency Bar & Quick 12-Game Switcher */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-sky-300">
        <div className="rounded-2xl bg-white/92 border border-sky-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-sky-50 border border-sky-300 text-xs font-extrabold font-mono-num">
                <KonpeitoIcon size="xs" /> Dream: {totalDream.toLocaleString('vi-VN')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-pink-50 border border-pink-300 text-xs font-extrabold font-mono-num">
                <CandyIcon size="xs" /> Candy: {totalCandy.toLocaleString('vi-VN')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs font-extrabold font-mono-num">
                <StarIcon size="xs" /> Star: {totalStar.toLocaleString('vi-VN')}
              </span>
            </div>
            <span className="text-xs font-extrabold inline-flex items-center gap-1">
              <Award className="w-4 h-4" />
              <span>12 Minigame Góc Giải Trí</span>
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TWELVE_MINIGAMES_META.map((mg, idx) => {
              const active = mg.id === activeGameId;
              return (
                <button
                  key={mg.id}
                  type="button"
                  onClick={() => setActiveGameId(mg.id)}
                  className={`h-9 px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    active
                      ? 'bg-sky-200 border-2 border-sky-600 shadow-xs'
                      : 'bg-white border border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  <span>{mg.emoji}</span>
                  <span>
                    {idx + 1}. {mg.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Game Arena */}
      <section className="bakery-card rounded-3xl p-4 sm:p-6 border-2 border-sky-300">
        <div className="rounded-2xl bg-white/94 border border-sky-200 p-5 sm:p-6 space-y-5">
          <div className="text-center space-y-1 pb-3 border-b border-sky-200">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold">
              <Sparkles className="w-4 h-4" />
              <span>{currentMeta.emoji} {currentMeta.name}</span>
            </div>
            <p className="text-xs font-semibold">{currentMeta.tagline}</p>
          </div>

          {activeGameId === 'mg-catch-chicken' && <CatchChickenGame onWin={handleReward} />}
          {activeGameId === 'mg-memory-cards' && <MemoryCardsGame onWin={handleReward} />}
          {activeGameId === 'mg-number-guess' && <NumberGuessGame onWin={handleReward} />}
          {activeGameId === 'mg-rps-duel' && <RpsDuelGame onWin={handleReward} />}
          {activeGameId === 'mg-whack-mole' && <WhackMoleGame onWin={handleReward} />}
          {activeGameId === 'mg-color-match' && <ColorMatchGame onWin={handleReward} />}
          {activeGameId === 'mg-reaction-dash' && <ReactionDashGame onWin={handleReward} />}
          {activeGameId === 'mg-quick-math' && <QuickMathGame onWin={handleReward} />}
          {activeGameId === 'mg-mini-mines' && <MiniMinesGame onWin={handleReward} />}
          {activeGameId === 'mg-crystal-dice' && <CrystalDiceGame onWin={handleReward} />}
          {activeGameId === 'mg-simon-lights' && <SimonLightsGame onWin={handleReward} />}
          {activeGameId === 'mg-perfect-flip' && <PerfectFlipGame onWin={handleReward} />}
        </div>
      </section>
    </div>
  );
};
