import React, { useState } from 'react';
import {
  Bookmark,
  Flame,
  Gift,
  Heart,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  CHOC_BASES,
  CHOC_MOLDS,
  CHOC_TOPPINGS,
  CHOCOLATE_142_FLAVORS,
  CHOCOLATE_142_FORTUNES,
  FESTIVAL_SEASONS,
} from '../../data/seasonalFestivalData';
import { bakeryAudio } from '../../utils/helpers';
import {
  fireChocolate142Effect,
  fireFestivalFireworkEffect,
} from '../../utils/seasonalEffects';
import type {
  CraftedChocolateBox,
  ReleasedLantern,
  SavedChocolateFortune,
  SweetViewProps,
} from './sweetCornerStore';

/* =========================================================================
   1. Bốc Quẻ Socola 14/2 (Valentine Chocolate Fortune)
   ========================================================================= */
export const ChocolateFortune142View: React.FC<SweetViewProps> = ({
  data,
  updateData,
  onReward,
}) => {
  const [selectedFlavorId, setSelectedFlavorId] = useState(CHOCOLATE_142_FLAVORS[0].id);
  const [unwrapping, setUnwrapping] = useState(false);
  const [current, setCurrent] = useState<SavedChocolateFortune | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const flavor =
    CHOCOLATE_142_FLAVORS.find((f) => f.id === selectedFlavorId) ||
    CHOCOLATE_142_FLAVORS[0];

  const handleDrawFortune = () => {
    if (unwrapping) return;
    setUnwrapping(true);
    setSavedFlag(false);
    bakeryAudio.playChime(987.77);

    window.setTimeout(() => {
      const picked =
        CHOCOLATE_142_FORTUNES[
          Math.floor(Math.random() * CHOCOLATE_142_FORTUNES.length)
        ];
      const nextFortune: SavedChocolateFortune = {
        id: `c142-${Date.now()}`,
        flavorName: flavor.name,
        flavorEmoji: flavor.emoji,
        title: picked.title,
        message: picked.message,
        dateTip: picked.dateTip,
        sweetRate: picked.sweetRate,
        createdAt: new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setCurrent(nextFortune);
      setUnwrapping(false);
      bakeryAudio.playSparkleMagicChime();
      fireChocolate142Effect();
      onReward(
        160,
        15,
        `🍫 Bốc quẻ ${flavor.name} 14/2: ${picked.title} (${picked.sweetRate}% ngọt)!`
      );
    }, 380);
  };

  const handleSave = () => {
    if (!current || savedFlag) return;
    updateData((prev) => ({
      ...prev,
      chocolateFortunes: [current, ...prev.chocolateFortunes].slice(0, 30),
    }));
    setSavedFlag(true);
    bakeryAudio.playChime(1174.66);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-5 border-2 border-rose-200/90">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 border border-rose-300 text-[11px] font-extrabold tbgm-permanent-black">
            <span>💝 VALENTINE 14/2</span>
            <span>·</span>
            <span>HỘP QUÀ SOCOLA BÍ MẬT</span>
          </div>
          <h2 className="font-display font-bold text-xl">
            Chọn viên Socola &amp; Bốc Quẻ Ngọt Ngào 14/2
          </h2>
          <p className="text-sm text-[var(--tbgm-muted)]">
            Mỗi viên socola bọc giấy bạc ánh kim ẩn giấu một lời nhắn nhủ lãng mạn ngẫu nhiên dành riêng cho ngày 14/2.
          </p>
        </div>

        {/* 6 Chocolate Truffle Flavors */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {CHOCOLATE_142_FLAVORS.map((fl) => {
            const active = fl.id === selectedFlavorId;
            return (
              <button
                key={fl.id}
                type="button"
                onClick={() => setSelectedFlavorId(fl.id)}
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  active
                    ? 'border-rose-500 bg-rose-50 shadow-sm scale-[1.01]'
                    : 'border-[var(--tbgm-border)] bg-white/75 hover:border-rose-300'
                }`}
              >
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 border border-white shadow-xs"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${fl.swirlHex}, ${fl.shellHex})`,
                  }}
                >
                  {fl.emoji}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold tbgm-permanent-black truncate">
                    {fl.name}
                  </div>
                  <div className="text-[10px] font-semibold text-rose-600 truncate">
                    {fl.vibeTag}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Unwrap Chocolate Stage */}
        <div className="rounded-3xl bg-gradient-to-br from-rose-100/90 via-pink-50/90 to-amber-50/85 border-2 border-rose-200 p-6 flex flex-col items-center justify-center min-h-[280px] text-center gap-4 relative overflow-hidden">
          <button
            type="button"
            onClick={handleDrawFortune}
            disabled={unwrapping}
            className="group flex flex-col items-center justify-center gap-3 cursor-pointer focus:outline-none"
          >
            <svg
              viewBox="0 0 180 130"
              className={`w-44 h-32 transition-transform duration-300 ${
                unwrapping ? 'scale-110 rotate-3' : 'group-hover:scale-105'
              }`}
              aria-hidden="true"
            >
              {/* Velvet Heart Box Base */}
              <ellipse cx="90" cy="108" rx="64" ry="12" fill="rgba(190,24,93,0.16)" />
              {/* Foil wrapper crinkle */}
              <path
                d="M42 78 Q90 112 138 78 L148 94 Q90 120 32 94 Z"
                fill={flavor.foilHex}
                opacity="0.9"
              />
              {/* Truffle Sphere */}
              <circle
                cx="90"
                cy="62"
                r="36"
                fill={flavor.shellHex}
                stroke={flavor.foilHex}
                strokeWidth="3"
              />
              {/* Drizzle Swirl */}
              <path
                d="M62 56 Q78 40 94 58 T118 54"
                fill="none"
                stroke={flavor.swirlHex}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M66 72 Q86 58 106 72"
                fill="none"
                stroke={flavor.swirlHex}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Heart topper */}
              <text x="90" y="32" textAnchor="middle" fontSize="22">
                💝
              </text>
            </svg>

            <span className="px-5 py-2.5 rounded-full bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-md">
              <Sparkles className="w-4 h-4" />
              <span>
                {unwrapping
                  ? 'Đang bóc giấy bạc vàng...'
                  : current
                    ? 'Bốc viên Socola khác'
                    : 'Chạm để Bốc Quẻ Socola 14/2'}
              </span>
            </span>
          </button>

          {current && (
            <div className="w-full max-w-md rounded-2xl bg-white/95 border-2 border-rose-300 p-4 text-left space-y-2.5 shadow-md">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-600">
                  <span>{current.flavorEmoji}</span>
                  <span>{current.title}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-[11px] font-extrabold text-rose-700">
                  💖 {current.sweetRate}% Ngọt
                </span>
              </div>
              <p className="text-sm font-semibold leading-relaxed tbgm-permanent-black">
                “{current.message}”
              </p>
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800">
                💌 Gợi ý 14/2: {current.dateTip}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-semibold text-zinc-500">
                  {current.flavorName} · {current.createdAt}
                </span>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={savedFlag}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-55 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{savedFlag ? 'Đã lưu sổ' : 'Lưu Quẻ'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Saved 14/2 Chocolate Fortunes */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <span>Sổ Quẻ Socola 14/2 ({data.chocolateFortunes.length})</span>
          </h3>
          {data.chocolateFortunes.length > 0 && (
            <button
              type="button"
              onClick={() => updateData((prev) => ({ ...prev, chocolateFortunes: [] }))}
              className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xoá hết</span>
            </button>
          )}
        </div>

        {data.chocolateFortunes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-8 text-center text-sm text-[var(--tbgm-muted)]">
            Bốc một viên Socola 14/2 rồi bấm <strong>Lưu Quẻ</strong> để giữ lại những lời nhắn ngọt ngào nhất nhé! 🍫
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {data.chocolateFortunes.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl border border-rose-200 bg-white/85 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-rose-700">
                  <span>
                    {item.flavorEmoji} {item.title}
                  </span>
                  <span>{item.sweetRate}% 💖</span>
                </div>
                <p className="text-xs leading-relaxed tbgm-permanent-black">
                  “{item.message}”
                </p>
                <div className="text-[10px] font-semibold text-zinc-500">
                  {item.flavorName} · {item.createdAt}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   2. Quảng Trường Lễ Hội & Phóng Đèn Hoa Đăng
   ========================================================================= */
export const FestivalLanternView: React.FC<SweetViewProps> = ({
  data,
  updateData,
  onReward,
}) => {
  const [seasonId, setSeasonId] = useState(FESTIVAL_SEASONS[0].id);
  const [wishText, setWishText] = useState('');
  const [fireworkSparks, setFireworkSparks] = useState<
    Array<{ id: number; x: number; y: number; emoji: string }>
  >([]);

  const season =
    FESTIVAL_SEASONS.find((s) => s.id === seasonId) || FESTIVAL_SEASONS[0];

  const handleReleaseLantern = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWish =
      wishText.trim() || 'Chúc Tiệm Bánh Giấc Mơ luôn rực rỡ và bình an!';
    const colorHex =
      season.lanternColors[
        Math.floor(Math.random() * season.lanternColors.length)
      ];
    const entry: ReleasedLantern = {
      id: `lan-${Date.now()}`,
      seasonId: season.id,
      wish: cleanWish,
      colorHex,
      xPct: 10 + Math.round(Math.random() * 78),
      yPct: 12 + Math.round(Math.random() * 52),
      createdAt: new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    updateData((prev) => ({
      ...prev,
      festivalLanterns: [entry, ...prev.festivalLanterns].slice(0, 28),
    }));
    setWishText('');
    bakeryAudio.playSparkleMagicChime();
    fireFestivalFireworkEffect({ x: entry.xPct / 100, y: 0.4 });
    onReward(180, 18, `🏮 Đã thả đèn hoa đăng lên bầu trời ${season.name}!`);
  };

  const handleSkyFirework = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width));
    const relY = Math.max(0.1, Math.min(0.8, (e.clientY - rect.top) / rect.height));
    const id = Date.now();
    const sparkEmojis = ['🎆', '✨', '🌸', '🎇', '💫'];
    setFireworkSparks((prev) => [
      ...prev.slice(-6),
      {
        id,
        x: Math.round(relX * 100),
        y: Math.round(relY * 100),
        emoji: sparkEmojis[Math.floor(Math.random() * sparkEmojis.length)],
      },
    ]);
    bakeryAudio.playChime(1046.5);
    fireFestivalFireworkEffect({ x: relX, y: Math.min(0.65, relY) });
  };

  return (
    <div className="space-y-6">
      <div className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-xl">
              {season.emoji} {season.name}
            </h2>
            <p className="text-sm text-[var(--tbgm-muted)]">{season.desc}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FESTIVAL_SEASONS.map((s) => {
              const active = s.id === seasonId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSeasonId(s.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'bg-white/85 border-[var(--tbgm-border)] hover:border-rose-300'
                  }`}
                >
                  {s.emoji} {s.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Night Festival Sky */}
        <div
          onClick={handleSkyFirework}
          className="relative h-72 sm:h-80 rounded-3xl overflow-hidden border-2 border-amber-300/60 cursor-crosshair select-none shadow-lg"
          style={{ background: season.skyGradient }}
          title="Chạm lên bầu trời để bắn pháo hoa lễ hội!"
        >
          {/* Decorative Moon & Stars */}
          <div className="absolute top-5 right-7 w-12 h-12 rounded-full bg-amber-100/90 shadow-[0_0_28px_rgba(254,240,138,0.85)] pointer-events-none" />
          <div className="absolute top-4 left-5 px-3 py-1 rounded-full bg-black/45 border border-white/20 text-[11px] font-bold text-white pointer-events-none">
            ✨ Chạm bầu trời đêm để bắn pháo hoa · Đang bay: {data.festivalLanterns.length} đèn
          </div>

          {data.festivalLanterns.slice(0, 18).map((lan) => (
            <div
              key={lan.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none animate-pulse"
              style={{ left: `${lan.xPct}%`, top: `${lan.yPct}%` }}
            >
              <div
                className="w-7 h-9 rounded-t-xl rounded-b-md border border-amber-200/90 flex items-center justify-center text-xs shadow-lg"
                style={{
                  background: `linear-gradient(180deg, ${lan.colorHex}, #fde68a)`,
                  boxShadow: `0 0 18px ${lan.colorHex}`,
                }}
              >
                🏮
              </div>
            </div>
          ))}

          {fireworkSparks.map((sp) => (
            <div
              key={sp.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl pointer-events-none animate-ping"
              style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
            >
              {sp.emoji}
            </div>
          ))}
        </div>

        <form onSubmit={handleReleaseLantern} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={wishText}
            onChange={(e) => setWishText(e.target.value)}
            maxLength={120}
            placeholder="Viết điều ước gửi lên đèn hoa đăng đêm hội..."
            className="flex-1 h-11 px-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
          />
          <button
            type="submit"
            className="h-11 px-5 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>Thả Đèn Hoa Đăng</span>
          </button>
        </form>
      </div>

      {data.festivalLanterns.length > 0 && (
        <div className="bakery-card rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base">
              🏮 Nhật Ký Đèn Hoa Đăng Đã Thả ({data.festivalLanterns.length})
            </h3>
            <button
              type="button"
              onClick={() => updateData((prev) => ({ ...prev, festivalLanterns: [] }))}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Xoá lịch sử đèn
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {data.festivalLanterns.slice(0, 12).map((lan) => (
              <div
                key={lan.id}
                className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 space-y-1"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-3 h-3 rounded-full inline-block"
                      style={{ backgroundColor: lan.colorHex }}
                    />
                    <span>Đèn Hoa Đăng</span>
                  </span>
                  <span className="text-[10px] text-zinc-500">{lan.createdAt}</span>
                </div>
                <p className="text-xs tbgm-permanent-black font-semibold">“{lan.wish}”</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   3. Xưởng Socola Nghệ Thuật & Thác Fondue
   ========================================================================= */
export const ChocolateAtelierView: React.FC<SweetViewProps> = ({
  data,
  updateData,
  onReward,
}) => {
  const { characters } = useBakery();
  const [baseId, setBaseId] = useState(CHOC_BASES[2].id);
  const [moldId, setMoldId] = useState(CHOC_MOLDS[0].id);
  const [toppingId, setToppingId] = useState(CHOC_TOPPINGS[0].id);
  const [recipientName, setRecipientName] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [fondueDips, setFondueDips] = useState(0);
  const [dippingAnim, setDippingAnim] = useState(false);

  const base = CHOC_BASES.find((b) => b.id === baseId) || CHOC_BASES[0];
  const mold = CHOC_MOLDS.find((m) => m.id === moldId) || CHOC_MOLDS[0];
  const topping = CHOC_TOPPINGS.find((t) => t.id === toppingId) || CHOC_TOPPINGS[0];

  const handleDipFondue = () => {
    setDippingAnim(true);
    setFondueDips((v) => v + 1);
    bakeryAudio.playChime(880);
    fireChocolate142Effect();
    window.setTimeout(() => setDippingAnim(false), 320);
    if ((fondueDips + 1) % 3 === 0) {
      onReward(130, 12, '🍓 Đã nhúng dâu tây qua thác Socola Fondue thơm lừng!');
    }
  };

  const handleCraftBox = (e: React.FormEvent) => {
    e.preventDefault();
    const box: CraftedChocolateBox = {
      id: `cbox-${Date.now()}`,
      baseName: base.name,
      moldName: mold.name,
      toppingName: topping.name,
      baseColor: base.color,
      recipientName: recipientName.trim() || 'Người thương giấu tên',
      note: giftNote.trim() || 'Chúc bạn một ngày ngọt ngào như viên socola mới đổ khuôn!',
      createdAt: new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    updateData((prev) => ({
      ...prev,
      craftedChocolates: [box, ...prev.craftedChocolates].slice(0, 24),
    }));
    setGiftNote('');
    bakeryAudio.playSparkleMagicChime();
    fireChocolate142Effect();
    onReward(200, 20, `🍫 Đã gói hộp Socola ${base.name} gửi tới ${box.recipientName}!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bakery-card rounded-3xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl">
            🍫 Xưởng Đổ Khuôn Socola &amp; Nhúng Fondue
          </h2>
          <p className="text-sm text-[var(--tbgm-muted)]">
            Chọn cacao nền, khuôn nghệ thuật và topping sang trọng rồi gói thành hộp quà tặng nhân vật.
          </p>
        </div>

        {/* Step 1: Base */}
        <div className="space-y-1.5">
          <div className="text-xs font-extrabold">1. Chọn dòng Cacao nền:</div>
          <div className="flex flex-wrap gap-2">
            {CHOC_BASES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBaseId(b.id)}
                className={`px-3 py-1.5 rounded-2xl text-xs font-bold border-2 cursor-pointer inline-flex items-center gap-1.5 ${
                  b.id === baseId
                    ? 'border-rose-500 bg-rose-50 text-rose-700'
                    : 'border-[var(--tbgm-border)] bg-white/80'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/15"
                  style={{ backgroundColor: b.color }}
                />
                <span>{b.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2 & 3: Mold + Topping */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold">2. Chọn khuôn Socola:</div>
            <div className="grid grid-cols-2 gap-2">
              {CHOC_MOLDS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMoldId(m.id)}
                  className={`p-2 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                    m.id === moldId
                      ? 'border-rose-500 bg-rose-50 text-rose-700'
                      : 'border-[var(--tbgm-border)] bg-white/80'
                  }`}
                >
                  {m.emoji} {m.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-extrabold">3. Rắc Topping hoàn thiện:</div>
            <div className="grid grid-cols-2 gap-2">
              {CHOC_TOPPINGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setToppingId(t.id)}
                  className={`p-2 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                    t.id === toppingId
                      ? 'border-rose-500 bg-rose-50 text-rose-700'
                      : 'border-[var(--tbgm-border)] bg-white/80'
                  }`}
                >
                  {t.emoji} {t.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview + Interactive Fondue Fountain */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-rose-50 p-4 flex flex-col items-center justify-center text-center gap-2">
            <div
              className="w-20 h-20 rounded-3xl border-4 border-white shadow-lg flex items-center justify-center text-4xl"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${base.highlight}, ${base.color})`,
              }}
            >
              {mold.emoji}
            </div>
            <div className="text-xs font-extrabold tbgm-permanent-black">
              {mold.name} · {base.name}
            </div>
            <div className="text-[11px] font-semibold text-rose-600">
              Phủ {topping.emoji} {topping.name}
            </div>
          </div>

          <button
            type="button"
            onClick={handleDipFondue}
            className={`rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-900 to-rose-950 p-4 text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-transform ${
              dippingAnim ? 'scale-95' : 'hover:scale-[1.02]'
            } tbgm-permanent-white text-white shadow-md`}
          >
            <div className="text-3xl">{dippingAnim ? '🍓🍫' : '🫕'}</div>
            <div className="text-xs font-extrabold">Nhúng Thác Fondue Dâu</div>
            <div className="text-[11px] opacity-85">Đã nhúng: {fondueDips} lần</div>
          </button>
        </div>

        <form onSubmit={handleCraftBox} className="space-y-3 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold mb-1">Người nhận hộp Socola:</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                list="choc-recipient-list"
                placeholder="Nhập tên hoặc chọn nhân vật..."
                className="w-full h-10 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/90 text-xs"
              />
              <datalist id="choc-recipient-list">
                {characters.slice(0, 30).map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Lời nhắn kèm hộp:</label>
              <input
                type="text"
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Lời chúc ngọt ngào..."
                className="w-full h-10 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/90 text-xs"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Gift className="w-4 h-4" />
            <span>Đổ Khuôn &amp; Gói Hộp Quà Socola</span>
          </button>
        </form>
      </div>

      {/* Crafted Chocolate Gallery */}
      <div className="lg:col-span-5 bakery-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-600" />
            <span>Tủ Trưng Bày Socola ({data.craftedChocolates.length})</span>
          </h3>
          {data.craftedChocolates.length > 0 && (
            <button
              type="button"
              onClick={() => updateData((prev) => ({ ...prev, craftedChocolates: [] }))}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Xoá tủ
            </button>
          )}
        </div>

        {data.craftedChocolates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-8 text-center text-sm text-[var(--tbgm-muted)]">
            Chưa có hộp socola thủ công nào. Hãy tự tay đổ khuôn một hộp bên trái nhé! 🍫
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {data.craftedChocolates.map((box) => (
              <div
                key={box.id}
                className="p-3.5 rounded-2xl border border-amber-200 bg-white/85 flex items-start gap-3"
              >
                <div
                  className="w-10 h-10 rounded-xl shrink-0 border border-white shadow-xs"
                  style={{ backgroundColor: box.baseColor }}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold tbgm-permanent-black">
                    <span className="truncate">Gửi: {box.recipientName}</span>
                    <span className="text-[10px] text-zinc-500">{box.createdAt}</span>
                  </div>
                  <div className="text-[11px] font-bold text-amber-800">
                    {box.moldName} · {box.baseName} · {box.toppingName}
                  </div>
                  <p className="text-xs text-zinc-600 italic">“{box.note}”</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
