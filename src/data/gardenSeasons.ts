import springBackdrop from '../assets/images/garden_season_spring_1795661743827.jpg';
import summerBackdrop from '../assets/images/garden_season_summer_1795661744405.jpg';
import autumnBackdrop from '../assets/images/garden_season_autumn_1795661745921.jpg';
import winterBackdrop from '../assets/images/garden_season_winter_1795661746376.jpg';

export type GardenSeasonId =
  | 'spring'
  | 'summer'
  | 'autumn'
  | 'winter'
  | 'night'
  | 'rainbow'
  | 'weather';
export type GardenSeasonMode = 'auto' | GardenSeasonId;
export type GardenParticleMotion =
  | 'petal-fall'
  | 'firefly-rise'
  | 'leaf-drift'
  | 'snow-fall';

export type GardenWeatherId =
  | 'clear-bliss'
  | 'konpeito-rain'
  | 'sakura-milk-drizzle'
  | 'double-rainbow-mist'
  | 'starlight-meteor'
  | 'cotton-candy-snow'
  | 'honey-aurora';

export type GardenWeatherMode = 'auto' | GardenWeatherId;

export type GardenMusicTrackId =
  | 'pastel-music-box'
  | 'starlight-lullaby'
  | 'rainbow-waltz'
  | 'weather-chimes'
  | 'honey-sunbeam';

export type GardenMusicMode = 'auto' | GardenMusicTrackId;

export interface GardenMusicTrackDef {
  id: GardenMusicTrackId;
  name: string;
  shortName: string;
  emoji: string;
  description: string;
  tempoBpm: number;
  waveType: OscillatorType;
  notesHz: number[];
  chimeShimmer: boolean;
}

export interface GardenParticleSpec {
  id: string;
  symbol: string;
  leftPercent: number;
  startYPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftX: number;
  rotateDeg: number;
  opacity: number;
  desktopOnly?: boolean;
  isGlowOrb?: boolean;
}

export interface GardenSeasonTheme {
  id: GardenSeasonId;
  name: string;
  shortName: string;
  monthsLabel: string;
  months: number[];
  emoji: string;
  atmosphereNote: string;
  bgImage: string;
  fallbackGradient: string;
  stageBorderClass: string;
  stageTintLight: string;
  stageTintDark: string;
  activeTabClass: string;
  particleMotion: GardenParticleMotion;
  particleColorClass: string;
  glowOrbStyle: string;
  particles: GardenParticleSpec[];
}

export interface GardenFantasyWeatherTheme {
  id: GardenWeatherId;
  name: string;
  shortName: string;
  emoji: string;
  tagline: string;
  blessingLabel: string;
  spiritReaction: string;
  skyOverlayGradient: string;
  activePillClass: string;
  badgeClass: string;
  bonusDream: number;
  bonusCandy: number;
  bonusStar: number;
  bonusExp: number;
  claimDream: number;
  claimCandy: number;
  claimStar: number;
  claimExp: number;
  rewardItem: {
    id: string;
    name: string;
    emoji: string;
    rarity: 'Hiếm' | 'Sử Thi' | 'Huyền Thoại';
    description: string;
  };
  recommendedTrackId: GardenMusicTrackId;
  particleMotion: GardenParticleMotion;
  particleColorClass: string;
  glowOrbStyle: string;
  particles: GardenParticleSpec[];
}

// Custom dreamy SVG data-URI backdrops for Night Garden, Rainbow Garden & Weather Garden
const nightGardenBackdropSvg = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="nightSky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f1026"/>
      <stop offset="45%" stop-color="#1e1b4b"/>
      <stop offset="80%" stop-color="#311042"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx="82%" cy="22%" r="28%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.95"/>
      <stop offset="35%" stop-color="#f472b6" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fde047" stop-opacity="0.85"/>
      <stop offset="50%" stop-color="#f43f5e" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nightHills1" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#312e81"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
    <linearGradient id="nightHills2" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#3b0764"/>
      <stop offset="100%" stop-color="#172554"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="600" fill="url(#nightSky)"/>
  <circle cx="980" cy="130" r="240" fill="url(#moonGlow)"/>
  <circle cx="980" cy="128" r="54" fill="#fef9c3"/>
  <circle cx="960" cy="116" r="46" fill="#1b1846"/>
  <path d="M-40,180 Q320,60 660,160 T1240,100 L1240,250 Q860,310 520,210 T-40,310 Z" fill="#c084fc" opacity="0.14"/>
  <path d="M-40,220 Q360,120 720,210 T1240,160 L1240,280 Q820,340 460,250 T-40,330 Z" fill="#38bdf8" opacity="0.11"/>
  <g fill="#fef08a" opacity="0.9">
    <circle cx="110" cy="85" r="2.5"/><circle cx="195" cy="140" r="1.8"/><circle cx="290" cy="70" r="3"/>
    <circle cx="420" cy="110" r="2.2"/><circle cx="530" cy="64" r="2.8"/><circle cx="670" cy="95" r="2"/>
    <circle cx="780" cy="60" r="3.2"/><circle cx="850" cy="155" r="2"/><circle cx="1110" cy="80" r="2.4"/>
    <circle cx="145" cy="230" r="2"/><circle cx="360" cy="200" r="2.5"/><circle cx="610" cy="185" r="2.2"/>
  </g>
  <path d="M0,430 Q220,330 480,410 T980,385 T1200,420 L1200,600 L0,600 Z" fill="url(#nightHills1)" opacity="0.92"/>
  <path d="M0,485 Q300,395 620,465 T1200,455 L1200,600 L0,600 Z" fill="url(#nightHills2)"/>
  <circle cx="230" cy="440" r="65" fill="url(#lanternGlow)"/>
  <circle cx="580" cy="460" r="75" fill="url(#lanternGlow)"/>
  <circle cx="920" cy="435" r="65" fill="url(#lanternGlow)"/>
  <circle cx="230" cy="440" r="7" fill="#fef08a"/>
  <circle cx="580" cy="460" r="8" fill="#fef08a"/>
  <circle cx="920" cy="435" r="7" fill="#fef08a"/>
</svg>
`)}`;

const rainbowGardenBackdropSvg = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="rainbowSky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbcfe8"/>
      <stop offset="28%" stop-color="#fde68a"/>
      <stop offset="55%" stop-color="#bbf7d0"/>
      <stop offset="78%" stop-color="#bae6fd"/>
      <stop offset="100%" stop-color="#e9d5ff"/>
    </linearGradient>
    <linearGradient id="pastelMeadow" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f9a8d4"/>
      <stop offset="35%" stop-color="#86efac"/>
      <stop offset="70%" stop-color="#7dd3fc"/>
      <stop offset="100%" stop-color="#c4b5fd"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="600" fill="url(#rainbowSky)"/>
  <g fill="none" stroke-linecap="round" opacity="0.72">
    <path d="M 80 520 A 520 430 0 0 1 1120 520" stroke="#fb7185" stroke-width="28"/>
    <path d="M 106 520 A 494 404 0 0 1 1094 520" stroke="#fb923c" stroke-width="28"/>
    <path d="M 132 520 A 468 378 0 0 1 1068 520" stroke="#facc15" stroke-width="28"/>
    <path d="M 158 520 A 442 352 0 0 1 1042 520" stroke="#4ade80" stroke-width="28"/>
    <path d="M 184 520 A 416 326 0 0 1 1016 520" stroke="#38bdf8" stroke-width="28"/>
    <path d="M 210 520 A 390 300 0 0 1 990 520" stroke="#a78bfa" stroke-width="28"/>
    <path d="M 236 520 A 364 274 0 0 1 964 520" stroke="#f472b6" stroke-width="24"/>
  </g>
  <g fill="#ffffff" opacity="0.88">
    <circle cx="150" cy="440" r="55"/><circle cx="215" cy="435" r="68"/><circle cx="285" cy="445" r="52"/>
    <circle cx="910" cy="445" r="52"/><circle cx="975" cy="432" r="68"/><circle cx="1045" cy="445" r="55"/>
    <circle cx="530" cy="135" r="36"/><circle cx="575" cy="126" r="46"/><circle cx="622" cy="138" r="34"/>
  </g>
  <path d="M0,475 Q260,395 560,465 T1200,445 L1200,600 L0,600 Z" fill="url(#pastelMeadow)" opacity="0.65"/>
  <path d="M0,515 Q360,445 720,505 T1200,490 L1200,600 L0,600 Z" fill="#fdf2f8" opacity="0.55"/>
</svg>
`)}`;

