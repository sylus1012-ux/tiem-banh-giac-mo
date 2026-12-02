import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, RotateCcw, Skull } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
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

export type HorrorMinigameId =
  | 'hr-ghost-catch'
  | 'hr-cursed-memory'
  | 'hr-vault-code'
  | 'hr-evp-tuner'
  | 'hr-candle-simon'
  | 'hr-tomb-mines'
  | 'hr-blood-reflex'
  | 'hr-doppelganger'
  | 'hr-morse-crack'
  | 'hr-grim-rps'
  | 'hr-rat-whack'
  | 'hr-heartbeat-hold';

export interface HorrorMinigameMeta {
  id: HorrorMinigameId;
  name: string;
  emoji: string;
  tagline: string;
}

export const HORROR_12_MINIGAMES: HorrorMinigameMeta[] = [
  { id: 'hr-ghost-catch', name: 'Bắt Hồn Ma Hành Lang', emoji: '👻', tagline: 'Di chuyển đèn lồng thu hồn ma & đèn cổ, né giọt máu nguyền rủa trong 16s' },
  { id: 'hr-cursed-memory', name: 'Lật Thẻ Tang Vật Cấm', emoji: '🕯️', tagline: 'Tìm đủ 6 cặp tang vật bị nguyền rủa ẩn sau 12 lá bài nhung đen' },
  { id: 'hr-vault-code', name: 'Giải Mã Két Phòng Số 13', emoji: '🔐', tagline: 'Đoán mật mã két sắt 1–50 trong 7 lượt theo manh mối nóng/lạnh' },
  { id: 'hr-evp-tuner', name: 'Vặn Sóng Radio Âm Giới', emoji: '📻', tagline: 'Điều chỉnh thanh tần số MHz bắt đúng 3 kênh tiếng thì thầm ma ám' },
  { id: 'hr-candle-simon', name: 'Thắp 5 Ngọn Nến Đen', emoji: '🕯️', tagline: 'Ghi nhớ và lặp lại thứ tự 4 ngọn nến tế lễ qua 5 cấp độ' },
  { id: 'hr-tomb-mines', name: 'Dò Mìn Hầm Mộ 4×4', emoji: '💀', tagline: 'Mở ô cổ vật tìm chìa khóa vàng né 3 đầu lâu nguyền rủa' },
  { id: 'hr-blood-reflex', name: 'Phản Xạ Ánh Mắt Đêm', emoji: '👁️', tagline: 'Chờ mắt đỏ mở bừng trong bóng tối và bấm ngay trong tích tắc' },
  { id: 'hr-doppelganger', name: 'Truy Tìm Kẻ Giả Mạo', emoji: '🎭', tagline: 'Quan sát 16 ô biểu tượng tìm ra kẻ nhân bản không bóng qua 5 vòng' },
  { id: 'hr-morse-crack', name: 'Giải Mã Tín Hiệu Morse', emoji: '☎️', tagline: 'Dịch 4 mật mã Morse nửa đêm từ điện thoại tầng hầm' },
  { id: 'hr-grim-rps', name: 'Oẳn Tù Tì Thần Chết', emoji: '🗡️', tagline: 'Đấu trí chạm 3 thắng với Tử Thần bằng Đầu Lâu, Ngọn Nến & Lưỡi Hái' },
  { id: 'hr-rat-whack', name: 'Đuổi Dơi Hầm Rượu 3×3', emoji: '🦇', tagline: 'Gõ nhanh dơi bóng đêm & thu thập chìa khóa cổ trên lưới 3×3' },
  { id: 'hr-heartbeat-hold', name: 'Cân Bằng Nhịp Tim 00:00', emoji: '🫀', tagline: 'Bấm hít thở đúng vùng an toàn trên thanh nhịp tim 3 lần để giữ tỉnh táo' },
];

interface EarnedCurrencies {
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  expGained?: number;
}

type OnWinFn = (coins: number, exp: number, label: string) => EarnedCurrencies;

const HorrorRewardBanner: React.FC<{ earned: EarnedCurrencies | null; message: string }> = ({
  earned,
  message,
}) => {
  if (!earned) return null;
  return (
    <div className="rounded-2xl bg-emerald-950/85 border-2 border-emerald-400/75 p-3.5 text-center space-y-2 tbgm-permanent-white text-white">
      <div className="text-xs sm:text-sm font-extrabold">{message}</div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold font-mono-num">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/55 border border-sky-400/60">
          <KonpeitoIcon size="xs" /> +{earned.dreamTotal.toLocaleString('vi-VN')} Dream
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/55 border border-pink-400/60">
          <CandyIcon size="xs" /> +{earned.candyTotal.toLocaleString('vi-VN')} Candy
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/55 border border-amber-400/60">
          <StarIcon size="xs" /> +{earned.starTotal.toLocaleString('vi-VN')} Star
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-900/80 border border-amber-300 text-amber-200">
          ⚡ +{(earned.expGained || 380).toLocaleString('vi-VN')} EXP
        </span>
      </div>
    </div>
  );
};

