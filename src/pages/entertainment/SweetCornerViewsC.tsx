import React, { useEffect, useRef, useState } from 'react';
import {
  Coffee,
  Flower2,
  Gift,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  COZY_HUG_WHISPERS,
  GACHA_CHARMS,
  MOOD_FLOWERS,
  TEA_ADDONS,
  TEA_BASES,
  TEA_BLESSINGS,
  type GachaCharm,
} from '../../data/sweetCornerData';
import { bakeryAudio } from '../../utils/helpers';
import type { SweetViewProps } from './sweetCornerStore';

/* =========================================================================
   11. Nhật Ký Hoa Cảm Xúc (Mood Flower Garden)
   ========================================================================= */
export const MoodFlowerGardenView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [selectedMoodId, setSelectedMoodId] = useState<(typeof MOOD_FLOWERS)[number]['id']>('happy');
  const [note, setNote] = useState('');
  const [comfortMsg, setComfortMsg] = useState<string | null>(null);
  const currentMood = MOOD_FLOWERS.find((m) => m.id === selectedMoodId) || MOOD_FLOWERS[0];

  const handlePlantMood = (e: React.FormEvent) => {
    e.preventDefault();
    updateData((prev) => ({
      ...prev,
      moodFlowers: [
        {
          id: `mf-${Date.now()}`,
          moodId: selectedMoodId,
          note: note.trim() || `Hôm nay cảm thấy ${currentMood.mood.toLowerCase()}.`,
          createdAt: new Date().toLocaleDateString('vi-VN'),
        },
        ...prev.moodFlowers,
      ].slice(0, 40),
    }));
    setNote('');
    setComfortMsg(currentMood.comfort);
    bakeryAudio.playSparkleMagicChime();
    onReward(155, 14, `🌸 Đã trồng 1 bông ${currentMood.flower} vào Vườn Hoa Cảm Xúc!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form onSubmit={handlePlantMood} className="lg:col-span-6 bakery-card rounded-3xl p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl">Hôm nay trái tim bạn thế nào?</h2>
          <p className="text-xs text-[var(--tbgm-muted)]">
            Chọn tâm trạng để gieo một bông hoa cảm xúc và nhận lời vỗ về dành riêng cho bạn.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MOOD_FLOWERS.map((m) => {
            const active = m.id === selectedMoodId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMoodId(m.id)}
                className={`p-2.5 rounded-2xl border text-center flex flex-col items-center gap-1 cursor-pointer transition-all ${
                  active
                    ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/45 shadow-xs'
                    : 'border-[var(--tbgm-border)] hover:border-rose-300'
                }`}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-[11px] font-bold">{m.mood}</span>
              </button>
            );
          })}
        </div>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          maxLength={180}
          placeholder={`Viết vài dòng tâm sự cùng bông ${currentMood.flower}...`}
          className="w-full rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 px-4 py-3 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
        />

        <button
          type="submit"
          className="w-full py-2.5 px-5 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Flower2 className="w-4 h-4" /> Gieo {currentMood.flower} vào vườn
        </button>

        {comfortMsg && (
          <div className="rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 text-xs leading-relaxed font-medium">
            {currentMood.emoji} {comfortMsg}
          </div>
        )}
      </form>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg">Vườn Hoa Cảm Xúc ({data.moodFlowers.length})</h3>
        </div>
        {data.moodFlowers.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-12 text-center">
            Khu vườn đang chờ bông hoa cảm xúc đầu tiên của bạn nở rộ 🌸
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
            {data.moodFlowers.map((entry) => {
              const meta = MOOD_FLOWERS.find((m) => m.id === entry.moodId) || MOOD_FLOWERS[0];
              return (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-[var(--tbgm-border)] p-3.5 space-y-1.5"
                  style={{ backgroundColor: `${meta.color}55` }}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>
                      {meta.emoji} {meta.mood}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          moodFlowers: prev.moodFlowers.filter((x) => x.id !== entry.id),
                        }))
                      }
                      aria-label="Xóa nhật ký hoa"
                      className="text-[var(--tbgm-muted)] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed">{entry.note}</p>
                  <div className="text-[10px] text-[var(--tbgm-muted)]">
                    {meta.flower} · {entry.createdAt}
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

/* =========================================================================
   12. Đồi Ngắm Mưa Sao Băng (Catch the Shooting Stars Mini-Game)
   ========================================================================= */
interface ShootingStar {
  id: number;
  xPct: number;
  yPct: number;
  gold: boolean;
}

export const MeteorCatcherView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState<ShootingStar[]>([]);
  const [lastRoundScore, setLastRoundScore] = useState<number | null>(null);
  const scoreRef = useRef(0);
  const timeLeftRef = useRef(25);
  const idRef = useRef(1);
  const updateDataRef = useRef(updateData);
  const onRewardRef = useRef(onReward);
  updateDataRef.current = updateData;
  onRewardRef.current = onReward;

  const finishRound = () => {
    setPlaying(false);
    setStars([]);
    const finalScore = scoreRef.current;
    setLastRoundScore(finalScore);
    if (finalScore > 0) {
      updateDataRef.current((prev) => ({
        ...prev,
        bestMeteorScore: Math.max(prev.bestMeteorScore, finalScore),
      }));
      bakeryAudio.playSparkleMagicChime();
      onRewardRef.current(
        150 + finalScore * 12,
        16 + Math.min(20, finalScore),
        `🌠 Đã bắt được ${finalScore} điểm sao băng!`
      );
    }
  };

  useEffect(() => {
    if (!playing) return;
    const countdown = window.setInterval(() => {
      const next = timeLeftRef.current - 1;
      if (next <= 0) {
        timeLeftRef.current = 0;
        setTimeLeft(0);
        window.clearInterval(countdown);
        finishRound();
        return;
      }
      timeLeftRef.current = next;
      setTimeLeft(next);
    }, 1000);

    const spawner = window.setInterval(() => {
      const nextId = idRef.current++;
      const gold = Math.random() < 0.25;
      const newStar: ShootingStar = {
        id: nextId,
        xPct: 10 + Math.random() * 80,
        yPct: 12 + Math.random() * 72,
        gold,
      };
      setStars((prev) => [...prev.slice(-7), newStar]);
      window.setTimeout(() => {
        setStars((prev) => prev.filter((s) => s.id !== nextId));
      }, gold ? 1450 : 1900);
    }, 620);

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(spawner);
    };
  }, [playing]);

  const startRound = () => {
    scoreRef.current = 0;
    timeLeftRef.current = 25;
    setScore(0);
    setTimeLeft(25);
    setLastRoundScore(null);
    setStars([]);
    setPlaying(true);
    bakeryAudio.playChime(880);
  };

  const catchStar = (star: ShootingStar) => {
    const pts = star.gold ? 3 : 1;
    scoreRef.current += pts;
    setScore(scoreRef.current);
    setStars((prev) => prev.filter((s) => s.id !== star.id));
    bakeryAudio.playChime(star.gold ? 1318.51 : 987.77);
  };

  return (
    <div className="bakery-card rounded-3xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl">Đồi Ngắm Mưa Sao Băng</h2>
          <p className="text-xs text-[var(--tbgm-muted)] font-mono-num">
            Điểm: {score} · Thời gian: {timeLeft}s · Kỷ lục: {data.bestMeteorScore} điểm
          </p>
        </div>
        <button
          type="button"
          onClick={playing ? finishRound : startRound}
          className="px-5 py-2 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          {playing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{playing ? 'Dừng lượt' : 'Bắt đầu ngắm sao (25s)'}</span>
        </button>
      </div>

      {/* Night Sky Catching Stage */}
      <div className="relative h-80 rounded-3xl overflow-hidden border border-indigo-400/40 bg-gradient-to-b from-[#170b3b] via-[#2b1463] to-[#4c1d95] select-none">
        {/* Static background starlight */}
        {[12, 26, 44, 62, 78, 89, 18, 52, 71, 35].map((x, idx) => (
          <span
            key={idx}
            className="pointer-events-none absolute w-1 h-1 rounded-full bg-white/60"
            style={{ left: `${x}%`, top: `${(idx * 17 + 8) % 85}%` }}
          />
        ))}

        {!playing ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white gap-3">
            <span className="text-4xl">🌠</span>
            <div className="font-display font-bold text-lg">
              {lastRoundScore !== null
                ? `Lượt vừa rồi bạn gom được ${lastRoundScore} điểm sao băng!`
                : 'Chạm vào sao băng để gom Bụi Sao Ước Nguyện!'}
            </div>
            <p className="text-xs text-purple-100/85 max-w-sm">
              Sao băng thường cộng +1 điểm, sao băng vàng rực rỡ cộng +3 điểm.
            </p>
            <button
              type="button"
              onClick={startRound}
              className="px-6 py-2.5 rounded-full bg-white text-[#3b1d68] font-bold text-xs cursor-pointer hover:bg-pink-50"
            >
              Chơi ngay
            </button>
          </div>
        ) : (
          stars.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => catchStar(st)}
              style={{ left: `${st.xPct}%`, top: `${st.yPct}%` }}
              aria-label="Bắt sao băng"
              className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-125 ${
                st.gold
                  ? 'bg-amber-300/30 ring-2 ring-amber-300 text-2xl'
                  : 'bg-pink-300/25 ring-1 ring-pink-200/70 text-xl'
              }`}
            >
              {st.gold ? '🌟' : '🌠'}
            </button>
          ))
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   13. Máy Quay Trứng Gacha Charm Ngọt (Pastel Capsule Gachapon)
   ========================================================================= */
