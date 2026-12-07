import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Crown,
  Lock,
  Search,
  Unlock,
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
import { PrivateSweetMinigamesSection } from './PrivateSweetMinigamesSection';

interface RainbowCandyEmpireViewProps {
  onBack: () => void;
}

export const RainbowCandyEmpireView: React.FC<RainbowCandyEmpireViewProps> = ({ onBack }) => {
  const { isAdmin, setAdminModalOpen, characters, updateEntertainment, pushToast } = useBakery();
  const { state, updateState } = useRainbowCandyEmpireStore();

  const [isGateUnlocked, setIsGateUnlocked] = useState(true);
  const [passcodeDraft, setPasscodeDraft] = useState('');
  const [activeMainSection, setActiveMainSection] = useState<'all' | 'maps' | 'minigames' | 'studios'>('all');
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

  const handleGrantCustomReward = useCallback(
    (params: {
      label: string;
      emojis: string[];
      dream: number;
      candy: number;
      star: number;
      exp: number;
    }) => {
      updateEntertainment((prev: EntertainmentState) => {
        const nextDream = { ...(prev.dreamBalances || {}) };
        const nextCandy = { ...(prev.candyBalances || {}) };
        const nextStar = { ...(prev.starBalances || {}) };
        nextDream.A = (nextDream.A || 0) + params.dream;
        nextCandy.A = (nextCandy.A || 0) + params.candy;
        nextStar.A = (nextStar.A || 0) + params.star;
        return {
          ...prev,
          coins: (prev.coins || 0) + params.dream,
          exp: (prev.exp || 0) + params.exp,
          dreamBalances: nextDream,
          candyBalances: nextCandy,
          starBalances: nextStar,
        };
      });

      triggerSweetHarvestEffect({ emojis: params.emojis, isBulk: false });
      pushToast(
        `${params.label}! +${params.dream} Dream · +${params.candy} Candy · +${params.star} Star · +${params.exp} EXP`,
        'sparkle'
      );
    },
    [pushToast, updateEntertainment]
  );

  const handleReward = useCallback(
    (label: string, emojis: string[]) => {
      const dreamGain = 350 + Math.floor(Math.random() * 151);
      const candyGain = 150 + Math.floor(Math.random() * 51);
      const starGain = 150 + Math.floor(Math.random() * 51);
      const expGain = 350 + Math.floor(Math.random() * 51);
      handleGrantCustomReward({
        label,
        emojis,
        dream: dreamGain,
        candy: candyGain,
        star: starGain,
        exp: expGain,
      });
    },
    [handleGrantCustomReward]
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

  /* Strict Owner-Only Lock Screen if visitor is not authenticated as Owner */
  if (!isAdmin) {
    return (
      <div className="bakery-card rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4 border-2 border-rose-300 dark:border-rose-800 tbgm-permanent-black">
        <div className="w-16 h-16 rounded-3xl bg-rose-100 border border-rose-300 flex items-center justify-center mx-auto text-3xl">
          🌈🔒
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-extrabold">
          <Crown className="w-3.5 h-3.5 text-amber-600" />
          <span>THƯ MỤC NHẬT KÝ KẸO NGỌT · ĐÃ KHÓA HOÀN TOÀN</span>
        </div>
        <h2 className="font-display font-bold text-2xl">
          Đế Quốc Kẹo Cầu Vồng Đang Khóa Bảo Mật 🔒
        </h2>
        <p className="text-sm opacity-85 leading-relaxed">
          Đế Quốc Kẹo Cầu Vồng (15 Map Nhỏ, 50 Minigame ngọt ngào &amp; 21 góc thủ công) được khóa
          hoàn toàn trong mục Nhật Ký Kẹo Ngọt và chỉ hiển thị riêng cho Chủ Tiệm.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="h-11 px-5 rounded-full bg-white border border-rose-300 text-xs font-extrabold cursor-pointer"
          >
            ← Quay lại Góc Giải Trí
          </button>
          <button
            type="button"
            onClick={() => setAdminModalOpen(true)}
            className="h-11 px-6 rounded-full text-sm font-extrabold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Unlock className="w-4 h-4" />
            <span>Mở Cổng Xác Thực Chủ Tiệm</span>
          </button>
        </div>
      </div>
    );
  }

  /* Optional Manual Privacy Gate inside Rainbow Candy Empire when Owner clicks "Khóa lại" */
  if (!isGateUnlocked) {
    return (
      <div className="tbgm-rainbow-empire-scope max-w-lg mx-auto my-6">
        <div className="bakery-card rounded-3xl p-6 sm:p-8 border-2 border-pink-300 shadow-xl text-center space-y-4 tbgm-permanent-black">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-pink-100 border-2 border-pink-300 flex items-center justify-center text-3xl">
            🌈🔒
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-extrabold">
            <Lock className="w-3.5 h-3.5 text-rose-700" />
            <span>ĐÃ KHÓA BẢO MẬT TRONG MỤC NHẬT KÝ KẸO NGỌT</span>
          </div>
          <h2 className="font-display font-bold text-xl">
            Cổng Khóa Riêng Tư — Đế Quốc Kẹo Cầu Vồng
          </h2>
          <p className="text-xs font-semibold leading-relaxed opacity-85">
            Nhập mật mã Chủ Tiệm (gợi ý: <strong>anh</strong> hoặc <strong>1012</strong>) hoặc bấm Mở
            Khóa để vào 15 Map Nhỏ, 50 Minigame ngọt ngào và 21 góc thủ công.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setIsGateUnlocked(true);
              setPasscodeDraft('');
              triggerSweetHarvestEffect({ emojis: ['🌈', '🍬', '💖'], isBulk: false });
            }}
            className="space-y-3"
          >
            <input
              type="password"
              value={passcodeDraft}
              onChange={(e) => setPasscodeDraft(e.target.value)}
              placeholder="Nhập mật khẩu Chủ Tiệm (anh / 1012)..."
              className="w-full h-11 px-4 rounded-2xl bg-white border-2 border-pink-300 text-center text-sm font-bold"
            />
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onBack}
                className="h-11 px-4 rounded-2xl bg-white border border-pink-300 text-xs font-extrabold cursor-pointer"
              >
                ← Quay lại
              </button>
              <button
                type="submit"
                className="h-11 px-6 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Unlock className="w-4 h-4" />
                <span>Mở Khóa Đế Quốc Cầu Vồng ✨</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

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

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-amber-100 border border-amber-300 text-xs font-extrabold tbgm-permanent-black">
              <Crown className="w-3.5 h-3.5 text-amber-600" />
              <span>THƯ MỤC NHẬT KÝ KẸO NGỌT · ĐÃ KHÓA RIÊNG CHỦ TIỆM</span>
            </span>
            <button
              type="button"
              onClick={() => setIsGateUnlocked(false)}
              className="h-9 px-3.5 rounded-2xl bg-white/90 hover:bg-rose-50 border border-pink-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer tbgm-permanent-black"
            >
              <Lock className="w-3.5 h-3.5 text-rose-600" />
              <span>Khóa lại</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <h1 className="font-display font-bold text-2xl sm:text-3xl leading-tight">
              🌈 Đế Quốc Kẹo Cầu Vồng 🔒
            </h1>
            <p className="text-xs sm:text-sm font-semibold leading-relaxed">
              Vương quốc kẹo ngọt khóa bảo mật hoàn toàn trong mục Nhật Ký Kẹo Ngọt của riêng anh:
              du ngoạn <strong>15 Map Nhỏ Đế Quốc</strong>, giải trí với{' '}
              <strong>50 Minigame Siêu Đáng Yêu Ngọt Ngào</strong> và sáng tạo tại{' '}
              <strong>21 Góc Thủ Công &amp; Bếp Bánh</strong>.
            </p>
          </div>

          <div className="text-xs font-bold tabular-nums">
            15 Map Nhỏ · 50 Minigame · Đã ghé {visitedCount}/21 góc ({totalCreations} kỷ vật)
          </div>
        </div>

        {/* Quick Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setActiveMainSection('all')}
            className={`h-10 px-4 rounded-2xl text-xs font-extrabold border cursor-pointer transition-all ${
              activeMainSection === 'all'
                ? 'bakery-btn-primary border-transparent shadow-xs'
                : 'bg-white/90 border-pink-300 text-black tbgm-permanent-black hover:border-rose-400'
            }`}
          >
            🌟 Toàn Bộ Đế Quốc (15 Map + 50 Game + 21 Góc)
          </button>
          <button
            type="button"
            onClick={() => setActiveMainSection('maps')}
            className={`h-10 px-4 rounded-2xl text-xs font-extrabold border cursor-pointer transition-all ${
              activeMainSection === 'maps'
                ? 'bakery-btn-primary border-transparent shadow-xs'
                : 'bg-white/90 border-pink-300 text-black tbgm-permanent-black hover:border-rose-400'
            }`}
          >
            🗺️ 15 Map Nhỏ Đế Quốc
          </button>
          <button
            type="button"
            onClick={() => setActiveMainSection('minigames')}
            className={`h-10 px-4 rounded-2xl text-xs font-extrabold border cursor-pointer transition-all ${
              activeMainSection === 'minigames'
                ? 'bakery-btn-primary border-transparent shadow-xs'
                : 'bg-white/90 border-pink-300 text-black tbgm-permanent-black hover:border-rose-400'
            }`}
          >
            🍬 50 Minigame Siêu Đáng Yêu
          </button>
          <button
            type="button"
            onClick={() => setActiveMainSection('studios')}
            className={`h-10 px-4 rounded-2xl text-xs font-extrabold border cursor-pointer transition-all ${
              activeMainSection === 'studios'
                ? 'bakery-btn-primary border-transparent shadow-xs'
                : 'bg-white/90 border-pink-300 text-black tbgm-permanent-black hover:border-rose-400'
            }`}
          >
            🎂 21 Góc Thủ Công &amp; Bếp Bánh
          </button>
        </div>
      </section>

      {/* 15 MINI-MAPS & 50 CUTE SWEET MINIGAMES SECTION */}
      {activeMainSection !== 'studios' && (
        <PrivateSweetMinigamesSection
          key={activeMainSection === 'minigames' ? 'empire-mg' : 'empire-maps'}
          zoneId="de-quoc-keo-cau-vong"
          zoneTitle="Đế Quốc Kẹo Cầu Vồng"
          zoneBadgeLabel="ĐẾ QUỐC CẦU VỒNG · ĐÃ KHÓA TRONG NHẬT KÝ KẸO NGỌT"
          includeEmpireMaps={true}
          initialViewMode={activeMainSection === 'minigames' ? 'minigames' : 'maps'}
          onGrantReward={handleGrantCustomReward}
        />
      )}

      {/* 21 STUDIOS DIRECTORY */}
      {(activeMainSection === 'all' || activeMainSection === 'studios') && (
        <div className="space-y-4">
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
                      <h3 className="font-display font-bold text-base leading-snug">
                        {studio.title}
                      </h3>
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
      )}
    </div>
  );
};

