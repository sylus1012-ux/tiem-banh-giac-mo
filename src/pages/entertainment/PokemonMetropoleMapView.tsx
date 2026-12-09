import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Grid,
  Map as MapIcon,
  MapPin,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { PokemonAvatar } from '../../components/PokemonAvatar';
import {
  METROPOLE_CONTINENTS,
  METROPOLE_MAP_ROUTES,
  POKEMON_METROPOLE_MAP_ZONES,
  type MetropoleContinentId,
  type MetropoleJumpTarget,
  type MetropoleMapZone,
  type MetropoleZoneActivity,
} from '../../data/pokemonMetropoleMapData';
import {
  POKEMON_ULTIMATE_CURRENCIES,
  type PokemonUltimateWorldState,
} from '../../data/pokemonUltimateTypesAndCategories';
import { BASE_POKEMON_1025 } from '../../data/pokemon1025';
import { bakeryAudio } from '../../utils/helpers';

interface PokemonMetropoleMapViewProps {
  worldState: PokemonUltimateWorldState;
  saveWorldState: (
    updater: (prev: PokemonUltimateWorldState) => PokemonUltimateWorldState
  ) => void;
  onUnlockPokemon: (pokemonId: number) => void;
  onRewardBakery: (coins: number, exp: number, toastText: string) => void;
  onJumpToTarget: (target: MetropoleJumpTarget, linkedShopId?: string) => void;
}

