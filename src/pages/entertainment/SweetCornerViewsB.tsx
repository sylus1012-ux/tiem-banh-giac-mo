import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Heart,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  Wind,
} from 'lucide-react';
import {
  CAKE_DRIPS,
  CAKE_SPONGES,
  CAKE_TOPPINGS,
  COMPATIBILITY_TIERS,
  DECISION_WHEEL_PRESETS,
  MEMORY_CARD_SYMBOLS,
} from '../../data/sweetCornerData';
import { bakeryAudio } from '../../utils/helpers';
import { SweetFairyDust } from '../../components/SweetFairyDust';
import type { SavedCakeDesign, SweetViewProps } from './sweetCornerStore';

/* =========================================================================
   6. Xưởng Trang Trí Bánh Kem Tầng (Tiered Cake & Macaron Designer)
   ========================================================================= */
export const CakeDesignerView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [bottomId, setBottomId] = useState<string>('strawberry');
  const [midId, setMidId] = useState<string>('vanilla');
  const [topId, setTopId] = useState<string>('lavender');
  const [dripId, setDripId] = useState<string>('cream');
  const [toppingId, setToppingId] = useState<string>('strawberries');
  const [cakeTitle, setCakeTitle] = useState('Bánh Giấc Mơ Ngọt');
  const [candlesLit, setCandlesLit] = useState(true);

  const bottom = CAKE_SPONGES.find((s) => s.id === bottomId) || CAKE_SPONGES[0];
  const mid = CAKE_SPONGES.find((s) => s.id === midId) || CAKE_SPONGES[1];
  const top = CAKE_SPONGES.find((s) => s.id === topId) || CAKE_SPONGES[2];
  const drip = CAKE_DRIPS.find((d) => d.id === dripId) || CAKE_DRIPS[0];
  const topping = CAKE_TOPPINGS.find((t) => t.id === toppingId) || CAKE_TOPPINGS[0];

  const handleToggleCandles = () => {
    if (candlesLit) {
      setCandlesLit(false);
      bakeryAudio.playSparkleMagicChime();
      onReward(150, 14, '🎂 Đã thổi nến cầu nguyện! Chúc điều ước sớm thành hiện thực ✨');
    } else {
      setCandlesLit(true);
      bakeryAudio.playChime(880);
    }
  };

  const handleSaveCake = () => {
    const item: SavedCakeDesign = {
      id: `cake-${Date.now()}`,
      title: cakeTitle.trim() || 'Bánh Kem Tự Thiết Kế',
      bottomSponge: bottom.name,
      midSponge: mid.name,
      topSponge: top.name,
      drip: drip.name,
      topping: `${topping.emoji} ${topping.name}`,
      createdAt: new Date().toLocaleDateString('vi-VN'),
    };
    updateData((prev) => ({
      ...prev,
      cakes: [item, ...prev.cakes].slice(0, 20),
    }));
    bakeryAudio.playBakeryBell('mission');
    onReward(180, 18, `🧁 Đã trưng bày "${item.title}" vào Tủ Bánh Của Tôi!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Live Tiered Cake SVG Stage */}
      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 flex flex-col items-center justify-between gap-4">
        <div className="w-full flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-xl">Bàn Xoay Bánh Kem 3 Tầng</h2>
          <button
            type="button"
            onClick={handleToggleCandles}
            className="px-3.5 py-1.5 rounded-full border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {candlesLit ? <Wind className="w-3.5 h-3.5 text-sky-500" /> : <Flame className="w-3.5 h-3.5 text-amber-500" />}
            <span>{candlesLit ? 'Thổi nến ước' : 'Thắp lại nến'}</span>
          </button>
        </div>

        <div className="relative w-full max-w-[300px] aspect-square rounded-3xl bg-gradient-to-b from-rose-50/80 via-purple-50/50 to-amber-50/75 dark:from-purple-950/35 dark:to-rose-950/35 border border-[var(--tbgm-border)] flex flex-col items-center justify-center p-4">
          <svg viewBox="0 0 240 240" className="w-full h-full" aria-label="Bánh kem 3 tầng tự thiết kế">
            {/* Cake stand */}
            <ellipse cx="120" cy="214" rx="74" ry="12" fill="#e2e8f0" />
            <rect x="108" y="196" width="24" height="18" rx="4" fill="#cbd5e1" />
            <ellipse cx="120" cy="196" rx="90" ry="11" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />

            {/* Bottom Tier */}
            <rect x="44" y="148" width="152" height="46" rx="12" fill={bottom.fill} stroke={bottom.stroke} strokeWidth="2.5" />
            <path d="M 44 156 Q 58 172 72 156 T 100 156 T 128 156 T 156 156 T 184 156 L 196 156 L 196 148 L 44 148 Z" fill={drip.color} opacity="0.92" />

            {/* Middle Tier */}
            <rect x="64" y="106" width="112" height="42" rx="11" fill={mid.fill} stroke={mid.stroke} strokeWidth="2.5" />
            <path d="M 64 114 Q 76 128 88 114 T 112 114 T 136 114 T 160 114 L 176 114 L 176 106 L 64 106 Z" fill={drip.color} opacity="0.92" />

            {/* Top Tier */}
            <rect x="84" y="68" width="72" height="38" rx="10" fill={top.fill} stroke={top.stroke} strokeWidth="2.5" />
            <path d="M 84 76 Q 94 88 104 76 T 124 76 T 144 76 L 156 76 L 156 68 L 84 68 Z" fill={drip.color} opacity="0.92" />

            {/* Candles */}
            {[102, 120, 138].map((cx, i) => (
              <g key={i}>
                <rect x={cx - 3} y="44" width="6" height="24" rx="2" fill={i === 1 ? '#f472b6' : '#a855f7'} />
                {candlesLit && (
                  <path
                    d={`M ${cx} 28 Q ${cx + 5} 37 ${cx} 43 Q ${cx - 5} 37 ${cx} 28 Z`}
                    fill="#fbbf24"
                    stroke="#f97316"
                    strokeWidth="1"
                  />
                )}
              </g>
            ))}

            {/* Topping emojis */}
            <text x="64" y="146" fontSize="14" textAnchor="middle">{topping.emoji}</text>
            <text x="176" y="146" fontSize="14" textAnchor="middle">{topping.emoji}</text>
            <text x="86" y="104" fontSize="13" textAnchor="middle">{topping.emoji}</text>
            <text x="154" y="104" fontSize="13" textAnchor="middle">{topping.emoji}</text>
            <text x="120" y="92" fontSize="13" textAnchor="middle">{topping.emoji}</text>
          </svg>
          <div className="text-xs font-display font-bold text-[var(--tbgm-primary)] -mt-1 truncate max-w-full">
            {cakeTitle || 'Bánh Giấc Mơ Ngọt'}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveCake}
          className="w-full py-2.5 px-5 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" /> Lưu vào Tủ Bánh ({data.cakes.length})
        </button>
      </div>

      {/* Cake Ingredient Controls */}
      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--tbgm-muted)]">Tên chiếc bánh của bạn</label>
          <input
            type="text"
            value={cakeTitle}
            onChange={(e) => setCakeTitle(e.target.value)}
            maxLength={36}
            className="w-full rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 px-3.5 py-2 text-sm font-semibold focus:outline-none focus:border-[var(--tbgm-primary)]"
          />
        </div>

        {[
          { label: 'Cốt bánh tầng dưới', value: bottomId, setter: setBottomId },
          { label: 'Cốt bánh tầng giữa', value: midId, setter: setMidId },
          { label: 'Cốt bánh tầng trên', value: topId, setter: setTopId },
        ].map((tier) => (
          <div key={tier.label} className="space-y-1.5">
            <div className="text-xs font-bold text-[var(--tbgm-muted)]">{tier.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {CAKE_SPONGES.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    tier.setter(sp.id);
                    bakeryAudio.playChime(740);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                    tier.value === sp.id ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full border border-black/15" style={{ backgroundColor: sp.fill }} />
                  <span>{sp.name}</span>
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">Lớp kem chảy (Drip)</div>
          <div className="flex flex-wrap gap-1.5">
            {CAKE_DRIPS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDripId(d.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                  dripId === d.id ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'
                }`}
              >
                <span className="w-3 h-3 rounded-full border border-black/20" style={{ backgroundColor: d.color }} />
                <span>{d.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">Topping trang trí</div>
          <div className="flex flex-wrap gap-1.5">
            {CAKE_TOPPINGS.map((tp) => (
              <button
                key={tp.id}
                type="button"
                onClick={() => setToppingId(tp.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  toppingId === tp.id ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'
                }`}
              >
                {tp.emoji} {tp.name}
              </button>
            ))}
          </div>
        </div>

        {data.cakes.length > 0 && (
          <div className="pt-2 border-t border-[var(--tbgm-border)] space-y-1.5 max-h-28 overflow-y-auto">
            {data.cakes.slice(0, 5).map((c) => (
              <div key={c.id} className="text-xs flex items-center justify-between gap-2 text-[var(--tbgm-muted)]">
                <span className="truncate font-semibold text-[var(--tbgm-text)]">
                  🧁 {c.title} ({c.topping})
                </span>
                <span className="shrink-0">{c.createdAt}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   7. Máy Đo Độ Hợp Đôi & Tình Yêu (Sweet Compatibility Meter)
   ========================================================================= */
function computePairScore(a: string, b: string): number {
  const clean = `${a.trim().toLowerCase()}|${b.trim().toLowerCase()}`;
  const rev = `${b.trim().toLowerCase()}|${a.trim().toLowerCase()}`;
  const canonical = clean < rev ? clean : rev;
  let hash = 2166136261;
  for (let i = 0; i < canonical.length; i += 1) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 58 + (Math.abs(hash) % 43); // Sweet cozy range 58% - 100%
}

export const LoveCompatibilityView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [result, setResult] = useState<{
    nameA: string;
    nameB: string;
    score: number;
    tier: (typeof COMPATIBILITY_TIERS)[number];
  } | null>(null);

  const handleMeasure = (e: React.FormEvent) => {
    e.preventDefault();
    const a = nameA.trim();
    const b = nameB.trim();
    if (!a || !b) return;
    const score = computePairScore(a, b);
    const tier = COMPATIBILITY_TIERS.find((t) => score >= t.min) || COMPATIBILITY_TIERS[COMPATIBILITY_TIERS.length - 1];
    setResult({ nameA: a, nameB: b, score, tier });
    updateData((prev) => ({
      ...prev,
      loveMatches: [
        {
          id: `lm-${Date.now()}`,
          nameA: a,
          nameB: b,
          score,
          title: tier.title,
          createdAt: new Date().toLocaleDateString('vi-VN'),
        },
        ...prev.loveMatches,
      ].slice(0, 20),
    }));
    bakeryAudio.playSparkleMagicChime();
    onReward(135, 12, `💘 ${a} & ${b} đạt ${score}% độ ngọt ngào!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl">Máy Đo Độ Hợp Đôi Ngọt Ngào</h2>
          <p className="text-xs text-[var(--tbgm-muted)]">
            Nhập tên hai người (hoặc tên bạn và nhân vật yêu thích) để xem độ đồng điệu trái tim.
          </p>
        </div>

        <form onSubmit={handleMeasure} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={nameA}
              onChange={(e) => setNameA(e.target.value)}
              placeholder="Tên người thứ nhất..."
              maxLength={32}
              className="rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 px-4 py-2.5 text-sm font-semibold focus:outline-none focus:border-[var(--tbgm-primary)]"
            />
            <input
              type="text"
              value={nameB}
              onChange={(e) => setNameB(e.target.value)}
              placeholder="Tên người thứ hai..."
              maxLength={32}
              className="rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 px-4 py-2.5 text-sm font-semibold focus:outline-none focus:border-[var(--tbgm-primary)]"
            />
          </div>
          <button
            type="submit"
            disabled={!nameA.trim() || !nameB.trim()}
            className="w-full py-2.5 px-5 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Heart className="w-4 h-4" /> Đo Độ Hợp Đôi Ngay
          </button>
        </form>

        {result && (
          <div className="rounded-3xl bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 dark:from-rose-950/40 dark:to-purple-950/40 border border-rose-200 dark:border-rose-800 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-bold">
                {result.nameA} 💗 {result.nameB}
              </div>
              <div className="font-display font-extrabold text-3xl text-[var(--tbgm-primary)] font-mono-num">
                {result.score}%
              </div>
            </div>
            <div className="h-3 rounded-full bg-white/80 dark:bg-black/30 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-400 via-rose-500 to-purple-500 transition-all duration-500"
                style={{ width: `${result.score}%` }}
              />
            </div>
            <div className="text-base font-display font-bold text-[var(--tbgm-text)]">
              {result.tier.title}
            </div>
            <div className="text-xs text-[var(--tbgm-muted)]">
              Biệt danh đôi: <strong className="text-[var(--tbgm-text)]">{result.tier.nickname}</strong>
            </div>
            <p className="text-xs leading-relaxed text-[var(--tbgm-text)]">
              Gợi ý buổi hẹn: {result.tier.dateIdea}
            </p>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 space-y-4">
        <h3 className="font-display font-bold text-lg">Lịch Sử Đo ({data.loveMatches.length})</h3>
        {data.loveMatches.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">
            Hãy thử ghép đôi hai cái tên dễ thương xem độ hợp cao cỡ nào nhé 💘
          </p>
        ) : (
          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {data.loveMatches.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-[var(--tbgm-border)] p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">
                    {m.nameA} 💗 {m.nameB}
                  </div>
                  <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                    {m.title} · {m.createdAt}
                  </div>
                </div>
                <span className="font-mono-num text-sm font-extrabold text-[var(--tbgm-primary)] shrink-0">
                  {m.score}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   8. Bảng Bóp Bong Bóng Pop-It & Bé Mochi Núng Nính
   ========================================================================= */
const POP_COLORS = ['#fda4af', '#fdba74', '#fde047', '#86efac', '#c4b5fd'];
const POP_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0];

export const PopItMochiView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [popped, setPopped] = useState<boolean[]>(() => Array(25).fill(false));
  const [squishing, setSquishing] = useState(false);

  const handlePop = (idx: number) => {
    const row = Math.floor(idx / 5);
    bakeryAudio.playChime(POP_NOTES[row] + (idx % 5) * 28);
    const next = [...popped];
    next[idx] = !next[idx];
    const allDown = next.every(Boolean);
    setPopped(next);
    if (allDown) {
      bakeryAudio.playSparkleMagicChime();
      onReward(160, 16, '🫧 Đã bóp sạch bảng Pop-It 25 nút! +Quà xả stress ✨');
      window.setTimeout(() => setPopped(Array(25).fill(false)), 480);
    }
    updateData((prev) => ({ ...prev, totalPops: prev.totalPops + 1 }));
  };

  const handleSquishMochi = () => {
    setSquishing(true);
    bakeryAudio.playChime(659.25);
    const nextSquishes = data.mochiSquishes + 1;
    updateData((prev) => ({ ...prev, mochiSquishes: prev.mochiSquishes + 1 }));
    if (nextSquishes % 15 === 0) {
      onReward(130, 12, '🍡 Bé Mochi thích lắm, tặng bạn thêm quà ngọt nè!');
    }
    window.setTimeout(() => setSquishing(false), 180);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* 5x5 Rainbow Pop-It Board */}
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl">Bảng Pop-It Cầu Vồng 25 Nút</h2>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Bóp hết 25 bong bóng để tự động lật bảng mới và nhận thưởng ngọt!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPopped(Array(25).fill(false))}
            className="px-3 py-1.5 rounded-full border border-[var(--tbgm-border)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Lật bảng
          </button>
        </div>

        <div className="max-w-sm mx-auto rounded-3xl p-4 bg-white/80 dark:bg-black/25 border border-[var(--tbgm-border)] grid grid-cols-5 gap-3">
          {popped.map((isDown, idx) => {
            const row = Math.floor(idx / 5);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePop(idx)}
                aria-label={`Nút Pop-It số ${idx + 1}`}
                className={`aspect-square rounded-full border-2 border-white/80 cursor-pointer transition-transform duration-150 ${
                  isDown
                    ? 'scale-90 shadow-inner opacity-65'
                    : 'shadow-md hover:scale-105'
                }`}
                style={{ backgroundColor: POP_COLORS[row] }}
              />
            );
          })}
        </div>
        <div className="text-center text-xs font-mono-num text-[var(--tbgm-muted)]">
          Tổng số lần bóp: <strong className="text-[var(--tbgm-text)]">{data.totalPops.toLocaleString('vi-VN')}</strong>
        </div>
      </div>

      {/* Squishy Mochi Bunny */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center justify-center text-center gap-4">
        <h3 className="font-display font-bold text-lg">Bé Thỏ Mochi Núng Nính</h3>
        <p className="text-xs text-[var(--tbgm-muted)]">
          Chạm nắn bé Mochi bất cứ lúc nào thấy căng thẳng nha!
        </p>
        <button
          type="button"
          onClick={handleSquishMochi}
          aria-label="Nắn bé thỏ Mochi"
          className="cursor-pointer focus:outline-none p-4"
        >
          <div
            className={`w-40 h-32 rounded-[55%_55%_46%_46%] bg-gradient-to-b from-white via-pink-50 to-pink-100 border-2 border-pink-300 shadow-md flex flex-col items-center justify-center gap-1 transition-transform duration-150 ${
              squishing ? 'scale-x-125 scale-y-75' : 'hover:scale-105'
            }`}
          >
            <div className="flex items-center gap-6">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="flex items-center gap-8 -mt-0.5">
              <span className="w-4 h-2 rounded-full bg-rose-300/80" />
              <span className="text-xs font-bold text-slate-700">ω</span>
              <span className="w-4 h-2 rounded-full bg-rose-300/80" />
            </div>
          </div>
        </button>
        <div className="text-xs font-mono-num text-[var(--tbgm-muted)]">
          Đã nắn bé Mochi: <strong className="text-[var(--tbgm-primary)]">{data.mochiSquishes} lần</strong>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   9. Lật Thẻ Ký Ức Tiệm Bánh (Sweet Memory Match Game)
   ========================================================================= */
interface MemoryCard {
  uid: number;
  symbolId: string;
  emoji: string;
  label: string;
  matched: boolean;
}

function createMemoryDeck(): MemoryCard[] {
  const doubled = [...MEMORY_CARD_SYMBOLS, ...MEMORY_CARD_SYMBOLS];
  return doubled
    .sort(() => Math.random() - 0.5)
    .map((sym, idx) => ({
      uid: idx,
      symbolId: sym.id,
      emoji: sym.emoji,
      label: sym.label,
      matched: false,
    }));
}

export const SweetMemoryGameView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [deck, setDeck] = useState<MemoryCard[]>(createMemoryDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);

  const resetGame = () => {
    setDeck(createMemoryDeck());
    setFlipped([]);
    setMoves(0);
    setLocked(false);
    setWon(false);
  };

  const handleFlip = (index: number) => {
    if (locked || won) return;
    if (flipped.includes(index) || deck[index].matched) return;
    bakeryAudio.playChime(700 + (index % 6) * 40);
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      if (deck[firstIdx].symbolId === deck[secondIdx].symbolId) {
        const updated = deck.map((c, i) =>
          i === firstIdx || i === secondIdx ? { ...c, matched: true } : c
        );
        setDeck(updated);
        setFlipped([]);
        bakeryAudio.playChime(1046.5);
        if (updated.every((c) => c.matched)) {
          const finalMoves = moves + 1;
          setWon(true);
          bakeryAudio.playSparkleMagicChime();
          updateData((prev) => ({
            ...prev,
            bestMemoryMoves:
              prev.bestMemoryMoves === null
                ? finalMoves
                : Math.min(prev.bestMemoryMoves, finalMoves),
          }));
          onReward(260, 24, `🃏 Hoàn thành Lật Thẻ Tiệm Bánh sau ${finalMoves} lượt!`);
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  const matchedPairs = useMemo(() => deck.filter((c) => c.matched).length / 2, [deck]);

  return (
    <div className="bakery-card rounded-3xl p-6 space-y-5 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl">Lật Thẻ Ký Ức Tiệm Bánh</h2>
          <div className="text-xs text-[var(--tbgm-muted)] font-mono-num">
            Đã ghép: {matchedPairs}/8 cặp · Số lượt: {moves}
            {data.bestMemoryMoves !== null ? ` · Kỷ lục: ${data.bestMemoryMoves} lượt` : ''}
          </div>
        </div>
        <button
          type="button"
          onClick={resetGame}
          className="px-4 py-2 rounded-full border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Chơi ván mới
        </button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {deck.map((card, idx) => {
          const isOpen = card.matched || flipped.includes(idx);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`tbgm-sweet-dust-card aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-transform duration-200 ${
                card.matched
                  ? 'border-emerald-300 bg-emerald-50/85 dark:bg-emerald-950/35'
                  : isOpen
                    ? 'border-[var(--tbgm-primary)] bg-white dark:bg-black/35 scale-102'
                    : 'border-rose-200 dark:border-purple-800 bg-gradient-to-br from-rose-100 via-pink-100 to-purple-100 dark:from-purple-950/60 dark:to-rose-950/60 hover:scale-103'
              }`}
            >
              <SweetFairyDust compact />
              {isOpen ? (
                <>
                  <span className="relative z-10 text-3xl sm:text-4xl leading-none">{card.emoji}</span>
                  <span className="relative z-10 text-[10px] font-bold text-[var(--tbgm-muted)] hidden sm:inline">
                    {card.label}
                  </span>
                </>
              ) : (
                <span className="relative z-10 text-2xl opacity-75">🎀</span>
              )}
            </button>
          );
        })}
      </div>

      {won && (
        <div className="rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-100">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>Xuất sắc! Bạn đã tìm hết 8 cặp bánh ngọt trong {moves} lượt!</span>
          </div>
          <button
            type="button"
            onClick={resetGame}
            className="px-4 py-2 rounded-full bakery-btn-primary text-xs font-bold cursor-pointer"
          >
            Chơi tiếp
          </button>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   10. Vòng Quay "Hôm Nay Chọn Gì / Ăn Gì?" (Sweet Decision Wheel)
   ========================================================================= */
const WHEEL_COLORS = ['#fda4af', '#fbcfe8', '#e9d5ff', '#bae6fd', '#bbf7d0', '#fef08a', '#fed7aa', '#f5d0fe'];

export const SweetDecisionWheelView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [presetKey, setPresetKey] = useState<'food' | 'activity' | 'compliment' | 'custom'>('food');
  const [newOption, setNewOption] = useState('');
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const items = useMemo(() => {
    if (presetKey === 'custom') {
      return data.customWheelItems.length >= 2
        ? data.customWheelItems
        : ['Nghỉ ngơi 15p 🌸', 'Uống trà sữa 🧋', 'Nghe nhạc êm 🎵', 'Ăn bánh ngọt 🍰'];
    }
    return DECISION_WHEEL_PRESETS[presetKey].items;
  }, [presetKey, data.customWheelItems]);

  useEffect(() => {
    setWinner(null);
  }, [presetKey]);

  const handleSpin = () => {
    if (spinning || items.length < 2) return;
    setSpinning(true);
    setWinner(null);
    bakeryAudio.playChime(784);
    const chosenIdx = Math.floor(Math.random() * items.length);
    const sliceDeg = 360 / items.length;
    const targetOffset = 360 - (chosenIdx * sliceDeg + sliceDeg / 2);
    const extraSpins = 360 * 5;
    const nextRot = rotation - (rotation % 360) + extraSpins + targetOffset;
    setRotation(nextRot);

    window.setTimeout(() => {
      setSpinning(false);
      setWinner(items[chosenIdx]);
      bakeryAudio.playSparkleMagicChime();
      onReward(130, 12, `🎡 Vòng quay đã chọn: ${items[chosenIdx]}!`);
    }, 2900);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newOption.trim();
    if (!trimmed) return;
    updateData((prev) => ({
      ...prev,
      customWheelItems: [...prev.customWheelItems, trimmed].slice(0, 12),
    }));
    setNewOption('');
    setPresetKey('custom');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 flex flex-col items-center gap-5">
        <div className="flex flex-wrap justify-center gap-2">
          {(['food', 'activity', 'compliment'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setPresetKey(k)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold border cursor-pointer ${
                presetKey === k
                  ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40 text-[var(--tbgm-primary)]'
                  : 'border-[var(--tbgm-border)]'
              }`}
            >
              {DECISION_WHEEL_PRESETS[k].emoji} {DECISION_WHEEL_PRESETS[k].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPresetKey('custom')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold border cursor-pointer ${
              presetKey === 'custom'
                ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40 text-[var(--tbgm-primary)]'
                : 'border-[var(--tbgm-border)]'
            }`}
          >
            ✨ Ô tự tạo ({data.customWheelItems.length})
          </button>
        </div>

        {/* Spinning SVG Wheel */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
          {/* Pointer triangle */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 text-rose-500 text-2xl leading-none drop-shadow-xs">
            ▼
          </div>
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full drop-shadow-md"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 2.9s cubic-bezier(0.16, 1, 0.24, 1)' : 'none',
            }}
          >
            {items.map((label, idx) => {
              const slice = 360 / items.length;
              const startRad = ((idx * slice - 90) * Math.PI) / 180;
              const endRad = (((idx + 1) * slice - 90) * Math.PI) / 180;
              const x1 = 100 + 94 * Math.cos(startRad);
              const y1 = 100 + 94 * Math.sin(startRad);
              const x2 = 100 + 94 * Math.cos(endRad);
              const y2 = 100 + 94 * Math.sin(endRad);
              const largeArc = slice > 180 ? 1 : 0;
              const midAngle = idx * slice + slice / 2 - 90;
              const tx = 100 + 58 * Math.cos((midAngle * Math.PI) / 180);
              const ty = 100 + 58 * Math.sin((midAngle * Math.PI) / 180);
              const shortLabel = label.length > 13 ? `${label.slice(0, 12)}…` : label;

              return (
                <g key={idx}>
                  <path
                    d={`M 100 100 L ${x1.toFixed(2)} ${y1.toFixed(2)} A 94 94 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`}
                    fill={WHEEL_COLORS[idx % WHEEL_COLORS.length]}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midAngle}, ${tx}, ${ty})`}
                    fontSize="7.5"
                    fontWeight="700"
                    fill="#1e1b4b"
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="16" fill="#ffffff" stroke="#ec4899" strokeWidth="3" />
          </svg>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning}
          className="px-7 py-2.5 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-55"
        >
          <Sparkles className="w-4 h-4" />
          <span>{spinning ? 'Đang quay...' : 'Quay Ngay!'}</span>
        </button>

        {winner && (
          <div className="w-full rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 text-center">
            <div className="text-xs text-[var(--tbgm-muted)]">Kết quả dành cho bạn</div>
            <div className="font-display font-bold text-lg text-[var(--tbgm-primary)] mt-0.5">
              {winner}
            </div>
          </div>
        )}
      </div>

      {/* Custom Wheel Builder */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 space-y-4">
        <h3 className="font-display font-bold text-lg">Tự Thêm Lựa Chọn Riêng</h3>
        <form onSubmit={handleAddCustom} className="flex gap-2">
          <input
            type="text"
            value={newOption}
            onChange={(e) => setNewOption(e.target.value)}
            maxLength={32}
            placeholder="Ví dụ: Đi ăn kem dâu..."
            className="flex-1 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 px-3.5 py-2 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
          />
          <button
            type="submit"
            disabled={!newOption.trim()}
            className="px-4 py-2 rounded-2xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Thêm
          </button>
        </form>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {items.map((opt, idx) => (
            <div
              key={`${opt}-${idx}`}
              className="rounded-xl border border-[var(--tbgm-border)] px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2"
            >
              <span className="truncate">{opt}</span>
              {presetKey === 'custom' && data.customWheelItems.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      customWheelItems: prev.customWheelItems.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Xóa lựa chọn"
                  className="text-[var(--tbgm-muted)] hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
