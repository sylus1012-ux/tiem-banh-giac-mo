import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  CupSoda,
  Flame,
  FlaskConical,
  Info,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  User,
  Utensils,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { EntertainmentLocation } from '../../data/entertainmentData';
import {
  MILK_TEA_COLLECTIONS,
  MILK_TEA_DRINKS,
  type MilkTeaCollectionId,
  type MilkTeaDrink,
} from '../../data/milkTeaData';
import type { CustomMilkTeaEntry } from '../../types';
import { customMilkTeaToDrink } from '../../utils/customMilkTeaSvg';
import {
  MILK_TEA_CRAFT_STEPS,
  MilkTeaCreatorStudio,
  type CraftStepId,
} from './MilkTeaCreatorStudio';
import { BrewingRoomView } from './BrewingRoomView';
import { CandyIcon, KonpeitoIcon, KonpeitoText, StarIcon } from '../../components/KonpeitoIcon';
import { formatMidnightCountdown, useDailyLocationReset } from '../../utils/dailyReset';
import { bakeryAudio } from '../../utils/helpers';

interface MilkTeaShopViewProps {
  location: EntertainmentLocation;
  onBack: () => void;
}

const MidnightResetCountdown: React.FC = React.memo(() => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <>{formatMidnightCountdown(nowMs)}</>;
});

