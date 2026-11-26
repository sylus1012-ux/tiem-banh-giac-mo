import React, { useEffect, useState } from 'react';
import { ArrowRightLeft, Crown, Palette, PenLine, Plus, RotateCcw, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import type { CandyTier, KonpeitoTier, StarTier } from '../types';
import {
  CANDY_TIER_META,
  CANDY_TIERS,
  CandyIcon,
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
  DREAM_TIERS,
  getCandyColorNameFromHex,
  getCandyTierBalance,
  getCandyTierDisplayInfo,
  getColorNameFromHex,
  getDreamTierBalance,
  getDreamTierDisplayInfo,
  getStarColorNameFromHex,
  getStarTierBalance,
  getStarTierDisplayInfo,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
  hexToHsl,
  KONPEITO_TIER_META,
  KonpeitoIcon,
  normalizeHexColor,
  SECONDARY_PASTEL_PRESETS,
  STAR_COLOR_PRESETS,
  STAR_TIER_META,
  STAR_TIERS,
  StarIcon,
} from './KonpeitoIcon';
import { bakeryAudio } from '../utils/helpers';

const QUICK_UNLIMITED_PRESETS = [
  '#9333ea', // Tím Hoàng Gia
  '#dc2626', // Đỏ Ruby
  '#ec4899', // Hồng Ngọc Phấn
  '#f43f5e', // Đỏ San Hô
  '#fb923c', // Cam Hoàng Hôn
  '#f59e0b', // Vàng Hổ Phách
  '#eab308', // Vàng Ánh Kim
  '#10b981', // Xanh Ngọc Lục Bảo
  '#14b8a6', // Xanh Ngọc Bích
  '#06b6d4', // Xanh Lam Ngọc
  '#3b82f6', // Xanh Thiên Thanh
  '#6366f1', // Xanh Chàm Thiên Hà
  '#a855f7', // Tím Hoa Lan
  '#d946ef', // Tím Hồng Cực Quang
];

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export const KonpeitoVaultPanel: React.FC = () => {
  const { entertainment, updateEntertainment, isAdmin, requireAdmin, pushToast } = useBakery();
  const [currencyKind, setCurrencyKind] = useState<'primary' | 'candy' | 'star'>('primary');
  const [selectedTab, setSelectedTab] = useState<KonpeitoTier>(
    entertainment.activeKonpeitoTier || 'F'
  );
  const [selectedCandyTab, setSelectedCandyTab] = useState<CandyTier>(
    entertainment.activeCandyTier || 'F'
  );
  const [selectedStarTab, setSelectedStarTab] = useState<StarTier>(
    entertainment.activeStarTier || 'F'
  );

  useEffect(() => {
    if (entertainment.activeKonpeitoTier && DREAM_TIERS.includes(entertainment.activeKonpeitoTier)) {
      setSelectedTab(entertainment.activeKonpeitoTier);
    }
  }, [entertainment.activeKonpeitoTier]);

  useEffect(() => {
    if (entertainment.activeCandyTier && CANDY_TIERS.includes(entertainment.activeCandyTier)) {
      setSelectedCandyTab(entertainment.activeCandyTier);
    }
  }, [entertainment.activeCandyTier]);

  useEffect(() => {
    if (entertainment.activeStarTier && STAR_TIERS.includes(entertainment.activeStarTier)) {
      setSelectedStarTab(entertainment.activeStarTier);
    }
  }, [entertainment.activeStarTier]);
  const [colorSubTab, setColorSubTab] = useState<'picker' | 'saved'>('picker');
  const [candyColorSubTab, setCandyColorSubTab] = useState<'picker' | 'saved'>('picker');
  const [starColorSubTab, setStarColorSubTab] = useState<'picker' | 'saved'>('picker');
  const [hexDraft, setHexDraft] = useState<string>('');
  const [candyHexDraft, setCandyHexDraft] = useState<string>('');
  const [starHexDraft, setStarHexDraft] = useState<string>('');
  const [nameDraft, setNameDraft] = useState<string>('');
  const [candyNameDraft, setCandyNameDraft] = useState<string>('');
  const [starNameDraft, setStarNameDraft] = useState<string>('');
  const [autoSyncNameByColor, setAutoSyncNameByColor] = useState<boolean>(true);
  const [autoSyncCandyNameByColor, setAutoSyncCandyNameByColor] = useState<boolean>(true);
  const [autoSyncStarNameByColor, setAutoSyncStarNameByColor] = useState<boolean>(true);
  const [addAmountDraft, setAddAmountDraft] = useState<string>('1000');
  const [addCandyDraft, setAddCandyDraft] = useState<string>('1000');
  const [addStarDraft, setAddStarDraft] = useState<string>('1000');

  const balances = DREAM_TIERS.reduce(
    (acc, t) => {
      acc[t] = getDreamTierBalance(t, entertainment);
      return acc;
    },
    {} as Record<KonpeitoTier, number>
  );
  const totalDreamBalance = getTotalDreamCount(entertainment);

  const meta = KONPEITO_TIER_META[selectedTab] || KONPEITO_TIER_META.F;
  const infoA = getDreamTierDisplayInfo('A', entertainment);
  const currentInfo = getDreamTierDisplayInfo(selectedTab, entertainment);
  const currentHex = currentInfo.hex;
  const currentHsl = hexToHsl(currentHex);
  const savedSwatches = entertainment.customDreamSwatches || [];

  const handleSelectTab = (tier: KonpeitoTier) => {
    setCurrencyKind('primary');
    setSelectedTab(tier);
    setHexDraft('');
    setNameDraft('');
    updateEntertainment((prev) => ({
      ...prev,
      activeKonpeitoTier: tier,
    }));
  };

  const applyTierColor = (tier: KonpeitoTier, rawHex: string, silent = false) => {
    const norm = normalizeHexColor(rawHex);
    if (!norm) return;
    const newColorName = getColorNameFromHex(norm, tier);

    updateEntertainment((prev) => {
      const nextCustomNames = { ...(prev.customDreamNames || {}) };
      if (autoSyncNameByColor) {
        delete nextCustomNames[tier];
      }
      return {
        ...prev,
        konpeitoTierColors: {
          ...(prev.konpeitoTierColors || {}),
          [tier]: norm,
        },
        customDreamNames: nextCustomNames,
      };
    });

    if (!silent) {
      bakeryAudio.playChime(987.77);
      pushToast(
        `Đã đổi Dream ${KONPEITO_TIER_META[tier].shortLabel} thành "Dream ${newColorName}" (${norm.toUpperCase()})! 🎨`,
        'sparkle'
      );
    }
  };

  const handleSaveCustomName = () => {
    const clean = nameDraft.trim().slice(0, 42);
    updateEntertainment((prev) => {
      const next = { ...(prev.customDreamNames || {}) };
      if (!clean) {
        delete next[selectedTab];
      } else {
        next[selectedTab] = clean;
      }
      return { ...prev, customDreamNames: next };
    });
    setNameDraft('');
    if (clean) {
      pushToast(`Đã đổi tên tiền tệ ${meta.shortLabel} thành "${clean}"! ✨`, 'sparkle');
    } else {
      pushToast(`Đã đồng bộ lại tên ${meta.shortLabel} tự động theo màu sắc! 🎨`, 'info');
    }
  };

  const handleResetNameToColor = (tier: KonpeitoTier) => {
    updateEntertainment((prev) => {
      const next = { ...(prev.customDreamNames || {}) };
      delete next[tier];
      return { ...prev, customDreamNames: next };
    });
    setNameDraft('');
    setAutoSyncNameByColor(true);
    pushToast(`Tên Dream ${KONPEITO_TIER_META[tier].shortLabel} sẽ tự động cập nhật theo màu sắc! 🎨`, 'info');
  };

  const saveCustomSwatch = (hex: string) => {
    const norm = normalizeHexColor(hex);
    if (!norm) return;
    if (savedSwatches.includes(norm)) {
      pushToast(`Màu ${norm.toUpperCase()} đã có trong bảng màu riêng của bạn rồi!`, 'info');
      return;
    }
    updateEntertainment((prev) => ({
      ...prev,
      customDreamSwatches: [...(prev.customDreamSwatches || []), norm],
    }));
    pushToast(`Đã lưu ${norm.toUpperCase()} (${getColorNameFromHex(norm)}) vào bảng màu Dream! ✨`, 'sparkle');
  };

  const removeCustomSwatch = (hex: string) => {
    updateEntertainment((prev) => ({
      ...prev,
      customDreamSwatches: (prev.customDreamSwatches || []).filter((s) => s !== hex),
    }));
  };

  const handleConvert = (fromTier: KonpeitoTier, toTier: KonpeitoTier) => {
    const fromIdx = DREAM_TIERS.indexOf(fromTier);
    const toIdx = DREAM_TIERS.indexOf(toTier);
    if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return;

    const fromInfo = getDreamTierDisplayInfo(fromTier, entertainment);
    const toInfo = getDreamTierDisplayInfo(toTier, entertainment);
    const curFrom = balances[fromTier];

    if (toIdx > fromIdx) {
      if (curFrom < 10) {
        pushToast(
          `Cần ít nhất 10 ${fromInfo.displayName} (${KONPEITO_TIER_META[fromTier].shortLabel}) để nâng thành 1 ${toInfo.displayName} (${KONPEITO_TIER_META[toTier].shortLabel}).`,
          'error'
        );
        return;
      }
      updateEntertainment((prev) => {
        const nextBalances = DREAM_TIERS.reduce(
          (acc, t) => {
            acc[t] = getDreamTierBalance(t, prev);
            return acc;
          },
          { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
        );
        nextBalances[fromTier] = Math.max(0, nextBalances[fromTier] - 10);
        nextBalances[toTier] = nextBalances[toTier] + 1;
        return {
          ...prev,
          coins: nextBalances.A,
          konpeitoS: nextBalances.S,
          konpeitoSPlus: nextBalances['S+'],
          dreamBalances: nextBalances,
        };
      });
      pushToast(
        `Nâng cấp thành công: 10 ${fromInfo.displayName} → +1 ${toInfo.displayName} (${KONPEITO_TIER_META[toTier].shortLabel})! ✨`,
        'sparkle'
      );
    } else {
      if (curFrom < 1) {
        pushToast(
          `Cần ít nhất 1 ${fromInfo.displayName} (${KONPEITO_TIER_META[fromTier].shortLabel}) để tách thành 10 ${toInfo.displayName}.`,
          'error'
        );
        return;
      }
      updateEntertainment((prev) => {
        const nextBalances = DREAM_TIERS.reduce(
          (acc, t) => {
            acc[t] = getDreamTierBalance(t, prev);
            return acc;
          },
          { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
        );
        nextBalances[fromTier] = Math.max(0, nextBalances[fromTier] - 1);
        nextBalances[toTier] = nextBalances[toTier] + 10;
        return {
          ...prev,
          coins: nextBalances.A,
          konpeitoS: nextBalances.S,
          konpeitoSPlus: nextBalances['S+'],
          dreamBalances: nextBalances,
        };
      });
      pushToast(
        `Quy đổi thành công: 1 ${fromInfo.displayName} → +10 ${toInfo.displayName} (${KONPEITO_TIER_META[toTier].shortLabel})! ✨`,
        'sparkle'
      );
    }
    bakeryAudio.playChime(1174.66);
  };

  const handleOwnerAddDream = (tier: KonpeitoTier, rawAmount: number) => {
    if (!requireAdmin('cộng Dream tự do cho riêng Chủ Tiệm')) return;
    const amount = Math.floor(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      pushToast('Vui lòng nhập số lượng Dream lớn hơn 0.', 'error');
      return;
    }
    const capped = Math.min(amount, 999_999_999);
    const tierInfo = getDreamTierDisplayInfo(tier, entertainment);

    updateEntertainment((prev) => {
      const nextBalances = DREAM_TIERS.reduce(
        (acc, t) => {
          acc[t] = getDreamTierBalance(t, prev);
          return acc;
        },
        { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
      );
      nextBalances[tier] = nextBalances[tier] + capped;
      return {
        ...prev,
        coins: nextBalances.A,
        konpeitoS: nextBalances.S,
        konpeitoSPlus: nextBalances['S+'],
        dreamBalances: nextBalances,
      };
    });

    bakeryAudio.playChime(1318.51);
    pushToast(
      `👑 Đặc quyền Chủ Tiệm: Đã cộng +${capped.toLocaleString('vi-VN')} ${tierInfo.displayName} (${KONPEITO_TIER_META[tier].shortLabel})! ✨`,
      'sparkle'
    );
  };

  const candyBalances: Record<CandyTier, number> = {
    F: getCandyTierBalance('F', entertainment),
    E: getCandyTierBalance('E', entertainment),
    D: getCandyTierBalance('D', entertainment),
    C: getCandyTierBalance('C', entertainment),
    B: getCandyTierBalance('B', entertainment),
    A: getCandyTierBalance('A', entertainment),
    S: getCandyTierBalance('S', entertainment),
    'S+': getCandyTierBalance('S+', entertainment),
  };
  const totalCandyBalance = getTotalCandyCount(entertainment);
  const candyMeta = CANDY_TIER_META[selectedCandyTab];
  const candyInfo = getCandyTierDisplayInfo(selectedCandyTab, entertainment);
  const candyHex = candyInfo.hex;
  const candyHsl = hexToHsl(candyHex);
  const candySwatches =
    entertainment.customCandySwatches || entertainment.secondaryHeartSwatches || [];

  const handleSelectCandyTab = (tier: CandyTier) => {
    setCurrencyKind('candy');
    setSelectedCandyTab(tier);
    setCandyHexDraft('');
    setCandyNameDraft('');
    updateEntertainment((prev) => ({
      ...prev,
      activeCandyTier: tier,
    }));
  };

  const applyCandyTierColor = (tier: CandyTier, rawHex: string, silent = false) => {
    const norm = normalizeHexColor(rawHex);
    if (!norm) return;
    const newColorName = getCandyColorNameFromHex(norm, tier);

    updateEntertainment((prev) => {
      const nextCustomNames = { ...(prev.customCandyNames || {}) };
      if (autoSyncCandyNameByColor) {
        delete nextCustomNames[tier];
      }
      const nextTierColors: Partial<Record<CandyTier, string>> = {
        ...(prev.candyTierColors || {}),
        [tier]: norm,
      };
      return {
        ...prev,
        candyTierColors: nextTierColors,
        secondaryHeartColor: tier === selectedCandyTab ? norm : prev.secondaryHeartColor,
        customCandyNames: nextCustomNames,
      };
    });

    if (!silent) {
      bakeryAudio.playChime(1046.5);
      pushToast(
        `Đã đổi Candy ${CANDY_TIER_META[tier].shortLabel} thành "Candy ${newColorName}" (${norm.toUpperCase()})! 🍬`,
        'sparkle'
      );
    }
  };

  const handleSaveCandyCustomName = () => {
    const clean = candyNameDraft.trim().slice(0, 42);
    updateEntertainment((prev) => {
      const next = { ...(prev.customCandyNames || {}) };
      if (!clean) {
        delete next[selectedCandyTab];
      } else {
        next[selectedCandyTab] = clean;
      }
      return { ...prev, customCandyNames: next };
    });
    setCandyNameDraft('');
    if (clean) {
      pushToast(`Đã đổi tên Candy ${candyMeta.shortLabel} thành "${clean}"! ✨`, 'sparkle');
    } else {
      pushToast(`Đã đồng bộ lại tên Candy ${candyMeta.shortLabel} tự động theo màu sắc! 🎨`, 'info');
    }
  };

  const handleResetCandyNameToColor = (tier: CandyTier) => {
    updateEntertainment((prev) => {
      const next = { ...(prev.customCandyNames || {}) };
      delete next[tier];
      return { ...prev, customCandyNames: next };
    });
    setCandyNameDraft('');
    setAutoSyncCandyNameByColor(true);
    pushToast(`Tên Candy ${CANDY_TIER_META[tier].shortLabel} sẽ tự động cập nhật theo màu sắc! 🎨`, 'info');
  };

  const saveCandySwatch = (rawHex: string) => {
    const norm = normalizeHexColor(rawHex);
    if (!norm) return;
    if (candySwatches.includes(norm)) {
      pushToast(`Màu ${norm.toUpperCase()} đã có trong bảng màu Candy rồi!`, 'info');
      return;
    }
    const label = getCandyColorNameFromHex(norm);
    updateEntertainment((prev) => ({
      ...prev,
      customCandySwatches: [...(prev.customCandySwatches || prev.secondaryHeartSwatches || []), norm],
    }));
    pushToast(`Đã lưu ${norm.toUpperCase()} (${label}) vào bảng màu Candy! 🍬`, 'sparkle');
  };

  const removeCandySwatch = (hex: string) => {
    updateEntertainment((prev) => ({
      ...prev,
      customCandySwatches: (prev.customCandySwatches || prev.secondaryHeartSwatches || []).filter(
        (s) => s !== hex
      ),
    }));
  };

  const handleConvertCandyTier = (fromTier: CandyTier, toTier: CandyTier) => {
    const fromIdx = CANDY_TIERS.indexOf(fromTier);
    const toIdx = CANDY_TIERS.indexOf(toTier);
    if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return;

    const fromInfo = getCandyTierDisplayInfo(fromTier, entertainment);
    const toInfo = getCandyTierDisplayInfo(toTier, entertainment);
    const curFrom = candyBalances[fromTier];

    if (toIdx > fromIdx) {
      if (curFrom < 10) {
        pushToast(
          `Cần ít nhất 10 ${fromInfo.displayName} (${CANDY_TIER_META[fromTier].shortLabel}) để nâng thành 1 ${toInfo.displayName} (${CANDY_TIER_META[toTier].shortLabel}).`,
          'error'
        );
        return;
      }
      updateEntertainment((prev) => {
        const nextF =
          fromTier === 'F'
            ? getCandyTierBalance('F', prev) - 10
            : toTier === 'F'
              ? getCandyTierBalance('F', prev) + 1
              : getCandyTierBalance('F', prev);
        return {
          ...prev,
          secondaryHeartCoins: nextF,
          candyBalances: {
            ...DEFAULT_CANDY_BALANCES,
            ...(prev.candyBalances || {}),
            [fromTier]: getCandyTierBalance(fromTier, prev) - 10,
            [toTier]: getCandyTierBalance(toTier, prev) + 1,
          },
        };
      });
      pushToast(
        `Nâng cấp thành công: 10 ${fromInfo.displayName} → +1 ${toInfo.displayName} (${CANDY_TIER_META[toTier].shortLabel})! ✨`,
        'sparkle'
      );
    } else {
      if (curFrom < 1) {
        pushToast(
          `Cần ít nhất 1 ${fromInfo.displayName} (${CANDY_TIER_META[fromTier].shortLabel}) để tách thành 10 ${toInfo.displayName}.`,
          'error'
        );
        return;
      }
      updateEntertainment((prev) => {
        const nextF =
          toTier === 'F'
            ? getCandyTierBalance('F', prev) + 10
            : getCandyTierBalance('F', prev);
        return {
          ...prev,
          secondaryHeartCoins: nextF,
          candyBalances: {
            ...DEFAULT_CANDY_BALANCES,
            ...(prev.candyBalances || {}),
            [fromTier]: getCandyTierBalance(fromTier, prev) - 1,
            [toTier]: getCandyTierBalance(toTier, prev) + 10,
          },
        };
      });
      pushToast(
        `Quy đổi thành công: 1 ${fromInfo.displayName} → +10 ${toInfo.displayName} (${CANDY_TIER_META[toTier].shortLabel})! ✨`,
        'sparkle'
      );
    }
    bakeryAudio.playChime(1174.66);
  };

  const handleConvertCandyWithDream = (direction: 'toCandy' | 'toDream') => {
    const infoF = getCandyTierDisplayInfo('F', entertainment);
    if (direction === 'toCandy') {
      if (balances.A < 50) {
        pushToast(`Cần ít nhất 50 ${infoA.displayName} để đổi +5 ${infoF.displayName} (Rank F).`, 'error');
        return;
      }
      updateEntertainment((prev) => {
        const nextF = getCandyTierBalance('F', prev) + 5;
        const nextDreamA = Math.max(0, getDreamTierBalance('A', prev) - 50);
        return {
          ...prev,
          coins: nextDreamA,
          dreamBalances: {
            ...DEFAULT_DREAM_BALANCES,
            ...(prev.dreamBalances || {}),
            A: nextDreamA,
          },
          secondaryHeartCoins: nextF,
          candyBalances: {
            ...DEFAULT_CANDY_BALANCES,
            ...(prev.candyBalances || {}),
            F: nextF,
          },
        };
      });
      pushToast(`Quy đổi 50 ${infoA.displayName} → +5 ${infoF.displayName} (Rank F)! 🍬`, 'sparkle');
    } else {
      if (candyBalances.F < 5) {
        pushToast(`Cần ít nhất 5 ${infoF.displayName} (Rank F) để đổi về +50 ${infoA.displayName}.`, 'error');
        return;
      }
      updateEntertainment((prev) => {
        const nextF = getCandyTierBalance('F', prev) - 5;
        const nextDreamA = getDreamTierBalance('A', prev) + 50;
        return {
          ...prev,
          coins: nextDreamA,
          dreamBalances: {
            ...DEFAULT_DREAM_BALANCES,
            ...(prev.dreamBalances || {}),
            A: nextDreamA,
          },
          secondaryHeartCoins: nextF,
          candyBalances: {
            ...DEFAULT_CANDY_BALANCES,
            ...(prev.candyBalances || {}),
            F: nextF,
          },
        };
      });
      pushToast(`Quy đổi 5 ${infoF.displayName} (Rank F) → +50 ${infoA.displayName}! ✨`, 'sparkle');
    }
    bakeryAudio.playChime(1174.66);
  };

  const handleOwnerAddCandy = (tier: CandyTier, rawAmount: number) => {
    if (!requireAdmin('cộng Candy tự do cho riêng Chủ Tiệm')) return;
    const amount = Math.floor(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      pushToast('Vui lòng nhập số lượng Candy lớn hơn 0.', 'error');
      return;
    }
    const capped = Math.min(amount, 999_999_999);
    const tierInfo = getCandyTierDisplayInfo(tier, entertainment);

    updateEntertainment((prev) => {
      const nextVal = getCandyTierBalance(tier, prev) + capped;
      return {
        ...prev,
        secondaryHeartCoins: tier === 'F' ? nextVal : prev.secondaryHeartCoins,
        candyBalances: {
          ...DEFAULT_CANDY_BALANCES,
          ...(prev.candyBalances || {}),
          [tier]: nextVal,
        },
      };
    });

    bakeryAudio.playChime(1318.51);
    pushToast(
      `👑 Đặc quyền Chủ Tiệm: Đã cộng +${capped.toLocaleString('vi-VN')} ${tierInfo.displayName} (${CANDY_TIER_META[tier].shortLabel})! ✨`,
      'sparkle'
    );
  };

  const starBalances: Record<StarTier, number> = {
    F: getStarTierBalance('F', entertainment),
    E: getStarTierBalance('E', entertainment),
    D: getStarTierBalance('D', entertainment),
    C: getStarTierBalance('C', entertainment),
    B: getStarTierBalance('B', entertainment),
    A: getStarTierBalance('A', entertainment),
    S: getStarTierBalance('S', entertainment),
    'S+': getStarTierBalance('S+', entertainment),
  };
  const totalStarBalance = getTotalStarCount(entertainment);
  const starMeta = STAR_TIER_META[selectedStarTab];
  const starInfo = getStarTierDisplayInfo(selectedStarTab, entertainment);
  const starHex = starInfo.hex;
  const starHsl = hexToHsl(starHex);
  const starSwatches = entertainment.customStarSwatches || [];

  const handleSelectStarTab = (tier: StarTier) => {
    setCurrencyKind('star');
    setSelectedStarTab(tier);
    setStarHexDraft('');
    setStarNameDraft('');
    updateEntertainment((prev) => ({
      ...prev,
      activeStarTier: tier,
    }));
  };

  const applyStarTierColor = (tier: StarTier, rawHex: string, silent = false) => {
    const norm = normalizeHexColor(rawHex);
    if (!norm) return;
    const newColorName = getStarColorNameFromHex(norm, tier);

    updateEntertainment((prev) => {
      const nextCustomNames = { ...(prev.customStarNames || {}) };
      if (autoSyncStarNameByColor) {
        delete nextCustomNames[tier];
      }
      const nextTierColors: Partial<Record<StarTier, string>> = {
        ...(prev.starTierColors || {}),
        [tier]: norm,
      };
      return {
        ...prev,
        starTierColors: nextTierColors,
        customStarNames: nextCustomNames,
      };
    });

    if (!silent) {
      bakeryAudio.playChime(1046.5);
      pushToast(
        `Đã đổi Star ${STAR_TIER_META[tier].shortLabel} thành "Star ${newColorName}" (${norm.toUpperCase()})! ⭐`,
        'sparkle'
      );
    }
  };

  const handleSaveStarCustomName = () => {
    const clean = starNameDraft.trim().slice(0, 42);
    updateEntertainment((prev) => {
      const next = { ...(prev.customStarNames || {}) };
      if (!clean) {
        delete next[selectedStarTab];
      } else {
        next[selectedStarTab] = clean;
      }
      return { ...prev, customStarNames: next };
    });
    setStarNameDraft('');
    if (clean) {
      pushToast(`Đã đổi tên Star ${starMeta.shortLabel} thành "${clean}"! ✨`, 'sparkle');
    } else {
      pushToast(`Đã đồng bộ lại tên Star ${starMeta.shortLabel} tự động theo màu sắc! 🎨`, 'info');
    }
  };

  const handleResetStarNameToColor = (tier: StarTier) => {
    updateEntertainment((prev) => {
      const next = { ...(prev.customStarNames || {}) };
      delete next[tier];
      return { ...prev, customStarNames: next };
    });
    setStarNameDraft('');
    setAutoSyncStarNameByColor(true);
    pushToast(`Tên Star ${STAR_TIER_META[tier].shortLabel} sẽ tự động cập nhật theo màu sắc! 🎨`, 'info');
  };

  const saveStarSwatch = (rawHex: string) => {
    const norm = normalizeHexColor(rawHex);
    if (!norm) return;
    if (starSwatches.includes(norm)) {
      pushToast(`Màu ${norm.toUpperCase()} đã có trong bảng màu Star rồi!`, 'info');
      return;
    }
    const label = getStarColorNameFromHex(norm);
    updateEntertainment((prev) => ({
      ...prev,
      customStarSwatches: [...(prev.customStarSwatches || []), norm],
    }));
    pushToast(`Đã lưu ${norm.toUpperCase()} (${label}) vào bảng màu Star! ⭐`, 'sparkle');
  };

  const removeStarSwatch = (hex: string) => {
    updateEntertainment((prev) => ({
      ...prev,
      customStarSwatches: (prev.customStarSwatches || []).filter((s) => s !== hex),
    }));
  };

  const handleConvertStarTier = (fromTier: StarTier, toTier: StarTier) => {
    const fromIdx = STAR_TIERS.indexOf(fromTier);
    const toIdx = STAR_TIERS.indexOf(toTier);
    if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return;

    const fromInfo = getStarTierDisplayInfo(fromTier, entertainment);
    const toInfo = getStarTierDisplayInfo(toTier, entertainment);
    const curFrom = starBalances[fromTier];

    if (toIdx > fromIdx) {
      if (curFrom < 10) {
        pushToast(
          `Cần ít nhất 10 ${fromInfo.displayName} (${STAR_TIER_META[fromTier].shortLabel}) để nâng thành 1 ${toInfo.displayName} (${STAR_TIER_META[toTier].shortLabel}).`,
          'error'
        );
        return;
      }
      updateEntertainment((prev) => ({
        ...prev,
        starBalances: {
          ...DEFAULT_STAR_BALANCES,
          ...(prev.starBalances || {}),
          [fromTier]: getStarTierBalance(fromTier, prev) - 10,
          [toTier]: getStarTierBalance(toTier, prev) + 1,
        },
      }));
      pushToast(
        `Nâng cấp thành công: 10 ${fromInfo.displayName} → +1 ${toInfo.displayName} (${STAR_TIER_META[toTier].shortLabel})! ✨`,
        'sparkle'
      );
    } else {
      if (curFrom < 1) {
        pushToast(
          `Cần ít nhất 1 ${fromInfo.displayName} (${STAR_TIER_META[fromTier].shortLabel}) để tách thành 10 ${toInfo.displayName}.`,
          'error'
        );
        return;
      }
      updateEntertainment((prev) => ({
        ...prev,
        starBalances: {
          ...DEFAULT_STAR_BALANCES,
          ...(prev.starBalances || {}),
          [fromTier]: getStarTierBalance(fromTier, prev) - 1,
          [toTier]: getStarTierBalance(toTier, prev) + 10,
        },
      }));
      pushToast(
        `Quy đổi thành công: 1 ${fromInfo.displayName} → +10 ${toInfo.displayName} (${STAR_TIER_META[toTier].shortLabel})! ✨`,
        'sparkle'
      );
    }
    bakeryAudio.playChime(1174.66);
  };

  const handleConvertStarWithDream = (direction: 'toStar' | 'toDream') => {
    const infoF = getStarTierDisplayInfo('F', entertainment);
    if (direction === 'toStar') {
      if (balances.A < 50) {
        pushToast(`Cần ít nhất 50 ${infoA.displayName} để đổi +5 ${infoF.displayName} (Rank F).`, 'error');
        return;
      }
      updateEntertainment((prev) => {
        const nextDreamA = Math.max(0, getDreamTierBalance('A', prev) - 50);
        return {
          ...prev,
          coins: nextDreamA,
          dreamBalances: {
            ...DEFAULT_DREAM_BALANCES,
            ...(prev.dreamBalances || {}),
            A: nextDreamA,
          },
          starBalances: {
            ...DEFAULT_STAR_BALANCES,
            ...(prev.starBalances || {}),
            F: getStarTierBalance('F', prev) + 5,
          },
        };
      });
      pushToast(`Quy đổi 50 ${infoA.displayName} → +5 ${infoF.displayName} (Rank F)! ⭐`, 'sparkle');
    } else {
      if (starBalances.F < 5) {
        pushToast(`Cần ít nhất 5 ${infoF.displayName} (Rank F) để đổi về +50 ${infoA.displayName}.`, 'error');
        return;
      }
      updateEntertainment((prev) => {
        const nextDreamA = getDreamTierBalance('A', prev) + 50;
        return {
          ...prev,
          coins: nextDreamA,
          dreamBalances: {
            ...DEFAULT_DREAM_BALANCES,
            ...(prev.dreamBalances || {}),
            A: nextDreamA,
          },
          starBalances: {
            ...DEFAULT_STAR_BALANCES,
            ...(prev.starBalances || {}),
            F: getStarTierBalance('F', prev) - 5,
          },
        };
      });
      pushToast(`Quy đổi 5 ${infoF.displayName} (Rank F) → +50 ${infoA.displayName}! ✨`, 'sparkle');
    }
    bakeryAudio.playChime(1174.66);
  };

  const handleConvertCandyWithStar = (direction: 'candyToStar' | 'starToCandy') => {
    const candyF = getCandyTierDisplayInfo('F', entertainment);
    const starF = getStarTierDisplayInfo('F', entertainment);
    if (direction === 'candyToStar') {
      if (candyBalances.F < 5) {
        pushToast(`Cần ít nhất 5 ${candyF.displayName} (Rank F) để đổi +5 ${starF.displayName} (Rank F).`, 'error');
        return;
      }
      updateEntertainment((prev) => {
        const nextCandyF = getCandyTierBalance('F', prev) - 5;
        const nextStarF = getStarTierBalance('F', prev) + 5;
        return {
          ...prev,
          secondaryHeartCoins: nextCandyF,
          candyBalances: {
            ...DEFAULT_CANDY_BALANCES,
            ...(prev.candyBalances || {}),
            F: nextCandyF,
          },
          starBalances: {
            ...DEFAULT_STAR_BALANCES,
            ...(prev.starBalances || {}),
            F: nextStarF,
          },
        };
      });
      pushToast(`Quy đổi 5 Candy Rank F → +5 Star Rank F! ⭐`, 'sparkle');
    } else {
      if (starBalances.F < 5) {
        pushToast(`Cần ít nhất 5 ${starF.displayName} (Rank F) để đổi +5 ${candyF.displayName} (Rank F).`, 'error');
        return;
      }
      updateEntertainment((prev) => {
        const nextStarF = getStarTierBalance('F', prev) - 5;
        const nextCandyF = getCandyTierBalance('F', prev) + 5;
        return {
          ...prev,
          secondaryHeartCoins: nextCandyF,
          candyBalances: {
            ...DEFAULT_CANDY_BALANCES,
            ...(prev.candyBalances || {}),
            F: nextCandyF,
          },
          starBalances: {
            ...DEFAULT_STAR_BALANCES,
            ...(prev.starBalances || {}),
            F: nextStarF,
          },
        };
      });
      pushToast(`Quy đổi 5 Star Rank F → +5 Candy Rank F! 🍬`, 'sparkle');
    }
    bakeryAudio.playChime(1174.66);
  };

  const handleOwnerAddStar = (tier: StarTier, rawAmount: number) => {
    if (!requireAdmin('cộng Star tự do cho riêng Chủ Tiệm')) return;
    const amount = Math.floor(rawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      pushToast('Vui lòng nhập số lượng Star lớn hơn 0.', 'error');
      return;
    }
    const capped = Math.min(amount, 999_999_999);
    const tierInfo = getStarTierDisplayInfo(tier, entertainment);

    updateEntertainment((prev) => ({
      ...prev,
      starBalances: {
        ...DEFAULT_STAR_BALANCES,
        ...(prev.starBalances || {}),
        [tier]: getStarTierBalance(tier, prev) + capped,
      },
    }));

    bakeryAudio.playChime(1318.51);
    pushToast(
      `👑 Đặc quyền Chủ Tiệm: Đã cộng +${capped.toLocaleString('vi-VN')} ${tierInfo.displayName} (${STAR_TIER_META[tier].shortLabel})! ✨`,
      'sparkle'
    );
  };

  return (
    <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display font-bold text-lg sm:text-xl">
            🏦 Dream Bakery Bank
          </h2>
          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
            {currencyKind === 'primary'
              ? `Tiền Chính (Dream · F → UR): ${currentInfo.displayName} (${meta.shortLabel}) · Tổng ${totalDreamBalance.toLocaleString('vi-VN')} Dream`
              : currencyKind === 'candy'
                ? `Tiền Phụ (Candy · F → S+): ${candyInfo.displayName} (${candyMeta.shortLabel}) · Tổng ${totalCandyBalance.toLocaleString('vi-VN')} Candy`
                : `Tiền Phụ (Star · F → S+): ${starInfo.displayName} (${starMeta.shortLabel}) · Tổng ${totalStarBalance.toLocaleString('vi-VN')} Star`}
          </p>
        </div>

        {/* Horizontal scrollable balance summary strip strictly separated by active currency tab */}
        {currencyKind === 'primary' ? (
          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-0.5">
            {DREAM_TIERS.map((t) => {
              const m = KONPEITO_TIER_META[t];
              const info = getDreamTierDisplayInfo(t, entertainment);
              const isSelected = selectedTab === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectTab(t)}
                  style={{ borderColor: info.hex }}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1.5 rounded-full text-xs font-mono-num font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    isSelected
                      ? 'ring-2 ring-rose-300 shadow-xs bg-white dark:bg-zinc-900'
                      : 'bg-white/80 dark:bg-black/25 hover:bg-white dark:hover:bg-zinc-900/70'
                  }`}
                  title={`${info.displayName} (${m.shortLabel})`}
                >
                  <KonpeitoIcon size="xs" tier={t} />
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: info.hex }}
                  />
                  <span>
                    {m.shortLabel} ({info.colorName}):
                  </span>
                  <span style={{ color: info.hex }}>{balances[t].toLocaleString('vi-VN')}</span>
                </button>
              );
            })}
          </div>
        ) : currencyKind === 'candy' ? (
          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-0.5">
            {CANDY_TIERS.map((t) => {
              const m = CANDY_TIER_META[t];
              const info = getCandyTierDisplayInfo(t, entertainment);
              const isSelected = selectedCandyTab === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectCandyTab(t)}
                  style={{ borderColor: info.hex }}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1.5 rounded-full text-xs font-mono-num font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    isSelected
                      ? 'ring-2 ring-rose-300 shadow-xs bg-white dark:bg-zinc-900'
                      : 'bg-white/80 dark:bg-black/25 hover:bg-white dark:hover:bg-zinc-900/70'
                  }`}
                  title={`${info.displayName} (${m.shortLabel})`}
                >
                  <CandyIcon size="xs" tier={t} />
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: info.hex }}
                  />
                  <span>
                    {m.shortLabel} ({info.colorName}):
                  </span>
                  <span className="text-[var(--tbgm-text)]">
                    {candyBalances[t].toLocaleString('vi-VN')}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-0.5">
            {STAR_TIERS.map((t) => {
              const m = STAR_TIER_META[t];
              const info = getStarTierDisplayInfo(t, entertainment);
              const isSelected = selectedStarTab === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectStarTab(t)}
                  style={{ borderColor: info.hex }}
                  className={`shrink-0 whitespace-nowrap px-2.5 py-1.5 rounded-full text-xs font-mono-num font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    isSelected
                      ? 'ring-2 ring-rose-300 shadow-xs bg-white dark:bg-zinc-900'
                      : 'bg-white/80 dark:bg-black/25 hover:bg-white dark:hover:bg-zinc-900/70'
                  }`}
                  title={`${info.displayName} (${m.shortLabel})`}
                >
                  <StarIcon size="xs" tier={t} />
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: info.hex }}
                  />
                  <span>
                    {m.shortLabel} ({info.colorName}):
                  </span>
                  <span className="text-[var(--tbgm-text)]">
                    {starBalances[t].toLocaleString('vi-VN')}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3 SEPARATE TOP-LEVEL CURRENCY CATEGORY TABS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-rose-50/85 dark:bg-black/35 border border-[var(--tbgm-border)]">
        <button
          type="button"
          onClick={() => setCurrencyKind('primary')}
          style={currencyKind === 'primary' ? { borderColor: currentHex, color: currentHex } : undefined}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            currencyKind === 'primary'
              ? 'bg-white dark:bg-zinc-900 shadow-sm border'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
          }`}
        >
          <KonpeitoIcon size="sm" tier={selectedTab} />
          <span className="truncate">Tiền Chính · Dream (F → UR)</span>
        </button>
        <button
          type="button"
          onClick={() => setCurrencyKind('candy')}
          style={currencyKind === 'candy' ? { borderColor: candyHex } : undefined}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            currencyKind === 'candy'
              ? 'bg-white dark:bg-zinc-900 shadow-sm border text-[var(--tbgm-text)]'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
          }`}
        >
          <CandyIcon size="sm" tier={selectedCandyTab} />
          <span className="truncate">Tiền Phụ · Candy (F → S+)</span>
        </button>
        <button
          type="button"
          onClick={() => setCurrencyKind('star')}
          style={currencyKind === 'star' ? { borderColor: starHex } : undefined}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            currencyKind === 'star'
              ? 'bg-white dark:bg-zinc-900 shadow-sm border text-[var(--tbgm-text)]'
              : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
          }`}
        >
          <StarIcon size="sm" tier={selectedStarTab} />
          <span className="truncate">Tiền Phụ · Star (F → S+)</span>
        </button>
      </div>

      {currencyKind === 'primary' ? (
        <>
          {/* 17 Separate Dream Rank Tabs F → SSS (Horizontal Scrollable Row, matching Candy & Star) */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-rose-50/80 dark:bg-black/30 border border-[var(--tbgm-border)] overflow-x-auto">
            {DREAM_TIERS.map((t) => {
              const m = KONPEITO_TIER_META[t];
              const isActive = selectedTab === t;
              const info = getDreamTierDisplayInfo(t, entertainment);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectTab(t)}
                  style={isActive ? { borderColor: info.hex, color: info.hex } : undefined}
                  className={`shrink-0 whitespace-nowrap py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    isActive
                      ? 'bg-white dark:bg-zinc-900 shadow-sm border'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  <KonpeitoIcon size="sm" tier={t} />
                  <span>
                    {m.shortLabel} · {info.displayName} ({balances[t].toLocaleString('vi-VN')})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Rank Details + Unlimited Color Palette + Live Name Editor + Tier Conversion */}
      <div
        className="rounded-3xl p-4 sm:p-5 bg-white/80 dark:bg-black/25 border-2 space-y-5 transition-colors"
        style={{ borderColor: currentHex }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-24 h-24 rounded-2xl border-2 bg-white/95 dark:bg-zinc-900/90 flex items-center justify-center p-2 shrink-0 shadow-xs transition-colors"
              style={{ borderColor: currentHex }}
            >
              <KonpeitoIcon size="2xl" tier={selectedTab} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="text-[11px] font-black px-2.5 py-0.5 rounded-full border"
                  style={{
                    borderColor: currentHex,
                    color: currentHex,
                    backgroundColor: `${currentHex}18`,
                  }}
                >
                  Rank {selectedTab}
                </span>
                <span
                  className="text-xs font-bold inline-flex items-center gap-1.5"
                  style={{ color: currentHex }}
                >
                  <span
                    className="w-3 h-3 rounded-full inline-block border border-black/15"
                    style={{ backgroundColor: currentHex }}
                  />
                  {currentInfo.colorName} ({currentHex.toUpperCase()})
                </span>
              </div>
              <h3 className="font-display font-bold text-base sm:text-lg mt-1" style={{ color: currentHex }}>
                {currentInfo.fullTitle}
              </h3>
              <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">{meta.subtitle}</p>
            </div>
          </div>

          <div className="rounded-2xl px-5 py-3 bg-rose-50/75 dark:bg-rose-950/35 border border-[var(--tbgm-border)] text-left md:text-right shrink-0">
            <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
              Số dư {currentInfo.displayName} ({meta.shortLabel})
            </div>
            <div
              className="font-mono-num font-black text-2xl flex items-center md:justify-end gap-2 mt-0.5"
              style={{ color: currentHex }}
            >
              <KonpeitoIcon size="md" tier={selectedTab} />
              <span>{balances[selectedTab].toLocaleString('vi-VN')}</span>
            </div>
          </div>
        </div>

        {/* UNLIMITED COLOR PALETTE + SAVED PALETTE (2 TABS) */}
        <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs font-bold flex items-center gap-1.5">
              <Palette className="w-4 h-4" style={{ color: currentHex }} />
              <span>Tùy Chỉnh Màu & Tên ({meta.shortLabel}):</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAutoSyncNameByColor(true);
                applyTierColor(selectedTab, meta.defaultHex);
              }}
              className="text-[11px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Về màu gốc
            </button>
          </div>

          {/* 2-Tab Switcher: Tab 1 = Bảng Màu Tự Do, Tab 2 = Bảng Màu Riêng Đã Lưu */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-rose-50/75 dark:bg-black/30 border border-[var(--tbgm-border)]">
            <button
              type="button"
              onClick={() => setColorSubTab('picker')}
              style={colorSubTab === 'picker' ? { borderColor: currentHex, color: currentHex } : undefined}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                colorSubTab === 'picker'
                  ? 'bg-white dark:bg-zinc-900 shadow-xs border'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Palette className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Bảng màu tự do</span>
            </button>
            <button
              type="button"
              onClick={() => setColorSubTab('saved')}
              style={colorSubTab === 'saved' ? { borderColor: currentHex, color: currentHex } : undefined}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                colorSubTab === 'saved'
                  ? 'bg-white dark:bg-zinc-900 shadow-xs border'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: currentHex }}
              />
              <span className="truncate">Màu đã lưu ({savedSwatches.length})</span>
            </button>
          </div>

          {colorSubTab === 'picker' ? (
            <div className="space-y-2.5">
              {/* Native Full-Spectrum Picker + HEX Input + Save + Hue Slider */}
              <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-rose-50/65 dark:bg-zinc-900/60 border border-[var(--tbgm-border)]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-bold shrink-0">
                  <input
                    type="color"
                    value={currentHex}
                    onChange={(e) => applyTierColor(selectedTab, e.target.value, true)}
                    aria-label={`Chọn màu tự do cho ${currentInfo.displayName}`}
                    className="w-9 h-8 rounded-lg border border-[var(--tbgm-border)] bg-transparent cursor-pointer p-0.5"
                  />
                  <span>Chọn màu</span>
                </label>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={hexDraft || currentHex}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHexDraft(val);
                      if (normalizeHexColor(val)) {
                        applyTierColor(selectedTab, val, true);
                      }
                    }}
                    onBlur={() => setHexDraft('')}
                    placeholder="#FF69B4"
                    maxLength={7}
                    className="w-20 h-8 px-2 rounded-lg border border-[var(--tbgm-border)] bg-white dark:bg-black/40 text-[11px] font-mono-num font-bold uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => saveCustomSwatch(currentHex)}
                    className="h-8 px-2.5 rounded-lg text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Lưu màu</span>
                  </button>
                </div>

                {/* Full-spectrum Hue Slider (0..360) */}
                <div className="flex-1 min-w-[160px] space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[var(--tbgm-muted)]">
                    <span>Phổ màu 360°</span>
                    <span className="font-mono-num truncate" style={{ color: currentHex }}>
                      {currentHsl.h}° · {currentInfo.colorName}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={359}
                    value={currentHsl.h}
                    onChange={(e) => {
                      const nextHue = Number(e.target.value);
                      const nextHex = hslToHex(nextHue, Math.max(68, currentHsl.s || 82), 54);
                      applyTierColor(selectedTab, nextHex, true);
                    }}
                    aria-label="Thanh chọn sắc độ màu không giới hạn"
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{
                      background:
                        'linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
                    }}
                  />
                </div>
              </div>

              {/* Custom Free Rename Bar + Auto-Sync Toggle (Compact) */}
              <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-2xl bg-white/80 dark:bg-zinc-900/45 border border-[var(--tbgm-border)]">
                <PenLine className="w-3.5 h-3.5 shrink-0" style={{ color: currentHex }} />
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  placeholder={`Tên Dream: ${currentInfo.displayName}`}
                  maxLength={42}
                  className="flex-1 min-w-[140px] h-8 px-2.5 rounded-lg border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={handleSaveCustomName}
                  className="h-8 px-3 rounded-lg text-[11px] font-bold bakery-btn-primary cursor-pointer shrink-0"
                >
                  Đổi tên
                </button>
                {currentInfo.isCustomNamed && (
                  <button
                    type="button"
                    onClick={() => handleResetNameToColor(selectedTab)}
                    className="h-8 px-2.5 rounded-lg text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer shrink-0"
                  >
                    Theo màu
                  </button>
                )}
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--tbgm-muted)] cursor-pointer w-full sm:w-auto sm:ml-auto">
                  <input
                    type="checkbox"
                    checked={autoSyncNameByColor}
                    onChange={(e) => setAutoSyncNameByColor(e.target.checked)}
                    className="rounded accent-rose-500"
                  />
                  <span>Tự đổi tên liên tục khi đổi màu</span>
                </label>
              </div>

              {/* Quick Spectrum Dots — Compact Horizontal Row */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {QUICK_UNLIMITED_PRESETS.map((hex) => {
                  const active = currentHex === hex.toLowerCase();
                  const label = getColorNameFromHex(hex, selectedTab);
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => applyTierColor(selectedTab, hex)}
                      title={`${label} (${hex.toUpperCase()})`}
                      className={`w-6 h-6 shrink-0 rounded-full border-2 transition-transform cursor-pointer ${
                        active ? 'scale-115 ring-2 ring-offset-1 ring-rose-400 border-white' : 'border-white/80 hover:scale-110'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-rose-50/60 dark:bg-zinc-900/55 border border-[var(--tbgm-border)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                  Bảng màu riêng đã lưu ({savedSwatches.length} màu):
                </div>
                <button
                  type="button"
                  onClick={() => saveCustomSwatch(currentHex)}
                  className="h-7 px-2.5 rounded-lg text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>Lưu màu đang chọn</span>
                </button>
              </div>

              {savedSwatches.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-48 overflow-y-auto pr-0.5">
                  {savedSwatches.map((hex) => {
                    const active = currentHex === hex;
                    return (
                      <div
                        key={hex}
                        className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border text-[11px] font-mono-num font-bold min-w-0 ${
                          active
                            ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400'
                            : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => applyTierColor(selectedTab, hex)}
                          className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer"
                          title={`${getColorNameFromHex(hex)} (${hex.toUpperCase()})`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="truncate">{getColorNameFromHex(hex)}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCustomSwatch(hex)}
                          className="opacity-60 hover:opacity-100 cursor-pointer shrink-0"
                          aria-label={`Xóa màu ${hex}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-5 text-center text-xs text-[var(--tbgm-muted)]">
                  Chưa có màu nào trong bảng màu riêng. Hãy chọn màu ở tab 1 hoặc bấm &ldquo;Lưu màu đang chọn&rdquo; nhé!
                </div>
              )}
            </div>
          )}
        </div>

        {/* Dream Rank Conversion (Adjacent F ↔ F+ ↔ ... ↔ SSS, matching Candy & Star) */}
        {(() => {
          const curIdx = DREAM_TIERS.indexOf(selectedTab);
          const prevTier = curIdx > 0 ? DREAM_TIERS[curIdx - 1] : null;
          const nextTier = curIdx < DREAM_TIERS.length - 1 ? DREAM_TIERS[curIdx + 1] : null;
          const prevInfo = prevTier ? getDreamTierDisplayInfo(prevTier, entertainment) : null;
          const nextInfo = nextTier ? getDreamTierDisplayInfo(nextTier, entertainment) : null;

          return (
            <div className="pt-3 border-t border-[var(--tbgm-border)] flex flex-wrap items-center justify-between gap-2.5">
              <div className="text-xs font-bold text-[var(--tbgm-muted)] inline-flex items-center gap-1.5">
                <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                <span>Quy đổi Dream giữa các bậc ({meta.shortLabel}):</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {prevTier && prevInfo && (
                  <button
                    type="button"
                    onClick={() => handleConvert(selectedTab, prevTier)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold border bg-white dark:bg-zinc-900 cursor-pointer hover:opacity-90"
                    style={{ borderColor: prevInfo.hex, color: prevInfo.hex }}
                  >
                    Tách 1 {meta.shortLabel} → +10 {KONPEITO_TIER_META[prevTier].shortLabel}
                  </button>
                )}
                {nextTier && nextInfo && (
                  <button
                    type="button"
                    onClick={() => handleConvert(selectedTab, nextTier)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                  >
                    Nâng 10 {meta.shortLabel} → +1 {KONPEITO_TIER_META[nextTier].shortLabel}
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* OWNER-ONLY FREE ADD DREAM PANEL (Compact 2-column presets, strictly isAdmin === true) */}
        {isAdmin && (
          <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-black inline-flex items-center gap-1.5 tbgm-permanent-black truncate">
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Add Dream Tự Do ({meta.shortLabel})</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 tbgm-permanent-black border border-amber-300 dark:border-amber-700 shrink-0">
                Only Chủ Tiệm
              </span>
            </div>

            <div className="p-2.5 rounded-2xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/60 space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {[100, 1000, 10000, 100000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleOwnerAddDream(selectedTab, preset)}
                    className="h-8 px-2 rounded-xl text-xs font-mono-num font-bold bg-white dark:bg-zinc-900 border hover:border-amber-400 inline-flex items-center justify-center gap-1 cursor-pointer transition-all"
                    style={{ borderColor: currentHex, color: currentHex }}
                  >
                    <KonpeitoIcon size="xs" tier={selectedTab} />
                    <span>+{preset.toLocaleString('vi-VN')}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={999999999}
                  value={addAmountDraft}
                  onChange={(e) => setAddAmountDraft(e.target.value)}
                  placeholder="Số lượng..."
                  aria-label="Số lượng Dream tự do"
                  className="flex-1 min-w-0 h-8 px-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/35 text-xs font-mono-num font-bold"
                />
                <button
                  type="button"
                  onClick={() => handleOwnerAddDream(selectedTab, Number(addAmountDraft))}
                  className="h-8 px-3 rounded-xl text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add {meta.shortLabel}</span>
                </button>
              </div>
            </div>
          </div>
        )}
          </div>
        </>
      ) : currencyKind === 'candy' ? (
        <>
          {/* 8 Separate Candy Rank Tabs F → S+ (Horizontal Scrollable Row, just like Dream) */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-rose-50/80 dark:bg-black/30 border border-[var(--tbgm-border)] overflow-x-auto">
            {CANDY_TIERS.map((t) => {
              const m = CANDY_TIER_META[t];
              const isActive = selectedCandyTab === t;
              const info = getCandyTierDisplayInfo(t, entertainment);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectCandyTab(t)}
                  style={isActive ? { borderColor: info.hex } : undefined}
                  className={`shrink-0 whitespace-nowrap py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    isActive
                      ? 'bg-white dark:bg-zinc-900 shadow-sm border text-[var(--tbgm-text)]'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  <CandyIcon size="sm" tier={t} />
                  <span>
                    {m.shortLabel} · {info.displayName} ({candyBalances[t].toLocaleString('vi-VN')})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Candy Rank Details + Unlimited Pastel/Custom Color Palette + Live Name Editor + Rank Conversion */}
          <div
            className="rounded-3xl p-4 sm:p-5 bg-white/80 dark:bg-black/25 border-2 space-y-5 transition-colors"
            style={{ borderColor: candyHex }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="w-24 h-24 rounded-2xl border-2 bg-white/95 dark:bg-zinc-900/90 flex items-center justify-center p-2 shrink-0 shadow-xs transition-colors"
                  style={{ borderColor: candyHex }}
                >
                  <CandyIcon size="2xl" tier={selectedCandyTab} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="text-[11px] font-black px-2.5 py-0.5 rounded-full border text-zinc-900"
                      style={{
                        borderColor: candyHex,
                        backgroundColor: candyHex,
                      }}
                    >
                      Rank {selectedCandyTab}
                    </span>
                    <span className="text-xs font-bold inline-flex items-center gap-1.5 text-[var(--tbgm-muted)]">
                      <span
                        className="w-3 h-3 rounded-full inline-block border border-black/15"
                        style={{ backgroundColor: candyHex }}
                      />
                      {candyInfo.colorName} ({candyHex.toUpperCase()})
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg mt-1">
                    {candyInfo.fullTitle}
                  </h3>
                  <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">{candyMeta.subtitle}</p>
                </div>
              </div>

              <div
                className="rounded-2xl px-5 py-3 bg-rose-50/75 dark:bg-rose-950/35 border text-left md:text-right shrink-0"
                style={{ borderColor: candyHex }}
              >
                <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                  Số dư {candyInfo.displayName} ({candyMeta.shortLabel})
                </div>
                <div className="font-mono-num font-black text-2xl flex items-center md:justify-end gap-2 mt-0.5">
                  <CandyIcon size="md" tier={selectedCandyTab} />
                  <span>{candyBalances[selectedCandyTab].toLocaleString('vi-VN')}</span>
                </div>
              </div>
            </div>

            {/* UNLIMITED COLOR PALETTE + LIVE RENAME + SAVED SWATCHES (2 SUB-TABS) */}
            <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-[var(--tbgm-primary)]" />
                  <span>Tùy Chỉnh Màu &amp; Tên Candy ({candyMeta.shortLabel}):</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAutoSyncCandyNameByColor(true);
                    applyCandyTierColor(selectedCandyTab, candyMeta.defaultHex);
                  }}
                  className="text-[11px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Về màu Pastel gốc ({candyMeta.colorName})
                </button>
              </div>

              {/* 2 Sub-tabs inside Candy Color Customizer */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-rose-50/75 dark:bg-black/30 border border-[var(--tbgm-border)]">
                <button
                  type="button"
                  onClick={() => setCandyColorSubTab('picker')}
                  style={candyColorSubTab === 'picker' ? { borderColor: candyHex } : undefined}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    candyColorSubTab === 'picker'
                      ? 'bg-white dark:bg-zinc-900 shadow-xs border text-[var(--tbgm-text)]'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5 shrink-0 text-[var(--tbgm-primary)]" />
                  <span className="truncate">Bảng màu tự do</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCandyColorSubTab('saved')}
                  style={candyColorSubTab === 'saved' ? { borderColor: candyHex } : undefined}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    candyColorSubTab === 'saved'
                      ? 'bg-white dark:bg-zinc-900 shadow-xs border text-[var(--tbgm-text)]'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: candyHex }}
                  />
                  <span className="truncate">Màu đã lưu ({candySwatches.length})</span>
                </button>
              </div>

              {candyColorSubTab === 'picker' ? (
                <div className="space-y-2.5">
                  {/* Native Full-Spectrum Picker + HEX Input + Save + Hue Slider */}
                  <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-rose-50/65 dark:bg-zinc-900/60 border border-[var(--tbgm-border)]">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-bold shrink-0">
                      <input
                        type="color"
                        value={candyHex}
                        onChange={(e) => applyCandyTierColor(selectedCandyTab, e.target.value, true)}
                        aria-label={`Chọn màu tự do cho ${candyInfo.displayName}`}
                        className="w-9 h-8 rounded-lg border border-[var(--tbgm-border)] bg-transparent cursor-pointer p-0.5"
                      />
                      <span>Chọn màu</span>
                    </label>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={candyHexDraft || candyHex}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCandyHexDraft(val);
                          if (normalizeHexColor(val)) {
                            applyCandyTierColor(selectedCandyTab, val, true);
                          }
                        }}
                        onBlur={() => setCandyHexDraft('')}
                        placeholder="#F9A8D4"
                        maxLength={7}
                        className="w-20 h-8 px-2 rounded-lg border border-[var(--tbgm-border)] bg-white dark:bg-black/40 text-[11px] font-mono-num font-bold uppercase"
                      />
                      <button
                        type="button"
                        onClick={() => saveCandySwatch(candyHex)}
                        className="h-8 px-2.5 rounded-lg text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Lưu màu</span>
                      </button>
                    </div>

                    {/* Full-spectrum Pastel 360° Hue Slider */}
                    <div className="flex-1 min-w-[160px] space-y-0.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-[var(--tbgm-muted)]">
                        <span>Phổ màu Pastel 360°</span>
                        <span className="font-mono-num truncate">
                          {candyHsl.h}° · {candyInfo.colorName}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={359}
                        value={candyHsl.h}
                        onChange={(e) => {
                          const nextHue = Number(e.target.value);
                          const nextHex = hslToHex(nextHue, 82, 78);
                          applyCandyTierColor(selectedCandyTab, nextHex, true);
                        }}
                        aria-label="Thanh phổ màu không giới hạn cho Candy"
                        className="w-full h-2 rounded-full appearance-none cursor-pointer"
                        style={{
                          background:
                            'linear-gradient(to right, #fda4af, #fdba74, #fde68a, #86efac, #93c5fd, #c4b5fd, #f0abfc, #f9a8d4, #fda4af)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Custom Free Rename Bar + Auto-Sync Toggle */}
                  <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-2xl bg-white/80 dark:bg-zinc-900/45 border border-[var(--tbgm-border)]">
                    <PenLine className="w-3.5 h-3.5 shrink-0 text-[var(--tbgm-primary)]" />
                    <input
                      type="text"
                      value={candyNameDraft}
                      onChange={(e) => setCandyNameDraft(e.target.value)}
                      placeholder={`Tên Candy: ${candyInfo.displayName}`}
                      maxLength={42}
                      className="flex-1 min-w-[140px] h-8 px-2.5 rounded-lg border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCandyCustomName}
                      className="h-8 px-3 rounded-lg text-[11px] font-bold bakery-btn-primary cursor-pointer shrink-0"
                    >
                      Đổi tên
                    </button>
                    {candyInfo.isCustomNamed && (
                      <button
                        type="button"
                        onClick={() => handleResetCandyNameToColor(selectedCandyTab)}
                        className="h-8 px-2.5 rounded-lg text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer shrink-0"
                      >
                        Theo màu
                      </button>
                    )}
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--tbgm-muted)] cursor-pointer w-full sm:w-auto sm:ml-auto">
                      <input
                        type="checkbox"
                        checked={autoSyncCandyNameByColor}
                        onChange={(e) => setAutoSyncCandyNameByColor(e.target.checked)}
                        className="rounded accent-rose-500"
                      />
                      <span>Tự đổi tên liên tục khi đổi màu</span>
                    </label>
                  </div>

                  {/* Quick Default Pastel Dots Row */}
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                      Bảng màu mặc định theo tone Pastel (F → S+):
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {SECONDARY_PASTEL_PRESETS.map((preset) => {
                        const active = candyHex.toLowerCase() === preset.hex.toLowerCase();
                        return (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() => applyCandyTierColor(selectedCandyTab, preset.hex)}
                            title={`${preset.name} (${preset.hex.toUpperCase()})`}
                            className={`w-6 h-6 shrink-0 rounded-full border-2 transition-transform cursor-pointer ${
                              active
                                ? 'scale-115 ring-2 ring-offset-1 ring-rose-400 border-white'
                                : 'border-white/80 hover:scale-110'
                            }`}
                            style={{ backgroundColor: preset.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-rose-50/60 dark:bg-zinc-900/55 border border-[var(--tbgm-border)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                      Bảng màu riêng Candy đã lưu ({candySwatches.length} màu):
                    </div>
                    <button
                      type="button"
                      onClick={() => saveCandySwatch(candyHex)}
                      className="h-7 px-2.5 rounded-lg text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Lưu màu đang chọn</span>
                    </button>
                  </div>

                  {candySwatches.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-48 overflow-y-auto pr-0.5">
                      {candySwatches.map((hex) => {
                        const active = candyHex.toLowerCase() === hex.toLowerCase();
                        const label = getCandyColorNameFromHex(hex);
                        return (
                          <div
                            key={hex}
                            className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border text-[11px] font-mono-num font-bold min-w-0 ${
                              active
                                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400'
                                : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => applyCandyTierColor(selectedCandyTab, hex)}
                              className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer"
                              title={`${label} (${hex.toUpperCase()})`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: hex }}
                              />
                              <span className="truncate">{label}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeCandySwatch(hex)}
                              className="opacity-60 hover:opacity-100 cursor-pointer shrink-0"
                              aria-label={`Xóa màu ${hex}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-5 text-center text-xs text-[var(--tbgm-muted)]">
                      Chưa có màu tự do nào được lưu cho Candy. Chọn màu ở tab 1 rồi bấm &ldquo;Lưu màu&rdquo; nhé!
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Candy Rank Conversion (Adjacent F ↔ E ↔ D ↔ C ↔ B ↔ A ↔ S ↔ S+ & Dream A) */}
            {(() => {
              const curIdx = CANDY_TIERS.indexOf(selectedCandyTab);
              const prevTier = curIdx > 0 ? CANDY_TIERS[curIdx - 1] : null;
              const nextTier = curIdx < CANDY_TIERS.length - 1 ? CANDY_TIERS[curIdx + 1] : null;
              const prevInfo = prevTier ? getCandyTierDisplayInfo(prevTier, entertainment) : null;
              const nextInfo = nextTier ? getCandyTierDisplayInfo(nextTier, entertainment) : null;

              return (
                <div className="pt-3 border-t border-[var(--tbgm-border)] flex flex-wrap items-center justify-between gap-2.5">
                  <div className="text-xs font-bold text-[var(--tbgm-muted)] inline-flex items-center gap-1.5">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                    <span>Quy đổi Candy giữa các bậc ({candyMeta.shortLabel}):</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {prevTier && prevInfo && (
                      <button
                        type="button"
                        onClick={() => handleConvertCandyTier(selectedCandyTab, prevTier)}
                        className="px-3.5 py-1.5 rounded-full text-xs font-bold border bg-white dark:bg-zinc-900 cursor-pointer hover:opacity-90"
                        style={{ borderColor: prevInfo.hex }}
                      >
                        Tách 1 {candyMeta.shortLabel} → +10 {CANDY_TIER_META[prevTier].shortLabel}
                      </button>
                    )}
                    {nextTier && nextInfo && (
                      <button
                        type="button"
                        onClick={() => handleConvertCandyTier(selectedCandyTab, nextTier)}
                        className="px-3.5 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                      >
                        Nâng 10 {candyMeta.shortLabel} → +1 {CANDY_TIER_META[nextTier].shortLabel}
                      </button>
                    )}
                    {selectedCandyTab === 'F' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleConvertCandyWithDream('toCandy')}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 hover:border-rose-400 cursor-pointer"
                        >
                          Đổi 50 {infoA.displayName} → +5 Candy Rank F
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConvertCandyWithDream('toDream')}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 hover:border-rose-400 cursor-pointer"
                        >
                          Đổi 5 Candy Rank F → +50 {infoA.displayName}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConvertCandyWithStar('candyToStar')}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 hover:border-rose-400 cursor-pointer inline-flex items-center gap-1"
                        >
                          <StarIcon size="xs" tier="F" />
                          <span>Đổi 5 Candy Rank F → +5 Star Rank F</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* OWNER-ONLY FREE ADD CANDY PANEL */}
            {isAdmin && (
              <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black inline-flex items-center gap-1.5 tbgm-permanent-black truncate">
                    <Crown className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Add Candy Tự Do ({candyMeta.shortLabel})</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 tbgm-permanent-black border border-amber-300 dark:border-amber-700 shrink-0">
                    Only Chủ Tiệm
                  </span>
                </div>

                <div className="p-2.5 rounded-2xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/60 space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[100, 1000, 10000, 100000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleOwnerAddCandy(selectedCandyTab, preset)}
                        className="h-8 px-2 rounded-xl text-xs font-mono-num font-bold bg-white dark:bg-zinc-900 border hover:border-amber-400 inline-flex items-center justify-center gap-1 cursor-pointer transition-all"
                        style={{ borderColor: candyHex }}
                      >
                        <CandyIcon size="xs" tier={selectedCandyTab} />
                        <span>+{preset.toLocaleString('vi-VN')}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={999999999}
                      value={addCandyDraft}
                      onChange={(e) => setAddCandyDraft(e.target.value)}
                      placeholder="Số lượng..."
                      aria-label="Số lượng Candy tự do"
                      className="flex-1 min-w-0 h-8 px-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/35 text-xs font-mono-num font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleOwnerAddCandy(selectedCandyTab, Number(addCandyDraft))}
                      className="h-8 px-3 rounded-xl text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add {candyMeta.shortLabel}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* 8 Separate Star Rank Tabs F → S+ (Horizontal Scrollable Row) */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-rose-50/80 dark:bg-black/30 border border-[var(--tbgm-border)] overflow-x-auto">
            {STAR_TIERS.map((t) => {
              const m = STAR_TIER_META[t];
              const isActive = selectedStarTab === t;
              const info = getStarTierDisplayInfo(t, entertainment);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectStarTab(t)}
                  style={isActive ? { borderColor: info.hex } : undefined}
                  className={`shrink-0 whitespace-nowrap py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    isActive
                      ? 'bg-white dark:bg-zinc-900 shadow-sm border text-[var(--tbgm-text)]'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  <StarIcon size="sm" tier={t} />
                  <span>
                    {m.shortLabel} · {info.displayName} ({starBalances[t].toLocaleString('vi-VN')})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Star Rank Details + Unlimited Color Palette + Live Name Editor + Rank Conversion */}
          <div
            className="rounded-3xl p-4 sm:p-5 bg-white/80 dark:bg-black/25 border-2 space-y-5 transition-colors"
            style={{ borderColor: starHex }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="w-24 h-24 rounded-2xl border-2 bg-white/95 dark:bg-zinc-900/90 flex items-center justify-center p-2 shrink-0 shadow-xs transition-colors"
                  style={{ borderColor: starHex }}
                >
                  <StarIcon size="2xl" tier={selectedStarTab} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="text-[11px] font-black px-2.5 py-0.5 rounded-full border text-zinc-900"
                      style={{
                        borderColor: starHex,
                        backgroundColor: starHex,
                      }}
                    >
                      Rank {selectedStarTab}
                    </span>
                    <span className="text-xs font-bold inline-flex items-center gap-1.5 text-[var(--tbgm-muted)]">
                      <span
                        className="w-3 h-3 rounded-full inline-block border border-black/15"
                        style={{ backgroundColor: starHex }}
                      />
                      {starInfo.colorName} ({starHex.toUpperCase()})
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg mt-1">
                    {starInfo.fullTitle}
                  </h3>
                  <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">{starMeta.subtitle}</p>
                </div>
              </div>

              <div
                className="rounded-2xl px-5 py-3 bg-rose-50/75 dark:bg-rose-950/35 border text-left md:text-right shrink-0"
                style={{ borderColor: starHex }}
              >
                <div className="text-[11px] font-semibold text-[var(--tbgm-muted)]">
                  Số dư {starInfo.displayName} ({starMeta.shortLabel})
                </div>
                <div className="font-mono-num font-black text-2xl flex items-center md:justify-end gap-2 mt-0.5">
                  <StarIcon size="md" tier={selectedStarTab} />
                  <span>{starBalances[selectedStarTab].toLocaleString('vi-VN')}</span>
                </div>
              </div>
            </div>

            {/* UNLIMITED COLOR PALETTE + LIVE RENAME + SAVED SWATCHES (2 SUB-TABS) */}
            <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-[var(--tbgm-primary)]" />
                  <span>Tùy Chỉnh Màu &amp; Tên Star ({starMeta.shortLabel}):</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAutoSyncStarNameByColor(true);
                    applyStarTierColor(selectedStarTab, starMeta.defaultHex);
                  }}
                  className="text-[11px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Về màu gốc ({starMeta.colorName})
                </button>
              </div>

              {/* 2 Sub-tabs inside Star Color Customizer */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-rose-50/75 dark:bg-black/30 border border-[var(--tbgm-border)]">
                <button
                  type="button"
                  onClick={() => setStarColorSubTab('picker')}
                  style={starColorSubTab === 'picker' ? { borderColor: starHex } : undefined}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    starColorSubTab === 'picker'
                      ? 'bg-white dark:bg-zinc-900 shadow-xs border text-[var(--tbgm-text)]'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5 shrink-0 text-[var(--tbgm-primary)]" />
                  <span className="truncate">Bảng màu tự do</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStarColorSubTab('saved')}
                  style={starColorSubTab === 'saved' ? { borderColor: starHex } : undefined}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    starColorSubTab === 'saved'
                      ? 'bg-white dark:bg-zinc-900 shadow-xs border text-[var(--tbgm-text)]'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: starHex }}
                  />
                  <span className="truncate">Màu đã lưu ({starSwatches.length})</span>
                </button>
              </div>

              {starColorSubTab === 'picker' ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-rose-50/65 dark:bg-zinc-900/60 border border-[var(--tbgm-border)]">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-bold shrink-0">
                      <input
                        type="color"
                        value={starHex}
                        onChange={(e) => applyStarTierColor(selectedStarTab, e.target.value, true)}
                        aria-label={`Chọn màu tự do cho ${starInfo.displayName}`}
                        className="w-9 h-8 rounded-lg border border-[var(--tbgm-border)] bg-transparent cursor-pointer p-0.5"
                      />
                      <span>Chọn màu</span>
                    </label>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={starHexDraft || starHex}
                        onChange={(e) => {
                          const val = e.target.value;
                          setStarHexDraft(val);
                          if (normalizeHexColor(val)) {
                            applyStarTierColor(selectedStarTab, val, true);
                          }
                        }}
                        onBlur={() => setStarHexDraft('')}
                        placeholder="#F472B6"
                        maxLength={7}
                        className="w-20 h-8 px-2 rounded-lg border border-[var(--tbgm-border)] bg-white dark:bg-black/40 text-[11px] font-mono-num font-bold uppercase"
                      />
                      <button
                        type="button"
                        onClick={() => saveStarSwatch(starHex)}
                        className="h-8 px-2.5 rounded-lg text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Lưu màu</span>
                      </button>
                    </div>

                    <div className="flex-1 min-w-[160px] space-y-0.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-[var(--tbgm-muted)]">
                        <span>Phổ màu 360°</span>
                        <span className="font-mono-num truncate">
                          {starHsl.h}° · {starInfo.colorName}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={359}
                        value={starHsl.h}
                        onChange={(e) => {
                          const nextHue = Number(e.target.value);
                          const nextHex = hslToHex(nextHue, 82, 65);
                          applyStarTierColor(selectedStarTab, nextHex, true);
                        }}
                        aria-label="Thanh phổ màu không giới hạn cho Star"
                        className="w-full h-2 rounded-full appearance-none cursor-pointer"
                        style={{
                          background:
                            'linear-gradient(to right, #f43f5e, #fbbf24, #34d399, #38bdf8, #a78bfa, #e879f9, #f472b6, #f43f5e)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Custom Free Rename Bar + Auto-Sync Toggle */}
                  <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-2xl bg-white/80 dark:bg-zinc-900/45 border border-[var(--tbgm-border)]">
                    <PenLine className="w-3.5 h-3.5 shrink-0 text-[var(--tbgm-primary)]" />
                    <input
                      type="text"
                      value={starNameDraft}
                      onChange={(e) => setStarNameDraft(e.target.value)}
                      placeholder={`Tên Star: ${starInfo.displayName}`}
                      maxLength={42}
                      className="flex-1 min-w-[140px] h-8 px-2.5 rounded-lg border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={handleSaveStarCustomName}
                      className="h-8 px-3 rounded-lg text-[11px] font-bold bakery-btn-primary cursor-pointer shrink-0"
                    >
                      Đổi tên
                    </button>
                    {starInfo.isCustomNamed && (
                      <button
                        type="button"
                        onClick={() => handleResetStarNameToColor(selectedStarTab)}
                        className="h-8 px-2.5 rounded-lg text-[11px] font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer shrink-0"
                      >
                        Theo màu
                      </button>
                    )}
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--tbgm-muted)] cursor-pointer w-full sm:w-auto sm:ml-auto">
                      <input
                        type="checkbox"
                        checked={autoSyncStarNameByColor}
                        onChange={(e) => setAutoSyncStarNameByColor(e.target.checked)}
                        className="rounded accent-rose-500"
                      />
                      <span>Tự đổi tên liên tục khi đổi màu</span>
                    </label>
                  </div>

                  {/* Quick Default Star Dots Row */}
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                      Bảng màu mặc định Star (F → S+):
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {STAR_COLOR_PRESETS.map((preset) => {
                        const active = starHex.toLowerCase() === preset.hex.toLowerCase();
                        return (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() => applyStarTierColor(selectedStarTab, preset.hex)}
                            title={`${preset.name} (${preset.hex.toUpperCase()})`}
                            className={`w-6 h-6 shrink-0 rounded-full border-2 transition-transform cursor-pointer ${
                              active
                                ? 'scale-115 ring-2 ring-offset-1 ring-rose-400 border-white'
                                : 'border-white/80 hover:scale-110'
                            }`}
                            style={{ backgroundColor: preset.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-rose-50/60 dark:bg-zinc-900/55 border border-[var(--tbgm-border)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                      Bảng màu riêng Star đã lưu ({starSwatches.length} màu):
                    </div>
                    <button
                      type="button"
                      onClick={() => saveStarSwatch(starHex)}
                      className="h-7 px-2.5 rounded-lg text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Lưu màu đang chọn</span>
                    </button>
                  </div>

                  {starSwatches.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-48 overflow-y-auto pr-0.5">
                      {starSwatches.map((hex) => {
                        const active = starHex.toLowerCase() === hex.toLowerCase();
                        const label = getStarColorNameFromHex(hex);
                        return (
                          <div
                            key={hex}
                            className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border text-[11px] font-mono-num font-bold min-w-0 ${
                              active
                                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400'
                                : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => applyStarTierColor(selectedStarTab, hex)}
                              className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer"
                              title={`${label} (${hex.toUpperCase()})`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: hex }}
                              />
                              <span className="truncate">{label}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeStarSwatch(hex)}
                              className="opacity-60 hover:opacity-100 cursor-pointer shrink-0"
                              aria-label={`Xóa màu ${hex}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-5 text-center text-xs text-[var(--tbgm-muted)]">
                      Chưa có màu tự do nào được lưu cho Star. Chọn màu ở tab 1 rồi bấm &ldquo;Lưu màu&rdquo; nhé!
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Star Rank Conversion (Adjacent F ↔ E ↔ D ↔ C ↔ B ↔ A ↔ S ↔ S+ & Dream A) */}
            {(() => {
              const curIdx = STAR_TIERS.indexOf(selectedStarTab);
              const prevTier = curIdx > 0 ? STAR_TIERS[curIdx - 1] : null;
              const nextTier = curIdx < STAR_TIERS.length - 1 ? STAR_TIERS[curIdx + 1] : null;
              const prevInfo = prevTier ? getStarTierDisplayInfo(prevTier, entertainment) : null;
              const nextInfo = nextTier ? getStarTierDisplayInfo(nextTier, entertainment) : null;

              return (
                <div className="pt-3 border-t border-[var(--tbgm-border)] flex flex-wrap items-center justify-between gap-2.5">
                  <div className="text-xs font-bold text-[var(--tbgm-muted)] inline-flex items-center gap-1.5">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                    <span>Quy đổi Star giữa các bậc ({starMeta.shortLabel}):</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {prevTier && prevInfo && (
                      <button
                        type="button"
                        onClick={() => handleConvertStarTier(selectedStarTab, prevTier)}
                        className="px-3.5 py-1.5 rounded-full text-xs font-bold border bg-white dark:bg-zinc-900 cursor-pointer hover:opacity-90"
                        style={{ borderColor: prevInfo.hex }}
                      >
                        Tách 1 {starMeta.shortLabel} → +10 {STAR_TIER_META[prevTier].shortLabel}
                      </button>
                    )}
                    {nextTier && nextInfo && (
                      <button
                        type="button"
                        onClick={() => handleConvertStarTier(selectedStarTab, nextTier)}
                        className="px-3.5 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                      >
                        Nâng 10 {starMeta.shortLabel} → +1 {STAR_TIER_META[nextTier].shortLabel}
                      </button>
                    )}
                    {selectedStarTab === 'F' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleConvertStarWithDream('toStar')}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 hover:border-rose-400 cursor-pointer"
                        >
                          Đổi 50 {infoA.displayName} → +5 Star Rank F
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConvertStarWithDream('toDream')}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 hover:border-rose-400 cursor-pointer"
                        >
                          Đổi 5 Star Rank F → +50 {infoA.displayName}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConvertCandyWithStar('starToCandy')}
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 hover:border-rose-400 cursor-pointer inline-flex items-center gap-1"
                        >
                          <CandyIcon size="xs" tier="F" />
                          <span>Đổi 5 Star Rank F → +5 Candy Rank F</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* OWNER-ONLY FREE ADD STAR PANEL */}
            {isAdmin && (
              <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black inline-flex items-center gap-1.5 tbgm-permanent-black truncate">
                    <Crown className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Add Star Tự Do ({starMeta.shortLabel})</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 tbgm-permanent-black border border-amber-300 dark:border-amber-700 shrink-0">
                    Only Chủ Tiệm
                  </span>
                </div>

                <div className="p-2.5 rounded-2xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/60 space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[100, 1000, 10000, 100000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleOwnerAddStar(selectedStarTab, preset)}
                        className="h-8 px-2 rounded-xl text-xs font-mono-num font-bold bg-white dark:bg-zinc-900 border hover:border-amber-400 inline-flex items-center justify-center gap-1 cursor-pointer transition-all"
                        style={{ borderColor: starHex }}
                      >
                        <StarIcon size="xs" tier={selectedStarTab} />
                        <span>+{preset.toLocaleString('vi-VN')}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={999999999}
                      value={addStarDraft}
                      onChange={(e) => setAddStarDraft(e.target.value)}
                      placeholder="Số lượng..."
                      aria-label="Số lượng Star tự do"
                      className="flex-1 min-w-0 h-8 px-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/35 text-xs font-mono-num font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleOwnerAddStar(selectedStarTab, Number(addStarDraft))}
                      className="h-8 px-3 rounded-xl text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add {starMeta.shortLabel}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};
