import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gift,
  Info,
  Lock,
  Search,
  Sparkles,
  Target,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  EXP_EARNING_GUIDE,
  getExpProgressInfo,
  getLevelRewardSpec,
  LEVEL_REALMS,
  MAX_ENTERTAINMENT_LEVEL,
  type LevelRewardRarity,
} from '../../utils/levelSystem';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../components/KonpeitoIcon';

interface LevelRoadmapModalProps {
  open: boolean;
  onClose: () => void;
}

type ModalTab = 'roadmap' | 'vault';
type LevelFilter = 'all' | 'unlocked' | 'unclaimed' | 'locked' | 'milestone';
type VaultRarityFilter = 'all' | LevelRewardRarity;
type VaultSort = 'level-desc' | 'level-asc' | 'newest';

const LEVELS_PER_PAGE = 30;
const VAULT_PER_PAGE = 24;

const ALL_LEVEL_NUMBERS: number[] = Array.from(
  { length: MAX_ENTERTAINMENT_LEVEL },
  (_, idx) => idx + 1
);

const RARITY_BADGE_CLASSES: Record<LevelRewardRarity, string> = {
  Thường: 'bg-zinc-100/95 border-zinc-300 tbgm-permanent-black',
  Hiếm: 'bg-sky-100/95 border-sky-300 tbgm-permanent-black',
  'Sử Thi': 'bg-purple-100/95 border-purple-300 tbgm-permanent-black',
  'Huyền Thoại': 'bg-amber-100/95 border-amber-300 tbgm-permanent-black',
};

function formatClaimedTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const LevelRoadmapModal: React.FC<LevelRoadmapModalProps> = ({ open, onClose }) => {
  const { entertainment, claimLevelReward, claimAllUnlockedLevelRewards } = useBakery();

  const progressInfo = useMemo(
    () => getExpProgressInfo(entertainment.exp),
    [entertainment.exp]
  );

  const claimedSet = useMemo(
    () => new Set(entertainment.claimedLevelRewards || []),
    [entertainment.claimedLevelRewards]
  );

  const [activeTab, setActiveTab] = useState<ModalTab>('roadmap');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [jumpInput, setJumpInput] = useState('');
  const [page, setPage] = useState(1);
  const [showRulesPanel, setShowRulesPanel] = useState(false);

  // Vault filters
  const [vaultQuery, setVaultQuery] = useState('');
  const [vaultRarity, setVaultRarity] = useState<VaultRarityFilter>('all');
  const [vaultSort, setVaultSort] = useState<VaultSort>('level-desc');
  const [vaultPage, setVaultPage] = useState(1);

  // Open on the page containing user's current level
  useEffect(() => {
    if (!open) return;
    setActiveTab('roadmap');
    setLevelFilter('all');
    setJumpInput('');
    const currentPage = Math.max(
      1,
      Math.ceil(progressInfo.currentLevel / LEVELS_PER_PAGE)
    );
    setPage(currentPage);
  }, [open, progressInfo.currentLevel]);

  const unclaimedUnlockedCount = useMemo(() => {
    let count = 0;
    for (let lvl = 1; lvl <= progressInfo.currentLevel; lvl += 1) {
      if (!claimedSet.has(lvl)) count += 1;
    }
    return count;
  }, [progressInfo.currentLevel, claimedSet]);

  const lockedCount = MAX_ENTERTAINMENT_LEVEL - progressInfo.currentLevel;

  const filteredLevels = useMemo(() => {
    const trimmed = jumpInput.trim();
    const numericQuery = trimmed ? Number(trimmed) : NaN;

    let base: number[];
    switch (levelFilter) {
      case 'unlocked':
        base = ALL_LEVEL_NUMBERS.slice(0, progressInfo.currentLevel);
        break;
      case 'unclaimed':
        base = ALL_LEVEL_NUMBERS.slice(0, progressInfo.currentLevel).filter(
          (lvl) => !claimedSet.has(lvl)
        );
        break;
      case 'locked':
        base = ALL_LEVEL_NUMBERS.slice(progressInfo.currentLevel);
        break;
      case 'milestone':
        base = ALL_LEVEL_NUMBERS.filter(
          (lvl) => lvl === 1 || lvl === MAX_ENTERTAINMENT_LEVEL || lvl % 10 === 0
        );
        break;
      case 'all':
      default:
        base = ALL_LEVEL_NUMBERS;
        break;
    }

    if (trimmed) {
      if (Number.isInteger(numericQuery) && numericQuery >= 1 && numericQuery <= MAX_ENTERTAINMENT_LEVEL) {
        // Show exact match first, followed by levels containing those digits
        const needle = String(numericQuery);
        return base.filter((lvl) => String(lvl).includes(needle));
      }
      const lower = trimmed.toLowerCase();
      return base.filter((lvl) => String(lvl).includes(lower));
    }

    return base;
  }, [levelFilter, progressInfo.currentLevel, claimedSet, jumpInput]);

  const totalPages = Math.max(1, Math.ceil(filteredLevels.length / LEVELS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageLevels = useMemo(() => {
    const start = (safePage - 1) * LEVELS_PER_PAGE;
    return filteredLevels.slice(start, start + LEVELS_PER_PAGE);
  }, [filteredLevels, safePage]);

  // Vault data (strictly only levels <= currentLevel)
  const vaultEntries = useMemo(() => {
    const raw = entertainment.levelRewardVault || [];
    return raw.filter((entry) => entry.level >= 1 && entry.level <= progressInfo.currentLevel);
  }, [entertainment.levelRewardVault, progressInfo.currentLevel]);

  const vaultStats = useMemo(() => {
    let totalDream = 0;
    let totalCandy = 0;
    let totalStar = 0;
    let legendaryCount = 0;
    for (const item of vaultEntries) {
      totalDream += item.dreamAmount;
      totalCandy += item.candyAmount;
      totalStar += item.starAmount;
      if (item.rarity === 'Huyền Thoại') legendaryCount += 1;
    }
    return {
      count: vaultEntries.length,
      totalDream,
      totalCandy,
      totalStar,
      legendaryCount,
    };
  }, [vaultEntries]);

  const filteredVault = useMemo(() => {
    const q = vaultQuery.trim().toLowerCase();
    const list = vaultEntries.filter((entry) => {
      if (vaultRarity !== 'all' && entry.rarity !== vaultRarity) return false;
      if (!q) return true;
      return (
        String(entry.level).includes(q) ||
        `lv.${entry.level}`.includes(q) ||
        entry.rewardTitle.toLowerCase().includes(q)
      );
    });
    const sorted = [...list];
    if (vaultSort === 'level-desc') sorted.sort((a, b) => b.level - a.level);
    else if (vaultSort === 'level-asc') sorted.sort((a, b) => a.level - b.level);
    else sorted.sort((a, b) => b.claimedAt.localeCompare(a.claimedAt));
    return sorted;
  }, [vaultEntries, vaultQuery, vaultRarity, vaultSort]);

  const vaultTotalPages = Math.max(1, Math.ceil(filteredVault.length / VAULT_PER_PAGE));
  const safeVaultPage = Math.min(vaultPage, vaultTotalPages);
  const visibleVaultEntries = useMemo(() => {
    const start = (safeVaultPage - 1) * VAULT_PER_PAGE;
    return filteredVault.slice(start, start + VAULT_PER_PAGE);
  }, [filteredVault, safeVaultPage]);

  const jumpToCurrentLevel = () => {
    setLevelFilter('all');
    setJumpInput('');
    setPage(Math.max(1, Math.ceil(progressInfo.currentLevel / LEVELS_PER_PAGE)));
  };

  const jumpToLevelNumber = (targetLvl: number) => {
    const clamped = Math.max(1, Math.min(MAX_ENTERTAINMENT_LEVEL, targetLvl));
    setLevelFilter('all');
    setJumpInput('');
    setPage(Math.max(1, Math.ceil(clamped / LEVELS_PER_PAGE)));
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bakery-card border-2 border-rose-200 dark:border-rose-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP HEADER */}
        <div className="p-4 sm:p-6 pb-3 border-b border-[var(--tbgm-border)] space-y-3 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Trophy className="w-5 h-5 text-amber-500 shrink-0" />
                <h2 className="font-display font-bold text-lg sm:text-2xl truncate">
                  Hệ Thống Cấp Độ
                </h2>
              </div>
              <p className="text-xs text-[var(--tbgm-muted)] mt-1">
                Cấp độ mở khoá tuần tự bằng EXP thực tế · Mọi cấp chưa đạt đều bị{' '}
                <strong className="text-rose-600 dark:text-rose-300">khoá vĩnh viễn</strong> cho tới khi lên cấp.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 hover:border-rose-400 cursor-pointer shrink-0"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* PLAYER LIVE LEVEL & EXP SUMMARY CARD */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono-num font-black text-xl sm:text-2xl text-[var(--tbgm-primary)]">
                  Lv.{progressInfo.currentLevel.toLocaleString('vi-VN')}
                </span>
                <span className="text-xs font-mono-num font-bold text-[var(--tbgm-muted)]">
                  / {MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${progressInfo.realm.badgeClass}`}
                >
                  <span>{progressInfo.realm.emoji}</span>
                  <span>{progressInfo.realm.name}</span>
                </span>
              </div>
              <div className="text-xs sm:text-sm font-mono-num font-bold text-[var(--tbgm-text)]">
                Tổng EXP: {progressInfo.totalExp.toLocaleString('vi-VN')} EXP
              </div>
            </div>

            {/* EXP PROGRESS BAR */}
            <div className="space-y-1">
              <div className="h-2.5 rounded-full bg-rose-100/90 dark:bg-rose-950/60 overflow-hidden border border-rose-200/70 dark:border-rose-800/60">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 transition-all duration-300"
                  style={{ width: `${progressInfo.progressPercent}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                {progressInfo.isMaxLevel ? (
                  <span className="font-bold text-amber-600 dark:text-amber-300">
                    👑 Đã đạt đỉnh cao Lv.{MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')} {progressInfo.realm.name}!
                  </span>
                ) : (
                  <>
                    <span>
                      Tiến độ lên Lv.{(progressInfo.currentLevel + 1).toLocaleString('vi-VN')}:{' '}
                      <strong className="text-[var(--tbgm-text)]">
                        {progressInfo.expInCurrentLevel.toLocaleString('vi-VN')} /{' '}
                        {progressInfo.expNeededForNextLevel.toLocaleString('vi-VN')} EXP
                      </strong>{' '}
                      ({progressInfo.progressPercent}%)
                    </span>
                    <span>
                      Còn thiếu:{' '}
                      <strong className="text-[var(--tbgm-primary)]">
                        {progressInfo.remainingExpToNext.toLocaleString('vi-VN')} EXP
                      </strong>
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* MINI STATS ROW */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50/95 border border-emerald-300 text-center tbgm-permanent-black">
                <div className="text-[10px] font-bold">
                  Đã mở khoá
                </div>
                <div className="font-mono-num font-black text-xs sm:text-sm">
                  {progressInfo.currentLevel.toLocaleString('vi-VN')} cấp
                </div>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl bg-zinc-100/95 border border-zinc-300 text-center tbgm-permanent-black">
                <div className="text-[10px] font-bold">
                  Khoá vĩnh viễn
                </div>
                <div className="font-mono-num font-black text-xs sm:text-sm">
                  🔒 {lockedCount.toLocaleString('vi-VN')} cấp
                </div>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl bg-amber-50/95 border border-amber-300 text-center tbgm-permanent-black">
                <div className="text-[10px] font-bold">
                  Đã lưu kho quà
                </div>
                <div className="font-mono-num font-black text-xs sm:text-sm">
                  {vaultStats.count.toLocaleString('vi-VN')} / {MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')}
                </div>
              </div>
            </div>
          </div>

          {/* PRIMARY TABS: ROADMAP vs REWARD VAULT */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-rose-100/75 dark:bg-rose-950/50 border border-[var(--tbgm-border)]">
            <button
              type="button"
              onClick={() => setActiveTab('roadmap')}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'roadmap'
                  ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Sparkles className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
              <span className="truncate">Danh Sách {MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')} Level</span>
              {unclaimedUnlockedCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-mono-num leading-none">
                  {unclaimedUnlockedCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vault')}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'vault'
                  ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Archive className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">Kho Lưu Trữ Quà Level ({vaultStats.count})</span>
            </button>
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {activeTab === 'roadmap' ? (
            <>
              {/* CONDITIONS & EXP GUIDE COLLAPSIBLE PANEL */}
              <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowRulesPanel((v) => !v)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-rose-50/60 dark:hover:bg-rose-950/30 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[var(--tbgm-text)]">
                    <Info className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
                    Điều Kiện Tăng Level, Bảng {LEVEL_REALMS.length} Cảnh Giới & Cách Cày EXP Chi Tiết
                  </span>
                  {showRulesPanel ? (
                    <ChevronUp className="w-4 h-4 text-[var(--tbgm-muted)] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--tbgm-muted)] shrink-0" />
                  )}
                </button>

                {showRulesPanel && (
                  <div className="px-4 pb-4 pt-1 border-t border-[var(--tbgm-border)] space-y-4 text-xs">
                    {/* Rules */}
                    <div className="p-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-800/60 space-y-1.5 text-[var(--tbgm-muted)]">
                      <div className="font-bold text-[var(--tbgm-text)]">
                        🔒 Quy tắc tăng cấp & khoá vĩnh viễn:
                      </div>
                      <ul className="list-disc pl-4 space-y-1">
                        <li>
                          Hệ thống gồm <strong className="text-[var(--tbgm-text)]">{MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')} cấp độ</strong> (Lv.1 → Lv.{MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')}). Mỗi cấp yêu cầu đủ tổng EXP tích luỹ tương ứng và phải mở khoá tuần tự từng cấp liền trước.
                        </li>
                        <li>
                          Toàn bộ các cấp độ chưa đạt đều bị{' '}
                          <strong className="text-rose-600 dark:text-rose-300">khoá vĩnh viễn</strong>{' '}
                          cho cả chủ tiệm lẫn user khách truy cập web, không thể nhận thưởng nếu chưa mở khoá.
                        </li>
                        <li>
                          Ngay khi đủ EXP lên cấp mới, cấp độ đó tự động mở khoá để bạn nhận phần thưởng riêng và lưu vĩnh viễn vào <strong>Kho Lưu Trữ Quà Level</strong>.
                        </li>
                      </ul>
                    </div>

                    {/* EXP Earning Sources */}
                    <div>
                      <div className="font-bold text-[var(--tbgm-text)] mb-2">
                        ✨ Các nguồn cày EXP tăng level:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {EXP_EARNING_GUIDE.map((src) => (
                          <div
                            key={src.title}
                            className="p-2.5 rounded-xl bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-start gap-2.5"
                          >
                            <span className="text-lg shrink-0">{src.icon}</span>
                            <div className="min-w-0">
                              <div className="font-bold text-[var(--tbgm-text)]">{src.title}</div>
                              <div className="font-mono-num text-[11px] font-bold text-[var(--tbgm-primary)]">
                                {src.expText}
                              </div>
                              <div className="text-[11px] text-[var(--tbgm-muted)] mt-0.5">
                                {src.detail}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 9 Realms Table (clickable chapter jump!) */}
                    <div>
                      <div className="font-bold text-[var(--tbgm-text)] mb-2">
                        🏆 {LEVEL_REALMS.length} Cảnh Giới & Định Mức EXP Mỗi Cấp (bấm để nhảy nhanh tới đầu cảnh giới):
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {LEVEL_REALMS.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => jumpToLevelNumber(r.minLevel)}
                            className="p-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 hover:border-rose-400 text-left transition-colors cursor-pointer"
                          >
                            <div className="font-bold text-[var(--tbgm-text)] flex items-center gap-1.5">
                              <span>{r.emoji}</span>
                              <span className="truncate">{r.name}</span>
                            </div>
                            <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)] mt-0.5">
                              Lv.{r.minLevel.toLocaleString('vi-VN')} – {r.maxLevel.toLocaleString('vi-VN')}
                            </div>
                            <div className="text-[11px] font-mono-num font-bold text-[var(--tbgm-primary)]">
                              +{r.expPerLevel.toLocaleString('vi-VN')} EXP / cấp
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CLAIM ALL UNLOCKED BAR */}
              {unclaimedUnlockedCount > 0 && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-100/90 via-pink-50/90 to-amber-50/90 dark:from-rose-950/60 dark:via-pink-950/50 dark:to-amber-950/50 border border-rose-300/80 dark:border-rose-700/70 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Gift className="w-5 h-5 text-[var(--tbgm-primary)] shrink-0" />
                    <div className="text-xs sm:text-sm">
                      <span className="font-bold text-[var(--tbgm-text)]">
                        Bạn có{' '}
                        <strong className="font-mono-num text-[var(--tbgm-primary)]">
                          {unclaimedUnlockedCount.toLocaleString('vi-VN')}
                        </strong>{' '}
                        phần thưởng cấp độ đã mở khoá chưa nhận!
                      </span>
                      <div className="text-[11px] text-[var(--tbgm-muted)]">
                        Chỉ nhận các cấp từ Lv.1 → Lv.{progressInfo.currentLevel.toLocaleString('vi-VN')}. Toàn bộ cấp chưa đạt vẫn khoá vĩnh viễn.
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      claimAllUnlockedLevelRewards();
                    }}
                    className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    Nhận tất cả đã mở khoá ({unclaimedUnlockedCount})
                  </button>
                </div>
              )}

              {/* SEARCH, JUMP & FILTER BAR */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[190px]">
                    <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={jumpInput}
                      onChange={(e) => {
                        setJumpInput(e.target.value.replace(/[^\d]/g, ''));
                        setPage(1);
                      }}
                      placeholder={`Nhập số level muốn xem (1 - ${MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')})...`}
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] text-xs sm:text-sm focus:outline-none focus:border-rose-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={jumpToCurrentLevel}
                    className="h-10 px-3.5 rounded-xl text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-rose-400 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Target className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                    Về Lv.{progressInfo.currentLevel}
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToLevelNumber(MAX_ENTERTAINMENT_LEVEL)}
                    className="h-10 px-3.5 rounded-xl text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-amber-400 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    👑 Lv.{MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')}
                  </button>
                </div>

                {/* FILTER CHIPS */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')})` },
                      { id: 'unlocked', label: `Đã mở khoá (${progressInfo.currentLevel.toLocaleString('vi-VN')})` },
                      { id: 'unclaimed', label: `Chưa nhận (${unclaimedUnlockedCount.toLocaleString('vi-VN')})` },
                      { id: 'locked', label: `🔒 Đang khoá (${lockedCount.toLocaleString('vi-VN')})` },
                      { id: 'milestone', label: '⭐ Mốc Đặc Biệt' },
                    ] as Array<{ id: LevelFilter; label: string }>
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setLevelFilter(f.id);
                        setPage(1);
                      }}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                        levelFilter === f.id
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                          : 'bg-white/75 dark:bg-black/25 text-[var(--tbgm-muted)] border-[var(--tbgm-border)] hover:border-rose-400'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* PAGINATION TOP */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[var(--tbgm-muted)] font-mono-num">
                  Hiển thị {pageLevels.length > 0 ? pageLevels[0].toLocaleString('vi-VN') : 0} –{' '}
                  {pageLevels.length > 0
                    ? pageLevels[pageLevels.length - 1].toLocaleString('vi-VN')
                    : 0}{' '}
                  · Tổng {filteredLevels.length.toLocaleString('vi-VN')} mốc
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-8 px-2.5 rounded-lg border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1 font-bold"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Trước
                  </button>
                  <span className="font-mono-num font-bold px-2">
                    Trang {safePage}/{totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="h-8 px-2.5 rounded-lg border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1 font-bold"
                  >
                    Sau <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* LEVEL CARDS LIST */}
              {pageLevels.length === 0 ? (
                <div className="p-8 rounded-2xl border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 text-center space-y-2">
                  <div className="text-3xl">🍬</div>
                  <div className="text-sm font-bold text-[var(--tbgm-text)]">
                    Không có cấp độ nào khớp bộ lọc hiện tại
                  </div>
                  <button
                    type="button"
                    onClick={jumpToCurrentLevel}
                    className="px-4 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                  >
                    Quay về cấp hiện tại
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {pageLevels.map((lvl) => {
                    const spec = getLevelRewardSpec(lvl);
                    const isUnlocked = lvl <= progressInfo.currentLevel;
                    const isCurrent = lvl === progressInfo.currentLevel;
                    const isNext = lvl === progressInfo.currentLevel + 1;
                    const isClaimed = isUnlocked && claimedSet.has(lvl);
                    const missingExp = Math.max(0, spec.requiredTotalExp - progressInfo.totalExp);

                    return (
                      <div
                        key={lvl}
                        className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
                          isCurrent
                            ? 'bg-rose-50/90 dark:bg-rose-950/45 border-rose-400 dark:border-rose-500 shadow-sm'
                            : isUnlocked
                              ? 'bg-white/85 dark:bg-black/30 border-[var(--tbgm-border)]'
                              : 'bg-zinc-100/75 dark:bg-zinc-900/50 border-zinc-300/75 dark:border-zinc-700/70 opacity-85'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-2 min-w-0 flex-1">
                            {/* Level Title Row */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-mono-num font-black text-xs sm:text-sm ${
                                  isUnlocked
                                    ? 'bg-[var(--tbgm-primary)] text-white'
                                    : 'bg-zinc-600/90 dark:bg-zinc-700 text-white'
                                }`}
                              >
                                {!isUnlocked && <Lock className="w-3 h-3" />}
                                Lv.{lvl.toLocaleString('vi-VN')}
                              </span>

                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${spec.realm.badgeClass}`}
                              >
                                {spec.realm.emoji} {spec.realm.name}
                              </span>

                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${RARITY_BADGE_CLASSES[spec.rarity]}`}
                              >
                                {spec.rarity}
                              </span>

                              {isCurrent && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white">
                                  Cấp hiện tại
                                </span>
                              )}

                              {!isUnlocked && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-200/95 border border-zinc-300 tbgm-permanent-black">
                                  <Lock className="w-2.5 h-2.5" /> Khoá vĩnh viễn
                                </span>
                              )}
                            </div>

                            {/* Detailed EXP & Conditions */}
                            <div className="text-[11px] sm:text-xs space-y-1">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num text-[var(--tbgm-muted)]">
                                <span>
                                  Tổng EXP mốc:{' '}
                                  <strong className="text-[var(--tbgm-text)]">
                                    {spec.requiredTotalExp.toLocaleString('vi-VN')} EXP
                                  </strong>
                                </span>
                                {lvl > 1 && (
                                  <span>
                                    EXP tăng cấp:{' '}
                                    <strong className="text-[var(--tbgm-primary)]">
                                      +{spec.expFromPrevLevel.toLocaleString('vi-VN')} EXP
                                    </strong>
                                  </span>
                                )}
                                {!isUnlocked && (
                                  <span className="text-rose-600 dark:text-rose-300 font-bold">
                                    Thiếu {missingExp.toLocaleString('vi-VN')} EXP
                                  </span>
                                )}
                              </div>

                              {/* Condition line */}
                              <div className="text-[11px] text-[var(--tbgm-muted)] leading-relaxed">
                                <strong className="text-[var(--tbgm-text)]">Điều kiện:</strong>{' '}
                                {lvl === 1
                                  ? spec.conditions[0]
                                  : isUnlocked
                                    ? `Đã đạt đủ ${spec.requiredTotalExp.toLocaleString('vi-VN')} EXP & vượt qua Lv.${(lvl - 1).toLocaleString('vi-VN')}.`
                                    : `Cần đạt tổng ${spec.requiredTotalExp.toLocaleString('vi-VN')} EXP (+${spec.expFromPrevLevel.toLocaleString('vi-VN')} EXP từ Lv.${(lvl - 1).toLocaleString('vi-VN')}) và mở khoá Lv.${(lvl - 1).toLocaleString('vi-VN')} trước.`}
                              </div>

                              {/* Next-level mini progress bar */}
                              {isNext && (
                                <div className="pt-1 max-w-md space-y-0.5">
                                  <div className="h-1.5 rounded-full bg-rose-200/80 dark:bg-rose-950 overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[var(--tbgm-primary)]"
                                      style={{ width: `${progressInfo.progressPercent}%` }}
                                    />
                                  </div>
                                  <div className="text-[10px] font-mono-num text-[var(--tbgm-primary)] font-bold">
                                    Đang tiến gần cấp tiếp theo: {progressInfo.progressPercent}% (còn thiếu{' '}
                                    {progressInfo.remainingExpToNext.toLocaleString('vi-VN')} EXP)
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Per-Level Reward Preview */}
                            <div className="p-2.5 rounded-xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] space-y-1.5">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-text)]">
                                <span className="text-base">{spec.rewardEmoji}</span>
                                <span className="truncate">{spec.rewardTitle}</span>
                              </div>
                              <div className="flex items-center gap-3 flex-wrap font-mono-num text-[11px] font-bold">
                                <span className="inline-flex items-center gap-1 text-[var(--tbgm-text)]">
                                  <KonpeitoIcon size="xs" tier="A" />
                                  +{spec.dreamTotal.toLocaleString('vi-VN')} Dream
                                  {(spec.dreamBreakdown.S > 0 || spec.dreamBreakdown['S+'] > 0) && (
                                    <span className="text-[10px] font-normal text-[var(--tbgm-muted)]">
                                      (S: +{spec.dreamBreakdown.S}
                                      {spec.dreamBreakdown['S+'] > 0
                                        ? `, S+: +${spec.dreamBreakdown['S+']}`
                                        : ''}
                                      )
                                    </span>
                                  )}
                                </span>
                                <span className="inline-flex items-center gap-1 tbgm-permanent-black">
                                  <CandyIcon size="xs" />+{spec.candyAmount.toLocaleString('vi-VN')} Candy
                                </span>
                                <span className="inline-flex items-center gap-1 tbgm-permanent-black">
                                  <StarIcon size="xs" />+{spec.starAmount.toLocaleString('vi-VN')} Star
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* RIGHT ACTION COLUMN */}
                          <div className="flex sm:flex-col items-center sm:items-end justify-end gap-1.5 shrink-0">
                            {!isUnlocked ? (
                              <button
                                type="button"
                                disabled
                                className="h-9 px-3.5 rounded-full text-xs font-bold bg-zinc-200/95 border border-zinc-300 tbgm-permanent-black inline-flex items-center gap-1.5 cursor-not-allowed"
                                title={`Khoá vĩnh viễn cho tới khi đạt Lv.${lvl}`}
                              >
                                <Lock className="w-3.5 h-3.5" />
                                Khoá vĩnh viễn
                              </button>
                            ) : isClaimed ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100/95 border border-emerald-300 tbgm-permanent-black">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Đã lưu kho
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => claimLevelReward(lvl)}
                                className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                              >
                                <Unlock className="w-3.5 h-3.5" />
                                Nhận & Lưu kho
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* PAGINATION BOTTOM */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage(1)}
                    className="h-8 px-2.5 rounded-lg text-xs border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 disabled:opacity-40 cursor-pointer font-bold"
                  >
                    Đầu
                  </button>
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-8 px-3 rounded-lg text-xs border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 disabled:opacity-40 cursor-pointer font-bold inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Trước
                  </button>
                  <span className="text-xs font-mono-num font-bold px-2">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="h-8 px-3 rounded-lg text-xs border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 disabled:opacity-40 cursor-pointer font-bold inline-flex items-center gap-1"
                  >
                    Sau <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage(totalPages)}
                    className="h-8 px-2.5 rounded-lg text-xs border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 disabled:opacity-40 cursor-pointer font-bold"
                  >
                    Cuối
                  </button>
                </div>
              )}
            </>
          ) : (
            /* TAB 2: LEVEL REWARD ARCHIVE / VAULT */
            <div className="space-y-4">
              {/* VAULT SUMMARY STATS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-2xl bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)]">
                  <div className="text-[11px] text-[var(--tbgm-muted)] font-semibold">
                    Mốc đã lưu kho
                  </div>
                  <div className="font-mono-num font-black text-base sm:text-lg text-[var(--tbgm-primary)] mt-0.5">
                    {vaultStats.count.toLocaleString('vi-VN')} / {MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)]">
                  <div className="text-[11px] text-[var(--tbgm-muted)] font-semibold flex items-center gap-1">
                    <KonpeitoIcon size="xs" tier="A" /> Tổng Dream đã nhận
                  </div>
                  <div className="font-mono-num font-black text-base sm:text-lg text-[var(--tbgm-text)] mt-0.5">
                    {vaultStats.totalDream.toLocaleString('vi-VN')}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)] tbgm-permanent-black">
                  <div className="text-[11px] font-semibold flex items-center gap-1">
                    <CandyIcon size="xs" /> Tổng Candy đã nhận
                  </div>
                  <div className="font-mono-num font-black text-base sm:text-lg mt-0.5">
                    {vaultStats.totalCandy.toLocaleString('vi-VN')}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)] tbgm-permanent-black">
                  <div className="text-[11px] font-semibold flex items-center gap-1">
                    <StarIcon size="xs" /> Tổng Star đã nhận
                  </div>
                  <div className="font-mono-num font-black text-base sm:text-lg mt-0.5">
                    {vaultStats.totalStar.toLocaleString('vi-VN')}
                  </div>
                </div>
              </div>

              {unclaimedUnlockedCount > 0 && (
                <div className="p-3 rounded-2xl bg-rose-50/90 dark:bg-rose-950/45 border border-rose-300/70 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--tbgm-text)]">
                    🎁 Còn {unclaimedUnlockedCount.toLocaleString('vi-VN')} phần thưởng đã mở khoá chưa đưa vào Kho Lưu Trữ!
                  </span>
                  <button
                    type="button"
                    onClick={() => claimAllUnlockedLevelRewards()}
                    className="h-8 px-3.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                  >
                    Nhận & Lưu toàn bộ ngay
                  </button>
                </div>
              )}

              {/* VAULT SEARCH & FILTER */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={vaultQuery}
                    onChange={(e) => {
                      setVaultQuery(e.target.value);
                      setVaultPage(1);
                    }}
                    placeholder="Tìm theo số level hoặc tên kỷ vật..."
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] text-xs focus:outline-none focus:border-rose-400"
                  />
                </div>
                <select
                  value={vaultSort}
                  onChange={(e) => setVaultSort(e.target.value as VaultSort)}
                  className="h-9 px-3 rounded-xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer"
                >
                  <option value="level-desc">Level cao → thấp</option>
                  <option value="level-asc">Level thấp → cao</option>
                  <option value="newest">Nhận gần nhất</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(['all', 'Huyền Thoại', 'Sử Thi', 'Hiếm', 'Thường'] as VaultRarityFilter[]).map(
                  (r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setVaultRarity(r);
                        setVaultPage(1);
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                        vaultRarity === r
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                          : 'bg-white/75 dark:bg-black/25 text-[var(--tbgm-muted)] border-[var(--tbgm-border)] hover:border-rose-400'
                      }`}
                    >
                      {r === 'all' ? 'Tất cả độ hiếm' : r}
                    </button>
                  )
                )}
              </div>

              {/* VAULT ENTRIES GRID */}
              {visibleVaultEntries.length === 0 ? (
                <div className="p-8 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 text-center space-y-2.5">
                  <div className="text-4xl">🎁</div>
                  <div className="font-display font-bold text-base text-[var(--tbgm-text)]">
                    {vaultEntries.length === 0
                      ? 'Kho Lưu Trữ Phần Thưởng Theo Level đang chờ bạn mở hộp!'
                      : 'Không tìm thấy phần thưởng khớp bộ lọc'}
                  </div>
                  <p className="text-xs text-[var(--tbgm-muted)] max-w-md mx-auto">
                    {vaultEntries.length === 0
                      ? 'Mỗi khi bạn đạt cấp độ mới và bấm "Nhận & Lưu kho", kỷ vật cùng thông tin phần thưởng riêng của từng level sẽ được lưu giữ vĩnh viễn tại đây.'
                      : 'Hãy thử đổi từ khoá hoặc bộ lọc độ hiếm khác.'}
                  </p>
                  {vaultEntries.length === 0 && unclaimedUnlockedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => claimAllUnlockedLevelRewards()}
                      className="h-9 px-5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                    >
                      Nhận ngay {unclaimedUnlockedCount} mốc đã mở khoá
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {visibleVaultEntries.map((entry) => (
                      <div
                        key={entry.level}
                        className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-2xl shrink-0">{entry.rewardEmoji}</span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded-md bg-[var(--tbgm-primary)] text-white font-mono-num text-[11px] font-black">
                                  Lv.{entry.level.toLocaleString('vi-VN')}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${RARITY_BADGE_CLASSES[entry.rarity]}`}
                                >
                                  {entry.rarity}
                                </span>
                              </div>
                              <div className="text-xs sm:text-sm font-bold text-[var(--tbgm-text)] truncate mt-1">
                                {entry.rewardTitle}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 flex-wrap font-mono-num text-[11px] font-bold pt-1 border-t border-[var(--tbgm-border)]">
                          <span className="inline-flex items-center gap-1 text-[var(--tbgm-text)]">
                            <KonpeitoIcon size="xs" tier="A" />+{entry.dreamAmount.toLocaleString('vi-VN')}
                          </span>
                          <span className="inline-flex items-center gap-1 tbgm-permanent-black">
                            <CandyIcon size="xs" />+{entry.candyAmount.toLocaleString('vi-VN')}
                          </span>
                          <span className="inline-flex items-center gap-1 tbgm-permanent-black">
                            <StarIcon size="xs" />+{entry.starAmount.toLocaleString('vi-VN')}
                          </span>
                          {entry.claimedAt && (
                            <span className="ml-auto text-[10px] font-normal text-[var(--tbgm-muted)]">
                              {formatClaimedTime(entry.claimedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {vaultTotalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        disabled={safeVaultPage <= 1}
                        onClick={() => setVaultPage((p) => Math.max(1, p - 1))}
                        className="h-8 px-3 rounded-lg text-xs border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 disabled:opacity-40 cursor-pointer font-bold"
                      >
                        Trước
                      </button>
                      <span className="text-xs font-mono-num font-bold">
                        Trang {safeVaultPage} / {vaultTotalPages}
                      </span>
                      <button
                        type="button"
                        disabled={safeVaultPage >= vaultTotalPages}
                        onClick={() => setVaultPage((p) => Math.min(vaultTotalPages, p + 1))}
                        className="h-8 px-3 rounded-lg text-xs border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 disabled:opacity-40 cursor-pointer font-bold"
                      >
                        Sau
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* SEALED VAULT FOOTER NOTE */}
              <div className="p-3 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/50 border border-zinc-300/70 dark:border-zinc-700/70 text-[11px] text-[var(--tbgm-muted)] flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0 text-zinc-500" />
                <span>
                  Còn lại <strong className="font-mono-num text-[var(--tbgm-text)]">{lockedCount.toLocaleString('vi-VN')}</strong> khoang phần thưởng (từ Lv.{Math.min(MAX_ENTERTAINMENT_LEVEL, progressInfo.currentLevel + 1).toLocaleString('vi-VN')} → Lv.{MAX_ENTERTAINMENT_LEVEL.toLocaleString('vi-VN')}) đang bị <strong>khoá vĩnh viễn</strong> cho tới khi bạn tích luỹ đủ EXP lên cấp.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
