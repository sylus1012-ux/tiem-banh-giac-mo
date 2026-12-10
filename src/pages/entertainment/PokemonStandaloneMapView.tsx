import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Gift,
  MapPin,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { PokemonAvatar } from '../../components/PokemonAvatar';
import { BASE_POKEMON_1025 } from '../../data/pokemon1025';
import {
  createEmptyMapSaveEntry,
  loadPokemon15MapsState,
  POKEMON_15_EXTRA_MAPS_BY_ID,
  POKEMON_15_MAPS_STORAGE_KEY,
  type Pokemon15MapsProgressState,
  type PokemonMapSpot,
  type PokemonStandaloneMapDef,
} from '../../data/pokemon15ExtraMapsData';
import { loadPokemonUltimateWorldState } from '../../data/pokemonUltimateCatalog';
import {
  POKEMON_ULTIMATE_CURRENCIES,
  POKEMON_ULTIMATE_STORAGE_KEY,
} from '../../data/pokemonUltimateTypesAndCategories';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../../utils/appSync';
import { triggerSweetHarvestEffect } from '../../utils/confetti';
import { bakeryAudio } from '../../utils/helpers';

interface PokemonStandaloneMapViewProps {
  mapId: string;
  onBack: () => void;
}

export const PokemonStandaloneMapView: React.FC<PokemonStandaloneMapViewProps> = ({
  mapId,
  onBack,
}) => {
  const { entertainment, updateEntertainment, rewardActivity, pushToast } = useBakery();
  const mapDef: PokemonStandaloneMapDef | undefined = POKEMON_15_EXTRA_MAPS_BY_ID[mapId];

  const [saveState, setSaveState] = useState<Pokemon15MapsProgressState>(() =>
    loadPokemon15MapsState()
  );
  const [wildEncounter, setWildEncounter] = useState<{
    pokemonId: number;
    name: string;
    shiny: boolean;
  } | null>(null);
  const [actionBanner, setActionBanner] = useState<{
    emoji: string;
    title: string;
    detail: string;
    rewardText: string;
  } | null>(null);

  useEffect(() => {
    const onSynced = (ev: Event) => {
      const detail = (ev as CustomEvent<{ keys?: string[] }>).detail;
      if (
        !detail?.keys ||
        detail.keys.includes(POKEMON_15_MAPS_STORAGE_KEY)
      ) {
        setSaveState(loadPokemon15MapsState());
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced);
  }, []);

  const persistMapState = useCallback(
    (updater: (prev: Pokemon15MapsProgressState) => Pokemon15MapsProgressState) => {
      setSaveState((prev) => {
        const next = updater(prev);
        const stamped: Pokemon15MapsProgressState = {
          ...next,
          updatedAt: Date.now(),
        };
        try {
          window.localStorage.setItem(
            POKEMON_15_MAPS_STORAGE_KEY,
            JSON.stringify(stamped)
          );
          notifyLocalModuleMutated(POKEMON_15_MAPS_STORAGE_KEY);
        } catch {
          // Ignore quota error
        }
        return stamped;
      });
    },
    []
  );

  const creditPokemonWallet = useCallback(
    (currencyId: string, amount: number, trainerExpGain: number, discoveredPokeId?: number) => {
      try {
        const curWorld = loadPokemonUltimateWorldState();
        const prevOwned = curWorld.collection.caughtPokemonIds || [];
        const nextCaught =
          discoveredPokeId && !prevOwned.includes(discoveredPokeId)
            ? [...prevOwned, discoveredPokeId]
            : prevOwned;

        const updatedWorld = {
          ...curWorld,
          currencies: {
            ...curWorld.currencies,
            [currencyId]:
              ((curWorld.currencies as Record<string, number>)[currencyId] || 0) + amount,
            pokeCoins:
              currencyId === 'pokeCoins'
                ? (curWorld.currencies.pokeCoins || 0) + amount
                : (curWorld.currencies.pokeCoins || 0) + Math.round(amount * 0.4),
          },
          experiences: {
            ...curWorld.experiences,
            trainerExp: (curWorld.experiences.trainerExp || 0) + trainerExpGain,
          },
          collection: {
            ...curWorld.collection,
            caughtPokemonIds: nextCaught,
          },
        };
        window.localStorage.setItem(
          POKEMON_ULTIMATE_STORAGE_KEY,
          JSON.stringify(updatedWorld)
        );
        notifyLocalModuleMutated(POKEMON_ULTIMATE_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    },
    []
  );

  const currencyMetaMap = useMemo(() => {
    const m = new Map<string, (typeof POKEMON_ULTIMATE_CURRENCIES)[0]>();
    for (const c of POKEMON_ULTIMATE_CURRENCIES) m.set(c.id, c);
    return m;
  }, []);

  if (!mapDef) {
    return (
      <div className="bakery-card rounded-3xl p-8 text-center space-y-4">
        <div className="text-3xl">🗺️</div>
        <h2 className="font-display font-bold text-xl">Không tìm thấy bản đồ này</h2>
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-5 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer"
        >
          Quay lại Góc Giải Trí
        </button>
      </div>
    );
  }

  const mapEntry = saveState.maps[mapDef.id] || createEmptyMapSaveEntry(mapDef);
  const visitedSet = new Set(mapEntry.visitedSpotIds);
  const claimedRelicSet = new Set(mapEntry.claimedRelicIds);
  const activeSpot: PokemonMapSpot =
    mapDef.spots.find((s) => s.id === mapEntry.activeSpotId) || mapDef.spots[0];
  const exploredCount = visitedSet.size;
  const exploredPct = Math.round((exploredCount / mapDef.spots.length) * 100);
  const ownedPokemonSet = new Set(entertainment.ownedPokemonIds || []);

  const handleSelectSpot = (spot: PokemonMapSpot) => {
    const isFirstVisit = !visitedSet.has(spot.id);
    bakeryAudio.playChime(isFirstVisit ? 784 : 659.25);

    persistMapState((prev) => {
      const cur = prev.maps[mapDef.id] || createEmptyMapSaveEntry(mapDef);
      const nextVisited = cur.visitedSpotIds.includes(spot.id)
        ? cur.visitedSpotIds
        : [...cur.visitedSpotIds, spot.id];
      return {
        ...prev,
        totalExplorations: prev.totalExplorations + (isFirstVisit ? 1 : 0),
        maps: {
          ...prev.maps,
          [mapDef.id]: {
            ...cur,
            activeSpotId: spot.id,
            visitedSpotIds: nextVisited,
          },
        },
      };
    });

    if (isFirstVisit) {
      creditPokemonWallet('pokeCoins', 350, 220, spot.companionPokemonId);
      rewardActivity({
        locationId: mapDef.id,
        coins: 420,
        exp: 360,
        toastText: `🗺️ Khám phá tọa độ mới [${spot.name}] trên ${mapDef.shortTitle}!`,
      });
    }
  };

  const handleDoSpotActivity = (spot: PokemonMapSpot) => {
    const companion = BASE_POKEMON_1025[spot.companionPokemonId - 1];
    const curMeta = currencyMetaMap.get(spot.pokeCurrency);

    persistMapState((prev) => {
      const cur = prev.maps[mapDef.id] || createEmptyMapSaveEntry(mapDef);
      const nextVisited = cur.visitedSpotIds.includes(spot.id)
        ? cur.visitedSpotIds
        : [...cur.visitedSpotIds, spot.id];
      return {
        ...prev,
        totalExplorations: prev.totalExplorations + 1,
        maps: {
          ...prev.maps,
          [mapDef.id]: {
            ...cur,
            activeSpotId: spot.id,
            visitedSpotIds: nextVisited,
            completedActionCount: cur.completedActionCount + 1,
          },
        },
      };
    });

    creditPokemonWallet(spot.pokeCurrency, spot.pokeAmount, 280, spot.companionPokemonId);

    if (companion && !ownedPokemonSet.has(companion.id)) {
      updateEntertainment((prev) => ({
        ...prev,
        ownedPokemonIds: prev.ownedPokemonIds.includes(companion.id)
          ? prev.ownedPokemonIds
          : [...prev.ownedPokemonIds, companion.id],
      }));
    }

    bakeryAudio.playBakeryBell('mission');
    triggerSweetHarvestEffect({ emojis: [spot.emoji, '✨', '🌈'] });

    const rewardSummary = `+${spot.pokeAmount} ${curMeta?.emoji || '🪙'} · +${spot.rewardCoins} Dream · +${spot.rewardExp} EXP`;
    rewardActivity({
      locationId: mapDef.id,
      coins: spot.rewardCoins,
      exp: spot.rewardExp,
      toastText: `${spot.emoji} ${spot.activityLabel}: ${rewardSummary}`,
    });

    setActionBanner({
      emoji: spot.emoji,
      title: `${spot.name} — ${spot.activityLabel}`,
      detail: spot.flavorSuccess,
      rewardText: rewardSummary,
    });
  };

  const handleClaimRelic = (relicId: string, unlockSpots: number, relicName: string, relicEmoji: string) => {
    if (claimedRelicSet.has(relicId)) return;
    if (exploredCount < unlockSpots) {
      pushToast(`Hãy khám phá đủ ${unlockSpots}/8 tọa độ trên bản đồ để mở báu vật này nhé!`, 'info');
      return;
    }

    persistMapState((prev) => {
      const cur = prev.maps[mapDef.id] || createEmptyMapSaveEntry(mapDef);
      if (cur.claimedRelicIds.includes(relicId)) return prev;
      return {
        ...prev,
        maps: {
          ...prev.maps,
          [mapDef.id]: {
            ...cur,
            claimedRelicIds: [...cur.claimedRelicIds, relicId],
          },
        },
      };
    });

    creditPokemonWallet('treasureTokens', 450, 400);
    bakeryAudio.playBakeryBell('special');
    triggerSweetHarvestEffect({ emojis: [relicEmoji, '💎', '✨'], isBulk: true });
    rewardActivity({
      locationId: mapDef.id,
      coins: 680,
      exp: 395,
      toastText: `${relicEmoji} Đã nhận báu vật [${relicName}] của ${mapDef.shortTitle}!`,
    });
  };

  const handleFindNativePokemon = () => {
    const pool = mapDef.featuredPokemonIds;
    const pickedId = pool[Math.floor(Math.random() * pool.length)] || 25;
    const poke = BASE_POKEMON_1025[pickedId - 1] || BASE_POKEMON_1025[24];
    const isShiny = Math.random() < 0.14;

    setWildEncounter({
      pokemonId: poke.id,
      name: poke.name,
      shiny: isShiny,
    });
    bakeryAudio.playChime(isShiny ? 987.77 : 783.99);
  };

  const handleBefriendEncounter = () => {
    if (!wildEncounter) return;
    const { pokemonId, name, shiny } = wildEncounter;

    updateEntertainment((prev) => ({
      ...prev,
      ownedPokemonIds: prev.ownedPokemonIds.includes(pokemonId)
        ? prev.ownedPokemonIds
        : [...prev.ownedPokemonIds, pokemonId],
    }));

    persistMapState((prev) => {
      const cur = prev.maps[mapDef.id] || createEmptyMapSaveEntry(mapDef);
      return {
        ...prev,
        maps: {
          ...prev.maps,
          [mapDef.id]: {
            ...cur,
            friendedPokemonIds: cur.friendedPokemonIds.includes(pokemonId)
              ? cur.friendedPokemonIds
              : [...cur.friendedPokemonIds, pokemonId],
            shinyFoundCount: cur.shinyFoundCount + (shiny ? 1 : 0),
          },
        },
      };
    });

    creditPokemonWallet('safariCoins', shiny ? 650 : 380, shiny ? 450 : 260, pokemonId);
    bakeryAudio.playBakeryBell('mission');
    triggerSweetHarvestEffect({ emojis: ['🤝', '⚡', shiny ? '✨' : '🌸'] });
    rewardActivity({
      locationId: mapDef.id,
      coins: shiny ? 750 : 480,
      exp: 390,
      toastText: `🤝 Đã kết bạn với ${shiny ? '✨ Shiny ' : ''}${name} tại ${mapDef.shortTitle}!`,
    });
    setWildEncounter(null);
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Standalone Map Header */}
      <div className="bakery-card rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border-2 border-[var(--tbgm-border)]">
        <div className="space-y-1.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg bg-[var(--tbgm-primary)] text-white text-[10px] font-black">
              MAP {String(mapDef.mapNumber).padStart(2, '0')} / 15 · KHU RIÊNG BIỆT
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] text-[11px] font-bold">
              {mapDef.weather}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <span>{mapDef.emoji}</span>
            <span>{mapDef.name}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-3xl">
            {mapDef.description}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-3.5 py-2 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-center">
            <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              TIẾN ĐỘ MAP
            </div>
            <div className="font-mono-num font-black text-base text-emerald-800 dark:text-emerald-200">
              {exploredCount}/{mapDef.spots.length} ({exploredPct}%)
            </div>
          </div>
          <button
            type="button"
            onClick={onBack}
            aria-label="Đóng bản đồ"
            className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Action Feedback Banner */}
      {actionBanner && (
        <div className="rounded-2xl p-4 bg-gradient-to-r from-rose-50 via-amber-50 to-emerald-50 dark:from-rose-950/40 dark:via-amber-950/30 dark:to-emerald-950/40 border border-rose-300 dark:border-rose-700 flex flex-wrap items-center justify-between gap-2 shadow-xs">
          <div className="space-y-0.5">
            <div className="font-display font-bold text-sm">
              {actionBanner.emoji} {actionBanner.title}
            </div>
            <div className="text-xs text-[var(--tbgm-muted)]">{actionBanner.detail}</div>
          </div>
          <span className="px-3 py-1 rounded-xl bg-white/90 dark:bg-black/40 border border-[var(--tbgm-border)] font-mono-num text-xs font-extrabold">
            🎁 {actionBanner.rewardText}
          </span>
        </div>
      )}

      {/* Main Grid: Left Interactive 2D Map Board + Right Station Details & Native Pokemon */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 2D Interactive Map Board */}
        <section className="lg:col-span-7 bakery-card rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base sm:text-lg flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[var(--tbgm-primary)]" />
              <span>Bản Đồ 2D Tương Tác ({mapDef.spots.length} Tọa Độ)</span>
            </h2>
            <span className="text-[11px] font-bold text-[var(--tbgm-muted)]">
              Chạm từng điểm để di chuyển &amp; nhận quà
            </span>
          </div>

          <div
            className={`relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-3xl border-2 border-[var(--tbgm-border)] bg-gradient-to-br ${mapDef.mapGradient} overflow-hidden shadow-inner ${
              mapDef.isDarkTheme
                ? 'tbgm-permanent-white text-white'
                : 'tbgm-permanent-black text-slate-900'
            }`}
          >
            {/* Route Path SVG */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <polyline
                fill="none"
                stroke={mapDef.isDarkTheme ? 'rgba(255,255,255,0.45)' : 'rgba(225,29,72,0.42)'}
                strokeWidth="0.9"
                strokeDasharray="2.2 1.8"
                points={mapDef.spots.map((s) => `${s.x},${s.y}`).join(' ')}
              />
            </svg>

            {/* Map Coordinate Nodes */}
            {mapDef.spots.map((spot) => {
              const isSelected = spot.id === activeSpot.id;
              const isVisited = visitedSet.has(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleSelectSpot(spot)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-transform ${
                    isSelected ? 'scale-115 z-20' : 'hover:scale-110 z-10'
                  }`}
                  title={`${spot.code}: ${spot.name}`}
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl border-2 flex items-center justify-center text-lg shadow-md transition-all ${
                      isSelected
                        ? 'bg-[var(--tbgm-primary)] text-white border-white ring-4 ring-rose-400/50'
                        : isVisited
                          ? 'bg-white/95 text-slate-900 border-emerald-500'
                          : 'bg-white/85 text-slate-800 border-slate-300 opacity-90'
                    }`}
                  >
                    <span>{spot.emoji}</span>
                  </div>
                  <div className="hidden sm:block mt-0.5 px-1.5 py-0.5 rounded-md bg-white/90 text-slate-900 text-[9px] font-extrabold shadow-xs whitespace-nowrap border border-black/10">
                    {spot.code}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Spot Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {mapDef.spots.map((spot) => {
              const isSelected = spot.id === activeSpot.id;
              const isVisited = visitedSet.has(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleSelectSpot(spot)}
                  className={`p-2 rounded-xl border text-left cursor-pointer transition-all flex items-center gap-2 min-w-0 ${
                    isSelected
                      ? 'border-rose-500 bg-rose-50/95 dark:bg-rose-950/50 shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 hover:border-rose-300'
                  }`}
                >
                  <span className="text-base shrink-0">{spot.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold truncate flex items-center gap-1">
                      <span className="truncate">{spot.name}</span>
                      {isVisited && (
                        <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                      {spot.code} · {spot.kind}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Column: Active Station Card + Native Pokemon Encounter + 3 Map Relics */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active Spot Inspector */}
          <section className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300/70 dark:border-rose-700/60">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 text-[10px] font-black">
                  <MapPin className="w-3 h-3" />
                  <span>{activeSpot.code} · {activeSpot.kind}</span>
                </div>
                <h3 className="font-display font-bold text-lg sm:text-xl leading-snug">
                  {activeSpot.emoji} {activeSpot.name}
                </h3>
                <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                  {activeSpot.description}
                </p>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-rose-50/90 dark:bg-black/35 border border-[var(--tbgm-border)] flex items-center justify-center shrink-0 p-1">
                <PokemonAvatar
                  id={activeSpot.companionPokemonId}
                  name={`Pokemon #${activeSpot.companionPokemonId}`}
                  className="w-full h-full"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--tbgm-border)] flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                Quà: <strong className="text-[var(--tbgm-text)]">+{activeSpot.rewardCoins} Dream</strong> ·{' '}
                <strong className="text-[var(--tbgm-text)]">+{activeSpot.rewardExp} EXP</strong> ·{' '}
                <strong className="text-[var(--tbgm-text)]">+{activeSpot.pokeAmount} {currencyMetaMap.get(activeSpot.pokeCurrency)?.emoji || '🪙'}</strong>
              </div>
              <button
                type="button"
                onClick={() => handleDoSpotActivity(activeSpot)}
                className="h-10 px-4 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{activeSpot.activityLabel}</span>
              </button>
            </div>
          </section>

          {/* Native Wild Pokemon Finder on this Map */}
          <section className="bakery-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Pokémon Bản Địa Trên Map</span>
              </h3>
              <button
                type="button"
                onClick={handleFindNativePokemon}
                className="h-9 px-3.5 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Tìm Pokémon</span>
              </button>
            </div>

            {wildEncounter ? (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-rose-50 dark:from-amber-950/40 dark:to-rose-950/40 border-2 border-amber-400/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-white/90 dark:bg-black/40 border border-[var(--tbgm-border)] flex items-center justify-center shrink-0">
                    <PokemonAvatar
                      id={wildEncounter.pokemonId}
                      name={wildEncounter.name}
                      shiny={wildEncounter.shiny}
                      className="w-12 h-12"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-black text-amber-700 dark:text-amber-300">
                      {wildEncounter.shiny ? '✨ GẶP SHINY HIẾM!' : '⚡ GẶP POKÉMON BẢN ĐỊA!'}
                    </div>
                    <div className="font-display font-bold text-base truncate">
                      {wildEncounter.name}
                    </div>
                    <div className="text-[11px] text-[var(--tbgm-muted)]">
                      Pokédex #{String(wildEncounter.pokemonId).padStart(4, '0')}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleBefriendEncounter}
                  className="h-9 px-3.5 rounded-xl bakery-btn-primary text-xs font-extrabold cursor-pointer shrink-0"
                >
                  Kết Bạn &amp; Lưu
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {mapDef.featuredPokemonIds.map((pid) => {
                  const p = BASE_POKEMON_1025[pid - 1];
                  const owned = ownedPokemonSet.has(pid);
                  return (
                    <div
                      key={pid}
                      className={`shrink-0 w-16 p-1.5 rounded-2xl border text-center ${
                        owned
                          ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35'
                          : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25'
                      }`}
                    >
                      <PokemonAvatar
                        id={pid}
                        name={p?.name || `#${pid}`}
                        className="w-11 h-11 mx-auto"
                      />
                      <div className="text-[10px] font-bold truncate mt-0.5">
                        {p?.name || `#${pid}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3 Map Relics & Completion Badge */}
          <section className="bakery-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>3 Báu Vật &amp; Huy Hiệu Map</span>
              </h3>
              <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                Đã nhận {claimedRelicSet.size}/3
              </span>
            </div>

            <div className="space-y-2">
              {mapDef.relics.map((relic) => {
                const claimed = claimedRelicSet.has(relic.id);
                const ready = exploredCount >= relic.unlockSpots;
                return (
                  <div
                    key={relic.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 ${
                      claimed
                        ? 'border-emerald-400 bg-emerald-50/75 dark:bg-emerald-950/35'
                        : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{relic.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{relic.name}</div>
                        <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                          {relic.description}
                        </div>
                      </div>
                    </div>
                    {claimed ? (
                      <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 shrink-0">
                        ✓ Đã nhận
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          handleClaimRelic(relic.id, relic.unlockSpots, relic.name, relic.emoji)
                        }
                        className={`h-8 px-3 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0 ${
                          ready
                            ? 'bakery-btn-primary'
                            : 'border border-[var(--tbgm-border)] opacity-60'
                        }`}
                      >
                        <Gift className="w-3 h-3" />
                        <span>{exploredCount}/{relic.unlockSpots}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
