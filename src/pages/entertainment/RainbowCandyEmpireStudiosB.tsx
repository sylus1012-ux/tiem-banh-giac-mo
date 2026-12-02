import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Music,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { EmpireStudioCommonProps } from './RainbowCandyEmpireStudiosA';
import { makeId, todayDateString } from './rainbowCandyEmpireStore';

/* ============================================================================
 * 8. TIỆM PHA CHẾ NƯỚC HOA GIẤC MƠ (PERFUME ATELIER)
 * ========================================================================== */
const TOP_NOTES = ['🍑 Đào chín mọng', '🍓 Dâu rừng sớm', '🍊 Cam Bergamot', '🍐 Lê mật ngọt', '🌸 Mưa xuân'];
const HEART_NOTES = ['🌷 Hoa mẫu đơn', '🌹 Hồng pastel', '🌼 Nhài trắng', '☁️ Kẹo bông gòn', '🍵 Trà trắng'];
const BASE_NOTES = ['🍦 Vani sữa ấm', '🍯 Mật ong rừng', '🪵 Gỗ tuyết tùng êm', '🫧 Xạ hương dịu', '🍮 Caramel kem'];
const LIQUID_COLORS = [
  { hex: '#fbcfe8', label: 'Hồng Phấn' },
  { hex: '#ddd6fe', label: 'Tím Mơ' },
  { hex: '#fef08a', label: 'Vàng Mật' },
  { hex: '#bae6fd', label: 'Xanh Sương' },
  { hex: '#fed7aa', label: 'Cam Đào' },
];

