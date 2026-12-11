import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Heart,
  Lock,
  Play,
  Plus,
  Search,
  Sparkles,
  Unlock,
} from 'lucide-react';
import {
  AROMA_SCENTS,
  DREAM_SYMBOLS_LIST,
  MIDNIGHT_QA_CARDS,
  MOOD_CANDY_OPTIONS,
  OWNER_50_CATEGORIES,
  OWNER_50_FEATURES,
  PRESSED_FLOWER_TYPES,
  WHISPER_VOUCHERS_POOL,
  WRITING_WHEEL_PROMPTS,
  type Owner50CategoryId,
  type Owner50ToolKind,
} from '../data/ownerPrivate50IdeasData';
import type { Character } from '../types';
import { bakeryAudio } from '../utils/helpers';
import { triggerSweetHarvestEffect } from '../utils/confetti';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../utils/appSync';

export const OWNER_50_HUB_STORAGE_KEY = 'tbgm_owner_50_hub_v1';

interface TimeCapsuleItem {
  id: string;
  title: string;
  message: string;
  unlockDate: string;
  createdAt: number;
}

interface KeepsakeItem {
  id: string;
  emoji: string;
  name: string;
  note: string;
}

interface MoodCandyEntry {
  id: string;
  label: string;
  emoji: string;
  colorHex: string;
  dateLabel: string;
}

interface CorkNote {
  id: string;
  text: string;
  colorClass: string;
}

interface BucketItem {
  id: string;
  text: string;
  done: boolean;
}

interface Owner50HubState {
  completedIds: Owner50ToolKind[];
  pinCode: string;
  pinUnlocked: boolean;
  capsules: TimeCapsuleItem[];
  keepsakes: KeepsakeItem[];
  pressedFlowers: Array<{ id: string; name: string; emoji: string; date: string }>;
  voiceWhispers: Array<{ id: string; text: string; date: string }>;
  polaroids: Array<{ id: string; caption: string; avatar?: string; emoji: string }>;
  anniversaries: Array<{ id: string; title: string; dateStr: string }>;
  uvSecretText: string;
  futureLetters: Array<{ id: string; text: string; sentAt: string }>;
  pinnedQuotes: string[];
  rainLevel: number;
  fireWarmth: number;
  moodJar: MoodCandyEntry[];
  wishesCount: number;
  aromaId: string;
  koiRipples: number;
  companionCharId: string;
  companionGiftClaimedToday: boolean;
  qaAnswers: Array<{ q: string; a: string }>;
  petAffection: number;
  soulNotes: Record<string, string>;
  candlesLit: boolean;
  dreamLogs: Array<{ symbol: string; note: string; omen: string }>;
  weeklyDates: Array<{ day: string; plan: string; done: boolean }>;
  activeWashi: string;
  stampedIcons: string[];
  corkNotes: CorkNote[];
  customFontTitle: string;
  customInkStyle: 'gold' | 'rainbow' | 'rose';
  activeFrameStyle: string;
  miniCake: { base: string; cream: string; topping: string };
  stringLightStyle: string;
  bucketList: BucketItem[];
  habits: Array<{ id: string; label: string; done: boolean }>;
  gratitudeNotes: string[];
  selfPromises: Array<{ id: string; text: string; stamped: boolean }>;
}

const DEFAULT_WEEKLY_DATES = [
  { day: 'Thứ 2', plan: 'Uống trà hoa hồng đọc truyện', done: false },
  { day: 'Thứ 3', plan: 'Nướng bánh macaron dâu tây', done: false },
  { day: 'Thứ 4', plan: 'Nghe nhạc mưa & viết lưu bút', done: false },
  { day: 'Thứ 5', plan: 'Đi dạo vườn kẹo bông pastel', done: false },
  { day: 'Thứ 6', plan: 'Chụp ảnh Polaroid kỷ niệm', done: false },
  { day: 'Thứ 7', plan: 'Tiệc trà chiều cùng linh thú', done: false },
  { day: 'Chủ Nhật', plan: 'Ngắm sao băng lúc 00:00', done: false },
];

const DEFAULT_STATE: Owner50HubState = {
  completedIds: [],
  pinCode: '1012',
  pinUnlocked: false,
  capsules: [
    {
      id: 'cap-1',
      title: 'Thư Gửi Chủ Tiệm Tháng Sau',
      message: 'Mong tháng tới mọi dự án và câu chuyện đều nở hoa ngọt ngào!',
      unlockDate: '2026-12-31',
      createdAt: Date.now(),
    },
  ],
  keepsakes: [
    { id: 'ks-1', emoji: '🫖', name: 'Tách Trà Hoa Hồng Đầu Tiên', note: 'Ngày mở Tiệm Bánh Giấc Mơ' },
    { id: 'ks-2', emoji: '🎀', name: 'Ruy-băng Kuromi Tím', note: 'Món quà nhỏ giữ làm kỷ niệm' },
  ],
  pressedFlowers: [{ id: 'pf-1', name: 'Hoa Anh Đào Phấn', emoji: '🌸', date: 'Hôm nay' }],
  voiceWhispers: [{ id: 'vw-1', text: 'Chủ Tiệm vất vả rồi, hôm nay nhớ ngủ sớm nha ♡', date: '00:00' }],
  polaroids: [{ id: 'pol-1', caption: 'Khoảnh khắc ấm áp trong Tiệm Bánh', emoji: '🧁' }],
  anniversaries: [
    { id: 'ann-1', title: 'Sinh Nhật Chủ Tiệm', dateStr: '2027-10-12' },
    { id: 'ann-2', title: 'Đêm Giáng Sinh Ngọt Ngào', dateStr: '2026-12-25' },
  ],
  uvSecretText: 'Bí mật nhỏ: Chủ Tiệm là người dịu dàng nhất thế giới này!',
  futureLetters: [{ id: 'fl-1', text: 'Gửi bản thân của 30 ngày tới: Luôn giữ nụ cười thật tươi nhé!', sentAt: 'Hôm nay' }],
  pinnedQuotes: [
    '“Nơi những giấc mơ được nướng thành câu chuyện.”',
    '“Mỗi trang viết đều là một viên kẹo ngọt lưu giữ thời gian.”',
  ],
  rainLevel: 50,
  fireWarmth: 75,
  moodJar: [
    { id: 'mj-1', label: 'Rạng Rỡ', emoji: '🍓', colorHex: '#fb7185', dateLabel: 'Ngày 1' },
    { id: 'mj-2', label: 'Bình Yên', emoji: '🩵', colorHex: '#38bdf8', dateLabel: 'Ngày 2' },
    { id: 'mj-3', label: 'Mơ Mộng', emoji: '🪻', colorHex: '#c084fc', dateLabel: 'Ngày 3' },
  ],
  wishesCount: 3,
  aromaId: 'vanilla',
  koiRipples: 0,
  companionCharId: '',
  companionGiftClaimedToday: false,
  qaAnswers: [],
  petAffection: 5,
  soulNotes: {},
  candlesLit: false,
  dreamLogs: [],
  weeklyDates: DEFAULT_WEEKLY_DATES,
  activeWashi: '🎀 Caro Hồng Phấn',
  stampedIcons: ['🐾', '💖', '👑'],
  corkNotes: [
    { id: 'cn-1', text: 'Nhớ uống nước ấm khi thức khuya!', colorClass: 'bg-amber-100 border-amber-300' },
    { id: 'cn-2', text: 'Thêm tình tiết siêu ngọt cho chap mới ♡', colorClass: 'bg-rose-100 border-rose-300' },
  ],
  customFontTitle: 'Nhật Ký Ánh Sao Chủ Tiệm',
  customInkStyle: 'rose',
  activeFrameStyle: '✨ Viền Sao Lấp Lánh',
  miniCake: { base: 'Bông Lan Vani', cream: 'Kem Dâu Phấn', topping: '🍓 Dâu Tươi & Nơ' },
  stringLightStyle: '🌟 Đèn Sao Vàng Ấm',
  bucketList: [
    { id: 'bl-1', text: 'Hoàn thành bộ sưu tập nhân vật trong mơ', done: true },
    { id: 'bl-2', text: 'Viết trọn bộ truyện ngọt ngào lúc nửa đêm', done: false },
  ],
  habits: [
    { id: 'hb-1', label: 'Uống đủ 2L nước', done: true },
    { id: 'hb-2', label: 'Viết vài dòng nhật ký', done: false },
    { id: 'hb-3', label: 'Ngủ trước 01:00 sáng', done: false },
  ],
  gratitudeNotes: ['Cảm ơn một tách trà ấm giữa ngày bận rộn ♡'],
  selfPromises: [{ id: 'sp-1', text: 'Luôn dịu dàng với chính bản thân mình', stamped: true }],
};