// 1. Bắt Hồn Ma Hành Lang
const GhostCatchGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [lane, setLane] = useState(2);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(16);
  const [items, setItems] = useState<Array<{ id: number; lane: number; y: number; kind: 'ghost' | 'lantern' | 'blood' }>>([]);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const laneRef = useRef(2);
  const scoreRef = useRef(0);
  const idRef = useRef(1);
  laneRef.current = lane;
  scoreRef.current = score;

  const start = () => {
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(16);
    setLane(2);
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
      setItems((prev) => [
        ...prev,
        { id: idRef.current++, lane: Math.floor(Math.random() * 5), y: 0, kind: r < 0.6 ? 'ghost' : r < 0.8 ? 'lantern' : 'blood' },
      ]);
    }, 520);

    const tick = window.setInterval(() => {
      setItems((prev) => {
        const next: typeof prev = [];
        let delta = 0;
        for (const it of prev) {
          const ny = it.y + 11;
          if (ny >= 84 && ny <= 98 && it.lane === laneRef.current) {
            if (it.kind === 'ghost') delta += 1;
            else if (it.kind === 'lantern') delta += 3;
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
          setEarned(onWin(175 + pts * 12, 26, 'Bắt Hồn Ma Hành Lang'));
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
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Linh hồn thu được: {score}</span>
        <span>Thời gian: {timeLeft}s</span>
      </div>
      <div className="relative h-64 rounded-2xl bg-black/75 border-2 border-amber-500/45 overflow-hidden">
        {items.map((it) => (
          <div
            key={it.id}
            className="absolute text-2xl -translate-x-1/2 select-none"
            style={{ left: `${it.lane * 20 + 10}%`, top: `${it.y}%` }}
          >
            {it.kind === 'ghost' ? '👻' : it.kind === 'lantern' ? '🏮' : '🩸'}
          </div>
        ))}
        <div
          className="absolute bottom-2 -translate-x-1/2 text-3xl transition-transform duration-100 select-none"
          style={{ left: `${lane * 20 + 10}%` }}
        >
          🕯️
        </div>
      </div>
      {phase === 'playing' ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setLane((l) => Math.max(0, l - 1))}
            className="h-12 rounded-2xl bg-rose-900/90 border-2 border-amber-400/70 font-extrabold text-sm cursor-pointer"
          >
            ◀ Sang Trái
          </button>
          <button
            type="button"
            onClick={() => setLane((l) => Math.min(4, l + 1))}
            className="h-12 rounded-2xl bg-rose-900/90 border-2 border-amber-400/70 font-extrabold text-sm cursor-pointer"
          >
            Sang Phải ▶
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={start}
          className="w-full h-11 rounded-2xl bg-rose-800/90 hover:bg-rose-700 border-2 border-amber-400/70 font-extrabold text-sm cursor-pointer"
        >
          {phase === 'idle' ? '👻 Bắt Đầu Săn Hồn Ma' : '🔄 Săn Lại Đêm Nay'}
        </button>
      )}
      <HorrorRewardBanner earned={earned} message={`Anh thu phục được ${score} linh hồn hành lang!`} />
    </div>
  );
};

// 2. Lật Thẻ Tang Vật Cấm
const CursedMemoryGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const icons = ['🕯️', '🔪', '🪞', '💀', '🗝️', '🔮'];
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

  const flip = (idx: number) => {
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
          setEarned(onWin(Math.max(190, 320 - moves * 8), 32, 'Lật Thẻ Tang Vật Cấm'));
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
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Cặp tang vật: {matched.length / 2}/6</span>
        <span>Số lượt: {moves}</span>
      </div>
      <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
        {cards.map((c, idx) => {
          const open = flipped.includes(idx) || matched.includes(idx);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => flip(idx)}
              className={`h-16 rounded-2xl border-2 text-2xl font-extrabold flex items-center justify-center cursor-pointer ${
                matched.includes(idx)
                  ? 'bg-emerald-950/85 border-emerald-400'
                  : open
                    ? 'bg-rose-950/90 border-amber-400'
                    : 'bg-black/65 border-amber-500/40 hover:bg-rose-950/60'
              }`}
            >
              {open ? c.emoji : '🕸️'}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={reset}
        className="w-full h-11 rounded-2xl bg-rose-800/90 hover:bg-rose-700 border-2 border-amber-400/70 font-extrabold text-sm cursor-pointer inline-flex items-center justify-center gap-2"
      >
        <RotateCcw className="w-4 h-4" /> Tráo Lại Bộ Bài Nguyền
      </button>
      <HorrorRewardBanner earned={earned} message={`Phong ấn đủ 6 cặp tang vật sau ${moves} lượt!`} />
    </div>
  );
};

// 3. Giải Mã Két Phòng Số 13
const VaultCodeGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [target, setTarget] = useState(() => 1 + Math.floor(Math.random() * 50));
  const [input, setInput] = useState('');
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState('Nhập mật mã từ 1 đến 50 để mở két sắt Phòng 13!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const reset = () => {
    setTarget(1 + Math.floor(Math.random() * 50));
    setInput('');
    setTries(0);
    setHint('Nhập mật mã từ 1 đến 50 để mở két sắt Phòng 13!');
    setEarned(null);
  };

  const guess = (e: React.FormEvent) => {
    e.preventDefault();
    if (earned) return;
    const n = Number(input);
    if (!Number.isFinite(n) || n < 1 || n > 50) return;
    const nt = tries + 1;
    setTries(nt);
    setInput('');
    if (n === target) {
      bakeryAudio.playChime();
      setHint(`🔓 Chính xác mật mã ${target} sau ${nt} lượt!`);
      setEarned(onWin(Math.max(185, 310 - nt * 18), 30, 'Giải Mã Két Phòng Số 13'));
    } else if (nt >= 7) {
      setHint(`🕸️ Hết 7 lượt rồi! Mật mã thật là ${target}. Bấm mở két mới để thử lại!`);
      setEarned(onWin(125, 16, 'Giải Mã Két Phòng Số 13'));
    } else {
      const diff = Math.abs(n - target);
      const heat = diff <= 4 ? '🔥 Rất gần!' : diff <= 10 ? '🕯️ Ấm dần!' : '❄️ Lạnh buốt!';
      setHint(`${n < target ? '⬆️ Cao hơn' : '⬇️ Thấp hơn'} · ${heat} (Còn ${7 - nt} lượt)`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Lượt thử: {tries}/7</span>
        <span>Khoảng: 1–50</span>
      </div>
      <div className="rounded-2xl bg-black/65 border border-amber-500/45 p-4 text-center text-sm font-bold">
        {hint}
      </div>
      <form onSubmit={guess} className="flex gap-2">
        <input
          type="number"
          min={1}
          max={50}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập mã 1–50..."
          className="flex-1 h-11 px-3 rounded-2xl bg-black/60 border-2 border-amber-500/50 font-extrabold text-sm text-white"
        />
        <button
          type="submit"
          className="h-11 px-5 rounded-2xl bg-rose-800 hover:bg-rose-700 border-2 border-amber-400/75 font-extrabold text-xs cursor-pointer"
        >
          Mở Khóa
        </button>
      </form>
      {earned && (
        <button
          type="button"
          onClick={reset}
          className="w-full h-11 rounded-2xl bg-rose-900/80 border-2 border-amber-400/70 font-extrabold text-xs cursor-pointer"
        >
          🔄 Đổi Mật Mã Két Mới
        </button>
      )}
      <HorrorRewardBanner earned={earned} message={hint} />
    </div>
  );
};

// 4. Vặn Sóng Radio Âm Giới
const EvpTunerGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const randomTarget = () => Number((60 + Math.random() * 35).toFixed(1));
  const [target, setTarget] = useState(randomTarget);
  const [freq, setFreq] = useState(75.0);
  const [round, setRound] = useState(1);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const dist = Math.abs(freq - target);
  const signal = Math.max(0, Math.round(100 - dist * 5));

  const lockSignal = () => {
    if (earned) return;
    if (dist <= 2.2) {
      bakeryAudio.playChime();
      if (round >= 3) {
        setEarned(onWin(240, 30, 'Vặn Sóng Radio Âm Giới'));
      } else {
        setRound((r) => r + 1);
        setTarget(randomTarget());
      }
    }
  };

  const reset = () => {
    setRound(1);
    setTarget(randomTarget());
    setFreq(75.0);
    setEarned(null);
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Kênh ma: {round}/3</span>
        <span>Sóng hiện tại: {freq.toFixed(1)} MHz · Độ rõ {signal}%</span>
      </div>
      <div className="rounded-2xl bg-black/65 border border-amber-500/45 p-4 space-y-3">
        <div className="h-3 rounded-full bg-black border border-amber-500/40 overflow-hidden">
          <div
            className={`h-full transition-all ${signal >= 88 ? 'bg-emerald-400' : 'bg-rose-500'}`}
            style={{ width: `${signal}%` }}
          />
        </div>
        <input
          type="range"
          min={58}
          max={98}
          step={0.5}
          value={freq}
          onChange={(e) => setFreq(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
        <p className="text-xs font-bold">
          {signal >= 88 ? '📻 Tín hiệu rõ nét rồi! Bấm Bắt Sóng ngay!' : 'Kéo thanh MHz cho đến khi độ rõ đạt ≥ 88%!'}
        </p>
      </div>
      <button
        type="button"
        onClick={earned ? reset : lockSignal}
        className="w-full h-11 rounded-2xl bg-rose-800 hover:bg-rose-700 border-2 border-amber-400/75 font-extrabold text-sm cursor-pointer"
      >
        {earned ? '🔄 Dò Lại 3 Tần Số Mới' : '📡 Bắt Sóng Kênh Này'}
      </button>
      <HorrorRewardBanner earned={earned} message="Đã thu trọn 3 đoạn băng thì thầm từ âm giới!" />
    </div>
  );
};

// 5. Thắp 5 Ngọn Nến Đen
const CandleSimonGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const candles = ['Bắc 🕯️', 'Đông 🕯️', 'Nam 🕯️', 'Tây 🕯️'];
  const [seq, setSeq] = useState<number[]>([]);
  const [lit, setLit] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [showing, setShowing] = useState(false);
  const [msg, setMsg] = useState('Bấm Bắt Đầu để xem thứ tự ngọn nến đen bùng sáng!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const playSeq = useCallback((list: number[]) => {
    setShowing(true);
    setStep(0);
    list.forEach((id, i) => {
      window.setTimeout(() => {
        setLit(id);
        bakeryAudio.playChime();
        window.setTimeout(() => {
          setLit(null);
          if (i === list.length - 1) {
            setShowing(false);
            setMsg(`Thắp lại đúng ${list.length} ngọn nến nào anh!`);
          }
        }, 320);
      }, i * 520 + 250);
    });
  }, []);

  const start = () => {
    const first = [Math.floor(Math.random() * 4)];
    setSeq(first);
    setEarned(null);
    setMsg('Quan sát ngọn nến tế lễ...');
    playSeq(first);
  };

  const press = (id: number) => {
    if (showing || seq.length === 0 || earned) return;
    setLit(id);
    window.setTimeout(() => setLit(null), 180);
    if (id !== seq[step]) {
      setMsg('Thắp sai ngọn nến rồi! Bấm Bắt Đầu để thử lại nhé.');
      setSeq([]);
      return;
    }
    bakeryAudio.playChime();
    const nextStep = step + 1;
    if (nextStep === seq.length) {
      if (seq.length >= 5) {
        setMsg('Nghi thức 5 ngọn nến đen thành công mỹ mãn!');
        setEarned(onWin(265, 34, 'Thắp 5 Ngọn Nến Đen'));
      } else {
        const nextSeq = [...seq, Math.floor(Math.random() * 4)];
        setSeq(nextSeq);
        setMsg(`Chuẩn! Chuẩn bị cấp ${nextSeq.length}/5...`);
        playSeq(nextSeq);
      }
    } else {
      setStep(nextStep);
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="text-xs font-extrabold font-mono-num">Cấp nghi thức: {seq.length}/5</div>
      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        {candles.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => press(idx)}
            className={`h-20 rounded-2xl border-2 font-extrabold text-xs cursor-pointer transition-transform ${
              lit === idx
                ? 'bg-amber-600/80 border-amber-300 scale-105'
                : 'bg-black/65 border-amber-500/45 hover:bg-rose-950/70'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-xs font-bold">{msg}</p>
      <button
        type="button"
        onClick={start}
        className="w-full h-11 rounded-2xl bg-rose-800 hover:bg-rose-700 border-2 border-amber-400/75 font-extrabold text-sm cursor-pointer"
      >
        🕯️ {seq.length === 0 ? 'Bắt Đầu Nghi Thức Nến' : 'Chơi Lại Cấp 1'}
      </button>
      <HorrorRewardBanner earned={earned} message="Anh hoàn thành hoàn hảo chuỗi 5 ngọn nến đen!" />
    </div>
  );
};

// 6. Dò Mìn Hầm Mộ 4×4
const TombMinesGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const makeBoard = () => {
    const skulls = new Set<number>();
    while (skulls.size < 3) skulls.add(Math.floor(Math.random() * 16));
    return Array.from({ length: 16 }, (_, i) => (skulls.has(i) ? 'skull' : 'key'));
  };

  const [board, setBoard] = useState<Array<'skull' | 'key'>>(makeBoard);
  const [opened, setOpened] = useState<number[]>([]);
  const [busted, setBusted] = useState(false);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const keysFound = opened.filter((i) => board[i] === 'key').length;

  const openCell = (idx: number) => {
    if (busted || earned || opened.includes(idx)) return;
    const next = [...opened, idx];
    setOpened(next);
    if (board[idx] === 'skull') setBusted(true);
    else bakeryAudio.playChime();
  };

  const cashOut = () => {
    if (busted || earned || keysFound === 0) return;
    setEarned(onWin(165 + keysFound * 25, 28, 'Dò Mìn Hầm Mộ 4×4'));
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
        <span>Chìa khóa cổ: {keysFound}/13</span>
        <span>Đầu lâu ẩn: 3</span>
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
                  ? 'bg-black/65 hover:bg-rose-950/70 border-amber-500/45'
                  : cell === 'skull'
                    ? 'bg-rose-950 border-rose-400'
                    : 'bg-amber-950/85 border-amber-400'
              }`}
            >
              {isOpen ? (cell === 'skull' ? '💀' : '🗝️') : '🪦'}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        {!busted && !earned && keysFound > 0 && (
          <button
            type="button"
            onClick={cashOut}
            className="flex-1 h-11 rounded-2xl bg-emerald-900 border-2 border-emerald-400 font-extrabold text-xs cursor-pointer"
          >
            🗝️ Thoát Hầm ({keysFound} chìa khóa)
          </button>
        )}
        <button
          type="button"
          onClick={reset}
          className="flex-1 h-11 rounded-2xl bg-rose-800 border-2 border-amber-400/75 font-extrabold text-xs cursor-pointer"
        >
          🔄 Khám Hầm Mới
        </button>
      </div>
      {busted && !earned && (
        <div className="text-center text-xs font-extrabold text-rose-300">
          💀 Chạm trúng đầu lâu nguyền rủa rồi! Thử khám hầm mới nha anh!
        </div>
      )}
      <HorrorRewardBanner earned={earned} message={`Thoát khỏi hầm mộ an toàn với ${keysFound} chìa khóa cổ!`} />
    </div>
  );
};

// 7. Phản Xạ Ánh Mắt Đêm
const BloodReflexGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [state, setState] = useState<'idle' | 'wait' | 'now' | 'done'>('idle');
  const [ms, setMs] = useState<number | null>(null);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);
  const startRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const begin = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setEarned(null);
    setMs(null);
    setState('wait');
    timerRef.current = window.setTimeout(() => {
      startRef.current = performance.now();
      setState('now');
    }, 1100 + Math.random() * 1900);
  };

  const tap = () => {
    if (state === 'idle' || state === 'done') {
      begin();
    } else if (state === 'wait') {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setState('idle');
    } else if (state === 'now') {
      const diff = Math.round(performance.now() - startRef.current);
      setMs(diff);
      setState('done');
      bakeryAudio.playChime();
      const bonus = diff < 300 ? 90 : diff < 480 ? 50 : 25;
      setEarned(onWin(170 + bonus, 26, 'Phản Xạ Ánh Mắt Đêm'));
    }
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={tap}
        className={`w-full h-40 rounded-3xl border-2 font-extrabold text-base sm:text-lg flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${
          state === 'now'
            ? 'bg-rose-700 border-amber-300'
            : state === 'wait'
              ? 'bg-black/80 border-rose-500/60'
              : 'bg-black/60 border-amber-500/45 hover:bg-rose-950/70'
        }`}
      >
        <span className="text-4xl">{state === 'now' ? '👁️' : state === 'wait' ? '🌑' : '🕯️'}</span>
        <span>
          {state === 'idle' && 'Bấm Để Canh Ánh Mắt Bóng Đêm'}
          {state === 'wait' && 'Đứng yên... chờ mắt đỏ mở bừng!'}
          {state === 'now' && 'CHẠM NGAY BÂY GIỜ!'}
          {state === 'done' && `Phản xạ ${ms} ms! Bấm để thử lại`}
        </span>
      </button>
      <HorrorRewardBanner earned={earned} message={`Phản xạ ánh mắt bóng đêm đạt ${ms} ms!`} />
    </div>
  );
};

// 8. Truy Tìm Kẻ Giả Mạo
const DOPPEL_SETS = [
  { main: '🎭', odd: '🪞' },
  { main: '🕯️', odd: '🔥' },
  { main: '👁️', odd: '🩸' },
  { main: '🪆', odd: '👻' },
  { main: '🗝️', odd: '🔪' },
];

const DoppelgangerGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const makeRound = (r: number) => ({
    pair: DOPPEL_SETS[r % DOPPEL_SETS.length],
    oddIdx: Math.floor(Math.random() * 16),
  });
  const [round, setRound] = useState(0);
  const [board, setBoard] = useState(() => makeRound(0));
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const pick = (idx: number) => {
    if (earned || idx !== board.oddIdx) return;
    bakeryAudio.playChime();
    if (round >= 4) {
      setEarned(onWin(230, 30, 'Truy Tìm Kẻ Giả Mạo'));
    } else {
      const next = round + 1;
      setRound(next);
      setBoard(makeRound(next));
    }
  };

  const reset = () => {
    setRound(0);
    setBoard(makeRound(0));
    setEarned(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Vòng truy tìm: {round + 1}/5</span>
        <span>Kẻ giả mạo: {board.pair.odd}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
        {Array.from({ length: 16 }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => pick(idx)}
            className="h-14 rounded-2xl bg-black/65 hover:bg-rose-950/75 border-2 border-amber-500/45 text-2xl flex items-center justify-center cursor-pointer"
          >
            {idx === board.oddIdx ? board.pair.odd : board.pair.main}
          </button>
        ))}
      </div>
      {earned && (
        <button
          type="button"
          onClick={reset}
          className="w-full h-11 rounded-2xl bg-rose-800 border-2 border-amber-400/75 font-extrabold text-sm cursor-pointer"
        >
          🔄 Truy Tìm Vòng Mới
        </button>
      )}
      <HorrorRewardBanner earned={earned} message="Anh đã vạch trần đủ 5 kẻ giả mạo trong đêm tiệc!" />
    </div>
  );
};