export const PerfumeAtelierStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [name, setName] = useState('Yuumi Dream No.01');
  const [topNote, setTopNote] = useState(TOP_NOTES[0]);
  const [heartNote, setHeartNote] = useState(HEART_NOTES[0]);
  const [baseNote, setBaseNote] = useState(BASE_NOTES[0]);
  const [bottleStyle, setBottleStyle] = useState<'round' | 'gem' | 'ribbon'>('ribbon');
  const [liquidColor, setLiquidColor] = useState(LIQUID_COLORS[0].hex);

  const handleBottle = () => {
    const perfume = {
      id: makeId('perfume'),
      name: name.trim() || 'Nước Hoa Giấc Mơ',
      topNote,
      heartNote,
      baseNote,
      bottleStyle,
      liquidColor,
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, perfumes: [perfume, ...prev.perfumes].slice(0, 16) }));
    onReward('Pha chế xong chai nước hoa giấc mơ', ['🧴', '🌸', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-5">
        <div className="flex flex-col items-center">
          {/* Crystal Cap */}
          <div className="w-10 h-8 rounded-t-xl bg-gradient-to-b from-amber-100 to-amber-300 border-2 border-amber-400/80 shadow-xs" />
          <div className="w-7 h-3 bg-rose-300 border-x border-rose-400 relative flex items-center justify-center">
            {bottleStyle === 'ribbon' && <span className="text-xl -mt-1">🎀</span>}
          </div>
          {/* Bottle Body */}
          <div
            className={`w-44 h-44 border-4 border-white/95 shadow-lg relative overflow-hidden flex items-center justify-center ${
              bottleStyle === 'gem'
                ? 'rounded-3xl rotate-0'
                : bottleStyle === 'round'
                  ? 'rounded-full'
                  : 'rounded-[2rem]'
            }`}
            style={{ backgroundColor: liquidColor }}
          >
            <div className="bg-white/90 px-4 py-3 rounded-xl border border-rose-200 text-center max-w-[82%] shadow-xs tbgm-permanent-black">
              <div className="text-[10px] font-bold tracking-wider opacity-70">EAU DE RÊVE</div>
              <div className="font-display font-bold text-sm truncate mt-0.5">{name || 'Yuumi'}</div>
              <div className="text-[10px] font-semibold mt-1 opacity-80 truncate">
                {topNote.split(' ')[0]} · {heartNote.split(' ')[0]} · {baseNote.split(' ')[0]}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full rounded-2xl p-3.5 bg-rose-50/70 dark:bg-black/25 border border-[var(--tbgm-border)] text-xs space-y-1">
          <div>
            <strong>Hương đầu:</strong> {topNote}
          </div>
          <div>
            <strong>Hương giữa:</strong> {heartNote}
          </div>
          <div>
            <strong>Hương cuối:</strong> {baseNote}
          </div>
        </div>

        <button
          type="button"
          onClick={handleBottle}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Đóng chai & xuất thẻ mùi hương</span>
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Đặt tên chai nước hoa..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
            <div className="flex gap-2">
              {[
                { id: 'ribbon' as const, label: 'Chai Nơ Ren' },
                { id: 'round' as const, label: 'Chai Tròn' },
                { id: 'gem' as const, label: 'Chai Vuông' },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBottleStyle(b.id)}
                  className={`flex-1 h-11 rounded-xl text-xs font-bold border cursor-pointer ${
                    bottleStyle === b.id
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {[
            { label: 'Tầng hương đầu', list: TOP_NOTES, value: topNote, set: setTopNote },
            { label: 'Tầng hương giữa', list: HEART_NOTES, value: heartNote, set: setHeartNote },
            { label: 'Tầng hương cuối', list: BASE_NOTES, value: baseNote, set: setBaseNote },
          ].map((group) => (
            <div key={group.label} className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">{group.label}</div>
              <div className="flex flex-wrap gap-2">
                {group.list.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => group.set(n)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      group.value === n
                        ? 'bakery-btn-primary border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Màu tinh chất</div>
            <div className="flex gap-2">
              {LIQUID_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setLiquidColor(c.hex)}
                  className={`w-9 h-9 rounded-full border-2 cursor-pointer ${
                    liquidColor === c.hex ? 'border-rose-500 scale-110' : 'border-white'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                />
              ))}
            </div>
          </div>
        </div>

        {state.perfumes.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-3">
            <h4 className="font-display font-bold text-sm">
              Kệ nước hoa riêng ({state.perfumes.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.perfumes.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl border border-white flex items-center justify-center text-base shrink-0"
                      style={{ backgroundColor: p.liquidColor }}
                    >
                      🧴
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{p.name}</div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                        {p.topNote.split(' ')[0]} · {p.heartNote.split(' ')[0]} · {p.baseNote.split(' ')[0]}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        perfumes: prev.perfumes.filter((x) => x.id !== p.id),
                      }))
                    }
                    className="p-2 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
                    aria-label="Xóa chai nước hoa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 9. MÁY GẮP THÚ BÔNG CẦU VỒNG (KAWAII CLAW MACHINE)
 * ========================================================================== */
const CLAW_PLUSHIES: Array<{
  id: string;
  name: string;
  emoji: string;
  rarity: 'Thường' | 'Hiếm' | 'Cực Hiếm';
  color: string;
  slotPct: number;
}> = [
  { id: 'bear-straw', name: 'Gấu Bông Dâu Tây', emoji: '🧸', rarity: 'Thường', color: '#fbcfe8', slotPct: 14 },
  { id: 'bunny-cloud', name: 'Thỏ Mây Hồng', emoji: '🐰', rarity: 'Hiếm', color: '#ddd6fe', slotPct: 32 },
  { id: 'cat-cake', name: 'Mèo Bánh Kem', emoji: '🐱', rarity: 'Thường', color: '#fef08a', slotPct: 50 },
  { id: 'unicorn-star', name: 'Kỳ Lân Cầu Vồng', emoji: '🦄', rarity: 'Cực Hiếm', color: '#bae6fd', slotPct: 68 },
  { id: 'puppy-maca', name: 'Cún Macaron', emoji: '🐶', rarity: 'Hiếm', color: '#fed7aa', slotPct: 86 },
];

export const ClawMachineStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [clawX, setClawX] = useState(50);
  const [dropping, setDropping] = useState(false);
  const [resultText, setResultText] = useState('Di chuyển cần gắp tới bé thú bông anh muốn rồi bấm Thả Cần Gắp!');

  const moveClaw = (delta: number) => {
    if (dropping) return;
    setClawX((x) => Math.max(12, Math.min(88, x + delta)));
  };

  const handleDrop = () => {
    if (dropping) return;
    setDropping(true);
    setResultText('Đang thả cần gắp...');
    window.setTimeout(() => {
      // Find closest plushie to clawX
      let closest = CLAW_PLUSHIES[0];
      let bestDist = Infinity;
      for (const p of CLAW_PLUSHIES) {
        const d = Math.abs(p.slotPct - clawX);
        if (d < bestDist) {
          bestDist = d;
          closest = p;
        }
      }
      const caught = bestDist <= 14;
      if (caught) {
        const win = {
          id: makeId('plush'),
          plushieId: closest.id,
          name: closest.name,
          emoji: closest.emoji,
          rarity: closest.rarity,
          color: closest.color,
          wonAt: todayDateString(),
        };
        updateState((prev) => ({ ...prev, plushies: [win, ...prev.plushies].slice(0, 30) }));
        setResultText(`Trúng rồi! Gắp được ${closest.emoji} ${closest.name} (${closest.rarity})!`);
        onReward(`Gắp được ${closest.name}`, [closest.emoji, '🎀', '✨']);
      } else {
        setResultText('Hơi lệch một chút xíu thôi, anh Yuumi căn lại chính giữa bé thú bông nha!');
      }
      setDropping(false);
    }, 650);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 space-y-4">
        {/* Glass Cabinet */}
        <div className="relative h-64 rounded-2xl border-4 border-pink-300 bg-gradient-to-b from-pink-50 via-white to-rose-100/70 dark:from-pink-950/40 dark:via-slate-900/60 dark:to-rose-950/50 overflow-hidden">
          {/* Rail */}
          <div className="absolute top-0 inset-x-0 h-3 bg-pink-300/80" />
          {/* Claw Rope + Prongs */}
          <div
            className="absolute top-3 -translate-x-1/2 flex flex-col items-center transition-all duration-300"
            style={{ left: `${clawX}%` }}
          >
            <div
              className={`w-1 bg-rose-400 transition-all duration-500 ${
                dropping ? 'h-36' : 'h-8'
              }`}
            />
            <div className="text-2xl -mt-1">🪝</div>
          </div>

          {/* Plushies row */}
          <div className="absolute bottom-3 inset-x-0 h-20">
            {CLAW_PLUSHIES.map((p) => (
              <div
                key={p.id}
                className="absolute bottom-0 -translate-x-1/2 flex flex-col items-center"
                style={{ left: `${p.slotPct}%` }}
              >
                <div
                  className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm flex items-center justify-center text-2xl"
                  style={{ backgroundColor: p.color }}
                >
                  {p.emoji}
                </div>
                <span className="text-[10px] font-bold mt-1 whitespace-nowrap">
                  {p.rarity}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs font-semibold text-center text-[var(--tbgm-muted)]">{resultText}</p>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => moveClaw(-12)}
            disabled={dropping}
            className="h-12 w-14 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
            aria-label="Di chuyển sang trái"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={handleDrop}
            disabled={dropping}
            className="h-12 px-6 rounded-2xl bakery-btn-primary text-sm font-bold cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {dropping ? 'Đang gắp...' : 'Thả cần gắp'}
          </button>
          <button
            type="button"
            onClick={() => moveClaw(12)}
            disabled={dropping}
            className="h-12 w-14 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
            aria-label="Di chuyển sang phải"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 space-y-3">
        <h4 className="font-display font-bold text-sm">
          Kệ thú bông phòng ngủ ({state.plushies.length} bé)
        </h4>
        {state.plushies.length === 0 ? (
          <p className="text-xs text-[var(--tbgm-muted)]">
            Kệ còn trống nè, anh Yuumi gắp ngay bé gấu dâu hoặc kỳ lân cầu vồng đi ạ!
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
            {state.plushies.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl p-3 border border-black/10 tbgm-permanent-black text-center space-y-1 relative"
                style={{ backgroundColor: p.color }}
              >
                <div className="text-3xl">{p.emoji}</div>
                <div className="text-xs font-bold truncate">{p.name}</div>
                <div className="text-[10px] font-semibold opacity-75">{p.rarity}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 10. GÓC ĐAN KHĂN & KHÂU GẤU BÔNG THỦ CÔNG
 * ========================================================================== */
const YARN_COLORS = ['#fbcfe8', '#ddd6fe', '#bae6fd', '#fef08a', '#bbf7d0', '#fed7aa'];
const KNIT_PATTERNS = ['Sọc ngang', 'Trái tim', 'Dâu tây', 'Caro ngọt'];

export const KnittingCraftStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [kind, setKind] = useState<'scarf' | 'plushie'>('scarf');
  const [primaryColor, setPrimaryColor] = useState(YARN_COLORS[0]);
  const [secondaryColor, setSecondaryColor] = useState(YARN_COLORS[1]);
  const [pattern, setPattern] = useState(KNIT_PATTERNS[1]);
  const [embroidery, setEmbroidery] = useState('Yuumi');
  const [progress, setProgress] = useState(25);

  const handleStitch = () => {
    if (progress < 100) {
      setProgress((p) => Math.min(100, p + 25));
      return;
    }
    const item = {
      id: makeId('knit'),
      kind,
      title: kind === 'scarf' ? `Khăn len ${pattern}` : `Gấu len ${pattern}`,
      primaryColor,
      secondaryColor,
      pattern,
      embroidery: embroidery.trim() || 'Yuumi',
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, knits: [item, ...prev.knits].slice(0, 16) }));
    setProgress(25);
    onReward(`Hoàn thành ${item.title} thêu tên ${item.embroidery}`, ['🧶', '💖', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-4">
        <div
          className="w-52 h-44 rounded-3xl border-4 border-white shadow-md flex flex-col items-center justify-center gap-2 tbgm-permanent-black"
          style={{
            background: `repeating-linear-gradient(45deg, ${primaryColor}, ${primaryColor} 16px, ${secondaryColor} 16px, ${secondaryColor} 32px)`,
          }}
        >
          <span className="text-5xl drop-shadow-xs">{kind === 'scarf' ? '🧣' : '🧸'}</span>
          <span className="px-3 py-1 rounded-xl bg-white/90 text-xs font-bold">
            Thêu: {embroidery || 'Yuumi'} · {pattern}
          </span>
        </div>

        <div className="w-full space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span>Tiến độ đan len</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
          <div className="h-3 rounded-full bg-rose-100 dark:bg-rose-950/50 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-400 to-purple-400 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleStitch}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold cursor-pointer"
        >
          {progress < 100 ? 'Đan thêm 1 hàng len (+25%)' : 'Hoàn thiện & cất vào tủ kỷ vật'}
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setKind('scarf')}
              className={`flex-1 h-11 rounded-xl text-xs font-bold border cursor-pointer ${
                kind === 'scarf'
                  ? 'bakery-btn-primary border-transparent'
                  : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
              }`}
            >
              🧣 Đan khăn quàng cổ
            </button>
            <button
              type="button"
              onClick={() => setKind('plushie')}
              className={`flex-1 h-11 rounded-xl text-xs font-bold border cursor-pointer ${
                kind === 'plushie'
                  ? 'bakery-btn-primary border-transparent'
                  : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
              }`}
            >
              🧸 Khâu gấu bông len
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Màu len chính</div>
              <div className="flex gap-2 flex-wrap">
                {YARN_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setPrimaryColor(hex)}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                      primaryColor === hex ? 'border-rose-500 scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label="Màu len chính"
                  />
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Màu len phối</div>
              <div className="flex gap-2 flex-wrap">
                {YARN_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setSecondaryColor(hex)}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                      secondaryColor === hex ? 'border-rose-500 scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label="Màu len phối"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {KNIT_PATTERNS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPattern(p)}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  pattern === p
                    ? 'bakery-btn-primary border-transparent'
                    : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={embroidery}
            maxLength={16}
            onChange={(e) => setEmbroidery(e.target.value)}
            placeholder="Tên thêu lên nhãn vải..."
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
          />
        </div>

        {state.knits.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-3">
            <h4 className="font-display font-bold text-sm">
              Tủ đồ len thủ công ({state.knits.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.knits.map((k) => (
                <div
                  key={k.id}
                  className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-2"
                >
                  <div className="text-xs font-bold truncate">
                    {k.kind === 'scarf' ? '🧣' : '🧸'} {k.title} · “{k.embroidery}”
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        knits: prev.knits.filter((x) => x.id !== k.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-rose-100 cursor-pointer"
                    aria-label="Xóa món đồ len"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 11. RẠP CHIẾU PHIM MINI DƯỚI ÁNH TRĂNG (COZY CINEMA)
 * ========================================================================== */
const MOVIE_PRESETS = [
  { title: 'Chuyến Tàu Kẹo Bông Đêm Trăng', genre: 'Hoạt hình cổ tích' },
  { title: 'Tiệm Bánh Dưới Mưa Sao Băng', genre: 'Lãng mạn dịu êm' },
  { title: 'Bí Mật Vườn Hoa Anh Đào', genre: 'Phiêu lưu ngọt ngào' },
  { title: 'Bản Giao Hưởng Mùa Dâu Tây', genre: 'Âm nhạc chữa lành' },
];
const CINEMA_SNACKS = ['🍿 Bắp phô mai + Soda dâu', '🧋 Trà đào + Bánh quế', '🍓 Kem dâu + Bánh quy bơ', '🍫 Socola nóng + Marshmallow'];

export const MoonCinemaStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  characters,
  onReward,
}) => {
  const [movieTitle, setMovieTitle] = useState(MOVIE_PRESETS[0].title);
  const [genre, setGenre] = useState(MOVIE_PRESETS[0].genre);
  const [companion, setCompanion] = useState(characters[0]?.name || 'Bé Kẹo Ngọt');
  const [snack, setSnack] = useState(CINEMA_SNACKS[0]);
  const [seat, setSeat] = useState('VIP A02');
  const [themeColor, setThemeColor] = useState('#fbcfe8');

  const handlePrintTicket = () => {
    const ticket = {
      id: makeId('ticket'),
      movieTitle: movieTitle.trim() || 'Đêm Phim Ánh Trăng',
      genre,
      companion: companion.trim() || 'Yuumi',
      snack,
      seat,
      themeColor,
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, tickets: [ticket, ...prev.tickets].slice(0, 18) }));
    onReward('In cuống vé rạp chiếu phim ánh trăng', ['🍿', '🎬', '🌙']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Collectible Ticket Preview */}
      <div className="lg:col-span-5 space-y-4">
        <div
          className="rounded-3xl border-2 border-dashed border-rose-400 p-5 shadow-lg tbgm-permanent-black space-y-3"
          style={{ backgroundColor: themeColor }}
        >
          <div className="flex items-center justify-between text-[11px] font-extrabold opacity-75">
            <span>MOONLIGHT COZY CINEMA</span>
            <span className="font-mono-num">{seat}</span>
          </div>
          <div className="font-display font-bold text-lg leading-snug">{movieTitle || 'Đêm Phim'}</div>
          <div className="text-xs font-semibold opacity-85">
            Thể loại: {genre} · Đi cùng: {companion}
          </div>
          <div className="pt-2.5 border-t border-dashed border-black/25 flex items-center justify-between text-xs font-bold">
            <span>{snack}</span>
            <span className="tabular-nums">{todayDateString()}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePrintTicket}
          className="w-full h-11 px-5 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>In cuống vé & lưu album kỷ niệm</span>
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {MOVIE_PRESETS.map((m) => (
              <button
                key={m.title}
                type="button"
                onClick={() => {
                  setMovieTitle(m.title);
                  setGenre(m.genre);
                }}
                className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  movieTitle === m.title
                    ? 'bakery-btn-primary border-transparent'
                    : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                }`}
              >
                🎬 {m.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={movieTitle}
              onChange={(e) => setMovieTitle(e.target.value)}
              placeholder="Tên bộ phim muốn xem..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
            <input
              type="text"
              value={companion}
              onChange={(e) => setCompanion(e.target.value)}
              placeholder="Người đi xem cùng..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CINEMA_SNACKS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSnack(s)}
                className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  snack === s
                    ? 'bakery-btn-primary border-transparent'
                    : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5">
              {['VIP A01', 'VIP A02', 'SWEET B05', 'MOON C09'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSeat(st)}
                  className={`h-9 px-3 rounded-xl text-xs font-mono-num font-bold border cursor-pointer ${
                    seat === st
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {['#fbcfe8', '#ddd6fe', '#bae6fd', '#fef08a'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setThemeColor(hex)}
                  className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                    themeColor === hex ? 'border-rose-500 scale-110' : 'border-white'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label="Màu vé"
                />
              ))}
            </div>
          </div>
        </div>

        {state.tickets.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-3">
            <h4 className="font-display font-bold text-sm">
              Sổ cuống vé kỷ niệm ({state.tickets.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.tickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl p-3 border border-dashed border-black/25 tbgm-permanent-black flex items-center justify-between gap-2"
                  style={{ backgroundColor: t.themeColor }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">🎬 {t.movieTitle}</div>
                    <div className="text-[11px] opacity-80 truncate">
                      Cùng {t.companion} · {t.seat}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        tickets: prev.tickets.filter((x) => x.id !== t.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-black/10 cursor-pointer"
                    aria-label="Xóa cuống vé"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 12. QUÁN KEM CUỘN & PARFAIT LY THỦY TINH
 * ========================================================================== */
const PARFAIT_BASES = [
  { label: 'Vụn bánh quy bơ', hex: '#fde68a' },
  { label: 'Bánh bông lan dâu', hex: '#fbcfe8' },
  { label: 'Ngũ cốc mật ong', hex: '#fed7aa' },
];
const PARFAIT_ICE = [
  { label: 'Kem dâu sữa', hex: '#f9a8d4' },
  { label: 'Kem matcha Nhật', hex: '#86efac' },
  { label: 'Kem vani biển xanh', hex: '#7dd3fc' },
  { label: 'Kem khoai môn tím', hex: '#c4b5fd' },
];
const PARFAIT_FRUITS = ['🍓 Dâu cắt lát', '🍑 Thạch đào giòn', '🫐 Việt quất tươi', '🥭 Xoài mật ngọt'];
const PARFAIT_SAUCES = ['Sốt socola chảy', 'Sốt dâu tây đỏ', 'Sốt caramel bơ', 'Sữa đặc béo'];
const PARFAIT_TOPPINGS = ['🍒 Cherry đỏ + Pocky', '🎀 Bánh quy tai thỏ', '🌟 Kẹo sao + Kem tươi', '🧁 Macaron mini'];

export const ParfaitBarStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [name, setName] = useState('Parfait Công Chúa Dâu');
  const [base, setBase] = useState(PARFAIT_BASES[0]);
  const [iceCream, setIceCream] = useState(PARFAIT_ICE[0]);
  const [fruit, setFruit] = useState(PARFAIT_FRUITS[0]);
  const [sauce, setSauce] = useState(PARFAIT_SAUCES[0]);
  const [topping, setTopping] = useState(PARFAIT_TOPPINGS[0]);

  const sweetScore = 92 + ((name.length + fruit.length + topping.length) % 9);

  const handleServe = () => {
    const item = {
      id: makeId('parfait'),
      name: name.trim() || 'Parfait Cầu Vồng',
      base: base.label,
      iceCream: iceCream.label,
      fruit,
      sauce,
      topping,
      sweetScore,
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, parfaits: [item, ...prev.parfaits].slice(0, 16) }));
    onReward('Hoàn thiện ly Parfait kem cuộn 5 tầng', ['🍨', '🍒', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-4">
        {/* Tall Parfait Glass */}
        <div className="flex flex-col items-center">
          <div className="text-2xl -mb-2 z-10">{topping.split(' ')[0]}</div>
          <div className="w-36 h-52 rounded-b-[3rem] rounded-t-xl border-4 border-sky-200 bg-white/80 overflow-hidden flex flex-col justify-end shadow-inner">
            <div className="h-9 bg-white/95 border-b border-pink-100 flex items-center justify-center text-[11px] font-bold tbgm-permanent-black">
              {sauce}
            </div>
            <div
              className="h-12 flex items-center justify-center text-xs font-bold tbgm-permanent-black"
              style={{ backgroundColor: iceCream.hex }}
            >
              {iceCream.label}
            </div>
            <div className="h-10 bg-rose-100 flex items-center justify-center text-xs font-bold tbgm-permanent-black">
              {fruit}
            </div>
            <div
              className="h-12 flex items-center justify-center text-[11px] font-bold tbgm-permanent-black"
              style={{ backgroundColor: base.hex }}
            >
              {base.label}
            </div>
          </div>
          <div className="w-3 h-6 bg-sky-200" />
          <div className="w-20 h-3 rounded-full bg-sky-200" />
        </div>

        <div className="text-xs font-bold tabular-nums">
          Độ ngọt hoàn hảo: {sweetScore}/100 · {topping}
        </div>

        <button
          type="button"
          onClick={handleServe}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold cursor-pointer"
        >
          Lưu ly Parfait vào thực đơn
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Đặt tên ly parfait của anh..."
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
          />

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Tầng 1 · Đế bánh</div>
            <div className="flex flex-wrap gap-2">
              {PARFAIT_BASES.map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => setBase(b)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer tbgm-permanent-black ${
                    base.label === b.label ? 'border-rose-500' : 'border-white'
                  }`}
                  style={{ backgroundColor: b.hex }}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Tầng 2 · Kem cuộn</div>
            <div className="flex flex-wrap gap-2">
              {PARFAIT_ICE.map((ic) => (
                <button
                  key={ic.label}
                  type="button"
                  onClick={() => setIceCream(ic)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer tbgm-permanent-black ${
                    iceCream.label === ic.label ? 'border-rose-500' : 'border-white'
                  }`}
                  style={{ backgroundColor: ic.hex }}
                >
                  {ic.label}
                </button>
              ))}
            </div>
          </div>

          {[
            { title: 'Tầng 3 · Trái cây & Thạch', list: PARFAIT_FRUITS, val: fruit, set: setFruit },
            { title: 'Tầng 4 · Sốt phủ', list: PARFAIT_SAUCES, val: sauce, set: setSauce },
            { title: 'Tầng 5 · Topping đỉnh', list: PARFAIT_TOPPINGS, val: topping, set: setTopping },
          ].map((row) => (
            <div key={row.title} className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">{row.title}</div>
              <div className="flex flex-wrap gap-2">
                {row.list.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => row.set(opt)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      row.val === opt
                        ? 'bakery-btn-primary border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {state.parfaits.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-2.5">
            <h4 className="font-display font-bold text-sm">
              Thực đơn Parfait đã pha ({state.parfaits.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {state.parfaits.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">🍨 {p.name}</div>
                    <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                      {p.iceCream} · {p.sweetScore}/100
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        parfaits: prev.parfaits.filter((x) => x.id !== p.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-rose-100 cursor-pointer"
                    aria-label="Xóa parfait"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 13. TIỆM HOA BÓ TAY NGÔN NGỮ LOÀI HOA
 * ========================================================================== */
const FLOWER_CATALOG = [
  { name: 'Hồng Pastel', emoji: '🌹', meaning: 'Tình yêu dịu dàng, trân trọng' },
  { name: 'Hoa Anh Đào', emoji: '🌸', meaning: 'Khởi đầu mới tràn đầy hạnh phúc' },
  { name: 'Tulip Kem', emoji: '🌷', meaning: 'Lời tỏ tình chân thành ấm áp' },
  { name: 'Hướng Dương Mini', emoji: '🌻', meaning: 'Ánh nắng luôn hướng về phía bạn' },
  { name: 'Hoa Mẫu Đơn', emoji: '🌺', meaning: 'Vẻ đẹp kiều diễm và may mắn' },
  { name: 'Oải Hương Tím', emoji: '🪻', meaning: 'Bình yên và sự chờ đợi thủy chung' },
  { name: 'Cúc Họa Mi', emoji: '🌼', meaning: 'Ngây thơ, trong sáng và ấm lòng' },
  { name: 'Hoa Sen Hồng', emoji: '🪷', meaning: 'Tâm hồn thanh khiết dịu êm' },
];

export const FlowerBoutiqueStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [title, setTitle] = useState('Bó Hoa Nắng Mai');
  const [flowers, setFlowers] = useState<string[]>(['🌹 Hồng Pastel', '🌸 Hoa Anh Đào', '🌷 Tulip Kem']);
  const [wrapColor, setWrapColor] = useState('#fbcfe8');
  const [ribbon, setRibbon] = useState('Ruy băng lụa trắng');
  const [message, setMessage] = useState('Gửi người làm tim mình dịu lại mỗi ngày.');

  const toggleFlower = (label: string) => {
    setFlowers((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label].slice(0, 5)
    );
  };

  const handleTieBouquet = () => {
    if (flowers.length === 0) return;
    const bouquet = {
      id: makeId('bouquet'),
      title: title.trim() || 'Bó Hoa Pastel',
      flowers,
      wrapColor,
      ribbon,
      message: message.trim() || 'Chúc luôn bình yên và rạng rỡ!',
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, bouquets: [bouquet, ...prev.bouquets].slice(0, 16) }));
    onReward('Bó xong bó hoa ngôn ngữ lãng mạn', ['💐', '🌸', '💖']);
  };

  const selectedMeanings = FLOWER_CATALOG.filter((f) =>
    flowers.includes(`${f.emoji} ${f.name}`)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-4">
        <div
          className="w-52 h-56 rounded-t-full rounded-b-[4rem] border-4 border-white shadow-lg flex flex-col items-center justify-between py-5 px-4 tbgm-permanent-black"
          style={{ backgroundColor: wrapColor }}
        >
          <div className="flex flex-wrap justify-center gap-2 text-3xl">
            {flowers.map((f) => (
              <span key={f}>{f.split(' ')[0]}</span>
            ))}
          </div>
          <div className="text-center space-y-1">
            <div className="text-2xl">🎀</div>
            <div className="px-3 py-1 rounded-xl bg-white/90 text-xs font-bold truncate max-w-[160px]">
              {title || 'Bó hoa tay'}
            </div>
          </div>
        </div>

        <div className="w-full rounded-2xl p-3.5 bg-rose-50/70 dark:bg-black/25 border border-[var(--tbgm-border)] space-y-1 text-xs">
          <div className="font-bold">Ngôn ngữ của bó hoa này:</div>
          {selectedMeanings.map((m) => (
            <div key={m.name} className="text-[var(--tbgm-muted)]">
              {m.emoji} <strong>{m.name}:</strong> {m.meaning}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleTieBouquet}
          disabled={flowers.length === 0}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold disabled:opacity-45 cursor-pointer"
        >
          Thắt nơ & lưu bó hoa
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên bó hoa..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
            <div className="flex items-center gap-2">
              {['#fbcfe8', '#fef3c7', '#ddd6fe', '#e0f2fe', '#dcfce7'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setWrapColor(hex)}
                  className={`w-9 h-9 rounded-full border-2 cursor-pointer ${
                    wrapColor === hex ? 'border-rose-500 scale-110' : 'border-white'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label="Màu giấy gói hoa"
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Chọn tối đa 5 loài hoa
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FLOWER_CATALOG.map((f) => {
                const label = `${f.emoji} ${f.name}`;
                const active = flowers.includes(label);
                return (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => toggleFlower(label)}
                    className={`p-2.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
                      active
                        ? 'bakery-btn-primary border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                    }`}
                  >
                    <div>{label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {['Ruy băng lụa trắng', 'Ruy băng hồng phấn', 'Dây cói vintage', 'Ren ngọc trai'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRibbon(r)}
                className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  ribbon === r
                    ? 'bakery-btn-primary border-transparent'
                    : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Thiệp lời nhắn kèm bó hoa..."
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
          />
        </div>

        {state.bouquets.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-3">
            <h4 className="font-display font-bold text-sm">
              Bó hoa đã lưu ({state.bouquets.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.bouquets.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl p-3 border border-black/10 tbgm-permanent-black flex items-center justify-between gap-2"
                  style={{ backgroundColor: b.wrapColor }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      {b.flowers.map((x) => x.split(' ')[0]).join('')} {b.title}
                    </div>
                    <div className="text-[11px] opacity-80 truncate">“{b.message}”</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        bouquets: prev.bouquets.filter((x) => x.id !== b.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-black/10 cursor-pointer"
                    aria-label="Xóa bó hoa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 14. HỘP NHẠC DÂY CÓT CỔ TÍCH (WEB AUDIO API BELL SYNTH)
 * ========================================================================== */
const MUSIC_NOTES = [
  { label: 'Đô', freq: 523.25, color: '#fbcfe8' },
  { label: 'Rê', freq: 587.33, color: '#fed7aa' },
  { label: 'Mi', freq: 659.25, color: '#fef08a' },
  { label: 'Fa', freq: 698.46, color: '#bbf7d0' },
  { label: 'Sol', freq: 783.99, color: '#bae6fd' },
  { label: 'La', freq: 880.0, color: '#ddd6fe' },
  { label: 'Si', freq: 987.77, color: '#f5d0fe' },
  { label: 'Đô²', freq: 1046.5, color: '#fecdd3' },
];

const PRESET_LULLABIES = [
  { name: 'Ngôi Sao Nhỏ', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
  { name: 'Điệu Nhảy Kẹo Bông', notes: [0, 2, 4, 7, 4, 2, 5, 4, 2, 1, 0] },
  { name: 'Giấc Mơ Dâu Tây', notes: [4, 5, 7, 5, 4, 2, 4, 2, 0] },
];

export const MusicBoxStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [figure, setFigure] = useState<'🎠' | '🩰' | '🦄' | '🧸'>('🎠');
  const [spinning, setSpinning] = useState(false);
  const [recorded, setRecorded] = useState<number[]>([0, 2, 4, 7]);
  const [melodyName, setMelodyName] = useState('Khúc Ru Kẹo Bông');

  const playBellNote = (noteIndex: number) => {
    const note = MUSIC_NOTES[noteIndex];
    if (!note) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.22, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    } catch {
      // Ignore audio errors if autoplay blocked
    }
  };

  const playSequence = (notes: number[]) => {
    if (notes.length === 0) return;
    setSpinning(true);
    notes.forEach((n, idx) => {
      window.setTimeout(() => {
        playBellNote(n);
      }, idx * 290);
    });
    window.setTimeout(() => setSpinning(false), notes.length * 290 + 400);
  };

  const handleTapKey = (idx: number) => {
    playBellNote(idx);
    setRecorded((prev) => [...prev, idx].slice(-24));
  };

  const handleSaveMelody = () => {
    if (recorded.length === 0) return;
    const mel = {
      id: makeId('melody'),
      name: melodyName.trim() || 'Giai Điệu Hộp Nhạc',
      notes: recorded,
      figure,
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, melodies: [mel, ...prev.melodies].slice(0, 12) }));
    onReward('Sáng tác giai điệu hộp nhạc dây cót', ['🎶', figure, '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-4">
        <div className="w-48 h-48 rounded-full bg-gradient-to-b from-pink-100 via-purple-50 to-sky-100 dark:from-pink-950/50 dark:via-purple-950/40 dark:to-sky-950/40 border-4 border-white shadow-lg flex flex-col items-center justify-center">
          <div
            className={`text-6xl transition-transform duration-700 ${
              spinning ? 'rotate-180 scale-110' : 'rotate-0'
            }`}
          >
            {figure}
          </div>
          <div className="text-xs font-bold mt-2 text-[var(--tbgm-muted)]">
            {spinning ? 'Đang ngân vang giai điệu...' : 'Sẵn sàng lên dây cót'}
          </div>
        </div>

        <div className="flex gap-2">
          {(['🎠', '🩰', '🦄', '🧸'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFigure(f)}
              className={`w-11 h-11 rounded-xl border text-xl cursor-pointer ${
                figure === f ? 'border-rose-500 bg-rose-100' : 'border-[var(--tbgm-border)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {PRESET_LULLABIES.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => {
                setRecorded(p.notes);
                playSequence(p.notes);
              }}
              className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:border-rose-400"
            >
              <Play className="w-3 h-3" />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <h3 className="font-display font-bold text-base flex items-center gap-2">
            <Music className="w-4 h-4 text-[var(--tbgm-primary)]" />
            <span>Bấm phím chuông tạo giai điệu riêng</span>
          </h3>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {MUSIC_NOTES.map((n, idx) => (
              <button
                key={n.label}
                type="button"
                onClick={() => handleTapKey(idx)}
                className="h-20 rounded-2xl border-2 border-white shadow-sm flex flex-col items-center justify-end pb-2.5 text-xs font-extrabold tbgm-permanent-black active:scale-95 transition-transform cursor-pointer"
                style={{ backgroundColor: n.color }}
              >
                {n.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl p-3 bg-rose-50/70 dark:bg-black/25 border border-[var(--tbgm-border)] text-xs flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-num">
              Nốt đã ghi ({recorded.length}):{' '}
              {recorded.map((i) => MUSIC_NOTES[i]?.label).join(' · ') || 'Trống'}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => playSequence(recorded)}
                disabled={recorded.length === 0}
                className="h-8 px-3 rounded-lg bakery-btn-primary text-xs font-bold cursor-pointer disabled:opacity-45"
              >
                Nghe lại
              </button>
              <button
                type="button"
                onClick={() => setRecorded([])}
                className="h-8 px-3 rounded-lg border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer"
              >
                Xóa nốt
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={melodyName}
              onChange={(e) => setMelodyName(e.target.value)}
              placeholder="Tên bản nhạc ru ngủ..."
              className="flex-1 h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
            <button
              type="button"
              onClick={handleSaveMelody}
              disabled={recorded.length === 0}
              className="h-11 px-5 rounded-xl bakery-btn-primary text-sm font-bold disabled:opacity-45 cursor-pointer shrink-0"
            >
              Lưu vào hộp nhạc
            </button>
          </div>
        </div>

        {state.melodies.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-2.5">
            <h4 className="font-display font-bold text-sm">
              Bản nhạc đã lưu ({state.melodies.length})
            </h4>
            <div className="space-y-2">
              {state.melodies.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-2"
                >
                  <div className="text-xs font-bold truncate">
                    {m.figure} {m.name} ({m.notes.length} nốt)
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setFigure((m.figure as '🎠' | '🩰' | '🦄' | '🧸') || '🎠');
                        playSequence(m.notes);
                      }}
                      className="h-8 px-3 rounded-lg bakery-btn-primary text-xs font-bold cursor-pointer"
                    >
                      Phát
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          melodies: prev.melodies.filter((x) => x.id !== m.id),
                        }))
                      }
                      className="p-1.5 rounded-lg hover:bg-rose-100 cursor-pointer"
                      aria-label="Xóa giai điệu"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
