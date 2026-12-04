import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  Grid,
  ImagePlus,
  Layers,
  Music,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
  ZoomIn,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import {
  AIKATSU_BRANDS,
  AIKATSU_FEATURED_COLLECTIONS,
  type AikatsuAuraType,
  type AikatsuCardCategory,
  type AikatsuOutfitCard,
  type AikatsuRarity,
  DEFAULT_AIKATSU_OUTFIT_CARDS,
} from '../../data/aikatsuWorldData';
import type { CandyTier, EntertainmentState, KonpeitoTier, StarTier } from '../../types';
import {
  CANDY_TIERS,
  CandyIcon,
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
  DREAM_TIERS,
  getCandyTierBalance,
  getCandyTierDisplayInfo,
  getDreamTierBalance,
  getDreamTierDisplayInfo,
  getStarTierBalance,
  getStarTierDisplayInfo,
  KonpeitoIcon,
  STAR_TIERS,
  StarIcon,
} from '../../components/KonpeitoIcon';
import { KonpeitoVaultPanel } from '../../components/KonpeitoVaultPanel';
import {
  FULL_COORD_BONUS,
  getCardEffectiveAppeal,
  getCardEffectiveStars,
  getDailyCoordHoroscope,
  loadLoveDreamStudioState,
  LOVE_DREAM_STUDIO_STORAGE_KEY,
  RUNWAY_SEASONS,
  saveLoveDreamStudioState,
  type LoveDreamStudioState,
} from '../../data/loveDreamExtensionsData';
import {
  LoveDreamStudioPanels,
  type LoveDreamStudioPanelTab,
} from './LoveDreamStudioPanels';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../../utils/appSync';
import { getLocalDateKey } from '../../data/entertainmentData';

interface AikatsuWorldViewProps {
  onBack: () => void;
}

type ShopPayCurrency = 'dream' | 'candy' | 'star';
type AikatsuTab =
  | 'cards'
  | 'carousel'
  | 'fitting'
  | 'stage'
  | 'upload'
  | LoveDreamStudioPanelTab;

const CUSTOM_CARDS_STORAGE_KEY = 'tbgm_lovedream_custom_outfit_cards_v2';
const EQUIPPED_COORD_STORAGE_KEY = 'tbgm_lovedream_equipped_coord_v2';

interface EquippedAikatsuCoord {
  fullCoordId: string | null;
  topId: string | null;
  bottomId: string | null;
  shoesId: string | null;
}

function loadCustomAikatsuCards(): AikatsuOutfitCard[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_CARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((c) => c && typeof c === 'object' && c.category !== 'Accessory')
      : [];
  } catch {
    return [];
  }
}

function saveCustomAikatsuCards(cards: AikatsuOutfitCard[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_CARDS_STORAGE_KEY, JSON.stringify(cards));
    notifyLocalModuleMutated(CUSTOM_CARDS_STORAGE_KEY);
  } catch {
    // ignore storage quota errors
  }
}

function loadEquippedCoord(): EquippedAikatsuCoord {
  const defaultCoord: EquippedAikatsuCoord = {
    fullCoordId: null,
    topId: 'ak-sd-v1-001',
    bottomId: 'ak-sd-v1-002',
    shoesId: 'ak-sd-v1-003',
  };
  if (typeof window === 'undefined') {
    return defaultCoord;
  }
  try {
    const raw = window.localStorage.getItem(EQUIPPED_COORD_STORAGE_KEY);
    if (!raw) return defaultCoord;
    const parsed = JSON.parse(raw) as Partial<EquippedAikatsuCoord>;
    return {
      fullCoordId: parsed.fullCoordId ?? defaultCoord.fullCoordId,
      topId: parsed.topId ?? defaultCoord.topId,
      bottomId: parsed.bottomId ?? defaultCoord.bottomId,
      shoesId: parsed.shoesId ?? defaultCoord.shoesId,
    };
  } catch {
    return defaultCoord;
  }
}

const AURA_BADGE_STYLES: Record<AikatsuAuraType, string> = {
  Cute: 'bg-pink-100 text-pink-800 border-pink-300',
  Cool: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  Sexy: 'bg-purple-100 text-purple-800 border-purple-300',
  Pop: 'bg-amber-100 text-amber-800 border-amber-300',
};

const RARITY_BADGE_STYLES: Record<AikatsuRarity, string> = {
  SPR: 'bg-gradient-to-r from-rose-500 via-amber-400 to-purple-600 text-white border-amber-300 shadow-sm',
  PR: 'bg-gradient-to-r from-amber-500 via-pink-500 to-indigo-600 text-white border-amber-300 shadow-sm',
  CP: 'bg-amber-500 text-white border-amber-300',
  R: 'bg-sky-500 text-white border-sky-300',
  N: 'bg-slate-500 text-white border-slate-300',
};

const ShopCurrencyMiniIcon: React.FC<{
  payCurrency: ShopPayCurrency;
  dreamRank: KonpeitoTier;
  candyRank: CandyTier;
  starRank: StarTier;
}> = React.memo(({ payCurrency, dreamRank, candyRank, starRank }) => {
  if (payCurrency === 'dream') return <KonpeitoIcon size="xs" tier={dreamRank} />;
  if (payCurrency === 'candy') return <CandyIcon size="xs" tier={candyRank} />;
  return <StarIcon size="xs" tier={starRank} />;
});

/**
 * Sub-component: High-Resolution Horizontal Outfit Carousel
 */
