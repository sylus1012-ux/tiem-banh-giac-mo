import React, { lazy, Suspense, useMemo, useState } from 'react';
import {
  ArrowRight,
  FolderHeart,
  Gamepad2,
  Gift,
  Heart,
  Layers,
  Mail,
  PlusCircle,
  Search,
  Sparkles,
  Tags,
  Upload,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { HERO_BAKERY_IMAGE, MIDNIGHT_HERO_BAKERY_IMAGE } from '../data/presets';
import { CharacterCard } from '../components/CharacterCard';
import { ConfirmModal } from '../components/ConfirmModal';
import { getCharacterModeBadgeLabel } from '../utils/helpers';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../components/KonpeitoIcon';
import { useMidnightCursedMode } from '../utils/dreamNightStore';
import type { Character } from '../types';

const CharacterCatcherGame = lazy(() =>
  import('../components/CharacterCatcherGame').then((m) => ({ default: m.CharacterCatcherGame }))
);

type RecentCharTab = 'CHAR LẺ: NP' | 'CHAR LẺ' | 'OPEN WORLD';

const RECENT_CHAR_TABS: RecentCharTab[] = ['CHAR LẺ: NP', 'CHAR LẺ', 'OPEN WORLD'];

export const HomePage: React.FC = () => {
  const {
    characters,
    collections,
    tags,
    isAdmin,
    setRoute,
    openCharacterEditor,
    setQuickSearchOpen,
    setVaultGenreFilter,
    deleteCharacter,
    setActiveEntertainmentLocation,
    entertainment,
    claimDailyQuest,
  } = useBakery();

  const midnightMode = useMidnightCursedMode();
  const [deletingChar, setDeletingChar] = useState<Character | null>(null);
  const [selectedRecentTab, setSelectedRecentTab] = useState<RecentCharTab | null>(null);

  const visibleChars = useMemo(
    () => (isAdmin ? characters : characters.filter((c) => c.visibility === 'public')),
    [characters, isAdmin]
  );

  const recentCharsByTab = useMemo(() => {
    const sorted = [...visibleChars].sort((a, b) => b.createdAt - a.createdAt);
    const groups: Record<RecentCharTab, Character[]> = {
      'CHAR LẺ: NP': [],
      'CHAR LẺ': [],
      'OPEN WORLD': [],
    };
    sorted.forEach((c) => {
      const label = getCharacterModeBadgeLabel(c);
      groups[label].push(c);
    });
    return groups;
  }, [visibleChars]);

  const activeRecentTab: RecentCharTab = useMemo(() => {
    if (selectedRecentTab) return selectedRecentTab;
    const firstNonEmpty = RECENT_CHAR_TABS.find((t) => recentCharsByTab[t].length > 0);
    return firstNonEmpty || 'CHAR LẺ: NP';
  }, [selectedRecentTab, recentCharsByTab]);

  const recentChars = useMemo(
    () => recentCharsByTab[activeRecentTab].slice(0, 8),
    [recentCharsByTab, activeRecentTab]
  );

  const favoriteChars = useMemo(
    () => visibleChars.filter((c) => c.favorite).slice(0, 4),
    [visibleChars]
  );

  const featuredGenres = ['Fantasy', 'Cổ Tích', 'Anime World', 'Modern', 'Trinh Thám', 'Thú Nhân', 'Healing', 'Open World'];

  const stats = [
    { label: 'Nhân vật trên kệ', value: visibleChars.length, icon: '🧁' },
    { label: 'Bánh yêu thích', value: visibleChars.filter((c) => c.favorite).length, icon: '🍓' },
    { label: 'Hộp bộ sưu tập', value: collections.length, icon: '🎁' },
    { label: 'Thể loại & Tag', value: tags.length, icon: '🎀' },
  ];

  return (
    <div className="space-y-10 pb-16">
      {/* HERO SECTION — Single Full-Frame Bakery Artwork */}
      <section className="bakery-card relative rounded-3xl overflow-hidden">
        {/* Seamless blurred backdrop on wide desktop screens */}
        <img
          src={midnightMode ? MIDNIGHT_HERO_BAKERY_IMAGE : HERO_BAKERY_IMAGE}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="hidden lg:block absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none select-none"
        />

        {/* Full-size artwork covering the entire hero frame without shrinking on mobile portrait */}
        <img
          src={midnightMode ? MIDNIGHT_HERO_BAKERY_IMAGE : HERO_BAKERY_IMAGE}
          alt="Nền Tiệm Bánh Giấc Mơ"
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          className="relative z-0 block w-full h-auto lg:w-auto lg:h-[660px] lg:mx-auto"
        />

        {/* Soft mist behind title: crisp white glow in Light/Dark Sweet mode, dark-plum mist in Night mode */}
        <div
          aria-hidden="true"
          className={`tbgm-hero-mist-overlay absolute inset-0 z-[5] pointer-events-none ${
            midnightMode
              ? 'bg-[radial-gradient(ellipse_at_center,rgba(12,6,26,0.54)_0%,rgba(12,6,26,0.26)_54%,rgba(10,4,20,0.06)_100%)]'
              : 'bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0.28)_55%,transparent_100%)]'
          }`}
        />

        {/* Direct text & buttons overlaid cleanly onto the full frame */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 py-8 sm:px-10 text-center">
          <h1
            className={`font-display font-extrabold text-[1.8rem] sm:text-4xl lg:text-[2.75rem] leading-[1.2] tracking-tight max-w-lg ${
              midnightMode
                ? 'tbgm-permanent-white text-white drop-shadow-[0_2px_12px_rgba(6,2,16,0.92)]'
                : 'tbgm-permanent-black text-neutral-950 drop-shadow-[0_2px_10px_rgba(255,255,255,0.98)]'
            }`}
          >
            Chào mừng đến với Tiệm Bánh Giấc Mơ ♡
          </h1>
          <p
            className={`mt-3.5 text-sm sm:text-lg font-bold leading-relaxed max-w-md lg:max-w-lg ${
              midnightMode
                ? 'tbgm-permanent-white text-white/95 drop-shadow-[0_2px_8px_rgba(6,2,16,0.9)]'
                : 'tbgm-permanent-black text-neutral-900 drop-shadow-[0_1px_6px_rgba(255,255,255,0.98)]'
            }`}
          >
            “Nơi những giấc mơ được nướng thành câu chuyện.”
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => openCharacterEditor(null)}
                className="h-10 sm:h-11 px-5 sm:px-6 rounded-full text-sm font-bold border border-neutral-900/20 bg-white/90 backdrop-blur-sm text-neutral-950 hover:bg-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-md"
              >
                <PlusCircle className="w-4 h-4 text-[var(--tbgm-primary)]" />
                <span>Nướng nhân vật mới</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setRoute('sweet-mailbox')}
              className="h-10 sm:h-11 px-5 sm:px-6 rounded-full text-sm font-bold border border-neutral-900/20 bg-white/90 backdrop-blur-sm text-neutral-950 hover:bg-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-md"
            >
              <Mail className="w-4 h-4 text-[var(--tbgm-primary)]" />
              <span>Hòm Thư Kẹo Ngọt</span>
            </button>
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setRoute('vault')}
                className="h-10 sm:h-11 px-5 sm:px-6 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-lg"
              >
                <span>Khám phá nhân vật</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveEntertainmentLocation(null);
                  setRoute('entertainment');
                }}
                className="h-10 sm:h-11 px-4 sm:px-5 rounded-full text-sm font-bold border border-neutral-900/20 bg-white/90 backdrop-blur-sm text-neutral-950 hover:bg-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-md"
              >
                <Gamepad2 className="w-4 h-4 text-neutral-950" />
                <span>Góc Giải Trí</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED NEW ZERO-LAG HUB: TIỆC TRÀ MY MELODY & 5 TÍNH NĂNG MỚI */}
      <section className="bakery-card sweet-tea-bg rounded-3xl p-5 sm:p-6 border-2 border-pink-300/85 shadow-lg">
        <div className="rounded-2xl bg-white/72 dark:bg-white/72 border border-pink-300/90 p-4 sm:p-5 tbgm-permanent-black [text-shadow:0_1px_0_#fff,0_0_8px_rgba(255,255,255,0.98),0_0_14px_rgba(255,255,255,0.95)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl">
              🫖 Góc Tiệc Trà Chiều My Melody &amp; Sổ Tay Tiên Tri ♡
            </h2>
            <p className="text-xs sm:text-sm font-semibold leading-relaxed max-w-2xl">
              🥠 Bánh Quy Tiên Tri &amp; Bánh Quy Đen 00:00 · 🧋 Tủ Pha Chế &amp; Tiệc Trà Búp Bê Ma Quái · 👩‍🍳 Xưởng Đơn Bánh Bí Ẩn · 🌙 Góc Đọc Truyện Ngủ Ngon · 👻 Lò Bánh Bóng Đêm · 🎟️ Thẻ Tích Điểm · 💌 Lưu Bút &amp; Sổ Công Thức.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('tea-lounge')}
            className="h-11 px-6 rounded-full text-sm font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md"
          >
            <span>Ghé Tiệc Trà Ngay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* FEATURED NEW HUB: VƯỜN NGỌT NGÀO & BÁNH TÌNH BẠN */}
      <section className="bakery-card tbgm-love-dream-card rounded-3xl p-5 sm:p-6 border border-purple-300/80 shadow-sm">
        <div className="rounded-2xl bg-white/80 border border-purple-300/85 p-4 sm:p-5 tbgm-permanent-black flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl">
              🌸 Vườn Ngọt Ngào &amp; Bánh Tình Bạn ♡
            </h2>
            <p className="text-xs sm:text-sm font-semibold leading-relaxed max-w-2xl">
              🎂 Bánh Tình Bạn · 💌 Hộp Thư Tình &amp; Bưu Điện Bồ Câu PNG · 🧁 Thiết Kế Bánh · 🎀 Sổ Sticker Tự Do · ☁️ Bình Nuôi Mây Kẹo Bông · 🥀 Vườn Ngày &amp; Đêm · 👗 Tủ Đồ Linh Thú · 📅 Lịch Kỷ Niệm · 🌸 Cây Ước Nguyện · 🫙 Hũ Tâm Trạng.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('sweet-garden')}
            className="min-h-[44px] px-6 rounded-full text-sm font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md"
          >
            <span>Ghé Vườn Ngọt Ngào</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* FEATURED NEW HUB: TIỆM GÀ RÁN PHA LÊ XANH */}
      <section className="tbgm-blackthorn-dining-scope">
        <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-sky-400/90 shadow-sm">
          <div className="rounded-2xl bg-white/85 border border-sky-300/90 p-4 sm:p-5 tbgm-permanent-black flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl">
              🍗💎 Tiệm Gà Rán Pha Lê Xanh · Pizza &amp; Quán Ăn Đêm ♡
            </h2>
            <p className="text-xs sm:text-sm font-semibold leading-relaxed max-w-2xl">
              🍗 Thực đơn Gà Rán &amp; 🍕 Menu Pizza siêu chi tiết kèm hiệu ứng nấu ăn đáng yêu · 🔥 Lò Nướng Pizza tự chọn · 🍳 Chảo Gà Siêu Giòn · 🎁 Combo Hộp Bất Ngờ · 🎡 Vòng Quay Ăn Gì · 🛵 Shipper Tốc Hành · 🍽️ Tiệc Mukbang · 🎟️ Thẻ Tích Tem · 🕯️ Quán Gà Rán 00:00 — Nhận trọn 3 loại tiền ảo (Dream · Candy · Star)!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('crystal-chicken')}
            className={`min-h-[44px] px-6 rounded-full text-sm font-extrabold border-2 inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-sm ${
              midnightMode
                ? 'bg-gradient-to-r from-[#4c1d95] via-[#6d28d9] to-[#7e22ce] border-purple-400 text-white hover:brightness-110'
                : 'bg-gradient-to-r from-sky-200 via-cyan-200 to-amber-200 border-sky-500 tbgm-permanent-black hover:brightness-95'
            }`}
          >
            <span>Ghé Tiệm Gà Rán Ngay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          </div>
        </div>
      </section>

      {/* DAILY QUESTS HOME WIDGET · NHẬN THƯỞNG XU NGỌT NGÀO & PHÁO HOA NGỌT NGÀO */}
      {(() => {
        const homeQuests = Array.isArray(entertainment.dailyQuests)
          ? entertainment.dailyQuests.slice(0, 4)
          : [];
        if (homeQuests.length === 0) return null;
        return (
          <section className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-rose-300/85 bg-gradient-to-br from-rose-50/90 via-pink-50/75 to-amber-50/85 dark:from-rose-950/40 dark:via-pink-950/25 dark:to-zinc-900/80 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display font-extrabold text-xl sm:text-2xl flex items-center gap-2 text-[var(--tbgm-text)]">
                  <Sparkles className="w-5 h-5 text-[var(--tbgm-primary)] animate-bounce" />
                  <span>Nhiệm Vụ Hằng Ngày · Nhận Thưởng Xu Ngọt Ngào</span>
                </h2>
                <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">
                  Hoàn thành thử thách để nhận quà Dream 🍬, Candy 🧁, Star ⭐ &amp; EXP kèm hiệu ứng pháo hoa ngọt ngào!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveEntertainmentLocation(null);
                  setRoute('entertainment');
                }}
                className="h-10 px-5 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs self-start sm:self-auto"
              >
                <span>Xem tất cả nhiệm vụ</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {homeQuests.map((q) => {
                const done = q.progress >= q.target;
                const dreamTotal = q.rewardDreamDrops
                  ? Object.values(q.rewardDreamDrops).reduce((a, b) => a + b, 0)
                  : q.rewardCoins || 350;
                const candyTotal = q.rewardCandyCount ?? 175;
                const starTotal = q.rewardStarCount ?? 175;

                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl border border-rose-200/80 dark:border-rose-900/50 bg-white/90 dark:bg-black/30 flex flex-col justify-between gap-3 shadow-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-sm text-[var(--tbgm-text)] leading-snug">
                          {q.title}
                        </div>
                        {q.claimed ? (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold shrink-0 inline-flex items-center gap-1">
                            ✓ Đã nhận
                          </span>
                        ) : done ? (
                          <span className="px-2 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-extrabold shrink-0 animate-pulse">
                            Hoàn thành!
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold shrink-0">
                            Đang làm
                          </span>
                        )}
                      </div>


                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono-num font-bold text-[var(--tbgm-muted)]">
                          <span>Tiến độ</span>
                          <span>{q.progress}/{q.target}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-rose-100 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-rose-400 via-pink-400 to-amber-400 rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 flex-wrap text-xs font-mono-num font-bold text-[var(--tbgm-text)] pt-1">
                        <span className="inline-flex items-center gap-1">
                          <KonpeitoIcon size="xs" tier="A" />
                          <span>+{dreamTotal}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CandyIcon size="xs" />
                          <span>+{candyTotal}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <StarIcon size="xs" />
                          <span>+{starTotal}</span>
                        </span>
                        <span className="text-amber-700 dark:text-amber-300">
                          +350 EXP
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end pt-1">
                      {q.claimed ? (
                        <div className="text-xs font-semibold text-[var(--tbgm-muted)] italic">
                          Đã nhận thưởng xu ngọt ngào
                        </div>
                      ) : done ? (
                        <button
                          type="button"
                          onClick={() => claimDailyQuest(q.id)}
                          className="h-9 px-5 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer shadow-md hover:scale-105 transition-transform"
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>Nhận Quà &amp; Pháo Hoa</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveEntertainmentLocation(q.locationId);
                            setRoute('entertainment');
                          }}
                          className="h-8 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] hover:border-rose-400 inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>Làm nhiệm vụ ngay</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* BAKERY KPI STATISTIC STRIP */}
      <section aria-label="Thống kê tiệm bánh" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bakery-card char-feature-card rounded-3xl p-4 sm:p-5 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-100/80 dark:bg-rose-950/60 flex items-center justify-center text-2xl shrink-0">
              {s.icon}
            </div>
            <div className="min-w-0">
              <div className="font-mono-num font-bold text-2xl sm:text-3xl leading-none text-[var(--tbgm-text)]">
                {s.value}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[var(--tbgm-muted)] mt-1 truncate">
                {s.label}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* QUICK ACTIONS */}
      <section
        aria-label="Thao tác nhanh"
        className={`grid grid-cols-2 ${isAdmin ? 'lg:grid-cols-4' : 'sm:grid-cols-2'} gap-3`}
      >
        {isAdmin && (
          <button
            type="button"
            onClick={() => openCharacterEditor(null)}
            className="bakery-card char-feature-card rounded-2xl p-4 text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <PlusCircle className="w-5 h-5 text-[var(--tbgm-primary)] mb-2" />
            <div className="font-bold text-sm">Nướng nhân vật</div>
            <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">Tạo hồ sơ mới</div>
          </button>
        )}
        <button
          type="button"
          onClick={() => setRoute('favorites')}
          className="bakery-card char-feature-card rounded-2xl p-4 text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
        >
          <Heart className="w-5 h-5 text-[var(--tbgm-primary)] mb-2" />
          <div className="font-bold text-sm">Bánh yêu thích</div>
          <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">Khay gắn sao yêu thích</div>
        </button>
        <button
          type="button"
          onClick={() => setRoute('collections')}
          className="bakery-card char-feature-card rounded-2xl p-4 text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
        >
          <FolderHeart className="w-5 h-5 text-[var(--tbgm-primary)] mb-2" />
          <div className="font-bold text-sm">Hộp bộ sưu tập</div>
          <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">Phân loại theo chủ đề</div>
        </button>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setRoute('settings')}
            className="bakery-card char-feature-card rounded-2xl p-4 text-left hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <Upload className="w-5 h-5 text-[var(--tbgm-primary)] mb-2" />
            <div className="font-bold text-sm">Import / Sao lưu</div>
            <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">Kho bảo quản JSON</div>
          </button>
        )}
      </section>

      {/* CHARACTER CATCHER MINI-GAME */}
      <Suspense fallback={null}>
        <CharacterCatcherGame characters={visibleChars} />
      </Suspense>

      {/* BÁNH VỪA RA LÒ — 3 TAB RIÊNG BIỆT: CHAR LẺ: NP | CHAR LẺ | OPEN WORLD */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-2xl flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--tbgm-primary)]" />
              Bánh vừa ra lò
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">
              Những nhân vật mới nhất được phân loại gọn gàng theo 3 kệ riêng biệt.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 max-w-full">
            <div
              role="tablist"
              aria-label="Phân loại bánh vừa ra lò"
              className="flex flex-nowrap items-center gap-1.5 p-1 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 overflow-x-auto max-w-full tbgm-no-scrollbar snap-x"
            >
              {RECENT_CHAR_TABS.map((tab) => {
                const active = activeRecentTab === tab;
                const count = recentCharsByTab[tab].length;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedRecentTab(tab)}
                    className={`shrink-0 whitespace-nowrap snap-start px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                        : 'bg-white/90 text-black tbgm-permanent-black hover:border-rose-300 border border-transparent'
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono-num leading-none ${
                        active
                          ? 'bg-white/25 text-white'
                          : 'bg-rose-100/90 tbgm-permanent-black'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setRoute('vault')}
              className="text-sm font-bold text-[var(--tbgm-primary)] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ml-1 self-start sm:self-auto"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {recentChars.length === 0 ? (
          <div className="bakery-card char-feature-card rounded-3xl p-10 text-center">
            <div className="text-4xl mb-2">🧁</div>
            <h3 className="font-display font-bold text-lg">
              Kệ {activeRecentTab} vẫn còn trống...
            </h3>
            <p className="text-sm text-[var(--tbgm-muted)] mt-1">
              {isAdmin
                ? `Hay là chúng ta nướng một hồ sơ ${activeRecentTab} mới nhỉ?`
                : `Chủ tiệm đang chuẩn bị thêm những chiếc bánh ${activeRecentTab} mới ♡`}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => openCharacterEditor(null)}
                className="mt-4 h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer"
              >
                + Tạo {activeRecentTab} mới
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-nowrap overflow-x-auto gap-4 pb-2 snap-x snap-mandatory tbgm-no-scrollbar sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 sm:overflow-visible sm:pb-0">
            {recentChars.map((char) => (
              <div
                key={char.id}
                className="w-[275px] max-w-[82vw] shrink-0 snap-center sm:w-auto sm:max-w-none"
              >
                <CharacterCard
                  character={char}
                  layout="grid-lg"
                  onRequestDelete={(c) => setDeletingChar(c)}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* NHỮNG CHIẾC BÁNH BẠN THƯƠNG */}
      <section>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display font-bold text-2xl">Những chiếc bánh bạn thương</h2>
          <button
            type="button"
            onClick={() => setRoute('favorites')}
            className="text-sm font-bold text-[var(--tbgm-primary)] hover:underline whitespace-nowrap cursor-pointer"
          >
            Mở khay yêu thích
          </button>
        </div>

        {favoriteChars.length === 0 ? (
          <div className="bakery-card char-feature-card rounded-3xl p-8 text-center">
            <div className="text-3xl mb-2">♡</div>
            <p className="font-bold text-base">Trái tim vẫn còn trống...</p>
            <p className="text-sm text-[var(--tbgm-muted)] mt-1">
              Thêm một nhân vật vào yêu thích để bắt đầu nhé ♡
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favoriteChars.map((char) => (
              <CharacterCard
                key={char.id}
                character={char}
                layout="grid-lg"
                onRequestDelete={(c) => setDeletingChar(c)}
              />
            ))}
          </div>
        )}
      </section>

      {/* THỂ LOẠI YÊU THÍCH & BỘ SƯU TẬP */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bakery-card char-feature-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display font-bold text-xl flex items-center gap-2">
              <Tags className="w-5 h-5 text-[var(--tbgm-primary)]" />
              Thể loại yêu thích
            </h2>
            <button
              type="button"
              onClick={() => setRoute('genres')}
              className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
            >
              Xem kệ thể loại
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {featuredGenres.map((genreName) => {
              const count = visibleChars.filter(
                (c) => c.genre === genreName || c.tags.includes(genreName)
              ).length;
              return (
                <button
                  key={genreName}
                  type="button"
                  onClick={() => {
                    setVaultGenreFilter(genreName);
                    setRoute('vault');
                  }}
                  className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-400 text-left transition-all cursor-pointer"
                >
                  <div className="font-bold text-xs sm:text-sm truncate">{genreName}</div>
                  <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                    {count} nhân vật
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bakery-card char-feature-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display font-bold text-xl flex items-center gap-2">
              <Layers className="w-5 h-5 text-[var(--tbgm-primary)]" />
              Hộp bánh ký ức
            </h2>
            <button
              type="button"
              onClick={() => setRoute('collections')}
              className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
            >
              Xem tất cả
            </button>
          </div>
          <div className="space-y-2.5">
            {collections.length === 0 ? (
              <div className="p-5 rounded-2xl border border-dashed border-[var(--tbgm-border)] bg-white/50 dark:bg-black/15 text-center space-y-2">
                <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  Hiện chưa có hộp bánh bộ sưu tập nào.
                </div>
                <button
                  type="button"
                  onClick={() => setRoute('collections')}
                  className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
                >
                  {isAdmin ? 'Mở trang Bộ Sưu Tập để tạo mới →' : 'Mở trang Bộ Sưu Tập →'}
                </button>
              </div>
            ) : (
              collections.slice(0, 3).map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setRoute('collections')}
                  className="w-full p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-400 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{col.name}</div>
                    <div className="text-xs text-[var(--tbgm-muted)] truncate mt-0.5">
                      {col.description}
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[var(--tbgm-primary)] shrink-0">
                    {col.characterIds.length} bánh
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      {/* SIMPLE BAKERY FOOTER */}
      <footer className="bakery-card rounded-3xl px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--tbgm-muted)]">
        <div className="text-center sm:text-left">
          <div className="font-display font-bold text-base text-[var(--tbgm-text)]">
            Tiệm Bánh Giấc Mơ ♡
          </div>
          <div className="text-xs mt-0.5">“Nơi những giấc mơ được nướng thành câu chuyện.”</div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
          <button type="button" onClick={() => setRoute('vault')} className="hover:text-[var(--tbgm-primary)] cursor-pointer">
            Kho nhân vật
          </button>
          {isAdmin && (
            <button type="button" onClick={() => openCharacterEditor(null)} className="hover:text-[var(--tbgm-primary)] cursor-pointer">
              Tạo nhân vật
            </button>
          )}
          <button type="button" onClick={() => setRoute('collections')} className="hover:text-[var(--tbgm-primary)] cursor-pointer">
            Bộ sưu tập
          </button>
          <button type="button" onClick={() => setRoute('genres')} className="hover:text-[var(--tbgm-primary)] cursor-pointer">
            Thể loại
          </button>
          <button type="button" onClick={() => setRoute('settings')} className="hover:text-[var(--tbgm-primary)] cursor-pointer">
            Cài đặt
          </button>
          <button
            type="button"
            onClick={() => setQuickSearchOpen(true)}
            className="inline-flex items-center gap-1 hover:text-[var(--tbgm-primary)] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" /> Tìm kiếm
          </button>
        </div>
      </footer>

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
    </div>
  );
};
