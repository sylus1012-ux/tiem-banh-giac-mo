import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { triggerSweetHarvestEffect } from '../../utils/confetti';
import type { EntertainmentState } from '../../types';
import {
  EMPIRE_CATEGORIES,
  EMPIRE_STUDIOS,
  getStudioItemCount,
  useRainbowCandyEmpireStore,
  type EmpireCategoryId,
  type EmpireStudioId,
} from './rainbowCandyEmpireStore';
import {
  BentoCakeStudio,
  CandyJarStudio,
  CloudPostStudio,
  GiftBoxStudio,
  PhotoboothStudio,
  StarWishesStudio,
  TerrariumStudio,
  type EmpireStudioCommonProps,
} from './RainbowCandyEmpireStudiosA';
import {
  ClawMachineStudio,
  FlowerBoutiqueStudio,
  KnittingCraftStudio,
  MoonCinemaStudio,
  MusicBoxStudio,
  ParfaitBarStudio,
  PerfumeAtelierStudio,
} from './RainbowCandyEmpireStudiosB';
import {
  CountdownStudio,
  FortuneCookieStudio,
  MoodJellyStudio,
  PicnicBlanketStudio,
  SnowglobeStudio,
  TeaPartyStudio,
  ToploaderStudio,
} from './RainbowCandyEmpireStudiosC';

interface RainbowCandyEmpireViewProps {
  onBack: () => void;
}

