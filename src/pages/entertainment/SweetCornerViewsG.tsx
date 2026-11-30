import React, { useCallback, useEffect, useState } from 'react';
import {
  Cloud,
  Heart,
  KeyRound,
  Sparkles,
  Sticker,
  Wind,
} from 'lucide-react';
import { bakeryAudio } from '../../utils/helpers';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../../utils/appSync';
import type { SweetViewProps } from './sweetCornerStore';

function readPersistentList<T>(key: string, initial: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return initial;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : initial;
  } catch {
    return initial;
  }
}

function usePersistentList<T>(key: string, initial: T[] = []) {
  const [items, setItemsState] = useState<T[]>(() => readPersistentList(key, initial));

  useEffect(() => {
    const onExternalSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ key?: string; internalMutation?: boolean }>).detail;
      if (detail?.internalMutation) return;
      if (detail?.key && detail.key !== key) return;
      setItemsState(readPersistentList(key, initial));
    };
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === key) {
        setItemsState(readPersistentList(key, initial));
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onExternalSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onExternalSync);
      window.removeEventListener('storage', onStorage);
    };
  }, [key]);

  const setItems = useCallback(
    (updater: T[] | ((prev: T[]) => T[])) => {
      setItemsState((prev) => {
        const next = typeof updater === 'function' ? (updater as (p: T[]) => T[])(prev) : updater;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
          notifyLocalModuleMutated(key);
        } catch {
          // Ignore quota errors
        }
        return next;
      });
    },
    [key]
  );

  return [items, setItems] as const;
}

/* =========================================================================
   10. Tủ Cất Giữ Kỷ Vật Hai Người
   ========================================================================= */
const KEEPSAKE_ICONS = [
  { id: 'ticket', name: 'Vé Xem Phim Đầu Tiên', emoji: '🎟️' },
  { id: 'clip', name: 'Chiếc Kẹp Tóc Dâu', emoji: '🍓' },
  { id: 'photo', name: 'Bức Ảnh Chụp Vội', emoji: '📸' },
  { id: 'key', name: 'Móc Khóa Đôi', emoji: '🗝️' },
  { id: 'ring', name: 'Nhẫn Cỏ May Mắn', emoji: '💍' },
  { id: 'plush', name: 'Bé Gấu Bông Nhỏ', emoji: '🧸' },
];

