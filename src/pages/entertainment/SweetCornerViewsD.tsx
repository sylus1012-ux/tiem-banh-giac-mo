import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Coffee,
  Flame,
  Gift,
  Heart,
  Music,
  Play,
  Ribbon,
  Sparkles,
  Square,
  Star,
  Wand2,
} from 'lucide-react';
import { bakeryAudio } from '../../utils/helpers';
import type { SweetViewProps } from './sweetCornerStore';

/* =========================================================================
   1. Hộp Quà Cupcake & Thiệp Viết Tay
   ========================================================================= */
const CUPCAKE_BOXES = [
  { id: 'pink-ribbon', name: 'Hộp Nơ Hồng Pastel', bg: 'from-rose-100 to-pink-200', emoji: '🎀' },
  { id: 'mint-cloud', name: 'Hộp Bạc Hà Mây Trắng', bg: 'from-emerald-100 to-teal-100', emoji: '🌿' },
  { id: 'lavender-star', name: 'Hộp Oải Hương Ánh Sao', bg: 'from-purple-100 to-indigo-100', emoji: '🪻' },
  { id: 'honey-cream', name: 'Hộp Kem Bơ Mật Ong', bg: 'from-amber-100 to-yellow-100', emoji: '🍯' },
];
const CUPCAKE_TOPPINGS = [
  { id: 'berry', name: 'Dâu Pha Lê', emoji: '🍓' },
  { id: 'choco', name: 'Socola Tim', emoji: '🍫' },
  { id: 'sakura', name: 'Hoa Anh Đào', emoji: '🌸' },
  { id: 'pearl', name: 'Ngọc Trai Sữa', emoji: '🫧' },
  { id: 'cherry', name: 'Cherry Mọng', emoji: '🍒' },
  { id: 'star', name: 'Cốm Sao Vàng', emoji: '⭐' },
];