export const MilkTeaShopView: React.FC<MilkTeaShopViewProps> = ({ location, onBack }) => {
  const { entertainment, isAdmin, rewardActivity, updateEntertainment, pushToast } = useBakery();
  const dailyReset = useDailyLocationReset(location.id);

  const [activeView, setActiveView] = useState<'menu' | 'brewing-room'>('menu');
  const [activeCollection, setActiveCollection] = useState<'all' | MilkTeaCollectionId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDrinkId, setSelectedDrinkId] = useState<string | null>(null);
  const [recentLog, setRecentLog] = useState<string[]>([]);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioInitialStep, setStudioInitialStep] = useState<CraftStepId>('research');
  const [studioInitialMode, setStudioInitialMode] = useState<'design' | 'manage'>('design');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [cardConfirmDeleteId, setCardConfirmDeleteId] = useState<string | null>(null);

  const ownedBagTypesCount = useMemo(
    () => (entertainment.inventory || []).filter((it) => it.quantity > 0).length,
    [entertainment.inventory]
  );

  const customDrinks = useMemo<MilkTeaDrink[]>(() => {
    const entries = entertainment.customMilkTeas || [];
    return entries.map((entry, idx) =>
      customMilkTeaToDrink({
        ...entry,
        number: entry.number || MILK_TEA_DRINKS.length + idx + 1,
      })
    );
  }, [entertainment.customMilkTeas]);

  const allDrinks = useMemo<MilkTeaDrink[]>(
    () => [...MILK_TEA_DRINKS, ...customDrinks],
    [customDrinks]
  );

  const nextCustomDrinkNumber = useMemo(() => {
    const maxNum = allDrinks.reduce((m, d) => Math.max(m, d.number), MILK_TEA_DRINKS.length);
    return maxNum + 1;
  }, [allDrinks]);

  const inventoryQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of entertainment.inventory || []) {
      map.set(item.id, item.quantity);
    }
    return map;
  }, [entertainment.inventory]);

  const collectedDistinctCount = useMemo(
    () => allDrinks.filter((d) => (inventoryQtyMap.get(d.id) || 0) > 0).length,
    [allDrinks, inventoryQtyMap]
  );

  const totalBrewedCups = useMemo(
    () => allDrinks.reduce((sum, d) => sum + (inventoryQtyMap.get(d.id) || 0), 0),
    [allDrinks, inventoryQtyMap]
  );

  const collectionCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allDrinks.length };
    for (const d of allDrinks) {
      counts[d.collection] = (counts[d.collection] || 0) + 1;
    }
    return counts;
  }, [allDrinks]);

  const filteredDrinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDrinks.filter((drink) => {
      if (activeCollection !== 'all' && drink.collection !== activeCollection) return false;
      if (!q) return true;
      const numStr = `#${String(drink.number).padStart(2, '0')}`;
      return (
        numStr.includes(q) ||
        String(drink.number).padStart(2, '0').includes(q) ||
        drink.name.toLowerCase().includes(q) ||
        drink.subtitle.toLowerCase().includes(q) ||
        drink.teaBase.toLowerCase().includes(q) ||
        drink.flavorProfile.toLowerCase().includes(q) ||
        drink.collectionLabel.toLowerCase().includes(q) ||
        (drink.creatorName && drink.creatorName.toLowerCase().includes(q)) ||
        drink.toppings.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allDrinks, activeCollection, searchQuery]);

  const selectedDrink = useMemo(
    () => (selectedDrinkId ? allDrinks.find((d) => d.id === selectedDrinkId) || null : null),
    [allDrinks, selectedDrinkId]
  );

  const selectedDrinkIndex = useMemo(() => {
    if (!selectedDrink) return -1;
    return filteredDrinks.findIndex((d) => d.id === selectedDrink.id);
  }, [filteredDrinks, selectedDrink]);

  const handleOpenStudioAt = (step: CraftStepId) => {
    setStudioInitialMode('design');
    setStudioInitialStep(step);
    setStudioOpen(true);
  };

  const handleOpenManageCustomDrinks = () => {
    setStudioInitialMode('manage');
    setStudioOpen(true);
  };

  const handleBrewDrink = (drink: MilkTeaDrink) => {
    if (dailyReset.hasDailyReset && dailyReset.remainingToday <= 0) {
      pushToast(
        `🌙 Hôm nay bạn đã hoàn thành đủ ${dailyReset.dailyLimit}/${dailyReset.dailyLimit} lượt tại ${location.name}! Lượt mới sẽ tự động reset lúc 00:00.`,
        'info'
      );
      return;
    }
    if (dailyReset.hasDailyReset) {
      dailyReset.recordTurnUsed();
    }
    bakeryAudio.playChime(987.77);
    const res = rewardActivity({
      locationId: location.id,
      coins: drink.baseCoins,
      exp: drink.baseExp,
      item: {
        id: drink.id,
        name: drink.name,
        emoji: '🧋',
        category: 'item',
        rarity: drink.rarity,
        description: `${drink.teaBase} · ${drink.flavorProfile}`,
      },
      toastText: `Đã pha xong ${drink.name} và lưu vào Túi Đồ! 🧋`,
    });

    const timeStr = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setRecentLog((prev) => [
      `${timeStr} · Pha chế "${drink.name}" → +${res.dreamTotal} Dream 🍬, +${res.candyTotal} Candy & +${res.starTotal} Star`,
      ...prev.slice(0, 6),
    ]);
  };

  const handleDrinkPublished = (entry: CustomMilkTeaEntry, logLine: string) => {
    setRecentLog((prev) => [logLine, ...prev.slice(0, 6)]);
    setActiveCollection('all');
    setSearchQuery('');
    setSelectedDrinkId(entry.id);
  };

  const handleDeleteCustomDrink = (drinkId: string) => {
    const target = allDrinks.find((d) => d.id === drinkId && d.isCustom);
    if (!target) return;
    updateEntertainment((prev) => ({
      ...prev,
      customMilkTeas: (prev.customMilkTeas || []).filter((c) => c.id !== drinkId),
      inventory: (prev.inventory || []).filter((it) => it.id !== drinkId),
    }));
    setConfirmDeleteId(null);
    setCardConfirmDeleteId(null);
    if (selectedDrinkId === drinkId) {
      setSelectedDrinkId(null);
    }
    pushToast(`Đã xóa vĩnh viễn ly tự thiết kế "${target.name}" khỏi thực đơn.`, 'info');
  };

  const handleNavigateDetail = (delta: number) => {
    if (!selectedDrink || filteredDrinks.length === 0) return;
    const currentIdx = filteredDrinks.findIndex((d) => d.id === selectedDrink.id);
    if (currentIdx === -1) return;
    const nextIdx = (currentIdx + delta + filteredDrinks.length) % filteredDrinks.length;
    setConfirmDeleteId(null);
    setSelectedDrinkId(filteredDrinks[nextIdx].id);
  };

  const activeCollectionMeta = MILK_TEA_COLLECTIONS.find((c) => c.id === activeCollection);

  return (
    <div className="space-y-6 pb-20">
      {/* Header Bar */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
          </button>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-balance">
            {location.emoji} {location.name}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-1">
            Thực đơn trà sữa nghệ thuật trong suốt — bấm vào từng ô để xem công thức, pha chế ngay hoặc tự thiết kế ly trà sữa mới bổ sung vĩnh viễn vào tiệm.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          aria-label="Đóng Tiệm Trà Sữa"
          title="Đóng giao diện"
          className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 hover:bg-rose-50/90 dark:hover:bg-rose-950/50 flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-xs"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {dailyReset.hasDailyReset && (
        <div className="bakery-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs border border-[var(--tbgm-border)]">
          <div className="flex items-center gap-2 font-semibold text-[var(--tbgm-text)]">
            <Clock className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
            <span>
              Lượt hôm nay tại {location.name}:{' '}
              <strong className="font-mono-num text-[var(--tbgm-primary)]">
                {dailyReset.usedToday}/{dailyReset.dailyLimit}
              </strong>{' '}
              lượt
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[var(--tbgm-muted)]">
              Reset lúc 00:00 · còn <strong className="font-mono-num text-[var(--tbgm-text)]"><MidnightResetCountdown /></strong>
            </span>
            {isAdmin && dailyReset.usedToday > 0 && (
              <button
                type="button"
                onClick={() => {
                  dailyReset.resetNow();
                  pushToast(`Chủ Tiệm đã làm mới lượt tại ${location.name}! ✨`, 'sparkle');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset ngay
              </button>
            )}
          </div>
        </div>
      )}

      {/* Dedicated Primary View Switcher: Thực Đơn Tiệm vs Phòng Pha Chế */}
      <div className="bakery-card rounded-2xl p-1.5 inline-flex items-center gap-1.5 border border-[var(--tbgm-border)] w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setActiveView('menu')}
          className={`flex-1 sm:flex-none h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
            activeView === 'menu'
              ? 'bakery-btn-primary shadow-xs'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-rose-50/70 dark:hover:bg-rose-950/35'
          }`}
        >
          <CupSoda className="w-4 h-4 shrink-0" />
          <span>Thực Đơn Tiệm ({allDrinks.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('brewing-room')}
          className={`flex-1 sm:flex-none h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
            activeView === 'brewing-room'
              ? 'bakery-btn-primary shadow-xs'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-rose-50/70 dark:hover:bg-rose-950/35'
          }`}
        >
          <FlaskConical className="w-4 h-4 shrink-0" />
          <span>Phòng Pha Chế ({ownedBagTypesCount})</span>
        </button>
      </div>

      {activeView === 'brewing-room' ? (
        <BrewingRoomView
          locationId={location.id}
          nextDrinkNumber={nextCustomDrinkNumber}
          dailyRemaining={dailyReset.remainingToday}
          dailyLimit={dailyReset.dailyLimit}
          onConsumeDailyTurn={dailyReset.recordTurnUsed}
          onDrinkCreated={(_entry, logLine) => {
            setRecentLog((prev) => [logLine, ...prev.slice(0, 6)]);
          }}
          onInspectDrinkInMenu={(drinkId) => {
            setActiveView('menu');
            setActiveCollection('all');
            setSearchQuery('');
            setConfirmDeleteId(null);
            setSelectedDrinkId(drinkId);
          }}
          onOpenSixStepStudio={() => handleOpenStudioAt('research')}
        />
      ) : (
        <>
      {/* Storefront Summary Strip */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 border border-[var(--tbgm-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <CupSoda className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
            <span className="text-[var(--tbgm-muted)]">Thực đơn:</span>
            <strong className="font-mono-num text-[var(--tbgm-text)]">
              {allDrinks.length} ly
            </strong>
          </div>
          <span className="text-[var(--tbgm-border)] hidden sm:inline" aria-hidden="true">
            |
          </span>
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-violet-500 shrink-0" />
            <span className="text-[var(--tbgm-muted)]">Tự thiết kế:</span>
            <strong className="font-mono-num text-[var(--tbgm-text)]">
              {customDrinks.length} ly
            </strong>
          </div>
          <span className="text-[var(--tbgm-border)] hidden sm:inline" aria-hidden="true">
            |
          </span>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-[var(--tbgm-muted)]">Đã sưu tầm:</span>
            <strong className="font-mono-num text-[var(--tbgm-text)]">
              {collectedDistinctCount}/{allDrinks.length} mẫu
            </strong>
          </div>
          <span className="text-[var(--tbgm-border)] hidden sm:inline" aria-hidden="true">
            |
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[var(--tbgm-muted)]">Trong Túi Đồ:</span>
            <strong className="font-mono-num text-[var(--tbgm-text)]">
              {totalBrewedCups.toLocaleString('vi-VN')} ly
            </strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {customDrinks.length > 0 && (
            <button
              type="button"
              onClick={handleOpenManageCustomDrinks}
              className="h-10 px-3.5 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-300 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>Xóa ly đã thiết kế ({customDrinks.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveView('brewing-room')}
            className="h-10 px-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 hover:border-[var(--tbgm-primary)] text-xs sm:text-sm font-bold text-[var(--tbgm-text)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <FlaskConical className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
            <span>Phòng Pha Chế</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenStudioAt('research')}
            className="h-10 px-4 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Sáng tạo ly trà sữa mới</span>
          </button>
        </div>
      </section>

      {/* Filter Tabs + Search Bar */}
      <div className="space-y-3">
        <div className="bakery-card rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto border border-[var(--tbgm-border)]">
          {MILK_TEA_COLLECTIONS.map((col) => {
            const active = activeCollection === col.id;
            const count = collectionCounts[col.id] || 0;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => setActiveCollection(col.id)}
                className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bakery-btn-primary shadow-xs'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-rose-50/70 dark:hover:bg-rose-950/35'
                }`}
              >
                {col.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mã #01, tên ly, cốt trà, topping hoặc tác giả..."
              className="w-full h-10 pl-10 pr-9 rounded-xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-900/80 text-xs sm:text-sm font-medium focus:outline-none focus:border-[var(--tbgm-primary)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/60 flex items-center justify-center text-[var(--tbgm-muted)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {activeCollectionMeta && (
            <p className="text-xs text-[var(--tbgm-muted)]">{activeCollectionMeta.shortDesc}</p>
          )}
        </div>
      </div>

      {/* Dedicated Menu Grid: Each Box = 1 Milk Tea Cup (Preset + Permanent Custom Creations) */}
      {filteredDrinks.length === 0 ? (
        <div className="bakery-card rounded-3xl p-10 text-center space-y-3 border border-[var(--tbgm-border)]">
          <p className="font-display font-bold text-base">
            {activeCollection === 'custom'
              ? 'Chưa có ly trà sữa tự thiết kế nào'
              : 'Không tìm thấy ly trà sữa phù hợp'}
          </p>
          <p className="text-xs text-[var(--tbgm-muted)]">
            {activeCollection === 'custom'
              ? 'Hãy bắt đầu với 6 bước sáng tạo bên dưới để tự tay thiết kế dáng ly, nấu trà và thêm vĩnh viễn vào thực đơn nhé!'
              : 'Thử xóa bộ lọc hoặc tìm theo hương vị như anh đào, khoai môn, cá voi, cánh cụt hay nguyên tố.'}
          </p>
          {activeCollection === 'custom' && (
            <button
              type="button"
              onClick={() => handleOpenStudioAt('research')}
              className="h-10 px-5 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Mở Xưởng Sáng Tạo Trà Sữa</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {filteredDrinks.map((drink) => {
            const ownedCount = inventoryQtyMap.get(drink.id) || 0;
            return (
              <article
                key={drink.id}
                className="group min-w-0 overflow-hidden rounded-2xl sm:rounded-3xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-900/85 p-2.5 sm:p-3.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--tbgm-primary)]/60 hover:shadow-md"
              >
                {/* Clickable Artwork + Info Preview */}
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    setSelectedDrinkId(drink.id);
                  }}
                  className="w-full min-w-0 text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tbgm-primary)] rounded-2xl"
                >
                  {/* Transparent Cup Showcase Stage */}
                  <div className="relative w-full aspect-[4/4.4] rounded-2xl bg-transparent flex items-center justify-center p-1.5 sm:p-2 overflow-hidden">
                    <img
                      src={drink.image}
                      alt={drink.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>

                  {/* Clean Metadata Line */}
                  <div className="mt-2 sm:mt-2.5 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-medium text-[var(--tbgm-muted)]">
                    <span className="font-mono-num font-bold text-[var(--tbgm-primary)] truncate">
                      #{String(drink.number).padStart(2, '0')} · {drink.rarity}
                      {drink.isCustom ? ' · Riêng' : ''}
                    </span>
                    {ownedCount > 0 && (
                      <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        ×{ownedCount}
                      </span>
                    )}
                  </div>

                  {/* Cup Title */}
                  <h2 className="font-display font-bold text-xs sm:text-sm leading-snug text-[var(--tbgm-text)] line-clamp-2 mt-1">
                    {drink.name}
                  </h2>

                  {/* Concise Details Preview */}
                  <p className="text-[10px] sm:text-[11px] text-[var(--tbgm-muted)] line-clamp-2 mt-1 leading-relaxed">
                    {drink.flavorProfile}
                  </p>

                  <div className="mt-2 pt-1.5 border-t border-[var(--tbgm-border)]/70 w-full text-[10px] sm:text-[11px] text-[var(--tbgm-muted)] space-y-0.5">
                    <div className="truncate">
                      <span className="font-semibold text-[var(--tbgm-text)]">Cốt trà:</span>{' '}
                      {drink.teaBase}
                    </div>
                    <div className="truncate">
                      <span className="font-semibold text-[var(--tbgm-text)]">
                        {drink.sweetEffect ? 'Hiệu ứng:' : drink.isCustom ? 'Thiết kế:' : 'Topping:'}
                      </span>{' '}
                      {drink.sweetEffect
                        ? `${drink.sweetEffect.emoji} ${drink.sweetEffect.name}`
                        : drink.isCustom
                          ? drink.creatorName || 'Chủ Tiệm'
                          : drink.toppings[0]}
                    </div>
                  </div>
                </button>

                {/* Compact Action Row - strictly contained inside card frame */}
                <div className="mt-2.5 pt-2 border-t border-[var(--tbgm-border)] space-y-1.5 w-full min-w-0">
                  <div className="grid grid-cols-2 gap-1.5 w-full min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(null);
                        setCardConfirmDeleteId(null);
                        setSelectedDrinkId(drink.id);
                      }}
                      className="min-w-0 w-full h-7 sm:h-8 px-1.5 sm:px-2 rounded-lg border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-800/80 text-[10px] sm:text-[11px] font-bold text-[var(--tbgm-text)] hover:border-[var(--tbgm-primary)] inline-flex items-center justify-center gap-1 whitespace-nowrap overflow-hidden transition-colors cursor-pointer"
                      title="Xem thông tin chi tiết ly trà sữa"
                    >
                      <Info className="w-3 h-3 shrink-0" />
                      <span className="truncate">Chi tiết</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBrewDrink(drink)}
                      className="min-w-0 w-full h-7 sm:h-8 px-1.5 sm:px-2 rounded-lg bakery-btn-primary text-[10px] sm:text-[11px] font-bold inline-flex items-center justify-center whitespace-nowrap overflow-hidden cursor-pointer"
                    >
                      <span className="truncate">Pha chế</span>
                    </button>
                  </div>

                  {drink.isCustom && (
                    cardConfirmDeleteId === drink.id ? (
                      <div className="grid grid-cols-2 gap-1.5 w-full min-w-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomDrink(drink.id)}
                          className="min-w-0 w-full h-7 px-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] sm:text-[11px] font-bold inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                        >
                          <span className="truncate">Xác nhận</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCardConfirmDeleteId(null)}
                          className="min-w-0 w-full h-7 px-1.5 rounded-lg border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-800 text-[10px] sm:text-[11px] font-bold text-[var(--tbgm-text)] inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                        >
                          <span className="truncate">Hủy</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCardConfirmDeleteId(drink.id)}
                        className="min-w-0 w-full h-7 px-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50/75 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-[10px] sm:text-[11px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap overflow-hidden transition-colors cursor-pointer"
                        title="Xóa ly trà sữa tự thiết kế này"
                      >
                        <Trash2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">Xóa ly thiết kế</span>
                      </button>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 6-Step Real Interactive Crafting & Custom Milk Tea Workshop */}
      <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--tbgm-border)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl">
              Hoạt động quầy pha chế tại {location.name}
            </h2>
            <p className="text-xs text-[var(--tbgm-muted)] mt-0.5 leading-relaxed">
              Mỗi bước đều tạo ra vật phẩm thật lưu vào Túi Đồ. Hoàn thiện đủ công thức, dáng ly và trang trí để tự động bổ sung vĩnh viễn ly trà sữa mới vào thực đơn tiệm!
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenStudioAt('research')}
            className="h-10 px-4 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Mở Xưởng Thiết Kế 6 Bước</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MILK_TEA_CRAFT_STEPS.map((step) => {
            const craftedQty = inventoryQtyMap.get(step.craftItemId) || 0;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleOpenStudioAt(step.id)}
                className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-[var(--tbgm-primary)] hover:-translate-y-0.5 transition-all text-left cursor-pointer flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num">
                    <span className="font-bold text-[var(--tbgm-primary)]">
                      Bước {step.stepNumber} · {step.craftItemEmoji} Tạo vật phẩm thật
                    </span>
                    {craftedQty > 0 && (
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Trong túi ×{craftedQty}
                      </span>
                    )}
                  </div>
                  <div className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-text)] mt-1">
                    {step.label}
                  </div>
                  <p className="text-[11px] text-[var(--tbgm-muted)] mt-1 leading-relaxed">
                    {step.shortDesc}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--tbgm-border)]/70 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono-num text-[var(--tbgm-muted)] truncate">
                    +350~500 Dream · +150~200 Candy &amp; Star
                  </span>
                  <span className="font-bold text-[var(--tbgm-primary)] shrink-0">
                    Mở bước →
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {recentLog.length > 0 && (
          <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-1.5">
            <div className="text-xs font-bold text-[var(--tbgm-muted)]">
              Nhật ký chế tác &amp; pha chế vừa hoàn thành
            </div>
            {recentLog.map((line, idx) => (
              <div
                key={idx}
                className="text-xs text-[var(--tbgm-text)] bg-rose-50/60 dark:bg-rose-950/30 px-3 py-2 rounded-xl"
              >
                <KonpeitoText text={line} size="xs" />
              </div>
            ))}
          </div>
        )}
      </section>
        </>
      )}

      {/* Interactive 6-Step Milk Tea Creator Studio Modal */}
      <MilkTeaCreatorStudio
        open={studioOpen}
        initialStep={studioInitialStep}
        initialMode={studioInitialMode}
        locationId={location.id}
        nextDrinkNumber={nextCustomDrinkNumber}
        dailyRemaining={dailyReset.remainingToday}
        dailyLimit={dailyReset.dailyLimit}
        onConsumeDailyTurn={dailyReset.recordTurnUsed}
        onClose={() => setStudioOpen(false)}
        onDrinkPublished={handleDrinkPublished}
        onDrinkDeleted={(drinkId) => {
          if (selectedDrinkId === drinkId) {
            setSelectedDrinkId(null);
          }
        }}
        onStepCrafted={(_step, logLine) =>
          setRecentLog((prev) => [logLine, ...prev.slice(0, 6)])
        }
      />

      {/* Full Milk Tea Detail Modal */}
      {selectedDrink && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
          onClick={() => {
            setConfirmDeleteId(null);
            setSelectedDrinkId(null);
          }}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bakery-card border border-[var(--tbgm-border)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-[var(--tbgm-border)]">
              <div className="text-xs font-medium text-[var(--tbgm-muted)] flex items-center gap-2 min-w-0">
                <span className="font-mono-num font-bold text-[var(--tbgm-primary)]">
                  #{String(selectedDrink.number).padStart(2, '0')} / {allDrinks.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{selectedDrink.collectionLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[var(--tbgm-text)]">
                  {selectedDrink.rarity}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {filteredDrinks.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavigateDetail(-1)}
                      aria-label="Ly trước"
                      className="w-8 h-8 rounded-lg border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] flex items-center justify-center text-[var(--tbgm-text)] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigateDetail(1)}
                      aria-label="Ly tiếp theo"
                      className="w-8 h-8 rounded-lg border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] flex items-center justify-center text-[var(--tbgm-text)] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    setSelectedDrinkId(null);
                  }}
                  aria-label="Đóng chi tiết"
                  className="w-8 h-8 rounded-lg border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] flex items-center justify-center text-[var(--tbgm-text)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Content: 2-Column Balanced Detail Showcase */}
            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left: Large Transparent Cup Stage */}
              <div className="md:col-span-5 flex flex-col items-center">
                <div
                  className="w-full aspect-[4/4.6] max-w-[280px] rounded-3xl flex items-center justify-center p-4 border border-[var(--tbgm-border)]/70"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${selectedDrink.accentTint}aa 0%, transparent 72%)`,
                  }}
                >
                  <img
                    src={selectedDrink.image}
                    alt={selectedDrink.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain drop-shadow-md"
                  />
                </div>

                {/* Quick Spec Line */}
                <div className="mt-4 w-full grid grid-cols-3 gap-2 text-center border-t border-[var(--tbgm-border)] pt-3">
                  <div>
                    <div className="text-[11px] text-[var(--tbgm-muted)]">Dung tích</div>
                    <div className="text-xs font-bold text-[var(--tbgm-text)] mt-0.5">
                      {selectedDrink.volume}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--tbgm-muted)]">Độ ngọt</div>
                    <div className="text-xs font-bold text-[var(--tbgm-text)] mt-0.5">
                      {selectedDrink.sweetness}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--tbgm-muted)]">Năng lượng</div>
                    <div className="text-xs font-mono-num font-bold text-[var(--tbgm-text)] mt-0.5">
                      {selectedDrink.calories}
                    </div>
                  </div>
                </div>

                {selectedDrink.isCustom && (
                  <div className="mt-3 w-full pt-3 border-t border-[var(--tbgm-border)] flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[var(--tbgm-muted)] truncate">
                      <User className="w-3.5 h-3.5 text-[var(--tbgm-primary)] shrink-0" />
                      <span className="truncate">
                        Tác giả: <strong className="text-[var(--tbgm-text)]">{selectedDrink.creatorName || 'Chủ Tiệm'}</strong>
                      </span>
                    </span>
                    {confirmDeleteId === selectedDrink.id ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomDrink(selectedDrink.id)}
                          className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg border border-[var(--tbgm-border)] text-[11px] font-bold cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedDrink.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline shrink-0 cursor-pointer"
                        title="Xóa ly trà sữa tự thiết kế này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa mẫu</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Complete Drink Details & Brew Action */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <div className="text-xs font-medium text-[var(--tbgm-muted)]">
                    {selectedDrink.subtitle}
                  </div>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--tbgm-text)] mt-0.5 text-balance">
                    {selectedDrink.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--tbgm-text)]/90 leading-relaxed mt-2">
                    {selectedDrink.story}
                  </p>
                </div>

                {/* Structured Recipe Specification List */}
                <div className="space-y-3 pt-3 border-t border-[var(--tbgm-border)] text-xs sm:text-sm">
                  {selectedDrink.sweetEffect && (
                    <div
                      className="rounded-2xl border border-[var(--tbgm-border)] p-3 space-y-1"
                      style={{
                        background: `linear-gradient(135deg, ${selectedDrink.sweetEffect.auraColor}55, transparent)`,
                      }}
                    >
                      <div className="text-[11px] font-bold text-[var(--tbgm-primary)]">
                        Hiệu ứng ngọt ngào từ Phòng Pha Chế
                      </div>
                      <div className="font-display font-bold text-sm text-[var(--tbgm-text)]">
                        {selectedDrink.sweetEffect.emoji} {selectedDrink.sweetEffect.name}
                      </div>
                      <div className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                        {selectedDrink.sweetEffect.description}
                      </div>
                    </div>
                  )}

                  {selectedDrink.combinedIngredients &&
                    selectedDrink.combinedIngredients.length > 0 && (
                      <div>
                        <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                          Nguyên liệu đã kết hợp
                        </div>
                        <div className="font-medium text-[var(--tbgm-text)] mt-0.5">
                          {selectedDrink.combinedIngredients
                            .map((ing) => `${ing.emoji} ${ing.name}`)
                            .join(' · ')}
                        </div>
                      </div>
                    )}

                  <div>
                    <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">Cốt trà &amp; sữa</div>
                    <div className="font-semibold text-[var(--tbgm-text)] mt-0.5">
                      {selectedDrink.teaBase}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">Hương vị đặc trưng</div>
                    <div className="font-medium text-[var(--tbgm-text)] mt-0.5">
                      {selectedDrink.flavorProfile}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                      Thành phần topping &amp; trang trí ly
                    </div>
                    <ul className="mt-1 space-y-1 text-xs sm:text-sm text-[var(--tbgm-text)]">
                      {selectedDrink.toppings.map((topping, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[var(--tbgm-primary)] font-bold leading-5">•</span>
                          <span>{topping}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--tbgm-border)]/70">
                    <div>
                      <div className="text-[11px] font-bold text-[var(--tbgm-muted)] flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-amber-500" />
                        <span>Phục vụ &amp; thiết kế ly</span>
                      </div>
                      <div className="text-xs text-[var(--tbgm-text)] mt-0.5">
                        {selectedDrink.temperature} · {selectedDrink.strawStyle}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold text-[var(--tbgm-muted)] flex items-center gap-1">
                        <Utensils className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                        <span>Bánh ăn kèm gợi ý</span>
                      </div>
                      <div className="text-xs text-[var(--tbgm-text)] mt-0.5">
                        {selectedDrink.pairingTip}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contiguous Brew Action Footer */}
                <div className="pt-4 border-t border-[var(--tbgm-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs text-[var(--tbgm-muted)]">
                      Hiện có trong Túi Đồ:{' '}
                      <strong className="font-mono-num text-[var(--tbgm-text)]">
                        ×{inventoryQtyMap.get(selectedDrink.id) || 0} ly
                      </strong>
                    </div>
                    <div className="text-[11px] font-mono-num font-bold tbgm-permanent-black flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <span>+350~500</span>
                        <KonpeitoIcon size="xs" />
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span>+150~200</span>
                        <CandyIcon size="xs" />
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span>+150~200</span>
                        <StarIcon size="xs" />
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={dailyReset.hasDailyReset && dailyReset.remainingToday <= 0}
                    onClick={() => handleBrewDrink(selectedDrink)}
                    className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                  >
                    <CupSoda className="w-4 h-4" />
                    <span>
                      {dailyReset.hasDailyReset && dailyReset.remainingToday <= 0
                        ? 'Hết lượt hôm nay · Reset 00:00'
                        : 'Pha chế & Lưu vào túi'}
                    </span>
                  </button>
                </div>

                {selectedDrinkIndex >= 0 && (
                  <div className="text-[11px] text-[var(--tbgm-muted)] text-right font-mono-num">
                    Đang xem ly {selectedDrinkIndex + 1} / {filteredDrinks.length} trong danh sách hiện tại
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