// 9. Giải Mã Tín Hiệu Morse
const MORSE_CODES = [
  { code: '... --- ...', ans: 'SOS', opts: ['SOS', 'RUN', 'KEY'] },
  { code: '.-. ..- -.', ans: 'RUN', opts: ['BOO', 'RUN', 'SOS'] },
  { code: '-.- . -.--', ans: 'KEY', opts: ['KEY', 'RUN', 'EYE'] },
  { code: '-... --- ---', ans: 'BOO', opts: ['SOS', 'KEY', 'BOO'] },
];

const MorseCrackGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const q = MORSE_CODES[idx];
  const pick = (opt: string) => {
    if (earned) return;
    const ok = opt === q.ans;
    const nextCorrect = correct + (ok ? 1 : 0);
    setCorrect(nextCorrect);
    if (ok) bakeryAudio.playChime();
    if (idx >= MORSE_CODES.length - 1) {
      setEarned(onWin(175 + nextCorrect * 22, 28, 'Giải Mã Tín Hiệu Morse'));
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
        <span>Cuộc gọi: {idx + 1}/4</span>
        <span>Giải đúng: {correct}</span>
      </div>
      <div className="rounded-2xl bg-black/70 border-2 border-amber-500/45 p-4 text-center space-y-1.5">
        <div className="text-[11px] font-bold">Gợi ý bảng: S(...) O(---) R(.-.) U(..-) N(-.) K(-.-) E(.) Y(-.--) B(-...)</div>
        <div className="text-xl font-extrabold font-mono-num tracking-widest text-amber-200">{q.code}</div>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {q.opts.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => pick(opt)}
            className="h-12 rounded-2xl bg-rose-950/85 hover:bg-rose-800 border-2 border-amber-400/70 font-extrabold text-sm cursor-pointer"
          >
            {opt}
          </button>
        ))}
      </div>
      {earned && (
        <button
          type="button"
          onClick={reset}
          className="w-full h-11 rounded-2xl bg-rose-800 border-2 border-amber-400/75 font-extrabold text-sm cursor-pointer"
        >
          🔄 Nghe Cuộc Gọi Mới
        </button>
      )}
      <HorrorRewardBanner earned={earned} message={`Giải mã thành công ${correct}/4 tín hiệu Morse nửa đêm!`} />
    </div>
  );
};

