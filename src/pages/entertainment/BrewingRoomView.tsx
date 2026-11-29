import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CupSoda,
  Dices,
  FlaskConical,
  Minus,
  PackagePlus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { MAGIC_ITEMS_BY_ID } from '../../data/magicItemsData';
import { MILK_TEA_DRINKS_BY_ID } from '../../data/milkTeaData';
import type { CustomMilkTeaEntry, InventoryItem, SweetEffectInfo } from '../../types';
import {
  STARTER_BREWING_INGREDIENTS,
  SWEET_EFFECTS,
  synthesizeRecipeFromItems,
} from '../../utils/brewingAlchemy';
import { customMilkTeaToDataUrl, summarizeDesignSpecs } from '../../utils/customMilkTeaSvg';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../components/KonpeitoIcon';
import { bakeryAudio } from '../../utils/helpers';

type BagFilterId = 'all' | 'ingredient' | 'drink-item' | 'magic' | 'other';

const BAG_FILTER_TABS: Array<{ id: BagFilterId; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ingredient', label: 'Nguyên liệu & Chế tác' },
  { id: 'drink-item', label: 'Trà & Vật phẩm' },
  { id: 'magic', label: 'Magic Item' },
  { id: 'other', label: 'Khác' },
];

const CATEGORY_LABELS: Record<InventoryItem['category'], string> = {
  ingredient: 'Nguyên liệu',
  item: 'Vật phẩm',
  magic: 'Magic Item',
  fish: 'Thủy sinh',
  accessory: 'Phụ kiện',
  tarot: 'Thẻ Tarot',
  ticket: 'Vé',
  furniture: 'Nội thất',
  pet: 'Thú cưng',
  pokemon: 'Pokémon',
  spirit: 'Tinh linh',
};

interface BrewingRevealResult {
  entry: CustomMilkTeaEntry;
  sweetEffect: SweetEffectInfo;
  cupImageUrl: string;
  rewardDream: number;
  rewardCandy: number;
  rewardStar: number;
  cupsGained: number;
}

interface BrewingRoomViewProps {
  locationId: string;
  nextDrinkNumber: number;
  dailyRemaining?: number;
  dailyLimit?: number;
  onConsumeDailyTurn?: () => void;
  onDrinkCreated: (entry: CustomMilkTeaEntry, logLine: string) => void;
  onInspectDrinkInMenu: (drinkId: string) => void;
  onOpenSixStepStudio: () => void;
}

