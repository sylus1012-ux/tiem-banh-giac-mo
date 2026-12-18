import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Anchor, ArrowUpRight, Fish, Sparkles, TrendingUp } from 'lucide-react';
import {
  COIN_GRIND_IMAGES,
  FISH_GRIND_SPECIES,
  FISHING_GRIND_RODS,
  type FishGrindRarity,
  type FishGrindSpeciesDef,
} from '../../../data/coinGrindData';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../../components/KonpeitoIcon';
import { bakeryAudio } from '../../../utils/helpers';
import { useCoinGrindRewards } from './useCoinGrindRewards';

interface FishingGrindZoneProps {
  onOpenDeepLink?: (locationId: string) => void;
}

type FishingPhase = 'IDLE' | 'WAITING' | 'REELING' | 'RESULT';

const RARITY_STYLES: Record<FishGrindRarity, { text: string; border: string; bg: string }> = {
  Thường: {
    text: 'text-slate-700 dark:text-slate-200',
    border: 'border-slate-300 dark:border-slate-700',
    bg: 'bg-slate-50/90 dark:bg-slate-900/50',
  },
  Hiếm: {
    text: 'text-sky-700 dark:text-sky-300',
    border: 'border-sky-300 dark:border-sky-700',
    bg: 'bg-sky-50/90 dark:bg-sky-950/40',
  },
  'Sử Thi': {
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-300 dark:border-purple-700',
    bg: 'bg-purple-50/90 dark:bg-purple-950/40',
  },
  'Huyền Thoại': {
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-400 dark:border-amber-600',
    bg: 'bg-amber-50/95 dark:bg-amber-950/45',
  },
};

