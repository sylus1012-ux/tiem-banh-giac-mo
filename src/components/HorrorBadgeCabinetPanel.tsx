import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Lock, Pin, Sparkles } from 'lucide-react';
import {
  HORROR_BADGES_CATALOG,
  HORROR_BADGE_CATEGORIES,
  type HorrorBadgeCategory,
  type HorrorBadgeDef,
  type HorrorBadgeRarity,
} from '../data/horrorBadgesData';
import {
  isHorrorBadgeVaultSyncEvent,
  readHorrorBadgeVault,
  togglePinHorrorBadge,
  unlockHorrorBadgeManually,
  type HorrorBadgeVaultState,
} from '../utils/horrorBadgesVault';
import { LOCAL_MODULES_SYNCED_EVENT } from '../utils/appSync';
import { bakeryAudio } from '../utils/helpers';

const RARITY_ACCENT: Record<HorrorBadgeRarity, string> = {
  Thường: 'border-slate-300/60 text-slate-200',
  Hiếm: 'border-sky-400/75 text-sky-200',
  'Sử Thi': 'border-purple-400/80 text-purple-200',
  'Huyền Thoại': 'border-amber-400/90 text-amber-200',
};

export interface HorrorBadgeCabinetPanelProps {
  solvedCasesCount: number;
  artifactsCount: number;
  onBadgeCollected?: (badge: HorrorBadgeDef) => void;
}

