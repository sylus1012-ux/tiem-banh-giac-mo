import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  isFirestoreQuotaExceeded,
  isVerifiedOwnerUser,
  signInOwnerWithGoogle,
  signOutCloudSync,
} from '../services/firebase';
import {
  clearCloudQuotaCooldown,
  formatCloudSyncError,
  hasCachedCloudCatalogMeta,
  type OwnerCloudSyncUpdate,
  pullCloudCharactersOnce,
  pullCloudMoviesOnce,
  pullCloudMusicOnce,
  pullOwnerCloudSyncOnce,
  pushCharactersToCloud,
  pushMoviesToCloud,
  pushMusicToCloud,
  pushOwnerCloudSync,
  subscribeCloudCharacters,
  subscribeCloudMovies,
  subscribeCloudMusic,
  subscribeOwnerCloudSync,
} from '../services/cloudCatalogSync';
import type {
  AppRoute,
  AppSettings,
  BackupSnapshot,
  Character,
  CharacterTemplate,
  ChatSession,
  CinemaMovie,
  CollectionItem,
  CustomCharImage,
  DailyQuest,
  DeviceUserAccount,
  DeviceUserAccountStore,
  EntertainmentState,
  ExportPayload,
  GiftBoxOpenHistoryEntry,
  GiftBoxOpenResult,
  InventoryItem,
  LuckyGiftDropResult,
  LuckyGiftHistoryEntry,
  MechanicsDetailGenRequest,
  MusicGenre,
  MusicTrack,
  OpeningSceneGenRequest,
  PastryCategoriesVaultState,
  PastryCategoryItem,
  PromptItem,
  SpiritPet,
  TagItem,
  WorldItem,
} from '../types';
import {
  ACCENT_PRESETS,
  DEFAULT_DEMO_CHARACTERS,
  DEFAULT_SETTINGS,
  DEFAULT_TAGS,
  DEFAULT_TEMPLATES,
  DEFAULT_WORLDS,
  PERMANENTLY_REMOVED_TAG_NAMES,
} from '../data/presets';
import {
  createDefaultEntertainmentState,
  createFreshDailyQuests,
  createRandomSpecialQuest,
  ensureSpecialEventQuests,
  getCheckInMonthKey,
  getDaysInMonth,
  getLocalDateKey,
  getMonthlyRewardsForMonth,
  isCheckInDateUnlocked,
  isFishingFarmQuest,
  isHauntedQuest,
  isNormalDailyQuest,
  isPokemonQuest,
  isSpecialEventQuest,
  pickRandomDailyQuestFromDb,
  pickRandomFishingFarmQuest,
  pickRandomHauntedQuest,
  pickRandomPokemonQuest,
  rollDreamDropsBatch,
  rollQuestCandyCount,
  rollQuestStarCount,
  rollRandomDreamRewards,
  rollSpecialQuestCandyCount,
  rollSpecialQuestDreamRewards,
  rollSpecialQuestStarCount,
  SPECIAL_QUEST_INTERVAL_MS,
  SPECIAL_QUEST_PROBABILITY,
  sumDreamDrops,
} from '../data/entertainmentData';
import {
  getMsUntilNextMidnight,
  resetDailyActivityLedgerIfNewDay,
} from '../utils/dailyReset';
import {
  mergePastryCategoriesStates,
  normalizePastryCategoriesState,
  normalizePastryCategoryItem,
  PASTRY_CATEGORIES_STORAGE_KEY,
  readPastryCategoriesState,
  sanitizeSubTypes,
  writePastryCategoriesState,
} from '../data/pastryCategoriesData';
import {
  compactCharacterForSync,
  dbService,
  filterDeletedCollections,
  getMovieSortTimestamp,
  mergeAndDedupeTags,
  mergeCharacterLists,
  mergeCustomCharImages,
  mergeMovieLists,
  mergePromptLists,
  mergeThemeVaultIntoSettings,
  normalizeEntertainmentState,
  type PermanentProgressVault,
  type PermanentThemeVault,
  PERMANENT_TAGS_VAULT_KEY,
  readPermanentProgressVault,
  readPromptsVault,
  readTagsVault,
  readThemeVault,
  sanitizeDeletedCollectionIds,
  sanitizeIdList,
  writeDeletedCharacterIdsSync,
  writePermanentProgressVault,
  writePromptsVault,
  writeTagsVault,
  writeThemeVault,
} from '../services/db';
import {
  bakeryAudio,
  downloadJsonFile,
  extractSafeYoutubeId,
  getNextDailyOffTimestamp,
  getNextMorningOpenTimestamp,
  isMusicQuietHours,
} from '../utils/helpers';
import { checkAppUpdateOnSync } from '../utils/pwaUpdate';
import { deriveCustomThemeVars, hexToHsl, normalizeHex } from '../utils/colorTheme';
import { getWebFontById } from '../data/fonts';
import {
  triggerCandyFireworksConfetti,
  triggerSealMagicEffect,
  triggerSparkleMagicBurst,
  triggerSweetMissionEffect,
} from '../utils/confetti';
import { generateDailyLuckyGiftDrop } from '../data/luckyGiftShopData';
import {
  getLevelFromExp,
  getLevelRewardSpec,
  MAX_ENTERTAINMENT_LEVEL,
  rollFeatureGrindExp,
} from '../utils/levelSystem';
import {
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
  DREAM_TIERS,
  mergeCandyDrops,
  mergeDreamDrops,
  mergeStarDrops,
  rollRandomCandyRewards,
  rollRandomStarRewards,
} from '../components/KonpeitoIcon';
import {
  hasAdoptedSpiritSpecies,
  isPermanentlyRemovedSpirit,
} from '../data/spiritCatalog';
import {
  CHECKIN_DAILY_BOX_ID,
  findMatchingCheckInBoxInInventory,
  getCheckInRewardBoxMeta,
  isOpenableGiftBox,
  rollGiftBoxOpening,
} from '../utils/giftBoxSystem';
import { normalizeLockedPrompts } from '../utils/promptOrder';
import { evaluateMemoryBadges, type MemoryBadgeDef } from '../data/memoryBadgesData';
import {
  ALLOWLISTED_LOCAL_MODULE_KEYS,
  applyMergedLocalModules,
  broadcastSyncSignal,
  clearOwnerSyncTimestamp,
  dispatchExternalLocalModulesSynced,
  extractOwnerThemeSnapshot,
  getOwnerSyncTimestamp,
  hasMeaningfulOwnerEntertainment,
  isWipedOrFreshGuestEntertainment,
  LOCAL_MODULES_SYNCED_EVENT,
  mergeDeviceAccountStores,
  mergeOwnerEntertainment,
  mergeOwnerSettings,
  mergeProfileSettings,
  notifyLocalModuleMutated,
  readLocalModulesSnapshot,
  setOwnerSyncModeActive,
  setOwnerSyncTimestampExact,
  stripCatalogFieldsForOwnerSync,
  subscribeSyncSignals,
  touchOwnerSyncTimestamp,
} from '../utils/appSync';

import { ToastMessage, useToastActions } from './ToastContext';
import { resolveKuromiSafeAvatar } from '../components/KuromiFaceLogo';
import { CurrencyVisualContext, type CurrencyVisualContextValue } from './CurrencyVisualContext';
import { publishCharacterReleaseNotice } from '../services/announcementsStore';
import { triggerOpenUpdateNotice } from '../utils/pwaUpdate';
import { useMidnightCursedMode } from '../utils/dreamNightStore';

export type { ToastMessage };

interface AdminStatusState {
  authenticated: boolean;
  needsFirstRunClaim: boolean;
  envConfigured: boolean;
}

interface BakeryContextValue {
  // Loading & Error
  loading: boolean;
  dbError: string | null;
  reloadData: () => Promise<void>;

  // Navigation
  route: AppRoute;
  setRoute: (r: AppRoute) => void;
  selectedCharacterId: string | null;
  openCharacterDetail: (id: string) => void;
  openCharacterEditor: (id?: string | null) => void;
  vaultGenreFilter: string | null;
  setVaultGenreFilter: (g: string | null) => void;
  activeEntertainmentLocation: string | null;
  setActiveEntertainmentLocation: (locId: string | null) => void;

  // Owner / Admin Auth (Strictly locked for Guests!)
  isAdmin: boolean;
  hasExpressBackend: boolean;
  isOwnerBgLocked: boolean;
  adminStatus: AdminStatusState;
  adminModalOpen: boolean;
  setAdminModalOpen: (open: boolean) => void;
  refreshAdminStatus: () => Promise<void>;
  claimAdminPasscode: (email: string, passcode: string) => Promise<{ ok: boolean; message: string }>;
  loginAdminPasscode: (email: string, passcode: string) => Promise<{ ok: boolean; message: string }>;
  logoutAdmin: () => Promise<void>;
  requireAdmin: (actionLabel?: string) => boolean;
  getAdminRequestHeaders: (extra?: Record<string, string>) => HeadersInit;
  cloudAuthReady: boolean;
  isCloudOwner: boolean;
  cloudSyncEmail: string | null;
  cloudSyncBusy: boolean;
  lastCloudSyncError: string | null;
  connectCloudSync: () => Promise<boolean>;
  disconnectCloudSync: () => Promise<void>;

  // Passwordless Device User Account (IndexedDB-only, zero backend, zero localStorage, zero quota)
  userAccountStore: DeviceUserAccountStore;
  activeUserAccount: DeviceUserAccount | null;
  userAccountModalOpen: boolean;
  setUserAccountModalOpen: (v: boolean) => void;
  loginOrCreateDeviceAccount: (payload: {
    displayName: string;
    nickname?: string;
    avatarUrl?: string;
    frameId?: string;
    sealMotto?: string;
  }) => DeviceUserAccount | null;
  updateActiveDeviceAccount: (
    patch: Partial<
      Pick<
        DeviceUserAccount,
        'displayName' | 'nickname' | 'avatarUrl' | 'frameId' | 'sealMotto'
      >
    >
  ) => void;
  switchDeviceAccount: (accountId: string) => void;
  logoutDeviceAccount: () => void;
  deleteDeviceAccount: (accountId: string) => void;

  // Data Entities
  characters: Character[];
  collections: CollectionItem[];
  worlds: WorldItem[];
  tags: TagItem[];
  pastryCategories: PastryCategoryItem[];
  templates: CharacterTemplate[];
  chats: ChatSession[];
  settings: AppSettings;
  entertainment: EntertainmentState;
  backups: BackupSnapshot[];

  // Character CRUD (Admin-only mutations except local favorite toggle)
  saveCharacter: (char: Character, changeSummary?: string) => Promise<boolean>;
  deleteCharacter: (id: string) => Promise<boolean>;
  duplicateCharacter: (id: string) => Character | null;
  toggleFavoriteCharacter: (id: string) => void;
  restoreCharacterVersion: (charId: string, versionId: string) => Promise<boolean>;
  clearDemoData: () => Promise<void>;
  generateOpeningScene: (
    payload: OpeningSceneGenRequest
  ) => Promise<
    | { ok: true; title: string; content: string }
    | { ok: false; error: string; retryAfterSeconds?: number }
  >;
  generateMechanicsDetails: (
    payload: MechanicsDetailGenRequest
  ) => Promise<
    | {
        ok: true;
        narratorStyle?: string;
        mechanics?: string;
        questSystem?: string;
      }
    | { ok: false; error: string; retryAfterSeconds?: number }
  >;

  // Tags, Collections, Worlds, Templates (Admin-only)
  saveTag: (tag: TagItem) => boolean;
  deleteTag: (id: string) => boolean;
  savePastryCategory: (category: PastryCategoryItem) => boolean;
  deletePastryCategory: (id: string, reassignToCategoryId?: string) => boolean;
  movePastryCategory: (id: string, direction: -1 | 1) => boolean;
  assignCharactersToPastryCategory: (
    characterIds: string[],
    categoryId: string | undefined,
    subTypes?: string[],
    mode?: 'replace' | 'add-subtypes'
  ) => Promise<boolean>;
  saveCollection: (col: CollectionItem) => boolean;
  deleteCollection: (id: string) => boolean;
  assignCharacterToCollection: (charId: string, colId: string) => boolean;
  saveWorld: (world: WorldItem) => boolean;
  deleteWorld: (id: string) => boolean;
  saveTemplate: (tpl: CharacterTemplate) => boolean;
  deleteTemplate: (id: string) => boolean;

  // Chats (Open for visitors & admin)
  createChatSession: (characterId: string) => ChatSession;
  appendChatMessage: (sessionId: string, role: 'user' | 'model', content: string) => void;
  deleteChatSession: (sessionId: string) => void;

  // Settings & Backup
  updateSettings: (updater: (prev: AppSettings) => AppSettings, adminOnly?: boolean) => boolean;
  createBackupSnapshot: () => BackupSnapshot | null;
  restoreFromPayload: (
    payload: Partial<ExportPayload>,
    conflictMode: 'overwrite' | 'duplicate' | 'skip'
  ) => { importedCount: number };
  clearAllData: () => Promise<boolean>;
  getExportPayload: () => ExportPayload;
  exportBackupJson: (mode?: 'full' | 'chars-music') => void;
  importBackupJson: (
    raw: unknown,
    options?: { conflictMode?: 'overwrite' | 'duplicate' | 'skip' }
  ) => { ok: boolean; importedChars: number; importedTracks: number; summary: string };

  // Entertainment, Economy, Spirits & Music
  updateEntertainment: (updater: (prev: EntertainmentState) => EntertainmentState) => void;
  rewardActivity: (opts: {
    locationId: string;
    coins: number;
    exp: number;
    item?: Omit<InventoryItem, 'quantity'>;
    spiritExp?: number;
    badge?: string;
    toastText?: string;
  }) => { dreamTotal: number; candyTotal: number; starTotal: number; expGained: number };
  claimMonthlyCheckIn: (day: number, monthKey?: string) => boolean;
  claimAllUnlockedCheckIns: () => number;
  openGiftBox: (itemId: string, count?: number) => GiftBoxOpenResult | null;
  claimDailyQuest: (questId: string) => boolean;
  claimLevelReward: (level: number) => boolean;
  claimAllUnlockedLevelRewards: () => number;
  luckyGiftModalOpen: boolean;
  setLuckyGiftModalOpen: (v: boolean) => void;
  hasUnclaimedDailyLuckyGift: boolean;
  claimDailyLuckyGift: (boxIndex?: number) => LuckyGiftDropResult | null;
  toggleSparkleMagic: (next?: boolean) => void;
  castSparkleMagicBurst: (origin?: { x: number; y: number }, label?: string) => void;
  suggestNewDailyQuest: (
    questId?: string,
    scope?: 'normal' | 'special' | 'haunted' | 'pokemon' | 'fishing-farm'
  ) => boolean;
  spawnRandomDailyQuest: () => boolean;
  spawnRandomSpecialQuest: () => boolean;
  spawnRandomHauntedQuest: () => boolean;
  spawnRandomPokemonQuest: () => boolean;
  spawnRandomFishingFarmQuest: () => boolean;
  checkHourlySpecialQuestSpawn: (opts?: {
    forceSpawn?: boolean;
    forcedCategory?: 'holiday' | 'surprise';
  }) => DailyQuest | null;
  markDailyQuestsSeen: (questId?: string) => void;
  interactWithSpirit: (
    spiritId: string,
    action: 'feed' | 'care' | 'train' | 'play' | 'rename' | 'favorite' | 'equip',
    payload?: string
  ) => void;
  adoptSpirit: (spirit: Omit<SpiritPet, 'id' | 'adoptedAt'>) => boolean;

  // Máy Nghe Nhạc shared state (unlocked listening for guests; add/delete strictly Admin-only)
  currentTrackId: string;
  isPlayingMusic: boolean;
  sealBgmEnabled: boolean;
  setSealBgmEnabled: (enabled: boolean) => void;
  sealBgmActive: boolean;
  autoPlayMusic: boolean;
  setAutoPlayMusic: (enabled: boolean) => void;
  musicShuffleEnabled: boolean;
  setMusicShuffleEnabled: (enabled: boolean) => void;
  musicAutoScheduleEnabled: boolean;
  setMusicAutoScheduleEnabled: (enabled: boolean) => void;
  musicOffTime: { hour: number; minute: number };
  setMusicOffTime: (hour: number, minute: number) => void;
  musicSleepUntilTs: number;
  setMusicSleepUntil6am: (enabled: boolean) => void;
  isMusicQuietWindow: boolean;
  musicAwaitingInteraction: boolean;
  musicVolume: number;
  setMusicVolume: (v: number) => void;
  playTrack: (trackId?: string) => void;
  togglePlayMusic: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  toggleFavoriteTrack: (trackId: string) => void;
  refreshSharedMusicTracks: () => Promise<void>;
  addAdminMusicTrack: (track: {
    title: string;
    artist: string;
    youtubeUrl?: string;
    zone: string;
    playlist: string;
    genre?: MusicGenre;
  }) => Promise<{ ok: boolean; message: string }>;
  updateAdminMusicTrackGenre: (trackId: string, genre: MusicGenre) => Promise<boolean>;
  deleteAdminMusicTrack: (trackId: string) => Promise<boolean>;
  deleteAllPresetMusicTracks: () => Promise<boolean>;

  // Prompt Vault Store (Admin-only write/edit/delete, Guest read-only)
  savePromptItem: (prompt: PromptItem) => boolean;
  deletePromptItem: (id: string) => boolean;
  incrementPromptUseCount: (id: string) => void;
  renamePromptFolder: (
    category: 'important' | 'entertainment',
    oldName: string,
    newName: string
  ) => boolean;

  // Custom Character Image Vault (Admin-only write/edit/delete, Guest read-only)
  saveCustomCharImage: (img: CustomCharImage) => boolean;
  deleteCustomCharImage: (id: string) => boolean;

  // Quick Search & Toasts
  quickSearchOpen: boolean;
  setQuickSearchOpen: (v: boolean) => void;
  pushToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Dynamic background color
  activeDynamicBg: string;

  // Owner Web ↔ App Full Sync
  lastOwnerSyncAt: number | null;
  isSyncingOwner: boolean;
  syncOwnerNow: () => Promise<boolean>;
}

const BakeryContext = createContext<BakeryContextValue | null>(null);

const MUSIC_VAULT_STORAGE_KEY = 'tbgm_shared_music_vault_v1';
const PRESET_MUSIC_TRACK_ID_SET = new Set(['track-1', 'track-2', 'track-3', 'track-4']);

interface LocalMusicVault {
  tracks: MusicTrack[];
  deletedPresetIds: string[];
  deletedTrackIds: string[];
}

function readMusicVault(): LocalMusicVault {
  if (typeof window === 'undefined') {
    return { tracks: [], deletedPresetIds: [], deletedTrackIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(MUSIC_VAULT_STORAGE_KEY);
    if (!raw) return { tracks: [], deletedPresetIds: [], deletedTrackIds: [] };
    const parsed = JSON.parse(raw) as Partial<LocalMusicVault>;
    const tracks = Array.isArray(parsed.tracks)
      ? parsed.tracks.filter(
          (t): t is MusicTrack =>
            Boolean(t && typeof t.id === 'string' && typeof t.title === 'string')
        )
      : [];
    const deletedPresetIds = Array.isArray(parsed.deletedPresetIds)
      ? Array.from(new Set(parsed.deletedPresetIds.map((id) => String(id).trim()).filter(Boolean)))
      : [];
    const deletedTrackIds = Array.isArray(parsed.deletedTrackIds)
      ? Array.from(new Set(parsed.deletedTrackIds.map((id) => String(id).trim()).filter(Boolean)))
      : [];
    return { tracks, deletedPresetIds, deletedTrackIds };
  } catch {
    return { tracks: [], deletedPresetIds: [], deletedTrackIds: [] };
  }
}

function writeMusicVault(
  tracks: MusicTrack[],
  deletedPresetIds: string[] = [],
  deletedTrackIds: string[] = []
): void {
  if (typeof window === 'undefined' || !Array.isArray(tracks)) return;
  try {
    const payload: LocalMusicVault = {
      tracks: tracks.slice(0, 300),
      deletedPresetIds: Array.from(new Set(deletedPresetIds.map((id) => String(id).trim()).filter(Boolean))),
      deletedTrackIds: Array.from(new Set(deletedTrackIds.map((id) => String(id).trim()).filter(Boolean))),
    };
    window.localStorage.setItem(MUSIC_VAULT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors in restricted WebViews
  }
}

function isCustomMusicTrack(track: MusicTrack): boolean {
  return !track.isPreset && !PRESET_MUSIC_TRACK_ID_SET.has(track.id);
}

function getClientTrackTimestamp(track: MusicTrack, fallbackIndex: number): number {
  const tsMatch = /^track-(\d{10,})-/.exec(track.id);
  if (tsMatch) {
    const parsed = Number(tsMatch[1]);
    if (Number.isFinite(parsed)) return parsed;
  }
  const presetMatch = /^track-(\d+)$/.exec(track.id);
  if (presetMatch) {
    return Number(presetMatch[1]);
  }
  return Number.MAX_SAFE_INTEGER - 100000 + fallbackIndex;
}

function sortMusicTracksChronologically(tracks: MusicTrack[]): MusicTrack[] {
  return tracks
    .map((track, idx) => ({ track, idx, ts: getClientTrackTimestamp(track, idx) }))
    .sort((a, b) => (a.ts !== b.ts ? a.ts - b.ts : a.idx - b.idx))
    .map((entry) => entry.track);
}

function mergeMusicStates(params: {
  serverTracks?: MusicTrack[];
  localTracks?: MusicTrack[];
  vaultTracks?: MusicTrack[];
  deletedPresetIdsLists: Array<string[] | undefined>;
  deletedTrackIdsLists: Array<string[] | undefined>;
}): {
  tracks: MusicTrack[];
  deletedPresetIds: string[];
  deletedTrackIds: string[];
  serverMissingCustomTracks: MusicTrack[];
} {
  const deletedPresetIds = Array.from(
    new Set(
      params.deletedPresetIdsLists
        .flatMap((list) => (Array.isArray(list) ? list : []))
        .map((id) => String(id).trim())
        .filter((id) => PRESET_MUSIC_TRACK_ID_SET.has(id))
    )
  );
  const deletedTrackIds = Array.from(
    new Set(
      params.deletedTrackIdsLists
        .flatMap((list) => (Array.isArray(list) ? list : []))
        .map((id) => String(id).trim())
        .filter(Boolean)
    )
  );
  const deletedSet = new Set([...deletedPresetIds, ...deletedTrackIds]);

  const serverList = Array.isArray(params.serverTracks) ? params.serverTracks : [];
  const serverIdSet = new Set(serverList.map((t) => t.id));

  // Collect custom tracks present locally or in vault that the server does NOT have
  // (e.g. after a preview container restart) while strictly honoring explicit deletions.
  const missingCustomById = new Map<string, MusicTrack>();
  const localAndVault = [
    ...(Array.isArray(params.localTracks) ? params.localTracks : []),
    ...(Array.isArray(params.vaultTracks) ? params.vaultTracks : []),
  ];
  for (const t of localAndVault) {
    if (!t || typeof t.id !== 'string' || typeof t.title !== 'string') continue;
    if (deletedSet.has(t.id)) continue;
    if (!isCustomMusicTrack(t)) continue;
    if (!serverIdSet.has(t.id) && !missingCustomById.has(t.id)) {
      missingCustomById.set(t.id, t);
    }
  }
  const serverMissingCustomTracks = Array.from(missingCustomById.values());

  const mergedById = new Map<string, MusicTrack>();
  const ordered: MusicTrack[] = [];

  // Keep missing custom tracks first (newest-first), then server tracks, then remaining non-deleted local presets if server list was empty
  for (const t of serverMissingCustomTracks) {
    if (!mergedById.has(t.id)) {
      mergedById.set(t.id, t);
      ordered.push(t);
    }
  }

  for (const t of serverList) {
    if (!t || typeof t.id !== 'string' || deletedSet.has(t.id)) continue;
    if (!mergedById.has(t.id)) {
      mergedById.set(t.id, t);
      ordered.push(t);
    }
  }

  if (serverList.length === 0) {
    for (const t of localAndVault) {
      if (!t || typeof t.id !== 'string' || deletedSet.has(t.id)) continue;
      if (!mergedById.has(t.id)) {
        mergedById.set(t.id, t);
        ordered.push(t);
      }
    }
  }

  const orderedSorted = sortMusicTracksChronologically(ordered);

  return {
    tracks: orderedSorted,
    deletedPresetIds,
    deletedTrackIds,
    serverMissingCustomTracks,
  };
}

export const BakeryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Start ready immediately so guests get instant 0ms first paint while storage & server sync in background
  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const midnightMode = useMidnightCursedMode();

  const [route, setRouteState] = useState<AppRoute>('home');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const pendingUrlCharIdRef = useRef<string | null>(
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('char')?.trim() || null
      : null
  );
  const [vaultGenreFilter, setVaultGenreFilter] = useState<string | null>(null);
  const [activeEntertainmentLocation, setActiveEntertainmentLocation] = useState<string | null>(null);

  const [characters, setCharacters] = useState<Character[]>(DEFAULT_DEMO_CHARACTERS);
  const [deletedCharacterIds, setDeletedCharacterIds] = useState<string[]>(() =>
    dbService.readSyncDeletedCharacterIds()
  );
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [deletedCollectionIds, setDeletedCollectionIds] = useState<string[]>(() =>
    dbService.readSyncDeletedCollectionIds()
  );
  const [worlds, setWorlds] = useState<WorldItem[]>(DEFAULT_WORLDS);
  const [tags, setTags] = useState<TagItem[]>(DEFAULT_TAGS);
  const [deletedTagNames, setDeletedTagNames] = useState<string[]>([]);
  const [pastryCategoriesState, setPastryCategoriesState] = useState<PastryCategoriesVaultState>(
    () => readPastryCategoriesState()
  );
  const pastryCategories = pastryCategoriesState.categories;
  const pastryCategoriesStateRef = useRef(pastryCategoriesState);
  pastryCategoriesStateRef.current = pastryCategoriesState;
  const [templates, setTemplates] = useState<CharacterTemplate[]>(DEFAULT_TEMPLATES);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [settings, setSettings] = useState<AppSettings>(() =>
    mergeThemeVaultIntoSettings(DEFAULT_SETTINGS, readThemeVault())
  );
  const [entertainment, setEntertainment] = useState<EntertainmentState>(() =>
    normalizeEntertainmentState(null)
  );
  const [backups, setBackups] = useState<BackupSnapshot[]>([]);
  const dbHydratedRef = useRef(false);
  const initialCatalogSyncDoneRef = useRef(false);
  const serverCatalogInitializedRef = useRef(false);
  const serverCatalogUpdatedAtRef = useRef(0);
  const serverCatalogSnapshotRef = useRef<{
    initialized: boolean;
    updatedAt: number;
    characters?: Character[];
    deletedCharacterIds?: string[];
    collections?: CollectionItem[];
    deletedCollectionIds?: string[];
    worlds?: WorldItem[];
    tags?: TagItem[];
    deletedTagNames?: string[];
    pastryCategories?: PastryCategoryItem[];
    deletedPastryCategoryIds?: string[];
    prompts?: PromptItem[];
    deletedPromptIds?: string[];
    customCharacterImages?: CustomCharImage[];
    deletedCustomImageIds?: string[];
  } | null>(null);
  const localServerCharsRef = useRef<Map<string, number> | null>(null);
  const localServerDeletedCharCountRef = useRef(0);
  const serverMusicTracksRef = useRef<{
    tracks: MusicTrack[];
    deletedPresetIds: string[];
    deletedTrackIds: string[];
  } | null>(null);
  const serverPermanentProgressRef = useRef<PermanentProgressVault | null>(null);
  const musicSyncInFlightRef = useRef(false);
  const publishTimerRef = useRef<number | null>(null);
  const publishCatalogRetryTimerRef = useRef<number | null>(null);
  const publishCatalogNowRef = useRef<
    (overrides?: {
      characters?: Character[];
      deletedCharacterIds?: string[];
      collections?: CollectionItem[];
      deletedCollectionIds?: string[];
      worlds?: WorldItem[];
      tags?: TagItem[];
      deletedTagNames?: string[];
      pastryCategories?: PastryCategoryItem[];
      deletedPastryCategoryIds?: string[];
      prompts?: PromptItem[];
      deletedPromptIds?: string[];
      customCharacterImages?: CustomCharImage[];
      deletedCustomImageIds?: string[];
      useKeepalive?: boolean;
      retryOnFail?: boolean;
    }) => Promise<boolean>
  >(async () => false);
  const catalogRetryTimerRef = useRef<number | null>(null);
  const charactersRef = useRef(characters);
  charactersRef.current = characters;
  const deletedCharacterIdsRef = useRef(deletedCharacterIds);
  deletedCharacterIdsRef.current = deletedCharacterIds;
  const tagsRef = useRef(tags);
  tagsRef.current = tags;
  const deletedTagNamesRef = useRef(deletedTagNames);
  deletedTagNamesRef.current = deletedTagNames;
  const entertainmentRef = useRef(entertainment);
  entertainmentRef.current = entertainment;
  const collectionsRef = useRef(collections);
  collectionsRef.current = collections;
  const deletedCollectionIdsRef = useRef(deletedCollectionIds);
  deletedCollectionIdsRef.current = deletedCollectionIds;
  const worldsRef = useRef(worlds);
  worldsRef.current = worlds;
  const templatesRef = useRef(templates);
  templatesRef.current = templates;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Admin state — token lives ONLY in JS memory (never localStorage)
  const adminTokenRef = useRef<string | null>(null);
  const adminAuthSeqRef = useRef(0);
  const googleAuthExchangeInFlightRef = useRef(false);
  const entSaveTimerRef = useRef<number | null>(null);
  const permanentProgressSyncTimerRef = useRef<number | null>(null);
  const pendingPermanentProgressRef = useRef<{ explicitEquip: boolean; syncServer: boolean } | null>(null);
  const pendingPermanentSyncTriggerRef = useRef<{ explicitEquip: boolean } | null>(null);
  const pendingMemoryBadgeToastsRef = useRef<MemoryBadgeDef[]>([]);
  const pendingCheckInKeysRef = useRef<Set<string>>(new Set());
  const pendingFullCheckInLockUntilRef = useRef<number>(0);
  const settingsSaveTimerRef = useRef<number | null>(null);
  const ownerFullSyncInitializedRef = useRef(false);
  const ownerFullSyncInFlightRef = useRef(false);
  const ownerFullSyncTimerRef = useRef<number | null>(null);
  const ownerDataUpdatedAtRef = useRef<number>(getOwnerSyncTimestamp());
  const skipNextOwnerPushRef = useRef(false);
  const skipNextMoviesCloudPushRef = useRef(false);
  const skipNextCloudOwnerSyncPushRef = useRef(false);
  const cloudOwnerSyncPulledRef = useRef(false);
  const prevMoviesSigRef = useRef('');
  const [lastOwnerSyncAt, setLastOwnerSyncAt] = useState<number | null>(null);
  const [isSyncingOwner, setIsSyncingOwner] = useState(false);
  const [adminStatus, setAdminStatus] = useState<AdminStatusState>({
    authenticated: false,
    needsFirstRunClaim: false,
    envConfigured: false,
  });
  const [adminChecked, setAdminChecked] = useState(false);
  const [hasExpressBackend, setHasExpressBackend] = useState(true);
  const hasExpressBackendRef = useRef(true);
  const [dbHydrated, setDbHydrated] = useState(false);
  const isAdminRef = useRef(false);
  isAdminRef.current = adminStatus.authenticated;
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  // Cloud Firestore real-time sync state (bridges App ais-pre <-> Web ais-dev)
  const [cloudAuthReady, setCloudAuthReady] = useState(false);
  const [isCloudOwner, setIsCloudOwner] = useState<boolean>(() =>
    isVerifiedOwnerUser(auth.currentUser)
  );
  const isCloudOwnerRef = useRef(isCloudOwner);
  isCloudOwnerRef.current = isCloudOwner;
  const [cloudSyncEmail, setCloudSyncEmail] = useState<string | null>(
    auth.currentUser?.email || null
  );
  const [cloudSyncBusy, setCloudSyncBusy] = useState(false);
  const [lastCloudSyncError, setLastCloudSyncError] = useState<string | null>(null);
  const [cloudListenerGen, setCloudListenerGen] = useState(0);

  const reconcileTagsWithCharacters = useCallback(
    (
      chars: Character[],
      currentTags: TagItem[],
      currentDeletedTags: string[]
    ): { tags: TagItem[]; deletedTagNames: string[]; changed: boolean } => {
      const hardBlocked = new Set(PERMANENTLY_REMOVED_TAG_NAMES.map((n) => n.toLowerCase()));
      const existingNames = new Set(currentTags.map((t) => t.name.trim().toLowerCase()));
      const additions: TagItem[] = [];
      const revivedKeys = new Set<string>();
      const baseNow = Date.now();
      let idx = 0;

      for (const ch of chars) {
        const genreClean = typeof ch.genre === 'string' ? ch.genre.trim() : '';
        const genreKey = genreClean.toLowerCase();
        const candidates = [
          ...(genreClean ? [genreClean] : []),
          ...(Array.isArray(ch.tags) ? ch.tags : []),
        ];
        for (const rawName of candidates) {
          if (typeof rawName !== 'string') continue;
          const cleanName = rawName.trim();
          if (!cleanName) continue;
          const key = cleanName.toLowerCase();
          if (hardBlocked.has(key) || existingNames.has(key)) continue;
          existingNames.add(key);
          revivedKeys.add(key);
          additions.push({
            id: `tag-sync-${baseNow}-${idx++}-${Math.random().toString(36).slice(2, 6)}`,
            name: cleanName,
            color: '#ffe0ec',
            icon: '',
            isGenre: Boolean(genreKey && genreKey === key),
          });
        }
      }

      if (additions.length === 0) {
        return { tags: currentTags, deletedTagNames: currentDeletedTags, changed: false };
      }

      const nextDeletedTags = currentDeletedTags.filter((n) => !revivedKeys.has(n.toLowerCase()));
      const nextTags = mergeAndDedupeTags([...currentTags, ...additions], nextDeletedTags);
      return { tags: nextTags, deletedTagNames: nextDeletedTags, changed: true };
    },
    []
  );

  // Passwordless Device User Account (auto-saved strictly in IndexedDB on this device)
  const [userAccountStore, setUserAccountStore] = useState<DeviceUserAccountStore>({
    activeAccountId: null,
    accounts: [],
  });
  const userAccountStoreRef = useRef(userAccountStore);
  userAccountStoreRef.current = userAccountStore;
  const [userAccountModalOpen, setUserAccountModalOpen] = useState(false);
  const [luckyGiftModalOpen, setLuckyGiftModalOpen] = useState(false);
  const hasPromptedUserGateRef = useRef(false);
  const hasAutoPromptedLuckyGiftTodayRef = useRef<string | null>(null);

  const activeUserAccount = useMemo(() => {
    if (!userAccountStore.activeAccountId) return null;
    return (
      userAccountStore.accounts.find((a) => a.id === userAccountStore.activeAccountId) || null
    );
  }, [userAccountStore]);

  const getAdminRequestHeaders = useCallback((extra?: Record<string, string>): HeadersInit => {
    const headers: Record<string, string> = {
      'X-Requested-With': 'TBGM-Admin',
      ...extra,
    };
    if (adminTokenRef.current) {
      headers.Authorization = `Bearer ${adminTokenRef.current}`;
    }
    return headers;
  }, []);

  // Music state — automatically plays on site entry when autoPlayMusic is enabled (default: true),
  // while respecting both the instant Sleep-Until-06:00 mode and customizable Daily Off / 06:00 On schedule.
  const [autoPlayMusic, setAutoPlayMusicState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('tbgm_music_autoplay');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const autoPlayMusicRef = useRef(autoPlayMusic);
  autoPlayMusicRef.current = autoPlayMusic;

  const [musicShuffleEnabled, setMusicShuffleEnabledState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('tbgm_music_shuffle');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const musicShuffleRef = useRef(musicShuffleEnabled);
  musicShuffleRef.current = musicShuffleEnabled;

  const recentRandomTrackIdsRef = useRef<string[]>([]);
  const userPickedTrackRef = useRef(false);

  const readLastRandomTrackId = (): string | null => {
    try {
      return window.localStorage.getItem('tbgm_last_random_track_id');
    } catch {
      return null;
    }
  };

  const persistLastRandomTrackId = (id: string) => {
    try {
      if (id) {
        window.localStorage.setItem('tbgm_last_random_track_id', id);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const pickRandomTrackId = useCallback(
    (list: MusicTrack[], excludeId?: string | null): string => {
      if (list.length === 0) return '';
      if (list.length === 1) {
        persistLastRandomTrackId(list[0].id);
        return list[0].id;
      }

      const recentSet = new Set(recentRandomTrackIdsRef.current);
      if (excludeId) recentSet.add(excludeId);

      let pool = list.filter((t) => !recentSet.has(t.id));
      if (pool.length === 0) {
        // Cycle completed: reset history while still avoiding immediate repeat
        recentRandomTrackIdsRef.current = excludeId ? [excludeId] : [];
        pool = excludeId ? list.filter((t) => t.id !== excludeId) : list;
      }
      if (pool.length === 0) {
        pool = list;
      }

      const chosen = pool[Math.floor(Math.random() * pool.length)];
      recentRandomTrackIdsRef.current = [
        ...recentRandomTrackIdsRef.current.slice(-(Math.max(1, list.length - 1))),
        chosen.id,
      ];
      persistLastRandomTrackId(chosen.id);
      return chosen.id;
    },
    []
  );

  const [musicOffTime, setMusicOffTimeState] = useState<{ hour: number; minute: number }>(() => {
    try {
      const saved = window.localStorage.getItem('tbgm_music_off_time');
      if (saved && /^\d{1,2}:\d{1,2}$/.test(saved)) {
        const [h, m] = saved.split(':').map(Number);
        if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
          return { hour: h, minute: m };
        }
      }
    } catch {
      // Ignore storage errors
    }
    return { hour: 21, minute: 0 };
  });
  const musicOffTimeRef = useRef(musicOffTime);
  musicOffTimeRef.current = musicOffTime;

  const [musicAutoScheduleEnabled, setMusicAutoScheduleEnabledState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('tbgm_music_auto_schedule');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const musicAutoScheduleRef = useRef(musicAutoScheduleEnabled);
  musicAutoScheduleRef.current = musicAutoScheduleEnabled;

  const [musicSleepUntilTs, setMusicSleepUntilTsState] = useState<number>(() => {
    try {
      const raw = Number(window.localStorage.getItem('tbgm_music_sleep_until_ts') || 0);
      if (Number.isFinite(raw) && raw > Date.now()) {
        return raw;
      }
      if (raw > 0) {
        window.localStorage.removeItem('tbgm_music_sleep_until_ts');
      }
    } catch {
      // Ignore storage errors
    }
    return 0;
  });
  const musicSleepUntilRef = useRef(musicSleepUntilTs);
  musicSleepUntilRef.current = musicSleepUntilTs;

  const initialQuiet = isMusicQuietHours(
    new Date(),
    musicOffTime.hour,
    musicOffTime.minute,
    6,
    0
  );
  const [isMusicQuietWindow, setIsMusicQuietWindow] = useState<boolean>(initialQuiet);
  const lastSchedulePeriodRef = useRef<'quiet' | 'open'>(initialQuiet ? 'quiet' : 'open');
  const autoMutedByNightScheduleRef = useRef<boolean>(initialQuiet);

  const userPausedMusicRef = useRef(false);
  const [currentTrackId, setCurrentTrackId] = useState<string>('');
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(() => {
    if (musicSleepUntilTs > Date.now()) return false;
    try {
      const autoSaved = window.localStorage.getItem('tbgm_music_autoplay');
      const autoOn = autoSaved === null ? true : autoSaved === 'true';
      const schedSaved = window.localStorage.getItem('tbgm_music_auto_schedule');
      const schedOn = schedSaved === null ? true : schedSaved === 'true';
      return autoOn && !(schedOn && initialQuiet);
    } catch {
      return !initialQuiet;
    }
  });
  const [musicAwaitingInteraction, setMusicAwaitingInteraction] = useState<boolean>(() => {
    if (musicSleepUntilTs > Date.now()) return false;
    try {
      const autoSaved = window.localStorage.getItem('tbgm_music_autoplay');
      const autoOn = autoSaved === null ? true : autoSaved === 'true';
      const schedSaved = window.localStorage.getItem('tbgm_music_auto_schedule');
      const schedOn = schedSaved === null ? true : schedSaved === 'true';
      return autoOn && !(schedOn && initialQuiet);
    } catch {
      return !initialQuiet;
    }
  });
  const [musicVolume, setMusicVolumeState] = useState(0.45);
  const [sealBgmEnabled, setSealBgmEnabledState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('tbgm_seal_bgm_enabled');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const setSealBgmEnabled = useCallback((enabled: boolean) => {
    setSealBgmEnabledState(enabled);
    try {
      window.localStorage.setItem('tbgm_seal_bgm_enabled', String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);
  const sealBgmActive = userAccountModalOpen && sealBgmEnabled;

  const clearMusicSleepHold = useCallback(() => {
    setMusicSleepUntilTsState(0);
    musicSleepUntilRef.current = 0;
    try {
      window.localStorage.removeItem('tbgm_music_sleep_until_ts');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setAutoPlayMusic = useCallback((enabled: boolean) => {
    setAutoPlayMusicState(enabled);
    autoPlayMusicRef.current = enabled;
    try {
      window.localStorage.setItem('tbgm_music_autoplay', String(enabled));
    } catch {
      // Ignore storage errors in restricted WebViews
    }
    if (enabled && entertainmentRef.current.musicTracks.length > 0) {
      if (musicSleepUntilRef.current > Date.now()) {
        return;
      }
      const quietNow = isMusicQuietHours(
        new Date(),
        musicOffTimeRef.current.hour,
        musicOffTimeRef.current.minute,
        6,
        0
      );
      if (musicAutoScheduleRef.current && quietNow) {
        return;
      }
      userPausedMusicRef.current = false;
      setCurrentTrackId((prevId) => {
        const list = entertainmentRef.current.musicTracks;
        if (prevId && list.some((t) => t.id === prevId)) return prevId;
        return musicShuffleRef.current
          ? pickRandomTrackId(list, readLastRandomTrackId())
          : list[0]?.id || '';
      });
      setIsPlayingMusic(true);
      void bakeryAudio.unlock().then((unlocked) => {
        if (unlocked) setMusicAwaitingInteraction(false);
      });
    }
  }, [pickRandomTrackId]);

  const setMusicShuffleEnabled = useCallback((enabled: boolean) => {
    setMusicShuffleEnabledState(enabled);
    musicShuffleRef.current = enabled;
    try {
      window.localStorage.setItem('tbgm_music_shuffle', String(enabled));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Quick search & isolated toast actions (toasts state no longer re-renders BakeryContext tree)
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const { pushToast, dismissToast } = useToastActions();

  const setMusicSleepUntil6am = useCallback(
    (enabled: boolean) => {
      if (enabled) {
        const now = new Date();
        const targetTs = getNextMorningOpenTimestamp(now, 6, 0);
        setMusicSleepUntilTsState(targetTs);
        musicSleepUntilRef.current = targetTs;
        try {
          window.localStorage.setItem('tbgm_music_sleep_until_ts', String(targetTs));
        } catch {
          // Ignore storage errors
        }
        userPausedMusicRef.current = false;
        autoMutedByNightScheduleRef.current = true;
        setIsPlayingMusic(false);
        setMusicAwaitingInteraction(false);
        bakeryAudio.stop();
        const isBefore6Today = now.getHours() < 6;
        pushToast(
          `🌙 Đã tự động tắt nhạc! Đúng 06:00 sáng ${isBefore6Today ? 'hôm nay' : 'ngày mai'} sẽ tự mở lại 🎵`,
          'info'
        );
      } else {
        clearMusicSleepHold();
        autoMutedByNightScheduleRef.current = false;
        pushToast('🎵 Đã tắt chế độ ngủ chờ 06:00 sáng.', 'info');
      }
    },
    [clearMusicSleepHold, pushToast]
  );

  const setMusicOffTime = useCallback(
    (hour: number, minute: number) => {
      const h = Math.max(0, Math.min(23, Math.floor(hour)));
      const m = Math.max(0, Math.min(59, Math.floor(minute)));
      setMusicOffTimeState({ hour: h, minute: m });
      musicOffTimeRef.current = { hour: h, minute: m };
      const label = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      try {
        window.localStorage.setItem('tbgm_music_off_time', label);
      } catch {
        // Ignore storage errors
      }
      const quiet = isMusicQuietHours(new Date(), h, m, 6, 0);
      setIsMusicQuietWindow(quiet);
      lastSchedulePeriodRef.current = quiet ? 'quiet' : 'open';
      if (musicAutoScheduleRef.current && quiet) {
        autoMutedByNightScheduleRef.current = true;
        setIsPlayingMusic(false);
        setMusicAwaitingInteraction(false);
        bakeryAudio.stop();
        pushToast(`⏰ Đã đặt giờ tự tắt nhạc lúc ${label} · Đúng 06:00 mở lại (đang trong giờ nghỉ).`, 'info');
      } else {
        pushToast(`⏰ Đã đặt lịch hằng ngày: tự tắt lúc ${label} · mở lại đúng 06:00 sáng!`, 'sparkle');
      }
    },
    [pushToast]
  );

  const setMusicAutoScheduleEnabled = useCallback(
    (enabled: boolean) => {
      setMusicAutoScheduleEnabledState(enabled);
      musicAutoScheduleRef.current = enabled;
      try {
        window.localStorage.setItem('tbgm_music_auto_schedule', String(enabled));
      } catch {
        // Ignore storage errors in restricted WebViews
      }
      const { hour, minute } = musicOffTimeRef.current;
      const offLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      const quiet = isMusicQuietHours(new Date(), hour, minute, 6, 0);
      setIsMusicQuietWindow(quiet);
      lastSchedulePeriodRef.current = quiet ? 'quiet' : 'open';
      if (enabled && quiet) {
        autoMutedByNightScheduleRef.current = true;
        setIsPlayingMusic(false);
        setMusicAwaitingInteraction(false);
        bakeryAudio.stop();
        pushToast(
          `⏰ Đã bật lịch tự động (tắt ${offLabel} · mở đúng 06:00). Hiện đang là giờ nghỉ!`,
          'info'
        );
      } else if (enabled) {
        pushToast(`⏰ Đã bật lịch tự động: tự tắt ${offLabel}, mở lại đúng 06:00 sáng!`, 'sparkle');
      } else {
        autoMutedByNightScheduleRef.current = false;
        pushToast('⏰ Đã tắt lịch tự động hằng ngày cho nhạc nền.', 'info');
      }
    },
    [pushToast]
  );

  // Static fallback token kept in context API without triggering full-tree timer re-renders

  type AdminPostResult<T> =
    | { kind: 'json'; ok: boolean; status: number; data: T }
    | { kind: 'no-express'; status: number }
    | { kind: 'non-json'; status: number }
    | { kind: 'network-error' };

  const postAdminJson = useCallback(
    async <T,>(url: string, body: Record<string, unknown>): Promise<AdminPostResult<T>> => {
      const maxAttempts = 3;
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 12000);
        try {
          const res = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
              'Content-Type': 'application/json',
              'X-Requested-With': 'TBGM-Admin',
            },
            cache: 'no-store',
            body: JSON.stringify(body),
            signal: controller.signal,
          });
          const ct = String(res.headers.get('content-type') || '').toLowerCase();
          if (!ct.includes('application/json')) {
            if (res.status >= 500 && attempt < maxAttempts - 1) {
              await new Promise((r) => window.setTimeout(r, 450 * (attempt + 1)));
              continue;
            }
            if (res.status === 404 || res.status === 405 || res.ok) {
              hasExpressBackendRef.current = false;
              setHasExpressBackend(false);
              return { kind: 'no-express', status: res.status };
            }
            return { kind: 'non-json', status: res.status };
          }
          const rawText = await res.text();
          let parsed: T;
          try {
            parsed = (rawText ? JSON.parse(rawText) : {}) as T;
          } catch {
            if (attempt < maxAttempts - 1) {
              await new Promise((r) => window.setTimeout(r, 450 * (attempt + 1)));
              continue;
            }
            return { kind: 'non-json', status: res.status };
          }
          if (res.status >= 500 && attempt < maxAttempts - 1) {
            await new Promise((r) => window.setTimeout(r, 450 * (attempt + 1)));
            continue;
          }
          hasExpressBackendRef.current = true;
          setHasExpressBackend(true);
          return { kind: 'json', ok: res.ok, status: res.status, data: parsed };
        } catch {
          if (attempt < maxAttempts - 1) {
            await new Promise((r) => window.setTimeout(r, 450 * (attempt + 1)));
            continue;
          }
          return { kind: 'network-error' };
        } finally {
          window.clearTimeout(timer);
        }
      }
      return { kind: 'network-error' };
    },
    []
  );

  const refreshAdminStatus = useCallback(async () => {
    const seq = ++adminAuthSeqRef.current;
    try {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 10000);
        try {
          const res = await fetch('/api/admin/status', {
            headers: getAdminRequestHeaders(),
            credentials: 'same-origin',
            cache: 'no-store',
            signal: controller.signal,
          });
          const ct = String(res.headers.get('content-type') || '').toLowerCase();
          if (res.ok && ct.includes('application/json') && seq === adminAuthSeqRef.current) {
            hasExpressBackendRef.current = true;
            setHasExpressBackend(true);
            const data = (await res.json()) as AdminStatusState;
            if (data.authenticated) {
              setOwnerSyncModeActive(true);
              try {
                window.localStorage.setItem('tbgm_owner_device_locked_v1', 'true');
                window.localStorage.removeItem('tbgm_guest_currencies_reset_v2');
              } catch {
                // ignore
              }
              if (isWipedOrFreshGuestEntertainment(entertainmentRef.current)) {
                ownerDataUpdatedAtRef.current = 0;
                clearOwnerSyncTimestamp();
              }
            }
            setAdminStatus((prev) => {
              // Once Owner is authenticated in this session, keep locked unless server explicitly says not authenticated AND no active claim
              return data.authenticated ? { ...data, authenticated: true } : prev.authenticated ? prev : data;
            });
            if (!data.authenticated && !isAdminRef.current) {
              adminTokenRef.current = null;
              setOwnerSyncModeActive(isCloudOwnerRef.current);
            }
            return;
          }
          if (res.status >= 500 && attempt === 0) {
            await new Promise((r) => window.setTimeout(r, 500));
            continue;
          }
          if ((!res.ok || !ct.includes('application/json')) && seq === adminAuthSeqRef.current) {
            hasExpressBackendRef.current = false;
            setHasExpressBackend(false);
            if (isCloudOwnerRef.current) {
              isAdminRef.current = true;
              setAdminStatus((prev) => ({ ...prev, authenticated: true }));
              setOwnerSyncModeActive(true);
            }
            return;
          }
        } catch {
          if (attempt === 0) {
            await new Promise((r) => window.setTimeout(r, 500));
            continue;
          }
          // Network offline fallback: keep current state cleanly without overwriting newer auth,
          // and still allow verified Google Owner to remain unlocked
          if (isCloudOwnerRef.current) {
            isAdminRef.current = true;
            setAdminStatus((prev) => ({ ...prev, authenticated: true }));
            setOwnerSyncModeActive(true);
          }
        } finally {
          window.clearTimeout(timer);
        }
      }
    } finally {
      setAdminChecked(true);
    }
  }, [getAdminRequestHeaders]);

  const syncPromptsToServer = useCallback(
    async (
      prompts: PromptItem[],
      deletedPromptIds: string[] = [],
      useKeepalive = false
    ) => {
      if (!isAdminRef.current) return;
      try {
        const bodyStr = JSON.stringify({ prompts, deletedPromptIds });
        const allowKeepalive = useKeepalive && bodyStr.length < 60000;
        const res = await fetch('/api/prompts', {
          method: 'PUT',
          credentials: 'same-origin',
          keepalive: allowKeepalive,
          headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
          body: bodyStr,
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          updatedAt?: number;
          prompts?: PromptItem[];
          deletedPromptIds?: string[];
        };
        if (typeof data.updatedAt === 'number') {
          serverCatalogUpdatedAtRef.current = Math.max(
            serverCatalogUpdatedAtRef.current,
            data.updatedAt
          );
        }
        if (Array.isArray(data.prompts)) {
          writePromptsVault(data.prompts, data.deletedPromptIds || deletedPromptIds);
        }
      } catch {
        // Local micro-vault & IndexedDB already persisted; will self-heal on next sync
      }
    },
    [getAdminRequestHeaders]
  );

  const getPeerAppletOrigin = useCallback((): string | null => {
    if (typeof window === 'undefined') return null;
    const { protocol, host } = window.location;
    if (protocol !== 'https:') return null;
    if (host.startsWith('ais-dev-')) {
      return `${protocol}//ais-pre-${host.slice('ais-dev-'.length)}`;
    }
    if (host.startsWith('ais-pre-')) {
      return `${protocol}//ais-dev-${host.slice('ais-pre-'.length)}`;
    }
    return null;
  }, []);

  const refreshPublicCatalog = useCallback(async (retryOnFail = false) => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);
    try {
      const isAdminSession = Boolean(adminTokenRef.current) || isAdminRef.current;
      const headers: HeadersInit = isAdminSession ? getAdminRequestHeaders() : {};
      const sinceQuery =
        !isAdminSession && serverCatalogInitializedRef.current && serverCatalogUpdatedAtRef.current > 0
          ? `?since=${serverCatalogUpdatedAtRef.current}`
          : '';
      const peerOrigin = getPeerAppletOrigin();
      const peerFetchPromise = peerOrigin
        ? (() => {
            const peerCtrl = new AbortController();
            const peerTimer = window.setTimeout(() => peerCtrl.abort(), 4500);
            return fetch(`${peerOrigin}/api/public/catalog`, {
              credentials: 'include',
              signal: peerCtrl.signal,
            })
              .then(async (peerRes) => {
                if (!peerRes.ok) return null;
                const ct = String(peerRes.headers.get('content-type') || '');
                if (!ct.includes('application/json')) return null;
                return (await peerRes.json()) as {
                  initialized?: boolean;
                  updatedAt?: number;
                  characters?: Character[];
                  deletedCharacterIds?: string[];
                  collections?: CollectionItem[];
                  deletedCollectionIds?: string[];
                  worlds?: WorldItem[];
                  tags?: TagItem[];
                  deletedTagNames?: string[];
                  pastryCategories?: PastryCategoryItem[];
                  deletedPastryCategoryIds?: string[];
                  prompts?: PromptItem[];
                  deletedPromptIds?: string[];
                  customCharacterImages?: CustomCharImage[];
                  deletedCustomImageIds?: string[];
                };
              })
              .catch(() => null)
              .finally(() => {
                window.clearTimeout(peerTimer);
              });
          })()
        : Promise.resolve(null);

      const res = await fetch(`/api/public/catalog${sinceQuery}`, {
        headers,
        credentials: 'same-origin',
        signal: controller.signal,
      });
      const peerData = await peerFetchPromise;

      type CatalogPayloadShape = {
        initialized?: boolean;
        updatedAt?: number;
        characters?: Character[];
        deletedCharacterIds?: string[];
        collections?: CollectionItem[];
        deletedCollectionIds?: string[];
        worlds?: WorldItem[];
        tags?: TagItem[];
        deletedTagNames?: string[];
        pastryCategories?: PastryCategoryItem[];
        deletedPastryCategoryIds?: string[];
        prompts?: PromptItem[];
        deletedPromptIds?: string[];
        customCharacterImages?: CustomCharImage[];
        deletedCustomImageIds?: string[];
      };

      let localData: CatalogPayloadShape | null = null;
      const localCt = String(res.headers.get('content-type') || '');
      if (res.status === 304) {
        localData = serverCatalogSnapshotRef.current;
      } else if (res.ok && localCt.includes('application/json')) {
        localData = (await res.json()) as CatalogPayloadShape;
      } else {
        // Static / Vercel CDN fallback: read pre-baked /static-catalog.json if Express /api is unavailable
        try {
          const staticRes = await fetch('/static-catalog.json', {
            cache: 'no-store',
            signal: controller.signal,
          });
          const staticCt = String(staticRes.headers.get('content-type') || '');
          if (staticRes.ok && staticCt.includes('application/json')) {
            localData = (await staticRes.json()) as CatalogPayloadShape;
          }
        } catch {
          // Ignore static snapshot fallback failure
        }
        if (!localData && !peerData?.initialized && !res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
      }

      const hasLocal = Boolean(localData?.initialized);
      const hasPeer = Boolean(peerData?.initialized);
      if (!hasLocal && !hasPeer) return;

      const localChars = Array.isArray(localData?.characters) ? localData!.characters : [];
      if (localData?.initialized && res.status !== 304) {
        localServerCharsRef.current = new Map(
          localChars.map((c) => [c.id, typeof c.updatedAt === 'number' ? c.updatedAt : 0])
        );
        localServerDeletedCharCountRef.current = Array.isArray(localData.deletedCharacterIds)
          ? localData.deletedCharacterIds.length
          : 0;
      }
      const peerChars = Array.isArray(peerData?.characters) ? peerData!.characters : [];
      const combinedDeletedCharIds = sanitizeIdList(
        [
          ...(Array.isArray(localData?.deletedCharacterIds) ? localData!.deletedCharacterIds : []),
          ...(Array.isArray(peerData?.deletedCharacterIds) ? peerData!.deletedCharacterIds : []),
        ],
        1000
      );
      const combinedChars =
        hasPeer && peerChars.length > 0
          ? mergeCharacterLists([localChars, peerChars], combinedDeletedCharIds)
          : localChars;

      const combinedTags = (() => {
        const seen = new Set<string>();
        const out: TagItem[] = [];
        for (const t of [
          ...(Array.isArray(peerData?.tags) ? peerData!.tags : []),
          ...(Array.isArray(localData?.tags) ? localData!.tags : []),
        ]) {
          if (!t || typeof t.name !== 'string') continue;
          const k = t.name.trim().toLowerCase();
          if (!k || seen.has(k)) continue;
          seen.add(k);
          out.push(t);
        }
        return out;
      })();

      const data: CatalogPayloadShape = {
        initialized: true,
        updatedAt: Math.max(
          typeof localData?.updatedAt === 'number' ? localData.updatedAt : 0,
          typeof peerData?.updatedAt === 'number' ? peerData.updatedAt : 0
        ),
        characters: combinedChars,
        deletedCharacterIds: combinedDeletedCharIds,
        collections:
          Array.isArray(localData?.collections) && localData!.collections.length > 0
            ? localData!.collections
            : peerData?.collections,
        deletedCollectionIds: sanitizeDeletedCollectionIds([
          ...(Array.isArray(localData?.deletedCollectionIds) ? localData!.deletedCollectionIds : []),
          ...(Array.isArray(peerData?.deletedCollectionIds) ? peerData!.deletedCollectionIds : []),
        ]),
        worlds:
          Array.isArray(localData?.worlds) && localData!.worlds.length > 0
            ? localData!.worlds
            : peerData?.worlds,
        tags: combinedTags.length > 0 ? combinedTags : localData?.tags,
        deletedTagNames: Array.from(
          new Set([
            ...(Array.isArray(localData?.deletedTagNames) ? localData!.deletedTagNames : []),
            ...(Array.isArray(peerData?.deletedTagNames) ? peerData!.deletedTagNames : []),
          ])
        ),
        pastryCategories:
          Array.isArray(localData?.pastryCategories) && localData!.pastryCategories.length > 0
            ? localData!.pastryCategories
            : peerData?.pastryCategories,
        deletedPastryCategoryIds: sanitizeIdList(
          [
            ...(Array.isArray(localData?.deletedPastryCategoryIds)
              ? localData!.deletedPastryCategoryIds
              : []),
            ...(Array.isArray(peerData?.deletedPastryCategoryIds)
              ? peerData!.deletedPastryCategoryIds
              : []),
          ],
          400
        ),
        prompts: mergePromptLists(
          [localData?.prompts, peerData?.prompts],
          sanitizeIdList([
            ...(Array.isArray(localData?.deletedPromptIds) ? localData!.deletedPromptIds : []),
            ...(Array.isArray(peerData?.deletedPromptIds) ? peerData!.deletedPromptIds : []),
          ])
        ),
        deletedPromptIds: sanitizeIdList([
          ...(Array.isArray(localData?.deletedPromptIds) ? localData!.deletedPromptIds : []),
          ...(Array.isArray(peerData?.deletedPromptIds) ? peerData!.deletedPromptIds : []),
        ]),
        customCharacterImages: mergeCustomCharImages(
          [localData?.customCharacterImages, peerData?.customCharacterImages],
          sanitizeIdList([
            ...(Array.isArray(localData?.deletedCustomImageIds)
              ? localData!.deletedCustomImageIds
              : []),
            ...(Array.isArray(peerData?.deletedCustomImageIds)
              ? peerData!.deletedCustomImageIds
              : []),
          ])
        ),
        deletedCustomImageIds: sanitizeIdList([
          ...(Array.isArray(localData?.deletedCustomImageIds)
            ? localData!.deletedCustomImageIds
            : []),
          ...(Array.isArray(peerData?.deletedCustomImageIds) ? peerData!.deletedCustomImageIds : []),
        ]),
      };

      const peerBroughtNewChars =
        hasPeer &&
        peerChars.some((pc) => !localChars.some((lc) => lc.id === pc.id && (lc.updatedAt || 0) >= (pc.updatedAt || 0)));

      const remoteUpdatedAt = typeof data.updatedAt === 'number' ? data.updatedAt : 0;
      if (
        !isAdminSession &&
        !peerBroughtNewChars &&
        dbHydratedRef.current &&
        serverCatalogInitializedRef.current &&
        remoteUpdatedAt > 0 &&
        remoteUpdatedAt === serverCatalogUpdatedAtRef.current
      ) {
        return;
      }

      serverCatalogInitializedRef.current = true;
      serverCatalogUpdatedAtRef.current = remoteUpdatedAt;
      serverCatalogSnapshotRef.current = {
        initialized: true,
        updatedAt: remoteUpdatedAt,
        characters: data.characters,
        deletedCharacterIds: data.deletedCharacterIds,
        collections: data.collections,
        deletedCollectionIds: data.deletedCollectionIds,
        worlds: data.worlds,
        tags: data.tags,
        deletedTagNames: data.deletedTagNames,
        pastryCategories: data.pastryCategories,
        deletedPastryCategoryIds: data.deletedPastryCategoryIds,
        prompts: data.prompts,
        deletedPromptIds: data.deletedPromptIds,
        customCharacterImages: data.customCharacterImages,
        deletedCustomImageIds: data.deletedCustomImageIds,
      };

      // CRITICAL: Never overwrite IndexedDB or replace React state before dbService.loadAll() finishes hydrating!
      // loadDatabase() will cleanly merge serverCatalogSnapshotRef.current with IndexedDB + local vaults.
      if (!dbHydratedRef.current) {
        return;
      }

      const incomingCharIds = new Set(
        Array.isArray(data.characters) ? data.characters.map((c) => c.id) : []
      );
      const mergedDeletedCharIds = sanitizeIdList(
        [
          ...deletedCharacterIdsRef.current.filter((id) => !incomingCharIds.has(id)),
          ...(Array.isArray(data.deletedCharacterIds) ? data.deletedCharacterIds : []),
        ],
        1000
      );
      deletedCharacterIdsRef.current = mergedDeletedCharIds;
      setDeletedCharacterIds(mergedDeletedCharIds);
      void dbService.saveDeletedCharacterIds(mergedDeletedCharIds);

      if (Array.isArray(data.characters)) {
        const localFavIds = new Set(
          charactersRef.current.filter((c) => c.favorite).map((c) => c.id)
        );
        // Losslessly merge remote + local characters (respecting tombstones) so newly created local characters are NEVER wiped!
        const localToKeep = isAdminSession
          ? charactersRef.current
          : charactersRef.current.filter((c) => !c.isDemo);
        const mergedChars = mergeCharacterLists(
          [localToKeep, data.characters],
          mergedDeletedCharIds,
          localFavIds
        );
        const prevSig = charactersRef.current.map((c) => `${c.id}:${c.updatedAt}:${c.favorite}`).join('|');
        const nextSig = mergedChars.map((c) => `${c.id}:${c.updatedAt}:${c.favorite}`).join('|');
        if (prevSig !== nextSig) {
          charactersRef.current = mergedChars;
          setCharacters(mergedChars);
          void dbService.saveCharacters(mergedChars);
        }

        // Self-heal server character store if Admin has local or peer-synced characters not yet saved on THIS server
        if (isAdminSession && dbHydratedRef.current) {
          const srvCharMap = new Map(
            localChars.map((c) => [c.id, typeof c.updatedAt === 'number' ? c.updatedAt : 0])
          );
          const localCharsAhead =
            peerBroughtNewChars ||
            mergedChars.some((c) => {
              if (c.isDemo) return false;
              const srvTs = srvCharMap.get(c.id);
              if (srvTs === undefined) return true;
              return (typeof c.updatedAt === 'number' ? c.updatedAt : 0) > srvTs;
            }) ||
            mergedDeletedCharIds.length >
              (Array.isArray(localData?.deletedCharacterIds) ? localData!.deletedCharacterIds.length : 0);
          if (localCharsAhead) {
            void publishCatalogNowRef.current({
              characters: mergedChars,
              deletedCharacterIds: mergedDeletedCharIds,
              retryOnFail: true,
            });
          }
        }
      }

      const mergedDeletedColIds = sanitizeDeletedCollectionIds([
        ...deletedCollectionIdsRef.current,
        ...(Array.isArray(data.deletedCollectionIds) ? data.deletedCollectionIds : []),
      ]);
      deletedCollectionIdsRef.current = mergedDeletedColIds;
      setDeletedCollectionIds(mergedDeletedColIds);
      void dbService.saveDeletedCollectionIds(mergedDeletedColIds);

      if (Array.isArray(data.collections)) {
        const cleanedCollections = filterDeletedCollections(data.collections, mergedDeletedColIds);
        collectionsRef.current = cleanedCollections;
        setCollections(cleanedCollections);
        void dbService.saveCollections(cleanedCollections);
      }
      if (Array.isArray(data.worlds) && data.worlds.length > 0) {
        setWorlds(data.worlds);
        if (!isAdminSession) {
          void dbService.saveWorlds(data.worlds);
        }
      }
      const incomingActiveTagNames = new Set(
        Array.isArray(data.tags)
          ? data.tags
              .map((t) => (t && typeof t.name === 'string' ? t.name.trim().toLowerCase() : ''))
              .filter(Boolean)
          : []
      );
      const localActiveTagNames = new Set(
        tagsRef.current.map((t) => t.name.trim().toLowerCase()).filter(Boolean)
      );
      const localTagsVaultTs = readTagsVault()?.updatedAt || 0;
      const localTagsNewerThanRemote = localTagsVaultTs > remoteUpdatedAt;
      const incomingDeletedList = Array.isArray(data.deletedTagNames)
        ? data.deletedTagNames.map((n) => String(n).trim().toLowerCase()).filter(Boolean)
        : [];
      const nextDeletedTags = Array.from(
        new Set([
          ...deletedTagNamesRef.current.filter((n) => !incomingActiveTagNames.has(n)),
          ...(localTagsNewerThanRemote
            ? incomingDeletedList.filter((n) => !localActiveTagNames.has(n))
            : incomingDeletedList),
        ])
      );
      const mergedTagBase =
        Array.isArray(data.tags) && data.tags.length > 0
          ? mergeAndDedupeTags([...tagsRef.current, ...data.tags], nextDeletedTags)
          : tagsRef.current;
      const reconciledRemoteTags = reconcileTagsWithCharacters(
        charactersRef.current,
        mergedTagBase,
        nextDeletedTags
      );
      const prevTagsSig = `${tagsRef.current.map((t) => t.name.toLowerCase()).sort().join('|')}#${deletedTagNamesRef.current.sort().join('|')}`;
      const nextTagsSig = `${reconciledRemoteTags.tags.map((t) => t.name.toLowerCase()).sort().join('|')}#${reconciledRemoteTags.deletedTagNames.sort().join('|')}`;
      if (prevTagsSig !== nextTagsSig) {
        deletedTagNamesRef.current = reconciledRemoteTags.deletedTagNames;
        setDeletedTagNames(reconciledRemoteTags.deletedTagNames);
        void dbService.saveDeletedTagNames(reconciledRemoteTags.deletedTagNames);
        tagsRef.current = reconciledRemoteTags.tags;
        setTags(reconciledRemoteTags.tags);
        void dbService.saveTags(reconciledRemoteTags.tags);
        writeTagsVault(
          reconciledRemoteTags.tags,
          reconciledRemoteTags.deletedTagNames,
          Math.max(remoteUpdatedAt, localTagsVaultTs) || Date.now()
        );
      }

      if (isAdminSession && dbHydratedRef.current) {
        const srvTagSet = new Set(
          Array.isArray(localData?.tags)
            ? localData!.tags
                .map((t) => (t && typeof t.name === 'string' ? t.name.trim().toLowerCase() : ''))
                .filter(Boolean)
            : []
        );
        const localTagsAhead = reconciledRemoteTags.tags.some(
          (t) => !srvTagSet.has(t.name.trim().toLowerCase())
        );
        if (localTagsAhead) {
          void publishCatalogNowRef.current({
            tags: reconciledRemoteTags.tags,
            deletedTagNames: reconciledRemoteTags.deletedTagNames,
            retryOnFail: true,
          });
        }
      }

      if (
        (Array.isArray(data.pastryCategories) && data.pastryCategories.length > 0) ||
        (Array.isArray(data.deletedPastryCategoryIds) && data.deletedPastryCategoryIds.length > 0)
      ) {
        const curPastry = pastryCategoriesStateRef.current;
        const remotePastry = normalizePastryCategoriesState({
          categories: data.pastryCategories,
          deletedIds: data.deletedPastryCategoryIds,
          updatedAt: remoteUpdatedAt,
        });
        const mergedPastry = mergePastryCategoriesStates(
          curPastry,
          remotePastry,
          remoteUpdatedAt >= (curPastry.updatedAt || 0)
        );
        if (JSON.stringify(mergedPastry) !== JSON.stringify(curPastry)) {
          pastryCategoriesStateRef.current = mergedPastry;
          setPastryCategoriesState(mergedPastry);
          writePastryCategoriesState(mergedPastry);
        }
      }

      // Losslessly merge Prompts & Custom Character Images from server catalog into hydrated EntertainmentState
      const hasRemotePrompts =
        (Array.isArray(data.prompts) && data.prompts.length > 0) ||
        (Array.isArray(data.deletedPromptIds) && data.deletedPromptIds.length > 0);
      const hasRemoteImages =
        (Array.isArray(data.customCharacterImages) && data.customCharacterImages.length > 0) ||
        (Array.isArray(data.deletedCustomImageIds) && data.deletedCustomImageIds.length > 0);
      if (hasRemotePrompts || hasRemoteImages) {
        const prevEnt = entertainmentRef.current;
        const vault = readPromptsVault();
        const incomingPromptIds = new Set(
          Array.isArray(data.prompts) ? data.prompts.map((p) => p.id) : []
        );
        const mergedDeletedPrompts = sanitizeIdList(
          [
            ...(prevEnt.deletedPromptIds || []).filter((id) => !incomingPromptIds.has(id)),
            ...(vault?.deletedPromptIds || []).filter((id) => !incomingPromptIds.has(id)),
            ...(Array.isArray(data.deletedPromptIds) ? data.deletedPromptIds : []),
          ],
          1000
        );
        const mergedPrompts = mergePromptLists(
          [prevEnt.prompts, vault?.prompts, data.prompts],
          mergedDeletedPrompts
        );

        const incomingImgIds = new Set(
          Array.isArray(data.customCharacterImages) ? data.customCharacterImages.map((i) => i.id) : []
        );
        const mergedDeletedImgs = sanitizeIdList(
          [
            ...(prevEnt.deletedCustomImageIds || []).filter((id) => !incomingImgIds.has(id)),
            ...(Array.isArray(data.deletedCustomImageIds) ? data.deletedCustomImageIds : []),
          ],
          1000
        );
        const mergedImgs = mergeCustomCharImages(
          [prevEnt.customCharacterImages, data.customCharacterImages],
          mergedDeletedImgs
        );

        const prevPromptSig = (prevEnt.prompts || [])
          .map((p) => `${p.id}:${p.updatedAt}:${p.title}:${p.folderName}`)
          .join('|');
        const nextPromptSig = mergedPrompts
          .map((p) => `${p.id}:${p.updatedAt}:${p.title}:${p.folderName}`)
          .join('|');
        const prevImgSig = (prevEnt.customCharacterImages || []).map((i) => i.id).join('|');
        const nextImgSig = mergedImgs.map((i) => i.id).join('|');

        if (
          prevPromptSig !== nextPromptSig ||
          prevImgSig !== nextImgSig ||
          mergedDeletedPrompts.length !== (prevEnt.deletedPromptIds || []).length ||
          mergedDeletedImgs.length !== (prevEnt.deletedCustomImageIds || []).length
        ) {
          const nextEnt: EntertainmentState = {
            ...prevEnt,
            prompts: mergedPrompts,
            deletedPromptIds: mergedDeletedPrompts,
            customCharacterImages: mergedImgs,
            deletedCustomImageIds: mergedDeletedImgs,
          };
          entertainmentRef.current = nextEnt;
          setEntertainment(nextEnt);
          writePromptsVault(mergedPrompts, mergedDeletedPrompts);
          void dbService.saveEntertainment(nextEnt);
        }

        // Self-heal server prompt store if Admin has local prompts not yet saved on server disk
        if (isAdminSession) {
          const srvPromptIds = new Set((data.prompts || []).map((p) => p.id));
          const localAhead =
            mergedPrompts.some((p) => !srvPromptIds.has(p.id)) ||
            mergedDeletedPrompts.length > (data.deletedPromptIds || []).length;
          if (localAhead) {
            void syncPromptsToServer(mergedPrompts, mergedDeletedPrompts, false);
          }
        }
      } else if (isAdminSession && (entertainmentRef.current.prompts || []).length > 0) {
        // Server has 0 prompts persisted yet -> self-heal immediately from Admin's local store!
        void syncPromptsToServer(
          entertainmentRef.current.prompts,
          entertainmentRef.current.deletedPromptIds || [],
          false
        );
      }
    } catch {
      // Keep local defaults/cache when offline or slow; perform 1 silent retry on initial guest load
      if (retryOnFail && !serverCatalogInitializedRef.current) {
        if (catalogRetryTimerRef.current) {
          window.clearTimeout(catalogRetryTimerRef.current);
        }
        catalogRetryTimerRef.current = window.setTimeout(() => {
          void refreshPublicCatalog(false);
        }, 1500);
      }
    } finally {
      initialCatalogSyncDoneRef.current = true;
      window.clearTimeout(timer);
    }
  }, [getAdminRequestHeaders, getPeerAppletOrigin, syncPromptsToServer]);

  const syncMissingMusicToServer = useCallback(
    async (
      tracks: MusicTrack[],
      deletedPresetIds: string[],
      deletedTrackIds: string[]
    ) => {
      if (!isAdminRef.current || !hasExpressBackendRef.current || musicSyncInFlightRef.current) return;
      musicSyncInFlightRef.current = true;
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 8000);
      try {
        const payloadStr = JSON.stringify({ tracks, deletedPresetIds, deletedTrackIds });
        const peerOrigin = getPeerAppletOrigin();
        if (peerOrigin) {
          void fetch(`${peerOrigin}/api/music/tracks/sync`, {
            method: 'POST',
            credentials: 'include',
            headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
            body: payloadStr,
          }).catch(() => undefined);
        }
        const res = await fetch('/api/music/tracks/sync', {
          method: 'POST',
          credentials: 'same-origin',
          headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
          body: payloadStr,
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          tracks?: MusicTrack[];
          deletedPresetIds?: string[];
          deletedTrackIds?: string[];
        };
        if (Array.isArray(data.tracks)) {
          const nextDeletedPresets = Array.isArray(data.deletedPresetIds)
            ? data.deletedPresetIds
            : deletedPresetIds;
          const nextDeletedTracks = Array.isArray(data.deletedTrackIds)
            ? data.deletedTrackIds
            : deletedTrackIds;
          serverMusicTracksRef.current = {
            tracks: data.tracks,
            deletedPresetIds: nextDeletedPresets,
            deletedTrackIds: nextDeletedTracks,
          };
          writeMusicVault(data.tracks, nextDeletedPresets, nextDeletedTracks);
        }
      } catch {
        // Keep local vault safe; will retry automatically next time
      } finally {
        window.clearTimeout(timer);
        musicSyncInFlightRef.current = false;
      }
    },
    [getAdminRequestHeaders, getPeerAppletOrigin]
  );

  const refreshSharedMusicTracks = useCallback(async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    try {
      const peerOrigin = getPeerAppletOrigin();
      const peerPromise = peerOrigin
        ? fetch(`${peerOrigin}/api/music/tracks?t=${Date.now()}`, {
            cache: 'no-store',
            credentials: 'include',
            signal: controller.signal,
          })
            .then(async (r) => {
              if (!r.ok) return null;
              const pCt = String(r.headers.get('content-type') || '');
              if (!pCt.includes('application/json')) return null;
              return (await r.json()) as {
                tracks?: MusicTrack[];
                deletedPresetIds?: string[];
                deletedTrackIds?: string[];
              };
            })
            .catch(() => null)
        : Promise.resolve(null);

      let res = await fetch('/api/music/tracks', {
        cache: 'no-store',
        signal: controller.signal,
      });
      let ct = String(res.headers.get('content-type') || '');
      if (!res.ok || !ct.includes('application/json')) {
        res = await fetch('/static-music.json', {
          cache: 'no-store',
          signal: controller.signal,
        });
        ct = String(res.headers.get('content-type') || '');
      }
      const peerData = await peerPromise;
      const localMusicData =
        res.ok && ct.includes('application/json')
          ? ((await res.json()) as {
              tracks?: MusicTrack[];
              deletedPresetIds?: string[];
              deletedTrackIds?: string[];
            })
          : null;
      if (!Array.isArray(localMusicData?.tracks) && !Array.isArray(peerData?.tracks)) return;

      const serverTracks = [
        ...(Array.isArray(localMusicData?.tracks) ? localMusicData.tracks : []),
        ...(Array.isArray(peerData?.tracks) ? peerData.tracks : []),
      ];
      const serverDeletedPresetIds = Array.from(
        new Set([
          ...(Array.isArray(localMusicData?.deletedPresetIds) ? localMusicData.deletedPresetIds : []),
          ...(Array.isArray(peerData?.deletedPresetIds) ? peerData.deletedPresetIds : []),
        ])
      );
      const serverDeletedTrackIds = Array.from(
        new Set([
          ...(Array.isArray(localMusicData?.deletedTrackIds) ? localMusicData.deletedTrackIds : []),
          ...(Array.isArray(peerData?.deletedTrackIds) ? peerData.deletedTrackIds : []),
        ])
      );

      const vault = readMusicVault();
      const prevEnt = entertainmentRef.current;
      const merged = mergeMusicStates({
        serverTracks,
        localTracks: dbHydratedRef.current ? prevEnt.musicTracks : undefined,
        vaultTracks: vault.tracks,
        deletedPresetIdsLists: [
          serverDeletedPresetIds,
          dbHydratedRef.current ? prevEnt.deletedPresetTrackIds : undefined,
          vault.deletedPresetIds,
        ],
        deletedTrackIdsLists: [
          serverDeletedTrackIds,
          dbHydratedRef.current ? prevEnt.deletedTrackIds : undefined,
          vault.deletedTrackIds,
        ],
      });

      serverMusicTracksRef.current = {
        tracks: merged.tracks,
        deletedPresetIds: merged.deletedPresetIds,
        deletedTrackIds: merged.deletedTrackIds,
      };
      writeMusicVault(merged.tracks, merged.deletedPresetIds, merged.deletedTrackIds);

      // CRITICAL GUARD: NEVER write entertainment back to IndexedDB before dbService.loadAll() finishes!
      // Otherwise an unhydrated default EntertainmentState overwrites prompts, custom images & progress!
      if (!dbHydratedRef.current) {
        return;
      }

      const prevTrackSig = prevEnt.musicTracks
        .map((t) => `${t.id}:${t.title}:${t.youtubeId || ''}:${t.genre || ''}`)
        .join('|');
      const nextTrackSig = merged.tracks
        .map((t) => `${t.id}:${t.title}:${t.youtubeId || ''}:${t.genre || ''}`)
        .join('|');
      const prevDelSig = `${(prevEnt.deletedPresetTrackIds || []).join('|')}#${(prevEnt.deletedTrackIds || []).join('|')}`;
      const nextDelSig = `${merged.deletedPresetIds.join('|')}#${merged.deletedTrackIds.join('|')}`;

      if (prevTrackSig !== nextTrackSig || prevDelSig !== nextDelSig) {
        const nextEnt: EntertainmentState = {
          ...prevEnt,
          musicTracks: merged.tracks,
          deletedPresetTrackIds: merged.deletedPresetIds,
          deletedTrackIds: merged.deletedTrackIds,
          favoriteTrackIds: prevEnt.favoriteTrackIds.filter((id) =>
            merged.tracks.some((t) => t.id === id)
          ),
        };
        entertainmentRef.current = nextEnt;
        setEntertainment(nextEnt);
        void dbService.saveEntertainment(nextEnt);
      }

      setCurrentTrackId((prevId) => {
        if (merged.tracks.length === 0) {
          setIsPlayingMusic(false);
          setMusicAwaitingInteraction(false);
          return '';
        }
        if (autoPlayMusicRef.current && !userPausedMusicRef.current) {
          setIsPlayingMusic(true);
        }
        if (prevId && merged.tracks.some((t) => t.id === prevId)) {
          return prevId;
        }
        return musicShuffleRef.current
          ? pickRandomTrackId(merged.tracks, prevId || readLastRandomTrackId())
          : merged.tracks[0].id;
      });

      // Automatically heal the server store if it restarted and lost Admin-added tracks or tombstones
      const serverMissingTombstones =
        merged.deletedPresetIds.length > serverDeletedPresetIds.length ||
        merged.deletedTrackIds.length > serverDeletedTrackIds.length;
      if (
        isAdminRef.current &&
        (merged.serverMissingCustomTracks.length > 0 || serverMissingTombstones)
      ) {
        void syncMissingMusicToServer(
          merged.tracks,
          merged.deletedPresetIds,
          merged.deletedTrackIds
        );
      }
    } catch {
      // Keep cached local tracks when offline
    } finally {
      window.clearTimeout(timer);
    }
  }, [getPeerAppletOrigin, syncMissingMusicToServer]);

  const syncPermanentProgressToServer = useCallback(
    async (
      ent: EntertainmentState,
      opts?: {
        explicitEquip?: boolean;
        useKeepalive?: boolean;
        themeSettings?: AppSettings | PermanentThemeVault | null;
        explicitTheme?: boolean;
      }
    ) => {
      try {
        const rawTheme = opts?.themeSettings;
        const themePayload = rawTheme
          ? {
              theme: rawTheme.theme,
              accent: rawTheme.accent,
              customTheme: rawTheme.customTheme,
              customText: rawTheme.customText,
              activeSquirrelThemeId: rawTheme.activeSquirrelThemeId,
              squirrelThemeOverrides: rawTheme.squirrelThemeOverrides,
              customSquirrelThemes: rawTheme.customSquirrelThemes,
              fontSize: rawTheme.fontSize,
              randomBg: rawTheme.randomBg,
              updatedAt:
                'updatedAt' in rawTheme && typeof rawTheme.updatedAt === 'number'
                  ? rawTheme.updatedAt
                  : 'themeVaultUpdatedAt' in rawTheme &&
                      typeof rawTheme.themeVaultUpdatedAt === 'number'
                    ? rawTheme.themeVaultUpdatedAt
                    : Date.now(),
            }
          : undefined;
        const res = await fetch('/api/permanent-progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: opts?.useKeepalive ?? true,
          body: JSON.stringify({
            ownedAvatarFrames: ent.ownedAvatarFrames || [],
            equippedAvatarFrameId: ent.equippedAvatarFrameId ?? null,
            checkedDaysByMonth: ent.checkedDaysByMonth || {},
            checkInStreak: ent.checkInStreak || 0,
            exp: ent.exp || 0,
            claimedLevelRewards: ent.claimedLevelRewards || [],
            explicitEquip: opts?.explicitEquip === true,
            ...(themePayload ? { themeSettings: themePayload } : {}),
            explicitTheme: opts?.explicitTheme === true,
          }),
        });
        if (!res.ok) return;
        const serverSaved = (await res.json()) as PermanentProgressVault;
        if (serverSaved && typeof serverSaved === 'object') {
          serverPermanentProgressRef.current = serverSaved;
          writePermanentProgressVault(serverSaved, {
            explicitEquip: opts?.explicitEquip === true,
          });
          if (serverSaved.themeSettings) {
            writeThemeVault(serverSaved.themeSettings, serverSaved.themeSettings.updatedAt);
          }
        }
      } catch {
        // Local micro-vault + IndexedDB already saved cleanly; will auto-heal next sync
      }
    },
    []
  );

  const refreshPermanentProgress = useCallback(async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    try {
      let res = await fetch('/api/permanent-progress', {
        cache: 'no-store',
        signal: controller.signal,
      });
      let ct = String(res.headers.get('content-type') || '');
      if (!res.ok || !ct.includes('application/json')) {
        res = await fetch('/static-progress.json', {
          cache: 'no-store',
          signal: controller.signal,
        });
        ct = String(res.headers.get('content-type') || '');
      }
      if (!res.ok || !ct.includes('application/json')) return;
      const serverData = (await res.json()) as Partial<PermanentProgressVault>;
      const serverFrames = Array.isArray(serverData.ownedAvatarFrames)
        ? serverData.ownedAvatarFrames
        : [];
      const serverCheckedByMonth =
        serverData.checkedDaysByMonth && typeof serverData.checkedDaysByMonth === 'object'
          ? serverData.checkedDaysByMonth
          : {};
      const serverStreak =
        typeof serverData.checkInStreak === 'number' && Number.isFinite(serverData.checkInStreak)
          ? Math.floor(serverData.checkInStreak)
          : 0;
      const serverExp =
        typeof serverData.exp === 'number' && Number.isFinite(serverData.exp) && serverData.exp >= 0
          ? Math.floor(serverData.exp)
          : 0;
      const serverClaimedLevels = Array.isArray(serverData.claimedLevelRewards)
        ? serverData.claimedLevelRewards
        : [];
      const serverEquipped =
        typeof serverData.equippedAvatarFrameId === 'string'
          ? serverData.equippedAvatarFrameId
          : null;
      const serverTheme =
        serverData.themeSettings && typeof serverData.themeSettings === 'object'
          ? (serverData.themeSettings as PermanentThemeVault)
          : null;

      const normalizedServer: PermanentProgressVault = {
        ownedAvatarFrames: serverFrames,
        equippedAvatarFrameId: serverEquipped,
        checkedDaysByMonth: serverCheckedByMonth,
        checkInStreak: serverStreak,
        exp: serverExp,
        claimedLevelRewards: serverClaimedLevels,
        themeSettings: serverTheme,
        updatedAt:
          typeof serverData.updatedAt === 'number' ? serverData.updatedAt : Date.now(),
      };
      serverPermanentProgressRef.current = normalizedServer;

      if (!dbHydratedRef.current) {
        return;
      }

      // Reconcile permanent theme settings between server and local vault
      const localThemeVault = readThemeVault();
      const localThemeTs =
        localThemeVault?.updatedAt || settingsRef.current.themeVaultUpdatedAt || 0;
      const serverThemeTs = serverTheme?.updatedAt || 0;

      if (serverTheme && serverThemeTs > localThemeTs) {
        const healedSettings = mergeThemeVaultIntoSettings(settingsRef.current, serverTheme);
        settingsRef.current = healedSettings;
        setSettings(healedSettings);
        writeThemeVault(healedSettings, serverThemeTs);
        void dbService.saveSettings(healedSettings);
      }

      const prevEnt = entertainmentRef.current;
      const localVault = readPermanentProgressVault();
      const mergedEnt = normalizeEntertainmentState(prevEnt, {
        fallbackOwnedFrames: [
          ...serverFrames,
          ...(localVault?.ownedAvatarFrames || []),
        ],
        fallbackEquippedFrameId:
          prevEnt.equippedAvatarFrameId ??
          localVault?.equippedAvatarFrameId ??
          serverEquipped,
        extraCheckedDaysByMonth: {
          ...serverCheckedByMonth,
          ...(localVault?.checkedDaysByMonth || {}),
        },
        extraCheckInStreak: Math.max(serverStreak, localVault?.checkInStreak ?? 0),
        extraExp: Math.max(prevEnt.exp || 0, serverExp, localVault?.exp ?? 0),
        extraClaimedLevelRewards: [
          ...(prevEnt.claimedLevelRewards || []),
          ...serverClaimedLevels,
          ...(localVault?.claimedLevelRewards || []),
        ],
      });

      const prevFrameSig = (prevEnt.ownedAvatarFrames || []).join('|');
      const nextFrameSig = (mergedEnt.ownedAvatarFrames || []).join('|');
      const prevCheckedSig = JSON.stringify(prevEnt.checkedDaysByMonth || {});
      const nextCheckedSig = JSON.stringify(mergedEnt.checkedDaysByMonth || {});
      const equipRestored =
        !prevEnt.equippedAvatarFrameId && Boolean(mergedEnt.equippedAvatarFrameId);

      if (
        prevFrameSig !== nextFrameSig ||
        prevCheckedSig !== nextCheckedSig ||
        mergedEnt.checkInStreak !== prevEnt.checkInStreak ||
        mergedEnt.exp !== prevEnt.exp ||
        equipRestored
      ) {
        entertainmentRef.current = mergedEnt;
        setEntertainment(mergedEnt);
        writePermanentProgressVault(mergedEnt);
        void dbService.saveEntertainment(mergedEnt);
      }

      // Self-heal server disk if local storage has frames, check-in days, higher EXP, or newer theme
      const serverFrameSet = new Set(serverFrames);
      const localHasMoreFrames = (mergedEnt.ownedAvatarFrames || []).some(
        (id) => !serverFrameSet.has(id)
      );
      const localHasMoreCheckedDays = Object.entries(
        mergedEnt.checkedDaysByMonth || {}
      ).some(([mKey, days]) => {
        const srvSet = new Set(serverCheckedByMonth[mKey] || []);
        return days.some((d) => !srvSet.has(d));
      });
      const localHasEquipMissingOnServer =
        Boolean(mergedEnt.equippedAvatarFrameId) && !serverEquipped;
      const localHasNewerTheme =
        Boolean(localThemeVault) && (!serverTheme || localThemeTs > serverThemeTs);

      if (
        localHasMoreFrames ||
        localHasMoreCheckedDays ||
        localHasEquipMissingOnServer ||
        mergedEnt.checkInStreak > serverStreak ||
        (mergedEnt.exp || 0) > serverExp ||
        localHasNewerTheme
      ) {
        void syncPermanentProgressToServer(mergedEnt, {
          themeSettings: localHasNewerTheme ? settingsRef.current : undefined,
        });
      }
    } catch {
      // Keep cached local vault & IDB cleanly when offline
    } finally {
      window.clearTimeout(timer);
    }
  }, [syncPermanentProgressToServer]);

  const pushOwnerFullSync = useCallback(
    async (opts?: { useKeepalive?: boolean }): Promise<boolean> => {
      if (!dbHydratedRef.current) return false;
      const canServerSync = isAdminRef.current;
      const canCloudSync = isCloudOwnerRef.current && !opts?.useKeepalive;
      if (!canServerSync && !canCloudSync) return false;

      const clientTs = Math.max(
        ownerDataUpdatedAtRef.current || getOwnerSyncTimestamp() || Date.now(),
        1
      );
      const existingTagsVault = readTagsVault();
      if (
        !existingTagsVault ||
        existingTagsVault.tags.length !== tagsRef.current.length ||
        existingTagsVault.deletedTagNames.length !== deletedTagNamesRef.current.length
      ) {
        writeTagsVault(
          tagsRef.current,
          deletedTagNamesRef.current,
          existingTagsVault?.updatedAt || clientTs
        );
      }
      const localModules = readLocalModulesSnapshot();
      const tagsUpdatedAt = readTagsVault()?.updatedAt || clientTs;
      let serverOk = false;
      let cloudOk = false;

      if (canCloudSync) {
        if (skipNextCloudOwnerSyncPushRef.current) {
          skipNextCloudOwnerSyncPushRef.current = false;
        } else {
          const cloudRes = await pushOwnerCloudSync({
            clientUpdatedAt: clientTs,
            entertainment: entertainmentRef.current,
            profile: settingsRef.current.profile,
            themeSettings: extractOwnerThemeSnapshot(settingsRef.current),
            deviceUserAccounts: userAccountStoreRef.current,
            localModules,
            tags: tagsRef.current,
            deletedTagNames: deletedTagNamesRef.current,
            tagsUpdatedAt,
            collections: collectionsRef.current,
            deletedCollectionIds: deletedCollectionIdsRef.current,
          });
          cloudOk = cloudRes.ok;
          if (cloudOk) {
            setLastOwnerSyncAt(Date.now());
          }
        }
      }

      if (canServerSync) {
        const bodyObj = {
          clientUpdatedAt: clientTs,
          entertainment: stripCatalogFieldsForOwnerSync(entertainmentRef.current),
          profile: settingsRef.current.profile,
          deviceUserAccounts: userAccountStoreRef.current,
          localModules,
        };
        const bodyStr = JSON.stringify(bodyObj);
        const allowKeepalive = Boolean(opts?.useKeepalive) && bodyStr.length < 60000;
        const controller = !allowKeepalive ? new AbortController() : null;
        const timer = controller ? window.setTimeout(() => controller.abort(), 8500) : null;
        try {
          const res = await fetch('/api/owner/full-sync', {
            method: 'PUT',
            credentials: 'same-origin',
            keepalive: allowKeepalive,
            headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
            body: bodyStr,
            ...(controller ? { signal: controller.signal } : {}),
          });
          if (res.ok) {
            const saved = (await res.json()) as {
              initialized?: boolean;
              updatedAt?: number;
              clientUpdatedAt?: number;
            };
            ownerFullSyncInitializedRef.current = true;
            if (typeof saved.updatedAt === 'number') {
              setLastOwnerSyncAt(saved.updatedAt);
            }
            serverOk = true;
          }
        } catch {
          serverOk = false;
        } finally {
          if (timer !== null) window.clearTimeout(timer);
        }
      }

      return serverOk || cloudOk;
    },
    [getAdminRequestHeaders]
  );

  const pullOwnerFullSync = useCallback(async (): Promise<boolean> => {
    if (!isAdminRef.current || !dbHydratedRef.current || ownerFullSyncInFlightRef.current) {
      return false;
    }
    ownerFullSyncInFlightRef.current = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch('/api/owner/full-sync', {
        credentials: 'same-origin',
        cache: 'no-store',
        headers: getAdminRequestHeaders(),
        signal: controller.signal,
      });
      if (!res.ok) return false;
      const remote = (await res.json()) as {
        initialized?: boolean;
        clientUpdatedAt?: number;
        updatedAt?: number;
        entertainment?: Partial<EntertainmentState> | null;
        profile?: Partial<AppSettings['profile']> | null;
        deviceUserAccounts?: DeviceUserAccountStore | null;
        localModules?: Record<string, string>;
      };

      ownerFullSyncInitializedRef.current = true;
      if (typeof remote.updatedAt === 'number' && remote.updatedAt > 0) {
        setLastOwnerSyncAt(remote.updatedAt);
      }

      if (!remote.initialized) {
        // Server has no owner full-sync snapshot yet — push our current local state up cleanly!
        await pushOwnerFullSync();
        return true;
      }

      const localTs = ownerDataUpdatedAtRef.current || getOwnerSyncTimestamp() || 0;
      const remoteTs =
        typeof remote.clientUpdatedAt === 'number' ? remote.clientUpdatedAt : 0;
      const localIsFreshGuest = isWipedOrFreshGuestEntertainment(entertainmentRef.current);
      const remoteHasRealData = hasMeaningfulOwnerEntertainment(remote.entertainment);
      const preferRemote =
        localIsFreshGuest && remoteHasRealData ? true : remoteTs > localTs;

      let localWasAhead = !localIsFreshGuest && localTs > remoteTs;

      if (remote.entertainment) {
        const prevEnt = entertainmentRef.current;
        const mergedEnt = mergeOwnerEntertainment(prevEnt, remote.entertainment, preferRemote);
        const prevSig = JSON.stringify(stripCatalogFieldsForOwnerSync(prevEnt));
        const nextSig = JSON.stringify(stripCatalogFieldsForOwnerSync(mergedEnt));
        if (prevSig !== nextSig) {
          skipNextOwnerPushRef.current = true;
          entertainmentRef.current = mergedEnt;
          setEntertainment(mergedEnt);
          writePermanentProgressVault(mergedEnt);
          void dbService.saveEntertainment(mergedEnt);
          broadcastSyncSignal('entertainment');
        }
        const remoteSig = JSON.stringify(
          stripCatalogFieldsForOwnerSync(normalizeEntertainmentState(remote.entertainment))
        );
        if (!localIsFreshGuest && nextSig !== remoteSig) {
          localWasAhead = true;
        }
      }

      if (remote.profile) {
        const prevSettings = settingsRef.current;
        const mergedSettings = mergeProfileSettings(prevSettings, remote.profile, preferRemote);
        if (JSON.stringify(mergedSettings.profile) !== JSON.stringify(prevSettings.profile)) {
          skipNextOwnerPushRef.current = true;
          settingsRef.current = mergedSettings;
          setSettings(mergedSettings);
          void dbService.saveSettings(mergedSettings);
          broadcastSyncSignal('settings');
        }
      }

      if (remote.deviceUserAccounts) {
        const prevAcc = userAccountStoreRef.current;
        const mergedAcc = mergeDeviceAccountStores(
          prevAcc,
          remote.deviceUserAccounts,
          preferRemote
        );
        if (JSON.stringify(mergedAcc) !== JSON.stringify(prevAcc)) {
          skipNextOwnerPushRef.current = true;
          userAccountStoreRef.current = mergedAcc;
          setUserAccountStore(mergedAcc);
          void dbService.saveDeviceUserAccounts(mergedAcc);
          broadcastSyncSignal('accounts');
        }
      }

      if (remote.localModules && Object.keys(remote.localModules).length > 0) {
        const changedKeys = applyMergedLocalModules(remote.localModules, preferRemote);
        if (changedKeys.length > 0) {
          broadcastSyncSignal('local-module');
        }
      }

      const reconciledTs = localIsFreshGuest ? remoteTs : Math.max(localTs, remoteTs);
      if (reconciledTs > 0) {
        ownerDataUpdatedAtRef.current = reconciledTs;
        setOwnerSyncTimestampExact(reconciledTs);
      }

      const localExtraModuleCount = Object.keys(readLocalModulesSnapshot()).filter(
        (k) => k !== 'tbgm_daily_activity_reset_v1'
      ).length;
      const remoteModuleCount = Object.keys(remote.localModules || {}).filter(
        (k) => k !== 'tbgm_daily_activity_reset_v1'
      ).length;

      // If local had any genuine newer or extra merged data (never from a wiped fresh Guest state), push back cleanly
      if (!localIsFreshGuest && (localWasAhead || localExtraModuleCount > remoteModuleCount)) {
        await pushOwnerFullSync();
      }
      return true;
    } catch {
      return false;
    } finally {
      window.clearTimeout(timer);
      ownerFullSyncInFlightRef.current = false;
    }
  }, [getAdminRequestHeaders, pushOwnerFullSync]);

  const applyIncomingCloudCharacters = useCallback(
    (payload: { characters: Character[]; deletedIds: string[] }) => {
      const { characters: cloudChars, deletedIds: cloudDeletedIds } = payload;
      if (cloudChars.length === 0 && cloudDeletedIds.length === 0) return;

      const localBefore = charactersRef.current;
      const localById = new Map(localBefore.map((c) => [c.id, c]));
      const mergedDeleted = Array.from(
        new Set([...deletedCharacterIdsRef.current, ...cloudDeletedIds])
      );
      const deletedSet = new Set(mergedDeleted);

      // Preserve local version history when merging cloud records
      const enrichedCloudChars = cloudChars.map((cc) => {
        const existingLocal = localById.get(cc.id);
        if (existingLocal && Array.isArray(existingLocal.versions) && existingLocal.versions.length > 0) {
          return { ...cc, versions: existingLocal.versions };
        }
        return cc;
      });

      const merged = mergeCharacterLists([localBefore, enrichedCloudChars], mergedDeleted);
      const changedChars = merged.filter((m) => {
        const prev = localById.get(m.id);
        return !prev || Number(m.updatedAt || 0) > Number(prev.updatedAt || 0);
      });
      const removedIds = localBefore
        .filter((c) => deletedSet.has(c.id))
        .map((c) => c.id);

      const reconciled = reconcileTagsWithCharacters(
        merged,
        tagsRef.current,
        deletedTagNamesRef.current
      );

      if (changedChars.length > 0 || removedIds.length > 0) {
        deletedCharacterIdsRef.current = mergedDeleted;
        setDeletedCharacterIds(mergedDeleted);
        void dbService.saveDeletedCharacterIds(mergedDeleted);

        charactersRef.current = merged;
        setCharacters(merged);
        void dbService.saveCharacters(merged);
      }

      if (reconciled.changed) {
        deletedTagNamesRef.current = reconciled.deletedTagNames;
        setDeletedTagNames(reconciled.deletedTagNames);
        void dbService.saveDeletedTagNames(reconciled.deletedTagNames);

        tagsRef.current = reconciled.tags;
        setTags(reconciled.tags);
        void dbService.saveTags(reconciled.tags);
        writeTagsVault(reconciled.tags, reconciled.deletedTagNames);
      }

      if (
        (changedChars.length > 0 || removedIds.length > 0 || reconciled.changed) &&
        isAdminRef.current
      ) {
        void publishCatalogNowRef.current({
          characters: merged,
          deletedCharacterIds: mergedDeleted,
          tags: reconciled.tags,
          deletedTagNames: reconciled.deletedTagNames,
          retryOnFail: false,
        });
      }
    },
    [reconcileTagsWithCharacters]
  );

  const applyIncomingCloudMovies = useCallback(
    (
      payload: {
        movies: CinemaMovie[];
        deletedIds: string[];
        explicitDeletedIds: string[];
        deletedAtById: Record<string, number>;
      },
      options?: { skipServerPush?: boolean }
    ) => {
      const { movies: cloudMovies, deletedIds: cloudDeletedIds, explicitDeletedIds, deletedAtById } = payload;
      if (cloudMovies.length === 0 && cloudDeletedIds.length === 0) return;

      const prevEnt = entertainmentRef.current;
      const incomingActiveIds = new Set(cloudMovies.map((m) => m.id));
      const explicitDeletedSet = new Set(explicitDeletedIds);
      const localMovieById = new Map(
        (prevEnt.movies || []).map((m, idx) => [m.id, { m, ts: getMovieSortTimestamp(m, idx) }])
      );
      const nextDeletedTimestamps: Record<string, number> = {
        ...(prevEnt.deletedMovieTimestamps || {}),
      };

      const effectiveCloudDeletes = cloudDeletedIds.filter((id) => {
        if (incomingActiveIds.has(id)) return false;
        const localEntry = localMovieById.get(id);
        const delAt = deletedAtById[id] || 0;
        if (!localEntry) {
          if (delAt > (nextDeletedTimestamps[id] || 0)) {
            nextDeletedTimestamps[id] = delAt;
          }
          return true;
        }
        if (!explicitDeletedSet.has(id)) {
          return false;
        }
        if (delAt > 0 && delAt < localEntry.ts) {
          return false;
        }
        nextDeletedTimestamps[id] = Math.max(nextDeletedTimestamps[id] || 0, delAt || Date.now());
        return true;
      });

      const cloudMovieMaxTs = new Map(
        cloudMovies.map((m, idx) => [m.id, getMovieSortTimestamp(m, idx)])
      );
      const keptLocalDeletes = (prevEnt.deletedMovieIds || []).filter((id) => {
        if (!incomingActiveIds.has(id)) return true;
        const localDelTs = nextDeletedTimestamps[id] || 0;
        const cloudTs = cloudMovieMaxTs.get(id) || 0;
        return localDelTs > cloudTs;
      });

      const mergedDeletedMovieIds = sanitizeIdList(
        [...keptLocalDeletes, ...effectiveCloudDeletes],
        500
      );
      const mergedMovies = mergeMovieLists(
        [prevEnt.movies, cloudMovies],
        mergedDeletedMovieIds
      );

      const prevSig = `${(prevEnt.movies || []).map((m) => `${m.id}:${m.title}:${m.youtubeId || ''}:${m.description || ''}`).join('|')}#${(prevEnt.deletedMovieIds || []).join('|')}`;
      const nextSig = `${mergedMovies.map((m) => `${m.id}:${m.title}:${m.youtubeId || ''}:${m.description || ''}`).join('|')}#${mergedDeletedMovieIds.join('|')}`;
      if (prevSig === nextSig) return;

      const deletedSet = new Set(mergedDeletedMovieIds);
      const nextEnt: EntertainmentState = {
        ...prevEnt,
        movies: mergedMovies,
        deletedMovieIds: mergedDeletedMovieIds,
        deletedMovieTimestamps: nextDeletedTimestamps,
        favoriteMovieIds: (prevEnt.favoriteMovieIds || []).filter((id) => !deletedSet.has(id)),
      };

      prevMoviesSigRef.current = `${mergedMovies.map((m) => `${m.id}:${m.title}:${m.youtubeId || ''}:${m.updatedAt || 0}`).join('|')}#${mergedDeletedMovieIds.join('|')}`;
      skipNextMoviesCloudPushRef.current = true;
      skipNextOwnerPushRef.current = true;
      skipNextCloudOwnerSyncPushRef.current = true;
      entertainmentRef.current = nextEnt;
      setEntertainment(nextEnt);
      void dbService.saveEntertainment(nextEnt);
      broadcastSyncSignal('entertainment');

      if (!options?.skipServerPush && isAdminRef.current) {
        void pushOwnerFullSync({ useKeepalive: false });
      }
    },
    [pushOwnerFullSync]
  );

  const applyIncomingCloudMusic = useCallback(
    (
      payload: {
        tracks: MusicTrack[];
        deletedPresetIds: string[];
        deletedTrackIds: string[];
      },
      options?: { skipServerPush?: boolean }
    ) => {
      const { tracks: cloudTracks, deletedPresetIds: cloudDelPresets, deletedTrackIds: cloudDelTracks } = payload;
      if (cloudTracks.length === 0 && cloudDelPresets.length === 0 && cloudDelTracks.length === 0) {
        return;
      }
      const prevEnt = entertainmentRef.current;
      const vault = readMusicVault();
      const cloudPresetDeletedSet = new Set(cloudDelPresets);
      const nonDeletedLocalPresets = (prevEnt.musicTracks || []).filter(
        (t) =>
          !isCustomMusicTrack(t) &&
          !cloudPresetDeletedSet.has(t.id) &&
          !cloudTracks.some((ct) => ct.id === t.id)
      );
      const merged = mergeMusicStates({
        serverTracks: [...cloudTracks, ...nonDeletedLocalPresets],
        localTracks: prevEnt.musicTracks,
        vaultTracks: vault.tracks,
        deletedPresetIdsLists: [
          cloudDelPresets,
          prevEnt.deletedPresetTrackIds,
          vault.deletedPresetIds,
        ],
        deletedTrackIdsLists: [
          cloudDelTracks,
          prevEnt.deletedTrackIds,
          vault.deletedTrackIds,
        ],
      });

      const prevTrackSig = prevEnt.musicTracks
        .map((t) => `${t.id}:${t.title}:${t.youtubeId || ''}:${t.genre || ''}`)
        .join('|');
      const nextTrackSig = merged.tracks
        .map((t) => `${t.id}:${t.title}:${t.youtubeId || ''}:${t.genre || ''}`)
        .join('|');
      const prevDelSig = `${(prevEnt.deletedPresetTrackIds || []).join('|')}#${(prevEnt.deletedTrackIds || []).join('|')}`;
      const nextDelSig = `${merged.deletedPresetIds.join('|')}#${merged.deletedTrackIds.join('|')}`;
      if (prevTrackSig === nextTrackSig && prevDelSig === nextDelSig) {
        return;
      }

      serverMusicTracksRef.current = {
        tracks: merged.tracks,
        deletedPresetIds: merged.deletedPresetIds,
        deletedTrackIds: merged.deletedTrackIds,
      };
      writeMusicVault(merged.tracks, merged.deletedPresetIds, merged.deletedTrackIds);
      const nextEnt: EntertainmentState = {
        ...prevEnt,
        musicTracks: merged.tracks,
        deletedPresetTrackIds: merged.deletedPresetIds,
        deletedTrackIds: merged.deletedTrackIds,
        favoriteTrackIds: prevEnt.favoriteTrackIds.filter((id) =>
          merged.tracks.some((t) => t.id === id)
        ),
      };
      skipNextOwnerPushRef.current = true;
      skipNextCloudOwnerSyncPushRef.current = true;
      entertainmentRef.current = nextEnt;
      setEntertainment(nextEnt);
      void dbService.saveEntertainment(nextEnt);
      broadcastSyncSignal('entertainment');

      setCurrentTrackId((prevId) => {
        if (merged.tracks.length === 0) {
          setIsPlayingMusic(false);
          setMusicAwaitingInteraction(false);
          return '';
        }
        if (prevId && merged.tracks.some((t) => t.id === prevId)) return prevId;
        return musicShuffleRef.current
          ? pickRandomTrackId(merged.tracks, prevId || readLastRandomTrackId())
          : merged.tracks[0].id;
      });

      if (!options?.skipServerPush && isAdminRef.current) {
        void syncMissingMusicToServer(
          merged.tracks,
          merged.deletedPresetIds,
          merged.deletedTrackIds
        );
      }
    },
    [pickRandomTrackId, syncMissingMusicToServer]
  );

  const applyIncomingOwnerCloudSync = useCallback(
    (remote: OwnerCloudSyncUpdate) => {
      cloudOwnerSyncPulledRef.current = true;
      const localTs = ownerDataUpdatedAtRef.current || getOwnerSyncTimestamp() || 0;
      const remoteTs = typeof remote.clientUpdatedAt === 'number' ? remote.clientUpdatedAt : 0;
      const localIsFreshGuest = isWipedOrFreshGuestEntertainment(entertainmentRef.current);
      const remoteHasRealData = hasMeaningfulOwnerEntertainment(remote.entertainment);
      const preferRemote =
        localIsFreshGuest && remoteHasRealData ? true : remoteTs > localTs;

      if (remote.entertainment) {
        const prevEnt = entertainmentRef.current;
        let mergedEnt = mergeOwnerEntertainment(prevEnt, remote.entertainment, preferRemote);
        if (Array.isArray(remote.prompts) || Array.isArray(remote.deletedPromptIds)) {
          const incomingPromptIds = new Set((remote.prompts || []).map((p) => p.id));
          const mergedDeletedPrompts = sanitizeIdList(
            [
              ...(mergedEnt.deletedPromptIds || []).filter((id) => !incomingPromptIds.has(id)),
              ...(remote.deletedPromptIds || []),
            ],
            1000
          );
          const mergedPrompts = mergePromptLists(
            [mergedEnt.prompts, remote.prompts],
            mergedDeletedPrompts
          );
          mergedEnt = {
            ...mergedEnt,
            prompts: mergedPrompts,
            deletedPromptIds: mergedDeletedPrompts,
          };
          writePromptsVault(mergedPrompts, mergedDeletedPrompts);
        }
        if (
          Array.isArray(remote.customCharacterImages) ||
          Array.isArray(remote.deletedCustomImageIds)
        ) {
          const incomingImgIds = new Set((remote.customCharacterImages || []).map((i) => i.id));
          const mergedDeletedImgs = sanitizeIdList(
            [
              ...(mergedEnt.deletedCustomImageIds || []).filter((id) => !incomingImgIds.has(id)),
              ...(remote.deletedCustomImageIds || []),
            ],
            1000
          );
          const mergedImages = mergeCustomCharImages(
            [mergedEnt.customCharacterImages, remote.customCharacterImages],
            mergedDeletedImgs
          );
          mergedEnt = {
            ...mergedEnt,
            customCharacterImages: mergedImages,
            deletedCustomImageIds: mergedDeletedImgs,
          };
        }

        const prevSig = JSON.stringify(stripCatalogFieldsForOwnerSync(prevEnt));
        const nextSig = JSON.stringify(stripCatalogFieldsForOwnerSync(mergedEnt));
        if (prevSig !== nextSig) {
          skipNextOwnerPushRef.current = true;
          skipNextCloudOwnerSyncPushRef.current = true;
          entertainmentRef.current = mergedEnt;
          setEntertainment(mergedEnt);
          writePermanentProgressVault(mergedEnt);
          void dbService.saveEntertainment(mergedEnt);
          broadcastSyncSignal('entertainment');
        }
      }

      if (remote.profile || remote.themeSettings) {
        const prevSettings = settingsRef.current;
        const mergedSettings = mergeOwnerSettings(
          prevSettings,
          {
            profile: remote.profile,
            themeSettings: remote.themeSettings,
          },
          preferRemote
        );
        if (JSON.stringify(mergedSettings) !== JSON.stringify(prevSettings)) {
          skipNextOwnerPushRef.current = true;
          skipNextCloudOwnerSyncPushRef.current = true;
          settingsRef.current = mergedSettings;
          setSettings(mergedSettings);
          void dbService.saveSettings(mergedSettings);
          broadcastSyncSignal('settings');
        }
      }

      if (remote.deviceUserAccounts) {
        const prevAcc = userAccountStoreRef.current;
        const mergedAcc = mergeDeviceAccountStores(
          prevAcc,
          remote.deviceUserAccounts,
          preferRemote
        );
        if (JSON.stringify(mergedAcc) !== JSON.stringify(prevAcc)) {
          skipNextOwnerPushRef.current = true;
          skipNextCloudOwnerSyncPushRef.current = true;
          userAccountStoreRef.current = mergedAcc;
          setUserAccountStore(mergedAcc);
          void dbService.saveDeviceUserAccounts(mergedAcc);
          broadcastSyncSignal('accounts');
        }
      }

      if (remote.localModules && Object.keys(remote.localModules).length > 0) {
        const changedKeys = applyMergedLocalModules(remote.localModules, preferRemote);
        if (changedKeys.length > 0) {
          broadcastSyncSignal('local-module');
        }
      }

      let catalogTagsOrColsChanged = false;
      if (Array.isArray(remote.tags) || Array.isArray(remote.deletedTagNames)) {
        const localVaultTs = readTagsVault()?.updatedAt || 0;
        const remoteTagsTs = typeof remote.tagsUpdatedAt === 'number' ? remote.tagsUpdatedAt : remoteTs;
        const remoteTags = Array.isArray(remote.tags) ? remote.tags : [];
        const localTags = tagsRef.current;
        const remoteWins =
          remoteTagsTs !== localVaultTs
            ? remoteTagsTs > localVaultTs
            : remoteTags.length >= localTags.length;

        const primaryTags = remoteWins ? remoteTags : localTags;
        const secondaryTags = remoteWins ? localTags : remoteTags;
        const primaryDeleted = remoteWins
          ? (remote.deletedTagNames || []).map((n) => String(n).trim().toLowerCase()).filter(Boolean)
          : deletedTagNamesRef.current;
        const secondaryDeleted = remoteWins
          ? deletedTagNamesRef.current
          : (remote.deletedTagNames || []).map((n) => String(n).trim().toLowerCase()).filter(Boolean);

        const primaryActiveNames = new Set(
          primaryTags.map((t) => t.name.trim().toLowerCase()).filter(Boolean)
        );
        const mergedDeletedTags = Array.from(
          new Set([
            ...primaryDeleted,
            ...secondaryDeleted.filter((n) => !primaryActiveNames.has(n)),
          ])
        );
        const mergedTagsBase = mergeAndDedupeTags(
          [...primaryTags, ...secondaryTags],
          mergedDeletedTags
        );
        const reconciled = reconcileTagsWithCharacters(
          charactersRef.current,
          mergedTagsBase,
          mergedDeletedTags
        );
        const prevTagSig = `${tagsRef.current.map((t) => t.name.toLowerCase()).sort().join('|')}#${deletedTagNamesRef.current.sort().join('|')}`;
        const nextTagSig = `${reconciled.tags.map((t) => t.name.toLowerCase()).sort().join('|')}#${reconciled.deletedTagNames.sort().join('|')}`;
        if (prevTagSig !== nextTagSig) {
          catalogTagsOrColsChanged = true;
          deletedTagNamesRef.current = reconciled.deletedTagNames;
          setDeletedTagNames(reconciled.deletedTagNames);
          void dbService.saveDeletedTagNames(reconciled.deletedTagNames);

          tagsRef.current = reconciled.tags;
          setTags(reconciled.tags);
          void dbService.saveTags(reconciled.tags);
          writeTagsVault(
            reconciled.tags,
            reconciled.deletedTagNames,
            Math.max(localVaultTs, remoteTagsTs) || Date.now()
          );
        }
      }

      if (Array.isArray(remote.collections) || Array.isArray(remote.deletedCollectionIds)) {
        const mergedDelCols = sanitizeDeletedCollectionIds([
          ...deletedCollectionIdsRef.current,
          ...(remote.deletedCollectionIds || []),
        ]);
        const byId = new Map<string, CollectionItem>();
        for (const col of [...collectionsRef.current, ...(remote.collections || [])]) {
          if (!col || !col.id) continue;
          byId.set(col.id, col);
        }
        const mergedCols = filterDeletedCollections(Array.from(byId.values()), mergedDelCols);
        if (
          JSON.stringify(mergedCols) !== JSON.stringify(collectionsRef.current) ||
          mergedDelCols.length !== deletedCollectionIdsRef.current.length
        ) {
          catalogTagsOrColsChanged = true;
          deletedCollectionIdsRef.current = mergedDelCols;
          setDeletedCollectionIds(mergedDelCols);
          void dbService.saveDeletedCollectionIds(mergedDelCols);
          collectionsRef.current = mergedCols;
          setCollections(mergedCols);
          void dbService.saveCollections(mergedCols);
        }
      }

      if (catalogTagsOrColsChanged && isAdminRef.current) {
        void publishCatalogNowRef.current({
          tags: tagsRef.current,
          deletedTagNames: deletedTagNamesRef.current,
          collections: collectionsRef.current,
          deletedCollectionIds: deletedCollectionIdsRef.current,
          retryOnFail: false,
        });
      }

      const reconciledTs = localIsFreshGuest ? remoteTs : Math.max(localTs, remoteTs);
      if (reconciledTs > 0) {
        ownerDataUpdatedAtRef.current = reconciledTs;
        setOwnerSyncTimestampExact(reconciledTs);
      }
      setLastOwnerSyncAt(Date.now());
    },
    [reconcileTagsWithCharacters]
  );

  const syncOwnerNow = useCallback(async (): Promise<boolean> => {
    setIsSyncingOwner(true);
    const withSyncTimeout = <T,>(promise: Promise<T>, ms: number, fallback: T): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((resolve) => {
          window.setTimeout(() => resolve(fallback), ms);
        }),
      ]);
    try {
      await withSyncTimeout(
        Promise.allSettled([
          refreshPublicCatalog(false),
          refreshSharedMusicTracks(),
          refreshPermanentProgress(),
        ]).then(() => undefined),
        11_000,
        undefined
      );
      if (!isAdminRef.current) {
        const updated = await withSyncTimeout(checkAppUpdateOnSync(), 5_000, false);
        if (updated) {
          pushToast('Đã phát hiện bản cập nhật mới — đang đồng bộ & tải lại app ngay! ✨', 'sparkle');
          return true;
        }
        return false;
      }

      const pulledServerFirst = isAdminRef.current
        ? await withSyncTimeout(pullOwnerFullSync(), 9_000, false)
        : false;

      let cloudSyncOk = false;
      const cloudErrors: string[] = [];
      if (isCloudOwnerRef.current) {
        const wasQuotaBlocked = isFirestoreQuotaExceeded();
        clearCloudQuotaCooldown();
        // 1) PULL latest Cloud characters, movies, music & owner tags/collections/currency FIRST so Web & App merge 100% losslessly before pushing back
        const [pulledCharsRes, pulledMoviesRes, pulledMusicRes, pulledOwnerRes] =
          await withSyncTimeout(
            Promise.all([
              pullCloudCharactersOnce(true, { force: true }),
              pullCloudMoviesOnce(true, { force: true }),
              pullCloudMusicOnce(true, { force: true }),
              pullOwnerCloudSyncOnce(true, { force: true }),
            ]),
            24_000,
            [
              { ok: false, characters: [], deletedIds: [], error: 'Cloud pull timeout' },
              {
                ok: false,
                movies: [],
                deletedIds: [],
                explicitDeletedIds: [],
                deletedAtById: {},
                error: 'Cloud pull timeout',
              },
              { ok: false, tracks: [], deletedPresetIds: [], deletedTrackIds: [], error: 'Cloud pull timeout' },
              { ok: false, update: null, error: 'Cloud pull timeout' },
            ]
          );
        if (pulledCharsRes.ok) {
          applyIncomingCloudCharacters({
            characters: pulledCharsRes.characters,
            deletedIds: pulledCharsRes.deletedIds,
          });
        }
        if (pulledMoviesRes.ok) {
          applyIncomingCloudMovies(
            {
              movies: pulledMoviesRes.movies,
              deletedIds: pulledMoviesRes.deletedIds,
              explicitDeletedIds: pulledMoviesRes.explicitDeletedIds,
              deletedAtById: pulledMoviesRes.deletedAtById,
            },
            { skipServerPush: true }
          );
        }
        if (pulledMusicRes.ok) {
          applyIncomingCloudMusic(
            {
              tracks: pulledMusicRes.tracks,
              deletedPresetIds: pulledMusicRes.deletedPresetIds,
              deletedTrackIds: pulledMusicRes.deletedTrackIds,
            },
            { skipServerPush: true }
          );
        }
        if (pulledOwnerRes.ok && pulledOwnerRes.update) {
          applyIncomingOwnerCloudSync(pulledOwnerRes.update);
        }
        if (
          wasQuotaBlocked &&
          (pulledCharsRes.ok || pulledMoviesRes.ok || pulledMusicRes.ok || pulledOwnerRes.ok)
        ) {
          setCloudListenerGen((g) => g + 1);
        }

        // Ensure tags vault mirrors live state before building localModules snapshot
        const existingVaultTs = readTagsVault()?.updatedAt || Date.now();
        writeTagsVault(tagsRef.current, deletedTagNamesRef.current, existingVaultTs);

        // 2) PUSH unified characters, movies, music, tags & owner state to Cloud Firestore
        const [charsRes, moviesRes, musicRes, ownerRes] = await withSyncTimeout(
          Promise.all([
            pushCharactersToCloud(charactersRef.current, deletedCharacterIdsRef.current, { force: true }),
            pushMoviesToCloud(
              entertainmentRef.current.movies || [],
              entertainmentRef.current.deletedMovieIds || [],
              { deletedMovieTimestamps: entertainmentRef.current.deletedMovieTimestamps, force: true }
            ),
            pushMusicToCloud(
              entertainmentRef.current.musicTracks || [],
              entertainmentRef.current.deletedPresetTrackIds || [],
              entertainmentRef.current.deletedTrackIds || [],
              { force: true }
            ),
            pushOwnerCloudSync({
              clientUpdatedAt: Math.max(
                ownerDataUpdatedAtRef.current || getOwnerSyncTimestamp() || Date.now(),
                1
              ),
              entertainment: entertainmentRef.current,
              profile: settingsRef.current.profile,
              themeSettings: extractOwnerThemeSnapshot(settingsRef.current),
              deviceUserAccounts: userAccountStoreRef.current,
              localModules: readLocalModulesSnapshot(),
              tags: tagsRef.current,
              deletedTagNames: deletedTagNamesRef.current,
              tagsUpdatedAt: existingVaultTs,
              collections: collectionsRef.current,
              deletedCollectionIds: deletedCollectionIdsRef.current,
              force: true,
            }),
          ]),
          24_000,
          [
            { ok: false, pushedCount: 0, skippedCount: 0, error: 'Cloud push timeout' },
            { ok: false, pushedCount: 0, skippedCount: 0, error: 'Cloud push timeout' },
            { ok: false, pushedCount: 0, skippedCount: 0, error: 'Cloud push timeout' },
            { ok: false, error: 'Cloud push timeout' },
          ]
        );
        cloudSyncOk = Boolean(charsRes.ok && moviesRes.ok && musicRes.ok && ownerRes.ok);
        for (const r of [
          pulledCharsRes,
          pulledMoviesRes,
          pulledMusicRes,
          pulledOwnerRes,
          moviesRes,
          charsRes,
          musicRes,
          ownerRes,
        ]) {
          if (!r.ok && r.error) {
            cloudErrors.push(formatCloudSyncError(r.error));
          }
        }
        if (cloudSyncOk || isFirestoreQuotaExceeded()) {
          setLastCloudSyncError(null);
        } else if (cloudErrors.length > 0) {
          setLastCloudSyncError(cloudErrors[0]);
        }
      } else if (!isFirestoreQuotaExceeded()) {
        // Even before re-linking Google Cloud after reinstall, allow manual Chủ Tiệm Sync to pull public Cloud characters, movies & music
        const [pulledPublicChars, pulledPublicMovies, pulledPublicMusic] = await withSyncTimeout(
          Promise.all([
            pullCloudCharactersOnce(false),
            pullCloudMoviesOnce(false),
            pullCloudMusicOnce(false),
          ]),
          10_000,
          [
            { ok: false, characters: [], deletedIds: [] },
            { ok: false, movies: [], deletedIds: [], explicitDeletedIds: [], deletedAtById: {} },
            { ok: false, tracks: [], deletedPresetIds: [], deletedTrackIds: [] },
          ]
        );
        if (pulledPublicChars.ok) {
          applyIncomingCloudCharacters({
            characters: pulledPublicChars.characters,
            deletedIds: pulledPublicChars.deletedIds,
          });
        }
        if (pulledPublicMovies.ok) {
          applyIncomingCloudMovies(
            {
              movies: pulledPublicMovies.movies,
              deletedIds: pulledPublicMovies.deletedIds,
              explicitDeletedIds: pulledPublicMovies.explicitDeletedIds,
              deletedAtById: pulledPublicMovies.deletedAtById,
            },
            { skipServerPush: true }
          );
        }
        if (pulledPublicMusic.ok) {
          applyIncomingCloudMusic(
            {
              tracks: pulledPublicMusic.tracks,
              deletedPresetIds: pulledPublicMusic.deletedPresetIds,
              deletedTrackIds: pulledPublicMusic.deletedTrackIds,
            },
            { skipServerPush: true }
          );
        }
      }

      // 3) Persist the newly merged catalog (all chars + all tags + collections) & music to THIS origin's Express server too
      const catalogPushed = isAdminRef.current
        ? await withSyncTimeout(
            publishCatalogNowRef.current({
              characters: charactersRef.current,
              deletedCharacterIds: deletedCharacterIdsRef.current,
              tags: tagsRef.current,
              deletedTagNames: deletedTagNamesRef.current,
              collections: collectionsRef.current,
              deletedCollectionIds: deletedCollectionIdsRef.current,
              retryOnFail: true,
            }),
            9_000,
            false
          )
        : false;
      if (isAdminRef.current && hasExpressBackendRef.current) {
        await withSyncTimeout(
          syncMissingMusicToServer(
            entertainmentRef.current.musicTracks || [],
            entertainmentRef.current.deletedPresetTrackIds || [],
            entertainmentRef.current.deletedTrackIds || []
          ),
          8_500,
          undefined
        );
      }
      const pulled = pulledServerFirst || (isAdminRef.current ? await withSyncTimeout(pullOwnerFullSync(), 9_000, false) : false);
      if (isCloudOwnerRef.current) {
        skipNextCloudOwnerSyncPushRef.current = true;
      }
      const pushed = isAdminRef.current ? await withSyncTimeout(pushOwnerFullSync(), 9_000, false) : false;
      const ok = catalogPushed || cloudSyncOk || pulled || pushed;
      const updatingBuild = await withSyncTimeout(checkAppUpdateOnSync(), 5_000, false);
      if (updatingBuild) {
        setLastOwnerSyncAt(Date.now());
        pushToast('Đã đồng bộ dữ liệu & phát hiện bản cập nhật mới — đang tải lại app ngay! ✨', 'sparkle');
        return true;
      }
      if (isCloudOwnerRef.current && cloudErrors.length > 0 && !(catalogPushed || pulled || pushed)) {
        pushToast(cloudErrors[0], 'error');
        return false;
      }
      if (ok) {
        setLastOwnerSyncAt(Date.now());
        const musicCount = (entertainmentRef.current.musicTracks || []).length;
        const movieCount = (entertainmentRef.current.movies || []).length;
        const syncedSummary = `${charactersRef.current.length} nhân vật · ${tagsRef.current.length} thẻ tag · ${musicCount} bài hát · ${movieCount} phim`;
        if (isCloudOwnerRef.current && cloudErrors.length > 0) {
          pushToast(
            `Đã lưu & đồng bộ qua máy chủ Tiệm Bánh (${syncedSummary})! (Cloud Firestore hôm nay đã chạm hạn mức đọc miễn phí, tự mở lại sau 15:00 chiều VN) ✨`,
            'sparkle'
          );
        } else if (isCloudOwnerRef.current) {
          pushToast(
            `Đã đồng bộ Cloud App ↔ Web thành công (${syncedSummary}) — mọi dữ liệu đã khớp! ☁️💜`,
            'sparkle'
          );
        } else {
          pushToast(
            `Đã đồng bộ máy chủ hiện tại (${syncedSummary})! Bấm nút "☁️ Cloud" để kết nối Google đồng bộ App ↔ Web nhé!`,
            'info'
          );
        }
      } else {
        pushToast('Chưa thể kết nối máy chủ để đồng bộ lúc này, hãy thử lại sau nhé!', 'error');
      }
      return ok;
    } finally {
      setIsSyncingOwner(false);
    }
  }, [
    refreshPublicCatalog,
    refreshSharedMusicTracks,
    refreshPermanentProgress,
    applyIncomingCloudCharacters,
    applyIncomingCloudMovies,
    applyIncomingCloudMusic,
    applyIncomingOwnerCloudSync,
    syncMissingMusicToServer,
    pullOwnerFullSync,
    pushOwnerFullSync,
    pushToast,
  ]);

  const exchangeGoogleTokenWithExpress = useCallback(
    async (
      user: User,
      options?: { silent?: boolean }
    ): Promise<{ ok: boolean; mode: 'express' | 'cloud-only' | 'failed'; message?: string }> => {
      if (!isVerifiedOwnerUser(user)) {
        return { ok: false, mode: 'failed', message: 'Tài khoản Google chưa khớp Chủ Tiệm.' };
      }
      if (options?.silent && googleAuthExchangeInFlightRef.current) {
        return { ok: false, mode: 'failed' };
      }
      googleAuthExchangeInFlightRef.current = true;
      try {
        if (!hasExpressBackendRef.current) {
          isAdminRef.current = true;
          setOwnerSyncModeActive(true);
          setAdminStatus((prev) => ({ ...prev, authenticated: true, needsFirstRunClaim: false }));
          return { ok: true, mode: 'cloud-only' };
        }
        const idToken = await user.getIdToken();
        const res = await postAdminJson<{
          authenticated?: boolean;
          token?: string;
          message?: string;
          error?: string;
        }>('/api/admin/login-google', { idToken });

        if (res.kind === 'json' && res.ok && res.data.token) {
          adminAuthSeqRef.current += 1;
          adminTokenRef.current = res.data.token;
          isAdminRef.current = true;
          setOwnerSyncModeActive(true);
          try {
            window.localStorage.setItem('tbgm_owner_device_locked_v1', 'true');
            window.localStorage.removeItem('tbgm_guest_currencies_reset_v2');
          } catch {
            // ignore
          }
          if (isWipedOrFreshGuestEntertainment(entertainmentRef.current)) {
            ownerDataUpdatedAtRef.current = 0;
            clearOwnerSyncTimestamp();
          }
          setAdminStatus((prev) => ({ ...prev, authenticated: true, needsFirstRunClaim: false }));
          return { ok: true, mode: 'express', message: res.data.message };
        }
        if (res.kind === 'no-express') {
          isAdminRef.current = true;
          setOwnerSyncModeActive(true);
          setAdminStatus((prev) => ({ ...prev, authenticated: true, needsFirstRunClaim: false }));
          return { ok: true, mode: 'cloud-only' };
        }
        return {
          ok: false,
          mode: 'failed',
          message:
            res.kind === 'json'
              ? res.data.error || 'Chưa xác thực được Google Chủ Tiệm trên máy chủ.'
              : 'Máy chủ mật khẩu tạm thời không phản hồi khi xác thực Google.',
        };
      } catch {
        return { ok: false, mode: 'failed' };
      } finally {
        googleAuthExchangeInFlightRef.current = false;
      }
    },
    [postAdminJson]
  );

  const connectCloudSync = useCallback(async (): Promise<boolean> => {
    setCloudSyncBusy(true);
    setLastCloudSyncError(null);
    try {
      const user = isVerifiedOwnerUser(auth.currentUser)
        ? auth.currentUser!
        : await signInOwnerWithGoogle();
      if (!isVerifiedOwnerUser(user)) {
        await signOutCloudSync();
        const errMsg =
          'Vui lòng đăng nhập đúng tài khoản Google Chủ Tiệm (sylus1012@gmail.com) để mở khóa & bật Cloud Sync nhé!';
        setLastCloudSyncError(errMsg);
        pushToast(errMsg, 'error');
        return false;
      }
      setIsCloudOwner(true);
      isCloudOwnerRef.current = true;
      setCloudSyncEmail(user.email || null);
      if (!isAdminRef.current) {
        const exchanged = await exchangeGoogleTokenWithExpress(user);
        if (exchanged.ok) {
          setAdminModalOpen(false);
        } else if (!hasExpressBackendRef.current) {
          isAdminRef.current = true;
          setAdminStatus((prev) => ({ ...prev, authenticated: true }));
          setOwnerSyncModeActive(true);
          setAdminModalOpen(false);
        } else if (exchanged.message) {
          setLastCloudSyncError(exchanged.message);
        }
      }
      clearCloudQuotaCooldown();
      setCloudListenerGen((g) => g + 1);

      // Pull existing Cloud characters, movies, music & owner tags/collections/coins FIRST so both sides merge losslessly
      const [pulledCharsRes, pulledMoviesRes, pulledMusicRes, pulledOwnerRes] = await Promise.all([
        pullCloudCharactersOnce(true, { force: true }),
        pullCloudMoviesOnce(true, { force: true }),
        pullCloudMusicOnce(true, { force: true }),
        pullOwnerCloudSyncOnce(true, { force: true }),
      ]);
      if (pulledCharsRes.ok) {
        applyIncomingCloudCharacters({
          characters: pulledCharsRes.characters,
          deletedIds: pulledCharsRes.deletedIds,
        });
      }
      if (pulledMoviesRes.ok) {
        applyIncomingCloudMovies(
          {
            movies: pulledMoviesRes.movies,
            deletedIds: pulledMoviesRes.deletedIds,
            explicitDeletedIds: pulledMoviesRes.explicitDeletedIds,
            deletedAtById: pulledMoviesRes.deletedAtById,
          },
          { skipServerPush: true }
        );
      }
      if (pulledMusicRes.ok) {
        applyIncomingCloudMusic(
          {
            tracks: pulledMusicRes.tracks,
            deletedPresetIds: pulledMusicRes.deletedPresetIds,
            deletedTrackIds: pulledMusicRes.deletedTrackIds,
          },
          { skipServerPush: true }
        );
      }
      if (pulledOwnerRes.ok) {
        cloudOwnerSyncPulledRef.current = true;
        if (pulledOwnerRes.update) {
          applyIncomingOwnerCloudSync(pulledOwnerRes.update);
        }
      }

      const existingVaultTs = readTagsVault()?.updatedAt || Date.now();
      writeTagsVault(tagsRef.current, deletedTagNamesRef.current, existingVaultTs);

      const [charsRes, moviesRes, musicRes, ownerRes] = await Promise.all([
        pushCharactersToCloud(charactersRef.current, deletedCharacterIdsRef.current, { force: true }),
        pushMoviesToCloud(
          entertainmentRef.current.movies || [],
          entertainmentRef.current.deletedMovieIds || [],
          { deletedMovieTimestamps: entertainmentRef.current.deletedMovieTimestamps, force: true }
        ),
        pushMusicToCloud(
          entertainmentRef.current.musicTracks || [],
          entertainmentRef.current.deletedPresetTrackIds || [],
          entertainmentRef.current.deletedTrackIds || [],
          { force: true }
        ),
        pushOwnerCloudSync({
          clientUpdatedAt: Math.max(
            ownerDataUpdatedAtRef.current || getOwnerSyncTimestamp() || Date.now(),
            1
          ),
          entertainment: entertainmentRef.current,
          profile: settingsRef.current.profile,
          themeSettings: extractOwnerThemeSnapshot(settingsRef.current),
          deviceUserAccounts: userAccountStoreRef.current,
          localModules: readLocalModulesSnapshot(),
          tags: tagsRef.current,
          deletedTagNames: deletedTagNamesRef.current,
          tagsUpdatedAt: existingVaultTs,
          collections: collectionsRef.current,
          deletedCollectionIds: deletedCollectionIdsRef.current,
          force: true,
        }),
      ]);
      if (isAdminRef.current && hasExpressBackendRef.current) {
        void publishCatalogNowRef.current({
          characters: charactersRef.current,
          deletedCharacterIds: deletedCharacterIdsRef.current,
          tags: tagsRef.current,
          deletedTagNames: deletedTagNamesRef.current,
          collections: collectionsRef.current,
          deletedCollectionIds: deletedCollectionIdsRef.current,
          retryOnFail: false,
        });
        void syncMissingMusicToServer(
          entertainmentRef.current.musicTracks || [],
          entertainmentRef.current.deletedPresetTrackIds || [],
          entertainmentRef.current.deletedTrackIds || []
        );
        void pushOwnerFullSync({ useKeepalive: false });
      }
      if (charsRes.ok && moviesRes.ok && musicRes.ok && ownerRes.ok) {
        setLastCloudSyncError(null);
        setLastOwnerSyncAt(Date.now());
        const musicCount = (entertainmentRef.current.musicTracks || []).length;
        const movieCount = (entertainmentRef.current.movies || []).length;
        pushToast(
          `☁️ Đã kết nối Cloud Sync thành công (${charactersRef.current.length} nhân vật · ${tagsRef.current.length} thẻ tag · ${musicCount} bài hát · ${movieCount} phim đã đồng bộ App ↔ Web)!`,
          'sparkle'
        );
        return true;
      }
      const rawErr =
        pulledOwnerRes.error ||
        pulledCharsRes.error ||
        pulledMoviesRes.error ||
        pulledMusicRes.error ||
        moviesRes.error ||
        charsRes.error ||
        musicRes.error ||
        ownerRes.error ||
        'Chưa đẩy được toàn bộ dữ liệu lên Cloud, anh thử lại nhé!';
      const formattedErr = formatCloudSyncError(rawErr);
      setLastCloudSyncError(formattedErr);
      pushToast(formattedErr, 'error');
      return false;
    } catch (err) {
      const code = (err as { code?: string } | null)?.code || '';
      const msg = err instanceof Error ? err.message : String(err);
      let userMsg = '';
      if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
        userMsg =
          'Trình duyệt đang chặn cửa sổ đăng nhập Google. Anh cho phép pop-up hoặc mở 1 lần bằng Samsung Internet/Chrome để nối Cloud nhé!';
      } else if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
        const host = window.location.hostname || 'domain hiện tại';
        userMsg = `Tên miền "${host}" chưa được cấp phép đăng nhập Google trong Firebase. Anh mở Firebase Console (project quirky-pathway-4lcf1) → Authentication → Settings → Authorized domains → Add domain → dán "${host}" vào là bấm đăng nhập Google được ngay!`;
      } else if (
        code === 'auth/operation-not-supported-in-this-environment' ||
        msg.includes('operation-not-supported')
      ) {
        userMsg =
          'Chế độ App WebAPK hiện chưa mở được pop-up Google trực tiếp — anh mở web bằng trình duyệt Samsung/Chrome đăng nhập Google 1 lần rồi quay lại App nhé!';
      } else if (code === 'auth/network-request-failed' || msg.includes('network-request-failed')) {
        userMsg = 'Lỗi mạng khi kết nối Google Cloud Sync. Anh kiểm tra Wi-Fi/4G rồi thử lại nhé!';
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        msg.includes('popup-closed-by-user')
      ) {
        pushToast('Anh đã đóng cửa sổ đăng nhập Google trước khi hoàn tất.', 'info');
        return false;
      } else {
        userMsg = `Lỗi kết nối Google Cloud (${code || 'auth'}): ${msg}`;
      }
      setLastCloudSyncError(userMsg);
      pushToast(userMsg, 'error');
      return false;
    } finally {
      setCloudSyncBusy(false);
    }
  }, [
    applyIncomingCloudCharacters,
    applyIncomingCloudMovies,
    applyIncomingCloudMusic,
    applyIncomingOwnerCloudSync,
    exchangeGoogleTokenWithExpress,
    syncMissingMusicToServer,
    pushOwnerFullSync,
    pushToast,
  ]);

  const disconnectCloudSync = useCallback(async (): Promise<void> => {
    try {
      await signOutCloudSync();
    } catch {
      // ignore sign-out errors
    }
    setIsCloudOwner(false);
    isCloudOwnerRef.current = false;
    setCloudSyncEmail(null);
    setLastCloudSyncError(null);
  }, []);

  // Track Firebase Auth state across reloads so Cloud Sync & Owner Google auth stay active automatically
  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setCloudAuthReady(true);
    }, 3000);
    const unsub = onAuthStateChanged(auth, (user) => {
      window.clearTimeout(fallbackTimer);
      const verifiedOwner = isVerifiedOwnerUser(user);
      setIsCloudOwner(verifiedOwner);
      isCloudOwnerRef.current = verifiedOwner;
      setCloudSyncEmail(verifiedOwner ? user?.email || null : null);
      setCloudAuthReady(true);
      if (verifiedOwner && user) {
        setLastCloudSyncError(null);
        if (!hasExpressBackendRef.current) {
          isAdminRef.current = true;
          setAdminStatus((prev) => ({ ...prev, authenticated: true }));
        } else if (!isAdminRef.current) {
          void exchangeGoogleTokenWithExpress(user, { silent: true }).then((res) => {
            if (res.ok && res.mode === 'express') {
              void Promise.all([refreshPublicCatalog(false), pullOwnerFullSync()]);
            }
          });
        }
      } else {
        cloudOwnerSyncPulledRef.current = false;
      }
      setOwnerSyncModeActive(isAdminRef.current || verifiedOwner);
    });
    return () => {
      window.clearTimeout(fallbackTimer);
      unsub();
    };
  }, [exchangeGoogleTokenWithExpress, refreshPublicCatalog, pullOwnerFullSync]);

  // Real-time Cloud Firestore listener: pulls any character uploaded from App or Web immediately for Owner,
  // and avoids wasteful full-collection guest reads whenever the Express server catalog is already serving public characters.
  useEffect(() => {
    if (!dbHydrated || !cloudAuthReady) return;
    if (!isCloudOwner) {
      if (!serverCatalogInitializedRef.current) {
        void pullCloudCharactersOnce(false).then((res) => {
          if (res.ok) {
            applyIncomingCloudCharacters({
              characters: res.characters,
              deletedIds: res.deletedIds,
            });
          }
        });
      }
      return;
    }
    const unsub = subscribeCloudCharacters(true, applyIncomingCloudCharacters);
    return () => unsub();
  }, [dbHydrated, cloudAuthReady, isCloudOwner, cloudListenerGen, applyIncomingCloudCharacters]);

  // Self-healing Cloud push: always ensure Cloud Owner snapshot & catalogs have been pulled first before pushing
  useEffect(() => {
    if (!dbHydrated || !cloudAuthReady || !isCloudOwner) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        if (isAdminRef.current && hasExpressBackendRef.current && !ownerFullSyncInitializedRef.current) {
          await pullOwnerFullSync();
          if (cancelled) return;
        }
        const metaCache = hasCachedCloudCatalogMeta();
        const pullTasks: Array<Promise<void>> = [];
        if (!cloudOwnerSyncPulledRef.current) {
          pullTasks.push(
            pullOwnerCloudSyncOnce(true).then((pulled) => {
              if (!pulled.ok || cancelled) return;
              cloudOwnerSyncPulledRef.current = true;
              if (pulled.update) {
                applyIncomingOwnerCloudSync(pulled.update);
              }
            })
          );
        }
        if (!metaCache.characters) {
          pullTasks.push(
            pullCloudCharactersOnce(true).then((res) => {
              if (res.ok && !cancelled) {
                applyIncomingCloudCharacters({
                  characters: res.characters,
                  deletedIds: res.deletedIds,
                });
              }
            })
          );
        }
        if (!metaCache.movies) {
          pullTasks.push(
            pullCloudMoviesOnce(true).then((res) => {
              if (res.ok && !cancelled) {
                applyIncomingCloudMovies({
                  movies: res.movies,
                  deletedIds: res.deletedIds,
                  explicitDeletedIds: res.explicitDeletedIds,
                  deletedAtById: res.deletedAtById,
                });
              }
            })
          );
        }
        if (!metaCache.music) {
          pullTasks.push(
            pullCloudMusicOnce(true).then((res) => {
              if (res.ok && !cancelled) {
                applyIncomingCloudMusic({
                  tracks: res.tracks,
                  deletedPresetIds: res.deletedPresetIds,
                  deletedTrackIds: res.deletedTrackIds,
                });
              }
            })
          );
        }
        if (pullTasks.length > 0) {
          await Promise.all(pullTasks);
        }
        if (cancelled || !cloudOwnerSyncPulledRef.current) return;

        const existingVaultTs = readTagsVault()?.updatedAt || Date.now();
        writeTagsVault(tagsRef.current, deletedTagNamesRef.current, existingVaultTs);

        const tasks: Array<Promise<{ ok: boolean; error?: string }>> = [];
        if (charactersRef.current.length > 0 || deletedCharacterIdsRef.current.length > 0) {
          tasks.push(pushCharactersToCloud(charactersRef.current, deletedCharacterIdsRef.current));
        }
        const ent = entertainmentRef.current;
        prevMoviesSigRef.current = `${(ent.movies || []).map((m) => `${m.id}:${m.title}:${m.youtubeId || ''}:${m.updatedAt || 0}`).join('|')}#${(ent.deletedMovieIds || []).join('|')}`;
        if ((ent.movies || []).length > 0 || (ent.deletedMovieIds || []).length > 0) {
          tasks.push(
            pushMoviesToCloud(ent.movies || [], ent.deletedMovieIds || [], {
              deletedMovieTimestamps: ent.deletedMovieTimestamps,
            })
          );
        }
        if (
          (ent.musicTracks || []).length > 0 ||
          (ent.deletedPresetTrackIds || []).length > 0 ||
          (ent.deletedTrackIds || []).length > 0
        ) {
          tasks.push(
            pushMusicToCloud(
              ent.musicTracks || [],
              ent.deletedPresetTrackIds || [],
              ent.deletedTrackIds || []
            )
          );
        }
        if (!isWipedOrFreshGuestEntertainment(ent)) {
          tasks.push(
            pushOwnerCloudSync({
              clientUpdatedAt: Math.max(
                ownerDataUpdatedAtRef.current || getOwnerSyncTimestamp() || Date.now(),
                1
              ),
              entertainment: ent,
              profile: settingsRef.current.profile,
              themeSettings: extractOwnerThemeSnapshot(settingsRef.current),
              deviceUserAccounts: userAccountStoreRef.current,
              localModules: readLocalModulesSnapshot(),
              tags: tagsRef.current,
              deletedTagNames: deletedTagNamesRef.current,
              tagsUpdatedAt: existingVaultTs,
              collections: collectionsRef.current,
              deletedCollectionIds: deletedCollectionIdsRef.current,
            })
          );
        }
        const results = await Promise.all(tasks);
        if (cancelled) return;
        const failed = results.find((r) => !r.ok && r.error);
        if (failed?.error && !isFirestoreQuotaExceeded()) {
          setLastCloudSyncError(formatCloudSyncError(failed.error));
        } else {
          setLastCloudSyncError((prev) => (prev === null ? prev : null));
        }
      })();
    }, 1800);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    dbHydrated,
    cloudAuthReady,
    isCloudOwner,
    cloudListenerGen,
    pullOwnerFullSync,
    applyIncomingCloudCharacters,
    applyIncomingCloudMovies,
    applyIncomingCloudMusic,
    applyIncomingOwnerCloudSync,
  ]);

  // Real-time Cloud Firestore listener for Cinema Movies (App <-> Web)
  useEffect(() => {
    if (!dbHydrated || !cloudAuthReady || !isCloudOwner) return;
    const unsub = subscribeCloudMovies(true, applyIncomingCloudMovies);
    return () => unsub();
  }, [dbHydrated, cloudAuthReady, isCloudOwner, cloudListenerGen, applyIncomingCloudMovies]);

  // Immediate reactive Cloud push whenever Owner adds or deletes a movie locally
  useEffect(() => {
    if (!dbHydrated || !isCloudOwner) return;
    const nextSig = `${(entertainment.movies || []).map((m) => `${m.id}:${m.title}:${m.youtubeId || ''}:${m.updatedAt || 0}`).join('|')}#${(entertainment.deletedMovieIds || []).join('|')}`;
    if (skipNextMoviesCloudPushRef.current) {
      skipNextMoviesCloudPushRef.current = false;
      prevMoviesSigRef.current = nextSig;
      return;
    }
    if (prevMoviesSigRef.current && prevMoviesSigRef.current !== nextSig) {
      prevMoviesSigRef.current = nextSig;
      void pushMoviesToCloud(entertainment.movies || [], entertainment.deletedMovieIds || [], {
        deletedMovieTimestamps: entertainment.deletedMovieTimestamps,
      }).then((res) => {
        if (!res.ok && res.error && !isFirestoreQuotaExceeded()) {
          const msg = formatCloudSyncError(res.error);
          setLastCloudSyncError(msg);
          pushToast(msg, 'error');
        } else {
          setLastCloudSyncError(null);
        }
      });
    } else if (!prevMoviesSigRef.current) {
      prevMoviesSigRef.current = nextSig;
    }
  }, [dbHydrated, isCloudOwner, entertainment.movies, entertainment.deletedMovieIds, entertainment.deletedMovieTimestamps, pushToast]);

  // Real-time Cloud Firestore listener for Music Tracks (App <-> Web)
  useEffect(() => {
    if (!dbHydrated || !cloudAuthReady || !isCloudOwner) return;
    const unsub = subscribeCloudMusic(true, applyIncomingCloudMusic);
    return () => unsub();
  }, [dbHydrated, cloudAuthReady, isCloudOwner, cloudListenerGen, applyIncomingCloudMusic]);

  // Real-time Cloud Firestore listener for Owner progression, profile, theme/seal, tags & local modules
  useEffect(() => {
    if (!dbHydrated || !cloudAuthReady || !isCloudOwner) return;
    const unsub = subscribeOwnerCloudSync(isCloudOwner, applyIncomingOwnerCloudSync);
    return () => unsub();
  }, [dbHydrated, cloudAuthReady, isCloudOwner, cloudListenerGen, applyIncomingOwnerCloudSync]);

  const loadDatabase = useCallback(async () => {
    setDbError(null);
    // Start public catalog, shared music & permanent progress fetches immediately in parallel
    const remoteSyncPromise = Promise.allSettled([
      refreshPublicCatalog(true),
      refreshSharedMusicTracks(),
      refreshPermanentProgress(),
    ]);

    try {
      const [data, savedUserAccounts] = await Promise.all([
        dbService.loadAll(),
        dbService.loadDeviceUserAccounts(),
      ]);
      const validActiveId =
        savedUserAccounts.activeAccountId &&
        savedUserAccounts.accounts.some((a) => a.id === savedUserAccounts.activeAccountId)
          ? savedUserAccounts.activeAccountId
          : savedUserAccounts.accounts[0]?.id || null;
      const hydratedAccountStore: DeviceUserAccountStore = {
        activeAccountId: validActiveId,
        accounts: savedUserAccounts.accounts,
      };
      userAccountStoreRef.current = hydratedAccountStore;
      setUserAccountStore(hydratedAccountStore);
      if (!validActiveId && !hasPromptedUserGateRef.current) {
        hasPromptedUserGateRef.current = true;
        setUserAccountModalOpen(true);
      }
      const remotePermanent = serverPermanentProgressRef.current;
      const localPermanentVault = readPermanentProgressVault();
      const normalizedEnt = normalizeEntertainmentState(data.entertainment, {
        fallbackOwnedFrames: [
          ...(remotePermanent?.ownedAvatarFrames || []),
          ...(localPermanentVault?.ownedAvatarFrames || []),
        ],
        fallbackEquippedFrameId:
          data.entertainment.equippedAvatarFrameId ??
          localPermanentVault?.equippedAvatarFrameId ??
          remotePermanent?.equippedAvatarFrameId,
        accountFrameIds: savedUserAccounts.accounts.map((a) => a.frameId),
        extraCheckedDaysByMonth: {
          ...(remotePermanent?.checkedDaysByMonth || {}),
          ...(localPermanentVault?.checkedDaysByMonth || {}),
        },
        extraCheckInStreak: Math.max(
          remotePermanent?.checkInStreak ?? 0,
          localPermanentVault?.checkInStreak ?? 0
        ),
        extraExp: Math.max(
          data.entertainment.exp || 0,
          remotePermanent?.exp ?? 0,
          localPermanentVault?.exp ?? 0
        ),
        extraClaimedLevelRewards: [
          ...(data.entertainment.claimedLevelRewards || []),
          ...(remotePermanent?.claimedLevelRewards || []),
          ...(localPermanentVault?.claimedLevelRewards || []),
        ],
      });
      const todayKey = getLocalDateKey();
      const storedQuestDate = normalizedEnt.dailyQuestsDate;
      const shouldResetQuests = Boolean(storedQuestDate && storedQuestDate !== todayKey);
      const needsQuestDateInit = !storedQuestDate;
      const remoteMusic = serverMusicTracksRef.current;
      const vault = readMusicVault();

      const mergedMusic = mergeMusicStates({
        serverTracks: remoteMusic?.tracks,
        localTracks: normalizedEnt.musicTracks,
        vaultTracks: vault.tracks,
        deletedPresetIdsLists: [
          remoteMusic?.deletedPresetIds,
          normalizedEnt.deletedPresetTrackIds,
          vault.deletedPresetIds,
        ],
        deletedTrackIdsLists: [
          remoteMusic?.deletedTrackIds,
          normalizedEnt.deletedTrackIds,
          vault.deletedTrackIds,
        ],
      });
      const effectiveTracks = mergedMusic.tracks;
      const effectiveDeletedPresetIds = mergedMusic.deletedPresetIds;
      const effectiveDeletedTrackIds = mergedMusic.deletedTrackIds;
      writeMusicVault(effectiveTracks, effectiveDeletedPresetIds, effectiveDeletedTrackIds);

      const remoteCatalog = serverCatalogSnapshotRef.current;
      const promptsVault = readPromptsVault();
      const incomingPromptIds = new Set(
        Array.isArray(remoteCatalog?.prompts) ? remoteCatalog.prompts.map((p) => p.id) : []
      );
      const mergedDeletedPromptIds = sanitizeIdList(
        [
          ...(normalizedEnt.deletedPromptIds || []).filter((id) => !incomingPromptIds.has(id)),
          ...(promptsVault?.deletedPromptIds || []).filter((id) => !incomingPromptIds.has(id)),
          ...(Array.isArray(remoteCatalog?.deletedPromptIds) ? remoteCatalog.deletedPromptIds : []),
        ],
        1000
      );
      const mergedPrompts = mergePromptLists(
        [normalizedEnt.prompts, promptsVault?.prompts, remoteCatalog?.prompts],
        mergedDeletedPromptIds
      );
      const incomingImgIds = new Set(
        Array.isArray(remoteCatalog?.customCharacterImages)
          ? remoteCatalog.customCharacterImages.map((i) => i.id)
          : []
      );
      const mergedDeletedImageIds = sanitizeIdList(
        [
          ...(normalizedEnt.deletedCustomImageIds || []).filter((id) => !incomingImgIds.has(id)),
          ...(Array.isArray(remoteCatalog?.deletedCustomImageIds)
            ? remoteCatalog.deletedCustomImageIds
            : []),
        ],
        1000
      );
      const mergedCustomImages = mergeCustomCharImages(
        [normalizedEnt.customCharacterImages, remoteCatalog?.customCharacterImages],
        mergedDeletedImageIds
      );

      const cleanedEntertainment: EntertainmentState = {
        ...normalizedEnt,
        prompts: mergedPrompts,
        deletedPromptIds: mergedDeletedPromptIds,
        customCharacterImages: mergedCustomImages,
        deletedCustomImageIds: mergedDeletedImageIds,
        musicTracks: effectiveTracks,
        deletedPresetTrackIds: effectiveDeletedPresetIds,
        deletedTrackIds: effectiveDeletedTrackIds,
        favoriteTrackIds: normalizedEnt.favoriteTrackIds.filter((id) =>
          effectiveTracks.some((t) => t.id === id)
        ),
        dailyQuestsDate: todayKey,
        dailyQuests: shouldResetQuests
          ? createFreshDailyQuests()
          : normalizedEnt.dailyQuests.length > 0
            ? ensureSpecialEventQuests(normalizedEnt.dailyQuests)
            : createFreshDailyQuests(),
      };
      const permanentRecoveredFromVaultOrServer =
        (normalizedEnt.ownedAvatarFrames?.length ?? 0) >
          (data.entertainment.ownedAvatarFrames?.length ?? 0) ||
        JSON.stringify(normalizedEnt.checkedDaysByMonth || {}) !==
          JSON.stringify(data.entertainment.checkedDaysByMonth || {}) ||
        normalizedEnt.checkInStreak !== data.entertainment.checkInStreak ||
        normalizedEnt.equippedAvatarFrameId !== data.entertainment.equippedAvatarFrameId ||
        mergedPrompts.length !== (data.entertainment.prompts || []).length ||
        mergedCustomImages.length !== (data.entertainment.customCharacterImages || []).length;

      const inventoryPurgedOnLoad =
        cleanedEntertainment.inventory.length === 0 &&
        (data.entertainment.inventory?.length ?? 0) > 0;

      if (
        shouldResetQuests ||
        needsQuestDateInit ||
        remoteMusic ||
        mergedMusic.serverMissingCustomTracks.length > 0 ||
        permanentRecoveredFromVaultOrServer ||
        inventoryPurgedOnLoad
      ) {
        void dbService.saveEntertainment(cleanedEntertainment);
      }
      writePermanentProgressVault(cleanedEntertainment);
      writePromptsVault(cleanedEntertainment.prompts, cleanedEntertainment.deletedPromptIds || []);

      if (isAdminRef.current && mergedMusic.serverMissingCustomTracks.length > 0) {
        void syncMissingMusicToServer(
          effectiveTracks,
          effectiveDeletedPresetIds,
          effectiveDeletedTrackIds
        );
      }

      let resolvedHydratedSettings = data.settings;
      if (remotePermanent?.themeSettings) {
        const localTs = resolvedHydratedSettings.themeVaultUpdatedAt || 0;
        const remoteTs = remotePermanent.themeSettings.updatedAt || 0;
        if (remoteTs > localTs) {
          resolvedHydratedSettings = mergeThemeVaultIntoSettings(
            resolvedHydratedSettings,
            remotePermanent.themeSettings
          );
          writeThemeVault(resolvedHydratedSettings, remoteTs);
          void dbService.saveSettings(resolvedHydratedSettings);
        }
      }

      if (remotePermanent) {
        const srvFrameSet = new Set(remotePermanent.ownedAvatarFrames || []);
        const localHasMoreFrames = (cleanedEntertainment.ownedAvatarFrames || []).some(
          (id) => !srvFrameSet.has(id)
        );
        const localHasMoreChecked = Object.entries(
          cleanedEntertainment.checkedDaysByMonth || {}
        ).some(([mKey, days]) => {
          const srvSet = new Set(remotePermanent.checkedDaysByMonth?.[mKey] || []);
          return days.some((d) => !srvSet.has(d));
        });
        const localHasEquipMissing =
          Boolean(cleanedEntertainment.equippedAvatarFrameId) &&
          !remotePermanent.equippedAvatarFrameId;
        const localThemeTs = resolvedHydratedSettings.themeVaultUpdatedAt || 0;
        const remoteThemeTs = remotePermanent.themeSettings?.updatedAt || 0;
        const localHasNewerTheme =
          localThemeTs > 0 && (!remotePermanent.themeSettings || localThemeTs > remoteThemeTs);
        if (
          localHasMoreFrames ||
          localHasMoreChecked ||
          localHasEquipMissing ||
          cleanedEntertainment.checkInStreak > remotePermanent.checkInStreak ||
          localHasNewerTheme
        ) {
          void syncPermanentProgressToServer(cleanedEntertainment, {
            themeSettings: localHasNewerTheme ? resolvedHydratedSettings : undefined,
          });
        }
      }

      // Losslessly merge IndexedDB + remote catalog characters, collections, worlds, tags & tombstones
      const mergedLocalDeletedCols = sanitizeDeletedCollectionIds([
        ...deletedCollectionIdsRef.current,
        ...data.deletedCollectionIds,
        ...(Array.isArray(remoteCatalog?.deletedCollectionIds)
          ? remoteCatalog.deletedCollectionIds
          : []),
      ]);
      deletedCollectionIdsRef.current = mergedLocalDeletedCols;
      setDeletedCollectionIds(mergedLocalDeletedCols);

      const incomingRemoteCharIds = new Set(
        Array.isArray(remoteCatalog?.characters) ? remoteCatalog.characters.map((c) => c.id) : []
      );
      const mergedDeletedChars = sanitizeIdList(
        [
          ...deletedCharacterIdsRef.current.filter((id) => !incomingRemoteCharIds.has(id)),
          ...data.deletedCharacterIds.filter((id) => !incomingRemoteCharIds.has(id)),
          ...(Array.isArray(remoteCatalog?.deletedCharacterIds)
            ? remoteCatalog.deletedCharacterIds
            : []),
        ],
        1000
      );
      deletedCharacterIdsRef.current = mergedDeletedChars;
      setDeletedCharacterIds(mergedDeletedChars);
      writeDeletedCharacterIdsSync(mergedDeletedChars);

      const localFavIds = new Set(data.characters.filter((c) => c.favorite).map((c) => c.id));
      const mergedHydratedChars = remoteCatalog?.initialized
        ? mergeCharacterLists(
            [data.characters, remoteCatalog.characters],
            mergedDeletedChars,
            localFavIds
          )
        : data.characters.filter((c) => !mergedDeletedChars.includes(c.id));
      charactersRef.current = mergedHydratedChars;
      setCharacters(mergedHydratedChars);
      const localHydratedSig = data.characters.map((c) => `${c.id}:${c.updatedAt}`).join('|');
      const mergedHydratedSig = mergedHydratedChars.map((c) => `${c.id}:${c.updatedAt}`).join('|');
      if (localHydratedSig !== mergedHydratedSig) {
        void dbService.saveCharacters(mergedHydratedChars);
      }
      if (isAdminRef.current && remoteCatalog?.initialized) {
        const srvMap =
          localServerCharsRef.current ||
          new Map(
            (remoteCatalog.characters || []).map((c) => [
              c.id,
              typeof c.updatedAt === 'number' ? c.updatedAt : 0,
            ])
          );
        const srvDelLen = localServerCharsRef.current
          ? localServerDeletedCharCountRef.current
          : Array.isArray(remoteCatalog.deletedCharacterIds)
            ? remoteCatalog.deletedCharacterIds.length
            : 0;
        const hydratedAhead =
          mergedHydratedChars.some((c) => {
            if (c.isDemo) return false;
            const srvTs = srvMap.get(c.id);
            if (srvTs === undefined) return true;
            return (typeof c.updatedAt === 'number' ? c.updatedAt : 0) > srvTs;
          }) || mergedDeletedChars.length > srvDelLen;
        if (hydratedAhead) {
          void publishCatalogNowRef.current({
            characters: mergedHydratedChars,
            deletedCharacterIds: mergedDeletedChars,
            retryOnFail: true,
          });
        }
      }

      const sourceCollections =
        remoteCatalog?.initialized && Array.isArray(remoteCatalog.collections)
          ? remoteCatalog.collections
          : data.collections;
      const cleanedCollections = filterDeletedCollections(
        sourceCollections,
        mergedLocalDeletedCols
      );
      collectionsRef.current = cleanedCollections;
      setCollections(cleanedCollections);

      const sourceWorlds =
        remoteCatalog?.initialized && Array.isArray(remoteCatalog.worlds) && remoteCatalog.worlds.length > 0
          ? remoteCatalog.worlds
          : data.worlds;
      setWorlds(sourceWorlds);

      const remoteActiveTagNames = new Set(
        remoteCatalog?.initialized && Array.isArray(remoteCatalog.tags)
          ? remoteCatalog.tags
              .map((t) => (t && typeof t.name === 'string' ? t.name.trim().toLowerCase() : ''))
              .filter(Boolean)
          : []
      );
      const localActiveTagNames = new Set(
        (data.tags || [])
          .map((t) => (t && typeof t.name === 'string' ? t.name.trim().toLowerCase() : ''))
          .filter(Boolean)
      );
      const sourceDeletedTags =
        remoteCatalog?.initialized && Array.isArray(remoteCatalog.deletedTagNames)
          ? Array.from(
              new Set([
                ...data.deletedTagNames.filter((n) => !remoteActiveTagNames.has(n)),
                ...remoteCatalog.deletedTagNames.filter((n) => !localActiveTagNames.has(n)),
              ])
            )
          : data.deletedTagNames;
      const sourceTagsBase = mergeAndDedupeTags(
        [
          ...(data.tags || []),
          ...(remoteCatalog?.initialized && Array.isArray(remoteCatalog.tags)
            ? remoteCatalog.tags
            : []),
        ],
        sourceDeletedTags
      );
      const reconciledHydratedTags = reconcileTagsWithCharacters(
        mergedHydratedChars,
        sourceTagsBase,
        sourceDeletedTags
      );
      deletedTagNamesRef.current = reconciledHydratedTags.deletedTagNames;
      setDeletedTagNames(reconciledHydratedTags.deletedTagNames);
      void dbService.saveDeletedTagNames(reconciledHydratedTags.deletedTagNames);

      tagsRef.current = reconciledHydratedTags.tags;
      setTags(reconciledHydratedTags.tags);
      void dbService.saveTags(reconciledHydratedTags.tags);

      const hydratedTagsVault = readTagsVault();
      if (
        !hydratedTagsVault ||
        hydratedTagsVault.tags.length !== reconciledHydratedTags.tags.length ||
        reconciledHydratedTags.changed
      ) {
        writeTagsVault(
          reconciledHydratedTags.tags,
          reconciledHydratedTags.deletedTagNames,
          hydratedTagsVault?.updatedAt || remoteCatalog?.updatedAt || Date.now()
        );
      }

      {
        const localPastry = readPastryCategoriesState();
        let nextPastry = localPastry;
        if (
          remoteCatalog?.initialized &&
          ((Array.isArray(remoteCatalog.pastryCategories) &&
            remoteCatalog.pastryCategories.length > 0) ||
            (Array.isArray(remoteCatalog.deletedPastryCategoryIds) &&
              remoteCatalog.deletedPastryCategoryIds.length > 0))
        ) {
          const remotePastry = normalizePastryCategoriesState({
            categories: remoteCatalog.pastryCategories,
            deletedIds: remoteCatalog.deletedPastryCategoryIds,
            updatedAt: remoteCatalog.updatedAt || 0,
          });
          nextPastry = mergePastryCategoriesStates(
            localPastry,
            remotePastry,
            (remoteCatalog.updatedAt || 0) >= (localPastry.updatedAt || 0)
          );
        }
        pastryCategoriesStateRef.current = nextPastry;
        setPastryCategoriesState(nextPastry);
        writePastryCategoriesState(nextPastry);
      }
      if (isAdminRef.current && remoteCatalog?.initialized) {
        const srvTagNames = new Set(
          (remoteCatalog.tags || [])
            .map((t) => (t && typeof t.name === 'string' ? t.name.trim().toLowerCase() : ''))
            .filter(Boolean)
        );
        const hydratedTagsAhead = reconciledHydratedTags.tags.some(
          (t) => !srvTagNames.has(t.name.trim().toLowerCase())
        );
        if (hydratedTagsAhead) {
          void publishCatalogNowRef.current({
            tags: reconciledHydratedTags.tags,
            deletedTagNames: reconciledHydratedTags.deletedTagNames,
            retryOnFail: true,
          });
        }
      }

      setTemplates(data.templates);
      setChats(data.chats);
      settingsRef.current = resolvedHydratedSettings;
      setSettings(resolvedHydratedSettings);
      entertainmentRef.current = cleanedEntertainment;
      setEntertainment(cleanedEntertainment);
      setBackups(data.backups);
      if (effectiveTracks.length === 0) {
        setCurrentTrackId('');
        setIsPlayingMusic(false);
        setMusicAwaitingInteraction(false);
      } else {
        setCurrentTrackId((prev) => {
          if (prev && userPickedTrackRef.current && effectiveTracks.some((t) => t.id === prev)) {
            return prev;
          }
          if (prev && effectiveTracks.some((t) => t.id === prev)) {
            return prev;
          }
          return musicShuffleRef.current
            ? pickRandomTrackId(effectiveTracks, readLastRandomTrackId())
            : effectiveTracks[0].id;
        });
      }
      dbHydratedRef.current = true;
      setDbHydrated(true);

      if (validActiveId) {
        const claimedMap = cleanedEntertainment.luckyGiftClaimedAccountDates || {};
        if (
          claimedMap[validActiveId] !== todayKey &&
          hasAutoPromptedLuckyGiftTodayRef.current !== `${validActiveId}:${todayKey}`
        ) {
          hasAutoPromptedLuckyGiftTodayRef.current = `${validActiveId}:${todayKey}`;
          window.setTimeout(() => {
            setLuckyGiftModalOpen(true);
          }, 420);
        }
      }
    } catch {
      // Never lock guests out if browser storage is restricted; keep defaults cleanly
      dbHydratedRef.current = true;
      setDbHydrated(true);
    } finally {
      setLoading(false);
    }

    await remoteSyncPromise;
    if (isAdminRef.current) {
      void pullOwnerFullSync();
    }
  }, [
    refreshPublicCatalog,
    refreshSharedMusicTracks,
    refreshPermanentProgress,
    pullOwnerFullSync,
    syncMissingMusicToServer,
    syncPermanentProgressToServer,
  ]);

  // Automatically reset Daily Mission, Check-In, Tarot, Casino, Quiz & Daily Reset Locations every day at 00:00 local midnight (for both Admin & Guests)
  useEffect(() => {
    const checkAndResetDailyQuests = () => {
      const now = new Date();
      const didResetLedger = resetDailyActivityLedgerIfNewDay(now);
      if (!dbHydratedRef.current) return;

      const todayKey = getLocalDateKey(now);
      const currentMonthKey = getCheckInMonthKey(now.getFullYear(), now.getMonth() + 1);
      const prev = entertainmentRef.current;

      const needsQuestReset = prev.dailyQuestsDate !== todayKey;
      const needsCheckInMonthSync = prev.checkInMonth !== currentMonthKey;
      const needsTarotReset = prev.tarotDate !== todayKey;
      const needsCasinoReset = prev.casinoDate !== todayKey;
      const quizAutoReset = prev.quizAutoResetMidnight ?? true;
      const needsQuizReset = quizAutoReset && prev.quizDate !== todayKey;

      if (
        !needsQuestReset &&
        !needsCheckInMonthSync &&
        !needsTarotReset &&
        !needsCasinoReset &&
        !needsQuizReset
      ) {
        if (didResetLedger) {
          pushToast(
            '🌙 Đã sang 00:00 ngày mới! Lượt chơi tại các tiệm, Hồ Ước Nguyện & Xứ Sở Kẹo Que đã được reset!',
            'sparkle'
          );
        }
        return;
      }

      const shouldWipeQuests = Boolean(prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey);
      const hadTarotDrawsBefore = Boolean(
        prev.tarotDate && prev.tarotDate !== todayKey && (prev.tarotDrawsToday?.length || 0) > 0
      );
      const prevByMonth: Record<string, number[]> = { ...(prev.checkedDaysByMonth || {}) };
      if (prev.checkInMonth && Array.isArray(prev.checkedDays) && prev.checkedDays.length > 0) {
        prevByMonth[prev.checkInMonth] = Array.from(
          new Set([...(prevByMonth[prev.checkInMonth] || []), ...prev.checkedDays])
        ).sort((a, b) => a - b);
      }
      const nextCurrentDays = prevByMonth[currentMonthKey] || [];

      const next: EntertainmentState = {
        ...prev,
        checkInMonth: currentMonthKey,
        checkedDays: nextCurrentDays,
        checkedDaysByMonth: {
          ...prevByMonth,
          [currentMonthKey]: nextCurrentDays,
        },
        dailyQuestsDate: todayKey,
        dailyQuests: shouldWipeQuests
          ? createFreshDailyQuests()
          : Array.isArray(prev.dailyQuests) && prev.dailyQuests.length > 0
            ? ensureSpecialEventQuests(prev.dailyQuests)
            : createFreshDailyQuests(),
        tarotDate: needsTarotReset ? todayKey : prev.tarotDate,
        tarotDrawsToday: needsTarotReset ? [] : prev.tarotDrawsToday,
        casinoDate: needsCasinoReset ? todayKey : prev.casinoDate,
        casinoPlaysToday: needsCasinoReset ? 0 : prev.casinoPlaysToday,
        quizDate: needsQuizReset ? todayKey : prev.quizDate,
        quizPlaysToday: needsQuizReset ? 0 : prev.quizPlaysToday,
      };
      entertainmentRef.current = next;
      setEntertainment(next);
      void dbService.saveEntertainment(next);
      if (shouldWipeQuests || hadTarotDrawsBefore || didResetLedger) {
        pushToast(
          '🌙 Đã sang 00:00 ngày mới! Đã reset Tarot, Daily Mission, các tiệm, Hồ Ước Nguyện & Xứ Sở Kẹo Que!',
          'sparkle'
        );
      }
    };

    checkAndResetDailyQuests();

    let midnightTimer = 0;
    const scheduleMidnight = () => {
      midnightTimer = window.setTimeout(() => {
        checkAndResetDailyQuests();
        scheduleMidnight();
      }, getMsUntilNextMidnight(new Date()));
    };
    scheduleMidnight();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        checkAndResetDailyQuests();
      }
    }, 120000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkAndResetDailyQuests();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearTimeout(midnightTimer);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [pushToast]);

  useEffect(() => {
    void loadDatabase();
    void refreshAdminStatus();
    return () => {
      if (catalogRetryTimerRef.current) {
        window.clearTimeout(catalogRetryTimerRef.current);
      }
    };
  }, [loadDatabase, refreshAdminStatus]);

  // Lightweight background sync for guest users (304 fast-path every 45s to avoid lag)
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (
        !adminStatus.authenticated &&
        document.visibilityState === 'visible' &&
        (typeof navigator === 'undefined' || navigator.onLine !== false)
      ) {
        void refreshPublicCatalog();
      }
    }, 90000);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !adminStatus.authenticated) {
        void Promise.all([refreshPublicCatalog(), refreshSharedMusicTracks()]);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [adminStatus.authenticated, refreshPublicCatalog, refreshSharedMusicTracks]);

  // Whenever Admin logs in / restores session AND IndexedDB finishes hydrating,
  // reconcile & self-heal full catalog, music, permanent progress & owner full sync
  useEffect(() => {
    if (adminStatus.authenticated && dbHydrated) {
      void Promise.all([
        refreshPublicCatalog(false),
        refreshSharedMusicTracks(),
        refreshPermanentProgress(),
        pullOwnerFullSync(),
      ]);
    }
  }, [
    adminStatus.authenticated,
    dbHydrated,
    refreshPublicCatalog,
    refreshSharedMusicTracks,
    refreshPermanentProgress,
    pullOwnerFullSync,
  ]);

  // One-time cleanup: reset all 3 currency types (Dream, Candy, Star) to 0 for non-owner guest browsers
  // that previously cached the old hardcoded owner seed balances, while never touching the Owner's balances.
  useEffect(() => {
    if (!adminChecked || !dbHydrated) return;
    if (adminStatus.authenticated || isAdminRef.current || Boolean(adminTokenRef.current)) return;

    let isOwnerDevice = false;
    let alreadyResetLocal = false;
    try {
      isOwnerDevice = window.localStorage.getItem('tbgm_owner_device_locked_v1') === 'true';
      alreadyResetLocal = window.localStorage.getItem('tbgm_guest_currencies_reset_v2') === 'done';
    } catch {
      // ignore storage errors in restricted WebViews
    }
    if (isOwnerDevice) return;
    if (alreadyResetLocal && entertainmentRef.current.guestCurrenciesZeroedV2) return;
    if (entertainmentRef.current.guestCurrenciesZeroedV2) {
      try {
        window.localStorage.setItem('tbgm_guest_currencies_reset_v2', 'done');
      } catch {
        // ignore
      }
      return;
    }

    setEntertainment((prev) => {
      if (prev.guestCurrenciesZeroedV2) return prev;
      const wiped: EntertainmentState = {
        ...prev,
        coins: 0,
        konpeitoS: 0,
        konpeitoSPlus: 0,
        dreamBalances: { ...DEFAULT_DREAM_BALANCES },
        secondaryHeartCoins: 0,
        candyBalances: { ...DEFAULT_CANDY_BALANCES },
        starBalances: { ...DEFAULT_STAR_BALANCES },
        guestCurrenciesZeroedV2: true,
      };
      entertainmentRef.current = wiped;
      void dbService.saveEntertainment(wiped);
      return wiped;
    });

    try {
      window.localStorage.setItem('tbgm_guest_currencies_reset_v2', 'done');
    } catch {
      // ignore
    }
  }, [adminChecked, dbHydrated, adminStatus.authenticated]);

  // Ensure any peer-recovered or IndexedDB characters ahead of THIS server are published once Admin auth resolves
  useEffect(() => {
    if (!adminChecked || !dbHydrated || !adminStatus.authenticated) return;
    const srvMap = localServerCharsRef.current;
    if (!srvMap) return;
    const ahead =
      charactersRef.current.some((c) => {
        if (c.isDemo) return false;
        const srvTs = srvMap.get(c.id);
        if (srvTs === undefined) return true;
        return (typeof c.updatedAt === 'number' ? c.updatedAt : 0) > srvTs;
      }) || deletedCharacterIdsRef.current.length > localServerDeletedCharCountRef.current;
    if (ahead) {
      void publishCatalogNowRef.current({
        characters: charactersRef.current,
        deletedCharacterIds: deletedCharacterIdsRef.current,
        retryOnFail: true,
      });
    }
  }, [adminChecked, dbHydrated, adminStatus.authenticated]);

  const publishCatalogNow = useCallback(
    async (overrides?: {
      characters?: Character[];
      deletedCharacterIds?: string[];
      collections?: CollectionItem[];
      deletedCollectionIds?: string[];
      worlds?: WorldItem[];
      tags?: TagItem[];
      deletedTagNames?: string[];
      pastryCategories?: PastryCategoryItem[];
      deletedPastryCategoryIds?: string[];
      prompts?: PromptItem[];
      deletedPromptIds?: string[];
      customCharacterImages?: CustomCharImage[];
      deletedCustomImageIds?: string[];
      useKeepalive?: boolean;
      retryOnFail?: boolean;
    }): Promise<boolean> => {
      if (!isAdminRef.current) return false;
      const charsToSync = (overrides?.characters ?? charactersRef.current).map(
        compactCharacterForSync
      );
      const bodyStr = JSON.stringify({
        characters: charsToSync,
        deletedCharacterIds: overrides?.deletedCharacterIds ?? deletedCharacterIdsRef.current,
        collections: overrides?.collections ?? collectionsRef.current,
        deletedCollectionIds: overrides?.deletedCollectionIds ?? deletedCollectionIdsRef.current,
        worlds: overrides?.worlds ?? worldsRef.current,
        tags: overrides?.tags ?? tagsRef.current,
        deletedTagNames: overrides?.deletedTagNames ?? deletedTagNamesRef.current,
        pastryCategories:
          overrides?.pastryCategories ?? pastryCategoriesStateRef.current.categories,
        deletedPastryCategoryIds:
          overrides?.deletedPastryCategoryIds ?? pastryCategoriesStateRef.current.deletedIds,
        prompts: overrides?.prompts ?? entertainmentRef.current.prompts ?? [],
        deletedPromptIds:
          overrides?.deletedPromptIds ?? entertainmentRef.current.deletedPromptIds ?? [],
        customCharacterImages:
          overrides?.customCharacterImages ??
          entertainmentRef.current.customCharacterImages ??
          [],
        deletedCustomImageIds:
          overrides?.deletedCustomImageIds ??
          entertainmentRef.current.deletedCustomImageIds ??
          [],
      });
      // Browser fetch keepalive caps payload around 64KB; use it when safe so instant reloads never drop the request
      const allowKeepalive = Boolean(overrides?.useKeepalive) && bodyStr.length < 60000;
      const scheduleRetry = () => {
        if (overrides?.retryOnFail === false || overrides?.useKeepalive) return;
        if (publishCatalogRetryTimerRef.current) {
          window.clearTimeout(publishCatalogRetryTimerRef.current);
        }
        publishCatalogRetryTimerRef.current = window.setTimeout(() => {
          publishCatalogRetryTimerRef.current = null;
          if (isAdminRef.current) {
            void publishCatalogNowRef.current({ ...overrides, retryOnFail: false });
          }
        }, 2000);
      };
      try {
        // Mirror character catalog & tags to Cloud Firestore in parallel whenever Cloud Sync is active
        if (isCloudOwnerRef.current) {
          void pushCharactersToCloud(
            overrides?.characters ?? charactersRef.current,
            overrides?.deletedCharacterIds ?? deletedCharacterIdsRef.current
          );
          if (overrides?.tags || overrides?.deletedTagNames || overrides?.collections) {
            const tagsToPush = overrides?.tags ?? tagsRef.current;
            const delTagsToPush = overrides?.deletedTagNames ?? deletedTagNamesRef.current;
            const tagsTs = readTagsVault()?.updatedAt || Date.now();
            writeTagsVault(tagsToPush, delTagsToPush, tagsTs);
            void pushOwnerCloudSync({
              clientUpdatedAt: Math.max(
                ownerDataUpdatedAtRef.current || getOwnerSyncTimestamp() || Date.now(),
                1
              ),
              entertainment: entertainmentRef.current,
              profile: settingsRef.current.profile,
              themeSettings: extractOwnerThemeSnapshot(settingsRef.current),
              deviceUserAccounts: userAccountStoreRef.current,
              localModules: readLocalModulesSnapshot(),
              tags: tagsToPush,
              deletedTagNames: delTagsToPush,
              tagsUpdatedAt: tagsTs,
              collections: overrides?.collections ?? collectionsRef.current,
              deletedCollectionIds: overrides?.deletedCollectionIds ?? deletedCollectionIdsRef.current,
            });
          }
        }
        const r = await fetch('/api/public/catalog', {
          method: 'PUT',
          credentials: 'same-origin',
          keepalive: allowKeepalive,
          headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
          body: bodyStr,
        });
        // Direct Peer-to-Peer mirror (ais-pre <-> ais-dev) so App & Web stay synced even if Firestore hits daily quota
        const peerOrigin = getPeerAppletOrigin();
        if (peerOrigin) {
          void fetch(`${peerOrigin}/api/public/catalog`, {
            method: 'PUT',
            credentials: 'include',
            keepalive: allowKeepalive,
            headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
            body: bodyStr,
          }).catch(() => undefined);
        }
        if (r.ok) {
          serverCatalogInitializedRef.current = true;
          try {
            const resData = (await r.json()) as { updatedAt?: number };
            if (typeof resData.updatedAt === 'number') {
              serverCatalogUpdatedAtRef.current = resData.updatedAt;
            }
          } catch {
            // Ignore body parse errors
          }
          return true;
        }
        if (r.status !== 401) {
          scheduleRetry();
        }
        return false;
      } catch {
        scheduleRetry();
        return false;
      }
    },
    [getAdminRequestHeaders, getPeerAppletOrigin]
  );
  publishCatalogNowRef.current = publishCatalogNow;

  // Flush any debounced entertainment, settings, catalog, or owner full-sync save before tab closes
  useEffect(() => {
    const flushPendingSaves = () => {
      if (entSaveTimerRef.current) {
        window.clearTimeout(entSaveTimerRef.current);
        entSaveTimerRef.current = null;
        if (pendingPermanentProgressRef.current) {
          writePermanentProgressVault(entertainmentRef.current, {
            explicitEquip: pendingPermanentProgressRef.current.explicitEquip,
          });
        }
        void dbService.saveEntertainment(entertainmentRef.current);
      }
      if (permanentProgressSyncTimerRef.current !== null) {
        window.clearTimeout(permanentProgressSyncTimerRef.current);
        permanentProgressSyncTimerRef.current = null;
        const pendingPerm = pendingPermanentProgressRef.current;
        pendingPermanentProgressRef.current = null;
        if (pendingPerm?.syncServer) {
          void syncPermanentProgressToServer(entertainmentRef.current, {
            explicitEquip: pendingPerm.explicitEquip,
            useKeepalive: true,
          });
        }
      }
      if (settingsSaveTimerRef.current !== null) {
        window.clearTimeout(settingsSaveTimerRef.current);
        settingsSaveTimerRef.current = null;
        void dbService.saveSettings(settingsRef.current);
      }
      if (publishTimerRef.current !== null && isAdminRef.current && dbHydratedRef.current) {
        window.clearTimeout(publishTimerRef.current);
        publishTimerRef.current = null;
        publishCatalogNow({ useKeepalive: true });
      }
      if (ownerFullSyncTimerRef.current !== null && isAdminRef.current && dbHydratedRef.current) {
        window.clearTimeout(ownerFullSyncTimerRef.current);
        ownerFullSyncTimerRef.current = null;
        void pushOwnerFullSync({ useKeepalive: true });
      }
    };
    const onVisibilityHide = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSaves();
      }
    };
    window.addEventListener('pagehide', flushPendingSaves);
    window.addEventListener('beforeunload', flushPendingSaves);
    document.addEventListener('visibilitychange', onVisibilityHide);
    return () => {
      window.removeEventListener('pagehide', flushPendingSaves);
      window.removeEventListener('beforeunload', flushPendingSaves);
      document.removeEventListener('visibilitychange', onVisibilityHide);
      flushPendingSaves();
    };
  }, [publishCatalogNow, pushOwnerFullSync]);

  // Automatically push Chủ Tiệm's entertainment, profile, theme/seal, accounts & local modules whenever updated
  useEffect(() => {
    setOwnerSyncModeActive(adminStatus.authenticated || isCloudOwner);
    if (
      (!adminStatus.authenticated && !isCloudOwner) ||
      !dbHydratedRef.current ||
      (adminStatus.authenticated && !ownerFullSyncInitializedRef.current) ||
      (isCloudOwner && !cloudOwnerSyncPulledRef.current)
    ) {
      return;
    }
    if (skipNextOwnerPushRef.current) {
      skipNextOwnerPushRef.current = false;
      return;
    }
    if (ownerFullSyncTimerRef.current) {
      window.clearTimeout(ownerFullSyncTimerRef.current);
    }
    ownerFullSyncTimerRef.current = window.setTimeout(() => {
      ownerFullSyncTimerRef.current = null;
      void pushOwnerFullSync();
    }, 900);
    return () => {
      if (ownerFullSyncTimerRef.current) {
        window.clearTimeout(ownerFullSyncTimerRef.current);
      }
    };
  }, [
    adminStatus.authenticated,
    isCloudOwner,
    entertainment,
    settings.profile,
    settings.themeVaultUpdatedAt,
    settings.sealAppearance,
    userAccountStore,
    pushOwnerFullSync,
  ]);

  // Listen for local minigame & tag vault mutations to schedule server & Cloud Owner sync too
  useEffect(() => {
    const onLocalModuleEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ key?: string; internalMutation?: boolean }>).detail;
      if (!detail?.internalMutation) {
        if (detail?.key === PERMANENT_TAGS_VAULT_KEY) {
          const vault = readTagsVault();
          if (vault) {
            const activeVaultNames = new Set(
              vault.tags.map((t) => t.name.trim().toLowerCase()).filter(Boolean)
            );
            const nextDel = Array.from(
              new Set([
                ...deletedTagNamesRef.current.filter((n) => !activeVaultNames.has(n)),
                ...vault.deletedTagNames,
              ])
            );
            const nextTags = mergeAndDedupeTags([...vault.tags, ...tagsRef.current], nextDel);
            deletedTagNamesRef.current = nextDel;
            setDeletedTagNames(nextDel);
            void dbService.saveDeletedTagNames(nextDel);
            tagsRef.current = nextTags;
            setTags(nextTags);
            void dbService.saveTags(nextTags);
            if (isAdminRef.current) {
              void publishCatalogNowRef.current({
                tags: nextTags,
                deletedTagNames: nextDel,
                retryOnFail: false,
              });
            }
          }
        }
        return;
      }
      if ((!isAdminRef.current && !isCloudOwnerRef.current) || !dbHydratedRef.current) {
        return;
      }
      if (ownerFullSyncTimerRef.current) {
        window.clearTimeout(ownerFullSyncTimerRef.current);
      }
      ownerFullSyncTimerRef.current = window.setTimeout(() => {
        ownerFullSyncTimerRef.current = null;
        void pushOwnerFullSync();
      }, 900);
    };
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onLocalModuleEvent);
    return () => {
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onLocalModuleEvent);
    };
  }, [pushOwnerFullSync]);

  // Periodic & foreground Owner sync so web browser <-> installed PWA always match smoothly without lag spikes
  useEffect(() => {
    let inFlight = false;
    let lastSyncAt = 0;

    const syncForeground = (force = false) => {
      if (document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (inFlight || (!force && now - lastSyncAt < 6_000)) return;
      inFlight = true;
      lastSyncAt = now;

      if (!isAdminRef.current) {
        // Re-check Owner session cookie on PWA resume so logging in on Web unlocks App immediately
        void refreshAdminStatus().finally(() => {
          inFlight = false;
        });
        return;
      }
      void Promise.all([
        pullOwnerFullSync(),
        refreshPublicCatalog(false),
        refreshSharedMusicTracks(),
        refreshPermanentProgress(),
      ]).finally(() => {
        inFlight = false;
      });
    };
    const onWake = () => {
      syncForeground(false);
    };
    const intervalId = window.setInterval(() => syncForeground(false), 60_000);
    window.addEventListener('focus', onWake);
    window.addEventListener('online', onWake);
    window.addEventListener('pageshow', onWake);
    document.addEventListener('visibilitychange', onWake);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onWake);
      window.removeEventListener('online', onWake);
      window.removeEventListener('pageshow', onWake);
      document.removeEventListener('visibilitychange', onWake);
    };
  }, [
    adminStatus.authenticated,
    refreshAdminStatus,
    pullOwnerFullSync,
    refreshPublicCatalog,
    refreshSharedMusicTracks,
    refreshPermanentProgress,
  ]);

  // Real-time same-origin BroadcastChannel + storage sync between browser tabs & installed PWA windows
  useEffect(() => {
    const unsubscribe = subscribeSyncSignals((msg) => {
      if (!dbHydratedRef.current) return;
      if (msg.kind === 'local-module') {
        dispatchExternalLocalModulesSynced(
          msg.key ? [msg.key] : [...ALLOWLISTED_LOCAL_MODULE_KEYS]
        );
        return;
      }
      if (msg.kind === 'accounts') {
        void dbService.loadDeviceUserAccounts().then((acc) => {
          skipNextOwnerPushRef.current = true;
          userAccountStoreRef.current = acc;
          setUserAccountStore(acc);
        });
        return;
      }
      if (msg.kind === 'entertainment' || msg.kind === 'settings' || msg.kind === 'full-sync') {
        void dbService.loadAll().then((fresh) => {
          skipNextOwnerPushRef.current = true;
          const prevEnt = entertainmentRef.current;
          const nextEnt = normalizeEntertainmentState(fresh.entertainment, {
            fallbackOwnedFrames: prevEnt.ownedAvatarFrames,
            fallbackEquippedFrameId: prevEnt.equippedAvatarFrameId,
            extraCheckedDaysByMonth: prevEnt.checkedDaysByMonth,
            extraCheckInStreak: prevEnt.checkInStreak,
            extraExp: prevEnt.exp,
            extraClaimedLevelRewards: prevEnt.claimedLevelRewards,
          });
          if (JSON.stringify(nextEnt) !== JSON.stringify(prevEnt)) {
            entertainmentRef.current = nextEnt;
            setEntertainment(nextEnt);
          }
          if (JSON.stringify(fresh.settings) !== JSON.stringify(settingsRef.current)) {
            settingsRef.current = fresh.settings;
            setSettings(fresh.settings);
          }
        });
      }
    });

    const onStorageSync = (ev: StorageEvent) => {
      if (!ev.key) return;
      if ((ALLOWLISTED_LOCAL_MODULE_KEYS as readonly string[]).includes(ev.key)) {
        dispatchExternalLocalModulesSynced([ev.key]);
      }
    };
    const onPastryCategoriesSynced = () => {
      const fresh = readPastryCategoriesState();
      pastryCategoriesStateRef.current = fresh;
      setPastryCategoriesState(fresh);
    };
    window.addEventListener('storage', onStorageSync);
    window.addEventListener('tbgm:pastry-categories-updated', onPastryCategoriesSynced);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', onStorageSync);
      window.removeEventListener('tbgm:pastry-categories-updated', onPastryCategoriesSynced);
    };
  }, []);

  // Automatically publish Chủ Tiệm's catalog changes to server so ALL guest emails see them
  // Wait for BOTH IndexedDB hydration AND initial server catalog merge so stale state never publishes!
  useEffect(() => {
    if (!adminStatus.authenticated || !dbHydrated || !initialCatalogSyncDoneRef.current) {
      return;
    }
    if (publishTimerRef.current) {
      window.clearTimeout(publishTimerRef.current);
    }
    publishTimerRef.current = window.setTimeout(() => {
      publishTimerRef.current = null;
      void publishCatalogNow();
    }, 500);
    return () => {
      if (publishTimerRef.current) {
        window.clearTimeout(publishTimerRef.current);
      }
    };
  }, [
    adminStatus.authenticated,
    dbHydrated,
    characters,
    deletedCharacterIds,
    collections,
    deletedCollectionIds,
    worlds,
    tags,
    deletedTagNames,
    pastryCategoriesState,
    publishCatalogNow,
  ]);

  // Apply theme, preset accent, or unlimited custom color theme CSS variables immediately
  useEffect(() => {
    const root = document.documentElement;
    const isDark = settings.theme === 'dark';
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const host = typeof window !== 'undefined' ? (window.location.hostname || '').toLowerCase() : '';
    let hasOwnerDeviceFlag = false;
    try {
      hasOwnerDeviceFlag = window.localStorage.getItem('tbgm_owner_device_locked_v1') === 'true';
    } catch {
      // ignore
    }
    const ownerBgLocked =
      adminStatus.authenticated ||
      hasOwnerDeviceFlag ||
      host.startsWith('ais-dev-') ||
      host === 'localhost' ||
      host === '127.0.0.1';

    if (ownerBgLocked) {
      root.classList.remove('tbgm-guest-theme-bg');
      root.classList.add('tbgm-owner-locked-bg');
    } else {
      root.classList.add('tbgm-guest-theme-bg');
      root.classList.remove('tbgm-owner-locked-bg');
    }

    const customTextHex =
      settings.customText?.enabled && settings.customText.textHex
        ? normalizeHex(settings.customText.textHex)
        : null;

    if (midnightMode) {
      root.style.setProperty('--tbgm-primary', '#a855f7');
      root.style.setProperty('--tbgm-primary-hover', '#c084fc');
      root.style.setProperty('--tbgm-secondary', '#7e22ce');
      root.style.setProperty('--tbgm-bg', '#05030a');
      root.style.setProperty('--tbgm-card', 'rgba(14, 10, 24, 0.94)');
      root.style.setProperty('--tbgm-border', 'rgba(167, 139, 250, 0.30)');
      root.style.setProperty('--tbgm-text', '#f3ecff');
      root.style.setProperty('--tbgm-muted', '#c4b5e3');
      root.style.setProperty(
        '--tbgm-bg-gradient',
        'radial-gradient(circle at 18% 15%, rgba(124, 58, 237, 0.14) 0%, transparent 48%), radial-gradient(circle at 82% 80%, rgba(192, 38, 211, 0.12) 0%, transparent 52%), linear-gradient(135deg, #05030a 0%, #090613 52%, #040208 100%)'
      );
      root.style.setProperty(
        '--tbgm-surface-gradient',
        'linear-gradient(145deg, rgba(17, 12, 29, 0.96) 0%, rgba(10, 7, 18, 0.96) 100%)'
      );
      root.style.setProperty(
        '--tbgm-header-bg',
        'linear-gradient(90deg, rgba(8, 5, 16, 0.97) 0%, rgba(15, 10, 28, 0.97) 100%)'
      );
      root.style.setProperty(
        '--tbgm-sidebar-bg',
        'linear-gradient(180deg, rgba(8, 5, 16, 0.97) 0%, rgba(12, 8, 22, 0.97) 100%)'
      );
      root.style.setProperty(
        '--tbgm-hero-bg',
        'linear-gradient(135deg, rgba(12, 8, 22, 0.96) 0%, rgba(7, 4, 14, 0.96) 100%)'
      );
      root.style.setProperty('--tbgm-accent-glow', '#9333ea');
      root.style.setProperty('--tbgm-dot-1', '#a855f7');
      root.style.setProperty('--tbgm-dot-2', '#6d28d9');
      root.classList.remove('custom-text-active');
      root.style.removeProperty('--tbgm-custom-text');
    } else {
      let activePrimaryHex = '#d93b68';
      let activeBgHex = isDark ? '#141c30' : '#fff8fa';
      let activeBgGradient = '';
      let activeGlowHex = '#ff8fb1';
      let activeDot1 = '#ffd6e7';
      let activeDot2 = '#d93b68';

      if (settings.customTheme?.enabled && settings.customTheme.primaryHex) {
        const derived = deriveCustomThemeVars(
          settings.customTheme.primaryHex,
          isDark,
          settings.customTheme.customBgHex
        );
        activePrimaryHex = derived.primary;
        activeBgHex = derived.bg;
        activeBgGradient = derived.bgGradient;
        root.style.setProperty('--tbgm-primary', derived.primary);
        root.style.setProperty('--tbgm-primary-hover', derived.primaryHover);
        root.style.setProperty('--tbgm-secondary', derived.secondary);
        root.style.setProperty('--tbgm-bg', derived.bg);
        root.style.setProperty('--tbgm-card', derived.card);
        root.style.setProperty('--tbgm-border', derived.border);
        root.style.setProperty('--tbgm-text', customTextHex || (isDark ? '#1e40af' : derived.text));
        root.style.setProperty('--tbgm-muted', customTextHex || (isDark ? '#1d4ed8' : derived.muted));
      } else {
        const preset = ACCENT_PRESETS[settings.accent] || ACCENT_PRESETS.strawberry;
        const derivedPreset = deriveCustomThemeVars(
          preset.primary,
          isDark,
          isDark ? preset.bgDark : preset.bgLight
        );
        activePrimaryHex = preset.primary;
        activeBgHex = isDark ? preset.bgDark : preset.bgLight;
        activeBgGradient = derivedPreset.bgGradient;
        activeGlowHex = preset.secondary;
        activeDot1 = preset.secondary;
        activeDot2 = preset.primary;
        root.style.setProperty('--tbgm-primary', preset.primary);
        root.style.setProperty('--tbgm-primary-hover', preset.primaryHover);
        root.style.setProperty('--tbgm-secondary', preset.secondary);
        root.style.setProperty('--tbgm-bg', activeBgHex);
        root.style.setProperty('--tbgm-card', isDark ? preset.cardDark : preset.cardLight);
        root.style.setProperty('--tbgm-border', isDark ? preset.borderDark : preset.borderLight);
        root.style.setProperty('--tbgm-text', customTextHex || (isDark ? '#1e40af' : preset.textLight));
        root.style.setProperty('--tbgm-muted', customTextHex || (isDark ? '#1d4ed8' : '#6c4654'));
      }

      const { h, s } = hexToHsl(activePrimaryHex);
      const softS = Math.min(82, Math.max(18, Math.round(s * 0.78)));
      const darkS = Math.min(40, Math.max(14, Math.round(s * 0.48)));

      const fullPageBgGradient = isDark
        ? `radial-gradient(circle at 16% 18%, ${activeGlowHex}28 0%, transparent 48%), radial-gradient(circle at 84% 78%, ${activePrimaryHex}2e 0%, transparent 52%), linear-gradient(135deg, ${activeBgHex} 0%, hsl(${h}, ${darkS}%, 14%) 52%, hsl(${(h + 24) % 360}, ${darkS}%, 10%) 100%)`
        : `radial-gradient(circle at 16% 18%, ${activeGlowHex}42 0%, transparent 50%), radial-gradient(circle at 84% 78%, ${activeDot1}4a 0%, transparent 54%), linear-gradient(135deg, ${activeBgHex} 0%, hsl(${h}, ${softS}%, 95%) 52%, hsl(${(h + 20) % 360}, ${softS}%, 98%) 100%)`;

      const surfaceGradient = isDark
        ? `linear-gradient(145deg, rgba(235, 244, 255, 0.90) 0%, rgba(224, 237, 255, 0.86) 55%, ${activeGlowHex}36 100%)`
        : `linear-gradient(145deg, rgba(255, 255, 255, 0.92) 0%, ${activeBgHex}eb 55%, ${activeGlowHex}33 100%)`;

      const headerGradient = isDark
        ? `linear-gradient(90deg, rgba(226, 238, 255, 0.92) 0%, rgba(234, 243, 255, 0.90) 50%, ${activeGlowHex}38 100%)`
        : `linear-gradient(90deg, rgba(255, 255, 255, 0.92) 0%, ${activeBgHex}f2 50%, ${activeGlowHex}35 100%)`;

      const sidebarGradient = isDark
        ? `linear-gradient(180deg, rgba(230, 241, 255, 0.92) 0%, rgba(220, 235, 255, 0.88) 58%, ${activeGlowHex}34 100%)`
        : `linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, ${activeBgHex}f0 58%, ${activeGlowHex}30 100%)`;

      const heroGradient = isDark
        ? `radial-gradient(circle at 22% 24%, rgba(255, 255, 255, 0.72) 0%, transparent 52%), radial-gradient(circle at 78% 74%, ${activeGlowHex}48 0%, transparent 55%), linear-gradient(135deg, rgba(236, 245, 255, 0.94) 0%, rgba(222, 236, 255, 0.90) 52%, ${activeDot1}42 100%)`
        : `radial-gradient(circle at 22% 24%, rgba(255, 255, 255, 0.85) 0%, transparent 52%), radial-gradient(circle at 78% 74%, ${activeGlowHex}48 0%, transparent 55%), linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, ${activeBgHex}f5 52%, ${activeDot1}45 100%)`;

      root.style.setProperty('--tbgm-bg-gradient', fullPageBgGradient || activeBgGradient);
      root.style.setProperty('--tbgm-surface-gradient', surfaceGradient);
      root.style.setProperty('--tbgm-header-bg', headerGradient);
      root.style.setProperty('--tbgm-sidebar-bg', sidebarGradient);
      root.style.setProperty('--tbgm-hero-bg', heroGradient);
      root.style.setProperty('--tbgm-accent-glow', activeGlowHex);
      root.style.setProperty('--tbgm-dot-1', activeDot1);
      root.style.setProperty('--tbgm-dot-2', activeDot2);

      if (customTextHex) {
        root.classList.add('custom-text-active');
        root.style.setProperty('--tbgm-custom-text', customTextHex);
      } else {
        root.classList.remove('custom-text-active');
        root.style.removeProperty('--tbgm-custom-text');
      }
    }

    const activeFont = getWebFontById(settings.customText?.fontId);
    root.style.setProperty('--tbgm-font-display', activeFont.cssFamily);
    root.style.setProperty('--tbgm-font-body', activeFont.cssFamily);

    const fontMap = { sm: '14px', md: '15.5px', lg: '17px' };
    root.style.fontSize = fontMap[settings.fontSize] || '15.5px';
  }, [
    midnightMode,
    settings.theme,
    settings.accent,
    settings.customTheme,
    settings.customText,
    settings.fontSize,
    settings.activeSquirrelThemeId,
    settings.squirrelThemeOverrides,
    settings.customSquirrelThemes,
  ]);

  const activeDynamicBg = midnightMode
    ? '#05030a'
    : settings.theme === 'dark'
      ? '#141c30'
      : '#fff8fa';

  // Global Keyboard Shortcuts (Ctrl/Cmd + K, Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setQuickSearchOpen(false);
        setAdminModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync volume smoothly without interrupting or restarting the active track
  useEffect(() => {
    bakeryAudio.setVolume(musicVolume);
  }, [musicVolume]);

  // Music synth playback sync & automatic startup when entering the web
  const activeTrackForPlayback = useMemo(
    () =>
      currentTrackId
        ? entertainment.musicTracks.find((t) => t.id === currentTrackId) || null
        : null,
    [entertainment.musicTracks, currentTrackId]
  );
  const activeTrackId = activeTrackForPlayback?.id || '';
  const activeTrackYoutubeId = activeTrackForPlayback?.youtubeId || '';
  const activeTrackPreset = activeTrackForPlayback?.melodyPreset || 'musicbox';

  useEffect(() => {
    if (sealBgmActive) {
      bakeryAudio.stop();
      return;
    }
    if (!isPlayingMusic || !activeTrackId) {
      bakeryAudio.stop();
      if (!isPlayingMusic) {
        setMusicAwaitingInteraction(false);
      }
      return;
    }

    if (!activeTrackYoutubeId) {
      bakeryAudio.setVolume(musicVolume);
      bakeryAudio.start(activeTrackPreset, () => {
        if (userPausedMusicRef.current) return;
        const list = entertainmentRef.current.musicTracks;
        if (list.length <= 1) return;
        setCurrentTrackId((prevId) => {
          if (musicShuffleRef.current) {
            return pickRandomTrackId(list, prevId);
          }
          const idx = list.findIndex((t) => t.id === prevId);
          return list[(idx + 1) % list.length].id;
        });
        setIsPlayingMusic(true);
      });
      let cancelled = false;
      void bakeryAudio.unlock().then((unlocked) => {
        if (!cancelled) {
          setMusicAwaitingInteraction(!unlocked);
        }
      });
      const unsub = bakeryAudio.onUnlockChange((unlocked) => {
        if (!cancelled && unlocked) {
          setMusicAwaitingInteraction(false);
        }
      });
      return () => {
        cancelled = true;
        unsub();
      };
    }

    // YouTube track active: stop synth engine cleanly
    bakeryAudio.stop();
    return undefined;
  }, [sealBgmActive, isPlayingMusic, activeTrackId, activeTrackYoutubeId, activeTrackPreset]);

  // Stop synth cleanly only when provider unmounts
  useEffect(() => {
    return () => {
      bakeryAudio.stop();
    };
  }, []);

  // Exact Sleep-Until-06:00 AM & Daily Off-Time / 06:00 AM Background Music Scheduler
  useEffect(() => {
    let exactTimeoutId: number | null = null;

    const scheduleExactBoundaryTimer = () => {
      if (exactTimeoutId !== null) {
        window.clearTimeout(exactTimeoutId);
        exactTimeoutId = null;
      }
      const now = new Date();
      const nowMs = now.getTime();
      const candidates: number[] = [];

      if (musicSleepUntilRef.current > nowMs) {
        candidates.push(musicSleepUntilRef.current);
      }
      if (musicAutoScheduleEnabled) {
        candidates.push(getNextMorningOpenTimestamp(now, 6, 0));
        candidates.push(
          getNextDailyOffTimestamp(now, musicOffTime.hour, musicOffTime.minute)
        );
      }

      if (candidates.length > 0) {
        const nextTs = Math.min(...candidates);
        const delayMs = Math.max(250, nextTs - nowMs + 80);
        exactTimeoutId = window.setTimeout(() => {
          evaluateMusicSchedule();
        }, delayMs);
      }
    };

    const evaluateMusicSchedule = () => {
      const now = new Date();
      const nowMs = now.getTime();

      // 1) Check one-shot "Tắt nhạc chờ đúng 06:00 sáng" hold
      if (musicSleepUntilRef.current > 0 && nowMs >= musicSleepUntilRef.current) {
        clearMusicSleepHold();
        autoMutedByNightScheduleRef.current = false;
        userPausedMusicRef.current = false;
        lastSchedulePeriodRef.current = 'open';
        setIsMusicQuietWindow(
          isMusicQuietHours(now, musicOffTime.hour, musicOffTime.minute, 6, 0)
        );
        if (entertainmentRef.current.musicTracks.length > 0) {
          setIsPlayingMusic(true);
          void bakeryAudio.unlock().then((unlocked) => {
            setMusicAwaitingInteraction(!unlocked);
          });
          bakeryAudio.playBakeryBell('gate');
          pushToast(
            '☀️ Đúng 06:00 sáng! Đã tự động mở lại nhạc nền Tiệm Bánh Giấc Mơ 🎵',
            'sparkle'
          );
        }
        scheduleExactBoundaryTimer();
        return;
      }

      // 2) Check recurring daily schedule (offHour:offMinute -> 06:00 AM)
      const quiet = isMusicQuietHours(now, musicOffTime.hour, musicOffTime.minute, 6, 0);
      setIsMusicQuietWindow((prev) => (prev === quiet ? prev : quiet));
      const nextPeriod: 'quiet' | 'open' = quiet ? 'quiet' : 'open';
      const prevPeriod = lastSchedulePeriodRef.current;

      if (musicAutoScheduleEnabled && prevPeriod !== nextPeriod) {
        lastSchedulePeriodRef.current = nextPeriod;
        if (nextPeriod === 'quiet') {
          autoMutedByNightScheduleRef.current = true;
          setIsPlayingMusic(false);
          setMusicAwaitingInteraction(false);
          bakeryAudio.stop();
          const offLabel = `${String(musicOffTime.hour).padStart(2, '0')}:${String(
            musicOffTime.minute
          ).padStart(2, '0')}`;
          pushToast(
            `🌙 Đã tới ${offLabel} — tự động tắt nhạc nền, đúng 06:00 sáng sẽ mở lại nhé!`,
            'info'
          );
        } else if (musicSleepUntilRef.current === 0) {
          const shouldAutoResume =
            autoPlayMusicRef.current || autoMutedByNightScheduleRef.current;
          autoMutedByNightScheduleRef.current = false;
          if (shouldAutoResume && entertainmentRef.current.musicTracks.length > 0) {
            userPausedMusicRef.current = false;
            setIsPlayingMusic(true);
            void bakeryAudio.unlock().then((unlocked) => {
              setMusicAwaitingInteraction(!unlocked);
            });
            bakeryAudio.playBakeryBell('gate');
            pushToast(
              '☀️ Đúng 06:00 sáng! Tự động mở lại nhạc nền Tiệm Bánh Giấc Mơ 🎵',
              'sparkle'
            );
          }
        }
      } else {
        lastSchedulePeriodRef.current = nextPeriod;
      }

      scheduleExactBoundaryTimer();
    };

    evaluateMusicSchedule();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        evaluateMusicSchedule();
      }
    }, 10_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        evaluateMusicSchedule();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', evaluateMusicSchedule);

    return () => {
      if (exactTimeoutId !== null) window.clearTimeout(exactTimeoutId);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', evaluateMusicSchedule);
    };
  }, [
    musicAutoScheduleEnabled,
    musicOffTime.hour,
    musicOffTime.minute,
    musicSleepUntilTs,
    clearMusicSleepHold,
    pushToast,
  ]);

  // Unlock browser autoplay policy seamlessly on the very first tap/click/key anywhere on the page
  useEffect(() => {
    if (!isPlayingMusic || !musicAwaitingInteraction) return;

    const unlockOnGesture = () => {
      if (userPausedMusicRef.current) return;
      void bakeryAudio.unlock().then((unlocked) => {
        if (unlocked) {
          setMusicAwaitingInteraction(false);
        }
      });
      window.dispatchEvent(new Event('tbgm-audio-gesture-unlock'));
      // Clear pending indicator after first gesture even for YouTube tracks
      const activeTrack =
        entertainmentRef.current.musicTracks.find((t) => t.id === currentTrackId) ||
        entertainmentRef.current.musicTracks[0];
      if (activeTrack?.youtubeId) {
        setMusicAwaitingInteraction(false);
      }
    };

    const opts: AddEventListenerOptions = { capture: true, passive: true };
    window.addEventListener('pointerdown', unlockOnGesture, opts);
    window.addEventListener('touchstart', unlockOnGesture, opts);
    window.addEventListener('click', unlockOnGesture, opts);
    window.addEventListener('keydown', unlockOnGesture, opts);

    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture, { capture: true });
      window.removeEventListener('touchstart', unlockOnGesture, { capture: true });
      window.removeEventListener('click', unlockOnGesture, { capture: true });
      window.removeEventListener('keydown', unlockOnGesture, { capture: true });
    };
  }, [isPlayingMusic, musicAwaitingInteraction, currentTrackId]);

  const isAdmin = adminStatus.authenticated;
  const isOwnerBgLocked = useMemo(() => {
    if (isAdmin) return true;
    if (typeof window === 'undefined') return false;
    try {
      if (window.localStorage.getItem('tbgm_owner_device_locked_v1') === 'true') {
        return true;
      }
    } catch {
      // ignore
    }
    const host = (window.location.hostname || '').toLowerCase();
    if (host.startsWith('ais-dev-') || host === 'localhost' || host === '127.0.0.1') {
      return true;
    }
    return false;
  }, [isAdmin]);

  const requireAdmin = useCallback(
    (actionLabel = 'thao tác quản trị này') => {
      if (isAdmin) return true;
      pushToast(
        `Tính năng ${actionLabel} đã bị khóa riêng cho Chủ Tiệm Bánh.`,
        'error'
      );
      return false;
    },
    [isAdmin, pushToast]
  );

  const claimAdminPasscode = useCallback(
    async (email: string, passcode: string) => {
      const seq = ++adminAuthSeqRef.current;
      const result = await postAdminJson<{
        authenticated?: boolean;
        token?: string;
        message?: string;
        error?: string;
      }>('/api/admin/claim', { email, passcode });

      if (result.kind === 'no-express') {
        if (isVerifiedOwnerUser(auth.currentUser)) {
          isAdminRef.current = true;
          setOwnerSyncModeActive(true);
          setAdminStatus({ authenticated: true, needsFirstRunClaim: false, envConfigured: false });
          setAdminModalOpen(false);
          pushToast('Đã mở khóa Chủ Tiệm qua Google Cloud!', 'sparkle');
          return { ok: true, message: 'Thành công!' };
        }
        return {
          ok: false,
          message:
            'Máy chủ xác thực không phản hồi (hoặc bản Vercel chưa có API/biến ADMIN_PASSCODE). Anh kiểm tra lại kết nối hoặc cấu hình ADMIN_PASSCODE trên máy chủ nhé!',
        };
      }
      if (result.kind !== 'json') {
        return {
          ok: false,
          message: 'Lỗi kết nối máy chủ. Anh đợi vài giây rồi bấm lại nhé!',
        };
      }
      const data = result.data;
      if (!result.ok || !data.token) {
        return { ok: false, message: data.error || 'Không thể khởi tạo quyền Chủ Tiệm.' };
      }
      adminAuthSeqRef.current = Math.max(adminAuthSeqRef.current, seq) + 1;
      adminTokenRef.current = data.token;
      isAdminRef.current = true;
      setOwnerSyncModeActive(true);
      try {
        window.localStorage.setItem('tbgm_owner_device_locked_v1', 'true');
        window.localStorage.removeItem('tbgm_guest_currencies_reset_v2');
      } catch {
        // ignore
      }
      if (isWipedOrFreshGuestEntertainment(entertainmentRef.current)) {
        ownerDataUpdatedAtRef.current = 0;
        clearOwnerSyncTimestamp();
      }
      setAdminStatus({ authenticated: true, needsFirstRunClaim: false, envConfigured: false });
      setAdminModalOpen(false);
      void Promise.all([refreshPublicCatalog(false), pullOwnerFullSync()]);
      pushToast(data.message || 'Đã khóa cố định quyền Chủ Tiệm Bánh!', 'sparkle');
      return { ok: true, message: data.message || 'Thành công!' };
    },
    [postAdminJson, pushToast, refreshPublicCatalog, pullOwnerFullSync]
  );

  const loginAdminPasscode = useCallback(
    async (email: string, passcode: string) => {
      const seq = ++adminAuthSeqRef.current;
      const result = await postAdminJson<{
        authenticated?: boolean;
        needsFirstRunClaim?: boolean;
        token?: string;
        message?: string;
        error?: string;
      }>('/api/admin/login', { email, passcode });

      if (result.kind === 'no-express') {
        if (isVerifiedOwnerUser(auth.currentUser)) {
          isAdminRef.current = true;
          setOwnerSyncModeActive(true);
          setAdminStatus((prev) => ({ ...prev, authenticated: true, needsFirstRunClaim: false }));
          setAdminModalOpen(false);
          pushToast('Đã mở khóa Chủ Tiệm qua Google Cloud!', 'sparkle');
          return { ok: true, message: 'Đăng nhập thành công!' };
        }
        return {
          ok: false,
          message:
            'Máy chủ xác thực không phản hồi (hoặc bản Vercel chưa có API/biến ADMIN_PASSCODE). Anh kiểm tra lại kết nối hoặc cấu hình ADMIN_PASSCODE trên máy chủ nhé!',
        };
      }
      if (result.kind !== 'json') {
        return {
          ok: false,
          message: 'Lỗi kết nối máy chủ. Anh đợi vài giây rồi bấm lại nhé!',
        };
      }
      const data = result.data;
      if (!result.ok || !data.token) {
        if (data.needsFirstRunClaim) {
          setAdminStatus({ authenticated: false, needsFirstRunClaim: true, envConfigured: false });
        }
        return { ok: false, message: data.error || 'Thông tin Chủ Tiệm chưa đúng.' };
      }
      adminAuthSeqRef.current = Math.max(adminAuthSeqRef.current, seq) + 1;
      adminTokenRef.current = data.token;
      isAdminRef.current = true;
      setOwnerSyncModeActive(true);
      try {
        window.localStorage.setItem('tbgm_owner_device_locked_v1', 'true');
        window.localStorage.removeItem('tbgm_guest_currencies_reset_v2');
      } catch {
        // ignore
      }
      if (isWipedOrFreshGuestEntertainment(entertainmentRef.current)) {
        ownerDataUpdatedAtRef.current = 0;
        clearOwnerSyncTimestamp();
      }
      setAdminStatus((prev) => ({ ...prev, authenticated: true, needsFirstRunClaim: false }));
      setAdminModalOpen(false);
      void Promise.all([refreshPublicCatalog(false), pullOwnerFullSync()]);
      pushToast(data.message || 'Chào mừng Chủ Tiệm — Quyền quản lý đã khóa cố định!', 'sparkle');
      return { ok: true, message: data.message || 'Đăng nhập thành công!' };
    },
    [postAdminJson, pushToast, refreshPublicCatalog, pullOwnerFullSync]
  );

  const logoutAdmin = useCallback(async () => {
    setAdminModalOpen(false);
    pushToast(
      'Quyền Chủ Tiệm đã được khóa cố định vĩnh viễn sau khi đăng nhập — không chuyển về chế độ Khách.',
      'info'
    );
  }, [pushToast]);

  useEffect(() => {
    const targetId = pendingUrlCharIdRef.current;
    if (!targetId) return;
    const match = characters.find((c) => c.id === targetId);
    if (match) {
      pendingUrlCharIdRef.current = null;
      setSelectedCharacterId(match.id);
      setRouteState('detail');
    }
  }, [characters]);

  const setRoute = useCallback(
    (r: AppRoute) => {
      if ((r === 'editor' || r === 'image-vault') && !isAdmin) {
        return;
      }
      if (r !== 'detail' && typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          if (url.searchParams.has('char')) {
            url.searchParams.delete('char');
            window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
          }
        } catch {
          // ignore
        }
      }
      setRouteState(r);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAdmin]
  );

  const openCharacterDetail = useCallback(
    (id: string) => {
      pendingUrlCharIdRef.current = null;
      setSelectedCharacterId(id);
      if (typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('char', id);
          window.history.replaceState({}, '', `${url.pathname}?${url.searchParams.toString()}${url.hash}`);
        } catch {
          // ignore
        }
      }
      setCharacters((prev) => {
        const next = prev.map((c) => (c.id === id ? { ...c, lastUsedAt: Date.now() } : c));
        void dbService.saveCharacters(next);
        return next;
      });
      setRoute('detail');
    },
    [setRoute]
  );

  const openCharacterEditor = useCallback(
    (id?: string | null) => {
      if (!isAdmin) return;
      setSelectedCharacterId(id ?? null);
      setRoute('editor');
    },
    [isAdmin, setRoute]
  );

  // ============================================================================
  // Character CRUD
  // ============================================================================
  const saveCharacter = useCallback(
    async (char: Character, changeSummary = 'Cập nhật hồ sơ nhân vật') => {
      if (!requireAdmin('lưu nhân vật')) return false;
      const now = Date.now();
      const prevChars = charactersRef.current;
      const exists = prevChars.find((c) => c.id === char.id);
      let savedChar: Character;
      let nextChars: Character[];
      if (exists) {
        const { versions: oldVersions, ...prevSnapshot } = exists;
        // Avoid duplicating large base64 avatar blobs inside version history snapshots
        const lightSnapshot =
          typeof prevSnapshot.avatar === 'string' &&
          prevSnapshot.avatar.startsWith('data:') &&
          prevSnapshot.avatar.length > 4000
            ? { ...prevSnapshot, avatar: '' }
            : prevSnapshot;
        const nextVerNum = (oldVersions?.length || 0) + 1;
        const newVersion = {
          id: `ver-${now}`,
          versionNumber: nextVerNum,
          timestamp: now,
          summary: changeSummary,
          snapshot: lightSnapshot,
        };
        savedChar = {
          ...char,
          updatedAt: now,
          versions: [newVersion, ...(oldVersions || [])].slice(0, 6),
        };
        nextChars = prevChars.map((c) => (c.id === char.id ? savedChar : c));
      } else {
        savedChar = { ...char, createdAt: now, updatedAt: now, versions: [] };
        nextChars = [savedChar, ...prevChars];
      }

      const nextDeletedChars = deletedCharacterIdsRef.current.filter((id) => id !== char.id);
      if (nextDeletedChars.length !== deletedCharacterIdsRef.current.length) {
        deletedCharacterIdsRef.current = nextDeletedChars;
        setDeletedCharacterIds(nextDeletedChars);
        void dbService.saveDeletedCharacterIds(nextDeletedChars);
      }

      charactersRef.current = nextChars;
      setCharacters(nextChars);
      void dbService.saveCharacters(nextChars);

      // Auto-register any newly typed custom tags & genre before publishing catalog
      let nextTagsForPublish = tagsRef.current;
      let nextDeletedTagsForPublish = deletedTagNamesRef.current;
      const candidateTagNames = [
        ...(typeof char.genre === 'string' && char.genre.trim() ? [char.genre.trim()] : []),
        ...(Array.isArray(char.tags) ? char.tags : []),
      ];
      if (candidateTagNames.length > 0) {
        const existingNames = new Set(tagsRef.current.map((t) => t.name.toLowerCase()));
        const additions: TagItem[] = [];
        const addedKeys = new Set<string>();
        candidateTagNames.forEach((rawTagName, idx) => {
          const tagName = rawTagName.trim();
          if (!tagName) return;
          const key = tagName.toLowerCase();
          if (key === 'anime world') return;
          if (!existingNames.has(key)) {
            existingNames.add(key);
            addedKeys.add(key);
            additions.push({
              id: `tag-custom-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
              name: tagName,
              color: '#ffe0ec',
              icon: '',
              isGenre: typeof char.genre === 'string' && char.genre.trim().toLowerCase() === key,
            });
          }
        });
        if (additions.length > 0) {
          nextDeletedTagsForPublish = deletedTagNamesRef.current.filter((n) => !addedKeys.has(n));
          if (nextDeletedTagsForPublish.length !== deletedTagNamesRef.current.length) {
            deletedTagNamesRef.current = nextDeletedTagsForPublish;
            setDeletedTagNames(nextDeletedTagsForPublish);
            void dbService.saveDeletedTagNames(nextDeletedTagsForPublish);
          }
          nextTagsForPublish = mergeAndDedupeTags(
            [...tagsRef.current, ...additions],
            nextDeletedTagsForPublish
          );
          tagsRef.current = nextTagsForPublish;
          setTags(nextTagsForPublish);
          void dbService.saveTags(nextTagsForPublish);
          writeTagsVault(nextTagsForPublish, nextDeletedTagsForPublish);
          notifyLocalModuleMutated(PERMANENT_TAGS_VAULT_KEY);
        }
      }

      publishCatalogNow({
        characters: nextChars,
        deletedCharacterIds: nextDeletedChars,
        tags: nextTagsForPublish,
        deletedTagNames: nextDeletedTagsForPublish,
        useKeepalive: true,
      });

      const starReward = rollRandomStarRewards(rollQuestStarCount());
      setEntertainment((prev) => {
        const nextEnt = {
          ...prev,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
        void dbService.saveEntertainment(nextEnt);
        return nextEnt;
      });
      bakeryAudio.playChime(987.77);
      if (!exists) {
        pushToast(
          `Nhân vật "${char.name || 'Mới'}" đã được thêm vào Tiệm Bánh Giấc Mơ! (+${starReward.totalCount} Star ⭐) ♡`,
          'fresh-baked'
        );
        void publishCharacterReleaseNotice({
          characterId: savedChar.id,
          characterName: savedChar.name || 'Nhân vật mới',
          characterTitle: savedChar.roleTitle || savedChar.slogan || '',
          characterAvatar: savedChar.avatar || '🧁',
          tags: Array.isArray(savedChar.tags) ? savedChar.tags : [],
          badge: 'Char Mới Ra Lò',
          message:
            (savedChar.slogan && savedChar.slogan.trim()) ||
            (savedChar.description && savedChar.description.trim()) ||
            `Nhân vật mới "${savedChar.name || 'Mới'}" vừa được Chủ Tiệm đăng tải lên cả Web và App!`,
          adminToken: adminTokenRef.current,
        });
      } else {
        pushToast(
          `Đã cất nhân vật vào Tiệm Bánh Giấc Mơ! (+${starReward.totalCount} Star ⭐) ♡`,
          'sparkle'
        );
      }
      return true;
    },
    [requireAdmin, publishCatalogNow, pushToast]
  );

  const deleteCharacter = useCallback(
    async (id: string) => {
      if (!requireAdmin('xóa nhân vật')) return false;
      const nextDeletedChars = sanitizeIdList([...deletedCharacterIdsRef.current, id], 1000);
      deletedCharacterIdsRef.current = nextDeletedChars;
      setDeletedCharacterIds(nextDeletedChars);
      void dbService.saveDeletedCharacterIds(nextDeletedChars);

      const nextChars = charactersRef.current.filter((c) => c.id !== id);
      charactersRef.current = nextChars;
      setCharacters(nextChars);
      void dbService.saveCharacters(nextChars);

      setCollections((prev) => {
        const next = prev.map((col) => ({
          ...col,
          characterIds: col.characterIds.filter((cid) => cid !== id),
        }));
        collectionsRef.current = next;
        void dbService.saveCollections(next);
        return next;
      });

      publishCatalogNow({
        characters: nextChars,
        deletedCharacterIds: nextDeletedChars,
        useKeepalive: true,
      });

      pushToast('Đã lấy chiếc bánh khỏi kệ.', 'info');
      return true;
    },
    [requireAdmin, publishCatalogNow, pushToast]
  );

  const duplicateCharacter = useCallback(
    (id: string) => {
      if (!requireAdmin('nhân bản nhân vật')) return null;
      const source = charactersRef.current.find((c) => c.id === id);
      if (!source) return null;
      const now = Date.now();
      const copy: Character = {
        ...JSON.parse(JSON.stringify(source)),
        id: `char-${now}-${Math.random().toString(36).slice(2, 6)}`,
        name: `${source.name} — Bản sao`,
        isDemo: false,
        createdAt: now,
        updatedAt: now,
        versions: [],
      };
      const nextChars = [copy, ...charactersRef.current];
      charactersRef.current = nextChars;
      setCharacters(nextChars);
      void dbService.saveCharacters(nextChars);
      publishCatalogNow({
        characters: nextChars,
        useKeepalive: true,
      });

      const starReward = rollRandomStarRewards(rollQuestStarCount());
      setEntertainment((prev) => {
        const nextEnt = {
          ...prev,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
        void dbService.saveEntertainment(nextEnt);
        return nextEnt;
      });
      pushToast(`Đã nướng bản sao "${copy.name}" (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      return copy;
    },
    [requireAdmin, publishCatalogNow, pushToast]
  );

  const toggleFavoriteCharacter = useCallback(
    (id: string) => {
      const target = charactersRef.current.find((c) => c.id === id);
      const becameFav = Boolean(target && !target.favorite);
      setCharacters((prev) => {
        const next = prev.map((c) => {
          if (c.id !== id) return c;
          return {
            ...c,
            favorite: becameFav,
            likesCount: Math.max(0, (c.likesCount || 0) + (becameFav ? 1 : -1)),
          };
        });
        void dbService.saveCharacters(next);
        return next;
      });
      if (becameFav) {
        const starReward = rollRandomStarRewards(rollQuestStarCount());
        setEntertainment((prev) => {
          const nextEnt = {
            ...prev,
            starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
          };
          void dbService.saveEntertainment(nextEnt);
          return nextEnt;
        });
        pushToast(`Đã thêm vào Bánh Yêu Thích! (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      } else {
        pushToast('Đã bỏ khỏi yêu thích.', 'info');
      }
    },
    [pushToast]
  );

  const restoreCharacterVersion = useCallback(
    async (charId: string, versionId: string) => {
      if (!requireAdmin('khôi phục phiên bản nhân vật')) return false;
      const char = charactersRef.current.find((c) => c.id === charId);
      const ver = char?.versions.find((v) => v.id === versionId);
      if (!char || !ver) return false;
      const restored: Character = {
        ...ver.snapshot,
        id: char.id,
        versions: char.versions,
        updatedAt: Date.now(),
      };
      await saveCharacter(restored, `Khôi phục từ Phiên bản ${ver.versionNumber}`);
      pushToast(`Đã khôi phục Phiên bản ${ver.versionNumber}!`, 'sparkle');
      return true;
    },
    [requireAdmin, saveCharacter, pushToast]
  );

  const clearDemoData = useCallback(async () => {
    if (!requireAdmin('xóa dữ liệu demo')) return;
    const removedDemoIds = charactersRef.current.filter((c) => c.isDemo).map((c) => c.id);
    const nextDeletedChars = sanitizeIdList(
      [...deletedCharacterIdsRef.current, ...removedDemoIds],
      1000
    );
    deletedCharacterIdsRef.current = nextDeletedChars;
    setDeletedCharacterIds(nextDeletedChars);
    void dbService.saveDeletedCharacterIds(nextDeletedChars);

    const nextChars = charactersRef.current.filter((c) => !c.isDemo);
    charactersRef.current = nextChars;
    setCharacters(nextChars);
    void dbService.saveCharacters(nextChars);
    publishCatalogNow({
      characters: nextChars,
      deletedCharacterIds: nextDeletedChars,
      useKeepalive: true,
    });
    pushToast('Đã dọn sạch toàn bộ nhân vật Demo!', 'info');
  }, [requireAdmin, publishCatalogNow, pushToast]);

  // ============================================================================
  // Tags, Collections, Worlds, Templates (Admin only)
  // ============================================================================
  const saveTag = useCallback(
    (tag: TagItem) => {
      if (!requireAdmin('quản lý tag')) return false;
      const cleanName = tag.name.trim();
      if (!cleanName) return false;
      const normalized = cleanName.toLowerCase();
      if (normalized === 'anime world') {
        pushToast('Tag "Anime World" đã được xoá vĩnh viễn theo yêu cầu!', 'info');
        return false;
      }

      const prevTags = tagsRef.current;
      const existsById = prevTags.some((t) => t.id === tag.id);
      const existsByName = prevTags.some(
        (t) => t.name.toLowerCase() === normalized && t.id !== tag.id
      );
      const cleanTag: TagItem = {
        ...tag,
        id: tag.id || `tag-${Date.now()}`,
        name: cleanName,
      };
      const rawNextTags = existsById
        ? prevTags.map((t) => (t.id === tag.id ? cleanTag : t))
        : existsByName
          ? prevTags.map((t) => (t.name.toLowerCase() === normalized ? { ...t, ...cleanTag, id: t.id } : t))
          : [cleanTag, ...prevTags];

      const nextDeletedTags = deletedTagNamesRef.current.filter((n) => n !== normalized);
      deletedTagNamesRef.current = nextDeletedTags;
      setDeletedTagNames(nextDeletedTags);
      void dbService.saveDeletedTagNames(nextDeletedTags);

      const nextTags = mergeAndDedupeTags(rawNextTags, nextDeletedTags);
      tagsRef.current = nextTags;
      setTags(nextTags);
      void dbService.saveTags(nextTags);
      writeTagsVault(nextTags, nextDeletedTags);
      notifyLocalModuleMutated(PERMANENT_TAGS_VAULT_KEY);

      if (publishTimerRef.current !== null) {
        window.clearTimeout(publishTimerRef.current);
        publishTimerRef.current = null;
      }
      void publishCatalogNow({
        tags: nextTags,
        deletedTagNames: nextDeletedTags,
        useKeepalive: true,
      });

      const starReward = rollRandomStarRewards(rollQuestStarCount());
      setEntertainment((prev) => {
        const nextEnt = {
          ...prev,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
        void dbService.saveEntertainment(nextEnt);
        return nextEnt;
      });
      pushToast(`Đã lưu vĩnh viễn tag "${cleanName}" (+${starReward.totalCount} Star ⭐) ♡`, 'success');
      return true;
    },
    [requireAdmin, publishCatalogNow, pushToast]
  );

  const deleteTag = useCallback(
    (id: string) => {
      if (!requireAdmin('xóa tag')) return false;
      const target = tagsRef.current.find((t) => t.id === id);
      const nextTags = tagsRef.current.filter((t) => t.id !== id);
      tagsRef.current = nextTags;
      setTags(nextTags);
      void dbService.saveTags(nextTags);

      let nextDeletedTags = deletedTagNamesRef.current;
      if (target) {
        const key = target.name.trim().toLowerCase();
        if (!nextDeletedTags.includes(key)) {
          nextDeletedTags = [...nextDeletedTags, key];
        }
        deletedTagNamesRef.current = nextDeletedTags;
        setDeletedTagNames(nextDeletedTags);
        void dbService.saveDeletedTagNames(nextDeletedTags);
        pushToast(`Đã xóa vĩnh viễn tag "${target.name}"!`, 'info');
      } else {
        pushToast('Đã xóa tag.', 'info');
      }

      writeTagsVault(nextTags, nextDeletedTags);
      notifyLocalModuleMutated(PERMANENT_TAGS_VAULT_KEY);

      if (publishTimerRef.current !== null) {
        window.clearTimeout(publishTimerRef.current);
        publishTimerRef.current = null;
      }
      void publishCatalogNow({
        tags: nextTags,
        deletedTagNames: nextDeletedTags,
        useKeepalive: true,
      });
      return true;
    },
    [requireAdmin, publishCatalogNow, pushToast]
  );

  const saveCollection = useCallback(
    (col: CollectionItem) => {
      if (!requireAdmin('quản lý bộ sưu tập')) return false;
      const nextDeleted = deletedCollectionIdsRef.current.filter((deletedId) => deletedId !== col.id);
      if (nextDeleted.length !== deletedCollectionIdsRef.current.length) {
        deletedCollectionIdsRef.current = nextDeleted;
        setDeletedCollectionIds(nextDeleted);
        void dbService.saveDeletedCollectionIds(nextDeleted);
      }
      const prevCols = collectionsRef.current;
      const exists = prevCols.some((c) => c.id === col.id);
      const nextCols = exists ? prevCols.map((c) => (c.id === col.id ? col : c)) : [col, ...prevCols];
      collectionsRef.current = nextCols;
      setCollections(nextCols);
      void dbService.saveCollections(nextCols);

      if (publishTimerRef.current !== null) {
        window.clearTimeout(publishTimerRef.current);
        publishTimerRef.current = null;
      }
      publishCatalogNow({
        collections: nextCols,
        deletedCollectionIds: nextDeleted,
        useKeepalive: true,
      });

      const starReward = rollRandomStarRewards(rollQuestStarCount());
      setEntertainment((prev) => {
        const nextEnt = {
          ...prev,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
        void dbService.saveEntertainment(nextEnt);
        return nextEnt;
      });
      pushToast(`Đã lưu bộ sưu tập hộp bánh! (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      return true;
    },
    [requireAdmin, publishCatalogNow, pushToast]
  );

  const deleteCollection = useCallback(
    (id: string) => {
      if (!requireAdmin('xóa bộ sưu tập')) return false;
      const cleanId = id.trim();
      if (!cleanId) return false;

      const nextDeleted = sanitizeDeletedCollectionIds([
        ...deletedCollectionIdsRef.current,
        cleanId,
      ]);
      deletedCollectionIdsRef.current = nextDeleted;
      setDeletedCollectionIds(nextDeleted);
      void dbService.saveDeletedCollectionIds(nextDeleted);

      const nextCols = collectionsRef.current.filter((c) => c.id !== cleanId);
      collectionsRef.current = nextCols;
      setCollections(nextCols);
      void dbService.saveCollections(nextCols);

      // Remove stale collection reference from characters as well
      const hasCharRef = charactersRef.current.some(
        (ch) => Array.isArray(ch.collections) && ch.collections.includes(cleanId)
      );
      let nextChars = charactersRef.current;
      if (hasCharRef) {
        nextChars = charactersRef.current.map((ch) =>
          Array.isArray(ch.collections) && ch.collections.includes(cleanId)
            ? { ...ch, collections: ch.collections.filter((cid) => cid !== cleanId) }
            : ch
        );
        charactersRef.current = nextChars;
        setCharacters(nextChars);
        void dbService.saveCharacters(nextChars);
      }

      // Immediately sync deletion to server (no 500ms delay before reload)
      if (publishTimerRef.current !== null) {
        window.clearTimeout(publishTimerRef.current);
        publishTimerRef.current = null;
      }
      publishCatalogNow({
        characters: nextChars,
        collections: nextCols,
        deletedCollectionIds: nextDeleted,
        useKeepalive: true,
      });

      pushToast('Đã xóa vĩnh viễn hộp bánh bộ sưu tập!', 'info');
      return true;
    },
    [requireAdmin, publishCatalogNow, pushToast]
  );

  const assignCharacterToCollection = useCallback(
    (charId: string, colId: string) => {
      if (!requireAdmin('xếp nhân vật vào bộ sưu tập')) return false;
      setCollections((prev) => {
        const next = prev.map((c) => {
          if (c.id !== colId) return c;
          const set = new Set(c.characterIds);
          if (set.has(charId)) set.delete(charId);
          else set.add(charId);
          return { ...c, characterIds: Array.from(set) };
        });
        void dbService.saveCollections(next);
        return next;
      });
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      setEntertainment((prev) => {
        const nextEnt = {
          ...prev,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
        void dbService.saveEntertainment(nextEnt);
        return nextEnt;
      });
      pushToast(`Đã cập nhật hộp bánh bộ sưu tập (+${starReward.totalCount} Star ⭐) ♡`, 'success');
      return true;
    },
    [requireAdmin, pushToast]
  );

  const commitPastryCategoriesState = useCallback(
    (nextState: PastryCategoriesVaultState, updatedChars?: Character[]) => {
      pastryCategoriesStateRef.current = nextState;
      setPastryCategoriesState(nextState);
      writePastryCategoriesState(nextState);
      notifyLocalModuleMutated(PASTRY_CATEGORIES_STORAGE_KEY);

      if (publishTimerRef.current !== null) {
        window.clearTimeout(publishTimerRef.current);
        publishTimerRef.current = null;
      }
      void publishCatalogNow({
        ...(updatedChars ? { characters: updatedChars } : {}),
        pastryCategories: nextState.categories,
        deletedPastryCategoryIds: nextState.deletedIds,
        useKeepalive: true,
      });
    },
    [publishCatalogNow]
  );

  const savePastryCategory = useCallback(
    (rawCat: PastryCategoryItem) => {
      if (!requireAdmin('quản lý danh mục bánh ngọt')) return false;
      const cur = pastryCategoriesStateRef.current;
      const now = Date.now();
      const exists = cur.categories.some((c) => c.id === rawCat.id);
      const normalized = normalizePastryCategoryItem(
        {
          ...rawCat,
          order:
            typeof rawCat.order === 'number' && Number.isFinite(rawCat.order)
              ? rawCat.order
              : cur.categories.length,
          createdAt: exists ? rawCat.createdAt || now : now,
          updatedAt: now,
        },
        cur.categories.length
      );
      if (!normalized) {
        pushToast('Tên danh mục bánh không được để trống.', 'error');
        return false;
      }
      const nextCategories = exists
        ? cur.categories.map((c) => (c.id === normalized.id ? normalized : c))
        : [...cur.categories, normalized];
      const nextDeletedIds = cur.deletedIds.filter((id) => id !== normalized.id);
      commitPastryCategoriesState({
        categories: nextCategories.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt),
        deletedIds: nextDeletedIds,
        updatedAt: now,
      });
      pushToast(`Đã lưu danh mục bánh "${normalized.emoji} ${normalized.name}"!`, 'sparkle');
      return true;
    },
    [requireAdmin, commitPastryCategoriesState, pushToast]
  );

  const deletePastryCategory = useCallback(
    (id: string, reassignToCategoryId?: string) => {
      if (!requireAdmin('xóa danh mục bánh ngọt')) return false;
      const cleanId = id.trim();
      if (!cleanId) return false;
      const cur = pastryCategoriesStateRef.current;
      const target = cur.categories.find((c) => c.id === cleanId);
      const now = Date.now();
      const nextCategories = cur.categories
        .filter((c) => c.id !== cleanId)
        .map((c, idx) => ({ ...c, order: idx }));
      const nextDeletedIds = Array.from(new Set([...cur.deletedIds, cleanId]));

      const targetReassign =
        reassignToCategoryId && reassignToCategoryId !== cleanId
          ? nextCategories.find((c) => c.id === reassignToCategoryId) || null
          : null;

      let updatedChars: Character[] | undefined;
      const affected = charactersRef.current.some((ch) => ch.pastryCategoryId === cleanId);
      if (affected) {
        updatedChars = charactersRef.current.map((ch) => {
          if (ch.pastryCategoryId !== cleanId) return ch;
          return {
            ...ch,
            pastryCategoryId: targetReassign ? targetReassign.id : undefined,
            pastrySubTypes: targetReassign ? ch.pastrySubTypes : [],
            updatedAt: now,
          };
        });
        charactersRef.current = updatedChars;
        setCharacters(updatedChars);
        void dbService.saveCharacters(updatedChars);
      }

      commitPastryCategoriesState(
        {
          categories: nextCategories,
          deletedIds: nextDeletedIds,
          updatedAt: now,
        },
        updatedChars
      );
      pushToast(
        target
          ? `Đã xóa danh mục "${target.name}"${targetReassign ? ` và chuyển nhân vật sang "${targetReassign.name}"` : ''}.`
          : 'Đã xóa danh mục bánh ngọt.',
        'info'
      );
      return true;
    },
    [requireAdmin, commitPastryCategoriesState, pushToast]
  );

  const movePastryCategory = useCallback(
    (id: string, direction: -1 | 1) => {
      if (!requireAdmin('sắp xếp danh mục bánh ngọt')) return false;
      const cur = pastryCategoriesStateRef.current;
      const idx = cur.categories.findIndex((c) => c.id === id);
      const targetIdx = idx + direction;
      if (idx < 0 || targetIdx < 0 || targetIdx >= cur.categories.length) return false;
      const now = Date.now();
      const reordered = [...cur.categories];
      const [item] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, item);
      const normalized = reordered.map((c, orderIdx) => ({
        ...c,
        order: orderIdx,
        updatedAt: c.id === id || orderIdx === idx ? now : c.updatedAt,
      }));
      commitPastryCategoriesState({
        ...cur,
        categories: normalized,
        updatedAt: now,
      });
      return true;
    },
    [requireAdmin, commitPastryCategoriesState]
  );

  const assignCharactersToPastryCategory = useCallback(
    async (
      characterIds: string[],
      categoryId: string | undefined,
      subTypes: string[] = [],
      mode: 'replace' | 'add-subtypes' = 'replace'
    ) => {
      if (!requireAdmin('phân loại nhân vật theo danh mục bánh')) return false;
      const idSet = new Set(characterIds.filter(Boolean));
      if (idSet.size === 0) return false;
      const cleanCatId = categoryId?.trim() || undefined;
      const cleanSubTypes = sanitizeSubTypes(subTypes);
      const now = Date.now();
      let changedCount = 0;

      const nextChars = charactersRef.current.map((ch) => {
        if (!idSet.has(ch.id)) return ch;
        changedCount += 1;
        const nextSubTypes = !cleanCatId
          ? []
          : mode === 'add-subtypes' && ch.pastryCategoryId === cleanCatId
            ? sanitizeSubTypes([...(ch.pastrySubTypes || []), ...cleanSubTypes])
            : cleanSubTypes;
        return {
          ...ch,
          pastryCategoryId: cleanCatId,
          pastrySubTypes: nextSubTypes,
          updatedAt: now,
        };
      });

      if (changedCount === 0) return false;
      charactersRef.current = nextChars;
      setCharacters(nextChars);
      await dbService.saveCharacters(nextChars);

      if (publishTimerRef.current !== null) {
        window.clearTimeout(publishTimerRef.current);
        publishTimerRef.current = null;
      }
      void publishCatalogNow({
        characters: nextChars,
        useKeepalive: true,
      });

      const catName = cleanCatId
        ? pastryCategoriesStateRef.current.categories.find((c) => c.id === cleanCatId)?.name
        : null;
      pushToast(
        catName
          ? `Đã phân loại ${changedCount} nhân vật vào danh mục "${catName}"!`
          : `Đã gỡ phân loại danh mục bánh của ${changedCount} nhân vật.`,
        'sparkle'
      );
      return true;
    },
    [requireAdmin, publishCatalogNow, pushToast]
  );

  const saveWorld = useCallback(
    (world: WorldItem) => {
      if (!requireAdmin('lưu thế giới')) return false;
      setWorlds((prev) => {
        const exists = prev.some((w) => w.id === world.id);
        const next = exists ? prev.map((w) => (w.id === world.id ? world : w)) : [world, ...prev];
        void dbService.saveWorlds(next);
        return next;
      });
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      setEntertainment((prev) => {
        const nextEnt = {
          ...prev,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
        void dbService.saveEntertainment(nextEnt);
        return nextEnt;
      });
      pushToast(`Đã lưu thế giới "${world.name}"! (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      return true;
    },
    [requireAdmin, pushToast]
  );

  const deleteWorld = useCallback(
    (id: string) => {
      if (!requireAdmin('xóa thế giới')) return false;
      setWorlds((prev) => {
        const next = prev.filter((w) => w.id !== id);
        void dbService.saveWorlds(next);
        return next;
      });
      pushToast('Đã xóa thế giới.', 'info');
      return true;
    },
    [requireAdmin, pushToast]
  );

  const saveTemplate = useCallback(
    (tpl: CharacterTemplate) => {
      if (!requireAdmin('lưu công thức template')) return false;
      setTemplates((prev) => {
        const exists = prev.some((t) => t.id === tpl.id);
        const next = exists ? prev.map((t) => (t.id === tpl.id ? tpl : t)) : [tpl, ...prev];
        void dbService.saveTemplates(next);
        return next;
      });
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      setEntertainment((prev) => {
        const nextEnt = {
          ...prev,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
        void dbService.saveEntertainment(nextEnt);
        return nextEnt;
      });
      pushToast(`Đã lưu công thức "${tpl.name}"! (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      return true;
    },
    [requireAdmin, pushToast]
  );

  const deleteTemplate = useCallback(
    (id: string) => {
      if (!requireAdmin('xóa template')) return false;
      setTemplates((prev) => {
        const next = prev.filter((t) => t.id !== id);
        void dbService.saveTemplates(next);
        return next;
      });
      return true;
    },
    [requireAdmin]
  );

  // ============================================================================
  // Chats
  // ============================================================================
  const createChatSession = useCallback(
    (characterId: string): ChatSession => {
      const char = charactersRef.current.find((c) => c.id === characterId);
      const defaultGreeting =
        char?.greetings.find((g) => g.isDefault)?.content ||
        char?.greetings[0]?.content ||
        `Chào cậu! Mình là ${char?.name || 'nhân vật'} từ Tiệm Bánh Giấc Mơ đây ♡`;
      const now = Date.now();
      const session: ChatSession = {
        id: `chat-${now}-${Math.random().toString(36).slice(2, 6)}`,
        characterId,
        title: `Trò chuyện với ${char?.name || 'Nhân vật'}`,
        messages: [
          {
            id: `msg-${now}`,
            role: 'model',
            content: defaultGreeting,
            timestamp: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      setChats((prev) => {
        const next = [session, ...prev];
        void dbService.saveChats(next);
        return next;
      });
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      setEntertainment((prev) => {
        const nextEnt = {
          ...prev,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
        void dbService.saveEntertainment(nextEnt);
        return nextEnt;
      });
      pushToast(`Mở trò chuyện cùng ${char?.name || 'Nhân vật'} (+${starReward.totalCount} Star ⭐) ✨`, 'sparkle');
      return session;
    },
    [pushToast]
  );

  const appendChatMessage = useCallback(
    (sessionId: string, role: 'user' | 'model', content: string) => {
      const now = Date.now();
      setChats((prev) => {
        const next = prev.map((s) => {
          if (s.id !== sessionId) return s;
          return {
            ...s,
            updatedAt: now,
            messages: [
              ...s.messages,
              {
                id: `msg-${now}-${Math.random().toString(36).slice(2, 5)}`,
                role,
                content,
                timestamp: now,
              },
            ],
          };
        });
        void dbService.saveChats(next);
        return next;
      });
      if (role === 'user') {
        const starReward = rollRandomStarRewards(rollQuestStarCount());
        setEntertainment((prev) => {
          const nextEnt = {
            ...prev,
            starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
          };
          void dbService.saveEntertainment(nextEnt);
          return nextEnt;
        });
        pushToast(`Nhận +${starReward.totalCount} Star ⭐ từ trò chuyện! ✨`, 'sparkle');
      }
    },
    [pushToast]
  );

  const deleteChatSession = useCallback(
    (sessionId: string) => {
      setChats((prev) => {
        const next = prev.filter((s) => s.id !== sessionId);
        void dbService.saveChats(next);
        return next;
      });
      pushToast('Đã xóa cuộc trò chuyện.', 'info');
    },
    [pushToast]
  );

  // ============================================================================
  // Settings & Backup
  // ============================================================================
  const updateSettings = useCallback(
    (updater: (prev: AppSettings) => AppSettings, adminOnly = false) => {
      if (adminOnly && !requireAdmin('tùy chỉnh giao diện hệ thống')) return false;
      setSettings((prev) => {
        const draft = updater(prev);
        const now = Date.now();
        const themeChanged =
          draft.theme !== prev.theme ||
          draft.accent !== prev.accent ||
          draft.activeSquirrelThemeId !== prev.activeSquirrelThemeId ||
          draft.fontSize !== prev.fontSize ||
          JSON.stringify(draft.customTheme) !== JSON.stringify(prev.customTheme) ||
          JSON.stringify(draft.customText) !== JSON.stringify(prev.customText) ||
          JSON.stringify(draft.squirrelThemeOverrides) !==
            JSON.stringify(prev.squirrelThemeOverrides) ||
          JSON.stringify(draft.customSquirrelThemes) !==
            JSON.stringify(prev.customSquirrelThemes) ||
          JSON.stringify(draft.randomBg) !== JSON.stringify(prev.randomBg);

        const next: AppSettings = themeChanged
          ? { ...draft, themeVaultUpdatedAt: now }
          : draft;
        settingsRef.current = next;
        if (isAdminRef.current || isCloudOwnerRef.current) {
          ownerDataUpdatedAtRef.current = touchOwnerSyncTimestamp(now);
        }

        if (themeChanged) {
          // Immediately lock theme in localStorage micro-vault, IndexedDB, and server permanent store
          if (settingsSaveTimerRef.current !== null) {
            window.clearTimeout(settingsSaveTimerRef.current);
            settingsSaveTimerRef.current = null;
          }
          writeThemeVault(next, now);
          void dbService.saveSettings(next).then(() => broadcastSyncSignal('settings'));
          void syncPermanentProgressToServer(entertainmentRef.current, {
            themeSettings: next,
            explicitTheme: true,
            useKeepalive: true,
          });
        } else {
          if (settingsSaveTimerRef.current !== null) {
            window.clearTimeout(settingsSaveTimerRef.current);
          }
          settingsSaveTimerRef.current = window.setTimeout(() => {
            settingsSaveTimerRef.current = null;
            void dbService.saveSettings(next).then(() => broadcastSyncSignal('settings'));
          }, 350);
        }
        return next;
      });
      return true;
    },
    [requireAdmin, syncPermanentProgressToServer]
  );

  useEffect(() => {
    bakeryAudio.setAmbientHorror(Boolean(settings.ambientHorrorAudioEnabled));
  }, [settings.ambientHorrorAudioEnabled]);

  useEffect(() => {
    bakeryAudio.setChristmasBellEnabled(settings.christmasBellEnabled !== false);
  }, [settings.christmasBellEnabled]);

  const getExportPayload = useCallback(
    (): ExportPayload => ({
      exportVersion: '1.2.0',
      createdAt: Date.now(),
      characters: charactersRef.current,
      musicTracks: entertainmentRef.current.musicTracks,
      deletedPresetTrackIds: entertainmentRef.current.deletedPresetTrackIds || [],
      deletedTrackIds: entertainmentRef.current.deletedTrackIds || [],
      favoriteTrackIds: entertainmentRef.current.favoriteTrackIds || [],
      collections: collectionsRef.current,
      tags: tagsRef.current,
      pastryCategories: pastryCategoriesStateRef.current.categories,
      deletedPastryCategoryIds: pastryCategoriesStateRef.current.deletedIds,
      worlds: worldsRef.current,
      templates: templatesRef.current,
      settings: settingsRef.current,
      entertainment: entertainmentRef.current,
      deviceUserAccounts: userAccountStoreRef.current,
      localModules: readLocalModulesSnapshot(),
    }),
    []
  );

  const exportBackupJson = useCallback(
    (mode: 'full' | 'chars-music' = 'full') => {
      const fullPayload = getExportPayload();
      if (mode === 'chars-music') {
        const lightPayload: Partial<ExportPayload> = {
          exportVersion: '1.2.0',
          createdAt: Date.now(),
          characters: fullPayload.characters,
          musicTracks: fullPayload.entertainment?.musicTracks || fullPayload.musicTracks || [],
          deletedPresetTrackIds: fullPayload.entertainment?.deletedPresetTrackIds || [],
          deletedTrackIds: fullPayload.entertainment?.deletedTrackIds || [],
          favoriteTrackIds: fullPayload.entertainment?.favoriteTrackIds || [],
        };
        downloadJsonFile('tiem-banh-giac-mo-char-nhac-backup.json', lightPayload);
        pushToast(
          `Đã xuất file JSON (${lightPayload.characters?.length || 0} nhân vật & ${lightPayload.musicTracks?.length || 0} bài hát)! ♡`,
          'sparkle'
        );
        return;
      }
      downloadJsonFile('tiem-banh-giac-mo-backup.json', fullPayload);
      pushToast(
        `Đã xuất toàn bộ dữ liệu (${fullPayload.characters.length} nhân vật & ${fullPayload.entertainment?.musicTracks?.length || 0} bài hát) ra file .json! ♡`,
        'sparkle'
      );
    },
    [getExportPayload, pushToast]
  );

  const applyBackupObjectImmediate = useCallback(
    (
      rawPayload: Partial<ExportPayload> & {
        character?: Character;
        tracks?: MusicTrack[];
      },
      conflictMode: 'overwrite' | 'duplicate' | 'skip' = 'overwrite'
    ): { importedCount: number; importedTracks: number } => {
      let importedCount = 0;
      let importedTracks = 0;

      const incomingCharList: Character[] = Array.isArray(rawPayload.characters)
        ? rawPayload.characters
        : rawPayload.character && rawPayload.character.name
          ? [rawPayload.character]
          : [];

      if (incomingCharList.length > 0) {
        const nextDeletedIds = deletedCharacterIdsRef.current.filter(
          (id) => !incomingCharList.some((c) => c && c.id === id)
        );
        if (nextDeletedIds.length !== deletedCharacterIdsRef.current.length) {
          deletedCharacterIdsRef.current = nextDeletedIds;
          setDeletedCharacterIds(nextDeletedIds);
          void dbService.saveDeletedCharacterIds(nextDeletedIds);
        }

        const map = new Map(charactersRef.current.map((c) => [c.id, c]));
        incomingCharList.forEach((incoming) => {
          if (!incoming || typeof incoming !== 'object' || !incoming.name) return;
          const cleanId =
            typeof incoming.id === 'string' && incoming.id.trim()
              ? incoming.id.trim()
              : `char-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const normalizedChar: Character = { ...incoming, id: cleanId };
          const exists = map.has(cleanId);
          if (!exists) {
            map.set(cleanId, normalizedChar);
            importedCount++;
          } else if (conflictMode === 'overwrite') {
            map.set(cleanId, normalizedChar);
            importedCount++;
          } else if (conflictMode === 'duplicate') {
            const dupId = `char-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            map.set(dupId, {
              ...normalizedChar,
              id: dupId,
              name: `${normalizedChar.name} — Bản sao`,
            });
            importedCount++;
          }
        });
        const nextChars = Array.from(map.values());
        charactersRef.current = nextChars;
        setCharacters(nextChars);
        void dbService.saveCharacters(nextChars);
      }

      if (Array.isArray(rawPayload.collections)) {
        const restoredIds = new Set(rawPayload.collections.map((c) => c.id));
        const nextDeletedCols = deletedCollectionIdsRef.current.filter(
          (id) => !restoredIds.has(id)
        );
        deletedCollectionIdsRef.current = nextDeletedCols;
        setDeletedCollectionIds(nextDeletedCols);
        void dbService.saveDeletedCollectionIds(nextDeletedCols);

        collectionsRef.current = rawPayload.collections;
        setCollections(rawPayload.collections);
        void dbService.saveCollections(rawPayload.collections);
      }
      if (Array.isArray(rawPayload.worlds)) {
        worldsRef.current = rawPayload.worlds;
        setWorlds(rawPayload.worlds);
        void dbService.saveWorlds(rawPayload.worlds);
      }
      if (Array.isArray(rawPayload.tags)) {
        const restoredTagKeys = new Set(
          rawPayload.tags
            .map((t) => (t && typeof t.name === 'string' ? t.name.trim().toLowerCase() : ''))
            .filter(Boolean)
        );
        const nextDeletedTagNames = deletedTagNamesRef.current.filter(
          (n) => !restoredTagKeys.has(n)
        );
        deletedTagNamesRef.current = nextDeletedTagNames;
        setDeletedTagNames(nextDeletedTagNames);
        const cleanTags = mergeAndDedupeTags(rawPayload.tags, nextDeletedTagNames);
        tagsRef.current = cleanTags;
        setTags(cleanTags);
        writeTagsVault(cleanTags, nextDeletedTagNames);
        void dbService.saveDeletedTagNames(nextDeletedTagNames);
        void dbService.saveTags(cleanTags);
      }
      if (Array.isArray(rawPayload.pastryCategories)) {
        const nextPastry = normalizePastryCategoriesState({
          categories: rawPayload.pastryCategories,
          deletedIds: Array.isArray(rawPayload.deletedPastryCategoryIds)
            ? rawPayload.deletedPastryCategoryIds
            : [],
          updatedAt: Date.now(),
        });
        pastryCategoriesStateRef.current = nextPastry;
        setPastryCategoriesState(nextPastry);
        writePastryCategoriesState(nextPastry);
      }
      if (Array.isArray(rawPayload.templates)) {
        setTemplates(rawPayload.templates);
        void dbService.saveTemplates(rawPayload.templates);
      }
      if (rawPayload.settings && typeof rawPayload.settings === 'object') {
        settingsRef.current = rawPayload.settings;
        setSettings(rawPayload.settings);
        writeThemeVault(rawPayload.settings, rawPayload.settings.themeVaultUpdatedAt || Date.now());
        void dbService.saveSettings(rawPayload.settings);
      }
      if (
        rawPayload.deviceUserAccounts &&
        Array.isArray(rawPayload.deviceUserAccounts.accounts)
      ) {
        const mergedAccounts = mergeDeviceAccountStores(
          userAccountStoreRef.current,
          rawPayload.deviceUserAccounts,
          true
        );
        userAccountStoreRef.current = mergedAccounts;
        setUserAccountStore(mergedAccounts);
        void dbService.saveDeviceUserAccounts(mergedAccounts);
      }
      if (rawPayload.localModules && typeof rawPayload.localModules === 'object') {
        applyMergedLocalModules(rawPayload.localModules, true);
      }

      const incomingMusicRaw = Array.isArray(rawPayload.entertainment?.musicTracks)
        ? rawPayload.entertainment!.musicTracks
        : Array.isArray(rawPayload.musicTracks)
          ? rawPayload.musicTracks
          : Array.isArray(rawPayload.tracks)
            ? rawPayload.tracks
            : null;

      if (
        (rawPayload.entertainment && typeof rawPayload.entertainment === 'object') ||
        incomingMusicRaw
      ) {
        const currentEnt = entertainmentRef.current;
        const rawEntPatch: Partial<EntertainmentState> = {
          ...(rawPayload.entertainment && typeof rawPayload.entertainment === 'object'
            ? rawPayload.entertainment
            : currentEnt),
        };
        if (incomingMusicRaw) {
          const validIncomingTracks = incomingMusicRaw.filter(
            (t): t is MusicTrack =>
              Boolean(t && typeof t === 'object' && typeof t.id === 'string' && typeof t.title === 'string')
          );
          const mergedTrackMap = new Map<string, MusicTrack>();
          if (conflictMode === 'overwrite') {
            validIncomingTracks.forEach((t) => mergedTrackMap.set(t.id.trim(), { ...t, id: t.id.trim() }));
            currentEnt.musicTracks.forEach((t) => {
              if (!mergedTrackMap.has(t.id) && conflictMode !== 'overwrite') {
                mergedTrackMap.set(t.id, t);
              }
            });
            // Keep any existing tracks not explicitly listed in deletedTrackIds unless backup explicitly deleted them
            const incomingIds = new Set(validIncomingTracks.map((t) => t.id.trim()));
            const explicitDeleted = new Set([
              ...(rawPayload.deletedPresetTrackIds || rawPayload.entertainment?.deletedPresetTrackIds || []),
              ...(rawPayload.deletedTrackIds || rawPayload.entertainment?.deletedTrackIds || []),
            ]);
            for (const existing of currentEnt.musicTracks) {
              if (!incomingIds.has(existing.id) && !explicitDeleted.has(existing.id)) {
                mergedTrackMap.set(existing.id, existing);
              }
            }
            rawEntPatch.musicTracks = Array.from(mergedTrackMap.values());
          } else {
            currentEnt.musicTracks.forEach((t) => mergedTrackMap.set(t.id, t));
            validIncomingTracks.forEach((t) => {
              const id = t.id.trim();
              if (!mergedTrackMap.has(id)) {
                mergedTrackMap.set(id, { ...t, id });
              }
            });
            rawEntPatch.musicTracks = Array.from(mergedTrackMap.values());
          }
          importedTracks = validIncomingTracks.length;
          const importedTrackIds = new Set(validIncomingTracks.map((t) => t.id.trim()));
          rawEntPatch.deletedPresetTrackIds = (
            rawPayload.deletedPresetTrackIds ??
            rawPayload.entertainment?.deletedPresetTrackIds ??
            currentEnt.deletedPresetTrackIds ??
            []
          ).filter((id) => !importedTrackIds.has(id));
          rawEntPatch.deletedTrackIds = (
            rawPayload.deletedTrackIds ??
            rawPayload.entertainment?.deletedTrackIds ??
            currentEnt.deletedTrackIds ??
            []
          ).filter((id) => !importedTrackIds.has(id));
          if (Array.isArray(rawPayload.favoriteTrackIds)) {
            rawEntPatch.favoriteTrackIds = Array.from(
              new Set([...(currentEnt.favoriteTrackIds || []), ...rawPayload.favoriteTrackIds])
            );
          }
        }

        // Preserve restored currencies against one-time guest currency wipe
        rawEntPatch.guestCurrenciesZeroedV2 = true;
        try {
          window.localStorage.setItem('tbgm_guest_currencies_reset_v2', 'done');
        } catch {
          // ignore
        }

        const normalizedEnt = normalizeEntertainmentState(rawEntPatch, {
          fallbackOwnedFrames: currentEnt.ownedAvatarFrames,
          fallbackEquippedFrameId: currentEnt.equippedAvatarFrameId,
          extraCheckedDaysByMonth: currentEnt.checkedDaysByMonth,
          extraCheckInStreak: currentEnt.checkInStreak,
        });
        entertainmentRef.current = normalizedEnt;
        setEntertainment(normalizedEnt);
        writePermanentProgressVault(normalizedEnt);
        writeMusicVault(
          normalizedEnt.musicTracks,
          normalizedEnt.deletedPresetTrackIds || [],
          normalizedEnt.deletedTrackIds || []
        );
        writePromptsVault(normalizedEnt.prompts || [], normalizedEnt.deletedPromptIds || []);
        void dbService.saveEntertainment(normalizedEnt);

        if (normalizedEnt.musicTracks.length > 0) {
          setCurrentTrackId((prevId) =>
            prevId && normalizedEnt.musicTracks.some((t) => t.id === prevId)
              ? prevId
              : normalizedEnt.musicTracks[0].id
          );
        }

        if (isCloudOwnerRef.current && incomingMusicRaw) {
          void pushMusicToCloud(
            normalizedEnt.musicTracks,
            normalizedEnt.deletedPresetTrackIds || [],
            normalizedEnt.deletedTrackIds || []
          );
        }
        if (isAdminRef.current && hasExpressBackendRef.current) {
          void syncPermanentProgressToServer(normalizedEnt, { useKeepalive: true });
          void syncPromptsToServer(
            normalizedEnt.prompts || [],
            normalizedEnt.deletedPromptIds || [],
            true
          );
          if (incomingMusicRaw) {
            void syncMissingMusicToServer(
              normalizedEnt.musicTracks,
              normalizedEnt.deletedPresetTrackIds || [],
              normalizedEnt.deletedTrackIds || []
            );
          }
        }
      }

      if (isAdminRef.current) {
        if (incomingCharList.length > 0) {
          void publishCatalogNowRef.current({
            characters: charactersRef.current,
            deletedCharacterIds: deletedCharacterIdsRef.current,
          });
        }
        ownerDataUpdatedAtRef.current = touchOwnerSyncTimestamp();
        if (hasExpressBackendRef.current) {
          void pushOwnerFullSync({ useKeepalive: true });
        }
      }

      return { importedCount, importedTracks };
    },
    [pushOwnerFullSync, syncMissingMusicToServer, syncPermanentProgressToServer, syncPromptsToServer]
  );

  const createBackupSnapshot = useCallback(() => {
    if (!requireAdmin('tạo bản sao lưu')) return null;
    const payload = getExportPayload();
    const snap: BackupSnapshot = {
      id: `bak-${Date.now()}`,
      createdAt: Date.now(),
      characterCount: charactersRef.current.length,
      sizeBytes: dbService.estimateBytes(payload),
      data: payload,
    };
    setBackups((prev) => {
      const next = [snap, ...prev].slice(0, 10);
      void dbService.saveBackups(next);
      return next;
    });
    pushToast('Đã sao lưu toàn bộ Tiệm Bánh vào Kho Bảo Quản! ♡', 'sparkle');
    return snap;
  }, [requireAdmin, getExportPayload, pushToast]);

  const restoreFromPayload = useCallback(
    (payload: Partial<ExportPayload>, conflictMode: 'overwrite' | 'duplicate' | 'skip') => {
      if (!requireAdmin('khôi phục dữ liệu')) return { importedCount: 0 };
      const { importedCount, importedTracks } = applyBackupObjectImmediate(payload, conflictMode);
      const trackNote = importedTracks > 0 ? ` và ${importedTracks} bài hát` : '';
      pushToast(`Đã khôi phục dữ liệu thành công (${importedCount} nhân vật${trackNote})! ♡`, 'sparkle');
      return { importedCount };
    },
    [requireAdmin, applyBackupObjectImmediate, pushToast]
  );

  const importBackupJson = useCallback(
    (
      raw: unknown,
      options?: { conflictMode?: 'overwrite' | 'duplicate' | 'skip' }
    ): { ok: boolean; importedChars: number; importedTracks: number; summary: string } => {
      if (!raw || typeof raw !== 'object') {
        pushToast('Tệp JSON không đúng định dạng Tiệm Bánh Giấc Mơ.', 'error');
        return { ok: false, importedChars: 0, importedTracks: 0, summary: 'Định dạng không hợp lệ' };
      }
      const parsed = raw as Partial<ExportPayload> & {
        character?: Character;
        tracks?: MusicTrack[];
      };
      const hasChars = Array.isArray(parsed.characters) || Boolean(parsed.character?.name);
      const hasMusic =
        Array.isArray(parsed.musicTracks) ||
        Array.isArray(parsed.tracks) ||
        Array.isArray(parsed.entertainment?.musicTracks);
      const hasEnt = Boolean(parsed.entertainment && typeof parsed.entertainment === 'object');

      if (!hasChars && !hasMusic && !hasEnt) {
        pushToast('Không tìm thấy nhân vật hay danh sách nhạc trong tệp JSON này.', 'error');
        return { ok: false, importedChars: 0, importedTracks: 0, summary: 'Không có dữ liệu phù hợp' };
      }

      const conflictMode = options?.conflictMode || 'overwrite';
      const { importedCount, importedTracks } = applyBackupObjectImmediate(parsed, conflictMode);
      const parts: string[] = [];
      if (importedCount > 0) parts.push(`${importedCount} nhân vật`);
      if (importedTracks > 0) parts.push(`${importedTracks} bài hát`);
      if (parts.length === 0 && hasEnt) parts.push('tiến độ & số dư');
      const summary = parts.join(' & ') || 'dữ liệu';
      pushToast(`Đã khôi phục ngay ${summary} từ file Backup JSON! ✨`, 'sparkle');
      return { ok: true, importedChars: importedCount, importedTracks, summary };
    },
    [applyBackupObjectImmediate, pushToast]
  );

  const clearAllData = useCallback(async () => {
    if (!requireAdmin('xóa toàn bộ dữ liệu tiệm')) return false;
    setCharacters(DEFAULT_DEMO_CHARACTERS);
    setChats([]);
    await dbService.saveCharacters(DEFAULT_DEMO_CHARACTERS);
    await dbService.saveChats([]);
    pushToast('Đã đặt lại dữ liệu về trạng thái ban đầu.', 'info');
    return true;
  }, [requireAdmin, pushToast]);

  // ============================================================================
  // Entertainment, Spirits & Music
  // ============================================================================
  const updateEntertainment = useCallback(
    (updater: (prev: EntertainmentState) => EntertainmentState) => {
      setEntertainment((prev) => {
        const updatedRaw = updater(prev);
        if (updatedRaw === prev) return prev;

        // Ultra-fast O(1) path for passive 5-second quest rotation (only dailyQuests / dailyQuestsDate changed)
        const isQuestRotationOnly =
          updatedRaw.exp === prev.exp &&
          updatedRaw.inventory === prev.inventory &&
          updatedRaw.checkedDaysByMonth === prev.checkedDaysByMonth &&
          updatedRaw.checkedDays === prev.checkedDays &&
          updatedRaw.ownedAvatarFrames === prev.ownedAvatarFrames &&
          updatedRaw.equippedAvatarFrameId === prev.equippedAvatarFrameId &&
          updatedRaw.ownedPokemonIds === prev.ownedPokemonIds &&
          updatedRaw.spirits === prev.spirits &&
          updatedRaw.coins === prev.coins &&
          updatedRaw.dreamBalances === prev.dreamBalances &&
          updatedRaw.candyBalances === prev.candyBalances &&
          updatedRaw.starBalances === prev.starBalances &&
          updatedRaw.claimedLevelRewards === prev.claimedLevelRewards &&
          updatedRaw.farmPlots === prev.farmPlots &&
          updatedRaw.dailyQuests !== prev.dailyQuests;

        if (isQuestRotationOnly) {
          entertainmentRef.current = updatedRaw;
          if (entSaveTimerRef.current) {
            window.clearTimeout(entSaveTimerRef.current);
          }
          entSaveTimerRef.current = window.setTimeout(() => {
            entSaveTimerRef.current = null;
            const latest = entertainmentRef.current;
            if (pendingPermanentProgressRef.current) {
              writePermanentProgressVault(latest, {
                explicitEquip: pendingPermanentProgressRef.current.explicitEquip,
              });
            }
            void dbService
              .saveEntertainment(latest)
              .then(() => broadcastSyncSignal('entertainment'));
          }, 2800);
          return updatedRaw;
        }

        const evaluated = evaluateMemoryBadges(updatedRaw);
        if (evaluated.newlyUnlocked.length > 0) {
          pendingMemoryBadgeToastsRef.current.push(...evaluated.newlyUnlocked);
        }

        // Fast reference check for ownedAvatarFrames
        const safeOwnedFrames =
          updatedRaw.ownedAvatarFrames === prev.ownedAvatarFrames && prev.ownedAvatarFrames
            ? prev.ownedAvatarFrames
            : Array.from(
                new Set([
                  ...(prev.ownedAvatarFrames || []),
                  ...(updatedRaw.ownedAvatarFrames || []),
                ])
              );

        // Fast reference check for check-in calendar
        const checkInRefsIdentical =
          updatedRaw.checkedDaysByMonth === prev.checkedDaysByMonth &&
          updatedRaw.checkedDays === prev.checkedDays &&
          updatedRaw.checkInMonth === prev.checkInMonth &&
          updatedRaw.checkInStreak === prev.checkInStreak &&
          prev.checkedDaysByMonth !== undefined;

        let activeMonthKey = updatedRaw.checkInMonth || prev.checkInMonth || '';
        let safeCurrentCheckedDays = updatedRaw.checkedDays || [];
        let mergedCheckedByMonth: Record<string, number[]> = prev.checkedDaysByMonth || {};
        let safeCheckInStreak = Math.max(prev.checkInStreak || 0, updatedRaw.checkInStreak || 0);
        let checkInChanged = false;

        if (checkInRefsIdentical) {
          if (!activeMonthKey) {
            const nowForMonth = new Date();
            activeMonthKey = getCheckInMonthKey(
              nowForMonth.getFullYear(),
              nowForMonth.getMonth() + 1
            );
          }
          safeCurrentCheckedDays =
            mergedCheckedByMonth[activeMonthKey] || updatedRaw.checkedDays || [];
        } else {
          const prevCheckedByMonth: Record<string, number[]> = {
            ...(prev.checkedDaysByMonth || {}),
          };
          if (
            prev.checkInMonth &&
            Array.isArray(prev.checkedDays) &&
            prev.checkedDays.length > 0
          ) {
            prevCheckedByMonth[prev.checkInMonth] = Array.from(
              new Set([...(prevCheckedByMonth[prev.checkInMonth] || []), ...prev.checkedDays])
            ).sort((a, b) => a - b);
          }
          const updatedCheckedByMonth: Record<string, number[]> = {
            ...(updatedRaw.checkedDaysByMonth || {}),
          };
          if (
            updatedRaw.checkInMonth &&
            Array.isArray(updatedRaw.checkedDays) &&
            updatedRaw.checkedDays.length > 0
          ) {
            updatedCheckedByMonth[updatedRaw.checkInMonth] = Array.from(
              new Set([
                ...(updatedCheckedByMonth[updatedRaw.checkInMonth] || []),
                ...updatedRaw.checkedDays,
              ])
            ).sort((a, b) => a - b);
          }
          mergedCheckedByMonth = {};
          const allCheckedKeys = new Set([
            ...Object.keys(prevCheckedByMonth),
            ...Object.keys(updatedCheckedByMonth),
          ]);
          for (const mKey of allCheckedKeys) {
            mergedCheckedByMonth[mKey] = Array.from(
              new Set([
                ...(prevCheckedByMonth[mKey] || []),
                ...(updatedCheckedByMonth[mKey] || []),
              ])
            ).sort((a, b) => a - b);
          }
          const totalCheckedCount = Object.values(mergedCheckedByMonth).reduce(
            (sum, arr) => sum + arr.length,
            0
          );
          safeCheckInStreak = Math.max(
            totalCheckedCount,
            prev.checkInStreak || 0,
            updatedRaw.checkInStreak || 0
          );
          const nowForMonth = new Date();
          const realMonthKey = getCheckInMonthKey(
            nowForMonth.getFullYear(),
            nowForMonth.getMonth() + 1
          );
          activeMonthKey = updatedRaw.checkInMonth || prev.checkInMonth || realMonthKey;
          safeCurrentCheckedDays =
            mergedCheckedByMonth[activeMonthKey] || updatedRaw.checkedDays || [];
          checkInChanged =
            prev.checkInStreak !== safeCheckInStreak ||
            JSON.stringify(prevCheckedByMonth) !== JSON.stringify(mergedCheckedByMonth);
        }

        // Protect EXP & Level monotonically so EXP grinding never rolls back and every EXP gain is at least 350-400 EXP
        const prevExpVal = Math.max(43350, prev.exp || 0);
        const rawUpdatedExp = updatedRaw.exp || 0;
        const normalizedUpdatedExp =
          rawUpdatedExp > prevExpVal && rawUpdatedExp - prevExpVal < 350
            ? prevExpVal + rollFeatureGrindExp(rawUpdatedExp - prevExpVal)
            : rawUpdatedExp;
        const safeExp = Math.max(prevExpVal, normalizedUpdatedExp);
        const safeLevel =
          safeExp === prev.exp && prev.level ? prev.level : getLevelFromExp(safeExp);

        const safeClaimedLevelRewards =
          updatedRaw.claimedLevelRewards === prev.claimedLevelRewards &&
          prev.claimedLevelRewards &&
          safeLevel === prev.level
            ? prev.claimedLevelRewards
            : Array.from(
                new Set([
                  ...(prev.claimedLevelRewards || []),
                  ...(updatedRaw.claimedLevelRewards || []),
                ])
              )
                .filter((lvl) => Number.isInteger(lvl) && lvl >= 1 && lvl <= safeLevel)
                .sort((a, b) => a - b);

        let cleanNextInventory = prev.inventory || [];
        let inventoryChanged = false;
        if (updatedRaw.inventory !== prev.inventory) {
          const prevCleanInventory = (prev.inventory || []).filter(
            (i) => i && typeof i.id === 'string' && (i.quantity || 0) > 0
          );
          cleanNextInventory = (updatedRaw.inventory || []).filter(
            (i) => i && typeof i.id === 'string' && (i.quantity || 0) > 0
          );
          inventoryChanged =
            prevCleanInventory.length !== cleanNextInventory.length ||
            prevCleanInventory.some(
              (item, idx) =>
                item.id !== cleanNextInventory[idx].id ||
                item.quantity !== cleanNextInventory[idx].quantity
            );
        }
        const nextInventoryUpdatedAt = inventoryChanged
          ? Math.max(Date.now(), (prev.inventoryUpdatedAt || 0) + 1)
          : Math.max(prev.inventoryUpdatedAt || 0, updatedRaw.inventoryUpdatedAt || 0);

        const next: EntertainmentState =
          evaluated.newlyUnlocked.length > 0
            ? {
                ...updatedRaw,
                inventory: cleanNextInventory,
                inventoryUpdatedAt: nextInventoryUpdatedAt,
                exp: safeExp,
                level: safeLevel,
                claimedLevelRewards: safeClaimedLevelRewards,
                ownedAvatarFrames: safeOwnedFrames,
                checkInMonth: activeMonthKey,
                checkedDays: safeCurrentCheckedDays,
                checkedDaysByMonth: mergedCheckedByMonth,
                checkInStreak: safeCheckInStreak,
                memoryBadges: evaluated.nextMemoryBadges,
                badges: evaluated.nextBadges,
              }
            : {
                ...updatedRaw,
                inventory: cleanNextInventory,
                inventoryUpdatedAt: nextInventoryUpdatedAt,
                exp: safeExp,
                level: safeLevel,
                claimedLevelRewards: safeClaimedLevelRewards,
                ownedAvatarFrames: safeOwnedFrames,
                checkInMonth: activeMonthKey,
                checkedDays: safeCurrentCheckedDays,
                checkedDaysByMonth: mergedCheckedByMonth,
                checkInStreak: safeCheckInStreak,
                memoryBadges:
                  updatedRaw.memoryBadges || evaluated.nextMemoryBadges,
              };

        const framesChanged =
          prev.ownedAvatarFrames !== next.ownedAvatarFrames &&
          (prev.ownedAvatarFrames || []).join('|') !==
            (next.ownedAvatarFrames || []).join('|');
        const equipChanged =
          (prev.equippedAvatarFrameId || null) !== (next.equippedAvatarFrameId || null);
        const expChanged =
          (prev.exp || 0) !== next.exp ||
          (prev.claimedLevelRewards || []).length !== (next.claimedLevelRewards || []).length;

        entertainmentRef.current = next;
        if (isAdminRef.current || isCloudOwnerRef.current) {
          ownerDataUpdatedAtRef.current = touchOwnerSyncTimestamp();
        }
        const isPermanentChange = framesChanged || equipChanged || checkInChanged || expChanged;
        if (isPermanentChange) {
          pendingPermanentProgressRef.current = {
            explicitEquip: Boolean(pendingPermanentProgressRef.current?.explicitEquip || equipChanged),
            syncServer: true,
          };
          pendingPermanentSyncTriggerRef.current = {
            explicitEquip: Boolean(
              pendingPermanentSyncTriggerRef.current?.explicitEquip || equipChanged
            ),
          };
        }

        // Coalesce IndexedDB + localStorage writes to avoid synchronous main-thread jank on rapid taps;
        // flushed immediately on pagehide / beforeunload / visibilitychange hidden so zero progress is ever lost.
        if (entSaveTimerRef.current) {
          window.clearTimeout(entSaveTimerRef.current);
        }
        const localDebounceMs = isPermanentChange || inventoryChanged ? 220 : 500;
        entSaveTimerRef.current = window.setTimeout(() => {
          entSaveTimerRef.current = null;
          const latest = entertainmentRef.current;
          if (pendingPermanentProgressRef.current) {
            writePermanentProgressVault(latest, {
              explicitEquip: pendingPermanentProgressRef.current.explicitEquip,
            });
          }
          void dbService
            .saveEntertainment(latest)
            .then(() => broadcastSyncSignal('entertainment'));
        }, localDebounceMs);

        if (inventoryChanged && isAdminRef.current && dbHydratedRef.current) {
          if (ownerFullSyncTimerRef.current) {
            window.clearTimeout(ownerFullSyncTimerRef.current);
          }
          ownerFullSyncTimerRef.current = window.setTimeout(() => {
            ownerFullSyncTimerRef.current = null;
            void pushOwnerFullSync({ useKeepalive: true });
          }, 1200);
        }
        return next;
      });
    },
    [pushOwnerFullSync]
  );

  // Flush post-commit permanent progress sync & newly unlocked memory badge toasts safely after React commits state
  useEffect(() => {
    const syncTrigger = pendingPermanentSyncTriggerRef.current;
    if (syncTrigger) {
      pendingPermanentSyncTriggerRef.current = null;
      writePermanentProgressVault(entertainment, {
        explicitEquip: syncTrigger.explicitEquip,
      });
      if (permanentProgressSyncTimerRef.current !== null) {
        window.clearTimeout(permanentProgressSyncTimerRef.current);
      }
      permanentProgressSyncTimerRef.current = window.setTimeout(() => {
        permanentProgressSyncTimerRef.current = null;
        const pendingPerm = pendingPermanentProgressRef.current;
        pendingPermanentProgressRef.current = null;
        if (pendingPerm?.syncServer) {
          void syncPermanentProgressToServer(entertainmentRef.current, {
            explicitEquip: pendingPerm.explicitEquip,
            useKeepalive: true,
          });
        }
      }, 900);
    }

    if (pendingMemoryBadgeToastsRef.current.length > 0) {
      const badgeList = pendingMemoryBadgeToastsRef.current.splice(0);
      window.setTimeout(() => {
        if (badgeList.length === 1) {
          const b = badgeList[0];
          pushToast(
            `🏅 Mở khóa Huy hiệu Kỷ niệm mới: ${b.emoji} ${b.title}!`,
            'sparkle'
          );
        } else if (badgeList.length > 1) {
          pushToast(
            `🏅 Tự động trao ${badgeList.length} Huy hiệu Kỷ niệm mới (${badgeList
              .slice(0, 2)
              .map((b) => `${b.emoji} ${b.title}`)
              .join(', ')}${badgeList.length > 2 ? '...' : ''})!`,
            'sparkle'
          );
        }
      }, 80);
    }
  }, [entertainment, pushToast, syncPermanentProgressToServer]);

  const savePromptItem = useCallback(
    (prompt: PromptItem): boolean => {
      if (!requireAdmin('quản lý kho lệnh')) return false;
      const now = Date.now();
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      const prevEnt = entertainmentRef.current;
      const list = prevEnt.prompts || [];
      const existing = list.find((p) => p.id === prompt.id);
      let rawNext: PromptItem[];
      if (existing) {
        const merged: PromptItem = {
          ...existing,
          ...prompt,
          createdAt: existing.createdAt ?? prompt.createdAt ?? now,
          updatedAt: now,
          orderIndex:
            existing.category === prompt.category
              ? existing.orderIndex ?? prompt.orderIndex
              : undefined,
          useCount: prompt.useCount ?? existing.useCount ?? 0,
        };
        rawNext = list.map((p) => (p.id === prompt.id ? merged : p));
      } else {
        const sameCatMax = list
          .filter((p) => p.category === prompt.category)
          .reduce((m, p) => Math.max(m, p.orderIndex || 0), 0);
        const created: PromptItem = {
          ...prompt,
          createdAt: prompt.createdAt ?? now,
          updatedAt: now,
          orderIndex: prompt.orderIndex ?? sameCatMax + 1,
          useCount: prompt.useCount ?? 0,
        };
        rawNext = [...list, created];
      }
      const nextPrompts = normalizeLockedPrompts(rawNext);
      const nextDeletedIds = (prevEnt.deletedPromptIds || []).filter((id) => id !== prompt.id);
      const nextEnt: EntertainmentState = {
        ...prevEnt,
        prompts: nextPrompts,
        deletedPromptIds: nextDeletedIds,
        starBalances: mergeStarDrops(prevEnt.starBalances, starReward.drops),
      };

      entertainmentRef.current = nextEnt;
      updateEntertainment(() => nextEnt);
      writePromptsVault(nextPrompts, nextDeletedIds);
      void dbService.saveEntertainment(nextEnt);
      void syncPromptsToServer(nextPrompts, nextDeletedIds, true);
      pushToast(`Đã lưu vĩnh viễn lệnh "${prompt.title}" vào kho! (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      return true;
    },
    [requireAdmin, updateEntertainment, syncPromptsToServer, pushToast]
  );

  const incrementPromptUseCount = useCallback(
    (id: string) => {
      updateEntertainment((prev) => ({
        ...prev,
        prompts: (prev.prompts || []).map((p) =>
          p.id === id ? { ...p, useCount: (p.useCount || 0) + 1 } : p
        ),
      }));
    },
    [updateEntertainment]
  );

  const renamePromptFolder = useCallback(
    (
      category: 'important' | 'entertainment',
      oldName: string,
      newName: string
    ): boolean => {
      if (!requireAdmin('đổi tên thư mục lệnh')) return false;
      const cleanNew = newName.trim();
      if (!cleanNew) return false;
      const now = Date.now();
      const prevEnt = entertainmentRef.current;
      const nextPrompts = normalizeLockedPrompts(
        (prevEnt.prompts || []).map((p) =>
          p.category === category && p.folderName === oldName
            ? { ...p, folderName: cleanNew, updatedAt: now }
            : p
        )
      );
      const nextDeletedIds = prevEnt.deletedPromptIds || [];
      const nextEnt: EntertainmentState = {
        ...prevEnt,
        prompts: nextPrompts,
      };
      entertainmentRef.current = nextEnt;
      updateEntertainment(() => nextEnt);
      writePromptsVault(nextPrompts, nextDeletedIds);
      void dbService.saveEntertainment(nextEnt);
      void syncPromptsToServer(nextPrompts, nextDeletedIds, true);
      pushToast(`Đã đổi tên thư mục thành "${cleanNew}"! ♡`, 'sparkle');
      return true;
    },
    [requireAdmin, updateEntertainment, syncPromptsToServer, pushToast]
  );

  const deletePromptItem = useCallback(
    (id: string): boolean => {
      if (!requireAdmin('xóa lệnh trong kho')) return false;
      const prevEnt = entertainmentRef.current;
      const nextPrompts = normalizeLockedPrompts(
        (prevEnt.prompts || []).filter((p) => p.id !== id)
      );
      const nextDeletedIds = sanitizeIdList([...(prevEnt.deletedPromptIds || []), id], 1000);
      const nextEnt: EntertainmentState = {
        ...prevEnt,
        prompts: nextPrompts,
        deletedPromptIds: nextDeletedIds,
      };
      entertainmentRef.current = nextEnt;
      updateEntertainment(() => nextEnt);
      writePromptsVault(nextPrompts, nextDeletedIds);
      void dbService.saveEntertainment(nextEnt);
      void syncPromptsToServer(nextPrompts, nextDeletedIds, true);
      pushToast('Đã xóa lệnh khỏi kho lưu trữ.', 'info');
      return true;
    },
    [requireAdmin, updateEntertainment, syncPromptsToServer, pushToast]
  );

  const saveCustomCharImage = useCallback(
    (img: CustomCharImage): boolean => {
      if (!requireAdmin('quản lý kho ảnh nhân vật')) return false;
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      const prevEnt = entertainmentRef.current;
      const list = prevEnt.customCharacterImages || [];
      const exists = list.some((item) => item.id === img.id);
      const nextImages = exists
        ? list.map((item) => (item.id === img.id ? img : item))
        : [img, ...list];
      const nextDeletedImgs = (prevEnt.deletedCustomImageIds || []).filter((id) => id !== img.id);
      const nextEnt: EntertainmentState = {
        ...prevEnt,
        customCharacterImages: nextImages,
        deletedCustomImageIds: nextDeletedImgs,
        starBalances: mergeStarDrops(prevEnt.starBalances, starReward.drops),
      };
      entertainmentRef.current = nextEnt;
      updateEntertainment(() => nextEnt);
      void dbService.saveEntertainment(nextEnt);
      publishCatalogNow({
        customCharacterImages: nextImages,
        deletedCustomImageIds: nextDeletedImgs,
        useKeepalive: true,
      });
      pushToast(`Đã lưu ảnh "${img.title}" vào kho! (+${starReward.totalCount} Star ⭐) 🖼️`, 'sparkle');
      return true;
    },
    [requireAdmin, updateEntertainment, publishCatalogNow, pushToast]
  );

  const deleteCustomCharImage = useCallback(
    (id: string): boolean => {
      if (!requireAdmin('xóa ảnh trong kho')) return false;
      const prevEnt = entertainmentRef.current;
      const nextImages = (prevEnt.customCharacterImages || []).filter((item) => item.id !== id);
      const nextDeletedImgs = sanitizeIdList([...(prevEnt.deletedCustomImageIds || []), id], 1000);
      const nextEnt: EntertainmentState = {
        ...prevEnt,
        customCharacterImages: nextImages,
        deletedCustomImageIds: nextDeletedImgs,
      };
      entertainmentRef.current = nextEnt;
      updateEntertainment(() => nextEnt);
      void dbService.saveEntertainment(nextEnt);
      publishCatalogNow({
        customCharacterImages: nextImages,
        deletedCustomImageIds: nextDeletedImgs,
        useKeepalive: true,
      });
      pushToast('Đã xóa ảnh khỏi kho lưu trữ.', 'info');
      return true;
    },
    [requireAdmin, updateEntertainment, publishCatalogNow, pushToast]
  );

  const rewardActivity = useCallback(
    ({
      locationId,
      exp,
      item,
      spiritExp = 0,
      badge,
      toastText,
    }: {
      locationId: string;
      coins: number;
      exp: number;
      item?: Omit<InventoryItem, 'quantity'>;
      spiritExp?: number;
      badge?: string;
      toastText?: string;
    }): { dreamTotal: number; candyTotal: number; starTotal: number; expGained: number } => {
      const gainedExp = rollFeatureGrindExp(exp);
      const dreamRoll = rollRandomDreamRewards();
      const candyTotal = rollQuestCandyCount();
      const candyReward = rollRandomCandyRewards(candyTotal);
      const starTotal = rollQuestStarCount();
      const starReward = rollRandomStarRewards(starTotal);

      let newlyCompletedQuestTitle: string | null = null;
      updateEntertainment((prev) => {
        const nextExp = prev.exp + gainedExp;
        const nextLevel = getLevelFromExp(nextExp);

        const nextInv = [...prev.inventory];
        if (item) {
          const existingIdx = nextInv.findIndex((i) => i.id === item.id);
          if (existingIdx >= 0) {
            nextInv[existingIdx] = { ...nextInv[existingIdx], quantity: nextInv[existingIdx].quantity + 1 };
          } else {
            nextInv.unshift({ ...item, quantity: 1 });
          }
        }

        const todayKey = getLocalDateKey();
        const isNewDayForQuests = Boolean(prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey);
        const baseQuests = isNewDayForQuests ? createFreshDailyQuests() : prev.dailyQuests;

        const nextQuests = baseQuests.map((q) => {
          if (
            q.locationId === locationId ||
            ((q.locationId === 'bach-khoa-pokemon' ||
              q.locationId === 'pokemon-world' ||
              q.locationId === 'kho-pokeball-pokemon' ||
              q.locationId === 'so-tay-pokemon') &&
              (locationId === 'bach-khoa-pokemon' ||
                locationId === 'pokemon-world' ||
                locationId === 'kho-pokeball-pokemon' ||
                locationId === 'so-tay-pokemon' ||
                locationId.startsWith('hoang-da-'))) ||
            (q.id === 'dq-2' &&
              ['rung-nam-than-tien', 'khu-rung-keo-deo', 'thac-nuoc-sua-dau', 'ho-uoc-nguyen'].includes(
                locationId
              )) ||
            (q.id === 'dq-4' &&
              ['hoc-vien-linh-thu', 'vuong-quoc-linh-thu', 'cong-vien-linh-thu', 'vuon-thu-cung'].includes(
                locationId
              )) ||
            (q.id === 'dq-5' && ['trang-trai', 'ho-cau-ca'].includes(locationId))
          ) {
            const nextProgress = Math.min(q.target, q.progress + 1);
            if (!q.claimed && q.progress < q.target && nextProgress >= q.target && !newlyCompletedQuestTitle) {
              newlyCompletedQuestTitle = q.title;
            }
            return { ...q, progress: nextProgress, isNew: false };
          }
          return q;
        });

        const nextSpirits =
          spiritExp > 0
            ? prev.spirits.map((sp) => {
                if (sp.id !== prev.activeSpiritId) return sp;
                const totalExp = sp.exp + spiritExp;
                const levelUps = Math.floor(totalExp / 100);
                const newLevel = sp.level + levelUps;
                return {
                  ...sp,
                  level: newLevel,
                  exp: totalExp % 100,
                  evolutionStage: newLevel >= 10 ? 3 : newLevel >= 5 ? 2 : 1,
                };
              })
            : prev.spirits;

        const nextBadges =
          badge && !prev.badges.includes(badge) ? [...prev.badges, badge] : prev.badges;

        const nextDreamBalances = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          dreamRoll.drops
        );
        const nextCandyBalances = mergeCandyDrops(
          prev.candyBalances,
          prev.secondaryHeartCoins,
          candyReward.drops
        );
        const nextStarBalances = mergeStarDrops(prev.starBalances, starReward.drops);

        return {
          ...prev,
          coins: nextDreamBalances.A,
          konpeitoS: nextDreamBalances.S,
          konpeitoSPlus: nextDreamBalances['S+'],
          dreamBalances: nextDreamBalances,
          secondaryHeartCoins: nextCandyBalances.F,
          candyBalances: nextCandyBalances,
          starBalances: nextStarBalances,
          exp: nextExp,
          level: nextLevel,
          inventory: nextInv,
          dailyQuests: nextQuests,
          dailyQuestsDate: todayKey,
          spirits: nextSpirits,
          badges: nextBadges,
          activityStats: {
            ...prev.activityStats,
            [locationId]: (prev.activityStats[locationId] || 0) + 1,
          },
        };
      });

      if (newlyCompletedQuestTitle) {
        triggerSealMagicEffect(newlyCompletedQuestTitle);
        triggerCandyFireworksConfetti({ variant: 'mission' });
        bakeryAudio.playBakeryBell('mission');
      } else {
        bakeryAudio.playChime(1046.5);
      }
      pushToast(
        toastText
          ? `${toastText} (+${dreamRoll.totalCount} Dream 🍬 · +${candyTotal} Candy · +${starTotal} Star ⭐ · +${gainedExp} EXP)`
          : `Nhận +${dreamRoll.totalCount} Dream 🍬 · +${candyTotal} Candy · +${starTotal} Star ⭐ & +${gainedExp} EXP${item ? ` + ${item.emoji} ${item.name}` : ''}! ✨`,
        'sparkle'
      );
      return { dreamTotal: dreamRoll.totalCount, candyTotal, starTotal, expGained: gainedExp };
    },
    [updateEntertainment, pushToast]
  );

  const claimMonthlyCheckIn = useCallback(
    (day: number, monthKey?: string) => {
      const now = new Date();
      const curYear = now.getFullYear();
      const curMonth = now.getMonth() + 1;
      const currentMonthKey = getCheckInMonthKey(curYear, curMonth);
      const targetMonthKey = monthKey || currentMonthKey;

      const match = /^(\d{4})-(\d{2})$/.exec(targetMonthKey);
      const targetYear = match ? Number(match[1]) : curYear;
      const targetMonth = match ? Number(match[2]) : curMonth;
      const safeMonthKey = getCheckInMonthKey(targetYear, targetMonth);

      if (!isCheckInDateUnlocked(targetYear, targetMonth, day, now)) {
        pushToast(
          `Ngày ${String(day).padStart(2, '0')}/${String(targetMonth).padStart(2, '0')} chưa đến! Đến 00:00 đúng ngày mới mở khóa điểm danh nhé 🔒`,
          'info'
        );
        return false;
      }

      const lockKey = `${safeMonthKey}-${day}`;
      if (pendingCheckInKeysRef.current.has(lockKey)) {
        return false;
      }

      const curEnt = entertainmentRef.current;
      const curMonthDays = Array.from(
        new Set([
          ...(curEnt.checkedDaysByMonth?.[safeMonthKey] || []),
          ...(curEnt.checkInMonth === safeMonthKey ? curEnt.checkedDays || [] : []),
        ])
      );

      if (curMonthDays.includes(day)) {
        pushToast(
          `Bạn đã điểm danh ngày ${String(day).padStart(2, '0')}/${String(targetMonth).padStart(2, '0')} rồi nhé!`,
          'info'
        );
        return false;
      }

      pendingCheckInKeysRef.current.add(lockKey);
      window.setTimeout(() => {
        pendingCheckInKeysRef.current.delete(lockKey);
      }, 1500);

      const monthRewards = getMonthlyRewardsForMonth(targetYear, targetMonth);
      const reward = monthRewards[day - 1] || monthRewards[0];
      const boxMeta = getCheckInRewardBoxMeta(reward, monthRewards.length);
      const dreamRoll = rollRandomDreamRewards();
      const candyTotal = rollQuestCandyCount();
      const candyReward = rollRandomCandyRewards(candyTotal);
      const starTotal = rollQuestStarCount();
      const starReward = rollRandomStarRewards(starTotal);

      updateEntertainment((prev) => {
        const baseByMonth: Record<string, number[]> = { ...(prev.checkedDaysByMonth || {}) };
        if (prev.checkInMonth && Array.isArray(prev.checkedDays) && prev.checkedDays.length > 0) {
          baseByMonth[prev.checkInMonth] = Array.from(
            new Set([...(baseByMonth[prev.checkInMonth] || []), ...prev.checkedDays])
          ).sort((a, b) => a - b);
        }
        const prevMonthDays = baseByMonth[safeMonthKey] || [];
        if (prevMonthDays.includes(day)) {
          return prev;
        }
        const nextMonthDays = Array.from(new Set([...prevMonthDays, day])).sort((a, b) => a - b);
        const nextCheckedDaysByMonth: Record<string, number[]> = {
          ...baseByMonth,
          [safeMonthKey]: nextMonthDays,
        };
        const nextCurrentDays = nextCheckedDaysByMonth[currentMonthKey] || [];
        const totalAllChecked = Object.values(nextCheckedDaysByMonth).reduce(
          (sum, arr) => sum + arr.length,
          0
        );

        const nextInv = [...prev.inventory];
        const existingBox = findMatchingCheckInBoxInInventory(nextInv, boxMeta);
        if (existingBox) {
          const idx = nextInv.findIndex((i) => i.id === existingBox.id);
          if (idx >= 0) {
            nextInv[idx] = { ...nextInv[idx], quantity: nextInv[idx].quantity + 1 };
          }
        } else {
          nextInv.unshift({
            id: boxMeta.id,
            name: boxMeta.name,
            emoji: boxMeta.emoji,
            category: 'magic',
            quantity: 1,
            description: boxMeta.description,
            rarity: boxMeta.rarity,
          });
        }
        const nextDreamBalances = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          dreamRoll.drops
        );
        const nextCandyBalances = mergeCandyDrops(
          prev.candyBalances,
          prev.secondaryHeartCoins,
          candyReward.drops
        );
        const nextStarBalances = mergeStarDrops(prev.starBalances, starReward.drops);

        const checkInExp = rollFeatureGrindExp();
        const nextExp = prev.exp + checkInExp;
        return {
          ...prev,
          coins: nextDreamBalances.A,
          konpeitoS: nextDreamBalances.S,
          konpeitoSPlus: nextDreamBalances['S+'],
          dreamBalances: nextDreamBalances,
          secondaryHeartCoins: nextCandyBalances.F,
          candyBalances: nextCandyBalances,
          starBalances: nextStarBalances,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          checkInMonth: currentMonthKey,
          checkedDays: nextCurrentDays,
          checkedDaysByMonth: nextCheckedDaysByMonth,
          checkInStreak: Math.max(totalAllChecked, prev.checkInStreak || 0),
          inventory: nextInv,
        };
      });

      bakeryAudio.playChime(1174.66);
      pushToast(
        `Điểm danh ${String(day).padStart(2, '0')}/${String(targetMonth).padStart(2, '0')}/${targetYear} thành công! +${dreamRoll.totalCount} Dream 🍬 · +${candyTotal} Candy · +${starTotal} Star ⭐ · +350~400 EXP & 1 × ${boxMeta.name} 🎁`,
        'sparkle'
      );
      return true;
    },
    [updateEntertainment, pushToast]
  );

  const claimAllUnlockedCheckIns = useCallback((): number => {
    const nowMs = Date.now();
    if (nowMs < pendingFullCheckInLockUntilRef.current) {
      return 0;
    }

    const now = new Date(nowMs);
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;
    const currentMonthKey = getCheckInMonthKey(curYear, curMonth);
    const curEnt = entertainmentRef.current;

    const baseByMonth: Record<string, number[]> = { ...(curEnt.checkedDaysByMonth || {}) };
    if (curEnt.checkInMonth && Array.isArray(curEnt.checkedDays) && curEnt.checkedDays.length > 0) {
      baseByMonth[curEnt.checkInMonth] = Array.from(
        new Set([...(baseByMonth[curEnt.checkInMonth] || []), ...curEnt.checkedDays])
      ).sort((a, b) => a - b);
    }

    type PendingCheckInEntry = {
      month: number;
      monthKey: string;
      day: number;
      reward: ReturnType<typeof getMonthlyRewardsForMonth>[number];
      daysInMonth: number;
    };

    const pendingEntries: PendingCheckInEntry[] = [];
    for (let m = 1; m <= curMonth; m += 1) {
      const mKey = getCheckInMonthKey(curYear, m);
      const daysInMonth = getDaysInMonth(curYear, m);
      const monthRewards = getMonthlyRewardsForMonth(curYear, m);
      const claimedSet = new Set(baseByMonth[mKey] || []);
      for (let d = 1; d <= daysInMonth; d += 1) {
        if (!claimedSet.has(d) && isCheckInDateUnlocked(curYear, m, d, now)) {
          pendingEntries.push({
            month: m,
            monthKey: mKey,
            day: d,
            reward: monthRewards[d - 1] || monthRewards[0],
            daysInMonth,
          });
        }
      }
    }

    if (pendingEntries.length === 0) {
      pushToast('Toàn bộ các ngày & tháng đã qua đều đã được điểm danh đầy đủ rồi nhé! ✓', 'info');
      return 0;
    }

    pendingFullCheckInLockUntilRef.current = nowMs + 1500;

    let totalDream = 0;
    let totalCandy = 0;
    let totalStar = 0;
    for (let i = 0; i < pendingEntries.length; i += 1) {
      totalDream += 350 + Math.floor(Math.random() * 151);
      totalCandy += rollQuestCandyCount();
      totalStar += rollQuestStarCount();
    }

    const dreamDrops = rollDreamDropsBatch(totalDream);
    const candyReward = rollRandomCandyRewards(totalCandy);
    const starReward = rollRandomStarRewards(totalStar);
    const claimedDaysCount = pendingEntries.length;
    const touchedMonthsCount = new Set(pendingEntries.map((e) => e.month)).size;
    let totalExp = 0;
    for (let i = 0; i < claimedDaysCount; i += 1) {
      totalExp += rollFeatureGrindExp();
    }

    updateEntertainment((prev) => {
      const prevMap: Record<string, number[]> = { ...(prev.checkedDaysByMonth || {}) };
      if (prev.checkInMonth && Array.isArray(prev.checkedDays) && prev.checkedDays.length > 0) {
        prevMap[prev.checkInMonth] = Array.from(
          new Set([...(prevMap[prev.checkInMonth] || []), ...prev.checkedDays])
        ).sort((a, b) => a - b);
      }
      const nextCheckedDaysByMonth: Record<string, number[]> = { ...prevMap };
      const addBoxMap = new Map<string, InventoryItem>();

      let actuallyClaimed = 0;
      for (const entry of pendingEntries) {
        const existingArr = nextCheckedDaysByMonth[entry.monthKey] || [];
        if (existingArr.includes(entry.day)) continue;
        actuallyClaimed += 1;
        nextCheckedDaysByMonth[entry.monthKey] = [...existingArr, entry.day];

        const boxMeta = getCheckInRewardBoxMeta(entry.reward, entry.daysInMonth);
        const prevBox = addBoxMap.get(boxMeta.id);
        if (prevBox) {
          prevBox.quantity += 1;
        } else {
          addBoxMap.set(boxMeta.id, {
            id: boxMeta.id,
            name: boxMeta.name,
            emoji: boxMeta.emoji,
            category: 'magic',
            quantity: 1,
            description: boxMeta.description,
            rarity: boxMeta.rarity,
          });
        }
      }

      if (actuallyClaimed === 0) return prev;

      for (const mKey of Object.keys(nextCheckedDaysByMonth)) {
        nextCheckedDaysByMonth[mKey] = Array.from(new Set(nextCheckedDaysByMonth[mKey])).sort(
          (a, b) => a - b
        );
      }

      const nextCurrentDays = nextCheckedDaysByMonth[currentMonthKey] || [];
      const totalAllChecked = Object.values(nextCheckedDaysByMonth).reduce(
        (sum, arr) => sum + arr.length,
        0
      );

      const nextInv = [...prev.inventory];
      for (const boxEntry of addBoxMap.values()) {
        const matched = findMatchingCheckInBoxInInventory(nextInv, boxEntry);
        if (matched) {
          const idx = nextInv.findIndex((i) => i.id === matched.id);
          if (idx >= 0) {
            nextInv[idx] = {
              ...nextInv[idx],
              quantity: nextInv[idx].quantity + boxEntry.quantity,
            };
          }
        } else {
          nextInv.unshift(boxEntry);
        }
      }

      const nextDreamBalances = mergeDreamDrops(
        prev.dreamBalances,
        prev.coins,
        prev.konpeitoS,
        prev.konpeitoSPlus,
        dreamDrops
      );
      const nextCandyBalances = mergeCandyDrops(
        prev.candyBalances,
        prev.secondaryHeartCoins,
        candyReward.drops
      );
      const nextStarBalances = mergeStarDrops(prev.starBalances, starReward.drops);
      const nextExp = prev.exp + totalExp;

      return {
        ...prev,
        coins: nextDreamBalances.A,
        konpeitoS: nextDreamBalances.S,
        konpeitoSPlus: nextDreamBalances['S+'],
        dreamBalances: nextDreamBalances,
        secondaryHeartCoins: nextCandyBalances.F,
        candyBalances: nextCandyBalances,
        starBalances: nextStarBalances,
        exp: nextExp,
        level: getLevelFromExp(nextExp),
        checkInMonth: currentMonthKey,
        checkedDays: nextCurrentDays,
        checkedDaysByMonth: nextCheckedDaysByMonth,
        checkInStreak: Math.max(totalAllChecked, prev.checkInStreak || 0),
        inventory: nextInv,
      };
    });

    bakeryAudio.playChime(1174.66);
    window.setTimeout(() => bakeryAudio.playChime(1567.98), 90);
    triggerSweetMissionEffect({
      questTitle: `Điểm danh Full ${claimedDaysCount} ngày (${touchedMonthsCount} tháng đã qua)!`,
      dreamTotal: totalDream,
      candyTotal: totalCandy,
      starTotal: totalStar,
      rewardExp: totalExp,
      celebrationType: 'gift',
    });
    pushToast(
      `🎁 Đã điểm danh Full vĩnh viễn ${claimedDaysCount} ngày qua ${touchedMonthsCount} tháng! +${totalDream.toLocaleString('vi-VN')} Dream · +${totalCandy.toLocaleString('vi-VN')} Candy · +${totalStar.toLocaleString('vi-VN')} Star · +${totalExp.toLocaleString('vi-VN')} EXP · +${claimedDaysCount} Hộp Quà!`,
      'sparkle'
    );
    return claimedDaysCount;
  }, [updateEntertainment, pushToast]);

  const openGiftBox = useCallback(
    (itemId: string, count = 1): GiftBoxOpenResult | null => {
      const curEnt = entertainmentRef.current;
      const targetItem = curEnt.inventory.find((i) => i.id === itemId);
      if (!targetItem || targetItem.quantity <= 0 || !isOpenableGiftBox(targetItem)) {
        pushToast('Hộp quà này đã được mở hết hoặc không còn trong túi đồ!', 'info');
        return null;
      }

      const safeCount = Math.max(1, Math.min(targetItem.quantity, Math.floor(count)));
      const result = rollGiftBoxOpening(targetItem, safeCount, curEnt.ownedPokemonIds || []);

      updateEntertainment((prev) => {
        const nextInv = [...prev.inventory];
        const boxIdx = nextInv.findIndex((i) => i.id === itemId);
        if (boxIdx < 0 || nextInv[boxIdx].quantity <= 0) return prev;

        const remaining = nextInv[boxIdx].quantity - safeCount;
        if (remaining > 0) {
          nextInv[boxIdx] = { ...nextInv[boxIdx], quantity: remaining };
        } else {
          nextInv.splice(boxIdx, 1);
        }

        for (const dropped of result.items) {
          const existingIdx = nextInv.findIndex((i) => i.id === dropped.id);
          if (existingIdx >= 0) {
            nextInv[existingIdx] = {
              ...nextInv[existingIdx],
              quantity: nextInv[existingIdx].quantity + dropped.quantity,
            };
          } else {
            nextInv.unshift({
              id: dropped.id,
              name: dropped.name,
              emoji: dropped.emoji,
              category: dropped.category,
              quantity: dropped.quantity,
              description: dropped.description,
              rarity: dropped.rarity,
            });
          }
        }

        const nextDreamBalances = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          result.dreamDrops
        );
        const nextCandyBalances = mergeCandyDrops(
          prev.candyBalances,
          prev.secondaryHeartCoins,
          result.candyDrops
        );
        const nextStarBalances = mergeStarDrops(prev.starBalances, result.starDrops);
        const nextExp = prev.exp + result.expGained;

        const nextOwnedPokemonIds =
          result.unlockedPokemons.length > 0
            ? Array.from(
                new Set([
                  ...(prev.ownedPokemonIds || []),
                  ...result.unlockedPokemons.map((p) => p.id),
                ])
              )
            : prev.ownedPokemonIds;

        const historyEntry: GiftBoxOpenHistoryEntry = {
          id: `gbh-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          boxId: result.boxId,
          boxName: result.boxName,
          boxEmoji: result.boxEmoji,
          boxRarity: result.boxRarity,
          openedCount: result.openedCount,
          dreamTotal: result.dreamTotal,
          candyTotal: result.candyTotal,
          starTotal: result.starTotal,
          expGained: result.expGained,
          itemNames: result.items.map((it) => `${it.emoji} ${it.name}${it.quantity > 1 ? ` ×${it.quantity}` : ''}`),
          pokemonNames: result.unlockedPokemons.map((p) => `⚡ ${p.name}`),
          openedAt: result.openedAt,
        };

        const nextHistory = [historyEntry, ...(prev.giftBoxHistory || [])].slice(0, 50);

        return {
          ...prev,
          coins: nextDreamBalances.A,
          konpeitoS: nextDreamBalances.S,
          konpeitoSPlus: nextDreamBalances['S+'],
          dreamBalances: nextDreamBalances,
          secondaryHeartCoins: nextCandyBalances.F,
          candyBalances: nextCandyBalances,
          starBalances: nextStarBalances,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          inventory: nextInv,
          ownedPokemonIds: nextOwnedPokemonIds,
          giftBoxHistory: nextHistory,
        };
      });

      bakeryAudio.playChime(1318.51);
      triggerSweetMissionEffect({
        questTitle: `Mở ×${safeCount} ${result.boxName}`,
        dreamTotal: result.dreamTotal,
        candyTotal: result.candyTotal,
        starTotal: result.starTotal,
        rewardExp: result.expGained,
        celebrationType: 'gift',
        extraColors: [
          curEnt.konpeitoTierColors?.UR || '#c026d3',
          curEnt.konpeitoTierColors?.SSS || '#f59e0b',
          curEnt.konpeitoTierColors?.S || '#ff1e8a',
          curEnt.candyTierColors?.['S+'] || '#f9a8d4',
          curEnt.starTierColors?.F || '#f472b6',
        ],
      });
      pushToast(
        `Mở ×${safeCount} ${result.boxName} thành công! +${result.dreamTotal.toLocaleString('vi-VN')} Dream · +${result.candyTotal.toLocaleString('vi-VN')} Candy · +${result.starTotal.toLocaleString('vi-VN')} Star · +${result.expGained} EXP 🎁`,
        'sparkle'
      );
      return result;
    },
    [updateEntertainment, pushToast]
  );

  const currentLuckyGiftAccountKey = activeUserAccount?.id || 'guest';

  const hasUnclaimedDailyLuckyGift = useMemo(() => {
    const todayKey = getLocalDateKey();
    const map = entertainment.luckyGiftClaimedAccountDates || {};
    return map[currentLuckyGiftAccountKey] !== todayKey;
  }, [
    entertainment.luckyGiftClaimedAccountDates,
    entertainment.dailyQuestsDate,
    currentLuckyGiftAccountKey,
  ]);

  const claimDailyLuckyGift = useCallback(
    (boxIndex = 0): LuckyGiftDropResult | null => {
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const accountKey = userAccountStoreRef.current.activeAccountId || 'guest';
      const activeAcc =
        userAccountStoreRef.current.accounts.find((a) => a.id === accountKey) || null;
      const curEnt = entertainmentRef.current;

      if (curEnt.luckyGiftClaimedAccountDates?.[accountKey] === todayKey) {
        pushToast('Bạn đã nhận quà Tiệm Quà May Mắn hôm nay rồi, hẹn 00:00 ngày mai nhé! 🎁', 'info');
        return null;
      }

      const result = generateDailyLuckyGiftDrop({
        boxIndex,
        accountName: activeAcc?.displayName,
        now,
      });

      updateEntertainment((prev) => {
        if (prev.luckyGiftClaimedAccountDates?.[accountKey] === todayKey) {
          return prev;
        }

        const nextInv = [...(prev.inventory || [])];
        if (result.rewardType === 'magic_item' && result.magicItem) {
          const item = result.magicItem;
          const fullName = `${item.code} ${item.name}`;
          const existingIdx = nextInv.findIndex((i) => i.id === item.id);
          if (existingIdx >= 0) {
            nextInv[existingIdx] = {
              ...nextInv[existingIdx],
              quantity: nextInv[existingIdx].quantity + 1,
            };
          } else {
            nextInv.unshift({
              id: item.id,
              name: fullName,
              emoji: '🪄',
              category: 'magic',
              quantity: 1,
              description: item.magicEffect,
              rarity: item.rarity,
            });
          }
        }

        const nextDreamBalances =
          result.dreamDrops && result.dreamTotal > 0
            ? mergeDreamDrops(
                prev.dreamBalances,
                prev.coins,
                prev.konpeitoS,
                prev.konpeitoSPlus,
                result.dreamDrops
              )
            : null;
        const nextCandyBalances =
          result.candyDrops && result.candyTotal > 0
            ? mergeCandyDrops(
                prev.candyBalances,
                prev.secondaryHeartCoins,
                result.candyDrops
              )
            : null;
        const nextStarBalances =
          result.starDrops && result.starTotal > 0
            ? mergeStarDrops(prev.starBalances, result.starDrops)
            : null;

        const nextExp = prev.exp + result.expGained;

        const summary =
          result.rewardType === 'magic_item' && result.magicItem
            ? `1 × ${result.magicItem.code} ${result.magicItem.name}`
            : result.rewardType === 'star'
              ? `+${result.starTotal.toLocaleString('vi-VN')} Star`
              : result.rewardType === 'candy'
                ? `+${result.candyTotal.toLocaleString('vi-VN')} Candy`
                : `+${result.dreamTotal.toLocaleString('vi-VN')} Dream`;

        const historyEntry: LuckyGiftHistoryEntry = {
          id: result.id,
          rewardType: result.rewardType,
          title: result.title,
          summary,
          rarity: result.rarity,
          boxName: result.boxName,
          claimedDate: result.claimedDate,
          claimedAt: result.claimedAt,
          accountName: result.accountName,
        };

        return {
          ...prev,
          ...(nextDreamBalances
            ? {
                coins: nextDreamBalances.A,
                konpeitoS: nextDreamBalances.S,
                konpeitoSPlus: nextDreamBalances['S+'],
                dreamBalances: nextDreamBalances,
              }
            : {}),
          ...(nextCandyBalances
            ? {
                secondaryHeartCoins: nextCandyBalances.F,
                candyBalances: nextCandyBalances,
              }
            : {}),
          ...(nextStarBalances ? { starBalances: nextStarBalances } : {}),
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          inventory: nextInv,
          luckyGiftDate: todayKey,
          luckyGiftClaimedAccountDates: {
            ...(prev.luckyGiftClaimedAccountDates || {}),
            [accountKey]: todayKey,
          },
          luckyGiftLastReward: result,
          luckyGiftHistory: [historyEntry, ...(prev.luckyGiftHistory || [])].slice(0, 30),
        };
      });

      const isRare = result.rewardType === 'magic_item' || result.rewardType === 'star';
      void bakeryAudio.unlock();
      bakeryAudio.playLuckyBoxRevealChime(isRare);
      triggerSparkleMagicBurst({
        intensity: isRare ? 'grand' : 'normal',
        label: result.title,
      });
      triggerCandyFireworksConfetti({
        variant: 'gift',
        extraEmojis: isRare ? ['🪄', '💎', '🎁', '🍬', '🍭'] : ['🎁', '🍬', '🍭', '🧁'],
      });

      pushToast(
        `🎁 Tiệm Quà May Mắn: Nhận được ${result.title} (+${result.expGained} EXP) · Phép thuật lấp lánh đã khai mở ✨`,
        'sparkle'
      );
      return result;
    },
    [updateEntertainment, pushToast]
  );

  const toggleSparkleMagic = useCallback(
    (next?: boolean) => {
      updateEntertainment((prev) => {
        const current = prev.sparkleMagicEnabled !== false;
        const resolved = typeof next === 'boolean' ? next : !current;
        return {
          ...prev,
          sparkleMagicEnabled: resolved,
        };
      });
    },
    [updateEntertainment]
  );

  const castSparkleMagicBurst = useCallback(
    (origin?: { x: number; y: number }, label?: string) => {
      void bakeryAudio.unlock();
      bakeryAudio.playSparkleMagicChime();
      triggerSparkleMagicBurst({
        origin: origin || { x: 0.5, y: 0.42 },
        intensity: 'grand',
        label: label || 'Phép Thuật Lấp Lánh ✨',
      });
    },
    []
  );

  const claimDailyQuest = useCallback(
    (questId: string): boolean => {
      const curEnt = entertainmentRef.current;
      const todayKey = getLocalDateKey();
      if (curEnt.dailyQuestsDate && curEnt.dailyQuestsDate !== todayKey) {
        updateEntertainment((prev) => ({
          ...prev,
          dailyQuestsDate: todayKey,
          dailyQuests: createFreshDailyQuests(),
        }));
        pushToast('🌙 Đã sang 00:00 ngày mới! Daily Mission đã được reset!', 'info');
        return false;
      }
      const quest = curEnt.dailyQuests.find((q) => q.id === questId);
      if (!quest || quest.claimed || quest.progress < quest.target) return false;

      const isSpecial = quest.questCategory === 'holiday' || quest.questCategory === 'surprise';
      const minDream = isSpecial ? 900 : 350;
      const maxDream = isSpecial ? 1600 : 500;
      const minSub = isSpecial ? 350 : 150;
      const maxSub = isSpecial ? 550 : 200;

      const existingDrops = quest.rewardDreamDrops;
      const existingSum = existingDrops ? sumDreamDrops(existingDrops) : 0;
      const dreamRoll =
        existingDrops && existingSum >= minDream && existingSum <= maxDream
          ? {
              drops: existingDrops,
              totalCount: existingSum,
              label: DREAM_TIERS.filter((t) => (existingDrops[t] || 0) > 0)
                .map((t) => `+${existingDrops[t]} Dream ${t}`)
                .join(' · '),
            }
          : isSpecial
            ? rollSpecialQuestDreamRewards()
            : rollRandomDreamRewards();

      const candyTotal =
        typeof quest.rewardCandyCount === 'number' &&
        quest.rewardCandyCount >= minSub &&
        quest.rewardCandyCount <= maxSub
          ? quest.rewardCandyCount
          : isSpecial
            ? rollSpecialQuestCandyCount()
            : rollQuestCandyCount();
      const candyReward = rollRandomCandyRewards(candyTotal);

      const starTotal =
        typeof quest.rewardStarCount === 'number' &&
        quest.rewardStarCount >= minSub &&
        quest.rewardStarCount <= maxSub
          ? quest.rewardStarCount
          : isSpecial
            ? rollSpecialQuestStarCount()
            : rollQuestStarCount();
      const starReward = rollRandomStarRewards(starTotal);

      const questExpGained = rollFeatureGrindExp(quest.rewardExp);

      updateEntertainment((prev) => {
        const nextDreamBalances = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          dreamRoll.drops
        );
        const nextCandyBalances = mergeCandyDrops(
          prev.candyBalances,
          prev.secondaryHeartCoins,
          candyReward.drops
        );
        const nextStarBalances = mergeStarDrops(prev.starBalances, starReward.drops);
        const nextExp = prev.exp + questExpGained;
        const nextInventory = [...prev.inventory];
        if (quest.specialBonusItem) {
          const existingIdx = nextInventory.findIndex(
            (it) => it.id === quest.specialBonusItem?.id
          );
          if (existingIdx >= 0) {
            nextInventory[existingIdx] = {
              ...nextInventory[existingIdx],
              quantity: nextInventory[existingIdx].quantity + 1,
            };
          } else {
            nextInventory.unshift({ ...quest.specialBonusItem, quantity: 1 });
          }
        }
        return {
          ...prev,
          coins: nextDreamBalances.A,
          konpeitoS: nextDreamBalances.S,
          konpeitoSPlus: nextDreamBalances['S+'],
          dreamBalances: nextDreamBalances,
          secondaryHeartCoins: nextCandyBalances.F,
          candyBalances: nextCandyBalances,
          starBalances: nextStarBalances,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          inventory: nextInventory,
          dailyQuestsDate: todayKey,
          dailyQuests: prev.dailyQuests.map((q) =>
            q.id === questId ? { ...q, claimed: true, isNew: false } : q
          ),
        };
      });
      const chosenTheme = triggerSweetMissionEffect({
        questTitle: quest.title,
        dreamTotal: dreamRoll.totalCount,
        candyTotal,
        starTotal,
        rewardExp: questExpGained,
        celebrationType: 'mission',
        extraColors: [
          curEnt.konpeitoTierColors?.A || '#9333ea',
          curEnt.konpeitoTierColors?.S || '#dc2626',
          curEnt.konpeitoTierColors?.['S+'] || '#ec4899',
          curEnt.candyTierColors?.['S+'] || '#f9a8d4',
          curEnt.starTierColors?.F || '#f472b6',
        ],
      });
      bakeryAudio.playBakeryBell(isSpecial ? 'special' : 'mission');
      const notes = chosenTheme?.chimeNotes ?? [880, 1046.5, 1318.51];
      notes.forEach((freq, idx) => {
        window.setTimeout(() => bakeryAudio.playChime(freq), 260 + idx * 95);
      });
      pushToast(
        `Hoàn thành Daily Mission! +${dreamRoll.totalCount} Dream (${dreamRoll.label}), +${candyTotal} Candy (${candyReward.label}), +${starTotal} Star (${starReward.label}) & +${questExpGained} EXP 🎉`,
        'sparkle'
      );
      return true;
    },
    [updateEntertainment, pushToast]
  );

  const claimLevelReward = useCallback(
    (level: number): boolean => {
      const targetLevel = Math.floor(Number(level));
      const curEnt = entertainmentRef.current;
      const unlockedLevel = getLevelFromExp(curEnt.exp);

      // Permanently locked guard: never allow claiming any level above actual unlocked level
      if (
        !Number.isInteger(targetLevel) ||
        targetLevel < 1 ||
        targetLevel > MAX_ENTERTAINMENT_LEVEL ||
        targetLevel > unlockedLevel
      ) {
        pushToast(
          `🔒 Lv.${targetLevel} đang bị khoá vĩnh viễn! Hãy tích luỹ đủ EXP để lên cấp trước nhé.`,
          'info'
        );
        return false;
      }

      const alreadyClaimed = new Set(curEnt.claimedLevelRewards || []);
      if (alreadyClaimed.has(targetLevel)) {
        return false;
      }

      const spec = getLevelRewardSpec(targetLevel);
      const candyReward = rollRandomCandyRewards(spec.candyAmount);
      const starReward = rollRandomStarRewards(spec.starAmount);
      const claimedAt = new Date().toISOString();

      updateEntertainment((prev) => {
        const liveUnlocked = getLevelFromExp(prev.exp);
        if (targetLevel > liveUnlocked) return prev;
        const prevClaimed = prev.claimedLevelRewards || [];
        if (prevClaimed.includes(targetLevel)) return prev;

        const nextDreamBalances = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          spec.dreamBreakdown
        );
        const nextCandyBalances = mergeCandyDrops(
          prev.candyBalances,
          prev.secondaryHeartCoins,
          candyReward.drops
        );
        const nextStarBalances = mergeStarDrops(prev.starBalances, starReward.drops);
        const nextVault = [
          {
            level: targetLevel,
            rewardTitle: spec.rewardTitle,
            rewardEmoji: spec.rewardEmoji,
            rarity: spec.rarity,
            dreamAmount: spec.dreamTotal,
            candyAmount: spec.candyAmount,
            starAmount: spec.starAmount,
            claimedAt,
          },
          ...(prev.levelRewardVault || []).filter((e) => e.level !== targetLevel),
        ].sort((a, b) => b.level - a.level);

        return {
          ...prev,
          level: liveUnlocked,
          coins: nextDreamBalances.A,
          konpeitoS: nextDreamBalances.S,
          konpeitoSPlus: nextDreamBalances['S+'],
          dreamBalances: nextDreamBalances,
          secondaryHeartCoins: nextCandyBalances.F,
          candyBalances: nextCandyBalances,
          starBalances: nextStarBalances,
          claimedLevelRewards: [...prevClaimed, targetLevel].sort((a, b) => a - b),
          levelRewardVault: nextVault,
        };
      });

      bakeryAudio.playChime(1046.5);
      window.setTimeout(() => bakeryAudio.playChime(1318.51), 90);
      triggerCandyFireworksConfetti({
        variant: 'gift',
        extraEmojis: [spec.rewardEmoji, '🎁', '🍬', '🍭'],
      });
      pushToast(
        `${spec.rewardEmoji} Đã nhận & lưu kho quà Lv.${targetLevel}: ${spec.rewardTitle} (+${spec.dreamTotal.toLocaleString('vi-VN')} Dream · +${spec.candyAmount.toLocaleString('vi-VN')} Candy · +${spec.starAmount.toLocaleString('vi-VN')} Star)!`,
        'sparkle'
      );
      return true;
    },
    [updateEntertainment, pushToast]
  );

  const claimAllUnlockedLevelRewards = useCallback((): number => {
    const curEnt = entertainmentRef.current;
    const unlockedLevel = getLevelFromExp(curEnt.exp);
    const alreadyClaimed = new Set(curEnt.claimedLevelRewards || []);

    const toClaim: number[] = [];
    for (let lvl = 1; lvl <= unlockedLevel; lvl += 1) {
      if (!alreadyClaimed.has(lvl)) {
        toClaim.push(lvl);
      }
    }
    if (toClaim.length === 0) return 0;

    let addDreamA = 0;
    let addDreamS = 0;
    let addDreamSPlus = 0;
    let totalCandy = 0;
    let totalStar = 0;
    const claimedAt = new Date().toISOString();

    const newVaultEntries = toClaim.map((lvl) => {
      const spec = getLevelRewardSpec(lvl);
      addDreamA += spec.dreamBreakdown.A;
      addDreamS += spec.dreamBreakdown.S;
      addDreamSPlus += spec.dreamBreakdown['S+'];
      totalCandy += spec.candyAmount;
      totalStar += spec.starAmount;
      return {
        level: lvl,
        rewardTitle: spec.rewardTitle,
        rewardEmoji: spec.rewardEmoji,
        rarity: spec.rarity,
        dreamAmount: spec.dreamTotal,
        candyAmount: spec.candyAmount,
        starAmount: spec.starAmount,
        claimedAt,
      };
    });

    const candyReward = rollRandomCandyRewards(totalCandy);
    const starReward = rollRandomStarRewards(totalStar);
    const totalDream = addDreamA + addDreamS + addDreamSPlus;

    updateEntertainment((prev) => {
      const liveUnlocked = getLevelFromExp(prev.exp);
      const prevSet = new Set(prev.claimedLevelRewards || []);
      const validEntries = newVaultEntries.filter(
        (entry) => entry.level <= liveUnlocked && !prevSet.has(entry.level)
      );
      if (validEntries.length === 0) return prev;

      const nextDreamBalances = mergeDreamDrops(
        prev.dreamBalances,
        prev.coins,
        prev.konpeitoS,
        prev.konpeitoSPlus,
        { A: addDreamA, S: addDreamS, 'S+': addDreamSPlus }
      );
      const nextCandyBalances = mergeCandyDrops(
        prev.candyBalances,
        prev.secondaryHeartCoins,
        candyReward.drops
      );
      const nextStarBalances = mergeStarDrops(prev.starBalances, starReward.drops);
      const validLevels = new Set(validEntries.map((e) => e.level));
      const mergedClaimed = Array.from(
        new Set([...(prev.claimedLevelRewards || []), ...validLevels])
      ).sort((a, b) => a - b);
      const mergedVault = [
        ...validEntries,
        ...(prev.levelRewardVault || []).filter((e) => !validLevels.has(e.level)),
      ].sort((a, b) => b.level - a.level);

      return {
        ...prev,
        level: liveUnlocked,
        coins: nextDreamBalances.A,
        konpeitoS: nextDreamBalances.S,
        konpeitoSPlus: nextDreamBalances['S+'],
        dreamBalances: nextDreamBalances,
        secondaryHeartCoins: nextCandyBalances.F,
        candyBalances: nextCandyBalances,
        starBalances: nextStarBalances,
        claimedLevelRewards: mergedClaimed,
        levelRewardVault: mergedVault,
      };
    });

    const chosenTheme = triggerSweetMissionEffect({
      questTitle: `Nhận trọn gói ${toClaim.length} mốc cấp độ đã mở khoá!`,
      dreamTotal: totalDream,
      candyTotal: totalCandy,
      starTotal: totalStar,
      rewardExp: 0,
      celebrationType: 'gift',
    });
    const notes = chosenTheme?.chimeNotes ?? [880, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      if (idx === 0) bakeryAudio.playChime(freq);
      else window.setTimeout(() => bakeryAudio.playChime(freq), idx * 90);
    });
    pushToast(
      `🎁 Đã nhận & lưu kho toàn bộ ${toClaim.length} phần thưởng cấp độ đã mở khoá (+${totalDream.toLocaleString('vi-VN')} Dream · +${totalCandy.toLocaleString('vi-VN')} Candy · +${totalStar.toLocaleString('vi-VN')} Star)!`,
      'sparkle'
    );
    return toClaim.length;
  }, [updateEntertainment, pushToast]);

  const suggestNewDailyQuest = useCallback(
    (
      questId?: string,
      scope: 'normal' | 'special' | 'haunted' | 'pokemon' | 'fishing-farm' = 'normal'
    ): boolean => {
      const curEnt = entertainmentRef.current;
      const todayKey = getLocalDateKey();
      if (curEnt.dailyQuestsDate && curEnt.dailyQuestsDate !== todayKey) {
        updateEntertainment((prev) => ({
          ...prev,
          dailyQuestsDate: todayKey,
          dailyQuests: createFreshDailyQuests(),
        }));
        pushToast('🌙 Đã sang 00:00 ngày mới! Daily Mission đã được reset!', 'info');
        return false;
      }

      const exactTarget = questId
        ? curEnt.dailyQuests.find((q) => q.id === questId && !q.claimed)
        : undefined;
      const effectiveScope: 'normal' | 'special' | 'haunted' | 'pokemon' | 'fishing-farm' = exactTarget
        ? isSpecialEventQuest(exactTarget)
          ? 'special'
          : isHauntedQuest(exactTarget)
            ? 'haunted'
            : isPokemonQuest(exactTarget)
              ? 'pokemon'
              : isFishingFarmQuest(exactTarget)
                ? 'fishing-farm'
                : 'normal'
        : scope;

      const scopedPool = curEnt.dailyQuests.filter((q) => {
        if (effectiveScope === 'special') return isSpecialEventQuest(q);
        if (effectiveScope === 'haunted') return isHauntedQuest(q);
        if (effectiveScope === 'pokemon') return isPokemonQuest(q);
        if (effectiveScope === 'fishing-farm') return isFishingFarmQuest(q);
        return isNormalDailyQuest(q);
      });
      const candidates = scopedPool.filter((q) => !q.claimed && q.progress < q.target);
      const targetQuest =
        exactTarget ||
        candidates[Math.floor(Math.random() * candidates.length)] ||
        scopedPool.find((q) => !q.claimed);

      if (!targetQuest) {
        const allDoneMsg =
          effectiveScope === 'special'
            ? 'Tất cả nhiệm vụ lễ hội & sự kiện hôm nay đều đã hoàn thành hoặc đã nhận quà rồi! 🎊'
            : effectiveScope === 'haunted'
              ? 'Tất cả nhiệm vụ Quỷ Ám hôm nay đều đã hoàn thành hoặc đã nhận quà rồi! 👻'
              : effectiveScope === 'pokemon'
                ? 'Tất cả nhiệm vụ Pokemon hôm nay đều đã hoàn thành hoặc đã nhận quà rồi! ⚡'
                : effectiveScope === 'fishing-farm'
                  ? 'Tất cả nhiệm vụ Câu Cá & Farm hôm nay đều đã hoàn thành hoặc đã nhận quà rồi! 🎣🌾'
                  : 'Tất cả nhiệm vụ thường hôm nay đều đã hoàn thành hoặc đã nhận quà rồi! 🎉';
        pushToast(allDoneMsg, 'info');
        return false;
      }

      const nextQuest =
        effectiveScope === 'special'
          ? createRandomSpecialQuest(curEnt.dailyQuests, undefined, {
              persistentToday: !targetQuest.expiresAt,
              markAsNew: true,
            })
          : effectiveScope === 'haunted'
            ? pickRandomHauntedQuest(curEnt.dailyQuests, targetQuest.id)
            : effectiveScope === 'pokemon'
              ? pickRandomPokemonQuest(curEnt.dailyQuests, targetQuest.id)
              : effectiveScope === 'fishing-farm'
                ? pickRandomFishingFarmQuest(curEnt.dailyQuests, targetQuest.id)
                : pickRandomDailyQuestFromDb(curEnt.dailyQuests, targetQuest.id);

      updateEntertainment((prev) => ({
        ...prev,
        dailyQuestsDate: todayKey,
        dailyQuests: prev.dailyQuests.map((q) => (q.id === targetQuest.id ? nextQuest : q)),
      }));

      bakeryAudio.playChime(effectiveScope === 'special' ? 1046.5 : 880);
      const toastMsg =
        effectiveScope === 'special'
          ? `Đã gợi ý nhiệm vụ đặc biệt mới: "${nextQuest.title}" 🎊`
          : effectiveScope === 'haunted'
            ? `Đã đổi nhiệm vụ Quỷ Ám mới: "${nextQuest.title}" 👻`
            : effectiveScope === 'pokemon'
              ? `Đã đổi nhiệm vụ Pokemon mới: "${nextQuest.title}" ⚡`
              : effectiveScope === 'fishing-farm'
                ? `Đã đổi nhiệm vụ Câu Cá & Farm mới: "${nextQuest.title}" 🎣🌾`
                : `Đã gợi ý nhiệm vụ mới: "${nextQuest.title}" ✨`;
      pushToast(toastMsg, 'sparkle');
      return true;
    },
    [updateEntertainment, pushToast]
  );

  // Live 5-second random mission spawner: strictly operates on normal quests (up to 9),
  // rotating claimed or untouched (progress === 0) normal missions without ever touching
  // completed-unclaimed rewards or special/haunted/pokemon quests.
  const spawnRandomDailyQuest = useCallback((): boolean => {
    const MAX_LIVE_NORMAL_QUESTS = 9;
    const curEnt = entertainmentRef.current;
    const todayKey = getLocalDateKey();
    const isNewDay = Boolean(curEnt.dailyQuestsDate && curEnt.dailyQuestsDate !== todayKey);
    const baseList = isNewDay
      ? createFreshDailyQuests()
      : ensureSpecialEventQuests(curEnt.dailyQuests);
    const normalList = baseList.filter((q) => isNormalDailyQuest(q));

    if (normalList.length < MAX_LIVE_NORMAL_QUESTS) {
      const freshQuest = pickRandomDailyQuestFromDb(normalList);
      updateEntertainment((prev) => {
        const list =
          prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey
            ? createFreshDailyQuests()
            : ensureSpecialEventQuests(prev.dailyQuests);
        const currentNormals = list.filter((q) => isNormalDailyQuest(q));
        if (currentNormals.length >= MAX_LIVE_NORMAL_QUESTS) return prev;
        return {
          ...prev,
          dailyQuestsDate: todayKey,
          dailyQuests: [freshQuest, ...list],
        };
      });
      return true;
    }

    // Prefer replacing the oldest already-claimed normal quest first
    let replaceIndex = -1;
    for (let i = baseList.length - 1; i >= 0; i -= 1) {
      const q = baseList[i];
      if (isNormalDailyQuest(q) && q.claimed) {
        replaceIndex = i;
        break;
      }
    }
    // Otherwise replace the oldest untouched normal quest (progress === 0)
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isNormalDailyQuest(q) && !q.claimed && q.progress === 0) {
          replaceIndex = i;
          break;
        }
      }
    }
    // Fallback: replace the oldest uncompleted normal quest (protect completed-unclaimed & other tabs)
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isNormalDailyQuest(q) && !q.claimed && q.progress < q.target) {
          replaceIndex = i;
          break;
        }
      }
    }

    // All normal slots are completed and waiting to be claimed — protect them!
    if (replaceIndex < 0) {
      return false;
    }

    const replacingQuest = baseList[replaceIndex];
    const freshQuest = pickRandomDailyQuestFromDb(normalList, replacingQuest.id);
    updateEntertainment((prev) => {
      const list = prev.dailyQuests;
      const idx = list.findIndex((q) => q.id === replacingQuest.id);
      if (idx < 0) return prev;
      // Protect if user just completed it right before state update
      if (!list[idx].claimed && list[idx].progress >= list[idx].target) return prev;
      const remaining = list.filter((q) => q.id !== replacingQuest.id);
      return {
        ...prev,
        dailyQuestsDate: todayKey,
        dailyQuests: [freshQuest, ...remaining],
      };
    });
    return true;
  }, [updateEntertainment]);

  const spawnRandomHauntedQuest = useCallback((): boolean => {
    const MAX_LIVE_HAUNTED_QUESTS = 6;
    const curEnt = entertainmentRef.current;
    const todayKey = getLocalDateKey();
    const isNewDay = Boolean(curEnt.dailyQuestsDate && curEnt.dailyQuestsDate !== todayKey);
    const baseList = isNewDay
      ? createFreshDailyQuests()
      : ensureSpecialEventQuests(curEnt.dailyQuests);
    const hauntedList = baseList.filter((q) => isHauntedQuest(q));

    if (hauntedList.length < MAX_LIVE_HAUNTED_QUESTS) {
      const freshHaunted = pickRandomHauntedQuest(hauntedList);
      updateEntertainment((prev) => {
        const list =
          prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey
            ? createFreshDailyQuests()
            : ensureSpecialEventQuests(prev.dailyQuests);
        const currentHaunted = list.filter((q) => isHauntedQuest(q));
        if (currentHaunted.length >= MAX_LIVE_HAUNTED_QUESTS) return prev;
        return {
          ...prev,
          dailyQuestsDate: todayKey,
          dailyQuests: [freshHaunted, ...list],
        };
      });
      return true;
    }

    let replaceIndex = -1;
    for (let i = baseList.length - 1; i >= 0; i -= 1) {
      const q = baseList[i];
      if (isHauntedQuest(q) && q.claimed) {
        replaceIndex = i;
        break;
      }
    }
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isHauntedQuest(q) && !q.claimed && q.progress === 0) {
          replaceIndex = i;
          break;
        }
      }
    }
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isHauntedQuest(q) && !q.claimed && q.progress < q.target) {
          replaceIndex = i;
          break;
        }
      }
    }
    if (replaceIndex < 0) return false;

    const replacingQuest = baseList[replaceIndex];
    const freshHaunted = pickRandomHauntedQuest(hauntedList, replacingQuest.id);
    updateEntertainment((prev) => {
      const list = prev.dailyQuests;
      const idx = list.findIndex((q) => q.id === replacingQuest.id);
      if (idx < 0) return prev;
      if (!list[idx].claimed && list[idx].progress >= list[idx].target) return prev;
      const remaining = list.filter((q) => q.id !== replacingQuest.id);
      return {
        ...prev,
        dailyQuestsDate: todayKey,
        dailyQuests: [freshHaunted, ...remaining],
      };
    });
    return true;
  }, [updateEntertainment]);

  const spawnRandomPokemonQuest = useCallback((): boolean => {
    const MAX_LIVE_POKEMON_QUESTS = 6;
    const curEnt = entertainmentRef.current;
    const todayKey = getLocalDateKey();
    const isNewDay = Boolean(curEnt.dailyQuestsDate && curEnt.dailyQuestsDate !== todayKey);
    const baseList = isNewDay
      ? createFreshDailyQuests()
      : ensureSpecialEventQuests(curEnt.dailyQuests);
    const pokemonList = baseList.filter((q) => isPokemonQuest(q));

    if (pokemonList.length < MAX_LIVE_POKEMON_QUESTS) {
      const freshPokemon = pickRandomPokemonQuest(pokemonList);
      updateEntertainment((prev) => {
        const list =
          prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey
            ? createFreshDailyQuests()
            : ensureSpecialEventQuests(prev.dailyQuests);
        const currentPokemon = list.filter((q) => isPokemonQuest(q));
        if (currentPokemon.length >= MAX_LIVE_POKEMON_QUESTS) return prev;
        return {
          ...prev,
          dailyQuestsDate: todayKey,
          dailyQuests: [freshPokemon, ...list],
        };
      });
      return true;
    }

    let replaceIndex = -1;
    for (let i = baseList.length - 1; i >= 0; i -= 1) {
      const q = baseList[i];
      if (isPokemonQuest(q) && q.claimed) {
        replaceIndex = i;
        break;
      }
    }
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isPokemonQuest(q) && !q.claimed && q.progress === 0) {
          replaceIndex = i;
          break;
        }
      }
    }
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isPokemonQuest(q) && !q.claimed && q.progress < q.target) {
          replaceIndex = i;
          break;
        }
      }
    }
    if (replaceIndex < 0) return false;

    const replacingQuest = baseList[replaceIndex];
    const freshPokemon = pickRandomPokemonQuest(pokemonList, replacingQuest.id);
    updateEntertainment((prev) => {
      const list = prev.dailyQuests;
      const idx = list.findIndex((q) => q.id === replacingQuest.id);
      if (idx < 0) return prev;
      if (!list[idx].claimed && list[idx].progress >= list[idx].target) return prev;
      const remaining = list.filter((q) => q.id !== replacingQuest.id);
      return {
        ...prev,
        dailyQuestsDate: todayKey,
        dailyQuests: [freshPokemon, ...remaining],
      };
    });
    return true;
  }, [updateEntertainment]);

  const spawnRandomFishingFarmQuest = useCallback((): boolean => {
    const MAX_LIVE_FISHING_FARM_QUESTS = 6;
    const curEnt = entertainmentRef.current;
    const todayKey = getLocalDateKey();
    const isNewDay = Boolean(curEnt.dailyQuestsDate && curEnt.dailyQuestsDate !== todayKey);
    const baseList = isNewDay
      ? createFreshDailyQuests()
      : ensureSpecialEventQuests(curEnt.dailyQuests);
    const fishingFarmList = baseList.filter((q) => isFishingFarmQuest(q));

    if (fishingFarmList.length < MAX_LIVE_FISHING_FARM_QUESTS) {
      const freshFishingFarm = pickRandomFishingFarmQuest(fishingFarmList);
      updateEntertainment((prev) => {
        const list =
          prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey
            ? createFreshDailyQuests()
            : ensureSpecialEventQuests(prev.dailyQuests);
        const currentFishingFarm = list.filter((q) => isFishingFarmQuest(q));
        if (currentFishingFarm.length >= MAX_LIVE_FISHING_FARM_QUESTS) return prev;
        return {
          ...prev,
          dailyQuestsDate: todayKey,
          dailyQuests: [freshFishingFarm, ...list],
        };
      });
      return true;
    }

    let replaceIndex = -1;
    for (let i = baseList.length - 1; i >= 0; i -= 1) {
      const q = baseList[i];
      if (isFishingFarmQuest(q) && q.claimed) {
        replaceIndex = i;
        break;
      }
    }
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isFishingFarmQuest(q) && !q.claimed && q.progress === 0) {
          replaceIndex = i;
          break;
        }
      }
    }
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isFishingFarmQuest(q) && !q.claimed && q.progress < q.target) {
          replaceIndex = i;
          break;
        }
      }
    }
    if (replaceIndex < 0) return false;

    const replacingQuest = baseList[replaceIndex];
    const freshFishingFarm = pickRandomFishingFarmQuest(fishingFarmList, replacingQuest.id);
    updateEntertainment((prev) => {
      const list = prev.dailyQuests;
      const idx = list.findIndex((q) => q.id === replacingQuest.id);
      if (idx < 0) return prev;
      if (!list[idx].claimed && list[idx].progress >= list[idx].target) return prev;
      const remaining = list.filter((q) => q.id !== replacingQuest.id);
      return {
        ...prev,
        dailyQuestsDate: todayKey,
        dailyQuests: [freshFishingFarm, ...remaining],
      };
    });
    return true;
  }, [updateEntertainment]);

  // Live 5-second random special mission spawner: strictly operates on festival/event quests (up to 6),
  // rotating claimed or untouched (progress === 0) special missions without ever touching
  // completed-unclaimed special rewards or normal quests.
  const spawnRandomSpecialQuest = useCallback((): boolean => {
    const MAX_LIVE_SPECIAL_QUESTS = 6;
    const curEnt = entertainmentRef.current;
    const todayKey = getLocalDateKey();
    const isNewDay = Boolean(curEnt.dailyQuestsDate && curEnt.dailyQuestsDate !== todayKey);
    const baseList = isNewDay
      ? createFreshDailyQuests()
      : ensureSpecialEventQuests(curEnt.dailyQuests);
    const specialList = baseList.filter((q) => isSpecialEventQuest(q));

    if (specialList.length < MAX_LIVE_SPECIAL_QUESTS) {
      const freshSpecial = createRandomSpecialQuest(baseList, undefined, {
        persistentToday: true,
        markAsNew: true,
      });
      updateEntertainment((prev) => {
        const list =
          prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey
            ? createFreshDailyQuests()
            : ensureSpecialEventQuests(prev.dailyQuests);
        const currentSpecials = list.filter((q) => isSpecialEventQuest(q));
        if (currentSpecials.length >= MAX_LIVE_SPECIAL_QUESTS) return prev;
        return {
          ...prev,
          dailyQuestsDate: todayKey,
          dailyQuests: [freshSpecial, ...list],
        };
      });
      return true;
    }

    // Prefer replacing the oldest already-claimed special quest first
    let replaceIndex = -1;
    for (let i = baseList.length - 1; i >= 0; i -= 1) {
      const q = baseList[i];
      if (isSpecialEventQuest(q) && q.claimed) {
        replaceIndex = i;
        break;
      }
    }
    // Otherwise replace the oldest untouched special quest (progress === 0)
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isSpecialEventQuest(q) && !q.claimed && q.progress === 0) {
          replaceIndex = i;
          break;
        }
      }
    }
    // Fallback: replace the oldest uncompleted special quest (protect completed-unclaimed)
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        if (isSpecialEventQuest(q) && !q.claimed && q.progress < q.target) {
          replaceIndex = i;
          break;
        }
      }
    }

    if (replaceIndex < 0) {
      return false;
    }

    const replacingQuest = baseList[replaceIndex];
    const freshSpecial = createRandomSpecialQuest(baseList, undefined, {
      persistentToday: true,
      markAsNew: true,
    });
    updateEntertainment((prev) => {
      const list = prev.dailyQuests;
      const idx = list.findIndex((q) => q.id === replacingQuest.id);
      if (idx < 0) return prev;
      if (!list[idx].claimed && list[idx].progress >= list[idx].target) return prev;
      const remaining = list.filter((q) => q.id !== replacingQuest.id);
      return {
        ...prev,
        dailyQuestsDate: todayKey,
        dailyQuests: [freshSpecial, ...remaining],
      };
    });
    return true;
  }, [updateEntertainment]);

  const checkHourlySpecialQuestSpawn = useCallback(
    (opts?: {
      forceSpawn?: boolean;
      forcedCategory?: 'holiday' | 'surprise';
    }): DailyQuest | null => {
      const MAX_SPECIAL_QUESTS = 6;
      const forceSpawn = Boolean(opts?.forceSpawn);
      const curEnt = entertainmentRef.current;
      const now = Date.now();
      const todayKey = getLocalDateKey();
      const lastCheck = curEnt.lastSpecialQuestCheckAt || 0;

      // Only count timed 2-hour bonus events when deciding whether to roll a new hourly bonus event
      const activeTimedSpecialExists = curEnt.dailyQuests.some(
        (q) =>
          isSpecialEventQuest(q) &&
          !q.claimed &&
          Boolean(q.expiresAt) &&
          (q.expiresAt as number) > now
      );

      if (!forceSpawn) {
        // Initialize timer anchor on first visit without immediate spam
        if (!curEnt.lastSpecialQuestCheckAt) {
          updateEntertainment((prev) =>
            prev.lastSpecialQuestCheckAt ? prev : { ...prev, lastSpecialQuestCheckAt: now }
          );
          return null;
        }
        if (now - lastCheck < SPECIAL_QUEST_INTERVAL_MS) {
          return null;
        }
      }

      const rollSucceeded =
        forceSpawn || (!activeTimedSpecialExists && Math.random() < SPECIAL_QUEST_PROBABILITY);
      if (!rollSucceeded) {
        updateEntertainment((prev) => ({
          ...prev,
          lastSpecialQuestCheckAt: now,
          dailyQuests: ensureSpecialEventQuests(
            prev.dailyQuests.filter(
              (q) =>
                !(
                  isSpecialEventQuest(q) &&
                  !q.claimed &&
                  q.progress === 0 &&
                  q.expiresAt &&
                  q.expiresAt <= now
                )
            )
          ),
        }));
        return null;
      }

      const specialQuest = createRandomSpecialQuest(curEnt.dailyQuests, opts?.forcedCategory);
      updateEntertainment((prev) => {
        const isNewDay = Boolean(prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey);
        const baseList = isNewDay
          ? createFreshDailyQuests()
          : ensureSpecialEventQuests(prev.dailyQuests);
        const cleaned = baseList.filter(
          (q) =>
            !(
              isSpecialEventQuest(q) &&
              !q.claimed &&
              q.progress === 0 &&
              q.expiresAt &&
              q.expiresAt <= now
            )
        );
        // Keep normal quests intact; cap special quests at MAX_SPECIAL_QUESTS by dropping oldest claimed or untouched special quest
        let trimmed = [...cleaned];
        const currentSpecials = trimmed.filter((q) => isSpecialEventQuest(q));
        if (currentSpecials.length >= MAX_SPECIAL_QUESTS) {
          const dropTarget =
            [...currentSpecials].reverse().find((q) => q.claimed) ||
            [...currentSpecials].reverse().find((q) => !q.claimed && q.progress === 0);
          if (dropTarget) {
            trimmed = trimmed.filter((q) => q.id !== dropTarget.id);
          }
        }
        return {
          ...prev,
          dailyQuestsDate: todayKey,
          lastSpecialQuestCheckAt: now,
          lastSpecialQuestSpawnAt: now,
          dailyQuests: [specialQuest, ...trimmed],
        };
      });

      triggerSealMagicEffect(specialQuest.title);
      bakeryAudio.playBakeryBell('special');
      pushToast(
        specialQuest.questCategory === 'holiday'
          ? `🎊 Nhiệm vụ Lễ Hội vừa xuất hiện trong tab Nhiệm Vụ Đặc Biệt: "${specialQuest.specialEventName || specialQuest.title}"!`
          : `🪄 Sự kiện Bất Ngờ vừa ghé thăm tab Nhiệm Vụ Đặc Biệt: "${specialQuest.specialEventName || specialQuest.title}"!`,
        'sparkle'
      );
      return specialQuest;
    },
    [updateEntertainment, pushToast]
  );

  useEffect(() => {
    if (loading) return;
    const initTimer = window.setTimeout(() => {
      checkHourlySpecialQuestSpawn();
    }, 1800);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        checkHourlySpecialQuestSpawn();
      }
    }, 60_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
    };
  }, [loading, checkHourlySpecialQuestSpawn]);

  const markDailyQuestsSeen = useCallback(
    (questId?: string) => {
      const curEnt = entertainmentRef.current;
      const hasAnyNew = questId
        ? curEnt.dailyQuests.some((q) => q.id === questId && q.isNew)
        : curEnt.dailyQuests.some((q) => q.isNew);
      if (!hasAnyNew) return;
      updateEntertainment((prev) => ({
        ...prev,
        dailyQuests: prev.dailyQuests.map((q) =>
          !questId || q.id === questId ? { ...q, isNew: false } : q
        ),
      }));
    },
    [updateEntertainment]
  );

  const interactWithSpirit = useCallback(
    (
      spiritId: string,
      action: 'feed' | 'care' | 'train' | 'play' | 'rename' | 'favorite' | 'equip',
      payload?: string
    ) => {
      const grantsSpiritReward = ['feed', 'care', 'train', 'play'].includes(action);
      const spiritDreamRoll = grantsSpiritReward ? rollRandomDreamRewards() : null;
      const spiritCandyTotal = grantsSpiritReward ? rollQuestCandyCount() : 0;
      const spiritCandyReward = grantsSpiritReward
        ? rollRandomCandyRewards(spiritCandyTotal)
        : null;
      const spiritStarTotal = grantsSpiritReward ? rollQuestStarCount() : 0;
      const spiritStarReward = grantsSpiritReward
        ? rollRandomStarRewards(spiritStarTotal)
        : null;
      const playerExpGained = grantsSpiritReward ? rollFeatureGrindExp() : 0;

      updateEntertainment((prev) => {
        const nextSpirits = prev.spirits.map((sp) => {
          if (sp.id !== spiritId) return sp;
          if (action === 'rename' && payload?.trim()) {
            return { ...sp, name: payload.trim().slice(0, 28) };
          }
          if (action === 'favorite') {
            return { ...sp, favorite: !sp.favorite };
          }
          if (action === 'equip' && payload) {
            const has = sp.accessories.includes(payload);
            return {
              ...sp,
              accessories: has
                ? sp.accessories.filter((a) => a !== payload)
                : [...sp.accessories, payload],
            };
          }
          const expGain = action === 'train' ? 35 : action === 'feed' ? 20 : 18;
          const totalExp = sp.exp + expGain;
          const levelUps = Math.floor(totalExp / 100);
          const newLevel = sp.level + levelUps;
          const newSkills = [...sp.skills];
          if (newLevel >= 5 && !newSkills.includes('Bùng Nổ Đường Sao')) {
            newSkills.push('Bùng Nổ Đường Sao');
          }
          if (newLevel >= 10 && !newSkills.includes('Hào Quang Giấc Mơ')) {
            newSkills.push('Hào Quang Giấc Mơ');
          }
          return {
            ...sp,
            level: newLevel,
            exp: totalExp % 100,
            hunger: action === 'feed' ? Math.min(100, sp.hunger + 28) : Math.max(20, sp.hunger - 4),
            mood: Math.min(100, sp.mood + (action === 'play' || action === 'care' ? 22 : 8)),
            affection: Math.min(100, sp.affection + 8),
            evolutionStage: newLevel >= 10 ? 3 : newLevel >= 5 ? 2 : 1,
            skills: newSkills,
          };
        });
        const nextDreamBalances = spiritDreamRoll
          ? mergeDreamDrops(
              prev.dreamBalances,
              prev.coins,
              prev.konpeitoS,
              prev.konpeitoSPlus,
              spiritDreamRoll.drops
            )
          : null;
        const nextCandyBalances = spiritCandyReward
          ? mergeCandyDrops(prev.candyBalances, prev.secondaryHeartCoins, spiritCandyReward.drops)
          : prev.candyBalances;
        const nextStarBalances = spiritStarReward
          ? mergeStarDrops(prev.starBalances, spiritStarReward.drops)
          : prev.starBalances;
        const nextPlayerExp = prev.exp + playerExpGained;
        return {
          ...prev,
          spirits: nextSpirits,
          exp: nextPlayerExp,
          level: getLevelFromExp(nextPlayerExp),
          coins: nextDreamBalances ? nextDreamBalances.A : prev.coins,
          konpeitoS: nextDreamBalances ? nextDreamBalances.S : prev.konpeitoS,
          konpeitoSPlus: nextDreamBalances ? nextDreamBalances['S+'] : prev.konpeitoSPlus,
          dreamBalances: nextDreamBalances || prev.dreamBalances,
          secondaryHeartCoins: nextCandyBalances ? nextCandyBalances.F : prev.secondaryHeartCoins,
          candyBalances: nextCandyBalances,
          starBalances: nextStarBalances,
        };
      });

      const rewardSuffix =
        spiritDreamRoll && spiritCandyTotal > 0 && spiritStarTotal > 0
          ? `+${spiritDreamRoll.totalCount} Dream 🍬 · +${spiritCandyTotal} Candy · +${spiritStarTotal} Star ⭐ · +${playerExpGained} EXP`
          : '';
      const msgs: Record<string, string> = {
        feed: `Bé Linh Thú ăn ngon lành! (${rewardSuffix}) 🍰`,
        care: `Bé Linh Thú cảm thấy cực kỳ ấm áp! (${rewardSuffix}) 💕`,
        train: `Huấn luyện Linh Thú thành công! (${rewardSuffix}) ✨`,
        play: `Bé Linh Thú vui đùa tít mắt! (${rewardSuffix}) 🎀`,
        rename: 'Đã đổi tên cho bé Linh Thú ♡',
        favorite: 'Đã cập nhật Linh Thú yêu thích ♡',
        equip: 'Đã thay đổi phụ kiện cho bé Linh Thú! 🎀',
      };
      pushToast(msgs[action] || 'Đã tương tác với Linh Thú!', 'sparkle');
    },
    [updateEntertainment, pushToast]
  );

  const adoptSpirit = useCallback(
    (spirit: Omit<SpiritPet, 'id' | 'adoptedAt'>) => {
      if (isPermanentlyRemovedSpirit({ id: '', species: spirit.species, emoji: spirit.emoji })) {
        return false;
      }
      const currentSpirits = entertainmentRef.current.spirits;
      if (hasAdoptedSpiritSpecies(currentSpirits, spirit.species)) {
        pushToast(
          `Bạn đã nhận nuôi loài Linh Thú "${spirit.species}" rồi! Mỗi loài chỉ nhận nuôi duy nhất 1 bé.`,
          'info'
        );
        return false;
      }
      const curCount = currentSpirits.length;
      if (curCount >= 60) {
        pushToast('Bạn đã đạt tối đa 60 bé Linh Thú rồi nhé!', 'error');
        return false;
      }
      const created: SpiritPet = {
        ...spirit,
        id: `spirit-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        adoptedAt: Date.now(),
      };
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      const adoptExpGained = rollFeatureGrindExp();
      updateEntertainment((prev) => {
        if (hasAdoptedSpiritSpecies(prev.spirits, spirit.species)) {
          return prev;
        }
        const nextExp = prev.exp + adoptExpGained;
        return {
          ...prev,
          spirits: [...prev.spirits, created],
          activeSpiritId: created.id,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
      });
      pushToast(
        `Chào đón bé Linh Thú "${created.name}" gia nhập tiệm! (${curCount + 1}/60 · +${starReward.totalCount} Star ⭐ · +${adoptExpGained} EXP) 🐉`,
        'sparkle'
      );
      return true;
    },
    [updateEntertainment, pushToast]
  );

  // ============================================================================
  // Máy Nghe Nhạc Controls (Unlocked for Guests; Add/Delete strictly Admin-only)
  // ============================================================================
  const playTrack = useCallback(
    (trackId?: string) => {
      const list = entertainment.musicTracks;
      if (list.length === 0) {
        setIsPlayingMusic(false);
        return;
      }
      if (musicSleepUntilRef.current > 0) {
        clearMusicSleepHold();
      }
      userPausedMusicRef.current = false;
      userPickedTrackRef.current = true;
      if (trackId && list.some((t) => t.id === trackId)) {
        setCurrentTrackId(trackId);
      } else if (!currentTrackId || !list.some((t) => t.id === currentTrackId)) {
        setCurrentTrackId(
          musicShuffleRef.current
            ? pickRandomTrackId(list, readLastRandomTrackId())
            : list[0].id
        );
      }
      setIsPlayingMusic(true);
      setMusicAwaitingInteraction(false);
      void bakeryAudio.unlock();
    },
    [entertainment.musicTracks, currentTrackId, clearMusicSleepHold, pickRandomTrackId]
  );

  const togglePlayMusic = useCallback(() => {
    const list = entertainment.musicTracks;
    if (list.length === 0) {
      setIsPlayingMusic(false);
      return;
    }
    userPickedTrackRef.current = true;
    if (!currentTrackId || !list.some((t) => t.id === currentTrackId)) {
      setCurrentTrackId(
        musicShuffleRef.current
          ? pickRandomTrackId(list, readLastRandomTrackId())
          : list[0].id
      );
    }
    setIsPlayingMusic((prev) => {
      const next = !prev;
      userPausedMusicRef.current = !next;
      if (next) {
        if (musicSleepUntilRef.current > 0) {
          clearMusicSleepHold();
        }
        setMusicAwaitingInteraction(false);
        void bakeryAudio.unlock();
      } else {
        setMusicAwaitingInteraction(false);
        bakeryAudio.stop();
      }
      return next;
    });
  }, [entertainment.musicTracks, currentTrackId, clearMusicSleepHold, pickRandomTrackId]);

  const nextTrack = useCallback(() => {
    const list = entertainmentRef.current.musicTracks;
    if (list.length === 0) return;
    if (musicSleepUntilRef.current > 0) {
      clearMusicSleepHold();
    }
    userPausedMusicRef.current = false;
    userPickedTrackRef.current = true;
    setCurrentTrackId((prevId) => {
      if (musicShuffleRef.current) {
        return pickRandomTrackId(list, prevId);
      }
      const idx = list.findIndex((t) => t.id === prevId);
      const next = list[(idx + 1) % list.length];
      return next.id;
    });
    setIsPlayingMusic(true);
    setMusicAwaitingInteraction(false);
    void bakeryAudio.unlock();
  }, [clearMusicSleepHold, pickRandomTrackId]);

  const prevTrack = useCallback(() => {
    const list = entertainmentRef.current.musicTracks;
    if (list.length === 0) return;
    if (musicSleepUntilRef.current > 0) {
      clearMusicSleepHold();
    }
    userPausedMusicRef.current = false;
    userPickedTrackRef.current = true;
    setCurrentTrackId((prevId) => {
      const idx = list.findIndex((t) => t.id === prevId);
      const prev = list[(idx - 1 + list.length) % list.length];
      return prev.id;
    });
    setIsPlayingMusic(true);
    setMusicAwaitingInteraction(false);
    void bakeryAudio.unlock();
  }, [clearMusicSleepHold]);

  const toggleFavoriteTrack = useCallback(
    (trackId: string) => {
      const wasFav = entertainmentRef.current.favoriteTrackIds.includes(trackId);
      const starReward = !wasFav ? rollRandomStarRewards(rollQuestStarCount()) : null;
      const favExpGained = !wasFav ? rollFeatureGrindExp() : 0;
      updateEntertainment((prev) => {
        const exists = prev.favoriteTrackIds.includes(trackId);
        const nextExp = prev.exp + (!exists ? favExpGained : 0);
        return {
          ...prev,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          favoriteTrackIds: exists
            ? prev.favoriteTrackIds.filter((id) => id !== trackId)
            : [...prev.favoriteTrackIds, trackId],
          starBalances: starReward
            ? mergeStarDrops(prev.starBalances, starReward.drops)
            : prev.starBalances,
        };
      });
      if (starReward) {
        const trackTitle = entertainmentRef.current.musicTracks.find((t) => t.id === trackId)?.title;
        pushToast(
          `Đã lưu "${trackTitle || 'bản nhạc'}" vào danh sách yêu thích! (+${starReward.totalCount} Star ⭐ · +${favExpGained} EXP) 🎵`,
          'fresh-baked'
        );
      }
    },
    [updateEntertainment, pushToast]
  );

  const addAdminMusicTrack = useCallback(
    async (track: {
      title: string;
      artist: string;
      youtubeUrl?: string;
      zone: string;
      playlist: string;
      genre?: MusicGenre;
    }): Promise<{ ok: boolean; message: string }> => {
      if (!requireAdmin('thêm nhạc vào Máy Nghe Nhạc')) {
        return { ok: false, message: 'Chỉ Chủ Tiệm mới được thêm nhạc!' };
      }
      if (!track.title.trim()) {
        return { ok: false, message: 'Vui lòng nhập tên bài hát.' };
      }
      if (track.youtubeUrl && track.youtubeUrl.trim()) {
        const parsed = extractSafeYoutubeId(track.youtubeUrl);
        if (!parsed) {
          return {
            ok: false,
            message: 'Liên kết YouTube chưa hợp lệ (ví dụ: https://www.youtube.com/watch?v=...).',
          };
        }
      }

      try {
        const res = await fetch('/api/music/tracks', {
          method: 'POST',
          credentials: 'same-origin',
          headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            title: track.title.trim(),
            artist: track.artist.trim() || 'Chủ Tiệm Bánh',
            youtubeUrl: track.youtubeUrl?.trim() || '',
            zone: track.zone.trim() || 'Toàn Tiệm',
            playlist: track.playlist.trim() || 'Playlist Chủ Tiệm',
            genre: track.genre || 'Other Music',
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          track?: MusicTrack;
          tracks?: MusicTrack[];
          deletedPresetIds?: string[];
          deletedTrackIds?: string[];
          error?: string;
        };

        if (res.status === 401) {
          adminTokenRef.current = null;
          setAdminStatus((prev) => ({ ...prev, authenticated: false }));
          setAdminModalOpen(true);
          return {
            ok: false,
            message: data.error || 'Phiên đăng nhập Chủ Tiệm đã hết hạn.',
          };
        }
        if (!res.ok || !data.track || !Array.isArray(data.tracks)) {
          return {
            ok: false,
            message: data.error || 'Không thể thêm bài hát vào Máy Nghe Nhạc.',
          };
        }

        const prevEnt = entertainmentRef.current;
        const vault = readMusicVault();
        const merged = mergeMusicStates({
          serverTracks: data.tracks,
          localTracks: prevEnt.musicTracks,
          vaultTracks: vault.tracks,
          deletedPresetIdsLists: [
            data.deletedPresetIds,
            prevEnt.deletedPresetTrackIds,
            vault.deletedPresetIds,
          ],
          deletedTrackIdsLists: [
            data.deletedTrackIds,
            prevEnt.deletedTrackIds,
            vault.deletedTrackIds,
          ],
        });

        serverMusicTracksRef.current = {
          tracks: merged.tracks,
          deletedPresetIds: merged.deletedPresetIds,
          deletedTrackIds: merged.deletedTrackIds,
        };
        writeMusicVault(merged.tracks, merged.deletedPresetIds, merged.deletedTrackIds);
        updateEntertainment((prev) => ({
          ...prev,
          musicTracks: merged.tracks,
          deletedPresetTrackIds: merged.deletedPresetIds,
          deletedTrackIds: merged.deletedTrackIds,
        }));
        setCurrentTrackId((prevId) => {
          if (prevId && merged.tracks.some((t) => t.id === prevId)) {
            return prevId;
          }
          return data.track!.id;
        });
        if (merged.serverMissingCustomTracks.length > 0) {
          void syncMissingMusicToServer(
            merged.tracks,
            merged.deletedPresetIds,
            merged.deletedTrackIds
          );
        }
        if (isCloudOwnerRef.current) {
          void pushMusicToCloud(
            merged.tracks,
            merged.deletedPresetIds,
            merged.deletedTrackIds
          );
        }
        pushToast(`Đã thêm bài "${data.track.title}" chia sẻ cho toàn tiệm! 🎵`, 'sparkle');
        return { ok: true, message: 'Đã thêm nhạc thành công!' };
      } catch {
        return { ok: false, message: 'Lỗi kết nối máy chủ khi thêm bài hát.' };
      }
    },
    [requireAdmin, getAdminRequestHeaders, updateEntertainment, pushToast, syncMissingMusicToServer]
  );

  const updateAdminMusicTrackGenre = useCallback(
    async (trackId: string, genre: MusicGenre): Promise<boolean> => {
      if (!requireAdmin('phân loại thể loại nhạc')) return false;

      try {
        const res = await fetch(`/api/music/tracks/${encodeURIComponent(trackId)}`, {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ genre }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          track?: MusicTrack;
          tracks?: MusicTrack[];
          deletedPresetIds?: string[];
          deletedTrackIds?: string[];
          error?: string;
        };

        if (res.status === 401) {
          adminTokenRef.current = null;
          setAdminStatus((prev) => ({ ...prev, authenticated: false }));
          setAdminModalOpen(true);
          pushToast(data.error || 'Phiên đăng nhập Chủ Tiệm đã hết hạn.', 'error');
          return false;
        }
        if (!res.ok || !Array.isArray(data.tracks)) {
          pushToast(data.error || 'Không thể cập nhật thể loại bài hát.', 'error');
          return false;
        }

        const prevEnt = entertainmentRef.current;
        const vault = readMusicVault();
        const merged = mergeMusicStates({
          serverTracks: data.tracks,
          localTracks: prevEnt.musicTracks,
          vaultTracks: vault.tracks,
          deletedPresetIdsLists: [
            data.deletedPresetIds,
            prevEnt.deletedPresetTrackIds,
            vault.deletedPresetIds,
          ],
          deletedTrackIdsLists: [
            data.deletedTrackIds,
            prevEnt.deletedTrackIds,
            vault.deletedTrackIds,
          ],
        });
        serverMusicTracksRef.current = {
          tracks: merged.tracks,
          deletedPresetIds: merged.deletedPresetIds,
          deletedTrackIds: merged.deletedTrackIds,
        };
        writeMusicVault(merged.tracks, merged.deletedPresetIds, merged.deletedTrackIds);
        updateEntertainment((prev) => ({
          ...prev,
          musicTracks: merged.tracks,
          deletedPresetTrackIds: merged.deletedPresetIds,
          deletedTrackIds: merged.deletedTrackIds,
        }));
        if (isCloudOwnerRef.current) {
          void pushMusicToCloud(
            merged.tracks,
            merged.deletedPresetIds,
            merged.deletedTrackIds
          );
        }
        pushToast(`Đã chuyển thể loại sang "${genre}"! 🎵`, 'success');
        return true;
      } catch {
        pushToast('Lỗi kết nối máy chủ khi phân loại bài hát.', 'error');
        return false;
      }
    },
    [requireAdmin, getAdminRequestHeaders, updateEntertainment, pushToast]
  );

  const deleteAdminMusicTrack = useCallback(
    async (trackId: string): Promise<boolean> => {
      if (!requireAdmin('xóa vĩnh viễn bài hát')) return false;

      try {
        const res = await fetch(`/api/music/tracks/${encodeURIComponent(trackId)}`, {
          method: 'DELETE',
          credentials: 'same-origin',
          headers: getAdminRequestHeaders(),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          tracks?: MusicTrack[];
          deletedPresetIds?: string[];
          deletedTrackIds?: string[];
          error?: string;
        };

        if (res.status === 401) {
          adminTokenRef.current = null;
          setAdminStatus((prev) => ({ ...prev, authenticated: false }));
          setAdminModalOpen(true);
          pushToast(data.error || 'Phiên đăng nhập Chủ Tiệm đã hết hạn.', 'error');
          return false;
        }
        if (!res.ok || !Array.isArray(data.tracks)) {
          pushToast(data.error || 'Không thể xóa bài hát.', 'error');
          return false;
        }

        const prevEnt = entertainmentRef.current;
        const vault = readMusicVault();
        const isPreset = PRESET_MUSIC_TRACK_ID_SET.has(trackId);
        const merged = mergeMusicStates({
          serverTracks: data.tracks,
          localTracks: prevEnt.musicTracks,
          vaultTracks: vault.tracks,
          deletedPresetIdsLists: [
            data.deletedPresetIds,
            prevEnt.deletedPresetTrackIds,
            vault.deletedPresetIds,
            isPreset ? [trackId] : [],
          ],
          deletedTrackIdsLists: [
            data.deletedTrackIds,
            prevEnt.deletedTrackIds,
            vault.deletedTrackIds,
            !isPreset ? [trackId] : [],
          ],
        });
        serverMusicTracksRef.current = {
          tracks: merged.tracks,
          deletedPresetIds: merged.deletedPresetIds,
          deletedTrackIds: merged.deletedTrackIds,
        };
        writeMusicVault(merged.tracks, merged.deletedPresetIds, merged.deletedTrackIds);
        updateEntertainment((prev) => ({
          ...prev,
          musicTracks: merged.tracks,
          deletedPresetTrackIds: merged.deletedPresetIds,
          deletedTrackIds: merged.deletedTrackIds,
          favoriteTrackIds: prev.favoriteTrackIds.filter((id) => id !== trackId),
        }));
        setCurrentTrackId((prevId) => {
          if (merged.tracks.length === 0) {
            setIsPlayingMusic(false);
            return '';
          }
          if (prevId === trackId || !merged.tracks.some((t) => t.id === prevId)) {
            return musicShuffleRef.current
              ? pickRandomTrackId(merged.tracks, prevId)
              : merged.tracks[0].id;
          }
          return prevId;
        });
        if (isCloudOwnerRef.current) {
          void pushMusicToCloud(
            merged.tracks,
            merged.deletedPresetIds,
            merged.deletedTrackIds
          );
        }
        pushToast('Đã xóa vĩnh viễn bài hát khỏi Máy Nghe Nhạc.', 'info');
        return true;
      } catch {
        pushToast('Lỗi kết nối máy chủ khi xóa bài hát.', 'error');
        return false;
      }
    },
    [requireAdmin, getAdminRequestHeaders, updateEntertainment, pushToast, pickRandomTrackId]
  );

  const deleteAllPresetMusicTracks = useCallback(async (): Promise<boolean> => {
    if (!requireAdmin('xóa vĩnh viễn toàn bộ nhạc cài sẵn')) return false;

    try {
      const res = await fetch('/api/music/tracks/presets/all', {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: getAdminRequestHeaders(),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        tracks?: MusicTrack[];
        deletedPresetIds?: string[];
        deletedTrackIds?: string[];
        error?: string;
      };

      if (res.status === 401) {
        adminTokenRef.current = null;
        setAdminStatus((prev) => ({ ...prev, authenticated: false }));
        setAdminModalOpen(true);
        pushToast(data.error || 'Phiên đăng nhập Chủ Tiệm đã hết hạn.', 'error');
        return false;
      }
      if (!res.ok || !Array.isArray(data.tracks)) {
        pushToast(data.error || 'Không thể xóa nhạc cài sẵn.', 'error');
        return false;
      }

      const prevEnt = entertainmentRef.current;
      const vault = readMusicVault();
      const merged = mergeMusicStates({
        serverTracks: data.tracks,
        localTracks: prevEnt.musicTracks,
        vaultTracks: vault.tracks,
        deletedPresetIdsLists: [
          data.deletedPresetIds,
          Array.from(PRESET_MUSIC_TRACK_ID_SET),
          prevEnt.deletedPresetTrackIds,
          vault.deletedPresetIds,
        ],
        deletedTrackIdsLists: [
          data.deletedTrackIds,
          prevEnt.deletedTrackIds,
          vault.deletedTrackIds,
        ],
      });
      serverMusicTracksRef.current = {
        tracks: merged.tracks,
        deletedPresetIds: merged.deletedPresetIds,
        deletedTrackIds: merged.deletedTrackIds,
      };
      writeMusicVault(merged.tracks, merged.deletedPresetIds, merged.deletedTrackIds);
      updateEntertainment((prev) => ({
        ...prev,
        musicTracks: merged.tracks,
        deletedPresetTrackIds: merged.deletedPresetIds,
        deletedTrackIds: merged.deletedTrackIds,
        favoriteTrackIds: prev.favoriteTrackIds.filter((id) =>
          merged.tracks.some((t) => t.id === id)
        ),
      }));
      setCurrentTrackId((prevId) => {
        if (merged.tracks.length === 0) {
          setIsPlayingMusic(false);
          return '';
        }
        if (!merged.tracks.some((t) => t.id === prevId)) {
          return musicShuffleRef.current
            ? pickRandomTrackId(merged.tracks, prevId)
            : merged.tracks[0].id;
        }
        return prevId;
      });
      if (isCloudOwnerRef.current) {
        void pushMusicToCloud(
          merged.tracks,
          merged.deletedPresetIds,
          merged.deletedTrackIds
        );
      }
      pushToast('Đã xóa vĩnh viễn toàn bộ nhạc cài sẵn khỏi Máy Nghe Nhạc!', 'info');
      return true;
    } catch {
      pushToast('Lỗi kết nối máy chủ khi xóa nhạc cài sẵn.', 'error');
      return false;
    }
  }, [requireAdmin, getAdminRequestHeaders, updateEntertainment, pushToast, pickRandomTrackId]);

  const generateOpeningScene = useCallback(
    async (
      payload: OpeningSceneGenRequest
    ): Promise<
      | { ok: true; title: string; content: string }
      | { ok: false; error: string; retryAfterSeconds?: number }
    > => {
      if (!requireAdmin('tự tạo cốt truyện Opening Scene bằng AI')) {
        return {
          ok: false,
          error: 'Chỉ Chủ Tiệm đã đăng nhập mới có thể sử dụng tính năng này.',
        };
      }

      try {
        const res = await fetch('/api/generate-opening-scene', {
          method: 'POST',
          credentials: 'same-origin',
          headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload),
        });
        const rawBody = await res.text();
        let data: {
          title?: string;
          content?: string;
          error?: string;
          retryAfterSeconds?: number;
        } = {};
        try {
          data = rawBody ? (JSON.parse(rawBody) as typeof data) : {};
        } catch {
          data = {};
        }

        if (res.status === 401) {
          adminTokenRef.current = null;
          setAdminStatus((prev) => ({ ...prev, authenticated: false }));
          setAdminModalOpen(true);
          return {
            ok: false,
            error:
              data.error ||
              'Phiên đăng nhập Chủ Tiệm đã hết hạn. Vui lòng đăng nhập lại rồi bấm tạo lại nhé!',
          };
        }
        if (!res.ok) {
          return {
            ok: false,
            error: data.error || `Máy chủ AI báo lỗi (${res.status}). Bạn hãy bấm thử lại nhé!`,
            retryAfterSeconds:
              typeof data.retryAfterSeconds === 'number' ? data.retryAfterSeconds : undefined,
          };
        }
        if (!data.content) {
          const looksHtml = /^\s*</.test(rawBody);
          return {
            ok: false,
            error: looksHtml
              ? 'Máy chủ vừa khởi động lại nên phản hồi chưa khớp. Bạn hãy tải lại trang (F5) rồi đăng nhập lại Chủ Tiệm nhé!'
              : 'AI chưa trả về nội dung kịch bản. Bạn hãy bấm "Thử lại ngay" nhé!',
          };
        }
        return {
          ok: true,
          title: data.title || 'Kịch bản mở đầu mới',
          content: data.content,
        };
      } catch {
        return {
          ok: false,
          error: 'Lỗi kết nối máy chủ khi tạo kịch bản Opening Scene. Hãy kiểm tra mạng và thử lại nhé!',
        };
      }
    },
    [requireAdmin, getAdminRequestHeaders]
  );

  const generateMechanicsDetails = useCallback(
    async (
      payload: MechanicsDetailGenRequest
    ): Promise<
      | {
          ok: true;
          narratorStyle?: string;
          mechanics?: string;
          questSystem?: string;
        }
      | { ok: false; error: string; retryAfterSeconds?: number }
    > => {
      if (!requireAdmin('tự tạo thông tin chi tiết Cơ chế & Trạng thái RPG bằng AI')) {
        return {
          ok: false,
          error: 'Chỉ Chủ Tiệm đã đăng nhập mới có thể sử dụng tính năng này.',
        };
      }

      try {
        const res = await fetch('/api/generate-mechanics-details', {
          method: 'POST',
          credentials: 'same-origin',
          headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(payload),
        });
        const rawBody = await res.text();
        let data: {
          narratorStyle?: string;
          mechanics?: string;
          questSystem?: string;
          error?: string;
          retryAfterSeconds?: number;
        } = {};
        try {
          data = rawBody ? (JSON.parse(rawBody) as typeof data) : {};
        } catch {
          data = {};
        }

        if (res.status === 401) {
          adminTokenRef.current = null;
          setAdminStatus((prev) => ({ ...prev, authenticated: false }));
          setAdminModalOpen(true);
          return {
            ok: false,
            error:
              data.error ||
              'Phiên đăng nhập Chủ Tiệm đã hết hạn. Vui lòng đăng nhập lại rồi bấm tạo lại nhé!',
          };
        }
        if (!res.ok) {
          return {
            ok: false,
            error: data.error || `Máy chủ AI báo lỗi (${res.status}). Bạn hãy bấm thử lại nhé!`,
            retryAfterSeconds:
              typeof data.retryAfterSeconds === 'number' ? data.retryAfterSeconds : undefined,
          };
        }
        if (!data.narratorStyle && !data.mechanics && !data.questSystem) {
          return {
            ok: false,
            error: 'AI chưa trả về thông tin chi tiết. Bạn hãy bấm thử lại ngay nhé!',
          };
        }
        return {
          ok: true,
          narratorStyle: data.narratorStyle,
          mechanics: data.mechanics,
          questSystem: data.questSystem,
        };
      } catch {
        return {
          ok: false,
          error: 'Lỗi kết nối máy chủ khi tạo thông tin chi tiết. Hãy kiểm tra mạng và thử lại nhé!',
        };
      }
    },
    [requireAdmin, getAdminRequestHeaders]
  );

  const syncAccountToProfile = useCallback(
    (account: DeviceUserAccount | null) => {
      if (!account) return;
      setSettings((prev) => {
        const next: AppSettings = {
          ...prev,
          profile: {
            ...prev.profile,
            displayName: account.displayName,
            avatar: resolveKuromiSafeAvatar(account.avatarUrl),
          },
        };
        settingsRef.current = next;
        void dbService.saveSettings(next);
        return next;
      });
    },
    []
  );

  const persistUserAccountStore = useCallback((nextStore: DeviceUserAccountStore) => {
    userAccountStoreRef.current = nextStore;
    setUserAccountStore(nextStore);
    if (isAdminRef.current || isCloudOwnerRef.current) {
      ownerDataUpdatedAtRef.current = touchOwnerSyncTimestamp();
    }
    void dbService.saveDeviceUserAccounts(nextStore).then(() => broadcastSyncSignal('accounts'));
  }, []);

  const loginOrCreateDeviceAccount = useCallback(
    (payload: {
      displayName: string;
      nickname?: string;
      avatarUrl?: string;
      frameId?: string;
      sealMotto?: string;
    }): DeviceUserAccount | null => {
      const cleanName = payload.displayName.trim().slice(0, 40);
      if (!cleanName) {
        pushToast('Vui lòng nhập tên hiển thị của bạn trước nhé!', 'error');
        return null;
      }
      const cleanNickname = (payload.nickname ?? '').trim().slice(0, 40);
      const cleanAvatar = resolveKuromiSafeAvatar(payload.avatarUrl);
      const cleanFrame = (payload.frameId ?? '').trim() || 'heart-aoi-mystic';
      const cleanMotto =
        (payload.sealMotto ?? '').trim().slice(0, 46) || 'GHÉ TIỆM MUA BÁNH';
      const now = Date.now();
      const cur = userAccountStoreRef.current;

      // Check if an account with the same display name already exists on this device (case-insensitive)
      const existing = cur.accounts.find(
        (a) => a.displayName.toLowerCase() === cleanName.toLowerCase()
      );
      if (existing) {
        const updated: DeviceUserAccount = {
          ...existing,
          displayName: cleanName,
          nickname: cleanNickname || existing.nickname,
          avatarUrl: cleanAvatar,
          frameId: cleanFrame,
          sealMotto: cleanMotto,
          lastLoginAt: now,
        };
        const nextStore: DeviceUserAccountStore = {
          activeAccountId: updated.id,
          accounts: cur.accounts.map((a) => (a.id === updated.id ? updated : a)),
        };
        persistUserAccountStore(nextStore);
        syncAccountToProfile(updated);
        pushToast(`Chào mừng ${updated.displayName} quay trở lại! Tài khoản đã tự động lưu trên thiết bị ✨`, 'sparkle');
        const todayKey = getLocalDateKey();
        if (entertainmentRef.current.luckyGiftClaimedAccountDates?.[updated.id] !== todayKey) {
          hasAutoPromptedLuckyGiftTodayRef.current = `${updated.id}:${todayKey}`;
          window.setTimeout(() => setLuckyGiftModalOpen(true), 320);
        }
        return updated;
      }

      const created: DeviceUserAccount = {
        id: `user-${now}-${Math.random().toString(36).slice(2, 7)}`,
        displayName: cleanName,
        nickname: cleanNickname,
        avatarUrl: cleanAvatar,
        frameId: cleanFrame,
        sealMotto: cleanMotto,
        createdAt: now,
        lastLoginAt: now,
      };
      const nextStore: DeviceUserAccountStore = {
        activeAccountId: created.id,
        accounts: [created, ...cur.accounts].slice(0, 20),
      };
      persistUserAccountStore(nextStore);
      syncAccountToProfile(created);
      pushToast(`Đã đăng nhập ${created.displayName} & tự động lưu trên thiết bị! 💙💜`, 'sparkle');
      const todayKey = getLocalDateKey();
      if (entertainmentRef.current.luckyGiftClaimedAccountDates?.[created.id] !== todayKey) {
        hasAutoPromptedLuckyGiftTodayRef.current = `${created.id}:${todayKey}`;
        window.setTimeout(() => setLuckyGiftModalOpen(true), 320);
      }
      return created;
    },
    [persistUserAccountStore, syncAccountToProfile, pushToast]
  );

  const updateActiveDeviceAccount = useCallback(
    (
      patch: Partial<
        Pick<
          DeviceUserAccount,
          'displayName' | 'nickname' | 'avatarUrl' | 'frameId' | 'sealMotto'
        >
      >
    ) => {
      const cur = userAccountStoreRef.current;
      if (!cur.activeAccountId) return;
      const existing = cur.accounts.find((a) => a.id === cur.activeAccountId);
      if (!existing) return;

      const updated: DeviceUserAccount = {
        ...existing,
        displayName:
          typeof patch.displayName === 'string' && patch.displayName.trim()
            ? patch.displayName.trim().slice(0, 40)
            : existing.displayName,
        nickname:
          typeof patch.nickname === 'string'
            ? patch.nickname.trim().slice(0, 40)
            : existing.nickname,
        avatarUrl:
          typeof patch.avatarUrl === 'string'
            ? resolveKuromiSafeAvatar(patch.avatarUrl)
            : resolveKuromiSafeAvatar(existing.avatarUrl),
        frameId:
          typeof patch.frameId === 'string' && patch.frameId.trim()
            ? patch.frameId.trim()
            : existing.frameId,
        sealMotto:
          typeof patch.sealMotto === 'string'
            ? patch.sealMotto.trim().slice(0, 46) || 'GHÉ TIỆM MUA BÁNH'
            : existing.sealMotto,
        lastLoginAt: Date.now(),
      };
      const nextStore: DeviceUserAccountStore = {
        activeAccountId: updated.id,
        accounts: cur.accounts.map((a) => (a.id === updated.id ? updated : a)),
      };
      persistUserAccountStore(nextStore);
      syncAccountToProfile(updated);
    },
    [persistUserAccountStore, syncAccountToProfile]
  );

  const switchDeviceAccount = useCallback(
    (accountId: string) => {
      const cur = userAccountStoreRef.current;
      const target = cur.accounts.find((a) => a.id === accountId);
      if (!target) return;
      const updated = { ...target, lastLoginAt: Date.now() };
      const nextStore: DeviceUserAccountStore = {
        activeAccountId: updated.id,
        accounts: cur.accounts.map((a) => (a.id === updated.id ? updated : a)),
      };
      persistUserAccountStore(nextStore);
      syncAccountToProfile(updated);
      pushToast(`Đã chuyển sang tài khoản ${updated.displayName} ✨`, 'sparkle');
      const todayKey = getLocalDateKey();
      if (entertainmentRef.current.luckyGiftClaimedAccountDates?.[updated.id] !== todayKey) {
        hasAutoPromptedLuckyGiftTodayRef.current = `${updated.id}:${todayKey}`;
        window.setTimeout(() => setLuckyGiftModalOpen(true), 320);
      }
    },
    [persistUserAccountStore, syncAccountToProfile, pushToast]
  );

  const logoutDeviceAccount = useCallback(() => {
    const cur = userAccountStoreRef.current;
    persistUserAccountStore({
      ...cur,
      activeAccountId: null,
    });
    pushToast('Đã đăng xuất tạm thời. Hồ sơ vẫn được giữ trên thiết bị để bấm vào lại ngay!', 'info');
  }, [persistUserAccountStore, pushToast]);

  const deleteDeviceAccount = useCallback(
    (accountId: string) => {
      const cur = userAccountStoreRef.current;
      const remaining = cur.accounts.filter((a) => a.id !== accountId);
      const nextActiveId =
        cur.activeAccountId === accountId ? remaining[0]?.id || null : cur.activeAccountId;
      persistUserAccountStore({
        activeAccountId: nextActiveId,
        accounts: remaining,
      });
      const nextActive = remaining.find((a) => a.id === nextActiveId) || null;
      syncAccountToProfile(nextActive);
      pushToast('Đã gỡ tài khoản khỏi thiết bị này.', 'info');
    },
    [persistUserAccountStore, syncAccountToProfile, pushToast]
  );

  const value = useMemo<BakeryContextValue>(
    () => ({
      loading,
      dbError,
      reloadData: loadDatabase,
      route,
      setRoute,
      selectedCharacterId,
      openCharacterDetail,
      openCharacterEditor,
      vaultGenreFilter,
      setVaultGenreFilter,
      activeEntertainmentLocation,
      setActiveEntertainmentLocation,
      isAdmin,
      hasExpressBackend,
      isOwnerBgLocked,
      adminStatus,
      adminModalOpen,
      setAdminModalOpen,
      refreshAdminStatus,
      claimAdminPasscode,
      loginAdminPasscode,
      logoutAdmin,
      requireAdmin,
      getAdminRequestHeaders,
      cloudAuthReady,
      isCloudOwner,
      cloudSyncEmail,
      cloudSyncBusy,
      lastCloudSyncError,
      connectCloudSync,
      disconnectCloudSync,
      userAccountStore,
      activeUserAccount,
      userAccountModalOpen,
      setUserAccountModalOpen,
      loginOrCreateDeviceAccount,
      updateActiveDeviceAccount,
      switchDeviceAccount,
      logoutDeviceAccount,
      deleteDeviceAccount,
      characters,
      collections,
      worlds,
      tags,
      pastryCategories,
      templates,
      chats,
      settings,
      entertainment,
      backups,
      saveCharacter,
      deleteCharacter,
      duplicateCharacter,
      toggleFavoriteCharacter,
      restoreCharacterVersion,
      clearDemoData,
      generateOpeningScene,
      generateMechanicsDetails,
      saveTag,
      deleteTag,
      savePastryCategory,
      deletePastryCategory,
      movePastryCategory,
      assignCharactersToPastryCategory,
      saveCollection,
      deleteCollection,
      assignCharacterToCollection,
      saveWorld,
      deleteWorld,
      saveTemplate,
      deleteTemplate,
      createChatSession,
      appendChatMessage,
      deleteChatSession,
      updateSettings,
      createBackupSnapshot,
      restoreFromPayload,
      clearAllData,
      getExportPayload,
      exportBackupJson,
      importBackupJson,
      updateEntertainment,
      rewardActivity,
      claimMonthlyCheckIn,
      claimAllUnlockedCheckIns,
      openGiftBox,
      claimDailyQuest,
      claimLevelReward,
      claimAllUnlockedLevelRewards,
      luckyGiftModalOpen,
      setLuckyGiftModalOpen,
      hasUnclaimedDailyLuckyGift,
      claimDailyLuckyGift,
      toggleSparkleMagic,
      castSparkleMagicBurst,
      suggestNewDailyQuest,
      spawnRandomDailyQuest,
      spawnRandomSpecialQuest,
      spawnRandomHauntedQuest,
      spawnRandomPokemonQuest,
      spawnRandomFishingFarmQuest,
      checkHourlySpecialQuestSpawn,
      markDailyQuestsSeen,
      interactWithSpirit,
      adoptSpirit,
      currentTrackId,
      isPlayingMusic,
      sealBgmEnabled,
      setSealBgmEnabled,
      sealBgmActive,
      autoPlayMusic,
      setAutoPlayMusic,
      musicShuffleEnabled,
      setMusicShuffleEnabled,
      musicAutoScheduleEnabled,
      setMusicAutoScheduleEnabled,
      musicOffTime,
      setMusicOffTime,
      musicSleepUntilTs,
      setMusicSleepUntil6am,
      isMusicQuietWindow,
      musicAwaitingInteraction,
      musicVolume,
      setMusicVolume: setMusicVolumeState,
      playTrack,
      togglePlayMusic,
      nextTrack,
      prevTrack,
      toggleFavoriteTrack,
      refreshSharedMusicTracks,
      addAdminMusicTrack,
      updateAdminMusicTrackGenre,
      deleteAdminMusicTrack,
      deleteAllPresetMusicTracks,
      savePromptItem,
      deletePromptItem,
      incrementPromptUseCount,
      renamePromptFolder,
      saveCustomCharImage,
      deleteCustomCharImage,
      quickSearchOpen,
      setQuickSearchOpen,
      pushToast,
      dismissToast,
      activeDynamicBg,
      lastOwnerSyncAt,
      isSyncingOwner,
      syncOwnerNow,
    }),
    [
      loading,
      dbError,
      loadDatabase,
      route,
      setRoute,
      selectedCharacterId,
      openCharacterDetail,
      openCharacterEditor,
      vaultGenreFilter,
      activeEntertainmentLocation,
      isAdmin,
      hasExpressBackend,
      isOwnerBgLocked,
      adminStatus,
      adminModalOpen,
      refreshAdminStatus,
      claimAdminPasscode,
      loginAdminPasscode,
      logoutAdmin,
      requireAdmin,
      getAdminRequestHeaders,
      cloudAuthReady,
      isCloudOwner,
      cloudSyncEmail,
      cloudSyncBusy,
      lastCloudSyncError,
      connectCloudSync,
      disconnectCloudSync,
      userAccountStore,
      activeUserAccount,
      userAccountModalOpen,
      loginOrCreateDeviceAccount,
      updateActiveDeviceAccount,
      switchDeviceAccount,
      logoutDeviceAccount,
      deleteDeviceAccount,
      characters,
      collections,
      worlds,
      tags,
      pastryCategories,
      templates,
      chats,
      settings,
      entertainment,
      backups,
      saveCharacter,
      deleteCharacter,
      duplicateCharacter,
      toggleFavoriteCharacter,
      restoreCharacterVersion,
      clearDemoData,
      generateOpeningScene,
      generateMechanicsDetails,
      saveTag,
      deleteTag,
      savePastryCategory,
      deletePastryCategory,
      movePastryCategory,
      assignCharactersToPastryCategory,
      saveCollection,
      deleteCollection,
      assignCharacterToCollection,
      saveWorld,
      deleteWorld,
      saveTemplate,
      deleteTemplate,
      createChatSession,
      appendChatMessage,
      deleteChatSession,
      updateSettings,
      createBackupSnapshot,
      restoreFromPayload,
      clearAllData,
      getExportPayload,
      exportBackupJson,
      importBackupJson,
      updateEntertainment,
      rewardActivity,
      claimMonthlyCheckIn,
      claimAllUnlockedCheckIns,
      openGiftBox,
      claimDailyQuest,
      claimLevelReward,
      claimAllUnlockedLevelRewards,
      luckyGiftModalOpen,
      hasUnclaimedDailyLuckyGift,
      claimDailyLuckyGift,
      toggleSparkleMagic,
      castSparkleMagicBurst,
      suggestNewDailyQuest,
      spawnRandomDailyQuest,
      spawnRandomSpecialQuest,
      spawnRandomHauntedQuest,
      spawnRandomPokemonQuest,
      spawnRandomFishingFarmQuest,
      checkHourlySpecialQuestSpawn,
      markDailyQuestsSeen,
      interactWithSpirit,
      adoptSpirit,
      currentTrackId,
      isPlayingMusic,
      sealBgmEnabled,
      setSealBgmEnabled,
      sealBgmActive,
      autoPlayMusic,
      setAutoPlayMusic,
      musicShuffleEnabled,
      setMusicShuffleEnabled,
      musicAutoScheduleEnabled,
      setMusicAutoScheduleEnabled,
      musicOffTime,
      setMusicOffTime,
      musicSleepUntilTs,
      setMusicSleepUntil6am,
      isMusicQuietWindow,
      musicAwaitingInteraction,
      musicVolume,
      playTrack,
      togglePlayMusic,
      nextTrack,
      prevTrack,
      toggleFavoriteTrack,
      refreshSharedMusicTracks,
      addAdminMusicTrack,
      updateAdminMusicTrackGenre,
      deleteAdminMusicTrack,
      deleteAllPresetMusicTracks,
      savePromptItem,
      deletePromptItem,
      incrementPromptUseCount,
      renamePromptFolder,
      saveCustomCharImage,
      deleteCustomCharImage,
      quickSearchOpen,
      pushToast,
      dismissToast,
      activeDynamicBg,
      lastOwnerSyncAt,
      isSyncingOwner,
      syncOwnerNow,
    ]
  );

  const currencyVisuals = useMemo<CurrencyVisualContextValue>(
    () => ({
      activeKonpeitoTier: entertainment.activeKonpeitoTier,
      activeCandyTier: entertainment.activeCandyTier,
      activeStarTier: entertainment.activeStarTier,
      konpeitoTierColors: entertainment.konpeitoTierColors,
      candyTierColors: entertainment.candyTierColors,
      starTierColors: entertainment.starTierColors,
      customDreamNames: entertainment.customDreamNames,
      customCandyNames: entertainment.customCandyNames,
      customStarNames: entertainment.customStarNames,
    }),
    [
      entertainment.activeKonpeitoTier,
      entertainment.activeCandyTier,
      entertainment.activeStarTier,
      entertainment.konpeitoTierColors,
      entertainment.candyTierColors,
      entertainment.starTierColors,
      entertainment.customDreamNames,
      entertainment.customCandyNames,
      entertainment.customStarNames,
    ]
  );

  return (
    <BakeryContext.Provider value={value}>
      <CurrencyVisualContext.Provider value={currencyVisuals}>
        {children}
      </CurrencyVisualContext.Provider>
    </BakeryContext.Provider>
  );
};

export function useBakery(): BakeryContextValue {
  const ctx = useContext(BakeryContext);
  if (!ctx) {
    return {
      characters: [],
      templates: [],
      genres: [],
      tags: [],
      worlds: [],
      prompts: [],
      movies: [],
      settings: DEFAULT_SETTINGS,
      entertainment: createDefaultEntertainmentState(),
      route: 'home',
      activeCharacterId: null,
      activeEntertainmentLocation: null,
      adminModalOpen: false,
      quickSearchOpen: false,
      userAccountModalOpen: false,
      luckyGiftModalOpen: false,
      isAdmin: false,
      loading: true,
      dbError: null,
      setRoute: () => {},
      setActiveCharacterId: () => {},
      setActiveEntertainmentLocation: () => {},
      setAdminModalOpen: () => {},
      setQuickSearchOpen: () => {},
      setUserAccountModalOpen: () => {},
      setLuckyGiftModalOpen: () => {},
      setIsAdmin: () => {},
      reloadData: async () => {},
      saveCharacter: async () => {},
      deleteCharacter: async () => {},
      duplicateCharacter: async () => {},
      importCharacters: async () => {},
      exportCharacters: () => {},
      exportBackupJson: () => {},
      importBackupJson: () => ({ ok: false, importedChars: 0, importedTracks: 0, summary: '' }),
      updateSettings: async () => {},
      updateEntertainment: async () => {},
      rewardActivity: async () => {},
      pushToast: () => {},
    } as unknown as BakeryContextValue;
  }
  return ctx;
}