export const FishingGrindZone: React.FC<FishingGrindZoneProps> = ({ onOpenDeepLink }) => {
  const { state, updateState, totalDream, spendDreamCoins, grantReward } = useCoinGrindRewards();
  const [phase, setPhase] = useState<FishingPhase>('IDLE');
  const [streak, setStreak] = useState(0);
  const [cursorPct, setCursorPct] = useState(50);
  const [sweetStartPct, setSweetStartPct] = useState(38);
  const [lastResult, setLastResult] = useState<{
    fish: FishGrindSpeciesDef;
    perfect: boolean;
    dream: number;
    candy: number;
    star: number;
    exp: number;
  } | null>(null);
  const [imgError, setImgError] = useState(false);

  const waitTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const cursorValRef = useRef(50);
  const dirRef = useRef(1);
  const lastFrameRef = useRef(0);

  const activeRod = useMemo(
    () => FISHING_GRIND_RODS.find((r) => r.tier === state.fishingRodTier) || FISHING_GRIND_RODS[0],
    [state.fishingRodTier]
  );
  const nextRod = useMemo(
    () => FISHING_GRIND_RODS.find((r) => r.tier === state.fishingRodTier + 1) || null,
    [state.fishingRodTier]
  );

  const stopLoops = useCallback(() => {
    if (waitTimerRef.current !== null) {
      window.clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopLoops();
  }, [stopLoops]);

  useEffect(() => {
    if (phase !== 'REELING') return;
    lastFrameRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      const speed = 115; // % per second
      let nextPos = cursorValRef.current + dirRef.current * speed * dt;
      if (nextPos >= 98) {
        nextPos = 98;
        dirRef.current = -1;
      } else if (nextPos <= 2) {
        nextPos = 2;
        dirRef.current = 1;
      }
      cursorValRef.current = nextPos;
      setCursorPct(nextPos);
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase]);

  const rollCatch = useCallback(
    (isPerfect: boolean): FishGrindSpeciesDef => {
      const bonus = (isPerfect ? 22 : 0) + activeRod.rareBonusPct;
      const roll = Math.random() * 100;
      let targetRarity: FishGrindRarity = 'Thường';
      if (roll < Math.min(18, 4 + bonus * 0.22)) targetRarity = 'Huyền Thoại';
      else if (roll < Math.min(42, 16 + bonus * 0.45)) targetRarity = 'Sử Thi';
      else if (roll < Math.min(76, 44 + bonus * 0.65)) targetRarity = 'Hiếm';

      const pool = FISH_GRIND_SPECIES.filter((f) => f.rarity === targetRarity);
      return pool[Math.floor(Math.random() * pool.length)] || FISH_GRIND_SPECIES[0];
    },
    [activeRod.rareBonusPct]
  );

  const handleCastLine = useCallback(() => {
    stopLoops();
    setPhase('WAITING');
    setLastResult(null);
    bakeryAudio.playChime(523.25);
    const waitMs = 950 + Math.floor(Math.random() * 1150);
    waitTimerRef.current = window.setTimeout(() => {
      const sweetWidth = activeRod.sweetSpotWidthPct;
      const start = Math.floor(14 + Math.random() * (72 - sweetWidth));
      setSweetStartPct(start);
      cursorValRef.current = 6;
      dirRef.current = 1;
      setCursorPct(6);
      setPhase('REELING');
      bakeryAudio.playChime(783.99);
    }, waitMs);
  }, [stopLoops, activeRod.sweetSpotWidthPct]);

  const handleHookNow = useCallback(() => {
    if (phase !== 'REELING') return;
    stopLoops();
    const pos = cursorValRef.current;
    const sweetEnd = sweetStartPct + activeRod.sweetSpotWidthPct;
    const isPerfect = pos >= sweetStartPct && pos <= sweetEnd;
    const caught = rollCatch(isPerfect);
    const mult = activeRod.coinMultiplier * (isPerfect ? 1.45 : 0.9);
    const dream = Math.round(caught.dreamReward * mult);
    const candy = Math.round(caught.candyReward * mult);
    const star = Math.round(caught.starReward * mult);
    const exp = Math.round(caught.expReward * mult);

    const nextStreak = isPerfect ? streak + 1 : 0;
    setStreak(nextStreak);

    updateState((prev) => ({
      ...prev,
      totalFishCaught: prev.totalFishCaught + 1,
      bestFishStreak: Math.max(prev.bestFishStreak, nextStreak),
      fishCatchCounts: {
        ...prev.fishCatchCounts,
        [caught.id]: (prev.fishCatchCounts[caught.id] || 0) + 1,
      },
    }));

    const isRareOrBetter = caught.rarity !== 'Thường';
    grantReward({
      zone: 'fishing',
      title: `Câu trúng ${caught.name}${isPerfect ? ' (Perfect)' : ''}`,
      dream,
      candy,
      star,
      exp,
      dailyQuestLocationIds: ['ho-cau-ca'],
      missionIncrements: {
        'fish-catch': 1,
        'fish-perfect': isPerfect || isRareOrBetter ? 1 : 0,
      },
      sound: isPerfect || isRareOrBetter ? 'magic' : 'chime',
      toastText: `${caught.emoji} Câu được ${caught.name} (${caught.rarity})! +${dream} Dream`,
    });

    setLastResult({
      fish: caught,
      perfect: isPerfect,
      dream,
      candy,
      star,
      exp,
    });
    setPhase('RESULT');
  }, [phase, stopLoops, sweetStartPct, activeRod, rollCatch, streak, updateState, grantReward]);

  const handleUpgradeRod = () => {
    if (!nextRod) return;
    const ok = spendDreamCoins(
      nextRod.upgradeCostDream,
      `mua ${nextRod.name}`
    );
    if (!ok) return;
    updateState((prev) => ({
      ...prev,
      fishingRodTier: nextRod.tier,
    }));
  };

  const unlockedSpeciesCount = useMemo(
    () => FISH_GRIND_SPECIES.filter((f) => (state.fishCatchCounts[f.id] || 0) > 0).length,
    [state.fishCatchCounts]
  );

  return (
    <div className="space-y-5">
      {/* Zone Visual Header */}
      <div className="relative rounded-2xl overflow-hidden border border-sky-200/80 dark:border-sky-800/70 bg-slate-900">
        {!imgError ? (
          <img
            src={COIN_GRIND_IMAGES.fishing}
            alt="Minh họa Hồ Câu Cá Pha Lê"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-44 sm:h-52 object-cover"
          />
        ) : (
          <div className="w-full h-44 sm:h-52 bg-gradient-to-br from-indigo-900 via-sky-800 to-teal-900 flex items-center justify-center text-5xl">
            🎣🐟🐬
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3 text-white">
          <div className="space-y-1">
            <div className="text-xs font-medium text-sky-200 tracking-wide">
              {activeRod.emoji} {activeRod.name} (×{activeRod.coinMultiplier.toFixed(2)} xu) · Đã câu {state.totalFishCaught.toLocaleString('vi-VN')} con · Chuỗi chuẩn: {streak}
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
              🎣 Hồ Câu Cá Pha Lê
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {nextRod && (
              <button
                type="button"
                onClick={handleUpgradeRod}
                disabled={totalDream < nextRod.upgradeCostDream}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>Đổi {nextRod.name} ({nextRod.upgradeCostDream.toLocaleString('vi-VN')} Dream)</span>
              </button>
            )}
            {onOpenDeepLink && (
              <button
                type="button"
                onClick={() => onOpenDeepLink('ho-cau-ca')}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
              >
                <span>Hồ 40 Địa Điểm</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Fishing Deck */}
      <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-[var(--tbgm-text)]">
            {phase === 'IDLE' && 'Sẵn sàng thả mồi xuống mặt hồ hoàng hôn'}
            {phase === 'WAITING' && 'Đang chờ cá cắn câu... giữ tập trung nhé'}
            {phase === 'REELING' && 'Cá đã cắn câu! Bấm Giật Cần khi kim đi vào vùng vàng'}
            {phase === 'RESULT' && (lastResult?.perfect ? 'Cú giật Perfect! Thưởng nhân 1.45× xu' : 'Đã kéo cá lên bờ thành công')}
          </div>
          <span className="text-xs font-mono-num text-[var(--tbgm-muted)]">
            Sổ tay hồ: {unlockedSpeciesCount}/{FISH_GRIND_SPECIES.length} loài
          </span>
        </div>

        {/* Timing Meter */}
        <div className="space-y-2">
          <div className="relative h-10 rounded-xl bg-slate-200/90 dark:bg-slate-800 border border-[var(--tbgm-border)] overflow-hidden select-none">
            {/* Sweet spot zone */}
            <div
              className="absolute inset-y-0 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 border-x-2 border-amber-600/80 transition-all"
              style={{
                left: `${sweetStartPct}%`,
                width: `${activeRod.sweetSpotWidthPct}%`,
              }}
            />
            {/* Moving bobber needle */}
            <div
              className="absolute top-1 bottom-1 w-2.5 -ml-1 rounded-full bg-rose-600 shadow-sm ring-2 ring-white"
              style={{
                left: `${cursorPct}%`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--tbgm-muted)]">
            <span>Trúng vùng vàng = Perfect (+45% xu &amp; tăng tỉ lệ cá quý)</span>
            <span className="font-mono-num">Kỷ lục chuỗi: {state.bestFishStreak}</span>
          </div>
        </div>

        {/* Result Banner */}
        {phase === 'RESULT' && lastResult && (
          <div
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-4 ${RARITY_STYLES[lastResult.fish.rarity].bg} ${RARITY_STYLES[lastResult.fish.rarity].border}`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white/90 dark:bg-black/35 border border-[var(--tbgm-border)] flex items-center justify-center text-4xl shrink-0">
                {lastResult.fish.emoji}
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className={RARITY_STYLES[lastResult.fish.rarity].text}>
                    {lastResult.fish.rarity}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--tbgm-muted)] font-mono-num">
                    {lastResult.fish.weightKg}
                  </span>
                  {lastResult.perfect && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-600 dark:text-amber-300">Perfect Hit</span>
                    </>
                  )}
                </div>
                <div className="font-display font-bold text-lg text-[var(--tbgm-text)] mt-0.5">
                  {lastResult.fish.name}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm font-mono-num font-bold text-[var(--tbgm-text)]">
              <span className="inline-flex items-center gap-1">
                <KonpeitoIcon size="sm" />+{lastResult.dream}
              </span>
              <span className="inline-flex items-center gap-1">
                <CandyIcon size="sm" />+{lastResult.candy}
              </span>
              <span className="inline-flex items-center gap-1">
                <StarIcon size="sm" />+{lastResult.star}
              </span>
              <span className="text-xs text-emerald-700 dark:text-emerald-300">
                +{lastResult.exp} EXP
              </span>
            </div>
          </div>
        )}

        {/* Primary Action Control */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {phase === 'IDLE' || phase === 'RESULT' ? (
            <button
              type="button"
              onClick={handleCastLine}
              className="min-h-[48px] px-8 py-3 rounded-xl bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Anchor className="w-4 h-4 shrink-0" />
              <span>{phase === 'RESULT' ? 'Thả Câu Lần Nữa' : 'Thả Cần Câu Ngay'}</span>
            </button>
          ) : phase === 'WAITING' ? (
            <button
              type="button"
              disabled
              className="min-h-[48px] px-8 py-3 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50/90 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100 text-sm font-bold inline-flex items-center gap-2 opacity-80"
            >
              <Fish className="w-4 h-4 animate-bounce shrink-0" />
              <span>Đang chờ cá cắn mồi...</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleHookNow}
              className="min-h-[48px] px-10 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-md active:scale-95 transition-transform"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Giật Cần Ngay!</span>
            </button>
          )}
        </div>
      </div>

      {/* Caught Species Mini Index */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-[var(--tbgm-text)]">
          Bộ Sưu Tập Cá Hồ Pha Lê ({unlockedSpeciesCount}/{FISH_GRIND_SPECIES.length})
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {FISH_GRIND_SPECIES.map((fish) => {
            const count = state.fishCatchCounts[fish.id] || 0;
            const style = RARITY_STYLES[fish.rarity];
            return (
              <div
                key={fish.id}
                className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                  count > 0
                    ? `${style.bg} ${style.border}`
                    : 'border-[var(--tbgm-border)] bg-white/50 dark:bg-black/20 opacity-65'
                }`}
              >
                <span className="text-xl shrink-0">{count > 0 ? fish.emoji : '❔'}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                    {count > 0 ? fish.name : 'Chưa câu'}
                  </div>
                  <div className="text-[10px] font-mono-num text-[var(--tbgm-muted)]">
                    {fish.rarity} · ×{count}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