function loadOwner50State(): Owner50HubState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(OWNER_50_HUB_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<Owner50HubState>) };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface OwnerPrivate50HubPanelProps {
  characters: Character[];
  onReward: (dream: number, exp: number, label: string) => void;
  onApplyIdeaToDiary?: (text: string) => void;
}

export const OwnerPrivate50HubPanel: React.FC<OwnerPrivate50HubPanelProps> = ({
  characters,
  onReward,
  onApplyIdeaToDiary,
}) => {
  const [state, setState] = useState<Owner50HubState>(() => loadOwner50State());
  const [activeCat, setActiveCat] = useState<Owner50CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTool, setActiveTool] = useState<Owner50ToolKind>('time-capsule');

  // Local transient inputs for tools
  const [capTitle, setCapTitle] = useState('');
  const [capMsg, setCapMsg] = useState('');
  const [capDate, setCapDate] = useState('2027-01-01');
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinStatus, setPinStatus] = useState('');
  const [uvLightOn, setUvLightOn] = useState(false);
  const [uvInput, setUvInput] = useState('');
  const [keepsakeInput, setKeepsakeInput] = useState('');
  const [voiceInput, setVoiceInput] = useState('');
  const [quoteInput, setQuoteInput] = useState('');
  const [futureInput, setFutureInput] = useState('');
  const [corkInput, setCorkInput] = useState('');
  const [bucketInput, setBucketInput] = useState('');
  const [gratitudeInput, setGratitudeInput] = useState('');
  const [promiseInput, setPromiseInput] = useState('');
  const [qaIndex, setQaIndex] = useState(0);
  const [qaInput, setQaInput] = useState('');
  const [writingDraft, setWritingDraft] = useState('');
  const [wheelPrompt, setWheelPrompt] = useState(WRITING_WHEEL_PROMPTS[0]);
  const [whisperVoucher, setWhisperVoucher] = useState(WHISPER_VOUCHERS_POOL[0]);
  const [pomoSec, setPomoSec] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [sheepCount, setSheepCount] = useState(0);
  const [goodnightDim, setGoodnightDim] = useState(false);
  const [puzzleOrder, setPuzzleOrder] = useState<number[]>([2, 0, 3, 1]);
  const [selectedPuzzleIdx, setSelectedPuzzleIdx] = useState<number | null>(null);
  const [postcardText, setPostcardText] = useState('Chúc Chủ Tiệm một ngày thật dịu ngọt & bình yên ♡');
  const [soundPlaying, setSoundPlaying] = useState(false);
  const postcardCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(OWNER_50_HUB_STORAGE_KEY, JSON.stringify(state));
      notifyLocalModuleMutated(OWNER_50_HUB_STORAGE_KEY);
    } catch {
      // Ignore storage limits
    }
  }, [state]);

  useEffect(() => {
    const sync = () => setState(loadOwner50State());
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, sync);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!pomoRunning) return;
    const id = window.setInterval(() => {
      setPomoSec((s) => {
        if (s <= 1) {
          setPomoRunning(false);
          bakeryAudio.playBakeryBell('mission');
          triggerSweetHarvestEffect({ emojis: ['⏲️', '🍓', '✨'] });
          return 25 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [pomoRunning]);

  const markFeatureExperienced = (featureId: Owner50ToolKind) => {
    const meta = OWNER_50_FEATURES.find((f) => f.id === featureId);
    if (!meta) return;
    const firstTime = !state.completedIds.includes(featureId);
    if (firstTime) {
      setState((prev) => ({
        ...prev,
        completedIds: Array.from(new Set([...prev.completedIds, featureId])),
      }));
      onReward(meta.rewardDream, meta.rewardExp, `${meta.emoji} ${meta.title}`);
      triggerSweetHarvestEffect({ emojis: [meta.emoji, '✨', '💖'] });
    } else {
      bakeryAudio.playChime(987.77);
    }
  };

  const filteredFeatures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return OWNER_50_FEATURES.filter((item) => {
      if (activeCat !== 'all' && item.category !== activeCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        String(item.num).includes(q)
      );
    });
  }, [activeCat, searchQuery]);

  const activeMeta =
    OWNER_50_FEATURES.find((f) => f.id === activeTool) || OWNER_50_FEATURES[0];

  const activeCompanion = useMemo(
    () =>
      characters.find((c) => c.id === state.companionCharId) ||
      characters[0] ||
      null,
    [characters, state.companionCharId]
  );

  const timeGreeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 11) return 'Chào buổi sáng nắng hồng, Chủ Tiệm! Hôm nay uống trà sữa hay bánh dâu nè?';
    if (h < 17) return 'Buổi chiều êm ả rồi, nghỉ tay ăn chút bánh ngọt cùng em nhé!';
    if (h < 22) return 'Trời tối dần rồi, hãy bật đèn dây vàng và viết vài dòng kỷ niệm nha.';
    return 'Khuya rồi đấy Chủ Tiệm... Em ở đây thức cùng anh, đừng quên đắp chăn ấm nhé ♡';
  }, []);

  const handleDownloadPostcard = () => {
    const canvas = postcardCanvasRef.current || document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, 800, 480);
    grad.addColorStop(0, '#fdf2f8');
    grad.addColorStop(0.5, '#f5f3ff');
    grad.addColorStop(1, '#fffbeb');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 480);

    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 760, 440);

    ctx.fillStyle = '#831843';
    ctx.font = 'bold 28px serif';
    ctx.fillText('♡ Tiệm Bánh Giấc Mơ — Bưu Thiếp Góc Riêng ♡', 60, 86);

    ctx.fillStyle = '#3b0764';
    ctx.font = '22px sans-serif';
    const words = postcardText.split(' ');
    let line = '';
    let y = 175;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 660) {
        ctx.fillText(line, 64, y);
        line = w;
        y += 36;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 64, y);

    ctx.fillStyle = '#9d174d';
    ctx.font = 'italic 18px sans-serif';
    ctx.fillText(
      `Lưu giữ lúc ${new Date().toLocaleDateString('vi-VN')} · ${state.activeWashi}`,
      64,
      415
    );

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `buu-thiep-goc-rieng-${Date.now()}.png`;
    a.click();
    markFeatureExperienced('export-postcard');
  };

  const renderInteractiveWorkspace = () => {
    switch (activeTool) {
      case 'time-capsule':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={capTitle}
                onChange={(e) => setCapTitle(e.target.value)}
                placeholder="Tiêu đề hộp thời gian..."
                className="h-10 px-3 rounded-xl border border-rose-200 bg-white text-xs font-semibold tbgm-permanent-black"
              />
              <input
                type="date"
                value={capDate}
                onChange={(e) => setCapDate(e.target.value)}
                className="h-10 px-3 rounded-xl border border-rose-200 bg-white text-xs font-semibold tbgm-permanent-black"
              />
            </div>
            <textarea
              value={capMsg}
              onChange={(e) => setCapMsg(e.target.value)}
              rows={2}
              placeholder="Lời nhắn niêm phong gửi tương lai..."
              className="w-full p-3 rounded-xl border border-rose-200 bg-white text-xs font-semibold tbgm-permanent-black"
            />
            <button
              type="button"
              onClick={() => {
                if (!capMsg.trim()) return;
                setState((prev) => ({
                  ...prev,
                  capsules: [
                    {
                      id: `cap-${Date.now()}`,
                      title: capTitle.trim() || 'Hộp Thời Gian Bí Mật',
                      message: capMsg.trim(),
                      unlockDate: capDate,
                      createdAt: Date.now(),
                    },
                    ...prev.capsules,
                  ],
                }));
                setCapTitle('');
                setCapMsg('');
                markFeatureExperienced('time-capsule');
              }}
              className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Niêm Phong Hộp Thời Gian
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {state.capsules.map((c) => {
                const isReady = new Date(c.unlockDate).getTime() <= Date.now();
                return (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-white/85 border border-rose-200 text-xs space-y-1 tbgm-permanent-black"
                  >
                    <div className="flex items-center justify-between gap-2 font-extrabold">
                      <span>⏳ {c.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100">
                        Mở: {c.unlockDate}
                      </span>
                    </div>
                    <p className="opacity-85">
                      {isReady ? c.message : '🔒 Đang niêm phong chờ đúng ngày mở khóa...'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'wax-pin-safe':
      case 'secret-drawer':
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                maxLength={6}
                value={pinAttempt}
                onChange={(e) => setPinAttempt(e.target.value)}
                placeholder="Nhập mã PIN (mặc định: 1012)"
                className="h-10 px-3 rounded-xl border border-purple-200 bg-white text-xs font-bold tbgm-permanent-black"
              />
              <button
                type="button"
                onClick={() => {
                  if (pinAttempt === state.pinCode) {
                    setState((p) => ({ ...p, pinUnlocked: true }));
                    setPinStatus('🔓 Đã bung dấu sáp mở két bí mật!');
                    markFeatureExperienced(activeTool);
                  } else {
                    setPinStatus('❌ Sai mã PIN rồi (gợi ý mặc định: 1012).');
                  }
                }}
                className="h-10 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
              >
                {state.pinUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>Mở Khóa Dấu Sáp</span>
              </button>
              {pinAttempt.length >= 4 && (
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, pinCode: pinAttempt, pinUnlocked: true }));
                    setPinStatus(`✨ Đã đổi mã PIN mới thành "${pinAttempt}"!`);
                    markFeatureExperienced(activeTool);
                  }}
                  className="h-10 px-4 rounded-full text-xs font-bold border border-purple-300 bg-white/90 tbgm-permanent-black cursor-pointer"
                >
                  Đặt Làm PIN Mới
                </button>
              )}
            </div>
            {pinStatus && <div className="text-xs font-bold text-purple-800">{pinStatus}</div>}
            {state.pinUnlocked && (
              <div className="p-3 rounded-xl bg-white/90 border border-purple-200 text-xs space-y-1 tbgm-permanent-black">
                <div className="font-extrabold">👑 Khoang Mật Đã Mở:</div>
                <p>
                  Mọi ghi chú bí mật, quà sinh nhật & nhật ký thầm kín trong Góc Riêng của anh đều được bảo vệ an toàn bằng dấu sáp riêng!
                </p>
              </div>
            )}
          </div>
        );

      case 'keepsake-shelf':
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={keepsakeInput}
                onChange={(e) => setKeepsakeInput(e.target.value)}
                placeholder="Tên kỷ vật mới (VD: Vé xem phim đêm mưa)..."
                className="flex-1 min-w-[200px] h-10 px-3 rounded-xl border border-rose-200 bg-white text-xs font-semibold tbgm-permanent-black"
              />
              <button
                type="button"
                onClick={() => {
                  if (!keepsakeInput.trim()) return;
                  const emojis = ['🎀', '🗝️', '🧁', '💐', '🎟️', '💍'];
                  setState((p) => ({
                    ...p,
                    keepsakes: [
                      {
                        id: `ks-${Date.now()}`,
                        emoji: emojis[p.keepsakes.length % emojis.length],
                        name: keepsakeInput.trim(),
                        note: `Lưu ngày ${new Date().toLocaleDateString('vi-VN')}`,
                      },
                      ...p.keepsakes,
                    ],
                  }));
                  setKeepsakeInput('');
                  markFeatureExperienced('keepsake-shelf');
                }}
                className="h-10 px-4 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
              >
                + Đặt Lên Kệ
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {state.keepsakes.map((k) => (
                <div key={k.id} className="p-3 rounded-xl bg-white/90 border border-rose-200 tbgm-permanent-black">
                  <div className="text-2xl">{k.emoji}</div>
                  <div className="font-bold text-xs mt-1">{k.name}</div>
                  <div className="text-[10px] opacity-75">{k.note}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'pressed-flowers':
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {PRESSED_FLOWER_TYPES.map((fl) => (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => {
                    setState((p) => ({
                      ...p,
                      pressedFlowers: [
                        { id: `pf-${Date.now()}`, name: fl.name, emoji: fl.emoji, date: fl.meaning },
                        ...p.pressedFlowers.slice(0, 7),
                      ],
                    }));
                    markFeatureExperienced('pressed-flowers');
                  }}
                  className="px-3 py-2 rounded-xl bg-white/90 hover:bg-rose-50 border border-rose-200 text-xs font-bold tbgm-permanent-black cursor-pointer"
                >
                  {fl.emoji} Ép {fl.name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {state.pressedFlowers.map((pf) => (
                <div key={pf.id} className="p-2.5 rounded-xl bg-white/85 border border-pink-200 flex items-center gap-2 text-xs tbgm-permanent-black">
                  <span className="text-2xl">{pf.emoji}</span>
                  <div>
                    <div className="font-extrabold">{pf.name}</div>
                    <div className="text-[11px] opacity-75">{pf.date}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'voice-whisper':
      case 'future-self-mailbox':
      case 'quote-pinboard':
      case 'gratitude-jar':
      case 'self-promises': {
        const val =
          activeTool === 'voice-whisper'
            ? voiceInput
            : activeTool === 'future-self-mailbox'
              ? futureInput
              : activeTool === 'quote-pinboard'
                ? quoteInput
                : activeTool === 'gratitude-jar'
                  ? gratitudeInput
                  : promiseInput;
        const setVal =
          activeTool === 'voice-whisper'
            ? setVoiceInput
            : activeTool === 'future-self-mailbox'
              ? setFutureInput
              : activeTool === 'quote-pinboard'
                ? setQuoteInput
                : activeTool === 'gratitude-jar'
                  ? setGratitudeInput
                  : setPromiseInput;

        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={val}
                onChange={(e) => setVal(e.target.value)}
                placeholder={`Nhập nội dung cho ${activeMeta.title}...`}
                className="flex-1 min-w-[200px] h-10 px-3 rounded-xl border border-rose-200 bg-white text-xs font-semibold tbgm-permanent-black"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = val.trim();
                  if (!clean) return;
                  if (activeTool === 'voice-whisper') {
                    setState((p) => ({
                      ...p,
                      voiceWhispers: [{ id: `vw-${Date.now()}`, text: clean, date: new Date().toLocaleTimeString('vi-VN') }, ...p.voiceWhispers],
                    }));
                  } else if (activeTool === 'future-self-mailbox') {
                    setState((p) => ({
                      ...p,
                      futureLetters: [{ id: `fl-${Date.now()}`, text: clean, sentAt: new Date().toLocaleDateString('vi-VN') }, ...p.futureLetters],
                    }));
                  } else if (activeTool === 'quote-pinboard') {
                    setState((p) => ({ ...p, pinnedQuotes: [clean, ...p.pinnedQuotes] }));
                  } else if (activeTool === 'gratitude-jar') {
                    setState((p) => ({ ...p, gratitudeNotes: [clean, ...p.gratitudeNotes] }));
                  } else {
                    setState((p) => ({
                      ...p,
                      selfPromises: [{ id: `sp-${Date.now()}`, text: clean, stamped: true }, ...p.selfPromises],
                    }));
                  }
                  setVal('');
                  markFeatureExperienced(activeTool);
                }}
                className="h-10 px-4 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
              >
                + Lưu Lại
              </button>
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {activeTool === 'voice-whisper' &&
                state.voiceWhispers.map((v) => (
                  <div key={v.id} className="p-2.5 rounded-xl bg-white/90 border border-rose-200 flex items-center justify-between gap-2 text-xs tbgm-permanent-black">
                    <span>🎙️ “{v.text}” ({v.date})</span>
                    <button
                      type="button"
                      onClick={() => bakeryAudio.playSparkleMagicChime()}
                      className="px-2.5 py-1 rounded-full bg-rose-100 font-bold cursor-pointer"
                    >
                      ▶ Nghe
                    </button>
                  </div>
                ))}
              {activeTool === 'future-self-mailbox' &&
                state.futureLetters.map((l) => (
                  <div key={l.id} className="p-2.5 rounded-xl bg-white/90 border border-rose-200 text-xs tbgm-permanent-black">
                    📮 <strong>{l.sentAt}:</strong> {l.text}
                  </div>
                ))}
              {activeTool === 'quote-pinboard' &&
                state.pinnedQuotes.map((q, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white/90 border border-rose-200 text-xs italic font-semibold tbgm-permanent-black flex items-center justify-between gap-2">
                    <span>{q}</span>
                    {onApplyIdeaToDiary && (
                      <button
                        type="button"
                        onClick={() => onApplyIdeaToDiary(q)}
                        className="px-2.5 py-1 rounded-full bg-purple-100 not-italic font-bold cursor-pointer shrink-0"
                      >
                        Dán vào sổ
                      </button>
                    )}
                  </div>
                ))}
              {activeTool === 'gratitude-jar' &&
                state.gratitudeNotes.map((g, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white/90 border border-pink-200 text-xs tbgm-permanent-black">
                    🍓 {g}
                  </div>
                ))}
              {activeTool === 'self-promises' &&
                state.selfPromises.map((sp) => (
                  <div key={sp.id} className="p-2.5 rounded-xl bg-white/90 border border-rose-200 flex items-center justify-between text-xs tbgm-permanent-black">
                    <span>🤝 {sp.text}</span>
                    <span className="text-[11px] font-extrabold text-rose-600">❤️ Đã đóng dấu tim</span>
                  </div>
                ))}
            </div>
          </div>
        );
      }

      case 'uv-invisible-ink':
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={uvInput}
                onChange={(e) => setUvInput(e.target.value)}
                placeholder="Viết dòng bí mật bằng mực tàng hình..."
                className="flex-1 min-w-[200px] h-10 px-3 rounded-xl border border-purple-200 bg-white text-xs font-semibold tbgm-permanent-black"
              />
              <button
                type="button"
                onClick={() => {
                  if (uvInput.trim()) {
                    setState((p) => ({ ...p, uvSecretText: uvInput.trim() }));
                    setUvInput('');
                  }
                  setUvLightOn((v) => !v);
                  markFeatureExperienced('uv-invisible-ink');
                }}
                className="h-10 px-4 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
              >
                🪄 {uvLightOn ? 'Tắt Đèn Soi Mực' : 'Bật Đèn UV Đọc Chữ'}
              </button>
            </div>
            <div
              className={`p-4 rounded-2xl border-2 text-center transition-all ${
                uvLightOn
                  ? 'bg-[#2e1065] border-fuchsia-400 text-fuchsia-200 shadow-lg'
                  : 'bg-[#fffdf9] border-rose-200 text-transparent select-none'
              }`}
            >
              <div className="text-sm font-bold">{state.uvSecretText}</div>
              {!uvLightOn && (
                <div className="text-[11px] text-rose-400 font-semibold mt-1">
                  (Trang giấy trông như trống trơn... Bật đèn UV để soi chữ ẩn!)
                </div>
              )}
            </div>
          </div>
        );

      case 'rainy-window':
      case 'winter-fireplace':
      case 'cozy-reading-desk':
      case 'aroma-diffuser':
      case 'sound-mixer':
      case 'goodnight-pillow':
      case 'healing-sounds':
        return (
          <div className="space-y-3">
            <div
              className={`p-4 rounded-2xl border transition-all ${
                goodnightDim
                  ? 'bg-[#1e1b4b] border-indigo-400 text-indigo-100'
                  : 'bg-white/90 border-rose-200 tbgm-permanent-black'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-sm">
                  {activeMeta.emoji} {activeMeta.title}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSoundPlaying((s) => !s);
                      bakeryAudio.playSparkleMagicChime();
                      markFeatureExperienced(activeTool);
                    }}
                    className="h-8 px-3 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
                  >
                    {soundPlaying ? '🔊 Đang Phát Âm Dịu Êm' : '▶ Bật Không Gian Thư Giãn'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGoodnightDim((d) => !d);
                      setSheepCount((c) => c + 1);
                      markFeatureExperienced(activeTool);
                    }}
                    className="h-8 px-3 rounded-full text-xs font-bold border border-indigo-300 bg-white/80 tbgm-permanent-black cursor-pointer"
                  >
                    🐑 Đếm Cừu ({sheepCount})
                  </button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {AROMA_SCENTS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setState((p) => ({ ...p, aromaId: sc.id }));
                      markFeatureExperienced(activeTool);
                    }}
                    className={`p-2 rounded-xl border text-left text-xs cursor-pointer tbgm-permanent-black bg-gradient-to-br ${sc.color} ${
                      state.aromaId === sc.id ? 'ring-2 ring-rose-400' : 'opacity-85'
                    }`}
                  >
                    <div className="font-extrabold">{sc.emoji} {sc.name}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{sc.note}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'mood-jar-30':
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {MOOD_CANDY_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setState((p) => ({
                      ...p,
                      moodJar: [
                        ...p.moodJar.slice(-29),
                        {
                          id: `mj-${Date.now()}`,
                          label: m.label,
                          emoji: m.emoji,
                          colorHex: m.colorHex,
                          dateLabel: `Viên #${p.moodJar.length + 1}`,
                        },
                      ],
                    }));
                    markFeatureExperienced('mood-jar-30');
                  }}
                  className="px-3 py-1.5 rounded-full bg-white border border-rose-200 text-xs font-extrabold tbgm-permanent-black cursor-pointer hover:scale-105 transition-transform"
                >
                  {m.emoji} Thả Kẹo {m.label}
                </button>
              ))}
            </div>
            <div className="p-4 rounded-2xl bg-white/85 border-2 border-pink-200 flex flex-wrap gap-2 justify-center">
              {state.moodJar.map((c) => (
                <span
                  key={c.id}
                  title={`${c.dateLabel}: ${c.label}`}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-lg shadow-xs border border-white"
                  style={{ backgroundColor: `${c.colorHex}33` }}
                >
                  {c.emoji}
                </span>
              ))}
            </div>
          </div>
        );

      case 'starry-sky-room':
      case 'mini-koi-pond':
        return (
          <button
            type="button"
            onClick={() => {
              setState((p) => ({
                ...p,
                wishesCount: p.wishesCount + 1,
                koiRipples: p.koiRipples + 1,
              }));
              markFeatureExperienced(activeTool);
            }}
            className="w-full p-6 rounded-2xl bg-gradient-to-r from-indigo-950 via-purple-900 to-sky-900 text-white text-center space-y-2 cursor-pointer border border-sky-400/50 hover:brightness-110 transition-all"
          >
            <div className="text-3xl">{activeTool === 'starry-sky-room' ? '🌠 ✨ 🌙' : '🐟 🪷 🫧'}</div>
            <div className="font-display font-bold text-sm">
              {activeTool === 'starry-sky-room'
                ? `Chạm lên bầu trời để thả sao băng! (Đã ước: ${state.wishesCount} điều)`
                : `Chạm mặt hồ để gọi đàn cá Koi pastel bơi lại! (Gợn sóng: ${state.koiRipples})`}
            </div>
          </button>
        );

      case 'sweet-pomodoro': {
        const mm = String(Math.floor(pomoSec / 60)).padStart(2, '0');
        const ss = String(pomoSec % 60).padStart(2, '0');
        return (
          <div className="p-4 rounded-2xl bg-white/90 border border-rose-200 flex flex-col sm:flex-row items-center justify-between gap-3 tbgm-permanent-black">
            <div>
              <div className="text-3xl font-mono-num font-black text-rose-600">
                {mm}:{ss}
              </div>
              <div className="text-xs font-semibold opacity-75">Đồng hồ tập trung ngọt ngào</div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPomoRunning((r) => !r);
                  markFeatureExperienced('sweet-pomodoro');
                }}
                className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> {pomoRunning ? 'Tạm Dừng' : 'Bắt Đầu'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPomoRunning(false);
                  setPomoSec(25 * 60);
                }}
                className="h-9 px-3 rounded-full text-xs font-bold border border-rose-200 bg-white cursor-pointer"
              >
                Đặt lại 25p
              </button>
            </div>
          </div>
        );
      }

      case 'companion-greeting':
      case 'companion-gift':
      case 'gatekeeper-pet':
      case 'birthday-tea-party':
      case 'whisper-voucher':
      case 'character-soul-notes':
        return (
          <div className="space-y-3 p-4 rounded-2xl bg-white/90 border border-rose-200 tbgm-permanent-black">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={activeCompanion?.id || ''}
                onChange={(e) => setState((p) => ({ ...p, companionCharId: e.target.value }))}
                className="h-9 px-3 rounded-xl border border-rose-200 bg-white text-xs font-bold tbgm-permanent-black"
              >
                {characters.length === 0 && <option value="">Kuromi Chủ Tiệm</option>}
                {characters.slice(0, 30).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setState((p) => ({ ...p, petAffection: p.petAffection + 1 }));
                  setWhisperVoucher(
                    WHISPER_VOUCHERS_POOL[Math.floor(Math.random() * WHISPER_VOUCHERS_POOL.length)]
                  );
                  markFeatureExperienced(activeTool);
                }}
                className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" /> Tương Tác &amp; Nhận Lời Nhắn ({state.petAffection})
              </button>
            </div>
            <div className="p-3 rounded-xl bg-rose-50/90 border border-pink-200 text-xs space-y-1">
              <div className="font-extrabold">
                💐 {activeCompanion?.name || 'Bạn Đồng Hành'}:
              </div>
              <p className="italic">{timeGreeting}</p>
              <p className="font-bold text-rose-700 pt-1">{whisperVoucher}</p>
            </div>
          </div>
        );

      case 'midnight-qa-cards':
        return (
          <div className="space-y-3 p-4 rounded-2xl bg-white/90 border border-purple-200 tbgm-permanent-black">
            <div className="flex items-center justify-between gap-2">
              <div className="font-extrabold text-xs text-purple-800">
                🃏 Lá Bài Tâm Sự #{qaIndex + 1}/{MIDNIGHT_QA_CARDS.length}
              </div>
              <button
                type="button"
                onClick={() => setQaIndex((i) => (i + 1) % MIDNIGHT_QA_CARDS.length)}
                className="px-3 py-1 rounded-full bg-purple-100 text-xs font-bold cursor-pointer"
              >
                Rút Lá Khác
              </button>
            </div>
            <p className="text-sm font-bold">{MIDNIGHT_QA_CARDS[qaIndex]}</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={qaInput}
                onChange={(e) => setQaInput(e.target.value)}
                placeholder="Viết câu trả lời của anh..."
                className="flex-1 h-9 px-3 rounded-xl border border-purple-200 bg-white text-xs font-semibold"
              />
              <button
                type="button"
                onClick={() => {
                  if (!qaInput.trim()) return;
                  setState((p) => ({
                    ...p,
                    qaAnswers: [{ q: MIDNIGHT_QA_CARDS[qaIndex], a: qaInput.trim() }, ...p.qaAnswers],
                  }));
                  setQaInput('');
                  markFeatureExperienced('midnight-qa-cards');
                }}
                className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
              >
                Lưu
              </button>
            </div>
          </div>
        );

      case 'dream-log':
        return (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {DREAM_SYMBOLS_LIST.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => {
                    setState((p) => ({
                      ...p,
                      dreamLogs: [
                        { symbol: `${sym.emoji} ${sym.name}`, note: sym.omen, omen: sym.omen },
                        ...p.dreamLogs.slice(0, 5),
                      ],
                    }));
                    markFeatureExperienced('dream-log');
                  }}
                  className="px-3 py-1.5 rounded-full bg-white border border-purple-200 text-xs font-bold tbgm-permanent-black cursor-pointer"
                >
                  {sym.emoji} {sym.name}
                </button>
              ))}
            </div>
            {state.dreamLogs.map((dl, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-white/90 border border-purple-200 text-xs tbgm-permanent-black">
                <strong>{dl.symbol}:</strong> {dl.omen}
              </div>
            ))}
          </div>
        );

      case 'weekly-date-plan':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {state.weeklyDates.map((d, idx) => (
              <button
                key={d.day}
                type="button"
                onClick={() => {
                  setState((p) => ({
                    ...p,
                    weeklyDates: p.weeklyDates.map((item, i) =>
                      i === idx ? { ...item, done: !item.done } : item
                    ),
                  }));
                  markFeatureExperienced('weekly-date-plan');
                }}
                className={`p-2.5 rounded-xl border text-left text-xs flex items-center justify-between gap-2 cursor-pointer tbgm-permanent-black ${
                  d.done ? 'bg-emerald-50 border-emerald-300' : 'bg-white/90 border-rose-200'
                }`}
              >
                <div>
                  <div className="font-extrabold">{d.day}</div>
                  <div className="opacity-80">{d.plan}</div>
                </div>
                <span>{d.done ? '✅' : '🤍'}</span>
              </button>
            ))}
          </div>
        );

      case 'washi-ribbon-studio':
      case 'ink-stamps':
      case 'corkboard-notes':
      case 'handwriting-fonts':
      case 'magic-cover-frames':
      case 'mood-cake-mini':
      case 'scrapbook-collage':
      case 'fairy-string-lights':
      case 'avatar-stickers':
        return (
          <div className="space-y-3 p-4 rounded-2xl bg-white/90 border border-pink-200 tbgm-permanent-black">
            <div className="flex flex-wrap gap-2">
              {['🎀 Caro Hồng Phấn', '🍓 Dâu Kem Ngọt', '🌟 Bầu Trời Sao', '🪻 Ren Tím Kuromi'].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, activeWashi: w }));
                    markFeatureExperienced(activeTool);
                  }}
                  className={`px-3 py-1 rounded-full border text-xs font-bold cursor-pointer ${
                    state.activeWashi === w ? 'bg-rose-500 text-white border-rose-500' : 'bg-white border-rose-200'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold">Con dấu mực:</span>
              {['🐾', '💖', '👑', '🧁', '🌸', '🍓'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, stampedIcons: [...p.stampedIcons.slice(-11), st] }));
                    markFeatureExperienced(activeTool);
                  }}
                  className="w-8 h-8 rounded-full bg-rose-50 border border-rose-200 text-base cursor-pointer hover:scale-110 transition-transform"
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={corkInput}
                onChange={(e) => setCorkInput(e.target.value)}
                placeholder="Viết giấy nhớ ghim lên bảng..."
                className="flex-1 h-9 px-3 rounded-xl border border-rose-200 bg-white text-xs font-semibold"
              />
              <button
                type="button"
                onClick={() => {
                  if (!corkInput.trim()) return;
                  const colors = ['bg-amber-100 border-amber-300', 'bg-rose-100 border-rose-300', 'bg-purple-100 border-purple-300'];
                  setState((p) => ({
                    ...p,
                    corkNotes: [
                      {
                        id: `cn-${Date.now()}`,
                        text: corkInput.trim(),
                        colorClass: colors[p.corkNotes.length % colors.length],
                      },
                      ...p.corkNotes,
                    ],
                  }));
                  setCorkInput('');
                  markFeatureExperienced(activeTool);
                }}
                className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
              >
                📌 Ghim
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {state.corkNotes.map((cn) => (
                <div key={cn.id} className={`p-2.5 rounded-xl border text-xs font-semibold ${cn.colorClass}`}>
                  📌 {cn.text}
                </div>
              ))}
            </div>
            <div className="text-xs font-bold">
              Dấu đã đóng: {state.stampedIcons.join(' ')} · Bánh tâm trạng: {state.miniCake.base} + {state.miniCake.cream} ({state.miniCake.topping})
            </div>
          </div>
        );

      case 'export-postcard':
        return (
          <div className="space-y-3">
            <canvas ref={postcardCanvasRef} className="hidden" />
            <input
              type="text"
              value={postcardText}
              onChange={(e) => setPostcardText(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-rose-200 bg-white text-xs font-semibold tbgm-permanent-black"
            />
            <button
              type="button"
              onClick={handleDownloadPostcard}
              className="h-10 px-5 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Tải Bưu Thiếp PNG Kỷ Niệm
            </button>
          </div>
        );

      case 'bucket-list':
      case 'habit-tracker':
        return (
          <div className="space-y-3">
            {activeTool === 'bucket-list' && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={bucketInput}
                  onChange={(e) => setBucketInput(e.target.value)}
                  placeholder="Thêm điều muốn làm..."
                  className="flex-1 h-9 px-3 rounded-xl border border-rose-200 bg-white text-xs font-semibold tbgm-permanent-black"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!bucketInput.trim()) return;
                    setState((p) => ({
                      ...p,
                      bucketList: [{ id: `bl-${Date.now()}`, text: bucketInput.trim(), done: false }, ...p.bucketList],
                    }));
                    setBucketInput('');
                    markFeatureExperienced('bucket-list');
                  }}
                  className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
                >
                  + Thêm
                </button>
              </div>
            )}
            <div className="space-y-1.5">
              {(activeTool === 'bucket-list' ? state.bucketList : state.habits).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (activeTool === 'bucket-list') {
                      setState((p) => ({
                        ...p,
                        bucketList: p.bucketList.map((b) => (b.id === item.id ? { ...b, done: !b.done } : b)),
                      }));
                    } else {
                      setState((p) => ({
                        ...p,
                        habits: p.habits.map((h) => (h.id === item.id ? { ...h, done: !h.done } : h)),
                      }));
                    }
                    markFeatureExperienced(activeTool);
                  }}
                  className="w-full p-2.5 rounded-xl bg-white/90 border border-rose-200 flex items-center justify-between text-xs font-bold tbgm-permanent-black cursor-pointer"
                >
                  <span className={item.done ? 'line-through opacity-60' : ''}>
                    {'text' in item ? item.text : item.label}
                  </span>
                  <span>{item.done ? '✅' : '⬜'}</span>
                </button>
              ))}
            </div>
          </div>
        );

      case 'writing-wheel':
      case 'writing-applause':
        return (
          <div className="space-y-3 p-4 rounded-2xl bg-white/90 border border-amber-200 tbgm-permanent-black">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold">🎡 Gợi Ý Sáng Tác:</span>
              <button
                type="button"
                onClick={() => {
                  const next =
                    WRITING_WHEEL_PROMPTS[Math.floor(Math.random() * WRITING_WHEEL_PROMPTS.length)];
                  setWheelPrompt(next);
                  markFeatureExperienced(activeTool);
                }}
                className="h-8 px-4 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
              >
                Quay Gợi Ý Mới
              </button>
            </div>
            <p className="text-xs font-semibold italic bg-amber-50 p-2.5 rounded-xl border border-amber-200">
              {wheelPrompt}
            </p>
            <textarea
              value={writingDraft}
              onChange={(e) => setWritingDraft(e.target.value)}
              rows={2}
              placeholder="Viết thử vài dòng cảm xúc tại đây để nhận vỗ tay..."
              className="w-full p-2.5 rounded-xl border border-rose-200 bg-white text-xs"
            />
            {writingDraft.trim().length >= 8 && (
              <div className="text-xs font-extrabold text-emerald-700">
                👏 Quá tuyệt vời! Linh thú đã đóng dấu 100 điểm cảm hứng cho anh!
              </div>
            )}
          </div>
        );

      case 'character-puzzle': {
        const tiles = ['🧁', '🍓', '🎀', '👑'];
        const solved = puzzleOrder.every((val, idx) => val === idx);
        return (
          <div className="space-y-3 p-4 rounded-2xl bg-white/90 border border-rose-200 text-center tbgm-permanent-black">
            <div className="text-xs font-bold">
              Chạm 2 ô để đổi chỗ sắp xếp đúng thứ tự: 🧁 → 🍓 → 🎀 → 👑
            </div>
            <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
              {puzzleOrder.map((tileIdx, pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => {
                    if (selectedPuzzleIdx === null) {
                      setSelectedPuzzleIdx(pos);
                      return;
                    }
                    const next = [...puzzleOrder];
                    [next[selectedPuzzleIdx], next[pos]] = [next[pos], next[selectedPuzzleIdx]];
                    setPuzzleOrder(next);
                    setSelectedPuzzleIdx(null);
                    if (next.every((v, i) => v === i)) {
                      markFeatureExperienced('character-puzzle');
                    }
                  }}
                  className={`h-14 rounded-xl border-2 text-2xl font-bold cursor-pointer ${
                    selectedPuzzleIdx === pos
                      ? 'border-rose-500 bg-rose-100'
                      : 'border-pink-200 bg-white'
                  }`}
                >
                  {tiles[tileIdx]}
                </button>
              ))}
            </div>
            {solved && (
              <div className="text-xs font-extrabold text-emerald-700">
                🎉 Hoàn hảo! Anh đã xếp đúng trọn vẹn kỷ niệm rồi!
              </div>
            )}
          </div>
        );
      }

      case 'holiday-countdown':
      case 'anniversary-countdown': {
        const targets = [
          { title: '🎄 Đêm Giáng Sinh', date: '2026-12-25' },
          { title: '🎆 Giao Thừa Năm Mới', date: '2027-01-01' },
          { title: '💝 Lễ Tình Nhân Valentine', date: '2027-02-14' },
          ...state.anniversaries.map((a) => ({ title: `🎂 ${a.title}`, date: a.dateStr })),
        ];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {targets.map((t, idx) => {
              const days = Math.max(
                0,
                Math.ceil((new Date(t.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
              );
              return (
                <div key={idx} className="p-3 rounded-xl bg-white/90 border border-rose-200 flex items-center justify-between text-xs tbgm-permanent-black">
                  <span className="font-bold">{t.title}</span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 font-mono-num font-extrabold">
                    Còn {days} ngày
                  </span>
                </div>
              );
            })}
          </div>
        );
      }

      case 'owner-wrapped':
      default:
        return (
          <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-50 via-purple-50 to-amber-50 border border-rose-200 space-y-2 tbgm-permanent-black">
            <div className="font-display font-extrabold text-sm">
              📊 Tổng Kết Góc Riêng Chủ Tiệm
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold">
              <div className="p-2.5 rounded-xl bg-white/90 border border-rose-200">
                ⏳ Hộp Thời Gian: {state.capsules.length}
              </div>
              <div className="p-2.5 rounded-xl bg-white/90 border border-rose-200">
                🫙 Kẹo Tâm Trạng: {state.moodJar.length}
              </div>
              <div className="p-2.5 rounded-xl bg-white/90 border border-rose-200">
                🏺 Kỷ Vật Sưu Tầm: {state.keepsakes.length}
              </div>
              <div className="p-2.5 rounded-xl bg-white/90 border border-rose-200">
                ✨ Tính Năng Đã Thử: {state.completedIds.length}/50
              </div>
            </div>
            <button
              type="button"
              onClick={() => markFeatureExperienced(activeTool)}
              className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
            >
              ✨ Trải Nghiệm &amp; Nhận Thưởng ({activeMeta.rewardDream} Dream)
            </button>
          </div>
        );
    }
  };

  return (
    <section className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-purple-300/80 bg-gradient-to-br from-rose-50/90 via-purple-50/85 to-amber-50/85 space-y-5 shadow-md tbgm-permanent-black">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-purple-600 text-white text-[11px] font-extrabold mb-1.5">
            <Sparkles className="w-3 h-3" />
            <span>50 TÍNH NĂNG MỞ RỘNG MỚI · GÓC RIÊNG CHỦ TIỆM</span>
          </div>
          <h3 className="font-display font-extrabold text-lg sm:text-xl">
            🌸 Kho Tàng 50 Trải Nghiệm Riêng Tư Độc Quyền
          </h3>
          <p className="text-xs opacity-80">
            Mỗi tính năng đều tương tác trực tiếp ngay bên dưới — lần đầu trải nghiệm sẽ nhận ngay Dream &amp; EXP!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-2xl bg-white/90 border border-purple-200 text-xs font-extrabold">
            Đã khám phá: {state.completedIds.length} / 50
          </div>
        </div>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 tbgm-no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCat('all')}
            className={`shrink-0 h-8 px-3 rounded-full text-xs font-extrabold border cursor-pointer ${
              activeCat === 'all'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-white/85 border-purple-200 hover:border-purple-400'
            }`}
          >
            ✨ Tất Cả (50)
          </button>
          {OWNER_50_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              className={`shrink-0 h-8 px-3 rounded-full text-xs font-extrabold border cursor-pointer ${
                activeCat === cat.id
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white/85 border-purple-200 hover:border-purple-400'
              }`}
            >
              {cat.emoji} {cat.label} ({cat.range})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm trong 50 tính năng..."
            className="w-full h-8 pl-8 pr-3 rounded-full border border-purple-200 bg-white text-xs font-semibold"
          />
        </div>
      </div>

      {/* Active Interactive Workspace */}
      <div className="p-4 sm:p-5 rounded-2xl border-2 border-rose-300/80 bg-white/80 space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-rose-100 pb-2.5">
          <div>
            <div className="text-xs font-extrabold text-purple-700">
              Tính năng #{String(activeMeta.num).padStart(2, '0')} · +{activeMeta.rewardDream} Dream · +{activeMeta.rewardExp} EXP
            </div>
            <h4 className="font-display font-bold text-base sm:text-lg">
              {activeMeta.emoji} {activeMeta.title}
            </h4>
            <p className="text-xs opacity-75">{activeMeta.interactiveHint}</p>
          </div>
          {state.completedIds.includes(activeMeta.id) && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold shrink-0 self-start">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã mở khóa
            </span>
          )}
        </div>

        {renderInteractiveWorkspace()}
      </div>

      {/* Complete 50-Item Interactive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
        {filteredFeatures.map((item) => {
          const isSelected = activeTool === item.id;
          const isDone = state.completedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTool(item.id);
                bakeryAudio.playChime(880);
              }}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                isSelected
                  ? 'bg-purple-100/90 border-purple-500 ring-2 ring-purple-300 shadow-sm'
                  : 'bg-white/85 border-rose-200/80 hover:border-purple-400'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span className="text-lg leading-none">{item.emoji}</span>
                <span className="text-[10px] font-mono-num font-extrabold px-1.5 py-0.5 rounded bg-rose-100/80">
                  #{String(item.num).padStart(2, '0')} {isDone ? '✓' : ''}
                </span>
              </div>
              <div className="font-bold text-xs leading-snug">{item.title}</div>
              <p className="text-[11px] opacity-75 line-clamp-2">{item.shortDesc}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
