export type AppRoute =
  | 'home'
  | 'vault'
  | 'editor'
  | 'detail'
  | 'favorites'
  | 'collections'
  | 'genres'
  | 'worlds'
  | 'settings'
  | 'entertainment'
  | 'image-vault'
  | 'prompt-vault';

export interface PromptItem {
  id: string;
  title: string;
  category: 'important' | 'entertainment';
  folderName: string;
  content: string;
  description?: string;
  createdAt?: number;
  orderIndex?: number;
  updatedAt: number;
  useCount?: number;
}

export type ViewLayout = 'grid-lg' | 'grid-sm' | 'list';
export type CharacterStatus = 'Hoàn chỉnh' | 'Bản nháp';
export type CharacterVisibility = 'public' | 'private';
export type CharacterMode = 'single' | 'open_world';

export interface OpenWorldNpc {
  id: string;
  name: string;
  role: string;
  faction: string;
  genderAge: string;
  appearance: string;
  personality: string;
  relationToUser: string;
}

export interface OpenWorldConfig {
  worldScale: string;
  startingLocation: string;
  narratorStyle: string;
  mechanics: string;
  questSystem: string;
  statusBarTemplate: string;
  npcListPrompt?: string;
  npcs: OpenWorldNpc[];
}

export interface RelationshipItem {
  id: string;
  name: string;
  relation: string;
  closeness: string;
  description: string;
  history: string;
  notes: string;
}

export interface GreetingItem {
  id: string;
  name: string;
  content: string;
  isDefault: boolean;
}

export interface GgaiRoleLinks {
  bl?: string;
  bg?: string;
  gb?: string;
  gl?: string;
  other?: string;
}

export interface OpeningSceneGenRequest {
  charMode: CharacterMode;
  name: string;
  characterContext: string;
  tone: string;
  routeTag: string;
  customIdea?: string;
  statusBarTemplate?: string;
  existingGreeting?: string;
}

export type MechanicsSectionTarget = 'narratorStyle' | 'mechanics' | 'questSystem' | 'all';

export interface MechanicsDetailGenRequest {
  charMode: CharacterMode;
  target: MechanicsSectionTarget;
  name: string;
  characterContext: string;
  stylePreset?: string;
  customIdea?: string;
  existingValues?: {
    narratorStyle?: string;
    mechanics?: string;
    questSystem?: string;
  };
}

export interface DialogueExample {
  id: string;
  userLine: string;
  characterLine: string;
}

export interface CharacterVersion {
  id: string;
  versionNumber: number;
  timestamp: number;
  summary: string;
  snapshot: Omit<Character, 'versions'>;
}

export interface CharacterAppearance {
  height: string;
  hairStyle: string;
  hairColor: string;
  eyeColor: string;
  faceFeatures: string;
  bodyType: string;
  dailyOutfit: string;
  specialOutfit: string;
  accessories: string;
  identifyingMarks: string;
  scent: string;
  style: string;
}

export interface CharacterPersonality {
  summary: string;
  pros: string;
  cons: string;
  likes: string;
  dislikes: string;
  habits: string;
  fears: string;
  weaknesses: string;
  strengths: string;
  happyTriggers: string;
  angryTriggers: string;
  sadTriggers: string;
  loseControlTriggers: string;
  affectionStyle: string;
  treatStrangers: string;
  treatFriends: string;
  treatFamily: string;
  treatUser: string;
}

export interface CharacterSpeechStyle {
  speakingWay: string;
  tone: string;
  pronouns: string;
  commonWords: string;
  catchphrase: string;
  callUser: string;
  reactHappy: string;
  reactSad: string;
  reactAngry: string;
  reactShy: string;
  reactSurprised: string;
  exampleDialogues: DialogueExample[];
}

export interface CharacterBackstory {
  past: string;
  family: string;
  childhood: string;
  keyEvents: string;
  relationshipsSummary: string;
  secrets: string;
  motivation: string;
  goals: string;
  dreams: string;
  obsessions: string;
  wantsToAchieve: string;
}