export const RainbowCandyEmpireView: React.FC<RainbowCandyEmpireViewProps> = ({ onBack }) => {
  const { characters, updateEntertainment, pushToast } = useBakery();
  const { state, updateState } = useRainbowCandyEmpireStore();

  const [activeStudioId, setActiveStudioId] = useState<EmpireStudioId | null>(null);
  const [category, setCategory] = useState<EmpireCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const visitedCount = useMemo(
    () => EMPIRE_STUDIOS.filter((s) => Boolean(state.visitedStudios[s.id])).length,
    [state.visitedStudios]
  );

  const totalCreations = useMemo(
    () => EMPIRE_STUDIOS.reduce((sum, s) => sum + getStudioItemCount(state, s.id), 0),
    [state]
  );

  const filteredStudios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EMPIRE_STUDIOS.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const handleOpenStudio = useCallback(
    (id: EmpireStudioId) => {
      setActiveStudioId(id);
      updateState((prev) =>
        prev.visitedStudios[id]
          ? prev
          : { ...prev, visitedStudios: { ...prev.visitedStudios, [id]: true } }
      );
    },
    [updateState]
  );

  const handleReward = useCallback(
    (label: string, emojis: string[]) => {
      const dreamGain = 350 + Math.floor(Math.random() * 151);
      const candyGain = 150 + Math.floor(Math.random() * 51);
      const starGain = 150 + Math.floor(Math.random() * 51);
      const expGain = 350 + Math.floor(Math.random() * 51);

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

      triggerSweetHarvestEffect({ emojis, isBulk: false });
      pushToast(
        `${label}! +${dreamGain} Dream · +${candyGain} Candy · +${starGain} Star · +${expGain} EXP`,
        'sparkle'
      );
    },
    [pushToast, updateEntertainment]
  );

  const activeStudio = useMemo(
    () => EMPIRE_STUDIOS.find((s) => s.id === activeStudioId) || null,
    [activeStudioId]
  );

  const activeStudioIndex = useMemo(
    () => (activeStudioId ? EMPIRE_STUDIOS.findIndex((s) => s.id === activeStudioId) : -1),
    [activeStudioId]
  );

  const commonProps: EmpireStudioCommonProps = {
    state,
    updateState,
    characters,
    onReward: handleReward,
  };

  const renderStudioBody = (id: EmpireStudioId) => {
    switch (id) {
      case 'candy-jar':
        return <CandyJarStudio {...commonProps} />;
      case 'photobooth':
        return <PhotoboothStudio {...commonProps} />;
      case 'cloud-post':
        return <CloudPostStudio {...commonProps} />;
      case 'bento-cake':
        return <BentoCakeStudio {...commonProps} />;
      case 'star-wishes':
        return <StarWishesStudio {...commonProps} />;
      case 'gift-box':
        return <GiftBoxStudio {...commonProps} />;
      case 'terrarium':
        return <TerrariumStudio {...commonProps} />;
      case 'perfume':
        return <PerfumeAtelierStudio {...commonProps} />;
      case 'claw-machine':
        return <ClawMachineStudio {...commonProps} />;
      case 'knitting':
        return <KnittingCraftStudio {...commonProps} />;
      case 'moon-cinema':
        return <MoonCinemaStudio {...commonProps} />;
      case 'parfait':
        return <ParfaitBarStudio {...commonProps} />;
      case 'flower-boutique':
        return <FlowerBoutiqueStudio {...commonProps} />;
      case 'music-box':
        return <MusicBoxStudio {...commonProps} />;
      case 'countdown':
        return <CountdownStudio {...commonProps} />;
      case 'mood-jelly':
        return <MoodJellyStudio {...commonProps} />;
      case 'tea-party':
        return <TeaPartyStudio {...commonProps} />;
      case 'toploader':
        return <ToploaderStudio {...commonProps} />;
      case 'snowglobe':
        return <SnowglobeStudio {...commonProps} />;
      case 'fortune-cookie':
        return <FortuneCookieStudio {...commonProps} />;
      case 'picnic':
        return <PicnicBlanketStudio {...commonProps} />;
    }
  };

  /* Active Studio Detail Workspace */
  if (activeStudio) {
    const prevStudio =
      activeStudioIndex > 0
        ? EMPIRE_STUDIOS[activeStudioIndex - 1]
        : EMPIRE_STUDIOS[EMPIRE_STUDIOS.length - 1];
    const nextStudio =
      activeStudioIndex >= 0 && activeStudioIndex < EMPIRE_STUDIOS.length - 1
        ? EMPIRE_STUDIOS[activeStudioIndex + 1]
        : EMPIRE_STUDIOS[0];

    return (
      <div className="tbgm-rainbow-empire-scope space-y-6 pb-8">
        {/* Clean Workspace Header */}
        <div className="bakery-card rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveStudioId(null)}
              className="h-11 px-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 hover:border-rose-400 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Bản đồ Đế Quốc</span>
            </button>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
                {String(activeStudio.order).padStart(2, '0')} / 21 · {activeStudio.categoryLabel}
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl truncate">
                {activeStudio.emoji} {activeStudio.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenStudio(prevStudio.id)}
              className="h-11 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 hover:border-rose-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title={prevStudio.title}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Góc trước</span>
            </button>
            <button
              type="button"
              onClick={() => handleOpenStudio(nextStudio.id)}
              className="h-11 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 hover:border-rose-400 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title={nextStudio.title}
            >
              <span className="hidden sm:inline">Góc kế tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Studio Workspace */}
        {renderStudioBody(activeStudio.id)}
      </div>
    );
  }

  /* Main Kingdom Hub Overview */
  return (
    <div className="tbgm-rainbow-empire-scope space-y-6 pb-8">
      {/* Clean Bright Kingdom Header */}
      <section className="bakery-card rounded-3xl p-5 sm:p-7 space-y-4 border-2 border-pink-300/80 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-11 px-4 rounded-2xl bg-white/90 hover:border-rose-400 border border-pink-300/80 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Góc Giải Trí</span>
          </button>

          <div className="text-xs font-bold tabular-nums text-right">
            Đã ghé thăm {visitedCount}/21 góc · {totalCreations} kỷ vật đã lưu
          </div>
        </div>

        <div className="max-w-2xl space-y-1.5">
          <h1 className="font-display font-bold text-2xl sm:text-3xl leading-tight">
            🌈 Đế Quốc Kẹo Cầu Vồng
          </h1>
          <p className="text-xs sm:text-sm font-semibold leading-relaxed">
            Gom trọn 21 góc thủ công, bếp bánh, chụp ảnh photobooth, hộp nhạc dây cót, thư bồ câu
            mây hồng và bầu trời ước nguyện.
          </p>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {EMPIRE_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bakery-btn-primary border-transparent shadow-xs'
                    : 'bg-white/90 border-pink-300/80 text-black tbgm-permanent-black hover:border-rose-400'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <label className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-black/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm trong 21 góc kẹo cầu vồng..."
            className="w-full h-11 pl-10 pr-4 rounded-2xl border border-pink-300/80 bg-white/92 text-black tbgm-permanent-black text-sm"
          />
        </label>
      </div>

      {/* 21 Studios Directory Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStudios.map((studio) => {
          const savedCount = getStudioItemCount(state, studio.id);
          const visited = Boolean(state.visitedStudios[studio.id]);
          return (
            <button
              key={studio.id}
              type="button"
              onClick={() => handleOpenStudio(studio.id)}
              className="bakery-card rounded-3xl p-5 text-left hover:-translate-y-1 transition-transform duration-150 cursor-pointer flex flex-col justify-between gap-4 border border-[var(--tbgm-border)] hover:border-rose-300 dark:hover:border-rose-700"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-2xl shrink-0 ${studio.accentBg} ${studio.accentBorder}`}
                  >
                    {studio.emoji}
                  </div>
                  <div className="text-right text-xs font-semibold text-[var(--tbgm-muted)] tabular-nums">
                    <span>{String(studio.order).padStart(2, '0')}. </span>
                    <span>{studio.categoryLabel}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-bold text-base leading-snug">{studio.title}</h3>
                  <p className="text-xs text-[var(--tbgm-muted)] mt-1 leading-relaxed">
                    {studio.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--tbgm-border)] flex items-center justify-between text-xs font-semibold text-[var(--tbgm-muted)]">
                <span className="tabular-nums">
                  {savedCount > 0
                    ? `${savedCount} kỷ vật đã lưu`
                    : visited
                      ? 'Đã khám phá'
                      : 'Chạm để mở góc'}
                </span>
                <span className="text-[var(--tbgm-primary)] font-bold inline-flex items-center gap-0.5">
                  <span>Mở</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {filteredStudios.length === 0 && (
        <div className="bakery-card rounded-3xl p-8 text-center space-y-2">
          <div className="text-3xl">🍬</div>
          <p className="text-sm font-bold">Không tìm thấy góc nào khớp từ khóa đó</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSearchQuery('');
            }}
            className="h-10 px-4 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer"
          >
            Xem lại cả 21 góc
          </button>
        </div>
      )}
    </div>
  );
};
