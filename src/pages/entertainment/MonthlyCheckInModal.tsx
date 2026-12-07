import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarHeart, Check, Clock3, Gift, Lock, PackageOpen, Sparkles, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { InventoryItem } from '../../types';
import {
  getCheckInMonthKey,
  getDaysInMonth,
  getMidnightCountdownLabel,
  getMonthlyRewardsForMonth,
  isCheckInDateUnlocked,
  type MonthlyRewardItem,
} from '../../data/entertainmentData';
import { CandyIcon, KonpeitoIcon, KonpeitoText, StarIcon } from '../../components/KonpeitoIcon';
import {
  findMatchingCheckInBoxInInventory,
  getCheckInRewardBoxMeta,
  isCheckInGiftBox,
} from '../../utils/giftBoxSystem';
import { getMsUntilNextMidnight } from '../../utils/dailyReset';
import { triggerCheckInSweetPop } from '../../utils/confetti';
import { GiftBoxModal } from './GiftBoxModal';

const CHECKIN_SWEET_EMOJIS = ['🍓', '🧁', '💖', '✨', '🍬', '🎀', '🌸', '🍮'] as const;
const CHECKIN_SWEET_PRAISES = [
  'Ting! Ngọt lịm tim 🍓✨',
  'Đóng dấu thơm lừng 🧁💖',
  'Quà ngọt về giỏ rồi 🎀✨',
  'Xinh xỉu luôn nè 🌸🍬',
] as const;

interface CheckInBurstParticle {
  id: string;
  emoji: string;
  dx: number;
  dy: number;
  rot: number;
  sizePx: number;
  delayMs: number;
}

interface CheckInTapBurst {
  id: number;
  x: number;
  y: number;
  praise: string;
  particles: CheckInBurstParticle[];
}

interface MonthlyCheckInModalProps {
  open: boolean;
  onClose: () => void;
}

function buildPreviewBoxForReward(
  reward: MonthlyRewardItem,
  daysInMonth: number
): Pick<InventoryItem, 'id' | 'name' | 'emoji' | 'rarity' | 'description'> {
  return getCheckInRewardBoxMeta(reward, daysInMonth);
}

const CheckInMidnightCountdown: React.FC = React.memo(() => {
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <>{getMidnightCountdownLabel(tick)}</>;
});

