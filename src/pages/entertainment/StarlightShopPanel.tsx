import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Check,
  CheckCircle2,
  Eye,
  Heart,
  History,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CURRENCIES_BY_ID,
  getPlayerRankByExp,
  getShopLevelByExp,
  RARITIES_BY_ID,
  SHOP_ITEMS_BY_ID,
  STARLIGHT_10_SHOP_LEVELS,
  STARLIGHT_23_SHOP_CATEGORIES,
  STARLIGHT_CURRENCIES,
  STARLIGHT_EXCHANGE_OFFERS,
  STARLIGHT_RARITIES,
  STARLIGHT_SHOP_COLLECTIONS,
  STARLIGHT_SHOP_ITEMS,
  type ShopCategoryId,
  type ShopItemDef,
  type StarlightCurrencyId,
  type StarlightRarity,
} from '../../data/starlightKingdomData';
import {
  checkoutShopCart,
  claimShopCollectionBonus,
  claimStarlightQuest,
  exchangeDuplicateInventoryItem,
  executeCurrencyExchange,
  getEffectiveShopPrice,
  markAllShopNotificationsRead,
  recordRecentlyViewedShopItem,
  refundShopTransaction,
  toggleFavoriteShopItem,
  type StarlightKingdomState,
} from '../../utils/starlightKingdomStore';

interface StarlightShopPanelProps {
  state: StarlightKingdomState;
  onStateChange: (next: StarlightKingdomState) => void;
  onNotify: (message: string, tone?: 'ok' | 'err') => void;
}

type ShopSubTab = 'browse' | 'exchange' | 'collections' | 'history';

