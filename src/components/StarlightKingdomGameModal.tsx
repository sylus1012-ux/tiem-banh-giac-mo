import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock3,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  CURRENCIES_BY_ID,
  DIFFICULTIES_BY_ID,
  DIVISIONS_BY_ID,
  REWARD_BOXES_BY_ID,
  STARLIGHT_COMBOS,
  STARLIGHT_DIFFICULTIES,
  type StarlightCurrencyId,
  type StarlightDifficulty,
  type StarlightMinigameDef,
} from '../data/starlightKingdomData';
import {
  recordMinigameCompletion,
  type MinigameCompletionSummary,
  type MinigameCriteriaScores,
} from '../utils/starlightKingdomStore';
import { bakeryAudio } from '../utils/helpers';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'RESULT';

interface StarlightKingdomGameModalProps {
  game: StarlightMinigameDef;
  onClose: () => void;
  onCompleted: (summary: MinigameCompletionSummary, game: StarlightMinigameDef) => void;
}

const CREATIVE_PALETTES = [
  { id: 'pastel-rose', label: 'Hồng Dâu Pastel', swatch: 'bg-rose-400' },
  { id: 'matcha-jade', label: 'Xanh Ngọc Matcha', swatch: 'bg-emerald-500' },
  { id: 'galaxy-violet', label: 'Tím Ngân Hà', swatch: 'bg-violet-500' },
  { id: 'golden-mango', label: 'Vàng Xoài Ánh Sao', swatch: 'bg-amber-400' },
  { id: 'ocean-sky', label: 'Lam Biển Pha Lê', swatch: 'bg-sky-500' },
  { id: 'choco-velvet', label: 'Nâu Nhung Ca Cao', swatch: 'bg-amber-800' },
];

const CULINARY_TRIVIA_POOL = [
  { q: 'Nhiệt độ lý tưởng để chiết xuất Espresso chuẩn vị là bao nhiêu?', options: ['65–70°C', '90–94°C', '105–110°C', '45–55°C'], correct: 1 },
  { q: 'Kỹ thuật đánh trộn bột hạnh nhân & meringue làm Macaron gọi là gì?', options: ['Macaronage', 'Julienne', 'Flambé', 'Braising'], correct: 0 },
  { q: 'Độ chín "Medium Rare" của Bít Tết có tâm màu gì?', options: ['Xám hoàn toàn', 'Đỏ ấm mọng nước', 'Đen cháy cạnh', 'Trắng ngà'], correct: 1 },
  { q: 'Loại phô mai truyền thống không thể thiếu trong Tiramisu Ý là gì?', options: ['Cheddar', 'Mascarpone', 'Feta', 'Blue Cheese'], correct: 1 },
  { q: 'Dụng cụ chổi tre truyền thống dùng để đánh bột Matcha có tên là gì?', options: ['Chasen', 'Mandoline', 'Whisk sắt', 'Spatula'], correct: 0 },
  { q: 'Mì Ý luộc "Al Dente" nghĩa là gì?', options: ['Nấu thật mềm nhũn', 'Chín vừa có độ dai nhẹ', 'Ăn sống không luộc', 'Chiên giòn rụm'], correct: 1 },
  { q: 'Lớp bọt vàng nâu mịn trên bề mặt ly Espresso được gọi là gì?', options: ['Ganache', 'Crema', 'Meringue', 'Coulis'], correct: 1 },
  { q: 'Kỹ thuật nấu chậm trong túi chân không ở nhiệt độ kiểm soát gọi là gì?', options: ['Sous-vide', 'Deep-fry', 'Caramelize', 'Poaching'], correct: 0 },
  { q: 'Lá vàng trang trí trên món ăn 5 sao thường dùng độ tinh khiết nào?', options: ['Vàng 10K', 'Vàng 24K ăn được', 'Đồng mạ vàng', 'Nhôm bạc'], correct: 1 },
  { q: 'Socola cần trải qua bước nào để đạt độ bóng gương và giòn tan?', options: ['Đun sôi 100°C', 'Tempering (Ổn định nhiệt)', 'Pha thêm nước lạnh', 'Đông đá -30°C'], correct: 1 },
];