export const PokemonMetropoleMapView: React.FC<PokemonMetropoleMapViewProps> = ({
  worldState,
  saveWorldState,
  onUnlockPokemon,
  onRewardBakery,
  onJumpToTarget,
}) => {
  const [continentFilter, setContinentFilter] = useState<MetropoleContinentId | 'all'>('all');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [lastActionBanner, setLastActionBanner] = useState<{
    emoji: string;
    title: string;
    detail: string;
    rewardText: string;
  } | null>(null);

  const visitedSet = useMemo(
    () => new Set(worldState.visitedMapZones || ['map-prism-plaza']),
    [worldState.visitedMapZones]
  );

  const zoneById = useMemo(() => {
    const m = new Map<string, MetropoleMapZone>();
    for (const z of POKEMON_METROPOLE_MAP_ZONES) m.set(z.id, z);
    return m;
  }, []);

  const activeZone: MetropoleMapZone =
    zoneById.get(worldState.activeMapZoneId) || POKEMON_METROPOLE_MAP_ZONES[0];

  const activeContinent = useMemo(
    () =>
      METROPOLE_CONTINENTS.find((c) => c.id === activeZone.continentId) ||
      METROPOLE_CONTINENTS[0],
    [activeZone.continentId]
  );

  const visibleZones = useMemo(() => {
    if (continentFilter === 'all') return POKEMON_METROPOLE_MAP_ZONES;
    return POKEMON_METROPOLE_MAP_ZONES.filter((z) => z.continentId === continentFilter);
  }, [continentFilter]);

  const currencyMetaMap = useMemo(() => {
    const m = new Map<string, (typeof POKEMON_ULTIMATE_CURRENCIES)[0]>();
    for (const c of POKEMON_ULTIMATE_CURRENCIES) m.set(c.id, c);
    return m;
  }, []);

  const handleSelectZone = (zone: MetropoleMapZone) => {
    const isFirstVisit = !visitedSet.has(zone.id);
    bakeryAudio.playChime(isFirstVisit ? 784 : 659.25);

    saveWorldState((prev) => {
      const nextVisited = prev.visitedMapZones.includes(zone.id)
        ? prev.visitedMapZones
        : [...prev.visitedMapZones, zone.id];
      const nextExploredRegions = prev.collection.exploredRegions.includes(zone.name)
        ? prev.collection.exploredRegions
        : [...prev.collection.exploredRegions, zone.name];

      return {
        ...prev,
        activeMapZoneId: zone.id,
        visitedMapZones: nextVisited,
        currencies: isFirstVisit
          ? {
              ...prev.currencies,
              pokeCoins: (prev.currencies.pokeCoins || 0) + 500,
              safariCoins: (prev.currencies.safariCoins || 0) + 200,
            }
          : prev.currencies,
        experiences: isFirstVisit
          ? {
              ...prev.experiences,
              trainerExp: (prev.experiences.trainerExp || 0) + 250,
            }
          : prev.experiences,
        collection: {
          ...prev.collection,
          exploredRegions: nextExploredRegions,
        },
      };
    });

    if (isFirstVisit) {
      onRewardBakery(
        350,
        280,
        `🗺️ Khám phá vùng đất mới: ${zone.emoji} ${zone.name}! (+500 PokéCoins & +200 Safari Coins)`
      );
      setLastActionBanner({
        emoji: zone.emoji,
        title: `Đã mở khóa điểm bản đồ ${zone.code} · ${zone.name}`,
        detail: zone.description,
        rewardText: '+500 PokéCoins · +200 Safari Coins · +250 Trainer EXP',
      });
    } else {
      setLastActionBanner(null);
    }
  };

  const handleRunZoneActivity = (zone: MetropoleMapZone, activity: MetropoleZoneActivity) => {
    const curMeta = currencyMetaMap.get(activity.currency);
    const featuredId =
      zone.featuredPokemonIds[Math.floor(Math.random() * zone.featuredPokemonIds.length)] || 25;
    const pokeInfo =
      BASE_POKEMON_1025.find((p) => p.id === featuredId) || BASE_POKEMON_1025[24];

    bakeryAudio.playBakeryBell('mission');

    saveWorldState((prev) => {
      const nextVisited = prev.visitedMapZones.includes(zone.id)
        ? prev.visitedMapZones
        : [...prev.visitedMapZones, zone.id];
      const nextCaught = prev.collection.caughtPokemonIds.includes(featuredId)
        ? prev.collection.caughtPokemonIds
        : [...prev.collection.caughtPokemonIds, featuredId];

      return {
        ...prev,
        activeMapZoneId: zone.id,
        visitedMapZones: nextVisited,
        currencies: {
          ...prev.currencies,
          [activity.currency]:
            (prev.currencies[activity.currency] || 0) + activity.currencyAmount,
          pokeCoins:
            activity.currency === 'pokeCoins'
              ? (prev.currencies.pokeCoins || 0) + activity.currencyAmount
              : (prev.currencies.pokeCoins || 0) + 150,
        },
        experiences: {
          ...prev.experiences,
          [activity.expType]: (prev.experiences[activity.expType] || 0) + activity.expAmount,
        },
        venueVisits: {
          ...prev.venueVisits,
          [activity.id]: (prev.venueVisits[activity.id] || 0) + 1,
        },
        collection: {
          ...prev.collection,
          caughtPokemonIds: nextCaught,
        },
      };
    });

    onUnlockPokemon(featuredId);
    const rewardSummary = `+${activity.currencyAmount} ${curMeta?.name || activity.currency} · +${activity.expAmount} EXP · Gặp ${pokeInfo.name}`;
    onRewardBakery(320, 250, `${activity.emoji} ${activity.label} tại ${zone.name}: ${rewardSummary}`);
    setLastActionBanner({
      emoji: activity.emoji,
      title: `${activity.label} · ${zone.name}`,
      detail: activity.flavorResult,
      rewardText: rewardSummary,
    });
  };

  const exploredPct = Math.round(
    (visitedSet.size / POKEMON_METROPOLE_MAP_ZONES.length) * 100
  );

  return (
    <div className="space-y-4">
      {/* Header Controls & Exploration Meter */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <Compass className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>Bản Đồ Siêu Rộng Đại Đô Thị &amp; 6 Lục Địa Pokémon (24 Vùng Đất)</span>
            </h3>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">
              Chạm vào bất kỳ điểm mốc nào trên bản đồ để dịch chuyển tức thì bằng Magnet Train, làm hoạt động vùng miền hoặc bước thẳng vào 14 Shop, Khu Vui Chơi, Nhà Hàng và Công Viên.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-3.5 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-center">
              <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-200">
                ĐÃ KHÁM PHÁ
              </div>
              <div className="font-mono-num font-black text-sm text-emerald-700 dark:text-emerald-300">
                {visitedSet.size}/{POKEMON_METROPOLE_MAP_ZONES.length} ({exploredPct}%)
              </div>
            </div>

            <div className="inline-flex rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 p-1">
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`h-9 px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  viewMode === 'map'
                    ? 'bakery-btn-primary shadow-xs'
                    : 'text-[var(--tbgm-text)] hover:bg-rose-50 dark:hover:bg-white/10'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Bản Đồ 2D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`h-9 px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  viewMode === 'list'
                    ? 'bakery-btn-primary shadow-xs'
                    : 'text-[var(--tbgm-text)] hover:bg-rose-50 dark:hover:bg-white/10'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>24 Vùng</span>
              </button>
            </div>
          </div>
        </div>

        {/* 6 Continent Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setContinentFilter('all')}
            className={`shrink-0 h-9 px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer whitespace-nowrap transition-all ${
              continentFilter === 'all'
                ? 'bakery-btn-primary border-transparent shadow-xs'
                : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
            }`}
          >
            🌍 Toàn Bản Đồ (24)
          </button>
          {METROPOLE_CONTINENTS.map((cont) => {
            const count = POKEMON_METROPOLE_MAP_ZONES.filter(
              (z) => z.continentId === cont.id
            ).length;
            const active = continentFilter === cont.id;
            return (
              <button
                key={cont.id}
                type="button"
                onClick={() => setContinentFilter(cont.id)}
                className={`shrink-0 h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer whitespace-nowrap transition-all inline-flex items-center gap-1.5 ${
                  active
                    ? 'bakery-btn-primary border-transparent shadow-xs'
                    : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
                }`}
              >
                <span>{cont.emoji}</span>
                <span>{cont.shortName}</span>
                <span className="font-mono-num opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Interactive Map Canvas + Active Zone Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT: Interactive 2D World Map or 24-Zone Card Grid */}
        <div className="xl:col-span-8">
          {viewMode === 'map' ? (
            <div className="bakery-card rounded-3xl p-3 sm:p-4 space-y-2.5 overflow-hidden">
              <div className="relative w-full aspect-[16/11] min-h-[380px] sm:min-h-[470px] rounded-2xl overflow-hidden border-2 border-sky-300/90 dark:border-sky-800 bg-gradient-to-br from-sky-200 via-cyan-100 to-indigo-200 dark:from-slate-900 dark:via-sky-950 dark:to-indigo-950 select-none">
                {/* Stylized Ocean Grid & 6 Continents Cartographic SVG */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="mapGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path
                        d="M 10 0 L 0 0 0 10"
                        fill="none"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="0.25"
                      />
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#mapGrid)" />

                  {/* Continent 6: Legendary Archipelago (North & Far Edges) */}
                  <ellipse cx="45" cy="14" rx="22" ry="9" fill="#c7d2fe" fillOpacity="0.65" stroke="#6366f1" strokeWidth="0.4" />
                  <ellipse cx="16" cy="12" rx="9" ry="7" fill="#ddd6fe" fillOpacity="0.72" stroke="#7c3aed" strokeWidth="0.4" />
                  <ellipse cx="84" cy="79" rx="11" ry="8" fill="#a5f3fc" fillOpacity="0.75" stroke="#0891b2" strokeWidth="0.4" />

                  {/* Continent 2: Shop Avenue (West) */}
                  <path
                    d="M 8 24 Q 26 22 30 42 Q 30 62 14 62 Q 6 46 8 24 Z"
                    fill="#fef3c7"
                    fillOpacity="0.86"
                    stroke="#d97706"
                    strokeWidth="0.45"
                  />

                  {/* Continent 1: Central City Lumiose-Sweet (Center) */}
                  <ellipse cx="45" cy="46" rx="16" ry="15" fill="#ffe4e6" fillOpacity="0.9" stroke="#e11d48" strokeWidth="0.5" />

                  {/* Continent 3: Amusement Island (Northeast) */}
                  <path
                    d="M 65 16 Q 92 10 95 30 Q 92 48 72 47 Q 64 34 65 16 Z"
                    fill="#f3e8ff"
                    fillOpacity="0.88"
                    stroke="#9333ea"
                    strokeWidth="0.45"
                  />

                  {/* Continent 4: Culinary Quarter (Southeast) */}
                  <path
                    d="M 53 53 Q 78 51 80 73 Q 68 85 52 75 Q 49 62 53 53 Z"
                    fill="#ffedd5"
                    fillOpacity="0.88"
                    stroke="#ea580c"
                    strokeWidth="0.45"
                  />

                  {/* Continent 5: Mega Park (Southwest) */}
                  <path
                    d="M 16 66 Q 48 64 51 85 Q 40 96 20 90 Q 12 78 16 66 Z"
                    fill="#d1fae5"
                    fillOpacity="0.88"
                    stroke="#059669"
                    strokeWidth="0.45"
                  />

                  {/* Glowing Magnet Train Transit Routes */}
                  {METROPOLE_MAP_ROUTES.map(([fromId, toId]) => {
                    const a = zoneById.get(fromId);
                    const b = zoneById.get(toId);
                    if (!a || !b) return null;
                    const highlighted =
                      a.id === activeZone.id || b.id === activeZone.id;
                    return (
                      <line
                        key={`${fromId}-${toId}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={highlighted ? '#e11d48' : '#475569'}
                        strokeOpacity={highlighted ? 0.85 : 0.35}
                        strokeWidth={highlighted ? 0.65 : 0.35}
                        strokeDasharray={highlighted ? '1.4 0.8' : '1.2 1.2'}
                      />
                    );
                  })}
                </svg>

                {/* Subtle District Watermark Labels */}
                <div className="absolute top-2 left-3 px-2.5 py-1 rounded-lg bg-white/85 dark:bg-slate-900/85 border border-black/10 text-[10px] font-extrabold text-slate-800 dark:text-slate-100 pointer-events-none shadow-2xs">
                  🧭 LA BÀN ĐẠI ĐÔ THỊ · 24 VÙNG
                </div>

                {/* Clickable 24 Landmark Pins */}
                {POKEMON_METROPOLE_MAP_ZONES.map((zone) => {
                  const isActive = zone.id === activeZone.id;
                  const isVisited = visitedSet.has(zone.id);
                  const isDimmed =
                    continentFilter !== 'all' && zone.continentId !== continentFilter;
                  const cont = METROPOLE_CONTINENTS.find((c) => c.id === zone.continentId);

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleSelectZone(zone)}
                      title={`${zone.code} · ${zone.name}`}
                      style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-all duration-150 focus:outline-none ${
                        isActive
                          ? 'z-30 scale-115'
                          : isDimmed
                            ? 'z-10 opacity-30 hover:opacity-80'
                            : 'z-20 hover:z-30 hover:scale-110'
                      }`}
                    >
                      <span
                        className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center text-base sm:text-lg shadow-md border-2 transition-colors ${
                          isActive
                            ? 'bg-rose-600 text-white border-white ring-4 ring-rose-400/50'
                            : isVisited
                              ? 'bg-white text-slate-900 border-emerald-500'
                              : 'bg-white/95 text-slate-900 border-slate-300'
                        }`}
                      >
                        {zone.emoji}
                        {isVisited && !isActive && (
                          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white text-[9px] font-black flex items-center justify-center border border-white">
                            ✓
                          </span>
                        )}
                      </span>
                      <span
                        className={`hidden sm:inline-block absolute left-1/2 -translate-x-1/2 top-full mt-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold whitespace-nowrap shadow-xs border ${
                          isActive
                            ? 'bg-slate-900 text-white border-white/30'
                            : 'bg-white/92 text-slate-900 border-black/10 opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {zone.code} · {zone.name.split(' ').slice(0, 3).join(' ')}
                      </span>
                      {cont && isActive && (
                        <span
                          className="sr-only"
                        >
                          {cont.name}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Compact Legend Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--tbgm-muted)] px-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-bold">
                    <span className="w-3 h-3 rounded-full bg-rose-600 inline-block" /> Đang đứng
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Đã khám phá
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold">
                    <span className="w-3 h-3 rounded-full bg-slate-300 border border-slate-500 inline-block" /> Chưa mở (+500 Xu lần đầu)
                  </span>
                </div>
                <span className="font-mono-num font-bold">
                  Vị trí hiện tại: {activeZone.code} · {activeZone.name}
                </span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleZones.map((zone) => {
                const isActive = zone.id === activeZone.id;
                const isVisited = visitedSet.has(zone.id);
                const cont = METROPOLE_CONTINENTS.find((c) => c.id === zone.continentId);
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleSelectZone(zone)}
                    className={`text-left bakery-card rounded-2xl p-4 border-2 cursor-pointer transition-all flex items-start justify-between gap-3 ${
                      isActive
                        ? 'border-rose-500 ring-2 ring-rose-300/60'
                        : isVisited
                          ? 'border-emerald-300/80 hover:border-rose-400'
                          : 'border-[var(--tbgm-border)] hover:border-rose-400'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono-num text-[10px] font-black">
                          {zone.code}
                        </span>
                        {cont && (
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${cont.badgeClass}`}>
                            {cont.shortName}
                          </span>
                        )}
                        {isVisited && (
                          <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" /> Đã mở
                          </span>
                        )}
                      </div>
                      <div className="font-display font-bold text-sm sm:text-base leading-snug">
                        {zone.emoji} {zone.name}
                      </div>
                      <p className="text-xs text-[var(--tbgm-muted)] line-clamp-2">
                        {zone.description}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-rose-50/90 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center shrink-0">
                      <PokemonAvatar
                        id={zone.featuredPokemonIds[0] || 25}
                        name={zone.name}
                        className="w-10 h-10"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Active Zone Command Inspector */}
        <aside className="xl:col-span-4 bakery-card rounded-3xl p-4 sm:p-5 space-y-4 border-2 border-rose-300/80 dark:border-rose-800">
          <div
            className={`p-3.5 rounded-2xl border bg-gradient-to-r ${activeContinent.bgGradient} border-black/10 tbgm-permanent-black space-y-2`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold ${activeContinent.badgeClass}`}>
                {activeContinent.emoji} {activeContinent.name}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-white/85 font-mono-num text-[10px] font-black">
                {activeZone.code} · Lv.{activeZone.recommendedLevel}+
              </span>
            </div>
            <h4 className="font-display font-bold text-lg leading-snug">
              {activeZone.emoji} {activeZone.name}
            </h4>
            <div className="text-xs font-semibold opacity-90 flex items-center justify-between gap-2 flex-wrap">
              <span>{activeZone.weather}</span>
              <span className="px-2 py-0.5 rounded-md bg-white/80 text-[10px] font-extrabold">
                ✦ {activeZone.highlightBadge}
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] leading-relaxed">
            {activeZone.description}
          </p>

          {/* Featured Pokemon at this Map Zone */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--tbgm-muted)] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
              <span>Pokémon Thường Gặp Tại Khu Vực</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {activeZone.featuredPokemonIds.map((pid) => {
                const p = BASE_POKEMON_1025.find((entry) => entry.id === pid);
                return (
                  <div
                    key={pid}
                    className="p-2 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex flex-col items-center text-center gap-1"
                  >
                    <PokemonAvatar id={pid} name={p?.name || `#${pid}`} className="w-11 h-11" />
                    <span className="text-[11px] font-bold truncate w-full">
                      {p?.name || `#${pid}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Activities */}
          <div className="space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--tbgm-muted)] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
              <span>Hoạt Động Khám Phá Ngay</span>
            </div>
            {activeZone.activities.map((act) => {
              const cur = currencyMetaMap.get(act.currency);
              const doneCount = worldState.venueVisits[act.id] || 0;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => handleRunZoneActivity(activeZone, act)}
                  className="w-full text-left p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-950/30 cursor-pointer transition-all flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-bold text-xs sm:text-sm text-[var(--tbgm-text)]">
                      {act.emoji} {act.label}
                    </div>
                    <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                      +{act.currencyAmount} {cur?.emoji} {cur?.name} · +{act.expAmount} EXP
                      {doneCount > 0 ? ` · Đã làm ${doneCount} lần` : ''}
                    </div>
                  </div>
                  <span className="h-8 px-3 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center shrink-0">
                    Thực Hiện
                  </span>
                </button>
              );
            })}
          </div>

          {/* Direct Jump to Linked Feature (14 Shops / Amusement / Restaurant / Park / Minigames) */}
          {activeZone.jumpTarget && (
            <button
              type="button"
              onClick={() =>
                onJumpToTarget(activeZone.jumpTarget!, activeZone.linkedShopId)
              }
              className="w-full h-11 px-4 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:brightness-105 cursor-pointer transition-all"
            >
              <Navigation className="w-4 h-4" />
              <span>{activeZone.jumpLabel || 'Vào Khu Vực Này'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {/* Live Feedback Banner */}
          {lastActionBanner && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 space-y-1">
              <div className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                {lastActionBanner.emoji} {lastActionBanner.title}
              </div>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                {lastActionBanner.detail}
              </p>
              <div className="text-[11px] font-mono-num font-bold text-emerald-700 dark:text-emerald-200 pt-0.5">
                🎁 {lastActionBanner.rewardText}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
