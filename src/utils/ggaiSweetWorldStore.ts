import {
  BUNNY_POOL,
  CANDY_MACHINES,
  GARDEN_FLOWERS_POOL,
  GGAI_ACHIEVEMENTS,
  LUCKY_BEARS_POOL,
  type GgaiCurrencyKind,
} from '../data/ggaiSweetWorldData';
import { getLocalDateKey } from '../data/entertainmentData';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from './appSync';

export const GGAI_SWEET_WORLD_STORAGE_KEY = 'tbgm_ggai_sweet_world_v1';
export const GGAI_SWEET_WORLD_EVENT = 'tbgm-ggai-sweet-world-updated';

export interface GgaiWalletBalances {
  sweetCoins: number;
  loveHearts: number;
  luckyTickets: number;
  starPoints: number;
  eventPoints: number;
}

export interface GgaiPetRecord {
  id: string;
  name: string;
  emoji: string;
  species: string;
  rarity: string;
  level: number;
  affection: number;
}

export interface GgaiSavedCake {
  id: string;
  name: string;
  theme: string;
  tiers: number;
  creamHex: string;
  toppings: string[];
  createdAt: string;
}

export interface GgaiSavedTeddy {
  id: string;
  name: string;
  outfitEmoji: string;
  hatEmoji: string;
  accessoryEmoji: string;
  bgTint: string;
}

export interface GgaiSavedMoodboard {
  id: string;
  theme: string;
  caption: string;
  stickers: string[];
  bgTint: string;
}

export interface GgaiWheelSpinRecord {
  id: string;
  rewardLabel: string;
  emoji: string;
  time: string;
}

export interface GgaiGiftHistoryRecord {
  id: string;
  day: number;
  title: string;
  dateKey: string;
}

export interface GgaiConfessionPost {
  id: string;
  themeBg: string;
  text: string;
  reactions: number;
  createdAt: string;
}

export interface GgaiFriendshipCardRecord {
  id: string;
  occasion: string;
  recipient: string;
  message: string;
  sticker: string;
  bgTint: string;
}

export interface GgaiSweetWorldState {
  wallet: GgaiWalletBalances;
  dailyGiftStreak: number;
  dailyGiftLastDate: string;
  dailyGiftHistory: GgaiGiftHistoryRecord[];
  fortuneLastDate: string;
  savedFortunes: string[];
  luckyBearIds: string[];
  savedLoveLetters: string[];
  loveLetterLastDate: string;
  drawnTarotIds: string[];
  tarotLastDate: string;
  wheelHistory: GgaiWheelSpinRecord[];
  openedBoxCount: number;
  candyIds: string[];
  bunnyIds: string[];
  flowerIds: string[];
  flowerLastDate: string;
  profileStudio: {
    themeId: string;
    avatarFrameId: string;
    bgId: string;
    nameplateId: string;
    bio: string;
  };
  savedTeddies: GgaiSavedTeddy[];
  savedCakes: GgaiSavedCake[];
  dreamRoom: {
    style: string;
    wallHex: string;
    placedFurnitureIds: string[];
  };
  savedMoodboards: GgaiSavedMoodboard[];
  activePetId: string;
  pets: GgaiPetRecord[];
  hatchedEggCount: number;
  bunnyFarm: {
    carrots: number;
    strawberries: number;
    unlockedZones: string[];
    plantedPlots: Array<'empty' | 'carrot' | 'strawberry'>;
  };
  catCafe: {
    level: number;
    servedCount: number;
    unlockedCatNames: string[];
  };
  teddyFriendshipPoints: Record<string, number>;
  bingoCheckedIds: string[];
  bingoClaimedLines: string[];
  confessions: GgaiConfessionPost[];
  secretMessages: Array<{ id: string; cardEmoji: string; to: string; text: string; anonymous: boolean }>;
  friendshipCards: GgaiFriendshipCardRecord[];
  matchedTags: string[];
  chatbotCardIds: string[];
  dailyCharacterClaimedDate: string;
  seasonalCounts: {
    springPetals: number;
    summerShells: number;
    autumnLeaves: number;
    winterSnowflakes: number;
    birthdayBalloons: number;
  };
  unlockedStickerIds: string[];
  unlockedPostcardIds: string[];
  claimedAchievementIds: string[];
  treasureFoundIds: string[];
  treasureChestsOpened: number;
  ownedShopItemIds: string[];
  equippedShopItemIds: string[];
  stats: {
    totalGamesPlayed: number;
    dailyActionsCount: number;
    chatbotInteractions: number;
    petCareCount: number;
  };
  updatedAt: number;
}

