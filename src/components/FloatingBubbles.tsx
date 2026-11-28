import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  Heart,
  Music,
  Pause,
  Play,
  Plus,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import type { MusicGenre, MusicTrack } from '../types';
import { bakeryAudio, formatDateVi } from '../utils/helpers';
import { resolveKuromiSafeAvatar } from './KuromiFaceLogo';
import {
  findAdoptedSpiritBySpecies,
  getSpiritProfile,
  hasAdoptedSpiritSpecies,
  MAX_SPIRITS,
  SPIRIT_SPECIES_CATALOG,
  type SpiritCatalogEntry,
  type SpiritCategory,
  type SpiritRarity,
} from '../data/spiritCatalog';

const RARITY_STYLES: Record<SpiritRarity, string> = {
  Thường:
    'border-sky-200 bg-sky-50/90 tbgm-permanent-black dark:border-sky-800 dark:bg-sky-950/60',
  Hiếm:
    'border-indigo-200 bg-indigo-50/90 tbgm-permanent-black dark:border-indigo-800 dark:bg-indigo-950/60',
  'Sử Thi':
    'border-violet-300 bg-violet-50/90 tbgm-permanent-black dark:border-violet-700 dark:bg-violet-950/60',
  'Huyền Thoại':
    'border-amber-300 bg-amber-50/95 tbgm-permanent-black dark:border-amber-600 dark:bg-amber-950/60',
};

const CATALOG_CATEGORIES: Array<'Tất cả' | SpiritCategory> = [
  'Tất cả',
  'Thú Rừng & Thảo Nguyên',
  'Đại Dương & Sông Suối',
  'Bầu Trời & Cánh Chim',
  'Côn Trùng & Kỳ Bí',
];

const MUSIC_GENRE_OPTIONS: Array<{ value: MusicGenre; emoji: string }> = [
  { value: 'Nhạc Việt', emoji: '🇻🇳' },
  { value: 'Nhạc Trung', emoji: '🏮' },
  { value: 'Nhạc Hàn', emoji: '🇰🇷' },
  { value: 'Nhạc Nhật', emoji: '🌸' },
  { value: 'Nhạc Âu Mỹ', emoji: '🎸' },
  { value: 'Other Music', emoji: '✨' },
];

type MusicGenreTab = 'Tất cả' | 'Yêu thích' | MusicGenre;

const MUSIC_GENRE_TABS: Array<{ id: MusicGenreTab; label: string; emoji: string }> = [
  { id: 'Tất cả', label: 'Tất cả', emoji: '🎵' },
  { id: 'Yêu thích', label: 'Yêu thích', emoji: '❤️' },
  { id: 'Nhạc Việt', label: 'Nhạc Việt', emoji: '🇻🇳' },
  { id: 'Nhạc Trung', label: 'Nhạc Trung', emoji: '🏮' },
  { id: 'Nhạc Hàn', label: 'Nhạc Hàn', emoji: '🇰🇷' },
  { id: 'Nhạc Nhật', label: 'Nhạc Nhật', emoji: '🌸' },
  { id: 'Nhạc Âu Mỹ', label: 'Nhạc Âu Mỹ', emoji: '🎸' },
  { id: 'Other Music', label: 'Other Music', emoji: '✨' },
];

const VALID_GENRE_SET = new Set<string>(MUSIC_GENRE_OPTIONS.map((g) => g.value));

function resolveTrackGenre(track: MusicTrack): MusicGenre {
  if (track.genre && VALID_GENRE_SET.has(track.genre)) {
    return track.genre;
  }
  const combined = `${track.title} ${track.artist} ${track.playlist}`.toLowerCase();

  // Preset ambient musicbox tracks default to Other Music
  if (track.isPreset || ['track-1', 'track-2', 'track-3', 'track-4'].includes(track.id)) {
    return 'Other Music';
  }
  if (/[\uAC00-\uD7AF\u1100-\u11FF]/.test(combined) || /\b(kpop|k-pop|nhạc hàn|korean|ost hàn|bts|blackpink|aespa|newjeans|twice|exo|iu|seventeen|ive|le sserafim)\b/i.test(combined)) {
    return 'Nhạc Hàn';
  }
  if (/[\u3040-\u30FF]/.test(combined) || /\b(jpop|j-pop|nhạc nhật|anime|ghibli|japanese|yoasobi|kenshi|radwimps|lisa)\b/i.test(combined)) {
    return 'Nhạc Nhật';
  }
  if (/[\u4E00-\u9FFF]/.test(combined) || /(cpop|c-pop|nhạc trung|nhạc hoa|douyin|cổ phong|ost trung|chinese|hoa ngữ|luân tang|thôi tử cách|quẻ bói|gặp người đúng lúc)/i.test(combined)) {
    return 'Nhạc Trung';
  }
  if (/\b(us-uk|usuk|âu mỹ|english|billboard|taylor swift|ariana|billie eilish|ed sheeran|bruno mars|lana del rey|the weeknd)\b/i.test(combined)) {
    return 'Nhạc Âu Mỹ';
  }
  if (/(vpop|v-pop|nhạc việt|việt nam)/i.test(combined)) {
    return 'Nhạc Việt';
  }
  return 'Other Music';
}

