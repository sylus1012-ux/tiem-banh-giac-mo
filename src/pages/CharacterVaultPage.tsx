import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChefHat,
  Download,
  Filter,
  Grid2x2,
  Grid3x3,
  Layers,
  List,
  PlusCircle,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { CharacterCard } from '../components/CharacterCard';
import { ConfirmModal } from '../components/ConfirmModal';
import { PastryCategoryManagerModal } from '../components/PastryCategoryManagerModal';
import {
  CHAR_HOVER_FX_STORAGE_KEY,
  CHARACTER_HOVER_MODE_OPTIONS,
  readCharacterHoverFxMode,
  writeCharacterHoverFxMode,
  type CharacterHoverFxMode,
} from '../data/characterHoverEffectsData';
import { LOCAL_MODULES_SYNCED_EVENT } from '../utils/appSync';
import type { Character, ViewLayout } from '../types';

type SortOption =
  | 'updated'
  | 'newest'
  | 'oldest'
  | 'az'
  | 'za'
  | 'favorites'
  | 'recent';

export const CharacterVaultPage: React.FC = () => {
  const {
    characters,
    tags,
    pastryCategories,
    settings,
    updateSettings,
    isAdmin,
    openCharacterEditor,
    vaultGenreFilter,
    setVaultGenreFilter,
    deleteCharacter,
    clearDemoData,
    exportBackupJson,
    importBackupJson,
    pushToast,
  } = useBakery();

  const [rawSearch, setRawSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(
    vaultGenreFilter ? [vaultGenreFilter] : []
  );
  const [selectedPastryCatId, setSelectedPastryCatId] = useState<string>('all');
  const [selectedSubType, setSelectedSubType] = useState<string>('');
  const [pastryModalOpen, setPastryModalOpen] = useState(false);
  const [pastryModalTab, setPastryModalTab] = useState<'categories' | 'assign'>('categories');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Hoàn chỉnh' | 'Bản nháp'>('all');
  const [sweetnessFilter, setSweetnessFilter] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [deletingChar, setDeletingChar] = useState<Character | null>(null);
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);
  const [hoverMode, setHoverMode] = useState<CharacterHoverFxMode>(() => readCharacterHoverFxMode());
  const [activeHoverLabel, setActiveHoverLabel] = useState<string>('');

  const pageSize = settings.layout === 'grid-sm' ? 16 : 12;

  useEffect(() => {
    const onSynced = (ev: Event) => {
      const detail = (ev as CustomEvent<{ key?: string }>).detail;
      if (!detail?.key || detail.key === CHAR_HOVER_FX_STORAGE_KEY) {
        setHoverMode(readCharacterHoverFxMode());
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced as EventListener);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced as EventListener);
  }, []);

  const handleSelectHoverMode = useCallback((nextMode: CharacterHoverFxMode) => {
    setHoverMode(nextMode);
    setActiveHoverLabel('');
    writeCharacterHoverFxMode(nextMode);
  }, []);

  useEffect(() => {
    if (vaultGenreFilter) {
      setSelectedTags([vaultGenreFilter]);
    }
  }, [vaultGenreFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(rawSearch.trim().toLowerCase());
      setPage(1);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [rawSearch]);

  const visibleChars = useMemo(
    () => (isAdmin ? characters : characters.filter((c) => c.visibility === 'public')),
    [characters, isAdmin]
  );

  const hasDemoChars = useMemo(
    () => characters.some((c) => c.isDemo),
    [characters]
  );

  const pastryCategoryMap = useMemo(
    () => new Map(pastryCategories.map((c) => [c.id, c])),
    [pastryCategories]
  );

  useEffect(() => {
    if (
      selectedPastryCatId !== 'all' &&
      selectedPastryCatId !== 'uncategorized' &&
      !pastryCategoryMap.has(selectedPastryCatId)
    ) {
      setSelectedPastryCatId('all');
      setSelectedSubType('');
    }
  }, [selectedPastryCatId, pastryCategoryMap]);

  const pastryStats = useMemo(() => {
    const byCat = new Map<string, number>();
    const bySubType = new Map<string, number>();
    let uncategorized = 0;
    for (const ch of visibleChars) {
      const catId = ch.pastryCategoryId?.trim() || '';
      if (catId && pastryCategoryMap.has(catId)) {
        byCat.set(catId, (byCat.get(catId) || 0) + 1);
        if (Array.isArray(ch.pastrySubTypes)) {
          for (const st of ch.pastrySubTypes) {
            const key = `${catId}::${st.trim().toLowerCase()}`;
            bySubType.set(key, (bySubType.get(key) || 0) + 1);
          }
        }
      } else {
        uncategorized += 1;
      }
    }
    return { byCat, bySubType, uncategorized };
  }, [visibleChars, pastryCategoryMap]);

  const activePastryCategory = useMemo(
    () =>
      selectedPastryCatId !== 'all' && selectedPastryCatId !== 'uncategorized'
        ? pastryCategoryMap.get(selectedPastryCatId) || null
        : null,
    [selectedPastryCatId, pastryCategoryMap]
  );

  const searchSuggestions = useMemo(() => {
    if (!rawSearch.trim()) return [];
    const q = rawSearch.trim().toLowerCase();
    const matchedTagNames = tags
      .filter((t) => t.name.toLowerCase().includes(q))
      .slice(0, 5)
      .map((t) => t.name);
    return matchedTagNames;
  }, [rawSearch, tags]);

  const filtered = useMemo(() => {
    let list = [...visibleChars];

    if (debouncedSearch) {
      list = list.filter((c) => {
        const cat = c.pastryCategoryId ? pastryCategoryMap.get(c.pastryCategoryId) : null;
        return [
          c.name,
          c.realName,
          c.aliases,
          c.nickname,
          c.description,
          c.genre,
          c.occupation,
          c.world,
          c.personality.summary,
          cat?.name || '',
          ...(c.pastrySubTypes || []),
          ...c.tags,
        ]
          .join(' ')
          .toLowerCase()
          .includes(debouncedSearch);
      });
    }

    if (selectedPastryCatId === 'uncategorized') {
      list = list.filter((c) => !c.pastryCategoryId || !pastryCategoryMap.has(c.pastryCategoryId));
    } else if (selectedPastryCatId !== 'all') {
      list = list.filter((c) => c.pastryCategoryId === selectedPastryCatId);
      if (selectedSubType) {
        const subKey = selectedSubType.trim().toLowerCase();
        list = list.filter(
          (c) =>
            Array.isArray(c.pastrySubTypes) &&
            c.pastrySubTypes.some((st) => st.trim().toLowerCase() === subKey)
        );
      }
    }

    if (selectedTags.length > 0) {
      list = list.filter((c) =>
        selectedTags.every(
          (st) =>
            c.genre.toLowerCase() === st.toLowerCase() ||
            c.tags.some((t) => t.toLowerCase() === st.toLowerCase())
        )
      );
    }

    if (statusFilter !== 'all') {
      list = list.filter((c) => c.status === statusFilter);
    }

    if (sweetnessFilter > 0) {
      list = list.filter((c) => c.sweetness >= sweetnessFilter);
    }

    list.sort((a, b) => {
      switch (sortBy) {
        case 'updated':
          return b.updatedAt - a.updatedAt;
        case 'newest':
          return b.createdAt - a.createdAt;
        case 'oldest':
          return a.createdAt - b.createdAt;
        case 'az':
          return a.name.localeCompare(b.name, 'vi');
        case 'za':
          return b.name.localeCompare(a.name, 'vi');
        case 'favorites':
          return Number(b.favorite) - Number(a.favorite) || b.likesCount - a.likesCount;
        case 'recent':
          return (b.lastUsedAt || 0) - (a.lastUsedAt || 0);
        default:
          return 0;
      }
    });

    return list;
  }, [
    visibleChars,
    debouncedSearch,
    pastryCategoryMap,
    selectedPastryCatId,
    selectedSubType,
    selectedTags,
    statusFilter,
    sweetnessFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleTag = (name: string) => {
    setPage(1);
    setVaultGenreFilter(null);
    setSelectedTags((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const handleSelectPastryCategory = (catId: string) => {
    setPage(1);
    setSelectedPastryCatId(catId);
    setSelectedSubType('');
  };

  const clearAllFilters = () => {
    setRawSearch('');
    setDebouncedSearch('');
    setSelectedTags([]);
    setSelectedPastryCatId('all');
    setSelectedSubType('');
    setVaultGenreFilter(null);
    setStatusFilter('all');
    setSweetnessFilter(0);
    setPage(1);
  };

  const setLayout = useCallback(
    (layout: ViewLayout) => {
      updateSettings((prev) => ({ ...prev, layout }));
    },
    [updateSettings]
  );

  const handleRequestDelete = useCallback((c: Character) => {
    setDeletingChar(c);
  }, []);

  const hasActiveFilter =
    Boolean(debouncedSearch) ||
    selectedPastryCatId !== 'all' ||
    Boolean(selectedSubType) ||
    selectedTags.length > 0 ||
    statusFilter !== 'all' ||
    sweetnessFilter > 0;

  return (
    <div className="space-y-6 pb-16">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">Kệ Bánh Nhân Vật</h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            Tìm thấy <strong className="font-mono-num text-[var(--tbgm-text)]">{filtered.length}</strong> nhân vật trong tủ kính.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportBackupJson('chars-music')}
            className="h-10 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:bg-white inline-flex items-center gap-1.5 cursor-pointer"
            title="Xuất danh sách nhân vật và nhạc nền ra file .json"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất file JSON</span>
          </button>
          <label
            className="h-10 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:bg-white inline-flex items-center gap-1.5 cursor-pointer"
            title="Chọn file .json để khôi phục danh sách nhân vật và nhạc nền"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Nhập file JSON</span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                try {
                  const parsed = JSON.parse(await file.text());
                  importBackupJson(parsed, { conflictMode: 'overwrite' });
                } catch {
                  pushToast('Không thể đọc tệp JSON. Vui lòng kiểm tra lại nhé!', 'error');
                }
              }}
            />
          </label>
          {isAdmin && (
            <>
              {hasDemoChars && (
                <button
                  type="button"
                  onClick={() => setConfirmClearDemo(true)}
                  className="h-10 px-4 rounded-full text-xs font-bold border border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/30 tbgm-permanent-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa dữ liệu Demo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openCharacterEditor(null)}
                className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Nướng nhân vật mới</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Pastry Categories Shelf & Quick Manager */}
      <section className="bakery-card rounded-3xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-[var(--tbgm-primary)] flex items-center justify-center shrink-0">
              <ChefHat className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm sm:text-base truncate">
                Danh Mục Bánh Ngọt
              </h2>
              <p className="text-[11px] text-[var(--tbgm-muted)]">
                <span className="font-mono-num font-bold text-[var(--tbgm-text)]">
                  {pastryCategories.length}
                </span>{' '}
                danh mục bánh
                {pastryStats.uncategorized > 0 && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="font-mono-num font-bold text-[var(--tbgm-text)]">
                      {pastryStats.uncategorized}
                    </span>{' '}
                    nhân vật chưa phân loại
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setPastryModalTab('assign');
                  setPastryModalOpen(true);
                }}
                className="h-9 px-3.5 rounded-xl text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                <span>Phân loại nhanh</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setPastryModalTab('categories');
                setPastryModalOpen(true);
              }}
              className="h-9 px-3.5 rounded-xl text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
              <span>{isAdmin ? 'Quản lý danh mục bánh' : 'Xem sổ danh mục'}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto tbgm-no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => handleSelectPastryCategory('all')}
            className={`h-9 px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedPastryCatId === 'all'
                ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
            }`}
          >
            <span>🍰</span>
            <span>Tất cả bánh</span>
            <span className="font-mono-num opacity-85">({visibleChars.length})</span>
          </button>

          {pastryCategories.map((cat) => {
            const active = selectedPastryCatId === cat.id;
            const count = pastryStats.byCat.get(cat.id) || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectPastryCategory(cat.id)}
                title={cat.description || cat.name}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                    : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
                }`}
              >
                {!active && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                )}
                <span>{cat.emoji}</span>
                <span>{cat.name}</span>
                <span className="font-mono-num opacity-85">({count})</span>
              </button>
            );
          })}

          {(pastryStats.uncategorized > 0 || selectedPastryCatId === 'uncategorized') && (
            <button
              type="button"
              onClick={() => handleSelectPastryCategory('uncategorized')}
              className={`h-9 px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedPastryCatId === 'uncategorized'
                  ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                  : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
              }`}
            >
              <span>📦</span>
              <span>Chưa phân loại</span>
              <span className="font-mono-num opacity-85">
                ({pastryStats.uncategorized})
              </span>
            </button>
          )}
        </div>

        {/* Sub-types & Category Info Strip when a category is selected */}
        {activePastryCategory && (
          <div className="pt-2.5 border-t border-[var(--tbgm-border)] space-y-2">
            {(activePastryCategory.flavorTagline || activePastryCategory.description) && (
              <div className="text-xs text-[var(--tbgm-muted)] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-bold text-[var(--tbgm-text)]">
                  {activePastryCategory.emoji} {activePastryCategory.name}
                </span>
                {activePastryCategory.flavorTagline && (
                  <span className="text-[var(--tbgm-primary)] font-semibold">
                    · {activePastryCategory.flavorTagline}
                  </span>
                )}
                {activePastryCategory.description && (
                  <span>— {activePastryCategory.description}</span>
                )}
              </div>
            )}

            {activePastryCategory.subTypes.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[var(--tbgm-muted)] mr-1">
                  Dòng bánh chi tiết:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubType('');
                    setPage(1);
                  }}
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                    !selectedSubType
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                  }`}
                >
                  Tất cả dòng
                </button>
                {activePastryCategory.subTypes.map((st) => {
                  const subCount =
                    pastryStats.bySubType.get(
                      `${activePastryCategory.id}::${st.trim().toLowerCase()}`
                    ) || 0;
                  const active = selectedSubType === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setSelectedSubType(active ? '' : st);
                        setPage(1);
                      }}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer ${
                        active
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                          : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
                      }`}
                    >
                      <span>{st}</span>
                      <span className="font-mono-num opacity-80">({subCount})</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Search, Sort & Layout Toolbar */}
      <div className="bakery-card rounded-3xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
            <input
              type="text"
              value={rawSearch}
              onChange={(e) => setRawSearch(e.target.value)}
              placeholder="Tìm một nhân vật trong mơ theo tên, biệt danh, tính cách, thế giới, tag..."
              className="w-full h-11 pl-10 pr-9 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
            />
            {rawSearch && (
              <button
                type="button"
                onClick={() => setRawSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center hover:bg-rose-100 cursor-pointer"
                aria-label="Xóa từ khóa"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                showFilters || selectedTags.length > 0
                  ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                  : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>Bộ lọc ({selectedTags.length})</span>
            </button>

            <select
              aria-label="Sắp xếp nhân vật"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-11 px-3.5 rounded-2xl text-xs sm:text-sm font-semibold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 cursor-pointer"
            >
              <option value="newest">Mới nhất</option>
              <option value="updated">Mới cập nhật</option>
              <option value="oldest">Cũ nhất</option>
              <option value="az">Tên A → Z</option>
              <option value="za">Tên Z → A</option>
              <option value="favorites">Yêu thích nhất</option>
              <option value="recent">Sử dụng gần đây</option>
            </select>

            {/* Layout Switcher */}
            <div className="flex items-center p-1 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20">
              <button
                type="button"
                onClick={() => setLayout('grid-lg')}
                className={`w-9 h-9 rounded-xl inline-flex items-center justify-center cursor-pointer ${
                  settings.layout === 'grid-lg'
                    ? 'bg-[var(--tbgm-primary)] text-white'
                    : 'text-[var(--tbgm-muted)]'
                }`}
                title="Grid lớn"
                aria-label="Hiển thị lưới lớn"
              >
                <Grid2x2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLayout('grid-sm')}
                className={`w-9 h-9 rounded-xl inline-flex items-center justify-center cursor-pointer ${
                  settings.layout === 'grid-sm'
                    ? 'bg-[var(--tbgm-primary)] text-white'
                    : 'text-[var(--tbgm-muted)]'
                }`}
                title="Grid nhỏ"
                aria-label="Hiển thị lưới nhỏ"
              >
                <Grid3x3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLayout('list')}
                className={`w-9 h-9 rounded-xl inline-flex items-center justify-center cursor-pointer ${
                  settings.layout === 'list'
                    ? 'bg-[var(--tbgm-primary)] text-white'
                    : 'text-[var(--tbgm-muted)]'
                }`}
                title="Danh sách"
                aria-label="Hiển thị danh sách"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Unlimited Hover Animation Mode Switcher */}
        <div className="pt-2.5 border-t border-[var(--tbgm-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold shrink-0">
            <Wand2 className="w-3.5 h-3.5 text-[var(--tbgm-primary)] shrink-0" />
            <span>Hoạt họa di chuột:</span>
            {activeHoverLabel && hoverMode !== 'off' && (
              <span className="text-[11px] font-semibold text-[var(--tbgm-primary)] truncate max-w-[160px]">
                · {activeHoverLabel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto tbgm-no-scrollbar pb-0.5">
            {CHARACTER_HOVER_MODE_OPTIONS.map((opt) => {
              const active = hoverMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectHoverMode(opt.id)}
                  title={opt.description}
                  className={`h-8 px-3 rounded-xl text-[11px] font-bold border whitespace-nowrap inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
                  }`}
                >
                  <span>{opt.badgeEmoji}</span>
                  <span>{opt.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Realtime Search Tag Suggestions */}
        {searchSuggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--tbgm-muted)] font-semibold">Gợi ý tag:</span>
            {searchSuggestions.map((sg) => (
              <button
                key={sg}
                type="button"
                onClick={() => toggleTag(sg)}
                className="px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-[var(--tbgm-border)] font-semibold hover:border-rose-400 cursor-pointer"
              >
                + {sg}
              </button>
            ))}
          </div>
        )}

        {/* Expanded Filter Panel */}
        {showFilters && (
          <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-bold">Trạng thái:</span>
                {(['all', 'Hoàn chỉnh', 'Bản nháp'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[var(--tbgm-primary)] text-white'
                        : 'border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20'
                    }`}
                  >
                    {st === 'all' ? 'Tất cả' : st}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-bold">Độ ngọt tối thiểu:</span>
                {[0, 3, 4, 5].map((sw) => (
                  <button
                    key={sw}
                    type="button"
                    onClick={() => setSweetnessFilter(sw)}
                    className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer ${
                      sweetnessFilter === sw
                        ? 'bg-[var(--tbgm-primary)] text-white'
                        : 'border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20'
                    }`}
                  >
                    {sw === 0 ? 'Mọi mức' : `${sw}★+`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold mb-2">Chọn nhiều thể loại / tag cùng lúc:</div>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                {tags.map((t) => {
                  const active = selectedTags.includes(t.name);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTag(t.name)}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                          : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-400'
                      }`}
                    >
                      {t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Active filter bar */}
        {hasActiveFilter && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--tbgm-border)] text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedPastryCatId !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleSelectPastryCategory('all')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-bold cursor-pointer"
                >
                  <span>
                    {selectedPastryCatId === 'uncategorized'
                      ? '📦 Chưa phân loại'
                      : `${activePastryCategory?.emoji || '🍰'} ${activePastryCategory?.name || ''}`}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedSubType && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubType('');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200 font-bold cursor-pointer"
                >
                  <span>Vị: {selectedSubType}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedTags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTag(t)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200 font-bold cursor-pointer"
                >
                  <span>{t}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={clearAllFilters}
              className="font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          </div>
        )}
      </div>

      {/* Results Grid / List */}
      {paginated.length === 0 ? (
        <div className="bakery-card rounded-3xl p-12 text-center">
          <div className="text-4xl mb-3">🧁</div>
          <h3 className="font-display font-bold text-xl">
            {hasActiveFilter
              ? 'Không tìm thấy chiếc bánh phù hợp... thử một từ khóa khác nhé!'
              : 'Kệ bánh vẫn còn trống...'}
          </h3>
          <p className="text-sm text-[var(--tbgm-muted)] mt-1">
            {hasActiveFilter
              ? 'Bạn có thể bỏ bớt bộ lọc hoặc tìm theo tag gợi ý.'
              : 'Hay là chúng ta nướng một nhân vật mới nhỉ?'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer"
              >
                Xóa bộ lọc
              </button>
            ) : isAdmin ? (
              <button
                type="button"
                onClick={() => openCharacterEditor(null)}
                className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>+ Tạo nhân vật đầu tiên</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div
          className={
            settings.layout === 'list'
              ? 'space-y-3'
              : settings.layout === 'grid-sm'
                ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5'
          }
        >
          {paginated.map((char) => (
            <CharacterCard
              key={char.id}
              character={char}
              layout={settings.layout}
              hoverMode={hoverMode}
              onHoverEffectSample={setActiveHoverLabel}
              onRequestDelete={handleRequestDelete}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] disabled:opacity-40 cursor-pointer"
          >
            Trang trước
          </button>
          <span className="text-xs font-mono-num font-bold px-3">
            {page} / {totalPages}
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

      <ConfirmModal
        open={Boolean(deletingChar)}
        title="Chiếc bánh này sắp bị lấy khỏi kệ..."
        message={`Bạn có chắc chắn muốn xóa nhân vật "${deletingChar?.name}" không?`}
        confirmLabel="Xóa"
        cancelLabel="Giữ lại"
        requireTwoStep
        onCancel={() => setDeletingChar(null)}
        onConfirm={() => {
          if (deletingChar) void deleteCharacter(deletingChar.id);
          setDeletingChar(null);
        }}
      />

      <ConfirmModal
        open={confirmClearDemo}
        title="Xóa dữ liệu Demo?"
        message="Thao tác này sẽ chỉ xóa các nhân vật gắn nhãn Demo và giữ nguyên toàn bộ nhân vật bạn tự tạo."
        confirmLabel="Xóa Demo"
        cancelLabel="Giữ lại"
        onCancel={() => setConfirmClearDemo(false)}
        onConfirm={() => {
          void clearDemoData();
          setConfirmClearDemo(false);
        }}
      />
      <PastryCategoryManagerModal
        open={pastryModalOpen}
        initialTab={pastryModalTab}
        initialCategoryId={activePastryCategory?.id || null}
        onClose={() => setPastryModalOpen(false)}
        onSelectCategoryForVault={(catId) => handleSelectPastryCategory(catId)}
      />
    </div>
  );
};