export const GachaCapsuleView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [cranking, setCranking] = useState(false);
  const [drop, setDrop] = useState<GachaCharm | null>(null);
  const ownedCount = Object.keys(data.gachaCharmCounts).length;

  const handleTurnCrank = () => {
    if (cranking) return;
    setCranking(true);
    bakeryAudio.playChime(659.25);
    window.setTimeout(() => {
      const roll = Math.random();
      const targetRarity: GachaCharm['rarity'] =
        roll < 0.08 ? 'Huyền Thoại' : roll < 0.26 ? 'Sử Thi' : roll < 0.58 ? 'Hiếm' : 'Thường';
      const pool = GACHA_CHARMS.filter((c) => c.rarity === targetRarity);
      const chosen = pool[Math.floor(Math.random() * pool.length)] || GACHA_CHARMS[0];
      setDrop(chosen);
      setCranking(false);
      updateData((prev) => ({
        ...prev,
        gachaCharmCounts: {
          ...prev.gachaCharmCounts,
          [chosen.id]: (prev.gachaCharmCounts[chosen.id] || 0) + 1,
        },
      }));
      bakeryAudio.playSparkleMagicChime();
      onReward(
        chosen.rarity === 'Huyền Thoại' ? 360 : chosen.rarity === 'Sử Thi' ? 250 : 160,
        20,
        `🎀 Trứng Gacha mở ra ${chosen.emoji} ${chosen.name} (${chosen.rarity})!`
      );
    }, 520);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center justify-between gap-4 text-center">
        <h2 className="font-display font-bold text-xl">Máy Trứng Gacha Kẹo Ngọt</h2>

        {/* Pastel Gachapon Globe */}
        <div className="flex flex-col items-center">
          <div className="w-48 h-48 rounded-full border-4 border-pink-300 bg-gradient-to-b from-white/90 via-pink-50/75 to-purple-100/80 dark:from-purple-950/50 dark:to-pink-950/50 shadow-inner flex flex-wrap items-center justify-center content-center gap-2 p-5">
            {['🟣', '🩷', '🟡', '🔵', '🟢', '🟠', '🩷', '🟣', '🟡'].map((ball, i) => (
              <span
                key={i}
                className={`text-2xl transition-transform duration-300 ${
                  cranking ? 'animate-bounce' : ''
                }`}
              >
                {ball}
              </span>
            ))}
          </div>
          <div className="w-40 h-20 -mt-3 rounded-b-3xl rounded-t-xl bg-gradient-to-b from-pink-300 to-rose-400 border-2 border-white/80 flex items-center justify-center shadow-sm">
            <button
              type="button"
              onClick={handleTurnCrank}
              disabled={cranking}
              className="px-4 py-2 rounded-full bg-white text-rose-600 font-extrabold text-xs inline-flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-rose-50 disabled:opacity-60"
            >
              <Gift className="w-4 h-4" />
              <span>{cranking ? 'Đang quay...' : 'Vặn Cần Gacha!'}</span>
            </button>
          </div>
        </div>

        {drop && (
          <div
            className="w-full rounded-2xl border border-pink-200 dark:border-pink-800 p-4 space-y-1"
            style={{ backgroundColor: `${drop.color}55` }}
          >
            <div className="text-4xl">{drop.emoji}</div>
            <div className="font-display font-bold text-base">{drop.name}</div>
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Độ hiếm: {drop.rarity}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg">Bộ Sưu Tập Charm Mini</h3>
          <span className="font-mono-num text-xs font-bold text-[var(--tbgm-primary)]">
            {ownedCount}/{GACHA_CHARMS.length} mẫu
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[360px] overflow-y-auto pr-1">
          {GACHA_CHARMS.map((ch) => {
            const count = data.gachaCharmCounts[ch.id] || 0;
            return (
              <div
                key={ch.id}
                className={`rounded-2xl p-2.5 border text-center flex flex-col items-center gap-1 ${
                  count > 0
                    ? 'border-pink-200 dark:border-pink-800 bg-white/85 dark:bg-black/25'
                    : 'border-dashed border-[var(--tbgm-border)] opacity-45'
                }`}
              >
                <span className="text-2xl">{count > 0 ? ch.emoji : '🥚'}</span>
                <span className="text-[10px] font-bold truncate w-full">
                  {count > 0 ? ch.name : 'Chưa mở'}
                </span>
                <span className="text-[9px] text-[var(--tbgm-muted)] font-mono-num">
                  {count > 0 ? `${ch.rarity} · ×${count}` : ch.rarity}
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
   14. Quán Trà Hoa Chữa Lành (Healing Floral Tea Atelier)
   ========================================================================= */
export const FloralTeaAtelierView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [baseId, setBaseId] = useState<(typeof TEA_BASES)[number]['id']>('rose');
  const [addonIds, setAddonIds] = useState<string[]>(['honey']);
  const [steeping, setSteeping] = useState(false);
  const [blessing, setBlessing] = useState<string | null>(null);

  const teaBase = TEA_BASES.find((t) => t.id === baseId) || TEA_BASES[0];

  const toggleAddon = (id: string) => {
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 3)
    );
  };

  const handleBrewTea = () => {
    if (steeping) return;
    setSteeping(true);
    bakeryAudio.playChime(587.33);
    window.setTimeout(() => {
      setSteeping(false);
      const line = TEA_BLESSINGS[Math.floor(Math.random() * TEA_BLESSINGS.length)];
      setBlessing(line);
      updateData((prev) => ({ ...prev, brewedTeaCount: prev.brewedTeaCount + 1 }));
      bakeryAudio.playSparkleMagicChime();
      onReward(155, 15, `🫖 Đã ủ xong ấm trà ${teaBase.name} thơm dịu!`);
    }, 650);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl">Phối &amp; Ủ Ấm Trà Hoa Chữa Lành</h2>
          <p className="text-xs text-[var(--tbgm-muted)]">
            Chọn nền trà hoa và tối đa 3 topping thảo mộc ấm lòng.
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">1. Chọn nền trà hoa</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TEA_BASES.map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setBaseId(tb.id)}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer ${
                  tb.id === baseId
                    ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40'
                    : 'border-[var(--tbgm-border)]'
                }`}
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                  style={{ backgroundColor: tb.color }}
                >
                  {tb.emoji}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold">{tb.name}</div>
                  <div className="text-[11px] text-[var(--tbgm-muted)] truncate">{tb.effect}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">2. Thêm nguyên liệu ấm lòng (tối đa 3)</div>
          <div className="flex flex-wrap gap-2">
            {TEA_ADDONS.map((ad) => {
              const active = addonIds.includes(ad.id);
              return (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => toggleAddon(ad.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    active
                      ? 'border-[var(--tbgm-primary)] bg-amber-50 dark:bg-amber-950/40 text-[var(--tbgm-primary)]'
                      : 'border-[var(--tbgm-border)]'
                  }`}
                >
                  {ad.emoji} {ad.name}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleBrewTea}
          disabled={steeping}
          className="w-full py-2.5 px-5 rounded-full bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
        >
          <Coffee className="w-4 h-4" />
          <span>{steeping ? 'Đang ủ hương trà...' : 'Ủ Ấm Trà Ngay'}</span>
        </button>
      </div>

      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center justify-center text-center gap-4">
        <div className="text-xs font-mono-num text-[var(--tbgm-muted)]">
          Đã ủ tổng cộng: {data.brewedTeaCount} ấm trà
        </div>
        <div
          className={`w-40 h-40 rounded-full border-4 border-white/80 shadow-md flex flex-col items-center justify-center gap-1 transition-transform duration-500 ${
            steeping ? 'scale-105' : ''
          }`}
          style={{ backgroundColor: teaBase.color }}
        >
          <span className="text-5xl">🫖</span>
          <span className="text-xs font-extrabold text-slate-900">{teaBase.name}</span>
        </div>
        <div className="text-xs text-[var(--tbgm-muted)]">
          Topping:{' '}
          {addonIds.length > 0
            ? addonIds
                .map((id) => TEA_ADDONS.find((a) => a.id === id)?.name)
                .filter(Boolean)
                .join(' · ')
            : 'Trà nguyên vị thanh nhẹ'}
        </div>
        {blessing && (
          <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 p-4 text-xs leading-relaxed font-medium">
            ✨ “{blessing}”
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   15. Góc Ôm Ấp & Hít Thở Bình Yên (Cozy Hug & 4-4-4 Breathing Corner)
   ========================================================================= */
const BREATH_PHASES = [
  { label: 'Hít vào thật êm...', scale: 'scale-125', seconds: 4 },
  { label: 'Giữ nhẹ nhịp thở...', scale: 'scale-125', seconds: 4 },
  { label: 'Thở ra hết âu lo...', scale: 'scale-90', seconds: 4 },
] as const;

export const CozyHugBreathingView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [breathing, setBreathing] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(4);
  const [whisper, setWhisper] = useState<string>(COZY_HUG_WHISPERS[0]);
  const [hugBurst, setHugBurst] = useState(false);

  const secLeftRef = useRef(4);

  useEffect(() => {
    if (!breathing) {
      secLeftRef.current = 4;
      setSecLeft(4);
      return;
    }
    secLeftRef.current = 4;
    setSecLeft(4);
    const id = window.setInterval(() => {
      if (secLeftRef.current <= 1) {
        secLeftRef.current = 4;
        setSecLeft(4);
        setPhaseIdx((p) => (p + 1) % BREATH_PHASES.length);
      } else {
        secLeftRef.current -= 1;
        setSecLeft(secLeftRef.current);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathing]);

  const handleSendHug = () => {
    setHugBurst(true);
    const nextWhisper = COZY_HUG_WHISPERS[Math.floor(Math.random() * COZY_HUG_WHISPERS.length)];
    setWhisper(nextWhisper);
    bakeryAudio.playSparkleMagicChime();
    const nextHugs = data.hugCount + 1;
    updateData((prev) => ({ ...prev, hugCount: prev.hugCount + 1 }));
    if (nextHugs % 5 === 0 || nextHugs === 1) {
      onReward(140, 14, '🫂 Gửi bạn một cái ôm thật ấm áp kèm quà bình yên!');
    }
    window.setTimeout(() => setHugBurst(false), 420);
  };

  const phase = BREATH_PHASES[phaseIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Guided 4-4-4 Breathing Flower */}
      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 flex flex-col items-center justify-between gap-5 text-center">
        <div>
          <h2 className="font-display font-bold text-xl">Vòng Hoa Hít Thở 4-4-4</h2>
          <p className="text-xs text-[var(--tbgm-muted)]">
            Hít thở chậm theo nhịp hoa nở để thả lỏng vai và dịu lại tâm trí.
          </p>
        </div>

        <div className="h-52 flex items-center justify-center">
          <div
            className={`w-36 h-36 rounded-full bg-gradient-to-br from-pink-200 via-purple-200 to-sky-200 dark:from-pink-900/60 dark:to-purple-900/60 border-2 border-white/90 shadow-md flex flex-col items-center justify-center transition-transform duration-[3800ms] ease-in-out ${
              breathing ? phase.scale : 'scale-100'
            }`}
          >
            <span className="text-3xl">🪷</span>
            <span className="text-xs font-extrabold text-slate-900 dark:text-white mt-1">
              {breathing ? `${secLeft}s` : 'Sẵn sàng'}
            </span>
          </div>
        </div>

        <div className="space-y-2.5 w-full">
          <div className="text-sm font-bold text-[var(--tbgm-primary)]">
            {breathing ? phase.label : 'Bấm bắt đầu để tập thở bình yên'}
          </div>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBreathing((b) => !b);
                setPhaseIdx(0);
                setSecLeft(4);
              }}
              className="px-6 py-2.5 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {breathing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{breathing ? 'Tạm dừng' : 'Bắt đầu hít thở'}</span>
            </button>
            {breathing && (
              <button
                type="button"
                onClick={() => {
                  setPhaseIdx(0);
                  setSecLeft(4);
                }}
                className="px-3.5 py-2.5 rounded-full border border-[var(--tbgm-border)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Warm Hug Dispenser */}
      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 flex flex-col items-center justify-center text-center gap-5">
        <div className="space-y-1">
          <h3 className="font-display font-bold text-xl">Trạm Ôm Ấp Không Giới Hạn</h3>
          <p className="text-xs text-[var(--tbgm-muted)] font-mono-num">
            Số cái ôm đã nhận: <strong className="text-[var(--tbgm-primary)]">{data.hugCount} cái ôm</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleSendHug}
          className={`w-36 h-36 rounded-full bg-gradient-to-br from-rose-300 via-pink-300 to-purple-300 border-4 border-white shadow-lg flex flex-col items-center justify-center gap-1 cursor-pointer transition-transform duration-200 ${
            hugBurst ? 'scale-110' : 'hover:scale-105'
          }`}
        >
          <span className="text-5xl leading-none">🫂</span>
          <span className="text-xs font-extrabold text-slate-900">Ôm cái nào!</span>
        </button>

        <div className="w-full rounded-2xl bg-rose-50/90 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800 p-4 text-sm font-medium leading-relaxed flex items-start gap-2 text-left">
          <Heart className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <span>{whisper}</span>
        </div>

        <div className="text-xs text-[var(--tbgm-muted)] inline-flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
          <span>Mỗi 5 cái ôm tặng thêm Dream, Candy &amp; Star ngọt ngào</span>
        </div>
      </div>
    </div>
  );
};
