import React, { Suspense, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Gift,
  Heart,
  MapPin,
  NotebookPen,
  Paperclip,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type {
  InventoryItem,
  PlushieNotebookEntry,
  PlushieResident,
  PlushieTownLocation,
} from '../../types';
import type { EntertainmentLocation } from '../../data/entertainmentData';
import {
  DEFAULT_PLUSHIE_NOTEBOOK,
  PLUSHIE_RESIDENTS,
  PLUSHIE_TOWN_LOCATIONS,
} from '../../data/plushieTownData';
import { PlushieResidentAvatar } from '../../components/PlushieResidentAvatar';
import {
  CandyIcon,
  KonpeitoIcon,
  KonpeitoText,
  StarIcon,
} from '../../components/KonpeitoIcon';

import {
  evaluateMemoryBadges,
  MEMORY_BADGES,
  type MemoryBadgeCategory,
} from '../../data/memoryBadgesData';
const CozyPastelFeatures = React.lazy(() =>
  import('../dreamnight/CozyPastelFeatures').then((m) => ({ default: m.CozyPastelFeatures }))
);
const CreepyCuteFeatures = React.lazy(() =>
  import('../dreamnight/CreepyCuteFeatures').then((m) => ({ default: m.CreepyCuteFeatures }))
);

interface PlushieTownViewProps {
  location: EntertainmentLocation;
  HeaderBar: React.ReactNode;
}

type PlushieTab = 'locations' | 'residents' | 'notebook' | 'badges' | 'music-box' | 'haunted-claw';
type RarityFilter = 'all' | 'Huyền Thoại' | 'Sử Thi' | 'Hiếm' | 'Thường';
type StatusFilter = 'all' | 'unlocked' | 'locked' | 'favorite';
type BadgeFilterMode = 'all' | 'unlocked' | 'locked' | MemoryBadgeCategory;

const RARITY_BADGE_STYLES: Record<PlushieResident['rarity'], string> = {
  'Huyền Thoại':
    'bg-amber-100 dark:bg-amber-950/70 tbgm-permanent-black border-amber-300 dark:border-amber-700',
  'Sử Thi':
    'bg-purple-100 dark:bg-purple-950/70 tbgm-permanent-black border-purple-300 dark:border-purple-700',
  'Hiếm':
    'bg-sky-100 dark:bg-sky-950/70 tbgm-permanent-black border-sky-300 dark:border-sky-700',
  'Thường':
    'bg-rose-100 dark:bg-rose-950/70 tbgm-permanent-black border-rose-300 dark:border-rose-700',
};

/**
 * Biểu tượng trang trí Ghim Giấy & Trái Tim Kẹo Bông cho tiêu đề Nhật Ký Kẹo Bông
 */
const CottonCandyDiaryCharm: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const isSm = size === 'sm';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-rose-300/90 dark:border-rose-700/80 bg-gradient-to-r from-rose-100 via-pink-50 to-amber-100 dark:from-rose-950/90 dark:via-pink-950/80 dark:to-amber-950/80 shadow-2xs shrink-0 ${
        isSm ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
      title="Ghim giấy & Trái tim Nhật Ký Kẹo Bông"
    >
      <Paperclip
        className={`${
          isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'
        } -rotate-12 text-amber-600 dark:text-amber-300 shrink-0`}
      />
      <Heart
        className={`${
          isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'
        } fill-rose-500 text-rose-500 animate-pulse shrink-0`}
      />
      <span className="text-[10px] leading-none">🍬</span>
    </span>
  );
};