// 10. Oẳn Tù Tì Thần Chết
const GrimRpsGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const moves = [
    { id: 'skull', label: 'Đầu Lâu (Búa)', emoji: '💀' },
    { id: 'scythe', label: 'Lưỡi Hái (Kéo)', emoji: '🗡️' },
    { id: 'candle', label: 'Ngọn Nến (Bao)', emoji: '🕯️' },
  ] as const;

  const [me, setMe] = useState(0);
  const [grim, setGrim] = useState(0);
  const [log, setLog] = useState('Chọn Đầu Lâu, Lưỡi Hái hoặc Ngọn Nến để đấu chạm 3 với Tử Thần!');
  const [earned, setEarned] = useState<EarnedCurrencies | null>(null);

  const play = (id: 'skull' | 'scythe' | 'candle') => {
    if (earned) return;
    const botPick = moves[Math.floor(Math.random() * 3)].id;
    let nextMe = me;
    let nextGrim = grim;
    if (id === botPick) {
      setLog(`Hòa! Tử Thần cũng ra ${moves.find((m) => m.id === botPick)?.emoji}.`);
    } else if (
      (id === 'skull' && botPick === 'scythe') ||
      (id === 'scythe' && botPick === 'candle') ||
      (id === 'candle' && botPick === 'skull')
    ) {
      nextMe += 1;
      setMe(nextMe);
      bakeryAudio.playChime();
      setLog(`Anh thắng hiệp này! Tử Thần ra ${moves.find((m) => m.id === botPick)?.emoji}.`);
    } else {
      nextGrim += 1;
      setGrim(nextGrim);
      setLog(`Tử Thần thắng hiệp này với ${moves.find((m) => m.id === botPick)?.emoji}.`);
    }
    if (nextMe >= 3) setEarned(onWin(245, 30, 'Oẳn Tù Tì Thần Chết'));
    else if (nextGrim >= 3) setEarned(onWin(135, 18, 'Oẳn Tù Tì Thần Chết'));
  };

  const reset = () => {
    setMe(0);
    setGrim(0);
    setLog('Chọn Đầu Lâu, Lưỡi Hái hoặc Ngọn Nến để đấu chạm 3 với Tử Thần!');
    setEarned(null);
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex justify-center gap-6 text-sm font-extrabold font-mono-num">
        <span>Anh: {me}/3</span>
        <span>Tử Thần: {grim}/3</span>
      </div>
      <p className="text-xs font-bold bg-black/65 border border-amber-500/45 rounded-2xl p-3">{log}</p>
      <div className="grid grid-cols-3 gap-2.5">
        {moves.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => play(m.id)}
            className="h-16 rounded-2xl bg-black/65 hover:bg-rose-950/75 border-2 border-amber-400/70 font-extrabold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer"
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
          className="w-full h-11 rounded-2xl bg-rose-800 border-2 border-amber-400/75 font-extrabold text-sm cursor-pointer"
        >
          🔄 Thách Đấu Ván Mới
        </button>
      )}
      <HorrorRewardBanner earned={earned} message={me >= 3 ? 'Anh đánh bại cả Tử Thần trong đêm huyết nguyệt!' : 'Tử Thần ghi nhận lòng dũng cảm của anh!'} />
    </div>
  );
};

