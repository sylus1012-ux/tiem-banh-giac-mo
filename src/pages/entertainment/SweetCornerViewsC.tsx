import React, { useEffect, useRef, useState } from 'react';
import {
  Candy,
  Coffee,
  Flower2,
  Gift,
  Play,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  GACHA_CHARMS,
  GUMMY_COATINGS,
  GUMMY_FLAVORS,
  GUMMY_MOLDS,
  GUMMY_TEXTURES,
  MOOD_FLOWERS,
  TEA_ADDONS,
  TEA_BASES,
  TEA_BLESSINGS,
  type GachaCharm,
} from '../../data/sweetCornerData';
import { bakeryAudio } from '../../utils/helpers';
import type { CraftedGummyBatch, SweetViewProps } from './sweetCornerStore';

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
    updateDataRef.current((prev) => ({
      ...prev,
      bestMeteorScore: Math.max(prev.bestMeteorScore, finalScore),
    }));
    bakeryAudio.playSparkleMagicChime();
    onRewardRef.current(
      380 + finalScore * 5,
      380,
      finalScore > 0
        ? `🌠 Đã bắt được ${finalScore} điểm sao băng!`
        : '🌠 Hoàn thành đêm ngắm sao băng ước nguyện!'
    );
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
   15. Xưởng Kẹo Dẻo Thủ Công (Interactive Gummy Candy Factory)
   ========================================================================= */
const GUMMY_TRAY_POSITIONS = [0, 1, 2, 3, 4, 5] as const;

