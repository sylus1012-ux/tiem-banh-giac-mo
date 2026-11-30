import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Heart,
  Mail,
  Music,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Star,
  Trash2,
} from 'lucide-react';
import {
  CLAW_PLUSHIES,
  FORTUNE_COOKIE_FLAVORS,
  FORTUNE_QUOTES,
  KALIMBA_KEYS,
  LETTER_PAPERS,
  MUSIC_BOX_MELODIES,
  STAR_PAPER_COLORS,
  WAX_SEALS,
  type ClawPlushie,
} from '../../data/sweetCornerData';
import { bakeryAudio } from '../../utils/helpers';
import type { SavedFortune, SweetViewProps, WishStarEntry } from './sweetCornerStore';

/* =========================================================================
   1. Lò Bánh Quy May Mắn (Fortune Cookie Bakery)
   ========================================================================= */
export const FortuneCookieView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [flavorId, setFlavorId] = useState<(typeof FORTUNE_COOKIE_FLAVORS)[number]['id']>('strawberry');
  const [cracking, setCracking] = useState(false);
  const [current, setCurrent] = useState<SavedFortune | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const flavor = FORTUNE_COOKIE_FLAVORS.find((f) => f.id === flavorId) || FORTUNE_COOKIE_FLAVORS[0];

  const handleCrack = () => {
    if (cracking) return;
    setCracking(true);
    setSavedFlag(false);
    bakeryAudio.playChime(784);
    window.setTimeout(() => {
      const pick = FORTUNE_QUOTES[Math.floor(Math.random() * FORTUNE_QUOTES.length)];
      const luckyNumber = Math.floor(Math.random() * 99) + 1;
      const fortune: SavedFortune = {
        id: `ft-${Date.now()}`,
        flavorEmoji: flavor.emoji,
        text: pick.text,
        luckyCake: pick.luckyCake,
        luckyNumber,
        vibe: pick.vibe,
        createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      setCurrent(fortune);
      setCracking(false);
      bakeryAudio.playSparkleMagicChime();
      onReward(140, 12, `🥠 Mở quẻ bánh quy ${flavor.name}: "${pick.vibe}"!`);
    }, 340);
  };

  const handleSaveCurrent = () => {
    if (!current || savedFlag) return;
    updateData((prev) => ({
      ...prev,
      fortunes: [current, ...prev.fortunes].slice(0, 30),
    }));
    setSavedFlag(true);
    bakeryAudio.playChime(1046.5);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl">Chọn vị bánh quy &amp; bẻ mở quẻ ngọt</h2>
          <p className="text-sm text-[var(--tbgm-muted)]">
            Mỗi chiếc bánh quy mới nướng đều giấu bên trong một lời nhắn chữa lành và món bánh hợp vía hôm nay.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FORTUNE_COOKIE_FLAVORS.map((fl) => {
            const active = fl.id === flavorId;
            return (
              <button
                key={fl.id}
                type="button"
                onClick={() => setFlavorId(fl.id)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/50 text-[var(--tbgm-primary)] shadow-xs'
                    : 'border-[var(--tbgm-border)] hover:border-rose-300'
                }`}
              >
                {fl.emoji} {fl.name}
              </button>
            );
          })}
        </div>

        {/* Interactive Cookie Stage */}
        <div className="rounded-3xl bg-gradient-to-br from-rose-50/85 via-amber-50/70 to-purple-50/85 dark:from-rose-950/30 dark:via-amber-950/20 dark:to-purple-950/30 border border-[var(--tbgm-border)] p-6 flex flex-col items-center justify-center min-h-[260px] text-center gap-4">
          <button
            type="button"
            onClick={handleCrack}
            disabled={cracking}
            className="group relative flex flex-col items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 rounded-3xl p-2"
            aria-label="Bẻ bánh quy may mắn"
          >
            <svg
              viewBox="0 0 180 120"
              className={`w-44 h-28 transition-transform duration-300 ${
                cracking ? 'scale-110 -rotate-3' : 'group-hover:scale-105'
              }`}
              aria-hidden="true"
            >
              {/* Left cookie half */}
              <path
                d="M 88 26 C 46 20 18 46 22 74 C 26 98 54 106 84 92 C 74 74 74 48 88 26 Z"
                fill={flavor.color}
                stroke={flavor.accent}
                strokeWidth="3.5"
                transform={cracking || current ? 'translate(-12, 4) rotate(-14 60 65)' : ''}
                className="transition-transform duration-300"
              />
              {/* Right cookie half */}
              <path
                d="M 92 26 C 134 20 162 46 158 74 C 154 98 126 106 96 92 C 106 74 106 48 92 26 Z"
                fill={flavor.color}
                stroke={flavor.accent}
                strokeWidth="3.5"
                transform={cracking || current ? 'translate(12, 4) rotate(14 120 65)' : ''}
                className="transition-transform duration-300"
              />
              {/* Paper slip peeking out */}
              <rect
                x="58"
                y="52"
                width="64"
                height="20"
                rx="4"
                fill="#ffffff"
                stroke="#e2e8f0"
                strokeWidth="1.5"
                className={`transition-opacity duration-300 ${current ? 'opacity-100' : 'opacity-70'}`}
              />
              <line x1="68" y1="62" x2="112" y2="62" stroke={flavor.accent} strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="mt-2 px-5 py-2.5 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{cracking ? 'Đang bẻ bánh...' : current ? 'Bẻ chiếc bánh khác' : 'Chạm để bẻ bánh quy'}</span>
            </span>
          </button>

          {current && (
            <div className="w-full max-w-md rounded-2xl bg-white/95 dark:bg-black/45 border border-rose-200 dark:border-rose-800 p-4 space-y-2.5 text-left shadow-xs">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--tbgm-muted)]">
                <span className="font-bold text-[var(--tbgm-primary)]">
                  {current.flavorEmoji} {current.vibe}
                </span>
                <span className="font-mono-num">Số may mắn: #{current.luckyNumber}</span>
              </div>
              <p className="text-sm font-medium leading-relaxed text-[var(--tbgm-text)]">
                “{current.text}”
              </p>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--tbgm-border)] text-xs">
                <span className="text-[var(--tbgm-muted)]">
                  Bánh hợp vía: <strong className="text-[var(--tbgm-text)]">{current.luckyCake}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleSaveCurrent}
                  disabled={savedFlag}
                  className="px-3 py-1.5 rounded-full border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-55"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                  <span>{savedFlag ? 'Đã lưu sổ' : 'Lưu vào sổ'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Saved Fortune Notebook */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-lg">Sổ Quẻ Ngọt ({data.fortunes.length})</h3>
          {data.fortunes.length > 0 && (
            <button
              type="button"
              onClick={() => updateData((prev) => ({ ...prev, fortunes: [] }))}
              className="text-xs font-semibold text-[var(--tbgm-muted)] hover:text-rose-600 cursor-pointer"
            >
              Xóa tất cả
            </button>
          )}
        </div>
        {data.fortunes.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">
            Chưa có quẻ nào được lưu. Hãy bẻ một chiếc bánh quy và bấm Lưu vào sổ nhé!
          </p>
        ) : (
          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {data.fortunes.map((ft) => (
              <div
                key={ft.id}
                className="rounded-2xl border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--tbgm-muted)]">
                  <span className="font-bold text-[var(--tbgm-primary)]">
                    {ft.flavorEmoji} {ft.vibe} · #{ft.luckyNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        fortunes: prev.fortunes.filter((x) => x.id !== ft.id),
                      }))
                    }
                    aria-label="Xóa quẻ này"
                    className="text-[var(--tbgm-muted)] hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed">“{ft.text}”</p>
                <div className="text-[11px] text-[var(--tbgm-muted)]">
                  Bánh hợp vía: {ft.luckyCake} · {ft.createdAt}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   2. Lọ Thủy Tinh Sao Giấy Điều Ước (Origami Star Wish Jar)
   ========================================================================= */
export const WishStarJarView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [wishText, setWishText] = useState('');
  const [colorId, setColorId] = useState<(typeof STAR_PAPER_COLORS)[number]['id']>('pink');
  const [selectedStar, setSelectedStar] = useState<WishStarEntry | null>(null);
  const paper = STAR_PAPER_COLORS.find((c) => c.id === colorId) || STAR_PAPER_COLORS[0];

  const handleFoldStar = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishText.trim();
    if (!trimmed) return;
    const count = data.wishStars.length;
    const row = Math.floor(count / 6);
    const col = count % 6;
    const newStar: WishStarEntry = {
      id: `star-${Date.now()}`,
      text: trimmed,
      colorHex: paper.hex,
      softHex: paper.soft,
      xPct: 16 + col * 13 + (Math.random() * 5 - 2.5),
      yPct: Math.max(18, 84 - row * 12 + (Math.random() * 4 - 2)),
      rotDeg: Math.round(Math.random() * 50 - 25),
      createdAt: new Date().toLocaleDateString('vi-VN'),
    };
    updateData((prev) => ({
      ...prev,
      wishStars: [newStar, ...prev.wishStars].slice(0, 60),
    }));
    setSelectedStar(newStar);
    setWishText('');
    bakeryAudio.playSparkleMagicChime();
    onReward(150, 14, `⭐ Đã gấp 1 ngôi sao ${paper.name} thả vào lọ điều ước!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Visual Glass Jar */}
      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 flex flex-col items-center justify-between gap-4">
        <div className="w-full flex items-center justify-between text-xs text-[var(--tbgm-muted)]">
          <span className="font-bold text-[var(--tbgm-text)] text-sm">Lọ Thủy Tinh Điều Ước</span>
          <span className="font-mono-num">
            {data.wishStars.length} ngôi sao · Mốc kế tiếp: {data.wishStars.length < 10 ? 10 : data.wishStars.length < 25 ? 25 : 50}
          </span>
        </div>

        <div className="relative w-64 h-80 flex flex-col items-center justify-end">
          {/* Cork lid */}
          <div className="w-32 h-7 rounded-t-xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-700/40 shadow-xs z-10" />
          {/* Neck */}
          <div className="w-36 h-4 bg-white/80 dark:bg-white/15 border-x-2 border-purple-200/80 z-10" />
          {/* Jar body */}
          <div className="relative w-60 h-64 rounded-b-[42px] rounded-t-2xl border-2 border-purple-200/90 dark:border-purple-700/80 bg-gradient-to-b from-white/75 via-purple-50/45 to-pink-50/65 dark:from-purple-950/35 dark:to-pink-950/30 shadow-inner overflow-hidden">
            {/* Glass sheen */}
            <div className="pointer-events-none absolute top-3 left-3 w-3 h-40 rounded-full bg-white/55 blur-[1px]" />
            {data.wishStars.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-xs text-[var(--tbgm-muted)]">
                Chiếc lọ đang chờ ngôi sao giấy đầu tiên của bạn nè ✨
              </div>
            ) : (
              data.wishStars.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setSelectedStar(st);
                    bakeryAudio.playChime(987.77);
                  }}
                  style={{
                    left: `${st.xPct}%`,
                    top: `${st.yPct}%`,
                    transform: `translate(-50%, -50%) rotate(${st.rotDeg}deg)`,
                  }}
                  title={st.text}
                  className="absolute w-9 h-9 flex items-center justify-center cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                >
                  <Star
                    className="w-7 h-7 drop-shadow-xs"
                    style={{ color: st.colorHex, fill: st.colorHex }}
                  />
                </button>
              ))
            )}
          </div>
        </div>

        <p className="text-xs text-[var(--tbgm-muted)] text-center">
          Chạm vào bất kỳ ngôi sao nào trong lọ để đọc lại điều ước bạn đã gửi gắm.
        </p>
      </div>

      {/* Fold New Star Form + Reader */}
      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 space-y-5">
        <form onSubmit={handleFoldStar} className="space-y-4">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg">Gấp ngôi sao giấy mới</h3>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Chọn màu giấy pastel và viết điều ước thật dịu dàng rồi thả vào lọ nhé.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {STAR_PAPER_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColorId(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  c.id === colorId
                    ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40'
                    : 'border-[var(--tbgm-border)]'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: c.hex }} />
                <span>{c.name}</span>
              </button>
            ))}
          </div>

          <textarea
            value={wishText}
            onChange={(e) => setWishText(e.target.value)}
            maxLength={180}
            rows={3}
            placeholder="Ví dụ: Mong tháng này thật nhiều niềm vui, ngủ thật ngon và mọi dự định đều suôn sẻ..."
            className="w-full rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 px-4 py-3 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
          />

          <button
            type="submit"
            disabled={!wishText.trim()}
            className="w-full py-2.5 px-5 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Star className="w-4 h-4" />
            <span>Gấp sao &amp; thả vào lọ</span>
          </button>
        </form>

        {selectedStar && (
          <div
            className="rounded-2xl border border-[var(--tbgm-border)] p-4 space-y-2"
            style={{ backgroundColor: selectedStar.softHex }}
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span>⭐ Điều ước ngày {selectedStar.createdAt}</span>
              <button
                type="button"
                onClick={() => {
                  updateData((prev) => ({
                    ...prev,
                    wishStars: prev.wishStars.filter((x) => x.id !== selectedStar.id),
                  }));
                  setSelectedStar(null);
                }}
                className="text-slate-600 hover:text-rose-600 cursor-pointer"
                aria-label="Xóa ngôi sao này"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              “{selectedStar.text}”
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   3. Máy Gắp Thú Bông Pastel (Claw Machine Mini-Game)
   ========================================================================= */
interface MachineSlot {
  plushie: ClawPlushie;
  xPct: number;
}

function buildMachineSlots(): MachineSlot[] {
  const shuffled = [...CLAW_PLUSHIES].sort(() => Math.random() - 0.5).slice(0, 6);
  return shuffled.map((plushie, idx) => ({
    plushie,
    xPct: 12 + idx * 15,
  }));
}

export const ClawMachineView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [slots, setSlots] = useState<MachineSlot[]>(buildMachineSlots);
  const [clawX, setClawX] = useState(50);
  const [phase, setPhase] = useState<'idle' | 'dropping' | 'lifting'>('idle');
  const [grabbedPlush, setGrabbedPlush] = useState<ClawPlushie | null>(null);
  const [resultText, setResultText] = useState<string>('Di chuyển cần gắp trái/phải rồi bấm Thả Gắp nhé!');

  const moveClaw = (delta: number) => {
    if (phase !== 'idle') return;
    setClawX((prev) => Math.max(10, Math.min(90, prev + delta)));
    bakeryAudio.playChime(620);
  };

  const handleDropClaw = () => {
    if (phase !== 'idle') return;
    setPhase('dropping');
    setGrabbedPlush(null);
    bakeryAudio.playChime(523.25);

    window.setTimeout(() => {
      // Find nearest plushie within 11% horizontal tolerance
      let best: MachineSlot | null = null;
      let bestDist = 999;
      for (const s of slots) {
        const d = Math.abs(s.xPct - clawX);
        if (d < bestDist) {
          bestDist = d;
          best = s;
        }
      }
      const caught = best && bestDist <= 11.5 && Math.random() < 0.85 ? best.plushie : null;
      setGrabbedPlush(caught);
      setPhase('lifting');

      window.setTimeout(() => {
        if (caught) {
          const isNew = !data.clawPlushieIds.includes(caught.id);
          updateData((prev) => ({
            ...prev,
            clawPlushieIds: prev.clawPlushieIds.includes(caught.id)
              ? prev.clawPlushieIds
              : [...prev.clawPlushieIds, caught.id],
          }));
          bakeryAudio.playSparkleMagicChime();
          setResultText(
            `🎉 Gắp trúng ${caught.emoji} ${caught.name} (${caught.rarity})${isNew ? ' — Bé MỚI cho kệ tủ!' : ' — Đã tặng thêm thưởng!'}`
          );
          onReward(
            caught.rarity === 'Sử Thi' ? 320 : caught.rarity === 'Hiếm' ? 220 : 160,
            20,
            `🧸 Gắp thành công ${caught.emoji} ${caught.name}!`
          );
          setSlots(buildMachineSlots());
        } else {
          bakeryAudio.playChime(392);
          setResultText('Ôi tuột mất xíu rồi nhưng vẫn nhận quà khích lệ ngọt ngào! Canh sát tâm bé thú rồi thử gắp lại nhé 🧸');
          onReward(360, 360, '🧸 Quà khích lệ lượt gắp thú bông!');
        }
        setGrabbedPlush(null);
        setPhase('idle');
      }, 650);
    }, 600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Claw Machine Cabinet */}
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-xl">Máy Gắp Thú Bông Pastel</h2>
          <button
            type="button"
            onClick={() => phase === 'idle' && setSlots(buildMachineSlots())}
            className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Đổi lượt thú
          </button>
        </div>

        {/* Glass Arcade Arena */}
        <div className="relative h-64 rounded-3xl border-2 border-pink-300/80 dark:border-pink-800 bg-gradient-to-b from-pink-50 via-purple-50/60 to-sky-50 dark:from-purple-950/50 dark:to-pink-950/40 overflow-hidden">
          {/* Top rail */}
          <div className="absolute top-0 inset-x-0 h-3 bg-pink-200/90 dark:bg-pink-900/70" />
          {/* Moving Claw Assembly */}
          <div
            className="absolute top-3 -translate-x-1/2 flex flex-col items-center transition-all duration-200"
            style={{ left: `${clawX}%` }}
          >
            <div className="w-8 h-3 rounded-b-lg bg-rose-400" />
            <div
              className="w-1 bg-slate-400 transition-all duration-500"
              style={{ height: phase === 'dropping' ? '138px' : '26px' }}
            />
            <div className="relative flex flex-col items-center">
              <div className="text-xl leading-none select-none">🦾</div>
              {grabbedPlush && phase === 'lifting' && (
                <span className="text-3xl -mt-1 drop-shadow-sm">{grabbedPlush.emoji}</span>
              )}
            </div>
          </div>

          {/* Plushies sitting on pastel floor */}
          <div className="absolute bottom-0 inset-x-0 h-20 bg-white/65 dark:bg-black/25 border-t border-pink-200/70" />
          {slots.map((slot) => (
            <div
              key={slot.plushie.id}
              style={{ left: `${slot.xPct}%` }}
              className="absolute bottom-4 -translate-x-1/2 flex flex-col items-center select-none"
            >
              <span
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-3xl shadow-xs border border-white/80"
                style={{ backgroundColor: slot.plushie.color }}
                title={`${slot.plushie.name} (${slot.plushie.rarity})`}
              >
                {slot.plushie.emoji}
              </span>
              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 mt-0.5 max-w-[68px] truncate">
                {slot.plushie.name.split(' ')[0]}
              </span>
            </div>
          ))}
        </div>

        {/* Arcade Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => moveClaw(-10)}
              disabled={phase !== 'idle'}
              className="min-w-[48px] min-h-[44px] px-4 rounded-2xl border border-[var(--tbgm-border)] hover:border-rose-400 font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <ArrowLeft className="w-4 h-4" /> Trái
            </button>
            <button
              type="button"
              onClick={() => moveClaw(10)}
              disabled={phase !== 'idle'}
              className="min-w-[48px] min-h-[44px] px-4 rounded-2xl border border-[var(--tbgm-border)] hover:border-rose-400 font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              Phải <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleDropClaw}
            disabled={phase !== 'idle'}
            className="min-h-[44px] px-6 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer disabled:opacity-55"
          >
            {phase === 'idle' ? 'Thả Gắp Ngay!' : 'Đang gắp...'}
          </button>
        </div>
        <p className="text-xs font-semibold text-[var(--tbgm-muted)]">{resultText}</p>
      </div>

      {/* Plushie Shelf Collection */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <h3 className="font-display font-bold text-lg">Kệ Thú Bông Đã Gắp</h3>
          <span className="font-mono-num text-xs font-bold text-[var(--tbgm-primary)]">
            {data.clawPlushieIds.length}/{CLAW_PLUSHIES.length} bé
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2 max-h-[340px] overflow-y-auto pr-1">
          {CLAW_PLUSHIES.map((pl) => {
            const owned = data.clawPlushieIds.includes(pl.id);
            return (
              <div
                key={pl.id}
                title={owned ? `${pl.name} · ${pl.note}` : 'Chưa gắp được'}
                className={`rounded-2xl p-2 border text-center flex flex-col items-center gap-1 ${
                  owned
                    ? 'border-pink-200 dark:border-pink-800 bg-white/85 dark:bg-black/25'
                    : 'border-dashed border-[var(--tbgm-border)] opacity-45'
                }`}
              >
                <span className="text-2xl">{owned ? pl.emoji : '❔'}</span>
                <span className="text-[10px] font-bold truncate w-full">
                  {owned ? pl.name : 'Chưa mở'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   4. Hộp Nhạc Dây Cót & Đàn Kalimba Ngọt (Music Box & Pastel Kalimba)
   ========================================================================= */
export const MusicBoxKalimbaView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [activeKeyIdx, setActiveKeyIdx] = useState<number | null>(null);
  const [playingMelodyId, setPlayingMelodyId] = useState<string | null>(null);
  const [playedNotesCount, setPlayedNotesCount] = useState(0);
  const timersRef = useRef<number[]>([]);

  const stopMelody = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setPlayingMelodyId(null);
    setActiveKeyIdx(null);
  };

  useEffect(() => () => stopMelody(), []);

  const triggerKey = (idx: number, countForReward = true) => {
    const key = KALIMBA_KEYS[idx];
    if (!key) return;
    bakeryAudio.playChime(key.freq);
    setActiveKeyIdx(idx);
    window.setTimeout(() => {
      setActiveKeyIdx((cur) => (cur === idx ? null : cur));
    }, 220);
    if (countForReward) {
      const nextCount = playedNotesCount + 1;
      setPlayedNotesCount(nextCount);
      if (nextCount % 12 === 0) {
        onReward(130, 12, '🎵 Khúc nhạc Kalimba thật êm tai!');
      }
    }
  };

  const playMelody = (melodyId: string) => {
    stopMelody();
    const melody = MUSIC_BOX_MELODIES.find((m) => m.id === melodyId);
    if (!melody) return;
    setPlayingMelodyId(melody.id);
    melody.notes.forEach((noteIdx, step) => {
      const id = window.setTimeout(() => {
        triggerKey(noteIdx, false);
        if (step === melody.notes.length - 1) {
          window.setTimeout(() => {
            setPlayingMelodyId(null);
            onReward(150, 14, `🎵 Đã thưởng thức trọn bản "${melody.name}"!`);
          }, melody.tempoMs);
        }
      }, step * melody.tempoMs);
      timersRef.current.push(id);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 bakery-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h2 className="font-display font-bold text-xl">Đàn Kalimba Pha Lê 8 Phím</h2>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Chạm từng phím đàn để tự gảy giai điệu trong trẻo (mỗi 12 nốt nhận quà ngọt!).
            </p>
          </div>
          <span className="text-xs font-mono-num text-[var(--tbgm-muted)]">
            Đã gảy: {playedNotesCount} nốt
          </span>
        </div>

        {/* Wooden/Pastel Kalimba Body */}
        <div className="rounded-3xl bg-gradient-to-b from-amber-50 via-rose-50/80 to-purple-50 dark:from-purple-950/40 dark:to-rose-950/35 border border-[var(--tbgm-border)] p-6">
          <div className="flex items-start justify-center gap-2 sm:gap-3 pt-2 pb-4">
            {KALIMBA_KEYS.map((k, idx) => {
              const pressed = activeKeyIdx === idx;
              return (
                <button
                  key={k.note}
                  type="button"
                  onClick={() => triggerKey(idx, true)}
                  className={`flex-1 max-w-[68px] ${k.height} rounded-b-2xl rounded-t-md border-2 border-white/80 shadow-sm flex flex-col items-center justify-end pb-3 gap-1 cursor-pointer transition-transform duration-150 ${
                    pressed ? 'translate-y-2 scale-95 ring-2 ring-[var(--tbgm-primary)]' : 'hover:translate-y-0.5'
                  }`}
                  style={{ backgroundColor: k.color }}
                >
                  <span className="text-xs font-extrabold text-slate-900">{k.label}</span>
                  <span className="text-[10px] font-mono-num text-slate-700">{k.note}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Wind-up Music Box Melodies */}
      <div className="lg:col-span-4 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <Music className="w-5 h-5 text-[var(--tbgm-primary)]" />
            Hộp Nhạc Dây Cót
          </h3>
          {playingMelodyId && (
            <button
              type="button"
              onClick={stopMelody}
              className="px-3 py-1 rounded-full border border-[var(--tbgm-border)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Square className="w-3 h-3" /> Dừng
            </button>
          )}
        </div>
        <div className="space-y-2.5">
          {MUSIC_BOX_MELODIES.map((m) => {
            const playing = playingMelodyId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => (playing ? stopMelody() : playMelody(m.id))}
                className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  playing
                    ? 'border-[var(--tbgm-primary)] bg-rose-50/90 dark:bg-rose-950/40'
                    : 'border-[var(--tbgm-border)] hover:border-rose-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">
                    {m.emoji} {m.name}
                  </div>
                  <div className="text-[11px] text-[var(--tbgm-muted)]">
                    {playing ? 'Đang xoay dây cót...' : `${m.notes.length} nốt nhạc ru êm`}
                  </div>
                </div>
                <span className="w-9 h-9 rounded-full bakery-btn-primary inline-flex items-center justify-center shrink-0">
                  {playing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   5. Bưu Điện Thư Ngọt & Con Dấu Sáp (Sweet Wax-Seal Post Office)
   ========================================================================= */
export const WaxSealPostOfficeView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [toName, setToName] = useState('Người thương của tôi');
  const [message, setMessage] = useState('');
  const [paperId, setPaperId] = useState<(typeof LETTER_PAPERS)[number]['id']>('rose');
  const [sealId, setSealId] = useState<(typeof WAX_SEALS)[number]['id']>('heart');
  const paper = LETTER_PAPERS.find((p) => p.id === paperId) || LETTER_PAPERS[0];
  const seal = WAX_SEALS.find((s) => s.id === sealId) || WAX_SEALS[0];

  const handleSendLetter = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    updateData((prev) => ({
      ...prev,
      letters: [
        {
          id: `let-${Date.now()}`,
          to: toName.trim() || 'Người thương',
          message: trimmed,
          paperId,
          sealId,
          createdAt: new Date().toLocaleDateString('vi-VN'),
        },
        ...prev.letters,
      ].slice(0, 30),
    }));
    setMessage('');
    bakeryAudio.playBakeryBell('mission');
    onReward(160, 15, `💌 Đã đóng ${seal.name} và nhờ bồ câu gửi thư thành công!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form onSubmit={handleSendLetter} className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display font-bold text-xl">Soạn Thư Tay &amp; Đóng Dấu Sáp</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--tbgm-muted)]">Chọn giấy thư</label>
            <div className="flex flex-wrap gap-1.5">
              {LETTER_PAPERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPaperId(p.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    p.id === paperId ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--tbgm-muted)]">Chọn con dấu sáp</label>
            <div className="flex flex-wrap gap-1.5">
              {WAX_SEALS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSealId(s.id)}
                  title={s.name}
                  className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-base cursor-pointer transition-transform ${
                    s.id === sealId ? 'border-[var(--tbgm-primary)] scale-110' : 'border-transparent opacity-80'
                  }`}
                  style={{ backgroundColor: s.color }}
                >
                  {s.emoji}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stationery Preview Card */}
        <div className={`rounded-3xl bg-gradient-to-br ${paper.bg} dark:from-purple-950/40 dark:to-rose-950/35 border ${paper.border} dark:border-purple-800 p-5 space-y-3`}>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0">Gửi đến:</span>
            <input
              type="text"
              value={toName}
              onChange={(e) => setToName(e.target.value)}
              maxLength={40}
              className="flex-1 bg-transparent border-b border-rose-300/80 text-sm font-bold text-slate-900 dark:text-white focus:outline-none py-0.5"
            />
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            maxLength={320}
            placeholder="Viết vài dòng nhắn gửi ngọt ngào, lời chúc cho chính mình tương lai hoặc cho người bạn thương..."
            className="w-full bg-white/65 dark:bg-black/25 rounded-2xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none"
          />
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span
                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-sm shadow-xs"
                style={{ backgroundColor: seal.color }}
              >
                {seal.emoji}
              </span>
              {seal.name}
            </span>
            <button
              type="submit"
              disabled={!message.trim()}
              className="px-5 py-2.5 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" /> Đóng dấu &amp; Gửi thư
            </button>
          </div>
        </div>
      </form>

      {/* Saved Mailbox */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 space-y-4">
        <h3 className="font-display font-bold text-lg flex items-center gap-2">
          <Mail className="w-5 h-5 text-[var(--tbgm-primary)]" />
          Hòm Thư Kỷ Niệm ({data.letters.length})
        </h3>
        {data.letters.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">
            Hòm thư đang trống. Hãy gửi bức thư đóng dấu sáp đầu tiên nhé 🕊️
          </p>
        ) : (
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {data.letters.map((letItem) => {
              const s = WAX_SEALS.find((x) => x.id === letItem.sealId) || WAX_SEALS[0];
              return (
                <div
                  key={letItem.id}
                  className="rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold inline-flex items-center gap-1.5">
                      <span>{s.emoji}</span>
                      <span>Gửi: {letItem.to}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          letters: prev.letters.filter((x) => x.id !== letItem.id),
                        }))
                      }
                      aria-label="Xóa thư"
                      className="text-[var(--tbgm-muted)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed whitespace-pre-wrap">{letItem.message}</p>
                  <div className="text-[11px] text-[var(--tbgm-muted)] flex items-center gap-1">
                    <Heart className="w-3 h-3 text-rose-400" /> {letItem.createdAt} · {s.name}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
