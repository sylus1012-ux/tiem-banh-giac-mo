import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Footprints, Heart, Sparkles } from 'lucide-react';
import type { SpiritPet } from '../types';

interface GardenSpiritStrollProps {
  spirits: SpiritPet[];
  selectedSpiritId: string | null | undefined;
  onSelectSpirit: (spiritId: string | null) => void;
  onInteractSpirit: (spirit: SpiritPet) => void;
  zoneName: string;
  zoneEmoji: string;
  readyCropCount: number;
  growingCropCount: number;
  placedDecorEmojis: string[];
  animationsEnabled: boolean;
  activeSeasonId?: string;
  activeWeatherEmoji?: string;
  activeWeatherName?: string;
  activeWeatherReaction?: string;
}

interface EmoteBubble {
  icon: string;
  text: string;
  key: number;
}

const GENERAL_EMOTES: Array<{ icon: string; text: (name: string, zone: string) => string }> = [
  { icon: '💖', text: (n, z) => `${n} đang vui vẻ tung tăng quanh ${z}!` },
  { icon: '🦋', text: (n) => `${n} vừa đuổi theo một chú bướm xinh xắn~` },
  { icon: '🌸', text: (n) => `${n} khẽ ngửi hương hoa thơm dịu trong vườn.` },
  { icon: '🎵', text: (n) => `${n} đang ngân nga giai điệu ngọt ngào ♪` },
  { icon: '✨', text: (n) => `${n} phát hiện tia nắng lấp lánh trên lá!` },
  { icon: '🍀', text: (n) => `${n} tìm thấy chiếc cỏ bốn lá may mắn!` },
  { icon: '🌈', text: (n) => `${n} thích bầu không khí trong lành ở đây quá!` },
  { icon: '🐾', text: (n, z) => `${n} để lại những dấu chân nhỏ xinh khắp ${z}.` },
  { icon: '🎀', text: (n) => `${n} xoay một vòng thật đáng yêu để khoe chủ nhân!` },
  { icon: '💤', text: (n) => `${n} khẽ ngáp nhỏ rồi lại chạy đi khám phá tiếp~` },
];

const READY_CROP_EMOTES: Array<{ icon: string; text: (name: string) => string }> = [
  { icon: '🍓', text: (n) => `${n} đánh hơi thấy nông sản chín thơm lừng rồi kìa!` },
  { icon: '🎉', text: (n) => `${n} vẫy đuôi báo hiệu vườn đang có cây sẵn sàng thu hoạch!` },
  { icon: '😋', text: (n) => `${n} nhìn mấy luống cây chín mọng mà thích mê~` },
];

const GROWING_CROP_EMOTES: Array<{ icon: string; text: (name: string) => string }> = [
  { icon: '🌱', text: (n) => `${n} đang nhẹ nhàng cổ vũ mấy mầm cây mau lớn!` },
  { icon: '💧', text: (n) => `${n} ghé thăm từng ô đất xem cây có khát nước không~` },
  { icon: '🌼', text: (n) => `${n} thì thầm lời chúc ngọt ngào cho luống cây đang lớn.` },
];

const PET_TAP_EMOTES: Array<{ icon: string; text: (name: string) => string }> = [
  { icon: '🥰', text: (n) => `${n} ríu rít thích mê khi được bạn xoa đầu trong vườn!` },
  { icon: '💞', text: (n) => `${n} dụi đầu thật ấm áp và nhảy cẫng lên vui sướng!` },
  { icon: '🌟', text: (n) => `${n} tỏa ánh sáng lấp lánh chúc vụ mùa thật bội thu!` },
  { icon: '🎶', text: (n) => `${n} cười tít mắt, tình cảm thêm gắn kết!` },
];

