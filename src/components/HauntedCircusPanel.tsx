import React, { useEffect, useState } from 'react';
import { Clock, RotateCw, Sparkles, Ticket } from 'lucide-react';
import hauntedCircusStageImg from '../assets/images/haunted_circus_stage_1795933752478.jpg';
import { useBakery } from '../context/BakeryContext';
import { getLocalDateKey } from '../data/entertainmentData';
import { formatMidnightCountdown, useDailyLocationReset } from '../utils/dailyReset';
import { bakeryAudio } from '../utils/helpers';

export interface HauntedCircusPanelProps {
  onRewardCircus: (opts: {
    coins: number;
    exp: number;
    badge?: string;
    toastText: string;
  }) => { dreamTotal: number; candyTotal: number; starTotal: number };
  onCircusChill?: (sanityDrop: number, reason: string) => void;
}

interface CircusArtifact {
  id: string;
  icon: string;
  name: string;
  hint: string;
}

interface CircusWheelAct {
  id: string;
  icon: string;
  name: string;
  story: string;
  coins: number;
  exp: number;
  artifactId?: string;
  chillReason?: string;
}

interface CircusTentChoice {
  id: string;
  icon: string;
  name: string;
  subtitle: string;
  outcomes: Array<{
    story: string;
    coins: number;
    exp: number;
    artifactId?: string;
    isChill?: boolean;
  }>;
}

const CIRCUS_DAILY_STATE_KEY = 'tbgm_haunted_circus_daily_v1';

const CIRCUS_ARTIFACTS: CircusArtifact[] = [
  {
    id: 'circus-crying-clown-mask',
    icon: '🎭',
    name: 'Mặt Nạ Chú Hề Khóc Máu',
    hint: 'Tìm thấy khi quay trúng tiết mục Sân Khấu Chính hoặc mở Lều Gương Vỡ.',
  },
  {
    id: 'circus-black-ticket-13',
    icon: '🎟️',
    name: 'Tấm Vé Nhung Đen Hàng Ghế 13',
    hint: 'Rơi ra từ Hộp Ảo Thuật Cưa Đôi lúc 00:00.',
  },
  {
    id: 'circus-cracked-crystal',
    icon: '🔮',
    name: 'Quả Cầu Pha Lê Rạp Xiếc Nứt Đôi',
    hint: 'Thu thập trong Lều Bói Toán Bóng Đêm.',
  },
  {
    id: 'circus-silver-wand',
    icon: '🪄',
    name: 'Cây Gậy Ảo Thuật Xương Bạc',
    hint: 'Trao cho vị khách trụ vững qua màn Vòng Lửa Tử Thần.',
  },
];

const CIRCUS_WHEEL_ACTS: CircusWheelAct[] = [
  {
    id: 'act-fire-skulls',
    icon: '💀',
    name: 'Tung Hứng Đầu Lâu Lửa Ma Trơi',
    story: 'Chú hề không bóng tung 5 đầu lâu cháy lửa xanh giữa tiếng vỗ tay rợn tóc gáy từ hàng ghế trống!',
    coins: 440,
    exp: 36,
    artifactId: 'circus-crying-clown-mask',
  },
  {
    id: 'act-saw-box',
    icon: '🪚',
    name: 'Chiếc Hộp Cưa Đôi Không Đáy',
    story: 'Khi lưỡi cưa lướt qua chiếc rương nhung đỏ, bên trong tuôn ra hàng trăm đồng tiền sao lấp lánh và một tấm vé số 13.',
    coins: 490,
    exp: 42,
    artifactId: 'circus-black-ticket-13',
  },
  {
    id: 'act-puppet-dance',
    icon: '🪆',
    name: 'Vũ Điệu Con Rối Dây Cót Cổ',
    story: 'Dàn búp bê sứ tự động nhảy múa theo điệu Valse rạp xiếc cổ dù không hề có ai kéo dây.',
    coins: 410,
    exp: 34,
    chillReason: 'Ánh mắt búp bê sứ bất ngờ xoay thẳng về phía ghế anh ngồi!',
  },
  {
    id: 'act-phantom-lion',
    icon: '🦁',
    name: 'Sư Tử Bóng Đêm Nhảy Vòng Lửa',
    story: 'Con sư tử dệt bằng khói tím lao xuyên qua vòng lửa bạc, để lại dư ảnh sao băng rực rỡ.',
    coins: 520,
    exp: 45,
    artifactId: 'circus-silver-wand',
  },
  {
    id: 'act-bitter-candy',
    icon: '🍭',
    name: 'Gánh Kẹo Bông Đêm 03:33',
    story: 'Người bán kẹo đội mũ chóp cao trao cho anh cây kẹo bông đen vị dâu huyết nguyệt ngọt lịm kỳ lạ.',
    coins: 390,
    exp: 32,
  },
  {
    id: 'act-fortune-ball',
    icon: '🔮',
    name: 'Vòng Xoay Quả Cầu Tiên Tri Đêm',
    story: 'Quả cầu pha lê giữa rạp bỗng rực sáng hình ảnh kho báu kẹo ngọt giấu dưới khán đài cũ.',
    coins: 470,
    exp: 40,
    artifactId: 'circus-cracked-crystal',
  },
];

