import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  Check,
  Compass,
  Heart,
  Library,
  MapPin,
  PackagePlus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import type { PokemonNotebookEntry } from '../../types';
import { PokeballSvg } from '../../components/PokeballSvg';
import { PokemonAvatar } from '../../components/PokemonAvatar';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../components/KonpeitoIcon';
import { triggerClickSparkleAt } from '../../utils/sparkleMagicBus';
import {
  BASE_POKEMON_1025,
  loadOfficialPokemonNames,
  loadPokemonLiveDetails,
  POKEMON_TYPE_LABELS_VI,
  type PokemonEntry,
  type PokemonLiveDetails,
} from '../../data/pokemon1025';
import { getLocalDateKey } from '../../data/entertainmentData';
import {
  computeCatchProbability,
  createNotebookEntryFromCatch,
  DEFAULT_POKEBALL_BAG,
  pickWildEncounter,
  POKEBALL_CATALOG,
  POKEBALLS_BY_ID,
  WILD_HABITATS_BY_ID,
  WILD_POKEMON_HABITATS,
  type PokeballDef,
  type WildEncounter,
} from '../../data/pokemonWildData';
import { bakeryAudio } from '../../utils/helpers';
import { MagicOvenLoader } from '../../components/MagicOvenLoader';

const Pokedex1025View = lazy(() =>
  import('./Pokedex1025View').then((m) => ({ default: m.Pokedex1025View }))
);

const PokemonUltimateAdventurePanel = lazy(() =>
  import('./PokemonUltimateAdventurePanel').then((m) => ({
    default: m.PokemonUltimateAdventurePanel,
  }))
);

export type PokemonHubTab = 'ultimate' | 'wild' | 'balls' | 'notebook' | 'pokedex';

interface PokemonWorldHubViewProps {
  initialLocationId?: string;
  standaloneOnly?: 'wild' | 'balls' | 'notebook';
  onBack: () => void;
}

type CatchPhase = 'ENCOUNTER' | 'THROWING' | 'WOBBLING' | 'CAUGHT' | 'ESCAPED';
type ShopPayKind = 'dream' | 'candy' | 'star';
type TimingQuality = 'perfect' | 'great' | 'normal';

interface SweetCatchEffect {
  id: string;
  name: string;
  emojis: string[];
  bannerTone: string;
}

const CATCH_SWEET_EFFECTS: SweetCatchEffect[] = [
  { id: 'sakura', name: 'Mưa Cánh Hoa Anh Đào', emojis: ['🌸', '🌺', '🩷', '✨'], bannerTone: 'from-pink-100 to-rose-100 text-rose-900 border-pink-300' },
  { id: 'strawberry', name: 'Pháo Hoa Kem Dâu Tây', emojis: ['🍓', '🧁', '🍨', '🩷'], bannerTone: 'from-rose-100 to-pink-100 text-rose-900 border-rose-300' },
  { id: 'starlight', name: 'Bụi Sao Ngân Hà', emojis: ['⭐', '✨', '🌟', '💫'], bannerTone: 'from-amber-100 to-yellow-100 text-amber-950 border-amber-300' },
  { id: 'hearts', name: 'Bong Bóng Trái Tim Hồng', emojis: ['💖', '💗', '💕', '🎀'], bannerTone: 'from-fuchsia-100 to-pink-100 text-fuchsia-950 border-fuchsia-300' },
  { id: 'candy', name: 'Cơn Mưa Kẹo Cầu Vồng', emojis: ['🍬', '🍭', '🌈', '✨'], bannerTone: 'from-sky-100 to-pink-100 text-indigo-950 border-sky-300' },
  { id: 'butterfly', name: 'Đàn Bướm Cổ Tích Rạng Rỡ', emojis: ['🦋', '🌸', '✨', '🌷'], bannerTone: 'from-emerald-100 to-teal-100 text-emerald-950 border-emerald-300' },
  { id: 'moonlight', name: 'Ánh Trăng Pha Lê Lung Linh', emojis: ['🌙', '💫', '🔮', '✨'], bannerTone: 'from-indigo-100 to-purple-100 text-indigo-950 border-indigo-300' },
  { id: 'ribbon', name: 'Nơ Ruy-Băng Lụa Bay Bổng', emojis: ['🎀', '💕', '🌸', '✨'], bannerTone: 'from-rose-100 to-purple-100 text-purple-950 border-pink-300' },
  { id: 'honey', name: 'Giọt Mật Ong Nắng Ấm', emojis: ['🍯', '🌼', '💛', '✨'], bannerTone: 'from-yellow-100 to-amber-100 text-amber-950 border-amber-300' },
  { id: 'dream', name: 'Bụi Kim Tuyến Giấc Mơ', emojis: ['💎', '🪻', '✨', '🌟'], bannerTone: 'from-violet-100 to-pink-100 text-violet-950 border-violet-300' },
];

const SWEET_BURST_VECTORS = [
  { dx: -92, dy: -74, rot: -28, delay: 0 },
  { dx: -44, dy: -102, rot: 18, delay: 40 },
  { dx: 0, dy: -112, rot: -12, delay: 20 },
  { dx: 48, dy: -98, rot: 26, delay: 60 },
  { dx: 96, dy: -70, rot: 34, delay: 30 },
  { dx: -106, dy: -12, rot: -35, delay: 75 },
  { dx: 108, dy: -10, rot: 32, delay: 50 },
  { dx: -82, dy: 52, rot: -22, delay: 90 },
  { dx: 82, dy: 54, rot: 22, delay: 80 },
  { dx: -36, dy: 82, rot: -16, delay: 110 },
  { dx: 38, dy: 82, rot: 16, delay: 95 },
  { dx: 0, dy: -56, rot: 0, delay: 15 },
];

const RARITY_ODDS_LABEL: Record<WildEncounter['rarity'], string> = {
  Thường: '60%',
  Hiếm: '25%',
  'Sử Thi': '12%',
  'Huyền Thoại': '3%',
};

function getInitialTab(locationId?: string): PokemonHubTab {
  if (locationId === 'bach-khoa-pokemon') return 'pokedex';
  if (locationId === 'kho-pokeball-pokemon') return 'balls';
  if (locationId === 'so-tay-pokemon') return 'notebook';
  if (locationId === 'dao-pokemon' || (locationId && locationId.startsWith('hoang-da-'))) {
    return 'wild';
  }
  return 'ultimate';
}

function getInitialHabitatId(locationId?: string): string {
  if (locationId === 'dao-pokemon') return 'hoang-da-dao-huyen-ao';
  if (locationId && WILD_HABITATS_BY_ID[locationId]) return locationId;
  return WILD_POKEMON_HABITATS[0].id;
}

function computeTimingQualityFromStart(startMs: number): {
  ringScale: number;
  quality: TimingQuality;
} {
  const cycle = ((performance.now() - startMs) % 1900) / 1900;
  const ringScale = 1 - cycle * 0.72;
  const quality: TimingQuality =
    ringScale <= 0.48 ? 'perfect' : ringScale <= 0.72 ? 'great' : 'normal';
  return { ringScale, quality };
}

