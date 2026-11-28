import React, { useEffect, useMemo, useState } from 'react';
import { Award, ImagePlus, PenLine, Sparkles, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { EquippedAvatarWithFrame } from '../../components/EquippedAvatarWithFrame';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../components/KonpeitoIcon';
import { isImageAvatarSrc } from '../../utils/avatarUpload';
import {
  computeHallOfFameScores,
  computeHallOfFameTitles,
  computeMoonlightBankCurrencies,
  createEmptyHallOfFameStore,
  deduplicateHallOfFameEntries,
  formatCompactCurrency,
  formatHallOfFameScore,
  getCurrentIsoWeekKey,
  getCurrentMonthKey,
  getEntryBankCurrencies,
  getOrCreateVisitorId,
  getSavedVisitorName,
  HALL_OF_FAME_CATEGORIES,
  HALL_OF_FAME_META,
  normalizeLeaderboardName,
  readLocalHallOfFameCache,
  saveVisitorName,
  syncHallOfFameProfile,
  writeLocalHallOfFameCache,
  type BankCurrencyTotals,
  type HallOfFameStoreState,
  type LeaderboardCategory,
  type LeaderboardEntry,
  type LeaderboardPeriod,
  type MoonlightCurrencyFilter,
} from '../../utils/leaderboard';

interface LeaderboardModalProps {
  onClose?: () => void;
  onOpenAvatarShop?: () => void;
  mode?: 'modal' | 'page';
}

const PERIOD_OPTIONS: Array<{ id: LeaderboardPeriod; label: string }> = [
  { id: 'week', label: 'Tuần này' },
  { id: 'month', label: 'Tháng này' },
  { id: 'all', label: 'Vĩnh cửu' },
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  onClose,
  onOpenAvatarShop,
  mode = 'modal',
}) => {
  const {
    entertainment,
    settings,
    isAdmin,
    isOwnerBgLocked,
    pushToast,
    updateSettings,
    setRoute,
  } = useBakery();
  const isPage = mode === 'page';
  const [activeTab, setActiveTab] = useState<LeaderboardCategory>('visits');
  const [activePeriod, setActivePeriod] = useState<LeaderboardPeriod>('month');
  const [bankCurrency, setBankCurrency] = useState<MoonlightCurrencyFilter>('all');
  const visitorId = useMemo(() => getOrCreateVisitorId(isAdmin), [isAdmin]);
  const [displayName, setDisplayName] = useState<string>(() =>
    getSavedVisitorName(isAdmin, settings.profile?.displayName)
  );
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [nameDraft, setNameDraft] = useState<string>('');
  const [store, setStore] = useState<HallOfFameStoreState>(() => readLocalHallOfFameCache());

  const now = useMemo(() => new Date(), []);
  const currentWeekKey = useMemo(() => getCurrentIsoWeekKey(now), [now]);
  const currentMonthKey = useMemo(() => getCurrentMonthKey(now), [now]);

  const myScores = useMemo(
    () => computeHallOfFameScores(entertainment, now),
    [entertainment, now]
  );
  const myBankCurrencies = useMemo(
    () => computeMoonlightBankCurrencies(entertainment),
    [entertainment]
  );

  // Fetch & sync current visitor's (Owner or Guest) avatar, frame & 8-category stats
  useEffect(() => {
    let cancelled = false;

    const runSync = async () => {
      try {
        const res = await fetch('/api/leaderboard', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as Partial<HallOfFameStoreState>;
          if (!cancelled) {
            const fetched = createEmptyHallOfFameStore();
            for (const cat of HALL_OF_FAME_CATEGORIES) {
              fetched[cat] = Array.isArray(data[cat])
                ? deduplicateHallOfFameEntries(data[cat])
                : [];
            }
            setStore(fetched);
            writeLocalHallOfFameCache(fetched);
          }
        }
      } catch {
        // Offline fallback uses local cache
      }

      const synced = await syncHallOfFameProfile({
        entertainment,
        settings,
        isAdmin,
        displayNameOverride: displayName,
      });

      if (!cancelled && synced) {
        setStore(synced);
      } else if (!cancelled) {
        // Offline optimistic local preview for current user
        const { subtitle, titles } = computeHallOfFameTitles(entertainment, isAdmin, myScores);
        const hasImg = isImageAvatarSrc(settings.profile?.avatar);
        const myNameKey = normalizeLeaderboardName(displayName);
        setStore((prev) => {
          const next = { ...prev };
          for (const cat of HALL_OF_FAME_CATEGORIES) {
            const triple = myScores[cat];
            if (triple.all <= 0 && triple.month <= 0 && triple.week <= 0) continue;
            const others = (prev[cat] || []).filter(
              (e) =>
                e.visitorId !== visitorId &&
                normalizeLeaderboardName(e.name) !== myNameKey
            );
            others.push({
              visitorId,
              rank: 0,
              name: displayName,
              role: isAdmin ? 'owner' : 'guest',
              avatarUrl: hasImg ? settings.profile?.avatar || '' : '',
              avatarEmoji: !hasImg ? settings.profile?.avatar || '🧁' : '🧁',
              frameId: entertainment.equippedAvatarFrameId || null,
              level: entertainment.level || 1,
              subtitle,
              titles,
              score: triple.all,
              weekScore: triple.week,
              monthScore: triple.month,
              ...(cat === 'dream_bank' ? { bankCurrencies: myBankCurrencies } : {}),
              weekKey: currentWeekKey,
              monthKey: currentMonthKey,
              updatedAt: Date.now(),
            });
            next[cat] = deduplicateHallOfFameEntries(others).slice(0, 50);
          }
          writeLocalHallOfFameCache(next);
          return next;
        });
      }
    };

    void runSync();
    return () => {
      cancelled = true;
    };
  }, [
    visitorId,
    displayName,
    isAdmin,
    entertainment,
    settings,
    myScores,
    myBankCurrencies,
    currentWeekKey,
    currentMonthKey,
  ]);

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    const clean = saveVisitorName(nameDraft);
    setDisplayName(clean);
    updateSettings((prev) => ({
      ...prev,
      profile: { ...prev.profile, displayName: clean },
    }));
    setNameDraft('');
    setShowProfileEditor(false);
    pushToast(`Đã cập nhật tên Sảnh Vinh Danh thành "${clean}"! ✨`, 'sparkle');
  };

  const activeMeta = HALL_OF_FAME_META[activeTab];
  const isMoonlightBank = activeTab === 'dream_bank';

  const bankUnitMeta = useMemo(() => {
    if (bankCurrency === 'dream') {
      return {
        unitUpper: 'DREAM',
        unitLower: 'Dream',
        description: 'Tổng lượng tiền chính Dream (tất cả hạng F → UR) tại Moonlight Bank',
      };
    }
    if (bankCurrency === 'candy') {
      return {
        unitUpper: 'CANDY',
        unitLower: 'Candy',
        description: 'Tổng lượng tiền phụ Candy (tất cả hạng F → S+) tại Moonlight Bank',
      };
    }
    if (bankCurrency === 'star') {
      return {
        unitUpper: 'STAR',
        unitLower: 'Star',
        description: 'Tổng lượng tiền phụ Star (tất cả hạng F → S+) tại Moonlight Bank',
      };
    }
    return {
      unitUpper: 'TỔNG 3 LOẠI',
      unitLower: 'tổng tiền',
      description: 'Xem đầy đủ cả 3 loại tiền Dream, Candy & Star tại Moonlight Bank',
    };
  }, [bankCurrency]);

  const effectiveUnitUpper = isMoonlightBank ? bankUnitMeta.unitUpper : activeMeta.unitUpper;
  const effectiveUnitLower = isMoonlightBank ? bankUnitMeta.unitLower : activeMeta.unitLower;
  const effectiveDescription = isMoonlightBank ? bankUnitMeta.description : activeMeta.description;

  const getCurrencyScore = (totals: BankCurrencyTotals, filter: MoonlightCurrencyFilter): number => {
    if (filter === 'dream') return totals.dream;
    if (filter === 'candy') return totals.candy;
    if (filter === 'star') return totals.star;
    return totals.dream + totals.candy + totals.star;
  };

  // Filter, deduplicate & rank Top 50 for active category + period (+ Moonlight Bank currency)
  const rankedTop50 = useMemo(() => {
    const rawList = deduplicateHallOfFameEntries(store[activeTab] || []);
    const myNameKey = normalizeLeaderboardName(displayName);
    const getEntryScore = (
      entry: LeaderboardEntry,
      resolvedCurrencies: BankCurrencyTotals
    ): number => {
      if (isMoonlightBank) {
        return getCurrencyScore(resolvedCurrencies, bankCurrency);
      }
      if (activePeriod === 'week') {
        if (entry.weekKey && entry.weekKey !== currentWeekKey) return 0;
        return entry.weekScore || 0;
      }
      if (activePeriod === 'month') {
        if (entry.monthKey && entry.monthKey !== currentMonthKey) return 0;
        return entry.monthScore || 0;
      }
      return entry.score || 0;
    };

    return rawList
      .map((item) => {
        const isCurrentUser =
          item.visitorId === visitorId ||
          (Boolean(myNameKey) && normalizeLeaderboardName(item.name) === myNameKey);
        const resolvedCurrencies: BankCurrencyTotals = isMoonlightBank
          ? item.bankCurrencies
            ? getEntryBankCurrencies(item)
            : isCurrentUser
              ? myBankCurrencies
              : getEntryBankCurrencies(item)
          : { dream: 0, candy: 0, star: 0 };
        return {
          item,
          isCurrentUser,
          resolvedCurrencies,
          periodScore: getEntryScore(item, resolvedCurrencies),
        };
      })
      .filter(({ periodScore }) => periodScore > 0)
      .sort((a, b) => b.periodScore - a.periodScore || b.item.level - a.item.level)
      .slice(0, 50)
      .map(({ item, isCurrentUser, resolvedCurrencies, periodScore }, idx) => ({
        ...item,
        rank: idx + 1,
        displayScore: periodScore,
        resolvedCurrencies,
        isUser: isCurrentUser,
      }));
  }, [
    store,
    activeTab,
    isMoonlightBank,
    bankCurrency,
    activePeriod,
    currentWeekKey,
    currentMonthKey,
    visitorId,
    displayName,
    myBankCurrencies,
  ]);

  const myRankedEntry = rankedTop50.find((entry) => entry.isUser);
  const myActiveScore = isMoonlightBank
    ? getCurrencyScore(myBankCurrencies, bankCurrency)
    : activePeriod === 'week'
      ? myScores[activeTab].week
      : activePeriod === 'month'
        ? myScores[activeTab].month
        : myScores[activeTab].all;

  const cardContent = (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`relative w-full ${
        isPage ? 'max-w-3xl mx-auto min-h-[82vh]' : 'max-w-2xl max-h-[92vh]'
      } rounded-2xl border-2 border-[#f472b6]/65 bg-[#fff5f9] text-[#4a1230] shadow-[0_20px_60px_rgba(190,24,93,0.18)] flex flex-col overflow-hidden`}
      style={{
        backgroundImage: `url('/assets/aistudio/418c709beb5e0e34a008911e0ab10d50_6cce529a.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Top Header & Quick Profile Action */}
      <div className="flex items-start justify-between gap-3 px-4 sm:px-6 pt-5 pb-3 shrink-0">
        <div className="min-w-0 rounded-xl bg-white/65 px-3.5 py-2.5 border border-[#f472b6]/40 shadow-xs">
          <h2
            className="text-2xl sm:text-3xl font-bold italic tracking-tight flex items-center gap-2 text-[#be185d]"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              textShadow: '0 1px 6px rgba(255, 255, 255, 0.95)',
            }}
          >
            <span className="not-italic text-2xl sm:text-3xl leading-none">💐</span>
            <span>Sảnh Vinh Danh</span>
          </h2>
          <p
            className="text-xs sm:text-sm italic text-[#5e1c3d] mt-1 leading-relaxed max-w-xl font-medium"
            style={{ fontFamily: "'Lora', Georgia, serif" }}
          >
            Nơi những vị khách tỏa sáng nhất tại Tiệm Bánh Giấc Mơ được vinh danh. Mọi dấu ấn hành trình đều được lưu giữ tại đây.
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowProfileEditor((v) => !v)}
            className="min-h-[40px] px-3 rounded-lg border border-[#ec4899]/50 bg-white/82 hover:bg-white hover:border-[#db2777] text-[#831843] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shadow-xs"
            title="Đổi tên & ảnh đại diện Sảnh Vinh Danh"
          >
            <PenLine className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Hồ sơ</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (onClose) {
                onClose();
              } else {
                setRoute('home');
              }
            }}
            aria-label="Đóng Sảnh Vinh Danh"
            title="Đóng Sảnh Vinh Danh"
            className="w-10 h-10 rounded-lg border border-[#ec4899]/50 bg-white/82 hover:bg-white hover:border-[#db2777] text-[#831843] flex items-center justify-center cursor-pointer transition-colors shrink-0 shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsible Nickname & Avatar Frame Quick Bar */}
      {showProfileEditor && (
        <div className="mx-4 sm:mx-6 mb-3 p-3 rounded-xl border border-[#ec4899]/50 bg-white/88 space-y-2.5 shrink-0 shadow-xs">
          <form onSubmit={handleSaveNickname} className="flex items-center gap-2">
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder={`Tên hiển thị: ${displayName}`}
              maxLength={40}
              className="flex-1 min-w-0 h-10 px-3 rounded-lg border border-[#f472b6]/60 bg-[#fff8fb] text-[#4a1230] placeholder:text-[#9d4d72] text-xs sm:text-sm outline-none focus:border-[#db2777]"
            />
            <button
              type="submit"
              disabled={!nameDraft.trim()}
              className="h-10 px-4 rounded-lg bg-[#db2777] hover:bg-[#be185d] text-white text-xs font-bold disabled:opacity-45 cursor-pointer shrink-0 whitespace-nowrap"
            >
              Lưu tên
            </button>
          </form>
          <div className="flex items-center justify-between gap-2 text-xs text-[#6b2144]">
            <span className="truncate font-medium">Ảnh đại diện &amp; Khung Avatar tự động hiện trên bảng xếp hạng.</span>
            <button
              type="button"
              onClick={() => {
                if (onOpenAvatarShop) {
                  onClose?.();
                  onOpenAvatarShop();
                } else {
                  setRoute('entertainment');
                }
              }}
              className="px-3 py-1.5 rounded-lg border border-[#ec4899]/55 bg-[#ffe4f0] hover:bg-[#fbcfe8] text-[#831843] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Đổi ảnh &amp; Khung</span>
            </button>
          </div>
        </div>
      )}

      {/* Hall of Fame Body */}
      <div className={`${isPage ? '' : 'flex-1 overflow-y-auto'} px-4 sm:px-6 pb-6 space-y-3.5`}>
          {/* 8 Category Rectangular Grid (exact structure matching reference screenshots) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {HALL_OF_FAME_CATEGORIES.map((catId) => {
              const meta = HALL_OF_FAME_META[catId];
              const isActive = activeTab === catId;
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setActiveTab(catId)}
                  className={`min-h-[44px] px-2.5 py-2 rounded-md border text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shadow-xs ${
                    isActive
                      ? 'border-[#db2777] bg-[#fce7f3]/94 text-[#831843] shadow-[0_0_0_1px_rgba(219,39,119,0.45)]'
                      : 'border-[#f472b6]/45 bg-white/75 text-[#5e1c3d] hover:border-[#db2777]/75 hover:bg-white/90'
                  }`}
                >
                  <span className="text-sm leading-none shrink-0">{meta.icon}</span>
                  <span className="truncate">{meta.label}</span>
                </button>
              );
            })}
          </div>

          {/* Moonlight Bank 3-Currency Selector (Full 3 loại + Dream / Candy / Star) */}
          {isMoonlightBank && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
              {(
                [
                  { id: 'all' as const, label: 'Full 3 loại', icon: <span className="text-sm leading-none">🌙</span> },
                  { id: 'dream' as const, label: 'Dream', icon: <KonpeitoIcon size="xs" tier="A" /> },
                  { id: 'candy' as const, label: 'Candy', icon: <CandyIcon size="xs" tier="A" /> },
                  { id: 'star' as const, label: 'Star', icon: <StarIcon size="xs" tier="A" /> },
                ] as const
              ).map((opt) => {
                const selected = bankCurrency === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBankCurrency(opt.id)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shadow-xs ${
                      selected
                        ? 'border-[#db2777] bg-[#fce7f3]/95 text-[#831843] shadow-[0_0_0_1px_rgba(219,39,119,0.4)]'
                        : 'border-[#f472b6]/45 bg-white/78 text-[#5e1c3d] hover:border-[#db2777]/75 hover:bg-white/92'
                    }`}
                  >
                    <span className="shrink-0 flex items-center">{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 3 Period Filter Pills (Centered row — exact match to reference screenshots) */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {PERIOD_OPTIONS.map((period) => {
              const active = activePeriod === period.id;
              return (
                <button
                  key={period.id}
                  type="button"
                  onClick={() => setActivePeriod(period.id)}
                  className={`min-h-[38px] px-4 sm:px-5 rounded-full border text-xs sm:text-[13px] font-bold cursor-pointer transition-colors whitespace-nowrap shadow-xs ${
                    active
                      ? 'border-[#db2777] bg-[#fce7f3]/94 text-[#831843] shadow-[0_0_0_1px_rgba(219,39,119,0.35)]'
                      : 'border-[#f472b6]/45 bg-white/75 text-[#5e1c3d] hover:border-[#db2777]/75 hover:bg-white/90'
                  }`}
                >
                  {period.label}
                </button>
              );
            })}
          </div>

          {/* Centered Italic Description Line */}
          <p
            className="text-center text-xs sm:text-[13px] italic font-semibold text-[#5e1c3d] px-3 py-1 rounded-lg bg-white/62 w-fit mx-auto"
            style={{ fontFamily: "'Lora', Georgia, serif" }}
          >
            {effectiveDescription}
          </p>

          {/* "HẠNG CỦA BẠN" Summary Banner (Exact match to "HẠNG CỦA CẬU   #32 30 ngày") */}
          <div className="w-full px-4 sm:px-5 py-3.5 rounded-md border-2 border-[#ec4899]/75 bg-white/82 shadow-xs space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs sm:text-[13px] tracking-[0.14em] font-bold uppercase text-[#831843] whitespace-nowrap">
                HẠNG CỦA BẠN
              </span>
              <div className="flex items-baseline gap-2.5 shrink-0">
                <span
                  className="text-2xl sm:text-3xl font-bold italic text-[#be185d] tabular-nums leading-none"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {myRankedEntry ? `#${myRankedEntry.rank}` : '#--'}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#5e1c3d] tabular-nums whitespace-nowrap">
                  {formatHallOfFameScore(myActiveScore, activeTab)} {effectiveUnitLower}
                </span>
              </div>
            </div>
            {isMoonlightBank && (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pt-2 border-t border-[#f472b6]/35 text-[11px] sm:text-xs font-bold text-[#5e1c3d]">
                <span
                  className={`inline-flex items-center gap-1 tabular-nums ${
                    bankCurrency === 'dream' ? 'text-[#be185d]' : ''
                  }`}
                >
                  <KonpeitoIcon size="xs" tier="A" />
                  <span>Dream: {formatCompactCurrency(myBankCurrencies.dream)}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 tabular-nums ${
                    bankCurrency === 'candy' ? 'text-[#be185d]' : ''
                  }`}
                >
                  <CandyIcon size="xs" tier="A" />
                  <span>Candy: {formatCompactCurrency(myBankCurrencies.candy)}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 tabular-nums ${
                    bankCurrency === 'star' ? 'text-[#be185d]' : ''
                  }`}
                >
                  <StarIcon size="xs" tier="A" />
                  <span>Star: {formatCompactCurrency(myBankCurrencies.star)}</span>
                </span>
              </div>
            )}
          </div>

          {/* Ranked Top 50 Cards — Same layout as screenshots, with Circular Avatar + Equipped Avatar Frame! */}
          {rankedTop50.length > 0 ? (
            <div className="space-y-3 pt-0.5">
              {rankedTop50.map((entry) => {
                const isTopThree = entry.rank <= 3;
                const medalLabel =
                  entry.rank === 1
                    ? '🥇'
                    : entry.rank === 2
                      ? '🥈'
                      : entry.rank === 3
                        ? '🥉'
                        : `#${entry.rank}`;
                const cardBorderClass = entry.isUser
                  ? 'border-2 border-[#db2777] bg-[#fff5fa]/88 shadow-[0_6px_22px_rgba(219,39,119,0.18)]'
                  : isTopThree
                    ? 'border-[1.5px] border-[#ec4899]/75 bg-white/82 shadow-xs'
                    : 'border border-[#f472b6]/50 bg-white/76';

                return (
                  <div
                    key={`${entry.visitorId}-${entry.rank}`}
                    className={`w-full px-3.5 sm:px-5 py-3.5 sm:py-4 rounded-md transition-colors flex items-center justify-between gap-3 sm:gap-4 ${cardBorderClass}`}
                  >
                    {/* Left: Circular Avatar + Equipped Avatar Frame (Replaces the square medal box in screenshot!) */}
                    <div className="relative shrink-0">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#fff0f6] border-2 border-[#f472b6]/65 flex items-center justify-center overflow-visible shadow-xs">
                        <EquippedAvatarWithFrame
                          frameId={entry.frameId}
                          avatarSrc={entry.avatarUrl || undefined}
                          avatarEmoji={entry.avatarEmoji || '🧁'}
                          sizeClass="w-14 h-14 sm:w-16 sm:h-16"
                          alt={entry.name}
                        />
                      </div>
                      <div
                        className={`absolute -bottom-1 -right-1 min-w-[22px] h-[22px] px-1 rounded-full flex items-center justify-center text-[11px] font-bold border shadow-sm z-20 ${
                          entry.rank === 1
                            ? 'bg-[#f59e0b] text-[#451a03] border-[#fef3c7]'
                            : entry.rank === 2
                              ? 'bg-[#e2e8f0] text-[#0f172a] border-white'
                              : entry.rank === 3
                                ? 'bg-[#d97706] text-white border-[#fde68a]'
                                : 'bg-[#fce7f3] text-[#831843] border-[#ec4899]/70'
                        }`}
                        title={`Hạng #${entry.rank}`}
                      >
                        {medalLabel}
                      </div>
                    </div>

                    {/* Center: Name + Inline Title + Unboxed Achievement Lines */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-snug">
                        <span
                          className={`text-base sm:text-lg font-bold italic truncate max-w-full ${
                            entry.rank === 1
                              ? 'text-[#9d174d]'
                              : 'text-[#be185d]'
                          }`}
                          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        >
                          {entry.name}
                        </span>
                        {entry.subtitle && (
                          <span
                            className="text-xs sm:text-[13px] italic font-semibold text-[#7e22ce] whitespace-nowrap"
                            style={{ fontFamily: "'Lora', Georgia, serif" }}
                          >
                            ✦ {entry.subtitle}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] sm:text-xs text-[#5e1c3d]">
                        <span className="italic font-bold text-[#6d28d9] tabular-nums">
                          Lv.{entry.level}
                        </span>
                        {entry.titles.map((title) => (
                          <span
                            key={title}
                            className="italic font-semibold tracking-[0.06em] uppercase text-[#6b2144]"
                            style={{ fontFamily: "'Lora', Georgia, serif" }}
                          >
                            {title}
                          </span>
                        ))}
                        {entry.isUser && (
                          <span className="text-[11px] font-bold text-[#db2777]">
                            · Bạn
                          </span>
                        )}
                      </div>

                      {isMoonlightBank && (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 pt-0.5 text-[11px] font-bold text-[#6b2144] tabular-nums">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              bankCurrency === 'dream' ? 'text-[#be185d]' : ''
                            }`}
                            title={`Dream: ${entry.resolvedCurrencies.dream.toLocaleString('vi-VN')}`}
                          >
                            <KonpeitoIcon size="xs" tier="A" />
                            <span>{formatCompactCurrency(entry.resolvedCurrencies.dream)}</span>
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              bankCurrency === 'candy' ? 'text-[#be185d]' : ''
                            }`}
                            title={`Candy: ${entry.resolvedCurrencies.candy.toLocaleString('vi-VN')}`}
                          >
                            <CandyIcon size="xs" tier="A" />
                            <span>{formatCompactCurrency(entry.resolvedCurrencies.candy)}</span>
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              bankCurrency === 'star' ? 'text-[#be185d]' : ''
                            }`}
                            title={`Star: ${entry.resolvedCurrencies.star.toLocaleString('vi-VN')}`}
                          >
                            <StarIcon size="xs" tier="A" />
                            <span>{formatCompactCurrency(entry.resolvedCurrencies.star)}</span>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Right: Large Italic Score + Tracked Uppercase Unit */}
                    <div
                      className="text-right shrink-0 pl-1"
                      title={`${entry.displayScore.toLocaleString('vi-VN')} ${effectiveUnitLower}`}
                    >
                      <div
                        className="text-2xl sm:text-3xl font-bold italic text-[#831843] tabular-nums leading-none"
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      >
                        {formatHallOfFameScore(entry.displayScore, activeTab)}
                      </div>
                      <div className="text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#881337]/80 mt-1 font-bold">
                        {effectiveUnitUpper}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-5 py-10 rounded-md border border-[#f472b6]/55 bg-white/80 text-center space-y-2.5 shadow-xs">
              <div className="w-12 h-12 rounded-full bg-[#fce7f3] border border-[#f472b6]/60 flex items-center justify-center mx-auto text-[#be185d]">
                <Award className="w-6 h-6" />
              </div>
              <div
                className="text-base font-bold italic text-[#9d174d]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Chưa có dấu ấn nào ở mục {activeMeta.label}
              </div>
              <p className="text-xs font-medium text-[#6b2144] max-w-sm mx-auto leading-relaxed">
                {activeMeta.emptyHint}
              </p>
            </div>
          )}

          {/* Quiet Footer Note */}
          <div className="pt-2 text-center text-[11px] font-semibold text-[#6b2144] flex items-center justify-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/70">
              <Sparkles className="w-3.5 h-3.5 text-[#db2777] shrink-0" />
              <span>
                Sảnh Vinh Danh cập nhật tự động ảnh đại diện, khung avatar &amp; thành tích của các vị khách ghé thăm.
              </span>
            </span>
          </div>
        </div>
      </div>
  );

  if (isPage) {
    return <div className="pb-12">{cardContent}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 animate-fade-in"
      onClick={onClose}
    >
      {cardContent}
    </div>
  );
};

export const HallOfFamePage: React.FC = () => <LeaderboardModal mode="page" />;
