import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  ImagePlus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { PokemonAvatar } from '../../components/PokemonAvatar';
import {
  SHOP_PRODUCTS,
  SHOP_TABS,
  type ShopCategoryId,
  type ShopProduct,
} from '../../data/entertainmentData';
import {
  AVATAR_FRAMES,
  AVATAR_FRAMES_BY_ID,
  type AvatarFrameGame,
  type AvatarFrameProduct,
} from '../../data/avatarFramesData';
import { EquippedAvatarWithFrame } from '../../components/EquippedAvatarWithFrame';
import { isImageAvatarSrc, processAvatarFileToDataUrl } from '../../utils/avatarUpload';
import type { CandyTier, EntertainmentState, KonpeitoTier, StarTier } from '../../types';
import { bakeryAudio } from '../../utils/helpers';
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
import { hasAdoptedSpiritSpecies } from '../../data/spiritCatalog';

interface ShopsViewProps {
  onBack: () => void;
  initialShop?: ShopCategoryId;
}

type ShopPayCurrency = 'dream' | 'candy' | 'star';

const FRAME_PAGE_SIZE = 30;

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

interface AvatarFrameCardProps {
  frame: AvatarFrameProduct;
  isOwned: boolean;
  isEquipped: boolean;
  cost: number;
  unitLabel: string;
  hex: string;
  canAfford: boolean;
  payCurrency: ShopPayCurrency;
  dreamRank: KonpeitoTier;
  candyRank: CandyTier;
  starRank: StarTier;
  onAction: (frame: AvatarFrameProduct) => void;
}