export const PokemonWorldHubView: React.FC<PokemonWorldHubViewProps> = ({
  initialLocationId,
  standaloneOnly,
  onBack,
}) => {
  const { entertainment, updateEntertainment, rewardActivity, pushToast } = useBakery();

  const [activeTab, setActiveTab] = useState<PokemonHubTab>(() =>
    standaloneOnly || getInitialTab(initialLocationId)
  );
  const [activeHabitatId, setActiveHabitatId] = useState<string>(() =>
    getInitialHabitatId(initialLocationId)
  );
  const [nameMap, setNameMap] = useState<Record<number, string>>({});

  useEffect(() => {
    setActiveTab(standaloneOnly || getInitialTab(initialLocationId));
    if (initialLocationId === 'dao-pokemon') {
      setActiveHabitatId('hoang-da-dao-huyen-ao');
    } else if (initialLocationId && WILD_HABITATS_BY_ID[initialLocationId]) {
      setActiveHabitatId(initialLocationId);
    }
  }, [initialLocationId, standaloneOnly]);

  useEffect(() => {
    let mounted = true;
    void loadOfficialPokemonNames().then((map) => {
      if (mounted && Object.keys(map).length > 0) setNameMap(map);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const catalog: PokemonEntry[] = useMemo(() => {
    if (Object.keys(nameMap).length === 0) return BASE_POKEMON_1025;
    return BASE_POKEMON_1025.map((p) => ({
      ...p,
      name: nameMap[p.id] || p.name,
    }));
  }, [nameMap]);

  const ownedSet = useMemo(
    () => new Set(entertainment.ownedPokemonIds || []),
    [entertainment.ownedPokemonIds]
  );

  const pokeballBag: Record<string, number> = useMemo(
    () => ({ ...DEFAULT_POKEBALL_BAG, ...(entertainment.pokeballBag || {}) }),
    [entertainment.pokeballBag]
  );

  const totalBallCount = useMemo(
    () => Object.values(pokeballBag).reduce((sum, q) => sum + (Number(q) || 0), 0),
    [pokeballBag]
  );

  const notebookEntries: PokemonNotebookEntry[] = useMemo(
    () => entertainment.pokemonNotebook || [],
    [entertainment.pokemonNotebook]
  );

  const habitat = WILD_HABITATS_BY_ID[activeHabitatId] || WILD_POKEMON_HABITATS[0];

  // =========================================================================
  // TAB 1: WILD CATCHING ARENA STATE (ZERO 60FPS REACT RE-RENDERS)
  // =========================================================================
  const [encounter, setEncounter] = useState<WildEncounter>(() =>
    pickWildEncounter(getInitialHabitatId(initialLocationId), BASE_POKEMON_1025)
  );
  const [encounterSeq, setEncounterSeq] = useState(1);
  const [phase, setPhase] = useState<CatchPhase>('ENCOUNTER');
  const [selectedBallId, setSelectedBallId] = useState<string>('poke-ball');
  const [selectedDetailBall, setSelectedDetailBall] = useState<PokeballDef | null>(null);
  const [turnCount, setTurnCount] = useState(0);
  const [hasBerry, setHasBerry] = useState(false);
  const [wobbleStep, setWobbleStep] = useState(0);
  const [lastCatchResultText, setLastCatchResultText] = useState<string>('');
  const [lastCapturedNoteId, setLastCapturedNoteId] = useState<string | null>(null);
  const [encounterLiveDetails, setEncounterLiveDetails] = useState<PokemonLiveDetails | null>(null);
  const [activeSweetEffect, setActiveSweetEffect] = useState<SweetCatchEffect | null>(null);
  const [timingQuality, setTimingQuality] = useState<TimingQuality>('great');

  const arenaStageRef = useRef<HTMLDivElement | null>(null);
  const ringStartRef = useRef<number>(performance.now());
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const spawnNewEncounter = useCallback(
    (targetHabitatId: string = activeHabitatId) => {
      clearTimers();
      const next = pickWildEncounter(targetHabitatId, catalog);
      ringStartRef.current = performance.now();
      setEncounter(next);
      setEncounterSeq((s) => s + 1);
      setPhase('ENCOUNTER');
      setTurnCount(0);
      setHasBerry(false);
      setWobbleStep(0);
      setLastCatchResultText('');
      setLastCapturedNoteId(null);
      setActiveSweetEffect(null);
    },
    [activeHabitatId, catalog, clearTimers]
  );

  useEffect(() => {
    if (nameMap[encounter.entry.id] && encounter.entry.name !== nameMap[encounter.entry.id]) {
      setEncounter((prev) => ({
        ...prev,
        entry: { ...prev.entry, name: nameMap[prev.entry.id] },
      }));
    }
  }, [nameMap, encounter.entry.id, encounter.entry.name]);

  useEffect(() => {
    let mounted = true;
    setEncounterLiveDetails(null);
    void loadPokemonLiveDetails(encounter.entry.id).then((details) => {
      if (mounted && details) setEncounterLiveDetails(details);
    });
    return () => {
      mounted = false;
    };
  }, [encounter.entry.id]);

  // Lightweight 200ms threshold checker (at most 3-4 tiny state flips per cycle instead of 60fps!)
  useEffect(() => {
    if (activeTab !== 'wild' || phase !== 'ENCOUNTER') return;
    ringStartRef.current = performance.now();
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const { quality } = computeTimingQualityFromStart(ringStartRef.current);
      setTimingQuality((prev) => (prev === quality ? prev : quality));
    }, 200);
    return () => window.clearInterval(id);
  }, [activeTab, phase, encounterSeq]);

  useEffect(() => {
    if ((pokeballBag[selectedBallId] || 0) > 0) return;
    const firstAvailable = POKEBALL_CATALOG.find((b) => (pokeballBag[b.id] || 0) > 0);
    if (firstAvailable) setSelectedBallId(firstAvailable.id);
  }, [pokeballBag, selectedBallId]);

  const selectedBall: PokeballDef =
    POKEBALLS_BY_ID[selectedBallId] || POKEBALL_CATALOG[0];
  const selectedBallQty = pokeballBag[selectedBall.id] || 0;

  const isAlreadyOwned = ownedSet.has(encounter.entry.id);

  // Memoize catch probabilities for all 29 balls only when encounter/turn/berry/quality changes
  const ballCatchPreviewMap = useMemo(() => {
    const out: Record<string, ReturnType<typeof computeCatchProbability>> = {};
    for (const ball of POKEBALL_CATALOG) {
      out[ball.id] = computeCatchProbability({
        ball,
        encounter,
        habitatId: habitat.id,
        turnCount,
        hasBerry,
        isAlreadyOwned,
        timingQuality,
      });
    }
    return out;
  }, [encounter, habitat.id, turnCount, hasBerry, isAlreadyOwned, timingQuality]);

  const selectedCatchPreview = ballCatchPreviewMap[selectedBall.id];

  const handleFeedBerry = () => {
    if (phase !== 'ENCOUNTER' || hasBerry) return;
    setHasBerry(true);
    bakeryAudio.playChime(987.77);
    pushToast(`🍓 Đã cho ${encounter.entry.name} ăn Quả Mọng! Tỉ lệ bắt tăng ×1.45.`, 'success');
  };

  const handleThrowPokeball = () => {
    if (phase !== 'ENCOUNTER') return;
    if (selectedBallQty <= 0) {
      pushToast(`Bạn đã hết ${selectedBall.name}! Vào Kho Pokéball để nhận thêm nhé.`, 'info');
      return;
    }

    const { quality: lockedQuality } = computeTimingQualityFromStart(ringStartRef.current);
    const { probability } = computeCatchProbability({
      ball: selectedBall,
      encounter,
      habitatId: habitat.id,
      turnCount,
      hasBerry,
      isAlreadyOwned,
      timingQuality: lockedQuality,
    });

    updateEntertainment((prev) => {
      const prevBag = { ...DEFAULT_POKEBALL_BAG, ...(prev.pokeballBag || {}) };
      const curCount = Math.max(0, prevBag[selectedBall.id] || 0);
      return {
        ...prev,
        pokeballBag: {
          ...prevBag,
          [selectedBall.id]: Math.max(0, curCount - 1),
        },
      };
    });

    clearTimers();
    setPhase('THROWING');
    setWobbleStep(0);
    setActiveSweetEffect(null);
    bakeryAudio.playChime(659.25);

    const willCatch = selectedBall.guaranteed || Math.random() < probability;
    const totalShakes = willCatch ? 3 : 1 + Math.floor(Math.random() * 2);

    const t1 = window.setTimeout(() => {
      setPhase('WOBBLING');
      setWobbleStep(1);
      bakeryAudio.playChime(523.25);
    }, 580);
    timersRef.current.push(t1);

    for (let s = 2; s <= totalShakes; s += 1) {
      const tShake = window.setTimeout(() => {
        setWobbleStep(s);
        bakeryAudio.playChime(523.25 + s * 65);
      }, 580 + (s - 1) * 640);
      timersRef.current.push(tShake);
    }

    const resolveAt = 580 + totalShakes * 640 + 320;
    const tResolve = window.setTimeout(() => {
      if (willCatch) {
        setPhase('CAUGHT');
        bakeryAudio.playBakeryBell('mission');

        const randomSweet =
          CATCH_SWEET_EFFECTS[Math.floor(Math.random() * CATCH_SWEET_EFFECTS.length)];
        setActiveSweetEffect(randomSweet);

        if (arenaStageRef.current) {
          const rect = arenaStageRef.current.getBoundingClientRect();
          triggerClickSparkleAt(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            'gold'
          );
        }

        const noteEntry = createNotebookEntryFromCatch({
          entry: encounter.entry,
          ball: selectedBall,
          habitat,
          level: encounter.level,
          shiny: encounter.shiny,
          types:
            encounterLiveDetails && encounterLiveDetails.types.length > 0
              ? encounterLiveDetails.types
              : encounter.entry.types,
          heightM: encounterLiveDetails?.heightM,
          weightKg: encounterLiveDetails?.weightKg,
          stats: encounterLiveDetails?.stats,
        });

        const bonusDropPool = POKEBALL_CATALOG.filter(
          (b) => b.id !== 'master-ball' && b.rarity !== 'Huyền Thoại'
        );
        const bonusBall =
          Math.random() < 0.55
            ? bonusDropPool[Math.floor(Math.random() * bonusDropPool.length)]
            : null;

        updateEntertainment((prev) => {
          const prevOwned = prev.ownedPokemonIds || [];
          const nextOwned = prevOwned.includes(encounter.entry.id)
            ? prevOwned
            : [...prevOwned, encounter.entry.id];
          const prevNotes = prev.pokemonNotebook || [];
          const prevBag = { ...DEFAULT_POKEBALL_BAG, ...(prev.pokeballBag || {}) };
          if (bonusBall) {
            prevBag[bonusBall.id] = (prevBag[bonusBall.id] || 0) + 1;
          }
          return {
            ...prev,
            ownedPokemonIds: nextOwned,
            pokemonNotebook: [noteEntry, ...prevNotes].slice(0, 300),
            pokemonWildCatchesTotal: (prev.pokemonWildCatchesTotal || 0) + 1,
            pokeballBag: prevBag,
          };
        });

        setLastCapturedNoteId(noteEntry.id);
        const qualityTag =
          lockedQuality === 'perfect'
            ? 'Ném Tâm Vòng Hoàn Hảo! '
            : lockedQuality === 'great'
              ? 'Cú Ném Tuyệt Đẹp! '
              : '';
        setLastCatchResultText(
          `${qualityTag}Thu phục ${encounter.shiny ? '✨ Shiny ' : ''}${encounter.entry.name} (Lv.${encounter.level} · ${encounter.rarity}) vào Pokédex & Sổ Tay!${
            bonusBall ? ` Rơi thêm +1 ${bonusBall.name}!` : ''
          }`
        );

        const baseRewardCoins = selectedBall.doubleReward ? 760 : 420;
        const baseRewardExp = selectedBall.doubleReward ? 58 : 32;
        rewardActivity({
          locationId: habitat.id,
          coins: baseRewardCoins,
          exp: baseRewardExp,
          toastText: `${randomSweet.emojis[0]} Bắt thành công ${encounter.entry.name} (${randomSweet.name})!`,
        });
      } else {
        setPhase('ESCAPED');
        setTurnCount((c) => c + 1);
        bakeryAudio.playChime(311.13);
        setLastCatchResultText(
          `${encounter.entry.name} bật nắp ${selectedBall.name} thoát ra! Cho ăn Quả Mọng hoặc đổi Pokéball hợp hệ để tăng tỉ lệ bắt nhé.`
        );
      }
    }, resolveAt);
    timersRef.current.push(tResolve);
  };

  // =========================================================================
  // TAB 2: POKEBALL WAREHOUSE STATE
  // =========================================================================
  const [ballSearch, setBallSearch] = useState('');
  const [ballRarityFilter, setBallRarityFilter] = useState<string>('all');
  const [ballPayCurrency, setBallPayCurrency] = useState<ShopPayKind>('dream');

  const todayKey = getLocalDateKey();
  const canClaimDailySupply = entertainment.pokemonWildDailyFreeClaimDate !== todayKey;

  const handleClaimDailyBallSupply = () => {
    if (!canClaimDailySupply) {
      pushToast('Hôm nay bạn đã nhận Gói Tiếp Tế Pokéball rồi! Quay lại sau 00:00 nhé.', 'info');
      return;
    }
    updateEntertainment((prev) => {
      const nextBag = { ...DEFAULT_POKEBALL_BAG, ...(prev.pokeballBag || {}) };
      nextBag['poke-ball'] = (nextBag['poke-ball'] || 0) + 10;
      nextBag['great-ball'] = (nextBag['great-ball'] || 0) + 5;
      nextBag['ultra-ball'] = (nextBag['ultra-ball'] || 0) + 3;
      nextBag['quick-ball'] = (nextBag['quick-ball'] || 0) + 2;
      nextBag['love-ball'] = (nextBag['love-ball'] || 0) + 2;
      nextBag['dream-ball'] = (nextBag['dream-ball'] || 0) + 2;
      nextBag['master-ball'] = (nextBag['master-ball'] || 0) + 1;
      return {
        ...prev,
        pokeballBag: nextBag,
        pokemonWildDailyFreeClaimDate: todayKey,
      };
    });
    rewardActivity({
      locationId: 'pokemon-world',
      coins: 400,
      exp: 390,
      toastText:
        '🎁 Đã nhận Gói Tiếp Tế Pokéball: +10 Poké, +5 Great, +3 Ultra, +6 Bóng Đặc Biệt & +1 Master Ball!',
    });
  };

  const handleBuyPokeballPack = (ball: PokeballDef) => {
    const cost = ball.price;
    const activeDreamTier = entertainment.activeKonpeitoTier || 'A';
    const activeCandyTier = entertainment.activeCandyTier || 'F';
    const activeStarTier = entertainment.activeStarTier || 'F';

    let paidOk = false;
    updateEntertainment((prev) => {
      if (ballPayCurrency === 'dream') {
        const bal =
          activeDreamTier === 'A'
            ? prev.coins
            : prev.dreamBalances?.[activeDreamTier] ?? 0;
        if (bal < cost) return prev;
        paidOk = true;
        const nextBag = { ...DEFAULT_POKEBALL_BAG, ...(prev.pokeballBag || {}) };
        nextBag[ball.id] = (nextBag[ball.id] || 0) + ball.packSize;
        if (activeDreamTier === 'A') {
          return { ...prev, coins: bal - cost, pokeballBag: nextBag };
        }
        return {
          ...prev,
          dreamBalances: { ...(prev.dreamBalances || {}), [activeDreamTier]: bal - cost },
          pokeballBag: nextBag,
        };
      }

      if (ballPayCurrency === 'candy') {
        const bal = prev.candyBalances?.[activeCandyTier] ?? 0;
        if (bal < cost) return prev;
        paidOk = true;
        const nextBag = { ...DEFAULT_POKEBALL_BAG, ...(prev.pokeballBag || {}) };
        nextBag[ball.id] = (nextBag[ball.id] || 0) + ball.packSize;
        return {
          ...prev,
          candyBalances: { ...(prev.candyBalances || {}), [activeCandyTier]: bal - cost },
          pokeballBag: nextBag,
        };
      }

      const bal = prev.starBalances?.[activeStarTier] ?? 0;
      if (bal < cost) return prev;
      paidOk = true;
      const nextBag = { ...DEFAULT_POKEBALL_BAG, ...(prev.pokeballBag || {}) };
      nextBag[ball.id] = (nextBag[ball.id] || 0) + ball.packSize;
      return {
        ...prev,
        starBalances: { ...(prev.starBalances || {}), [activeStarTier]: bal - cost },
        pokeballBag: nextBag,
      };
    });

    if (!paidOk) {
      pushToast(
        `Chưa đủ ${cost.toLocaleString('vi-VN')} ${
          ballPayCurrency === 'dream' ? 'Dream' : ballPayCurrency === 'candy' ? 'Candy' : 'Star'
        } ở bậc đang chọn để mua gói ${ball.name}!`,
        'info'
      );
      return;
    }

    rewardActivity({
      locationId: 'pokemon-world',
      coins: 380,
      exp: 380,
      toastText: `Đã nhập kho +${ball.packSize} ${ball.name}! 🔴`,
    });
  };

  const filteredBalls = useMemo(() => {
    const q = ballSearch.trim().toLowerCase();
    return POKEBALL_CATALOG.filter((b) => {
      if (ballRarityFilter !== 'all' && b.rarity !== ballRarityFilter) return false;
      if (q) {
        return (
          b.name.toLowerCase().includes(q) ||
          b.enName.toLowerCase().includes(q) ||
          b.bonusText.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [ballSearch, ballRarityFilter]);

  // =========================================================================
  // TAB 3: DETAILED POKEMON NOTEBOOK STATE
  // =========================================================================
  const [notebookQuery, setNotebookQuery] = useState('');
  const [notebookFilter, setNotebookFilter] = useState<'all' | 'fav' | 'shiny'>('all');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [editNickname, setEditNickname] = useState('');
  const [editTrainerNote, setEditTrainerNote] = useState('');
  const [confirmReleaseId, setConfirmReleaseId] = useState<string | null>(null);

  const filteredNotebook = useMemo(() => {
    const q = notebookQuery.trim().toLowerCase();
    return notebookEntries.filter((n) => {
      if (notebookFilter === 'fav' && !n.favorite) return false;
      if (notebookFilter === 'shiny' && !n.shiny) return false;
      if (q) {
        return (
          n.name.toLowerCase().includes(q) ||
          (n.nickname || '').toLowerCase().includes(q) ||
          n.caughtLocationName.toLowerCase().includes(q) ||
          String(n.pokemonId).includes(q)
        );
      }
      return true;
    });
  }, [notebookEntries, notebookQuery, notebookFilter]);

  const activeNote = useMemo(() => {
    if (selectedNoteId) {
      const found = notebookEntries.find((n) => n.id === selectedNoteId);
      if (found) return found;
    }
    return filteredNotebook[0] || notebookEntries[0] || null;
  }, [selectedNoteId, notebookEntries, filteredNotebook]);

  useEffect(() => {
    if (activeNote) {
      setEditNickname(activeNote.nickname || '');
      setEditTrainerNote(activeNote.trainerNote || '');
      setConfirmReleaseId(null);
    }
  }, [activeNote?.id]);

  useEffect(() => {
    if (activeTab !== 'notebook' || !activeNote) return;
    if (activeNote.stats && activeNote.stats.length > 0) return;
    let mounted = true;
    void loadPokemonLiveDetails(activeNote.pokemonId).then((details) => {
      if (!mounted || !details) return;
      updateEntertainment((prev) => ({
        ...prev,
        pokemonNotebook: (prev.pokemonNotebook || []).map((item) =>
          item.id === activeNote.id
            ? {
                ...item,
                types: details.types.length > 0 ? details.types : item.types,
                heightM: details.heightM,
                weightKg: details.weightKg,
                stats: details.stats,
              }
            : item
        ),
      }));
    });
    return () => {
      mounted = false;
    };
  }, [activeTab, activeNote?.id, activeNote?.pokemonId, activeNote?.stats, updateEntertainment]);

  const handleSaveNoteDetails = () => {
    if (!activeNote) return;
    updateEntertainment((prev) => ({
      ...prev,
      pokemonNotebook: (prev.pokemonNotebook || []).map((item) =>
        item.id === activeNote.id
          ? {
              ...item,
              nickname: editNickname.trim() || undefined,
              trainerNote: editTrainerNote.trim(),
            }
          : item
      ),
    }));
    rewardActivity({
      locationId: 'pokemon-world',
      coins: 380,
      exp: 380,
      toastText: 'Đã lưu biệt danh & ghi chú vào Sổ Tay Pokemon! 📓',
    });
  };

  const handleToggleNoteFav = (noteId: string) => {
    updateEntertainment((prev) => ({
      ...prev,
      pokemonNotebook: (prev.pokemonNotebook || []).map((item) =>
        item.id === noteId ? { ...item, favorite: !item.favorite } : item
      ),
    }));
  };

  const handleRaiseFriendship = (noteId: string) => {
    updateEntertainment((prev) => ({
      ...prev,
      pokemonNotebook: (prev.pokemonNotebook || []).map((item) =>
        item.id === noteId
          ? { ...item, friendship: Math.min(255, (item.friendship || 70) + 20) }
          : item
      ),
    }));
    rewardActivity({
      locationId: 'pokemon-world',
      coins: 380,
      exp: 385,
      toastText: '🧁 Đã cho ăn bánh PokéPuff! Điểm thân mật +20.',
    });
  };

  const handleImportOwnedToNotebook = () => {
    const existingIds = new Set(notebookEntries.map((n) => n.pokemonId));
    const missingOwned = (entertainment.ownedPokemonIds || []).filter((id) => !existingIds.has(id));
    if (missingOwned.length === 0) {
      pushToast('Tất cả Pokémon đã sở hữu trong Pokédex đều đã có hồ sơ trong Sổ Tay rồi!', 'info');
      return;
    }
    const toAdd = missingOwned.slice(0, 12).map((pokeId) => {
      const entry = catalog.find((p) => p.id === pokeId) || BASE_POKEMON_1025[pokeId - 1];
      return createNotebookEntryFromCatch({
        entry,
        ball: POKEBALLS_BY_ID['poke-ball'],
        habitat: WILD_POKEMON_HABITATS[0],
        level: 15,
        shiny: false,
      });
    });
    updateEntertainment((prev) => ({
      ...prev,
      pokemonNotebook: [...toAdd, ...(prev.pokemonNotebook || [])].slice(0, 300),
    }));
    bakeryAudio.playChime(1046.5);
    pushToast(`📓 Đã đồng bộ ${toAdd.length} Pokémon từ Pokédex vào Sổ Tay!`, 'success');
  };

  const handleReleaseNoteEntry = (noteId: string) => {
    updateEntertainment((prev) => ({
      ...prev,
      pokemonNotebook: (prev.pokemonNotebook || []).filter((item) => item.id !== noteId),
    }));
    setConfirmReleaseId(null);
    setSelectedNoteId(null);
    pushToast('Đã thả bé Pokémon trở về thiên nhiên hoang dã. 🌿', 'info');
  };

  const isDarkHabitat =
    habitat.id === 'hoang-da-rung-anh-trang' ||
    habitat.id === 'hoang-da-hang-pha-le-unova' ||
    habitat.id === 'hoang-da-dam-lay-ma-am' ||
    habitat.id === 'hoang-da-dao-huyen-ao';

  const encounterTypes =
    encounterLiveDetails && encounterLiveDetails.types.length > 0
      ? encounterLiveDetails.types
      : encounter.entry.types;

  const activeDreamBal =
    (entertainment.activeKonpeitoTier || 'A') === 'A'
      ? entertainment.coins
      : entertainment.dreamBalances?.[entertainment.activeKonpeitoTier || 'A'] ?? 0;
  const activeCandyBal =
    entertainment.candyBalances?.[entertainment.activeCandyTier || 'F'] ?? 0;
  const activeStarBal =
    entertainment.starBalances?.[entertainment.activeStarTier || 'F'] ?? 0;

  const catchPct = Math.round(selectedCatchPreview.probability * 100);
  const shinyPct = Math.round(habitat.shinyRate * 100);
  const isMythicIsland = habitat.id === 'hoang-da-dao-huyen-ao';

  return (
    <div className="space-y-5 pb-16">
      {/* Header & Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
          </button>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-balance">
            {standaloneOnly === 'wild'
              ? `🌿 18 Vùng Hoang Dã Săn Bắt · ${habitat.emoji} ${habitat.name}`
              : standaloneOnly === 'balls'
                ? '🔴 Kho Chứa 29 Loại Pokéball Chính Thống'
                : standaloneOnly === 'notebook'
                  ? '📓 Sổ Tay Huấn Luyện Viên Pokémon'
                  : activeTab === 'ultimate'
                    ? '⚡ Siêu Trung Tâm Pokémon · Thế Giới Mở (785 Minigame · 25 Nhóm)'
                    : activeTab === 'wild'
                      ? `⚡ Siêu Trung Tâm Pokémon · ${habitat.emoji} ${habitat.name}`
                      : activeTab === 'balls'
                        ? '⚡ Siêu Trung Tâm Pokémon · Kho 29 Pokéball'
                        : activeTab === 'notebook'
                          ? '⚡ Siêu Trung Tâm Pokémon · Sổ Tay Huấn Luyện'
                          : '⚡ Siêu Trung Tâm Pokémon · Bách Khoa 1.025 Loài'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--tbgm-muted)] mt-1">
            <span>
              Siêu Trung Tâm: <strong className="font-mono-num text-[var(--tbgm-text)]">750+ Minigame (785) · 25 Nhóm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Đã bắt: <strong className="font-mono-num text-[var(--tbgm-text)]">{ownedSet.size}/1.025</strong> loài
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Kho Pokéball: <strong className="font-mono-num text-[var(--tbgm-text)]">{totalBallCount}</strong> quả
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Sổ Tay: <strong className="font-mono-num text-[var(--tbgm-text)]">{notebookEntries.length}</strong> hồ sơ
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          aria-label="Đóng Siêu Trung Tâm Pokémon"
          className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Unified 5-in-1 Segmented Mode Tabs (only shown in Siêu Trung Tâm Pokémon) */}
      {!standaloneOnly && (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-white/75 dark:bg-black/30 border border-[var(--tbgm-border)]">
        <button
          type="button"
          onClick={() => setActiveTab('ultimate')}
          className={`h-10 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1.5 min-w-0 overflow-hidden cursor-pointer transition-colors col-span-2 sm:col-span-1 ${
            activeTab === 'ultimate'
              ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 text-white shadow-xs'
              : 'text-[var(--tbgm-text)] hover:bg-rose-50/80 dark:hover:bg-white/10'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">Siêu Trung Tâm (750+)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wild')}
          className={`h-10 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 min-w-0 overflow-hidden cursor-pointer transition-colors ${
            activeTab === 'wild'
              ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
              : 'text-[var(--tbgm-text)] hover:bg-rose-50/80 dark:hover:bg-white/10'
          }`}
        >
          <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">18 Vùng Hoang Dã</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('balls')}
          className={`h-10 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 min-w-0 overflow-hidden cursor-pointer transition-colors ${
            activeTab === 'balls'
              ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
              : 'text-[var(--tbgm-text)] hover:bg-rose-50/80 dark:hover:bg-white/10'
          }`}
        >
          <Backpack className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">Kho Pokéball ({totalBallCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('notebook')}
          className={`h-10 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 min-w-0 overflow-hidden cursor-pointer transition-colors ${
            activeTab === 'notebook'
              ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
              : 'text-[var(--tbgm-text)] hover:bg-rose-50/80 dark:hover:bg-white/10'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">Sổ Tay ({notebookEntries.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pokedex')}
          className={`h-10 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 min-w-0 overflow-hidden cursor-pointer transition-colors ${
            activeTab === 'pokedex'
              ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
              : 'text-[var(--tbgm-text)] hover:bg-rose-50/80 dark:hover:bg-white/10'
          }`}
        >
          <Library className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">Bách Khoa ({ownedSet.size}/1.025)</span>
        </button>
      </div>
      )}

      {/* =================================================================== */}
      {/* TAB 0: ULTIMATE OPEN WORLD ADVENTURE SYSTEM (785 MINIGAMES)         */}
      {/* =================================================================== */}
      {activeTab === 'ultimate' && (
        <Suspense
          fallback={
            <div className="py-6">
              <MagicOvenLoader
                variant="compact"
                message="Đang mở Siêu Trung Tâm Pokémon (750+ Minigame · 25 Nhóm)..."
              />
            </div>
          }
        >
          <PokemonUltimateAdventurePanel />
        </Suspense>
      )}

      {/* =================================================================== */}
      {/* TAB 1: 18 WILD CATCHING LOCATIONS                                   */}
      {/* =================================================================== */}
      {activeTab === 'wild' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: 18 Wild Habitats List */}
          <aside className="lg:col-span-4 bakery-card rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[var(--tbgm-primary)]" />
                <span>Chọn 1 Trong 18 Vùng Hoang Dã</span>
              </h2>
              <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">18 khu</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 max-h-[560px] overflow-y-auto pr-1">
              {WILD_POKEMON_HABITATS.map((h, idx) => {
                const isActive = h.id === habitat.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setActiveHabitatId(h.id);
                      spawnNewEncounter(h.id);
                    }}
                    className={`tbgm-perf-grid-card w-full text-left px-3 py-2.5 rounded-2xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                      isActive
                        ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/50 shadow-xs'
                        : 'border-[var(--tbgm-border)] bg-white/65 dark:bg-black/20 hover:border-rose-300'
                    }`}
                  >
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{ backgroundColor: h.accentColor }}
                    >
                      {h.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">
                        {String(idx + 1).padStart(2, '0')}. {h.name}
                      </div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                        {h.regionLabel} · Shiny {Math.round(h.shinyRate * 100)}%
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right: Interactive Catching Arena */}
          <div className="lg:col-span-8 space-y-4">
            <div
              ref={arenaStageRef}
              className={`rounded-3xl border border-[var(--tbgm-border)] bg-gradient-to-br ${habitat.arenaGradient} p-5 sm:p-6 relative overflow-hidden ${
                isDarkHabitat ? 'tbgm-permanent-white text-white' : 'tbgm-permanent-black text-slate-900'
              }`}
            >
              {/* Top HUD inside Arena */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-current/15">
                <div className="space-y-1">
                  <div className="text-xs font-bold opacity-90">
                    {habitat.emoji} {habitat.name} · {habitat.regionLabel}
                  </div>
                  <div className="text-xs opacity-80">{habitat.description}</div>
                  {/* Habitat Rarity & Shiny Odds */}
                  <div className="text-[11px] font-mono-num opacity-85">
                    {isMythicIsland
                      ? `Độ hiếm vùng: Huyền Thoại 45% · Sử Thi 55% · Shiny ${shinyPct}%`
                      : `Độ hiếm vùng: Thường 60% · Hiếm 25% · Sử Thi 12% · Huyền Thoại 3% · Shiny ${shinyPct}%`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => spawnNewEncounter(habitat.id)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border ${
                    isDarkHabitat
                      ? 'bg-white/15 border-white/25 text-white hover:bg-white/25'
                      : 'bg-white/85 border-slate-300 text-slate-900 hover:bg-white'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Tìm Pokémon Khác</span>
                </button>
              </div>

              {/* Encounter Info + Stage */}
              <div className="py-6 flex flex-col items-center justify-center gap-4 min-h-[340px] relative">
                {/* Wild Pokemon Info Strip */}
                <div className="text-center space-y-1 relative z-10">
                  <div className="flex items-center justify-center gap-2 flex-wrap text-xs font-mono-num">
                    <span className="font-bold">
                      #{String(encounter.entry.id).padStart(4, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold">Lv.{encounter.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold">
                      Độ hiếm: {encounter.rarity} ({isMythicIsland ? (encounter.rarity === 'Huyền Thoại' ? '45%' : '55%') : RARITY_ODDS_LABEL[encounter.rarity]})
                    </span>
                    {encounter.shiny && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-extrabold text-amber-400 inline-flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> Shiny ({shinyPct}%)
                        </span>
                      </>
                    )}
                    {isAlreadyOwned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold opacity-85">✓ Đã có Pokédex</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl">
                    {encounter.entry.name}
                  </h2>
                  <div className="text-xs font-semibold opacity-85">
                    {encounterTypes
                      .map(
                        (t) =>
                          `${POKEMON_TYPE_LABELS_VI[t]?.emoji || '⭐'} ${t} (${POKEMON_TYPE_LABELS_VI[t]?.vi || t})`
                      )
                      .join(' · ')}
                  </div>
                </div>

                {/* Central Target Stage */}
                <div className="relative w-52 h-52 flex items-center justify-center">
                  {/* Random Cute & Sweet Burst Particles when CAUGHT */}
                  {phase === 'CAUGHT' && activeSweetEffect && (
                    <div className="absolute inset-0 pointer-events-none z-30">
                      {SWEET_BURST_VECTORS.map((vec, i) => (
                        <span
                          key={`${encounterSeq}-${i}`}
                          className="tbgm-poke-sweet-burst absolute left-1/2 top-1/2 text-2xl select-none"
                          style={
                            {
                              '--poke-dx': `${vec.dx}px`,
                              '--poke-dy': `${vec.dy}px`,
                              '--poke-rot': `${vec.rot}deg`,
                              animationDelay: `${vec.delay}ms`,
                            } as React.CSSProperties
                          }
                        >
                          {activeSweetEffect.emojis[i % activeSweetEffect.emojis.length]}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* GPU-animated shrinking timing ring (0 React re-renders!) */}
                  {phase === 'ENCOUNTER' && (
                    <>
                      <div
                        className={`absolute inset-2 rounded-full border-2 border-dashed ${
                          isDarkHabitat ? 'border-white/35' : 'border-slate-800/25'
                        }`}
                      />
                      <div
                        key={encounterSeq}
                        className="tbgm-poke-ring-shrink absolute inset-2 rounded-full border-4 pointer-events-none"
                      />
                    </>
                  )}

                  {(phase === 'ENCOUNTER' || phase === 'ESCAPED') && (
                    <div className="tbgm-poke-float relative z-10 flex flex-col items-center">
                      <PokemonAvatar
                        id={encounter.entry.id}
                        name={encounter.entry.name}
                        shiny={encounter.shiny}
                        fallbackEmoji={
                          POKEMON_TYPE_LABELS_VI[encounterTypes[0]]?.emoji || '⚡'
                        }
                        className="w-40 h-40 sm:w-44 sm:h-44 drop-shadow-md"
                        eager
                      />
                    </div>
                  )}

                  {phase === 'THROWING' && (
                    <div className="tbgm-pokeball-throw relative z-20 flex flex-col items-center">
                      <PokeballSvg ballId={selectedBall.id} size={76} />
                    </div>
                  )}

                  {phase === 'WOBBLING' && (
                    <div className="flex flex-col items-center gap-2 relative z-20">
                      <div className="tbgm-pokeball-wobble">
                        <PokeballSvg ballId={selectedBall.id} size={80} />
                      </div>
                      <div className="text-xs font-bold font-mono-num">
                        Lắc lần {wobbleStep}/3...
                      </div>
                    </div>
                  )}

                  {phase === 'CAUGHT' && (
                    <div className="flex flex-col items-center gap-2 relative z-20">
                      <div className="relative">
                        <PokemonAvatar
                          id={encounter.entry.id}
                          name={encounter.entry.name}
                          shiny={encounter.shiny}
                          fallbackEmoji="✨"
                          className="w-36 h-36 drop-shadow-lg"
                          eager
                        />
                        <div className="absolute -bottom-1 -right-1 rounded-full bg-white p-1 shadow-md">
                          <PokeballSvg ballId={selectedBall.id} size={32} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Catch Rate Meter & Modifiers */}
                {phase === 'ENCOUNTER' && (
                  <div
                    className={`w-full max-w-md rounded-2xl p-3 space-y-2 border text-xs ${
                      isDarkHabitat
                        ? 'bg-black/30 border-white/20 text-white'
                        : 'bg-white/75 border-slate-300/70 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">
                        Vòng ngắm:{' '}
                        <span
                          className={
                            timingQuality === 'perfect'
                              ? 'text-emerald-500'
                              : timingQuality === 'great'
                                ? 'text-amber-500'
                                : 'text-rose-500'
                          }
                        >
                          {timingQuality === 'perfect'
                            ? 'Chuẩn Tâm Vòng (×1.35)'
                            : timingQuality === 'great'
                              ? 'Tốt (×1.15)'
                              : 'Bình thường (×1.0)'}
                        </span>
                      </span>
                      <span className="font-mono-num font-extrabold">
                        Tỉ lệ bắt: {catchPct}%
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-black/15 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${catchPct}%`,
                          backgroundColor:
                            catchPct >= 75 ? '#10b981' : catchPct >= 45 ? '#f59e0b' : '#f43f5e',
                        }}
                      />
                    </div>

                    <div className="text-[11px] opacity-85 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>Hệ số bóng: ×{selectedCatchPreview.multiplier}</span>
                      {selectedCatchPreview.reasonTags.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{selectedCatchPreview.reasonTags.join(' · ')}</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Sweet Random Effect Banner + Result */}
                {phase === 'CAUGHT' && activeSweetEffect && (
                  <div
                    className={`rounded-2xl px-4 py-2 border bg-gradient-to-r text-xs font-extrabold inline-flex items-center gap-2 shadow-xs ${activeSweetEffect.bannerTone}`}
                  >
                    <span>{activeSweetEffect.emojis[0]}</span>
                    <span>Hiệu ứng ngọt ngào: {activeSweetEffect.name}</span>
                    <span>{activeSweetEffect.emojis[1]}</span>
                  </div>
                )}

                {(phase === 'CAUGHT' || phase === 'ESCAPED') && lastCatchResultText && (
                  <div
                    className={`max-w-lg text-center rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold border ${
                      phase === 'CAUGHT'
                        ? isDarkHabitat
                          ? 'bg-emerald-900/75 border-emerald-400/50 text-white'
                          : 'bg-emerald-50/95 border-emerald-300 text-emerald-950'
                        : isDarkHabitat
                          ? 'bg-rose-900/70 border-rose-400/50 text-white'
                          : 'bg-rose-50/95 border-rose-300 text-rose-950'
                    }`}
                  >
                    {lastCatchResultText}
                  </div>
                )}

                {/* Action Controls */}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  {phase === 'ENCOUNTER' && (
                    <>
                      <button
                        type="button"
                        onClick={handleFeedBerry}
                        disabled={hasBerry}
                        className={`h-11 px-4 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer border transition-colors ${
                          hasBerry
                            ? 'opacity-60 cursor-not-allowed bg-white/40 border-current/20'
                            : isDarkHabitat
                              ? 'bg-white/15 border-white/30 text-white hover:bg-white/25'
                              : 'bg-white/90 border-rose-300 text-slate-900 hover:bg-rose-50'
                        }`}
                      >
                        <span>🍓 {hasBerry ? 'Đã ăn Quả Mọng (×1.45)' : 'Cho Ăn Quả Mọng (+45%)'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleThrowPokeball}
                        disabled={selectedBallQty <= 0}
                        className="h-11 px-6 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50"
                      >
                        <PokeballSvg ballId={selectedBall.id} size={22} />
                        <span>
                          Ném {selectedBall.name} ({catchPct}% · còn {selectedBallQty})
                        </span>
                      </button>
                    </>
                  )}

                  {phase === 'ESCAPED' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setPhase('ENCOUNTER')}
                        className="h-11 px-5 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                      >
                        Ném Bóng Tiếp
                      </button>
                      <button
                        type="button"
                        onClick={() => spawnNewEncounter(habitat.id)}
                        className={`h-11 px-4 rounded-2xl text-xs font-bold border whitespace-nowrap cursor-pointer ${
                          isDarkHabitat
                            ? 'bg-white/15 border-white/30 text-white'
                            : 'bg-white/90 border-slate-300 text-slate-900'
                        }`}
                      >
                        Tìm Pokémon Mới
                      </button>
                    </>
                  )}

                  {phase === 'CAUGHT' && (
                    <>
                      <button
                        type="button"
                        onClick={() => spawnNewEncounter(habitat.id)}
                        className="h-11 px-5 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Săn Tiếp Tại Vùng Này</span>
                      </button>
                      {lastCapturedNoteId && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedNoteId(lastCapturedNoteId);
                            setActiveTab('notebook');
                          }}
                          className={`h-11 px-4 rounded-2xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                            isDarkHabitat
                              ? 'bg-white/15 border-white/30 text-white hover:bg-white/25'
                              : 'bg-white/95 border-slate-300 text-slate-900 hover:bg-amber-50'
                          }`}
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Mở Hồ Sơ Trong Sổ Tay</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Pokéball Quick-Select Tray */}
            <div className="bakery-card rounded-3xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-sm sm:text-base">
                    Chọn Bóng Để Ném ({selectedBall.name} · {selectedBall.bonusText})
                  </h3>
                  <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                    Gợi ý cho vùng này:{' '}
                    {habitat.recommendedBallIds
                      .map((id) => POKEBALLS_BY_ID[id]?.name || id)
                      .join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('balls')}
                  className="h-9 px-3.5 rounded-xl border border-[var(--tbgm-border)] text-xs font-bold hover:border-rose-400 whitespace-nowrap cursor-pointer"
                >
                  Vào Kho Pokéball
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 gap-2 max-h-60 overflow-y-auto pr-1">
                {POKEBALL_CATALOG.map((ball) => {
                  const qty = pokeballBag[ball.id] || 0;
                  const isSelected = ball.id === selectedBall.id;
                  const isRecommended = habitat.recommendedBallIds.includes(ball.id);
                  const ballPct = Math.round((ballCatchPreviewMap[ball.id]?.probability || 0) * 100);
                  return (
                    <button
                      key={ball.id}
                      type="button"
                      onClick={() => setSelectedBallId(ball.id)}
                      title={`${ball.name} (${ball.bonusText}) — Tỉ lệ ${ballPct}% — Còn ${qty}`}
                      className={`p-2 rounded-2xl border flex flex-col items-center gap-0.5 text-center cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/50 ring-2 ring-rose-300/70'
                          : isRecommended
                            ? 'border-amber-300 bg-amber-50/50 dark:bg-amber-950/25 hover:border-rose-300'
                            : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 hover:border-rose-300'
                      } ${qty <= 0 ? 'opacity-45' : ''}`}
                    >
                      <PokeballSvg ballId={ball.id} size={30} />
                      <div className="text-[10px] font-bold leading-tight truncate w-full">
                        {ball.enName.replace(' Ball', '')}
                      </div>
                      <div className="text-[10px] font-mono-num text-[var(--tbgm-muted)]">
                        {ballPct}% · <strong className="text-[var(--tbgm-primary)]">×{qty}</strong>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: FULL 29 POKEBALL WAREHOUSE                                   */}
      {/* =================================================================== */}
      {activeTab === 'balls' && (
        <div className="space-y-4">
          <div className="bakery-card rounded-3xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display font-bold text-lg">
                Kho Chứa Full 29 Loại Pokéball Chính Thống
              </h2>
              <p className="text-xs text-[var(--tbgm-muted)]">
                Nhận gói tiếp tế miễn phí mỗi ngày hoặc dùng Dream, Candy, Star để nhập thêm bất kỳ loại bóng nào.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 p-1 rounded-xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25">
                <button
                  type="button"
                  onClick={() => setBallPayCurrency('dream')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    ballPayCurrency === 'dream'
                      ? 'bg-[var(--tbgm-primary)] text-white'
                      : 'text-[var(--tbgm-text)]'
                  }`}
                >
                  <KonpeitoIcon size="xs" tier={entertainment.activeKonpeitoTier || 'A'} />
                  <span className="font-mono-num">{activeDreamBal.toLocaleString('vi-VN')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBallPayCurrency('candy')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    ballPayCurrency === 'candy'
                      ? 'bg-[var(--tbgm-primary)] text-white'
                      : 'text-[var(--tbgm-text)]'
                  }`}
                >
                  <CandyIcon size="xs" tier={entertainment.activeCandyTier || 'F'} />
                  <span className="font-mono-num">{activeCandyBal.toLocaleString('vi-VN')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBallPayCurrency('star')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    ballPayCurrency === 'star'
                      ? 'bg-[var(--tbgm-primary)] text-white'
                      : 'text-[var(--tbgm-text)]'
                  }`}
                >
                  <StarIcon size="xs" tier={entertainment.activeStarTier || 'F'} />
                  <span className="font-mono-num">{activeStarBal.toLocaleString('vi-VN')}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleClaimDailyBallSupply}
                disabled={!canClaimDailySupply}
                className="h-10 px-4 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                <PackagePlus className="w-4 h-4" />
                <span>
                  {canClaimDailySupply
                    ? 'Nhận Tiếp Tế Miễn Phí Hôm Nay'
                    : 'Đã Nhận Tiếp Tế Hôm Nay ✓'}
                </span>
              </button>
            </div>
          </div>

          <div className="bakery-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
              <input
                type="text"
                value={ballSearch}
                onChange={(e) => setBallSearch(e.target.value)}
                placeholder="Tìm tên Pokéball hoặc công dụng (VD: Master, Dream, Love, Moon, GS)..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs sm:text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {['all', 'Thường', 'Hiếm', 'Sử Thi', 'Huyền Thoại'].map((rar) => (
                <button
                  key={rar}
                  type="button"
                  onClick={() => setBallRarityFilter(rar)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                    ballRarityFilter === rar
                      ? 'bg-[var(--tbgm-primary)] text-white'
                      : 'border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20'
                  }`}
                >
                  {rar === 'all' ? `Tất cả (${POKEBALL_CATALOG.length})` : rar}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {filteredBalls.map((ball) => {
              const qty = pokeballBag[ball.id] || 0;
              return (
                <button
                  key={ball.id}
                  type="button"
                  onClick={() => setSelectedDetailBall(ball)}
                  className="group bg-transparent hover:scale-105 transition-all duration-200 flex flex-col items-center gap-2 text-center cursor-pointer p-3 rounded-2xl hover:bg-white/40 dark:hover:bg-black/20"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-transform group-hover:rotate-6 drop-shadow-md">
                    <PokeballSvg ballId={ball.id} size={72} />
                  </div>
                  <div className="space-y-0.5 w-full">
                    <h3 className="font-display font-bold text-xs sm:text-sm truncate text-[var(--tbgm-text)]">
                      {ball.enName}
                    </h3>
                    <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                      {ball.name}
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200 text-[10px] font-extrabold font-mono-num">
                        ×{qty}
                      </span>
                      <span className="text-[10px] font-bold text-[var(--tbgm-primary)]">
                        {ball.bonusText}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* DETAILED BALL INFO MODAL */}
          {selectedDetailBall && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
              <div className="bakery-card max-w-md w-full rounded-3xl p-6 space-y-5 border-2 border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 shadow-2xl relative overflow-hidden">
                <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-rose-400/20 blur-2xl pointer-events-none" />

                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-black/40 border border-[var(--tbgm-border)] flex items-center justify-center">
                      <PokeballSvg ballId={selectedDetailBall.id} size={52} />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg sm:text-xl">
                        {selectedDetailBall.name}
                      </h3>
                      <div className="text-xs text-[var(--tbgm-muted)] font-bold">
                        {selectedDetailBall.enName} · <span className="text-rose-600">{selectedDetailBall.rarity}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedDetailBall(null)}
                    className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200 font-bold flex items-center justify-center cursor-pointer hover:bg-rose-200"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 bg-rose-50/60 dark:bg-black/30 p-4 rounded-2xl border border-[var(--tbgm-border)] text-xs leading-relaxed">
                  <div className="flex items-center justify-between font-bold">
                    <span>Hệ số bắt:</span>
                    <span className="text-[var(--tbgm-primary)] text-sm">{selectedDetailBall.bonusText} (×{selectedDetailBall.catchRate})</span>
                  </div>
                  <div className="flex items-center justify-between font-bold">
                    <span>Số lượng trong kho:</span>
                    <span className="text-rose-600 font-mono-num text-sm">×{pokeballBag[selectedDetailBall.id] || 0}</span>
                  </div>
                  <p className="text-[var(--tbgm-muted)] pt-1 border-t border-[var(--tbgm-border)]">
                    {selectedDetailBall.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBallId(selectedDetailBall.id);
                      setActiveTab('wild');
                      setSelectedDetailBall(null);
                    }}
                    className="flex-1 h-11 rounded-2xl border border-[var(--tbgm-border)] hover:border-rose-400 text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Mang Đi Bắt Ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleBuyPokeballPack(selectedDetailBall);
                    }}
                    className="flex-1 h-11 rounded-2xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <span>Nhập +{selectedDetailBall.packSize} Quả</span>
                    <span className="font-mono-num">({selectedDetailBall.price})</span>
                    {ballPayCurrency === 'dream' ? (
                      <KonpeitoIcon size="xs" tier={entertainment.activeKonpeitoTier || 'A'} />
                    ) : ballPayCurrency === 'candy' ? (
                      <CandyIcon size="xs" tier={entertainment.activeCandyTier || 'F'} />
                    ) : (
                      <StarIcon size="xs" tier={entertainment.activeStarTier || 'F'} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: DETAILED POKEMON TRAINER NOTEBOOK                            */}
      {/* =================================================================== */}
      {activeTab === 'notebook' && (
        <div className="space-y-4">
          <div className="bakery-card rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                <input
                  type="text"
                  value={notebookQuery}
                  onChange={(e) => setNotebookQuery(e.target.value)}
                  placeholder="Tìm tên, biệt danh, vùng bắt hoặc số Pokédex..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs sm:text-sm"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ['all', `Tất cả (${notebookEntries.length})`],
                    ['fav', 'Yêu thích'],
                    ['shiny', 'Shiny ✨'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setNotebookFilter(k)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                      notebookFilter === k
                        ? 'bg-[var(--tbgm-primary)] text-white'
                        : 'border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleImportOwnedToNotebook}
              className="h-10 px-4 rounded-xl border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <PackagePlus className="w-4 h-4 text-[var(--tbgm-primary)]" />
              <span>Đồng Bộ Từ Pokédex</span>
            </button>
          </div>

          {notebookEntries.length === 0 ? (
            <div className="bakery-card rounded-3xl p-8 text-center space-y-3">
              <div className="text-4xl">📓</div>
              <h2 className="font-display font-bold text-lg">Sổ Tay Pokemon Chưa Có Hồ Sơ Nào</h2>
              <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-md mx-auto">
                Hãy ghé 18 Địa Điểm Hoang Dã ném bóng bắt Pokémon để lưu hồ sơ chi tiết (IVs, Tính cách, Chiêu thức, Bóng đã bắt), hoặc bấm Đồng Bộ Từ Pokédex ngay nhé!
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('wild')}
                  className="h-10 px-5 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer"
                >
                  Đi Bắt Pokemon Ngay
                </button>
                <button
                  type="button"
                  onClick={handleImportOwnedToNotebook}
                  className="h-10 px-4 rounded-xl border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer"
                >
                  Đồng Bộ Starter Có Sẵn
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 bakery-card rounded-3xl p-4 space-y-2 max-h-[620px] overflow-y-auto">
                {filteredNotebook.length === 0 ? (
                  <p className="text-xs text-[var(--tbgm-muted)] text-center py-6">
                    Không tìm thấy hồ sơ khớp bộ lọc.
                  </p>
                ) : (
                  filteredNotebook.map((entry) => {
                    const isSelected = activeNote?.id === entry.id;
                    const primaryType = entry.types[0] || 'Fairy';
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setSelectedNoteId(entry.id)}
                        className={`tbgm-perf-grid-card w-full text-left p-3 rounded-2xl border flex items-center gap-3 cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/45 shadow-xs'
                            : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 hover:border-rose-300'
                        }`}
                      >
                        <PokemonAvatar
                          id={entry.pokemonId}
                          name={entry.name}
                          shiny={Boolean(entry.shiny)}
                          fallbackEmoji={POKEMON_TYPE_LABELS_VI[primaryType]?.emoji || '⚡'}
                          className="w-12 h-12 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display font-bold text-sm truncate">
                              {entry.nickname ? `${entry.nickname} (${entry.name})` : entry.name}
                            </span>
                            {entry.shiny && <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                            {entry.favorite && (
                              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500 shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                            #{String(entry.pokemonId).padStart(4, '0')} · Lv.{entry.level} · {entry.caughtLocationName}
                          </div>
                        </div>
                        <PokeballSvg ballId={entry.caughtBallId} size={26} className="shrink-0" />
                      </button>
                    );
                  })
                )}
              </div>

              {activeNote && (
                <div className="lg:col-span-7 bakery-card rounded-3xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24 rounded-3xl bg-rose-50/90 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center justify-center p-2 shrink-0">
                        <PokemonAvatar
                          id={activeNote.pokemonId}
                          name={activeNote.name}
                          shiny={Boolean(activeNote.shiny)}
                          fallbackEmoji={POKEMON_TYPE_LABELS_VI[activeNote.types[0]]?.emoji || '⚡'}
                          className="w-full h-full"
                          eager
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-mono-num text-[var(--tbgm-muted)]">
                          Pokédex #{String(activeNote.pokemonId).padStart(4, '0')} · Lv.{activeNote.level}{' '}
                          {activeNote.shiny ? '· ✨ Shiny' : ''}
                        </div>
                        <h2 className="font-display font-bold text-2xl">
                          {activeNote.nickname
                            ? `${activeNote.nickname} · ${activeNote.name}`
                            : activeNote.name}
                        </h2>
                        <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
                          {activeNote.types
                            .map(
                              (t) =>
                                `${POKEMON_TYPE_LABELS_VI[t]?.emoji || '⭐'} ${t} (${POKEMON_TYPE_LABELS_VI[t]?.vi || t})`
                            )
                            .join(' · ')}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[var(--tbgm-muted)] pt-0.5">
                          <PokeballSvg ballId={activeNote.caughtBallId} size={18} />
                          <span>
                            Bắt bằng <strong>{POKEBALLS_BY_ID[activeNote.caughtBallId]?.name || activeNote.caughtBallId}</strong> tại{' '}
                            <strong>{activeNote.caughtLocationName}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleNoteFav(activeNote.id)}
                        className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            activeNote.favorite ? 'fill-rose-500 text-rose-500' : 'text-rose-300'
                          }`}
                        />
                        <span>{activeNote.favorite ? 'Đã thích' : 'Yêu thích'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)]">
                      <div className="text-[11px] text-[var(--tbgm-muted)]">Tính cách</div>
                      <div className="font-bold mt-0.5">{activeNote.nature}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)]">
                      <div className="text-[11px] text-[var(--tbgm-muted)]">Đặc tính</div>
                      <div className="font-bold mt-0.5">{activeNote.ability}</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)]">
                      <div className="text-[11px] text-[var(--tbgm-muted)]">Chiều cao / Nặng</div>
                      <div className="font-bold font-mono-num mt-0.5">
                        {activeNote.heightM ? `${activeNote.heightM}m` : '—'} ·{' '}
                        {activeNote.weightKg ? `${activeNote.weightKg}kg` : '—'}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)]">
                      <div className="text-[11px] text-[var(--tbgm-muted)]">Thân mật</div>
                      <div className="font-bold font-mono-num mt-0.5 text-[var(--tbgm-primary)]">
                        {activeNote.friendship} / 255
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="text-xs font-bold">4 Chiêu Thức Chính</div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {activeNote.moves.map((mv) => (
                          <div
                            key={mv}
                            className="px-3 py-2 rounded-xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 text-xs font-semibold truncate"
                          >
                            {mv}
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRaiseFriendship(activeNote.id)}
                        className="w-full h-9 rounded-xl border border-rose-300 bg-rose-50/80 dark:bg-rose-950/35 hover:bg-rose-100/90 text-xs font-bold cursor-pointer"
                      >
                        🧁 Cho Ăn Bánh PokéPuff (+20 Thân Mật)
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold">Chỉ Số Tiềm Năng (IVs 0–31)</div>
                      {(
                        [
                          ['HP', activeNote.ivs.hp],
                          ['Tấn công', activeNote.ivs.atk],
                          ['Phòng thủ', activeNote.ivs.def],
                          ['Công ĐB', activeNote.ivs.spa],
                          ['Thủ ĐB', activeNote.ivs.spd],
                          ['Tốc độ', activeNote.ivs.spe],
                        ] as const
                      ).map(([label, val]) => (
                        <div
                          key={label}
                          className="grid grid-cols-[68px_1fr_32px] items-center gap-2 text-[11px]"
                        >
                          <span className="text-[var(--tbgm-muted)] font-semibold">{label}</span>
                          <div className="h-2 rounded-full bg-rose-100/90 dark:bg-black/35 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--tbgm-primary)]"
                              style={{ width: `${Math.round((val / 31) * 100)}%` }}
                            />
                          </div>
                          <span className="font-mono-num font-bold text-right">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {activeNote.stats && activeNote.stats.length > 0 && (
                    <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-1.5">
                      <div className="text-xs font-bold">Chỉ Số Cơ Bản Loài (PokéAPI)</div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                        {activeNote.stats.map((st) => (
                          <div
                            key={st.label}
                            className="px-3 py-1.5 rounded-xl bg-white/70 dark:bg-black/25 border border-[var(--tbgm-border)] flex items-center justify-between"
                          >
                            <span className="text-[var(--tbgm-muted)]">{st.label}</span>
                            <strong className="font-mono-num">{st.value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[var(--tbgm-muted)] mb-1">
                          Biệt danh riêng
                        </label>
                        <input
                          type="text"
                          value={editNickname}
                          onChange={(e) => setEditNickname(e.target.value)}
                          placeholder={`Đặt biệt danh cho ${activeNote.name}...`}
                          className="w-full h-10 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs sm:text-sm"
                        />
                      </div>
                      <div className="flex items-end text-[11px] text-[var(--tbgm-muted)] pb-2">
                        Ngày thu phục: {new Date(activeNote.caughtAt).toLocaleString('vi-VN')}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[var(--tbgm-muted)] mb-1">
                        Ghi chú chi tiết của Huấn Luyện Viên
                      </label>
                      <textarea
                        rows={2}
                        value={editTrainerNote}
                        onChange={(e) => setEditTrainerNote(e.target.value)}
                        placeholder="Ghi lại kỷ niệm, đội hình hoặc chiến thuật cho bé Pokémon này..."
                        className="w-full p-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs sm:text-sm resize-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {confirmReleaseId === activeNote.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-rose-600">
                            Xác nhận thả về tự nhiên?
                          </span>
                          <button
                            type="button"
                            onClick={() => handleReleaseNoteEntry(activeNote.id)}
                            className="h-9 px-3 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                          >
                            Đồng ý thả
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReleaseId(null)}
                            className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] text-xs font-bold cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmReleaseId(activeNote.id)}
                          className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] hover:border-rose-400 text-xs font-bold text-[var(--tbgm-muted)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Thả Về Tự Nhiên</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleSaveNoteDetails}
                        className="h-10 px-5 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Lưu Thông Tin Sổ Tay</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: EMBEDDED POKEDEX 1.025                                       */}
      {/* =================================================================== */}
      {activeTab === 'pokedex' && (
        <Suspense
          fallback={
            <div className="py-6">
              <MagicOvenLoader
                variant="compact"
                message="Đang mở Bách Khoa Toàn Thư 1.025 Pokemon..."
              />
            </div>
          }
        >
          <Pokedex1025View embedded onBack={onBack} />
        </Suspense>
      )}
    </div>
  );
};