export const MonthlyCheckInModal: React.FC<MonthlyCheckInModalProps> = ({ open, onClose }) => {
  const { entertainment, claimMonthlyCheckIn, claimAllUnlockedCheckIns } = useBakery();
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [giftModalBoxId, setGiftModalBoxId] = useState<string | null>(null);
  const [giftModalPreviewBox, setGiftModalPreviewBox] = useState<Pick<
    InventoryItem,
    'id' | 'name' | 'emoji' | 'rarity' | 'description'
  > | null>(null);
  const [justGrantedBox, setJustGrantedBox] = useState<
    (Pick<InventoryItem, 'id' | 'name' | 'emoji' | 'rarity' | 'description'> & {
      grantedCount?: number;
    }) | null
  >(null);
  const [tapBursts, setTapBursts] = useState<CheckInTapBurst[]>([]);
  const [stampedDayKey, setStampedDayKey] = useState<string | null>(null);
  const [ctaBounceTick, setCtaBounceTick] = useState(0);
  const burstSeqRef = useRef(0);
  const cleanupTimersRef = useRef<number[]>([]);

  const now = useMemo(() => new Date(nowTick), [nowTick]);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();
  const currentMonthKey = getCheckInMonthKey(currentYear, currentMonth);

  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);

  const inventoryMap = useMemo(() => {
    const map = new Map<string, InventoryItem>();
    for (const item of entertainment.inventory) {
      map.set(item.id, item);
    }
    return map;
  }, [entertainment.inventory]);

  const checkInGiftBoxes = useMemo(
    () =>
      entertainment.inventory.filter(
        (it) => it.quantity > 0 && isCheckInGiftBox(it)
      ),
    [entertainment.inventory]
  );

  const totalUnopenedBoxes = useMemo(
    () => checkInGiftBoxes.reduce((sum, b) => sum + b.quantity, 0),
    [checkInGiftBoxes]
  );

  const remainingPastAndTodayCount = useMemo(() => {
    let count = 0;
    for (let m = 1; m <= currentMonth; m += 1) {
      const mKey = getCheckInMonthKey(currentYear, m);
      const mDays = getDaysInMonth(currentYear, m);
      const checkedSet = new Set(
        entertainment.checkedDaysByMonth?.[mKey] ||
          (entertainment.checkInMonth === mKey ? entertainment.checkedDays : [])
      );
      for (let d = 1; d <= mDays; d += 1) {
        if (!checkedSet.has(d) && isCheckInDateUnlocked(currentYear, m, d, now)) {
          count += 1;
        }
      }
    }
    return count;
  }, [
    currentYear,
    currentMonth,
    now,
    entertainment.checkedDaysByMonth,
    entertainment.checkInMonth,
    entertainment.checkedDays,
  ]);

  // Instant midnight rollover + 30s fallback + visibility wake sync
  useEffect(() => {
    if (!open) return;
    setNowTick(Date.now());
    const intervalId = window.setInterval(() => setNowTick(Date.now()), 30_000);
    let midnightTimer = 0;
    const scheduleMidnight = () => {
      midnightTimer = window.setTimeout(() => {
        setNowTick(Date.now());
        scheduleMidnight();
      }, getMsUntilNextMidnight(new Date()) + 60);
    };
    scheduleMidnight();
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setNowTick(Date.now());
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(midnightTimer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [open]);

  // Reset viewed month to current month when modal opens or when real month changes at 00:00
  useEffect(() => {
    if (open) {
      setSelectedMonth(currentMonth);
      setJustGrantedBox(null);
      setStampedDayKey(null);
      setTapBursts([]);
    }
  }, [open, currentMonth]);

  // Clean up any pending animation timers on unmount
  useEffect(() => {
    return () => {
      cleanupTimersRef.current.forEach((id) => window.clearTimeout(id));
      cleanupTimersRef.current = [];
    };
  }, []);

  const spawnSweetCheckInAnimation = useCallback(
    (
      targetEl: HTMLElement | null,
      accentEmoji?: string,
      customPraise?: string,
      dayKeyToStamp?: string
    ) => {
      const winW = typeof window !== 'undefined' ? window.innerWidth : 390;
      const winH = typeof window !== 'undefined' ? window.innerHeight : 844;
      const rect = targetEl?.getBoundingClientRect();
      const rawX = rect ? rect.left + rect.width / 2 : winW / 2;
      const rawY = rect ? rect.top + rect.height / 2 : winH * 0.45;
      // Clamp horizontally so floating praise never clips off mobile edges
      const centerX = Math.max(88, Math.min(winW - 88, rawX));
      const centerY = Math.max(76, Math.min(winH - 60, rawY));

      burstSeqRef.current += 1;
      const burstId = burstSeqRef.current;

      const palette = accentEmoji
        ? [accentEmoji, ...CHECKIN_SWEET_EMOJIS]
        : [...CHECKIN_SWEET_EMOJIS];
      const particles: CheckInBurstParticle[] = Array.from({ length: 9 }, (_, i) => {
        const angle = -Math.PI + (Math.PI * (i + 0.5)) / 9 + (Math.random() - 0.5) * 0.25;
        const dist = 42 + Math.random() * 44;
        return {
          id: `${burstId}-p-${i}`,
          emoji: palette[i % palette.length],
          dx: Math.round(Math.cos(angle) * dist),
          dy: Math.round(Math.sin(angle) * dist - 14),
          rot: Math.round((Math.random() - 0.5) * 44),
          sizePx: 16 + (i % 3) * 3,
          delayMs: i * 18,
        };
      });

      const praise =
        customPraise ||
        CHECKIN_SWEET_PRAISES[burstId % CHECKIN_SWEET_PRAISES.length];

      // Cap to 2 concurrent bursts so rapid taps stay 60fps
      setTapBursts((prev) => [
        ...prev.slice(-1),
        { id: burstId, x: centerX, y: centerY, praise, particles },
      ]);
      setCtaBounceTick((t) => t + 1);
      if (dayKeyToStamp) {
        setStampedDayKey(dayKeyToStamp);
      }

      triggerCheckInSweetPop({
        x: Math.max(0.1, Math.min(0.9, rawX / winW)),
        y: Math.max(0.15, Math.min(0.88, rawY / winH)),
      });

      const timerId = window.setTimeout(() => {
        setTapBursts((prev) => prev.filter((b) => b.id !== burstId));
        if (dayKeyToStamp) {
          setStampedDayKey((cur) => (cur === dayKeyToStamp ? null : cur));
        }
      }, 980);
      cleanupTimersRef.current.push(timerId);
    },
    []
  );

  if (!open) return null;

  const selectedMonthKey = getCheckInMonthKey(currentYear, selectedMonth);
  const selectedRewards = getMonthlyRewardsForMonth(currentYear, selectedMonth);
  const selectedDaysInMonth = getDaysInMonth(currentYear, selectedMonth);

  const checkedInSelectedMonth =
    entertainment.checkedDaysByMonth?.[selectedMonthKey] ||
    (entertainment.checkInMonth === selectedMonthKey ? entertainment.checkedDays : []);

  const checkedInCurrentMonth =
    entertainment.checkedDaysByMonth?.[currentMonthKey] ||
    (entertainment.checkInMonth === currentMonthKey ? entertainment.checkedDays : []);

  const todayClaimed = checkedInCurrentMonth.includes(currentDay);
  const currentMonthRewards = getMonthlyRewardsForMonth(currentYear, currentMonth);
  const todayReward = currentMonthRewards[currentDay - 1] || currentMonthRewards[0];
  const todayDateLabel = `${String(currentDay).padStart(2, '0')}/${String(currentMonth).padStart(2, '0')}`;

  const openBoxViewer = (
    boxId: string | null,
    previewBox?: Pick<InventoryItem, 'id' | 'name' | 'emoji' | 'rarity' | 'description'> | null
  ) => {
    setGiftModalBoxId(boxId);
    setGiftModalPreviewBox(previewBox || null);
    setGiftModalOpen(true);
  };

  const handleClaimDay = (
    day: number,
    monthKey: string,
    reward: MonthlyRewardItem,
    daysInMonth: number,
    targetEl?: HTMLElement | null
  ) => {
    const ok = claimMonthlyCheckIn(day, monthKey);
    if (ok) {
      const boxMeta = buildPreviewBoxForReward(reward, daysInMonth);
      setJustGrantedBox({ ...boxMeta, grantedCount: 1 });
      spawnSweetCheckInAnimation(
        targetEl || null,
        reward.emoji,
        undefined,
        `${monthKey}-${day}`
      );
    }
  };

  const modalNode = (
    <div className="entertainment-feature-scope">
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55"
        onClick={onClose}
      >
        <div
          className="w-full max-w-3xl max-h-[88dvh] overflow-y-auto rounded-3xl bakery-card p-4 sm:p-6 border-2 border-rose-200 dark:border-rose-800 shadow-2xl space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--tbgm-border)]">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl flex items-center gap-2 flex-wrap">
                <CalendarHeart className="w-6 h-6 text-[var(--tbgm-primary)]" />
                <span>Điểm Danh Nhận Quà · Tháng {selectedMonth}/{currentYear}</span>
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[var(--tbgm-muted)]">
                <span>
                  Tháng {selectedMonth}:{' '}
                  <strong className="font-mono-num text-[var(--tbgm-primary)]">
                    {checkedInSelectedMonth.length}/{selectedDaysInMonth} ngày
                  </strong>
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Clock3 className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                  <span>Mở khóa ngày mới lúc 00:00 · Còn</span>
                  <strong className="font-mono-num text-[var(--tbgm-text)]">
                    <CheckInMidnightCountdown />
                  </strong>
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl border border-[var(--tbgm-border)] inline-flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Đóng lịch điểm danh"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Month Selector: Từ Tháng 1 đến Hôm Nay (Future months locked) */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
              Lịch điểm danh năm {currentYear} (Cập nhật từ Tháng 1 đến hôm nay {todayDateLabel})
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-1.5">
              {Array.from({ length: 12 }, (_, idx) => {
                const m = idx + 1;
                const isFutureMonth = m > currentMonth;
                const isActive = selectedMonth === m;
                const mKey = getCheckInMonthKey(currentYear, m);
                const mDaysCount = getDaysInMonth(currentYear, m);
                const mCheckedCount = (
                  entertainment.checkedDaysByMonth?.[mKey] ||
                  (entertainment.checkInMonth === mKey ? entertainment.checkedDays : [])
                ).length;

                return (
                  <button
                    key={m}
                    type="button"
                    disabled={isFutureMonth}
                    onClick={() => {
                      if (!isFutureMonth) setSelectedMonth(m);
                    }}
                    title={
                      isFutureMonth
                        ? `Tháng ${m}/${currentYear} chưa đến (Khóa)`
                        : `Tháng ${m}/${currentYear}: ${mCheckedCount}/${mDaysCount} ngày`
                    }
                    className={`px-2 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex flex-col items-center justify-center leading-tight ${
                      isFutureMonth
                        ? 'opacity-45 cursor-not-allowed border-[var(--tbgm-border)] bg-zinc-100/80 dark:bg-zinc-900/50 text-[var(--tbgm-muted)]'
                        : isActive
                          ? 'bakery-btn-primary border-transparent shadow-xs cursor-pointer'
                          : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400 cursor-pointer'
                    }`}
                  >
                    <span className="inline-flex items-center gap-0.5">
                      {isFutureMonth && <Lock className="w-2.5 h-2.5" />}
                      <span>T{m}</span>
                    </span>
                    <span className="text-[9px] font-mono-num opacity-85">
                      {isFutureMonth ? 'Khóa' : `${mCheckedCount}/${mDaysCount}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Claim Today CTA */}
          <div className="p-4 rounded-2xl bg-rose-50/85 dark:bg-rose-950/40 border border-[var(--tbgm-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                key={`gift-icon-${ctaBounceTick}`}
                className={ctaBounceTick > 0 ? 'inline-flex animate-tbgm-checkin-stamp' : 'inline-flex'}
              >
                <Gift className="w-6 h-6 text-[var(--tbgm-primary)] shrink-0" />
              </span>
              <div className="text-sm">
                <div className="font-bold flex items-center gap-1.5 flex-wrap">
                  <span>Hôm nay ({todayDateLabel}/{currentYear}):</span>
                  <KonpeitoText text={todayReward?.label || ''} size="xs" />
                </div>
                <div className="text-xs text-[var(--tbgm-muted)] flex items-center gap-1 flex-wrap">
                  <span>Mỗi ngày tặng +350~500 Dream (F → UR)</span>
                  <KonpeitoIcon size="xs" />
                  <span>, +150~200 Candy</span>
                  <CandyIcon size="xs" />
                  <span>, +150~200 Star</span>
                  <StarIcon size="xs" />
                  <span>&amp; 1 Hộp Quà Mở Ngẫu Nhiên 🎁!</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={todayClaimed}
                onClick={(e) => {
                  const target = e.currentTarget;
                  setSelectedMonth(currentMonth);
                  handleClaimDay(
                    currentDay,
                    currentMonthKey,
                    todayReward,
                    getDaysInMonth(currentYear, currentMonth),
                    target
                  );
                }}
                className={`h-10 px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary active:scale-95 transition-transform duration-150 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${
                  stampedDayKey === `${currentMonthKey}-${currentDay}` ? 'animate-tbgm-checkin-stamp' : ''
                }`}
              >
                {todayClaimed
                  ? `Đã điểm danh hôm nay (${todayDateLabel}) ✓`
                  : `Điểm danh Hôm Nay (${todayDateLabel}) 🎁`}
              </button>
              <button
                type="button"
                disabled={remainingPastAndTodayCount === 0}
                onClick={(e) => {
                  const target = e.currentTarget;
                  let sampleGrantedBox: Pick<
                    InventoryItem,
                    'id' | 'name' | 'emoji' | 'rarity' | 'description'
                  > | null = null;
                  for (let m = 1; m <= currentMonth; m += 1) {
                    const mKey = getCheckInMonthKey(currentYear, m);
                    const mDays = getDaysInMonth(currentYear, m);
                    const mRewards = getMonthlyRewardsForMonth(currentYear, m);
                    const claimedSet = new Set(
                      entertainment.checkedDaysByMonth?.[mKey] ||
                        (entertainment.checkInMonth === mKey ? entertainment.checkedDays : [])
                    );
                    for (let d = 1; d <= mDays; d += 1) {
                      if (!claimedSet.has(d) && isCheckInDateUnlocked(currentYear, m, d, now)) {
                        const cand = buildPreviewBoxForReward(
                          mRewards[d - 1] || mRewards[0],
                          mDays
                        );
                        if (
                          !sampleGrantedBox ||
                          cand.rarity === 'Huyền Thoại' ||
                          (sampleGrantedBox.rarity !== 'Huyền Thoại' && cand.rarity === 'Sử Thi')
                        ) {
                          sampleGrantedBox = cand;
                        }
                      }
                    }
                  }
                  const claimed = claimAllUnlockedCheckIns();
                  if (claimed > 0) {
                    setJustGrantedBox({
                      ...(sampleGrantedBox ||
                        buildPreviewBoxForReward(
                          todayReward,
                          getDaysInMonth(currentYear, currentMonth)
                        )),
                      grantedCount: claimed,
                    });
                    spawnSweetCheckInAnimation(
                      target,
                      '🎁',
                      `Full ${claimed} ngày ngọt lịm! 🌟💖`,
                      `${currentMonthKey}-${currentDay}`
                    );
                  }
                }}
                className="h-10 px-4 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-amber-500 to-rose-500 text-white hover:brightness-105 active:scale-95 transition-transform duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {remainingPastAndTodayCount === 0
                    ? `Đã Full T1–T${currentMonth} ✓`
                    : `Điểm danh Full các tháng đã qua (${remainingPastAndTodayCount} ngày)`}
                </span>
              </button>
            </div>
          </div>

          {/* Instant Open Banner right after claiming a check-in day */}
          {justGrantedBox && (
            <div
              key={`${justGrantedBox.id}-${ctaBounceTick}`}
              className="animate-tbgm-checkin-banner-in p-3.5 rounded-2xl bg-emerald-50/95 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 flex flex-wrap items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold tbgm-permanent-black">
                <span className="text-xl animate-tbgm-checkin-stamp inline-block">
                  {justGrantedBox.emoji}
                </span>
                <span>
                  {justGrantedBox.grantedCount && justGrantedBox.grantedCount > 1 ? (
                    <>
                      Vừa nhận thêm <strong>{justGrantedBox.grantedCount} Hộp Quà Điểm Danh</strong> vào kho!
                    </>
                  ) : (
                    <>
                      Vừa nhận được <strong>1 × {justGrantedBox.name}</strong> từ điểm danh!
                    </>
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => openBoxViewer(justGrantedBox.id, justGrantedBox)}
                className="h-9 px-4 rounded-full text-xs font-bold bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-transform duration-150 text-white inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Mở Xem &amp; Nhận Quà Ngay 🎁</span>
              </button>
            </div>
          )}

          {/* Check-In Gift Box Vault (Always accessible to view & open earned check-in gift boxes) */}
          <div className="p-3.5 sm:p-4 rounded-2xl border border-amber-300/80 dark:border-amber-700/80 bg-amber-50/75 dark:bg-amber-950/25 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold flex items-center gap-1.5 tbgm-permanent-black">
                <PackageOpen className="w-4 h-4 shrink-0" />
                <span>Kho Hộp Quà Điểm Danh ({totalUnopenedBoxes} hộp chưa mở)</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  openBoxViewer(
                    checkInGiftBoxes[0]?.id || null,
                    checkInGiftBoxes[0] || buildPreviewBoxForReward(todayReward, getDaysInMonth(currentYear, currentMonth))
                  )
                }
                className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-amber-950 hover:bg-amber-400 inline-flex items-center gap-1 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>{totalUnopenedBoxes > 0 ? 'Mở Kho Hộp Quà 🎁' : 'Xem Quà & Lịch Sử'}</span>
              </button>
            </div>

            {checkInGiftBoxes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {checkInGiftBoxes.map((box) => (
                  <button
                    key={box.id}
                    type="button"
                    onClick={() => openBoxViewer(box.id, box)}
                    className="px-3 py-1.5 rounded-2xl bg-white/90 dark:bg-black/35 border border-amber-300/80 dark:border-amber-700/70 hover:border-[var(--tbgm-primary)] transition-all inline-flex items-center gap-2 text-xs font-bold cursor-pointer shadow-2xs"
                  >
                    <span className="text-base leading-none">{box.emoji}</span>
                    <span className="max-w-[165px] truncate">{box.name}</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-[var(--tbgm-primary)] text-white text-[10px] font-mono-num leading-none">
                      ×{box.quantity}
                    </span>
                    <span className="text-[10px] text-[var(--tbgm-primary)] font-bold">
                      Mở xem →
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[var(--tbgm-muted)]">
                Nhấn vào bất kỳ ngày đã điểm danh hoặc mốc hộp quà nào bên dưới để xem danh sách quà ngẫu nhiên bên trong hộp!
              </p>
            )}
          </div>

          {/* Real Month Calendar Grid (1 .. selectedDaysInMonth) */}
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
            {selectedRewards.map((r) => {
              const unlocked = isCheckInDateUnlocked(currentYear, selectedMonth, r.day, now);
              const claimed = unlocked && checkedInSelectedMonth.includes(r.day);
              const isToday = selectedMonth === currentMonth && r.day === currentDay;
              const isTomorrow = selectedMonth === currentMonth && r.day === currentDay + 1;
              const isMilestone = r.day % 7 === 0 || r.day === selectedDaysInMonth;
              const dayKey = `${selectedMonthKey}-${r.day}`;
              const isJustStamped = stampedDayKey === dayKey;
              const dayBoxMeta = buildPreviewBoxForReward(r, selectedDaysInMonth);
              const maybeOwned =
                inventoryMap.get(dayBoxMeta.id) ||
                findMatchingCheckInBoxInInventory(entertainment.inventory, dayBoxMeta);
              const ownedDayBox = maybeOwned && maybeOwned.quantity > 0 ? maybeOwned : undefined;

              return (
                <button
                  key={dayKey}
                  type="button"
                  disabled={!unlocked}
                  onClick={(e) => {
                    if (!unlocked) return;
                    if (!claimed) {
                      handleClaimDay(
                        r.day,
                        selectedMonthKey,
                        r,
                        selectedDaysInMonth,
                        e.currentTarget
                      );
                    } else {
                      openBoxViewer(ownedDayBox?.id || dayBoxMeta.id, ownedDayBox || dayBoxMeta);
                    }
                  }}
                  title={
                    !unlocked
                      ? `Ngày ${String(r.day).padStart(2, '0')}/${String(selectedMonth).padStart(2, '0')} chưa đến`
                      : claimed
                        ? `Nhấn để mở xem & nhận quà trong ${dayBoxMeta.name}`
                        : `Nhấn để điểm danh ngày ${String(r.day).padStart(2, '0')}/${String(selectedMonth).padStart(2, '0')}`
                  }
                  className={`p-3 rounded-2xl border text-center transition-transform duration-150 relative ${
                    unlocked ? 'active:scale-95 ' : ''
                  }${
                    isJustStamped ? 'animate-tbgm-checkin-stamp ' : ''
                  }${
                    !unlocked
                      ? 'bg-zinc-100/75 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-700 opacity-60 cursor-not-allowed'
                      : claimed
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-700 hover:border-[var(--tbgm-primary)] cursor-pointer'
                        : isToday
                          ? 'bg-rose-100/90 dark:bg-rose-900/50 border-2 border-[var(--tbgm-primary)] shadow-sm hover:-translate-y-0.5 cursor-pointer'
                          : isMilestone
                            ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 hover:border-rose-400 cursor-pointer'
                            : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-400 cursor-pointer'
                  }`}
                >
                  {isJustStamped && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-rose-400/80 animate-tbgm-checkin-ripple"
                    />
                  )}
                  <div className="text-[11px] font-mono-num font-bold text-[var(--tbgm-muted)]">
                    {String(r.day).padStart(2, '0')}/{String(selectedMonth).padStart(2, '0')}
                  </div>
                  <div className={`text-2xl my-1 ${isJustStamped ? 'animate-tbgm-checkin-badge-pop inline-block' : ''}`}>
                    {unlocked ? r.emoji : '🔒'}
                  </div>

                  {!unlocked ? (
                    <div className="space-y-0.5 py-0.5">
                      <div className="text-[10px] font-bold text-[var(--tbgm-muted)] inline-flex items-center justify-center gap-1">
                        <Lock className="w-2.5 h-2.5" />
                        <span>{isTomorrow ? 'Mở lúc 00:00' : 'Chưa đến'}</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-[11px] font-bold truncate flex items-center justify-center gap-0.5">
                        <KonpeitoText text={r.bonusItem ? r.label : '+350~500 Dream 🍬'} size="xs" />
                      </div>
                      {r.bonusItem && (
                        <div className="text-[10px] font-mono-num font-bold text-[var(--tbgm-primary)] mt-0.5 inline-flex items-center justify-center gap-0.5">
                          <span>+350~500</span>
                          <KonpeitoIcon size="xs" />
                        </div>
                      )}
                      <div className="text-[10px] font-mono-num font-semibold tbgm-permanent-black mt-0.5 inline-flex items-center justify-center gap-0.5">
                        <span>+150~200</span>
                        <CandyIcon size="xs" />
                      </div>
                      <div className="text-[10px] font-mono-num font-semibold tbgm-permanent-black mt-0.5 inline-flex items-center justify-center gap-0.5">
                        <span>+150~200</span>
                        <StarIcon size="xs" />
                      </div>
                      {claimed && (
                        <div className="mt-1 inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-rose-100/90 dark:bg-rose-900/60 text-[9px] font-bold text-[var(--tbgm-primary)]">
                          {ownedDayBox ? `Mở hộp ×${ownedDayBox.quantity} 🎁` : 'Xem hộp 🎁'}
                        </div>
                      )}
                    </>
                  )}

                  {isToday && !claimed && (
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-[var(--tbgm-primary)] text-white text-[9px] font-bold leading-none shadow-xs">
                      Hôm nay
                    </span>
                  )}
                  {claimed && (
                    <span
                      className={`absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-emerald-500 text-white inline-flex items-center justify-center ${
                        isJustStamped ? 'animate-tbgm-checkin-badge-pop' : ''
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Zero-lag GPU-only sweet pastry & praise burst overlay on check-in tap */}
      {tapBursts.length > 0 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[80] pointer-events-none overflow-hidden select-none"
          style={{ contain: 'layout style' }}
        >
          {tapBursts.map((burst) => (
            <React.Fragment key={burst.id}>
              <div
                className="fixed animate-tbgm-checkin-praise px-3 py-1 rounded-full bg-rose-500 text-white text-[11px] sm:text-xs font-extrabold whitespace-nowrap shadow-md border border-white/80"
                style={{ left: burst.x, top: burst.y - 18 }}
              >
                {burst.praise}
              </div>
              {burst.particles.map((pt) => (
                <span
                  key={pt.id}
                  className="fixed animate-tbgm-checkin-puff"
                  style={
                    {
                      left: burst.x,
                      top: burst.y,
                      fontSize: `${pt.sizePx}px`,
                      animationDelay: `${pt.delayMs}ms`,
                      '--puff-x': `${pt.dx}px`,
                      '--puff-y': `${pt.dy}px`,
                      '--puff-rot': `${pt.rot}deg`,
                    } as React.CSSProperties
                  }
                >
                  {pt.emoji}
                </span>
              ))}
            </React.Fragment>
          ))}
        </div>
      )}

      <GiftBoxModal
        open={giftModalOpen}
        onClose={() => setGiftModalOpen(false)}
        initialBoxId={giftModalBoxId}
        previewFallbackBox={giftModalPreviewBox}
      />
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalNode, document.body)
    : modalNode;
};

