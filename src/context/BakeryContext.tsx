import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppRoute,
  AppSettings,
  BackupSnapshot,
  Character,
  CharacterTemplate,
  ChatSession,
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
} from '../data/presets';
import {
  createDefaultEntertainmentState,
  createFreshDailyQuests,
  createRandomSpecialQuest,
  getCheckInMonthKey,
  getDaysInMonth,
  getLocalDateKey,
  getMonthlyRewardsForMonth,
  isCheckInDateUnlocked,
  pickRandomDailyQuestFromDb,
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
  dbService,
  filterDeletedCollections,
  mergeAndDedupeTags,
  normalizeEntertainmentState,
  type PermanentProgressVault,
  readPermanentProgressVault,
  sanitizeDeletedCollectionIds,
  writePermanentProgressVault,
} from '../services/db';
import {
  bakeryAudio,
  extractSafeYoutubeId,
  getNextDailyOffTimestamp,
  getNextMorningOpenTimestamp,
  isMusicQuietHours,
} from '../utils/helpers';
import { deriveCustomThemeVars, normalizeHex } from '../utils/colorTheme';
import { getWebFontById } from '../data/fonts';
import { ensureLeaderboardBaseline } from '../utils/leaderboard';
import {
  triggerSealMagicEffect,
  triggerSparkleMagicBurst,
  triggerSweetMissionEffect,
} from '../utils/confetti';
import { generateDailyLuckyGiftDrop } from '../data/luckyGiftShopData';
import {
  getLevelFromExp,
  getLevelRewardSpec,
  MAX_ENTERTAINMENT_LEVEL,
} from '../utils/levelSystem';
import {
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
  isOpenableGiftBox,
  rollGiftBoxOpening,
} from '../utils/giftBoxSystem';
import { normalizeLockedPrompts } from '../utils/promptOrder';
import { evaluateMemoryBadges, type MemoryBadgeDef } from '../data/memoryBadgesData';

