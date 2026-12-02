import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Wand2, ArrowLeft, Crown } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { getLevelFromExp } from '../../utils/levelSystem';
import { bakeryAudio } from '../../utils/helpers';

interface CandyTypeMeta {
  id: string;
  name: string;
  emoji: string;
  expGained: number;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại' | 'Thần Thoại';
  soundFn: () => void;
}

interface CandyParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  emoji: string;
}

const CANDY_TYPES: CandyTypeMeta[] = [
  {
    id: 'common',
    name: 'Kẹo Thường',
    emoji: '🍬',
    expGained: 350,
    rarity: 'Thường',
    soundFn: () => bakeryAudio.playSparkleMagicChime(),
  },
  {
    id: 'rare',
    name: 'Kẹo Mút Cầu Vồng',
    emoji: '🍭',
    expGained: 550,
    rarity: 'Hiếm',
    soundFn: () => bakeryAudio.playLuckyBoxRevealChime(false),
  },
  {
    id: 'epic',
    name: 'Cupcake Pha Lê',
    emoji: '🧁',
    expGained: 850,
    rarity: 'Sử Thi',
    soundFn: () => bakeryAudio.playLuckyBoxRevealChime(true),
  },
  {
    id: 'legendary',
    name: 'Vương Miện Kim Cương',
    emoji: '👑',
    expGained: 1500,
    rarity: 'Huyền Thoại',
    soundFn: () => bakeryAudio.playHauntedCircusFanfare(),
  },
  {
    id: 'celestial',
    name: 'Kẹo Sao Ngân Hà',
    emoji: '🌠',
    expGained: 2500,
    rarity: 'Thần Thoại',
    soundFn: () => bakeryAudio.playBakeryBell('special'),
  },
];

const RANDOM_EMOJI_POOL = ['🍬', '🍭', '🧁', '🍪', '🍫', '⭐', '🍓', '🎀', '✨', '🌠', '👑'];

function getCandyRank(exp: number) {
  if (exp >= 30000) return { name: '🍬 Thần Chủ Kẹo Ngọt', badge: 'border-fuchsia-400 bg-fuchsia-100' };
  if (exp >= 18000) return { name: '💎 Kim Cương Ngân Hà', badge: 'border-cyan-400 bg-cyan-100' };
  if (exp >= 10000) return { name: '⭐ Bạch Kim Phép Thuật', badge: 'border-purple-400 bg-purple-100' };
  if (exp >= 5000) return { name: '👑 Vàng Hoàng Gia', badge: 'border-amber-400 bg-amber-100' };
  if (exp >= 2000) return { name: '🥈 Bạc Lấp Lánh', badge: 'border-blue-400 bg-blue-100' };
  return { name: '🥉 Đồng Tập Sự', badge: 'border-rose-400 bg-rose-100' };
}

