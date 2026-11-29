import { extractSafeYoutubeId } from './helpers';

export type HauntedSynthStyle =
  | 'circus-waltz'
  | 'gothic-organ'
  | 'porcelain-box'
  | 'manor-piano'
  | 'crypt-violin'
  | 'midnight-clock';

export interface HauntedMusicTrack {
  id: string;
  title: string;
  artist: string;
  emoji: string;
  mood: string;
  source: 'builtin' | 'youtube';
  synthStyle?: HauntedSynthStyle;
  youtubeUrl?: string;
  youtubeId?: string;
  addedAt?: number;
}

export const HAUNTED_MUSIC_STORAGE_KEY = 'tbgm_horror_haunted_music_v1';
export const HAUNTED_MUSIC_SETTINGS_KEY = 'tbgm_horror_haunted_music_prefs_v1';
export const HAUNTED_MUSIC_SYNC_EVENT = 'tbgm-haunted-music-updated';

export const BUILTIN_HAUNTED_TRACKS: HauntedMusicTrack[] = [
  {
    id: 'haunted-circus-waltz',
    title: 'Valse Rạp Xiếc Quỷ Ám (Cursed Calliope)',
    artist: 'Đoàn Xiếc Bóng Đêm',
    emoji: '🎪',
    mood: 'Vòng xoay ma quái 3/4',
    source: 'builtin',
    synthStyle: 'circus-waltz',
  },
  {
    id: 'haunted-porcelain-box',
    title: 'Hộp Nhạc Búp Bê Sứ Vỡ',
    artist: 'Nghệ Nhân Khâu Rối',
    emoji: '🪆',
    mood: 'Chuông hộp nhạc rợn người',
    source: 'builtin',
    synthStyle: 'porcelain-box',
  },
  {
    id: 'haunted-gothic-organ',
    title: 'Đại Phong Cầm Thánh Đường Đen',
    artist: 'Hầm Mộ Huyết Nguyệt',
    emoji: '⛪',
    mood: 'Âm hưởng Gothic trầm sâu',
    source: 'builtin',
    synthStyle: 'gothic-organ',
  },
  {
    id: 'haunted-manor-piano',
    title: 'Dương Cầm Hành Lang Số 13',
    artist: 'Biệt Thự Không Bóng',
    emoji: '🎹',
    mood: 'Phím đàn đêm khuya',
    source: 'builtin',
    synthStyle: 'manor-piano',
  },
  {
    id: 'haunted-crypt-violin',
    title: 'Vĩ Cầm Dưới Ánh Nến Đen',
    artist: 'Nhân Chứng Cõi Âm',
    emoji: '🎻',
    mood: 'Tiếng kéo dây ám ảnh',
    source: 'builtin',
    synthStyle: 'crypt-violin',
  },
  {
    id: 'haunted-midnight-clock',
    title: 'Đồng Hồ 03:33 & Gió Rừng Ma',
    artist: 'Góc Kinh Dị Tiệm Bánh',
    emoji: '🕰️',
    mood: 'Chuông cổ · Sàn cót két · Gió hú',
    source: 'builtin',
    synthStyle: 'midnight-clock',
  },
];

export interface HauntedMusicPrefs {
  autoRandomOnEnter: boolean;
}

export function readHauntedMusicPrefs(): HauntedMusicPrefs {
  try {
    if (typeof window === 'undefined') return { autoRandomOnEnter: true };
    const raw = window.localStorage.getItem(HAUNTED_MUSIC_SETTINGS_KEY);
    if (!raw) return { autoRandomOnEnter: true };
    const parsed = JSON.parse(raw) as Partial<HauntedMusicPrefs>;
    return {
      autoRandomOnEnter: parsed.autoRandomOnEnter ?? true,
    };
  } catch {
    return { autoRandomOnEnter: true };
  }
}

export function writeHauntedMusicPrefs(prefs: HauntedMusicPrefs): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(HAUNTED_MUSIC_SETTINGS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}

export function readCustomYoutubeHauntedTracks(): HauntedMusicTrack[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(HAUNTED_MUSIC_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is HauntedMusicTrack =>
        Boolean(t && typeof t.id === 'string' && typeof t.youtubeId === 'string' && t.source === 'youtube')
    );
  } catch {
    return [];
  }
}

function writeCustomYoutubeHauntedTracks(tracks: HauntedMusicTrack[]): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(HAUNTED_MUSIC_STORAGE_KEY, JSON.stringify(tracks));
    window.dispatchEvent(new CustomEvent(HAUNTED_MUSIC_SYNC_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAllHauntedMusicTracks(): HauntedMusicTrack[] {
  return [...readCustomYoutubeHauntedTracks(), ...BUILTIN_HAUNTED_TRACKS];
}

export function addYoutubeHauntedTrack(
  rawUrl: string,
  customTitle?: string
): { ok: true; track: HauntedMusicTrack } | { ok: false; message: string } {
  const youtubeId = extractSafeYoutubeId(rawUrl);
  if (!youtubeId) {
    return {
      ok: false,
      message:
        'Link YouTube chưa hợp lệ (hỗ trợ youtube.com/watch?v=..., youtu.be/..., music.youtube.com/..., shorts/...).',
    };
  }

  const existing = readCustomYoutubeHauntedTracks();
  const duplicate = existing.find((t) => t.youtubeId === youtubeId);
  if (duplicate) {
    return { ok: true, track: duplicate };
  }

  const cleanTitle = (customTitle || '').trim();
  const nextTrack: HauntedMusicTrack = {
    id: `yt-haunted-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: cleanTitle || `Nhạc YouTube Ma Ám #${existing.length + 1}`,
    artist: 'YouTube Archive',
    emoji: '🎬',
    mood: 'Liên kết YouTube cá nhân',
    source: 'youtube',
    youtubeUrl: rawUrl.trim(),
    youtubeId,
    addedAt: Date.now(),
  };

  writeCustomYoutubeHauntedTracks([nextTrack, ...existing]);
  return { ok: true, track: nextTrack };
}

export function removeYoutubeHauntedTrack(trackId: string): void {
  const existing = readCustomYoutubeHauntedTracks();
  const next = existing.filter((t) => t.id !== trackId);
  writeCustomYoutubeHauntedTracks(next);
}

export function pickRandomHauntedTrack(
  tracks: HauntedMusicTrack[],
  excludeTrackId?: string
): HauntedMusicTrack {
  if (tracks.length === 0) return BUILTIN_HAUNTED_TRACKS[0];
  if (tracks.length === 1) return tracks[0];
  const pool = excludeTrackId ? tracks.filter((t) => t.id !== excludeTrackId) : tracks;
  const usable = pool.length > 0 ? pool : tracks;
  const idx = Math.floor(Math.random() * usable.length);
  return usable[idx] || tracks[0];
}
