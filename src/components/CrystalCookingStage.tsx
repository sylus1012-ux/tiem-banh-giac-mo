import React, { useEffect, useState } from 'react';
import { Shuffle, Sparkles, X } from 'lucide-react';
import { CandyIcon, KonpeitoIcon, StarIcon } from './KonpeitoIcon';
import { bakeryAudio } from '../utils/helpers';
import { triggerSparkleMagicBurst } from '../utils/confetti';

export interface ThreeCurrencySnapshot {
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
}

export interface CookingStageSession {
  mode: 'fry' | 'pizza' | 'midnight' | 'sauce';
  dishId?: string;
  dishName: string;
  dishEmoji: string;
  subtitle?: string;
  rewardCoins: number;
  rewardExp: number;
  note?: string;
}

interface CrystalCookingStageProps {
  session: CookingStageSession | null;
  onComplete: (session: CookingStageSession) => ThreeCurrencySnapshot;
  onClose: () => void;
}

interface CuteCookingEffectTheme {
  id: string;
  title: string;
  badgeEmoji: string;
  floaters: [string, string, string, string];
  potGradient: string;
  cardGradient: string;
  faceCooking: string;
  faceDone: string;
  sweetLine: string;
}

const RANDOM_COOKING_EFFECTS: CuteCookingEffectTheme[] = [
  {
    id: 'honey-hearts',
    title: 'Mật Ong Trái Tim Ngọt Ngào',
    badgeEmoji: '💖',
    floaters: ['💖', '🍯', '🌸', '✨'],
    potGradient: 'from-pink-100 via-rose-50 to-amber-100 border-pink-400',
    cardGradient: 'from-pink-100 via-rose-50 to-white border-pink-400',
    faceCooking: '•̀ᴗ•́',
    faceDone: '♡‿♡',
    sweetLine: 'Bọt mật ong trái tim bay lên thơm ngọt lịm luôn anh ơi!',
  },
  {
    id: 'crystal-bubbles',
    title: 'Bọt Tuyết Pha Lê Mây Bồng',
    badgeEmoji: '🫧',
    floaters: ['🫧', '☁️', '💎', '✨'],
    potGradient: 'from-sky-100 via-cyan-50 to-white border-sky-400',
    cardGradient: 'from-sky-100 via-cyan-50 to-white border-sky-400',
    faceCooking: '◕ᴗ◕',
    faceDone: '◕‿◕',
    sweetLine: 'Bong bóng pha lê xanh nổ lách tách mát lành siêu đáng yêu!',
  },
  {
    id: 'starlight-magic',
    title: 'Phép Thuật Sao Rơi Lấp Lánh',
    badgeEmoji: '🌟',
    floaters: ['⭐', '🌟', '🪄', '💫'],
    potGradient: 'from-amber-100 via-yellow-50 to-sky-100 border-amber-400',
    cardGradient: 'from-amber-100 via-sky-50 to-white border-amber-400',
    faceCooking: '☆ᴗ☆',
    faceDone: '★‿★',
    sweetLine: 'Bụi sao lấp lánh rắc nhẹ khiến món ăn tỏa sáng lung linh!',
  },
  {
    id: 'bunny-cream',
    title: 'Bơ Sữa Thỏ Ngọc Đáng Yêu',
    badgeEmoji: '🐰',
    floaters: ['🐰', '🧈', '🍓', '🎀'],
    potGradient: 'from-rose-100 via-amber-50 to-pink-100 border-rose-400',
    cardGradient: 'from-rose-100 via-amber-50 to-white border-rose-400',
    faceCooking: '≧◡≦',
    faceDone: 'ˆ◡ˆ',
    sweetLine: 'Thỏ Ngọc nhảy múa quanh nồi bơ sữa thơm béo ngây ngất!',
  },
  {
    id: 'mint-snow',
    title: 'Tuyết Pha Lê Bạc Hà Mát Lạnh',
    badgeEmoji: '❄️',
    floaters: ['❄️', '🩵', '💎', '🌿'],
    potGradient: 'from-cyan-100 via-emerald-50 to-sky-100 border-cyan-400',
    cardGradient: 'from-cyan-100 via-sky-50 to-white border-cyan-400',
    faceCooking: '◡ᴗ◡',
    faceDone: '✿‿✿',
    sweetLine: 'Làn sương tuyết pha lê dịu dàng ôm trọn hương vị giòn tan!',
  },
];