export const MagicalCandyMiniGameView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { updateEntertainment, pushToast, entertainment } = useBakery();
  const [candiesBaked, setCandiesBaked] = useState(0);
  const [minigameExp, setMinigameExp] = useState(0);
  const [clickPower, setClickPower] = useState(1);
  const [autoBakeLevel, setAutoBakeLevel] = useState(0);
  const [particles, setParticles] = useState<CandyParticle[]>([]);
  const [lastSpecialCandy, setLastSpecialCandy] = useState<CandyTypeMeta | null>(null);
  const nextParticleId = useRef(1);
  const cauldronRef = useRef<HTMLButtonElement>(null);

  const currentExp = Math.max(minigameExp, entertainment.exp || 0);
  const ovenLevel = Math.floor(currentExp / 2500) + 1;
  const ovenProgressPercent = Math.min(100, Math.round(((currentExp % 2500) / 2500) * 100));
  const currentCandyRank = getCandyRank(currentExp);

  const rollRandomCandy = useCallback((): CandyTypeMeta => {
    const roll = Math.random();
    if (ovenLevel >= 3 && roll < 0.08) return CANDY_TYPES[4]!;
    if (roll < 0.15) return CANDY_TYPES[3]!;
    if (roll < 0.35) return CANDY_TYPES[2]!;
    if (roll < 0.65) return CANDY_TYPES[1]!;
    return CANDY_TYPES[0]!;
  }, [ovenLevel]);

  // Zero-lag lightweight particle burst (no 60fps React re-render loop)
  const spawnParticles = useCallback(
    (clientX: number, clientY: number, candy: CandyTypeMeta, count = 2, currentOvenLv = 1) => {
      const burst: CandyParticle[] = [];
      const capped = Math.min(count, 4);
      for (let i = 0; i < capped; i++) {
        const emoji =
          currentOvenLv >= 2
            ? RANDOM_EMOJI_POOL[Math.floor(Math.random() * RANDOM_EMOJI_POOL.length)] || '🍬'
            : candy.emoji;
        burst.push({
          id: nextParticleId.current++,
          x: clientX + (Math.random() - 0.5) * 32,
          y: clientY + (Math.random() - 0.5) * 24,
          dx: Math.round((Math.random() - 0.5) * 90),
          dy: Math.round(-60 - Math.random() * 60),
          emoji,
        });
      }
      const createdIds = new Set(burst.map((p) => p.id));
      setParticles((prev) => [...prev.slice(-12), ...burst]);
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !createdIds.has(p.id)));
      }, 750);
    },
    []
  );

  // Auto-bake tick every second based on autoBakeLevel
  useEffect(() => {
    if (autoBakeLevel <= 0) return;
    const interval = window.setInterval(() => {
      const generated = autoBakeLevel * 2;
      setCandiesBaked((prev) => prev + generated);
      const candy = CANDY_TYPES[0]!;
      const expGain = autoBakeLevel * 120;
      setMinigameExp((prev) => prev + expGain);

      updateEntertainment((prev) => {
        const nextExp = (prev.exp || 0) + expGain;
        const currentCollected = prev.collectedCandies || {};
        const curCount = currentCollected[candy.id] || 0;
        return {
          ...prev,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          collectedCandies: {
            ...currentCollected,
            [candy.id]: curCount + generated,
          },
        };
      });

      if (cauldronRef.current) {
        const rect = cauldronRef.current.getBoundingClientRect();
        spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, candy, 1, ovenLevel);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [autoBakeLevel, ovenLevel, spawnParticles, updateEntertainment]);

  const handleBakeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rolledCandy = rollRandomCandy();
    rolledCandy.soundFn();
    setLastSpecialCandy(rolledCandy);

    const units = clickPower;
    setCandiesBaked((prev) => prev + units);
    const expGain = rolledCandy.expGained * units;
    setMinigameExp((prev) => prev + expGain);

    updateEntertainment((prev) => {
      const nextExp = (prev.exp || 0) + expGain;
      const currentCollected = prev.collectedCandies || {};
      const curCount = currentCollected[rolledCandy.id] || 0;
      return {
        ...prev,
        exp: nextExp,
        level: getLevelFromExp(nextExp),
        collectedCandies: {
          ...currentCollected,
          [rolledCandy.id]: curCount + units,
        },
      };
    });

    if (rolledCandy.rarity === 'Thần Thoại' || rolledCandy.rarity === 'Huyền Thoại') {
      pushToast(
        `🌟 KẸO CỰC HIẾM CẤP CAO! Nhận ngay ${rolledCandy.name} (+${rolledCandy.expGained} EXP)!`,
        'sparkle'
      );
    }

    spawnParticles(e.clientX, e.clientY, rolledCandy, 3, ovenLevel);
  };

  const handleUpgradeClickPower = () => {
    const cost = clickPower * 50;
    if (candiesBaked >= cost) {
      setCandiesBaked((prev) => prev - cost);
      setClickPower((prev) => prev + 1);
      pushToast(`Nâng cấp sức mạnh click thành công! (+1 Sức mạnh)`, 'sparkle');
    } else {
      pushToast(`Chưa đủ kẹo để nâng cấp! Cần ${cost} kẹo.`, 'error');
    }
  };

  const handleUpgradeAutoBake = () => {
    const cost = (autoBakeLevel + 1) * 120;
    if (candiesBaked >= cost) {
      setCandiesBaked((prev) => prev - cost);
      setAutoBakeLevel((prev) => prev + 1);
      pushToast(`Nâng cấp Lò Nướng Tự Động thành công! (Lv.${autoBakeLevel + 1})`, 'sparkle');
    } else {
      pushToast(`Chưa đủ kẹo để nâng cấp lò! Cần ${cost} kẹo.`, 'error');
    }
  };

  return (
    <div className="relative min-h-[75vh] flex flex-col items-center justify-between p-4 sm:p-8 overflow-hidden select-none tbgm-permanent-black">
      {/* Lightweight CSS-only falling/rising candy particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="fixed pointer-events-none z-50 text-2xl sm:text-3xl animate-bounce"
          style={{
            left: `${p.x + p.dx * 0.25}px`,
            top: `${p.y + p.dy * 0.35}px`,
            transition: 'transform 0.7s ease-out, opacity 0.7s ease-out',
          }}
        >
          {p.emoji}
        </span>
      ))}

      {/* Header bar */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-4 rounded-full bg-white/92 border border-rose-300 text-sm font-bold flex items-center gap-2 cursor-pointer hover:border-rose-500"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại Góc Giải Trí
        </button>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="px-4 py-2 rounded-2xl border-2 border-indigo-400 flex items-center gap-2 text-xs font-extrabold shadow-xs bg-white/92">
            <span>🔥 Lò Nướng Lv.{ovenLevel}</span>
            <div className="w-16 h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${ovenProgressPercent}%` }}
              />
            </div>
          </div>

          <div
            className={`px-4 py-2 rounded-2xl border-2 flex items-center gap-1.5 text-xs font-extrabold shadow-xs ${currentCandyRank.badge}`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{currentCandyRank.name}</span>
          </div>

          <div className="px-3 py-2 rounded-2xl bg-white/92 border border-rose-300 flex items-center gap-1.5 text-xs font-extrabold shadow-xs">
            <span>🍬 {candiesBaked.toLocaleString('vi-VN')}</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Cauldron / Oven Area */}
      <div className="flex flex-col items-center justify-center my-auto py-6 relative z-10 space-y-4">
        <div className="text-center space-y-1.5 rounded-3xl bg-white/90 border border-rose-200 px-5 py-3.5 shadow-sm">
          <h2 className="font-display font-bold text-xl sm:text-3xl flex items-center justify-center gap-2">
            <span>✨ Kẹo Ngọt Phép Thuật (Lò Lv.{ovenLevel}) ✨</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold opacity-85 max-w-md mx-auto">
            {ovenLevel === 1 &&
              'Lv.1: Mở khóa kẹo Thường & Mút Cầu Vồng. Nướng tiếp để lên Lv.2 mở hiệu ứng VFX tia sáng!'}
            {ovenLevel === 2 &&
              'Lv.2: Mở khóa Cupcake Pha Lê & Hiệu ứng VFX Sparkle Trail lấp lánh!'}
            {ovenLevel === 3 &&
              'Lv.3: Mở khóa Kẹo Sao Ngân Hà & Hiệu ứng Golden Burst rực rỡ!'}
            {ovenLevel >= 4 &&
              `Lv.${ovenLevel}: Lò Nướng Tối Thượng! Mở khóa toàn bộ kẹo Thần Thoại & Pháo Hoa Ngân Hà!`}{' '}
            (Đã mở khóa kẹo bay random nhiều loại).
          </p>
          {lastSpecialCandy && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 border border-rose-300 text-xs font-extrabold">
              <span>
                Mới nhận: {lastSpecialCandy.emoji} {lastSpecialCandy.name}
              </span>
              <span>(+{lastSpecialCandy.expGained} EXP)</span>
            </div>
          )}
        </div>

        {/* Magical Cauldron / Oven Button */}
        <button
          ref={cauldronRef}
          type="button"
          onClick={handleBakeClick}
          className="w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-gradient-to-br from-rose-300 via-pink-400 to-indigo-400 p-2 shadow-xl hover:scale-105 active:scale-95 transition-transform duration-100 cursor-pointer relative flex items-center justify-center"
          title="Nhấp liên tục để nướng kẹo hiếm!"
        >
          <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center text-6xl sm:text-7xl shadow-inner">
            <span>
              {ovenLevel >= 4 ? '🌌' : ovenLevel >= 3 ? '👑' : ovenLevel >= 2 ? '🧁' : '🧙‍♀️'}
            </span>
            <span className="text-xs font-display font-extrabold mt-2">
              NƯỚNG KẸO (Lv.{ovenLevel})!
            </span>
          </div>
        </button>
      </div>

      {/* Upgrade Store Panel */}
      <div className="w-full max-w-2xl rounded-3xl p-5 sm:p-6 border-2 border-rose-400 bg-white/92 shadow-md relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="font-display font-bold text-base flex items-center gap-2 justify-center sm:justify-start">
            <Wand2 className="w-5 h-5" />
            <span>Nâng Cấp Phép Thuật Nướng Kẹo</span>
          </h4>
          <p className="text-xs font-semibold opacity-80">
            Tăng sức mạnh click hoặc mua Lò Nướng Tự Động để sản xuất kẹo mỗi giây!
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleUpgradeClickPower}
            className="h-10 px-4 rounded-2xl text-xs font-extrabold bg-rose-200 hover:bg-rose-300 border border-rose-400 cursor-pointer shadow-xs"
          >
            Sức Mạnh (+{clickPower}) · {clickPower * 50} 🍬
          </button>
          <button
            type="button"
            onClick={handleUpgradeAutoBake}
            className="h-10 px-4 rounded-2xl text-xs font-extrabold bg-amber-100 hover:bg-amber-200 border border-amber-400 cursor-pointer shadow-xs"
          >
            Lò Tự Động (Lv.{autoBakeLevel}) · {(autoBakeLevel + 1) * 120} 🍬
          </button>
        </div>
      </div>
    </div>
  );
};