export interface CharacterWorldBuilding {
  worldName: string;
  era: string;
  location: string;
  socialSystem: string;
  politics: string;
  culture: string;
  religion: string;
  technology: string;
  magic: string;
  worldRules: string;
  races: string;
  creatures: string;
  landmarks: string;
  factions: string;
  history: string;
}

export interface CharacterSoul {
  systemPrompt: string;
  characterDefinition: string;
  personalityPrompt: string;
  scenario: string;
  exampleMessages: string;
  behavioralRules: string;
  speakingRules: string;
  memoryRules: string;
  worldRules: string;
  relationshipRules: string;
}

export interface Character {
  id: string;
  charMode?: CharacterMode;
  openWorldData?: OpenWorldConfig;
  name: string;
  realName: string;
  aliases: string;
  nickname: string;
  slogan: string;
  emoji: string;
  gender: string;
  age: string;
  birthday: string;
  zodiac: string;
  nationality: string;
  species: string;
  occupation: string;
  roleTitle: string;
  statusRank: string;
  residence: string;
  worldId?: string;
  world: string;
  description: string;
  avatar: string;
  avatarPosition: string;
  avatarFit?: 'cover' | 'contain';
  appearance: CharacterAppearance;
  personality: CharacterPersonality;
  speechStyle: CharacterSpeechStyle;
  backstory: CharacterBackstory;
  relationships: RelationshipItem[];
  worldBuilding: CharacterWorldBuilding;
  soul: CharacterSoul;
  greetings: GreetingItem[];
  rules: string[];
  genre: string;
  tags: string[];
  sweetness: number; // 1 - 5
  status: CharacterStatus;
  visibility: CharacterVisibility;
  userRole: string;
  systemFeatures: string;
  ggaiLinks?: GgaiRoleLinks;
  collections: string[];
  notes: string;
  favorite: boolean;
  isDemo?: boolean;
  likesCount: number;
  lastUsedAt?: number;
  createdAt: number;
  updatedAt: number;
  versions: CharacterVersion[];
}

export interface TagItem {
  id: string;
  name: string;
  color: string;
  icon: string;
  isGenre?: boolean;
}

export interface CollectionItem {
  id: string;
  name: string;
  description: string;
  cover: string;
  color: string;
  characterIds: string[];
  createdAt: number;
}

export interface WorldItem {
  id: string;
  name: string;
  image: string;
  description: string;
  era: string;
  lore: string;
  timeline: string;
  locations: string;
  factions: string;
  worldRules: string;
  magicSystem: string;
  technology: string;
  notes: string;
  createdAt: number;
}

