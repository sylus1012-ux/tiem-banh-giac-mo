import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Flame,
  Palette,
  Play,
  Sparkles,
  Square,
  Train,
  Volume2,
} from 'lucide-react';
import { bakeryAudio } from '../../utils/helpers';
import type { SweetViewProps } from './sweetCornerStore';

/* =========================================================================
   10. Xưởng Làm Nến Thơm Thảo Mộc & Đào Chín
   ========================================================================= */
const CANDLE_SCENTS = [
  { id: 'peach', name: 'Đào Chín Mật Ong', emoji: '🍑', hex: '#fecdd3' },
  { id: 'lavender', name: 'Oải Hương Ngủ Ngon', emoji: '🪻', hex: '#e9d5ff' },
  { id: 'vanilla', name: 'Bánh Quy Vani Ấm', emoji: '🍪', hex: '#fef3c7' },
  { id: 'sakura', name: 'Hoa Anh Đào Sương Sớm', emoji: '🌸', hex: '#fbcfe8' },
];

export const ScentedCandleAtelierView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [scentId, setScentId] = useState(CANDLE_SCENTS[0].id);
  const [drops, setDrops] = useState(2);
  const [lit, setLit] = useState(false);
  const scent = CANDLE_SCENTS.find((s) => s.id === scentId) || CANDLE_SCENTS[0];

  const handleLight = () => {
    setLit(true);
    bakeryAudio.playSparkleMagicChime();
    onReward(185, 16, `🕯️ Hũ nến thơm ${scent.name} (${drops} giọt tinh dầu) đã tỏa hương ấm áp!`);
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Xưởng Làm Nến Thơm Thảo Mộc &amp; Đào Chín</h2>
      <div className="grid grid-cols-2 gap-2">
        {CANDLE_SCENTS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setScentId(s.id);
              setLit(false);
            }}
            className={`p-2.5 rounded-2xl border text-xs font-bold cursor-pointer ${s.id === scentId ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'}`}
          >
            {s.emoji} {s.name}
          </button>
        ))}
      </div>

      <div className="rounded-3xl p-6 border border-amber-200 space-y-2 tbgm-permanent-black text-black" style={{ backgroundColor: scent.hex }}>
        <div className="text-4xl">{lit ? '🔥' : '🕯️'}</div>
        <div className="text-sm font-extrabold">{scent.emoji} {scent.name}</div>
        <div className="text-xs font-semibold">Tinh dầu thơm: {drops}/5 giọt · {lit ? 'Đang tỏa hương dịu êm' : 'Chưa thắp lửa'}</div>
      </div>

      <div className="flex justify-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => {
            setDrops((d) => (d >= 5 ? 1 : d + 1));
            bakeryAudio.playChime(1046.5);
          }}
          className="px-4 py-2 rounded-full border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer"
        >
          💧 Nhỏ Thêm Tinh Dầu ({drops}/5)
        </button>
        <button type="button" onClick={handleLight} className="px-5 py-2 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
          <Flame className="w-3.5 h-3.5" /> Thắp Sáng Hũ Nến
        </button>
      </div>
    </div>
  );
};

/* =========================================================================
   11. Tiệm Hoa Ép & Làm Bookmark Cổ Tích
   ========================================================================= */
const PRESSED_FLOWERS = ['🌸', '🌷', '🪻', '🌻', '🌼', '🍀'];