// 11. Đuổi Dơi Hầm Rượu 3×3
const BatWhackGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [hole, setHole] = useState(-1);
  const [kind, setKind] = useState<'bat' | 'key' | 'poison'>('bat');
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
      setHole(Math.floor(Math.random() * 9));
      const r = Math.random();
      setKind(r < 0.55 ? 'bat' : r < 0.85 ? 'key' : 'poison');
    }, 620);
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('done');
          setHole(-1);
          const pts = Math.max(1, scoreRef.current);
          setEarned(onWin(175 + pts * 12, 26, 'Đuổi Dơi Hầm Rượu'));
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
    if (phase !== 'playing' || idx !== hole) return;
    setHole(-1);
    if (kind === 'bat') {
      setScore((s) => s + 1);
      bakeryAudio.playChime();
    } else if (kind === 'key') {
      setScore((s) => s + 2);
      bakeryAudio.playChime();
    } else {
      setScore((s) => Math.max(0, s - 1));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Điểm hầm rượu: {score}</span>
        <span>Thời gian: {timeLeft}s</span>
      </div>
      <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
        {Array.from({ length: 9 }).map((_, idx) => {
          const isUp = idx === hole;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => hit(idx)}
              className={`h-20 rounded-2xl border-2 text-3xl flex items-center justify-center cursor-pointer ${
                isUp ? 'bg-rose-900 border-amber-400 scale-105' : 'bg-black/65 border-amber-500/40'
              }`}
            >
              {isUp ? (kind === 'bat' ? '🦇' : kind === 'key' ? '🗝️' : '🧪') : '🕳️'}
            </button>
          );
        })}
      </div>
      {phase !== 'playing' && (
        <button
          type="button"
          onClick={start}
          className="w-full h-11 rounded-2xl bg-rose-800 border-2 border-amber-400/75 font-extrabold text-sm cursor-pointer"
        >
          {phase === 'idle' ? '🦇 Bắt Đầu Đuổi Dơi' : '🔄 Chơi Lại Ván Mới'}
        </button>
      )}
      <HorrorRewardBanner earned={earned} message={`Anh dọn sạch hầm rượu với ${score} điểm!`} />
    </div>
  );
};

