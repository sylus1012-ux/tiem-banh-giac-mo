import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Moon,
  Search,
  Skull,
  Sparkles,
} from 'lucide-react';
import {
  DARK_TAROT_CARDS,
  GOTHIC_CLOSET_ITEMS,
  HAUNTED_50_CATEGORIES,
  HAUNTED_50_FEATURES,
  MANSION_5_FLOORS,
  NIGHT_BESTIARY_ENTITIES,
  NIGHT_MARKET_GOODS,
  NIGHT_TITLES_POOL,
  URBAN_LEGEND_CHATS,
  type Haunted50CategoryId,
  type Haunted50ToolKind,
} from '../data/haunted50IdeasData';
import { bakeryAudio } from '../utils/helpers';
import { triggerSweetHarvestEffect } from '../utils/confetti';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../utils/appSync';

export const HAUNTED_50_HUB_STORAGE_KEY = 'tbgm_haunted_50_hub_v1';

interface Haunted50HubState {
  completedIds: Haunted50ToolKind[];
  activeFloorId: string;
  flashlightFound: number[];
  oilLevel: number;
  elevatorSeq: number[];
  elevatorFloor13Open: boolean;
  rosesWatered: number;
  ghostTrainStop: number;
  pactEntityId: string;
  entityAffection: number;
  silverBellsRung: number;
  blackCatClues: string[];
  emfReading: number;
  redStringLinks: string[];
  candlesLitOrder: number[];
  wispsCaught: number;
  clockHour: number;
  clockMin: number;
  marketBag: string[];
  equippedGothic: string[];
  burnedFearsCount: number;
  activeNightTitle: string;
  bloodMoonActive: boolean;
  oddGuestNotes: string[];
  crossoverUnlocked: boolean;
}

const DEFAULT_STATE: Haunted50HubState = {
  completedIds: [],
  activeFloorId: 'f1',
  flashlightFound: [],
  oilLevel: 65,
  elevatorSeq: [],
  elevatorFloor13Open: false,
  rosesWatered: 1,
  ghostTrainStop: 1,
  pactEntityId: 'countess',
  entityAffection: 3,
  silverBellsRung: 0,
  blackCatClues: ['🐾 Dấu chân bạc dẫn xuống Tầng Hầm Rượu Vang'],
  emfReading: 2.4,
  redStringLinks: ['📍 Búp Bê Sứ ↔ Đồng Hồ 03:33'],
  candlesLitOrder: [],
  wispsCaught: 0,
  clockHour: 12,
  clockMin: 0,
  marketBag: [],
  equippedGothic: ['🎩 Mũ Chóp Phù Thủy Ren Đen'],
  burnedFearsCount: 0,
  activeNightTitle: NIGHT_TITLES_POOL[0],
  bloodMoonActive: false,
  oddGuestNotes: ['“Bánh Tart Dâu Đêm ngon tuyệt vời, hẹn gặp lại vào 03:33!” — Cô Bé Ô Đỏ'],
  crossoverUnlocked: false,
};

function loadHaunted50State(): Haunted50HubState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(HAUNTED_50_HUB_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<Haunted50HubState>) };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface Haunted50HubPanelProps {
  onRewardHorror: (opts: {
    coins: number;
    exp: number;
    badge?: string;
    toastText: string;
  }) => { dreamTotal: number; candyTotal: number; starTotal: number };
}