export const AikatsuHighResOutfitCarousel: React.FC<{
  cards: AikatsuOutfitCard[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onEquipCard: (card: AikatsuOutfitCard) => void;
  onInspectCard: (card: AikatsuOutfitCard) => void;
}> = React.memo(({ cards, activeIndex, onSelectIndex, onEquipCard, onInspectCard }) => {
  const safeIndex = cards.length > 0 ? ((activeIndex % cards.length) + cards.length) % cards.length : 0;
  const currentCard = cards[safeIndex] || null;
  const stripRef = useRef<HTMLDivElement | null>(null);

  const handlePrev = useCallback(() => {
    if (cards.length === 0) return;
    onSelectIndex((safeIndex - 1 + cards.length) % cards.length);
  }, [cards.length, onSelectIndex, safeIndex]);

  const handleNext = useCallback(() => {
    if (cards.length === 0) return;
    onSelectIndex((safeIndex + 1) % cards.length);
  }, [cards.length, onSelectIndex, safeIndex]);

  useEffect(() => {
    const container = stripRef.current;
    if (!container) return;
    const activeThumb = container.querySelector<HTMLElement>(`[data-carousel-idx="${safeIndex}"]`);
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [safeIndex]);

  if (!currentCard) return null;

  const slotLabel = currentCard.slotLabel || currentCard.category.toUpperCase();
  const styleText = currentCard.styleLabel || `${currentCard.auraType} / Premium`;
  const starCount = currentCard.stars || 5;

  return (
    <div className="bakery-card rounded-3xl p-4 sm:p-6 border-2 border-pink-300/80 bg-gradient-to-br from-indigo-50/95 via-white/95 to-pink-50/95 dark:from-slate-900/95 dark:via-purple-950/80 dark:to-slate-900/95 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎠</span>
          <div>
            <h3 className="font-display font-extrabold text-base sm:text-lg text-rose-950 dark:text-rose-100">
              Băng Chuyền Ngắm Thẻ Love Dream Outfit Card HD
            </h3>
            <p className="text-xs text-rose-700/80 dark:text-rose-200/80">
              Lướt ngang siêu mượt qua từng thẻ Outfit Card riêng lẻ kèm mã số thẻ ({currentCard.code})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-slate-900 text-amber-300 font-mono font-extrabold text-xs shadow">
            {currentCard.code} · {safeIndex + 1}/{cards.length}
          </span>
          <button
            type="button"
            onClick={handlePrev}
            className="h-9 w-9 rounded-xl border border-pink-300 bg-white dark:bg-slate-800 hover:bg-pink-50 inline-flex items-center justify-center cursor-pointer shadow-sm"
            title="Thẻ trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="h-9 w-9 rounded-xl border border-pink-300 bg-white dark:bg-slate-800 hover:bg-pink-50 inline-flex items-center justify-center cursor-pointer shadow-sm"
            title="Thẻ tiếp theo"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main High-Resolution Showcase Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left/Center High-Res Card Frame */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div
            onClick={() => onInspectCard(currentCard)}
            className="relative w-full max-w-[340px] rounded-3xl p-3 border-4 shadow-2xl flex flex-col justify-between overflow-hidden transition-all duration-300 cursor-pointer group"
            style={{
              borderColor: currentCard.secondaryColor,
              background: `linear-gradient(155deg, ${currentCard.primaryColor}, #ffffff 55%, ${currentCard.primaryColor})`,
            }}
          >
            {/* Top Slot Plaque + Rarity + Code */}
            <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
              <span
                className="px-3 py-1 rounded-xl text-white font-display font-extrabold text-xs tracking-wider shadow"
                style={{ backgroundColor: currentCard.accentColor }}
              >
                ✦ {slotLabel} ✦
              </span>
              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-300 font-mono font-extrabold text-xs">
                  {currentCard.code}
                </span>
                <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold border ${RARITY_BADGE_STYLES[currentCard.rarity]}`}>
                  {currentCard.rarity}
                </span>
              </div>
            </div>

            {/* Center High-Res Uncropped Card Artwork */}
            <div className="relative z-10 w-full aspect-[504/765] rounded-2xl border-2 border-white bg-slate-950/90 shadow-inner flex items-center justify-center overflow-hidden">
              {currentCard.imageUrl ? (
                <img
                  src={currentCard.imageUrl}
                  alt={currentCard.name}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-4 space-y-2 bg-white w-full h-full">
                  <div
                    className="w-28 h-28 sm:w-36 sm:h-36 rounded-full flex items-center justify-center text-6xl sm:text-7xl shadow-lg border-4 border-white"
                    style={{
                      background: `radial-gradient(circle, #ffffff 20%, ${currentCard.primaryColor} 75%, ${currentCard.secondaryColor} 100%)`,
                    }}
                  >
                    {currentCard.emoji}
                  </div>
                  <span
                    className="px-3 py-1 rounded-full text-xs font-extrabold text-white shadow"
                    style={{ backgroundColor: currentCard.accentColor }}
                  >
                    {currentCard.brand}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Info & Exact Card Specs matching the PR Card layout */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-3xl border-2 border-pink-200 bg-white/95 dark:bg-slate-900/90 space-y-3 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="px-3 py-1 rounded-xl text-xs font-extrabold text-white shadow-xs"
                style={{ backgroundColor: currentCard.accentColor }}
              >
                {currentCard.brand.toUpperCase()} · {slotLabel}
              </span>
              <span className="px-3 py-1 rounded-xl bg-slate-900 text-amber-300 font-mono font-extrabold text-xs shadow-xs">
                Mã thẻ: {currentCard.code}
              </span>
            </div>

            <h4 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white">
              {currentCard.name}
            </h4>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs sm:text-sm font-extrabold text-indigo-900 dark:text-indigo-200">
                Style: {styleText}
              </span>
              <span className="text-amber-400 text-base tracking-widest drop-shadow-xs">
                {'★'.repeat(starCount)}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentCard.description}
            </p>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="p-2.5 rounded-2xl bg-indigo-50/90 dark:bg-slate-800 border border-indigo-200/80 text-center">
                <div className="text-[10px] font-bold text-indigo-500 uppercase">MÃ SỐ THẺ</div>
                <div className="text-xs sm:text-sm font-mono font-extrabold text-indigo-950 dark:text-indigo-100 mt-0.5">
                  {currentCard.code}
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-amber-50/90 dark:bg-slate-800 border border-amber-200/80 text-center">
                <div className="text-[10px] font-bold text-amber-600 uppercase">APPEAL POINT</div>
                <div className="text-sm sm:text-base font-mono font-extrabold text-amber-700 dark:text-amber-300 mt-0.5">
                  {currentCard.appealPoints}
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-rose-50/90 dark:bg-slate-800 border border-rose-200/80 text-center">
                <div className="text-[10px] font-bold text-rose-500 uppercase">PHÂN LOẠI</div>
                <div className="text-xs sm:text-sm font-extrabold text-rose-900 dark:text-rose-100 mt-0.5">
                  {slotLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onEquipCard(currentCard)}
              className="flex-1 h-11 px-4 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Wand2 className="w-4 h-4" />
              <span>Mặc Thử Món Này ({currentCard.code})</span>
            </button>
            <button
              type="button"
              onClick={() => onInspectCard(currentCard)}
              className="h-11 px-4 rounded-2xl border-2 border-pink-300 bg-white dark:bg-slate-800 text-rose-700 dark:text-rose-200 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-pink-50"
            >
              <ZoomIn className="w-4 h-4" />
              <span>Phóng To HD</span>
            </button>
          </div>
        </div>
      </div>

      {/* Smooth Horizontal Thumbnail Carousel Strip */}
      <div
        ref={stripRef}
        className="flex items-center gap-2.5 overflow-x-auto pb-2 pt-1 px-1 scroll-smooth"
      >
        {cards.map((card, idx) => {
          const active = idx === safeIndex;
          return (
            <button
              key={card.id}
              type="button"
              data-carousel-idx={idx}
              onClick={() => {
                onSelectIndex(idx);
              }}
              className={`shrink-0 w-28 sm:w-32 rounded-2xl p-2 border-2 transition-all cursor-pointer text-left ${
                active
                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/70 scale-105 shadow-md'
                  : 'border-pink-200/80 bg-white/85 dark:bg-slate-800/80 opacity-85 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono font-extrabold text-rose-700 dark:text-rose-300 mb-1">
                <span className="truncate">{card.code}</span>
                <span className="px-1 rounded bg-rose-600 text-white">{card.rarity}</span>
              </div>
              <div className="w-full aspect-[2/3] rounded-xl bg-slate-950 border border-pink-100 flex items-center justify-center overflow-hidden mb-1">
                {card.imageUrl ? (
                  <img src={card.imageUrl} alt={card.name} className="w-full h-full object-contain" />
                ) : (
                  <span className="text-3xl">{card.emoji}</span>
                )}
              </div>
              <div className="text-[10px] font-extrabold truncate text-slate-800 dark:text-slate-100">
                {card.name}
              </div>
              <div className="text-[10px] font-mono font-bold text-amber-600">
                AP {card.appealPoints}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
});

/**
 * Individual Outfit Card Frame Component — faithful to the PR card frame in the user's screenshots
 */
const AikatsuIndividualCardFrame: React.FC<{
  card: AikatsuOutfitCard;
  ownedQty: number;
  isEquipped: boolean;
  cost: number;
  unitLabel: string;
  payCurrency: ShopPayCurrency;
  dreamRank: KonpeitoTier;
  candyRank: CandyTier;
  starRank: StarTier;
  onBuy: (card: AikatsuOutfitCard) => void;
  onEquip: (card: AikatsuOutfitCard) => void;
  onInspect: (card: AikatsuOutfitCard) => void;
  onDeleteCustom?: (card: AikatsuOutfitCard) => void;
}> = React.memo(
  ({
    card,
    ownedQty,
    isEquipped,
    cost,
    unitLabel,
    payCurrency,
    dreamRank,
    candyRank,
    starRank,
    onBuy,
    onEquip,
    onInspect,
    onDeleteCustom,
  }) => {
    const slotLabel = card.slotLabel || card.category.toUpperCase();
    const styleText = card.styleLabel || `${card.auraType} / Gorgeous`;
    const starCount = card.stars || 5;

    return (
      <div
        className="tbgm-perf-grid-card relative rounded-3xl p-3.5 border-2 shadow-lg hover:shadow-2xl transition-all flex flex-col justify-between bg-white/95 dark:bg-slate-900/95"
        style={{
          borderColor: isEquipped ? '#e11d48' : card.secondaryColor,
          background: `linear-gradient(165deg, ${card.primaryColor}85 0%, #ffffff 48%, ${card.primaryColor}65 100%)`,
        }}
      >
        <div>
          {/* Top Slot Header Bar: TOPS / BOTTOMS / SHOES + PR + Card Code */}
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span
              className="px-2.5 py-0.5 rounded-xl text-white font-display font-extrabold text-[11px] tracking-wider shadow-xs"
              style={{ backgroundColor: card.accentColor }}
            >
              ✦ {slotLabel} ✦
            </span>

            <div className="flex items-center gap-1">
              <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-amber-300 font-mono font-extrabold text-[11px] shadow-xs">
                {card.code}
              </span>
              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border ${RARITY_BADGE_STYLES[card.rarity]}`}>
                {card.rarity}
              </span>
              {card.isCustom && onDeleteCustom && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteCustom(card);
                  }}
                  className="p-1 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200 cursor-pointer"
                  title="Xoá thẻ tự tải lên"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Dedicated Full Vertical Card Frame (Uncropped 504x765 proportion) */}
          <div
            onClick={() => onInspect(card)}
            className="relative w-full aspect-[504/765] rounded-2xl border-2 border-white bg-slate-950/90 shadow-md flex flex-col items-center justify-center overflow-hidden cursor-pointer group"
            style={{
              boxShadow: `0 6px 20px -6px ${card.secondaryColor}66`,
            }}
          >
            {card.imageUrl ? (
              <img
                src={card.imageUrl}
                alt={card.name}
                loading="lazy"
                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full bg-white/95 flex flex-col items-center justify-center text-center p-3 space-y-2">
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center text-5xl shadow border-2 border-white transition-transform duration-300 group-hover:scale-110"
                  style={{
                    background: `radial-gradient(circle, #ffffff 20%, ${card.primaryColor} 80%, ${card.secondaryColor} 100%)`,
                  }}
                >
                  {card.emoji}
                </div>
                <span
                  className="px-3 py-0.5 rounded-full text-[11px] font-extrabold text-white"
                  style={{ backgroundColor: card.accentColor }}
                >
                  {card.brand}
                </span>
                <p className="text-[11px] text-slate-600 line-clamp-2 px-2">
                  {card.description}
                </p>
              </div>
            )}

            {/* Quick Zoom Badge on hover */}
            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-black/65 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
              <ZoomIn className="w-3 h-3" />
              <span>HD</span>
            </span>
          </div>

          {/* Card Spec Plaque matching the screenshot layout: Title, Style, 5 Stars, Appeal Point, Code Plaque */}
          <div className="mt-2.5 p-2.5 rounded-2xl border border-white/90 bg-white/90 dark:bg-slate-800/95 shadow-xs space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <h4 className="font-display font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                {card.name}
              </h4>
              {ownedQty > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-extrabold shrink-0">
                  ×{ownedQty}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200 truncate">
                  Style: {styleText}
                </div>
                <div className="text-amber-400 text-xs tracking-wider leading-none">
                  {'★'.repeat(starCount)}
                </div>
                <div className="pt-0.5">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-white font-mono font-extrabold text-[11px] shadow-2xs"
                    style={{ backgroundColor: card.accentColor }}
                  >
                    <span>✦</span>
                    <span>{card.code}</span>
                    <span>✦</span>
                  </span>
                </div>
              </div>

              <div className="shrink-0 px-2.5 py-1.5 rounded-xl border border-indigo-200 dark:border-slate-700 bg-indigo-50/70 dark:bg-slate-900 text-center">
                <div className="text-[9px] font-bold text-slate-500 uppercase leading-none">
                  Appeal Point
                </div>
                <div className="font-mono font-extrabold text-base text-indigo-950 dark:text-amber-300 leading-tight mt-0.5">
                  {card.appealPoints}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Price & Action Buttons */}
        <div className="mt-2.5 pt-2 border-t border-pink-200/70 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-slate-500">Giá sưu tầm:</span>
            <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-mono">
              <span>{cost.toLocaleString('vi-VN')}</span>
              <ShopCurrencyMiniIcon
                payCurrency={payCurrency}
                dreamRank={dreamRank}
                candyRank={candyRank}
                starRank={starRank}
              />
              <span className="text-[10px]">{unitLabel}</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onBuy(card)}
              className="h-8 px-2.5 rounded-xl bakery-btn-primary text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>{ownedQty > 0 ? 'Mua +1' : 'Sưu tầm'}</span>
            </button>
            <button
              type="button"
              onClick={() => onEquip(card)}
              className={`h-8 px-2.5 rounded-xl text-[11px] font-extrabold border inline-flex items-center justify-center gap-1 cursor-pointer ${
                isEquipped
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-white hover:bg-pink-50 text-rose-700 border-pink-300'
              }`}
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>{isEquipped ? 'Đang mặc' : 'Mặc thử'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
);

export const AikatsuWorldView: React.FC<AikatsuWorldViewProps> = ({ onBack }) => {
  const { characters, entertainment, updateEntertainment, rewardActivity, pushToast } = useBakery();

  const [activeTab, setActiveTab] = useState<AikatsuTab>('cards');
  const [customCards, setCustomCards] = useState<AikatsuOutfitCard[]>(() => loadCustomAikatsuCards());
  const [equippedCoord, setEquippedCoord] = useState<EquippedAikatsuCoord>(() => loadEquippedCoord());
  const [studio, setStudio] = useState<LoveDreamStudioState>(() => loadLoveDreamStudioState());

  const [searchQuery, setSearchQuery] = useState('');
  const [auraFilter, setAuraFilter] = useState<'ALL' | AikatsuAuraType>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | AikatsuCardCategory>('ALL');
  const [ownershipFilter, setOwnershipFilter] = useState<'ALL' | 'OWNED' | 'FAVORITE'>('ALL');
  const [brandFilter, setBrandFilter] = useState<string>('ALL');
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [inspectedCard, setInspectedCard] = useState<AikatsuOutfitCard | null>(null);
  const [inspectedSheetUrl, setInspectedSheetUrl] = useState<{ title: string; url: string } | null>(null);
  const [showVault, setShowVault] = useState(false);

  const updateStudio = useCallback((updater: (prev: LoveDreamStudioState) => LoveDreamStudioState) => {
    setStudio((prev) => {
      const next = updater(prev);
      saveLoveDreamStudioState(next);
      return next;
    });
  }, []);

  // Rehydrate automatically when App <-> Web sync pulls updated Love Dream modules
  useEffect(() => {
    const onSynced = (ev: Event) => {
      const detail = (ev as CustomEvent<{ key?: string; internalMutation?: boolean }>).detail;
      if (detail?.internalMutation) return;
      if (!detail?.key || detail.key === LOVE_DREAM_STUDIO_STORAGE_KEY) {
        setStudio(loadLoveDreamStudioState());
      }
      if (!detail?.key || detail.key === CUSTOM_CARDS_STORAGE_KEY) {
        setCustomCards(loadCustomAikatsuCards());
      }
      if (!detail?.key || detail.key === EQUIPPED_COORD_STORAGE_KEY) {
        setEquippedCoord(loadEquippedCoord());
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced);
    return () => window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced);
  }, []);

  // Payment currency state
  const [payCurrency, setPayCurrency] = useState<ShopPayCurrency>('dream');
  const [dreamRank, setDreamRank] = useState<KonpeitoTier>('F');
  const [candyRank, setCandyRank] = useState<CandyTier>('F');
  const [starRank, setStarRank] = useState<StarTier>('F');

  // Batch upload / grid slicer state for custom Outfit cards
  const [uploadNamePrefix, setUploadNamePrefix] = useState('Love Dream PR Coord');
  const [uploadCodePrefix, setUploadCodePrefix] = useState('LD-01');
  const [uploadBrand, setUploadBrand] = useState('Synthetic Dream');
  const [uploadAura, setUploadAura] = useState<AikatsuAuraType>('Cool');
  const [uploadCategory, setUploadCategory] = useState<AikatsuCardCategory>('Top');
  const [uploadRarity, setUploadRarity] = useState<AikatsuRarity>('PR');
  const [sliceMode, setSliceMode] = useState<'pr-3card' | 'grid'>('pr-3card');
  const [gridRows, setGridRows] = useState(1);
  const [gridCols, setGridCols] = useState(3);
  const [isProcessingUpload, setIsProcessingUpload] = useState(false);

  // Stage performance state
  const [stageResult, setStageResult] = useState<{
    score: number;
    appealTitle: string;
    rewardCoins: number;
    bonusNotes?: string[];
  } | null>(null);

  const allCards = useMemo(() => {
    return [
      ...customCards.filter((c) => (c.category as string) !== 'Accessory'),
      ...DEFAULT_AIKATSU_OUTFIT_CARDS,
    ];
  }, [customCards]);

  const cardsById = useMemo(() => {
    return new Map(allCards.map((c) => [c.id, c]));
  }, [allCards]);

  const favoriteSet = useMemo(() => new Set(studio.favoriteCardIds), [studio.favoriteCardIds]);
  const ownedStudioSet = useMemo(() => new Set(studio.ownedCardIds), [studio.ownedCardIds]);

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCards.filter((c) => {
      if (auraFilter !== 'ALL' && c.auraType !== auraFilter) return false;
      if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
      if (brandFilter !== 'ALL' && c.brand !== brandFilter) return false;
      if (ownershipFilter === 'FAVORITE' && !favoriteSet.has(c.id)) return false;
      if (ownershipFilter === 'OWNED') {
        const invOwned = (entertainment.inventory || []).some((i) => i.id === c.id && (i.quantity || 0) > 0);
        if (!invOwned && !ownedStudioSet.has(c.id)) return false;
      }
      if (q) {
        const hay = `${c.code} ${c.name} ${c.brand} ${c.coordSet} ${c.styleLabel || ''} ${c.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allCards,
    auraFilter,
    categoryFilter,
    brandFilter,
    ownershipFilter,
    favoriteSet,
    ownedStudioSet,
    entertainment.inventory,
    searchQuery,
  ]);

  const filteredCardIdsSet = useMemo(() => {
    return new Set(filteredCards.map((c) => c.id));
  }, [filteredCards]);

  const inventoryQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of entertainment.inventory || []) {
      map.set(item.id, item.quantity || 0);
    }
    return map;
  }, [entertainment.inventory]);

  const getCardPaymentInfo = useCallback(
    (basePrice: number) => {
      const normalizedBase = Math.max(800, basePrice);
      if (payCurrency === 'dream') {
        const info = getDreamTierDisplayInfo(dreamRank, entertainment);
        return { cost: normalizedBase, unitLabel: `Dream (${info.displayName})` };
      }
      if (payCurrency === 'candy') {
        const info = getCandyTierDisplayInfo(candyRank, entertainment);
        return { cost: normalizedBase, unitLabel: `Candy (${info.displayName})` };
      }
      const info = getStarTierDisplayInfo(starRank, entertainment);
      return { cost: normalizedBase, unitLabel: `Star (${info.displayName})` };
    },
    [payCurrency, dreamRank, candyRank, starRank, entertainment]
  );

  const currentCurrencyBalance = useMemo(() => {
    if (payCurrency === 'dream') {
      return getDreamTierBalance(dreamRank, entertainment);
    }
    if (payCurrency === 'candy') {
      return getCandyTierBalance(candyRank, entertainment);
    }
    return getStarTierBalance(starRank, entertainment);
  }, [payCurrency, dreamRank, candyRank, starRank, entertainment]);

  const handleBuyCard = useCallback(
    (card: AikatsuOutfitCard) => {
      const { cost, unitLabel } = getCardPaymentInfo(card.price);
      if (currentCurrencyBalance < cost) {
        pushToast(`Chưa đủ ${cost.toLocaleString('vi-VN')} ${unitLabel} để sưu tầm thẻ ${card.code}!`, 'error');
        return;
      }

      updateEntertainment((prev: EntertainmentState) => {
        const nextInv = [...(prev.inventory || [])];
        const idx = nextInv.findIndex((i) => i.id === card.id);
        if (idx >= 0) {
          nextInv[idx] = { ...nextInv[idx], quantity: (nextInv[idx].quantity || 1) + 1 };
        } else {
          nextInv.push({
            id: card.id,
            name: `[${card.code}] ${card.name}`,
            emoji: card.emoji,
            category: 'accessory',
            rarity: card.rarity === 'SPR' || card.rarity === 'PR' ? 'Huyền Thoại' : 'Sử Thi',
            quantity: 1,
            description: `${card.brand} · Style: ${card.styleLabel || card.auraType} · AP ${card.appealPoints}`,
          });
        }

        if (payCurrency === 'dream') {
          const nextDreamBalances = DREAM_TIERS.reduce(
            (acc, t) => {
              acc[t] = getDreamTierBalance(t, prev);
              return acc;
            },
            { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
          );
          nextDreamBalances[dreamRank] = Math.max(0, (nextDreamBalances[dreamRank] || 0) - cost);
          return {
            ...prev,
            coins: nextDreamBalances.A,
            konpeitoS: nextDreamBalances.S,
            konpeitoSPlus: nextDreamBalances['S+'],
            dreamBalances: nextDreamBalances,
            inventory: nextInv,
          };
        }
        if (payCurrency === 'candy') {
          const nextCandyBalances = {
            ...DEFAULT_CANDY_BALANCES,
            F: prev.candyBalances?.F ?? prev.secondaryHeartCoins ?? 0,
            ...(prev.candyBalances || {}),
          };
          nextCandyBalances[candyRank] = Math.max(0, (nextCandyBalances[candyRank] || 0) - cost);
          return {
            ...prev,
            secondaryHeartCoins: nextCandyBalances.F,
            candyBalances: nextCandyBalances,
            inventory: nextInv,
          };
        }
        const nextStarBalances = {
          ...DEFAULT_STAR_BALANCES,
          ...(prev.starBalances || {}),
        };
        nextStarBalances[starRank] = Math.max(0, (nextStarBalances[starRank] || 0) - cost);
        return {
          ...prev,
          starBalances: nextStarBalances,
          inventory: nextInv,
        };
      });

      updateStudio((prev) => ({
        ...prev,
        ownedCardIds: Array.from(new Set([...prev.ownedCardIds, card.id])),
        brandAffinityXp: {
          ...prev.brandAffinityXp,
          [card.brand]: (prev.brandAffinityXp[card.brand] || 0) + 25,
        },
      }));

      rewardActivity({
        locationId: 'aikatsu-world',
        coins: 420,
        exp: 380,
        toastText: `Đã sưu tầm thẻ [${card.code}] ${card.name} vào Túi Đồ! 🌟`,
      });
    },
    [
      getCardPaymentInfo,
      currentCurrencyBalance,
      pushToast,
      updateEntertainment,
      updateStudio,
      rewardActivity,
      payCurrency,
      dreamRank,
      candyRank,
      starRank,
    ]
  );

  const spendCurrency = useCallback(
    (cost: number, reasonLabel: string): boolean => {
      const { unitLabel } = getCardPaymentInfo(cost);
      if (currentCurrencyBalance < cost) {
        pushToast(`Chưa đủ ${cost.toLocaleString('vi-VN')} ${unitLabel} cho ${reasonLabel}!`, 'error');
        return false;
      }
      updateEntertainment((prev: EntertainmentState) => {
        if (payCurrency === 'dream') {
          const nextDreamBalances = DREAM_TIERS.reduce(
            (acc, t) => {
              acc[t] = getDreamTierBalance(t, prev);
              return acc;
            },
            { ...DEFAULT_DREAM_BALANCES } as Record<KonpeitoTier, number>
          );
          nextDreamBalances[dreamRank] = Math.max(0, (nextDreamBalances[dreamRank] || 0) - cost);
          return {
            ...prev,
            coins: nextDreamBalances.A,
            konpeitoS: nextDreamBalances.S,
            konpeitoSPlus: nextDreamBalances['S+'],
            dreamBalances: nextDreamBalances,
          };
        }
        if (payCurrency === 'candy') {
          const nextCandyBalances = {
            ...DEFAULT_CANDY_BALANCES,
            F: prev.candyBalances?.F ?? prev.secondaryHeartCoins ?? 0,
            ...(prev.candyBalances || {}),
          };
          nextCandyBalances[candyRank] = Math.max(0, (nextCandyBalances[candyRank] || 0) - cost);
          return {
            ...prev,
            secondaryHeartCoins: nextCandyBalances.F,
            candyBalances: nextCandyBalances,
          };
        }
        const nextStarBalances = {
          ...DEFAULT_STAR_BALANCES,
          ...(prev.starBalances || {}),
        };
        nextStarBalances[starRank] = Math.max(0, (nextStarBalances[starRank] || 0) - cost);
        return {
          ...prev,
          starBalances: nextStarBalances,
        };
      });
      return true;
    },
    [
      getCardPaymentInfo,
      currentCurrencyBalance,
      pushToast,
      updateEntertainment,
      payCurrency,
      dreamRank,
      candyRank,
      starRank,
    ]
  );

  const addCardToInventory = useCallback(
    (card: AikatsuOutfitCard, count = 1) => {
      updateEntertainment((prev: EntertainmentState) => {
        const nextInv = [...(prev.inventory || [])];
        const idx = nextInv.findIndex((i) => i.id === card.id);
        if (idx >= 0) {
          nextInv[idx] = { ...nextInv[idx], quantity: (nextInv[idx].quantity || 1) + count };
        } else {
          nextInv.push({
            id: card.id,
            name: `[${card.code}] ${card.name}`,
            emoji: card.emoji,
            category: 'accessory',
            rarity: card.rarity === 'SPR' || card.rarity === 'PR' ? 'Huyền Thoại' : 'Sử Thi',
            quantity: count,
            description: `${card.brand} · Style: ${card.styleLabel || card.auraType} · AP ${card.appealPoints}`,
          });
        }
        return { ...prev, inventory: nextInv };
      });
    },
    [updateEntertainment]
  );

  const handleEquipCard = useCallback(
    (card: AikatsuOutfitCard) => {
      setEquippedCoord((prev) => {
        const next = { ...prev };
        if (card.category === 'Full Coord') {
          next.fullCoordId = card.id;
        } else if (card.category === 'Top') {
          next.topId = card.id;
          next.fullCoordId = null;
        } else if (card.category === 'Bottom') {
          next.bottomId = card.id;
          next.fullCoordId = null;
        } else if (card.category === 'Shoes') {
          next.shoesId = card.id;
          next.fullCoordId = null;
        }
        try {
          window.localStorage.setItem(EQUIPPED_COORD_STORAGE_KEY, JSON.stringify(next));
          notifyLocalModuleMutated(EQUIPPED_COORD_STORAGE_KEY);
        } catch {
          // ignore
        }
        return next;
      });
      pushToast(`Đã trang bị thẻ [${card.code}] ${card.name} trong Phòng Thay Đồ Love Dream! 👗✨`, 'sparkle');
    },
    [pushToast]
  );

  const handleEquipCoordIds = useCallback(
    (next: EquippedAikatsuCoord, label: string) => {
      setEquippedCoord(next);
      try {
        window.localStorage.setItem(EQUIPPED_COORD_STORAGE_KEY, JSON.stringify(next));
        notifyLocalModuleMutated(EQUIPPED_COORD_STORAGE_KEY);
      } catch {
        // ignore
      }
      pushToast(`Đã mặc bộ "${label}" vào Phòng Thay Đồ Love Dream! 👗✨`, 'sparkle');
      setActiveTab('fitting');
    },
    [pushToast]
  );

  const handleEquipFullCollection = useCallback(
    (cardIds: string[], title: string) => {
      setEquippedCoord((prev) => {
        const next = { ...prev, fullCoordId: null };
        for (const id of cardIds) {
          const c = cardsById.get(id);
          if (!c) continue;
          if (c.category === 'Top') next.topId = c.id;
          if (c.category === 'Bottom') next.bottomId = c.id;
          if (c.category === 'Shoes') next.shoesId = c.id;
        }
        try {
          window.localStorage.setItem(EQUIPPED_COORD_STORAGE_KEY, JSON.stringify(next));
          notifyLocalModuleMutated(EQUIPPED_COORD_STORAGE_KEY);
        } catch {
          // ignore
        }
        return next;
      });
      pushToast(`Đã mặc thử trọn bộ 3 món ${title}! 🦋✨`, 'sparkle');
    },
    [cardsById, pushToast]
  );

  const handleAddSynthesizedCard = useCallback((card: AikatsuOutfitCard) => {
    setCustomCards((prev) => {
      const next = [card, ...prev];
      saveCustomAikatsuCards(next);
      return next;
    });
  }, []);

  const handleToggleFavoriteCard = useCallback(
    (cardId: string) => {
      updateStudio((prev) => {
        const exists = prev.favoriteCardIds.includes(cardId);
        return {
          ...prev,
          favoriteCardIds: exists
            ? prev.favoriteCardIds.filter((id) => id !== cardId)
            : [...prev.favoriteCardIds, cardId],
        };
      });
    },
    [updateStudio]
  );

  const handleDeleteCustomCard = useCallback(
    (card: AikatsuOutfitCard) => {
      setCustomCards((prev) => {
        const next = prev.filter((c) => c.id !== card.id);
        saveCustomAikatsuCards(next);
        return next;
      });
      pushToast(`Đã xoá thẻ ${card.code} khỏi bộ sưu tập tự tải lên.`, 'info');
    },
    [pushToast]
  );

  /**
   * Upload single or multiple images OR automatically slice a 3-card PR sheet (TOPS / BOTTOMS / SHOES)
   */
  const handleFilesUpload = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      setIsProcessingUpload(true);
      try {
        const generated: AikatsuOutfitCard[] = [];
        let nextSerial =
          allCards.reduce((max, c) => Math.max(max, c.serialNumber || 0), 110) + 1;

        const brandObj =
          AIKATSU_BRANDS.find((b) => b.name === uploadBrand) || AIKATSU_BRANDS[0];

        const prSlots: Array<{
          slotLabel: 'TOPS' | 'BOTTOMS' | 'SHOES';
          category: AikatsuCardCategory;
          suffix: string;
          xRatio: number;
          yRatio: number;
          wRatio: number;
          hRatio: number;
          ap: number;
          style: string;
        }> = [
          {
            slotLabel: 'TOPS',
            category: 'Top',
            suffix: 'TOP',
            xRatio: 18 / 1536,
            yRatio: 220 / 1024,
            wRatio: 504 / 1536,
            hRatio: 765 / 1024,
            ap: 970,
            style: `${uploadAura} / Gorgeous`,
          },
          {
            slotLabel: 'BOTTOMS',
            category: 'Bottom',
            suffix: 'SKIRT',
            xRatio: 516 / 1536,
            yRatio: 220 / 1024,
            wRatio: 504 / 1536,
            hRatio: 765 / 1024,
            ap: 990,
            style: `Gorgeous / ${uploadAura}`,
          },
          {
            slotLabel: 'SHOES',
            category: 'Shoes',
            suffix: 'SHOES',
            xRatio: 1014 / 1536,
            yRatio: 220 / 1024,
            wRatio: 504 / 1536,
            hRatio: 765 / 1024,
            ap: 950,
            style: `Premium / ${uploadAura}`,
          },
        ];

        for (let fIdx = 0; fIdx < files.length; fIdx += 1) {
          const file = files[fIdx];
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Không đọc được ảnh'));
            reader.readAsDataURL(file);
          });

          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error('Ảnh không hợp lệ'));
            el.src = dataUrl;
          });

          if (sliceMode === 'pr-3card') {
            for (let sIdx = 0; sIdx < prSlots.length; sIdx += 1) {
              const slot = prSlots[sIdx];
              const sx = Math.round(img.width * slot.xRatio);
              const sy = Math.round(img.height * slot.yRatio);
              const sw = Math.round(img.width * slot.wRatio);
              const sh = Math.round(img.height * slot.hRatio);

              const canvas = document.createElement('canvas');
              const targetH = 765;
              const scale = Math.min(1, targetH / Math.max(1, sh));
              canvas.width = Math.max(160, Math.round(sw * scale));
              canvas.height = Math.max(240, Math.round(sh * scale));
              const ctx = canvas.getContext('2d');
              if (!ctx) continue;
              ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

              const croppedUrl = canvas.toDataURL('image/webp', 0.9);
              const codeStr = `${uploadCodePrefix.trim() || 'LD-01'}-${String(sIdx + 1).padStart(3, '0')}`;
              generated.push({
                id: `ak-custom-${Date.now()}-${nextSerial}`,
                code: codeStr,
                serialNumber: nextSerial,
                name: `${uploadNamePrefix.toUpperCase()} ${slot.suffix}`,
                coordSet: `${uploadNamePrefix} Set`,
                brand: uploadBrand,
                auraType: uploadAura,
                category: slot.category,
                slotLabel: slot.slotLabel,
                styleLabel: slot.style,
                stars: 5,
                rarity: uploadRarity,
                appealPoints: slot.ap,
                price: 1200,
                emoji: brandObj.emoji,
                primaryColor: '#fce7f3',
                secondaryColor: brandObj.color,
                accentColor: brandObj.color,
                imageUrl: croppedUrl,
                description: `Thẻ Love Dream Outfit Card [${codeStr}] ${uploadNamePrefix} ${slot.suffix} thuộc bộ ${uploadBrand}.`,
                specialAppeal: `${uploadBrand} Starlight Appeal ✨`,
                isCustom: true,
              });
              nextSerial += 1;
            }
          } else {
            const rows = Math.max(1, Math.min(6, gridRows));
            const cols = Math.max(1, Math.min(6, gridCols));
            const cellW = Math.floor(img.width / cols);
            const cellH = Math.floor(img.height / rows);

            let itemCounter = 1;
            for (let r = 0; r < rows; r += 1) {
              for (let c = 0; c < cols; c += 1) {
                const canvas = document.createElement('canvas');
                const targetMax = 680;
                const scale = Math.min(1, targetMax / Math.max(cellW, cellH));
                canvas.width = Math.max(140, Math.round(cellW * scale));
                canvas.height = Math.max(140, Math.round(cellH * scale));
                const ctx = canvas.getContext('2d');
                if (!ctx) continue;
                ctx.drawImage(
                  img,
                  c * cellW,
                  r * cellH,
                  cellW,
                  cellH,
                  0,
                  0,
                  canvas.width,
                  canvas.height
                );
                const croppedUrl = canvas.toDataURL('image/webp', 0.9);
                const codeStr = `${uploadCodePrefix.trim() || 'LD-01'}-${String(itemCounter).padStart(3, '0')}`;
                generated.push({
                  id: `ak-custom-${Date.now()}-${nextSerial}`,
                  code: codeStr,
                  serialNumber: nextSerial,
                  name: `${uploadNamePrefix} (${codeStr})`,
                  coordSet: `${uploadNamePrefix} Set`,
                  brand: uploadBrand,
                  auraType: uploadAura,
                  category: uploadCategory,
                  slotLabel:
                    uploadCategory === 'Top'
                      ? 'TOPS'
                      : uploadCategory === 'Bottom'
                        ? 'BOTTOMS'
                        : uploadCategory === 'Shoes'
                          ? 'SHOES'
                          : 'FULL COORD',
                  styleLabel: `${uploadAura} / Gorgeous`,
                  stars: 5,
                  rarity: uploadRarity,
                  appealPoints: 970,
                  price: 1200,
                  emoji: brandObj.emoji,
                  primaryColor: '#fce7f3',
                  secondaryColor: brandObj.color,
                  accentColor: brandObj.color,
                  imageUrl: croppedUrl,
                  description: `Thẻ Love Dream Outfit Card [${codeStr}] thuộc thương hiệu ${uploadBrand}.`,
                  specialAppeal: `${uploadBrand} Starlight Appeal ✨`,
                  isCustom: true,
                });
                nextSerial += 1;
                itemCounter += 1;
              }
            }
          }
        }

        if (generated.length > 0) {
          setCustomCards((prev) => {
            const next = [...generated, ...prev];
            saveCustomAikatsuCards(next);
            return next;
          });
          pushToast(
            `Đã tách thành công ${generated.length} ô khung thẻ Love Dream Outfit Card riêng lẻ kèm mã số! 🎀✨`,
            'sparkle'
          );
          setActiveTab('cards');
        }
      } catch {
        pushToast('Không thể xử lý file ảnh vừa chọn, anh thử chọn ảnh JPG/PNG khác nhé!', 'error');
      } finally {
        setIsProcessingUpload(false);
      }
    },
    [
      allCards,
      gridCols,
      gridRows,
      pushToast,
      sliceMode,
      uploadAura,
      uploadBrand,
      uploadCategory,
      uploadCodePrefix,
      uploadNamePrefix,
      uploadRarity,
    ]
  );

  const equippedCardsList = useMemo(() => {
    const list: AikatsuOutfitCard[] = [];
    if (equippedCoord.fullCoordId && cardsById.has(equippedCoord.fullCoordId)) {
      list.push(cardsById.get(equippedCoord.fullCoordId)!);
    } else {
      if (equippedCoord.topId && cardsById.has(equippedCoord.topId)) list.push(cardsById.get(equippedCoord.topId)!);
      if (equippedCoord.bottomId && cardsById.has(equippedCoord.bottomId)) list.push(cardsById.get(equippedCoord.bottomId)!);
      if (equippedCoord.shoesId && cardsById.has(equippedCoord.shoesId)) list.push(cardsById.get(equippedCoord.shoesId)!);
    }
    return list;
  }, [cardsById, equippedCoord]);

  const hasFullCoordBonus = useMemo(() => {
    return (
      Boolean(equippedCoord.fullCoordId && cardsById.has(equippedCoord.fullCoordId)) ||
      (Boolean(equippedCoord.topId && cardsById.has(equippedCoord.topId)) &&
        Boolean(equippedCoord.bottomId && cardsById.has(equippedCoord.bottomId)) &&
        Boolean(equippedCoord.shoesId && cardsById.has(equippedCoord.shoesId)))
    );
  }, [cardsById, equippedCoord]);

  const totalEquippedAppeal = useMemo(() => {
    const cardsSum = equippedCardsList.reduce(
      (sum, c) => sum + getCardEffectiveAppeal(c, studio.cardStars),
      0
    );
    const fullBonus = hasFullCoordBonus ? FULL_COORD_BONUS : 0;
    const auraBonus = studio.activeBrandAura ? 300 : 0;
    return cardsSum + fullBonus + auraBonus;
  }, [equippedCardsList, hasFullCoordBonus, studio.activeBrandAura, studio.cardStars]);

  const handlePerformOnStage = useCallback(() => {
    const todayKey = getLocalDateKey(new Date());
    const horoscope = getDailyCoordHoroscope(todayKey);
    const horoscopeActive = studio.horoscopeDrawnDate === todayKey;
    const horoscopeMatch =
      horoscopeActive &&
      equippedCardsList.some(
        (c) => c.auraType === horoscope.luckyAura || c.brand === horoscope.luckyBrand
      );
    const baseBonus = Math.floor(Math.random() * 450) + 350;
    const fortuneBonus = horoscopeMatch ? Math.round(totalEquippedAppeal * 0.3) : 0;
    const totalScore = totalEquippedAppeal + baseBonus + fortuneBonus;
    const mainCard = equippedCardsList[0] || DEFAULT_AIKATSU_OUTFIT_CARDS[0];
    const bonusNotes: string[] = [];
    if (hasFullCoordBonus) bonusNotes.push(`Full Bộ 3 Món +${FULL_COORD_BONUS} AP`);
    if (studio.activeBrandAura) bonusNotes.push(`Hào Quang ${studio.activeBrandAura} +300 AP`);
    if (horoscopeMatch) bonusNotes.push(`Bói Phong Cách +30% (+${fortuneBonus} AP)`);

    const rewardCoins = horoscopeMatch ? 585 : 450;
    setStageResult({
      score: totalScore,
      appealTitle: mainCard.specialAppeal,
      rewardCoins,
      bonusNotes,
    });
    updateStudio((prev) => ({
      ...prev,
      brandAffinityXp: {
        ...prev.brandAffinityXp,
        [mainCard.brand]: (prev.brandAffinityXp[mainCard.brand] || 0) + 35,
      },
      starlightEssence: prev.starlightEssence + 10,
    }));
    rewardActivity({
      locationId: 'aikatsu-world',
      coins: rewardCoins,
      exp: 380,
      toastText: `Biểu diễn Sân Khấu Love Dream Live với [${mainCard.code}] ${mainCard.name} (Điểm Appeal: ${totalScore.toLocaleString('vi-VN')} AP)! 🎤✨`,
    });
  }, [
    equippedCardsList,
    hasFullCoordBonus,
    rewardActivity,
    studio.activeBrandAura,
    studio.horoscopeDrawnDate,
    totalEquippedAppeal,
    updateStudio,
  ]);

  return (
    <div className="tbgm-love-dream-scope rounded-3xl p-3 sm:p-5 space-y-5 pb-16 shadow-xl">
      {/* Header Banner + TOP SEARCH BAR */}
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-purple-300/80 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="h-10 px-3.5 rounded-2xl border border-purple-300 bg-white/55 hover:bg-white/75 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại</span>
            </button>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 text-white tbgm-permanent-white text-[11px] font-extrabold shadow-sm">
                <span>🦋 LOVE DREAM OUTFIT CARD SYSTEM</span>
              </div>
              <h1 className="font-display font-extrabold text-xl sm:text-2xl text-black mt-1">
                Love Dream Outfit Card System
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowVault((v) => !v)}
              className="h-10 px-3.5 rounded-2xl border border-purple-300 bg-white/55 hover:bg-white/75 text-black text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Đổi Tiền / Kho Rank</span>
            </button>
          </div>
        </div>

        {/* TOP CARD SEARCH & FILTER BAR — PUSHED RIGHT TO THE TOP OF THE FEATURE */}
        <div className="p-3.5 sm:p-4 rounded-2xl border-2 border-purple-300/75 bg-white/40 backdrop-blur-xs shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-rose-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="🔍 Tìm nhanh thẻ Card theo mã (SD-01-001, FM-01-004, BP-01-001, SA-01-001, BA-01-001...), tên món, bộ sưu tập..."
                className="w-full h-10 pl-10 pr-9 rounded-2xl border-2 border-pink-200 focus:border-rose-500 bg-rose-50/40 dark:bg-slate-800 text-xs sm:text-sm font-bold outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200 cursor-pointer"
                  title="Xoá từ khoá"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="h-10 px-3.5 rounded-2xl border-2 border-pink-200 bg-white dark:bg-slate-800 text-xs font-extrabold cursor-pointer"
            >
              <option value="ALL">Tất cả Bộ Sưu Tập ({AIKATSU_BRANDS.length})</option>
              {AIKATSU_BRANDS.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.emoji} {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-pink-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(['ALL', 'Top', 'Bottom', 'Shoes'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`h-8 px-3 rounded-xl text-xs font-extrabold border cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                    categoryFilter === cat
                      ? 'bg-gradient-to-r from-indigo-600 to-rose-500 text-white border-rose-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 border-pink-200 text-slate-700 dark:text-slate-200 hover:bg-pink-50'
                  }`}
                >
                  {cat === 'ALL'
                    ? `Tất cả thẻ (${allCards.length})`
                    : cat === 'Top'
                      ? '✦ TOPS (Áo)'
                      : cat === 'Bottom'
                        ? '✦ BOTTOMS (Váy)'
                        : '✦ SHOES (Giày)'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'OWNED', 'FAVORITE'] as const).map((own) => (
                <button
                  key={own}
                  type="button"
                  onClick={() => setOwnershipFilter(own)}
                  className={`h-8 px-2.5 rounded-xl text-[11px] font-extrabold border cursor-pointer whitespace-nowrap shrink-0 ${
                    ownershipFilter === own
                      ? 'bg-indigo-600 text-white border-indigo-700'
                      : 'bg-white dark:bg-slate-800 border-pink-200 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {own === 'ALL' ? 'Mọi trạng thái' : own === 'OWNED' ? 'Đã sưu tầm' : `Yêu thích (${studio.favoriteCardIds.length})`}
                </button>
              ))}
              {(['ALL', 'Cool', 'Cute', 'Sexy', 'Pop'] as const).map((aura) => (
                <button
                  key={aura}
                  type="button"
                  onClick={() => setAuraFilter(aura)}
                  className={`h-8 px-2.5 rounded-xl text-[11px] font-extrabold border cursor-pointer whitespace-nowrap shrink-0 ${
                    auraFilter === aura
                      ? 'bg-rose-500 text-white border-rose-600'
                      : 'bg-white dark:bg-slate-800 border-pink-200 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {aura === 'ALL' ? 'Mọi Style' : aura}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Currency & Rank Selector Bar */}
        <div className="pt-2 border-t border-pink-200/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-rose-900 dark:text-rose-200">
              Chọn tiền thanh toán:
            </span>
            {(['dream', 'candy', 'star'] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setPayCurrency(cur)}
                className={`h-8 px-3 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  payCurrency === cur
                    ? 'bg-rose-500 text-white border-rose-600 shadow-sm'
                    : 'bg-white/85 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-pink-200'
                }`}
              >
                {cur === 'dream' && <KonpeitoIcon size="xs" tier={dreamRank} />}
                {cur === 'candy' && <CandyIcon size="xs" tier={candyRank} />}
                {cur === 'star' && <StarIcon size="xs" tier={starRank} />}
                <span className="capitalize">{cur}</span>
              </button>
            ))}

            {payCurrency === 'dream' && (
              <select
                value={dreamRank}
                onChange={(e) => setDreamRank(e.target.value as KonpeitoTier)}
                className="h-8 px-2.5 rounded-xl border border-pink-300 bg-white text-xs font-extrabold"
              >
                {DREAM_TIERS.map((t) => (
                  <option key={t} value={t}>
                    Rank {t}
                  </option>
                ))}
              </select>
            )}
            {payCurrency === 'candy' && (
              <select
                value={candyRank}
                onChange={(e) => setCandyRank(e.target.value as CandyTier)}
                className="h-8 px-2.5 rounded-xl border border-pink-300 bg-white text-xs font-extrabold"
              >
                {CANDY_TIERS.map((t) => (
                  <option key={t} value={t}>
                    Rank {t}
                  </option>
                ))}
              </select>
            )}
            {payCurrency === 'star' && (
              <select
                value={starRank}
                onChange={(e) => setStarRank(e.target.value as StarTier)}
                className="h-8 px-2.5 rounded-xl border border-pink-300 bg-white text-xs font-extrabold"
              >
                {STAR_TIERS.map((t) => (
                  <option key={t} value={t}>
                    Rank {t}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white/90 dark:bg-slate-800 border border-pink-200 text-xs font-extrabold">
            <span>Số dư hiện tại:</span>
            <span className="font-mono text-rose-600 dark:text-rose-300">
              {currentCurrencyBalance.toLocaleString('vi-VN')}
            </span>
            <ShopCurrencyMiniIcon
              payCurrency={payCurrency}
              dreamRank={dreamRank}
              candyRank={candyRank}
              starRank={starRank}
            />
          </div>
        </div>

        {/* Horizontal Scrollable 1-Row Navigation Tabs (16 Complete Love Dream Sections) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 -mx-1 px-1">
          {[
            { id: 'cards' as const, label: `🗂️ Tủ Thẻ (${filteredCards.length})` },
            { id: 'carousel' as const, label: '🎠 Băng Chuyền HD' },
            { id: 'fitting' as const, label: '👗 Phòng Thay Đồ (3 Ô)' },
            { id: 'stage' as const, label: '🎤 Sân Khấu Live' },
            { id: 'gacha' as const, label: '✨ Gacha & Album' },
            { id: 'lookbook' as const, label: `📖 My Lookbook (${studio.lookbook.length})` },
            { id: 'audition' as const, label: '👑 Đấu Trường Style' },
            { id: 'evolution' as const, label: '🌈 Hologram & Nâng Sao' },
            { id: 'atelier' as const, label: '🏭 Xưởng Chế Tác DR' },
            { id: 'runway' as const, label: '🏆 Giải Đấu 4 Mùa' },
            { id: 'magazine' as const, label: '📸 Bìa Tạp Chí' },
            { id: 'unit' as const, label: '🤝 Nhóm Idol Duo/Trio' },
            { id: 'horoscope' as const, label: '🔮 Bói Phong Cách' },
            { id: 'brands' as const, label: '💎 Xếp Hạng Brand' },
            { id: 'orders' as const, label: '🎁 Đơn Thiết Kế' },
            { id: 'upload' as const, label: '🖼️ Tách Khung Card' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h-10 px-4 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white border-rose-600 shadow-md'
                  : 'bg-white/85 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-pink-200 hover:bg-pink-50'
              }`}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {showVault && <KonpeitoVaultPanel />}

      {/* 11 NEW LOVE DREAM STUDIO PANELS */}
      {(activeTab === 'gacha' ||
        activeTab === 'lookbook' ||
        activeTab === 'audition' ||
        activeTab === 'evolution' ||
        activeTab === 'atelier' ||
        activeTab === 'runway' ||
        activeTab === 'magazine' ||
        activeTab === 'unit' ||
        activeTab === 'horoscope' ||
        activeTab === 'brands' ||
        activeTab === 'orders') && (
        <LoveDreamStudioPanels
          activeTab={activeTab}
          allCards={allCards}
          cardsById={cardsById}
          equippedCoord={equippedCoord}
          equippedCardsList={equippedCardsList}
          hasFullCoordBonus={hasFullCoordBonus}
          totalEquippedAppeal={totalEquippedAppeal}
          studio={studio}
          updateStudio={updateStudio}
          characters={characters}
          currentCurrencyBalance={currentCurrencyBalance}
          currencyUnitLabel={getCardPaymentInfo(1000).unitLabel}
          spendCurrency={spendCurrency}
          addCardToInventory={addCardToInventory}
          grantReward={(opts) =>
            rewardActivity({
              locationId: 'aikatsu-world',
              coins: opts.coins,
              exp: opts.exp,
              toastText: opts.toastText,
            })
          }
          onAddCustomCard={handleAddSynthesizedCard}
          onEquipCoordIds={handleEquipCoordIds}
          onEquipCard={handleEquipCard}
          onInspectCard={setInspectedCard}
          pushToast={pushToast}
        />
      )}

      {/* Always-accessible High-Res Horizontal Carousel when on 'carousel' */}
      {activeTab === 'carousel' && (
        <AikatsuHighResOutfitCarousel
          cards={filteredCards.length > 0 ? filteredCards : allCards}
          activeIndex={carouselIndex}
          onSelectIndex={setCarouselIndex}
          onEquipCard={handleEquipCard}
          onInspectCard={setInspectedCard}
        />
      )}

      {/* TAB 1: 3 FEATURED PR COLLECTION BOARDS + CUSTOM CARDS */}
      {activeTab === 'cards' && (
        <div className="space-y-6">
          {/* 3 FEATURED PR COLLECTIONS — EACH ITEM IN ITS OWN SEPARATE CARD BOX WITH CARD CODE */}
          <div className="space-y-6">
            {AIKATSU_FEATURED_COLLECTIONS.map((col) => {
              const colCards = col.cardIds
                .map((id) => cardsById.get(id))
                .filter((c): c is AikatsuOutfitCard => Boolean(c && filteredCardIdsSet.has(c.id)));

              if (colCards.length === 0) return null;

              return (
                <div
                  key={col.id}
                  className="bakery-card rounded-3xl p-4 sm:p-5 border-2 shadow-xl space-y-4 overflow-hidden"
                  style={{
                    borderColor: col.secondaryColor,
                  }}
                >
                  {/* Original PR Banner Image Header + Action Bar */}
                  <div className="rounded-2xl overflow-hidden border-2 border-white shadow-md bg-slate-950">
                    <img
                      src={col.bannerUrl}
                      alt={col.title}
                      className="w-full h-auto object-cover"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                        <span className={`px-2.5 py-0.5 rounded-lg border ${RARITY_BADGE_STYLES[col.rarity]}`}>
                          {col.rarity} COLLECTION
                        </span>
                        <span className="text-slate-800 dark:text-white font-display text-sm sm:text-base">
                          {col.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        ✦ {col.subtitle} — Đã tách 3 ô khung thẻ riêng lẻ: TOPS · BOTTOMS · SHOES kèm mã số chuẩn
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEquipFullCollection(col.cardIds, col.title)}
                        className="h-9 px-3.5 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Mặc Trọn Bộ 3 Món</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setInspectedSheetUrl({ title: col.title, url: col.fullSheetUrl })
                        }
                        className="h-9 px-3.5 rounded-xl border border-pink-300 bg-white dark:bg-slate-800 text-rose-700 dark:text-rose-200 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-pink-50"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Xem Ảnh Bảng Gốc HD</span>
                      </button>
                    </div>
                  </div>

                  {/* 3 Separate Individual Card Boxes (TOPS / BOTTOMS / SHOES) side-by-side */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {colCards.map((card) => {
                      const ownedQty = inventoryQtyMap.get(card.id) || 0;
                      const isEquipped =
                        equippedCoord.fullCoordId === card.id ||
                        equippedCoord.topId === card.id ||
                        equippedCoord.bottomId === card.id ||
                        equippedCoord.shoesId === card.id;
                      const { cost, unitLabel } = getCardPaymentInfo(card.price);

                      return (
                        <AikatsuIndividualCardFrame
                          key={card.id}
                          card={card}
                          ownedQty={ownedQty}
                          isEquipped={isEquipped}
                          cost={cost}
                          unitLabel={unitLabel}
                          payCurrency={payCurrency}
                          dreamRank={dreamRank}
                          candyRank={candyRank}
                          starRank={starRank}
                          onBuy={handleBuyCard}
                          onEquip={handleEquipCard}
                          onInspect={setInspectedCard}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Custom Uploaded Cards Section (if any) */}
          {customCards.some((c) => filteredCardIdsSet.has(c.id)) && (
            <div className="space-y-3">
              <h3 className="font-display font-extrabold text-base sm:text-lg text-rose-950 dark:text-white">
                ✨ Thẻ Outfit Card Đã Tải Lên Thêm
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {customCards
                  .filter((c) => filteredCardIdsSet.has(c.id))
                  .map((card) => {
                    const ownedQty = inventoryQtyMap.get(card.id) || 0;
                    const isEquipped =
                      equippedCoord.fullCoordId === card.id ||
                      equippedCoord.topId === card.id ||
                      equippedCoord.bottomId === card.id ||
                      equippedCoord.shoesId === card.id;
                    const { cost, unitLabel } = getCardPaymentInfo(card.price);

                    return (
                      <AikatsuIndividualCardFrame
                        key={card.id}
                        card={card}
                        ownedQty={ownedQty}
                        isEquipped={isEquipped}
                        cost={cost}
                        unitLabel={unitLabel}
                        payCurrency={payCurrency}
                        dreamRank={dreamRank}
                        candyRank={candyRank}
                        starRank={starRank}
                        onBuy={handleBuyCard}
                        onEquip={handleEquipCard}
                        onInspect={setInspectedCard}
                        onDeleteCustom={handleDeleteCustomCard}
                      />
                    );
                  })}
              </div>
            </div>
          )}

          {/* High-Res Carousel at bottom of Cards tab as well */}
          <AikatsuHighResOutfitCarousel
            cards={filteredCards.length > 0 ? filteredCards : allCards}
            activeIndex={carouselIndex}
            onSelectIndex={setCarouselIndex}
            onEquipCard={handleEquipCard}
            onInspectCard={setInspectedCard}
          />
        </div>
      )}

      {/* TAB 3: LOVE DREAM FITTING ROOM (3 SLOTS + FULL COORD BONUS) */}
      {activeTab === 'fitting' && (
        <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/90 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-rose-950 dark:text-white">
                👗 Phòng Thay Đồ 3 Ô (TOPS · BOTTOMS · SHOES)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {hasFullCoordBonus
                  ? `✨ Đã kích hoạt Full Bộ 3 Món Coord Bonus (+${FULL_COORD_BONUS} AP)!`
                  : 'Trang bị đủ 3 món TOPS + BOTTOMS + SHOES để kích hoạt Full Coord Bonus (+450 AP)!'}
                {studio.activeBrandAura ? ` · Hào Quang ${studio.activeBrandAura} (+300 AP)` : ''}
              </p>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-gradient-to-r from-rose-500 to-purple-600 text-white font-mono font-extrabold text-sm shadow tabular-nums">
              Tổng Appeal Point: ★ {totalEquippedAppeal.toLocaleString('vi-VN')} AP
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {AIKATSU_FEATURED_COLLECTIONS.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => handleEquipFullCollection(col.cardIds, col.title)}
                className="h-9 px-3.5 rounded-xl border border-pink-300 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Mặc nhanh bộ {col.title}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {equippedCardsList.map((card) => {
              const effAp = getCardEffectiveAppeal(card, studio.cardStars);
              const starLvl = getCardEffectiveStars(card, studio.cardStars);
              return (
                <div
                  key={card.id}
                  className="rounded-3xl p-4 border-2 shadow-md bg-rose-50/70 dark:bg-slate-800 space-y-2.5"
                  style={{ borderColor: card.secondaryColor }}
                >
                  <div className="flex items-center justify-between text-xs font-mono font-extrabold">
                    <span
                      className="px-2.5 py-0.5 rounded-lg text-white"
                      style={{ backgroundColor: card.accentColor }}
                    >
                      ✦ {card.slotLabel || card.category.toUpperCase()} ✦
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-300">
                      {card.code}
                    </span>
                  </div>
                  <div className="aspect-[504/765] rounded-2xl bg-slate-950 flex items-center justify-center overflow-hidden">
                    {card.imageUrl ? (
                      <img src={card.imageUrl} alt={card.name} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-6xl">{card.emoji}</span>
                    )}
                  </div>
                  <div className="font-display font-extrabold text-sm truncate">{card.name}</div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-600 dark:text-slate-300">
                      ★{starLvl} · {card.auraType}
                    </span>
                    <span className="text-amber-600 font-mono font-extrabold tabular-nums">
                      AP {effAp}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: LIVE STAGE (TRANSPARENT LOVE DREAM BOOK THEME + BLACK TEXT) */}
      {activeTab === 'stage' && (() => {
        const activeFrameSpec =
          studio.activeStageFrame !== 'default'
            ? RUNWAY_SEASONS.find((s) => s.id === studio.activeStageFrame)
            : null;
        return (
          <div
            className="bakery-card rounded-3xl p-6 border-4 space-y-5 text-center"
            style={{ borderColor: activeFrameSpec ? '#d97706' : '#a855f7' }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/60 border border-purple-400/70 text-black text-xs font-extrabold">
              <Crown className="w-4 h-4" />
              <span>
                {activeFrameSpec ? `${activeFrameSpec.emoji} ${activeFrameSpec.frameName}` : 'LOVE DREAM LIVE AUDITION STAGE'}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-black">
              Sân Khấu Biểu Diễn Love Dream Special Appeal!
            </h2>
            <p className="text-xs sm:text-sm font-bold text-black max-w-xl mx-auto">
              Bộ Coord đang trang bị đạt ★ {totalEquippedAppeal.toLocaleString('vi-VN')} AP
              {hasFullCoordBonus ? ' (Đã bật Full Bộ 3 Món +450 AP)' : ''}
              {studio.activeBrandAura ? ` · Hào Quang ${studio.activeBrandAura}` : ''}.
            </p>

            <button
              type="button"
              onClick={handlePerformOnStage}
              className="h-12 px-8 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 text-white tbgm-permanent-white font-display font-extrabold text-base shadow-xl hover:scale-105 transition-transform cursor-pointer inline-flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>Bắt Đầu Biểu Diễn Live! (+Dream, +EXP & +10✨)</span>
            </button>

            {stageResult && (
              <div className="max-w-md mx-auto p-5 rounded-3xl border-2 border-purple-400/80 bg-white/55 backdrop-blur-xs space-y-2">
                <div className="text-xs font-extrabold text-black uppercase">
                  KẾT QUẢ LIVE AUDITION THÀNH CÔNG RỰC RỠ!
                </div>
                <div className="font-display font-extrabold text-xl text-black">
                  {stageResult.appealTitle}
                </div>
                <div className="font-mono font-extrabold text-2xl text-black tabular-nums">
                  ★ {stageResult.score.toLocaleString('vi-VN')} Appeal Points
                </div>
                {stageResult.bonusNotes && stageResult.bonusNotes.length > 0 && (
                  <div className="text-[11px] font-bold text-black">
                    {stageResult.bonusNotes.join(' · ')}
                  </div>
                )}
                <div className="text-xs text-black font-extrabold">
                  +{stageResult.rewardCoins} Dream · +180 Candy · +180 Star · +380 EXP · +10 Mảnh Ánh Sao
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB 5: UPLOAD & AUTO-SLICE OUTFIT CARDS */}
      {activeTab === 'upload' && (
        <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/90 space-y-5">
          <div>
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-rose-950 dark:text-white">
              📸 Tự Tải Ảnh Outfit Card & Tự Tách 3 Ô Khung Thẻ (TOPS · BOTTOMS · SHOES)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Hỗ trợ tách tự động bảng 3 thẻ PR giống hệt mẫu (TOPS · BOTTOMS · SHOES kèm mã thẻ riêng) hoặc tách theo lưới tuỳ chọn!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-extrabold mb-1">Tên bộ Outfit (VD: Synthetic Dream)</label>
              <input
                type="text"
                value={uploadNamePrefix}
                onChange={(e) => setUploadNamePrefix(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Tiền tố Mã thẻ (VD: SD-01, BA-01)</label>
              <input
                type="text"
                value={uploadCodePrefix}
                onChange={(e) => setUploadCodePrefix(e.target.value)}
                placeholder="VD: SD-01"
                className="w-full h-10 px-3 rounded-2xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Bộ sưu tập (Collection)</label>
              <select
                value={uploadBrand}
                onChange={(e) => setUploadBrand(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-bold"
              >
                {AIKATSU_BRANDS.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.emoji} {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Hệ Style & Độ hiếm</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={uploadAura}
                  onChange={(e) => setUploadAura(e.target.value as AikatsuAuraType)}
                  className="h-10 px-2.5 rounded-2xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-bold"
                >
                  <option value="Cute">Cute</option>
                  <option value="Cool">Cool</option>
                  <option value="Sexy">Sexy</option>
                  <option value="Pop">Pop</option>
                </select>
                <select
                  value={uploadRarity}
                  onChange={(e) => setUploadRarity(e.target.value as AikatsuRarity)}
                  className="h-10 px-2.5 rounded-2xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-bold"
                >
                  <option value="PR">PR (Premium Rare)</option>
                  <option value="SPR">SPR (Star Premium)</option>
                  <option value="CP">CP (Campaign)</option>
                  <option value="R">R (Rare)</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-extrabold mb-1.5">
                Chế độ tách khung thẻ tự động:
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSliceMode('pr-3card')}
                  className={`h-9 px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                    sliceMode === 'pr-3card'
                      ? 'bg-gradient-to-r from-indigo-600 to-rose-500 text-white border-rose-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 border-pink-200'
                  }`}
                >
                  ✨ Tách 3 Thẻ PR Chuẩn Ảnh (TOPS · BOTTOMS · SHOES)
                </button>
                {[
                  { r: 1, c: 1, label: '1×1 (Ảnh thẻ lẻ)' },
                  { r: 1, c: 3, label: '1×3 (3 cột đều)' },
                  { r: 2, c: 2, label: '2×2 (4 thẻ)' },
                  { r: 2, c: 3, label: '2×3 (6 thẻ)' },
                  { r: 3, c: 3, label: '3×3 (9 thẻ)' },
                ].map((preset) => (
                  <button
                    key={`${preset.r}x${preset.c}`}
                    type="button"
                    onClick={() => {
                      setSliceMode('grid');
                      setGridRows(preset.r);
                      setGridCols(preset.c);
                    }}
                    className={`h-9 px-3 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      sliceMode === 'grid' && gridRows === preset.r && gridCols === preset.c
                        ? 'bg-rose-500 text-white border-rose-600'
                        : 'bg-white dark:bg-slate-800 border-pink-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="flex flex-col items-center justify-center p-8 rounded-3xl border-2 border-dashed border-rose-400 bg-rose-50/60 dark:bg-slate-800/60 hover:bg-rose-50 cursor-pointer transition-colors text-center space-y-2">
            <Upload className="w-8 h-8 text-rose-500" />
            <div className="font-display font-extrabold text-sm sm:text-base text-rose-900 dark:text-rose-100">
              {isProcessingUpload
                ? 'Đang cắt tách & đóng khung từng thẻ Love Dream Outfit Card...'
                : 'Bấm vào đây để chọn 1 hoặc nhiều ảnh Outfit Card từ máy'}
            </div>
            <p className="text-xs text-rose-700/80 dark:text-rose-200/80">
              Tự động tách từng món TOPS · BOTTOMS · SHOES vào ô khung riêng lẻ kèm mã số thẻ
            </p>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesUpload(e.target.files)}
            />
          </label>
        </div>
      )}

      {/* HIGH-RES INDIVIDUAL CARD MODAL INSPECTOR */}
      {inspectedCard && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectedCard(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl p-4 sm:p-5 bg-white dark:bg-slate-900 border-4 shadow-2xl space-y-3 max-h-[92vh] overflow-y-auto"
            style={{ borderColor: inspectedCard.secondaryColor }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className="px-2.5 py-0.5 rounded-xl text-white font-display font-extrabold text-xs"
                  style={{ backgroundColor: inspectedCard.accentColor }}
                >
                  ✦ {inspectedCard.slotLabel || inspectedCard.category.toUpperCase()} ✦
                </span>
                <span className="px-2.5 py-0.5 rounded-xl bg-slate-900 text-amber-300 font-mono font-extrabold text-xs">
                  {inspectedCard.code}
                </span>
                <span className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${RARITY_BADGE_STYLES[inspectedCard.rarity]}`}>
                  {inspectedCard.rarity}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInspectedCard(null)}
                className="p-2 rounded-xl bg-rose-100 text-rose-800 hover:bg-rose-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full aspect-[504/765] rounded-2xl border-2 border-pink-200 bg-slate-950 flex items-center justify-center overflow-hidden">
              {inspectedCard.imageUrl ? (
                <img
                  src={inspectedCard.imageUrl}
                  alt={inspectedCard.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center space-y-3 bg-white w-full h-full">
                  <div className="text-8xl">{inspectedCard.emoji}</div>
                  <div className="px-4 py-1 rounded-full text-xs font-extrabold text-white" style={{ backgroundColor: inspectedCard.accentColor }}>
                    {inspectedCard.brand}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-extrabold text-lg text-slate-900 dark:text-white">
                  {inspectedCard.name}
                </h3>
                <span className="font-mono font-extrabold text-base text-amber-600 tabular-nums">
                  AP {getCardEffectiveAppeal(inspectedCard, studio.cardStars)}
                </span>
              </div>
              <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                Style: {inspectedCard.styleLabel || inspectedCard.auraType} · Cấp sao:{' '}
                {'★'.repeat(getCardEffectiveStars(inspectedCard, studio.cardStars))}
                {'☆'.repeat(5 - getCardEffectiveStars(inspectedCard, studio.cardStars))}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {inspectedCard.description}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleToggleFavoriteCard(inspectedCard.id)}
                className={`h-10 px-3.5 rounded-2xl border-2 text-xs font-extrabold cursor-pointer ${
                  favoriteSet.has(inspectedCard.id)
                    ? 'border-rose-500 bg-rose-50 text-rose-600'
                    : 'border-pink-200 bg-white text-slate-600'
                }`}
                title="Yêu thích"
              >
                {favoriteSet.has(inspectedCard.id) ? '♥' : '♡'}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleBuyCard(inspectedCard);
                }}
                className="flex-1 h-10 px-4 rounded-2xl bakery-btn-primary text-xs font-extrabold cursor-pointer"
              >
                Sưu tầm ({inspectedCard.code})
              </button>
              <button
                type="button"
                onClick={() => {
                  handleEquipCard(inspectedCard);
                  setInspectedCard(null);
                }}
                className="flex-1 h-10 px-4 rounded-2xl border-2 border-pink-300 bg-white text-rose-700 text-xs font-extrabold cursor-pointer hover:bg-pink-50"
              >
                Mặc thử ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL COLLECTION SHEET HD MODAL */}
      {inspectedSheetUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectedSheetUrl(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-3xl p-4 sm:p-5 bg-slate-950 border-2 border-pink-400 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 text-white">
              <h3 className="font-display font-extrabold text-base sm:text-lg">
                ✨ {inspectedSheetUrl.title} — Ảnh Bảng Gốc Độ Phân Giải Cao (1536×1024 HD)
              </h3>
              <button
                type="button"
                onClick={() => setInspectedSheetUrl(null)}
                className="p-2 rounded-xl bg-rose-500 text-white hover:bg-rose-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/20">
              <img
                src={inspectedSheetUrl.url}
                alt={inspectedSheetUrl.title}
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
