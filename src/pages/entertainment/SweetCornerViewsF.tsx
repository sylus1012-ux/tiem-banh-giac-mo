import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Play,
  RotateCcw,
  Scissors,
  Sparkles,
  Square,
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
   1. Tiệm Bánh Kếp Hoa Quả Nhật Bản
   ========================================================================= */
const CREPE_WRAPS = [
  { id: 'pink', name: 'Vỏ Dâu Phấn', color: '#fbcfe8', emoji: '🍓' },
  { id: 'vanilla', name: 'Vỏ Vani Bơ', color: '#fef3c7', emoji: '🧈' },
  { id: 'matcha', name: 'Vỏ Matcha Sữa', color: '#bbf7d0', emoji: '🍵' },
  { id: 'taro', name: 'Vỏ Khoai Môn', color: '#e9d5ff', emoji: '🟣' },
];
const CREPE_FRUITS = ['🍓 Dâu Tây', '🥝 Kiwi Xanh', '🥭 Xoài Chín', '🫐 Việt Quất', '🍌 Chuối Kem', '🍒 Cherry'];
const CREPE_SYRUPS = ['🍫 Sốt Socola', '🍯 Mật Ong Hoa', '🍓 Sốt Dâu Mịn', '🥛 Sữa Đặc Ngọt'];