export const PressedFlowerBookmarkView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [selectedFlowers, setSelectedFlowers] = useState<string[]>(['🌸', '🍀']);
  const [goldLeaf, setGoldLeaf] = useState(true);
  const [quote, setQuote] = useState('Mỗi trang sách mở ra một giấc mơ dịu êm ♡');
  const [savedCount, setSavedCount] = useState(0);

  const toggleFlower = (fl: string) => {
    setSelectedFlowers((prev) =>
      prev.includes(fl) ? prev.filter((x) => x !== fl) : [...prev, fl].slice(0, 4)
    );
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Bookmark className="w-5 h-5 text-[var(--tbgm-primary)]" /> Tiệm Hoa Ép &amp; Bookmark Cổ Tích
      </h2>

      <div className="flex justify-center gap-2 flex-wrap">
        {PRESSED_FLOWERS.map((fl) => (
          <button
            key={fl}
            type="button"
            onClick={() => toggleFlower(fl)}
            className={`w-10 h-10 rounded-full border text-xl cursor-pointer ${
              selectedFlowers.includes(fl) ? 'border-[var(--tbgm-primary)] bg-rose-100' : 'border-[var(--tbgm-border)]'
            }`}
          >
            {fl}
          </button>
        ))}
      </div>

      <div className={`max-w-xs mx-auto rounded-3xl p-5 bg-gradient-to-b from-emerald-50 to-amber-50 tbgm-permanent-black text-black space-y-2 ${goldLeaf ? 'border-2 border-amber-400 shadow-md' : 'border border-emerald-200'}`}>
        <div className="text-2xl tracking-widest">{selectedFlowers.join(' ') || '🌸'}</div>
        <p className="text-xs font-bold italic">“{quote}”</p>
        <div className="text-[10px] font-extrabold text-amber-700">{goldLeaf ? '✨ Dát Viền Lá Vàng Cổ Tích' : 'Viền Giấy Mộc'}</div>
      </div>

      <input
        type="text"
        value={quote}
        onChange={(e) => setQuote(e.target.value)}
        maxLength={80}
        className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 text-xs"
      />

      <div className="flex gap-2 justify-center">
        <button type="button" onClick={() => setGoldLeaf((g) => !g)} className="px-4 py-2 rounded-full border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer">
          {goldLeaf ? '✨ Bỏ Dát Vàng' : '✨ Dát Nhũ Vàng'}
        </button>
        <button
          type="button"
          onClick={() => {
            setSavedCount((c) => c + 1);
            bakeryAudio.playSparkleMagicChime();
            onReward(180, 16, `🔖 Đã ép xong chiếc Bookmark Hoa Khô #${savedCount + 1}!`);
          }}
          className="px-5 py-2 rounded-full bakery-btn-primary text-xs font-bold cursor-pointer"
        >
          🔖 Ép Hoa &amp; Lưu Bookmark ({savedCount})
        </button>
      </div>
    </div>
  );
};

/* =========================================================================
   12. Tiệm Xâu Vòng Tay Hạt Cườm & Charm Dâu
   ========================================================================= */
const BEAD_PALETTE = ['🍓', '🫧', '⭐', '🧸', '🩷', '🟣', '💠', '🌸'];

export const BeadBraceletDiyView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [beads, setBeads] = useState<string[]>(['🍓', '🫧', '🩷', '⭐', '🧸', '🫧', '🌸', '🟣', '💠', '🍓']);
  const [activeBead, setActiveBead] = useState('🍓');
  const [crafted, setCrafted] = useState(0);

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Tiệm Xâu Vòng Tay Hạt Cườm &amp; Charm Dâu</h2>
      <div className="flex justify-center gap-1.5 flex-wrap">
        {BEAD_PALETTE.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setActiveBead(b)}
            className={`w-9 h-9 rounded-full border text-lg cursor-pointer ${
              activeBead === b ? 'border-[var(--tbgm-primary)] bg-rose-100 scale-110' : 'border-[var(--tbgm-border)]'
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-3xl bg-rose-50/80 border border-rose-200 flex flex-wrap justify-center gap-2">
        {beads.map((b, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setBeads((prev) => prev.map((x, idx) => (idx === i ? activeBead : x)));
              bakeryAudio.playChime(987.77 + i * 35);
            }}
            className="w-10 h-10 rounded-full bg-white border border-rose-300 shadow-xs text-lg cursor-pointer hover:scale-110 transition-transform"
          >
            {b}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          setCrafted((c) => c + 1);
          bakeryAudio.playSparkleMagicChime();
          onReward(190, 18, `📿 Đã xâu xong chiếc vòng tay may mắn #${crafted + 1}!`);
        }}
        className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
      >
        📿 Thắt Dây &amp; Đeo Vòng Tay ({crafted})
      </button>
    </div>
  );
};

/* =========================================================================
   13. Phòng Mix Âm Thanh ASMR Tiệm Bánh (0 KB Synthetic Web Audio)
   ========================================================================= */
const ASMR_CHANNELS = [
  { id: 'rain', name: 'Mưa Nhẹ Mái Hiên', emoji: '🌧️', freq: 392 },
  { id: 'tea', name: 'Rót Trà Hoa Ấm', emoji: '🍵', freq: 523.25 },
  { id: 'oven', name: 'Lửa Lò Tí Tách', emoji: '🔥', freq: 293.66 },
  { id: 'bell', name: 'Chuông Cửa Tiệm', emoji: '🔔', freq: 880 },
] as const;