export const FloatingBubbles: React.FC = React.memo(() => {
  const {
    entertainment,
    settings,
    updateEntertainment,
    interactWithSpirit,
    adoptSpirit,
    isAdmin,
    currentTrackId,
    isPlayingMusic,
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
    setMusicVolume,
    playTrack,
    togglePlayMusic,
    nextTrack,
    prevTrack,
    toggleFavoriteTrack,
    refreshSharedMusicTracks,
    addAdminMusicTrack,
    deleteAdminMusicTrack,
    deleteAllPresetMusicTracks,
    activeUserAccount,
    setUserAccountModalOpen,
  } = useBakery();

  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    if (!musicSleepUntilTs || musicSleepUntilTs <= Date.now()) return;
    setNowTick(Date.now());
    const id = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [musicSleepUntilTs]);

  const isMusicSleepingUntil6am = musicSleepUntilTs > nowTick;
  const sleepRemainingLabel = useMemo(() => {
    if (!isMusicSleepingUntil6am) return '';
    const diffMins = Math.max(1, Math.ceil((musicSleepUntilTs - nowTick) / 60_000));
    const hrs = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return hrs > 0 ? `còn ${hrs}g ${mins}p` : `còn ${mins} phút`;
  }, [isMusicSleepingUntil6am, musicSleepUntilTs, nowTick]);

  const offTimeStr = `${String(musicOffTime.hour).padStart(2, '0')}:${String(
    musicOffTime.minute
  ).padStart(2, '0')}`;

  // Draggable Con Dấu corner widget (defaults cleanly to bottom-right empty space)
  const [sealOffset, setSealOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const sealDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const handleSealPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    sealDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: sealOffset.x,
      origY: sealOffset.y,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture restriction
    }
  };

  const handleSealPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = sealDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
    }
    if (drag.moved) {
      const maxLeft = typeof window !== 'undefined' ? -(window.innerWidth - 190) : -240;
      const maxUp = typeof window !== 'undefined' ? -(window.innerHeight - 130) : -360;
      const nextX = Math.max(maxLeft, Math.min(8, drag.origX + dx));
      const nextY = Math.max(maxUp, Math.min(8, drag.origY + dy));
      setSealOffset({ x: nextX, y: nextY });
    }
  };

  const handleSealPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = sealDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    sealDragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    if (!drag.moved) {
      void bakeryAudio.unlock();
      setUserAccountModalOpen(true);
    }
  };

  const [spiritOpen, setSpiritOpen] = useState(false);
  const [handbookOpen, setHandbookOpen] = useState(false);
  const [handbookTab, setHandbookTab] = useState<'owned' | 'catalog'>('owned');
  const [showPopupProfile, setShowPopupProfile] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);

  // Spirit rename state (popup & handbook)
  const [renaming, setRenaming] = useState(false);
  const [renameText, setRenameText] = useState('');
  const [handbookRenameId, setHandbookRenameId] = useState<string | null>(null);
  const [handbookRenameText, setHandbookRenameText] = useState('');

  // Catalog search, filter & custom adopt naming
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState<'Tất cả' | SpiritCategory>('Tất cả');
  const [adoptNames, setAdoptNames] = useState<Record<string, string>>({});

  // Máy Nghe Nhạc genre filter, Admin Add form & Permanent Delete Mode
  const [genreFilter, setGenreFilter] = useState<MusicGenreTab>('Tất cả');
  const [showAddTrack, setShowAddTrack] = useState(false);
  const [deleteMusicMode, setDeleteMusicMode] = useState(false);
  const [confirmClearPresets, setConfirmClearPresets] = useState(false);
  const [musicBusy, setMusicBusy] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newYoutubeUrl, setNewYoutubeUrl] = useState('');
  const [newZone, setNewZone] = useState('Toàn Tiệm');
  const [newPlaylist, setNewPlaylist] = useState('Playlist Chủ Tiệm');
  const [newGenre, setNewGenre] = useState<MusicGenre>('Nhạc Việt');
  const [addError, setAddError] = useState('');

  const activeSpirit = useMemo(() => {
    return (
      entertainment.spirits.find((s) => s.id === entertainment.activeSpiritId) ||
      entertainment.spirits[0]
    );
  }, [entertainment.spirits, entertainment.activeSpiritId]);

  const activeProfile = useMemo(
    () => (activeSpirit ? getSpiritProfile(activeSpirit) : null),
    [activeSpirit]
  );

  const ownedAccessories = useMemo(() => {
    return entertainment.inventory.filter((i) => i.category === 'accessory' && i.quantity > 0);
  }, [entertainment.inventory]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return SPIRIT_SPECIES_CATALOG.filter((entry) => {
      if (catalogCategory !== 'Tất cả' && entry.category !== catalogCategory) return false;
      if (!q) return true;
      return (
        entry.species.toLowerCase().includes(q) ||
        entry.defaultName.toLowerCase().includes(q) ||
        entry.emoji.includes(q) ||
        entry.element.toLowerCase().includes(q) ||
        entry.personality.toLowerCase().includes(q) ||
        entry.habitat.toLowerCase().includes(q)
      );
    });
  }, [catalogSearch, catalogCategory]);

  const handleAdoptFromCatalog = (entry: SpiritCatalogEntry) => {
    if (hasAdoptedSpiritSpecies(entertainment.spirits, entry.species)) {
      return;
    }
    const customName = (adoptNames[entry.id] || '').trim() || entry.defaultName;
    const ok = adoptSpirit({
      name: customName.slice(0, 28),
      species: entry.species,
      element: entry.element,
      emoji: entry.emoji,
      color: entry.color,
      skills: [...entry.skills],
      level: 1,
      exp: 0,
      hunger: 100,
      mood: 100,
      affection: 60,
      accessories: [],
      evolutionStage: 1,
      favorite: false,
      personality: entry.personality,
      habitat: entry.habitat,
      favoriteFood: entry.favoriteFood,
      bio: entry.bio,
      rarity: entry.rarity,
      category: entry.category,
      evolutionNames: entry.evolutionNames,
    });
    if (ok) {
      setAdoptNames((prev) => ({ ...prev, [entry.id]: '' }));
    }
  };

  const currentTrack = useMemo(() => {
    return (
      entertainment.musicTracks.find((t) => t.id === currentTrackId) ||
      entertainment.musicTracks[0]
    );
  }, [entertainment.musicTracks, currentTrackId]);

  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const ytHandshakeAckRef = useRef<boolean>(false);
  const lastAutoAdvanceAtRef = useRef<number>(0);

  const sendYoutubeCommand = useCallback((func: string, args: unknown[] = []) => {
    try {
      ytIframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        '*'
      );
    } catch {
      // Ignore cross-origin postMessage failures
    }
  }, []);

  const registerYoutubeListener = useCallback(() => {
    try {
      const win = ytIframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
        '*'
      );
      win.postMessage(
        JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
        '*'
      );
    } catch {
      // Ignore cross-origin postMessage failures
    }
  }, []);

  const genreCounts = useMemo(() => {
    const counts: Record<MusicGenreTab, number> = {
      'Tất cả': entertainment.musicTracks.length,
      'Yêu thích': 0,
      'Nhạc Việt': 0,
      'Nhạc Trung': 0,
      'Nhạc Hàn': 0,
      'Nhạc Nhật': 0,
      'Nhạc Âu Mỹ': 0,
      'Other Music': 0,
    };
    entertainment.musicTracks.forEach((t) => {
      if (entertainment.favoriteTrackIds.includes(t.id)) {
        counts['Yêu thích'] += 1;
      }
      const g = resolveTrackGenre(t);
      counts[g] += 1;
    });
    return counts;
  }, [entertainment.musicTracks, entertainment.favoriteTrackIds]);

  const trackCodeMap = useMemo(() => {
    const total = entertainment.musicTracks.length;
    const padLen = total >= 100 ? 3 : 2;
    const map = new Map<string, string>();
    entertainment.musicTracks.forEach((t, idx) => {
      map.set(t.id, `#${String(idx + 1).padStart(padLen, '0')}`);
    });
    return map;
  }, [entertainment.musicTracks]);

  const filteredTracks = useMemo(() => {
    if (genreFilter === 'Tất cả') return entertainment.musicTracks;
    if (genreFilter === 'Yêu thích') {
      return entertainment.musicTracks.filter((t) =>
        entertainment.favoriteTrackIds.includes(t.id)
      );
    }
    return entertainment.musicTracks.filter((t) => resolveTrackGenre(t) === genreFilter);
  }, [entertainment.musicTracks, entertainment.favoriteTrackIds, genreFilter]);

  // Permanent auto-advance helper: respects active genre tab when multiple tracks match,
  // otherwise cycles seamlessly through the full tracklist forever.
  const autoAdvanceTrack = useCallback(() => {
    const now = Date.now();
    if (now - lastAutoAdvanceAtRef.current < 1500) return;
    lastAutoAdvanceAtRef.current = now;

    if (
      genreFilter !== 'Tất cả' &&
      filteredTracks.length > 1 &&
      currentTrack &&
      filteredTracks.some((t) => t.id === currentTrack.id)
    ) {
      const idx = filteredTracks.findIndex((t) => t.id === currentTrack.id);
      const nextItem = filteredTracks[(idx + 1) % filteredTracks.length];
      playTrack(nextItem.id);
      return;
    }

    if (entertainment.musicTracks.length > 1) {
      nextTrack();
    } else if (currentTrack?.youtubeId) {
      // Single track in list: replay seamlessly from the start
      sendYoutubeCommand('seekTo', [0, true]);
      sendYoutubeCommand('playVideo');
    }
  }, [
    genreFilter,
    filteredTracks,
    currentTrack,
    entertainment.musicTracks.length,
    playTrack,
    nextTrack,
    sendYoutubeCommand,
  ]);

  const currentYoutubeKey = currentTrack?.youtubeId
    ? `${currentTrack.id}-${currentTrack.youtubeId}`
    : null;
  const [mountedYoutubeKey, setMountedYoutubeKey] = useState<string | null>(null);

  useEffect(() => {
    if (!currentYoutubeKey) {
      setMountedYoutubeKey(null);
      return;
    }
    if (isPlayingMusic) {
      setMountedYoutubeKey(currentYoutubeKey);
    }
  }, [isPlayingMusic, currentYoutubeKey]);

  const shouldRenderYoutubeFrame =
    Boolean(currentYoutubeKey) && (isPlayingMusic || mountedYoutubeKey === currentYoutubeKey);

  // Sync volume smoothly on the persistent iframe without touching playback position
  useEffect(() => {
    if (!shouldRenderYoutubeFrame || !currentTrack?.youtubeId) return;
    sendYoutubeCommand('setVolume', [Math.round(musicVolume * 100)]);
  }, [shouldRenderYoutubeFrame, currentTrack?.youtubeId, musicVolume, sendYoutubeCommand]);

  // Sync play/pause on the persistent iframe without ever unmounting or resetting playback
  useEffect(() => {
    if (!shouldRenderYoutubeFrame || !currentTrack?.youtubeId) return;
    sendYoutubeCommand(isPlayingMusic && !sealBgmActive ? 'playVideo' : 'pauseVideo');
  }, [shouldRenderYoutubeFrame, isPlayingMusic, sealBgmActive, currentTrack?.youtubeId, sendYoutubeCommand]);

  useEffect(() => {
    if (!isPlayingMusic || sealBgmActive || !currentTrack?.youtubeId) return;
    const onGestureUnlock = () => {
      sendYoutubeCommand('unMute');
      sendYoutubeCommand('setVolume', [Math.round(musicVolume * 100)]);
      sendYoutubeCommand('playVideo');
      registerYoutubeListener();
    };
    window.addEventListener('tbgm-audio-gesture-unlock', onGestureUnlock);
    return () => {
      window.removeEventListener('tbgm-audio-gesture-unlock', onGestureUnlock);
    };
  }, [
    isPlayingMusic,
    sealBgmActive,
    currentTrack?.youtubeId,
    musicVolume,
    sendYoutubeCommand,
    registerYoutubeListener,
  ]);

  // Permanent YouTube postMessage listener: auto-advances immediately when a song ends (playerState === 0)
  useEffect(() => {
    if (!shouldRenderYoutubeFrame || !currentTrack?.youtubeId) return;
    ytHandshakeAckRef.current = false;

    const handleYoutubeMessage = (event: MessageEvent) => {
      const origin = typeof event.origin === 'string' ? event.origin : '';
      const fromActiveFrame =
        ytIframeRef.current?.contentWindow != null &&
        event.source === ytIframeRef.current.contentWindow;
      const fromYoutubeOrigin =
        origin.includes('youtube.com') || origin.includes('youtube-nocookie.com');
      if (!fromActiveFrame && !fromYoutubeOrigin) return;

      let payload: Record<string, unknown> | null = null;
      if (typeof event.data === 'string') {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed && typeof parsed === 'object') {
            payload = parsed as Record<string, unknown>;
          }
        } catch {
          return;
        }
      } else if (event.data && typeof event.data === 'object') {
        payload = event.data as Record<string, unknown>;
      }

      if (!payload) return;
      ytHandshakeAckRef.current = true;

      const evName = payload.event;
      const info = payload.info;
      let playerState: number | null = null;

      if (evName === 'onStateChange' && typeof info === 'number') {
        playerState = info;
      } else if (
        evName === 'infoDelivery' &&
        info &&
        typeof info === 'object' &&
        typeof (info as Record<string, unknown>).playerState === 'number'
      ) {
        playerState = (info as Record<string, unknown>).playerState as number;
      }

      if (playerState === 0) {
        // YT.PlayerState.ENDED -> permanently advance to next song
        autoAdvanceTrack();
      }
    };

    window.addEventListener('message', handleYoutubeMessage);

    // Retry YouTube JS API handshake briefly until acknowledged so ENDED is always captured
    let attempts = 0;
    const handshakeTimer = window.setInterval(() => {
      if (ytHandshakeAckRef.current || attempts >= 12) {
        window.clearInterval(handshakeTimer);
        return;
      }
      attempts += 1;
      registerYoutubeListener();
    }, 600);

    return () => {
      window.removeEventListener('message', handleYoutubeMessage);
      window.clearInterval(handshakeTimer);
    };
  }, [
    shouldRenderYoutubeFrame,
    currentTrack?.id,
    currentTrack?.youtubeId,
    autoAdvanceTrack,
    registerYoutubeListener,
  ]);

  // Immutable URL per track so the persistent iframe never reloads or resets mid-song
  const ytOriginParam =
    typeof window !== 'undefined' && window.location.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : '';
  const youtubeEmbedSrc = currentTrack?.youtubeId
    ? `https://www.youtube.com/embed/${currentTrack.youtubeId}?autoplay=1&playsinline=1&enablejsapi=1&rel=0${ytOriginParam}`
    : '';

  const presetTrackCount = useMemo(() => {
    const presetIds = new Set(['track-1', 'track-2', 'track-3', 'track-4']);
    return entertainment.musicTracks.filter((t) => t.isPreset || presetIds.has(t.id)).length;
  }, [entertainment.musicTracks]);

  const handleAddTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || musicBusy) return;
    setAddError('');
    setMusicBusy(true);
    try {
      const res = await addAdminMusicTrack({
        title: newTitle,
        artist: newArtist,
        youtubeUrl: newYoutubeUrl,
        zone: newZone,
        playlist: newPlaylist,
        genre: newGenre,
      });
      if (!res.ok) {
        setAddError(res.message);
        return;
      }
      setNewTitle('');
      setNewArtist('');
      setNewYoutubeUrl('');
      setShowAddTrack(false);
    } finally {
      setMusicBusy(false);
    }
  };

  const handleDeleteSingleTrack = async (trackId: string) => {
    if (!isAdmin || musicBusy) return;
    setMusicBusy(true);
    try {
      await deleteAdminMusicTrack(trackId);
    } finally {
      setMusicBusy(false);
    }
  };

  const handleClearAllPresets = async () => {
    if (!isAdmin || musicBusy) return;
    setMusicBusy(true);
    try {
      const ok = await deleteAllPresetMusicTracks();
      if (ok) {
        setConfirmClearPresets(false);
      }
    } finally {
      setMusicBusy(false);
    }
  };

  return (
    <>
      {/* Bottom-Right Empty Corner: Compact Draggable Kuromi Con Dấu Orb */}
      <div
        className="fixed bottom-3 right-3 z-40 flex items-center gap-1 select-none"
        style={{
          transform: `translate3d(${sealOffset.x}px, ${sealOffset.y}px, 0)`,
        }}
      >
        {(sealOffset.x !== 0 || sealOffset.y !== 0) && (
          <button
            type="button"
            onClick={() => setSealOffset({ x: 0, y: 0 })}
            className="w-5 h-5 rounded-full bg-indigo-950/85 border border-sky-300/60 text-sky-200 text-[10px] font-bold shadow-md hover:bg-indigo-900 cursor-pointer flex items-center justify-center"
            title="Xếp lại Con Dấu về góc dưới bên phải"
            aria-label="Xếp lại Con Dấu về góc dưới bên phải"
          >
            ↺
          </button>
        )}
        <button
          type="button"
          onPointerDown={handleSealPointerDown}
          onPointerMove={handleSealPointerMove}
          onPointerUp={handleSealPointerUp}
          onPointerCancel={() => {
            sealDragRef.current = null;
          }}
          className={`group relative touch-none inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-pink-200/85 bg-transparent shadow-[0_8px_24px_rgba(244,114,182,0.34)] hover:border-white hover:scale-105 active:scale-95 transition-transform cursor-grab active:cursor-grabbing overflow-visible ${
            settings.animationsEnabled ? 'animate-tbgm-seal-orb-bob' : ''
          }`}
          aria-label={
            activeUserAccount
              ? `Tài khoản ${activeUserAccount.displayName} — chạm để mở hoặc kéo để xếp vị trí`
              : 'Con dấu Ghé tiệm mua bánh — chạm để mở hoặc kéo để xếp vị trí'
          }
          title={
            activeUserAccount
              ? `${activeUserAccount.displayName} · Ghé tiệm mua bánh (chạm để mở hoặc kéo xếp vị trí)`
              : 'Ghé tiệm mua bánh (chạm để mở hoặc kéo xếp vị trí)'
          }
        >
          {/* Soft Breathing Pastel Glow Halo Behind Orb */}
          {settings.animationsEnabled && (
            <span
              className="animate-tbgm-seal-idle-halo pointer-events-none -inset-1.5 absolute rounded-full blur-md bg-gradient-to-tr from-sky-300/45 via-purple-300/45 to-pink-300/45"
              aria-hidden="true"
            />
          )}

          {/* Slowly Rotating Dashed Magic Orbit Ring */}
          {settings.animationsEnabled && (
            <span
              className="animate-tbgm-seal-idle-orbit pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-purple-300/80"
              aria-hidden="true"
            >
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-[9px] leading-none text-amber-300 drop-shadow-xs">
                ✦
              </span>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] leading-none text-sky-300 drop-shadow-xs">
                ✦
              </span>
            </span>
          )}

          {/* Translucent Clipped Background Layer Inside Outer Circle */}
          <span
            className="pointer-events-none absolute inset-0 rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <span
              className="absolute inset-0 bg-cover bg-no-repeat opacity-80"
              style={{
                backgroundImage: `url('/assets/aistudio/33afe79fa8eddff43ec9d94aaf9b9f75_7ba860a2.jpg')`,
                backgroundPosition: 'center 34%',
              }}
            />
            <span className="absolute inset-0 bg-white/15 ring-1 ring-inset ring-white/55" />
          </span>

          <span className="relative z-10 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-white/95 shadow-[0_3px_12px_rgba(124,90,178,0.4)] overflow-hidden bg-purple-100 group-hover:scale-105 transition-transform">
            <img
              src={resolveKuromiSafeAvatar(activeUserAccount?.avatarUrl)}
              alt={activeUserAccount?.displayName || 'Kuromi Con Dấu'}
              className="w-full h-full object-cover object-[50%_58%] scale-[1.45] brightness-105"
            />
          </span>
        </button>
      </div>

      {/* Fixed Bottom-Left Stack: 🐉 Linh Thú directly above 🎵 Máy Nghe Nhạc */}
      <div className="fixed bottom-3 left-3 z-40 flex flex-col items-start gap-1.5 sm:gap-2">
        {/* TOP BUBBLE: 🐉 LINH THÚ */}
        <div className="relative">
          {spiritOpen && activeSpirit && activeProfile && (
            <div className="mb-2 w-[355px] max-w-[calc(100vw-1.5rem)] max-h-[78vh] overflow-y-auto rounded-3xl bakery-card spirit-corner-bg p-4 shadow-xl border-2 border-sky-300 dark:border-sky-700/80">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-sky-200/80 dark:border-sky-800/70">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-2xl shrink-0" aria-hidden="true">
                    {activeSpirit.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm truncate flex items-center gap-1.5">
                      <span className="truncate">{activeSpirit.name}</span>
                      <span className="text-xs font-mono-num tbgm-permanent-black shrink-0">
                        Lv.{activeSpirit.level}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--tbgm-text)]/80 truncate">
                      {activeSpirit.species} · {entertainment.spirits.length}/{MAX_SPIRITS} bé
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setHandbookTab('catalog');
                      setHandbookOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer shadow-xs"
                    title="Nhận nuôi thêm trong 44 loài Linh Thú mới"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Thêm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHandbookTab('owned');
                      setHandbookOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-700 tbgm-permanent-black hover:bg-white cursor-pointer"
                    title="Mở Sổ Tay & Hồ Sơ Linh Thú"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Hồ sơ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpiritOpen(false)}
                    className="w-7 h-7 rounded-xl inline-flex items-center justify-center bg-white/70 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                    aria-label="Thu gọn bong bóng Linh Thú"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Spirit selector strip (up to 60 spirits) */}
              <div className="flex items-center gap-1.5 py-2 overflow-x-auto">
                {entertainment.spirits.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setRenaming(false);
                      updateEntertainment((prev) => ({ ...prev, activeSpiritId: sp.id }));
                    }}
                    className={`shrink-0 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      sp.id === activeSpirit.id
                        ? 'bg-sky-600 text-white border-transparent shadow-xs'
                        : 'border-sky-200/90 dark:border-sky-800/80 bg-white/80 dark:bg-slate-900/65 hover:border-sky-400'
                    }`}
                  >
                    {sp.emoji} {sp.name}
                    {entertainment.gardenSpiritId === sp.id ? ' 🌿' : ''}
                  </button>
                ))}
              </div>

              {/* Active Spirit Showcase */}
              <div className="rounded-2xl p-3 mt-1 border border-sky-200/90 dark:border-sky-800/80 bg-white/62 dark:bg-slate-900/42 backdrop-blur-xs">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-3xl shadow-xs shrink-0 border border-white/70"
                      style={{ backgroundColor: `${activeSpirit.color}99` }}
                    >
                      {activeSpirit.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold">
                          Cấp {activeSpirit.level} · GĐ {activeSpirit.evolutionStage}/3
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${RARITY_STYLES[activeProfile.rarity]}`}
                        >
                          {activeProfile.rarity}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                        Hệ {activeSpirit.element} · Thân thiết {activeSpirit.affection}%
                      </div>
                      {activeSpirit.accessories.length > 0 && (
                        <div className="text-[11px] tbgm-permanent-black truncate max-w-[175px]">
                          Đang đeo: {activeSpirit.accessories.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => interactWithSpirit(activeSpirit.id, 'favorite')}
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-white/70 dark:hover:bg-slate-800/60 cursor-pointer shrink-0"
                    aria-label="Đánh dấu Linh Thú yêu thích"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        activeSpirit.favorite ? 'fill-rose-500 text-rose-500' : 'text-rose-400'
                      }`}
                    />
                  </button>
                </div>

                {/* Collapsible Detailed Profile inside popup */}
                <div className="mb-2.5">
                  <button
                    type="button"
                    onClick={() => setShowPopupProfile((v) => !v)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-sky-50/85 dark:bg-sky-950/50 border border-sky-200/80 dark:border-sky-800/70 text-[11px] font-bold tbgm-permanent-black cursor-pointer"
                  >
                    <span>📋 Hồ sơ chi tiết của {activeSpirit.name}</span>
                    {showPopupProfile ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {showPopupProfile && (
                    <div className="mt-1.5 p-2.5 rounded-xl bg-white/85 dark:bg-slate-900/75 border border-sky-200/70 dark:border-sky-800/60 text-[11px] space-y-1 leading-relaxed text-[var(--tbgm-text)]/90">
                      <div>
                        <strong>Tiến hóa:</strong>{' '}
                        {activeProfile.evolutionNames[Math.min(2, Math.max(0, activeSpirit.evolutionStage - 1))]}
                      </div>
                      <div>
                        <strong>Tính cách:</strong> {activeProfile.personality}
                      </div>
                      <div>
                        <strong>Nơi sống:</strong> {activeProfile.habitat}
                      </div>
                      <div>
                        <strong>Món yêu thích:</strong> {activeProfile.favoriteFood}
                      </div>
                      <div>
                        <strong>Kỹ năng:</strong> {activeSpirit.skills.join(' · ')}
                      </div>
                      <p className="pt-1 border-t border-sky-200/60 dark:border-sky-800/50 text-[var(--tbgm-muted)]">
                        {activeProfile.bio}
                      </p>
                    </div>
                  )}
                </div>

                {/* Stat bars */}
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="w-14 font-semibold">EXP</span>
                    <div className="flex-1 h-2 rounded-full bg-sky-100/90 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-sky-500 transition-all"
                        style={{ width: `${activeSpirit.exp}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono-num">{activeSpirit.exp}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-14 font-semibold">No bụng</span>
                    <div className="flex-1 h-2 rounded-full bg-sky-100/90 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 transition-all"
                        style={{ width: `${activeSpirit.hunger}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono-num">{activeSpirit.hunger}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-14 font-semibold">Vui vẻ</span>
                    <div className="flex-1 h-2 rounded-full bg-sky-100/90 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all"
                        style={{ width: `${activeSpirit.mood}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono-num">{activeSpirit.mood}%</span>
                  </div>
                </div>
              </div>

              {/* Action buttons: Cho ăn, Chăm sóc, Huấn luyện, Chơi cùng */}
              <div className="grid grid-cols-2 gap-1.5 mt-3">
                <button
                  type="button"
                  onClick={() => interactWithSpirit(activeSpirit.id, 'feed')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 hover:border-sky-400 cursor-pointer"
                >
                  🍰 Cho ăn
                </button>
                <button
                  type="button"
                  onClick={() => interactWithSpirit(activeSpirit.id, 'care')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 hover:border-sky-400 cursor-pointer"
                >
                  💕 Chăm sóc
                </button>
                <button
                  type="button"
                  onClick={() => interactWithSpirit(activeSpirit.id, 'train')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 hover:border-sky-400 cursor-pointer"
                >
                  ✨ Huấn luyện
                </button>
                <button
                  type="button"
                  onClick={() => interactWithSpirit(activeSpirit.id, 'play')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 hover:border-sky-400 cursor-pointer"
                >
                  🎀 Chơi cùng
                </button>
              </div>

              {/* Rename & Accessory quick bar */}
              <div className="mt-2.5 pt-2.5 border-t border-sky-200/80 dark:border-sky-800/70 flex flex-wrap items-center justify-between gap-2">
                {renaming ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (renameText.trim()) {
                        interactWithSpirit(activeSpirit.id, 'rename', renameText);
                      }
                      setRenaming(false);
                    }}
                    className="flex items-center gap-1.5 w-full"
                  >
                    <input
                      type="text"
                      value={renameText}
                      onChange={(e) => setRenameText(e.target.value)}
                      placeholder="Đặt tên mới cho bé..."
                      maxLength={28}
                      autoFocus
                      className="flex-1 h-8 px-2.5 text-xs rounded-xl border border-sky-300 dark:border-sky-700 bg-white/95 dark:bg-slate-900/85 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-2.5 h-8 rounded-xl text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                    >
                      Lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenaming(false)}
                      className="px-2 h-8 rounded-xl text-xs font-bold border border-sky-200 dark:border-sky-700 bg-white/75 dark:bg-slate-900/60 cursor-pointer"
                    >
                      Hủy
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setRenameText(activeSpirit.name);
                        setRenaming(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-white/85 dark:bg-slate-900/75 border border-sky-200 dark:border-sky-800 tbgm-permanent-black hover:border-sky-400 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Đặt tên bé</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const isInGarden = entertainment.gardenSpiritId === activeSpirit.id;
                        updateEntertainment((prev) => ({
                          ...prev,
                          gardenSpiritId: isInGarden ? null : activeSpirit.id,
                        }));
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                        entertainment.gardenSpiritId === activeSpirit.id
                          ? 'bg-emerald-600 text-white border-transparent'
                          : 'bg-white/85 dark:bg-slate-900/75 border-emerald-300 dark:border-emerald-700 tbgm-permanent-black hover:border-emerald-500'
                      }`}
                    >
                      <span>
                        {entertainment.gardenSpiritId === activeSpirit.id
                          ? '🌿 Đang dạo vườn (Gọi về)'
                          : '🌿 Cho ra vườn dạo'}
                      </span>
                    </button>
                  </div>
                )}

                {ownedAccessories.length > 0 && (
                  <select
                    aria-label="Trang bị phụ kiện cho Linh Thú"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        interactWithSpirit(activeSpirit.id, 'equip', e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="text-xs px-2 py-1 rounded-xl border border-sky-200 dark:border-sky-800 bg-white/90 dark:bg-slate-900/80"
                  >
                    <option value="">🎀 Đeo / Tháo phụ kiện...</option>
                    {ownedAccessories.map((acc) => (
                      <option key={acc.id} value={`${acc.emoji} ${acc.name}`}>
                        {acc.emoji} {acc.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setSpiritOpen((v) => !v);
              setMusicOpen(false);
            }}
            className="flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bakery-card spirit-corner-bg border border-sky-300 dark:border-sky-600 shadow-md hover:scale-105 transition-transform cursor-pointer"
            aria-label="Mở bong bóng Nuôi Linh Thú"
          >
            <span className="text-sm sm:text-base" aria-hidden="true">
              {activeSpirit?.emoji || '🐉'}
            </span>
            <div className="text-left leading-tight">
              <div className="text-[11px] font-bold text-[var(--tbgm-text)] whitespace-nowrap">
                Linh Thú ({entertainment.spirits.length}/{MAX_SPIRITS})
              </div>
              <div className="hidden sm:block text-[10px] text-[var(--tbgm-text)]/75 whitespace-nowrap">
                {activeSpirit ? `${activeSpirit.name} · Lv.${activeSpirit.level}` : 'Sổ tay'}
              </div>
            </div>
          </button>
        </div>

        {/* BOTTOM BUBBLE DIRECTLY BELOW LINH THÚ: 🎵 MÁY NGHE NHẠC */}
        <div className="relative">
          {/* Persistent Music Panel: stays mounted off-screen when collapsed so audio/YouTube NEVER resets */}
          <div
            aria-hidden={!musicOpen}
            className={
              musicOpen
                ? 'mb-2 w-[355px] max-w-[calc(100vw-1.5rem)] max-h-[78vh] overflow-y-auto rounded-3xl bakery-card music-player-bg p-4 shadow-xl border-2 border-pink-300 dark:border-pink-700/80'
                : 'fixed -left-[9999px] bottom-0 w-[355px] h-[240px] opacity-0 pointer-events-none overflow-hidden'
            }
          >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-pink-200/80 dark:border-pink-800/70">
                <div className="flex items-center gap-2 min-w-0">
                  <Music className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
                  <span className="font-display font-bold text-sm truncate">
                    Máy Nghe Nhạc Tiệm Bánh
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddTrack((v) => !v);
                          setDeleteMusicMode(false);
                          setConfirmClearPresets(false);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                          showAddTrack
                            ? 'bg-[var(--tbgm-primary)] text-white'
                            : 'bg-white/70 dark:bg-rose-950/42 border border-pink-200 dark:border-pink-700 tbgm-permanent-black hover:bg-white'
                        }`}
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteMusicMode((v) => !v);
                          setShowAddTrack(false);
                          setConfirmClearPresets(false);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                          deleteMusicMode
                            ? 'bg-red-600 text-white shadow-xs'
                            : 'bg-white/85 dark:bg-rose-950/75 border border-pink-200 dark:border-pink-700 tbgm-permanent-black hover:bg-white'
                        }`}
                        title="Bật chế độ xóa vĩnh viễn nhạc đã cài sẵn hoặc nhạc đã thêm"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Xóa nhạc</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMusicOpen(false);
                      setDeleteMusicMode(false);
                      setConfirmClearPresets(false);
                    }}
                    className="w-7 h-7 rounded-xl inline-flex items-center justify-center bg-white/75 dark:bg-rose-950/65 hover:bg-white dark:hover:bg-rose-900 cursor-pointer"
                    aria-label="Thu gọn Máy Nghe Nhạc"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Guest listening permission badge (read-only playback unlocked, add/delete prohibited) */}
              {!isAdmin && (
                <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/80 dark:border-pink-800/70 text-[11px] text-[var(--tbgm-text)]/85 flex items-center justify-between gap-2">
                  <span>🎧 Chế độ nghe tự do</span>
                  <span className="text-[10px] font-semibold tbgm-permanent-black">
                    Chỉ Chủ Tiệm được thêm/xóa
                  </span>
                </div>
              )}

              {/* Auto-play on website entry toggle */}
              <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/80 dark:border-pink-800/70 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                    ✨ Tự động phát khi vào web
                  </div>
                  <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                    {autoPlayMusic
                      ? musicAwaitingInteraction && isPlayingMusic
                        ? 'Chạm bất kỳ đâu để mở âm thanh ngay'
                        : 'Đang bật tự động chạy nhạc nền'
                      : 'Đang tắt — chỉ phát khi bấm Play'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoPlayMusic}
                  aria-label="Bật hoặc tắt tự động phát nhạc khi vào web"
                  onClick={() => setAutoPlayMusic(!autoPlayMusic)}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    autoPlayMusic
                      ? 'bg-[var(--tbgm-primary)]'
                      : 'bg-pink-200 dark:bg-rose-900/80'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      autoPlayMusic ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* One-tap Sleep Mode: Turn OFF Music Now & Auto-Reopen at Exact 06:00 AM */}
              <div
                className={`mt-1.5 px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                  isMusicSleepingUntil6am
                    ? 'bg-indigo-50/95 dark:bg-indigo-950/65 border-indigo-300 dark:border-indigo-700'
                    : 'bg-white/80 dark:bg-rose-950/65 border-pink-200/80 dark:border-pink-800/70'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                    🌙 Tắt nhạc · Đúng 06:00 mở lại
                  </div>
                  <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                    {isMusicSleepingUntil6am
                      ? `Đang tắt nhạc · Mở đúng 06:00 (${sleepRemainingLabel})`
                      : 'Bật để tự động tắt nhạc ngay, 06:00 sáng mở lại'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isMusicSleepingUntil6am}
                  aria-label="Bật hoặc tắt chế độ tự động tắt nhạc và mở lại đúng 06:00 sáng"
                  onClick={() => setMusicSleepUntil6am(!isMusicSleepingUntil6am)}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    isMusicSleepingUntil6am
                      ? 'bg-indigo-600'
                      : 'bg-pink-200 dark:bg-rose-900/80'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      isMusicSleepingUntil6am ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Recurring Daily Auto-Off / Exact 06:00 AM On Schedule */}
              <div className="mt-1.5 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/80 dark:border-pink-800/70 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                      ⏰ Lịch hằng ngày: Tắt {offTimeStr} · Mở 06:00
                    </div>
                    <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                      {!musicAutoScheduleEnabled
                        ? 'Đang tắt hẹn giờ hằng ngày'
                        : isMusicQuietWindow
                          ? `🌙 Đang nghỉ (${offTimeStr}–06:00) · Tự bật đúng 06:00`
                          : `☀️ Giờ mở nhạc (06:00–${offTimeStr})`}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={musicAutoScheduleEnabled}
                    aria-label="Bật hoặc tắt lịch tự động tắt nhạc hằng ngày và bật lại đúng 06:00"
                    onClick={() => setMusicAutoScheduleEnabled(!musicAutoScheduleEnabled)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      musicAutoScheduleEnabled
                        ? 'bg-indigo-500'
                        : 'bg-pink-200 dark:bg-rose-900/80'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        musicAutoScheduleEnabled ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                {musicAutoScheduleEnabled && (
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-pink-200/60 dark:border-pink-800/50 text-[10px]">
                    <label
                      htmlFor="tbgm-music-off-time"
                      className="font-semibold text-[var(--tbgm-muted)]"
                    >
                      Giờ tự tắt nhạc mỗi ngày:
                    </label>
                    <input
                      id="tbgm-music-off-time"
                      type="time"
                      value={offTimeStr}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d{2}:\d{2}$/.test(val)) {
                          const [h, m] = val.split(':').map(Number);
                          setMusicOffTime(h, m);
                        }
                      }}
                      className="h-6 px-1.5 rounded-lg border border-pink-200 dark:border-pink-700 bg-white/95 dark:bg-rose-950/80 font-mono-num text-[11px] font-bold text-[var(--tbgm-text)] cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* Permanent Auto-Next status bar */}
              <div className="mt-1.5 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/80 dark:border-pink-800/70 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                    🔁 Tự động chuyển bài
                  </div>
                  <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
                    Hết 1 bài tự động sang bài tiếp theo
                  </div>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Luôn bật
                </span>
              </div>

              {/* Admin-only Permanent Delete Mode Banner (Preset & Custom Tracks) */}
              {isAdmin && deleteMusicMode && (
                <div className="mt-2.5 p-3 rounded-2xl bg-red-50/95 dark:bg-red-950/75 border border-red-300 dark:border-red-700/80 space-y-2 backdrop-blur-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tbgm-permanent-black">
                      🗑️ Chế độ xóa vĩnh viễn nhạc
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteMusicMode(false);
                        setConfirmClearPresets(false);
                      }}
                      className="text-[11px] font-bold tbgm-permanent-black hover:underline cursor-pointer"
                    >
                      Xong
                    </button>
                  </div>
                  <p className="text-[11px] tbgm-permanent-black leading-snug">
                    Bấm biểu tượng thùng rác bên từng bài để xóa vĩnh viễn. Nhạc cài sẵn sau khi xóa sẽ không tự hiện lại nữa.
                  </p>
                  {presetTrackCount > 0 ? (
                    confirmClearPresets ? (
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          disabled={musicBusy}
                          onClick={() => void handleClearAllPresets()}
                          className="flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                        >
                          {musicBusy ? 'Đang xóa...' : `Xác nhận xóa vĩnh viễn ${presetTrackCount} bài cài sẵn`}
                        </button>
                        <button
                          type="button"
                          disabled={musicBusy}
                          onClick={() => setConfirmClearPresets(false)}
                          className="py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-white/90 dark:bg-black/40 border border-red-200 dark:border-red-800 cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={musicBusy}
                        onClick={() => setConfirmClearPresets(true)}
                        className="w-full py-1.5 px-3 rounded-xl text-[11px] font-bold bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                      >
                        Xóa vĩnh viễn toàn bộ nhạc cài sẵn ({presetTrackCount} bài)
                      </button>
                    )
                  ) : (
                    <div className="text-[11px] font-semibold tbgm-permanent-black">
                      ✓ Toàn bộ nhạc cài sẵn đã được xóa vĩnh viễn.
                    </div>
                  )}
                </div>
              )}

              {/* Admin-only Add YouTube Track form */}
              {showAddTrack && isAdmin && (
                <form
                  onSubmit={(e) => void handleAddTrack(e)}
                  className="mt-2.5 p-3 rounded-2xl bg-white/68 dark:bg-rose-950/42 border border-pink-200 dark:border-pink-800 space-y-2 backdrop-blur-xs"
                >
                  <div className="text-xs font-bold text-[var(--tbgm-primary)]">
                    Chủ Tiệm thêm nhạc (chia sẻ cho toàn bộ khách nghe)
                  </div>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Tên bài hát *"
                    maxLength={120}
                    className="w-full h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                  />
                  <input
                    type="text"
                    value={newArtist}
                    onChange={(e) => setNewArtist(e.target.value)}
                    placeholder="Ca sĩ / Nguồn"
                    maxLength={80}
                    className="w-full h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                  />
                  <input
                    type="url"
                    value={newYoutubeUrl}
                    onChange={(e) => setNewYoutubeUrl(e.target.value)}
                    placeholder="Link YouTube (https://youtube.com/watch?v=...)"
                    maxLength={300}
                    className="w-full h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                  />
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-[var(--tbgm-muted)]">
                      Thể loại nhạc
                    </label>
                    <select
                      value={newGenre}
                      onChange={(e) => setNewGenre(e.target.value as MusicGenre)}
                      aria-label="Chọn thể loại nhạc"
                      className="w-full h-8 px-2.5 text-xs font-semibold rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35 text-[var(--tbgm-text)]"
                    >
                      {MUSIC_GENRE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.emoji} {opt.value}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={newPlaylist}
                      onChange={(e) => setNewPlaylist(e.target.value)}
                      placeholder="Tên playlist"
                      maxLength={60}
                      className="h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                    />
                    <input
                      type="text"
                      value={newZone}
                      onChange={(e) => setNewZone(e.target.value)}
                      placeholder="Khu vực phát"
                      maxLength={60}
                      className="h-8 px-2.5 text-xs rounded-xl border border-pink-200 dark:border-pink-800 bg-white/95 dark:bg-black/35"
                    />
                  </div>
                  {addError && <p className="text-[11px] text-red-600 dark:text-red-300 font-semibold">{addError}</p>}
                  <button
                    type="submit"
                    disabled={musicBusy}
                    className="w-full py-1.5 rounded-xl text-xs font-bold bakery-btn-primary disabled:opacity-60 cursor-pointer"
                  >
                    {musicBusy ? 'Đang lưu...' : 'Thêm & Chia Sẻ Nhạc'}
                  </button>
                </form>
              )}

              {/* Now Playing card */}
              {currentTrack ? (
                <div className="mt-3 p-3 rounded-2xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/90 dark:border-pink-800/80 backdrop-blur-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {trackCodeMap.get(currentTrack.id) && (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold font-mono tabular-nums bg-pink-100/90 dark:bg-pink-900/70 text-[var(--tbgm-primary)] border border-pink-200/90 dark:border-pink-700/70">
                            {trackCodeMap.get(currentTrack.id)}
                          </span>
                        )}
                        <span className="text-xs font-bold truncate">{currentTrack.title}</span>
                      </div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate mt-0.5">
                        {currentTrack.artist} · {currentTrack.zone}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteTrack(currentTrack.id)}
                      className="p-1 cursor-pointer"
                      aria-label="Yêu thích bài hát"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          entertainment.favoriteTrackIds.includes(currentTrack.id)
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-rose-400'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Single Persistent YouTube Embed — never unmounts when closing/opening panel */}
                  {currentTrack.youtubeId && shouldRenderYoutubeFrame && (
                    <div className="mt-2 rounded-xl overflow-hidden border border-pink-200 dark:border-pink-800 aspect-video bg-black">
                      <iframe
                        key={`yt-persistent-${currentTrack.id}-${currentTrack.youtubeId}`}
                        ref={ytIframeRef}
                        src={youtubeEmbedSrc}
                        title={currentTrack.title}
                        className="w-full h-full"
                        allow="autoplay; encrypted-media"
                        allowFullScreen
                        onLoad={() => {
                          registerYoutubeListener();
                          sendYoutubeCommand('setVolume', [Math.round(musicVolume * 100)]);
                          if (isPlayingMusic) {
                            sendYoutubeCommand('playVideo');
                          } else {
                            sendYoutubeCommand('pauseVideo');
                          }
                        }}
                      />
                    </div>
                  )}

                  {/* Playback controls — fully unlocked for both guests and Chủ Tiệm */}
                  <div className="flex items-center justify-between gap-2 mt-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={prevTrack}
                        className="w-7 h-7 rounded-full border border-pink-200 dark:border-pink-700 bg-white/80 dark:bg-black/30 inline-flex items-center justify-center hover:bg-white cursor-pointer"
                        aria-label="Bài trước"
                      >
                        <SkipBack className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={togglePlayMusic}
                        className="w-8 h-8 rounded-full bakery-btn-primary inline-flex items-center justify-center cursor-pointer"
                        aria-label={isPlayingMusic ? 'Tạm dừng nhạc' : 'Phát nhạc'}
                      >
                        {isPlayingMusic ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={nextTrack}
                        className="w-7 h-7 rounded-full border border-pink-200 dark:border-pink-700 bg-white/80 dark:bg-black/30 inline-flex items-center justify-center hover:bg-white cursor-pointer"
                        aria-label="Bài tiếp theo"
                      >
                        <SkipForward className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 w-28">
                      <Volume2 className="w-3.5 h-3.5 text-[var(--tbgm-muted)] shrink-0" />
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={musicVolume}
                        onChange={(e) => setMusicVolume(Number(e.target.value))}
                        aria-label="Âm lượng nhạc"
                        className="w-full accent-rose-500 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 p-4 rounded-2xl bg-white/80 dark:bg-rose-950/65 border border-pink-200/90 dark:border-pink-800/80 text-center text-xs text-[var(--tbgm-muted)] backdrop-blur-xs">
                  Chưa có bài hát nào trong Máy Nghe Nhạc.
                  {isAdmin && ' Bấm "+ Thêm" để tải nhạc mới chia sẻ cho toàn tiệm!'}
                </div>
              )}

              {/* Genre Tab Filter Bar (Nhạc Việt · Nhạc Trung · Nhạc Hàn · Nhạc Nhật · Nhạc Âu Mỹ · Other Music) */}
              {entertainment.musicTracks.length > 0 && (
                <div className="mt-2.5 space-y-1">
                  <div className="text-[10px] font-bold text-[var(--tbgm-muted)] px-0.5">
                    Phân loại thể loại nhạc
                  </div>
                  <div
                    className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-1"
                    role="tablist"
                    aria-label="Lọc bài hát theo thể loại nhạc"
                  >
                    {MUSIC_GENRE_TABS.map((tab) => {
                      const active = genreFilter === tab.id;
                      const count = genreCounts[tab.id];
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setGenreFilter(tab.id)}
                          className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-colors tabular-nums ${
                            active
                              ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                              : 'bg-white/80 dark:bg-rose-950/65 border-pink-200/80 dark:border-pink-800/70 text-[var(--tbgm-text)]/85 hover:bg-white'
                          }`}
                        >
                          {tab.emoji} {tab.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Track List */}
              <div className="mt-2 max-h-44 overflow-y-auto space-y-1">
                {filteredTracks.map((track) => {
                  const active = track.id === currentTrackId;
                  const trackGenre = resolveTrackGenre(track);
                  const trackCode = trackCodeMap.get(track.id) || '#00';
                  const isPreset =
                    track.isPreset ||
                    ['track-1', 'track-2', 'track-3', 'track-4'].includes(track.id);
                  return (
                    <div
                      key={track.id}
                      className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl text-xs transition-colors border ${
                        deleteMusicMode && isAdmin
                          ? 'bg-red-50/90 dark:bg-red-950/60 border-red-200/90 dark:border-red-800/70'
                          : active
                          ? 'bg-white/95 dark:bg-rose-900/75 border-pink-300 dark:border-pink-600 font-bold shadow-xs'
                          : 'bg-white/70 dark:bg-rose-950/50 border-pink-100/80 dark:border-pink-900/50 hover:bg-white/90 dark:hover:bg-rose-900/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => playTrack(track.id)}
                        className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer"
                      >
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold font-mono tabular-nums border ${
                            active
                              ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                              : 'bg-pink-50/90 dark:bg-rose-950/80 text-[var(--tbgm-primary)] border-pink-200/80 dark:border-pink-800/70'
                          }`}
                        >
                          {trackCode}
                        </span>
                        <span className="flex-1 min-w-0 flex flex-col">
                          <span className="truncate">
                            {track.youtubeId ? '▶️ ' : '🎵 '}
                            {track.title}
                          </span>
                          <span className="text-[10px] font-medium text-[var(--tbgm-muted)] truncate">
                            {trackGenre}
                            {track.artist ? ` · ${track.artist}` : ''}
                          </span>
                        </span>
                      </button>

                      {isAdmin && deleteMusicMode && (
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                            isPreset
                              ? 'bg-amber-100 dark:bg-amber-900/70 tbgm-permanent-black'
                              : 'bg-pink-100 dark:bg-rose-900/70 tbgm-permanent-black'
                          }`}
                        >
                          {isPreset ? 'Cài sẵn' : 'Đã thêm'}
                        </span>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          disabled={musicBusy}
                          onClick={() => void handleDeleteSingleTrack(track.id)}
                          className={`inline-flex items-center gap-1 rounded-lg transition-colors cursor-pointer disabled:opacity-50 shrink-0 ${
                            deleteMusicMode
                              ? 'px-2 py-1 text-[10px] font-bold bg-red-600 text-white hover:bg-red-700'
                              : 'p-1 text-rose-500 hover:text-red-600'
                          }`}
                          aria-label={`Xóa vĩnh viễn bài ${track.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {deleteMusicMode && <span>Xóa</span>}
                        </button>
                      )}
                    </div>
                  );
                })}
                {filteredTracks.length === 0 && entertainment.musicTracks.length > 0 && (
                  <div className="py-3 text-center text-[11px] text-[var(--tbgm-muted)] bg-white/70 dark:bg-rose-950/50 rounded-xl">
                    Chưa có bài hát nào thuộc thể loại “{genreFilter}”.
                  </div>
                )}
              </div>
            </div>

          <button
            type="button"
            onClick={() => {
              const nextOpen = !musicOpen;
              setMusicOpen(nextOpen);
              setSpiritOpen(false);
              if (nextOpen) {
                void refreshSharedMusicTracks();
              } else {
                setDeleteMusicMode(false);
                setConfirmClearPresets(false);
              }
            }}
            className="flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bakery-card music-player-bg border border-pink-300 dark:border-pink-600 shadow-md hover:scale-105 transition-transform cursor-pointer"
            aria-label="Mở bong bóng Máy Nghe Nhạc"
          >
            <span
              className={`text-sm sm:text-base ${isPlayingMusic && !musicAwaitingInteraction ? 'animate-pulse' : ''}`}
              aria-hidden="true"
            >
              {!isPlayingMusic && isMusicSleepingUntil6am ? '🌙' : '🎵'}
            </span>
            <div className="text-left leading-tight max-w-[135px]">
              <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                {isPlayingMusic
                  ? musicAwaitingInteraction
                    ? 'Chạm để phát'
                    : 'Đang phát'
                  : isMusicSleepingUntil6am
                    ? 'Chờ 06:00 mở'
                    : 'Máy Nghe Nhạc'}
              </div>
              <div className="hidden sm:block text-[10px] text-[var(--tbgm-text)]/75 truncate">
                {!isPlayingMusic && isMusicSleepingUntil6am
                  ? `Tự bật 06:00 (${sleepRemainingLabel})`
                  : currentTrack?.title || 'Nhạc nền tiệm bánh'}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* FULL SỔ TAY & BÁCH KHOA NHẬN NUÔI LINH THÚ MODAL */}
      {handbookOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setHandbookOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl bakery-card spirit-corner-bg border-2 border-sky-300 dark:border-sky-700 shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-6 pb-3.5 border-b border-sky-200/80 dark:border-sky-800/70 bg-white/50 dark:bg-slate-900/35 backdrop-blur-xs space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg sm:text-2xl flex items-center gap-2 text-[var(--tbgm-text)]">
                    <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>Góc Linh Thú & Hồ Sơ Chi Tiết ({entertainment.spirits.length}/{MAX_SPIRITS} bé)</span>
                  </h2>
                  <p className="text-xs text-[var(--tbgm-text)]/80 mt-0.5">
                    Xem hồ sơ chi tiết từng bé, tự do đặt tên riêng và nhận nuôi đủ {SPIRIT_SPECIES_CATALOG.length} loài Linh Thú mới.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHandbookOpen(false)}
                  className="w-9 h-9 rounded-xl border border-sky-200 dark:border-sky-700 bg-white/80 dark:bg-slate-900/70 inline-flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Đóng sổ tay"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHandbookTab('owned')}
                  className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    handbookTab === 'owned'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-white/80 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)]'
                  }`}
                >
                  🐾 Bé Đang Nuôi ({entertainment.spirits.length})
                </button>
                <button
                  type="button"
                  onClick={() => setHandbookTab('catalog')}
                  className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    handbookTab === 'catalog'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-white/80 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)]'
                  }`}
                >
                  ✨ Nhận Nuôi & Hồ Sơ {SPIRIT_SPECIES_CATALOG.length} Loài Mới
                </button>
              </div>
            </div>

            {/* Modal Scroll Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {handbookTab === 'owned' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {entertainment.spirits.map((sp) => {
                    const prof = getSpiritProfile(sp);
                    const isActive = sp.id === activeSpirit?.id;
                    const isEditingName = handbookRenameId === sp.id;
                    return (
                      <div
                        key={sp.id}
                        className="rounded-2xl p-4 border border-sky-200/90 dark:border-sky-800/80 bg-white/68 dark:bg-slate-900/45 backdrop-blur-xs space-y-3 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 border border-white/80 shadow-xs"
                              style={{ backgroundColor: `${sp.color}aa` }}
                            >
                              {sp.emoji}
                            </div>
                            <div className="min-w-0 flex-1">
                              {isEditingName ? (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    if (handbookRenameText.trim()) {
                                      interactWithSpirit(sp.id, 'rename', handbookRenameText);
                                    }
                                    setHandbookRenameId(null);
                                  }}
                                  className="flex items-center gap-1"
                                >
                                  <input
                                    type="text"
                                    value={handbookRenameText}
                                    onChange={(e) => setHandbookRenameText(e.target.value)}
                                    maxLength={28}
                                    autoFocus
                                    placeholder="Nhập tên bé..."
                                    className="w-full min-w-0 h-8 px-2 text-xs rounded-lg border border-sky-400 bg-white dark:bg-slate-900 focus:outline-none"
                                  />
                                  <button
                                    type="submit"
                                    className="h-8 px-2 rounded-lg bg-sky-600 text-white text-xs font-bold shrink-0 cursor-pointer"
                                    aria-label="Lưu tên"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setHandbookRenameId(null)}
                                    className="h-8 px-2 rounded-lg border border-sky-200 dark:border-sky-700 text-xs shrink-0 cursor-pointer"
                                    aria-label="Hủy"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </form>
                              ) : (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-display font-bold text-base truncate">
                                    {sp.name} {sp.favorite ? '♡' : ''}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setHandbookRenameId(sp.id);
                                      setHandbookRenameText(sp.name);
                                    }}
                                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/60 text-[10px] font-bold tbgm-permanent-black hover:border-sky-400 cursor-pointer"
                                    title="Đổi tên bé"
                                  >
                                    <Edit3 className="w-2.5 h-2.5" />
                                    <span>Đặt tên</span>
                                  </button>
                                </div>
                              )}
                              <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                                {sp.species} · Hệ {sp.element}
                              </div>
                              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                <span
                                  className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${RARITY_STYLES[prof.rarity]}`}
                                >
                                  {prof.rarity}
                                </span>
                                <span className="text-[11px] font-mono-num font-bold tbgm-permanent-black">
                                  Lv.{sp.level} ({sp.exp}/100) · GĐ {sp.evolutionStage}/3
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              updateEntertainment((prev) => ({ ...prev, activeSpiritId: sp.id }))
                            }
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
                              isActive
                                ? 'bg-sky-600 text-white'
                                : 'border border-sky-300 dark:border-sky-700 tbgm-permanent-black hover:bg-sky-50 dark:hover:bg-sky-950/50'
                            }`}
                          >
                            {isActive ? 'Đang đồng hành' : 'Chọn bé'}
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="p-2 rounded-xl bg-sky-50/80 dark:bg-sky-950/45 border border-sky-100 dark:border-sky-900/60">
                            <div className="text-[11px] text-[var(--tbgm-muted)]">No bụng</div>
                            <div className="font-mono-num font-bold">{sp.hunger}%</div>
                          </div>
                          <div className="p-2 rounded-xl bg-sky-50/80 dark:bg-sky-950/45 border border-sky-100 dark:border-sky-900/60">
                            <div className="text-[11px] text-[var(--tbgm-muted)]">Tâm trạng</div>
                            <div className="font-mono-num font-bold">{sp.mood}%</div>
                          </div>
                          <div className="p-2 rounded-xl bg-sky-50/80 dark:bg-sky-950/45 border border-sky-100 dark:border-sky-900/60">
                            <div className="text-[11px] text-[var(--tbgm-muted)]">Thân thiết</div>
                            <div className="font-mono-num font-bold">{sp.affection}%</div>
                          </div>
                        </div>

                        {/* Full Detailed Profile */}
                        <div className="text-xs space-y-1.5 text-[var(--tbgm-text)]/85 bg-sky-50/55 dark:bg-slate-900/60 p-3 rounded-xl border border-sky-100 dark:border-sky-900/50">
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Tính cách:</strong>{' '}
                            {prof.personality}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Môi trường sống:</strong>{' '}
                            {prof.habitat}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Món yêu thích:</strong>{' '}
                            {prof.favoriteFood}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Chuỗi tiến hóa:</strong>{' '}
                            {prof.evolutionNames.join(' → ')}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Kỹ năng:</strong>{' '}
                            {sp.skills.join(' · ')}
                          </div>
                          <div>
                            <strong className="text-[var(--tbgm-text)]">Phụ kiện:</strong>{' '}
                            {sp.accessories.length > 0 ? sp.accessories.join(', ') : 'Chưa trang bị'}
                          </div>
                          <p className="pt-1 border-t border-sky-200/60 dark:border-sky-800/50 text-[var(--tbgm-muted)] leading-relaxed">
                            {prof.bio}
                          </p>
                          <div className="text-[11px] text-[var(--tbgm-muted)]">
                            Ngày nhận nuôi: {formatDateVi(sp.adoptedAt)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Search & Category Filters */}
                  <div className="p-3.5 rounded-2xl bg-white/68 dark:bg-slate-900/45 border border-sky-200/90 dark:border-sky-800/80 space-y-2.5">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder="Tìm linh thú theo tên loài, emoji (VD: 🦊, 🐬, 🦋), tính cách, nơi sống..."
                        className="w-full h-10 pl-9 pr-3 rounded-xl border border-sky-200 dark:border-sky-800 bg-white/95 dark:bg-slate-900/85 text-xs sm:text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {CATALOG_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCatalogCategory(cat)}
                          className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                            catalogCategory === cat
                              ? 'bg-sky-600 text-white'
                              : 'bg-sky-50/90 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-800 text-[var(--tbgm-text)]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 44 Species Catalog Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredCatalog.map((entry) => {
                      const adoptedSpirit = findAdoptedSpiritBySpecies(
                        entertainment.spirits,
                        entry.species
                      );
                      const isAdopted = Boolean(adoptedSpirit);
                      return (
                        <div
                          key={entry.id}
                          className="rounded-2xl p-4 border border-sky-200/90 dark:border-sky-800/80 bg-white/70 dark:bg-slate-900/48 backdrop-blur-xs flex flex-col justify-between gap-3 shadow-xs"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 border border-white/80 shadow-xs"
                                  style={{ backgroundColor: `${entry.color}cc` }}
                                >
                                  {entry.emoji}
                                </div>
                                <div className="min-w-0">
                                  <h3 className="font-display font-bold text-base leading-tight">
                                    {entry.species}
                                  </h3>
                                  <div className="text-[11px] text-[var(--tbgm-muted)] mt-0.5">
                                    {entry.category} · Hệ {entry.element}
                                  </div>
                                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                    <span
                                      className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${RARITY_STYLES[entry.rarity]}`}
                                    >
                                      {entry.rarity}
                                    </span>
                                    {isAdopted && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 tbgm-permanent-black text-[10px] font-bold">
                                        Đã nhận nuôi (1/1)
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="text-xs space-y-1 text-[var(--tbgm-text)]/85 bg-sky-50/60 dark:bg-slate-900/65 p-3 rounded-xl border border-sky-100 dark:border-sky-900/50">
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Tính cách:</strong>{' '}
                                {entry.personality}
                              </div>
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Nơi sống:</strong>{' '}
                                {entry.habitat}
                              </div>
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Món yêu thích:</strong>{' '}
                                {entry.favoriteFood}
                              </div>
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Kỹ năng:</strong>{' '}
                                {entry.skills.join(' · ')}
                              </div>
                              <div>
                                <strong className="text-[var(--tbgm-text)]">Tiến hóa:</strong>{' '}
                                {entry.evolutionNames.join(' → ')}
                              </div>
                              <p className="pt-1 border-t border-sky-200/60 dark:border-sky-800/50 text-[var(--tbgm-muted)] leading-relaxed">
                                {entry.bio}
                              </p>
                            </div>
                          </div>

                          {/* Custom Name + Adopt Bar (Strictly 1 per species) */}
                          {isAdopted && adoptedSpirit ? (
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-xs font-semibold tbgm-permanent-black inline-flex items-center gap-1.5 min-w-0 truncate">
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">
                                  Đã nhận nuôi: {adoptedSpirit.name}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  updateEntertainment((prev) => ({
                                    ...prev,
                                    activeSpiritId: adoptedSpirit.id,
                                  }));
                                  setHandbookTab('owned');
                                }}
                                className="h-9 px-3 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/90 dark:bg-emerald-950/50 tbgm-permanent-black text-xs font-bold shrink-0 cursor-pointer hover:bg-emerald-100/90 dark:hover:bg-emerald-900/60 transition-colors"
                              >
                                Xem bé
                              </button>
                            </div>
                          ) : (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleAdoptFromCatalog(entry);
                              }}
                              className="flex items-center gap-2 pt-1"
                            >
                              <input
                                type="text"
                                value={adoptNames[entry.id] ?? ''}
                                onChange={(e) =>
                                  setAdoptNames((prev) => ({
                                    ...prev,
                                    [entry.id]: e.target.value,
                                  }))
                                }
                                maxLength={28}
                                placeholder={`Đặt tên (mặc định: ${entry.defaultName})`}
                                className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-sky-200 dark:border-sky-800 bg-white/95 dark:bg-slate-900/85 text-xs focus:outline-none focus:border-sky-500"
                              />
                              <button
                                type="submit"
                                disabled={entertainment.spirits.length >= MAX_SPIRITS}
                                className="h-9 px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Nhận nuôi</span>
                              </button>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});
