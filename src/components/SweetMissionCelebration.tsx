import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  SEAL_MAGIC_EVENT,
  SWEET_CELEBRATION_EVENT,
  type SealMagicBurstDetail,
  type SweetMissionCelebrationDetail,
} from '../utils/confetti';
import { AoiHeartCrestAvatar } from './AoiHeartCrestAvatar';
import { resolveKuromiSafeAvatar } from './KuromiFaceLogo';
import { CandyIcon, KonpeitoIcon, StarIcon } from './KonpeitoIcon';

interface FloatingSticker {
  id: string;
  emoji: string;
  leftPercent: number;
  startBottomPercent: number;
  sizePx: number;
  delayMs: number;
  durationMs: number;
  driftX: number;
  rotateDeg: number;
}

interface RadialSparkle {
  id: string;
  emoji: string;
  dx: number;
  dy: number;
  sizePx: number;
  delayMs: number;
}

interface ActiveBurst {
  detail: SweetMissionCelebrationDetail;
  stickers: FloatingSticker[];
  sparkles: RadialSparkle[];
}

function createBurstParticles(detail: SweetMissionCelebrationDetail): {
  stickers: FloatingSticker[];
  sparkles: RadialSparkle[];
} {
  const { emojis } = detail.theme;
  const stickers: FloatingSticker[] = Array.from({ length: 22 }, (_, i) => {
    const emoji = emojis[i % emojis.length];
    return {
      id: `${detail.burstId}-st-${i}`,
      emoji,
      leftPercent: 6 + ((i * 4.2 + Math.random() * 8) % 88),
      startBottomPercent: -4 + Math.random() * 24,
      sizePx: 20 + Math.round(Math.random() * 18),
      delayMs: Math.round(Math.random() * 480),
      durationMs: 1750 + Math.round(Math.random() * 950),
      driftX: Math.round((Math.random() - 0.5) * 110),
      rotateDeg: Math.round((Math.random() - 0.5) * 46),
    };
  });

  const sparkles: RadialSparkle[] = Array.from({ length: 12 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.28;
    const radius = 92 + Math.random() * 84;
    return {
      id: `${detail.burstId}-sp-${i}`,
      emoji: emojis[(i + 1) % emojis.length],
      dx: Math.round(Math.cos(angle) * radius),
      dy: Math.round(Math.sin(angle) * radius),
      sizePx: 18 + Math.round(Math.random() * 14),
      delayMs: Math.round(Math.random() * 140),
    };
  });

  return { stickers, sparkles };
}

