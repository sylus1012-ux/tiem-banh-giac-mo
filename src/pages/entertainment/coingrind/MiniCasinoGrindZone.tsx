import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Dices, Gem, RotateCcw, Sparkles } from 'lucide-react';
import {
  CASINO_BET_OPTIONS,
  CASINO_SLOT_SYMBOLS,
  COIN_GRIND_IMAGES,
} from '../../../data/coinGrindData';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../../components/KonpeitoIcon';
import { triggerSweetHarvestEffect } from '../../../utils/confetti';
import { bakeryAudio } from '../../../utils/helpers';
import { useCoinGrindRewards } from './useCoinGrindRewards';

interface MiniCasinoGrindZoneProps {
  onOpenDeepLink?: (locationId: string) => void;
  hideDeepLink?: boolean;
}

type CasinoGameTab = 'slots' | 'dice' | 'chests';
type DiceGate = 'xiu' | 'tai' | 'double';

const CHEST_MULTIPLIERS = [1.3, 1.7, 2.3, 3.1, 4.2, 5.8, 8.0];

function buildChestBoard(): Array<'coin' | 'ghost'> {
  const board: Array<'coin' | 'ghost'> = [
    'coin',
    'coin',
    'coin',
    'coin',
    'coin',
    'coin',
    'coin',
    'ghost',
    'ghost',
  ];
  for (let i = board.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [board[i], board[j]] = [board[j], board[i]];
  }
  return board;
}