// 12. Cân Bằng Nhịp Tim 00:00
const HeartbeatHoldGame: React.FC<{ onWin: OnWinFn }> = ({ onWin }) => {
  const [pos, setPos] = useState(12);
  const [running, setRunning] = useState(false);
  const [hits, setHits] = useState(0);
  const [round, setRound] = useState(1);
  const [msg, setMsg] = useState('Canh kim vào vùng giữa (38% – 62%) rồi bấm Hít Thở Sâu!');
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

  const pulse = () => {
    if (!running) return;
    const ok = pos >= 38 && pos <= 62;
    const nextHits = hits + (ok ? 1 : 0);
    setHits(nextHits);
    if (ok) bakeryAudio.playChime();
    if (round >= 3) {
      setRunning(false);
      setMsg(`Hoàn thành 3 nhịp thở đêm — Ổn định ${nextHits}/3 lần!`);
      setEarned(onWin(180 + nextHits * 30, 30, 'Cân Bằng Nhịp Tim 00:00'));
    } else {
      setRound((r) => r + 1);
      setMsg(ok ? '🫀 Nhịp tim cực kỳ vững vàng! Tiếp tục nhịp kế tiếp!' : '💓 Hơi lệch nhịp! Thử hít sâu lại nha anh!');
    }
  };

  const start = () => {
    setRound(1);
    setHits(0);
    setPos(12);
    setEarned(null);
    setMsg('Canh kim vào vùng giữa rồi bấm Hít Thở Sâu!');
    setRunning(true);
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex justify-between text-xs font-extrabold font-mono-num">
        <span>Nhịp thở: {round}/3</span>
        <span>Bình tĩnh: {hits}</span>
      </div>
      <div className="relative h-12 rounded-2xl bg-black/75 border-2 border-amber-500/45 overflow-hidden">
        <div
          className="absolute top-0 bottom-0 bg-emerald-700/75 border-x-2 border-emerald-300"
          style={{ left: '38%', width: '24%' }}
        />
        <div
          className="absolute top-1 bottom-1 w-2.5 rounded-full bg-rose-400 -translate-x-1/2"
          style={{ left: `${pos}%` }}
        />
      </div>
      <p className="text-xs font-bold">{msg}</p>
      {running ? (
        <button
          type="button"
          onClick={pulse}
          className="w-full h-12 rounded-2xl bg-emerald-900 hover:bg-emerald-800 border-2 border-emerald-400 font-extrabold text-sm cursor-pointer"
        >
          🫀 Hít Thở Sâu Ngay!
        </button>
      ) : (
        <button
          type="button"
          onClick={start}
          className="w-full h-11 rounded-2xl bg-rose-800 hover:bg-rose-700 border-2 border-amber-400/75 font-extrabold text-sm cursor-pointer"
        >
          💓 Bắt Đầu Giữ Nhịp Tim
        </button>
      )}
      <HorrorRewardBanner earned={earned} message={`Thám tử giữ nhịp tim vững vàng ${hits}/3 lần trong bóng tối!`} />
    </div>
  );
};