const AvatarFrameCard: React.FC<AvatarFrameCardProps> = React.memo(
  ({
    frame,
    isOwned,
    isEquipped,
    cost,
    unitLabel,
    hex,
    canAfford,
    payCurrency,
    dreamRank,
    candyRank,
    starRank,
    onAction,
  }) => {
    return (
      <article
        className={`tbgm-perf-grid-card group rounded-2xl border-2 bg-white/95 dark:bg-zinc-900/90 p-2.5 flex flex-col items-center justify-between text-center hover:-translate-y-1 transition-transform duration-150 shadow-2xs ${
          isEquipped
            ? 'border-rose-500 ring-2 ring-rose-300/80'
            : isOwned
              ? 'border-emerald-300 hover:border-emerald-400'
              : 'border-rose-200/90 dark:border-rose-800/70 hover:border-rose-400'
        }`}
      >
        <div className="w-full flex flex-col items-center">
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-transparent flex items-center justify-center">
            <img
              src={frame.image}
              alt={frame.name}
              draggable={false}
              decoding="async"
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-150 select-none"
              loading="lazy"
            />
          </div>

          <div className="mt-2 min-w-0 w-full">
            <div className="flex items-center justify-center gap-1 flex-wrap">
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-extrabold bg-amber-100 border border-amber-300 tbgm-permanent-black">
                #{String(frame.number).padStart(2, '0')}
              </span>
              {isEquipped ? (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white inline-flex items-center gap-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5" /> Đang đeo
                </span>
              ) : isOwned ? (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 border border-emerald-300 tbgm-permanent-black inline-flex items-center gap-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5 text-emerald-700" /> Đã có
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 border border-rose-200 tbgm-permanent-black">
                  {frame.rarity}
                </span>
              )}
            </div>

            <h3 className="font-display font-bold text-xs sm:text-sm leading-snug line-clamp-2 mt-1">
              {frame.name}
            </h3>
            <p className="text-[11px] text-[var(--tbgm-muted)] truncate mt-0.5">
              {frame.subtitle}
            </p>
          </div>
        </div>

        <div className="mt-2 w-full pt-2 border-t border-rose-100 dark:border-rose-900/50 space-y-1.5">
          {isOwned ? (
            <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
              Sở hữu vĩnh viễn
            </div>
          ) : (
            <div
              className="font-mono-num font-bold text-xs inline-flex items-center justify-center gap-1 flex-wrap"
              style={{ color: hex }}
            >
              <ShopCurrencyMiniIcon
                payCurrency={payCurrency}
                dreamRank={dreamRank}
                candyRank={candyRank}
                starRank={starRank}
              />
              <span>
                {cost.toLocaleString('vi-VN')} {unitLabel}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => onAction(frame)}
            className={`w-full h-8 px-2 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
              isEquipped
                ? 'bg-emerald-100 border border-emerald-300 tbgm-permanent-black hover:bg-emerald-200'
                : isOwned
                  ? 'bg-rose-100 border border-rose-300 tbgm-permanent-black hover:bg-rose-200'
                  : canAfford
                    ? 'bakery-btn-primary'
                    : 'bakery-btn-primary opacity-70'
            }`}
          >
            {isEquipped ? 'Gỡ khung' : isOwned ? 'Trang bị' : 'Mua vĩnh viễn'}
          </button>
        </div>
      </article>
    );
  }
);

export const ShopsView: React.FC<ShopsViewProps> = ({ onBack, initialShop = 'shop-magic' }) => {
  const {
    entertainment,
    settings,
    updateSettings,
    updateEntertainment,
    rewardActivity,
    adoptSpirit,
    pushToast,
  } = useBakery();
  const [activeShop, setActiveShop] = useState<ShopCategoryId>(() =>
    SHOP_TABS.some((t) => t.id === initialShop) ? initialShop : SHOP_TABS[0].id
  );
  const [showVault, setShowVault] = useState(false);

  const [payCurrency, setPayCurrency] = useState<ShopPayCurrency>('dream');
  const [dreamRank, setDreamRank] = useState<KonpeitoTier>('A');
  const [candyRank, setCandyRank] = useState<CandyTier>('F');
  const [starRank, setStarRank] = useState<StarTier>('F');

  // Avatar Frame Shop sub-tabs, filters & device avatar upload
  const [frameGameTab, setFrameGameTab] = useState<AvatarFrameGame | 'owned'>('genshin');
  const [frameSearch, setFrameSearch] = useState('');
  const [frameOwnedFilter, setFrameOwnedFilter] = useState<'all' | 'owned' | 'unowned'>('all');
  const [visibleFrameLimit, setVisibleFrameLimit] = useState(FRAME_PAGE_SIZE);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarUploadRef = useRef<HTMLInputElement | null>(null);

  const hasCustomAvatarImage = isImageAvatarSrc(settings.profile?.avatar);

  const handleUploadAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await processAvatarFileToDataUrl(file);
      updateSettings((prev) => ({
        ...prev,
        profile: { ...prev.profile, avatar: dataUrl },
      }));
      bakeryAudio.playChime();
      pushToast('Đã tải lên và lưu Avatar từ máy vĩnh viễn!', 'success');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Không thể xử lý ảnh Avatar này.',
        'error'
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  useEffect(() => {
    setActiveShop(SHOP_TABS.some((t) => t.id === initialShop) ? initialShop : SHOP_TABS[0].id);
  }, [initialShop]);

  useEffect(() => {
    setVisibleFrameLimit(FRAME_PAGE_SIZE);
  }, [frameGameTab, frameSearch, frameOwnedFilter]);

  const products = useMemo(
    () => SHOP_PRODUCTS.filter((p) => p.shopId === activeShop),
    [activeShop]
  );
  const currentTab = useMemo(
    () => SHOP_TABS.find((t) => t.id === activeShop),
    [activeShop]
  );

  const ownedFramesSet = useMemo(
    () => new Set(entertainment.ownedAvatarFrames || []),
    [entertainment.ownedAvatarFrames]
  );

  const genshinFramesCount = useMemo(
    () => AVATAR_FRAMES.filter((f) => f.game === 'genshin').length,
    []
  );
  const hsrFramesCount = useMemo(
    () => AVATAR_FRAMES.filter((f) => f.game === 'hsr').length,
    []
  );
  const specialFramesCount = useMemo(
    () => AVATAR_FRAMES.filter((f) => f.game === 'special').length,
    []
  );

  const filteredAvatarFrames = useMemo(() => {
    const q = frameSearch.trim().toLowerCase();
    return AVATAR_FRAMES.filter((f) => {
      const isOwned = ownedFramesSet.has(f.id);
      if (frameGameTab === 'owned') {
        if (!isOwned) return false;
      } else {
        if (f.game !== frameGameTab) return false;
        if (frameOwnedFilter === 'owned' && !isOwned) return false;
        if (frameOwnedFilter === 'unowned' && isOwned) return false;
      }
      if (q) {
        const codeStr = `#${String(f.number).padStart(2, '0')}`;
        const hit =
          codeStr.includes(q) ||
          String(f.number).padStart(2, '0').includes(q) ||
          f.name.toLowerCase().includes(q) ||
          f.character.toLowerCase().includes(q) ||
          f.subtitle.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    }).sort((a, b) => a.number - b.number);
  }, [frameGameTab, frameSearch, frameOwnedFilter, ownedFramesSet]);

  const visibleAvatarFrames = useMemo(
    () => filteredAvatarFrames.slice(0, visibleFrameLimit),
    [filteredAvatarFrames, visibleFrameLimit]
  );

  const equippedFrame = entertainment.equippedAvatarFrameId
    ? AVATAR_FRAMES_BY_ID.get(entertainment.equippedAvatarFrameId) || null
    : null;

  const getPaymentInfo = (baseDreamPrice: number) => {
    if (payCurrency === 'dream') {
      const idx = Math.max(0, DREAM_TIERS.indexOf(dreamRank));
      const idxA = DREAM_TIERS.indexOf('A');
      const cost =
        idx >= idxA
          ? Math.max(1, Math.ceil(baseDreamPrice / Math.pow(10, idx - idxA)))
          : Math.max(1, Math.ceil(baseDreamPrice * (1 + (idxA - idx) * 0.25)));
      const balance = getDreamTierBalance(dreamRank, entertainment);
      const info = getDreamTierDisplayInfo(dreamRank, entertainment);
      return {
        cost,
        balance,
        unitLabel: 'Dream',
        hex: info.hex,
      };
    }

    if (payCurrency === 'candy') {
      const idx = Math.max(0, CANDY_TIERS.indexOf(candyRank));
      const divisor = 10 * Math.pow(10, idx);
      const cost = Math.max(1, Math.ceil(baseDreamPrice / divisor));
      const balance = getCandyTierBalance(candyRank, entertainment);
      const info = getCandyTierDisplayInfo(candyRank, entertainment);
      return {
        cost,
        balance,
        unitLabel: 'Candy',
        hex: info.hex,
      };
    }

    const idx = Math.max(0, STAR_TIERS.indexOf(starRank));
    const divisor = 10 * Math.pow(10, idx);
    const cost = Math.max(1, Math.ceil(baseDreamPrice / divisor));
    const balance = getStarTierBalance(starRank, entertainment);
    const info = getStarTierDisplayInfo(starRank, entertainment);
    return {
      cost,
      balance,
      unitLabel: 'Star',
      hex: info.hex,
    };
  };

  // Dedicated pricing for Avatar Frames: strictly >= 1500 across ALL 3 currencies (Dream / Candy / Star) permanently
  const getAvatarFramePaymentInfo = (framePrice: number) => {
    const safeCost = Math.max(1500, Math.floor(framePrice));
    if (payCurrency === 'dream') {
      const balance = getDreamTierBalance(dreamRank, entertainment);
      const info = getDreamTierDisplayInfo(dreamRank, entertainment);
      return {
        cost: safeCost,
        balance,
        unitLabel: 'Dream',
        hex: info.hex,
      };
    }
    if (payCurrency === 'candy') {
      const balance = getCandyTierBalance(candyRank, entertainment);
      const info = getCandyTierDisplayInfo(candyRank, entertainment);
      return {
        cost: safeCost,
        balance,
        unitLabel: 'Candy',
        hex: info.hex,
      };
    }
    const balance = getStarTierBalance(starRank, entertainment);
    const info = getStarTierDisplayInfo(starRank, entertainment);
    return {
      cost: safeCost,
      balance,
      unitLabel: 'Star',
      hex: info.hex,
    };
  };

  const deductSelectedCurrency = (prev: EntertainmentState, cost: number): EntertainmentState => {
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
  };

  const renderSelectedIcon = (size: 'xs' | 'sm' | 'md' = 'sm') => {
    if (payCurrency === 'dream') return <KonpeitoIcon size={size} tier={dreamRank} />;
    if (payCurrency === 'candy') return <CandyIcon size={size} tier={candyRank} />;
    return <StarIcon size={size} tier={starRank} />;
  };

  const handleBuyAvatarFrame = useCallback(
    (frame: AvatarFrameProduct) => {
      if (ownedFramesSet.has(frame.id)) {
        const isUnequipping = entertainment.equippedAvatarFrameId === frame.id;
        updateEntertainment((prev) => ({
          ...prev,
          equippedAvatarFrameId:
            prev.equippedAvatarFrameId === frame.id ? null : frame.id,
        }));
        rewardActivity({
          locationId: 'shop-khung-avatar',
          coins: 380,
          exp: 380,
          toastText: isUnequipping
            ? `Đã gỡ khung ${frame.character}`
            : `Đã trang bị vĩnh viễn ${frame.name}! ✨`,
        });
        return;
      }

      const { cost, balance, unitLabel } = getAvatarFramePaymentInfo(frame.price);
      if (balance < cost) {
        pushToast(
          `Chưa đủ ${unitLabel}! Cần ${cost.toLocaleString('vi-VN')} (hiện có ${balance.toLocaleString('vi-VN')}). Bạn có thể đổi sang loại tiền/Rank khác nhé!`,
          'error'
        );
        return;
      }

      updateEntertainment((prev) => {
        const deducted = deductSelectedCurrency(prev, cost);
        const nextOwned = Array.from(
          new Set([...(prev.ownedAvatarFrames || []), frame.id])
        );
        return {
          ...deducted,
          ownedAvatarFrames: nextOwned,
          equippedAvatarFrameId: frame.id,
        };
      });

      rewardActivity({
        locationId: 'shop-khung-avatar',
        coins: 420,
        exp: 390,
        toastText: `Đã mua & trang bị vĩnh viễn ${frame.name}! (-${cost.toLocaleString('vi-VN')} ${unitLabel}) 🖼️✨`,
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      ownedFramesSet,
      entertainment.equippedAvatarFrameId,
      payCurrency,
      dreamRank,
      candyRank,
      starRank,
      entertainment.coins,
      entertainment.konpeitoS,
      entertainment.konpeitoSPlus,
      entertainment.dreamBalances,
      entertainment.candyBalances,
      entertainment.starBalances,
      entertainment.secondaryHeartCoins,
    ]
  );

  const handleBuy = (product: ShopProduct) => {
    // Prevent duplicate spirit adoption before checking or deducting currency
    if (
      product.spiritTemplate &&
      hasAdoptedSpiritSpecies(entertainment.spirits, product.spiritTemplate.species)
    ) {
      pushToast(
        `Bạn đã nhận nuôi ${product.spiritTemplate.emoji} ${product.spiritTemplate.species} rồi! Mỗi loài Linh Thú chỉ nhận nuôi duy nhất 1 bé.`,
        'info'
      );
      return;
    }

    const { cost, balance, unitLabel } = getPaymentInfo(product.price);
    if (balance < cost) {
      pushToast(
        `Chưa đủ ${unitLabel}! Cần ${cost.toLocaleString('vi-VN')} (hiện có ${balance.toLocaleString('vi-VN')}). Bạn có thể chuyển loại tiền/Rank khác hoặc mở Đổi Tiền nhé!`,
        'error'
      );
      return;
    }

    // Special handling for adopting Linh Thú (max 60, strictly 1 per species)
    if (product.spiritTemplate) {
      if (entertainment.spirits.length >= 60) {
        pushToast('Bạn đã nuôi tối đa 60 bé Linh Thú rồi nhé!', 'error');
        return;
      }
      const adopted = adoptSpirit({
        name: product.spiritTemplate.species,
        species: product.spiritTemplate.species,
        element: product.spiritTemplate.element,
        emoji: product.spiritTemplate.emoji,
        color: product.spiritTemplate.color,
        skills: product.spiritTemplate.skills,
        level: 1,
        exp: 0,
        hunger: 100,
        mood: 100,
        affection: 50,
        accessories: [],
        evolutionStage: 1,
        favorite: false,
      });
      if (!adopted) return;
      updateEntertainment((prev) => deductSelectedCurrency(prev, cost));
      rewardActivity({
        locationId: 'shop-khung-avatar',
        coins: 400,
        exp: 385,
        toastText: `Đã nhận nuôi ${product.spiritTemplate.emoji} ${product.spiritTemplate.species}! (-${cost.toLocaleString('vi-VN')} ${unitLabel})`,
      });
      return;
    }

    // Special handling for Pokémon unlocking into 1,025 Pokédex
    if (product.shopId === 'shop-pokemon') {
      let unlockId = product.pokemonId;
      if (!unlockId) {
        const ownedSet = new Set(entertainment.ownedPokemonIds);
        const candidates: number[] = [];
        for (let i = 1; i <= 1025; i++) {
          if (!ownedSet.has(i)) candidates.push(i);
        }
        if (candidates.length === 0) {
          pushToast('Tuyệt vời! Bạn đã sở hữu toàn bộ 1.025 loài Pokemon rồi!', 'sparkle');
          return;
        }
        unlockId = candidates[Math.floor(Math.random() * candidates.length)];
      } else if (entertainment.ownedPokemonIds.includes(unlockId)) {
        pushToast('Bạn đã sở hữu loài Pokemon này trong Bách Khoa Toàn Thư rồi!', 'info');
        return;
      }

      const finalId = unlockId;
      updateEntertainment((prev) => ({
        ...deductSelectedCurrency(prev, cost),
        ownedPokemonIds: Array.from(new Set([...prev.ownedPokemonIds, finalId])),
      }));
      rewardActivity({
        locationId: 'pokemon-world',
        coins: 400,
        exp: 385,
        toastText: `Đã thu phục Pokemon #${String(finalId).padStart(4, '0')}! (-${cost.toLocaleString('vi-VN')} ${unitLabel}) ⚡`,
      });
      return;
    }

    // Standard Inventory / Furniture / Accessory / Magic / Pet purchase
    updateEntertainment((prev) => {
      const deducted = deductSelectedCurrency(prev, cost);
      const nextInv = [...prev.inventory];
      const idx = nextInv.findIndex((i) => i.id === product.id);
      if (idx >= 0) {
        nextInv[idx] = { ...nextInv[idx], quantity: nextInv[idx].quantity + 1 };
      } else {
        nextInv.unshift({
          id: product.id,
          name: product.name,
          emoji: product.emoji,
          category: product.category,
          quantity: 1,
          description: product.description,
          rarity: product.rarity,
        });
      }
      return {
        ...deducted,
        inventory: nextInv,
      };
    });

    rewardActivity({
      locationId: 'shop-khung-avatar',
      coins: 380,
      exp: 380,
      toastText: `Đã mua ${product.emoji} ${product.name}! (-${cost.toLocaleString('vi-VN')} ${unitLabel})`,
    });
  };

  return (
    <div className="space-y-5 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
          </button>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2 flex-wrap">
            <ShoppingBag className="w-6 h-6 text-[var(--tbgm-primary)]" />
            <span>Trung Tâm Thương Mại Kẹo Đường</span>
          </h1>
          <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bg-amber-100/90 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-300/80 dark:border-amber-700/70">
            <span>⚡ Cày Level: +350 ~ +400 EXP / lượt mua, trang bị hoặc trình diễn khung</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const sampleFrame =
                AVATAR_FRAMES[Math.floor(Math.random() * AVATAR_FRAMES.length)];
              rewardActivity({
                locationId: 'shop-khung-avatar',
                coins: 380,
                exp: 385,
                toastText: `✨ Trình diễn khung ${sampleFrame.name} tại Shop Khung Avatar`,
              });
            }}
            className="h-10 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Trình Diễn Khung &amp; Cày EXP (+350~400 EXP)</span>
          </button>
          <button
            type="button"
            onClick={() => setShowVault((v) => !v)}
            className="h-10 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-rose-400 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
            <span>{showVault ? 'Ẩn Kho & Đổi Tiền' : 'Kho & Đổi Tiền 3 Loại'}</span>
          </button>
          <button
            type="button"
            onClick={onBack}
            aria-label="Đóng cửa hàng"
            title="Đóng giao diện"
            className="w-8 h-8 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 hover:bg-rose-50/90 dark:hover:bg-rose-950/50 flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showVault && <KonpeitoVaultPanel />}

      {/* FREE & CONTINUOUS CURRENCY + RANK SWITCHER FOR ALL SHOPS */}
      <section className="bakery-card rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-bold flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[var(--tbgm-primary)]" />
            <span>Chọn &amp; đổi tiền thanh toán tùy ý</span>
          </div>
          <div className="text-xs font-mono-num font-bold text-[var(--tbgm-muted)]">
            Đang chọn:{' '}
            <span className="text-[var(--tbgm-text)] inline-flex items-center gap-1">
              {renderSelectedIcon('xs')}
              <span>
                {payCurrency === 'dream'
                  ? 'Dream'
                  : payCurrency === 'candy'
                    ? 'Candy'
                    : 'Star'}
              </span>
            </span>
          </div>
        </div>

        {/* 3 Currency Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-rose-100/75 dark:bg-rose-950/50 border border-[var(--tbgm-border)]">
          <button
            type="button"
            onClick={() => setPayCurrency('dream')}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              payCurrency === 'dream'
                ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <KonpeitoIcon size="sm" tier={dreamRank} />
            <span>Dream</span>
          </button>
          <button
            type="button"
            onClick={() => setPayCurrency('candy')}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              payCurrency === 'candy'
                ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <CandyIcon size="sm" tier={candyRank} />
            <span>Candy</span>
          </button>
          <button
            type="button"
            onClick={() => setPayCurrency('star')}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              payCurrency === 'star'
                ? 'bg-white dark:bg-black/60 text-[var(--tbgm-text)] shadow-sm'
                : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
            }`}
          >
            <StarIcon size="sm" tier={starRank} />
            <span>Star</span>
          </button>
        </div>

        {/* Rank Selector for Selected Currency */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {payCurrency === 'dream' &&
            DREAM_TIERS.map((t) => {
              const info = getDreamTierDisplayInfo(t, entertainment);
              const bal = getDreamTierBalance(t, entertainment);
              const active = dreamRank === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDreamRank(t)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400'
                  }`}
                >
                  <KonpeitoIcon size="xs" tier={t} />
                  <span>Rank {t}:</span>
                  <span
                    className="font-mono-num"
                    style={active ? undefined : { color: info.hex }}
                  >
                    {bal.toLocaleString('vi-VN')}
                  </span>
                </button>
              );
            })}

          {payCurrency === 'candy' &&
            CANDY_TIERS.map((t) => {
              const info = getCandyTierDisplayInfo(t, entertainment);
              const bal = getCandyTierBalance(t, entertainment);
              const active = candyRank === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCandyRank(t)}
                  className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400'
                  }`}
                >
                  <CandyIcon size="xs" tier={t} />
                  <span>Rank {t}:</span>
                  <span
                    className="font-mono-num"
                    style={active ? undefined : { color: info.hex }}
                  >
                    {bal.toLocaleString('vi-VN')}
                  </span>
                </button>
              );
            })}

          {payCurrency === 'star' &&
            STAR_TIERS.map((t) => {
              const info = getStarTierDisplayInfo(t, entertainment);
              const bal = getStarTierBalance(t, entertainment);
              const active = starRank === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setStarRank(t)}
                  className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400'
                  }`}
                >
                  <StarIcon size="xs" tier={t} />
                  <span>Rank {t}:</span>
                  <span
                    className="font-mono-num"
                    style={active ? undefined : { color: info.hex }}
                  >
                    {bal.toLocaleString('vi-VN')}
                  </span>
                </button>
              );
            })}
        </div>
      </section>

      {/* Shop Category Tabs */}
      <div className="bakery-card rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto">
        {SHOP_TABS.map((shop) => (
          <button
            key={shop.id}
            type="button"
            onClick={() => setActiveShop(shop.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeShop === shop.id
                ? 'bg-[var(--tbgm-primary)] text-white'
                : 'text-[var(--tbgm-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/40'
            }`}
          >
            {shop.emoji} {shop.name}
          </button>
        ))}
      </div>

      {currentTab && (
        <p className="text-sm text-[var(--tbgm-muted)]">
          {currentTab.emoji} <strong className="text-[var(--tbgm-text)]">{currentTab.name}:</strong>{' '}
          {currentTab.desc}
        </p>
      )}

      {/* ====================================================================
          SHOP KHUNG AVATAR (GENSHIN IMPACT & HONKAI: STAR RAIL)
         ==================================================================== */}
      {activeShop === 'shop-avatar-frame' ? (
        <div className="space-y-5">
          {/* Equipped Frame Preview, Device Avatar Upload & Collection Counter */}
          <section className="bakery-card rounded-3xl p-4 sm:p-5 border border-[var(--tbgm-border)] flex flex-col md:flex-row items-center justify-between gap-4 overflow-hidden w-full">
            <div className="w-full md:flex-1 flex flex-col sm:flex-row items-center sm:items-start gap-3.5 sm:gap-4 min-w-0 text-center sm:text-left">
              <div className="shrink-0 p-1.5">
                <EquippedAvatarWithFrame
                  frameId={entertainment.equippedAvatarFrameId}
                  avatarSrc={hasCustomAvatarImage ? settings.profile?.avatar : undefined}
                  avatarEmoji={
                    !hasCustomAvatarImage ? settings.profile?.avatar || '🧁' : '🧁'
                  }
                  sizeClass="w-20 h-20 sm:w-24 sm:h-24"
                  alt={settings.profile?.displayName || 'Chủ Tiệm'}
                />
              </div>
              <div className="w-full flex-1 min-w-0 space-y-1.5">
                <button
                  type="button"
                  onClick={() => setFrameGameTab('owned')}
                  className="max-w-full text-xs font-extrabold tbgm-permanent-black inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 cursor-pointer transition-colors"
                  title="Xem toàn bộ khung đã mua"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="break-words">
                    Bộ sưu tập: {ownedFramesSet.size}/{AVATAR_FRAMES.length} khung vĩnh viễn
                  </span>
                </button>
                <h2 className="font-display font-bold text-base sm:text-lg leading-snug break-words">
                  {equippedFrame ? equippedFrame.name : 'Chưa trang bị khung Avatar'}
                </h2>
                <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed break-words">
                  Giá từ <strong className="tbgm-permanent-black">1.500 trở lên</strong>, áp dụng thanh toán vĩnh viễn cho cả 3 loại tiền <strong className="tbgm-permanent-black">Dream, Candy &amp; Star</strong>. Ảnh Avatar tải từ máy cũng được lưu vĩnh viễn.
                </p>
              </div>
            </div>

            <div className="w-full md:w-auto flex flex-wrap items-center justify-center md:justify-end gap-2 shrink-0">
              <input
                ref={avatarUploadRef}
                type="file"
                accept="image/*"
                onChange={handleUploadAvatarFile}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => avatarUploadRef.current?.click()}
                className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{uploadingAvatar ? 'Đang tải ảnh...' : 'Tải ảnh Avatar từ máy'}</span>
              </button>
              {hasCustomAvatarImage && (
                <button
                  type="button"
                  onClick={() => {
                    updateSettings((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, avatar: '🧁' },
                    }));
                    pushToast('Đã đặt lại Avatar về biểu tượng mặc định 🧁.', 'info');
                  }}
                  className="h-9 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/90 hover:border-rose-400 tbgm-permanent-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Đặt lại 🧁</span>
                </button>
              )}
              {equippedFrame && (
                <button
                  type="button"
                  onClick={() => {
                    updateEntertainment((prev) => ({
                      ...prev,
                      equippedAvatarFrameId: null,
                    }));
                    pushToast('Đã gỡ khung Avatar đang trang bị.', 'info');
                  }}
                  className="h-9 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/90 hover:border-rose-400 tbgm-permanent-black cursor-pointer shrink-0"
                >
                  Gỡ khung đang đeo
                </button>
              )}
            </div>
          </section>

          {/* 4 Horizontal Scrollable Sub-Tabs: Khung Đã Mua | Genshin Impact | Honkai: Star Rail | Khung Đặc Biệt */}
          <div className="bakery-card rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto border border-[var(--tbgm-border)]">
            <button
              type="button"
              onClick={() => setFrameGameTab('owned')}
              className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                frameGameTab === 'owned'
                  ? 'bakery-btn-primary shadow-sm'
                  : 'bg-white/80 dark:bg-zinc-900/75 tbgm-permanent-black hover:bg-rose-50'
              }`}
            >
              <span>🖼️</span>
              <span>Khung đã mua ({ownedFramesSet.size})</span>
            </button>
            <button
              type="button"
              onClick={() => setFrameGameTab('genshin')}
              className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                frameGameTab === 'genshin'
                  ? 'bakery-btn-primary shadow-sm'
                  : 'bg-white/80 dark:bg-zinc-900/75 tbgm-permanent-black hover:bg-rose-50'
              }`}
            >
              <span>✨</span>
              <span>Khung Genshin Impact ({genshinFramesCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFrameGameTab('hsr')}
              className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                frameGameTab === 'hsr'
                  ? 'bakery-btn-primary shadow-sm'
                  : 'bg-white/80 dark:bg-zinc-900/75 tbgm-permanent-black hover:bg-rose-50'
              }`}
            >
              <span>🚂</span>
              <span>Khung Honkai: Star Rail ({hsrFramesCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFrameGameTab('special')}
              className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                frameGameTab === 'special'
                  ? 'bakery-btn-primary shadow-sm'
                  : 'bg-white/80 dark:bg-zinc-900/75 tbgm-permanent-black hover:bg-rose-50'
              }`}
            >
              <span>🎀</span>
              <span>Khung Đặc Biệt ({specialFramesCount})</span>
            </button>
          </div>

          {/* Search & Owned Filter */}
          <div className="bakery-card rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 border border-[var(--tbgm-border)]">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--tbgm-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={frameSearch}
                onChange={(e) => setFrameSearch(e.target.value)}
                placeholder={`Tìm mã #01, tên khung hoặc họa tiết ${
                  frameGameTab === 'owned'
                    ? 'trong bộ sưu tập đã mua'
                    : frameGameTab === 'genshin'
                      ? 'Genshin Impact'
                      : frameGameTab === 'hsr'
                        ? 'Honkai: Star Rail'
                        : 'Khung Đặc Biệt'
                }...`}
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-zinc-900/80 text-xs font-semibold focus:outline-none focus:border-rose-400"
              />
            </div>
            {frameGameTab !== 'owned' && (
              <div className="flex items-center gap-1.5 shrink-0">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'owned', label: 'Đã sở hữu' },
                    { id: 'unowned', label: 'Chưa mua' },
                  ] as const
                ).map((flt) => (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setFrameOwnedFilter(flt.id)}
                    className={`h-10 px-3.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                      frameOwnedFilter === flt.id
                        ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                        : 'bg-white/90 border-[var(--tbgm-border)] tbgm-permanent-black hover:border-rose-400'
                    }`}
                  >
                    {flt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Avatar Frames Grid (Exact 1:1 uploaded images) */}
          {filteredAvatarFrames.length === 0 ? (
            <div className="bakery-card rounded-3xl p-8 text-center text-sm text-[var(--tbgm-muted)]">
              {frameGameTab === 'owned' && ownedFramesSet.size === 0
                ? 'Bạn chưa mua khung avatar nào trong bộ sưu tập thiết bị này.'
                : 'Không tìm thấy khung avatar phù hợp với từ khóa hiện tại.'}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 tbgm-perf-section">
                {visibleAvatarFrames.map((frame) => {
                  const isOwned = ownedFramesSet.has(frame.id);
                  const isEquipped = entertainment.equippedAvatarFrameId === frame.id;
                  const payment = getAvatarFramePaymentInfo(frame.price);
                  const canAfford = payment.balance >= payment.cost;

                  return (
                    <AvatarFrameCard
                      key={frame.id}
                      frame={frame}
                      isOwned={isOwned}
                      isEquipped={isEquipped}
                      cost={payment.cost}
                      unitLabel={payment.unitLabel}
                      hex={payment.hex}
                      canAfford={canAfford}
                      payCurrency={payCurrency}
                      dreamRank={dreamRank}
                      candyRank={candyRank}
                      starRank={starRank}
                      onAction={handleBuyAvatarFrame}
                    />
                  );
                })}
              </div>

              {visibleFrameLimit < filteredAvatarFrames.length && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleFrameLimit((n) => n + FRAME_PAGE_SIZE)}
                    className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer shadow-xs"
                  >
                    Xem thêm khung (+
                    {Math.min(FRAME_PAGE_SIZE, filteredAvatarFrames.length - visibleFrameLimit)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleFrameLimit(filteredAvatarFrames.length)}
                    className="h-9 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/90 hover:border-rose-400 tbgm-permanent-black cursor-pointer"
                  >
                    Hiện tất cả ({filteredAvatarFrames.length} khung)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Standard 7 Shops Products Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((prod) => {
            const isSpiritAdopted = Boolean(
              prod.spiritTemplate &&
                hasAdoptedSpiritSpecies(entertainment.spirits, prod.spiritTemplate.species)
            );
            const ownedQty =
              prod.spiritTemplate
                ? isSpiritAdopted
                  ? 1
                  : 0
                : prod.pokemonId
                  ? entertainment.ownedPokemonIds.includes(prod.pokemonId)
                    ? 1
                    : 0
                  : entertainment.inventory.find((i) => i.id === prod.id)?.quantity || 0;

            const payment = getPaymentInfo(prod.price);
            const canAfford = payment.balance >= payment.cost;

            return (
              <div key={prod.id} className="bakery-card rounded-3xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    {prod.pokemonId ? (
                      <div className="w-16 h-16 rounded-2xl bg-rose-100/80 dark:bg-rose-950/60 flex items-center justify-center p-1">
                        <PokemonAvatar
                          id={prod.pokemonId}
                          name={prod.name}
                          fallbackEmoji={prod.emoji}
                          className="w-full h-full"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-rose-100/80 dark:bg-rose-950/60 flex items-center justify-center text-3xl">
                        {prod.emoji}
                      </div>
                    )}
                    <span className="text-[11px] font-bold text-[var(--tbgm-primary)]">
                      {prod.rarity}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base mt-3">{prod.name}</h3>
                  <p className="text-xs text-[var(--tbgm-muted)] mt-1 leading-relaxed">
                    {prod.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--tbgm-border)] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className="font-mono-num font-bold text-sm inline-flex items-center gap-1.5 flex-wrap"
                      style={{ color: payment.hex }}
                    >
                      {renderSelectedIcon('sm')}
                      <span>
                        {payment.cost.toLocaleString('vi-VN')} {payment.unitLabel}
                      </span>
                    </div>
                    {!(payCurrency === 'dream' && dreamRank === 'A') && (
                      <div className="text-[10px] text-[var(--tbgm-muted)] font-mono-num">
                        Giá gốc: {prod.price.toLocaleString('vi-VN')} Dream
                      </div>
                    )}
                    {isSpiritAdopted ? (
                      <div className="text-[11px] tbgm-permanent-black font-semibold">
                        Đã nhận nuôi (1/1)
                      </div>
                    ) : (
                      ownedQty > 0 && (
                        <div className="text-[11px] tbgm-permanent-black font-semibold">
                          Đang có: {ownedQty}
                        </div>
                      )
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={isSpiritAdopted}
                    onClick={() => handleBuy(prod)}
                    className={`h-9 px-4 rounded-full text-xs font-bold whitespace-nowrap transition-opacity ${
                      isSpiritAdopted
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 tbgm-permanent-black border border-emerald-300 dark:border-emerald-700 cursor-not-allowed'
                        : canAfford
                          ? 'bakery-btn-primary cursor-pointer'
                          : 'bakery-btn-primary opacity-70 cursor-pointer'
                    }`}
                  >
                    {isSpiritAdopted
                      ? '✓ Đã nhận nuôi'
                      : prod.spiritTemplate
                        ? 'Nhận nuôi'
                        : 'Mua ngay'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