export const CrepeFruitStudioView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [wrapId, setWrapId] = useState(CREPE_WRAPS[0].id);
  const [fruits, setFruits] = useState<string[]>(['🍓 Dâu Tây', '🍌 Chuối Kem']);
  const [syrup, setSyrup] = useState(CREPE_SYRUPS[0]);
  const [menu, setMenu] = usePersistentList<{ id: string; wrap: string; fruits: string[]; syrup: string }>(
    'tbgm_sweet_crepe_menu_v1'
  );

  const wrap = CREPE_WRAPS.find((w) => w.id === wrapId) || CREPE_WRAPS[0];

  const toggleFruit = (f: string) => {
    bakeryAudio.playChime(987.77);
    setFruits((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : prev.length < 3 ? [...prev, f] : [...prev.slice(1), f]
    );
  };

  const handleRoll = () => {
    const pickedFruits = fruits.length > 0 ? fruits : ['🍓 Dâu Tây'];
    setMenu((prev) => [
      { id: `cr-${Date.now()}`, wrap: wrap.name, fruits: pickedFruits, syrup },
      ...prev.slice(0, 9),
    ]);
    bakeryAudio.playSparkleMagicChime();
    onReward(195, 18, `🥞 Đã cuộn xong bánh kếp ${wrap.name} kèm ${pickedFruits.join(', ')}!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display font-bold text-xl">Tiệm Bánh Kếp Hoa Quả Nhật Bản</h2>
        <div className="grid grid-cols-2 gap-2">
          {CREPE_WRAPS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setWrapId(w.id);
                bakeryAudio.playChime(880);
              }}
              className={`p-2.5 rounded-2xl border text-xs font-bold cursor-pointer ${
                w.id === wrapId ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'
              }`}
            >
              {w.emoji} {w.name}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">Chọn tối đa 3 loại trái cây tươi:</div>
          <div className="flex flex-wrap gap-1.5">
            {CREPE_FRUITS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => toggleFruit(f)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                  fruits.includes(f) ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CREPE_SYRUPS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSyrup(s)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                syrup === s ? 'border-[var(--tbgm-primary)] bg-amber-50 dark:bg-amber-950/40' : 'border-[var(--tbgm-border)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="rounded-3xl p-4 border border-rose-200 tbgm-permanent-black text-black text-center space-y-1" style={{ backgroundColor: wrap.color }}>
          <div className="text-3xl">🥞 {fruits.map((f) => f.split(' ')[0]).join(' ')}</div>
          <div className="text-xs font-extrabold">{wrap.name} · Phủ {syrup}</div>
        </div>

        <button type="button" onClick={handleRoll} className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
          🥞 Cuộn Ốc Quế &amp; Lưu Thực Đơn
        </button>
      </div>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display font-bold text-lg">Thực Đơn Crepe Đã Cuộn ({menu.length})</h3>
        {menu.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">Chọn vỏ bánh và trái cây rồi cuộn chiếc crepe đầu tiên nhé 🥞</p>
        ) : (
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {menu.map((m) => (
              <div key={m.id} className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/50 dark:bg-rose-950/20 text-xs space-y-1">
                <div className="font-bold flex justify-between gap-2">
                  <span>🥞 {m.wrap}</span>
                  <span>{m.syrup}</span>
                </div>
                <div className="text-[var(--tbgm-muted)]">{m.fruits.join(' · ')}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   2. Xưởng Thêu Khăn Tay Pastel & Sticker
   ========================================================================= */
const FABRIC_COLORS = [
  { id: 'peach', name: 'Vải Hồng Đào', hex: '#ffe4e6' },
  { id: 'sky', name: 'Vải Xanh Mây', hex: '#e0f2fe' },
  { id: 'lavender', name: 'Vải Tím Oải Hương', hex: '#f3e8ff' },
];
const THREAD_ICONS = ['🌸', '💖', '🧸', '🍓', '⭐', '🦋'];

export const PastelEmbroideryView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [fabricId, setFabricId] = useState(FABRIC_COLORS[0].id);
  const [thread, setThread] = useState('💖');
  const [stitches, setStitches] = useState<string[]>(['🌸', '💖', '🌸', '💖', '🧸', '💖', '🌸', '💖', '🌸']);
  const [savedCount, setSavedCount] = usePersistentList<string>('tbgm_sweet_embroidery_v1');

  const fabric = FABRIC_COLORS.find((f) => f.id === fabricId) || FABRIC_COLORS[0];

  const stitchCell = (idx: number) => {
    bakeryAudio.playChime(900 + idx * 40);
    setStitches((prev) => prev.map((c, i) => (i === idx ? thread : c)));
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Xưởng Thêu Khăn Tay Pastel ({savedCount.length} khăn)</h2>
      <div className="flex justify-center gap-2 flex-wrap">
        {FABRIC_COLORS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFabricId(f.id)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
              f.id === fabricId ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'
            }`}
          >
            {f.name}
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-2 flex-wrap">
        {THREAD_ICONS.map((icon) => (
          <button
            key={icon}
            type="button"
            onClick={() => setThread(icon)}
            className={`w-9 h-9 rounded-full border text-lg cursor-pointer ${
              thread === icon ? 'border-[var(--tbgm-primary)] bg-rose-100 scale-110' : 'border-[var(--tbgm-border)]'
            }`}
          >
            {icon}
          </button>
        ))}
      </div>

      <div
        className="w-56 h-56 mx-auto rounded-full border-4 border-amber-300 shadow-inner p-6 grid grid-cols-3 gap-2 place-items-center"
        style={{ backgroundColor: fabric.hex }}
      >
        {stitches.map((st, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => stitchCell(idx)}
            className="w-11 h-11 rounded-xl bg-white/80 border border-dashed border-rose-300 text-xl cursor-pointer hover:scale-110 transition-transform"
          >
            {st}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          setSavedCount((prev) => [`${fabric.name}: ${stitches.join('')}`, ...prev.slice(0, 14)]);
          bakeryAudio.playSparkleMagicChime();
          onReward(190, 18, `🧵 Đã thêu xong chiếc ${fabric.name} viền ren thật xinh!`);
        }}
        className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
      >
        🧵 Khâu Viền Ren &amp; Cất Tủ Khăn Tay
      </button>
    </div>
  );
};

/* =========================================================================
   3. Tiệm Nước Hoa Kẹo Bông & Mùi Hương
   ========================================================================= */
const TOP_NOTES = ['🍓 Dâu Tươi', '🍑 Đào Mật', '🍋 Yuzu Sáng', '🍐 Lê Ngọt'];
const HEART_NOTES = ['🌸 Hoa Anh Đào', '🌹 Hồng Nhung', '🪻 Oải Hương', '🌼 Nhài Trắng'];
const BASE_NOTES = ['☁️ Kẹo Bông Gòn', '🍦 Vani Kem', '🍯 Mật Ong Ấm', '🥛 Sữa Hạnh Nhân'];
const PERFUME_BOTTLES = [
  { id: 'heart', name: 'Lọ Pha Lê Tim', hex: '#fbcfe8', emoji: '💗' },
  { id: 'star', name: 'Lọ Sao Mộng Mơ', hex: '#ddd6fe', emoji: '🔮' },
  { id: 'ribbon', name: 'Lọ Nơ Cổ Điển', hex: '#fef3c7', emoji: '🎀' },
];