import { ToastMessage, useToastActions } from './ToastContext';
import { resolveKuromiSafeAvatar } from '../components/KuromiFaceLogo';
import { CurrencyVisualContext, type CurrencyVisualContextValue } from './CurrencyVisualContext';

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
  adminStatus: AdminStatusState;
  adminModalOpen: boolean;
  setAdminModalOpen: (open: boolean) => void;
  refreshAdminStatus: () => Promise<void>;
  claimAdminPasscode: (email: string, passcode: string) => Promise<{ ok: boolean; message: string }>;
  loginAdminPasscode: (email: string, passcode: string) => Promise<{ ok: boolean; message: string }>;
  logoutAdmin: () => Promise<void>;
  requireAdmin: (actionLabel?: string) => boolean;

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
      Pick<DeviceUserAccount, 'displayName' | 'nickname' | 'avatarUrl' | 'frameId' | 'sealMotto'>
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
  }) => { dreamTotal: number; candyTotal: number; starTotal: number };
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
  suggestNewDailyQuest: (questId?: string) => boolean;
  spawnRandomDailyQuest: () => boolean;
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
  deletedPresetIds: string[],
  deletedTrackIds: string[]
): void {
  try {
    const payload: LocalMusicVault = {
      tracks: tracks.slice(0, 300),
      deletedPresetIds: Array.from(new Set(deletedPresetIds)),
      deletedTrackIds: Array.from(new Set(deletedTrackIds)),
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

  const [route, setRouteState] = useState<AppRoute>('home');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [vaultGenreFilter, setVaultGenreFilter] = useState<string | null>(null);
  const [activeEntertainmentLocation, setActiveEntertainmentLocation] = useState<string | null>(null);

  const [characters, setCharacters] = useState<Character[]>(DEFAULT_DEMO_CHARACTERS);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [deletedCollectionIds, setDeletedCollectionIds] = useState<string[]>(() =>
    dbService.readSyncDeletedCollectionIds()
  );
  const [worlds, setWorlds] = useState<WorldItem[]>(DEFAULT_WORLDS);
  const [tags, setTags] = useState<TagItem[]>(DEFAULT_TAGS);
  const [deletedTagNames, setDeletedTagNames] = useState<string[]>([]);
  const [templates, setTemplates] = useState<CharacterTemplate[]>(DEFAULT_TEMPLATES);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [entertainment, setEntertainment] = useState<EntertainmentState>(createDefaultEntertainmentState);
  const [backups, setBackups] = useState<BackupSnapshot[]>([]);
  const dbHydratedRef = useRef(false);
  const serverCatalogInitializedRef = useRef(false);
  const serverCatalogUpdatedAtRef = useRef(0);
  const serverMusicTracksRef = useRef<{
    tracks: MusicTrack[];
    deletedPresetIds: string[];
    deletedTrackIds: string[];
  } | null>(null);
  const serverPermanentProgressRef = useRef<PermanentProgressVault | null>(null);
  const musicSyncInFlightRef = useRef(false);
  const publishTimerRef = useRef<number | null>(null);
  const catalogRetryTimerRef = useRef<number | null>(null);
  const charactersRef = useRef(characters);
  charactersRef.current = characters;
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
  const entSaveTimerRef = useRef<number | null>(null);
  const settingsSaveTimerRef = useRef<number | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatusState>({
    authenticated: false,
    needsFirstRunClaim: false,
    envConfigured: false,
  });
  const isAdminRef = useRef(false);
  isAdminRef.current = adminStatus.authenticated;
  const [adminModalOpen, setAdminModalOpen] = useState(false);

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
  const [currentTrackId, setCurrentTrackId] = useState<string>('track-1');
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
      setIsPlayingMusic(true);
      void bakeryAudio.unlock().then((unlocked) => {
        if (unlocked) setMusicAwaitingInteraction(false);
      });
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

  // Dynamic Random Background Color Engine
  const [bgIndex, setBgIndex] = useState(0);

  const refreshAdminStatus = useCallback(async () => {
    const seq = ++adminAuthSeqRef.current;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch('/api/admin/status', {
        headers: getAdminRequestHeaders(),
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      });
      if (res.ok && seq === adminAuthSeqRef.current) {
        const data = (await res.json()) as AdminStatusState;
        setAdminStatus((prev) => {
          // Once Owner is authenticated in this session, keep locked unless server explicitly says not authenticated AND no active claim
          return data.authenticated ? { ...data, authenticated: true } : prev.authenticated ? prev : data;
        });
        if (!data.authenticated && !isAdminRef.current) {
          adminTokenRef.current = null;
        }
      }
    } catch {
      // Network offline fallback: keep current state cleanly without overwriting newer auth
    } finally {
      window.clearTimeout(timer);
    }
  }, [getAdminRequestHeaders]);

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
      const res = await fetch(`/api/public/catalog${sinceQuery}`, {
        headers,
        credentials: 'same-origin',
        signal: controller.signal,
      });
      if (res.status === 304) {
        return;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        initialized?: boolean;
        updatedAt?: number;
        characters?: Character[];
        collections?: CollectionItem[];
        deletedCollectionIds?: string[];
        worlds?: WorldItem[];
        tags?: TagItem[];
        deletedTagNames?: string[];
      };
      if (!data.initialized) return;

      const remoteUpdatedAt = typeof data.updatedAt === 'number' ? data.updatedAt : 0;
      if (
        !isAdminSession &&
        serverCatalogInitializedRef.current &&
        remoteUpdatedAt > 0 &&
        remoteUpdatedAt === serverCatalogUpdatedAtRef.current
      ) {
        return;
      }

      serverCatalogInitializedRef.current = true;
      serverCatalogUpdatedAtRef.current = remoteUpdatedAt;

      if (Array.isArray(data.characters)) {
        const localFavIds = new Set(
          charactersRef.current.filter((c) => c.favorite).map((c) => c.id)
        );
        const mergedChars = data.characters.map((c) => ({
          ...c,
          favorite: localFavIds.has(c.id) ? true : Boolean(c.favorite),
        }));
        setCharacters(mergedChars);
        if (!isAdminSession) {
          void dbService.saveCharacters(mergedChars);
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
      const nextDeletedTags = Array.isArray(data.deletedTagNames) ? data.deletedTagNames : [];
      if (Array.isArray(data.deletedTagNames)) {
        setDeletedTagNames(nextDeletedTags);
        if (!isAdminSession) {
          void dbService.saveDeletedTagNames(nextDeletedTags);
        }
      }
      if (Array.isArray(data.tags) && data.tags.length > 0) {
        const merged = mergeAndDedupeTags(data.tags, nextDeletedTags);
        setTags(merged);
        if (!isAdminSession) {
          void dbService.saveTags(merged);
        }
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
      window.clearTimeout(timer);
    }
  }, []);

  const syncMissingMusicToServer = useCallback(
    async (
      tracks: MusicTrack[],
      deletedPresetIds: string[],
      deletedTrackIds: string[]
    ) => {
      if (!isAdminRef.current || musicSyncInFlightRef.current) return;
      musicSyncInFlightRef.current = true;
      try {
        const res = await fetch('/api/music/tracks/sync', {
          method: 'POST',
          credentials: 'same-origin',
          headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ tracks, deletedPresetIds, deletedTrackIds }),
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
        musicSyncInFlightRef.current = false;
      }
    },
    [getAdminRequestHeaders]
  );

  const refreshSharedMusicTracks = useCallback(async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch('/api/music/tracks', {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        tracks?: MusicTrack[];
        deletedPresetIds?: string[];
        deletedTrackIds?: string[];
      };
      if (!Array.isArray(data.tracks)) return;
      const serverTracks = data.tracks;
      const serverDeletedPresetIds = Array.isArray(data.deletedPresetIds)
        ? data.deletedPresetIds
        : [];
      const serverDeletedTrackIds = Array.isArray(data.deletedTrackIds)
        ? data.deletedTrackIds
        : [];

      const prevEnt = entertainmentRef.current;
      const vault = readMusicVault();
      const merged = mergeMusicStates({
        serverTracks,
        localTracks: prevEnt.musicTracks,
        vaultTracks: vault.tracks,
        deletedPresetIdsLists: [
          serverDeletedPresetIds,
          prevEnt.deletedPresetTrackIds,
          vault.deletedPresetIds,
        ],
        deletedTrackIdsLists: [
          serverDeletedTrackIds,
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
        return merged.tracks[0].id;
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
  }, [syncMissingMusicToServer]);

  const syncPermanentProgressToServer = useCallback(
    async (
      ent: EntertainmentState,
      opts?: { explicitEquip?: boolean; useKeepalive?: boolean }
    ) => {
      try {
        const res = await fetch('/api/permanent-progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: opts?.useKeepalive ?? true,
          body: JSON.stringify({
            ownedAvatarFrames: ent.ownedAvatarFrames || [],
            equippedAvatarFrameId: ent.equippedAvatarFrameId ?? null,
            checkedDaysByMonth: ent.checkedDaysByMonth || {},
            checkInStreak: ent.checkInStreak || 0,
            explicitEquip: opts?.explicitEquip === true,
          }),
        });
        if (!res.ok) return;
        const serverSaved = (await res.json()) as PermanentProgressVault;
        if (serverSaved && typeof serverSaved === 'object') {
          serverPermanentProgressRef.current = serverSaved;
          writePermanentProgressVault(serverSaved, {
            explicitEquip: opts?.explicitEquip === true,
          });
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
      const res = await fetch('/api/permanent-progress', {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) return;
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
      const serverEquipped =
        typeof serverData.equippedAvatarFrameId === 'string'
          ? serverData.equippedAvatarFrameId
          : null;

      const normalizedServer: PermanentProgressVault = {
        ownedAvatarFrames: serverFrames,
        equippedAvatarFrameId: serverEquipped,
        checkedDaysByMonth: serverCheckedByMonth,
        checkInStreak: serverStreak,
        updatedAt:
          typeof serverData.updatedAt === 'number' ? serverData.updatedAt : Date.now(),
      };
      serverPermanentProgressRef.current = normalizedServer;

      if (!dbHydratedRef.current) {
        return;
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
        equipRestored
      ) {
        entertainmentRef.current = mergedEnt;
        setEntertainment(mergedEnt);
        writePermanentProgressVault(mergedEnt);
        void dbService.saveEntertainment(mergedEnt);
      }

      // Self-heal server disk if local storage has frames or check-in days server doesn't have yet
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

      if (
        localHasMoreFrames ||
        localHasMoreCheckedDays ||
        localHasEquipMissingOnServer ||
        mergedEnt.checkInStreak > serverStreak
      ) {
        void syncPermanentProgressToServer(mergedEnt);
      }
    } catch {
      // Keep cached local vault & IDB cleanly when offline
    } finally {
      window.clearTimeout(timer);
    }
  }, [syncPermanentProgressToServer]);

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

      const cleanedEntertainment: EntertainmentState = {
        ...normalizedEnt,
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
            ? normalizedEnt.dailyQuests
            : createFreshDailyQuests(),
      };
      const permanentRecoveredFromVaultOrServer =
        (normalizedEnt.ownedAvatarFrames?.length ?? 0) >
          (data.entertainment.ownedAvatarFrames?.length ?? 0) ||
        JSON.stringify(normalizedEnt.checkedDaysByMonth || {}) !==
          JSON.stringify(data.entertainment.checkedDaysByMonth || {}) ||
        normalizedEnt.checkInStreak !== data.entertainment.checkInStreak ||
        normalizedEnt.equippedAvatarFrameId !== data.entertainment.equippedAvatarFrameId;

      if (
        shouldResetQuests ||
        needsQuestDateInit ||
        remoteMusic ||
        mergedMusic.serverMissingCustomTracks.length > 0 ||
        permanentRecoveredFromVaultOrServer
      ) {
        void dbService.saveEntertainment(cleanedEntertainment);
      }
      writePermanentProgressVault(cleanedEntertainment);

      if (isAdminRef.current && mergedMusic.serverMissingCustomTracks.length > 0) {
        void syncMissingMusicToServer(
          effectiveTracks,
          effectiveDeletedPresetIds,
          effectiveDeletedTrackIds
        );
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
        if (
          localHasMoreFrames ||
          localHasMoreChecked ||
          localHasEquipMissing ||
          cleanedEntertainment.checkInStreak > remotePermanent.checkInStreak
        ) {
          void syncPermanentProgressToServer(cleanedEntertainment);
        }
      }

      // If remote public catalog already hydrated faster than IDB, only merge local favorite flags and collection tombstones
      const mergedLocalDeletedCols = sanitizeDeletedCollectionIds([
        ...deletedCollectionIdsRef.current,
        ...data.deletedCollectionIds,
      ]);
      deletedCollectionIdsRef.current = mergedLocalDeletedCols;
      setDeletedCollectionIds(mergedLocalDeletedCols);

      if (serverCatalogInitializedRef.current) {
        const localFavIds = new Set(data.characters.filter((c) => c.favorite).map((c) => c.id));
        if (localFavIds.size > 0) {
          setCharacters((prev) =>
            prev.map((c) => (localFavIds.has(c.id) ? { ...c, favorite: true } : c))
          );
        }
        if (mergedLocalDeletedCols.length > 0) {
          setCollections((prev) => {
            const cleaned = filterDeletedCollections(prev, mergedLocalDeletedCols);
            if (cleaned.length !== prev.length) {
              collectionsRef.current = cleaned;
              void dbService.saveCollections(cleaned);
            }
            return cleaned;
          });
        }
      } else {
        const cleanedCollections = filterDeletedCollections(
          data.collections,
          mergedLocalDeletedCols
        );
        setCharacters(data.characters);
        collectionsRef.current = cleanedCollections;
        setCollections(cleanedCollections);
        setWorlds(data.worlds);
        setTags(data.tags);
        setDeletedTagNames(data.deletedTagNames);
      }

      setTemplates(data.templates);
      setChats(data.chats);
      setSettings(data.settings);
      entertainmentRef.current = cleanedEntertainment;
      setEntertainment(cleanedEntertainment);
      ensureLeaderboardBaseline(cleanedEntertainment);
      setBackups(data.backups);
      setCurrentTrackId((prev) => prev || effectiveTracks[0]?.id || '');
      dbHydratedRef.current = true;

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
    } finally {
      setLoading(false);
    }

    await remoteSyncPromise;
  }, [
    refreshPublicCatalog,
    refreshSharedMusicTracks,
    refreshPermanentProgress,
    syncMissingMusicToServer,
    syncPermanentProgressToServer,
  ]);

  // Automatically reset Daily Mission & unlock today's Check-In every day at 00:00 local midnight (for both Admin & Guests)
  useEffect(() => {
    const checkAndResetDailyQuests = () => {
      if (!dbHydratedRef.current) return;
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const currentMonthKey = getCheckInMonthKey(now.getFullYear(), now.getMonth() + 1);
      const prev = entertainmentRef.current;
      const needsQuestReset = prev.dailyQuestsDate !== todayKey;
      const needsCheckInMonthSync = prev.checkInMonth !== currentMonthKey;
      if (!needsQuestReset && !needsCheckInMonthSync) return;

      const shouldWipe = Boolean(prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey);
      const prevByMonth = prev.checkedDaysByMonth || (prev.checkInMonth ? { [prev.checkInMonth]: prev.checkedDays || [] } : {});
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
        dailyQuests: shouldWipe
          ? createFreshDailyQuests()
          : Array.isArray(prev.dailyQuests) && prev.dailyQuests.length > 0
            ? prev.dailyQuests
            : createFreshDailyQuests(),
      };
      setEntertainment(next);
      void dbService.saveEntertainment(next);
      if (shouldWipe) {
        pushToast('🌙 Đã sang 00:00 ngày mới! Đã reset Daily Mission & mở khóa điểm danh hôm nay!', 'sparkle');
      }
    };

    checkAndResetDailyQuests();

    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      0,
      250
    );
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
    const midnightTimer = window.setTimeout(checkAndResetDailyQuests, msUntilMidnight);
    const intervalId = window.setInterval(checkAndResetDailyQuests, 15000);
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
    }, 45000);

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

  // Whenever Admin logs in / restores session, reconcile & self-heal any local tracks missing from server
  useEffect(() => {
    if (adminStatus.authenticated) {
      void refreshSharedMusicTracks();
    }
  }, [adminStatus.authenticated, refreshSharedMusicTracks]);

  const publishCatalogNow = useCallback(
    (overrides?: {
      characters?: Character[];
      collections?: CollectionItem[];
      deletedCollectionIds?: string[];
      worlds?: WorldItem[];
      tags?: TagItem[];
      deletedTagNames?: string[];
      useKeepalive?: boolean;
    }) => {
      if (!isAdminRef.current) return;
      const bodyStr = JSON.stringify({
        characters: overrides?.characters ?? charactersRef.current,
        collections: overrides?.collections ?? collectionsRef.current,
        deletedCollectionIds: overrides?.deletedCollectionIds ?? deletedCollectionIdsRef.current,
        worlds: overrides?.worlds ?? worldsRef.current,
        tags: overrides?.tags ?? tagsRef.current,
        deletedTagNames: overrides?.deletedTagNames ?? deletedTagNamesRef.current,
      });
      // Browser fetch keepalive caps payload around 64KB; use it when safe so instant reloads never drop the request
      const allowKeepalive = Boolean(overrides?.useKeepalive) && bodyStr.length < 60000;
      void fetch('/api/public/catalog', {
        method: 'PUT',
        credentials: 'same-origin',
        keepalive: allowKeepalive,
        headers: getAdminRequestHeaders({ 'Content-Type': 'application/json' }),
        body: bodyStr,
      })
        .then(async (r) => {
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
          }
        })
        .catch(() => {
          // Ignore transient network errors
        });
    },
    [getAdminRequestHeaders]
  );

  // Flush any debounced entertainment, settings, or catalog save before tab closes
  useEffect(() => {
    const flushPendingSaves = () => {
      if (entSaveTimerRef.current) {
        window.clearTimeout(entSaveTimerRef.current);
        entSaveTimerRef.current = null;
        void dbService.saveEntertainment(entertainmentRef.current);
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
    };
    window.addEventListener('pagehide', flushPendingSaves);
    window.addEventListener('beforeunload', flushPendingSaves);
    return () => {
      window.removeEventListener('pagehide', flushPendingSaves);
      window.removeEventListener('beforeunload', flushPendingSaves);
      flushPendingSaves();
    };
  }, [publishCatalogNow]);

  // Automatically publish Chủ Tiệm's catalog changes to server so ALL guest emails see them
  useEffect(() => {
    if (!adminStatus.authenticated || !dbHydratedRef.current) return;
    if (publishTimerRef.current) {
      window.clearTimeout(publishTimerRef.current);
    }
    publishTimerRef.current = window.setTimeout(() => {
      publishTimerRef.current = null;
      publishCatalogNow();
    }, 500);
    return () => {
      if (publishTimerRef.current) {
        window.clearTimeout(publishTimerRef.current);
      }
    };
  }, [
    adminStatus.authenticated,
    characters,
    collections,
    deletedCollectionIds,
    worlds,
    tags,
    deletedTagNames,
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

    const customTextHex =
      settings.customText?.enabled && settings.customText.textHex
        ? normalizeHex(settings.customText.textHex)
        : null;

    if (settings.customTheme?.enabled && settings.customTheme.primaryHex) {
      const derived = deriveCustomThemeVars(
        settings.customTheme.primaryHex,
        isDark,
        settings.customTheme.customBgHex
      );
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
      root.style.setProperty('--tbgm-primary', preset.primary);
      root.style.setProperty('--tbgm-primary-hover', preset.primaryHover);
      root.style.setProperty('--tbgm-secondary', preset.secondary);
      root.style.setProperty('--tbgm-bg', isDark ? preset.bgDark : preset.bgLight);
      root.style.setProperty('--tbgm-card', isDark ? preset.cardDark : preset.cardLight);
      root.style.setProperty('--tbgm-border', isDark ? preset.borderDark : preset.borderLight);
      root.style.setProperty('--tbgm-text', customTextHex || (isDark ? '#1e40af' : preset.textLight));
      root.style.setProperty('--tbgm-muted', customTextHex || (isDark ? '#1d4ed8' : '#6c4654'));
    }

    if (customTextHex) {
      root.classList.add('custom-text-active');
      root.style.setProperty('--tbgm-custom-text', customTextHex);
    } else {
      root.classList.remove('custom-text-active');
      root.style.removeProperty('--tbgm-custom-text');
    }

    const activeFont = getWebFontById(settings.customText?.fontId);
    root.style.setProperty('--tbgm-font-display', activeFont.cssFamily);
    root.style.setProperty('--tbgm-font-body', activeFont.cssFamily);

    const fontMap = { sm: '14px', md: '15.5px', lg: '17px' };
    root.style.fontSize = fontMap[settings.fontSize] || '15.5px';
  }, [settings.theme, settings.accent, settings.customTheme, settings.customText, settings.fontSize]);

  // Continuous Random Background Color Cycling
  useEffect(() => {
    if (!settings.randomBg.enabled || !settings.animationsEnabled) return;
    const intervalMs = Math.max(3, settings.randomBg.speedSeconds) * 1000;
    const timer = window.setInterval(() => {
      setBgIndex((prev) => prev + 1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [settings.randomBg.enabled, settings.randomBg.speedSeconds, settings.animationsEnabled]);

  const activeDynamicBg = useMemo(() => {
    // When user picks a custom color from the unlimited palette, harmonize the full page background immediately
    if (settings.customTheme?.enabled && settings.customTheme.primaryHex) {
      const derived = deriveCustomThemeVars(
        settings.customTheme.primaryHex,
        settings.theme === 'dark',
        settings.customTheme.customBgHex
      );
      return derived.bgGradient;
    }

    const featureKey =
      route === 'entertainment' && activeEntertainmentLocation
        ? `loc:${activeEntertainmentLocation}`
        : `route:${route}`;
    const override = settings.randomBg.featureOverrides[featureKey];
    if (override) return override;

    if (!settings.randomBg.enabled) return '';

    const palette = settings.randomBg.customPalette;
    if (palette.length > 0 && bgIndex % 2 === 0) {
      return palette[bgIndex % palette.length];
    }

    // Unlimited smooth procedural pastel/dreamy color generation!
    const hue1 = (bgIndex * 47 + 335) % 360;
    const hue2 = (hue1 + 38) % 360;
    const hue3 = (hue1 + 85) % 360;
    if (settings.theme === 'dark') {
      if (settings.randomBg.gradientMode) {
        return `linear-gradient(135deg, hsl(${hue1}, 32%, 13%) 0%, hsl(${hue2}, 30%, 16%) 55%, hsl(${hue3}, 28%, 14%) 100%)`;
      }
      return `hsl(${hue1}, 30%, 14%)`;
    }
    if (settings.randomBg.gradientMode) {
      return `linear-gradient(135deg, hsl(${hue1}, 95%, 97%) 0%, hsl(${hue2}, 90%, 95%) 55%, hsl(${hue3}, 92%, 97%) 100%)`;
    }
    return `hsl(${hue1}, 90%, 96%)`;
  }, [
    route,
    activeEntertainmentLocation,
    settings.customTheme,
    settings.randomBg,
    settings.theme,
    bgIndex,
  ]);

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
      entertainment.musicTracks.find((t) => t.id === currentTrackId) ||
      entertainment.musicTracks[0],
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
      setMusicAwaitingInteraction(false);
      return;
    }

    if (!activeTrackYoutubeId) {
      bakeryAudio.setVolume(musicVolume);
      bakeryAudio.start(activeTrackPreset, () => {
        if (userPausedMusicRef.current) return;
        const list = entertainmentRef.current.musicTracks;
        if (list.length <= 1) return;
        setCurrentTrackId((prevId) => {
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
      setIsMusicQuietWindow(quiet);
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
    const intervalId = window.setInterval(evaluateMusicSchedule, 10_000);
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
      try {
        const res = await fetch('/api/admin/claim', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'TBGM-Admin' },
          cache: 'no-store',
          body: JSON.stringify({ email, passcode }),
        });
        const data = (await res.json()) as {
          authenticated?: boolean;
          token?: string;
          message?: string;
          error?: string;
        };
        if (!res.ok || !data.token) {
          return { ok: false, message: data.error || 'Không thể khởi tạo quyền Chủ Tiệm.' };
        }
        adminAuthSeqRef.current = Math.max(adminAuthSeqRef.current, seq) + 1;
        adminTokenRef.current = data.token;
        isAdminRef.current = true;
        setAdminStatus({ authenticated: true, needsFirstRunClaim: false, envConfigured: false });
        setAdminModalOpen(false);
        void refreshPublicCatalog(false);
        pushToast(data.message || 'Đã khóa cố định quyền Chủ Tiệm Bánh!', 'sparkle');
        return { ok: true, message: data.message || 'Thành công!' };
      } catch {
        return { ok: false, message: 'Lỗi kết nối máy chủ. Hãy thử bấm lại nhé!' };
      }
    },
    [pushToast, refreshPublicCatalog]
  );

  const loginAdminPasscode = useCallback(
    async (email: string, passcode: string) => {
      const seq = ++adminAuthSeqRef.current;
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'TBGM-Admin' },
          cache: 'no-store',
          body: JSON.stringify({ email, passcode }),
        });
        const data = (await res.json()) as {
          authenticated?: boolean;
          needsFirstRunClaim?: boolean;
          token?: string;
          message?: string;
          error?: string;
        };
        if (!res.ok || !data.token) {
          if (data.needsFirstRunClaim) {
            setAdminStatus({ authenticated: false, needsFirstRunClaim: true, envConfigured: false });
          }
          return { ok: false, message: data.error || 'Thông tin Chủ Tiệm chưa đúng.' };
        }
        adminAuthSeqRef.current = Math.max(adminAuthSeqRef.current, seq) + 1;
        adminTokenRef.current = data.token;
        isAdminRef.current = true;
        setAdminStatus((prev) => ({ ...prev, authenticated: true, needsFirstRunClaim: false }));
        setAdminModalOpen(false);
        void refreshPublicCatalog(false);
        pushToast(data.message || 'Chào mừng Chủ Tiệm — Quyền quản lý đã khóa cố định!', 'sparkle');
        return { ok: true, message: data.message || 'Đăng nhập thành công!' };
      } catch {
        return { ok: false, message: 'Lỗi kết nối máy chủ. Hãy thử bấm lại nhé!' };
      }
    },
    [pushToast, refreshPublicCatalog]
  );

  const logoutAdmin = useCallback(async () => {
    setAdminModalOpen(false);
    pushToast(
      'Quyền Chủ Tiệm đã được khóa cố định vĩnh viễn sau khi đăng nhập — không chuyển về chế độ Khách.',
      'info'
    );
  }, [pushToast]);

  const setRoute = useCallback(
    (r: AppRoute) => {
      if ((r === 'editor' || r === 'image-vault') && !isAdmin) {
        return;
      }
      setRouteState(r);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAdmin]
  );

  const openCharacterDetail = useCallback(
    (id: string) => {
      setSelectedCharacterId(id);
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
      let savedChar: Character = { ...char, updatedAt: now };

      setCharacters((prev) => {
        const exists = prev.find((c) => c.id === char.id);
        let next: Character[];
        if (exists) {
          const { versions: oldVersions, ...prevSnapshot } = exists;
          const nextVerNum = (oldVersions?.length || 0) + 1;
          const newVersion = {
            id: `ver-${now}`,
            versionNumber: nextVerNum,
            timestamp: now,
            summary: changeSummary,
            snapshot: prevSnapshot,
          };
          savedChar = {
            ...char,
            updatedAt: now,
            versions: [newVersion, ...(oldVersions || [])].slice(0, 15),
          };
          next = prev.map((c) => (c.id === char.id ? savedChar : c));
        } else {
          savedChar = { ...char, createdAt: now, updatedAt: now, versions: [] };
          next = [savedChar, ...prev];
        }
        void dbService.saveCharacters(next);
        return next;
      });

      // Auto-register any newly typed custom tags
      if (char.tags.length > 0) {
        setTags((prev) => {
          const existingNames = new Set(prev.map((t) => t.name.toLowerCase()));
          const additions: TagItem[] = [];
          char.tags.forEach((rawTagName, idx) => {
            const tagName = rawTagName.trim();
            if (!tagName) return;
            const key = tagName.toLowerCase();
            if (!existingNames.has(key)) {
              existingNames.add(key);
              additions.push({
                id: `tag-custom-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
                name: tagName,
                color: '#ffe0ec',
                icon: '🧁',
              });
            }
          });
          if (additions.length === 0) return prev;
          const next = [...prev, ...additions];
          void dbService.saveTags(next);
          return next;
        });
      }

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
      pushToast(`Đã cất nhân vật vào Tiệm Bánh Giấc Mơ! (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      return true;
    },
    [requireAdmin, pushToast]
  );

  const deleteCharacter = useCallback(
    async (id: string) => {
      if (!requireAdmin('xóa nhân vật')) return false;
      setCharacters((prev) => {
        const next = prev.filter((c) => c.id !== id);
        void dbService.saveCharacters(next);
        return next;
      });
      setCollections((prev) => {
        const next = prev.map((col) => ({
          ...col,
          characterIds: col.characterIds.filter((cid) => cid !== id),
        }));
        void dbService.saveCollections(next);
        return next;
      });
      pushToast('Đã lấy chiếc bánh khỏi kệ.', 'info');
      return true;
    },
    [requireAdmin, pushToast]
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
      setCharacters((prev) => {
        const next = [copy, ...prev];
        void dbService.saveCharacters(next);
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
      pushToast(`Đã nướng bản sao "${copy.name}" (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      return copy;
    },
    [requireAdmin, pushToast]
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
    setCharacters((prev) => {
      const next = prev.filter((c) => !c.isDemo);
      void dbService.saveCharacters(next);
      return next;
    });
    pushToast('Đã dọn sạch toàn bộ nhân vật Demo!', 'info');
  }, [requireAdmin, pushToast]);

  // ============================================================================
  // Tags, Collections, Worlds, Templates (Admin only)
  // ============================================================================
  const saveTag = useCallback(
    (tag: TagItem) => {
      if (!requireAdmin('quản lý tag')) return false;
      const cleanName = tag.name.trim();
      if (!cleanName) return false;
      const normalized = cleanName.toLowerCase();
      setTags((prev) => {
        const existsById = prev.some((t) => t.id === tag.id);
        const existsByName = prev.some((t) => t.name.toLowerCase() === normalized && t.id !== tag.id);
        if (existsByName) return prev;
        const cleanTag = { ...tag, name: cleanName };
        const next = existsById
          ? prev.map((t) => (t.id === tag.id ? cleanTag : t))
          : [cleanTag, ...prev];
        void dbService.saveTags(next);
        return next;
      });
      setDeletedTagNames((prev) => {
        if (!prev.includes(normalized)) return prev;
        const next = prev.filter((n) => n !== normalized);
        void dbService.saveDeletedTagNames(next);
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
      pushToast(`Đã lưu tag "${cleanName}" (+${starReward.totalCount} Star ⭐) ♡`, 'success');
      return true;
    },
    [requireAdmin, pushToast]
  );

  const deleteTag = useCallback(
    (id: string) => {
      if (!requireAdmin('xóa tag')) return false;
      const target = tagsRef.current.find((t) => t.id === id);
      setTags((prev) => {
        const next = prev.filter((t) => t.id !== id);
        void dbService.saveTags(next);
        return next;
      });
      if (target) {
        const key = target.name.trim().toLowerCase();
        setDeletedTagNames((prev) => {
          if (prev.includes(key)) return prev;
          const next = [...prev, key];
          void dbService.saveDeletedTagNames(next);
          return next;
        });
        pushToast(`Đã xóa vĩnh viễn tag "${target.name}"!`, 'info');
      } else {
        pushToast('Đã xóa tag.', 'info');
      }
      return true;
    },
    [requireAdmin, pushToast]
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
        const next = updater(prev);
        if (settingsSaveTimerRef.current !== null) {
          window.clearTimeout(settingsSaveTimerRef.current);
        }
        settingsSaveTimerRef.current = window.setTimeout(() => {
          settingsSaveTimerRef.current = null;
          void dbService.saveSettings(next);
        }, 350);
        return next;
      });
      return true;
    },
    [requireAdmin]
  );

  const getExportPayload = useCallback(
    (): ExportPayload => ({
      exportVersion: '1.0.0',
      createdAt: Date.now(),
      characters: charactersRef.current,
      collections: collectionsRef.current,
      tags: tagsRef.current,
      worlds: worldsRef.current,
      templates: templatesRef.current,
      settings: settingsRef.current,
      entertainment: entertainmentRef.current,
    }),
    []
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
      if (!requireAdmin('nhập / khôi phục dữ liệu')) return { importedCount: 0 };
      let importedCount = 0;

      if (Array.isArray(payload.characters)) {
        setCharacters((prev) => {
          const map = new Map(prev.map((c) => [c.id, c]));
          payload.characters!.forEach((incoming) => {
            if (!incoming || !incoming.name) return;
            const exists = map.has(incoming.id);
            if (!exists) {
              map.set(incoming.id, incoming);
              importedCount++;
            } else if (conflictMode === 'overwrite') {
              map.set(incoming.id, incoming);
              importedCount++;
            } else if (conflictMode === 'duplicate') {
              const dupId = `char-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
              map.set(dupId, { ...incoming, id: dupId, name: `${incoming.name} — Bản sao` });
              importedCount++;
            }
          });
          const next = Array.from(map.values());
          void dbService.saveCharacters(next);
          return next;
        });
      }

      if (Array.isArray(payload.collections)) {
        const restoredIds = new Set(payload.collections.map((c) => c.id));
        const nextDeletedCols = deletedCollectionIdsRef.current.filter(
          (id) => !restoredIds.has(id)
        );
        deletedCollectionIdsRef.current = nextDeletedCols;
        setDeletedCollectionIds(nextDeletedCols);
        void dbService.saveDeletedCollectionIds(nextDeletedCols);

        collectionsRef.current = payload.collections;
        setCollections(payload.collections);
        void dbService.saveCollections(payload.collections);
      }
      if (Array.isArray(payload.worlds)) {
        setWorlds(payload.worlds);
        void dbService.saveWorlds(payload.worlds);
      }
      if (Array.isArray(payload.tags)) {
        const cleanTags = mergeAndDedupeTags(payload.tags, deletedTagNames);
        setTags(cleanTags);
        void dbService.saveTags(cleanTags);
      }
      if (Array.isArray(payload.templates)) {
        setTemplates(payload.templates);
        void dbService.saveTemplates(payload.templates);
      }
      if (payload.settings) {
        setSettings(payload.settings);
        void dbService.saveSettings(payload.settings);
      }
      if (payload.entertainment && typeof payload.entertainment === 'object') {
        const currentEnt = entertainmentRef.current;
        const normalizedEnt = normalizeEntertainmentState(payload.entertainment, {
          fallbackOwnedFrames: currentEnt.ownedAvatarFrames,
          fallbackEquippedFrameId: currentEnt.equippedAvatarFrameId,
          extraCheckedDaysByMonth: currentEnt.checkedDaysByMonth,
          extraCheckInStreak: currentEnt.checkInStreak,
        });
        entertainmentRef.current = normalizedEnt;
        setEntertainment(normalizedEnt);
        writePermanentProgressVault(normalizedEnt);
        void dbService.saveEntertainment(normalizedEnt);
        void syncPermanentProgressToServer(normalizedEnt, { useKeepalive: true });
      }

      pushToast(`Đã khôi phục dữ liệu thành công (${importedCount} nhân vật)! ♡`, 'sparkle');
      return { importedCount };
    },
    [requireAdmin, pushToast, deletedTagNames, syncPermanentProgressToServer]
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
      let unlockedBadgesToastQueue: MemoryBadgeDef[] = [];
      let permanentDelta: { next: EntertainmentState; explicitEquip: boolean } | null = null;
      setEntertainment((prev) => {
        const updatedRaw = updater(prev);
        const evaluated = evaluateMemoryBadges(updatedRaw);
        if (evaluated.newlyUnlocked.length > 0) {
          unlockedBadgesToastQueue = evaluated.newlyUnlocked;
        }
        // Protect permanent ownedAvatarFrames & checkedDaysByMonth monotonically against accidental shrink
        const safeOwnedFrames = Array.from(
          new Set([
            ...(prev.ownedAvatarFrames || []),
            ...(updatedRaw.ownedAvatarFrames || []),
          ])
        );
        const prevCheckedByMonth =
          prev.checkedDaysByMonth ||
          (prev.checkInMonth ? { [prev.checkInMonth]: prev.checkedDays || [] } : {});
        const updatedCheckedByMonth =
          updatedRaw.checkedDaysByMonth ||
          (updatedRaw.checkInMonth
            ? { [updatedRaw.checkInMonth]: updatedRaw.checkedDays || [] }
            : {});
        const mergedCheckedByMonth: Record<string, number[]> = {};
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
        const safeCheckInStreak = Math.max(
          totalCheckedCount,
          prev.checkInStreak || 0,
          updatedRaw.checkInStreak || 0
        );
        const activeMonthKey = updatedRaw.checkInMonth || prev.checkInMonth;
        const safeCurrentCheckedDays =
          mergedCheckedByMonth[activeMonthKey] || updatedRaw.checkedDays || [];

        const next: EntertainmentState =
          evaluated.newlyUnlocked.length > 0
            ? {
                ...updatedRaw,
                ownedAvatarFrames: safeOwnedFrames,
                checkedDays: safeCurrentCheckedDays,
                checkedDaysByMonth: mergedCheckedByMonth,
                checkInStreak: safeCheckInStreak,
                memoryBadges: evaluated.nextMemoryBadges,
                badges: evaluated.nextBadges,
              }
            : {
                ...updatedRaw,
                ownedAvatarFrames: safeOwnedFrames,
                checkedDays: safeCurrentCheckedDays,
                checkedDaysByMonth: mergedCheckedByMonth,
                checkInStreak: safeCheckInStreak,
                memoryBadges:
                  updatedRaw.memoryBadges || evaluated.nextMemoryBadges,
              };

        const framesChanged =
          (prev.ownedAvatarFrames || []).join('|') !==
          (next.ownedAvatarFrames || []).join('|');
        const equipChanged =
          (prev.equippedAvatarFrameId || null) !== (next.equippedAvatarFrameId || null);
        const checkInChanged =
          prev.checkInStreak !== next.checkInStreak ||
          JSON.stringify(prevCheckedByMonth) !== JSON.stringify(mergedCheckedByMonth);

        entertainmentRef.current = next;
        if (framesChanged || equipChanged || checkInChanged) {
          permanentDelta = { next, explicitEquip: equipChanged };
          if (entSaveTimerRef.current) {
            window.clearTimeout(entSaveTimerRef.current);
            entSaveTimerRef.current = null;
          }
        } else {
          if (entSaveTimerRef.current) {
            window.clearTimeout(entSaveTimerRef.current);
          }
          entSaveTimerRef.current = window.setTimeout(() => {
            entSaveTimerRef.current = null;
            void dbService.saveEntertainment(entertainmentRef.current);
          }, 600);
        }
        return next;
      });
      if (permanentDelta) {
        const delta = permanentDelta as { next: EntertainmentState; explicitEquip: boolean };
        writePermanentProgressVault(delta.next, {
          explicitEquip: delta.explicitEquip,
        });
        void dbService.saveEntertainment(delta.next);
        void syncPermanentProgressToServer(delta.next, {
          explicitEquip: delta.explicitEquip,
          useKeepalive: true,
        });
      }
      if (unlockedBadgesToastQueue.length > 0) {
        const badgeList = unlockedBadgesToastQueue;
        window.setTimeout(() => {
          if (badgeList.length === 1) {
            const b = badgeList[0];
            pushToast(
              `🏅 Mở khóa Huy hiệu Kỷ niệm mới: ${b.emoji} ${b.title}!`,
              'sparkle'
            );
          } else {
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
    },
    [pushToast]
  );

  const savePromptItem = useCallback(
    (prompt: PromptItem): boolean => {
      if (!requireAdmin('quản lý kho lệnh')) return false;
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      updateEntertainment((prev) => {
        const list = prev.prompts || [];
        const existing = list.find((p) => p.id === prompt.id);
        let rawNext: PromptItem[];
        if (existing) {
          const merged: PromptItem = {
            ...existing,
            ...prompt,
            createdAt: existing.createdAt ?? prompt.createdAt ?? Date.now(),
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
            createdAt: prompt.createdAt ?? Date.now(),
            orderIndex: prompt.orderIndex ?? sameCatMax + 1,
            useCount: prompt.useCount ?? 0,
          };
          rawNext = [...list, created];
        }
        return {
          ...prev,
          prompts: normalizeLockedPrompts(rawNext),
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
      });
      pushToast(`Đã lưu lệnh "${prompt.title}" vào kho! (+${starReward.totalCount} Star ⭐) ♡`, 'sparkle');
      return true;
    },
    [requireAdmin, updateEntertainment, pushToast]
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
      updateEntertainment((prev) => ({
        ...prev,
        prompts: normalizeLockedPrompts(
          (prev.prompts || []).map((p) =>
            p.category === category && p.folderName === oldName
              ? { ...p, folderName: cleanNew }
              : p
          )
        ),
      }));
      pushToast(`Đã đổi tên thư mục thành "${cleanNew}"! ♡`, 'sparkle');
      return true;
    },
    [requireAdmin, updateEntertainment, pushToast]
  );

  const deletePromptItem = useCallback(
    (id: string): boolean => {
      if (!requireAdmin('xóa lệnh trong kho')) return false;
      updateEntertainment((prev) => ({
        ...prev,
        prompts: normalizeLockedPrompts(
          (prev.prompts || []).filter((p) => p.id !== id)
        ),
      }));
      pushToast('Đã xóa lệnh khỏi kho lưu trữ.', 'info');
      return true;
    },
    [requireAdmin, updateEntertainment, pushToast]
  );

  const saveCustomCharImage = useCallback(
    (img: CustomCharImage): boolean => {
      if (!requireAdmin('quản lý kho ảnh nhân vật')) return false;
      const starReward = rollRandomStarRewards(rollQuestStarCount());
      updateEntertainment((prev) => {
        const list = prev.customCharacterImages || [];
        const exists = list.some((item) => item.id === img.id);
        const nextList = exists
          ? list.map((item) => (item.id === img.id ? img : item))
          : [img, ...list];
        return {
          ...prev,
          customCharacterImages: nextList,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
      });
      pushToast(`Đã lưu ảnh "${img.title}" vào kho! (+${starReward.totalCount} Star ⭐) 🖼️`, 'sparkle');
      return true;
    },
    [requireAdmin, updateEntertainment, pushToast]
  );

  const deleteCustomCharImage = useCallback(
    (id: string): boolean => {
      if (!requireAdmin('xóa ảnh trong kho')) return false;
      updateEntertainment((prev) => ({
        ...prev,
        customCharacterImages: (prev.customCharacterImages || []).filter((item) => item.id !== id),
      }));
      pushToast('Đã xóa ảnh khỏi kho lưu trữ.', 'info');
      return true;
    },
    [requireAdmin, updateEntertainment, pushToast]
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
    }): { dreamTotal: number; candyTotal: number; starTotal: number } => {
      const dreamRoll = rollRandomDreamRewards();
      const candyTotal = rollQuestCandyCount();
      const candyReward = rollRandomCandyRewards(candyTotal);
      const starTotal = rollQuestStarCount();
      const starReward = rollRandomStarRewards(starTotal);

      let newlyCompletedQuestTitle: string | null = null;
      updateEntertainment((prev) => {
        const nextExp = prev.exp + exp;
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
        bakeryAudio.playBakeryBell('mission');
      } else {
        bakeryAudio.playChime(1046.5);
      }
      pushToast(
        toastText
          ? `${toastText} (+${dreamRoll.totalCount} Dream 🍬 · +${candyTotal} Candy · +${starTotal} Star ⭐)`
          : `Nhận +${dreamRoll.totalCount} Dream 🍬 · +${candyTotal} Candy · +${starTotal} Star ⭐ & +${exp} EXP${item ? ` + ${item.emoji} ${item.name}` : ''}! ✨`,
        'sparkle'
      );
      return { dreamTotal: dreamRoll.totalCount, candyTotal, starTotal };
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

      const curEnt = entertainmentRef.current;
      const curMonthDays =
        curEnt.checkedDaysByMonth?.[safeMonthKey] ||
        (curEnt.checkInMonth === safeMonthKey ? curEnt.checkedDays : []);

      if (curMonthDays.includes(day)) {
        pushToast(
          `Bạn đã điểm danh ngày ${String(day).padStart(2, '0')}/${String(targetMonth).padStart(2, '0')} rồi nhé!`,
          'info'
        );
        return false;
      }

      const monthRewards = getMonthlyRewardsForMonth(targetYear, targetMonth);
      const reward = monthRewards[day - 1] || monthRewards[0];
      const dreamRoll = rollRandomDreamRewards();
      const candyTotal = rollQuestCandyCount();
      const candyReward = rollRandomCandyRewards(candyTotal);
      const starTotal = rollQuestStarCount();
      const starReward = rollRandomStarRewards(starTotal);

      updateEntertainment((prev) => {
        const baseByMonth =
          prev.checkedDaysByMonth ||
          (prev.checkInMonth ? { [prev.checkInMonth]: prev.checkedDays || [] } : {});
        const prevMonthDays = baseByMonth[safeMonthKey] || [];
        const nextMonthDays = Array.from(new Set([...prevMonthDays, day])).sort((a, b) => a - b);
        const nextCheckedDaysByMonth: Record<string, number[]> = {
          ...baseByMonth,
          [safeMonthKey]: nextMonthDays,
        };
        const nextCurrentDays = nextCheckedDaysByMonth[currentMonthKey] || [];
        const totalYearChecked = Object.entries(nextCheckedDaysByMonth).reduce(
          (sum, [k, arr]) => (k.startsWith(`${curYear}-`) ? sum + arr.length : sum),
          0
        );

        const nextInv = [...prev.inventory];
        if (reward.bonusItem) {
          const itemId = `checkin-item-${day}`;
          const idx = nextInv.findIndex((i) => i.id === itemId);
          if (idx >= 0) nextInv[idx] = { ...nextInv[idx], quantity: nextInv[idx].quantity + 1 };
          else {
            nextInv.unshift({
              id: itemId,
              name: reward.bonusItem,
              emoji: reward.emoji,
              category: 'magic',
              quantity: 1,
              description: `Hộp quà điểm danh mốc ngày ${day} trong tháng — bấm mở xem & nhận quà ngẫu nhiên!`,
              rarity: day === monthRewards.length ? 'Huyền Thoại' : 'Sử Thi',
            });
          }
        } else {
          const idx = nextInv.findIndex((i) => i.id === CHECKIN_DAILY_BOX_ID);
          if (idx >= 0) {
            nextInv[idx] = { ...nextInv[idx], quantity: nextInv[idx].quantity + 1 };
          } else {
            nextInv.unshift({
              id: CHECKIN_DAILY_BOX_ID,
              name: 'Hộp Quà Điểm Danh',
              emoji: '🎁',
              category: 'magic',
              quantity: 1,
              description: 'Hộp quà nhận được khi điểm danh hằng ngày — bấm mở xem & nhận quà ngẫu nhiên!',
              rarity: 'Hiếm',
            });
          }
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

        const nextExp = prev.exp + 40;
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
          checkInStreak: totalYearChecked,
          inventory: nextInv,
        };
      });

      bakeryAudio.playChime(1174.66);
      const grantedBoxName = reward.bonusItem || 'Hộp Quà Điểm Danh';
      pushToast(
        `Điểm danh ${String(day).padStart(2, '0')}/${String(targetMonth).padStart(2, '0')}/${targetYear} thành công! +${dreamRoll.totalCount} Dream 🍬 · +${candyTotal} Candy · +${starTotal} Star ⭐ & 1 × ${grantedBoxName} 🎁`,
        'sparkle'
      );
      return true;
    },
    [updateEntertainment, pushToast]
  );

  const claimAllUnlockedCheckIns = useCallback((): number => {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;
    const currentMonthKey = getCheckInMonthKey(curYear, curMonth);
    const curEnt = entertainmentRef.current;

    const baseByMonth =
      curEnt.checkedDaysByMonth ||
      (curEnt.checkInMonth ? { [curEnt.checkInMonth]: curEnt.checkedDays || [] } : {});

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
    const totalExp = claimedDaysCount * 40;

    updateEntertainment((prev) => {
      const prevMap =
        prev.checkedDaysByMonth ||
        (prev.checkInMonth ? { [prev.checkInMonth]: prev.checkedDays || [] } : {});
      const nextCheckedDaysByMonth: Record<string, number[]> = { ...prevMap };
      const addBoxMap = new Map<string, InventoryItem>();

      let actuallyClaimed = 0;
      for (const entry of pendingEntries) {
        const existingArr = nextCheckedDaysByMonth[entry.monthKey] || [];
        if (existingArr.includes(entry.day)) continue;
        actuallyClaimed += 1;
        nextCheckedDaysByMonth[entry.monthKey] = [...existingArr, entry.day];

        const boxId = entry.reward.bonusItem
          ? `checkin-item-${entry.day}`
          : CHECKIN_DAILY_BOX_ID;
        const prevBox = addBoxMap.get(boxId);
        if (prevBox) {
          prevBox.quantity += 1;
        } else if (entry.reward.bonusItem) {
          addBoxMap.set(boxId, {
            id: boxId,
            name: entry.reward.bonusItem,
            emoji: entry.reward.emoji,
            category: 'magic',
            quantity: 1,
            description: `Hộp quà điểm danh mốc ngày ${entry.day} trong tháng — bấm mở xem & nhận quà ngẫu nhiên!`,
            rarity: entry.day === entry.daysInMonth ? 'Huyền Thoại' : 'Sử Thi',
          });
        } else {
          addBoxMap.set(boxId, {
            id: CHECKIN_DAILY_BOX_ID,
            name: 'Hộp Quà Điểm Danh',
            emoji: '🎁',
            category: 'magic',
            quantity: 1,
            description: 'Hộp quà nhận được khi điểm danh hằng ngày — bấm mở xem & nhận quà ngẫu nhiên!',
            rarity: 'Hiếm',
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
      const totalYearChecked = Object.entries(nextCheckedDaysByMonth).reduce(
        (sum, [k, arr]) => (k.startsWith(`${curYear}-`) ? sum + arr.length : sum),
        0
      );

      const nextInv = [...prev.inventory];
      for (const boxEntry of addBoxMap.values()) {
        const idx = nextInv.findIndex((i) => i.id === boxEntry.id);
        if (idx >= 0) {
          nextInv[idx] = {
            ...nextInv[idx],
            quantity: nextInv[idx].quantity + boxEntry.quantity,
          };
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
      const nextExp = prev.exp + actuallyClaimed * 40;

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
        checkInStreak: totalYearChecked,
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
    });
    pushToast(
      `🎁 Đã điểm danh Full vĩnh viễn ${claimedDaysCount} ngày qua ${touchedMonthsCount} tháng! +${totalDream.toLocaleString('vi-VN')} Dream · +${totalCandy.toLocaleString('vi-VN')} Candy · +${totalStar.toLocaleString('vi-VN')} Star · +${claimedDaysCount} Hộp Quà!`,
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
        const nextExp = prev.exp + quest.rewardExp;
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
        rewardExp: quest.rewardExp,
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
        `Hoàn thành Daily Mission! +${dreamRoll.totalCount} Dream (${dreamRoll.label}), +${candyTotal} Candy (${candyReward.label}), +${starTotal} Star (${starReward.label}) & +${quest.rewardExp} EXP 🎉`,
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
    (questId?: string): boolean => {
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

      const candidates = curEnt.dailyQuests.filter((q) => !q.claimed && q.progress < q.target);
      const targetQuest = questId
        ? curEnt.dailyQuests.find((q) => q.id === questId && !q.claimed)
        : candidates[Math.floor(Math.random() * candidates.length)] ||
          curEnt.dailyQuests.find((q) => !q.claimed);

      if (!targetQuest) {
        pushToast('Tất cả nhiệm vụ hôm nay đều đã hoàn thành hoặc đã nhận quà rồi! 🎉', 'info');
        return false;
      }

      const nextQuest = pickRandomDailyQuestFromDb(curEnt.dailyQuests, targetQuest.id);
      updateEntertainment((prev) => ({
        ...prev,
        dailyQuestsDate: todayKey,
        dailyQuests: prev.dailyQuests.map((q) => (q.id === targetQuest.id ? nextQuest : q)),
      }));

      bakeryAudio.playChime(880);
      pushToast(`Đã gợi ý nhiệm vụ mới: "${nextQuest.title}" ✨`, 'sparkle');
      return true;
    },
    [updateEntertainment, pushToast]
  );

  // Live 5-second random mission spawner: grows list up to 9 quests, then rotates
  // claimed or untouched (progress === 0) missions without ever touching in-progress or unclaimed rewards.
  const spawnRandomDailyQuest = useCallback((): boolean => {
    const MAX_LIVE_QUESTS = 9;
    const curEnt = entertainmentRef.current;
    const todayKey = getLocalDateKey();
    const isNewDay = Boolean(curEnt.dailyQuestsDate && curEnt.dailyQuestsDate !== todayKey);
    const baseList = isNewDay ? createFreshDailyQuests() : curEnt.dailyQuests;

    if (baseList.length < MAX_LIVE_QUESTS) {
      const freshQuest = pickRandomDailyQuestFromDb(baseList);
      updateEntertainment((prev) => {
        const list =
          prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey
            ? createFreshDailyQuests()
            : prev.dailyQuests;
        if (list.length >= MAX_LIVE_QUESTS) return prev;
        return {
          ...prev,
          dailyQuestsDate: todayKey,
          dailyQuests: [freshQuest, ...list],
        };
      });
      return true;
    }

    // Prefer replacing the oldest already-claimed normal quest first (protect special quests)
    let replaceIndex = -1;
    for (let i = baseList.length - 1; i >= 0; i -= 1) {
      const q = baseList[i];
      const isSpecial = q.questCategory === 'holiday' || q.questCategory === 'surprise';
      if (q.claimed && (!isSpecial || (q.expiresAt && q.expiresAt <= Date.now()))) {
        replaceIndex = i;
        break;
      }
    }
    // Otherwise replace the oldest untouched normal quest (progress === 0)
    if (replaceIndex < 0) {
      for (let i = baseList.length - 1; i >= 0; i -= 1) {
        const q = baseList[i];
        const isSpecial = q.questCategory === 'holiday' || q.questCategory === 'surprise';
        if (!isSpecial && !q.claimed && q.progress === 0) {
          replaceIndex = i;
          break;
        }
      }
    }

    // All slots are actively in-progress or waiting to be claimed — protect them!
    if (replaceIndex < 0) {
      return false;
    }

    const replacingQuest = baseList[replaceIndex];
    const freshQuest = pickRandomDailyQuestFromDb(baseList, replacingQuest.id);
    updateEntertainment((prev) => {
      const list = prev.dailyQuests;
      const idx = list.findIndex((q) => q.id === replacingQuest.id);
      if (idx < 0) return prev;
      // Re-check safety in case user made progress right before state update
      if (!list[idx].claimed && list[idx].progress > 0) return prev;
      const remaining = list.filter((q) => q.id !== replacingQuest.id);
      return {
        ...prev,
        dailyQuestsDate: todayKey,
        dailyQuests: [freshQuest, ...remaining],
      };
    });
    return true;
  }, [updateEntertainment]);

  const checkHourlySpecialQuestSpawn = useCallback(
    (opts?: {
      forceSpawn?: boolean;
      forcedCategory?: 'holiday' | 'surprise';
    }): DailyQuest | null => {
      const forceSpawn = Boolean(opts?.forceSpawn);
      const curEnt = entertainmentRef.current;
      const now = Date.now();
      const todayKey = getLocalDateKey();
      const lastCheck = curEnt.lastSpecialQuestCheckAt || 0;

      // Prune expired unclaimed special quests silently
      const activeSpecialExists = curEnt.dailyQuests.some(
        (q) =>
          (q.questCategory === 'holiday' || q.questCategory === 'surprise') &&
          !q.claimed &&
          (!q.expiresAt || q.expiresAt > now)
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

      const rollSucceeded = forceSpawn || (!activeSpecialExists && Math.random() < SPECIAL_QUEST_PROBABILITY);
      if (!rollSucceeded) {
        updateEntertainment((prev) => ({
          ...prev,
          lastSpecialQuestCheckAt: now,
          dailyQuests: prev.dailyQuests.filter(
            (q) =>
              !(
                (q.questCategory === 'holiday' || q.questCategory === 'surprise') &&
                !q.claimed &&
                q.progress === 0 &&
                q.expiresAt &&
                q.expiresAt <= now
              )
          ),
        }));
        return null;
      }

      const specialQuest = createRandomSpecialQuest(curEnt.dailyQuests, opts?.forcedCategory);
      updateEntertainment((prev) => {
        const isNewDay = Boolean(prev.dailyQuestsDate && prev.dailyQuestsDate !== todayKey);
        const baseList = isNewDay ? createFreshDailyQuests() : prev.dailyQuests;
        const cleaned = baseList.filter(
          (q) =>
            !(
              (q.questCategory === 'holiday' || q.questCategory === 'surprise') &&
              !q.claimed &&
              q.progress === 0 &&
              q.expiresAt &&
              q.expiresAt <= now
            )
        );
        // Keep max 10 quests: drop oldest claimed or untouched normal quest if full
        let trimmed = [...cleaned];
        if (trimmed.length >= 10) {
          const dropIdx = [...trimmed]
            .reverse()
            .findIndex(
              (q) =>
                q.questCategory !== 'holiday' &&
                q.questCategory !== 'surprise' &&
                (q.claimed || q.progress === 0)
            );
          if (dropIdx >= 0) {
            const actualIdx = trimmed.length - 1 - dropIdx;
            trimmed = trimmed.filter((_, idx) => idx !== actualIdx);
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
          ? `🎊 Nhiệm vụ Ngày Lễ hiếm vừa xuất hiện: "${specialQuest.specialEventName || specialQuest.title}"!`
          : `🪄 Nhiệm vụ Bất Ngờ vừa ghé thăm: "${specialQuest.specialEventName || specialQuest.title}"!`,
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
        return {
          ...prev,
          spirits: nextSpirits,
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
          ? `+${spiritDreamRoll.totalCount} Dream 🍬 · +${spiritCandyTotal} Candy · +${spiritStarTotal} Star ⭐`
          : '';
      const msgs: Record<string, string> = {
        feed: `Bé Linh Thú ăn ngon lành! +20 EXP, ${rewardSuffix} 🍰`,
        care: `Bé Linh Thú cảm thấy cực kỳ ấm áp! +18 EXP, ${rewardSuffix} 💕`,
        train: `Huấn luyện Linh Thú thành công! +35 EXP, ${rewardSuffix} ✨`,
        play: `Bé Linh Thú vui đùa tít mắt! +18 EXP, ${rewardSuffix} 🎀`,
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
      updateEntertainment((prev) => {
        if (hasAdoptedSpiritSpecies(prev.spirits, spirit.species)) {
          return prev;
        }
        return {
          ...prev,
          spirits: [...prev.spirits, created],
          activeSpiritId: created.id,
          starBalances: mergeStarDrops(prev.starBalances, starReward.drops),
        };
      });
      pushToast(
        `Chào đón bé Linh Thú "${created.name}" gia nhập tiệm! (${curCount + 1}/60 · +${starReward.totalCount} Star ⭐) 🐉`,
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
      if (trackId && list.some((t) => t.id === trackId)) {
        setCurrentTrackId(trackId);
      } else if (!currentTrackId || !list.some((t) => t.id === currentTrackId)) {
        setCurrentTrackId(list[0].id);
      }
      setIsPlayingMusic(true);
      setMusicAwaitingInteraction(false);
      void bakeryAudio.unlock();
    },
    [entertainment.musicTracks, currentTrackId, clearMusicSleepHold]
  );

  const togglePlayMusic = useCallback(() => {
    const list = entertainment.musicTracks;
    if (list.length === 0) {
      setIsPlayingMusic(false);
      return;
    }
    if (!currentTrackId || !list.some((t) => t.id === currentTrackId)) {
      setCurrentTrackId(list[0].id);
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
  }, [entertainment.musicTracks, currentTrackId, clearMusicSleepHold]);

  const nextTrack = useCallback(() => {
    const list = entertainmentRef.current.musicTracks;
    if (list.length === 0) return;
    if (musicSleepUntilRef.current > 0) {
      clearMusicSleepHold();
    }
    userPausedMusicRef.current = false;
    setCurrentTrackId((prevId) => {
      const idx = list.findIndex((t) => t.id === prevId);
      const next = list[(idx + 1) % list.length];
      return next.id;
    });
    setIsPlayingMusic(true);
    setMusicAwaitingInteraction(false);
    void bakeryAudio.unlock();
  }, [clearMusicSleepHold]);

  const prevTrack = useCallback(() => {
    const list = entertainmentRef.current.musicTracks;
    if (list.length === 0) return;
    if (musicSleepUntilRef.current > 0) {
      clearMusicSleepHold();
    }
    userPausedMusicRef.current = false;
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
      updateEntertainment((prev) => {
        const exists = prev.favoriteTrackIds.includes(trackId);
        return {
          ...prev,
          favoriteTrackIds: exists
            ? prev.favoriteTrackIds.filter((id) => id !== trackId)
            : [...prev.favoriteTrackIds, trackId],
          starBalances: starReward
            ? mergeStarDrops(prev.starBalances, starReward.drops)
            : prev.starBalances,
        };
      });
      if (starReward) {
        pushToast(`Đã thích bài hát! (+${starReward.totalCount} Star ⭐) 🎵`, 'sparkle');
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
        pushToast(`Đã thêm bài "${data.track.title}" chia sẻ cho toàn tiệm! 🎵`, 'sparkle');
        return { ok: true, message: 'Đã thêm nhạc thành công!' };
      } catch {
        return { ok: false, message: 'Lỗi kết nối máy chủ khi thêm nhạc.' };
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
        pushToast(`Đã chuyển thể loại sang "${genre}"! 🎵`, 'success');
        return true;
      } catch {
        pushToast('Lỗi kết nối máy chủ khi cập nhật thể loại nhạc.', 'error');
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
            return merged.tracks[0].id;
          }
          return prevId;
        });
        pushToast('Đã xóa vĩnh viễn bài hát khỏi Máy Nghe Nhạc.', 'info');
        return true;
      } catch {
        pushToast('Lỗi kết nối máy chủ khi xóa bài hát.', 'error');
        return false;
      }
    },
    [requireAdmin, getAdminRequestHeaders, updateEntertainment, pushToast]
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
          return merged.tracks[0].id;
        }
        return prevId;
      });
      pushToast('Đã xóa vĩnh viễn toàn bộ nhạc cài sẵn khỏi Máy Nghe Nhạc!', 'info');
      return true;
    } catch {
      pushToast('Lỗi kết nối máy chủ khi xóa nhạc cài sẵn.', 'error');
      return false;
    }
  }, [requireAdmin, getAdminRequestHeaders, updateEntertainment, pushToast]);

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
    void dbService.saveDeviceUserAccounts(nextStore);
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
        Pick<DeviceUserAccount, 'displayName' | 'nickname' | 'avatarUrl' | 'frameId' | 'sealMotto'>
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
      adminStatus,
      adminModalOpen,
      setAdminModalOpen,
      refreshAdminStatus,
      claimAdminPasscode,
      loginAdminPasscode,
      logoutAdmin,
      requireAdmin,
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
      adminStatus,
      adminModalOpen,
      refreshAdminStatus,
      claimAdminPasscode,
      loginAdminPasscode,
      logoutAdmin,
      requireAdmin,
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
  if (!ctx) throw new Error('useBakery must be used within BakeryProvider');
  return ctx;
}
