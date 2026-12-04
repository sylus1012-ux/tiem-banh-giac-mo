import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { MagicOvenLoader, runWithMagicOven } from '../../components/MagicOvenLoader';
import { triggerClickSparkleAt } from '../../utils/sparkleMagicBus';
import { setMidnightCursedMode, useDreamNightState } from '../../utils/dreamNightStore';

export type CreepyCuteFeatureId =
  | 'gothic-tea'
  | 'haunted-claw'
  | 'midnight-cookie'
  | 'shadow-oven'
  | 'day-night-garden'
  | 'dual-persona'
  | 'shadow-theater';

/* ============================================================================
   15. TIỆC TRÀ BÚP BÊ MA QUÁI (Gothic Doll Tea Party)
   ============================================================================ */

const GOTHIC_TEAS = [
  { id: 'rose-crimson', name: 'Trà Hoa Hồng Đỏ Thẫm', emoji: '🫖', effect: 'Buff Ngọt: Sức hút rạng rỡ +100% suốt tối nay!' },
  { id: 'moon-milk', name: 'Trà Sữa Trăng Khuyết', emoji: '🌙', effect: 'Buff Dịu Êm: Mọi giấc mơ đêm nay đều có vị vani!' },
  { id: 'shadow-berry', name: 'Siro Dâu Bóng Đêm', emoji: '🍷', effect: 'Lời Nguyền Vui: Bạn sẽ thèm ăn thêm một chiếc bánh dâu trong 5 phút tới!' },
];

const GOTHIC_TREATS = [
  { id: 'cat-macaron', name: 'Macaron Mắt Mèo', emoji: '🍪', bonus: 'Chú mèo đen trên bàn vừa nháy mắt khen bạn khéo chọn!' },
  { id: 'red-syrup-cake', name: 'Bánh Kem Chảy Siro Đỏ', emoji: '🎂', bonus: 'Lớp siro đỏ thực ra là mứt dâu rừng siêu ngọt lịm!' },
  { id: 'bat-cupcake', name: 'Cupcake Cánh Dơi Nhỏ', emoji: '🧁', bonus: 'Hai chiếc cánh socola đen giòn rụm tan ngay đầu lưỡi!' },
];

