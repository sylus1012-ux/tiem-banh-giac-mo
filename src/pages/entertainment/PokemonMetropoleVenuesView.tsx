import React, { useMemo, useState } from 'react';
import {
  ChefHat,
  FerrisWheel,
  Heart,
  Sparkles,
  Trees,
  UtensilsCrossed,
} from 'lucide-react';
import { PokemonAvatar } from '../../components/PokemonAvatar';
import {
  POKEMON_AMUSEMENT_ATTRACTIONS,
  POKEMON_PARK_ZONES,
  POKEMON_RESTAURANTS,
  type PokemonAmusementAttraction,
  type PokemonParkZone,
  type PokemonRestaurantDish,
  type PokemonRestaurantWing,
} from '../../data/pokemonMetropoleVenuesData';
import {
  POKEMON_ULTIMATE_CURRENCIES,
  POKEMON_ULTIMATE_RARITIES,
  type PokemonUltimateWorldState,
} from '../../data/pokemonUltimateTypesAndCategories';
import { BASE_POKEMON_1025 } from '../../data/pokemon1025';
import { bakeryAudio } from '../../utils/helpers';

export type MetropoleVenueMode = 'amusement' | 'restaurant' | 'park';

interface PokemonMetropoleVenuesViewProps {
  mode: MetropoleVenueMode;
  onChangeMode: (mode: MetropoleVenueMode) => void;
  worldState: PokemonUltimateWorldState;
  saveWorldState: (
    updater: (prev: PokemonUltimateWorldState) => PokemonUltimateWorldState
  ) => void;
  onUnlockPokemon: (pokemonId: number) => void;
  onRewardBakery: (coins: number, exp: number, toastText: string) => void;
  onToast: (message: string, tone?: 'success' | 'info') => void;
  hideModeSwitcher?: boolean;
}

