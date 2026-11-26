import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Gift, Sparkles, Trophy, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  SWEET_LEVEL_UP_EVENT,
  triggerSweetLevelUpEffect,
  type SweetLevelUpCelebrationDetail,
} from '../utils/confetti';
import {
  getLevelFromExp,
  getLevelRewardSpec,
  getRealmForLevel,
  type LevelRewardRarity,
} from '../utils/levelSystem';
import { bakeryAudio } from '../utils/helpers';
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

interface ActiveLevelBurst {
  detail: SweetLevelUpCelebrationDetail;
  stickers: FloatingSticker[];
  sparkles: RadialSparkle[];
}

const RARITY_PILL_CLASSES: Record<LevelRewardRarity, string> = {
  Thường:
    'bg-zinc-100/90 dark:bg-zinc-800/80 tbgm-permanent-black border-zinc-300/70 dark:border-zinc-700',
  Hiếm:
    'bg-sky-100/90 dark:bg-sky-950/70 tbgm-permanent-black border-sky-300/70 dark:border-sky-700',
  'Sử Thi':
    'bg-purple-100/90 dark:bg-purple-950/70 tbgm-permanent-black border-purple-300/70 dark:border-purple-700',
  'Huyền Thoại':
    'bg-amber-100/90 dark:bg-amber-950/70 tbgm-permanent-black border-amber-300/80 dark:border-amber-600',
};

function createLevelUpParticles(detail: SweetLevelUpCelebrationDetail): {
  stickers: FloatingSticker[];
  sparkles: RadialSparkle[];
} {
  const { emojis } = detail.theme;
  const levelEmojis = [...emojis, '👑', '🎉', '💫'];

  const stickers: FloatingSticker[] = Array.from({ length: 24 }, (_, i) => {
    const emoji = levelEmojis[i % levelEmojis.length];
    return {
      id: `lvl-${detail.burstId}-st-${i}`,
      emoji,
      leftPercent: 5 + ((i * 4.1 + Math.random() * 8) % 90),
      startBottomPercent: -4 + Math.random() * 22,
      sizePx: 20 + Math.round(Math.random() * 18),
      delayMs: Math.round(Math.random() * 520),
      durationMs: 1900 + Math.round(Math.random() * 950),
      driftX: Math.round((Math.random() - 0.5) * 120),
      rotateDeg: Math.round((Math.random() - 0.5) * 48),
    };
  });

  const sparkles: RadialSparkle[] = Array.from({ length: 14 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
    const radius = 95 + Math.random() * 88;
    return {
      id: `lvl-${detail.burstId}-sp-${i}`,
      emoji: levelEmojis[(i + 2) % levelEmojis.length],
      dx: Math.round(Math.cos(angle) * radius),
      dy: Math.round(Math.sin(angle) * radius),
      sizePx: 18 + Math.round(Math.random() * 14),
      delayMs: Math.round(Math.random() * 150),
    };
  });

  return { stickers, sparkles };
}