export const CupcakeGiftCardView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [boxId, setBoxId] = useState(CUPCAKE_BOXES[0].id);
  const [slots, setSlots] = useState<string[]>(['🍓', '🌸', '🍫', '⭐']);
  const [glitter, setGlitter] = useState(true);
  const [cardMsg, setCardMsg] = useState('Chúc một ngày thật dịu dàng và ngọt như chiếc bánh mới ra lò ♡');
  const [savedAlbum, setSavedAlbum] = useState<Array<{ id: string; box: string; slots: string[]; msg: string }>>([]);

  const activeBox = CUPCAKE_BOXES.find((b) => b.id === boxId) || CUPCAKE_BOXES[0];

  const cycleSlot = (idx: number) => {
    setSlots((prev) => {
      const next = [...prev];
      const curIdx = CUPCAKE_TOPPINGS.findIndex((t) => t.emoji === next[idx]);
      next[idx] = CUPCAKE_TOPPINGS[(curIdx + 1) % CUPCAKE_TOPPINGS.length].emoji;
      return next;
    });
    bakeryAudio.playChime(1046.5);
  };

  const handlePackGift = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = cardMsg.trim() || 'Gửi ngàn cái ôm ngọt ngào ♡';
    setSavedAlbum((prev) => [
      { id: `cg-${Date.now()}`, box: activeBox.name, slots: [...slots], msg: clean },
      ...prev.slice(0, 11),
    ]);
    bakeryAudio.playSparkleMagicChime();
    onReward(190, 18, `🧁 Đã gói xong ${activeBox.name} kèm thiệp viết tay lấp lánh!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form onSubmit={handlePackGift} className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display font-bold text-xl">Gói Hộp Cupcake &amp; Thiệp Tay</h2>
        <div className="grid grid-cols-2 gap-2">
          {CUPCAKE_BOXES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBoxId(b.id)}
              className={`p-2.5 rounded-2xl border text-left text-xs font-bold cursor-pointer ${
                b.id === boxId ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'
              }`}
            >
              {b.emoji} {b.name}
            </button>
          ))}
        </div>

        <div className={`rounded-3xl p-4 bg-gradient-to-br ${activeBox.bg} border border-white/80 space-y-2 tbgm-permanent-black text-black`}>
          <div className="text-xs font-extrabold flex items-center justify-between">
            <span>Chạm từng chiếc cupcake để đổi vị ({glitter ? '✨ Có kim tuyến' : 'Chưa rắc kim tuyến'})</span>
            <button
              type="button"
              onClick={() => setGlitter((g) => !g)}
              className="px-2.5 py-0.5 rounded-full bg-white/85 border border-rose-300 text-[11px] cursor-pointer"
            >
              {glitter ? '✨ Tắt kim tuyến' : '✨ Rắc kim tuyến'}
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {slots.map((em, i) => (
              <button
                key={i}
                type="button"
                onClick={() => cycleSlot(i)}
                className="h-16 rounded-2xl bg-white/85 border border-rose-200 flex flex-col items-center justify-center cursor-pointer hover:scale-105 transition-transform"
              >
                <span className="text-2xl">{em}</span>
                <span className="text-[10px] font-bold">🧁 #{i + 1}</span>
              </button>
            ))}
          </div>
        </div>

        <textarea
          value={cardMsg}
          onChange={(e) => setCardMsg(e.target.value)}
          rows={2}
          maxLength={160}
          placeholder="Viết lời nhắn tay lên thiệp..."
          className="w-full rounded-2xl border border-[var(--tbgm-border)] bg-white/85 px-3.5 py-2.5 text-sm"
        />

        <button type="submit" className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer">
          <Gift className="w-4 h-4" /> Gói Hộp &amp; Lưu Thiệp
        </button>
      </form>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display font-bold text-lg">Album Hộp Quà Đã Gói ({savedAlbum.length})</h3>
        {savedAlbum.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">
            Hãy phối 4 vị cupcake, viết lời nhắn tay và bấm Gói Hộp nhé 🧁
          </p>
        ) : (
          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {savedAlbum.map((item) => (
              <div key={item.id} className="p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{item.box}</span>
                  <span>{item.slots.join(' ')}</span>
                </div>
                <p className="text-xs italic text-[var(--tbgm-muted)]">“{item.msg}”</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   2. Trạm Hộp Nhạc Chúc Ngủ Ngon 00:00
   ========================================================================= */
const LULLABY_NOTES = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33];

export const GoodnightMusicStationView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [playing, setPlaying] = useState(false);
  const [rainOn, setRainOn] = useState(true);
  const [breathPhase, setBreathPhase] = useState<'Hít vào êm' | 'Giữ nhẹ' | 'Thở ra chậm'>('Hít vào êm');
  const [claimedNightGift, setClaimedNightGift] = useState(false);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    const tick = () => {
      const freq = LULLABY_NOTES[stepRef.current % LULLABY_NOTES.length];
      bakeryAudio.playChime(freq);
      if (rainOn && stepRef.current % 3 === 0) {
        bakeryAudio.playChime(freq * 1.5);
      }
      stepRef.current += 1;
      const phases: Array<'Hít vào êm' | 'Giữ nhẹ' | 'Thở ra chậm'> = ['Hít vào êm', 'Giữ nhẹ', 'Thở ra chậm'];
      setBreathPhase(phases[stepRef.current % phases.length]);
    };
    tick();
    timerRef.current = window.setInterval(tick, 950);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [playing, rainOn]);

  return (
    <div className="bakery-card rounded-3xl p-6 space-y-5 text-center max-w-2xl mx-auto">
      <div className="text-5xl">🌙🎶</div>
      <div className="space-y-1">
        <h2 className="font-display font-bold text-xl">Trạm Hộp Nhạc Chúc Ngủ Ngon 00:00</h2>
        <p className="text-xs text-[var(--tbgm-muted)]">
          Giai điệu chuông gió &amp; piano tổng hợp nhẹ êm, giúp thư giãn tâm trí trước giờ đi ngủ.
        </p>
      </div>

      <div className="rounded-3xl p-5 bg-gradient-to-br from-indigo-950/90 via-purple-950/85 to-slate-950/90 tbgm-permanent-white text-white space-y-3 border border-indigo-300/40">
        <div className="text-xs font-bold text-amber-200">Nhịp Thở Thư Giãn: {breathPhase}</div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="h-10 px-5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            {playing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Tạm Dừng Nhạc Ru' : 'Phát Nhạc Chúc Ngủ Ngon'}</span>
          </button>
          <button
            type="button"
            onClick={() => setRainOn((r) => !r)}
            className={`h-10 px-4 rounded-full border text-xs font-bold cursor-pointer ${
              rainOn ? 'bg-sky-700/80 border-sky-300' : 'bg-slate-800/70 border-slate-400/50'
            }`}
          >
            {rainOn ? '🌧️ Chuông Mưa: BẬT' : '🌧️ Chuông Mưa: TẮT'}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setClaimedNightGift(true);
          bakeryAudio.playSparkleMagicChime();
          onReward(185, 16, '🌙 Đã nhận Lì Xì Giấc Mơ Ngọt — chúc ngủ thật ngon nhé!');
        }}
        className="px-6 py-2.5 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>{claimedNightGift ? 'Nhận Thêm Lời Chúc Ngủ Ngon' : 'Mở Lì Xì Giấc Mơ Ngọt'}</span>
      </button>
    </div>
  );
};

/* =========================================================================
   3. Bức Tường Lời Hứa & Hũ Sao May Mắn
   ========================================================================= */
const WALL_COLORS = ['bg-rose-100 border-rose-300', 'bg-amber-100 border-amber-300', 'bg-sky-100 border-sky-300', 'bg-purple-100 border-purple-300'];

export const PromiseWallStarJarView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [text, setText] = useState('');
  const [notes, setNotes] = useState<Array<{ id: string; text: string; color: string; stars: number }>>([
    { id: 'pw-1', text: 'Luôn dịu dàng với bản thân dù ngày hôm nay có bận rộn tới đâu ♡', color: WALL_COLORS[0], stars: 1 },
  ]);
  const [burstActive, setBurstActive] = useState(false);
  const totalStars = notes.length;

  const handlePin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    const nextCount = notes.length + 1;
    setNotes((prev) => [
      { id: `pw-${Date.now()}`, text: clean, color: WALL_COLORS[prev.length % WALL_COLORS.length], stars: nextCount },
      ...prev.slice(0, 23),
    ]);
    setText('');
    if (nextCount % 3 === 0) setBurstActive(true);
    bakeryAudio.playSparkleMagicChime();
    onReward(175, 15, `🌠 Đã ghim lời hứa #${nextCount} và thả thêm 1 ngôi sao may mắn!`);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handlePin} className="bakery-card rounded-3xl p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={140}
          placeholder="Viết một lời hứa ngọt ngào hoặc mục tiêu dễ thương để ghim lên tường..."
          className="flex-1 h-11 px-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 text-sm"
        />
        <button type="submit" className="h-11 px-5 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
          <Star className="w-4 h-4" /> Ghim Lời Hứa &amp; Thả Sao ({totalStars}⭐)
        </button>
      </form>

      {burstActive && (
        <div className="rounded-2xl p-3 bg-gradient-to-r from-pink-100 via-amber-100 to-purple-100 border border-rose-300 text-center text-xs font-extrabold tbgm-permanent-black text-black">
          🌸✨ Đủ mốc Sao May Mắn! Mưa Hoa Anh Đào &amp; Pháo Hoa Kẹo Ngọt đã bừng nở trên Bức Tường Lời Hứa!
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {notes.map((n) => (
          <div key={n.id} className={`rounded-2xl border p-4 space-y-1.5 tbgm-permanent-black text-black shadow-xs ${n.color}`}>
            <div className="text-[11px] font-extrabold opacity-75">🌠 Sao may mắn #{n.stars}</div>
            <p className="text-sm font-semibold leading-relaxed">“{n.text}”</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* =========================================================================
   4. Quầy Pha Cà Phê Latte Art 3D
   ========================================================================= */
const LATTE_BASES = [
  { id: 'espresso', name: 'Espresso Caramel', color: '#8b5a2b', emoji: '☕' },
  { id: 'matcha', name: 'Matcha Uji Xanh', color: '#588157', emoji: '🍵' },
  { id: 'taro', name: 'Khoai Môn Tím', color: '#9d4edd', emoji: '🍠' },
  { id: 'strawberry', name: 'Sữa Dâu Hồng', color: '#ec4899', emoji: '🍓' },
];
const LATTE_ARTS = [
  { id: 'kitty', name: 'Mèo Kem Bọt', emoji: '🐱' },
  { id: 'bunny', name: 'Thỏ Ngọc Xinh', emoji: '🐰' },
  { id: 'heart', name: 'Trái Tim Đôi', emoji: '💗' },
  { id: 'sakura', name: 'Hoa Anh Đào', emoji: '🌸' },
];

export const LatteArtStudioView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [baseId, setBaseId] = useState(LATTE_BASES[0].id);
  const [artId, setArtId] = useState(LATTE_ARTS[0].id);
  const [foamLevel, setFoamLevel] = useState(75);
  const [dusting, setDusting] = useState<'Bột Quế' | 'Bột Matcha' | 'Bột Cacao'>('Bột Cacao');
  const [servedCount, setServedCount] = useState(0);

  const activeBase = LATTE_BASES.find((b) => b.id === baseId) || LATTE_BASES[0];
  const activeArt = LATTE_ARTS.find((a) => a.id === artId) || LATTE_ARTS[0];

  const handleServe = () => {
    setServedCount((c) => c + 1);
    bakeryAudio.playSparkleMagicChime();
    onReward(185, 16, `☕ Đã phục vụ tách ${activeBase.name} hình ${activeArt.name} (${dusting})!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-5 space-y-4">
        <h2 className="font-display font-bold text-xl flex items-center gap-2">
          <Coffee className="w-5 h-5 text-[var(--tbgm-primary)]" /> Pha Chế Latte Art 3D
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LATTE_BASES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBaseId(b.id)}
              className={`p-2.5 rounded-2xl border text-xs font-bold cursor-pointer ${
                b.id === baseId ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'
              }`}
            >
              {b.emoji} {b.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LATTE_ARTS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setArtId(a.id);
                bakeryAudio.playChime(987.77);
              }}
              className={`p-2.5 rounded-2xl border text-xs font-bold cursor-pointer ${
                a.id === artId ? 'border-[var(--tbgm-primary)] bg-amber-50 dark:bg-amber-950/40' : 'border-[var(--tbgm-border)]'
              }`}
            >
              {a.emoji} {a.name}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold">Độ bồng bọt sữa nóng: {foamLevel}%</div>
          <input
            type="range"
            min={30}
            max={100}
            value={foamLevel}
            onChange={(e) => setFoamLevel(Number(e.target.value))}
            className="w-full accent-rose-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['Bột Cacao', 'Bột Matcha', 'Bột Quế'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDusting(d)}
              className={`px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
                dusting === d ? 'bakery-btn-primary' : 'border-[var(--tbgm-border)]'
              }`}
            >
              ✨ Rắc {d}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center justify-center gap-4 text-center">
        <div
          className="w-36 h-36 rounded-full border-8 border-white shadow-lg flex flex-col items-center justify-center transition-transform"
          style={{ backgroundColor: activeBase.color }}
        >
          <div className="w-24 h-24 rounded-full bg-white/90 flex items-center justify-center text-4xl shadow-inner">
            {activeArt.emoji}
          </div>
        </div>
        <div className="text-xs font-bold">
          {activeBase.name} · {activeArt.name} · Bọt {foamLevel}% · {dusting}
        </div>
        <button type="button" onClick={handleServe} className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
          ☕ Phục Vụ Khách Quý ({servedCount} tách)
        </button>
      </div>
    </div>
  );
};

/* =========================================================================
   5. Lò Nướng Croissant & Bánh Mì Bơ Thơm
   ========================================================================= */
export const CroissantOvenView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [step, setStep] = useState<'knead' | 'laminate' | 'glaze' | 'bake'>('knead');
  const [gauge, setGauge] = useState(12);
  const [baking, setBaking] = useState(false);
  const [bakedCount, setBakedCount] = useState(0);
  const dirRef = useRef(1);

  useEffect(() => {
    if (!baking) return;
    const id = window.setInterval(() => {
      setGauge((prev) => {
        const next = prev + dirRef.current * 4;
        if (next >= 100) {
          dirRef.current = -1;
          return 100;
        }
        if (next <= 0) {
          dirRef.current = 1;
          return 0;
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(id);
  }, [baking]);

  const stopAndBake = () => {
    setBaking(false);
    const perfect = gauge >= 42 && gauge <= 64;
    setBakedCount((c) => c + 1);
    setStep('knead');
    bakeryAudio.playSparkleMagicChime();
    onReward(
      perfect ? 235 : 165,
      perfect ? 22 : 14,
      perfect
        ? '🥐 Ting! Mẻ Croissant vàng óng 27 lớp giòn rụm ĐẠT CHUẨN HẠNG S!'
        : '🥐 Đã ra lò mẻ Croissant thơm bơ ấm nóng!'
    );
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-2xl mx-auto space-y-5 text-center">
      <div className="text-5xl">🥐🔥</div>
      <h2 className="font-display font-bold text-xl">Lò Nướng Croissant Ngàn Lớp (Đã nướng: {bakedCount})</h2>
      <div className="grid grid-cols-4 gap-2 text-xs font-bold">
        {(['knead', 'laminate', 'glaze', 'bake'] as const).map((s, idx) => (
          <div key={s} className={`py-2 px-2 rounded-xl border ${step === s ? 'border-[var(--tbgm-primary)] bg-amber-50 dark:bg-amber-950/40' : 'border-[var(--tbgm-border)] opacity-70'}`}>
            {idx + 1}. {s === 'knead' ? 'Nhào Bột' : s === 'laminate' ? 'Cán Bơ' : s === 'glaze' ? 'Quết Mật' : 'Nướng Lò'}
          </div>
        ))}
      </div>

      {step !== 'bake' ? (
        <button
          type="button"
          onClick={() => {
            bakeryAudio.playChime(880);
            if (step === 'knead') setStep('laminate');
            else if (step === 'laminate') setStep('glaze');
            else {
              setStep('bake');
              setBaking(true);
            }
          }}
          className="px-7 py-3 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
        >
          {step === 'knead' ? '🥣 Nhào Bột Mịn' : step === 'laminate' ? '🧈 Cán 27 Lớp Bơ Pháp' : '🍯 Quết Mật Ong & Đưa Vào Lò'}
        </button>
      ) : (
        <div className="space-y-4">
          <div className="relative h-8 rounded-full bg-rose-100 border border-rose-300 overflow-hidden">
            <div className="absolute inset-y-0 left-[42%] w-[22%] bg-amber-300/80 border-x-2 border-amber-500" />
            <div className="absolute inset-y-0 w-2 bg-rose-600 rounded-full" style={{ left: `calc(${gauge}% - 4px)` }} />
          </div>
          <p className="text-xs font-bold text-[var(--tbgm-muted)]">Bấm đúng lúc vạch đỏ đi qua vùng vàng giữa để ra lò hạng S!</p>
          <button type="button" onClick={stopAndBake} className="px-7 py-3 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
            <Flame className="w-4 h-4" /> Ting! Lấy Bánh Ra Lò
          </button>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   6. Quầy Kem Cuộn & Bingsu Tuyết Bào
   ========================================================================= */
const COLD_FRUITS = [
  { id: 'mango', name: 'Xoài Chín Vàng', emoji: '🥭', bg: 'bg-amber-100' },
  { id: 'berry', name: 'Dâu Tây Mọng', emoji: '🍓', bg: 'bg-rose-100' },
  { id: 'matcha', name: 'Matcha Trân Châu', emoji: '🍵', bg: 'bg-emerald-100' },
  { id: 'kiwi', name: 'Kiwi Bạc Hà', emoji: '🥝', bg: 'bg-lime-100' },
];

export const RolledIceBingsuView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [mode, setMode] = useState<'rolled' | 'bingsu'>('rolled');
  const [fruitId, setFruitId] = useState(COLD_FRUITS[0].id);
  const [rolls, setRolls] = useState(0);
  const [toppings, setToppings] = useState<string[]>(['🧋', '🍓']);

  const fruit = COLD_FRUITS.find((f) => f.id === fruitId) || COLD_FRUITS[0];

  const handleServe = () => {
    setRolls(0);
    bakeryAudio.playSparkleMagicChime();
    onReward(
      195,
      18,
      mode === 'rolled'
        ? `🍨 Đã cuộn xong ly Kem Cuộn Thái ${fruit.name} mát lạnh!`
        : `🍧 Đã hoàn thành tháp Bingsu Tuyết Bào ${fruit.name}!`
    );
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display font-bold text-xl">Quầy Kem Cuộn &amp; Bingsu Tuyết Bào</h2>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode('rolled')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${mode === 'rolled' ? 'bakery-btn-primary' : 'border-[var(--tbgm-border)]'}`}
          >
            🍨 Kem Cuộn -18°C
          </button>
          <button
            type="button"
            onClick={() => setMode('bingsu')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${mode === 'bingsu' ? 'bakery-btn-primary' : 'border-[var(--tbgm-border)]'}`}
          >
            🍧 Tháp Bingsu
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {COLD_FRUITS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFruitId(f.id)}
            className={`p-2.5 rounded-2xl border text-xs font-bold cursor-pointer ${f.id === fruitId ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'}`}
          >
            {f.emoji} {f.name}
          </button>
        ))}
      </div>

      <div className={`rounded-3xl p-5 border border-sky-200 ${fruit.bg} tbgm-permanent-black text-black text-center space-y-3`}>
        <div className="text-4xl">{mode === 'rolled' ? `${fruit.emoji} 🍨 ${'🌀'.repeat(Math.max(1, rolls))}` : `🍧 ${fruit.emoji} ${toppings.join(' ')}`}</div>
        <div className="flex flex-wrap justify-center gap-2">
          {mode === 'rolled' ? (
            <button
              type="button"
              onClick={() => {
                setRolls((r) => Math.min(4, r + 1));
                bakeryAudio.playChime(1174.66);
              }}
              className="px-4 py-2 rounded-full bg-white/90 border border-sky-300 text-xs font-bold cursor-pointer"
            >
              ❄️ Dằm &amp; Cuộn Ống Kem ({rolls}/4)
            </button>
          ) : (
            ['🧋', '🍓', '🥭', '🍡', '🍫'].map((tp) => (
              <button
                key={tp}
                type="button"
                onClick={() => setToppings((prev) => (prev.includes(tp) ? prev.filter((x) => x !== tp) : [...prev, tp]))}
                className={`px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${toppings.includes(tp) ? 'bg-rose-500 text-white border-rose-500' : 'bg-white/85 border-sky-300'}`}
              >
                {tp}
              </button>
            ))
          )}
        </div>
      </div>

      <button type="button" onClick={handleServe} className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        ✨ Hoàn Thành &amp; Nhận Thưởng
      </button>
    </div>
  );
};

/* =========================================================================
   7. Tủ Kính Gói Hộp Quà Macaron & Ruy-Băng
   ========================================================================= */
const MACARON_COLORS = [
  { name: 'Hoa Hồng', hex: '#fbcfe8' },
  { name: 'Pistachio', hex: '#bbf7d0' },
  { name: 'Việt Quất', hex: '#ddd6fe' },
  { name: 'Vani Chanh', hex: '#fef08a' },
  { name: 'Biển Bạc Hà', hex: '#bae6fd' },
  { name: 'Đào Ngọt', hex: '#fed7aa' },
];

export const MacaronRibbonBoxView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [boxSlots, setBoxSlots] = useState([0, 1, 2, 3, 4, 5]);
  const [ribbonColor, setRibbonColor] = useState('#ec4899');
  const [gifted, setGifted] = useState(0);

  const cycleMacaron = (idx: number) => {
    setBoxSlots((prev) => prev.map((val, i) => (i === idx ? (val + 1) % MACARON_COLORS.length : val)));
    bakeryAudio.playChime(1046.5);
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Ribbon className="w-5 h-5 text-[var(--tbgm-primary)]" /> Hộp Macaron 6 Viên &amp; Ruy-Băng Lụa
      </h2>
      <p className="text-xs text-[var(--tbgm-muted)]">Chạm từng viên macaron để đổi vị, chọn màu ruy-băng rồi niêm phong gửi tặng.</p>

      <div className="rounded-3xl p-5 bg-rose-50/80 border-2 space-y-3" style={{ borderColor: ribbonColor }}>
        <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
          {boxSlots.map((colorIdx, i) => {
            const mac = MACARON_COLORS[colorIdx];
            return (
              <button
                key={i}
                type="button"
                onClick={() => cycleMacaron(i)}
                className="h-16 rounded-2xl border border-white shadow-sm flex flex-col items-center justify-center cursor-pointer hover:scale-105 transition-transform tbgm-permanent-black text-black"
                style={{ backgroundColor: mac.hex }}
              >
                <span className="text-lg">🥯</span>
                <span className="text-[10px] font-bold">{mac.name}</span>
              </button>
            );
          })}
        </div>
        <div className="flex justify-center gap-2">
          {['#ec4899', '#8b5cf6', '#f59e0b', '#10b981'].map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => setRibbonColor(hex)}
              className="w-7 h-7 rounded-full border-2 border-white shadow-sm cursor-pointer"
              style={{ backgroundColor: hex }}
              aria-label="Chọn màu ruy băng"
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setGifted((g) => g + 1);
          bakeryAudio.playSparkleMagicChime();
          onReward(190, 17, `🎀 Đã thắt nơ hộp 6 viên Macaron pastel tuyệt đẹp (Tổng: ${gifted + 1} hộp)!`);
        }}
        className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
      >
        🎀 Thắt Nơ Ruy-Băng &amp; Gửi Tặng ({gifted})
      </button>
    </div>
  );
};

