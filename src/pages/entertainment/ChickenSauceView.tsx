import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Check, Flame, RotateCcw, Sparkles, UtensilsCrossed } from 'lucide-react';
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

interface ChickenSauceViewProps {
  location: EntertainmentLocation;
  HeaderBar: React.ReactNode;
}

interface SauceBaseOption {
  id: string;
  name: string;
  emoji: string;
  swatch: string;
  profile: string;
  baseCoins: number;
}

interface SauceSpiceOption {
  id: string;
  name: string;
  emoji: string;
  boostCoins: number;
  note: string;
}

interface HeatPreset {
  id: 'low' | 'medium' | 'high';
  label: string;
  emoji: string;
  desc: string;
  speedMs: number;
  sweetMin: number;
  sweetMax: number;
}

interface CraftedSauceRecord {
  id: string;
  title: string;
  baseId: string;
  emoji: string;
  stars: number;
  spices: string[];
  createdAt: number;
}

interface SauceLocalState {
  craftedCount: number;
  unlockedBaseIds: string[];
  history: CraftedSauceRecord[];
}

const SAUCE_STORAGE_KEY = 'tbgm_chicken_sauce_lab_v1';

const SAUCE_BASES: SauceBaseOption[] = [
  {
    id: 'crystal-honey',
    name: 'Mật Ong Hoa Đậu Biếc Pha Lê',
    emoji: '🍯',
    swatch: '#bae6fd',
    profile: 'Ngọt thanh dịu nhẹ, ánh xanh pha lê lấp lánh.',
    baseCoins: 175,
  },
  {
    id: 'garlic-butter',
    name: 'Bơ Pháp Tỏi Phi Kem Sữa',
    emoji: '🧈',
    swatch: '#fef08a',
    profile: 'Béo thơm nức mũi, quét lên da gà bóng mượt.',
    baseCoins: 185,
  },
  {
    id: 'snow-cheese',
    name: 'Phô Mai Cheddar Tuyết Kéo Sợi',
    emoji: '🧀',
    swatch: '#fde047',
    profile: 'Mặn béo đậm đà, chấm đùi gà giòn hết sảy.',
    baseCoins: 195,
  },
  {
    id: 'seoul-spicy',
    name: 'Tương Ớt Gochujang Cay Ngọt',
    emoji: '🌶️',
    swatch: '#fecaca',
    profile: 'Cay ấm tê đầu lưỡi, hậu ngọt nước lê tươi.',
    baseCoins: 200,
  },
  {
    id: 'salted-egg',
    name: 'Trứng Muối Cát Hoàng Kim',
    emoji: '🥚',
    swatch: '#fed7aa',
    profile: 'Sánh mịn béo bùi tan ngay khi vừa chạm lưỡi.',
    baseCoins: 210,
  },
  {
    id: 'yuzu-mint',
    name: 'Cam Yuzu Bạc Hà Mát Lạnh',
    emoji: '🍊',
    swatch: '#bbf7d0',
    profile: 'Chua ngọt giải ngấy cực đỉnh, hương thơm thanh tao.',
    baseCoins: 190,
  },
  {
    id: 'black-garlic-soy',
    name: 'Xì Dầu Ủ Gỗ & Tỏi Đen Mật Mía',
    emoji: '🧄',
    swatch: '#e5e7eb',
    profile: 'Vị umami mặn ngọt quyến rũ chuẩn tiệm đêm.',
    baseCoins: 195,
  },
  {
    id: 'midnight-berry',
    name: 'Sốt Dâu Tằm Huyết Nguyệt 00:00',
    emoji: '🫐',
    swatch: '#e9d5ff',
    profile: 'Chua cay huyền bí dành riêng cho khách đêm 00:00.',
    baseCoins: 225,
  },
];

