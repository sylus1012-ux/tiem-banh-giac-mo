import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { EmpireStudioCommonProps } from './RainbowCandyEmpireStudiosA';
import { makeId, todayDateString } from './rainbowCandyEmpireStore';

/* ============================================================================
 * 15. LỊCH ĐẾM NGƯỢC NGÀY ĐẶC BIỆT & MỐC KỶ NIỆM
 * ========================================================================== */
const CD_ACCENTS = ['#fb7185', '#a78bfa', '#38bdf8', '#f59e0b', '#34d399'];

function calcDayDiff(dateStr: string): number {
  const today = new Date(`${todayDateString()}T00:00:00`);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export const CountdownStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayDateString());
  const [emoji, setEmoji] = useState('💖');
  const [accent, setAccent] = useState(CD_ACCENTS[0]);
  const [note, setNote] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    const item = {
      id: makeId('cd'),
      title: title.trim(),
      date,
      emoji,
      accent,
      note: note.trim() || 'Một ngày thật đặc biệt của Yuumi!',
    };
    updateState((prev) => ({ ...prev, countdowns: [item, ...prev.countdowns] }));
    setTitle('');
    setNote('');
    onReward('Thêm mốc đếm ngược ngày đặc biệt', [emoji, '🗓️', '💖']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleAdd} className="lg:col-span-5 bakery-card rounded-3xl p-5 space-y-4">
        <h3 className="font-display font-bold text-base">Thêm ngày đặc biệt / kỷ niệm</h3>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: Sinh nhật Yuumi, Kỷ niệm 100 ngày..."
          className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm font-mono-num"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Lời nhắc dễ thương cho ngày này..."
          className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {['💖', '🎂', '🎄', '🌸', '💍', '🎆'].map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className={`w-9 h-9 rounded-xl border text-base cursor-pointer ${
                  emoji === em ? 'border-rose-500 bg-rose-100' : 'border-[var(--tbgm-border)]'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            {CD_ACCENTS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setAccent(hex)}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                  accent === hex ? 'border-slate-900 dark:border-white scale-110' : 'border-white'
                }`}
                style={{ backgroundColor: hex }}
                aria-label="Màu chủ đạo"
              />
            ))}
          </div>
        </div>
        <button
          type="submit"
          disabled={!title.trim()}
          className="w-full h-11 rounded-xl bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Lưu mốc ngày đặc biệt</span>
        </button>
      </form>

      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {state.countdowns.map((cd) => {
          const diff = calcDayDiff(cd.date);
          return (
            <div
              key={cd.id}
              className="bakery-card rounded-3xl p-5 border-2 space-y-3 flex flex-col justify-between"
              style={{ borderColor: `${cd.accent}88` }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-3xl">{cd.emoji}</span>
                  <div className="min-w-0">
                    <h4 className="font-display font-bold text-sm truncate">{cd.title}</h4>
                    <div className="text-xs font-mono-num text-[var(--tbgm-muted)]">{cd.date}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      countdowns: prev.countdowns.filter((x) => x.id !== cd.id),
                    }))
                  }
                  className="p-1.5 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
                  aria-label="Xóa mốc ngày"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-baseline gap-2">
                <Heart className="w-4 h-4 shrink-0" style={{ color: cd.accent }} />
                <span className="font-mono-num font-black text-2xl" style={{ color: cd.accent }}>
                  {diff === 0 ? 'Hôm nay!' : `${Math.abs(diff)} ngày`}
                </span>
                <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  {diff > 0 ? 'nữa là tới' : diff < 0 ? 'đã trôi qua' : 'chúc mừng!'}
                </span>
              </div>

              <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">{cd.note}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 16. SỔ STICKER TÂM TRẠNG HÀNG NGÀY (MOOD JELLY TRACKER)
 * ========================================================================== */
const MOOD_JELLIES = [
  { id: 'happy', emoji: '🍓', label: 'Vui phơi phới', color: '#fbcfe8' },
  { id: 'sweet', emoji: '💖', label: 'Ngọt ngào', color: '#fecdd3' },
  { id: 'sleepy', emoji: '☁️', label: 'Buồn ngủ', color: '#bae6fd' },
  { id: 'missing', emoji: '🌙', label: 'Nhớ ai đó', color: '#ddd6fe' },
  { id: 'craving', emoji: '🧁', label: 'Thèm đồ ngọt', color: '#fef08a' },
  { id: 'chill', emoji: '🍀', label: 'Chill nhẹ nhàng', color: '#bbf7d0' },
  { id: 'dreamy', emoji: '🦋', label: 'Mơ màng', color: '#e0e7ff' },
  { id: 'excited', emoji: '🌟', label: 'Hào hứng', color: '#fed7aa' },
];

export const MoodJellyStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-indexed
  const [selectedDay, setSelectedDay] = useState(todayDateString());
  const [selectedMood, setSelectedMood] = useState(MOOD_JELLIES[0].id);
  const [memo, setMemo] = useState('');

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  const changeMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const handleStampMood = () => {
    updateState((prev) => ({
      ...prev,
      moods: {
        ...prev.moods,
        [selectedDay]: {
          dateKey: selectedDay,
          moodId: selectedMood,
          note: memo.trim(),
        },
      },
    }));
    const m = MOOD_JELLIES.find((x) => x.id === selectedMood) || MOOD_JELLIES[0];
    setMemo('');
    onReward(`Dán sticker tâm trạng "${m.label}"`, [m.emoji, '🫧', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="w-10 h-10 rounded-xl border border-[var(--tbgm-border)] flex items-center justify-center cursor-pointer"
            aria-label="Tháng trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h3 className="font-display font-bold text-base tabular-nums">
            Tháng {viewMonth + 1} / {viewYear}
          </h3>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="w-10 h-10 rounded-xl border border-[var(--tbgm-border)] flex items-center justify-center cursor-pointer"
            aria-label="Tháng sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const key = `${monthPrefix}-${String(day).padStart(2, '0')}`;
            const entry = state.moods[key];
            const jelly = entry ? MOOD_JELLIES.find((m) => m.id === entry.moodId) : null;
            const isSelected = selectedDay === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSelectedDay(key);
                  if (entry) {
                    setSelectedMood(entry.moodId);
                    setMemo(entry.note);
                  }
                }}
                className={`h-14 rounded-2xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform ${
                  isSelected ? 'border-rose-500 ring-2 ring-rose-300 scale-105' : 'border-[var(--tbgm-border)]'
                } ${jelly ? 'tbgm-permanent-black' : 'bg-white/70 dark:bg-black/25'}`}
                style={jelly ? { backgroundColor: jelly.color } : undefined}
              >
                <span className="text-[11px] font-mono-num font-bold">{day}</span>
                <span className="text-base leading-none">{jelly ? jelly.emoji : '·'}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 bakery-card rounded-3xl p-5 space-y-4">
        <div className="text-sm font-display font-bold">
          Tâm trạng ngày <span className="font-mono-num">{selectedDay}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {MOOD_JELLIES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMood(m.id)}
              className={`h-11 px-3 rounded-xl border-2 text-xs font-bold flex items-center gap-2 cursor-pointer tbgm-permanent-black ${
                selectedMood === m.id ? 'border-rose-500 scale-[1.02]' : 'border-white'
              }`}
              style={{ backgroundColor: m.color }}
            >
              <span className="text-base">{m.emoji}</span>
              <span className="truncate">{m.label}</span>
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="Ghi chú ngắn cho ngày hôm nay (VD: Uống trà sữa dâu ngon lắm...)"
          className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
        />

        <button
          type="button"
          onClick={handleStampMood}
          className="w-full h-11 rounded-xl bakery-btn-primary text-sm font-bold cursor-pointer"
        >
          Dán viên thạch tâm trạng
        </button>

        {state.moods[selectedDay]?.note && (
          <div className="rounded-2xl p-3 bg-rose-50/80 dark:bg-black/25 border border-[var(--tbgm-border)] text-xs">
            <strong>Ghi chú đã lưu:</strong> {state.moods[selectedDay].note}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 17. BÀN TIỆC TRÀ CHIỀU & BÁNH MACARON 3 TẦNG
 * ========================================================================== */
const TEA_LIST = ['🌹 Trà hoa hồng mật ong', '🍑 Trà đào bá tước', '🌸 Trà hoa anh đào', '🍓 Trà sữa dâu kem'];
const TIER_1_LIST = ['🥐 Bánh sừng bò bơ', '🥪 Sandwich kem dâu', '🥧 Tart trứng vani'];
const TIER_2_LIST = ['🧁 Macaron dâu hồng', '💚 Macaron matcha', '💜 Macaron việt quất'];
const TIER_3_LIST = ['🍰 Bánh kem dâu tầng', '🍮 Pudding caramel', '🍓 Dâu nhúng socola'];
const TEA_COMPLIMENTS = [
  '“Trà của Yuumi pha lúc nào cũng thơm dịu làm tan biến mọi mệt mỏi luôn đó!”',
  '“Khay bánh 3 tầng này vừa xinh vừa ngọt thanh, ngồi thưởng trà cả buổi chiều vẫn thấy chưa đủ!”',
  '“Cảm ơn Yuumi đã mời tiệc trà chiều nha, hương bánh hòa với nắng chiều ngọt xỉu luôn!”',
];

export const TeaPartyStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  characters,
  onReward,
}) => {
  const guestOptions =
    characters.length > 0
      ? characters.slice(0, 10).map((c) => c.name)
      : ['Gấu Dâu', 'Thỏ Kem Vani', 'Mèo Macaron', 'Bạch Tuyết Nhỏ'];

  const [tea, setTea] = useState(TEA_LIST[0]);
  const [tier1, setTier1] = useState(TIER_1_LIST[0]);
  const [tier2, setTier2] = useState(TIER_2_LIST[0]);
  const [tier3, setTier3] = useState(TIER_3_LIST[0]);
  const [guests, setGuests] = useState<string[]>([guestOptions[0]]);
  const [lastCompliment, setLastCompliment] = useState(TEA_COMPLIMENTS[0]);

  const toggleGuest = (g: string) => {
    setGuests((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g].slice(0, 3)
    );
  };

  const handleHostTea = () => {
    const compliment = TEA_COMPLIMENTS[state.teaMemories.length % TEA_COMPLIMENTS.length];
    const mem = {
      id: makeId('tea'),
      tea,
      tier1,
      tier2,
      tier3,
      guests: guests.length > 0 ? guests : ['Khách Quý'],
      compliment,
      createdAt: todayDateString(),
    };
    setLastCompliment(compliment);
    updateState((prev) => ({ ...prev, teaMemories: [mem, ...prev.teaMemories].slice(0, 14) }));
    onReward('Mở tiệc trà chiều & khay macaron 3 tầng', ['🫖', '🧁', '🌸']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-4">
        {/* 3-Tier Porcelain Stand */}
        <div className="w-full max-w-xs flex flex-col items-center space-y-2 py-2">
          <div className="w-32 py-2 px-3 rounded-full bg-pink-100 border-2 border-pink-300 text-center text-xs font-bold tbgm-permanent-black shadow-xs">
            {tier3}
          </div>
          <div className="w-2 h-4 bg-amber-300" />
          <div className="w-44 py-2 px-3 rounded-full bg-purple-100 border-2 border-purple-300 text-center text-xs font-bold tbgm-permanent-black shadow-xs">
            {tier2}
          </div>
          <div className="w-2 h-4 bg-amber-300" />
          <div className="w-56 py-2.5 px-3 rounded-full bg-amber-100 border-2 border-amber-300 text-center text-xs font-bold tbgm-permanent-black shadow-xs">
            {tier1}
          </div>
          <div className="w-20 h-3 rounded-b-full bg-amber-300" />
        </div>

        <div className="text-xs font-bold text-center">
          {tea} · Khách mời: {guests.join(', ') || 'Chưa chọn'}
        </div>

        <div className="w-full rounded-2xl p-3.5 bg-rose-50/80 dark:bg-black/25 border border-[var(--tbgm-border)] text-xs leading-relaxed italic">
          {lastCompliment}
        </div>

        <button
          type="button"
          onClick={handleHostTea}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold cursor-pointer"
        >
          Rót trà & bắt đầu tiệc trà chiều
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          {[
            { label: 'Ấm trà chiều', list: TEA_LIST, val: tea, set: setTea },
            { label: 'Tầng đỉnh · Bánh kem', list: TIER_3_LIST, val: tier3, set: setTier3 },
            { label: 'Tầng giữa · Macaron', list: TIER_2_LIST, val: tier2, set: setTier2 },
            { label: 'Tầng dưới · Bánh mặn & Tart', list: TIER_1_LIST, val: tier1, set: setTier1 },
          ].map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">{row.label}</div>
              <div className="flex flex-wrap gap-2">
                {row.list.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => row.set(opt)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      row.val === opt
                        ? 'bakery-btn-primary border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Mời khách uống trà (tối đa 3)
            </div>
            <div className="flex flex-wrap gap-2">
              {guestOptions.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGuest(g)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                    guests.includes(g)
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 18. TỦ THẺ BO GÓC PHOTOCARD LẤP LÁNH (TOPLOADER DECO)
 * ========================================================================== */
const HOLO_STYLES = [
  { id: 'rainbow', name: 'Ánh Kim Cầu Vồng', bg: 'linear-gradient(135deg,#fbcfe8,#ddd6fe,#bae6fd,#fef08a)' },
  { id: 'pearl', name: 'Ngọc Trai Hồng', bg: 'linear-gradient(135deg,#ffe4e6,#f9a8d4,#fbcfe8)' },
  { id: 'butterfly', name: 'Bướm Pha Lê Xanh', bg: 'linear-gradient(135deg,#e0f2fe,#c4b5fd,#f0abfc)' },
  { id: 'lace', name: 'Ren Trắng Thiên Thần', bg: 'linear-gradient(135deg,#ffffff,#fce7f3,#f3e8ff)' },
];
const TOPLOADER_CHARMS = ['🎀 Nơ ruy băng', '🦋 Cánh bướm', '🫧 Chuỗi ngọc trai', '💖 Tim pha lê', '⭐ Sao băng', '🍓 Dâu nhỏ'];

export const ToploaderStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  characters,
  onReward,
}) => {
  const charPhotos = characters.filter((c) => Boolean(c.avatar));
  const [title, setTitle] = useState(charPhotos[0]?.name || 'Yuumi Limited Card');
  const [imageUrl, setImageUrl] = useState(charPhotos[0]?.avatar || '');
  const [holoStyle, setHoloStyle] = useState(HOLO_STYLES[0].id);
  const [charms, setCharms] = useState<string[]>(['🎀 Nơ ruy băng', '🦋 Cánh bướm', '🫧 Chuỗi ngọc trai']);
  const [caption, setCaption] = useState('SSR · Sweet Edition');
  const [flipped, setFlipped] = useState(false);

  const holo = HOLO_STYLES.find((h) => h.id === holoStyle) || HOLO_STYLES[0];

  const toggleCharm = (c: string) => {
    setCharms((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c].slice(0, 4)
    );
  };

  const handleUpload = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const card = {
      id: makeId('card'),
      title: title.trim() || 'Photocard Lấp Lánh',
      imageUrl,
      holoStyle,
      charms,
      caption: caption.trim() || 'Sweet Edition',
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, toploaders: [card, ...prev.toploaders].slice(0, 16) }));
    onReward('Trang trí & cất thẻ bo góc vào sổ binder', ['🪪', '🦋', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 flex flex-col items-center space-y-4">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="relative w-60 aspect-[2/3] rounded-[1.75rem] p-3 shadow-xl border-2 border-white cursor-pointer transition-transform hover:scale-[1.02]"
          style={{ background: holo.bg }}
        >
          {flipped ? (
            <div className="w-full h-full rounded-2xl bg-white/85 flex flex-col items-center justify-center p-4 text-center space-y-2 tbgm-permanent-black">
              <div className="text-3xl">👑</div>
              <div className="font-display font-bold text-base">{title}</div>
              <div className="text-xs font-semibold opacity-75">{caption}</div>
              <div className="text-lg">{charms.map((c) => c.split(' ')[0]).join(' ')}</div>
              <div className="text-[11px] opacity-60 pt-2">Chạm để lật mặt trước</div>
            </div>
          ) : (
            <div className="relative w-full h-full rounded-2xl overflow-hidden bg-white border-2 border-white/90">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-b from-pink-100 to-purple-100 flex flex-col items-center justify-center text-rose-500 font-bold text-xs gap-2">
                  <span className="text-4xl">🦋</span>
                  <span>Chọn ảnh nhân vật</span>
                </div>
              )}
              {/* Corner charms */}
              {charms[0] && <span className="absolute top-2 left-2 text-2xl drop-shadow">{charms[0].split(' ')[0]}</span>}
              {charms[1] && <span className="absolute top-2 right-2 text-2xl drop-shadow">{charms[1].split(' ')[0]}</span>}
              {charms[2] && <span className="absolute bottom-10 left-2 text-xl drop-shadow">{charms[2].split(' ')[0]}</span>}
              {charms[3] && <span className="absolute bottom-10 right-2 text-xl drop-shadow">{charms[3].split(' ')[0]}</span>}
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 py-2.5 text-left tbgm-permanent-white">
                <div className="text-xs font-bold truncate">{title}</div>
                <div className="text-[10px] opacity-85 truncate">{caption}</div>
              </div>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold cursor-pointer"
        >
          Cất thẻ vào sổ Photocard Binder
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên thẻ photocard..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Dòng chữ phụ..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="h-10 px-4 rounded-xl border border-dashed border-rose-400 bg-rose-50/70 dark:bg-rose-950/30 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Tải ảnh từ máy</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0] || null)}
              />
            </label>
            {charPhotos.slice(0, 10).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setImageUrl(c.avatar || '');
                  setTitle(c.name);
                }}
                className="w-10 h-10 rounded-xl overflow-hidden border-2 border-white shadow-xs cursor-pointer"
                title={c.name}
              >
                <img src={c.avatar} alt={c.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Hiệu ứng vỏ ánh kim</div>
            <div className="flex flex-wrap gap-2">
              {HOLO_STYLES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setHoloStyle(h.id)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer tbgm-permanent-black ${
                    holoStyle === h.id ? 'border-rose-500' : 'border-white'
                  }`}
                  style={{ background: h.bg }}
                >
                  {h.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Charm dán góc (tối đa 4)</div>
            <div className="flex flex-wrap gap-2">
              {TOPLOADER_CHARMS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCharm(c)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                    charms.includes(c)
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {state.toploaders.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-2.5">
            <h4 className="font-display font-bold text-sm">
              Sổ Photocard Binder ({state.toploaders.length} thẻ)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {state.toploaders.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl p-2 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5"
                >
                  <div className="aspect-[2/3] rounded-xl overflow-hidden bg-pink-50 flex items-center justify-center">
                    {card.imageUrl ? (
                      <img src={card.imageUrl} alt={card.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">🦋</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                    <span className="truncate">{card.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          toploaders: prev.toploaders.filter((x) => x.id !== card.id),
                        }))
                      }
                      className="p-1 hover:bg-rose-100 rounded cursor-pointer"
                      aria-label="Xóa thẻ"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 19. QUẢ CẦU TUYẾT BỐN MÙA (SNOWGLOBE MAKER)
 * ========================================================================== */
const GLOBE_SCENES = [
  { id: 'bakery', label: 'Tiệm Bánh Dâu', icons: '🏠 🎂 🍓', sky: 'linear-gradient(180deg,#fce7f3,#fff1f2)' },
  { id: 'sakura', label: 'Rừng Anh Đào', icons: '🌸 ⛩️ 🐰', sky: 'linear-gradient(180deg,#fdf2f8,#e0f2fe)' },
  { id: 'castle', label: 'Lâu Đài Trăng Hồng', icons: '🏰 🌙 🦄', sky: 'linear-gradient(180deg,#312e81,#701a75)' },
  { id: 'winter', label: 'Rừng Nấm Tuyết', icons: '🌲 🍄 ⛄', sky: 'linear-gradient(180deg,#bae6fd,#f0f9ff)' },
];
const GLOBE_PARTICLES = ['❄️ Tuyết trắng', '🌸 Cánh hoa đào', '✨ Kim tuyến sao', '💖 Trái tim bay'];

export const SnowglobeStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [title, setTitle] = useState('Cầu Tuyết Giấc Mơ');
  const [sceneId, setSceneId] = useState(GLOBE_SCENES[0].id);
  const [particle, setParticle] = useState(GLOBE_PARTICLES[0]);
  const [plaque, setPlaque] = useState("Yuumi's Dream");
  const [baseColor, setBaseColor] = useState('#f472b6');
  const [shaking, setShaking] = useState(false);

  const scene = GLOBE_SCENES.find((s) => s.id === sceneId) || GLOBE_SCENES[0];
  const particleEmoji = particle.split(' ')[0];

  const handleShake = () => {
    setShaking(true);
    window.setTimeout(() => setShaking(false), 700);
  };

  const handleSave = () => {
    const item = {
      id: makeId('globe'),
      title: title.trim() || 'Quả Cầu Tuyết',
      scene: scene.label,
      particle,
      plaque: plaque.trim() || 'Yuumi',
      baseColor,
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, snowglobes: [item, ...prev.snowglobes].slice(0, 14) }));
    onReward('Chế tác xong quả cầu tuyết bốn mùa', [particleEmoji, '🔮', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-4">
        <div
          className={`flex flex-col items-center transition-transform duration-300 ${
            shaking ? 'rotate-6 scale-105' : 'rotate-0'
          }`}
        >
          {/* Glass Globe */}
          <div
            className="relative w-52 h-52 rounded-full border-4 border-white/95 shadow-xl overflow-hidden flex flex-col items-center justify-end pb-7"
            style={{ background: scene.sky }}
          >
            {/* Swirling particles */}
            <div
              className={`absolute inset-0 flex flex-wrap items-center justify-around p-6 text-lg pointer-events-none transition-transform duration-500 ${
                shaking ? 'translate-y-4 scale-110' : 'translate-y-0'
              }`}
            >
              <span>{particleEmoji}</span>
              <span>{particleEmoji}</span>
              <span>{particleEmoji}</span>
              <span>{particleEmoji}</span>
              <span>{particleEmoji}</span>
              <span>{particleEmoji}</span>
            </div>
            <div className="relative z-10 text-3xl tracking-widest drop-shadow">{scene.icons}</div>
          </div>
          {/* Pedestal */}
          <div
            className="-mt-4 w-40 h-14 rounded-t-xl rounded-b-3xl border-2 border-white shadow-md flex items-center justify-center px-3"
            style={{ backgroundColor: baseColor }}
          >
            <span className="px-3 py-1 rounded-lg bg-amber-100 border border-amber-300 text-xs font-display font-bold tbgm-permanent-black truncate max-w-full">
              {plaque || 'Yuumi'}
            </span>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handleShake}
            className="h-11 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs sm:text-sm font-bold cursor-pointer"
          >
            Lắc quả cầu tuyết
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-11 px-5 rounded-xl bakery-btn-primary text-xs sm:text-sm font-bold cursor-pointer"
          >
            Lưu lên kệ
          </button>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên quả cầu tuyết..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
            <input
              type="text"
              value={plaque}
              onChange={(e) => setPlaque(e.target.value)}
              placeholder="Chữ khắc trên đế cầu..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Khung cảnh bên trong</div>
            <div className="flex flex-wrap gap-2">
              {GLOBE_SCENES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSceneId(s.id)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                    sceneId === s.id
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {s.icons.split(' ')[0]} {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Hiệu ứng rơi bên trong</div>
            <div className="flex flex-wrap gap-2">
              {GLOBE_PARTICLES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setParticle(p)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                    particle === p
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--tbgm-muted)]">Màu đế:</span>
            {['#f472b6', '#a78bfa', '#38bdf8', '#fbbf24', '#be123c'].map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setBaseColor(hex)}
                className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                  baseColor === hex ? 'border-slate-900 dark:border-white scale-110' : 'border-white'
                }`}
                style={{ backgroundColor: hex }}
                aria-label="Màu đế cầu tuyết"
              />
            ))}
          </div>
        </div>

        {state.snowglobes.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-2.5">
            <h4 className="font-display font-bold text-sm">
              Kệ quả cầu tuyết ({state.snowglobes.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {state.snowglobes.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">🔮 {g.title}</div>
                    <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                      {g.scene} · “{g.plaque}”
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        snowglobes: prev.snowglobes.filter((x) => x.id !== g.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-rose-100 cursor-pointer"
                    aria-label="Xóa quả cầu tuyết"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 20. QUẦY BÓI BÁNH QUY MAY MẮN (FORTUNE COOKIE BAR)
 * ========================================================================== */
const COOKIE_FLAVORS = [
  { id: 'straw', label: 'Dâu Kem Hồng', color: '#fbcfe8' },
  { id: 'matcha', label: 'Matcha Sữa', color: '#bbf7d0' },
  { id: 'honey', label: 'Bơ Mật Ong', color: '#fde68a' },
  { id: 'berry', label: 'Việt Quất Tím', color: '#ddd6fe' },
];
const FORTUNE_SLIPS = [
  'Một niềm vui bất ngờ ngọt như kem dâu đang trên đường tìm đến Yuumi hôm nay!',
  'Hãy tự thưởng cho bản thân một món ngon yêu thích — vận may sáng tạo đang tăng vọt 200%!',
  'Có người đang âm thầm nhớ đến nụ cười dịu dàng của anh đó nha ✨',
  'Một ý tưởng tuyệt vời sẽ nảy ra ngay lúc anh thư giãn bên tách trà ấm.',
  'Hôm nay là ngày siêu hợp để chụp ảnh xinh, nghe nhạc chill và ôm thật nhiều năng lượng tích cực!',
  'Mọi điều anh kiên nhẫn gieo trồng đều sắp nở hoa rực rỡ như vườn anh đào cầu vồng 🌸',
];
const LUCKY_DESSERTS = ['Bánh Tart Dâu', 'Macaron Việt Quất', 'Trà Sữa Trân Châu', 'Pudding Caramel', 'Kem Cuộn Matcha'];
const LUCKY_COLORS = ['Hồng Phấn', 'Xanh Mây', 'Tím Lavender', 'Vàng Bơ', 'Đỏ Rượu Vang'];

export const FortuneCookieStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [flavor, setFlavor] = useState(COOKIE_FLAVORS[0]);
  const [cracked, setCracked] = useState(false);
  const [latest, setLatest] = useState(state.fortunes[0] || null);

  const handleCrack = () => {
    setCracked(true);
    const slip = {
      id: makeId('fortune'),
      flavor: flavor.label,
      message: FORTUNE_SLIPS[Math.floor(Math.random() * FORTUNE_SLIPS.length)],
      luckyNumber: 1 + Math.floor(Math.random() * 99),
      luckyDessert: LUCKY_DESSERTS[Math.floor(Math.random() * LUCKY_DESSERTS.length)],
      luckyColor: LUCKY_COLORS[Math.floor(Math.random() * LUCKY_COLORS.length)],
      createdAt: todayDateString(),
    };
    setLatest(slip);
    updateState((prev) => ({ ...prev, fortunes: [slip, ...prev.fortunes].slice(0, 20) }));
    onReward('Bẻ bánh quy may mắn nhận lời tiên tri ngọt', ['🥠', '🌟', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center text-center space-y-5">
        <div className="flex flex-wrap justify-center gap-2">
          {COOKIE_FLAVORS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFlavor(f);
                setCracked(false);
              }}
              className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer tbgm-permanent-black ${
                flavor.id === f.id ? 'border-rose-500' : 'border-white'
              }`}
              style={{ backgroundColor: f.color }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCrack}
          className="w-44 h-44 rounded-full border-4 border-white shadow-lg flex flex-col items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform tbgm-permanent-black"
          style={{ backgroundColor: flavor.color }}
        >
          <span className={`text-6xl transition-transform duration-300 ${cracked ? 'scale-110 rotate-12' : ''}`}>
            🥠
          </span>
          <span className="text-xs font-extrabold">Chạm để bẻ đôi bánh quy</span>
        </button>

        {latest && (
          <div className="w-full rounded-2xl p-4 bg-amber-50 border-2 border-dashed border-amber-300 text-left space-y-2 tbgm-permanent-black">
            <p className="text-sm font-semibold leading-relaxed">“{latest.message}”</p>
            <div className="text-xs font-bold opacity-80 flex flex-wrap gap-x-3 gap-y-1">
              <span>Số may mắn: {latest.luckyNumber}</span>
              <span>·</span>
              <span>Món hợp mệnh: {latest.luckyDessert}</span>
              <span>·</span>
              <span>Màu: {latest.luckyColor}</span>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-7 bakery-card rounded-3xl p-5 space-y-3">
        <h4 className="font-display font-bold text-sm">
          Sổ lưu quẻ bánh quy ({state.fortunes.length})
        </h4>
        {state.fortunes.length === 0 ? (
          <p className="text-xs text-[var(--tbgm-muted)]">
            Bẻ chiếc bánh quy giòn rụm đầu tiên để xem dự báo ngọt ngào hôm nay nhé anh Yuumi 🥠
          </p>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {state.fortunes.map((f) => (
              <div
                key={f.id}
                className="rounded-2xl p-3.5 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1"
              >
                <p className="text-xs font-semibold">🥠 “{f.message}”</p>
                <div className="text-[11px] text-[var(--tbgm-muted)]">
                  Vị {f.flavor} · Số {f.luckyNumber} · {f.luckyDessert} · {f.createdAt}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 21. SỔ KỶ NIỆM CHUYẾN DÃ NGOẠI BÃI CỎ (PICNIC BLANKET)
 * ========================================================================== */
const BLANKET_PATTERNS = [
  { id: 'pink', label: 'Caro Hồng Dâu', c1: '#fbcfe8', c2: '#fff1f2' },
  { id: 'lavender', label: 'Caro Tím Lavender', c1: '#ddd6fe', c2: '#f5f3ff' },
  { id: 'butter', label: 'Caro Kem Bơ', c1: '#fde68a', c2: '#fefce8' },
];
const PICNIC_ITEMS = [
  '🧺 Giỏ mây dâu tây',
  '🥪 Sandwich trái cây',
  '📷 Máy ảnh film',
  '💿 Đĩa nhạc vinyl',
  '🫖 Ấm trà hoa',
  '🧸 Gấu bông đi cùng',
  '📖 Sổ thơ chiều nắng',
  '🍓 Đĩa dâu tươi',
];

export const PicnicBlanketStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [title, setTitle] = useState('Chiều Picnic Dưới Hoa Anh Đào');
  const [blanketId, setBlanketId] = useState(BLANKET_PATTERNS[0].id);
  const [items, setItems] = useState<string[]>([
    '🧺 Giỏ mây dâu tây',
    '🥪 Sandwich trái cây',
    '📷 Máy ảnh film',
    '🧸 Gấu bông đi cùng',
  ]);
  const [caption, setCaption] = useState('Gió mát, nắng dịu và mùi dâu ngọt dưới tán cây anh đào 🌸');

  const blanket = BLANKET_PATTERNS.find((b) => b.id === blanketId) || BLANKET_PATTERNS[0];

  const toggleItem = (it: string) => {
    setItems((prev) =>
      prev.includes(it) ? prev.filter((x) => x !== it) : [...prev, it].slice(0, 6)
    );
  };

  const handleSavePicnic = () => {
    const p = {
      id: makeId('picnic'),
      title: title.trim() || 'Chuyến Picnic Dễ Thương',
      blanket: blanket.label,
      items,
      dateLabel: todayDateString(),
      caption: caption.trim() || 'Kỷ niệm dã ngoại ngọt ngào!',
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, picnics: [p, ...prev.picnics].slice(0, 14) }));
    onReward('Chụp & lưu trang sổ kỷ niệm Picnic bãi cỏ', ['🧺', '🌸', '🍓']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4">
        {/* Checkered Picnic Blanket Scene */}
        <div className="rounded-3xl p-5 bg-gradient-to-b from-emerald-100 via-lime-100 to-emerald-200 dark:from-emerald-950/60 dark:to-lime-950/50 border-2 border-emerald-300/80 shadow-lg space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-900 dark:text-emerald-200">
            <span>🌸 Tán hoa anh đào bãi cỏ</span>
            <span className="tabular-nums">{todayDateString()}</span>
          </div>

          <div
            className="rounded-2xl p-6 border-4 border-white shadow-md min-h-[190px] flex flex-col items-center justify-center gap-4"
            style={{
              backgroundImage: `linear-gradient(45deg, ${blanket.c1} 25%, ${blanket.c2} 25%, ${blanket.c2} 50%, ${blanket.c1} 50%, ${blanket.c1} 75%, ${blanket.c2} 75%, ${blanket.c2} 100%)`,
              backgroundSize: '32px 32px',
            }}
          >
            <div className="flex flex-wrap items-center justify-center gap-3 text-4xl">
              {items.map((it) => (
                <span key={it} className="drop-shadow-sm">
                  {it.split(' ')[0]}
                </span>
              ))}
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-white/90 text-xs font-bold tbgm-permanent-black text-center max-w-full">
              {title || 'Picnic Yuumi'}
            </div>
          </div>

          <p className="text-xs font-semibold text-emerald-950 dark:text-emerald-100 text-center">
            “{caption}”
          </p>
        </div>

        <button
          type="button"
          onClick={handleSavePicnic}
          className="w-full h-11 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Chụp & lưu vào sổ kỷ niệm Picnic</span>
        </button>
      </div>

      <div className="lg:col-span-6 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề chuyến picnic..."
            className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
          />

          <div className="flex flex-wrap gap-2">
            {BLANKET_PATTERNS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBlanketId(b.id)}
                className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer tbgm-permanent-black ${
                  blanketId === b.id ? 'border-rose-500' : 'border-white'
                }`}
                style={{ backgroundColor: b.c1 }}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Bày đồ lên khăn trải (chọn tối đa 6)
            </div>
            <div className="flex flex-wrap gap-2">
              {PICNIC_ITEMS.map((it) => (
                <button
                  key={it}
                  type="button"
                  onClick={() => toggleItem(it)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                    items.includes(it)
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {it}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Dòng nhật ký kỷ niệm chuyến dã ngoại..."
            className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
          />
        </div>

        {state.picnics.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-2.5">
            <h4 className="font-display font-bold text-sm">
              Album Picnic đã lưu ({state.picnics.length})
            </h4>
            <div className="space-y-2">
              {state.picnics.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      {p.items.map((x) => x.split(' ')[0]).join('')} {p.title}
                    </div>
                    <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                      {p.dateLabel} · {p.caption}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        picnics: prev.picnics.filter((x) => x.id !== p.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-rose-100 cursor-pointer"
                    aria-label="Xóa kỷ niệm picnic"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
