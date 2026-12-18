import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  History,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  COIN_GRIND_IMAGES,
  COIN_GRIND_MISSIONS,
  COIN_GRIND_ZONES,
  type CoinGrindZoneId,
} from '../../data/coinGrindData';
import {
  countClaimableCoinMissions,
  getMissionSnapshot,
} from '../../services/coinGrindStore';
import { useBakery } from '../../context/BakeryContext';
import {
  CandyIcon,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
  KonpeitoIcon,
  StarIcon,
} from '../../components/KonpeitoIcon';
import { FarmGrindZone } from './coingrind/FarmGrindZone';
import { FishingGrindZone } from './coingrind/FishingGrindZone';
import { CandyShopGrindZone } from './coingrind/CandyShopGrindZone';
import { MiniCasinoGrindZone } from './coingrind/MiniCasinoGrindZone';
import { useCoinGrindRewards } from './coingrind/useCoinGrindRewards';

export interface CoinGrindHubViewProps {
  initialZone?: CoinGrindZoneId;
  onBack: () => void;
  onOpenLocation?: (locationId: string) => void;
}

export const CoinGrindHubView: React.FC<CoinGrindHubViewProps> = ({
  initialZone = 'farm',
  onBack,
  onOpenLocation,
}) => {
  const { entertainment } = useBakery();
  const { state, claimCoinMission } = useCoinGrindRewards();
  const [activeZone, setActiveZone] = useState<CoinGrindZoneId>(initialZone);
  const [missionFilter, setMissionFilter] = useState<'all' | CoinGrindZoneId>('all');
  const [heroImgError, setHeroImgError] = useState(false);

  const totalDream = getTotalDreamCount(entertainment);
  const totalCandy = getTotalCandyCount(entertainment);
  const totalStar = getTotalStarCount(entertainment);

  const missionSnapshots = useMemo(
    () => COIN_GRIND_MISSIONS.map((m) => getMissionSnapshot(state, m)),
    [state]
  );

  const claimableCount = useMemo(() => countClaimableCoinMissions(state), [state]);

  const visibleMissions = useMemo(() => {
    const filtered =
      missionFilter === 'all'
        ? missionSnapshots
        : missionSnapshots.filter(
            (snap) => snap.mission.zone === missionFilter || snap.mission.zone === 'all'
          );
    return [...filtered].sort((a, b) => {
      if (a.canClaim !== b.canClaim) return a.canClaim ? -1 : 1;
      if (a.dailyMaxed !== b.dailyMaxed) return a.dailyMaxed ? 1 : -1;
      return 0;
    });
  }, [missionSnapshots, missionFilter]);

  const handleClaimAll = () => {
    for (const snap of missionSnapshots) {
      if (snap.canClaim) {
        claimCoinMission(snap.mission.id);
      }
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Navigation & Live Wallet Strip */}
      <div className="bakery-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 hover:border-rose-400 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              aria-label="Quay lại Góc Giải Trí"
            >
              <ArrowLeft className="w-4 h-4 text-[var(--tbgm-text)]" />
            </button>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--tbgm-primary)]">
                TRUNG TÂM MINIGAME &amp; CÀY XU · 4 KHU VỰC
              </div>
              <h1 className="font-display font-bold text-xl sm:text-2xl text-[var(--tbgm-text)] truncate">
                Tiệm Bánh Giấc Mơ — Nông Trại · Hồ Cá · Tiệm Kẹo · Sòng Bạc
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Đóng Trung tâm cày xu"
              className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 hover:border-rose-400 flex items-center justify-center text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hero Artwork Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-[var(--tbgm-border)] bg-rose-950/75">
          {!heroImgError ? (
            <img
              src={COIN_GRIND_IMAGES.hero}
              alt="Minh họa Trung Tâm Minigame & Cày Xu Tiệm Bánh Giấc Mơ"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-36 sm:h-44 object-cover"
            />
          ) : (
            <div className="w-full h-36 sm:h-44 bg-gradient-to-r from-rose-700 via-amber-700 to-emerald-700 flex items-center justify-center text-4xl">
              🌾🎣🍬🎰
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/25"
          />
          <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-between text-white">
            <div className="text-xs font-medium text-rose-100 max-w-xl leading-relaxed">
              Chơi liền mạch 4 khu vực cày xu để tích lũy Dream, Candy, Star &amp; EXP, hoàn thành nhiệm vụ theo bậc nhận thêm thưởng mỗi ngày.
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-mono-num font-bold">
              <span className="inline-flex items-center gap-1.5">
                <KonpeitoIcon size="sm" />
                <span>{totalDream.toLocaleString('vi-VN')} Dream</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CandyIcon size="sm" />
                <span>{totalCandy.toLocaleString('vi-VN')} Candy</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <StarIcon size="sm" />
                <span>{totalStar.toLocaleString('vi-VN')} Star</span>
              </span>
              <span className="text-amber-300">
                Lv.{entertainment.level.toLocaleString('vi-VN')} · Đã cày{' '}
                {state.lifetimeEarned.dream.toLocaleString('vi-VN')} Dream
              </span>
            </div>
          </div>
        </div>

        {/* 4-Zone Interactive Switcher */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {COIN_GRIND_ZONES.map((zone) => {
            const active = activeZone === zone.id;
            const visitedToday = state.dailyVisitedZones.includes(zone.id);
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setActiveZone(zone.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? `${zone.accentBg} ${zone.accentBorder} shadow-sm ring-2 ring-rose-400/40`
                    : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 hover:border-rose-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-2xl leading-none">{zone.emoji}</span>
                  <span className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                    {visitedToday ? '✓ Đã ghé' : 'Sẵn sàng'}
                  </span>
                </div>
                <div className="text-sm font-bold text-[var(--tbgm-text)] mt-2 truncate">
                  {zone.name}
                </div>
                <div className="text-[11px] text-[var(--tbgm-muted)] truncate mt-0.5">
                  {zone.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content: Active Zone (left 8 cols) + Mission & Log Panel (right 4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bakery-card rounded-3xl p-4 sm:p-6">
          {activeZone === 'farm' && <FarmGrindZone onOpenDeepLink={onOpenLocation} />}
          {activeZone === 'fishing' && <FishingGrindZone onOpenDeepLink={onOpenLocation} />}
          {activeZone === 'candy' && <CandyShopGrindZone onOpenDeepLink={onOpenLocation} />}
          {activeZone === 'casino' && <MiniCasinoGrindZone onOpenDeepLink={onOpenLocation} />}
        </div>

        {/* Right Sidebar: Bảng Nhiệm Vụ Cày Xu + Lịch Sử Nhận Xu */}
        <div className="xl:col-span-4 space-y-5">
          {/* Mission Board */}
          <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-[var(--tbgm-text)]">
                    Bảng Nhiệm Vụ Cày Xu
                  </h2>
                  <p className="text-[11px] text-[var(--tbgm-muted)] font-mono-num">
                    {claimableCount > 0
                      ? `${claimableCount} nhiệm vụ đủ điều kiện nhận thưởng`
                      : `Tour hôm nay: ${state.dailyVisitedZones.length}/4 khu vực`}
                  </p>
                </div>
              </div>
              {claimableCount > 1 && (
                <button
                  type="button"
                  onClick={handleClaimAll}
                  className="min-h-[34px] px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Nhận hết ({claimableCount})</span>
                </button>
              )}
            </div>

            {/* Filter by Zone */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'farm', label: '🌾 Trại' },
                  { id: 'fishing', label: '🎣 Cá' },
                  { id: 'candy', label: '🍬 Kẹo' },
                  { id: 'casino', label: '🎰 Bạc' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMissionFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                    missionFilter === tab.id
                      ? 'border-rose-500 bg-rose-500 text-white'
                      : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/25 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Mission Cards */}
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {visibleMissions.map((snap) => {
                const { mission } = snap;
                const pct = Math.min(
                  100,
                  Math.round((snap.currentProgress / Math.max(1, snap.target)) * 100)
                );
                return (
                  <div
                    key={mission.id}
                    className={`rounded-2xl border p-3.5 space-y-2.5 transition-colors ${
                      snap.canClaim
                        ? 'border-emerald-400 bg-emerald-50/85 dark:bg-emerald-950/35'
                        : snap.dailyMaxed
                          ? 'border-[var(--tbgm-border)] bg-white/45 dark:bg-black/15 opacity-70'
                          : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="text-xl leading-none mt-0.5 shrink-0">
                          {mission.emoji}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[var(--tbgm-text)] leading-snug">
                            {mission.title}{' '}
                            <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                              · Bậc {snap.tier}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--tbgm-muted)] leading-snug mt-0.5">
                            {mission.description}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono-num font-bold text-[var(--tbgm-muted)]">
                        <span>Tiến độ</span>
                        <span>
                          {snap.currentProgress}/{snap.target}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            snap.canClaim ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="flex items-center gap-2 text-[11px] font-mono-num font-bold text-[var(--tbgm-text)] flex-wrap">
                        <span className="inline-flex items-center gap-0.5">
                          <KonpeitoIcon size="xs" />+{snap.dreamReward}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <CandyIcon size="xs" />+{snap.candyReward}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <StarIcon size="xs" />+{snap.starReward}
                        </span>
                      </div>

                      {snap.dailyMaxed ? (
                        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Hoàn tất</span>
                        </span>
                      ) : snap.canClaim ? (
                        <button
                          type="button"
                          onClick={() => claimCoinMission(mission.id)}
                          className="min-h-[32px] px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>Nhận Xu</span>
                        </button>
                      ) : (
                        mission.zone !== 'all' &&
                        mission.zone !== activeZone && (
                          <button
                            type="button"
                            onClick={() => setActiveZone(mission.zone as CoinGrindZoneId)}
                            className="min-h-[30px] px-2.5 py-1 rounded-lg border border-[var(--tbgm-border)] hover:border-rose-400 text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer shrink-0"
                          >
                            Chơi ngay
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Reward History */}
          <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-text)] inline-flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--tbgm-primary)]" />
                <span>Nhật Ký Nhận Xu Gần Đây</span>
              </h3>
              <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                {state.recentRewardLog.length} mục
              </span>
            </div>

            {state.recentRewardLog.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--tbgm-border)] p-4 text-center text-xs text-[var(--tbgm-muted)]">
                Chơi bất kỳ minigame nào bên trái để ghi nhận phần thưởng xu đầu tiên!
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {state.recentRewardLog.slice(0, 8).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[var(--tbgm-text)] truncate">
                        {entry.title}
                      </div>
                      <div className="text-[10px] font-mono-num text-[var(--tbgm-muted)]">
                        {new Date(entry.createdAt).toLocaleTimeString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {' · '}+{entry.exp} EXP
                      </div>
                    </div>
                    <div className="text-right font-mono-num font-bold text-[11px] text-emerald-700 dark:text-emerald-300 shrink-0">
                      +{entry.dream} Dream
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