export const GummyCandyFactoryView: React.FC<SweetViewProps> = ({ data, updateData, onReward }) => {
  const [primaryFlavorId, setPrimaryFlavorId] = useState<(typeof GUMMY_FLAVORS)[number]['id']>('strawberry');
  const [secondaryFlavorId, setSecondaryFlavorId] = useState<(typeof GUMMY_FLAVORS)[number]['id'] | null>('peach');
  const [moldId, setMoldId] = useState<(typeof GUMMY_MOLDS)[number]['id']>('bear');
  const [coatingId, setCoatingId] = useState<(typeof GUMMY_COATINGS)[number]['id']>('crystal-sugar');
  const [textureId, setTextureId] = useState<(typeof GUMMY_TEXTURES)[number]['id']>('bouncy');
  const [jarName, setJarName] = useState('');
  const [molding, setMolding] = useState(false);
  const [squishedIdx, setSquishedIdx] = useState<number | null>(null);
  const [lastBatchMsg, setLastBatchMsg] = useState<string | null>(null);

  const primaryFlavor = GUMMY_FLAVORS.find((f) => f.id === primaryFlavorId) || GUMMY_FLAVORS[0];
  const secondaryFlavor = secondaryFlavorId
    ? GUMMY_FLAVORS.find((f) => f.id === secondaryFlavorId) || null
    : null;
  const mold = GUMMY_MOLDS.find((m) => m.id === moldId) || GUMMY_MOLDS[0];
  const coating = GUMMY_COATINGS.find((c) => c.id === coatingId) || GUMMY_COATINGS[0];
  const texture = GUMMY_TEXTURES.find((t) => t.id === textureId) || GUMMY_TEXTURES[1];

  const gummyFill = secondaryFlavor
    ? `linear-gradient(145deg, ${primaryFlavor.color} 0%, ${secondaryFlavor.color} 100%)`
    : `linear-gradient(145deg, ${primaryFlavor.color} 0%, ${primaryFlavor.soft} 135%)`;

  const handleSquishGummy = (idx: number) => {
    setSquishedIdx(idx);
    const pitches = [523.25, 587.33, 659.25, 698.46, 783.99, 880];
    bakeryAudio.playChime(pitches[idx % pitches.length]);
    const nextSquishes = data.gummySquishes + 1;
    updateData((prev) => ({ ...prev, gummySquishes: prev.gummySquishes + 1 }));
    if (nextSquishes % 6 === 0) {
      onReward(135, 12, '🍬 Kẹo dẻo núng nính siêu êm tay! Thưởng thêm điểm ngọt ngào!');
    }
    window.setTimeout(() => {
      setSquishedIdx((cur) => (cur === idx ? null : cur));
    }, 240);
  };

  const handleCraftBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (molding) return;
    setMolding(true);
    bakeryAudio.playChime(659.25);

    window.setTimeout(() => {
      const defaultTitle = secondaryFlavor
        ? `Kẹo ${mold.name} ${primaryFlavor.name} × ${secondaryFlavor.name}`
        : `Kẹo ${mold.name} ${primaryFlavor.name}`;
      const batch: CraftedGummyBatch = {
        id: `gummy-${Date.now()}`,
        jarName: jarName.trim() || defaultTitle,
        flavorName: primaryFlavor.name,
        secondaryFlavorName: secondaryFlavor ? secondaryFlavor.name : null,
        primaryColor: primaryFlavor.color,
        secondaryColor: secondaryFlavor ? secondaryFlavor.color : null,
        moldEmoji: mold.emoji,
        moldName: mold.name,
        coatingName: coating.name,
        textureName: texture.name,
        createdAt: new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      updateData((prev) => ({
        ...prev,
        craftedGummies: [batch, ...prev.craftedGummies].slice(0, 24),
      }));
      setJarName('');
      setMolding(false);
      setLastBatchMsg(
        `Đã ra lò hũ "${batch.jarName}" (${texture.name} · ${coating.name})!`
      );
      bakeryAudio.playSparkleMagicChime();
      onReward(185, 18, `🍬 Ra lò mẻ ${batch.jarName} thơm dẻo ngọt lịm!`);
    }, 480);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Gummy Recipe & Molding Controls */}
        <form onSubmit={handleCraftBatch} className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-xl">Pha Siro &amp; Đổ Khuôn Kẹo Dẻo</h2>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Chọn 1 vị chủ đạo (hoặc phối thêm vị thứ 2 cho viên kẹo 2 màu), chọn khuôn hình và lớp áo đường.
            </p>
          </div>

          {/* Step 1: Flavors */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[var(--tbgm-muted)]">1. Vị siro chính</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GUMMY_FLAVORS.map((fl) => {
                const active = fl.id === primaryFlavorId;
                return (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => {
                      setPrimaryFlavorId(fl.id);
                      if (secondaryFlavorId === fl.id) setSecondaryFlavorId(null);
                    }}
                    className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                      active
                        ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40 shadow-xs'
                        : 'border-[var(--tbgm-border)] hover:border-rose-300'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-lg shrink-0 border border-white/80"
                      style={{ backgroundColor: fl.soft }}
                    >
                      {fl.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{fl.name}</div>
                      <div className="text-[10px] text-[var(--tbgm-muted)] truncate">{fl.note}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--tbgm-muted)] mr-1">
                Phối thêm vị 2:
              </span>
              <button
                type="button"
                onClick={() => setSecondaryFlavorId(null)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  secondaryFlavorId === null
                    ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40 text-[var(--tbgm-primary)]'
                    : 'border-[var(--tbgm-border)]'
                }`}
              >
                1 màu đơn
              </button>
              {GUMMY_FLAVORS.filter((f) => f.id !== primaryFlavorId).map((fl) => {
                const active = secondaryFlavorId === fl.id;
                return (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => setSecondaryFlavorId(fl.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      active
                        ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40 text-[var(--tbgm-primary)]'
                        : 'border-[var(--tbgm-border)]'
                    }`}
                  >
                    {fl.emoji} {fl.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Molds */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--tbgm-muted)]">2. Chọn khuôn silicon</div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {GUMMY_MOLDS.map((md) => {
                const active = md.id === moldId;
                return (
                  <button
                    key={md.id}
                    type="button"
                    onClick={() => setMoldId(md.id)}
                    className={`p-2 rounded-2xl border text-center flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                      active
                        ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40'
                        : 'border-[var(--tbgm-border)] hover:border-rose-300'
                    }`}
                  >
                    <span className="text-2xl">{md.emoji}</span>
                    <span className="text-[11px] font-bold whitespace-nowrap">{md.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Texture & Coating */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-bold text-[var(--tbgm-muted)]">3. Độ dẻo dai</div>
              <div className="flex flex-col gap-1.5">
                {GUMMY_TEXTURES.map((tx) => {
                  const active = tx.id === textureId;
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setTextureId(tx.id)}
                      className={`px-3 py-2 rounded-xl border text-left cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40'
                          : 'border-[var(--tbgm-border)]'
                      }`}
                    >
                      <div className="text-xs font-bold">{tx.name}</div>
                      <div className="text-[10px] text-[var(--tbgm-muted)]">{tx.bounceDesc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[var(--tbgm-muted)]">4. Lớp áo đường</div>
              <div className="flex flex-col gap-1.5">
                {GUMMY_COATINGS.map((ct) => {
                  const active = ct.id === coatingId;
                  return (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => setCoatingId(ct.id)}
                      className={`px-3 py-2 rounded-xl border text-left cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--tbgm-primary)] bg-amber-50 dark:bg-amber-950/40'
                          : 'border-[var(--tbgm-border)]'
                      }`}
                    >
                      <div className="text-xs font-bold">
                        {ct.emoji} {ct.name}
                      </div>
                      <div className="text-[10px] text-[var(--tbgm-muted)]">{ct.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Name & Craft Button */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <input
              type="text"
              value={jarName}
              onChange={(e) => setJarName(e.target.value)}
              maxLength={48}
              placeholder="Đặt tên hũ kẹo (tuỳ chọn)..."
              className="flex-1 h-11 px-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
            />
            <button
              type="submit"
              disabled={molding}
              className="h-11 px-5 rounded-full bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 whitespace-nowrap shrink-0"
            >
              <Candy className="w-4 h-4" />
              <span>{molding ? 'Đang làm lạnh khuôn...' : 'Đổ Khuôn & Đóng Hũ'}</span>
            </button>
          </div>

          {lastBatchMsg && (
            <div className="rounded-2xl bg-rose-50/90 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800 px-4 py-3 text-xs font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
              <span>{lastBatchMsg}</span>
            </div>
          )}
        </form>

        {/* Right: Live Silicone Mold Tray & Interactive Squish Preview */}
        <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col justify-between gap-5 text-center">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg">Khay Kẹo Dẻo Thử Độ Nảy</h3>
            <p className="text-xs text-[var(--tbgm-muted)] font-mono-num">
              Đã đóng: {data.craftedGummies.length} hũ · Lượt nắn thử: {data.gummySquishes}
            </p>
          </div>

          <div className="rounded-3xl border-2 border-dashed border-pink-200 dark:border-pink-800/70 bg-gradient-to-br from-pink-50/80 via-white/75 to-amber-50/80 dark:from-slate-900/60 dark:to-purple-950/40 p-5 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {GUMMY_TRAY_POSITIONS.map((idx) => {
                const isSquished = squishedIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSquishGummy(idx)}
                    aria-label={`Nắn thử viên kẹo ${mold.name} số ${idx + 1}`}
                    className={`relative h-20 rounded-2xl border-2 border-white/85 shadow-md flex flex-col items-center justify-center cursor-pointer select-none transition-transform duration-200 ${
                      molding
                        ? 'scale-90 opacity-75'
                        : isSquished
                          ? 'scale-110 -translate-y-1'
                          : 'hover:scale-105'
                    }`}
                    style={{ background: gummyFill }}
                  >
                    {/* Glossy candy shine */}
                    <span className="pointer-events-none absolute top-1.5 left-2.5 w-6 h-2 rounded-full bg-white/55 rotate-[-14deg]" />
                    <span className="text-3xl leading-none drop-shadow-sm">{mold.emoji}</span>
                    {coatingId !== 'glossy-clear' && (
                      <span className="pointer-events-none absolute bottom-1 right-1.5 text-[11px] opacity-90">
                        {coating.emoji}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-[var(--tbgm-muted)]">
              Chạm vào từng viên kẹo để nghe tiếng nảy &amp; kiểm tra độ{' '}
              <strong className="text-[var(--tbgm-text)]">{texture.name.toLowerCase()}</strong>.
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 p-3.5 text-left space-y-1 text-xs">
            <div className="font-bold">Công thức hiện tại</div>
            <div className="text-[var(--tbgm-muted)]">
              {primaryFlavor.emoji} {primaryFlavor.name}
              {secondaryFlavor ? ` + ${secondaryFlavor.emoji} ${secondaryFlavor.name}` : ''}
              {' · '}
              {mold.emoji} {mold.name}
            </div>
            <div className="text-[var(--tbgm-muted)]">
              {texture.name} · {coating.name}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Saved Gummy Jars Shelf */}
      <div className="bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-lg font-mono-num">
            Tủ Kẹo Dẻo Thủ Công ({data.craftedGummies.length})
          </h3>
          {data.craftedGummies.length > 0 && (
            <button
              type="button"
              onClick={() => updateData((prev) => ({ ...prev, craftedGummies: [] }))}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Dọn tủ kẹo
            </button>
          )}
        </div>

        {data.craftedGummies.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-8 text-center">
            Chưa có hũ kẹo dẻo nào trên kệ — hãy chọn vị trái cây và bấm “Đổ Khuôn &amp; Đóng Hũ” nhé!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.craftedGummies.map((jar) => (
              <div
                key={jar.id}
                className="rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 p-3.5 flex items-start gap-3"
              >
                <div
                  className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm flex items-center justify-center text-2xl shrink-0"
                  style={{
                    background: jar.secondaryColor
                      ? `linear-gradient(145deg, ${jar.primaryColor}, ${jar.secondaryColor})`
                      : jar.primaryColor,
                  }}
                >
                  {jar.moldEmoji}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold truncate">{jar.jarName}</div>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          craftedGummies: prev.craftedGummies.filter((x) => x.id !== jar.id),
                        }))
                      }
                      aria-label="Xoá hũ kẹo dẻo"
                      className="text-[var(--tbgm-muted)] hover:text-rose-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-[var(--tbgm-muted)]">
                    {jar.flavorName}
                    {jar.secondaryFlavorName ? ` + ${jar.secondaryFlavorName}` : ''} · {jar.moldName}
                  </div>
                  <div className="text-[10px] text-[var(--tbgm-muted)] font-mono-num">
                    {jar.textureName} · {jar.coatingName} · {jar.createdAt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