export function createInitialGgaiSweetWorldState(): GgaiSweetWorldState {
  return {
    wallet: {
      sweetCoins: 500,
      loveHearts: 120,
      luckyTickets: 6,
      starPoints: 140,
      eventPoints: 80,
    },
    dailyGiftStreak: 0,
    dailyGiftLastDate: '',
    dailyGiftHistory: [],
    fortuneLastDate: '',
    savedFortunes: [],
    luckyBearIds: [LUCKY_BEARS_POOL[0].id],
    savedLoveLetters: ['ll-1'],
    loveLetterLastDate: '',
    drawnTarotIds: ['tarot-sweet-star'],
    tarotLastDate: '',
    wheelHistory: [],
    openedBoxCount: 0,
    candyIds: [CANDY_MACHINES[0].candies[0].id],
    bunnyIds: [BUNNY_POOL[0].id],
    flowerIds: [GARDEN_FLOWERS_POOL[0].id],
    flowerLastDate: '',
    profileStudio: {
      themeId: 'Pink Princess',
      avatarFrameId: 'shop-af-strawberry',
      bgId: 'shop-bg-cloud',
      nameplateId: 'shop-np-peach',
      bio: 'Chủ Tiệm Bánh Giấc Mơ · Khám phá GGAI Sweet World mỗi ngày ✨',
    },
    savedTeddies: [
      {
        id: 'teddy-starter',
        name: 'Bông Dâu Ngọt',
        outfitEmoji: '👗',
        hatEmoji: '🎀',
        accessoryEmoji: '🍓',
        bgTint: '#fce7f3',
      },
    ],
    savedCakes: [
      {
        id: 'cake-starter',
        name: 'Bánh Kem Dâu Pastel',
        theme: 'Strawberry Cake',
        tiers: 2,
        creamHex: '#fbcfe8',
        toppings: ['🍓', '🍒', '✨'],
        createdAt: getLocalDateKey(),
      },
    ],
    dreamRoom: {
      style: 'Pastel Princess Room',
      wallHex: '#fdf2f8',
      placedFurnitureIds: ['bed', 'desk', 'lamp', 'plushie'],
    },
    savedMoodboards: [
      {
        id: 'mb-starter',
        theme: 'Pastel Dream',
        caption: 'Một góc bình yên ngọt ngào tại GGAI Sweet World ☁️✨',
        stickers: ['🌸', '🍓', '🧸', '🌙'],
        bgTint: '#fce7f3',
      },
    ],
    activePetId: 'pet-cat-starter',
    pets: [
      {
        id: 'pet-cat-starter',
        name: 'Mochi Kem',
        emoji: '🐱',
        species: 'Mèo Con',
        rarity: 'Common',
        level: 1,
        affection: 30,
      },
    ],
    hatchedEggCount: 1,
    bunnyFarm: {
      carrots: 4,
      strawberries: 2,
      unlockedZones: ['Vườn Cà Rốt'],
      plantedPlots: ['carrot', 'strawberry', 'empty', 'empty'],
    },
    catCafe: {
      level: 1,
      servedCount: 0,
      unlockedCatNames: ['Mèo Latte'],
    },
    teddyFriendshipPoints: {
      book: 25,
      cake: 20,
      garden: 15,
      music: 20,
    },
    bingoCheckedIds: ['bingo-1'],
    bingoClaimedLines: [],
    confessions: [
      {
        id: 'conf-welcome',
        themeBg: '#fce7f3',
        text: 'Hôm nay ghé thăm Sweet World thấy lòng nhẹ tênh và vui hẳn lên!',
        reactions: 5,
        createdAt: getLocalDateKey(),
      },
    ],
    secretMessages: [
      {
        id: 'sm-welcome',
        cardEmoji: '💝',
        to: 'Chủ Tiệm Đáng Yêu',
        text: 'Chúc bạn một ngày ngập tràn điều dễ thương và hạnh phúc nhé!',
        anonymous: true,
      },
    ],
    friendshipCards: [],
    matchedTags: ['Anime', 'Chatbot', 'Fantasy'],
    chatbotCardIds: [],
    dailyCharacterClaimedDate: '',
    seasonalCounts: {
      springPetals: 3,
      summerShells: 2,
      autumnLeaves: 2,
      winterSnowflakes: 3,
      birthdayBalloons: 4,
    },
    unlockedStickerIds: ['st-cat', 'st-strawberry', 'st-rose'],
    unlockedPostcardIds: ['pc-bakery', 'pc-flower'],
    claimedAchievementIds: [],
    treasureFoundIds: [],
    treasureChestsOpened: 0,
    ownedShopItemIds: ['shop-af-strawberry', 'shop-bg-cloud', 'shop-np-peach'],
    equippedShopItemIds: ['shop-af-strawberry', 'shop-bg-cloud', 'shop-np-peach'],
    stats: {
      totalGamesPlayed: 1,
      dailyActionsCount: 0,
      chatbotInteractions: 0,
      petCareCount: 0,
    },
    updatedAt: 0,
  };
}