const DECOR_SPOTS = [
  { left: '8%', top: '24%' },
  { left: '26%', top: '72%' },
  { left: '48%', top: '20%' },
  { left: '68%', top: '74%' },
  { left: '86%', top: '26%' },
  { left: '92%', top: '66%' },
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const GardenSpiritStroll: React.FC<GardenSpiritStrollProps> = React.memo(({
  spirits,
  selectedSpiritId,
  onSelectSpirit,
  onInteractSpirit,
  zoneName,
  zoneEmoji,
  readyCropCount,
  growingCropCount,
  placedDecorEmojis,
  animationsEnabled,
  activeSeasonId,
  activeWeatherEmoji,
  activeWeatherName,
  activeWeatherReaction,
}) => {
  const strollingSpirit = useMemo(() => {
    if (!selectedSpiritId) return null;
    return spirits.find((sp) => sp.id === selectedSpiritId) || null;
  }, [spirits, selectedSpiritId]);

  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 24, y: 54 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [isHopping, setIsHopping] = useState(false);
  const [emote, setEmote] = useState<EmoteBubble | null>(null);
  const lastTapRef = useRef<number>(0);

  const buildRandomEmote = (spiritName: string): EmoteBubble => {
    const pool: Array<{ icon: string; msg: string }> = GENERAL_EMOTES.map((e) => ({
      icon: e.icon,
      msg: e.text(spiritName, zoneName),
    }));
    if (activeWeatherReaction && activeWeatherEmoji) {
      pool.push({
        icon: activeWeatherEmoji,
        msg: `${spiritName} ${activeWeatherReaction}`,
      });
      pool.push({
        icon: activeWeatherEmoji,
        msg: `${spiritName} ${activeWeatherReaction}`,
      });
    }
    if (activeSeasonId === 'night') {
      pool.push({
        icon: '🌙',
        msg: `${spiritName} đang đuổi theo những đốm đom đóm phát sáng trong Vườn Đêm Ánh Sao!`,
      });
    } else if (activeSeasonId === 'rainbow') {
      pool.push({
        icon: '🌈',
        msg: `${spiritName} nhảy tung tăng dưới vòm Cầu Vồng Kẹo Mây bảy sắc!`,
      });
    } else if (activeSeasonId === 'weather') {
      pool.push({
        icon: '🌦️',
        msg: `${spiritName} lắng nghe tiếng chuông gió ngân vang trên Đảo Mây Vườn Thời Tiết!`,
      });
    }
    if (readyCropCount > 0) {
      READY_CROP_EMOTES.forEach((e) =>
        pool.push({ icon: e.icon, msg: e.text(spiritName) })
      );
      READY_CROP_EMOTES.forEach((e) =>
        pool.push({ icon: e.icon, msg: e.text(spiritName) })
      );
    }
    if (growingCropCount > 0) {
      GROWING_CROP_EMOTES.forEach((e) =>
        pool.push({ icon: e.icon, msg: e.text(spiritName) })
      );
    }
    const chosen = pickRandom(pool);
    return { icon: chosen.icon, text: chosen.msg, key: Date.now() + Math.random() };
  };

  // Trigger initial greeting emote when spirit, zone, season, or weather changes
  useEffect(() => {
    if (!strollingSpirit) {
      setEmote(null);
      return;
    }
    setEmote(buildRandomEmote(strollingSpirit.name));
  }, [strollingSpirit?.id, zoneName, activeSeasonId, activeWeatherName]);

  // Smooth autonomous strolling loop inside the garden promenade
  useEffect(() => {
    if (!strollingSpirit) return;

    let walkStopTimer: number | undefined;

    const triggerStrollStep = () => {
      setPos((prev) => {
        const nextX = Math.round(12 + Math.random() * 76);
        const nextY = Math.round(34 + Math.random() * 44);
        setFacingLeft(nextX < prev.x);
        return { x: nextX, y: nextY };
      });
      setIsWalking(true);
      if (walkStopTimer) window.clearTimeout(walkStopTimer);
      walkStopTimer = window.setTimeout(() => {
        setIsWalking(false);
      }, 2800);

      // Show a fresh random expression icon on most stroll stops
      if (Math.random() < 0.82) {
        setEmote(buildRandomEmote(strollingSpirit.name));
      }
    };

    const intervalMs = animationsEnabled ? 4200 : 6500;
    const timer = window.setInterval(triggerStrollStep, intervalMs);
    return () => {
      window.clearInterval(timer);
      if (walkStopTimer) window.clearTimeout(walkStopTimer);
    };
  }, [
    strollingSpirit?.id,
    strollingSpirit?.name,
    zoneName,
    readyCropCount,
    growingCropCount,
    animationsEnabled,
  ]);

  const handleTapSpirit = () => {
    if (!strollingSpirit) return;
    const chosen = pickRandom(PET_TAP_EMOTES);
    setEmote({
      icon: chosen.icon,
      text: chosen.text(strollingSpirit.name),
      key: Date.now() + Math.random(),
    });
    setIsHopping(true);
    window.setTimeout(() => setIsHopping(false), 700);

    const now = Date.now();
    if (now - lastTapRef.current >= 2200) {
      lastTapRef.current = now;
      onInteractSpirit(strollingSpirit);
    }
  };

  return (
    <div className="bakery-card rounded-3xl p-4 space-y-3 border-2 border-sky-200/85 dark:border-blue-400/70">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="text-sm font-black flex items-center gap-1.5 flex-wrap">
            <Footprints className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
            <span>Linh Thú Đi Dạo Trong Vườn</span>
            {strollingSpirit ? (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-blue-800 border border-sky-300/60">
                {strollingSpirit.emoji} {strollingSpirit.name} · Lv.{strollingSpirit.level}
              </span>
            ) : (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-black/5 text-[var(--tbgm-muted)]">
                Chưa chọn bé ra vườn
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--tbgm-muted)]">
            {strollingSpirit
              ? `Bé ${strollingSpirit.name} đang dạo chơi tại ${zoneEmoji} ${zoneName} · Bấm vào bé để vuốt ve & nhận EXP thân thiết!`
              : 'Chọn một bé Linh Thú bạn đã sở hữu để cho bé ra dạo quanh các luống hoa và biểu cảm ngẫu nhiên.'}
          </p>
        </div>

        {strollingSpirit && (
          <button
            type="button"
            onClick={() => onSelectSpirit(null)}
            className="px-3 h-8 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/80 hover:border-[var(--tbgm-primary)] cursor-pointer shrink-0"
          >
            🏠 Cho bé về nghỉ
          </button>
        )}
      </div>

      {/* Horizontal selector of owned spirits */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {spirits.map((sp) => {
          const active = strollingSpirit?.id === sp.id;
          return (
            <button
              key={sp.id}
              type="button"
              onClick={() => onSelectSpirit(active ? null : sp.id)}
              className={`shrink-0 px-3 py-1.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                active
                  ? 'bg-sky-600 text-white border-transparent shadow-xs'
                  : 'border-[var(--tbgm-border)] bg-white/80 hover:border-sky-400'
              }`}
              title={
                active
                  ? `Bấm để gọi ${sp.name} về nhà`
                  : `Cho ${sp.name} (${sp.species}) ra đi dạo trong vườn`
              }
            >
              <span className="text-base leading-none">{sp.emoji}</span>
              <span>{sp.name}</span>
              <span
                className={`text-[10px] font-mono-num ${
                  active ? 'text-white/90' : 'text-[var(--tbgm-muted)]'
                }`}
              >
                Lv.{sp.level}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live interactive strolling lawn */}
      {strollingSpirit && (
        <div
          className={`relative h-36 sm:h-40 rounded-2xl overflow-hidden border transition-colors duration-500 ${
            activeSeasonId === 'night'
              ? 'border-indigo-400/75 bg-gradient-to-b from-indigo-950/85 via-purple-950/80 to-slate-900/85'
              : activeSeasonId === 'rainbow'
                ? 'border-pink-300/80 bg-gradient-to-r from-pink-100/75 via-amber-100/70 to-sky-100/75'
                : activeSeasonId === 'weather'
                  ? 'border-cyan-300/85 bg-gradient-to-r from-sky-100/80 via-indigo-100/75 to-pink-100/80'
                  : 'border-emerald-300/70 dark:border-blue-400/60 bg-gradient-to-b from-sky-100/60 via-emerald-100/55 to-lime-100/65 dark:from-sky-100/75 dark:via-blue-100/70 dark:to-emerald-100/75'
          }`}
        >
          {/* Soft sunbeam / moonbeam & meadow floor curve */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t to-transparent ${
              activeSeasonId === 'night'
                ? 'from-indigo-500/25'
                : activeSeasonId === 'rainbow'
                  ? 'from-pink-300/35'
                  : activeSeasonId === 'weather'
                    ? 'from-sky-300/35'
                    : 'from-emerald-300/35'
            }`}
          />

          {/* Ambient placed decor / zone flora along the walkway */}
          {DECOR_SPOTS.map((spot, idx) => {
            const decorEmoji = placedDecorEmojis[idx];
            const fallbackFlora =
              activeSeasonId === 'night'
                ? idx % 2 === 0
                  ? '🏮'
                  : '✨'
                : activeSeasonId === 'rainbow'
                  ? idx % 2 === 0
                    ? '🌈'
                    : '🍬'
                  : activeSeasonId === 'weather'
                    ? idx % 2 === 0
                      ? '🎐'
                      : '🌦️'
                    : idx % 2 === 0
                      ? '🌼'
                      : '🌿';
            return (
              <span
                key={`stroll-prop-${idx}`}
                aria-hidden="true"
                className="pointer-events-none absolute select-none text-lg sm:text-xl opacity-80"
                style={{ left: spot.left, top: spot.top }}
              >
                {decorEmoji || fallbackFlora}
              </span>
            );
          })}

          {/* Zone & Weather badge top-left */}
          <div className="pointer-events-none absolute top-2 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/85 border border-emerald-200/80 inline-flex items-center gap-1 shadow-2xs">
            <span>{zoneEmoji}</span>
            <span>{zoneName}</span>
            {activeWeatherEmoji && activeWeatherName && (
              <span className="text-pink-600 font-black">
                · {activeWeatherEmoji} {activeWeatherName}
              </span>
            )}
            {readyCropCount > 0 && (
              <span className="text-emerald-700 font-black">· ✨ {readyCropCount} chín</span>
            )}
          </div>

          {/* Affection badge top-right */}
          <div className="pointer-events-none absolute top-2 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/85 border border-pink-200/80 inline-flex items-center gap-1 shadow-2xs">
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            <span>Thân thiết {strollingSpirit.affection}%</span>
          </div>

          {/* Wandering Spirit Pet */}
          <button
            type="button"
            onClick={handleTapSpirit}
            aria-label={`Vuốt ve bé ${strollingSpirit.name} đang dạo vườn`}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group focus:outline-none z-10"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transition: animationsEnabled
                ? 'left 3s ease-in-out, top 3s ease-in-out'
                : 'left 0.4s ease, top 0.4s ease',
            }}
          >
            {/* Random expressive reaction icon bubble above spirit */}
            {emote && (
              <div
                key={emote.key}
                className="animate-tbgm-spirit-emote pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-white/95 border border-pink-200 shadow-sm text-base leading-none flex items-center justify-center whitespace-nowrap"
              >
                <span>{emote.icon}</span>
              </div>
            )}

            {/* Spirit body + soft color halo + gentle walking hop */}
            <div
              className={`relative flex flex-col items-center ${
                isHopping
                  ? 'animate-tbgm-mascot-hop'
                  : isWalking && animationsEnabled
                    ? 'animate-tbgm-spirit-stroll'
                    : ''
              }`}
            >
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl border-2 border-white/90 shadow-md group-hover:scale-110 transition-transform"
                style={{
                  backgroundColor: `${strollingSpirit.color}dd`,
                  transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
                }}
              >
                {strollingSpirit.emoji}
              </div>
              {/* Soft ground shadow */}
              <div className="w-9 h-1.5 rounded-full bg-emerald-900/20 mt-1" />
              <span className="mt-0.5 px-2 py-0.5 rounded-full bg-white/90 border border-sky-200 text-[10px] font-black whitespace-nowrap shadow-2xs">
                {strollingSpirit.name}
              </span>
            </div>
          </button>

          {/* Live narrative reaction caption bottom bar */}
          {emote && (
            <div className="pointer-events-none absolute bottom-2 inset-x-2.5 flex justify-center">
              <div className="px-3 py-1 rounded-full bg-white/88 border border-sky-200/80 text-[11px] font-bold inline-flex items-center gap-1.5 max-w-full truncate shadow-2xs">
                <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                <span className="truncate">
                  {emote.icon} {emote.text}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});
