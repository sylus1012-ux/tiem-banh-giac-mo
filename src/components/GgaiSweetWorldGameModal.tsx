import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import type { Character } from '../types';
import {
  BUNNY_POOL,
  CANDY_MACHINES,
  DAILY_GIFT_7_DAYS,
  DAILY_QUIZ_QUESTIONS,
  GARDEN_FLOWERS_POOL,
  GGAI_ACHIEVEMENTS,
  GGAI_CURRENCIES,
  GGAI_SWEET_SHOP_ITEMS,
  LOVE_LETTERS_LIBRARY,
  LUCKY_BEARS_POOL,
  SWEET_FORTUNE_MESSAGES,
  TAROT_DREAM_CARDS,
  type GgaiCurrencyKind,
  type GgaiMinigameDef,
} from '../data/ggaiSweetWorldData';
import { getLocalDateKey } from '../data/entertainmentData';
import {
  getAchievementProgress,
  writeGgaiSweetWorldState,
  type GgaiSweetWorldState,
} from '../utils/ggaiSweetWorldStore';
import { bakeryAudio } from '../utils/helpers';

export interface GgaiRewardBurstOpts {
  currencies: Partial<Record<GgaiCurrencyKind, number>>;
  toast: string;
  statDelta?: Partial<GgaiSweetWorldState['stats']>;
}

interface GgaiSweetWorldGameModalProps {
  game: GgaiMinigameDef;
  state: GgaiSweetWorldState;
  characters: Character[];
  onReward: (opts: GgaiRewardBurstOpts) => void;
  onClose: () => void;
}

const WHEEL_SEGMENTS = [
  { label: '+120 Coins', emoji: '🪙', color: '#fef3c7', reward: { sweetCoins: 120 } },
  { label: '+60 Hearts', emoji: '💖', color: '#fce7f3', reward: { loveHearts: 60 } },
  { label: '+2 Tickets', emoji: '🎟️', color: '#ede9fe', reward: { luckyTickets: 2 } },
  { label: '+85 Stars', emoji: '⭐', color: '#e0f2fe', reward: { starPoints: 85 } },
  { label: '+50 Events', emoji: '🌸', color: '#dcfce7', reward: { eventPoints: 50 } },
  { label: 'Đại Lộc +280 Coins', emoji: '👑', color: '#ffedd5', reward: { sweetCoins: 280, starPoints: 50 } },
];

const MEMORY_BASE_EMOJIS = ['🐱', '🐇', '🧸', '🍓', '🧁', '🌸'];
const CANDY_TILE_EMOJIS = ['🍓', '💖', '⭐', '🧸', '🍬'];
const BINGO_TASKS = [
  { id: 'bingo-1', label: 'Mở Daily Gift 🎁' },
  { id: 'bingo-2', label: 'Bẻ Bánh Quy 🥠' },
  { id: 'bingo-3', label: 'Thăm Thú Cưng 🐾' },
  { id: 'bingo-4', label: 'Quay Vòng Quay 🎡' },
  { id: 'bingo-5', label: 'Ghép Kẹo Ngọt 🍭' },
  { id: 'bingo-6', label: 'Gửi Thiệp Bạn 🎀' },
  { id: 'bingo-7', label: 'Hẹn Hò Chatbot 🤖' },
  { id: 'bingo-8', label: 'Trang Trí Phòng 🛋️' },
  { id: 'bingo-9', label: 'Săn Kho Báu 🗺️' },
];