export const PokemonMetropoleVenuesView: React.FC<PokemonMetropoleVenuesViewProps> = ({
  mode,
  onChangeMode,
  worldState,
  saveWorldState,
  onUnlockPokemon,
  onRewardBakery,
  onToast,
  hideModeSwitcher = false,
}) => {
  const [thrillFilter, setThrillFilter] = useState<string>('all');
  const [activeRestaurantId, setActiveRestaurantId] = useState<string>(
    POKEMON_RESTAURANTS[0].id
  );
  const [activeParkZoneId, setActiveParkZoneId] = useState<string>(
    POKEMON_PARK_ZONES[0].id
  );
  const [liveFeed, setLiveFeed] = useState<{
    emoji: string;
    title: string;
    story: string;
    reward: string;
  } | null>(null);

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

  const filteredAttractions = useMemo(() => {
    if (thrillFilter === 'all') return POKEMON_AMUSEMENT_ATTRACTIONS;
    return POKEMON_AMUSEMENT_ATTRACTIONS.filter((a) => a.thrillLevel === thrillFilter);
  }, [thrillFilter]);

  const activeRestaurant: PokemonRestaurantWing =
    POKEMON_RESTAURANTS.find((r) => r.id === activeRestaurantId) ||
    POKEMON_RESTAURANTS[0];

  const activeParkZone: PokemonParkZone =
    POKEMON_PARK_ZONES.find((z) => z.id === activeParkZoneId) || POKEMON_PARK_ZONES[0];

  // =========================================================================
  // 1. KHU VUI CHƠI ACTION
  // =========================================================================
  const handlePlayAttraction = (attr: PokemonAmusementAttraction) => {
    const cur = currencyMetaMap.get(attr.rewardCurrency)!;
    bakeryAudio.playBakeryBell('mission');

    saveWorldState((prev) => ({
      ...prev,
      currencies: {
        ...prev.currencies,
        [attr.rewardCurrency]:
          (prev.currencies[attr.rewardCurrency] || 0) + attr.rewardAmount,
        festivalTickets:
          attr.rewardCurrency === 'festivalTickets'
            ? (prev.currencies.festivalTickets || 0) + attr.rewardAmount
            : (prev.currencies.festivalTickets || 0) + attr.bonusTickets,
      },
      experiences: {
        ...prev.experiences,
        [attr.expType]: (prev.experiences[attr.expType] || 0) + attr.expAmount,
      },
      venueVisits: {
        ...prev.venueVisits,
        [attr.id]: (prev.venueVisits[attr.id] || 0) + 1,
      },
      amusementTicketsEarned: (prev.amusementTicketsEarned || 0) + attr.bonusTickets,
      collection: {
        ...prev.collection,
        caughtPokemonIds: prev.collection.caughtPokemonIds.includes(attr.hostPokemonId)
          ? prev.collection.caughtPokemonIds
          : [...prev.collection.caughtPokemonIds, attr.hostPokemonId],
      },
    }));

    onUnlockPokemon(attr.hostPokemonId);
    const reward = `+${attr.rewardAmount} ${cur.emoji} ${cur.name} · +${attr.bonusTickets} 🎡 Vé Lễ Hội · +${attr.expAmount} EXP`;
    onRewardBakery(340, 260, `${attr.emoji} Vui chơi tại ${attr.name}: ${reward}`);
    setLiveFeed({
      emoji: attr.emoji,
      title: `${attr.name} (${attr.hostName})`,
      story: attr.winFlavor,
      reward,
    });
  };

  // =========================================================================
  // 2. NHÀ HÀNG POKÉMON ACTIONS (DINE OR SERVE SHIFT)
  // =========================================================================
  const handleDineDish = (wing: PokemonRestaurantWing, dish: PokemonRestaurantDish) => {
    const coins = worldState.currencies.pokeCoins || 0;
    if (coins < dish.priceCoins) {
      onToast(
        `Cần ${dish.priceCoins} PokéCoins để gọi món ${dish.name}. Bạn có thể bấm "Đứng Bếp Phục Vụ" ngay cạnh để kiếm xu miễn phí nhé!`,
        'info'
      );
      return;
    }
    bakeryAudio.playChime(784);
    saveWorldState((prev) => ({
      ...prev,
      currencies: {
        ...prev.currencies,
        pokeCoins: Math.max(0, (prev.currencies.pokeCoins || 0) - dish.priceCoins),
        contestPoints: (prev.currencies.contestPoints || 0) + 220,
      },
      experiences: {
        ...prev.experiences,
        pokemonExp: (prev.experiences.pokemonExp || 0) + dish.expGain,
        trainerExp: (prev.experiences.trainerExp || 0) + Math.round(dish.expGain * 0.6),
      },
      venueVisits: {
        ...prev.venueVisits,
        [`dine-${dish.id}`]: (prev.venueVisits[`dine-${dish.id}`] || 0) + 1,
      },
      parkBondScore: (prev.parkBondScore || 0) + 25,
    }));
    const reward = `+${dish.expGain} Pokémon EXP · +220 🎀 Contest Points · +25 💖 Thân Mật`;
    onRewardBakery(280, 240, `${dish.emoji} Thưởng thức ${dish.name} tại ${wing.name}!`);
    setLiveFeed({
      emoji: dish.emoji,
      title: `Thưởng thức ${dish.name} · ${wing.name}`,
      story: `${wing.chefName} mỉm cười phục vụ món nóng hổi! ${dish.buffText}.`,
      reward,
    });
  };

  const handleServeDishShift = (
    wing: PokemonRestaurantWing,
    dish: PokemonRestaurantDish
  ) => {
    bakeryAudio.playBakeryBell('mission');
    saveWorldState((prev) => ({
      ...prev,
      currencies: {
        ...prev.currencies,
        pokeCoins: (prev.currencies.pokeCoins || 0) + dish.serveRewardCoins,
        contestPoints: (prev.currencies.contestPoints || 0) + 160,
      },
      experiences: {
        ...prev.experiences,
        skillExp: (prev.experiences.skillExp || 0) + dish.expGain,
      },
      venueVisits: {
        ...prev.venueVisits,
        [`serve-${dish.id}`]: (prev.venueVisits[`serve-${dish.id}`] || 0) + 1,
      },
      restaurantOrdersServed: (prev.restaurantOrdersServed || 0) + 1,
      collection: {
        ...prev.collection,
        caughtPokemonIds: prev.collection.caughtPokemonIds.includes(wing.chefPokemonId)
          ? prev.collection.caughtPokemonIds
          : [...prev.collection.caughtPokemonIds, wing.chefPokemonId],
      },
    }));

    onUnlockPokemon(wing.chefPokemonId);
    const reward = `+${dish.serveRewardCoins} 🪙 PokéCoins · +160 🎀 Contest Points · +${dish.expGain} Skill EXP`;
    onRewardBakery(360, 270, `👨‍🍳 Phục vụ thành công ${dish.name}: ${reward}`);
    setLiveFeed({
      emoji: '👨‍🍳',
      title: `Hoàn thành đơn phục vụ ${dish.name}`,
      story: `Thực khách tại ${wing.name} tấm tắc khen ngợi tay nghề của bạn cùng ${wing.chefName}!`,
      reward,
    });
  };

  // =========================================================================
  // 3. CÔNG VIÊN POKÉMON ACTION
  // =========================================================================
  const handleParkAction = (
    zone: PokemonParkZone,
    action: PokemonParkZone['actions'][number]
  ) => {
    const visitorId =
      zone.visitorPokemonIds[Math.floor(Math.random() * zone.visitorPokemonIds.length)] ||
      zone.mascotPokemonId;
    const visitor =
      BASE_POKEMON_1025.find((p) => p.id === visitorId) || BASE_POKEMON_1025[24];

    bakeryAudio.playChime(880);
    saveWorldState((prev) => ({
      ...prev,
      currencies: {
        ...prev.currencies,
        pokeCoins: (prev.currencies.pokeCoins || 0) + action.coinGain,
        safariCoins: (prev.currencies.safariCoins || 0) + 180,
      },
      experiences: {
        ...prev.experiences,
        pokemonExp: (prev.experiences.pokemonExp || 0) + 210,
        trainerExp: (prev.experiences.trainerExp || 0) + 160,
      },
      venueVisits: {
        ...prev.venueVisits,
        [action.id]: (prev.venueVisits[action.id] || 0) + 1,
      },
      parkBondScore: (prev.parkBondScore || 0) + action.bondGain,
      collection: {
        ...prev.collection,
        caughtPokemonIds: prev.collection.caughtPokemonIds.includes(visitorId)
          ? prev.collection.caughtPokemonIds
          : [...prev.collection.caughtPokemonIds, visitorId],
      },
    }));

    onUnlockPokemon(visitorId);
    const reward = `+${action.bondGain} 💖 Gắn Kết · +${action.coinGain} 🪙 PokéCoins · +180 🌿 Safari Coins · Kết bạn ${visitor.name}`;
    onRewardBakery(310, 240, `${action.emoji} ${action.label} tại ${zone.name}: ${reward}`);
    setLiveFeed({
      emoji: action.emoji,
      title: `${action.label} · ${zone.name}`,
      story: `${action.flavor} (Bé ${visitor.name} chạy tới làm quen cùng bạn!)`,
      reward,
    });
  };

  return (
    <div className="space-y-4">
      {/* 3-Venue Mode Switcher Banner */}
      {(!hideModeSwitcher || liveFeed) && (
        <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-3.5">
          {!hideModeSwitcher && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onChangeMode('amusement')}
            className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
              mode === 'amusement'
                ? 'border-purple-500 bg-purple-50/90 dark:bg-purple-950/40 shadow-xs'
                : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-purple-300'
            }`}
          >
            <div className="space-y-0.5">
              <div className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5">
                <FerrisWheel className="w-4 h-4 text-purple-600" />
                <span>🎡 Khu Vui Chơi Pokémon</span>
              </div>
              <div className="text-[11px] text-[var(--tbgm-muted)]">
                12 trò chơi · Tàu lượn · Gắp gấu · Pháo hoa
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 font-mono-num text-xs font-black shrink-0">
              {(worldState.amusementTicketsEarned || 0).toLocaleString('vi-VN')} vé
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeMode('restaurant')}
            className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
              mode === 'restaurant'
                ? 'border-orange-500 bg-orange-50/90 dark:bg-orange-950/40 shadow-xs'
                : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-orange-300'
            }`}
          >
            <div className="space-y-0.5">
              <div className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5">
                <UtensilsCrossed className="w-4 h-4 text-orange-600" />
                <span>🍽️ Nhà Hàng Pokémon</span>
              </div>
              <div className="text-[11px] text-[var(--tbgm-muted)]">
                8 nhà hàng · 24 món · Thưởng thức &amp; Đứng bếp
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-orange-100 dark:bg-orange-950/80 text-orange-800 dark:text-orange-200 font-mono-num text-xs font-black shrink-0">
              {worldState.restaurantOrdersServed || 0} đơn
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeMode('park')}
            className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
              mode === 'park'
                ? 'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/40 shadow-xs'
                : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-emerald-300'
            }`}
          >
            <div className="space-y-0.5">
              <div className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5">
                <Trees className="w-4 h-4 text-emerald-600" />
                <span>🌳 Công Viên Pokémon</span>
              </div>
              <div className="text-[11px] text-[var(--tbgm-muted)]">
                8 khu sinh thái · Picnic · Hồ Milotic · Ngắm sao
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-200 font-mono-num text-xs font-black shrink-0">
              💖 {(worldState.parkBondScore || 0).toLocaleString('vi-VN')}
            </span>
          </button>
            </div>
          )}

        {/* Live Feedback Strip */}
        {liveFeed && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-emerald-50 dark:from-rose-950/40 dark:via-amber-950/30 dark:to-emerald-950/40 border border-rose-300/80 dark:border-rose-700 flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-extrabold">
                {liveFeed.emoji} {liveFeed.title}
              </div>
              <div className="text-xs text-[var(--tbgm-muted)]">{liveFeed.story}</div>
            </div>
            <span className="px-3 py-1 rounded-xl bg-white/90 dark:bg-black/40 border border-black/10 font-mono-num text-[11px] font-bold">
              🎁 {liveFeed.reward}
            </span>
          </div>
        )}
        </section>
      )}

      {/* =================================================================== */}
      {/* MODE 1: KHU VUI CHƠI POKÉMON (12 ATTRACTIONS)                       */}
      {/* =================================================================== */}
      {mode === 'amusement' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'Nhẹ Nhàng', 'Vui Nhộn', 'Cảm Giác Mạnh', 'Lễ Hội Đỉnh Cao'] as const).map(
              (lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setThrillFilter(lvl)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer whitespace-nowrap transition-all ${
                    thrillFilter === lvl
                      ? 'bakery-btn-primary border-transparent shadow-xs'
                      : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-purple-400'
                  }`}
                >
                  {lvl === 'all' ? '🎡 Tất Cả 12 Trò Chơi' : lvl}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAttractions.map((attr) => {
              const cur = currencyMetaMap.get(attr.rewardCurrency)!;
              const rarityDef = rarityMetaMap.get(attr.rarity);
              const playCount = worldState.venueVisits[attr.id] || 0;

              return (
                <div
                  key={attr.id}
                  className="bakery-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 border-2 border-[var(--tbgm-border)] hover:border-purple-400 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-lg bg-purple-600 text-white text-[10px] font-extrabold">
                        {attr.thrillLevel}
                      </span>
                      {rarityDef && (
                        <span
                          className={`px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ${rarityDef.badgeClass}`}
                        >
                          {rarityDef.emoji} {attr.rarity}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <h4 className="font-display font-bold text-base leading-snug">
                          {attr.emoji} {attr.name}
                        </h4>
                        <div className="text-[11px] font-bold text-[var(--tbgm-primary)]">
                          📍 {attr.zone} · MC {attr.hostName}
                        </div>
                        <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                          {attr.description}
                        </p>
                      </div>
                      <div className="w-14 h-14 rounded-2xl bg-purple-50/90 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center shrink-0">
                        <PokemonAvatar
                          id={attr.hostPokemonId}
                          name={attr.hostName}
                          className="w-12 h-12"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[var(--tbgm-border)] flex items-center justify-between gap-2">
                    <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                      <div>
                        +{attr.rewardAmount} {cur.emoji} · +{attr.bonusTickets} 🎡
                      </div>
                      {playCount > 0 && (
                        <div className="text-emerald-700 dark:text-emerald-300 font-bold">
                          Đã chơi {playCount} lượt
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePlayAttraction(attr)}
                      className="h-9 px-3.5 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Chơi Ngay</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 2: NHÀ HÀNG POKÉMON (8 WINGS · 24 DISHES)                      */}
      {/* =================================================================== */}
      {mode === 'restaurant' && (
        <div className="space-y-4">
          {/* 8 Restaurant Selector Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {POKEMON_RESTAURANTS.map((wing) => {
              const active = wing.id === activeRestaurant.id;
              return (
                <button
                  key={wing.id}
                  type="button"
                  onClick={() => {
                    setActiveRestaurantId(wing.id);
                    bakeryAudio.playChime(659.25);
                  }}
                  className={`shrink-0 h-10 px-3.5 rounded-xl text-xs font-bold border cursor-pointer whitespace-nowrap transition-all inline-flex items-center gap-1.5 ${
                    active
                      ? 'bakery-btn-primary border-transparent shadow-xs'
                      : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-orange-400'
                  }`}
                >
                  <span>{wing.emoji}</span>
                  <span>{wing.name.split(' ').slice(0, 4).join(' ')}</span>
                </button>
              );
            })}
          </div>

          {/* Active Restaurant Wing Hero */}
          <div
            className={`bakery-card rounded-3xl p-5 border-2 bg-gradient-to-r ${activeRestaurant.accentGradient} tbgm-permanent-black flex flex-wrap items-center justify-between gap-4`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl bg-white/95 border-2 border-white flex items-center justify-center shrink-0">
                <PokemonAvatar
                  id={activeRestaurant.chefPokemonId}
                  name={activeRestaurant.chefName}
                  className="w-14 h-14"
                />
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-extrabold uppercase tracking-wide opacity-80">
                  👨‍🍳 {activeRestaurant.chefName} · {activeRestaurant.style}
                </div>
                <h4 className="font-display font-bold text-lg sm:text-xl">
                  {activeRestaurant.emoji} {activeRestaurant.name}
                </h4>
                <p className="text-xs sm:text-sm opacity-90">{activeRestaurant.description}</p>
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-white/90 border border-black/10 text-right shrink-0">
              <div className="text-[10px] font-bold opacity-75">SỐ DƯ POKÉCOINS</div>
              <div className="font-mono-num font-black text-base">
                🪙 {(worldState.currencies.pokeCoins || 0).toLocaleString('vi-VN')}
              </div>
            </div>
          </div>

          {/* 3 Signature Dishes of Active Restaurant */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeRestaurant.dishes.map((dish) => {
              const servedCount = worldState.venueVisits[`serve-${dish.id}`] || 0;
              return (
                <div
                  key={dish.id}
                  className="bakery-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 border-2 border-[var(--tbgm-border)] hover:border-orange-400 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="w-13 h-13 rounded-2xl bg-orange-50 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center text-3xl">
                        {dish.emoji}
                      </span>
                      {servedCount > 0 && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 font-mono-num text-[10px] font-black">
                          Đã phục vụ ×{servedCount}
                        </span>
                      )}
                    </div>
                    <h5 className="font-display font-bold text-base leading-snug">
                      {dish.name}
                    </h5>
                    <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                      ✨ {dish.buffText}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[var(--tbgm-border)]">
                    <button
                      type="button"
                      onClick={() => handleDineDish(activeRestaurant, dish)}
                      className="w-full h-9 px-3 rounded-xl border border-orange-400 bg-orange-50/90 dark:bg-orange-950/40 text-orange-900 dark:text-orange-100 text-xs font-extrabold inline-flex items-center justify-between cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-900/50 transition-colors"
                    >
                      <span>🍽️ Thưởng Thức Món</span>
                      <span className="font-mono-num">-{dish.priceCoins} 🪙</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleServeDishShift(activeRestaurant, dish)}
                      className="w-full h-9 px-3 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center justify-between cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1">
                        <ChefHat className="w-3.5 h-3.5" /> Đứng Bếp Phục Vụ
                      </span>
                      <span className="font-mono-num">+{dish.serveRewardCoins} 🪙</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 3: CÔNG VIÊN POKÉMON (8 ZONES)                                 */}
      {/* =================================================================== */}
      {mode === 'park' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT: 8 Park Zones Selector */}
          <div className="lg:col-span-4 bakery-card rounded-3xl p-3.5 space-y-2">
            <div className="px-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--tbgm-muted)]">
              8 Khu Vực Đại Công Viên Pokémon
            </div>
            <div className="space-y-1.5">
              {POKEMON_PARK_ZONES.map((zone) => {
                const isSelected = zone.id === activeParkZone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => {
                      setActiveParkZoneId(zone.id);
                      bakeryAudio.playChime(659.25);
                    }}
                    className={`w-full text-left p-2.5 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-2.5 ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/40 shadow-xs'
                        : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-emerald-300'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-xl bg-white/95 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center shrink-0">
                      <PokemonAvatar
                        id={zone.mascotPokemonId}
                        name={zone.name}
                        className="w-9 h-9"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display font-bold text-xs sm:text-sm truncate">
                        {zone.emoji} {zone.name}
                      </div>
                      <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                        {zone.atmosphere}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Active Park Zone Interactive Sanctuary */}
          <div className="lg:col-span-8 space-y-4">
            <div
              className={`bakery-card rounded-3xl p-5 border-2 bg-gradient-to-r ${activeParkZone.accentGradient} tbgm-permanent-black space-y-3`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-extrabold uppercase tracking-wide opacity-80">
                    🌳 ĐẠI CÔNG VIÊN POKÉMON · {activeParkZone.atmosphere}
                  </div>
                  <h4 className="font-display font-bold text-lg sm:text-xl">
                    {activeParkZone.emoji} {activeParkZone.name}
                  </h4>
                  <p className="text-xs sm:text-sm opacity-90 max-w-2xl">
                    {activeParkZone.description}
                  </p>
                </div>
                <div className="px-3.5 py-2 rounded-2xl bg-white/90 border border-black/10 text-center shrink-0">
                  <div className="text-[10px] font-bold opacity-75">ĐIỂM GẮN KẾT</div>
                  <div className="font-mono-num font-black text-base text-rose-600 inline-flex items-center gap-1">
                    <Heart className="w-4 h-4 fill-current" />
                    {(worldState.parkBondScore || 0).toLocaleString('vi-VN')}
                  </div>
                </div>
              </div>

              {/* Visitor Pokémon Strolling in this Park Zone */}
              <div className="pt-1">
                <div className="text-[11px] font-extrabold opacity-80 mb-1.5">
                  🐾 Pokémon Đang Dạo Chơi Tại Khu Vực Này (Tương tác để kết bạn vào Pokédex):
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeParkZone.visitorPokemonIds.map((pid) => {
                    const poke = BASE_POKEMON_1025.find((p) => p.id === pid);
                    return (
                      <div
                        key={pid}
                        className="px-2.5 py-1.5 rounded-xl bg-white/90 border border-black/10 inline-flex items-center gap-1.5"
                      >
                        <PokemonAvatar
                          id={pid}
                          name={poke?.name || `#${pid}`}
                          className="w-7 h-7"
                        />
                        <span className="text-xs font-bold">{poke?.name || `#${pid}`}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3 Interactive Park Bonding Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {activeParkZone.actions.map((act) => {
                const count = worldState.venueVisits[act.id] || 0;
                return (
                  <div
                    key={act.id}
                    className="bakery-card rounded-3xl p-4 flex flex-col justify-between gap-3 border-2 border-[var(--tbgm-border)] hover:border-emerald-400 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center text-2xl">
                          {act.emoji}
                        </span>
                        {count > 0 && (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 font-mono-num text-[10px] font-black">
                            ×{count} lượt
                          </span>
                        )}
                      </div>
                      <h5 className="font-display font-bold text-sm sm:text-base leading-snug">
                        {act.label}
                      </h5>
                      <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                        +{act.bondGain} 💖 Gắn Kết · +{act.coinGain} 🪙 Xu · +180 🌿 Safari
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleParkAction(activeParkZone, act)}
                      className="w-full h-9 px-3 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>Tương Tác Ngay</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
