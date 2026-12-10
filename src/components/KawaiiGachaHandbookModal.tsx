import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Gift,
  Heart,
  Search,
  Sparkles,
  Star,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  createSpiritPetFromGachaItem,
  getEquippedMainScreenGachaSetup,
  getOwnedKawaiiGachaItemIds,
  KAWAII_GACHA_CATEGORY_META,
  KAWAII_GACHA_POOL,
  KAWAII_GACHA_RARITY_STYLE_MAP,
  type KawaiiGachaPoolItem,
  type KawaiiGachaRewardCategory,
} from '../data/kawaiiGachaData';
import type { InventoryItem } from '../types';
import { bakeryAudio } from '../utils/helpers';

export function useKawaiiGachaEquipmentActions() {
  const {
    entertainment,
    updateEntertainment,
    adoptSpirit,
    pushToast,
    castSparkleMagicBurst,
  } = useBakery();

  const ownedItemIdsSet = useMemo(
    () => getOwnedKawaiiGachaItemIds(entertainment),
    [entertainment]
  );

  const equippedSetup = useMemo(
    () => getEquippedMainScreenGachaSetup(entertainment, ownedItemIdsSet),
    [entertainment, ownedItemIdsSet]
  );

  const favoriteIdsSet = useMemo(
    () => new Set<string>(entertainment.kawaiiGachaFavoriteIds || []),
    [entertainment.kawaiiGachaFavoriteIds]
  );

  const toggleFavoriteGachaItem = (itemId: string) => {
    updateEntertainment((prev) => {
      const current = new Set<string>(prev.kawaiiGachaFavoriteIds || []);
      if (current.has(itemId)) {
        current.delete(itemId);
      } else {
        current.add(itemId);
      }
      return {
        ...prev,
        kawaiiGachaFavoriteIds: Array.from(current),
      };
    });
  };

  const equipItemToMainScreen = (item: KawaiiGachaPoolItem) => {
    bakeryAudio.playChime(987.77);

    if (item.category === 'spirit') {
      // Ensure the spirit is also adopted into entertainment.spirits
      const payload = createSpiritPetFromGachaItem(item);
      if (payload) {
        adoptSpirit(payload);
      }

      updateEntertainment((prev) => {
        const isAlreadyEquipped = prev.equippedMainScreenGachaSpiritId === item.id;
        const matchedSp = prev.spirits.find(
          (s) => s.species === item.spiritSpec?.species || s.name === item.name
        );
        return {
          ...prev,
          equippedMainScreenGachaSpiritId: isAlreadyEquipped ? null : item.id,
          activeSpiritId: matchedSp && !isAlreadyEquipped ? matchedSp.id : prev.activeSpiritId,
          showMainScreenGachaCompanion: true,
        };
      });

      const wasEquipped = entertainment.equippedMainScreenGachaSpiritId === item.id;
      pushToast(
        wasEquipped
          ? `Đã cất Linh Thú "${item.name}" khỏi Màn Hình Chính.`
          : `🦄 Đã trang bị Linh Thú "${item.name}" ra Màn Hình Chính Tiệm Bánh Giấc Mơ!`,
        'sparkle'
      );
      return;
    }

    if (item.category === 'accessory') {
      const currentAccIds = equippedSetup.equippedAccessories.map((a) => a.id);
      const isEquipped = currentAccIds.includes(item.id);
      let nextAccIds: string[];
      if (isEquipped) {
        nextAccIds = currentAccIds.filter((id) => id !== item.id);
      } else {
        nextAccIds = [...currentAccIds, item.id].slice(-3);
      }

      updateEntertainment((prev) => {
        const nextSpirits = prev.spirits.map((sp) =>
          sp.id === prev.activeSpiritId
            ? {
                ...sp,
                accessories: Array.from(new Set([...sp.accessories, item.name])),
              }
            : sp
        );
        return {
          ...prev,
          equippedMainScreenGachaAccessoryIds: nextAccIds,
          showMainScreenGachaCompanion: true,
          spirits: nextSpirits,
        };
      });

      pushToast(
        isEquipped
          ? `Đã tháo phụ kiện "${item.name}" khỏi Màn Hình Chính.`
          : `🎀 Đã trang bị phụ kiện "${item.name}" cho Linh Thú ngoài Màn Hình Chính!`,
        'sparkle'
      );
      return;
    }

    // Furniture or Rare Item showcase on Main Screen (up to 3 slots)
    const currentFurnIds = equippedSetup.equippedFurniture.map((f) => f.id);
    const isEquipped = currentFurnIds.includes(item.id);
    let nextFurnIds: string[];
    if (isEquipped) {
      nextFurnIds = currentFurnIds.filter((id) => id !== item.id);
    } else {
      nextFurnIds = [...currentFurnIds, item.id].slice(-3);
    }

    updateEntertainment((prev) => ({
      ...prev,
      equippedMainScreenGachaFurnitureIds: nextFurnIds,
      showMainScreenGachaCompanion: true,
    }));

    pushToast(
      isEquipped
        ? `Đã cất "${item.name}" khỏi Góc Trưng Bày Màn Hình Chính.`
        : `🎠 Đã bày "${item.name}" ra Góc Trưng Bày Màn Hình Chính Tiệm Bánh Giấc Mơ!`,
      'sparkle'
    );
  };

  const isItemEquippedOnMainScreen = (item: KawaiiGachaPoolItem): boolean => {
    if (item.category === 'spirit') {
      return equippedSetup.equippedSpiritItem?.id === item.id;
    }
    if (item.category === 'accessory') {
      return equippedSetup.equippedAccessories.some((a) => a.id === item.id);
    }
    return equippedSetup.equippedFurniture.some((f) => f.id === item.id);
  };

  const toggleMainScreenCompanionVisibility = () => {
    updateEntertainment((prev) => ({
      ...prev,
      showMainScreenGachaCompanion: prev.showMainScreenGachaCompanion === false,
    }));
  };

  return {
    ownedItemIdsSet,
    equippedSetup,
    favoriteIdsSet,
    toggleFavoriteGachaItem,
    equipItemToMainScreen,
    isItemEquippedOnMainScreen,
    toggleMainScreenCompanionVisibility,
    castSparkleMagicBurst,
  };
}