export const Haunted50HubPanel: React.FC<Haunted50HubPanelProps> = ({ onRewardHorror }) => {
  const [state, setState] = useState<Haunted50HubState>(() => loadHaunted50State());
  const [activeCat, setActiveCat] = useState<Haunted50CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTool, setActiveTool] = useState<Haunted50ToolKind>('mansion-5-floors');

  // Local interactive states for tools
  const [stormFlash, setStormFlash] = useState(false);
  const [mirrorUncovered, setMirrorUncovered] = useState(false);
  const [spiritQuestion, setSpiritQuestion] = useState('');
  const [spiritAnswer, setSpiritAnswer] = useState('C · Ó · · K · Ẻ · · Đ · A · N · G · · N · H · Ì · N');
  const [dollPose, setDollPose] = useState(0);
  const [curseFlipped, setCurseFlipped] = useState(false);
  const [darkroomShakes, setDarkroomShakes] = useState(0);
  const [tapeRewound, setTapeRewound] = useState(false);
  const [uvReveal, setUvReveal] = useState(false);
  const [runeSolved, setRuneSolved] = useState(false);
  const [redStringInput, setRedStringInput] = useState('');
  const [poisonResult, setPoisonResult] = useState('');
  const [holdBreathSec, setHoldBreathSec] = useState(0);
  const [hideSpotResult, setHideSpotResult] = useState('');
  const [bakeryOrderIdx, setBakeryOrderIdx] = useState(0);
  const [knocks, setKnocks] = useState(0);
  const [mirrorOrder, setMirrorOrder] = useState<number[]>([2, 0, 3, 1]);
  const [mirrorPick, setMirrorPick] = useState<number | null>(null);
  const [walkSteps, setWalkSteps] = useState(0);
  const [walkResult, setWalkResult] = useState('');
  const [wheelPrize, setWheelPrize] = useState('');
  const [fearText, setFearText] = useState('');
  const [fmChannel, setFmChannel] = useState(0);
  const [tarotCardIdx, setTarotCardIdx] = useState<number | null>(null);
  const [guestNoteInput, setGuestNoteInput] = useState('');
  const [legendStep, setLegendStep] = useState(1);

  useEffect(() => {
    try {
      window.localStorage.setItem(HAUNTED_50_HUB_STORAGE_KEY, JSON.stringify(state));
      notifyLocalModuleMutated(HAUNTED_50_HUB_STORAGE_KEY);
    } catch {
      // Ignore storage limits
    }
  }, [state]);

  useEffect(() => {
    const sync = () => setState(loadHaunted50State());
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, sync);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, sync);
  }, []);

  const markFeatureExperienced = (toolId: Haunted50ToolKind) => {
    const meta = HAUNTED_50_FEATURES.find((f) => f.id === toolId);
    if (!meta) return;
    const firstTime = !state.completedIds.includes(toolId);
    if (firstTime) {
      setState((prev) => ({
        ...prev,
        completedIds: Array.from(new Set([...prev.completedIds, toolId])),
      }));
      const multiplier = state.bloodMoonActive ? 2 : 1;
      onRewardHorror({
        coins: meta.rewardCoins * multiplier,
        exp: meta.rewardExp * multiplier,
        toastText: `${meta.emoji} Đã khám phá tính năng Khu Ma Ám: ${meta.title}!`,
      });
      triggerSweetHarvestEffect({ emojis: [meta.emoji, '🩸', '🕯️'] });
    } else {
      bakeryAudio.playChime(392);
    }
  };

  const filteredFeatures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HAUNTED_50_FEATURES.filter((item) => {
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
    HAUNTED_50_FEATURES.find((f) => f.id === activeTool) || HAUNTED_50_FEATURES[0];

  const activePactEntity =
    NIGHT_BESTIARY_ENTITIES.find((e) => e.id === state.pactEntityId) ||
    NIGHT_BESTIARY_ENTITIES[0];

  const renderWorkspace = () => {
    switch (activeTool) {
      case 'mansion-5-floors': {
        const floor =
          MANSION_5_FLOORS.find((f) => f.id === state.activeFloorId) || MANSION_5_FLOORS[0];
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {MANSION_5_FLOORS.map((fl) => (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, activeFloorId: fl.id }));
                    markFeatureExperienced('mansion-5-floors');
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                    state.activeFloorId === fl.id
                      ? 'bg-rose-800 border-amber-400 text-white'
                      : 'bg-black/60 border-amber-500/35 text-white hover:bg-rose-950/70'
                  }`}
                >
                  {fl.emoji} {fl.name}
                </button>
              ))}
            </div>
            <div className="p-3.5 rounded-xl bg-black/65 border border-rose-500/45 text-xs space-y-1">
              <div className="font-extrabold text-amber-300">
                {floor.emoji} Đang thám hiểm: {floor.name}
              </div>
              <p className="opacity-90">Manh mối thu được: {floor.clue}</p>
            </div>
          </div>
        );
      }

      case 'dark-flashlight':
      case 'oil-lamp':
      case 'storm-window':
      case 'attic-mirror':
      case 'foggy-harbor':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((slot) => {
                const found = state.flashlightFound.includes(slot);
                const icons = ['👣', '🗝️', '🩸', '🕯️', '💍'];
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setState((p) => ({
                        ...p,
                        flashlightFound: Array.from(new Set([...p.flashlightFound, slot])),
                        oilLevel: Math.min(100, p.oilLevel + 10),
                      }));
                      setStormFlash((s) => !s);
                      setMirrorUncovered(true);
                      markFeatureExperienced(activeTool);
                    }}
                    className={`h-16 rounded-xl border text-xl font-bold cursor-pointer transition-all ${
                      found
                        ? 'bg-rose-900/75 border-amber-400 text-white'
                        : 'bg-black/80 border-amber-500/30 text-white/40 hover:border-amber-400'
                    }`}
                  >
                    {found ? icons[slot] : '🌑'}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-black/60 border border-amber-500/30 text-xs">
              <span>
                🪔 Dầu ma trơi: <strong>{state.oilLevel}%</strong> · 🔦 Dấu vết:{' '}
                <strong>{state.flashlightFound.length}/5</strong>
              </span>
              <span>
                {stormFlash ? '⚡ Tia chớp vừa lóe sáng ngoài nghĩa trang!' : ''}
                {mirrorUncovered ? ' 🪞 Gương cổ hiện chữ: "03:33"' : ''}
              </span>
            </div>
          </div>
        );

      case 'cursed-elevator': {
        const target = [4, 2, 6, 2, 10, 5];
        return (
          <div className="space-y-3">
            <div className="text-xs opacity-90">
              Chuỗi nghi thức tầng: <strong>4 → 2 → 6 → 2 → 10 → 5</strong> · Đã bấm:{' '}
              {state.elevatorSeq.length ? state.elevatorSeq.join(' - ') : 'Chưa bấm'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => {
                    const next = [...state.elevatorSeq, fl].slice(-6);
                    const matched =
                      next.length === target.length && next.every((v, i) => v === target[i]);
                    setState((p) => ({
                      ...p,
                      elevatorSeq: next,
                      elevatorFloor13Open: p.elevatorFloor13Open || matched,
                    }));
                    if (matched) markFeatureExperienced('cursed-elevator');
                  }}
                  className="w-9 h-9 rounded-xl bg-black/75 border border-amber-500/40 text-xs font-extrabold hover:bg-rose-900 cursor-pointer"
                >
                  {fl}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setState((p) => ({ ...p, elevatorFloor13Open: true }));
                  markFeatureExperienced('cursed-elevator');
                }}
                className="px-3 h-9 rounded-xl bg-rose-900 border border-amber-400 text-xs font-extrabold cursor-pointer"
              >
                Tầng 13 🔒
              </button>
            </div>
            {state.elevatorFloor13Open && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-amber-400 text-xs font-bold text-amber-200">
                🛗 Cửa thang máy Tầng 13 đã mở... Không gian bên ngoài đỏ rực ánh trăng máu!
              </div>
            )}
          </div>
        );
      }

      case 'black-rose-garden':
      case 'ghost-train':
      case 'doll-village':
        return (
          <div className="p-4 rounded-xl bg-black/65 border border-rose-500/40 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                🥀 Hoa hồng đen nở: <strong>{state.rosesWatered} bông</strong> · 🚂 Ga tàu ma:{' '}
                <strong>Ga #{state.ghostTrainStop}/7</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setState((p) => ({
                    ...p,
                    rosesWatered: p.rosesWatered + 1,
                    ghostTrainStop: p.ghostTrainStop >= 7 ? 1 : p.ghostTrainStop + 1,
                  }));
                  markFeatureExperienced(activeTool);
                }}
                className="h-9 px-4 rounded-full bg-rose-800 hover:bg-rose-700 border border-amber-400 font-extrabold cursor-pointer"
              >
                ✨ Tiếp Tục Thám Hiểm Đêm
              </button>
            </div>
            <p className="opacity-85">
              Trong làn sương bạc lúc 00:00, những cánh hoa hồng đen rung rinh khi đoàn tàu cổ hú còi đi qua ngôi làng búp bê.
            </p>
          </div>
        );

      case 'night-bestiary':
      case 'night-pact':
      case 'feed-dark-candy':
      case 'black-cat-familiar':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {NIGHT_BESTIARY_ENTITIES.map((ent) => (
                <button
                  key={ent.id}
                  type="button"
                  onClick={() => {
                    setState((p) => ({
                      ...p,
                      pactEntityId: ent.id,
                      entityAffection: p.entityAffection + 1,
                    }));
                    markFeatureExperienced(activeTool);
                  }}
                  className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                    state.pactEntityId === ent.id
                      ? 'bg-rose-900/75 border-amber-400'
                      : 'bg-black/60 border-amber-500/30 hover:bg-rose-950/60'
                  }`}
                >
                  <div className="font-extrabold">
                    {ent.emoji} {ent.name}
                  </div>
                  <div className="text-[11px] text-amber-200 mt-0.5">{ent.danger}</div>
                  <div className="text-[11px] opacity-80 mt-1">{ent.lore}</div>
                </button>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-black/65 border border-amber-500/35 text-xs flex flex-wrap items-center justify-between gap-2">
              <span>
                Khế ước cùng <strong>{activePactEntity.name}</strong> · Hảo cảm kẹo đêm:{' '}
                <strong>{state.entityAffection}</strong> · Điểm yếu: {activePactEntity.weakness}
              </span>
              <button
                type="button"
                onClick={() => {
                  setState((p) => ({
                    ...p,
                    entityAffection: p.entityAffection + 1,
                    blackCatClues: [
                      `🍬 Đã tặng kẹo dâu đen cho ${activePactEntity.name}`,
                      ...p.blackCatClues.slice(0, 3),
                    ],
                  }));
                  markFeatureExperienced(activeTool);
                }}
                className="h-8 px-3 rounded-full bg-rose-800 border border-amber-400 font-extrabold cursor-pointer"
              >
                🍬 Đút Kẹo Đêm Tối
              </button>
            </div>
          </div>
        );

      case 'spirit-board':
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={spiritQuestion}
                onChange={(e) => setSpiritQuestion(e.target.value)}
                placeholder="Đặt câu hỏi gửi linh hồn đêm nay..."
                className="flex-1 min-w-[200px] h-10 px-3 rounded-xl bg-black/75 border border-amber-500/40 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  const pool = [
                    'C · Ó · · M · Ộ · T · · B · Í · · M · Ậ · T',
                    'H · Ã · Y · · N · H · Ì · N · · S · A · U · · G · Ư · Ơ · N · G',
                    '0 · 3 · : · 3 · 3 · · L · À · · K · H · Ó · A',
                    'C · H · Ú · N · G · · T · A · · Ở · · Đ · Â · Y',
                  ];
                  setSpiritAnswer(pool[Math.floor(Math.random() * pool.length)]);
                  setSpiritQuestion('');
                  markFeatureExperienced('spirit-board');
                }}
                className="h-10 px-4 rounded-full bg-rose-800 border border-amber-400 text-xs font-extrabold cursor-pointer"
              >
                🪬 Thỉnh Bảng Cầu Cơ
              </button>
            </div>
            <div className="p-4 rounded-xl bg-black/80 border border-amber-400/50 text-center tracking-widest font-mono-num text-sm text-amber-200 font-bold">
              {spiritAnswer}
            </div>
          </div>
        );

      case 'sanity-meter':
      case 'missed-call-0333':
      case 'blinking-doll':
      case 'silver-charm':
      case 'reverse-curse':
        return (
          <div className="p-4 rounded-xl bg-black/65 border border-rose-500/40 space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setState((p) => ({ ...p, silverBellsRung: p.silverBellsRung + 1 }));
                  setDollPose((d) => (d + 1) % 3);
                  setCurseFlipped((f) => !f);
                  bakeryAudio.playChime(784);
                  markFeatureExperienced(activeTool);
                }}
                className="h-9 px-4 rounded-full bg-rose-800 border border-amber-400 font-extrabold cursor-pointer"
              >
                🎐 Rung Chuông Bạc &amp; Đảo Lời Nguyền ({state.silverBellsRung})
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-black/55 border border-amber-500/30">
                ☎️ Hộp thư 03:33: “Chủ Tiệm ơi... đừng mở cửa tầng hầm một mình nhé...”
              </div>
              <div className="p-2.5 rounded-lg bg-black/55 border border-amber-500/30">
                🪆 Tư thế búp bê sứ:{' '}
                {dollPose === 0
                  ? 'Đang ngồi yên nhìn tường'
                  : dollPose === 1
                    ? 'Quay đầu nhìn thẳng về phía anh'
                    : 'Đứng sát ngay trước khung kính!'}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/40 font-mono-num">
              🔮 Chữ trong gương: {curseFlipped ? '“ANH LÀ NGƯỜI BẢO VỆ TIỆM BÁNH”' : '“HNÁB MỆIT ỆV OẢB IỜƯGN ÀL HNA”'}
            </div>
          </div>
        );

      case 'darkroom-photo':
      case 'cassette-tape':
      case 'uv-magnifier':
      case 'rune-cipher':
      case 'emf-detector':
      case 'red-string-board':
      case 'charred-files':
      case 'doctor-diary':
      case 'poison-forensics':
      case 'midnight-court':
        return (
          <div className="space-y-3 p-4 rounded-xl bg-black/65 border border-rose-500/40 text-xs">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setDarkroomShakes((n) => n + 1);
                  setTapeRewound(true);
                  setUvReveal((u) => !u);
                  setRuneSolved(true);
                  setState((p) => ({
                    ...p,
                    emfReading: Number((2 + Math.random() * 3).toFixed(1)),
                  }));
                  setPoisonResult('🧪 Mẫu #2 chuyển tím sẫm: Xác nhận Belladonna!');
                  markFeatureExperienced(activeTool);
                }}
                className="h-9 px-4 rounded-full bg-rose-800 border border-amber-400 font-extrabold cursor-pointer"
              >
                🔍 Thực Hiện Giám Định / Giải Mã Ngay
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-black/55 border border-amber-500/30">
                🎞️ Khay rửa ảnh: Đã lắc {darkroomShakes} lần · {tapeRewound ? '📼 Băng tua: 0-3-3-3' : '📼 Băng đang nhiễu'}
              </div>
              <div className="p-2.5 rounded-lg bg-black/55 border border-amber-500/30">
                📟 Từ trường EMF: <strong>{state.emfReading} mG</strong> · {uvReveal ? '🔎 UV thấy tọa độ Hầm B' : '🔎 Bật UV soi chữ đỏ'}
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={redStringInput}
                onChange={(e) => setRedStringInput(e.target.value)}
                placeholder="Ghim sợi chỉ đỏ nối 2 manh mối..."
                className="flex-1 h-9 px-3 rounded-xl bg-black/75 border border-amber-500/40 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!redStringInput.trim()) return;
                  setState((p) => ({
                    ...p,
                    redStringLinks: [`🧵 ${redStringInput.trim()}`, ...p.redStringLinks],
                  }));
                  setRedStringInput('');
                  markFeatureExperienced(activeTool);
                }}
                className="h-9 px-3 rounded-full bg-rose-800 border border-amber-400 font-extrabold cursor-pointer"
              >
                + Ghim Chỉ Đỏ
              </button>
            </div>
            {poisonResult && <div className="text-amber-300 font-bold">{poisonResult}</div>}
            {runeSolved && (
              <div className="text-emerald-300 font-bold">
                ⚖️ Cổ tự &amp; hồ sơ khớp nhau: Hung thủ chính là Kẻ Đánh Cắp Đồng Hồ!
              </div>
            )}
          </div>
        );

      case 'hold-breath-0333':
        return (
          <div className="p-4 rounded-xl bg-black/65 border border-rose-500/40 text-center space-y-3 text-xs">
            <div>Nhấn liên tiếp đủ 5 lần để giữ nhịp thở an toàn qua giây 03:33!</div>
            <button
              type="button"
              onClick={() => {
                const next = holdBreathSec + 1;
                setHoldBreathSec(next);
                if (next >= 5) markFeatureExperienced('hold-breath-0333');
              }}
              className="h-11 px-6 rounded-full bg-rose-800 border border-amber-400 font-extrabold cursor-pointer"
            >
              🫁 Giữ Nhịp Thở ({Math.min(holdBreathSec, 5)}/5 giây)
            </button>
          </div>
        );

      case 'hide-and-seek':
      case 'dont-look-back':
        return (
          <div className="p-4 rounded-xl bg-black/65 border border-rose-500/40 space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              {['🚪 Tủ Quần Áo Cổ', '🛏️ Dưới Gầm Giường', '🎭 Sau Rèm Nhung Đỏ'].map((spot) => (
                <button
                  key={spot}
                  type="button"
                  onClick={() => {
                    setHideSpotResult(`✅ Anh đã ẩn nấp an toàn tại ${spot} — tiếng bước chân đi qua mất rồi!`);
                    markFeatureExperienced(activeTool);
                  }}
                  className="px-3 py-2 rounded-xl bg-black/75 border border-amber-500/40 hover:bg-rose-900 font-bold cursor-pointer"
                >
                  {spot}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const next = walkSteps + 1;
                  setWalkSteps(next);
                  setWalkResult(
                    next >= 5
                      ? '🏃 Anh đã bước thoát khỏi hành lang tối mà không hề ngoái lại!'
                      : `👣 Đã bước ${next}/5 bước... Có tiếng thì thầm gọi tên sau gáy!`
                  );
                  if (next >= 5) markFeatureExperienced('dont-look-back');
                }}
                className="px-3 py-2 rounded-xl bg-rose-800 border border-amber-400 font-extrabold cursor-pointer"
              >
                👣 Bước Tới Không Ngoái Lại ({walkSteps}/5)
              </button>
            </div>
            {(hideSpotResult || walkResult) && (
              <div className="font-bold text-amber-200">{walkResult || hideSpotResult}</div>
            )}
          </div>
        );

      case 'candle-order':
      case 'door-knock-rhythm':
      case 'wisp-catcher':
      case 'fix-clock-0333':
      case 'dark-bakery-dash':
      case 'clown-wheel':
        return (
          <div className="p-4 rounded-xl bg-black/65 border border-rose-500/40 space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((c) => {
                const lit = state.candlesLitOrder.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      const next = Array.from(new Set([...state.candlesLitOrder, c]));
                      setState((p) => ({
                        ...p,
                        candlesLitOrder: next,
                        wispsCaught: p.wispsCaught + 1,
                        clockHour: 3,
                        clockMin: 33,
                      }));
                      setKnocks((k) => k + 1);
                      setBakeryOrderIdx((o) => (o + 1) % 3);
                      setWheelPrize('🎪 Gã Hề Trao Thưởng: Hộp Kẹo Đêm Ngọt Ngào!');
                      markFeatureExperienced(activeTool);
                    }}
                    className={`w-12 h-12 rounded-xl border font-bold cursor-pointer ${
                      lit ? 'bg-amber-500/30 border-amber-400' : 'bg-black/75 border-amber-500/30'
                    }`}
                  >
                    {lit ? '🕯️' : `#${c}`}
                  </button>
                );
              })}
            </div>
            <div className="opacity-90">
              🕯️ Nến sáng: {state.candlesLitOrder.length}/5 · 👻 Ma trơi bắt: {state.wispsCaught} · 🕰️ Đồng hồ:{' '}
              {String(state.clockHour).padStart(2, '0')}:{String(state.clockMin).padStart(2, '0')} · ✊ Nhịp gõ: {knocks} · 🧁 Phục vụ đơn #{bakeryOrderIdx + 1}
            </div>
            {wheelPrize && <div className="text-amber-300 font-bold">{wheelPrize}</div>}
          </div>
        );

      case 'mirror-puzzle': {
        const shards = ['🪞', '👁️', '🩸', '👑'];
        const solved = mirrorOrder.every((v, i) => v === i);
        return (
          <div className="p-4 rounded-xl bg-black/65 border border-rose-500/40 space-y-3 text-center text-xs">
            <div>Chạm 2 mảnh gương vỡ để đổi chỗ đúng thứ tự: 🪞 → 👁️ → 🩸 → 👑</div>
            <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
              {mirrorOrder.map((tileIdx, pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => {
                    if (mirrorPick === null) {
                      setMirrorPick(pos);
                      return;
                    }
                    const next = [...mirrorOrder];
                    [next[mirrorPick], next[pos]] = [next[pos], next[mirrorPick]];
                    setMirrorOrder(next);
                    setMirrorPick(null);
                    if (next.every((v, i) => v === i)) markFeatureExperienced('mirror-puzzle');
                  }}
                  className={`h-14 rounded-xl border-2 text-2xl cursor-pointer ${
                    mirrorPick === pos
                      ? 'bg-rose-800 border-amber-400'
                      : 'bg-black/75 border-amber-500/35'
                  }`}
                >
                  {shards[tileIdx]}
                </button>
              ))}
            </div>
            {solved && <div className="text-emerald-300 font-bold">✨ Bức chân dung gương cổ đã liền lại!</div>}
          </div>
        );
      }

      case 'night-market-0333':
      case 'gothic-closet':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(activeTool === 'night-market-0333'
                ? NIGHT_MARKET_GOODS.map((g) => `${g.emoji} ${g.name}`)
                : GOTHIC_CLOSET_ITEMS.map((g) => `${g.emoji} ${g.label}`)
              ).map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setState((p) => ({
                      ...p,
                      marketBag: Array.from(new Set([label, ...p.marketBag])),
                      equippedGothic: Array.from(new Set([label, ...p.equippedGothic])),
                    }));
                    markFeatureExperienced(activeTool);
                  }}
                  className="p-2.5 rounded-xl bg-black/65 border border-amber-500/35 hover:border-amber-400 text-left text-xs font-bold cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="text-xs text-amber-200">
              🦇 Túi Chợ Đêm &amp; Phụ Kiện Đã Sở Hữu: {state.equippedGothic.join(' · ')}
            </div>
          </div>
        );

      case 'confession-box':
        return (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={fearText}
                onChange={(e) => setFearText(e.target.value)}
                placeholder="Viết nỗi lo âu muốn đốt tan biến lúc nửa đêm..."
                className="flex-1 h-10 px-3 rounded-xl bg-black/75 border border-amber-500/40 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!fearText.trim()) return;
                  setState((p) => ({ ...p, burnedFearsCount: p.burnedFearsCount + 1 }));
                  setFearText('');
                  markFeatureExperienced('confession-box');
                }}
                className="h-10 px-4 rounded-full bg-rose-800 border border-amber-400 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5" /> Đốt Tro ({state.burnedFearsCount})
              </button>
            </div>
          </div>
        );

      case 'urban-legends':
        return (
          <div className="space-y-2 p-4 rounded-xl bg-black/65 border border-rose-500/40 text-xs">
            {URBAN_LEGEND_CHATS.slice(0, legendStep).map((m, idx) => (
              <div key={idx} className="p-2.5 rounded-lg bg-black/55 border border-amber-500/25">
                <span className="text-amber-300 font-bold">[{m.time}] {m.sender}:</span> {m.text}
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                setLegendStep((s) => (s >= URBAN_LEGEND_CHATS.length ? 1 : s + 1));
                markFeatureExperienced('urban-legends');
              }}
              className="h-8 px-4 rounded-full bg-rose-800 border border-amber-400 font-extrabold cursor-pointer"
            >
              💬 Đọc Tin Nhắn Tiếp Theo
            </button>
          </div>
        );

      case 'haunted-fm': {
        const stations = [
          '88.8 MHz — Tiếng Mưa Nghĩa Trang Lạnh Lẽo',
          '99.9 MHz — Đàn Piano Cổ Gác Áp Mái',
          '103.3 MHz — Tiếng Lò Nướng Bánh Lúc 00:00',
          '66.6 MHz — Lời Thì Thầm Tiệm Bánh Giấc Mơ',
        ];
        return (
          <div className="p-4 rounded-xl bg-black/65 border border-rose-500/40 space-y-2 text-xs">
            <div className="font-bold text-amber-200">📻 {stations[fmChannel]}</div>
            <div className="flex flex-wrap gap-2">
              {stations.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setFmChannel(idx);
                    bakeryAudio.playChime(330 + idx * 60);
                    markFeatureExperienced('haunted-fm');
                  }}
                  className={`px-3 py-1 rounded-full border font-bold cursor-pointer ${
                    fmChannel === idx ? 'bg-rose-800 border-amber-400' : 'bg-black/60 border-amber-500/35'
                  }`}
                >
                  Kênh #{idx + 1}
                </button>
              ))}
            </div>
          </div>
        );
      }

      case 'dark-tarot':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {DARK_TAROT_CARDS.map((card, idx) => (
                <button
                  key={card.name}
                  type="button"
                  onClick={() => {
                    setTarotCardIdx(idx);
                    markFeatureExperienced('dark-tarot');
                  }}
                  className="p-3 rounded-xl bg-black/75 border border-amber-400/50 hover:bg-rose-950/75 text-center cursor-pointer"
                >
                  <div className="text-2xl">{tarotCardIdx === idx ? card.emoji : '🖤'}</div>
                  <div className="text-[11px] font-bold mt-1">
                    {tarotCardIdx === idx ? card.name : `Lá Tarot #${idx + 1}`}
                  </div>
                </button>
              ))}
            </div>
            {tarotCardIdx !== null && (
              <div className="p-3 rounded-xl bg-rose-950/75 border border-amber-400 text-xs text-amber-200">
                ✨ Lời tiên tri: {DARK_TAROT_CARDS[tarotCardIdx].omen}
              </div>
            )}
          </div>
        );

      case 'blood-moon-event':
      case 'night-titles':
      case 'odd-guests-wall':
      case 'crossover-gate':
      default:
        return (
          <div className="space-y-3 p-4 rounded-xl bg-black/65 border border-rose-500/40 text-xs">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setState((p) => ({
                    ...p,
                    bloodMoonActive: !p.bloodMoonActive,
                    crossoverUnlocked: true,
                  }));
                  markFeatureExperienced(activeTool);
                }}
                className="h-9 px-4 rounded-full bg-rose-800 border border-amber-400 font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Moon className="w-3.5 h-3.5" />
                <span>
                  {state.bloodMoonActive ? '🌕 Huyết Nguyệt Đang Bật (x2 Thưởng)' : '🌑 Kích Hoạt Trăng Máu & Cổng Giao Thoa'}
                </span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {NIGHT_TITLES_POOL.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, activeNightTitle: t }));
                    markFeatureExperienced(activeTool);
                  }}
                  className={`px-3 py-1 rounded-full border font-bold cursor-pointer ${
                    state.activeNightTitle === t ? 'bg-amber-500/30 border-amber-400' : 'bg-black/55 border-amber-500/30'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={guestNoteInput}
                onChange={(e) => setGuestNoteInput(e.target.value)}
                placeholder="Viết lưu bút trên tường khách lạ..."
                className="flex-1 h-9 px-3 rounded-xl bg-black/75 border border-amber-500/40 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!guestNoteInput.trim()) return;
                  setState((p) => ({
                    ...p,
                    oddGuestNotes: [guestNoteInput.trim(), ...p.oddGuestNotes],
                  }));
                  setGuestNoteInput('');
                  markFeatureExperienced(activeTool);
                }}
                className="h-9 px-3 rounded-full bg-rose-800 border border-amber-400 font-extrabold cursor-pointer"
              >
                + Ký Tên
              </button>
            </div>
            <div className="space-y-1">
              {state.oddGuestNotes.slice(0, 3).map((n, i) => (
                <div key={i} className="p-2 rounded-lg bg-black/55 border border-amber-500/25">
                  🧾 {n}
                </div>
              ))}
            </div>
            {state.crossoverUnlocked && (
              <div className="p-2.5 rounded-lg bg-purple-950/75 border border-purple-400 text-purple-100 font-bold">
                🚪 Cổng giao thoa đã mở: Chiến lợi phẩm Khu Ma Ám giờ bảo vệ giấc ngủ cho Góc Riêng của anh!
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <section
      className="rounded-3xl p-5 sm:p-6 border-2 border-amber-500/45 shadow-xl space-y-5 tbgm-permanent-white text-white"
      style={{
        background: 'linear-gradient(145deg, rgba(16, 6, 12, 0.94) 0%, rgba(36, 9, 19, 0.94) 55%, rgba(12, 6, 14, 0.95) 100%)',
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-rose-900/90 border border-amber-400/70 text-[11px] font-extrabold mb-1.5">
            <Skull className="w-3 h-3" />
            <span>50 TÍNH NĂNG MỞ RỘNG MỚI · KHU MA ÁM ĐÊM KHUYA</span>
          </div>
          <h3 className="font-display font-extrabold text-lg sm:text-xl flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Thế Giới Bóng Đêm — 50 Trải Nghiệm Kinh Dị Ngọt Ngào</span>
          </h3>
          <p className="text-xs opacity-85">
            Chạm chọn bất kỳ tính năng nào từ #01 đến #50 để tương tác trực tiếp &amp; nhận Xu Giấc Mơ!
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-2xl bg-black/65 border border-amber-400/50 text-xs font-extrabold self-start lg:self-auto">
          Đã khám phá: {state.completedIds.length} / 50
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
                ? 'bg-rose-800 border-amber-400 text-white'
                : 'bg-black/60 border-amber-500/35 text-white hover:bg-rose-950/70'
            }`}
          >
            🩸 Tất Cả (50)
          </button>
          {HAUNTED_50_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              className={`shrink-0 h-8 px-3 rounded-full text-xs font-extrabold border cursor-pointer ${
                activeCat === cat.id
                  ? 'bg-rose-800 border-amber-400 text-white'
                  : 'bg-black/60 border-amber-500/35 text-white hover:bg-rose-950/70'
              }`}
            >
              {cat.emoji} {cat.label} ({cat.range})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm trong 50 tính năng..."
            className="w-full h-8 pl-8 pr-3 rounded-full border border-amber-500/40 bg-black/70 text-xs font-semibold text-white"
          />
        </div>
      </div>

      {/* Active Interactive Workspace */}
      <div className="p-4 sm:p-5 rounded-2xl border-2 border-amber-400/50 bg-black/55 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-500/25 pb-2.5">
          <div>
            <div className="text-xs font-extrabold text-amber-300">
              Khu Ma Ám #{String(activeMeta.num).padStart(2, '0')} · +{activeMeta.rewardCoins} Xu Giấc Mơ · +{activeMeta.rewardExp} EXP
            </div>
            <h4 className="font-display font-bold text-base sm:text-lg">
              {activeMeta.emoji} {activeMeta.title}
            </h4>
            <p className="text-xs opacity-80">{activeMeta.interactiveHint}</p>
          </div>
          {state.completedIds.includes(activeMeta.id) && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-400 text-emerald-200 text-[11px] font-extrabold shrink-0 self-start">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã mở khóa
            </span>
          )}
        </div>

        {renderWorkspace()}
      </div>

      {/* Complete 50-Item Grid */}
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
                bakeryAudio.playChime(440);
              }}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                isSelected
                  ? 'bg-rose-900/75 border-amber-400 ring-2 ring-amber-400/50 shadow-md'
                  : 'bg-black/55 border-amber-500/30 hover:border-amber-400/80'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span className="text-lg leading-none">{item.emoji}</span>
                <span className="text-[10px] font-mono-num font-extrabold px-1.5 py-0.5 rounded bg-rose-950 border border-amber-500/30">
                  #{String(item.num).padStart(2, '0')} {isDone ? '✓' : ''}
                </span>
              </div>
              <div className="font-bold text-xs leading-snug">{item.title}</div>
              <p className="text-[11px] opacity-80 line-clamp-2">{item.shortDesc}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
