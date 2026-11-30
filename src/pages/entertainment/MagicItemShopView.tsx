import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Info,
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { EntertainmentLocation } from '../../data/entertainmentData';
import {
  MAGIC_ITEM_TABS,
  MAGIC_ITEMS,
  type MagicItemCategoryId,
  type MagicItemProduct,
} from '../../data/magicItemsData';
import type { CandyTier, EntertainmentState, KonpeitoTier, StarTier } from '../../types';
import {
  CANDY_TIERS,
  CandyIcon,
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
  DREAM_TIERS,
  getCandyTierBalance,
  getCandyTierDisplayInfo,
  getDreamTierBalance,
  getDreamTierDisplayInfo,
  getStarTierBalance,
  getStarTierDisplayInfo,
  KonpeitoIcon,
  STAR_TIERS,
  StarIcon,
} from '../../components/KonpeitoIcon';
import { KonpeitoVaultPanel } from '../../components/KonpeitoVaultPanel';
import { bakeryAudio } from '../../utils/helpers';

interface MagicItemShopViewProps {
  location: EntertainmentLocation;
  onBack: () => void;
}

type PayCurrency = 'dream' | 'candy' | 'star';

export const MagicItemShopView: React.FC<MagicItemShopViewProps> = ({ location, onBack }) => {
  const { entertainment, updateEntertainment, rewardActivity, pushToast } = useBakery();

  const [activeTab, setActiveTab] = useState<'all' | MagicItemCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [ownedFilter, setOwnedFilter] = useState<'all' | 'owned' | 'unowned'>('all');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [showVault, setShowVault] = useState(false);

  const [payCurrency, setPayCurrency] = useState<PayCurrency>('dream');
  const [dreamRank, setDreamRank] = useState<KonpeitoTier>('A');
  const [candyRank, setCandyRank] = useState<CandyTier>('F');
  const [starRank, setStarRank] = useState<StarTier>('F');

  const inventoryQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of entertainment.inventory || []) {
      map.set(item.id, item.quantity);
    }
    return map;
  }, [entertainment.inventory]);

  const collectedDistinctCount = useMemo(
    () => MAGIC_ITEMS.filter((item) => (inventoryQtyMap.get(item.id) || 0) > 0).length,
    [inventoryQtyMap]
  );

  const totalOwnedCount = useMemo(
    () => MAGIC_ITEMS.reduce((sum, item) => sum + (inventoryQtyMap.get(item.id) || 0), 0),
    [inventoryQtyMap]
  );

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { all: MAGIC_ITEMS.length };
    for (const item of MAGIC_ITEMS) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MAGIC_ITEMS.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      const ownedQty = inventoryQtyMap.get(item.id) || 0;
      if (ownedFilter === 'owned' && ownedQty <= 0) return false;
      if (ownedFilter === 'unowned' && ownedQty > 0) return false;
      if (!q) return true;
      const numPlain = String(item.number).padStart(2, '0');
      return (
        item.code.toLowerCase().includes(q) ||
        numPlain.includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.magicEffect.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.number - b.number);
  }, [activeTab, ownedFilter, searchQuery, inventoryQtyMap]);

  const selectedItem = useMemo(
    () => (selectedItemId ? MAGIC_ITEMS.find((i) => i.id === selectedItemId) || null : null),
    [selectedItemId]
  );

  const selectedItemIndex = useMemo(() => {
    if (!selectedItem) return -1;
    return filteredItems.findIndex((i) => i.id === selectedItem.id);
  }, [filteredItems, selectedItem]);

  // Pricing rule: strictly >= 2500 permanently across ALL 3 currencies (Dream / Candy / Star)
  const getMagicItemPaymentInfo = (itemPrice: number) => {
    const safeCost = Math.max(2500, Math.floor(itemPrice));
    if (payCurrency === 'dream') {
      const balance = getDreamTierBalance(dreamRank, entertainment);
      const info = getDreamTierDisplayInfo(dreamRank, entertainment);
      return {
        cost: safeCost,
        balance,
        unitLabel: 'Dream',
        rankLabel: `Rank ${dreamRank}`,
        hex: info.hex,
      };
    }
    if (payCurrency === 'candy') {
      const balance = getCandyTierBalance(candyRank, entertainment);
      const info = getCandyTierDisplayInfo(candyRank, entertainment);
      return {
        cost: safeCost,
        balance,
        unitLabel: 'Candy',
        rankLabel: `Rank ${candyRank}`,
        hex: info.hex,
      };
    }
    const balance = getStarTierBalance(starRank, entertainment);
    const info = getStarTierDisplayInfo(starRank, entertainment);
    return {
      cost: safeCost,
      balance,
      unitLabel: 'Star',
      rankLabel: `Rank ${starRank}`,
      hex: info.hex,
    };
  };

  const deductSelectedCurrency = (prev: EntertainmentState, cost: number): EntertainmentState => {
    if (payCurrency === 'dream') {
      const nextDreamBalances = DREAM_TIERS.reduce(
        (acc, t) => {
          acc[t] = getDreamTierBalance(t, prev);
          return acc;
        },
        { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
      );
      nextDreamBalances[dreamRank] = Math.max(0, (nextDreamBalances[dreamRank] || 0) - cost);
      return {
        ...prev,
        coins: nextDreamBalances.A,
        konpeitoS: nextDreamBalances.S,
        konpeitoSPlus: nextDreamBalances['S+'],
        dreamBalances: nextDreamBalances,
      };
    }

    if (payCurrency === 'candy') {
      const nextCandyBalances = {
        ...DEFAULT_CANDY_BALANCES,
        F: prev.candyBalances?.F ?? prev.secondaryHeartCoins ?? 0,
        ...(prev.candyBalances || {}),
      };
      nextCandyBalances[candyRank] = Math.max(0, (nextCandyBalances[candyRank] || 0) - cost);
      return {
        ...prev,
        secondaryHeartCoins: nextCandyBalances.F,
        candyBalances: nextCandyBalances,
      };
    }

    const nextStarBalances = {
      ...DEFAULT_STAR_BALANCES,
      ...(prev.starBalances || {}),
    };
    nextStarBalances[starRank] = Math.max(0, (nextStarBalances[starRank] || 0) - cost);
    return {
      ...prev,
      starBalances: nextStarBalances,
    };
  };

  const renderSelectedIcon = (size: 'xs' | 'sm' | 'md' = 'sm') => {
    if (payCurrency === 'dream') return <KonpeitoIcon size={size} tier={dreamRank} />;
    if (payCurrency === 'candy') return <CandyIcon size={size} tier={candyRank} />;
    return <StarIcon size={size} tier={starRank} />;
  };

  const handleBuyMagicItem = (item: MagicItemProduct) => {
    const { cost, balance, unitLabel, rankLabel } = getMagicItemPaymentInfo(item.price);
    if (balance < cost) {
      pushToast(
        `Chưa đủ ${unitLabel} (${rankLabel})! Cần ${cost.toLocaleString('vi-VN')} (hiện có ${balance.toLocaleString('vi-VN')}). Bạn có thể đổi sang loại tiền hoặc Rank khác nhé!`,
        'error'
      );
      return;
    }

    updateEntertainment((prev) => {
      const deducted = deductSelectedCurrency(prev, cost);
      const nextInv = [...(prev.inventory || [])];
      const existingIdx = nextInv.findIndex((i) => i.id === item.id);
      if (existingIdx >= 0) {
        nextInv[existingIdx] = {
          ...nextInv[existingIdx],
          quantity: nextInv[existingIdx].quantity + 1,
        };
      } else {
        nextInv.unshift({
          id: item.id,
          name: `${item.code} ${item.name}`,
          emoji: '🪄',
          category: 'magic',
          quantity: 1,
          description: item.magicEffect,
          rarity: item.rarity,
        });
      }
      return {
        ...deducted,
        inventory: nextInv,
      };
    });

    rewardActivity({
      locationId: location.id,
      coins: 420,
      exp: 390,
      toastText: `Đã mua ${item.code} ${item.name} (-${cost.toLocaleString('vi-VN')} ${unitLabel}) và lưu vào Túi Đồ! ✨`,
    });
  };

  const handleNavigateDetail = (delta: number) => {
    if (!selectedItem || filteredItems.length === 0) return;
    const currentIdx = filteredItems.findIndex((i) => i.id === selectedItem.id);
    if (currentIdx === -1) return;
    const nextIdx = (currentIdx + delta + filteredItems.length) % filteredItems.length;
    setSelectedItemId(filteredItems[nextIdx].id);
  };

  const activeTabMeta = MAGIC_ITEM_TABS.find((t) => t.id === activeTab);

  return (
    <div className="space-y-6 pb-20">
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3">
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
            Bộ sưu tập 22 vật phẩm phép thuật trong suốt chia 4 tab riêng — giá từ 2.500 áp dụng đồng nhất cho cả 3 loại tiền Dream, Candy &amp; Star.
          </p>
          <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bg-amber-100/90 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-300/80 dark:border-amber-700/70">
            <span>⚡ Cày Level: +350 ~ +400 EXP / lượt mua hoặc giám định pháp bảo</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const sample =
                MAGIC_ITEMS[Math.floor(Math.random() * MAGIC_ITEMS.length)];
              rewardActivity({
                locationId: location.id,
                coins: 390,
                exp: 385,
                toastText: `🪄 Giám định ma lực ${sample.code} ${sample.name}`,
              });
            }}
            className="h-9 px-3.5 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Giám Định Pháp Bảo (+350~400 EXP)</span>
          </button>
          <button
            type="button"
            onClick={() => setShowVault((v) => !v)}
            className="h-9 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
            <span>{showVault ? 'Ẩn Kho Tiền' : 'Kho & Đổi Tiền'}</span>
          </button>
          <button
            type="button"
            onClick={onBack}
            aria-label="Đóng Shop Magic Item"
            title="Đóng giao diện"
            className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 hover:bg-rose-50/90 dark:hover:bg-rose-950/50 flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showVault && <KonpeitoVaultPanel />}

      {/* 3-Currency Payment Selector (Dream / Candy / Star + Rank) */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-3 border border-[var(--tbgm-border)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
            <span className="font-bold text-[var(--tbgm-text)] inline-flex items-center gap-1.5">
              <Wand2 className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
              <span>Thanh toán linh hoạt 3 loại tiền</span>
            </span>
            <span className="text-[var(--tbgm-muted)]">
              Đã sưu tầm{' '}
              <strong className="font-mono-num text-[var(--tbgm-text)]">
                {collectedDistinctCount}/{MAGIC_ITEMS.length}
              </strong>{' '}
              mẫu · Tổng{' '}
              <strong className="font-mono-num text-[var(--tbgm-text)]">
                {totalOwnedCount.toLocaleString('vi-VN')}
              </strong>{' '}
              món
            </span>
          </div>

          <div className="text-xs font-mono-num font-bold text-[var(--tbgm-muted)]">
            Đang dùng:{' '}
            <span className="text-[var(--tbgm-text)] inline-flex items-center gap-1">
              {renderSelectedIcon('xs')}
              <span>
                {payCurrency === 'dream'
                  ? `Dream (${dreamRank})`
                  : payCurrency === 'candy'
                    ? `Candy (${candyRank})`
                    : `Star (${starRank})`}
              </span>
            </span>
          </div>
        </div>

        {/* 3 Currency Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-rose-100/75 dark:bg-rose-950/50 border border-[var(--tbgm-border)]">
          <button
            type="button"
            onClick={() => setPayCurrency('dream')}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              payCurrency === 'dream'
                ? 'bg-white dark:bg-zinc-900 text-[var(--tbgm-text)] shadow-sm'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <KonpeitoIcon size="sm" tier={dreamRank} />
            <span>Dream</span>
          </button>
          <button
            type="button"
            onClick={() => setPayCurrency('candy')}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              payCurrency === 'candy'
                ? 'bg-white dark:bg-zinc-900 text-[var(--tbgm-text)] shadow-sm'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <CandyIcon size="sm" tier={candyRank} />
            <span>Candy</span>
          </button>
          <button
            type="button"
            onClick={() => setPayCurrency('star')}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              payCurrency === 'star'
                ? 'bg-white dark:bg-zinc-900 text-[var(--tbgm-text)] shadow-sm'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <StarIcon size="sm" tier={starRank} />
            <span>Star</span>
          </button>
        </div>

        {/* Rank Selector for Chosen Currency */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {payCurrency === 'dream' &&
            DREAM_TIERS.map((t) => {
              const info = getDreamTierDisplayInfo(t, entertainment);
              const bal = getDreamTierBalance(t, entertainment);
              const active = dreamRank === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDreamRank(t)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-zinc-900/70 hover:border-rose-400'
                  }`}
                >
                  <KonpeitoIcon size="xs" tier={t} />
                  <span>Rank {t}:</span>
                  <span className="font-mono-num" style={active ? undefined : { color: info.hex }}>
                    {bal.toLocaleString('vi-VN')}
                  </span>
                </button>
              );
            })}

          {payCurrency === 'candy' &&
            CANDY_TIERS.map((t) => {
              const info = getCandyTierDisplayInfo(t, entertainment);
              const bal = getCandyTierBalance(t, entertainment);
              const active = candyRank === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCandyRank(t)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-zinc-900/70 hover:border-rose-400'
                  }`}
                >
                  <CandyIcon size="xs" tier={t} />
                  <span>Rank {t}:</span>
                  <span className="font-mono-num" style={active ? undefined : { color: info.hex }}>
                    {bal.toLocaleString('vi-VN')}
                  </span>
                </button>
              );
            })}

          {payCurrency === 'star' &&
            STAR_TIERS.map((t) => {
              const info = getStarTierDisplayInfo(t, entertainment);
              const bal = getStarTierBalance(t, entertainment);
              const active = starRank === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setStarRank(t)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-zinc-900/70 hover:border-rose-400'
                  }`}
                >
                  <StarIcon size="xs" tier={t} />
                  <span>Rank {t}:</span>
                  <span className="font-mono-num" style={active ? undefined : { color: info.hex }}>
                    {bal.toLocaleString('vi-VN')}
                  </span>
                </button>
              );
            })}
        </div>
      </section>

      {/* Category Tabs + Search + Ownership Filter */}
      <div className="space-y-3">
        <div className="bakery-card rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto border border-[var(--tbgm-border)]">
          {MAGIC_ITEM_TABS.map((tab) => {
            const active = activeTab === tab.id;
            const count = tabCounts[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bakery-btn-primary shadow-xs'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-rose-50/70 dark:hover:bg-rose-950/35'
                }`}
              >
                {tab.label} ({count})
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
              placeholder="Tìm mã #01 - #22, tên vật phẩm hoặc công dụng..."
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

          <div className="flex items-center gap-1.5 shrink-0">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'owned', label: 'Đã có' },
                { id: 'unowned', label: 'Chưa có' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setOwnedFilter(opt.id)}
                className={`h-9 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  ownedFilter === opt.id
                    ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                    : 'border border-[var(--tbgm-border)] bg-white/85 dark:bg-zinc-900/75 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {activeTabMeta && (
          <p className="text-xs text-[var(--tbgm-muted)]">{activeTabMeta.shortDesc}</p>
        )}
      </div>

      {/* Magic Items Catalog Grid */}
      {filteredItems.length === 0 ? (
        <div className="bakery-card rounded-3xl p-10 text-center space-y-2 border border-[var(--tbgm-border)]">
          <p className="font-display font-bold text-base">Không tìm thấy vật phẩm phép thuật phù hợp</p>
          <p className="text-xs text-[var(--tbgm-muted)]">
            Thử đổi tab danh mục hoặc xóa từ khóa tìm kiếm để xem đủ 22 món (#01 – #22).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {filteredItems.map((item) => {
            const ownedCount = inventoryQtyMap.get(item.id) || 0;
            const payment = getMagicItemPaymentInfo(item.price);
            const canAfford = payment.balance >= payment.cost;

            return (
              <article
                key={item.id}
                className="group min-w-0 overflow-hidden rounded-2xl sm:rounded-3xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-900/85 p-2.5 sm:p-3.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--tbgm-primary)]/60 hover:shadow-md"
              >
                {/* Clickable Artwork + Info Preview */}
                <button
                  type="button"
                  onClick={() => setSelectedItemId(item.id)}
                  className="w-full min-w-0 text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tbgm-primary)] rounded-2xl"
                >
                  {/* Transparent Item Showcase Stage */}
                  <div className="relative w-full aspect-square rounded-2xl bg-transparent flex items-center justify-center p-1.5 sm:p-2 overflow-hidden">
                    <img
                      src={item.image}
                      alt={`${item.code} ${item.name}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>

                  {/* Clean Unboxed Metadata Line: Code · Rarity + Owned Count */}
                  <div className="mt-2 sm:mt-2.5 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-medium text-[var(--tbgm-muted)]">
                    <span className="font-mono-num font-bold text-[var(--tbgm-primary)] truncate">
                      {item.code} · {item.rarity}
                    </span>
                    {ownedCount > 0 && (
                      <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        ×{ownedCount}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h2 className="font-display font-bold text-xs sm:text-sm leading-snug text-[var(--tbgm-text)] line-clamp-2 mt-1">
                    {item.name}
                  </h2>

                  {/* Concise Magic Effect Preview */}
                  <p className="text-[10px] sm:text-[11px] text-[var(--tbgm-muted)] line-clamp-2 mt-1 leading-relaxed">
                    {item.magicEffect}
                  </p>

                  {/* Price Row (strictly >= 2500 across Dream / Candy / Star) */}
                  <div className="mt-2 pt-1.5 border-t border-[var(--tbgm-border)]/70 w-full flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 font-mono-num font-bold text-xs sm:text-sm text-[var(--tbgm-text)]">
                      {renderSelectedIcon('xs')}
                      <span>{payment.cost.toLocaleString('vi-VN')}</span>
                    </span>
                    <span className="text-[10px] font-semibold text-[var(--tbgm-muted)] truncate">
                      {payment.unitLabel}
                    </span>
                  </div>
                </button>

                {/* Compact Non-Overflowing Action Row */}
                <div className="mt-2.5 pt-2 border-t border-[var(--tbgm-border)] grid grid-cols-2 gap-1.5 w-full min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedItemId(item.id)}
                    className="min-w-0 w-full h-7 sm:h-8 px-1.5 sm:px-2 rounded-lg border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-800/80 text-[10px] sm:text-[11px] font-bold text-[var(--tbgm-text)] hover:border-[var(--tbgm-primary)] inline-flex items-center justify-center gap-1 whitespace-nowrap overflow-hidden transition-colors cursor-pointer"
                    title="Xem thông tin chi tiết vật phẩm"
                  >
                    <Info className="w-3 h-3 shrink-0" />
                    <span className="truncate">Chi tiết</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBuyMagicItem(item)}
                    className={`min-w-0 w-full h-7 sm:h-8 px-1.5 sm:px-2 rounded-lg text-[10px] sm:text-[11px] font-bold inline-flex items-center justify-center whitespace-nowrap overflow-hidden cursor-pointer transition-opacity ${
                      canAfford
                        ? 'bakery-btn-primary'
                        : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:opacity-90'
                    }`}
                  >
                    <span className="truncate">Mua ngay</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Magic Item Detail Modal */}
      {selectedItem && (() => {
        const payment = getMagicItemPaymentInfo(selectedItem.price);
        const ownedCount = inventoryQtyMap.get(selectedItem.id) || 0;
        const canAfford = payment.balance >= payment.cost;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
            onClick={() => setSelectedItemId(null)}
          >
            <div
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bakery-card border border-[var(--tbgm-border)] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Bar */}
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-[var(--tbgm-border)]">
                <div className="text-xs font-medium text-[var(--tbgm-muted)] flex items-center gap-2 min-w-0">
                  <span className="font-mono-num font-bold text-[var(--tbgm-primary)]">
                    {selectedItem.code} / {MAGIC_ITEMS.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{selectedItem.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[var(--tbgm-text)] shrink-0">
                    {selectedItem.rarity}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {filteredItems.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleNavigateDetail(-1)}
                        aria-label="Vật phẩm trước"
                        className="w-8 h-8 rounded-lg border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] flex items-center justify-center text-[var(--tbgm-text)] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNavigateDetail(1)}
                        aria-label="Vật phẩm tiếp theo"
                        className="w-8 h-8 rounded-lg border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] flex items-center justify-center text-[var(--tbgm-text)] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedItemId(null)}
                    aria-label="Đóng chi tiết"
                    className="w-8 h-8 rounded-lg border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] flex items-center justify-center text-[var(--tbgm-text)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body: 2-Column Balanced Detail View */}
              <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Left: Large Transparent Item Artwork */}
                <div className="md:col-span-5 flex flex-col items-center">
                  <div
                    className="w-full aspect-square max-w-[270px] rounded-3xl flex items-center justify-center p-4 border border-[var(--tbgm-border)]/70"
                    style={{
                      background: `radial-gradient(circle at 50% 45%, ${selectedItem.accentTint}aa 0%, transparent 72%)`,
                    }}
                  >
                    <img
                      src={selectedItem.image}
                      alt={`${selectedItem.code} ${selectedItem.name}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain drop-shadow-md"
                    />
                  </div>

                  {/* Quick Spec Row */}
                  <div className="mt-4 w-full grid grid-cols-3 gap-2 text-center border-t border-[var(--tbgm-border)] pt-3">
                    <div>
                      <div className="text-[11px] text-[var(--tbgm-muted)]">Mã số</div>
                      <div className="text-xs font-mono-num font-bold text-[var(--tbgm-primary)] mt-0.5">
                        {selectedItem.code}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--tbgm-muted)]">Độ hiếm</div>
                      <div className="text-xs font-bold text-[var(--tbgm-text)] mt-0.5">
                        {selectedItem.rarity}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--tbgm-muted)]">Đang sở hữu</div>
                      <div className="text-xs font-mono-num font-bold text-[var(--tbgm-text)] mt-0.5">
                        ×{ownedCount}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Complete Info & Contiguous Purchase Module */}
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <div className="text-xs font-medium text-[var(--tbgm-muted)]">
                      {selectedItem.subtitle}
                    </div>
                    <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--tbgm-text)] mt-0.5 text-balance">
                      {selectedItem.code} {selectedItem.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--tbgm-text)]/90 leading-relaxed mt-2">
                      {selectedItem.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[var(--tbgm-border)] text-xs sm:text-sm">
                    <div>
                      <div className="text-[11px] font-bold text-[var(--tbgm-muted)] flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>Hiệu ứng phép thuật</span>
                      </div>
                      <div className="font-medium text-[var(--tbgm-text)] mt-0.5 leading-relaxed">
                        {selectedItem.magicEffect}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-bold text-[var(--tbgm-muted)] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                        <span>Xuất xứ</span>
                      </div>
                      <div className="font-semibold text-[var(--tbgm-text)] mt-0.5">
                        {selectedItem.origin}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                        Giá áp dụng cho cả 3 loại tiền
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-num font-bold text-[var(--tbgm-text)]">
                        <span className="inline-flex items-center gap-1">
                          <KonpeitoIcon size="xs" tier={dreamRank} />
                          <span>{payment.cost.toLocaleString('vi-VN')} Dream</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CandyIcon size="xs" tier={candyRank} />
                          <span>{payment.cost.toLocaleString('vi-VN')} Candy</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <StarIcon size="xs" tier={starRank} />
                          <span>{payment.cost.toLocaleString('vi-VN')} Star</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Contiguous Purchase Footer */}
                  <div className="pt-4 border-t border-[var(--tbgm-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs text-[var(--tbgm-muted)]">
                        Thanh toán bằng{' '}
                        <strong className="text-[var(--tbgm-text)]">
                          {payment.unitLabel} ({payment.rankLabel})
                        </strong>
                      </div>
                      <div className="text-xs font-mono-num">
                        Số dư hiện có:{' '}
                        <strong
                          className={
                            canAfford
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {payment.balance.toLocaleString('vi-VN')} {payment.unitLabel}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBuyMagicItem(selectedItem)}
                      className={`h-11 px-5 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                        canAfford
                          ? 'bakery-btn-primary'
                          : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        Mua ngay · {payment.cost.toLocaleString('vi-VN')} {payment.unitLabel}
                      </span>
                    </button>
                  </div>

                  {selectedItemIndex >= 0 && (
                    <div className="text-[11px] text-[var(--tbgm-muted)] text-right font-mono-num">
                      Đang xem món {selectedItemIndex + 1} / {filteredItems.length} trong danh sách hiện tại
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
