import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Compass,
  Dices,
  Gift,
  Lock,
  Map as MapIcon,
  Search,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import type { EntertainmentState } from '../../types';
import { useBakery } from '../../context/BakeryContext';
import {
  GGAI_45_MINIGAMES,
  GGAI_CURRENCIES,
  GGAI_PARK_ZONES,
  GGAI_SHOP_CATEGORIES,
  GGAI_SWEET_SHOP_ITEMS,
  type GgaiMinigameDef,
  type GgaiRarity,
  type GgaiShopCategoryId,
  type GgaiShopItem,
  type GgaiZoneId,
} from '../../data/ggaiSweetWorldData';
import {
  addGgaiCurrencyReward,
  GGAI_SWEET_WORLD_EVENT,
  isGgaiSweetWorldSyncEvent,
  readGgaiSweetWorldState,
  writeGgaiSweetWorldState,
  type GgaiSweetWorldState,
} from '../../utils/ggaiSweetWorldStore';
import { LOCAL_MODULES_SYNCED_EVENT } from '../../utils/appSync';
import { getLocalDateKey } from '../../data/entertainmentData';
import { bakeryAudio } from '../../utils/helpers';
import {
  GgaiSweetWorldGameModal,
  type GgaiRewardBurstOpts,
} from '../../components/GgaiSweetWorldGameModal';

interface GgaiSweetWorldViewProps {
  onBack: () => void;
}

type ParkViewTab = 'park' | 'shop' | 'map';

const RARITY_STYLES: Record<GgaiRarity, { bg: string; label: string }> = {
  Common: { bg: 'bg-slate-100 border-slate-300 text-slate-800', label: 'Common' },
  Rare: { bg: 'bg-sky-100 border-sky-300 text-sky-900', label: 'Rare' },
  Epic: { bg: 'bg-purple-100 border-purple-300 text-purple-900', label: 'Epic' },
  Legendary: { bg: 'bg-amber-100 border-amber-400 text-amber-950', label: 'Legendary' },
  Special: { bg: 'bg-pink-100 border-pink-400 text-rose-900', label: 'Special' },
};

const CURRENCY_LIST = Object.values(GGAI_CURRENCIES);