const weatherGardenBackdropSvg = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="weatherSky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#bae6fd"/>
      <stop offset="32%" stop-color="#e0e7ff"/>
      <stop offset="65%" stop-color="#fce7f3"/>
      <stop offset="100%" stop-color="#fef3c7"/>
    </linearGradient>
    <radialGradient id="sunHalo" cx="18%" cy="22%" r="25%">
      <stop offset="0%" stop-color="#fde047" stop-opacity="0.95"/>
      <stop offset="50%" stop-color="#fb923c" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#bae6fd" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="skyIsland" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#a7f3d0"/>
      <stop offset="50%" stop-color="#93c5fd"/>
      <stop offset="100%" stop-color="#f9a8d4"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="600" fill="url(#weatherSky)"/>
  <circle cx="210" cy="130" r="190" fill="url(#sunHalo)"/>
  <circle cx="210" cy="130" r="46" fill="#fef08a"/>
  <!-- Soft Aurora & Rainbow Weather Ribbon -->
  <path d="M 160 360 Q 600 120 1040 360" fill="none" stroke="#f472b6" stroke-width="18" opacity="0.45"/>
  <path d="M 180 375 Q 600 140 1020 375" fill="none" stroke="#facc15" stroke-width="18" opacity="0.45"/>
  <path d="M 200 390 Q 600 160 1000 390" fill="none" stroke="#38bdf8" stroke-width="18" opacity="0.45"/>
  <!-- Cute Weather Clouds & Crystal Drops -->
  <g fill="#ffffff" opacity="0.92">
    <circle cx="390" cy="155" r="38"/><circle cx="435" cy="142" r="50"/><circle cx="485" cy="156" r="36"/>
    <circle cx="770" cy="145" r="40"/><circle cx="820" cy="132" r="54"/><circle cx="875" cy="148" r="38"/>
  </g>
  <g fill="#60a5fa" opacity="0.65">
    <circle cx="405" cy="220" r="5"/><circle cx="435" cy="235" r="5"/><circle cx="465" cy="218" r="5"/>
    <circle cx="790" cy="215" r="5"/><circle cx="825" cy="232" r="5"/><circle cx="855" cy="216" r="5"/>
  </g>
  <!-- Floating Sky Conservatory Meadow -->
  <path d="M0,455 Q280,375 600,445 T1200,425 L1200,600 L0,600 Z" fill="url(#skyIsland)" opacity="0.78"/>
  <path d="M0,505 Q340,435 680,495 T1200,480 L1200,600 L0,600 Z" fill="#ffffff" opacity="0.52"/>
</svg>
`)}`;

export const GARDEN_SEASON_ORDER: GardenSeasonId[] = [
  'spring',
  'summer',
  'autumn',
  'winter',
  'night',
  'rainbow',
  'weather',
];

export const GARDEN_WEATHER_ORDER: GardenWeatherId[] = [
  'clear-bliss',
  'konpeito-rain',
  'sakura-milk-drizzle',
  'double-rainbow-mist',
  'starlight-meteor',
  'cotton-candy-snow',
  'honey-aurora',
];

export const GARDEN_MUSIC_ORDER: GardenMusicTrackId[] = [
  'pastel-music-box',
  'starlight-lullaby',
  'rainbow-waltz',
  'weather-chimes',
  'honey-sunbeam',
];

export const GARDEN_MUSIC_TRACKS: Record<GardenMusicTrackId, GardenMusicTrackDef> = {
  'pastel-music-box': {
    id: 'pastel-music-box',
    name: 'Hộp Nhạc Kẹo Bông Ngọt Ngào',
    shortName: 'Hộp Nhạc Kẹo Bông',
    emoji: '🎹',
    description: 'Tiếng hộp nhạc pha lê dịu ngọt leng keng theo từng cánh hoa rơi.',
    tempoBpm: 96,
    waveType: 'sine',
    // C5 E5 G5 A5 C6 A5 G5 E5 D5 F5 A5 G5
    notesHz: [523.25, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99],
    chimeShimmer: true,
  },
  'starlight-lullaby': {
    id: 'starlight-lullaby',
    name: 'Khúc Ru Vườn Đêm Ánh Sao',
    shortName: 'Khúc Ru Đêm Sao',
    emoji: '🌙',
    description: 'Giai điệu đàn hạc đêm trăng êm dịu ru đàn đom đóm phát sáng.',
    tempoBpm: 76,
    waveType: 'triangle',
    // A4 C5 E5 G5 A5 E5 D5 C5 E5 G4 B4 E5
    notesHz: [440.0, 523.25, 659.25, 783.99, 880.0, 659.25, 587.33, 523.25, 659.25, 392.0, 493.88, 659.25],
    chimeShimmer: true,
  },
  'rainbow-waltz': {
    id: 'rainbow-waltz',
    name: 'Điệu Waltz Cầu Vồng Kẹo Mây',
    shortName: 'Waltz Cầu Vồng',
    emoji: '🌈',
    description: 'Khúc nhạc cổ tích tươi vui nhảy múa trên những đám mây cầu vồng bảy sắc.',
    tempoBpm: 112,
    waveType: 'sine',
    // F5 A5 C6 D6 C6 A5 G5 Bb5 D6 C6 A5 F5
    notesHz: [698.46, 880.0, 1046.5, 1174.66, 1046.5, 880.0, 783.99, 932.33, 1174.66, 1046.5, 880.0, 698.46],
    chimeShimmer: true,
  },
  'weather-chimes': {
    id: 'weather-chimes',
    name: 'Chuông Gió & Mưa Kẹo Sao',
    shortName: 'Chuông Gió Thời Tiết',
    emoji: '🌦️',
    description: 'Tiếng chuông gió thủy tinh hòa cùng nhịp mưa kẹo sao Konpeito tí tách.',
    tempoBpm: 104,
    waveType: 'sine',
    // Pentatonic crystal rain: D5 E5 G5 A5 B5 D6 B5 A5 G5 E5 A5 D5
    notesHz: [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 987.77, 880.0, 783.99, 659.25, 880.0, 587.33],
    chimeShimmer: true,
  },
  'honey-sunbeam': {
    id: 'honey-sunbeam',
    name: 'Khúc Ca Nắng Sớm Mật Ong',
    shortName: 'Nắng Sớm Mật Ong',
    emoji: '☀️',
    description: 'Âm thanh ấm áp trong trẻo như tia nắng mật ong đánh thức mầm cây.',
    tempoBpm: 92,
    waveType: 'triangle',
    // G4 B4 D5 G5 A5 B5 G5 D5 E5 G5 B4 D5
    notesHz: [392.0, 493.88, 587.33, 783.99, 880.0, 987.77, 783.99, 587.33, 659.25, 783.99, 493.88, 587.33],
    chimeShimmer: false,
  },
};

export function getAutoMusicTrackForGarden(
  seasonId: GardenSeasonId,
  weatherId: GardenWeatherId
): GardenMusicTrackId {
  if (seasonId === 'night' || weatherId === 'starlight-meteor') return 'starlight-lullaby';
  if (seasonId === 'rainbow' || weatherId === 'double-rainbow-mist') return 'rainbow-waltz';
  if (seasonId === 'weather' || weatherId === 'konpeito-rain' || weatherId === 'sakura-milk-drizzle') {
    return 'weather-chimes';
  }
  if (seasonId === 'summer' || weatherId === 'honey-aurora') return 'honey-sunbeam';
  return 'pastel-music-box';
}

export function getSeasonForMonth(month1To12: number): GardenSeasonId {
  const normalized = (((Math.floor(month1To12) - 1) % 12) + 12) % 12 + 1;
  if (normalized >= 3 && normalized <= 5) return 'spring';
  if (normalized >= 6 && normalized <= 8) return 'summer';
  if (normalized >= 9 && normalized <= 11) return 'autumn';
  return 'winter';
}

export function getAutoWeatherForSeason(
  seasonId: GardenSeasonId,
  hour0To23: number = new Date().getHours()
): GardenWeatherId {
  if (seasonId === 'night') return 'starlight-meteor';
  if (seasonId === 'rainbow') return 'double-rainbow-mist';
  if (seasonId === 'weather') return 'konpeito-rain';
  if (hour0To23 >= 20 || hour0To23 <= 4) return 'starlight-meteor';
  if (seasonId === 'spring') return 'sakura-milk-drizzle';
  if (seasonId === 'summer') return 'honey-aurora';
  if (seasonId === 'autumn') return 'konpeito-rain';
  return 'cotton-candy-snow';
}

export function getMonthLabelVi(month1To12: number): string {
  const normalized = (((Math.floor(month1To12) - 1) % 12) + 12) % 12 + 1;
  return `Tháng ${normalized}`;
}