const COOK_STEPS: Record<CookingStageSession['mode'], string[]> = {
  fry: [
    'Ướp gia vị mật ong & áo lớp bột tuyết pha lê...',
    'Thả vào chảo dầu sôi xèo xèo ánh pha lê xanh...',
    'Chiên vàng rụm nổ lách tách · Rưới sốt thơm lừng!',
    'Ra lò nóng hổi siêu giòn — Mời anh thưởng thức nha! ✨',
  ],
  pizza: [
    'Nhào đế bánh mềm thơm & phết sốt đặc biệt...',
    'Rải ngập phô mai kéo sợi & xếp topping đầy ụ...',
    'Đút vào Lò Pha Lê Xanh nướng vàng giòn thơm phức!',
    'Ting! Pizza nóng hổi kéo sợi đã sẵn sàng! 🍕✨',
  ],
  midnight: [
    'Thắp ngọn nến pha lê xanh lúc 00:00...',
    'Trộn gia vị ánh trăng & hương thảo bí mật...',
    'Hâm nóng món ăn đêm thơm lừng huyền bí...',
    'Đã hoàn tất món 00:00 — Thực khách bí ẩn cực kỳ hài lòng! 🕯️✨',
  ],
  sauce: [
    'Đun nóng nồi bơ mật ong & nguyên liệu bí mật...',
    'Khuấy đều tay theo vòng xoáy ánh pha lê xanh...',
    'Sốt cô sánh bóng mượt thơm nức mũi cả gian bếp!',
    'Ting! Hũ sốt pha lê thượng hạng đã ra lò! 🍯✨',
  ],
};

function pickRandomEffect(excludeId?: string): CuteCookingEffectTheme {
  const pool = excludeId
    ? RANDOM_COOKING_EFFECTS.filter((e) => e.id !== excludeId)
    : RANDOM_COOKING_EFFECTS;
  return pool[Math.floor(Math.random() * pool.length)] || RANDOM_COOKING_EFFECTS[0];
}

