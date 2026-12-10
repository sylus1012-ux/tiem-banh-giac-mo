import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock3,
  Gift,
  History,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  LUCKY_GIFT_BOX_OPTIONS,
  LUCKY_GIFT_DROP_RATES,
  type LuckyGiftBoxOption,
} from '../data/luckyGiftShopData';
import { getLocalDateKey, getMidnightCountdownLabel } from '../data/entertainmentData';
import type {
  CandyTier,
  InventoryItem,
  KonpeitoTier,
  LuckyGiftDropResult,
  StarTier,
} from '../types';
import {
  CANDY_TIER_META,
  CANDY_TIERS,
  CandyIcon,
  KONPEITO_TIER_META,
  KonpeitoIcon,
  STAR_TIER_META,
  STAR_TIERS,
  StarIcon,
} from './KonpeitoIcon';

const RARITY_BADGE_MAP: Record<
  InventoryItem['rarity'],
  { label: string; badgeClass: string }
> = {
  Thường: {
    label: '★ Thường',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  Hiếm: {
    label: '★★ Hiếm',
    badgeClass: 'bg-pink-100 text-pink-900 border-pink-300',
  },
  'Sử Thi': {
    label: '★★★ Sử Thi',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  'Huyền Thoại': {
    label: '✦ Huyền Thoại',
    badgeClass: 'bg-violet-100 text-violet-900 border-violet-300',
  },
};

const MysteryGiftBoxArt: React.FC<{
  box: LuckyGiftBoxOption;
  shaking?: boolean;
}> = ({ box, shaking = false }) => (
  <div
    className={`relative w-20 h-20 mx-auto flex items-center justify-center ${
      shaking ? 'animate-tbgm-lucky-box-wobble' : ''
    }`}
  >
    <svg
      width="76"
      height="76"
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      style={{ filter: `drop-shadow(0 6px 14px ${box.glowColor})` }}
    >
      {/* Box base */}
      <rect
        x="14"
        y="34"
        width="52"
        height="34"
        rx="8"
        fill="#ffffff"
        stroke={box.ribbonColor}
        strokeWidth="2.4"
      />
      {/* Box lid */}
      <rect
        x="10"
        y="24"
        width="60"
        height="13"
        rx="6"
        fill="#fff5fa"
        stroke={box.ribbonColor}
        strokeWidth="2.4"
      />
      {/* Vertical ribbon */}
      <rect x="35" y="24" width="10" height="44" rx="2" fill={box.ribbonColor} />
      {/* Ribbon bow loops */}
      <path
        d="M40 24C34 15 24 14 23 20C22 25 32 26 40 24Z"
        fill={box.ribbonColor}
        opacity="0.9"
      />
      <path
        d="M40 24C46 15 56 14 57 20C58 25 48 26 40 24Z"
        fill={box.ribbonColor}
        opacity="0.9"
      />
      <circle cx="40" cy="24" r="4.5" fill="#fde047" stroke={box.ribbonColor} strokeWidth="1.5" />
      {/* Sparkle glints */}
      <path d="M16 14L17.5 18L21.5 19.5L17.5 21L16 25L14.5 21L10.5 19.5L14.5 18L16 14Z" fill="#fde047" />
      <path d="M64 12L65.2 15.2L68.4 16.4L65.2 17.6L64 20.8L62.8 17.6L59.6 16.4L62.8 15.2L64 12Z" fill="#a78bfa" />
    </svg>
  </div>
);

export const LuckyGiftShopModal: React.FC = () => {
  const {
    entertainment,
    activeUserAccount,
    setRoute,
    setActiveEntertainmentLocation,
    setLuckyGiftModalOpen,
    hasUnclaimedDailyLuckyGift,
    claimDailyLuckyGift,
    toggleSparkleMagic,
    castSparkleMagicBurst,
  } = useBakery();

  const [openingBoxIdx, setOpeningBoxIdx] = useState<number | null>(null);
  const [revealedDrop, setRevealedDrop] = useState<LuckyGiftDropResult | null>(null);
  const [magicImageBroken, setMagicImageBroken] = useState(false);
  const [tick, setTick] = useState(() => Date.now());
  const openTimerRef = useRef<number | null>(null);

  const todayKey = getLocalDateKey(new Date(tick));
  const sparkleEnabled = entertainment.sparkleMagicEnabled !== false;

  useEffect(() => {
    const id = window.setInterval(() => setTick(Date.now()), 1000);
    return () => {
      window.clearInterval(id);
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLuckyGiftModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setLuckyGiftModalOpen]);

  const activeDropToShow: LuckyGiftDropResult | null = useMemo(() => {
    if (revealedDrop) return revealedDrop;
    if (!hasUnclaimedDailyLuckyGift && entertainment.luckyGiftLastReward?.claimedDate === todayKey) {
      return entertainment.luckyGiftLastReward;
    }
    return null;
  }, [revealedDrop, hasUnclaimedDailyLuckyGift, entertainment.luckyGiftLastReward, todayKey]);

  useEffect(() => {
    setMagicImageBroken(false);
  }, [activeDropToShow?.id]);

  const handlePickGiftBox = (boxIndex: number) => {
    if (!hasUnclaimedDailyLuckyGift || openingBoxIdx !== null) return;
    setOpeningBoxIdx(boxIndex);
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);

    openTimerRef.current = window.setTimeout(() => {
      const drop = claimDailyLuckyGift(boxIndex);
      setOpeningBoxIdx(null);
      if (drop) {
        setRevealedDrop(drop);
      }
    }, 620);
  };

  const handleCastSparkleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / Math.max(1, window.innerWidth);
    const oy = (rect.top + rect.height / 2) / Math.max(1, window.innerHeight);
    castSparkleMagicBurst({ x: ox, y: oy }, 'Phép Thuật Lấp Lánh ✨');
  };

  const recentHistory = (entertainment.luckyGiftHistory || []).slice(0, 8);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-purple-950/38 backdrop-blur-sm tbgm-surface-keep-colors overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Tiệm Quà May Mắn mỗi ngày"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setLuckyGiftModalOpen(false);
        }
      }}
    >
      <div className="relative w-full max-w-2xl my-auto max-h-[92dvh] flex flex-col rounded-3xl border border-white/90 bg-gradient-to-br from-[#fff9fd]/96 via-[#faf5ff]/96 to-[#f0f9ff]/96 text-[#2e1e4b] shadow-[0_24px_64px_rgba(91,33,182,0.28)] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-purple-200/75 bg-white/65 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 via-purple-500 to-amber-400 text-white flex items-center justify-center shadow-md shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#2e1e4b] truncate">
                Tiệm Quà May Mắn
              </h2>
              <p className="text-xs text-[#6d28d9] font-medium truncate">
                {activeUserAccount
                  ? `Quà đăng nhập mỗi ngày cho ${activeUserAccount.displayName}`
                  : 'Quà đăng nhập bất ngờ mỗi ngày'}
                {' · '}
                {hasUnclaimedDailyLuckyGift ? 'Chưa mở hôm nay' : 'Đã nhận hôm nay'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLuckyGiftModalOpen(false)}
            aria-label="Đóng Tiệm Quà May Mắn"
            className="min-w-[44px] min-h-[44px] rounded-full bg-white hover:bg-purple-50 border border-purple-200 text-[#3b1d68] inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Interactive Sparkle Magic Control Bar */}
          <div className="p-3.5 rounded-2xl bg-white/80 border border-purple-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-100 via-pink-100 to-purple-100 border border-purple-200 flex items-center justify-center text-[#6d28d9] shrink-0">
                <Wand2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-[#2e1e4b]">
                  Phép thuật lấp lánh
                </div>
                <div className="text-[11px] text-[#5b21b6]/80">
                  {sparkleEnabled
                    ? 'Đang bật — random 14 hiệu ứng ngọt ngào khi tung phép & chạm'
                    : 'Đang tắt hào quang lấp lánh nền'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCastSparkleClick}
                className="min-h-[40px] px-3.5 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap transition-transform active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Tung Phép Thuật</span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={sparkleEnabled}
                aria-label="Bật hoặc tắt hiệu ứng Phép thuật lấp lánh nền"
                onClick={() => toggleSparkleMagic()}
                className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  sparkleEnabled
                    ? 'bg-purple-100 border-purple-300 text-[#4c1d95]'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {sparkleEnabled ? 'Đang bật' : 'Đang tắt'}
              </button>
            </div>
          </div>

          {/* Shortcut to Kawaii Pastel Gacha & Lucky Gift Box Pavilion */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#fff0f7] via-[#f5f3ff] to-[#ecfeff] border-2 border-pink-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 via-rose-400 to-violet-400 text-white flex items-center justify-center text-lg shadow-xs shrink-0">
                🎁
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-[#2e1e4b]">
                  Sảnh Gacha &amp; Hộp Quà May Mắn Kawaii Pastel
                </div>
                <div className="text-[11px] text-[#6d28d9]/85">
                  Dùng Xu tích lũy quay 57 Linh Thú độc quyền, Nội thất pastel, Vật phẩm hiếm &amp; Phụ kiện
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setLuckyGiftModalOpen(false);
                setActiveEntertainmentLocation('gacha-hop-qua-may-man');
                setRoute('entertainment');
              }}
              className="min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap transition-transform active:scale-95"
            >
              <Gift className="w-3.5 h-3.5 shrink-0" />
              <span>Mở Sảnh Gacha &amp; Hộp Quà</span>
            </button>
          </div>

          {/* Primary Daily Draw Stage OR Revealed Reward Showcase */}
          {hasUnclaimedDailyLuckyGift && !revealedDrop ? (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base sm:text-lg text-[#2e1e4b]">
                  Chọn 1 trong 3 Hộp Quà May Mắn hôm nay
                </h3>
                <span className="text-xs font-semibold text-[#6d28d9]">
                  1 lượt miễn phí mỗi ngày
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {LUCKY_GIFT_BOX_OPTIONS.map((box) => {
                  const isOpening = openingBoxIdx === box.index;
                  const isOtherDimmed = openingBoxIdx !== null && !isOpening;
                  return (
                    <button
                      key={box.id}
                      type="button"
                      disabled={openingBoxIdx !== null}
                      onClick={() => handlePickGiftBox(box.index)}
                      className={`group relative rounded-2xl p-4 border bg-gradient-to-br ${box.boxGradient} ${box.borderColor} text-center transition-all cursor-pointer shadow-sm hover:-translate-y-0.5 hover:shadow-md disabled:cursor-wait ${
                        isOtherDimmed ? 'opacity-55 scale-[0.98]' : ''
                      } ${isOpening ? 'ring-2 ring-purple-400 shadow-lg' : ''}`}
                    >
                      <MysteryGiftBoxArt box={box} shaking={isOpening} />
                      <div className="mt-2 font-display font-bold text-sm text-[#2e1e4b]">
                        {box.name}
                      </div>
                      <div className="text-[11px] text-[#5b21b6]/80 mt-0.5 leading-snug">
                        {box.subtitle}
                      </div>
                      <div className="mt-3 inline-flex items-center justify-center min-h-[36px] px-4 rounded-xl bg-white/90 group-hover:bg-white border border-purple-200 text-xs font-bold text-[#4c1d95] shadow-xs whitespace-nowrap">
                        {isOpening ? 'Đang mở phép thuật...' : 'Mở hộp quà này'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : activeDropToShow ? (
            <section className="animate-tbgm-lucky-reveal rounded-3xl p-5 border border-purple-200/90 bg-gradient-to-br from-white/95 via-purple-50/75 to-pink-50/85 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#6d28d9]">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Phần quà may mắn hôm nay ({activeDropToShow.boxName})</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                    RARITY_BADGE_MAP[activeDropToShow.rarity].badgeClass
                  }`}
                >
                  {RARITY_BADGE_MAP[activeDropToShow.rarity].label}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Visual showcase */}
                {activeDropToShow.rewardType === 'magic_item' && activeDropToShow.magicItem ? (
                  <div
                    className="w-28 h-28 rounded-2xl border border-purple-200/90 flex items-center justify-center p-2 shrink-0 shadow-sm overflow-hidden"
                    style={{ backgroundColor: activeDropToShow.magicItem.accentTint || '#f3e8ff' }}
                  >
                    {!magicImageBroken ? (
                      <img
                        src={activeDropToShow.magicItem.image}
                        alt={activeDropToShow.magicItem.name}
                        referrerPolicy="no-referrer"
                        onError={() => setMagicImageBroken(true)}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-4xl" aria-hidden="true">
                        🪄
                      </span>
                    )}
                  </div>
                ) : activeDropToShow.rewardType === 'star' ? (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 border border-amber-300/80 flex items-center justify-center shrink-0 shadow-sm">
                    <StarIcon size="lg" tier="S+" />
                  </div>
                ) : activeDropToShow.rewardType === 'candy' ? (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-pink-100 to-fuchsia-100 border border-fuchsia-300/80 flex items-center justify-center shrink-0 shadow-sm">
                    <CandyIcon size="lg" tier="S+" />
                  </div>
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-rose-100 to-purple-100 border border-pink-300/80 flex items-center justify-center shrink-0 shadow-sm">
                    <KonpeitoIcon size="lg" tier="S+" />
                  </div>
                )}

                <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                  <h3 className="font-display font-bold text-lg sm:text-xl text-[#2e1e4b]">
                    {activeDropToShow.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5b21b6]/85 leading-relaxed">
                    {activeDropToShow.magicItem
                      ? activeDropToShow.magicItem.magicEffect
                      : activeDropToShow.subtitle}
                  </p>
                  <div className="text-xs font-semibold text-[#4c1d95] font-mono-num">
                    Đã cộng thẳng vào tài khoản · +{activeDropToShow.expGained} EXP
                    {activeDropToShow.magicItem
                      ? ` · Nguồn: ${activeDropToShow.magicItem.origin}`
                      : ''}
                  </div>
                </div>
              </div>

              {/* Tier Breakdown for Currency Rewards */}
              {activeDropToShow.dreamDrops && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(Object.entries(activeDropToShow.dreamDrops) as Array<[KonpeitoTier, number]>)
                    .filter(([, amt]) => (amt || 0) > 0)
                    .map(([tier, amt]) => (
                      <span
                        key={tier}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/90 border border-pink-200 text-xs font-bold text-[#2e1e4b] font-mono-num"
                      >
                        <KonpeitoIcon size="xs" tier={tier} />
                        <span>
                          {KONPEITO_TIER_META[tier].shortLabel}: +{amt}
                        </span>
                      </span>
                    ))}
                </div>
              )}

              {activeDropToShow.candyDrops && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {CANDY_TIERS.filter((t) => (activeDropToShow.candyDrops?.[t] || 0) > 0).map(
                    (tier: CandyTier) => (
                      <span
                        key={tier}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/90 border border-fuchsia-200 text-xs font-bold text-[#2e1e4b] font-mono-num"
                      >
                        <CandyIcon size="xs" tier={tier} />
                        <span>
                          {CANDY_TIER_META[tier].shortLabel}: +{activeDropToShow.candyDrops?.[tier]}
                        </span>
                      </span>
                    )
                  )}
                </div>
              )}

              {activeDropToShow.starDrops && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {STAR_TIERS.filter((t) => (activeDropToShow.starDrops?.[t] || 0) > 0).map(
                    (tier: StarTier) => (
                      <span
                        key={tier}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/90 border border-amber-200 text-xs font-bold text-[#2e1e4b] font-mono-num"
                      >
                        <StarIcon size="xs" tier={tier} />
                        <span>
                          {STAR_TIER_META[tier].shortLabel}: +{activeDropToShow.starDrops?.[tier]}
                        </span>
                      </span>
                    )
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-purple-200/70 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5b21b6]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock3 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Lượt quà mới lúc 00:00 · Còn{' '}
                    <strong className="font-mono-num text-[#2e1e4b]">
                      {getMidnightCountdownLabel(tick)}
                    </strong>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleCastSparkleClick}
                  className="text-xs font-bold text-[#7c3aed] hover:text-[#4c1d95] underline cursor-pointer whitespace-nowrap"
                >
                  Tung lại phép thuật lấp lánh ✨
                </button>
              </div>
            </section>
          ) : (
            <div className="p-4 rounded-2xl bg-white/80 border border-purple-200 text-xs text-[#5b21b6]">
              Bạn đã nhận quà Tiệm Quà May Mắn hôm nay. Quay lại sau 00:00 để mở hộp quà mới nhé!
            </div>
          )}

          {/* Drop Rate Table */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm sm:text-base text-[#2e1e4b]">
                Tỉ lệ rơi vật phẩm mỗi ngày
              </h3>
              <span className="text-[11px] font-semibold text-[#6d28d9] font-mono-num">
                Tổng 100%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LUCKY_GIFT_DROP_RATES.map((spec) => (
                <div
                  key={spec.type}
                  className={`p-3 rounded-2xl border bg-gradient-to-br ${spec.accentBg} ${spec.accentBorder} flex items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white/90 border border-white flex items-center justify-center shrink-0 shadow-xs">
                      {spec.type === 'dream' ? (
                        <KonpeitoIcon size="sm" tier="S" />
                      ) : spec.type === 'candy' ? (
                        <CandyIcon size="sm" tier="S" />
                      ) : spec.type === 'star' ? (
                        <StarIcon size="sm" tier="S" />
                      ) : (
                        <span className="text-lg" aria-hidden="true">
                          🪄
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#2e1e4b] truncate">
                        {spec.label}
                        <span className="ml-1.5 text-[10px] font-semibold text-[#6d28d9]">
                          · {spec.rarityLabel}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#4c1d95]/80 truncate">
                        {spec.rangeDescription}
                      </div>
                    </div>
                  </div>

                  <div className={`font-mono-num font-extrabold text-sm sm:text-base shrink-0 ${spec.accentText}`}>
                    {spec.ratePercent}%
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Lucky Gift History */}
          {recentHistory.length > 0 && (
            <section className="space-y-2">
              <h3 className="font-display font-bold text-sm text-[#2e1e4b] inline-flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#7c3aed]" />
                <span>Lịch sử Tiệm Quà May Mắn gần đây</span>
              </h3>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {recentHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="px-3 py-2 rounded-xl bg-white/80 border border-purple-200/75 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-[#2e1e4b] truncate block">
                        {entry.title}
                      </span>
                      <span className="text-[11px] text-[#6d28d9]/85">
                        {entry.claimedDate} · {entry.boxName}
                        {entry.accountName ? ` · ${entry.accountName}` : ''}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${
                        RARITY_BADGE_MAP[entry.rarity].badgeClass
                      }`}
                    >
                      {entry.rarity}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
