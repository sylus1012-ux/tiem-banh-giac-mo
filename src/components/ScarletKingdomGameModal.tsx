import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  Bot,
  CheckCircle2,
  Compass,
  Flame,
  HelpCircle,
  MessageCircle,
  RotateCcw,
  Save,
  Send,
  Shield,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  SCARLET_DIFFICULTIES,
  SCARLET_ZONES_BY_ID,
  type ScarletDifficulty,
  type ScarletEndingKind,
  type ScarletMinigameDef,
} from '../data/scarletKingdomZonesData';
import {
  getScarletScenario,
  type AnomalySpotScenario,
  type ChatbotMysteryScenario,
  type CipherLockScenario,
  type CorridorMazeScenario,
  type InvestigationScenario,
  type MemorySequenceScenario,
  type QuizChallengeScenario,
  type SurvivalTurnScenario,
  type TestimonyLieScenario,
  type WordSearchScenario,
} from '../data/scarletKingdomScenarios';
import {
  clearScarletSavedProgress,
  completeScarletMinigame,
  consumeScarletEnergyForGame,
  recordScarletChatTurn,
  saveScarletMidGameProgress,
  type ScarletCompletionResult,
  type ScarletKingdomState,
  type ScarletSavedRun,
} from '../utils/scarletKingdomStore';
import { bakeryAudio } from '../utils/helpers';
import { SCARLET_ITEMS_BY_ID, SCARLET_RARITY_META } from '../data/scarletEconomyData';
import {
  consumeInGameBoosterCharge,
  readScarletEconomyState,
  useScarletInventoryItem,
} from '../utils/scarletEconomyStore';

interface ScarletKingdomGameModalProps {
  game: ScarletMinigameDef;
  kingdomState: ScarletKingdomState;
  onClose: () => void;
  onStateUpdated: (next: ScarletKingdomState) => void;
  onGameCompleted: (result: ScarletCompletionResult, game: ScarletMinigameDef) => void;
  onOpenShopTonic?: () => void;
}

type ModalPhase = 'setup' | 'playing' | 'ending';

interface ChatMsg {
  sender: 'player' | 'entity';
  text: string;
}