export function sanitizeGgaiSweetWorldState(raw: unknown): GgaiSweetWorldState {
  const def = createInitialGgaiSweetWorldState();
  if (!raw || typeof raw !== 'object') return def;
  const r = raw as Partial<GgaiSweetWorldState>;
  const rw = (r.wallet && typeof r.wallet === 'object' ? r.wallet : {}) as Partial<GgaiWalletBalances>;
  const rs = (r.stats && typeof r.stats === 'object' ? r.stats : {}) as Partial<GgaiSweetWorldState['stats']>;

  return {
    ...def,
    ...r,
    wallet: {
      sweetCoins: Math.max(0, Number(rw.sweetCoins) ?? def.wallet.sweetCoins),
      loveHearts: Math.max(0, Number(rw.loveHearts) ?? def.wallet.loveHearts),
      luckyTickets: Math.max(0, Number(rw.luckyTickets) ?? def.wallet.luckyTickets),
      starPoints: Math.max(0, Number(rw.starPoints) ?? def.wallet.starPoints),
      eventPoints: Math.max(0, Number(rw.eventPoints) ?? def.wallet.eventPoints),
    },
    dailyGiftStreak: Math.max(0, Number(r.dailyGiftStreak) || 0),
    dailyGiftHistory: Array.isArray(r.dailyGiftHistory) ? r.dailyGiftHistory.slice(0, 30) : [],
    savedFortunes: Array.isArray(r.savedFortunes) ? r.savedFortunes.slice(0, 30) : [],
    luckyBearIds: Array.isArray(r.luckyBearIds) && r.luckyBearIds.length > 0 ? r.luckyBearIds : def.luckyBearIds,
    savedLoveLetters: Array.isArray(r.savedLoveLetters) ? r.savedLoveLetters : def.savedLoveLetters,
    drawnTarotIds: Array.isArray(r.drawnTarotIds) && r.drawnTarotIds.length > 0 ? r.drawnTarotIds : def.drawnTarotIds,
    wheelHistory: Array.isArray(r.wheelHistory) ? r.wheelHistory.slice(0, 25) : [],
    candyIds: Array.isArray(r.candyIds) && r.candyIds.length > 0 ? r.candyIds : def.candyIds,
    bunnyIds: Array.isArray(r.bunnyIds) && r.bunnyIds.length > 0 ? r.bunnyIds : def.bunnyIds,
    flowerIds: Array.isArray(r.flowerIds) && r.flowerIds.length > 0 ? r.flowerIds : def.flowerIds,
    profileStudio: { ...def.profileStudio, ...(r.profileStudio || {}) },
    savedTeddies: Array.isArray(r.savedTeddies) && r.savedTeddies.length > 0 ? r.savedTeddies.slice(0, 20) : def.savedTeddies,
    savedCakes: Array.isArray(r.savedCakes) && r.savedCakes.length > 0 ? r.savedCakes.slice(0, 20) : def.savedCakes,
    dreamRoom: { ...def.dreamRoom, ...(r.dreamRoom || {}) },
    savedMoodboards: Array.isArray(r.savedMoodboards) && r.savedMoodboards.length > 0 ? r.savedMoodboards.slice(0, 20) : def.savedMoodboards,
    pets: Array.isArray(r.pets) && r.pets.length > 0 ? r.pets : def.pets,
    bunnyFarm: { ...def.bunnyFarm, ...(r.bunnyFarm || {}) },
    catCafe: { ...def.catCafe, ...(r.catCafe || {}) },
    teddyFriendshipPoints: { ...def.teddyFriendshipPoints, ...(r.teddyFriendshipPoints || {}) },
    bingoCheckedIds: Array.isArray(r.bingoCheckedIds) ? r.bingoCheckedIds : def.bingoCheckedIds,
    bingoClaimedLines: Array.isArray(r.bingoClaimedLines) ? r.bingoClaimedLines : [],
    confessions: Array.isArray(r.confessions) && r.confessions.length > 0 ? r.confessions.slice(0, 30) : def.confessions,
    secretMessages: Array.isArray(r.secretMessages) && r.secretMessages.length > 0 ? r.secretMessages.slice(0, 30) : def.secretMessages,
    friendshipCards: Array.isArray(r.friendshipCards) ? r.friendshipCards.slice(0, 30) : [],
    matchedTags: Array.isArray(r.matchedTags) ? r.matchedTags : def.matchedTags,
    chatbotCardIds: Array.isArray(r.chatbotCardIds) ? r.chatbotCardIds : [],
    seasonalCounts: { ...def.seasonalCounts, ...(r.seasonalCounts || {}) },
    unlockedStickerIds: Array.isArray(r.unlockedStickerIds) ? r.unlockedStickerIds : def.unlockedStickerIds,
    unlockedPostcardIds: Array.isArray(r.unlockedPostcardIds) ? r.unlockedPostcardIds : def.unlockedPostcardIds,
    claimedAchievementIds: Array.isArray(r.claimedAchievementIds) ? r.claimedAchievementIds : [],
    treasureFoundIds: Array.isArray(r.treasureFoundIds) ? r.treasureFoundIds : [],
    ownedShopItemIds: Array.isArray(r.ownedShopItemIds) && r.ownedShopItemIds.length > 0 ? r.ownedShopItemIds : def.ownedShopItemIds,
    equippedShopItemIds: Array.isArray(r.equippedShopItemIds) ? r.equippedShopItemIds : def.equippedShopItemIds,
    stats: {
      totalGamesPlayed: Math.max(1, Number(rs.totalGamesPlayed) || 1),
      dailyActionsCount: Math.max(0, Number(rs.dailyActionsCount) || 0),
      chatbotInteractions: Math.max(0, Number(rs.chatbotInteractions) || 0),
      petCareCount: Math.max(0, Number(rs.petCareCount) || 0),
    },
    updatedAt: typeof r.updatedAt === 'number' && Number.isFinite(r.updatedAt) ? r.updatedAt : 0,
  };
}