export const CottonCandyPerfumeView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [topNote, setTopNote] = useState(TOP_NOTES[0]);
  const [heartNote, setHeartNote] = useState(HEART_NOTES[0]);
  const [baseNote, setBaseNote] = useState(BASE_NOTES[0]);
  const [bottleId, setBottleId] = useState(PERFUME_BOTTLES[0].id);
  const [perfumeName, setPerfumeName] = useState('Giấc Mơ Kẹo Bông');
  const [sprayed, setSprayed] = useState(false);
  const [shelf, setShelf] = usePersistentList<{ id: string; name: string; notes: string; emoji: string }>(
    'tbgm_sweet_perfumes_v1'
  );

  const bottle = PERFUME_BOTTLES.find((b) => b.id === bottleId) || PERFUME_BOTTLES[0];

  const handleMix = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = perfumeName.trim() || 'Hương Ngọt Tiệm Bánh';
    setSprayed(true);
    setShelf((prev) => [
      { id: `pf-${Date.now()}`, name: clean, notes: `${topNote} · ${heartNote} · ${baseNote}`, emoji: bottle.emoji },
      ...prev.slice(0, 9),
    ]);
    bakeryAudio.playSparkleMagicChime();
    onReward(200, 19, `🧴 Đã điều chế thành công chai nước hoa "${clean}" thơm dịu ngọt!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form onSubmit={handleMix} className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-3.5">
        <h2 className="font-display font-bold text-xl">Tiệm Nước Hoa Kẹo Bông</h2>
        <div className="space-y-2 text-xs">
          <div className="font-bold text-[var(--tbgm-muted)]">Hương Đầu · Hương Giữa · Hương Cuối:</div>
          <div className="flex flex-wrap gap-1.5">
            {TOP_NOTES.map((n) => (
              <button key={n} type="button" onClick={() => setTopNote(n)} className={`px-2.5 py-1 rounded-xl border cursor-pointer ${topNote === n ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>{n}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HEART_NOTES.map((n) => (
              <button key={n} type="button" onClick={() => setHeartNote(n)} className={`px-2.5 py-1 rounded-xl border cursor-pointer ${heartNote === n ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>{n}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {BASE_NOTES.map((n) => (
              <button key={n} type="button" onClick={() => setBaseNote(n)} className={`px-2.5 py-1 rounded-xl border cursor-pointer ${baseNote === n ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>{n}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {PERFUME_BOTTLES.map((b) => (
            <button key={b.id} type="button" onClick={() => setBottleId(b.id)} className={`p-2 rounded-2xl border text-xs font-bold cursor-pointer ${bottleId === b.id ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'}`}>
              {b.emoji} {b.name}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={perfumeName}
          onChange={(e) => setPerfumeName(e.target.value)}
          maxLength={40}
          placeholder="Đặt tên chai nước hoa của bạn..."
          className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 text-sm"
        />

        <div className="rounded-3xl p-4 text-center tbgm-permanent-black text-black space-y-1 border border-rose-200" style={{ backgroundColor: bottle.hex }}>
          <div className="text-3xl">{bottle.emoji} {sprayed ? '✨🌸✨' : ''}</div>
          <div className="text-xs font-extrabold">{perfumeName || 'Hương Ngọt Tiệm Bánh'}</div>
          <div className="text-[11px]">{topNote} · {heartNote} · {baseNote}</div>
        </div>

        <button type="submit" className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
          🧴 Đóng Nắp &amp; Xịt Thử Hương
        </button>
      </form>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display font-bold text-lg">Kệ Nước Hoa Độc Bản ({shelf.length})</h3>
        {shelf.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">Hãy phối 3 tầng hương thơm để tạo chai nước hoa đầu tiên nhé 🧴</p>
        ) : (
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {shelf.map((p) => (
              <div key={p.id} className="p-3 rounded-2xl border border-[var(--tbgm-border)] text-xs space-y-0.5">
                <div className="font-bold">{p.emoji} {p.name}</div>
                <div className="text-[var(--tbgm-muted)]">{p.notes}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   4. Rạp Rối Bóng Thỏ & Mèo Đêm Khuya
   ========================================================================= */
const PUPPETS = [
  { id: 'bunny', name: 'Thỏ Mây Trắng', emoji: '🐇' },
  { id: 'cat', name: 'Mèo Kem Sữa', emoji: '🐈' },
  { id: 'bear', name: 'Gấu Mật Ong', emoji: '🧸' },
  { id: 'fox', name: 'Cáo Đuôi Tím', emoji: '🦊' },
];
const PUPPET_SCENES = [
  'Hồi 1: Hai bạn nhỏ chia nhau chiếc bánh dâu ấm dưới ánh đèn lồng.',
  'Hồi 2: Cơn gió nhẹ thổi qua mái hiên, cùng nhau đếm những ngôi sao sớm.',
  'Hồi 3: Khúc nhạc du dương vang lên, hai bé rối khiêu vũ vòng tròn.',
  'Hồi 4: Cả hai chúc khán giả một đêm thật êm đềm và hạ màn chào!',
];

export const ShadowPuppetTheaterView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [leftId, setLeftId] = useState('bunny');
  const [rightId, setRightId] = useState('cat');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [skyBg, setSkyBg] = useState('from-indigo-950 via-purple-900 to-rose-950');

  const leftP = PUPPETS.find((p) => p.id === leftId) || PUPPETS[0];
  const rightP = PUPPETS.find((p) => p.id === rightId) || PUPPETS[1];

  const advanceScene = () => {
    const next = (sceneIdx + 1) % PUPPET_SCENES.length;
    setSceneIdx(next);
    bakeryAudio.playChime(783.99 + next * 85);
    if (next === PUPPET_SCENES.length - 1) {
      bakeryAudio.playSparkleMagicChime();
      onReward(190, 18, `🎭 Vở kịch của ${leftP.name} & ${rightP.name} nhận tràng pháo tay giòn giã!`);
    }
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Rạp Rối Bóng Thỏ &amp; Mèo Đêm Khuya</h2>
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="space-y-1">
          <div className="font-bold text-[var(--tbgm-muted)]">Diễn viên trái:</div>
          <div className="flex flex-wrap justify-center gap-1">
            {PUPPETS.map((p) => (
              <button key={p.id} type="button" onClick={() => setLeftId(p.id)} className={`px-2 py-1 rounded-xl border cursor-pointer ${leftId === p.id ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>{p.emoji}</button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <div className="font-bold text-[var(--tbgm-muted)]">Diễn viên phải:</div>
          <div className="flex flex-wrap justify-center gap-1">
            {PUPPETS.map((p) => (
              <button key={p.id} type="button" onClick={() => setRightId(p.id)} className={`px-2 py-1 rounded-xl border cursor-pointer ${rightId === p.id ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>{p.emoji}</button>
            ))}
          </div>
        </div>
      </div>

      <div className={`rounded-3xl p-6 bg-gradient-to-b ${skyBg} tbgm-permanent-white text-white border-2 border-amber-300/60 space-y-3`}>
        <div className="flex justify-center items-center gap-6 text-5xl">
          <span className="transition-transform duration-300" style={{ transform: `translateY(${sceneIdx % 2 === 0 ? '-6px' : '2px'})` }}>{leftP.emoji}</span>
          <span className="text-2xl">🌙✨</span>
          <span className="transition-transform duration-300" style={{ transform: `translateY(${sceneIdx % 2 === 1 ? '-6px' : '2px'})` }}>{rightP.emoji}</span>
        </div>
        <p className="text-xs font-semibold leading-relaxed">{PUPPET_SCENES[sceneIdx]}</p>
      </div>

      <div className="flex justify-center gap-2 flex-wrap">
        <button type="button" onClick={() => setSkyBg((s) => (s.includes('indigo') ? 'from-rose-950 via-amber-900 to-purple-950' : 'from-indigo-950 via-purple-900 to-rose-950'))} className="px-4 py-2 rounded-full border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer">
          🌙 Đổi Phông Sân Khấu
        </button>
        <button type="button" onClick={advanceScene} className="px-5 py-2 rounded-full bakery-btn-primary text-xs font-bold cursor-pointer">
          🎭 Diễn Hồi Tiếp Theo ({sceneIdx + 1}/4)
        </button>
      </div>
    </div>
  );
};

/* =========================================================================
   5. Quầy Kẹo Đường Dalgona & Khuôn Hình Ngọt
   ========================================================================= */
const DALGONA_MOLDS = [
  { id: 'heart', name: 'Trái Tim Hồng', emoji: '💖' },
  { id: 'star', name: 'Ngôi Sao Vàng', emoji: '⭐' },
  { id: 'bunny', name: 'Thỏ Con Nhí', emoji: '🐰' },
  { id: 'crown', name: 'Vương Miện Nhỏ', emoji: '👑' },
];

export const DalgonaCarvingView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [moldId, setMoldId] = useState('heart');
  const [edgesLeft, setEdgesLeft] = useState<boolean[]>([true, true, true, true, true, true]);
  const [completedCount, setCompletedCount] = useState(0);

  const mold = DALGONA_MOLDS.find((m) => m.id === moldId) || DALGONA_MOLDS[0];
  const remaining = edgesLeft.filter(Boolean).length;

  const chipEdge = (idx: number) => {
    if (!edgesLeft[idx]) return;
    bakeryAudio.playChime(932.33 + idx * 45);
    const next = edgesLeft.map((v, i) => (i === idx ? false : v));
    setEdgesLeft(next);
    if (next.every((v) => !v)) {
      setCompletedCount((c) => c + 1);
      bakeryAudio.playSparkleMagicChime();
      onReward(210, 20, `🍯 Tách trọn vẹn miếng kẹo Dalgona hình ${mold.name} không một vết nứt!`);
    }
  };

  const resetCandy = (newMold?: string) => {
    if (newMold) setMoldId(newMold);
    setEdgesLeft([true, true, true, true, true, true]);
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Quầy Kẹo Đường Dalgona ({completedCount} cái hoàn hảo)</h2>
      <div className="flex justify-center gap-2 flex-wrap">
        {DALGONA_MOLDS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => resetCandy(m.id)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
              moldId === m.id ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'
            }`}
          >
            {m.emoji} {m.name}
          </button>
        ))}
      </div>

      <div className="relative w-56 h-56 mx-auto rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-400 border-4 border-amber-600/50 shadow-inner flex flex-col items-center justify-center tbgm-permanent-black text-black">
        <div className="text-5xl drop-shadow-xs">{mold.emoji}</div>
        <div className="text-[11px] font-extrabold mt-1">
          {remaining === 0 ? '✨ Hoàn hảo! Kẹo nguyên vẹn!' : `Chạm 6 viền kẹo để tách (${6 - remaining}/6)`}
        </div>
        <div className="flex flex-wrap justify-center gap-1.5 mt-2 px-3">
          {edgesLeft.map((intact, i) => (
            <button
              key={i}
              type="button"
              disabled={!intact}
              onClick={() => chipEdge(i)}
              className={`w-7 h-7 rounded-full border text-xs font-bold transition-all ${
                intact
                  ? 'bg-amber-100 border-amber-700/60 hover:scale-110 cursor-pointer'
                  : 'bg-white/40 border-transparent opacity-30'
              }`}
              title={`Tách viền ${i + 1}`}
            >
              {intact ? <Scissors className="w-3 h-3 mx-auto" /> : '✓'}
            </button>
          ))}
        </div>
      </div>

      <button type="button" onClick={() => resetCandy()} className="px-5 py-2 rounded-full border border-[var(--tbgm-border)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
        <RotateCcw className="w-3.5 h-3.5" /> Đúc Khuôn Kẹo Mới
      </button>
    </div>
  );
};

/* =========================================================================
   6. Góc Gấp Thuyền Giấy Thả Suối Trăng
   ========================================================================= */
const BOAT_PAPERS = [
  { id: 'pink', name: 'Giấy Đào Phấn', color: '#fbcfe8' },
  { id: 'mint', name: 'Giấy Ngọc Bích', color: '#a7f3d0' },
  { id: 'violet', name: 'Giấy Tím Mơ', color: '#ddd6fe' },
  { id: 'gold', name: 'Giấy Ánh Trăng', color: '#fef08a' },
];

export const MoonRiverPaperBoatView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [paperId, setPaperId] = useState('pink');
  const [wish, setWish] = useState('Chúc những ngày sắp tới thật nhẹ nhàng và nhiều tiếng cười ♡');
  const [boats, setBoats] = usePersistentList<{ id: string; color: string; wish: string }>(
    'tbgm_sweet_paper_boats_v1'
  );

  const paper = BOAT_PAPERS.find((p) => p.id === paperId) || BOAT_PAPERS[0];

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = wish.trim() || 'Bình an trôi êm dưới ánh trăng bạc ♡';
    setBoats((prev) => [{ id: `boat-${Date.now()}`, color: paper.color, wish: clean }, ...prev.slice(0, 11)]);
    bakeryAudio.playSparkleMagicChime();
    onReward(185, 17, '⛵ Chiếc thuyền giấy mang theo lời chúc bình yên đã nhẹ lướt trên suối trăng!');
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4">
      <h2 className="font-display font-bold text-xl text-center">Góc Gấp Thuyền Giấy Thả Suối Trăng</h2>
      <div className="flex justify-center gap-2 flex-wrap">
        {BOAT_PAPERS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPaperId(p.id)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer tbgm-permanent-black text-black ${
              paperId === p.id ? 'ring-2 ring-[var(--tbgm-primary)]' : 'border-white/70'
            }`}
            style={{ backgroundColor: p.color }}
          >
            ⛵ {p.name}
          </button>
        ))}
      </div>

      <div className="rounded-3xl p-5 bg-gradient-to-b from-slate-900 via-indigo-950 to-sky-900 tbgm-permanent-white text-white space-y-2 text-center border border-sky-300/30">
        <div className="text-xs text-amber-200">🌙 Suối Ánh Trăng Đang Chảy ({boats.length} chiếc thuyền)</div>
        <div className="flex flex-wrap justify-center gap-2 py-2 min-h-[56px]">
          {boats.length === 0 ? (
            <span className="text-xs text-white/75">Hãy gấp và thả chiếc thuyền giấy đầu tiên nhé ⛵</span>
          ) : (
            boats.slice(0, 6).map((b) => (
              <span key={b.id} className="px-3 py-1 rounded-full text-xs font-bold tbgm-permanent-black text-black shadow-sm" style={{ backgroundColor: b.color }}>
                ⛵ {b.wish.slice(0, 20)}{b.wish.length > 20 ? '…' : ''}
              </span>
            ))
          )}
        </div>
      </div>

      <form onSubmit={handleLaunch} className="space-y-2.5">
        <input
          type="text"
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          maxLength={90}
          placeholder="Viết điều chúc an lành lên cánh buồm..."
          className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 text-sm"
        />
        <button type="submit" className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
          ⛵ Gấp Thuyền &amp; Thả Xuống Suối Trăng
        </button>
      </form>
    </div>
  );
};

/* =========================================================================
   7. Tiệm Bó Hoa Tươi & Thiệp Ruy-Băng
   ========================================================================= */
const BOUQUET_FLOWERS = ['🌷 Tulip Hồng', '🌹 Hồng Phấn', '🌼 Cúc Họa Mi', '🪻 Oải Hương', '🌸 Hoa Anh Đào', '🌻 Hướng Dương'];
const WRAPS = ['🎀 Giấy Lụa Hồng', '🩵 Giấy Mây Xanh', '🤍 Giấy Ren Trắng', '🤎 Giấy Kraft Cổ Điển'];

export const PastelFlowerBouquetView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [picked, setPicked] = useState<string[]>(['🌷 Tulip Hồng', '🌼 Cúc Họa Mi', '🌸 Hoa Anh Đào']);
  const [wrap, setWrap] = useState(WRAPS[0]);
  const [bouquets, setBouquets] = usePersistentList<{ id: string; flowers: string[]; wrap: string }>(
    'tbgm_sweet_bouquets_v1'
  );

  const toggleFlower = (fl: string) => {
    bakeryAudio.playChime(1046.5);
    setPicked((prev) =>
      prev.includes(fl) ? prev.filter((x) => x !== fl) : prev.length < 5 ? [...prev, fl] : [...prev.slice(1), fl]
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display font-bold text-xl">Tiệm Bó Hoa Tươi &amp; Ruy-Băng</h2>
        <div className="flex flex-wrap gap-1.5">
          {BOUQUET_FLOWERS.map((fl) => (
            <button key={fl} type="button" onClick={() => toggleFlower(fl)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${picked.includes(fl) ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>
              {fl}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {WRAPS.map((w) => (
            <button key={w} type="button" onClick={() => setWrap(w)} className={`p-2 rounded-xl border text-xs font-bold cursor-pointer ${wrap === w ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'}`}>
              {w}
            </button>
          ))}
        </div>
        <div className="rounded-3xl p-5 bg-rose-50 border border-rose-200 tbgm-permanent-black text-black text-center space-y-1">
          <div className="text-3xl">💐 {picked.map((f) => f.split(' ')[0]).join(' ')}</div>
          <div className="text-xs font-extrabold">{wrap}</div>
        </div>
        <button
          type="button"
          onClick={() => {
            const list = picked.length > 0 ? picked : ['🌷 Tulip Hồng'];
            setBouquets((prev) => [{ id: `bq-${Date.now()}`, flowers: list, wrap }, ...prev.slice(0, 9)]);
            bakeryAudio.playSparkleMagicChime();
            onReward(195, 18, '💐 Bó hoa tươi rực rỡ thắt ruy-băng lụa đã hoàn tất!');
          }}
          className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer"
        >
          💐 Gói Bó Hoa &amp; Thắt Nơ
        </button>
      </div>

      <div className="lg:col-span-6 bakery-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h3 className="font-display font-bold text-lg">Album Bó Hoa Đã Gói ({bouquets.length})</h3>
        {bouquets.length === 0 ? (
          <p className="text-sm text-[var(--tbgm-muted)] py-10 text-center">Hãy chọn tối đa 5 cành hoa pastel để gói bó hoa đầu tiên nhé 💐</p>
        ) : (
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {bouquets.map((b) => (
              <div key={b.id} className="p-3 rounded-2xl border border-[var(--tbgm-border)] text-xs space-y-1">
                <div className="font-bold">{b.wrap}</div>
                <div className="text-[var(--tbgm-muted)]">{b.flowers.join(' · ')}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   8. Quầy Làm Mochi Kem Dâu Nhân Chảy
   ========================================================================= */
const MOCHI_SKINS = [
  { id: 'pink', name: 'Vỏ Dâu Hồng', hex: '#fbcfe8' },
  { id: 'white', name: 'Vỏ Sữa Tuyết', hex: '#f8fafc' },
  { id: 'matcha', name: 'Vỏ Matcha', hex: '#bbf7d0' },
  { id: 'lavender', name: 'Vỏ Khoai Môn', hex: '#e9d5ff' },
];
const MOCHI_FILLINGS = ['🍓 Kem Dâu Tươi', '🍫 Socola Chảy', '🧀 Phô Mai Sữa', '🍵 Matcha Trân Châu'];

export const StrawberryMochiStudioView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [skinId, setSkinId] = useState('pink');
  const [filling, setFilling] = useState(MOCHI_FILLINGS[0]);
  const [kneads, setKneads] = useState(0);
  const [boxesCount, setBoxesCount] = useState(0);

  const skin = MOCHI_SKINS.find((s) => s.id === skinId) || MOCHI_SKINS[0];

  const handleKnead = () => {
    bakeryAudio.playChime(783.99 + kneads * 90);
    if (kneads < 2) {
      setKneads((k) => k + 1);
    } else {
      setKneads(0);
      setBoxesCount((b) => b + 1);
      bakeryAudio.playSparkleMagicChime();
      onReward(195, 18, `🍡 Đã nặn tròn 3 bé Mochi ${skin.name} nhân ${filling} xếp gọn vào hộp gỗ!`);
    }
  };

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl">Quầy Làm Mochi Kem Dâu ({boxesCount} hộp gỗ)</h2>
      <div className="flex justify-center gap-2 flex-wrap">
        {MOCHI_SKINS.map((s) => (
          <button key={s.id} type="button" onClick={() => setSkinId(s.id)} className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer tbgm-permanent-black text-black ${skinId === s.id ? 'ring-2 ring-[var(--tbgm-primary)]' : 'border-slate-200'}`} style={{ backgroundColor: s.hex }}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-1.5 flex-wrap">
        {MOCHI_FILLINGS.map((f) => (
          <button key={f} type="button" onClick={() => setFilling(f)} className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${filling === f ? 'bakery-btn-primary border-transparent' : 'border-[var(--tbgm-border)]'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="rounded-3xl p-6 border border-amber-300 bg-amber-50/75 tbgm-permanent-black text-black space-y-2">
        <div className="flex justify-center gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`w-14 h-12 rounded-full border-2 border-rose-300 flex items-center justify-center text-lg shadow-xs transition-transform ${i <= kneads ? 'scale-105' : 'opacity-50'}`} style={{ backgroundColor: skin.hex }}>
              🍡
            </div>
          ))}
        </div>
        <div className="text-xs font-extrabold">{skin.name} · Nhân {filling} · Tiến độ nặn: {kneads + 1}/3</div>
      </div>

      <button type="button" onClick={handleKnead} className="w-full py-2.5 rounded-full bakery-btn-primary text-sm font-bold cursor-pointer">
        🍡 {kneads < 2 ? `Nặn Bé Mochi #${kneads + 1}` : 'Hoàn Thành & Đóng Hộp Gỗ'}
      </button>
    </div>
  );
};

/* =========================================================================
   9. Máy Hát Đĩa Than Tình Ca Mùa Xuân
   ========================================================================= */
const VINYLS = [
  { id: 'strawberry', name: 'Bản Tình Ca Dâu Tây', color: '#fda4af', notes: [523.25, 659.25, 783.99, 659.25, 880] },
  { id: 'rain', name: 'Chiều Mưa Trà Sữa', color: '#bae6fd', notes: [587.33, 698.46, 880, 698.46, 587.33] },
  { id: 'cloud', name: 'Vũ Điệu Mây Hồng', color: '#e9d5ff', notes: [659.25, 783.99, 987.77, 880, 783.99] },
  { id: 'bunny', name: 'Giấc Ngủ Thỏ Ngọc', color: '#fef08a', notes: [523.25, 587.33, 659.25, 783.99, 659.25] },
];

export const SpringVinylPlayerView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [vinylId, setVinylId] = useState(VINYLS[0].id);
  const [spinning, setSpinning] = useState(false);
  const stepRef = useRef(0);

  const vinyl = VINYLS.find((v) => v.id === vinylId) || VINYLS[0];

  useEffect(() => {
    if (!spinning) return;
    const playStep = () => {
      const freq = vinyl.notes[stepRef.current % vinyl.notes.length];
      bakeryAudio.playChime(freq);
      stepRef.current += 1;
    };
    playStep();
    const id = window.setInterval(playStep, 720);
    return () => window.clearInterval(id);
  }, [spinning, vinyl]);

  return (
    <div className="bakery-card rounded-3xl p-6 max-w-xl mx-auto space-y-4 text-center">
      <h2 className="font-display font-bold text-xl flex items-center justify-center gap-2">
        <Disc3 className="w-5 h-5 text-[var(--tbgm-primary)]" /> Máy Hát Đĩa Than Tình Ca Mùa Xuân
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {VINYLS.map((v) => (
          <button key={v.id} type="button" onClick={() => setVinylId(v.id)} className={`p-2.5 rounded-2xl border text-xs font-bold cursor-pointer ${vinylId === v.id ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-rose-950/40' : 'border-[var(--tbgm-border)]'}`}>
            💿 {v.name}
          </button>
        ))}
      </div>

      <div className="p-6 rounded-3xl bg-amber-50/80 border border-amber-200 tbgm-permanent-black text-black flex flex-col items-center gap-3">
        <div
          className={`w-36 h-36 rounded-full border-8 border-slate-800 shadow-lg flex items-center justify-center ${spinning ? 'animate-spin' : ''}`}
          style={{ backgroundColor: vinyl.color, animationDuration: '4s' }}
        >
          <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-700 flex items-center justify-center text-sm">
            🎵
          </div>
        </div>
        <div className="text-xs font-extrabold">{vinyl.name} · {spinning ? 'Đang hạ kim phát nhạc êm' : 'Đĩa đang dừng'}</div>
      </div>

      <div className="flex justify-center gap-2 flex-wrap">
        <button type="button" onClick={() => setSpinning((s) => !s)} className="px-5 py-2.5 rounded-full border border-[var(--tbgm-border)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
          {spinning ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{spinning ? 'Nhấc Kim Dừng Đĩa' : 'Hạ Kim Nghe Đĩa Than'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            bakeryAudio.playSparkleMagicChime();
            onReward(185, 16, `💿 Thưởng thức trọn vẹn bản nhạc "${vinyl.name}"!`);
          }}
          className="px-5 py-2.5 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" /> Thả Tim Cho Bản Nhạc
        </button>
      </div>
    </div>
  );
};