const GUEST_PROFILES = [
  { emoji: '👸', name: 'Công Chúa Starlight', vip: true },
  { emoji: '🎩', name: 'Nhà Phê Bình 5 Sao', vip: true },
  { emoji: '🧁', name: 'Cô Bé Yêu Bánh', vip: false },
  { emoji: '🧋', name: 'Tín Đồ Trà Sữa', vip: false },
  { emoji: '👨‍🎨', name: 'Nghệ Sĩ Ẩm Thực', vip: false },
  { emoji: '👑', name: 'Hoàng Tử Ngân Hà', vip: true },
];

export const StarlightKingdomGameModal: React.FC<StarlightKingdomGameModalProps> = ({
  game,
  onClose,
  onCompleted,
}) => {
  const division = useMemo(() => DIVISIONS_BY_ID.get(game.division)!, [game.division]);

  const [phase, setPhase] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<StarlightDifficulty>('normal');
  const [timeLeft, setTimeLeft] = useState<number>(40);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [totalSteps, setTotalSteps] = useState<number>(5);
  const [hits, setHits] = useState<number>(0);
  const [perfectHits, setPerfectHits] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');
  const [summary, setSummary] = useState<MinigameCompletionSummary | null>(null);

  // Interactive mechanic states
  const [sequenceTargets, setSequenceTargets] = useState<string[]>([]);
  const [gaugeVal, setGaugeVal] = useState<number>(20);
  const gaugeDirRef = useRef<number>(1);
  const [awaitingGauge, setAwaitingGauge] = useState<boolean>(false);

  // Mixology pour state
  const [pourTargetPct, setPourTargetPct] = useState<number>(68);
  const [pourCurrentPct, setPourCurrentPct] = useState<number>(0);
  const [isPouring, setIsPouring] = useState<boolean>(false);

  // Restaurant Rush orders
  const [activeGuest, setActiveGuest] = useState(GUEST_PROFILES[0]);
  const [guestWantedItems, setGuestWantedItems] = useState<string[]>([]);
  const [servedItems, setServedItems] = useState<string[]>([]);

  // Competition duel state
  const [duelQuestions, setDuelQuestions] = useState<typeof CULINARY_TRIVIA_POOL>([]);
  const [rivalScore, setRivalScore] = useState<number>(0);
  const [playerDuelScore, setPlayerDuelScore] = useState<number>(0);

  // Creative studio state
  const [targetPaletteIdx, setTargetPaletteIdx] = useState<number>(0);
  const [pickedIngredients, setPickedIngredients] = useState<string[]>([]);

  const diffMeta = useMemo(
    () => DIFFICULTIES_BY_ID.get(difficulty) || STARLIGHT_DIFFICULTIES[1],
    [difficulty]
  );

  const finishGame = useCallback(
    (finalHits: number, finalPerfects: number, finalMistakes: number, remainingSec: number) => {
      const target = Math.max(1, totalSteps);
      const completionRatio = Math.min(1, finalHits / target);
      const accuracyRatio = Math.max(0, 1 - finalMistakes / (target + 2));
      const perfectRatio = Math.min(1, finalPerfects / target);
      const speedRatio = Math.min(1, remainingSec / Math.max(1, diffMeta.timeLimitSec * 0.72));

      const rawCriteria: MinigameCriteriaScores = {
        quality: Math.round(65 + completionRatio * 95 + perfectRatio * 40),
        accuracy: Math.round(50 + accuracyRatio * 115 + perfectRatio * 35),
        creativity: Math.round(70 + completionRatio * 85 + perfectRatio * 45),
        speed: Math.round(60 + speedRatio * 140),
        presentation: Math.round(68 + completionRatio * 92 + (finalMistakes === 0 ? 40 : Math.max(0, 28 - finalMistakes * 8))),
      };

      const { summary: res } = recordMinigameCompletion(
        game.id,
        difficulty,
        rawCriteria,
        finalMistakes === 0 && finalHits >= target
      );
      setSummary(res);
      setPhase('RESULT');
      bakeryAudio.playChime(res.grade === 'SSS' ? 1046 : 880);
      onCompleted(res, game);
    },
    [diffMeta.timeLimitSec, difficulty, game, onCompleted, totalSteps]
  );

  const setupNextRoundData = useCallback(
    (step: number, stepsCount: number) => {
      const ing = game.ingredients;
      if (game.mechanic === 'mixology-pour') {
        setPourTargetPct(52 + ((game.code * 7 + step * 13) % 34));
        setPourCurrentPct(0);
        setIsPouring(false);
      } else if (game.mechanic === 'restaurant-rush') {
        const guest = GUEST_PROFILES[(game.code + step) % GUEST_PROFILES.length];
        setActiveGuest(guest);
        const wantCount = difficulty === 'easy' ? 2 : 3;
        const wanted: string[] = [];
        for (let i = 0; i < wantCount; i += 1) {
          wanted.push(ing[(step + i * 2) % ing.length]);
        }
        setGuestWantedItems(wanted);
        setServedItems([]);
      } else if (game.mechanic === 'creative-studio') {
        setTargetPaletteIdx((game.code + step * 2) % CREATIVE_PALETTES.length);
      }
      if (step >= stepsCount) {
        return;
      }
    },
    [difficulty, game.code, game.ingredients, game.mechanic]
  );

  const startGame = useCallback(() => {
    const stepsCount = diffMeta.targetSteps;
    setTotalSteps(stepsCount);
    setTimeLeft(diffMeta.timeLimitSec);
    setStepIndex(0);
    setHits(0);
    setPerfectHits(0);
    setMistakes(0);
    setFeedbackMsg('Sẵn sàng tỏa sáng!');
    setSummary(null);
    setAwaitingGauge(false);
    setGaugeVal(20);
    setPickedIngredients([]);
    setRivalScore(0);
    setPlayerDuelScore(0);

    // Build deterministic-feeling shuffled sequence from game ingredients
    const seq: string[] = [];
    for (let i = 0; i < stepsCount; i += 1) {
      seq.push(game.ingredients[(i * 2 + game.code) % game.ingredients.length]);
    }
    setSequenceTargets(seq);

    if (game.mechanic === 'competition-duel') {
      const rotated = [...CULINARY_TRIVIA_POOL]
        .sort((a, b) => ((a.q.length + game.code) % 7) - ((b.q.length + game.code) % 7))
        .slice(0, stepsCount);
      setDuelQuestions(rotated);
    }

    setupNextRoundData(0, stepsCount);
    setPhase('PLAYING');
    bakeryAudio.playChime(660);
  }, [diffMeta.targetSteps, diffMeta.timeLimitSec, game.code, game.ingredients, game.mechanic, setupNextRoundData]);

  // Countdown timer during active play
  useEffect(() => {
    if (phase !== 'PLAYING') return undefined;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // End game if time runs out
  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft === 0) {
      finishGame(hits, perfectHits, mistakes, 0);
    }
  }, [finishGame, hits, mistakes, perfectHits, phase, timeLeft]);

  // Oscillating heat / oven gauge for Cooking & Baking
  useEffect(() => {
    if (phase !== 'PLAYING') return undefined;
    if (game.mechanic !== 'cooking-heat' && game.mechanic !== 'baking-craft') return undefined;
    if (!awaitingGauge) return undefined;

    const speedStep =
      difficulty === 'easy' ? 2.4 : difficulty === 'normal' ? 3.2 : difficulty === 'hard' ? 4.0 : 4.9;
    const id = window.setInterval(() => {
      setGaugeVal((prev) => {
        let next = prev + gaugeDirRef.current * speedStep;
        if (next >= 98) {
          next = 98;
          gaugeDirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          gaugeDirRef.current = 1;
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(id);
  }, [awaitingGauge, difficulty, game.mechanic, phase]);

  // Pouring interval for Mixology
  useEffect(() => {
    if (phase !== 'PLAYING' || game.mechanic !== 'mixology-pour' || !isPouring) return undefined;
    const id = window.setInterval(() => {
      setPourCurrentPct((prev) => {
        if (prev >= 100) {
          setIsPouring(false);
          return 100;
        }
        return Math.min(100, prev + 3.4);
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [game.mechanic, isPouring, phase]);

  const advanceStep = useCallback(
    (wasPerfect: boolean, nextHits: number, nextPerfects: number, nextMistakes: number, msg: string) => {
      setHits(nextHits);
      setPerfectHits(nextPerfects);
      setMistakes(nextMistakes);
      setFeedbackMsg(msg);
      bakeryAudio.playChime(wasPerfect ? 940 : 720);

      const nextIdx = stepIndex + 1;
      if (nextIdx >= totalSteps) {
        finishGame(nextHits, nextPerfects, nextMistakes, timeLeft);
      } else {
        setStepIndex(nextIdx);
        setAwaitingGauge(false);
        setupNextRoundData(nextIdx, totalSteps);
      }
    },
    [finishGame, setupNextRoundData, stepIndex, timeLeft, totalSteps]
  );

  // Handlers per mechanic
  const handlePickIngredientForCookBake = (ing: string) => {
    const wanted = sequenceTargets[stepIndex];
    if (ing === wanted) {
      setAwaitingGauge(true);
      setGaugeVal(14);
      gaugeDirRef.current = 1;
      setFeedbackMsg(
        game.mechanic === 'cooking-heat'
          ? `Đã cho "${ing}"! Canh nhiệt độ vào vùng Vàng Cam để áp chảo!`
          : `Đã xếp "${ing}"! Canh đồng hồ Lò Nướng vào vùng Vàng Óng!`
      );
      bakeryAudio.playChime(740);
    } else {
      setMistakes((m) => m + 1);
      setFeedbackMsg(`Chưa đúng nguyên liệu! Hãy chọn "${wanted}".`);
    }
  };

  const handleLockGauge = () => {
    const minZone = game.mechanic === 'cooking-heat' ? 62 : 68;
    const maxZone = game.mechanic === 'cooking-heat' ? 88 : 92;
    const inSweetSpot = gaugeVal >= minZone && gaugeVal <= maxZone;
    const closeSpot = gaugeVal >= minZone - 14 && gaugeVal <= maxZone + 8;

    const nextHits = hits + 1;
    const nextPerfects = perfectHits + (inSweetSpot ? 1 : 0);
    const nextMistakes = mistakes + (closeSpot ? 0 : 1);

    advanceStep(
      inSweetSpot,
      nextHits,
      nextPerfects,
      nextMistakes,
      inSweetSpot
        ? 'Hoàn mỹ! Nhiệt độ chuẩn sao Michelin!'
        : closeSpot
        ? 'Khá tốt! Món ăn đã chín đều.'
        : 'Hơi lệch nhiệt độ một chút, cố gắng ở bước sau nhé!'
    );
  };

  const handleConfirmPour = () => {
    setIsPouring(false);
    const diff = Math.abs(pourCurrentPct - pourTargetPct);
    const perfect = diff <= 8;
    const ok = diff <= 18;
    advanceStep(
      perfect,
      hits + 1,
      perfectHits + (perfect ? 1 : 0),
      mistakes + (ok ? 0 : 1),
      perfect
        ? `Rót chuẩn xác ${Math.round(pourCurrentPct)}% (Mục tiêu ${pourTargetPct}%) — PERFECT!`
        : ok
        ? `Ổn áp! Đạt ${Math.round(pourCurrentPct)}% / ${pourTargetPct}%.`
        : `Lệch tỉ lệ (${Math.round(pourCurrentPct)}% vs ${pourTargetPct}%).`
    );
  };

  const handleServeDish = (ing: string) => {
    const nextNeed = guestWantedItems[servedItems.length];
    if (ing === nextNeed) {
      const nextServed = [...servedItems, ing];
      setServedItems(nextServed);
      bakeryAudio.playChime(780);
      if (nextServed.length >= guestWantedItems.length) {
        advanceStep(
          true,
          hits + 1,
          perfectHits + 1,
          mistakes,
          `${activeGuest.emoji} ${activeGuest.name} cực kỳ hài lòng 5 sao!`
        );
      } else {
        setFeedbackMsg(`Đã lên món "${ing}", tiếp tục món kế tiếp!`);
      }
    } else {
      setMistakes((m) => m + 1);
      setFeedbackMsg(`Khách đang đợi "${nextNeed}" trước!`);
    }
  };

  const handleAnswerDuel = (optIdx: number) => {
    const q = duelQuestions[stepIndex] || CULINARY_TRIVIA_POOL[stepIndex % CULINARY_TRIVIA_POOL.length];
    const isCorrect = optIdx === q.correct;
    const rivalGain = 75 + ((game.code + stepIndex * 19) % 45);
    const playerGain = isCorrect ? 135 : 40;
    setRivalScore((s) => s + rivalGain);
    setPlayerDuelScore((s) => s + playerGain);

    advanceStep(
      isCorrect,
      hits + 1,
      perfectHits + (isCorrect ? 1 : 0),
      mistakes + (isCorrect ? 0 : 1),
      isCorrect ? 'Chính xác tuyệt đối! Bạn vượt điểm đối thủ!' : `Tiếc quá! Đáp án đúng là "${q.options[q.correct]}".`
    );
  };

  const handleCreativeChoice = (paletteIdx: number, ingredient: string) => {
    const matchesPalette = paletteIdx === targetPaletteIdx;
    setPickedIngredients((prev) => [...prev, ingredient]);
    advanceStep(
      matchesPalette,
      hits + 1,
      perfectHits + (matchesPalette ? 1 : 0),
      mistakes + (matchesPalette ? 0 : 1),
      matchesPalette
        ? `Phối sắc & trang trí "${ingredient}" hài hòa tuyệt mỹ!`
        : `Tạo hình "${ingredient}" sáng tạo, sắc màu hơi khác đề bài.`
    );
  };

  const activePalette = CREATIVE_PALETTES[targetPaletteIdx];
  const currentQuestion = duelQuestions[stepIndex] || CULINARY_TRIVIA_POOL[stepIndex % CULINARY_TRIVIA_POOL.length];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-slate-950/70"
      role="dialog"
      aria-modal="true"
      aria-label={`Minigame ${game.nameVi}`}
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-amber-300/60 dark:border-amber-700/60 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-amber-50 via-rose-50 to-indigo-50 dark:from-slate-900 dark:via-indigo-950/60 dark:to-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-3xl shrink-0">{game.emoji}</span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-300 truncate">
                #{game.codeStr} · {division.nameVi} · {game.nameEn}
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-white truncate">
                {game.nameVi}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng minigame"
            className="w-9 h-9 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PHASE 1: TITLE MENU */}
        {phase === 'TITLE_MENU' && (
          <div className="p-5 sm:p-6 space-y-5">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {game.tagline}
            </p>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Nguyên liệu & Yếu tố chủ đạo
              </div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                {game.ingredients.join(' · ')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                Chấm điểm 5 tiêu chí (Chất lượng · Chính xác · Sáng tạo · Tốc độ · Trình bày) tối đa <strong className="tabular-nums text-slate-800 dark:text-white">1.000 điểm</strong> · Xếp hạng D → SSS.
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Chọn Độ Khó Thử Thách (Nhân thưởng tương ứng)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STARLIGHT_DIFFICULTIES.map((d) => {
                  const active = difficulty === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDifficulty(d.id)}
                      className={`px-3 py-2.5 rounded-xl border text-left transition-transform active:scale-95 cursor-pointer ${
                        active
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 ring-1 ring-amber-400'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-amber-300'
                      }`}
                    >
                      <div className={`text-xs font-bold ${d.colorClass}`}>{d.nameVi}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        ×{d.multiplier} · {d.timeLimitSec}s
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Thưởng cơ bản: <strong className="text-amber-600 dark:text-amber-300">🪙 {Math.round(game.baseGold * diffMeta.multiplier)}</strong> · <strong className="text-indigo-600 dark:text-indigo-300">✨ {Math.round(game.baseExp * diffMeta.multiplier)} EXP</strong>
              </div>
              <button
                type="button"
                onClick={startGame}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white font-bold text-sm shadow-lg hover:brightness-105 active:scale-95 transition-transform flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Bắt Đầu Chế Biến
              </button>
            </div>
          </div>
        )}

        {/* PHASE 2: ACTIVE PLAY */}
        {phase === 'PLAYING' && (
          <div className="p-5 sm:p-6 space-y-5">
            {/* Unobtrusive Game HUD */}
            <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-slate-900 text-white p-3.5">
              <div>
                <div className="text-[11px] text-slate-400">Tiến độ</div>
                <div className="text-base font-bold tabular-nums">
                  {stepIndex + 1} / {totalSteps}
                </div>
              </div>
              <div className="text-center">
                <div className="text-[11px] text-slate-400">Hoàn hảo · Lỗi</div>
                <div className="text-base font-bold tabular-nums">
                  <span className="text-emerald-400">{perfectHits}</span>
                  <span className="text-slate-500 mx-1">·</span>
                  <span className="text-rose-400">{mistakes}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-400 flex items-center justify-end gap-1">
                  <Clock3 className="w-3 h-3" /> Thời gian
                </div>
                <div className={`text-base font-bold tabular-nums ${timeLeft <= 8 ? 'text-rose-400' : 'text-amber-300'}`}>
                  {timeLeft}s
                </div>
              </div>
            </div>

            {feedbackMsg && (
              <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 rounded-xl px-3.5 py-2">
                {feedbackMsg}
              </div>
            )}

            {/* MECHANIC 1 & 2: COOKING HEAT / BAKING OVEN */}
            {(game.mechanic === 'cooking-heat' || game.mechanic === 'baking-craft') && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-4">
                  <div className="text-xs font-bold uppercase text-amber-700 dark:text-amber-300">
                    {awaitingGauge
                      ? game.mechanic === 'cooking-heat'
                        ? 'Bước B · Canh Lửa Áp Chảo'
                        : 'Bước B · Canh Nhiệt Lò Nướng'
                      : `Bước A · Chọn nguyên liệu thứ ${stepIndex + 1}`}
                  </div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {awaitingGauge
                      ? 'Nhấn Chốt Nhiệt khi thanh chạy vào vùng Vàng Óng!'
                      : `Yêu cầu: ${sequenceTargets[stepIndex]}`}
                  </div>
                </div>

                {!awaitingGauge ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {game.ingredients.map((ing) => (
                      <button
                        key={ing}
                        type="button"
                        onClick={() => handlePickIngredientForCookBake(ing)}
                        className="min-h-[52px] px-3.5 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 font-semibold text-sm text-slate-800 dark:text-slate-100 active:scale-95 transition-transform cursor-pointer"
                      >
                        {ing}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50 dark:bg-slate-800/50">
                    <div className="relative h-8 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      {/* Sweet spot zone */}
                      <div
                        className="absolute top-0 bottom-0 bg-emerald-400/70 dark:bg-emerald-500/60 border-x-2 border-emerald-700"
                        style={{
                          left: `${game.mechanic === 'cooking-heat' ? 62 : 68}%`,
                          width: `${game.mechanic === 'cooking-heat' ? 26 : 24}%`,
                        }}
                      />
                      {/* Moving needle */}
                      <div
                        className="absolute top-0 bottom-0 w-3 rounded-full bg-rose-600 shadow-md"
                        style={{ transform: `translateX(${gaugeVal * 5.2}px)` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-1.5 bg-slate-900 dark:bg-white"
                        style={{ left: `${gaugeVal}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>Lạnh 0%</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        Vùng Hoàn Hảo ({game.mechanic === 'cooking-heat' ? '62–88%' : '68–92%'}) · Hiện tại: {Math.round(gaugeVal)}%
                      </span>
                      <span>Cháy 100%</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLockGauge}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold text-sm shadow-md active:scale-95 transition-transform flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Flame className="w-4 h-4" />
                      Chốt Nhiệt Ngay!
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* MECHANIC 3: MIXOLOGY POUR */}
            {game.mechanic === 'mixology-pour' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-4">
                  <div className="text-xs font-bold uppercase text-teal-700 dark:text-teal-300">
                    Tầng hương vị thứ {stepIndex + 1} · {game.ingredients[stepIndex % game.ingredients.length]}
                  </div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                    Rót đạt chuẩn {pourTargetPct}% (±8% = Perfect) · Đang rót: {Math.round(pourCurrentPct)}%
                  </div>
                </div>

                <div className="relative h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300 dark:border-slate-700">
                  <div
                    className="h-full bg-gradient-to-r from-teal-400 via-sky-400 to-indigo-500 transition-[width] duration-75"
                    style={{ width: `${pourCurrentPct}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-rose-500"
                    style={{ left: `${pourTargetPct}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onMouseDown={() => setIsPouring(true)}
                    onMouseUp={() => setIsPouring(false)}
                    onMouseLeave={() => setIsPouring(false)}
                    onTouchStart={() => setIsPouring(true)}
                    onTouchEnd={() => setIsPouring(false)}
                    onClick={() => setPourCurrentPct((p) => Math.min(100, p + 9))}
                    className="py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm active:scale-95 transition-transform cursor-pointer"
                  >
                    Giữ hoặc Nhấn Để Rót (+9%)
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmPour}
                    className="py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm active:scale-95 transition-transform cursor-pointer"
                  >
                    Chốt Tầng Đồ Uống
                  </button>
                </div>
              </div>
            )}

            {/* MECHANIC 4: RESTAURANT RUSH */}
            {game.mechanic === 'restaurant-rush' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="text-2xl">{activeGuest.emoji}</span>
                      <span>{activeGuest.name}</span>
                      {activeGuest.vip && (
                        <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">· VIP</span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums">
                      Đã lên: {servedItems.length}/{guestWantedItems.length} món
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {guestWantedItems.map((item, idx) => {
                      const done = idx < servedItems.length;
                      const current = idx === servedItems.length;
                      return (
                        <span
                          key={`${item}-${idx}`}
                          className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                            done
                              ? 'bg-emerald-100 border-emerald-400 text-emerald-800 line-through'
                              : current
                              ? 'bg-amber-100 border-amber-500 text-amber-900'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {idx + 1}. {item}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {game.ingredients.map((ing) => (
                    <button
                      key={ing}
                      type="button"
                      onClick={() => handleServeDish(ing)}
                      className="min-h-[52px] px-3 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 font-semibold text-sm text-slate-800 dark:text-slate-100 active:scale-95 transition-transform cursor-pointer"
                    >
                      Phục vụ: {ing}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* MECHANIC 5: COMPETITION DUEL */}
            {game.mechanic === 'competition-duel' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 px-4 py-3 text-xs font-bold tabular-nums">
                  <span className="text-emerald-700 dark:text-emerald-300">Bạn: {playerDuelScore} điểm</span>
                  <span className="text-slate-400">VS</span>
                  <span className="text-rose-700 dark:text-rose-300">Đối thủ Bếp Trưởng: {rivalScore} điểm</span>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4">
                  <div className="text-xs font-bold uppercase text-rose-600 dark:text-rose-300">
                    Vòng Thi Đấu #{stepIndex + 1} · {game.ingredients[stepIndex % game.ingredients.length]}
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-1.5 leading-snug">
                    {currentQuestion.q}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentQuestion.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswerDuel(idx)}
                      className="min-h-[52px] px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left font-semibold text-sm text-slate-800 dark:text-slate-100 active:scale-95 transition-transform cursor-pointer"
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* MECHANIC 6: CREATIVE STUDIO */}
            {game.mechanic === 'creative-studio' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-fuchsia-200 dark:border-fuchsia-800 bg-fuchsia-50/70 dark:bg-fuchsia-950/30 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase text-fuchsia-700 dark:text-fuchsia-300">
                      Đề bài phối màu & trang trí bước {stepIndex + 1}
                    </div>
                    <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                      Chọn đúng tông màu: {activePalette.label}
                    </div>
                  </div>
                  <div className={`w-10 h-10 rounded-full shrink-0 border-2 border-white shadow-md ${activePalette.swatch}`} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {CREATIVE_PALETTES.map((pal, idx) => {
                    const ing = game.ingredients[idx % game.ingredients.length];
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => handleCreativeChoice(idx, ing)}
                        className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-fuchsia-400 text-left flex items-center gap-2.5 active:scale-95 transition-transform cursor-pointer"
                      >
                        <span className={`w-7 h-7 rounded-full shrink-0 ${pal.swatch}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{pal.label}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{ing}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {pickedIngredients.length > 0 && (
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Đĩa nghệ thuật đã có: {pickedIngredients.join(' · ')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* PHASE 3: RESULT & 5-CRITERIA RATING */}
        {phase === 'RESULT' && summary && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  KẾT QUẢ ĐÁNH GIÁ MINIGAME · MÃ {summary.claimId}
                </div>
                <div className="text-3xl sm:text-4xl font-display font-extrabold tabular-nums mt-1">
                  {summary.totalScore} <span className="text-base font-medium text-slate-300">/ 1.000 điểm</span>
                </div>
                <div className="text-xs text-slate-300 mt-1">
                  Độ khó: {diffMeta.nameVi} {summary.isFirstClear ? '· Thưởng Lần Đầu ×1.5' : ''}
                </div>
              </div>
              <div className="px-5 py-3 rounded-2xl bg-white/10 border border-amber-300/40 text-center shrink-0">
                <div className="text-[11px] uppercase tracking-wider text-amber-200">Xếp Hạng</div>
                <div className="text-4xl font-display font-black text-amber-300">{summary.grade}</div>
              </div>
            </div>

            {/* 5 Criteria Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Chất lượng (Quality)', val: summary.criteria.quality },
                { label: 'Độ chính xác (Accuracy)', val: summary.criteria.accuracy },
                { label: 'Sáng tạo (Creativity)', val: summary.criteria.creativity },
                { label: 'Tốc độ (Speed)', val: summary.criteria.speed },
                { label: 'Trình bày (Presentation)', val: summary.criteria.presentation },
              ].map((c) => (
                <div key={c.label} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-800/50">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span>{c.label}</span>
                    <span className="tabular-nums font-bold">{c.val} / 200</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-1.5">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-rose-500"
                      style={{ width: `${Math.min(100, Math.round((c.val / 200) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Combos Triggered */}
            {summary.combosTriggered.length > 0 && (
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Combo kích hoạt ({summary.combosTriggered.length})
                </div>
                <div className="text-xs text-emerald-700 dark:text-emerald-200 mt-1">
                  {summary.combosTriggered
                    .map((id) => {
                      const m = STARLIGHT_COMBOS.find((x) => x.id === id);
                      return m ? `${m.nameVi} (+${m.bonusPct}%)` : id;
                    })
                    .join(' · ')}
                </div>
              </div>
            )}

            {/* Earned Rewards */}
            <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/30 p-4 space-y-2">
              <div className="text-xs font-bold uppercase text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Award className="w-4 h-4" /> Phần thưởng đã cộng vào Kho & Túi Tiền
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                {(Object.entries(summary.currenciesEarned) as Array<[StarlightCurrencyId, number]>).map(
                  ([cId, amt]) => {
                    const meta = CURRENCIES_BY_ID.get(cId);
                    if (!meta || amt <= 0) return null;
                    return (
                      <span key={cId} className="inline-flex items-center gap-1">
                        {meta.emoji} +{amt.toLocaleString('vi-VN')} {meta.shortLabel}
                      </span>
                    );
                  }
                )}
                <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-300">
                  ✨ +{summary.expEarned.toLocaleString('vi-VN')} EXP
                </span>
              </div>
              {summary.droppedBoxId && (
                <div className="text-xs font-bold text-fuchsia-700 dark:text-fuchsia-300 flex items-center gap-1.5 pt-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Rơi thêm: 1 {REWARD_BOXES_BY_ID.get(summary.droppedBoxId)?.emoji}{' '}
                  {REWARD_BOXES_BY_ID.get(summary.droppedBoxId)?.nameVi} (mở tại mục Rương & Kho Đồ)
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={startGame}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-sm font-bold shadow-md hover:brightness-105 active:scale-95 transition-transform flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Chơi Lại
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