const CIRCUS_TENTS: CircusTentChoice[] = [
  {
    id: 'tent-mirror',
    icon: '🪞',
    name: 'Lều Chú Hề Gương Vỡ',
    subtitle: 'Bảy tấm gương phản chiếu nụ cười khác nhau',
    outcomes: [
      {
        story: 'Trong tấm gương thứ 7, chú hề khẽ cúi chào và đưa qua mặt kính một nắm xu Dream cổ cùng chiếc mặt nạ sứ!',
        coins: 450,
        exp: 36,
        artifactId: 'circus-crying-clown-mask',
      },
      {
        story: 'Tất cả hình phản chiếu bỗng chớp mắt cùng lúc — dưới chân gương lăn ra hộp quà kẹo ngọt bị bỏ quên.',
        coins: 395,
        exp: 30,
        isChill: true,
      },
    ],
  },
  {
    id: 'tent-acrobat',
    icon: '🎪',
    name: 'Lều Búp Bê Nhào Lộn Trên Không',
    subtitle: 'Sợi dây thừng giăng cao tít trong sương tím',
    outcomes: [
      {
        story: 'Con rối dây bạc lộn ba vòng trên cao rồi thả xuống chiếc vé nhung đen hàng ghế 13 và túi sao lấp lánh!',
        coins: 480,
        exp: 40,
        artifactId: 'circus-black-ticket-13',
      },
      {
        story: 'Tiếng chuông hộp nhạc vang lên khi búp bê đáp xuống lan can, thưởng cho khán giả can đảm phần quà đêm khuya.',
        coins: 420,
        exp: 34,
      },
    ],
  },
  {
    id: 'tent-magician',
    icon: '🎩',
    name: 'Lều Ảo Thuật Gia Mũ Đen',
    subtitle: 'Chiếc mũ chóp luôn nhỏ xuống sương lạnh',
    outcomes: [
      {
        story: 'Ảo thuật gia rút từ chiếc mũ trống rỗng một cây gậy xương bạc cùng quả cầu pha lê nứt phát sáng!',
        coins: 510,
        exp: 44,
        artifactId: 'circus-silver-wand',
      },
      {
        story: 'Đàn bướm đêm phát sáng bay ùa ra từ tay áo choàng, hóa thành mưa sao thưởng và viên kẹo bí mật.',
        coins: 430,
        exp: 35,
        artifactId: 'circus-cracked-crystal',
      },
    ],
  },
];

interface CircusDailyStore {
  dateKey: string;
  collectedArtifacts: string[];
  showsPerformedToday: number;
  lastActText: string;
}