export interface CharacterTemplate {
  id: string;
  name: string;
  description: string;
  emoji: string;
  isCustom?: boolean;
  preset: Partial<Character>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  characterId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export type AccentPresetKey =
  | 'strawberry'
  | 'cherry'
  | 'rose'
  | 'peach'
  | 'lavender'
  | 'mint'
  | 'cream'
  | 'blueberry';

export interface RandomBgConfig {
  enabled: boolean;
  speedSeconds: number;
  gradientMode: boolean;
  sparkleEffect: boolean;
  lightEffect: 'soft' | 'glow' | 'bubbles' | 'stars' | 'none';
  customPalette: string[];
  featureOverrides: Record<string, string>; // route or locationId -> CSS background/color
}

export interface CustomThemeConfig {
  enabled: boolean;
  primaryHex: string;
  customBgHex?: string;
  savedColors: string[];
}

export interface CustomTextStyleConfig {
  enabled: boolean;
  textHex: string;
  savedTextColors: string[];
  fontId: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  accent: AccentPresetKey;
  customTheme: CustomThemeConfig;
  customText?: CustomTextStyleConfig;
  fontSize: 'sm' | 'md' | 'lg';
  density: 'compact' | 'comfortable' | 'spacious';
  animationsEnabled: boolean;
  layout: ViewLayout;
  avatarSize: 'sm' | 'md' | 'lg';
  cardSize: 'sm' | 'md' | 'lg';
  profile: {
    displayName: string;
    avatar: string;
    bio: string;
  };
  randomBg: RandomBgConfig;
}

export interface BackupSnapshot {
  id: string;
  createdAt: number;
  characterCount: number;
  sizeBytes: number;
  data: ExportPayload;
}

export interface ExportPayload {
  exportVersion: string;
  createdAt: number;
  characters: Character[];
  collections: CollectionItem[];
  tags: TagItem[];
  worlds: WorldItem[];
  templates: CharacterTemplate[];
  settings: AppSettings;
}

// ============================================================================
// Góc Giải Trí — Dream Entertainment (Strictly separated from Chatbot Archive)
// ============================================================================
export interface SpiritPet {
  id: string;
  name: string;
  species: string;
  element: string;
  emoji: string;
  level: number;
  exp: number;
  hunger: number; // 0-100
  mood: number; // 0-100
  affection: number; // 0-100
  skills: string[];
  accessories: string[];
  evolutionStage: number; // 1-3
  favorite: boolean;
  adoptedAt: number;
  color: string;
  personality?: string;
  habitat?: string;
  favoriteFood?: string;
  bio?: string;
  rarity?: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  category?: string;
  evolutionNames?: [string, string, string];
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  youtubeUrl?: string;
  youtubeId?: string;
  zone: string;
  playlist: string;
  melodyPreset?: 'musicbox' | 'lullaby' | 'cafe' | 'starlight';
  isFavorite?: boolean;
  addedByAdmin?: boolean;
  isPreset?: boolean;
}

export interface PlacedFurniture {
  instanceId: string;
  itemId: string;
  name: string;
  emoji: string;
  x: number; // grid 0..7
  y: number; // grid 0..5
  rotation: number; // 0, 90, 180, 270
}

export interface RoomLayout {
  id: string;
  name: string;
  wallTheme: string;
  floorTheme: string;
  items: PlacedFurniture[];
}

export type FarmZoneId = 'flowers' | 'fruits' | 'veggies' | 'mushrooms-nuts';

export type FarmDecorCategory = 'fence' | 'lantern' | 'statue' | 'accent';

export interface PlacedFarmDecor {
  instanceId: string;
  decorId: string;
  zoneId: FarmZoneId;
  slotIndex: number;
}

export interface FarmPlot {
  id: number;
  zoneId?: FarmZoneId;
  cropId: string | null;
  cropName?: string;
  emoji?: string;
  plantedAt?: number;
  readyAt?: number;
  watered?: boolean;
}

export interface CinemaMovie {
  id: string;
  title: string;
  genre: string;
  duration: string;
  description: string;
  youtubeUrl?: string;
  youtubeId?: string;
  rewardCoins: number;
  ticketName: string;
  emoji: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  locationId: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardDreamDrops?: Partial<Record<KonpeitoTier, number>>;
  rewardCandyCount?: number;
  rewardStarCount?: number;
  rewardExp: number;
  claimed: boolean;
  isNew?: boolean;
}

export interface FishSpecies {
  id: string;
  name: string;
  emoji: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại' | 'Thần Thoại';
  coins: number;
  pondId: string;
  size: string;
  weight: string;
  habitat: string;
  lore: string;
  behavior: string;
}

export interface GemstonePond {
  id: string;
  name: string;
  gemstone: string;
  emoji: string;
  colorTheme: string;
  description: string;
  requiredLevel: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  emoji: string;
  category:
    | 'item'
    | 'magic'
    | 'pet'
    | 'furniture'
    | 'pokemon'
    | 'spirit'
    | 'accessory'
    | 'ingredient'
    | 'fish'
    | 'ticket'
    | 'tarot';
  quantity: number;
  description: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
}

export interface TarotNotebookItem {
  id: string;
  cardId: string;
  deckId: string;
  deckName: string;
  name: string;
  emoji: string;
  meaning: string;
  session: 'Sáng' | 'Chiều' | 'Tối';
  timestamp: number;
}

export interface ForestSubLocation {
  id: string;
  forestId: string;
  name: string;
  emoji: string;
  zoneLabel: string;
  description: string;
  activities: string[];
  bonusCoins: number;
  rarityLabel: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  mapX: number;
  mapY: number;
}

export type KonpeitoTier =
  | 'F'
  | 'F+'
  | 'E'
  | 'E+'
  | 'D'
  | 'D+'
  | 'C'
  | 'C+'
  | 'B'
  | 'B+'
  | 'A'
  | 'A+'
  | 'S'
  | 'S+'
  | 'SS'
  | 'SS+'
  | 'SSS'
  | 'UR';
export type CandyTier = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'S+';
export type StarTier = CandyTier;

export interface LevelRewardVaultEntry {
  level: number;
  rewardTitle: string;
  rewardEmoji: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  dreamAmount: number;
  candyAmount: number;
  starAmount: number;
  claimedAt: string;
}

export interface GiftBoxDroppedItem {
  id: string;
  name: string;
  emoji: string;
  category: InventoryItem['category'];
  rarity: InventoryItem['rarity'];
  description: string;
  quantity: number;
}

export interface GiftBoxOpenResult {
  boxId: string;
  boxName: string;
  boxEmoji: string;
  boxRarity: InventoryItem['rarity'];
  openedCount: number;
  dreamDrops: Partial<Record<KonpeitoTier, number>>;
  dreamTotal: number;
  candyDrops: Partial<Record<CandyTier, number>>;
  candyTotal: number;
  starDrops: Partial<Record<StarTier, number>>;
  starTotal: number;
  expGained: number;
  items: GiftBoxDroppedItem[];
  unlockedPokemons: Array<{ id: number; name: string }>;
  openedAt: string;
}

export interface GiftBoxOpenHistoryEntry {
  id: string;
  boxId: string;
  boxName: string;
  boxEmoji: string;
  boxRarity: InventoryItem['rarity'];
  openedCount: number;
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  expGained: number;
  itemNames: string[];
  pokemonNames: string[];
  openedAt: string;
}

export interface EntertainmentState {
  coins: number;
  konpeitoS?: number;
  konpeitoSPlus?: number;
  dreamBalances?: Partial<Record<KonpeitoTier, number>>;
  konpeitoTierColors?: Partial<Record<KonpeitoTier, string>>;
  customDreamNames?: Partial<Record<KonpeitoTier, string>>;
  customDreamSwatches?: string[];
  activeKonpeitoTier?: KonpeitoTier;
  secondaryHeartCoins?: number;
  secondaryHeartColor?: string;
  secondaryHeartSwatches?: string[];
  candyBalances?: Partial<Record<CandyTier, number>>;
  candyTierColors?: Partial<Record<CandyTier, string>>;
  customCandyNames?: Partial<Record<CandyTier, string>>;
  customCandySwatches?: string[];
  activeCandyTier?: CandyTier;
  starBalances?: Partial<Record<StarTier, number>>;
  starTierColors?: Partial<Record<StarTier, string>>;
  customStarNames?: Partial<Record<StarTier, string>>;
  customStarSwatches?: string[];
  activeStarTier?: StarTier;
  exploredForestSpots?: Record<string, number>;
  exp: number;
  level: number;
  claimedLevelRewards?: number[];
  levelRewardVault?: LevelRewardVaultEntry[];
  checkInMonth: string; // YYYY-MM
  checkedDays: number[]; // 1..31 (current real month)
  checkedDaysByMonth?: Record<string, number[]>; // YYYY-MM -> checked days
  checkInStreak: number;
  inventory: InventoryItem[];
  giftBoxHistory?: GiftBoxOpenHistoryEntry[];
  badges: string[];
  dailyQuests: DailyQuest[];
  dailyQuestsDate?: string; // YYYY-MM-DD (auto-reset 00:00)
  ownedPokemonIds: number[];
  favoritePokemonIds: number[];
  spirits: SpiritPet[];
  activeSpiritId: string;
  gardenSpiritId?: string | null;
  musicTracks: MusicTrack[];
  deletedPresetTrackIds?: string[];
  favoriteTrackIds: string[];
  roomLayouts: RoomLayout[];
  activeRoomLayoutId: string;
  cleanedSpots: string[];
  farmPlots: FarmPlot[];
  ownedFarmDecors?: Record<string, number>;
  placedFarmDecors?: PlacedFarmDecor[];
  caughtFish: Record<string, number>;
  collectedTarot: string[];
  tarotDate?: string;
  tarotDrawsToday?: string[]; // ['morning', 'afternoon', 'evening']
  tarotNotebook?: TarotNotebookItem[];
  solvedCases: string[];
  casinoPlaysToday: number;
  casinoDate: string;
  quizDate: string;
  quizPlaysToday: number;
  quizDailyLimit: number;
  quizSolvedIds: string[];
  quizCurrentId: string | null;
  quizAutoResetMidnight: boolean;
  movies: CinemaMovie[];
  watchedMovieIds: string[];
  activityStats: Record<string, number>;
  prompts: PromptItem[];
  customCharacterImages: CustomCharImage[];
  exploredPlushieLocations?: Record<string, number>;
  plushieNotebook?: Record<string, PlushieNotebookEntry>;
  memoryBadges?: Record<string, number>; // badgeId -> unlockedAt timestamp
  ownedAvatarFrames?: string[]; // permanent purchased Avatar Frame IDs
  equippedAvatarFrameId?: string | null;
}

export interface PlushieTownLocation {
  id: string;
  number: number; // 1..16
  name: string;
  emoji: string;
  zoneLabel: string;
  tagline: string;
  description: string;
  specialty: string;
  activities: string[];
  rarityLabel: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  accentBg: string;
  accentBorder: string;
}

export type PlushieHoodTopperType =
  | 'bee-ears'
  | 'grape-leaf'
  | 'watermelon-stripe'
  | 'sailor-beret'
  | 'piggy-ears'
  | 'bunny-ears'
  | 'bear-ears'
  | 'cat-ears'
  | 'strawberry-cap'
  | 'crown'
  | 'dino-spikes'
  | 'frog-eyes'
  | 'lamb-wool'
  | 'panda-ears'
  | 'peach-leaf'
  | 'pudding-caramel';

export type PlushieEyeStyle = 'happy' | 'wink' | 'sparkle' | 'munch' | 'surprised';

export interface PlushieResident {
  id: string; // 'plush-001' .. 'plush-150'
  number: number; // 1..150
  name: string;
  nickname: string;
  species: string;
  costumeHood: string;
  emoji: string;
  imageUrl?: string;
  rarity: 'Thường' | 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
  homeLocationId: string;
  homeLocationName: string;
  role: string;
  personality: string;
  favoriteTreat: string;
  signatureProp: string;
  hobby: string;
  birthday: string;
  heightWeight: string;
  stuffingMaterial: string;
  catchphrase: string;
  story: string;
  hoodTheme: {
    hoodColor: string;
    hoodStroke: string;
    hoodAccent: string;
    faceColor: string;
    blushColor: string;
    collarColor: string;
    topperType: PlushieHoodTopperType;
    eyeStyle: PlushieEyeStyle;
    propEmoji: string;
    companionEmoji: string;
  };
}

export interface PlushieNotebookEntry {
  plushieId: string;
  unlockedAt: number;
  affection: number; // 0..100
  giftsGiven: number;
  visitsCount: number;
  favorite: boolean;
  note: string;
}

export interface CustomCharImage {
  id: string;
  title: string;
  imageUrl: string;
  characterName: string;
  category: string;
  updatedAt: number;
}