export const GARDEN_SEASONS: Record<GardenSeasonId, GardenSeasonTheme> = {
  spring: {
    id: 'spring',
    name: 'Mùa Xuân Anh Đào',
    shortName: 'Xuân',
    monthsLabel: 'Tháng 3 – 5',
    months: [3, 4, 5],
    emoji: '🌸',
    atmosphereNote: 'Nắng sớm dịu nhẹ cùng cánh hoa anh đào bay khẽ qua từng luống hoa.',
    bgImage: springBackdrop,
    fallbackGradient:
      'linear-gradient(135deg, #ffe4ef 0%, #fff4e8 48%, #e2f6e9 100%)',
    stageBorderClass: 'border-pink-300/80 dark:border-pink-700/70',
    stageTintLight: 'rgba(255, 246, 251, 0.34)',
    stageTintDark: 'rgba(34, 18, 30, 0.36)',
    activeTabClass: 'bg-pink-600 text-white shadow-sm',
    particleMotion: 'petal-fall',
    particleColorClass: 'text-pink-400 dark:text-pink-300',
    glowOrbStyle: 'radial-gradient(circle, rgba(255,182,213,0.95) 0%, rgba(255,182,213,0) 70%)',
    particles: [
      { id: 'sp-1', symbol: '🌸', leftPercent: 6, startYPercent: -8, sizePx: 18, durationSec: 11, delaySec: -1, driftX: 48, rotateDeg: 140, opacity: 0.85 },
      { id: 'sp-2', symbol: '✿', leftPercent: 14, startYPercent: -12, sizePx: 14, durationSec: 13, delaySec: -4.5, driftX: -36, rotateDeg: -160, opacity: 0.75 },
      { id: 'sp-3', symbol: '🌸', leftPercent: 24, startYPercent: -6, sizePx: 16, durationSec: 10.5, delaySec: -7, driftX: 54, rotateDeg: 180, opacity: 0.8 },
      { id: 'sp-4', symbol: '🌷', leftPercent: 33, startYPercent: -10, sizePx: 15, durationSec: 14, delaySec: -2.2, driftX: -28, rotateDeg: 95, opacity: 0.65, desktopOnly: true },
      { id: 'sp-5', symbol: '🌸', leftPercent: 43, startYPercent: -8, sizePx: 19, durationSec: 12, delaySec: -5.8, driftX: 42, rotateDeg: -150, opacity: 0.85 },
      { id: 'sp-6', symbol: '❀', leftPercent: 52, startYPercent: -14, sizePx: 13, durationSec: 9.8, delaySec: -8.5, driftX: -44, rotateDeg: 210, opacity: 0.72 },
      { id: 'sp-7', symbol: '🌸', leftPercent: 61, startYPercent: -6, sizePx: 17, durationSec: 12.5, delaySec: -3.1, driftX: 50, rotateDeg: 165, opacity: 0.82 },
      { id: 'sp-8', symbol: '✿', leftPercent: 71, startYPercent: -10, sizePx: 15, durationSec: 11.2, delaySec: -6.4, driftX: -32, rotateDeg: -135, opacity: 0.75 },
      { id: 'sp-9', symbol: '🌸', leftPercent: 80, startYPercent: -8, sizePx: 18, durationSec: 13.5, delaySec: -1.6, driftX: 38, rotateDeg: 155, opacity: 0.84 },
      { id: 'sp-10', symbol: '❀', leftPercent: 90, startYPercent: -12, sizePx: 14, durationSec: 10.8, delaySec: -9.2, driftX: -46, rotateDeg: -180, opacity: 0.75 },
      { id: 'sp-11', symbol: '🌸', leftPercent: 18, startYPercent: -10, sizePx: 13, durationSec: 14.5, delaySec: -11, driftX: 36, rotateDeg: 120, opacity: 0.68, desktopOnly: true },
      { id: 'sp-12', symbol: '✿', leftPercent: 39, startYPercent: -8, sizePx: 16, durationSec: 11.8, delaySec: -0.4, driftX: -40, rotateDeg: 170, opacity: 0.74, desktopOnly: true },
      { id: 'sp-13', symbol: '🌸', leftPercent: 66, startYPercent: -12, sizePx: 14, durationSec: 13.8, delaySec: -10.2, driftX: 44, rotateDeg: -145, opacity: 0.7, desktopOnly: true },
      { id: 'sp-14', symbol: '❀', leftPercent: 86, startYPercent: -6, sizePx: 15, durationSec: 12.2, delaySec: -4.9, driftX: -30, rotateDeg: 190, opacity: 0.72, desktopOnly: true },
    ],
  },

  summer: {
    id: 'summer',
    name: 'Mùa Hạ Nắng Vàng',
    shortName: 'Hạ',
    monthsLabel: 'Tháng 6 – 8',
    months: [6, 7, 8],
    emoji: '☀️',
    atmosphereNote: 'Nắng mật ong rực rỡ cùng những đốm sáng đom đóm và bồ công anh bay lên.',
    bgImage: summerBackdrop,
    fallbackGradient:
      'linear-gradient(135deg, #dcf4ff 0%, #fff5cc 50%, #dff7dd 100%)',
    stageBorderClass: 'border-amber-300/85 dark:border-amber-700/70',
    stageTintLight: 'rgba(255, 252, 238, 0.32)',
    stageTintDark: 'rgba(30, 26, 16, 0.36)',
    activeTabClass: 'bg-amber-600 text-white shadow-sm',
    particleMotion: 'firefly-rise',
    particleColorClass: 'text-amber-400 dark:text-amber-300',
    glowOrbStyle: 'radial-gradient(circle, rgba(254,240,138,1) 0%, rgba(251,191,36,0.55) 45%, rgba(251,191,36,0) 75%)',
    particles: [
      { id: 'su-1', symbol: '', leftPercent: 8, startYPercent: 92, sizePx: 14, durationSec: 9.5, delaySec: -1.2, driftX: 28, rotateDeg: 0, opacity: 0.9, isGlowOrb: true },
      { id: 'su-2', symbol: '✦', leftPercent: 16, startYPercent: 88, sizePx: 14, durationSec: 11, delaySec: -5.1, driftX: -24, rotateDeg: 45, opacity: 0.82 },
      { id: 'su-3', symbol: '', leftPercent: 25, startYPercent: 95, sizePx: 18, durationSec: 10.2, delaySec: -3.4, driftX: 34, rotateDeg: 0, opacity: 0.85, isGlowOrb: true },
      { id: 'su-4', symbol: '🌻', leftPercent: 35, startYPercent: 90, sizePx: 14, durationSec: 13.5, delaySec: -7.8, driftX: -20, rotateDeg: 25, opacity: 0.72, desktopOnly: true },
      { id: 'su-5', symbol: '', leftPercent: 45, startYPercent: 94, sizePx: 16, durationSec: 8.8, delaySec: -2.6, driftX: 22, rotateDeg: 0, opacity: 0.92, isGlowOrb: true },
      { id: 'su-6', symbol: '✧', leftPercent: 55, startYPercent: 90, sizePx: 15, durationSec: 11.4, delaySec: -6.3, driftX: -30, rotateDeg: -40, opacity: 0.85 },
      { id: 'su-7', symbol: '', leftPercent: 64, startYPercent: 96, sizePx: 20, durationSec: 10.6, delaySec: -0.9, driftX: 26, rotateDeg: 0, opacity: 0.88, isGlowOrb: true },
      { id: 'su-8', symbol: '✦', leftPercent: 74, startYPercent: 89, sizePx: 13, durationSec: 9.8, delaySec: -4.4, driftX: -26, rotateDeg: 35, opacity: 0.8 },
      { id: 'su-9', symbol: '', leftPercent: 83, startYPercent: 93, sizePx: 15, durationSec: 12, delaySec: -8.1, driftX: 20, rotateDeg: 0, opacity: 0.9, isGlowOrb: true },
      { id: 'su-10', symbol: '✧', leftPercent: 91, startYPercent: 91, sizePx: 14, durationSec: 10.4, delaySec: -2.1, driftX: -22, rotateDeg: -30, opacity: 0.82 },
      { id: 'su-11', symbol: '', leftPercent: 20, startYPercent: 94, sizePx: 12, durationSec: 12.6, delaySec: -9.5, driftX: 18, rotateDeg: 0, opacity: 0.8, desktopOnly: true, isGlowOrb: true },
      { id: 'su-12', symbol: '✦', leftPercent: 49, startYPercent: 92, sizePx: 12, durationSec: 10.9, delaySec: -5.5, driftX: -28, rotateDeg: 60, opacity: 0.76, desktopOnly: true },
      { id: 'su-13', symbol: '', leftPercent: 69, startYPercent: 90, sizePx: 14, durationSec: 11.8, delaySec: -3.7, driftX: 24, rotateDeg: 0, opacity: 0.86, desktopOnly: true, isGlowOrb: true },
      { id: 'su-14', symbol: '✧', leftPercent: 87, startYPercent: 95, sizePx: 15, durationSec: 13, delaySec: -6.9, driftX: -18, rotateDeg: -45, opacity: 0.78, desktopOnly: true },
    ],
  },

  autumn: {
    id: 'autumn',
    name: 'Mùa Thu Lá Phong',
    shortName: 'Thu',
    monthsLabel: 'Tháng 9 – 11',
    months: [9, 10, 11],
    emoji: '🍁',
    atmosphereNote: 'Hoàng hôn mật ong ấm áp với những chiếc lá phong đỏ vàng xoay nhẹ trong gió.',
    bgImage: autumnBackdrop,
    fallbackGradient:
      'linear-gradient(135deg, #ffe8d1 0%, #ffdfb8 50%, #f8d4c4 100%)',
    stageBorderClass: 'border-orange-300/85 dark:border-orange-700/70',
    stageTintLight: 'rgba(255, 248, 240, 0.34)',
    stageTintDark: 'rgba(36, 20, 16, 0.36)',
    activeTabClass: 'bg-orange-600 text-white shadow-sm',
    particleMotion: 'leaf-drift',
    particleColorClass: 'text-orange-500 dark:text-amber-400',
    glowOrbStyle: 'radial-gradient(circle, rgba(251,146,60,0.9) 0%, rgba(251,146,60,0) 70%)',
    particles: [
      { id: 'au-1', symbol: '🍁', leftPercent: 7, startYPercent: -10, sizePx: 19, durationSec: 12.2, delaySec: -1.4, driftX: 64, rotateDeg: 240, opacity: 0.88 },
      { id: 'au-2', symbol: '🍂', leftPercent: 16, startYPercent: -8, sizePx: 17, durationSec: 13.8, delaySec: -5.6, driftX: -52, rotateDeg: -220, opacity: 0.82 },
      { id: 'au-3', symbol: '🍁', leftPercent: 26, startYPercent: -12, sizePx: 16, durationSec: 11.4, delaySec: -8.2, driftX: 58, rotateDeg: 260, opacity: 0.86 },
      { id: 'au-4', symbol: '🌾', leftPercent: 36, startYPercent: -6, sizePx: 16, durationSec: 14.5, delaySec: -3.1, driftX: -44, rotateDeg: 180, opacity: 0.72, desktopOnly: true },
      { id: 'au-5', symbol: '🍂', leftPercent: 45, startYPercent: -10, sizePx: 20, durationSec: 12.8, delaySec: -6.7, driftX: 54, rotateDeg: -250, opacity: 0.86 },
      { id: 'au-6', symbol: '🍁', leftPercent: 56, startYPercent: -8, sizePx: 18, durationSec: 10.9, delaySec: -2.3, driftX: -60, rotateDeg: 210, opacity: 0.88 },
      { id: 'au-7', symbol: '🍂', leftPercent: 66, startYPercent: -12, sizePx: 16, durationSec: 13.2, delaySec: -9.4, driftX: 48, rotateDeg: -200, opacity: 0.8 },
      { id: 'au-8', symbol: '🍁', leftPercent: 76, startYPercent: -6, sizePx: 19, durationSec: 11.8, delaySec: -4.2, driftX: -54, rotateDeg: 230, opacity: 0.86 },
      { id: 'au-9', symbol: '🍂', leftPercent: 85, startYPercent: -10, sizePx: 17, durationSec: 14, delaySec: -0.8, driftX: 46, rotateDeg: -240, opacity: 0.82 },
      { id: 'au-10', symbol: '🍁', leftPercent: 93, startYPercent: -8, sizePx: 15, durationSec: 12.4, delaySec: -7.5, driftX: -48, rotateDeg: 195, opacity: 0.84 },
      { id: 'au-11', symbol: '🍂', leftPercent: 21, startYPercent: -10, sizePx: 15, durationSec: 15, delaySec: -10.5, driftX: 42, rotateDeg: -190, opacity: 0.74, desktopOnly: true },
      { id: 'au-12', symbol: '🍁', leftPercent: 49, startYPercent: -12, sizePx: 16, durationSec: 12.6, delaySec: -1.9, driftX: -50, rotateDeg: 225, opacity: 0.8, desktopOnly: true },
      { id: 'au-13', symbol: '🍂', leftPercent: 71, startYPercent: -8, sizePx: 18, durationSec: 13.6, delaySec: -8.8, driftX: 52, rotateDeg: -215, opacity: 0.78, desktopOnly: true },
      { id: 'au-14', symbol: '🍁', leftPercent: 89, startYPercent: -12, sizePx: 16, durationSec: 11.6, delaySec: -5.1, driftX: -42, rotateDeg: 250, opacity: 0.82, desktopOnly: true },
    ],
  },

  winter: {
    id: 'winter',
    name: 'Mùa Đông Tuyết Mơ',
    shortName: 'Đông',
    monthsLabel: 'Tháng 12 – 2',
    months: [12, 1, 2],
    emoji: '❄️',
    atmosphereNote: 'Hoàng hôn tím lam tĩnh lặng với bông tuyết trắng rơi nhẹ phủ sương khu vườn.',
    bgImage: winterBackdrop,
    fallbackGradient:
      'linear-gradient(135deg, #e5efff 0%, #ede9fe 52%, #e0f2fe 100%)',
    stageBorderClass: 'border-sky-300/85 dark:border-sky-700/70',
    stageTintLight: 'rgba(245, 249, 255, 0.34)',
    stageTintDark: 'rgba(17, 24, 39, 0.36)',
    activeTabClass: 'bg-sky-600 text-white shadow-sm',
    particleMotion: 'snow-fall',
    particleColorClass: 'text-sky-500 dark:text-sky-200',
    glowOrbStyle: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(186,230,253,0.4) 55%, rgba(186,230,253,0) 80%)',
    particles: [
      { id: 'wi-1', symbol: '❄️', leftPercent: 5, startYPercent: -8, sizePx: 16, durationSec: 11.5, delaySec: -1.1, driftX: 24, rotateDeg: 180, opacity: 0.86 },
      { id: 'wi-2', symbol: '❅', leftPercent: 14, startYPercent: -12, sizePx: 15, durationSec: 13.5, delaySec: -4.8, driftX: -22, rotateDeg: -160, opacity: 0.82 },
      { id: 'wi-3', symbol: '', leftPercent: 23, startYPercent: -6, sizePx: 10, durationSec: 9.8, delaySec: -7.2, driftX: 18, rotateDeg: 0, opacity: 0.9, isGlowOrb: true },
      { id: 'wi-4', symbol: '❄️', leftPercent: 32, startYPercent: -10, sizePx: 17, durationSec: 12.6, delaySec: -2.4, driftX: -26, rotateDeg: 190, opacity: 0.84 },
      { id: 'wi-5', symbol: '✧', leftPercent: 42, startYPercent: -8, sizePx: 14, durationSec: 10.6, delaySec: -6.1, driftX: 20, rotateDeg: -120, opacity: 0.78 },
      { id: 'wi-6', symbol: '❄️', leftPercent: 52, startYPercent: -12, sizePx: 18, durationSec: 14.2, delaySec: -9.3, driftX: -24, rotateDeg: 200, opacity: 0.86 },
      { id: 'wi-7', symbol: '', leftPercent: 62, startYPercent: -6, sizePx: 11, durationSec: 10.2, delaySec: -3.5, driftX: 16, rotateDeg: 0, opacity: 0.9, isGlowOrb: true },
      { id: 'wi-8', symbol: '❅', leftPercent: 72, startYPercent: -10, sizePx: 16, durationSec: 12.8, delaySec: -5.9, driftX: -20, rotateDeg: -175, opacity: 0.82 },
      { id: 'wi-9', symbol: '❄️', leftPercent: 82, startYPercent: -8, sizePx: 15, durationSec: 11.2, delaySec: -1.7, driftX: 22, rotateDeg: 165, opacity: 0.85 },
      { id: 'wi-10', symbol: '❅', leftPercent: 91, startYPercent: -12, sizePx: 14, durationSec: 13.4, delaySec: -8.4, driftX: -18, rotateDeg: -150, opacity: 0.8 },
      { id: 'wi-11', symbol: '', leftPercent: 18, startYPercent: -10, sizePx: 9, durationSec: 11.8, delaySec: -10.2, driftX: 14, rotateDeg: 0, opacity: 0.84, desktopOnly: true, isGlowOrb: true },
      { id: 'wi-12', symbol: '❄️', leftPercent: 47, startYPercent: -8, sizePx: 13, durationSec: 14.8, delaySec: -2.9, driftX: -22, rotateDeg: 140, opacity: 0.76, desktopOnly: true },
      { id: 'wi-13', symbol: '✧', leftPercent: 67, startYPercent: -12, sizePx: 13, durationSec: 11.9, delaySec: -7.7, driftX: 18, rotateDeg: -130, opacity: 0.78, desktopOnly: true },
      { id: 'wi-14', symbol: '', leftPercent: 87, startYPercent: -6, sizePx: 10, durationSec: 12.4, delaySec: -4.2, driftX: -16, rotateDeg: 0, opacity: 0.86, desktopOnly: true, isGlowOrb: true },
    ],
  },

  night: {
    id: 'night',
    name: 'Vườn Đêm Ánh Sao & Đom Đóm',
    shortName: 'Vườn Đêm',
    monthsLabel: 'Chế độ Đêm Trăng Huyền Ảo',
    months: [],
    emoji: '🌙',
    atmosphereNote:
      'Bầu trời đêm tím biếc lấp lánh trăng lưỡi liềm, đèn lồng phép thuật và đàn đom đóm sao bay lượn quanh từng luống hoa.',
    bgImage: nightGardenBackdropSvg,
    fallbackGradient:
      'linear-gradient(135deg, #17153b 0%, #2e236c 48%, #433d8b 100%)',
    stageBorderClass: 'border-indigo-400/85 dark:border-indigo-500/80 shadow-[0_0_25px_rgba(129,140,248,0.22)]',
    stageTintLight: 'rgba(238, 242, 255, 0.24)',
    stageTintDark: 'rgba(15, 23, 42, 0.45)',
    activeTabClass: 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-300/60',
    particleMotion: 'firefly-rise',
    particleColorClass: 'text-yellow-300 dark:text-amber-200',
    glowOrbStyle:
      'radial-gradient(circle, rgba(254,240,138,1) 0%, rgba(167,139,250,0.65) 48%, rgba(56,189,248,0) 78%)',
    particles: [
      { id: 'ni-1', symbol: '🌙', leftPercent: 7, startYPercent: 92, sizePx: 16, durationSec: 11.5, delaySec: -1.2, driftX: 26, rotateDeg: 25, opacity: 0.92 },
      { id: 'ni-2', symbol: '', leftPercent: 15, startYPercent: 94, sizePx: 16, durationSec: 8.8, delaySec: -3.5, driftX: -24, rotateDeg: 0, opacity: 0.95, isGlowOrb: true },
      { id: 'ni-3', symbol: '✨', leftPercent: 24, startYPercent: 89, sizePx: 15, durationSec: 10.2, delaySec: -6.1, driftX: 30, rotateDeg: 45, opacity: 0.88 },
      { id: 'ni-4', symbol: '🏮', leftPercent: 34, startYPercent: 95, sizePx: 16, durationSec: 13.4, delaySec: -2.4, driftX: -18, rotateDeg: -15, opacity: 0.84, desktopOnly: true },
      { id: 'ni-5', symbol: '', leftPercent: 43, startYPercent: 92, sizePx: 18, durationSec: 9.4, delaySec: -5.2, driftX: 28, rotateDeg: 0, opacity: 0.94, isGlowOrb: true },
      { id: 'ni-6', symbol: '⭐', leftPercent: 53, startYPercent: 90, sizePx: 15, durationSec: 11.2, delaySec: -7.6, driftX: -26, rotateDeg: 80, opacity: 0.88 },
      { id: 'ni-7', symbol: '', leftPercent: 63, startYPercent: 95, sizePx: 20, durationSec: 10.5, delaySec: -1.8, driftX: 22, rotateDeg: 0, opacity: 0.92, isGlowOrb: true },
      { id: 'ni-8', symbol: '💫', leftPercent: 73, startYPercent: 88, sizePx: 16, durationSec: 12.1, delaySec: -4.7, driftX: -28, rotateDeg: -40, opacity: 0.86 },
      { id: 'ni-9', symbol: '', leftPercent: 82, startYPercent: 93, sizePx: 15, durationSec: 9.8, delaySec: -8.3, driftX: 24, rotateDeg: 0, opacity: 0.95, isGlowOrb: true },
      { id: 'ni-10', symbol: '✨', leftPercent: 91, startYPercent: 90, sizePx: 15, durationSec: 10.8, delaySec: -2.9, driftX: -20, rotateDeg: 60, opacity: 0.9 },
      { id: 'ni-11', symbol: '🦋', leftPercent: 19, startYPercent: 93, sizePx: 14, durationSec: 13.2, delaySec: -9.8, driftX: 32, rotateDeg: 20, opacity: 0.8, desktopOnly: true },
      { id: 'ni-12', symbol: '', leftPercent: 48, startYPercent: 94, sizePx: 14, durationSec: 11.4, delaySec: -4.1, driftX: -22, rotateDeg: 0, opacity: 0.9, desktopOnly: true, isGlowOrb: true },
      { id: 'ni-13', symbol: '🌟', leftPercent: 68, startYPercent: 91, sizePx: 15, durationSec: 12.6, delaySec: -6.8, driftX: 26, rotateDeg: -50, opacity: 0.85, desktopOnly: true },
      { id: 'ni-14', symbol: '🏮', leftPercent: 87, startYPercent: 95, sizePx: 15, durationSec: 14, delaySec: -5.4, driftX: -16, rotateDeg: 15, opacity: 0.82, desktopOnly: true },
    ],
  },

  rainbow: {
    id: 'rainbow',
    name: 'Vườn Cầu Vồng Kẹo Mây',
    shortName: 'Cầu Vồng',
    monthsLabel: 'Chế độ Cầu Vồng Cổ Tích',
    months: [],
    emoji: '🌈',
    atmosphereNote:
      'Vòm cầu vồng pastel bảy sắc rực rỡ nối liền những đám mây kẹo bông gòn, kẹo sao Konpeito và mưa bụi phép thuật.',
    bgImage: rainbowGardenBackdropSvg,
    fallbackGradient:
      'linear-gradient(135deg, #fbcfe8 0%, #fef08a 28%, #bbf7d0 55%, #bae6fd 78%, #e9d5ff 100%)',
    stageBorderClass: 'border-fuchsia-300/90 dark:border-fuchsia-600/80 shadow-[0_0_25px_rgba(244,114,182,0.22)]',
    stageTintLight: 'rgba(255, 248, 254, 0.28)',
    stageTintDark: 'rgba(42, 18, 48, 0.34)',
    activeTabClass:
      'bg-gradient-to-r from-pink-500 via-amber-500 to-sky-500 text-white shadow-sm',
    particleMotion: 'petal-fall',
    particleColorClass: 'text-pink-500 dark:text-pink-300',
    glowOrbStyle:
      'radial-gradient(circle, rgba(244,114,182,0.95) 0%, rgba(250,204,21,0.55) 45%, rgba(56,189,248,0) 78%)',
    particles: [
      { id: 'rb-1', symbol: '🌈', leftPercent: 6, startYPercent: -8, sizePx: 18, durationSec: 11.2, delaySec: -1.1, driftX: 44, rotateDeg: 25, opacity: 0.9 },
      { id: 'rb-2', symbol: '☁️', leftPercent: 15, startYPercent: -12, sizePx: 17, durationSec: 13.4, delaySec: -4.6, driftX: -32, rotateDeg: -15, opacity: 0.85 },
      { id: 'rb-3', symbol: '🍬', leftPercent: 25, startYPercent: -6, sizePx: 16, durationSec: 10.4, delaySec: -7.2, driftX: 48, rotateDeg: 160, opacity: 0.88 },
      { id: 'rb-4', symbol: '🦄', leftPercent: 34, startYPercent: -10, sizePx: 16, durationSec: 13.8, delaySec: -2.4, driftX: -28, rotateDeg: 20, opacity: 0.82, desktopOnly: true },
      { id: 'rb-5', symbol: '', leftPercent: 44, startYPercent: -8, sizePx: 16, durationSec: 9.8, delaySec: -5.5, driftX: 38, rotateDeg: 0, opacity: 0.92, isGlowOrb: true },
      { id: 'rb-6', symbol: '✨', leftPercent: 53, startYPercent: -14, sizePx: 16, durationSec: 10.6, delaySec: -8.1, driftX: -40, rotateDeg: 180, opacity: 0.88 },
      { id: 'rb-7', symbol: '🎀', leftPercent: 62, startYPercent: -6, sizePx: 16, durationSec: 12.2, delaySec: -3.3, driftX: 46, rotateDeg: -120, opacity: 0.86 },
      { id: 'rb-8', symbol: '🌈', leftPercent: 72, startYPercent: -10, sizePx: 18, durationSec: 11.6, delaySec: -6.2, driftX: -34, rotateDeg: 30, opacity: 0.9 },
      { id: 'rb-9', symbol: '🍭', leftPercent: 81, startYPercent: -8, sizePx: 16, durationSec: 12.8, delaySec: -1.8, driftX: 36, rotateDeg: 145, opacity: 0.85 },
      { id: 'rb-10', symbol: '☁️', leftPercent: 90, startYPercent: -12, sizePx: 16, durationSec: 11, delaySec: -9.1, driftX: -42, rotateDeg: -20, opacity: 0.84 },
      { id: 'rb-11', symbol: '🌸', leftPercent: 19, startYPercent: -10, sizePx: 15, durationSec: 14.2, delaySec: -10.6, driftX: 34, rotateDeg: 130, opacity: 0.78, desktopOnly: true },
      { id: 'rb-12', symbol: '', leftPercent: 48, startYPercent: -8, sizePx: 14, durationSec: 11.4, delaySec: -0.9, driftX: -36, rotateDeg: 0, opacity: 0.88, desktopOnly: true, isGlowOrb: true },
      { id: 'rb-13', symbol: '🍬', leftPercent: 67, startYPercent: -12, sizePx: 15, durationSec: 13.2, delaySec: -9.5, driftX: 40, rotateDeg: -140, opacity: 0.8, desktopOnly: true },
      { id: 'rb-14', symbol: '✨', leftPercent: 86, startYPercent: -6, sizePx: 15, durationSec: 12, delaySec: -4.4, driftX: -28, rotateDeg: 170, opacity: 0.84, desktopOnly: true },
    ],
  },

  weather: {
    id: 'weather',
    name: 'Vườn Thời Tiết Kỳ Ảo Trên Mây',
    shortName: 'Vườn Thời Tiết',
    monthsLabel: 'Chế độ Đảo Mây Thời Tiết Phép Thuật',
    months: [],
    emoji: '🌦️',
    atmosphereNote:
      'Đảo mây lăng kính hội tụ mọi hiện tượng thời tiết cổ tích: nắng mật ong, mưa kẹo sao, sương anh đào và chuông gió ngân vang.',
    bgImage: weatherGardenBackdropSvg,
    fallbackGradient:
      'linear-gradient(135deg, #bae6fd 0%, #e0e7ff 34%, #fce7f3 68%, #fef3c7 100%)',
    stageBorderClass:
      'border-cyan-300/90 dark:border-cyan-500/80 shadow-[0_0_25px_rgba(56,189,248,0.24)]',
    stageTintLight: 'rgba(240, 249, 255, 0.28)',
    stageTintDark: 'rgba(15, 28, 46, 0.36)',
    activeTabClass:
      'bg-gradient-to-r from-sky-500 via-violet-500 to-pink-500 text-white shadow-sm',
    particleMotion: 'petal-fall',
    particleColorClass: 'text-sky-500 dark:text-sky-300',
    glowOrbStyle:
      'radial-gradient(circle, rgba(56,189,248,0.95) 0%, rgba(244,114,182,0.55) 48%, rgba(254,240,138,0) 78%)',
    particles: [
      { id: 'we-1', symbol: '🌦️', leftPercent: 6, startYPercent: -8, sizePx: 18, durationSec: 10.8, delaySec: -1.2, driftX: 38, rotateDeg: 20, opacity: 0.9 },
      { id: 'we-2', symbol: '🍬', leftPercent: 15, startYPercent: -12, sizePx: 16, durationSec: 9.6, delaySec: -4.1, driftX: -28, rotateDeg: 140, opacity: 0.88 },
      { id: 'we-3', symbol: '🎐', leftPercent: 25, startYPercent: -6, sizePx: 17, durationSec: 11.5, delaySec: -6.8, driftX: 34, rotateDeg: -25, opacity: 0.9 },
      { id: 'we-4', symbol: '🌈', leftPercent: 35, startYPercent: -10, sizePx: 16, durationSec: 12.6, delaySec: -2.3, driftX: -24, rotateDeg: 15, opacity: 0.86, desktopOnly: true },
      { id: 'we-5', symbol: '', leftPercent: 45, startYPercent: -8, sizePx: 16, durationSec: 9.2, delaySec: -5.4, driftX: 32, rotateDeg: 0, opacity: 0.94, isGlowOrb: true },
      { id: 'we-6', symbol: '💧', leftPercent: 54, startYPercent: -12, sizePx: 14, durationSec: 8.4, delaySec: -7.9, driftX: -30, rotateDeg: 20, opacity: 0.86 },
      { id: 'we-7', symbol: '☀️', leftPercent: 63, startYPercent: -6, sizePx: 17, durationSec: 11.8, delaySec: -3.2, driftX: 40, rotateDeg: 90, opacity: 0.88 },
      { id: 'we-8', symbol: '❄️', leftPercent: 73, startYPercent: -10, sizePx: 16, durationSec: 10.4, delaySec: -6.1, driftX: -28, rotateDeg: 180, opacity: 0.88 },
      { id: 'we-9', symbol: '🫧', leftPercent: 82, startYPercent: -8, sizePx: 16, durationSec: 11.2, delaySec: -1.7, driftX: 30, rotateDeg: 45, opacity: 0.86 },
      { id: 'we-10', symbol: '✨', leftPercent: 91, startYPercent: -12, sizePx: 15, durationSec: 9.8, delaySec: -8.6, driftX: -34, rotateDeg: -120, opacity: 0.9 },
      { id: 'we-11', symbol: '🌸', leftPercent: 20, startYPercent: -10, sizePx: 15, durationSec: 13.2, delaySec: -10.1, driftX: 32, rotateDeg: 150, opacity: 0.8, desktopOnly: true },
      { id: 'we-12', symbol: '', leftPercent: 49, startYPercent: -8, sizePx: 14, durationSec: 10.6, delaySec: -0.8, driftX: -30, rotateDeg: 0, opacity: 0.9, desktopOnly: true, isGlowOrb: true },
      { id: 'we-13', symbol: '🌠', leftPercent: 68, startYPercent: -12, sizePx: 16, durationSec: 11.4, delaySec: -9.2, driftX: 44, rotateDeg: 35, opacity: 0.85, desktopOnly: true },
      { id: 'we-14', symbol: '🍯', leftPercent: 87, startYPercent: -6, sizePx: 15, durationSec: 12.2, delaySec: -4.5, driftX: -24, rotateDeg: 25, opacity: 0.84, desktopOnly: true },
    ],
  },
};