export const BakeryAsmrStudioView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [active, setActive] = useState<Record<string, boolean>>({ rain: false, tea: false, oven: false, bell: false });
  const loopRef = useRef<number | null>(null);

  const anyOn = Object.values(active).some(Boolean);

  useEffect(() => {
    if (!anyOn) {
      if (loopRef.current) window.clearInterval(loopRef.current);
      return;
    }
    const tick = () => {
      ASMR_CHANNELS.forEach((ch) => {
        if (active[ch.id] && Math.random() < 0.65) {
          bakeryAudio.playChime(ch.freq * (0.95 + Math.random() * 0.12));
        }
      });
    };
    tick();
    loopRef.current = window.setInterval(tick, 1400);
    return () => {
      if (loopRef.current) window.clearInterval(loopRef.current);
    };
  }, [active, anyOn]);

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Volume2 className="w-5 h-5 text-[var(--tbgm-primary)]" /> Phòng Mix Âm Thanh ASMR (0 KB Siêu Nhẹ)
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {ASMR_CHANNELS.map((ch) => {
          const isOn = active[ch.id];
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActive((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))}
              className={`p-4 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 cursor-pointer ${
                isOn ? 'border-[var(--tbgm-primary)] bg-sky-50 dark:bg-sky-950/40 shadow-xs' : 'border-[var(--tbgm-border)]'
              }`}
            >
              <span className="text-2xl">{ch.emoji}</span>
              <span>{ch.name}</span>
              <span className="text-[10px] text-[var(--tbgm-primary)]">{isOn ? '🔊 ĐANG BẬT' : 'Chạm để bật'}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          bakeryAudio.playSparkleMagicChime();
          onReward(175, 15, '🎧 Đã thư giãn cùng không gian ASMR Tiệm Bánh Giấc Mơ!');
        }}
        className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
      >
        ✨ Ghi Nhận Phút Thư Giãn ASMR
      </button>
    </div>
  );
};

/* =========================================================================
   14. Đài Thiên Văn Đếm Cừu Chúc Ngủ Ngon 00:00
   ========================================================================= */
export const SleepySheepObservatoryView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [sheepCount, setSheepCount] = useState(0);
  const [jumping, setJumping] = useState(false);

  const countSheep = () => {
    const next = sheepCount + 1;
    setSheepCount(next);
    setJumping(true);
    window.setTimeout(() => setJumping(false), 320);
    bakeryAudio.playChime(659.25 + (next % 5) * 60);
    if (next % 5 === 0) {
      bakeryAudio.playSparkleMagicChime();
      onReward(185, 16, `🐑 Đã đếm ${next} bé cừu kem bông nhảy qua ánh trăng khuya!`);
    }
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Đài Thiên Văn Đếm Cừu 00:00</h2>
      <div className="rounded-3xl p-6 bg-gradient-to-b from-indigo-950 to-purple-950 tbgm-permanent-white text-white space-y-3 border border-indigo-300/40">
        <div className="text-xs font-bold text-amber-200">🌙 Đã đếm: {sheepCount} bé cừu (Mỗi 5 bé nhận quà giấc mơ!)</div>
        <div className={`text-5xl transition-transform duration-200 ${jumping ? '-translate-y-4 scale-110' : ''}`}>
          🐑✨
        </div>
        <div className="text-xs text-white/80">🪵🪵🪵 Hàng rào ánh trăng 🪵🪵🪵</div>
      </div>
      <button type="button" onClick={countSheep} className="px-7 py-3 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        🐑 Chạm Cho Bé Cừu Nhảy Qua Rào
      </button>
    </div>
  );
};

/* =========================================================================
   15. Khinh Khí Cầu Dâu Tây Du Ngoạn Trên Mây
   ========================================================================= */
export const StrawberryHotAirBalloonView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [altitude, setAltitude] = useState(50);
  const [cloudCaught, setCloudCaught] = useState(0);
  const [targetAlt, setTargetAlt] = useState(70);

  const catchCloud = () => {
    const close = Math.abs(altitude - targetAlt) <= 22;
    const next = cloudCaught + 1;
    setCloudCaught(next);
    setTargetAlt(20 + Math.floor(Math.random() * 65));
    bakeryAudio.playSparkleMagicChime();
    onReward(
      close ? 210 : 165,
      close ? 19 : 14,
      close ? '🎈 Bắt trúng Bưu Phẩm Dù Vàng giữa tầng mây kẹo bông!' : '🎈 Đã lướt qua tầng mây dâu tây mềm mịn!'
    );
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Khinh Khí Cầu Dâu Tây Du Ngoạn (Độ cao: {altitude}m)</h2>
      <div className="relative h-48 rounded-3xl bg-gradient-to-b from-sky-200 via-pink-100 to-amber-100 border border-sky-300 overflow-hidden tbgm-permanent-black text-black">
        <div className="absolute right-6 text-2xl font-bold" style={{ bottom: `${targetAlt}%` }}>
          🎁☁️
        </div>
        <div className="absolute left-8 text-4xl transition-all duration-200" style={{ bottom: `${altitude}%` }}>
          🎈🍓
        </div>
      </div>
      <input
        type="range"
        min={10}
        max={85}
        value={altitude}
        onChange={(e) => setAltitude(Number(e.target.value))}
        className="w-full accent-rose-500"
      />
      <button type="button" onClick={catchCloud} className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        🎈 Vợt Mây &amp; Mở Bưu Phẩm Dù ({cloudCaught})
      </button>
    </div>
  );
};