/* =========================================================================
   8. Bồn Tắm Mây Bông & Spa Linh Thú
   ========================================================================= */
const SPA_PETS = [
  { id: 'bunny', name: 'Thỏ Kem Dâu', emoji: '🐰' },
  { id: 'fox', name: 'Cáo Hoa Đào', emoji: '🦊' },
  { id: 'cat', name: 'Mèo Trà Sữa', emoji: '🐱' },
  { id: 'unicorn', name: 'Kỳ Lân Mây Hồng', emoji: '🦄' },
];

export const SpiritCloudSpaView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [petIdx, setPetIdx] = useState(0);
  const [cleanPct, setCleanPct] = useState(40);
  const [perfumed, setPerfumed] = useState(false);

  const pet = SPA_PETS[petIdx];

  const boostClean = (label: string, delta: number) => {
    const next = Math.min(100, cleanPct + delta);
    setCleanPct(next);
    bakeryAudio.playChime(1174.66);
    if (next >= 100) {
      bakeryAudio.playSparkleMagicChime();
      onReward(205, 19, `🛁 Bé ${pet.name} vừa ${label} thơm phức lung linh!`);
      setCleanPct(40);
      setPerfumed(false);
    }
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Bồn Tắm Mây Bông &amp; Spa Linh Thú</h2>
      <div className="flex justify-center gap-2 flex-wrap">
        {SPA_PETS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPetIdx(i)}
            className={`px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
              i === petIdx ? 'bakery-btn-primary' : 'border-[var(--tbgm-border)]'
            }`}
          >
            {p.emoji} {p.name}
          </button>
        ))}
      </div>

      <div className="rounded-3xl p-6 bg-gradient-to-b from-sky-100 to-rose-100 border border-sky-200 tbgm-permanent-black text-black space-y-2">
        <div className="text-5xl">🫧 {pet.emoji} {perfumed ? '🌸' : '🫧'}</div>
        <div className="text-xs font-extrabold">Độ Thư Giãn &amp; Thơm Tho: {cleanPct}%</div>
        <div className="w-full h-3 rounded-full bg-white/80 overflow-hidden border border-sky-200">
          <div className="h-full bg-gradient-to-r from-sky-400 to-rose-400 transition-all" style={{ width: `${cleanPct}%` }} />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => boostClean('tắm bọt dâu', 30)} className="px-4 py-2 rounded-full bg-sky-100 border border-sky-300 text-xs font-bold tbgm-permanent-black cursor-pointer">
          🫧 Xả Bọt Dâu (+30%)
        </button>
        <button type="button" onClick={() => boostClean('chải lược ngọc trai', 35)} className="px-4 py-2 rounded-full bg-rose-100 border border-rose-300 text-xs font-bold tbgm-permanent-black cursor-pointer">
          🪮 Chải Lông (+35%)
        </button>
        <button
          type="button"
          onClick={() => {
            setPerfumed(true);
            boostClean('xịt nước hoa kẹo bông', 40);
          }}
          className="px-4 py-2 rounded-full bakery-btn-primary text-xs font-bold cursor-pointer"
        >
          ✨ Xịt Nước Hoa Kẹo Bông
        </button>
      </div>
    </div>
  );
};