export const HorrorBadgeCabinetPanel: React.FC<HorrorBadgeCabinetPanelProps> = React.memo(
  ({ solvedCasesCount, artifactsCount, onBadgeCollected }) => {
    const [vault, setVault] = useState<HorrorBadgeVaultState>(() => readHorrorBadgeVault());
    const [categoryFilter, setCategoryFilter] = useState<'all' | HorrorBadgeCategory>('all');
    const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

    const refreshVault = useCallback(() => {
      setVault(readHorrorBadgeVault());
    }, []);

    useEffect(() => {
      const handleEvent = (ev: Event) => {
        if (isHorrorBadgeVaultSyncEvent(ev)) {
          refreshVault();
        }
      };
      window.addEventListener('tbgm-horror-badge-vault-updated', handleEvent);
      window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, handleEvent);
      window.addEventListener('storage', refreshVault);
      return () => {
        window.removeEventListener('tbgm-horror-badge-vault-updated', handleEvent);
        window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, handleEvent);
        window.removeEventListener('storage', refreshVault);
      };
    }, [refreshVault]);

    const effectiveStats = useMemo(() => {
      return {
        ...vault.stats,
        totalSolvedCases: Math.max(vault.stats.totalSolvedCases, solvedCasesCount),
        artifactsCount: Math.max(vault.stats.artifactsCount, artifactsCount),
      };
    }, [vault.stats, solvedCasesCount, artifactsCount]);

    const unlockedCount = useMemo(
      () =>
        HORROR_BADGES_CATALOG.filter((b) => {
          const statVal = effectiveStats[b.metricKey] || 0;
          return Boolean(vault.unlockedAtById[b.id]) || statVal >= b.target;
        }).length,
      [vault.unlockedAtById, effectiveStats]
    );

    const pinnedBadges = useMemo(() => {
      return vault.pinnedBadgeIds
        .map((id) => HORROR_BADGES_CATALOG.find((b) => b.id === id))
        .filter((b): b is HorrorBadgeDef => Boolean(b));
    }, [vault.pinnedBadgeIds]);

    const filteredBadges = useMemo(() => {
      return HORROR_BADGES_CATALOG.filter((badge) => {
        if (categoryFilter !== 'all' && badge.category !== categoryFilter) return false;
        const statVal = effectiveStats[badge.metricKey] || 0;
        const isUnlocked = Boolean(vault.unlockedAtById[badge.id]) || statVal >= badge.target;
        if (statusFilter === 'unlocked' && !isUnlocked) return false;
        if (statusFilter === 'locked' && isUnlocked) return false;
        return true;
      });
    }, [categoryFilter, statusFilter, vault.unlockedAtById, effectiveStats]);

    const handleTogglePin = (badgeId: string) => {
      const next = togglePinHorrorBadge(badgeId);
      setVault(next);
      bakeryAudio.playChime(659.25);
    };

    const handleClaimOrSealBadge = (badge: HorrorBadgeDef) => {
      const res = unlockHorrorBadgeManually(badge.id);
      setVault(res.state);
      if (res.unlockedNow) {
        bakeryAudio.playSparkleMagicChime();
        onBadgeCollected?.(badge);
      }
    };

    return (
      <section className="bakery-card rounded-3xl p-4 sm:p-6 border-2 border-amber-500/45 tbgm-permanent-white text-white shadow-xl space-y-4">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
              <Award className="w-4 h-4 shrink-0" />
              <span>
                TỦ LƯU TRỮ HUY HIỆU KINH DỊ ĐỒNG BỘ WEB · APP · CLOUD — ĐÃ MỞ{' '}
                <span className="font-mono-num">
                  {unlockedCount}/{HORROR_BADGES_CATALOG.length}
                </span>
              </span>
            </div>
            <h3 className="font-display font-bold text-lg sm:text-xl text-white">
              🏅 Tủ Trưng Bày &amp; Lưu Trữ {HORROR_BADGES_CATALOG.length} Huy Hiệu Kinh Dị
            </h3>
            <p className="text-xs font-semibold text-white/90 leading-relaxed">
              Mọi huy hiệu giải án, khám phá hiệu ứng, nghi thức 03:33 &amp; minigame được cất giữ
              vĩnh viễn trong tủ kính và có thể ghim lên 3 khay trưng bày danh dự phía trên.
            </p>
          </div>
        </div>

        {/* 3 Pinned Showcase Slots */}
        <div className="p-3.5 rounded-2xl bg-black/50 border border-amber-500/40 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-amber-200">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>3 Khay Trưng Bày Huy Hiệu Danh Dự ({pinnedBadges.length}/3)</span>
            </span>
            <span className="font-mono-num text-white/80">
              {effectiveStats.totalSolvedCases} án · {effectiveStats.effectsDiscoveredCount} hiệu
              ứng · {effectiveStats.minigamesWon} minigame
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[0, 1, 2].map((slotIdx) => {
              const badge = pinnedBadges[slotIdx];
              if (!badge) {
                return (
                  <div
                    key={`empty-slot-${slotIdx}`}
                    className="rounded-xl border border-dashed border-amber-500/35 bg-black/35 p-3 flex items-center gap-2.5 text-xs text-white/70"
                  >
                    <span className="w-9 h-9 rounded-xl bg-black/50 border border-amber-500/30 flex items-center justify-center text-base shrink-0">
                      🕯️
                    </span>
                    <span className="font-semibold">
                      Khay trống #{slotIdx + 1} · Chọn “Ghim Lên Tủ” ở huy hiệu đã mở
                    </span>
                  </div>
                );
              }
              return (
                <div
                  key={badge.id}
                  className="rounded-xl border-2 border-amber-300/75 bg-rose-950/75 p-3 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-black/60 border border-amber-300/60 flex items-center justify-center text-xl shrink-0">
                      {badge.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-extrabold text-amber-200">
                        KHAY #{slotIdx + 1} · {badge.rarity}
                      </div>
                      <div className="font-display font-bold text-xs text-white truncate">
                        {badge.title}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePin(badge.id)}
                    className="h-8 px-2.5 rounded-lg bg-black/60 hover:bg-black/80 border border-amber-400/50 text-[11px] font-extrabold shrink-0 cursor-pointer"
                    title="Gỡ khỏi khay trưng bày"
                  >
                    Bỏ ghim
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category + Status Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap tbgm-no-scrollbar pb-1">
            {HORROR_BADGE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`shrink-0 min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                  categoryFilter === cat.id
                    ? 'bg-rose-800/90 border-amber-300'
                    : 'bg-black/55 border-amber-500/35 hover:bg-rose-950/75'
                }`}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {[
              { id: 'all' as const, label: 'Tất Cả' },
              { id: 'unlocked' as const, label: 'Đã Mở' },
              { id: 'locked' as const, label: 'Chưa Mở' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-amber-800/85 border-amber-300'
                    : 'bg-black/55 border-amber-500/35 hover:bg-amber-950/70'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* 24 Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredBadges.map((badge) => {
            const currentVal = Math.min(
              badge.target,
              effectiveStats[badge.metricKey] || 0
            );
            const unlocked = Boolean(vault.unlockedAtById[badge.id]) || currentVal >= badge.target;
            const isPinned = vault.pinnedBadgeIds.includes(badge.id);
            const pct = Math.min(100, Math.round((currentVal / badge.target) * 100));

            return (
              <div
                key={badge.id}
                className={`tbgm-perf-grid-card rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2.5 ${
                  unlocked
                    ? `bg-rose-950/75 ${RARITY_ACCENT[badge.rarity]}`
                    : 'bg-black/55 border-amber-500/30 opacity-90'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center text-2xl shrink-0 ${
                        unlocked
                          ? 'bg-black/60 border-amber-300/75'
                          : 'bg-black/75 border-white/20 grayscale'
                      }`}
                    >
                      {badge.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-extrabold text-amber-200 truncate">
                        {badge.rarity} · {badge.categoryLabel}
                      </div>
                      <h4 className="font-display font-bold text-xs sm:text-sm text-white leading-snug">
                        {badge.title}
                      </h4>
                    </div>
                  </div>

                  <p className="text-[11px] font-medium text-white/90 leading-relaxed">
                    {badge.description}
                  </p>

                  {/* Clean tabular progress bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold font-mono-num text-white/85">
                      <span>{badge.unlockHint}</span>
                      <span>
                        {unlocked ? badge.target : currentVal}/{badge.target}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-black/70 overflow-hidden border border-white/15">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          unlocked ? 'bg-amber-400' : 'bg-rose-500/80'
                        }`}
                        style={{ width: `${unlocked ? 100 : pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-2">
                  {unlocked ? (
                    <>
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Đã Lưu Trong Tủ</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTogglePin(badge.id)}
                        className={`min-h-[36px] px-3 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                          isPinned
                            ? 'bg-amber-600/80 border-amber-300'
                            : 'bg-black/60 hover:bg-rose-900/80 border-amber-400/50'
                        }`}
                      >
                        <Pin className="w-3 h-3" />
                        <span>{isPinned ? 'Đang Ghim' : 'Ghim Lên Tủ'}</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white/70">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Chưa mở khóa</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleClaimOrSealBadge(badge)}
                        className="min-h-[36px] px-3 rounded-xl bg-rose-900/85 hover:bg-rose-800 border border-amber-400/60 text-[11px] font-extrabold cursor-pointer"
                      >
                        🏅 Lưu Vào Tủ
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }
);
