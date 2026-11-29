import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Play, RotateCcw, Snowflake, Sparkles, Star, Trophy, Zap } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { triggerClickSparkleAt } from '../utils/sparkleMagicBus';
import type { Character } from '../types';

type CatcherKind = 'normal' | 'golden' | 'slow' | 'bonus-time';
type GamePhase = 'idle' | 'playing' | 'ended';

interface CatcherCandidate {
  id: string;
  name: string;
  avatar?: string;
  emoji: string;
}

interface FallingCharacter {
  uid: number;
  candidate: CatcherCandidate;
  kind: CatcherKind;
  xPct: number; // 10..90
  yPx: number;
  speedPxPerSec: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  sizePx: number;
}

interface CatchPopup {
  id: number;
  xPct: number;
  yPx: number;
  text: string;
  accent: 'normal' | 'golden' | 'slow' | 'time';
}

const FALLBACK_MASCOTS: CatcherCandidate[] = [
  { id: 'mascot-1', name: 'Bánh Dâu', emoji: '🍓' },
  { id: 'mascot-2', name: 'Thỏ Kem', emoji: '🐰' },
  { id: 'mascot-3', name: 'Sóc Vàng', emoji: '🐿️' },
  { id: 'mascot-4', name: 'Mèo Mây', emoji: '🐱' },
  { id: 'mascot-5', name: 'Bánh Sao', emoji: '🧁' },
];

const ROUND_DURATION_SEC = 30;
const ARENA_HEIGHT_PX = 340;
const BEST_SCORE_STORAGE_KEY = 'tbgm_char_catcher_best_v1';

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(Math.floor(score)));
  } catch {
    // ignore storage limits
  }
}

function getComboMultiplier(combo: number): number {
  if (combo >= 15) return 4;
  if (combo >= 9) return 3;
  if (combo >= 4) return 2;
  return 1;
}

interface CharacterCatcherGameProps {
  characters: Character[];
}