/* =========================================================================
   9. Buồng Chụp Ảnh Photobooth 4 Tấm Pastel
   ========================================================================= */
const PHOTO_FRAMES = [
  { id: 'pink', name: 'Khung Tai Thỏ Hồng', border: 'border-rose-300 bg-rose-100' },
  { id: 'sky', name: 'Khung Bầu Trời Sao', border: 'border-sky-300 bg-sky-100' },
  { id: 'lav', name: 'Khung Tím Mơ Mộng', border: 'border-purple-300 bg-purple-100' },
];
const POSE_POOL = ['✌️😊', '🫶🌸', '🧁😋', '🐰✨', '😘🩷', '🎀🥳'];

export const PastelPhotoboothView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [frameId, setFrameId] = useState(PHOTO_FRAMES[0].id);
  const [poses, setPoses] = useState(['✌️😊', '🫶🌸', '🧁😋', '😘🩷']);
  const [caption, setCaption] = useState('Kỷ niệm ngọt ngào tại Tiệm Bánh Giấc Mơ ♡');
  const [gallery, setGallery] = useState<Array<{ id: string; poses: string[]; frameClass: string; caption: string }>>([]);

  const frame = PHOTO_FRAMES.find((f) => f.id === frameId) || PHOTO_FRAMES[0];

  const randomizePoses = () => {
    setPoses(
      Array.from({ length: 4 }, () => POSE_POOL[Math.floor(Math.random() * POSE_POOL.length)])
    );
    bakeryAudio.playChime(1318.51);
  };

  const snapStrip = () => {
    setGallery((prev) => [
      { id: `pb-${Date.now()}`, poses: [...poses], frameClass: frame.border, caption },
      ...prev.slice(0, 5),
    ]);
    bakeryAudio.playSparkleMagicChime();
    onReward(185, 17, '📸 Tách! Đã chụp xong dải 4 tấm Photobooth Pastel siêu xinh!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 space-y-4">
        <h2 className="font-display font-bold text-xl flex items-center gap-2">
          <Camera className="w-5 h-5 text-[var(--tbgm-primary)]" /> Buồng Photobooth 4 Tấm Pastel
        </h2>
        <div className="flex flex-wrap gap-2">
          {PHOTO_FRAMES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFrameId(f.id)}
              className={`px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${f.id === frameId ? 'bakery-btn-primary' : 'border-[var(--tbgm-border)]'}`}
            >
              {f.name}
            </button>
          ))}
        </div>
        <div className={`p-4 rounded-3xl border-4 ${frame.border} tbgm-permanent-black text-black space-y-2 max-w-xs mx-auto`}>
          <div className="grid grid-cols-2 gap-2">
            {poses.map((p, idx) => (
              <div key={idx} className="h-20 rounded-2xl bg-white/90 border border-white flex items-center justify-center text-3xl shadow-xs">
                {p}
              </div>
            ))}
          </div>
          <div className="text-[11px] font-extrabold text-center">{caption}</div>
        </div>
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={60}
          className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 text-xs"
        />
        <div className="flex gap-2">
          <button type="button" onClick={randomizePoses} className="flex-1 py-2.5 rounded-full border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer">
            🎲 Đổi 4 Dáng Cute
          </button>
          <button type="button" onClick={snapStrip} className="flex-1 py-2.5 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
            <Heart className="w-3.5 h-3.5" /> Chụp &amp; Lưu Ảnh
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 space-y-3">
        <h3 className="font-display font-bold text-lg">Kệ Ảnh Photobooth ({gallery.length})</h3>
        {gallery.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">
            Hãy bấm Đổi 4 Dáng Cute rồi Chụp &amp; Lưu Ảnh nhé 📸
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto">
            {gallery.map((g) => (
              <div key={g.id} className={`p-3 rounded-2xl border-2 ${g.frameClass} tbgm-permanent-black text-black space-y-1.5`}>
                <div className="grid grid-cols-2 gap-1.5 text-xl text-center">
                  {g.poses.map((p, idx) => (
                    <div key={idx} className="py-1.5 rounded-xl bg-white/85">{p}</div>
                  ))}
                </div>
                <div className="text-[10px] font-bold text-center truncate">{g.caption}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