interface KawaiiGachaHandbookPanelProps {
  onGoToGachaStage?: () => void;
  onGoToMainScreen?: () => void;
  compactHeader?: boolean;
}

export const KawaiiGachaHandbookPanel: React.FC<KawaiiGachaHandbookPanelProps> = ({
  onGoToGachaStage,
  onGoToMainScreen,
  compactHeader = false,
}) => {
  const { entertainment } = useBakery();
  const {
    ownedItemIdsSet,
    equippedSetup,
    favoriteIdsSet,
    toggleFavoriteGachaItem,
    equipItemToMainScreen,
    isItemEquippedOnMainScreen,
  } = useKawaiiGachaEquipmentActions();

  const [categoryFilter, setCategoryFilter] = useState<'all' | KawaiiGachaRewardCategory>('all');
  const [ownershipFilter, setOwnershipFilter] = useState<
    'all' | 'owned' | 'equipped' | 'favorite' | 'locked'
  >('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | InventoryItem['rarity']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedItem, setInspectedItem] = useState<KawaiiGachaPoolItem | null>(null);

  const inventoryQtyById = useMemo(() => {
    const map = new Map<string, number>();
    entertainment.inventory.forEach((it) => {
      if (it.quantity > 0) {
        map.set(it.id, it.quantity);
      }
    });
    return map;
  }, [entertainment.inventory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<KawaiiGachaRewardCategory, { owned: number; total: number }> = {
      spirit: { owned: 0, total: 0 },
      accessory: { owned: 0, total: 0 },
      furniture: { owned: 0, total: 0 },
      item: { owned: 0, total: 0 },
    };
    KAWAII_GACHA_POOL.forEach((it) => {
      counts[it.category].total += 1;
      if (ownedItemIdsSet.has(it.id)) {
        counts[it.category].owned += 1;
      }
    });
    return counts;
  }, [ownedItemIdsSet]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KAWAII_GACHA_POOL.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (rarityFilter !== 'all' && item.rarity !== rarityFilter) return false;

      const isOwned = ownedItemIdsSet.has(item.id);
      const isEquipped = isItemEquippedOnMainScreen(item);
      const isFav = favoriteIdsSet.has(item.id);

      if (ownershipFilter === 'owned' && !isOwned) return false;
      if (ownershipFilter === 'equipped' && !isEquipped) return false;
      if (ownershipFilter === 'favorite' && !isFav) return false;
      if (ownershipFilter === 'locked' && isOwned) return false;

      if (q) {
        const hay = `${item.code} ${item.name} ${item.tagline} ${item.description} ${
          item.spiritSpec?.species || ''
        } ${item.spiritSpec?.element || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    categoryFilter,
    rarityFilter,
    ownershipFilter,
    searchQuery,
    ownedItemIdsSet,
    favoriteIdsSet,
    equippedSetup,
  ]);

  const completionPct = Math.round((ownedItemIdsSet.size / KAWAII_GACHA_POOL.length) * 100);

  return (
    <div className="space-y-5 text-[#2e1e4b]">
      {/* 1. Handbook Progress & Category Summary Header */}
      <div className="rounded-3xl border-2 border-pink-300/90 bg-gradient-to-br from-[#fff5fa] via-[#faf5ff] to-[#f0f9ff] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            {!compactHeader && (
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-pink-600">
                ✦ KAWAII PASTEL COLLECTION HANDBOOK &amp; EQUIPMENT STUDIO ✦
              </div>
            )}
            <h2 className="font-display font-bold text-lg sm:text-2xl text-[#2e1e4b] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-pink-500 shrink-0" />
              <span>Sổ Tay Bộ Sưu Tập Gacha &amp; Trang Bị Màn Hình Chính</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#5b21b6]/85">
              Xem lại danh sách Linh Thú độc quyền, Phụ kiện kawaii, Nội thất pastel &amp; Vật phẩm hiếm đã quay trúng từ Hộp Quà May Mắn và trang bị thẳng ra Màn Hình Chính!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onGoToMainScreen && (
              <button
                type="button"
                onClick={onGoToMainScreen}
                className="h-10 px-4 rounded-2xl bg-white hover:bg-pink-50 border border-pink-300 text-xs font-bold text-[#3b1d68] inline-flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                <span>Xem ngoài Màn Hình Chính</span>
              </button>
            )}
            {onGoToGachaStage && (
              <button
                type="button"
                onClick={onGoToGachaStage}
                className="h-10 px-4 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 hover:opacity-95 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Mở Tiếp Hộp Quà May Mắn</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar + 4 Category Meters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-4 p-3.5 rounded-2xl bg-white/90 border border-pink-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Tiến độ Sổ Tay Gacha</span>
              <span className="font-mono-num text-pink-600 font-extrabold">
                {ownedItemIdsSet.size}/{KAWAII_GACHA_POOL.length} ({completionPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-pink-100 overflow-hidden border border-pink-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-400 via-fuchsia-500 to-violet-500 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <div className="text-[11px] text-[#6d28d9]/85">
              Đã yêu thích: <strong className="font-mono-num">{favoriteIdsSet.size}</strong> món quà
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(['spirit', 'accessory', 'furniture', 'item'] as KawaiiGachaRewardCategory[]).map(
              (cat) => {
                const meta = KAWAII_GACHA_CATEGORY_META[cat];
                const stat = categoryCounts[cat];
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(active ? 'all' : cat)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-white border-pink-400 ring-2 ring-pink-300/75 shadow-xs'
                        : 'bg-white/80 border-pink-200/80 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xl">{meta.emoji}</span>
                      <span className="font-mono-num font-extrabold text-xs sm:text-sm text-pink-600">
                        {stat.owned}/{stat.total}
                      </span>
                    </div>
                    <div className="font-bold text-xs text-[#2e1e4b] mt-1 truncate">
                      {meta.shortLabel}
                    </div>
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* 2. Active Main Screen Equipment Loadout Strip */}
        <div className="rounded-2xl bg-white/95 border border-purple-200/90 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-bold text-[#2e1e4b] flex items-center gap-1.5">
              <Wand2 className="w-4 h-4 text-pink-500" />
              <span>Bộ Trang Bị Đang Hiển Thị Ngoài Màn Hình Chính Tiệm Bánh Giấc Mơ:</span>
            </div>
            <span className="text-[11px] text-[#6d28d9] font-medium">
              Tối đa 1 Linh Thú chủ đạo + 3 Phụ Kiện Kawaii + 3 Nội Thất/Bảo Vật
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {/* Slot 1: Equipped Spirit Pet */}
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-50/90 to-pink-50/90 border border-purple-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-purple-200 flex items-center justify-center text-2xl shrink-0">
                  {equippedSetup.equippedSpiritItem?.emoji ||
                    equippedSetup.activeBakerySpirit?.emoji ||
                    '🦄'}
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase text-purple-700">
                    Linh Thú Đồng Hành
                  </div>
                  <div className="text-xs font-bold text-[#2e1e4b] truncate">
                    {equippedSetup.equippedSpiritItem?.name ||
                      equippedSetup.activeBakerySpirit?.name ||
                      'Chưa chọn Linh Thú'}
                  </div>
                </div>
              </div>
              {equippedSetup.equippedSpiritItem && (
                <button
                  type="button"
                  onClick={() => equipItemToMainScreen(equippedSetup.equippedSpiritItem!)}
                  className="px-2 py-1 rounded-lg bg-white hover:bg-rose-50 border border-purple-200 text-[10px] font-bold text-rose-600 cursor-pointer shrink-0"
                >
                  Tháo
                </button>
              )}
            </div>

            {/* Slot 2: Equipped Accessories (up to 3) */}
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-pink-50/90 to-rose-50/90 border border-pink-200 flex flex-col justify-center gap-1.5">
              <div className="text-[10px] font-extrabold uppercase text-pink-700">
                Phụ Kiện Kawaii Đang Đeo ({equippedSetup.equippedAccessories.length}/3)
              </div>
              {equippedSetup.equippedAccessories.length === 0 ? (
                <div className="text-xs text-[#6d28d9]/75">
                  Chưa đeo phụ kiện — bấm &ldquo;Trang bị&rdquo; ở thẻ Phụ Kiện bên dưới
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {equippedSetup.equippedAccessories.map((acc) => (
                    <span
                      key={acc.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-pink-300 text-[11px] font-bold text-[#2e1e4b]"
                    >
                      <span>{acc.emoji}</span>
                      <span className="truncate max-w-[115px]">{acc.name}</span>
                      <button
                        type="button"
                        onClick={() => equipItemToMainScreen(acc)}
                        aria-label={`Tháo ${acc.name}`}
                        className="text-rose-500 hover:text-rose-700 font-extrabold cursor-pointer ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Slot 3: Equipped Furniture / Rare Items (up to 3) */}
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-amber-50/90 to-sky-50/90 border border-amber-200 flex flex-col justify-center gap-1.5">
              <div className="text-[10px] font-extrabold uppercase text-amber-800">
                Nội Thất &amp; Bảo Vật Màn Hình Chính ({equippedSetup.equippedFurniture.length}/3)
              </div>
              {equippedSetup.equippedFurniture.length === 0 ? (
                <div className="text-xs text-[#6d28d9]/75">
                  Chưa bày nội thất — bấm &ldquo;Bày ra Màn Hình Chính&rdquo; bên dưới
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {equippedSetup.equippedFurniture.map((fn) => (
                    <span
                      key={fn.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-[#2e1e4b]"
                    >
                      <span>{fn.emoji}</span>
                      <span className="truncate max-w-[115px]">{fn.name}</span>
                      <button
                        type="button"
                        onClick={() => equipItemToMainScreen(fn)}
                        aria-label={`Cất ${fn.name}`}
                        className="text-rose-500 hover:text-rose-700 font-extrabold cursor-pointer ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter & Search Toolbar */}
      <div className="rounded-3xl border border-pink-200 bg-white/95 p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-pink-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên Linh Thú, Phụ Kiện, Nội Thất hoặc mã #SP-01, #AC-01..."
              className="w-full h-10 pl-10 pr-4 rounded-2xl bg-pink-50/50 border border-pink-200 text-xs sm:text-sm font-medium text-[#2e1e4b] placeholder:text-[#6d28d9]/60 focus:outline-none focus:border-pink-400"
            />
          </div>

          {/* Ownership Status Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 tbgm-no-scrollbar">
            {[
              { id: 'all' as const, label: 'Tất cả' },
              { id: 'owned' as const, label: `Đã quay trúng (${ownedItemIdsSet.size})` },
              { id: 'equipped' as const, label: 'Đang trang bị' },
              { id: 'favorite' as const, label: `Yêu thích (${favoriteIdsSet.size})` },
              {
                id: 'locked' as const,
                label: `Chưa mở (${KAWAII_GACHA_POOL.length - ownedItemIdsSet.size})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOwnershipFilter(tab.id)}
                className={`h-9 px-3 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  ownershipFilter === tab.id
                    ? 'bg-purple-600 text-white shadow-2xs'
                    : 'bg-purple-50 border border-purple-200 text-[#3b1d68] hover:bg-purple-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category & Rarity Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-pink-100">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 tbgm-no-scrollbar">
            {[
              { id: 'all' as const, label: '🌈 Mọi danh mục (57)' },
              { id: 'spirit' as const, label: '🦄 Linh Thú (12)' },
              { id: 'accessory' as const, label: '🎀 Phụ Kiện (15)' },
              { id: 'furniture' as const, label: '🎠 Nội Thất (15)' },
              { id: 'item' as const, label: '🪄 Vật Phẩm Hiếm (15)' },
            ].map((cTab) => (
              <button
                key={cTab.id}
                type="button"
                onClick={() => setCategoryFilter(cTab.id)}
                className={`h-8 px-3 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  categoryFilter === cTab.id
                    ? 'bg-pink-500 text-white'
                    : 'bg-pink-50/75 border border-pink-200 text-[#3b1d68] hover:bg-pink-100'
                }`}
              >
                {cTab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 tbgm-no-scrollbar">
            {(['all', 'Huyền Thoại', 'Sử Thi', 'Hiếm', 'Thường'] as const).map((rTab) => (
              <button
                key={rTab}
                type="button"
                onClick={() => setRarityFilter(rTab)}
                className={`h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  rarityFilter === rTab
                    ? 'bg-amber-500 text-white'
                    : 'bg-amber-50/80 border border-amber-200 text-amber-950 hover:bg-amber-100'
                }`}
              >
                {rTab === 'all' ? 'Mọi độ hiếm' : rTab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Detailed Item Inspector Banner (when user clicks an item for full lore/evolution) */}
      {inspectedItem && (
        <div className="rounded-3xl border-2 border-pink-400 bg-gradient-to-br from-[#fff5fa] via-white to-[#f5f0ff] p-4 sm:p-5 shadow-md space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-16 h-16 rounded-2xl bg-white border-2 border-pink-300 flex items-center justify-center text-4xl shrink-0 shadow-xs">
                {inspectedItem.emoji}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                  <span className="px-2 py-0.5 rounded-md bg-pink-500 text-white">
                    #{inspectedItem.code}
                  </span>
                  <span className="text-pink-700">
                    {KAWAII_GACHA_RARITY_STYLE_MAP[inspectedItem.rarity].stars}
                  </span>
                  <span className="text-[#5b21b6]">
                    · {KAWAII_GACHA_CATEGORY_META[inspectedItem.category].emoji}{' '}
                    {KAWAII_GACHA_CATEGORY_META[inspectedItem.category].label}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#2e1e4b]">
                  {inspectedItem.name}
                </h3>
                <p className="text-xs font-semibold text-pink-600">{inspectedItem.tagline}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setInspectedItem(null)}
              className="w-8 h-8 rounded-full bg-white border border-pink-200 flex items-center justify-center text-[#3b1d68] hover:bg-pink-50 cursor-pointer shrink-0"
              aria-label="Đóng chi tiết"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-[#4c1d95] leading-relaxed bg-white/80 p-3 rounded-2xl border border-pink-200/80">
            {inspectedItem.description}
          </p>

          {inspectedItem.spiritSpec && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-white/90 border border-purple-200">
                <div className="font-extrabold text-purple-700">Hệ &amp; Tính Cách</div>
                <div className="mt-0.5 text-[#2e1e4b]">
                  {inspectedItem.spiritSpec.element} · {inspectedItem.spiritSpec.personality}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/90 border border-purple-200">
                <div className="font-extrabold text-purple-700">Món Bánh Yêu Thích</div>
                <div className="mt-0.5 text-[#2e1e4b]">
                  {inspectedItem.spiritSpec.favoriteFood}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/90 border border-purple-200">
                <div className="font-extrabold text-purple-700">3 Cấp Tiến Hóa</div>
                <div className="mt-0.5 text-[#2e1e4b]">
                  {inspectedItem.spiritSpec.evolutionNames.join(' → ')}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => equipItemToMainScreen(inspectedItem)}
              className="h-10 px-4 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isItemEquippedOnMainScreen(inspectedItem)
                  ? 'Đang trang bị ở Màn Hình Chính (Bấm để tháo)'
                  : 'Trang bị ra Màn Hình Chính ngay'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* 5. Handbook Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-pink-300 bg-white/90 p-10 text-center space-y-2.5">
          <div className="text-4xl">📖</div>
          <div className="font-display font-bold text-base text-[#2e1e4b]">
            Không tìm thấy vật phẩm phù hợp bộ lọc
          </div>
          <p className="text-xs text-[#6d28d9]">
            Hãy thử chuyển bộ lọc sang &ldquo;Tất cả&rdquo; hoặc mở thêm Hộp Quà May Mắn để sưu tầm đủ 57 món quà kawaii nhé!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredItems.map((item) => {
            const rStyle = KAWAII_GACHA_RARITY_STYLE_MAP[item.rarity];
            const catMeta = KAWAII_GACHA_CATEGORY_META[item.category];
            const isOwned = ownedItemIdsSet.has(item.id);
            const isEquipped = isItemEquippedOnMainScreen(item);
            const isFav = favoriteIdsSet.has(item.id);
            const qty = inventoryQtyById.get(item.id) || (isOwned ? 1 : 0);

            return (
              <article
                key={item.id}
                className={`rounded-2xl p-4 border-2 bg-gradient-to-br ${rStyle.cardBg} ${
                  isEquipped
                    ? 'border-pink-500 ring-2 ring-pink-400/80 shadow-md'
                    : rStyle.borderClass
                } flex flex-col justify-between gap-3 transition-all`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => setInspectedItem(item)}
                        className="w-14 h-14 rounded-2xl bg-white border border-pink-200 flex items-center justify-center text-3xl shrink-0 shadow-2xs cursor-pointer hover:scale-105 transition-transform"
                        title="Xem hồ sơ chi tiết"
                      >
                        {item.emoji}
                      </button>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1 text-[10px] font-extrabold">
                          <span className="text-pink-700">#{item.code}</span>
                          <span>·</span>
                          <span className="text-[#5b21b6]">{rStyle.stars}</span>
                        </div>
                        <h3 className="font-display font-bold text-sm sm:text-base text-[#2e1e4b] leading-snug">
                          {item.name}
                        </h3>
                        <div className="text-[11px] font-semibold text-[#6d28d9]">
                          {catMeta.emoji} {catMeta.label}
                          {qty > 0 ? ` · Sở hữu: x${qty}` : ''}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFavoriteGachaItem(item.id)}
                      aria-label="Đánh dấu yêu thích trong Sổ Tay"
                      className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        isFav
                          ? 'bg-rose-500 border-rose-500 text-white'
                          : 'bg-white/90 border-pink-200 text-rose-400 hover:text-rose-600'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <p className="text-xs text-[#4c1d95]/90 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>

                  {item.spiritSpec && (
                    <div className="text-[11px] text-[#5b21b6] bg-white/75 px-2.5 py-1.5 rounded-xl border border-purple-200/80">
                      <strong>Hệ:</strong> {item.spiritSpec.element} ·{' '}
                      <strong>Kỹ năng:</strong> {item.spiritSpec.skills[0]}
                    </div>
                  )}
                </div>

                {/* Bottom Action Footer: Ownership Badge + Equip to Main Screen Button */}
                <div className="pt-2.5 border-t border-pink-200/70 flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold">
                    {isOwned ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Đã mở khóa</span>
                      </span>
                    ) : (
                      <span className="text-[#6d28d9]/70">Chưa quay trúng</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setInspectedItem(item)}
                      className="h-8 px-2.5 rounded-xl bg-white/90 hover:bg-white border border-pink-200 text-[11px] font-bold text-[#4c1d95] cursor-pointer"
                    >
                      Chi tiết
                    </button>

                    <button
                      type="button"
                      onClick={() => equipItemToMainScreen(item)}
                      className={`h-8 px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                        isEquipped
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-95 text-white shadow-2xs'
                      }`}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>
                        {isEquipped
                          ? 'Đang trang bị ✓'
                          : item.category === 'spirit'
                            ? 'Trang bị Linh Thú'
                            : item.category === 'accessory'
                              ? 'Đeo Phụ Kiện'
                              : 'Bày Màn Hình Chính'}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface KawaiiGachaHandbookModalProps {
  open: boolean;
  onClose: () => void;
  onOpenGachaPavilion?: () => void;
}

export const KawaiiGachaHandbookModal: React.FC<KawaiiGachaHandbookModalProps> = ({
  open,
  onClose,
  onOpenGachaPavilion,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-purple-950/45 backdrop-blur-sm tbgm-surface-keep-colors overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Sổ Tay Bộ Sưu Tập Gacha Kawaii Pastel"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl my-auto max-h-[92dvh] flex flex-col rounded-3xl border-2 border-pink-300 bg-gradient-to-br from-[#fff9fd] via-[#faf5ff] to-[#f0f9ff] text-[#2e1e4b] shadow-[0_24px_64px_rgba(91,33,182,0.32)] overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-pink-200 bg-white/85 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 via-fuchsia-500 to-violet-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg text-[#2e1e4b] truncate">
                📖 Sổ Tay Bộ Sưu Tập Gacha &amp; Phòng Trang Bị Màn Hình Chính
              </h2>
              <p className="text-xs text-[#6d28d9] truncate">
                Quản lý Linh Thú độc quyền, Nội thất nhà cửa &amp; Phụ kiện kawaii từ Hộp Quà May Mắn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Sổ Tay Bộ Sưu Tập"
            className="min-w-[40px] min-h-[40px] rounded-full bg-white hover:bg-pink-50 border border-pink-200 text-[#3b1d68] inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Handbook Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <KawaiiGachaHandbookPanel
            compactHeader
            onGoToGachaStage={onOpenGachaPavilion}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Interactive Kawaii Pastel Spirit Pet, Accessory & Furniture Showcase on Main Screen (HomePage.tsx)
 */
export const KawaiiGachaMainScreenShowcase: React.FC = () => {
  const {
    entertainment,
    updateEntertainment,
    setRoute,
    setActiveEntertainmentLocation,
    pushToast,
    castSparkleMagicBurst,
  } = useBakery();

  const {
    ownedItemIdsSet,
    equippedSetup,
    equipItemToMainScreen,
  } = useKawaiiGachaEquipmentActions();

  const [handbookOpen, setHandbookOpen] = useState(false);
  const [petSpeech, setPetSpeech] = useState<string | null>(null);
  const [isPetting, setIsPetting] = useState(false);

  const activeSpiritDisplay = useMemo(() => {
    if (equippedSetup.equippedSpiritItem) {
      return {
        id: equippedSetup.equippedSpiritItem.id,
        name: equippedSetup.equippedSpiritItem.name,
        emoji: equippedSetup.equippedSpiritItem.emoji,
        element: equippedSetup.equippedSpiritItem.spiritSpec?.element || 'Giấc Mơ',
        rarity: equippedSetup.equippedSpiritItem.rarity,
        tagline: equippedSetup.equippedSpiritItem.tagline,
        favoriteFood:
          equippedSetup.equippedSpiritItem.spiritSpec?.favoriteFood || 'Bánh Macaron Dâu',
        level: equippedSetup.activeBakerySpirit?.level || 1,
        affection: equippedSetup.activeBakerySpirit?.affection || 90,
      };
    }
    if (equippedSetup.activeBakerySpirit) {
      return {
        id: equippedSetup.activeBakerySpirit.id,
        name: equippedSetup.activeBakerySpirit.name,
        emoji: equippedSetup.activeBakerySpirit.emoji,
        element: equippedSetup.activeBakerySpirit.element,
        rarity: equippedSetup.activeBakerySpirit.rarity || 'Hiếm',
        tagline:
          equippedSetup.activeBakerySpirit.bio ||
          'Linh thú đáng yêu đang canh giữ quầy bánh ngọt ngào của anh ♡',
        favoriteFood: equippedSetup.activeBakerySpirit.favoriteFood || 'Kẹo Sao Konpeito',
        level: equippedSetup.activeBakerySpirit.level,
        affection: equippedSetup.activeBakerySpirit.affection,
      };
    }
    // Default kawaii preview spirit
    const fallback = KAWAII_GACHA_POOL[0];
    return {
      id: fallback.id,
      name: fallback.name,
      emoji: fallback.emoji,
      element: fallback.spiritSpec?.element || 'Kẹo Bông Ánh Sao',
      rarity: fallback.rarity,
      tagline: fallback.tagline,
      favoriteFood: fallback.spiritSpec?.favoriteFood || 'Macaron Dâu Tuyết',
      level: 1,
      affection: 95,
    };
  }, [equippedSetup]);

  const handlePetCompanion = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / Math.max(1, window.innerWidth);
    const oy = (rect.top + rect.height / 2) / Math.max(1, window.innerHeight);

    bakeryAudio.playLuckyBoxRevealChime(false);
    castSparkleMagicBurst({ x: ox, y: oy }, `💖 ${activeSpiritDisplay.name} vui sướng!`);
    setIsPetting(true);

    const sweetLines = [
      `“Meow~ Cảm ơn anh đã vuốt ve bé ${activeSpiritDisplay.name} nha! Hôm nay tiệm bánh thơm mùi ${activeSpiritDisplay.favoriteFood} quá ♡”`,
      equippedSetup.equippedAccessories.length > 0
        ? `“Bé đang diện ${equippedSetup.equippedAccessories
            .map((a) => `${a.emoji} ${a.name}`)
            .join(' & ')} anh trang bị cho nè, lấp lánh xỉu luôn ✨”`
        : `“Anh mở Sổ Tay Bộ Sưu Tập đeo thêm Phụ Kiện Kawaii cho bé tỏa sáng ngoài màn hình chính nha 🎀”`,
      `“Bé chúc anh một ngày ngập tràn kẹo ngọt và quay Gacha nổ toàn Huyền Thoại (UR) nhé ✦”`,
    ];
    setPetSpeech(sweetLines[Math.floor(Math.random() * sweetLines.length)]);

    updateEntertainment((prev) => ({
      ...prev,
      exp: prev.exp + 15,
      spirits: prev.spirits.map((sp) =>
        sp.id === prev.activeSpiritId
          ? {
              ...sp,
              affection: Math.min(100, sp.affection + 2),
              mood: 100,
            }
          : sp
      ),
    }));

    pushToast(`💖 Đã vuốt ve ${activeSpiritDisplay.name} (+15 EXP & +2 Độ thân thiết)!`, 'sparkle');
    window.setTimeout(() => setIsPetting(false), 750);
  };

  const quickOwnedSpirits = useMemo(
    () =>
      KAWAII_GACHA_POOL.filter(
        (it) => it.category === 'spirit' && ownedItemIdsSet.has(it.id)
      ).slice(0, 6),
    [ownedItemIdsSet]
  );

  const quickOwnedAccessories = useMemo(
    () =>
      KAWAII_GACHA_POOL.filter(
        (it) => it.category === 'accessory' && ownedItemIdsSet.has(it.id)
      ).slice(0, 6),
    [ownedItemIdsSet]
  );

  const openGachaPavilion = () => {
    setHandbookOpen(false);
    setActiveEntertainmentLocation('gacha-hop-qua-may-man');
    setRoute('entertainment');
  };

  return (
    <>
      <section
        aria-label="Góc Linh Thú và Phụ Kiện Gacha Màn Hình Chính"
        className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300/90 bg-gradient-to-br from-[#fff5fa] via-[#faf2ff] to-[#eef8ff] text-[#2e1e4b] shadow-md space-y-5"
      >
        {/* Top Title & Quick Actions Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-pink-600">
              <Sparkles className="w-3.5 h-3.5" />
              <span>GÓC ĐỒNG HÀNH MÀN HÌNH CHÍNH · GACHA &amp; SỔ TAY KAWAII PASTEL</span>
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2e1e4b]">
              🦄 Linh Thú &amp; Phụ Kiện Độc Quyền Của Tiệm Bánh Giấc Mơ ♡
            </h2>
            <p className="text-xs sm:text-sm text-[#5b21b6]/85 leading-relaxed max-w-2xl">
              Trưng bày Linh Thú độc quyền, đeo Phụ Kiện Kawaii và bày Nội Thất Pastel vừa nhận từ Hộp Quà May Mắn ngay trên màn hình chính của tiệm bánh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setHandbookOpen(true)}
              className="min-h-[44px] px-5 rounded-full bg-white hover:bg-pink-50 border-2 border-pink-400 text-xs sm:text-sm font-extrabold text-[#3b1d68] inline-flex items-center gap-2 cursor-pointer shadow-xs transition-transform active:scale-95"
            >
              <BookOpen className="w-4 h-4 text-pink-500" />
              <span>
                Sổ Tay Bộ Sưu Tập ({ownedItemIdsSet.size}/{KAWAII_GACHA_POOL.length})
              </span>
            </button>

            <button
              type="button"
              onClick={openGachaPavilion}
              className="min-h-[44px] px-5 rounded-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 hover:opacity-95 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-md transition-transform active:scale-95"
            >
              <Gift className="w-4 h-4" />
              <span>Quay Gacha &amp; Hộp Quà May Mắn</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Kawaii Pastel Diorama & Quick Equipment Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Column (7 cols): Interactive Kawaii Pastel Bakery Diorama Stage */}
          <div className="lg:col-span-7 rounded-3xl border-2 border-pink-200/90 bg-gradient-to-b from-[#fff0f8] via-[#ffffff] to-[#fdf2f8] p-4 sm:p-5 shadow-inner flex flex-col justify-between gap-4 relative overflow-hidden">
            {/* Top Status Strip inside Diorama */}
            <div className="flex flex-wrap items-center justify-between gap-2 relative z-10">
              <span className="px-3 py-1 rounded-full bg-white/95 border border-pink-300 text-xs font-extrabold text-pink-700 shadow-2xs">
                ✦ Đang đồng hành: {activeSpiritDisplay.name} (Lv.{activeSpiritDisplay.level})
              </span>
              <span className="px-2.5 py-1 rounded-full bg-purple-100/90 border border-purple-300 text-[11px] font-bold text-purple-900">
                Hệ: {activeSpiritDisplay.element} · ♥ {activeSpiritDisplay.affection}%
              </span>
            </div>

            {/* Center Diorama Stage: Spirit Pet + Orbiting Equipped Accessories + Placed Furniture */}
            <div className="py-3 flex flex-col items-center justify-center text-center relative z-10">
              {/* Furniture & Rare Item Backdrop Row */}
              {equippedSetup.equippedFurniture.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                  {equippedSetup.equippedFurniture.map((furn) => (
                    <div
                      key={furn.id}
                      className="px-3 py-1.5 rounded-2xl bg-amber-50/95 border border-amber-300 shadow-2xs inline-flex items-center gap-1.5 text-xs font-bold text-amber-950"
                      title={furn.description}
                    >
                      <span className="text-lg">{furn.emoji}</span>
                      <span>{furn.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Spirit Pet Centerpiece with Orbiting Kawaii Accessories */}
              <div className="relative inline-flex items-center justify-center my-1">
                <div
                  className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-pink-100 via-white to-purple-100 border-4 border-pink-300 shadow-[0_12px_32px_rgba(236,72,153,0.25)] flex items-center justify-center text-6xl sm:text-7xl select-none transition-transform duration-300 ${
                    isPetting ? 'scale-110 rotate-3' : 'tbgm-gacha-box-idle'
                  }`}
                >
                  {activeSpiritDisplay.emoji}
                </div>

                {/* Equipped Kawaii Accessories Adorning the Spirit Pet */}
                {equippedSetup.equippedAccessories.map((acc, idx) => {
                  const posClasses = [
                    '-top-2 -right-4',
                    '-bottom-1 -left-5',
                    '-top-2 -left-4',
                  ];
                  return (
                    <div
                      key={acc.id}
                      title={`Đang đeo: ${acc.name} — ${acc.tagline}`}
                      className={`absolute ${
                        posClasses[idx % posClasses.length]
                      } w-11 h-11 rounded-2xl bg-white border-2 border-pink-400 shadow-md flex items-center justify-center text-2xl animate-bounce`}
                      style={{ animationDuration: `${2.2 + idx * 0.35}s` }}
                    >
                      {acc.emoji}
                    </div>
                  );
                })}
              </div>

              <h3 className="mt-3 font-display font-extrabold text-lg sm:text-xl text-[#2e1e4b]">
                {activeSpiritDisplay.name}
              </h3>
              <p className="text-xs text-[#5b21b6] max-w-md mt-0.5 leading-relaxed">
                {petSpeech || activeSpiritDisplay.tagline}
              </p>

              {/* Equipped Accessory Tags */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                {equippedSetup.equippedAccessories.length > 0 ? (
                  equippedSetup.equippedAccessories.map((acc) => (
                    <span
                      key={acc.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-pink-100/90 border border-pink-300 text-xs font-bold text-pink-950"
                    >
                      <span>{acc.emoji}</span>
                      <span>{acc.name}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-[11px] font-semibold text-[#6d28d9]/80">
                    Chưa đeo Phụ Kiện Kawaii · Bấm &ldquo;Sổ Tay Bộ Sưu Tập&rdquo; để trang bị phụ kiện nhé!
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Interactive Bar inside Diorama */}
            <div className="pt-3 border-t border-pink-200/80 flex flex-wrap items-center justify-between gap-2 relative z-10">
              <button
                type="button"
                onClick={handlePetCompanion}
                className="h-10 px-4 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 hover:opacity-95 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-transform active:scale-95"
              >
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>Vuốt ve &amp; Thưởng bánh (+15 EXP)</span>
              </button>

              <button
                type="button"
                onClick={() => setHandbookOpen(true)}
                className="h-10 px-4 rounded-2xl bg-white hover:bg-pink-50 border border-pink-300 text-xs font-bold text-[#4c1d95] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-pink-500" />
                <span>Đổi Linh Thú / Phụ Kiện</span>
              </button>
            </div>
          </div>

          {/* Right Column (5 cols): Quick-Equip Wardrobe & Collection Overview */}
          <div className="lg:col-span-5 rounded-3xl border border-purple-200/90 bg-white/90 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm sm:text-base text-[#2e1e4b] flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  <span>Tủ Trang Bị Nhanh Ngoài Màn Hình Chính</span>
                </h3>
                <span className="text-[11px] font-mono-num font-bold text-pink-600">
                  {ownedItemIdsSet.size}/{KAWAII_GACHA_POOL.length} đã mở
                </span>
              </div>

              {/* Quick Spirit Switcher */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#4c1d95]">
                  🦄 Đổi nhanh Linh Thú Gacha đã sở hữu:
                </div>
                {quickOwnedSpirits.length === 0 ? (
                  <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs text-[#5b21b6]">
                    Anh chưa mở trúng Linh Thú Gacha độc quyền nào — có thể bấm vào Sổ Tay để xem trước và trang bị thử hoặc vào Sảnh Gacha mở hộp ngay nhé!
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {quickOwnedSpirits.map((sp) => {
                      const active = equippedSetup.equippedSpiritItem?.id === sp.id;
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => equipItemToMainScreen(sp)}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                            active
                              ? 'bg-purple-600 border-purple-600 text-white shadow-2xs'
                              : 'bg-purple-50/80 border-purple-200 text-[#2e1e4b] hover:bg-purple-100'
                          }`}
                        >
                          <span>{sp.emoji}</span>
                          <span className="truncate max-w-[130px]">{sp.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quick Accessory Switcher */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#4c1d95]">
                  🎀 Đeo / tháo nhanh Phụ Kiện Kawaii (Tối đa 3):
                </div>
                {quickOwnedAccessories.length === 0 ? (
                  <div className="p-2.5 rounded-xl bg-pink-50/70 border border-pink-200 text-xs text-[#5b21b6]">
                    Mở Sổ Tay Bộ Sưu Tập để chọn đeo thử Phụ Kiện Kawaii hoặc quay Hộp Quà May Mắn nhận phụ kiện mới!
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {quickOwnedAccessories.map((acc) => {
                      const active = equippedSetup.equippedAccessories.some(
                        (a) => a.id === acc.id
                      );
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => equipItemToMainScreen(acc)}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                            active
                              ? 'bg-pink-500 border-pink-500 text-white shadow-2xs'
                              : 'bg-pink-50/80 border-pink-200 text-[#2e1e4b] hover:bg-pink-100'
                          }`}
                        >
                          <span>{acc.emoji}</span>
                          <span className="truncate max-w-[130px]">{acc.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-purple-200/70 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setHandbookOpen(true)}
                className="h-10 px-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Mở Toàn Bộ Sổ Tay (57 Món Quà)</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <KawaiiGachaHandbookModal
        open={handbookOpen}
        onClose={() => setHandbookOpen(false)}
        onOpenGachaPavilion={openGachaPavilion}
      />
    </>
  );
};
