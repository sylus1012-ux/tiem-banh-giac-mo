import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CupSoda,
  Flame,
  Info,
  Search,
  Sparkles,
  Utensils,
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
import { CandyIcon, KonpeitoIcon, KonpeitoText, StarIcon } from '../../components/KonpeitoIcon';
import { bakeryAudio } from '../../utils/helpers';

interface MilkTeaShopViewProps {
  location: EntertainmentLocation;
  onBack: () => void;
}

export const MilkTeaShopView: React.FC<MilkTeaShopViewProps> = ({ location, onBack }) => {
  const { entertainment, rewardActivity } = useBakery();

  const [activeCollection, setActiveCollection] = useState<'all' | MilkTeaCollectionId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDrinkId, setSelectedDrinkId] = useState<string | null>(null);
  const [recentLog, setRecentLog] = useState<string[]>([]);

  const inventoryQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of entertainment.inventory || []) {
      map.set(item.id, item.quantity);
    }
    return map;
  }, [entertainment.inventory]);

  const collectedDistinctCount = useMemo(
    () => MILK_TEA_DRINKS.filter((d) => (inventoryQtyMap.get(d.id) || 0) > 0).length,
    [inventoryQtyMap]
  );

  const totalBrewedCups = useMemo(
    () => MILK_TEA_DRINKS.reduce((sum, d) => sum + (inventoryQtyMap.get(d.id) || 0), 0),
    [inventoryQtyMap]
  );

  const collectionCounts = useMemo(() => {
    const counts: Record<string, number> = { all: MILK_TEA_DRINKS.length };
    for (const d of MILK_TEA_DRINKS) {
      counts[d.collection] = (counts[d.collection] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredDrinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MILK_TEA_DRINKS.filter((drink) => {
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
        drink.toppings.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeCollection, searchQuery]);

  const selectedDrink = useMemo(
    () => (selectedDrinkId ? MILK_TEA_DRINKS.find((d) => d.id === selectedDrinkId) || null : null),
    [selectedDrinkId]
  );

  const selectedDrinkIndex = useMemo(() => {
    if (!selectedDrink) return -1;
    return filteredDrinks.findIndex((d) => d.id === selectedDrink.id);
  }, [filteredDrinks, selectedDrink]);

  const handleBrewDrink = (drink: MilkTeaDrink) => {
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
      ...prev.slice(0, 5),
    ]);
  };

  const handleQuickActivity = (activityName: string) => {
    bakeryAudio.playChime(880);
    const randomDrink = MILK_TEA_DRINKS[Math.floor(Math.random() * MILK_TEA_DRINKS.length)];
    const res = rewardActivity({
      locationId: location.id,
      coins: 420,
      exp: location.baseExp,
      item: {
        id: randomDrink.id,
        name: randomDrink.name,
        emoji: '🧋',
        category: 'item',
        rarity: randomDrink.rarity,
        description: `${randomDrink.teaBase} · ${randomDrink.flavorProfile}`,
      },
      toastText: `${activityName} · Nhận thêm 1 ly ${randomDrink.name}! 🧋`,
    });
    const timeStr = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setRecentLog((prev) => [
      `${timeStr} · Hoàn thành "${activityName}" → +${res.dreamTotal} Dream 🍬, +${res.candyTotal} Candy & +${res.starTotal} Star · Kèm ${randomDrink.name}`,
      ...prev.slice(0, 5),
    ]);
  };

  const handleNavigateDetail = (delta: number) => {
    if (!selectedDrink || filteredDrinks.length === 0) return;
    const currentIdx = filteredDrinks.findIndex((d) => d.id === selectedDrink.id);
    if (currentIdx === -1) return;
    const nextIdx = (currentIdx + delta + filteredDrinks.length) % filteredDrinks.length;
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
            Thực đơn 22 ly trà sữa nghệ thuật trong suốt — bấm vào từng ô để xem công thức chi tiết hoặc pha chế ngay để sưu tầm vào Túi Đồ.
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

      {/* Storefront Summary Strip */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 border border-[var(--tbgm-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <CupSoda className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
            <span className="text-[var(--tbgm-muted)]">Thực đơn:</span>
            <strong className="font-mono-num text-[var(--tbgm-text)]">
              {MILK_TEA_DRINKS.length} ly
            </strong>
          </div>
          <span className="text-[var(--tbgm-border)] hidden sm:inline" aria-hidden="true">
            |
          </span>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-[var(--tbgm-muted)]">Đã sưu tầm:</span>
            <strong className="font-mono-num text-[var(--tbgm-text)]">
              {collectedDistinctCount}/{MILK_TEA_DRINKS.length} mẫu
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

        <div className="flex items-center gap-3 text-xs font-mono-num font-bold tbgm-permanent-black flex-wrap">
          <span className="text-[var(--tbgm-muted)] font-sans font-semibold">Thưởng mỗi ly pha:</span>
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
              placeholder="Tìm mã #01, tên ly, cốt trà hoặc topping..."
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

      {/* Dedicated Menu Grid: Each Box = 1 Milk Tea Cup */}
      {filteredDrinks.length === 0 ? (
        <div className="bakery-card rounded-3xl p-10 text-center space-y-2 border border-[var(--tbgm-border)]">
          <p className="font-display font-bold text-base">Không tìm thấy ly trà sữa phù hợp</p>
          <p className="text-xs text-[var(--tbgm-muted)]">
            Thử xóa bộ lọc hoặc tìm theo hương vị như anh đào, khoai môn, cá voi, cánh cụt hay nguyên tố.
          </p>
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
                  onClick={() => setSelectedDrinkId(drink.id)}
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
                      <span className="font-semibold text-[var(--tbgm-text)]">Topping:</span>{' '}
                      {drink.toppings[0]}
                    </div>
                  </div>
                </button>

                {/* Compact Action Row - strictly contained inside card frame */}
                <div className="mt-2.5 pt-2 border-t border-[var(--tbgm-border)] grid grid-cols-2 gap-1.5 w-full min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedDrinkId(drink.id)}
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
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Shop Activities & Recent Log */}
      <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--tbgm-border)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg">
              Hoạt động quầy pha chế tại {location.name}
            </h2>
            <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
              Thực hiện nhanh nhiệm vụ quầy bar để nhận thưởng Dream, Candy, Star và tặng kèm 1 ly trà sữa ngẫu nhiên.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {location.activities.map((act) => (
            <button
              key={act}
              type="button"
              onClick={() => handleQuickActivity(act)}
              className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)] hover:-translate-y-0.5 transition-all text-left cursor-pointer"
            >
              <div className="font-bold text-sm text-[var(--tbgm-text)]">{act}</div>
              <div className="mt-1.5 text-[11px] font-mono-num text-[var(--tbgm-muted)] flex items-center gap-2 flex-wrap">
                <span>+350~500 Dream</span>
                <span>·</span>
                <span>+150~200 Candy &amp; Star</span>
              </div>
            </button>
          ))}
        </div>

        {recentLog.length > 0 && (
          <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-1.5">
            <div className="text-xs font-bold text-[var(--tbgm-muted)]">
              Nhật ký pha chế vừa hoàn thành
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

      {/* Full Milk Tea Detail Modal */}
      {selectedDrink && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
          onClick={() => setSelectedDrinkId(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bakery-card border border-[var(--tbgm-border)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-[var(--tbgm-border)]">
              <div className="text-xs font-medium text-[var(--tbgm-muted)] flex items-center gap-2 min-w-0">
                <span className="font-mono-num font-bold text-[var(--tbgm-primary)]">
                  #{String(selectedDrink.number).padStart(2, '0')} / {MILK_TEA_DRINKS.length}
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
                  onClick={() => setSelectedDrinkId(null)}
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
                      Thành phần topping trong ly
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
                        <span>Phục vụ &amp; ống hút</span>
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
                    onClick={() => handleBrewDrink(selectedDrink)}
                    className="h-11 px-6 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CupSoda className="w-4 h-4" />
                    <span>Pha chế &amp; Lưu vào túi</span>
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