export const CharacterCatcherGame: React.FC<CharacterCatcherGameProps> = ({ characters }) => {
  const { rewardActivity } = useBakery();

  const pool = useMemo<CatcherCandidate[]>(() => {
    const mapped: CatcherCandidate[] = characters.map((c) => ({
      id: c.id,
      name: c.name.trim() || 'Nhân vật',
      avatar: c.avatar || undefined,
      emoji: c.charMode === 'open_world' ? '🌍' : '🧁',
    }));
    if (mapped.length >= 3) return mapped;
    return [...mapped, ...FALLBACK_MASCOTS.slice(0, Math.max(3, 5 - mapped.length))];
  }, [characters]);

  const [phase, setPhase] = useState<GamePhase>('idle');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore());
  const [isNewBest, setIsNewBest] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [caughtCount, setCaughtCount] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(ROUND_DURATION_SEC * 1000);
  const [doubleBoostMs, setDoubleBoostMs] = useState(0);
  const [slowBoostMs, setSlowBoostMs] = useState(0);
  const [items, setItems] = useState<FallingCharacter[]>([]);
  const [popups, setPopups] = useState<CatchPopup[]>([]);
  const [lastRewardText, setLastRewardText] = useState<string | null>(null);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const uidRef = useRef(1);
  const popupIdRef = useRef(1);
  const itemsRef = useRef<FallingCharacter[]>([]);
  const spawnCarryMsRef = useRef(0);
  const timeLeftRef = useRef(ROUND_DURATION_SEC * 1000);
  const doubleBoostRef = useRef(0);
  const slowBoostRef = useRef(0);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const caughtRef = useRef(0);
  const bestScoreRef = useRef(bestScore);
  const poolRef = useRef(pool);
  poolRef.current = pool;
  bestScoreRef.current = bestScore;

  const finishRound = useCallback(() => {
    setPhase('ended');
    itemsRef.current = [];
    setItems([]);
    setDoubleBoostMs(0);
    setSlowBoostMs(0);
    doubleBoostRef.current = 0;
    slowBoostRef.current = 0;

    const finalScore = scoreRef.current;
    if (finalScore > bestScoreRef.current) {
      bestScoreRef.current = finalScore;
      setBestScore(finalScore);
      writeBestScore(finalScore);
      setIsNewBest(true);
    } else {
      setIsNewBest(false);
    }

    if (finalScore >= 20) {
      const earnedCoins = Math.min(350, Math.max(15, Math.round(finalScore * 0.45)));
      const earnedExp = Math.min(180, Math.max(10, Math.round(finalScore * 0.25)));
      const reward = rewardActivity({
        locationId: 'home-character-catcher',
        coins: earnedCoins,
        exp: earnedExp,
        toastText: `Hứng Nhân Vật đạt ${finalScore} điểm! +${earnedExp} EXP`,
      });
      setLastRewardText(
        `+${reward.dreamTotal.toLocaleString('vi-VN')} Dream · +${earnedExp} EXP`
      );
    } else {
      setLastRewardText(null);
    }
  }, [rewardActivity]);

  const startRound = useCallback(() => {
    uidRef.current = 1;
    itemsRef.current = [];
    spawnCarryMsRef.current = 650; // spawn first character almost immediately
    timeLeftRef.current = ROUND_DURATION_SEC * 1000;
    doubleBoostRef.current = 0;
    slowBoostRef.current = 0;
    scoreRef.current = 0;
    comboRef.current = 0;
    maxComboRef.current = 0;
    caughtRef.current = 0;

    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCaughtCount(0);
    setIsNewBest(false);
    setLastRewardText(null);
    setTimeLeftMs(ROUND_DURATION_SEC * 1000);
    setDoubleBoostMs(0);
    setSlowBoostMs(0);
    setItems([]);
    setPopups([]);
    setPhase('playing');
  }, []);

  // Main 60fps requestAnimationFrame gameplay loop
  useEffect(() => {
    if (phase !== 'playing') return;

    let rafId = 0;
    let lastTs = performance.now();

    const spawnOne = () => {
      const candidates = poolRef.current;
      if (candidates.length === 0) return;
      const candidate = candidates[Math.floor(Math.random() * candidates.length)];

      const roll = Math.random();
      let kind: CatcherKind = 'normal';
      if (roll < 0.16) {
        kind = 'golden';
      } else if (roll < 0.26) {
        kind = 'slow';
      } else if (roll < 0.34) {
        kind = 'bonus-time';
      }

      const elapsedRatio = 1 - Math.max(0, timeLeftRef.current) / (ROUND_DURATION_SEC * 1000);
      const baseSpeed = 96 + elapsedRatio * 74 + Math.random() * 48;
      const sizePx = kind === 'normal' ? 62 : 66;

      const next: FallingCharacter = {
        uid: uidRef.current++,
        candidate,
        kind,
        xPct: 11 + Math.random() * 78,
        yPx: -sizePx,
        speedPxPerSec: kind === 'golden' ? baseSpeed * 1.18 : baseSpeed,
        swayAmp: 1.8 + Math.random() * 2.4,
        swaySpeed: 1.8 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        sizePx,
      };
      itemsRef.current = [...itemsRef.current.slice(-11), next];
    };

    const tick = (now: number) => {
      const rawDt = now - lastTs;
      lastTs = now;
      const dtMs = Math.min(50, Math.max(0, rawDt));
      const dtSec = dtMs / 1000;

      // Update countdown & temporary boost timers
      timeLeftRef.current = Math.max(0, timeLeftRef.current - dtMs);
      if (doubleBoostRef.current > 0) {
        doubleBoostRef.current = Math.max(0, doubleBoostRef.current - dtMs);
      }
      if (slowBoostRef.current > 0) {
        slowBoostRef.current = Math.max(0, slowBoostRef.current - dtMs);
      }

      if (timeLeftRef.current <= 0) {
        setTimeLeftMs(0);
        finishRound();
        return;
      }

      // Dynamic spawn cadence speeds up gently through the round
      const elapsedRatio = 1 - timeLeftRef.current / (ROUND_DURATION_SEC * 1000);
      const spawnIntervalMs = Math.max(430, 820 - elapsedRatio * 340);
      spawnCarryMsRef.current += dtMs;
      if (spawnCarryMsRef.current >= spawnIntervalMs) {
        spawnCarryMsRef.current -= spawnIntervalMs;
        spawnOne();
      }

      const speedScale = slowBoostRef.current > 0 ? 0.5 : 1;
      const arenaHeight = arenaRef.current?.clientHeight || ARENA_HEIGHT_PX;
      let missedNormal = false;

      const nextItems: FallingCharacter[] = [];
      for (const item of itemsRef.current) {
        const nextY = item.yPx + item.speedPxPerSec * speedScale * dtSec;
        const nextPhase = item.phase + item.swaySpeed * dtSec;
        if (nextY > arenaHeight + 18) {
          if (item.kind === 'normal') missedNormal = true;
          continue;
        }
        nextItems.push({
          ...item,
          yPx: nextY,
          phase: nextPhase,
        });
      }

      if (missedNormal && comboRef.current > 0) {
        comboRef.current = 0;
        setCombo(0);
      }

      itemsRef.current = nextItems;
      setItems(nextItems);
      setTimeLeftMs(timeLeftRef.current);
      setDoubleBoostMs(doubleBoostRef.current);
      setSlowBoostMs(slowBoostRef.current);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, finishRound]);

  const handleCatch = (item: FallingCharacter, e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (phase !== 'playing') return;

    // Remove caught item immediately from active list
    itemsRef.current = itemsRef.current.filter((it) => it.uid !== item.uid);
    setItems(itemsRef.current);

    // Localized rich sparkle burst at pointer coordinates
    triggerClickSparkleAt(
      e.clientX,
      e.clientY,
      item.kind === 'golden' ? 'gold' : item.kind === 'normal' ? 'default' : 'boost'
    );

    const nextCombo = comboRef.current + 1;
    comboRef.current = nextCombo;
    setCombo(nextCombo);
    if (nextCombo > maxComboRef.current) {
      maxComboRef.current = nextCombo;
      setMaxCombo(nextCombo);
    }

    caughtRef.current += 1;
    setCaughtCount(caughtRef.current);

    const comboMult = getComboMultiplier(nextCombo);
    const boostMult = doubleBoostRef.current > 0 ? 2 : 1;
    const basePts =
      item.kind === 'golden' ? 30 : item.kind === 'bonus-time' ? 20 : item.kind === 'slow' ? 20 : 10;
    const gained = basePts * comboMult * boostMult;

    scoreRef.current += gained;
    setScore(scoreRef.current);

    let popupText = `+${gained}`;
    let accent: CatchPopup['accent'] = 'normal';

    if (item.kind === 'golden') {
      doubleBoostRef.current = Math.min(8000, doubleBoostRef.current + 5000);
      setDoubleBoostMs(doubleBoostRef.current);
      popupText = `+${gained} · x2 ĐIỂM!`;
      accent = 'golden';
    } else if (item.kind === 'slow') {
      slowBoostRef.current = Math.min(8000, slowBoostRef.current + 5000);
      setSlowBoostMs(slowBoostRef.current);
      popupText = `+${gained} · CHẬM RƠI!`;
      accent = 'slow';
    } else if (item.kind === 'bonus-time') {
      timeLeftRef.current = Math.min(ROUND_DURATION_SEC * 1000, timeLeftRef.current + 3000);
      setTimeLeftMs(timeLeftRef.current);
      popupText = `+${gained} · +3s!`;
      accent = 'time';
    }

    const popId = popupIdRef.current++;
    const swayX = Math.max(10, Math.min(90, item.xPct + Math.sin(item.phase) * item.swayAmp));
    const nextPopup: CatchPopup = {
      id: popId,
      xPct: swayX,
      yPx: Math.max(36, item.yPx),
      text: popupText,
      accent,
    };
    setPopups((prev) => [...prev.slice(-10), nextPopup]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== popId));
    }, 780);
  };

  const previewChars = useMemo(() => pool.slice(0, 4), [pool]);
  const timeSeconds = (timeLeftMs / 1000).toFixed(1);
  const timeProgressPct = Math.max(0, Math.min(100, (timeLeftMs / (ROUND_DURATION_SEC * 1000)) * 100));
  const activeComboMult = getComboMultiplier(combo);

  return (
    <section
      aria-label="Mini-game Hứng Nhân Vật"
      className="bakery-card rounded-3xl overflow-hidden border border-amber-300/70 dark:border-amber-400/30 shadow-md"
    >
      {/* Top Compact Bar: Title + Minimalist Unboxed HUD */}
      <div className="px-5 py-4 bg-[#fffaf2]/95 dark:bg-[#19152a]/95 border-b border-amber-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300 via-rose-300 to-pink-400 text-[#3d1e2b] flex items-center justify-center shadow-xs shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#3d222c] dark:text-[#fff7ed] leading-tight truncate">
              Hứng Nhân Vật Rơi · Character Catcher
            </h2>
            <p className="text-xs text-[#7c515e] dark:text-[#cfc2db] truncate">
              Chạm vào các nhân vật đang rơi để ghi điểm &amp; kích hoạt buff x2, làm chậm hoặc cộng giờ!
            </p>
          </div>
        </div>

        {/* Clean Unboxed Tabular HUD */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-bold text-[#3d222c] dark:text-[#fff7ed]">
          <span className="inline-flex items-center gap-1.5 font-mono-num">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>{score.toLocaleString('vi-VN')}</span>
          </span>
          <span className="text-amber-400/70">·</span>
          <span className="inline-flex items-center gap-1 font-mono-num text-rose-600 dark:text-rose-300">
            <span>Combo x{activeComboMult}</span>
            {combo > 0 && <span className="text-[11px] opacity-80">({combo})</span>}
          </span>
          <span className="text-amber-400/70">·</span>
          <span className="inline-flex items-center gap-1 font-mono-num">
            <Clock className="w-3.5 h-3.5 text-sky-500" />
            <span>{timeSeconds}s</span>
          </span>
          <span className="text-amber-400/70">·</span>
          <span className="inline-flex items-center gap-1 font-mono-num text-amber-700 dark:text-amber-300">
            <Trophy className="w-3.5 h-3.5" />
            <span>{bestScore.toLocaleString('vi-VN')}</span>
          </span>
        </div>
      </div>

      {/* Slim Timer Progress Bar */}
      <div className="h-1.5 w-full bg-amber-950/10 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-400 via-rose-400 to-fuchsia-400 origin-left transition-transform duration-100"
          style={{ transform: `scaleX(${timeProgressPct / 100})` }}
        />
      </div>

      {/* Playable Sky Arena */}
      <div
        ref={arenaRef}
        className="relative h-[320px] sm:h-[360px] w-full overflow-hidden select-none bg-gradient-to-b from-[#fff1f6] via-[#fff8ec] to-[#fce7f3] dark:from-[#16132b] dark:via-[#22193d] dark:to-[#2c1938]"
      >
        {/* Subtle Decorative Starlight & Bakery Clouds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 22%, rgba(251, 191, 36, 0.22) 0, transparent 24%), radial-gradient(circle at 82% 18%, rgba(244, 114, 182, 0.22) 0, transparent 26%), radial-gradient(circle at 52% 88%, rgba(192, 132, 252, 0.16) 0, transparent 36%)',
          }}
        />

        {/* Active Temporary Boost Indicators (floating cleanly at top-left during play) */}
        {phase === 'playing' && (doubleBoostMs > 0 || slowBoostMs > 0) && (
          <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-center gap-3 text-xs font-extrabold">
            {doubleBoostMs > 0 && (
              <div className="px-3 py-1 rounded-xl bg-amber-400/95 text-[#3d1e0a] shadow-md inline-flex items-center gap-1.5 font-mono-num">
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>x2 Điểm Ngọt · {(doubleBoostMs / 1000).toFixed(1)}s</span>
              </div>
            )}
            {slowBoostMs > 0 && (
              <div className="px-3 py-1 rounded-xl bg-sky-400/95 text-[#082f49] shadow-md inline-flex items-center gap-1.5 font-mono-num">
                <Snowflake className="w-3.5 h-3.5" />
                <span>Chậm Thời Gian · {(slowBoostMs / 1000).toFixed(1)}s</span>
              </div>
            )}
          </div>
        )}

        {/* Falling Characters */}
        {phase === 'playing' &&
          items.map((item) => {
            const swayPct = Math.max(
              7,
              Math.min(93, item.xPct + Math.sin(item.phase) * item.swayAmp)
            );
            const ringStyle =
              item.kind === 'golden'
                ? 'border-amber-400 ring-4 ring-amber-300/60 shadow-[0_8px_24px_rgba(245,158,11,0.45)]'
                : item.kind === 'slow'
                  ? 'border-sky-400 ring-4 ring-sky-300/55 shadow-[0_8px_24px_rgba(56,189,248,0.45)]'
                  : item.kind === 'bonus-time'
                    ? 'border-fuchsia-400 ring-4 ring-fuchsia-300/55 shadow-[0_8px_24px_rgba(232,121,249,0.45)]'
                    : 'border-white/95 dark:border-rose-300/80 shadow-[0_8px_20px_rgba(244,114,182,0.32)]';

            const badgeLabel =
              item.kind === 'golden'
                ? '⚡x2'
                : item.kind === 'slow'
                  ? '❄️'
                  : item.kind === 'bonus-time'
                    ? '+3s'
                    : null;

            return (
              <button
                key={item.uid}
                type="button"
                data-sparkle-click="true"
                onPointerDown={(e) => handleCatch(item, e)}
                aria-label={`Hứng ${item.candidate.name}`}
                className="absolute top-0 left-0 -ml-[34px] flex flex-col items-center group cursor-pointer focus:outline-none touch-manipulation"
                style={{
                  left: `${swayPct}%`,
                  transform: `translate3d(0, ${Math.round(item.yPx)}px, 0)`,
                  willChange: 'transform',
                }}
              >
                <div
                  className={`relative rounded-full overflow-hidden border-[3px] bg-white dark:bg-[#2a1f3d] flex items-center justify-center transition-transform duration-100 active:scale-90 group-hover:scale-105 ${ringStyle}`}
                  style={{ width: item.sizePx, height: item.sizePx }}
                >
                  {item.candidate.avatar ? (
                    <img
                      src={item.candidate.avatar}
                      alt={item.candidate.name}
                      draggable={false}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  ) : (
                    <span className="text-2xl leading-none pointer-events-none">
                      {item.candidate.emoji}
                    </span>
                  )}

                  {badgeLabel && (
                    <span
                      className={`absolute -bottom-0.5 inset-x-0 text-[10px] font-black leading-tight py-0.5 text-center ${
                        item.kind === 'golden'
                          ? 'bg-amber-400 text-[#3d1e0a]'
                          : item.kind === 'slow'
                            ? 'bg-sky-400 text-[#082f49]'
                            : 'bg-fuchsia-500 text-white'
                      }`}
                    >
                      {badgeLabel}
                    </span>
                  )}
                </div>

                <span className="mt-1 px-2 py-0.5 rounded-md bg-white/90 dark:bg-[#1a1528]/90 text-[#3d222c] dark:text-[#fff7ed] text-[10px] font-bold max-w-[84px] truncate shadow-xs pointer-events-none">
                  {item.candidate.name}
                </span>
              </button>
            );
          })}

        {/* Floating Juicy Catch Popups */}
        {popups.map((pop) => (
          <div
            key={pop.id}
            aria-hidden="true"
            className={`pointer-events-none absolute z-30 font-display font-black text-sm sm:text-base whitespace-nowrap animate-tbgm-catcher-pop drop-shadow-sm ${
              pop.accent === 'golden'
                ? 'text-amber-600 dark:text-amber-300'
                : pop.accent === 'slow'
                  ? 'text-sky-600 dark:text-sky-300'
                  : pop.accent === 'time'
                    ? 'text-fuchsia-600 dark:text-fuchsia-300'
                    : 'text-rose-600 dark:text-rose-300'
            }`}
            style={{ left: `${pop.xPct}%`, top: `${pop.yPx}px` }}
          >
            {pop.text}
          </div>
        ))}

        {/* IDLE START OVERLAY */}
        {phase === 'idle' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-white/45 dark:bg-[#16132b]/55 backdrop-blur-[2px]">
            <div className="flex items-center justify-center -space-x-2 mb-4">
              {previewChars.map((ch, idx) => (
                <div
                  key={ch.id}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-[3px] border-white dark:border-amber-300/70 bg-rose-50 dark:bg-[#2a1f3d] shadow-md flex items-center justify-center"
                  style={{ transform: `translateY(${idx % 2 === 0 ? -4 : 4}px)` }}
                >
                  {ch.avatar ? (
                    <img
                      src={ch.avatar}
                      alt={ch.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl">{ch.emoji}</span>
                  )}
                </div>
              ))}
            </div>

            <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#3d222c] dark:text-[#fff7ed]">
              Sẵn sàng hứng cơn mưa nhân vật chưa?
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#6f4855] dark:text-[#d8c7dc] max-w-md">
              Nhân vật viền vàng nhân đôi điểm (x2) · Viền xanh làm chậm rơi · Viền tím cộng thêm +3 giây!
            </p>

            <button
              type="button"
              onClick={startRound}
              className="mt-5 h-11 px-7 rounded-full text-sm font-extrabold bakery-btn-primary inline-flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Bắt đầu chơi (30 giây)</span>
            </button>
          </div>
        )}

        {/* ROUND COMPLETE OVERLAY */}
        {phase === 'ended' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-[#fffaf2]/88 dark:bg-[#16132b]/88 backdrop-blur-sm">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">
              {isNewBest ? 'Kỷ Lục Mới Tuyệt Đỉnh!' : 'Hết Giờ Hứng Nhân Vật'}
            </div>

            <div className="mt-1 font-display font-black text-4xl sm:text-5xl text-[#3d222c] dark:text-[#fff7ed] font-mono-num">
              {score.toLocaleString('vi-VN')} <span className="text-lg font-bold">điểm</span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-[#6f4855] dark:text-[#d8c7dc]">
              <span>Đã hứng: {caughtCount} nhân vật</span>
              <span>·</span>
              <span>Combo cao nhất: {maxCombo}</span>
              <span>·</span>
              <span>Kỷ lục: {bestScore.toLocaleString('vi-VN')}</span>
            </div>

            {lastRewardText && (
              <div className="mt-2 text-xs sm:text-sm font-extrabold text-amber-700 dark:text-amber-300">
                Phần thưởng tiệm bánh: {lastRewardText}
              </div>
            )}

            <button
              type="button"
              onClick={startRound}
              className="mt-5 h-11 px-7 rounded-full text-sm font-extrabold bakery-btn-primary inline-flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi lại ngay</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
