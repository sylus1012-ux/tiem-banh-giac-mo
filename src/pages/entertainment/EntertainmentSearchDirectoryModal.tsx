import React, { Suspense, useState, useMemo } from 'react';
import { Search, X, ChevronRight, Info } from 'lucide-react';
import {
  ENTERTAINMENT_LOCATIONS,
  isPrivateSweetDiaryLocation,
} from '../../data/entertainmentData';
import { EXPANDED_ENTERTAINMENT_IDEAS } from '../../data/expandedEntertainmentIdeas';
import { useBakery } from '../../context/BakeryContext';
import { EquippedAvatarWithFrame } from '../../components/EquippedAvatarWithFrame';
import { isImageAvatarSrc } from '../../utils/avatarUpload';

const CandyDistributionChart = React.lazy(() =>
  import('./CandyDistributionChart').then((m) => ({ default: m.CandyDistributionChart }))
);

interface RareCandyDef {
  id: string;
  name: string;
  emoji: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại' | 'Thần Thoại';
  exp: number;
  desc: string;
  lore: string;
}

const RARE_CANDY_CATALOG: RareCandyDef[] = [
  {
    id: 'common',
    name: 'Kẹo Thường',
    emoji: '🍬',
    rarity: 'Thường',
    exp: 350,
    desc: 'Kẹo cơ bản từ Lò Nướng Phép Thuật.',
    lore: 'Viên kẹo ngọt ngào đầu tiên mà mọi Thợ Bánh đều nướng được trong những bước chân chập chững đầu tiên.',
  },
  {
    id: 'rare',
    name: 'Kẹo Mút Cầu Vồng',
    emoji: '🍭',
    rarity: 'Hiếm',
    exp: 550,
    desc: 'Kẹo mút bảy sắc cầu vồng lấp lánh.',
    lore: 'Được chế tạo bằng cách hòa quyện ánh sáng phản chiếu từ sương sớm và bột kẹo dẻo cầu vồng.',
  },
  {
    id: 'epic',
    name: 'Cupcake Pha Lê',
    emoji: '🧁',
    rarity: 'Sử Thi',
    exp: 850,
    desc: 'Bánh cupcake kem sữa pha lê tinh khiết.',
    lore: 'Phủ một lớp kem sữa đặc biệt kết hợp cùng bột kim tuyến pha lê giúp tăng vọt chỉ số tinh thần.',
  },
  {
    id: 'legendary',
    name: 'Vương Miện Kim Cương',
    emoji: '👑',
    rarity: 'Huyền Thoại',
    exp: 1500,
    desc: 'Bảo vật vương miện vinh danh thợ bánh.',
    lore: 'Biểu tượng tối cao của nghệ nhân làm bánh cừ khôi nhất, tỏa ra hào quang vĩnh cửu.',
  },
  {
    id: 'celestial',
    name: 'Kẹo Sao Ngân Hà',
    emoji: '🌠',
    rarity: 'Thần Thoại',
    exp: 2500,
    desc: 'Viên kẹo rơi từ dải ngân hà huyền bí.',
    lore: 'Mang năng lượng của các vì sao băng xa xôi, chỉ xuất hiện khi lò nướng đạt đến cấp độ tối thượng.',
  },
];

// 10 lightweight Sparkle Aura positions surrounding the avatar
const SPARKLE_AURAS = Array.from({ length: 10 }).map((_, i) => {
  const angle = i * 36 * (Math.PI / 180);
  const radius = 36;
  return {
    id: i,
    x: Math.round(Math.cos(angle) * radius),
    y: Math.round(Math.sin(angle) * radius),
    delay: `${(i * 0.22).toFixed(2)}s`,
    glyph: i % 2 === 0 ? '✦' : '✧',
  };
});