export const BrewingRoomView: React.FC<BrewingRoomViewProps> = ({
  locationId,
  nextDrinkNumber,
  dailyRemaining,
  dailyLimit,
  onConsumeDailyTurn,
  onDrinkCreated,
  onInspectDrinkInMenu,
  onOpenSixStepStudio,
}) => {
  const { entertainment, settings, rewardActivity, updateEntertainment, pushToast } = useBakery();

  const [filterTab, setFilterTab] = useState<BagFilterId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  // Ordered list of item IDs placed into the 4 mixing slots (supports duplicates if quantity > 1)
  const [slotItemIds, setSlotItemIds] = useState<string[]>([]);
  const [customRecipeName, setCustomRecipeName] = useState('');
  const [creatorName, setCreatorName] = useState(
    settings.profile?.displayName?.trim() || 'Chủ Tiệm & Khách Quý'
  );
  const [isBrewing, setIsBrewing] = useState(false);
  const [revealResult, setRevealResult] = useState<BrewingRevealResult | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDeleteCraftedDrink = (entry: CustomMilkTeaEntry) => {
    updateEntertainment((prev) => ({
      ...prev,
      customMilkTeas: (prev.customMilkTeas || []).filter((c) => c.id !== entry.id),
      inventory: (prev.inventory || []).filter((it) => it.id !== entry.id),
    }));
    setConfirmDeleteId(null);
    pushToast(`Đã xóa vĩnh viễn công thức "${entry.name}" khỏi thực đơn tiệm.`, 'info');
  };

  const customCupUrlMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of entertainment.customMilkTeas || []) {
      map.set(c.id, customMilkTeaToDataUrl(c.design, `bag-${c.id}`));
    }
    return map;
  }, [entertainment.customMilkTeas]);

  const ownedItems = useMemo(
    () => (entertainment.inventory || []).filter((it) => it.quantity > 0),
    [entertainment.inventory]
  );

  const ownedMap = useMemo(() => {
    const map = new Map<string, InventoryItem>();
    for (const it of ownedItems) {
      map.set(it.id, it);
    }
    return map;
  }, [ownedItems]);

  // Count how many times each item ID is currently placed in the mixing slots
  const selectedCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const id of slotItemIds) {
      map.set(id, (map.get(id) || 0) + 1);
    }
    return map;
  }, [slotItemIds]);

  const resolveItemImage = (item: InventoryItem): string | null => {
    const magic = MAGIC_ITEMS_BY_ID.get(item.id);
    if (magic) return magic.image;
    const presetTea = MILK_TEA_DRINKS_BY_ID.get(item.id);
    if (presetTea) return presetTea.image;
    const customTeaUrl = customCupUrlMap.get(item.id);
    if (customTeaUrl) return customTeaUrl;
    return null;
  };

  const tabCounts = useMemo(() => {
    const counts: Record<BagFilterId, number> = {
      all: ownedItems.length,
      ingredient: 0,
      'drink-item': 0,
      magic: 0,
      other: 0,
    };
    for (const it of ownedItems) {
      if (it.category === 'ingredient') counts.ingredient += 1;
      else if (it.category === 'item') counts['drink-item'] += 1;
      else if (it.category === 'magic') counts.magic += 1;
      else counts.other += 1;
    }
    return counts;
  }, [ownedItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ownedItems.filter((it) => {
      if (filterTab === 'ingredient' && it.category !== 'ingredient') return false;
      if (filterTab === 'drink-item' && it.category !== 'item') return false;
      if (filterTab === 'magic' && it.category !== 'magic') return false;
      if (
        filterTab === 'other' &&
        (it.category === 'ingredient' || it.category === 'item' || it.category === 'magic')
      ) {
        return false;
      }
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        it.description.toLowerCase().includes(q) ||
        (CATEGORY_LABELS[it.category] || '').toLowerCase().includes(q)
      );
    });
  }, [ownedItems, filterTab, searchQuery]);

  const brewingRoomHistory = useMemo(
    () =>
      [...(entertainment.customMilkTeas || [])]
        .filter((entry) => entry.craftedInBrewingRoom || entry.sweetEffect)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [entertainment.customMilkTeas]
  );

  const selectedItemsResolved = useMemo(
    () => slotItemIds.map((id) => ownedMap.get(id)).filter((x): x is InventoryItem => Boolean(x)),
    [slotItemIds, ownedMap]
  );

  const totalOwnedUnits = useMemo(
    () => ownedItems.reduce((sum, it) => sum + it.quantity, 0),
    [ownedItems]
  );

  const handleAddToSlot = (item: InventoryItem) => {
    if (isBrewing) return;
    if (slotItemIds.length >= 4) {
      pushToast('Bình lắc đã đủ tối đa 4 vật phẩm. Bấm vào ô để bỏ bớt nếu muốn đổi nhé!', 'info');
      return;
    }
    const alreadyUsed = selectedCountMap.get(item.id) || 0;
    if (alreadyUsed >= item.quantity) {
      pushToast(`Bạn đã dùng hết số lượng hiện có của "${item.name}" trong khay kết hợp.`, 'info');
      return;
    }
    bakeryAudio.playChime(740 + slotItemIds.length * 65);
    setSlotItemIds((prev) => [...prev, item.id]);
  };

  const handleRemoveOneOfItem = (itemId: string) => {
    if (isBrewing) return;
    setSlotItemIds((prev) => {
      const lastIdx = prev.lastIndexOf(itemId);
      if (lastIdx === -1) return prev;
      return [...prev.slice(0, lastIdx), ...prev.slice(lastIdx + 1)];
    });
  };

  const handleRemoveSlotIndex = (slotIdx: number) => {
    if (isBrewing) return;
    setSlotItemIds((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleClearSlots = () => {
    if (isBrewing) return;
    setSlotItemIds([]);
  };

  const handleRandomPickFromBag = () => {
    if (isBrewing) return;
    if (totalOwnedUnits < 2) {
      pushToast('Cần ít nhất 2 nguyên liệu hoặc vật phẩm trong túi để chọn ngẫu nhiên!', 'info');
      return;
    }
    const pool: string[] = [];
    for (const it of ownedItems) {
      const cap = Math.min(it.quantity, 2);
      for (let i = 0; i < cap; i += 1) {
        pool.push(it.id);
      }
    }
    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const count = Math.min(pool.length, Math.random() > 0.45 ? 3 : 2);
    setSlotItemIds(pool.slice(0, count));
    bakeryAudio.playChime(880);
  };

  const handleGatherStarterIngredients = () => {
    const shuffled = [...STARTER_BREWING_INGREDIENTS].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, 3);

    updateEntertainment((prev) => {
      const nextInv = [...(prev.inventory || [])];
      for (const ing of picked) {
        const idx = nextInv.findIndex((x) => x.id === ing.id);
        if (idx >= 0) {
          nextInv[idx] = { ...nextInv[idx], quantity: nextInv[idx].quantity + 1 };
        } else {
          nextInv.push({
            id: ing.id,
            name: ing.name,
            emoji: ing.emoji,
            category: 'ingredient',
            quantity: 1,
            rarity: ing.rarity,
            description: ing.description,
          });
        }
      }
      return { ...prev, inventory: nextInv };
    });

    bakeryAudio.playChime(987.77);
    pushToast(
      `Đã thu hoạch thêm 3 nguyên liệu tươi: ${picked.map((p) => `${p.emoji} ${p.name}`).join(', ')}!`,
      'sparkle'
    );
  };

  const handleCombineAndBrew = () => {
    if (isBrewing) return;
    if (dailyRemaining !== undefined && dailyRemaining <= 0) {
      pushToast(
        `🌙 Hôm nay bạn đã hoàn thành đủ ${dailyLimit ?? 10}/${dailyLimit ?? 10} lượt tại Tiệm Trà Sữa Ánh Trăng! Lượt mới sẽ tự động reset lúc 00:00.`,
        'info'
      );
      return;
    }
    if (selectedItemsResolved.length < 2) {
      pushToast('Hãy chọn ít nhất 2 nguyên liệu hoặc vật phẩm vào bình lắc để kết hợp nhé!', 'error');
      return;
    }

    // Verify inventory still has enough quantities
    const needCounts = new Map<string, number>();
    for (const it of selectedItemsResolved) {
      needCounts.set(it.id, (needCounts.get(it.id) || 0) + 1);
    }
    for (const [id, need] of needCounts.entries()) {
      const cur = ownedMap.get(id)?.quantity || 0;
      if (cur < need) {
        pushToast('Số lượng vật phẩm trong túi không đủ, vui lòng chọn lại nhé!', 'error');
        return;
      }
    }

    setIsBrewing(true);
    bakeryAudio.playChime(659.25);

    const snapshotItems = [...selectedItemsResolved];
    const snapshotCustomName = customRecipeName;
    const snapshotCreator = creatorName;
    const snapshotNumber = nextDrinkNumber;

    window.setTimeout(() => {
      const { entry, sweetEffect } = synthesizeRecipeFromItems({
        selectedItems: snapshotItems,
        customName: snapshotCustomName,
        creatorName: snapshotCreator,
        nextDrinkNumber: snapshotNumber,
      });

      const cupsGained = sweetEffect.extraCup ? 2 : 1;

      // 1. Deduct combined items & permanently save new recipe into customMilkTeas
      updateEntertainment((prev) => {
        const nextInv: InventoryItem[] = [];
        for (const invItem of prev.inventory || []) {
          const used = needCounts.get(invItem.id) || 0;
          const remaining = invItem.quantity - used;
          if (remaining > 0) {
            nextInv.push({ ...invItem, quantity: remaining });
          }
        }
        // If extraCup sweet effect triggered, add the 2nd bonus cup right away
        if (cupsGained > 1) {
          nextInv.push({
            id: entry.id,
            name: entry.name,
            emoji: '🧋',
            category: 'item',
            quantity: cupsGained - 1,
            rarity: entry.rarity,
            description: `${entry.teaBase} · Hiệu ứng ${sweetEffect.name}`,
          });
        }
        return {
          ...prev,
          inventory: nextInv,
          customMilkTeas: [...(prev.customMilkTeas || []), entry],
        };
      });

      // 2. Grant brewing + sweet effect bonus rewards & add brewed cup into Túi Đồ
      bakeryAudio.playChime(1174.66);
      onConsumeDailyTurn?.();
      const rewardRes = rewardActivity({
        locationId,
        coins: 450 + sweetEffect.bonusDream,
        exp: 38,
        item: {
          id: entry.id,
          name: entry.name,
          emoji: '🧋',
          category: 'item',
          rarity: entry.rarity,
          description: `${entry.teaBase} · Hiệu ứng ${sweetEffect.emoji} ${sweetEffect.name}`,
        },
        toastText: `Kết hợp thành công "${entry.name}" kèm hiệu ứng ngọt ngào ${sweetEffect.emoji} ${sweetEffect.name}!`,
      });

      const timeStr = new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const logLine = `${timeStr} · Phòng Pha Chế kết hợp ${snapshotItems.length} vật phẩm → tạo "${entry.name}" (${sweetEffect.emoji} ${sweetEffect.name}, +${rewardRes.dreamTotal} Dream 🍬)`;

      const cupImageUrl = customMilkTeaToDataUrl(entry.design, `reveal-${entry.id}`);
      setRevealResult({
        entry,
        sweetEffect,
        cupImageUrl,
        rewardDream: rewardRes.dreamTotal,
        rewardCandy: rewardRes.candyTotal,
        rewardStar: rewardRes.starTotal,
        cupsGained,
      });

      setSlotItemIds([]);
      setCustomRecipeName('');
      setIsBrewing(false);
      onDrinkCreated(entry, logLine);
    }, 760);
  };

  const hasMagicSelected = selectedItemsResolved.some((i) => i.category === 'magic');

  return (
    <div className="space-y-6">
      {/* Inline keyframes strictly using compositor-only transform & opacity + reduced motion guard */}
      <style>{`
        @keyframes brewFloatUp {
          0% { transform: translateY(14px) scale(0.85); opacity: 0; }
          25% { opacity: 0.95; }
          80% { opacity: 0.9; }
          100% { transform: translateY(-28px) scale(1.08); opacity: 0; }
        }
        @keyframes brewShake {
          0%, 100% { transform: rotate(0deg) scale(1); }
          20% { transform: rotate(-6deg) scale(1.03); }
          45% { transform: rotate(6deg) scale(1.04); }
          70% { transform: rotate(-4deg) scale(1.02); }
        }
        .brew-particle {
          animation: brewFloatUp 2.6s ease-in-out infinite;
        }
        .brew-shaking {
          animation: brewShake 0.42s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .brew-particle, .brew-shaking { animation: none; }
        }
      `}</style>

      {/* Top Overview Banner */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 border border-[var(--tbgm-border)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-mono-num font-bold text-[var(--tbgm-primary)]">
            Phòng Pha Chế Sáng Tạo · {ownedItems.length} loại vật phẩm ({totalOwnedUnits.toLocaleString('vi-VN')} món trong túi) · {SWEET_EFFECTS.length} hiệu ứng ngọt ngào
          </div>
          <h2 className="font-display font-bold text-lg sm:text-xl text-[var(--tbgm-text)] text-balance">
            Kết Hợp Nguyên Liệu &amp; Khám Phá Công Thức Trà Sữa Mới
          </h2>
          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] leading-relaxed">
            Chọn từ 2 đến 4 nguyên liệu hoặc vật phẩm bạn đã thu thập (nguyên liệu 6 bước, nông sản, trà sữa, Magic Item...) để kết hợp thành công thức trà sữa mới vĩnh viễn kèm một hiệu ứng ngọt ngào ngẫu nhiên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleGatherStarterIngredients}
            className="h-10 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 hover:border-[var(--tbgm-primary)] text-xs font-bold text-[var(--tbgm-text)] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <PackagePlus className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
            <span>Thu hoạch nhanh 3 nguyên liệu</span>
          </button>
          <button
            type="button"
            onClick={onOpenSixStepStudio}
            className="h-10 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 hover:border-[var(--tbgm-primary)] text-xs font-bold text-[var(--tbgm-text)] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <Wand2 className="w-4 h-4 text-violet-500 shrink-0" />
            <span>Xưởng Thiết Kế 6 Bước</span>
          </button>
        </div>
      </section>

      {/* Main 2-Column Workspace: Left Collected Inventory (7) | Right Mixing Station (5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Collected Ingredients & Items Inventory */}
        <section className="lg:col-span-7 bakery-card rounded-3xl p-4 sm:p-5 border border-[var(--tbgm-border)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tbgm-text)]">
                Kho Nguyên Liệu &amp; Vật Phẩm Đã Thu Thập
              </h3>
              <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                Bấm vào từng vật phẩm để thêm vào khay kết hợp bên phải (tối đa 4 ô).
              </p>
            </div>
            <div className="relative w-full sm:w-56 shrink-0">
              <Search className="w-3.5 h-3.5 text-[var(--tbgm-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nguyên liệu, vật phẩm..."
                className="w-full h-9 pl-8 pr-8 rounded-xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-900/80 text-xs font-medium focus:outline-none focus:border-[var(--tbgm-primary)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/60 flex items-center justify-center text-[var(--tbgm-muted)] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Segmented Category Filter (wraps cleanly on mobile with zero scrollbar overlap) */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-rose-50/70 dark:bg-zinc-950/60 border border-[var(--tbgm-border)]">
            {BAG_FILTER_TABS.map((tab) => {
              const active = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`h-9 px-3 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bakery-btn-primary shadow-xs'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  {tab.label} ({tabCounts[tab.id]})
                </button>
              );
            })}
          </div>

          {/* Inventory Grid */}
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-8 text-center space-y-3">
              <p className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-text)]">
                {ownedItems.length === 0
                  ? 'Túi đồ của bạn chưa có nguyên liệu nào'
                  : 'Không có vật phẩm nào khớp với bộ lọc này'}
              </p>
              <p className="text-xs text-[var(--tbgm-muted)] max-w-md mx-auto leading-relaxed">
                Bạn có thể bấm nút bên dưới để thu hoạch ngay 3 nguyên liệu trà sữa tươi vào túi đồ, hoặc quay lại tiệm pha trà và chế tác ở Xưởng 6 Bước nhé!
              </p>
              <button
                type="button"
                onClick={handleGatherStarterIngredients}
                className="h-10 px-4 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PackagePlus className="w-4 h-4" />
                <span>Thu hoạch ngay 3 nguyên liệu miễn phí</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[540px] overflow-y-auto pr-1">
              {filteredItems.map((item) => {
                const imgSrc = resolveItemImage(item);
                const selectedQty = selectedCountMap.get(item.id) || 0;
                const remainingQty = item.quantity - selectedQty;
                const isSelected = selectedQty > 0;
                const canAddMore = remainingQty > 0 && slotItemIds.length < 4 && !isBrewing;

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-3 flex flex-col justify-between gap-2.5 transition-all ${
                      isSelected
                        ? 'border-[var(--tbgm-primary)] bg-rose-50/75 dark:bg-rose-950/35 shadow-xs'
                        : 'border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 hover:border-[var(--tbgm-primary)]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleAddToSlot(item)}
                      disabled={!canAddMore}
                      className="text-left w-full flex flex-col gap-2 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tbgm-primary)] rounded-xl"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-12 h-12 rounded-xl bg-rose-50/60 dark:bg-zinc-800/70 flex items-center justify-center shrink-0 overflow-hidden p-1">
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <span className="text-2xl leading-none" aria-hidden="true">
                              {item.emoji || '✨'}
                            </span>
                          )}
                        </div>
                        <div className="text-right font-mono-num text-[11px] leading-tight shrink-0">
                          <div className="font-bold text-[var(--tbgm-text)]">×{item.quantity}</div>
                          {isSelected && (
                            <div className="font-bold text-[var(--tbgm-primary)] mt-0.5">
                              Chọn {selectedQty}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[10px] font-medium text-[var(--tbgm-muted)] truncate">
                          {CATEGORY_LABELS[item.category] || 'Vật phẩm'} · {item.rarity}
                        </div>
                        <div className="font-display font-bold text-xs text-[var(--tbgm-text)] line-clamp-2 mt-0.5 leading-snug">
                          {item.name}
                        </div>
                      </div>
                    </button>

                    {/* Quick +/- stepper row */}
                    <div className="pt-2 border-t border-[var(--tbgm-border)]/70 flex items-center justify-between gap-1.5">
                      {isSelected ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRemoveOneOfItem(item.id)}
                            disabled={isBrewing}
                            aria-label={`Bỏ 1 ${item.name}`}
                            className="h-7 px-2 rounded-lg border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-bold text-[var(--tbgm-text)] hover:border-rose-400 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[11px] font-mono-num font-bold text-[var(--tbgm-primary)]">
                            Đã thêm {selectedQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddToSlot(item)}
                            disabled={!canAddMore}
                            aria-label={`Thêm 1 ${item.name}`}
                            className="h-7 px-2 rounded-lg bakery-btn-primary text-xs font-bold inline-flex items-center justify-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddToSlot(item)}
                          disabled={!canAddMore}
                          className="w-full h-7 px-2 rounded-lg border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-800/80 hover:border-[var(--tbgm-primary)] text-[11px] font-bold text-[var(--tbgm-text)] inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                        >
                          <Plus className="w-3 h-3 shrink-0" />
                          <span>Thêm vào khay</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: Sticky Mixing Cauldron / Shaker Bench */}
        <aside className="lg:col-span-5 lg:sticky lg:top-6 bakery-card rounded-3xl p-4 sm:p-5 border border-[var(--tbgm-border)] space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono-num font-bold text-[var(--tbgm-primary)]">
                Bình Lắc Kết Hợp · Mẫu #{String(nextDrinkNumber).padStart(2, '0')}
              </div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tbgm-text)] mt-0.5">
                Khay Nguyên Liệu Pha Chế ({selectedItemsResolved.length}/4)
              </h3>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleRandomPickFromBag}
                disabled={isBrewing || totalOwnedUnits < 2}
                title="Chọn ngẫu nhiên 2–3 món trong túi"
                className="h-8 px-2.5 rounded-lg border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-800/80 hover:border-[var(--tbgm-primary)] text-[11px] font-bold text-[var(--tbgm-text)] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-45"
              >
                <Dices className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                <span>Chọn nhanh</span>
              </button>
              {slotItemIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSlots}
                  disabled={isBrewing}
                  title="Làm trống khay kết hợp"
                  aria-label="Làm trống khay"
                  className="w-8 h-8 rounded-lg border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-800/80 hover:border-rose-400 text-[var(--tbgm-muted)] hover:text-rose-600 flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 4 Mixing Slots Grid */}
          <div className={`grid grid-cols-2 gap-2.5 ${isBrewing ? 'brew-shaking' : ''}`}>
            {[0, 1, 2, 3].map((slotIndex) => {
              const item = selectedItemsResolved[slotIndex];
              const imgSrc = item ? resolveItemImage(item) : null;
              const isRequired = slotIndex < 2;

              if (!item) {
                return (
                  <div
                    key={slotIndex}
                    className="h-24 rounded-2xl border border-dashed border-[var(--tbgm-border)] bg-rose-50/35 dark:bg-zinc-950/35 flex flex-col items-center justify-center text-center p-2"
                  >
                    <FlaskConical className="w-4 h-4 text-[var(--tbgm-muted)]/60 mb-1" />
                    <span className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                      Ô nguyên liệu {slotIndex + 1}
                    </span>
                    <span className="text-[10px] text-[var(--tbgm-muted)]/80">
                      {isRequired ? 'Bắt buộc' : 'Tùy chọn tăng vị'}
                    </span>
                  </div>
                );
              }

              return (
                <button
                  key={`${item.id}-${slotIndex}`}
                  type="button"
                  onClick={() => handleRemoveSlotIndex(slotIndex)}
                  disabled={isBrewing}
                  title="Bấm để lấy khỏi khay"
                  className="relative h-24 rounded-2xl border border-[var(--tbgm-primary)]/70 bg-white/95 dark:bg-zinc-900/90 p-2.5 flex flex-col items-center justify-center text-center gap-1 hover:border-rose-500 transition-colors cursor-pointer group"
                >
                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-rose-100/90 dark:bg-rose-950/80 text-rose-600 dark:text-rose-300 flex items-center justify-center opacity-80 group-hover:opacity-100">
                    <X className="w-3 h-3" />
                  </span>
                  <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {item.emoji || '✨'}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] line-clamp-1 w-full px-1">
                    {item.name}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Formula Customization Fields */}
          <div className="space-y-3 pt-2 border-t border-[var(--tbgm-border)]">
            <div>
              <label className="block text-xs font-bold text-[var(--tbgm-text)] mb-1">
                Tên công thức trà sữa mới (để trống để tự đặt theo nguyên liệu)
              </label>
              <input
                type="text"
                value={customRecipeName}
                onChange={(e) => setCustomRecipeName(e.target.value)}
                disabled={isBrewing}
                placeholder="Ví dụ: Trà Sữa Mây Dâu Mật Ong..."
                className="w-full h-10 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-900/80 text-xs sm:text-sm font-medium focus:outline-none focus:border-[var(--tbgm-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--tbgm-text)] mb-1">
                Người pha chế (hiển thị trong thực đơn)
              </label>
              <input
                type="text"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                disabled={isBrewing}
                placeholder="Chủ Tiệm & Khách Quý"
                className="w-full h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-900/80 text-xs font-medium focus:outline-none focus:border-[var(--tbgm-primary)]"
              />
            </div>
          </div>

          {/* Quiet Synergy Summary */}
          <div className="rounded-2xl bg-rose-50/55 dark:bg-zinc-950/50 border border-[var(--tbgm-border)] p-3 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--tbgm-muted)]">Trạng thái kết hợp:</span>
              <span className="font-bold text-[var(--tbgm-text)]">
                {selectedItemsResolved.length < 2
                  ? `Cần thêm ${2 - selectedItemsResolved.length} món nữa`
                  : hasMagicSelected
                    ? 'Sẵn sàng · Có Magic Item tăng tỷ lệ Huyền Thoại'
                    : 'Sẵn sàng pha chế công thức mới'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--tbgm-muted)]">
              <span>Hiệu ứng ngọt ngào:</span>
              <span className="font-semibold text-[var(--tbgm-primary)]">
                Ngẫu nhiên 1 trong {SWEET_EFFECTS.length} hiệu ứng
              </span>
            </div>
          </div>

          {/* Primary Combine Action Button */}
          <button
            type="button"
            onClick={handleCombineAndBrew}
            disabled={selectedItemsResolved.length < 2 || isBrewing}
            className="w-full h-12 px-5 rounded-2xl bakery-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {isBrewing
                ? 'Đang lắc bình & kích hoạt hiệu ứng ngọt ngào...'
                : 'Kết Hợp & Tạo Công Thức Mới'}
            </span>
          </button>

          <p className="text-[11px] text-center text-[var(--tbgm-muted)] leading-relaxed">
            Mỗi lần kết hợp sẽ dùng 1 đơn vị của từng vật phẩm trong khay, tạo dáng ly tự động theo nguyên liệu và lưu vĩnh viễn vào thực đơn Tiệm Trà Sữa.
          </p>
        </aside>
      </div>

      {/* Recently Crafted Formulas in Brewing Room */}
      {brewingRoomHistory.length > 0 && (
        <section className="bakery-card rounded-3xl p-4 sm:p-5 border border-[var(--tbgm-border)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--tbgm-text)]">
                Bộ Sưu Tập Công Thức Đã Kết Hợp ({brewingRoomHistory.length})
              </h3>
              <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                Các ly trà sữa được sáng tạo tại Phòng Pha Chế kèm hiệu ứng ngọt ngào ngẫu nhiên — bấm để xem chi tiết &amp; pha thêm.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {brewingRoomHistory.slice(0, 6).map((entry) => {
              const cupUrl = customMilkTeaToDataUrl(entry.design, `hist-${entry.id}`);
              const isConfirming = confirmDeleteId === entry.id;
              return (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-900/90 flex flex-col justify-between gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onInspectDrinkInMenu(entry.id)}
                    className="w-full text-left flex items-center gap-3.5 cursor-pointer group"
                  >
                    <div
                      className="w-16 h-18 rounded-2xl flex items-center justify-center p-1 shrink-0"
                      style={{
                        background: `radial-gradient(circle at 50% 50%, ${entry.sweetEffect?.auraColor || entry.accentTint}77 0%, transparent 74%)`,
                      }}
                    >
                      <img
                        src={cupUrl}
                        alt={entry.name}
                        className="w-full h-full object-contain drop-shadow-xs group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-[10px] font-mono-num font-bold text-[var(--tbgm-primary)]">
                        #{String(entry.number).padStart(2, '0')} · {entry.rarity}
                      </div>
                      <div className="font-display font-bold text-xs sm:text-sm text-[var(--tbgm-text)] truncate">
                        {entry.name}
                      </div>
                      {entry.sweetEffect && (
                        <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-300 truncate">
                          {entry.sweetEffect.emoji} {entry.sweetEffect.name}
                        </div>
                      )}
                      {entry.combinedIngredients && entry.combinedIngredients.length > 0 && (
                        <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                          Từ: {entry.combinedIngredients.map((i) => i.name).join(' + ')}
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="pt-2 border-t border-[var(--tbgm-border)]/70 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectDrinkInMenu(entry.id)}
                      className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
                    >
                      Xem &amp; pha chế
                    </button>
                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteCraftedDrink(entry)}
                          className="h-7 px-2.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Xác nhận xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-7 px-2.5 rounded-lg border border-[var(--tbgm-border)] text-[11px] font-bold cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa ly</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Sweet Effect Reveal Modal */}
      {revealResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-xs"
          onClick={() => setRevealResult(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-zinc-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-zinc-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--tbgm-border)]">
              <div className="text-xs font-mono-num font-bold text-[var(--tbgm-primary)] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Công Thức Mới #{String(revealResult.entry.number).padStart(2, '0')} ·{' '}
                  {revealResult.entry.rarity}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setRevealResult(null)}
                aria-label="Đóng kết quả"
                className="w-8 h-8 rounded-lg border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] flex items-center justify-center text-[var(--tbgm-text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Sweet Effect Visual Stage */}
              <div
                className="relative rounded-3xl border border-[var(--tbgm-border)] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5 overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 30% 45%, ${revealResult.sweetEffect.auraColor}aa 0%, transparent 72%)`,
                }}
              >
                {/* Gentle Floating Sweet Effect Particles */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                  {revealResult.sweetEffect.particles.map((sym, idx) => (
                    <span
                      key={idx}
                      className="brew-particle absolute text-lg font-bold text-[var(--tbgm-primary)]/70"
                      style={{
                        left: `${12 + idx * 23}%`,
                        top: `${22 + (idx % 2) * 42}%`,
                        animationDelay: `${idx * 0.45}s`,
                      }}
                    >
                      {sym}
                    </span>
                  ))}
                </div>

                {/* Transparent Custom Cup Artwork */}
                <div className="relative z-10 w-44 h-48 shrink-0 flex items-center justify-center">
                  <img
                    src={revealResult.cupImageUrl}
                    alt={revealResult.entry.name}
                    className="w-full h-full object-contain drop-shadow-md"
                  />
                </div>

                {/* Recipe Title & Random Sweet Effect Callout */}
                <div className="relative z-10 flex-1 text-center sm:text-left space-y-2.5 min-w-0">
                  <div>
                    <div className="text-xs font-medium text-[var(--tbgm-muted)]">
                      {revealResult.entry.subtitle}
                    </div>
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--tbgm-text)] text-balance mt-0.5">
                      {revealResult.entry.name}
                    </h3>
                  </div>

                  {/* Sweet Effect Highlight Box */}
                  <div className="rounded-2xl bg-white/90 dark:bg-zinc-900/85 border border-[var(--tbgm-border)] p-3.5 space-y-1 text-left">
                    <div className="text-[11px] font-bold text-[var(--tbgm-primary)]">
                      Hiệu ứng ngọt ngào ngẫu nhiên kích hoạt
                    </div>
                    <div className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-text)]">
                      {revealResult.sweetEffect.emoji} {revealResult.sweetEffect.name}
                    </div>
                    <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                      {revealResult.sweetEffect.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Recipe Breakdown & Combined Ingredients */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <div className="font-bold text-[var(--tbgm-muted)]">Nguyên liệu đã kết hợp</div>
                  <div className="text-[var(--tbgm-text)] leading-relaxed">
                    {(revealResult.entry.combinedIngredients || [])
                      .map((ing) => `${ing.emoji} ${ing.name}`)
                      .join(' · ')}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="font-bold text-[var(--tbgm-muted)]">Dáng ly &amp; cốt trà tự thiết kế</div>
                  <div className="text-[var(--tbgm-text)] leading-relaxed">
                    {summarizeDesignSpecs(revealResult.entry.design).cupShapeLabel} ·{' '}
                    {revealResult.entry.teaBase}
                  </div>
                </div>
              </div>

              {/* Rewards Summary */}
              <div className="pt-3 border-t border-[var(--tbgm-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[var(--tbgm-text)]">
                    Đã lưu vĩnh viễn vào thực đơn &amp; tặng ×{revealResult.cupsGained} ly vào Túi Đồ
                    {revealResult.sweetEffect.extraCup ? ' (Thưởng thêm +1 ly đôi!)' : ''}
                  </div>
                  <div className="text-xs font-mono-num font-bold tbgm-permanent-black flex items-center gap-3 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <span>+{revealResult.rewardDream}</span>
                      <KonpeitoIcon size="xs" />
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span>+{revealResult.rewardCandy}</span>
                      <CandyIcon size="xs" />
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span>+{revealResult.rewardStar}</span>
                      <StarIcon size="xs" />
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setRevealResult(null)}
                    className="h-10 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-800/80 text-xs font-bold text-[var(--tbgm-text)] hover:border-[var(--tbgm-primary)] whitespace-nowrap cursor-pointer"
                  >
                    Kết hợp tiếp
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const createdId = revealResult.entry.id;
                      setRevealResult(null);
                      onInspectDrinkInMenu(createdId);
                    }}
                    className="h-10 px-4 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <CupSoda className="w-3.5 h-3.5 shrink-0" />
                    <span>Xem trong Thực Đơn</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