interface HorrorMinigamesPanelProps {
  onRewardHorror: (opts: {
    coins: number;
    exp: number;
    badge?: string;
    toastText: string;
  }) => EarnedCurrencies;
}

export const HorrorMinigamesPanel: React.FC<HorrorMinigamesPanelProps> = ({ onRewardHorror }) => {
  const { entertainment } = useBakery();
  const [activeId, setActiveId] = useState<HorrorMinigameId>('hr-ghost-catch');

  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandy = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStar = useMemo(() => getTotalStarCount(entertainment), [entertainment]);

  const handleReward = useCallback<OnWinFn>(
    (coins, exp, label) => {
      triggerSparkleMagicBurst();
      return onRewardHorror({
        coins,
        exp,
        toastText: `🕯️ Hoàn thành minigame kinh dị "${label}"!`,
      });
    },
    [onRewardHorror]
  );

  const meta = HORROR_12_MINIGAMES.find((g) => g.id === activeId) || HORROR_12_MINIGAMES[0];

  return (
    <div className="bakery-card rounded-3xl p-5 sm:p-6 space-y-5 border-2 border-amber-500/50 tbgm-permanent-white text-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2 tbgm-permanent-white text-white">
            <Skull className="w-5 h-5 text-amber-300" />
            <span>🕯️ 12 Minigame Góc Kinh Dị / Trinh Thám</span>
          </h3>
          <p className="text-xs font-semibold text-white/90">
            Vượt thử thách điều tra nửa đêm để nhận trọn Dream · Candy · Star &amp; ⚡ +350~400 EXP / ván!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold font-mono-num">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/60 border border-sky-400/55">
            <KonpeitoIcon size="xs" /> {totalDream.toLocaleString('vi-VN')}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/60 border border-pink-400/55">
            <CandyIcon size="xs" /> {totalCandy.toLocaleString('vi-VN')}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/60 border border-amber-400/55">
            <StarIcon size="xs" /> {totalStar.toLocaleString('vi-VN')}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {HORROR_12_MINIGAMES.map((g, idx) => {
          const active = g.id === activeId;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveId(g.id)}
              className={`h-9 px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'bg-rose-800/95 border-2 border-amber-400 shadow-xs'
                  : 'bg-black/55 border border-amber-500/40 hover:bg-rose-950/75'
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

      <div className="rounded-2xl bg-black/55 border border-amber-500/40 p-4 sm:p-5 space-y-4">
        <div className="text-center space-y-1 pb-3 border-b border-amber-500/30">
          <div className="inline-flex items-center gap-1.5 text-sm font-extrabold">
            <Award className="w-4 h-4 text-amber-300" />
            <span>
              {meta.emoji} {meta.name}
            </span>
          </div>
          <p className="text-xs font-semibold text-white/90">{meta.tagline}</p>
        </div>

        {activeId === 'hr-ghost-catch' && <GhostCatchGame onWin={handleReward} />}
        {activeId === 'hr-cursed-memory' && <CursedMemoryGame onWin={handleReward} />}
        {activeId === 'hr-vault-code' && <VaultCodeGame onWin={handleReward} />}
        {activeId === 'hr-evp-tuner' && <EvpTunerGame onWin={handleReward} />}
        {activeId === 'hr-candle-simon' && <CandleSimonGame onWin={handleReward} />}
        {activeId === 'hr-tomb-mines' && <TombMinesGame onWin={handleReward} />}
        {activeId === 'hr-blood-reflex' && <BloodReflexGame onWin={handleReward} />}
        {activeId === 'hr-doppelganger' && <DoppelgangerGame onWin={handleReward} />}
        {activeId === 'hr-morse-crack' && <MorseCrackGame onWin={handleReward} />}
        {activeId === 'hr-grim-rps' && <GrimRpsGame onWin={handleReward} />}
        {activeId === 'hr-rat-whack' && <BatWhackGame onWin={handleReward} />}
        {activeId === 'hr-heartbeat-hold' && <HeartbeatHoldGame onWin={handleReward} />}
      </div>
    </div>
  );
};
