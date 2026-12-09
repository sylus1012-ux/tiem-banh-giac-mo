import React, { useEffect, useMemo, useState } from 'react';
import {
  Backpack,
  Gift,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import { PokemonAvatar } from '../../components/PokemonAvatar';
import {
  POKEMON_METROPOLE_14_SHOPS,
  type PokemonShopDef,
  type PokemonShopItemDef,
} from '../../data/pokemonMetropoleShopsData';
import {
  POKEMON_ULTIMATE_CURRENCIES,
  POKEMON_ULTIMATE_RARITIES,
  type PokemonUltimateWorldState,
} from '../../data/pokemonUltimateTypesAndCategories';
import { bakeryAudio } from '../../utils/helpers';

interface PokemonMetropoleShopsViewProps {
  worldState: PokemonUltimateWorldState;
  saveWorldState: (
    updater: (prev: PokemonUltimateWorldState) => PokemonUltimateWorldState
  ) => void;
  onRewardBakery: (coins: number, exp: number, toastText: string) => void;
  onToast: (message: string, tone?: 'success' | 'info') => void;
  initialShopId?: string | null;
}

export const PokemonMetropoleShopsView: React.FC<PokemonMetropoleShopsViewProps> = ({
  worldState,
  saveWorldState,
  onRewardBakery,
  onToast,
  initialShopId,
}) => {
  const [selectedShopId, setSelectedShopId] = useState<string>(
    initialShopId || POKEMON_METROPOLE_14_SHOPS[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [showBagModal, setShowBagModal] = useState(false);

  useEffect(() => {
    if (initialShopId && POKEMON_METROPOLE_14_SHOPS.some((s) => s.id === initialShopId)) {
      setSelectedShopId(initialShopId);
    }
  }, [initialShopId]);

  const currencyMetaMap = useMemo(() => {
    const m = new Map<string, (typeof POKEMON_ULTIMATE_CURRENCIES)[0]>();
    for (const c of POKEMON_ULTIMATE_CURRENCIES) m.set(c.id, c);
    return m;
  }, []);

  const rarityMetaMap = useMemo(() => {
    const m = new Map<string, (typeof POKEMON_ULTIMATE_RARITIES)[0]>();
    for (const r of POKEMON_ULTIMATE_RARITIES) m.set(r.id, r);
    return m;
  }, []);

  const activeShop: PokemonShopDef =
    POKEMON_METROPOLE_14_SHOPS.find((s) => s.id === selectedShopId) ||
    POKEMON_METROPOLE_14_SHOPS[0];

  const activeCurrencyMeta = currencyMetaMap.get(activeShop.currency)!;
  const activeCurrencyBalance = worldState.currencies[activeShop.currency] || 0;

  const totalOwnedCount = useMemo(
    () =>
      Object.values(worldState.purchasedShopItems || {}).reduce(
        (sum, qty) => sum + (Number(qty) || 0),
        0
      ),
    [worldState.purchasedShopItems]
  );

  const ownedItemsList = useMemo(() => {
    const list: { shop: PokemonShopDef; item: PokemonShopItemDef; qty: number }[] = [];
    for (const shop of POKEMON_METROPOLE_14_SHOPS) {
      for (const item of shop.items) {
        const qty = worldState.purchasedShopItems?.[item.id] || 0;
        if (qty > 0) list.push({ shop, item, qty });
      }
    }
    return list;
  }, [worldState.purchasedShopItems]);

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return POKEMON_METROPOLE_14_SHOPS;
    return POKEMON_METROPOLE_14_SHOPS.filter(
      (shop) =>
        shop.name.toLowerCase().includes(q) ||
        shop.district.toLowerCase().includes(q) ||
        shop.keeperName.toLowerCase().includes(q) ||
        shop.items.some((item) => item.name.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleBuyItem = (shop: PokemonShopDef, item: PokemonShopItemDef) => {
    const balance = worldState.currencies[shop.currency] || 0;
    const curMeta = currencyMetaMap.get(shop.currency)!;

    if (balance < item.price) {
      onToast(
        `Chưa đủ ${curMeta.name} (Cần ${item.price.toLocaleString('vi-VN')}, hiện có ${balance.toLocaleString('vi-VN')}). Hãy nhận Voucher Mua Sắm hoặc chơi Khu Vui Chơi / Nhà Hàng để kiếm thêm nhé!`,
        'info'
      );
      return;
    }

    bakeryAudio.playBakeryBell('mission');

    saveWorldState((prev) => {
      const nextPurchased = {
        ...(prev.purchasedShopItems || {}),
        [item.id]: ((prev.purchasedShopItems || {})[item.id] || 0) + 1,
      };

      const nextCollection = { ...prev.collection };
      if (item.collectionKind === 'tcg') {
        if (!nextCollection.tcgCards.includes(item.name)) {
          nextCollection.tcgCards = [item.name, ...nextCollection.tcgCards].slice(0, 150);
        }
      } else if (item.collectionKind === 'outfit') {
        if (!nextCollection.unlockedOutfits.includes(item.name)) {
          nextCollection.unlockedOutfits = [
            item.name,
            ...nextCollection.unlockedOutfits,
          ].slice(0, 150);
        }
      } else if (item.collectionKind === 'badge') {
        if (!nextCollection.earnedBadges.includes(item.name)) {
          nextCollection.earnedBadges = [item.name, ...nextCollection.earnedBadges].slice(
            0,
            150
          );
        }
      } else {
        if (!nextCollection.collectedItems.includes(item.name)) {
          nextCollection.collectedItems = [
            item.name,
            ...nextCollection.collectedItems,
          ].slice(0, 200);
        }
      }

      return {
        ...prev,
        currencies: {
          ...prev.currencies,
          [shop.currency]: Math.max(0, (prev.currencies[shop.currency] || 0) - item.price),
        },
        experiences: {
          ...prev.experiences,
          collectionExp: (prev.experiences.collectionExp || 0) + 180,
          trainerExp: (prev.experiences.trainerExp || 0) + 120,
        },
        purchasedShopItems: nextPurchased,
        collection: nextCollection,
      };
    });

    onRewardBakery(
      260,
      200,
      `🛍️ Đã mua ${item.emoji} ${item.name} tại ${shop.name}! (+180 Collection EXP)`
    );
  };

  const handleClaimShopVoucher = (shop: PokemonShopDef) => {
    const curMeta = currencyMetaMap.get(shop.currency)!;
    const bonusAmount = 600;
    bakeryAudio.playChime(880);
    saveWorldState((prev) => ({
      ...prev,
      currencies: {
        ...prev.currencies,
        [shop.currency]: (prev.currencies[shop.currency] || 0) + bonusAmount,
      },
    }));
    onToast(
      `🎁 ${shop.keeperName} tặng bạn +${bonusAmount.toLocaleString('vi-VN')} ${curMeta.emoji} ${curMeta.name} để thỏa thích mua sắm tại ${shop.name}!`,
      'success'
    );
  };

  return (
    <div className="space-y-4">
      {/* Header & 7-Currency Compact Wallet */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <Store className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>Phố Thương Mại 14 Cửa Hàng Pokémon (70 Vật Phẩm Chuyên Biệt)</span>
            </h3>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">
              Quy tụ trọn bộ 14 cửa hàng từ Poké Mart, Rèn Bóng Apricorn, Chợ Berry, Đá Tiến Hóa, TM Lab, Mega/Tera, Thời Trang, Thẻ TCG Holo cho tới Hầm Huyền Thoại số 14.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowBagModal((v) => !v)}
            className="h-10 px-4 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shrink-0 shadow-xs"
          >
            <Backpack className="w-4 h-4" />
            <span>
              {showBagModal ? 'Đóng Túi Đồ' : `Túi Đồ Đã Mua (${totalOwnedCount})`}
            </span>
          </button>
        </div>

        {/* Live 7-Currency Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {POKEMON_ULTIMATE_CURRENCIES.map((cur) => {
            const isShopCurrency = cur.id === activeShop.currency;
            return (
              <div
                key={cur.id}
                className={`px-2.5 py-2 rounded-xl border text-center transition-all ${cur.colorClass} tbgm-permanent-black ${
                  isShopCurrency ? 'ring-2 ring-rose-500 scale-[1.02]' : 'opacity-90'
                }`}
              >
                <div className="text-[10px] font-bold truncate">
                  {cur.emoji} {cur.name}
                </div>
                <div className="font-mono-num font-black text-sm">
                  {(worldState.currencies[cur.id] || 0).toLocaleString('vi-VN')}
                </div>
              </div>
            );
          })}
        </div>

        {/* Search across 14 shops */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm trong 14 shop hoặc tên vật phẩm (VD: Master Ball, TCG, Gấu bông)..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-xs sm:text-sm"
          />
        </div>
      </section>

      {/* Owned Purchased Bag Drawer */}
      {showBagModal && (
        <section className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-emerald-400/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display font-bold text-base flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-emerald-600" />
              <span>Kho Vật Phẩm Đã Mua Từ 14 Cửa Hàng ({totalOwnedCount} món)</span>
            </h4>
            <button
              type="button"
              onClick={() => setShowBagModal(false)}
              className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
            >
              Thu gọn
            </button>
          </div>
          {ownedItemsList.length === 0 ? (
            <p className="text-xs text-[var(--tbgm-muted)]">
              Bạn chưa mua vật phẩm nào. Chọn một trong 14 cửa hàng bên dưới để rinh ngay món đồ yêu thích về bộ sưu tập nhé!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ownedItemsList.map(({ shop, item, qty }) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      {item.emoji} {item.name}
                    </div>
                    <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                      {shop.code} · {shop.name}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 font-mono-num text-xs font-black shrink-0">
                    ×{qty}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 14-Shop Directory + Active Shop Showroom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT: 14 Shops Directory */}
        <div className="lg:col-span-4 bakery-card rounded-3xl p-3.5 space-y-2 max-h-[680px] overflow-y-auto">
          <div className="px-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--tbgm-muted)] flex items-center justify-between">
            <span>Danh Sách 14 Cửa Hàng</span>
            <span className="font-mono-num">{filteredShops.length}/14 Shop</span>
          </div>
          <div className="space-y-1.5">
            {filteredShops.map((shop) => {
              const isSelected = shop.id === activeShop.id;
              const cur = currencyMetaMap.get(shop.currency)!;
              const ownedInShop = shop.items.reduce(
                (s, it) => s + (worldState.purchasedShopItems?.[it.id] || 0),
                0
              );
              return (
                <button
                  key={shop.id}
                  type="button"
                  onClick={() => {
                    setSelectedShopId(shop.id);
                    bakeryAudio.playChime(659.25);
                  }}
                  className={`w-full text-left p-2.5 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40 shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-300'
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-white/95 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center shrink-0">
                    <PokemonAvatar
                      id={shop.keeperPokemonId}
                      name={shop.keeperName}
                      className="w-9 h-9"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono-num font-black text-rose-600 dark:text-rose-300">
                        {shop.code}
                      </span>
                      <span className="text-[10px] font-bold text-[var(--tbgm-muted)]">
                        {cur.emoji} {cur.name}
                      </span>
                    </div>
                    <div className="font-display font-bold text-xs sm:text-sm truncate">
                      {shop.emoji} {shop.name}
                    </div>
                    <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                      {shop.keeperName}
                      {ownedInShop > 0 ? ` · Đã mua ${ownedInShop}` : ''}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Active Shop Showroom */}
        <div className="lg:col-span-8 space-y-4">
          {/* Shop Banner */}
          <div
            className={`bakery-card rounded-3xl p-5 border-2 bg-gradient-to-r ${activeShop.accentGradient} tbgm-permanent-black space-y-3`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-2xl bg-white/95 border-2 border-white flex items-center justify-center shadow-xs shrink-0">
                  <PokemonAvatar
                    id={activeShop.keeperPokemonId}
                    name={activeShop.keeperName}
                    className="w-14 h-14"
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white font-mono-num text-[11px] font-black">
                      {activeShop.code} / 14
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-white/85 text-[11px] font-bold">
                      📍 {activeShop.district}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-lg sm:text-xl leading-snug">
                    {activeShop.emoji} {activeShop.name}
                  </h4>
                  <p className="text-xs sm:text-sm opacity-90">{activeShop.description}</p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="px-3.5 py-2 rounded-2xl bg-white/90 border border-black/10 text-right">
                  <div className="text-[10px] font-bold opacity-75">
                    SỐ DƯ {activeCurrencyMeta.name.toUpperCase()}
                  </div>
                  <div className="font-mono-num font-black text-base">
                    {activeCurrencyMeta.emoji}{' '}
                    {activeCurrencyBalance.toLocaleString('vi-VN')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleClaimShopVoucher(activeShop)}
                  className="h-8 px-3 rounded-xl bg-slate-900 text-white text-[11px] font-extrabold inline-flex items-center gap-1.5 hover:bg-slate-800 cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Nhận Voucher +600 {activeCurrencyMeta.emoji}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 5 Items Grid of Selected Shop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {activeShop.items.map((item) => {
              const ownedQty = worldState.purchasedShopItems?.[item.id] || 0;
              const rarityDef = rarityMetaMap.get(item.rarity);
              const canAfford = activeCurrencyBalance >= item.price;

              return (
                <div
                  key={item.id}
                  className="bakery-card rounded-3xl p-4 flex flex-col justify-between gap-3 border-2 border-[var(--tbgm-border)] hover:border-rose-400 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {rarityDef && (
                        <span
                          className={`px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ${rarityDef.badgeClass}`}
                        >
                          {rarityDef.emoji} {item.rarity}
                        </span>
                      )}
                      {ownedQty > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 font-mono-num text-[10px] font-black">
                          Đang có: ×{ownedQty}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-2.5">
                      <span className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center text-2xl shrink-0">
                        {item.emoji}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <h5 className="font-display font-bold text-sm sm:text-base leading-snug">
                          {item.name}
                        </h5>
                        <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                          {item.effectText}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[var(--tbgm-border)] flex items-center justify-between gap-2">
                    <div className="font-mono-num font-black text-sm text-[var(--tbgm-text)]">
                      {activeCurrencyMeta.emoji} {item.price.toLocaleString('vi-VN')}{' '}
                      <span className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                        {activeCurrencyMeta.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBuyItem(activeShop, item)}
                      className={`h-9 px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                        canAfford
                          ? 'bakery-btn-primary shadow-xs'
                          : 'border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/25 text-[var(--tbgm-muted)]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Mua Ngay</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