export const CrystalCookingStageModal: React.FC<CrystalCookingStageProps> = ({
  session,
  onComplete,
  onClose,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [earned, setEarned] = useState<ThreeCurrencySnapshot | null>(null);
  const [effect, setEffect] = useState<CuteCookingEffectTheme>(() => pickRandomEffect());

  useEffect(() => {
    if (!session) return;
    setEffect((prev) => pickRandomEffect(prev.id));
    setStepIdx(0);
    setDone(false);
    setEarned(null);
    bakeryAudio.playChime();

    const t1 = window.setTimeout(() => setStepIdx(1), 620);
    const t2 = window.setTimeout(() => setStepIdx(2), 1280);
    const t3 = window.setTimeout(() => {
      setStepIdx(3);
      setDone(true);
      bakeryAudio.playChime();
      triggerSparkleMagicBurst();
      const result = onComplete(session);
      setEarned(result);
    }, 2050);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
    // Intentionally keyed on session identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  if (!session) return null;

  const steps = COOK_STEPS[session.mode];
  const progressPct = done ? 100 : Math.min(92, (stepIdx + 1) * 30);
  const isMidnight = session.mode === 'midnight';

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label={`Đang nấu ${session.dishName}`}
    >
      <div
        className={`relative w-full max-w-md rounded-3xl border-2 p-6 shadow-2xl overflow-hidden tbgm-permanent-black bg-gradient-to-b ${
          isMidnight
            ? 'from-indigo-100 via-sky-50 to-white border-indigo-400'
            : effect.cardGradient
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full border border-sky-400 bg-white/95 inline-flex items-center justify-center cursor-pointer"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Cute Animated Cooking Pot / Random Sweet Effects */}
        <div className="relative h-48 flex flex-col items-center justify-center">
          <span className="absolute top-2 left-1/5 text-xl tbgm-cook-float-1 pointer-events-none select-none">
            {effect.floaters[0]}
          </span>
          <span className="absolute top-4 right-1/5 text-lg tbgm-cook-float-2 pointer-events-none select-none">
            {effect.floaters[1]}
          </span>
          <span className="absolute top-1 left-1/2 -translate-x-1/2 text-lg tbgm-cook-float-3 pointer-events-none select-none">
            {isMidnight ? '🕯️' : effect.floaters[2]}
          </span>
          <span className="absolute bottom-3 left-1/4 text-base tbgm-cook-float-2 pointer-events-none select-none">
            {effect.floaters[3]}
          </span>
          <span className="absolute bottom-4 right-1/4 text-base tbgm-cook-float-1 pointer-events-none select-none">
            {effect.floaters[0]}
          </span>

          <div className={`relative tbgm-cook-bounce ${done ? 'scale-105 transition-transform' : ''}`}>
            <div
              className={`w-32 h-32 rounded-[2rem] border-4 flex flex-col items-center justify-center shadow-lg relative bg-gradient-to-br ${
                isMidnight
                  ? 'from-indigo-200 via-sky-100 to-white border-indigo-500'
                  : effect.potGradient
              }`}
            >
              {!done && (
                <>
                  <span className="absolute -top-2 left-6 w-3.5 h-3.5 rounded-full bg-sky-300/90 border border-white tbgm-cook-bubble-1" />
                  <span className="absolute -top-3 right-7 w-4 h-4 rounded-full bg-amber-300/90 border border-white tbgm-cook-bubble-2" />
                  <span className="absolute -top-1 left-1/2 w-2.5 h-2.5 rounded-full bg-pink-300/90 border border-white tbgm-cook-bubble-1" />
                </>
              )}

              <span className="text-5xl leading-none drop-shadow-xs">{session.dishEmoji}</span>
              <div className="mt-1.5 flex items-center gap-2 text-[11px] font-black tracking-widest">
                <span className="w-2 h-1.5 rounded-full bg-pink-400/90 inline-block" />
                <span>{done ? effect.faceDone : effect.faceCooking}</span>
                <span className="w-2 h-1.5 rounded-full bg-pink-400/90 inline-block" />
              </div>
            </div>
          </div>
        </div>

        <div className="text-center space-y-2.5">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/92 border border-sky-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {effect.badgeEmoji} {effect.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEffect((prev) => pickRandomEffect(prev.id));
                bakeryAudio.playChime();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white hover:bg-sky-100 border border-sky-400 cursor-pointer"
              title="Random hiệu ứng nấu ăn ngọt ngào khác"
            >
              <Shuffle className="w-3 h-3" />
              <span>Đổi hiệu ứng</span>
            </button>
          </div>

          <h3 className="font-display font-extrabold text-lg sm:text-xl leading-snug">
            {session.dishName}
          </h3>

          <p className="text-xs sm:text-sm font-semibold min-h-[2.2rem]">{steps[stepIdx]}</p>
          <p className="text-[11px] italic font-bold">{effect.sweetLine}</p>

          <div className="h-2.5 w-full rounded-full bg-sky-200/80 overflow-hidden border border-sky-400">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-amber-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {done && (
            <div className="pt-2 space-y-2.5">
              <div className="rounded-2xl p-3 bg-white/90 border-2 border-sky-300 text-xs font-extrabold space-y-1.5">
                <div>🎁 Phần thưởng 3 loại tiền ảo &amp; EXP (+1 Dấu Tem Quán):</div>
                {earned && (
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-0.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-100 border border-sky-300 font-mono-num">
                      <KonpeitoIcon size="xs" />
                      <span>+{earned.dreamTotal.toLocaleString('vi-VN')} Dream</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-pink-100 border border-pink-300 font-mono-num">
                      <CandyIcon size="xs" />
                      <span>+{earned.candyTotal.toLocaleString('vi-VN')} Candy</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 font-mono-num">
                      <StarIcon size="xs" />
                      <span>+{earned.starTotal.toLocaleString('vi-VN')} Star</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 border border-emerald-300 font-mono-num">
                      <span>+{session.rewardExp} EXP</span>
                    </span>
                  </div>
                )}
              </div>
              {session.note && <p className="text-xs italic font-semibold">{session.note}</p>}
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-2xl font-extrabold text-sm bg-gradient-to-r from-sky-200 via-cyan-200 to-amber-200 border-2 border-sky-500 hover:brightness-95 shadow-sm cursor-pointer"
              >
                Thưởng thức ngay! 😋✨
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface LiveSvgPizzaProps {
  rimColor: string;
  sauceColor: string;
  selectedToppings: Array<{ id: string; emoji: string }>;
  isBaking?: boolean;
}

const TOPPING_COORDS: Array<[number, number]> = [
  [50, 26],
  [70, 38],
  [72, 62],
  [50, 74],
  [28, 62],
  [30, 38],
  [50, 50],
  [40, 32],
  [62, 50],
  [38, 64],
  [60, 30],
  [44, 52],
];

export const LiveSvgPizzaPreview: React.FC<LiveSvgPizzaProps> = ({
  rimColor,
  sauceColor,
  selectedToppings,
  isBaking = false,
}) => {
  return (
    <div className="relative w-52 h-52 sm:w-56 sm:h-56 mx-auto flex items-center justify-center select-none">
      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full drop-shadow-md ${isBaking ? 'animate-spin' : ''}`}
        style={isBaking ? { animationDuration: '6s' } : undefined}
        aria-label="Xem trước chiếc Pizza tự chọn"
      >
        <circle cx="50" cy="50" r="46" fill={rimColor} stroke="#92400e" strokeWidth="1.5" />
        <circle cx="50" cy="50" r="40" fill="#fde68a" />
        <circle cx="50" cy="50" r="37" fill={sauceColor} opacity="0.92" />
        <circle cx="50" cy="50" r="34" fill="#fef08a" opacity="0.58" />
        <g stroke="#b45309" strokeWidth="0.6" strokeDasharray="2 2" opacity="0.45">
          <line x1="50" y1="6" x2="50" y2="94" />
          <line x1="6" y1="50" x2="94" y2="50" />
          <line x1="18" y1="18" x2="82" y2="82" />
          <line x1="82" y1="18" x2="18" y2="82" />
        </g>
        {selectedToppings.map((t, idx) => {
          const p1 = TOPPING_COORDS[idx % TOPPING_COORDS.length];
          const p2 = TOPPING_COORDS[(idx + 4) % TOPPING_COORDS.length];
          return (
            <g key={t.id}>
              <text x={p1[0]} y={p1[1]} textAnchor="middle" dominantBaseline="central" fontSize="11">
                {t.emoji}
              </text>
              <text x={p2[0]} y={p2[1]} textAnchor="middle" dominantBaseline="central" fontSize="9.5">
                {t.emoji}
              </text>
            </g>
          );
        })}
      </svg>
      {isBaking && (
        <div className="absolute -top-2 -right-2 px-2.5 py-1 rounded-full bg-amber-200 border border-amber-500 tbgm-permanent-black text-[11px] font-extrabold shadow-md">
          🔥 Đang nướng...
        </div>
      )}
    </div>
  );
};