export const GARDEN_FANTASY_WEATHERS: Record<GardenWeatherId, GardenFantasyWeatherTheme> = {
  'clear-bliss': {
    id: 'clear-bliss',
    name: 'Nắng Kẹo Bông Dịu Ngọt',
    shortName: 'Nắng Kẹo Bông',
    emoji: '☀️',
    tagline: 'Trời trong veo với những đám mây kẹo bông hồng lững lờ trôi và gió thơm hương vani.',
    blessingLabel: '+15 Dream · +1 Candy · +12 EXP khi thu hoạch',
    spiritReaction: 'đang nằm phơi nắng kẹo bông ấm áp và lim dim đôi mắt hạnh phúc~',
    skyOverlayGradient:
      'linear-gradient(180deg, rgba(255, 237, 213, 0.22) 0%, rgba(254, 249, 195, 0.12) 50%, rgba(255, 255, 255, 0) 100%)',
    activePillClass: 'bg-amber-500 text-white shadow-xs',
    badgeClass:
      'bg-amber-500/15 tbgm-permanent-black border-amber-300/70 dark:border-amber-600/70',
    bonusDream: 15,
    bonusCandy: 1,
    bonusStar: 0,
    bonusExp: 12,
    claimDream: 180,
    claimCandy: 4,
    claimStar: 2,
    claimExp: 25,
    rewardItem: {
      id: 'weather-gift-clear-bliss',
      name: 'Mây Nắng Kẹo Bông Vani',
      emoji: '☀️',
      rarity: 'Hiếm',
      description: 'Kỷ vật thời tiết thu thập từ bầu trời Nắng Kẹo Bông Dịu Ngọt.',
    },
    recommendedTrackId: 'pastel-music-box',
    particleMotion: 'firefly-rise',
    particleColorClass: 'text-amber-400',
    glowOrbStyle:
      'radial-gradient(circle, rgba(254,240,138,0.95) 0%, rgba(253,186,116,0.45) 55%, rgba(253,186,116,0) 80%)',
    particles: [
      { id: 'wc-1', symbol: '☁️', leftPercent: 10, startYPercent: 86, sizePx: 17, durationSec: 13, delaySec: -1.5, driftX: 40, rotateDeg: 8, opacity: 0.78 },
      { id: 'wc-2', symbol: '✨', leftPercent: 26, startYPercent: 92, sizePx: 14, durationSec: 9.5, delaySec: -4.2, driftX: -24, rotateDeg: 45, opacity: 0.85 },
      { id: 'wc-3', symbol: '', leftPercent: 44, startYPercent: 90, sizePx: 16, durationSec: 10.5, delaySec: -2.8, driftX: 28, rotateDeg: 0, opacity: 0.85, isGlowOrb: true },
      { id: 'wc-4', symbol: '🫧', leftPercent: 62, startYPercent: 94, sizePx: 16, durationSec: 11.2, delaySec: -6.4, driftX: -30, rotateDeg: 20, opacity: 0.82 },
      { id: 'wc-5', symbol: '☁️', leftPercent: 78, startYPercent: 88, sizePx: 18, durationSec: 14, delaySec: -3.1, driftX: 34, rotateDeg: -8, opacity: 0.75 },
      { id: 'wc-6', symbol: '✨', leftPercent: 90, startYPercent: 91, sizePx: 14, durationSec: 10.2, delaySec: -7.5, driftX: -22, rotateDeg: 60, opacity: 0.84 },
    ],
  },

  'konpeito-rain': {
    id: 'konpeito-rain',
    name: 'Mưa Kẹo Sao Konpeito',
    shortName: 'Mưa Kẹo Sao',
    emoji: '🍬',
    tagline: 'Từng hạt mưa hóa thành kẹo sao đường Konpeito đủ sắc màu rơi tí tách xuống luống cây!',
    blessingLabel: '+28 Dream · +3 Candy · +1 Star · +15 EXP khi thu hoạch',
    spiritReaction: 'đang há miệng cười tít mắt đón những viên kẹo sao Konpeito ngọt lịm rơi từ bầu trời!',
    skyOverlayGradient:
      'linear-gradient(180deg, rgba(244, 114, 182, 0.24) 0%, rgba(192, 132, 252, 0.16) 55%, rgba(255, 255, 255, 0) 100%)',
    activePillClass: 'bg-pink-600 text-white shadow-xs',
    badgeClass:
      'bg-pink-500/15 tbgm-permanent-black border-pink-300/70 dark:border-pink-600/70',
    bonusDream: 28,
    bonusCandy: 3,
    bonusStar: 1,
    bonusExp: 15,
    claimDream: 240,
    claimCandy: 6,
    claimStar: 3,
    claimExp: 32,
    rewardItem: {
      id: 'weather-gift-konpeito-rain',
      name: 'Hũ Kẹo Sao Mưa Phép Thuật',
      emoji: '🍬',
      rarity: 'Sử Thi',
      description: 'Những viên kẹo sao Konpeito kết tinh từ cơn mưa phép thuật trong vườn.',
    },
    recommendedTrackId: 'weather-chimes',
    particleMotion: 'petal-fall',
    particleColorClass: 'text-pink-400',
    glowOrbStyle:
      'radial-gradient(circle, rgba(244,114,182,0.95) 0%, rgba(168,85,247,0.45) 55%, rgba(168,85,247,0) 80%)',
    particles: [
      { id: 'wk-1', symbol: '🍬', leftPercent: 8, startYPercent: -8, sizePx: 16, durationSec: 8.2, delaySec: -0.8, driftX: 22, rotateDeg: 180, opacity: 0.92 },
      { id: 'wk-2', symbol: '⭐', leftPercent: 18, startYPercent: -12, sizePx: 15, durationSec: 9.1, delaySec: -3.4, driftX: -18, rotateDeg: -160, opacity: 0.9 },
      { id: 'wk-3', symbol: '🍭', leftPercent: 30, startYPercent: -6, sizePx: 15, durationSec: 8.8, delaySec: -5.6, driftX: 26, rotateDeg: 140, opacity: 0.88 },
      { id: 'wk-4', symbol: '🍬', leftPercent: 43, startYPercent: -10, sizePx: 17, durationSec: 7.9, delaySec: -2.1, driftX: -20, rotateDeg: 200, opacity: 0.92 },
      { id: 'wk-5', symbol: '✨', leftPercent: 56, startYPercent: -8, sizePx: 15, durationSec: 8.6, delaySec: -6.8, driftX: 24, rotateDeg: -140, opacity: 0.88 },
      { id: 'wk-6', symbol: '🍬', leftPercent: 68, startYPercent: -12, sizePx: 16, durationSec: 9.4, delaySec: -1.5, driftX: -22, rotateDeg: 175, opacity: 0.9 },
      { id: 'wk-7', symbol: '🌟', leftPercent: 80, startYPercent: -6, sizePx: 15, durationSec: 8.4, delaySec: -4.7, driftX: 18, rotateDeg: -180, opacity: 0.88 },
      { id: 'wk-8', symbol: '🍬', leftPercent: 91, startYPercent: -10, sizePx: 16, durationSec: 8.9, delaySec: -7.2, driftX: -24, rotateDeg: 160, opacity: 0.9 },
    ],
  },

  'sakura-milk-drizzle': {
    id: 'sakura-milk-drizzle',
    name: 'Mưa Phùn Sữa Hoa Anh Đào',
    shortName: 'Mưa Sữa Anh Đào',
    emoji: '🌸',
    tagline: 'Cánh đào hồng phớt hòa cùng giọt sương sữa dâu thơm ngát tưới mát cả khu vườn.',
    blessingLabel: '+22 Dream · +2 Candy · +1 Star · +14 EXP khi thu hoạch',
    spiritReaction: 'đang đội chiếc ô lá nhỏ xinh và nhảy chân sáo dưới cơn mưa hoa anh đào sữa dâu~',
    skyOverlayGradient:
      'linear-gradient(180deg, rgba(251, 207, 232, 0.3) 0%, rgba(253, 242, 248, 0.16) 55%, rgba(255, 255, 255, 0) 100%)',
    activePillClass: 'bg-rose-500 text-white shadow-xs',
    badgeClass:
      'bg-rose-500/15 tbgm-permanent-black border-rose-300/70 dark:border-rose-600/70',
    bonusDream: 22,
    bonusCandy: 2,
    bonusStar: 1,
    bonusExp: 14,
    claimDream: 210,
    claimCandy: 5,
    claimStar: 2,
    claimExp: 28,
    rewardItem: {
      id: 'weather-gift-sakura-milk',
      name: 'Giọt Sương Sữa Hoa Anh Đào',
      emoji: '🌸',
      rarity: 'Sử Thi',
      description: 'Giọt sương hồng thơm hương sữa dâu đọng trên cánh hoa anh đào.',
    },
    recommendedTrackId: 'pastel-music-box',
    particleMotion: 'petal-fall',
    particleColorClass: 'text-rose-400',
    glowOrbStyle:
      'radial-gradient(circle, rgba(251,113,133,0.9) 0%, rgba(253,164,175,0.45) 55%, rgba(253,164,175,0) 80%)',
    particles: [
      { id: 'ws-1', symbol: '🌸', leftPercent: 7, startYPercent: -8, sizePx: 17, durationSec: 9.6, delaySec: -1.2, driftX: 46, rotateDeg: 160, opacity: 0.9 },
      { id: 'ws-2', symbol: '💧', leftPercent: 19, startYPercent: -10, sizePx: 13, durationSec: 7.4, delaySec: -3.8, driftX: 28, rotateDeg: 15, opacity: 0.8 },
      { id: 'ws-3', symbol: '🍓', leftPercent: 32, startYPercent: -6, sizePx: 14, durationSec: 10.2, delaySec: -5.4, driftX: 38, rotateDeg: -140, opacity: 0.85 },
      { id: 'ws-4', symbol: '🌸', leftPercent: 46, startYPercent: -12, sizePx: 18, durationSec: 9.2, delaySec: -2.1, driftX: 52, rotateDeg: 190, opacity: 0.92 },
      { id: 'ws-5', symbol: '🫧', leftPercent: 59, startYPercent: -8, sizePx: 15, durationSec: 8.5, delaySec: -6.7, driftX: 34, rotateDeg: 40, opacity: 0.84 },
      { id: 'ws-6', symbol: '🌸', leftPercent: 73, startYPercent: -10, sizePx: 16, durationSec: 9.8, delaySec: -4.3, driftX: 44, rotateDeg: -165, opacity: 0.88 },
      { id: 'ws-7', symbol: '💧', leftPercent: 86, startYPercent: -6, sizePx: 13, durationSec: 7.8, delaySec: -7.1, driftX: 30, rotateDeg: 20, opacity: 0.8 },
    ],
  },

  'double-rainbow-mist': {
    id: 'double-rainbow-mist',
    name: 'Cầu Vồng Đôi & Bong Bóng Mơ',
    shortName: 'Cầu Vồng Đôi',
    emoji: '🌈',
    tagline: 'Cầu vồng đôi bảy sắc cùng hàng trăm bong bóng xà phòng lấp lánh bay khắp bầu trời.',
    blessingLabel: '+35 Dream · +2 Candy · +2 Star · +18 EXP khi thu hoạch',
    spiritReaction: 'đang thích thú chạm mũi vào những quả bong bóng cầu vồng lấp lánh bay ngang qua!',
    skyOverlayGradient:
      'linear-gradient(135deg, rgba(244, 114, 182, 0.22) 0%, rgba(250, 204, 21, 0.18) 35%, rgba(56, 189, 248, 0.22) 70%, rgba(168, 85, 247, 0.22) 100%)',
    activePillClass:
      'bg-gradient-to-r from-pink-500 via-amber-500 to-sky-500 text-white shadow-xs',
    badgeClass:
      'bg-fuchsia-500/15 tbgm-permanent-black border-fuchsia-300/70 dark:border-fuchsia-600/70',
    bonusDream: 35,
    bonusCandy: 2,
    bonusStar: 2,
    bonusExp: 18,
    claimDream: 280,
    claimCandy: 6,
    claimStar: 4,
    claimExp: 36,
    rewardItem: {
      id: 'weather-gift-double-rainbow',
      name: 'Lăng Kính Cầu Vồng Đôi',
      emoji: '🌈',
      rarity: 'Huyền Thoại',
      description: 'Viên pha lê tỏa ánh cầu vồng đôi bảy sắc rực rỡ giữa khu vườn.',
    },
    recommendedTrackId: 'rainbow-waltz',
    particleMotion: 'firefly-rise',
    particleColorClass: 'text-sky-400',
    glowOrbStyle:
      'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(244,114,182,0.55) 45%, rgba(56,189,248,0) 80%)',
    particles: [
      { id: 'wr-1', symbol: '🌈', leftPercent: 9, startYPercent: 92, sizePx: 18, durationSec: 11.4, delaySec: -1.1, driftX: 34, rotateDeg: 18, opacity: 0.92 },
      { id: 'wr-2', symbol: '🫧', leftPercent: 22, startYPercent: 95, sizePx: 17, durationSec: 9.2, delaySec: -3.7, driftX: -28, rotateDeg: 45, opacity: 0.9 },
      { id: 'wr-3', symbol: '✨', leftPercent: 36, startYPercent: 90, sizePx: 15, durationSec: 10.1, delaySec: -5.9, driftX: 26, rotateDeg: -40, opacity: 0.88 },
      { id: 'wr-4', symbol: '🫧', leftPercent: 50, startYPercent: 94, sizePx: 19, durationSec: 8.8, delaySec: -2.3, driftX: -32, rotateDeg: 30, opacity: 0.92 },
      { id: 'wr-5', symbol: '🌈', leftPercent: 64, startYPercent: 91, sizePx: 17, durationSec: 11.8, delaySec: -6.5, driftX: 30, rotateDeg: -15, opacity: 0.9 },
      { id: 'wr-6', symbol: '🎀', leftPercent: 77, startYPercent: 93, sizePx: 15, durationSec: 10.4, delaySec: -4.1, driftX: -24, rotateDeg: 25, opacity: 0.86 },
      { id: 'wr-7', symbol: '🫧', leftPercent: 89, startYPercent: 95, sizePx: 16, durationSec: 9.6, delaySec: -7.8, driftX: 22, rotateDeg: -30, opacity: 0.9 },
    ],
  },

  'starlight-meteor': {
    id: 'starlight-meteor',
    name: 'Mưa Sao Băng & Đom Đóm Pha Lê',
    shortName: 'Mưa Sao Băng',
    emoji: '🌠',
    tagline: 'Những ngôi sao băng ước nguyện vụt qua bầu trời cùng đàn đom đóm pha lê phát sáng.',
    blessingLabel: '+30 Dream · +1 Candy · +3 Star · +16 EXP khi thu hoạch',
    spiritReaction: 'đang chắp hai chân trước ước nguyện dưới cơn mưa sao băng lấp lánh~',
    skyOverlayGradient:
      'linear-gradient(180deg, rgba(49, 46, 129, 0.38) 0%, rgba(88, 28, 135, 0.24) 55%, rgba(15, 23, 42, 0.1) 100%)',
    activePillClass: 'bg-indigo-600 text-white shadow-xs',
    badgeClass:
      'bg-indigo-500/15 tbgm-permanent-black border-indigo-300/70 dark:border-indigo-600/70',
    bonusDream: 30,
    bonusCandy: 1,
    bonusStar: 3,
    bonusExp: 16,
    claimDream: 260,
    claimCandy: 5,
    claimStar: 5,
    claimExp: 34,
    rewardItem: {
      id: 'weather-gift-starlight-meteor',
      name: 'Mảnh Sao Băng Ước Nguyện',
      emoji: '🌠',
      rarity: 'Huyền Thoại',
      description: 'Mảnh sao băng phát sáng rơi xuống Vườn Đêm mang theo điều ước ngọt ngào.',
    },
    recommendedTrackId: 'starlight-lullaby',
    particleMotion: 'leaf-drift',
    particleColorClass: 'text-yellow-300',
    glowOrbStyle:
      'radial-gradient(circle, rgba(254,240,138,1) 0%, rgba(129,140,248,0.6) 50%, rgba(129,140,248,0) 80%)',
    particles: [
      { id: 'wm-1', symbol: '🌠', leftPercent: 8, startYPercent: -8, sizePx: 18, durationSec: 7.8, delaySec: -0.9, driftX: 72, rotateDeg: 35, opacity: 0.95 },
      { id: 'wm-2', symbol: '✨', leftPercent: 21, startYPercent: -10, sizePx: 15, durationSec: 9.2, delaySec: -3.5, driftX: 54, rotateDeg: 90, opacity: 0.9 },
      { id: 'wm-3', symbol: '', leftPercent: 35, startYPercent: -6, sizePx: 16, durationSec: 8.6, delaySec: -5.2, driftX: 48, rotateDeg: 0, opacity: 0.94, isGlowOrb: true },
      { id: 'wm-4', symbol: '🌠', leftPercent: 49, startYPercent: -12, sizePx: 19, durationSec: 7.4, delaySec: -2.2, driftX: 78, rotateDeg: 35, opacity: 0.95 },
      { id: 'wm-5', symbol: '⭐', leftPercent: 63, startYPercent: -8, sizePx: 15, durationSec: 8.9, delaySec: -6.4, driftX: 52, rotateDeg: 140, opacity: 0.9 },
      { id: 'wm-6', symbol: '💫', leftPercent: 77, startYPercent: -10, sizePx: 16, durationSec: 8.2, delaySec: -4.1, driftX: 64, rotateDeg: 45, opacity: 0.92 },
      { id: 'wm-7', symbol: '🌠', leftPercent: 89, startYPercent: -6, sizePx: 17, durationSec: 7.6, delaySec: -7.1, driftX: 68, rotateDeg: 35, opacity: 0.94 },
    ],
  },

  'cotton-candy-snow': {
    id: 'cotton-candy-snow',
    name: 'Tuyết Kẹo Bông Gòn Hồng',
    shortName: 'Tuyết Kẹo Bông',
    emoji: '❄️',
    tagline: 'Những bông tuyết mềm xốp như kẹo bông gòn dâu tây rơi nhẹ phủ ngọt cả khu vườn.',
    blessingLabel: '+24 Dream · +2 Candy · +1 Star · +14 EXP khi thu hoạch',
    spiritReaction: 'đang lăn tròn nghịch những bông tuyết kẹo bông gòn hồng mềm xốp!',
    skyOverlayGradient:
      'linear-gradient(180deg, rgba(224, 242, 254, 0.32) 0%, rgba(252, 231, 243, 0.24) 55%, rgba(255, 255, 255, 0) 100%)',
    activePillClass: 'bg-sky-500 text-white shadow-xs',
    badgeClass:
      'bg-sky-500/15 tbgm-permanent-black border-sky-300/70 dark:border-sky-600/70',
    bonusDream: 24,
    bonusCandy: 2,
    bonusStar: 1,
    bonusExp: 14,
    claimDream: 220,
    claimCandy: 5,
    claimStar: 3,
    claimExp: 30,
    rewardItem: {
      id: 'weather-gift-cotton-snow',
      name: 'Bông Tuyết Kẹo Bông Gòn Hồng',
      emoji: '❄️',
      rarity: 'Sử Thi',
      description: 'Bông tuyết ngọt ngào tan ngay trên đầu lưỡi với vị kẹo bông dâu.',
    },
    recommendedTrackId: 'pastel-music-box',
    particleMotion: 'snow-fall',
    particleColorClass: 'text-sky-300',
    glowOrbStyle:
      'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(244,114,182,0.5) 50%, rgba(186,230,253,0) 80%)',
    particles: [
      { id: 'wcc-1', symbol: '❄️', leftPercent: 7, startYPercent: -8, sizePx: 16, durationSec: 10.5, delaySec: -1.1, driftX: 22, rotateDeg: 180, opacity: 0.9 },
      { id: 'wcc-2', symbol: '🍧', leftPercent: 20, startYPercent: -12, sizePx: 15, durationSec: 11.8, delaySec: -4.2, driftX: -20, rotateDeg: -40, opacity: 0.84 },
      { id: 'wcc-3', symbol: '', leftPercent: 34, startYPercent: -6, sizePx: 14, durationSec: 9.6, delaySec: -6.5, driftX: 18, rotateDeg: 0, opacity: 0.94, isGlowOrb: true },
      { id: 'wcc-4', symbol: '❄️', leftPercent: 48, startYPercent: -10, sizePx: 18, durationSec: 10.9, delaySec: -2.4, driftX: -24, rotateDeg: 190, opacity: 0.92 },
      { id: 'wcc-5', symbol: '☁️', leftPercent: 62, startYPercent: -8, sizePx: 16, durationSec: 12.2, delaySec: -5.8, driftX: 20, rotateDeg: 15, opacity: 0.85 },
      { id: 'wcc-6', symbol: '❄️', leftPercent: 76, startYPercent: -12, sizePx: 16, durationSec: 10.2, delaySec: -3.3, driftX: -18, rotateDeg: -160, opacity: 0.9 },
      { id: 'wcc-7', symbol: '', leftPercent: 89, startYPercent: -6, sizePx: 13, durationSec: 9.8, delaySec: -7.7, driftX: 16, rotateDeg: 0, opacity: 0.92, isGlowOrb: true },
    ],
  },

  'honey-aurora': {
    id: 'honey-aurora',
    name: 'Cực Quang Mật Ong Vàng',
    shortName: 'Cực Quang Mật Ong',
    emoji: '🍯',
    tagline: 'Dải cực quang ánh mật ong hòa quyện sắc tím hồng rót năng lượng phép thuật ấm áp cho cây trồng.',
    blessingLabel: '+32 Dream · +2 Candy · +2 Star · +16 EXP khi thu hoạch',
    spiritReaction: 'đang ngước nhìn dải cực quang mật ong lấp lánh trên bầu trời với đôi mắt tròn xoe!',
    skyOverlayGradient:
      'linear-gradient(135deg, rgba(251, 191, 36, 0.25) 0%, rgba(244, 114, 182, 0.2) 50%, rgba(52, 211, 153, 0.22) 100%)',
    activePillClass: 'bg-amber-600 text-white shadow-xs',
    badgeClass:
      'bg-amber-500/15 tbgm-permanent-black border-amber-300/70 dark:border-amber-600/70',
    bonusDream: 32,
    bonusCandy: 2,
    bonusStar: 2,
    bonusExp: 16,
    claimDream: 250,
    claimCandy: 5,
    claimStar: 4,
    claimExp: 34,
    rewardItem: {
      id: 'weather-gift-honey-aurora',
      name: 'Giọt Mật Ong Cực Quang',
      emoji: '🍯',
      rarity: 'Huyền Thoại',
      description: 'Mật ong ánh cực quang vàng óng mang năng lượng phép thuật ấm áp.',
    },
    recommendedTrackId: 'honey-sunbeam',
    particleMotion: 'firefly-rise',
    particleColorClass: 'text-amber-300',
    glowOrbStyle:
      'radial-gradient(circle, rgba(253,224,71,0.98) 0%, rgba(52,211,153,0.55) 50%, rgba(244,114,182,0) 80%)',
    particles: [
      { id: 'wha-1', symbol: '🍯', leftPercent: 9, startYPercent: 92, sizePx: 16, durationSec: 11.2, delaySec: -1.3, driftX: 28, rotateDeg: 20, opacity: 0.88 },
      { id: 'wha-2', symbol: '', leftPercent: 23, startYPercent: 94, sizePx: 18, durationSec: 9.4, delaySec: -3.9, driftX: -24, rotateDeg: 0, opacity: 0.94, isGlowOrb: true },
      { id: 'wha-3', symbol: '🐝', leftPercent: 37, startYPercent: 90, sizePx: 15, durationSec: 10.6, delaySec: -6.1, driftX: 32, rotateDeg: -15, opacity: 0.88 },
      { id: 'wha-4', symbol: '✨', leftPercent: 51, startYPercent: 95, sizePx: 16, durationSec: 9.8, delaySec: -2.5, driftX: -26, rotateDeg: 60, opacity: 0.92 },
      { id: 'wha-5', symbol: '', leftPercent: 65, startYPercent: 91, sizePx: 19, durationSec: 10.2, delaySec: -5.4, driftX: 24, rotateDeg: 0, opacity: 0.92, isGlowOrb: true },
      { id: 'wha-6', symbol: '🌼', leftPercent: 79, startYPercent: 93, sizePx: 16, durationSec: 11.6, delaySec: -4.2, driftX: -22, rotateDeg: 90, opacity: 0.86 },
      { id: 'wha-7', symbol: '✨', leftPercent: 90, startYPercent: 90, sizePx: 15, durationSec: 9.6, delaySec: -7.4, driftX: 20, rotateDeg: -45, opacity: 0.9 },
    ],
  },
};