export function readGgaiSweetWorldState(): GgaiSweetWorldState {
  try {
    const raw = window.localStorage.getItem(GGAI_SWEET_WORLD_STORAGE_KEY);
    if (!raw) return createInitialGgaiSweetWorldState();
    return sanitizeGgaiSweetWorldState(JSON.parse(raw));
  } catch {
    return createInitialGgaiSweetWorldState();
  }
}

export function writeGgaiSweetWorldState(
  updater: GgaiSweetWorldState | ((prev: GgaiSweetWorldState) => GgaiSweetWorldState),
  notifySync = true
): GgaiSweetWorldState {
  const prev = readGgaiSweetWorldState();
  const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
  const clean = sanitizeGgaiSweetWorldState({
    ...nextRaw,
    updatedAt: Date.now(),
  });
  try {
    window.localStorage.setItem(GGAI_SWEET_WORLD_STORAGE_KEY, JSON.stringify(clean));
    window.dispatchEvent(new CustomEvent(GGAI_SWEET_WORLD_EVENT, { detail: clean }));
    if (notifySync) {
      notifyLocalModuleMutated(GGAI_SWEET_WORLD_STORAGE_KEY);
    }
  } catch {
    // ignore storage restrictions
  }
  return clean;
}

export function isGgaiSweetWorldSyncEvent(ev: Event): boolean {
  if (ev.type === GGAI_SWEET_WORLD_EVENT) return true;
  if (ev.type === LOCAL_MODULES_SYNCED_EVENT) {
    const key = (ev as CustomEvent<{ key?: string }>).detail?.key;
    return !key || key === GGAI_SWEET_WORLD_STORAGE_KEY;
  }
  return false;
}

export function getAchievementProgress(
  state: GgaiSweetWorldState,
  metric: (typeof GGAI_ACHIEVEMENTS)[number]['metric']
): number {
  if (metric === 'shopOwnedCount') {
    return state.ownedShopItemIds.length;
  }
  return state.stats[metric] || 0;
}

export function addGgaiCurrencyReward(
  delta: Partial<Record<GgaiCurrencyKind, number>>,
  extraStat?: Partial<GgaiSweetWorldState['stats']>
): GgaiSweetWorldState {
  return writeGgaiSweetWorldState((prev) => ({
    ...prev,
    wallet: {
      sweetCoins: prev.wallet.sweetCoins + (delta.sweetCoins || 0),
      loveHearts: prev.wallet.loveHearts + (delta.loveHearts || 0),
      luckyTickets: prev.wallet.luckyTickets + (delta.luckyTickets || 0),
      starPoints: prev.wallet.starPoints + (delta.starPoints || 0),
      eventPoints: prev.wallet.eventPoints + (delta.eventPoints || 0),
    },
    stats: {
      totalGamesPlayed: prev.stats.totalGamesPlayed + (extraStat?.totalGamesPlayed ?? 1),
      dailyActionsCount: prev.stats.dailyActionsCount + (extraStat?.dailyActionsCount ?? 0),
      chatbotInteractions: prev.stats.chatbotInteractions + (extraStat?.chatbotInteractions ?? 0),
      petCareCount: prev.stats.petCareCount + (extraStat?.petCareCount ?? 0),
    },
  }));
}