export const ScarletKingdomGameModal: React.FC<ScarletKingdomGameModalProps> = ({
  game,
  kingdomState,
  onClose,
  onStateUpdated,
  onGameCompleted,
  onOpenShopTonic,
}) => {
  const zone = useMemo(() => SCARLET_ZONES_BY_ID.get(game.zoneId), [game.zoneId]);
  const savedRun: ScarletSavedRun | undefined = kingdomState.savedRunsByGameId[game.id];

  const [phase, setPhase] = useState<ModalPhase>('setup');
  const [difficulty, setDifficulty] = useState<ScarletDifficulty>(savedRun?.difficulty || 'normal');
  const [sanity, setSanity] = useState<number>(
    savedRun?.sanity ?? SCARLET_DIFFICULTIES[savedRun?.difficulty || 'normal'].sanityStart
  );
  const [hintsLeft, setHintsLeft] = useState<number>(
    savedRun?.hintsLeft ?? SCARLET_DIFFICULTIES[savedRun?.difficulty || 'normal'].maxHints
  );
  const [stage, setStage] = useState<number>(savedRun?.stage ?? 0);
  const [collectedClueIds, setCollectedClueIds] = useState<string[]>(savedRun?.collectedClueIds || []);
  const [notes, setNotes] = useState<string[]>(savedRun?.notes || []);
  const [hintBanner, setHintBanner] = useState<string>('');
  const [energyNotice, setEnergyNotice] = useState<string>('');

  // AI Companion Drawer
  const [aiOpen, setAiOpen] = useState<boolean>(game.mechanic === 'chatbot-mystery');
  const [chatLog, setChatLog] = useState<ChatMsg[]>(
    savedRun?.chatLog && savedRun.chatLog.length > 0
      ? savedRun.chatLog
      : [{ sender: 'entity', text: game.aiOpeningLine }]
  );
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);

  // Mechanic-specific states
  const [activeRoomIdx, setActiveRoomIdx] = useState(0);
  const [cipherInput, setCipherInput] = useState('');
  const [freqValue, setFreqValue] = useState(550);
  const [selectedRunes, setSelectedRunes] = useState<string[]>([]);
  const [foundSpotIds, setFoundSpotIds] = useState<string[]>([]);
  const [mazeNotice, setMazeNotice] = useState('');
  const [secretPathHit, setSecretPathHit] = useState(false);
  const [battery, setBattery] = useState(100);
  const [ward, setWard] = useState(50);
  const [turnSummary, setTurnSummary] = useState('');
  const [secretSurvivorFlag, setSecretSurvivorFlag] = useState(false);
  const [expandedWitnessId, setExpandedWitnessId] = useState<string | null>(null);
  const [seqPlayingIdx, setSeqPlayingIdx] = useState<number | null>(null);
  const [seqUserInput, setSeqUserInput] = useState<number[]>([]);
  const [seqBonusActive, setSeqBonusActive] = useState(false);
  const [wsSelectedCells, setWsSelectedCells] = useState<Array<[number, number]>>([]);
  const [wsFoundWords, setWsFoundWords] = useState<string[]>([]);
  const [wsHintCell, setWsHintCell] = useState<string | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [chatTrust, setChatTrust] = useState(20);
  const [usedTopicIds, setUsedTopicIds] = useState<string[]>([]);
  const [truthUnlocked, setTruthUnlocked] = useState(false);

  // Ending screen state
  const [achievedEnding, setAchievedEnding] = useState<ScarletEndingKind>('normal');
  const [completionResult, setCompletionResult] = useState<ScarletCompletionResult | null>(null);

  const timersRef = useRef<number[]>([]);
  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearAllTimers(), [clearAllTimers]);

  const scenario = useMemo(() => getScarletScenario(game.id, difficulty), [game.id, difficulty]);
  const diffMeta = SCARLET_DIFFICULTIES[difficulty];

  const triggerEnding = useCallback(
    (ending: ScarletEndingKind, bonusMultiplier = 1) => {
      clearAllTimers();
      const res = completeScarletMinigame({
        gameId: game.id,
        difficulty,
        ending,
        bonusMultiplier,
        sanity,
        hintsLeft,
        maxHints: SCARLET_DIFFICULTIES[difficulty].maxHints,
      });
      setAchievedEnding(ending);
      setCompletionResult(res);
      setPhase('ending');
      onStateUpdated(res.nextState);
      onGameCompleted(res, game);
      bakeryAudio.playChime(ending === 'true' ? 1046.5 : ending === 'secret' ? 880 : 659.25);
    },
    [clearAllTimers, difficulty, game, hintsLeft, onGameCompleted, onStateUpdated, sanity]
  );

  const penalizeSanity = useCallback((delta: number) => {
    setSanity((prev) => Math.max(10, prev - delta));
  }, []);

  const resetMechanicPayloads = useCallback((diff: ScarletDifficulty) => {
    const sc = getScarletScenario(game.id, diff);
    setStage(0);
    setCollectedClueIds([]);
    setNotes([]);
    setHintBanner('');
    setActiveRoomIdx(0);
    setCipherInput('');
    setFreqValue(520);
    setSelectedRunes([]);
    setFoundSpotIds([]);
    setMazeNotice('');
    setSecretPathHit(false);
    if (sc.mechanicData.kind === 'survival-turn') {
      setBattery(sc.mechanicData.initialBattery);
      setWard(sc.mechanicData.initialWard);
    } else {
      setBattery(100);
      setWard(50);
    }
    setTurnSummary('');
    setSecretSurvivorFlag(false);
    setExpandedWitnessId(null);
    setSeqPlayingIdx(null);
    setSeqUserInput([]);
    setSeqBonusActive(false);
    setWsSelectedCells([]);
    setWsFoundWords([]);
    setWsHintCell(null);
    setQuizCorrectCount(0);
    setQuizFeedback(null);
    setChatTrust(20);
    setUsedTopicIds([]);
    setTruthUnlocked(false);
    setChatLog([{ sender: 'entity', text: game.aiOpeningLine }]);
  }, [game.aiOpeningLine, game.id]);

  const startFreshRun = useCallback(() => {
    setEnergyNotice('');
    const res = consumeScarletEnergyForGame(game.id);
    if (!res.ok) {
      setEnergyNotice(
        `Năng lượng hiện còn ${res.state.energy}⚡ (cần ${res.cost}⚡). Bạn có thể đợi hồi +1⚡ mỗi 2 phút, chơi Khu V / Khu X miễn phí, hoặc nạp Bình Tinh Lực trong Cửa Hàng!`
      );
      return;
    }
    onStateUpdated(res.state);
    clearScarletSavedProgress(game.id);
    const meta = SCARLET_DIFFICULTIES[difficulty];
    const bonusHints = consumeInGameBoosterCharge('hint');
    const bonusSanity = consumeInGameBoosterCharge('sanity');
    setSanity(Math.min(100, meta.sanityStart + bonusSanity));
    setHintsLeft(meta.maxHints + bonusHints);
    resetMechanicPayloads(difficulty);
    setPhase('playing');
    bakeryAudio.playChime(523.25);
  }, [difficulty, game.id, onStateUpdated, resetMechanicPayloads]);

  const resumeSavedRun = useCallback(() => {
    if (!savedRun) return;
    setDifficulty(savedRun.difficulty);
    setStage(savedRun.stage);
    setSanity(savedRun.sanity);
    setHintsLeft(savedRun.hintsLeft);
    setCollectedClueIds(savedRun.collectedClueIds || []);
    setNotes(savedRun.notes || []);
    setChatLog(
      savedRun.chatLog && savedRun.chatLog.length > 0
        ? savedRun.chatLog
        : [{ sender: 'entity', text: game.aiOpeningLine }]
    );
    const p = savedRun.payload || {};
    if (typeof p.activeRoomIdx === 'number') setActiveRoomIdx(p.activeRoomIdx);
    if (typeof p.cipherInput === 'string') setCipherInput(p.cipherInput);
    if (typeof p.freqValue === 'number') setFreqValue(p.freqValue);
    if (Array.isArray(p.selectedRunes)) setSelectedRunes(p.selectedRunes as string[]);
    if (Array.isArray(p.foundSpotIds)) setFoundSpotIds(p.foundSpotIds as string[]);
    if (typeof p.battery === 'number') setBattery(p.battery);
    if (typeof p.ward === 'number') setWard(p.ward);
    if (Array.isArray(p.wsFoundWords)) setWsFoundWords(p.wsFoundWords as string[]);
    if (typeof p.quizCorrectCount === 'number') setQuizCorrectCount(p.quizCorrectCount);
    if (typeof p.chatTrust === 'number') setChatTrust(p.chatTrust);
    if (Array.isArray(p.usedTopicIds)) setUsedTopicIds(p.usedTopicIds as string[]);
    if (typeof p.truthUnlocked === 'boolean') setTruthUnlocked(p.truthUnlocked);
    setPhase('playing');
    bakeryAudio.playChime(587.33);
  }, [game.aiOpeningLine, savedRun]);

  const handleSaveAndExit = useCallback(() => {
    if (phase === 'playing') {
      const next = saveScarletMidGameProgress({
        gameId: game.id,
        difficulty,
        stage,
        sanity,
        hintsLeft,
        collectedClueIds,
        notes,
        chatLog,
        payload: {
          activeRoomIdx,
          cipherInput,
          freqValue,
          selectedRunes,
          foundSpotIds,
          battery,
          ward,
          wsFoundWords,
          quizCorrectCount,
          chatTrust,
          usedTopicIds,
          truthUnlocked,
        },
        savedAt: Date.now(),
      });
      onStateUpdated(next);
    }
    onClose();
  }, [
    activeRoomIdx,
    battery,
    chatLog,
    chatTrust,
    cipherInput,
    collectedClueIds,
    difficulty,
    foundSpotIds,
    freqValue,
    game.id,
    hintsLeft,
    notes,
    onClose,
    onStateUpdated,
    phase,
    quizCorrectCount,
    sanity,
    selectedRunes,
    stage,
    truthUnlocked,
    usedTopicIds,
    ward,
    wsFoundWords,
  ]);

  const handleUseHint = useCallback(() => {
    if (hintsLeft <= 0) {
      setHintBanner('Đã hết lượt gợi ý trong ván này! Bạn vẫn có thể hỏi thêm thực thể AI bên dưới.');
      return;
    }
    setHintsLeft((h) => h - 1);
    const md = scenario.mechanicData;
    if (md.kind === 'investigation') {
      const uncollected = md.rooms.flatMap((r) => r.clues).filter((c) => !collectedClueIds.includes(c.id));
      if (uncollected.length > 0) {
        setHintBanner(`Gợi ý: Hãy kiểm tra kỹ manh mối "${uncollected[0].label}" trong hồ sơ hiện trường.`);
      } else {
        setHintBanner(`Gợi ý: Đáp án suy luận chuẩn xác khớp với lời khai của ${game.aiPersonaName}.`);
      }
    } else if (md.kind === 'cipher-lock') {
      if (md.mode === 'frequency' && md.targetFreq) {
        setHintBanner(`Gợi ý tần số: Hãy rà kim quanh khoảng ${md.targetFreq - 12} – ${md.targetFreq + 12} Hz.`);
      } else if (md.mode === 'runes' && md.correctRunes) {
        setHintBanner(`Gợi ý cổ ngữ: Ký tự đầu tiên cần kích hoạt là "${md.correctRunes[0]}".`);
      } else {
        setHintBanner(`Gợi ý mật mã: Ký tự đầu tiên là "${md.targetCode.slice(0, 2)}..." — đối chiếu lại ${md.clues[0]}`);
      }
    } else if (md.kind === 'anomaly-spot') {
      const curScene = md.scenes[stage] || md.scenes[0];
      const nextAnom = curScene.spots.find((s) => s.isAnomaly && !foundSpotIds.includes(s.id));
      setHintBanner(
        nextAnom
          ? `Gợi ý soi gương: Chú ý chi tiết "${nextAnom.label}" — có dấu hiệu lệch khỏi thực tại!`
          : 'Bạn đã soi đủ dị thường tại màn này!'
      );
    } else if (md.kind === 'corridor-maze') {
      const st = md.stages[stage] || md.stages[0];
      setHintBanner(`Gợi ý lối đi: ${st.hint}`);
    } else if (md.kind === 'survival-turn') {
      setHintBanner('Gợi ý sinh tồn: Ưu tiên hành động giữ Pin > 25% và Lá Chắn > 30% trước giờ 03:33.');
    } else if (md.kind === 'testimony-lie') {
      const liar = md.witnesses.find((w) => w.isLiar);
      setHintBanner(
        liar
          ? `Gợi ý thẩm vấn: Đối chiếu kỹ lời khai của "${liar.name}" với Bằng chứng số 2!`
          : 'Hãy đối chiếu mốc thời gian trong 3 bằng chứng vật lý.'
      );
    } else if (md.kind === 'memory-sequence') {
      const activeSeq = seqBonusActive ? md.secretBonusRound : md.rounds[stage] || md.rounds[0];
      const labels = activeSeq.map((idx) => md.tokens[idx]?.emoji || '?').join(' → ');
      setHintBanner(`Gợi ý chuỗi nghi thức: ${labels}`);
    } else if (md.kind === 'word-search') {
      const unfound = md.targetWords.find((w) => !wsFoundWords.includes(w.word));
      if (unfound && unfound.coords[0]) {
        const [r, c] = unfound.coords[0];
        setWsHintCell(`${r}-${c}`);
        setHintBanner(`Gợi ý từ khóa "${unfound.word}": Bắt đầu tại hàng ${r + 1}, cột ${c + 1} (${unfound.clue}).`);
      }
    } else if (md.kind === 'quiz-challenge') {
      const q = md.questions[stage] || md.questions[0];
      setHintBanner(`Gợi ý câu hỏi: ${q.options[q.correctIndex]}`);
    } else if (md.kind === 'chatbot-mystery') {
      setHintBanner(md.truthKeywordHint);
    }
    bakeryAudio.playChime(740);
  }, [
    collectedClueIds,
    foundSpotIds,
    game.aiPersonaName,
    hintsLeft,
    scenario.mechanicData,
    seqBonusActive,
    stage,
    wsFoundWords,
  ]);

  const generateDeterministicAiReply = useCallback(
    (playerMsg: string): string => {
      const lower = playerMsg.toLowerCase();
      if (scenario.mechanicData.kind === 'chatbot-mystery') {
        const matched = scenario.mechanicData.truthKeywords.some((kw) =>
          lower.includes(kw.toLowerCase())
        );
        if (matched) {
          return `...Ngươi đã đọc đúng mật mã "${playerMsg.trim().toUpperCase()}"! Bức màn sương vừa nứt vỡ, ngươi đã đủ điều kiện mở Secret hoặc True Ending trong bảng Quyết Định.`;
        }
      }
      if (lower.includes('gợi ý') || lower.includes('mật mã') || lower.includes('giúp')) {
        return `Ta không thể nói toạc mọi thứ trong bóng đêm... Nhưng ở "${game.titleVi}", hãy chú ý chi tiết nhỏ nhất bạn vừa bỏ qua và kiểm tra lại những gì bạn đã ghi vào nhật ký (${notes.length} ghi chú).`;
      }
      if (lower.includes('ai') || lower.includes('tên') || lower.includes('bạn')) {
        return `Ta là ${game.aiPersonaName} — ${game.aiRoleTitle}. Đừng tin vào bóng phản chiếu khi đồng hồ điểm 03:33, chỉ tin vào bằng chứng tận mắt bạn tìm thấy.`;
      }
      return `Ánh nến rung lên trước câu hỏi của bạn... ${game.aiPersonaName} khẽ đáp: "Trong vụ án ${game.titleVi}, sự thật luôn ẩn sau điều khiến người khác sợ hãi nhất. Hãy tiến thêm một bước nữa!"`;
    },
    [game.aiPersonaName, game.aiRoleTitle, game.titleVi, notes.length, scenario.mechanicData]
  );

  const handleSendAiMessage = useCallback(
    async (customText?: string) => {
      const trimmed = (customText ?? chatInput).trim();
      if (!trimmed || chatSending) return;
      if (!customText) setChatInput('');

      const nextUserHistory: ChatMsg[] = [...chatLog, { sender: 'player', text: trimmed }];
      setChatLog(nextUserHistory);
      setChatSending(true);
      onStateUpdated(recordScarletChatTurn());

      // Check chatbot mystery secret keyword match
      if (scenario.mechanicData.kind === 'chatbot-mystery') {
        const lower = trimmed.toLowerCase();
        const hitKw = scenario.mechanicData.truthKeywords.some((kw) =>
          lower.includes(kw.toLowerCase())
        );
        if (hitKw) {
          setTruthUnlocked(true);
          setChatTrust((t) => Math.min(100, t + 35));
        } else {
          setChatTrust((t) => Math.min(100, t + 12));
        }
      }

      try {
        const res = await fetch('/api/scarlet/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gameTitle: game.titleVi,
            personaName: game.aiPersonaName,
            roleTitle: game.aiRoleTitle,
            openingLine: game.aiOpeningLine,
            synopsis: game.synopsis,
            cluesFound: notes.slice(-8),
            history: nextUserHistory.slice(-8),
            userMessage: trimmed,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { reply?: string };
          if (data.reply) {
            setChatLog((prev) => [...prev, { sender: 'entity', text: data.reply as string }]);
            setChatSending(false);
            bakeryAudio.playChime(659.25);
            return;
          }
        }
      } catch {
        // Fallback smoothly below
      }

      const fallbackReply = generateDeterministicAiReply(trimmed);
      setChatLog((prev) => [...prev, { sender: 'entity', text: fallbackReply }]);
      setChatSending(false);
      bakeryAudio.playChime(659.25);
    },
    [
      chatInput,
      chatLog,
      chatSending,
      game.aiOpeningLine,
      game.aiPersonaName,
      game.aiRoleTitle,
      game.synopsis,
      game.titleVi,
      generateDeterministicAiReply,
      notes,
      onStateUpdated,
      scenario.mechanicData,
    ]
  );

  // Playback helper for memory-sequence
  const playMemorySequence = useCallback(
    (md: MemorySequenceScenario, seq: number[]) => {
      clearAllTimers();
      seq.forEach((tokenIdx, stepIdx) => {
        const t1 = window.setTimeout(() => {
          setSeqPlayingIdx(tokenIdx);
          const tone = md.tokens[tokenIdx]?.toneHz || 440;
          bakeryAudio.playChime(tone);
        }, stepIdx * 520 + 180);
        const t2 = window.setTimeout(() => {
          setSeqPlayingIdx(null);
        }, stepIdx * 520 + 460);
        timersRef.current.push(t1, t2);
      });
    },
    [clearAllTimers]
  );

  // Play sequence automatically when entering memory-sequence stage
  useEffect(() => {
    if (phase !== 'playing' || scenario.mechanicData.kind !== 'memory-sequence') return;
    const md = scenario.mechanicData;
    const seq = seqBonusActive ? md.secretBonusRound : md.rounds[stage];
    if (seq) {
      playMemorySequence(md, seq);
    }
  }, [phase, playMemorySequence, scenario.mechanicData, seqBonusActive, stage]);

  // Helper to check word-search completion
  const handleWsCellTap = useCallback(
    (md: WordSearchScenario, r: number, c: number) => {
      const existsIdx = wsSelectedCells.findIndex(([sr, sc]) => sr === r && sc === c);
      let nextCells: Array<[number, number]>;
      if (existsIdx >= 0) {
        nextCells = wsSelectedCells.filter((_, idx) => idx !== existsIdx);
      } else {
        nextCells = [...wsSelectedCells, [r, c]];
      }
      setWsSelectedCells(nextCells);

      // Check if selected coordinates match any unfound target word
      const selectedKeySet = new Set(nextCells.map(([xr, xc]) => `${xr}-${xc}`));
      const matched = md.targetWords.find(
        (tw) =>
          !wsFoundWords.includes(tw.word) &&
          tw.coords.length === nextCells.length &&
          tw.coords.every(([tr, tc]) => selectedKeySet.has(`${tr}-${tc}`))
      );
      if (matched) {
        const updatedFound = [...wsFoundWords, matched.word];
        setWsFoundWords(updatedFound);
        setWsSelectedCells([]);
        setWsHintCell(null);
        setNotes((prev) => [...prev, `Giải mã từ khóa: ${matched.word} — ${matched.clue}`]);
        bakeryAudio.playChime(880);
        if (updatedFound.length >= md.targetWords.length) {
          const usedAnyHints = hintsLeft < diffMeta.maxHints;
          const ending: ScarletEndingKind = !usedAnyHints ? 'true' : sanity >= 70 ? 'secret' : 'normal';
          const t = window.setTimeout(() => triggerEnding(ending), 350);
          timersRef.current.push(t);
        }
      }
    },
    [diffMeta.maxHints, hintsLeft, sanity, triggerEnding, wsFoundWords, wsSelectedCells]
  );

  // Render active mechanic panel
  const renderPlayableMechanic = () => {
    const md = scenario.mechanicData;

    if (md.kind === 'investigation') {
      const inv: InvestigationScenario = md;
      const currentRoom = inv.rooms[activeRoomIdx] || inv.rooms[0];
      const totalClues = inv.rooms.reduce((acc, r) => acc + r.clues.length, 0);
      const secretCluesTotal = inv.rooms.flatMap((r) => r.clues).filter((c) => c.isSecret);
      const collectedSecretCount = secretCluesTotal.filter((c) => collectedClueIds.includes(c.id)).length;
      const canDeduce = collectedClueIds.length >= Math.min(inv.requiredClues, totalClues);

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-200">
            <span>
              Manh mối đã thu thập:{' '}
              <strong className="font-mono-num tabular-nums text-white">
                {collectedClueIds.length}/{totalClues}
              </strong>{' '}
              (Cần tối thiểu {inv.requiredClues} để phá án)
            </span>
            {secretCluesTotal.length > 0 && (
              <span className="text-amber-300 font-mono-num tabular-nums">
                Manh mối ẩn: {collectedSecretCount}/{secretCluesTotal.length}
              </span>
            )}
          </div>

          {/* Room Tabs */}
          <div className="flex flex-wrap gap-2">
            {inv.rooms.map((room, idx) => {
              const roomCollected = room.clues.filter((c) => collectedClueIds.includes(c.id)).length;
              const active = idx === activeRoomIdx;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setActiveRoomIdx(idx)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-rose-600 border-rose-300 text-white shadow-sm'
                      : 'bg-[#1a0d14] border-rose-500/30 text-rose-200 hover:bg-rose-950/60'
                  }`}
                >
                  {room.emoji} {room.name} ({roomCollected}/{room.clues.length})
                </button>
              );
            })}
          </div>

          {/* Room Body */}
          <div className="rounded-2xl bg-[#160a10] border border-rose-500/30 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentRoom.emoji}</span>
              <div>
                <h4 className="font-bold text-white text-sm sm:text-base">{currentRoom.name}</h4>
                <p className="text-xs text-rose-200/80">{currentRoom.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentRoom.clues.map((clue) => {
                const found = collectedClueIds.includes(clue.id);
                return (
                  <button
                    key={clue.id}
                    type="button"
                    onClick={() => {
                      if (!found) {
                        setCollectedClueIds((prev) => [...prev, clue.id]);
                        setNotes((prev) => [...prev, `[${currentRoom.name}] ${clue.label}: ${clue.detail}`]);
                        bakeryAudio.playChime(clue.isSecret ? 987.77 : 659.25);
                      }
                    }}
                    className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                      found
                        ? clue.isSecret
                          ? 'bg-amber-950/50 border-amber-400/50 text-amber-100'
                          : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100'
                        : 'bg-[#211018] border-rose-500/30 text-white hover:border-rose-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-xs sm:text-sm">
                        {found ? '✓ ' : '🔍 '}
                        {clue.label}
                      </span>
                      {clue.isSecret && (
                        <span className="text-[10px] font-bold uppercase text-amber-300">Ẩn</span>
                      )}
                    </div>
                    <p className="text-xs text-rose-100/80">
                      {found ? clue.detail : 'Bấm để khám xét đồ vật này tại hiện trường...'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Final Deduction Gate */}
          <div className="rounded-2xl bg-[#1b0c13] border border-rose-400/40 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-sm text-rose-100">
                ⚖️ Kết Luận Phá Án ({canDeduce ? 'Đã đủ điều kiện mở khóa' : `Thu thập thêm ${Math.max(0, inv.requiredClues - collectedClueIds.length)} manh mối`})
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-white/95">{inv.finalQuestion}</p>
            <div className="grid grid-cols-1 gap-2">
              {inv.deductionOptions.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={!canDeduce}
                  onClick={() => {
                    if (idx === inv.correctOptionIndex) {
                      const allFound = collectedClueIds.length >= totalClues;
                      const ending: ScarletEndingKind =
                        allFound && sanity >= 70
                          ? 'true'
                          : collectedSecretCount > 0
                            ? 'secret'
                            : 'normal';
                      triggerEnding(ending);
                    } else {
                      penalizeSanity(18);
                      setHintBanner('Suy luận chưa chính xác! Hãy đọc lại manh mối vừa ghi vào nhật ký.');
                      bakeryAudio.playChime(260);
                    }
                  }}
                  className={`w-full text-left px-3.5 py-3 rounded-xl border text-xs sm:text-sm font-semibold transition ${
                    canDeduce
                      ? 'bg-[#26111c] border-rose-500/35 text-white hover:bg-rose-900/50 cursor-pointer'
                      : 'bg-[#150b10] border-rose-500/15 text-rose-200/40 cursor-not-allowed'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}. {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (md.kind === 'cipher-lock') {
      const c: CipherLockScenario = md;
      const submitCode = (val: string) => {
        const normalized = val.trim().toUpperCase().replace(/\s+/g, '');
        const expected = c.targetCode.trim().toUpperCase().replace(/\s+/g, '');
        if (normalized === expected) {
          const ending: ScarletEndingKind =
            hintsLeft === diffMeta.maxHints && sanity >= 80 ? 'true' : sanity >= 65 ? 'secret' : 'normal';
          triggerEnding(ending);
        } else {
          penalizeSanity(14);
          setHintBanner(`Mật mã "${val}" chưa khớp ổ khóa! Kiểm tra lại các dòng manh mối bên trên.`);
          bakeryAudio.playChime(240);
        }
      };

      return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#160a10] border border-rose-500/30 p-4 space-y-2.5">
            <h4 className="font-bold text-sm sm:text-base text-white">🔐 {c.prompt}</h4>
            <ul className="space-y-1.5 text-xs sm:text-sm text-rose-100/90">
              {c.clues.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {c.mode === 'frequency' && c.targetFreq ? (
            <div className="rounded-2xl bg-[#1b0d14] border border-rose-400/35 p-4 space-y-4">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-rose-200">Tần số Radio EVP hiện tại:</span>
                <span className="font-mono-num tabular-nums text-lg font-extrabold text-amber-300">
                  {freqValue} Hz
                </span>
              </div>
              <input
                type="range"
                min={300}
                max={950}
                step={1}
                value={freqValue}
                onChange={(e) => setFreqValue(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
              <div className="text-xs text-rose-200/90">
                Độ nhiễu tín hiệu:{' '}
                <strong className="text-white">
                  {Math.abs(freqValue - c.targetFreq) <= 10
                    ? 'Tín hiệu cực rõ — Giọng nói đang vọng lại!'
                    : Math.abs(freqValue - c.targetFreq) <= 45
                      ? 'Sóng gần ổn định — Hãy xoay tinh chỉnh thêm chút nữa!'
                      : 'Nhiễu tĩnh điện nặng...'}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  const diff = Math.abs(freqValue - (c.targetFreq || 666));
                  if (diff <= 10) {
                    const ending: ScarletEndingKind = diff === 0 ? 'true' : 'secret';
                    triggerEnding(ending);
                  } else {
                    penalizeSanity(12);
                    setHintBanner(`Tần số ${freqValue} Hz vẫn bị nhiễu (cần lệch dưới ±10 Hz so với tín hiệu gốc).`);
                  }
                }}
                className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm cursor-pointer transition"
              >
                Khóa Tần Số Thu Âm
              </button>
            </div>
          ) : c.mode === 'runes' && c.runeChoices && c.correctRunes ? (
            <div className="rounded-2xl bg-[#1b0d14] border border-rose-400/35 p-4 space-y-4">
              <div className="text-xs text-rose-200">
                Chọn đúng {c.correctRunes.length} cổ ngữ theo thứ tự nghi thức:{' '}
                <strong className="text-white">{selectedRunes.join(' · ') || 'Chưa chọn'}</strong>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {c.runeChoices.map((rune) => {
                  const active = selectedRunes.includes(rune);
                  return (
                    <button
                      key={rune}
                      type="button"
                      onClick={() => {
                        setSelectedRunes((prev) =>
                          prev.includes(rune) ? prev.filter((x) => x !== rune) : [...prev, rune]
                        );
                        bakeryAudio.playChime(587.33);
                      }}
                      className={`p-3 rounded-xl border font-bold text-sm cursor-pointer transition ${
                        active
                          ? 'bg-rose-600 border-rose-300 text-white'
                          : 'bg-[#26121c] border-rose-500/30 text-rose-100 hover:border-rose-400'
                      }`}
                    >
                      {rune}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRunes([])}
                  className="px-4 py-2.5 rounded-xl bg-[#27131d] text-rose-200 text-xs font-bold cursor-pointer"
                >
                  Xóa chọn
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ok =
                      selectedRunes.length === c.correctRunes?.length &&
                      c.correctRunes.every((r, idx) => selectedRunes[idx] === r);
                    if (ok) {
                      triggerEnding(hintsLeft === diffMeta.maxHints ? 'true' : 'secret');
                    } else {
                      penalizeSanity(14);
                      setHintBanner('Thứ tự cổ ngữ chưa khớp! Thử bấm Xóa chọn và ghép đúng thứ tự gợi ý.');
                    }
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm cursor-pointer transition"
                >
                  Kích Hoạt Vòng Cổ Ngữ
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#1b0d14] border border-rose-400/35 p-4 space-y-3">
              <label className="block text-xs font-bold text-rose-200">
                {c.mode === 'clock' ? 'Nhập mốc giờ HH:MM (ví dụ 03:33):' : 'Nhập mật mã mở khóa:'}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={cipherInput}
                  onChange={(e) => setCipherInput(e.target.value)}
                  placeholder={c.mode === 'clock' ? '03:33' : 'Nhập mật mã...'}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0e060a] border border-rose-500/40 text-white font-mono-num text-sm focus:outline-none focus:border-rose-400"
                />
                <button
                  type="button"
                  onClick={() => submitCode(cipherInput)}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm cursor-pointer transition whitespace-nowrap"
                >
                  Mở Khóa
                </button>
              </div>
              {c.mode === 'code-4' && (
                <div className="grid grid-cols-5 gap-1.5 pt-1">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={() => {
                        setCipherInput((prev) => (prev + digit).slice(0, 6));
                        bakeryAudio.playChime(440 + Number(digit) * 35);
                      }}
                      className="py-2 rounded-lg bg-[#27121c] border border-rose-500/30 text-white font-mono-num font-bold text-sm hover:bg-rose-900/50 cursor-pointer"
                    >
                      {digit}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    if (md.kind === 'anomaly-spot') {
      const a: AnomalySpotScenario = md;
      const curScene = a.scenes[stage] || a.scenes[0];
      const totalAnomalies = curScene.spots.filter((s) => s.isAnomaly).length;
      const foundInScene = curScene.spots.filter((s) => s.isAnomaly && foundSpotIds.includes(s.id)).length;

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-rose-200">
            <span>
              Màn quan sát <strong className="text-white">{stage + 1}/{a.scenes.length}</strong> · {curScene.title}
            </span>
            <span className="font-mono-num tabular-nums text-amber-300">
              Dị thường: {foundInScene}/{totalAnomalies}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#160a10] border border-emerald-500/30 p-3.5">
              <div className="text-[11px] font-bold uppercase text-emerald-300 mb-1">👁️ Thế Giới Thực</div>
              <p className="text-xs text-rose-100/90 leading-relaxed">{curScene.realityText}</p>
            </div>
            <div className="rounded-xl bg-[#1c0a13] border border-rose-500/40 p-3.5">
              <div className="text-[11px] font-bold uppercase text-rose-300 mb-1">🪞 Ảnh Phản Chiếu / Camera</div>
              <p className="text-xs text-rose-100/90 leading-relaxed">{curScene.mirrorText}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {curScene.spots.map((spot) => {
              const marked = foundSpotIds.includes(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => {
                    if (marked) return;
                    if (spot.isAnomaly) {
                      const nextFound = [...foundSpotIds, spot.id];
                      setFoundSpotIds(nextFound);
                      setNotes((prev) => [...prev, `Phát hiện dị thường: ${spot.label} (${spot.note})`]);
                      bakeryAudio.playChime(880);

                      const updatedInScene = curScene.spots.filter(
                        (s) => s.isAnomaly && nextFound.includes(s.id)
                      ).length;
                      if (updatedInScene >= totalAnomalies) {
                        if (stage + 1 < a.scenes.length) {
                          const t = window.setTimeout(() => {
                            setStage((s) => s + 1);
                            setFoundSpotIds([]);
                          }, 420);
                          timersRef.current.push(t);
                        } else {
                          const ending: ScarletEndingKind =
                            sanity >= 80 && hintsLeft === diffMeta.maxHints
                              ? 'true'
                              : sanity >= 65
                                ? 'secret'
                                : 'normal';
                          const t = window.setTimeout(() => triggerEnding(ending), 380);
                          timersRef.current.push(t);
                        }
                      }
                    } else {
                      penalizeSanity(10);
                      setHintBanner(`"${spot.label}" hoàn toàn bình thường! (${spot.note})`);
                      bakeryAudio.playChime(250);
                    }
                  }}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    marked
                      ? 'bg-emerald-950/50 border-emerald-400/50 text-emerald-100'
                      : 'bg-[#211018] border-rose-500/30 text-white hover:border-rose-400'
                  }`}
                >
                  <div className="font-bold text-xs sm:text-sm">
                    {spot.emoji} {spot.label} {marked ? '· ✓ Dị Thường' : ''}
                  </div>
                  <p className="text-[11px] text-rose-200/80 mt-1">
                    {marked ? spot.note : 'Bấm để kiểm tra chi tiết này'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (md.kind === 'corridor-maze') {
      const m: CorridorMazeScenario = md;
      const st = m.stages[stage] || m.stages[0];

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-rose-200">
            <span>
              Chặng hành lang <strong className="text-white">{stage + 1}/{m.stages.length}</strong>
            </span>
            {secretPathHit && <span className="text-amber-300 font-bold">Đã mở Lối Đi Ẩn 🌙</span>}
          </div>

          <div className="rounded-2xl bg-[#160a10] border border-rose-500/35 p-4 space-y-2">
            <p className="text-sm text-white font-semibold">{st.locationPrompt}</p>
            <p className="text-xs text-amber-200/90">💡 Gợi ý ký hiệu: {st.hint}</p>
            {mazeNotice && (
              <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-400/40 text-xs text-rose-100">
                {mazeNotice}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {st.doors.map((door) => (
              <button
                key={door.id}
                type="button"
                onClick={() => {
                  if (door.outcome === 'advance' || door.outcome === 'secret-path') {
                    const hitSecret = secretPathHit || door.outcome === 'secret-path';
                    if (door.outcome === 'secret-path') setSecretPathHit(true);
                    setNotes((prev) => [...prev, `Chặng ${stage + 1}: Chọn ${door.label} (${door.clueText})`]);
                    setMazeNotice(`✓ ${door.clueText}`);
                    bakeryAudio.playChime(door.outcome === 'secret-path' ? 987.77 : 740);
                    if (stage + 1 < m.stages.length) {
                      setStage((s) => s + 1);
                    } else {
                      const ending: ScarletEndingKind =
                        hitSecret && sanity >= 70 ? 'true' : hitSecret ? 'secret' : 'normal';
                      triggerEnding(ending);
                    }
                  } else if (door.outcome === 'loop') {
                    penalizeSanity(12);
                    setMazeNotice(`🌀 Vòng lặp không gian! ${door.clueText} (Bị kéo về đầu hành lang)`);
                    setStage(0);
                    bakeryAudio.playChime(280);
                  } else {
                    penalizeSanity(16);
                    setMazeNotice(`⚠️ Bẫy hành lang! ${door.clueText}`);
                    bakeryAudio.playChime(220);
                  }
                }}
                className="p-4 rounded-xl bg-[#221019] border border-rose-500/35 hover:border-rose-300 hover:bg-rose-950/60 text-left transition cursor-pointer space-y-1.5"
              >
                <div className="text-2xl">{door.symbol}</div>
                <div className="font-bold text-sm text-white">{door.label}</div>
                <div className="text-xs text-rose-200/80">{door.clueText}</div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (md.kind === 'survival-turn') {
      const s: SurvivalTurnScenario = md;
      const ev = s.events[stage] || s.events[0];

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#180c12] border border-amber-500/35 p-2.5">
              <div className="text-[11px] text-amber-200">🔋 Pin Đèn</div>
              <div className="font-mono-num tabular-nums font-bold text-white text-base">{battery}%</div>
            </div>
            <div className="rounded-xl bg-[#180c12] border border-sky-500/35 p-2.5">
              <div className="text-[11px] text-sky-200">🛡️ Lá Chắn</div>
              <div className="font-mono-num tabular-nums font-bold text-white text-base">{ward}%</div>
            </div>
            <div className="rounded-xl bg-[#180c12] border border-rose-500/35 p-2.5">
              <div className="text-[11px] text-rose-200">⏳ Thời Khắc</div>
              <div className="font-mono-num tabular-nums font-bold text-white text-base">{ev.hourLabel}</div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#160a10] border border-rose-500/35 p-4 space-y-2">
            <p className="text-sm text-white leading-relaxed">{ev.description}</p>
            {turnSummary && (
              <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-400/35 text-xs text-rose-100">
                {turnSummary}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {ev.actions.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  const nextBat = Math.max(0, Math.min(100, battery + act.batteryDelta));
                  const nextSan = Math.max(10, Math.min(100, sanity + act.sanityDelta));
                  const nextWard = Math.max(0, Math.min(100, ward + act.wardDelta));
                  const nextSecret = secretSurvivorFlag || Boolean(act.isSecretAction);
                  setBattery(nextBat);
                  setSanity(nextSan);
                  setWard(nextWard);
                  if (act.isSecretAction) setSecretSurvivorFlag(true);
                  setTurnSummary(`${ev.hourLabel}: ${act.outcomeText}`);
                  setNotes((prev) => [...prev, `${ev.hourLabel} · ${act.label}`]);
                  bakeryAudio.playChime(act.isSecretAction ? 987.77 : 620);

                  if (stage + 1 < s.events.length) {
                    setStage((st) => st + 1);
                  } else {
                    const ending: ScarletEndingKind =
                      nextSecret && nextBat >= 20 && nextWard >= 30
                        ? 'true'
                        : nextSecret || nextWard >= 50
                          ? 'secret'
                          : 'normal';
                    triggerEnding(ending);
                  }
                }}
                className="w-full text-left p-3.5 rounded-xl bg-[#221019] border border-rose-500/35 hover:border-rose-300 hover:bg-rose-950/60 transition cursor-pointer"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-white">{act.label}</span>
                  <span className="text-[11px] font-mono-num text-rose-200/80">
                    Pin {act.batteryDelta >= 0 ? `+${act.batteryDelta}` : act.batteryDelta} · Lá chắn{' '}
                    {act.wardDelta >= 0 ? `+${act.wardDelta}` : act.wardDelta}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (md.kind === 'testimony-lie') {
      const t: TestimonyLieScenario = md;
      return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#160a10] border border-amber-400/35 p-4 space-y-2">
            <h4 className="font-bold text-xs uppercase text-amber-300">📌 Bảng Bằng Chứng Vật Lý</h4>
            <ul className="space-y-1 text-xs sm:text-sm text-rose-100">
              {t.evidenceBoard.map((ev, i) => (
                <li key={i}>• {ev}</li>
              ))}
            </ul>
          </div>

          <p className="text-xs sm:text-sm font-bold text-white">{t.question}</p>

          <div className="grid grid-cols-1 gap-2.5">
            {t.witnesses.map((w) => {
              const expanded = expandedWitnessId === w.id;
              return (
                <div
                  key={w.id}
                  className="rounded-2xl bg-[#1e0e16] border border-rose-500/30 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-white">
                        {w.emoji} {w.name}
                      </div>
                      <div className="text-[11px] text-rose-200/80">{w.role}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedWitnessId(expanded ? null : w.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#2a131f] text-rose-100 text-xs font-semibold cursor-pointer"
                      >
                        {expanded ? 'Ẩn đối chiếu' : 'Đối chiếu'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (w.isLiar) {
                            const ending: ScarletEndingKind =
                              sanity >= 80 && hintsLeft === diffMeta.maxHints
                                ? 'true'
                                : sanity >= 65
                                  ? 'secret'
                                  : 'normal';
                            triggerEnding(ending);
                          } else {
                            penalizeSanity(18);
                            setHintBanner(`${w.name} nói đúng sự thật (${w.detailNote}). Hãy vạch trần kẻ nói dối thực sự!`);
                            bakeryAudio.playChime(240);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Buộc Tội
                      </button>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-rose-100 italic">“{w.statement}”</p>
                  {expanded && (
                    <div className="p-2.5 rounded-xl bg-[#12080d] border border-rose-500/25 text-xs text-amber-200">
                      Hồ sơ thẩm định: {w.detailNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (md.kind === 'memory-sequence') {
      const m: MemorySequenceScenario = md;
      const targetSeq = seqBonusActive ? m.secretBonusRound : m.rounds[stage] || m.rounds[0];

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-200">
            <span>
              {seqBonusActive ? '🌟 Vòng Nghi Thức Bí Ẩn (True Ending)' : `Vòng nghi thức ${stage + 1}/${m.rounds.length}`}
            </span>
            <button
              type="button"
              onClick={() => playMemorySequence(m, targetSeq)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#29131e] border border-rose-400/40 text-white font-bold cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" /> Nghe & Xem Lại Chuỗi ({targetSeq.length} bước)
            </button>
          </div>

          <div className="text-xs text-rose-100/90">
            Đã bấm:{' '}
            <strong className="font-mono-num text-white">
              {seqUserInput.map((i) => m.tokens[i]?.emoji).join(' ') || 'Chưa bấm'} ({seqUserInput.length}/{targetSeq.length})
            </strong>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {m.tokens.map((tok, idx) => {
              const lit = seqPlayingIdx === idx;
              return (
                <button
                  key={tok.id}
                  type="button"
                  disabled={seqPlayingIdx !== null}
                  onClick={() => {
                    bakeryAudio.playChime(tok.toneHz);
                    const nextPos = seqUserInput.length;
                    if (targetSeq[nextPos] !== idx) {
                      penalizeSanity(12);
                      setSeqUserInput([]);
                      setHintBanner('Sai nhịp nghi thức! Hãy bấm Nghe & Xem Lại Chuỗi để ghi nhớ.');
                      return;
                    }
                    const nextArr = [...seqUserInput, idx];
                    setSeqUserInput(nextArr);
                    if (nextArr.length >= targetSeq.length) {
                      setSeqUserInput([]);
                      if (seqBonusActive) {
                        triggerEnding('true');
                      } else if (stage + 1 < m.rounds.length) {
                        setStage((s) => s + 1);
                      } else {
                        // Offer bonus round or complete secret/normal
                        setSeqBonusActive(true);
                      }
                    }
                  }}
                  className={`p-4 rounded-2xl border text-center transition cursor-pointer ${
                    lit
                      ? 'bg-rose-600 border-amber-300 text-white scale-[1.03] shadow-lg shadow-rose-500/30'
                      : 'bg-[#211018] border-rose-500/35 text-rose-100 hover:border-rose-300'
                  }`}
                >
                  <div className="text-3xl mb-1">{tok.emoji}</div>
                  <div className="font-bold text-xs sm:text-sm">{tok.label}</div>
                </button>
              );
            })}
          </div>

          {seqBonusActive && (
            <button
              type="button"
              onClick={() => triggerEnding('secret')}
              className="w-full py-2.5 rounded-xl bg-[#27121c] border border-rose-400/40 text-rose-200 text-xs font-bold cursor-pointer hover:text-white"
            >
              Hoàn tất sớm với Secret Ending (bỏ qua nghi thức True Ending)
            </button>
          )}
        </div>
      );
    }

    if (md.kind === 'word-search') {
      const ws: WordSearchScenario = md;
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-200">
            <span>
              Từ khóa đã giải mã:{' '}
              <strong className="font-mono-num text-white">
                {wsFoundWords.length}/{ws.targetWords.length}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => setWsSelectedCells([])}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#27121c] border border-rose-500/30 text-rose-100 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Bỏ chọn ô
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {ws.targetWords.map((tw) => {
              const ok = wsFoundWords.includes(tw.word);
              return (
                <div
                  key={tw.word}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${
                    ok
                      ? 'bg-emerald-950/50 border-emerald-400/50 text-emerald-200 line-through'
                      : 'bg-[#1c0c14] border-rose-500/30 text-rose-100'
                  }`}
                >
                  {tw.word} <span className="font-normal text-rose-200/75">({tw.clue})</span>
                </div>
              );
            })}
          </div>

          <div
            className="grid gap-1.5 max-w-md mx-auto"
            style={{ gridTemplateColumns: `repeat(${ws.gridSize}, minmax(0, 1fr))` }}
          >
            {ws.grid.map((row, r) =>
              row.map((letter, c) => {
                const key = `${r}-${c}`;
                const isSel = wsSelectedCells.some(([sr, sc]) => sr === r && sc === c);
                const isFoundCell = ws.targetWords.some(
                  (tw) =>
                    wsFoundWords.includes(tw.word) &&
                    tw.coords.some(([tr, tc]) => tr === r && tc === c)
                );
                const isHint = wsHintCell === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleWsCellTap(ws, r, c)}
                    className={`min-h-[40px] sm:min-h-[44px] rounded-lg border font-mono-num font-extrabold text-sm transition cursor-pointer ${
                      isSel
                        ? 'bg-rose-600 border-amber-300 text-white'
                        : isFoundCell
                          ? 'bg-emerald-900/60 border-emerald-400/60 text-emerald-100'
                          : isHint
                            ? 'bg-amber-900/60 border-amber-400 text-amber-100'
                            : 'bg-[#1a0b12] border-rose-500/25 text-rose-100 hover:border-rose-400'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })
            )}
          </div>
          <p className="text-[11px] text-center text-rose-200/80">
            Mẹo: Chạm lần lượt các chữ cái tạo thành từ khóa mục tiêu (hàng ngang hoặc hàng dọc) để tự động khóa đáp án!
          </p>
        </div>
      );
    }

    if (md.kind === 'quiz-challenge') {
      const qz: QuizChallengeScenario = md;
      const curQ = qz.questions[stage] || qz.questions[0];

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-rose-200">
            <span>
              Câu hỏi <strong className="text-white">{stage + 1}/{qz.questions.length}</strong>
            </span>
            <span className="font-mono-num text-amber-300">
              Trả lời đúng: {quizCorrectCount}/{qz.questions.length}
            </span>
          </div>

          <div className="rounded-2xl bg-[#160a10] border border-rose-500/35 p-4 space-y-2">
            <h4 className="font-bold text-sm sm:text-base text-white leading-snug">{curQ.question}</h4>
            {curQ.clue && <p className="text-xs text-rose-200/80">{curQ.clue}</p>}
          </div>

          {quizFeedback && (
            <div
              className={`p-3 rounded-xl border text-xs sm:text-sm ${
                quizFeedback.ok
                  ? 'bg-emerald-950/50 border-emerald-400/50 text-emerald-100'
                  : 'bg-rose-950/60 border-rose-400/50 text-rose-100'
              }`}
            >
              {quizFeedback.text}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2">
            {curQ.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={Boolean(quizFeedback)}
                onClick={() => {
                  const ok = idx === curQ.correctIndex;
                  const nextCorrect = ok ? quizCorrectCount + 1 : quizCorrectCount;
                  if (ok) {
                    setQuizCorrectCount(nextCorrect);
                    bakeryAudio.playChime(880);
                  } else {
                    penalizeSanity(12);
                    bakeryAudio.playChime(250);
                  }
                  setQuizFeedback({
                    ok,
                    text: `${ok ? '✓ Chính xác! ' : '✗ Chưa đúng! '}${curQ.explanation}`,
                  });

                  const t = window.setTimeout(() => {
                    setQuizFeedback(null);
                    if (stage + 1 < qz.questions.length) {
                      setStage((s) => s + 1);
                    } else {
                      const ending: ScarletEndingKind =
                        nextCorrect >= qz.questions.length
                          ? 'true'
                          : nextCorrect >= qz.questions.length - 1
                            ? 'secret'
                            : 'normal';
                      triggerEnding(ending);
                    }
                  }, 1100);
                  timersRef.current.push(t);
                }}
                className="w-full text-left p-3.5 rounded-xl bg-[#221019] border border-rose-500/35 hover:border-rose-300 text-xs sm:text-sm font-semibold text-white cursor-pointer transition"
              >
                {String.fromCharCode(65 + idx)}. {opt}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // chatbot-mystery
    const cb = md as ChatbotMysteryScenario;
    const readyForDecision = usedTopicIds.length >= 2 || truthUnlocked || chatTrust >= 65;

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#160a10] border border-rose-500/35 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-rose-300">Mức độ Tin Cậy / Cộng Hưởng:</span>
            <span className="font-mono-num tabular-nums font-bold text-amber-300">{chatTrust}/100</span>
          </div>
          <div className="h-2 rounded-full bg-[#29131e] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all"
              style={{ width: `${Math.min(100, chatTrust)}%` }}
            />
          </div>
          <p className="text-xs text-rose-100/90 pt-1">{cb.systemLore}</p>
          <p className="text-[11px] text-amber-200/90">🔑 {cb.truthKeywordHint}</p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-rose-200">Chọn hướng khai thác thực thể AI:</div>
          {cb.topics.map((tp) => {
            const done = usedTopicIds.includes(tp.id);
            return (
              <button
                key={tp.id}
                type="button"
                disabled={done}
                onClick={() => {
                  setUsedTopicIds((prev) => [...prev, tp.id]);
                  setChatTrust((t) => Math.min(100, t + tp.trustGain));
                  if (tp.isSecretTrigger) setTruthUnlocked(true);
                  setNotes((prev) => [...prev, tp.clueUnlocked]);
                  setChatLog((prev) => [
                    ...prev,
                    { sender: 'player', text: tp.promptLabel },
                    { sender: 'entity', text: tp.entityReply },
                  ]);
                  onStateUpdated(recordScarletChatTurn());
                  bakeryAudio.playChime(tp.isSecretTrigger ? 987.77 : 740);
                }}
                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition ${
                  done
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                    : 'bg-[#221019] border-rose-500/35 text-white hover:border-rose-300 cursor-pointer'
                }`}
              >
                {done ? '✓ ' : '💬 '}
                {tp.promptLabel}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#1b0c13] border border-rose-400/40 p-4 space-y-2.5">
          <h4 className="font-bold text-sm text-white">{cb.finalDecisionPrompt}</h4>
          <div className="grid grid-cols-1 gap-2">
            {cb.decisionOptions.map((opt, idx) => {
              const locked =
                opt.ending !== 'normal' && !truthUnlocked && opt.ending === 'true' && chatTrust < 80;
              const disabled = !readyForDecision || locked;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled}
                  onClick={() => triggerEnding(opt.ending)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl border text-xs sm:text-sm font-bold transition ${
                    disabled
                      ? 'bg-[#140a0f] border-rose-500/15 text-rose-200/40 cursor-not-allowed'
                      : 'bg-rose-700/80 hover:bg-rose-600 border-rose-300/60 text-white cursor-pointer'
                  }`}
                >
                  {opt.label}
                  {locked ? ' (Cần tìm từ khóa bí mật hoặc đạt 80 Tin Cậy)' : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const endingStory = scenario.endings[achievedEnding];
  const prevUnlockedEndings = kingdomState.endingsByGameId[game.id] || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="tbgm-scarlet-inner-scope tbgm-scarlet-modal-card w-full max-w-4xl max-h-[94vh] flex flex-col rounded-3xl border border-rose-400/50 shadow-2xl overflow-hidden text-white tbgm-permanent-white">
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#170b12] border-b border-rose-500/30">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl sm:text-3xl shrink-0">{game.emoji}</span>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300 truncate">
                #{game.code} · {zone?.roman}. {zone?.titleVi} · {game.mechanicLabel}
              </div>
              <h3 className="font-extrabold text-sm sm:text-lg text-white truncate">
                {game.titleVi} <span className="text-rose-200/70 font-normal">({game.titleEn})</span>
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {phase === 'playing' && (
              <button
                type="button"
                onClick={handleSaveAndExit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#27131e] border border-rose-400/40 text-xs font-bold text-rose-100 hover:bg-rose-900/50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Lưu & Thoát
              </button>
            )}
            <button
              type="button"
              onClick={phase === 'playing' ? handleSaveAndExit : onClose}
              className="p-2 rounded-xl bg-[#24111b] border border-rose-500/30 text-rose-200 hover:text-white cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {phase === 'setup' && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-[#160b11] border border-rose-500/30 p-4 space-y-2">
                <p className="text-sm text-rose-100 leading-relaxed">{game.synopsis}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-rose-200 pt-1">
                  <span>🎭 Thực thể đồng hành: <strong className="text-white">{game.aiPersonaName}</strong> ({game.aiRoleTitle})</span>
                  <span>🏅 Huy hiệu: <strong className="text-amber-300">{game.badgeEmoji} {game.badgeName}</strong></span>
                </div>
                {prevUnlockedEndings.length > 0 && (
                  <div className="text-xs text-emerald-300 pt-1">
                    Đã mở kết cục: {prevUnlockedEndings.map((e) => e.toUpperCase()).join(' · ')} ({prevUnlockedEndings.length}/3)
                  </div>
                )}
              </div>

              {savedRun && (
                <div className="rounded-2xl bg-amber-950/40 border border-amber-400/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-amber-200 flex items-center gap-1.5">
                      <BookmarkCheck className="w-4 h-4" /> Phát hiện ván đang lưu dở!
                    </div>
                    <p className="text-xs text-amber-100/80 mt-0.5">
                      Độ khó {SCARLET_DIFFICULTIES[savedRun.difficulty].labelVi} · Độ tỉnh táo {savedRun.sanity}% · Tiếp tục không mất thêm Năng lượng.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resumeSavedRun}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                  >
                    Tiếp Tục Ván Đang Lưu
                  </button>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                  Chọn Mức Độ Thử Thách
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {(['easy', 'normal', 'hard', 'nightmare'] as ScarletDifficulty[]).map((d) => {
                    const meta = SCARLET_DIFFICULTIES[d];
                    const active = difficulty === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-rose-700/50 border-rose-300 text-white shadow-md'
                            : 'bg-[#170b12] border-rose-500/25 text-rose-100 hover:border-rose-400/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 font-extrabold text-sm">
                          <span>{meta.label}</span>
                          <span className="text-xs text-amber-300 font-mono-num">x{meta.multiplier}</span>
                        </div>
                        <div className="text-[11px] font-bold text-rose-200">{meta.labelVi}</div>
                        <p className="text-[11px] text-rose-100/75 mt-1">{meta.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {energyNotice && (
                <div className="rounded-2xl bg-rose-950/60 border border-rose-400/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-rose-100">
                  <span>{energyNotice}</span>
                  {onOpenShopTonic && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenShopTonic();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold whitespace-nowrap cursor-pointer"
                    >
                      Tới Cửa Hàng Kinh Dị
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="text-xs text-rose-200 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-300" />
                  {zone && zone.energyCost === 0 ? (
                    <span className="text-emerald-300 font-bold">Chơi Miễn Phí Vô Hạn (0 Năng Lượng)</span>
                  ) : (
                    <span>
                      Tiêu hao <strong className="text-white">{zone?.energyCost ?? 2} ⚡</strong> (Hiện có{' '}
                      <strong className="font-mono-num text-amber-300">{kingdomState.energy}/30 ⚡</strong>)
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={startFreshRun}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-extrabold text-sm shadow-lg shadow-rose-900/40 cursor-pointer"
                >
                  Bắt Đầu Khám Phá <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="space-y-4">
              {/* HUD */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-[#170b12] border border-rose-500/30">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-rose-100">
                    <Shield className="w-3.5 h-3.5 text-rose-400" />
                    Tỉnh táo: <strong className="font-mono-num tabular-nums text-white">{sanity}%</strong>
                  </span>
                  <span className="text-rose-200/80">
                    Độ khó: <strong className="text-amber-300">{diffMeta.label}</strong>
                  </span>
                  <span className="text-rose-200/80">
                    Ghi chú: <strong className="font-mono-num text-white">{notes.length}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(() => {
                    const ecoSnap = readScarletEconomyState();
                    const hintTickets = ecoSnap.inventory['item-hint-ticket']?.quantity || 0;
                    const extraAttempts = ecoSnap.inventory['item-extra-attempt']?.quantity || 0;
                    return (
                      <>
                        {hintTickets > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const r = useScarletInventoryItem('item-hint-ticket');
                              if (r.ok) {
                                consumeInGameBoosterCharge('hint');
                                setHintsLeft((h) => h + 1);
                                setHintBanner('Đã dùng Hint Ticket từ Kho Vô Hạn (+1 lượt gợi ý)!')
                                bakeryAudio.playChime(880);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-950/70 border border-sky-400/40 text-sky-200 text-xs font-bold cursor-pointer hover:bg-sky-900/70"
                            title="Dùng Hint Ticket trong Kho Vô Hạn"
                          >
                            💡 +1 Gợi ý (Kho: {hintTickets})
                          </button>
                        )}
                        {extraAttempts > 0 && sanity < 95 && (
                          <button
                            type="button"
                            onClick={() => {
                              const r = useScarletInventoryItem('item-extra-attempt');
                              if (r.ok) {
                                consumeInGameBoosterCharge('sanity');
                                setSanity((s) => Math.min(100, s + 25));
                                setHintBanner('Đã dùng Extra Attempt Ticket (+25% Độ Tỉnh Táo)!')
                                bakeryAudio.playChime(987);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-950/70 border border-emerald-400/40 text-emerald-200 text-xs font-bold cursor-pointer hover:bg-emerald-900/70"
                            title="Dùng Extra Attempt Ticket hồi +25% Tỉnh táo"
                          >
                            🎟️ +25% Tỉnh táo (Kho: {extraAttempts})
                          </button>
                        )}
                      </>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={handleUseHint}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer hover:bg-amber-900/60"
                  >
                    <HelpCircle className="w-3.5 h-3.5" /> Gợi ý ({hintsLeft})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiOpen((o) => !o)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      aiOpen
                        ? 'bg-rose-600 border-rose-300 text-white'
                        : 'bg-[#26121c] border-rose-500/35 text-rose-100'
                    }`}
                  >
                    <Bot className="w-3.5 h-3.5" /> Thực Thể AI
                  </button>
                </div>
              </div>

              {hintBanner && (
                <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-400/40 text-xs sm:text-sm text-amber-100 flex items-start justify-between gap-2">
                  <span>💡 {hintBanner}</span>
                  <button
                    type="button"
                    onClick={() => setHintBanner('')}
                    className="text-amber-300 hover:text-white text-xs font-bold cursor-pointer"
                  >
                    Ẩn
                  </button>
                </div>
              )}

              {/* Mechanic Viewport */}
              {renderPlayableMechanic()}

              {/* AI Companion / Entity Dialogue Panel */}
              {aiOpen && (
                <div className="rounded-2xl bg-[#14090f] border border-rose-500/35 p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-rose-200">
                      <MessageCircle className="w-4 h-4 text-rose-400" />
                      <span>
                        Đối thoại cùng <strong className="text-white">{game.aiPersonaName}</strong> ({game.aiRoleTitle})
                      </span>
                    </div>
                    <span className="text-[11px] text-rose-300/80">Ghi nhận nhiệm vụ trò chuyện AI</span>
                  </div>

                  <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                    {chatLog.map((m, idx) => (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl text-xs leading-relaxed ${
                          m.sender === 'player'
                            ? 'bg-rose-900/45 border border-rose-400/35 text-white ml-6'
                            : 'bg-[#211018] border border-rose-500/25 text-rose-100 mr-6'
                        }`}
                      >
                        <strong className="text-[10px] uppercase tracking-wider text-rose-300 block mb-0.5">
                          {m.sender === 'player' ? 'Bạn' : game.aiPersonaName}
                        </strong>
                        {m.text}
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSendAiMessage();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder={`Nhắn hỏi ${game.aiPersonaName} hoặc nhập từ khóa...`}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0b0508] border border-rose-500/35 text-xs sm:text-sm text-white focus:outline-none focus:border-rose-400"
                    />
                    <button
                      type="submit"
                      disabled={chatSending || !chatInput.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> {chatSending ? 'Đang kết nối...' : 'Gửi'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {phase === 'ending' && completionResult && (
            <div className="space-y-5">
              <div className="rounded-3xl bg-gradient-to-br from-[#230c17] to-[#12070d] border border-rose-400/50 p-5 sm:p-6 space-y-3 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-300/40 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" /> {endingStory.subtitle}
                </div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-white">{endingStory.title}</h4>
                <p className="text-sm text-rose-100/90 leading-relaxed max-w-2xl mx-auto">
                  {endingStory.text}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-2xl bg-[#180c12] border border-amber-400/40 p-3 text-center">
                  <div className="text-[11px] text-amber-200">Horror Coins</div>
                  <div className="font-mono-num font-extrabold text-lg text-amber-300">
                    +{completionResult.coinsEarned}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#180c12] border border-rose-400/40 p-3 text-center">
                  <div className="text-[11px] text-rose-200">Kinh Nghiệm (EXP)</div>
                  <div className="font-mono-num font-extrabold text-lg text-white">
                    +{completionResult.expEarned}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#180c12] border border-purple-400/40 p-3 text-center">
                  <div className="text-[11px] text-purple-200">Mảnh Linh Hồn</div>
                  <div className="font-mono-num font-extrabold text-lg text-purple-300">
                    +{completionResult.shardsEarned}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#180c12] border border-emerald-400/40 p-3 text-center">
                  <div className="text-[11px] text-emerald-200">Điểm Hạng</div>
                  <div className="font-mono-num font-extrabold text-lg text-emerald-300">
                    +{completionResult.rankScoreEarned}
                  </div>
                </div>
              </div>

              {completionResult.newlyUnlockedBadges.length > 0 && (
                <div className="rounded-2xl bg-amber-950/40 border border-amber-400/50 p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-amber-300 shrink-0" />
                  <div className="text-xs sm:text-sm text-amber-100">
                    Mở khóa thành công <strong className="text-white">{completionResult.newlyUnlockedBadges.length} Huy Hiệu mới</strong> ({game.badgeEmoji} {game.badgeName})! Xem & ghim vào hồ sơ tại tab Huy Hiệu.
                  </div>
                </div>
              )}

              {completionResult.economyRewards && (
                <div className="rounded-2xl bg-[#160a10] border border-rose-400/40 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-amber-200">
                      Hệ Thống Phần Thưởng & Kho Lưu Trữ Vô Hạn
                    </span>
                    <span className="text-emerald-300 font-semibold">
                      Đã tự động chuyển vào Infinite Inventory
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    {completionResult.economyRewards.isFirstClear && (
                      <span className="text-amber-300">★ FIRST CLEAR BONUS</span>
                    )}
                    {completionResult.economyRewards.isPerfectClear && (
                      <span className="text-purple-300">· 💎 PERFECT CLEAR</span>
                    )}
                    {completionResult.economyRewards.isSecretReward && (
                      <span className="text-rose-300">· 🗝️ SECRET REWARD</span>
                    )}
                    {completionResult.economyRewards.leveledUpTo && (
                      <span className="text-emerald-300">
                        · ⬆️ LÊN CẤP Lv.{completionResult.economyRewards.leveledUpTo}
                      </span>
                    )}
                    {completionResult.economyRewards.bonusEventTokens > 0 && (
                      <span className="text-sky-300">
                        · 🎫 +{completionResult.economyRewards.bonusEventTokens} Vé Sự Kiện
                      </span>
                    )}
                  </div>
                  {completionResult.economyRewards.droppedItems.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {completionResult.economyRewards.droppedItems.map((drop, idx) => {
                        const def = SCARLET_ITEMS_BY_ID.get(drop.itemId);
                        const rm = def ? SCARLET_RARITY_META[def.rarity] : SCARLET_RARITY_META.COMMON;
                        return (
                          <div
                            key={`${drop.itemId}-${idx}`}
                            className={`rounded-xl border bg-zinc-950/90 px-3 py-2 flex items-center justify-between gap-2 text-xs ${rm.borderClass}`}
                          >
                            <span className="text-white font-semibold truncate">
                              {def?.emoji} {def?.name || drop.itemId} x{drop.qty}
                            </span>
                            <span className={`text-[11px] font-bold shrink-0 ${rm.textClass}`}>
                              {drop.tag} · {rm.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPhase('setup');
                    setCompletionResult(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#27121c] border border-rose-400/40 text-xs sm:text-sm font-bold text-rose-100 hover:bg-rose-900/50 cursor-pointer"
                >
                  <Compass className="w-4 h-4" /> Chơi Lại Để Mở Kết Cục Khác
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  <Flame className="w-4 h-4" /> Quay Về Scarlet Kingdom
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScarletKingdomGameModal;