export const GgaiSweetWorldView: React.FC<GgaiSweetWorldViewProps> = React.memo(({ onBack }) => {
  const { characters, isAdmin, updateEntertainment, pushToast } = useBakery();

  const [worldState, setWorldState] = useState<GgaiSweetWorldState>(() =>
    readGgaiSweetWorldState()
  );
  const [activeTab, setActiveTab] = useState<ParkViewTab>('park');
  const [selectedZone, setSelectedZone] = useState<GgaiZoneId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShopCategory, setSelectedShopCategory] = useState<'all' | GgaiShopCategoryId>('all');
  const [selectedShopRarity, setSelectedShopRarity] = useState<'all' | GgaiRarity>('all');
  const [activeGame, setActiveGame] = useState<GgaiMinigameDef | null>(null);

  const todayKey = useMemo(() => getLocalDateKey(), []);

  useEffect(() => {
    const refresh = () => setWorldState(readGgaiSweetWorldState());
    const onSyncEvent = (ev: Event) => {
      if (isGgaiSweetWorldSyncEvent(ev)) refresh();
    };
    const onCustomSync = () => refresh();
    const onStorage = (ev: StorageEvent) => {
      if (!ev.key || ev.key.includes('tbgm_ggai_sweet_world')) refresh();
    };
    window.addEventListener(GGAI_SWEET_WORLD_EVENT, onCustomSync);
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onSyncEvent);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(GGAI_SWEET_WORLD_EVENT, onCustomSync);
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onSyncEvent);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const awardBakeryProgress = useCallback(
    (dreamGain: number, candyGain: number, starGain: number, expGain: number) => {
      updateEntertainment((prev: EntertainmentState) => {
        const nextDream = { ...(prev.dreamBalances || {}) };
        const nextCandy = { ...(prev.candyBalances || {}) };
        const nextStar = { ...(prev.starBalances || {}) };
        nextDream.A = (nextDream.A || 0) + dreamGain;
        nextCandy.A = (nextCandy.A || 0) + candyGain;
        nextStar.A = (nextStar.A || 0) + starGain;
        return {
          ...prev,
          coins: (prev.coins || 0) + dreamGain,
          exp: (prev.exp || 0) + expGain,
          dreamBalances: nextDream,
          candyBalances: nextCandy,
          starBalances: nextStar,
        };
      });
    },
    [updateEntertainment]
  );

  const handleRewardFromModal = useCallback(
    (opts: GgaiRewardBurstOpts) => {
      const next = addGgaiCurrencyReward(opts.currencies, opts.statDelta);
      setWorldState(next);
      bakeryAudio.playSparkleMagicChime();

      const coinGain = Number(opts.currencies.sweetCoins || 0);
      const starGain = Number(opts.currencies.starPoints || 0);
      const heartGain = Number(opts.currencies.loveHearts || 0);
      const dreamDelta = Math.max(120, Math.min(420, Math.round(120 + coinGain * 0.75 + heartGain)));
      const candyDelta = Math.max(60, Math.min(200, Math.round(60 + heartGain * 0.8)));
      const starDelta = Math.max(60, Math.min(200, Math.round(60 + starGain * 0.8)));

      awardBakeryProgress(dreamDelta, candyDelta, starDelta, 150);
      pushToast(opts.toast, 'sparkle');
    },
    [awardBakeryProgress, pushToast]
  );

  const handleRandomMinigame = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * GGAI_45_MINIGAMES.length);
    const chosen = GGAI_45_MINIGAMES[randomIndex] || GGAI_45_MINIGAMES[0];
    if (chosen) {
      bakeryAudio.playSparkleMagicChime();
      setActiveGame(chosen);
    }
  }, []);

  const handleOpenDailyGift = useCallback(() => {
    const first = GGAI_45_MINIGAMES[0];
    if (first) setActiveGame(first);
  }, []);

  const handleOwnerQuickCurrencyBoost = useCallback(() => {
    if (!isAdmin) return;
    const next = addGgaiCurrencyReward({
      sweetCoins: 500,
      loveHearts: 300,
      luckyTickets: 10,
      starPoints: 300,
      eventPoints: 300,
    });
    setWorldState(next);
    bakeryAudio.playSparkleMagicChime();
    pushToast(
      '✨ Đã nạp +500 Xu, +300 Tim, +10 Vé, +300 Sao & +300 Điểm Sự Kiện vào ví Candy Wonderland!',
      'sparkle'
    );
  }, [isAdmin, pushToast]);

  const handleBuyShopItem = useCallback(
    (item: GgaiShopItem) => {
      const current = readGgaiSweetWorldState();
      if (current.ownedShopItemIds.includes(item.id)) return;
      const balance = current.wallet[item.currency] || 0;
      if (balance < item.price) {
        const meta = GGAI_CURRENCIES[item.currency];
        pushToast(
          `Chưa đủ ${meta?.name || item.currency} để mua "${item.name}" (cần ${item.price.toLocaleString('vi-VN')})!`,
          'error'
        );
        return;
      }

      // Unequip any existing item in the same category and equip the newly purchased item
      const sameCategoryIds = new Set(
        GGAI_SWEET_SHOP_ITEMS.filter((x) => x.category === item.category).map((x) => x.id)
      );
      const filteredEquipped = current.equippedShopItemIds.filter((id) => !sameCategoryIds.has(id));

      const next = writeGgaiSweetWorldState({
        ...current,
        wallet: {
          ...current.wallet,
          [item.currency]: Math.max(0, balance - item.price),
        },
        ownedShopItemIds: [...current.ownedShopItemIds, item.id],
        equippedShopItemIds: [...filteredEquipped, item.id],
      });
      setWorldState(next);
      bakeryAudio.playSparkleMagicChime();
      awardBakeryProgress(80, 40, 40, 150);
      pushToast(`🛍️ Đã mua & trang bị "${item.name}" (${item.rarity})!`, 'sparkle');
    },
    [awardBakeryProgress, pushToast]
  );

  const handleToggleEquipShopItem = useCallback(
    (item: GgaiShopItem) => {
      const current = readGgaiSweetWorldState();
      if (!current.ownedShopItemIds.includes(item.id)) return;
      const isEquipped = current.equippedShopItemIds.includes(item.id);
      const sameCategoryIds = new Set(
        GGAI_SWEET_SHOP_ITEMS.filter((x) => x.category === item.category).map((x) => x.id)
      );
      const nextEquipped = isEquipped
        ? current.equippedShopItemIds.filter((id) => id !== item.id)
        : [...current.equippedShopItemIds.filter((id) => !sameCategoryIds.has(id)), item.id];

      const next = writeGgaiSweetWorldState({
        ...current,
        equippedShopItemIds: nextEquipped,
      });
      setWorldState(next);
      bakeryAudio.playSparkleMagicChime();
      pushToast(
        isEquipped
          ? `Đã tháo trang bị "${item.name}".`
          : `✨ Đã trang bị "${item.name}" vào hồ sơ Candy Wonderland!`,
        'sparkle'
      );
    },
    [pushToast]
  );

  const filteredGamesByZone = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GGAI_PARK_ZONES.filter((z) => selectedZone === 'all' || z.id === selectedZone)
      .map((zone) => {
        const games = GGAI_45_MINIGAMES.filter((g) => g.zoneId === zone.id).filter((g) => {
          if (!q) return true;
          return (
            g.titleVi.toLowerCase().includes(q) ||
            g.titleEn.toLowerCase().includes(q) ||
            g.shortDesc.toLowerCase().includes(q) ||
            g.code.includes(q)
          );
        });
        return { zone, games };
      })
      .filter((group) => group.games.length > 0);
  }, [searchQuery, selectedZone]);

  const totalMatchingGames = useMemo(
    () => filteredGamesByZone.reduce((acc, grp) => acc + grp.games.length, 0),
    [filteredGamesByZone]
  );

  const filteredShopItems = useMemo(() => {
    return GGAI_SWEET_SHOP_ITEMS.filter((item) => {
      if (selectedShopCategory !== 'all' && item.category !== selectedShopCategory) return false;
      if (selectedShopRarity !== 'all' && item.rarity !== selectedShopRarity) return false;
      return true;
    });
  }, [selectedShopCategory, selectedShopRarity]);

  const dailyClaimedToday = worldState.dailyGiftLastDate === todayKey;

  const equippedShopObjects = useMemo(() => {
    return worldState.equippedShopItemIds
      .map((id) => GGAI_SWEET_SHOP_ITEMS.find((x) => x.id === id))
      .filter((x): x is GgaiShopItem => Boolean(x));
  }, [worldState.equippedShopItemIds]);

  if (!isAdmin) {
    return (
      <div className="bakery-card rounded-3xl p-8 text-center space-y-4 border-2 border-pink-300">
        <div className="w-14 h-14 rounded-2xl bg-pink-100 text-rose-700 mx-auto flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <h3 className="font-display font-bold text-xl">
          Candy Wonderland (Candy Land) Đã Khóa Riêng Tư 🔒
        </h3>
        <p className="text-sm text-[var(--tbgm-muted)] max-w-md mx-auto">
          Công viên Candy Land đã được gộp vào mục Nhật Ký Kẹo Ngọt và khóa bảo mật hoàn toàn cho riêng Chủ Tiệm.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-5 rounded-full bakery-btn-primary text-xs font-extrabold cursor-pointer"
        >
          Quay lại Góc Giải Trí
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Pastel Hero Header */}
      <section
        className="rounded-3xl p-5 sm:p-7 border-2 border-pink-300/90 shadow-md tbgm-permanent-black space-y-5"
        style={{
          background:
            'linear-gradient(135deg, #FFE6F2 0%, #FFF7EC 38%, #E6F4FE 72%, #F3E8FF 100%)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                className="min-h-[40px] px-3.5 rounded-full bg-white/95 border border-pink-300 hover:bg-pink-50 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quay lại Góc Giải Trí</span>
              </button>
              <span className="text-xs font-extrabold text-rose-700 tracking-wide">
                Cute · Sweet · Pastel · Dreamy · Cozy
              </span>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-4xl text-balance leading-tight">
              🌸 Candy Wonderland — Công Viên 45 Minigame
            </h1>
            <p className="text-xs sm:text-sm font-medium max-w-3xl leading-relaxed opacity-85">
              Candy Wonderland – A Little World of Happiness: 9 khu vực công viên giải trí ngọt ngào với trọn vẹn 45 minigame, hệ thống 5 loại tiền thưởng và Sweet Shop 9 gian hàng trang trí hồ sơ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleOpenDailyGift}
              className="min-h-[44px] px-4 rounded-2xl bg-white/95 hover:bg-rose-50 border-2 border-rose-300 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Gift className="w-4 h-4 text-rose-500" />
              <span>{dailyClaimedToday ? 'Hộp Quà Ngày (Đã Nhận)' : 'Nhận Quà Mỗi Ngày #01'}</span>
            </button>
            <button
              type="button"
              onClick={handleRandomMinigame}
              className="min-h-[44px] px-4 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white border border-pink-600 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <Dices className="w-4 h-4" />
              <span>Chơi Ngẫu Nhiên</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={handleOwnerQuickCurrencyBoost}
                className="min-h-[44px] px-3.5 rounded-2xl bg-purple-100 hover:bg-purple-200 border border-purple-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                title="Chủ Tiệm: +500 cho cả 5 loại tiền thưởng Candy Wonderland"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-700" />
                <span>+500 Quỹ Pastel</span>
              </button>
            )}
          </div>
        </div>

        {/* Part X — 5 Currency Reward System Live Wallet */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {CURRENCY_LIST.map((cur) => {
            const val = worldState.wallet[cur.id] || 0;
            return (
              <div
                key={cur.id}
                className="rounded-2xl p-3 border shadow-2xs flex items-center gap-2.5"
                style={{ backgroundColor: cur.bgHex, borderColor: cur.borderHex }}
              >
                <span className="text-2xl shrink-0">{cur.emoji}</span>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold opacity-80 truncate">{cur.name}</div>
                  <div className="font-mono-num tabular-nums font-extrabold text-sm sm:text-base">
                    {val.toLocaleString('vi-VN')}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main 3 Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-pink-200/80">
          <button
            type="button"
            onClick={() => setActiveTab('park')}
            className={`min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 border ${
              activeTab === 'park'
                ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                : 'bg-white/90 border-pink-200 hover:bg-pink-50'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Công Viên 45 Minigame</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className={`min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 border ${
              activeTab === 'shop'
                ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                : 'bg-white/90 border-pink-200 hover:bg-pink-50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              Sweet Shop · 9 Khu Cửa Hàng ({worldState.ownedShopItemIds.length}/
              {GGAI_SWEET_SHOP_ITEMS.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={`min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 border ${
              activeTab === 'map'
                ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                : 'bg-white/90 border-pink-200 hover:bg-pink-50'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            <span>Bản Đồ 9 Khu Vực &amp; Bộ Sưu Tập</span>
          </button>
        </div>
      </section>

      {/* TAB 1: CÔNG VIÊN 45 MINIGAME */}
      {activeTab === 'park' && (
        <div className="space-y-6">
          {/* Search & Zone Filter Toolbar */}
          <section className="rounded-3xl p-4 sm:p-5 border border-pink-200 bg-white/95 shadow-xs tbgm-permanent-black space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm nhanh trong 45 minigame (ví dụ: Daily Gift, Bánh Quy, Gacha, Soulmate, Sticker...)"
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border border-pink-200 bg-pink-50/40 text-xs sm:text-sm font-semibold focus:outline-none focus:border-pink-400"
                />
              </div>
              <div className="text-xs font-bold opacity-80 whitespace-nowrap px-2">
                Hiển thị <strong className="font-mono-num">{totalMatchingGames}</strong> / 45 minigame
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedZone('all')}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer border transition-colors whitespace-nowrap shrink-0 ${
                  selectedZone === 'all'
                    ? 'bg-pink-500 text-white border-pink-600'
                    : 'bg-pink-50/70 border-pink-200 hover:bg-pink-100'
                }`}
              >
                Tất Cả 9 Khu (45)
              </button>
              {GGAI_PARK_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZone(z.id)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold cursor-pointer border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    selectedZone === z.id
                      ? 'bg-pink-500 text-white border-pink-600'
                      : 'bg-white border-pink-200 hover:bg-pink-50'
                  }`}
                >
                  <span>{z.emoji}</span>
                  <span>{z.title}</span>
                </button>
              ))}
            </div>
          </section>

          {filteredGamesByZone.length === 0 ? (
            <div className="rounded-3xl p-8 text-center border border-pink-200 bg-white/95 tbgm-permanent-black space-y-2">
              <div className="text-3xl">🧁</div>
              <div className="font-bold text-sm">
                Không tìm thấy minigame nào phù hợp với "{searchQuery}".
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedZone('all');
                }}
                className="min-h-[40px] px-4 rounded-xl bg-pink-100 border border-pink-300 text-xs font-extrabold cursor-pointer"
              >
                Xem toàn bộ 45 minigame
              </button>
            </div>
          ) : (
            filteredGamesByZone.map(({ zone, games }) => (
              <section
                key={zone.id}
                className={`tbgm-perf-section rounded-3xl p-4 sm:p-6 border-2 shadow-xs tbgm-permanent-black space-y-4 bg-gradient-to-br ${zone.pastelBg} ${zone.pastelBorder}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-black/10">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-white/90 border border-white flex items-center justify-center text-2xl shadow-2xs shrink-0">
                      {zone.emoji}
                    </div>
                    <div>
                      <div className="text-[11px] font-bold opacity-75">
                        {zone.code} · {zone.badgeText}
                      </div>
                      <h2 className="font-display font-bold text-lg sm:text-xl">{zone.title}</h2>
                    </div>
                  </div>
                  <p className="text-xs font-semibold opacity-80 max-w-md">{zone.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                  {games.map((game) => {
                    const rewardIcons = game.rewardCurrencies
                      .map((c) => GGAI_CURRENCIES[c]?.emoji || '')
                      .join(' ');
                    return (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => setActiveGame(game)}
                        className="tbgm-perf-grid-card rounded-2xl p-4 bg-white/95 border border-black/10 hover:border-pink-400 hover:-translate-y-0.5 transition-transform duration-150 text-left flex flex-col justify-between gap-3 cursor-pointer shadow-2xs"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-2xl">{game.emoji}</span>
                            <span className="font-mono-num text-[11px] font-extrabold opacity-75">
                              #{game.code} · {rewardIcons}
                            </span>
                          </div>
                          <div>
                            <div className="text-[10px] font-bold opacity-65 truncate">
                              {game.titleEn}
                            </div>
                            <h3 className="font-display font-bold text-sm leading-snug">
                              {game.titleVi}
                            </h3>
                          </div>
                          <p className="text-[11px] leading-relaxed opacity-80 line-clamp-3">
                            {game.shortDesc}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-black/8 flex items-center justify-between text-xs font-extrabold text-rose-600">
                          <span>Chơi Minigame</span>
                          <span>→</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      )}

      {/* TAB 2: SWEET SHOP (9 CATEGORIES) */}
      {activeTab === 'shop' && (
        <div className="space-y-5">
          <section className="rounded-3xl p-5 sm:p-6 border-2 border-pink-200 bg-white/95 tbgm-permanent-black space-y-4 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-rose-600">
                  PHẦN XI · HỆ THỐNG CỬA HÀNG SWEET SHOP
                </div>
                <h2 className="font-display font-bold text-xl sm:text-2xl">
                  🛍️ Sweet Shop — 9 Khu Vật Phẩm Trang Trí &amp; Sưu Tầm
                </h2>
                <p className="text-xs font-medium opacity-80 mt-0.5">
                  Dùng 5 loại tiền thưởng kiếm được từ 45 minigame để mua &amp; trang bị Khung Avatar, Nền Hồ Sơ, Sticker, Bảng Tên, Thú Cưng, Gấu Bông, Decor, Bưu Thiếp &amp; Vật Phẩm Mùa.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', 'Common', 'Rare', 'Epic', 'Legendary', 'Special'] as const).map((rar) => (
                  <button
                    key={rar}
                    type="button"
                    onClick={() => setSelectedShopRarity(rar)}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-extrabold border cursor-pointer whitespace-nowrap ${
                      selectedShopRarity === rar
                        ? 'bg-rose-500 text-white border-rose-600'
                        : 'bg-pink-50/70 border-pink-200 hover:bg-pink-100'
                    }`}
                  >
                    {rar === 'all' ? 'Mọi Độ Hiếm' : rar}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {GGAI_SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedShopCategory(cat.id)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold border cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    selectedShopCategory === cat.id
                      ? 'bg-pink-500 text-white border-pink-600'
                      : 'bg-white border-pink-200 hover:bg-pink-50'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {filteredShopItems.map((item) => {
              const owned = worldState.ownedShopItemIds.includes(item.id);
              const equipped = worldState.equippedShopItemIds.includes(item.id);
              const curMeta = GGAI_CURRENCIES[item.currency];
              const rarityStyle = RARITY_STYLES[item.rarity];
              const catMeta = GGAI_SHOP_CATEGORIES.find((c) => c.id === item.category);
              const canAfford = (worldState.wallet[item.currency] || 0) >= item.price;

              return (
                <div
                  key={item.id}
                  className="tbgm-perf-grid-card rounded-3xl p-4 border-2 border-pink-200 bg-white/95 tbgm-permanent-black flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div
                      className="rounded-2xl p-4 flex items-center justify-between border border-black/8"
                      style={{ backgroundColor: item.previewTint }}
                    >
                      <span className="text-4xl">{item.emoji}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-extrabold ${rarityStyle.bg}`}
                      >
                        {rarityStyle.label}
                      </span>
                    </div>

                    <div>
                      <div className="text-[11px] font-bold opacity-70">
                        {catMeta?.emoji} {catMeta?.label || item.categoryLabel}
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs opacity-80 mt-1 leading-relaxed">{item.description}</p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-pink-100 flex items-center justify-between gap-2">
                    <div className="font-mono-num text-xs font-extrabold">
                      {curMeta?.emoji} {item.price.toLocaleString('vi-VN')}
                    </div>

                    {owned ? (
                      <button
                        type="button"
                        onClick={() => handleToggleEquipShopItem(item)}
                        className={`min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border ${
                          equipped
                            ? 'bg-emerald-500 text-white border-emerald-600'
                            : 'bg-pink-100 border-pink-300 hover:bg-pink-200'
                        }`}
                      >
                        {equipped && <Check className="w-3.5 h-3.5" />}
                        <span>{equipped ? 'Đang Trang Bị' : 'Trang Bị'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBuyShopItem(item)}
                        className={`min-h-[40px] px-4 rounded-xl text-xs font-extrabold cursor-pointer border transition-colors ${
                          canAfford
                            ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-600'
                            : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Mua Ngay
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: DIGITAL THEME PARK MAP & PROFILE STUDIO */}
      {activeTab === 'map' && (
        <div className="space-y-6">
          {/* Profile Studio Preview + Equipped Gear */}
          <section className="rounded-3xl p-5 sm:p-6 border-2 border-purple-200 bg-white/95 tbgm-permanent-black space-y-4 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-purple-700">
                  PHẦN XII · HỒ SƠ &amp; KHU CÔNG VIÊN GIẢI TRÍ KỸ THUẬT SỐ
                </div>
                <h2 className="font-display font-bold text-xl sm:text-2xl">
                  🎡 Hồ Sơ Candy Wonderland · Theme: {worldState.profileStudio.themeId}
                </h2>
                <p className="text-xs font-medium opacity-80">
                  {worldState.profileStudio.bio} · Sở hữu {worldState.ownedShopItemIds.length} món Sweet Shop · {worldState.unlockedStickerIds.length} Sticker · {worldState.unlockedPostcardIds.length} Bưu Thiếp
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const studio = GGAI_45_MINIGAMES.find((g) => g.number === 11);
                  if (studio) setActiveGame(studio);
                }}
                className="min-h-[44px] px-4 rounded-2xl bg-purple-100 hover:bg-purple-200 border border-purple-300 text-xs font-extrabold cursor-pointer shrink-0"
              >
                🪞 Chỉnh Hồ Sơ (#11 My Profile Studio)
              </button>
            </div>

            {equippedShopObjects.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-purple-100">
                {equippedShopObjects.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl p-3 border border-purple-200 bg-purple-50/50 flex items-center gap-3"
                  >
                    <span className="text-2xl">{item.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold opacity-70">{item.categoryLabel}</div>
                      <div className="font-bold text-xs truncate">{item.name}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Progress Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
              <div className="rounded-2xl p-3 bg-pink-50 border border-pink-200">
                <div className="text-[11px] font-bold opacity-75">Chuỗi Ngày Quà</div>
                <div className="font-mono-num text-base font-extrabold">
                  {worldState.dailyGiftStreak} ngày
                </div>
              </div>
              <div className="rounded-2xl p-3 bg-sky-50 border border-sky-200">
                <div className="text-[11px] font-bold opacity-75">Gấu &amp; Tarot</div>
                <div className="font-mono-num text-base font-extrabold">
                  {worldState.luckyBearIds.length} / {worldState.drawnTarotIds.length}
                </div>
              </div>
              <div className="rounded-2xl p-3 bg-amber-50 border border-amber-200">
                <div className="text-[11px] font-bold opacity-75">Thẻ Nhân Vật</div>
                <div className="font-mono-num text-base font-extrabold">
                  {worldState.chatbotCardIds.length} thẻ
                </div>
              </div>
              <div className="rounded-2xl p-3 bg-emerald-50 border border-emerald-200">
                <div className="text-[11px] font-bold opacity-75">Sticker &amp; Postcard</div>
                <div className="font-mono-num text-base font-extrabold">
                  {worldState.unlockedStickerIds.length} / {worldState.unlockedPostcardIds.length}
                </div>
              </div>
              <div className="rounded-2xl p-3 bg-purple-50 border border-purple-200">
                <div className="text-[11px] font-bold opacity-75">Thành Tựu</div>
                <div className="font-mono-num text-base font-extrabold">
                  {worldState.claimedAchievementIds.length} / 10
                </div>
              </div>
              <div className="rounded-2xl p-3 bg-rose-50 border border-rose-200">
                <div className="text-[11px] font-bold opacity-75">Tổng Lượt Chơi</div>
                <div className="font-mono-num text-base font-extrabold">
                  {worldState.stats.totalGamesPlayed} lượt
                </div>
              </div>
            </div>
          </section>

          {/* 9 Digital Theme Park Zones Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {GGAI_PARK_ZONES.map((zone) => {
              const zoneGames = GGAI_45_MINIGAMES.filter((g) => g.zoneId === zone.id);
              return (
                <div
                  key={zone.id}
                  className={`tbgm-perf-grid-card rounded-3xl p-5 border-2 shadow-xs tbgm-permanent-black flex flex-col justify-between gap-4 bg-gradient-to-br ${zone.pastelBg} ${zone.pastelBorder}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-3xl">{zone.emoji}</span>
                      <span className="text-[11px] font-extrabold opacity-75">{zone.code}</span>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold opacity-70">{zone.badgeText}</div>
                      <h3 className="font-display font-bold text-lg">{zone.title}</h3>
                      <p className="text-xs opacity-85 mt-1">{zone.subtitle}</p>
                    </div>
                    <div className="space-y-1 pt-1">
                      {zoneGames.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setActiveGame(g)}
                          className="w-full text-left px-3 py-2 rounded-xl bg-white/85 hover:bg-white border border-black/10 text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="truncate">
                            {g.emoji} #{g.code} {g.titleVi}
                          </span>
                          <span className="text-rose-600 shrink-0">Mở</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedZone(zone.id);
                      setActiveTab('park');
                    }}
                    className="min-h-[42px] w-full rounded-2xl bg-white/95 hover:bg-white border border-black/15 text-xs font-extrabold cursor-pointer"
                  >
                    Vào Khu {zone.title} →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Minigame Interactive Modal */}
      {activeGame && (
        <GgaiSweetWorldGameModal
          game={activeGame}
          state={worldState}
          characters={characters}
          onClose={() => setActiveGame(null)}
          onReward={handleRewardFromModal}
        />
      )}
    </div>
  );
});
