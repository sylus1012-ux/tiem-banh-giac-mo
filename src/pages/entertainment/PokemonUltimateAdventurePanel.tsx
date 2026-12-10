import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  FerrisWheel,
  Flame,
  Gamepad2,
  History,
  Layers,
  Map as MapIcon,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Trees,
  Trophy,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { PokemonAvatar } from '../../components/PokemonAvatar';
import { bakeryAudio } from '../../utils/helpers';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../../utils/appSync';
import {
  POKEMON_ULTIMATE_ACHIEVEMENTS,
  POKEMON_ULTIMATE_CATEGORIES,
  POKEMON_ULTIMATE_CURRENCIES,
  POKEMON_ULTIMATE_EXPERIENCES,
  POKEMON_ULTIMATE_GENRES,
  POKEMON_ULTIMATE_LEADERBOARDS,
  POKEMON_ULTIMATE_RARITIES,
  POKEMON_ULTIMATE_RULES,
  POKEMON_ULTIMATE_STORAGE_KEY,
  type PokemonUltimateDifficulty,
  type PokemonUltimateHistoryEntry,
  type PokemonUltimateMinigameProfile,
  type PokemonUltimateMinigameSeed,
  type PokemonUltimatePlayMode,
  type PokemonUltimateRarity,
  type PokemonUltimateWorldState,
} from '../../data/pokemonUltimateTypesAndCategories';
import {
  loadPokemonUltimateWorldState,
  POKEMON_ULTIMATE_MINIGAMES,
  POKEMON_ULTIMATE_MINIGAMES_BY_CODE,
} from '../../data/pokemonUltimateCatalog';
import { BASE_POKEMON_1025 } from '../../data/pokemon1025';
import type { MetropoleJumpTarget } from '../../data/pokemonMetropoleMapData';
import { PokemonMetropoleMapView } from './PokemonMetropoleMapView';
import { PokemonMetropoleShopsView } from './PokemonMetropoleShopsView';
import {
  PokemonMetropoleVenuesView,
  type MetropoleVenueMode,
} from './PokemonMetropoleVenuesView';

type SubSectionTab =
  | 'map'
  | 'shops'
  | 'amusement'
  | 'restaurant'
  | 'park'
  | 'minigames'
  | 'wallet'
  | 'achievements'
  | 'journal';
type CatalogScopeFilter =
  | 'all'
  | 'core250'
  | 'assistant35'
  | 'regional400'
  | 'sweet100'
  | 'completed';

const DIFFICULTIES: PokemonUltimateDifficulty[] = [
  'Easy',
  'Normal',
  'Hard',
  'Expert',
  'Master',
];

const DIFFICULTY_META: Record<
  PokemonUltimateDifficulty,
  { viLabel: string; minLevel: number; scoreMult: number; badgeClass: string }
