import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Heart, Search, Sparkles, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../components/KonpeitoIcon';
import { PokemonAvatar } from '../../components/PokemonAvatar';
import {
  BASE_POKEMON_1025,
  GENERATION_RANGES,
  loadOfficialPokemonNames,
  loadPokemonLiveDetails,
  POKEMON_TYPE_LABELS_VI,
  POKEMON_TYPES,
  type PokemonEntry,
  type PokemonLiveDetails,
} from '../../data/pokemon1025';

interface Pokedex1025ViewProps {
  onBack: () => void;
  onOpenWildLocation?: (locationId: string) => void;
  embedded?: boolean;
}

export const Pokedex1025View: React.FC<Pokedex1025ViewProps> = ({
  onBack,
  onOpenWildLocation,
  embedded = false,
}) => {
  const { entertainment, updateEntertainment, rewardActivity } = useBakery();

  const [nameMap, setNameMap] = useState<Record<number, string>>({});
  const [query, setQuery] = useState('');
  const [genFilter, setGenFilter] = useState<number>(0);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [ownedFilter, setOwnedFilter] = useState<'all' | 'owned' | 'unowned' | 'fav'>('all');
  const [showShiny, setShowShiny] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PokemonEntry | null>(null);
  const [modalShiny, setModalShiny] = useState(false);
  const [liveDetails, setLiveDetails] = useState<PokemonLiveDetails | null>(null);

  const pageSize = 36;

  useEffect(() => {
    let mounted = true;
    void loadOfficialPokemonNames().then((map) => {
      if (mounted && Object.keys(map).length > 0) setNameMap(map);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) {
      setLiveDetails(null);
      return;
    }
    setModalShiny(showShiny);
    let mounted = true;
    setLiveDetails(null);
    void loadPokemonLiveDetails(selected.id).then((details) => {
      if (mounted && details) setLiveDetails(details);
    });
    return () => {
      mounted = false;
    };
  }, [selected, showShiny]);

  const catalog = useMemo(() => {
    if (Object.keys(nameMap).length === 0) return BASE_POKEMON_1025;
    return BASE_POKEMON_1025.map((p) => ({
      ...p,
      name: nameMap[p.id] || p.name,
    }));
  }, [nameMap]);

  const ownedSet = useMemo(
    () => new Set(entertainment.ownedPokemonIds),
    [entertainment.ownedPokemonIds]
  );
  const favSet = useMemo(
    () => new Set(entertainment.favoritePokemonIds),
    [entertainment.favoritePokemonIds]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((p) => {
      if (genFilter > 0 && p.generation !== genFilter) return false;
      if (typeFilter !== 'all' && !p.types.includes(typeFilter)) return false;
      if (ownedFilter === 'owned' && !ownedSet.has(p.id)) return false;
      if (ownedFilter === 'unowned' && ownedSet.has(p.id)) return false;
      if (ownedFilter === 'fav' && !favSet.has(p.id)) return false;
      if (q) {
        const numStr = String(p.id).padStart(4, '0');
        return (
          p.name.toLowerCase().includes(q) ||
          numStr.includes(q) ||
          String(p.id) === q ||
          p.region.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [catalog, query, genFilter, typeFilter, ownedFilter, ownedSet, favSet]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleFav = (id: number) => {
    updateEntertainment((prev) => {
      const has = prev.favoritePokemonIds.includes(id);
      return {
        ...prev,
        favoritePokemonIds: has
          ? prev.favoritePokemonIds.filter((x) => x !== id)
          : [...prev.favoritePokemonIds, id],
      };
    });
  };

  const handleCatchMission = () => {
    const unowned = catalog.filter((p) => !ownedSet.has(p.id));
    if (unowned.length === 0) {
      rewardActivity({
        locationId: 'bach-khoa-pokemon',
        coins: 450,
        exp: 60,
        badge: '🏆 Bậc Thầy Pokédex 1.025',
        toastText: 'Bạn đã hoàn thiện 100% Bách Khoa 1.025 loài! 🏆',
      });
      return;
    }
    const caught = unowned[Math.floor(Math.random() * unowned.length)];
    updateEntertainment((prev) => ({
      ...prev,
      ownedPokemonIds: Array.from(new Set([...prev.ownedPokemonIds, caught.id])),
    }));
    rewardActivity({
      locationId: 'bach-khoa-pokemon',
      coins: 420,
      exp: 35,
      toastText: `Nhiệm vụ sưu tầm thành công! Mở khóa #${String(caught.id).padStart(4, '0')} ${caught.name} ⚡`,
    });
  };

  const progressPct = Math.round((entertainment.ownedPokemonIds.length / 1025) * 1000) / 10;

  const modalTypes =
    liveDetails && liveDetails.types.length > 0 ? liveDetails.types : selected?.types || [];
  const modalPrimaryInfo =
    POKEMON_TYPE_LABELS_VI[modalTypes[0] || 'Fairy'] || POKEMON_TYPE_LABELS_VI.Fairy;

  return (
    <div className={embedded ? 'space-y-5' : 'space-y-5 pb-16'}>
      {embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl">
              📖 Bách Khoa Toàn Thư Pokemon (1.025 Loài)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
              Sở hữu{' '}
              <strong className="font-mono-num text-[var(--tbgm-primary)]">
                {entertainment.ownedPokemonIds.length}/1.025
              </strong>{' '}
              loài ({progressPct}%) · Hình ảnh chính thức từ Gen 1 đến Gen 9.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCatchMission}
            className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span className="inline-flex items-center gap-1 flex-wrap">
              <span>Nhiệm Vụ Sưu Tầm (+350~500</span>
              <KonpeitoIcon size="xs" />
              <span>· +150~200</span>
              <CandyIcon size="xs" />
              <span>· +150~200</span>
              <StarIcon size="xs" />
              <span>&amp; Pokemon)</span>
            </span>
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
            </button>
            <h1 className="font-display font-bold text-2xl sm:text-3xl">
              📖 Bách Khoa Toàn Thư Pokemon
            </h1>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
              Sở hữu{' '}
              <strong className="font-mono-num text-[var(--tbgm-primary)]">
                {entertainment.ownedPokemonIds.length}/1.025
              </strong>{' '}
              loài ({progressPct}%) · Hình ảnh chính thức từ Gen 1 đến Gen 9.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenWildLocation && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenWildLocation('hoang-da-thao-nguyen-viridian')}
                  className="h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-rose-400 text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  🎯 18 Vùng Hoang Dã
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWildLocation('kho-pokeball-pokemon')}
                  className="h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-rose-400 text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  🔴 Kho Pokéball
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWildLocation('so-tay-pokemon')}
                  className="h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-rose-400 text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  📓 Sổ Tay Pokemon
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleCatchMission}
              className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span className="inline-flex items-center gap-1 flex-wrap">
                <span>Nhiệm Vụ Sưu Tầm (+350~500</span>
                <KonpeitoIcon size="xs" />
                <span>· +150~200</span>
                <CandyIcon size="xs" />
                <span>· +150~200</span>
                <StarIcon size="xs" />
                <span>&amp; Pokemon)</span>
              </span>
            </button>
            <button
              type="button"
              onClick={onBack}
              aria-label="Đóng Pokédex"
              title="Đóng giao diện"
              className="w-8 h-8 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 hover:bg-rose-50/90 dark:hover:bg-rose-950/50 flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Collection Progress Bar */}
      <div className="bakery-card rounded-2xl p-4">
        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
          <span>Tiến trình bộ sưu tập Pokédex Quốc Gia</span>
          <span className="font-mono-num text-[var(--tbgm-primary)]">
            {entertainment.ownedPokemonIds.length} / 1.025 ({progressPct}%)
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-rose-100 dark:bg-rose-950 overflow-hidden">
          <div
            className="h-full bg-[var(--tbgm-primary)] transition-all"
            style={{ width: `${Math.max(2, progressPct)}%` }}
          />
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bakery-card rounded-3xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên Pokemon hoặc số Pokédex (VD: 25, Pikachu, 1025)..."
              className="w-full h-10 pl-9 pr-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs sm:text-sm"
            />
          </div>

          <select
            aria-label="Lọc theo thế hệ"
            value={genFilter}
            onChange={(e) => {
              setGenFilter(Number(e.target.value));
              setPage(1);
            }}
            className="h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs font-bold"
          >
            <option value={0}>Tất cả 9 Thế hệ (1–1.025)</option>
            {GENERATION_RANGES.map((g) => (
              <option key={g.gen} value={g.gen}>
                Gen {g.gen} · {g.region} (#{g.start}–#{g.end})
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc theo hệ Pokemon"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs font-bold"
          >
            <option value="all">Tất cả 18 Hệ</option>
            {POKEMON_TYPES.map((t) => (
              <option key={t} value={t}>
                {POKEMON_TYPE_LABELS_VI[t].emoji} {t} ({POKEMON_TYPE_LABELS_VI[t].vi})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', `Tất cả (${catalog.length})`],
                ['owned', `Đã sở hữu (${entertainment.ownedPokemonIds.length})`],
                ['unowned', `Chưa sở hữu (${1025 - entertainment.ownedPokemonIds.length})`],
                ['fav', `Yêu thích (${entertainment.favoritePokemonIds.length})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setOwnedFilter(val);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                  ownedFilter === val
                    ? 'bg-[var(--tbgm-primary)] text-white'
                    : 'border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20'
                }`}
              >
                {label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowShiny((s) => !s)}
              className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                showShiny
                  ? 'bg-amber-400 text-amber-950 shadow-xs'
                  : 'border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20'
              }`}
              title="Chuyển đổi hiển thị dạng Shiny cho toàn bộ 1.025 Pokemon"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{showShiny ? 'Đang xem: Shiny' : 'Xem dạng Shiny'}</span>
            </button>
          </div>
          <span className="font-mono-num text-[var(--tbgm-muted)]">
            Hiển thị {filtered.length} loài
          </span>
        </div>
      </div>

      {/* Pokemon Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {paginated.map((poke) => {
          const owned = ownedSet.has(poke.id);
          const fav = favSet.has(poke.id);
          const primaryInfo = POKEMON_TYPE_LABELS_VI[poke.types[0]] || POKEMON_TYPE_LABELS_VI.Fairy;

          return (
            <div
              key={poke.id}
              onClick={() => setSelected(poke)}
              className={`group rounded-2xl p-3 border transition-all cursor-pointer relative ${
                owned
                  ? 'bakery-card border-rose-300 dark:border-rose-700 hover:-translate-y-0.5'
                  : 'border-[var(--tbgm-border)] bg-white/65 dark:bg-black/20 hover:bg-white/90 dark:hover:bg-black/30 hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono-num">
                <span className="font-bold text-[var(--tbgm-muted)]">
                  #{String(poke.id).padStart(4, '0')}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFav(poke.id);
                  }}
                  className="p-0.5 cursor-pointer"
                  aria-label={`Yêu thích ${poke.name}`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      fav ? 'fill-rose-500 text-rose-500' : 'text-rose-300'
                    }`}
                  />
                </button>
              </div>

              <div
                className="w-20 h-20 sm:w-24 sm:h-24 mx-auto my-2 rounded-full flex items-center justify-center p-1.5 transition-transform duration-300 group-hover:scale-105"
                style={{
                  background: `radial-gradient(circle, ${primaryInfo.color}42 0%, ${primaryInfo.color}12 70%, transparent 100%)`,
                }}
              >
                <PokemonAvatar
                  id={poke.id}
                  name={poke.name}
                  shiny={showShiny}
                  fallbackEmoji={primaryInfo.emoji}
                  className="w-full h-full"
                  imgClassName={owned ? '' : 'opacity-90'}
                />
              </div>

              <div className="text-center">
                <div className="font-display font-bold text-xs sm:text-sm truncate">
                  {poke.name}
                </div>
                <div className="text-[10px] text-[var(--tbgm-muted)] truncate mt-0.5">
                  Gen {poke.generation} · {poke.region}
                </div>
                <div
                  className={`text-[10px] font-bold mt-1 ${
                    owned ? 'tbgm-permanent-black' : 'text-[var(--tbgm-muted)]'
                  }`}
                >
                  {owned ? '✓ Đã sở hữu' : 'Chưa sở hữu'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] disabled:opacity-40 cursor-pointer"
          >
            Trang trước
          </button>
          <span className="text-xs font-mono-num font-bold px-2">
            Trang {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-4 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] disabled:opacity-40 cursor-pointer"
          >
            Trang sau
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bakery-card p-6 border-2 border-rose-200 dark:border-rose-800 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-mono-num font-bold text-[var(--tbgm-primary)]">
                  Pokédex #{String(selected.id).padStart(4, '0')} · Gen {selected.generation} ({selected.region})
                </div>
                <h2 className="font-display font-bold text-2xl mt-0.5">{selected.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/60 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Official Artwork Showcase */}
            <div
              className="relative rounded-3xl p-4 flex flex-col items-center justify-center border border-[var(--tbgm-border)]"
              style={{
                background: `radial-gradient(circle at center, ${modalPrimaryInfo.color}40 0%, transparent 72%)`,
              }}
            >
              <PokemonAvatar
                id={selected.id}
                name={selected.name}
                shiny={modalShiny}
                fallbackEmoji={modalPrimaryInfo.emoji}
                className="w-40 h-40 sm:w-44 sm:h-44"
                eager
              />
              <div className="flex items-center gap-1.5 mt-2">
                <button
                  type="button"
                  onClick={() => setModalShiny(false)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                    !modalShiny
                      ? 'bg-[var(--tbgm-primary)] text-white'
                      : 'bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)]'
                  }`}
                >
                  Dạng Thường
                </button>
                <button
                  type="button"
                  onClick={() => setModalShiny(true)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    modalShiny
                      ? 'bg-amber-400 text-amber-950'
                      : 'bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)]'
                  }`}
                >
                  <Sparkles className="w-3 h-3" /> Shiny
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 text-sm space-y-2">
              <div>
                <strong>Hệ:</strong>{' '}
                {modalTypes
                  .map(
                    (t) =>
                      `${POKEMON_TYPE_LABELS_VI[t]?.emoji || '⭐'} ${t} (${POKEMON_TYPE_LABELS_VI[t]?.vi || t})`
                  )
                  .join(' · ')}
              </div>
              {liveDetails && (
                <div className="flex items-center gap-4 text-xs font-mono-num text-[var(--tbgm-muted)]">
                  <span>
                    <strong className="text-[var(--tbgm-text)]">Cao:</strong> {liveDetails.heightM} m
                  </span>
                  <span>
                    <strong className="text-[var(--tbgm-text)]">Nặng:</strong> {liveDetails.weightKg} kg
                  </span>
                </div>
              )}
              <div>
                <strong>Tiến hóa:</strong> {selected.evolutionChain}
              </div>
              <div>
                <strong>Môi trường sống:</strong> {selected.habitat}
              </div>
              <div>
                <strong>Trạng thái:</strong>{' '}
                {ownedSet.has(selected.id) ? 'Đã sở hữu trong bộ sưu tập ✓' : 'Chưa sở hữu'}
              </div>
              <p className="text-xs text-[var(--tbgm-muted)] pt-1 leading-relaxed">
                {selected.description}
              </p>

              {liveDetails && liveDetails.stats.length > 0 && (
                <div className="pt-2 border-t border-[var(--tbgm-border)] space-y-1.5">
                  <div className="text-xs font-bold">Chỉ số cơ bản</div>
                  {liveDetails.stats.map((st) => (
                    <div key={st.label} className="grid grid-cols-[72px_1fr_32px] items-center gap-2 text-[11px]">
                      <span className="text-[var(--tbgm-muted)] font-semibold">{st.label}</span>
                      <div className="h-2 rounded-full bg-white/80 dark:bg-black/30 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--tbgm-primary)]"
                          style={{ width: `${Math.min(100, Math.round((st.value / 200) * 100))}%` }}
                        />
                      </div>
                      <span className="font-mono-num font-bold text-right">{st.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => toggleFav(selected.id)}
                className="px-4 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
              >
                {favSet.has(selected.id) ? 'Bỏ yêu thích' : '♡ Yêu thích'}
              </button>
              {!ownedSet.has(selected.id) && (
                <button
                  type="button"
                  onClick={() => {
                    updateEntertainment((prev) => ({
                      ...prev,
                      ownedPokemonIds: Array.from(new Set([...prev.ownedPokemonIds, selected.id])),
                    }));
                    rewardActivity({
                      locationId: 'bach-khoa-pokemon',
                      coins: 400,
                      exp: 20,
                      toastText: `Đã sưu tầm #${String(selected.id).padStart(4, '0')} ${selected.name}! ⚡`,
                    });
                  }}
                  className="px-5 py-2 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 flex-wrap">
                    <span>Thu phục (+350~500</span>
                    <KonpeitoIcon size="xs" />
                    <span>· +150~200</span>
                    <CandyIcon size="xs" />
                    <span>· +150~200</span>
                    <StarIcon size="xs" />
                    <span>)</span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
