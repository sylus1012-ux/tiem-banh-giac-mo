import React, { useState } from 'react';
import {
  Copy,
  Flame,
  Gift,
  Heart,
  Lock,
  RefreshCw,
  Snowflake,
  Sparkles,
  Skull,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  HALLOWEEN_EYES,
  HALLOWEEN_GLOWS,
  HALLOWEEN_MOUTHS,
  HALLOWEEN_POTION_INGREDIENTS,
  HALLOWEEN_POTION_RESULTS,
  HALLOWEEN_TRICK_OR_TREAT_DOORS,
  NOEL_ADVENT_MESSAGES,
  NOEL_ORNAMENTS,
  VALENTINE_DATE_SCENARIOS,
} from '../../data/seasonalFestivalData';
import { bakeryAudio } from '../../utils/helpers';
import {
  fireHalloweenSpookyEffect,
  fireNoelSnowEffect,
  fireValentineHeartEffect,
  playSpookyHalloweenTone,
} from '../../utils/seasonalEffects';
import type { SweetViewProps, ValentineLoveLock } from './sweetCornerStore';

/* =========================================================================
   4. Đêm Noel Tuyết Rơi & Lịch Mùa Vọng 24 Ô Quà
   ========================================================================= */
export const NoelWonderlandView: React.FC<SweetViewProps> = ({
  data,
  updateData,
  onReward,
}) => {
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [adventReveal, setAdventReveal] = useState<{ day: number; text: string } | null>(
    null
  );

  const toggleOrnament = (id: string) => {
    const exists = data.noelOrnaments.includes(id);
    updateData((prev) => ({
      ...prev,
      noelOrnaments: exists
        ? prev.noelOrnaments.filter((x) => x !== id)
        : [...prev.noelOrnaments, id],
    }));
    bakeryAudio.playChime(exists ? 659.25 : 1046.5);
    if (!exists) fireNoelSnowEffect();
  };

  const handleOpenAdventDoor = (day: number) => {
    const already = data.noelAdventOpened.includes(day);
    const msg =
      NOEL_ADVENT_MESSAGES[(day - 1) % NOEL_ADVENT_MESSAGES.length];
    setAdventReveal({ day, text: msg });
    bakeryAudio.playSparkleMagicChime();
    fireNoelSnowEffect();
    if (!already) {
      updateData((prev) => ({
        ...prev,
        noelAdventOpened: [...prev.noelAdventOpened, day],
      }));
      onReward(150, 15, `🎄 Mở ô Lịch Mùa Vọng ngày ${day}: ${msg}`);
    }
  };

  const snowFlakes = [
    { left: '8%', top: '12%' },
    { left: '22%', top: '28%' },
    { left: '38%', top: '14%' },
    { left: '54%', top: '22%' },
    { left: '72%', top: '10%' },
    { left: '88%', top: '26%' },
    { left: '16%', top: '64%' },
    { left: '82%', top: '68%' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Christmas Tree Decorator + Snow */}
      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 space-y-5 border-2 border-emerald-200/90">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl">
              🎄 Cây Thông Tuyết Noel
            </h2>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Chạm vào các món đồ trang trí bên dưới để treo lên cây thông đêm đông.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSnowEnabled((v) => !v);
              fireNoelSnowEffect();
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
              snowEnabled
                ? 'bg-sky-100 border-sky-300 text-sky-900'
                : 'bg-white/85 border-[var(--tbgm-border)]'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span>{snowEnabled ? 'Tuyết Rơi: BẬT' : 'Tuyết Rơi: TẮT'}</span>
          </button>
        </div>

        <div className="relative rounded-3xl overflow-hidden border-2 border-sky-200 bg-gradient-to-b from-slate-900 via-indigo-950 to-emerald-950 p-6 min-h-[290px] flex flex-col items-center justify-center shadow-lg">
          {snowEnabled &&
            snowFlakes.map((sf, idx) => (
              <span
                key={idx}
                className="absolute text-white/75 text-sm animate-bounce pointer-events-none"
                style={{ left: sf.left, top: sf.top }}
              >
                ❄️
              </span>
            ))}

          <svg viewBox="0 0 200 210" className="w-48 h-52" aria-hidden="true">
            {/* Trunk */}
            <rect x="86" y="168" width="28" height="28" rx="4" fill="#78350f" />
            {/* Tree Tiers */}
            <polygon points="100,20 48,88 152,88" fill="#15803d" stroke="#bbf7d0" strokeWidth="2" />
            <polygon points="100,56 36,130 164,130" fill="#166534" stroke="#bbf7d0" strokeWidth="2" />
            <polygon points="100,94 24,174 176,174" fill="#14532d" stroke="#bbf7d0" strokeWidth="2" />
            {/* Star on top */}
            {data.noelOrnaments.includes('star') && (
              <text x="100" y="24" textAnchor="middle" fontSize="24">
                🌟
              </text>
            )}
            {data.noelOrnaments.includes('bell') && (
              <text x="82" y="78" textAnchor="middle" fontSize="18">
                🔔
              </text>
            )}
            {data.noelOrnaments.includes('bauble-red') && (
              <text x="118" y="106" textAnchor="middle" fontSize="16">
                🔴
              </text>
            )}
            {data.noelOrnaments.includes('candy-cane') && (
              <text x="72" y="138" textAnchor="middle" fontSize="18">
                🍬
              </text>
            )}
            {data.noelOrnaments.includes('gingerbread') && (
              <text x="128" y="150" textAnchor="middle" fontSize="18">
                🍪
              </text>
            )}
            {data.noelOrnaments.includes('ribbon') && (
              <text x="98" y="160" textAnchor="middle" fontSize="20">
                🎀
              </text>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap gap-2">
          {NOEL_ORNAMENTS.map((orn) => {
            const active = data.noelOrnaments.includes(orn.id);
            return (
              <button
                key={orn.id}
                type="button"
                onClick={() => toggleOrnament(orn.id)}
                className={`px-3 py-2 rounded-2xl text-xs font-bold border-2 cursor-pointer transition-all ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-xs'
                    : 'border-[var(--tbgm-border)] bg-white/80'
                }`}
              >
                {orn.emoji} {orn.name} {active ? '✓' : '+'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: 24-Door Advent Calendar */}
      <div className="lg:col-span-6 bakery-card rounded-3xl p-6 space-y-4 border-2 border-rose-200/90">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-xl flex items-center gap-2">
              <Gift className="w-5 h-5 text-rose-500" />
              <span>Lịch Mùa Vọng 24 Ô Quà</span>
            </h3>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Đã mở {data.noelAdventOpened.length}/24 ô quà Giáng Sinh.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fireNoelSnowEffect()}
            className="px-3 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
          >
            ❄️ Gọi Tuyết Rơi
          </button>
        </div>

        {adventReveal && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 to-emerald-50 border-2 border-emerald-300 space-y-1">
            <div className="text-xs font-extrabold text-emerald-800">
              🎁 Ô Quà Ngày {adventReveal.day} Tháng 12
            </div>
            <p className="text-sm font-semibold tbgm-permanent-black">
              {adventReveal.text}
            </p>
          </div>
        )}

        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {Array.from({ length: 24 }, (_, idx) => idx + 1).map((day) => {
            const opened = data.noelAdventOpened.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => handleOpenAdventDoor(day)}
                className={`h-14 rounded-2xl border-2 font-mono-num text-sm font-extrabold flex flex-col items-center justify-center cursor-pointer transition-all ${
                  opened
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : 'border-rose-300 bg-gradient-to-br from-rose-500 to-red-600 text-white hover:scale-105 shadow-xs'
                }`}
              >
                <span>{opened ? '🎁' : day}</span>
                {opened && <span className="text-[9px]">Ngày {day}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   5. Thiên Đường 14/2 (Valentine Love Locks, Confession & Date Generator)
   ========================================================================= */
export const ValentineParadiseView: React.FC<SweetViewProps> = ({
  data,
  updateData,
  onReward,
}) => {
  const { characters, pushToast } = useBakery();
  const [pairLabel, setPairLabel] = useState('');
  const [chocolateKind, setChocolateKind] = useState<'chan-ai' | 'nghia-vu'>('chan-ai');
  const [note, setNote] = useState('');
  const [dateScenario, setDateScenario] = useState(VALENTINE_DATE_SCENARIOS[0]);

  const handleHangLock = (e: React.FormEvent) => {
    e.preventDefault();
    const lock: ValentineLoveLock = {
      id: `lock-${Date.now()}`,
      pairLabel: pairLabel.trim() || 'Anh & Nhân Vật Yêu Thích',
      chocolateKind,
      note: note.trim() || 'Mãi luôn ngọt ngào cùng nhau qua mọi mùa Valentine!',
      createdAt: new Date().toLocaleDateString('vi-VN'),
    };
    updateData((prev) => ({
      ...prev,
      valentineLocks: [lock, ...prev.valentineLocks].slice(0, 30),
    }));
    setNote('');
    bakeryAudio.playSparkleMagicChime();
    fireValentineHeartEffect();
    onReward(190, 20, `💝 Đã treo Ổ Khóa Tình Yêu 14/2 cho "${lock.pairLabel}"!`);
  };

  const handleNextDate = () => {
    const others = VALENTINE_DATE_SCENARIOS.filter((s) => s !== dateScenario);
    const next = others[Math.floor(Math.random() * others.length)] || VALENTINE_DATE_SCENARIOS[0];
    setDateScenario(next);
    bakeryAudio.playChime(1046.5);
    fireValentineHeartEffect();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-5 border-2 border-pink-200/90">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl">
            💝 Cầu Ánh Sao 14/2 &amp; Kịch Bản Hẹn Hò
          </h2>
          <p className="text-sm text-[var(--tbgm-muted)]">
            Chọn Socola Chân Ái hoặc Nghĩa Vụ, khắc tên lên Ổ Khóa Tình Yêu và tạo bối cảnh hẹn hò Valentine.
          </p>
        </div>

        {/* Date Scenario Randomizer */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-100/80 border border-rose-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-rose-700">
              🌹 Kịch Bản Hẹn Hò 14/2 Ngẫu Nhiên
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleNextDate}
                className="px-3 py-1 rounded-full text-xs font-bold bg-white border border-rose-300 text-rose-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Đổi kịch bản</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(dateScenario);
                  pushToast('Đã sao chép kịch bản hẹn hò 14/2! 💝', 'sparkle');
                }}
                className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500 text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </button>
            </div>
          </div>
          <p className="text-sm font-semibold leading-relaxed tbgm-permanent-black">
            “{dateScenario}”
          </p>
        </div>

        {/* Hang Love Lock Form */}
        <form onSubmit={handleHangLock} className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setChocolateKind('chan-ai')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold border-2 cursor-pointer ${
                chocolateKind === 'chan-ai'
                  ? 'border-rose-500 bg-rose-50 text-rose-700'
                  : 'border-[var(--tbgm-border)] bg-white/80'
              }`}
            >
              💖 Honmei Choco (Socola Chân Ái)
            </button>
            <button
              type="button"
              onClick={() => setChocolateKind('nghia-vu')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold border-2 cursor-pointer ${
                chocolateKind === 'nghia-vu'
                  ? 'border-amber-500 bg-amber-50 text-amber-800'
                  : 'border-[var(--tbgm-border)] bg-white/80'
              }`}
            >
              🍫 Giri Choco (Socola Tri Ân)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={pairLabel}
              onChange={(e) => setPairLabel(e.target.value)}
              list="valentine-char-list"
              placeholder="Tên cặp đôi / nhân vật khắc lên khóa..."
              className="h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 text-xs"
            />
            <datalist id="valentine-char-list">
              {characters.slice(0, 30).map((c) => (
                <option key={c.id} value={`Anh & ${c.name}`} />
              ))}
            </datalist>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Lời tỏ tình / lời hứa 14/2..."
              className="h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Treo Ổ Khóa Tình Yêu 14/2</span>
          </button>
        </form>
      </div>

      {/* Hung Locks List */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <span>Ổ Khóa Trên Cầu ({data.valentineLocks.length})</span>
          </h3>
          {data.valentineLocks.length > 0 && (
            <button
              type="button"
              onClick={() => updateData((prev) => ({ ...prev, valentineLocks: [] }))}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Tháo tất cả
            </button>
          )}
        </div>

        {data.valentineLocks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-8 text-center text-sm text-[var(--tbgm-muted)]">
            Cầu Ánh Sao đang chờ chiếc ổ khóa tình yêu đầu tiên của ngày 14/2! 💝
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
            {data.valentineLocks.map((lk) => (
              <div
                key={lk.id}
                className="p-3.5 rounded-2xl border border-rose-200 bg-white/85 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-rose-700">
                  <span>🔒 {lk.pairLabel}</span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-[10px]">
                    {lk.chocolateKind === 'chan-ai' ? '💖 Chân Ái' : '🍫 Tri Ân'}
                  </span>
                </div>
                <p className="text-xs tbgm-permanent-black italic">“{lk.note}”</p>
                <div className="text-[10px] text-zinc-500">{lk.createdAt}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   6. Đêm Halloween & Bí Ngô Ma Quái (Dark Spooky Gothic Vibe!)
   ========================================================================= */
export const HalloweenSpookyView: React.FC<SweetViewProps> = ({
  data,
  updateData,
  onReward,
}) => {
  const [eyeId, setEyeId] = useState(HALLOWEEN_EYES[0].id);
  const [mouthId, setMouthId] = useState(HALLOWEEN_MOUTHS[0].id);
  const [glowId, setGlowId] = useState(HALLOWEEN_GLOWS[0].id);
  const [lightningFlash, setLightningFlash] = useState(false);

  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    'bat-wing',
    'black-rose',
  ]);
  const [potionResult, setPotionResult] = useState<{
    name: string;
    color: string;
    desc: string;
  } | null>(null);
  const [doorOutcome, setDoorOutcome] = useState<{
    doorName: string;
    type: 'treat' | 'trick';
    text: string;
  } | null>(null);

  const glow = HALLOWEEN_GLOWS.find((g) => g.id === glowId) || HALLOWEEN_GLOWS[0];

  const triggerLightning = () => {
    setLightningFlash(true);
    window.setTimeout(() => setLightningFlash(false), 260);
  };

  const handleLightPumpkin = () => {
    triggerLightning();
    playSpookyHalloweenTone('pumpkin');
    fireHalloweenSpookyEffect();
    updateData((prev) => ({
      ...prev,
      halloweenSavedPumpkins: prev.halloweenSavedPumpkins + 1,
    }));
    onReward(180, 20, `🎃 Thắp sáng Đèn Bí Ngô ${glow.name} trong đêm Halloween!`);
  };

  const toggleIngredient = (id: string) => {
    setSelectedIngredients((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleBrewPotion = () => {
    if (selectedIngredients.length === 0) return;
    triggerLightning();
    playSpookyHalloweenTone('potion');
    fireHalloweenSpookyEffect();
    const res =
      HALLOWEEN_POTION_RESULTS[
        Math.floor(Math.random() * HALLOWEEN_POTION_RESULTS.length)
      ];
    setPotionResult(res);
    updateData((prev) => ({
      ...prev,
      halloweenBrewCount: prev.halloweenBrewCount + 1,
    }));
    onReward(195, 22, `🧪 Nấu thành công ${res.name} trong Vạc Phù Thủy!`);
  };

  const handleKnockDoor = (door: (typeof HALLOWEEN_TRICK_OR_TREAT_DOORS)[number]) => {
    triggerLightning();
    playSpookyHalloweenTone('knock');
    fireHalloweenSpookyEffect();
    const isTreat = Math.random() >= 0.35;
    setDoorOutcome({
      doorName: door.name,
      type: isTreat ? 'treat' : 'trick',
      text: isTreat ? door.treat : door.trick,
    });
    if (isTreat) {
      updateData((prev) => ({
        ...prev,
        halloweenCandies: prev.halloweenCandies + 3,
      }));
      onReward(175, 18, `🍬 Trick or Treat tại ${door.name}: +3 Kẹo Ma Quái!`);
    } else {
      onReward(120, 15, `👻 Bị hù dọa bất ngờ tại ${door.name}!`);
    }
  };

  return (
    <div
      className={`rounded-3xl p-4 sm:p-6 border-2 border-orange-400/75 space-y-6 transition-colors duration-200 relative overflow-hidden shadow-2xl tbgm-halloween-flat-text ${
        lightningFlash ? 'tbgm-halloween-lightning-bg' : 'tbgm-halloween-bg'
      }`}
    >
      {/* Spooky Header Stats — flat directly on outer Halloween frame, no nested box */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-orange-500/35">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-950/88 border border-orange-400/65 text-[11px] font-extrabold tbgm-permanent-white text-orange-100">
            <Skull className="w-3.5 h-3.5" />
            <span>ĐÊM HALLOWEEN 31/10 · KINH DỊ &amp; MA MỊ</span>
          </div>
          <h2 className="font-display font-bold text-xl">
            🎃 Xưởng Bí Ngô Nguyền Rủa &amp; Vạc Phù Thủy
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span className="px-3 py-1.5 rounded-full bg-white/65 border border-orange-500/50">
            🍬 Kẹo Ma Quái: {data.halloweenCandies}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/65 border border-purple-500/50">
            🧪 Độc dược: {data.halloweenBrewCount}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/65 border border-red-500/50">
            🎃 Bí ngô: {data.halloweenSavedPumpkins}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 1. Pumpkin Carver — open directly on Halloween wallpaper, zero nested boxes */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="font-display font-bold text-lg">
            1. Khắc Đèn Bí Ngô Jack-o&apos;-Lantern
          </h3>

          <div className="py-3 flex flex-col items-center justify-center relative">
            <svg
              viewBox="0 0 200 180"
              className="w-48 h-44"
              style={{
                filter: `drop-shadow(0 8px 16px rgba(15, 23, 42, 0.38)) drop-shadow(0 0 20px ${glow.glow})`,
              }}
              aria-hidden="true"
            >
              {/* Stem */}
              <path d="M92 30 Q100 10 112 20 L108 40 L90 40 Z" fill="#14532d" />
              {/* Pumpkin Body */}
              <ellipse cx="100" cy="105" rx="68" ry="54" fill="#c2410c" stroke="#7c2d12" strokeWidth="3" />
              <ellipse cx="100" cy="105" rx="44" ry="54" fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
              <ellipse cx="100" cy="105" rx="22" ry="54" fill="#f97316" opacity="0.55" />

              {/* Eyes */}
              {eyeId === 'triangle' && (
                <>
                  <polygon points="72,78 58,98 86,98" fill={glow.hex} />
                  <polygon points="128,78 114,98 142,98" fill={glow.hex} />
                </>
              )}
              {eyeId === 'crescent' && (
                <>
                  <path d="M58 92 Q72 74 86 92 Q72 86 58 92 Z" fill={glow.hex} />
                  <path d="M114 92 Q128 74 142 92 Q128 86 114 92 Z" fill={glow.hex} />
                </>
              )}
              {eyeId === 'cat' && (
                <>
                  <ellipse cx="72" cy="88" rx="12" ry="8" fill={glow.hex} />
                  <ellipse cx="128" cy="88" rx="12" ry="8" fill={glow.hex} />
                  <rect x="70" y="80" width="4" height="16" fill="#09040f" />
                  <rect x="126" y="80" width="4" height="16" fill="#09040f" />
                </>
              )}
              {eyeId === 'heart-dark' && (
                <>
                  <text x="72" y="96" textAnchor="middle" fontSize="22" fill={glow.hex}>
                    ♥
                  </text>
                  <text x="128" y="96" textAnchor="middle" fontSize="22" fill={glow.hex}>
                    ♥
                  </text>
                </>
              )}

              {/* Mouth */}
              {mouthId === 'jagged' && (
                <path
                  d="M60 120 L74 134 L86 120 L100 136 L114 120 L126 134 L140 120 Q100 148 60 120 Z"
                  fill={glow.hex}
                />
              )}
              {mouthId === 'stitched' && (
                <>
                  <path d="M58 126 Q100 138 142 126" stroke={glow.hex} strokeWidth="5" fill="none" />
                  {[70, 85, 100, 115, 130].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="118"
                      x2={x}
                      y2="138"
                      stroke={glow.hex}
                      strokeWidth="3"
                    />
                  ))}
                </>
              )}
              {mouthId === 'fangs' && (
                <path
                  d="M62 120 L74 138 L82 122 L118 122 L126 138 L138 120 Q100 146 62 120 Z"
                  fill={glow.hex}
                />
              )}
              {mouthId === 'grin' && (
                <path d="M56 118 Q100 152 144 118 Q100 132 56 118 Z" fill={glow.hex} />
              )}
            </svg>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-extrabold">Kiểu Mắt Ma Quái:</div>
            <div className="grid grid-cols-2 gap-1.5">
              {HALLOWEEN_EYES.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setEyeId(e.id)}
                  className={`p-2 rounded-xl border font-extrabold cursor-pointer text-left transition-all ${
                    e.id === eyeId
                      ? 'bg-orange-600 border-orange-300 tbgm-permanent-white text-white shadow-sm'
                      : 'bg-white/55 hover:bg-white/75 border-orange-500/45'
                  }`}
                >
                  {e.emoji} {e.label}
                </button>
              ))}
            </div>

            <div className="font-extrabold pt-1">Nụ Cười Rùng Rợn:</div>
            <div className="grid grid-cols-2 gap-1.5">
              {HALLOWEEN_MOUTHS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMouthId(m.id)}
                  className={`p-2 rounded-xl border font-extrabold cursor-pointer text-left transition-all ${
                    m.id === mouthId
                      ? 'bg-purple-700 border-purple-300 tbgm-permanent-white text-white shadow-sm'
                      : 'bg-white/55 hover:bg-white/75 border-purple-500/45'
                  }`}
                >
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>

            <div className="font-extrabold pt-1">Ánh Nến Bên Trong:</div>
            <div className="flex flex-wrap gap-1.5">
              {HALLOWEEN_GLOWS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGlowId(g.id)}
                  className={`px-2.5 py-1.5 rounded-full border font-extrabold cursor-pointer inline-flex items-center gap-1.5 transition-all ${
                    g.id === glowId
                      ? 'bg-orange-600 border-orange-300 tbgm-permanent-white text-white shadow-sm'
                      : 'bg-white/55 hover:bg-white/75 border-black/25'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: g.hex }}
                  />
                  <span>{g.name}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLightPumpkin}
            className="w-full h-11 rounded-2xl bg-gradient-to-r from-orange-600 to-red-700 hover:from-orange-500 hover:to-red-600 tbgm-permanent-white text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
          >
            <Flame className="w-4 h-4" />
            <span>Thắp Nến Đèn Bí Ngô Ma Quái</span>
          </button>
        </div>

        {/* 2. Trick or Treat + Witch Cauldron — open sections separated by clean dividers, zero nested boxes */}
        <div className="lg:col-span-6 space-y-6">
          {/* Trick or Treat */}
          <div className="pt-5 border-t border-orange-500/35 lg:pt-0 lg:border-t-0 space-y-3">
            <h3 className="font-display font-bold text-lg">
              2. Gõ Cửa Cho Kẹo Hay Bị Ghẹo (Trick or Treat)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {HALLOWEEN_TRICK_OR_TREAT_DOORS.map((door) => (
                <button
                  key={door.id}
                  type="button"
                  onClick={() => handleKnockDoor(door)}
                  className="p-3 rounded-2xl border border-red-500/45 bg-white/55 hover:bg-white/80 text-left cursor-pointer transition-all space-y-1"
                >
                  <div className="text-xl">{door.emoji}</div>
                  <div className="text-xs font-extrabold">{door.name}</div>
                  <div className="text-[10px] font-semibold opacity-80">Chạm để gõ cửa...</div>
                </button>
              ))}
            </div>

            {doorOutcome && (
              <div
                className={`pl-3.5 py-2 border-l-4 text-xs space-y-1 ${
                  doorOutcome.type === 'treat' ? 'border-amber-600' : 'border-purple-700'
                }`}
              >
                <div className="font-extrabold">
                  {doorOutcome.type === 'treat' ? '🍬 TREAT!' : '👻 TRICK!'} — {doorOutcome.doorName}
                </div>
                <p className="font-semibold leading-relaxed">{doorOutcome.text}</p>
              </div>
            )}
          </div>

          {/* Witch Cauldron */}
          <div className="pt-5 border-t border-purple-500/35 space-y-3">
            <h3 className="font-display font-bold text-lg">
              3. Vạc Thuốc Phù Thủy Nửa Đêm (Chọn tối đa 3 nguyên liệu)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {HALLOWEEN_POTION_INGREDIENTS.map((ing) => {
                const active = selectedIngredients.includes(ing.id);
                return (
                  <button
                    key={ing.id}
                    type="button"
                    onClick={() => toggleIngredient(ing.id)}
                    className={`p-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-all ${
                      active
                        ? 'bg-purple-700 border-purple-300 tbgm-permanent-white text-white shadow-sm'
                        : 'bg-white/55 hover:bg-white/75 border-purple-500/45'
                    }`}
                  >
                    {ing.emoji} {ing.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleBrewPotion}
              className="w-full h-11 rounded-2xl bg-gradient-to-r from-purple-700 to-fuchsia-800 hover:from-purple-600 hover:to-fuchsia-700 tbgm-permanent-white text-white font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Sparkles className="w-4 h-4" />
              <span>Khuấy Vạc Phù Thủy ({selectedIngredients.length}/3)</span>
            </button>

            {potionResult && (
              <div
                className="pl-3.5 py-2 border-l-4 space-y-1"
                style={{ borderColor: potionResult.color }}
              >
                <div className="text-xs font-extrabold">
                  🧪 {potionResult.name}
                </div>
                <p className="text-xs font-semibold">{potionResult.desc}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