> = {
  Easy: { viLabel: 'Easy · Dễ', minLevel: 1, scoreMult: 1, badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  Normal: { viLabel: 'Normal · Thường', minLevel: 2, scoreMult: 1.3, badgeClass: 'bg-sky-100 text-sky-900 border-sky-300' },
  Hard: { viLabel: 'Hard · Khó', minLevel: 4, scoreMult: 1.7, badgeClass: 'bg-amber-100 text-amber-950 border-amber-400' },
  Expert: { viLabel: 'Expert · Chuyên Gia', minLevel: 7, scoreMult: 2.2, badgeClass: 'bg-purple-100 text-purple-900 border-purple-300' },
  Master: { viLabel: 'Master · Đại Sư', minLevel: 10, scoreMult: 3.0, badgeClass: 'bg-rose-100 text-rose-950 border-rose-400' },
};

const PLAY_MODE_META: Record<
  PokemonUltimatePlayMode,
  { viLabel: string; emoji: string; bonusDesc: string; mult: number }
> = {
  solo: { viLabel: 'Cá Nhân (Solo)', emoji: '🧢', bonusDesc: '+100% EXP cá nhân & tốc độ nhanh', mult: 1.0 },
  team: { viLabel: 'Đội Nhóm (Co-op Team)', emoji: '🤝', bonusDesc: '+25% Điểm số & thưởng phối hợp đội', mult: 1.25 },
  community: { viLabel: 'Sự Kiện Cộng Đồng', emoji: '🌍', bonusDesc: '+50% Tiền tệ & tỉ lệ rơi quà hiếm', mult: 1.5 },
};

function getDefaultProfile(code: string): PokemonUltimateMinigameProfile {
  return {
    code,
    level: 1,
    unlockedDifficulty: 'Easy',
    totalPlays: 0,
    totalCompletions: 0,
    highScore: 0,
    bestTimeSec: 0,
    totalRewardsCount: 0,
    missionProgress: [0, 0, 0],
    missionTargets: [1, 1, 1],
    questCycle: 1,
  };
}

function computeUnlockedDifficulty(level: number): PokemonUltimateDifficulty {
  if (level >= 10) return 'Master';
  if (level >= 7) return 'Expert';
  if (level >= 4) return 'Hard';
  if (level >= 2) return 'Normal';
  return 'Easy';
}

function rollRewardRarity(
  baseRarity: PokemonUltimateRarity,
  difficulty: PokemonUltimateDifficulty,
  playMode: PokemonUltimatePlayMode
): PokemonUltimateRarity {
  const order: PokemonUltimateRarity[] = [
    'Common',
    'Uncommon',
    'Rare',
    'Epic',
    'Legendary',
    'Mythical',
  ];
  const baseIdx = Math.max(0, order.indexOf(baseRarity));
  const diffBonus = DIFFICULTIES.indexOf(difficulty) * 0.14;
  const modeBonus = playMode === 'community' ? 0.18 : playMode === 'team' ? 0.1 : 0;
  const roll = Math.random() + diffBonus + modeBonus;
  let boost = 0;
  if (roll > 1.15) boost = 2;
  else if (roll > 0.78) boost = 1;
  return order[Math.min(order.length - 1, baseIdx + boost)];
}

export const PokemonUltimateAdventurePanel: React.FC<{
  standaloneMinigamesOnly?: boolean;
}> = ({ standaloneMinigamesOnly = false }) => {
  const { entertainment, updateEntertainment, rewardActivity, pushToast } = useBakery();

  const [worldState, setWorldState] = useState<PokemonUltimateWorldState>(() =>
    loadPokemonUltimateWorldState()
  );
  const [subTab, setSubTab] = useState<SubSectionTab>(
    standaloneMinigamesOnly ? 'minigames' : 'map'
  );
  const [focusedShopId, setFocusedShopId] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<number | 'all'>('all');
  const [scopeFilter, setScopeFilter] = useState<CatalogScopeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [activeLeaderboardId, setActiveLeaderboardId] = useState<string>('global');

  const handleUnlockPokemon = useCallback(
    (pokemonId: number) => {
      updateEntertainment((prev) => {
        const prevOwned = prev.ownedPokemonIds || [];
        if (prevOwned.includes(pokemonId)) return prev;
        return {
          ...prev,
          ownedPokemonIds: [...prevOwned, pokemonId],
        };
      });
    },
    [updateEntertainment]
  );

  const handleRewardBakery = useCallback(
    (coins: number, exp: number, toastText: string) => {
      rewardActivity({
        locationId: 'pokemon-world',
        coins,
        exp,
        toastText,
      });
    },
    [rewardActivity]
  );

  const handleJumpToTarget = useCallback(
    (target: MetropoleJumpTarget, linkedShopId?: string) => {
      if (linkedShopId) setFocusedShopId(linkedShopId);
      setSubTab(target);
      bakeryAudio.playChime(784);
    },
    []
  );

  // Active Minigame Console Modal state
  const [activeGameCode, setActiveGameCode] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<PokemonUltimateDifficulty>('Easy');
  const [selectedPlayMode, setSelectedPlayMode] = useState<PokemonUltimatePlayMode>('solo');
  const [lastPlayResult, setLastPlayResult] = useState<{
    score: number;
    durationSec: number;
    rarity: PokemonUltimateRarity;
    currencyGain: number;
    expGain: number;
    missionCompletedText: string;
    cycleAdvanced: boolean;
    bonusDropItem: string;
    caughtPokeName?: string;
  } | null>(null);

  const saveWorldState = useCallback(
    (updater: (prev: PokemonUltimateWorldState) => PokemonUltimateWorldState) => {
      setWorldState((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(POKEMON_ULTIMATE_STORAGE_KEY, JSON.stringify(next));
          notifyLocalModuleMutated(POKEMON_ULTIMATE_STORAGE_KEY);
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    },
    []
  );

  useEffect(() => {
    const handleSync = () => {
      setWorldState(loadPokemonUltimateWorldState());
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const categoryByGroup = useMemo(() => {
    const map = new Map<number, (typeof POKEMON_ULTIMATE_CATEGORIES)[0]>();
    for (const c of POKEMON_ULTIMATE_CATEGORIES) {
      map.set(c.groupNumber, c);
    }
    return map;
  }, []);

  // Total stats across all 785 minigames (750+)
  const summaryStats = useMemo(() => {
    const profilesList = Object.values(worldState.profiles) as PokemonUltimateMinigameProfile[];
    let completedGamesCount = 0;
    let totalPlays = 0;
    let totalCompletions = 0;
    let totalHighScore = 0;
    for (const p of profilesList) {
      if (p.totalCompletions > 0) completedGamesCount += 1;
      totalPlays += p.totalPlays;
      totalCompletions += p.totalCompletions;
      totalHighScore += p.highScore;
    }
    return {
      completedGamesCount,
      totalPlays,
      totalCompletions,
      totalHighScore,
    };
  }, [worldState.profiles]);

  const filteredMinigames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return POKEMON_ULTIMATE_MINIGAMES.filter((m) => {
      if (selectedGroup !== 'all' && m.groupNumber !== selectedGroup) return false;
      if (
        scopeFilter === 'core250' &&
        (m.isAssistantMergedIdea || m.isRegionalExpansion || m.isSweetColorfulExpansion)
      ) {
        return false;
      }
      if (scopeFilter === 'assistant35' && !m.isAssistantMergedIdea) return false;
      if (scopeFilter === 'regional400' && !m.isRegionalExpansion) return false;
      if (scopeFilter === 'sweet100' && !m.isSweetColorfulExpansion) return false;
      if (scopeFilter === 'completed') {
        const prof = worldState.profiles[m.code];
        if (!prof || prof.totalCompletions <= 0) return false;
      }
      if (q) {
        return (
          m.code.includes(q) ||
          m.title.toLowerCase().includes(q) ||
          m.viTitle.toLowerCase().includes(q) ||
          m.idea.toLowerCase().includes(q) ||
          m.context.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedGroup, scopeFilter, searchQuery, worldState.profiles]);

  const ITEMS_PER_PAGE = 18;
  const totalPages = Math.max(1, Math.ceil(filteredMinigames.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visibleMinigames = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredMinigames.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredMinigames, safePage]);

  useEffect(() => {
    setPage(1);
  }, [selectedGroup, scopeFilter, searchQuery]);

  const activeGame: PokemonUltimateMinigameSeed | null = activeGameCode
    ? POKEMON_ULTIMATE_MINIGAMES_BY_CODE[activeGameCode] || null
    : null;

  const activeProfile: PokemonUltimateMinigameProfile | null = useMemo(() => {
    if (!activeGame) return null;
    return worldState.profiles[activeGame.code] || getDefaultProfile(activeGame.code);
  }, [activeGame, worldState.profiles]);

  const handleOpenGameModal = (game: PokemonUltimateMinigameSeed) => {
    const prof = worldState.profiles[game.code] || getDefaultProfile(game.code);
    setActiveGameCode(game.code);
    setSelectedDifficulty(prof.unlockedDifficulty);
    setLastPlayResult(null);
    bakeryAudio.playChime(659.25);
  };

  // Interactive Execution of a Minigame Turn (Rules 01–15)
  const handleExecuteMinigameAction = (missionIndex?: number) => {
    if (!activeGame || !activeProfile) return;

    const diffMeta = DIFFICULTY_META[selectedDifficulty];
    if (activeProfile.level < diffMeta.minLevel) {
      pushToast(
        `Cần đạt Cấp độ Minigame Lv.${diffMeta.minLevel} để mở khóa độ khó ${diffMeta.viLabel}!`,
        'info'
      );
      return;
    }

    const modeMeta = PLAY_MODE_META[selectedPlayMode];
    const rolledRarity = rollRewardRarity(
      activeGame.baseRarity,
      selectedDifficulty,
      selectedPlayMode
    );
    const rarityMeta =
      POKEMON_ULTIMATE_RARITIES.find((r) => r.id === rolledRarity) ||
      POKEMON_ULTIMATE_RARITIES[0];

    const rawScore = Math.round(
      (850 + Math.floor(Math.random() * 650) + activeProfile.level * 95) *
        diffMeta.scoreMult *
        modeMeta.mult
    );
    const durationSec = Math.max(
      12,
      Math.round(48 - activeProfile.level * 1.4 - Math.random() * 14)
    );

    const currencyGain = Math.round(
      240 * diffMeta.scoreMult * modeMeta.mult * rarityMeta.multiplier
    );
    const expGain = Math.round(
      180 * diffMeta.scoreMult * modeMeta.mult * rarityMeta.multiplier
    );

    const nextProgress: [number, number, number] = [...activeProfile.missionProgress] as [
      number,
      number,
      number,
    ];
    const targets = activeProfile.missionTargets;

    // Progress either the clicked mission or all active missions
    if (typeof missionIndex === 'number') {
      nextProgress[missionIndex] = Math.min(
        targets[missionIndex],
        nextProgress[missionIndex] + 1
      );
    } else {
      for (let i = 0; i < 3; i += 1) {
        nextProgress[i] = Math.min(targets[i], nextProgress[i] + 1);
      }
    }

    const allThreeDone =
      nextProgress[0] >= targets[0] &&
      nextProgress[1] >= targets[1] &&
      nextProgress[2] >= targets[2];

    const nextCycle = allThreeDone ? activeProfile.questCycle + 1 : activeProfile.questCycle;
    const finalProgress: [number, number, number] = allThreeDone
      ? [0, 0, 0]
      : nextProgress;
    const finalTargets: [number, number, number] = allThreeDone
      ? [
          Math.min(5, 1 + Math.floor(nextCycle / 2)),
          Math.min(5, 1 + Math.floor(nextCycle / 2)),
          Math.min(5, 1 + Math.floor(nextCycle / 3)),
        ]
      : targets;

    const nextLevel = activeProfile.level + (allThreeDone ? 2 : 1);
    const nextUnlockedDiff = computeUnlockedDifficulty(nextLevel);

    const activeMissionText =
      typeof missionIndex === 'number'
        ? activeGame.missions[missionIndex]
        : activeGame.missions[activeProfile.totalCompletions % 3];

    const bonusDropItem =
      activeGame.rewardsText[
        (activeProfile.totalCompletions + (missionIndex ?? 0)) %
          activeGame.rewardsText.length
      ] || 'Poké Ball Box';

    // Chance to also register one of the featured Pokémon into Pokédex & Collection Journal!
    const featuredPokeId =
      activeGame.featuredPokemonIds[
        activeProfile.totalPlays % activeGame.featuredPokemonIds.length
      ] || 25;
    const pokeEntry =
      BASE_POKEMON_1025.find((p) => p.id === featuredPokeId) || BASE_POKEMON_1025[24];
    const isShinyRoll =
      rolledRarity === 'Mythical' ||
      rolledRarity === 'Legendary' ||
      activeGame.code === '008' ||
      activeGame.code === '251' ||
      Math.random() < 0.18;

    const historyEntry: PokemonUltimateHistoryEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: activeGame.code,
      title: activeGame.title,
      groupNumber: activeGame.groupNumber,
      completedAt: new Date().toISOString(),
      score: rawScore,
      durationSec,
      difficulty: selectedDifficulty,
      playMode: selectedPlayMode,
      specialFeat: allThreeDone
        ? `Hoàn tất Chu Kỳ Nhiệm Vụ #${activeProfile.questCycle} · Mở khóa nhiệm vụ mới!`
        : `Đạt hạng S (${rolledRarity}) cùng ${pokeEntry.name}`,
      missionCompleted: `${activeMissionText} (Chu kỳ #${activeProfile.questCycle})`,
      rarityDrop: rolledRarity,
      rewardSummary: `+${currencyGain} ${activeGame.primaryCurrency} · +${expGain} ${activeGame.primaryExp} · +1 ${bonusDropItem}`,
    };

    saveWorldState((prev) => {
      const prevProf = prev.profiles[activeGame.code] || getDefaultProfile(activeGame.code);
      const updatedProfile: PokemonUltimateMinigameProfile = {
        ...prevProf,
        level: nextLevel,
        unlockedDifficulty:
          DIFFICULTIES.indexOf(nextUnlockedDiff) >
          DIFFICULTIES.indexOf(prevProf.unlockedDifficulty)
            ? nextUnlockedDiff
            : prevProf.unlockedDifficulty,
        totalPlays: prevProf.totalPlays + 1,
        totalCompletions: prevProf.totalCompletions + 1,
        highScore: Math.max(prevProf.highScore, rawScore),
        bestTimeSec:
          prevProf.bestTimeSec === 0
            ? durationSec
            : Math.min(prevProf.bestTimeSec, durationSec),
        totalRewardsCount: prevProf.totalRewardsCount + 3,
        missionProgress: finalProgress,
        missionTargets: finalTargets,
        questCycle: nextCycle,
        lastPlayedAt: historyEntry.completedAt,
      };

      const nextCaught = prev.collection.caughtPokemonIds.includes(featuredPokeId)
        ? prev.collection.caughtPokemonIds
        : [...prev.collection.caughtPokemonIds, featuredPokeId];

      const nextShiny =
        isShinyRoll && !prev.collection.shinyPokemonIds.includes(featuredPokeId)
          ? [...prev.collection.shinyPokemonIds, featuredPokeId]
          : prev.collection.shinyPokemonIds;

      const isLegendaryGroup =
        activeGame.groupNumber === 25 || featuredPokeId >= 144;
      const nextLegendary =
        isLegendaryGroup &&
        (rolledRarity === 'Legendary' || rolledRarity === 'Mythical') &&
        !prev.collection.legendaryPokemonIds.includes(featuredPokeId)
          ? [...prev.collection.legendaryPokemonIds, featuredPokeId]
          : prev.collection.legendaryPokemonIds;

      const nextItems = prev.collection.collectedItems.includes(bonusDropItem)
        ? prev.collection.collectedItems
        : [bonusDropItem, ...prev.collection.collectedItems].slice(0, 120);

      const badgeCandidate = activeGame.rewardsText.find((r) =>
        /Badge|Ribbon|Trophy|Crown|Medal|Title/i.test(r)
      );
      const nextBadges =
        badgeCandidate && !prev.collection.earnedBadges.includes(badgeCandidate)
          ? [badgeCandidate, ...prev.collection.earnedBadges].slice(0, 100)
          : prev.collection.earnedBadges;

      return {
        ...prev,
        currencies: {
          ...prev.currencies,
          [activeGame.primaryCurrency]:
            (prev.currencies[activeGame.primaryCurrency] || 0) + currencyGain,
          pokeCoins:
            activeGame.primaryCurrency === 'pokeCoins'
              ? (prev.currencies.pokeCoins || 0) + currencyGain
              : (prev.currencies.pokeCoins || 0) + Math.round(currencyGain * 0.45),
        },
        experiences: {
          ...prev.experiences,
          [activeGame.primaryExp]:
            (prev.experiences[activeGame.primaryExp] || 0) + expGain,
          trainerExp:
            activeGame.primaryExp === 'trainerExp'
              ? (prev.experiences.trainerExp || 0) + expGain
              : (prev.experiences.trainerExp || 0) + Math.round(expGain * 0.5),
        },
        profiles: {
          ...prev.profiles,
          [activeGame.code]: updatedProfile,
        },
        history: [historyEntry, ...prev.history].slice(0, 250),
        collection: {
          ...prev.collection,
          caughtPokemonIds: nextCaught,
          shinyPokemonIds: nextShiny,
          legendaryPokemonIds: nextLegendary,
          collectedItems: nextItems,
          earnedBadges: nextBadges,
        },
      };
    });

    // Also sync newly discovered Pokémon into the main Pokédex 1025 & grant Bakery Dream/Candy/Star + EXP!
    updateEntertainment((prev) => {
      const prevOwned = prev.ownedPokemonIds || [];
      if (prevOwned.includes(featuredPokeId)) return prev;
      return {
        ...prev,
        ownedPokemonIds: [...prevOwned, featuredPokeId],
      };
    });

    bakeryAudio.playBakeryBell('mission');
    rewardActivity({
      locationId: 'pokemon-world',
      coins: 420,
      exp: 360,
      toastText: `${activeGame.emoji} Hoàn thành #${activeGame.code} ${activeGame.title} (${rolledRarity})! +${currencyGain} điểm & +1 ${bonusDropItem}`,
    });

    setLastPlayResult({
      score: rawScore,
      durationSec,
      rarity: rolledRarity,
      currencyGain,
      expGain,
      missionCompletedText: activeMissionText,
      cycleAdvanced: allThreeDone,
      bonusDropItem,
      caughtPokeName: `${isShinyRoll ? '✨ Shiny ' : ''}${pokeEntry.name}`,
    });
  };

  // Evaluate Achievement Progress
  const achievementProgressMap = useMemo(() => {
    const ownedCount = Math.max(
      entertainment.ownedPokemonIds?.length || 0,
      worldState.collection.caughtPokemonIds.length
    );
    const profiles = Object.values(worldState.profiles) as PokemonUltimateMinigameProfile[];
    const battleDone = profiles.filter((p) => {
      const g = POKEMON_ULTIMATE_MINIGAMES_BY_CODE[p.code];
      return g && g.groupNumber === 2 && p.totalCompletions > 0;
    }).length;
    const safariDone = profiles.filter((p) => {
      const g = POKEMON_ULTIMATE_MINIGAMES_BY_CODE[p.code];
      return g && (g.groupNumber === 1 || g.groupNumber === 9) && p.totalCompletions > 0;
    }).length;
    const cookingDone = profiles.filter((p) => {
      const g = POKEMON_ULTIMATE_MINIGAMES_BY_CODE[p.code];
      return g && g.groupNumber === 8 && p.totalCompletions > 0;
    }).length;
    const legendaryCount = worldState.collection.legendaryPokemonIds.length;

    return {
      'ach-first-capture': {
        current: Math.min(1, ownedCount + summaryStats.totalCompletions),
        target: 1,
      },
      'ach-master-collector': {
        current: Math.min(25, ownedCount),
        target: 25,
      },
      'ach-battle-champion': {
        current: Math.min(5, battleDone),
        target: 5,
      },
      'ach-safari-explorer': {
        current: Math.min(5, safariDone),
        target: 5,
      },
      'ach-grand-chef': {
        current: Math.min(5, cookingDone),
        target: 5,
      },
      'ach-master-trainer': {
        current: Math.min(15, summaryStats.totalCompletions),
        target: 15,
      },
      'ach-legendary-explorer': {
        current: Math.min(5, legendaryCount),
        target: 5,
      },
      'ach-ultimate-master': {
        current: Math.min(30, summaryStats.totalCompletions),
        target: 30,
      },
    } as Record<string, { current: number; target: number }>;
  }, [
    entertainment.ownedPokemonIds,
    worldState.collection,
    worldState.profiles,
    summaryStats.totalCompletions,
  ]);

  const handleClaimAchievement = (achId: string) => {
    const ach = POKEMON_ULTIMATE_ACHIEVEMENTS.find((a) => a.id === achId);
    if (!ach) return;
    if (worldState.claimedAchievements.includes(achId)) return;
    const prog = achievementProgressMap[achId];
    if (!prog || prog.current < prog.target) {
      pushToast('Hãy hoàn thành thêm các minigame tương ứng để mở khóa thành tựu này nhé!', 'info');
      return;
    }

    saveWorldState((prev) => ({
      ...prev,
      claimedAchievements: [...prev.claimedAchievements, achId],
      currencies: {
        ...prev.currencies,
        [ach.rewardCurrency]: (prev.currencies[ach.rewardCurrency] || 0) + ach.rewardAmount,
      },
      experiences: {
        ...prev.experiences,
        trainerExp: (prev.experiences.trainerExp || 0) + ach.rewardExp,
      },
      collection: {
        ...prev.collection,
        earnedBadges: prev.collection.earnedBadges.includes(ach.title)
          ? prev.collection.earnedBadges
          : [ach.title, ...prev.collection.earnedBadges],
      },
    }));

    rewardActivity({
      locationId: 'pokemon-world',
      coins: 650,
      exp: 500,
      toastText: `🏆 Đã nhận Thành Tựu [${ach.title}]: +${ach.rewardAmount.toLocaleString('vi-VN')} ${ach.rewardCurrency} & +${ach.rewardExp} EXP!`,
    });
  };

  return (
    <div className="space-y-5">
      {/* HERO BANNER: SIÊU TRUNG TÂM POKÉMON (ULTIMATE OPEN WORLD) */}
      {!standaloneMinigamesOnly && (
      <section className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4 border-2 border-rose-300/80 dark:border-rose-700/70">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 text-white text-[11px] font-extrabold shadow-xs">
              <Crown className="w-3.5 h-3.5" />
              <span>SIÊU TRUNG TÂM POKÉMON · ULTIMATE OPEN WORLD SYSTEM</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl">
              🌈 Siêu Trung Tâm Pokémon (Bản Đồ 24 Vùng · 14 Shop · Khu Vui Chơi · Nhà Hàng · Công Viên · 750+ Minigame Ngọt Ngào Đa Sắc Màu)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-3xl leading-relaxed">
              Khám phá <strong>Bản Đồ Siêu Rộng 6 Đại Lục (24 Vùng Đất)</strong>, mua sắm tại <strong>14 Cửa Hàng Pokémon (70 vật phẩm)</strong>, giải trí tại <strong>Khu Vui Chơi 12 Trò Chơi</strong>, thưởng thức &amp; đứng bếp tại <strong>8 Nhà Hàng Pokémon (24 món)</strong>, dạo bước <strong>Công Viên 8 Khu Sinh Thái</strong> và chinh phục trọn vẹn <strong>785 Minigame Ngọt Ngào Đa Sắc Màu (750+: 250 Core + 35 Idea Của Bé + 400 Vùng Đất + 100 Ngọt Ngào Đa Sắc Màu)</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0 w-full lg:w-auto">
            <div className="px-3 py-2 rounded-2xl bg-rose-50/90 dark:bg-black/30 border border-rose-200 dark:border-rose-800 text-center">
              <div className="text-[10px] font-bold text-[var(--tbgm-muted)]">BẢN ĐỒ · SHOP</div>
              <div className="font-mono-num font-black text-base sm:text-lg text-rose-600">
                {(worldState.visitedMapZones?.length || 1)}/24 · 14
              </div>
              <div className="text-[10px] text-[var(--tbgm-muted)]">24 Vùng &amp; 14 Shop</div>
            </div>
            <div className="px-3 py-2 rounded-2xl bg-amber-50/90 dark:bg-black/30 border border-amber-200 dark:border-amber-800 text-center">
              <div className="text-[10px] font-bold text-[var(--tbgm-muted)]">750+ MINIGAME</div>
              <div className="font-mono-num font-black text-base sm:text-lg text-amber-600">
                {summaryStats.completedGamesCount}/785
              </div>
              <div className="text-[10px] text-[var(--tbgm-muted)]">
                {summaryStats.totalCompletions} lượt thắng
              </div>
            </div>
            <div className="px-3 py-2 rounded-2xl bg-sky-50/90 dark:bg-black/30 border border-sky-200 dark:border-sky-800 text-center">
              <div className="text-[10px] font-bold text-[var(--tbgm-muted)]">GẮN KẾT &amp; ĐƠN</div>
              <div className="font-mono-num font-black text-base sm:text-lg text-sky-600">
                💖 {(worldState.parkBondScore || 0).toLocaleString('vi-VN')}
              </div>
              <div className="text-[10px] text-[var(--tbgm-muted)]">
                {worldState.restaurantOrdersServed || 0} đơn nhà hàng
              </div>
            </div>
            <div className="px-3 py-2 rounded-2xl bg-emerald-50/90 dark:bg-black/30 border border-emerald-200 dark:border-emerald-800 text-center">
              <div className="text-[10px] font-bold text-[var(--tbgm-muted)]">POKÉCOINS</div>
              <div className="font-mono-num font-black text-base sm:text-lg text-emerald-600">
                {worldState.currencies.pokeCoins.toLocaleString('vi-VN')}
              </div>
              <div className="text-[10px] text-[var(--tbgm-muted)]">7 Tiền tệ &amp; 5 EXP</div>
            </div>
          </div>
        </div>

        {/* 10 Genre Tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {POKEMON_ULTIMATE_GENRES.map((genre) => (
            <span
              key={genre}
              className="px-2.5 py-0.5 rounded-lg bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] text-[11px] font-bold text-[var(--tbgm-text)]"
            >
              ✦ {genre}
            </span>
          ))}
        </div>

        {/* Row 1: New Open-World Expansion Tabs (Map · 14 Shops · Khu Vui Chơi · Nhà Hàng · Công Viên) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSubTab('map')}
            className={`h-10 sm:h-11 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden ${
              subTab === 'map'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-rose-400'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Bản Đồ (24)</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('shops')}
            className={`h-10 sm:h-11 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden ${
              subTab === 'shops'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-amber-400'
            }`}
          >
            <Store className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">14 Shop</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('amusement')}
            className={`h-10 sm:h-11 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden ${
              subTab === 'amusement'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-purple-400'
            }`}
          >
            <FerrisWheel className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Khu Vui Chơi</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('restaurant')}
            className={`h-10 sm:h-11 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden ${
              subTab === 'restaurant'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-orange-400'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Nhà Hàng</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('park')}
            className={`h-10 sm:h-11 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden col-span-2 sm:col-span-1 ${
              subTab === 'park'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-emerald-400'
            }`}
          >
            <Trees className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Công Viên</span>
          </button>
        </div>

        {/* Row 2: 785 Minigames (750+) · Wallet · Achievements · Journal */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => setSubTab('minigames')}
            className={`h-10 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden ${
              subTab === 'minigames'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">750+ Minigame</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('wallet')}
            className={`h-10 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden ${
              subTab === 'wallet'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400'
            }`}
          >
            <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">7 Tiền · 5 EXP</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('achievements')}
            className={`h-10 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden ${
              subTab === 'achievements'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Thành Tựu · BXH</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('journal')}
            className={`h-10 px-2.5 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all min-w-0 overflow-hidden ${
              subTab === 'journal'
                ? 'bakery-btn-primary shadow-sm'
                : 'border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 hover:border-rose-400'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">Nhật Ký · Sưu Tập</span>
          </button>
        </div>
      </section>
      )}

      {/* =================================================================== */}
      {/* EXPANSION VIEW 1: INTERACTIVE SUPER-WIDE WORLD MAP (24 ZONES)       */}
      {/* =================================================================== */}
      {subTab === 'map' && (
        <PokemonMetropoleMapView
          worldState={worldState}
          saveWorldState={saveWorldState}
          onUnlockPokemon={handleUnlockPokemon}
          onRewardBakery={handleRewardBakery}
          onJumpToTarget={handleJumpToTarget}
        />
      )}

      {/* =================================================================== */}
      {/* EXPANSION VIEW 2: 14 SPECIALIZED POKÉMON SHOPS (70 ITEMS)           */}
      {/* =================================================================== */}
      {subTab === 'shops' && (
        <PokemonMetropoleShopsView
          worldState={worldState}
          saveWorldState={saveWorldState}
          onRewardBakery={handleRewardBakery}
          onToast={pushToast}
          initialShopId={focusedShopId}
        />
      )}

      {/* =================================================================== */}
      {/* EXPANSION VIEW 3: KHU VUI CHƠI · NHÀ HÀNG · CÔNG VIÊN POKÉMON       */}
      {/* =================================================================== */}
      {(subTab === 'amusement' || subTab === 'restaurant' || subTab === 'park') && (
        <PokemonMetropoleVenuesView
          mode={subTab as MetropoleVenueMode}
          onChangeMode={(nextMode) => setSubTab(nextMode)}
          worldState={worldState}
          saveWorldState={saveWorldState}
          onUnlockPokemon={handleUnlockPokemon}
          onRewardBakery={handleRewardBakery}
          onToast={pushToast}
        />
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 1: 25 CATEGORIES & 785 SWEET COLORFUL MINIGAMES (750+)      */}
      {/* =================================================================== */}
      {subTab === 'minigames' && (
        <div className="space-y-4">
          {/* 25 Category Pills Selector */}
          <div className="bakery-card rounded-3xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[var(--tbgm-primary)]" />
                <span>Chọn Nhóm Hệ Thống (25 Nhóm Chính)</span>
              </h3>
              <span className="text-xs font-mono-num text-[var(--tbgm-muted)]">
                Đang hiển thị: <strong>{filteredMinigames.length}</strong> / 785 minigame (750+)
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
              <button
                type="button"
                onClick={() => setSelectedGroup('all')}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                  selectedGroup === 'all'
                    ? 'bakery-btn-primary border-transparent shadow-xs'
                    : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
                }`}
              >
                🌈 Tất cả 25 Nhóm (785)
              </button>
              {POKEMON_ULTIMATE_CATEGORIES.map((cat) => {
                const isActive = selectedGroup === cat.groupNumber;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedGroup(cat.groupNumber)}
                    className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'bakery-btn-primary border-transparent shadow-xs'
                        : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>
                      {cat.codeLabel}: {cat.enTitle}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Category Banner if a specific group is selected */}
            {selectedGroup !== 'all' && categoryByGroup.get(selectedGroup) && (() => {
              const cat = categoryByGroup.get(selectedGroup)!;
              return (
                <div
                  className={`p-3.5 rounded-2xl border bg-gradient-to-r ${cat.accentClass} tbgm-permanent-black flex flex-wrap items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-2xl bg-white/90 border border-white flex items-center justify-center text-2xl shadow-2xs">
                      {cat.emoji}
                    </span>
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wide opacity-80">
                        {cat.codeLabel} · {cat.enTitle}
                      </div>
                      <div className="font-display font-bold text-base sm:text-lg">
                        {cat.viTitle}
                      </div>
                      <div className="text-xs opacity-90">{cat.description}</div>
                    </div>
                  </div>
                  <div className="text-xs font-mono-num font-bold bg-white/85 px-3 py-1.5 rounded-xl border border-black/10">
                    Thưởng chính: {cat.primaryCurrency} · {cat.primaryExp}
                  </div>
                </div>
              );
            })()}

            {/* Scope Filter & Search Bar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'Tất cả (785)'],
                    ['core250', '⭐ 250 Cốt Lõi (001-250)'],
                    ['assistant35', '💝 35 Idea Của Bé (251-285)'],
                    ['regional400', '🌍 400 Vùng Đất (286-685)'],
                    ['sweet100', '🌈 100 Ngọt Ngào Đa Sắc Màu (686-785)'],
                    ['completed', `✓ Đã hoàn thành (${summaryStats.completedGamesCount})`],
                  ] as const
                ).map(([scopeId, label]) => (
                  <button
                    key={scopeId}
                    type="button"
                    onClick={() => setScopeFilter(scopeId)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      scopeFilter === scopeId
                        ? scopeId === 'assistant35'
                          ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xs'
                          : scopeId === 'sweet100'
                            ? 'bg-gradient-to-r from-pink-500 via-amber-500 to-sky-500 text-white shadow-xs'
                            : 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                        : 'border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[240px] flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm mã số (VD: 001, 255, 750) hoặc tên minigame..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-xs sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Minigames Grid (Paginated 18 per page for buttery-smooth 60fps performance) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleMinigames.map((game) => {
              const cat = categoryByGroup.get(game.groupNumber)!;
              const prof = worldState.profiles[game.code];
              const isCompleted = Boolean(prof && prof.totalCompletions > 0);
              const rarityDef =
                POKEMON_ULTIMATE_RARITIES.find((r) => r.id === game.baseRarity) ||
                POKEMON_ULTIMATE_RARITIES[0];
              const leadPokeId = game.featuredPokemonIds[0] || 25;

              return (
                <div
                  key={game.code}
                  onClick={() => handleOpenGameModal(game)}
                  className={`tbgm-perf-grid-card bakery-card rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 border-2 cursor-pointer hover:-translate-y-0.5 transition-transform ${
                    game.isAssistantMergedIdea
                      ? 'border-pink-400/90 ring-1 ring-pink-300/60'
                      : game.isSweetColorfulExpansion
                        ? 'border-fuchsia-400/90 ring-1 ring-amber-300/60 bg-gradient-to-br from-rose-50/70 via-amber-50/50 to-sky-50/70 dark:from-rose-950/30 dark:via-purple-950/20 dark:to-sky-950/30'
                        : isCompleted
                          ? 'border-emerald-400/85'
                          : 'border-[var(--tbgm-border)] hover:border-rose-400'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Top Row: Code + Category + Rarity */}
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white font-mono-num text-[11px] font-black">
                          #{game.code}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${cat.badgeClass}`}
                        >
                          {cat.codeLabel}
                        </span>
                        {game.isAssistantMergedIdea && (
                          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[10px] font-extrabold">
                            💝 Idea Của Bé
                          </span>
                        )}
                        {game.isSweetColorfulExpansion && (
                          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-pink-500 via-amber-500 to-sky-500 text-white text-[10px] font-extrabold">
                            🌈 Ngọt Ngào Đa Sắc
                          </span>
                        )}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ${rarityDef.badgeClass}`}
                      >
                        {rarityDef.emoji} {game.baseRarity}
                      </span>
                    </div>

                    {/* Title & Pokemon Avatar */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <h4 className="font-display font-bold text-base leading-snug">
                          {game.emoji} {game.title}
                        </h4>
                        <div className="text-xs font-bold text-[var(--tbgm-primary)]">
                          {game.viTitle}
                        </div>
                        <p className="text-xs text-[var(--tbgm-muted)] line-clamp-2 leading-relaxed">
                          {game.idea}
                        </p>
                      </div>
                      <div className="w-14 h-14 rounded-2xl bg-rose-50/85 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center shrink-0 p-1">
                        <PokemonAvatar
                          id={leadPokeId}
                          name={game.title}
                          className="w-12 h-12"
                        />
                      </div>
                    </div>

                    {/* Context & Missions Preview */}
                    <div className="p-2.5 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] space-y-1 text-[11px]">
                      <div className="text-[var(--tbgm-muted)] truncate">
                        <strong>Bối cảnh:</strong> {game.context}
                      </div>
                      <div className="text-[var(--tbgm-text)] font-semibold truncate">
                        🎯 {game.missions[0]}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Stats & Play Button */}
                  <div className="pt-2.5 border-t border-[var(--tbgm-border)] flex items-center justify-between gap-2">
                    <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                      {prof ? (
                        <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                          Lv.{prof.level} · Thắng {prof.totalCompletions} lần · Kỷ lục{' '}
                          {prof.highScore.toLocaleString('vi-VN')}
                        </span>
                      ) : (
                        <span>Lv.1 · Độ khó: Easy · 3 Nhiệm vụ</span>
                      )}
                    </div>
                    <span className="h-8 px-3.5 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1 shrink-0">
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Vào Chơi</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="bakery-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[var(--tbgm-muted)] font-mono-num">
                Trang <strong>{safePage}</strong> / <strong>{totalPages}</strong> (Tổng{' '}
                {filteredMinigames.length} minigame)
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Trước
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  Sau <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 2: 7 CURRENCIES · 5 EXP TRACKS · 6 REWARD RARITIES          */}
      {/* =================================================================== */}
      {subTab === 'wallet' && (
        <div className="space-y-5">
          {/* 7 Currencies */}
          <section className="bakery-card rounded-3xl p-5 space-y-3.5">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Wallet className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>Hệ Thống 7 Tiền Tệ Thế Giới Mở (Currency System)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {POKEMON_ULTIMATE_CURRENCIES.map((cur) => {
                const amount = worldState.currencies[cur.id] || 0;
                return (
                  <div
                    key={cur.id}
                    className={`p-4 rounded-2xl border flex items-center gap-3 ${cur.colorClass} tbgm-permanent-black`}
                  >
                    <span className="w-11 h-11 rounded-2xl bg-white/90 border border-black/10 flex items-center justify-center text-2xl shrink-0">
                      {cur.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold opacity-80">{cur.name}</div>
                      <div className="font-mono-num font-black text-xl truncate">
                        {amount.toLocaleString('vi-VN')}
                      </div>
                      <div className="text-[11px] opacity-85 truncate">{cur.viName}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5 Experience Tracks */}
          <section className="bakery-card rounded-3xl p-5 space-y-3.5">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Flame className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>Hệ Thống 5 Nhánh Kinh Nghiệm Chuyên Sâu (Experience Tracks)</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {POKEMON_ULTIMATE_EXPERIENCES.map((exp) => {
                const totalExp = worldState.experiences[exp.id] || 0;
                const level = Math.max(1, Math.floor(totalExp / 1000) + 1);
                const pct = Math.min(100, Math.round(((totalExp % 1000) / 1000) * 100));
                return (
                  <div
                    key={exp.id}
                    className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{exp.emoji}</span>
                        <div>
                          <div className="font-display font-bold text-sm">{exp.name}</div>
                          <div className="text-[11px] text-[var(--tbgm-muted)]">{exp.viName}</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 font-mono-num text-xs font-black">
                        Lv.{level}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-rose-100/80 dark:bg-black/40 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${exp.barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                      <span>Tổng: {totalExp.toLocaleString('vi-VN')} EXP</span>
                      <span>Tiến độ cấp kế: {pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 6 Reward Rarities */}
          <section className="bakery-card rounded-3xl p-5 space-y-3.5">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>6 Cấp Độ Hiếm Phần Thưởng (Reward Rarity Tiers)</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {POKEMON_ULTIMATE_RARITIES.map((rar) => (
                <div
                  key={rar.id}
                  className={`p-3.5 rounded-2xl border text-center space-y-1 ${rar.badgeClass} tbgm-permanent-black`}
                >
                  <div className="text-2xl">{rar.emoji}</div>
                  <div className="font-display font-bold text-sm">{rar.id}</div>
                  <div className="text-[11px] font-semibold opacity-85">{rar.viName}</div>
                  <div className="text-xs font-mono-num font-black pt-0.5">
                    Hệ số thưởng ×{rar.multiplier}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 3: 8 ACHIEVEMENTS & 10 LEADERBOARDS                         */}
      {/* =================================================================== */}
      {subTab === 'achievements' && (
        <div className="space-y-5">
          {/* 8 Core Achievements */}
          <section className="bakery-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <Award className="w-5 h-5 text-[var(--tbgm-primary)]" />
                <span>Hệ Thống 8 Thành Tựu Huyền Thoại (Achievement System)</span>
              </h3>
              <span className="text-xs font-mono-num text-[var(--tbgm-muted)]">
                Đã nhận:{' '}
                <strong>
                  {worldState.claimedAchievements.length}/{POKEMON_ULTIMATE_ACHIEVEMENTS.length}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {POKEMON_ULTIMATE_ACHIEVEMENTS.map((ach) => {
                const prog = achievementProgressMap[ach.id] || { current: 0, target: 1 };
                const isDone = prog.current >= prog.target;
                const isClaimed = worldState.claimedAchievements.includes(ach.id);
                const rarityDef =
                  POKEMON_ULTIMATE_RARITIES.find((r) => r.id === ach.rarity) ||
                  POKEMON_ULTIMATE_RARITIES[0];

                return (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                      isClaimed
                        ? 'border-emerald-400/80 bg-emerald-50/60 dark:bg-emerald-950/25'
                        : isDone
                          ? 'border-amber-400 bg-amber-50/75 dark:bg-amber-950/30 ring-1 ring-amber-300'
                          : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-12 h-12 rounded-2xl bg-white dark:bg-black/40 border border-[var(--tbgm-border)] flex items-center justify-center text-2xl shrink-0">
                          {ach.emoji}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-display font-bold text-sm sm:text-base">
                              {ach.title}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold ${rarityDef.badgeClass}`}
                            >
                              {ach.rarity}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-[var(--tbgm-primary)]">
                            {ach.viTitle}
                          </div>
                          <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                            {ach.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--tbgm-border)]">
                      <div className="text-xs font-mono-num">
                        Tiến độ:{' '}
                        <strong>
                          {prog.current}/{prog.target}
                        </strong>{' '}
                        · Thưởng: <strong>+{ach.rewardAmount.toLocaleString('vi-VN')}</strong>{' '}
                        {ach.rewardCurrency} &amp; <strong>+{ach.rewardExp} EXP</strong>
                      </div>
                      {isClaimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 shrink-0">
                          <CheckCircle2 className="w-4 h-4" /> Đã nhận
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleClaimAchievement(ach.id)}
                          disabled={!isDone}
                          className="h-9 px-3.5 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer disabled:opacity-45 shrink-0"
                        >
                          {isDone ? '🎁 Nhận Thưởng' : 'Đang thực hiện'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 10 Leaderboards */}
          <section className="bakery-card rounded-3xl p-5 space-y-4">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>Hệ Thống 10 Bảng Xếp Hạng Danh Vọng (10 Leaderboards)</span>
            </h3>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {POKEMON_ULTIMATE_LEADERBOARDS.map((lb) => (
                <button
                  key={lb.id}
                  type="button"
                  onClick={() => setActiveLeaderboardId(lb.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                    activeLeaderboardId === lb.id
                      ? 'bakery-btn-primary border-transparent shadow-xs'
                      : 'bg-white/85 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-400'
                  }`}
                >
                  <span>{lb.emoji}</span>
                  <span>{lb.title}</span>
                </button>
              ))}
            </div>

            {(() => {
              const board =
                POKEMON_ULTIMATE_LEADERBOARDS.find((b) => b.id === activeLeaderboardId) ||
                POKEMON_ULTIMATE_LEADERBOARDS[0];
              const playerScore =
                summaryStats.totalHighScore +
                (entertainment.ownedPokemonIds?.length || 0) * 250 +
                summaryStats.totalCompletions * 400;

              const entries = [
                ...board.rivals.map((r) => ({
                  name: r.name,
                  title: r.title,
                  avatarPokemonId: r.avatarPokemonId,
                  score: r.baseScore,
                  isPlayer: false,
                })),
                {
                  name: 'Chủ Tiệm Bánh Giấc Mơ (Bạn)',
                  title: `Lv.${Math.floor(worldState.experiences.trainerExp / 1000) + 1} Ultimate Trainer · ${summaryStats.completedGamesCount}/785 Minigame`,
                  avatarPokemonId: 700,
                  score: playerScore,
                  isPlayer: true,
                },
              ].sort((a, b) => b.score - a.score);

              return (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-[var(--tbgm-muted)]">
                    {board.emoji} {board.title} — {board.viTitle} (Chỉ số: {board.metricLabel})
                  </div>
                  <div className="space-y-2">
                    {entries.map((item, idx) => (
                      <div
                        key={item.name}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                          item.isPlayer
                            ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/45 shadow-xs'
                            : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-xl font-mono-num font-black text-xs flex items-center justify-center shrink-0 ${
                              idx === 0
                                ? 'bg-amber-400 text-amber-950'
                                : idx === 1
                                  ? 'bg-slate-300 text-slate-900'
                                  : idx === 2
                                    ? 'bg-amber-700 text-white'
                                    : 'bg-rose-100 dark:bg-black/40 text-[var(--tbgm-text)]'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <PokemonAvatar
                            id={item.avatarPokemonId}
                            name={item.name}
                            className="w-10 h-10 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                              {item.title}
                            </div>
                          </div>
                        </div>
                        <div className="font-mono-num font-black text-sm sm:text-base text-[var(--tbgm-primary)] shrink-0">
                          {item.score.toLocaleString('vi-VN')} đ
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUB-TAB 4: MINIGAME JOURNAL · 8 COLLECTION JOURNALS · 15 RULES      */}
      {/* =================================================================== */}
      {subTab === 'journal' && (
        <div className="space-y-5">
          {/* 8 Collection Journals */}
          <section className="bakery-card rounded-3xl p-5 space-y-4">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>Nhật Ký Sưu Tập 8 Hạng Mục (Collection Journal)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
              <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5">
                <div className="font-bold text-sm">🔴 1. Pokémon Đã Bắt</div>
                <div className="font-mono-num font-black text-lg text-rose-600">
                  {Math.max(
                    entertainment.ownedPokemonIds?.length || 0,
                    worldState.collection.caughtPokemonIds.length
                  )}{' '}
                  / 1.025 loài
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {worldState.collection.caughtPokemonIds.slice(0, 8).map((id) => (
                    <PokemonAvatar key={id} id={id} name={`#${id}`} className="w-7 h-7" />
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5">
                <div className="font-bold text-sm">✨ 2. Pokémon Shiny Đã Tìm Thấy</div>
                <div className="font-mono-num font-black text-lg text-amber-600">
                  {worldState.collection.shinyPokemonIds.length} cá thể Shiny
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {worldState.collection.shinyPokemonIds.slice(0, 8).map((id) => (
                    <PokemonAvatar key={id} id={id} name={`Shiny #${id}`} shiny className="w-7 h-7" />
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5">
                <div className="font-bold text-sm">🌌 3. Pokémon Huyền Thoại Đã Ghi Nhận</div>
                <div className="font-mono-num font-black text-lg text-indigo-600">
                  {worldState.collection.legendaryPokemonIds.length} Thần Thú
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {worldState.collection.legendaryPokemonIds.slice(0, 8).map((id) => (
                    <PokemonAvatar key={id} id={id} name={`Legend #${id}`} className="w-7 h-7" />
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5">
                <div className="font-bold text-sm">🗺️ 4. Khu Vực Đã Khám Phá</div>
                <div className="font-mono-num font-black text-lg text-emerald-600">
                  {worldState.collection.exploredRegions.length} vùng đất
                </div>
                <div className="text-[11px] text-[var(--tbgm-muted)] line-clamp-2">
                  {worldState.collection.exploredRegions.join(' · ')}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5">
                <div className="font-bold text-sm">🎒 5. Vật Phẩm Đã Thu Thập</div>
                <div className="font-mono-num font-black text-base text-[var(--tbgm-primary)]">
                  {worldState.collection.collectedItems.length} vật phẩm
                </div>
                <div className="text-[11px] text-[var(--tbgm-muted)] line-clamp-3">
                  {worldState.collection.collectedItems.slice(0, 8).join(' · ')}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5">
                <div className="font-bold text-sm">🏅 6. Huy Hiệu Đã Đạt Được</div>
                <div className="font-mono-num font-black text-base text-[var(--tbgm-primary)]">
                  {worldState.collection.earnedBadges.length} huy hiệu
                </div>
                <div className="text-[11px] text-[var(--tbgm-muted)] line-clamp-3">
                  {worldState.collection.earnedBadges.slice(0, 8).join(' · ')}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5">
                <div className="font-bold text-sm">👗 7. Trang Phục Đã Mở Khóa</div>
                <div className="font-mono-num font-black text-base text-[var(--tbgm-primary)]">
                  {worldState.collection.unlockedOutfits.length} bộ
                </div>
                <div className="text-[11px] text-[var(--tbgm-muted)] line-clamp-3">
                  {worldState.collection.unlockedOutfits.join(' · ')}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-1.5">
                <div className="font-bold text-sm">🃏 8. Thẻ Bài Đã Sưu Tập (TCG)</div>
                <div className="font-mono-num font-black text-base text-[var(--tbgm-primary)]">
                  {worldState.collection.tcgCards.length} thẻ hiếm
                </div>
                <div className="text-[11px] text-[var(--tbgm-muted)] line-clamp-3">
                  {worldState.collection.tcgCards.join(' · ')}
                </div>
              </div>
            </div>
          </section>

          {/* Minigame History Log */}
          <section className="bakery-card rounded-3xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <History className="w-5 h-5 text-[var(--tbgm-primary)]" />
                <span>Lịch Sử Tham Gia Minigame (Minigame History)</span>
              </h3>
              <span className="text-xs font-mono-num text-[var(--tbgm-muted)]">
                {worldState.history.length} bản ghi gần nhất
              </span>
            </div>

            {worldState.history.length === 0 ? (
              <p className="text-xs text-[var(--tbgm-muted)] py-4 text-center">
                Chưa có lịch sử lượt chơi nào. Hãy chọn bất kỳ minigame nào trong 25 Nhóm để bắt đầu hành trình nhé!
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {worldState.history.slice(0, 30).map((h) => (
                  <div
                    key={h.id}
                    className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold">
                        #{h.code} {h.title} ·{' '}
                        <span className="text-[var(--tbgm-primary)]">{h.difficulty}</span> ·{' '}
                        <span>{PLAY_MODE_META[h.playMode].viLabel}</span>
                      </div>
                      <div className="text-[11px] text-[var(--tbgm-muted)]">
                        Nhiệm vụ: {h.missionCompleted} · {h.specialFeat}
                      </div>
                    </div>
                    <div className="text-right font-mono-num space-y-0.5">
                      <div className="font-black text-rose-600">
                        {h.score.toLocaleString('vi-VN')} đ ({h.durationSec}s · {h.rarityDrop})
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                        {h.rewardSummary}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 15 Operational Rules */}
          <section className="bakery-card rounded-3xl p-5 space-y-3">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[var(--tbgm-primary)]" />
              <span>15 Quy Tắc Vận Hành Toàn Hệ Thống Thế Giới Mở</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              {POKEMON_ULTIMATE_RULES.map((rule) => (
                <div
                  key={rule}
                  className="p-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 font-medium leading-relaxed"
                >
                  {rule}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* INTERACTIVE MINIGAME CONSOLE & PROFILE MODAL (RULES 01-15)          */}
      {/* =================================================================== */}
      {activeGame && activeProfile && (() => {
        const cat = categoryByGroup.get(activeGame.groupNumber)!;
        const rarityDef =
          POKEMON_ULTIMATE_RARITIES.find((r) => r.id === activeGame.baseRarity) ||
          POKEMON_ULTIMATE_RARITIES[0];

        return (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-xs overflow-y-auto"
            onClick={() => setActiveGameCode(null)}
          >
            <div
              className="bakery-card max-w-3xl w-full rounded-3xl p-5 sm:p-6 space-y-5 border-2 border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 shadow-2xl my-auto max-h-[92vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white font-mono-num text-xs font-black">
                      MINIGAME #{activeGame.code}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${cat.badgeClass}`}>
                      {cat.codeLabel}: {cat.enTitle}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-extrabold ${rarityDef.badgeClass}`}>
                      {rarityDef.emoji} {activeGame.baseRarity}
                    </span>
                    {activeGame.isAssistantMergedIdea && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-extrabold">
                        💝 Idea Của Bé Đã Gộp
                      </span>
                    )}
                    {activeGame.isSweetColorfulExpansion && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-pink-500 via-amber-500 to-sky-500 text-white text-xs font-extrabold">
                        🌈 Ngọt Ngào Đa Sắc Màu
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl">
                    {activeGame.emoji} {activeGame.title}
                  </h3>
                  <div className="text-sm font-bold text-[var(--tbgm-primary)]">
                    {activeGame.viTitle}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGameCode(null)}
                  className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] bg-rose-50 dark:bg-black/40 flex items-center justify-center cursor-pointer shrink-0 hover:bg-rose-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Featured Pokemon Strip + Idea + Context + Gameplay */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-4 rounded-2xl bg-rose-50/70 dark:bg-black/30 border border-[var(--tbgm-border)]">
                <div className="md:col-span-4 flex items-center justify-center gap-2">
                  {activeGame.featuredPokemonIds.map((pid) => (
                    <div
                      key={pid}
                      className="w-16 h-16 rounded-2xl bg-white/90 dark:bg-black/40 border border-[var(--tbgm-border)] flex items-center justify-center p-1 shadow-2xs"
                    >
                      <PokemonAvatar id={pid} name={`#${pid}`} className="w-14 h-14" eager />
                    </div>
                  ))}
                </div>
                <div className="md:col-span-8 space-y-1.5 text-xs leading-relaxed">
                  <div>
                    <strong>💡 Ý tưởng:</strong> {activeGame.idea}
                  </div>
                  <div>
                    <strong>🗺️ Bối cảnh:</strong> {activeGame.context}
                  </div>
                  <div className="space-y-0.5 pt-0.5">
                    <strong>🎮 Gameplay:</strong>
                    <ul className="list-disc list-inside text-[var(--tbgm-muted)]">
                      {activeGame.gameplay.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Rule 14 & Rule 15: Difficulty Selector & Mode Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-2">
                  <div className="text-xs font-bold flex items-center justify-between">
                    <span>⚙️ Độ Khó (Rule 14)</span>
                    <span className="text-[11px] text-[var(--tbgm-muted)]">
                      Đã mở khóa: {activeProfile.unlockedDifficulty}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DIFFICULTIES.map((d) => {
                      const meta = DIFFICULTY_META[d];
                      const unlocked = activeProfile.level >= meta.minLevel;
                      const active = selectedDifficulty === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => unlocked && setSelectedDifficulty(d)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer ${
                            active
                              ? 'bakery-btn-primary border-transparent'
                              : unlocked
                                ? 'bg-white dark:bg-black/30 border-[var(--tbgm-border)]'
                                : 'opacity-45 cursor-not-allowed bg-slate-100 dark:bg-black/20 border-[var(--tbgm-border)]'
                          }`}
                          title={
                            unlocked
                              ? `${meta.viLabel} (Điểm ×${meta.scoreMult})`
                              : `Mở khóa ở Lv.${meta.minLevel}`
                          }
                        >
                          {d} (×{meta.scoreMult}) {!unlocked ? `🔒Lv.${meta.minLevel}` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 space-y-2">
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                    <span>Chế Độ Tham Gia (Rule 15)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['solo', 'team', 'community'] as const).map((mKey) => {
                      const meta = PLAY_MODE_META[mKey];
                      const active = selectedPlayMode === mKey;
                      return (
                        <button
                          key={mKey}
                          type="button"
                          onClick={() => setSelectedPlayMode(mKey)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer ${
                            active
                              ? 'bakery-btn-primary border-transparent'
                              : 'bg-white dark:bg-black/30 border-[var(--tbgm-border)]'
                          }`}
                        >
                          {meta.emoji} {meta.viLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 3 Interactive Dynamic Missions (Auto-regenerates on completion per Rule 08) */}
              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span>
                      Danh Sách Nhiệm Vụ Hiện Tại (Chu Kỳ Nhiệm Vụ #{activeProfile.questCycle} · Tự động tạo nhiệm vụ mới khi hoàn tất)
                    </span>
                  </div>
                  <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                    Phần thưởng: {activeGame.rewardsText.join(' · ')}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {activeGame.missions.map((mText, idx) => {
                    const cur = activeProfile.missionProgress[idx] || 0;
                    const tar = activeProfile.missionTargets[idx] || 1;
                    const done = cur >= tar;
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
                          done
                            ? 'border-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/30'
                            : 'border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-black text-[var(--tbgm-primary)]">
                            0{idx + 1}.
                          </span>
                          <span className="font-semibold">
                            {mText}
                            {activeProfile.questCycle > 1
                              ? ` (Cấp Chu Kỳ #${activeProfile.questCycle})`
                              : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-bold">
                            {cur}/{tar}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleExecuteMinigameAction(idx)}
                            className="h-8 px-3 rounded-xl bakery-btn-primary text-[11px] font-extrabold cursor-pointer"
                          >
                            {done ? 'Làm Lại (+Thưởng)' : 'Thực Hiện Ngay'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleExecuteMinigameAction()}
                    className="w-full sm:w-auto flex-1 h-11 px-5 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      Chơi &amp; Hoàn Thành Lượt Minigame #{activeGame.code} (Chế độ{' '}
                      {PLAY_MODE_META[selectedPlayMode].viLabel})
                    </span>
                  </button>
                </div>
              </div>

              {/* Live Result Banner after playing */}
              {lastPlayResult && (
                <div className="p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-50/95 dark:bg-emerald-950/60 space-y-1.5 text-xs animate-fadeIn">
                  <div className="font-display font-bold text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>
                      Hoàn Thành Xuất Sắc! Điểm số: {lastPlayResult.score.toLocaleString('vi-VN')} đ ({lastPlayResult.durationSec} giây · Độ hiếm {lastPlayResult.rarity})
                    </span>
                  </div>
                  <div className="text-emerald-800 dark:text-emerald-100 font-semibold">
                    🎁 Phần thưởng: +{lastPlayResult.currencyGain} {activeGame.primaryCurrency} · +{lastPlayResult.expGain} {activeGame.primaryExp} · Vật phẩm rơi: <strong>{lastPlayResult.bonusDropItem}</strong> · Đồng hành: <strong>{lastPlayResult.caughtPokeName}</strong>
                  </div>
                  {lastPlayResult.cycleAdvanced && (
                    <div className="text-rose-600 dark:text-rose-300 font-extrabold inline-flex items-center gap-1">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>
                        Quy tắc 08: Đã hoàn tất toàn bộ 3 nhiệm vụ! Hệ thống vừa tự động khởi tạo Chu Kỳ Nhiệm Vụ #{activeProfile.questCycle} mới!
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Rule 11: Minigame Profile Dashboard */}
              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/45 dark:bg-black/25 space-y-2.5">
                <div className="text-xs font-extrabold flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[var(--tbgm-primary)]" />
                  <span>Hồ Sơ Minigame Cá Nhân (Minigame Profile · Rule 11)</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)]">
                    <div className="text-[10px] text-[var(--tbgm-muted)]">Cấp độ hiện tại</div>
                    <div className="font-mono-num font-black text-sm text-rose-600">
                      Lv.{activeProfile.level} ({activeProfile.unlockedDifficulty})
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)]">
                    <div className="text-[10px] text-[var(--tbgm-muted)]">Lượt chơi / Hoàn thành</div>
                    <div className="font-mono-num font-black text-sm">
                      {activeProfile.totalPlays} / {activeProfile.totalCompletions} lượt
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)]">
                    <div className="text-[10px] text-[var(--tbgm-muted)]">Điểm cao nhất</div>
                    <div className="font-mono-num font-black text-sm text-amber-600">
                      {activeProfile.highScore.toLocaleString('vi-VN')} đ
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)]">
                    <div className="text-[10px] text-[var(--tbgm-muted)]">Thời gian tốt nhất / Quà</div>
                    <div className="font-mono-num font-black text-sm text-emerald-600">
                      {activeProfile.bestTimeSec > 0 ? `${activeProfile.bestTimeSec}s` : '—'} ·{' '}
                      {activeProfile.totalRewardsCount} quà
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