const SAUCE_SPICES: SauceSpiceOption[] = [
  { id: 'sp-fried-garlic', name: 'Tỏi phi giòn rụm', emoji: '🧄', boostCoins: 25, note: 'thơm nức' },
  { id: 'sp-wild-honey', name: 'Mật ong rừng', emoji: '🍯', boostCoins: 30, note: 'óng ánh' },
  { id: 'sp-curry-leaf', name: 'Lá cà ri chiên giòn', emoji: '🌿', boostCoins: 28, note: 'dậy hương' },
  { id: 'sp-chili-flakes', name: 'Ớt bột Hàn Quốc', emoji: '🌶️', boostCoins: 24, note: 'cay nồng' },
  { id: 'sp-sesame', name: 'Mè trắng rang vàng', emoji: '🌾', boostCoins: 20, note: 'bùi béo' },
  { id: 'sp-cream', name: 'Kem tươi Whipping', emoji: '🥛', boostCoins: 30, note: 'sánh mịn' },
  { id: 'sp-lemon-zest', name: 'Vỏ chanh vàng bào', emoji: '🍋', boostCoins: 22, note: 'thanh mát' },
  { id: 'sp-crystal-sugar', name: 'Đường pha lê lấp lánh', emoji: '💎', boostCoins: 35, note: 'lấp lánh' },
];

const HEAT_PRESETS: HeatPreset[] = [
  {
    id: 'low',
    label: 'Lửa Liu Riu Êm Ái',
    emoji: '🕯️',
    desc: 'Cô đặc chậm rãi, dễ canh điểm vàng (55%–85%)',
    speedMs: 3600,
    sweetMin: 55,
    sweetMax: 85,
  },
  {
    id: 'medium',
    label: 'Lửa Vừa Đều Tay',
    emoji: '🔥',
    desc: 'Sôi lăn tăn chuẩn vị bếp trưởng (60%–82%)',
    speedMs: 2900,
    sweetMin: 60,
    sweetMax: 82,
  },
  {
    id: 'high',
    label: 'Lửa Lớn Xèo Xèo',
    emoji: '⚡',
    desc: 'Sôi bùng nhanh, thưởng nhiều nhất nếu canh chuẩn (65%–80%)',
    speedMs: 2300,
    sweetMin: 65,
    sweetMax: 80,
  },
];

function loadSauceState(): SauceLocalState {
  try {
    const raw = localStorage.getItem(SAUCE_STORAGE_KEY);
    if (!raw) return { craftedCount: 0, unlockedBaseIds: [], history: [] };
    const parsed = JSON.parse(raw) as Partial<SauceLocalState>;
    return {
      craftedCount: typeof parsed.craftedCount === 'number' ? parsed.craftedCount : 0,
      unlockedBaseIds: Array.isArray(parsed.unlockedBaseIds) ? parsed.unlockedBaseIds : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 12) : [],
    };
  } catch {
    return { craftedCount: 0, unlockedBaseIds: [], history: [] };
  }
}