function readCircusDailyStore(now: Date = new Date()): CircusDailyStore {
  const todayKey = getLocalDateKey(now);
  try {
    if (typeof window === 'undefined') {
      return { dateKey: todayKey, collectedArtifacts: [], showsPerformedToday: 0, lastActText: '' };
    }
    const raw = window.localStorage.getItem(CIRCUS_DAILY_STATE_KEY);
    if (!raw) {
      return { dateKey: todayKey, collectedArtifacts: [], showsPerformedToday: 0, lastActText: '' };
    }
    const parsed = JSON.parse(raw) as Partial<CircusDailyStore>;
    if (parsed.dateKey !== todayKey) {
      return { dateKey: todayKey, collectedArtifacts: [], showsPerformedToday: 0, lastActText: '' };
    }
    return {
      dateKey: todayKey,
      collectedArtifacts: Array.isArray(parsed.collectedArtifacts) ? parsed.collectedArtifacts : [],
      showsPerformedToday:
        typeof parsed.showsPerformedToday === 'number' ? parsed.showsPerformedToday : 0,
      lastActText: typeof parsed.lastActText === 'string' ? parsed.lastActText : '',
    };
  } catch {
    return { dateKey: todayKey, collectedArtifacts: [], showsPerformedToday: 0, lastActText: '' };
  }
}

function writeCircusDailyStore(store: CircusDailyStore): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(CIRCUS_DAILY_STATE_KEY, JSON.stringify(store));
  } catch {
    // Ignore
  }
}

