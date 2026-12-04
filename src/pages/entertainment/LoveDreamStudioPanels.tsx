import React, { useMemo, useState } from 'react';
import {
  Award,
  BookHeart,
  CheckCircle2,
  Crown,
  Download,
  Flame,
  Gift,
  Heart,
  Layers,
  PackageOpen,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react';
import {
  AIKATSU_BRANDS,
  AIKATSU_FEATURED_COLLECTIONS,
  type AikatsuAuraType,
  type AikatsuOutfitCard,
} from '../../data/aikatsuWorldData';
import {
  getBrandAffinityLevel,
  getCardEffectiveAppeal,
  getCardEffectiveStars,
  getDailyCoordHoroscope,
  getDailyDesignerOrders,
  getStarUpgradeCost,
  MAGAZINE_STICKERS,
  MAGAZINE_THEMES,
  RUNWAY_SEASONS,
  STYLE_AUDITION_CHALLENGES,
  type GachaRarityTier,
  type LoveDreamLookbookEntry,
  type LoveDreamMagazineCover,
  type LoveDreamStudioState,
  type LoveDreamUnitPreset,
  type RunwaySeasonId,
} from '../../data/loveDreamExtensionsData';
import { getLocalDateKey } from '../../data/entertainmentData';
import type { Character } from '../../types';

export type LoveDreamStudioPanelTab =
  | 'gacha'
  | 'lookbook'
  | 'audition'
  | 'evolution'
  | 'atelier'
  | 'runway'
  | 'magazine'
  | 'unit'
  | 'horoscope'
  | 'brands'
  | 'orders';

export interface EquippedCoordIds {
  fullCoordId: string | null;
  topId: string | null;
  bottomId: string | null;
  shoesId: string | null;
}

interface LoveDreamStudioPanelsProps {
  activeTab: LoveDreamStudioPanelTab;
  allCards: AikatsuOutfitCard[];
  cardsById: Map<string, AikatsuOutfitCard>;
  equippedCoord: EquippedCoordIds;
  equippedCardsList: AikatsuOutfitCard[];
  hasFullCoordBonus: boolean;
  totalEquippedAppeal: number;
  studio: LoveDreamStudioState;
  updateStudio: (updater: (prev: LoveDreamStudioState) => LoveDreamStudioState) => void;
  characters: Character[];
  currentCurrencyBalance: number;
  currencyUnitLabel: string;
  spendCurrency: (cost: number, reasonLabel: string) => boolean;
  addCardToInventory: (card: AikatsuOutfitCard, count?: number) => void;
  grantReward: (opts: { coins: number; exp: number; toastText: string }) => void;
  onAddCustomCard: (card: AikatsuOutfitCard) => void;
  onEquipCoordIds: (next: EquippedCoordIds, label: string) => void;
  onEquipCard: (card: AikatsuOutfitCard) => void;
  onInspectCard: (card: AikatsuOutfitCard) => void;
  pushToast: (msg: string, type?: 'success' | 'error' | 'info' | 'sparkle') => void;
}

const GACHA_TIER_META: Record<GachaRarityTier, { badge: string; essence: number; label: string }> = {
  'Secret Hologram': {
    badge: 'bg-gradient-to-r from-fuchsia-600 via-amber-400 to-cyan-500 text-white',
    essence: 35,
    label: 'SECRET HOLOGRAM',
  },
  PR: {
    badge: 'bg-gradient-to-r from-amber-500 via-pink-500 to-indigo-600 text-white',
    essence: 18,
    label: 'PR · PREMIUM RARE',
  },
  SR: {
    badge: 'bg-gradient-to-r from-purple-600 to-pink-500 text-white',
    essence: 12,
    label: 'SR · SUPER RARE',
  },
  R: {
    badge: 'bg-sky-600 text-white',
    essence: 8,
    label: 'R · RARE',
  },
  N: {
    badge: 'bg-slate-600 text-white',
    essence: 5,
    label: 'N · NORMAL',
  },
};

function rollGachaRarity(): GachaRarityTier {
  const r = Math.random() * 100;
  if (r < 6) return 'Secret Hologram';
  if (r < 24) return 'PR';
  if (r < 54) return 'SR';
  if (r < 84) return 'R';
  return 'N';
}

export const LoveDreamStudioPanels: React.FC<LoveDreamStudioPanelsProps> = ({
  activeTab,
  allCards,
  cardsById,
  equippedCoord,
  equippedCardsList,
  hasFullCoordBonus,
  totalEquippedAppeal,
  studio,
  updateStudio,
  characters,
  currentCurrencyBalance,
  currencyUnitLabel,
  spendCurrency,
  addCardToInventory,
  grantReward,
  onAddCustomCard,
  onEquipCoordIds,
  onEquipCard,
  onInspectCard,
  pushToast,
}) => {
  const todayKey = getLocalDateKey(new Date());
  const todayHoroscope = useMemo(() => getDailyCoordHoroscope(todayKey), [todayKey]);
  const dailyOrders = useMemo(() => getDailyDesignerOrders(todayKey), [todayKey]);

  // 1. Gacha state
  const [gachaResults, setGachaResults] = useState<
    Array<{ card: AikatsuOutfitCard; tier: GachaRarityTier; isNew: boolean; essenceGained: number }>
  >([]);
  const [gachaOpening, setGachaOpening] = useState(false);

  // 2. Lookbook state
  const [lookbookName, setLookbookName] = useState('');
  const [lookbookNote, setLookbookNote] = useState('');
  const [lookbookCharId, setLookbookCharId] = useState<string>('');

  // 3. Audition state
  const [auditionResult, setAuditionResult] = useState<{
    challengeId: string;
    rank: 'A' | 'S' | 'SS' | 'SSS';
    score: number;
    auraMatchCount: number;
    unlockedTitle: string | null;
  } | null>(null);

  // 4. Hologram 3D tilt state for Evolution showcase
  const [selectedEvoCardId, setSelectedEvoCardId] = useState<string>(
    () => equippedCardsList[0]?.id || allCards[0]?.id || ''
  );
  const [holoTilt, setHoloTilt] = useState<{ rx: number; ry: number; glareX: number; glareY: number }>({
    rx: 0,
    ry: 0,
    glareX: 50,
    glareY: 50,
  });

  // 5. Atelier Synthesis state
  const [atelierSelectedIds, setAtelierSelectedIds] = useState<string[]>([]);
  const [atelierCustomName, setAtelierCustomName] = useState('Starlight Prism Dream');
  const [atelierSlot, setAtelierSlot] = useState<'Top' | 'Bottom' | 'Shoes'>('Top');
  const [atelierResult, setAtelierResult] = useState<AikatsuOutfitCard | null>(null);

  // 6. Seasonal Runway state
  const [selectedSeason, setSelectedSeason] = useState<RunwaySeasonId>('spring');
  const [runwayBattleLog, setRunwayBattleLog] = useState<{
    won: boolean;
    roundLabel: string;
    rivalName: string;
    playerScore: number;
    rivalScore: number;
  } | null>(null);

  // 7. Magazine Cover Studio state
  const [magHeadline, setMagHeadline] = useState('LOVE DREAM COUTURE');
  const [magSubtitle, setMagSubtitle] = useState('Bộ Sưu Tập Ánh Sao Mùa Lễ Hội');
  const [magIssue, setMagIssue] = useState('NO. 2026 · SPECIAL PR');
  const [magSignature, setMagSignature] = useState('★ Chủ Tiệm Bánh ★');
  const [magThemeId, setMagThemeId] = useState<string>(MAGAZINE_THEMES[0].id);
  const [magStickers, setMagStickers] = useState<string[]>(['✨', '🦋', '👑']);

  // 8. Unit Coord Duo / Trio state
  const [unitMode, setUnitMode] = useState<'duo' | 'trio'>('duo');
  const [unitName, setUnitName] = useState('Starlight Dream Unit');
  const [unitColIdx1, setUnitColIdx1] = useState(0);
  const [unitColIdx2, setUnitColIdx2] = useState(1);
  const [unitColIdx3, setUnitColIdx3] = useState(2);
  const [unitLiveResult, setUnitLiveResult] = useState<{
    synergyLabel: string;
    multiplier: number;
    finalScore: number;
  } | null>(null);

  // 9. Designer Orders selection state
  const [orderPickMap, setOrderPickMap] = useState<Record<string, string[]>>({});

  const ownedSet = useMemo(() => new Set(studio.ownedCardIds), [studio.ownedCardIds]);
  const completedTodayOrders = useMemo(
    () => new Set(studio.completedOrderIdsByDate[todayKey] || []),
    [studio.completedOrderIdsByDate, todayKey]
  );

  // Helper: bump Brand Affinity XP
  const bumpBrandAffinity = (brandName: string, deltaXp: number) => {
    if (!brandName || deltaXp <= 0) return;
    updateStudio((prev) => ({
      ...prev,
      brandAffinityXp: {
        ...prev.brandAffinityXp,
        [brandName]: (prev.brandAffinityXp[brandName] || 0) + deltaXp,
      },
    }));
  };

  // ==================== HANDLER: GACHA PULL ====================
  const handleGachaPull = (count: 1 | 10) => {
    const cost = count === 1 ? 450 : 4000;
    if (!spendCurrency(cost, `Quay Gacha x${count} Love Dream`)) return;
    setGachaOpening(true);

    const pool = allCards.length > 0 ? allCards : [];
    const results: Array<{
      card: AikatsuOutfitCard;
      tier: GachaRarityTier;
      isNew: boolean;
      essenceGained: number;
    }> = [];
    const newlyOwned = new Set(studio.ownedCardIds);
    let totalEssence = 0;
    const brandGains: Record<string, number> = {};

    for (let i = 0; i < count; i += 1) {
      let tier = rollGachaRarity();
      // Guarantee at least PR or Secret Hologram on 10th pull of a x10 pack!
      if (count === 10 && i === 9 && !results.some((r) => r.tier === 'PR' || r.tier === 'Secret Hologram')) {
        tier = Math.random() < 0.35 ? 'Secret Hologram' : 'PR';
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      if (!chosen) continue;
      const isNew = !newlyOwned.has(chosen.id);
      newlyOwned.add(chosen.id);
      const essenceGained = GACHA_TIER_META[tier].essence + (isNew ? 0 : 10);
      totalEssence += essenceGained;
      brandGains[chosen.brand] = (brandGains[chosen.brand] || 0) + (tier === 'Secret Hologram' ? 45 : 20);
      addCardToInventory(chosen, 1);
      results.push({ card: chosen, tier, isNew, essenceGained });
    }

    updateStudio((prev) => {
      const nextAff = { ...prev.brandAffinityXp };
      for (const [b, xp] of Object.entries(brandGains)) {
        nextAff[b] = (nextAff[b] || 0) + xp;
      }
      return {
        ...prev,
        ownedCardIds: Array.from(newlyOwned),
        starlightEssence: prev.starlightEssence + totalEssence,
        totalGachaPulls: prev.totalGachaPulls + count,
        brandAffinityXp: nextAff,
      };
    });

    window.setTimeout(() => {
      setGachaResults(results);
      setGachaOpening(false);
      const secretCount = results.filter((r) => r.tier === 'Secret Hologram').length;
      grantReward({
        coins: count === 10 ? 450 : 120,
        exp: count === 10 ? 380 : 110,
        toastText:
          secretCount > 0
            ? `Bùng nổ! Rút trúng ${secretCount} thẻ SECRET HOLOGRAM & +${totalEssence} Mảnh Ánh Sao!`
            : `Đã mở gói Booster Pack x${count} (+${totalEssence} Mảnh Ánh Sao)!`,
      });
    }, 320);
  };

  // ==================== HANDLER: LOOKBOOK SAVE ====================
  const handleSaveLookbook = () => {
    const cleanName = lookbookName.trim() || `Bộ Coord #${studio.lookbook.length + 1}`;
    const linkedChar = characters.find((c) => c.id === lookbookCharId) || null;
    const entry: LoveDreamLookbookEntry = {
      id: `lb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      note: lookbookNote.trim() || 'Mix-match độc quyền Love Dream Studio',
      characterId: linkedChar ? linkedChar.id : null,
      characterName: linkedChar ? linkedChar.name : null,
      topId: equippedCoord.topId,
      bottomId: equippedCoord.bottomId,
      shoesId: equippedCoord.shoesId,
      totalAppeal: totalEquippedAppeal,
      createdAt: Date.now(),
    };
    updateStudio((prev) => ({
      ...prev,
      lookbook: [entry, ...prev.lookbook].slice(0, 40),
    }));
    setLookbookName('');
    setLookbookNote('');
    pushToast(`Đã lưu bộ "${cleanName}" vào Sổ Tay My Lookbook!`, 'sparkle');
  };

  // ==================== HANDLER: STYLE AUDITION ====================
  const handleRunAudition = (challengeId: string) => {
    const challenge = STYLE_AUDITION_CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) return;
    const auraMatchCount = equippedCardsList.filter((c) => c.auraType === challenge.targetAura).length;
    const horoscopeActive = studio.horoscopeDrawnDate === todayKey;
    const horoscopeMatch =
      horoscopeActive &&
      equippedCardsList.some(
        (c) => c.auraType === todayHoroscope.luckyAura || c.brand === todayHoroscope.luckyBrand
      );
    const auraBonus = auraMatchCount * 280;
    const fullBonus = challenge.requireFullCoord && hasFullCoordBonus ? 400 : 0;
    const fortuneBonus = horoscopeMatch ? Math.round(totalEquippedAppeal * 0.3) : 0;
    const score = totalEquippedAppeal + auraBonus + fullBonus + fortuneBonus + 220;

    let rank: 'A' | 'S' | 'SS' | 'SSS' = 'A';
    if (score >= challenge.minAppealForSSS) rank = 'SSS';
    else if (score >= challenge.minAppealForSS) rank = 'SS';
    else if (score >= challenge.minAppealForS) rank = 'S';

    const rankOrder = { A: 1, S: 2, SS: 3, SSS: 4 };
    const unlockedTitle = rank === 'SS' || rank === 'SSS' ? challenge.rewardTitle : null;
    updateStudio((prev) => {
      const prevRank = prev.auditionBestRanks[challenge.id];
      const bestRank = !prevRank || rankOrder[rank] > rankOrder[prevRank] ? rank : prevRank;
      const nextTitles =
        unlockedTitle && !prev.unlockedTitles.includes(unlockedTitle)
          ? [...prev.unlockedTitles, unlockedTitle]
          : prev.unlockedTitles;
      return {
        ...prev,
        auditionBestRanks: { ...prev.auditionBestRanks, [challenge.id]: bestRank },
        unlockedTitles: nextTitles,
        starlightEssence: prev.starlightEssence + (rank === 'SSS' ? 30 : rank === 'SS' ? 20 : 12),
      };
    });
    if (equippedCardsList[0]) {
      bumpBrandAffinity(equippedCardsList[0].brand, 35);
    }
    setAuditionResult({ challengeId, rank, score, auraMatchCount, unlockedTitle });
    const mult = rank === 'SSS' ? 1.5 : rank === 'SS' ? 1.25 : rank === 'S' ? 1 : 0.7;
    grantReward({
      coins: Math.round(challenge.rewardCoins * mult),
      exp: Math.round(challenge.rewardExp * mult),
      toastText: `Đấu Trường "${challenge.title}": Đạt hạng ${rank} (${score.toLocaleString('vi-VN')} AP)!`,
    });
  };

  // ==================== HANDLER: STAR EVOLUTION ====================
  const evoCard = cardsById.get(selectedEvoCardId) || equippedCardsList[0] || allCards[0];
  const handleUpgradeCardStar = (card: AikatsuOutfitCard) => {
    const currentStar = getCardEffectiveStars(card, studio.cardStars);
    if (currentStar >= 5) {
      pushToast(`Thẻ [${card.code}] đã đạt cấp tối đa ★5 rồi!`, 'info');
      return;
    }
    const cost = getStarUpgradeCost(currentStar);
    if (!spendCurrency(cost, `Nâng sao thẻ ${card.code} lên ★${currentStar + 1}`)) return;
    const nextStar = currentStar + 1;
    updateStudio((prev) => ({
      ...prev,
      cardStars: { ...prev.cardStars, [card.id]: nextStar },
      brandAffinityXp: {
        ...prev.brandAffinityXp,
        [card.brand]: (prev.brandAffinityXp[card.brand] || 0) + 40,
      },
    }));
    grantReward({
      coins: 150,
      exp: 220,
      toastText: `Nâng cấp thành công [${card.code}] ${card.name} lên ★${nextStar} (+150 AP vĩnh viễn)!`,
    });
  };

  // ==================== HANDLER: DREAM ATELIER SYNTHESIS ====================
  const handleToggleAtelierCard = (cardId: string) => {
    setAtelierSelectedIds((prev) => {
      if (prev.includes(cardId)) return prev.filter((id) => id !== cardId);
      if (prev.length >= 3) return [...prev.slice(1), cardId];
      return [...prev, cardId];
    });
  };

  const handleSynthesizeDreamRare = () => {
    if (atelierSelectedIds.length !== 3) {
      pushToast('Hãy chọn đúng 3 thẻ nguồn để ghép thành thẻ Dream Rare (DR)!', 'error');
      return;
    }
    if (studio.starlightEssence < 45) {
      pushToast('Cần tối thiểu 45 Mảnh Ánh Sao (nhận từ Gacha / Đơn Thiết Kế / Đấu Trường) để chế tác!', 'error');
      return;
    }
    const sources = atelierSelectedIds.map((id) => cardsById.get(id)).filter(Boolean) as AikatsuOutfitCard[];
    if (sources.length < 3) return;
    const avgAp = Math.round(sources.reduce((s, c) => s + getCardEffectiveAppeal(c, studio.cardStars), 0) / 3);
    const boostedAp = Math.max(920, avgAp + 340);
    const lead = sources[0];
    const cleanName = atelierCustomName.trim() || `${lead.brand} Prism Dream`;
    const slotMap: Record<'Top' | 'Bottom' | 'Shoes', 'TOPS' | 'BOTTOMS' | 'SHOES'> = {
      Top: 'TOPS',
      Bottom: 'BOTTOMS',
      Shoes: 'SHOES',
    };
    const serial = 500 + allCards.length + 1;
    const newCard: AikatsuOutfitCard = {
      id: `ld-dr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: `DR-PRISM-${String(serial).slice(-3)}`,
      serialNumber: serial,
      name: `${cleanName} (${slotMap[atelierSlot]})`,
      coordSet: `${cleanName} DR Set`,
      brand: lead.brand,
      auraType: lead.auraType,
      category: atelierSlot,
      slotLabel: slotMap[atelierSlot],
      styleLabel: `${lead.auraType} / Starlight Prism DR`,
      stars: 5,
      rarity: 'SPR',
      appealPoints: boostedAp,
      price: 2200,
      emoji: '🌟',
      primaryColor: '#7c3aed',
      secondaryColor: '#f472b6',
      accentColor: '#ec4899',
      imageUrl: lead.imageUrl,
      description: `Thẻ Starlight Prism Dream Rare độc bản chế tác từ ${sources.map((s) => s.code).join(' + ')} tại Xưởng Dream Atelier.`,
      specialAppeal: 'Starlight Prism Genesis!',
      isCustom: true,
    };

    onAddCustomCard(newCard);
    addCardToInventory(newCard, 1);
    updateStudio((prev) => ({
      ...prev,
      starlightEssence: Math.max(0, prev.starlightEssence - 45),
      ownedCardIds: Array.from(new Set([...prev.ownedCardIds, newCard.id])),
      cardStars: { ...prev.cardStars, [newCard.id]: 3 },
      brandAffinityXp: {
        ...prev.brandAffinityXp,
        [lead.brand]: (prev.brandAffinityXp[lead.brand] || 0) + 65,
      },
    }));
    setAtelierResult(newCard);
    setAtelierSelectedIds([]);
    grantReward({
      coins: 500,
      exp: 420,
      toastText: `Chế tác thành công thẻ độc bản [${newCard.code}] ${newCard.name} (${boostedAp} AP)!`,
    });
  };

  // ==================== HANDLER: SEASONAL RUNWAY CUP ====================
  const activeSeasonSpec = RUNWAY_SEASONS.find((s) => s.id === selectedSeason) || RUNWAY_SEASONS[0];
  const currentSeasonWins = studio.runwaySeasonStage[selectedSeason] || 0;

  const handlePlayRunwayRound = () => {
    const roundIdx = Math.min(2, currentSeasonWins);
    const roundInfo = activeSeasonSpec.rounds[roundIdx];
    const auraBonus =
      equippedCardsList.filter((c) => c.auraType === activeSeasonSpec.targetAura).length * 240;
    const fullBonus = hasFullCoordBonus ? 380 : 0;
    const playerScore = totalEquippedAppeal + auraBonus + fullBonus + Math.floor(Math.random() * 240 + 180);
    const won = playerScore >= roundInfo.targetScore;

    setRunwayBattleLog({
      won,
      roundLabel: roundInfo.label,
      rivalName: roundInfo.rivalName,
      playerScore,
      rivalScore: roundInfo.targetScore,
    });

    if (won) {
      const nextWins = Math.min(3, Math.max(currentSeasonWins, roundIdx + 1));
      const clearedAll = nextWins >= 3;
      updateStudio((prev) => ({
        ...prev,
        runwaySeasonStage: { ...prev.runwaySeasonStage, [selectedSeason]: nextWins },
        unlockedRunwayMedals:
          clearedAll && !prev.unlockedRunwayMedals.includes(selectedSeason)
            ? [...prev.unlockedRunwayMedals, selectedSeason]
            : prev.unlockedRunwayMedals,
        activeStageFrame: clearedAll ? selectedSeason : prev.activeStageFrame,
        starlightEssence: prev.starlightEssence + (clearedAll ? 40 : 18),
      }));
      grantReward({
        coins: clearedAll ? 950 : 480,
        exp: clearedAll ? 600 : 340,
        toastText: clearedAll
          ? `Vô địch ${activeSeasonSpec.name}! Đã mở khoá ${activeSeasonSpec.medalName} & ${activeSeasonSpec.frameName}!`
          : `Chiến thắng ${roundInfo.label} trước ${roundInfo.rivalName} (${playerScore.toLocaleString('vi-VN')} AP)!`,
      });
    } else {
      pushToast(
        `Chưa vượt qua ${roundInfo.rivalName} (${playerScore.toLocaleString('vi-VN')} / ${roundInfo.targetScore.toLocaleString('vi-VN')} AP). Hãy phối đủ Bộ 3 Món hoặc Nâng Sao thẻ nhé!`,
        'info'
      );
    }
  };

  // ==================== HANDLER: MAGAZINE COVER STUDIO ====================
  const activeMagTheme = MAGAZINE_THEMES.find((t) => t.id === magThemeId) || MAGAZINE_THEMES[0];

  const handleSaveMagazineCover = () => {
    const cover: LoveDreamMagazineCover = {
      id: `mag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      headline: magHeadline.trim() || 'LOVE DREAM COUTURE',
      subtitle: magSubtitle.trim() || 'Ấn Phẩm Đặc Biệt Sưu Tầm',
      issueNumber: magIssue.trim() || 'NO. 2026',
      signature: magSignature.trim() || '★ Love Dream Idol ★',
      themeId: magThemeId,
      stickers: magStickers,
      topId: equippedCoord.topId,
      bottomId: equippedCoord.bottomId,
      shoesId: equippedCoord.shoesId,
      totalAppeal: totalEquippedAppeal,
      createdAt: Date.now(),
    };
    updateStudio((prev) => ({
      ...prev,
      magazineCovers: [cover, ...prev.magazineCovers].slice(0, 24),
    }));
    grantReward({
      coins: 260,
      exp: 200,
      toastText: `Đã xuất bản bìa tạp chí "${cover.headline}" vào Phòng Trưng Bày!`,
    });
  };

  const handleDownloadMagazinePng = async () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 1040;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Gradient editorial background
      const grad = ctx.createLinearGradient(0, 0, 720, 1040);
      if (magThemeId === 'indigo-galaxy') {
        grad.addColorStop(0, '#312e81');
        grad.addColorStop(0.5, '#7e22ce');
        grad.addColorStop(1, '#ec4899');
      } else if (magThemeId === 'velvet-noir') {
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(0.55, '#581c87');
        grad.addColorStop(1, '#881337');
      } else if (magThemeId === 'pastel-dream') {
        grad.addColorStop(0, '#f472b6');
        grad.addColorStop(0.5, '#e879f9');
        grad.addColorStop(1, '#818cf8');
      } else {
        grad.addColorStop(0, '#e11d48');
        grad.addColorStop(0.55, '#ec4899');
        grad.addColorStop(1, '#f59e0b');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 1040);

      // Editorial inner border
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, 672, 992);

      // Top masthead
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 52px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(magHeadline.slice(0, 22).toUpperCase(), 360, 104);

      ctx.fillStyle = '#fde68a';
      ctx.font = '700 20px monospace';
      ctx.fillText(`${magIssue}  ·  ${activeMagTheme.stampText}`, 360, 144);

      // Load equipped 3-piece coord card thumbnails onto a balanced editorial grid
      const slots = equippedCardsList.slice(0, 3);
      const positions = [
        { x: 64, y: 185, w: 280, h: 330 },
        { x: 376, y: 185, w: 280, h: 330 },
        { x: 220, y: 535, w: 280, h: 330 },
      ];
      for (let i = 0; i < slots.length; i += 1) {
        const card = slots[i];
        const pos = positions[i];
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(pos.x, pos.y, pos.w, pos.h);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(pos.x, pos.y, pos.w, pos.h);

        if (card.imageUrl) {
          await new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              const scale = Math.min((pos.w - 16) / img.width, (pos.h - 52) / img.height);
              const dw = img.width * scale;
              const dh = img.height * scale;
              ctx.drawImage(img, pos.x + (pos.w - dw) / 2, pos.y + 8 + (pos.h - 52 - dh) / 2, dw, dh);
              resolve();
            };
            img.onerror = () => resolve();
            img.src = card.imageUrl!;
          });
        } else {
          ctx.font = '96px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(card.emoji, pos.x + pos.w / 2, pos.y + 170);
        }

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${card.code} · ${card.slotLabel || card.category}`, pos.x + pos.w / 2, pos.y + pos.h - 14);
      }

      // Bottom editorial footer + stickers + signature
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(magSubtitle.slice(0, 42), 360, 916);

      ctx.fillStyle = '#fef08a';
      ctx.font = '800 22px monospace';
      ctx.fillText(`TOTAL APPEAL ★ ${totalEquippedAppeal.toLocaleString('vi-VN')} AP`, 360, 954);

      ctx.fillStyle = '#fbcfe8';
      ctx.font = 'italic 700 24px Georgia, serif';
      ctx.fillText(`${magStickers.join(' ')}   ${magSignature}`, 360, 994);

      const link = document.createElement('a');
      link.download = `love-dream-magazine-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      pushToast('Đã tải ảnh bìa Tạp Chí Love Dream HD về máy!', 'success');
    } catch {
      pushToast('Không thể xuất PNG trên trình duyệt này, bìa tạp chí vẫn đã được lưu trong Phòng Trưng Bày!', 'info');
    }
  };

  // ==================== HANDLER: UNIT COORD DUO / TRIO ====================
  const selectedUnitCollections = useMemo(() => {
    const idxs = unitMode === 'trio' ? [unitColIdx1, unitColIdx2, unitColIdx3] : [unitColIdx1, unitColIdx2];
    return idxs.map((idx, pos) => {
      const col = AIKATSU_FEATURED_COLLECTIONS[idx % AIKATSU_FEATURED_COLLECTIONS.length];
      const memberCards = col.cardIds.map((id) => cardsById.get(id)).filter(Boolean) as AikatsuOutfitCard[];
      const appeal = memberCards.reduce((sum, c) => sum + getCardEffectiveAppeal(c, studio.cardStars), 0);
      return {
        label: `Idol #${pos + 1}`,
        brandName: col.brand,
        auraType: col.auraType,
        title: col.title,
        cardIds: col.cardIds,
        appeal,
        bannerUrl: col.bannerUrl,
      };
    });
  }, [cardsById, studio.cardStars, unitColIdx1, unitColIdx2, unitColIdx3, unitMode]);

  const unitSynergyPreview = useMemo(() => {
    const uniqueAuras = new Set(selectedUnitCollections.map((m) => m.auraType));
    const uniqueBrands = new Set(selectedUnitCollections.map((m) => m.brandName));
    const baseAppeal = selectedUnitCollections.reduce((s, m) => s + m.appeal, 0);
    let synergyLabel = 'Harmony Mix Combo';
    let multiplier = 1.6;
    if (uniqueBrands.size === 1) {
      synergyLabel = 'Twin Brand Resonance (Song Sinh Thương Hiệu)';
      multiplier = 2.0;
    } else if (uniqueAuras.size === 1) {
      synergyLabel = `Pure ${selectedUnitCollections[0]?.auraType} Unit Appeal`;
      multiplier = 1.9;
    } else if (uniqueAuras.size === selectedUnitCollections.length) {
      synergyLabel = 'Prism Contrast Harmony (Đối Lập Bùng Nổ)';
      multiplier = 2.15;
    }
    return {
      synergyLabel,
      multiplier,
      finalScore: Math.round(baseAppeal * multiplier),
    };
  }, [selectedUnitCollections]);

  const handlePerformUnitLive = () => {
    const preset: LoveDreamUnitPreset = {
      id: `unit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      unitName: unitName.trim() || 'Love Dream Unit',
      mode: unitMode,
      members: selectedUnitCollections.map((m) => ({
        label: m.label,
        brandName: m.brandName,
        auraType: m.auraType,
        cardIds: m.cardIds,
        appeal: m.appeal,
      })),
      synergyLabel: unitSynergyPreview.synergyLabel,
      synergyMultiplier: unitSynergyPreview.multiplier,
      totalScore: unitSynergyPreview.finalScore,
      createdAt: Date.now(),
    };
    updateStudio((prev) => {
      const nextAff = { ...prev.brandAffinityXp };
      for (const m of selectedUnitCollections) {
        nextAff[m.brandName] = (nextAff[m.brandName] || 0) + 30;
      }
      return {
        ...prev,
        unitPresets: [preset, ...prev.unitPresets].slice(0, 15),
        brandAffinityXp: nextAff,
        starlightEssence: prev.starlightEssence + 22,
      };
    });
    setUnitLiveResult(unitSynergyPreview);
    grantReward({
      coins: unitMode === 'trio' ? 760 : 620,
      exp: unitMode === 'trio' ? 520 : 420,
      toastText: `Unit "${preset.unitName}" bùng nổ ${unitSynergyPreview.synergyLabel} (${unitSynergyPreview.finalScore.toLocaleString('vi-VN')} AP)!`,
    });
  };

  // ==================== HANDLER: DAILY HOROSCOPE ====================
  const handleDrawHoroscope = () => {
    const alreadyDrawn = studio.horoscopeDrawnDate === todayKey;
    updateStudio((prev) => ({
      ...prev,
      horoscopeDrawnDate: todayKey,
      starlightEssence: prev.starlightEssence + (alreadyDrawn ? 0 : 15),
    }));
    if (alreadyDrawn) {
      pushToast(`Bùa May Mắn Phong Cách ${todayHoroscope.luckyAura} hôm nay đang được kích hoạt (+30% Bonus)!`, 'info');
    } else {
      grantReward({
        coins: 350,
        exp: 240,
        toastText: `Đã bốc lá "${todayHoroscope.cardTitle}"! Hôm nay hợp hệ ${todayHoroscope.luckyAura} & ${todayHoroscope.luckyBrand} (+30% Bonus)!`,
      });
    }
  };

  // ==================== HANDLER: DESIGNER ORDERS ====================
  const handleToggleOrderCard = (orderId: string, cardId: string, maxPick: number) => {
    setOrderPickMap((prev) => {
      const current = prev[orderId] || [];
      if (current.includes(cardId)) {
        return { ...prev, [orderId]: current.filter((id) => id !== cardId) };
      }
      if (current.length >= maxPick) {
        return { ...prev, [orderId]: [...current.slice(1), cardId] };
      }
      return { ...prev, [orderId]: [...current, cardId] };
    });
  };

  const handleDeliverOrder = (orderId: string) => {
    const order = dailyOrders.find((o) => o.id === orderId);
    if (!order) return;
    if (completedTodayOrders.has(order.id)) {
      pushToast('Đơn hàng này đã hoàn thành trong hôm nay rồi!', 'info');
      return;
    }
    const pickedIds = orderPickMap[order.id] || [];
    const pickedCards = pickedIds.map((id) => cardsById.get(id)).filter(Boolean) as AikatsuOutfitCard[];
    if (pickedCards.length < order.requiredCount) {
      pushToast(`Hãy chọn đủ ${order.requiredCount} thẻ phù hợp để giao đơn hàng!`, 'error');
      return;
    }
    if (order.requiredAura && !pickedCards.some((c) => c.auraType === order.requiredAura)) {
      pushToast(`Đơn hàng yêu cầu có ít nhất 1 thẻ hệ ${order.requiredAura}!`, 'error');
      return;
    }
    if (order.requiredCategory && !pickedCards.some((c) => c.category === order.requiredCategory)) {
      pushToast(`Đơn hàng yêu cầu có ít nhất 1 thẻ loại ${order.requiredCategory}!`, 'error');
      return;
    }
    const sumAp = pickedCards.reduce((s, c) => s + getCardEffectiveAppeal(c, studio.cardStars), 0);
    if (sumAp < order.minTotalAppeal) {
      pushToast(
        `Tổng điểm AP đang là ${sumAp.toLocaleString('vi-VN')}, cần tối thiểu ${order.minTotalAppeal.toLocaleString('vi-VN')} AP!`,
        'error'
      );
      return;
    }

    updateStudio((prev) => ({
      ...prev,
      completedOrderIdsByDate: {
        ...prev.completedOrderIdsByDate,
        [todayKey]: Array.from(new Set([...(prev.completedOrderIdsByDate[todayKey] || []), order.id])),
      },
      totalOrdersCompleted: prev.totalOrdersCompleted + 1,
      starlightEssence: prev.starlightEssence + order.rewardEssence,
    }));
    grantReward({
      coins: order.rewardCoins,
      exp: order.rewardExp,
      toastText: `Giao thành công "${order.title}" cho ${order.clientName}! +${order.rewardEssence} Mảnh Ánh Sao!`,
    });
  };

  // ==================== RENDER BY ACTIVE TAB ====================

  // TAB: GACHA BOOSTER PACK + COLLECTION ALBUM %
  if (activeTab === 'gacha') {
    const albumPercent = allCards.length > 0 ? Math.round((ownedSet.size / allCards.length) * 100) : 0;
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
              Máy Quay Thẻ Gacha & Gói Booster Pack
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Rút gói thẻ 1 lần hoặc 10 lần (bảo hiểm PR / Secret Hologram) bằng {currencyUnitLabel} · Mảnh Ánh Sao:{' '}
              <span className="font-mono font-extrabold text-indigo-600 dark:text-indigo-300 tabular-nums">
                {studio.starlightEssence}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono font-extrabold tabular-nums">
            <span>Album: {ownedSet.size}/{allCards.length} ({albumPercent}%)</span>
            <span>·</span>
            <span>Đã quay: {studio.totalGachaPulls} lượt</span>
          </div>
        </div>

        {/* Pull buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl p-4 border border-pink-200 dark:border-slate-700 bg-rose-50/60 dark:bg-slate-800/80 flex flex-col justify-between gap-3">
            <div>
              <div className="text-sm font-display font-extrabold text-rose-900 dark:text-white">
                Gói Booster Đơn (x1 Thẻ)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Mở 1 thẻ ngẫu nhiên thuộc độ hiếm N · R · SR · PR · Secret Hologram + Mảnh Ánh Sao.
              </p>
            </div>
            <button
              type="button"
              disabled={gachaOpening || currentCurrencyBalance < 450}
              onClick={() => handleGachaPull(1)}
              className="h-11 px-5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
            >
              <PackageOpen className="w-4 h-4" />
              <span>Mở Gói x1 (450 {currencyUnitLabel.split(' ')[0]})</span>
            </button>
          </div>

          <div className="rounded-2xl p-4 border-2 border-indigo-300 dark:border-indigo-700 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-slate-800 dark:to-indigo-950 flex flex-col justify-between gap-3">
            <div>
              <div className="text-sm font-display font-extrabold text-indigo-950 dark:text-white">
                Hộp Booster Cao Cấp (x10 Thẻ · Chắc Chắn PR+)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Ưu đãi tiết kiệm 500 xu · Cam kết tối thiểu 1 thẻ PR hoặc Secret Hologram lấp lánh!
              </p>
            </div>
            <button
              type="button"
              disabled={gachaOpening || currentCurrencyBalance < 4000}
              onClick={() => handleGachaPull(10)}
              className="h-11 px-5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2 shadow-md whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Mở Hộp x10 (4.000 {currencyUnitLabel.split(' ')[0]})</span>
            </button>
          </div>
        </div>

        {/* Reveal Grid */}
        {gachaResults.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-pink-100 dark:border-slate-800">
            <h3 className="font-display font-extrabold text-sm text-rose-900 dark:text-rose-200">
              Kết Quả Xé Gói Booster Pack Vừa Mở
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {gachaResults.map((res, idx) => (
                <div
                  key={`${res.card.id}-${idx}`}
                  onClick={() => onInspectCard(res.card)}
                  className={`rounded-2xl p-2.5 border-2 cursor-pointer transition-transform hover:-translate-y-1 space-y-2 ${
                    res.tier === 'Secret Hologram'
                      ? 'border-amber-400 bg-gradient-to-br from-fuchsia-50 via-amber-50 to-cyan-50 dark:from-fuchsia-950 dark:to-indigo-950 shadow-md'
                      : 'border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                  }`}
                >
                  <div className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold text-center truncate ${GACHA_TIER_META[res.tier].badge}`}>
                    {GACHA_TIER_META[res.tier].label}
                  </div>
                  <div className="aspect-[504/765] rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center">
                    {res.card.imageUrl ? (
                      <img src={res.card.imageUrl} alt={res.card.name} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-4xl">{res.card.emoji}</span>
                    )}
                  </div>
                  <div className="text-xs font-extrabold truncate text-slate-900 dark:text-white">
                    {res.card.name}
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-300">
                    <span>{res.card.code}</span>
                    <span className="text-indigo-600 dark:text-indigo-300 font-bold">
                      {res.isNew ? 'MỚI' : `+${res.essenceGained}✨`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Album Completion by Collection */}
        <div className="space-y-3 pt-2 border-t border-pink-100 dark:border-slate-800">
          <h3 className="font-display font-extrabold text-sm text-rose-900 dark:text-rose-200">
            Tiến Độ Album Sưu Tầm Theo Bộ Sưu Tập
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {AIKATSU_FEATURED_COLLECTIONS.map((col) => {
              const ownedInCol = col.cardIds.filter((id) => ownedSet.has(id)).length;
              const pct = col.cardIds.length > 0 ? Math.round((ownedInCol / col.cardIds.length) * 100) : 0;
              return (
                <div
                  key={col.id}
                  className="rounded-2xl p-3.5 border border-pink-200 dark:border-slate-700 bg-rose-50/40 dark:bg-slate-800/70 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="truncate text-slate-900 dark:text-white">{col.title}</span>
                    <span className="font-mono text-rose-600 dark:text-rose-300 tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-pink-100 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-indigo-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 font-mono">
                    {ownedInCol}/{col.cardIds.length} thẻ · {col.brand}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // TAB: MY LOOKBOOK (SAVE CUSTOM COORDS & LINK TO CHARACTERS)
  if (activeTab === 'lookbook') {
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-6">
        <div>
          <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
            Sổ Tay Lưu Bộ Coord Yêu Thích (My Lookbook)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Lưu lại bộ đồ đang mặc trong Phòng Thay Đồ ({equippedCardsList.length} món · ★ {totalEquippedAppeal.toLocaleString('vi-VN')} AP) và gắn làm trang phục đại diện cho Nhân vật của anh.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl border border-pink-200 dark:border-slate-700 bg-rose-50/50 dark:bg-slate-800/70">
          <div>
            <label className="block text-xs font-extrabold mb-1 text-slate-800 dark:text-slate-200">
              Tên bộ Coord
            </label>
            <input
              type="text"
              value={lookbookName}
              onChange={(e) => setLookbookName(e.target.value)}
              placeholder="VD: Hoàng Hôn Pha Lê Mix"
              className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-900 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold mb-1 text-slate-800 dark:text-slate-200">
              Ghi chú Concept
            </label>
            <input
              type="text"
              value={lookbookNote}
              onChange={(e) => setLookbookNote(e.target.value)}
              placeholder="VD: Dùng diễn sân khấu mùa đông..."
              className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-900 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold mb-1 text-slate-800 dark:text-slate-200">
              Gắn Nhân Vật đại diện
            </label>
            <select
              value={lookbookCharId}
              onChange={(e) => setLookbookCharId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-900 text-xs font-bold"
            >
              <option value="">Không gắn nhân vật</option>
              {characters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="button"
              onClick={handleSaveLookbook}
              className="h-10 px-5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm whitespace-nowrap"
            >
              <BookHeart className="w-4 h-4" />
              <span>Lưu Bộ Coord Hiện Tại Vào Lookbook</span>
            </button>
          </div>
        </div>

        {studio.lookbook.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-pink-300 text-xs text-slate-600 dark:text-slate-300">
            Chưa có bộ Coord nào trong Lookbook. Hãy phối đồ ở Phòng Thay Đồ rồi bấm nút lưu phía trên nhé!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {studio.lookbook.map((entry) => {
              const items = [entry.topId, entry.bottomId, entry.shoesId]
                .map((id) => (id ? cardsById.get(id) : null))
                .filter(Boolean) as AikatsuOutfitCard[];
              return (
                <div
                  key={entry.id}
                  className="rounded-2xl p-4 border border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm text-slate-900 dark:text-white truncate">
                        {entry.name}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        {entry.note}
                        {entry.characterName ? ` · Nhân vật: ${entry.characterName}` : ''}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-extrabold text-amber-600 shrink-0 tabular-nums">
                      ★ {entry.totalAppeal.toLocaleString('vi-VN')} AP
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {items.map((c) => (
                      <div
                        key={c.id}
                        className="aspect-[504/765] rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center border border-pink-200"
                        title={`${c.code} - ${c.name}`}
                      >
                        {c.imageUrl ? (
                          <img src={c.imageUrl} alt={c.name} className="w-full h-full object-contain" />
                        ) : (
                          <span className="text-2xl">{c.emoji}</span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onEquipCoordIds(
                          {
                            fullCoordId: null,
                            topId: entry.topId,
                            bottomId: entry.bottomId,
                            shoesId: entry.shoesId,
                          },
                          entry.name
                        )
                      }
                      className="flex-1 h-9 px-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Mặc nguyên set</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateStudio((prev) => ({
                          ...prev,
                          lookbook: prev.lookbook.filter((x) => x.id !== entry.id),
                        }))
                      }
                      className="h-9 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Xoá khỏi Lookbook"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // TAB: STYLE AUDITION ARENA
  if (activeTab === 'audition') {
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
              Đấu Trường Thời Trang & Thử Thách Chủ Đề (Style Audition)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Hệ thống chấm điểm bộ Coord đang mặc ({equippedCardsList.length} món · ★ {totalEquippedAppeal.toLocaleString('vi-VN')} AP) theo đúng phong cách yêu cầu để đạt hạng S / SS / SSS.
            </p>
          </div>
          {studio.unlockedTitles.length > 0 && (
            <div className="text-xs font-extrabold text-purple-700 dark:text-purple-300">
              Danh hiệu đã mở: {studio.unlockedTitles.join(' · ')}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STYLE_AUDITION_CHALLENGES.map((ch) => {
            const best = studio.auditionBestRanks[ch.id];
            const isRecent = auditionResult?.challengeId === ch.id;
            return (
              <div
                key={ch.id}
                className="rounded-2xl p-4 border-2 border-pink-200 dark:border-slate-700 bg-rose-50/40 dark:bg-slate-800/80 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                      {ch.title}
                    </h3>
                    <span className="font-mono text-xs font-extrabold text-amber-600">
                      {best ? `Hạng cao nhất: ${best}` : `Style: ${ch.targetAura}`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{ch.description}</p>
                  <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                    S ≥ {ch.minAppealForS} · SS ≥ {ch.minAppealForSS} · SSS ≥ {ch.minAppealForSSS} AP
                  </div>
                  <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                    Danh hiệu SS/SSS: {ch.rewardTitle}
                  </div>
                </div>

                {isRecent && auditionResult && (
                  <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-600 to-rose-500 text-white text-xs font-extrabold flex items-center justify-between">
                    <span>Hạng {auditionResult.rank} · Khớp {auditionResult.auraMatchCount} thẻ {ch.targetAura}</span>
                    <span className="font-mono tabular-nums">★ {auditionResult.score.toLocaleString('vi-VN')} AP</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleRunAudition(ch.id)}
                  className="h-10 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Crown className="w-4 h-4" />
                  <span>Dự Thi Với Bộ Đồ Đang Mặc</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // TAB: HOLOGRAM 3D & CARD STAR EVOLUTION (★1 -> ★5)
  if (activeTab === 'evolution') {
    const currentStar = evoCard ? getCardEffectiveStars(evoCard, studio.cardStars) : 1;
    const effectiveAp = evoCard ? getCardEffectiveAppeal(evoCard, studio.cardStars) : 0;
    const upgradeCost = getStarUpgradeCost(currentStar);
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-6">
        <div>
          <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
            Hiệu Ứng Thẻ Hologram 3D & Nâng Cấp Sao Thẻ (★1 → ★5)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Di chuột hoặc chạm vào thẻ để ngắm ánh kim cầu vồng 3D và nâng cấp sao thẻ để tăng +150 AP vĩnh viễn cho mỗi cấp sao!
          </p>
        </div>

        {evoCard && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* 3D Interactive Hologram Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div
                onPointerMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const px = (e.clientX - rect.left) / rect.width;
                  const py = (e.clientY - rect.top) / rect.height;
                  setHoloTilt({
                    rx: (0.5 - py) * 18,
                    ry: (px - 0.5) * 22,
                    glareX: Math.round(px * 100),
                    glareY: Math.round(py * 100),
                  });
                }}
                onPointerLeave={() => setHoloTilt({ rx: 0, ry: 0, glareX: 50, glareY: 50 })}
                className="relative w-64 aspect-[504/765] rounded-3xl p-2 border-4 shadow-2xl transition-transform duration-150 select-none overflow-hidden"
                style={{
                  borderColor: currentStar >= 5 ? '#f59e0b' : currentStar >= 3 ? '#ec4899' : '#818cf8',
                  transform: `perspective(900px) rotateX(${holoTilt.rx}deg) rotateY(${holoTilt.ry}deg)`,
                  background: 'linear-gradient(135deg, #1e1b4b, #831843, #312e81)',
                }}
              >
                <div className="w-full h-full rounded-2xl bg-slate-950 overflow-hidden flex items-center justify-center relative">
                  {evoCard.imageUrl ? (
                    <img src={evoCard.imageUrl} alt={evoCard.name} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-8xl">{evoCard.emoji}</span>
                  )}
                  {/* Prismatic Hologram Glare Layer */}
                  <div
                    className="pointer-events-none absolute inset-0 mix-blend-screen opacity-60 transition-opacity"
                    style={{
                      background: `radial-gradient(circle at ${holoTilt.glareX}% ${holoTilt.glareY}%, rgba(255,255,255,0.85), rgba(244,114,182,0.45) 30%, rgba(56,189,248,0.35) 60%, transparent 80%)`,
                    }}
                  />
                  <div className="absolute bottom-2 inset-x-2 px-2.5 py-1 rounded-xl bg-black/75 text-amber-300 text-xs font-mono font-extrabold flex items-center justify-between">
                    <span>{'★'.repeat(currentStar)}{'☆'.repeat(5 - currentStar)}</span>
                    <span>{effectiveAp} AP</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Upgrade Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <div className="text-xs font-mono font-extrabold text-indigo-600 dark:text-indigo-300">
                  {evoCard.code} · {evoCard.brand} · {evoCard.auraType}
                </div>
                <h3 className="font-display font-extrabold text-xl text-slate-900 dark:text-white mt-0.5">
                  {evoCard.name}
                </h3>
                <div className="text-sm font-mono font-extrabold text-amber-600 mt-1 tabular-nums">
                  Cấp hiện tại: {'★'.repeat(currentStar)} ({currentStar}/5) · Điểm hiệu lực: {effectiveAp.toLocaleString('vi-VN')} AP
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={currentStar >= 5 || currentCurrencyBalance < upgradeCost}
                  onClick={() => handleUpgradeCardStar(evoCard)}
                  className="h-11 px-5 rounded-xl bg-gradient-to-r from-amber-500 via-pink-500 to-indigo-600 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50 inline-flex items-center gap-2 whitespace-nowrap shadow-md"
                >
                  <Star className="w-4 h-4" />
                  <span>
                    {currentStar >= 5
                      ? 'Đã Đạt Tối Đa ★5 Prismatic!'
                      : `Nâng Lên ★${currentStar + 1} (${upgradeCost.toLocaleString('vi-VN')} ${currencyUnitLabel.split(' ')[0]})`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onEquipCard(evoCard)}
                  className="h-11 px-4 rounded-xl border border-pink-300 bg-white dark:bg-slate-800 text-rose-700 dark:text-rose-200 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Trang bị ngay
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  Chọn nhanh thẻ khác để ngắm Hologram 3D & nâng cấp sao:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                  {allCards.map((c) => {
                    const st = getCardEffectiveStars(c, studio.cardStars);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedEvoCardId(c.id)}
                        className={`p-2 rounded-xl border text-left text-xs cursor-pointer transition-colors ${
                          evoCard.id === c.id
                            ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 font-extrabold'
                            : 'border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                        }`}
                      >
                        <div className="truncate font-bold text-slate-900 dark:text-white">{c.name}</div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-amber-600 mt-0.5">
                          <span>{c.code}</span>
                          <span>★{st}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // TAB: DREAM ATELIER — 3-CARD SYNTHESIS TO DREAM RARE (DR)
  if (activeTab === 'atelier') {
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
              Xưởng Chế Tác & Ghép Thẻ (Dream Atelier)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Chọn 3 thẻ nguồn + 45 Mảnh Ánh Sao để chế tác 1 thẻ Starlight Prism Dream Rare độc bản lưu vĩnh viễn vào tủ thẻ!
            </p>
          </div>
          <div className="font-mono text-xs font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
            Mảnh Ánh Sao hiện có: {studio.starlightEssence} · Đã chọn: {atelierSelectedIds.length}/3
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl border border-pink-200 dark:border-slate-700 bg-rose-50/50 dark:bg-slate-800/70">
          <div>
            <label className="block text-xs font-extrabold mb-1">Tên thẻ Dream Rare mới</label>
            <input
              type="text"
              value={atelierCustomName}
              onChange={(e) => setAtelierCustomName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-900 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold mb-1">Loại trang bị đầu ra</label>
            <select
              value={atelierSlot}
              onChange={(e) => setAtelierSlot(e.target.value as 'Top' | 'Bottom' | 'Shoes')}
              className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-900 text-xs font-bold"
            >
              <option value="Top">TOPS (Áo)</option>
              <option value="Bottom">BOTTOMS (Váy)</option>
              <option value="Shoes">SHOES (Giày)</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              disabled={atelierSelectedIds.length !== 3 || studio.starlightEssence < 45}
              onClick={handleSynthesizeDreamRare}
              className="w-full h-10 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Flame className="w-4 h-4" />
              <span>Chế Tác Dream Rare (45✨)</span>
            </button>
          </div>
        </div>

        {atelierResult && (
          <div className="p-4 rounded-2xl border-2 border-amber-400 bg-amber-50/70 dark:bg-amber-950/30 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                Vừa chế tác thành công thẻ độc bản!
              </div>
              <div className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                [{atelierResult.code}] {atelierResult.name} · ★ {atelierResult.appealPoints} AP
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEquipCard(atelierResult)}
              className="h-9 px-4 rounded-xl bg-rose-500 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              Mặc thử ngay
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-96 overflow-y-auto pr-1">
          {allCards.map((c) => {
            const picked = atelierSelectedIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleToggleAtelierCard(c.id)}
                className={`p-3 rounded-2xl border-2 text-left cursor-pointer transition-all space-y-1.5 ${
                  picked
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 shadow-sm'
                    : 'border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                  <span className="text-indigo-700 dark:text-indigo-300">{c.code}</span>
                  <span>{picked ? '✓ Đã chọn' : `${getCardEffectiveAppeal(c, studio.cardStars)} AP`}</span>
                </div>
                <div className="text-xs font-extrabold truncate text-slate-900 dark:text-white">{c.name}</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">{c.brand} · {c.auraType}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // TAB: 4-SEASON RUNWAY CUP
  if (activeTab === 'runway') {
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
              Giải Đấu Thời Trang 4 Mùa (Seasonal Runway Cup)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Vượt qua 3 vòng loại trực tiếp (Sơ loại → Bán kết → Chung kết) mỗi mùa để mở khoá Huy Chương & Khung Sân Khấu Độc Quyền!
            </p>
          </div>
          <div className="text-xs font-mono font-extrabold text-amber-600 tabular-nums">
            Huy chương đã mở: {studio.unlockedRunwayMedals.length}/4 mùa
          </div>
        </div>

        {/* Season Selector */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {RUNWAY_SEASONS.map((s) => {
            const wins = studio.runwaySeasonStage[s.id] || 0;
            const hasMedal = studio.unlockedRunwayMedals.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedSeason(s.id);
                  setRunwayBattleLog(null);
                }}
                className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer transition-all space-y-1 ${
                  selectedSeason === s.id
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 shadow-sm'
                    : 'border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">{s.emoji}</span>
                  <span className="font-mono text-[11px] font-extrabold text-amber-600">
                    {hasMedal ? '🏆 Vô địch' : `${wins}/3 vòng`}
                  </span>
                </div>
                <div className="font-display font-extrabold text-xs text-slate-900 dark:text-white truncate">
                  {s.name}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">Ưu thế: {s.targetAura}</div>
              </button>
            );
          })}
        </div>

        {/* 3-Round Knockout Bracket */}
        <div className={`rounded-2xl p-5 bg-gradient-to-r ${activeSeasonSpec.themeGradient} text-white tbgm-permanent-white space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-display font-extrabold text-lg">
                {activeSeasonSpec.emoji} {activeSeasonSpec.name}
              </div>
              <div className="text-xs text-white/90">
                Phần thưởng vô địch: {activeSeasonSpec.medalName} & {activeSeasonSpec.frameName}
              </div>
            </div>
            {studio.unlockedRunwayMedals.includes(selectedSeason) && (
              <button
                type="button"
                onClick={() => {
                  updateStudio((prev) => ({ ...prev, activeStageFrame: selectedSeason }));
                  pushToast(`Đã kích hoạt ${activeSeasonSpec.frameName} cho Sân Khấu Live!`, 'sparkle');
                }}
                className="h-9 px-3.5 rounded-xl bg-white text-rose-700 text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                {studio.activeStageFrame === selectedSeason ? '✓ Đang dùng khung này' : 'Đeo Khung Sân Khấu'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {activeSeasonSpec.rounds.map((r, idx) => {
              const cleared = currentSeasonWins > idx;
              const isCurrent = Math.min(2, currentSeasonWins) === idx;
              return (
                <div
                  key={r.round}
                  className={`rounded-2xl p-3.5 border backdrop-blur-sm space-y-1 ${
                    cleared
                      ? 'bg-white/25 border-white/60'
                      : isCurrent
                        ? 'bg-black/35 border-amber-300'
                        : 'bg-black/20 border-white/20 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>{r.label}</span>
                    <span>{cleared ? '✓ Đã thắng' : isCurrent ? 'Vòng kế tiếp' : 'Khoá'}</span>
                  </div>
                  <div className="font-display font-extrabold text-sm">{r.rivalName}</div>
                  <div className="text-[11px] text-white/90">{r.rivalCoord}</div>
                  <div className="font-mono text-xs font-extrabold text-amber-200 tabular-nums">
                    Mốc điểm: {r.targetScore.toLocaleString('vi-VN')} AP
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePlayRunwayRound}
              className="h-11 px-6 rounded-xl bg-slate-950 hover:bg-slate-900 text-amber-300 text-xs font-extrabold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shadow-md"
            >
              <Trophy className="w-4 h-4" />
              <span>
                {currentSeasonWins >= 3
                  ? 'Tái Đấu Trận Chung Kết!'
                  : `Thi Đấu ${activeSeasonSpec.rounds[Math.min(2, currentSeasonWins)].label} Ngay!`}
              </span>
            </button>

            {runwayBattleLog && (
              <div className="text-xs font-extrabold bg-black/40 px-4 py-2 rounded-xl">
                {runwayBattleLog.won ? 'CHIẾN THẮNG!' : 'CHƯA VƯỢT QUA'} · {runwayBattleLog.playerScore.toLocaleString('vi-VN')} vs{' '}
                {runwayBattleLog.rivalScore.toLocaleString('vi-VN')} AP ({runwayBattleLog.rivalName})
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // TAB: MAGAZINE COVER STUDIO
  if (activeTab === 'magazine') {
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-6">
        <div>
          <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
            Studio Chụp Ảnh Bìa Tạp Chí (Love Dream Magazine Cover)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Thiết kế bìa tạp chí thời trang từ bộ Coord đang mặc, lưu vào Phòng Trưng Bày hoặc tải ảnh PNG về máy.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Editorial Cover Preview */}
          <div className="lg:col-span-5 flex justify-center">
            <div
              className={`w-full max-w-[330px] aspect-[720/1040] rounded-3xl p-4 bg-gradient-to-br ${activeMagTheme.bgClass} text-white tbgm-permanent-white shadow-2xl border-4 border-white/70 flex flex-col justify-between`}
            >
              <div className="text-center space-y-1">
                <div className="font-display font-extrabold text-xl tracking-wide leading-tight truncate">
                  {magHeadline || 'LOVE DREAM COUTURE'}
                </div>
                <div className={`text-[10px] font-mono font-extrabold ${activeMagTheme.accentText}`}>
                  {magIssue} · {activeMagTheme.stampText}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 my-2">
                {equippedCardsList.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className="aspect-[504/700] rounded-xl bg-slate-950/80 border border-white/30 overflow-hidden flex flex-col items-center justify-center p-1"
                  >
                    {c.imageUrl ? (
                      <img src={c.imageUrl} alt={c.name} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-4xl">{c.emoji}</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="text-center space-y-1 bg-black/30 rounded-2xl p-2.5 backdrop-blur-xs">
                <div className="text-xs font-extrabold truncate">{magSubtitle}</div>
                <div className="text-[11px] font-mono font-extrabold text-amber-200 tabular-nums">
                  TOTAL APPEAL ★ {totalEquippedAppeal.toLocaleString('vi-VN')} AP
                </div>
                <div className="text-xs italic font-bold text-pink-100">
                  {magStickers.join(' ')} {magSignature}
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold mb-1">Tiêu đề Tạp chí</label>
                <input
                  type="text"
                  value={magHeadline}
                  onChange={(e) => setMagHeadline(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Số phát hành / Tem PR</label>
                <input
                  type="text"
                  value={magIssue}
                  onChange={(e) => setMagIssue(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Dòng mô tả nổi bật</label>
                <input
                  type="text"
                  value={magSubtitle}
                  onChange={(e) => setMagSubtitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold mb-1">Chữ ký Idol</label>
                <input
                  type="text"
                  value={magSignature}
                  onChange={(e) => setMagSignature(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-800 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold mb-1.5">Bảng màu Bìa Tạp Chí</div>
              <div className="flex flex-wrap gap-2">
                {MAGAZINE_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMagThemeId(t.id)}
                    className={`h-9 px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer whitespace-nowrap ${
                      magThemeId === t.id
                        ? 'bg-rose-500 text-white border-rose-600'
                        : 'bg-white dark:bg-slate-800 border-pink-200 dark:border-slate-700'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold mb-1.5">Sticker lấp lánh (bấm để bật/tắt)</div>
              <div className="flex flex-wrap gap-2">
                {MAGAZINE_STICKERS.map((st) => {
                  const active = magStickers.includes(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setMagStickers((prev) =>
                          prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st].slice(0, 5)
                        )
                      }
                      className={`w-9 h-9 rounded-xl border text-base cursor-pointer ${
                        active ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/60' : 'border-pink-200 dark:border-slate-700'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleSaveMagazineCover}
                className="h-10 px-5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-extrabold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>Lưu Vào Phòng Trưng Bày</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadMagazinePng()}
                className="h-10 px-5 rounded-xl bg-slate-900 text-amber-300 text-xs font-extrabold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Tải Ảnh Bìa PNG</span>
              </button>
            </div>

            {studio.magazineCovers.length > 0 && (
              <div className="pt-3 border-t border-pink-100 dark:border-slate-800 space-y-2">
                <div className="text-xs font-extrabold text-rose-900 dark:text-rose-200">
                  Phòng Trưng Bày Bìa Tạp Chí ({studio.magazineCovers.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto">
                  {studio.magazineCovers.map((cov) => (
                    <div
                      key={cov.id}
                      className="p-3 rounded-xl border border-pink-200 dark:border-slate-700 bg-rose-50/40 dark:bg-slate-800 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate text-slate-900 dark:text-white">
                          {cov.headline}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                          {cov.issueNumber} · ★ {cov.totalAppeal.toLocaleString('vi-VN')} AP
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateStudio((prev) => ({
                            ...prev,
                            magazineCovers: prev.magazineCovers.filter((x) => x.id !== cov.id),
                          }))
                        }
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // TAB: UNIT COORD DUO / TRIO
  if (activeTab === 'unit') {
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
              Phối Đồ Đôi / Nhóm Idol (Unit Coord Duo & Trio)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Ghép 2 hoặc 3 bộ Coord cùng biểu diễn để kích hoạt Unit Appeal Combo nhân đôi điểm sân khấu!
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setUnitMode('duo')}
              className={`h-9 px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer whitespace-nowrap ${
                unitMode === 'duo'
                  ? 'bg-rose-500 text-white border-rose-600'
                  : 'bg-white dark:bg-slate-800 border-pink-200 dark:border-slate-700'
              }`}
            >
              Nhóm Đôi (2 Idol)
            </button>
            <button
              type="button"
              onClick={() => setUnitMode('trio')}
              className={`h-9 px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer whitespace-nowrap ${
                unitMode === 'trio'
                  ? 'bg-indigo-600 text-white border-indigo-700'
                  : 'bg-white dark:bg-slate-800 border-pink-200 dark:border-slate-700'
              }`}
            >
              Nhóm Ba (3 Idol)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {selectedUnitCollections.map((m, idx) => {
            const val = idx === 0 ? unitColIdx1 : idx === 1 ? unitColIdx2 : unitColIdx3;
            const setter = idx === 0 ? setUnitColIdx1 : idx === 1 ? setUnitColIdx2 : setUnitColIdx3;
            return (
              <div
                key={m.label}
                className="rounded-2xl p-4 border border-pink-200 dark:border-slate-700 bg-rose-50/40 dark:bg-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-rose-700 dark:text-rose-300">{m.label}</span>
                  <span className="font-mono text-amber-600 tabular-nums">{m.appeal} AP</span>
                </div>
                <select
                  value={val}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="w-full h-9 px-2.5 rounded-xl border border-pink-300 bg-white dark:bg-slate-900 text-xs font-bold"
                >
                  {AIKATSU_FEATURED_COLLECTIONS.map((col, cIdx) => (
                    <option key={col.id} value={cIdx}>
                      {col.title} ({col.auraType})
                    </option>
                  ))}
                </select>
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-950 border border-pink-200">
                  <img src={m.bannerUrl} alt={m.title} className="w-full h-full object-cover" />
                </div>
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {m.brandName} · Style {m.auraType}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-2xl border-2 border-indigo-300 dark:border-indigo-700 bg-gradient-to-r from-indigo-950 via-purple-950 to-rose-950 text-white tbgm-permanent-white flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <input
              type="text"
              value={unitName}
              onChange={(e) => setUnitName(e.target.value)}
              className="h-9 px-3 rounded-xl bg-white/15 border border-white/30 text-white text-xs font-extrabold placeholder:text-white/60"
              placeholder="Đặt tên Nhóm Idol..."
            />
            <div className="text-xs text-pink-200 font-bold">
              Hiệu ứng kích hoạt: {unitSynergyPreview.synergyLabel} (×{unitSynergyPreview.multiplier}) · Dự kiến ★{' '}
              {unitSynergyPreview.finalScore.toLocaleString('vi-VN')} AP
            </div>
          </div>
          <button
            type="button"
            onClick={handlePerformUnitLive}
            className="h-11 px-5 rounded-xl bg-gradient-to-r from-amber-400 via-pink-500 to-rose-500 text-white text-xs font-extrabold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shadow-md"
          >
            <Users className="w-4 h-4" />
            <span>Biểu Diễn Unit Live & Lưu Đội Hình</span>
          </button>
        </div>

        {unitLiveResult && (
          <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 text-xs font-extrabold text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>Kết quả Unit Live: {unitLiveResult.synergyLabel} (×{unitLiveResult.multiplier})</span>
            <span className="font-mono text-base tabular-nums">★ {unitLiveResult.finalScore.toLocaleString('vi-VN')} AP</span>
          </div>
        )}
      </div>
    );
  }

  // TAB: DAILY COORD HOROSCOPE
  if (activeTab === 'horoscope') {
    const isDrawn = studio.horoscopeDrawnDate === todayKey;
    const isMatchingLucky = equippedCardsList.some(
      (c) => c.auraType === todayHoroscope.luckyAura || c.brand === todayHoroscope.luckyBrand
    );
    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-purple-300 text-black space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-extrabold text-xl text-black">
              Phòng Bói Phong Cách Hôm Nay (Daily Coord Horoscope)
            </h2>
            <p className="text-xs font-bold text-black mt-0.5">
              Ngày {todayKey} · Bốc lá bài phong cách may mắn để mở khoá +{todayHoroscope.bonusPercent}% Bonus điểm & thưởng khi mặc đúng gợi ý!
            </p>
          </div>
          <span className="font-mono text-xs font-extrabold text-black">
            {isDrawn ? '✓ Đã kích hoạt Bùa Hôm Nay' : 'Chưa bốc bài hôm nay'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl p-4 bg-white/45 border border-purple-300/75 space-y-1">
            <div className="text-[11px] text-black font-bold">Phong cách May Mắn</div>
            <div className="font-display font-extrabold text-xl text-black">{todayHoroscope.luckyAura}</div>
          </div>
          <div className="rounded-2xl p-4 bg-white/45 border border-purple-300/75 space-y-1">
            <div className="text-[11px] text-black font-bold">Bộ Sưu Tập Hợp Mệnh</div>
            <div className="font-display font-extrabold text-lg text-black">
              {todayHoroscope.luckyBrandEmoji} {todayHoroscope.luckyBrand}
            </div>
          </div>
          <div className="rounded-2xl p-4 bg-white/45 border border-purple-300/75 space-y-1">
            <div className="text-[11px] text-black font-bold">Tông Màu Cát Tường</div>
            <div className="flex items-center gap-2 font-display font-extrabold text-base text-black">
              <span
                className="w-4 h-4 rounded-full border border-black/40 inline-block shrink-0"
                style={{ backgroundColor: todayHoroscope.luckyColorHex }}
              />
              <span>{todayHoroscope.luckyColorName}</span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/50 border border-purple-300/80 space-y-2">
          <div className="font-display font-extrabold text-base text-black">
            {todayHoroscope.cardTitle}
          </div>
          <p className="text-xs sm:text-sm font-semibold text-black leading-relaxed">{todayHoroscope.fortuneMessage}</p>
          <div className="text-xs font-extrabold text-black">
            {isMatchingLucky
              ? '✓ Bộ Coord anh đang mặc ĐÃ KHỚP phong cách may mắn hôm nay (+30% Bonus sẵn sàng)!'
              : `Gợi ý: Hãy mặc ít nhất 1 thẻ hệ ${todayHoroscope.luckyAura} hoặc bộ ${todayHoroscope.luckyBrand} để ăn trọn +30% Bonus.`}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDrawHoroscope}
          className="h-11 px-6 rounded-xl bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500 text-white tbgm-permanent-white text-xs font-extrabold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shadow-lg"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isDrawn ? 'Xem Lại Bùa May Mắn Hôm Nay' : 'Bốc Lá Bài Phong Cách (+350 Dream & +15✨)'}</span>
        </button>
      </div>
    );
  }

  // TAB: BRAND FAN RANK & TREASURE SHOWCASE
  if (activeTab === 'brands') {
    const rankedBrands = [...AIKATSU_BRANDS]
      .map((b) => {
        const xp = studio.brandAffinityXp[b.name] || 0;
        const info = getBrandAffinityLevel(xp);
        return { brand: b, xp, ...info };
      })
      .sort((a, b) => b.xp - a.xp);

    return (
      <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
              Tủ Trưng Bày Bảo Vật & Bảng Xếp Hạng Thương Hiệu (Brand Fan Rank)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Tăng điểm gắn kết mỗi khi sưu tầm, quay Gacha, nâng sao hay biểu diễn; đạt Cấp 3 mở khoá Hào Quang Sân Khấu riêng!
            </p>
          </div>
          <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
            Hào quang đang bật: {studio.activeBrandAura || 'Chưa chọn'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rankedBrands.map((item, idx) => {
            const pct = Math.min(100, Math.round((item.currentInLevel / item.nextLevelXp) * 100));
            const isEquippedAura = studio.activeBrandAura === item.brand.name;
            return (
              <div
                key={item.brand.id}
                className="rounded-2xl p-4 border border-pink-200 dark:border-slate-700 bg-rose-50/40 dark:bg-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-extrabold text-slate-500">#{idx + 1}</span>
                    <span className="text-xl">{item.brand.emoji}</span>
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm text-slate-900 dark:text-white truncate">
                        {item.brand.name}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        Cấp {item.level}/10 · {item.auraTitle}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-extrabold text-rose-600 dark:text-rose-300 tabular-nums shrink-0">
                    {item.xp} XP
                  </span>
                </div>

                <div className="h-2 rounded-full bg-pink-100 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${item.level >= 10 ? 100 : pct}%`, backgroundColor: item.brand.color }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      bumpBrandAffinity(item.brand.name, 45);
                      pushToast(`Đã gửi tim cổ vũ thương hiệu ${item.brand.name} (+45 Fan XP)!`, 'sparkle');
                    }}
                    className="h-8 px-3 rounded-xl border border-pink-300 bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-200 text-xs font-extrabold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>Cổ vũ (+45 XP)</span>
                  </button>

                  <button
                    type="button"
                    disabled={!item.auraUnlocked}
                    onClick={() => {
                      updateStudio((prev) => ({
                        ...prev,
                        activeBrandAura: isEquippedAura ? null : item.brand.name,
                      }));
                      pushToast(
                        isEquippedAura
                          ? `Đã tắt Hào Quang ${item.brand.name}.`
                          : `Đã bật ${item.auraTitle} của ${item.brand.name} cho Sân Khấu Live!`,
                        'sparkle'
                      );
                    }}
                    className={`h-8 px-3 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-45 whitespace-nowrap ${
                      isEquippedAura
                        ? 'bg-indigo-600 text-white'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {isEquippedAura ? '✓ Đang Bật Hào Quang' : item.auraUnlocked ? 'Bật Hào Quang' : 'Cần Cấp 3'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // TAB: DESIGNER ORDERS
  return (
    <div className="bakery-card rounded-3xl p-5 sm:p-6 border-2 border-pink-300 bg-white/95 dark:bg-slate-900/95 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display font-extrabold text-xl text-rose-950 dark:text-white">
            Quầy Trao Đổi & Nhiệm Vụ Nhà Thiết Kế (Designer Orders)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Chọn đúng thẻ theo yêu cầu khách hàng Idol đặt mỗi ngày để nhận Xu Dream, EXP & Mảnh Ánh Sao (thẻ không bị mất khi giao đơn).
          </p>
        </div>
        <div className="font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
          Hôm nay: {completedTodayOrders.size}/{dailyOrders.length} · Tổng: {studio.totalOrdersCompleted} đơn
        </div>
      </div>

      <div className="space-y-4">
        {dailyOrders.map((order) => {
          const done = completedTodayOrders.has(order.id);
          const pickedIds = orderPickMap[order.id] || [];
          const pickedCards = pickedIds.map((id) => cardsById.get(id)).filter(Boolean) as AikatsuOutfitCard[];
          const sumAp = pickedCards.reduce((s, c) => s + getCardEffectiveAppeal(c, studio.cardStars), 0);

          return (
            <div
              key={order.id}
              className={`rounded-2xl p-4 border-2 space-y-3 ${
                done
                  ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/20'
                  : 'border-pink-200 dark:border-slate-700 bg-rose-50/40 dark:bg-slate-800/80'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-display font-extrabold text-base text-slate-900 dark:text-white">
                    {order.clientEmoji} {order.title} — {order.clientName}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{order.requirementText}</p>
                </div>
                <div className="font-mono text-xs font-extrabold text-amber-600 tabular-nums">
                  +{order.rewardCoins} Dream · +{order.rewardExp} EXP · +{order.rewardEssence}✨
                </div>
              </div>

              {!done && (
                <>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {allCards.slice(0, 20).map((c) => {
                      const active = pickedIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleToggleOrderCard(order.id, c.id, order.requiredCount)}
                          className={`px-3 py-2 rounded-xl border text-left text-[11px] shrink-0 cursor-pointer transition-colors ${
                            active
                              ? 'border-rose-500 bg-rose-500 text-white font-extrabold'
                              : 'border-pink-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <div className="font-mono font-bold">{c.code} · {c.auraType}</div>
                          <div className="truncate max-w-[140px]">{c.name}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                      Đã chọn: {pickedCards.length}/{order.requiredCount} thẻ · Tổng AP: {sumAp.toLocaleString('vi-VN')} / {order.minTotalAppeal.toLocaleString('vi-VN')}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeliverOrder(order.id)}
                      className="h-9 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>Giao Đơn Nhận Thưởng</span>
                    </button>
                  </div>
                </>
              )}

              {done && (
                <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đã hoàn thành giao đơn hàng này trong hôm nay!</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