export const MiniCasinoGrindZone: React.FC<MiniCasinoGrindZoneProps> = ({
  onOpenDeepLink,
  hideDeepLink = false,
}) => {
  const { state, updateState, totalDream, spendDreamCoins, grantReward } = useCoinGrindRewards();
  const [gameTab, setGameTab] = useState<CasinoGameTab>('slots');
  const [betAmount, setBetAmount] = useState<number>(20);
  const [imgError, setImgError] = useState(false);
  const [bannerResult, setBannerResult] = useState<{
    tone: 'win' | 'jackpot' | 'neutral';
    text: string;
  } | null>(null);

  // 1. Slots state
  const [reels, setReels] = useState<[string, string, string]>(['🍓', '🧁', '🌟']);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinTimerRef = useRef<number | null>(null);

  // 2. Dice state
  const [diceGate, setDiceGate] = useState<DiceGate>('tai');
  const [diceValues, setDiceValues] = useState<[number, number]>([4, 5]);
  const [isRollingDice, setIsRollingDice] = useState(false);
  const diceTimerRef = useRef<number | null>(null);

  // 3. Chest 3x3 state
  const [chestBoard, setChestBoard] = useState<Array<'coin' | 'ghost'>>(() => buildChestBoard());
  const [chestOpened, setChestOpened] = useState<boolean[]>(() => Array(9).fill(false));
  const [chestActive, setChestActive] = useState(false);
  const [chestBetLocked, setChestBetLocked] = useState(0);
  const [chestSafeHits, setChestSafeHits] = useState(0);
  const [chestEnded, setChestEnded] = useState(false);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (diceTimerRef.current !== null) window.clearTimeout(diceTimerRef.current);
    };
  }, []);

  const recordCasinoOutcome = (
    title: string,
    dream: number,
    candy: number,
    star: number,
    exp: number,
    isWin: boolean,
    isJackpot: boolean
  ) => {
    updateState((prev) => ({
      ...prev,
      casinoStats: {
        spins: prev.casinoStats.spins + 1,
        wins: prev.casinoStats.wins + (isWin ? 1 : 0),
        jackpots: prev.casinoStats.jackpots + (isJackpot ? 1 : 0),
        bestPayout: Math.max(prev.casinoStats.bestPayout, dream),
      },
    }));

    if (isJackpot) {
      triggerSweetHarvestEffect({ emojis: ['👑', '💎', '🎰'], isBulk: true });
    }

    grantReward({
      zone: 'casino',
      title,
      dream,
      candy,
      star,
      exp,
      dailyQuestLocationIds: ['song-bac'],
      missionIncrements: {
        'casino-play': 1,
      },
      sound: isJackpot ? 'bell' : isWin ? 'magic' : 'chime',
    });
  };

  // Slots handler
  const handleSpinSlots = () => {
    if (isSpinning) return;
    if (betAmount > 0 && !spendDreamCoins(betAmount, 'đặt cược Máy Xèng Kẹo Ngọt')) {
      return;
    }

    setIsSpinning(true);
    setBannerResult(null);

    spinTimerRef.current = window.setTimeout(() => {
      const pick = () =>
        CASINO_SLOT_SYMBOLS[Math.floor(Math.random() * CASINO_SLOT_SYMBOLS.length)];
      const r1 = pick();
      const r2 = pick();
      const r3 = pick();
      setReels([r1, r2, r3]);
      setIsSpinning(false);

      const effectiveStake = Math.max(25, betAmount);
      const isCrownJackpot = r1 === '👑' && r2 === '👑' && r3 === '👑';
      const isThreeMatch = r1 === r2 && r2 === r3;
      const isTwoMatch = !isThreeMatch && (r1 === r2 || r2 === r3 || r1 === r3);

      let dreamWin = Math.round(effectiveStake * 1.15) + 45;
      let candyWin = 45;
      let starWin = 48;
      let expWin = 95;
      let label = 'Lượt quay may mắn';
      let tone: 'win' | 'jackpot' | 'neutral' = 'neutral';

      if (isCrownJackpot) {
        dreamWin = Math.round(effectiveStake * 8) + 280;
        candyWin = 180;
        starWin = 200;
        expWin = 240;
        label = 'NỔ HŨ HOÀNG GIA 👑👑👑 (×8)';
        tone = 'jackpot';
      } else if (isThreeMatch) {
        dreamWin = Math.round(effectiveStake * 4.5) + 150;
        candyWin = 125;
        starWin = 135;
        expWin = 180;
        label = `Trùng 3 biểu tượng ${r1}${r2}${r3} (×4.5)`;
        tone = 'jackpot';
      } else if (isTwoMatch) {
        dreamWin = Math.round(effectiveStake * 2.2) + 80;
        candyWin = 80;
        starWin = 88;
        expWin = 135;
        label = `Trùng đôi ${r1} ${r2} ${r3} (×2.2)`;
        tone = 'win';
      }

      setBannerResult({
        tone,
        text: `${label}! Nhận +${dreamWin} Dream, +${candyWin} Candy & +${starWin} Star`,
      });
      recordCasinoOutcome(
        `Máy Xèng: ${label}`,
        dreamWin,
        candyWin,
        starWin,
        expWin,
        isTwoMatch || isThreeMatch,
        isThreeMatch
      );
    }, 450);
  };

  // Dice handler
  const handleRollDice = () => {
    if (isRollingDice) return;
    if (betAmount > 0 && !spendDreamCoins(betAmount, 'đặt cược Xúc Xắc Tài Xỉu')) {
      return;
    }

    setIsRollingDice(true);
    setBannerResult(null);

    diceTimerRef.current = window.setTimeout(() => {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const total = d1 + d2;
      setDiceValues([d1, d2]);
      setIsRollingDice(false);

      const effectiveStake = Math.max(25, betAmount);
      const hitDouble = d1 === d2;
      const won =
        (diceGate === 'xiu' && total >= 2 && total <= 6) ||
        (diceGate === 'tai' && total >= 8 && total <= 12) ||
        (diceGate === 'double' && hitDouble);

      const mul = diceGate === 'double' ? 4.5 : 2.0;
      const dreamWin = won ? Math.round(effectiveStake * mul) + 70 : 40;
      const candyWin = won ? 95 : 42;
      const starWin = won ? 105 : 45;
      const expWin = won ? 155 : 90;

      const outcomeText = won
        ? `Thắng cửa ${diceGate === 'xiu' ? 'Xỉu' : diceGate === 'tai' ? 'Tài' : 'Đồng Đôi'} (${d1}+${d2}=${total})`
        : `Ra ${d1}+${d2}=${total} · Quà an ủi`;

      setBannerResult({
        tone: won ? (diceGate === 'double' ? 'jackpot' : 'win') : 'neutral',
        text: `${outcomeText}! Nhận +${dreamWin} Dream, +${candyWin} Candy & +${starWin} Star`,
      });

      recordCasinoOutcome(
        `Xúc Xắc: ${outcomeText}`,
        dreamWin,
        candyWin,
        starWin,
        expWin,
        won,
        won && diceGate === 'double'
      );
    }, 380);
  };

  // Treasure Chest 3x3 handlers
  const startChestRound = () => {
    if (chestActive) return;
    if (betAmount > 0 && !spendDreamCoins(betAmount, 'mở bàn Rương Kho Báu 3×3')) {
      return;
    }
    setChestBoard(buildChestBoard());
    setChestOpened(Array(9).fill(false));
    setChestActive(true);
    setChestEnded(false);
    setChestBetLocked(betAmount);
    setChestSafeHits(0);
    setBannerResult(null);
  };

  const openChestCell = (idx: number) => {
    if (!chestActive || chestEnded || chestOpened[idx]) return;
    const nextOpened = [...chestOpened];
    nextOpened[idx] = true;
    setChestOpened(nextOpened);

    if (chestBoard[idx] === 'ghost') {
      // Reveal whole board
      setChestOpened(Array(9).fill(true));
      setChestActive(false);
      setChestEnded(true);
      const consolationDream = 35;
      setBannerResult({
        tone: 'neutral',
        text: `Ôi gặp Muffin Ma 👻! Ván kết thúc, tặng an ủi +${consolationDream} Dream & +45 Candy.`,
      });
      recordCasinoOutcome(
        'Mở Rương 3×3 (Gặp Muffin Ma)',
        consolationDream,
        45,
        45,
        85,
        false,
        false
      );
      return;
    }

    const nextHits = chestSafeHits + 1;
    setChestSafeHits(nextHits);
    bakeryAudio.playChime();

    // Auto cash-out if all 7 safe chests opened
    if (nextHits >= 7) {
      cashOutChests(nextHits, true);
    }
  };

  const cashOutChests = (hitsOverride?: number, clearedAll = false) => {
    if (!chestActive || chestEnded) return;
    const hits = hitsOverride ?? chestSafeHits;
    if (hits <= 0) return;

    const mul = CHEST_MULTIPLIERS[Math.min(CHEST_MULTIPLIERS.length - 1, hits - 1)];
    const effectiveStake = Math.max(30, chestBetLocked);
    const dreamWin = Math.round(effectiveStake * mul) + 60;
    const candyWin = 60 + hits * 18;
    const starWin = 65 + hits * 20;
    const expWin = 110 + hits * 25;

    setChestOpened(Array(9).fill(true));
    setChestActive(false);
    setChestEnded(true);

    setBannerResult({
      tone: hits >= 5 || clearedAll ? 'jackpot' : 'win',
      text: `Chốt ${hits}/7 rương vàng (×${mul.toFixed(1)})! Nhận +${dreamWin} Dream, +${candyWin} Candy & +${starWin} Star`,
    });

    recordCasinoOutcome(
      `Rương Kho Báu (${hits} rương ×${mul.toFixed(1)})`,
      dreamWin,
      candyWin,
      starWin,
      expWin,
      true,
      hits >= 5 || clearedAll
    );
  };

  const currentChestMul =
    chestSafeHits > 0
      ? CHEST_MULTIPLIERS[Math.min(CHEST_MULTIPLIERS.length - 1, chestSafeHits - 1)]
      : 1.0;

  return (
    <div className="space-y-5">
      {/* Zone Visual Header */}
      <div className="relative rounded-2xl overflow-hidden border border-amber-200/80 dark:border-amber-800/70 bg-amber-950/80">
        {!imgError ? (
          <img
            src={COIN_GRIND_IMAGES.casino}
            alt="Minh họa Sòng Bạc Mini Tiệm Bánh Giấc Mơ"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-44 sm:h-52 object-cover"
          />
        ) : (
          <div className="w-full h-44 sm:h-52 bg-gradient-to-br from-amber-800 via-rose-800 to-purple-900 flex items-center justify-center text-5xl">
            🎰🎲💎
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3 text-white">
          <div className="space-y-1">
            <div className="text-xs font-medium text-amber-200 tracking-wide font-mono-num">
              Tổng lượt chơi: {state.casinoStats.spins.toLocaleString('vi-VN')} · Thắng:{' '}
              {state.casinoStats.wins.toLocaleString('vi-VN')} · Kỷ lục: +
              {state.casinoStats.bestPayout.toLocaleString('vi-VN')} Dream
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
              🎰 Sòng Bạc Mini — 100% Xu Ảo Giải Trí
            </h3>
          </div>
          {!hideDeepLink && onOpenDeepLink && (
            <button
              type="button"
              onClick={() => onOpenDeepLink('song-bac')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
            >
              <span>Mở Sòng Bạc Riêng</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* Virtual Currency Compliance Note */}
      <div className="rounded-xl border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/85 dark:bg-amber-950/35 px-4 py-2.5 text-xs font-semibold text-amber-950 dark:text-amber-100">
        ⚠️ Khu trò chơi xác suất sử dụng 100% xu ảo (Dream, Candy, Star) của Tiệm Bánh Giấc Mơ — hoàn toàn không dùng tiền thật, có mức cược 0 Dream chơi miễn phí mọi lúc.
      </div>

      {/* Game Switcher + Bet Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/30">
          <button
            type="button"
            onClick={() => setGameTab('slots')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              gameTab === 'slots'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <span>🎰 Máy Xèng 3 Cuộn</span>
          </button>
          <button
            type="button"
            onClick={() => setGameTab('dice')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              gameTab === 'dice'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Xúc Xắc Tài Xỉu</span>
          </button>
          <button
            type="button"
            onClick={() => setGameTab('chests')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              gameTab === 'chests'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <Gem className="w-3.5 h-3.5" />
            <span>Mở Rương 3×3</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-[var(--tbgm-muted)] mr-1">Mức cược:</span>
          {CASINO_BET_OPTIONS.map((amt) => {
            const active = betAmount === amt;
            const disabled = chestActive || (amt > 0 && totalDream < amt);
            return (
              <button
                key={amt}
                type="button"
                disabled={disabled}
                onClick={() => setBetAmount(amt)}
                className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-mono-num font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors ${
                  active
                    ? 'border-amber-500 bg-amber-500 text-slate-950'
                    : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 text-[var(--tbgm-text)] hover:border-amber-400'
                }`}
              >
                {amt === 0 ? 'Miễn phí (0)' : `${amt} Dream`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Mini-Game Stage */}
      {gameTab === 'slots' && (
        <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 p-5 sm:p-6 text-center space-y-5">
          <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
            Trùng 2 ô: ×2.2 · Trùng 3 ô: ×4.5 · Ba vương miện 👑👑👑: Nổ hũ ×8!
          </div>

          <div className="flex items-center justify-center gap-3 sm:gap-5">
            {reels.map((sym, idx) => (
              <div
                key={idx}
                className={`w-20 h-24 sm:w-24 sm:h-28 rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-gradient-to-b from-amber-50 to-rose-50 dark:from-amber-950/60 dark:to-rose-950/50 flex items-center justify-center text-4xl sm:text-5xl shadow-inner transition-transform ${
                  isSpinning ? 'scale-95 animate-bounce' : 'scale-100'
                }`}
              >
                {sym}
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={isSpinning}
            onClick={handleSpinSlots}
            className="min-h-[46px] px-8 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:brightness-105 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {isSpinning
                ? 'Đang quay cuộn...'
                : betAmount === 0
                  ? 'Quay Thử Miễn Phí 🎰'
                  : `Quay Máy Xèng (-${betAmount} Dream) 🎰`}
            </span>
          </button>
        </div>
      )}

      {gameTab === 'dice' && (
        <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-3 gap-2.5 max-w-xl mx-auto">
            {(
              [
                { id: 'xiu', title: 'Xỉu (2 – 6)', sub: 'Thưởng ×2.0' },
                { id: 'tai', title: 'Tài (8 – 12)', sub: 'Thưởng ×2.0' },
                { id: 'double', title: 'Đồng Đôi', sub: 'Hai mặt giống · ×4.5' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDiceGate(opt.id)}
                className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                  diceGate === opt.id
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/45 ring-2 ring-amber-400/50'
                    : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 hover:border-amber-400'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold text-[var(--tbgm-text)]">
                  {opt.title}
                </div>
                <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)] mt-0.5">
                  {opt.sub}
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-5 py-2">
            {diceValues.map((val, idx) => (
              <div
                key={idx}
                className={`w-20 h-20 rounded-2xl border-2 border-purple-300 dark:border-purple-700 bg-purple-50/90 dark:bg-purple-950/50 flex flex-col items-center justify-center shadow-inner ${
                  isRollingDice ? 'animate-spin' : ''
                }`}
              >
                <span className="font-mono-num font-bold text-3xl text-purple-900 dark:text-purple-100">
                  {val}
                </span>
                <span className="text-[10px] text-[var(--tbgm-muted)]">Mặt #{idx + 1}</span>
              </div>
            ))}
            <div className="text-left pl-2">
              <div className="text-xs text-[var(--tbgm-muted)]">Tổng điểm</div>
              <div className="font-mono-num font-bold text-3xl text-[var(--tbgm-text)]">
                {diceValues[0] + diceValues[1]}
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              disabled={isRollingDice}
              onClick={handleRollDice}
              className="min-h-[46px] px-8 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-rose-500 hover:brightness-105 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Dices className="w-4 h-4" />
              <span>
                {isRollingDice
                  ? 'Đang lắc xúc xắc...'
                  : betAmount === 0
                    ? 'Tung Xúc Xắc Miễn Phí'
                    : `Tung Xúc Xắc (-${betAmount} Dream)`}
              </span>
            </button>
          </div>
        </div>
      )}

      {gameTab === 'chests' && (
        <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-[var(--tbgm-text)]">
                9 Rương Kho Báu (7 Rương Xu Pha Lê · 2 Muffin Ma 👻)
              </div>
              <div className="text-xs font-mono-num text-[var(--tbgm-muted)]">
                Đã mở an toàn: {chestSafeHits}/7 · Hệ số hiện tại: ×{currentChestMul.toFixed(1)}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!chestActive ? (
                <button
                  type="button"
                  onClick={startChestRound}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {chestEnded
                      ? `Chơi Ván Mới (${betAmount === 0 ? '0' : `-${betAmount}`} Dream)`
                      : `Bắt Đầu Mở Rương (${betAmount === 0 ? '0' : `-${betAmount}`} Dream)`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={chestSafeHits === 0}
                  onClick={() => cashOutChests()}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Chốt Thưởng Ngay (×{currentChestMul.toFixed(1)})</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto">
            {chestBoard.map((cell, idx) => {
              const revealed = chestOpened[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!chestActive || revealed}
                  onClick={() => openChestCell(idx)}
                  className={`h-20 rounded-2xl border-2 flex flex-col items-center justify-center text-2xl transition-all cursor-pointer disabled:cursor-default ${
                    !revealed
                      ? chestActive
                        ? 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/40 hover:scale-[1.03] shadow-xs'
                        : 'border-[var(--tbgm-border)] bg-white/50 dark:bg-black/20 opacity-65'
                      : cell === 'coin'
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                        : 'border-rose-400 bg-rose-50 dark:bg-rose-950/50'
                  }`}
                >
                  <span>{!revealed ? '🧰' : cell === 'coin' ? '💎' : '👻'}</span>
                  <span className="text-[10px] font-bold text-[var(--tbgm-muted)] mt-0.5">
                    {!revealed ? `Rương #${idx + 1}` : cell === 'coin' ? 'Kho báu!' : 'Muffin Ma'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Result Feedback Banner */}
      {bannerResult && (
        <div
          className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
            bannerResult.tone === 'jackpot'
              ? 'border-amber-400 bg-amber-50/95 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100'
              : bannerResult.tone === 'win'
                ? 'border-emerald-400 bg-emerald-50/95 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100'
                : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-[var(--tbgm-text)]'
          }`}
        >
          <span className="text-xs sm:text-sm font-bold">{bannerResult.text}</span>
          <div className="flex items-center gap-2.5 text-xs font-mono-num font-bold">
            <KonpeitoIcon size="xs" />
            <CandyIcon size="xs" />
            <StarIcon size="xs" />
          </div>
        </div>
      )}
    </div>
  );
};