/* =========================================================================
   16. Tàu Lượn Cầu Vồng Qua Ga Kẹo Ngọt
   ========================================================================= */
const CANDY_STATIONS = [
  { name: 'Ga Macaron Hồng', emoji: '🥯', bonus: 'Hương hoa hồng' },
  { name: 'Ga Kem Dâu Mọng', emoji: '🍓', bonus: 'Kem tươi mát lạnh' },
  { name: 'Ga Trà Sữa Trân Châu', emoji: '🧋', bonus: 'Trân châu đường đen' },
  { name: 'Ga Pha Lê Xanh', emoji: '💎', bonus: 'Tinh thể lấp lánh' },
  { name: 'Ga Thiên Hà Cuối Tuyến', emoji: '🌌', bonus: 'Rương quà sao băng' },
];

export const RainbowCandyTrainView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [stationIdx, setStationIdx] = useState(0);
  const [stars, setStars] = useState(0);
  const current = CANDY_STATIONS[stationIdx];

  const moveNext = () => {
    const nextIdx = (stationIdx + 1) % CANDY_STATIONS.length;
    setStationIdx(nextIdx);
    const nextStars = stars + 1;
    setStars(nextStars);
    bakeryAudio.playChime(880 + nextIdx * 90);
    if (nextIdx === CANDY_STATIONS.length - 1) {
      bakeryAudio.playSparkleMagicChime();
      onReward(230, 22, '🚂 Đã cập bến Ga Thiên Hà & mở Rương Quà Cuối Tuyến!');
    }
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Train className="w-5 h-5 text-[var(--tbgm-primary)]" /> Tàu Lượn Cầu Vồng Qua Ga Kẹo Ngọt
      </h2>
      <div className="flex justify-between gap-1 text-xs font-bold">
        {CANDY_STATIONS.map((st, i) => (
          <div key={st.name} className={`flex-1 py-2 rounded-xl border ${i === stationIdx ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)] opacity-65'}`}>
            <div className="text-lg">{st.emoji}</div>
            <div className="text-[10px] truncate px-1">{i + 1}</div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl p-4 bg-gradient-to-r from-rose-100 via-amber-100 to-purple-100 tbgm-permanent-black text-black space-y-1">
        <div className="text-3xl">🚂✨ {current.emoji}</div>
        <div className="text-sm font-extrabold">{current.name}</div>
        <div className="text-xs">Đặc sản ga: {current.bonus} · Sao đường ray: {stars}⭐</div>
      </div>
      <button type="button" onClick={moveNext} className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        🚂 Chạy Tới Ga Tiếp Theo
      </button>
    </div>
  );
};

/* =========================================================================
   17. Góc Tô Màu Tranh Chibi & Treo Tường Tiệm
   ========================================================================= */
const PASTEL_PAINTS = ['#fbcfe8', '#fde68a', '#bae6fd', '#bbf7d0', '#ddd6fe', '#fed7aa', '#fda4af', '#ffffff'];

export const ChibiColoringGalleryView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [brush, setBrush] = useState(PASTEL_PAINTS[0]);
  const [regions, setRegions] = useState(['#ffffff', '#ffffff', '#ffffff', '#ffffff']);
  const [hungCount, setHungCount] = useState(0);

  const paintRegion = (idx: number) => {
    setRegions((prev) => prev.map((c, i) => (i === idx ? brush : c)));
    bakeryAudio.playChime(1046.5);
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Palette className="w-5 h-5 text-[var(--tbgm-primary)]" /> Tô Màu Bánh Kem Vector &amp; Treo Tường
      </h2>
      <div className="flex justify-center gap-2 flex-wrap">
        {PASTEL_PAINTS.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => setBrush(hex)}
            className={`w-8 h-8 rounded-full border-2 cursor-pointer ${brush === hex ? 'border-rose-500 scale-115' : 'border-slate-300'}`}
            style={{ backgroundColor: hex }}
            aria-label="Chọn màu tô"
          />
        ))}
      </div>

      <svg viewBox="0 0 220 170" className="w-56 h-44 mx-auto rounded-2xl bg-rose-50/70 border border-rose-200 p-2">
        <rect x="45" y="105" width="130" height="45" rx="14" fill={regions[0]} stroke="#be185d" strokeWidth="3" className="cursor-pointer" onClick={() => paintRegion(0)} />
        <rect x="65" y="65" width="90" height="40" rx="12" fill={regions[1]} stroke="#be185d" strokeWidth="3" className="cursor-pointer" onClick={() => paintRegion(1)} />
        <circle cx="110" cy="48" r="18" fill={regions[2]} stroke="#be185d" strokeWidth="3" className="cursor-pointer" onClick={() => paintRegion(2)} />
        <polygon points="110,10 116,24 130,24 119,32 123,46 110,38 97,46 101,32 90,24 104,24" fill={regions[3]} stroke="#d97706" strokeWidth="2.5" className="cursor-pointer" onClick={() => paintRegion(3)} />
      </svg>

      <button
        type="button"
        onClick={() => {
          setHungCount((c) => c + 1);
          bakeryAudio.playSparkleMagicChime();
          onReward(190, 18, `🎨 Đã treo bức tranh tô màu pastel #${hungCount + 1} lên phòng triển lãm!`);
        }}
        className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
      >
        🖼️ Hoàn Thành &amp; Treo Lên Tường ({hungCount})
      </button>
    </div>
  );
};

