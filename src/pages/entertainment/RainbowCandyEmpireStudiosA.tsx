import React, { useState } from 'react';
import {
  Download,
  MailOpen,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Character } from '../../types';
import {
  makeId,
  todayDateString,
  type RainbowCandyEmpireState,
} from './rainbowCandyEmpireStore';

export interface EmpireStudioCommonProps {
  state: RainbowCandyEmpireState;
  updateState: (updater: (prev: RainbowCandyEmpireState) => RainbowCandyEmpireState) => void;
  characters: Character[];
  onReward: (label: string, emojis: string[]) => void;
}

/* ============================================================================
 * 1. HŨ KẸO LỜI NHẮN NGỌT NGÀO
 * ========================================================================== */
const CANDY_COLORS = [
  { hex: '#fbcfe8', label: 'Hồng Dâu', emoji: '🍓' },
  { hex: '#ddd6fe', label: 'Tím Lavender', emoji: '🎀' },
  { hex: '#bae6fd', label: 'Xanh Mây', emoji: '☁️' },
  { hex: '#fef08a', label: 'Vàng Bơ', emoji: '⭐' },
  { hex: '#bbf7d0', label: 'Xanh Matcha', emoji: '🍀' },
  { hex: '#fed7aa', label: 'Cam Đào', emoji: '🍑' },
];