function createShuffledMemoryDeck() {
  const arr = [...MEMORY_BASE_EMOJIS, ...MEMORY_BASE_EMOJIS];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createPuzzleGrid() {
  const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === idx + 1)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function createCandyBoard() {
  return Array.from({ length: 25 }, () =>
    CANDY_TILE_EMOJIS[Math.floor(Math.random() * CANDY_TILE_EMOJIS.length)]
  );
}

export const GgaiSweetWorldGameModal: React.FC<GgaiSweetWorldGameModalProps> = React.memo(
  ({ game, state, characters, onReward, onClose }) => {
    const todayKey = useMemo(() => getLocalDateKey(new Date()), []);

    // Shared quick feedback banner
    const [resultBanner, setResultBanner] = useState<string>('');

    // 02 Sweet Fortune
    const [pickedFortuneIdx, setPickedFortuneIdx] = useState<number | null>(null);
    // 03 Lucky Bear
    const [pickedBear, setPickedBear] = useState<(typeof LUCKY_BEARS_POOL)[number] | null>(null);
    // 04 Love Letter
    const [openedLetter, setOpenedLetter] = useState<(typeof LOVE_LETTERS_LIBRARY)[number] | null>(null);
    // 05 Dream Tarot
    const [flippedTarot, setFlippedTarot] = useState<(typeof TAROT_DREAM_CARDS)[number] | null>(null);
    // 06 Sweet Wheel
    const [wheelDeg, setWheelDeg] = useState<number>(0);
    const [isSpinning, setIsSpinning] = useState<boolean>(false);
    // 07 Mystery Box
    const [openedBoxMsg, setOpenedBoxMsg] = useState<string>('');
    // 08 Candy Machine
    const [selectedMachineIdx, setSelectedMachineIdx] = useState<number>(0);
    // 09 Bunny Lottery
    const [foundBunny, setFoundBunny] = useState<(typeof BUNNY_POOL)[number] | null>(null);
    // 10 Flower Garden
    const [bloomedFlower, setBloomedFlower] = useState<(typeof GARDEN_FLOWERS_POOL)[number] | null>(null);
    // 11 Profile Studio
    const [studioTheme, setStudioTheme] = useState(state.profileStudio.themeId);
    const [studioBio, setStudioBio] = useState(state.profileStudio.bio);
    // 12 Teddy Dress Up
    const [teddyName, setTeddyName] = useState('Gấu Dâu Kem');
    const [teddyOutfit, setTeddyOutfit] = useState('👗');
    const [teddyHat, setTeddyHat] = useState('🎀');
    const [teddyAcc, setTeddyAcc] = useState('🍓');
    const [teddyBg, setTeddyBg] = useState('#fce7f3');
    // 13 Cake Designer
    const [cakeName, setCakeName] = useState('Bánh Dâu Kem Mây');
    const [cakeTheme, setCakeTheme] = useState('Strawberry Cake');
    const [cakeTiers, setCakeTiers] = useState(2);
    const [cakeCream, setCakeCream] = useState('#fbcfe8');
    const [cakeToppings, setCakeToppings] = useState<string[]>(['🍓', '✨']);
    // 14 Dream Room
    const [roomStyle, setRoomStyle] = useState(state.dreamRoom.style);
    const [roomWall, setRoomWall] = useState(state.dreamRoom.wallHex);
    const [roomItems, setRoomItems] = useState<string[]>(state.dreamRoom.placedFurnitureIds);
    // 15 Moodboard
    const [mbTheme, setMbTheme] = useState('Coquette');
    const [mbCaption, setMbCaption] = useState('Ngày nắng dịu bên tiệm bánh pastel 🌸');
    const [mbStickers, setMbStickers] = useState<string[]>(['🎀', '🌸', '🧁']);
    // 17 Egg Surprise
    const [eggWarmClicks, setEggWarmClicks] = useState(0);
    // 21 Sweet Memory
    const [memDeck, setMemDeck] = useState<string[]>(() => createShuffledMemoryDeck());
    const [memFlipped, setMemFlipped] = useState<number[]>([]);
    const [memMatched, setMemMatched] = useState<number[]>([]);
    const [memMoves, setMemMoves] = useState(0);
    // 22 Puzzle Wonderland
    const [puzzleTiles, setPuzzleTiles] = useState<number[]>(() => createPuzzleGrid());
    const [puzzleSelectedIdx, setPuzzleSelectedIdx] = useState<number | null>(null);
    // 23 Candy Match
    const [candyGrid, setCandyGrid] = useState<string[]>(() => createCandyBoard());
    const [candyPickIdx, setCandyPickIdx] = useState<number | null>(null);
    const [candyScore, setCandyScore] = useState(0);
    const [candyMovesLeft, setCandyMovesLeft] = useState(10);
    // 24 Guess Character
    const [guessTargetIdx, setGuessTargetIdx] = useState(() =>
      characters.length > 0 ? Math.floor(Math.random() * characters.length) : 0
    );
    const [guessHintsOpen, setGuessHintsOpen] = useState(1);
    const [guessInput, setGuessInput] = useState('');
    // 25 Daily Quiz
    const [quizIdx, setQuizIdx] = useState(0);
    const [quizScore, setQuizScore] = useState(0);
    const [quizAnsweredIdx, setQuizAnsweredIdx] = useState<number | null>(null);
    // 26 Secret Admirer
    const [admirerTo, setAdmirerTo] = useState('Bạn thân GGAI');
    const [admirerText, setAdmirerText] = useState('');
    const [admirerCard, setAdmirerCard] = useState('💝');
    const [admirerAnon, setAdmirerAnon] = useState(true);
    // 28 Friendship Card
    const [fcOccasion, setFcOccasion] = useState('Tình Bạn');
    const [fcRecipient, setFcRecipient] = useState('Người Bạn Tuyệt Vời');
    const [fcMsg, setFcMsg] = useState('Cảm ơn cậu vì luôn mang lại niềm vui mỗi ngày nhé!');
    const [fcSticker, setFcSticker] = useState('🌸');
    // 30 Confession
    const [confessionDraft, setConfessionDraft] = useState('');
    const [confessionBg, setConfessionBg] = useState('#fce7f3');
    // 31 Blind Date
    const [blindDateEdition, setBlindDateEdition] = useState('Fantasy Edition');
    const [blindDateChar, setBlindDateChar] = useState<Character | null>(null);
    // 32 Soulmate Quiz
    const [soulmateAnswer, setSoulmateAnswer] = useState<string>('Ngọt ngào & Dịu dàng');
    const [soulmateMatch, setSoulmateMatch] = useState<Character | null>(null);
    // 33 Character Quiz
    const [charQuizChoice, setCharQuizChoice] = useState<number | null>(null);

    const safeCharacters = useMemo<Character[]>(() => {
      if (characters.length > 0) return characters;
      return [
        {
          id: 'ggai-mimi',
          name: 'Mimi Bông Kem',
          emoji: '🧁',
          genre: 'Sweet Romance',
          occupation: 'Thợ làm bánh Macaron',
          roleTitle: 'Chủ Tiệm Bánh Pastel',
          description: 'Cô nàng vui vẻ thích rắc kẹo ngôi sao lên mọi chiếc bánh kem.',
        } as Character,
      ];
    }, [characters]);

    const currentGuessChar = safeCharacters[guessTargetIdx % safeCharacters.length];

    // =========================================================================
    // RENDER BODY BY GAME NUMBER (01–45)
    // =========================================================================
    const renderGameContent = () => {
      switch (game.number) {
        // 01. DAILY GIFT
        case 1: {
          const alreadyToday = state.dailyGiftLastDate === todayKey;
          const nextDayNum = (state.dailyGiftStreak % 7) + 1;
          const todayGift = DAILY_GIFT_7_DAYS[nextDayNum - 1];
          return (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-100 via-rose-50 to-amber-50 border-2 border-pink-300 text-center space-y-2">
                <div className="text-5xl">{alreadyToday ? '✨🎀✨' : todayGift.emoji}</div>
                <h4 className="font-display font-bold text-lg text-slate-900">
                  {alreadyToday
                    ? `Đã mở quà Ngày ${state.dailyGiftStreak || 1} hôm nay!`
                    : `Ngày ${nextDayNum}/7: ${todayGift.title}`}
                </h4>
                <p className="text-xs font-semibold text-slate-700">
                  Chuỗi liên tiếp: <strong className="font-mono-num">{state.dailyGiftStreak} ngày</strong> · Phần thưởng: +{todayGift.coins} Coins, +{todayGift.hearts} Hearts, +{todayGift.tickets} Vé
                </p>
                <button
                  type="button"
                  disabled={alreadyToday}
                  onClick={() => {
                    writeGgaiSweetWorldState((prev) => ({
                      ...prev,
                      dailyGiftStreak: nextDayNum,
                      dailyGiftLastDate: todayKey,
                      dailyGiftHistory: [
                        { id: `dg-${Date.now()}`, day: nextDayNum, title: todayGift.title, dateKey: todayKey },
                        ...prev.dailyGiftHistory,
                      ].slice(0, 20),
                    }));
                    onReward({
                      currencies: {
                        sweetCoins: todayGift.coins,
                        loveHearts: todayGift.hearts,
                        luckyTickets: todayGift.tickets,
                        starPoints: todayGift.stars,
                      },
                      statDelta: { dailyActionsCount: 1 },
                      toast: `🎁 Mở ${todayGift.title} (+${todayGift.coins} Coins & ${todayGift.bonusLabel})!`,
                    });
                    setResultBanner(`🎁 Đã nhận ${todayGift.title}: ${todayGift.bonusLabel}!`);
                  }}
                  className="min-h-[44px] px-6 rounded-full bakery-btn-primary text-xs sm:text-sm font-extrabold disabled:opacity-50 cursor-pointer"
                >
                  {alreadyToday ? '✓ Đã Nhận Quà Hôm Nay' : '🎁 Nhấn Mở Hộp Quà Ngay'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DAILY_GIFT_7_DAYS.map((d) => {
                  const done = state.dailyGiftStreak >= d.day;
                  return (
                    <div
                      key={d.day}
                      className={`p-2.5 rounded-2xl border-2 text-center space-y-1 ${
                        done
                          ? 'bg-emerald-50 border-emerald-300'
                          : d.day === nextDayNum
                            ? 'bg-pink-50 border-pink-400'
                            : 'bg-white border-pink-200'
                      }`}
                    >
                      <div className="text-2xl">{d.emoji}</div>
                      <div className="text-[11px] font-extrabold text-slate-900">
                        Ngày {d.day} {done ? '✓' : ''}
                      </div>
                      <div className="text-[10px] font-bold text-slate-600">{d.bonusLabel}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        // 02. SWEET FORTUNE
        case 2: {
          const openedToday = state.fortuneLastDate === todayKey;
          return (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-center space-y-2">
                <div className="text-xs font-extrabold text-amber-800">
                  🥛 Bàn Gỗ Ngọt Ngào · Sữa Tươi &amp; Dâu Tây Tươi 🍓
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Chọn 1 chiếc bánh quy may mắn trên đĩa để bẻ vỡ và đọc thông điệp bí mật!
                </p>
                <div className="grid grid-cols-3 gap-3 pt-2">
                  {[0, 1, 2].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (openedToday && pickedFortuneIdx !== null) return;
                        const item = SWEET_FORTUNE_MESSAGES[Math.floor(Math.random() * SWEET_FORTUNE_MESSAGES.length)];
                        setPickedFortuneIdx(idx);
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          fortuneLastDate: todayKey,
                          savedFortunes: [item.msg, ...prev.savedFortunes].slice(0, 20),
                        }));
                        onReward({
                          currencies: {
                            sweetCoins: item.bonusCoins,
                            loveHearts: item.bonusHearts,
                          },
                          statDelta: { dailyActionsCount: 1 },
                          toast: `🥠 Bẻ bánh quy: +${item.bonusCoins} Coins & +${item.bonusHearts} Hearts!`,
                        });
                        setResultBanner(`🥠 ${item.msg} (${item.lucky})`);
                      }}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-transform hover:-translate-y-0.5 ${
                        pickedFortuneIdx === idx
                          ? 'bg-pink-100 border-pink-400'
                          : 'bg-white border-amber-300'
                      }`}
                    >
                      <div className="text-3xl">{pickedFortuneIdx === idx ? '✨📄✨' : '🥠'}</div>
                      <div className="text-[11px] font-extrabold text-slate-800 mt-1">
                        Bánh #{idx + 1}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              {state.savedFortunes.length > 0 && (
                <div className="p-3 rounded-2xl bg-white border border-pink-200 space-y-1">
                  <div className="text-xs font-extrabold text-slate-800">📜 Thông Điệp Gần Đây:</div>
                  <p className="text-xs font-medium text-slate-700">{state.savedFortunes[0]}</p>
                </div>
              )}
            </div>
          );
        }

        // 03. LUCKY BEAR
        case 3:
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {LUCKY_BEARS_POOL.map((bear) => {
                  const unlocked = state.luckyBearIds.includes(bear.id);
                  return (
                    <button
                      key={bear.id}
                      type="button"
                      onClick={() => {
                        setPickedBear(bear);
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          luckyBearIds: prev.luckyBearIds.includes(bear.id)
                            ? prev.luckyBearIds
                            : [...prev.luckyBearIds, bear.id],
                        }));
                        onReward({
                          currencies: {
                            sweetCoins: bear.coins,
                            loveHearts: bear.hearts,
                            luckyTickets: bear.tickets,
                          },
                          toast: `🧸 Gấu ${bear.name} (${bear.rarity}) ôm quà tặng bạn!`,
                        });
                        setResultBanner(`🧸 "${bear.quote}" (+${bear.coins} Coins)`);
                      }}
                      className="p-3 rounded-2xl border-2 border-amber-200 bg-amber-50/70 hover:bg-pink-50 text-left space-y-1 cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{bear.emoji}</span>
                        <span className="text-[10px] font-extrabold text-purple-700">{bear.rarity}</span>
                      </div>
                      <div className="text-xs font-extrabold text-slate-900">{bear.name}</div>
                      <div className="text-[10px] font-bold text-slate-600">
                        {unlocked ? '✓ Đã vào Album' : 'Chạm chọn gấu'}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="text-xs font-extrabold text-slate-700">
                📖 Lucky Bear Album: {state.luckyBearIds.length}/{LUCKY_BEARS_POOL.length} chú gấu đã gặp
                {pickedBear ? ` · Đang ôm quà: ${pickedBear.name}` : ''}
              </div>
            </div>
          );

        // 04. LOVE LETTER
        case 4:
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {LOVE_LETTERS_LIBRARY.slice(0, 3).map((letter) => (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => {
                      setOpenedLetter(letter);
                      writeGgaiSweetWorldState((prev) => ({
                        ...prev,
                        loveLetterLastDate: todayKey,
                        savedLoveLetters: prev.savedLoveLetters.includes(letter.id)
                          ? prev.savedLoveLetters
                          : [...prev.savedLoveLetters, letter.id],
                      }));
                      onReward({
                        currencies: {
                          loveHearts: letter.rewardHearts,
                          sweetCoins: letter.rewardCoins,
                        },
                        statDelta: { dailyActionsCount: 1 },
                        toast: `💌 Mở phong bì "${letter.title}"!`,
                      });
                    }}
                    className="p-4 rounded-2xl border-2 border-rose-300 bg-rose-50 hover:bg-pink-100 text-center space-y-1.5 cursor-pointer"
                  >
                    <div className="text-3xl">{letter.seal}</div>
                    <div className="text-xs font-extrabold text-slate-900">{letter.title}</div>
                    <div className="text-[10px] font-bold text-rose-700">Dấu sáp {letter.from}</div>
                  </button>
                ))}
              </div>
              {openedLetter && (
                <div className="p-4 rounded-2xl bg-white border-2 border-rose-200 space-y-1.5">
                  <div className="text-xs font-extrabold text-rose-700">
                    {openedLetter.seal} Từ {openedLetter.from} — Đã lưu vào My Love Letters:
                  </div>
                  <p className="text-sm font-medium text-slate-800 leading-relaxed">
                    “{openedLetter.body}”
                  </p>
                </div>
              )}
              <div className="text-xs font-bold text-slate-700">
                💕 My Love Letters: Đã sưu tầm {state.savedLoveLetters.length}/{LOVE_LETTERS_LIBRARY.length} lá thư
              </div>
            </div>
          );

        // 05. DREAM OF TODAY (TAROT)
        case 5:
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {TAROT_DREAM_CARDS.map((card) => {
                  const unlocked = state.drawnTarotIds.includes(card.id);
                  const active = flippedTarot?.id === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setFlippedTarot(card);
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          tarotLastDate: todayKey,
                          drawnTarotIds: prev.drawnTarotIds.includes(card.id)
                            ? prev.drawnTarotIds
                            : [...prev.drawnTarotIds, card.id],
                        }));
                        onReward({
                          currencies: {
                            starPoints: card.bonusStars,
                            loveHearts: card.bonusHearts,
                          },
                          statDelta: { dailyActionsCount: 1 },
                          toast: `🌙 Lật lá bài ${card.name}!`,
                        });
                      }}
                      className={`p-3.5 rounded-2xl border-2 text-center space-y-1 cursor-pointer ${
                        active ? 'bg-purple-100 border-purple-400' : 'bg-white border-purple-200 hover:bg-purple-50'
                      }`}
                    >
                      <div className="text-3xl">{card.emoji}</div>
                      <div className="text-xs font-extrabold text-slate-900">{card.name}</div>
                      <div className="text-[10px] font-bold text-purple-700">
                        {unlocked ? '✓ Trong bộ sưu tập' : 'Rút lá này'}
                      </div>
                    </button>
                  );
                })}
              </div>
              {flippedTarot && (
                <div className="p-4 rounded-2xl bg-purple-50 border-2 border-purple-300 space-y-1">
                  <div className="text-xs font-extrabold text-purple-800">
                    {flippedTarot.emoji} {flippedTarot.name} · {flippedTarot.theme}
                  </div>
                  <p className="text-xs font-semibold text-slate-800">{flippedTarot.message}</p>
                </div>
              )}
            </div>
          );

        // 06. SWEET WHEEL
        case 6: {
          const canSpin = !isSpinning;
          const handleSpin = () => {
            if (!canSpin) return;
            setIsSpinning(true);
            const segIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
            const extraSpin = 1080 + segIdx * (360 / WHEEL_SEGMENTS.length);
            setWheelDeg((prev) => prev + extraSpin);
            window.setTimeout(() => {
              const seg = WHEEL_SEGMENTS[segIdx];
              setIsSpinning(false);
              writeGgaiSweetWorldState((prev) => ({
                ...prev,
                wheelHistory: [
                  {
                    id: `wh-${Date.now()}`,
                    rewardLabel: seg.label,
                    emoji: seg.emoji,
                    time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                  },
                  ...prev.wheelHistory,
                ].slice(0, 15),
              }));
              onReward({
                currencies: seg.reward,
                toast: `🎡 Trúng ${seg.emoji} ${seg.label}!`,
              });
              setResultBanner(`🎡 Chúc mừng! Vòng quay dừng ở ${seg.emoji} ${seg.label}!`);
            }, 950);
          };
          return (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-pink-50 border-2 border-pink-200">
                <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                  <div className="absolute -top-2 z-10 text-xl">🔻</div>
                  <div
                    className="w-36 h-36 rounded-full border-4 border-white shadow-md transition-transform duration-1000 ease-out flex items-center justify-center"
                    style={{
                      transform: `rotate(${wheelDeg}deg)`,
                      background: `conic-gradient(${WHEEL_SEGMENTS.map(
                        (s, i) => `${s.color} ${(i * 100) / 6}% ${((i + 1) * 100) / 6}%`
                      ).join(', ')})`,
                    }}
                  >
                    <span className="w-10 h-10 rounded-full bg-white border-2 border-pink-300 flex items-center justify-center text-lg">
                      🎡
                    </span>
                  </div>
                </div>
                <div className="space-y-2.5 flex-1 text-center sm:text-left">
                  <h4 className="font-display font-bold text-base text-slate-900">
                    Vòng Quay Pastel May Mắn (Vé hiện có: {state.wallet.luckyTickets} 🎟️)
                  </h4>
                  <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                    {WHEEL_SEGMENTS.map((s) => (
                      <span
                        key={s.label}
                        className="px-2 py-0.5 rounded-lg bg-white border border-pink-200 text-[10px] font-bold text-slate-800"
                      >
                        {s.emoji} {s.label}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={handleSpin}
                    className="min-h-[44px] px-5 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer disabled:opacity-60"
                  >
                    {isSpinning ? '🎡 Đang Quay...' : '🎡 Quay Thưởng Ngay'}
                  </button>
                </div>
              </div>
              {state.wheelHistory.length > 0 && (
                <div className="text-xs font-bold text-slate-700">
                  📜 Lịch sử quay: {state.wheelHistory.slice(0, 3).map((h) => `${h.emoji} ${h.rewardLabel} (${h.time})`).join(' · ')}
                </div>
              )}
            </div>
          );
        }

        // 07. MYSTERY BOX
        case 7:
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'heart', name: 'Hộp Trái Tim', emoji: '💖', rarity: 'Common', coins: 90, hearts: 40 },
                  { id: 'cat', name: 'Hộp Chú Mèo', emoji: '🐱', rarity: 'Rare', coins: 140, hearts: 55 },
                  { id: 'star', name: 'Hộp Ngôi Sao', emoji: '⭐', rarity: 'Epic', coins: 200, stars: 80 },
                  { id: 'ribbon', name: 'Hộp Ruy Băng VIP', emoji: '🎀', rarity: 'Legendary', coins: 320, tickets: 2 },
                ].map((box) => (
                  <button
                    key={box.id}
                    type="button"
                    onClick={() => {
                      writeGgaiSweetWorldState((prev) => ({
                        ...prev,
                        openedBoxCount: prev.openedBoxCount + 1,
                      }));
                      onReward({
                        currencies: {
                          sweetCoins: box.coins,
                          loveHearts: box.hearts || 0,
                          starPoints: box.stars || 0,
                          luckyTickets: box.tickets || 0,
                        },
                        toast: `🎁 Mở ${box.name} (${box.rarity})!`,
                      });
                      setOpenedBoxMsg(`🎁 ${box.name} (${box.rarity}) tỏa sáng rực rỡ: +${box.coins} Coins!`);
                    }}
                    className="p-4 rounded-2xl border-2 border-purple-200 bg-purple-50 hover:bg-pink-50 text-center space-y-1 cursor-pointer"
                  >
                    <div className="text-4xl">{box.emoji}</div>
                    <div className="text-xs font-extrabold text-slate-900">{box.name}</div>
                    <div className="text-[10px] font-bold text-purple-700">{box.rarity}</div>
                  </button>
                ))}
              </div>
              {openedBoxMsg && (
                <div className="p-3 rounded-2xl bg-pink-50 border border-pink-300 text-xs font-extrabold text-slate-900">
                  {openedBoxMsg} (Tổng hộp đã mở: {state.openedBoxCount})
                </div>
              )}
            </div>
          );

        // 08. CANDY MACHINE
        case 8: {
          const machine = CANDY_MACHINES[selectedMachineIdx];
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {CANDY_MACHINES.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMachineIdx(idx)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                      selectedMachineIdx === idx
                        ? 'bg-pink-100 border-pink-400 text-slate-900'
                        : 'bg-white border-pink-200 text-slate-700'
                    }`}
                  >
                    {m.emoji} {m.name}
                  </button>
                ))}
              </div>
              <div className={`p-4 rounded-2xl bg-gradient-to-br ${machine.bgClass} border-2 space-y-3`}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display font-bold text-base text-slate-900">
                    {machine.emoji} {machine.name}
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const candy = machine.candies[Math.floor(Math.random() * machine.candies.length)];
                      writeGgaiSweetWorldState((prev) => ({
                        ...prev,
                        candyIds: prev.candyIds.includes(candy.id) ? prev.candyIds : [...prev.candyIds, candy.id],
                      }));
                      onReward({
                        currencies: { sweetCoins: 85, loveHearts: 25 },
                        toast: `🍬 Nhả kẹo ${candy.emoji} ${candy.name} (${candy.rarity})!`,
                      });
                      setResultBanner(`🍬 Bạn nhận được ${candy.emoji} ${candy.name} (${candy.rarity})!`);
                    }}
                    className="min-h-[42px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                  >
                    🔘 Nhấn Nhận Kẹo
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {machine.candies.map((c) => {
                    const owned = state.candyIds.includes(c.id);
                    return (
                      <div
                        key={c.id}
                        className={`p-2.5 rounded-xl border text-center ${
                          owned ? 'bg-white border-emerald-300' : 'bg-white/60 border-pink-200 opacity-75'
                        }`}
                      >
                        <div className="text-2xl">{c.emoji}</div>
                        <div className="text-[11px] font-bold text-slate-900">{c.name}</div>
                        <div className="text-[10px] font-bold text-slate-600">{owned ? '✓ Đã có' : c.rarity}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        }

        // 09. BUNNY LOTTERY
        case 9:
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                {BUNNY_POOL.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setFoundBunny(b);
                      writeGgaiSweetWorldState((prev) => ({
                        ...prev,
                        bunnyIds: prev.bunnyIds.includes(b.id) ? prev.bunnyIds : [...prev.bunnyIds, b.id],
                      }));
                      onReward({
                        currencies: { sweetCoins: b.coins, loveHearts: b.hearts },
                        toast: `🐇 Tìm thấy ${b.name}! ${b.prizeText}`,
                      });
                    }}
                    className="p-3.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 hover:bg-pink-50 text-left space-y-1 cursor-pointer"
                  >
                    <div className="text-2xl">{b.emoji} 🔍</div>
                    <div className="text-xs font-extrabold text-slate-900">{b.spot}</div>
                    <div className="text-[10px] font-bold text-emerald-800">{b.rarity}</div>
                  </button>
                ))}
              </div>
              {foundBunny && (
                <div className="p-3 rounded-2xl bg-white border-2 border-pink-300 text-xs font-bold text-slate-900">
                  {foundBunny.emoji} <strong>{foundBunny.name}</strong> mang ra {foundBunny.prizeText}! (Bộ sưu tập: {state.bunnyIds.length}/{BUNNY_POOL.length})
                </div>
              )}
            </div>
          );

        // 10. FLOWER GARDEN
        case 10:
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {GARDEN_FLOWERS_POOL.map((fl) => {
                  const planted = state.flowerIds.includes(fl.id);
                  return (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => {
                        setBloomedFlower(fl);
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          flowerLastDate: todayKey,
                          flowerIds: prev.flowerIds.includes(fl.id) ? prev.flowerIds : [...prev.flowerIds, fl.id],
                        }));
                        onReward({
                          currencies: { sweetCoins: fl.coins, loveHearts: fl.hearts, eventPoints: fl.events },
                          toast: `🌷 Bông ${fl.name} bung nở!`,
                        });
                      }}
                      className={`p-3 rounded-2xl border-2 text-center space-y-1 cursor-pointer ${
                        planted ? 'bg-pink-50 border-pink-300' : 'bg-white border-emerald-200'
                      }`}
                    >
                      <div className="text-3xl">{fl.emoji}</div>
                      <div className="text-[11px] font-extrabold text-slate-900">{fl.name}</div>
                      <div className="text-[10px] font-bold text-slate-600">{planted ? '🌸 Đã trồng' : 'Chạm nở hoa'}</div>
                    </button>
                  );
                })}
              </div>
              {bloomedFlower && (
                <div className="p-3 rounded-2xl bg-pink-50 border border-pink-300 text-xs font-bold text-slate-900">
                  {bloomedFlower.emoji} <strong>{bloomedFlower.name}</strong> — Ý nghĩa: “{bloomedFlower.meaning}” · Đã trồng vào Flower Collection!
                </div>
              )}
            </div>
          );

        // 11. MY PROFILE STUDIO
        case 11: {
          const themes = ['Pink Princess', 'Strawberry Garden', 'Cloudy Sky', 'Midnight Galaxy', 'Sweet Bakery', 'Little Forest'];
          return (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-100 via-purple-100 to-sky-100 border-2 border-pink-300 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white border-2 border-pink-400 flex items-center justify-center text-3xl">👑</div>
                  <div>
                    <div className="text-xs font-extrabold text-purple-700">XEM TRƯỚC HỒ SƠ ({studioTheme})</div>
                    <div className="font-display font-bold text-base text-slate-900">Chủ Tiệm Candy Wonderland</div>
                    <p className="text-xs font-medium text-slate-700">{studioBio}</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {themes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setStudioTheme(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      studioTheme === t ? 'bg-pink-200 border-pink-400 text-slate-900' : 'bg-white border-pink-200 text-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={studioBio}
                onChange={(e) => setStudioBio(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white text-xs font-semibold text-slate-900"
              />
              <button
                type="button"
                onClick={() => {
                  writeGgaiSweetWorldState((prev) => ({
                    ...prev,
                    profileStudio: { ...prev.profileStudio, themeId: studioTheme, bio: studioBio },
                  }));
                  onReward({
                    currencies: { starPoints: 35, loveHearts: 25 },
                    toast: `🪪 Đã lưu hồ sơ phong cách ${studioTheme}!`,
                  });
                }}
                className="min-h-[42px] px-5 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
              >
                💾 Lưu Thiết Kế Hồ Sơ
              </button>
            </div>
          );
        }

        // 12. TEDDY DRESS UP
        case 12:
          return (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl border-2 border-pink-300 flex items-center gap-4" style={{ backgroundColor: teddyBg }}>
                <div className="w-20 h-20 rounded-2xl bg-white border-2 border-pink-300 flex flex-col items-center justify-center shrink-0">
                  <span className="text-lg leading-none">{teddyHat}</span>
                  <span className="text-3xl leading-none">🧸{teddyOutfit}</span>
                  <span className="text-sm leading-none">{teddyAcc}</span>
                </div>
                <div className="space-y-2 flex-1">
                  <input
                    type="text"
                    value={teddyName}
                    onChange={(e) => setTeddyName(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-pink-300 bg-white text-xs font-bold text-slate-900"
                    placeholder="Đặt tên chú gấu..."
                  />
                  <div className="text-[11px] font-bold text-slate-700">
                    Bộ sưu tập gấu đã phối: {state.savedTeddies.length} thiết kế
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="space-y-1">
                  <div className="font-extrabold text-slate-800">Trang phục</div>
                  <div className="flex flex-wrap gap-1">
                    {['👗', '🧥', '🧶', '👑'].map((o) => (
                      <button key={o} type="button" onClick={() => setTeddyOutfit(o)} className={`p-2 rounded-lg border cursor-pointer ${teddyOutfit === o ? 'bg-pink-200 border-pink-400' : 'bg-white border-pink-200'}`}>{o}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="font-extrabold text-slate-800">Mũ / Nơ</div>
                  <div className="flex flex-wrap gap-1">
                    {['🎀', '👒', '🎩', '🌸'].map((h) => (
                      <button key={h} type="button" onClick={() => setTeddyHat(h)} className={`p-2 rounded-lg border cursor-pointer ${teddyHat === h ? 'bg-purple-200 border-purple-400' : 'bg-white border-pink-200'}`}>{h}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="font-extrabold text-slate-800">Phụ kiện</div>
                  <div className="flex flex-wrap gap-1">
                    {['🍓', '👜', '👓', '🧣'].map((a) => (
                      <button key={a} type="button" onClick={() => setTeddyAcc(a)} className={`p-2 rounded-lg border cursor-pointer ${teddyAcc === a ? 'bg-amber-200 border-amber-400' : 'bg-white border-pink-200'}`}>{a}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {['#fce7f3', '#e0f2fe', '#ede9fe', '#dcfce7'].map((c) => (
                  <button key={c} type="button" onClick={() => setTeddyBg(c)} className="w-8 h-8 rounded-full border-2 border-white shadow-xs cursor-pointer" style={{ backgroundColor: c }} />
                ))}
                <button
                  type="button"
                  onClick={() => {
                    writeGgaiSweetWorldState((prev) => ({
                      ...prev,
                      savedTeddies: [{ id: `td-${Date.now()}`, name: teddyName.trim() || 'Gấu Pastel', outfitEmoji: teddyOutfit, hatEmoji: teddyHat, accessoryEmoji: teddyAcc, bgTint: teddyBg }, ...prev.savedTeddies].slice(0, 15),
                    }));
                    onReward({ currencies: { sweetCoins: 80, loveHearts: 30 }, toast: `🧸 Đã lưu bé gấu "${teddyName}" vào bộ sưu tập!` });
                  }}
                  className="ml-auto min-h-[40px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                >
                  💾 Lưu Vào Bộ Sưu Tập
                </button>
              </div>
            </div>
          );

        // 13. CAKE DESIGNER
        case 13:
          return (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-200 flex items-center gap-4">
                <div className="w-24 h-24 rounded-2xl border-2 border-white shadow-sm flex flex-col items-center justify-center shrink-0" style={{ backgroundColor: cakeCream }}>
                  <div className="text-xs leading-none">{cakeToppings.join(' ')}</div>
                  <div className="text-3xl leading-none">{'🎂'.repeat(1)}</div>
                  <div className="text-[10px] font-extrabold text-slate-800">{cakeTiers} tầng</div>
                </div>
                <div className="space-y-2 flex-1">
                  <input type="text" value={cakeName} onChange={(e) => setCakeName(e.target.value)} className="w-full h-9 px-3 rounded-xl border border-rose-300 bg-white text-xs font-bold text-slate-900" />
                  <div className="flex flex-wrap gap-1.5">
                    {['Birthday Cake', 'Strawberry Cake', 'Wedding Cake', 'Galaxy Cake', 'Princess Cake'].map((th) => (
                      <button key={th} type="button" onClick={() => setCakeTheme(th)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${cakeTheme === th ? 'bg-rose-200 border-rose-400' : 'bg-white border-rose-200'}`}>{th}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span>Số tầng:</span>
                {[1, 2, 3].map((n) => (
                  <button key={n} type="button" onClick={() => setCakeTiers(n)} className={`px-3 py-1 rounded-lg border cursor-pointer ${cakeTiers === n ? 'bg-pink-200 border-pink-400' : 'bg-white border-pink-200'}`}>{n} tầng</button>
                ))}
                <span>Topping:</span>
                {['🍓', '🍒', '🫐', '🍫', '🌸', '🎀'].map((tp) => {
                  const has = cakeToppings.includes(tp);
                  return (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => setCakeToppings((prev) => has ? prev.filter((x) => x !== tp) : [...prev, tp].slice(0, 4))}
                      className={`p-1.5 rounded-lg border cursor-pointer ${has ? 'bg-amber-200 border-amber-400' : 'bg-white border-pink-200'}`}
                    >
                      {tp}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  {['#fbcfe8', '#fef3c7', '#e0f2fe', '#ede9fe'].map((hex) => (
                    <button key={hex} type="button" onClick={() => setCakeCream(hex)} className="w-7 h-7 rounded-full border-2 border-white shadow-xs cursor-pointer" style={{ backgroundColor: hex }} />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    writeGgaiSweetWorldState((prev) => ({
                      ...prev,
                      savedCakes: [{ id: `ck-${Date.now()}`, name: cakeName || 'Bánh Pastel', theme: cakeTheme, tiers: cakeTiers, creamHex: cakeCream, toppings: cakeToppings, createdAt: todayKey }, ...prev.savedCakes].slice(0, 15),
                    }));
                    onReward({ currencies: { sweetCoins: 95, starPoints: 40 }, toast: `🎂 Đã lưu "${cakeName}" vào Cake Album!` });
                  }}
                  className="min-h-[40px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                >
                  🎂 Lưu Vào Cake Album ({state.savedCakes.length})
                </button>
              </div>
            </div>
          );

        // 14. DREAM ROOM
        case 14: {
          const furnitures = [
            { id: 'bed', label: '🛏️ Giường Mây' },
            { id: 'desk', label: '🪑 Bàn Học' },
            { id: 'sofa', label: '🛋️ Sofa Pastel' },
            { id: 'lamp', label: '🪔 Đèn Ngủ' },
            { id: 'books', label: '📚 Kệ Sách' },
            { id: 'plushie', label: '🧸 Thú Bông' },
          ];
          return (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border-2 border-purple-300 space-y-2" style={{ backgroundColor: roomWall }}>
                <div className="text-xs font-extrabold text-purple-800">🏠 Phong cách: {roomStyle}</div>
                <div className="flex flex-wrap gap-2">
                  {roomItems.map((fid) => {
                    const f = furnitures.find((x) => x.id === fid);
                    return f ? (
                      <span key={fid} className="px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-xs font-bold text-slate-900">
                        {f.label}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Kawaii Bedroom', 'Pastel Princess Room', 'Cozy Café Room', 'Modern Minimalist Room', 'Fantasy Dream Room'].map((st) => (
                  <button key={st} type="button" onClick={() => setRoomStyle(st)} className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer ${roomStyle === st ? 'bg-purple-200 border-purple-400' : 'bg-white border-purple-200'}`}>{st}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {furnitures.map((f) => {
                  const placed = roomItems.includes(f.id);
                  return (
                    <button key={f.id} type="button" onClick={() => setRoomItems((prev) => placed ? prev.filter((x) => x !== f.id) : [...prev, f.id])} className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${placed ? 'bg-emerald-100 border-emerald-400' : 'bg-white border-pink-200'}`}>
                      {f.label} {placed ? '✓' : '+'}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  {['#fdf2f8', '#eff6ff', '#f5f3ff', '#ecfdf5'].map((w) => (
                    <button key={w} type="button" onClick={() => setRoomWall(w)} className="w-7 h-7 rounded-full border-2 border-purple-300 cursor-pointer" style={{ backgroundColor: w }} />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    writeGgaiSweetWorldState((prev) => ({
                      ...prev,
                      dreamRoom: { style: roomStyle, wallHex: roomWall, placedFurnitureIds: roomItems },
                    }));
                    onReward({ currencies: { sweetCoins: 85, loveHearts: 30 }, toast: `🛋️ Đã lưu Căn Phòng Trong Mơ (${roomStyle})!` });
                  }}
                  className="min-h-[40px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                >
                  💾 Lưu Phòng Mơ
                </button>
              </div>
            </div>
          );
        }

        // 15. MOODBOARD MAKER
        case 15:
          return (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-sky-800">CHỦ ĐỀ: {mbTheme}</span>
                  <span className="text-xl">{mbStickers.join(' ')}</span>
                </div>
                <p className="text-sm font-bold text-slate-900">“{mbCaption}”</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Coquette', 'Soft Girl', 'Dark Academia', 'Cottagecore', 'Fairycore', 'Cyberpunk', 'Pastel Dream', 'Vintage Romance'].map((th) => (
                  <button key={th} type="button" onClick={() => setMbTheme(th)} className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer ${mbTheme === th ? 'bg-sky-200 border-sky-400' : 'bg-white border-sky-200'}`}>{th}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['🎀', '🌸', '🧁', '🍓', '☁️', '🌙', '🦢', '✨'].map((s) => {
                  const active = mbStickers.includes(s);
                  return (
                    <button key={s} type="button" onClick={() => setMbStickers((prev) => active ? prev.filter((x) => x !== s) : [...prev, s].slice(0, 6))} className={`p-2 rounded-xl border cursor-pointer ${active ? 'bg-pink-100 border-pink-400' : 'bg-white border-pink-200'}`}>{s}</button>
                  );
                })}
              </div>
              <input type="text" value={mbCaption} onChange={(e) => setMbCaption(e.target.value)} className="w-full h-9 px-3 rounded-xl border border-sky-300 bg-white text-xs font-bold text-slate-900" />
              <button
                type="button"
                onClick={() => {
                  writeGgaiSweetWorldState((prev) => ({
                    ...prev,
                    savedMoodboards: [{ id: `mb-${Date.now()}`, theme: mbTheme, caption: mbCaption, stickers: mbStickers, bgTint: '#e0f2fe' }, ...prev.savedMoodboards].slice(0, 15),
                  }));
                  onReward({ currencies: { starPoints: 50, loveHearts: 30 }, toast: `🖼️ Đã lưu Moodboard ${mbTheme}!` });
                }}
                className="min-h-[40px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
              >
                🖼️ Lưu Moodboard ({state.savedMoodboards.length})
              </button>
            </div>
          );

        // 16. MY LITTLE PET
        case 16: {
          const activePet = state.pets.find((p) => p.id === state.activePetId) || state.pets[0];
          const careAction = (label: string, affGain: number) => {
            writeGgaiSweetWorldState((prev) => ({
              ...prev,
              pets: prev.pets.map((p) =>
                p.id === activePet.id
                  ? {
                      ...p,
                      affection: p.affection + affGain >= 100 ? (p.affection + affGain) % 100 : p.affection + affGain,
                      level: p.affection + affGain >= 100 ? p.level + 1 : p.level,
                    }
                  : p
              ),
            }));
            onReward({ currencies: { sweetCoins: 55, loveHearts: 35 }, statDelta: { petCareCount: 1 }, toast: `🐾 Đã ${label} cho bé ${activePet.name}!` });
          };
          return (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-5xl">{activePet.emoji}</span>
                  <div>
                    <div className="text-xs font-extrabold text-emerald-700">{activePet.species} · {activePet.rarity}</div>
                    <h4 className="font-display font-bold text-lg text-slate-900">{activePet.name} (Lv.{activePet.level})</h4>
                    <div className="text-xs font-bold text-slate-700 font-mono-num">Thân thiết: {activePet.affection}/100 💖</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => careAction('cho ăn bánh kem', 20)} className="min-h-[40px] px-3.5 rounded-xl bg-amber-100 border border-amber-300 text-xs font-extrabold text-slate-900 cursor-pointer">🍰 Cho Ăn</button>
                <button type="button" onClick={() => careAction('chơi bóng len', 25)} className="min-h-[40px] px-3.5 rounded-xl bg-pink-100 border border-pink-300 text-xs font-extrabold text-slate-900 cursor-pointer">🧶 Chơi Đùa</button>
                <button type="button" onClick={() => careAction('tắm bọt hoa hồng', 22)} className="min-h-[40px] px-3.5 rounded-xl bg-sky-100 border border-sky-300 text-xs font-extrabold text-slate-900 cursor-pointer">🫧 Tắm Rửa</button>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-slate-800">📖 Pet Album ({state.pets.length} thú cưng):</div>
                <div className="flex flex-wrap gap-2">
                  {state.pets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => writeGgaiSweetWorldState((prev) => ({ ...prev, activePetId: p.id }))}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        p.id === activePet.id ? 'bg-emerald-200 border-emerald-400' : 'bg-white border-emerald-200'
                      }`}
                    >
                      {p.emoji} {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        }

        // 17. EGG SURPRISE
        case 17:
          return (
            <div className="space-y-4 text-center">
              <div className="p-6 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-3">
                <div className="text-6xl">{eggWarmClicks >= 3 ? '🐣' : '🥚'}</div>
                <div className="text-xs font-extrabold text-amber-800 font-mono-num">
                  Độ ấm ấp trứng: {Math.min(3, eggWarmClicks)}/3
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (eggWarmClicks < 2) {
                      bakeryAudio.playChime(523);
                      setEggWarmClicks((c) => c + 1);
                      return;
                    }
                    const candidates = [
                      { name: 'Thỏ Mây Trắng', emoji: '🐇', species: 'Thỏ Trắng', rarity: 'Rare' },
                      { name: 'Cún Bơ Vàng', emoji: '🐶', species: 'Chó Con', rarity: 'Common' },
                      { name: 'Cáo Tuyết Pha Lê', emoji: '🦊', species: 'Cáo Tuyết', rarity: 'Epic' },
                      { name: 'Kỳ Lân Cầu Vồng', emoji: '🦄', species: 'Kỳ Lân', rarity: 'Legendary' },
                    ];
                    const picked = candidates[Math.floor(Math.random() * candidates.length)];
                    setEggWarmClicks(0);
                    writeGgaiSweetWorldState((prev) => ({
                      ...prev,
                      hatchedEggCount: prev.hatchedEggCount + 1,
                      pets: [...prev.pets, { id: `pet-${Date.now()}`, ...picked, level: 1, affection: 40 }],
                    }));
                    onReward({ currencies: { sweetCoins: 110, starPoints: 45 }, statDelta: { petCareCount: 1 }, toast: `🥚 Nở ra bé ${picked.emoji} ${picked.name} (${picked.rarity})!` });
                    setResultBanner(`🐣 Chúc mừng! Trứng đã nở ra bé ${picked.emoji} ${picked.name} (${picked.rarity})!`);
                  }}
                  className="min-h-[44px] px-6 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                >
                  {eggWarmClicks < 2 ? '✨ Chạm Ấp Ấm Trứng' : '🐣 Mở Vỏ Trứng Ngay!'}
                </button>
              </div>
              <div className="text-xs font-bold text-slate-700">
                Tổng trứng đã ấp thành công: <span className="font-mono-num">{state.hatchedEggCount}</span>
              </div>
            </div>
          );

        // 18. BUNNY FARM
        case 18:
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 text-xs font-extrabold text-slate-800 bg-emerald-50 p-3 rounded-2xl border border-emerald-200 font-mono-num">
                <span>🥕 Cà rốt: {state.bunnyFarm.carrots}</span>
                <span>🍓 Dâu tây: {state.bunnyFarm.strawberries}</span>
                <span>🐇 Giống thỏ: {state.bunnyIds.length}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {state.bunnyFarm.plantedPlots.map((plot, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (plot === 'empty') {
                        const crop = idx % 2 === 0 ? 'carrot' : 'strawberry';
                        writeGgaiSweetWorldState((prev) => {
                          const nextPlots = [...prev.bunnyFarm.plantedPlots];
                          nextPlots[idx] = crop;
                          return { ...prev, bunnyFarm: { ...prev.bunnyFarm, plantedPlots: nextPlots } };
                        });
                        bakeryAudio.playChime(587);
                      } else {
                        const isCarrot = plot === 'carrot';
                        writeGgaiSweetWorldState((prev) => {
                          const nextPlots = [...prev.bunnyFarm.plantedPlots];
                          nextPlots[idx] = 'empty';
                          return {
                            ...prev,
                            bunnyFarm: {
                              ...prev.bunnyFarm,
                              carrots: prev.bunnyFarm.carrots + (isCarrot ? 2 : 0),
                              strawberries: prev.bunnyFarm.strawberries + (!isCarrot ? 2 : 0),
                              plantedPlots: nextPlots,
                            },
                          };
                        });
                        onReward({ currencies: { sweetCoins: 65, eventPoints: 20 }, statDelta: { petCareCount: 1 }, toast: `🌾 Thu hoạch ${isCarrot ? '🥕 Cà rốt' : '🍓 Dâu tây'}!` });
                      }
                    }}
                    className="p-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-center space-y-1 cursor-pointer"
                  >
                    <div className="text-3xl">{plot === 'empty' ? '🌱' : plot === 'carrot' ? '🥕' : '🍓'}</div>
                    <div className="text-[11px] font-extrabold text-slate-900">
                      {plot === 'empty' ? 'Gieo Hạt' : 'Thu Hoạch'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );

        // 19. CAT CAFÉ
        case 19: {
          const orders = [
            { drink: '🧋 Trà Sữa Đường Nâu', customer: 'Bạn Thỏ', coins: 90, hearts: 30 },
            { drink: '🍰 Bánh Kem Matcha', customer: 'Mèo Kem', coins: 110, hearts: 35 },
            { drink: '☕ Chocolate Nóng Bông Kem', customer: 'Gấu Nâu', coins: 105, hearts: 40 },
          ];
          return (
            <div className="space-y-4">
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs font-extrabold text-slate-900">
                <span>🐱 Quán Cà Phê Mèo · Cấp {state.catCafe.level}</span>
                <span className="font-mono-num">Đã phục vụ: {state.catCafe.servedCount} khách</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {orders.map((ord) => (
                  <div key={ord.drink} className="p-3.5 rounded-2xl border-2 border-amber-200 bg-white space-y-2">
                    <div className="text-xs font-extrabold text-amber-800">Khách: {ord.customer}</div>
                    <div className="text-sm font-bold text-slate-900">{ord.drink}</div>
                    <button
                      type="button"
                      onClick={() => {
                        writeGgaiSweetWorldState((prev) => {
                          const nextServed = prev.catCafe.servedCount + 1;
                          return {
                            ...prev,
                            catCafe: {
                              ...prev.catCafe,
                              servedCount: nextServed,
                              level: 1 + Math.floor(nextServed / 4),
                            },
                          };
                        });
                        onReward({ currencies: { sweetCoins: ord.coins, loveHearts: ord.hearts }, statDelta: { petCareCount: 1 }, toast: `☕ Đã phục vụ ${ord.drink} (+${ord.coins} Coins)!` });
                      }}
                      className="w-full min-h-[38px] rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                    >
                      ✨ Phục Vụ Ngay
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        // 20. TEDDY FRIENDSHIP
        case 20:
          return (
            <div className="space-y-3">
              {[
                { key: 'book', name: 'Gấu Đọc Sách', emoji: '📚', activity: 'Cùng đọc truyện cổ tích' },
                { key: 'cake', name: 'Gấu Ăn Bánh', emoji: '🍰', activity: 'Thưởng bánh ngọt chiều' },
                { key: 'garden', name: 'Gấu Làm Vườn', emoji: '🌷', activity: 'Tưới nước vườn hoa' },
                { key: 'music', name: 'Gấu Nghe Nhạc', emoji: '🎵', activity: 'Nghe hộp nhạc ru êm' },
              ].map((b) => {
                const pts = state.teddyFriendshipPoints[b.key] || 0;
                return (
                  <div key={b.key} className="p-3 rounded-2xl border-2 border-pink-200 bg-pink-50/70 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{b.emoji}</span>
                      <div>
                        <div className="text-xs font-extrabold text-slate-900">{b.name}</div>
                        <div className="text-[11px] font-bold text-pink-700 font-mono-num">Friendship: {pts} điểm 💖</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          teddyFriendshipPoints: { ...prev.teddyFriendshipPoints, [b.key]: (prev.teddyFriendshipPoints[b.key] || 0) + 15 },
                        }));
                        onReward({ currencies: { loveHearts: 35, starPoints: 25 }, statDelta: { petCareCount: 1 }, toast: `🍯 ${b.activity} (+15 Friendship)!` });
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl bakery-btn-primary text-xs font-extrabold cursor-pointer shrink-0"
                    >
                      {b.activity}
                    </button>
                  </div>
                );
              })}
            </div>
          );

        // 21. SWEET MEMORY
        case 21:
          return (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-800 font-mono-num">
                <span>Đã ghép: {memMatched.length / 2}/{MEMORY_BASE_EMOJIS.length} cặp</span>
                <span>Số lượt lật: {memMoves}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMemDeck(createShuffledMemoryDeck());
                    setMemFlipped([]);
                    setMemMatched([]);
                    setMemMoves(0);
                  }}
                  className="px-3 py-1 rounded-lg bg-sky-100 border border-sky-300 cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Chơi lại
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {memDeck.map((emoji, idx) => {
                  const open = memFlipped.includes(idx) || memMatched.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (open || memFlipped.length >= 2) return;
                        const nextFlip = [...memFlipped, idx];
                        setMemFlipped(nextFlip);
                        if (nextFlip.length === 2) {
                          setMemMoves((m) => m + 1);
                          const [a, b] = nextFlip;
                          if (memDeck[a] === memDeck[b]) {
                            const nextMatched = [...memMatched, a, b];
                            setMemMatched(nextMatched);
                            setMemFlipped([]);
                            bakeryAudio.playChime(698);
                            if (nextMatched.length === memDeck.length) {
                              onReward({ currencies: { starPoints: 80, sweetCoins: 120 }, toast: '🃏 Hoàn thành xuất sắc Sweet Memory!' });
                            }
                          } else {
                            window.setTimeout(() => setMemFlipped([]), 550);
                          }
                        }
                      }}
                      className={`h-16 rounded-2xl border-2 text-2xl font-bold cursor-pointer transition-colors ${
                        memMatched.includes(idx)
                          ? 'bg-emerald-100 border-emerald-400'
                          : open
                            ? 'bg-white border-pink-400'
                            : 'bg-gradient-to-br from-pink-200 to-purple-200 border-white'
                      }`}
                    >
                      {open ? emoji : '🌸'}
                    </button>
                  );
                })}
              </div>
            </div>
          );

        // 22. PUZZLE WONDERLAND
        case 22: {
          const solved = puzzleTiles.every((v, i) => v === i + 1);
          const emojiMap = ['🌸', '🦋', '🏰', '🍓', '🧸', '🧁', '🌙', '🌈', '✨'];
          return (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                <span>Chạm 2 ô để đổi vị trí sắp xếp đúng thứ tự 1 → 9</span>
                <button
                  type="button"
                  onClick={() => {
                    setPuzzleTiles(createPuzzleGrid());
                    setPuzzleSelectedIdx(null);
                  }}
                  className="px-3 py-1 rounded-lg bg-purple-100 border border-purple-300 cursor-pointer"
                >
                  Xáo trộn lại
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                {puzzleTiles.map((num, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (puzzleSelectedIdx === null) {
                        setPuzzleSelectedIdx(idx);
                        return;
                      }
                      const next = [...puzzleTiles];
                      [next[puzzleSelectedIdx], next[idx]] = [next[idx], next[puzzleSelectedIdx]];
                      setPuzzleTiles(next);
                      setPuzzleSelectedIdx(null);
                      bakeryAudio.playChime(587);
                      if (next.every((v, i) => v === i + 1)) {
                        onReward({ currencies: { starPoints: 95, sweetCoins: 140 }, toast: '🧩 Ghép hoàn chỉnh tranh Puzzle Wonderland!' });
                      }
                    }}
                    className={`h-20 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer ${
                      puzzleSelectedIdx === idx
                        ? 'bg-amber-100 border-amber-400'
                        : num === idx + 1
                          ? 'bg-emerald-50 border-emerald-300'
                          : 'bg-purple-50 border-purple-200'
                    }`}
                  >
                    <span className="text-2xl">{emojiMap[num - 1]}</span>
                    <span className="text-[11px] font-mono-num font-extrabold text-slate-700">#{num}</span>
                  </button>
                ))}
              </div>
              {solved && (
                <div className="text-center text-xs font-extrabold text-emerald-700">
                  🎉 Tranh đã khớp hoàn chỉnh 100%!
                </div>
              )}
            </div>
          );
        }

        // 23. CANDY MATCH
        case 23: {
          const checkMatchesAndReplace = (board: string[]): { nextBoard: string[]; cleared: number } => {
            const matched = new Set<number>();
            for (let r = 0; r < 5; r++) {
              for (let c = 0; c < 3; c++) {
                const i = r * 5 + c;
                if (board[i] === board[i + 1] && board[i] === board[i + 2]) {
                  matched.add(i);
                  matched.add(i + 1);
                  matched.add(i + 2);
                }
              }
            }
            for (let c = 0; c < 5; c++) {
              for (let r = 0; r < 3; r++) {
                const i = r * 5 + c;
                if (board[i] === board[i + 5] && board[i] === board[i + 10]) {
                  matched.add(i);
                  matched.add(i + 5);
                  matched.add(i + 10);
                }
              }
            }
            if (matched.size === 0) return { nextBoard: board, cleared: 0 };
            const nextBoard = board.map((cell, idx) =>
              matched.has(idx) ? CANDY_TILE_EMOJIS[Math.floor(Math.random() * CANDY_TILE_EMOJIS.length)] : cell
            );
            return { nextBoard, cleared: matched.size };
          };

          return (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-900 font-mono-num">
                <span>🍭 Điểm: {candyScore}</span>
                <span>Lượt còn: {candyMovesLeft}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCandyGrid(createCandyBoard());
                    setCandyScore(0);
                    setCandyMovesLeft(10);
                    setCandyPickIdx(null);
                  }}
                  className="px-3 py-1 rounded-lg bg-pink-100 border border-pink-300 cursor-pointer"
                >
                  Bảng mới
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5 max-w-xs mx-auto">
                {candyGrid.map((tile, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={candyMovesLeft <= 0}
                    onClick={() => {
                      if (candyPickIdx === null) {
                        setCandyPickIdx(idx);
                        return;
                      }
                      const r1 = Math.floor(candyPickIdx / 5);
                      const c1 = candyPickIdx % 5;
                      const r2 = Math.floor(idx / 5);
                      const c2 = idx % 5;
                      const isAdj = Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
                      if (!isAdj) {
                        setCandyPickIdx(idx);
                        return;
                      }
                      const swapped = [...candyGrid];
                      [swapped[candyPickIdx], swapped[idx]] = [swapped[idx], swapped[candyPickIdx]];
                      const { nextBoard, cleared } = checkMatchesAndReplace(swapped);
                      setCandyGrid(nextBoard);
                      setCandyPickIdx(null);
                      const nextMoves = candyMovesLeft - 1;
                      setCandyMovesLeft(nextMoves);
                      const addedPts = cleared > 0 ? cleared * 25 : 10;
                      const totalPts = candyScore + addedPts;
                      setCandyScore(totalPts);
                      bakeryAudio.playChime(cleared > 0 ? 784 : 440);
                      if (nextMoves === 0) {
                        onReward({ currencies: { sweetCoins: 60 + Math.floor(totalPts / 5), starPoints: 45 }, toast: `🍭 Tổng kết Candy Match: ${totalPts} điểm!` });
                      }
                    }}
                    className={`h-12 rounded-xl border-2 text-2xl cursor-pointer ${
                      candyPickIdx === idx ? 'bg-amber-200 border-amber-500 scale-95' : 'bg-white border-pink-200'
                    }`}
                  >
                    {tile}
                  </button>
                ))}
              </div>
            </div>
          );
        }

        // 24. GUESS THE CHARACTER
        case 24: {
          const hints = [
            `Thể loại: ${currentGuessChar.genre || 'Sweet Fantasy'} · Biểu tượng: ${currentGuessChar.emoji || '🧁'}`,
            `Vai trò: ${currentGuessChar.occupation || currentGuessChar.roleTitle || 'Bạn đồng hành GGAI'}`,
            `Mô tả: ${(currentGuessChar.description || 'Một nhân vật đáng yêu trong kho GGAI').slice(0, 120)}`,
          ];
          return (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-2">
                {hints.slice(0, guessHintsOpen).map((h, i) => (
                  <div key={i} className="text-xs font-bold text-slate-900">
                    💡 Gợi ý {i + 1}: {h}
                  </div>
                ))}
                {guessHintsOpen < 3 && (
                  <button type="button" onClick={() => setGuessHintsOpen((n) => n + 1)} className="text-xs font-extrabold text-sky-700 underline cursor-pointer">
                    + Mở thêm gợi ý
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  placeholder="Nhập tên nhân vật..."
                  className="flex-1 h-10 px-3 rounded-xl border border-sky-300 bg-white text-xs font-bold text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => {
                    const ok = guessInput.trim().length > 0 && currentGuessChar.name.toLowerCase().includes(guessInput.trim().toLowerCase());
                    if (ok) {
                      const bonus = guessHintsOpen === 1 ? 120 : 70;
                      onReward({ currencies: { starPoints: bonus, loveHearts: 35 }, statDelta: { chatbotInteractions: 1 }, toast: `🕵️ Chính xác! Đó là ${currentGuessChar.name}!` });
                      setResultBanner(`🎉 Đúng rồi! Nhân vật là ${currentGuessChar.emoji || '✨'} ${currentGuessChar.name}!`);
                    } else {
                      setResultBanner(`💡 Thử lại nhé! (Gợi ý tên bắt đầu bằng "${currentGuessChar.name.slice(0, 2)}...")`);
                    }
                  }}
                  className="min-h-[40px] px-4 rounded-xl bakery-btn-primary text-xs font-extrabold cursor-pointer"
                >
                  Đoán Tên
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGuessTargetIdx((i) => i + 1);
                    setGuessHintsOpen(1);
                    setGuessInput('');
                    setResultBanner('');
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-sky-100 border border-sky-300 text-xs font-extrabold text-slate-900 cursor-pointer"
                >
                  Đổi câu
                </button>
              </div>
            </div>
          );
        }

        // 25. DAILY QUIZ
        case 25: {
          const curQ = DAILY_QUIZ_QUESTIONS[quizIdx % DAILY_QUIZ_QUESTIONS.length];
          return (
            <div className="space-y-3">
              <div className="text-xs font-extrabold text-emerald-800 font-mono-num">
                Câu {quizIdx + 1}/{DAILY_QUIZ_QUESTIONS.length} · Điểm đúng: {quizScore}
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-2.5">
                <h4 className="font-display font-bold text-sm sm:text-base text-slate-900">{curQ.q}</h4>
                <div className="grid grid-cols-1 gap-2">
                  {curQ.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={quizAnsweredIdx !== null}
                      onClick={() => {
                        setQuizAnsweredIdx(idx);
                        if (idx === curQ.answer) {
                          setQuizScore((s) => s + 1);
                          onReward({ currencies: { starPoints: 40, sweetCoins: 45 }, toast: '📝 Trả lời chính xác!' });
                        } else {
                          bakeryAudio.playChime(320);
                        }
                      }}
                      className={`p-3 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${
                        quizAnsweredIdx === null
                          ? 'bg-white border-emerald-200 hover:bg-emerald-100'
                          : idx === curQ.answer
                            ? 'bg-emerald-200 border-emerald-500'
                            : idx === quizAnsweredIdx
                              ? 'bg-rose-100 border-rose-400'
                              : 'bg-white/70 border-emerald-100'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {quizAnsweredIdx !== null && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-bold text-slate-800">💡 {curQ.explain}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizIdx((i) => (i + 1) % DAILY_QUIZ_QUESTIONS.length);
                        setQuizAnsweredIdx(null);
                      }}
                      className="min-h-[38px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                    >
                      Câu Tiếp Theo →
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        }

        // 26. SECRET ADMIRER
        case 26:
          return (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-200 space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {['💝', '🌹', '🧸', '🌠', '🎀'].map((c) => (
                    <button key={c} type="button" onClick={() => setAdmirerCard(c)} className={`p-2 rounded-xl border cursor-pointer ${admirerCard === c ? 'bg-rose-200 border-rose-400' : 'bg-white border-rose-200'}`}>{c}</button>
                  ))}
                </div>
                <input type="text" value={admirerTo} onChange={(e) => setAdmirerTo(e.target.value)} placeholder="Gửi tới..." className="w-full h-9 px-3 rounded-xl border border-rose-300 bg-white text-xs font-bold" />
                <textarea rows={2} value={admirerText} onChange={(e) => setAdmirerText(e.target.value)} placeholder="Viết lời nhắn bí mật dễ thương..." className="w-full p-2.5 rounded-xl border border-rose-300 bg-white text-xs font-medium" />
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={admirerAnon} onChange={(e) => setAdmirerAnon(e.target.checked)} />
                    <span>Gửi ẩn danh</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!admirerText.trim()) return;
                      writeGgaiSweetWorldState((prev) => ({
                        ...prev,
                        secretMessages: [{ id: `sm-${Date.now()}`, cardEmoji: admirerCard, to: admirerTo || 'Bạn GGAI', text: admirerText.trim(), anonymous: admirerAnon }, ...prev.secretMessages].slice(0, 20),
                      }));
                      setAdmirerText('');
                      onReward({ currencies: { loveHearts: 45, sweetCoins: 50 }, toast: '💝 Đã gửi lời nhắn bí mật!' });
                    }}
                    className="min-h-[38px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                  >
                    💌 Gửi Thư Bí Mật
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {state.secretMessages.slice(0, 4).map((m) => (
                  <div key={m.id} className="p-2.5 rounded-xl bg-white border border-rose-200 text-xs">
                    <strong>{m.cardEmoji} Gửi {m.to}:</strong> {m.text} <span className="text-rose-600">({m.anonymous ? 'Ẩn danh' : 'Công khai'})</span>
                  </div>
                ))}
              </div>
            </div>
          );

        // 27. MATCHING DAY
        case 27: {
          const allInterests = ['Anime', 'Game', 'Chatbot', 'Sáng Tạo Nhân Vật', 'Viết Truyện', 'Fantasy'];
          return (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {allInterests.map((tag) => {
                  const active = state.matchedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          matchedTags: active ? prev.matchedTags.filter((t) => t !== tag) : [...prev.matchedTags, tag],
                        }));
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        active ? 'bg-pink-200 border-pink-400 text-slate-900' : 'bg-white border-pink-200 text-slate-700'
                      }`}
                    >
                      {active ? '💖 ' : '+ '} {tag}
                    </button>
                  );
                })}
              </div>
              <div className="p-4 rounded-2xl bg-pink-50 border border-pink-200 space-y-2">
                <div className="text-xs font-extrabold text-pink-800">✨ Hồ sơ cùng gu sở thích ({state.matchedTags.join(', ')}):</div>
                {safeCharacters.slice(0, 2).map((ch) => (
                  <div key={ch.id} className="p-2.5 rounded-xl bg-white border border-pink-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{ch.emoji || '🌟'} {ch.name} · {ch.genre || 'Sweet World'}</span>
                    <button
                      type="button"
                      onClick={() => onReward({ currencies: { loveHearts: 40, starPoints: 30 }, statDelta: { chatbotInteractions: 1 }, toast: `🤝 Đã kết nối tình bạn cùng ${ch.name}!` })}
                      className="px-3 py-1 rounded-full bakery-btn-primary text-[11px] font-extrabold cursor-pointer"
                    >
                      Kết Nối 🤝
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        // 28. FRIENDSHIP CARD
        case 28:
          return (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {['Sinh Nhật', 'Tình Bạn', 'Cảm Ơn', 'Chúc Mừng', 'Lễ Hội'].map((oc) => (
                    <button key={oc} type="button" onClick={() => setFcOccasion(oc)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${fcOccasion === oc ? 'bg-amber-200 border-amber-400' : 'bg-white border-amber-200'}`}>{oc}</button>
                  ))}
                  {['🌸', '🎂', '🎀', '💖'].map((st) => (
                    <button key={st} type="button" onClick={() => setFcSticker(st)} className={`p-1.5 rounded-lg border cursor-pointer ${fcSticker === st ? 'bg-pink-200 border-pink-400' : 'bg-white border-pink-200'}`}>{st}</button>
                  ))}
                </div>
                <input type="text" value={fcRecipient} onChange={(e) => setFcRecipient(e.target.value)} className="w-full h-9 px-3 rounded-xl border border-amber-300 bg-white text-xs font-bold" />
                <textarea rows={2} value={fcMsg} onChange={(e) => setFcMsg(e.target.value)} className="w-full p-2.5 rounded-xl border border-amber-300 bg-white text-xs font-medium" />
                <button
                  type="button"
                  onClick={() => {
                    writeGgaiSweetWorldState((prev) => ({
                      ...prev,
                      friendshipCards: [{ id: `fc-${Date.now()}`, occasion: fcOccasion, recipient: fcRecipient, message: fcMsg, sticker: fcSticker, bgTint: '#fef3c7' }, ...prev.friendshipCards].slice(0, 15),
                    }));
                    onReward({ currencies: { loveHearts: 50, sweetCoins: 60 }, toast: `🎀 Đã gửi thiệp ${fcOccasion} tới ${fcRecipient}!` });
                  }}
                  className="min-h-[38px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                >
                  ✉️ Gửi &amp; Lưu Thiệp ({state.friendshipCards.length})
                </button>
              </div>
            </div>
          );

        // 29. COMMUNITY BINGO
        case 29:
          return (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {BINGO_TASKS.map((t) => {
                  const done = state.bingoCheckedIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        if (done) return;
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          bingoCheckedIds: [...prev.bingoCheckedIds, t.id],
                        }));
                        onReward({ currencies: { sweetCoins: 70, luckyTickets: 1, starPoints: 25 }, toast: `🎯 Đánh dấu Bingo: ${t.label}!` });
                      }}
                      className={`p-3 rounded-2xl border-2 text-center text-xs font-bold cursor-pointer ${
                        done ? 'bg-emerald-100 border-emerald-400 text-slate-900' : 'bg-white border-sky-200 text-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      <div>{done ? '✅' : '⬜'}</div>
                      <div className="mt-1">{t.label}</div>
                    </button>
                  );
                })}
              </div>
              <div className="text-xs font-extrabold text-sky-800 font-mono-num">
                Tiến độ Bingo: {state.bingoCheckedIds.length}/{BINGO_TASKS.length} ô
              </div>
            </div>
          );

        // 30. SWEET CONFESSION
        case 30:
          return (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-purple-50 border-2 border-purple-200 space-y-2">
                <div className="flex gap-1.5">
                  {['#fce7f3', '#e0f2fe', '#ede9fe', '#dcfce7'].map((bg) => (
                    <button key={bg} type="button" onClick={() => setConfessionBg(bg)} className="w-7 h-7 rounded-full border-2 border-white shadow-xs cursor-pointer" style={{ backgroundColor: bg }} />
                  ))}
                </div>
                <textarea rows={2} value={confessionDraft} onChange={(e) => setConfessionDraft(e.target.value)} placeholder="Chia sẻ một kỷ niệm vui hoặc lời tâm sự ngọt ngào..." className="w-full p-2.5 rounded-xl border border-purple-300 bg-white text-xs font-medium" />
                <button
                  type="button"
                  onClick={() => {
                    if (!confessionDraft.trim()) return;
                    writeGgaiSweetWorldState((prev) => ({
                      ...prev,
                      confessions: [{ id: `cf-${Date.now()}`, themeBg: confessionBg, text: confessionDraft.trim(), reactions: 1, createdAt: todayKey }, ...prev.confessions].slice(0, 20),
                    }));
                    setConfessionDraft('');
                    onReward({ currencies: { loveHearts: 45, sweetCoins: 55 }, toast: '☁️ Đã đăng bài tâm sự ngọt ngào!' });
                  }}
                  className="min-h-[38px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                >
                  ☁️ Đăng Tâm Sự
                </button>
              </div>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {state.confessions.slice(0, 4).map((post) => (
                  <div key={post.id} className="p-3 rounded-2xl border border-pink-200 flex items-center justify-between gap-2" style={{ backgroundColor: post.themeBg }}>
                    <p className="text-xs font-semibold text-slate-900">{post.text}</p>
                    <button
                      type="button"
                      onClick={() => {
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          confessions: prev.confessions.map((p) => p.id === post.id ? { ...p, reactions: p.reactions + 1 } : p),
                        }));
                        bakeryAudio.playChime(740);
                      }}
                      className="px-2.5 py-1 rounded-full bg-white border border-pink-300 text-[11px] font-bold cursor-pointer shrink-0"
                    >
                      💖 {post.reactions}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );

        // 31. CHATBOT BLIND DATE
        case 31:
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {['Fantasy Edition', 'Romance Edition', 'Historical Edition', 'School Life Edition', 'Mystery Edition'].map((ed) => (
                  <button key={ed} type="button" onClick={() => setBlindDateEdition(ed)} className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer ${blindDateEdition === ed ? 'bg-rose-200 border-rose-400' : 'bg-white border-rose-200'}`}>{ed}</button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const picked = safeCharacters[Math.floor(Math.random() * safeCharacters.length)];
                  setBlindDateChar(picked);
                  onReward({ currencies: { loveHearts: 50, starPoints: 35 }, statDelta: { chatbotInteractions: 1 }, toast: `🌹 Mở thư Blind Date gặp ${picked.name}!` });
                }}
                className="w-full min-h-[44px] rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
              >
                🌹 Mở Phong Bì Cuộc Hẹn ({blindDateEdition})
              </button>
              {blindDateChar && (
                <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 space-y-1">
                  <div className="font-display font-bold text-base text-slate-900">
                    {blindDateChar.emoji || '🌹'} {blindDateChar.name}
                  </div>
                  <div className="text-xs font-bold text-rose-700">{blindDateChar.genre} · {blindDateChar.occupation || 'Bạn đồng hành'}</div>
                  <p className="text-xs text-slate-700">{blindDateChar.description || 'Một cuộc gặp gỡ dịu dàng dưới ánh hoàng hôn.'}</p>
                </div>
              )}
            </div>
          );

        // 32. WHO IS MY SOULMATE?
        case 32:
          return (
            <div className="space-y-3">
              <div className="text-xs font-extrabold text-slate-800">Chọn phong cách nhân vật bạn thích nhất:</div>
              <div className="flex flex-wrap gap-1.5">
                {['Ngọt ngào & Dịu dàng', 'Lạnh lùng Bí ẩn', 'Vui vẻ Năng động', 'Cổ trang / Fantasy'].map((opt) => (
                  <button key={opt} type="button" onClick={() => setSoulmateAnswer(opt)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${soulmateAnswer === opt ? 'bg-purple-200 border-purple-400' : 'bg-white border-purple-200'}`}>{opt}</button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const idx = soulmateAnswer.length % safeCharacters.length;
                  const match = safeCharacters[idx];
                  setSoulmateMatch(match);
                  onReward({ currencies: { loveHearts: 55, starPoints: 45 }, statDelta: { chatbotInteractions: 1 }, toast: `✨ Tìm ra Soulmate GGAI: ${match.name}!` });
                }}
                className="min-h-[42px] px-5 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
              >
                ✨ Phân Tích Soulmate Phù Hợp
              </button>
              {soulmateMatch && (
                <div className="p-4 rounded-2xl bg-purple-50 border-2 border-purple-300 space-y-1">
                  <div className="text-xs font-extrabold text-purple-800">CHÂN ÁI CỦA BẠN ({soulmateAnswer}):</div>
                  <div className="font-display font-bold text-base text-slate-900">{soulmateMatch.emoji || '✨'} {soulmateMatch.name}</div>
                  <p className="text-xs text-slate-700">{soulmateMatch.description}</p>
                </div>
              )}
            </div>
          );

        // 33. CHARACTER QUIZ
        case 33: {
          const ch = safeCharacters[0];
          const options = [ch.occupation || 'Nghệ sĩ / Chủ tiệm bánh', 'Phi hành gia sao Hỏa', 'Thuyền trưởng hải tặc'];
          return (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-2">
                <div className="font-display font-bold text-sm text-slate-900">
                  🔮 Giải Mã Hồ Sơ: “{ch.emoji || '✨'} {ch.name}” có vai trò / nghề nghiệp gì?
                </div>
                {options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setCharQuizChoice(idx);
                      if (idx === 0) {
                        onReward({ currencies: { starPoints: 70, sweetCoins: 65 }, statDelta: { chatbotInteractions: 1 }, toast: `🔮 Chuẩn xác về hồ sơ của ${ch.name}!` });
                      }
                    }}
                    className={`w-full p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                      charQuizChoice === null
                        ? 'bg-white border-sky-200'
                        : idx === 0
                          ? 'bg-emerald-200 border-emerald-500'
                          : 'bg-rose-100 border-rose-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          );
        }

        // 34. CHATBOT COLLECTION
        case 34:
          return (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  const pick = safeCharacters[Math.floor(Math.random() * safeCharacters.length)];
                  writeGgaiSweetWorldState((prev) => ({
                    ...prev,
                    chatbotCardIds: prev.chatbotCardIds.includes(pick.id) ? prev.chatbotCardIds : [...prev.chatbotCardIds, pick.id],
                  }));
                  onReward({ currencies: { starPoints: 50, luckyTickets: 1 }, statDelta: { chatbotInteractions: 1 }, toast: `🎴 Mở thẻ nhân vật ${pick.name}!` });
                }}
                className="min-h-[40px] px-4 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
              >
                🎴 Rút Thẻ Nhân Vật Mới ({state.chatbotCardIds.length}/{safeCharacters.length})
              </button>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {safeCharacters.slice(0, 6).map((ch, idx) => {
                  const collected = state.chatbotCardIds.includes(ch.id);
                  const tier = idx === 0 ? 'Legendary' : idx < 3 ? 'Epic' : 'Rare';
                  return (
                    <div key={ch.id} className={`p-3 rounded-2xl border-2 text-center space-y-1 ${collected ? 'bg-pink-50 border-pink-400' : 'bg-white border-slate-200 opacity-75'}`}>
                      <div className="text-2xl">{ch.emoji || '✨'}</div>
                      <div className="text-xs font-extrabold text-slate-900 truncate">{ch.name}</div>
                      <div className="text-[10px] font-bold text-purple-700">{tier} · {collected ? '✓ Đã sưu tầm' : 'Chưa mở'}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          );

        // 35. DAILY CHARACTER
        case 35: {
          const spotlight = safeCharacters[new Date().getDate() % safeCharacters.length];
          const claimed = state.dailyCharacterClaimedDate === todayKey;
          return (
            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 space-y-2.5 text-center">
              <div className="text-4xl">{spotlight.emoji || '🌟'}</div>
              <div className="text-xs font-extrabold text-amber-800">🌟 NHÂN VẬT NỔI BẬT HÔM NAY</div>
              <h4 className="font-display font-bold text-lg text-slate-900">{spotlight.name}</h4>
              <p className="text-xs text-slate-700">{spotlight.description || 'Một nhân vật rạng rỡ luôn sẵn lòng trò chuyện cùng bạn.'}</p>
              <button
                type="button"
                disabled={claimed}
                onClick={() => {
                  writeGgaiSweetWorldState((prev) => ({ ...prev, dailyCharacterClaimedDate: todayKey }));
                  onReward({ currencies: { starPoints: 60, loveHearts: 40 }, statDelta: { chatbotInteractions: 1 }, toast: `🌟 Đã điểm danh Nhân Vật Của Ngày (${spotlight.name})!` });
                }}
                className="min-h-[40px] px-5 rounded-full bakery-btn-primary text-xs font-extrabold disabled:opacity-50 cursor-pointer"
              >
                {claimed ? '✓ Đã Nhận Thưởng Hôm Nay' : '💖 Khám Phá & Nhận Thưởng'}
              </button>
            </div>
          );
        }

        // 36–40. SEASONAL EVENTS
        case 36:
        case 37:
        case 38:
        case 39:
        case 40: {
          const eventConfigs: Record<number, { itemName: string; emoji: string; key: keyof GgaiSweetWorldState['seasonalCounts']; bg: string; actionLabel: string }> = {
            36: { itemName: 'Cánh Hoa Anh Đào', emoji: '🌸', key: 'springPetals', bg: 'bg-pink-50 border-pink-300', actionLabel: 'Thu Thập Cánh Hoa' },
            37: { itemName: 'Vỏ Sò Đại Dương', emoji: '🐚', key: 'summerShells', bg: 'bg-sky-50 border-sky-300', actionLabel: 'Nhặt Vỏ Sò Bãi Biển' },
            38: { itemName: 'Lá Phong Mùa Thu', emoji: '🍁', key: 'autumnLeaves', bg: 'bg-orange-50 border-orange-300', actionLabel: 'Gom Lá Phong & Viết Lưu Bút' },
            39: { itemName: 'Bông Tuyết Pha Lê', emoji: '❄️', key: 'winterSnowflakes', bg: 'bg-blue-50 border-blue-300', actionLabel: 'Hứng Tuyết & Trang Trí Cây Thông' },
            40: { itemName: 'Bóng Bay Sinh Nhật', emoji: '🎈', key: 'birthdayBalloons', bg: 'bg-rose-50 border-rose-300', actionLabel: 'Thổi Nến & Thu Thập Bóng Bay' },
          };
          const cfg = eventConfigs[game.number];
          const count = state.seasonalCounts[cfg.key];
          return (
            <div className={`p-5 rounded-2xl border-2 ${cfg.bg} text-center space-y-3`}>
              <div className="text-5xl">{cfg.emoji}</div>
              <div className="text-sm font-extrabold text-slate-900 font-mono-num">
                {cfg.itemName} đã thu thập: {count} · Event Points: {state.wallet.eventPoints} 🌸
              </div>
              <button
                type="button"
                onClick={() => {
                  writeGgaiSweetWorldState((prev) => ({
                    ...prev,
                    seasonalCounts: { ...prev.seasonalCounts, [cfg.key]: (prev.seasonalCounts[cfg.key] || 0) + 1 },
                  }));
                  onReward({ currencies: { eventPoints: 35, sweetCoins: 60 }, toast: `${cfg.emoji} +1 ${cfg.itemName} & +35 Event Points!` });
                }}
                className="min-h-[44px] px-5 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
              >
                {cfg.emoji} {cfg.actionLabel}
              </button>
            </div>
          );
        }

        // 41. STICKER ALBUM
        case 41: {
          const allStickers = [
            { id: 'st-cat', name: 'Mèo Trắng', emoji: '🐱', cat: 'Animals' },
            { id: 'st-strawberry', name: 'Dâu Tây', emoji: '🍓', cat: 'Sweets' },
            { id: 'st-rose', name: 'Hoa Hồng', emoji: '🌹', cat: 'Flowers' },
            { id: 'st-unicorn', name: 'Kỳ Lân', emoji: '🦄', cat: 'Fantasy' },
            { id: 'st-saturn', name: 'Hành Tinh Tím', emoji: '🪐', cat: 'Galaxy' },
            { id: 'st-sakura', name: 'Anh Đào', emoji: '🌸', cat: 'Seasonal' },
          ];
          return (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {allStickers.map((st) => {
                const owned = state.unlockedStickerIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      if (owned) return;
                      writeGgaiSweetWorldState((prev) => ({
                        ...prev,
                        unlockedStickerIds: [...prev.unlockedStickerIds, st.id],
                      }));
                      onReward({ currencies: { sweetCoins: 75, starPoints: 35 }, toast: `🏷️ Đã dán Sticker ${st.name} vào Album!` });
                    }}
                    className={`p-3 rounded-2xl border-2 text-center space-y-1 cursor-pointer ${
                      owned ? 'bg-pink-50 border-pink-300' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="text-3xl">{st.emoji}</div>
                    <div className="text-xs font-extrabold text-slate-900">{st.name}</div>
                    <div className="text-[10px] font-bold text-slate-600">{st.cat} · {owned ? '✓ Đã có' : 'Bấm thu thập'}</div>
                  </button>
                );
              })}
            </div>
          );
        }

        // 42. POSTCARD WORLD
        case 42: {
          const cards = [
            { id: 'pc-bakery', name: 'Thị Trấn Bánh Ngọt', emoji: '🥐', world: 'Dream Cities' },
            { id: 'pc-flower', name: 'Cánh Đồng Tulip', emoji: '🌷', world: 'Fantasy World' },
            { id: 'pc-beach', name: 'Vịnh San Hô Xanh', emoji: '🏖️', world: 'Summer Travel' },
            { id: 'pc-castle', name: 'Lâu Đài Ánh Sao', emoji: '🏰', world: 'Magical Kingdom' },
          ];
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {cards.map((pc) => {
                const unlocked = state.unlockedPostcardIds.includes(pc.id);
                return (
                  <button
                    key={pc.id}
                    type="button"
                    onClick={() => {
                      if (unlocked) return;
                      writeGgaiSweetWorldState((prev) => ({
                        ...prev,
                        unlockedPostcardIds: [...prev.unlockedPostcardIds, pc.id],
                      }));
                      onReward({ currencies: { starPoints: 50, loveHearts: 30 }, toast: `🏜️ Đã mở khóa Bưu Thiếp ${pc.name}!` });
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer ${
                      unlocked ? 'bg-sky-50 border-sky-300' : 'bg-white border-slate-200'
                    }`}
                  >
                    <span className="text-3xl">{pc.emoji}</span>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">{pc.name}</div>
                      <div className="text-[10px] font-bold text-sky-700">{pc.world} · {unlocked ? '✓ Đã sưu tầm' : 'Chạm mở bưu thiếp'}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          );
        }

        // 43. ACHIEVEMENT HUNTER
        case 43:
          return (
            <div className="space-y-2.5">
              {GGAI_ACHIEVEMENTS.map((ach) => {
                const cur = getAchievementProgress(state, ach.metric);
                const done = cur >= ach.target;
                const claimed = state.claimedAchievementIds.includes(ach.id);
                return (
                  <div key={ach.id} className="p-3 rounded-2xl border-2 border-amber-200 bg-amber-50/70 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0">{ach.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900">
                          {ach.title} ({ach.tier}) · <span className="font-mono-num">{Math.min(cur, ach.target)}/{ach.target}</span>
                        </div>
                        <div className="text-[11px] font-medium text-slate-700 truncate">{ach.desc}</div>
                      </div>
                    </div>
                    {claimed ? (
                      <span className="text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Đã nhận
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!done}
                        onClick={() => {
                          writeGgaiSweetWorldState((prev) => ({
                            ...prev,
                            claimedAchievementIds: [...prev.claimedAchievementIds, ach.id],
                          }));
                          onReward({ currencies: { sweetCoins: ach.rewardCoins, starPoints: ach.rewardStars }, toast: `🏅 Nhận thành tựu ${ach.title}!` });
                        }}
                        className="min-h-[36px] px-3 rounded-xl bakery-btn-primary text-xs font-extrabold disabled:opacity-45 cursor-pointer shrink-0"
                      >
                        {done ? 'Nhận Thưởng' : 'Đang tiến hành'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );

        // 44. TREASURE HUNT
        case 44: {
          const spots = [
            { id: 'tr-key', name: 'Chìa Khóa Vàng', emoji: '🗝️', spot: 'Gốc cây anh đào' },
            { id: 'tr-star', name: 'Ngôi Sao Bạc', emoji: '⭐', spot: 'Đài phun nước pastel' },
            { id: 'tr-gem', name: 'Viên Kim Cương Hồng', emoji: '💎', spot: 'Quầy bánh kẹo mây' },
            { id: 'tr-map', name: 'Mảnh Bản Đồ Cổ', emoji: '📜', spot: 'Cầu vồng phía tây' },
          ];
          const allFound = state.treasureFoundIds.length >= spots.length;
          return (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                {spots.map((sp) => {
                  const found = state.treasureFoundIds.includes(sp.id);
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => {
                        if (found) return;
                        writeGgaiSweetWorldState((prev) => ({
                          ...prev,
                          treasureFoundIds: [...prev.treasureFoundIds, sp.id],
                        }));
                        onReward({ currencies: { sweetCoins: 55 }, toast: `🗺️ Tìm thấy ${sp.emoji} ${sp.name}!` });
                      }}
                      className={`p-3 rounded-2xl border-2 text-left space-y-1 cursor-pointer ${
                        found ? 'bg-emerald-100 border-emerald-400' : 'bg-white border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <div className="text-2xl">{found ? sp.emoji : '✨🔍'}</div>
                      <div className="text-xs font-extrabold text-slate-900">{sp.spot}</div>
                      <div className="text-[10px] font-bold text-emerald-700">{found ? `✓ Đã nhặt ${sp.name}` : 'Chạm tìm kiếm'}</div>
                    </button>
                  );
                })}
              </div>
              {allFound && (
                <button
                  type="button"
                  onClick={() => {
                    writeGgaiSweetWorldState((prev) => ({
                      ...prev,
                      treasureFoundIds: [],
                      treasureChestsOpened: prev.treasureChestsOpened + 1,
                    }));
                    onReward({ currencies: { sweetCoins: 300, luckyTickets: 2 }, toast: '💰 Đã mở Rương Kho Báu Cuối Cùng (+300 Coins, +2 Tickets)!' });
                  }}
                  className="w-full min-h-[44px] rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
                >
                  👑 Mở Rương Kho Báu Cuối Cùng! (Đã mở: {state.treasureChestsOpened})
                </button>
              )}
            </div>
          );
        }

        // 45. SWEET COLLECTION EXHIBITION
        case 45:
        default: {
          const totalOwned =
            state.luckyBearIds.length +
            state.candyIds.length +
            state.bunnyIds.length +
            state.flowerIds.length +
            state.pets.length +
            state.savedTeddies.length +
            state.savedCakes.length +
            state.unlockedStickerIds.length +
            state.unlockedPostcardIds.length +
            state.ownedShopItemIds.length;
          return (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-purple-50 border-2 border-purple-200 text-center space-y-1">
                <div className="text-3xl">🏛️</div>
                <div className="font-display font-bold text-base text-slate-900">
                  Phòng Triển Lãm Bộ Sưu Tập Ngọt Ngào
                </div>
                <div className="text-xs font-extrabold text-purple-800 font-mono-num">
                  Tổng hiện vật đã sưu tầm: {totalOwned} món quý hiếm
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 font-bold">🧸 Gấu bông: {state.luckyBearIds.length + state.savedTeddies.length}</div>
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 font-bold">🐾 Thú cưng: {state.pets.length}</div>
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 font-bold">🍬 Kẹo máy: {state.candyIds.length}</div>
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 font-bold">🌷 Hoa vườn: {state.flowerIds.length}</div>
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 font-bold">🎂 Bánh kem: {state.savedCakes.length}</div>
                <div className="p-2.5 rounded-xl bg-white border border-pink-200 font-bold">🛍️ Shop Items: {state.ownedShopItemIds.length}/{GGAI_SWEET_SHOP_ITEMS.length}</div>
              </div>
            </div>
          );
        }
      }
    };

    return (
      <div
        className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/50"
        role="dialog"
        aria-modal="true"
        aria-label={game.titleVi}
        onClick={onClose}
      >
        <div
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border-2 border-pink-300 bg-[#fffaf7] tbgm-permanent-black p-5 sm:p-6 space-y-4 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-pink-200">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 rounded-2xl border-2 border-pink-300 flex items-center justify-center text-2xl shrink-0"
                style={{ backgroundColor: game.accentBg }}
              >
                {game.emoji}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-pink-700 font-mono-num">
                  #{game.code} · {game.titleEn}
                </div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 truncate">
                  {game.titleVi}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-pink-100 hover:bg-pink-200 border border-pink-300 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Đóng minigame"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs font-medium text-slate-700 leading-relaxed">{game.shortDesc}</p>

          {/* Interactive Game Stage */}
          {renderGameContent()}

          {resultBanner && (
            <div className="p-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-xs font-extrabold text-emerald-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{resultBanner}</span>
            </div>
          )}

          {/* Mini Wallet Strip inside Modal */}
          <div className="pt-3 border-t border-pink-200 flex flex-wrap items-center gap-2 text-[11px] font-extrabold font-mono-num text-slate-800">
            {(Object.keys(GGAI_CURRENCIES) as GgaiCurrencyKind[]).map((ck) => {
              const meta = GGAI_CURRENCIES[ck];
              return (
                <span
                  key={ck}
                  className="px-2.5 py-1 rounded-xl border"
                  style={{ backgroundColor: meta.bgHex, borderColor: meta.borderHex }}
                >
                  {meta.emoji} {state.wallet[ck].toLocaleString('vi-VN')} {meta.shortName}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);