const CircusMidnightCountdown: React.FC = React.memo(() => {
  const [text, setText] = useState<string>(() => formatMidnightCountdown(Date.now()));
  useEffect(() => {
    const id = window.setInterval(() => {
      setText(formatMidnightCountdown(Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  return <>{text}</>;
});
CircusMidnightCountdown.displayName = 'CircusMidnightCountdown';

export const HauntedCircusPanel: React.FC<HauntedCircusPanelProps> = ({
  onRewardCircus,
  onCircusChill,
}) => {
  const { pushToast } = useBakery();
  const { usedToday, dailyLimit, remainingToday, recordTurnUsed } =
    useDailyLocationReset('rap-xiec-quy-am');

  const [dailyStore, setDailyStore] = useState<CircusDailyStore>(() => readCircusDailyStore());
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [activeWheelAct, setActiveWheelAct] = useState<CircusWheelAct>(CIRCUS_WHEEL_ACTS[0]);
  const [resultFeedback, setResultFeedback] = useState<string>(
    () => readCircusDailyStore().lastActText
  );

  // Auto-reset circus night artifacts/log right at 00:00 midnight without 1s parent re-renders
  useEffect(() => {
    const checkDateRollover = () => {
      const todayKey = getLocalDateKey(new Date());
      setDailyStore((prev) => {
        if (prev.dateKey === todayKey) return prev;
        const fresh: CircusDailyStore = {
          dateKey: todayKey,
          collectedArtifacts: [],
          showsPerformedToday: 0,
          lastActText:
            '🕛 Đã điểm 00:00! Màn nhung Rạp Xiếc Quỷ Ám vừa kéo mở đêm diễn mới, toàn bộ lượt chơi đã được làm mới!',
        };
        writeCircusDailyStore(fresh);
        setResultFeedback(fresh.lastActText);
        return fresh;
      });
    };
    checkDateRollover();
    const timer = window.setInterval(checkDateRollover, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    writeCircusDailyStore(dailyStore);
  }, [dailyStore]);

  const grantArtifactIfNew = (artifactId?: string, collected: string[] = []): string[] => {
    if (!artifactId || collected.includes(artifactId)) return collected;
    return [...collected, artifactId];
  };

  const handleSpinCircusWheel = () => {
    if (isSpinning) return;
    if (remainingToday <= 0) {
      pushToast(
        `🎟️ Đêm nay anh đã xem hết ${dailyLimit} suất diễn Rạp Xiếc Quỷ Ám rồi! Hệ thống tự reset lúc 00:00 nhé.`,
        'info'
      );
      return;
    }

    setIsSpinning(true);
    bakeryAudio.playHauntedCircusFanfare();

    window.setTimeout(() => {
      const rolled =
        CIRCUS_WHEEL_ACTS[Math.floor(Math.random() * CIRCUS_WHEEL_ACTS.length)] ||
        CIRCUS_WHEEL_ACTS[0];
      setActiveWheelAct(rolled);
      recordTurnUsed();

      const res = onRewardCircus({
        coins: rolled.coins,
        exp: rolled.exp,
        badge: '🎪 Khán Giả Rạp Xiếc Quỷ Ám',
        toastText: `🎪 Tiết mục "${rolled.name}" hạ màn thành công!`,
      });

      if (rolled.chillReason && onCircusChill) {
        onCircusChill(8, rolled.chillReason);
      }

      const fullMsg = `${rolled.icon} ${rolled.name}: ${rolled.story} (+${res.dreamTotal} Dream, +${res.candyTotal} Candy, +${res.starTotal} Star)`;
      setResultFeedback(fullMsg);
      setDailyStore((prev) => ({
        ...prev,
        showsPerformedToday: prev.showsPerformedToday + 1,
        collectedArtifacts: grantArtifactIfNew(rolled.artifactId, prev.collectedArtifacts),
        lastActText: fullMsg,
      }));
      setIsSpinning(false);
    }, 650);
  };

  const handleEnterCircusTent = (tent: CircusTentChoice) => {
    if (isSpinning) return;
    if (remainingToday <= 0) {
      pushToast(
        `🎪 Hết lượt vào lều đêm nay (${dailyLimit}/${dailyLimit}). Rạp Xiếc sẽ tự reset lúc 00:00!`,
        'info'
      );
      return;
    }

    bakeryAudio.playHauntedCircusFanfare();
    const outcome =
      tent.outcomes[Math.floor(Math.random() * tent.outcomes.length)] || tent.outcomes[0];
    recordTurnUsed();

    const res = onRewardCircus({
      coins: outcome.coins,
      exp: outcome.exp,
      badge: '🎪 Khách Vip Rạp Xiếc Đêm',
      toastText: `🎪 Đã khám phá ${tent.name}!`,
    });

    if (outcome.isChill && onCircusChill) {
      onCircusChill(6, 'Trong lều gương, có một nụ cười khác vừa nháy mắt với anh...');
    }

    const fullMsg = `${tent.icon} ${tent.name}: ${outcome.story} (+${res.dreamTotal} Dream, +${res.candyTotal} Candy, +${res.starTotal} Star)`;
    setResultFeedback(fullMsg);
    setDailyStore((prev) => ({
      ...prev,
      showsPerformedToday: prev.showsPerformedToday + 1,
      collectedArtifacts: grantArtifactIfNew(outcome.artifactId, prev.collectedArtifacts),
      lastActText: fullMsg,
    }));
  };

  return (
    <div className="bakery-card rounded-3xl p-5 sm:p-6 space-y-5 border-2 border-rose-500/50 tbgm-permanent-white text-white shadow-xl">
      {/* Banner Header with bespoke generated haunted circus stage */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-amber-500/45 min-h-[170px] flex flex-col justify-end p-4 sm:p-5">
        <img
          src={hauntedCircusStageImg}
          alt="Rạp Xiếc Quỷ Ám dưới ánh trăng huyết nguyệt"
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/25"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-200 flex-wrap">
              <span>🎪 Sân Khấu Đêm Khuya</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Reset 00:00 mỗi ngày (còn <CircusMidnightCountdown />)
              </span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
              🎪 Rạp Xiếc Quỷ Ám (Cursed Midnight Circus)
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-white/90 max-w-2xl">
              Quay vòng xoay chú hề ma và bước vào 3 lều xiếc bí ẩn dưới ánh trăng đỏ để thu thập kẹo thưởng và 4 báu vật rạp xiếc.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <span className="px-3 py-1.5 rounded-full bg-rose-950/90 border border-amber-400/65 font-mono-num text-xs font-extrabold text-white inline-flex items-center gap-1.5 whitespace-nowrap">
              <Ticket className="w-3.5 h-3.5 text-amber-300" />
              <span>
                Vé còn lại hôm nay: {remainingToday}/{dailyLimit}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-column Circus Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Left: Vòng Quay Chú Hề Ma */}
        <div className="p-4 rounded-2xl bg-black/55 border-2 border-amber-500/40 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display font-bold text-base text-amber-200">
                🎡 Vòng Quay Tiết Mục Chú Hề Ma
              </h4>
              <span className="text-[11px] font-mono-num font-extrabold text-white/80">
                Đã diễn hôm nay: {usedToday}/{dailyLimit}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-400/45 flex items-center gap-3">
              <div
                className={`w-14 h-14 rounded-2xl bg-black/70 border-2 border-amber-400/70 flex items-center justify-center text-3xl shrink-0 transition-transform duration-300 ${
                  isSpinning ? 'scale-110 rotate-12' : ''
                }`}
              >
                {activeWheelAct.icon}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-sm font-extrabold text-white truncate">
                  {activeWheelAct.name}
                </div>
                <p className="text-xs font-semibold text-white/85 leading-relaxed">
                  {activeWheelAct.story}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={isSpinning || remainingToday <= 0}
            onClick={handleSpinCircusWheel}
            className="w-full min-h-[44px] px-4 rounded-full bg-rose-800/90 hover:bg-rose-700 disabled:opacity-55 border-2 border-amber-400/75 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer text-white transition-colors"
          >
            <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
            <span>
              {remainingToday <= 0 ? (
                <>
                  Hết vé hôm nay · Chờ reset 00:00 (<CircusMidnightCountdown />)
                </>
              ) : isSpinning ? (
                'Đang kéo rèm sân khấu...'
              ) : (
                'Quay Vòng Xoay Chú Hề Ma (1 Vé)'
              )}
            </span>
          </button>
        </div>

        {/* Right: 3 Lều Quỷ Ám Nửa Đêm */}
        <div className="p-4 rounded-2xl bg-black/55 border-2 border-purple-500/40 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <h4 className="font-display font-bold text-base text-amber-200">
              🎪 Chọn 1 Trong 3 Lều Xiếc Bí Ẩn
            </h4>
            <p className="text-xs font-semibold text-white/85">
              Mỗi cánh màn nhung che giấu một màn trình diễn ngẫu nhiên — tốn 1 vé diễn hôm nay.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
            {CIRCUS_TENTS.map((tent) => (
              <button
                key={tent.id}
                type="button"
                disabled={isSpinning || remainingToday <= 0}
                onClick={() => handleEnterCircusTent(tent)}
                className="p-3 rounded-2xl bg-black/60 hover:bg-rose-950/80 disabled:opacity-55 border-2 border-amber-500/40 hover:border-amber-400 text-left flex flex-col justify-between gap-2 cursor-pointer transition-colors"
              >
                <div className="text-2xl">{tent.icon}</div>
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold text-white">{tent.name}</div>
                  <div className="text-[11px] font-semibold text-white/75 leading-snug">
                    {tent.subtitle}
                  </div>
                </div>
                <div className="text-[11px] font-extrabold text-amber-200 inline-flex items-center gap-1 pt-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Vén màn (1 vé)</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Latest Result Box */}
      {resultFeedback && (
        <div className="p-3.5 rounded-2xl bg-amber-950/70 border-2 border-amber-400/65 text-xs sm:text-sm font-bold text-white leading-relaxed">
          {resultFeedback}
        </div>
      )}

      {/* 4 Tang Vật Rạp Xiếc (Daily Night Collection - Reset 00:00) */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-amber-200">
            🎭 Báu Vật Đêm Rạp Xiếc ({dailyStore.collectedArtifacts.length}/{CIRCUS_ARTIFACTS.length})
          </span>
          <span className="text-[11px] font-semibold text-white/75">
            Làm mới bộ sưu tập đêm &amp; lượt vé vào 00:00 mỗi ngày
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {CIRCUS_ARTIFACTS.map((art) => {
            const owned = dailyStore.collectedArtifacts.includes(art.id);
            return (
              <div
                key={art.id}
                className={`p-3 rounded-2xl border-2 space-y-1 ${
                  owned
                    ? 'bg-rose-950/75 border-amber-400/75'
                    : 'bg-black/50 border-amber-500/30 opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xl">{owned ? art.icon : '🔒'}</span>
                  <span className="text-[10px] font-extrabold text-amber-200">
                    {owned ? 'Đã thu thập' : 'Chưa mở'}
                  </span>
                </div>
                <div className="text-xs font-extrabold text-white">{art.name}</div>
                <div className="text-[11px] font-semibold text-white/75 leading-snug">{art.hint}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
