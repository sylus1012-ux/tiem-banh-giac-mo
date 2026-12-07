import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Gift, History, PackageOpen, Sparkles, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { GiftBoxOpenResult, InventoryItem } from '../../types';
import {
  findMatchingCheckInBoxInInventory,
  getGiftBoxProfile,
  isOpenableGiftBox,
} from '../../utils/giftBoxSystem';
import {
  CANDY_TIERS,
  CandyIcon,
  DREAM_TIERS,
  getCandyTierDisplayInfo,
  getDreamTierDisplayInfo,
  getStarTierDisplayInfo,
  KonpeitoIcon,
  STAR_TIERS,
  StarIcon,
} from '../../components/KonpeitoIcon';
import { PokemonAvatar } from '../../components/PokemonAvatar';

interface GiftBoxModalProps {
  open: boolean;
  onClose: () => void;
  initialBoxId?: string | null;
  previewFallbackBox?: Pick<InventoryItem, 'id' | 'name' | 'emoji' | 'rarity' | 'description'> | null;
}

const RARITY_BADGE_CLASS: Record<InventoryItem['rarity'], string> = {
  Thường: 'bg-zinc-100 tbgm-permanent-black border-zinc-300 dark:bg-zinc-800 dark:border-zinc-700',
  Hiếm: 'bg-sky-100 tbgm-permanent-black border-sky-300 dark:bg-sky-950/70 dark:border-sky-700',
  'Sử Thi': 'bg-fuchsia-100 tbgm-permanent-black border-fuchsia-300 dark:bg-fuchsia-950/70 dark:border-fuchsia-700',
  'Huyền Thoại': 'bg-amber-100 tbgm-permanent-black border-amber-300 dark:bg-amber-950/70 dark:border-amber-700',
};

