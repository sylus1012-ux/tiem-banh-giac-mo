import { useCallback, useEffect, useState } from 'react';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../../utils/appSync';

export interface SavedFortune {
  id: string;
  flavorEmoji: string;
  text: string;
  luckyCake: string;
  luckyNumber: number;
  vibe: string;
  createdAt: string;
}

export interface WishStarEntry {
  id: string;
  text: string;
  colorHex: string;
  softHex: string;
  xPct: number;
  yPct: number;
  rotDeg: number;
  createdAt: string;
}

export interface WaxSealLetter {
  id: string;
  to: string;
  message: string;
  paperId: string;
  sealId: string;
  createdAt: string;
}

export interface SavedCakeDesign {
  id: string;
  title: string;
  bottomSponge: string;
  midSponge: string;
  topSponge: string;
  drip: string;
  topping: string;
  createdAt: string;
}

export interface SavedLoveMatch {
  id: string;
  nameA: string;
  nameB: string;
  score: number;
  title: string;
  createdAt: string;
}

export interface MoodFlowerEntry {
  id: string;
  moodId: string;
  note: string;
  createdAt: string;
}

export interface SavedChocolateFortune {
  id: string;
  flavorName: string;
  flavorEmoji: string;
  title: string;
  message: string;
  dateTip: string;
  sweetRate: number;
  createdAt: string;
}

export interface ReleasedLantern {
  id: string;
  seasonId: string;
  wish: string;
  colorHex: string;
  xPct: number;
  yPct: number;
  createdAt: string;
}

export interface CraftedChocolateBox {
  id: string;
  baseName: string;
  moldName: string;
  toppingName: string;
  baseColor: string;
  recipientName: string;
  note: string;
  createdAt: string;
}

export interface ValentineLoveLock {
  id: string;
  pairLabel: string;
  chocolateKind: 'chan-ai' | 'nghia-vu';
  note: string;
  createdAt: string;
}

export interface CraftedGummyBatch {
  id: string;
  jarName: string;
  flavorName: string;
  secondaryFlavorName: string | null;
  primaryColor: string;
  secondaryColor: string | null;
  moldEmoji: string;
  moldName: string;
  coatingName: string;
  textureName: string;
  createdAt: string;
}

export interface SweetCornerPersistData {
  fortunes: SavedFortune[];
  wishStars: WishStarEntry[];
  clawPlushieIds: string[];
  letters: WaxSealLetter[];
  cakes: SavedCakeDesign[];
  loveMatches: SavedLoveMatch[];
  totalPops: number;
  mochiSquishes: number;
  bestMemoryMoves: number | null;
  bestMeteorScore: number;
  customWheelItems: string[];
  moodFlowers: MoodFlowerEntry[];
  gachaCharmCounts: Record<string, number>;
  brewedTeaCount: number;
  hugCount: number;
  chocolateFortunes: SavedChocolateFortune[];
  festivalLanterns: ReleasedLantern[];
  craftedChocolates: CraftedChocolateBox[];
  noelOrnaments: string[];
  noelAdventOpened: number[];
  valentineLocks: ValentineLoveLock[];
  halloweenCandies: number;
  halloweenBrewCount: number;
  halloweenSavedPumpkins: number;
  craftedGummies: CraftedGummyBatch[];
  gummySquishes: number;
}

const STORAGE_KEY = 'tbgm_sweet_corner_v1';

const DEFAULT_DATA: SweetCornerPersistData = {
  fortunes: [],
  wishStars: [],
  clawPlushieIds: [],
  letters: [],
  cakes: [],
  loveMatches: [],
  totalPops: 0,
  mochiSquishes: 0,
  bestMemoryMoves: null,
  bestMeteorScore: 0,
  customWheelItems: [],
  moodFlowers: [],
  gachaCharmCounts: {},
  brewedTeaCount: 0,
  hugCount: 0,
  chocolateFortunes: [],
  festivalLanterns: [],
  craftedChocolates: [],
  noelOrnaments: ['star', 'bell'],
  noelAdventOpened: [],
  valentineLocks: [],
  halloweenCandies: 0,
  halloweenBrewCount: 0,
  halloweenSavedPumpkins: 0,
  craftedGummies: [],
  gummySquishes: 0,
};

function loadInitialData(): SweetCornerPersistData {
  try {
    if (typeof window === 'undefined') return DEFAULT_DATA;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as Partial<SweetCornerPersistData>;
    return {
      ...DEFAULT_DATA,
      ...parsed,
      fortunes: Array.isArray(parsed.fortunes) ? parsed.fortunes : [],
      wishStars: Array.isArray(parsed.wishStars) ? parsed.wishStars : [],
      clawPlushieIds: Array.isArray(parsed.clawPlushieIds) ? parsed.clawPlushieIds : [],
      letters: Array.isArray(parsed.letters) ? parsed.letters : [],
      cakes: Array.isArray(parsed.cakes) ? parsed.cakes : [],
      loveMatches: Array.isArray(parsed.loveMatches) ? parsed.loveMatches : [],
      customWheelItems: Array.isArray(parsed.customWheelItems) ? parsed.customWheelItems : [],
      moodFlowers: Array.isArray(parsed.moodFlowers) ? parsed.moodFlowers : [],
      gachaCharmCounts:
        parsed.gachaCharmCounts && typeof parsed.gachaCharmCounts === 'object'
          ? parsed.gachaCharmCounts
          : {},
      chocolateFortunes: Array.isArray(parsed.chocolateFortunes) ? parsed.chocolateFortunes : [],
      festivalLanterns: Array.isArray(parsed.festivalLanterns) ? parsed.festivalLanterns : [],
      craftedChocolates: Array.isArray(parsed.craftedChocolates) ? parsed.craftedChocolates : [],
      noelOrnaments: Array.isArray(parsed.noelOrnaments) ? parsed.noelOrnaments : ['star', 'bell'],
      noelAdventOpened: Array.isArray(parsed.noelAdventOpened) ? parsed.noelAdventOpened : [],
      valentineLocks: Array.isArray(parsed.valentineLocks) ? parsed.valentineLocks : [],
      craftedGummies: Array.isArray(parsed.craftedGummies) ? parsed.craftedGummies : [],
      gummySquishes: typeof parsed.gummySquishes === 'number' ? parsed.gummySquishes : 0,
    };
  } catch {
    return DEFAULT_DATA;
  }
}

export function useSweetCornerStore() {
  const [data, setData] = useState<SweetCornerPersistData>(loadInitialData);

  useEffect(() => {
    const onExternalSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ key?: string; internalMutation?: boolean }>).detail;
      if (detail?.internalMutation) return;
      if (detail?.key && detail.key !== STORAGE_KEY) return;
      setData(loadInitialData());
    };
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY) {
        setData(loadInitialData());
      }
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onExternalSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onExternalSync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const updateData = useCallback(
    (updater: (prev: SweetCornerPersistData) => SweetCornerPersistData) => {
      setData((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          notifyLocalModuleMutated(STORAGE_KEY);
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    },
    []
  );

  return { data, updateData };
}

export interface SweetViewProps {
  data: SweetCornerPersistData;
  updateData: (updater: (prev: SweetCornerPersistData) => SweetCornerPersistData) => void;
  onReward: (coins: number, exp: number, toastText?: string) => void;
}
