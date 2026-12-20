import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cloud,
  Download,
  Heart,
  Moon,
  Music,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Sticker,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { runWithMagicOven } from '../../components/MagicOvenLoader';
import { triggerClickSparkleAt } from '../../utils/sparkleMagicBus';
import { triggerCandyFireworksConfetti } from '../../utils/confetti';
import {
  type BedtimeAmbienceHandle,
  playMusicBoxNote,
  startBedtimeAmbience,
  useDreamNightState,
} from '../../utils/dreamNightStore';

export type CozyFeatureId =
  | 'music-box'
  | 'bakery-orders'
  | 'sticker-album'
  | 'sweet-postcard'
  | 'cotton-cloud'
  | 'bedtime-corner'
  | 'spirit-closet';

/* ============================================================================
   1. TỦ KÍNH HỘP NHẠC GẤU BÔNG (Plushie Music Box)
   ============================================================================ */

const PLUSHIES = [
  { id: 'rabbit', name: 'Thỏ Bông Dâu', emoji: '🐰', accent: 'from-pink-200 to-rose-300' },
  { id: 'cat', name: 'Mèo Kem Tuyết', emoji: '🐱', accent: 'from-sky-200 to-indigo-200' },
  { id: 'bear', name: 'Gấu Mật Ong', emoji: '🧸', accent: 'from-amber-200 to-orange-200' },
  { id: 'fox', name: 'Cáo Sao Đêm', emoji: '🦊', accent: 'from-purple-200 to-pink-200' },
  { id: 'squirrel', name: 'Sóc Hạt Dẻ', emoji: '🐿️', accent: 'from-yellow-200 to-amber-300' },
];

const MELODIES = [
  { id: 'strawberry', name: 'Khúc Hát Dâu Tây', notes: [523.25, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 587.33] },
  { id: 'summer', name: 'Sao Băng Mùa Hạ', notes: [587.33, 739.99, 880, 1174.66, 987.77, 880, 739.99, 659.25] },
  { id: 'cotton', name: 'Giấc Mơ Bông Gòn', notes: [440, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 440] },
];