export const SweetMissionCelebration: React.FC = () => {
  const { activeUserAccount } = useBakery();
  const [bursts, setBursts] = useState<ActiveBurst[]>([]);
  const [banner, setBanner] = useState<SweetMissionCelebrationDetail | null>(null);
  const [sealCameo, setSealCameo] = useState<SealMagicBurstDetail | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const cameoTimerRef = useRef<number | null>(null);
  const burstTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const handleCelebration = (ev: Event) => {
      const customEv = ev as CustomEvent<SweetMissionCelebrationDetail>;
      const detail = customEv.detail;
      if (!detail) return;

      const { stickers, sparkles } = createBurstParticles(detail);
      const nextBurst: ActiveBurst = { detail, stickers, sparkles };

      // Keep at most 3 overlapping particle waves so rapid claims stay silky smooth
      setBursts((prev) => [...prev.slice(-2), nextBurst]);
      setBanner(detail);
      setSealCameo(null);

      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      bannerTimerRef.current = window.setTimeout(() => {
        setBanner((current) => (current?.burstId === detail.burstId ? null : current));
      }, 3000);

      const waveTimer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.detail.burstId !== detail.burstId));
      }, 3100);
      burstTimersRef.current.push(waveTimer);
    };

    const handleSealMagic = (ev: Event) => {
      const detail = (ev as CustomEvent<SealMagicBurstDetail>).detail;
      if (!detail?.effect) return;
      setSealCameo(detail);

      if (cameoTimerRef.current !== null) {
        window.clearTimeout(cameoTimerRef.current);
      }
      cameoTimerRef.current = window.setTimeout(() => {
        setSealCameo((current) => (current?.burstId === detail.burstId ? null : current));
      }, 2700);
    };

    window.addEventListener(SWEET_CELEBRATION_EVENT, handleCelebration);
    window.addEventListener(SEAL_MAGIC_EVENT, handleSealMagic);
    return () => {
      window.removeEventListener(SWEET_CELEBRATION_EVENT, handleCelebration);
      window.removeEventListener(SEAL_MAGIC_EVENT, handleSealMagic);
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      if (cameoTimerRef.current !== null) {
        window.clearTimeout(cameoTimerRef.current);
      }
      burstTimersRef.current.forEach((id) => window.clearTimeout(id));
      burstTimersRef.current = [];
    };
  }, []);

  if (bursts.length === 0 && !banner && !sealCameo) return null;

  const avatarUrl = resolveKuromiSafeAvatar(activeUserAccount?.avatarUrl);
  const frameId = activeUserAccount?.frameId || 'heart-aoi-mystic';
  const displayName = activeUserAccount?.displayName || 'Kuromi';

  return (
    <div
      aria-live="polite"
      className="fixed inset-0 z-[95] pointer-events-none overflow-hidden select-none"
    >
      {/* Floating kawaii sweet sticker waves */}
      {bursts.map((burst) => (
        <React.Fragment key={burst.detail.burstId}>
          {burst.stickers.map((item) => (
            <span
              key={item.id}
              className="absolute bottom-0 animate-tbgm-sweet-rise will-change-transform drop-shadow-sm"
              style={
                {
                  left: `${item.leftPercent}%`,
                  bottom: `${item.startBottomPercent}%`,
                  fontSize: `${item.sizePx}px`,
                  animationDelay: `${item.delayMs}ms`,
                  animationDuration: `${item.durationMs}ms`,
                  '--sweet-drift-x': `${item.driftX}px`,
                  '--sweet-rot': `${item.rotateDeg}deg`,
                } as React.CSSProperties
              }
            >
              {item.emoji}
            </span>
          ))}

          {/* Radial center pop sparkles */}
          <div className="absolute left-1/2 top-[22%] -translate-x-1/2 -translate-y-1/2">
            {burst.sparkles.map((sp) => (
              <span
                key={sp.id}
                className="absolute left-0 top-0 animate-tbgm-sweet-burst will-change-transform"
                style={
                  {
                    fontSize: `${sp.sizePx}px`,
                    animationDelay: `${sp.delayMs}ms`,
                    '--sweet-dx': `${sp.dx}px`,
                    '--sweet-dy': `${sp.dy}px`,
                  } as React.CSSProperties
                }
              >
                {sp.emoji}
              </span>
            ))}
          </div>
        </React.Fragment>
      ))}

      {/* Cute pastel reward ribbon banner with enchanted Con Dấu crest */}
      {banner && (
        <div className="absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md px-1">
          <div
            key={banner.burstId}
            className={`animate-tbgm-sweet-banner relative rounded-3xl border-2 border-white/85 dark:border-rose-300/35 bg-gradient-to-br ${banner.theme.cardGradient} px-5 pt-4 pb-4 text-center`}
            style={{
              boxShadow: `0 18px 42px -10px ${banner.theme.glowColor}, 0 0 0 1px rgba(255,255,255,0.45) inset`,
            }}
          >
            {/* Enchanted Con Dấu Magic Showcase */}
            <div className="flex flex-col items-center mb-2">
              <AoiHeartCrestAvatar
                avatarUrl={avatarUrl}
                frameId={frameId}
                displayName={displayName}
                size="md"
                showSeal
                forcedSealMagic={{
                  burstId: banner.burstId,
                  effect: banner.sealMagic,
                  questTitle: banner.questTitle,
                }}
              />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-extrabold border mb-2 tracking-wide bg-white/75 dark:bg-black/25 tbgm-permanent-black">
              <Sparkles className="w-3 h-3 text-rose-500" />
              <span className="tbgm-permanent-black">
                {banner.sealMagic.label}
              </span>
              <Sparkles className="w-3 h-3 text-amber-500" />
            </div>

            <div className="flex items-center justify-center gap-2.5">
              <span className="text-3xl sm:text-4xl animate-tbgm-mascot-hop inline-block">
                {banner.theme.heroEmoji}
              </span>
              <div className="text-left min-w-0 tbgm-permanent-black">
                <div className="font-display font-extrabold text-sm sm:text-base leading-snug">
                  {banner.praise}
                </div>
                {banner.questTitle && (
                  <div className="text-[11px] truncate mt-0.5">
                    Daily Mission: {banner.questTitle}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-2 flex-wrap font-mono-num text-xs font-extrabold tbgm-permanent-black">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/30 border border-rose-200/80 dark:border-rose-400/30">
                <KonpeitoIcon size="xs" tier="A" />
                +{banner.dreamTotal} Dream
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/30 border border-pink-200/80 dark:border-pink-400/30">
                <CandyIcon size="xs" />
                +{banner.candyTotal} Candy
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/30 border border-amber-200/80 dark:border-amber-400/30">
                <StarIcon size="xs" />
                +{banner.starTotal} Star
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/30 border border-violet-200/80 dark:border-violet-400/30">
                +{banner.rewardExp} EXP
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Standalone Con Dấu Magic Cameo when a quest hits 100% completion inside an activity */}
      {!banner && sealCameo && (
        <div className="absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm px-1">
          <div
            key={sealCameo.burstId}
            className="animate-tbgm-sweet-banner relative rounded-3xl border border-indigo-300/65 bg-gradient-to-br from-[#0f172a]/92 via-[#1e1b4b]/92 to-[#3b0764]/92 px-4 py-3.5 text-center text-white shadow-2xl"
          >
            <div className="flex flex-col items-center">
              <AoiHeartCrestAvatar
                avatarUrl={avatarUrl}
                frameId={frameId}
                displayName={displayName}
                size="md"
                showSeal
                forcedSealMagic={sealCameo}
              />
              <div className="mt-1.5 text-xs font-extrabold text-pink-200">
                ✨ {sealCameo.effect.label}
              </div>
              {sealCameo.questTitle && (
                <div className="mt-0.5 text-[11px] font-semibold text-sky-100/90 truncate max-w-full">
                  Xong nhiệm vụ: {sealCameo.questTitle} — Vào nhận quà ngay!
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