export const MemoryKeepsakeCabinetView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [iconId, setIconId] = useState(KEEPSAKE_ICONS[0].id);
  const [dateLabel, setDateLabel] = useState('Hôm nay');
  const [story, setStory] = useState('Một buổi chiều thật êm hai đứa cười suốt buổi ♡');
  const [vault, setVault] = usePersistentList<{ id: string; emoji: string; name: string; date: string; story: string }>(
    'tbgm_sweet_keepsake_vault_v1'
  );

  const icon = KEEPSAKE_ICONS.find((k) => k.id === iconId) || KEEPSAKE_ICONS[0];

  const handleStore = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = story.trim() || 'Khoảnh khắc nhỏ xíu nhưng nhớ mãi không quên.';
    setVault((prev) => [
      { id: `ks-${Date.now()}`, emoji: icon.emoji, name: icon.name, date: dateLabel.trim() || 'Kỷ niệm đẹp', story: clean },
      ...prev.slice(0, 14),
    ]);
    bakeryAudio.playSparkleMagicChime();
    onReward(195, 18, `🗝️ Đã cất ${icon.name} vào Tủ Pha Lê Kỷ Vật Hai Người!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form onSubmit={handleStore} className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display font-bold text-xl flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[var(--tbgm-primary)]" /> Tủ Kỷ Vật Hai Người
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {KEEPSAKE_ICONS.map((k) => (
            <button key={k.id} type="button" onClick={() => setIconId(k.id)} className={`p-2.5 rounded-2xl border text-left text-xs font-bold cursor-pointer ${iconId === k.id ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'}`}>
              {k.emoji} {k.name}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={dateLabel}
          onChange={(e) => setDateLabel(e.target.value)}
          maxLength={32}
          placeholder="Ngày kỷ niệm..."
          className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 text-sm"
        />
        <textarea
          value={story}
          onChange={(e) => setStory(e.target.value)}
          rows={2}
          maxLength={140}
          placeholder="Kể lại kỷ niệm ngắn..."
          className="w-full rounded-2xl border border-[var(--tbgm-border)] bg-white/85 px-3.5 py-2.5 text-sm"
        />
        <button type="submit" className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
          🗝️ Khóa Vào Ngăn Tủ Pha Lê
        </button>
      </form>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display font-bold text-lg">Ngăn Tủ Pha Lê ({vault.length})</h3>
        {vault.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">Hãy chọn món kỷ vật đầu tiên để cất vào tủ kính nhé 🗝️</p>
        ) : (
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {vault.map((v) => (
              <div key={v.id} className="p-3 rounded-2xl border border-[var(--tbgm-border)] text-xs space-y-1">
                <div className="font-bold flex justify-between">
                  <span>{v.emoji} {v.name}</span>
                  <span className="text-[var(--tbgm-primary)]">{v.date}</span>
                </div>
                <p className="text-[var(--tbgm-muted)] italic">“{v.story}”</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   11. Xưởng Làm Móc Khóa Nhựa Resin Lấp Lánh
   ========================================================================= */
const RESIN_MOLDS = [
  { id: 'cat', name: 'Khuôn Mèo Con', emoji: '🐱' },
  { id: 'heart', name: 'Khuôn Trái Tim', emoji: '💖' },
  { id: 'cloud', name: 'Khuôn Đám Mây', emoji: '☁️' },
  { id: 'milk', name: 'Khuôn Chai Sữa', emoji: '🍼' },
];
const RESIN_COLORS = [
  { id: 'rose', name: 'Hồng Thạch', hex: '#fbcfe8' },
  { id: 'sky', name: 'Xanh Băng', hex: '#bae6fd' },
  { id: 'violet', name: 'Tím Pha Lê', hex: '#ddd6fe' },
  { id: 'lemon', name: 'Vàng Nắng', hex: '#fef08a' },
];
const RESIN_GLITTERS = ['✨ Kim Tuyến Sao', '🌸 Cánh Hoa Khô', '🫧 Ngọc Trai Mini'];

export const ResinKeychainAtelierView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [moldId, setMoldId] = useState('cat');
  const [colorId, setColorId] = useState('rose');
  const [glitter, setGlitter] = useState(RESIN_GLITTERS[0]);
  const [cured, setCured] = useState(false);
  const [count, setCount] = useState(0);

  const mold = RESIN_MOLDS.find((m) => m.id === moldId) || RESIN_MOLDS[0];
  const color = RESIN_COLORS.find((c) => c.id === colorId) || RESIN_COLORS[0];

  const handleCure = () => {
    setCured(true);
    setCount((c) => c + 1);
    bakeryAudio.playSparkleMagicChime();
    onReward(200, 19, `🔑 Chiếc móc khóa Resin ${mold.name} màu ${color.name} đã sấy UV trong veo!`);
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Xưởng Móc Khóa Resin Lấp Lánh ({count} chiếc)</h2>
      <div className="grid grid-cols-2 gap-2">
        {RESIN_MOLDS.map((m) => (
          <button key={m.id} type="button" onClick={() => { setMoldId(m.id); setCured(false); }} className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${moldId === m.id ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>
            {m.emoji} {m.name}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-2 flex-wrap">
        {RESIN_COLORS.map((c) => (
          <button key={c.id} type="button" onClick={() => { setColorId(c.id); setCured(false); }} className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer tbgm-permanent-black text-black ${colorId === c.id ? 'ring-2 ring-[var(--tbgm-primary)]' : ''}`} style={{ backgroundColor: c.hex }}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-1.5 flex-wrap">
        {RESIN_GLITTERS.map((g) => (
          <button key={g} type="button" onClick={() => setGlitter(g)} className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${glitter === g ? 'border-[var(--tbgm-primary)] bg-sky-50 dark:bg-sky-950/40' : 'border-[var(--tbgm-border)]'}`}>
            {g}
          </button>
        ))}
      </div>

      <div className="w-44 h-44 mx-auto rounded-3xl border-2 border-white shadow-md flex flex-col items-center justify-center tbgm-permanent-black text-black gap-1" style={{ backgroundColor: color.hex }}>
        <div className="text-4xl">{mold.emoji}</div>
        <div className="text-[11px] font-extrabold">{glitter}</div>
        <div className="text-[10px]">{cured ? '💎 Đã sấy UV bóng mịn' : 'Đang chờ sấy UV'}</div>
      </div>

      <button type="button" onClick={handleCure} className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        🔑 Bật Đèn UV Sấy &amp; Gắn Móc Khóa
      </button>
    </div>
  );
};

/* =========================================================================
   12. Quán Pudding & Thạch Cầu Vồng Núng Nính
   ========================================================================= */
const PUDDING_LAYERS = [
  { id: 'pink', name: 'Dâu Sữa', hex: '#fbcfe8' },
  { id: 'mango', name: 'Xoài Vàng', hex: '#fde047' },
  { id: 'butterfly', name: 'Hoa Đậu Biếc', hex: '#93c5fd' },
  { id: 'matcha', name: 'Matcha', hex: '#86efac' },
  { id: 'grape', name: 'Nho Tím', hex: '#d8b4fe' },
];

export const RainbowPuddingWobbleView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [layers, setLayers] = useState([PUDDING_LAYERS[0], PUDDING_LAYERS[1], PUDDING_LAYERS[2]]);
  const [wobble, setWobble] = useState(false);
  const [wobbles, setWobbles] = useState(0);

  const cycleLayer = (idx: number) => {
    bakeryAudio.playChime(880 + idx * 120);
    setLayers((prev) =>
      prev.map((l, i) => {
        if (i !== idx) return l;
        const nextIdx = (PUDDING_LAYERS.findIndex((p) => p.id === l.id) + 1) % PUDDING_LAYERS.length;
        return PUDDING_LAYERS[nextIdx];
      })
    );
  };

  const handleWobble = () => {
    setWobble(true);
    window.setTimeout(() => setWobble(false), 320);
    const next = wobbles + 1;
    setWobbles(next);
    bakeryAudio.playChime(783.99 + (next % 4) * 90);
    if (next % 3 === 0) {
      bakeryAudio.playSparkleMagicChime();
      onReward(190, 18, `🍮 Pudding ${layers.map((l) => l.name).join(' - ')} núng nính siêu mê!`);
    }
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Quán Pudding &amp; Thạch Cầu Vồng</h2>
      <p className="text-xs text-[var(--tbgm-muted)]">Chạm từng tầng pudding để đổi vị, sau đó chạm núng nính 3 lần nhận thưởng!</p>

      <div className={`w-48 mx-auto space-y-1 transition-transform duration-200 ${wobble ? 'scale-x-110 scale-y-90' : ''}`}>
        <div className="text-3xl">🍒✨</div>
        {layers.map((l, i) => (
          <button
            key={i}
            type="button"
            onClick={() => cycleLayer(i)}
            className="w-full h-11 rounded-2xl border border-white/80 shadow-xs text-xs font-extrabold tbgm-permanent-black text-black cursor-pointer"
            style={{ backgroundColor: l.hex }}
          >
            Tầng {i + 1}: {l.name}
          </button>
        ))}
      </div>

      <button type="button" onClick={handleWobble} className="px-7 py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        🍮 Chạm Rung Pudding ({wobbles} lần)
      </button>
    </div>
  );
};

/* =========================================================================
   13. Cửa Hàng Kẹp Tóc & Nơ Bướm Kawaii
   ========================================================================= */
const CLIP_BASES = ['🩷 Kẹp Trái Tim', '🩵 Kẹp Mây Xanh', '💜 Kẹp Bướm Tím', '💛 Kẹp Sao Vàng'];
const CLIP_BOWS = ['🎀 Nơ Lụa Phấn', '🦋 Cánh Bướm Pha Lê', '🍓 Charm Dâu Ngọc', '🧸 Gấu Mini'];

export const ButterflyHairpinBoutiqueView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [base, setBase] = useState(CLIP_BASES[0]);
  const [bow, setBow] = useState(CLIP_BOWS[0]);
  const [box, setBox] = usePersistentList<{ id: string; base: string; bow: string }>('tbgm_sweet_hairpins_v1');

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Cửa Hàng Kẹp Tóc &amp; Nơ Bướm ({box.length} món)</h2>
      <div className="grid grid-cols-2 gap-2">
        {CLIP_BASES.map((b) => (
          <button key={b} type="button" onClick={() => setBase(b)} className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${base === b ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>{b}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {CLIP_BOWS.map((w) => (
          <button key={w} type="button" onClick={() => setBow(w)} className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${bow === w ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'}`}>{w}</button>
        ))}
      </div>
      <div className="rounded-3xl p-5 bg-rose-50 border border-rose-200 tbgm-permanent-black text-black space-y-1">
        <div className="text-4xl">👧✨ {base.split(' ')[0]}{bow.split(' ')[0]}</div>
        <div className="text-xs font-extrabold">{base} + {bow}</div>
      </div>
      <button
        type="button"
        onClick={() => {
          setBox((prev) => [{ id: `hp-${Date.now()}`, base, bow }, ...prev.slice(0, 14)]);
          bakeryAudio.playSparkleMagicChime();
          onReward(190, 18, `🦋 Đã gắn xong cặp ${base} phối ${bow} cực xinh!`);
        }}
        className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
      >
        🎀 Ướm Lên Tóc &amp; Lưu Hộp Phụ Kiện
      </button>
    </div>
  );
};

/* =========================================================================
   14. Bàn Tiệc Trà Chiều Công Chúa Ba Tầng
   ========================================================================= */
const TIER_1_OPTIONS = ['🥪 Sandwich Dâu Kem', '🥐 Bánh Scone Bơ Nóng'];
const TIER_2_OPTIONS = ['🧁 Macaron Hoa Hồng', '🥧 Tart Việt Quất'];
const TIER_3_OPTIONS = ['🎂 Cupcake Hoàng Gia', '🍓 Dâu Phủ Socola Trắng'];

export const PrincessAfternoonTeaView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [t1, setT1] = useState(TIER_1_OPTIONS[0]);
  const [t2, setT2] = useState(TIER_2_OPTIONS[0]);
  const [t3, setT3] = useState(TIER_3_OPTIONS[0]);
  const [hosted, setHosted] = useState(0);

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Bàn Tiệc Trà Chiều Công Chúa ({hosted} buổi)</h2>
      <div className="space-y-2 text-xs">
        <div className="flex justify-center gap-2 flex-wrap">
          {TIER_3_OPTIONS.map((x) => (
            <button key={x} type="button" onClick={() => setT3(x)} className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${t3 === x ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>Tầng Trên: {x}</button>
          ))}
        </div>
        <div className="flex justify-center gap-2 flex-wrap">
          {TIER_2_OPTIONS.map((x) => (
            <button key={x} type="button" onClick={() => setT2(x)} className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${t2 === x ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>Tầng Giữa: {x}</button>
          ))}
        </div>
        <div className="flex justify-center gap-2 flex-wrap">
          {TIER_1_OPTIONS.map((x) => (
            <button key={x} type="button" onClick={() => setT1(x)} className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${t1 === x ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>Tầng Dưới: {x}</button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl p-5 bg-gradient-to-b from-pink-50 to-amber-50 border border-rose-200 tbgm-permanent-black text-black space-y-2">
        <div className="px-4 py-1.5 rounded-full bg-white/90 border border-rose-200 inline-block text-xs font-extrabold">{t3}</div>
        <div><span className="px-6 py-1.5 rounded-full bg-white/90 border border-rose-200 inline-block text-xs font-extrabold">{t2}</span></div>
        <div><span className="px-8 py-1.5 rounded-full bg-white/90 border border-rose-200 inline-block text-xs font-extrabold">{t1}</span></div>
        <div className="text-lg pt-1">🫖☕ Bộ Trà Sứ Hoa Hồng</div>
      </div>

      <button
        type="button"
        onClick={() => {
          setHosted((h) => h + 1);
          bakeryAudio.playSparkleMagicChime();
          onReward(205, 20, `🍰 Khai tiệc trà chiều 3 tầng thành công rực rỡ!`);
        }}
        className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
      >
        🫖 Rót Trà &amp; Mời Tiệc Công Chúa
      </button>
    </div>
  );
};

/* =========================================================================
   15. Máy Làm Kẹo Bông Gòn Hình Thú Đám Mây
   ========================================================================= */
const SUGAR_FLAVORS = [
  { id: 'straw', name: 'Đường Dâu Hồng', hex: '#fbcfe8' },
  { id: 'sky', name: 'Đường Mây Xanh', hex: '#bae6fd' },
  { id: 'grape', name: 'Đường Nho Tím', hex: '#ddd6fe' },
  { id: 'banana', name: 'Đường Chuối Vàng', hex: '#fef08a' },
];
const COTTON_SHAPES = [
  { id: 'bunny', name: 'Thỏ Bông Tai Dài', emoji: '🐰' },
  { id: 'bear', name: 'Gấu Mây Má Hồng', emoji: '🧸' },
  { id: 'heart', name: 'Trái Tim Bồng Bềnh', emoji: '💖' },
  { id: 'cloud', name: 'Đám Mây Cười Tươi', emoji: '☁️' },
];

export const AnimalCottonCandyView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [flavorId, setFlavorId] = useState('straw');
  const [shapeId, setShapeId] = useState('bunny');
  const [spunCount, setSpunCount] = useState(0);

  const flavor = SUGAR_FLAVORS.find((f) => f.id === flavorId) || SUGAR_FLAVORS[0];
  const shape = COTTON_SHAPES.find((s) => s.id === shapeId) || COTTON_SHAPES[0];

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Cloud className="w-5 h-5 text-[var(--tbgm-primary)]" /> Máy Làm Kẹo Bông Gòn Hình Thú ({spunCount})
      </h2>
      <div className="flex justify-center gap-2 flex-wrap">
        {SUGAR_FLAVORS.map((f) => (
          <button key={f.id} type="button" onClick={() => setFlavorId(f.id)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer tbgm-permanent-black text-black ${flavorId === f.id ? 'ring-2 ring-[var(--tbgm-primary)]' : ''}`} style={{ backgroundColor: f.hex }}>
            {f.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {COTTON_SHAPES.map((s) => (
          <button key={s.id} type="button" onClick={() => setShapeId(s.id)} className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${shapeId === s.id ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>
            {s.emoji} {s.name}
          </button>
        ))}
      </div>
      <div className="w-48 h-48 mx-auto rounded-full border-4 border-white shadow-md flex flex-col items-center justify-center tbgm-permanent-black text-black gap-1" style={{ backgroundColor: flavor.hex }}>
        <div className="text-5xl">{shape.emoji}</div>
        <div className="text-xs font-extrabold">{shape.name}</div>
        <div className="text-[10px]">✨ {flavor.name}</div>
      </div>
      <button
        type="button"
        onClick={() => {
          setSpunCount((c) => c + 1);
          bakeryAudio.playSparkleMagicChime();
          onReward(190, 18, `☁️ Đã quấn xong cây kẹo bông gòn ${shape.name} (${flavor.name})!`);
        }}
        className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
      >
        ☁️ Quay Tơ Đường &amp; Gắn Mắt Cười
      </button>
    </div>
  );
};

/* =========================================================================
   16. Sổ Tay Sticker & Nhật Ký Ảnh Dán Kawaii
   ========================================================================= */
const STICKER_SET = ['🧁', '🍓', '🐰', '💖', '🌈', '🧋', '🌸', '⭐', '🧸', '🎀'];

export const KawaiiStickerDiaryView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [activeSticker, setActiveSticker] = useState('🧁');
  const [slots, setSlots] = useState<string[]>(['🍓', '🐰', '🌈', '💖', '🧋', '🌸']);
  const [caption, setCaption] = useState('Một trang sổ tay đầy màu kẹo ngọt hôm nay ♡');
  const [pages, setPages] = usePersistentList<{ id: string; stickers: string[]; caption: string }>(
    'tbgm_sweet_sticker_pages_v1'
  );

  const placeSticker = (idx: number) => {
    bakeryAudio.playChime(1046.5);
    setSlots((prev) => prev.map((s, i) => (i === idx ? activeSticker : s)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display font-bold text-xl flex items-center gap-2">
          <Sticker className="w-5 h-5 text-[var(--tbgm-primary)]" /> Sổ Tay Sticker Kawaii
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {STICKER_SET.map((st) => (
            <button key={st} type="button" onClick={() => setActiveSticker(st)} className={`w-9 h-9 rounded-full border text-lg cursor-pointer ${activeSticker === st ? 'border-[var(--tbgm-primary)] bg-rose-100 scale-110' : 'border-[var(--tbgm-border)]'}`}>
              {st}
            </button>
          ))}
        </div>
        <div className="rounded-3xl p-4 bg-pink-50 border-2 border-dashed border-rose-300 grid grid-cols-3 gap-2">
          {slots.map((st, i) => (
            <button key={i} type="button" onClick={() => placeSticker(i)} className="h-14 rounded-2xl bg-white border border-rose-200 text-2xl cursor-pointer hover:scale-105 transition-transform">
              {st}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={80}
          className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 text-sm"
        />
        <button
          type="button"
          onClick={() => {
            setPages((prev) => [{ id: `sp-${Date.now()}`, stickers: [...slots], caption: caption.trim() || 'Trang sổ đáng yêu' }, ...prev.slice(0, 9)]);
            bakeryAudio.playSparkleMagicChime();
            onReward(190, 18, '📒 Đã lưu một trang Sổ Tay Sticker Kawaii siêu dễ thương!');
          }}
          className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
        >
          📒 Lưu Trang Sổ Sticker
        </button>
      </div>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display font-bold text-lg">Các Trang Đã Dán ({pages.length})</h3>
        {pages.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">Chạm vào các ô để dán sticker rồi lưu trang sổ nhé 📒</p>
        ) : (
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {pages.map((p) => (
              <div key={p.id} className="p-3 rounded-2xl border border-[var(--tbgm-border)] text-xs space-y-1">
                <div className="text-lg tracking-wider">{p.stickers.join(' ')}</div>
                <div className="text-[var(--tbgm-muted)] italic">“{p.caption}”</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   17. Đài Chuông Gió Pha Lê Đón Gió Mùa Hạ
   ========================================================================= */
const CHIME_STYLES = [
  { id: 'pink', name: 'Thủy Tinh Hồng', hex: '#fbcfe8', notes: [1046.5, 1174.66, 1318.51] },
  { id: 'aqua', name: 'Pha Lê Biển Xanh', hex: '#bae6fd', notes: [880, 1046.5, 1396.91] },
  { id: 'bunny', name: 'Gốm Thỏ Trắng', hex: '#f1f5f9', notes: [783.99, 987.77, 1174.66] },
];

export const CrystalWindChimeView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [styleId, setStyleId] = useState('pink');
  const [wishTag, setWishTag] = useState('Gió mát đưa hương hoa & may mắn ghé thăm nhà 🎐');
  const [swaying, setSwaying] = useState(false);
  const [rings, setRings] = useState(0);

  const style = CHIME_STYLES.find((c) => c.id === styleId) || CHIME_STYLES[0];

  const ringChime = () => {
    setSwaying(true);
    window.setTimeout(() => setSwaying(false), 380);
    style.notes.forEach((hz, idx) => {
      window.setTimeout(() => bakeryAudio.playChime(hz), idx * 140);
    });
    const next = rings + 1;
    setRings(next);
    if (next % 3 === 0) {
      onReward(185, 17, `🎐 Tiếng chuông gió ${style.name} ngân vang mang điều lành tới!`);
    }
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Wind className="w-5 h-5 text-[var(--tbgm-primary)]" /> Đài Chuông Gió Pha Lê Mùa Hạ
      </h2>
      <div className="flex justify-center gap-2 flex-wrap">
        {CHIME_STYLES.map((c) => (
          <button key={c.id} type="button" onClick={() => setStyleId(c.id)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer tbgm-permanent-black text-black ${styleId === c.id ? 'ring-2 ring-[var(--tbgm-primary)]' : ''}`} style={{ backgroundColor: c.hex }}>
            🎐 {c.name}
          </button>
        ))}
      </div>

      <div className="rounded-3xl p-6 bg-gradient-to-b from-sky-100 to-rose-50 border border-sky-200 tbgm-permanent-black text-black space-y-2">
        <div className={`text-5xl transition-transform duration-300 ${swaying ? 'rotate-12 scale-110' : ''}`}>🎐</div>
        <div className="inline-block px-3 py-2 rounded-xl bg-white/90 border border-rose-200 text-xs font-bold">
          “{wishTag}”
        </div>
      </div>

      <input
        type="text"
        value={wishTag}
        onChange={(e) => setWishTag(e.target.value)}
        maxLength={70}
        className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 text-sm"
      />

      <button type="button" onClick={ringChime} className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        🎐 Đón Gió Lắc Chuông (Lắc 3 lần nhận thưởng · {rings})
      </button>
    </div>
  );
};

/* =========================================================================
   18. Lâu Đài Gối Ôm & Chăn Bông Kẹo Ngọt
   ========================================================================= */
const PILLOW_SET = ['🧸 Gối Gấu Mật', '🐰 Gối Thỏ Hồng', '🥐 Gối Bánh Sừng Bò', '🍓 Gối Dâu Khổng Lồ', '☁️ Gối Mây Trắng'];
const BLANKETS = ['🩷 Chăn Len Hồng Phấn', '💜 Chăn Lông Tím Mơ', '🩵 Chăn Sữa Bạc Hà'];

export const CozyPillowFortView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [pillows, setPillows] = useState<string[]>(['🧸 Gối Gấu Mật', '🐰 Gối Thỏ Hồng']);
  const [blanket, setBlanket] = useState(BLANKETS[0]);
  const [fairyLights, setFairyLights] = useState(true);
  const [naps, setNaps] = useState(0);

  const togglePillow = (p: string) => {
    bakeryAudio.playChime(880);
    setPillows((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : prev.length < 4 ? [...prev, p] : [...prev.slice(1), p]
    );
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Heart className="w-5 h-5 text-[var(--tbgm-primary)]" /> Lâu Đài Gối Ôm &amp; Chăn Bông ({naps} giấc êm)
      </h2>

      <div className="flex justify-center gap-1.5 flex-wrap">
        {PILLOW_SET.map((p) => (
          <button key={p} type="button" onClick={() => togglePillow(p)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${pillows.includes(p) ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>
            {p}
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-2 flex-wrap">
        {BLANKETS.map((b) => (
          <button key={b} type="button" onClick={() => setBlanket(b)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${blanket === b ? 'border-[var(--tbgm-primary)] bg-amber-50 dark:bg-amber-950/40' : 'border-[var(--tbgm-border)]'}`}>
            {b}
          </button>
        ))}
      </div>

      <div className={`rounded-3xl p-5 border space-y-2 transition-colors ${fairyLights ? 'bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50 border-amber-300 tbgm-permanent-black text-black' : 'bg-slate-900 border-indigo-400/40 tbgm-permanent-white text-white'}`}>
        <div className="text-xs font-bold">{fairyLights ? '✨ Đèn Dây Ấm Áp: BẬT' : '🌙 Ánh Đêm Dịu Nhẹ'}</div>
        <div className="text-3xl tracking-wide">{pillows.map((p) => p.split(' ')[0]).join(' ') || '🛋️'}</div>
        <div className="text-xs font-semibold">Phủ {blanket}</div>
      </div>

      <div className="flex justify-center gap-2 flex-wrap">
        <button type="button" onClick={() => setFairyLights((l) => !l)} className="px-4 py-2 rounded-full border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer">
          {fairyLights ? '🌙 Tắt Đèn Dây' : '✨ Bật Đèn Dây'}
        </button>
        <button
          type="button"
          onClick={() => {
            setNaps((n) => n + 1);
            bakeryAudio.playSparkleMagicChime();
            onReward(195, 19, `🛋️ Đã cuộn mình trong Lâu Đài Gối Ôm phủ ${blanket} siêu ấm!`);
          }}
          className="px-5 py-2 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" /> Cuộn Mình Nghỉ Ngơi
        </button>
      </div>
    </div>
  );
};