const PlushieMusicBox: React.FC = () => {
  const { rewardActivity, pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [plushieIdx, setPlushieIdx] = useState(0);
  const [melodyIdx, setMelodyIdx] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [noteIndex, setNoteIndex] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const plushie = PLUSHIES[plushieIdx];
  const melody = MELODIES[melodyIdx];

  const handleWindCrank = (e: React.MouseEvent<HTMLButtonElement>) => {
    triggerClickSparkleAt(e.clientX, e.clientY, 'gold');
    const freq = melody.notes[noteIndex % melody.notes.length];
    playMusicBoxNote(freq, 0.8);
    setNoteIndex((prev) => prev + 1);
    setIsSpinning(true);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsSpinning(false), 2600);

    const nextSpins = state.musicBoxSpins + 1;
    updateState((prev) => ({
      ...prev,
      musicBoxSpins: nextSpins,
      unlockedStickers:
        nextSpins >= 3 && !prev.unlockedStickers.includes('stk-music')
          ? [...prev.unlockedStickers, 'stk-music']
          : prev.unlockedStickers,
    }));

    if (nextSpins % 4 === 0) {
      rewardActivity({
        locationId: 'cozy-music-box',
        coins: 40,
        exp: 20,
        toastText: `Giai điệu "${melody.name}" rơi ra cánh hoa & kẹo ngọt!`,
      });
    } else if (nextSpins === 3) {
      pushToast('Đã mở khóa Sticker Hộp Nhạc trong Sổ Sticker! 🎵', 'sparkle');
    }
  };

  const handleAutoPlayMelody = () => {
    setIsSpinning(true);
    melody.notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        playMusicBoxNote(freq, 0.7);
      }, idx * 280);
    });
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(
      () => setIsSpinning(false),
      melody.notes.length * 280 + 500
    );
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Glass Music Box Dome */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-3xl bg-gradient-to-b from-rose-50 via-amber-50/70 to-pink-100/70 dark:from-[#261a38] dark:via-[#1e1530] dark:to-[#2b1a3d] border border-amber-300/60 dark:border-purple-400/30 relative overflow-hidden">
          <div className="relative w-44 h-44 rounded-full border-4 border-white/90 dark:border-amber-300/50 bg-gradient-to-b from-white/75 via-rose-50/50 to-amber-100/70 dark:from-white/10 dark:to-purple-900/40 shadow-inner flex flex-col items-center justify-center">
            {/* Turntable Disc */}
            <div
              className={`w-28 h-28 rounded-full bg-gradient-to-br ${plushie.accent} border-4 border-amber-300/80 shadow-md flex items-center justify-center ${
                isSpinning ? 'tbgm-turntable-spinning' : ''
              }`}
            >
              <span className="text-5xl select-none">{plushie.emoji}</span>
            </div>
            <div className="mt-2 text-[11px] font-extrabold text-amber-800 dark:text-amber-200">
              {plushie.name}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleWindCrank}
              className="h-10 px-5 rounded-full text-xs sm:text-sm font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Music className="w-4 h-4" />
              <span>Xoay Tay Quay</span>
            </button>
            <button
              type="button"
              onClick={handleAutoPlayMelody}
              className="h-10 px-4 rounded-full text-xs font-bold border border-amber-400/60 bg-white/85 dark:bg-black/30 text-[#3d222c] dark:text-[#fff7ed] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Phát trọn bài</span>
            </button>
          </div>
          <div className="mt-2.5 text-xs font-semibold text-[#7c515e] dark:text-[#d8c7dc]">
            Số lần lên dây cót: <span className="font-mono-num font-bold">{state.musicBoxSpins}</span> (mỗi 4 lần rơi quà ngọt!)
          </div>
        </div>

        {/* Plushie & Melody Selectors */}
        <div className="md:col-span-7 space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Chọn thú bông đặt lên đĩa xoay
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PLUSHIES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlushieIdx(idx)}
                  className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                    plushieIdx === idx
                      ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/50 shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-300'
                  }`}
                >
                  <span className="text-2xl">{p.emoji}</span>
                  <span className="text-xs font-bold truncate">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Chọn đĩa nhạc hộp gỗ
            </div>
            <div className="flex flex-wrap gap-2">
              {MELODIES.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMelodyIdx(idx);
                    setNoteIndex(0);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                    melodyIdx === idx
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20'
                  }`}
                >
                  🎵 {m.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. XƯỞNG LÀM BÁNH THEO ĐƠN KHÁCH BÍ ẨN (Sweet Bakery Orders)
   ============================================================================ */

const CAKE_BASES = [
  { id: 'vani', label: 'Cốt Vani Bơ', emoji: '🍰' },
  { id: 'dau', label: 'Cốt Dâu Tây', emoji: '🍓' },
  { id: 'matcha', label: 'Cốt Matcha', emoji: '🍵' },
  { id: 'choco', label: 'Cốt Socola', emoji: '🍫' },
];
const CAKE_CREAMS = [
  { id: 'tuoi', label: 'Kem Tươi Mây', emoji: '☁️' },
  { id: 'hong', label: 'Kem Hồng Phấn', emoji: '🌸' },
  { id: 'oaihuong', label: 'Kem Oải Hương', emoji: '💜' },
  { id: 'caramel', label: 'Kem Caramel', emoji: '🍯' },
];
const CAKE_TOPPINGS = [
  { id: 'dautay', label: 'Dâu Tây Tươi', emoji: '🍓' },
  { id: 'saoduong', label: 'Sao Đường Vàng', emoji: '⭐' },
  { id: 'anhdao', label: 'Hoa Anh Đào', emoji: '🌸' },
  { id: 'macaron', label: 'Bánh Macaron', emoji: '🧁' },
];

const MYSTERY_CUSTOMERS = [
  { name: 'Mèo Mũ Đầu Bếp', emoji: '🐱‍🍳', wantBase: 'dau', wantCream: 'hong', wantTopping: 'dautay', quote: 'Meow~ Cho mình một chiếc bánh ngập tràn vị dâu tây nhé!' },
  { name: 'Thỏ Ôm Sao', emoji: '🐰', wantBase: 'vani', wantCream: 'tuoi', wantTopping: 'saoduong', quote: 'Mình thích cốt vani êm ái phủ kem mây và sao đường lấp lánh!' },
  { name: 'Sóc Cầm Thư', emoji: '🐿️', wantBase: 'choco', wantCream: 'caramel', wantTopping: 'macaron', quote: 'Giao thư mệt quá, nướng giúp mình bánh socola caramel macaron nha!' },
  { name: 'Gấu Đọc Sách', emoji: '🧸', wantBase: 'matcha', wantCream: 'oaihuong', wantTopping: 'anhdao', quote: 'Một chiếc bánh matcha kem oải hương thơm nhẹ hoa anh đào thì tuyệt nhất.' },
  { name: 'Cún Nơ Ren', emoji: '🐶', wantBase: 'vani', wantCream: 'hong', wantTopping: 'macaron', quote: 'Gâu~ Bánh vani kem hồng đính macaron nhìn là muốn cắn liền!' },
];

const SweetBakeryOrders: React.FC = () => {
  const { rewardActivity, pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [orderIdx, setOrderIdx] = useState(0);
  const [base, setBase] = useState(CAKE_BASES[0].id);
  const [cream, setCream] = useState(CAKE_CREAMS[0].id);
  const [topping, setTopping] = useState(CAKE_TOPPINGS[0].id);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const customer = MYSTERY_CUSTOMERS[orderIdx % MYSTERY_CUSTOMERS.length];

  const handleBakeOrder = async () => {
    const matchCount =
      (base === customer.wantBase ? 1 : 0) +
      (cream === customer.wantCream ? 1 : 0) +
      (topping === customer.wantTopping ? 1 : 0);

    await runWithMagicOven(
      `Đang nướng đơn bánh cho ${customer.name}...`,
      async () => {
        await new Promise((r) => window.setTimeout(r, 350));
      },
      { minDurationMs: 900 }
    );

    const coins = matchCount === 3 ? 160 : matchCount === 2 ? 95 : 45;
    const exp = matchCount === 3 ? 75 : matchCount === 2 ? 45 : 20;
    const msg =
      matchCount === 3
        ? `Hoàn hảo 100%! ${customer.name} rạng rỡ khen ngon nức nở!`
        : matchCount === 2
          ? `Rất ngọt ngào (${matchCount}/3 chuẩn vị)! ${customer.name} rất thích!`
          : `Bánh đã ra lò (${matchCount}/3 khớp đơn)! Thử đọc kỹ lời nhắn của khách nhé!`;

    setLastResult(msg);
    rewardActivity({
      locationId: 'cozy-bakery-orders',
      coins,
      exp,
      toastText: `${msg} (+${exp} EXP)`,
    });
    const nextCompleted = state.completedOrders + 1;
    updateState((prev) => ({
      ...prev,
      completedOrders: nextCompleted,
      unlockedStickers:
        nextCompleted >= 1 && !prev.unlockedStickers.includes('stk-chef')
          ? [...prev.unlockedStickers, 'stk-chef']
          : prev.unlockedStickers,
    }));
    if (nextCompleted === 1) {
      pushToast('Đã mở khóa Sticker Đầu Bếp Nhí trong Sổ Sticker! 👩‍🍳', 'sparkle');
    }
    triggerCandyFireworksConfetti({
      variant: matchCount === 3 ? 'mission' : 'quick',
      extraEmojis: ['🍰', '🧁', '🍬', '✨', '🌟'],
    });
    setOrderIdx((prev) => (prev + 1) % MYSTERY_CUSTOMERS.length);
  };

  return (
    <div className="space-y-5">
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 via-rose-50 to-pink-50 dark:from-[#261a38] dark:to-[#2e1c3b] border border-amber-300/70 dark:border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-white/90 dark:bg-black/30 border border-rose-200 dark:border-white/10 flex items-center justify-center text-3xl shrink-0">
            {customer.emoji}
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-300">
              Vị khách đang chờ · Đã giao {state.completedOrders} đơn
            </div>
            <h3 className="font-display font-bold text-lg">{customer.name}</h3>
            <p className="text-xs sm:text-sm italic text-[var(--tbgm-muted)] mt-0.5">
              “{customer.quote}”
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOrderIdx((prev) => (prev + 1) % MYSTERY_CUSTOMERS.length)}
          className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 shrink-0 cursor-pointer"
        >
          Đổi vị khách khác
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">1. Chọn Cốt Bánh</div>
          <div className="grid grid-cols-2 gap-2">
            {CAKE_BASES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBase(item.id)}
                className={`p-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                  base === item.id
                    ? 'bg-rose-500 text-white border-transparent'
                    : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25'
                }`}
              >
                {item.emoji} {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">2. Chọn Kem Phủ</div>
          <div className="grid grid-cols-2 gap-2">
            {CAKE_CREAMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCream(item.id)}
                className={`p-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                  cream === item.id
                    ? 'bg-rose-500 text-white border-transparent'
                    : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25'
                }`}
              >
                {item.emoji} {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">3. Chọn Topping</div>
          <div className="grid grid-cols-2 gap-2">
            {CAKE_TOPPINGS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTopping(item.id)}
                className={`p-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                  topping === item.id
                    ? 'bg-rose-500 text-white border-transparent'
                    : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25'
                }`}
              >
                {item.emoji} {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => void handleBakeOrder()}
          className="h-11 px-6 rounded-full text-sm font-extrabold bakery-btn-primary inline-flex items-center gap-2 shadow-md cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Cho Vào Lò Nướng Phép Thuật!</span>
        </button>
        {lastResult && (
          <div className="text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-300">
            {lastResult}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   3. SỔ STICKER & TEM SƯU TẦM TIỆM BÁNH (Sticker Stamp Album)
   ============================================================================ */

const ALL_STICKERS = [
  { id: 'stk-cupcake', emoji: '🧁', name: 'Cupcake Giấc Mơ', hint: 'Mở sẵn' },
  { id: 'stk-strawberry', emoji: '🍓', name: 'Dâu Tây Ngọt', hint: 'Mở sẵn' },
  { id: 'stk-moon', emoji: '🌙', name: 'Trăng Mật Ong', hint: 'Mở sẵn' },
  { id: 'stk-ribbon', emoji: '🎀', name: 'Nơ Hồng Ren', hint: 'Mở sẵn' },
  { id: 'stk-music', emoji: '🎵', name: 'Hộp Nhạc Cổ', hint: 'Xoay Hộp Nhạc 3 lần' },
  { id: 'stk-chef', emoji: '👩‍🍳', name: 'Đầu Bếp Nhí', hint: 'Giao 1 đơn bánh' },
  { id: 'stk-cloud', emoji: '☁️', name: 'Mây Kẹo Bông', hint: 'Thu hoạch Mây 1 lần' },
  { id: 'stk-tea', emoji: '🫖', name: 'Ấm Trà Ren Đen', hint: 'Pha 1 tiệc trà ma quái' },
  { id: 'stk-ghost', emoji: '👻', name: 'Bánh Hồn Ma', hint: 'Gõ Cánh Cửa Cấm' },
  { id: 'stk-doll', emoji: '🪆', name: 'Búp Bê Sứ', hint: 'Mở 2 búp bê tầng hầm' },
  { id: 'stk-radio', emoji: '📻', name: 'Tần Số Lạ', hint: 'Bắt 1 sóng Radio ma' },
  { id: 'stk-rose', emoji: '🥀', name: 'Hồng Đen Gai', hint: 'Thu hoạch vườn đêm' },
];

const StickerStampAlbum: React.FC = () => {
  const { pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [selectedStickerId, setSelectedStickerId] = useState<string>('stk-cupcake');

  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
    const rotateDeg = Math.round((Math.random() - 0.5) * 32);

    triggerClickSparkleAt(e.clientX, e.clientY, 'default');
    updateState((prev) => ({
      ...prev,
      placedStickers: [
        ...prev.placedStickers.slice(-24),
        {
          uid: `p-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          stickerId: selectedStickerId,
          xPct,
          yPct,
          rotateDeg,
        },
      ],
    }));
  };

  const handleUnlockRandomSticker = () => {
    const locked = ALL_STICKERS.filter((s) => !state.unlockedStickers.includes(s.id));
    if (locked.length === 0) {
      pushToast('Bạn đã sưu tầm trọn bộ 12 Sticker Tiệm Bánh rồi! 🎉', 'sparkle');
      return;
    }
    const picked = locked[Math.floor(Math.random() * locked.length)];
    updateState((prev) => ({
      ...prev,
      unlockedStickers: [...prev.unlockedStickers, picked.id],
    }));
    setSelectedStickerId(picked.id);
    pushToast(`Bóc túi mù trúng Sticker: ${picked.emoji} ${picked.name}!`, 'sparkle');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Free-place pastel album cover */}
      <div className="lg:col-span-7 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
            Bìa Sổ Dán Tự Do (chạm bất kỳ chỗ nào trên bìa để dán!)
          </div>
          <button
            type="button"
            onClick={() => updateState((prev) => ({ ...prev, placedStickers: [] }))}
            className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Gỡ hết</span>
          </button>
        </div>

        <div
          onClick={handleBoardClick}
          className="relative h-64 sm:h-72 rounded-3xl border-2 border-dashed border-rose-300 dark:border-purple-400/50 bg-gradient-to-br from-[#fff5f8] via-[#fff9eb] to-[#f3e8ff] dark:from-[#241838] dark:via-[#1c1330] dark:to-[#2e173a] overflow-hidden cursor-crosshair select-none shadow-inner"
        >
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center opacity-25">
            <Sticker className="w-10 h-10 mb-1" />
            <span className="font-display font-bold text-sm">Sổ Kỷ Niệm Tiệm Bánh Giấc Mơ</span>
          </div>

          {state.placedStickers.map((placed) => {
            const def = ALL_STICKERS.find((s) => s.id === placed.stickerId);
            if (!def) return null;
            return (
              <div
                key={placed.uid}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-3xl sm:text-4xl drop-shadow-md"
                style={{
                  left: `${placed.xPct}%`,
                  top: `${placed.yPct}%`,
                  transform: `translate(-50%, -50%) rotate(${placed.rotateDeg}deg)`,
                }}
              >
                {def.emoji}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sticker palette */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-extrabold">
            Kho Sticker ({state.unlockedStickers.length}/{ALL_STICKERS.length})
          </div>
          <button
            type="button"
            onClick={handleUnlockRandomSticker}
            className="px-3 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
          >
            Bóc Túi Mù Sticker
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ALL_STICKERS.map((s) => {
            const unlocked = state.unlockedStickers.includes(s.id);
            const active = selectedStickerId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                disabled={!unlocked}
                onClick={() => setSelectedStickerId(s.id)}
                title={unlocked ? s.name : `Chưa mở · ${s.hint}`}
                className={`p-2.5 rounded-2xl border text-center transition-all ${
                  !unlocked
                    ? 'opacity-45 border-dashed border-[var(--tbgm-border)] cursor-not-allowed'
                    : active
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 scale-[1.03] cursor-pointer shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-300 cursor-pointer'
                }`}
              >
                <div className="text-2xl">{unlocked ? s.emoji : '🔒'}</div>
                <div className="text-[10px] font-bold truncate mt-1">{s.name}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. BƯU ĐIỆN BỒ CÂU ĐƯỜNG NGỌT (Sweet Postcard Studio + PNG Export)
   ============================================================================ */

const POSTCARD_THEMES = [
  { id: 'strawberry', name: 'Kem Dâu Pastel', bgA: '#ffe4ef', bgB: '#fff6e5', border: '#f472b6', text: '#4a1d32' },
  { id: 'lavender', name: 'Mây Oải Hương', bgA: '#ede9fe', bgB: '#fce7f3', border: '#a855f7', text: '#3b1c5a' },
  { id: 'mint', name: 'Bạc Hà Sữa', bgA: '#dcfce7', bgB: '#e0f2fe', border: '#34d399', text: '#14453d' },
  { id: 'gothic', name: 'Nửa Đêm Ren Hồng', bgA: '#1e1033', bgB: '#3b0c2e', border: '#f472b6', text: '#fef2f2' },
];

const SweetPostcardStudio: React.FC = () => {
  const { characters, pushToast } = useBakery();
  const [themeId, setThemeId] = useState('strawberry');
  const [toName, setToName] = useState('Người thương của tiệm');
  const [fromName, setFromName] = useState('Tiệm Bánh Giấc Mơ');
  const [message, setMessage] = useState('Chúc bạn một ngày ngọt dịu như chiếc bánh dâu vừa ra lò nhé! ♡');
  const [selectedCharId, setSelectedCharId] = useState<string>('');

  const theme = POSTCARD_THEMES.find((t) => t.id === themeId) || POSTCARD_THEMES[0];
  const chosenChar = useMemo(
    () => characters.find((c) => c.id === selectedCharId) || characters[0] || null,
    [characters, selectedCharId]
  );

  const handleDownloadPng = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 560;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, theme.bgA);
      grad.addColorStop(1, theme.bgB);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Decorative double frame
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 8;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
      ctx.setLineDash([]);

      // Stamp top right
      ctx.fillStyle = theme.border;
      ctx.fillRect(canvas.width - 170, 58, 108, 108);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🕊️', canvas.width - 116, 128);

      // Text
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.text;
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('BƯU ĐIỆN BỒ CÂU ĐƯỜNG NGỌT · TIỆM BÁNH GIẤC MƠ', 72, 106);

      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(`Gửi: ${toName}`, 72, 185);

      ctx.font = '26px sans-serif';
      const words = message.split(' ');
      let line = '';
      let y = 250;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > 790) {
          ctx.fillText(line, 72, y);
          line = word;
          y += 40;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, 72, y);

      if (chosenChar) {
        ctx.font = 'italic 22px sans-serif';
        ctx.fillText(`Đồng hành cùng nhân vật: ${chosenChar.name}`, 72, 430);
      }

      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`— ${fromName} ♡`, 72, 485);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `buu-thiep-tiem-banh-${Date.now()}.png`;
      a.click();
      pushToast('Đã tải tấm Bưu Thiếp Đường Ngọt (.png) về máy! 🕊️', 'sparkle');
    } catch {
      pushToast('Không thể xuất ảnh thiệp trên trình duyệt này.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Live Preview */}
      <div className="lg:col-span-7">
        <div
          className="rounded-3xl p-6 sm:p-7 border-4 shadow-lg relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${theme.bgA}, ${theme.bgB})`,
            borderColor: theme.border,
            color: theme.text,
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] opacity-80">
              🕊️ Bưu Điện Bồ Câu Đường Ngọt
            </div>
            <div className="w-12 h-12 rounded-xl border-2 border-dashed flex items-center justify-center text-2xl shrink-0" style={{ borderColor: theme.border }}>
              🧁
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            {chosenChar?.avatar && (
              <img
                src={chosenChar.avatar}
                alt={chosenChar.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
              />
            )}
            <div>
              <div className="font-display font-extrabold text-lg sm:text-xl">Gửi: {toName || '...'}</div>
              {chosenChar && (
                <div className="text-xs font-semibold opacity-80">Nhân vật đồng hành: {chosenChar.name}</div>
              )}
            </div>
          </div>

          <p className="mt-4 text-sm sm:text-base font-semibold leading-relaxed min-h-[4rem]">
            “{message || '...'}”
          </p>

          <div className="mt-5 pt-3 border-t border-current/15 flex items-center justify-between text-xs font-extrabold">
            <span>— {fromName || 'Tiệm Bánh Giấc Mơ'} ♡</span>
            <span className="opacity-75">Dream Bakery Post</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {POSTCARD_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setThemeId(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                themeId === t.id
                  ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                  : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        {characters.length > 0 && (
          <select
            value={selectedCharId || characters[0]?.id || ''}
            onChange={(e) => setSelectedCharId(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-bold"
          >
            {characters.slice(0, 20).map((c) => (
              <option key={c.id} value={c.id}>
                Nhân vật trên thiệp: {c.name}
              </option>
            ))}
          </select>
        )}

        <input
          type="text"
          value={toName}
          onChange={(e) => setToName(e.target.value)}
          placeholder="Tên người nhận..."
          className="w-full h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-semibold"
        />
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Viết lời nhắn ngọt ngào..."
          className="w-full p-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-semibold"
        />
        <input
          type="text"
          value={fromName}
          onChange={(e) => setFromName(e.target.value)}
          placeholder="Ký tên người gửi..."
          className="w-full h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-semibold"
        />

        <button
          type="button"
          onClick={handleDownloadPng}
          className="w-full h-10 rounded-full text-xs sm:text-sm font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Tải Ảnh Bưu Thiếp (PNG)</span>
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   5. BÌNH NUÔI MÂY KẸO BÔNG (Cotton Candy Terrarium)
   ============================================================================ */

const CottonCandyTerrarium: React.FC = () => {
  const { rewardActivity, pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();

  const avgMood = Math.round((state.cloudHydration + state.cloudMusic + state.cloudRainbow) / 3);
  const isRainbowReady = avgMood >= 95;

  const care = (field: 'cloudHydration' | 'cloudMusic' | 'cloudRainbow', e: React.MouseEvent<HTMLButtonElement>) => {
    triggerClickSparkleAt(e.clientX, e.clientY, 'boost');
    if (field === 'cloudMusic') playMusicBoxNote(783.99, 0.55);
    updateState((prev) => ({
      ...prev,
      [field]: Math.min(100, prev[field] + 22),
    }));
  };

  const harvestStar = (e: React.MouseEvent<HTMLButtonElement>) => {
    triggerClickSparkleAt(e.clientX, e.clientY, 'gold');
    rewardActivity({
      locationId: 'cozy-cotton-cloud',
      coins: 140,
      exp: 60,
      toastText: 'Đám Mây Kẹo Bông đổi màu cầu vồng và nhả ra hạt kẹo Star lấp lánh!',
    });
    updateState((prev) => ({
      ...prev,
      cloudHydration: 40,
      cloudMusic: 40,
      cloudRainbow: 35,
      cloudHarvests: prev.cloudHarvests + 1,
      unlockedStickers: prev.unlockedStickers.includes('stk-cloud')
        ? prev.unlockedStickers
        : [...prev.unlockedStickers, 'stk-cloud'],
    }));
    if (state.cloudHarvests === 0) {
      pushToast('Đã mở khóa Sticker Mây Kẹo Bông trong Sổ Sticker! ☁️', 'sparkle');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
      <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-3xl border border-sky-300/70 dark:border-purple-400/35 bg-gradient-to-b from-sky-50 via-pink-50 to-purple-50 dark:from-[#1d1733] dark:to-[#2b193c]">
        {/* Glass Jar */}
        <div className="w-40 h-48 rounded-[42px] border-4 border-white/90 dark:border-sky-300/40 bg-white/55 dark:bg-white/10 shadow-inner flex flex-col items-center justify-center relative">
          <div className="absolute -top-3 w-20 h-4 rounded-full bg-amber-300 border-2 border-amber-700/50" />
          <div
            className={`w-28 h-20 rounded-full flex items-center justify-center text-3xl shadow-md transition-all duration-300 tbgm-puppet-bob ${
              isRainbowReady
                ? 'bg-gradient-to-r from-pink-300 via-amber-200 via-emerald-200 to-sky-300'
                : 'bg-gradient-to-r from-pink-200 to-purple-200'
            }`}
          >
            <span>{isRainbowReady ? '🌈' : avgMood >= 65 ? '🥰' : '☁️'}</span>
          </div>
          <div className="mt-3 text-xs font-extrabold text-sky-800 dark:text-sky-200">
            Độ vui vẻ: {avgMood}%
          </div>
        </div>

        {isRainbowReady && (
          <button
            type="button"
            onClick={harvestStar}
            className="mt-4 h-10 px-5 rounded-full text-xs sm:text-sm font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Hứng Kẹo Cầu Vồng!</span>
          </button>
        )}
      </div>

      <div className="md:col-span-7 space-y-4">
        <div className="space-y-2.5 text-xs font-bold">
          {[
            { label: '🍓 Sương Dâu Ngọt', val: state.cloudHydration, color: 'bg-rose-400' },
            { label: '🎵 Nhạc Ru Mây', val: state.cloudMusic, color: 'bg-purple-400' },
            { label: '🌈 Gió Cầu Vồng', val: state.cloudRainbow, color: 'bg-sky-400' },
          ].map((bar) => (
            <div key={bar.label} className="space-y-1">
              <div className="flex justify-between">
                <span>{bar.label}</span>
                <span className="font-mono-num">{bar.val}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full ${bar.color} transition-transform duration-300 origin-left`}
                  style={{ transform: `scaleX(${bar.val / 100})` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={(e) => care('cloudHydration', e)}
            className="h-10 px-4 rounded-xl text-xs font-bold border border-rose-300 bg-rose-50 dark:bg-rose-950/40 cursor-pointer"
          >
            🍓 Tưới Sương Dâu
          </button>
          <button
            type="button"
            onClick={(e) => care('cloudMusic', e)}
            className="h-10 px-4 rounded-xl text-xs font-bold border border-purple-300 bg-purple-50 dark:bg-purple-950/40 cursor-pointer"
          >
            🎵 Cho Nghe Nhạc
          </button>
          <button
            type="button"
            onClick={(e) => care('cloudRainbow', e)}
            className="h-10 px-4 rounded-xl text-xs font-bold border border-sky-300 bg-sky-50 dark:bg-sky-950/40 cursor-pointer"
          >
            🌈 Thổi Gió Cầu Vồng
          </button>
        </div>

        <p className="text-xs text-[var(--tbgm-muted)]">
          Chăm độ vui vẻ đạt <strong>95%+</strong> để đám mây hóa cầu vồng và nhả thưởng! Đã thu hoạch:{' '}
          <span className="font-mono-num font-bold">{state.cloudHarvests}</span> lần.
        </p>
      </div>
    </div>
  );
};

/* ============================================================================
   6. GÓC ĐỌC TRUYỆN CHÚC NGỦ NGON (Bedtime Cookie Corner)
   ============================================================================ */

const BEDTIME_STORIES = [
  {
    id: 'story-1',
    title: 'Chiếc Bánh Quy Đếm Sao Lúc 11 Giờ Đêm',
    body: 'Mỗi khi ánh đèn đường ngoài hiên Tiệm Bánh Giấc Mơ chuyển sang màu mật ong dịu nhẹ, chú gấu bông đầu bếp lại đặt một khay bánh quy bơ sữa cạnh cửa sổ. Từng hạt đường trên mặt bánh khẽ phát sáng như những ngôi sao nhỏ, thì thầm rằng mọi mệt mỏi của ngày hôm nay đã được gói gọn lại, giờ chỉ còn lại giấc ngủ thật êm thôi...',
  },
  {
    id: 'story-2',
    title: 'Cơn Mưa Kẹo Bông Trên Mái Ngói',
    body: 'Tiếng mưa rơi lộp bộp trên mái ngói hồng nghe như ai đó đang gõ nhịp đàn piano thật khẽ. Trong gian bếp ấm sực mùi vani, ấm trà hoa cúc tỏa làn khói trắng lững lờ, cuốn theo mọi âu lo bay ra ngoài khung cửa sổ mờ sương. Hít một hơi thật sâu, thở ra thật chậm, thế giới dịu dàng đang ôm lấy bạn.',
  },
  {
    id: 'story-3',
    title: 'Bức Thư Chúc Ngủ Ngon Của Chú Sóc Nhỏ',
    body: 'Chú sóc hạt dẻ kẹp một chiếc lá phong nhỏ vào trang sách đang đọc dở rồi viết nắn nót: "Cảm ơn cậu vì hôm nay đã cố gắng thật nhiều nhé. Đừng quên đắp chăn ấm, để đầu óc nghỉ ngơi và hẹn gặp cậu trong một giấc mơ đầy kem dâu ngày mai!"',
  },
];

const BedtimeCookieCorner: React.FC = () => {
  const [storyIdx, setStoryIdx] = useState(0);
  const [soundMode, setSoundMode] = useState<'off' | 'rain' | 'fireplace' | 'wind'>('off');
  const [volume, setVolume] = useState(0.5);
  const [timerSec, setTimerSec] = useState(0);
  const ambienceRef = useRef<BedtimeAmbienceHandle | null>(null);

  useEffect(() => {
    ambienceRef.current?.stop();
    ambienceRef.current = null;
    if (soundMode !== 'off') {
      ambienceRef.current = startBedtimeAmbience(soundMode, volume);
    }
    return () => {
      ambienceRef.current?.stop();
      ambienceRef.current = null;
    };
  }, [soundMode]);

  useEffect(() => {
    ambienceRef.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (timerSec <= 0) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setSoundMode('off');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerSec]);

  const story = BEDTIME_STORIES[storyIdx];
  const mins = String(Math.floor(timerSec / 60)).padStart(2, '0');
  const secs = String(timerSec % 60).padStart(2, '0');

  return (
    <div className="rounded-3xl p-5 sm:p-6 bg-[#241914] text-[#fef3e2] border border-amber-500/35 shadow-inner space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-amber-300 font-display font-bold text-base">
          <Moon className="w-5 h-5" />
          <span>Ánh Đèn Vàng Thư Giãn Trước Khi Ngủ</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[3, 5, 10].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setTimerSec(m * 60)}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/30 font-bold cursor-pointer"
            >
              Hẹn {m}p
            </button>
          ))}
          {timerSec > 0 && (
            <button
              type="button"
              onClick={() => setTimerSec(0)}
              className="px-2.5 py-1 rounded-lg bg-rose-500/30 font-mono-num font-bold cursor-pointer"
            >
              ⏳ {mins}:{secs} · Dừng
            </button>
          )}
        </div>
      </div>

      {/* Soundscape Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'off' as const, label: '🔇 Tắt âm' },
          { id: 'rain' as const, label: '🌧️ Tiếng Mưa Rơi' },
          { id: 'fireplace' as const, label: '🔥 Lò Sưởi Ấm' },
          { id: 'wind' as const, label: '🍃 Gió Đêm Dịu' },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSoundMode(s.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              soundMode === s.id
                ? 'bg-amber-400 text-[#241914] border-transparent'
                : 'border-amber-400/25 bg-white/5 text-amber-100 hover:bg-white/10'
            }`}
          >
            {s.label}
          </button>
        ))}

        {soundMode !== 'off' && (
          <div className="flex items-center gap-2 ml-auto text-xs">
            <Volume2 className="w-4 h-4 text-amber-300" />
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-24 accent-amber-400 cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Story Card */}
      <div className="p-5 rounded-2xl bg-[#1a110d] border border-amber-400/20 space-y-2.5">
        <div className="flex flex-wrap gap-2 pb-1">
          {BEDTIME_STORIES.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStoryIdx(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                storyIdx === idx ? 'bg-amber-500/30 text-amber-200' : 'text-amber-100/60 hover:text-amber-100'
              }`}
            >
              Truyện {idx + 1}
            </button>
          ))}
        </div>
        <h3 className="font-display font-bold text-lg text-amber-200">{story.title}</h3>
        <p className="text-sm leading-7 text-amber-50/90">{story.body}</p>
      </div>
    </div>
  );
};

/* ============================================================================
   7. TỦ ĐỒ THỜI TRANG CHO LINH THÚ (Spirit Fashion Closet)
   ============================================================================ */

const SPIRIT_PETS = [
  { id: 'pet-fox', name: 'Cáo Sữa Nhỏ', emoji: '🦊' },
  { id: 'pet-bunny', name: 'Thỏ Kem Dâu', emoji: '🐰' },
  { id: 'pet-cat', name: 'Mèo Mây Tím', emoji: '🐱' },
  { id: 'pet-dragon', name: 'Rồng Bánh Quy', emoji: '🐲' },
];

const ACCESSORIES = {
  hat: [
    { id: '', label: 'Không mũ', emoji: '—' },
    { id: '🍓', label: 'Mũ Dâu Tây', emoji: '🍓' },
    { id: '👑', label: 'Vương Miện Nhỏ', emoji: '👑' },
    { id: '🎩', label: 'Mũ Ảo Thuật', emoji: '🎩' },
  ],
  neck: [
    { id: '', label: 'Không nơ', emoji: '—' },
    { id: '🎀', label: 'Nơ Ren Hồng', emoji: '🎀' },
    { id: '🧣', label: 'Khăn Len Ấm', emoji: '🧣' },
    { id: '🔔', label: 'Chuông Vàng', emoji: '🔔' },
  ],
  back: [
    { id: '', label: 'Không cánh', emoji: '—' },
    { id: '✨', label: 'Áo Choàng Sao', emoji: '✨' },
    { id: '🦇', label: 'Cánh Dơi Nhỏ', emoji: '🦇' },
    { id: '🦋', label: 'Cánh Bướm Tiên', emoji: '🦋' },
  ],
  face: [
    { id: '', label: 'Tự nhiên', emoji: '—' },
    { id: '🕶️', label: 'Kính Tròn Ngầu', emoji: '🕶️' },
    { id: '🌸', label: 'Má Hồng Hoa', emoji: '🌸' },
  ],
};

const PET_LINES = [
  'Oa~ Bộ đồ mới xinh xỉu luôn á chủ nhân! ♡',
  'Mình giống tiểu công chúa của Tiệm Bánh chưa nè? ✨',
  'Chạm nữa đi, mình đang xoay một vòng khoe đồ nè!',
  'Đội phụ kiện này đi hái dâu là chuẩn bài luôn!',
];

const SpiritFashionCloset: React.FC = () => {
  const [state, updateState] = useDreamNightState();
  const [petId, setPetId] = useState(SPIRIT_PETS[0].id);
  const [speech, setSpeech] = useState(PET_LINES[0]);

  const pet = SPIRIT_PETS.find((p) => p.id === petId) || SPIRIT_PETS[0];
  const outfit = state.spiritOutfits[petId] || {};

  const setSlot = (slot: 'hat' | 'neck' | 'back' | 'face', val: string) => {
    updateState((prev) => ({
      ...prev,
      spiritOutfits: {
        ...prev.spiritOutfits,
        [petId]: {
          ...(prev.spiritOutfits[petId] || {}),
          [slot]: val,
        },
      },
    }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
      <div className="md:col-span-5 flex flex-col items-center p-6 rounded-3xl bg-gradient-to-b from-pink-50 via-amber-50/70 to-rose-100/70 dark:from-[#261a38] dark:to-[#1d152d] border border-pink-300/70 dark:border-pink-400/30">
        <div className="text-xs font-bold px-3.5 py-1.5 rounded-2xl bg-white/90 dark:bg-black/40 border border-rose-200 dark:border-white/10 mb-3 text-center">
          “{speech}”
        </div>

        <button
          type="button"
          onClick={(e) => {
            triggerClickSparkleAt(e.clientX, e.clientY, 'gold');
            setSpeech(PET_LINES[Math.floor(Math.random() * PET_LINES.length)]);
          }}
          className="relative w-36 h-36 rounded-full bg-white/85 dark:bg-white/10 border-4 border-rose-300/80 shadow-md flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
        >
          {outfit.back && (
            <span className="absolute -left-2 top-8 text-3xl select-none">{outfit.back}</span>
          )}
          {outfit.hat && (
            <span className="absolute -top-3 text-3xl select-none">{outfit.hat}</span>
          )}
          <span className="text-6xl select-none">{pet.emoji}</span>
          {outfit.face && (
            <span className="absolute right-4 top-10 text-2xl select-none">{outfit.face}</span>
          )}
          {outfit.neck && (
            <span className="absolute -bottom-2 text-3xl select-none">{outfit.neck}</span>
          )}
        </button>

        <div className="mt-3 text-xs font-extrabold">{pet.name} · Chạm vào bé để nghe phản ứng!</div>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {SPIRIT_PETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPetId(p.id)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                petId === p.id
                  ? 'bg-rose-500 text-white border-transparent'
                  : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
              }`}
            >
              {p.emoji} {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="md:col-span-7 space-y-3">
        {(
          [
            { key: 'hat' as const, title: 'Mũ & Vương Miện' },
            { key: 'neck' as const, title: 'Nơ Cổ & Khăn Choàng' },
            { key: 'back' as const, title: 'Áo Choàng & Cánh' },
            { key: 'face' as const, title: 'Phụ Kiện Mặt' },
          ] as const
        ).map((group) => (
          <div key={group.key} className="space-y-1.5">
            <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">{group.title}</div>
            <div className="flex flex-wrap gap-2">
              {ACCESSORIES[group.key].map((acc) => {
                const selected = (outfit[group.key] || '') === acc.id;
                return (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => setSlot(group.key, acc.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      selected
                        ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                        : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25'
                    }`}
                  >
                    {acc.emoji} {acc.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   Exported Section Renderer for All 7 Cozy Pastel Features
   ============================================================================ */

export const COZY_PASTEL_TABS: Array<{ id: CozyFeatureId; emoji: string; label: string }> = [
  { id: 'music-box', emoji: '🎵', label: 'Hộp Nhạc Gấu Bông' },
  { id: 'bakery-orders', emoji: '👩‍🍳', label: 'Xưởng Đơn Bánh' },
  { id: 'sticker-album', emoji: '🎀', label: 'Sổ Sticker Tự Do' },
  { id: 'sweet-postcard', emoji: '🕊️', label: 'Bưu Điện Bồ Câu' },
  { id: 'cotton-cloud', emoji: '☁️', label: 'Bình Nuôi Mây' },
  { id: 'bedtime-corner', emoji: '🌙', label: 'Góc Ngủ Ngon' },
  { id: 'spirit-closet', emoji: '👗', label: 'Tủ Đồ Linh Thú' },
];

export const CozyPastelFeatures: React.FC<{ activeId: CozyFeatureId }> = ({ activeId }) => {
  switch (activeId) {
    case 'music-box':
      return <PlushieMusicBox />;
    case 'bakery-orders':
      return <SweetBakeryOrders />;
    case 'sticker-album':
      return <StickerStampAlbum />;
    case 'sweet-postcard':
      return <SweetPostcardStudio />;
    case 'cotton-cloud':
      return <CottonCandyTerrarium />;
    case 'bedtime-corner':
      return <BedtimeCookieCorner />;
    case 'spirit-closet':
      return <SpiritFashionCloset />;
    default:
      return <PlushieMusicBox />;
  }
};