export const StarlightShopPanel: React.FC<StarlightShopPanelProps> = ({
  state,
  onStateChange,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<ShopSubTab>('browse');
  const [selectedCategory, setSelectedCategory] = useState<ShopCategoryId | 'all'>('all');
  const [selectedCurrency, setSelectedCurrency] = useState<StarlightCurrencyId | 'all'>('all');
  const [selectedRarity, setSelectedRarity] = useState<StarlightRarity | 'all'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'rarity'>('default');

  const [cart, setCart] = useState<Record<string, number>>({});
  const [showCartCheckout, setShowCartCheckout] = useState(false);
  const [previewItem, setPreviewItem] = useState<ShopItemDef | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const shopLevel = useMemo(() => getShopLevelByExp(state.shopExp), [state.shopExp]);
  const nextShopLevel = useMemo(
    () => STARLIGHT_10_SHOP_LEVELS.find((l) => l.level === shopLevel.level + 1) || null,
    [shopLevel.level]
  );
  const playerRank = useMemo(() => getPlayerRankByExp(state.totalExp), [state.totalExp]);
  const isVipUnlocked = shopLevel.level >= 6 || playerRank.index >= 7;
  const unreadCount = useMemo(
    () => state.shopNotifications.filter((n) => !n.read).length,
    [state.shopNotifications]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const rarityOrder: Record<StarlightRarity, number> = {
      common: 1,
      uncommon: 2,
      rare: 3,
      epic: 4,
      legendary: 5,
      mythical: 6,
    };
    const list = STARLIGHT_SHOP_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedCurrency !== 'all' && item.currency !== selectedCurrency) return false;
      if (selectedRarity !== 'all' && item.rarity !== selectedRarity) return false;
      if (onlyFavorites && !state.favoriteItemIds.includes(item.id)) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => getEffectiveShopPrice(a.id, state.shopExp) - getEffectiveShopPrice(b.id, state.shopExp)
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => getEffectiveShopPrice(b.id, state.shopExp) - getEffectiveShopPrice(a.id, state.shopExp)
      );
    }
    if (sortBy === 'rarity') {
      return [...list].sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]);
    }
    return list;
  }, [
    onlyFavorites,
    searchQuery,
    selectedCategory,
    selectedCurrency,
    selectedRarity,
    sortBy,
    state.favoriteItemIds,
    state.shopExp,
  ]);

  const cartEntries = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([itemId, qty]) => ({
          itemId,
          qty,
          item: SHOP_ITEMS_BY_ID.get(itemId)!,
          unitPrice: getEffectiveShopPrice(itemId, state.shopExp),
        }))
        .filter((e) => Boolean(e.item)),
    [cart, state.shopExp]
  );

  const cartTotalCount = useMemo(
    () => cartEntries.reduce((acc, e) => acc + e.qty, 0),
    [cartEntries]
  );

  const cartTotalsByCurrency = useMemo(() => {
    const totals: Partial<Record<StarlightCurrencyId, number>> = {};
    cartEntries.forEach((e) => {
      totals[e.item.currency] = (totals[e.item.currency] || 0) + e.unitPrice * e.qty;
    });
    return totals;
  }, [cartEntries]);

  const canAffordCart = useMemo(
    () =>
      (Object.entries(cartTotalsByCurrency) as Array<[StarlightCurrencyId, number]>).every(
        ([cId, needed]) => (state.currencies[cId] || 0) >= needed
      ),
    [cartTotalsByCurrency, state.currencies]
  );

  const addToCart = (itemId: string, delta = 1) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[itemId] || 0) + delta);
      if (nextQty === 0) {
        const clone = { ...prev };
        delete clone[itemId];
        return clone;
      }
      return { ...prev, [itemId]: nextQty };
    });
  };

  const handleCheckout = () => {
    const res = checkoutShopCart(cartEntries.map((e) => ({ itemId: e.itemId, qty: e.qty })));
    onStateChange(res.nextState);
    if (res.ok) {
      setCart({});
      setShowCartCheckout(false);
      onNotify(res.message, 'ok');
    } else {
      onNotify(res.message, 'err');
    }
  };

  const handleQuickBuy = (itemId: string) => {
    const res = checkoutShopCart([{ itemId, qty: 1 }]);
    onStateChange(res.nextState);
    onNotify(res.message, res.ok ? 'ok' : 'err');
  };

  const handlePreview = (item: ShopItemDef) => {
    setPreviewItem(item);
    onStateChange(recordRecentlyViewedShopItem(item.id));
  };

  const toggleCompare = (itemId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(itemId)) return prev.filter((id) => id !== itemId);
      if (prev.length >= 2) return [prev[1], itemId];
      return [...prev, itemId];
    });
  };

  const shopQuests = useMemo(
    () => state.quests.filter((q) => q.category === 'shop'),
    [state.quests]
  );

  const duplicateInventoryItems = useMemo(
    () =>
      Object.entries(state.inventory)
        .filter(([, qty]) => qty >= 2)
        .map(([itemId, qty]) => ({ item: SHOP_ITEMS_BY_ID.get(itemId), qty }))
        .filter((x): x is { item: ShopItemDef; qty: number } => Boolean(x.item)),
    [state.inventory]
  );

  const recommendedItems = useMemo(
    () =>
      STARLIGHT_SHOP_ITEMS.filter(
        (i) => i.minShopLevel <= shopLevel.level && !(state.inventory[i.id] > 0) && !i.grantsBoxId
      ).slice(0, 4),
    [shopLevel.level, state.inventory]
  );

  const compareItems = compareIds
    .map((id) => SHOP_ITEMS_BY_ID.get(id))
    .filter((i): i is ShopItemDef => Boolean(i));

  return (
    <div className="space-y-5">
      {/* Shop Level & Cart Header */}
      <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-gradient-to-r from-amber-50 via-white to-rose-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
            CỬA HÀNG CẤP {shopLevel.level}/10 · {shopLevel.nameVi} · GIẢM {shopLevel.discountPct}% TOÀN SHOP {isVipUnlocked ? '· VIP ĐÃ MỞ' : '· VIP TỪ LV.6'}
          </div>
          <div className="text-sm text-slate-600 dark:text-slate-300">
            {nextShopLevel
              ? `Shop EXP: ${state.shopExp.toLocaleString('vi-VN')} / ${nextShopLevel.minShopExp.toLocaleString('vi-VN')} để lên Cấp ${nextShopLevel.level} (${nextShopLevel.nameVi})`
              : `Đạt cấp tối đa Mythical Shop — Giảm ${shopLevel.discountPct}% vĩnh viễn!`}
          </div>
          <div className="w-full max-w-md h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-rose-500"
              style={{
                width: nextShopLevel
                  ? `${Math.min(100, Math.round((state.shopExp / nextShopLevel.minShopExp) * 100))}%`
                  : '100%',
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCartCheckout((v) => !v)}
            className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold text-xs flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            Giỏ Hàng ({cartTotalCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('history');
              onStateChange(markAllShopNotificationsRead());
            }}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            Thông báo {unreadCount > 0 ? `(${unreadCount})` : ''}
          </button>
        </div>
      </div>

      {/* Sub-tab Controls */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'browse' as ShopSubTab, label: '🛍️ 23 Khu Gian Hàng & 8 Tiền Tệ' },
          { id: 'exchange' as ShopSubTab, label: '💱 Quy Đổi Tiền & Trùng Lặp' },
          { id: 'collections' as ShopSubTab, label: '📚 Bộ Sưu Tập & Nhiệm Vụ Shop' },
          { id: 'history' as ShopSubTab, label: `🧾 Lịch Sử (${state.purchaseHistory.length}) & Thông Báo` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === t.id
                ? 'bg-amber-500 border-amber-500 text-white'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Shopping Cart Checkout Confirmation Panel */}
      {showCartCheckout && (
        <div className="rounded-2xl border-2 border-amber-400 dark:border-amber-600 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 shadow-lg">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-amber-600" />
              Xác Nhận Giỏ Hàng ({cartTotalCount} vật phẩm)
            </h3>
            <button
              type="button"
              onClick={() => setShowCartCheckout(false)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {cartEntries.length === 0 ? (
            <p className="text-sm text-slate-500">Giỏ hàng đang trống. Hãy thêm vật phẩm hoặc chọn mua số lượng lớn bên dưới.</p>
          ) : (
            <>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {cartEntries.map((entry) => {
                  const curMeta = CURRENCIES_BY_ID.get(entry.item.currency)!;
                  return (
                    <div key={entry.itemId} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {entry.item.emoji} {entry.item.name}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums">
                          {curMeta.emoji} {entry.unitPrice.toLocaleString('vi-VN')} × {entry.qty} ={' '}
                          <strong>{(entry.unitPrice * entry.qty).toLocaleString('vi-VN')} {curMeta.shortLabel}</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => addToCart(entry.itemId, -1)}
                          className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">{entry.qty}</span>
                        <button
                          type="button"
                          onClick={() => addToCart(entry.itemId, 1)}
                          className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(entry.itemId, -entry.qty)}
                          className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Balance Before / After Preview */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Kiểm tra số dư trước & sau thanh toán:
                </div>
                {(Object.entries(cartTotalsByCurrency) as Array<[StarlightCurrencyId, number]>).map(
                  ([cId, needed]) => {
                    const meta = CURRENCIES_BY_ID.get(cId)!;
                    const before = state.currencies[cId] || 0;
                    const after = before - needed;
                    return (
                      <div
                        key={cId}
                        className="flex items-center justify-between text-xs tabular-nums"
                      >
                        <span>
                          {meta.emoji} {meta.nameVi} (Tổng chi: -{needed.toLocaleString('vi-VN')})
                        </span>
                        <span className={after < 0 ? 'font-bold text-rose-600' : 'font-bold text-emerald-600 dark:text-emerald-400'}>
                          {before.toLocaleString('vi-VN')} → {after.toLocaleString('vi-VN')}
                        </span>
                      </div>
                    );
                  }
                )}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCart({})}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Xóa giỏ
                </button>
                <button
                  type="button"
                  disabled={!canAffordCart}
                  onClick={handleCheckout}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 disabled:opacity-45 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Xác Nhận Thanh Toán
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 1: BROWSE 23 CATEGORIES & 8 CURRENCY SHOPS */}
      {subTab === 'browse' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nguyên liệu, thiết bị, công thức..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ShopCategoryId | 'all')}
              className="md:col-span-3 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              <option value="all">Tất cả 23 Khu Gian Hàng</option>
              {STARLIGHT_23_SHOP_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.nameVi}
                </option>
              ))}
            </select>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value as StarlightCurrencyId | 'all')}
              className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              <option value="all">Cả 8 Shop Tiền Tệ</option>
              {STARLIGHT_CURRENCIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} Shop {c.shortLabel}
                </option>
              ))}
            </select>
            <select
              value={selectedRarity}
              onChange={(e) => setSelectedRarity(e.target.value as StarlightRarity | 'all')}
              className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              <option value="all">6 Độ Hiếm</option>
              {STARLIGHT_RARITIES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nameEn} ({r.nameVi})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`md:col-span-1 px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                onlyFavorites
                  ? 'bg-rose-500 border-rose-500 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
              title="Chỉ hiện danh sách Yêu thích"
            >
              <Heart className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-slate-500 dark:text-slate-400">
              Hiển thị <strong className="text-slate-900 dark:text-white tabular-nums">{filteredItems.length}</strong> vật phẩm · Chọn 2 món nhấn biểu tượng Cân để So Sánh.
            </div>
            <div className="flex items-center gap-1.5">
              {(['default', 'price-asc', 'price-desc', 'rarity'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSortBy(mode)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    sortBy === mode
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mode === 'default' ? 'Mặc định' : mode === 'price-asc' ? 'Giá ↑' : mode === 'price-desc' ? 'Giá ↓' : 'Hiếm nhất'}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Buy (Recently Purchased) & Recommended */}
          {(state.recentlyPurchasedItemIds.length > 0 || recommendedItems.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {recommendedItems.length > 0 && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 space-y-2">
                  <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Gợi Ý Dành Cho Cấp Cửa Hàng Hiện Tại
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recommendedItems.map((item) => {
                      const cur = CURRENCIES_BY_ID.get(item.currency)!;
                      const price = getEffectiveShopPrice(item.id, state.shopExp);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleQuickBuy(item.id)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold hover:border-amber-400 cursor-pointer"
                        >
                          {item.emoji} {item.name} · {cur.emoji} {price}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {state.recentlyPurchasedItemIds.length > 0 && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 space-y-2">
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    ⚡ Mua Nhanh Lại (Quick Buy · Đã Mua Gần Đây)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {state.recentlyPurchasedItemIds.slice(0, 4).map((id) => {
                      const item = SHOP_ITEMS_BY_ID.get(id);
                      if (!item) return null;
                      const cur = CURRENCIES_BY_ID.get(item.currency)!;
                      const price = getEffectiveShopPrice(item.id, state.shopExp);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleQuickBuy(id)}
                          className="px-2.5 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-800 text-[11px] font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                        >
                          {item.emoji} {item.name} · {cur.emoji} {price}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Side-by-side Item Comparison Bar */}
          {compareItems.length > 0 && (
            <div className="rounded-2xl border border-sky-300 dark:border-sky-700 bg-sky-50/70 dark:bg-sky-950/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-sky-800 dark:text-sky-200 flex items-center gap-1.5">
                  <Scale className="w-4 h-4" /> So Sánh Vật Phẩm ({compareItems.length}/2)
                </div>
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-xs font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
                >
                  Đóng so sánh
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {compareItems.map((ci) => {
                  const cur = CURRENCIES_BY_ID.get(ci.currency)!;
                  const rar = RARITIES_BY_ID.get(ci.rarity)!;
                  return (
                    <div key={ci.id} className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 text-xs space-y-1">
                      <div className="font-bold text-slate-900 dark:text-white">{ci.emoji} {ci.name}</div>
                      <div className={rar.textClass}>{rar.nameEn} · {cur.emoji} {getEffectiveShopPrice(ci.id, state.shopExp)} {cur.shortLabel}</div>
                      <div className="tabular-nums text-slate-600 dark:text-slate-300">
                        Chất lượng +{ci.qualityBonus} · Tốc độ +{ci.speedBonus} · Sáng tạo +{ci.creativityBonus}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Shop Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredItems.map((item) => {
              const cur = CURRENCIES_BY_ID.get(item.currency)!;
              const rar = RARITIES_BY_ID.get(item.rarity)!;
              const effPrice = getEffectiveShopPrice(item.id, state.shopExp);
              const ownedQty = item.grantsBoxId
                ? state.boxes[item.grantsBoxId] || 0
                : state.inventory[item.id] || 0;
              const isFav = state.favoriteItemIds.includes(item.id);
              const isComparing = compareIds.includes(item.id);
              const levelLocked = shopLevel.level < item.minShopLevel;
              const vipLocked = Boolean(item.vipOnly && !isVipUnlocked);
              const usedStock = state.shopStockUsed[item.id] || 0;
              const remStock = item.maxStock !== undefined ? Math.max(0, item.maxStock - usedStock) : null;
              const outOfStock = remStock !== null && remStock <= 0;
              const inCartQty = cart[item.id] || 0;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 ${rar.borderClass}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">{item.emoji}</span>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            <span className={`font-bold ${rar.textClass}`}>{rar.nameEn}</span>
                            {' · '}Lv.{item.minShopLevel}
                            {item.vipOnly ? ' · VIP' : ''}
                            {remStock !== null ? ` · Còn ${remStock}` : ' · Không giới hạn'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePreview(item)}
                          title="Xem chi tiết"
                          className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-indigo-600 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(item.id)}
                          title="So sánh"
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${
                            isComparing
                              ? 'bg-sky-500 border-sky-500 text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-sky-600'
                          }`}
                        >
                          <Scale className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onStateChange(toggleFavoriteShopItem(item.id))}
                          title="Yêu thích"
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${
                            isFav
                              ? 'bg-rose-500 border-rose-500 text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-500'
                          }`}
                        >
                          <Heart className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>

                    {(item.qualityBonus > 0 || item.speedBonus > 0 || item.creativityBonus > 0) && (
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                        Chất lượng +{item.qualityBonus} · Tốc độ +{item.speedBonus} · Sáng tạo +{item.creativityBonus}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="tabular-nums">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1">
                        <span>{cur.emoji}</span>
                        <span>{effPrice.toLocaleString('vi-VN')}</span>
                        {effPrice < item.price && (
                          <span className="text-[11px] line-through text-slate-400 font-normal">
                            {item.price.toLocaleString('vi-VN')}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">Đang có: {ownedQty}</div>
                    </div>

                    {levelLocked || vipLocked || outOfStock ? (
                      <span className="text-[11px] font-bold text-slate-400">
                        {outOfStock
                          ? 'Hết suất'
                          : vipLocked
                          ? 'Cần VIP (Lv.6)'
                          : `Mở ở Shop Lv.${item.minShopLevel}`}
                      </span>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => addToCart(item.id, 1)}
                          className="px-2.5 py-1.5 rounded-xl border border-amber-400 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-50 dark:hover:bg-amber-950/40 whitespace-nowrap cursor-pointer"
                        >
                          {inCartQty > 0 ? `Giỏ (${inCartQty}) +` : '+ Giỏ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickBuy(item.id)}
                          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                        >
                          Mua
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CURRENCY & DUPLICATE ITEM EXCHANGE */}
      {subTab === 'exchange' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-amber-500" />
              Quầy Quy Đổi 8 Loại Tiền Tệ
            </h3>
            <div className="space-y-2.5">
              {STARLIGHT_EXCHANGE_OFFERS.map((offer) => {
                const fromC = CURRENCIES_BY_ID.get(offer.fromCurrency)!;
                const toC = CURRENCIES_BY_ID.get(offer.toCurrency)!;
                const canDo = (state.currencies[offer.fromCurrency] || 0) >= offer.fromAmount;
                return (
                  <div
                    key={offer.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{offer.title}</div>
                      <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {fromC.emoji} {offer.fromAmount.toLocaleString('vi-VN')} {fromC.shortLabel} →{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {toC.emoji} +{offer.toAmount.toLocaleString('vi-VN')} {toC.shortLabel}
                        </strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canDo}
                      onClick={() => {
                        const res = executeCurrencyExchange(offer.id);
                        onStateChange(res.nextState);
                        onNotify(res.message, res.ok ? 'ok' : 'err');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 disabled:opacity-40 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Đổi Ngay
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              ♻️ Quy Đổi Vật Phẩm Trùng Lặp (Sở Hữu ≥ 2 Món)
            </h3>
            {duplicateInventoryItems.length === 0 ? (
              <p className="text-xs text-slate-500">
                Hiện chưa có vật phẩm trùng lặp từ 2 món trở lên. Hãy mở thêm rương hoặc mua sắm để quy đổi lấy Tiền Vàng & Kim Cương!
              </p>
            ) : (
              <div className="space-y-2.5">
                {duplicateInventoryItems.map(({ item, qty }) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {item.emoji} {item.name} (Đang có x{qty})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Đổi 1 món dư lấy Tiền Vàng + Kim Cương
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = exchangeDuplicateInventoryItem(item.id);
                        onStateChange(res.nextState);
                        onNotify(res.message, res.ok ? 'ok' : 'err');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Đổi x1
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: COLLECTIONS & SHOP QUESTS */}
      {subTab === 'collections' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {STARLIGHT_SHOP_COLLECTIONS.map((col) => {
              const ownedCount = col.itemIds.filter((id) => (state.inventory[id] || 0) > 0).length;
              const isComplete = ownedCount >= col.itemIds.length;
              const claimed = state.claimedCollectionIds.includes(col.id);
              return (
                <div
                  key={col.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {col.emoji} {col.nameVi}
                    </div>
                    <span className="text-xs font-bold tabular-nums text-amber-600 dark:text-amber-300">
                      {ownedCount} / {col.itemIds.length}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {col.itemIds.map((id) => {
                      const it = SHOP_ITEMS_BY_ID.get(id);
                      const has = (state.inventory[id] || 0) > 0;
                      return (
                        <span
                          key={id}
                          className={`text-[11px] px-2 py-1 rounded-lg border ${
                            has
                              ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-semibold'
                              : 'border-slate-200 dark:border-slate-800 text-slate-400'
                          }`}
                        >
                          {it?.emoji} {it?.name}
                        </span>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-slate-500 tabular-nums">
                      Thưởng: 🪙 {col.bonusGold} · 💎 {col.bonusDiamonds} · 🔮 {col.bonusCrystals}
                    </span>
                    <button
                      type="button"
                      disabled={!isComplete || claimed}
                      onClick={() => {
                        const res = claimShopCollectionBonus(col.id);
                        onStateChange(res.nextState);
                        onNotify(res.message, res.ok ? 'ok' : 'err');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500 disabled:opacity-40 text-white font-bold cursor-pointer"
                    >
                      {claimed ? 'Đã Nhận' : 'Nhận Thưởng Bộ'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Shop Quests */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              🛍️ Nhiệm Vụ Siêu Cửa Hàng
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {shopQuests.map((q) => (
                <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{q.title}</div>
                  <div className="text-[11px] text-slate-500">{q.description}</div>
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span>Tiến độ: {q.progress}/{q.target}</span>
                    <button
                      type="button"
                      disabled={q.status !== 'CLAIMABLE'}
                      onClick={() => {
                        const res = claimStarlightQuest(q.id);
                        onStateChange(res.nextState);
                        onNotify(res.message, res.ok ? 'ok' : 'err');
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-600 disabled:opacity-40 text-white font-bold cursor-pointer"
                    >
                      {q.status === 'CLAIMED' ? 'Đã Nhận' : 'Nhận'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PURCHASE / EXCHANGE HISTORY & NOTIFICATIONS */}
      {subTab === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-amber-500" />
              Lịch Sử Mua Hàng (Hỗ Trợ Hoàn Tiền)
            </h3>
            {state.purchaseHistory.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có giao dịch mua hàng nào.</p>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {state.purchaseHistory.map((tx) => (
                  <div
                    key={tx.txId}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {tx.txId}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(tx.timestamp).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      {tx.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        +{tx.shopExpGained} Shop EXP
                      </span>
                      {tx.refunded ? (
                        <span className="text-rose-500 font-bold">Đã hoàn tiền</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const res = refundShopTransaction(tx.txId);
                            onStateChange(res.nextState);
                            onNotify(res.message, res.ok ? 'ok' : 'err');
                          }}
                          className="text-amber-700 dark:text-amber-300 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Hoàn tiền
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                🔔 Thông Báo Cửa Hàng
              </h3>
              <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                {state.shopNotifications.map((n) => (
                  <div
                    key={n.id}
                    className="text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-slate-700 dark:text-slate-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <span>{n.message}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                💱 Lịch Sử Quy Đổi ({state.exchangeHistory.length})
              </h3>
              {state.exchangeHistory.length === 0 ? (
                <p className="text-xs text-slate-500">Chưa có lượt quy đổi nào.</p>
              ) : (
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {state.exchangeHistory.map((ex) => (
                    <div key={ex.id} className="text-xs flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{ex.label}</span>
                      <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">{ex.detail}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Item Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/65">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{previewItem.emoji}</span>
                <div>
                  <div className={`text-xs font-bold ${RARITIES_BY_ID.get(previewItem.rarity)?.textClass}`}>
                    {RARITIES_BY_ID.get(previewItem.rarity)?.nameEn} · {RARITIES_BY_ID.get(previewItem.rarity)?.nameVi}
                  </div>
                  <h4 className="font-bold text-base text-slate-900 dark:text-white">{previewItem.name}</h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {previewItem.description}
            </p>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1 tabular-nums">
              <div>Chỉ số cộng thêm: Chất lượng +{previewItem.qualityBonus} · Tốc độ +{previewItem.speedBonus} · Sáng tạo +{previewItem.creativityBonus}</div>
              <div>Yêu cầu: Cửa Hàng Cấp {previewItem.minShopLevel} {previewItem.vipOnly ? '· Quyền VIP' : ''}</div>
              <div>
                Giá sau ưu đãi:{' '}
                <strong>
                  {CURRENCIES_BY_ID.get(previewItem.currency)?.emoji}{' '}
                  {getEffectiveShopPrice(previewItem.id, state.shopExp).toLocaleString('vi-VN')}{' '}
                  {CURRENCIES_BY_ID.get(previewItem.currency)?.nameVi}
                </strong>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  handleQuickBuy(previewItem.id);
                  setPreviewItem(null);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold cursor-pointer"
              >
                Mua Ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StarlightShopPanel;