const GothicDollTeaParty: React.FC = () => {
  const { rewardActivity } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [teaId, setTeaId] = useState(GOTHIC_TEAS[0].id);
  const [treatId, setTreatId] = useState(GOTHIC_TREATS[0].id);
  const [outcome, setOutcome] = useState<string | null>(null);

  const tea = GOTHIC_TEAS.find((t) => t.id === teaId) || GOTHIC_TEAS[0];
  const treat = GOTHIC_TREATS.find((t) => t.id === treatId) || GOTHIC_TREATS[0];

  const serveParty = (e: React.MouseEvent<HTMLButtonElement>) => {
    triggerClickSparkleAt(e.clientX, e.clientY, 'boost');
    setOutcome(`${tea.effect} · ${treat.bonus}`);
    updateState((prev) => ({
      ...prev,
      teaPartyServed: prev.teaPartyServed + 1,
      unlockedStickers: prev.unlockedStickers.includes('stk-tea')
        ? prev.unlockedStickers
        : [...prev.unlockedStickers, 'stk-tea'],
    }));
    rewardActivity({
      locationId: 'creepy-gothic-tea',
      coins: 95,
      exp: 40,
      toastText: `Bàn Tiệc Trà Búp Bê Ma Quái đã rót ${tea.name}! 🎀`,
    });
  };

  return (
    <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-[#231020] via-[#311329] to-[#1a0b1d] text-pink-100 border-2 border-pink-400/45 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-pink-300">
            Ren Đen · Nhung Hồng · Đã tiếp {state.teaPartyServed} tiệc trà
          </div>
          <h3 className="font-display font-bold text-lg sm:text-xl text-white">
            🎀 Tiệc Trà Búp Bê Ma Quái
          </h3>
        </div>
        <div className="text-3xl">{tea.emoji} {treat.emoji}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-pink-300">1. Rót loại trà bí ẩn</div>
          {GOTHIC_TEAS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTeaId(t.id)}
              className={`w-full p-3 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                teaId === t.id
                  ? 'bg-pink-500/35 border-pink-300 text-white'
                  : 'bg-black/25 border-pink-400/20 text-pink-100/80'
              }`}
            >
              {t.emoji} {t.name}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-extrabold text-pink-300">2. Chọn bánh ngọt ma mị</div>
          {GOTHIC_TREATS.map((tr) => (
            <button
              key={tr.id}
              type="button"
              onClick={() => setTreatId(tr.id)}
              className={`w-full p-3 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                treatId === tr.id
                  ? 'bg-rose-500/35 border-rose-300 text-white'
                  : 'bg-black/25 border-pink-400/20 text-pink-100/80'
              }`}
            >
              {tr.emoji} {tr.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={serveParty}
          className="h-10 px-6 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md cursor-pointer"
        >
          Rót Trà &amp; Khai Tiệc Búp Bê
        </button>
      </div>

      {outcome && (
        <div className="p-3.5 rounded-2xl bg-pink-500/15 border border-pink-300/35 text-xs sm:text-sm font-semibold text-pink-100">
          ✨ {outcome}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   16. MÁY GẮP GẤU BÔNG BỊ ÁM (Haunted Claw Machine)
   ============================================================================ */

const HAUNTED_PLUSHIES = [
  { id: 'hp-bunny', name: 'Thỏ Một Mắt Khuy Áo', emoji: '🐰', xPct: 16, lore: 'Siêu mềm để ôm đi ngủ, chỉ hay tự quay mặt nhìn ra cửa sổ lúc 2 giờ sáng.' },
  { id: 'hp-cat', name: 'Mèo Đen Cánh Dơi', emoji: '🐈‍⬛', xPct: 33, lore: 'Phát tiếng gừ gừ cực êm dù không hề lắp pin bên trong.' },
  { id: 'hp-bear', name: 'Gấu Bông Vá Chỉ Đỏ', emoji: '🧸', xPct: 50, lore: 'Mỗi mũi chỉ đỏ trên bụng nó chứa một điều ước ngọt ngào bị lãng quên.' },
  { id: 'hp-ghost', name: 'Búp Bê Kẹo Ma', emoji: '👻', xPct: 67, lore: 'Thơm mùi kẹo bông gòn dâu, thích nằm gọn trên bàn làm việc ngắm bạn.' },
  { id: 'hp-spider', name: 'Nhện Nhung Dâu Tây', emoji: '🕷️', xPct: 84, lore: 'Tám chân bông xù màu hồng phấn, chuyên giăng lưới tơ kẹo kéo.' },
];

const HauntedClawMachine: React.FC = () => {
  const { rewardActivity, pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [clawX, setClawX] = useState(50);
  const [dropping, setDropping] = useState(false);
  const [lastCaught, setLastCaught] = useState<(typeof HAUNTED_PLUSHIES)[number] | null>(null);

  const dropClaw = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (dropping) return;
    triggerClickSparkleAt(e.clientX, e.clientY, 'boost');
    setDropping(true);

    window.setTimeout(() => {
      let nearest = HAUNTED_PLUSHIES[0];
      let bestDist = Infinity;
      for (const p of HAUNTED_PLUSHIES) {
        const d = Math.abs(p.xPct - clawX);
        if (d < bestDist) {
          bestDist = d;
          nearest = p;
        }
      }

      setDropping(false);
      if (bestDist <= 13) {
        setLastCaught(nearest);
        const isNew = !state.caughtHauntedPlushies.includes(nearest.id);
        if (isNew) {
          updateState((prev) => ({
            ...prev,
            caughtHauntedPlushies: [...prev.caughtHauntedPlushies, nearest.id],
          }));
        }
        rewardActivity({
          locationId: 'creepy-haunted-claw',
          coins: isNew ? 140 : 65,
          exp: isNew ? 55 : 25,
          toastText: `Gắp trúng ${nearest.emoji} ${nearest.name}!`,
        });
      } else {
        pushToast('Móc gắp bị trượt nhẹ rồi! Căn ngay phía trên đầu thú bông rồi thả nhé!', 'info');
      }
    }, 620);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl p-4 sm:p-5 bg-[#1b1026] border-2 border-fuchsia-500/45 text-pink-100 space-y-4">
        {/* Cabinet Stage */}
        <div className="relative h-56 rounded-2xl bg-gradient-to-b from-[#12081b] via-[#271138] to-[#321238] border border-pink-400/30 overflow-hidden">
          {/* Moving Claw Rail */}
          <div
            className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-300"
            style={{ left: `${clawX}%` }}
          >
            <div className="w-6 h-3 rounded-b bg-pink-300" />
            <div
              className="w-1 bg-pink-200/80 transition-all duration-500"
              style={{ height: dropping ? '115px' : '26px' }}
            />
            <div className="text-2xl leading-none -mt-1">🪝</div>
          </div>

          {/* Plushies Shelf */}
          {HAUNTED_PLUSHIES.map((p) => (
            <div
              key={p.id}
              style={{ left: `${p.xPct}%` }}
              className="absolute bottom-3 -translate-x-1/2 flex flex-col items-center"
            >
              <span className="text-3xl sm:text-4xl drop-shadow">{p.emoji}</span>
              <span className="text-[9px] font-bold text-pink-200/85 mt-0.5 whitespace-nowrap">
                {p.name.split(' ').slice(0, 2).join(' ')}
              </span>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={dropping}
              onClick={() => setClawX((x) => Math.max(12, x - 12))}
              className="h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Trái
            </button>
            <button
              type="button"
              disabled={dropping}
              onClick={() => setClawX((x) => Math.min(88, x + 12))}
              className="h-10 px-4 rounded-xl bg-white/10 hover:bg-white/20 font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              Phải <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={dropping}
            onClick={dropClaw}
            className="h-10 px-6 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white shadow-md cursor-pointer disabled:opacity-50"
          >
            {dropping ? 'Đang thả móc...' : '🪝 Thả Móc Gắp!'}
          </button>
        </div>

        {lastCaught && (
          <div className="p-3.5 rounded-2xl bg-fuchsia-500/20 border border-fuchsia-300/35 text-xs space-y-1">
            <div className="font-extrabold text-amber-200">
              Vừa gắp được: {lastCaught.emoji} {lastCaught.name}
            </div>
            <p className="text-pink-100/90 italic">“{lastCaught.lore}”</p>
          </div>
        )}
      </div>

      <div className="text-xs font-bold text-[var(--tbgm-muted)]">
        Bộ sưu tập thú bông bị ám ({state.caughtHauntedPlushies.length}/{HAUNTED_PLUSHIES.length}):{' '}
        {state.caughtHauntedPlushies.length === 0
          ? 'Chưa gắp bé nào'
          : HAUNTED_PLUSHIES.filter((p) => state.caughtHauntedPlushies.includes(p.id))
              .map((p) => `${p.emoji} ${p.name}`)
              .join(' · ')}
      </div>
    </div>
  );
};

/* ============================================================================
   17. BÓI BÀI TAROT BÚP BÊ & BÁNH QUY ĐEN NỬA ĐÊM (Midnight Fortune Cookie)
   ============================================================================ */

const DARK_FORTUNES = [
  { card: '🃏 Lá Bài Búp Bê Mắt Khuy', prophecy: 'Một bí mật nhỏ tưởng đã quên sẽ quay lại mỉm cười với bạn bằng tin cực vui!', mission: 'Nhiệm vụ bí mật: Bấm nút Hoàn Thành để nhận lộc nửa đêm!' },
  { card: '🌙 Lá Bài Đêm Kẹo Đen', prophecy: 'Hôm nay đừng sợ bóng tối — vì bóng tối đang che giấu một hộp bánh kem dành riêng cho bạn.', mission: 'Nhiệm vụ bí mật: Tặng bản thân một nụ cười rồi bấm nhận thưởng!' },
  { card: '🕯️ Lá Bài Ngọn Nến Tím', prophecy: 'Có một ý tưởng nhân vật táo bạo đang gõ cửa tâm trí bạn, hãy ghi lại ngay nhé!', mission: 'Nhiệm vụ bí mật: Thu thập ánh nến tím ngay tại đây!' },
  { card: '🎀 Lá Bài Ruy Băng Đỏ', prophecy: 'Sợi chỉ đỏ định mệnh vừa buộc nhẹ một điều may mắn vào cổ tay bạn.', mission: 'Nhiệm vụ bí mật: Gỡ niêm phong bánh quy đen để nhận quà!' },
];

const MidnightFortuneCookie: React.FC = () => {
  const { rewardActivity } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [drawn, setDrawn] = useState<(typeof DARK_FORTUNES)[number] | null>(null);
  const [cracking, setCracking] = useState(false);

  const crackCookie = (e: React.MouseEvent<HTMLButtonElement>) => {
    triggerClickSparkleAt(e.clientX, e.clientY, 'gold');
    setCracking(true);
    window.setTimeout(() => {
      const picked = DARK_FORTUNES[Math.floor(Math.random() * DARK_FORTUNES.length)];
      setDrawn(picked);
      setCracking(false);
      updateState((prev) => ({
        ...prev,
        crackedMidnightCookies: prev.crackedMidnightCookies + 1,
        activeDarkMission: {
          id: `dm-${Date.now()}`,
          text: picked.mission,
          target: 'instant',
          done: false,
        },
      }));
    }, 320);
  };

  const completeSecretMission = () => {
    if (!state.activeDarkMission || state.activeDarkMission.done) return;
    updateState((prev) => ({
      ...prev,
      activeDarkMission: prev.activeDarkMission
        ? { ...prev.activeDarkMission, done: true }
        : null,
    }));
    rewardActivity({
      locationId: 'creepy-midnight-cookie',
      coins: 130,
      exp: 55,
      toastText: 'Hoàn thành Nhiệm Vụ Bí Mật từ Bánh Quy Đen Nửa Đêm! 🥠✨',
    });
  };

  return (
    <div className="rounded-3xl p-6 bg-gradient-to-br from-[#160b21] to-[#261029] text-purple-100 border border-purple-400/40 text-center space-y-4">
      <div className={`text-6xl transition-transform duration-300 ${cracking ? 'scale-125 rotate-12' : ''}`}>
        🥠
      </div>
      <div>
        <h3 className="font-display font-bold text-xl text-amber-200">
          Bánh Quy Đen Nửa Đêm &amp; Tarot Búp Bê
        </h3>
        <p className="text-xs sm:text-sm text-purple-200/80 mt-1">
          Bẻ chiếc bánh quy vỏ than tre ánh tím để đọc lời tiên tri hài hước hơi rợn &amp; nhận nhiệm vụ bí mật! (Đã bẻ: {state.crackedMidnightCookies})
        </p>
      </div>

      <button
        type="button"
        onClick={crackCookie}
        className="h-11 px-7 rounded-full text-sm font-extrabold bg-gradient-to-r from-amber-400 via-pink-400 to-purple-500 text-[#190a24] shadow-md cursor-pointer"
      >
        ✨ Bẻ Bánh Quy Đen Ngay
      </button>

      {drawn && (
        <div className="max-w-lg mx-auto p-4 rounded-2xl bg-black/40 border border-amber-300/35 text-left space-y-2.5">
          <div className="text-xs font-extrabold text-amber-300">{drawn.card}</div>
          <p className="text-xs sm:text-sm italic text-purple-100">“{drawn.prophecy}”</p>
          {state.activeDarkMission && !state.activeDarkMission.done && (
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-pink-200">{state.activeDarkMission.text}</span>
              <button
                type="button"
                onClick={completeSecretMission}
                className="px-3.5 py-1.5 rounded-full bg-emerald-400 text-[#0c1a14] text-xs font-extrabold cursor-pointer"
              >
                Nhận Thưởng Bí Mật
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   18. LÒ NƯỚNG PHÉP THUẬT — CHẾ ĐỘ BÁNH BÓNG ĐÊM (Shadow Oven Showcase)
   ============================================================================ */

const ShadowOvenShowcase: React.FC = () => {
  const [state] = useDreamNightState();
  const [previewShadow, setPreviewShadow] = useState(true);

  const testBakeOverlay = () => {
    void runWithMagicOven(
      previewShadow
        ? 'Đang nướng mẻ Bánh Hồn Ma dưới ngọn lửa xanh-tím...'
        : 'Đang nướng mẻ Bánh Kem Dâu ngọt dịu...',
      async () => {
        await new Promise((r) => window.setTimeout(r, 1500));
      },
      {
        shadowMode: previewShadow,
        minDurationMs: 1500,
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewShadow(true)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              previewShadow
                ? 'bg-purple-600 text-white border-transparent'
                : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
            }`}
          >
            👻 Chế Độ Bánh Bóng Đêm
          </button>
          <button
            type="button"
            onClick={() => setPreviewShadow(false)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              !previewShadow
                ? 'bg-amber-500 text-white border-transparent'
                : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
            }`}
          >
            🧁 Chế Độ Ngọt Ngào
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={testBakeOverlay}
            className="h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Chạy Thử Toàn Màn Hình</span>
          </button>
          <button
            type="button"
            onClick={() => setMidnightCursedMode(!state.midnightMode)}
            className="h-9 px-4 rounded-full text-xs font-bold border border-purple-400/50 bg-purple-950/20 cursor-pointer"
          >
            {state.midnightMode ? 'Đang bật Nửa Đêm (Tắt)' : 'Bật Nửa Đêm Cho Toàn Web'}
          </button>
        </div>
      </div>

      <MagicOvenLoader
        variant="compact"
        shadowMode={previewShadow}
        message={
          previewShadow
            ? 'Lò Nướng Bánh Bóng Đêm · Lửa Xanh-Tím & Đàn Dơi Nhỏ'
            : 'Lò Nướng Phép Thuật · Phiên Bản Ngọt Ngào'
        }
      />
    </div>
  );
};

/* ============================================================================
   19. VƯỜN HOA HỒNG GAI & NẤM PHÁT SÁNG BAN ĐÊM (Day/Night Magic Garden)
   ============================================================================ */

const GARDEN_SEEDS = {
  day: [
    { id: 'day-straw', name: 'Dâu Tây Kem', emoji: '🍓', growSec: 6 },
    { id: 'day-sun', name: 'Hướng Dương Đường', emoji: '🌻', growSec: 8 },
    { id: 'day-mint', name: 'Bạc Hà Sữa', emoji: '🌿', growSec: 6 },
  ],
  night: [
    { id: 'night-rose', name: 'Hoa Hồng Đen Gai', emoji: '🥀', growSec: 7 },
    { id: 'night-shroom', name: 'Nấm Phát Sáng Tím', emoji: '🍄', growSec: 8 },
    { id: 'night-moth', name: 'Bướm Đêm Lấp Lánh', emoji: '🦋', growSec: 9 },
  ],
};

const ALL_SEEDS = [...GARDEN_SEEDS.day, ...GARDEN_SEEDS.night];

const DayNightMagicGarden: React.FC = () => {
  const { rewardActivity } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [gardenMode, setGardenMode] = useState<'day' | 'night'>('night');
  const [selectedSeedId, setSelectedSeedId] = useState('night-rose');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const hasGrowingPlot = state.gardenPlots.some((p) =>
    Boolean(p.plantId && typeof p.readyAt === 'number' && p.readyAt > nowMs)
  );

  useEffect(() => {
    if (!hasGrowingPlot) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasGrowingPlot]);

  const switchMode = (m: 'day' | 'night') => {
    setGardenMode(m);
    setSelectedSeedId(GARDEN_SEEDS[m][0].id);
  };

  const handlePlotClick = (plotId: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const plot = state.gardenPlots.find((p) => p.id === plotId);
    if (!plot) return;

    if (!plot.plantId) {
      const seed = ALL_SEEDS.find((s) => s.id === selectedSeedId) || GARDEN_SEEDS[gardenMode][0];
      const now = Date.now();
      triggerClickSparkleAt(e.clientX, e.clientY, 'default');
      updateState((prev) => ({
        ...prev,
        gardenPlots: prev.gardenPlots.map((p) =>
          p.id === plotId
            ? { ...p, mode: gardenMode, plantId: seed.id, plantedAt: now, readyAt: now + seed.growSec * 1000 }
            : p
        ),
      }));
      return;
    }

    const ready = plot.readyAt ? nowMs >= plot.readyAt : true;
    if (!ready) {
      // Magic water speeds up immediately!
      triggerClickSparkleAt(e.clientX, e.clientY, 'boost');
      updateState((prev) => ({
        ...prev,
        gardenPlots: prev.gardenPlots.map((p) =>
          p.id === plotId ? { ...p, readyAt: Date.now() } : p
        ),
      }));
      return;
    }

    const seed = ALL_SEEDS.find((s) => s.id === plot.plantId);
    triggerClickSparkleAt(e.clientX, e.clientY, 'gold');
    updateState((prev) => ({
      ...prev,
      gardenPlots: prev.gardenPlots.map((p) =>
        p.id === plotId ? { ...p, plantId: null, plantedAt: null, readyAt: null } : p
      ),
      gardenBasket: {
        ...prev.gardenBasket,
        [plot.plantId!]: (prev.gardenBasket[plot.plantId!] || 0) + 1,
      },
      unlockedStickers:
        plot.plantId?.startsWith('night-') && !prev.unlockedStickers.includes('stk-rose')
          ? [...prev.unlockedStickers, 'stk-rose']
          : prev.unlockedStickers,
    }));
    rewardActivity({
      locationId: 'creepy-day-night-garden',
      coins: plot.plantId.startsWith('night-') ? 95 : 65,
      exp: 35,
      toastText: `Thu hoạch ${seed?.emoji || '✨'} ${seed?.name || 'nguyên liệu hiếm'}!`,
    });
  };

  return (
    <div
      className={`rounded-3xl p-5 border transition-colors space-y-4 ${
        gardenMode === 'night'
          ? 'bg-gradient-to-b from-[#150c26] to-[#241136] text-purple-100 border-purple-400/40'
          : 'bg-gradient-to-b from-[#fff7ed] to-[#ecfdf5] text-[#3d222c] border-emerald-300/70'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => switchMode('day')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
              gardenMode === 'day' ? 'bg-amber-400 text-[#3d222c]' : 'bg-white/10 border border-white/20'
            }`}
          >
            <Sun className="w-3.5 h-3.5" /> Ban Ngày
          </button>
          <button
            type="button"
            onClick={() => switchMode('night')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
              gardenMode === 'night' ? 'bg-purple-500 text-white' : 'bg-black/5 border border-black/10'
            }`}
          >
            <Moon className="w-3.5 h-3.5" /> Ban Đêm Ma Mị
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {GARDEN_SEEDS[gardenMode].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSeedId(s.id)}
              className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                selectedSeedId === s.id
                  ? 'bg-rose-500 text-white border-transparent'
                  : gardenMode === 'night'
                    ? 'bg-white/10 border-purple-300/30'
                    : 'bg-white/80 border-emerald-300'
              }`}
            >
              {s.emoji} {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* 6 Garden Plots */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {state.gardenPlots.map((plot) => {
          const seed = plot.plantId ? ALL_SEEDS.find((s) => s.id === plot.plantId) : null;
          const remainingSec = plot.readyAt ? Math.max(0, Math.ceil((plot.readyAt - nowMs) / 1000)) : 0;
          const isReady = Boolean(seed && remainingSec === 0);

          return (
            <button
              key={plot.id}
              type="button"
              onClick={(e) => handlePlotClick(plot.id, e)}
              className={`h-28 rounded-2xl border-2 flex flex-col items-center justify-center p-3 text-center transition-all cursor-pointer ${
                isReady
                  ? 'border-amber-400 bg-amber-400/20 shadow-md scale-[1.02]'
                  : gardenMode === 'night'
                    ? 'border-purple-400/30 bg-black/30 hover:border-purple-300'
                    : 'border-emerald-300/70 bg-white/70 hover:border-emerald-500'
              }`}
            >
              {!seed ? (
                <>
                  <span className="text-2xl opacity-60">🌱</span>
                  <span className="text-[11px] font-bold mt-1 opacity-75">Ô #{plot.id} · Bấm để trồng</span>
                </>
              ) : isReady ? (
                <>
                  <span className="text-3xl tbgm-puppet-bob">{seed.emoji}</span>
                  <span className="text-[11px] font-extrabold mt-1">Thu hoạch {seed.name}!</span>
                </>
              ) : (
                <>
                  <span className="text-2xl">{seed.emoji}</span>
                  <span className="text-[11px] font-mono-num font-bold mt-1 inline-flex items-center gap-1">
                    <Droplets className="w-3 h-3" /> {remainingSec}s (Bấm tưới nhanh)
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="text-xs opacity-85">
        Giỏ nguyên liệu đã hái:{' '}
        {Object.keys(state.gardenBasket).length === 0
          ? 'Chưa thu hoạch'
          : Object.entries(state.gardenBasket)
              .map(([id, qty]) => {
                const s = ALL_SEEDS.find((x) => x.id === id);
                return `${s?.emoji || '✨'} ${s?.name || id}: ${qty}`;
              })
              .join(' · ')}
      </div>
    </div>
  );
};

/* ============================================================================
   20. CHẾ ĐỘ "NHÂN CÁCH THỨ HAI" (Sweet vs. Dark Lore 3D Flip Studio)
   ============================================================================ */

const DualPersonaFlipStudio: React.FC = () => {
  const { characters, openCharacterDetail } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [charId, setCharId] = useState(characters[0]?.id || '');
  const [flipped, setFlipped] = useState(false);

  const char = useMemo(
    () => characters.find((c) => c.id === charId) || characters[0] || null,
    [characters, charId]
  );

  const savedOverride = char ? state.darkPersonas[char.id] || {} : {};
  const darkQuote =
    savedOverride.quote ||
    (char
      ? `“Khi ánh đèn Tiệm Bánh tắt đi, ${char.name} mới thực sự gỡ bỏ chiếc mặt nạ ngọt ngào...”`
      : '“Bóng tối chỉ là mặt sau của chiếc bánh ngọt ngào nhất.”');
  const darkLore =
    savedOverride.lore ||
    (char
      ? `Nhân cách bóng đêm của ${char.name} thức tỉnh lúc 00:00 — mang theo ký ức ẩn giấu từ ${char.world || 'Thế giới Giấc Mơ'} cùng sức hút vừa nguy hiểm vừa dịu dàng.`
      : 'Chọn một nhân vật để lật thẻ 3D sang mặt Bí Ẩn / Hắc Hóa.');

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
      <div className="md:col-span-5">
        <div className="tbgm-flip-scene w-full max-w-[270px] mx-auto">
          <div className={`tbgm-flip-card h-[320px] ${flipped ? 'is-flipped' : ''}`}>
            {/* Front: Daylight Sweet */}
            <div className="tbgm-flip-face h-full rounded-3xl p-4 bg-gradient-to-b from-rose-50 via-white to-amber-50 text-[#3d222c] border-2 border-rose-300 shadow-lg flex flex-col items-center justify-between text-center">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-rose-500">
                ☀️ Mặt Ngọt Ngào · Daylight
              </div>
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-md bg-rose-100 flex items-center justify-center">
                {char?.avatar ? (
                  <img src={char.avatar} alt={char.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">🧁</span>
                )}
              </div>
              <div>
                <div className="font-display font-extrabold text-lg truncate max-w-[210px]">
                  {char?.name || 'Nhân Vật Tiệm Bánh'}
                </div>
                <p className="text-xs italic text-[#7c515e] mt-1 line-clamp-2">
                  “{char?.slogan || 'Ngọt dịu như hương vani sớm mai ♡'}”
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="w-full h-9 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
              >
                🌙 Lật Sang Mặt Hắc Hóa (3D)
              </button>
            </div>

            {/* Back: Dark Lore */}
            <div className="tbgm-flip-face tbgm-flip-face-back h-full rounded-3xl p-4 bg-gradient-to-b from-[#190922] via-[#2c0d2e] to-[#0f0618] text-purple-100 border-2 border-fuchsia-500/70 shadow-[0_16px_40px_rgba(168,85,247,0.45)] flex flex-col items-center justify-between text-center">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-fuchsia-300">
                🩸 Nhân Cách Thứ Hai · Dark Lore
              </div>
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-fuchsia-400 shadow-lg bg-purple-950 flex items-center justify-center">
                {char?.avatar ? (
                  <img
                    src={char.avatar}
                    alt={char.name}
                    className="w-full h-full object-cover contrast-125 saturate-75 brightness-90"
                  />
                ) : (
                  <span className="text-4xl">🥀</span>
                )}
              </div>
              <div className="space-y-1">
                <div className="font-display font-extrabold text-base text-amber-200 truncate max-w-[210px]">
                  {char?.name || 'Nhân Vật'} · Bóng Đêm
                </div>
                <p className="text-[11px] italic text-pink-200 line-clamp-2">{darkQuote}</p>
                <p className="text-[11px] text-purple-200/85 line-clamp-3">{darkLore}</p>
              </div>
              <button
                type="button"
                onClick={() => setFlipped(false)}
                className="w-full h-9 rounded-full text-xs font-extrabold bg-amber-300 text-[#190922] cursor-pointer"
              >
                ☀️ Lật Về Mặt Ngọt Ngào
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="md:col-span-7 space-y-3">
        <h3 className="font-display font-bold text-lg">
          Tùy Chỉnh Nhân Cách Thứ Hai (Đồng Bộ Trực Tiếp Trên Trang Chi Tiết Nhân Vật!)
        </h3>
        {characters.length > 0 && (
          <select
            value={char?.id || ''}
            onChange={(e) => setCharId(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-bold"
          >
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}

        {char && (
          <>
            <input
              type="text"
              value={savedOverride.quote || ''}
              onChange={(e) =>
                updateState((prev) => ({
                  ...prev,
                  darkPersonas: {
                    ...prev.darkPersonas,
                    [char.id]: { ...(prev.darkPersonas[char.id] || {}), quote: e.target.value },
                  },
                }))
              }
              placeholder="Câu thoại riêng cho mặt Bí Ẩn / Hắc Hóa..."
              className="w-full h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-semibold"
            />
            <textarea
              rows={3}
              value={savedOverride.lore || ''}
              onChange={(e) =>
                updateState((prev) => ({
                  ...prev,
                  darkPersonas: {
                    ...prev.darkPersonas,
                    [char.id]: { ...(prev.darkPersonas[char.id] || {}), lore: e.target.value },
                  },
                }))
              }
              placeholder="Mô tả bí mật / Dark Lore riêng khi lật thẻ 3D..."
              className="w-full p-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-semibold"
            />
            <button
              type="button"
              onClick={() => openCharacterDetail(char.id)}
              className="h-9 px-4 rounded-full text-xs font-extrabold border border-purple-400/60 text-purple-700 dark:text-purple-200 cursor-pointer"
            >
              Mở Hồ Sơ {char.name} Để Lật Thẻ 3D →
            </button>
          </>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   21. RẠP CHIẾU BÓNG MA NHỎ (Shadow Puppet Theater)
   ============================================================================ */

const SHADOW_PLAYS = [
  {
    id: 'play-rabbit',
    title: 'Vở 1 · Chú Thỏ Và Chiếc Bánh Nửa Đêm',
    scenes: [
      { left: '🐰', right: '🏰', caption: 'Màn 1: Dưới ánh trăng vàng cổ tích, bóng chú thỏ nhỏ rón rén tiến lại gần cánh cổng Tiệm Bánh đã khóa kín...' },
      { left: '🐰', right: '👻', caption: 'Màn 2: Một cái bóng cao lêu nghêu bất ngờ hiện lên trên bức tường giấy cắt — khiến chú thỏ giật bắn mình!' },
      { left: '🐰', right: '🧁', caption: 'Màn Kết Ngọt Lịm: Hóa ra đó chỉ là bóng chiếc mũ đầu bếp của bác Gấu đang bưng khay bánh cà rốt nóng hổi ra tặng chú thỏ đói bụng! ♡' },
    ],
  },
  {
    id: 'play-doll',
    title: 'Vở 2 · Công Chúa Búp Bê Trong Tủ Kính',
    scenes: [
      { left: '🪆', right: '🕯️', caption: 'Màn 1: Ngọn nến tầng hầm khẽ lay, bóng công chúa búp bê bước xuống khỏi kệ gỗ và xoay một vòng điệu van-xơ...' },
      { left: '🪆', right: '🐈‍⬛', caption: 'Màn 2: Đôi mắt vàng rực của chú mèo đen xuất hiện trong màn sương khiến cả sân khấu nín thở!' },
      { left: '🪆', right: '🎀', caption: 'Màn Kết Ngọt Lịm: Chú mèo đen ngậm chiếc nơ hồng bị rơi trả lại cho búp bê, rồi cả hai cùng uống trà hoa cúc tới sáng! ♡' },
    ],
  },
  {
    id: 'play-witch',
    title: 'Vở 3 · Lò Nướng Của Phù Thủy Đường Ngọt',
    scenes: [
      { left: '🧙‍♀️', right: '🔥', caption: 'Màn 1: Nàng phù thủy khuấy chiếc vạc bốc khói tím nghi ngút giữa đêm giông bão rầm rì...' },
      { left: '🧙‍♀️', right: '🦇', caption: 'Màn 2: Đàn dơi nhỏ ùa ra từ ống khói mang theo thứ hương thơm kỳ lạ lan khắp thị trấn...' },
      { left: '🧙‍♀️', right: '🍓', caption: 'Màn Kết Ngọt Lịm: Không phải độc dược gì đâu — đó là mẻ mứt dâu tây siêu ngon mà nàng gửi dơi đi phát quà sáng cho cả xóm! ♡' },
    ],
  },
];

const ShadowPuppetTheater: React.FC = () => {
  const { rewardActivity } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [playIdx, setPlayIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);

  const play = SHADOW_PLAYS[playIdx];
  const scene = play.scenes[sceneIdx];

  const nextScene = () => {
    if (sceneIdx < play.scenes.length - 1) {
      const next = sceneIdx + 1;
      setSceneIdx(next);
      if (next === play.scenes.length - 1 && !state.watchedShadowPlays.includes(play.id)) {
        updateState((prev) => ({
          ...prev,
          watchedShadowPlays: [...prev.watchedShadowPlays, play.id],
        }));
        rewardActivity({
          locationId: 'creepy-shadow-theater',
          coins: 110,
          exp: 45,
          toastText: `Hạ màn vở "${play.title}" với cái kết ngọt lịm! 🎭`,
        });
      }
    } else {
      setSceneIdx(0);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {SHADOW_PLAYS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPlayIdx(idx);
              setSceneIdx(0);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              playIdx === idx
                ? 'bg-amber-600 text-white border-transparent'
                : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
            }`}
          >
            🎭 {p.title}
          </button>
        ))}
      </div>

      {/* Backlit Paper-Cutout Shadow Stage */}
      <div className="rounded-3xl border-[6px] border-[#24120c] bg-[#160b08] p-4 shadow-xl space-y-3">
        <div className="relative h-56 rounded-2xl overflow-hidden bg-[radial-gradient(ellipse_at_center,#fef08a_0%,#f59e0b_48%,#7c2d12_88%,#290f08_100%)] flex items-end justify-around pb-7 px-8">
          {/* Paper-cutout trees silhouette */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-[#160b08]" />

          {/* Left Shadow Puppet */}
          <div
            className="text-6xl sm:text-7xl tbgm-puppet-bob select-none"
            style={{ filter: 'brightness(0) drop-shadow(0 0 8px rgba(254,240,138,0.4))' }}
          >
            {scene.left}
          </div>

          {/* Right Shadow Puppet */}
          <div
            className="text-6xl sm:text-7xl tbgm-puppet-bob select-none"
            style={{
              filter: 'brightness(0) drop-shadow(0 0 8px rgba(254,240,138,0.4))',
              animationDelay: '0.6s',
            }}
          >
            {scene.right}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-black/55 text-amber-100 text-xs sm:text-sm leading-relaxed">
          {scene.caption}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono-num text-amber-300/80">
            Cảnh {sceneIdx + 1}/{play.scenes.length}
          </span>
          <button
            type="button"
            onClick={nextScene}
            className="h-9 px-5 rounded-full text-xs font-extrabold bg-amber-400 text-[#1b0e08] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {sceneIdx < play.scenes.length - 1 ? (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Chuyển Cảnh Tiếp Theo</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Diễn Lại Từ Đầu</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   Exported Section Renderer for All 7 Creepy-Cute Features
   ============================================================================ */

export const CREEPY_CUTE_TABS: Array<{ id: CreepyCuteFeatureId; emoji: string; label: string }> = [
  { id: 'gothic-tea', emoji: '🎀', label: 'Tiệc Trà Ma Quái' },
  { id: 'haunted-claw', emoji: '🪝', label: 'Máy Gắp Bị Ám' },
  { id: 'midnight-cookie', emoji: '🥠', label: 'Bánh Quy Đen' },
  { id: 'shadow-oven', emoji: '👻', label: 'Lò Bánh Bóng Đêm' },
  { id: 'day-night-garden', emoji: '🥀', label: 'Vườn Ngày & Đêm' },
  { id: 'dual-persona', emoji: '🌗', label: 'Nhân Cách Thứ Hai' },
  { id: 'shadow-theater', emoji: '🎭', label: 'Rạp Bóng Ma' },
];

export const CreepyCuteFeatures: React.FC<{ activeId: CreepyCuteFeatureId }> = ({ activeId }) => {
  switch (activeId) {
    case 'gothic-tea':
      return <GothicDollTeaParty />;
    case 'haunted-claw':
      return <HauntedClawMachine />;
    case 'midnight-cookie':
      return <MidnightFortuneCookie />;
    case 'shadow-oven':
      return <ShadowOvenShowcase />;
    case 'day-night-garden':
      return <DayNightMagicGarden />;
    case 'dual-persona':
      return <DualPersonaFlipStudio />;
    case 'shadow-theater':
      return <ShadowPuppetTheater />;
    default:
      return <GothicDollTeaParty />;
  }
};