export const PlushieTownView: React.FC<PlushieTownViewProps> = ({
  location,
  HeaderBar,
}) => {
  const { entertainment, updateEntertainment, rewardActivity, pushToast } = useBakery();

  const [activeTab, setActiveTab] = useState<PlushieTab>('locations');
  const [selectedLocId, setSelectedLocId] = useState<string | null>(null);
  const [selectedResident, setSelectedResident] = useState<PlushieResident | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [recentLog, setRecentLog] = useState<string[]>([]);
  const [showAllInSubLoc, setShowAllInSubLoc] = useState<boolean>(false);
  const [subLocVisibleCount, setSubLocVisibleCount] = useState<number>(25);

  // Filters for 150 Residents & Plushie Notebook
  const [searchQuery, setSearchQuery] = useState('');
  const [locFilter, setLocFilter] = useState<string>('all');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [pageIdx, setPageIdx] = useState(0);
  const pageSize = 24;
  const [badgeFilter, setBadgeFilter] = useState<BadgeFilterMode>('all');

  const memoryEvaluation = useMemo(
    () => evaluateMemoryBadges(entertainment),
    [entertainment]
  );

  const unlockedMemoryBadgeCount = useMemo(
    () =>
      MEMORY_BADGES.filter((b) => memoryEvaluation.progressById[b.id]?.unlocked).length,
    [memoryEvaluation]
  );

  const filteredMemoryBadges = useMemo(() => {
    return MEMORY_BADGES.filter((b) => {
      const prog = memoryEvaluation.progressById[b.id];
      const unlocked = Boolean(prog?.unlocked);
      if (badgeFilter === 'unlocked') return unlocked;
      if (badgeFilter === 'locked') return !unlocked;
      if (
        badgeFilter === 'checkin' ||
        badgeFilter === 'area' ||
        badgeFilter === 'collection'
      ) {
        return b.category === badgeFilter;
      }
      return true;
    });
  }, [badgeFilter, memoryEvaluation]);

  // Permanent Plushie Notebook & 16-location exploration state
  const notebookMap: Record<string, PlushieNotebookEntry> = useMemo(
    () => ({
      ...DEFAULT_PLUSHIE_NOTEBOOK,
      ...(entertainment.plushieNotebook || {}),
    }),
    [entertainment.plushieNotebook]
  );

  const exploredLocsMap: Record<string, number> = useMemo(
    () => entertainment.exploredPlushieLocations || {},
    [entertainment.exploredPlushieLocations]
  );

  const exploredLocCount = useMemo(
    () => PLUSHIE_TOWN_LOCATIONS.filter((l) => (exploredLocsMap[l.id] || 0) > 0).length,
    [exploredLocsMap]
  );

  const unlockedResidentCount = useMemo(
    () => PLUSHIE_RESIDENTS.filter((r) => Boolean(notebookMap[r.id])).length,
    [notebookMap]
  );

  const favoriteResidentCount = useMemo(
    () => PLUSHIE_RESIDENTS.filter((r) => Boolean(notebookMap[r.id]?.favorite)).length,
    [notebookMap]
  );

  const activeSubLoc: PlushieTownLocation | null = useMemo(
    () => PLUSHIE_TOWN_LOCATIONS.find((l) => l.id === selectedLocId) || null,
    [selectedLocId]
  );

  const residentsInActiveLoc = useMemo(
    () =>
      activeSubLoc
        ? PLUSHIE_RESIDENTS.filter((r) => r.homeLocationId === activeSubLoc.id)
        : [],
    [activeSubLoc]
  );

  const featured5Mascots = useMemo(() => PLUSHIE_RESIDENTS.slice(0, 5), []);

  const filteredResidents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PLUSHIE_RESIDENTS.filter((r) => {
      const entry = notebookMap[r.id];
      const isUnlocked = Boolean(entry);
      const isFav = Boolean(entry?.favorite);

      if (locFilter !== 'all' && r.homeLocationId !== locFilter) return false;
      if (rarityFilter !== 'all' && r.rarity !== rarityFilter) return false;

      if (activeTab === 'notebook' && statusFilter === 'all') {
        // In Notebook tab, still allow browsing all 150 with clear unlocked/locked badges, or filter easily
      }
      if (statusFilter === 'unlocked' && !isUnlocked) return false;
      if (statusFilter === 'locked' && isUnlocked) return false;
      if (statusFilter === 'favorite' && !isFav) return false;

      if (q) {
        const numStr = `#${String(r.number).padStart(3, '0')}`;
        const match =
          r.name.toLowerCase().includes(q) ||
          r.nickname.toLowerCase().includes(q) ||
          r.species.toLowerCase().includes(q) ||
          r.costumeHood.toLowerCase().includes(q) ||
          r.homeLocationName.toLowerCase().includes(q) ||
          r.favoriteTreat.toLowerCase().includes(q) ||
          r.role.toLowerCase().includes(q) ||
          numStr.includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [searchQuery, locFilter, rarityFilter, statusFilter, notebookMap, activeTab]);

  const totalPages = Math.max(1, Math.ceil(filteredResidents.length / pageSize));
  const safePageIdx = Math.min(pageIdx, totalPages - 1);
  const pagedResidents = useMemo(
    () =>
      filteredResidents.slice(
        safePageIdx * pageSize,
        (safePageIdx + 1) * pageSize
      ),
    [filteredResidents, safePageIdx]
  );

  const openResidentDetail = (resident: PlushieResident) => {
    setSelectedResident(resident);
    const existing = notebookMap[resident.id];
    setNoteDraft(existing?.note || '');
  };

  // Befriend / Save a plushie permanently into Sổ Tay Gấu Bông
  const handleBefriendPlushie = (resident: PlushieResident, silent = false) => {
    const existing = notebookMap[resident.id];
    const now = Date.now();
    const updatedEntry: PlushieNotebookEntry = existing
      ? {
          ...existing,
          affection: Math.min(100, existing.affection + 15),
          giftsGiven: existing.giftsGiven + 1,
          visitsCount: existing.visitsCount + 1,
        }
      : {
          plushieId: resident.id,
          unlockedAt: now,
          affection: 50,
          giftsGiven: 1,
          visitsCount: 1,
          favorite: resident.number <= 5,
          note: `Đã kết bạn với ${resident.name} (${resident.nickname}) tại ${resident.homeLocationName}!`,
        };

    updateEntertainment((prev) => ({
      ...prev,
      plushieNotebook: {
        ...DEFAULT_PLUSHIE_NOTEBOOK,
        ...(prev.plushieNotebook || {}),
        [resident.id]: updatedEntry,
      },
    }));

    if (!existing && selectedResident?.id === resident.id) {
      setNoteDraft(updatedEntry.note);
    }

    if (!silent) {
      const res = rewardActivity({
        locationId: location.id,
        coins: 430,
        exp: 28,
        toastText: existing
          ? `Đã tặng kẹo ngọt cho ${resident.emoji} ${resident.name} (+15 Độ thân thiết)! 🍬`
          : `Đã kết bạn & lưu ${resident.emoji} ${resident.name} (#${String(
              resident.number
            ).padStart(3, '0')}) vào Nhật Ký Kẹo Bông! 📎💗✨`,
      });

      setRecentLog((prev) => [
        `${new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        })} · Kết bạn cùng [${resident.name}] → +${res.dreamTotal} Dream 🍬, +${
          res.candyTotal
        } Candy & +${res.starTotal} Star`,
        ...prev.slice(0, 6),
      ]);
    }
  };

  const handleToggleFavoritePlushie = (resident: PlushieResident, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const existing = notebookMap[resident.id];
    const now = Date.now();
    const nextFav = !existing?.favorite;
    const updatedEntry: PlushieNotebookEntry = existing
      ? { ...existing, favorite: nextFav }
      : {
          plushieId: resident.id,
          unlockedAt: now,
          affection: 50,
          giftsGiven: 1,
          visitsCount: 1,
          favorite: true,
          note: `Bé gấu bông yêu thích tại ${resident.homeLocationName} ♡`,
        };

    updateEntertainment((prev) => ({
      ...prev,
      plushieNotebook: {
        ...DEFAULT_PLUSHIE_NOTEBOOK,
        ...(prev.plushieNotebook || {}),
        [resident.id]: updatedEntry,
      },
    }));

    pushToast(
      nextFav
        ? `Đã thêm ${resident.emoji} ${resident.name} vào danh sách Gấu Bông Yêu Thích! ❤️`
        : `Đã bỏ đánh dấu yêu thích ${resident.name}.`,
      'sparkle'
    );
  };

  const handleSaveResidentNote = (resident: PlushieResident) => {
    const existing = notebookMap[resident.id];
    const now = Date.now();
    const updatedEntry: PlushieNotebookEntry = existing
      ? { ...existing, note: noteDraft.trim() }
      : {
          plushieId: resident.id,
          unlockedAt: now,
          affection: 60,
          giftsGiven: 1,
          visitsCount: 1,
          favorite: false,
          note: noteDraft.trim(),
        };

    updateEntertainment((prev) => ({
      ...prev,
      plushieNotebook: {
        ...DEFAULT_PLUSHIE_NOTEBOOK,
        ...(prev.plushieNotebook || {}),
        [resident.id]: updatedEntry,
      },
    }));

    rewardActivity({
      locationId: location.id,
      coins: 420,
      exp: 375,
      toastText: `Đã lưu ghi chú kỷ niệm của ${resident.emoji} ${resident.name} vào Nhật Ký Kẹo Bông! 📎💗`,
    });
  };

  const handleUnlockAll150ToNotebook = () => {
    const now = Date.now();
    const fullMap: Record<string, PlushieNotebookEntry> = { ...notebookMap };
    for (const r of PLUSHIE_RESIDENTS) {
      if (!fullMap[r.id]) {
        fullMap[r.id] = {
          plushieId: r.id,
          unlockedAt: now,
          affection: 80,
          giftsGiven: 2,
          visitsCount: 2,
          favorite: r.number <= 10,
          note: `Cư dân #${String(r.number).padStart(3, '0')} tại ${r.homeLocationName} — ${r.costumeHood}.`,
        };
      }
    }

    updateEntertainment((prev) => ({
      ...prev,
      plushieNotebook: fullMap,
    }));

    rewardActivity({
      locationId: location.id,
      coins: 480,
      exp: 390,
      toastText:
        'Đã kết bạn & ghi danh trọn bộ 150/150 Cư Dân Gấu Bông vào Nhật Ký Kẹo Bông! 🧸📎💗✨',
    });
  };

  // Run activity inside one of the 16 Plushie Town locations
  const runPlushieLocationActivity = (
    subLoc: PlushieTownLocation,
    activityName: string
  ) => {
    const locResidents = PLUSHIE_RESIDENTS.filter(
      (r) => r.homeLocationId === subLoc.id
    );
    // Mix local residents (already diverse across all 16 plushie types) with all 150 roaming plushies
    const unbefriendedInLoc = locResidents.filter((r) => !notebookMap[r.id]);
    const unbefriendedGlobal = PLUSHIE_RESIDENTS.filter((r) => !notebookMap[r.id]);
    const candidatePool =
      unbefriendedInLoc.length > 0
        ? unbefriendedInLoc
        : unbefriendedGlobal.length > 0
        ? unbefriendedGlobal
        : PLUSHIE_RESIDENTS;
    const metResident =
      candidatePool[Math.floor(Math.random() * candidatePool.length)];

    const drop:
      | {
          id: string;
          name: string;
          emoji: string;
          category: InventoryItem['category'];
          rarity: InventoryItem['rarity'];
          description: string;
        }
      | undefined =
      location.dropPool.length > 0 && Math.random() > 0.25
        ? location.dropPool[Math.floor(Math.random() * location.dropPool.length)]
        : undefined;

    const now = Date.now();
    updateEntertainment((prev) => {
      const currentNb = {
        ...DEFAULT_PLUSHIE_NOTEBOOK,
        ...(prev.plushieNotebook || {}),
      };
      if (metResident) {
        const existing = currentNb[metResident.id];
        currentNb[metResident.id] = existing
          ? {
              ...existing,
              affection: Math.min(100, existing.affection + 12),
              visitsCount: existing.visitsCount + 1,
            }
          : {
              plushieId: metResident.id,
              unlockedAt: now,
              affection: 55,
              giftsGiven: 1,
              visitsCount: 1,
              favorite: false,
              note: `Gặp gỡ khi "${activityName}" tại ${subLoc.name}!`,
            };
      }

      return {
        ...prev,
        exploredPlushieLocations: {
          ...(prev.exploredPlushieLocations || {}),
          [subLoc.id]: ((prev.exploredPlushieLocations || {})[subLoc.id] || 0) + 1,
        },
        plushieNotebook: currentNb,
      };
    });

    const isAll16Explored =
      exploredLocCount + ((exploredLocsMap[subLoc.id] || 0) === 0 ? 1 : 0) >= 16;

    const res = rewardActivity({
      locationId: location.id,
      coins: 450,
      exp: location.baseExp + 12,
      item: drop,
      badge: isAll16Explored ? '🧸 Thị Trưởng Thị Trấn Thú Nhồi Bông' : undefined,
      toastText: `[${subLoc.name}] ${activityName}${
        metResident
          ? ` · Gặp gỡ & lưu Nhật Ký Kẹo Bông ${metResident.emoji} ${metResident.name}!`
          : ''
      }${drop ? ` + ${drop.emoji} ${drop.name}` : ''} ✨`,
    });

    setRecentLog((prev) => [
      `${new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      })} · [${subLoc.name}] "${activityName}" → +${res.dreamTotal} Dream 🍬, +${
        res.candyTotal
      } Candy, +${res.starTotal} Star & +${res.expGained} EXP${
        metResident ? ` & kết bạn ${metResident.emoji} ${metResident.name}` : ''
      }`,
      ...prev.slice(0, 6),
    ]);
  };

  return (
    <div className="space-y-6 pb-20">
      {HeaderBar}

      {/* TOP PLUSHIE TOWN SHOWCASE & 5 FEATURED KAWAII MASCOTS */}
      <section className="bakery-card rounded-3xl p-4 sm:p-6 space-y-5 border border-[var(--tbgm-border)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--tbgm-primary)]">
              <Sparkles className="w-4 h-4" />
              <span>
                THỊ TRẤN THÚ NHỒI BÔNG · 16 ĐỊA ĐIỂM NGỌT NGÀO &amp; 150 CƯ DÂN GẤU BÔNG
              </span>
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl flex flex-wrap items-center gap-2">
              <span>🧸 Thị Trấn Thú Nhồi Bông &amp;</span>
              <span className="inline-flex items-center gap-1.5 text-[var(--tbgm-primary)]">
                <CottonCandyDiaryCharm />
                <span>Nhật Ký Kẹo Bông</span>
                <Heart className="w-4 h-4 fill-rose-400 text-rose-500 inline-block shrink-0" />
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-3xl leading-relaxed">
              Dạo chơi qua <strong className="text-[var(--tbgm-primary)]">16 địa điểm ngọt ngào đáng yêu</strong>, gặp gỡ trọn bộ{' '}
              <strong className="text-[var(--tbgm-primary)]">150 cư dân gấu bông trùm mũ kawaii</strong> với hồ sơ chi tiết từng bé và lưu giữ kỷ niệm trong{' '}
              <strong className="text-[var(--tbgm-primary)]">📎💗 Nhật Ký Kẹo Bông</strong>.
            </p>
          </div>

          {/* Quick Stats & Permanent Notebook Trigger */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-2xl text-xs font-mono-num font-bold bg-amber-100/80 dark:bg-amber-950/60 tbgm-permanent-black border border-amber-300 dark:border-amber-700">
              🗺️ Địa điểm: {exploredLocCount}/16
            </span>
            <span className="px-3 py-1.5 rounded-2xl text-xs font-mono-num font-bold bg-rose-100/80 dark:bg-rose-950/60 tbgm-permanent-black border border-rose-300 dark:border-rose-700 inline-flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5 -rotate-12 text-amber-600" />
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>Nhật Ký: {unlockedResidentCount}/150 bé</span>
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('badges')}
              className="px-3 py-1.5 rounded-2xl text-xs font-mono-num font-bold bg-amber-100/90 dark:bg-amber-950/70 tbgm-permanent-black border border-amber-300 dark:border-amber-700 inline-flex items-center gap-1 cursor-pointer hover:border-amber-500 transition-colors"
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>Huy hiệu: {unlockedMemoryBadgeCount}/{MEMORY_BADGES.length}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('notebook');
                setStatusFilter('all');
              }}
              className="h-9 px-4 rounded-2xl text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Paperclip className="w-3.5 h-3.5 -rotate-12" />
              <Heart className="w-3.5 h-3.5 fill-current" />
              <span>Nhật Ký Kẹo Bông ({unlockedResidentCount}/150)</span>
            </button>
          </div>
        </div>

        {/* 5 Signature Mascots Strip (Matching the 5 Uploaded Reference Images!) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--tbgm-primary)]">
              ✨ 5 Đại Sứ Gấu Bông Biểu Tượng Của Thị Trấn (Bấm vào từng bé để xem Hồ Sơ Chi Tiết &amp; Nhật Ký Kẹo Bông)
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('residents')}
              className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
            >
              Xem toàn bộ 150 cư dân →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {featured5Mascots.map((mascot) => {
              const entry = notebookMap[mascot.id];
              return (
                <div
                  key={mascot.id}
                  onClick={() => openResidentDetail(mascot)}
                  className="group rounded-2xl border-2 border-rose-200/90 dark:border-rose-800/70 bg-white/95 dark:bg-zinc-900/90 p-2.5 flex flex-col items-center text-center hover:-translate-y-1 hover:border-rose-400 transition-all cursor-pointer shadow-2xs"
                >
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-rose-100 dark:border-zinc-800 bg-white">
                    <PlushieResidentAvatar
                      resident={mascot}
                      size="md"
                      className="w-full h-full group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>

                  <div className="mt-2 min-w-0 w-full">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-extrabold bg-amber-100 dark:bg-amber-950/70 tbgm-permanent-black">
                        #{String(mascot.number).padStart(3, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleToggleFavoritePlushie(mascot, e)}
                        className="w-5 h-5 rounded-full bg-rose-50 dark:bg-rose-950/60 inline-flex items-center justify-center cursor-pointer"
                        title="Yêu thích"
                      >
                        <Heart
                          className={`w-3 h-3 ${
                            entry?.favorite
                              ? 'fill-rose-500 text-rose-500'
                              : 'text-rose-400'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="font-display font-bold text-xs sm:text-sm truncate mt-1">
                      {mascot.emoji} {mascot.name}
                    </div>
                    <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                      {mascot.homeLocationName}
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/60 text-[var(--tbgm-primary)]">
                      <span>📖 Xem hồ sơ chi tiết</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 6 Main Navigation Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('locations');
            }}
            className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 border transition-all cursor-pointer ${
              activeTab === 'locations'
                ? 'bakery-btn-primary border-transparent shadow-sm'
                : 'bg-white/85 dark:bg-zinc-900/75 border-[var(--tbgm-border)] hover:border-rose-300'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span className="truncate">🗺️ 16 Địa Điểm ({exploredLocCount}/16)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('residents');
              setPageIdx(0);
            }}
            className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 border transition-all cursor-pointer ${
              activeTab === 'residents'
                ? 'bakery-btn-primary border-transparent shadow-sm'
                : 'bg-white/85 dark:bg-zinc-900/75 border-[var(--tbgm-border)] hover:border-rose-300'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="truncate">🧸 150 Cư Dân Gấu Bông</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('notebook');
              setPageIdx(0);
            }}
            className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              activeTab === 'notebook'
                ? 'bakery-btn-primary border-transparent shadow-sm'
                : 'bg-white/85 dark:bg-zinc-900/75 border-[var(--tbgm-border)] hover:border-rose-300'
            }`}
          >
            <Paperclip className="w-4 h-4 -rotate-12 shrink-0" />
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500 shrink-0" />
            <span className="truncate">Nhật Ký Kẹo Bông ({unlockedResidentCount}/150)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('badges');
            }}
            className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              activeTab === 'badges'
                ? 'bakery-btn-primary border-transparent shadow-sm'
                : 'bg-white/85 dark:bg-zinc-900/75 border-[var(--tbgm-border)] hover:border-rose-300'
            }`}
          >
            <Award className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="truncate">
              🏅 Huy Hiệu Kỷ Niệm ({unlockedMemoryBadgeCount}/{MEMORY_BADGES.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('music-box')}
            className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              activeTab === 'music-box'
                ? 'bakery-btn-primary border-transparent shadow-sm'
                : 'bg-white/85 dark:bg-zinc-900/75 border-[var(--tbgm-border)] hover:border-rose-300'
            }`}
          >
            <span className="truncate">🎵 Tủ Kính Hộp Nhạc Gấu Bông</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('haunted-claw')}
            className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              activeTab === 'haunted-claw'
                ? 'bg-gradient-to-r from-purple-700 to-rose-600 text-white border-transparent shadow-sm'
                : 'bg-white/85 dark:bg-zinc-900/75 border-[var(--tbgm-border)] hover:border-purple-400'
            }`}
          >
            <span className="truncate">🪝 Máy Gắp Gấu Bông Bị Ám</span>
          </button>
        </div>
      </section>

      <Suspense fallback={null}>
        {activeTab === 'music-box' && <CozyPastelFeatures activeId="music-box" />}
        {activeTab === 'haunted-claw' && <CreepyCuteFeatures activeId="haunted-claw" />}
      </Suspense>

      {/* ========================================================================
          TAB 1: 16 ĐỊA ĐIỂM NGỌT NGÀO ĐÁNG YÊU TRONG THỊ TRẤN THÚ NHỒI BÔNG
         ======================================================================== */}
      {activeTab === 'locations' && (
        <div className="space-y-5">
          {!activeSubLoc ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {PLUSHIE_TOWN_LOCATIONS.map((subLoc) => {
                  const visits = exploredLocsMap[subLoc.id] || 0;
                  const locResidents = PLUSHIE_RESIDENTS.filter(
                    (r) => r.homeLocationId === subLoc.id
                  );
                  const unlockedInLoc = locResidents.filter((r) =>
                    Boolean(notebookMap[r.id])
                  ).length;

                  return (
                    <div
                      key={subLoc.id}
                      onClick={() => setSelectedLocId(subLoc.id)}
                      className="bakery-card rounded-3xl p-4 flex flex-col justify-between gap-3 border border-[var(--tbgm-border)] hover:-translate-y-1 hover:border-rose-400 transition-all cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border"
                              style={{
                                backgroundColor: subLoc.accentBg,
                                borderColor: subLoc.accentBorder,
                              }}
                            >
                              {subLoc.emoji}
                            </span>
                            <div className="min-w-0">
                              <div className="text-[10px] font-bold text-[var(--tbgm-muted)] inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[var(--tbgm-primary)] shrink-0" />
                                <span className="truncate">
                                  Địa điểm #{String(subLoc.number).padStart(2, '0')} ·{' '}
                                  {subLoc.zoneLabel}
                                </span>
                              </div>
                              <h3 className="font-display font-bold text-sm leading-snug">
                                {subLoc.name}
                              </h3>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                              RARITY_BADGE_STYLES[subLoc.rarityLabel]
                            }`}
                          >
                            {subLoc.rarityLabel}
                          </span>
                        </div>

                        <p className="text-xs text-[var(--tbgm-muted)] line-clamp-2 leading-relaxed">
                          {subLoc.description}
                        </p>

                        <div className="px-2.5 py-1.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-[var(--tbgm-border)] text-[11px]">
                          <span className="font-bold text-[var(--tbgm-primary)]">
                            🍰 Đặc sản:
                          </span>{' '}
                          <span>{subLoc.specialty}</span>
                        </div>

                        {/* Mini Avatar Preview of Residents living at this location */}
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex items-center -space-x-2 overflow-hidden">
                            {locResidents.slice(0, 4).map((res) => (
                              <div
                                key={res.id}
                                className="w-7 h-7 rounded-full border-2 border-white dark:border-zinc-800 bg-white overflow-hidden shrink-0"
                                title={res.name}
                              >
                                <PlushieResidentAvatar
                                  resident={res}
                                  size="sm"
                                  className="w-full h-full"
                                />
                              </div>
                            ))}
                            {locResidents.length > 4 && (
                              <span className="w-7 h-7 rounded-full border-2 border-white dark:border-zinc-800 bg-rose-100 dark:bg-rose-950 text-[10px] font-bold flex items-center justify-center">
                                +{locResidents.length - 4}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-[var(--tbgm-primary)]">
                            🧸 {unlockedInLoc}/{locResidents.length} cư dân
                          </span>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-[var(--tbgm-border)] flex items-center justify-between text-[11px] font-bold">
                        <span className="text-[var(--tbgm-muted)]">
                          Đã ghé: <strong className="font-mono-num">{visits}</strong> lần
                        </span>
                        <span className="text-[var(--tbgm-primary)] inline-flex items-center gap-1">
                          <span>Ghé thăm ngay →</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* DETAILED SUB-LOCATION EXPLORATION & ITS RESIDENTS */
            <div className="bakery-card rounded-3xl p-5 sm:p-6 space-y-6 border border-[var(--tbgm-border)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedLocId(null)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại Bản Đồ 16 Địa Điểm Ngọt Ngào</span>
                </button>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    RARITY_BADGE_STYLES[activeSubLoc.rarityLabel]
                  }`}
                >
                  Địa điểm #{String(activeSubLoc.number).padStart(2, '0')} ·{' '}
                  {activeSubLoc.zoneLabel} · {activeSubLoc.rarityLabel}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-[var(--tbgm-border)]">
                <span
                  className="text-4xl p-3 rounded-2xl bg-white dark:bg-zinc-900 shadow-xs border shrink-0"
                  style={{ borderColor: activeSubLoc.accentBorder }}
                >
                  {activeSubLoc.emoji}
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-xl">
                    {activeSubLoc.name}
                  </h3>
                  <p className="text-xs font-bold text-[var(--tbgm-primary)]">
                    “{activeSubLoc.tagline}”
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] leading-relaxed">
                    {activeSubLoc.description}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-xl bg-white/90 dark:bg-zinc-900 border border-[var(--tbgm-border)]">
                      🍰 Đặc sản: {activeSubLoc.specialty}
                    </span>
                    <span className="text-[var(--tbgm-primary)] inline-flex items-center gap-1 font-mono-num">
                      <span>+350~500 Dream</span>
                      <KonpeitoIcon size="xs" />
                    </span>
                    <span className="tbgm-permanent-black inline-flex items-center gap-1 font-mono-num">
                      <span>+150~200 Candy</span>
                      <CandyIcon size="xs" />
                    </span>
                    <span className="tbgm-permanent-black inline-flex items-center gap-1 font-mono-num">
                      <span>+150~200 Star</span>
                      <StarIcon size="xs" />
                    </span>
                    <span className="text-amber-700 dark:text-amber-300 inline-flex items-center gap-1 font-mono-num">
                      <span>⚡ +350~400 EXP</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 Interactive Activities at this location */}
              <div className="space-y-2.5">
                <h4 className="font-display font-bold text-sm sm:text-base">
                  ✨ Hoạt động ngọt ngào tại {activeSubLoc.name} (Thực hiện để nhận thưởng &amp; tự động kết bạn với cư dân gấu bông)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {activeSubLoc.activities.map((act) => (
                    <button
                      key={act}
                      type="button"
                      onClick={() => runPlushieLocationActivity(activeSubLoc, act)}
                      className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-rose-400 hover:-translate-y-0.5 transition-all text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-2xl">{activeSubLoc.emoji}</span>
                        <div className="flex flex-col items-end gap-0.5 text-[11px] font-mono-num font-bold">
                          <span className="text-[var(--tbgm-primary)] inline-flex items-center gap-1">
                            <span>+350~500</span>
                            <KonpeitoIcon size="xs" />
                          </span>
                          <span className="tbgm-permanent-black inline-flex items-center gap-1">
                            <span>+150~200</span>
                            <CandyIcon size="xs" />
                          </span>
                          <span className="tbgm-permanent-black inline-flex items-center gap-1">
                            <span>+150~200</span>
                            <StarIcon size="xs" />
                          </span>
                          <span className="text-amber-700 dark:text-amber-300 inline-flex items-center gap-1">
                            <span>⚡ +350~400 EXP</span>
                          </span>
                        </div>
                      </div>
                      <div className="font-bold text-sm mt-2">{act}</div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] mt-1 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" /> Bấm để thực hiện &amp; gặp gấu bông
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {recentLog.length > 0 && (
                <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/50 dark:bg-rose-950/25 space-y-1.5">
                  <div className="text-xs font-bold text-[var(--tbgm-muted)]">
                    Nhật ký hoạt động &amp; gặp gỡ vừa nhận:
                  </div>
                  {recentLog.map((line, i) => (
                    <div
                      key={i}
                      className="text-xs text-[var(--tbgm-text)] bg-white/80 dark:bg-zinc-900/70 px-3 py-1.5 rounded-xl"
                    >
                      <KonpeitoText text={line} size="xs" />
                    </div>
                  ))}
                </div>
              )}

              {/* Mixed Plushie Residents in this location (or all 150 mixed together) */}
              <div className="space-y-3 pt-2 border-t border-[var(--tbgm-border)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display font-bold text-base">
                      🧸 Cư Dân Gấu Bông Trộn Lẫn Đủ Loài Tại {activeSubLoc.name} (
                      {showAllInSubLoc ? PLUSHIE_RESIDENTS.length : residentsInActiveLoc.length} bé)
                    </h4>
                    <p className="text-xs text-[var(--tbgm-muted)]">
                      Tất cả các loài gấu bông (Ong Mật, Cún Nho, Dưa Hấu, Vịt Thủy Thủ, Heo Hồng, Thỏ, Mèo, Panda, Khủng Long, Ếch...) đều tụ họp chung tại từng địa điểm.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAllInSubLoc((prev) => !prev);
                      setSubLocVisibleCount(25);
                    }}
                    className="h-8 px-3 rounded-xl text-xs font-bold border border-rose-300 dark:border-rose-700 bg-rose-50/90 dark:bg-rose-950/60 text-[var(--tbgm-primary)] hover:bg-rose-100 cursor-pointer shrink-0"
                  >
                    {showAllInSubLoc
                      ? `📍 Xem nhóm cư dân chính tại map (${residentsInActiveLoc.length} bé đủ loài)`
                      : '🌈 Xem trọn bộ 150 bé trộn chung ngay tại map này'}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                  {(showAllInSubLoc
                    ? PLUSHIE_RESIDENTS.slice(0, subLocVisibleCount)
                    : residentsInActiveLoc
                  ).map((resident) => {
                    const entry = notebookMap[resident.id];
                    const isUnlocked = Boolean(entry);
                    return (
                      <div
                        key={resident.id}
                        onClick={() => openResidentDetail(resident)}
                        className="rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 p-3 flex flex-col justify-between gap-2 hover:-translate-y-1 hover:border-rose-400 transition-all cursor-pointer"
                      >
                        <div>
                          <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-rose-100 dark:border-zinc-800 bg-white">
                            <PlushieResidentAvatar
                              resident={resident}
                              size="md"
                              className="w-full h-full"
                            />
                          </div>
                          <div className="mt-2 space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-bold bg-rose-100/80 dark:bg-rose-950/60 text-[var(--tbgm-primary)]">
                                #{String(resident.number).padStart(3, '0')}
                              </span>
                              {isUnlocked && (
                                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 tbgm-permanent-black">
                                  ✓ Nhật Ký
                                </span>
                              )}
                            </div>
                            <div className="font-display font-bold text-xs sm:text-sm truncate">
                              {resident.emoji} {resident.name}
                            </div>
                            <div className="text-[10px] font-bold text-[var(--tbgm-primary)] truncate">
                              {resident.species}
                            </div>
                            <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                              {resident.role}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openResidentDetail(resident);
                          }}
                          className="w-full h-7 rounded-xl text-[11px] font-bold bg-rose-100/80 dark:bg-rose-950/60 text-[var(--tbgm-primary)] hover:bg-rose-200/80 cursor-pointer"
                        >
                          Xem chi tiết
                        </button>
                      </div>
                    );
                  })}
                </div>

                {showAllInSubLoc && subLocVisibleCount < PLUSHIE_RESIDENTS.length && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSubLocVisibleCount((prev) =>
                          Math.min(PLUSHIE_RESIDENTS.length, prev + 25)
                        )
                      }
                      className="h-9 px-4 rounded-xl text-xs font-bold border border-rose-300 dark:border-rose-700 bg-white/95 dark:bg-zinc-900/85 text-[var(--tbgm-primary)] hover:bg-rose-50 cursor-pointer"
                    >
                      🧸 Xem thêm cư dân gấu bông ({subLocVisibleCount}/{PLUSHIE_RESIDENTS.length} bé)
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================
          TAB 2 & TAB 3: DANH SÁCH 150 CƯ DÂN GẤU BÔNG & NHẬT KÝ KẸO BÔNG VĨNH VIỄN
         ======================================================================== */}
      {(activeTab === 'residents' || activeTab === 'notebook') && (
        <div className="space-y-5">
          {/* Permanent Cotton Candy Diary Summary Card when in Notebook Tab */}
          {activeTab === 'notebook' && (
            <div className="relative bakery-card rounded-3xl p-5 border-2 border-rose-300/90 dark:border-rose-800/80 space-y-4 overflow-hidden">
              {/* Decorative floating paperclip & heart pins at top-right corner */}
              <div
                className="hidden sm:flex items-center gap-1.5 absolute top-3.5 right-4 px-3 py-1 rounded-full bg-rose-50/90 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-500 shadow-2xs pointer-events-none"
                aria-hidden="true"
              >
                <Paperclip className="w-3.5 h-3.5 -rotate-45 text-amber-500" />
                <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-500" />
                <span className="text-[11px]">📎💗 Kỷ niệm ngọt ngào</span>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-extrabold text-[var(--tbgm-primary)] inline-flex flex-wrap items-center gap-1.5">
                    <Paperclip className="w-4 h-4 -rotate-12 text-amber-600 dark:text-amber-300" />
                    <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                    <span>NHẬT KÝ KẸO BÔNG · BỘ SƯU TẬP &amp; KỶ NIỆM</span>
                  </div>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl flex flex-wrap items-center gap-2">
                    <CottonCandyDiaryCharm />
                    <span>Nhật Ký Kẹo Bông · Lưu Giữ 150 Cư Dân Thị Trấn Thú Nhồi Bông</span>
                    <span className="inline-flex items-center gap-1 text-rose-500" aria-hidden="true">
                      <Paperclip className="w-4 h-4 rotate-12 text-amber-500" />
                      <Heart className="w-4 h-4 fill-rose-400 text-rose-500" />
                    </span>
                  </h3>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    Mọi bé gấu bông anh đã kết bạn, độ thân thiết, đánh dấu trái tim yêu thích và từng trang ghim giấy kỷ niệm đều được lưu giữ trong cuốn <strong className="text-[var(--tbgm-primary)]">Nhật Ký Kẹo Bông</strong> này.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {unlockedResidentCount < 150 && (
                    <button
                      type="button"
                      onClick={handleUnlockAll150ToNotebook}
                      className="h-9 px-4 rounded-2xl text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Kết Bạn Nhanh Trọn Bộ 150/150 Bé</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-[var(--tbgm-border)]">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="inline-flex items-center gap-1">
                      <Paperclip className="w-3.5 h-3.5 -rotate-12 text-amber-600 dark:text-amber-300" />
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                      <span>Cư dân trong Nhật Ký Kẹo Bông</span>
                    </span>
                    <span className="font-mono-num text-[var(--tbgm-primary)]">
                      {unlockedResidentCount}/150 ({Math.round((unlockedResidentCount / 150) * 100)}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 rounded-full bg-rose-200/70 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--tbgm-primary)] transition-all duration-300"
                      style={{ width: `${Math.min(100, (unlockedResidentCount / 150) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-[var(--tbgm-border)]">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>🗺️ Dấu mộc 16 Địa Điểm</span>
                    <span className="font-mono-num tbgm-permanent-black">
                      {exploredLocCount}/16 ({Math.round((exploredLocCount / 16) * 100)}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 rounded-full bg-amber-200/70 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, (exploredLocCount / 16) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-pink-50/70 dark:bg-pink-950/30 border border-[var(--tbgm-border)]">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>🏅 Huy Hiệu Kỷ Niệm</span>
                    <span className="font-mono-num tbgm-permanent-black">
                      {unlockedMemoryBadgeCount}/{MEMORY_BADGES.length}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[var(--tbgm-muted)]">
                    <span>Yêu thích: {favoriteResidentCount} bé</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('badges')}
                      className="font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
                    >
                      Mở bộ Huy Hiệu →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filter & Search Bar */}
          <div className="bakery-card rounded-3xl p-4 space-y-3 border border-[var(--tbgm-border)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search input */}
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPageIdx(0);
                  }}
                  placeholder="Tìm tên gấu bông, #001, mũ trùm, món ăn..."
                  className="w-full h-10 pl-9 pr-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 text-xs font-semibold focus:outline-none focus:border-rose-400"
                />
              </div>

              {/* Filter by 16 Locations */}
              <select
                value={locFilter}
                onChange={(e) => {
                  setLocFilter(e.target.value);
                  setPageIdx(0);
                }}
                className="h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 text-xs font-bold focus:outline-none focus:border-rose-400"
              >
                <option value="all">🗺️ Tất cả 16 Địa Điểm Ngọt Ngào</option>
                {PLUSHIE_TOWN_LOCATIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    #{String(l.number).padStart(2, '0')} {l.emoji} {l.name}
                  </option>
                ))}
              </select>

              {/* Filter by Rarity */}
              <select
                value={rarityFilter}
                onChange={(e) => {
                  setRarityFilter(e.target.value as RarityFilter);
                  setPageIdx(0);
                }}
                className="h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 text-xs font-bold focus:outline-none focus:border-rose-400"
              >
                <option value="all">✨ Tất cả Độ Hiếm (150)</option>
                <option value="Huyền Thoại">👑 Huyền Thoại</option>
                <option value="Sử Thi">💜 Sử Thi</option>
                <option value="Hiếm">💎 Hiếm</option>
                <option value="Thường">🌸 Thường</option>
              </select>

              {/* Filter by Notebook Status */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as StatusFilter);
                  setPageIdx(0);
                }}
                className="h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900/80 text-xs font-bold focus:outline-none focus:border-rose-400"
              >
                <option value="all">📎💗 Tất cả cư dân ({PLUSHIE_RESIDENTS.length})</option>
                <option value="unlocked">✓ Đã lưu trong Nhật Ký Kẹo Bông ({unlockedResidentCount})</option>
                <option value="favorite">❤️ Yêu thích ({favoriteResidentCount})</option>
                <option value="locked">🔒 Chưa kết bạn ({150 - unlockedResidentCount})</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--tbgm-muted)]">
              <span>
                Đang hiển thị <strong className="text-[var(--tbgm-text)]">{filteredResidents.length}</strong> / 150 cư dân gấu bông
              </span>
              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePageIdx === 0}
                    onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                    className="px-2.5 py-1 rounded-xl border border-[var(--tbgm-border)] disabled:opacity-40 font-bold cursor-pointer"
                  >
                    ← Trang trước
                  </button>
                  <span className="font-mono-num font-bold px-2">
                    Trang {safePageIdx + 1}/{totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePageIdx >= totalPages - 1}
                    onClick={() => setPageIdx((p) => Math.min(totalPages - 1, p + 1))}
                    className="px-2.5 py-1 rounded-xl border border-[var(--tbgm-border)] disabled:opacity-40 font-bold cursor-pointer"
                  >
                    Trang sau →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 150 Plushie Residents Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {pagedResidents.map((resident) => {
              const entry = notebookMap[resident.id];
              const isUnlocked = Boolean(entry);
              const isFav = Boolean(entry?.favorite);

              return (
                <article
                  key={resident.id}
                  onClick={() => openResidentDetail(resident)}
                  className={`bakery-card rounded-3xl p-3.5 flex flex-col justify-between gap-3 border transition-all hover:-translate-y-1 cursor-pointer ${
                    isUnlocked
                      ? 'border-rose-300/90 dark:border-rose-800/80'
                      : 'border-[var(--tbgm-border)]'
                  }`}
                >
                  <div>
                    {/* Kawaii Hooded Mascot Illustration Frame (Clean, no text overlaid on image) */}
                    <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-rose-100 dark:border-zinc-800 bg-white">
                      <PlushieResidentAvatar
                        resident={resident}
                        size="md"
                        className="w-full h-full transition-transform duration-200 hover:scale-105"
                      />
                    </div>

                    {/* Resident Summary Info */}
                    <div className="mt-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-1 flex-wrap">
                        <div className="inline-flex items-center gap-1">
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-extrabold bg-amber-100 dark:bg-amber-950/70 tbgm-permanent-black">
                            #{String(resident.number).padStart(3, '0')}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                              RARITY_BADGE_STYLES[resident.rarity]
                            }`}
                          >
                            {resident.rarity}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1">
                          {isUnlocked && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 tbgm-permanent-black inline-flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Nhật Ký</span>
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => handleToggleFavoritePlushie(resident, e)}
                            className="w-6 h-6 rounded-full bg-rose-50 dark:bg-rose-950/60 inline-flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                            title="Đánh dấu yêu thích"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isFav ? 'fill-rose-500 text-rose-500' : 'text-rose-400'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold text-[var(--tbgm-primary)] truncate">
                          {resident.nickname}
                        </span>
                        {entry && (
                          <span className="text-[10px] font-mono-num font-bold tbgm-permanent-black shrink-0">
                            💗 {entry.affection}%
                          </span>
                        )}
                      </div>

                      <h3 className="font-display font-bold text-sm sm:text-base leading-snug truncate">
                        {resident.emoji} {resident.name}
                      </h3>

                      <div className="text-[11px] font-semibold text-[var(--tbgm-muted)] truncate">
                        📍 {resident.homeLocationName}
                      </div>

                      <div className="text-[11px] text-[var(--tbgm-muted)] line-clamp-1">
                        🎀 {resident.costumeHood}
                      </div>

                      <div className="text-[11px] text-[var(--tbgm-muted)] line-clamp-1">
                        🍰 {resident.favoriteTreat}
                      </div>

                      {entry?.note && (
                        <div className="mt-1.5 p-2 rounded-xl bg-rose-50/80 dark:bg-rose-950/35 border border-rose-200/60 dark:border-rose-900/50 text-[11px] italic line-clamp-2">
                          “{entry.note}”
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 border-t border-[var(--tbgm-border)] flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openResidentDetail(resident);
                      }}
                      className="flex-1 h-8 px-2.5 rounded-xl text-[11px] font-bold bg-rose-100/80 dark:bg-rose-950/60 text-[var(--tbgm-primary)] hover:bg-rose-200/80 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Hồ sơ chi tiết</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBefriendPlushie(resident);
                      }}
                      className="h-8 px-2.5 rounded-xl text-[11px] font-bold bakery-btn-primary inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
                      title={
                        isUnlocked
                          ? 'Tặng kẹo ngọt tăng thân thiết'
                          : 'Kết bạn & lưu vào Nhật Ký Kẹo Bông'
                      }
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>{isUnlocked ? 'Tặng kẹo' : '+ Nhật Ký'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={safePageIdx === 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                className="h-9 px-4 rounded-2xl bakery-card text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                ← Trang trước
              </button>
              <span className="text-xs font-mono-num font-bold px-3">
                Trang {safePageIdx + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePageIdx >= totalPages - 1}
                onClick={() => setPageIdx((p) => Math.min(totalPages - 1, p + 1))}
                className="h-9 px-4 rounded-2xl bakery-card text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Trang sau →
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================
          TAB 4: HỆ THỐNG HUY HIỆU KỶ NIỆM (MEMORY BADGES) TỰ ĐỘNG TRAO TẶNG
         ======================================================================== */}
      {activeTab === 'badges' && (
        <div className="space-y-5">
          {/* Header & Auto-Unlock Stats Summary */}
          <section className="bakery-card rounded-3xl p-5 border-2 border-amber-300/80 dark:border-amber-700/70 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-extrabold tbgm-permanent-black inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span>MEMORY BADGES · TỰ ĐỘNG TRAO TẶNG VĨNH VIỄN</span>
                </div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl">
                  🏅 Huy Hiệu Kỷ Niệm Sổ Tay Gấu Bông ({unlockedMemoryBadgeCount}/{MEMORY_BADGES.length})
                </h3>
                <p className="text-xs text-[var(--tbgm-muted)] max-w-3xl leading-relaxed">
                  Huy hiệu được tự động mở khóa và lưu vĩnh viễn ngay khi anh đạt các cột mốc thời gian điểm danh hoặc sưu tầm đủ toàn bộ cư dân gấu bông trong từng khu vực.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="px-3 py-1.5 rounded-2xl text-xs font-mono-num font-bold bg-emerald-100 border border-emerald-300 tbgm-permanent-black">
                  ✓ Đã đạt: {unlockedMemoryBadgeCount}
                </span>
                <span className="px-3 py-1.5 rounded-2xl text-xs font-mono-num font-bold bg-rose-100 border border-rose-300 tbgm-permanent-black">
                  📅 Điểm danh: {memoryEvaluation.totalCheckInDays} ngày
                </span>
                <span className="px-3 py-1.5 rounded-2xl text-xs font-mono-num font-bold bg-amber-100 border border-amber-300 tbgm-permanent-black">
                  🧸 Cư dân: {memoryEvaluation.unlockedResidentsTotal}/150
                </span>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `Tất cả (${MEMORY_BADGES.length})` },
                  { id: 'checkin', label: '📅 Cột mốc Điểm Danh' },
                  { id: 'area', label: '🗺️ Sưu tầm 16 Khu Vực' },
                  { id: 'collection', label: '🧸 Tổng Cư Dân' },
                  { id: 'unlocked', label: `✓ Đã nhận (${unlockedMemoryBadgeCount})` },
                  {
                    id: 'locked',
                    label: `🔒 Chưa đạt (${MEMORY_BADGES.length - unlockedMemoryBadgeCount})`,
                  },
                ] as const
              ).map((flt) => (
                <button
                  key={flt.id}
                  type="button"
                  onClick={() => setBadgeFilter(flt.id)}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                    badgeFilter === flt.id
                      ? 'bakery-btn-primary border-transparent shadow-xs'
                      : 'bg-white/90 border-[var(--tbgm-border)] tbgm-permanent-black hover:border-rose-400'
                  }`}
                >
                  {flt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Memory Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMemoryBadges.map((badge) => {
              const prog = memoryEvaluation.progressById[badge.id] || {
                current: 0,
                target: badge.target,
                unlocked: false,
              };
              const pct = Math.min(100, Math.round((prog.current / prog.target) * 100));

              return (
                <article
                  key={badge.id}
                  className={`bakery-card rounded-3xl p-4 flex flex-col justify-between gap-3 border transition-all ${
                    prog.unlocked
                      ? 'border-amber-400 ring-1 ring-amber-300/70'
                      : 'border-[var(--tbgm-border)] opacity-90'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-2xl shrink-0 ${
                            prog.unlocked
                              ? 'bg-amber-100 border-amber-300 shadow-xs'
                              : 'bg-zinc-100 border-zinc-300 grayscale opacity-70'
                          }`}
                        >
                          {badge.emoji}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                RARITY_BADGE_STYLES[badge.rarity]
                              }`}
                            >
                              {badge.rarity}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 border border-rose-200 tbgm-permanent-black">
                              {badge.category === 'checkin'
                                ? 'Điểm Danh'
                                : badge.category === 'area'
                                  ? 'Khu Vực'
                                  : 'Sưu Tầm'}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-sm mt-1 leading-snug">
                            {badge.title}
                          </h4>
                        </div>
                      </div>

                      {prog.unlocked ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 border border-emerald-300 tbgm-permanent-black inline-flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Đã nhận
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 border border-zinc-300 tbgm-permanent-black shrink-0">
                          Đang tiến hành
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                      {badge.description}
                    </p>

                    {prog.extraLabel && (
                      <div className="px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold tbgm-permanent-black">
                        {prog.extraLabel}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[var(--tbgm-border)]">
                    <div className="flex items-center justify-between text-[11px] font-mono-num font-bold tbgm-permanent-black">
                      <span>
                        Tiến độ: {prog.current}/{prog.target}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-rose-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          prog.unlocked ? 'bg-amber-500' : 'bg-[var(--tbgm-primary)]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {prog.unlocked && prog.unlockedAt && (
                      <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--tbgm-muted)]">
                        <span>
                          Trao lúc:{' '}
                          {new Date(prog.unlockedAt).toLocaleDateString('vi-VN')}
                        </span>
                        {badge.locationId && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('locations');
                              setSelectedLocId(badge.locationId || null);
                            }}
                            className="font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
                          >
                            Xem khu vực →
                          </button>
                        )}
                      </div>
                    )}
                    {!prog.unlocked && badge.locationId && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('locations');
                            setSelectedLocId(badge.locationId || null);
                          }}
                          className="text-[10px] font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
                        >
                          Đến khu vực sưu tầm →
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================
          MODAL HỒ SƠ CHI TIẾT TỪNG BÉ GẤU BÔNG & SỔ TAY GHI CHÚ VĨNH VIỄN
         ======================================================================== */}
      {selectedResident && (
        <div
          onClick={() => setSelectedResident(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bakery-card w-full max-w-2xl rounded-3xl p-5 sm:p-6 border-2 border-rose-300 dark:border-rose-800 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-num font-extrabold bg-amber-400 text-neutral-950">
                    Cư dân #{String(selectedResident.number).padStart(3, '0')} / 150
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      RARITY_BADGE_STYLES[selectedResident.rarity]
                    }`}
                  >
                    {selectedResident.rarity}
                  </span>
                  {notebookMap[selectedResident.id] ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-white tbgm-img-text-white inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Đã lưu trong Nhật Ký Kẹo Bông</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-200 dark:bg-zinc-800 text-[var(--tbgm-muted)]">
                      Chưa ghi vào Nhật Ký Kẹo Bông
                    </span>
                  )}
                </div>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl mt-1.5">
                  {selectedResident.emoji} {selectedResident.name}{' '}
                  <span className="text-sm font-bold text-[var(--tbgm-primary)]">
                    ({selectedResident.nickname})
                  </span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedResident(null)}
                className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer shrink-0"
                aria-label="Đóng hồ sơ"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Top Portrait + Core Identity */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-5">
                <div className="w-full aspect-square rounded-3xl overflow-hidden border-2 border-rose-200 dark:border-rose-800 bg-white shadow-md">
                  <PlushieResidentAvatar
                    resident={selectedResident}
                    size="xl"
                    className="w-full h-full"
                  />
                </div>
              </div>

              <div className="sm:col-span-7 space-y-2.5 text-xs sm:text-sm">
                <div className="p-3 rounded-2xl bg-rose-50/80 dark:bg-rose-950/35 border border-[var(--tbgm-border)] italic font-bold text-[var(--tbgm-primary)]">
                  {selectedResident.catchphrase}
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/70 border border-[var(--tbgm-border)]">
                    <span className="font-bold text-[var(--tbgm-primary)]">🧸 Loài &amp; Trang phục mũ trùm:</span>{' '}
                    <span>{selectedResident.species} — {selectedResident.costumeHood}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/70 border border-[var(--tbgm-border)]">
                    <span className="font-bold text-[var(--tbgm-primary)]">📍 Địa điểm cư trú:</span>{' '}
                    <span>{selectedResident.homeLocationName}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/80 dark:bg-zinc-900/70 border border-[var(--tbgm-border)]">
                    <span className="font-bold text-[var(--tbgm-primary)]">👑 Vai trò trong thị trấn:</span>{' '}
                    <span>{selectedResident.role}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Attributes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-white/85 dark:bg-zinc-900/70 border border-[var(--tbgm-border)] space-y-1">
                <div className="font-extrabold text-[var(--tbgm-primary)]">🍰 Món ăn &amp; Đồ uống yêu thích</div>
                <div>{selectedResident.favoriteTreat}</div>
              </div>

              <div className="p-3 rounded-2xl bg-white/85 dark:bg-zinc-900/70 border border-[var(--tbgm-border)] space-y-1">
                <div className="font-extrabold text-[var(--tbgm-primary)]">🪄 Phụ kiện &amp; Vật bất ly thân</div>
                <div>{selectedResident.signatureProp}</div>
              </div>

              <div className="p-3 rounded-2xl bg-white/85 dark:bg-zinc-900/70 border border-[var(--tbgm-border)] space-y-1">
                <div className="font-extrabold text-[var(--tbgm-primary)]">💫 Tính cách đặc trưng</div>
                <div>{selectedResident.personality}</div>
              </div>

              <div className="p-3 rounded-2xl bg-white/85 dark:bg-zinc-900/70 border border-[var(--tbgm-border)] space-y-1">
                <div className="font-extrabold text-[var(--tbgm-primary)]">🎨 Sở thích hàng ngày</div>
                <div>{selectedResident.hobby}</div>
              </div>

              <div className="p-3 rounded-2xl bg-white/85 dark:bg-zinc-900/70 border border-[var(--tbgm-border)] space-y-1">
                <div className="font-extrabold text-[var(--tbgm-primary)]">☁️ Chất liệu bông nhồi</div>
                <div>{selectedResident.stuffingMaterial}</div>
              </div>

              <div className="p-3 rounded-2xl bg-white/85 dark:bg-zinc-900/70 border border-[var(--tbgm-border)] space-y-1">
                <div className="font-extrabold text-[var(--tbgm-primary)]">🎂 Sinh nhật &amp; Kích thước</div>
                <div>
                  Sinh nhật: {selectedResident.birthday} · {selectedResident.heightWeight}
                </div>
              </div>
            </div>

            {/* Full Backstory */}
            <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-[var(--tbgm-border)] space-y-1.5">
              <div className="text-xs font-extrabold text-[var(--tbgm-primary)]">
                📜 Câu chuyện &amp; Hồ sơ chi tiết tại Thị Trấn Thú Nhồi Bông
              </div>
              <p className="text-xs sm:text-sm leading-relaxed">
                {selectedResident.story}
              </p>
            </div>

            {/* Permanent Cotton Candy Diary Memory & Affection Panel */}
            <div className="relative p-4 rounded-2xl border-2 border-rose-200 dark:border-rose-800/80 bg-white/90 dark:bg-zinc-900/85 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-[var(--tbgm-primary)] inline-flex flex-wrap items-center gap-1.5">
                  <CottonCandyDiaryCharm size="sm" />
                  <NotebookPen className="w-4 h-4" />
                  <span>TRANG NHẬT KÝ KẸO BÔNG CỦA {selectedResident.name.toUpperCase()}</span>
                  <Paperclip className="w-3.5 h-3.5 rotate-12 text-amber-500" />
                  <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-500" />
                </div>
                {notebookMap[selectedResident.id] && (
                  <div className="flex items-center gap-3 text-xs font-mono-num font-bold">
                    <span className="tbgm-permanent-black">
                      💗 Thân thiết: {notebookMap[selectedResident.id].affection}/100
                    </span>
                    <span className="tbgm-permanent-black">
                      🎁 Đã tặng quà: {notebookMap[selectedResident.id].giftsGiven} lần
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-[var(--tbgm-muted)]">
                  Ghi chú kỷ niệm riêng của anh với bé (Lưu vào Nhật Ký Kẹo Bông):
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={`Viết đôi dòng kỷ niệm đáng yêu với ${selectedResident.name}...`}
                    className="flex-1 h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs font-semibold focus:outline-none focus:border-rose-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveResidentNote(selectedResident)}
                    className="h-10 px-4 rounded-2xl text-xs font-bold bg-rose-100 dark:bg-rose-950/70 text-[var(--tbgm-primary)] hover:bg-rose-200 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Paperclip className="w-3.5 h-3.5 -rotate-12" />
                    <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                    <span>Lưu ghi chú Nhật Ký</span>
                  </button>
                </div>
              </div>

              {/* Interactive Modal Footer Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleBefriendPlushie(selectedResident)}
                    className="h-10 px-4 rounded-2xl text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Gift className="w-4 h-4" />
                    <span>
                      {notebookMap[selectedResident.id]
                        ? 'Tặng Kẹo Ngọt (+15 Thân Thiết & Nhận Thưởng)'
                        : 'Kết Bạn & Lưu Vào Nhật Ký Kẹo Bông'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleToggleFavoritePlushie(selectedResident, e)}
                    className="h-10 px-3.5 rounded-2xl text-xs font-bold border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 inline-flex items-center gap-1.5 hover:border-rose-400 cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        notebookMap[selectedResident.id]?.favorite
                          ? 'fill-rose-500 text-rose-500'
                          : 'text-rose-500'
                      }`}
                    />
                    <span>
                      {notebookMap[selectedResident.id]?.favorite
                        ? 'Đã Yêu Thích'
                        : 'Đánh Dấu Yêu Thích'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const homeId = selectedResident.homeLocationId;
                    setSelectedResident(null);
                    setActiveTab('locations');
                    setSelectedLocId(homeId);
                  }}
                  className="h-10 px-3.5 rounded-2xl text-xs font-bold border border-[var(--tbgm-border)] hover:border-rose-400 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                  <span>Ghé {selectedResident.homeLocationName}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