export const LevelUpCelebration: React.FC = () => {
  const { loading, entertainment, claimLevelReward } = useBakery();

  const [bursts, setBursts] = useState<ActiveLevelBurst[]>([]);
  const [popup, setPopup] = useState<SweetLevelUpCelebrationDetail | null>(null);
  const [hovered, setHovered] = useState(false);

  const prevLevelRef = useRef<number | null>(null);
  const popupTimerRef = useRef<number | null>(null);
  const burstTimersRef = useRef<number[]>([]);

  const currentLevel = useMemo(
    () => getLevelFromExp(entertainment.exp),
    [entertainment.exp]
  );

  // Detect any real level-up automatically across all EXP sources (never fires on initial hydration)
  useEffect(() => {
    if (loading) {
      prevLevelRef.current = null;
      return;
    }

    if (prevLevelRef.current === null) {
      prevLevelRef.current = currentLevel;
      return;
    }

    if (currentLevel > prevLevelRef.current) {
      const fromLevel = prevLevelRef.current;
      const toLevel = currentLevel;
      prevLevelRef.current = currentLevel;

      const theme = triggerSweetLevelUpEffect({
        fromLevel,
        toLevel,
        totalExp: entertainment.exp,
        extraColors: [
          entertainment.konpeitoTierColors?.UR || '#c026d3',
          entertainment.konpeitoTierColors?.SSS || '#f59e0b',
          entertainment.konpeitoTierColors?.S || '#ff1e8a',
          entertainment.candyTierColors?.['S+'] || '#f9a8d4',
          entertainment.starTierColors?.F || '#f472b6',
        ],
      });

      const notes = theme?.chimeNotes ?? [880, 1108.73, 1318.51];
      notes.forEach((freq, idx) => {
        window.setTimeout(() => bakeryAudio.playChime(freq), idx * 95);
      });
      window.setTimeout(() => bakeryAudio.playChime(1567.98), notes.length * 95);
    } else if (currentLevel < prevLevelRef.current) {
      prevLevelRef.current = currentLevel;
    }
  }, [loading, currentLevel, entertainment.exp, entertainment.konpeitoTierColors, entertainment.candyTierColors, entertainment.starTierColors]);

  // Listen for SWEET_LEVEL_UP_EVENT to animate stickers and show the compact unlocked reward popup
  useEffect(() => {
    const handleLevelUp = (ev: Event) => {
      const customEv = ev as CustomEvent<SweetLevelUpCelebrationDetail>;
      const detail = customEv.detail;
      if (!detail) return;

      const { stickers, sparkles } = createLevelUpParticles(detail);
      const nextBurst: ActiveLevelBurst = { detail, stickers, sparkles };

      setBursts((prev) => [...prev.slice(-2), nextBurst]);
      setPopup(detail);

      const waveTimer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.detail.burstId !== detail.burstId));
      }, 3300);
      burstTimersRef.current.push(waveTimer);
    };

    window.addEventListener(SWEET_LEVEL_UP_EVENT, handleLevelUp);
    return () => {
      window.removeEventListener(SWEET_LEVEL_UP_EVENT, handleLevelUp);
      burstTimersRef.current.forEach((id) => window.clearTimeout(id));
      burstTimersRef.current = [];
    };
  }, []);

  // Auto-dismiss compact popup after 12s unless hovered
  useEffect(() => {
    if (popupTimerRef.current !== null) {
      window.clearTimeout(popupTimerRef.current);
      popupTimerRef.current = null;
    }
    if (!popup || hovered) return;
    const activeId = popup.burstId;
    popupTimerRef.current = window.setTimeout(() => {
      setPopup((cur) => (cur?.burstId === activeId ? null : cur));
    }, 12000);
    return () => {
      if (popupTimerRef.current !== null) {
        window.clearTimeout(popupTimerRef.current);
        popupTimerRef.current = null;
      }
    };
  }, [popup, hovered]);

  const claimedSet = useMemo(
    () => new Set(entertainment.claimedLevelRewards || []),
    [entertainment.claimedLevelRewards]
  );

  const unlockedSpecs = useMemo(() => {
    if (!popup) return [];
    // Keep specs ordered newest/highest first so the newly reached level stands out
    return [...popup.unlockedLevels]
      .reverse()
      .map((lvl) => getLevelRewardSpec(lvl));
  }, [popup]);

  if (bursts.length === 0 && !popup) return null;

  const unclaimedInPopup = popup
    ? popup.unlockedLevels.filter((lvl) => !claimedSet.has(lvl))
    : [];
  const allClaimedInPopup = Boolean(popup) && unclaimedInPopup.length === 0;
  const topRealm = popup ? getRealmForLevel(popup.toLevel) : null;
  const primarySpec = unlockedSpecs[0] || null;
  const extraSpecsCount = Math.max(0, unlockedSpecs.length - 3);

  const combinedTotals = unlockedSpecs.reduce(
    (acc, spec) => {
      acc.dream += spec.dreamTotal;
      acc.candy += spec.candyAmount;
      acc.star += spec.starAmount;
      return acc;
    },
    { dream: 0, candy: 0, star: 0 }
  );

  const handleClaimUnlockedFromPopup = () => {
    if (!popup || unclaimedInPopup.length === 0) return;
    for (const lvl of unclaimedInPopup) {
      claimLevelReward(lvl);
    }
  };

  return (
    <>
      {/* Non-blocking cute rising stickers & sparkle particles */}
      {bursts.length > 0 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[96] pointer-events-none overflow-hidden select-none"
        >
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

              <div className="absolute left-1/2 bottom-[24%] sm:left-auto sm:right-48 sm:bottom-36 -translate-x-1/2 sm:translate-x-0">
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
        </div>
      )}

      {/* Compact Interactive Sweet Level-Up Reward Popup */}
      {popup && primarySpec && topRealm && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label={`Chúc mừng đạt Lv.${popup.toLevel}`}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="fixed z-[98] bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-5 sm:bottom-5 w-[calc(100%-1.5rem)] max-w-sm pointer-events-auto"
        >
          <div
            key={popup.burstId}
            className={`animate-tbgm-sweet-banner relative rounded-3xl border-2 border-white/85 dark:border-rose-300/35 bg-gradient-to-br ${popup.theme.cardGradient} backdrop-blur-md p-4 space-y-3`}
            style={{
              boxShadow: `0 20px 46px -12px ${popup.theme.glowColor}, 0 0 0 1px rgba(255,255,255,0.45) inset`,
            }}
          >
            {/* Top row: cute theme badge + close */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border bg-white/70 dark:bg-black/30 border-rose-200/80 dark:border-rose-500/40 tbgm-permanent-black">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span className="truncate">{popup.theme.label}</span>
              </span>
              <button
                type="button"
                onClick={() => setPopup(null)}
                aria-label="Đóng thông báo lên cấp"
                className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-white/75 dark:bg-black/35 border border-rose-200/80 dark:border-rose-700/60 hover:border-rose-400 text-[var(--tbgm-text)] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Level Up Title + Realm */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/85 dark:bg-black/35 border border-rose-200/80 dark:border-rose-700/60 flex items-center justify-center text-3xl shrink-0 shadow-xs">
                <span className="animate-tbgm-mascot-hop inline-block">
                  {popup.theme.heroEmoji}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="font-display font-black text-base text-[var(--tbgm-text)] leading-tight">
                    {popup.unlockedLevels.length > 1
                      ? `Lên Lv.${popup.fromLevel.toLocaleString('vi-VN')} → Lv.${popup.toLevel.toLocaleString('vi-VN')}!`
                      : `Đạt Cấp Mới · Lv.${popup.toLevel.toLocaleString('vi-VN')}!`}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${topRealm.badgeClass}`}
                  >
                    <span>{topRealm.emoji}</span>
                    <span>{topRealm.name}</span>
                  </span>
                  {popup.unlockedLevels.length > 1 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold bg-rose-500 text-white">
                      +{popup.unlockedLevels.length} cấp
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="text-[11px] font-semibold text-[var(--tbgm-muted)] leading-snug">
              {popup.praise}
            </p>

            {/* Unlocked Level Reward Box */}
            <div className="p-3 rounded-2xl bg-white/85 dark:bg-black/35 border border-rose-200/80 dark:border-rose-700/60 space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wide text-[var(--tbgm-primary)] flex items-center gap-1">
                <Gift className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Phần thưởng đã mở khoá{' '}
                  {popup.unlockedLevels.length > 1
                    ? `(${popup.unlockedLevels.length} cấp mới)`
                    : `(Lv.${popup.toLevel.toLocaleString('vi-VN')})`}
                </span>
              </div>

              {/* Show up to 3 newly unlocked reward titles */}
              <div className="space-y-1.5">
                {unlockedSpecs.slice(0, 3).map((spec) => (
                  <div
                    key={spec.level}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-base shrink-0">{spec.rewardEmoji}</span>
                      <span className="font-bold text-[var(--tbgm-text)] truncate">
                        {unlockedSpecs.length > 1 ? `Lv.${spec.level}: ` : ''}
                        {spec.rewardTitle}
                      </span>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${RARITY_PILL_CLASSES[spec.rarity]}`}
                    >
                      {spec.rarity}
                    </span>
                  </div>
                ))}
                {extraSpecsCount > 0 && (
                  <div className="text-[10px] font-semibold text-[var(--tbgm-muted)]">
                    … và +{extraSpecsCount} phần thưởng cấp độ khác đã mở khoá!
                  </div>
                )}
              </div>

              {/* Currency totals unlocked */}
              <div className="pt-1.5 border-t border-rose-200/60 dark:border-rose-800/50 flex items-center gap-2 flex-wrap font-mono-num text-[11px] font-extrabold tbgm-permanent-black">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800/70">
                  <KonpeitoIcon size="xs" tier="A" />
                  +{combinedTotals.dream.toLocaleString('vi-VN')} Dream
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-50 dark:bg-pink-950/60 border border-pink-200/80 dark:border-pink-800/70">
                  <CandyIcon size="xs" />
                  +{combinedTotals.candy.toLocaleString('vi-VN')} Candy
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/70">
                  <StarIcon size="xs" />
                  +{combinedTotals.star.toLocaleString('vi-VN')} Star
                </span>
              </div>
            </div>

            {/* Instant Claim CTA */}
            <div className="flex items-center justify-between gap-2">
              {allClaimedInPopup ? (
                <span className="w-full h-9 px-3.5 rounded-full text-xs font-bold bg-emerald-100/95 dark:bg-emerald-950/70 tbgm-permanent-black border border-emerald-300/80 dark:border-emerald-700 inline-flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Đã nhận &amp; lưu vào Kho Quà Level ✓</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleClaimUnlockedFromPopup}
                  className="w-full h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Gift className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {unclaimedInPopup.length > 1
                      ? `Nhận & Lưu kho ${unclaimedInPopup.length} quà mới 🎁`
                      : `Nhận & Lưu kho quà Lv.${popup.toLevel.toLocaleString('vi-VN')} 🎁`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