export const CandyJarStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  characters,
  onReward,
}) => {
  const [shaking, setShaking] = useState(false);
  const [drawnId, setDrawnId] = useState<string | null>(state.candyJar[0]?.id ?? null);
  const [noteText, setNoteText] = useState('');
  const [sender, setSender] = useState('Yuumi');
  const [selectedColor, setSelectedColor] = useState(CANDY_COLORS[0]);

  const drawnCandy = state.candyJar.find((c) => c.id === drawnId) || state.candyJar[0];

  const handleShake = () => {
    if (state.candyJar.length === 0) return;
    setShaking(true);
    window.setTimeout(() => {
      const pool =
        state.candyJar.length > 1
          ? state.candyJar.filter((c) => c.id !== drawnId)
          : state.candyJar;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      setDrawnId(pick.id);
      setShaking(false);
      onReward('Rút kẹo lời nhắn ngọt ngào', [pick.emoji, '🍬', '✨']);
    }, 360);
  };

  const handleAddCandy = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;
    const item = {
      id: makeId('candy'),
      text: trimmed,
      from: sender.trim() || 'Yuumi',
      color: selectedColor.hex,
      emoji: selectedColor.emoji,
      createdAt: todayDateString(),
    };
    updateState((prev) => ({
      ...prev,
      candyJar: [item, ...prev.candyJar],
    }));
    setDrawnId(item.id);
    setNoteText('');
    onReward('Bỏ thêm 1 viên kẹo kỷ niệm vào hũ', [item.emoji, '💌', '🍬']);
  };

  const handleDeleteCandy = (id: string) => {
    updateState((prev) => ({
      ...prev,
      candyJar: prev.candyJar.filter((c) => c.id !== id),
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Interactive Jar */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center text-center space-y-5">
        <div
          className={`relative w-52 h-60 transition-transform duration-300 ${
            shaking ? 'rotate-6 scale-105' : 'rotate-0 scale-100'
          }`}
        >
          {/* Lid */}
          <div className="mx-auto w-28 h-6 rounded-t-2xl bg-gradient-to-r from-rose-300 via-pink-200 to-rose-300 border-2 border-rose-400/80 shadow-xs" />
          <div className="mx-auto w-32 h-3 rounded-full bg-rose-200 border border-rose-300 -mt-0.5" />
          {/* Glass jar body */}
          <div className="relative mx-auto w-48 h-48 rounded-b-[2.5rem] rounded-t-2xl border-2 border-pink-300/90 bg-gradient-to-b from-white/80 via-pink-50/70 to-rose-100/70 dark:from-white/15 dark:via-pink-950/30 dark:to-rose-950/40 shadow-inner overflow-hidden flex flex-wrap content-end justify-center gap-1.5 p-3">
            {state.candyJar.slice(0, 18).map((c) => (
              <span
                key={c.id}
                className="w-8 h-8 rounded-full border border-white/80 shadow-xs flex items-center justify-center text-sm"
                style={{ backgroundColor: c.color }}
                title={c.from}
              >
                {c.emoji}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleShake}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
        >
          <Sparkles className="w-4 h-4" />
          <span>Lắc hũ rút 1 viên kẹo</span>
        </button>

        {drawnCandy && (
          <div
            className="w-full rounded-2xl p-4 border border-pink-200 dark:border-pink-800/70 text-left space-y-2 tbgm-permanent-black"
            style={{ backgroundColor: drawnCandy.color }}
          >
            <div className="flex items-center justify-between text-xs font-bold opacity-80">
              <span>
                {drawnCandy.emoji} Từ {drawnCandy.from}
              </span>
              <span className="tabular-nums">{drawnCandy.createdAt}</span>
            </div>
            <p className="text-sm font-semibold leading-relaxed">“{drawnCandy.text}”</p>
          </div>
        )}
      </div>

      {/* Add + Vault */}
      <div className="lg:col-span-7 space-y-5">
        <form onSubmit={handleAddCandy} className="bakery-card rounded-3xl p-5 space-y-4">
          <h3 className="font-display font-bold text-base">Viết kẹo lời nhắn bỏ vào hũ</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold">
              <span className="text-[var(--tbgm-muted)]">Người gửi / Nhân vật</span>
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                list="empire-char-names"
                placeholder="VD: Yuumi hoặc tên nhân vật..."
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
              />
              <datalist id="empire-char-names">
                <option value="Yuumi" />
                {characters.slice(0, 20).map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </label>

            <div className="space-y-1 text-xs font-semibold">
              <span className="text-[var(--tbgm-muted)]">Màu viên kẹo</span>
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                {CANDY_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-sm cursor-pointer transition-transform ${
                      selectedColor.hex === c.hex
                        ? 'border-rose-500 scale-110'
                        : 'border-white/80'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.label}
                  >
                    {c.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <textarea
            rows={3}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Viết lời chúc ngọt ngào, lời nhắn gửi cho bản thân hoặc lời tỏ tình dễ thương..."
            className="w-full p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
          />

          <button
            type="submit"
            disabled={!noteText.trim()}
            className="h-11 px-5 rounded-xl bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thả viên kẹo vào hũ</span>
          </button>
        </form>

        <div className="bakery-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-display font-bold text-sm">
              Tất cả viên kẹo trong hũ ({state.candyJar.length})
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
            {state.candyJar.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl p-3.5 border border-black/10 tbgm-permanent-black flex flex-col justify-between gap-2"
                style={{ backgroundColor: c.color }}
              >
                <p className="text-xs font-semibold leading-relaxed">
                  {c.emoji} “{c.text}”
                </p>
                <div className="flex items-center justify-between text-[11px] font-bold opacity-75">
                  <span>— {c.from}</span>
                  {state.candyJar.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCandy(c.id)}
                      className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
                      aria-label="Xóa viên kẹo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. TIỆM CHỤP ẢNH PHOTOBOOTH STICKER 4 TẤM (EXPORT PNG THẬT!)
 * ========================================================================== */
const PHOTOBOOTH_FRAMES = [
  { id: 'strawberry', name: 'Dâu Kem Hồng', bg: '#ffe4ec', border: '#f472b6', text: '#9d174d' },
  { id: 'rainbow', name: 'Cầu Vồng Pastel', bg: '#fef3c7', border: '#c084fc', text: '#6b21a8' },
  { id: 'cloud', name: 'Mây Xanh Sữa', bg: '#e0f2fe', border: '#38bdf8', text: '#0369a1' },
  { id: 'lavender', name: 'Trăng Sao Tím', bg: '#ede9fe', border: '#a78bfa', text: '#5b21b6' },
  { id: 'choco', name: 'Bánh Kem Socola', bg: '#fde68a', border: '#b45309', text: '#78350f' },
];

const PHOTOBOOTH_STICKERS = [
  { id: 'bows', name: 'Nơ & Dâu Tây', marks: ['🎀', '🍓', '💖', '✨'] },
  { id: 'stars', name: 'Sao & Trăng', marks: ['🌙', '⭐', '☁️', '💫'] },
  { id: 'sweets', name: 'Bánh Ngọt', marks: ['🧁', '🍬', '🍰', '🍭'] },
  { id: 'pets', name: 'Thú Bông', marks: ['🧸', '🐰', '🐱', '🌸'] },
];

export const PhotoboothStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  characters,
  onReward,
}) => {
  const charImages = characters
    .map((c) => ({ name: c.name, url: c.avatar }))
    .filter((c) => Boolean(c.url));

  const [photos, setPhotos] = useState<[string, string, string, string]>(() => [
    charImages[0]?.url || '',
    charImages[1]?.url || charImages[0]?.url || '',
    charImages[2]?.url || charImages[0]?.url || '',
    charImages[3]?.url || charImages[0]?.url || '',
  ]);
  const [frameId, setFrameId] = useState(PHOTOBOOTH_FRAMES[0].id);
  const [stickerId, setStickerId] = useState(PHOTOBOOTH_STICKERS[0].id);
  const [caption, setCaption] = useState('Yuumi · Sweet Memory');
  const [dateLabel, setDateLabel] = useState(todayDateString());
  const [activeSlot, setActiveSlot] = useState(0);

  const frame = PHOTOBOOTH_FRAMES.find((f) => f.id === frameId) || PHOTOBOOTH_FRAMES[0];
  const sticker = PHOTOBOOTH_STICKERS.find((s) => s.id === stickerId) || PHOTOBOOTH_STICKERS[0];

  const handleUploadSlot = (slotIdx: number, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setPhotos((prev) => {
        const next: [string, string, string, string] = [...prev] as [string, string, string, string];
        next[slotIdx] = dataUrl;
        return next;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveStrip = () => {
    const strip = {
      id: makeId('strip'),
      frameId,
      stickerId,
      caption: caption.trim() || 'Yuumi Photobooth',
      dateLabel,
      photos,
      createdAt: todayDateString(),
    };
    updateState((prev) => ({
      ...prev,
      photobooths: [strip, ...prev.photobooths].slice(0, 12),
    }));
    onReward('Chụp & lưu dải ảnh Photobooth 4 tấm', ['📸', '🎀', '✨']);
  };

  const handleDownloadPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 1320;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = frame.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = frame.border;
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    for (let i = 0; i < 4; i++) {
      const y = 44 + i * 282;
      const x = 44;
      const w = 392;
      const h = 258;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
      const img = await loadImg(photos[i]);
      if (img) {
        const scale = Math.max(w / img.width, h / img.height);
        const sw = w / scale;
        const sh = h / scale;
        const sx = (img.width - sw) / 2;
        const sy = (img.height - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      } else {
        ctx.fillStyle = '#fdf2f8';
        ctx.fillRect(x, y, w, h);
        ctx.font = '64px serif';
        ctx.textAlign = 'center';
        ctx.fillText(sticker.marks[i % 4], x + w / 2, y + h / 2 + 20);
      }
      ctx.font = '32px serif';
      ctx.textAlign = 'right';
      ctx.fillText(sticker.marks[i % 4], x + w - 10, y + h - 12);
    }

    ctx.fillStyle = frame.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(caption.trim() || 'Yuumi Photobooth', canvas.width / 2, 1218);
    ctx.font = '600 18px monospace';
    ctx.fillText(`${dateLabel}  ${sticker.marks.join(' ')}`, canvas.width / 2, 1258);

    const link = document.createElement('a');
    link.download = `yuumi-photobooth-${dateLabel}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onReward('Tải dải ảnh Photobooth về máy', ['📸', '💖', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Live 4-frame Strip */}
      <div className="lg:col-span-5 flex flex-col items-center space-y-4">
        <div
          className="w-64 rounded-3xl p-4 border-4 shadow-xl space-y-2.5"
          style={{ backgroundColor: frame.bg, borderColor: frame.border }}
        >
          {photos.map((url, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveSlot(idx)}
              className={`relative w-full aspect-[4/3] rounded-xl overflow-hidden border-2 bg-white block cursor-pointer ${
                activeSlot === idx ? 'ring-2 ring-rose-500 border-rose-400' : 'border-white'
              }`}
            >
              {url ? (
                <img
                  src={url}
                  alt={`Khung ảnh ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-pink-50 text-rose-400 text-xs font-bold gap-1">
                  <span className="text-2xl">{sticker.marks[idx % 4]}</span>
                  <span>Ô ảnh #{idx + 1}</span>
                </div>
              )}
              <span className="absolute bottom-1.5 right-2 text-lg drop-shadow">
                {sticker.marks[idx % 4]}
              </span>
            </button>
          ))}
          <div className="pt-2 text-center" style={{ color: frame.text }}>
            <div className="font-display font-bold text-sm truncate">{caption || 'Yuumi'}</div>
            <div className="text-[11px] font-mono-num font-bold opacity-80">
              {dateLabel} · {sticker.marks.join(' ')}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveStrip}
            className="h-11 px-5 rounded-xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Lưu vào album</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="h-11 px-5 rounded-xl bg-white dark:bg-zinc-900 border border-[var(--tbgm-border)] hover:border-rose-400 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Tải ảnh PNG</span>
          </button>
        </div>
      </div>

      {/* Editor Controls */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <h3 className="font-display font-bold text-base">
            Tùy chỉnh khung & ảnh cho Ô #{activeSlot + 1}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveSlot(i)}
                className={`h-10 px-4 rounded-xl text-xs font-bold border cursor-pointer ${
                  activeSlot === i
                    ? 'bakery-btn-primary border-transparent'
                    : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                }`}
              >
                Ô #{i + 1}
              </button>
            ))}
            <label className="h-10 px-4 rounded-xl border border-dashed border-rose-400 bg-rose-50/70 dark:bg-rose-950/30 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Tải ảnh từ máy</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUploadSlot(activeSlot, e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {charImages.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
                Hoặc chọn nhanh ảnh nhân vật cho Ô #{activeSlot + 1}
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {charImages.slice(0, 18).map((c, i) => (
                  <button
                    key={`${c.name}-${i}`}
                    type="button"
                    onClick={() =>
                      setPhotos((prev) => {
                        const next = [...prev] as [string, string, string, string];
                        next[activeSlot] = c.url;
                        return next;
                      })
                    }
                    className="w-12 h-12 rounded-xl overflow-hidden border-2 border-white shadow-xs shrink-0 cursor-pointer hover:scale-105 transition-transform"
                    title={c.name}
                  >
                    <img
                      src={c.url}
                      alt={c.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Màu khung dải ảnh</div>
              <div className="flex flex-wrap gap-2">
                {PHOTOBOOTH_FRAMES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFrameId(f.id)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer tbgm-permanent-black ${
                      frameId === f.id ? 'ring-2 ring-rose-500' : ''
                    }`}
                    style={{ backgroundColor: f.bg, borderColor: f.border }}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Bộ sticker trang trí</div>
              <div className="flex flex-wrap gap-2">
                {PHOTOBOOTH_STICKERS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStickerId(s.id)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      stickerId === s.id
                        ? 'bakery-btn-primary border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                    }`}
                  >
                    {s.marks[0]} {s.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Chữ ký dưới ảnh..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
            <input
              type="date"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm font-mono-num"
            />
          </div>
        </div>

        {state.photobooths.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-3">
            <h4 className="font-display font-bold text-sm">
              Album Photobooth đã lưu ({state.photobooths.length})
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {state.photobooths.map((strip) => {
                const sf = PHOTOBOOTH_FRAMES.find((f) => f.id === strip.frameId) || PHOTOBOOTH_FRAMES[0];
                return (
                  <div
                    key={strip.id}
                    className="rounded-2xl p-2.5 border-2 space-y-1.5"
                    style={{ backgroundColor: sf.bg, borderColor: sf.border }}
                  >
                    <div className="grid grid-cols-2 gap-1">
                      {strip.photos.map((p, idx) => (
                        <div key={idx} className="aspect-square rounded-md overflow-hidden bg-white">
                          {p ? (
                            <img src={p} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs">🎀</div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[11px] font-bold tbgm-permanent-black">
                      <span className="truncate">{strip.caption}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            photobooths: prev.photobooths.filter((x) => x.id !== strip.id),
                          }))
                        }
                        className="p-1 hover:bg-black/10 rounded cursor-pointer"
                        aria-label="Xóa ảnh"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. BƯU ĐIỆN BỒ CÂU MÂY HỒNG (LOVE LETTER & TIME CAPSULE)
 * ========================================================================== */
const LETTER_PAPERS = [
  { id: 'blush', name: 'Giấy Ren Hồng', bg: '#fff1f2', border: '#fda4af' },
  { id: 'cream', name: 'Kem Bơ Cổ Điển', bg: '#fefce8', border: '#fcd34d' },
  { id: 'sky', name: 'Mây Xanh Dịu', bg: '#f0f9ff', border: '#7dd3fc' },
  { id: 'lilac', name: 'Tím Oải Hương', bg: '#f5f3ff', border: '#c4b5fd' },
];

const WAX_SEALS = [
  { id: 'heart', label: 'Tim Hồng', emoji: '💖' },
  { id: 'crown', label: 'Vương Miện', emoji: '👑' },
  { id: 'sakura', label: 'Hoa Anh Đào', emoji: '🌸' },
  { id: 'moon', label: 'Trăng Sao', emoji: '🌙' },
];

export const CloudPostStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [to, setTo] = useState('Yuumi tương lai');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [paperId, setPaperId] = useState(LETTER_PAPERS[0].id);
  const [sealId, setSealId] = useState(WAX_SEALS[0].id);
  const [unlockDate, setUnlockDate] = useState(todayDateString());
  const [readingId, setReadingId] = useState<string | null>(null);

  const today = todayDateString();
  const readingLetter = state.letters.find((l) => l.id === readingId) || null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    const letter = {
      id: makeId('letter'),
      to: to.trim() || 'Yuumi',
      title: title.trim() || 'Lá thư mây hồng',
      body: body.trim(),
      paperId,
      sealId,
      unlockDate: unlockDate || today,
      opened: false,
      createdAt: today,
    };
    updateState((prev) => ({ ...prev, letters: [letter, ...prev.letters] }));
    setTitle('');
    setBody('');
    onReward('Gửi thư bồ câu mây hồng đóng dấu sáp', ['🕊️', '✉️', '💖']);
  };

  const handleOpenLetter = (id: string) => {
    setReadingId(id);
    updateState((prev) => ({
      ...prev,
      letters: prev.letters.map((l) => (l.id === id ? { ...l, opened: true } : l)),
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={handleSend} className="lg:col-span-6 bakery-card rounded-3xl p-5 space-y-4">
        <h3 className="font-display font-bold text-base">Viết lá thư đóng dấu sáp</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs font-semibold">
            <span className="text-[var(--tbgm-muted)]">Gửi tới</span>
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold">
            <span className="text-[var(--tbgm-muted)]">Ngày hẹn mở thư</span>
            <input
              type="date"
              value={unlockDate}
              onChange={(e) => setUnlockDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm font-mono-num"
            />
          </label>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tiêu đề lá thư (VD: Gửi Yuumi của tháng sau...)"
          className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
        />

        <textarea
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Viết những điều ngọt ngào muốn giữ lại cho tương lai hoặc gửi cho nhân vật thương yêu..."
          className="w-full p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {LETTER_PAPERS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPaperId(p.id)}
                className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer tbgm-permanent-black ${
                  paperId === p.id ? 'ring-2 ring-rose-500' : ''
                }`}
                style={{ backgroundColor: p.bg, borderColor: p.border }}
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {WAX_SEALS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSealId(s.id)}
                className={`w-10 h-10 rounded-full border-2 text-lg flex items-center justify-center cursor-pointer ${
                  sealId === s.id
                    ? 'border-rose-500 bg-rose-100 scale-105'
                    : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                }`}
                title={s.label}
              >
                {s.emoji}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!body.trim()}
          className="h-11 px-5 rounded-xl bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 disabled:opacity-45 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Niêm phong & thả bồ câu gửi thư</span>
        </button>
      </form>

      <div className="lg:col-span-6 space-y-4">
        {readingLetter && (() => {
          const p = LETTER_PAPERS.find((x) => x.id === readingLetter.paperId) || LETTER_PAPERS[0];
          const s = WAX_SEALS.find((x) => x.id === readingLetter.sealId) || WAX_SEALS[0];
          return (
            <div
              className="rounded-3xl p-6 border-2 shadow-lg space-y-3 tbgm-permanent-black"
              style={{ backgroundColor: p.bg, borderColor: p.border }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold opacity-80">
                  {s.emoji} Gửi: {readingLetter.to} · {readingLetter.createdAt}
                </div>
                <button
                  type="button"
                  onClick={() => setReadingId(null)}
                  className="text-xs font-bold underline cursor-pointer"
                >
                  Gấp thư lại
                </button>
              </div>
              <h4 className="font-display font-bold text-lg">{readingLetter.title}</h4>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{readingLetter.body}</p>
            </div>
          );
        })()}

        <div className="bakery-card rounded-3xl p-5 space-y-3">
          <h4 className="font-display font-bold text-sm">
            Hộp thư mây hồng ({state.letters.length})
          </h4>
          {state.letters.length === 0 ? (
            <p className="text-xs text-[var(--tbgm-muted)]">
              Chưa có lá thư nào — anh Yuumi hãy viết lá thư đầu tiên để đóng dấu sáp nha 🕊️
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {state.letters.map((l) => {
                const locked = l.unlockDate > today;
                const s = WAX_SEALS.find((x) => x.id === l.sealId) || WAX_SEALS[0];
                return (
                  <div
                    key={l.id}
                    className="rounded-2xl p-3.5 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">
                        {s.emoji} {l.title}
                      </div>
                      <div className="text-xs text-[var(--tbgm-muted)]">
                        Tới {l.to} · Mở từ {l.unlockDate}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenLetter(l.id)}
                        className="h-9 px-3.5 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MailOpen className="w-3.5 h-3.5" />
                        <span>{locked ? 'Mở sớm' : 'Đọc thư'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            letters: prev.letters.filter((x) => x.id !== l.id),
                          }))
                        }
                        className="w-9 h-9 rounded-xl border border-[var(--tbgm-border)] flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
                        aria-label="Xóa thư"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. LÒ NƯỚNG BÁNH SINH NHẬT / BENTO TỰ TRANG TRÍ
 * ========================================================================== */
const SPONGES = [
  { id: 'strawberry', label: 'Dâu Tây', hex: '#fbcfe8' },
  { id: 'matcha', label: 'Matcha Sữa', hex: '#bbf7d0' },
  { id: 'choco', label: 'Socola Bỉ', hex: '#a16207' },
  { id: 'blueberry', label: 'Việt Quất', hex: '#ddd6fe' },
  { id: 'vanilla', label: 'Vani Kem', hex: '#fef9c3' },
];

const FROSTINGS = [
  { id: 'pink', label: 'Kem Hồng', hex: '#f472b6' },
  { id: 'white', label: 'Kem Tuyết', hex: '#ffffff' },
  { id: 'sky', label: 'Kem Xanh Mây', hex: '#7dd3fc' },
  { id: 'lilac', label: 'Kem Tím', hex: '#c084fc' },
  { id: 'butter', label: 'Kem Bơ Vàng', hex: '#fde047' },
];

const CAKE_TOPPINGS = ['🍓 Dâu tươi', '🍒 Cherry đỏ', '🎀 Nơ kem', '⭐ Sao vàng', '🫧 Ngọc trai', '🌸 Hoa kem'];

export const BentoCakeStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [name, setName] = useState('Bánh Bento Dâu Của Yuumi');
  const [sponge, setSponge] = useState(SPONGES[0].hex);
  const [frosting, setFrosting] = useState(FROSTINGS[0].hex);
  const [toppings, setToppings] = useState<string[]>(['🍓 Dâu tươi', '🎀 Nơ kem']);
  const [candle, setCandle] = useState('🕯️');
  const [message, setMessage] = useState('Yuumi ♡');

  const toggleTopping = (t: string) => {
    setToppings((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t].slice(0, 4)
    );
  };

  const handleBake = () => {
    const cake = {
      id: makeId('cake'),
      name: name.trim() || 'Bánh Bento Ngọt',
      sponge,
      frosting,
      toppings,
      candle,
      message: message.trim() || 'Yuumi ♡',
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, cakes: [cake, ...prev.cakes].slice(0, 18) }));
    onReward('Hoàn thành chiếc bánh Bento trưng tủ kính', ['🎂', '🍓', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Live Bento Cake Preview */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-5">
        <div className="relative w-60 h-60 rounded-3xl bg-gradient-to-b from-rose-50 to-pink-100/70 dark:from-rose-950/35 dark:to-black/30 border border-pink-200 dark:border-pink-800/60 flex items-center justify-center shadow-inner">
          {/* Paper bento box */}
          <div className="w-48 h-48 rounded-full bg-white shadow-md flex items-center justify-center relative border-4 border-dashed border-pink-200">
            {/* Cake body */}
            <div
              className="w-40 h-40 rounded-full border-8 shadow-md flex flex-col items-center justify-center relative"
              style={{ backgroundColor: sponge, borderColor: frosting }}
            >
              <div className="text-2xl -mt-3">{candle}</div>
              <div className="px-2 py-0.5 rounded-lg bg-white/80 text-rose-800 font-display font-bold text-sm max-w-[115px] truncate">
                {message || 'Yuumi ♡'}
              </div>
              <div className="flex items-center gap-1 mt-1.5 text-base">
                {toppings.map((t) => (
                  <span key={t}>{t.split(' ')[0]}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleBake}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Cất bánh vào tủ trưng bày</span>
        </button>
      </div>

      {/* Builder Controls + Showcase */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold">
              <span className="text-[var(--tbgm-muted)]">Tên chiếc bánh</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold">
              <span className="text-[var(--tbgm-muted)]">Chữ viết kem trên mặt bánh</span>
              <input
                type="text"
                value={message}
                maxLength={18}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Cốt bánh bông lan</div>
            <div className="flex flex-wrap gap-2">
              {SPONGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSponge(s.hex)}
                  className={`h-10 px-3.5 rounded-xl text-xs font-bold border-2 cursor-pointer flex items-center gap-2 ${
                    sponge === s.hex ? 'border-rose-500' : 'border-[var(--tbgm-border)]'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full border border-black/15" style={{ backgroundColor: s.hex }} />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Viền bắt kem ren</div>
            <div className="flex flex-wrap gap-2">
              {FROSTINGS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFrosting(f.hex)}
                  className={`h-10 px-3.5 rounded-xl text-xs font-bold border-2 cursor-pointer flex items-center gap-2 ${
                    frosting === f.hex ? 'border-rose-500' : 'border-[var(--tbgm-border)]'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full border border-black/20" style={{ backgroundColor: f.hex }} />
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Topping trang trí (chọn tối đa 4) & Nến
            </div>
            <div className="flex flex-wrap gap-2">
              {CAKE_TOPPINGS.map((t) => {
                const active = toppings.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTopping(t)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      active
                        ? 'bakery-btn-primary border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
              {['🕯️', '🎂', '👑', '💖'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCandle(c)}
                  className={`w-9 h-9 rounded-xl border text-base cursor-pointer ${
                    candle === c ? 'border-rose-500 bg-rose-100' : 'border-[var(--tbgm-border)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bakery-card rounded-3xl p-5 space-y-3">
          <h4 className="font-display font-bold text-sm">
            Tủ bánh trưng bày ({state.cakes.length})
          </h4>
          {state.cakes.length === 0 ? (
            <p className="text-xs text-[var(--tbgm-muted)]">
              Tủ bánh đang chờ chiếc bánh Bento đầu tay của anh Yuumi đó 🎂
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.cakes.map((cake) => (
                <div
                  key={cake.id}
                  className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-12 h-12 rounded-full border-4 flex items-center justify-center text-base shrink-0"
                      style={{ backgroundColor: cake.sponge, borderColor: cake.frosting }}
                    >
                      {cake.candle}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{cake.name}</div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                        “{cake.message}” · {cake.toppings.map((t) => t.split(' ')[0]).join(' ')}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        cakes: prev.cakes.filter((x) => x.id !== cake.id),
                      }))
                    }
                    className="p-2 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
                    aria-label="Xóa bánh"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. BẦU TRỜI ĐÊM NGẮM SAO & HỨNG SAO BĂNG ƯỚC NGUYỆN
 * ========================================================================== */
const STAR_COLORS = ['#fde68a', '#f9a8d4', '#bae6fd', '#c4b5fd', '#bbf7d0'];

export const StarWishesStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [wishText, setWishText] = useState('');
  const [selectedStarId, setSelectedStarId] = useState<string | null>(
    state.starWishes[0]?.id ?? null
  );
  const [meteorPos, setMeteorPos] = useState<{ x: number; y: number } | null>({ x: 52, y: 24 });

  const selectedStar = state.starWishes.find((s) => s.id === selectedStarId) || null;

  const spawnMeteor = () => {
    setMeteorPos({
      x: 15 + Math.floor(Math.random() * 70),
      y: 14 + Math.floor(Math.random() * 56),
    });
  };

  const handlePinWish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishText.trim();
    if (!trimmed) return;
    const star = {
      id: makeId('star'),
      text: trimmed,
      xPct: meteorPos?.x ?? 20 + Math.floor(Math.random() * 62),
      yPct: meteorPos?.y ?? 18 + Math.floor(Math.random() * 60),
      color: STAR_COLORS[state.starWishes.length % STAR_COLORS.length],
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, starWishes: [star, ...prev.starWishes] }));
    setSelectedStarId(star.id);
    setWishText('');
    spawnMeteor();
    onReward('Bắt sao băng & treo lên chòm sao Yuumi', ['🌠', '⭐', '🌙']);
  };

  return (
    <div className="space-y-5">
      {/* Night Sky Interactive Canvas */}
      <div className="relative h-72 sm:h-80 rounded-3xl overflow-hidden border-2 border-indigo-400/50 bg-gradient-to-b from-[#0b1026] via-[#171d45] to-[#2b1f4d] shadow-xl tbgm-permanent-white">
        <div className="absolute top-4 left-5 z-10">
          <div className="text-sm font-display font-bold">Chòm Sao Ước Nguyện Của Yuumi</div>
          <div className="text-xs opacity-80">
            Chạm vào ngôi sao để đọc điều ước · Chạm sao băng để đổi vị trí treo
          </div>
        </div>

        <button
          type="button"
          onClick={spawnMeteor}
          className="absolute top-4 right-4 z-10 h-9 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-bold cursor-pointer"
        >
          🌠 Gọi sao băng mới
        </button>

        {/* Constellation connecting lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
          {state.starWishes.slice(0, 12).map((star, idx, arr) => {
            if (idx === arr.length - 1) return null;
            const next = arr[idx + 1];
            return (
              <line
                key={`${star.id}-${next.id}`}
                x1={star.xPct}
                y1={star.yPct}
                x2={next.xPct}
                y2={next.yPct}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="0.35"
                strokeDasharray="1.2 1.2"
              />
            );
          })}
        </svg>

        {/* Catchable shooting star */}
        {meteorPos && (
          <button
            type="button"
            onClick={spawnMeteor}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl hover:scale-125 transition-transform cursor-pointer"
            style={{ left: `${meteorPos.x}%`, top: `${meteorPos.y}%` }}
            title="Bắt sao băng!"
          >
            🌠
          </button>
        )}

        {/* Pinned wish stars */}
        {state.starWishes.map((star) => (
          <button
            key={star.id}
            type="button"
            onClick={() => setSelectedStarId(star.id)}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
              selectedStarId === star.id ? 'scale-125 ring-2 ring-white/80' : 'hover:scale-110'
            }`}
            style={{ left: `${star.xPct}%`, top: `${star.yPct}%` }}
            title={star.text}
          >
            <span className="text-lg" style={{ color: star.color }}>
              ✦
            </span>
          </button>
        ))}

        {selectedStar && (
          <div className="absolute bottom-3 inset-x-3 sm:inset-x-5 z-10 rounded-2xl bg-black/55 border border-white/25 px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold">✦ “{selectedStar.text}”</div>
              <div className="text-[11px] opacity-75 tabular-nums">
                Treo ngày {selectedStar.createdAt}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                updateState((prev) => ({
                  ...prev,
                  starWishes: prev.starWishes.filter((x) => x.id !== selectedStar.id),
                }))
              }
              className="p-2 rounded-lg hover:bg-white/15 cursor-pointer shrink-0"
              aria-label="Xóa điều ước"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Add Wish Form */}
      <form onSubmit={handlePinWish} className="bakery-card rounded-3xl p-5 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={wishText}
          onChange={(e) => setWishText(e.target.value)}
          placeholder="Nhập điều ước gửi theo sao băng..."
          className="flex-1 h-11 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
        />
        <button
          type="submit"
          disabled={!wishText.trim()}
          className="h-11 px-5 rounded-xl bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Treo sao lên bầu trời</span>
        </button>
      </form>
    </div>
  );
};

/* ============================================================================
 * 6. QUẦY ĐÓNG HỘP QUÀ RIBBON & THIỆP TAY
 * ========================================================================== */
const BOX_COLORS = ['#fbcfe8', '#ddd6fe', '#bae6fd', '#fef08a', '#fed7aa'];
const RIBBON_COLORS = ['#ec4899', '#8b5cf6', '#ef4444', '#f59e0b', '#0ea5e9'];
const GIFT_ITEMS = ['🎂 Bánh kem dâu', '🧸 Gấu bông mềm', '🧴 Nước hoa hồng', '💐 Bó hoa tulip', '💍 Nhẫn sao băng', '🧋 Trà sữa trân châu'];

export const GiftBoxStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [to, setTo] = useState('Yuumi');
  const [boxColor, setBoxColor] = useState(BOX_COLORS[0]);
  const [ribbonColor, setRibbonColor] = useState(RIBBON_COLORS[0]);
  const [pattern, setPattern] = useState('Chấm bi');
  const [item, setItem] = useState(GIFT_ITEMS[0]);
  const [note, setNote] = useState('Món quà nhỏ mang cả bầu trời ngọt ngào dành tặng riêng bạn!');
  const [lidOpen, setLidOpen] = useState(false);

  const handleWrap = () => {
    const gift = {
      id: makeId('gift'),
      to: to.trim() || 'Yuumi',
      boxColor,
      pattern,
      ribbonColor,
      item,
      note: note.trim() || 'Chúc bạn luôn ngọt ngào!',
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, giftBoxes: [gift, ...prev.giftBoxes].slice(0, 16) }));
    onReward('Đóng gói hộp quà ribbon kèm thiệp tay', ['🎁', '🎀', '💖']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-5">
        <button
          type="button"
          onClick={() => setLidOpen((v) => !v)}
          className="relative w-48 h-48 flex flex-col items-center justify-end cursor-pointer group"
        >
          {/* Surprise popping out */}
          <div
            className={`text-4xl transition-all duration-300 ${
              lidOpen ? '-translate-y-4 opacity-100 scale-110' : 'translate-y-8 opacity-0 scale-75'
            }`}
          >
            {item.split(' ')[0]}
          </div>
          {/* Lid */}
          <div
            className={`w-44 h-9 rounded-t-2xl border-2 border-white shadow-md relative transition-transform duration-300 ${
              lidOpen ? '-translate-y-5 -rotate-6' : 'translate-y-0'
            }`}
            style={{ backgroundColor: boxColor }}
          >
            <div
              className="w-7 h-full mx-auto"
              style={{ backgroundColor: ribbonColor }}
            />
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-2xl">🎀</span>
          </div>
          {/* Base */}
          <div
            className="w-40 h-28 rounded-b-2xl border-2 border-white shadow-md relative flex items-center justify-center"
            style={{ backgroundColor: boxColor }}
          >
            <div
              className="w-6 h-full absolute inset-y-0 left-1/2 -translate-x-1/2"
              style={{ backgroundColor: ribbonColor }}
            />
            <span className="relative z-10 px-2.5 py-1 rounded-lg bg-white/90 text-[11px] font-bold tbgm-permanent-black">
              To: {to || 'Yuumi'}
            </span>
          </div>
        </button>

        <div className="text-xs text-[var(--tbgm-muted)]">
          Chạm vào hộp quà để mở/đóng nắp xem món quà bên trong ({pattern})
        </div>

        <button
          type="button"
          onClick={handleWrap}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Lưu hộp quà vào kệ</span>
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold">
              <span className="text-[var(--tbgm-muted)]">Người nhận quà</span>
              <input
                type="text"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
              />
            </label>
            <div className="space-y-1 text-xs font-semibold">
              <span className="text-[var(--tbgm-muted)]">Giấy gói</span>
              <div className="flex gap-1.5 pt-1 flex-wrap">
                {['Chấm bi', 'Kẻ caro', 'Trái tim', 'Hoa nhí'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPattern(p)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      pattern === p
                        ? 'bakery-btn-primary border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Màu hộp quà</div>
              <div className="flex gap-2">
                {BOX_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setBoxColor(hex)}
                    className={`w-9 h-9 rounded-full border-2 cursor-pointer ${
                      boxColor === hex ? 'border-rose-500 scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label="Chọn màu hộp"
                  />
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Màu ruy băng</div>
              <div className="flex gap-2">
                {RIBBON_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setRibbonColor(hex)}
                    className={`w-9 h-9 rounded-full border-2 cursor-pointer ${
                      ribbonColor === hex ? 'border-slate-900 dark:border-white scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label="Chọn màu ruy băng"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Món quà đặt bên trong</div>
            <div className="flex flex-wrap gap-2">
              {GIFT_ITEMS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setItem(g)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                    item === g
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Lời nhắn viết trên tấm thiệp tay..."
            className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
          />
        </div>

        {state.giftBoxes.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-3">
            <h4 className="font-display font-bold text-sm">
              Kệ hộp quà đã gói ({state.giftBoxes.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.giftBoxes.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl p-3 border border-black/10 tbgm-permanent-black flex items-center justify-between gap-2"
                  style={{ backgroundColor: g.boxColor }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      🎁 {g.item} → {g.to}
                    </div>
                    <div className="text-[11px] opacity-80 truncate">“{g.note}”</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        giftBoxes: prev.giftBoxes.filter((x) => x.id !== g.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-black/10 cursor-pointer"
                    aria-label="Xóa hộp quà"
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
 * 7. VƯỜN KÍNH NHỎ (PASTEL TERRARIUM & HOA PHA LÊ)
 * ========================================================================== */
const TERRARIUM_BASES = [
  { id: 'pink-moss', label: 'Rêu Hồng Phấn', hex: '#fbcfe8' },
  { id: 'mint-moss', label: 'Rêu Xanh Bạc Hà', hex: '#bbf7d0' },
  { id: 'star-sand', label: 'Cát Sao Tím', hex: '#ddd6fe' },
  { id: 'cream-pebble', label: 'Sỏi Kem Sữa', hex: '#fef3c7' },
];

const TERRARIUM_ITEMS = [
  '🍄 Nấm phát sáng',
  '🌸 Hoa anh đào',
  '🐰 Thỏ trắng mini',
  '✨ Đèn đom đóm',
  '🌷 Tulip pha lê',
  '🌈 Cầu vồng nhỏ',
  '💎 Đá thạch anh',
  '🦋 Bướm xanh',
];

export const TerrariumStudio: React.FC<EmpireStudioCommonProps> = ({
  state,
  updateState,
  onReward,
}) => {
  const [title, setTitle] = useState('Khu Rừng Mơ Nhỏ');
  const [vessel, setVessel] = useState<'dome' | 'orb' | 'heart'>('dome');
  const [base, setBase] = useState(TERRARIUM_BASES[0].hex);
  const [items, setItems] = useState<string[]>([
    '🍄 Nấm phát sáng',
    '🌸 Hoa anh đào',
    '🐰 Thỏ trắng mini',
    '✨ Đèn đom đóm',
  ]);

  const toggleItem = (it: string) => {
    setItems((prev) =>
      prev.includes(it) ? prev.filter((x) => x !== it) : [...prev, it].slice(0, 6)
    );
  };

  const handleSave = () => {
    const t = {
      id: makeId('terr'),
      title: title.trim() || 'Lọ Vườn Kính Pastel',
      vessel,
      base,
      items,
      createdAt: todayDateString(),
    };
    updateState((prev) => ({ ...prev, terrariums: [t, ...prev.terrariums].slice(0, 14) }));
    onReward('Hoàn thiện lọ vườn kính Pastel Terrarium', ['🌷', '🍄', '✨']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 flex flex-col items-center space-y-5">
        <div
          className={`relative w-56 h-56 border-4 border-sky-200/90 dark:border-sky-400/50 bg-gradient-to-b from-sky-50/80 via-white/75 to-pink-50/75 dark:from-sky-950/35 dark:via-slate-900/50 dark:to-pink-950/35 shadow-inner overflow-hidden flex flex-col justify-end ${
            vessel === 'orb'
              ? 'rounded-full'
              : vessel === 'heart'
                ? 'rounded-[3rem]'
                : 'rounded-t-full rounded-b-3xl'
          }`}
        >
          <div className="flex flex-wrap items-end justify-center gap-2 px-5 pb-2 z-10 text-3xl">
            {items.map((it) => (
              <span key={it} className="drop-shadow-xs">
                {it.split(' ')[0]}
              </span>
            ))}
          </div>
          <div
            className="h-16 w-full border-t-2 border-white/80 flex items-center justify-center text-xs font-bold tbgm-permanent-black"
            style={{ backgroundColor: base }}
          >
            {title || 'Pastel Terrarium'}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Đặt lên kệ cửa sổ</span>
        </button>
      </div>

      <div className="lg:col-span-7 space-y-5">
        <div className="bakery-card rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Đặt tên lọ vườn kính..."
              className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-sm"
            />
            <div className="flex gap-2">
              {[
                { id: 'dome' as const, label: 'Lọ Vòm' },
                { id: 'orb' as const, label: 'Cầu Pha Lê' },
                { id: 'heart' as const, label: 'Lọ Mây' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVessel(v.id)}
                  className={`flex-1 h-11 rounded-xl text-xs font-bold border cursor-pointer ${
                    vessel === v.id
                      ? 'bakery-btn-primary border-transparent'
                      : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Lớp nền tiểu cảnh</div>
            <div className="flex flex-wrap gap-2">
              {TERRARIUM_BASES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBase(b.hex)}
                  className={`h-9 px-3 rounded-xl text-xs font-bold border-2 cursor-pointer tbgm-permanent-black ${
                    base === b.hex ? 'border-rose-500' : 'border-white'
                  }`}
                  style={{ backgroundColor: b.hex }}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Tiểu cảnh trong lọ (chọn tối đa 6)
            </div>
            <div className="flex flex-wrap gap-2">
              {TERRARIUM_ITEMS.map((it) => {
                const active = items.includes(it);
                return (
                  <button
                    key={it}
                    type="button"
                    onClick={() => toggleItem(it)}
                    className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      active
                        ? 'bakery-btn-primary border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                    }`}
                  >
                    {it}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {state.terrariums.length > 0 && (
          <div className="bakery-card rounded-3xl p-5 space-y-3">
            <h4 className="font-display font-bold text-sm">
              Kệ cửa sổ vườn kính ({state.terrariums.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.terrariums.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl p-3 border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{t.title}</div>
                    <div className="text-base">{t.items.map((x) => x.split(' ')[0]).join(' ')}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        terrariums: prev.terrariums.filter((x) => x.id !== t.id),
                      }))
                    }
                    className="p-2 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
                    aria-label="Xóa vườn kính"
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