export const ChickenSauceView: React.FC<ChickenSauceViewProps> = ({ HeaderBar }) => {
  const { entertainment, rewardActivity } = useBakery();

  const [sauceState, setSauceState] = useState<SauceLocalState>(() => loadSauceState());
  const [selectedBaseId, setSelectedBaseId] = useState<string>(SAUCE_BASES[0].id);
  const [selectedSpices, setSelectedSpices] = useState<string[]>(['sp-wild-honey', 'sp-fried-garlic']);
  const [heatId, setHeatId] = useState<HeatPreset['id']>('medium');

  const [simmering, setSimmering] = useState(false);
  const [simmerPct, setSimmerPct] = useState(0);
  const [stirCount, setStirCount] = useState(0);
  const [resultBanner, setResultBanner] = useState<{
    title: string;
    stars: number;
    desc: string;
    dream: number;
    candy: number;
    star: number;
  } | null>(null);

  const rafRef = useRef<number | null>(null);

  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandy = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStar = useMemo(() => getTotalStarCount(entertainment), [entertainment]);

  const activeBase = SAUCE_BASES.find((b) => b.id === selectedBaseId) || SAUCE_BASES[0];
  const activeHeat = HEAT_PRESETS.find((h) => h.id === heatId) || HEAT_PRESETS[1];
  const activeSpiceObjs = SAUCE_SPICES.filter((s) => selectedSpices.includes(s.id));

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const toggleSpice = (id: string) => {
    if (simmering) return;
    setSelectedSpices((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const finishSimmering = (finalPct: number) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setSimmering(false);

    const inSweet = finalPct >= activeHeat.sweetMin && finalPct <= activeHeat.sweetMax;
    const stars = inSweet ? (stirCount >= 2 ? 5 : 4) : finalPct < activeHeat.sweetMin ? 3 : 2;
    const spiceBonus = activeSpiceObjs.reduce((s, x) => s + x.boostCoins, 0);
    const totalCoins = Math.round((activeBase.baseCoins + spiceBonus) * (stars >= 5 ? 1.35 : stars >= 4 ? 1.15 : 0.85));

    const earned = rewardActivity({
      locationId: 'nau-sot-ga-ran',
      coins: totalCoins,
      exp: 42 + stars * 8,
      spiritExp: 18,
      toastText: `${activeBase.emoji} Ra lò Hũ Sốt ${activeBase.name} (${stars}⭐)! Đã cộng Dream · Candy · Star!`,
    });

    if (stars >= 4) {
      bakeryAudio.playChime();
      triggerSparkleMagicBurst();
    }

    const spiceNames = activeSpiceObjs.map((s) => s.name);
    const record: CraftedSauceRecord = {
      id: `sauce-${Date.now()}`,
      title: `${activeBase.name}${spiceNames.length > 0 ? ` + ${spiceNames[0]}` : ''}`,
      baseId: activeBase.id,
      emoji: activeBase.emoji,
      stars,
      spices: spiceNames,
      createdAt: Date.now(),
    };

    setSauceState((prev) => {
      const unlocked = prev.unlockedBaseIds.includes(activeBase.id)
        ? prev.unlockedBaseIds
        : [...prev.unlockedBaseIds, activeBase.id];
      const next: SauceLocalState = {
        craftedCount: prev.craftedCount + 1,
        unlockedBaseIds: unlocked,
        history: [record, ...prev.history].slice(0, 12),
      };
      try {
        localStorage.setItem(SAUCE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });

    setResultBanner({
      title:
        stars === 5
          ? `🌟 HOÀN HẢO 5 SAO! Hũ Sốt ${activeBase.name} sánh mịn lấp lánh!`
          : stars === 4
            ? `✨ TUYỆT NGON 4 SAO! Sốt ${activeBase.name} thơm nức mũi!`
            : finalPct < activeHeat.sweetMin
              ? `🥄 Tắt bếp hơi sớm (${stars}⭐) — Sốt còn hơi loãng nhẹ nhưng vẫn rất thơm!`
              : `🔥 Hơi quá lửa một nhịp (${stars}⭐) — Sốt cô đặc đậm vị caramel!`,
      stars,
      desc: activeBase.profile,
      dream: earned.dreamTotal,
      candy: earned.candyTotal,
      star: earned.starTotal,
    });
  };

  const startSimmering = () => {
    if (simmering) return;
    setResultBanner(null);
    setStirCount(0);
    setSimmerPct(0);
    setSimmering(true);
    bakeryAudio.playChime();

    const startTs = performance.now();
    const tick = (now: number) => {
      const pct = Math.min(100, ((now - startTs) / activeHeat.speedMs) * 100);
      setSimmerPct(pct);
      if (pct >= 100) {
        finishSimmering(100);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <div className="space-y-6 pb-20 tbgm-permanent-black">
      {HeaderBar}

      {/* Top Live 3-Currency & Collection Summary */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-amber-300">
        <div className="rounded-2xl bg-white/92 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-sky-50 border border-sky-300 text-xs font-extrabold font-mono-num">
              <KonpeitoIcon size="xs" />
              <span>Dream: {totalDream.toLocaleString('vi-VN')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-pink-50 border border-pink-300 text-xs font-extrabold font-mono-num">
              <CandyIcon size="xs" />
              <span>Candy: {totalCandy.toLocaleString('vi-VN')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs font-extrabold font-mono-num">
              <StarIcon size="xs" />
              <span>Star: {totalStar.toLocaleString('vi-VN')}</span>
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-extrabold">
            <span>🍯 Đã nấu: {sauceState.craftedCount} hũ</span>
            <span>·</span>
            <span>📖 Bộ sưu tập: {sauceState.unlockedBaseIds.length}/{SAUCE_BASES.length} vị</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Interactive Simmering Pot Stage */}
        <section className="lg:col-span-5 bakery-card rounded-3xl p-4 sm:p-5 border-2 border-sky-300">
          <div className="h-full rounded-2xl bg-white/92 border border-sky-200 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="text-center space-y-1">
              <h2 className="font-display font-extrabold text-xl">🍯 Nồi Nấu Sốt Gà Rán</h2>
              <p className="text-xs font-semibold">
                Bấm Nấu Sốt, khuấy đều vài nhịp rồi Tắt Bếp đúng vùng Sánh Mịn 5⭐ để nhận Dream · Candy · Star!
              </p>
            </div>

            {/* Simmering Pot Visual */}
            <div className="rounded-3xl p-6 bg-gradient-to-b from-amber-50 via-white to-sky-50 border-2 border-amber-300 text-center space-y-4">
              <div className="relative h-32 flex items-center justify-center">
                {simmering && (
                  <>
                    <span className="absolute top-2 left-1/3 w-3.5 h-3.5 rounded-full bg-amber-300 border border-white tbgm-cook-bubble-1" />
                    <span className="absolute top-3 right-1/3 w-4 h-4 rounded-full bg-sky-300 border border-white tbgm-cook-bubble-2" />
                    <span className="absolute top-1 left-1/2 -translate-x-1/2 text-lg tbgm-cook-float-1">✨</span>
                  </>
                )}
                <div
                  className={`w-28 h-28 rounded-[2rem] border-4 border-amber-400 flex flex-col items-center justify-center shadow-md ${
                    simmering ? 'tbgm-cook-bounce' : ''
                  }`}
                  style={{ backgroundColor: activeBase.swatch }}
                >
                  <span className="text-4xl leading-none">{activeBase.emoji}</span>
                  <div className="mt-1 flex items-center gap-1 text-[11px] font-black">
                    <span>{simmering ? '•̀ᴗ•́' : '◕‿◕'}</span>
                  </div>
                </div>
              </div>

              <div className="text-xs font-extrabold">
                Công thức: {activeBase.name}
                {activeSpiceObjs.length > 0 && ` + ${activeSpiceObjs.map((s) => s.emoji).join(' ')}`}
              </div>

              {/* Simmer Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-extrabold">
                  <span>Độ sánh mịn</span>
                  <span className="font-mono-num">
                    Vùng 5⭐: {activeHeat.sweetMin}% – {activeHeat.sweetMax}% · Khuấy: {stirCount}
                  </span>
                </div>
                <div className="relative h-5 rounded-full bg-slate-200 overflow-hidden border border-amber-400">
                  <div
                    className="absolute inset-y-0 bg-amber-300/90"
                    style={{
                      left: `${activeHeat.sweetMin}%`,
                      width: `${activeHeat.sweetMax - activeHeat.sweetMin}%`,
                    }}
                  />
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 via-amber-500 to-rose-500"
                    style={{ width: `${simmerPct}%` }}
                  />
                </div>
              </div>

              {!simmering ? (
                <button
                  type="button"
                  onClick={startSimmering}
                  className="w-full min-h-[44px] rounded-2xl text-sm font-extrabold bg-gradient-to-r from-amber-200 via-orange-200 to-rose-200 border-2 border-amber-500 hover:brightness-95 shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  <span>Bật Bếp Nấu Sốt Gà Rán!</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStirCount((c) => c + 1);
                      bakeryAudio.playChime();
                    }}
                    className="min-h-[44px] rounded-2xl text-xs sm:text-sm font-extrabold bg-sky-200 border-2 border-sky-500 hover:brightness-95 cursor-pointer"
                  >
                    🥄 Khuấy Đều ({stirCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => finishSimmering(simmerPct)}
                    className="min-h-[44px] rounded-2xl text-xs sm:text-sm font-extrabold bg-emerald-200 border-2 border-emerald-600 hover:brightness-95 cursor-pointer"
                  >
                    ✨ Tắt Bếp ({Math.round(simmerPct)}%)
                  </button>
                </div>
              )}

              {resultBanner && (
                <div className="rounded-2xl p-3.5 bg-white border-2 border-amber-400 text-left space-y-2">
                  <div className="font-extrabold text-xs sm:text-sm">{resultBanner.title}</div>
                  <p className="text-xs font-medium">{resultBanner.desc}</p>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold font-mono-num">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-100 border border-sky-300">
                      <KonpeitoIcon size="xs" /> +{resultBanner.dream.toLocaleString('vi-VN')}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-pink-100 border border-pink-300">
                      <CandyIcon size="xs" /> +{resultBanner.candy.toLocaleString('vi-VN')}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-100 border border-amber-300">
                      <StarIcon size="xs" /> +{resultBanner.star.toLocaleString('vi-VN')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right: Base Sauce + Aromatics + Heat */}
        <section className="lg:col-span-7 bakery-card rounded-3xl p-4 sm:p-5 border-2 border-sky-300">
          <div className="rounded-2xl bg-white/92 border border-sky-200 p-4 sm:p-5 space-y-5">
            <div className="space-y-2">
              <h3 className="font-display font-extrabold text-sm">1. Chọn Cốt Sốt Gà Rán (8 Vị Đặc Sản)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SAUCE_BASES.map((base) => {
                  const picked = selectedBaseId === base.id;
                  const unlocked = sauceState.unlockedBaseIds.includes(base.id);
                  return (
                    <button
                      key={base.id}
                      type="button"
                      disabled={simmering}
                      onClick={() => setSelectedBaseId(base.id)}
                      className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                        picked ? 'bg-amber-100 border-2 border-amber-500' : 'bg-white border-sky-300 hover:bg-sky-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-xs">
                          {base.emoji} {base.name}
                        </span>
                        {unlocked && <Award className="w-3.5 h-3.5 shrink-0" />}
                      </div>
                      <div className="text-[11px] font-medium mt-0.5">{base.profile}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-extrabold text-sm">
                  2. Gia Vị &amp; Topping Bí Truyền ({selectedSpices.length}/3)
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedSpices([])}
                  className="text-[11px] font-extrabold underline cursor-pointer"
                >
                  Bỏ chọn hết
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SAUCE_SPICES.map((sp) => {
                  const picked = selectedSpices.includes(sp.id);
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      disabled={simmering}
                      onClick={() => toggleSpice(sp.id)}
                      className={`p-2.5 rounded-2xl border text-left text-xs font-extrabold cursor-pointer ${
                        picked ? 'bg-sky-100 border-2 border-sky-600' : 'bg-white border-sky-300 hover:bg-sky-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg">{sp.emoji}</span>
                        {picked && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <div className="mt-1 truncate">{sp.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-display font-extrabold text-sm">3. Chọn Mức Lửa Cô Sốt</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {HEAT_PRESETS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    disabled={simmering}
                    onClick={() => setHeatId(h.id)}
                    className={`p-3 rounded-2xl border text-left cursor-pointer ${
                      heatId === h.id
                        ? 'bg-rose-100 border-2 border-rose-500'
                        : 'bg-white border-sky-300 hover:bg-rose-50'
                    }`}
                  >
                    <div className="font-extrabold text-xs">
                      {h.emoji} {h.label}
                    </div>
                    <div className="text-[11px] font-medium mt-0.5">{h.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Sauces History */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 border border-sky-300">
        <div className="rounded-2xl bg-white/92 border border-sky-200 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-base flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4" />
              <span>🍯 Kệ Lưu Trữ Sốt Gà Rán Vừa Nấu ({sauceState.history.length})</span>
            </h3>
            {resultBanner && (
              <button
                type="button"
                onClick={startSimmering}
                className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-400 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Nấu mẻ mới</span>
              </button>
            )}
          </div>
          {sauceState.history.length === 0 ? (
            <p className="text-xs font-semibold">
              Chưa có hũ sốt nào trên kệ — hãy chọn cốt sốt &amp; gia vị để nấu mẻ sốt gà rán đầu tiên nha anh!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {sauceState.history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl p-3 bg-amber-50/75 border border-amber-300 flex items-center gap-3"
                >
                  <span className="text-2xl shrink-0">{item.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-xs truncate">{item.title}</div>
                    <div className="text-[11px] font-bold">
                      {'⭐'.repeat(item.stars)} · {item.spices.join(', ') || 'Nguyên bản'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