function getCandyRank(exp: number) {
  if (exp >= 30000) {
    return {
      rank: 'SSS',
      name: '🍬 Thần Chủ Kẹo Ngọt',
      badgeBg: 'border-fuchsia-400 bg-fuchsia-100',
      auraColor: '#d946ef',
      glow: 'shadow-[0_0_14px_rgba(217,70,239,0.55)]',
    };
  }
  if (exp >= 18000) {
    return {
      rank: 'SS',
      name: '💎 Kim Cương Ngân Hà',
      badgeBg: 'border-cyan-400 bg-cyan-100',
      auraColor: '#06b6d4',
      glow: 'shadow-[0_0_12px_rgba(6,182,212,0.55)]',
    };
  }
  if (exp >= 10000) {
    return {
      rank: 'S',
      name: '⭐ Bạch Kim Phép Thuật',
      badgeBg: 'border-purple-400 bg-purple-100',
      auraColor: '#a855f7',
      glow: 'shadow-[0_0_12px_rgba(168,85,247,0.5)]',
    };
  }
  if (exp >= 5000) {
    return {
      rank: 'A',
      name: '👑 Vàng Hoàng Gia',
      badgeBg: 'border-amber-400 bg-amber-100',
      auraColor: '#f59e0b',
      glow: 'shadow-[0_0_10px_rgba(245,158,11,0.5)]',
    };
  }
  if (exp >= 2000) {
    return {
      rank: 'B',
      name: '🥈 Bạc Lấp Lánh',
      badgeBg: 'border-blue-400 bg-blue-100',
      auraColor: '#3b82f6',
      glow: 'shadow-[0_0_10px_rgba(59,130,246,0.45)]',
    };
  }
  return {
    rank: 'C',
    name: '🥉 Đồng Tập Sự',
    badgeBg: 'border-rose-400 bg-rose-100',
    auraColor: '#f43f5e',
    glow: 'shadow-[0_0_8px_rgba(244,63,94,0.4)]',
  };
}

function playRandomSweetChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)] || 659.25;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.42);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 500);
  } catch {
    // Ignore audio context restriction
  }
}

export const EntertainmentSearchDirectoryModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { isAdmin, setActiveEntertainmentLocation, setRoute, entertainment, settings } = useBakery();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'all' | 'locations' | 'ideas' | 'candies'>('all');
  const [candyRarityFilter, setCandyRarityFilter] = useState<string>('all');
  const [selectedCandyDetail, setSelectedCandyDetail] = useState<RareCandyDef | null>(null);
  const [visibleLocationLimit, setVisibleLocationLimit] = useState(24);

  const collectedCandies = entertainment.collectedCandies || {};
  const minigameExp = entertainment.exp || 0;
  const currentCandyRank = useMemo(() => getCandyRank(minigameExp), [minigameExp]);

  const filteredCandies = useMemo(() => {
    if (candyRarityFilter === 'all') return RARE_CANDY_CATALOG;
    return RARE_CANDY_CATALOG.filter((c) => c.rarity === candyRarityFilter);
  }, [candyRarityFilter]);

  const chartData = useMemo(() => {
    const rarityMap: Record<string, number> = {
      Thường: 0,
      Hiếm: 0,
      'Sử Thi': 0,
      'Huyền Thoại': 0,
      'Thần Thoại': 0,
    };
    RARE_CANDY_CATALOG.forEach((c) => {
      const count = collectedCandies[c.id] || 0;
      rarityMap[c.rarity] = (rarityMap[c.rarity] || 0) + count;
    });
    return Object.keys(rarityMap).map((rar) => ({
      rarity: rar,
      count: rarityMap[rar],
    }));
  }, [collectedCandies]);

  const accessibleLocations = useMemo(
    () =>
      ENTERTAINMENT_LOCATIONS.filter(
        (loc) => isAdmin || !isPrivateSweetDiaryLocation(loc)
      ),
    [isAdmin]
  );

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return accessibleLocations;
    return accessibleLocations.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.district.toLowerCase().includes(q) ||
        loc.tagline.toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q)
    );
  }, [accessibleLocations, searchQuery]);

  const displayedLocations = useMemo(
    () =>
      searchQuery.trim() ? filteredLocations : filteredLocations.slice(0, visibleLocationLimit),
    [filteredLocations, searchQuery, visibleLocationLimit]
  );

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return EXPANDED_ENTERTAINMENT_IDEAS;
    return EXPANDED_ENTERTAINMENT_IDEAS.map((cat) => ({
      ...cat,
      ideas: cat.ideas.filter(
        (i) => i.title.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)
      ),
    })).filter((cat) => cat.ideas.length > 0);
  }, [searchQuery]);

  const handleSelectLocation = (id: string) => {
    onClose();
    setActiveEntertainmentLocation(id);
    setRoute('entertainment');
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/60">
      <div className="bakery-card max-w-4xl w-full max-h-[90vh] rounded-3xl p-4 sm:p-6 flex flex-col gap-3.5 border-2 border-rose-400 bg-white shadow-2xl relative overflow-hidden tbgm-permanent-black">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 relative z-10 rounded-2xl bg-white/90 border border-rose-200 p-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-rose-100 border border-rose-300 flex items-center justify-center text-2xl shrink-0">
              🧭
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base sm:text-xl truncate">
                Tra Cứu Tính Năng &amp; Sưu Tập Kẹo ✨
              </h3>
              <p className="text-[11px] sm:text-xs font-semibold opacity-85 truncate">
                Tìm kiếm toàn bộ hơn 700 minigame ngọt ngào sắc màu, 100+ cổng địa điểm giải trí, 144+ ý tưởng mở rộng &amp; Candy Rank!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-rose-100 border border-rose-300 font-bold flex items-center justify-center cursor-pointer hover:bg-rose-200 shrink-0"
            aria-label="Đóng"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Search Bar & Tabs */}
        <div className="space-y-2.5 relative z-10">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 opacity-70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập tên tính năng, kẹo, pokemon, minigame..."
              className="w-full h-11 pl-11 pr-4 rounded-2xl border-2 border-rose-200 bg-white/95 text-xs sm:text-sm font-bold focus:outline-none focus:border-rose-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSelectedTab('all')}
              className={`h-8 sm:h-9 px-3 sm:px-4 rounded-full text-[11px] sm:text-xs font-bold cursor-pointer transition-colors whitespace-nowrap border ${
                selectedTab === 'all'
                  ? 'bg-rose-200 border-rose-400 shadow-2xs'
                  : 'bg-white/90 border-rose-200 hover:bg-rose-50'
              }`}
            >
              Tất Cả (700+ Minigame &amp; Ý Tưởng)
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('locations')}
              className={`h-8 sm:h-9 px-3 sm:px-4 rounded-full text-[11px] sm:text-xs font-bold cursor-pointer transition-colors whitespace-nowrap border ${
                selectedTab === 'locations'
                  ? 'bg-rose-200 border-rose-400 shadow-2xs'
                  : 'bg-white/90 border-rose-200 hover:bg-rose-50'
              }`}
            >
              Địa Điểm ({filteredLocations.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('ideas')}
              className={`h-8 sm:h-9 px-3 sm:px-4 rounded-full text-[11px] sm:text-xs font-bold cursor-pointer transition-colors whitespace-nowrap border ${
                selectedTab === 'ideas'
                  ? 'bg-rose-200 border-rose-400 shadow-2xs'
                  : 'bg-white/90 border-rose-200 hover:bg-rose-50'
              }`}
            >
              144+ Ý Tưởng
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('candies')}
              className={`h-8 sm:h-9 px-3 sm:px-4 rounded-full text-[11px] sm:text-xs font-bold cursor-pointer transition-colors whitespace-nowrap border ${
                selectedTab === 'candies'
                  ? 'bg-rose-200 border-rose-400 shadow-2xs'
                  : 'bg-white/90 border-rose-200 hover:bg-rose-50'
              }`}
            >
              🍬 Danh Sách Kẹo &amp; Rank
            </button>
          </div>
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 relative z-10">
          {/* Candy Rank & Collection Tab */}
          {selectedTab === 'candies' && (
            <div className="space-y-3 p-4 sm:p-5 rounded-2xl border-2 border-indigo-300 bg-white/92 shadow-sm">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4">
                  {/* User Avatar with 10 lightweight Sparkle Aura nodes surrounding it */}
                  <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                    {SPARKLE_AURAS.map((sparkle) => (
                      <span
                        key={sparkle.id}
                        className="absolute text-xs font-bold pointer-events-none animate-pulse select-none"
                        style={{
                          transform: `translate3d(${sparkle.x}px, ${sparkle.y}px, 0)`,
                          animationDuration: '2.2s',
                          animationDelay: sparkle.delay,
                          color: currentCandyRank.auraColor,
                        }}
                      >
                        {sparkle.glyph}
                      </span>
                    ))}
                    <div
                      className={`relative z-10 rounded-2xl p-0.5 border-2 ${currentCandyRank.glow} ${currentCandyRank.badgeBg}`}
                    >
                      <EquippedAvatarWithFrame
                        frameId={entertainment.equippedAvatarFrameId}
                        avatarSrc={
                          isImageAvatarSrc(settings.profile?.avatar)
                            ? settings.profile?.avatar
                            : undefined
                        }
                        avatarEmoji={
                          !isImageAvatarSrc(settings.profile?.avatar)
                            ? settings.profile?.avatar || '🧁'
                            : '🧁'
                        }
                        sizeClass="w-12 h-12 rounded-xl"
                        alt={settings.profile?.displayName || 'Chủ Tiệm'}
                      />
                    </div>
                  </div>

                  <div>
                    <h4 className="font-display font-bold text-sm sm:text-base">
                      Candy Rank (Rank {currentCandyRank.rank})
                    </h4>
                    <p className="text-xs font-semibold opacity-85">
                      Đồng bộ giữa web &amp; app · EXP: {minigameExp.toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>

                <div
                  className={`px-4 py-2 rounded-2xl border-2 font-display font-extrabold text-xs sm:text-sm ${currentCandyRank.badgeBg}`}
                >
                  {currentCandyRank.name}
                </div>
              </div>

              {/* Rarity Filter */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-200">
                <span className="text-xs font-bold">Lọc độ hiếm:</span>
                {['all', 'Thường', 'Hiếm', 'Sử Thi', 'Huyền Thoại', 'Thần Thoại'].map((rar) => (
                  <button
                    key={rar}
                    type="button"
                    onClick={() => setCandyRarityFilter(rar)}
                    className={`h-7 px-3 rounded-full text-[11px] font-bold cursor-pointer border transition-colors ${
                      candyRarityFilter === rar
                        ? 'bg-rose-200 border-rose-400'
                        : 'bg-white border-rose-200 hover:bg-rose-50'
                    }`}
                  >
                    {rar === 'all' ? 'Tất Cả' : rar}
                  </button>
                ))}
              </div>

              {/* Lazy-loaded Recharts Candy Rarity Distribution Chart */}
              <div className="p-3.5 rounded-2xl border border-rose-200 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <h5 className="font-display font-bold text-xs flex items-center gap-1.5">
                    <span>📊</span>
                    Biểu Đồ Phân Bổ Kẹo Theo Độ Hiếm (Rank {currentCandyRank.rank})
                  </h5>
                  <span className="text-[10px] font-bold opacity-70">Recharts</span>
                </div>
                <Suspense
                  fallback={
                    <div className="h-44 flex items-center justify-center text-xs font-bold">
                      Đang tải biểu đồ kẹo...
                    </div>
                  }
                >
                  <CandyDistributionChart data={chartData} />
                </Suspense>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredCandies.map((c) => {
                  const count = collectedCandies[c.id] || 0;
                  return (
                    <div
                      key={c.id}
                      onClick={() => {
                        playRandomSweetChime();
                        setSelectedCandyDetail(c);
                      }}
                      className="p-3 rounded-xl border border-rose-200 hover:border-rose-400 bg-white flex items-center justify-between gap-3 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">{c.emoji}</span>
                        <div className="min-w-0">
                          <h5 className="font-bold text-xs truncate">{c.name}</h5>
                          <span className="text-[10px] font-bold opacity-80">
                            {c.rarity} · +{c.exp} EXP
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-num text-xs font-extrabold px-2.5 py-1 rounded-full bg-rose-100 border border-rose-300">
                          ×{count}
                        </span>
                        <Info className="w-4 h-4 opacity-70" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(selectedTab === 'all' || selectedTab === 'locations') && (
            <div className="space-y-3 tbgm-perf-section">
              <div className="flex items-center justify-between gap-2 px-1">
                <h4 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider bg-white/90 px-3 py-1 rounded-full border border-rose-200">
                  📌 Địa Điểm Giải Trí &amp; Minigame ({filteredLocations.length})
                </h4>
                {selectedTab === 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTab('candies')}
                    className="text-xs font-extrabold px-3 py-1 rounded-full bg-amber-100 border border-amber-300 cursor-pointer hover:bg-amber-200"
                  >
                    🍬 Rank {currentCandyRank.rank} · Xem Kẹo
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {displayedLocations.map((loc) => (
                  <div
                    key={loc.id}
                    onClick={() => handleSelectLocation(loc.id)}
                    className="p-3.5 rounded-2xl border border-rose-200 hover:border-rose-400 transition-colors cursor-pointer flex items-start gap-3 group bg-white/92"
                  >
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl shrink-0 shadow-2xs border border-white"
                      style={{ backgroundColor: loc.accentColor }}
                    >
                      {loc.emoji}
                    </div>
                    <div className="min-w-0 space-y-0.5 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 border border-rose-200 truncate">
                          {loc.district}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <h5 className="font-display font-bold text-xs sm:text-sm truncate">
                        {loc.name}
                      </h5>
                      <p className="text-[11px] font-medium opacity-80 line-clamp-1 leading-relaxed">
                        {loc.tagline || loc.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {!searchQuery.trim() && filteredLocations.length > visibleLocationLimit && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleLocationLimit((n) => n + 36)}
                    className="h-9 px-5 rounded-full bg-white/95 border-2 border-rose-300 hover:bg-rose-100 text-xs font-extrabold cursor-pointer"
                  >
                    Xem thêm địa điểm ({filteredLocations.length - visibleLocationLimit} còn lại)
                  </button>
                </div>
              )}
            </div>
          )}

          {(selectedTab === 'all' || selectedTab === 'ideas') && (
            <div className="space-y-4 pt-1 tbgm-perf-section">
              <h4 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider bg-white/90 px-3 py-1 rounded-full border border-indigo-200 inline-block">
                💡 Danh Mục 144+ Ý Tưởng Mới Mở Rộng
              </h4>
              {filteredIdeas.map((cat) => (
                <div
                  key={cat.id}
                  className="space-y-2.5 p-3.5 rounded-2xl border border-rose-200 bg-white/92"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{cat.emoji}</span>
                    <div>
                      <h5 className="font-display font-bold text-sm">{cat.name}</h5>
                      <p className="text-[11px] font-medium opacity-80">{cat.description}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                    {cat.ideas.map((idea) => (
                      <div
                        key={idea.title}
                        className="p-2.5 rounded-xl border border-rose-200 bg-rose-50/50 space-y-0.5"
                      >
                        <div className="font-bold text-xs flex items-center gap-1">
                          <span>✦</span>
                          <span className="truncate">{idea.title}</span>
                        </div>
                        <p className="text-[11px] font-medium opacity-80 line-clamp-2 leading-snug">
                          {idea.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CANDY DETAIL POPUP MODAL */}
        {selectedCandyDetail && (
          <div className="fixed inset-0 z-[10005] flex items-center justify-center p-4 bg-black/60">
            <div className="max-w-sm w-full rounded-3xl p-6 flex flex-col gap-4 border-2 border-rose-400 bg-white shadow-2xl relative tbgm-permanent-black">
              <div className="flex items-center justify-between border-b border-rose-200 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{selectedCandyDetail.emoji}</span>
                  <div>
                    <h5 className="font-display font-bold text-base">
                      {selectedCandyDetail.name}
                    </h5>
                    <span className="text-xs font-bold opacity-85">
                      {selectedCandyDetail.rarity} · +{selectedCandyDetail.exp} EXP
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCandyDetail(null)}
                  className="w-8 h-8 rounded-full bg-rose-100 border border-rose-300 font-bold flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs font-medium leading-relaxed">
                <p>
                  <strong>Mô tả:</strong> {selectedCandyDetail.desc}
                </p>
                <p>
                  <strong>Truyền thuyết:</strong> {selectedCandyDetail.lore}
                </p>
                <div className="pt-2 border-t border-rose-200 flex items-center justify-between font-bold">
                  <span>Đã sở hữu:</span>
                  <span className="font-mono-num text-sm">
                    ×{collectedCandies[selectedCandyDetail.id] || 0} viên
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCandyDetail(null)}
                className="h-10 rounded-full bg-rose-200 hover:bg-rose-300 border border-rose-400 text-xs font-extrabold cursor-pointer"
              >
                Đã hiểu ✨
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-2.5 border-t border-rose-200 bg-white/90 rounded-2xl px-3 py-2 flex items-center justify-between text-[11px] font-bold relative z-10">
          <span>🧭 Đồng bộ web &amp; app vĩnh viễn</span>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-5 rounded-full bg-rose-200 hover:bg-rose-300 border border-rose-400 text-xs font-extrabold cursor-pointer"
          >
            Đóng ✨
          </button>
        </div>
      </div>
    </div>
  );
};