export const GiftBoxModal: React.FC<GiftBoxModalProps> = ({
  open,
  onClose,
  initialBoxId,
  previewFallbackBox,
}) => {
  const { entertainment, openGiftBox } = useBakery();
  const [activeTab, setActiveTab] = useState<'box' | 'history'>('box');
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(initialBoxId || null);
  const [lastResult, setLastResult] = useState<GiftBoxOpenResult | null>(null);
  const [isOpeningAnim, setIsOpeningAnim] = useState(false);

  const ownedGiftBoxes = useMemo(
    () =>
      entertainment.inventory.filter(
        (it) => it.quantity > 0 && isOpenableGiftBox(it)
      ),
    [entertainment.inventory]
  );

  const history = entertainment.giftBoxHistory || [];

  useEffect(() => {
    if (!open) return;
    setActiveTab('box');
    setLastResult(null);
    setIsOpeningAnim(false);
    if (initialBoxId) {
      const exactOrLegacy =
        ownedGiftBoxes.find((b) => b.id === initialBoxId) ||
        (previewFallbackBox
          ? findMatchingCheckInBoxInInventory(ownedGiftBoxes, previewFallbackBox)
          : undefined);
      setSelectedBoxId(exactOrLegacy ? exactOrLegacy.id : initialBoxId);
    } else if (previewFallbackBox) {
      const matched = findMatchingCheckInBoxInInventory(ownedGiftBoxes, previewFallbackBox);
      setSelectedBoxId(matched ? matched.id : previewFallbackBox.id);
    } else if (ownedGiftBoxes.length > 0) {
      setSelectedBoxId(ownedGiftBoxes[0].id);
    } else {
      setSelectedBoxId(null);
    }
  }, [open, initialBoxId, previewFallbackBox]);

  if (!open) return null;

  const liveSelectedBox =
    ownedGiftBoxes.find((b) => b.id === selectedBoxId) ||
    (previewFallbackBox && (!selectedBoxId || previewFallbackBox.id === selectedBoxId)
      ? findMatchingCheckInBoxInInventory(ownedGiftBoxes, previewFallbackBox) || null
      : null);

  const displayBox: Pick<
    InventoryItem,
    'id' | 'name' | 'emoji' | 'rarity' | 'description'
  > | null =
    liveSelectedBox ||
    (previewFallbackBox && (!selectedBoxId || previewFallbackBox.id === selectedBoxId)
      ? previewFallbackBox
      : null) ||
    (lastResult
      ? {
          id: lastResult.boxId,
          name: lastResult.boxName,
          emoji: lastResult.boxEmoji,
          rarity: lastResult.boxRarity,
          description: 'Hộp quà điểm danh đã được mở thành công!',
        }
      : null) ||
    ownedGiftBoxes[0] ||
    previewFallbackBox ||
    null;

  const liveQuantity = displayBox
    ? (ownedGiftBoxes.find((b) => b.id === displayBox.id) ||
        findMatchingCheckInBoxInInventory(ownedGiftBoxes, displayBox))?.quantity || 0
    : 0;

  const profile = displayBox ? getGiftBoxProfile(displayBox) : null;

  const handleTriggerOpen = (count: number) => {
    if (!displayBox || liveQuantity <= 0 || isOpeningAnim) return;
    setIsOpeningAnim(true);
    window.setTimeout(() => {
      const res = openGiftBox(displayBox.id, count);
      if (res) {
        setLastResult(res);
      }
      setIsOpeningAnim(false);
    }, 240);
  };

  const modalNode = (
    <div className="entertainment-feature-scope">
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-xs"
        onClick={onClose}
      >
        <div
          className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-3xl bakery-card p-5 sm:p-6 border-2 border-rose-300 dark:border-rose-700 shadow-2xl space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--tbgm-border)]">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <PackageOpen className="w-5 h-5 text-[var(--tbgm-primary)] shrink-0" />
              <span>Xem &amp; Mở Hộp Quà Ngẫu Nhiên</span>
            </h2>
            <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
              Kiểm tra danh sách quà bên trong và mở hộp để nhận ngẫu nhiên Dream, Candy, Star, EXP, Vật phẩm &amp; Pokemon!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-[var(--tbgm-border)] inline-flex items-center justify-center cursor-pointer shrink-0 hover:border-rose-400"
            aria-label="Đóng hộp quà"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('box')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              activeTab === 'box'
                ? 'bakery-btn-primary border-transparent shadow-xs'
                : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 hover:border-rose-400'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>
              Hộp Quà Đang Có ({ownedGiftBoxes.reduce((s, b) => s + b.quantity, 0)})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bakery-btn-primary border-transparent shadow-xs'
                : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 hover:border-rose-400'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Lịch Sử Mở Hộp ({history.length})</span>
          </button>
        </div>

        {activeTab === 'box' ? (
          <div className="space-y-4">
            {/* Switcher across all owned gift boxes */}
            {ownedGiftBoxes.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                  Chọn hộp quà trong túi để xem &amp; mở:
                </div>
                <div className="flex flex-wrap gap-2">
                  {ownedGiftBoxes.map((box) => {
                    const isSelected = displayBox?.id === box.id;
                    return (
                      <button
                        key={box.id}
                        type="button"
                        onClick={() => {
                          setSelectedBoxId(box.id);
                          setLastResult(null);
                        }}
                        className={`px-3 py-1.5 rounded-2xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-rose-100 dark:bg-rose-900/60 border-[var(--tbgm-primary)] text-[var(--tbgm-text)] shadow-xs'
                            : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
                        }`}
                      >
                        <span className="text-base leading-none">{box.emoji}</span>
                        <span className="max-w-[160px] truncate">{box.name}</span>
                        <span className="px-1.5 py-0.5 rounded-full bg-[var(--tbgm-primary)] text-white text-[10px] font-mono-num leading-none">
                          ×{box.quantity}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {displayBox && profile ? (
              <>
                {/* Hero Box Showcase */}
                <div
                  className={`p-4 sm:p-5 rounded-3xl border border-rose-200 dark:border-rose-800 bg-gradient-to-br ${profile.accentGradient} space-y-4`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div
                      className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-white/85 dark:bg-black/35 border border-rose-200 dark:border-rose-700 flex items-center justify-center text-4xl sm:text-5xl shadow-sm shrink-0 mx-auto sm:mx-0 transition-transform duration-200 ${
                        isOpeningAnim ? 'scale-110 rotate-6' : ''
                      }`}
                    >
                      {displayBox.emoji}
                    </div>
                    <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h3 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                          {displayBox.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${RARITY_BADGE_CLASS[displayBox.rarity]}`}
                        >
                          {displayBox.rarity}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold ${
                            liveQuantity > 0
                              ? 'bg-emerald-500 text-white'
                              : 'bg-zinc-200 dark:bg-zinc-800 text-[var(--tbgm-muted)]'
                          }`}
                        >
                          {liveQuantity > 0
                            ? `Đang có: ×${liveQuantity} hộp`
                            : 'Đang xem trước (×0 hộp)'}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                        {profile.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                    {liveQuantity > 0 ? (
                      <>
                        <button
                          type="button"
                          disabled={isOpeningAnim}
                          onClick={() => handleTriggerOpen(1)}
                          className="h-11 px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>
                            {isOpeningAnim ? 'Đang mở hộp...' : 'Mở 1 Hộp Quà & Nhận Thưởng 🎁'}
                          </span>
                        </button>
                        {liveQuantity >= 2 && (
                          <button
                            type="button"
                            disabled={isOpeningAnim}
                            onClick={() => handleTriggerOpen(liveQuantity)}
                            className="h-11 px-4 rounded-full text-xs sm:text-sm font-bold bg-amber-500 text-amber-950 hover:bg-amber-400 inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                          >
                            <PackageOpen className="w-4 h-4" />
                            <span>Mở Tất Cả (×{liveQuantity}) ✨</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <div className="w-full p-3 rounded-2xl bg-white/75 dark:bg-black/30 border border-[var(--tbgm-border)] text-xs text-[var(--tbgm-muted)] text-center sm:text-left">
                        Bạn hiện chưa có hộp <strong>{displayBox.name}</strong> chưa mở trong túi. Hãy điểm danh mỗi ngày hoặc chọn hộp khác đang có ở phía trên nhé!
                      </div>
                    )}
                  </div>
                </div>

                {/* Celebratory Reward Reveal Panel */}
                {lastResult && (
                  <div className="p-4 sm:p-5 rounded-3xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/85 dark:bg-emerald-950/35 space-y-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-emerald-200 dark:border-emerald-800">
                      <div className="font-display font-bold text-base sm:text-lg tbgm-permanent-black flex items-center gap-2">
                        <span>🎉</span>
                        <span>
                          Phần thưởng từ ×{lastResult.openedCount} {lastResult.boxName}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-bold">
                        Đã cộng vào tài khoản ✓
                      </span>
                    </div>

                    {/* Currency & EXP Headline Summary */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 tbgm-permanent-black">
                      <div className="p-2.5 rounded-2xl bg-white/85 dark:bg-black/35 border border-emerald-200/80 dark:border-emerald-800/70 text-center">
                        <div className="text-[10px] font-bold">Tổng Dream</div>
                        <div className="mt-0.5 font-mono-num font-bold text-sm inline-flex items-center justify-center gap-1">
                          <KonpeitoIcon size="xs" />
                          <span>+{lastResult.dreamTotal.toLocaleString('vi-VN')}</span>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-2xl bg-white/85 dark:bg-black/35 border border-emerald-200/80 dark:border-emerald-800/70 text-center">
                        <div className="text-[10px] font-bold">Tổng Candy</div>
                        <div className="mt-0.5 font-mono-num font-bold text-sm inline-flex items-center justify-center gap-1">
                          <CandyIcon size="xs" />
                          <span>+{lastResult.candyTotal.toLocaleString('vi-VN')}</span>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-2xl bg-white/85 dark:bg-black/35 border border-emerald-200/80 dark:border-emerald-800/70 text-center">
                        <div className="text-[10px] font-bold">Tổng Star</div>
                        <div className="mt-0.5 font-mono-num font-bold text-sm inline-flex items-center justify-center gap-1">
                          <StarIcon size="xs" />
                          <span>+{lastResult.starTotal.toLocaleString('vi-VN')}</span>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-2xl bg-white/85 dark:bg-black/35 border border-emerald-200/80 dark:border-emerald-800/70 text-center">
                        <div className="text-[10px] font-bold">Kinh nghiệm</div>
                        <div className="mt-0.5 font-mono-num font-bold text-sm">
                          +{lastResult.expGained.toLocaleString('vi-VN')} EXP
                        </div>
                      </div>
                    </div>

                    {/* Dream Rank Drops Breakdown */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                        Chi tiết Dream nhận được theo Rank:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {DREAM_TIERS.filter((t) => (lastResult.dreamDrops[t] || 0) > 0).map((t) => {
                          const info = getDreamTierDisplayInfo(t, entertainment);
                          const amt = lastResult.dreamDrops[t] || 0;
                          return (
                            <span
                              key={`dream-${t}`}
                              className="px-2 py-1 rounded-xl bg-white/90 dark:bg-black/40 border border-[var(--tbgm-border)] text-[11px] font-mono-num font-bold inline-flex items-center gap-1"
                            >
                              <KonpeitoIcon tier={t} size="xs" />
                              <span style={{ color: info.hex }}>Rank {t}</span>
                              <span>+{amt.toLocaleString('vi-VN')}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Candy & Star Breakdown */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                          Chi tiết Candy nhận được:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {CANDY_TIERS.filter((t) => (lastResult.candyDrops[t] || 0) > 0).map((t) => {
                            const info = getCandyTierDisplayInfo(t, entertainment);
                            return (
                              <span
                                key={`candy-${t}`}
                                className="px-2 py-1 rounded-xl bg-white/90 dark:bg-black/40 border border-[var(--tbgm-border)] text-[10px] font-mono-num font-bold inline-flex items-center gap-1"
                              >
                                <CandyIcon tier={t} size="xs" />
                                <span style={{ color: info.hex }}>Rank {t}</span>
                                <span>+{(lastResult.candyDrops[t] || 0).toLocaleString('vi-VN')}</span>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                          Chi tiết Star nhận được:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {STAR_TIERS.filter((t) => (lastResult.starDrops[t] || 0) > 0).map((t) => {
                            const info = getStarTierDisplayInfo(t, entertainment);
                            return (
                              <span
                                key={`star-${t}`}
                                className="px-2 py-1 rounded-xl bg-white/90 dark:bg-black/40 border border-[var(--tbgm-border)] text-[10px] font-mono-num font-bold inline-flex items-center gap-1"
                              >
                                <StarIcon tier={t} size="xs" />
                                <span style={{ color: info.hex }}>Rank {t}</span>
                                <span>+{(lastResult.starDrops[t] || 0).toLocaleString('vi-VN')}</span>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Random Items Received */}
                    {lastResult.items.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-[var(--tbgm-muted)]">
                          Vật phẩm ngẫu nhiên nhận được ({lastResult.items.reduce((s, i) => s + i.quantity, 0)} món):
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {lastResult.items.map((it) => (
                            <div
                              key={it.id}
                              className="p-2.5 rounded-2xl bg-white/90 dark:bg-black/40 border border-[var(--tbgm-border)] flex items-center gap-2.5"
                            >
                              <span className="text-2xl shrink-0">{it.emoji}</span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold flex items-center gap-1.5 flex-wrap">
                                  <span className="truncate">{it.name}</span>
                                  <span className="text-[10px] font-mono-num tbgm-permanent-black">
                                    ×{it.quantity}
                                  </span>
                                </div>
                                <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                                  {it.rarity} · {it.description}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Unlocked Pokemon */}
                    {lastResult.unlockedPokemons.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold tbgm-permanent-black">
                          ⚡ Chúc mừng! Mở khóa Pokemon mới vào Pokédex:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {lastResult.unlockedPokemons.map((p) => (
                            <div
                              key={p.id}
                              className="px-3 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 flex items-center gap-2.5"
                            >
                              <PokemonAvatar
                                id={p.id}
                                name={p.name}
                                className="w-11 h-11 shrink-0"
                                eager
                              />
                              <div>
                                <div className="text-xs font-bold">{p.name}</div>
                                <div className="text-[10px] font-mono-num text-[var(--tbgm-muted)]">
                                  #{String(p.id).padStart(4, '0')} · Đã thêm vào Pokédex
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Loot Table Preview ("Mở xem quà trong hộp") */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[var(--tbgm-text)] flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-[var(--tbgm-primary)]" />
                    <span>Danh sách quà ngẫu nhiên bên trong {displayBox.name}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {profile.previewRows.map((row) => (
                      <div
                        key={row.key}
                        className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex items-start gap-2.5"
                      >
                        <span className="text-xl leading-none mt-0.5 shrink-0">{row.emoji}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--tbgm-text)] truncate">
                              {row.label}
                            </span>
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-[var(--tbgm-primary)] text-[10px] font-mono-num font-bold shrink-0">
                              {row.rateLabel}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--tbgm-muted)] mt-0.5 leading-snug">
                            {row.detail}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 rounded-3xl border border-dashed border-[var(--tbgm-border)] text-center space-y-2">
                <div className="text-4xl">🎁</div>
                <div className="font-bold text-sm">Chưa có hộp quà nào đang chờ mở</div>
                <p className="text-xs text-[var(--tbgm-muted)]">
                  Hãy điểm danh mỗi ngày ở mục Điểm Danh để nhận Hộp Quà Điểm Danh, Bụi Sao May Mắn, Hộp Quà Tinh Tú &amp; Vương Miện Giấc Mơ nhé!
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Persistent History Tab */
          <div className="space-y-2.5">
            {history.length === 0 ? (
              <div className="p-8 rounded-3xl border border-dashed border-[var(--tbgm-border)] text-center space-y-2">
                <div className="text-3xl">📜</div>
                <div className="font-bold text-sm">Chưa có lịch sử mở hộp quà</div>
                <p className="text-xs text-[var(--tbgm-muted)]">
                  Mọi lần mở hộp quà điểm danh sẽ được lưu lại vĩnh viễn tại đây để anh dễ dàng xem lại!
                </p>
              </div>
            ) : (
              history.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-xs sm:text-sm flex items-center gap-1.5">
                      <span>{entry.boxEmoji}</span>
                      <span>
                        ×{entry.openedCount} {entry.boxName}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono-num text-[var(--tbgm-muted)]">
                      {new Date(entry.openedAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num font-bold tbgm-permanent-black">
                    <span>
                      +{entry.dreamTotal.toLocaleString('vi-VN')} Dream
                    </span>
                    <span>·</span>
                    <span>
                      +{entry.candyTotal.toLocaleString('vi-VN')} Candy
                    </span>
                    <span>·</span>
                    <span>
                      +{entry.starTotal.toLocaleString('vi-VN')} Star
                    </span>
                    <span>·</span>
                    <span>
                      +{entry.expGained.toLocaleString('vi-VN')} EXP
                    </span>
                  </div>
                  {(entry.itemNames.length > 0 || entry.pokemonNames.length > 0) && (
                    <div className="flex flex-wrap gap-1.5">
                      {entry.itemNames.map((nm, idx) => (
                        <span
                          key={`it-${idx}`}
                          className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-[var(--tbgm-border)] text-[10px] font-semibold"
                        >
                          {nm}
                        </span>
                      ))}
                      {entry.pokemonNames.map((pk, idx) => (
                        <span
                          key={`pk-${idx}`}
                          className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-[10px] font-bold"
                        >
                          {pk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalNode, document.body)
    : modalNode;
};