/* =========================================================================
   18. Máy Gacha Búp Bê Tí Hon Bốn Mùa
   ========================================================================= */
const SEASON_DOLLS = {
  spring: { label: 'Xuân 🌸', dolls: ['🌸 Búp Bê Anh Đào', '🌷 Búp Bê Tulip', '🦋 Búp Bê Bướm Hồng', '🍓 Búp Bê Dâu Sữa'] },
  summer: { label: 'Hạ ☀️', dolls: ['🍧 Búp Bê Kem Dừa', '🌻 Búp Bê Hướng Dương', '🐚 Búp Bê Vỏ Sò', '🍋 Búp Bê Chanh Tuyết'] },
  autumn: { label: 'Thu 🍁', dolls: ['🍁 Búp Bê Lá Phong', '🍯 Búp Bê Mật Ong', '🥐 Búp Bê Bánh Sừng Bò', '🦊 Búp Bê Cáo Nhỏ'] },
  winter: { label: 'Đông ❄️', dolls: ['❄️ Búp Bê Tuyết Trắng', '🎄 Búp Bê Thông Xanh', '☕ Búp Bê Cacao Nóng', '🧣 Búp Bê Len Hồng'] },
} as const;

export const SeasonalDollGachaView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [season, setSeason] = useState<keyof typeof SEASON_DOLLS>('spring');
  const [collection, setCollection] = useState<string[]>([]);
  const [lastDoll, setLastDoll] = useState<string | null>(null);

  const spinCapsule = () => {
    const pool = SEASON_DOLLS[season].dolls;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setLastDoll(picked);
    if (!collection.includes(picked)) {
      setCollection((prev) => [...prev, picked]);
    }
    bakeryAudio.playSparkleMagicChime();
    onReward(210, 20, `🎎 Mở capsule mùa ${SEASON_DOLLS[season].label} trúng ${picked}!`);
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Sparkles className="w-5 h-5 text-[var(--tbgm-primary)]" /> Máy Gacha Búp Bê Tí Hon Bốn Mùa ({collection.length}/16)
      </h2>

      <div className="flex justify-center gap-2 flex-wrap">
        {(Object.keys(SEASON_DOLLS) as Array<keyof typeof SEASON_DOLLS>).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setSeason(k)}
            className={`px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
              season === k ? 'bakery-btn-primary' : 'border-[var(--tbgm-border)]'
            }`}
          >
            {SEASON_DOLLS[k].label}
          </button>
        ))}
      </div>

      {lastDoll && (
        <div className="p-4 rounded-2xl bg-rose-50/85 border border-rose-300 text-sm font-extrabold tbgm-permanent-black text-black">
          ✨ Vừa mở được: {lastDoll}
        </div>
      )}

      <button type="button" onClick={spinCapsule} className="w-full py-3 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        🎎 Vặn Núm Capsule Mùa {SEASON_DOLLS[season].label}
      </button>

      {collection.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 pt-2">
          {collection.map((d) => (
            <span key={d} className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold tbgm-permanent-black text-black">
              {d}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
